"""check_versions.py: will players get the new files? Read only. Compares this checkout with origin/main.

    python tools/check_versions.py                  every game (changed games get the full check)
    python tools/check_versions.py --base main      compare with another ref (default: the merge base with origin/main)
    python tools/check_versions.py masyu,racer      just these folders

For a game with changed files (committed or not, tools/ docs/ and *.md don't count):
FAIL  sw.js CACHE didn't move;
      a changed script or stylesheet is still loaded with its old ?v= in some page;
      a changed ../house/ file is still loaded with its old ?v= by this game;
      a web worker URL in the game's JS (new Worker(...) in a script, importScripts(...) in a worker) points at a
      changed file but kept its old ?v= (phones would keep running the old worker).
WARN  a worker URL without any ?v=; an importScripts ?v= that differs from the page's ?v= for the same file.
For every game:
FAIL  a game file loaded with a tag in index.html (or another page in SHELL) is missing from sw.js SHELL
      (WARN for a borrowed ../house/ or ../dress-up/ file: the ?v= prefetch in most sw.js files keeps those too).
The arcade: games.js must carry the same ?v= in all five pages that load it (index, town, museum, move, order),
and a new one when it changed. An unmoved arcade CACHE is a WARN only (the hub hands out arcade-vNNN).
See docs/playbooks/cache-and-versions.md; `python tools/bump.py <folder>` does the game bumps.
"""
import os, posixpath, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drift_lib import REPO, game_files, game_folders, git, local_tags, read, report  # noqa: E402

ARCADE_GAMES_PAGES = ["index.html", "town.html", "museum.html", "move.html", "order.html"]


def at(ref, path):
    """A file's text at a git ref ('' if it didn't exist)."""
    return git("show", f"{ref}:{path}") or ""


def changed_files(base):
    out = set((git("diff", "--name-only", base) or "").split())
    out |= set((git("ls-files", "--others", "--exclude-standard") or "").split())
    return {f for f in out if f}


def shell_list(sw):
    m = re.search(r"\bSHELL\s*=\s*\[(.*?)\]\s*;", sw, re.S)
    return None if not m else re.findall(r'["\']([^"\']+)["\']', re.sub(r"//[^\n]*", "", m.group(1)))


def cache_name(sw):
    m = re.search(r"\bconst CACHE\s*=\s*([^;\n]+)", sw)
    return m.group(1).strip() if m else None


STR = re.compile(r"""(["'])([^"'\n]*)\1""")


def _url_ref(url, start, end, value_span=None):
    """A worker URL literal (its text is at [start, end) of the file). value_span: where its ?v= value lives
    when that is elsewhere (a `const VER = '...'` joined on with +)."""
    path, _, q = url.partition("?")
    if value_span:
        return path, value_span
    m = re.search(r"(?:^|&)v=([^&#]*)", q)
    if m:
        off = start + len(path) + 1 + m.start(1)
        return path, (off, off + len(m.group(1)))
    return path, None


