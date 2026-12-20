/* Cozy Kitchen (repo: cozy-kitchen) - sound candidates.
 * "Now" copies cozy-kitchen/js/audio.js fx (played at the lab's own level).
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const ck = (v, f, dur, o) => v.tone({ f, dur, at: (o && o.at) || 0, to: o && o.to, type: (o && o.type) || "sine", vol: (o && o.vol) || 0.15, attack: 0.005 });

  window.SoundLab.addGame({
    id: "cozy-kitchen",
    name: "Cozy Kitchen",
    emoji: "🍳",
    accent: "#ffa76b",
    accent2: "#9ed98a",
    blurb: "Chopping, cracking and baking. Tap to listen, ❤️ the ones that feel right.",
    events: [
      {
        id: "chop", name: "Chop", emoji: "🔪",
        note: "Plays on every chop, so it repeats a lot.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's sharp tick and a low thump", play: (v) => { v.noise({ f: 2200, dur: 0.06, vol: 0.2, q: 2, attack: 0.001 }); ck(v, 150, 0.08, { to: 70, vol: 0.22 }); } },
          { id: "board", name: "Wooden Board", desc: "A warm 'tok' on a thick cutting board", play: (v) => { v.bell({ f: N.D4, vol: 0.2, parts: INST.marimba, wet: 0.05 }); v.noise({ f: 1800, dur: 0.02, vol: 0.06, q: 1.5 }); } },
          { id: "crisp", name: "Crisp Veggie", desc: "A crunchy little 'chk', like a fresh carrot", play: (v) => { v.noise({ f: 3200, to: 1800, dur: 0.05, vol: 0.14, q: 1.4, attack: 0.001 }); v.noise({ at: 0.015, f: 5000, dur: 0.03, vol: 0.05, q: 2 }); v.tone({ f: 200, to: 110, dur: 0.05, vol: 0.1 }); } },
          { id: "soft-tap", name: "Soft Tap", desc: "A gentle muted tap, easy on the ears", play: (v) => v.tone({ f: 240, to: 140, dur: 0.06, vol: 0.18, attack: 0.002, lp: 900 }) },
          { id: "kalimba-chop", name: "Kalimba Chop", desc: "A woody tap with a tiny musical note", play: (v) => { v.noise({ f: 2000, dur: 0.025, vol: 0.08, q: 2 }); v.bell({ f: N.G4, vol: 0.1, parts: INST.kalimba, wet: 0.15 }); } },
        ],
      },
      {
        id: "crack", name: "Egg crack", emoji: "🥚",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's crackly snap and a small drop", play: (v) => { v.noise({ f: 3800, dur: 0.09, vol: 0.22, q: 3, attack: 0.001 }); ck(v, 520, 0.08, { type: "triangle", vol: 0.1, to: 380 }); } },
          { id: "shell-plop", name: "Crack & Plop", desc: "A tiny crack, then the egg plops in the bowl", play: (v) => { v.noise({ f: 4000, dur: 0.04, vol: 0.12, q: 2.5, attack: 0.001 }); v.tone({ at: 0.1, f: 380, to: 140, dur: 0.12, vol: 0.07, wet: 0.2 }); } },
          { id: "crickle", name: "Crickle", desc: "A crinkly little run of shell crackles", play: (v) => { for (let i = 0; i < 4; i++) v.noise({ at: i * 0.025, f: 3500 + i * 500, dur: 0.025, vol: 0.13, q: 3 }); } },
          { id: "tok-split", name: "Tok & Split", desc: "A knock on the bowl's edge, then a soft split", play: (v) => { v.bell({ f: N.A5, vol: 0.07, parts: INST.chime, len: 0.25, wet: 0.2 }); v.noise({ at: 0.08, f: 2600, to: 1200, dur: 0.07, vol: 0.09, q: 1.5 }); } },
          { id: "boop-egg", name: "Boop Egg", desc: "A cute cartoon 'bip-bloop'", play: (v) => { v.tone({ f: 800, dur: 0.04, vol: 0.08, type: "triangle" }); v.tone({ at: 0.06, f: 500, to: 250, dur: 0.1, vol: 0.12 }); } },
        ],
      },
      {
        id: "ding", name: "Oven ding (it's ready)", emoji: "🔔",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two high bell tones", play: (v) => { ck(v, 1568, 0.6, { vol: 0.11 }); ck(v, 2093, 0.5, { vol: 0.06, at: 0.02 }); } },
          { id: "timer-bell", name: "Kitchen Timer", desc: "A little wind-up timer's 'tring-ring'", play: (v) => [0, 0.05, 0.1, 0.15, 0.2].forEach((at, i) => v.bell({ at, f: i % 2 ? N.E6 : N.Eb6, vol: 0.04, parts: INST.chime, len: 0.3, wet: 0.3 })) },
          { id: "triangle-dinner", name: "Dinner Triangle", desc: "A light 'ting-a-ling' on a triangle", play: (v) => [0, 0.09, 0.18].forEach((at) => v.bell({ at, f: N.A5, vol: 0.05, parts: INST.triangle, wet: 0.4 })) },
          { id: "soft-ding", name: "Soft Ding", desc: "One round bell, warm and calm", play: (v) => v.bell({ f: N.E5, vol: 0.08, parts: INST.softBell, attack: 0.008, wet: 0.35 }) },
          { id: "ding-dong", name: "Ding-Dong", desc: "Two friendly doorbell notes", play: (v) => { v.bell({ f: N.E6, vol: 0.06, parts: INST.chime, wet: 0.35 }); v.bell({ at: 0.28, f: N.C6, vol: 0.06, parts: INST.chime, wet: 0.35 }); } },
        ],
      },
      {
        id: "perfect", name: "Perfect! (best grade)", emoji: "🌟",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four-note triangle fanfare", play: (v) => [523, 659, 784, 1047].forEach((f, i) => ck(v, f, 0.3, { type: "triangle", vol: 0.12, at: i * 0.08 })) },
          { id: "chef-kiss", name: "Chef's Kiss", desc: "A cheeky 'mwah' and a sparkle", play: (v) => { v.tone({ f: 600, to: 1100, glide: 0.06, dur: 0.08, vol: 0.1, attack: 0.002 }); [N.E6, N.B6].forEach((f, i) => v.bell({ at: 0.12 + i * 0.07, f, vol: 0.05, parts: INST.glock, len: 0.5, wet: 0.5 })); } },
          { id: "music-box-yum", name: "Music-Box Yum", desc: "A tinkly little 'yum-yum!' tune", play: (v) => [N.C6, N.E6, N.G6, N.E6, N.C7].forEach((f, i) => v.bell({ at: i * 0.11, f: f * 0.75, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
          { id: "marimba-hooray", name: "Marimba Hooray", desc: "A wooden 'da-da-da-DAAA'", play: (v) => { [N.C5, N.E5, N.G5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.16, parts: INST.marimba, wet: 0.2 })); for (let i = 0; i < 6; i++) v.bell({ at: 0.3 + i * 0.055, f: N.C6, vol: 0.13 - i * 0.012, parts: INST.marimba, wet: 0.2 }); } },
          { id: "chiptune", name: "Chiptune Cheer", desc: "A bouncy retro-console jingle, like the music", play: (v) => [N.C5, N.E5, N.G5, N.C6, N.G5, N.C6].forEach((f, i) => v.tone({ at: i * 0.07, f, dur: 0.09, vol: 0.05, type: "square", lp: 3000 })) },
        ],
      },
      {
        id: "oops", name: "Oops (wrong step)", emoji: "😅",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two falling triangle notes", play: (v) => { ck(v, 330, 0.14, { type: "triangle", vol: 0.1 }); ck(v, 262, 0.2, { type: "triangle", vol: 0.1, at: 0.12 }); } },
          { id: "pot-clang", name: "Pot Lid Wobble", desc: "A tiny wobbly lid clatter", play: (v) => { v.bell({ f: 640, vol: 0.08, parts: INST.triangle, len: 0.4, wet: 0.2 }); v.tone({ at: 0.05, f: 660, to: 600, dur: 0.3, vol: 0.03, vib: [18, 20] }); } },
          { id: "uh-oh", name: "Uh-Oh", desc: "Two soft notes that step down", play: (v) => { v.tone({ f: N.E5, dur: 0.12, vol: 0.09, type: "triangle", lp: 1800 }); v.tone({ at: 0.13, f: N.C5, dur: 0.2, vol: 0.09, type: "triangle", lp: 1800 }); } },
          { id: "spoon-bonk", name: "Spoon Bonk", desc: "A wooden spoon tapping the counter twice", play: (v) => [0, 0.11].forEach((at) => v.bell({ at, f: N.A3, vol: 0.07, parts: INST.marimba, wet: 0.1 })) },
          { id: "chip-nope", name: "Chip Nope", desc: "A short retro 'buh-buh'", play: (v) => [0, 0.1].forEach((at) => v.tone({ at, f: 180, dur: 0.08, vol: 0.05, type: "square", lp: 1500 })) },
        ],
      },
    ],
  });
})();
