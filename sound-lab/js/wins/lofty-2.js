/* Lofty, round 2: Jaime found round 1 "overkill in a bad way": too long, and no choir. So these are
 * short (about a second and a half), light and airy, with one or two ideas each instead of five.
 * In G major, the game's key. Today's win (burner, warm chord, chimes) is in the round 1 row above.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // a short puff of the burner: band-passed breath that brightens
  const burner = (v, at, dur, vol) => v.noise({ at, f: 300, to: 1300, glide: dur * 0.7, dur, vol, q: 1, attack: dur * 0.25, wet: 0.2 });
  // a gust of breeze
  const breeze = (v, at, dur, vol) => v.noise({ at, f: 700, to: 2200, glide: dur * 0.6, dur, vol, q: 0.6, attack: dur * 0.4, wet: 0.4 });
  // a slide whistle going up: lift-off
  const slide = (v, at, from, to, dur, vol) => v.tone({ at, f: from, to, glide: dur, dur: dur + 0.05, vol, attack: 0.03, vib: [7, from * 0.01], lp: 3200, wet: 0.2 });
  const kalimba = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.kalimba, wet: 0.3 });
  const glock = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.glock, wet: 0.35 });
  const soft = (v, at, f, vol, len) => v.bell({ at, f, vol, parts: INST.softBell, len: len || 1, wet: 0.4 });
  const harp = (v, at, f, vol) => v.bell({ at, f, vol, parts: INST.harp || INST.kalimba, wet: 0.35 });
  // a soft horn note (a warm, rounded brass: a triangle and a quiet saw through a low-pass)
  const horn = (v, at, f, dur, vol) => { v.tone({ at, f, dur, vol, type: "triangle", attack: 0.03, lp: 1800, wet: 0.25 }); v.tone({ at, f, dur: dur * 0.9, vol: vol * 0.3, type: "sawtooth", attack: 0.04, lp: 1400, wet: 0.25 }); };

  window.SL_WINS.push({
    id: "lofty-2", name: "Lofty, round 2: short and light", emoji: "🎈",
    note: "Shorter and lighter than round 1, with no choir: each is about a second and a half, a puff of air and a happy little lift.",
    candidates: [
      { id: "puff-and-ping", name: "Puff and Ping", desc: "A quick puff of the burner, three bright notes skipping up, and one warm chord", play: (v) => {
        burner(v, 0, 0.45, 0.1);
        [N.G5, N.B5, N.D6].forEach((f, i) => glock(v, 0.2 + i * 0.09, f, 0.06));
        [N.G4, N.B4, N.D5, N.G5].forEach((f) => soft(v, 0.48, f, 0.045, 0.9));
      } },
      { id: "lift-off", name: "Lift-Off", desc: "A slide whistle swoops up as the balloon lifts, then a cheerful 'ta-da!' on soft horns", play: (v) => {
        slide(v, 0, N.G4, N.G5, 0.45, 0.05);
        breeze(v, 0, 0.6, 0.04);
        [[N.D5, N.B4], [N.G5, N.D5]].forEach(([a, b], i) => { const t = 0.5 + i * 0.16; const d = i ? 0.75 : 0.14; horn(v, t, a, d, 0.07); horn(v, t, b, d, 0.05); });
        horn(v, 0.66, N.G4, 0.75, 0.05);
      } },
      { id: "breezy-ta-da", name: "Breezy Ta-Da", desc: "A gust of wind carries a quick harp run up into a soft bell chord", play: (v) => {
        breeze(v, 0, 0.8, 0.05);
        [N.G4, N.A4, N.B4, N.D5, N.E5, N.G5, N.A5, N.B5].forEach((f, i) => harp(v, 0.08 + i * 0.045, f, 0.05));
        [N.D5, N.G5, N.B5].forEach((f) => soft(v, 0.5, f, 0.045, 1.1));
      } },
      { id: "sky-pop", name: "Sky Pop", desc: "Bubbly thumb-piano notes bounce up like balloons rising, ending on a bright pair", play: (v) => {
        [N.G4, N.D5, N.B4, N.G5, N.D5, N.B5].forEach((f, i) => kalimba(v, i * 0.08, f, 0.08));
        burner(v, 0.1, 0.35, 0.05);
        kalimba(v, 0.55, N.G5, 0.08); kalimba(v, 0.55, N.D6, 0.07);
        glock(v, 0.58, N.G6, 0.035);
      } },
    ],
  });
})();
