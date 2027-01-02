"""check_collect.py: can every museum collectible actually be given, and shown? Read only.

    python tools/check_collect.py            every collection
    python tools/check_collect.py plants     just these collections (plants, beetles, twobytwo, deep, strata, clovers, statues)
    python tools/check_collect.py --list     also print every unobtainable item, not just the count

One line per collection (PASS / WARN / FAIL plus the reasons), then a count. For each collection it checks:
FAIL  an id a game can give is missing from the museum's list for that room, or has no art (baked picture or drawing);
FAIL  a duplicate id in a giver's list or the museum's list;
FAIL  a reward or collection module declares the same top-level const/let/function twice (2026-12-30: a bad merge left
      three `const FILES` in house/js/plant-reward.js, a SyntaxError, and plant giving silently stopped);
FAIL  a giver's index.html doesn't load its reward script with a ?v= tag, or its sw.js SHELL doesn't list it;
FAIL  arcade/museum.html doesn't load a giver's reader, or arcade/sw.js SHELL doesn't list it;
FAIL  an entrance statue (the hall's wood-to-gold statues, "Pastries 21 / 38") doesn't count a collection shown in the
      museum: every MUSEUM_DATA kind and every museum-*.js module with a count() must be in a statue's sum
      (museum.js PART + STATUE_SUMS), each counted once (2027-01-02: the café's said "Cupcakes 11 of 11" after the
      cakes and tarts joined it); the statue totals are printed as [pastry 11+18+9 = 38, ...];
WARN  a museum item no game can ever give (unobtainable), a reader loaded with no ?v=, a shared file loaded with
      different ?v= tags by different givers.
The live half (a real win gives a real item that the museum then shows) is tools/smoke/collect.py.
Ids come from the source by pattern (no JS engine here): if a file's shape changes, this check says it found 0 ids.
"""
import json, os, re, sys
from collections import Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drift_lib import REPO, local_tags, read  # noqa: E402
from check_versions import shell_list  # noqa: E402


def rp(*p):
    return os.path.join(REPO, *p)


def src(*p):
    return read(rp(*p))


# ---------------------------------------------------------------- tiny JS reading helpers
def strip_js(s):
    """The source with strings, template literals and comments blanked out (same length, so offsets still line up)."""
    out, i, n = list(s), 0, len(s)
    while i < n:
        c = s[i]
        if c == "/" and i + 1 < n and s[i + 1] == "/":
            j = s.find("\n", i); j = n if j < 0 else j
            for k in range(i, j): out[k] = " "
            i = j; continue
        if c == "/" and i + 1 < n and s[i + 1] == "*":
            j = s.find("*/", i + 2); j = n if j < 0 else j + 2
            for k in range(i, j):
                if out[k] != "\n": out[k] = " "
            i = j; continue
        if c in "'\"`":
            j = i + 1
            while j < n and s[j] != c:
                j += 2 if s[j] == "\\" else 1
            for k in range(i + 1, min(j, n)):
                if out[k] != "\n": out[k] = " "
            i = j + 1; continue
        i += 1
    return "".join(out)


def object_keys(s, start):
    """Keys at the top level of the object literal whose '{' is at s[start] (s already through strip_js for structure,
    but keys are read from the stripped text, so quoted keys come back via the original)."""
    st = strip_js(s)
    depth, i, keys, n = 0, start, [], len(s)
    while i < n:
        c = st[i]
        if c in "{[(":
            depth += 1
            if depth == 1 and c == "{":
                pass
        elif c in "}])":
            depth -= 1
            if depth == 0:
                break
        if depth == 1 and c in "{,":
            ws = re.match(r"\s*", st[i + 1:i + 2000])   # past spaces and comments (blank in st)
            j = i + 1 + ws.end()
            m = re.match(r'(?:"([\w-]+)"|\'([\w-]+)\'|([A-Za-z_$][\w$]*))\s*(?::|,|\}|\n\s*[,}])', s[j:j + 120])   # key: value, or a shorthand key
            if m:
                keys.append(m.group(1) or m.group(2) or m.group(3))
        i += 1
    return keys


def keys_of_call(s, pattern):
    """Every top-level key of the object literals passed to calls matching `pattern` (e.g. DEEP\\.add\\(\\{)."""
    out = []
    for m in re.finditer(pattern, s):
        out += object_keys(s, m.end() - 1)
    return out


