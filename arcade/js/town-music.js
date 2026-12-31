/* Cozy Arcade town: the town map's background music (Jaime, 2026-12-27: "every season should have music then!!! maybe
 * sort of sisters but not the same song. we could also have a day vs night difference (one more bright and lively and
 * one tender and quiet)").
 *
 * Eight original tunes, one for each season by day and by night, played live by the rooms' little band
 * (room-music.js: ROOM_MUSIC.engine), so there are no audio files. Dusk and dawn play the night tune.
 *
 * The four seasons are sisters: the same band (a felt or real piano, harp, guitar or celesta over a round bass and a
 * soft string pad), every song opens on the same little town call (the 3rd, 5th, 6th and 5th of its key: "mi sol la
 * sol"; slow and held in the night tunes), and every song comes home once through the same warm borrowed minor chord
 * (IV, then iv, then home). Each is its own melody, key, metre and band:
 *   spring  D major, 3/4: day a piano over running harp, the flute taking a verse (birds now and then); night a harp
 *           over rolling felt piano
 *   summer  G major, 4/4, swung: day a guitar over a picked ukulele and a shaker; night a felt piano over guitar
 *   autumn  A minor and C, 3/4: day a piano over guitar, the flute taking a verse; night a soft piano over harp
 *   winter  F major, 4/4: day a celesta over pizzicato; night a felt piano over a soft arpeggio. The winter band plays
 *           with its top rolled off and plenty of rests, below the sleigh bells' ring, so the bells always come through.
 * Autumn's energy is the model (Jaime, 2026-12-27: autumn "the strongest by far... how lively it is"; the others were
 * too slow): the days run at 104-116 beats a minute, the nights 74-82, gentler and with fewer notes but never sleepy.
 * Each loop runs about 1.5 minutes and loops with no seam.
 *
 * Levels (Jaime, 2026-12-27: the museum's music is the reference): the music is the main layer, at the museum music's
 * loudness by day (measured ear-weighted, 100 ms windows: about -47 on average, like the museum hall) and 2 dB under
 * at night; the sleigh bells and frogs peak at about the music's peaks or just under (6 dB down after Jaime heard it all
 * together: "TOO loud"), and the beds (breeze, birds, waves, leaves,
 * the spring rain) sit 7-15 dB under it. It starts with the rest of the town's sound (at once where sound may play by itself,
 * otherwise on the first touch, click or key), fades in over 2.5 s, follows the town's sound switch (cozy.town.sound),
 * fades out while the page is hidden and as the page goes (a room, the museum, a game: no doubling with their music),
 * and crossfades over 4 s when the time of day changes (TOWN_MUSIC.scene(season, time), or a "town-time" event with
 * detail { season, time }). Exposes window.TOWN_MUSIC. */
