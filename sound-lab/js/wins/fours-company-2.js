/* Four's Company, round 2: Jaime was lukewarm on round 1 (sung ta-da, confetti marimba, brass band).
 * Four new directions, each built on "four": four friends, four groups (Peach, Mint, Sky, Berry), a party.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;
  const rnd = (i, s) => (((i + 1) * (s || 7919)) % 1000) / 1000;

  // a glass: bright, quick, slightly out-of-tune partials (two glasses touching = two of these a hair apart)
  const GLASS = [[1, 1, 0.9], [2.32, 0.4, 0.5], [4.25, 0.18, 0.25], [6.7, 0.07, 0.12]];
  const glass = (v, at, f, vol) => { v.noise({ at, f: 6000, dur: 0.01, vol: vol * 0.5, q: 1.5, attack: 0.001 }); v.bell({ at, f, vol, parts: GLASS, attack: 0.0015, wet: 0.35 }); };
  const clink = (v, at, f, vol) => { glass(v, at, f, vol); glass(v, at + 0.012, f * 1.04, vol * 0.7); };
  // a cork: a round "pop" and the fizz after it
  const cork = (v, at, vol) => {
    v.tone({ at, f: 620, to: 260, glide: 0.04, dur: 0.07, vol, attack: 0.001 });
    v.noise({ at, f: 1200, dur: 0.03, vol: vol * 0.8, q: 0.8, attack: 0.001 });
    for (let i = 0; i < 40; i++) v.noise({ at: at + 0.08 + rnd(i) * 1.6, f: 3500 + rnd(i, 433) * 2500, dur: 0.006, vol: vol * 0.12 * (1 - rnd(i) * 0.6), q: 2, attack: 0.001 });
  };
  // a vibraphone: soft mallet, long ring, a gentle wobble in loudness (two notes a hair apart beat slowly)
  const VIBES = [[1, 1, 2.2], [4, 0.25, 0.5], [10, 0.05, 0.12]];
  const vibes = (v, at, f, vol) => { v.bell({ at, f, vol, parts: VIBES, attack: 0.004, wet: 0.4 }); v.bell({ at, f: f + 5, vol: vol * 0.6, parts: [[1, 1, 2]], attack: 0.004, wet: 0.4 }); };
  // an upright bass pluck, a brushed snare, a soft cymbal (band-passed: high-pass noise bursts can click)
  const bass = (v, at, f, vol) => { v.tone({ at, f, dur: 0.4, vol, type: "triangle", lp: 700, attack: 0.006 }); v.noise({ at, filter: "lowpass", f: 400, dur: 0.03, vol: vol * 0.4, attack: 0.001 }); };
  const brush = (v, at, vol) => v.noise({ at, f: 3200, dur: 0.14, vol, q: 0.4, attack: 0.012 });
  const cymbal = (v, at, vol, dur) => { v.noise({ at, f: 6500, dur: dur || 1.4, vol, q: 0.6, attack: 0.003, wet: 0.4 }); v.noise({ at, f: 3800, dur: (dur || 1.4) * 0.6, vol: vol * 0.5, q: 0.7, attack: 0.003, wet: 0.4 }); };
  const kick = (v, at, vol) => { v.tone({ at, f: 120, to: 50, glide: 0.08, dur: 0.22, vol, attack: 0.002 }); };
  const snare = (v, at, vol) => { v.noise({ at, f: 1900, dur: 0.12, vol, q: 0.5, attack: 0.001 }); v.tone({ at, f: 220, to: 180, dur: 0.08, vol: vol * 0.5, attack: 0.001 }); };
  // a bright, warm chord stab: two detuned saws per note through a soft low-pass (a game-show organ)
  const stab = (v, at, notes, vol, dur) => notes.forEach((f) => { [-7, 7].forEach((d) => v.tone({ at, f, detune: d, dur: dur || 0.35, vol, type: "sawtooth", lp: 2300, attack: 0.008, wet: 0.25 })); });
  // claps: each clap is three tiny bursts close together; a crowd is lots of them, uneven
  const clap = (v, at, vol) => [0, 0.009, 0.018].forEach((d, k) => v.noise({ at: at + d, f: 1200 + k * 300, dur: 0.025, vol: vol * (k === 2 ? 1 : 0.6), q: 0.9, attack: 0.001, wet: 0.3 }));
  const applause = (v, at, dur, n, vol) => { for (let i = 0; i < n; i++) clap(v, at + rnd(i, 557) * dur, vol * (0.5 + rnd(i, 89) * 0.5) * (1 - 0.5 * rnd(i, 557))); };
  // a party popper: a snap, a rising squeak, and confetti settling
  const popper = (v, at, f, vol) => {
    v.noise({ at, f: 2000, dur: 0.025, vol, q: 0.7, attack: 0.001 });
    v.tone({ at: at + 0.01, f, to: f * 1.6, glide: 0.08, dur: 0.1, vol: vol * 0.35, attack: 0.003, lp: 3000 });
    v.noise({ at: at + 0.05, f: 5000, to: 3000, glide: 0.6, dur: 0.6, vol: vol * 0.18, q: 0.5, attack: 0.05, wet: 0.3 });
  };
  // a party blower (a kazoo-ish buzz with a wobble)
  const blower = (v, at, f, dur, vol) => v.tone({ at, f, dur, vol, type: "sawtooth", lp: 1500, attack: 0.02, vib: [6, f * 0.02], wet: 0.2 });

  window.SL_WINS.push({
    id: "fours-company-2", name: "Four's Company, round 2", emoji: "🎊",
    note: "Four new directions, each built on 'four': four friends raising a glass, a little jazz band, a game-show win, and a party with poppers.",
    candidates: [
      { id: "four-friends-cheers", name: "Four Friends Cheers", desc: "Four glasses clink in turn, higher each time, a cork pops, it fizzes, and a warm vibraphone chord rings", play: (v) => {
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => clink(v, i * 0.17, f, 0.05));
        cork(v, 0.8, 0.12);
        [N.C5, N.E5, N.G5, N.B5, N.D6].forEach((f, i) => vibes(v, 0.95 + i * 0.05, f, 0.055));
        clink(v, 1.4, N.G6, 0.04);
      } },
      { id: "jazz-club", name: "Jazz Club Ta-Da", desc: "A walking bass, brushed drums, a vibraphone run, then a jazzy chord and a soft cymbal", play: (v) => {
        [N.C3, N.E3, N.G3, N.A3, N.Bb3, N.A3, N.G3, N.E3].forEach((f, i) => { bass(v, i * 0.17, f, 0.12); brush(v, i * 0.17, i % 2 ? 0.05 : 0.03); });
        [N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6].forEach((f, i) => vibes(v, 0.7 + i * 0.07, f, 0.04));
        bass(v, 1.36, N.C2 * 2, 0.14);
        [N.E4, N.A4, N.D5, N.G5, N.C6].forEach((f) => vibes(v, 1.36, f, 0.05));
        cymbal(v, 1.36, 0.04, 1.8);
      } },
      { id: "game-show", name: "Game Show Winner", desc: "A drum fill, four chord hits climbing, one for each group, then a big final chord, a cymbal and applause", play: (v) => {
        [0, 0.07, 0.14, 0.21].forEach((t, i) => snare(v, t, 0.05 + i * 0.015));
        [[N.C4, N.E4, N.G4], [N.D4, N.F4, N.A4], [N.E4, N.G4, N.B4], [N.F4, N.A4, N.C5]].forEach((ch, i) => { const t = 0.3 + i * 0.2; stab(v, t, ch, 0.03, 0.18); kick(v, t, 0.12); });
        kick(v, 1.15, 0.16); snare(v, 1.15, 0.09);
        stab(v, 1.15, [N.C4, N.G4, N.C5, N.E5, N.G5], 0.028, 1.3);
        cymbal(v, 1.15, 0.06, 1.6);
        applause(v, 1.3, 1.6, 45, 0.05);
      } },
      { id: "party-poppers", name: "Party Poppers", desc: "Four party poppers go off, one per group, blowers toot 'ta-da!', and everyone claps and cheers", play: (v) => {
        [700, 820, 960, 1120].forEach((f, i) => popper(v, i * 0.2, f, 0.12));
        blower(v, 0.9, N.G4, 0.14, 0.05); blower(v, 1.06, N.C5, 0.5, 0.05); blower(v, 1.06, N.E5, 0.5, 0.035);
        [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: 1.1 + i * 0.05, f, vol: 0.04, parts: INST.glock, wet: 0.35 }));
        applause(v, 1.2, 1.6, 50, 0.055);
      } },
    ],
  });
})();
