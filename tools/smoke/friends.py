"""The friends-list check: does every place that lists the cast have the whole current cast, and no retired friends?

    python tools/smoke/friends.py              -> tools/smoke/out/friends.md (and printed)

No browser. It reads the games' code in this repo.

- The current cast is whoever the Dress-Up Closet can dress: the ids in dress-up/js/cast.js.
- A "cast list" is any code file that names six or more of the cast as quoted words or as `name:` keys
  (a pool, a table of drawings, a file list). The check says who is missing from each.
- Retired friends (friends.json) must not be named anywhere in a game's code. Comments are listed apart.
- Copies of the closet's shared files (visit.js) must match the closet's own, and no game may keep a copy at all:
  every game loads ../dress-up/js/visit.js (the pizzeria used to keep its own stale one).
- Every friend in the cast has a plushie in house/js/plushies.js (except "no_plushie" in friends.json), and every
  room plushie picker reads them all through R.plushOptions instead of a hand-picked list.

A list can be short on purpose (a game may only invite some friends). Put those in friends.json under
"on_purpose" with the reason, and the check stops reporting them.
"""
import hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
SKIP_DIRS = {"tools", "docs", "dev", "node_modules", "test", "tests", "vendor", "img", "audio", "sounds", "fonts"}
LIST_AT = 6          # a file naming at least this many of the cast is treated as a cast list
NEARLY = 4           # missing this many or fewer = "nearly full", most likely a miss


