# Jazz Jam: add a song

The short recipe for song writers. Every song is composed in code from a chord chart by the engine in
`js/songs.js`; the songs themselves live in `js/songs/`, one file per genre, so several writers can work at once
without touching each other's files.

## 1. Which file

| Genre (crate) | id | File |
|---|---|---|
| Jazz Club | `jazz` | `js/songs/jazz-club.js` |
| Ballads | `ballad` | `js/songs/ballads.js` |
| Latin | `latin` | `js/songs/latin.js` |
| Rockabilly | `rockabilly` | `js/songs/rockabilly.js` |
| Country | `country` | `js/songs/country.js` |
| Metal | `metal` | `js/songs/metal.js` |
| Emo | `emo` | `js/songs/emo.js` |
| Metalcore | `metalcore` | `js/songs/metalcore.js` |
| Pop | `pop` | `js/songs/pop.js` |
| Idol Pop (K-pop-inspired) | `idol` | `js/songs/idol-pop.js` |
| Pop-Punk | `poppunk` | `js/songs/pop-punk.js` |
| Ska | `ska` | `js/songs/ska.js` |
| Funk & Disco | `funk` | `js/songs/funk-disco.js` |
| Lo-Fi | `lofi` | `js/songs/lofi.js` |
| Chiptune | `chiptune` | `js/songs/chiptune.js` (its own writer, `compose: "chip"`; sounds: the `ch...` kinds in music.js `CH_VOICES`) |
| Adventure (film and game scores) | `adventure` | `js/songs/adventure.js` (its own writer, `compose: "av"`; sounds: the `av...` kinds in music.js `AV_VOICES`) |

- The Jazz Club's last three songs are written out by that file's own writer (`compose: "jz"`, sounds: the `jz...`
  kinds in music.js `JZ_VOICES`); a written-out song can be a waltz too (`bpb: 3`, as Windmill Waltz).
- Add your song to the end of the genre's list in its file: `JJ_SONGS.add("emo", [ {...}, {...} ]);`.
- Order matters: the first song in a file is open from the start, and each song played opens the next one.
  Put the gentlest song first.
- A crate shows in the menu as soon as its file has one song. An empty file shows nothing.
- Never move a live song to another file or change its `id`: saves are keyed by id.
- A brand-new genre (not in the table above) needs a line in `GENRES` in `js/songs.js`, a new file, its script tag in
  `index.html` and its entry in `sw.js` SHELL. Ask the hub first.

## 2. The song's fields

    { id: "paper-hearts", col: "#ff9fb2", name: "Paper Hearts", feel: "pop", bpm: 150, key: "D",
      blurb: "a short line under the name", band: ["lion", "pepper", "leelee", "luigi", "snowpig"],
      lead: "sax", lead2: "trumpet", seed: 191, voice: { sax: "synth" },
      motifs: [[[0, 1, 2], [1, 1, 3], [2, 2, 1]], [[0, 0.5, 0], [0.5, 0.5, 1], [1, 3, 2]]],
      sections: [
        [["DM", "AM", "Bm", "GM"], "popintro"],
        [["Bm", "GM", "DM", "AM"], "popverse", "verse"],
        ...
      ], end: "DM" },

