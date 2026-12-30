/* Yarn Paws: draws a board on a canvas (squares, yarns, kittens and balls, little effects)
   and turns screen points into squares. Used by the game and by the how-to demo. */
class YarnBoard {
  constructor(canvas, opts = {}) {
    this.cv = canvas;
    this.g = canvas.getContext('2d');
    this.shapes = !!opts.shapes;
    this.paths = [];
    this.marks = null;          // squares to softly highlight (gaps), or null
    this.cursor = -1;           // keyboard cursor square
    this.held = -1;             // colour being drawn (its head gets a soft ring)
    this.pops = {};             // colour -> time its kitten last popped
    this.fx = [];               // floating hearts and sparkles
    this.blinks = {};           // colour -> time a blink ends
    this.cheer = null;          // win wave: { t0, order: [colour...] }
    this.sprites = {};
    this.px = 300;
    this.dpr = Math.min(3, window.devicePixelRatio || 1);
    this.raf = 0;
    this.nextBlink = performance.now() + 2500;
  }
  static reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  setPuzzle(p) {
    this.p = p;
    this.paths = p.ends.map(() => []);
    this.pops = {}; this.fx = []; this.cheer = null; this.marks = null;
    this.draw();
  }
  setPx(css) {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    this.px = css; this.dpr = dpr;
    this.cv.style.width = this.cv.style.height = css + 'px';
    this.cv.width = this.cv.height = Math.round(css * dpr);
    this.sprites = {};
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

  // a cached little picture of a piece, drawn at the screen's real pixel size
  sprite(kind, c, mood) {
    const s = Math.max(8, Math.round(this.cell * 0.92 * this.dpr));
    const key = kind + c + mood + (this.shapes ? 's' : '') + s;
    let cv = this.sprites[key];
    if (!cv) {
      cv = this.sprites[key] = document.createElement('canvas');
      cv.width = cv.height = s;
      const g = cv.getContext('2d');
      g.scale(s / 40, s / 40);
      const col = Art.YARN[c][1];
      if (kind === 'k') Art.kitten(g, Art.FURS[this.p.fur[c]], col, mood);
      else Art.ball(g, col, this.shapes ? c : -1);
    }
    return cv;
  }

  // the knitted blanket under everything, cached per size: rows of v stitches in a soft shade of each patch, and
  // a little running-stitch seam where the patches meet
  blanket() {
    const n = this.p.n, s = this.cell, W = Math.round(this.px * this.dpr), key = n + ':' + W;
    if (this._bk && this._bk.key === key) return this._bk.cv;
    const cv = document.createElement('canvas'); cv.width = cv.height = W;
    const g = cv.getContext('2d'); g.scale(this.dpr, this.dpr);
    const A = ['#fff4e4', '#f8e8d1'], V = [null, '#f1dcbf'];   // the stitches only on the darker patches, so empty squares stay clean
    const cols = Math.max(2, Math.round(s / 11)), rows = Math.max(2, Math.round(s / 9.5));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const k = (r + c) % 2, x0 = c * s, y0 = r * s;
      g.fillStyle = A[k]; g.beginPath(); g.roundRect(x0 + 1, y0 + 1, s - 2, s - 2, s * 0.14); g.fill();
      if (!V[k]) continue;
      g.save(); g.beginPath(); g.roundRect(x0 + 2.5, y0 + 2.5, s - 5, s - 5, s * 0.12); g.clip();
      g.strokeStyle = V[k]; g.lineWidth = Math.max(1, s * 0.035); g.lineCap = 'round'; g.lineJoin = 'round';
      const dx = s / cols, dy = s / rows, hw = dx * 0.3, hh = dy * 0.32;
      g.beginPath();
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const cx = x0 + (i + 0.5) * dx, cy = y0 + (j + 0.5) * dy;
        g.moveTo(cx - hw, cy - hh); g.lineTo(cx, cy + hh); g.lineTo(cx + hw, cy - hh);
      }
      g.stroke(); g.restore();
    }
    // seams between patches: a dashed brown thread, faint
    g.strokeStyle = 'rgba(122, 78, 50, 0.34)'; g.lineWidth = Math.max(0.8, s * 0.025); g.setLineDash([s * 0.08, s * 0.07]);
    g.beginPath();
    for (let i = 1; i < n; i++) { g.moveTo(i * s, 3); g.lineTo(i * s, this.px - 3); g.moveTo(3, i * s); g.lineTo(this.px - 3, i * s); }
    g.stroke(); g.setLineDash([]);
    this._bk = { key, cv };
    return cv;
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
  hearts(i, count = 3, gold = false) {
    if (YarnBoard.reduced) return;
    const [x, y] = this.centre(i), t = performance.now();
    for (let k = 0; k < count; k++) this.fx.push({ x: x + (Math.random() - 0.5) * this.cell * 0.6, y: y - this.cell * 0.2, t: t + k * 90, life: 900 + Math.random() * 300, s: 0.11 + Math.random() * 0.06, gold, dx: (Math.random() - 0.5) * 0.5 });
    this.animate();
  }
  tickBlinks(now) {
    if (YarnBoard.reduced || !this.p || now < this.nextBlink) return;
    this.nextBlink = now + 1800 + Math.random() * 2600;
    const K = this.p.ends.length, c = Math.floor(Math.random() * K);
    if (!this.connected(c)) { this.blinks[c] = now + 140; this.animate(); }
  }