def code_files(root):
    for game in sorted(os.listdir(root)):
        top = os.path.join(root, game)
        if not os.path.isdir(top) or game in ("tools",) or game.startswith("."):
            continue
        for base, dirs, files in os.walk(top):
            dirs[:] = [d for d in dirs if d.lower() not in SKIP_DIRS and not d.startswith(("_", "."))]
            for fn in sorted(files):
                if fn.endswith((".js", ".json", ".html")) and not fn.endswith(".min.js"):
                    yield game, os.path.join(base, fn)


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else REPO
    with open(os.path.join(HERE, "friends.json"), encoding="utf-8") as f:
        cfg = json.load(f)
    src = open(os.path.join(root, "dress-up", "js", "cast.js"), encoding="utf-8").read()
    cast = list(json.loads(re.search(r"window\.CAST = (\{.*?\});\s*$", src, re.M).group(1)))
    names = cfg.get("names", {})
    retired = cfg.get("retired", [])
    on_purpose = cfg.get("on_purpose", {})
    # a friend counts as listed when named as a quoted word or part of one ("capy", "party-capy", "tea/capy-flag.svg",
    # "Capy") or as a `capy:` key; words inside sentences don't count
    def listy(c):
        w = "(?:%s)" % "|".join(sorted({c, names.get(c, c).lower()}))
        return re.compile(r"""(?:["'`][\w./-]*?(?<![A-Za-z])%s(?![A-Za-z])[\w./-]*["'`]|(?<![\w.$-])%s\s*:)""" % (w, w), re.I)
    cast_re = {c: listy(c) for c in cast}
    retired_re = {r: re.compile(r"(?<![A-Za-z])%s(?![A-Za-z])" % r, re.I) for r in retired}

    lists, old, copies = [], [], []
    shared = {}
    for fn in cfg.get("shared_files", []):
        p = os.path.join(root, fn)
        if os.path.exists(p):
            shared[os.path.basename(fn)] = (fn, hashlib.sha256(open(p, "rb").read()).hexdigest())
    for game, path in code_files(root):
        rel = os.path.relpath(path, root).replace(os.sep, "/")
        raw = open(path, "rb").read()
        text = raw.decode("utf-8", "replace")
        have = [c for c in cast if cast_re[c].search(text)]
        if len(have) >= LIST_AT and rel not in on_purpose:
            missing = [c for c in cast if c not in have]
            if missing:
                lists.append((rel, len(have), missing))
        for r, rx in retired_re.items():
            for i, line in enumerate(text.split("\n"), 1):
                if len(line) < 4000 and rx.search(line):
                    s = line.strip()
                    m = rx.search(line)
                    comment = s.startswith(("//", "*", "/*", "<!--")) or "//" in line[:m.start()]
                    old.append((rel, i, r, "comment" if comment else "code", s[:110]))
                elif len(line) >= 4000 and rx.search(line):
                    old.append((rel, i, r, "code", "(a very long line of drawing data)"))
        base = os.path.basename(path)
        if base in shared and rel != shared[base][0] and hashlib.sha256(raw).hexdigest() != shared[base][1]:
            copies.append((rel, shared[base][0]))

    # the shared closet file is loaded, never copied: a visit.js anywhere but dress-up/js is a stale copy waiting to happen
    for game, path in code_files(root):
        rel = os.path.relpath(path, root).replace(os.sep, "/")
        if os.path.basename(path) == "visit.js" and rel != "dress-up/js/visit.js":
            copies.append((rel, "dress-up/js/visit.js (delete it: load ../dress-up/js/visit.js instead)"))
    pz = os.path.join(root, "sunny-slice-pizzeria", "js", "pizza-cast.js")
    if os.path.exists(pz) and "../dress-up/js/visit.js" not in open(pz, encoding="utf-8").read():
        copies.append(("sunny-slice-pizzeria/js/pizza-cast.js", "dress-up/js/visit.js (it must load the shared file on every host)"))

    # every friend has a plushie, and every room plushie picker is automatic
    problems = []
    pl = os.path.join(root, "house", "js", "plushies.js")
    if os.path.exists(pl):
        have_pl = set(re.findall(r'^"([\w-]+)":', open(pl, encoding="utf-8").read(), re.M))
        for c in cast:
            if c not in have_pl and c not in cfg.get("no_plushie", []):
                problems.append(f"{names.get(c, c.capitalize())} has no plushie in house/js/plushies.js (bake one, or list them under no_plushie in friends.json)")
    rd = os.path.join(root, "arcade", "js")
    if os.path.isdir(rd):
        for fn in sorted(os.listdir(rd)):
            if fn.startswith("room-") and fn.endswith(".js"):
                for i, line in enumerate(open(os.path.join(rd, fn), encoding="utf-8").read().split("\n"), 1):
                    if re.search(r"\boptions: (?!TRAVELLERS)[A-Z]+,\s*tile: (plush|friend|buddy)\w*Tile", line):
                        problems.append(f"arcade/js/{fn}:{i} has a hand-picked plushie list; use get options() {{ return R.plushOptions(LEAD); }}")

    label = lambda c: names.get(c, c.capitalize())
    L = ["# Friends-list check", "",
         f"- The current cast ({len(cast)}): " + ", ".join(label(c) for c in cast),
         f"- Retired, must not appear: {', '.join(r.capitalize() for r in retired) or 'nobody'}", ""]
    near = [x for x in lists if len(x[2]) <= NEARLY]
    part = [x for x in lists if len(x[2]) > NEARLY]
    L += [f"## Cast lists missing a friend or two ({len(near)})", "", "These name nearly everyone, so a gap is most likely a miss.", ""]
    L += (["| File | Has | Missing |", "|---|---|---|"] + [f"| {r} | {n} of {len(cast)} | {', '.join(label(c) for c in m)} |" for r, n, m in near]) if near else ["None."]
    L += ["", f"## Shorter lists ({len(part)})", "", "These name only some of the cast. That may be on purpose; if so, add the file to `friends.json`.", ""]
    L += (["| File | Has | Missing |", "|---|---|---|"] + [f"| {r} | {n} of {len(cast)} | {', '.join(label(c) for c in m)} |" for r, n, m in part]) if part else ["None."]
    code = [o for o in old if o[3] == "code"]; comm = [o for o in old if o[3] == "comment"]
    L += ["", f"## Retired friends still in the code ({len(code)})", ""]
    L += (["| File | Line | Who | Text |", "|---|---|---|---|"] + [f"| {r} | {i} | {w.capitalize()} | `{t.replace('|', '/').replace('`', chr(39))}` |" for r, i, w, _, t in code]) if code else ["None."]
    L += ["", f"## Retired friends named only in comments ({len(comm)})", ""]
    L += (["| File | Line | Who |", "|---|---|---|"] + [f"| {r} | {i} | {w.capitalize()} |" for r, i, w, _, t in comm]) if comm else ["None."]
    L += ["", f"## Copies of the closet's shared files that differ ({len(copies)})", ""]
    L += [f"- {r} is not the same as {o}" for r, o in copies] or ["None."]
    L += ["", f"## Plushies ({len(problems)})", ""]
    L += [f"- {x}" for x in problems] or ["None."]
    L.append("")
    out = os.path.join(HERE, "out"); os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "friends.md"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(L))
    sys.stdout.reconfigure(encoding="utf-8")
    print("\n".join(L))
    sys.exit(1 if near or code or copies or problems else 0)


if __name__ == "__main__":
    main()
