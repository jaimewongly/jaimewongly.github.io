"""merge_helper.py: the hub's whole "a helper branch landed" procedure, in one go.

    python tools/merge_helper.py <branch-or-worktree-path>            merge, check, push to main, clean up
    python tools/merge_helper.py seatingplan --dry-run                only say what it would do (no merge, no push)
    python tools/merge_helper.py seatingplan --no-push                stop after the check passes (branch kept)
    python tools/merge_helper.py seatingplan --keep                   push, but keep the worktree and branch
    python tools/merge_helper.py seatingplan --log <in-flight.md> --note "Seating Plan merged"
                                                                      also add a dated line to the hub's notes

What it does, in the helper's worktree:
1. Refuses if the worktree has uncommitted changes to tracked files (commit or stash them first).
   Puts back any file the branch flipped between CRLF and LF (tools/check_eol.py --fix), committed.
2. `git fetch` and `git merge origin/main`.
   Conflicts that are ONLY a `const CACHE = ...` line in a sw.js are resolved by itself: the higher number + 1
   (both sides bumped the same game). A file whose two sides use different line endings (one CRLF, one LF:
   git conflicts every line) is merged again with the endings evened out, then given main's endings. A game whose CACHE ends up not above main's (both bumped to the same
   number, so git kept one line) is moved to main's number + 1 too. Any other conflict: it lists the files and stops, the merge left in
   progress for you to finish (`git merge --continue`), then run this again.
3. arcade/sw.js: if the branch changes served arcade files, CACHE becomes origin/main's number + 1.
4. `python tools/check_versions.py --base origin/main` must show 0 fail, or it stops; so must
   `python tools/check_props.py` (every page loads the house prop files it draws from).
4b. If the branch touches cast files (the closet, visit.js, plushies.js, the letters, the room pickers...), runs
   `tools/smoke/friends.py` and prints its findings as WARN lines (it never stops the merge), so a missing friend spot shows up.
5. `git push origin HEAD:main`. If main moved meanwhile, it goes back to step 2 (up to 3 tries).
6. Removes the worktree and deletes the branch (unless --keep), fast-forwards the main checkout if it is clean
   and on main, and prints the in-flight line ("... merged+pushed <sha> (arcade vNNN)").

Files it writes are rewritten byte for byte apart from the changed text, so CRLF files stay CRLF.
Also resolved by itself when merging origin/main in (any file): conflicts that are ONLY `?v=` cache-bust values
(the higher/newer one wins: 20261231fix beats 20261230best), and tools/smoke/hooks.json (a union of the keys of both
sides; only the same key edited differently on both sides stops it).

After the push the worktree's tools/smoke/out/<date>/ screenshots are copied into the main checkout's
tools/smoke/out/<date>/ (never overwriting), then the worktree and its now-empty folder are removed.

The LAST line printed is always `LANDED <sha> <branch>` or `FAILED <reason>` (so callers can `tail -1`).
(--dry-run and --no-push end with `CHECKED <branch> (...)` instead of LANDED.)
Exit codes: 0 done, 1 check failed or push refused, 2 conflicts to resolve by hand, 3 bad input.
"""
import argparse, datetime, json, os, re, shutil, subprocess, sys, time

CACHE_LINE = re.compile(rb"^(\s*const CACHE\s*=\s*)(.*?)(\d+)(\D*?;?\s*)$")
ARCADE_CACHE = re.compile(rb'(const CACHE\s*=\s*"arcade-v)(\d+)(")')
VER_PARAM = re.compile(rb'(\?(?:[^"\'\s&#]*&)?v=)([^"\'\s&#)]+)')
REASON = []   # why the run failed, for the final FAILED line


