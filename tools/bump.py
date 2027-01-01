"""bump.py: the cache and version bump for one game, done the house way (docs/playbooks/cache-and-versions.md).

    python tools/bump.py <folder>                 bump what changed since origin/main
    python tools/bump.py <folder> --word glass    the word in a new date tag (?v=20261229glass); default "fix"
    python tools/bump.py <folder> --dry-run       only say what it would change
    python tools/bump.py <folder> --base <ref>    compare with another ref (default: the merge base with origin/main)
    python tools/bump.py house                    a changed ../house/ file: new ?v= in every page in the repo that
                                                  loads it, then the bump for each game whose page changed

What it does, for files changed since the base (committed or not; tools/, docs/ and *.md don't count):
1. sw.js CACHE: the number at its end goes up by one, unless it has already moved since the base.
2. ?v= on the tag of every changed script or stylesheet, in every root page of the folder, unless that tag has
   already moved. It keeps the game's own tag style:
   - one shared counter on every own tag (racer `trNNN`): every own tag moves to the next number together;
   - a counter per file (`sotN`, `pbN`): the changed file's tag moves to the folder's highest number + 1;
   - otherwise today's date plus a word (`20261229fix`), with a letter added if that tag is already taken.
   Web workers too: a worker URL in the folder's JS (new Worker("js/worker.js?v=..") in a script, or a
   `const VER = '..'` / `const WORKER_URL = ".."` it is built from; importScripts("engine.js?v=..") in a
   worker) gets a new ?v= (or one added) when the file it points at changed, and then the JS file holding
   it counts as changed too (so a worker whose engine moved also gets a new URL, and the page's script tag
   for game.js moves). An importScripts tag takes the same new ?v= as the page's tag for that file.
3. SHELL: lists (never edits) files loaded by a tag that are missing from sw.js SHELL. Add those by hand.

Files are rewritten byte for byte apart from the changed text (line endings kept). Teeny Golf has its own
teeny-golf/tools/bump.py (it also rebuilds SHELL with every picture); this script runs that one for it.
Afterwards: `python tools/check_versions.py <folder>` should pass.
"""
import argparse, datetime, os, posixpath, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drift_lib import REPO, game_folders, git, local_tags, read  # noqa: E402
from check_versions import at, cache_name, changed_files, shell_list, worker_files, worker_refs  # noqa: E402

COUNTER = re.compile(r"^([a-z]+)(\d+)$|^()(\d{1,5})$")   # tg72, tr149, sot3, or a plain 4; not a date


def counter(v):
    m = COUNTER.match(v or "")
    return None if not m else (m.group(1), int(m.group(2))) if m.group(2) else ("", int(m.group(4)))


def write(path, text, dry):
    if not dry:
        with open(path, "w", encoding="utf-8", newline="") as f:
            f.write(text)


def root_pages(folder):
    d = os.path.join(REPO, folder)
    return sorted(f for f in os.listdir(d) if f.endswith(".html"))


def retag(html, path, new):
    """Swap the ?v= of every tag for `path` in a page."""
    pat = re.compile(r'((?:src|href)\s*=\s*"' + re.escape(path) + r'\?(?:[^"]*&)?v=)([^"&#]+)')
    return pat.sub(lambda m: m.group(1) + new, html)


def used_tags(folder, pages, n=60):
    """Every ?v= value the pages carried in their last n commits."""
    seen = set()
    for pg in pages:
        try:
            shas = subprocess.run(["git", "log", f"-n{n}", "--format=%H", "--", f"{folder}/{pg}"], cwd=REPO,
                                  capture_output=True, text=True).stdout.split()
        except Exception:
            shas = []
        for sha in shas:
            seen |= {v for q, v in local_tags(at(sha, f"{folder}/{pg}") or "") if v}
    return seen


def date_tag(word, taken):
    t = datetime.date.today().strftime("%Y%m%d") + word
    for s in [""] + list("bcdefghijklmnopqrstuvwxyz"):
        if t + s not in taken:
            return t + s
    return t + "z2"


def new_tag(old, word, taken):
    """The next tag in an old tag's style: counter + 1 (past every taken one), or today's date + word."""
    c = counter(old or "")
    if c:
        hi = max([n for x in map(counter, taken) if x and x[0] == c[0] for n in [x[1]]] + [c[1]])
        t = f"{c[0]}{hi + 1}"
    else:
        t = date_tag(word, taken)
    taken.add(t)
    return t


