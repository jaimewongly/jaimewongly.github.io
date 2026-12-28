# Jazz Jam

A calm rhythm game in the museum's Jazz Lounge. Lion plays the double bass with the house band (Leelee on piano,
Pepper on drums, Luigi on sax, Snowball on trumpet). The notes slide down his four strings to the rings by his paw:
tap the string as its note reaches the ring, hold the long ones until the ribbon ends. There is no fail: a missed note
still plays, just softer, and the song never stops. No streaks, no combo counter.

- **Look:** the stage is the museum lounge's own drawing, baked into `img/stage.svg` by `tools/bake_stage.py` (the band
  in their navy and gold band clothes). Under it, a close-up of Lion's double bass: the ebony fingerboard, four cream
  strings (E, A, D, G; each with its colour: green, blue, pink, yellow), a ring per string at the pluck line, and his
  paw, which moves to the string he plays. The stage's players sway with the beat; the lead's spotlight warms up while
  their line plays; the five groove lamps and the spotlight cones warm with good timing.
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
- **Test hooks:** `JAZZ.demoWin(id, stars, perfect)` jumps to a song's curtain call; `JAZZ.autoplay(id, skill)` plays a
  song with a robot finger; `JAZZ.seek(seconds)`.
