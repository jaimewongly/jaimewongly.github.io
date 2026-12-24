/* Lantern Festival, round 2: Jaime was lukewarm on round 1. She wants more fireworks, and the chimes
 * didn't feel right here. So: no chimes and no bells, just a night of fireworks, each a different kind:
 * the mortar's thump as a shell launches, a whistle or a hiss as it climbs, a sharp crack and a deep boom
 * that echoes back off the hills, then what the shell does: a sizzle, a crackle, a willow of golden pops.
 * The game's 5000 Hz low-pass is on every note (LP).
 */
(function () {
  "use strict";
  const LP = 5000;
  // a fixed "random" (so each play is the same): 0..1 from a seed
  const rnd = (i, s) => (((i + 1) * (s || 7919)) % 1000) / 1000;

  // the mortar: a deep, short thump as the shell leaves the tube
  const thump = (v, at, vol) => {
    v.tone({ at, f: 140, to: 55, glide: 0.08, dur: 0.16, vol, attack: 0.002 });
    v.noise({ at, filter: "lowpass", f: 500, to: 200, glide: 0.1, dur: 0.12, vol: vol * 0.9, attack: 0.001 });
  };
  // the climb: a hissing tail of sparks, with a whistle if wanted
  const climb = (v, at, rise, vol, whistleHz) => {
    v.noise({ at, f: 2200, to: 3600, glide: rise, dur: rise, vol: vol * 0.45, q: 0.9, attack: 0.05, wet: 0.2 });
    if (whistleHz) v.tone({ at, f: whistleHz, to: whistleHz * 2.2, glide: rise, dur: rise + 0.05, vol: vol * 0.55, attack: 0.05, vib: [11, whistleHz * 0.02], lp: LP, wet: 0.3 });
  };
  // the burst: a sharp crack, a deep boom, and the boom again off the hills
  const burst = (v, at, vol, size) => {
    size = size || 1;
    v.noise({ at, f: 1600, dur: 0.05, vol: vol * 0.9, q: 0.5, attack: 0.001, wet: 0.4 });                                 // crack
    v.tone({ at, f: 85 / size, to: 36, glide: 0.5 * size, dur: 0.8 * size, vol: vol * 1.1, attack: 0.003, wet: 0.35 });   // boom
    v.noise({ at, filter: "lowpass", f: 900, to: 150, glide: 0.8 * size, dur: 1.1 * size, vol: vol, attack: 0.002, wet: 0.7 });
    v.noise({ at: at + 0.32, filter: "lowpass", f: 500, to: 120, glide: 0.6, dur: 0.8 * size, vol: vol * 0.35, attack: 0.03, wet: 0.9 });   // echo
  };
  // a peony: a bright sizzle that fades as the stars burn out
  const sizzle = (v, at, dur, vol) => v.noise({ at, f: 4200, to: 2600, glide: dur, dur, vol, q: 0.7, attack: 0.03, wet: 0.5 });
  // crackle: lots of small sharp pops, spread out (crackling stars)
  const crackle = (v, at, n, span, vol, s) => {
    for (let i = 0; i < n; i++) {
      const t = at + span * Math.pow(rnd(i, s || 7919), 1.3);
      v.noise({ at: t, f: 1800 + rnd(i, 433) * 2600, dur: 0.008 + rnd(i, 211) * 0.012, vol: vol * (0.45 + rnd(i, 97) * 0.55), q: 0.9, attack: 0.001, wet: 0.45 });
    }
  };
  // a golden willow: soft pops that drift down slowly, thinning out, over a falling hush
  const willow = (v, at, dur, vol) => {
    v.noise({ at, f: 3000, to: 1200, glide: dur, dur, vol: vol * 0.5, q: 0.6, attack: 0.15, wet: 0.6 });
    crackle(v, at + 0.1, 30, dur, vol * 0.8, 3331);
  };
  // one whole firework
  const rocket = (v, at, o) => {
    thump(v, at, (o.vol || 0.1) * 0.8);
    climb(v, at + 0.03, o.rise || 0.5, o.vol || 0.1, o.whistle);
    const b = at + 0.03 + (o.rise || 0.5);
    burst(v, b, o.vol || 0.1, o.size);
    if (o.sizzle) sizzle(v, b + 0.04, o.sizzle, (o.vol || 0.1) * 0.35);
    if (o.crackle) crackle(v, b + 0.25, o.crackle, 0.9, (o.vol || 0.1) * 0.5, o.seed);
    if (o.willow) willow(v, b + 0.15, o.willow, (o.vol || 0.1) * 0.55);
    return b;
  };
  // festival drums, for the firecracker one
  const taiko = (v, at, vol) => { v.tone({ at, f: 115, to: 58, glide: 0.16, dur: 0.38, vol, attack: 0.002 }); v.noise({ at, filter: "lowpass", f: 420, dur: 0.07, vol: vol * 0.7, attack: 0.001 }); };
  // a string of firecrackers: rapid sharp bangs, a little uneven
  const firecrackers = (v, at, n, gap, vol) => { for (let i = 0; i < n; i++) { const t = at + i * gap + rnd(i, 613) * gap * 0.5; v.noise({ at: t, f: 1200 + rnd(i, 271) * 1400, dur: 0.02, vol: vol * (0.6 + rnd(i, 89) * 0.4), q: 0.6, attack: 0.001, wet: 0.3 }); v.tone({ at: t, f: 180, to: 90, glide: 0.03, dur: 0.04, vol: vol * 0.5, attack: 0.001 }); } };

  window.SL_WINS.push({
    id: "lantern-festival-2", name: "Lantern Festival, round 2: fireworks", emoji: "🎆",
    note: "More fireworks and no chimes. Each one is a different kind of firework night: launches thump, rockets whistle and hiss up, bursts crack and boom off the hills, then sizzle, crackle or rain down as golden willows.",
    candidates: [
      { id: "sky-full", name: "Sky Full of Fireworks", desc: "Five fireworks of every kind, one after another, ending in a huge boom and a long sizzle", play: (v) => {
        rocket(v, 0, { rise: 0.45, whistle: 700, vol: 0.08, sizzle: 0.9 });
        rocket(v, 0.35, { rise: 0.5, vol: 0.075, crackle: 16, seed: 101 });
        rocket(v, 0.7, { rise: 0.42, whistle: 820, vol: 0.08, sizzle: 0.8 });
        rocket(v, 1.0, { rise: 0.5, vol: 0.08, crackle: 18, seed: 313 });
        rocket(v, 1.4, { rise: 0.6, whistle: 560, vol: 0.12, size: 1.4, sizzle: 1.8, crackle: 24, seed: 727 });
      } },
      { id: "golden-willow", name: "Golden Willow", desc: "Three big shells climb, boom, and rain down slowly as golden willows of soft crackles", play: (v) => {
        rocket(v, 0, { rise: 0.6, vol: 0.09, willow: 1.6 });
        rocket(v, 0.55, { rise: 0.6, whistle: 640, vol: 0.09, willow: 1.6 });
        rocket(v, 1.15, { rise: 0.7, vol: 0.12, size: 1.3, willow: 2.2 });
      } },
      { id: "firecracker-festival", name: "Firecracker Festival", desc: "Festival drums, long strings of firecrackers, and a big rocket bursting over it all", play: (v) => {
        [[0, 0.16], [0.24, 0.17], [0.42, 0.12], [0.52, 0.14], [0.64, 0.2]].forEach(([at, vol]) => taiko(v, at, vol));
        firecrackers(v, 0.8, 22, 0.045, 0.09);
        rocket(v, 1.0, { rise: 0.55, whistle: 680, vol: 0.12, size: 1.3, sizzle: 1.4, crackle: 20, seed: 557 });
        firecrackers(v, 2.0, 14, 0.055, 0.06);
      } },
      { id: "grand-barrage", name: "Grand Finale Barrage", desc: "The end of the show: bursts come faster and faster, then three giant booms at once and a sky of crackling", play: (v) => {
        let t = 0;
        for (let i = 0; i < 9; i++) { burst(v, t, 0.04 + i * 0.006, 0.8); if (i % 3 === 1) sizzle(v, t + 0.03, 0.5, 0.025); t += 0.28 - i * 0.022; }
        const big = t + 0.15;
        climb(v, t - 0.35, 0.5, 0.1, 600);
        [0, 0.05, 0.11].forEach((d) => burst(v, big + d, 0.1, 1.5));
        sizzle(v, big + 0.05, 2, 0.05);
        crackle(v, big + 0.3, 50, 1.6, 0.06, 919);
      } },
    ],
  });
})();
