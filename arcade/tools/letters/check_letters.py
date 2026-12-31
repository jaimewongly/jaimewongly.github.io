"""Letters from friends: a quick check of arcade/js/letters-data.js against letters-art.js (no browser needed).

    python arcade/tools/letters/check_letters.py

Fails (exit 1) when:
  - a letter id is used twice (nothing repeats until a player has had every piece of its kind, so every id is for ever
    one letter; never reuse or rename an id once it has shipped: players' saves remember sent ids);
  - a letter's friend has no sign-off (SIGN), no stationery (F.<id> in letters-art.js) or isn't in ORDER;
  - a "play" letter names a game id that isn't in arcade/js/games.js, or a "season" letter has no proper season;
  - {item} turns up outside an "outfit" letter, or an outfit letter's friend has no closet entry (W);
  - a letter has an exclamation mark or ends on a question;
  - a "best" letter names a game that isn't in games.js (or "*"), has no proper kind (b: time, lap, strokes, score,
    event), uses a placeholder its kind can't fill ({time} for time and lap, {score} for the rest, {game} only for
    "*", {variant} only with a game's own best), or any other {placeholder};
  - a letter gift (dress-up/js/gifts.js) has no drawing in js/gift-art.js (rebuild it: make_gift_art.py) or comes from
    a friend who doesn't write.
  - the loop (js/letters-loop.js) isn't wired: missing from town.html (before letters.js) or the arcade SHELL, or
    letters.js choosing or marking mail without it (a raw "!S.sent[" or "S.sent[l.id] = now" outside the fallback);
  - postcards aren't addressed to the town mailbox by default (ADDRESS[0] must be "mailbox", Jaime's pick B);
  - a season has fewer than four seasonal cards, or a friend sends two cards in one season;
  - the holiday cards (js/letters-holidays.js) break a rule: an id used twice, an unknown friend or holiday, a missing
    baked front, a friend sending two cards for one holiday, a holiday with fewer than four cards, fewer than twenty Halloween cards, a window that isn't a
    real date, a religious word anywhere (no crosses, angels, temples, deities...), a scary word on a Halloween card,
    a placeholder other than {town} (and {animal}, Lunar New Year only), the Lunar New Year table not covering this
    year and the ten after it (each date a real late-January / February day, the animals in their twelve-year order),
    the town's name written out instead of read from js/town-name.js, or the file not loaded before letters-cards.js and town-holiday.js (town.html) or not in SHELL.
It also prints how many letters each friend has (the rule of thumb: eight or more), and their best letters.
The robot test for the best letters is robot_best.py, beside this (it needs a browser)."""
import collections, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
JS = os.path.join(HERE, "..", "..", "js")


def read(name):
    with open(os.path.join(JS, name), encoding="utf-8") as f:
        return f.read()


RELIGIOUS = r"\b(christ|jesus|god|gods|church|chapel|temple|temples|shrine|angel|angels|nativity|manger|menorah|hanukkah|chanukah|diwali|easter|pray|prayer|prayers|holy|bless|blessed|blessing|saint|heaven|heavenly|deity|deities|buddha|buddhist|cross|crosses|altar|incense|worship|spirit|spirits|devil|demon|demons|hell)\b"
SCARY = r"\b(blood|bloody|gore|gory|skull|skulls|skeleton|zombie|zombies|dead|death|kill|killed|scream|screaming|coffin|grave|graves|graveyard|cemetery|monster|monsters|witch|witches|knife|terrified|horror|fangs?)\b"
ANIMALS = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"]


