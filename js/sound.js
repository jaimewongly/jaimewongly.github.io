// Tiny sound effects made with the browser's built-in synthesizer,
// so the game needs no audio files.
const Sfx = {
  ctx: null,
  muted: localStorage.getItem('mossandpip.muted') === '1',

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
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
    osc.connect(gain).connect(this.ctx.destination);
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
      this.tone(f, 0.18, { type: 'sine', vol: 0.07, delay: i * 0.07 }));
  },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      this.tone(f, 0.25, { type: 'triangle', vol: 0.09, delay: i * 0.09 }));
    this.tone(1568, 0.5, { type: 'sine', vol: 0.06, delay: 0.5 });
  },
};