def run(cwd, *a, check=True):
    r = subprocess.run(["git", "-C", cwd, *a], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if check and r.returncode != 0:
        sys.exit(f"git {' '.join(a)} failed:\n{r.stderr.strip() or r.stdout.strip()}")
    return r


def out(cwd, *a):
    return run(cwd, *a).stdout.strip()


def say(msg):
    print(msg, flush=True)


def worktrees(repo):
    """[(path, branch or None)] from `git worktree list --porcelain`."""
    rows, path = [], None
    for line in out(repo, "worktree", "list", "--porcelain").splitlines():
        if line.startswith("worktree "):
            path = line[9:]
            rows.append([path, None])
        elif line.startswith("branch refs/heads/") and rows:
            rows[-1][1] = line[len("branch refs/heads/"):]
    return [tuple(r) for r in rows]


def find_target(repo, arg):
    norm = lambda p: os.path.normcase(os.path.abspath(p))
    for path, branch in worktrees(repo):
        if branch == arg or (os.path.isdir(arg) and norm(path) == norm(arg)):
            return path, branch
    sys.exit(f"no worktree for '{arg}' (git worktree list shows the branches that have one)")


# ---------- conflicts ----------

def split_conflicts(data):
    """Yield ('text', bytes) and ('conflict', ours_lines, theirs_lines) parts of a conflicted file."""
    lines = data.splitlines(keepends=True)
    i, buf = 0, []
    while i < len(lines):
        if lines[i].startswith(b"<<<<<<< "):
            if buf:
                yield ("text", b"".join(buf)); buf = []
            ours, theirs, j = [], [], i + 1
            while j < len(lines) and not lines[j].startswith((b"=======", b"|||||||")):
                ours.append(lines[j]); j += 1
            while j < len(lines) and not lines[j].startswith(b"======="):
                j += 1   # skip a diff3 base section
            j += 1
            while j < len(lines) and not lines[j].startswith(b">>>>>>> "):
                theirs.append(lines[j]); j += 1
            yield ("conflict", ours, theirs)
            i = j + 1
        else:
            buf.append(lines[i]); i += 1
    if buf:
        yield ("text", b"".join(buf))


def ver_key(v):
    m = re.match(rb"(\d+)(.*)$", v)
    return (int(m.group(1)), m.group(2)) if m else (-1, v)


def merge_ver_lines(lo, lt):
    """Two lines that differ only in their ?v= values: the line with the higher/newer value in each place. Else None."""
    vo, vt = list(VER_PARAM.finditer(lo)), list(VER_PARAM.finditer(lt))
    if not vo or len(vo) != len(vt):
        return None
    strip = lambda s: VER_PARAM.sub(lambda m: m.group(1) + b"\0", s)
    if strip(lo) != strip(lt):
        return None
    it = iter(vt)
    return VER_PARAM.sub(lambda m: m.group(1) + max(m.group(2), next(it).group(2), key=ver_key), lo)


def resolve_cache_only(data, sw=True):
    """The file with every conflict resolved, if each one is only CACHE lines (sw.js files) and/or ?v= lines; else None."""
    parts, res = list(split_conflicts(data)), []
    for p in parts:
        if p[0] == "text":
            res.append(p[1]); continue
        ours, theirs = p[1], p[2]
        if len(ours) != len(theirs):
            return None
        hunk = []
        for lo, lt in zip(ours, theirs):
            if lo == lt:
                hunk.append(lo); continue
            eo = lo[len(lo.rstrip(b"\r\n")):]
            v = merge_ver_lines(lo.rstrip(b"\r\n"), lt.rstrip(b"\r\n"))
            if v is not None:
                hunk.append(v + eo); continue
            mo, mt = CACHE_LINE.match(lo.rstrip(b"\r\n")), CACHE_LINE.match(lt.rstrip(b"\r\n"))
            if not sw or not (mo and mt) or mo.group(2) != mt.group(2):
                return None
            n = max(int(mo.group(3)), int(mt.group(3))) + 1
            hunk.append(mo.group(1) + mo.group(2) + str(n).encode() + mo.group(4) + lo[len(lo.rstrip(b"\r\n")):])
        res.extend(hunk)
    return b"".join(res)


def stage(wt, n, f):
    r = subprocess.run(["git", "-C", wt, "show", f":{n}:{f}"], capture_output=True)
    return r.stdout if r.returncode == 0 else None


def remerge_eol(wt, f):
    """When the two sides use different line endings (one CRLF, one LF), git conflicts the whole file.
    Merge again with every side as LF, then give the result main's endings. None if endings already agree."""
    base, ours, theirs = stage(wt, 1, f), stage(wt, 2, f), stage(wt, 3, f)
    if ours is None or theirs is None:
        return None
    crlf = lambda b: b.count(b"\r\n") > b.count(b"\n") // 2
    if crlf(ours) == crlf(theirs) and (base is None or crlf(base) == crlf(theirs)):
        return None
    lf = lambda b: (b or b"").replace(b"\r\n", b"\n")
    tmp = os.path.join(out(wt, "rev-parse", "--absolute-git-dir"), "merge-helper-tmp")
    os.makedirs(tmp, exist_ok=True)
    paths = []
    for name, data in (("ours", ours), ("base", base), ("theirs", theirs)):
        p = os.path.join(tmp, name)
        with open(p, "wb") as fh:
            fh.write(lf(data))
        paths.append(p)
    r = subprocess.run(["git", "merge-file", "-p", "-L", "HEAD", "-L", "base", "-L", "origin/main", *paths],
                       capture_output=True)
    merged = r.stdout
    return merged.replace(b"\n", b"\r\n") if crlf(theirs) else merged


ENTRY = re.compile(r'^\s*("(?:[^"\\]|\\.)*")\s*:\s*(.*?),?\s*$')


def hook_entries(data):
    """{key text: value text} from a one-key-per-line JSON object, in order; None if it isn't shaped that way."""
    if data is None:
        return {}
    lines = [l for l in data.decode("utf-8").replace("\r\n", "\n").split("\n")]
    while lines and not lines[-1].strip():
        lines.pop()
    if len(lines) < 2 or lines[0].strip() != "{" or lines[-1].strip() != "}":
        return None
    ent = {}
    for l in lines[1:-1]:
        m = ENTRY.match(l)
        if not m:
            return None
        try:
            json.loads(m.group(2))
        except ValueError:
            return None
        ent[m.group(1)] = m.group(2)
    return ent


def merge_hooks(wt, f):
    """tools/smoke/hooks.json: the union of both sides' keys (3-way per key). None if the same key was changed differently."""
    base, ours, theirs = stage(wt, 1, f), stage(wt, 2, f), stage(wt, 3, f)
    try:
        b, o, t = hook_entries(base), hook_entries(ours), hook_entries(theirs)
    except UnicodeDecodeError:
        return None
    if o is None or t is None or b is None or ours is None or theirs is None:
        return None
    final = {}
    for k in list(t) + [k for k in o if k not in t] + [k for k in b if k not in t and k not in o]:
        if k in final:
            continue
        vb, vo, vt = b.get(k), o.get(k), t.get(k)
        if vo == vt: v = vo
        elif vo == vb: v = vt
        elif vt == vb: v = vo
        else: return None
        final[k] = v
    body = ",\n".join(f"  {k}: {v}" for k, v in final.items() if v is not None)
    text = "{\n" + body + "\n}\n"
    json.loads(text)
    return text.replace("\n", "\r\n").encode() if theirs.count(b"\r\n") > theirs.count(b"\n") // 2 else text.encode()


def game_folders(wt):
    return sorted(d for d in os.listdir(wt) if os.path.isfile(os.path.join(wt, d, "sw.js")) and d != "arcade")


def served(files, folder):
    return [f for f in files if f.startswith(folder + "/") and not f.startswith((f"{folder}/tools/", f"{folder}/docs/"))
            and not f.endswith(".md")]


def first_cache(data):
    """(line index, match) of the first CACHE line, or (None, None)."""
    for i, l in enumerate(data.splitlines(keepends=True)):
        m = CACHE_LINE.match(l.rstrip(b"\r\n"))
        if m:
            return i, m
    return None, None


def rebump_games(wt, dry):
    """A game the branch changes whose CACHE is not above main's (both sides bumped N -> N+1 and git kept the
    one line): move it to main's number + 1."""
    files = out(wt, "diff", "--name-only", "origin/main", "HEAD").splitlines()
    moved, writes = [], {}
    for g in game_folders(wt):
        if not served(files, g):
            continue
        _, mm = first_cache(run(wt, "show", f"origin/main:{g}/sw.js", check=False).stdout.encode("utf-8"))
        path = os.path.join(wt, g, "sw.js")
        with open(path, "rb") as fh:
            data = fh.read()
        i, m = first_cache(data)
        if not (mm and m) or int(m.group(3)) > int(mm.group(3)):
            continue
        n = int(mm.group(3)) + 1
        lines = data.splitlines(keepends=True)
        l = lines[i]
        lines[i] = m.group(1) + m.group(2) + str(n).encode() + m.group(4) + l[len(l.rstrip(b"\r\n")):]
        writes[path] = b"".join(lines)
        moved.append(f"{g} {m.group(3).decode()}->{n}")
    if not moved:
        return
    if dry:
        say("  would re-bump CACHE (not above main after merge): " + ", ".join(moved))
        return
    for path, data in writes.items():
        with open(path, "wb") as fh:
            fh.write(data)
        run(wt, "add", "--", os.path.relpath(path, wt).replace(os.sep, "/"))
    run(wt, "commit", "-q", "-m", "CACHE re-bump after merging main: " + ", ".join(moved))
    say("  re-bumped CACHE (not above main after merge): " + ", ".join(moved))


def merge_main(wt, dry):
    if run(wt, "merge-base", "--is-ancestor", "origin/main", "HEAD", check=False).returncode == 0:
        say("  already contains origin/main")
        return
    if dry:
        n = out(wt, "rev-list", "--count", "HEAD..origin/main")
        say(f"  would merge origin/main ({n} new commit(s) on main)")
        return
    r = run(wt, "merge", "--no-edit", "-q", "origin/main", check=False)
    if r.returncode == 0:
        say("  merged origin/main cleanly")
        return
    files = [f for f in out(wt, "diff", "--name-only", "--diff-filter=U").splitlines() if f]
    if not files:
        sys.exit(f"merge failed:\n{r.stderr.strip() or r.stdout.strip()}")
    left = []
    for f in files:
        path = os.path.join(wt, f)
        with open(path, "rb") as fh:
            data = fh.read()
        eol_fixed = remerge_eol(wt, f)
        if eol_fixed is not None:
            data = eol_fixed
            with open(path, "wb") as fh:   # even with conflicts left, the markers now show only the real ones
                fh.write(data)
            if b"<<<<<<< " not in data:
                run(wt, "add", "--", f)
                say(f"  resolved line-ending-only conflict (kept main's endings): {f}")
                continue
        if f.replace("\\", "/").endswith("tools/smoke/hooks.json"):
            fixed, what = merge_hooks(wt, f), "hooks.json union of keys"
        else:
            fixed, what = resolve_cache_only(data, f.endswith("sw.js")), "CACHE / ?v= only conflict"
        if fixed is None:
            left.append(f)
            continue
        with open(path, "wb") as fh:
            fh.write(fixed)
        run(wt, "add", "--", f)
        say(f"  resolved {what}: {f}")
    if left:
        say("CONFLICTS to resolve by hand (the merge is left in progress). These files have conflicts other than"
            " CACHE lines, ?v= values or hooks.json keys:")
        for f in left:
            say(f"  {f}")
        say(f"Finish in {wt}: fix them, `git add` them, `git merge --continue`, then run this again.")
        REASON.append("conflicts in " + ", ".join(left))
        sys.exit(2)
    run(wt, "commit", "--no-edit", "-q")
    say("  merge committed")


# ---------- arcade CACHE ----------

def arcade_served_changed(wt):
    files = out(wt, "diff", "--name-only", "origin/main", "HEAD").splitlines()
    return [f for f in files if f.startswith("arcade/") and not f.startswith(("arcade/tools/", "arcade/docs/"))
            and not f.endswith(".md")]


def bump_arcade(wt, dry):
    main_sw = run(wt, "show", "origin/main:arcade/sw.js").stdout.encode("utf-8")
    m = ARCADE_CACHE.search(main_sw)
    if not m:
        sys.exit("can't find arcade-vNNN in origin/main:arcade/sw.js")
    want = int(m.group(2)) + 1
    if not arcade_served_changed(wt):
        say(f"  no served arcade files changed: arcade CACHE left alone (main is v{want - 1})")
        return None
    path = os.path.join(wt, "arcade", "sw.js")
    with open(path, "rb") as fh:
        data = fh.read()
    cur = ARCADE_CACHE.search(data)
    if cur and int(cur.group(2)) == want:
        say(f"  arcade CACHE already v{want}")
        return want
    if dry:
        say(f"  would set arcade CACHE to v{want}")
        return want
    data = ARCADE_CACHE.sub(lambda x: x.group(1) + str(want).encode() + x.group(3), data, count=1)
    with open(path, "wb") as fh:
        fh.write(data)
    run(wt, "add", "arcade/sw.js")
    run(wt, "commit", "-q", "-m", f"arcade CACHE v{want}")
    say(f"  arcade CACHE -> v{want} (committed)")
    return want


def save_shots(wt, main_repo):
    """Copy the worktree's smoke screenshots (tools/smoke/out/<date>/) into the main checkout before the worktree goes.
    Files already there are left alone (a name clash keeps the main checkout's)."""
    src = os.path.join(wt, "tools", "smoke", "out")
    dst = os.path.join(main_repo, "tools", "smoke", "out")
    if not os.path.isdir(src) or os.path.normcase(os.path.abspath(src)) == os.path.normcase(os.path.abspath(dst)):
        return
    n = 0
    for base, dirs, files in os.walk(src):
        for fn in files:
            if fn.endswith(".pid"):
                continue
            to = os.path.join(dst, os.path.relpath(os.path.join(base, fn), src))
            if os.path.exists(to):
                continue
            os.makedirs(os.path.dirname(to), exist_ok=True)
            shutil.copy2(os.path.join(base, fn), to); n += 1
    if n:
        say(f"  kept {n} smoke screenshot file(s) in {os.path.relpath(dst, main_repo)}")


def restore_eol(wt, dry):
    """Before merging: put back any file the branch flipped CRLF<->LF (tools/check_eol.py), so main's
    edits to it merge line by line instead of conflicting the whole file."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import check_eol
    check_eol.REPO = wt
    flipped, fixed = check_eol.run(fix=not dry, quiet=True)
    for x in flipped:
        say(f"  would put back line endings: {x}")
    if not fixed:
        return
    run(wt, "add", "-u")
    run(wt, "commit", "-q", "-m", "Put back line endings the branch flipped (tools/check_eol.py)")
    say("  put back flipped line endings (committed): " + ", ".join(fixed))


def check_versions(wt):
    r = subprocess.run([sys.executable, os.path.join(wt, "tools", "check_versions.py"), "--base", "origin/main"],
                       cwd=wt, capture_output=True, text=True, encoding="utf-8", errors="replace")
    lines = (r.stdout + r.stderr).strip().splitlines()
    for line in lines:
        if line.startswith(("FAIL", "WARN", "check_versions:", "(compared")) :
            say("  " + line)
    return r.returncode == 0


def check_props(wt):
    """tools/check_props.py: every page loads the house prop files it draws from (a FAIL stops the merge)."""
    path = os.path.join(wt, "tools", "check_props.py")
    if not os.path.exists(path):
        return True
    r = subprocess.run([sys.executable, path], cwd=wt, capture_output=True, text=True, encoding="utf-8", errors="replace")
    for line in (r.stdout + r.stderr).strip().splitlines():
        if line.startswith(("FAIL", "WARN", "check_props:", "Traceback")):
            say("  " + line)
    return r.returncode == 0


CAST_FILES = re.compile(r"^(dress-up/js/(closet|visit|cast|gifts|shoes)\.js|dress-up/tools/build_visit\.py|house/js/plushies\.js|"
                        r"arcade/js/(letters-[\w-]+|rooms|room-[\w-]+|museum-lounge|outfits|town)\.js|sunny-slice-pizzeria/js/pizza-cast\.js|tools/smoke/friends\.(py|json))$")


def check_friends(wt):
    """WARN only: a branch that touches cast files runs tools/smoke/friends.py (every friends list, plushie picker and
    shared visit.js), so a missing friend spot shows up before it lands. Never stops the merge."""
    path = os.path.join(wt, "tools", "smoke", "friends.py")
    if not os.path.exists(path):
        return
    base = run(wt, "merge-base", "HEAD", "origin/main", check=False).stdout.strip() or "origin/main"
    files = run(wt, "diff", "--name-only", base, "HEAD", check=False).stdout.split()
    hit = [f for f in files if CAST_FILES.match(f)]
    if not hit:
        return
    say(f"  cast files changed ({len(hit)}), running tools/smoke/friends.py (warnings only)")
    r = subprocess.run([sys.executable, path], cwd=wt, capture_output=True, text=True, encoding="utf-8", errors="replace")
    sec, n = "", 0
    for line in r.stdout.splitlines():
        if line.startswith("## "):
            sec = line[3:].strip()
        elif line.startswith("| ") and not line.startswith(("| File", "| ---", "|---")):
            cells = [c.strip() for c in line.strip("| ").split("|")]
            # only gaps a branch can cause: missing from a list, stale copies, hand-picked plushie lists, retired in CODE
            if sec.startswith(("Cast lists missing", "Retired friends still in the code")):
                say("  WARN friends.py: " + sec.split(" (")[0] + ": " + " / ".join(cells)[:170]); n += 1
        elif line.startswith("- ") and sec.startswith(("Copies", "Plushies")):
            say("  WARN friends.py: " + line[2:][:170]); n += 1
    if not n:
        say("  friends.py: nothing missing")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("target", help="branch name or worktree path")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--no-push", action="store_true")
    ap.add_argument("--keep", action="store_true", help="keep the worktree and branch after pushing")
    ap.add_argument("--log", help="in-flight.md to add the dated line to")
    ap.add_argument("--note", help="what landed, for the log line (default: '<branch> merged+pushed')")
    a = ap.parse_args()

    repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    common = out(repo, "rev-parse", "--path-format=absolute", "--git-common-dir")
    main_repo = os.path.dirname(common.rstrip("/\\"))
    wt, branch = find_target(main_repo, a.target)
    if not branch:
        sys.exit(f"{wt} is on a detached HEAD; check out its branch first")
    if branch == "main":
        sys.exit("that's main itself")
    say(f"== {branch}  ({wt})")
    dirty = out(wt, "status", "--porcelain", "--untracked-files=no")
    if dirty:
        sys.exit(f"uncommitted changes in {wt}:\n{dirty}\ncommit or stash them first")
    if os.path.exists(os.path.join(common, "worktrees")) and run(wt, "rev-parse", "-q", "--verify", "MERGE_HEAD", check=False).returncode == 0:
        sys.exit("a merge is in progress there: finish it (`git merge --continue`) first")

    for attempt in range(3):
        run(wt, "fetch", "-q", "origin")
        if attempt == 0:
            restore_eol(wt, a.dry_run)
        merge_main(wt, a.dry_run)
        rebump_games(wt, a.dry_run)
        ver = bump_arcade(wt, a.dry_run)
        if a.dry_run:
            say("  (dry run: check_versions runs on the branch as it is now)")
        if not check_versions(wt):
            say("STOP: check_versions has failures (fix them on the branch, commit, run this again)")
            REASON.append("check_versions has failures")
            sys.exit(1)
        if not check_props(wt):
            say("STOP: check_props has failures: a page draws a house prop from a file it doesn't load (fix on the branch, commit, run this again)")
            REASON.append("check_props has failures")
            sys.exit(1)
        check_friends(wt)
        if a.dry_run or a.no_push:
            say("dry run done" if a.dry_run else "checks pass; not pushed (--no-push)")
            say(f"CHECKED {branch} ({'dry run' if a.dry_run else 'not pushed'})")
            return 0
        r = run(wt, "push", "-q", "origin", "HEAD:main", check=False)
        if r.returncode == 0:
            break
        say(f"  push refused (main moved?), retrying: {r.stderr.strip().splitlines()[-1] if r.stderr.strip() else ''}")
    else:
        say("STOP: push refused 3 times")
        REASON.append("push refused 3 times")
        sys.exit(1)

    sha = out(wt, "rev-parse", "--short=8", "HEAD")
    say(f"  PUSHED {sha} to main" + (f", arcade-v{ver}; next free v{ver + 1}" if ver else ""))

    if not a.keep:
        save_shots(wt, main_repo)
        r = run(main_repo, "worktree", "remove", "--force", "--force", wt, check=False)
        if r.returncode == 0 or not os.path.isdir(os.path.join(wt, ".git")) and not os.path.isfile(os.path.join(wt, ".git")):
            run(main_repo, "worktree", "prune")
            if run(main_repo, "branch", "-D", branch, check=False).returncode == 0:
                say(f"  removed worktree and branch {branch}")
            for _ in range(3):
                if os.path.isdir(wt):
                    shutil.rmtree(wt, ignore_errors=True)
                    if os.path.isdir(wt):
                        time.sleep(0.5)
            if os.path.isdir(wt):
                say(f"  NOTE: folder left behind (in use?): {wt}")
            else:
                say(f"  deleted the worktree folder {wt}")
        else:
            say(f"  NOTE: couldn't remove the worktree (a shell or app is inside it?): {wt}\n"
                f"        later: git worktree remove --force --force \"{wt}\" && git branch -D {branch}")
    if out(main_repo, "rev-parse", "--abbrev-ref", "HEAD") == "main" and not out(main_repo, "status", "--porcelain", "--untracked-files=no"):
        run(main_repo, "fetch", "-q", "origin")
        if run(main_repo, "merge", "--ff-only", "-q", "origin/main", check=False).returncode == 0:
            say("  main checkout fast-forwarded")

    line = f"- {datetime.date.today():%Y-%m-%d} {a.note or branch + ' merged+pushed'} {sha}" + (f" (arcade v{ver})" if ver else "") + "."
    if a.log:
        with open(a.log, "a", encoding="utf-8", newline="") as fh:
            fh.write(line + "\n")
        say(f"  logged to {a.log}")
    say(line)
    say(f"LANDED {sha} {branch}")
    return 0


def cli():
    """main(), but the very last line printed is always LANDED ... or FAILED ... (stdout)."""
    try:
        code = main()
    except SystemExit as e:
        code = e.code
        if isinstance(code, str):
            print(code, file=sys.stderr)
            REASON.append(code.strip().splitlines()[0] if code.strip() else "error")
            code = 1
    if code not in (0, None):
        print("FAILED " + (REASON[-1] if REASON else f"exit code {code}"), flush=True)
    return code or 0


if __name__ == "__main__":
    sys.exit(cli())
