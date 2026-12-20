# Teacup Cryptics: the house style

Every clue in this game follows these rules, so the more you play, the more the clues start to talk to you.
The checker (`tools/check.py`) reads the lists in this file and refuses any clue that breaks them,
so this page is the single source of truth. Change a list here and the checker changes with it.

## 1. The shape of every clue

A clue has two halves:

- **The definition:** a plain meaning of the answer. It is **always at the very start or the very end** of the clue,
  never in the middle.
- **The wordplay:** the other half, which builds the same answer letter by letter.

Between them there may be **one link word** from the list in section 5. Every other word in the clue is part of the
definition or the wordplay. Nothing is padding.

Other rules:

- The number in brackets is the answer's length, e.g. (5), or (4,3) for two words.
- The clue must read as a sensible, everyday sentence or phrase (a fair "surface").
- Answers and definitions are everyday words. No obscure words, no proper names, no foreign words beyond the few
  in the abbreviation list, and no rude or sad themes.
- A definition is the same part of speech as the answer: a noun for a noun, a verb for a verb, and so on.
- Words with UK/US spelling differences (colour/color) are avoided as answers.

## 2. The clue types (and only these)

| Type | What it does | Example (not from the puzzles) |
|---|---|---|
| **Anagram** | The letters of some words in the clue, rearranged | *Listen, mixed up, is quiet (6)* → SILENT |
| **Hidden** | The answer is sitting inside a run of the clue's words | *Insect found in big natural park (4)* → biG NATural → GNAT |
| **Charade** | Small pieces joined end to end | *Vehicle with pet for a rug (6)* → CAR + PET → CARPET |
| **Container** | One piece placed inside another | *Celebrity holding one step (5)* → STA(I)R → STAIR |
| **Reversal** | A word written backwards | *Stop turned for pans (4)* → POTS |
| **Deletion** | A word with a letter or part taken away | *Headless bear is a listener (3)* → (B)EAR → EAR |
| **Homophone** | Sounds like another word | *Bloom: flour, we hear (6)* → FLOWER |
| **Double definition** | Two different meanings of the same word, side by side | *Fair or only (4)* → JUST |
| **&lit** (rare) | The whole clue is the definition *and* the wordplay. Marked with **!** at the end | |

Rules for each type:

- **Anagram:** the letters to rearrange (the *fodder*) appear in the clue exactly as written. No "indirect"
  anagrams (you never have to think of a synonym first and then rearrange it), and no subtracting letters inside an anagram.
  An anagram may be one piece of a charade.
- **Hidden:** the answer runs across **at least two words** of the clue, read forwards, with an indicator.
  No backwards hiddens.
- **Charade:** pieces in the clue's order, unless a word from the *joiners* list says otherwise (e.g. "after").
- **Container:** one piece goes whole inside another.
- **Reversal:** a whole piece is read backwards. "Up" and "rising" only in Down clues.
- **Deletion:** a named letter or the first, last or middle letter is removed.
- **Homophone:** the "sounds like" word is a common word, said the same way in most accents.
- **Double definition:** exactly two definitions, nothing else. No indicator.
- **&lit:** at most one per puzzle, and only in the harder puzzles.

Letter picks (first, last or middle letter of a word) are allowed as small pieces in a charade, with an indicator.

## 3. Indicators

Each indicator belongs to **one** type only, so once you know a word, you always know what it means.
Lists are comma-separated; the checker reads them.

- **anagram:** mixed, mixed up, broken, scrambled, jumbled, muddled, messy, crazy, wild, confused, shuffled, stirred, tangled, wrecked, cooked, baked, in a mess, all over the place, badly, poorly, wonky, tossed, shaken, rearranged, new, out of order, dancing, wandering, spilt, upset, sorted, arranged, at sea, in a spin, flustered, ruined, building
- **hidden:** hidden in, hides, hiding, found in, some, part of, partly, concealed in, conceals, buried in, within the words
- **container_in:** in, inside, within, entering, held by, swallowed by, eaten by, kept by
- **container_out:** around, holding, keeping, eating, swallowing, hugging, embracing, grabbing, outside, boxing, wrapping, clutching, nursing, catching
- **reversal:** back, backed, returned, returning, coming back, sent back, reversed, turned, turning, turned round, in retreat, recalled, retiring, from the south
- **reversal_down:** up, rising, lifted, going up, raised
- **delete_first:** headless, beheaded, losing its head, topless, leaderless, losing face
- **delete_last:** endless, unfinished, mostly, almost, nearly, short, cut short, most of, tailless, not quite, incomplete
- **delete_middle:** heartless, gutless, losing heart
- **delete_named:** without, losing, leaving, dropping, missing, minus, less, lacking, no
- **first_letter:** first of, head of, at first, initially, start of, leader of, opening, front of, top of
- **last_letter:** last of, end of, finally, tail of, at last, ultimately, close of
- **middle_letter:** heart of, middle of, core of
- **homophone:** we hear, on the radio, said, they say, reportedly, aloud, it's said, by the sound of it, sounds like, heard, in speech, to the ear, so to speak

