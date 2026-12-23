# Stuffy Sort: design (step 1, 2026-12-22)

**Pitch:** a basket of plushie friends and a few wooden shelves. Each shelf has a little sign with its own house rules and a number of spots. Every plushie has to find a seat, and there is exactly one way to seat them all. It is a little like packing and a little like sorting.

**The working engine** (traits, rules, exact solver, human-style grader, generator, hints) is `plushie-engine.js` in this folder. It is plain JS and the game will use it as it is.

---

## 1. The plushies (trait model)

Every plushie is one friend from the cast, and each friend appears at most once per puzzle. A plushie has these traits:

| Trait | Values | Where you see it |
|---|---|---|
| **Friend / animal** | 14 friends (below) | the whole plushie |
| **Family** | bear · rodent · stripy tail · (none) | the whole plushie |
| **Accessory** | bow · bow tie · hat · bare head | on the head or neck |
| **Accessory colour** | red · blue · yellow · green | the bow, tie or hat |
| **Tag colour** | red · blue · yellow · green | the plain rectangle fabric tag on the side seam (every plushie has one) |
| **Heart** | yes / no | sewn on the chest |

- Fur always stays the friend's own colour, and no recolours. Colour rules only ever mean the accessory or the tag.
- **No knee patch** (2026-12-22): the plushie look is being redone without it (paw pads on the leg ends, clearer seams, a plain rectangle tag), so patches are not a trait. The puzzle needs nothing from the base look beyond the tag.
- The 4 colours are the house tones (red #e5534b, sky blue #7fb6e8, butter yellow #f5bf4f, meadow green #8cc98a). They are picked to be distinct, and every chip also carries its shape (bow, tag and so on), so colour is never the only cue.
- Hearts exist from Medium up. On Easy, plushies show only accessory + tag.
- The chest heart is a *trait* that some plushies have, not part of the base look. If the new look drops it too, Medium simply uses one chip kind fewer.

### The cast (no cats, owls or spiders)
| Family | Friends |
|---|---|
| **Bears** | Baba (bear), Jingles (bear), Snowball (polar bear), Leelee (panda) |
| **Rodents** | Capy (capybara), Mabel (mouse), Hazel (squirrel), Cheese (hamster) |
| **Stripy tails** | Tumble (raccoon), Skunky (skunk), Pepper (red panda) |
| **No family** | Daisy (bunny), Lion, Pip (seal) |

Left out: Mochi and Luigi (cats) and Rosie (a teapot). Lion stays, since the brief names him and he's in the plushie mock. Families are only for rules; the three no-family friends just never match a family chip.

---

## 2. The shelf rule language

A shelf has **spots** (2–4, drawn as little dents or cushions) and **0–3 rule chips** on its sign. All spots across the shelves add up to the number of plushies, so every spot gets filled ("packing").

**Chips** are what a rule talks about. Each chip is an icon, never a word:

| Chip | Icon | Means |
|---|---|---|
| family | a tiny face silhouette (bear ears / round mouse ears / stripy tail) | that family |
| accessory | a bow / bow tie / hat outline, or a bare head with a dashed circle | wears that |
| accessory colour (Hard) | a small swatch in a ribbon shape | the bow, tie or hat is that colour |
| tag colour | a little rectangle tag in that colour | tag is that colour |
| heart | a stitched heart | has a chest heart |

**Rule kinds.** Each is one chip line on the sign:

| Rule | Chip look | Text version (tooltip and screen-reader label) |
|---|---|---|
| **Only** | green tick plus 1–2 chips | "Bears only", "Bows or hats only" |
| **No** | soft red circle with a slash over 1 chip | "No bow ties" |
| **Exactly N** | "=2" plus a chip | "Exactly 2 hats" |
| **At least N** | "2+" plus a chip | "At least 2 hearts" |
| **Capacity** | the spots themselves | 3 cushions = 3 plushies |
| **(no chips)** | a small "all welcome" heart sign | anyone |

- "Only" is the allow rule. With two chips it means *either* ("blue tags or bears welcome").
- At most one "only" line per shelf. No mixed-kind ORs ("bears or blue"), so a sign reads in one glance.
- Max 2 lines per shelf on Easy and Medium, and 3 on Hard.

---

## 3. Generator and solver

**Exact solver** (`solve`): backtracking over plushie→shelf. It skips shelves the plushie can't sit on, keeps the capacity, and prunes "exactly" overflows and impossible "at least" counts. It counts solutions up to a limit. A puzzle ships only with **exactly 1** solution.

**Generator** (`generate(level, seed)`):
1. Pick shelf sizes, then pick plushies with random traits.
2. Deal them onto shelves: that is the hidden answer.
3. Build every rule that's *true* for each shelf's answer. Seed each shelf with one only/no rule, then list all solutions.
4. Greedily add the rule that cuts the solutions most (random among the better half, for variety) until 1 is left.
5. Remove any rule that isn't needed. Then **grade** it with the human-style solver and keep it only if it fits the level.

It's fast: Easy and Medium take under 0.1 s and Hard under 2 s. It is seeded, so a seed always gives the same puzzle. That allows puzzle numbers and a daily puzzle, and the game can ship pre-made packs.

**Human-style grader** (`grade`). It solves the way a person would, always taking the easiest next step, and the steps become the reasoning chain:

| Tier | Step | Example |
|---|---|---|
| **1. One home** | a plushie fits only one shelf that still has room | "Lion has only one possible home: shelf 1." |
| **2. Shelf fill** | a shelf with *k* free spots and exactly *k* plushies that can still go there | "Shelf 3 has 2 spots and only Daisy and Leelee can go there." |
| **3. Counting** | an exactly/at least rule forces plushies in, or reserves spots | "Shelf 4's last spot is saved for bare heads." |
| **4. Try and see** | putting a plushie on one of its two shelves breaks something within a few steps | Hard only, at most once per puzzle |

Score = 1 per tier-1 step, 2 per tier-2, 3 per tier-3, 6 + depth per tier-4. The **chain length** is the number of steps beyond tier 1.

---

## 4. Difficulty levels

| | **Easy** | **Medium** | **Hard** |
|---|---|---|---|
| Plushies | 5–6 | 8–9 | 10–12 |
| Shelves | 2–3 | 3 | 3–4 |
| Chips used | family, accessory, tag | + heart | + accessory colour |
| Rule kinds | only / no | + exactly / at least | same |
| Rules in all | 1–3 | 3–6 | 5–9 |
| Reasoning | **only "one home" steps**, at least 2 open from the start | 1–3 counting/fill steps | 3+ counting/fill steps, or one try-and-see |
| Score (20 samples) | 5–6 | 8–13 | 12–19 |

**Easy is truly easy:** at every moment of an Easy puzzle there is a plushie with only one home, so the hint button always has a clear answer and you never have to hold two ideas at once. It plays like tidying, not like a logic puzzle.

### Cozy rules (all levels)
- **No timer, no move limit, no score.** A quiet "puzzle 12" label only.
- **Free undo,** plus "Tidy up" (everything back to the basket), and both can be undone.
- **Moving:** tap a plushie and then tap a shelf, or drag. Tap a seated plushie to send it back.
- **Gentle feedback:** a plushie *may* sit where a rule says no, since you can experiment. It does a small wobble, and the broken chip on that shelf's sign glows a soft pink with a dotted outline. Nothing beeps, and nothing is called wrong. Count rules glow only when they're over the limit, or when the shelf is full and short.
- **Hints:** if something is sitting in a home it can't keep, the hint wiggles it first ("Pip might be happier somewhere else"). Otherwise the hint lights up **the plushie with only one possible home** and its shelf. On Medium and Hard, when no such plushie exists, it lights up the shelf or rule that does the work (a fill or counting step) with the one-line reason from the grader. Unlimited hints, and they don't count against anything.
- **Win:** every spot filled with no glowing chips. The plushies do a little happy wiggle, felt-heart confetti falls once (no strobe, and a still frame for reduced motion), then the "Next puzzle" card.

---

## 5. Worked examples (from the engine)

### Easy (seed 63352): 6 plushies, 3 shelves of 2 spots
**Plushies:**
- Lion: bare head, blue tag.
- Snowball: green hat, yellow tag.
- Leelee: bare head, blue tag.
- Hazel: green hat, red tag.
- Tumble: bare head, blue tag.
- Jingles: yellow bow tie, blue tag.

**Shelves:**
- **Shelf 1** (2): all welcome.
- **Shelf 2** (2): bears or rodents only.
- **Shelf 3** (2): bears only · no bare heads.

**Solution path** (every step is "one home"):
1. Lion is neither a bear nor a rodent, so shelves 2 and 3 say no. He goes to **shelf 1**.
2. Tumble is a stripy tail, so by the same reason he also goes to **shelf 1** (now full).
3. Leelee is a bear but bare-headed, so shelf 3 says no and shelf 1 is full. She goes to **shelf 2**.
4. Hazel is a rodent, not a bear, so she goes to **shelf 2**.
5. Snowball goes to **shelf 3**, the only spots left.
6. Jingles goes to **shelf 3**.

### Medium (seed 23): 8 plushies, shelves of 4, 2 and 2
**Plushies:**
- Tumble: yellow bow, red tag.
- Snowball: green bow tie, blue tag, heart.
- Capy: green bow, yellow tag, heart.
- Lion: blue bow tie, blue tag, heart.
- Pepper: bare head, blue tag.
- Pip: green bow tie, blue tag, heart.
- Hazel: bare head, red tag.
- Mabel: green bow, blue tag.

**Shelves:**
- **Shelf 1** (4): red tags or blue tags only · no stripy tails.
- **Shelf 2** (2): no rodents.
- **Shelf 3** (2): exactly 1 bear.

**Solution path:**
1. Capy has a yellow tag (not shelf 1) and is a rodent (not shelf 2), so Capy goes to **shelf 3**.
2. *(counting)* Shelf 3 needs exactly 1 bear and has 1 spot left. Snowball is the only bear, so he goes to **shelf 3** (now full).
3. Tumble is a stripy tail, so not shelf 1, and shelf 3 is full. He goes to **shelf 2**.
4. Pepper goes to **shelf 2** by the same reason (now full).
5–8. Lion, Pip, Hazel and Mabel each have only shelf 1 left: **shelf 1**.

### Hard (seed 101): 10 plushies, shelves of 4, 3 and 3
**Plushies:**
- Snowball: bare head, yellow tag.
- Lion: red hat, blue tag.
- Baba: yellow bow, green tag.
- Tumble: red hat, red tag.
- Leelee: bare head, red tag, heart.
- Skunky: blue hat, red tag.
- Capy: green bow, yellow tag.
- Daisy: blue bow tie, yellow tag, heart.
- Mabel: red hat, blue tag.
- Hazel: yellow bow tie, yellow tag.

**Shelves:**
- **Shelf 1** (4): exactly 2 hats · exactly 1 stripy tail.
- **Shelf 2** (3): at least 2 bears · no rodents.
- **Shelf 3** (3): no blue tags · exactly 2 yellow accessories · exactly 1 red accessory.

**Solution path:**
1. Mabel is a rodent (not shelf 2) with a blue tag (not shelf 3), so she goes to **shelf 1**.
2. *(counting)* Shelf 3 needs exactly 2 yellow accessories. Only Baba and Hazel wear yellow, so both go to **shelf 3**.
3. *(counting)* Shelf 2 needs at least 2 bears. Baba is taken, so Snowball and Leelee go to **shelf 2**.
4. *(counting)* Shelf 1 already has its first hat (Mabel), so it takes only 1 more hat among its 3 spots. The only non-hats left that can sit there are Capy and Daisy, so both go to **shelf 1**.
5. *(counting)* Shelf 1's last spot is saved for its one stripy tail, so Lion can't go there.
6. Lion has a blue tag (not shelf 3), so he goes to **shelf 2** (now full).
7. *(counting)* Shelf 3 needs exactly 1 red accessory. Tumble (red hat) is the only one left, so he goes to **shelf 3**.
8. Skunky goes to **shelf 1**, its stripy tail.

---

## 6. Name ideas (original; please pick one)
1. **Plushie Shelf** (plain and clear; repo `plushie-shelf`)
2. **Cozy Cubbies** (repo `cozy-cubbies`)
3. **Snug Shelves** (repo `snug-shelves`)
4. **Stitch & Sort** (repo `stitch-and-sort`)

## 7. Open questions for Jaime
- **Layout:** A, B or C from the mock-up (`plushie-layouts.png`).
- **Plushie look:** being redone by the dress-up session (no knee patch, plain rectangle tag). The puzzle only needs the tag and, from Medium up, the chest heart.
- **Name:** see above.