def worker_refs(text, rel, folder):
    """Every web worker URL in one JS file: new Worker(...)/new SharedWorker(...) (relative to the page, i.e. the
    folder root) and importScripts(...) (relative to the worker file itself). rel: the file's path inside folder.
    Each: dict(kind, url, target (repo path), v (None if no ?v=), span (the ?v= value's place, or None),
    at (where to add ?v= when there is none))."""
    out = []
    here = posixpath.dirname(rel)

    def add(kind, lit_m, value_span=None, v=None):
        url = lit_m.group(2)
        if re.match(r"(?:https?:|blob:|data:|//)", url) or not url.split("?")[0].endswith(".js"):
            return
        s0 = lit_m.start(2)
        path, span = _url_ref(url, s0, lit_m.end(2), value_span)
        basedir = "" if kind == "worker" else here
        target = posixpath.normpath(posixpath.join(folder, basedir, path))
        if span:
            v = text[span[0]:span[1]]
        out.append(dict(kind=kind, url=path, target=target, v=v if span else None, span=span,
                        at=lit_m.end(2), sep="&" if "?" in url else "?"))

    for m in re.finditer(r"\bnew\s+(?:Shared)?Worker\s*\(\s*", text):
        rest = text[m.end():]
        lit = STR.match(rest)
        if lit:
            lit_m = STR.match(text, m.end())
            after = text[lit_m.end():]
            joined = re.match(r"\s*\+\s*([A-Za-z_$][\w$]*)", after)
            if lit.group(2).endswith("v=") and joined:   # 'js/worker.js?v=' + VER
                d = re.search(r"\b(?:const|let|var)\s+" + re.escape(joined.group(1)) + r"\s*=\s*([\"'])([^\"'\n]*)\1", text)
                if d:
                    add("worker", lit_m, (d.start(2), d.end(2)))
                continue
            add("worker", lit_m)
            continue
        name = re.match(r"([A-Za-z_$][\w$]*)\s*[,)]", rest)
        if name:   # new Worker(WORKER_URL): the string it was given
            d = re.search(r"\b" + re.escape(name.group(1)) + r"\s*=\s*(?=[\"'])", text)
            if d:
                lit_m = STR.match(text, d.end())
                if lit_m:
                    add("worker", lit_m)
    for m in re.finditer(r"\bimportScripts\s*\(", text):
        i = m.end()
        while True:
            lit_m = STR.match(text, i + len(text[i:]) - len(text[i:].lstrip()))
            if not lit_m:
                break
            add("import", lit_m)
            tail = re.match(r"\s*,\s*", text[lit_m.end():])
            if not tail:
                break
            i = lit_m.end() + tail.end()
    return out


def worker_files(folder):
    """(path inside folder, full path) of every served JS file in a folder."""
    root = os.path.join(REPO, folder)
    return [(os.path.relpath(f, root).replace(os.sep, "/"), f) for f in game_files(folder, exts=(".js",))]


def check_workers(folder, base, changed, page_tags):
    """Fails and warns for the worker URLs in one folder's JS. page_tags: repo path -> set of page ?v= values."""
    fails, warns = [], []
    for rel, full in worker_files(folder):
        text = read(full)
        if "Worker" not in text and "importScripts" not in text:
            continue
        old = {r["target"]: r["v"] for r in worker_refs(at(base, f"{folder}/{rel}"), rel, folder)}
        for r in worker_refs(text, rel, folder):
            where = f"{rel}:{r['url']}"
            if r["v"] is None:
                warns.append(f"worker URL has no ?v=: {where}")
            elif r["target"] in changed and old.get(r["target"]) == r["v"]:
                fails.append(f"worker URL changed but same ?v=: {where}")
            if r["kind"] == "import" and r["v"] and page_tags.get(r["target"]) and r["v"] not in page_tags[r["target"]]:
                warns.append(f"{where}?v={r['v']} but the page loads it with ?v=" + "/".join(sorted(page_tags[r["target"]])))
    return fails, warns


def tag_map(html):
    return {p: v for p, v in local_tags(html)}


def served_pages(folder, shell):
    pages = ["index.html"] + [p for p in (shell or []) if p.endswith(".html") and "/" not in p and p != "index.html"]
    return [p for p in dict.fromkeys(pages) if os.path.isfile(os.path.join(REPO, folder, p))]