## 4. Abbreviations

Only these. A word on the left may stand for the letters on the right, and nothing else stands for those letters
except a plain synonym. (Synonyms of three or more letters, like *car* for *vehicle*, are ordinary wordplay.)
The checker reads this table, and the game shows the *Why* column in every explanation and in the house rules.
Keep every entry something a beginner could learn from its reason. Chess pieces, learner plates, *husband* → H,
*sailor* → AB and similar are not used.

| Word in the clue | Letters | Why |
|---|---|---|
| north | N | N on a compass |
| south | S | S on a compass |
| east | E | E on a compass |
| west | W | W on a compass |
| point | N, S, E, W | a compass point: N, S, E or W |
| left | L | L for left, as on a map or a shoe |
| right | R | R for right |
| one | I | the Roman numeral for one |
| five | V | the Roman numeral for five |
| ten | X | the Roman numeral for ten |
| fifty | L | the Roman numeral for fifty |
| hundred | C | the Roman numeral for a hundred |
| thousand | M | the Roman numeral for a thousand |
| nothing | O | O looks like a zero |
| love | O | love means zero in tennis, and O looks like 0 |
| zero | O | O looks like a zero |
| ring | O | O is shaped like a ring |
| kiss | X | the X you put at the end of a note |
| doctor | DR | short for Doctor, as in Dr Smith |
| street | ST | short for Street on an address |
| saint | ST | short for Saint, as in St Patrick |
| road | RD | short for Road on an address |
| avenue | AVE | short for Avenue on an address |
| about | RE | re means about, as in an email's 'Re:' line |
| concerning | RE | re means concerning, as in an email's 'Re:' line |
| the French | LE, LA | French words for 'the' |
| a French | UN | French for 'a' |
| the Spanish | EL | Spanish for 'the' |
| quiet | P | p, short for piano, means play quietly in music |
| softly | P | p, short for piano, means play softly in music |
| loud | F | f, short for forte, means play loudly in music |
| loudly | F | f, short for forte, means play loudly in music |
| king | K | K on a playing card |
| queen | Q | Q on a playing card |
| time | T | t stands for time in maths and science |
| hour | H | h is short for hour, as in 24h |
| second | S | s is short for second, as in 10s |
| energy | E | E stands for energy, as in E = mc² |
| page | P | p. is short for page |
| article | A, AN, THE | 'a', 'an' and 'the' are called articles in grammar |
| former | EX | ex means former, as in ex-boyfriend |
| politician | MP | a Member of Parliament |
| church | CH | short for church, as on a map |
| son | S | s. for son, as on a family tree |
| daughter | D | d. for daughter, as on a family tree |
| editor | ED | ed. is short for editor |
| exercise | PE | PE, physical education: exercise class at school |
| America | US | the United States |
| ace | A | A for ace on a playing card |
| graduate | BA | a Bachelor of Arts, a university degree |
| good | G | G for good, a grade on a report card |
| university | U | U, as in U of A |
| lake | L | L. is short for lake on a map |
| river | R | R. is short for river on a map |
| that is | IE | i.e. means 'that is' |
| for example | EG | e.g. means 'for example' |
| morning | AM | a.m. means the morning |
| afternoon | PM | p.m. means the afternoon |
| at home | IN | if you're at home, you're in |
| small | S | S for small, the clothing size |
| large | L | L for large, the clothing size |
| hot | H | H on a hot tap |
| cold | C | C on a cold tap |

## 5. Link words and joiners

- **links:** for, gives, makes, is, from, to get, to make, producing, to give, giving, as, being, that's, and, with, has, of, for a, for the, to find, here, to, but, so, when, are, was, or, or a
- **joiners:** and, with, by, next to, beside, after, before, then, following, on, joining, meeting, taking, to, plus, has, gets, beneath, under, over, needs, a, the, an, it's, is, at, of, for

Joiners sit between pieces of wordplay. "After", "following", "beneath" and "under" (Down clues) can swap the
written order: *B after A* gives A then B. A small word like *a*, *the* or *an* may sit in the wordplay when it is a
piece itself (A, THE) or simply helps the sentence (the checker shows you which).

## 6. Difficulty

- **Gentle:** mostly anagrams, hiddens, simple charades and double definitions. Short abbreviations only.
- **Medium:** adds containers, reversals, deletions and homophones, and some charades with three pieces.
- **A bit hard** (a few clues in the later puzzles): pieces combined, e.g. an anagram inside a container. Never more
  than two steps, and never a word you wouldn't use in conversation.

## 7. Explain this clue

Every clue carries its full breakdown: the definition, the type, each indicator and what it tells you, and each piece
of the wordplay with the letters it gives. The game shows this after the clue is solved or revealed. The checker
rebuilds the answer from these pieces, so the explanation is always the true one.

## 8. Not ours

This house style was inspired by the idea of a consistent, learnable cryptic (the way some magazine cryptics
keep the same rules every week). The clues, grids, name and look are all original.
