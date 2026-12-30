"""check_launch.py: has a launched game got every piece of its launch? Read only. (launch-a-game.md, Stage 2.)

    python tools/check_launch.py <id or folder>     one game, line by line
    python tools/check_launch.py --all              every game on the shelf, one line each (the drift baseline)

FAIL  no cover recipe in arcade/tools/covers/covers.html; no arcade/img/<id>.jpg; no <folder>/og-image.jpg;
      no ARCADE_ADDED, ARCADE_PLACE, ARCADE_KIND or ARCADE_ORDER entry; no `saves:` prefix in its games.js entry,
      or none that matches a key the game saves, or a localStorage key in its code that no `saves:` prefix (any game's,
      or move.js OTHER_SAVES) covers (Move my progress would leave it behind); no tools/smoke/hooks.json entry; for a game added in the last 40 days (and since the
      What's new list began, 2026-12-25), no What's new line naming it.
      no row in arcade/tools/covers/themes.py (its cover wall and card colour; check_covers only sees covers.html).
      A cast friend's home game (dress-up/tools/build_visit.py ARCADE) that isn't a games.js id: a "dress-up cast" row.
WARN  og-image.jpg older than the cover (remake it from the cover with arcade/tools/og/make_og.py);
      for that same fresh game, no NEWS_DATA notice in town.js (papers sometimes come down early).
      A cast friend whose home game is hidden. No portfolio card linking the game's folder, or a chip count in
      projects.html that doesn't match its cards (only when the portfolio clone sits beside this repo's main checkout,
      or COZY_PORTFOLIO points at it; it's another repo, so the fix is made there by hand).
A hidden game (ARCADE_HIDDEN) isn't launched yet: it is listed, not judged.
games.js is the master game list: see "games.js is the master list" in docs/playbooks/launch-a-game.md.
"""
import datetime, json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drift_lib import REPO, folder_ids, game_folders, games_js, hidden_ids, read, report  # noqa: E402

FRESH_DAYS = 40
OWN_PLACE = {"racer"}   # Toot Toot Rally lives at the Speedway (town.js), not in ARCADE_PLACE
LS_KEY = re.compile(r"""localStorage\.(?:get|set|remove)Item\(\s*["']([^"'\n]{1,60})["']|\b[A-Z_]*KEY\s*=\s*["']([^"'\n]{1,60})["']""")
BOARD_START = "2026-12-25"   # games added before the notice board and What's new list had no paper or line


def block(src, name):
    """The text of `window.NAME = { ... };` or `[ ... ];`, plus any NAME.push / NAME["id"] lines."""
    m = re.search(r"window\." + name + r"\s*=\s*([\[{])", src)
    if not m:
        return ""
    close = "]" if m.group(1) == "[" else "}"
    end = src.find("\n" + close, m.end())
    extra = "".join(re.findall(name + r"(?:\.push\([^)]*\)|\[[^\]]+\]\s*=[^;\n]*)", src))
    return src[m.end():end if end > 0 else len(src)] + extra


def last_change(path):
    """When a file last changed: its last commit time, or the file time if it has uncommitted changes."""
    rel = os.path.relpath(path, REPO).replace(os.sep, "/")
    dirty = subprocess.run(["git", "-C", REPO, "status", "--porcelain", "--", rel], capture_output=True, text=True).stdout.strip()
    if not dirty:
        t = subprocess.run(["git", "-C", REPO, "log", "-1", "--format=%ct", "--", rel], capture_output=True, text=True).stdout.strip()
        if t:
            return int(t)
    return int(os.path.getmtime(path))