def keys_of_const(s, name):
    m = re.search(r"\b(?:const|let|var)\s+" + re.escape(name) + r"\s*=\s*\{", s)
    return object_keys(s, m.end() - 1) if m else []


def dup_decls(s):
    """Names declared more than once at the outermost scope of the file or of its wrapping IIFE."""
    st = strip_js(s)
    depth, line_starts, seen = 0, [], Counter()
    # the depth at each declaration: a file wrapped in (function () { ... })() has its top level at depth 1
    depths = []
    i = 0
    for m in re.finditer(r"[{}]|\b(?:const|let|function|class)\s+([A-Za-z_$][\w$]*)", st):
        t = m.group(0)
        if t == "{": depth += 1; continue
        if t == "}": depth -= 1; continue
        depths.append((depth, m.group(1), t.split()[0]))
    if not depths:
        return []
    top = min(d for d, _, _ in depths)
    # also catch `const A = 1, B = 2` lists at the top
    names = Counter(n for d, n, _ in depths if d == top)
    return sorted(n for n, k in names.items() if k > 1)


def ids_dups(ids):
    return sorted(i for i, k in Counter(ids).items() if k > 1)


# ---------------------------------------------------------------- the collections
PLANT_GAMES = ["garden-strands", "hanagrams", "vine-weaver", "sliding-vines", "word-square"]
REWARD_MODULES = ["house/js/plant-reward.js", "house/js/find-card.js", "trench-lights/js/collect.js", "trench-lights/js/creatures.js",
                  "strata/js/creatures.js", "arcade/js/museum-data.js", "clover-journal/js/rare.js"]
# each giver: the collection(s) and the scripts its own index.html must load (and its sw.js SHELL keep)
GIVERS = {
    **{g: (["plants"], ["../house/js/plant-reward.js", "../house/js/find-card.js"]) for g in PLANT_GAMES},
    "beetle-match": (["beetles"], ["../house/js/find-card.js", "js/game.js"]),
    "double-bubble": (["twobytwo"], ["../house/js/find-card.js", "js/stickers.js", "js/game.js"]),
    "trench-lights": (["deep"], ["js/creatures.js", "js/collect.js"]),
    "strata": (["strata"], ["js/creatures.js", "js/bones.js"]),
    "clover-journal": (["clovers"], ["js/flora.js", "js/rare.js", "js/game.js"]),
}
# every save the museum reads (arcade/js/museum-data.js)
COLLECTION_KEYS = ["plants.found", "beetlematch.v1", "fins-frosting-v1", "trench-lights.found", "strata.found", "hoodoodigs.v1", "cloverjournal.v1"]
# what arcade/museum.html must load to read and draw each collection
MUSEUM_READS = {
    "plants": ["../house/js/plant-reward.js", "js/museum-plants.js", "js/museum-conservatory.js"],
    "beetles": ["js/museum-bugzoo.js"],
    "twobytwo": ["../double-bubble/js/stickers.js", "js/museum-fish.js"],
    "deep": ["../trench-lights/js/creatures.js", "js/museum-aqua.js"],
    "clovers": ["../clover-journal/js/flora.js", "../clover-journal/js/rare.js", "js/museum-clovers.js"],
    "strata": ["../strata/js/creatures.js", "../strata/js/bones.js", "../strata/js/bones-dinos.js", "../strata/js/dino-art.js", "../strata/js/dino-finds.js"],
}


