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

  window.SoundLab.addGame({
    id: "hamster-tubes",
    name: "Hamster Tubes",
    emoji: "🐹",
    group: "spotlight",
    spotlight: true,
    accent: "#f0a860",
    accent2: "#ffd6a0",
    blurb: "Jaime finds the hamsters' munching a little too grating. Here's today's sound and six softer ideas. Each one plays a short feast, the way it repeats in the game. Heart your favourite.",
    events: [
      {
        id: "munch", name: "Hamsters eating", emoji: "🌻",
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
