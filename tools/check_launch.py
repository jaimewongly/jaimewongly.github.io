"""check_launch.py: has a launched game got every piece of its launch? Read only. (launch-a-game.md, Stage 2.)

    python tools/check_launch.py <id or folder>     one game, line by line
    python tools/check_launch.py --all              every game on the shelf, one line each (the drift baseline)

FAIL  no cover recipe in arcade/tools/covers/covers.html; no arcade/img/<id>.jpg; no <folder>/og-image.jpg;
      no ARCADE_ADDED, ARCADE_PLACE, ARCADE_KIND or ARCADE_ORDER entry; no move.js SAVES prefix that matches a
      key the game saves; no tools/smoke/hooks.json entry; for a game added in the last 40 days (and since the
      What's new list began, 2026-12-25), no What's new line naming it.
WARN  og-image.jpg older than the cover (remake it from the cover with arcade/tools/og/make_og.py);
      for that same fresh game, no NEW_NEWS paper in town.js (papers sometimes come down early).
A hidden game (ARCADE_HIDDEN) isn't launched yet: it is listed, not judged. The portfolio card lives in another
repo, so it can't be checked here: the single-game run prints a reminder.
"""
import datetime, json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drift_lib import REPO, folder_ids, game_folders, games_js, hidden_ids, read, report  # noqa: E402

FRESH_DAYS = 40
OWN_PLACE = {"racer"}   # Toot Toot Rally lives at the Speedway (town.js), not in ARCADE_PLACE
SHARED_SAVES = {"racer": "cozy.racer"}   # racer saves under the shared "cozy." prefix (cozy.racer.*, cozy.tootle-rally)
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
    keys = "".join(read(os.path.join(dp, f)) for dp, dns, fns in os.walk(os.path.join(REPO, folder))
                   if not os.path.relpath(dp, os.path.join(REPO, folder)).startswith(("tools", "docs")) for f in fns if f.endswith((".js", ".html")))
    keys += ctx["reads"].get(gid, "")
    if not any(re.search(r'["\'`]' + re.escape(p), keys) for p in ctx["saves"] + [SHARED_SAVES.get(gid, "\0")]):
        fails.append("no move.js SAVES prefix matches its save keys")
    if folder not in ctx["hooks"]:
        fails.append("no hooks.json win hook")
    added = re.search(r'["\']' + q + r'["\']\s*:\s*"(\d{4}-\d\d-\d\d)"', ctx["ARCADE_ADDED"])
    day = added.group(1) if added else ""
    fresh = day >= BOARD_START and (datetime.date.today() - datetime.date.fromisoformat(day)).days <= FRESH_DAYS
    if fresh:   # papers come down before their last day sometimes, so a missing one is a WARN
        if not re.search(r'game:\s*"' + q + r'"', ctx["news"]):
            warns.append("no NEW_NEWS paper")
        if ctx["name"].get(gid, "\0") not in ctx["whatsnew"]:
            fails.append("no What's new line")
    return fails, warns


def context():
    src = games_js()
    ctx = {n: block(src, n) for n in ("ARCADE_ADDED", "ARCADE_PLACE", "ARCADE_KIND", "ARCADE_ORDER")}
    ctx["covers"] = read(os.path.join(REPO, "arcade", "tools", "covers", "covers.html"))
    move = read(os.path.join(REPO, "arcade", "js", "move.js"))
    m = re.search(r"const SAVES\s*=\s*\[(.*?)\];", move, re.S)
    ctx["saves"] = [p for p in re.findall(r'"([^"]+)"', re.sub(r"//[^\n]*", "", m.group(1)) if m else "") if p not in ("arcade.", "cozy.")]
    with open(os.path.join(REPO, "tools", "smoke", "hooks.json"), encoding="utf-8") as f:
        ctx["hooks"] = {k for k in json.load(f) if not k.startswith("_")}
    town = read(os.path.join(REPO, "arcade", "js", "town.js"))
    i = town.find("NEW_NEWS = [")
    ctx["news"] = town[i:town.find("\n  ];", i)] if i >= 0 else ""
    ctx["whatsnew"] = read(os.path.join(REPO, "arcade", "js", "whatsnew.js"))
    body = src[src.find("ARCADE_GAMES"):]
    ctx["name"], ctx["reads"] = {}, {}
    hits = list(re.finditer(r'\bid:\s*"([^"]+)",\s*name:\s*"([^"]+)"', body))
    for i, h in enumerate(hits):
        ctx["name"][h.group(1)] = h.group(2)
        ctx["reads"][h.group(1)] = body[h.end():hits[i + 1].start() if i + 1 < len(hits) else len(body)]
    return ctx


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