def plants():
    fails, warns, info = [], [], {}
    pr = src("house/js/plant-reward.js")
    m = re.search(r"const KIND = \{(.*?)\n  \};", pr, re.S)
    kind = {}
    if m:
        for g, ids in re.findall(r'"?([\w-]+)"?:\s*"([a-z0-9 ]+)"', m.group(1)):
            kind[g] = ids.split()
    give = [i for ids in kind.values() for i in ids]
    if not give:
        fails.append("found no plant ids in plant-reward.js KIND")
    if set(kind) != set(PLANT_GAMES):
        fails.append(f"KIND games {sorted(kind)} differ from the five plant games")
    # FILES: the drawing files it loads must exist
    fm = re.search(r"const FILES = \[(.*?)\];", pr, re.S)
    files = re.findall(r'\["([\w.-]+)",\s*"([^"]*)"\]', fm.group(1)) if fm else []
    if not files:
        fails.append("no FILES list in plant-reward.js")
    for f, _ in files:
        if not os.path.isfile(rp("house", "js", f)):
            fails.append(f"FILES lists house/js/{f}, which doesn't exist")
    # drawn: every plant a group file registers
    drawn = []
    for f in sorted(os.listdir(rp("house", "js"))):
        if re.fullmatch(r"plants-\d+\.js", f):
            s = src("house", "js", f)
            drawn += re.findall(r'\b(?:add|reg)\(\s*"([a-z0-9]+)"', s)
            drawn += keys_of_const(s, "STUDY")
    # the museum's list: the baked index
    mp = src("arcade/js/museum-plants.js")
    mm = re.search(r"window\.MUSEUM_PLANTS\s*=\s*(\{.*\})\s*;?\s*$", mp, re.S)
    museum = []
    try:
        museum = [p["id"] for p in json.loads(mm.group(1))["list"]] if mm else []
    except ValueError:
        fails.append("arcade/js/museum-plants.js doesn't parse as JSON")
    for name, ids in (("KIND", give), ("drawings", drawn), ("museum-plants.js", museum)):
        d = ids_dups(ids)
        if d: fails.append(f"duplicate ids in {name}: {', '.join(d[:6])}")
    no_art = [i for i in museum if not os.path.isfile(rp("arcade", "img", "plants", i + ".webp")) or not os.path.isfile(rp("arcade", "img", "plants", i + "-big.webp"))]
    if no_art: fails.append(f"museum plants with no baked picture: {', '.join(no_art[:6])}")
    not_shown = sorted(set(give) - set(museum))
    if not_shown: fails.append(f"givable but not in the museum: {', '.join(not_shown[:8])}")
    not_drawn = sorted(set(give) - set(drawn))
    if not_drawn: fails.append(f"givable but not drawn in house/js/plants-*.js: {', '.join(not_drawn[:8])}")
    unob = sorted(set(museum) - set(give))
    stale = sorted(set(museum) - set(drawn))
    if stale: warns.append(f"baked in the museum but no longer drawn (re-bake?): {', '.join(stale[:6])}")
    info.update(give=len(set(give)), museum=len(museum), drawn=len(set(drawn)))
    return fails, warns, unob, info


def beetles():
    fails, warns, info = [], [], {}
    try:
        lst = json.loads(src("beetle-match/img/beetles.json"))
    except ValueError:
        return ["beetle-match/img/beetles.json doesn't parse"], [], [], {}
    try:
        pack = json.loads(src("beetle-match/img/art-pack.json"))
    except ValueError:
        pack = {}
        fails.append("beetle-match/img/art-pack.json doesn't parse")
    packed = set((pack.get("svg") or {}).keys()) if isinstance(pack, dict) else set()
    ids = [b.get("id") for b in lst]
    d = ids_dups(ids)
    if d: fails.append(f"duplicate beetle ids: {', '.join(d)}")
    bid = re.compile(r"^[a-z0-9][a-z0-9-]{0,39}$")   # beetle-match/js/game.js BID: a found id failing it is dropped
    bad = [i for i in ids if not isinstance(i, str) or not bid.match(i)]
    if bad: fails.append(f"ids the game's save would drop: {bad[:5]}")
    no_svg = [b["id"] for b in lst if not os.path.isfile(rp("beetle-match", "img", b.get("svg") or f"beetles/{b['id']}.svg"))]
    if no_svg: fails.append(f"no drawing file: {', '.join(no_svg[:6])}")
    if packed:
        unpacked = [b["id"] for b in lst if (b.get("svg") or f"beetles/{b['id']}.svg") not in packed]
        if unpacked: warns.append(f"{len(unpacked)} beetle(s) not in art-pack.json (the game falls back to the file): {', '.join(unpacked[:4])}")
    # the game gives from ART.beetles() (beetles.json) and the museum lists beetles.json: one list
    if "beetles.json" not in src("arcade/js/museum.js"):
        fails.append("the museum no longer reads beetle-match/img/beetles.json")
    info.update(give=len(ids), museum=len(ids))
    return fails, warns, [], info