def bump_workers(folder, base, changed, word, dry, out, taken, prefer=None):
    """New ?v= on every worker URL in the folder's JS whose target changed but whose tag didn't move (see the
    docstring). Adds each rewritten JS file to `changed` (repeats until nothing more moves: engine -> worker ->
    game.js). prefer: repo path -> tag to use for that target. Returns {repo path of the target: new tag}."""
    prefer = dict(prefer or {})
    files = [(rel, full) for rel, full in worker_files(folder)]
    texts = {rel: read(full) for rel, full in files}
    files = [(rel, full) for rel, full in files if "Worker" in texts[rel] or "importScripts" in texts[rel]]
    olds = {rel: {r["target"]: r["v"] for r in worker_refs(at(base, f"{folder}/{rel}"), rel, folder)} for rel, _ in files}
    for rel, _ in files:
        taken |= {r["v"] for r in worker_refs(texts[rel], rel, folder) if r["v"]}
        taken |= {v for v in olds[rel].values() if v}
    got, edited = {}, set()
    for _ in range(10):
        moved = False
        for rel, full in files:
            t = texts[rel]
            edits = {}
            for r in worker_refs(t, rel, folder):
                if r["target"] not in changed or (r["v"] is not None and olds[rel].get(r["target"]) != r["v"]):
                    continue
                tag = got.get(r["target"]) or prefer.get(r["target"]) or new_tag(r["v"], word, taken)
                got[r["target"]] = tag
                if r["span"]:
                    edits[r["span"]] = tag
                else:
                    edits[(r["at"], r["at"])] = f"{r['sep']}v={tag}"
                out.append(f"{folder}/{rel}: worker URL {r['url']}?v={tag}")
            for (a, z), new in sorted(edits.items(), reverse=True):
                t = t[:a] + new + t[z:]
            if t != texts[rel]:
                texts[rel] = t
                write(full, t, dry)
                edited.add(rel)
                # its refs now carry new tags; keep them from being moved again on the next round
                olds[rel] = {r["target"]: None for r in worker_refs(t, rel, folder)}
                if f"{folder}/{rel}" not in changed:
                    changed.add(f"{folder}/{rel}")
                    moved = True
        if not moved:
            break
    return got


def bump_game(folder, base, changed, word, dry, out):
    root = os.path.join(REPO, folder)
    mine = sorted(f[len(folder) + 1:] for f in changed if f.startswith(folder + "/"))
    pages = root_pages(folder)
    texts = {p: read(os.path.join(root, p)) for p in pages}
    olds = {p: {q: v for q, v in local_tags(at(base, f"{folder}/{p}"))} for p in pages}
    own_tags = {q: v for p in pages for q, v in local_tags(texts[p]) if not q.startswith(("../", "/")) and v}
    taken = set(own_tags.values())
    # never hand a file a tag it (or any file here) had before: phones may still hold that old copy under the
    # same URL. So every tag these pages used in their recent history counts as taken too.
    taken |= used_tags(folder, pages)
    counters = [counter(v) for v in taken]
    shared = len(taken) == 1 and counters and counters[0]
    # 0. worker URLs in the folder's JS (they can make game.js / worker.js changed files for the pages below).
    # An importScripts tag shares the new tag the page's tag for that file will get: pick those first.
    prefer = {}
    for p in pages:
        for q, v in local_tags(texts[p]):
            tgt = posixpath.normpath(posixpath.join(folder, q))
            if tgt in changed and v is not None and olds[p].get(q) == v and tgt not in prefer:
                prefer[tgt] = house_tags.get(q) or (None if shared else new_tag(v, word, taken))
    for q, new in house_tags.items():
        prefer.setdefault(posixpath.normpath(posixpath.join(folder, q)), new)
    wtags = bump_workers(folder, base, changed, word, dry, out, taken, {k: v for k, v in prefer.items() if v})
    mine = sorted(f[len(folder) + 1:] for f in changed if f.startswith(folder + "/"))
    served = [f for f in mine if not f.startswith(("tools/", "docs/")) and not f.endswith(".md")]
    # 1. which tags must move: a changed own file, or (house mode) a changed ../house/ file, whose tag hasn't moved
    house = {"../" + f for f in changed if f.startswith("house/")}
    todo = set()
    for p in pages:
        for q, v in local_tags(texts[p]):
            hit = posixpath.normpath(q) in served or q in house
            if hit and v is not None and olds[p].get(q) == v:
                todo.add(q)
    if shared and todo & set(own_tags):
        pre, num = counters[0]
        new = f"{pre}{num + 1}"
        todo |= set(own_tags)   # one counter on every own tag: they all move together
        newtag = {q: new for q in todo if q in own_tags}
    else:
        newtag = {}
        for q in sorted(todo):
            if q.startswith("../"):
                continue   # house tags are set in house mode below
            c = counter(own_tags.get(q, ""))
            pick = wtags.get(posixpath.normpath(posixpath.join(folder, q))) or prefer.get(posixpath.normpath(posixpath.join(folder, q)))
            if pick:
                newtag[q] = pick
            elif c:
                hi = max(n for x in counters if x and x[0] == c[0] for n in [x[1]])
                newtag[q] = f"{c[0]}{hi + 1}"
            else:
                newtag[q] = date_tag(word, taken)
                taken.add(newtag[q])
    for q, new in house_tags.items():
        if q in todo:
            newtag[q] = new
    for p in pages:
        t = texts[p]
        for q, new in newtag.items():
            t = retag(t, q, new)
        if t != texts[p]:
            write(os.path.join(root, p), t, dry)
            hits = [(q, n) for q, n in sorted(newtag.items()) if q in {x for x, _ in local_tags(texts[p])}]
            out.append(f"{folder}/{p}: " + (", ".join(f"{q}?v={n}" for q, n in hits) if len(hits) <= 6
                                             else f"{len(hits)} tags -> ?v={hits[0][1]}"))
            served.append(p)
    # 2. the cache
    sw_path = os.path.join(root, "sw.js")
    sw = read(sw_path)
    if folder == "arcade":
        if served: out.append("arcade/sw.js: CACHE left for the hub (it hands out arcade-vNNN); say so in the hand-off")
    elif served and cache_name(sw) == cache_name(at(base, f"{folder}/sw.js")):
        m = re.search(r'(\bconst CACHE\s*=\s*[^;\n]*?)(\d+)(["\'][^;\n]*;)', sw)
        if not m:
            out.append(f"{folder}/sw.js: CACHE has no number to move; bump it by hand")
        else:
            sw = sw[:m.start()] + m.group(1) + str(int(m.group(2)) + 1) + m.group(3) + sw[m.end():]
            write(sw_path, sw, dry)
            out.append(f"{folder}/sw.js: CACHE {m.group(2)} -> {int(m.group(2)) + 1}")
    elif served:
        out.append(f"{folder}/sw.js: CACHE already moved since the base ({cache_name(sw)})")
    # 3. SHELL
    shell = shell_list(sw)
    if shell is None:
        out.append(f"{folder}/sw.js: no SHELL list found")
    else:
        have = {posixpath.normpath(x) for x in shell}
        miss = sorted({q for p in pages if p == "index.html" or p in shell for q, _ in local_tags(texts[p])
                       if posixpath.normpath(q) not in have and not q.startswith(("tools/", "../"))})
        if miss:
            out.append(f"{folder}/sw.js: ADD TO SHELL by hand: " + ", ".join(miss))
    return bool(served)


