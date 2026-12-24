/* Tile Garden (tile-garden): win screen. "Now" copies js/sound.js:bloom() and twinkle() as js/game.js:win()
 * plays them: one little pop per flower as the beds bloom (here a two-bed, eight-flower board, timed as
 * bloomField() times it), then twinkle() once the last flower is out. G scales the game's raw tone volumes.
 * The game is a mahjong-solitaire garden in C (its hardest layout is the Pagoda), with Hazel, flowers,
 * butterflies and bees. The new ones are a pagoda gong, a blooming flute tune, and a garden of songbirds.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const G = 0.6;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---- the game's own tone(), bloom() and twinkle(), as they are ----
  const gTone = (v, o) => {
    const dur = o.dur || 0.12, f1 = o.f1 || o.f0;
    v.tone({ at: o.t || 0, f: o.f0, to: f1 !== o.f0 ? f1 : undefined, glide: dur * 0.8, dur, vol: (o.vol || 0.5) * G, type: o.type || "sine", attack: o.attack || 0.008 });
  };
  const SCALE = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.D6, N.E6];
  const bloom = (v, t, k) => {
    const f = SCALE[k % SCALE.length] * (k >= SCALE.length ? 2 : 1);
    gTone(v, { f0: f * 0.9, f1: f * 1.6, t, dur: 0.08, vol: 0.12, attack: 0.003 });
    gTone(v, { f0: f * 2, t: t + 0.02, dur: 0.12, vol: 0.03, type: "triangle", attack: 0.002 });
  };
  const twinkle = (v, t) => {
    [N.C5, N.E5, N.G5, N.C6, N.E6, N.D6, N.C6, N.G5, N.C6].forEach((f, i) => gTone(v, { f0: f, t: t + i * 0.085, dur: 0.3, vol: 0.06, type: "triangle", attack: 0.006 }));
    gTone(v, { f0: N.C4, t, dur: 0.5, vol: 0.08, type: "triangle" });
    gTone(v, { f0: N.G4, t: t + 0.34, dur: 0.6, vol: 0.06, type: "triangle" });
  };

  // ---- new instruments ----
  // a gong that blooms: the high partials swell in after the strike and the note sags as it rings
  const LP = 4200;
  const GONG = [[1, 1, 4], [1.47, 0.55, 3], [2.09, 0.4, 2.2], [2.56, 0.28, 1.6], [3.12, 0.18, 1.2], [3.9, 0.1, 0.8]];
  const BLOOM = [2.31, 2.72, 3.17, 3.56, 4.03, 4.61, 5.28, 6.07, 7.04, 8.19];
  function bigGong(v, at, f, vol) {
    GONG.forEach(([r, a, d]) => v.tone({ at, f: f * r, to: f * r * 0.97, glide: d * 0.8, dur: d * 1.4, vol: vol * a, attack: 0.02, wet: 0.65, lp: LP }));
    BLOOM.forEach((r, i) => v.tone({ at: at + 0.05, f: f * r, to: f * r * 0.985, glide: 2, dur: 2.6 - i * 0.12, vol: vol * (0.16 - i * 0.01), attack: 0.25 + i * 0.07, wet: 0.7, lp: LP }));
    v.noise({ at: at + 0.05, f: 2600, to: 1400, glide: 2.2, dur: 2.6, vol: vol * 0.35, q: 0.6, attack: 0.55, wet: 0.7 });
    v.noise({ at, filter: "lowpass", f: 260, dur: 0.14, vol: vol * 0.9, attack: 0.002 });
    v.tone({ at, f: 62, to: 48, glide: 0.4, dur: 0.6, vol: vol * 0.6, attack: 0.004 });
  }
  // a guzheng: a plucked silk string that settles onto its note, with a pick click
  const zheng = (v, at, f, vol) => {
    [[1, 1, 1.3], [2, 0.5, 0.7], [3, 0.25, 0.4], [4, 0.12, 0.25], [5, 0.06, 0.15]].forEach(([r, a, d]) =>
      v.tone({ at, f: f * r * 1.012, to: f * r, glide: 0.12, dur: d, vol: vol * a, attack: 0.003, lp: LP, wet: 0.4 }));
    v.noise({ at, f: 2500, q: 1.5, dur: 0.015, vol: vol * 0.4, attack: 0.001 });
  };
  // wind chimes: long-ringing metal tubes, brushed by the breeze
  const TUBE = [[1, 1, 2.4], [2.76, 0.35, 1.1], [5.4, 0.12, 0.5], [8.93, 0.05, 0.25]];
  const CHIMES = [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7];
  const chimes = (v, at, n, span, vol) => { for (let i = 0; i < n; i++) v.bell({ at: at + span * (i / n) + rnd(i) * 0.05, f: CHIMES[Math.floor(rnd(i + 30) * CHIMES.length)], vol: vol * (0.5 + rnd(i + 60) * 0.5), parts: TUBE, wet: 0.55, lp: 7000 }); };
  // a wooden flute: a breathy sine with a gentle wobble
  const flute = (v, at, f, dur, vol) => {
    v.tone({ at, f, dur, vol, attack: 0.05, vib: [5, f * 0.006], wet: 0.4 });
    v.tone({ at, f: f * 2, dur: dur * 0.8, vol: vol * 0.12, attack: 0.06, wet: 0.4 });
    v.noise({ at, f: f * 2, q: 2, dur: dur * 0.6, vol: vol * 0.25, attack: 0.04, wet: 0.3 });
  };
  // songbirds: a quick upward chirp, and a little warbling trill
  const chirp = (v, at, f, vol) => v.tone({ at, f, to: f * 1.45, glide: 0.04, dur: 0.06, vol, attack: 0.004, wet: 0.3 });
  const trill = (v, at, f, n, vol) => { for (let i = 0; i < n; i++) v.tone({ at: at + i * 0.045, f: f * (i % 2 ? 1.12 : 1), to: f * (i % 2 ? 1.35 : 1.25), glide: 0.03, dur: 0.04, vol, attack: 0.003, wet: 0.3 }); };
  const fee = (v, at, vol) => { v.tone({ at, f: 1900, to: 1850, dur: 0.16, vol, attack: 0.02, wet: 0.35 }); v.tone({ at: at + 0.2, f: 1600, to: 1500, dur: 0.2, vol: vol * 0.9, attack: 0.02, wet: 0.35 }); };
  // a real bell: each partial is a pair a hair apart, so it beats like a struck bell, plus a bright clang
  const RBELL = [[0.5, 0.45, 4], [1, 1, 3], [1.2, 0.5, 2.2], [1.5, 0.25, 1.6], [2, 0.7, 1.8], [3, 0.28, 0.9], [4, 0.14, 0.5]];
  const CLANG = [[2.65, 0.14, 0.12], [3.42, 0.12, 0.09], [5.1, 0.08, 0.07], [6.3, 0.06, 0.05]];
  function rbell(v, at, f, vol, len) {
    len = len || 1;
    RBELL.forEach(([r, a, d], i) => {
      const beat = 0.6 + ((i * 37) % 10) / 7;
      v.tone({ at, f: f * r, dur: d * len, vol: vol * a * 0.55, attack: 0.002, wet: 0.5, lp: LP });
      v.tone({ at, f: f * r + beat, dur: d * len * 0.92, vol: vol * a * 0.5, attack: 0.002, wet: 0.5, lp: LP });
    });
    CLANG.forEach(([r, a, d]) => v.tone({ at, f: f * r, dur: d, vol: vol * a, attack: 0.001, lp: LP }));
    v.noise({ at, f: 2400, dur: 0.03, vol: vol * 0.35, q: 1.2, attack: 0.001 });
  }

  window.SL_WINS.push({
    id: "tile-garden", name: "Tile Garden", emoji: "🌸",
    note: "Plays as the cleared board blooms: a pop for every flower, then a twinkly run before the win card. The new ones keep the blooming and add a reward: a pagoda gong, a flute tune with butterflies, and a garden full of songbirds.",
    candidates: [
      { id: "now", now: true, name: "Today's win", desc: "A little pop for each flower as two beds bloom, then a twinkly triangle run", play: (v) => {
        let n = 0;
        for (let k = 0; k < 2; k++) for (let c = 0; c < 8; c++) { bloom(v, (k * 380 + 250 + c * 80 + 300) / 1000, n % 12); n++; }
        twinkle(v, 25 * 0.06 + 0.1);
      } },
      { id: "pagoda-gong", name: "Pagoda Gong", desc: "A great blooming gong, a guzheng sweeps up, wind chimes stir, and bells ring a chord", play: (v) => {
        bigGong(v, 0, N.C3, 0.095);
        [N.C4, N.D4, N.E4, N.G4, N.A4, N.C5, N.D5, N.E5, N.G5, N.A5, N.C6].forEach((f, i) => zheng(v, 0.35 + i * 0.045, f, 0.05));
        chimes(v, 0.6, 12, 1.4, 0.03);
        [N.C4, N.G4, N.C5, N.E5].forEach((f, i) => zheng(v, 1.2 + i * 0.03, f, 0.055));
        [[N.G5, 1.2], [N.C6, 1.24], [N.E6, 1.28]].forEach(([f, at]) => rbell(v, at, f, 0.035, 0.9));
      } },
      { id: "butterfly-bloom", name: "Butterfly Bloom", desc: "The flowers pop open up the scale, a wooden flute plays, a harp sweeps and wind chimes ring into a warm chord", play: (v) => {
        for (let k = 0; k < 12; k++) bloom(v, k * 0.07, k);
        [[N.G5, 0.35, 0.16], [N.A5, 0.5, 0.16], [N.C6, 0.65, 0.2], [N.E6, 0.85, 0.36], [N.D6, 1.2, 0.16], [N.C6, 1.36, 0.8]].forEach(([f, at, d]) => flute(v, at, f, d, 0.06));
        [N.C4, N.E4, N.G4, N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => v.bell({ at: 1.1 + i * 0.035, f, vol: 0.045, parts: INST.harp, wet: 0.45 }));
        [N.C4, N.G4, N.E5].forEach((f, i) => v.bell({ at: 1.36 + i * 0.03, f, vol: 0.075, parts: INST.kalimba, wet: 0.4 }));
        [N.C5, N.G5].forEach((f) => v.tone({ at: 1.36, f, dur: 1.8, vol: 0.03, attack: 0.3, wet: 0.6 }));
        chimes(v, 1.4, 8, 1.0, 0.025);
        rbell(v, 1.36, N.C5, 0.03, 0.9);
      } },
      { id: "songbird-garden", name: "Songbird Garden", desc: "Songbirds chirp and call to each other, a kalimba tune skips along, then a bright chord with chimes and one last trill", play: (v) => {
        chirp(v, 0, 2600, 0.03); chirp(v, 0.09, 2900, 0.028); trill(v, 0.2, 2400, 6, 0.022);
        fee(v, 0.5, 0.03);
        chirp(v, 0.95, 3100, 0.025); chirp(v, 1.03, 2800, 0.025);
        [[N.C5, 0.55], [N.E5, 0.7], [N.G5, 0.85], [N.A5, 1.0], [N.G5, 1.15], [N.E5, 1.25], [N.G5, 1.35]].forEach(([f, at]) => v.bell({ at, f, vol: 0.075, parts: INST.kalimba, wet: 0.35 }));
        [N.C4, N.G4, N.C5, N.E5, N.C6].forEach((f, i) => v.bell({ at: 1.5 + i * 0.025, f, vol: 0.07, parts: INST.kalimba, wet: 0.4 }));
        [N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: 1.5 + i * 0.04, f, vol: 0.04, parts: INST.glock, wet: 0.4 }));
        v.tone({ at: 1.5, f: N.C3, dur: 1.4, vol: 0.06, type: "triangle", attack: 0.01, wet: 0.3 });
        rbell(v, 1.5, N.C5, 0.03, 0.9);
        chimes(v, 1.55, 7, 0.9, 0.022);
        trill(v, 2.0, 2700, 8, 0.02);
      } },
    ],
  });
})();