def twobytwo():
    fails, warns, info = [], [], {}
    md = src("arcade/js/museum-data.js")
    fish = re.findall(r'\{ id: "([\w-]+)", name: "[^"]+", fact:', md[md.find("const FISH"):md.find("const CAKES")])
    cakes = re.findall(r'\{ id: "([\w-]+)", name: "[^"]+", fact:', md[md.find("const CAKES"):md.find("function read")])
    win = re.search(r"WIN_LEVEL = (\d+)", src("double-bubble/js/game.js"))
    mwin = re.search(r"const WIN = (\d+)", md)
    if not win or not mwin or win.group(1) != mwin.group(1):
        fails.append(f"Two by Two's WIN_LEVEL ({win and win.group(1)}) and museum-data.js WIN ({mwin and mwin.group(1)}) differ")
    w = int(win.group(1)) if win else 11
    for name, ids in (("FISH", fish), ("CAKES", cakes)):
        if len(ids) < w: fails.append(f"museum {name} has {len(ids)} tiers, fewer than the win tile ({w})")
        d = ids_dups(ids)
        if d: fails.append(f"duplicate ids in {name}: {', '.join(d)}")
    # art: the museum draws its own fish (museum-fish.js), and Two by Two's cupcake stickers
    mf = src("arcade/js/museum-fish.js")
    drawn = set(re.findall(r"^\s{4}([a-z]+)\(K\)\s*\{", mf, re.M))
    nf = [i for i in fish if i not in drawn]
    if nf: fails.append(f"sea friends with no museum drawing: {', '.join(nf)}")
    st = src("double-bubble/js/stickers.js")
    cm = re.search(r"const cupcake = \[", st)
    ncup = len(re.findall(r"^\s{4}//\s*\d+\s", st[cm.end():st.find("];", cm.end())], re.M)) if cm else 0
    if ncup and ncup < len(cakes): warns.append(f"stickers.js draws {ncup} cupcakes, museum lists {len(cakes)} (the rest reuse the last)")
    info.update(give=f"{len(fish)} fish + {len(cakes)} cupcakes (tiers past {w} secret)", museum=len(fish) + len(cakes))
    return fails, warns, [], info


def deep():
    fails, warns, info = [], [], {}
    base = src("trench-lights/js/creatures.js")
    lm = re.search(r"const LIST = \[", base)
    listed = re.findall(r'\{ id: "([\w-]+)"', base[lm.end():base.find("\n  ];", lm.end())]) if lm else []
    drawn, data_in_add = [], []
    for f in sorted(os.listdir(rp("trench-lights", "js"))):
        if re.fullmatch(r"creatures(-\d+)?\.js", f):
            s = src("trench-lights", "js", f)
            drawn += re.findall(r"^\s*ART\.([a-z0-9]+)\s*=\s*\{", s, re.M)   # creatures.js draws its own first ones
            for m in re.finditer(r"\bDEEP\.add\(\{", s):
                ks = object_keys(s, m.end() - 1)
                drawn += ks
                # a key whose value carries data: joins LIST (creatures.js add())
                for k in ks:
                    if re.search(r"\b" + re.escape(k) + r":\s*\{\s*data:", s): data_in_add.append(k)
    all_ids = listed + [k for k in data_in_add if k not in listed]
    d = ids_dups(listed) + ids_dups(drawn)
    if d: fails.append(f"duplicate ids: {', '.join(sorted(set(d))[:6])}")
    orphan = sorted(set(drawn) - set(all_ids))
    if orphan: fails.append(f"drawn but no data entry (MUSEUM_DEEP drops them): {', '.join(orphan[:6])}")
    ready = sorted(set(all_ids) & set(drawn))   # what the game can give and the museum shows (MUSEUM_DEEP.ready())
    undrawn = sorted(set(all_ids) - set(drawn))
    if undrawn: warns.append(f"{len(undrawn)} listed but not drawn yet (left out everywhere): {', '.join(undrawn[:5])}")
    aq = src("arcade/js/museum-aqua.js")
    homes = set(keys_of_const(aq, "DEEP_HOME_ALL")) | set(keys_of_const(aq, "OPEN_HOME")) | set(keys_of_const(aq, "HOME"))
    sm = re.search(r"const SPLICE_HOME = \{", aq)   # { splice id: { friend: home } }
    if sm:
        st = strip_js(aq)
        for sp in object_keys(aq, sm.end() - 1):
            m2 = re.search(r"\b" + re.escape(sp) + r"\s*:\s*\{", st[sm.end():])
            if m2: homes |= set(object_keys(aq, sm.end() + m2.end() - 1))
    homeless = [i for i in ready if i not in homes]
    if homeless: fails.append(f"givable but no spot in the aquarium (museum-aqua.js homes): {', '.join(homeless[:8])}")
    info.update(give=len(ready), museum=len(ready), homes=len(homes))
    return fails, warns, [], info


