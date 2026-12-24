"""Checks every puzzle against STYLE.md and builds js/puzzles.js for the game.

    python tools/check.py            # check all puzzles, write js/puzzles.js
    python tools/check.py --answers  # also print answers + explanations (markdown) to stdout

What it checks
- Grid: rectangular, 180-degree symmetric, every white square in an entry, entries 3+ letters, all whites connected.
- Every entry has exactly one clue, numbered the usual way, and the answer in the clue matches the grid letters
  (so all crossings agree).
- Each clue's wordplay formula rebuilds the answer exactly (anagram letters, hidden words, containers, reversals...).
- The definition sits at the very start or the very end of the clue.
- Every indicator is on STYLE.md's list for that device, and appears in the clue.
- Every abbreviation is on STYLE.md's table.
- Every word of the clue is accounted for: definition, indicator, wordplay source, or a STYLE.md link/joiner word.
- Enumeration matches the answer length. No answer used twice in the collection.

Wordplay formula (the "wp" field)
  {doctor:DR}        abbreviation from STYLE.md (the words must be in the clue)
  {vehicle=CAR}      synonym / plain word (the words must be in the clue)
  CAR                a bare letter string with no clue source (only inside snd(... > X) or to show a result)
  ana[mixed](listen)                 anagram of clue words
  hid[some](cat tolerated)           hidden word across clue words
  rev[back](X)                       reversal of X
  ins[in](X, Y)                      X goes inside Y
  out[around](Y, X)                  Y goes around X
  dfirst[headless](X) dlast[endless](X) dmid[heartless](X)  drop first / last / middle letter
  delw[without](X, Y)                X with Y taken out
  first[at first](apple) last[finally](apple) mid[heart of](apple)  letter picks
  firsts[initially](some clue words) first letters of several words
  snd[we hear](X > RESULT)           homophone: X sounds like RESULT
  dd                                 double definition (uses "def" and "def2")
  A + B + C                          charade: pieces joined in this order
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STYLE = (ROOT / "STYLE.md").read_text(encoding="utf-8")


# ---------------------------------------------------------------- STYLE.md lists
def style_lists():
    ind = {}
    for m in re.finditer(r"^- \*\*([a-z_]+):\*\* (.+)$", STYLE, re.M):
        ind[m.group(1)] = [w.strip().lower() for w in m.group(2).split(",") if w.strip()]
    abbr = {}
    sec = STYLE.split("## 4. Abbreviations", 1)[1].split("## 5.", 1)[0]
    for m in re.finditer(r"^\| ([^|]+?) \| ([A-Z, ]+) \| ([^|]+?) \|$", sec, re.M):
        WHY[m.group(1).strip().lower()] = m.group(3).strip()
        abbr[m.group(1).strip().lower()] = [x.strip() for x in m.group(2).split(",")]
    return ind, abbr


WHY = {}  # abbreviation -> its reason, from STYLE.md's Why column


IND, ABBR = style_lists()
LINKS = set(IND.pop("links"))
JOINERS = set(IND.pop("joiners"))
OP_IND = {
    "ana": ["anagram"], "hid": ["hidden"], "rev": ["reversal", "reversal_down"],
    "ins": ["container_in"], "out": ["container_out"],
    "dfirst": ["delete_first"], "dlast": ["delete_last"], "dmid": ["delete_middle"], "delw": ["delete_named"],
    "first": ["first_letter"], "firsts": ["first_letter"], "last": ["last_letter"], "mid": ["middle_letter"],
    "snd": ["homophone"],
}
TYPE_NAMES = {
    "anagram": "Anagram", "hidden": "Hidden word", "charade": "Charade", "container": "Container",
    "reversal": "Reversal", "deletion": "Deletion", "homophone": "Homophone", "double": "Double definition",
    "andlit": "&lit (all in one)",
}
# every indicator belongs to one list only
_seen = {}
for k, ws in IND.items():
    for w in ws:
        if w in _seen and {k, _seen[w]} != {"reversal", "reversal_down"}:
            raise SystemExit(f"STYLE.md: indicator '{w}' is in both {k} and {_seen[w]}")
        _seen[w] = k


def letters(s):
    return re.sub(r"[^A-Z]", "", s.upper())


def norm_words(s):
    s = s.lower().replace("’", "'")
    s = re.sub(r"\(\d+(?:[,-]\d+)*\)\s*$", "", s)
    return re.findall(r"[a-z]+(?:'[a-z]+)?", s)


# ---------------------------------------------------------------- formula parser
class P:
    def __init__(self, s):
        self.s, self.i = s, 0

    def ws(self):
        while self.i < len(self.s) and self.s[self.i] == " ":
            self.i += 1

    def peek(self):
        self.ws()
        return self.s[self.i] if self.i < len(self.s) else ""

    def eat(self, ch):
        self.ws()
        if not self.s.startswith(ch, self.i):
            raise ValueError(f"expected '{ch}' at {self.i} in: {self.s}")
        self.i += len(ch)

    def until(self, stops):
        self.ws()
        j = self.i
        depth = 0
        while j < len(self.s):
            c = self.s[j]
            if c in "([{":
                depth += 1
            elif c in ")]}":
                if depth == 0 and c in stops:
                    break
                depth -= 1
            elif depth == 0 and c in stops:
                break
            j += 1
        out = self.s[self.i:j].strip()
        self.i = j
        return out

    def expr(self):
        parts = [self.term()]
        while self.peek() == "+":
            self.eat("+")
            parts.append(self.term())
        return parts[0] if len(parts) == 1 else {"op": "seq", "parts": parts}

    def term(self):
        c = self.peek()
        if c == "{":
            self.eat("{")
            body = self.until("}")
            self.eat("}")
            m = re.fullmatch(r"(.+?)\s*([:=])\s*([A-Z]+)", body)
            if not m:
                raise ValueError(f"bad substitution {{{body}}}")
            return {"op": "abbr" if m.group(2) == ":" else "syn", "text": m.group(1).strip(), "out": m.group(3)}
        m = re.match(r"\s*([a-z]+)", self.s[self.i:])
        if m and self.s[self.i + m.end():].lstrip().startswith(("[", "(")):
            op = m.group(1)
            self.i += m.end()
            ind = None
            if self.peek() == "[":
                self.eat("[")
                ind = self.until("]")
                self.eat("]")
            self.eat("(")
            node = {"op": op, "ind": ind}
            if op in ("ana", "hid", "first", "last", "mid", "firsts"):
                node["text"] = self.until(")")
            elif op in ("ins", "out", "delw"):
                node["a"] = self.expr()
                self.eat(",")
                node["b"] = self.expr()
            elif op == "snd":
                node["a"] = self.expr()
                self.eat(">")
                node["res"] = self.until(")")
            else:
                node["a"] = self.expr()
            self.eat(")")
            return node
        m = re.match(r"\s*([A-Z]+)", self.s[self.i:])
        if m:
            self.i += m.end()
            return {"op": "bare", "out": m.group(1)}
        if self.s[self.i:].strip() == "dd":
            self.i = len(self.s)
            return {"op": "dd"}
        raise ValueError(f"cannot parse at {self.i}: {self.s}")


def parse(s):
    p = P(s)
    e = p.expr()
    if p.i < len(p.s.rstrip()):
        raise ValueError(f"trailing text in: {s}")
    return e


# ---------------------------------------------------------------- evaluation
def has_ana(n):
    if n["op"] in ("ana",):
        return True
    return any(has_ana(n[k]) for k in ("a", "b") if k in n) or any(has_ana(p) for p in n.get("parts", []))


def length(n):
    op = n["op"]
    if op in ("ana",):
        return len(letters(n["text"]))
    if op == "seq":
        return sum(length(p) for p in n["parts"])
    if op in ("ins", "out"):
        return length(n["a"]) + length(n["b"])
    if op == "rev":
        return length(n["a"])
    return len(val(n))


def val(n):
    """Concrete value of a node with no anagram inside."""
    op = n["op"]
    if op in ("abbr", "syn", "bare"):
        return n["out"]
    if op == "seq":
        return "".join(val(p) for p in n["parts"])
    if op == "rev":
        return val(n["a"])[::-1]
    if op == "first":
        return letters(n["text"])[0]
    if op == "last":
        return letters(n["text"])[-1]
    if op == "mid":
        w = letters(n["text"])
        if len(w) % 2 == 0:
            raise ValueError(f"'{n['text']}' has no single middle letter")
        return w[len(w) // 2]
    if op == "firsts":
        return "".join(w[0] for w in n["text"].upper().split())
    if op == "dfirst":
        return val(n["a"])[1:]
    if op == "dlast":
        return val(n["a"])[:-1]
    if op == "dmid":
        w = val(n["a"])
        if len(w) % 2 == 0:
            raise ValueError("heartless needs an odd length")
        return w[: len(w) // 2] + w[len(w) // 2 + 1:]
    if op == "snd":
        return letters(n["res"])
    if op == "hid":
        raise ValueError("hid has no fixed value")
    raise ValueError(f"no value for {op}")


def match(n, t):
    """Does node n produce exactly t? Records n['got'] = t on success."""
    op = n["op"]
    ok = False
    if op == "ana":
        ok = sorted(letters(n["text"])) == sorted(t)
    elif op == "hid":
        ok = t in letters(n["text"])
    elif op == "seq":
        i = 0
        ok = True
        for p in n["parts"]:
            L = length(p)
            if not match(p, t[i:i + L]):
                ok = False
                break
            i += L
        ok = ok and i == len(t)
    elif op == "rev":
        ok = match(n["a"], t[::-1])
    elif op in ("ins", "out"):
        inner, outer = (n["a"], n["b"]) if op == "ins" else (n["b"], n["a"])
        k, m = length(inner), length(outer)
        if k + m == len(t):
            for p in range(1, m):
                if match(inner, t[p:p + k]) and match(outer, t[:p] + t[p + k:]):
                    n["pos"] = p
                    ok = True
                    break
    elif op == "delw":
        whole, part = val(n["a"]), val(n["b"])
        for i in range(len(whole)):
            if whole.startswith(part, i) and whole[:i] + whole[i + len(part):] == t:
                ok = True
                break
        if ok:
            n["a"]["got"], n["b"]["got"] = whole, part
    elif op in ("dfirst", "dlast", "dmid"):
        ok = val(n) == t
        if ok:
            n["a"]["got"] = val(n["a"])
            _mark(n["a"])
    elif op == "snd":
        ok = letters(n["res"]) == t
        if ok:
            n["a"]["got"] = val(n["a"])
            _mark(n["a"])
    else:
        ok = val(n) == t
        if ok:
            _mark(n)
    if ok:
        n["got"] = t
    return ok


def _mark(n):
    n["got"] = val(n)
    for k in ("a", "b"):
        if k in n:
            _mark(n[k])
    for p in n.get("parts", []):
        _mark(p)


# ---------------------------------------------------------------- explanation
def q(s):
    return f"“{s}”"


def explain(n, steps, down):
    """Append plain-English steps for node n (already matched). Returns its letters."""
    op, got = n["op"], n.get("got", "")
    ind = n.get("ind")
    if op == "abbr":
        steps.append(f"{q(n['text'])} → {got}: {WHY[n['text'].lower()]}")
    elif op == "syn":
        if letters(n["text"]) == got:
            steps.append(f"{q(n['text'])} → {got}, used just as it is")
        else:
            steps.append(f"{q(n['text'])} → {got}")
    elif op == "bare":
        pass
    elif op == "ana":
        steps.append(f"{q(ind)} is an anagram signal (it hints that the letters get mixed up): rearrange the letters of {q(n['text'])} → {got}")
    elif op == "hid":
        steps.append(f"{q(ind)} says the answer is hiding in the clue: {hid_show(n['text'], got)}")
    elif op == "seq":
        for p in n["parts"]:
            explain(p, steps, down)
        steps.append("Put together: " + " + ".join(p["got"] for p in n["parts"]) + f" → {got}")
    elif op == "rev":
        explain(n["a"], steps, down)
        steps.append(f"{q(ind)} means write it backwards: {n['a']['got']} → {got}")
    elif op in ("ins", "out"):
        inner, outer = (n["a"], n["b"]) if op == "ins" else (n["b"], n["a"])
        explain(n["a"], steps, down)
        explain(n["b"], steps, down)
        p = n["pos"]
        o = outer["got"]
        shown = o[:p] + "(" + inner["got"] + ")" + o[p:]
        if op == "ins":
            steps.append(f"{q(ind)} means put one inside the other: {inner['got']} goes inside {o} → {shown} = {got}")
        else:
            steps.append(f"{q(ind)} means one goes around the other: {o} goes around {inner['got']} → {shown} = {got}")
    elif op in ("dfirst", "dlast", "dmid"):
        explain(n["a"], steps, down)
        what = {"dfirst": "its first letter", "dlast": "its last letter", "dmid": "its middle letter"}[op]
        why = {"dfirst": " (a word's head is its first letter)", "dlast": " (a word's tail or end is its last letter)",
               "dmid": " (a word's heart is its middle)"}[op] if re.search(r"head|tail|end|heart", ind.lower()) else ""
        steps.append(f"{q(ind)} means take away {what}{why}: {n['a']['got']} → {got}")
    elif op == "delw":
        explain(n["a"], steps, down)
        explain(n["b"], steps, down)
        steps.append(f"{q(ind)} means take it out: {n['a']['got']} without {n['b']['got']} → {got}")
    elif op in ("first", "last", "mid"):
        what = {"first": "first", "last": "last", "mid": "middle"}[op]
        steps.append(f"{q(ind)} picks the {what} letter of {q(mark_letters(n['text'], pick_pos(op, n['text'])))} → {got}")
    elif op == "firsts":
        steps.append(f"{q(ind)} picks the first letter of each of {q(mark_letters(n['text'], pick_pos(op, n['text'])))} → {got}")
    elif op == "snd":
        explain(n["a"], steps, down)
        steps.append(f"{q(ind)} is a sounds-like signal (say it out loud): {n['a']['got']} sounds like {got}")
    return got


MARKS = []  # (text, letter positions) the explanation points at, for highlighting in the clue


def mark_letters(text, pos, span=False):
    """Wrap the letters at these letter positions in ⟦ ⟧ (the game shows them highlighted), keeping case.
    span: one run may cross spaces (a hidden word); otherwise each word's letters get their own mark."""
    MARKS.append((text, set(pos), span))
    out, k, inside = [], 0, False
    for ch in text:
        if not ch.isalpha() and inside and not span:
            out.append("⟧"); inside = False
        if ch.isalpha():
            on = k in pos
            if on and not inside:
                out.append("⟦"); inside = True
            elif not on and inside:
                out.append("⟧"); inside = False
            k += 1
        out.append(ch)
    if inside:
        out.append("⟧")
    return "".join(out).replace(" ⟧", "⟧ ")


