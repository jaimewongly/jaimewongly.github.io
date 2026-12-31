"""check_wins.py: the win skip and How to play rules (wins.md, game-ui.md), by rough text matching. Read only.

    python tools/check_wins.py              every game
    python tools/check_wins.py masyu,racer  just these folders

WARN only (text matching can't be sure; check the game itself before changing it):
- no win skip found at all (fine for a short win; add the grace and skip to a show longer than about 2 s);
- a skip with no 1.2 s grace, or a 1200 ms grace not written as `GRACE = 1200` (so a search finds it);
- a skip with no "Tap to skip" chip;
- the How to play box: a click handler on it that checks `e.target` (closes only outside the card), or no click
  handler that closes it at all (it should close on a tap anywhere);
- the win card: no click handler on the win card's backdrop that closes it (a tap around the card should close
  it like "Admire it", wins.md). A card with no backdrop can use one page-level click handler that clicks Admire it.
  Games with no such card (a booth score, a results screen) are listed in NO_AROUND with the reason.
A game whose win is a short toast or a booth score may not need the skip: note it in DRIFT.md instead.
"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drift_lib import game_files, game_folders, read, report  # noqa: E402

HELPISH = re.compile(r"help|how[-_]?to|how[-_A-Z]|[\"']how[\"']|tutorial|rules", re.I)
OPENER = re.compile(r"btn|button|open|show", re.I)   # the "?" button opens the box; its handler doesn't count
GENERIC = re.compile(r"""querySelectorAll\(\s*["'][^"']*(?:dialog|modal|sheet|overlay)[^"']*["']\s*\)[^\n]{0,160}(?:click|pointerdown)""", re.I)
SKIP = re.compile(r"(?i)function\s+skip|skip(?:Show|Win|It|On|To|All|Anim)\b|\.skip\(|skip\s*[:=]\s*(?:\(|function)|data-skip|skip-chip|skipChip")
ON_TAP = re.compile(r"""(?:addEventListener\(\s*["'](?:click|pointerdown|pointerup)["']|\.onclick\s*=)""")
CLOSES = re.compile(r"\.close\(|hidden\s*=\s*true|setAttribute\(\s*[\"']hidden|classList\.(?:remove|toggle)\(|closeHelp|hideHelp|shut|\.open\s*=\s*false|display\s*=\s*[\"']none")
WINISH = re.compile(r"win|result|finish|complete|solved|end-?card|end-?back|hole-?card|world-?card", re.I)
# a card with no backdrop of its own: one click handler on the whole page that does what Admire it does
DOC_AROUND = re.compile(r"(?i)admire|cardX")
# games whose win screen is not a card over the board, so a tap-around close doesn't fit (checked by hand, 2026-12-29)
NO_AROUND = {
    "crossroads": "a booth-style round: the score card is the start/again hub of an endless round, no board to admire",
    "mole-pop": "a booth game: keeps its banded score card (wins.md), nothing left to admire",
    "double-bubble": "2048-style: the card is a Keep going / New game choice mid-game, not a finished board",
    "dress-up": "no win: a dress-up toy with no end",
    "fish-tanks": "the card is an inline panel under the board, so nothing is covered and there is no backdrop",
    "racer": "the race ends on a results screen (podium and list), not a card over the track",
    "sunny-slice-pizzeria": "the day ends on a Phaser results card (Next day / Shop / Home), not a finished board",
    "seating-plan": "the Dinner is served card sits on the empty sideboard inside the room, covering nothing, so there is nothing to admire around it",
    "sweet-sleuth": "already closes on a tap on its backdrop (#card, e.target check), the same as Admire it",
}
WIN_BTN = re.compile(r"btn|button|new|again|next|admire|share|all\b|play|close-?btn|thumb|name", re.I)   # the card's own buttons
WIN_CLOSES = re.compile(CLOSES.pattern + r"|admire|close\w*\(|dismiss\w*\(|hide\w*\(|onward|skip", re.I)
TARGET = re.compile(r"\.target\s*(?:===?|!==?)|(?:===?|!==?)\s*\w+\.target\b|\.target\.closest\(|contains\(\s*\w+\.target\)")


def check(folder):
    warns = []
    files = [f for f in game_files(folder, (".js", ".html")) if not f.endswith(".min.js") and os.sep + "vendor" + os.sep not in f]
    code = "\n".join(read(f) for f in files)
    skips = bool(SKIP.search(code)) or bool(re.search(r"(?i)tap to skip", code))
    if not skips:
        warns.append("no win skip found")
    elif not re.search(r"\bGRACE(?:_MS)?\s*=\s*(?:1200|1\.2)\b", code):   # GRACE = 1.2 (seconds) counts too
        if re.search(r"(?i)(grace|skip)[^\n]{0,80}\b1200\b|\b1200\b[^\n]{0,80}(grace|skip)|now\(\)[^\n]{0,40}<\s*1200\b", code):
            warns.append("1.2 s grace not written as GRACE = 1200")
        else:
            warns.append("win skip without the 1.2 s grace")
    if skips and not re.search(r"(?i)tap to skip", code):
        warns.append('no "Tap to skip" chip')
    lines = code.split("\n")
    handlers = []
    for i, ln in enumerate(lines):
        m = ON_TAP.search(ln)
        who = ln[:m.start()] if m else ""
        if m and HELPISH.search(who) and not OPENER.search(who):
            one = ln.rstrip().endswith((");", ")", "};")) and ln.count("(") <= ln.count(")")
            handlers.append(ln if one else "\n".join(lines[i:i + 4]))
    closers = [h for h in handlers if CLOSES.search(h)]
    if any(TARGET.search(h) for h in closers):
        warns.append("How to play may close only outside the card (an e.target check)")
    elif not closers and not GENERIC.search(code):
        warns.append("no tap-anywhere How to play close found")
    wins = []
    for i, ln in enumerate(lines):
        m = ON_TAP.search(ln)
        who = ln[:m.start()] if m else ""
        if m and WINISH.search(who) and not WIN_BTN.search(who):
            wins.append("\n".join(lines[i:i + 4]))
        elif m and re.search(r"\bdocument\.\s*$", who) and DOC_AROUND.search("\n".join(lines[i:i + 7])):
            wins.append("\n".join(lines[i:i + 7]))
    if folder in NO_AROUND:
        pass
    elif not any(WIN_CLOSES.search(h) for h in wins) and not GENERIC.search(code):
        warns.append("no tap-anywhere win card close found (a tap around the card should close it)")
    return [], warns


def run(only=None, quiet=False):
    return report("check_wins", [(f, *check(f)) for f in game_folders() if not only or f in only], quiet)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    run(set(args[0].split(",")) if args else None, "--quiet" in sys.argv)
    sys.exit(0)   # a WARN list, never a failure