def strata():
    fails, warns, info = [], [], {}
    s = src("strata/js/creatures.js")
    listed = re.findall(r'^\s+C\("([a-z0-9]+)"', s, re.M)
    drawn = []
    for f in sorted(os.listdir(rp("strata", "js"))):
        if re.fullmatch(r"bones(-\d+)?\.js", f):
            drawn += re.findall(r'\bA\.add\(\s*"([a-z0-9]+)"', src("strata", "js", f))
        elif f == "bones-dinos.js":   # the six ex-Hoodoo dinosaurs: added in a loop over a literal list
            drawn += re.findall(r'"([a-z0-9]+)"', re.search(r'\[("[a-z0-9]+",?\s*)+\]', src("strata", "js", f)).group(0))
    d = ids_dups(listed) + ids_dups(drawn)
    if d: fails.append(f"duplicate ids: {', '.join(sorted(set(d)))}")
    orphan = sorted(set(drawn) - set(listed))
    if orphan: warns.append(f"drawn but not in LIST: {', '.join(orphan)}")
    ready = sorted(set(listed) & set(drawn))
    undrawn = sorted(set(listed) - set(drawn))
    if undrawn: warns.append(f"{len(undrawn)} listed but not drawn (left out everywhere): {', '.join(undrawn[:5])}")
    if len(ready) != 100:
        warns.append(f"Dinosaur Hall counts {len(ready)} Strata creatures (six of them the ex-Hoodoo dinosaurs), not 100")
    info.update(give=len(ready), museum=len(ready))
    return fails, warns, [], info


def clovers():
    """Clover Journal's rare set: the game and the museum's Clover Cabinet share one list (clover-journal/js/rare.js),
    so every id the game can give is one the cabinet frames; check the list itself and that the cabinet draws from it."""
    fails, warns = [], []
    rs = src("clover-journal/js/rare.js")
    ids = re.findall(r'\{ id: "([\w-]+)", name:', rs)
    if len(ids) != 20: fails.append(f"rare.js lists {len(ids)} rare clovers, not 20")
    d = ids_dups(ids)
    if d: fails.append(f"duplicate rare ids: {', '.join(d)}")
    if "seven" not in ids: fails.append("the seven-leaf is missing")
    mc = src("arcade/js/museum-clovers.js")
    if "CLOVER_RARE.LIST" not in mc or "CLOVER_RARE.specimen" not in mc: fails.append("museum-clovers.js doesn't draw from CLOVER_RARE")
    g = src("clover-journal/js/game.js")
    if "S.rare[k.rare]" not in g: fails.append("game.js doesn't save rare finds into S.rare")
    return fails, warns, [], {"give": len(ids), "museum": len(ids)}