| Field | What it is |
|---|---|
| `id` | lower-case-with-dashes, unique across all genres, never changed once live |
| `name`, `blurb` | the title (original, no real song's title) and a short lower-case line |
| `col` | the record label colour on the menu (a house colour; it defaults to the crate's colour) |
| `feel` | the band's way of playing: `walk`, `swing`, `bossa`, `ballad`, `waltz`, `rockabilly`, `metal`, `shred`, `country`, `pop` (and `emo`, `core` with `compose`). A new feel is engine work (section 4). |
| `bpm`, `bpb` | tempo, and beats a bar (3 for a waltz; default 4) |
| `key` | the key (`"F"`, `"Cm"`, `"F#m"`); `end` is the last chord |
| `band` | who plays: `lion` (always), `pepper` drums, `leelee` piano/synths, `luigi` sax, `snowpig` trumpet |
| `lead`, `lead2` | who takes the tune: `"sax"` or `"trumpet"` (lead2 trades solos and harmonises the last head) |
| `voice` | swaps a lead's tone for this song only: `{ sax: "fiddle" }`, `"twang"`, `"shred"`, `"synth"` |
| `seed` | the song's own dice (any new number; never reuse one). Changing it changes the whole song. |
| `motifs` | the tune's call and answer: `[start beat, beats, degree]`, degrees counting up the chord's notes |
| `tune` | (pop) a written-out tune by part, as scale degrees of the key (see Glitter Paws in `pop.js`) |
| `sections` | `[chords a bar, bass style, lead part]`. Chords: `"Cm7 F7"` splits a bar; `"GM"` major triad, `"Em"` minor triad, plus `maj7 6 7 7b9 m7 m6 m7b5 dim7`. Styles: `two walk bossa waltz waltz2 ballad slap chug chug2 boom gallop blast break shredsolo popintro popverse poplift popchorus`. Parts: `head`, `solo`, `solo2` (pop: `verse`, `pre`, `hook`), or none. |
| `compose` | a song written out bar by bar by its own writer function instead of the chord-chart writer (`"emo"`: emoBar, `"core"`: coreBar in songs.js; their sounds are the `ec...` kinds in music.js `EC_VOICES`). The writer's `note()` gives the chart; an optional per-note `gain` makes a quiet part quieter. A genre file can bring its own writer without engine work: `JJ_SONGS.writer("myName", fn)` and `compose: "myName"` (helpers in `JJ_SONGS.ec`; see the second songs in `emo.js`, `metalcore.js`, `metal.js`, whose sounds add the `hv...` kinds in music.js `HV_VOICES`: choir, synth, glitch, metal keg clang, scratch, gang shout). |
| `heavy`, `bright`, `punch`, `finale` | the heavy bass bus (1 or 2), a brighter band, pop's punch bus, a two-round curtain call |

Songs run about 65 to 90 seconds. Read two songs in the same genre before writing one.

**Screams.** Ask for a scream only by kind (`rah`, `yeah`, `grr`, `eek`, `hah`, `rawr`), through one small `scream()`
helper at the top of your genre file, so the voice behind it can be swapped in one place.

## 3. Easy and Hard: the chart rules

The bass notes ARE the chart. Hard plays every bass note on its own string; Easy plays the notes the engine marks
`easy` (the rest play by themselves), on one wide bar where any string counts. The engine applies the rules; a new
bass style must keep them:

- **Hard:** nothing overlaps in time. A hold ends at least 0.75 beat (and 0.4 s) before the next note; a hold too short
  for that becomes a tap; no two holds back to back on neighbouring strings; at most 2.5 beats held.
  Keep it under about 200 notes a minute (Last Call is the busiest).
- **Easy:** about half the notes: the beats (every beat in most bars; in a fast song, 150 bpm and up, the two and four
  every other bar; in a waltz one and three) plus eighth pairs at swing phrase ends. Never sixteenths. About 32 to
  134 notes a minute.
- Bass range: low E (40) to the G string's G (55); stay in it. Lanes come from pitch (E, A, D, G).
- Check both: the menu shows each song's length, and `tools/render.py` prints `notes` (Hard) and `easy` per song.

## 4. A new voice, feel or bass style, without changing any other song

Engine changes (songs.js, music.js) are shared by every song, so prove nothing else moved:

1. **Render before you change anything** (a few songs across genres, plus any song of the genre you touch):

       python jazz-jam/tools/render.py --out OUT/before --songs walking-home,teacup-waltz,little-bossa,pompadour-bop,thunder-paws --level 4

2. Make the change. Rules that keep other songs the same:
   - A new voice is a new name (`e.inst === "myvoice"` in music.js `play`, or a new event kind `k`), used only through
     your song's `voice` map or your feel's own events. Never retune an existing voice.
   - A new feel or style gets its own `if (feel === ...)` / `style === ...` branch. Never draw from the song's dice
     (`r()`, `rc()`) in code that other feels run: one extra dice roll shifts every note after it.
   - Anything added to the sound bank (`bankBase`) goes at the end, so the buffers made before it are unchanged.
3. **Render after, and compare:**

       python jazz-jam/tools/render.py --out OUT/after --songs walking-home,teacup-waltz,little-bossa,pompadour-bop,thunder-paws --level 4
       python jazz-jam/tools/render.py --compare OUT/before OUT/after

   Every `.chart.txt` (each note and band event) must be byte for byte the same, and every `.wav` must say `same`
   (the browser's offline renderer wobbles by a few steps in 32768 from run to run, so a WAV passes when no sample
   moves more than 16 steps; the line shows the largest difference). If one differs, the change leaked.

## 4b. The scream: one swappable voice

Every scream in every song (metal, emo, metalcore) is ONE voice, picked by one line in `js/music.js`:

    const SCREAM_PICK = { emo: "fry", metal: "guttural", metalcore: "layered" };   // THE PICK LINES, per genre
    const SCREAM = SCREAMS.cute;   // any other genre

- A song asks for a scream by **kind** only, never by sound: `add(beat, "ecScream", { scream: "yell", v: 1 })`, with
  an optional `hold: 1.7` to stretch it. The kinds: `yell` (the main mid scream, on a hit), `shout` (an accent at a
  phrase end, into a chorus), `low` (a growl), `high` (a shriek), `short` (a bark), `long` (a held scream).
- `SCREAMS` holds the sounds: `cute` (the little animal screams), `fry` (a metalcore fry), `guttural` (a low growl),
  `highs` (a shrill high scream) and `layered` (fry and guttural doubled). Each genre's scream helper tags its screams with `set: "<genre>"`, and SCREAM_PICK maps a genre to its scream. Changing a pick line changes every
  scream in every song, and nothing else (the screams touch no other song).
- A new sound: add an entry to `SCREAMS` that plays all six kinds (the harsh ones are `harsh({ throat }, { kinds })`;
  copy one and tune its numbers), then hear it without touching the pick line:

      python jazz-jam/tools/render.py --out OUT --scream NAME --alone                      # the six kinds in turn
      python jazz-jam/tools/render.py --out OUT --songs claws-and-halos --scream NAME --from 144 --beats 32 --level 4

  (`--from 144 --beats 32` is the Claws and Halos breakdown; `--scream none` renders it with no screams, to measure
  a scream's level against the band.) Keep a new scream at about the band's level: the current ones sit within
  2 dB of the band (A-weighted) in the breakdown.
- Swapping the pick changes the sound of every song with screams (and the museum Lounge's), so bump the cache
  (section 6, plus the museum.html `?v=` tag for music.js); the charts don't move. A new song's screams go through
  the same `ecScream` event with a kind (the heavy song files share a small `scream(add, beat, kind, opts)` helper).

## 5. Listen: render previews

    python jazz-jam/tools/render.py --out OUT --songs paper-hearts            # the whole song, groove 0
    python jazz-jam/tools/render.py --out OUT --songs paper-hearts --level 4  # the whole band in
    python jazz-jam/tools/render.py --out OUT --songs paper-hearts --from 32 --beats 32 --level 2

It serves the repo on 127.0.0.1 (`--port`, default 24480; the browser takes the next port), opens one headless Edge
on `tools/render.html` (which loads the same song and music scripts as the game page), and writes `OUT/<id>.wav`
and `OUT/<id>.chart.txt`. It prints the length, Hard and Easy note counts and the peak per song (keep the peak
below 1.0). Use `--root <checkout>` to render another worktree. It stops only what it started. For a player's-eye
check, open the game, open the crate and play it (or `JAZZ.autoplay("paper-hearts", 1, 0, "hard")` in the console).

## 6. Bump and smoke

    python tools/bump.py jazz-jam                                  # CACHE and the ?v= tags (lists SHELL gaps)
    python tools/check_versions.py jazz-jam
    timeout 300 python tools/smoke/smoke.py --only jazz-jam,arcade
    python tools/smoke/smoke.py --drift --only jazz-jam
    git diff --check

Commit only your genre file (and any engine change, with its before/after compare in the commit message) on your
own branch. The hub merges, adds the What's new line and pushes.

## 7. Originals only

Every melody, motif, riff, chord pattern and title is our own. Never copy, quote or closely paraphrase a real song's
melody or lyrics, and never name a real artist or song, even "in the style of" one. A genre's feel (its tempo,
groove, instruments and usual chord moves) is fine; a recognisable tune is not. If a line sounds like something
you know, change it.
