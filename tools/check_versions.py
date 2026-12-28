"""check_versions.py: will players get the new files? Read only. Compares this checkout with origin/main.

    python tools/check_versions.py                  every game (changed games get the full check)
    python tools/check_versions.py --base main      compare with another ref (default: the merge base with origin/main)
    python tools/check_versions.py masyu,racer      just these folders

For a game with changed files (committed or not, tools/ docs/ and *.md don't count):
FAIL  sw.js CACHE didn't move;
      a changed script or stylesheet is still loaded with its old ?v= in some page;
      a changed ../house/ file is still loaded with its old ?v= by this game.
For every game:
FAIL  a game file loaded with a tag in index.html (or another page in SHELL) is missing from sw.js SHELL
      (WARN for a borrowed ../house/ or ../dress-up/ file: the ?v= prefetch in most sw.js files keeps those too).
The arcade: games.js must carry the same ?v= in all five pages that load it (index, town, museum, move, order),
and a new one when it changed. An unmoved arcade CACHE is a WARN only (the hub hands out arcade-vNNN).
See docs/playbooks/cache-and-versions.md; `python tools/bump.py <folder>` does the game bumps.
"""
import os, posixpath, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drift_lib import REPO, game_folders, git, local_tags, read, report  # noqa: E402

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
    return fails, warns, bool(served or stale)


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
    if not quiet:
        print(f"(compared with {base[:10]}; {touched} game(s) with changed files)")
    return report("check_versions", rows, quiet)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    base = sys.argv[sys.argv.index("--base") + 1] if "--base" in sys.argv else None
    if base in args: args.remove(base)
    n = run(set(args[0].split(",")) if args else None, base, "--quiet" in sys.argv)
    sys.exit(1 if n["FAIL"] else 0)
