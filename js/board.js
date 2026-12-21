/* Circuit Trace: draws a board on a canvas (green circuit board, copper traces, gold pads with printed
   net letters, little sparks) and turns screen points into squares. Used by the game and by the how-to demo.
   Puzzle fields (from game.js): n, ends[c] = [a, b], ball[c] (where the trace starts), kit[c] (the other pad). */
class TraceBoard {
  constructor(canvas, opts = {}) {
    this.cv = canvas;
    this.g = canvas.getContext('2d');
    this.paths = [];
    this.marks = null;          // squares to softly highlight (gaps), or null
    this.cursor = -1;           // keyboard cursor square
    this.held = -1;             // pair being drawn (its end gets a soft ring)
    this.pops = {};             // pair -> time its pads last popped
    this.fx = [];               // floating sparks
    this.power = null;          // win: { t0, order: [pair...] } the glow runs along each trace in turn
    this.powered = false;       // after the win: every trace stays lit
    this.px = 300;
    this.dpr = Math.min(3, window.devicePixelRatio || 1);
    this.raf = 0;
  }
  static reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  setPuzzle(p) {
    this.p = p;
    this.paths = p.ends.map(() => []);
    this.pops = {}; this.fx = []; this.power = null; this.powered = false; this.marks = null; this.flashT = 0;
    this.draw();
  }
  setPx(css) {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    this.px = css; this.dpr = dpr;
    this.cv.style.width = this.cv.style.height = css + 'px';
    this.cv.width = this.cv.height = Math.round(css * dpr);
    this.draw();
  }
  get cell() { return this.px / this.p.n; }

  cellAt(x, y, clamp = false) {
    const r = this.cv.getBoundingClientRect(), n = this.p.n;
    let c = Math.floor(((x - r.left) / r.width) * n), w = Math.floor(((y - r.top) / r.height) * n);
    if (clamp) { c = Math.max(0, Math.min(n - 1, c)); w = Math.max(0, Math.min(n - 1, w)); }
    else if (c < 0 || w < 0 || c >= n || w >= n) return -1;
    return w * n + c;
  }
  centre(i) { const n = this.p.n, s = this.cell; return [((i % n) + 0.5) * s, (((i / n) | 0) + 0.5) * s]; }

  connected(c) {
    const P = this.paths[c], [a, b] = this.p.ends[c];
    return P.length > 1 && ((P[0] === a && P[P.length - 1] === b) || (P[0] === b && P[P.length - 1] === a));
  }