window.TOWN_MUSIC = (function () {
  "use strict";
  const KEY = "cozy.town.sound";
  const E = () => window.ROOM_MUSIC && window.ROOM_MUSIC.engine;

  // ---------- the tunes ----------
  const TUNES = {
    "spring-day": {
      bpm: 112, meter: 3, level: 6.05, echo: [1.4, 0.2], accLo: 50, pattern: "box3",
      inst: { lead: "piano", alt: "flute", acc: "harp", bass: "bass", pad: "strings" }, mix: { acc: 0.45, bass: 0.6, pad: 0.7 },
      sections: {
        A: { chords: "D Bm G A D F#m G,A D",
          tune: "F#5:1 A5:0.5 B5:0.5 A5:1 | F#5:1 E5:0.5 F#5:0.5 D5:1 | E5:1 G5:1 B5:1 | A5:1 r:0.5 A5:0.5 B5:0.5 C#6:0.5 | F#5:1 A5:0.5 B5:0.5 D6:1 | C#6:1.5 B5:0.5 A5:1 | B5:1 A5:0.5 G5:0.5 E5:1 | D5:1 r:0.5 A4:0.5 D5:0.5 E5:0.5" },
        A2: { chords: "D Bm G A Bm F#m G,Gm D",
          tune: "F#5:1 A5:0.5 B5:0.5 A5:1 | F#5:1 E5:0.5 F#5:0.5 D5:1 | E5:1 G5:1 B5:1 | A5:1 r:0.5 A5:0.5 B5:0.5 C#6:0.5 | D6:1.5 C#6:0.5 B5:1 | A5:1 F#5:1 C#6:1 | B5:1 D6:1 Bb5:1 | A5:3" },
        B: { chords: "G A F#m Bm Em7 A7 D A7",
          tune: "G5:1.5 B5:0.5 D6:1 | C#6:1 B5:0.5 C#6:0.5 A5:1 | A5:1 C#6:0.5 A5:0.5 F#5:1 | B5:1 F#5:0.5 D5:0.5 B4:1 | G5:1 B5:0.5 A5:0.5 G5:1 | E5:1 G5:1 C#6:1 | D6:1.5 A5:0.5 F#5:1 | E5:1 C#5:0.5 E5:0.5 A5:1" },
      },
      form: [{ s: "A" }, { s: "A2", birds: true }, { s: "B", pad: true, birds: true }, { s: "A", lead: "alt" }, { s: "B", birds: true, bass: false }, { s: "A2", pad: true }],
    },
    "spring-night": {
      bpm: 82, meter: 3, level: 3.68, echo: [1.8, 0.24], accLo: 50, pattern: "harp3",
      inst: { lead: "harp", alt: "felt", acc: "felt", bass: "felt", pad: "strings" }, mix: { acc: 0.36, bass: 0.5, pad: 0.7 },
      sections: {
        A: { chords: "D G Bm A D G G,Gm D",
          tune: "F#5:1 A5:2 | B5:3 | F#5:2 D5:1 | E5:3 | F#5:1 A5:2 | D6:2 B5:1 | B5:2 Bb5:1 | A5:3" },
        B: { chords: "Bm F#m G D Em A G A",
          tune: "D5:2 F#5:1 | C#5:3 | B4:1 D5:2 | A4:3 | G4:1 B4:1 E5:1 | C#5:3 | B4:2 D5:1 | E5:2 r:1" },
      },
      form: [{ s: "A" }, { s: "B", pad: true }, { s: "A", pad: true, lead: "alt", oct: -1 }, { s: "B", bass: false }],
    },
    "summer-day": {
      bpm: 116, meter: 4, swing: 0.6, level: 9.84, echo: [1.3, 0.16], accLo: 43, pattern: "pick4",
      inst: { lead: "guitar", alt: "flute", acc: "uke", bass: "bass", pad: "strings" }, mix: { acc: 0.4, bass: 0.5, pad: 0.7, perc: 0.7 },
      sections: {
        A: { chords: "G Em C D G Bm C,Cm G",
          tune: "B4:1 D5:0.5 E5:0.5 D5:1 B4:0.5 D5:0.5 | r:0.5 E5:0.5 G5:1 B4:2 | C5:1 E5:1 G5:1.5 E5:0.5 | F#5:1.5 E5:0.5 D5:1 A4:1 | B4:1 D5:0.5 E5:0.5 G5:2 | F#5:1.5 D5:0.5 B4:2 | E5:1 C5:1 Eb5:1 D5:1 | B4:1 G4:0.5 A4:0.5 B4:0.5 D5:0.5 r:1" },
        A2: { chords: "G Em C D Em Am7 D7 G",
          tune: "B4:1 D5:0.5 E5:0.5 D5:1 B4:0.5 D5:0.5 | r:0.5 E5:0.5 G5:1 B4:2 | C5:1 E5:1 G5:1.5 E5:0.5 | F#5:1.5 E5:0.5 D5:1 A4:1 | G5:1 B5:0.5 A5:0.5 G5:2 | E5:1 C5:1 E5:1 G5:1 | F#5:1.5 E5:0.5 D5:1 C5:1 | B4:1 D5:0.5 B4:0.5 G4:2" },
        B: { chords: "C D Bm Em Am7 D G D7",
          tune: "E5:0.5 G5:0.5 C6:1 B5:1 G5:1 | A5:2 F#5:1 D5:1 | D5:0.5 F#5:0.5 B5:1 A5:1 F#5:1 | G5:1.5 F#5:0.5 E5:1 B4:1 | E5:1 G5:1 A5:1 C6:1 | B5:1.5 A5:0.5 F#5:2 | G5:1 D5:1 B4:1 D5:1 | C5:1 A4:0.5 F#4:0.5 A4:1 r:1" },
      },
      form: [{ s: "A", shaker: true }, { s: "A2", shaker: true }, { s: "B", shaker: true }, { s: "A", lead: "alt" }, { s: "B", pad: true, shaker: true }, { s: "A2", shaker: true }],
    },
    "summer-night": {
      bpm: 80, meter: 4, level: 6.05, echo: [1.8, 0.24], accLo: 43, pattern: "arp4",
      inst: { lead: "felt", alt: "harp", acc: "guitar", bass: "bass", pad: "strings" }, mix: { acc: 0.34, bass: 0.5, pad: 0.7 },
      sections: {
        A: { chords: "G Cmaj7 Em D G C C,Cm G",
          tune: "B4:1 D5:3 | E5:4 | B4:2 G4:2 | A4:4 | B4:1 D5:1 G5:2 | E5:3 r:1 | E5:2 Eb5:2 | D5:4" },
        B: { chords: "Em Am D G C Am D D7",
          tune: "G5:2 E5:2 | C5:4 | D5:2 F#5:2 | B4:4 | C5:1 E5:1 G5:2 | A4:4 | F#4:2 A4:2 | D5:3 r:1" },
      },
      form: [{ s: "A" }, { s: "B", pad: true }, { s: "A", pad: true, lead: "alt" }, { s: "B", bass: false }],
    },
    "autumn-day": {
      bpm: 84, meter: 3, level: 8.28, echo: [1.6, 0.22], accLo: 45, pattern: "harp3",
      inst: { lead: "piano", alt: "flute", acc: "guitar", bass: "bass", pad: "strings" }, mix: { acc: 0.45, bass: 0.55, pad: 0.75 },
      sections: {
        A: { chords: "Am F C G Am Dm7 F,Fm C",
          tune: "E5:1 G5:0.5 A5:0.5 G5:1 | F5:1.5 E5:0.5 C5:1 | E5:1 G5:1 C6:1 | B5:2 D5:1 | E5:1 G5:0.5 A5:0.5 C6:1 | A5:1.5 F5:0.5 D5:1 | C5:1 F5:1 Ab5:1 | G5:3" },
        A2: { chords: "Am F C G F E7 Am Am",
          tune: "E5:1 G5:0.5 A5:0.5 G5:1 | F5:1.5 E5:0.5 C5:1 | E5:1 G5:1 C6:1 | B5:2 D5:1 | A5:1 C6:1 A5:1 | G#5:2 B5:1 | A5:1.5 E5:0.5 C5:1 | A4:3" },
        B: { chords: "Dm G C Am Dm G E7 E7",
          tune: "F5:1 A5:1 D6:1 | D6:1.5 B5:0.5 G5:1 | E5:2 G5:1 | A5:2 C6:1 | F5:1 A5:0.5 F5:0.5 D5:1 | B4:1 D5:1 G5:1 | G#5:1.5 E5:0.5 D5:1 | B4:2 r:1" },
      },
      form: [{ s: "A" }, { s: "A2" }, { s: "B", pad: true }, { s: "A", lead: "alt" }, { s: "B", pad: true, bass: false }, { s: "A2" }],
    },
    "autumn-night": {
      bpm: 60, meter: 3, level: 5.2, echo: [1.9, 0.26], accLo: 45, pattern: "lull3",
      inst: { lead: "piano", alt: "harp", acc: "harp", bass: "bass", pad: "strings" }, mix: { acc: 0.36, bass: 0.5, pad: 0.7 },
      sections: {
        A: { chords: "Am Fmaj7 C G Am F F,Fm C",
          tune: "E5:1 G5:2 | A5:3 | G5:2 E5:1 | D5:3 | C5:1 E5:2 | A5:2 F5:1 | F5:2 Ab5:1 | G5:3" },
        B: { chords: "Dm Am F C Dm Am E7 E7",
          tune: "F5:2 D5:1 | E5:3 | C5:1 F5:2 | E5:3 | D5:1 F5:1 A5:1 | C5:3 | B4:2 D5:1 | E5:3" },
      },
      form: [{ s: "A" }, { s: "B", pad: true }, { s: "A", pad: true, lead: "alt" }, { s: "B", bass: false }],
    },
    "winter-day": {
      bpm: 104, meter: 4, level: 6.7, warm: 3000, echo: [1.5, 0.2], accLo: 41, pattern: "pizz4",
      inst: { lead: "celesta", alt: "piano", acc: "pizz", bass: "bass", pad: "strings" }, mix: { acc: 0.42, bass: 0.5, pad: 0.65 },
      sections: {
        A: { chords: "F Dm Bb C F Am Bb,Bbm F",
          tune: "A4:1 C5:0.5 D5:0.5 C5:2 | A4:1.5 F4:0.5 D4:1 F4:1 | D5:1 F5:1 Bb4:2 | C5:1 E5:0.5 C5:0.5 G4:1 r:1 | A4:1 C5:0.5 D5:0.5 F5:2 | E5:1.5 C5:0.5 A4:2 | D5:1 Bb4:1 Db5:2 | C5:1 A4:0.5 C5:0.5 F5:1 r:1" },
        A2: { chords: "F Dm Bb C Dm Gm7 C7 F",
          tune: "A4:1 C5:0.5 D5:0.5 C5:2 | A4:1.5 F4:0.5 D4:1 F4:1 | D5:1 F5:1 Bb4:2 | C5:1 E5:0.5 C5:0.5 G4:1 r:1 | F5:1 A5:1 D5:2 | Bb4:1.5 D5:0.5 F5:2 | E5:1 G5:1 Bb4:1 C5:1 | A4:1 C5:0.5 A4:0.5 F4:1 r:1" },
        B: { chords: "Bb C Am Dm Gm7 C F C7",
          tune: "F5:1 D5:1 Bb4:1 D5:1 | E5:2 C5:1 r:1 | C5:1 E5:1 A5:2 | F5:1.5 E5:0.5 D5:1 A4:1 | Bb4:1 D5:1 F5:1 G5:1 | E5:2 C5:2 | A4:1 C5:1 F5:2 | G5:2 E5:1 r:1" },
      },
      form: [{ s: "A" }, { s: "A2", pad: true }, { s: "B" }, { s: "A", lead: "alt" }, { s: "B", pad: true }],
    },
    "winter-night": {
      bpm: 74, meter: 4, level: 5.13, warm: 2600, echo: [1.9, 0.24], accLo: 41, pattern: "arp4",
      inst: { lead: "felt", alt: "celesta", acc: "felt", bass: "bass", pad: "strings" }, mix: { acc: 0.4, bass: 0.5, pad: 0.65 },
      sections: {
        A: { chords: "F Bb Dm C F Bb Bb,Bbm F",
          tune: "A4:1 C5:3 | D5:4 | A4:2 F4:2 | G4:4 | A4:1 C5:1 F5:2 | D5:3 r:1 | D5:2 Db5:2 | C5:4" },
        B: { chords: "Dm Am Bb F Gm Dm C C7",
          tune: "F5:2 D5:2 | E5:4 | D5:1 F5:1 Bb4:2 | A4:4 | Bb4:2 D5:2 | A4:4 | G4:2 C5:2 | E5:3 r:1" },
      },
      form: [{ s: "A" }, { s: "B", pad: true }, { s: "A", pad: true, lead: "alt" }],
    },
  };
  const nameOf = (season, time) => `${season}-${time === "day" ? "day" : "night"}`;   // dusk and dawn play the night tune
  const levelOf = (name) => E().LEVEL * (TUNES[name].level || 1);
  const scores = {};
  const scoreOf = (name) => scores[name] || (scores[name] = E().score(TUNES[name]));

  // ---------- one tune playing on a context: its own fader, so two can crossfade ----------
  function Player(c, name) {
    const T = TUNES[name], S = scoreOf(name), beat = 60 / T.bpm, out = E().chain(c), band = E().Band(c, out, T);
    let idx = 0, base = 0, timer = null;
    function tick() {
      if (c.state === "closed") { clearInterval(timer); timer = null; return; }   // its context was swapped: never tick on
      const until = c.currentTime + 0.4;
      for (;;) {
        if (idx >= S.ev.length) { idx = 0; base += S.len * beat; }
        const e = S.ev[idx], at = base + e.t * beat;
        if (at > until) break;
        if (at > c.currentTime - 0.05) band.note(e, Math.max(at, c.currentTime), beat);
        idx++;
      }
    }
    const fade = (to, secs) => { const g = out.gain, t = c.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.linearRampToValueAtTime(to, t + secs); };
    return {
      name,
      start(secs) { base = c.currentTime + 0.05; idx = 0; out.gain.setValueAtTime(0.0001, c.currentTime); fade(levelOf(name), secs); timer = setInterval(tick, 90); tick(); },
      stop(secs) {
        clearInterval(timer); timer = null; try { fade(0.0001, secs); } catch (e) { /* its context is closed */ }
        setTimeout(() => { try { band.close(); out.disconnect(); } catch (e) { /* gone */ } }, secs * 1000 + 600);
      },
    };
  }

  // ---------- live ----------
  const AC = window.AudioContext || window.webkitAudioContext;
  const soundOn = () => { try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; } };
  const S0 = (window.TOWN_SEASON && window.TOWN_SEASON.state) || { season: "spring", time: "day" };
  let want = nameOf(S0.season, S0.time), ctx = null, cur = null, blipped = null, stale = false;
  const allowed = () => !!E() && !!TUNES[want] && soundOn() && !document.hidden;
  function ensure() {
    if (!AC) return null;
    if (!ctx || ctx.state === "closed") {
      try { ctx = new AC(); } catch (e) { ctx = null; return null; }
      ctx.__born = performance.now(); cur = null;
      const c = ctx; c.onstatechange = () => { if (c === ctx && c.state === "running") play(); };
    }
    if (ctx.state !== "running") { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* the next tap tries again */ } }
    return ctx;
  }
  // force: inside a real tap, so a context still "suspended" is about to run (the fade waits with the audio clock)
  function play(force, secs) {
    if (!allowed() || !ctx) return;
    if (ctx.state !== "running" && !(force && ctx.state === "suspended")) return;
    if (cur && cur.name === want) return;
    if (cur) cur.stop(secs || 4);   // a new time of day: crossfade
    cur = Player(ctx, want); cur.start(secs || 2.5);
  }
  function rest(secs) { if (cur) { cur.stop(secs || 0.6); cur = null; } }
  // swap the context: its tune is stopped first (2026-12-30: it used to be only forgotten, so each return from a game
  // left one more tune scheduling every 90 ms forever, and on an iPhone, where close() can hang, still playing)
  function drop() { rest(0.05); if (ctx) { try { ctx.onstatechange = null; ctx.close().catch(() => {}); } catch (x) { /* ignore */ } ctx = null; } }
  // a context "running" with its clock stopped is silent: between two taps half a second or more apart, its clock
  // should have moved on with the wall clock (the games' house kit marks this as __houseStuck; the arcade has no kit)
  function frozen(c) {
    const now = performance.now(), s = c.__seen; c.__seen = [now, c.currentTime, c.state];
    return !!s && s[2] === "running" && c.state === "running" && now - s[0] > 500 && c.currentTime - s[1] < (now - s[0]) / 4000;
  }
  // (2026-12-27: not only after the page was away; a context still not running, or running with its clock stopped,
  // a second or more after it was made is swapped too, on a real tap, not a press)
  function wake(e) {
    if (!allowed()) return;
    if (ctx && !(e && e.type === "pointerdown") && (frozen(ctx) || stale || (ctx.state !== "running" && ctx.__tapped)) && performance.now() - (ctx.__born || 0) > 1000) drop();
    stale = false;
    const c = ensure(); if (!c) return;
    if (e && e.isTrusted && e.type !== "pointerdown") c.__tapped = true;   // a later tap may swap it if it still isn't running
    if (blipped !== c) { try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); blipped = c; } catch (e) { /* no matter */ } }
    play(true);
  }
  ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wake, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => { if (document.hidden) { stale = true; rest(0.6); } else play(); });
  // back from a game by the Back button (the browser's page cache): a fresh context at once, and the tune with it
  // wherever the browser lets sound start by itself; otherwise the first tap starts it (2026-12-27)
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    drop();
    stale = false;
    if (allowed()) { ensure(); play(); }
  });
  addEventListener("pagehide", () => rest(0.3));   // off to a room, the museum or a game: their own music takes over
  // the town's sound switch (town-sound.js handles the tap first; this looks just after)
  document.addEventListener("click", (e) => {
    if (!e.target.closest || !e.target.closest("#snd-btn")) return;
    setTimeout(() => { if (soundOn()) wake(); else rest(0.5); }, 0);
  });
  addEventListener("storage", (e) => { if (e.key === KEY) { if (soundOn()) play(); else rest(0.5); } });
  // a new time of day (or season): crossfade to its tune
  function scene(season, time) {
    const n = nameOf(season, time); if (!TUNES[n]) return;
    want = n; play(false, 4);
  }
  addEventListener("town-time", (e) => { const d = e.detail || {}; scene(d.season || S0.season, d.time || "day"); });
  // straight away, as the town opens (also coming back from a game): the context is made and asked to run at once.
  // Where sound may play by itself (the App Store app, or a browser that lets this site play after a tap on an
  // earlier page) the tune starts then (onstatechange); anywhere else the context waits and the first tap starts it.
  // (2026-12-27: this used to wait for the first tap everywhere but the app)
  if (allowed()) { ensure(); play(); }

  return {
    TUNES, scene, playing: () => (cur ? cur.name : ""), level: levelOf,
    check: () => Object.keys(TUNES).reduce((o, k) => { const errs = E().check(TUNES[k]); if (errs.length) o[k] = errs; return o; }, {}),
    seconds: (name) => scoreOf(name).len * 60 / TUNES[name].bpm,
    // for the samples: `secs` seconds of a tune from its start into an OfflineAudioContext, at its live level
    render(offline, name, secs) {
      const T = TUNES[name], g = E().chain(offline), b = E().Band(offline, g, T), sc = scoreOf(name), bt = 60 / T.bpm;
      g.gain.setValueAtTime(0.0001, 0); g.gain.linearRampToValueAtTime(levelOf(name), 1.5);
      for (let base = 0.05; base < secs; base += sc.len * bt) sc.ev.forEach((e) => { const at = base + e.t * bt; if (at < secs) b.note(e, at, bt); });
      return offline;
    },
  };
})();
