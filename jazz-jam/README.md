# Jazz Jam

A calm rhythm game in the museum's Jazz Lounge. Lion plays the double bass with the house band (Leelee on piano,
Pepper on drums, Luigi on sax, Snowball on trumpet). The notes slide down his four strings to the rings by his paw:
tap the string as its round note reaches the ring; a long bead with a thick ribbon behind it is a hold (keep the
finger down and it rings out). There is no fail: a missed note still plays, more quietly, and the song never stops. No streaks, no combo counter.

- **Look:** the stage is the museum lounge's own drawing, baked into `img/stage.svg` by `tools/bake_stage.py` (the band
  in their navy and gold band clothes). Under it, a close-up of Lion's double bass: the ebony fingerboard, four cream
  strings (E, A, D, G; each with its colour: green, blue, pink, yellow), a ring per string at the pluck line, and his
  paw, which moves to the string he plays. The stage's players sway with the beat; the lead's spotlight warms up while
  their line plays.
- **The groove** (levels 0 to 4, four lamps in the HUD; every hit fills the next lamp (all hits equal), a full lamp is a level, about
  six or seven seconds of good playing each; a miss drains the lamp and an empty lamp drops ONE level, at most one
  every 1.5 s). The stage: 0 dim and still; 1 the lights come up and the band sways; 2 the spotlights swing, the band
  bounces on the beat and the audience pops up at the front; 3 coloured beams, Pepper's cymbal shines, the audience
  claps, the strings take their colours, halo rings, bulbs down the sides of the bass; 4 everything full, the horns
  lift, the marquee bulbs chase. Each level-up (no plate or words: the stage says it): a soft dark cymbal swell (the only crash), a
  medium haptic (heavy at 4). The music gets richer, not fizzier: the piano, horns and drums play out more, the band's
  lowpass opens (2.6 kHz at 0 to 7.8 kHz at 4, never higher), a low shelf warms the bass (0 to +3.6 dB) and the room
  reverb opens, and layers join on the beat (songs.js grooveLayers; each event's g is the level it needs): 2 a soft
  band-passed hi-hat, a dark ride and the piano's pushes; 3 claps (snaps in a ballad, a clave in a bossa), the horn
  section's backing chords in two or three voices (3rd, 7th, 9th) and the piano's warm left hand; 4 a brushed swell
  at each phrase, three-voice horn pushes and a counter-melody answering the tune (piano answers and runs in songs
  with no horns). Nothing goes over the notes. `JAZZ.groove(n, true)` pins a level for pictures;
  `JJ_MUSIC.render(plan, { from, beats, level, steps })` draws a stretch offline for listening checks (steps:
  [[beat, level], ...] climbs the groove along the way).
- **Songs:** the engine is `js/songs.js` (it composes every part from a song's chord chart: walking bass, two-feel,
  bossa, waltz in three, ballad holds, piano comping, brushes or ride, a sax or trumpet head from each song's own two
  motifs, and solo choruses; every song is the same each time, seeded; about 67 to 87 seconds each). The songs
  themselves live in `js/songs/`, **one file a genre** (`jazz-club.js`, `ballads.js`, `latin.js`, `rockabilly.js`,
  `country.js`, `metal.js`, `emo.js`, `metalcore.js`, `pop.js`, `idol-pop.js`, `pop-punk.js`, `ska.js`,
  `funk-disco.js`, `lofi.js`), each calling `JJ_SONGS.add(genre, [songs])`; `GENRES` in songs.js lists them (id, name,
  file, crate colours, band look) in menu order. To add a song: **[docs/ADD-A-SONG.md](docs/ADD-A-SONG.md)**.
  A page that loads only songs.js (the museum's Jazz Lounge) gets the genre files loaded by songs.js itself.
- **The set list** is record crates, one a genre (a crate shows once its genre has a song), each with its stars and
  gold records for the difficulty picked. Tap a crate for its songs; the back button returns to the crates. Every
  crate is open: its first song is open, and each song played opens the next one in that crate (Next song on the
  card stays in the crate). The crate last opened is remembered.
  Jazz Club: Walking Home, Lamplight Stroll, Honey Toast, Marble Floor Shuffle, Brass Rail Blues, Spotlight Swing,
  Last Call. Ballads: Velvet Chairs, Midnight Navy, Teacup Waltz. Latin: Little Bossa, Rainy Window. Rockabilly:
  Pompadour Bop. Country: Boots and Bluebells. Metal: Heavy Velvet, Thunder Paws. Emo: Porch Light, Left On.
  Metalcore: Claws and Halos. Pop: Glitter Paws.
- **The band's look per genre:** each genre names a `look` (GENRES in songs.js); game.js `drawBand(genre)` loads that
  look's stage drawing (`STAGES`: only `jazz`, img/stage.svg, so far), at song start and when a crate opens.
- **Song notes** (numbered in the order they were written): 1 Walking Home, 2 Lamplight Stroll, 3 Honey Toast, 4 Velvet Chairs, 5 Marble Floor Shuffle, 6 Little Bossa,
  7 Teacup Waltz, 8 Brass Rail Blues, 9 Midnight Navy, 10 Spotlight Swing, 11 Rainy Window, 12 Last Call, and three a little outside jazz: 13 Pompadour Bop (rockabilly at 168: Lion's slap ticks on the
  off-beats, the boogie walk, a twang lead, snare backbeat), 14 Heavy Velvet (metal at 132 in E minor: palm-muted
  eighth-note riffs on a warm overdriven bass, a soft clip then a 1.5 kHz lowpass, toms, a double-time section, a
  red stage, the cymbals still dark), 15 Boots and Bluebells (a country two-step at 124: boom-chick root and fifth,
  walk-ups, a sweet fiddle lead, train-beat brushes). Each has a song.voice map for its lead's tone (twang, fiddle). 16 Thunder Paws (full metal at 184, the one song allowed real bite:
  a lead guitar of sawtooth + square through an asymmetric hard clip and a cab filter with bends, wide vibrato,
  pinch squeals, sixteenth-note shred runs and dive bombs; double-tracked palm-muted power-chord rhythm guitars locked
  to Lion's harder-driven bass and the kick; double-kick sixteenths, a bright crash, a half-time breakdown, a key
  change up a step for the last chorus, a huge last hit with a feedback howl; the band opens brighter (plan.bright);
  a red stage with a slow gentle pulse, no flashing; its own groove layers: crashes at 2, double kick under the
  verses at 3, a harmony lead at 4). 17 Glitter Paws (pop at 116 in C, four-on-the-floor kick,
  handclaps, a synth pad and a plucky synth arpeggio, a synth lead (song.voice maps the sax and trumpet to "synth"),
  Lion's bass on a light "punch" bus (plan.punch); its tune is written out in the song's own `tune` as scale degrees; verse,
  a pre-chorus that climbs with a riser and a one-beat breath, then the chorus hook; own groove layers in popBar:
  open hats and a shaker at 2, a second clap, piano stabs and a high pad at 3, the hook doubled a third under at 4).
  verses at 3, a harmony lead at 4).
  Two more are written out bar by bar instead (song.compose; `emoBar` and `coreBar` in songs.js, every event kind
  starting "ec", their voices in music.js `EC_VOICES`; nothing else plays them): 17 Porch Light, Left On (emo at 156
  in D: a clean twinkle guitar tapping sixteenths in lopsided threes, a soft clean lead, cross-stick verses; then the
  loud chorus: strummed distorted chords double-tracked, a crunchy lead with a harmony a third under, a cracking
  snare and busy fills; a 3+3+3+3+2+2 bridge over a steady backbeat, a hushed twinkle break, a last big chorus; a
  dusky violet stage) and 18 Claws and Halos (metalcore at 172 in drop D minor: palm-muted chug riffs with a tight
  clicky kick on every hit and Lion locked to them in dotted-eighth syncopation, a soaring chorus of two singing
  leads in harmony over ringing open chords and double kick, a half-time breakdown of big open hits and silences;
  Lion's bass overdriven like Thunder Paws; a deep red pulsing stage). Both have little animal screams as accents
  (ecScream: a buzzy sawtooth with a fast flutter plus breath noise, hard-clipped, through three formant bands
  sweeping the vowels, set a size up so they sound like a tiny critter: rah, yeah, grr, eek, hah, rawr): a couple in
  each emo chorus, on the metalcore riff ends, the breakdown hits and the last hit.
- **Chart rules** (for a phone's narrow strings): nothing overlaps in time. A hold ends at least 0.75 beat (and 0.4 s)
  before the next note; a hold too short for that becomes a tap; no two holds back to back on neighbouring strings.
- **Easy and Hard:** the chart is the bass part, kept lively: swung eighth pickups on the and-of-four, little runs and
  string changes in the walking bars, two-feel bars that walk their second half now and then, ballad pickups, and few,
  short holds (at most 2.5 beats held). Hard plays every note on its own string; Easy plays every beat in most bars (in
  a fast song the two and four every other bar; a waltz plays one and three) plus eighth pairs at swing phrase ends,
  and any string counts; the notes in between play by themselves. About 32 to 134 notes a minute on Easy and 39 to
  200 on Hard (ballads gentlest, Last Call busiest).
- **Scoring:** stars are for notes hit, not timing (Jaime, 2026-12-28): any tap within the window counts (Easy 230 ms,
  Hard 190 ms either side, and a 120 ms grace before a note is called missed), with no timing grade and no pop words.
  A hold counts on its tap only: letting go early never costs anything (it just fades the note), lifting off in the
  last 0.2 to 0.45 s counts as held (the tail still runs into the ring), and holding through gives a small groove
  boost. A hold completes, with its sound, exactly as its tail's end reaches the ring. A miss shows at once: the bead greys and drops off the string,
  the ring wobbles, a soft low thunk and a light haptic. One to three stars per song (85% and 97% of notes hit). A Perfect
  take (every note hit, always three stars) puts a gold record on the song's sleeve. The card says "N of M notes hit." (or "All M notes hit."), and a line under it says if the taps ran early or late. Best stars and Perfect takes are kept per song and per difficulty.
- **The curtain call** after every song (about 11 to 17 s, tap to skip after 1.2 s; it goes on to the card by itself 0.8 s after the last chord): Pepper, Leelee, Luigi, Snowball
  and Lion each take a one-bar spotlight, then a big last chord with everyone; Last Call and Heavy Velvet go round twice. It is a show to watch: a "Curtain call!" plate, no notes fall and
  the lane rests dimmed; the song before it ends a short ring (one bar, at least 2.4 s) into its last chord. Then
  the card:
  Next song, Play again, Set list, and the close button to admire the stage.
- **Sound** (`js/music.js`): Web Audio only. The bass and piano are additive tones drawn once into buffers, the horns
  are oscillators with their own tone shapes and vibrato, the drums are filtered noise. A lookahead scheduler books each
  note on the audio clock; taps are judged against the time the ear hears (output latency taken off) minus the saved
  Timing offset (Settings, Timing: tap along with eight clicks, or nudge by 10 ms). The page hiding pauses the song;
  Carry on picks up two beats back. Every sound has its haptic: a pluck is light, a star light or medium, the Perfect
  take and the end of the card success, the curtain call's last chord heavy then medium.
- **Saves:** `jazz-jam-v1` in localStorage (v, diff, genre, best, perfect, played, open, help, offset, sound). A damaged
  save is ignored. v 2 came with the genres: a save without it runs the old single-list rule once over the old
  16-song order (the first three, and each song after a played one) and keeps every song it opened in `open`.
- **Keys:** D F J K (or 1 to 4, or the arrow keys) for the strings; Space or Escape pauses.
- **Cover:** made by `arcade/tools/covers/covers.html` like every game's (see `arcade/tools/covers/README.md`), board `arcade/tools/covers/boards/jazz-jam.png`; Lion in his band clothes.
- **Tools:** `tools/render.py` renders songs offline to WAV plus a text chart (before/after checks, listening);
  `tools/bake_stage.py` bakes the stage.
- **Test hooks:** `JAZZ.crate(genreId)` opens a crate (`JAZZ.crate(null)` the crates); `JAZZ.unlocked(id)`; `JAZZ.demoWin(id, stars, perfect)` jumps to a song's curtain call; `JAZZ.autoplay(id, skill, jitter, diff)`
  plays a song with a robot finger (jitter in seconds either side: the timing test runs every song at 0.06 and expects
  no misses); `JAZZ.seek(seconds)`.