def holidays(seen, sign, paper, town, sw, imgs):
    """the holiday cards (js/letters-holidays.js): see the list at the top"""
    import datetime
    fails = []
    p = os.path.join(JS, "letters-holidays.js")
    if not os.path.exists(p): return ["js/letters-holidays.js is missing"]
    src = read("letters-holidays.js")
    wins = dict(re.findall(r'^\s{4}(\w+): \{ name: "[^"]+", (.*?) \},?$', src, re.M))
    if not wins: fails.append("letters-holidays.js: no holiday windows found (has the format changed?)")
    for h, rest in wins.items():
        w = re.search(r'win: \["(\d\d)-(\d\d)", "(\d\d)-(\d\d)"\]', rest); lu = re.search(r'lunar: \[(-?\d+), (-?\d+)\]', rest)
        if w:
            for m, d in ((w.group(1), w.group(2)), (w.group(3), w.group(4))):
                try: datetime.date(2028, int(m), int(d))
                except ValueError: fails.append(f"holiday {h}: {m}-{d} is not a real date")
        elif lu:
            if not int(lu.group(1)) <= 0 <= int(lu.group(2)): fails.append(f"holiday {h}: its lunar window must include the day itself")
        else: fails.append(f"holiday {h}: no window")
    order = re.findall(r'"(\w+)"', re.search(r'const ORDER = \[(.*?)\]', src).group(1))
    if sorted(order) != sorted(wins): fails.append(f"holiday ORDER {order} doesn't list every holiday once")
    # the Lunar New Year table: this year and the ten after it, real dates, the animals in order
    lny = {int(y): (m, d, a) for y, m, d, a in re.findall(r'(\d{4}): \["(\d\d)-(\d\d)", "(\w+)"\]', src)}
    this = datetime.date.today().year
    for y in range(this, this + 11):
        if y not in lny: fails.append(f"Lunar New Year table has no {y}"); continue
        m, d, a = lny[y]
        try: day = datetime.date(y, int(m), int(d))
        except ValueError: fails.append(f"Lunar New Year {y}: {m}-{d} is not a real date"); continue
        if not (datetime.date(y, 1, 20) <= day <= datetime.date(y, 2, 21)): fails.append(f"Lunar New Year {y}: {m}-{d} is outside Jan 20 to Feb 21")
        if a != ANIMALS[(y - 2020) % 12]: fails.append(f"Lunar New Year {y}: the {a} should be the {ANIMALS[(y - 2020) % 12]}")
    # the cards
    cards = re.findall(r'\{ id: "(card-hol-[^"]+)", f: "([^"]+)", s: "(\w+)", scene: "([^"]+)", greet: "([^"]+)"(.*?)t: "((?:[^"\\]|\\.)*)"(.*?)\},', src, re.S)
    if len(cards) < 10: fails.append(f"only {len(cards)} holiday cards found (has the format changed?)")
    per = collections.defaultdict(list)
    for i, f, h, sc, greet, mid, t, tail in cards:
        if i in seen: fails.append(f"{i}: id used twice")
        seen.add(i)
        per[h].append(f)
        if h not in wins: fails.append(f"{i}: unknown holiday {h}")
        if f not in sign or f not in paper: fails.append(f"{i}: friend {f} has no sign-off or stationery")
        if "!" in t or t.rstrip().endswith("?"): fails.append(f"{i}: an exclamation mark or a closing question")
        if not os.path.exists(os.path.join(imgs, f"card-{sc}.webp")): fails.append(f"{i}: no baked front (make_letter_art.py --only card-{sc})")
        words = " ".join([greet, t, mid, tail])
        for w in sorted(set(x.lower() for x in re.findall(RELIGIOUS, words, re.I))): fails.append(f"{i}: a religious word ({w})")
        if h == "halloween":
            for w in sorted(set(x.lower() for x in re.findall(SCARY, words, re.I))): fails.append(f"{i}: a scary word for Halloween ({w})")
        for x in sorted(set(re.findall(r"\{[a-z]+\}", words))):
            if x != "{town}" and not (x == "{animal}" and h == "lunar"): fails.append(f"{i}: {x} can't be filled here")
    for h, fs in per.items():
        fails += [f"{h}: {f} sends two cards" for f, n in collections.Counter(fs).items() if n > 1]
    for h in wins:
        if not per[h]: fails.append(f"{h}: no cards")
    for h in wins:
        if per[h] and len(per[h]) < 4: fails.append(f"{h}: only {len(per[h])} cards (four or more, enough for four years)")
    if len(per["halloween"]) < 20: fails.append(f"halloween: only {len(per['halloween'])} cards (twenty or more: four Octobers, about five a year)")
    # the scenes themselves: no religious words in their names or notes
    scenes = open(os.path.join(HERE, "card-scenes-h.js"), encoding="utf-8").read() if os.path.exists(os.path.join(HERE, "card-scenes-h.js")) else ""
    for w in sorted(set(x.lower() for x in re.findall(RELIGIOUS, re.sub(r"no crosses, angels, temples or deities", "", scenes), re.I))): fails.append(f"card-scenes-h.js: a religious word ({w})")
    # the town's name comes from js/town-name.js (she can rename the town): never written out in the mail
    tn = os.path.join(JS, "town-name.js")
    name = re.search(r'DEFAULT = "([^"]+)"', open(tn, encoding="utf-8").read()) if os.path.exists(tn) else None
    if not name: fails.append("js/town-name.js (COZY_TOWN) is missing")
    else:
        for n in ("letters.js", "letters-cards.js", "letters-data.js", "letters-loop.js", "letters-holidays.js"):
            if name.group(1) in read(n): fails.append(f"{n}: the town's name is written out (use {{town}}: COZY_TOWN.get())")
    if "COZY_TOWN" not in src: fails.append("letters-holidays.js: {town} must read COZY_TOWN.get() (js/town-name.js)")
    # before letters-cards.js (which reads it), and before town-holiday.js too (its Lunar New Year table): not
    # necessarily right next to letters-cards.js
    hi, ci = town.find("js/letters-holidays.js"), town.find("js/letters-cards.js")
    th = town.find("js/town-holiday.js")
    if hi < 0 or ci < 0 or hi > ci or (th >= 0 and hi > th): fails.append("town.html: letters-holidays.js must load before letters-cards.js and town-holiday.js")
    if '"js/letters-holidays.js"' not in sw: fails.append("sw.js SHELL is missing js/letters-holidays.js")
    print(f"{len(cards)} holiday cards: " + ", ".join(f"{h} {len(per[h])}" for h in order))
    return fails


