// Two by Two's merge and "new friend" sounds, the ones Jaime picked in the Sound Lab
// (sound-lab js/games/double-bubble.js): Water Droplet for fish merges, Wind Chime for
// cupcake merges and Kalimba Hello when a new friend turns up. Made on the fly, no files.
// Same recipes as the lab, played through a small soft "room" and a limiter, and turned
// down to the game's gentle level.
window.FF_SOUNDS = (function () {
  "use strict";

  // Turned down to the game's gentle level: each merge sound is matched to the loudness of the
  // soft bloop/pop it replaces (loudest 50 ms, ear-weighted), and the new-friend tune sits
  // about 3 dB above a merge so it's noticed without being loud.
  const VOLUME = { fishMerge: 0.195, cupcakeMerge: 0.43, newFriend: 0.15,
    // slides (a move with no merge) sit about 11 dB under that theme's merge: heard, never tiring
    fishSwish: 0.115, fishBubble: 0.0325, fishRipple: 0.0686, cupcakePaper: 0.125, cupcakeWhisk: 0.118, cupcakeFelt: 0.104,
    // game over, matched to the three falling notes it replaced (loudest 100 ms, ear-weighted)
    gameOver: 0.359,
    // undo, matched to the soft blip it replaced
    undo: 0.355,
    // a button with no sound of its own (the house soft tap), about as loud as undo
    tap: 0.4,
    // the fish win show's chest and bubble: about as loud as a merge, so they sit under the win tune
    chestOpen: 0.17, bubblePop: 0.15 };
  // which slide sound each theme uses (all six are in the Sound Lab: swap the word to change it)
  const SLIDE = { fish: "fishSwish", cupcake: "cupcakePaper" };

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
    // undo: Rewind Pip (a house sound), a little note sliding back down
    undo: (v) => v.tone({ f: 1100, to: 700, glide: 0.08, dur: 0.1, vol: 0.08, attack: 0.008, wet: 0.2 }),
    // a button with no sound of its own: the house Soft Tick, a tiny wooden tick
    tap: (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 }),
    // game over: Sleepy Bubbles, three slow bubbles drifting down
    gameOver: (v) => [520, 400, 300].forEach((f, i) => v.tone({ at: i * 0.2, f, to: f * 1.6, glide: 0.1, dur: 0.14, vol: 0.13, attack: 0.008 })),
    // slides, fish: a soft water swish / a tiny bubble gliding up / a little ripple
    fishSwish: (v) => v.noise({ f: 500, to: 1400, q: 1.4, dur: 0.12, vol: 0.3, attack: 0.03, wet: 0.25 }),
    fishBubble: (v) => v.tone({ f: 560, to: 900, glide: 0.08, dur: 0.1, vol: 0.2, attack: 0.025, wet: 0.3 }),
    fishRipple: (v) => { v.noise({ f: 1500, to: 700, q: 1.1, dur: 0.11, vol: 0.3, attack: 0.02, wet: 0.2 });
      v.tone({ f: 640, to: 960, glide: 0.06, dur: 0.08, vol: 0.05, attack: 0.02, wet: 0.3 }); },
    // slides, cupcakes: a paper swish / two quick whisk strokes / a soft felt pat
    cupcakePaper: (v) => v.noise({ f: 2200, to: 1200, q: 0.8, dur: 0.1, vol: 0.3, attack: 0.03 }),
    cupcakeWhisk: (v) => { v.noise({ f: 3200, to: 2000, q: 1.5, dur: 0.09, vol: 0.3, attack: 0.02 });
      v.noise({ at: 0.05, f: 2600, to: 1800, q: 1.5, dur: 0.07, vol: 0.2, attack: 0.02 }); },
    cupcakeFelt: (v) => { v.tone({ f: 660, to: 560, dur: 0.08, vol: 0.2, attack: 0.015 });
      v.noise({ filter: "lowpass", f: 1800, dur: 0.06, vol: 0.1, attack: 0.01 }); },
    // the fish win show. chestOpen: the treasure chest's lid flips open, a soft wooden "thup", and a few coins
    // tinkle out. bubblePop: the crown's bubble pops, one tiny round pop.
    chestOpen: (v) => {
      v.tone({ f: 300, to: 190, glide: 0.06, dur: 0.12, vol: 0.2, attack: 0.003 });
      v.noise({ filter: "lowpass", f: 900, dur: 0.05, vol: 0.1, attack: 0.003 });
      [N.E6, N.G6, N.C7, N.G6].forEach((f, i) => v.bell({ at: 0.07 + i * 0.07, f, vol: 0.05, parts: INST.chime, len: 0.4, wet: 0.35 }));
    },
    bubblePop: (v) => {
      v.tone({ f: 820, to: 1700, glide: 0.035, dur: 0.06, vol: 0.2, attack: 0.002, wet: 0.3 });
      v.noise({ f: 3000, q: 1, dur: 0.02, vol: 0.06, attack: 0.001 });
    },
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
    const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return { ctx: c, out: comp, room, noise };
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
        let src = osc;
        if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = 0.5; osc.connect(f); src = f; }
        src.connect(g); g.connect(dry);
        if (o.wet) { const s = c.createGain(); s.gain.value = o.wet; g.connect(s).connect(wet); }
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      // filtered noise (swishes): a band of hiss whose centre sweeps from f to `to`
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = G.noise; f.type = o.filter || "bandpass"; f.Q.value = o.q || 1;
        f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
        env(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g); g.connect(dry);
        if (o.wet) { const s = c.createGain(); s.gain.value = o.wet; g.connect(s).connect(wet); }
        src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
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

  return { play, VOLUME, SLIDE };
})();
