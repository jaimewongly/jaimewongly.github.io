# Stuffy Sort: design (step 1, 2026-12-22)

# Decisions so far (latest first)

**2026-12-22, rules and look (Jaime):**
- **Cast:** the approved plushies, the cats Lenteja and Luigi included (Lenteja took Mochi's place on 2026-12-24). Rosie (a teapot) is out.
- **Rule traits:**
  - **Bow-tie colour** (coral, sky, butter, mint), on every level.
  - **Ear shape** (round, pointy), on every level.
  - **Whiskers** (yes or no), Medium and up.
  - **Family** (bears, rodents, cats), Medium and up. Lion counts as a cat. Skunky, Tumble, Pepper, Daisy and Pip have no family. Rules only ever say who's *in* a family, so "no family" never needs a name.
  - **Dropped:** tail showing (bears, Capy, Daisy, Cheese and Pip hide theirs), tag colour (tags are plain cream), the heart and the knee patch.
- **Unclear friends never meet their tricky rule:**
  - Tumble's ears could read as round or pointy, so a puzzle with an ear rule never includes Tumble.
  - Daisy's long ears do the same for ear rules.
  - "Is a bunny a rodent?" (it isn't) means a puzzle with a rodent rule never includes Daisy.
  - The engine does this through each friend's `unclear` list.
- **The helper message** (Jaime's idea): when a plushie breaks a rule, the glowing chip gets a little note saying why, for example "Tumble has pointy ears" or "Capy is a rodent". So a player who reads a trait differently learns it straight away.
- **Seats:** every shelf shows four plushie-shaped ghost seats, **without ears**, and the rules decide how many plushies each shelf takes.
- **Bookcase:** honey oak, with the scalloped top and carved heart, rules carved into each plank, and plushies resting on the wood.

The older sections below are the first design pass, kept for the reasoning. Where they disagree with this list, this list wins.


**Pitch:** a basket of plushie friends and a few wooden shelves. Each shelf has its own house rules carved into its front edge, and a number of spots. Every plushie has to find a seat, and there is exactly one way to seat them all. It is a little like packing and a little like sorting.

**The working engine** (traits, rules, exact solver, human-style grader, generator, hints) is `js/engine.js`. It is plain JS and the game will use it as it is.

---

## 1. The plushies (trait model)

Every plushie is one friend from the cast, and each friend appears at most once per puzzle. A plushie has these traits:

| Trait | Values | Where you see it |
|---|---|---|
| **Friend / animal** | 14 friends (below) | the whole plushie |
| **Family** | bear · rodent · stripy tail · (none) | the whole plushie |
| **Bow-tie colour** | red · blue · yellow · green | the bow tie every plushie wears |
| **Tag colour** | red · blue · yellow · green | the plain rectangle fabric tag on the side seam (every plushie has one) |
| **Heart** | yes / no | sewn on the chest |

- Fur always stays the friend's own colour, and no recolours. Colour rules only ever mean the bow tie or the tag.
- **Every plushie wears a bow tie** (Jaime, 2026-12-22): bow-tie colour and tag colour are the two core traits. There are no hats, bows or bare heads.
- **No knee patch** (2026-12-22): the plushie look is being redone without it (paw pads on the leg ends, clearer seams, a plain rectangle tag), so patches are not a trait. The puzzle needs nothing from the base look beyond the tag.
- The 4 colours are the house tones (red #e5534b, sky blue #7fb6e8, butter yellow #f5bf4f, meadow green #8cc98a). They are picked to be distinct, and every chip also carries its shape (bow, tag and so on), so colour is never the only cue. (A colour-blind-friendly pattern per colour, such as stripes or dots on ties and tags, is a possible later add-on.)
- Hearts exist from Medium up. On Easy, rules only use family, bow-tie colour and tag colour.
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

A shelf has **spots** (2–4, drawn as little dents or cushions) and **0–3 rule chips** carved into its front edge. All spots across the shelves add up to the number of plushies, so every spot gets filled ("packing").

**Chips** are what a rule talks about. Each chip is an icon, never a word:

| Chip | Icon | Means |
|---|---|---|
| family | a tiny face silhouette (bear ears / round mouse ears / stripy tail) | that family |
| bow-tie colour | a little bow tie in that colour | bow tie is that colour |
| tag colour | a little rectangle tag in that colour | tag is that colour |
| heart | a stitched heart | has a chest heart |

**Rule kinds.** Each is one chip line on the sign:

| Rule | Chip look | Text version (tooltip and screen-reader label) |
|---|---|---|
| **Only** | green tick plus 1–2 chips | "Bears only", "Red or blue bow ties only" |
| **No** | soft red circle with a slash over 1 chip | "No yellow tags" |
| **Exactly N** | "=2" plus a chip | "Exactly 2 green bow ties" |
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

It's fast: Easy and Medium take under 0.1 s and Hard under 3 s. It is seeded, so a seed always gives the same puzzle. That allows puzzle numbers and a daily puzzle, and the game can ship pre-made packs.

**Human-style grader** (`grade`). It solves the way a person would, always taking the easiest next step, and the steps become the reasoning chain:

| Tier | Step | Example |
|---|---|---|
| **1. One home** | a plushie fits only one shelf that still has room | "Lion has only one possible home: shelf 1." |
| **2. Shelf fill** | a shelf with *k* free spots and exactly *k* plushies that can still go there | "Shelf 3 has 2 spots and only Daisy and Leelee can go there." |
| **3. Counting** | an exactly/at least rule forces plushies in, or reserves spots | "Shelf 1's last 2 spots are saved for blue bow ties." |
| **4. Try and see** | putting a plushie on one of its two shelves breaks something within a few steps | Hard only, at most once per puzzle |

Score = 1 per tier-1 step, 2 per tier-2, 3 per tier-3, 6 + depth per tier-4. The **chain length** is the number of steps beyond tier 1.

---

## 4. Difficulty levels

| | **Easy** | **Medium** | **Hard** |
|---|---|---|---|
| Plushies | 5–6 | 8–9 | 10–12 |
| Shelves | 2–3 | 3 | 3–4 |
| Chips used | family, bow-tie colour, tag colour | + heart | same |
| Rule kinds | only / no | + exactly / at least | same |
| Rules in all | 1–4 | 3–5 | 3–9 |
| Reasoning | **only "one home" steps**, at least 2 open from the start | 1–3 counting/fill steps | 3+ counting/fill steps, or one try-and-see |
| Score (20 samples) | 5–6 | 9–17 | 11–28 |

**Easy is truly easy:** at every moment of an Easy puzzle there is a plushie with only one home, so the hint button always has a clear answer and you never have to hold two ideas at once. It plays like tidying, not like a logic puzzle.

### Cozy rules (all levels)
- **No timer, no move limit, no score.** A quiet "puzzle 12" label only.
- **Free undo,** plus "Tidy up" (everything back to the basket), and both can be undone.
- **Moving:** tap a plushie and then tap a shelf, or drag. Tap a seated plushie to send it back.
- **Gentle feedback:** a plushie *may* sit where a rule says no, since you can experiment. It does a small wobble, and the broken chip on that shelf's sign glows a soft pink with a dotted outline. Nothing beeps, and nothing is called wrong. Count rules glow only when they're over the limit, or when the shelf is full and short.
- **Hints:** if something is sitting in a home it can't keep, the hint wiggles it first ("Pip might be happier somewhere else"). Otherwise the hint lights up **the plushie with only one possible home** and its shelf. On Medium and Hard, when no such plushie exists, it lights up the shelf or rule that does the work (a fill or counting step) with the one-line reason from the grader. Unlimited hints, and they don't count against anything.
- **Win:** every spot filled with no glowing chips. The plushies do a little happy wiggle, felt-heart confetti falls once (no strobe, and a still frame for reduced motion), then the "Next puzzle" card.


---

## 4b. Open seats (Jaime, 2026-12-22): four seats on every shelf

Every shelf shows **four ghost seats**, so the screen no longer tells you how many plushies each shelf takes. The rules alone decide it. The engine's `generate(level, seed, tries, { open: true })` makes these puzzles. Each shelf seats up to 4, the hidden answer still uses 1–4 per shelf, and every plushie must be seated.

- The "shelf fill" step (tier 2) no longer exists, since nothing says a shelf must be full. Counting rules ("exactly 1 red tag", "at least 3 bears") do that work instead.
- Count rules are judged once every plushie is seated, but going *over* an "exactly" limit glows at once.
- 20 samples per level all had exactly one answer, generated in under 4 s each.
  - **Easy:** 2–4 rules, and nearly every plushie has one obvious home from the start.
  - **Medium:** 4–6 rules, score 8–18.
  - **Hard:** 5–9 rules, score 13–24.
- Ghost seats are soft plushie shapes (ears, round head, arms, body, feet) with a dashed edge, drawn on the back panel.

---

## 5. Worked examples (from the engine)

### Easy (seed 63352): 6 plushies, 3 shelves of 2
**Plushies:**
- Cheese: yellow bow tie, yellow tag.
- Tumble: green bow tie, yellow tag.
- Lion: yellow bow tie, blue tag.
- Pip: green bow tie, green tag.
- Hazel: blue bow tie, red tag.
- Daisy: red bow tie, yellow tag.

**Shelves:**
- **Shelf 1** (2): no blue bow ties · no blue tags.
- **Shelf 2** (2): yellow tags only · no rodents.
- **Shelf 3** (2): all welcome.

**Solution path** (every step is "one home"):
1. Lion has a blue tag, so shelf 1 says no, and it isn't yellow, so shelf 2 says no. He goes to **shelf 3**.
2. Hazel has a blue bow tie (not shelf 1) and a red tag (not shelf 2), so she goes to **shelf 3** (now full).
3. Cheese is a rodent, so not shelf 2. Cheese goes to **shelf 1**.
4. Pip has a green tag, so not shelf 2. He goes to **shelf 1**.
5. Tumble goes to **shelf 2**.
6. Daisy goes to **shelf 2**.

### Medium (seed 55433): 8 plushies, shelves of 4, 2 and 2
**Plushies:**
- Capy: yellow bow tie, yellow tag, heart.
- Lion: yellow bow tie, blue tag, heart.
- Tumble: red bow tie, blue tag.
- Leelee: yellow bow tie, red tag, heart.
- Snowball: green bow tie, green tag.
- Jingles: yellow bow tie, yellow tag, heart.
- Daisy: yellow bow tie, green tag.
- Hazel: red bow tie, yellow tag.

**Shelves:**
- **Shelf 1** (4): all welcome.
- **Shelf 2** (2): red tags or yellow tags only · at least 2 bears.
- **Shelf 3** (2): no rodents · yellow bow ties only.

**Solution path:**
1. Tumble has a blue tag (not shelf 2) and a red bow tie (not shelf 3), so he goes to **shelf 1**.
2. Snowball has a green tag and a green bow tie, so he goes to **shelf 1** by the same reason.
3. *(counting)* Shelf 2 has 2 spots and needs at least 2 bears. Snowball is taken, so Leelee and Jingles go to **shelf 2** (now full).
4. Capy is a rodent, so not shelf 3. Capy goes to **shelf 1**.
5. Hazel is a rodent too, so she goes to **shelf 1** (now full).
6. Lion goes to **shelf 3**.
7. Daisy goes to **shelf 3**.

### Hard (seed 101): 10 plushies, shelves of 4, 3 and 3
**Plushies:**
- Baba: yellow bow tie, red tag, heart.
- Capy: blue bow tie, red tag, heart.
- Skunky: yellow bow tie, yellow tag.
- Pip: blue bow tie, yellow tag, heart.
- Pepper: blue bow tie, red tag, heart.
- Snowball: green bow tie, red tag, heart.
- Daisy: red bow tie, red tag.
- Hazel: green bow tie, green tag.
- Lion: blue bow tie, red tag, heart.
- Jingles: red bow tie, green tag.

**Shelves:**
- **Shelf 1** (4): at least 2 blue bow ties · no yellow tags.
- **Shelf 2** (3): no green bow ties · exactly 1 rodent.
- **Shelf 3** (3): no rodents · no hearts.

**Solution path:**
1. Pip has a yellow tag (not shelf 1) and a heart (not shelf 3), so he goes to **shelf 2**.
2. Snowball has a green bow tie (not shelf 2) and a heart (not shelf 3), so he goes to **shelf 1**.
3. Hazel has a green bow tie (not shelf 2) and is a rodent (not shelf 3), so she goes to **shelf 1**.
4. *(shelf fill)* Shelf 3 has 3 spots, and only Skunky, Daisy and Jingles are neither rodents nor wearing a heart. All three go to **shelf 3**.
5. *(counting)* Shelf 1 has 2 spots left and still needs 2 blue bow ties, so Baba (yellow bow tie) can't go there.
6. Baba goes to **shelf 2**.
7. *(counting)* Shelf 2 needs exactly 1 rodent. Capy is the only rodent left, so Capy goes to **shelf 2** (now full).
8. Pepper goes to **shelf 1**, a blue bow tie.
9. Lion goes to **shelf 1**, the second blue bow tie.

---

## 6. Name
**Stuffy Sort** (Jaime, 2026-12-22). Other ideas were Stitch Sort, Plushie Pack, Plushie Shelf and Cozy Cubbies.

## 7. Open questions for Jaime
- **Layout:** a honey oak bookcase with a scalloped top and carved heart, rules carved into each plank's front edge, and planks inside the frame (Jaime, 2026-12-22). Plushies rest on the plank's top face with a flat contact shadow, so they don't float. Open spots are plushie-shaped ghost seats, four on every shelf (section 4b; `docs/mockups/honey-oak-round3.png`).
- **Plushie look:** still being tested in the dress-up session. Settled so far: one-piece round feet with pads, a plain rectangle tag, brown dashed seams (head, nose line, body), a bow tie on every plushie, and no knee patch. The puzzle needs the bow tie and the tag, and from Medium up the chest heart.
- **Name:** Stuffy Sort (Jaime, 2026-12-22).
