// Double Bubble's merge and "new friend" sounds, the ones Jaime picked in the Sound Lab
// (sound-lab js/games/double-bubble.js): Water Droplet for fish merges, Wind Chime for
// cupcake merges and Kalimba Hello when a new friend turns up. Made on the fly, no files.
// Same recipes as the lab, played through a small soft "room" and a limiter, and turned
// down to the game's gentle level.
window.FF_SOUNDS = (function () {
  "use strict";

  // Turned down to the game's gentle level: each merge sound is matched to the loudness of the
  // soft bloop/pop it replaces (loudest 50 ms, ear-weighted), and the new-friend tune sits
  // about 3 dB above a merge so it's noticed without being loud.
  const VOLUME = { fishMerge: 0.195, cupcakeMerge: 0.43, newFriend: 0.15 };

  const N = { C5: 523.25, D5: 587.33, G5: 783.99, E6: 1318.51, G6: 1567.98, C7: 2093.0 };
  // bell recipes: [frequency ratio, loudness, seconds to fade]
  const INST = {
    kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
    chime: [[1, 1, 1], [2.76, 0.18, 0.35], [5.4, 0.05, 0.12]],
  };
  // pitch for a tile level: one note of a major scale per level, from the first merge (level 2)
  const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23];
  const levelPitch = (lv) => Math.pow(2, SCALE[Math.max(0, Math.min(lv - 2, SCALE.length - 1))] / 12);

  const SOUNDS = {
    // a clear plink, like a drip into a still pond
    fishMerge: (v) => v.tone({ f: 700 * v.k, to: 1500 * v.k, glide: 0.045, dur: 0.11, vol: 0.14, attack: 0.002, wet: 0.35 }),
    // three little chimes brushed by a breeze
    cupcakeMerge: (v) => [[N.E6, 0, 0.03], [N.G6, 0.055, 0.025], [N.C7, 0.12, 0.02]].forEach(([f, at, vol]) =>
      v.bell({ at, f: f * v.k * 0.5, vol, parts: INST.chime, attack: 0.015, len: 0.4, wet: 0.35 })),
    // three warm thumb-piano notes
    newFriend: (v) => [N.C5, N.D5, N.G5].forEach((f, i) => v.bell({ at: i * 0.1, f, vol: 0.14, parts: INST.kalimba, wet: 0.3 })),
  };

  // the output: a limiter, plus a short made-up echo for a little room around the notes
  function graph(c, dest) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    comp.connect(dest || c.destination);
    const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const verb = c.createConvolver(), tone = c.createBiquadFilter(), room = c.createGain();
    verb.buffer = ir; tone.type = "lowpass"; tone.frequency.value = 5000;
    room.connect(tone).connect(verb).connect(comp);
    return { ctx: c, out: comp, room };
  }

  function env(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }

  function voice(G, t0, k, level) {
    const c = G.ctx, dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level;
    dry.connect(G.out); wet.connect(G.room);
    const v = {
      k,
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || "sine";
        osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        env(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        osc.connect(g); g.connect(dry);
        if (o.wet) { const s = c.createGain(); s.gain.value = o.wet; g.connect(s).connect(wet); }
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      bell(o) {
        for (const [ratio, amp, decay] of o.parts) {
          if (o.f * ratio > 16000) continue;
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: o.vol * amp, attack: o.attack || 0.003, wet: o.wet });
        }
      },
    };
    return v;
  }

  // play one of the sounds on an audio context (the game's own, or an offline one for checks);
  // dest is the game's master output (its loudness chain), the speakers if left out
  const graphs = new WeakMap();
  function play(ctx, name, lv, when, dest) {
    if (!graphs.has(ctx)) graphs.set(ctx, graph(ctx, dest));
    const G = graphs.get(ctx);
    SOUNDS[name](voice(G, when == null ? ctx.currentTime + 0.01 : when, levelPitch(lv || 2), VOLUME[name]));
  }

  return { play, VOLUME };
})();
