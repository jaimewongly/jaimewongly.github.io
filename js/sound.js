// Tiny sound effects made with the browser's built-in synthesizer,
// so the game needs no audio files.
const Sfx = {
  ctx: null,
  muted: localStorage.getItem('mossandpip.muted') === '1',

  wake() {
    if (this.ctx && (this.ctx.__stale || this.ctx.state === 'closed' || this.ctx.state === 'interrupted')) {
      try { this.ctx.close().catch(() => {}); } catch (e) { /* ignore */ }
      this.ctx = null; this._bus = null;
    }
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },


  // Everything plays through one master volume, a gentle compressor so fanfares never get harsh,
  // and a safety limiter for the peaks: the loudness standard shared by all the games
  // (hub notes: volume-standard.md).
  volume: 0.6525,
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
    localStorage.setItem('mossandpip.muted', m ? '1' : '0');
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

  _step: 0,
  step() {
    this._step = (this._step + 1) % 2;
    this.tone(this._step ? 300 : 260, 0.05, { type: 'triangle', vol: 0.05 });
  },
  bonk() { this.tone(160, 0.09, { type: 'square', vol: 0.03, slideTo: 110 }); },
  swap() {
    this.tone(500, 0.08, { type: 'triangle', vol: 0.07, slideTo: 800 });
    this.tone(800, 0.08, { type: 'triangle', vol: 0.06, delay: 0.07, slideTo: 500 });
  },
  chirp() { this.tone(1200, 0.06, { type: 'sine', vol: 0.05, slideTo: 1600 }); },
  stay() { this.tone(700, 0.08, { type: 'triangle', vol: 0.07 }); this.tone(520, 0.1, { type: 'triangle', vol: 0.07, delay: 0.08 }); },
  come() { this.tone(520, 0.08, { type: 'triangle', vol: 0.07 }); this.tone(780, 0.1, { type: 'triangle', vol: 0.07, delay: 0.08 }); },
  click() { this.tone(660, 0.05, { type: 'triangle', vol: 0.06 }); },
  plate() { this.tone(420, 0.06, { type: 'square', vol: 0.025 }); },
  gate() {
    this.tone(330, 0.12, { type: 'triangle', vol: 0.07 });
    this.tone(494, 0.16, { type: 'triangle', vol: 0.07, delay: 0.1 });
  },
  lantern() {
    [784, 988, 1175, 1568].forEach((f, i) =>
      this.tone(f, 0.18, { type: 'sine', vol: 0.056, delay: i * 0.07 }));
  },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      this.tone(f, 0.25, { type: 'triangle', vol: 0.067, delay: i * 0.09 }));
    this.tone(1568, 0.5, { type: 'sine', vol: 0.045, delay: 0.5 });
  },
};

// Phones pause (or "interrupt") audio when you leave the page, and sometimes it never comes back.
// So the context is marked stale when the page is hidden, and the next tap or key press resumes it,
// or builds a fresh one (with its master volume and the rest) if it is stale, interrupted or closed.
document.addEventListener('visibilitychange', () => { if (document.hidden && Sfx.ctx) Sfx.ctx.__stale = true; });
['pointerdown', 'touchend', 'keydown'].forEach((ev) => document.addEventListener(ev, () => Sfx.wake(), { capture: true, passive: true }));