house_tags = {}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder")
    ap.add_argument("--word", default="fix")
    ap.add_argument("--base")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    folder = a.folder.strip("/\\")
    base = a.base or (git("merge-base", "HEAD", "origin/main") or "origin/main").strip()
    changed = changed_files(base)
    out = []
    if folder == "teeny-golf" and not a.dry_run:
        print("teeny-golf has its own bump script (it also rebuilds SHELL): running teeny-golf/tools/bump.py")
        sys.exit(subprocess.call([sys.executable, os.path.join(REPO, "teeny-golf", "tools", "bump.py")]))
    if folder == "house":
        files = sorted(f for f in changed if f.startswith("house/") and f.endswith((".js", ".css")))
        if not files:
            print("no house file changed since the base"); return
        taken = set()
        for pg in [os.path.join(dp, f) for dp, _, fns in os.walk(REPO) if ".git" not in dp for f in fns if f.endswith(".html")]:
            taken |= {v for q, v in local_tags(read(pg)) if q.startswith("../house/") and v}
        for f in files:
            house_tags["../" + f] = date_tag(a.word, taken); taken.add(house_tags["../" + f])
        # house workers (wordgrid-worker.js): their importScripts move first, then the games' worker URLs do
        htags = bump_workers("house", base, changed, a.word, a.dry_run, out, set(taken),
                             {"house/" + k[len("../house/"):]: v for k, v in house_tags.items()})
        for tgt, v in htags.items():
            house_tags.setdefault("../" + tgt, v)
        for f in sorted(f for f in changed if f.startswith("house/") and f.endswith(".js") and "../" + f not in house_tags):
            house_tags["../" + f] = date_tag(a.word, taken); taken.add(house_tags["../" + f])
        for g in game_folders() + ["arcade"]:
            bump_game(g, base, changed, a.word, a.dry_run, out)
    elif folder != "arcade" and not os.path.isfile(os.path.join(REPO, folder, "sw.js")):
        raise SystemExit(f"{folder}/sw.js not found: give a game folder (or 'house')")
    else:
        if not bump_game(folder, base, changed, a.word, a.dry_run, out):
            out.append(f"{folder}: nothing served has changed since {base[:10]}; nothing to bump")
    print(("(dry run) " if a.dry_run else "") + f"compared with {base[:10]}")
    print("\n".join(out) or "nothing to do")


if __name__ == "__main__":
    main()