def check(folder, gid, ctx):
    fails, warns = [], []
    q = re.escape(gid)
    if not re.search(r'["\']' + q + r'["\']|' + r'\b' + q + r'-v\d', ctx["covers"]):
        fails.append("no cover recipe")
    cover = os.path.join(REPO, "arcade", "img", gid + ".jpg")
    og = os.path.join(REPO, folder, "og-image.jpg")
    if not os.path.exists(cover):
        fails.append(f"no arcade/img/{gid}.jpg")
    if not os.path.exists(og):
        fails.append("no og-image.jpg")
    elif os.path.exists(cover) and last_change(og) < last_change(cover):
        warns.append("og-image.jpg older than the cover")
    for name in ("ARCADE_ADDED", "ARCADE_PLACE", "ARCADE_KIND", "ARCADE_ORDER"):
        if name == "ARCADE_PLACE" and gid in OWN_PLACE:
            continue
        if not re.search(r'["\']' + q + r'["\']', ctx[name]):
            fails.append("no " + name)
    code = "".join(read(os.path.join(dp, f)) for dp, dns, fns in os.walk(os.path.join(REPO, folder))
                   if not os.path.relpath(dp, os.path.join(REPO, folder)).startswith(("tools", "docs")) for f in fns if f.endswith((".js", ".html")))
    own = ctx["saves"].get(gid, [])
    if not own:
        fails.append("no saves: in its games.js entry")
    elif not any(re.search(r'["\'`]' + re.escape(p), code + ctx["reads"].get(gid, "")) for p in own):
        fails.append("no saves: prefix matches its save keys")
    lits = {k for m in LS_KEY.finditer(code) for k in m.groups() if k and " " not in k}
    loose = sorted(k for k in lits if not any(k.startswith(p) for p in ctx["all_saves"]))
    if loose:
        fails.append("Move my progress would leave behind " + ", ".join(loose[:4]) + " (add a saves: prefix)")
    if gid not in ctx["themes"]:
        fails.append("no themes.py row")
    if ctx["portfolio"] is not None and folder not in ctx["portfolio"]:
        warns.append("no portfolio card")
    if folder not in ctx["hooks"]:
        fails.append("no hooks.json win hook")
    added = re.search(r'["\']' + q + r'["\']\s*:\s*"(\d{4}-\d\d-\d\d)"', ctx["ARCADE_ADDED"])
    day = added.group(1) if added else ""
    fresh = day >= BOARD_START and (datetime.date.today() - datetime.date.fromisoformat(day)).days <= FRESH_DAYS
    if fresh:   # papers come down before their last day sometimes, so a missing one is a WARN
        if not re.search(r'game:\s*"' + q + r'"', ctx["news"]):
            warns.append("no NEWS_DATA notice")
        if ctx["name"].get(gid, "\0") not in ctx["whatsnew"]:
            fails.append("no What's new line")
    return fails, warns


def context():
    src = games_js()
    ctx = {n: block(src, n) for n in ("ARCADE_ADDED", "ARCADE_PLACE", "ARCADE_KIND", "ARCADE_ORDER")}
    ctx["covers"] = read(os.path.join(REPO, "arcade", "tools", "covers", "covers.html"))
    move = read(os.path.join(REPO, "arcade", "js", "move.js"))
    m = re.search(r"const OTHER_SAVES\s*=\s*\[(.*?)\];", move, re.S)
    other = re.findall(r'"([^"]+)"', m.group(1)) if m else []
    with open(os.path.join(REPO, "tools", "smoke", "hooks.json"), encoding="utf-8") as f:
        ctx["hooks"] = {k for k in json.load(f) if not k.startswith("_")}
    town = read(os.path.join(REPO, "arcade", "js", "town.js"))
    i = town.find("NEWS_DATA = [")
    ctx["news"] = town[i:town.find("\n  ];", i)] if i >= 0 else ""
    ctx["whatsnew"] = read(os.path.join(REPO, "arcade", "js", "whatsnew.js"))
    body = src[src.find("ARCADE_GAMES"):]
    ctx["name"], ctx["reads"] = {}, {}
    hits = list(re.finditer(r'\bid:\s*"([^"]+)",\s*name:\s*"([^"]+)"', body))
    for i, h in enumerate(hits):
        ctx["name"][h.group(1)] = h.group(2)
        ctx["reads"][h.group(1)] = re.sub(r"saves:\s*\[[^\]]*\]", "", body[h.end():hits[i + 1].start() if i + 1 < len(hits) else len(body)])
    ctx["saves"] = {}
    for h in re.finditer(r'\bid:\s*"([^"]+)",\s*name:\s*"[^"]+",\s*url:\s*"[^"]+",\s*img:\s*"[^"]+",\s*saves:\s*\[([^\]]*)\]', body):
        ctx["saves"][h.group(1)] = re.findall(r'"([^"]+)"', h.group(2))
    t = read(os.path.join(REPO, "arcade", "tools", "covers", "themes.py"))
    t = t[t.find("\nT = {"):]
    ctx["themes"] = set(re.findall(r'^\s*"([a-z0-9-]+)":\s*\(', t[:t.find("\n}")], re.M))
    v = read(os.path.join(REPO, "dress-up", "tools", "build_visit.py"))
    m = re.search(r"\nARCADE = \{(.*?)\n\}", v, re.S)
    ctx["cast"] = dict(re.findall(r'"([a-z0-9]+)":\s*"([a-z0-9-]+)"', re.sub(r"#[^\n]*", "", m.group(1)))) if m else {}
    ctx["portfolio"], ctx["portfolio_counts"] = portfolio()
    ctx["all_saves"] = other + [p for v in ctx["saves"].values() for p in v]
    return ctx


