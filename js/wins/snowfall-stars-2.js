/* Snowfall Stars, round 2: Jaime didn't like round 1 and couldn't tell what in the background bothered her;
 * she did like the ice crystals (the high celesta tinkles at the end of Winter Bell Peal). Every round 1
 * option sits on a held background (the warm glow swell, the icy wind, the fire's roar), so round 2 drops
 * all of them: nothing held, just clear crystal tinkles and glassy notes over silence, about two seconds.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const rnd = (i, s) => (((i + 1) * (s || 7919)) % 1000) / 1000;

  const crystal = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.celesta, len: 1.2, wet: 0.45 });
  // a glassy ding: a pure tone with one bright, glassy overtone (the game's own star hop, made a touch clearer)
  const glass = (v, at, f, vol, len) => { v.tone({ at, f, dur: 0.6 * (len || 1), vol, attack: 0.003, wet: 0.45 }); v.tone({ at, f: f * 2.76, dur: 0.25 * (len || 1), vol: vol * 0.3, attack: 0.002, wet: 0.45 }); };
  const glock = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.glock, wet: 0.45 });
  const box = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.musicBox, wet: 0.45 });
  // a sprinkle of ice crystals: tiny high tinkles, spread out and getting softer, like flakes landing
  const sprinkle = (v, at, n, span, vol, notes, s) => {
    for (let i = 0; i < n; i++) crystal(v, at + span * rnd(i, s || 7919), notes[Math.floor(rnd(i, 433) * notes.length)], vol * (1 - 0.6 * (i / n)));
  };
  const HIGH = [N.C7, N.D7, N.E7, N.G7, N.A6, N.G6, N.E6];

  window.SL_WINS.push({
    id: "snowfall-stars-2", name: "Snowfall Stars, round 2: ice crystals", emoji: "🧊",
    note: "Built on the ice-crystal tinkles. Round 1 all had a soft held sound underneath (the warm glow, the wind or the fire), so these have nothing held: just clear crystal notes over quiet.",
    candidates: [
      { id: "crystal-cascade", name: "Crystal Cascade", desc: "Ice crystals tinkle down from high up, then sparkle back up to a bright little chord", play: (v) => {
        [N.C7, N.A6, N.G6, N.E6, N.D6, N.C6].forEach((f, i) => crystal(v, i * 0.07, f, 0.05));
        [N.E6, N.G6, N.C7, N.E7].forEach((f, i) => crystal(v, 0.5 + i * 0.07, f, 0.05));
        [N.C6, N.E6, N.G6].forEach((f) => glass(v, 0.8, f, 0.035, 1.6));
        sprinkle(v, 0.9, 8, 0.9, 0.025, HIGH, 211);
      } },
      { id: "star-hops-crystal", name: "Star Hops on Ice", desc: "Each star hops with its glassy ding, then ice crystals sprinkle down over a clear chord (today's win without the glow underneath)", play: (v) => {
        const S = [N.G5, N.A5, N.B5, N.C6, N.D6, N.E6, N.G6, N.A6];
        S.forEach((f, k) => glass(v, 0.05 + k * 0.075, f, 0.05));
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => glass(v, 0.7 + i * 0.03, f, 0.035, 1.8));
        sprinkle(v, 0.8, 12, 1.1, 0.03, HIGH, 557);
      } },
      { id: "snowflake-waltz", name: "Snowflake Waltz", desc: "A tiny music-box waltz, one-two-three, with ice crystals twinkling on each beat", play: (v) => {
        [[N.E6, 0], [N.G6, 0.2], [N.G6, 0.4], [N.D6, 0.6], [N.G6, 0.8], [N.G6, 1.0], [N.C6, 1.2]].forEach(([f, at]) => box(v, at, f, 0.06));
        [0, 0.6, 1.2].forEach((at, i) => crystal(v, at + 0.02, [N.C7, N.B6, N.E7][i], 0.035));
        crystal(v, 1.22, N.G6, 0.03);
        sprinkle(v, 1.35, 6, 0.6, 0.022, HIGH, 727);
      } },
      { id: "frost-sparkle", name: "Frost Sparkle", desc: "A quick glittering run straight up the scale, like frost spreading across the window, and one clear high ding", play: (v) => {
        [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7, N.D7, N.E7, N.G7].forEach((f, i) => glock(v, i * 0.045, f, 0.035 + i * 0.002));
        glass(v, 0.45, N.C7, 0.05, 2);
        glass(v, 0.45, N.G6, 0.03, 1.8);
        sprinkle(v, 0.55, 7, 0.8, 0.02, HIGH, 919);
      } },
    ],
  });
})();