  // something moving? keep drawing every frame until it settles
  animate() {
    if (this.raf) return;
    const step = () => {
      this.raf = 0;
      const busy = this.draw();
      if (busy) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
  pop(c) { this.pops[c] = performance.now(); this.animate(); }
  sparks(i, count = 3, gold = false) {
    if (TraceBoard.reduced) return;
    const [x, y] = this.centre(i), t = performance.now();
    for (let k = 0; k < count; k++) this.fx.push({ x: x + (Math.random() - 0.5) * this.cell * 0.6, y: y - this.cell * 0.2, t: t + k * 90, life: 800 + Math.random() * 300, s: 0.11 + Math.random() * 0.06, gold, dx: (Math.random() - 0.5) * 0.5 });
    this.animate();
  }
  tickBlinks() { /* pads don't blink; the friends above the board do it in CSS */ }

  draw() {
    const g = this.g, p = this.p, C = Art.PCB;
    if (!p) return false;
    const n = p.n, s = this.cell, now = performance.now();
    let busy = false;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, this.px, this.px);
    // the green board, with a faint silkscreen grid between squares
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      g.fillStyle = (r + c) % 2 ? C.b : C.a;
      g.fillRect(c * s, r * s, s, s);
    }
    g.strokeStyle = C.line; g.lineWidth = 1;
    g.beginPath();
    for (let k = 1; k < n; k++) { const v = Math.round(k * s) + 0.5; g.moveTo(v, 0); g.lineTo(v, this.px); g.moveTo(0, v); g.lineTo(this.px, v); }
    g.stroke();
    // tiny silkscreen crosses at the grid corners, like a real board's fiducial marks
    g.strokeStyle = 'rgba(244, 240, 223, 0.22)'; g.lineWidth = 1;
    g.beginPath();
    for (let r = 1; r < n; r++) for (let c = 1; c < n; c++) { const x = c * s, y = r * s, k = s * 0.07; g.moveTo(x - k, y); g.lineTo(x + k, y); g.moveTo(x, y - k); g.lineTo(x, y + k); }
    g.stroke();
    // soft highlight on bare squares
    if (this.marks) {
      const pulse = TraceBoard.reduced ? 0.55 : 0.4 + 0.22 * Math.sin(now / 260);
      g.fillStyle = `rgba(255, 226, 122, ${pulse})`;
      for (const i of this.marks) { const c = i % n, r = (i / n) | 0; g.beginPath(); g.roundRect(c * s + s * 0.14, r * s + s * 0.14, s * 0.72, s * 0.72, s * 0.18); g.fill(); }
      busy = !TraceBoard.reduced;
    }
    // the printed net letter beside each pad, so pairs can be matched without colour
    p.ends.forEach((e, c) => { for (const i of e) { const [x, y] = this.centre(i); Art.netLabel(g, c, x, y, s); } });
    // traces (the glow runs from the starting pad to the other one)
    const pw = this.power;
    p.ends.forEach((_, c) => {
      const P = this.paths[c];
      if (P.length < 2) return;
      let lit = this.powered ? 1 : 0;
      if (pw) {
        const k = pw.order.indexOf(c), t = (now - pw.t0 - k * (pw.step || 110)) / 650;
        lit = Math.max(0, Math.min(1, t));
        if (t < 1) busy = true;
      }
      const pts = P.map((i) => this.centre(i));
      if (P[0] !== p.ball[c] && P[P.length - 1] === p.ball[c]) pts.reverse();
      Art.trace(g, pts, Art.PAIRS[c][1], s, lit);
    });
    // the end being drawn gets a soft ring
    if (this.held >= 0 && this.paths[this.held].length) {
      const P = this.paths[this.held], [x, y] = this.centre(P[P.length - 1]);
      g.strokeStyle = 'rgba(255, 250, 242, 0.55)'; g.lineWidth = s * 0.07;
      g.beginPath(); g.arc(x, y, s * 0.42, 0, 7); g.stroke();
    }
    // pads
    p.ends.forEach((e, c) => {
      const done = this.connected(c);
      let sc = 1;
      const pt = this.pops[c];
      if (pt && !TraceBoard.reduced) {
        const t = (now - pt) / 380;
        if (t < 1) { sc = 1 + 0.2 * Math.sin(t * Math.PI) * (1 - t * 0.4); busy = true; }
      }
      if (pw && !TraceBoard.reduced) {
        const k = pw.order.indexOf(c), t = (now - pw.t0 - k * (pw.step || 110) - 650) / 420;
        if (t > 0 && t < 1) sc *= 1 + 0.22 * Math.sin(t * Math.PI);
        if (t < 1) busy = true;
      }
      for (const i of e) {
        const [x, y] = this.centre(i);
        Art.pad(g, x, y, s * 0.27 * sc, done || this.powered, Math.max(1.4, Math.min(2, s * 0.045)));
      }
    });
    // the power comes on: one quick flat brighten over the whole board
    if (this.flashT) {
      const t = (now - this.flashT) / 650;
      if (t < 1) { g.fillStyle = `rgba(255, 246, 196, ${0.5 * (1 - t) * (1 - t)})`; g.fillRect(0, 0, this.px, this.px); busy = true; }
      else this.flashT = 0;
    }
    // keyboard cursor
    if (this.cursor >= 0) {
      const c = this.cursor % n, r = (this.cursor / n) | 0;
      g.strokeStyle = '#fffaf2'; g.lineWidth = Math.max(2, s * 0.07); g.setLineDash([s * 0.14, s * 0.1]);
      g.beginPath(); g.roundRect(c * s + 3, r * s + 3, s - 6, s - 6, s * 0.16); g.stroke(); g.setLineDash([]);
    }
    // floating sparks
    this.fx = this.fx.filter((f) => now - f.t < f.life);
    for (const f of this.fx) {
      const t = (now - f.t) / f.life;
      if (t < 0) { busy = true; continue; }
      g.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      Art.spark(g, f.x + f.dx * s * t, f.y - s * 0.9 * t, s * f.s * 1.3 * (0.8 + 0.4 * Math.min(1, t * 4)), f.gold ? '#ffe27a' : '#fffaf2', Math.max(0.8, s * 0.022));
      g.globalAlpha = 1;
      busy = true;
    }
    return busy;
  }
}
