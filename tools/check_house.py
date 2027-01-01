"""check_house.py: does each game follow the house file rules? Read only.

    python tools/check_house.py              every game
    python tools/check_house.py masyu,racer  just these folders
    python tools/check_house.py --quiet      only the counts

FAIL  an own copy of a house file (house-kit.js, house-frame.css, ...) instead of ../house/;
      emoji or emoji-like symbols (★ ✓ ♥ ...) in index.html or js/ (comments are skipped);
      a local <script> or stylesheet tag in a page with no ?v= (players keep the old file).
WARN  index.html doesn't load one of the four house files from ../house/;
      no `overflow-x: clip` (the overflow-clip lines in game-ui.md);
      a `navigator.vibrate` call (the website never buzzes);
      the browser's own confirm() or alert() (use a house sheet);
      a "are you sure" / "start over?" / "restart?" / "new game?" ask wired to Restart or New
      (style-guide.md tool row: they act straight away; CONFIRM_OK lists the real exceptions).
See docs/playbooks/game-ui.md and DRIFT.md.
"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drift_lib import REPO, game_folders, game_files, local_tags, pages, read, report  # noqa: E402

HOUSE_FILES = ["house-kit.js", "house-icons.js", "house-base.css", "house-frame.css"]
NO_FRAME = {"racer", "sunny-slice-pizzeria"}   # DRIFT.md: these two have no frame on purpose for now
# emoji pictographs, dingbats (✓ ✗ ★ ♥ ☀ ...), the media symbols (⏸ ⏩) and the emoji variation selector
EMOJI = re.compile("[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B50\u2B55\u23E9-\u23FA\u231A\u231B\uFE0F]")


CONFIRM_OK = {"sunny-slice-pizzeria"}   # its Start over wipes a whole save, so it may ask
ASK_WORDS = re.compile(r"are you sure|start\b[^<>?.]{0,20}\bover\?|restart\b[^<>?.]{0,20}\?|(?:a )?new game\?|fresh rack\?", re.I)
RESTART_NEW = re.compile(r"restart|start.?over|new.?game|newBtn|btnNew|\bnewPuzzle|\bnewRound|newGame|reset", re.I)


def keep_lines(m):   # a removed comment leaves its line breaks, so line numbers stay true
    return "\n" * m.group(0).count("\n")


def strip_comments(src, html=False):
    if html:
        src = re.sub(r"<!--.*?-->", keep_lines, src, flags=re.S)
    src = re.sub(r"/\*.*?\*/", keep_lines, src, flags=re.S)
    return re.sub(r"(^|[^:\"'\\\w])//[^\n]*", r"\1", src)


def check(folder):
    root = os.path.join(REPO, folder)
    fails, warns = [], []
    files = game_files(folder)
    own = sorted({os.path.basename(f) for f in files if os.path.basename(f) in HOUSE_FILES})
    if own:
        fails.append("own copy of " + ", ".join(own))
    emo = []
    for f in files:
        if f.endswith(".css") or (f.endswith(".html") and os.path.dirname(f) != root):
            continue
        if not (f.endswith(".html") or os.sep + "js" + os.sep in f) or f.endswith(".min.js") or os.sep + "vendor" + os.sep in f:
            continue   # someone else's library (matter.min.js) is not game UI
        for ln, line in enumerate(strip_comments(read(f), f.endswith(".html")).split("\n"), 1):
            for ch in set(EMOJI.findall(line)):
                emo.append(f"{os.path.relpath(f, root).replace(os.sep, '/')}:{ln} U+{ord(ch):04X}")
    if emo:
        fails.append(f"emoji-like symbols ({len(emo)}): " + ", ".join(emo[:4]) + (" ..." if len(emo) > 4 else ""))
    untagged = []
    for p in pages(folder):
        for path, v in local_tags(read(p)):
            if v is None and not path.startswith("tools/"):   # a test-only helper written in by script
                untagged.append(f"{os.path.basename(p)}:{path}")
    if untagged:
        fails.append("no ?v= on " + ", ".join(untagged[:4]) + (" ..." if len(untagged) > 4 else ""))
    idx = read(os.path.join(root, "index.html"))
    missing = [h for h in HOUSE_FILES if not re.search(r'"\.\./house/(?:js|css)/' + re.escape(h), idx)
               and not (h == "house-frame.css" and folder in NO_FRAME)]
    if missing:
        warns.append("index.html doesn't load ../house/ " + ", ".join(missing))
    styles = idx + "".join(read(f) for f in files if f.endswith(".css"))
    if not re.search(r"overflow-x\s*:\s*clip", styles):
        warns.append("no overflow-x: clip")
    code = "".join(strip_comments(read(f), f.endswith(".html")) for f in files if not f.endswith(".css"))
    if "navigator.vibrate" in code:
        warns.append("navigator.vibrate")
    if re.search(r"(?<![\w.$])(?:window\.)?(?:confirm|alert)\s*\(", code):
        warns.append("browser confirm()/alert()")
    if folder not in CONFIRM_OK:
        ask = []   # dialog wording in markup or script (comments are stripped), or a confirm() next to a restart/new name
        for f in files:
            if f.endswith(".css") or f.endswith(".min.js") or os.sep + "vendor" + os.sep in f or os.sep + "tools" + os.sep in f:
                continue
            if not (f.endswith((".html", ".js"))):
                continue
            src = strip_comments(read(f), f.endswith(".html"))
            name = os.path.relpath(f, root).replace(os.sep, "/")
            for m in ASK_WORDS.finditer(src):
                ask.append(f"{name}:{src.count(chr(10), 0, m.start()) + 1} \"{m.group(0)}\"")
            for m in re.finditer(r"(?<![\w.$])(?:window\.)?confirm\s*\(", src):
                if RESTART_NEW.search(src[max(0, m.start() - 300):m.end() + 300]):
                    ask.append(f"{name}:{src.count(chr(10), 0, m.start()) + 1} confirm()")
        if ask:
            warns.append(f"asks before Restart/New ({len(ask)}): " + ", ".join(ask[:3]) + (" ..." if len(ask) > 3 else ""))
    return fails, warns


def run(only=None, quiet=False):
    folders = [f for f in game_folders() if not only or f in only]
    return report("check_house", [(f, *check(f)) for f in folders], quiet)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    n = run(set(args[0].split(",")) if args else None, "--quiet" in sys.argv)
    sys.exit(1 if n["FAIL"] else 0)