def hid_show(text, ans):
    """Show 'cat tolerated' with the hidden letters marked: ca⟦t tol⟧erated."""
    i = letters(text).index(ans)
    return mark_letters(text, range(i, i + len(ans)), span=True)


def pick_pos(op, text):
    """Letter positions a letter-pick takes from text."""
    if op == "firsts":
        pos, k = [], 0
        for w in re.findall(r"[A-Za-z']+", text):
            pos.append(k); k += len(letters(w))
        return pos
    n = len(letters(text))
    return [0] if op == "first" else [n - 1] if op == "last" else [n // 2]


def clue_marks(clue):
    """Turn MARKS into [start, end) character ranges of the clue text."""
    out = []
    low = clue.lower()
    for text, pos, span in MARKS:
        pat = r"(?<![a-z])" + r"[^a-z]*".join(re.escape(c) for c in letters(text).lower()) + r"(?![a-z])"
        m = re.search(pat, low)
        if not m:
            continue
        k = 0
        for j in range(m.start(), m.end()):
            if low[j].isalpha():
                if k in pos:
                    if out and (out[-1][1] == j or (span and low[out[-1][1]:j].strip(" ") == "")):
                        out[-1][1] = j + 1
                    else:
                        out.append([j, j + 1])
                k += 1
    return out


def collect(n, texts, inds, abbrs, ops):
    ops.append(n["op"])
    if n.get("ind"):
        inds.append((n["op"], n["ind"]))
    if n["op"] in ("abbr", "syn", "ana", "hid", "first", "last", "mid", "firsts"):
        texts.append(n["text"])
    if n["op"] == "abbr":
        abbrs.append((n["text"], n["out"]))
    for k in ("a", "b"):
        if k in n:
            collect(n[k], texts, inds, abbrs, ops)
    for p in n.get("parts", []):
        collect(p, texts, inds, abbrs, ops)


# ---------------------------------------------------------------- grids
def grid_entries(grid):
    h, w = len(grid), len(grid[0])
    white = lambda r, c: 0 <= r < h and 0 <= c < w and grid[r][c] != "#"
    num = {}
    n = 0
    entries = []
    for r in range(h):
        for c in range(w):
            if not white(r, c):
                continue
            a = not white(r, c - 1) and white(r, c + 1)
            d = not white(r - 1, c) and white(r + 1, c)
            if a or d:
                n += 1
                num[(r, c)] = n
            if a:
                cells = []
                k = c
                while white(r, k):
                    cells.append((r, k))
                    k += 1
                entries.append((n, "A", cells))
            if d:
                cells = []
                k = r
                while white(k, c):
                    cells.append((k, c))
                    k += 1
                entries.append((n, "D", cells))
    return entries, num


def check_grid(pz, errs):
    g = pz["grid"]
    h, w = len(g), len(g[0])
    if any(len(row) != w for row in g):
        errs.append("grid rows differ in length")
    for r in range(h):
        for c in range(w):
            if (g[r][c] == "#") != (g[h - 1 - r][w - 1 - c] == "#"):
                errs.append(f"grid not symmetric at {r},{c}")
    entries, num = grid_entries(g)
    covered = set()
    for n, d, cells in entries:
        if len(cells) < 3:
            errs.append(f"{n}{d} shorter than 3")
        covered.update(cells)
    whites = {(r, c) for r in range(h) for c in range(w) if g[r][c] != "#"}
    if whites - covered:
        errs.append(f"squares in no entry: {sorted(whites - covered)}")
    # connected
    if whites:
        start = next(iter(whites))
        seen, stack = {start}, [start]
        while stack:
            r, c = stack.pop()
            for nb in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if nb in whites and nb not in seen:
                    seen.add(nb)
                    stack.append(nb)
        if seen != whites:
            errs.append("grid is not all connected")
    # unchecked runs
    cnt = {}
    for _, _, cells in entries:
        for p in cells:
            cnt[p] = cnt.get(p, 0) + 1
    for n, d, cells in entries:
        run = 0
        for i, p in enumerate(cells):
            run = run + 1 if cnt[p] == 1 else 0
            # two unchecked squares together only at the very start or end of an entry, never three
            if run >= 3 or (run == 2 and 1 < i < len(cells) - 1 and cnt[cells[i + 1]] == 1):
                errs.append(f"{n}{d}: too many unchecked squares in a row")
                break
            if run == 2 and 1 < i < len(cells) - 1:
                errs.append(f"{n}{d}: two unchecked squares in the middle")
                break
    return entries, num


# ---------------------------------------------------------------- clue checks
def check_clue(key, cl, answer, down, errs):
    text = cl["clue"]
    m = re.search(r"\((\d+(?:[,-]\d+)*)\)\s*!?$", text)
    if not m:
        errs.append(f"{key}: no enumeration")
        return None
    enum = m.group(1)
    if sum(int(x) for x in re.split(r"[,-]", enum)) != len(answer):
        errs.append(f"{key}: enumeration {enum} doesn't match {answer}")
    body = text[: m.start()].strip()
    words = norm_words(body)
    typ = cl["type"]
    if typ not in TYPE_NAMES:
        errs.append(f"{key}: unknown type {typ}")
    defs = [cl["def"]] + ([cl["def2"]] if cl.get("def2") else [])
    dw = norm_words(cl["def"])
    if typ == "andlit":
        if dw != words:
            errs.append(f"{key}: &lit definition must be the whole clue")
    elif not (words[: len(dw)] == dw or words[-len(dw):] == dw):
        errs.append(f"{key}: definition '{cl['def']}' is not at the start or end")
    if cl.get("def2"):
        d2 = norm_words(cl["def2"])
        if not (words[: len(dw)] == dw and words[-len(d2):] == d2):
            errs.append(f"{key}: double definition must be def at start, def2 at end")
    try:
        tree = parse(cl["wp"])
    except ValueError as e:
        errs.append(f"{key}: {e}")
        return None
    steps = []
    if tree["op"] == "dd":
        if typ != "double":
            errs.append(f"{key}: dd but type {typ}")
        steps.append(f"Two meanings side by side: {q(cl['def'])} and {q(cl['def2'])} can both mean {answer}.")
        used = norm_words(cl["def"]) + norm_words(cl["def2"])
        rest = list(words)
        for w_ in used:
            if w_ in rest:
                rest.remove(w_)
        for w_ in rest:
            if w_ not in LINKS:
                errs.append(f"{key}: word '{w_}' is not accounted for")
        return {"steps": steps, "links": rest}
    try:
        ok = match(tree, answer)
    except ValueError as e:
        errs.append(f"{key}: {e}")
        return None
    if not ok:
        errs.append(f"{key}: wordplay does not give {answer}: {cl['wp']}")
        return None
    texts, inds, abbrs, ops = [], [], [], []
    collect(tree, texts, inds, abbrs, ops)
    for op, ind in inds:
        lists = OP_IND.get(op, [])
        found = [k for k in lists if ind.lower() in IND.get(k, [])]
        if not found:
            errs.append(f"{key}: '{ind}' is not a STYLE.md indicator for {op}")
        if found == ["reversal_down"] and not down:
            errs.append(f"{key}: '{ind}' is a Down-only reversal indicator")
    for op in ops:
        if op in OP_IND and op not in ("snd",) and not any(o == op for o, _ in inds):
            errs.append(f"{key}: {op} has no indicator")
    if "snd" in ops and not any(o == "snd" for o, _ in inds):
        errs.append(f"{key}: homophone has no indicator")
    for t, out in abbrs:
        if out not in ABBR.get(t.lower(), []):
            errs.append(f"{key}: abbreviation {t} → {out} is not in STYLE.md")
    # hidden words must cross a word boundary
    if tree["op"] == "hid":
        ws = tree["text"].upper().split()
        if any(answer in letters(w_) for w_ in ws):
            errs.append(f"{key}: hidden answer sits inside one word")
    # account for every word
    rest = list(words)
    claims = [cl["def"]] + texts + [i for _, i in inds]
    for c in claims:
        cw = norm_words(c)
        if not contains_run(rest, cw):
            errs.append(f"{key}: '{c}' is not in the clue (or used twice)")
        else:
            remove_run(rest, cw)
    for w_ in rest:
        if w_ not in LINKS and w_ not in JOINERS:
            errs.append(f"{key}: word '{w_}' is not accounted for")
    MARKS.clear()
    explain(tree, steps, down)
    sig = [[ind, op] for op, ind in inds]
    if steps and steps[-1].startswith("Put together") and tree["op"] != "seq":
        pass
    return {"steps": steps, "links": rest, "tree": tree, "sig": sig, "marks": clue_marks(cl["clue"])}


def contains_run(words, run):
    return any(words[i:i + len(run)] == run for i in range(len(words) - len(run) + 1))


def remove_run(words, run):
    for i in range(len(words) - len(run) + 1):
        if words[i:i + len(run)] == run:
            del words[i:i + len(run)]
            return


# ---------------------------------------------------------------- main
def main():
    show = "--answers" in sys.argv
    files = sorted((ROOT / "puzzles").glob("*.json"), key=lambda p: int(re.sub(r"\D", "", p.stem) or 0))
    out, allerrs, seen = [], [], {}
    md = []
    for f in files:
        pz = json.loads(f.read_text(encoding="utf-8"))
        errs = []
        entries, num = check_grid(pz, errs)
        g = pz["grid"]
        keys = {f"{n}{d}" for n, d, _ in entries}
        clues = pz["clues"]
        for k in sorted(set(clues) - keys):
            errs.append(f"clue {k} has no entry in the grid")
        for k in sorted(keys - set(clues)):
            errs.append(f"entry {k} has no clue")
        built = []
        md.append(f"## {pz['title']} ({pz['level']}, {len(g)}×{len(g[0])})\n")
        for n, d, cells in entries:
            k = f"{n}{d}"
            if k not in clues:
                continue
            ans = "".join(g[r][c] for r, c in cells)
            if k in seen:
                errs.append(f"{k}: {ans} already used in {seen[ans] if ans in seen else '?'}")
            if ans in seen:
                errs.append(f"{k}: answer {ans} already used in {seen[ans]}")
            seen[ans] = pz["id"]
            cl = clues[k]
            ex = check_clue(k, cl, ans, d == "D", errs)
            if ex is None:
                continue
            body = re.sub(r"\s*\(\d+(?:[,-]\d+)*\)\s*!?$", "", cl["clue"]).strip()
            enum = re.search(r"\((\d+(?:[,-]\d+)*)\)", cl["clue"]).group(1)
            built.append({
                "n": n, "d": d, "text": body, "enum": enum, "cells": [[r, c] for r, c in cells],
                "def": cl["def"], "def2": cl.get("def2"), "type": TYPE_NAMES[cl["type"]],
                "steps": ex["steps"], "note": cl.get("note"), "links": ex["links"],
                "sig": ex.get("sig", []), "hl": ex.get("marks", []),
                "lit": cl["clue"].rstrip().endswith("!"),
            })
            md.append(f"- **{n} {'Across' if d == 'A' else 'Down'}** — {cl['clue']}  \n  **{ans}** · {TYPE_NAMES[cl['type']]} · definition: “{cl['def']}”"
                      + (f" / “{cl['def2']}”" if cl.get("def2") else "") + "  \n  " + " · ".join(ex["steps"]).replace("⟦", "**").replace("⟧", "**")
                      + (f"  \n  _{cl['note']}_" if cl.get("note") else ""))
        md.append("")
        for e in errs:
            allerrs.append(f"{f.name}: {e}")
        out.append({
            "id": pz["id"], "title": pz["title"], "level": pz["level"], "blurb": pz.get("blurb", ""),
            "rows": len(g), "cols": len(g[0]),
            "grid": [row.replace("#", ".").replace(".", "#") if False else row for row in g],
            "clues": built,
        })
    if allerrs:
        print("\n".join(allerrs))
        print(f"\n{len(allerrs)} problem(s).")
        sys.exit(1)
    # answers are lightly scrambled so a peek at the page source doesn't spoil a puzzle
    for p in out:
        p["grid"] = [scramble(row) for row in p["grid"]]
    js = "/* Built by tools/check.py from puzzles/*.json. Don't edit by hand. */\nwindow.PUZZLES = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
    house = {"ind": IND, "abbr": ABBR, "why": WHY}
    js += "window.HOUSE = " + json.dumps(house, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (ROOT / "js" / "puzzles.js").write_text(js, encoding="utf-8")
    total = sum(len(p["clues"]) for p in out)
    print(f"OK: {len(out)} puzzles, {total} clues, all checked. Wrote js/puzzles.js")
    if show:
        (ROOT / "tools" / "answers.md").write_text("\n".join(md), encoding="utf-8")
        print("Wrote tools/answers.md")


def scramble(row):
    # ROT13 on letters, '#' kept: enough to stop accidental spoilers
    return "".join(chr((ord(ch) - 65 + 13) % 26 + 65) if "A" <= ch <= "Z" else ch for ch in row)


if __name__ == "__main__":
    main()
