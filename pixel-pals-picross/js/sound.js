// Tiny sound effects made with the browser's built-in synthesizer,
// so the game needs no audio files.

// ---- The Sound Lab voice: a tiny copy of sound-lab js/synth.js (tone, noise, bell), so the
// sounds Jaime picked in the Sound Lab play here just as she heard them there. Everything goes
// into the game's own master volume (so volume, mute and the limiter still apply). The lab's small
// soft "room" (a made-up 1.4 s echo) and a 1 s noise buffer are made once per audio context and
// kept in a WeakMap, so the fresh context built after a phone wakes up gets its own.
const LAB = (function () {
  const rooms = new WeakMap();
  function room(c, dest) {
    let r = rooms.get(c);
    if (!r || r.dest !== dest) {
      const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      const verb = c.createConvolver(), soft = c.createBiquadFilter(), input = c.createGain();
      verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 5000;
      input.connect(soft).connect(verb).connect(dest);
      const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      r = { dest, input, noise };
      rooms.set(c, r);
    }
    return r;
  }
  // soft exponential envelope on a gain node
  function env(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  // optional low-pass / high-pass between a source and its gain
  function filters(c, node, o) {
    let last = node;
    if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
    if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
    return last;
  }
  // play(c, dest, fn, level, at): fn draws the sound with a voice v (v.tone / v.noise / v.bell, times
  // in seconds from the start); level turns the whole sound up or down to match the game's loudness
  function play(c, dest, fn, level, at) {
    const R = room(c, dest), t0 = c.currentTime + (at || 0);
    const dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level;
    dry.connect(dest); wet.connect(R.input);
    const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const v = {
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || "sine";
        osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        if (o.detune) osc.detune.value = o.detune;
        if (o.vib) { // a little wobble: [rate Hz, depth Hz]
          const lfo = c.createOscillator(), lg = c.createGain();
          lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
          lfo.connect(lg).connect(osc.frequency);
          lfo.start(t); lfo.stop(t + dur + 0.05);
        }
        env(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        filters(c, osc, o).connect(g);
        out(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      // a burst of filtered noise (swishes, pats, clicks)
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = R.noise;
        src.playbackRate.value = o.rate || 1;
        f.type = o.filter || "bandpass";
        f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1;
        env(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g);
        out(g, o.wet);
        src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      },
      // a few sine partials, each with its own fade: bells, glockenspiel, kalimba, marimba
      bell(o) {
        for (const [ratio, amp, decay] of o.parts) {
          if (o.f * ratio > 16000) continue; // too high to hear, skip it
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    fn(v);
  }
  // note names (Hz), as in the lab
  const N = {};
  ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
    for (let oct = 2; oct <= 8; oct++) N[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
  });
  // the lab's instrument recipes: [frequency ratio, loudness, seconds to fade]
  const INST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
  };
  return { play, N, INST };
})();

const Sfx = {
  ctx: null,
  muted: localStorage.getItem('pixelpals.muted') === '1',

  wake(fromGesture) {
    const c0 = this.ctx;
    if (c0 && (fromGesture ? (Sfx._stale || c0.__houseStuck || c0.state !== 'running') && performance.now() - (c0.__born || 0) > 1000 : c0.state === 'closed')) {
      try { this.ctx.close().catch(() => {}); } catch (e) { /* ignore */ }
      this.ctx = null; this._bus = null;
    }
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.ctx.__born = performance.now();
      const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource();
      s.buffer = b; s.connect(this.ctx.destination); s.start(0);
    }
    if (fromGesture) Sfx._stale = false;
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },


  // Everything plays through one master volume, a gentle compressor so fanfares never get harsh,
  // and a safety limiter for the peaks: the loudness standard shared by all the games
  // (hub notes: volume-standard.md).
  volume: 0.375,
  bus() {
    if (!this._bus) {
      const c = this.ctx;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.2;
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
      lim.attack.value = 0.001; lim.release.value = 0.1;
      this._bus = c.createGain();
      this._bus.gain.value = this.volume;
      this._bus.connect(comp).connect(lim).connect(c.destination);
    }
    return this._bus;
  },

  setMuted(m) {
    this.muted = m;
    localStorage.setItem('pixelpals.muted', m ? '1' : '0');
  },

  tone(freq, dur, { type = 'sine', vol = 0.12, delay = 0, slideTo = null } = {}) {
    if (this.muted) return;
    this.wake();
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.bus());
    osc.start(t);
    osc.stop(t + dur + 0.02);
  },

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (the notes start at currentTime + at). Buzzes follow their own
  // switch, not the sound switch, so a muted game still buzzes.
  buzz(kind, at = 0) {   // at = seconds from now, same as the note's start offset
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  },
  fill(step = 0) { this.tone(520 + (step % 6) * 40, 0.07, { type: 'triangle', vol: 0.09 }); },
  mark() { this.tone(330, 0.05, { type: 'square', vol: 0.03 }); },
  // the sounds Jaime picked in the Sound Lab, each matched to the loudness of the one it replaced
  // (loudest 100 ms, ear-weighted, measured through this game's output chain)
  level: { clear: 0.8511, click: 0.881, oops: 0.4315, line: 0.4217, pop: 0.4624, win: 0.7161 },
  lab(fn, level) {
    if (this.muted) return;
    this.wake();
    if (!this.ctx) return;
    LAB.play(this.ctx, this.bus(), fn, level);
  },
  // house sounds, the same in every game: a little puff of air (Puff), a tiny wooden tick (Soft Tick),
  // a round little "boop" going down (Soft Boop) and two bright glockenspiel notes (Glock Pair)
  clear() { this.lab((v) => v.noise({ filter: 'lowpass', f: 2400, to: 900, dur: 0.1, vol: 0.12, attack: 0.02 }), this.level.clear); },
  click() { this.lab((v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: 'triangle', lp: 3200, attack: 0.002 }), this.level.click); },
  oops() { this.lab((v) => v.tone({ f: 620, to: 470, glide: 0.12, dur: 0.16, vol: 0.12, type: 'triangle', lp: 1800, attack: 0.01 }), this.level.oops); },
  line() {
    const { N, INST } = LAB;
    this.lab((v) => { v.bell({ f: N.G5, vol: 0.06, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.08, f: N.C6, vol: 0.06, parts: INST.glock, wet: 0.3 }); }, this.level.line);
  },
  // twinkly bells as the picture's pixels light up, climbing along the diagonal (Sound Lab pick:
  // Twinkle Pops; its nine notes, then round again)
  pop(i) {
    const { N, INST } = LAB, f = [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7, N.D7, N.E7, N.G7][i % 9];
    this.lab((v) => v.bell({ f, vol: 0.03, parts: INST.glock, len: 0.3, wet: 0.3 }), this.level.pop);
  },
  // a soft, happy video-game fanfare: square-wave notes with the edges filed off, and a bell on the
  // last note (Sound Lab pick: Pixel Party)
  win() {
    // the fanfare's strong beats: the first note, the top of the climb, the last note with its bell
    [['medium', 0], ['light', 0.27], ['medium', 0.51]].forEach(([k, at]) => this.buzz(k, at));
    const { N, INST } = LAB;
    this.lab((v) => {
      [[N.C6, 0, 0.08], [N.E6, 0.09, 0.08], [N.G6, 0.18, 0.08], [N.C7, 0.27, 0.12], [N.G6, 0.42, 0.08], [N.C7, 0.51, 0.45]].forEach(([f, at, dur]) =>
        v.tone({ at, f, dur, vol: 0.035, type: 'square', lp: 2200, attack: 0.006 }));
      v.bell({ at: 0.51, f: N.C7, vol: 0.03, parts: INST.glock, wet: 0.4 });
    }, this.level.win);
  },
};

// Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent.
// Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown
// and swipes don't count), so once the page has been hidden or reshown, the next real tap builds a
// fresh audio context (with its master volume and the rest) and plays a silent blip to unlock it.
// (Sfx.wake() without true, from game code, only makes or resumes.) A context made in the last second is only resumed, so touchend + click don't build two.
Sfx._stale = false;
document.addEventListener('visibilitychange', () => { Sfx._stale = true; });
window.addEventListener('pageshow', () => { Sfx._stale = true; });
['touchend', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, () => Sfx.wake(true), { capture: true, passive: true }));