def check(folder, base, changed):
    fails, warns = [], []
    sw_now = read(os.path.join(REPO, folder, "sw.js"))
    shell = shell_list(sw_now)
    pages = served_pages(folder, shell)
    if shell is None:
        warns.append("no SHELL list found in sw.js")
    else:
        have = {posixpath.normpath(p) for p in shell}
        miss = sorted({p for pg in pages for p, _ in local_tags(read(os.path.join(REPO, folder, pg)))
                       if posixpath.normpath(p) not in have and not p.startswith("tools/")})
        own = [p for p in miss if not p.startswith("../")]
        borrowed = [p for p in miss if p.startswith("../")]   # house files: the ?v= prefetch usually keeps these too
        if own:
            fails.append("not in SHELL: " + ", ".join(own[:5]) + (" ..." if len(own) > 5 else ""))
        if borrowed:
            warns.append("borrowed files not in SHELL: " + ", ".join(borrowed[:4]) + (" ..." if len(borrowed) > 4 else ""))
    mine = sorted(f[len(folder) + 1:] for f in changed if f.startswith(folder + "/"))
    served = [f for f in mine if not f.startswith(("tools/", "docs/")) and not f.endswith(".md")]
    house = sorted(f for f in changed if f.startswith("house/") and f.endswith((".js", ".css")))
    if served:
        if cache_name(sw_now) == cache_name(at(base, f"{folder}/sw.js")):
            fails.append(f"files changed ({len(served)}) but sw.js CACHE didn't move")
    stale = []
    for pg in pages:
        now, old = tag_map(read(os.path.join(REPO, folder, pg))), tag_map(at(base, f"{folder}/{pg}"))
        for path, v in now.items():
            norm = posixpath.normpath(path)
            hit = norm in served or (norm.startswith("../house/") and "house/" + norm[len("../house/"):] in house)
            if hit and path in old and old[path] == v:
                stale.append(f"{pg}:{path}")
    if stale:
        fails.append("changed but same ?v=: " + ", ".join(stale[:5]) + (" ..." if len(stale) > 5 else ""))
    page_tags = {}
    for pg in pages:
        for path, v in local_tags(read(os.path.join(REPO, folder, pg))):
            if v:
                page_tags.setdefault(posixpath.normpath(posixpath.join(folder, path)), set()).add(v)
    wf, ww = check_workers(folder, base, changed, page_tags)
    fails += wf
    warns += ww
    return fails, warns, bool(served or stale or wf)


def check_arcade(base, changed):
    fails, warns = [], []
    tags = {}
    for pg in ARCADE_GAMES_PAGES:
        t = tag_map(read(os.path.join(REPO, "arcade", pg))).get("js/games.js", "missing")
        tags[pg] = t if t is not None else "none"
    if len(set(tags.values())) > 1:
        fails.append("games.js ?v= differs: " + ", ".join(f"{p}={v}" for p, v in tags.items()))
    if "arcade/js/games.js" in changed:
        old = tag_map(at(base, "arcade/index.html")).get("js/games.js")
        if old and old == tags["index.html"]:
            fails.append("games.js changed but its ?v= didn't")
    town_now, town_old = tag_map(read(os.path.join(REPO, "arcade", "town.html"))), tag_map(at(base, "arcade/town.html"))
    for f in ("js/town.js", "js/whatsnew.js"):
        if "arcade/" + f in changed and town_old.get(f) == town_now.get(f):
            fails.append(f"{f} changed but its ?v= in town.html didn't")
    served = [f for f in changed if f.startswith("arcade/") and not f.startswith(("arcade/tools/", "arcade/docs/")) and not f.endswith(".md")]
    if served and cache_name(read(os.path.join(REPO, "arcade", "sw.js"))) == cache_name(at(base, "arcade/sw.js")):
        warns.append("arcade files changed but arcade/sw.js CACHE didn't move (the hub bumps it; say so in the hand-off)")
    return fails, warns


def run(only=None, base=None, quiet=False):
    base = base or (git("merge-base", "HEAD", "origin/main") or "origin/main").strip()
    changed = changed_files(base)
    rows, touched = [], 0
    for f in game_folders():
        if only and f not in only:
            continue
        fails, warns, moved = check(f, base, changed)
        touched += moved
        rows.append((f, fails, warns))
    if not only or "arcade" in only:
        rows.append(("arcade", *check_arcade(base, changed)))
    if not only or "house" in only:
        hf, hw = check_workers("house", base, changed, {})
        if hf or hw or any("house/" + f in changed for f, _ in worker_files("house")):
            rows.append(("house", hf, hw))
    if not quiet:
        print(f"(compared with {base[:10]}; {touched} game(s) with changed files)")
    return report("check_versions", rows, quiet)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    base = sys.argv[sys.argv.index("--base") + 1] if "--base" in sys.argv else None
    if base in args: args.remove(base)
    n = run(set(args[0].split(",")) if args else None, base, "--quiet" in sys.argv)
    sys.exit(1 if n["FAIL"] else 0)
