# Volume check

Measures how loud each game's sounds are, so every game plays at the same loudness.
The standard itself (target levels and the output chain to copy) is in the hub notes:
`volume-standard.md`.

How it works: `fake-ac.js` swaps `AudioContext` for an `OfflineAudioContext` whose clock the harness
moves by hand, so a game's own, unmodified sound code plays each event in its own 4-second slot of one
silent render. `runner.js` then measures each slot: the sample peak (dBFS) and the loudness of the
loudest 100 ms (K-weighted, BS.1770 filters).

1. `python build.py` copies each game's sound code from its folder in this repo (`<repo>` in `build.py` is the
   game's folder; retired games that only live in their old frozen repo are skipped) into `games/`.
   A new game: add it to `build.py` and list its events in `events.js` (tag the sound you hear most
   as `main`, wins as `big`, background music as `music`).
2. Serve this folder on 127.0.0.1 (for example `python -m http.server 8766 --bind 127.0.0.1`) and open
   `run.html?g=<game id>`; the result appears on the page and in `window.__result`.
   `runAll([...ids])` then `summarise(window.__all)` in the console does several games at once.
3. `probe.js` is for the real game page: load it before the first tap and `__report()` shows each audio
   context's state, the loudest sample that reached the speakers and any errors.
