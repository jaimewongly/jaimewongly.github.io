/* Cozy Arcade town: its sounds (Jaime, 2026-12-25: "when you click around the town page, there don't seem to be any
 * sounds at all... at the very least, something when you click on each town building"; and a first-time player, or the
 * App Store reviewer, must never find the town dead silent).
 *
 * Made live by the browser's synthesizer like every game's sounds: no audio files. The voice is the house Sound Lab
 * voice the games use (tones, filtered noise, bells and a small soft room), through the house output chain (one master
 * volume, a gentle compressor, a safety limiter; the style guide's "Sound and volume").
 *
 *  - Each place has its own little sound when tapped: a soft door ting, then a themed touch (the castle a tiny fanfare,
 *    the observatory a twinkle, the windmill a creak and a whoosh, the bakery its shop bell...). All under 0.6 s.
 *  - Soft UI sounds: a sheet opening and closing, a game tapped, hearts, Edit town swaps and tabs, the notice board
 *    and its pages, the bar buttons; any other button that made no sound gets the house Soft Tick.
 *  - The very first tap anywhere sounds: if it hit nothing that has a sound, a small kalimba hello plays.
 *  - A very quiet outdoor ambience (a soft breeze and the odd songbird, made up as it goes, so it never loops or
 *    seams), with a quick fade in (0.3 s), resting while the page is hidden. It starts as the town opens wherever
 *    sound may play by itself (the App Store app), and otherwise on the first touch, click or key anywhere.
 *  - Spring rain (Jaime, 2026-12-27: "is a rain sound in the main map view on the way soon?"): while the town shows
 *    rain (TOWN_SEASON.state.rain), the rooms' soft rain (rain-sound.js) plays with the ambience,
 *    soft under the town's music (RAIN below) and a little softer at night; it fades in over 1.8 s and out over 1.2 s, and rests with the ambience.
 *  - Each season's own accents (season-sound.js, Jaime 2026-12-27): far-off sleigh bells in winter,
 *    rustling leaves and a wooden wind chime in autumn, waves by day and a frog by night in summer, a brighter
 *    songbird on a dry spring day. About the rain's level or a little over (well under any music), a little softer at
 *    night, with the rain's fades and rests. The bed's birds sing only by day, and never in winter; and in winter the
 *    bed has no breeze either, day or night (Jaime: the windy, sea-like wash drowned the sleigh bells).
 *
 * A tapped game link opens at once: its sound starts on the tap and the page simply goes.
 * The switch: the drawn speaker in the town's header, saved as localStorage "cozy.town.sound" ("0" = off; on by
 * default). Buzzes keep their own switch in the app and are not touched here. */
