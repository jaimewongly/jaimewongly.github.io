/* Hamster Tubes (repo: hamster-tubes) - the hamsters' eating sound.
 * Jaime: today's munching is "a little bit too grating". In the game the feast plays SND.crunch()
 * every 220 ms for about three seconds (two or three bursts of bright band-passed noise each time),
 * with SND.munch() as each hamster arrives. Every candidate here plays a two-second feast the same
 * way, so you hear it repeat like it does in the game.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // a feast: one bite every `gap` seconds for `len` seconds; bite(v, at, i) draws one bite
  const feast = (v, bite, gap = 0.22, len = 2) => {
    for (let i = 0, at = 0; at < len; i++, at += gap) bite(v, at + Math.random() * 0.015, i);
  };

  // today's crunch(): 2-3 bursts of noise band-passed between 1500 and 3100 Hz (Q 1.4), 50 ms each
  const nowBite = (v, at) => {
    const n = 2 + Math.floor(Math.random() * 2);
    for (let k = 0; k < n; k++) v.noise({ at: at + k * 0.065 + Math.random() * 0.02, f: 1500 + Math.random() * 1600, q: 1.4, dur: 0.05, vol: 0.2, attack: 0.006 });
  };
  // today's munch(): three low triangle chomps
  const nowMunch = (v, at) => { for (let k = 0; k < 3; k++) v.tone({ at: at + k * 0.09, f: 180 + k * 15, to: 120, glide: 0.035, dur: 0.05, vol: 0.12, type: "triangle", attack: 0.012 }); };

  // a soft, low nibble: a short dull tick of noise
  const nibble = (v, at, vol = 0.09) => v.noise({ at, f: 850 + Math.random() * 250, q: 2.2, dur: 0.035, vol, attack: 0.004 });

  // ASMR crunch: a cluster of tiny, soft crackle grains in the low-mid range (no bright burst),
  // each a few milliseconds long, scattered over `spread` seconds so it sounds close and textured
  const crackle = (v, at, n, spread, f, vol, q = 0.8) => {
    for (let k = 0; k < n; k++) {
      const r = Math.random();
      v.noise({ at: at + Math.pow(Math.random(), 1.6) * spread, f: f * (0.75 + 0.5 * Math.random()), q, dur: 0.004 + 0.009 * r, vol: vol * (0.45 + 0.55 * Math.random()), attack: 0.0015 });
    }
  };
  // a soft, rounded "body" under a bite: the cheeks, not the seed
  const body = (v, at, vol = 0.05, f = 420) => v.noise({ at, f, q: 0.9, dur: 0.05, vol, attack: 0.008 });

  // a gentler crackle for the softened Cosy Crunch: slower attacks and longer, rounder grains
  const softCrackle = (v, at, n, spread, f, vol, attack, dmin, dspan, q = 1) => {
    for (let k = 0; k < n; k++) {
      v.noise({ at: at + Math.pow(Math.random(), 1.6) * spread, f: f * (0.8 + 0.4 * Math.random()), q, dur: dmin + dspan * Math.random(), vol: vol * (0.5 + 0.5 * Math.random()), attack });
    }
  };
  const softBody = (v, at, vol, f, attack = 0.012) => v.noise({ at, f, q: 0.9, dur: 0.06, vol, attack });

  window.SoundLab.addGame({
    id: "hamster-tubes",
    name: "Hamster Tubes",
    emoji: "🐹",
    group: "spotlight",
    spotlight: true,
    accent: "#f0a860",
    accent2: "#ffd6a0",
    blurb: "Jaime finds the hamsters' munching a little too grating. Round 2 (at the top) is softer ASMR-style crunching; round 1 is below. Each one plays a short feast, the way it repeats in the game. Heart your favourite.",
    events: [
      {
        id: "cozy-soft", name: "Cosy Crunch, softened (round 3)", emoji: "🌙",
        note: "Jaime: Cosy Crunch is the best but still a little too sharp. These keep it and take the edge off: less top end, slower and rounder crackles, a little lower and quieter. The round 2 original is first, to compare.",
        candidates: [
          { id: "cosy-crunch", levelKey: "hamster-tubes/munch-asmr/cosy-crunch", name: "Cosy Crunch (round 2)", desc: "The one you liked, for comparison", play: (v) => feast(v, (v, at, i) => { if (i % 6 === 5) return; crackle(v, at, 7, 0.05, 1300, 0.12); body(v, at); }, 0.2) },
          { id: "softer", name: "Cosy Crunch, softer", desc: "The same crunch with the sharp edge taken off", play: (v) => feast(v, (v, at, i) => { if (i % 6 === 5) return; softCrackle(v, at, 7, 0.055, 1000, 0.12, 0.004, 0.008, 0.01, 0.9); softBody(v, at, 0.05, 380); }, 0.2) },
          { id: "softest", name: "Cosy Crunch, softest", desc: "Rounder and hushed: barely any crackle edge at all", play: (v) => feast(v, (v, at, i) => { if (i % 6 === 5) return; softCrackle(v, at, 6, 0.06, 780, 0.12, 0.007, 0.012, 0.014, 1.1); softBody(v, at, 0.045, 340, 0.015); }, 0.22) },
          { id: "warm", name: "Cosy Crunch, warm", desc: "Softer crackles over a deeper, cosier chew", play: (v) => feast(v, (v, at, i) => { if (i % 6 === 5) return; softCrackle(v, at, 7, 0.05, 900, 0.1, 0.005, 0.01, 0.012, 1); softBody(v, at, 0.08, 290, 0.014); }, 0.21) },
        ],
      },
      {
        id: "munch-asmr", name: "Hamsters eating, round 2: soft ASMR crunch", emoji: "🎧",
        note: "Jaime liked Soft Nibble best, but wants it to still sound like real crunching and munching: close, soft and cosy (think ASMR), never grating. Each crunch here is lots of tiny soft crackles instead of one bright burst. Soft Nibble is first, to compare.",
        candidates: [
          { id: "soft-nibble", levelKey: "hamster-tubes/munch/soft-nibble", name: "Soft Nibble (round 1 pick)", desc: "Round 1's favourite, for comparison", play: (v) => feast(v, (v, at, i) => nibble(v, at, i % 2 ? 0.07 : 0.1), 0.18) },
          { id: "cosy-crunch", name: "Cosy Crunch", desc: "Soft crackly crunches with a round, close-up body", play: (v) => feast(v, (v, at, i) => { if (i % 6 === 5) return; crackle(v, at, 7, 0.05, 1300, 0.12); body(v, at); }, 0.2) },
          { id: "crispy-oat", name: "Crispy Oat", desc: "A finer, fizzier crunch, like a dry oat flake", play: (v) => feast(v, (v, at) => crackle(v, at, 11, 0.07, 1900, 0.07, 0.7), 0.24) },
          { id: "cheeky-chew", name: "Cheeky Chew", desc: "Crunch, then a soft chew, crunch, chew", play: (v) => feast(v, (v, at, i) => { if (i % 2 === 0) crackle(v, at, 6, 0.045, 1100, 0.11); else v.noise({ at, filter: "lowpass", f: 600, q: 0.7, dur: 0.07, vol: 0.07, attack: 0.018 }); }, 0.17) },
          { id: "whisper-crunch", name: "Whisper Crunch", desc: "The softest: a hushed, breathy little crunch", play: (v) => feast(v, (v, at) => { crackle(v, at, 6, 0.06, 900, 0.1, 1); v.noise({ at, filter: "lowpass", f: 1400, q: 0.5, dur: 0.09, vol: 0.03, attack: 0.02 }); }, 0.22) },
          { id: "nibble-crackle", name: "Nibble & Crackle", desc: "Soft Nibble with a few tiny crackles on top", play: (v) => feast(v, (v, at, i) => { nibble(v, at, i % 2 ? 0.07 : 0.1); crackle(v, at + 0.008, 3, 0.03, 1600, 0.06); }, 0.18) },
          { id: "sunflower-seeds", name: "Sunflower Seeds", desc: "A tiny snap of a shell, then a soft crunch of the seed", play: (v) => feast(v, (v, at, i) => { if (i % 4 === 3) return; v.noise({ at, f: 2300, q: 2.5, dur: 0.006, vol: 0.07, attack: 0.001 }); crackle(v, at + 0.03, 5, 0.05, 1150, 0.1); body(v, at + 0.03, 0.035); }, 0.21) },
        ],
      },
      {
        id: "munch", name: "Hamsters eating (round 1)", emoji: "🌻",
        note: "Plays over and over while the hamsters eat at the end of a level (about three seconds), so it needs to stay gentle.",
        candidates: [
          { id: "now", now: true, name: "Current", desc: "Today's sound: bright crunchy bursts, plus the low chomp as they arrive", play: (v) => { nowMunch(v, 0); feast(v, (v, at, i) => { if (i % 2 === 1) nowBite(v, at); }, 0.11); } },
          { id: "soft-nibble", name: "Soft Nibble", desc: "Quiet, dull little nibbles, like a seed between tiny teeth", play: (v) => feast(v, (v, at, i) => nibble(v, at, i % 2 ? 0.07 : 0.1), 0.18) },
          { id: "seed-crunch", name: "Tiny Seed Crunch", desc: "A small crisp crunch, much shorter and quieter than today", play: (v) => feast(v, (v, at) => { v.noise({ at, f: 3200, to: 2200, q: 2.5, dur: 0.022, vol: 0.06, attack: 0.002 }); v.noise({ at: at + 0.045, f: 2800, to: 1900, q: 2.5, dur: 0.02, vol: 0.045, attack: 0.002 }); }, 0.3) },
          { id: "nom-squeak", name: "Nom-Nom Squeak", desc: "Soft nibbles with a happy little squeak now and then", play: (v) => feast(v, (v, at, i) => { nibble(v, at, 0.08); if (i % 4 === 2) v.tone({ at: at + 0.03, f: 1500, to: 1950, glide: 0.06, dur: 0.08, vol: 0.035, type: "sine", attack: 0.01 }); }, 0.18) },
          { id: "chubby-cheeks", name: "Chubby Cheeks", desc: "A muffled, round chomp, like cheeks full of snacks", play: (v) => feast(v, (v, at) => { v.tone({ at, f: 240, to: 160, glide: 0.05, dur: 0.07, vol: 0.09, type: "triangle", lp: 900, attack: 0.008 }); v.noise({ at, f: 650, q: 1.2, dur: 0.04, vol: 0.04, attack: 0.004 }); }, 0.24) },
          { id: "wood-nibble", name: "Wooden Nibble", desc: "Soft little marimba taps, like nibbling a wooden chew", play: (v) => { const notes = [N.E5, N.G5, N.D5, N.A5]; feast(v, (v, at, i) => v.bell({ at, f: notes[i % 4], vol: 0.05, parts: INST.marimba, wet: 0.15 }), 0.2); } },
          { id: "kalimba-nom", name: "Kalimba Nom", desc: "Soft nibbles, with a warm thumb-piano note every few bites", play: (v) => feast(v, (v, at, i) => { nibble(v, at, 0.075); if (i % 4 === 0) v.bell({ at: at + 0.02, f: [N.C6, N.E6, N.G6][(i / 4) % 3], vol: 0.06, parts: INST.kalimba, wet: 0.25 }); }, 0.18) },
        ],
      },
    ],
  });
})();
