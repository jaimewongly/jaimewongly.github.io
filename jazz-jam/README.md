# Jazz Jam

A calm rhythm game in the museum's Jazz Lounge. Lion plays the double bass with the house band (Leelee on piano,
Pepper on drums, Luigi on sax, Snowball on trumpet). The notes slide down his four strings to the rings by his paw:
tap the string as its note reaches the ring, hold the long ones until the ribbon ends. There is no fail: a missed note
still plays, just softer, and the song never stops. No streaks, no combo counter.

- **Look:** the stage is the museum lounge's own drawing, baked into `img/stage.svg` by `tools/bake_stage.py` (the band
  in their navy and gold band clothes). Under it, a close-up of Lion's double bass: the ebony fingerboard, four cream
  strings (E, A, D, G; each with its colour: green, blue, pink, yellow), a ring per string at the pluck line, and his
  paw, which moves to the string he plays. The stage's players sway with the beat; the lead's spotlight warms up while
  their line plays.
- **The groove** (levels 0 to 4, four lamps in the HUD; good timing fills the next lamp, a full lamp is a level, about
  six or seven seconds of good playing each; a miss drains the lamp and an empty lamp drops ONE level, at most one
  every 1.5 s). The stage: 0 dim and still; 1 the lights come up and the band sways; 2 the spotlights swing, the band
  bounces on the beat and the audience pops up at the front; 3 coloured beams, Pepper's cymbal shines, the audience
  claps, the strings take their colours, halo rings, bulbs down the sides of the bass; 4 everything full, the horns
  lift, the marquee bulbs chase. Each level-up: a "Groove N!" plate, a crash on the next beat, a medium haptic (heavy
  at 4). The music: the piano, horns and drums play out more, the band's lowpass opens (2.4 kHz at 0 to 14 kHz at
  4), and layers join on the beat (songs.js grooveLayers; each event's g is the level it needs): 2 hi-hat and a soft
  ride and the piano's pushes; 3 claps (snaps in a ballad, a clave in a bossa) and horn backing notes; 4 crashes,
  horn shout hits and piano runs. Nothing goes over the notes. `JAZZ.groove(n, true)` pins a level for pictures;
  `JJ_MUSIC.render(plan, { from, beats, level })` draws a stretch offline for listening checks.
- **Songs** (`js/songs.js`): twelve, composed in code from chord charts (walking bass, two-feel, bossa, waltz in three,
  ballad holds, piano comping, brushes or ride, a sax or trumpet head from each song's own two motifs, and solo
  choruses). Every song is the same each time (seeded). 70 to 92 seconds each. Songs 1 to 3 are open; each one played
  opens the next.
  1 Walking Home, 2 Lamplight Stroll, 3 Honey Toast, 4 Velvet Chairs, 5 Marble Floor Shuffle, 6 Little Bossa,
  7 Teacup Waltz, 8 Brass Rail Blues, 9 Midnight Navy, 10 Spotlight Swing, 11 Rainy Window, 12 Last Call.
- **Easy and Hard:** the chart is the bass part. Hard plays every note on its own string; Easy plays the strong beats
  (beat one, and beat three in slow songs) and any string counts; the notes in between play by themselves.
- **Scoring:** perfect, nice or good by timing (Easy is a little wider); a hold held to its end earns a bit more. One
  to three stars per song (72% and 92%). A Perfect take (every note played, every hold held) puts a gold record on the
  song's sleeve. Best stars and Perfect takes are kept per song and per difficulty.
- **The curtain call** after every song (about 11 to 17 s, tap to skip after 1.2 s): Pepper, Leelee, Luigi, Snowball
  and Lion each take a one-bar spotlight, then a big last chord with everyone; Last Call goes round twice. Then the card:
  Next song, Play again, Set list, and the close button to admire the stage.
- **Sound** (`js/music.js`): Web Audio only. The bass and piano are additive tones drawn once into buffers, the horns
  are oscillators with their own tone shapes and vibrato, the drums are filtered noise. A lookahead scheduler books each
  note on the audio clock; taps are judged against the time the ear hears (output latency taken off) minus the saved
  Timing offset (Settings, Timing: tap along with eight clicks, or nudge by 10 ms). The page hiding pauses the song;
  Carry on picks up two beats back. Every sound has its haptic: a pluck is light, a star light or medium, the Perfect
  take and the end of the card success, the curtain call's last chord heavy then medium.
- **Saves:** `jazz-jam-v1` in localStorage (diff, best, perfect, played, help, offset, sound). A damaged save is ignored.
- **Keys:** D F J K (or 1 to 4, or the arrow keys) for the strings; Space or Escape pauses.
- **Cover:** `tools/tile.html` (serve the repo, open at 480 x 480) with `tools/tile-board.png`; Lion in his band clothes.
- **Test hooks:** `JAZZ.demoWin(id, stars, perfect)` jumps to a song's curtain call; `JAZZ.autoplay(id, skill)` plays a
  song with a robot finger; `JAZZ.seek(seconds)`.