def portfolio():
    """(set of arcade folders the portfolio's cards link to, [count mismatches]), or (None, []) with no portfolio clone."""
    main = os.path.dirname(os.path.abspath(subprocess.run(["git", "-C", REPO, "rev-parse", "--git-common-dir"], capture_output=True,
                                                          text=True).stdout.strip() or os.path.join(REPO, ".git")))
    if not os.path.isabs(main):
        main = os.path.join(REPO, main)
    root = os.environ.get("COZY_PORTFOLIO") or os.path.join(os.path.dirname(main), "portfolio")
    inc = os.path.join(root, "_includes", "projects")
    if not os.path.isdir(inc):
        return None, []
    groups = {f[6:-5]: read(os.path.join(inc, f)) for f in os.listdir(inc) if f.startswith("group-") and f.endswith(".html")}
    links = set(re.findall(r'href="https://jaimewongly\.github\.io/([a-z0-9-]+)/"', "".join(groups.values())))
    page, bad = read(os.path.join(inc, "projects.html")), []
    cards = {g: len(re.findall(r"<h5>", h)) for g, h in groups.items()}
    for g, n in re.findall(r'data-show="([a-z]+)"[^>]*>[^<]*<b>(\d+)</b>', page):
        want = sum(cards.values()) if g == "all" else cards.get(g)
        if want is not None and int(n) != want:
            bad.append(f"chip {g} says {n}, {want} cards")
    for g, n in re.findall(r'data-group="([a-z]+)">\s*<h3[^>]*>[^<]*<small>(\d+) projects?</small>', page):
        if cards.get(g) is not None and int(n) != cards[g]:
            bad.append(f"{g} heading says {n}, {cards[g]} cards")
    return links, bad


def run(only=None, quiet=False):
    ids, hidden, ctx = folder_ids(), hidden_ids(), context()
    rows, waiting = [], []
    for f in game_folders():
        gid = ids.get(f)
        if only and f not in only and gid not in only:
            continue
        if gid is None:
            rows.append((f, [], ["not in ARCADE_GAMES"])); continue
        if gid in hidden:
            waiting.append(f); continue
        rows.append((f, *check(f, gid, ctx)))
    nosave = sorted(g for g in ctx["name"] if not ctx["saves"].get(g))   # hidden and retired games too: their saves still move
    if nosave and not only:
        rows.append(("games.js", ["no saves: for " + ", ".join(nosave)], []))
    if not only:
        unknown = sorted(f"{c} ({g})" for c, g in ctx["cast"].items() if g not in ctx["name"])
        asleep = sorted(f"{c} ({g})" for c, g in ctx["cast"].items() if g in hidden)
        if unknown or asleep:
            rows.append(("dress-up cast", ["home game not in games.js: " + ", ".join(unknown)] if unknown else [],
                         ["home game is hidden: " + ", ".join(asleep)] if asleep else []))
        if ctx["portfolio_counts"]:
            rows.append(("portfolio", [], ctx["portfolio_counts"]))
    if waiting and not quiet:
        print("hidden, not launched yet: " + ", ".join(waiting))
    return report("check_launch", rows, quiet)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args and "--all" not in sys.argv:
        raise SystemExit(__doc__)
    n = run(set(args[0].split(",")) if args else None, "--quiet" in sys.argv)
    if args:
        print("Reminder: the portfolio card (first in its kind group, counts bumped) is in the portfolio repo; check it by eye.")
    sys.exit(1 if n["FAIL"] else 0)
