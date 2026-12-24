/* Noon & Moon, round 2: Jaime found round 1 harsh: the choir, strings that were too strong, and Night to
 * Day Bells far too long. So these are soft and short (about a second and a half): gentle mallets and
 * music boxes with soft attacks, under the game's 4800 Hz low-pass and an extra soft top, no voices, no strings.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const LP = 3600;   // softer than the game's own 4800, so nothing is bright or sharp

  const bell = (v, at, f, vol, parts, len, wet) => v.bell({ at, f, vol, parts, len: len || 1, attack: 0.006, lp: LP, wet: wet == null ? 0.35 : wet });
  const box = (v, at, f, vol) => bell(v, at, f, vol, INST.musicBox, 0.9);
  const marimba = (v, at, f, vol) => bell(v, at, f, vol, INST.marimba, 1, 0.25);
  const kalimba = (v, at, f, vol) => bell(v, at, f, vol, INST.kalimba, 1, 0.3);
  const harp = (v, at, f, vol) => bell(v, at, f, vol, INST.harp, 1, 0.35);
  const softBell = (v, at, f, vol, len) => bell(v, at, f, vol, INST.softBell, len || 0.8, 0.4);
  // a little bird: two quick, soft sine chirps
  const chirp = (v, at, f, vol) => [0, 0.08].forEach((d, k) => v.tone({ at: at + d, f: f * (k ? 1.12 : 1), to: f * (k ? 1.35 : 1.25), glide: 0.05, dur: 0.07, vol, attack: 0.01, lp: LP, wet: 0.3 }));

  window.SL_WINS.push({
    id: "noon-and-moon-2", name: "Noon & Moon, round 2: soft and short", emoji: "🌙",
    note: "Gentle and short, with no choir and no strings. About a second and a half each, all soft mallets and music boxes.",
    candidates: [
      { id: "moon-then-sun", name: "Moon, then Sun", desc: "A low, soft moon note, then a bright little sun note answers, and they ring together", play: (v) => {
        marimba(v, 0, N.C4, 0.09); marimba(v, 0.0, N.G4, 0.05);
        kalimba(v, 0.35, N.E5, 0.08); kalimba(v, 0.47, N.G5, 0.08);
        softBell(v, 0.62, N.C5, 0.04, 1); softBell(v, 0.62, N.E5, 0.035, 1);
      } },
      { id: "sunrise-box", name: "Sunrise Music Box", desc: "A tiny music-box tune climbing up, like the sun peeking over the hill", play: (v) => {
        [[N.C5, 0], [N.E5, 0.14], [N.G5, 0.28], [N.A5, 0.42], [N.G5, 0.56], [N.C6, 0.74]].forEach(([f, at]) => box(v, at, f, 0.07));
        box(v, 0.74, N.E5, 0.04);
      } },
      { id: "starlight-to-sunlight", name: "Starlight to Sunlight", desc: "A few soft twinkles high up, then a warm, round chord", play: (v) => {
        [N.G6, N.E6, N.C6].forEach((f, i) => bell(v, i * 0.1, f, 0.03, INST.celesta, 0.6, 0.45));
        [N.C4, N.G4, N.C5, N.E5].forEach((f, i) => harp(v, 0.36 + i * 0.04, f, 0.06));
      } },
      { id: "morning-birds", name: "Morning Birds", desc: "Two little birds chirp hello to the day, then a soft harp chord", play: (v) => {
        chirp(v, 0, 2100, 0.03); chirp(v, 0.25, 2400, 0.028);
        [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => harp(v, 0.5 + i * 0.05, f, 0.06));
      } },
    ],
  });
})();
