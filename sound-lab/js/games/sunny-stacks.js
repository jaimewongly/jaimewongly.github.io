/* Sunny Stacks (repo: word-grid) - sound candidates.
 * "Now" copies word-grid/js/sound.js (Sound.tok, found, thud, tick, stamp), called from js/game.js.
 * The game also runs everything through a gentle low-pass at 7000 Hz, which barely changes these sounds
 * and is left out here.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's tone(): a quick attack, then a fade over "decay"; a pitch glide reaches "to" at 60% of the decay
  const T = (v, o) => {
    const attack = o.attack || 0.005;
    v.tone({ at: o.at || 0, f: o.freq, to: o.to, glide: o.to ? o.decay * 0.6 : undefined, type: o.type || "sine", dur: attack + o.decay, vol: o.gain, attack });
  };
  // the game's noise(): starts at full volume and fades over "decay"
  const Nz = (v, o) => v.noise({ at: o.at || 0, dur: o.decay, vol: o.gain, attack: 0.001, filter: o.type || "bandpass", f: o.freq, q: o.q || 1 });
  // the game's bell(): the note plus a quiet, slightly out-of-tune overtone
  const BELL = (v, freq, at, gain, decay) => {
    gain = gain || 0.16; decay = decay || 1.1;
    T(v, { freq, at, attack: 0.008, decay, gain });
    T(v, { freq: freq * 2.76, at, attack: 0.004, decay: decay * 0.35, gain: gain * 0.18 });
  };
  const NOTE = (s) => 523.25 * Math.pow(2, s / 12); // from C5

  // a three-letter path, the tok pitch the game uses for the third tile
  const TOK_F = 420 * Math.pow(2, (2 * 1.5) / 12);

  const nowFound = (v) => { BELL(v, NOTE(12), 0, 0.15); BELL(v, NOTE(16), 0.06, 0.12); };
  const nowStamp = (v, at) => {
    T(v, { freq: 120, to: 55, at, decay: 0.18, gain: 0.35 });
    Nz(v, { at, decay: 0.09, gain: 0.22, type: "lowpass", freq: 900 });
    Nz(v, { at: at + 0.005, decay: 0.03, gain: 0.08, type: "bandpass", freq: 2500, q: 2 });
  };
  const deskBell = (v, at, f, vol) => v.bell({ at, f: f || N.E6, vol: vol || 0.1, parts: INST.triangle, len: 0.8, wet: 0.3 });

  window.SoundLab.addGame({
    id: "sunny-stacks",
    name: "Sunny Stacks",
    emoji: "📚",
    group: "puzzle",
    repo: "word-grid",
    accent: "#f0c47c",
    accent2: "#2f5d46",
    blurb: "Swiping words in a sunny library. Today: wooden toks as you trace, warm chimes for words, a soft thud, clock ticks and a rubber stamp on your library card. No music.",
    events: [
      {
        id: "tok", name: "Tile traced", emoji: "🔤",
        note: "Plays for every tile you add to a word, so it repeats a lot. It climbs a little higher as the word grows; this is the third tile.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's wooden tok with a tiny click", play: (v) => {
            T(v, { freq: TOK_F * 1.6, to: TOK_F, type: "triangle", decay: 0.07, gain: 0.22 });
            Nz(v, { decay: 0.025, gain: 0.07, freq: TOK_F * 3, q: 4 });
          } },
          { id: "wood-block", name: "Little Wood Block", desc: "A round, hollow knock on a wooden block", play: (v) => {
            v.bell({ f: TOK_F * 2, vol: 0.14, parts: INST.marimba, len: 0.5 });
            v.noise({ f: 3200, dur: 0.02, vol: 0.05, q: 2, attack: 0.001 });
          } },
          { id: "page-flick", name: "Page Flick", desc: "A soft flick of a book page", play: (v) => {
            v.noise({ f: 4200, to: 2400, dur: 0.06, vol: 0.12, q: 0.8, attack: 0.004 });
            v.tone({ f: 1250, to: 1000, dur: 0.04, vol: 0.03, attack: 0.002 });
          } },
          { id: "kalimba-step", name: "Kalimba Step", desc: "A warm little thumb-piano note", play: (v) => v.bell({ f: TOK_F * 1.6, vol: 0.12, parts: INST.kalimba, len: 0.35, wet: 0.15 }) },
        ],
      },
      {
        id: "found", name: "Word found", emoji: "✅",
        note: "Plays for every good word of 3 to 5 letters. Also the little 'hello' when you turn sound on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two warm chimes", play: nowFound },
          { id: "desk-bell", name: "Library Desk Bell", desc: "A friendly 'ding' from the front desk", play: (v) => deskBell(v, 0) },
          { id: "glock-pair", name: "Glockenspiel Pair", desc: "Two bright little bell notes going up", play: (v) => { v.bell({ f: N.C6, vol: 0.1, parts: INST.glock, len: 0.7, wet: 0.3 }); v.bell({ at: 0.07, f: N.G6, vol: 0.08, parts: INST.glock, len: 0.8, wet: 0.3 }); } },
          { id: "harp-pluck", name: "Harp Pluck", desc: "Two gentle harp notes, like turning a page", play: (v) => { v.bell({ f: N.G5, vol: 0.12, parts: INST.harp, len: 0.8, wet: 0.3 }); v.bell({ at: 0.08, f: N.C6, vol: 0.1, parts: INST.harp, len: 0.9, wet: 0.3 }); } },
        ],
      },
      {
        id: "found-big", name: "Long word (6+ letters)", emoji: "🌟",
        note: "Plays instead of the usual chime for words of 6 letters or more.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's rising four-chime run", play: (v) => [7, 12, 16, 19].forEach((s, i) => BELL(v, NOTE(s), i * 0.07, 0.14, 1.3)) },
          { id: "harp-run", name: "Harp Run", desc: "A sweep up the harp strings", play: (v) => [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => v.bell({ at: i * 0.055, f, vol: 0.11, parts: INST.harp, wet: 0.35 })) },
          { id: "music-box-run", name: "Music-Box Run", desc: "A tinkly music-box flourish", play: (v) => [N.G5, N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.09, parts: INST.musicBox, wet: 0.35 })) },
          { id: "desk-bell-double", name: "Ding-Ding Bell", desc: "Two happy taps on the desk bell", play: (v) => { deskBell(v, 0, N.E6, 0.1); deskBell(v, 0.14, N.A6, 0.09); } },
        ],
      },
      {
        id: "rare", name: "Rare word 💎", emoji: "💎",
        note: "A sparkle that plays on top of the word chime when you find a rare word. Each one here includes the normal chime.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's chime plus a quick glittering run", play: (v) => {
            nowFound(v);
            [24, 28, 31, 36, 40].forEach((s, i) => T(v, { freq: NOTE(s), at: 0.12 + i * 0.045, attack: 0.003, decay: 0.4, gain: 0.08 }));
          } },
          { id: "gem-twinkle", name: "Gem Twinkle", desc: "A few twinkly high bells, like a sparkle", play: (v) => {
            nowFound(v);
            [N.E7, N.B6, N.G7].forEach((f, i) => v.bell({ at: 0.14 + i * 0.07, f, vol: 0.04, parts: INST.triangle, len: 0.5, wet: 0.5 }));
          } },
          { id: "magic-dust", name: "Magic Dust", desc: "A soft shimmer that floats down", play: (v) => {
            nowFound(v);
            v.noise({ at: 0.1, filter: "highpass", f: 6000, dur: 0.35, vol: 0.05, attack: 0.05 });
            [N.C8, N.G7, N.E7, N.C7].forEach((f, i) => v.bell({ at: 0.12 + i * 0.05, f, vol: 0.04, parts: INST.celesta, wet: 0.5 }));
          } },
        ],
      },
      {
        id: "thud", name: "Not a word", emoji: "🙅",
        note: "Plays for 'not a word', 'too short', 'already found' and 'not on the board'.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's soft low thud (very quiet on phones)", play: (v) => {
            T(v, { freq: 140, to: 70, decay: 0.16, gain: 0.3 });
            Nz(v, { decay: 0.06, gain: 0.08, type: "lowpass", freq: 400 });
          } },
          { id: "shush", name: "Librarian's Shh", desc: "A soft, kind 'shhh' from the reading room", play: (v) => v.noise({ filter: "highpass", f: 2800, dur: 0.24, vol: 0.09, attack: 0.04 }) },
          { id: "book-bump", name: "Book Bump", desc: "A muffled bump of a closed book", play: (v) => {
            v.tone({ f: 620, to: 380, glide: 0.06, dur: 0.09, vol: 0.14, attack: 0.002 });
            v.noise({ f: 1500, dur: 0.04, vol: 0.08, q: 1, attack: 0.001 });
          } },
          { id: "gentle-hmm", name: "Gentle Hmm", desc: "A soft two-note 'hm-mm', like 'not quite'", play: (v) => {
            v.tone({ f: N.E5, dur: 0.1, vol: 0.09, type: "triangle", lp: 1500, attack: 0.01 });
            v.tone({ at: 0.11, f: N.C5, dur: 0.16, vol: 0.09, type: "triangle", lp: 1500, attack: 0.01 });
          } },
        ],
      },
      {
        id: "tick", name: "Clock ticking (last 10 seconds)", emoji: "⏰",
        note: "One per second in the last 10 seconds, alternating tick and tock. Here: a tick, then a tock.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's tick-tock clock", play: (v) => [true, false].forEach((hi, i) => {
            const at = i * 0.5;
            Nz(v, { at, decay: 0.022, gain: 0.35, type: "bandpass", freq: hi ? 3000 : 2300, q: 5 });
            T(v, { at, freq: hi ? 1900 : 1500, decay: 0.035, gain: 0.08 });
          }) },
          { id: "wood-clock", name: "Wooden Clock", desc: "A hollow wooden tick-tock", play: (v) => [N.A5, N.E5].forEach((f, i) => {
            v.bell({ at: i * 0.5, f: f * 2, vol: 0.1, parts: INST.marimba, len: 0.3 });
            v.noise({ at: i * 0.5, f: 3500, dur: 0.015, vol: 0.05, q: 3, attack: 0.001 });
          }) },
          { id: "pocket-watch", name: "Pocket Watch", desc: "A tiny, tinkly watch tick", play: (v) => [N.E7, N.B6].forEach((f, i) => {
            v.noise({ at: i * 0.5, f: 5000, dur: 0.015, vol: 0.1, q: 4, attack: 0.001 });
            v.bell({ at: i * 0.5, f, vol: 0.025, parts: INST.glock, len: 0.15 });
          }) },
        ],
      },
      {
        id: "stamp", name: "Library card stamped (game over)", emoji: "📮",
        note: "Plays once when the round ends and the card gets stamped. The game waits about 0.4 s for the stamp animation; here it plays right away.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's low rubber-stamp thump (soft on phones)", play: (v) => nowStamp(v, 0) },
          { id: "ka-chunk", name: "Ka-Chunk", desc: "A crisp date-stamp 'ka-chunk'", play: (v) => {
            v.noise({ f: 2200, dur: 0.03, vol: 0.12, q: 2, attack: 0.001 });
            v.tone({ at: 0.06, f: 520, to: 260, glide: 0.08, dur: 0.12, vol: 0.16, attack: 0.002 });
            v.noise({ at: 0.06, f: 1400, dur: 0.07, vol: 0.14, q: 1, attack: 0.001 });
          } },
          { id: "stamp-ding", name: "Stamp and Ding", desc: "A soft stamp, then a cheerful desk bell", play: (v) => {
            v.tone({ f: 480, to: 260, glide: 0.08, dur: 0.12, vol: 0.14, attack: 0.002 });
            v.noise({ f: 1500, dur: 0.06, vol: 0.12, q: 1, attack: 0.001 });
            deskBell(v, 0.2, N.A6, 0.1);
          } },
          { id: "double-stamp", name: "Thump-Thump", desc: "Two quick, friendly stamps, done!", play: (v) => [0, 0.16].forEach((at, i) => {
            v.tone({ at, f: 560 - i * 80, to: 300, glide: 0.06, dur: 0.1, vol: 0.14, attack: 0.002 });
            v.noise({ at, f: 1800, dur: 0.05, vol: 0.12, q: 1.2, attack: 0.001 });
          }) },
        ],
      },
    ],
  });
})();
