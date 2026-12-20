/* Parcel Post (repo: parcel-post) - sound candidates.
 * "Now" copies parcel-post/js/sound.js (window.SND), as called from parcel-post/js/game.js.
 * The game runs everything through a 5 kHz low-pass, so the "Now" tones get lp: 5000.
 * Its noise plays at a random speed (0.8 to 1.2x) each time; here it plays at normal speed.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's own note table and win scale
  const G = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, D6: 1174.66, E6: 1318.5, G4: 392, C4: 261.63 };
  const SCALE = [G.C5, G.D5, G.E5, G.G5, G.A5, G.C6, G.D6, G.E6];

  // the game's tone() and noise(), translated to the lab's voice
  const pt = (v, o) => {
    const dur = o.dur || 0.12;
    v.tone({ at: o.t || 0, f: o.f0, to: o.f1 && o.f1 !== o.f0 ? o.f1 : undefined, glide: dur * 0.8, dur, vol: o.vol || 0.5,
      type: o.type || "sine", attack: o.attack || 0.008, lp: 5000 });
  };
  const pn = (v, o) => {
    const dur = o.dur || 0.12;
    v.noise({ at: o.t || 0, f: o.from || 2000, to: o.to || 2000, glide: dur, dur, vol: o.vol || 0.05, q: o.q || 1,
      filter: o.type || "bandpass", attack: Math.min(0.02, dur * 0.3) });
  };

  // the game's sounds, so events that share parts stay identical
  const nowTick = (v, area) => { pt(v, { f0: 900 + Math.min(18, area) * 45, dur: 0.04, vol: 0.09, type: "triangle", attack: 0.002 }); pn(v, { dur: 0.03, from: 4200, to: 3600, vol: 0.03, q: 1.2 }); };
  const nowWrap = (v, right) => {
    pn(v, { dur: 0.09, from: 2600, to: 5200, vol: 0.09, q: 0.7 });
    pn(v, { t: 0.07, dur: 0.08, from: 4200, to: 2400, vol: 0.06, q: 0.9 });
    pt(v, { f0: 330, f1: 520, t: 0.02, dur: 0.1, vol: 0.18, attack: 0.004 });
    if (right) {
      pt(v, { f0: G.E5 * 2, t: 0.1, dur: 0.32, vol: 0.06, type: "triangle", attack: 0.004 });
      pt(v, { f0: G.A5 * 2, t: 0.16, dur: 0.36, vol: 0.05, type: "triangle", attack: 0.004 });
    }
  };
  const nowBow = (v, t, k) => { const f = SCALE[k % SCALE.length] * (k >= SCALE.length ? 2 : 1); pt(v, { f0: f * 0.9, f1: f * 1.6, t, dur: 0.08, vol: 0.12, attack: 0.003 }); pt(v, { f0: f * 2, t: t + 0.02, dur: 0.12, vol: 0.03, type: "triangle", attack: 0.002 }); };

  // a crisp paper crinkle: a few quick little rustles
  const crinkle = (v, at, vol, n) => { for (let i = 0; i < (n || 3); i++) v.noise({ at: at + i * 0.025, f: 3000 + ((i * 1700) % 2600), dur: 0.025, vol: (vol || 0.08) * (1 - i * 0.15), q: 1.6, attack: 0.002 }); };

  window.SoundLab.addGame({
    id: "parcel-post",
    name: "Parcel Post",
    emoji: "📦",
    group: "new",
    repo: "parcel-post",
    accent: "#8fbdf0",
    accent2: "#f3dfc0",
    blurb: "Wrapping parcels at Mabel's post office. Today's sounds are soft paper crinkles and plucks, with bows and a postmark at the win. No background music.",
    events: [
      {
        id: "tick", name: "Parcel grows a square", emoji: "📏",
        note: "Plays each time the box you're dragging grows or shrinks, so it repeats a lot. It climbs as the box grows: this is a 4-square box.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft paper tick", play: (v) => nowTick(v, 4) },
          { id: "crisp-paper", name: "Crisp Paper", desc: "A tiny crisp rustle of brown paper", play: (v) => { v.noise({ f: 3800, to: 3000, dur: 0.03, vol: 0.12, q: 1.4, attack: 0.002 }); v.tone({ f: 1080, dur: 0.03, vol: 0.03, type: "triangle", attack: 0.002 }); } },
          { id: "string-pluck", name: "String Pluck", desc: "A teeny pluck of parcel string", play: (v) => v.bell({ f: 1080, vol: 0.07, parts: INST.kalimba, len: 0.12, attack: 0.002 }) },
          { id: "kraft-tap", name: "Kraft Tap", desc: "A light wooden tap on the counter", play: (v) => v.bell({ f: 1080, vol: 0.1, parts: INST.marimba, len: 0.2, attack: 0.002 }) },
        ],
      },
      {
        id: "wrap", name: "Wrap a parcel", emoji: "🎁",
        note: "Plays when you let go and the parcel isn't the right size (yet). With pink hints on, the gentle 'boop' plays too.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's crinkly fold and a little pluck", play: (v) => nowWrap(v, false) },
          { id: "paper-fold", name: "Paper Fold", desc: "A neat crinkle as the paper folds", play: (v) => { crinkle(v, 0, 0.1, 4); v.tone({ at: 0.02, f: 620, to: 760, glide: 0.05, dur: 0.08, vol: 0.08, attack: 0.004, lp: 2400 }); } },
          { id: "soft-pat", name: "Soft Pat", desc: "A papery 'pat' as you press it shut", play: (v) => { v.noise({ filter: "lowpass", f: 2600, to: 1200, dur: 0.07, vol: 0.16, q: 0.8, attack: 0.004 }); v.tone({ f: 700, to: 560, glide: 0.04, dur: 0.06, vol: 0.08, attack: 0.003 }); } },
          { id: "tape-strip", name: "Tape Strip", desc: "A quick little strip of sticky tape", play: (v) => { for (let i = 0; i < 5; i++) v.noise({ at: i * 0.016, f: 2600 + i * 350, dur: 0.018, vol: 0.08, q: 2, attack: 0.001 }); } },
        ],
      },
      {
        id: "wrap-right", name: "Parcel is just right", emoji: "✅",
        note: "Plays when a parcel holds exactly one stamp and is the right size.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's fold, pluck and two bright notes", play: (v) => nowWrap(v, true) },
          { id: "ribbon-ting", name: "Ribbon Ting", desc: "A paper crinkle and two glockenspiel notes", play: (v) => { crinkle(v, 0, 0.08); v.bell({ at: 0.06, f: N.E6, vol: 0.06, parts: INST.glock, len: 0.6, wet: 0.3 }); v.bell({ at: 0.13, f: N.A6, vol: 0.055, parts: INST.glock, len: 0.6, wet: 0.35 }); } },
          { id: "tied-up", name: "Tied with String", desc: "A fold, then a warm two-note pluck", play: (v) => { crinkle(v, 0, 0.07); v.bell({ at: 0.05, f: N.E5, vol: 0.13, parts: INST.kalimba, wet: 0.25 }); v.bell({ at: 0.12, f: N.A5, vol: 0.12, parts: INST.kalimba, wet: 0.25 }); } },
          { id: "stamp-ok", name: "Stamped OK", desc: "A soft rubber-stamp 'thup' and a ding", play: (v) => { v.noise({ filter: "lowpass", f: 1800, to: 700, dur: 0.06, vol: 0.18, q: 0.8, attack: 0.003 }); v.tone({ f: 600, to: 420, glide: 0.04, dur: 0.06, vol: 0.08, attack: 0.002 }); v.bell({ at: 0.06, f: N.A5, vol: 0.06, parts: INST.triangle, len: 0.6, wet: 0.35 }); } },
        ],
      },
      {
        id: "unwrap", name: "Unwrap / start over", emoji: "📭",
        note: "Plays when you tap a parcel to unwrap it, and on restart.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's swish going down", play: (v) => { pn(v, { dur: 0.16, from: 4600, to: 1400, vol: 0.08, q: 0.8 }); pt(v, { f0: 620, f1: 360, dur: 0.12, vol: 0.12, attack: 0.004 }); } },
          { id: "untie", name: "Untie", desc: "A string slipping loose, going down", play: (v) => { v.noise({ f: 2200, to: 4400, dur: 0.1, vol: 0.08, q: 1.2, attack: 0.02 }); v.tone({ f: N.A5, to: N.E5, glide: 0.1, dur: 0.12, vol: 0.06, type: "triangle", lp: 2400 }); } },
          { id: "paper-open", name: "Paper Open", desc: "A soft crinkle as the paper opens", play: (v) => { crinkle(v, 0, 0.08, 4); v.noise({ at: 0.04, f: 1800, to: 900, dur: 0.1, vol: 0.06, q: 0.8, attack: 0.02 }); } },
        ],
      },
      {
        id: "tap", name: "Undo", emoji: "↩️",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's light high tick", play: (v) => pt(v, { f0: 1300, dur: 0.035, vol: 0.07, type: "triangle", attack: 0.002 }) },
          { id: "pencil-tap", name: "Pencil Tap", desc: "A tiny pencil tap on the counter", play: (v) => v.noise({ f: 3400, dur: 0.025, vol: 0.12, q: 2, attack: 0.001 }) },
          { id: "wood-tock", name: "Little Tock", desc: "A soft wooden 'tock'", play: (v) => v.bell({ f: N.E6, vol: 0.06, parts: INST.marimba, len: 0.25 }) },
        ],
      },
      {
        id: "boop", name: "Not right (pink hint)", emoji: "🩷",
        note: "With pink hints on, plays on top of the wrap sound when a parcel breaks a rule.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's gentle low boop (phones barely play it)", play: (v) => pt(v, { f0: 240, f1: 190, t: 0.04, dur: 0.24, vol: 0.2, attack: 0.02 }) },
          { id: "hmm", name: "Hmm?", desc: "Two soft notes stepping down", play: (v) => { v.tone({ f: N.E5, dur: 0.12, vol: 0.09, type: "triangle", lp: 1800 }); v.tone({ at: 0.13, f: N.C5, dur: 0.2, vol: 0.09, type: "triangle", lp: 1800 }); } },
          { id: "mabel-squeak", name: "Mabel's Squeak", desc: "A tiny puzzled mouse squeak", play: (v) => v.tone({ f: 1400, to: 1100, glide: 0.12, dur: 0.15, vol: 0.06, attack: 0.01, vib: [18, 30] }) },
        ],
      },
      {
        id: "hint", name: "Mabel's hint", emoji: "🐭",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two soft notes", play: (v) => { pt(v, { f0: G.G5, dur: 0.18, vol: 0.07, type: "triangle" }); pt(v, { f0: G.C6, t: 0.1, dur: 0.28, vol: 0.07, type: "triangle" }); } },
          { id: "squeak-idea", name: "Squeak of an Idea", desc: "A little mouse 'eep!' and a twinkle", play: (v) => { v.tone({ f: 1300, to: 1700, glide: 0.06, dur: 0.08, vol: 0.05, attack: 0.008 }); v.bell({ at: 0.08, f: N.G6, vol: 0.05, parts: INST.glock, len: 0.6, wet: 0.35 }); } },
          { id: "counter-bell", name: "Counter Bell", desc: "A soft 'ding' of the post office bell", play: (v) => v.bell({ f: N.C6, vol: 0.06, parts: INST.softBell, len: 0.6, wet: 0.35 }) },
        ],
      },
      {
        id: "bow", name: "Bows pop on (win)", emoji: "🎀",
        note: "At the win, a bow pops onto each parcel, each one a note higher. This plays three in a row.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's little rising pops", play: (v) => [0, 1, 2].forEach((k) => nowBow(v, k * 0.13, k)) },
          { id: "ribbon-pop", name: "Ribbon Pop", desc: "A round little pop per bow", play: (v) => [0, 1, 2].forEach((k) => v.tone({ at: k * 0.13, f: SCALE[k], to: SCALE[k] * 2, glide: 0.03, dur: 0.06, vol: 0.12, attack: 0.002 })) },
          { id: "bow-bells", name: "Bow Bells", desc: "A tiny music-box note per bow", play: (v) => [0, 1, 2].forEach((k) => v.bell({ at: k * 0.13, f: SCALE[k], vol: 0.1, parts: INST.musicBox, len: 0.6, wet: 0.3 })) },
        ],
      },
      {
        id: "finale", name: "Postmark and finale", emoji: "📮",
        note: "The end of the win: the postmark lands, then envelopes flutter.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft low thump, then a twinkly run", play: (v) => {
            pt(v, { f0: 150, f1: 70, dur: 0.2, vol: 0.34, attack: 0.004 });
            pn(v, { dur: 0.1, from: 1400, to: 500, vol: 0.12, q: 0.6, type: "lowpass" });
            const t = 0.25, run = [G.C5, G.E5, G.G5, G.C6, G.E6, G.D6, G.C6, G.G5, G.C6];
            run.forEach((f, i) => pt(v, { f0: f, t: t + i * 0.085, dur: 0.3, vol: 0.06, type: "triangle", attack: 0.006 }));
            pt(v, { f0: G.C4, t, dur: 0.5, vol: 0.08, type: "triangle" });
            pt(v, { f0: G.G4, t: t + 0.34, dur: 0.6, vol: 0.06, type: "triangle" });
          } },
          { id: "stamp-flutter", name: "Stamp and Flutter", desc: "A rubber stamp 'ka-thunk', then fluttering bells", play: (v) => {
            v.noise({ filter: "lowpass", f: 2000, to: 700, dur: 0.08, vol: 0.22, q: 0.8, attack: 0.002 });
            v.tone({ f: 520, to: 300, glide: 0.05, dur: 0.08, vol: 0.12, attack: 0.002 });
            [N.C6, N.E6, N.G6, N.E6, N.C7].forEach((f, i) => v.bell({ at: 0.22 + i * 0.09, f, vol: 0.06, parts: INST.glock, wet: 0.4 }));
            for (let i = 0; i < 5; i++) v.noise({ at: 0.25 + i * 0.12, f: 2600, to: 1800, dur: 0.06, vol: 0.04, q: 1, attack: 0.02 });
          } },
          { id: "post-office-chime", name: "Post Office Chime", desc: "A thump, then a warm music-box tune", play: (v) => {
            v.tone({ f: 600, to: 380, glide: 0.04, dur: 0.07, vol: 0.12, attack: 0.002 });
            v.noise({ filter: "lowpass", f: 1600, to: 600, dur: 0.07, vol: 0.16, q: 0.8, attack: 0.002 });
            [[N.G5, 0.2], [N.C6, 0.34], [N.E6, 0.48], [N.D6, 0.62], [N.G6, 0.8]].forEach(([f, at]) => v.bell({ at, f, vol: 0.1, parts: INST.musicBox, len: 0.6, wet: 0.35 }));
          } },
          { id: "special-delivery", name: "Special Delivery", desc: "A bright bicycle-bell 'ring ring' and a chord", play: (v) => {
            [0, 0.14].forEach((at) => { v.bell({ at, f: N.A6, vol: 0.05, parts: INST.triangle, len: 0.4 }); v.bell({ at: at + 0.04, f: N.A6, vol: 0.04, parts: INST.triangle, len: 0.4 }); });
            [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: 0.35 + i * 0.04, f, vol: 0.09, parts: INST.kalimba, wet: 0.35 }));
          } },
        ],
      },
    ],
  });
})();