  draw() {
    const g = this.g, p = this.p;
    if (!p) return false;
    const n = p.n, s = this.cell, now = performance.now();
    let busy = false;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, this.px, this.px);
    // knitted squares (glow-up 5): a patchwork blanket of two creams, each patch knitted in little v stitches,
    // painted once per size into a cached layer
    g.drawImage(this.blanket(), 0, 0, this.px, this.px);
    // soft highlight on bare squares
    if (this.marks) {
      const pulse = YarnBoard.reduced ? 0.6 : 0.45 + 0.25 * Math.sin(now / 260);
      g.fillStyle = `rgba(255, 143, 184, ${pulse})`;
      for (const i of this.marks) { const c = i % n, r = (i / n) | 0; g.beginPath(); g.roundRect(c * s + s * 0.12, r * s + s * 0.12, s * 0.76, s * 0.76, s * 0.2); g.fill(); }
      busy = !YarnBoard.reduced;
    }
    // a soft round cushion in the yarn's colour under each kitten and ball, so pairs are easy to match
    // (glow-up 5: a plump pouf with a deeper rim and a stitched seam, so the pieces sit on something)
    p.ends.forEach((e, c) => {
      const col = Art.YARN[c][1], gr = /^(Pear|Clover|Lagoon|Plum)$/.test(Art.YARN[c][0]) ? 0.08 : 0;   // the strong greens and magenta go a step paler, so every pouf looks as pale
      const top = Art.mix(col, '#fff6ea', 0.74 + gr), rim = Art.mix(col, '#fff6ea', 0.46 + gr);
      for (const i of e) {
        const [x, y] = this.centre(i);
        g.fillStyle = rim; g.beginPath(); g.ellipse(x, y + s * 0.035, s * 0.455, s * 0.44, 0, 0, 7); g.fill();
        g.strokeStyle = Art.mix(col, Art.OUT, 0.35); g.lineWidth = Math.max(0.8, s * 0.022); g.stroke();
        g.fillStyle = top; g.beginPath(); g.arc(x, y - s * 0.01, s * 0.4, 0, 7); g.fill();
        g.strokeStyle = rim; g.lineWidth = Math.max(0.8, s * 0.022); g.setLineDash([s * 0.05, s * 0.045]);
        g.beginPath(); g.arc(x, y - s * 0.01, s * 0.35, 0, 7); g.stroke(); g.setLineDash([]);
      }
    });
    // yarns
    const cheer = this.cheer;
    p.ends.forEach((_, c) => {
      const P = this.paths[c];
      if (P.length < 2) return;
      let glow = 0;
      if (cheer) { const k = cheer.order.indexOf(c), t = (now - cheer.t0 - k * (cheer.step || 130)) / 700; if (t > 0 && t < 1) { glow = Math.sin(t * Math.PI); busy = true; } else if (t <= 0) busy = true; }
      Art.strand(g, P.map((i) => this.centre(i)), Art.YARN[c][1], s, glow);
    });
    // the end being drawn gets a soft ring
    if (this.held >= 0 && this.paths[this.held].length) {
      const P = this.paths[this.held], [x, y] = this.centre(P[P.length - 1]);
      g.strokeStyle = 'rgba(122, 78, 50, 0.25)'; g.lineWidth = s * 0.08;
      g.beginPath(); g.arc(x, y, s * 0.42, 0, 7); g.stroke();
    }
    // pieces
    p.ends.forEach(([a, b], c) => {
      const done = this.connected(c);
      for (const [i, kind] of [[p.ball[c], 'b'], [p.kit[c], 'k']]) {
        let mood = 'calm';
        if (kind === 'k') {
          if (done) mood = 'happy';
          else if (this.blinks[c] > now) { mood = 'blink'; busy = true; }
          if (cheer) mood = 'happy';
        }
        const img = this.sprite(kind, c, mood);
        let sc = 1;
        const pt = this.pops[c];
        if (pt && !YarnBoard.reduced) {
          const t = (now - pt) / 380;
          if (t < 1) { sc = 1 + 0.22 * Math.sin(t * Math.PI) * (1 - t * 0.4); busy = true; }
        }
        if (cheer && !YarnBoard.reduced) {
          const k = cheer.order.indexOf(c), t = (now - cheer.t0 - k * (cheer.step || 130)) / 520;
          if (t > 0 && t < 1) sc *= 1 + 0.25 * Math.sin(t * Math.PI);
          if (t < 1) busy = true;
        }
        const [x, y] = this.centre(i), w = s * 0.92 * sc;
        g.drawImage(img, x - w / 2, y - w / 2 - (kind === 'k' ? (sc - 1) * s * 0.3 : 0), w, w);
      }
    });
    // keyboard cursor
    if (this.cursor >= 0) {
      const c = this.cursor % n, r = (this.cursor / n) | 0;
      g.strokeStyle = '#e2679a'; g.lineWidth = Math.max(2, s * 0.07); g.setLineDash([s * 0.14, s * 0.1]);
      g.beginPath(); g.roundRect(c * s + 3, r * s + 3, s - 6, s - 6, s * 0.16); g.stroke(); g.setLineDash([]);
    }
    // floating hearts
    this.fx = this.fx.filter((f) => now - f.t < f.life);
    for (const f of this.fx) {
      const t = (now - f.t) / f.life;
      if (t < 0) { busy = true; continue; }
      g.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      Art.heart(g, f.x + f.dx * s * t, f.y - s * 0.9 * t, s * f.s * (0.8 + 0.4 * Math.min(1, t * 4)), f.gold ? '#ffd84d' : '#ff8fb8', Math.max(0.8, s * 0.025));
      g.globalAlpha = 1;
      busy = true;
    }
    return busy;
  }
}
