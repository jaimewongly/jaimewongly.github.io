/* Sunny Slice Pizzeria (repo: sunny-slice-pizzeria, branch "rush") - sound candidates.
 * "Now" copies the Sfx object in sunny-slice-pizzeria/js/core.js, as called from js/rush.js,
 * js/core.js (buttons), js/days.js and js/shop.js. Sfx.chop() is never called, so it is left out.
 * The background music (Music in core.js) is not here.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's Sfx.tone: 10 ms attack, pitch slide over the whole length
  const t = (v, f, dur, o) => {
    o = o || {};
    v.tone({ at: o.delay || 0, f, to: o.slideTo, glide: dur, dur, type: o.type || "sine", vol: o.vol || 0.12, attack: 0.01 });
  };
  // the game's Sfx.noise: band-passed noise (Q 1) with a straight-line fade.
  // synth.js fades on a curve instead, so the tail is a little shorter here.
  const n = (v, dur, vol, at, f) => v.noise({ at: at || 0, dur, vol, f: f || 1200, q: 1, attack: 0.001 });
  // the game's Sfx.coin(i)
  const coin = (v, i) => { t(v, 1046 + i * 60, 0.08, { type: "square", vol: 0.03, delay: i * 0.05 }); t(v, 1568 + i * 60, 0.1, { type: "square", vol: 0.025, delay: i * 0.05 + 0.05 }); };
  // a bright little cash-register coin
  const ching = (v, at, f, vol) => v.bell({ at, f, vol: vol || 0.05, parts: [[1, 1, 0.3], [2.4, 0.5, 0.15], [4.1, 0.25, 0.08]] });

  window.SoundLab.addGame({
    id: "sunny-slice-pizzeria",
    name: "Sunny Slice Pizzeria",
    emoji: "🍕",
    group: "big",
    repo: "sunny-slice-pizzeria",
    accent: "#ef5b5b",
    accent2: "#ffc94d",
    blurb: "A hectic pizza rush with Chef Rory the lion: dough, toppings, beeping ovens and hungry animal customers. Today it's quick beeps and swishes over a background tune (music not included here).",
    events: [
      {
        id: "click", name: "Button / give an order", emoji: "👆",
        note: "Every button, and each job you tap for Rory to do. Plays constantly.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's short soft blip", play: (v) => t(v, 660, 0.05, { type: "triangle", vol: 0.06 }) },
          { id: "paw-tap", name: "Paw Tap", desc: "A soft, padded little tap", play: (v) => { v.tone({ f: 900, to: 650, glide: 0.03, dur: 0.05, vol: 0.08, attack: 0.003 }); v.noise({ f: 2500, dur: 0.02, vol: 0.04, q: 1.5, attack: 0.001 }); } },
          { id: "ticket", name: "Order Ticket", desc: "A tiny bell, like an order slip clipped up", play: (v) => v.bell({ f: N.A6, vol: 0.05, parts: INST.glock, len: 0.15 }) },
          { id: "wood-tap", name: "Pizza Peel", desc: "A light knock on a wooden pizza peel", play: (v) => v.bell({ f: N.D6, vol: 0.1, parts: INST.marimba, len: 0.22 }) },
        ],
      },
      {
        id: "nope", name: "Can't do that", emoji: "🙅",
        note: "Too many jobs queued, paws full, a locked button.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low buzzy beep", play: (v) => t(v, 200, 0.12, { type: "square", vol: 0.03 }) },
          { id: "uh-uh", name: "Uh-uh", desc: "Two soft notes going down", play: (v) => { v.tone({ f: N.E5, dur: 0.08, vol: 0.08, type: "triangle", lp: 2000, attack: 0.008 }); v.tone({ at: 0.09, f: N.C5, dur: 0.12, vol: 0.08, type: "triangle", lp: 2000, attack: 0.008 }); } },
          { id: "pan-tok", name: "Pan Tok-Tok", desc: "Two dull wooden knocks", play: (v) => [N.C6, N.A5].forEach((f, i) => v.bell({ at: i * 0.09, f, vol: 0.09, parts: INST.marimba, len: 0.2 })) },
        ],
      },
      {
        id: "squish", name: "Start the dough", emoji: "🫓",
        note: "Picking a dough size. The pitch wobbles a bit each time; this is a middle one.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low falling squish", play: (v) => t(v, 210, 0.08, { vol: 0.06, slideTo: 120 }) },
          { id: "dough-slap", name: "Dough Slap", desc: "A soft slap of dough on the counter", play: (v) => { v.noise({ f: 1800, dur: 0.05, vol: 0.1, q: 1, attack: 0.002 }); v.tone({ f: 650, to: 420, glide: 0.05, dur: 0.07, vol: 0.06, attack: 0.003 }); } },
          { id: "knead", name: "Knead Knead", desc: "Two squishy presses", play: (v) => [0, 0.1].forEach((at) => v.noise({ at, f: 900, to: 2200, dur: 0.08, vol: 0.1, q: 3, attack: 0.01 })) },
        ],
      },
      {
        id: "plop", name: "Pick up / put down pizza", emoji: "🫳",
        note: "Taking dough, putting a pizza on a table, taking it out of the oven. Pitch changes a little by step; this is a middle one. Plays a lot.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft falling boop", play: (v) => t(v, 420 + 2 * 50, 0.07, { vol: 0.08, slideTo: 300 }) },
          { id: "soft-plonk", name: "Soft Plonk", desc: "A pizza set down gently", play: (v) => { v.tone({ f: 850, to: 580, glide: 0.05, dur: 0.07, vol: 0.09, attack: 0.003 }); v.noise({ f: 2400, dur: 0.02, vol: 0.05, q: 1.5, attack: 0.001 }); } },
          { id: "pop-up", name: "Bubble Pop", desc: "A round little 'bwop'", play: (v) => v.tone({ f: 550, to: 1000, glide: 0.05, dur: 0.07, vol: 0.09, attack: 0.004 }) },
          { id: "kalimba-plunk", name: "Kalimba Plunk", desc: "A short warm thumb-piano note", play: (v) => v.bell({ f: N.A5, vol: 0.09, parts: INST.kalimba, len: 0.25 }) },
        ],
      },
      {
        id: "swish", name: "Swish (cancel / bin)", emoji: "💨",
        note: "Clearing Rory's job list, or throwing a pizza away.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's quick soft whoosh", play: (v) => n(v, 0.09, 0.05, 0, 1150) },
          { id: "towel-flick", name: "Towel Flick", desc: "A quick flick of a kitchen towel", play: (v) => v.noise({ f: 1500, to: 4500, glide: 0.08, dur: 0.1, vol: 0.12, q: 1.2, attack: 0.01 }) },
          { id: "swoosh-down", name: "Swoosh Away", desc: "A whoosh that falls away", play: (v) => { v.noise({ f: 3500, to: 1200, glide: 0.12, dur: 0.14, vol: 0.12, q: 1, attack: 0.02 }); v.tone({ f: 900, to: 600, dur: 0.1, vol: 0.02, attack: 0.01 }); } },
        ],
      },
      {
        id: "sprinkle", name: "Add a topping", emoji: "🧀",
        note: "Each topping Rory sprinkles on. Plays a lot.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tiny high tick", play: (v) => n(v, 0.05, 0.04, 0, 3500) },
          { id: "shake-shake", name: "Shake Shake", desc: "A little shaker: three soft grains", play: (v) => [0, 0.04, 0.08].forEach((at, i) => v.noise({ at, f: 4500 - i * 400, dur: 0.035, vol: 0.08, q: 2, attack: 0.002 })) },
          { id: "sprinkle-ting", name: "Sprinkle Ting", desc: "A pinch of crumbs and a tiny bell", play: (v) => { v.noise({ f: 4000, dur: 0.04, vol: 0.06, q: 1.5, attack: 0.002 }); v.bell({ at: 0.02, f: N.E7, vol: 0.025, parts: INST.glock, len: 0.15 }); } },
          { id: "cheese-rain", name: "Cheese Rain", desc: "A soft pitter of falling bits", play: (v) => { for (let i = 0; i < 5; i++) v.tone({ at: i * 0.025, f: 1800 + (i % 3) * 400, dur: 0.025, vol: 0.025, attack: 0.002 }); } },
        ],
      },
      {
        id: "sizzle", name: "Into the oven", emoji: "🔥",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's high hiss", play: (v) => n(v, 0.35, 0.025, 0, 5000) },
          { id: "oven-whoosh", name: "Oven Whoosh", desc: "A warm puff as the pizza slides in", play: (v) => { v.noise({ f: 800, to: 2600, glide: 0.2, dur: 0.25, vol: 0.09, q: 1, attack: 0.04 }); v.noise({ at: 0.1, filter: "highpass", f: 5000, dur: 0.25, vol: 0.03, attack: 0.03 }); } },
          { id: "peel-slide", name: "Peel Slide", desc: "A wooden peel scrape and a soft clunk", play: (v) => { v.noise({ f: 2000, to: 3500, glide: 0.12, dur: 0.14, vol: 0.07, q: 2, attack: 0.02 }); v.bell({ at: 0.14, f: N.G5, vol: 0.07, parts: INST.marimba, len: 0.25 }); } },
        ],
      },
      {
        id: "ding", name: "Pizza baked", emoji: "⏲️",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's high double ding", play: (v) => { t(v, 1318, 0.5, { vol: 0.045 }); t(v, 1760, 0.4, { vol: 0.023, delay: 0.02 }); } },
          { id: "oven-timer", name: "Oven Timer", desc: "A little timer bell: ding-ding", play: (v) => [0, 0.13].forEach((at) => v.bell({ at, f: N.E6, vol: 0.06, parts: INST.triangle, len: 0.45, wet: 0.2 })) },
          { id: "ready-chime", name: "Ready Chime", desc: "Two happy bell notes going up", play: (v) => { v.bell({ f: N.G5, vol: 0.07, parts: INST.glock, len: 0.5, wet: 0.25 }); v.bell({ at: 0.11, f: N.E6, vol: 0.07, parts: INST.glock, len: 0.7, wet: 0.25 }); } },
        ],
      },
      {
        id: "beep", name: "Burning warning", emoji: "🚨",
        note: "Beeps over and over while a pizza overcooks, faster and higher as it gets worse. Shown as one normal and one urgent beep.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's sharp beep, then a higher one", play: (v) => { t(v, 1175, 0.09, { type: "square", vol: 0.035 }); t(v, 1480, 0.09, { type: "square", vol: 0.035, delay: 0.35 }); } },
          { id: "soft-alarm", name: "Soft Alarm", desc: "A round 'boop', then a quicker one", play: (v) => { v.tone({ f: N.E6, dur: 0.09, vol: 0.09, type: "triangle", lp: 3000, attack: 0.006 }); v.tone({ at: 0.35, f: N.A6, dur: 0.09, vol: 0.09, type: "triangle", lp: 3000, attack: 0.006 }); } },
          { id: "worried-bell", name: "Worried Bell", desc: "A little hurry-up bell", play: (v) => { v.bell({ f: N.D6, vol: 0.06, parts: INST.glock, len: 0.15 }); v.bell({ at: 0.35, f: N.F6, vol: 0.06, parts: INST.glock, len: 0.15 }); } },
        ],
      },
      {
        id: "bell", name: "Customer arrives", emoji: "🔔",
        note: "The door bell for each new customer; also when the shop closes.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two-note doorbell", play: (v) => { t(v, 988, 0.25, { type: "triangle", vol: 0.051 }); t(v, 1318, 0.35, { type: "triangle", vol: 0.044, delay: 0.1 }); } },
          { id: "shop-bell", name: "Shop Door Bell", desc: "The jingly bell over a shop door", play: (v) => [0, 0.06, 0.12].forEach((at, i) => v.bell({ at, f: [N.A6, N.E6, N.A6][i], vol: 0.045, parts: INST.triangle, len: 0.4, wet: 0.25 })) },
          { id: "ding-dong", name: "Ding-Dong", desc: "A warm, soft ding-dong", play: (v) => { v.bell({ f: N.E6, vol: 0.07, parts: INST.softBell, len: 0.5, wet: 0.3 }); v.bell({ at: 0.2, f: N.C6, vol: 0.07, parts: INST.softBell, len: 0.7, wet: 0.3 }); } },
        ],
      },
      {
        id: "coin", name: "Pizza served", emoji: "🪙",
        note: "A happy customer pays. Buying an upgrade plays this plus the 'Hooray' below.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two quick buzzy coin blips", play: (v) => { coin(v, 0); coin(v, 1); } },
          { id: "cha-ching", name: "Cha-Ching", desc: "A cheerful little till 'ching-ching'", play: (v) => { v.noise({ f: 3000, dur: 0.03, vol: 0.06, q: 1, attack: 0.001 }); ching(v, 0.02, N.B6); ching(v, 0.1, N.E7); } },
          { id: "coin-drop", name: "Coins in the Jar", desc: "Two coins landing in a tip jar", play: (v) => { ching(v, 0, N.A6, 0.05); ching(v, 0.07, N.D7, 0.04); ching(v, 0.13, N.A6, 0.025); } },
          { id: "kalimba-thanks", name: "Kalimba Thanks", desc: "Two bright thumb-piano notes: thank you!", play: (v) => [N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.06, parts: INST.kalimba, len: 0.4, wet: 0.25 })) },
        ],
      },
      {
        id: "yay", name: "Hooray", emoji: "🔥",
        note: "A 3-in-a-row hot streak, buying an upgrade, or a day ending with fewer than 3 stars.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four quick rising notes", play: (v) => [523, 659, 784, 1046].forEach((f, i) => t(v, f, 0.22, { type: "triangle", vol: 0.08, delay: i * 0.08 })) },
          { id: "marimba-run", name: "Marimba Run", desc: "A bouncy wooden run up", play: (v) => [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.07, f, vol: 0.12, parts: INST.marimba, wet: 0.2 })) },
          { id: "bell-whoop", name: "Bell Whoop", desc: "A glittery bell run with a sparkle", play: (v) => [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: i * 0.06, f, vol: 0.06, parts: INST.glock, len: 0.5, wet: 0.3 })) },
        ],
      },
      {
        id: "meh", name: "Wrong pizza", emoji: "😕",
        note: "A customer gets the wrong order, or a raw or burnt pizza.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two low notes going down", play: (v) => { t(v, 330, 0.18, { type: "triangle", vol: 0.06 }); t(v, 262, 0.25, { type: "triangle", vol: 0.06, delay: 0.15 }); } },
          { id: "hmm-nope", name: "Hmm-Nope", desc: "A bendy, unimpressed 'hmm'", play: (v) => v.tone({ f: N.A5, to: N.E5, glide: 0.25, dur: 0.3, vol: 0.07, type: "triangle", lp: 2000, attack: 0.02, vib: [6, 8] }) },
          { id: "wobbly-bells", name: "Wobbly Bells", desc: "Two soft bells going down, a bit sad", play: (v) => [N.E6, N.C6].forEach((f, i) => v.bell({ at: i * 0.15, f, vol: 0.06, parts: INST.kalimba, len: 0.4 })) },
        ],
      },
      {
        id: "huff", name: "Customer storms off", emoji: "😤",
        note: "Someone waited too long and leaves.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's buzzy slide down", play: (v) => t(v, 300, 0.2, { type: "sawtooth", vol: 0.03, slideTo: 150 }) },
          { id: "hmph", name: "Hmph!", desc: "A little puff of a huff", play: (v) => { v.noise({ f: 1500, to: 700, dur: 0.2, vol: 0.08, q: 1.5, attack: 0.02 }); v.tone({ f: 700, to: 450, glide: 0.15, dur: 0.18, vol: 0.04, type: "triangle", lp: 1800, attack: 0.01 }); } },
          { id: "door-swing", name: "Door Swings Shut", desc: "The shop bell, a bit sadly", play: (v) => { v.bell({ f: N.C6, vol: 0.05, parts: INST.triangle, len: 0.35 }); v.bell({ at: 0.12, f: N.A5, vol: 0.05, parts: INST.triangle, len: 0.5 }); } },
        ],
      },
      {
        id: "step", name: "Rory's footsteps", emoji: "🐾",
        note: "Every step as Rory runs around the kitchen. Plays nearly non-stop; shown as three steps.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's very quiet low pats", play: (v) => [0, 0.22, 0.44].forEach((at) => t(v, 260, 0.04, { vol: 0.025, delay: at })) },
          { id: "soft-paws", name: "Soft Paws", desc: "Tiny padded paw pats", play: (v) => [0, 0.22, 0.44].forEach((at, i) => { v.noise({ at, f: i % 2 ? 2000 : 2400, dur: 0.035, vol: 0.05, q: 1.2, attack: 0.004 }); v.tone({ at, f: 700, to: 500, dur: 0.03, vol: 0.02, attack: 0.003 }); }) },
          { id: "tile-taps", name: "Kitchen Tiles", desc: "Light taps on a tiled floor", play: (v) => [0, 0.22, 0.44].forEach((at, i) => v.bell({ at, f: i % 2 ? N.D6 : N.E6, vol: 0.035, parts: INST.marimba, len: 0.1 })) },
        ],
      },
      {
        id: "win", name: "Three-star day", emoji: "⭐",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's rising fanfare with a high ring", play: (v) => { [523, 659, 784, 1046, 1318].forEach((f, i) => t(v, f, 0.25, { type: "triangle", vol: 0.068, delay: i * 0.09 })); t(v, 1568, 0.5, { vol: 0.045, delay: 0.5 }); } },
          { id: "trattoria", name: "Trattoria Tune", desc: "A bouncy, mandolin-ish little tune", play: (v) => [[N.G5, 0], [N.C6, 0.1], [N.E6, 0.2], [N.G6, 0.3], [N.E6, 0.4], [N.G6, 0.48], [N.C7, 0.6]].forEach(([f, at], i) => { v.bell({ at, f, vol: 0.07, parts: INST.harp, len: i === 6 ? 1 : 0.4, wet: 0.3 }); if (i === 6) v.bell({ at: at + 0.06, f, vol: 0.05, parts: INST.harp, wet: 0.3 }); }) },
          { id: "kitchen-party", name: "Kitchen Party", desc: "A ching, a run, and a big bell chord", play: (v) => { ching(v, 0, N.E7); [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: 0.08 + i * 0.08, f, vol: 0.1, parts: INST.kalimba, wet: 0.3 })); [N.E6, N.G6, N.C7].forEach((f) => v.bell({ at: 0.5, f, vol: 0.05, parts: INST.softBell, wet: 0.4 })); } },
        ],
      },
    ],
  });
})();
