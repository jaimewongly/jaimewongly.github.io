"""Letters from friends: a quick check of arcade/js/letters-data.js against letters-art.js (no browser needed).

    python arcade/tools/letters/check_letters.py

Fails (exit 1) when:
  - a letter id is used twice (a letter must never be sent twice, so every id is for ever one letter; never reuse
    or rename an id once it has shipped: players' saves remember sent ids);
  - a letter's friend has no sign-off (SIGN), no stationery (F.<id> in letters-art.js) or isn't in ORDER;
  - a "play" letter names a game id that isn't in arcade/js/games.js, or a "season" letter has no proper season;
  - {item} turns up outside an "outfit" letter, or an outfit letter's friend has no closet entry (W);
  - a letter has an exclamation mark or ends on a question;
  - a letter gift (dress-up/js/gifts.js) has no drawing in js/gift-art.js (rebuild it: make_gift_art.py) or comes from
    a friend who doesn't write.
It also prints how many letters each friend has (the rule of thumb: eight or more)."""
import collections, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
JS = os.path.join(HERE, "..", "..", "js")


def read(name):
    with open(os.path.join(JS, name), encoding="utf-8") as f:
        return f.read()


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
    per = collections.Counter()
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
    print(f"{len(letters)} letters, {len(gifts)} gifts, {len(per)} friends: " + ", ".join(f"{f} {n}" for f, n in sorted(per.items())))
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
