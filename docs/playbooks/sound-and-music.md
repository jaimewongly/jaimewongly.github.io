# Sound and music

Every game is original, made in code with the Web Audio API, and every game plays at the same loudness.

## The output chain (copy it, don't invent one)

Every voice goes into one master gain, then a gentle compressor, then a safety limiter, then the speakers.

    function outChain(c, input) {
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.2;
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
      lim.attack.value = 0.001; lim.release.value = 0.1;
      input.connect(comp).connect(lim).connect(c.destination);
    }
    const VOLUME = 0.4;   // tune this one number until the main sound measures on target

- Music goes into the same chain on its own gain. Nothing connects straight to `destination`.
- Keep the chain and the voices in the game's own `js/sound.js` (some older games keep it in game.js).

## Loudness targets (loudest 100 ms, K-weighted)

| What | Target |
|---|---|
| The sound heard most (tap, place, merge) | about -31 (within 1.5) |
| Light taps | -36 to -32 |
| A gentle error | -31 to -27 |
| Win tune | -25 to -22; the whole win show no louder than about -20 |
| Background music | loudest about -34 (average about -42), always mixed **under** the effects |
| Peaks | below -1 dBFS |

Tune by measuring, never by ear or guess: `new VOLUME = old x 10^((target - measured) / 20)`, then measure again.

## Measuring

`sound-lab/tools/volume-check/` (README inside): add the game to `build.py` and its events to `events.js`
(tag the main sound `main`, wins `big`, music `music`), run `python build.py`, serve on 127.0.0.1 and open
`run.html?g=<id>`. `probe.js` checks a real game page. The racer has its own: `track_check.py --only sound`.
Note: `build.py` still copies from the old per-game repos; point it at this repo's folders ([DRIFT.md](DRIFT.md)).

## Phones (house-kit does most of it)

`house/js/house-kit.js`, loaded first, wakes every audio context on the next tap after switching apps, shows
"Tap anywhere to bring the sound back" when it can't, kicks a stuck context and keeps iPhone audio "ambient"
(`?sounddebug=1` shows a label). The game's own `sound.js` must still: rebuild a context that is closed or stuck
on the next real tap (with the full chain), catch `resume()` errors quietly, and respect the Sound switch.
**A real tap means a tap, not a swipe** (Two by Two, 2026-12-29): an iPhone won't start sound from a swipe's
`touchend`, so a swipe only resumes; rebuild on `click`, `keydown`, or a `touchend`/`pointerup` that moved less
than about 12 px. A rebuild spent on a swipe leaves a silent fresh context and nothing left for the tap. The kit's
silent `<audio>` poke likewise counts only once it really plays, and every real tap pokes again while a context is
not running (`interrupted` included). `?sounddebug=1` shows `pokes N/M refused`.

## Taste

- Soft and warm; menu picks make a soft tap (`HOUSE_KIT.tapSound`).
- Every sound has a buzz ([game-ui.md](game-ui.md)), and the buzz is called before the mute check.
- Before launch, a **soundboard check**: play every effect and listen. Say once in the launch message if a new
  sound needs Jaime's own ears.
- Samples for Jaime: render offline through the house chain to a `.wav`, with a list of what plays when.

## Music

- Original tunes only, composed in code. Each piece loops with no seam.
- Racer: one tune per track, `MUSIC.add(id, song)`, 32 bars A A' B A, 100 to 172 bpm, a final-lap lift
  (+6 to +10 bpm, up a key), within 3 dB of the garden tune ([racer/docs](../../racer/docs/NEW-TRACK-RECIPE.md)).
- Jazz Jam: songs in `jazz-jam/js/songs.js`, about 70 to 92 s, taps judged on the audio clock.
- Town: place sounds about -32, ambience about -47, town music at "museum level" (about -47).