def statues():
    """The entrance statues each add up every collection shown in their room (arcade/js/museum.js STATUE_SUMS, over
    PART's readers; museum-art.js STATUE says which sum each statue shows). A collection no statue counts is a FAIL,
    so a new museum collection can't leave its statue out of date."""
    fails, warns = [], []
    ms, ma, md = src("arcade/js/museum.js"), src("arcade/js/museum-art.js"), src("arcade/js/museum-data.js")
    parts = keys_of_const(ms, "PART")
    sm = re.search(r"const STATUE_SUMS = \{(.*?)\};", ms)
    sums = {k: re.findall(r'"(\w+)"', v) for k, v in re.findall(r'(\w+): \[([^\]]*)\]', sm.group(1))} if sm else {}
    if not parts or not sums:
        return [f"museum.js has no {'PART' if not parts else 'STATUE_SUMS'} (the statues' counts) to check"], [], [], {}
    am = re.search(r"const STATUE = \{(.*?)\};", ma)
    shown_by = re.findall(r'\w+: \["(\w+)"', am.group(1)) if am else []
    for k in sums:
        if k not in shown_by: fails.append(f"STATUE_SUMS.{k} is no statue's count (museum-art.js STATUE)")
    for k in shown_by:
        if k not in sums: fails.append(f"a statue shows {k!r}, which STATUE_SUMS doesn't add up (museum.js)")
    used = [p for v in sums.values() for p in v]
    for p in used:
        if p not in parts: fails.append(f"STATUE_SUMS counts {p!r}, which PART can't read")
    for p in parts:
        if p not in used: fails.append(f"PART.{p} (a collection on show) is in no statue's sum (museum.js STATUE_SUMS)")
    for p, k in Counter(used).items():
        if k > 1: fails.append(f"{p!r} is counted by {k} statues")
    # what the museum shows: MUSEUM_DATA's kinds (shown(kind) branches, beetles the default) ...
    body = md[md.find("function shown(kind)"):md.find("function creatures()")]
    kinds = set(re.findall(r'kind === "(\w+)"', body)) | {"beetle"}
    for k in sorted(kinds):
        if k not in used: fails.append(f"the museum shows MUSEUM_DATA {k!r} but no entrance statue counts it (museum.js STATUE_SUMS)")
    # ... and every other museum module that has its own count() (the cakes and tarts, the Herbarium's clovers, ...)
    pm = re.search(r"const PART = \{(.*?)\n  \};", ms, re.S)
    part_src = pm.group(1) if pm else ""
    alias = {w: a for a, w in re.findall(r"\b(\w+) = window\.(MUSEUM_\w+)\b", ms)}   # const PAT = window.MUSEUM_PAT
    for f in sorted(os.listdir(rp("arcade", "js"))):
        if not re.fullmatch(r"museum-[\w-]+\.js", f) or f == "museum-data.js": continue
        s = src("arcade", "js", f)
        for m in re.finditer(r"window\.(MUSEUM_\w+)\s*=\s*\{", s):
            if "count" in object_keys(s, m.end() - 1) and m.group(1) not in part_src and not re.search(r"\b" + alias.get(m.group(1), "\0") + r"\.count\(", part_src):
                fails.append(f"{f} has a collection ({m.group(1)}.count()) that no entrance statue counts (museum.js PART + STATUE_SUMS)")
    # the totals, from the sources (the live ones are counted in the page)
    pat = src("arcade/js/museum-patisserie.js")
    dm = re.search(r"const DATA = \[", pat)
    ncake = len(re.findall(r'^\s{4}\["\w+",', pat[dm.end():pat.find("\n  ];", dm.end())], re.M)) if dm else 0
    tids = re.search(r"const TIDS = \[([^\]]*)\]", pat); ntart = len(re.findall(r'"\w+"', tids.group(1))) if tids else 0
    tot = re.search(r"TOTAL = (\d+)", pat)
    if tot and int(tot.group(1)) != ntart: fails.append(f"museum-patisserie.js TOTAL = {tot.group(1)} but TIDS lists {ntart} tarts")
    w = int((re.search(r"const WIN = (\d+)", md) or re.match("()", "11")).group(1) or 11)
    nclover = len(re.findall(r'\{ id: "([\w-]+)", name:', src("clover-journal/js/rare.js")))
    cm = re.search(r"return \{ got: n, of: (\d+) \}", src("arcade/js/museum-clovers.js"))
    if cm and int(cm.group(1)) != nclover: fails.append(f"museum-clovers.js counts out of {cm.group(1)} but rare.js lists {nclover}")
    mp = src("arcade/js/museum-plants.js"); mm = re.search(r"window\.MUSEUM_PLANTS = (\{.*\});?\s*$", mp, re.S)
    try: nplant = len(json.loads(mm.group(1))["list"]) if mm else 0
    except Exception: nplant = 0
    known = {"fish": w, "deep": deep()[3].get("give"), "cupcake": w, "cakes": ncake, "tarts": ntart, "plant": nplant, "clovers": nclover, "beetle": 100, "fossil": 100}
    info = {}
    for k, ps in sums.items():
        vals = [known.get(p) for p in ps]
        info[k] = "+".join(str(v) if v is not None else p for v, p in zip(vals, ps)) + (f" = {sum(vals)}" if None not in vals and len(vals) > 1 else "")
    return fails, warns, [], info


COLLECTIONS = {"statues": statues, "clovers": clovers, "plants": plants, "beetles": beetles, "twobytwo": twobytwo, "deep": deep, "strata": strata}