(function () {
  "use strict";
  const KEY = "cozy.town.sound";
  const isOn = () => { try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; } };
  let on = isOn();

  // ---------- the house chain ----------
  // VOLUME is the master; LEVEL below sets each sound against it. Measured (the loudest 100 ms, ear-weighted, the
  // style guide's way): the place sounds about -32 (the "sound heard most"), the little UI sounds -34 to -37 under
  // them, the ambience about -47 at its loudest bird and -56 for the breeze.
  const VOLUME = 0.3;
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  // per audio context: the master, a soft room and a noise buffer (a fresh context after a phone wake-up gets fresh ones)
  const kits = new WeakMap();
  function kit(c, dest) {
    let K = kits.get(c);
    if (!K) {
      const master = c.createGain(); master.gain.value = VOLUME;
      const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 7000;
      master.connect(lp); outChain(c, lp);
      const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
      let s = 7;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; };   // steady, so a render is the same every time
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = rnd() * Math.pow(1 - i / len, 3.2); }
      const verb = c.createConvolver(), soft = c.createBiquadFilter(), room = c.createGain();
      verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 5000;
      room.connect(soft).connect(verb).connect(master);
      const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = rnd();
      K = { master, room, noise: nb };
      kits.set(c, K);
    }
    return K;
  }

  // ---------- the Sound Lab voice (the same toolkit as the games' sound.js) ----------
  const INST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
    kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
    marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
    softBell: [[1, 1, 1.6], [2.0, 0.45, 0.9], [2.99, 0.25, 0.5], [4.16, 0.12, 0.3]],
    musicBox: [[1, 1, 1.1], [3.98, 0.12, 0.25], [6.2, 0.06, 0.09]],
    chime: [[1, 1, 1], [2.76, 0.18, 0.35], [5.4, 0.05, 0.12]],
    triangle: [[1, 1, 0.9], [2.92, 0.35, 0.5], [4.71, 0.18, 0.3], [6.8, 0.08, 0.15]],
    celesta: [[1, 1, 0.55], [2, 0.18, 0.2], [4, 0.06, 0.07]],
    // the clock tower's bell: a warm hum an octave under, the strike, a soft minor-third tierce and the fifth (no bright top)
    tower: [[0.5, 0.32, 2.6], [1, 1, 2.1], [1.19, 0.16, 1.2], [1.5, 0.1, 0.9], [2, 0.3, 1.0], [3, 0.07, 0.45]],
  };
  const N = { G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760, B6: 1975.53, C7: 2093 };
  function env(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  // play a recipe at time t0 on context c, scaled by level, into dest (the master unless given)
  function lab(c, t0, level, fn, dest) {
    const K = kit(c), into = dest || K.master;
    const dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level;
    dry.connect(into); wet.connect(K.room);
    const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const filt = (node, o) => {
      let last = node;
      if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
      if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
      return last;
    };
    let seed = Math.floor(t0 * 1000) % 997 + 1;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed % 10000) / 10000; };
    const v = {
      rnd,
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || "sine";
        osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        if (o.vib) {
          const lfo = c.createOscillator(), lg = c.createGain();
          lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
          lfo.connect(lg).connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + 0.05);
        }
        env(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        filt(osc, o).connect(g); out(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1, K2 = kit(c);
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = K2.noise; src.playbackRate.value = o.rate || 1;
        f.type = o.filter || "bandpass";
        f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1;
        env(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g); out(g, o.wet);
        src.start(t, rnd() * 1.2); src.stop(t + dur + 0.05);
      },
      bell(o) {
        for (const [ratio, amp, decay] of (o.parts || [[1, 1, 1]])) {
          if (o.f * ratio > 16000) continue;
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    fn(v);
  }

  // ---------- the sounds ----------
  // the door: one soft, short ting as the door opens, the same in every place, so the town sounds like one town
  const door = (v, f) => v.bell({ f: f || N.E6, vol: 0.035, parts: INST.chime, len: 0.3, wet: 0.25 });
  // ---------- New Year's Eve fireworks (js/town-nye.js; Jaime 2026-12-31: "they totally should" have sound) ----------
  // up: a soft rising whoosh with a faint whistle inside, as long as the rocket's climb. boom: a warm, round thump
  // (the low sine for big speakers, a low-mid body and soft lowpass rumble that phone speakers carry), then a light
  // scatter of tiny crackles. o.p varies the pitch a little per burst; o.big (the finale's and the last bouquet's)
  // booms deeper and longer and rolls on with two softer echoes. Nothing bright or sharp: never louder than a place.
  const FW = {
    up(v, o) {
      const d = Math.max(0.5, Math.min(1.3, o.dur || 0.9)), p = o.p || 1;
      v.noise({ at: 0, f: 650 * p, to: 2100 * p, glide: d, q: 2.2, dur: d, vol: 0.11, attack: d * 0.45, wet: 0.25 });
      v.tone({ at: 0.05, f: 880 * p, to: 1500 * p, glide: d * 0.9, dur: d * 0.85, vol: 0.012, attack: d * 0.4, vib: [7, 14], lp: 2400 });
    },
    boom(v, o) {
      const p = o.p || 1, big = !!o.big, L = big ? 1.5 : 1;
      v.tone({ at: 0, f: 120 * p, to: 48 * p, glide: 0.35 * L, dur: 0.55 * L, vol: 0.09, attack: 0.005 });
      v.tone({ at: 0, f: 230 * p, to: 95 * p, glide: 0.2, dur: 0.3 * L, vol: 0.12, type: "triangle", attack: 0.004, lp: 800 });
      v.noise({ at: 0, f: 1300 * p, to: 180, glide: 0.5 * L, q: 0.7, dur: 0.75 * L, vol: 0.21, attack: 0.006, filter: "lowpass", wet: 0.55 });
      if (big) [0.22, 0.5].forEach((at, i) => v.noise({ at: at + v.rnd() * 0.08, f: 700 * p, to: 140, glide: 0.6, q: 0.7, dur: 0.8, vol: 0.07 / (i + 1), attack: 0.05, filter: "lowpass", wet: 0.7 }));
      if (o.crackle !== false) {
        const n = (big ? 14 : 9) + Math.floor(v.rnd() * 5);
        for (let i = 0; i < n; i++) v.noise({ at: 0.2 + v.rnd() * (big ? 1.1 : 0.75), f: 2600 + v.rnd() * 2400, q: 1.4, dur: 0.018 + v.rnd() * 0.02, vol: 0.02 + v.rnd() * 0.014, attack: 0.002, wet: 0.35 });
      }
    },
  };
  const SOUNDS = {
    // New Year's Eve (js/town-nye.js, FW above): a burst's warm boom and crackle, and a launch's whoosh
    firework: (v) => FW.boom(v, {}),
    fireworkUp: (v) => FW.up(v, { dur: 0.9 }),
    // the castle: a tiny fanfare, soft and round (muted brass)
    castle: (v) => {
      door(v, N.G6);
      [[N.G4, 0.03, 0.09], [N.C5, 0.13, 0.09], [N.E5, 0.23, 0.09], [N.G5, 0.33, 0.24]].forEach(([f, at, dur]) => {
        v.tone({ at, f, dur, vol: 0.075, type: "triangle", lp: 2400, attack: 0.012, vib: [5.5, f * 0.006], wet: 0.2 });
        v.tone({ at, f, dur, vol: 0.02, type: "sawtooth", lp: 1300, attack: 0.02, wet: 0.2 });
      });
    },
    // the observatory: a twinkle of little stars
    observatory: (v) => {
      [N.E6, N.B6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.07, f, vol: 0.032, parts: INST.chime, len: 0.45, wet: 0.45 }));
      v.noise({ at: 0.04, f: 7500, q: 2.5, dur: 0.32, vol: 0.035, attack: 0.08 });
    },
    // the windmill garden: a soft wooden creak, then the sails' whoosh
    windmill: (v) => {
      door(v, N.D6);
      v.tone({ at: 0.03, f: 190, to: 260, glide: 0.2, dur: 0.22, vol: 0.05, type: "sawtooth", lp: 800, lpq: 3, attack: 0.03, vib: [24, 16] });
      v.noise({ at: 0.18, f: 500, to: 1900, glide: 0.18, q: 0.8, dur: 0.36, vol: 0.12, attack: 0.12 });
    },
    // the book nook: two pages flicked over, and a soft wooden tock as the book settles
    booknook: (v) => {
      door(v, N.C6);
      v.noise({ at: 0.04, f: 3200, to: 1600, q: 0.9, dur: 0.1, vol: 0.13, attack: 0.02 });
      v.noise({ at: 0.15, f: 3600, to: 1800, q: 0.9, dur: 0.09, vol: 0.1, attack: 0.015 });
      v.bell({ at: 0.28, f: N.E5, vol: 0.07, parts: INST.marimba, len: 0.5, wet: 0.15 });
    },
    // the bakery: the shop bell over the door, ding-a-ling
    bakery: (v) => {
      [[N.A6, 0], [N.E6, 0.065], [N.A6, 0.13], [N.E6, 0.195]].forEach(([f, at], i) => v.bell({ at, f, vol: 0.04 * (1 - i * 0.16), parts: INST.triangle, len: 0.4, wet: 0.3 }));
    },
    // the town square: the clock tower, ding-dong
    clock: (v) => {
      v.bell({ f: N.E5, vol: 0.06, parts: INST.softBell, len: 0.32, wet: 0.35 });
      v.bell({ at: 0.2, f: N.C5, vol: 0.065, parts: INST.softBell, len: 0.3, wet: 0.35 });
    },
    // the cozy cottage: knock-knock on the wooden door, and a warm thumb-piano "come in"
    cottage: (v) => {
      [0, 0.1].forEach((at) => v.bell({ at, f: 620, vol: 0.08, parts: INST.marimba, len: 0.4 }));
      v.bell({ at: 0.24, f: N.C5, vol: 0.075, parts: INST.kalimba, len: 0.45, wet: 0.25 });
      v.bell({ at: 0.31, f: N.G5, vol: 0.06, parts: INST.kalimba, len: 0.4, wet: 0.25 });
    },
    // the fairground: a music-box jingle up, and a little triangle ting
    fair: (v) => {
      [N.C6, N.E6, N.G6, N.E6, N.C7].forEach((f, i) => v.bell({ at: i * 0.06, f, vol: 0.05, parts: INST.musicBox, len: 0.35, wet: 0.3 }));
    },
    // the station: a toy train's soft whistle, toot-toot
    station: (v) => {
      door(v, N.E6);
      [[0.04, 0.13], [0.22, 0.24]].forEach(([at, dur]) => {
        [N.E5, N.G5 * 1.0, N.B5].forEach((f) => v.tone({ at, f: f * 0.985, to: f, glide: 0.04, dur, vol: 0.03, type: "triangle", lp: 2200, attack: 0.02, vib: [6, 4], wet: 0.2 }));
        v.noise({ at, f: 2400, q: 1.5, dur, vol: 0.018, attack: 0.02 });
      });
    },
    // the harbour: the ship's bell rung twice, and a little lap of water
    harbour: (v) => {
      v.bell({ f: N.A5, vol: 0.05, parts: INST.softBell, len: 0.3, wet: 0.35 });
      v.bell({ at: 0.16, f: N.A5, vol: 0.04, parts: INST.softBell, len: 0.26, wet: 0.35 });
      v.noise({ at: 0.06, filter: "lowpass", f: 700, to: 260, dur: 0.42, vol: 0.12, attack: 0.1 });
    },
    // the museum: a soft vibraphone chord rolled up, like its gallery band
    museum: (v) => {
      [N.F5, N.A5, N.C6, N.E6].forEach((f, i) => v.bell({ at: i * 0.055, f, vol: 0.04, parts: INST.celesta, len: 0.9, wet: 0.4 }));
    },

    // ---- the little UI sounds ----
    // a place's games come up: a kalimba plink with a tiny lift
    open: (v) => { v.tone({ f: 620, to: 900, glide: 0.06, dur: 0.08, vol: 0.05, attack: 0.006 }); v.bell({ at: 0.03, f: N.A5, vol: 0.06, parts: INST.kalimba, len: 0.3, wet: 0.15 }); },
    // and go away again: the house Pip Down
    close: (v) => v.tone({ f: 980, to: 700, glide: 0.06, dur: 0.08, vol: 0.075, attack: 0.006, wet: 0.1 }),
    // a game picked: the house Glock Dot
    game: (v) => v.bell({ f: N.E6, vol: 0.055, parts: INST.glock, len: 0.25, wet: 0.2 }),
    // the bar buttons, tabs and any other button: the house Soft Tick
    tick: (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.09, type: "triangle", lp: 3200, attack: 0.002 }),
    // a heart on: the house Bright Idea; and off: the house Rewind Pip
    heartOn: (v) => { v.bell({ f: N.E6, vol: 0.045, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.09, f: N.A6, vol: 0.045, parts: INST.glock, wet: 0.3 }); },
    heartOff: (v) => v.tone({ f: 1100, to: 700, glide: 0.08, dur: 0.1, vol: 0.075, attack: 0.008, wet: 0.2 }),
    // Edit town: a building swapped, a soft pop and a sparkle; back to the first town, two steps back
    swap: (v) => { v.tone({ f: 700, to: 1300, glide: 0.04, dur: 0.06, vol: 0.06, attack: 0.003 }); v.bell({ at: 0.05, f: N.G6, vol: 0.03, parts: INST.chime, len: 0.4, wet: 0.4 }); v.bell({ at: 0.1, f: N.C7, vol: 0.025, parts: INST.chime, len: 0.35, wet: 0.4 }); },
    reset: (v) => { v.bell({ f: N.G5, vol: 0.065, parts: INST.marimba, wet: 0.15 }); v.bell({ at: 0.08, f: N.E5, vol: 0.065, parts: INST.marimba, wet: 0.15 }); },
    // the notice board: a rustle of paper and a pin pushed in; a page turned; the board put away (the house Puff)
    board: (v) => { v.noise({ f: 2600, to: 1400, q: 0.8, dur: 0.16, vol: 0.09, attack: 0.03 }); v.bell({ at: 0.12, f: N.G5, vol: 0.06, parts: INST.marimba, len: 0.35 }); },
    page: (v) => v.noise({ f: 3400, to: 1300, q: 0.9, dur: 0.14, vol: 0.12, attack: 0.025 }),
    boardClose: (v) => v.noise({ filter: "lowpass", f: 2400, to: 900, dur: 0.1, vol: 0.15, attack: 0.02 }),
    // letters from friends (js/letters.js): the wax seal lifting (a soft paper slide, a little crack, two music-box
    // notes); the mailbox's door opening (a small tin clink and a wooden knock); a letter filed into it (a swish and
    // the door shutting, then the flag going down with a soft tick)
    letter: (v) => { v.noise({ f: 2800, to: 1700, q: 0.8, dur: 0.16, vol: 0.07, attack: 0.03 }); v.noise({ at: 0.05, f: 900, q: 1.4, dur: 0.035, vol: 0.12, attack: 0.002 }); v.bell({ at: 0.14, f: N.E6, vol: 0.045, parts: INST.musicBox, len: 0.5, wet: 0.3 }); v.bell({ at: 0.27, f: N.B5, vol: 0.04, parts: INST.musicBox, len: 0.6, wet: 0.3 }); },
    mailbox: (v) => { v.bell({ f: 1480, vol: 0.04, parts: [[1, 1, 0.22], [2.63, 0.4, 0.1], [4.2, 0.15, 0.05]], wet: 0.2 }); v.noise({ at: 0.03, filter: "lowpass", f: 600, to: 240, dur: 0.1, vol: 0.13, attack: 0.004 }); v.bell({ at: 0.1, f: N.G5, vol: 0.05, parts: INST.kalimba, len: 0.3, wet: 0.2 }); },
    file: (v) => { v.noise({ f: 1500, to: 3200, q: 0.7, dur: 0.12, vol: 0.06, attack: 0.03 }); v.noise({ at: 0.1, filter: "lowpass", f: 520, to: 200, dur: 0.1, vol: 0.14, attack: 0.004 }); v.bell({ at: 0.1, f: 1320, vol: 0.03, parts: [[1, 1, 0.18], [2.63, 0.4, 0.08]], wet: 0.2 }); v.tone({ at: 0.34, f: 900, to: 620, glide: 0.05, dur: 0.06, vol: 0.05, type: "triangle", lp: 3000 }); },
    // the first tap in town, when it hit nothing else with a sound: a small kalimba hello, up a fifth
    hello: (v) => { v.bell({ f: N.C5, vol: 0.08, parts: INST.kalimba, wet: 0.25 }); v.bell({ at: 0.09, f: N.G5, vol: 0.08, parts: INST.kalimba, wet: 0.25 }); },
    // the sound switched back on: the house Glock Pair
    soundOn: (v) => { v.bell({ f: N.G5, vol: 0.05, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.08, f: N.C6, vol: 0.05, parts: INST.glock, wet: 0.3 }); },
  };
  // ---- the clock tower's chime (Jaime, 2026-12-27: "an hourly clock toll sound in the town") ----
  // The four notes are the first phrase of the Westminster quarters (traditional, public domain), up an octave for a
  // phone's speaker: G#, F#, E, then the low B. On the hour the phrase is followed by one soft bong per hour on a
  // 12-hour clock, 1.6 s apart (Jaime: spaced out like a real town clock), on a lower E bell. A tap on the clock tower plays the phrase alone.
  // plan(bongs): the strike times in seconds from the start, and how long it rings, for the bell's swing and the buzzes
  const CHIME = { notes: [830.61, 739.99, N.E5, 493.88], gap: 0.48, rest: 1.6, every: 1.6, bong: 329.63, tail: 2.8 };
  function chimePlan(bongs) {
    const tune = CHIME.notes.map((_, i) => i * CHIME.gap), b0 = tune[tune.length - 1] + CHIME.rest, hits = [];
    for (let i = 0; i < (bongs || 0); i++) hits.push(+(b0 + i * CHIME.every).toFixed(3));
    const last = hits.length ? hits[hits.length - 1] : tune[tune.length - 1];
    return { tune, bongs: hits, len: +(last + CHIME.tail).toFixed(3) };
  }
  const chimeSound = (bongs) => (v) => {
    const P = chimePlan(bongs);
    CHIME.notes.forEach((f, i) => v.bell({ at: P.tune[i], f, vol: i === 3 ? 0.062 : 0.056, parts: INST.tower, len: i === 3 ? 0.9 : 0.7, wet: 0.4, lp: 3400 }));
    P.bongs.forEach((at) => v.bell({ at, f: CHIME.bong, vol: 0.07, parts: INST.tower, len: 1.7, wet: 0.45, lp: 2600 }));
  };
  // how loud each sound plays into the master (set by measuring, see VOLUME)
  const LEVEL = {
    firework: 0.62, fireworkUp: 0.5,
    castle: 0.66, observatory: 0.574, windmill: 0.969, booknook: 0.702, bakery: 0.669, clock: 0.468, cottage: 0.457, fair: 0.412, station: 0.959, harbour: 0.686, museum: 0.526,
    open: 0.65, close: 1.12, game: 0.775, tick: 1.49, heartOn: 0.362, heartOff: 0.94, swap: 0.579, reset: 0.37, board: 0.675, page: 0.842, boardClose: 1.22, hello: 0.35, soundOn: 0.354, letter: 0.7, mailbox: 0.75, file: 0.8,
  };
  // the chime: the place sounds' loudness or a touch under (its loudest 100 ms level with the Town Square's ding-dong)
  const CHIME_LEVEL = 0.32;

  // ---------- the ambience: a soft breeze and the odd songbird ----------
  // Made up as it goes, so nothing ever loops or seams: the breeze is filtered noise that swells and settles on two
  // slow, unrelated waves; a songbird sings a short phrase every few seconds, never the same twice in a row.
  // the ambience's level into the master: soft, under the town's music (Jaime, 2026-12-27: with the music in, "the
  // waves and wind and the birds are way too loud"; 7 dB under the 0.355 it had before the music)
  const AMB = 0.16;
  function Ambience(c, dest, rnd, still) {   // still: no breeze (winter), just the bus for the birds
    const K = kit(c), bus = c.createGain(); bus.gain.value = 0; bus.connect(dest || K.master);
    // the breeze
    const src = c.createBufferSource(); src.buffer = K.noise; src.loop = true;
    const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 420; bp.Q.value = 0.6;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1100;
    const air = c.createGain(); air.gain.value = still ? 0 : 0.028;
    const w1 = c.createOscillator(), w1g = c.createGain(); w1.frequency.value = 0.071; w1g.gain.value = still ? 0 : 0.014;
    const w2 = c.createOscillator(), w2g = c.createGain(); w2.frequency.value = 0.043; w2g.gain.value = 160;
    w1.connect(w1g).connect(air.gain); w2.connect(w2g).connect(bp.frequency);
    if (!still) src.connect(bp).connect(lp).connect(air).connect(bus);
    const t = c.currentTime; src.start(t); w1.start(t); w2.start(t);
    // a songbird, somewhere to one side
    const pan = (v) => { if (!c.createStereoPanner) return bus; const p = c.createStereoPanner(); p.pan.value = v; p.connect(bus); return p; };
    const SONGS = [
      // tweet-tweet: two quick rising chirps
      (v, f) => { [0, 0.16].forEach((at) => v.tone({ at, f, to: f * 1.35, glide: 0.05, dur: 0.07, vol: 0.03, attack: 0.008 })); },
      // a little trill
      (v, f) => { for (let i = 0; i < 6; i++) v.tone({ at: i * 0.05, f: f * (1 + (i % 2) * 0.12), to: f * 1.2, glide: 0.025, dur: 0.035, vol: 0.022, attack: 0.005 }); },
      // a sweet whistle, down then up
      (v, f) => { v.tone({ f: f * 1.1, to: f * 0.8, glide: 0.16, dur: 0.2, vol: 0.022, attack: 0.03, vib: [30, f * 0.01] }); v.tone({ at: 0.26, f: f * 0.85, to: f * 1.15, glide: 0.12, dur: 0.15, vol: 0.02, attack: 0.02 }); },
      // three falling chips
      (v, f) => { [0, 0.11, 0.22].forEach((at, i) => v.tone({ at, f: f * (1.2 - i * 0.08), to: f * (0.95 - i * 0.08), glide: 0.04, dur: 0.05, vol: 0.026 - i * 0.004, attack: 0.006 })); },
    ];
    let last = -1;
    function bird(at) {
      let k = Math.floor(rnd() * SONGS.length); if (k === last) k = (k + 1) % SONGS.length; last = k;
      const f = 2600 + rnd() * 1300, out = pan(rnd() * 1.4 - 0.7), lp2 = c.createBiquadFilter();
      lp2.type = "lowpass"; lp2.frequency.value = 6500; lp2.connect(out);
      lab(c, at, 1, (v) => { SONGS[k](v, f); if (rnd() < 0.45) SONGS[k](Object.assign({}, v, { tone: (o) => v.tone({ ...o, at: (o.at || 0) + 0.5 }) }), f * 0.97); }, lp2);
    }
    return {
      bus, bird,
      fade(to, secs) { const n = c.currentTime; bus.gain.cancelScheduledValues(n); bus.gain.setValueAtTime(bus.gain.value, n); bus.gain.linearRampToValueAtTime(to, n + secs); },
      stop() { try { src.stop(); w1.stop(); w2.stop(); bus.disconnect(); } catch (e) { /* done */ } },
    };
  }

  // ---------- live playback ----------
  // The ambience tries to start the moment the town opens: where sound may play by itself (the App Store app) it is
  // there at once. Elsewhere the browser holds the audio until the first touch, click or key anywhere, and inside that
  // tap it is set going straight away, even while the phone is still waking its speaker (the audio clock is stopped
  // until then, so the fade waits with it and sounds the moment audio runs; the museum's music does the same).
  let ctx = null, amb = null, ambTimer = 0, played = 0, blipped = null;
  const AC = window.AudioContext || window.webkitAudioContext;
  const FADE = 0.3;
  function ensure() {
    if (!on || !AC) return null;
    if (!ctx || ctx.state === "closed") {
      try { ctx = new AC(); } catch (e) { ctx = null; return null; }
      ctx.__born = performance.now(); amb = null; clearTimeout(ambTimer); ambTimer = 0;
      const c = ctx; c.onstatechange = () => { if (c === ctx && c.state === "running") startAmbience(); };
    }
    if (ctx.state !== "running") { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* the next tap tries again */ } }
    return ctx;
  }
  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent. Audio may only
  // (re)start inside a real tap or key press, so once the page has been hidden or reshown, the next real tap builds a
  // fresh context (the games' sound.js does the same). Older iPhones also want a sound begun inside the tap itself,
  // so a silent one is, once per context.
  let stale = false, touched = false;
  // swap the context: its breeze, rain and season beds are stopped first, not only forgotten (2026-12-30)
  function dropCtx() {
    if (amb) { try { amb.stop(); } catch (e) { /* gone */ } }
    rainStop(); seasonStop();
    if (ctx) { try { ctx.onstatechange = null; ctx.close().catch(() => {}); } catch (x) { /* ignore */ } }
    ctx = null; amb = null; clearTimeout(ambTimer); ambTimer = 0;
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) { stale = true; restAmbience(); } else startAmbience(); });
  // back from a game by the Back button (the browser's page cache): a fresh context at once, and the ambience with it
  // wherever the browser lets sound start by itself; otherwise the first tap starts it (2026-12-27)
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    if (ctx) dropCtx();
    stale = false;
    if (on) { ensure(); startAmbience(); }
  });
  addEventListener("pagehide", () => { rainStop(); seasonStop(); });
  // a context "running" with its clock stopped is silent: between two taps half a second or more apart, its clock
  // should have moved on with the wall clock (the games' house kit marks this as __houseStuck; the arcade has no kit)
  function frozen(c) {
    const now = performance.now(), s = c.__seen; c.__seen = [now, c.currentTime, c.state];
    return !!s && s[2] === "running" && c.state === "running" && now - s[0] > 500 && c.currentTime - s[1] < (now - s[0]) / 4000;
  }
  // (2026-12-27: not only after the page was away; a context still not running, or running with its clock stopped,
  // a second or more after it was made is swapped too, on a real tap, not a press)
  function wake(e) {
    if (e && e.isTrusted) touched = true;   // (the fireworks' own sounds wait for this: js/town-nye.js)
    if (!on) return;
    if (ctx && !(e && e.type === "pointerdown") && (frozen(ctx) || stale || (ctx.state !== "running" && ctx.__tapped)) && performance.now() - (ctx.__born || 0) > 1000) dropCtx();
    stale = false;
    const c = ensure(); if (!c) return;
    if (e && e.isTrusted && e.type !== "pointerdown") c.__tapped = true;   // a later tap may swap it if it still isn't running
    if (blipped !== c) { try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); blipped = c; } catch (e) { /* no matter */ } }
    startAmbience(true);
  }
  // (a touch only counts as a real tap for audio when the finger lifts, so the lift and the click wake it too)
  ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wake, { capture: true, passive: true }));

  function play(kind) {
    if (!on || !SOUNDS[kind]) return;
    const c = ensure(); if (!c) return;
    played++;
    try { lab(c, c.currentTime + 0.005, LEVEL[kind] || 1, SOUNDS[kind]); } catch (e) { /* sound is a nice-to-have */ }
  }

  // New Year's Eve fireworks (js/town-nye.js). part "up" (a launch; o.dur its climb) or "boom" (a burst; o.big).
  // o.tap: inside a real tap on the sky, so the context may still be waking. Without it (the town's own fireworks)
  // it sounds only after a first real tap or key anywhere, with audio already running, and never queued to sound late; those are
  // a little softer (farther off). At most FW_MAX at once (a tapped one may go two over): a busy finale drops the extras (and their crackle first).
  const FW_LEVEL = 0.62, FW_MAX = 5;
  let fwEnds = [];
  function firework(part, o) {
    o = o || {};
    if (o.tap && part === "up") played++;   // the tap's own sound (the hello/tick rule below)
    if (!on || !AC || !FW[part] || document.hidden) return false;
    let c;
    if (o.tap) c = ensure();
    else { c = ctx; if (!touched || !c || c.state !== "running" || stale) return false; }
    if (!c) return false;
    const now = performance.now();
    fwEnds = fwEnds.filter((t) => t > now);
    if (fwEnds.length >= FW_MAX + (o.tap ? 2 : 0)) return false;   // a tapped one nearly always sounds
    const busy = fwEnds.length >= 3;
    const op = Object.assign({ p: 0.88 + Math.random() * 0.26 }, o, busy ? { crackle: false } : null);
    fwEnds.push(now + (part === "up" ? (op.dur || 0.9) : op.big ? 1.6 : 1.0) * 1000);
    const lvl = FW_LEVEL * (o.tap ? 1 : o.big ? 0.85 : 0.6) * (part === "up" ? 0.8 : 1);
    try { lab(c, c.currentTime + 0.005, lvl, (v) => FW[part](v, op)); } catch (e) { return false; }
    return true;
  }

  // the clock tower's chime: bongs 0 for a tap (the phrase alone), 1-12 on the hour. tap: inside a real tap, so the
  // context may still be waking; on the hour it plays only if audio is already running (never queued to sound late).
  // Returns the plan when it sounds, else null. Counts as a sound either way, so the tap gets no extra tick.
  let ringing = 0;
  function chime(bongs, tap) {
    played++;
    if (!on || !AC) return null;
    if (performance.now() < ringing) return null;   // already ringing: let it finish
    let c;
    if (tap) c = ensure();
    else { c = ctx; if (!c || c.state !== "running" || stale || frozen(c)) return null; }
    if (!c) return null;
    const P = chimePlan(bongs);
    try { lab(c, c.currentTime + 0.005, CHIME_LEVEL, chimeSound(bongs)); } catch (e) { return null; }
    ringing = performance.now() + (P.len - CHIME.tail + 0.6) * 1000;
    return P;
  }

  // force: inside a real tap, so a context still "suspended" is about to run
  function startAmbience(force) {
    if (!on || document.hidden || !ctx) return;
    if (ctx.state !== "running" && !(force && ctx.state === "suspended")) return;
    if (!amb) { let s = (Date.now() % 9973) + 1; amb = Ambience(ctx, null, () => { s = (s * 16807) % 2147483647; return (s % 10000) / 10000; }, breezeless()); amb.on = false; }
    if (!amb.on) { amb.on = true; amb.fade(AMB, FADE); }
    rainStart(); seasonStart();
    if (!ambTimer) {
      const sing = () => { if (amb && ctx && ctx.state === "running" && !document.hidden && birdsSing()) amb.bird(ctx.currentTime + 0.05); };
      const next = () => { ambTimer = setTimeout(() => { sing(); next(); }, 3500 + Math.random() * 6500); };
      ambTimer = setTimeout(() => { sing(); next(); }, 1400);
    }
  }
  // no birdsong from dusk to dawn, nor in winter (Jaime, 2026-12-27)
  // and no breeze in winter, day or night: the sleigh bells (and any music) are enough (Jaime, 2026-12-27)
  const breezeless = () => { try { const S = window.TOWN_SEASON && window.TOWN_SEASON.state; return !!S && S.season === "winter"; } catch (e) { return false; } };
  const birdsSing = () => { try { const S = window.TOWN_SEASON && window.TOWN_SEASON.state; return !S || (S.time === "day" && S.season !== "winter"); } catch (e) { return true; } };
  function restAmbience() {
    clearTimeout(ambTimer); ambTimer = 0;
    if (amb && ctx) { amb.on = false; amb.fade(0, 0.3); }
    rainStop(); seasonStop();
  }

  // ---------- spring rain: the rooms' soft rain (rain-sound.js), while the town shows it ----------
  let rain = null;
  const RAIN = 0.7;   // the town's rain against the rooms' level: under the town's music, soft like the other beds (it was 1.4 before the music)
  const raining = () => { try { return !!(window.COZY_RAIN && window.TOWN_SEASON && window.TOWN_SEASON.state.rain); } catch (e) { return false; } };
  function rainStart() {
    if (!raining() || !ctx) return;
    if (rain && rain.c === ctx) return;
    rainStop();
    const c = ctx, t = c.currentTime, out = c.createGain();
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.15;
    const night = !!window.TOWN_SEASON.state.night;   // the night rain a little softer
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(window.COZY_RAIN.LEVEL * RAIN * (night ? 0.7 : 1), t + 1.8);
    out.connect(lim).connect(c.destination);
    try {
      const v = window.COZY_RAIN.voice(c, out);
      rain = { c, out, lim, v, timer: setInterval(() => { if (c.state === "closed") rainStop(); else if (c.state === "running") v.plan(c.currentTime + 0.6); }, 200) };
      v.plan(t + 0.6);
    } catch (e) { try { out.disconnect(); lim.disconnect(); } catch (x) { /* gone */ } rain = null; }
  }
  function rainStop() {
    const r = rain; if (!r) return;
    rain = null; clearInterval(r.timer);
    try {
      const t = r.c.currentTime; r.out.gain.cancelScheduledValues(t); r.out.gain.setValueAtTime(Math.max(0.0001, r.out.gain.value), t); r.out.gain.linearRampToValueAtTime(0.0001, t + 1.2);
      r.v.stop(t + 1.3);
    } catch (e) { /* the context is gone */ }
    setTimeout(() => { try { r.out.disconnect(); r.lim.disconnect(); } catch (e) { /* gone */ } }, 1600);
  }
  // ---------- the season's own accents (season-sound.js), the same way as the rain ----------
  let sea = null;
  function seasonStart() {
    const S = window.TOWN_SEASON && window.TOWN_SEASON.state;
    if (!S || !window.COZY_SEASON_SOUND || !ctx) return;
    if (sea && sea.c === ctx) return;
    seasonStop();
    const c = ctx, t = c.currentTime, out = c.createGain();
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.15;
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(window.COZY_SEASON_SOUND.LEVEL * (S.night ? 0.7 : 1), t + 1.8);
    out.connect(lim).connect(c.destination);
    try {
      const v = window.COZY_SEASON_SOUND.voice(c, out, { season: S.season, night: S.night, rain: S.rain });
      if (!v) { out.disconnect(); lim.disconnect(); return; }
      sea = { c, out, lim, v, timer: setInterval(() => { if (c.state === "closed") seasonStop(); else if (c.state === "running") v.plan(c.currentTime + 0.6); }, 200) };
      v.plan(t + 0.6);
    } catch (e) { try { out.disconnect(); lim.disconnect(); } catch (x) { /* gone */ } sea = null; }
  }
  function seasonStop() {
    const r = sea; if (!r) return;
    sea = null; clearInterval(r.timer);
    try {
      const t = r.c.currentTime; r.out.gain.cancelScheduledValues(t); r.out.gain.setValueAtTime(Math.max(0.0001, r.out.gain.value), t); r.out.gain.linearRampToValueAtTime(0.0001, t + 1.2);
      r.v.stop(t + 1.3);
    } catch (e) { /* the context is gone */ }
    setTimeout(() => { try { r.out.disconnect(); r.lim.disconnect(); } catch (e) { /* gone */ } }, 1600);
  }
  // straight away, as the town opens (also coming back from a game): the context is made and asked to run at once.
  // Where sound may play by itself (the App Store app, or a browser that lets this site play after a tap on an
  // earlier page) the ambience starts then (onstatechange); anywhere else the context waits and the first tap starts
  // it. (2026-12-27: this used to wait for the first tap everywhere but the app; a browser that holds the audio may
  // note it in the console, which is harmless)
  if (on) { ensure(); startAmbience(); }

  // The first tap anywhere sounds: if it set off nothing with a sound of its own, the hello plays. After that, any
  // button or link that made no sound gets the Soft Tick (the house kit's rule), and a tap on the open town is quiet.
  // This looks just after the town's own handlers have run (a zero timer set as the click starts fires once every
  // listener is done, even one that stopped the click), so it knows whether they played.
  let firstDone = false;
  document.addEventListener("click", (e) => {
    const before = played;
    setTimeout(() => {
      if (played !== before) { firstDone = true; return; }
      if (!firstDone) { firstDone = true; play("hello"); return; }
      const t = e.target && e.target.closest ? e.target : e.target && e.target.parentElement;
      const btn = t && t.closest("button, a[href], [role=button]");
      if (btn) play("tick");
    }, 0);
  }, true);

  // ---------- the switch ----------
  const ICON = {
    on: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.2h3.4L12 5.4v13.2l-4.6-3.8H4Z" fill="#ffe08a" stroke="#7a4e32" stroke-width="1.9" stroke-linejoin="round"/><path d="M15.2 9.2c1.2 1.6 1.2 4 0 5.6M17.8 6.8c2.4 2.8 2.4 7.6 0 10.4" fill="none" stroke="#7a4e32" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    off: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.2h3.4L12 5.4v13.2l-4.6-3.8H4Z" fill="#fffdf8" stroke="#7a4e32" stroke-width="1.9" stroke-linejoin="round"/><path d="M15.4 9.4l5 5.2M20.4 9.4l-5 5.2" fill="none" stroke="#7a4e32" stroke-width="1.9" stroke-linecap="round"/></svg>`,
  };
  function drawSwitch() {
    const b = document.getElementById("snd-btn"); if (!b) return;
    b.innerHTML = on ? ICON.on : ICON.off; b.classList.toggle("off", !on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", on ? "Town sounds on. Tap to turn them off." : "Town sounds off. Tap to turn them on.");
  }
  function setOn(v) {
    on = !!v;
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) { /* private mode: just for now */ }
    if (on) { wake(); play("soundOn"); } else restAmbience();
    drawSwitch();
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest || !e.target.closest("#snd-btn")) return;
    try { if (window.cozyHaptic) window.cozyHaptic("select"); } catch (x) { /* fine */ }
    played++;   // the switch makes its own sound (or, switched off, is meant to be quiet)
    setOn(!on);
  });
  drawSwitch();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", drawSwitch);
  addEventListener("storage", (e) => { if (e.key === KEY) { on = isOn(); if (!on) restAmbience(); drawSwitch(); } });

  window.TOWN_SOUND = {
    KEY, RAIN, play, chime, firework, chimePlan, ringing: () => performance.now() < ringing,
    ready: () => !!ctx && ctx.state === "running" && !stale, isOn: () => on, setOn,
    // the chime into an OfflineAudioContext through the same chain (bongs 0: the tap's phrase alone)
    renderChime(offline, bongs, at = 0.05) { kit(offline); lab(offline, at, CHIME_LEVEL, chimeSound(bongs)); return offline.startRendering(); }, played: () => played, raining: () => !!rain, seasonal: () => !!sea,
    // for the sample and the volume check: renders sounds into an OfflineAudioContext through the same chain.
    // list: [[kind, seconds], ...]; amb: seconds of ambience to add from 0 (birds every few seconds), or 0;
    // o.season "winter": the bed without its breeze, as live
    render(offline, list, ambSecs, birds = true, o = {}) {
      kit(offline);
      list.forEach(([kind, at]) => lab(offline, at, LEVEL[kind] || 1, SOUNDS[kind]));
      if (ambSecs) {
        let s = 4242; const rnd = () => { s = (s * 16807) % 2147483647; return (s % 10000) / 10000; };
        const a = Ambience(offline, null, rnd, o.season === "winter"); a.bus.gain.setValueAtTime(0, 0); a.bus.gain.linearRampToValueAtTime(AMB, FADE);
        for (let t = 1.6; t < ambSecs - 1; t += 3.5 + rnd() * 6.5) if (birds) a.bird(t);
      }
      return offline.startRendering();
    },
    KINDS: Object.keys(SOUNDS),
  };
})();