def main():
    data, art, games = read("letters-data.js"), read("letters-art.js"), read("games.js")
    fails = []
    letters = re.findall(r'\{ id: "([^"]+)", f: "([^"]+)", k: "([^"]+)"(.*?)t: "((?:[^"\\]|\\.)*)"', data)
    if not letters:
        fails.append("no letters found (has the data format changed?)")
    ids = collections.Counter(l[0] for l in letters)
    fails += [f"letter id used {n} times: {i}" for i, n in ids.items() if n > 1]
    sign = set(re.findall(r'(\w+): "[^"]*"', data[data.index("const SIGN"):data.index("};", data.index("const SIGN"))]))
    w_block = data[data.index("const W = {"):data.index("const L = [")]
    wardrobe = set(re.findall(r'^\s{4}(\w+): \{ p:', w_block, re.M))
    paper = set(re.findall(r'^\s*F\.(\w+) = \{', art, re.M))
    order = set(re.findall(r'"(\w+)"', re.search(r'const ORDER = \[(.*?)\]', art).group(1)))
    game_ids = set(re.findall(r'\bid: "([^"]+)"', games))
    per, best = collections.Counter(), collections.Counter()
    KINDS = {"time": "{time}", "lap": "{time}", "strokes": "{score}", "score": "{score}", "event": "{score}"}
    for i, f, k, mid, t in letters:
        per[f] += 1
        for what, have in (("a sign-off", sign), ("stationery", paper), ("a place in ORDER", order)):
            if f not in have:
                fails.append(f"friend {f} has no {what}")
        if k == "play":
            g = re.findall(r'"([^"]+)"', re.search(r'g: \[(.*?)\]', mid).group(1)) if "g: [" in mid else []
            if not g:
                fails.append(f"{i}: a play letter with no games")
            fails += [f"{i}: game id {x} is not in games.js" for x in g if x not in game_ids]
        if k == "season" and not re.search(r's: "(winter|spring|summer|autumn)"', mid):
            fails.append(f"{i}: a season letter with no proper season")
        if "{item}" in t and k != "outfit":
            fails.append(f"{i}: {{item}} outside an outfit letter")
        if k == "outfit" and f not in wardrobe:
            fails.append(f"{i}: outfit letter, but {f} has no closet entry in W")
        holes = set(re.findall(r"\{[a-z]+\}", t + mid))
        if k == "best":
            best[f] += 1
            g = re.search(r'g: "([^"]+)"', mid); b = re.search(r'b: "([^"]+)"', mid)
            g, b = g and g.group(1), b and b.group(1)
            if not g or (g != "*" and g not in game_ids):
                fails.append(f"{i}: best letter game {g} is not in games.js")
            if b not in KINDS:
                fails.append(f"{i}: best letter with no proper kind (b: {b})")
            else:
                ok = {KINDS[b], "{variant}"} if g != "*" else {KINDS[b], "{game}"}
                if g == "*" and b != "time":
                    fails.append(f"{i}: an any-game best letter must be b: \"time\"")
                fails += [f"{i}: {{{x[1:-1]}}} can't be filled in a {b} best letter" for x in sorted(holes - ok)]
        else:
            fails += [f"{i}: {x} in a {k} letter" for x in sorted(holes - {"{item}"})]
        if "!" in t or t.rstrip().endswith("?"):
            fails.append(f"{i}: an exclamation mark or a closing question")
    gifts = re.findall(r'\{ id: "(gift-[^"]+)", from: "([^"]+)"', open(os.path.join(JS, "..", "..", "dress-up", "js", "gifts.js"), encoding="utf-8").read())
    drawn = set(re.findall(r'^  "(gift-[^"]+)": \{', read("gift-art.js"), re.M))
    for g, f in gifts:
        if g not in drawn:
            fails.append(f"gift {g} has no drawing in gift-art.js (run make_gift_art.py)")
        if f not in per:
            fails.append(f"gift {g} comes from {f}, who has no letters")
    for f in sorted(paper - set(per)):
        fails.append(f"stationery for {f} but no letters")
    # the seasonal cards and postcards (letters-cards.js): unique ids (never shared with a letter), known friends and
    # places, a proper season, their baked pictures in img/letters/, and the same no-! / no-closing-question rule
    lc = read("letters-cards.js") + (read("letters-postcards.js") if os.path.exists(os.path.join(JS, "letters-postcards.js")) else "")   # + a postcard from every game
    pieces = re.findall(r'\{ id: "((?:card|post)-[^"]+)", f: "([^"]+)",(.*?)t: "((?:[^"\\]|\\.)*)"', lc, re.S)
    places = set(re.findall(r'": "(\w+)"', games[games.index("window.ARCADE_PLACE"):games.index("};", games.index("window.ARCADE_PLACE"))]))
    imgs = os.path.join(JS, "..", "img", "letters")
    seen = set(i for i, *_ in letters)
    for i, f, mid, t in pieces:
        if i in seen: fails.append(f"{i}: id used twice")
        seen.add(i)
        if f not in sign or f not in paper: fails.append(f"{i}: friend {f} has no sign-off or stationery")
        if "!" in t or t.rstrip().endswith("?"): fails.append(f"{i}: an exclamation mark or a closing question")
        if i.startswith("card-"):
            s = re.search(r's: "(\w+)"', mid); sc = re.search(r'scene: "([^"]+)"', mid)
            if not s or s.group(1) not in ("spring", "summer", "autumn", "winter", "christmas"): fails.append(f"{i}: no proper season")
            if not sc or not os.path.exists(os.path.join(imgs, f"card-{sc.group(1)}.webp")): fails.append(f"{i}: no baked front (make_letter_art.py)")
        else:
            g = re.search(r'g: \[(.*?)\]', mid); pl = re.search(r'place: "(\w+)"', mid)
            if g: fails += [f"{i}: game id {x} is not in games.js" for x in re.findall(r'"([^"]+)"', g.group(1)) if x not in game_ids]
            elif not pl or pl.group(1) not in places: fails.append(f"{i}: no games and no known town place")
            if not os.path.exists(os.path.join(imgs, i + ".webp")): fails.append(f"{i}: no baked picture (make_letter_art.py)")
    # the loop and the address side
    town = open(os.path.join(JS, "..", "town.html"), encoding="utf-8").read(); sw = open(os.path.join(JS, "..", "sw.js"), encoding="utf-8").read()
    lj = read("letters.js")
    if not os.path.exists(os.path.join(JS, "letters-loop.js")): fails.append("js/letters-loop.js is missing")
    if not re.search(r'letters-loop\.js\?v=[^"]+"></script>\s*<script src="js/letters\.js', town): fails.append("town.html: letters-loop.js must load just before letters.js")
    if '"js/letters-loop.js"' not in sw: fails.append("sw.js SHELL is missing js/letters-loop.js")
    if "!S.sent[l.id] &&" in lj or re.search(r"filter\(\(l\) => !S\.sent\[", lj): fails.append("letters.js picks mail with a raw !S.sent check (use canSend: the loop)")
    if "LP.mark(S, l" not in lj or "canSend(D.L" not in lj or "canSend(LC.cards" not in lj or "canSend(LC.posts" not in lj: fails.append("letters.js doesn't choose and mark mail through the loop")
    m = re.search(r'const ADDRESS = \["(\w+)"', lc)
    if not m or m.group(1) != "mailbox": fails.append("postcards must be addressed to the town mailbox by default (ADDRESS[0])")
    by_season = collections.defaultdict(list)
    for i, f, mid, t in pieces:
        s = re.search(r's: "(\w+)"', mid)
        if i.startswith("card-") and s: by_season[s.group(1)].append(f)
    for sn in ("spring", "summer", "autumn", "winter", "christmas"):
        if len(by_season[sn]) < 4: fails.append(f"{sn}: only {len(by_season[sn])} seasonal cards (four or more)")
        fails += [f"{sn}: {f} sends two cards" for f, n in collections.Counter(by_season[sn]).items() if n > 1]
    fails += holidays(seen, sign, paper, town, sw, imgs)
    print(f"{sum(1 for p in pieces if p[0].startswith('card-'))} seasonal cards, {sum(1 for p in pieces if p[0].startswith('post-'))} postcards")
    print(f"{len(letters)} letters, {len(gifts)} gifts, {len(per)} friends: " + ", ".join(f"{f} {n}" for f, n in sorted(per.items())))
    print(f"{sum(best.values())} best letters: " + ", ".join(f"{f} {n}" for f, n in sorted(best.items())))
    thin = [f for f, n in per.items() if n < 8]
    if thin:
        print("fewer than eight letters: " + ", ".join(thin))
    fails = list(dict.fromkeys(fails))   # one line per problem
    for x in fails:
        print("FAIL " + x)
    print("0 fail" if not fails else f"{len(fails)} fail")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