def wiring():
    """Givers load their reward scripts with ?v= and keep them in SHELL; the museum loads every reader."""
    rows = []
    shared = {}
    for g, (_, need) in GIVERS.items():
        fails, warns = [], []
        tags = dict(local_tags(src(g, "index.html")))
        shell = shell_list(src(g, "sw.js")) or []
        for p in need:
            if p not in tags: fails.append(f"index.html doesn't load {p}")
            elif not tags[p]: fails.append(f"{p} loaded with no ?v=")
            if p not in shell: fails.append(f"sw.js SHELL is missing {p}")
            if p.startswith("../house/") and tags.get(p): shared.setdefault(p, {})[g] = tags[p]
        rows.append((g, fails, warns))
    fails, warns = [], []
    mtags = dict(local_tags(src("arcade/museum.html")))
    mshell = shell_list(src("arcade/sw.js")) or []
    for coll, need in MUSEUM_READS.items():
        for p in need:
            if p not in mtags: fails.append(f"museum.html doesn't load {p} ({coll})")
            elif not mtags[p]: warns.append(f"museum.html loads {p} with no ?v=")
            if p not in mshell: fails.append(f"arcade/sw.js SHELL is missing {p} ({coll})")
    rows.append(("arcade/museum.html", fails, warns))
    # Move my progress (arcade/js/move.js) must carry every collection's save, or a move loses the finds
    gj, mv = src("arcade/js/games.js"), src("arcade/js/move.js")
    prefixes = re.findall(r'"([^"]+)"', (re.search(r"OTHER_SAVES = \[([^\]]*)\]", mv) or re.match("()", "")).group(1))
    for m in re.finditer(r"saves:\s*\[([^\]]*)\]", gj): prefixes += re.findall(r'"([^"]+)"', m.group(1))
    lost = [k for k in COLLECTION_KEYS if not any(k.startswith(p) for p in prefixes)]
    rows.append(("arcade/js/move.js", [f"Move my progress doesn't carry: {', '.join(lost)}"] if lost else [], []))
    for p, by in shared.items():
        if len(set(by.values())) > 1:
            groups = {}
            for g, v in by.items(): groups.setdefault(v, []).append(g)
            rows.append((p, [], ["loaded with different ?v= tags: " + "; ".join(f"{v}: {', '.join(gs)}" for v, gs in groups.items())]))
    return rows


def decls():
    rows = []
    for f in REWARD_MODULES:
        s = src(f)
        if not s:
            rows.append((f, ["file missing"], [])); continue
        d = dup_decls(s)
        rows.append((f, [f"declared more than once at the top: {', '.join(d)}"] if d else [], []))
    return rows


def run(only=None, list_all=False):
    """only: collection names (game folders, as the smoke robot passes, are ignored: every collection is checked)."""
    only = {x for x in (only or ()) if x in COLLECTIONS} or set(COLLECTIONS)
    n = {"PASS": 0, "WARN": 0, "FAIL": 0}
    unob_all = {}

    def line(name, fails, warns, extra=""):
        level = "FAIL" if fails else "WARN" if warns else "PASS"
        n[level] += 1
        why = "; ".join(fails + warns)
        print(f"{level:4}  {name}{extra}" + (f"  {why}" if why else ""))

    print("-- collections (what a game can give vs what the museum shows)")
    for name in COLLECTIONS:
        if name not in only: continue
        fails, warns, unob, info = COLLECTIONS[name]()
        if unob:
            warns.append(f"{len(unob)} museum item(s) no game gives")
            unob_all[name] = unob
        line(name, fails, warns, "  [" + ", ".join(f"{k} {v}" for k, v in info.items()) + "]")
    print("-- reward modules (duplicate top-level declarations)")
    for f, fails, warns in decls(): line(f, fails, warns)
    print("-- wiring (reward scripts loaded with ?v= and kept in SHELL)")
    for f, fails, warns in wiring(): line(f, fails, warns)
    if unob_all:
        print("-- unobtainable")
        for k, v in unob_all.items():
            print(f"  {k}: " + (", ".join(v) if list_all or len(v) <= 12 else ", ".join(v[:12]) + f" ... (+{len(v) - 12}, --list)"))
    print(f"check_collect: {n['PASS']} pass, {n['WARN']} warn, {n['FAIL']} fail")
    return n


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    sys.exit(1 if run(set(args[0].split(",")) if args else None, "--list" in sys.argv)["FAIL"] else 0)
