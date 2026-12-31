/* Draws a Snowfall Stars window into an <svg> and keeps it in step with the stars and dots.
   Used by the game and by the animated how-to. Drawing units: 1 = one square.
   The window frame's top and left rails are wider: they carry the string of bulbs that count each row and column
   (2026-12-31 c; before, star pips sat on a wide cream band inside the frame). */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const PADL = 0.52, PADR = 0.52;   // the same wooden rail on all four sides (2026-12-31 d)
  const el = (tag, attrs = {}, html) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  };

  /* give neighbouring patches different colours (greedy, most-connected first) */
  function colourPatches(p) {
    const { n, reg } = p, adj = Array.from({ length: n }, () => new Set());
    for (let i = 0; i < p.N; i++) {
      const r = (i / n) | 0, c = i % n;
      for (const j of [c < n - 1 ? i + 1 : -1, r < n - 1 ? i + n : -1, (c < n - 1 && r < n - 1) ? i + n + 1 : -1, (c && r < n - 1) ? i + n - 1 : -1]) {
        if (j >= 0 && reg[j] !== reg[i]) { adj[reg[i]].add(reg[j]); adj[reg[j]].add(reg[i]); }
      }
    }
    const order = [...adj.keys()].sort((a, b) => adj[b].size - adj[a].size), col = new Array(n).fill(-1);
    const K = Art.C.regions.length;
    for (const g of order) {
      const used = new Set([...adj[g]].map((h) => col[h]));
      // start from a different colour per patch so pages don't all look alike
      for (let t = 0; t < K; t++) { const c = (g * 3 + t) % K; if (!used.has(c)) { col[g] = c; break; } }
      if (col[g] < 0) col[g] = g % K;
    }
    return col;
  }

  class StarBoard {
    /* opt: marks (show mistakes), px (rendered size of one square, for line widths), pips (default true) */
    constructor(svg, p, opt = {}) {
      this.svg = svg; this.p = p; this.marks = opt.marks !== false; this.px = opt.px || 40;
      this.pips = opt.pips !== false; this.glowing = false;
      this.stars = new Uint8Array(p.N); this.dots = new Uint8Array(p.N);
      this.joy = false; this.res = null; this.colours = colourPatches(p);
      this.build();
    }

    get sw() { return Math.max(0.045, 1.6 / this.px); }
    get padL() { return this.pips ? PADL : PADR; }

    build() {
      const { n } = this.p, svg = this.svg, L = this.padL, R = PADR;
      svg.innerHTML = '';
      svg.classList.add('sbboard');
      svg.setAttribute('viewBox', `${-L} ${-L} ${n + L + R} ${n + L + R}`);
      const rows = [];
      for (let r = 0; r < n; r++) { let s = ''; for (let c = 0; c < n; c++) s += String.fromCharCode(97 + this.p.reg[r * n + c]); rows.push(s); }
      this.rowsStr = rows;
      const map = {}; this.colours.forEach((c, g) => (map[String.fromCharCode(97 + g)] = c));
      // the cabin window: a wooden frame with snow on top and a snowy sill, sized in screen pixels
      const t = R - 0.08;
      let page = Art.windowFrame(-L + 0.04, -L + 0.04, n + R - 0.04, n + R - 0.04, t, this.sw, L - 0.08);
      // patch borders: thick wooden frames, unmistakable, a little bolder on big pages
      const bsw = Math.max(this.sw * 1.15, 2.1 / this.px);
      page += `<g class="patches">${Art.board(rows, { map, sw: bsw, glow: true })}</g>`;
      svg.appendChild(el('g', { class: 'page' }, page));
      this.gOver = el('g', { class: 'over' }); svg.appendChild(this.gOver);
      this.gPips = el('g', { class: 'pips' }); svg.appendChild(this.gPips);
      const gMarks = el('g', { class: 'marks' });
      this.cellEl = [];
      for (let i = 0; i < this.p.N; i++) {
        const g = el('g', { class: 'cell', transform: `translate(${(i % n) + 0.5} ${((i / n) | 0) + 0.5})` });
        gMarks.appendChild(g); this.cellEl.push(g); g._st = '';
      }
      svg.appendChild(gMarks);
      this.cursor = el('rect', { class: 'cursor', x: 0, y: 0, width: 0.94, height: 0.94, rx: 0.2 });
      svg.appendChild(this.cursor);
      this.gGlow = [...svg.querySelectorAll('.gp')];
      this.setGlow(this.glowing, { instant: true, force: true });
      this.update({ instant: true });
    }

    /* light the window warm from inside, patch by patch from the top (or put it out) */
    setGlow(on, o = {}) {
      if (!!on === this.glowing && !o.force) return 0;
      this.glowing = !!on;
      const n = this.p.n, top = (g) => Math.min(...this.p.regs[g].map((i) => (i / n) | 0)) + (Math.min(...this.p.regs[g].map((i) => i % n)) / n);
      const order = this.gGlow.slice().sort((a, b) => top(+a.dataset.g) - top(+b.dataset.g));
      order.forEach((g, k) => {
        if (g._an) { g._an.cancel(); g._an = null; }
        if (o.instant || StarBoard.reduced || !g.animate) { g.style.opacity = on ? 1 : 0; return; }
        g.style.opacity = on ? 1 : 0;
        g._an = g.animate([{ opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }], { duration: o.dur || 650, delay: (o.delay || 0) + k * (o.step || 110), easing: o.dur ? 'ease-in-out' : 'ease-out', fill: 'backwards' });
      });
      return order.length;
    }

    setPx(px) {
      if (Math.abs(px - this.px) < 2) return;
      this.px = px;
      const keep = [this.stars, this.dots];
      this.build();
      [this.stars, this.dots] = keep;
      for (const g of this.cellEl) g._st = null;
      this.update({ instant: true });
    }

    /* what's on the page: counts, touching stars, lines and patches over their count, patches with no room */
    check() {
      const p = this.p, { n, k, N, nb } = p, s = this.stars;
      const cnt = p.units.map((u) => u.reduce((a, i) => a + s[i], 0));
      const touch = new Uint8Array(N);
      for (let i = 0; i < N; i++) if (s[i]) for (const j of nb[i]) if (s[j]) { touch[i] = 1; touch[j] = 1; }
      const overU = cnt.map((c) => c > k);
      const bad = new Uint8Array(N);
      for (let i = 0; i < N; i++) if (s[i] && (touch[i] || p.cu[i].some((u) => overU[u]))) bad[i] = 1;
      // a square could still take a star if nothing rules it out
      const free = (i) => !s[i] && !this.dots[i] && !nb[i].some((j) => s[j]) && p.cu[i].every((u) => cnt[u] < k);
      const noRoom = [];
      for (let g = 0; g < n; g++) {
        const u = 2 * n + g, needs = k - cnt[u];
        if (needs <= 0) continue;
        const room = p.units[u].filter(free).length;
        if (room < needs) noRoom.push(g);
      }
      const placed = s.reduce((a, b) => a + b, 0);
      const done = placed === n * k && !touch.some((x) => x) && cnt.every((c) => c === k);
      return { cnt, touch, overU, bad, noRoom, placed, done, nBad: bad.reduce((a, b) => a + b, 0), full: cnt.map((c) => c === k) };
    }

    update(o = {}) {
      const p = this.p, { n, k } = p, res = this.check();
      this.res = res;
      const marks = this.marks;
      // star pips
      if (this.pips) {
        const counts = { rows: res.cnt.slice(0, n), cols: res.cnt.slice(n, 2 * n) };
        if (!marks) { counts.rows = counts.rows.map((c) => Math.min(c, k)); counts.cols = counts.cols.map((c) => Math.min(c, k)); }
        this.gPips.innerHTML = Art.counters(n, k, counts, { edge: (this.padL - 0.04) / 2, sw: this.sw * 0.8, size: 0.9 });
      }
      // outlines: red for a patch with too many, soft red + "?" for a patch with no room left
      let ov = '';
      const bsw = Math.max(this.sw * 1.5, 2.4 / this.px);
      if (marks && !this.joy) {
        for (let g = 0; g < n; g++) if (res.overU[2 * n + g]) ov += Art.regionOutline(this.rowsStr, String.fromCharCode(97 + g), Art.C.over, bsw);
        for (const g of res.noRoom) {
          const L = String.fromCharCode(97 + g);
          ov += `<g class="noroom">${Art.regionOutline(this.rowsStr, L, '#f08a99', bsw)}`;
          const cells = p.regs[g];
          const top = cells.reduce((a, b) => (((b / n) | 0) < ((a / n) | 0) || (((b / n) | 0) === ((a / n) | 0) && b % n > a % n) ? b : a));
          ov += `<g transform="translate(${(top % n) + 0.74} ${((top / n) | 0) + 0.26})"><circle r="0.2" fill="#fff4f5" stroke="#e8576b" stroke-width="${this.sw}"/><text y="0.09" text-anchor="middle" font-size="0.28" font-weight="700" fill="#c63d52" font-family="Fredoka, sans-serif">?</text></g></g>`;
        }
        // a line with too many: a soft red band
        for (let u = 0; u < 2 * n; u++) if (res.overU[u]) {
          const l = u % n;
          ov += u < n ? `<rect x="0.05" y="${l + 0.05}" width="${n - 0.1}" height="0.9" rx="0.2" fill="none" stroke="${Art.C.over}" stroke-width="${bsw}"/>`
            : `<rect x="${l + 0.05}" y="0.05" width="0.9" height="${n - 0.1}" rx="0.2" fill="none" stroke="${Art.C.over}" stroke-width="${bsw}"/>`;
        }
      }
      this.gOver.innerHTML = ov;
      // stars and dots
      for (let i = 0; i < p.N; i++) {
        const g = this.cellEl[i];
        const st = this.stars[i] ? (this.joy ? 'joy' : marks && res.bad[i] ? 'oops' : 'star') : this.dots[i] ? 'dot' : '';
        if (st === g._st) continue;
        const fresh = this.stars[i] && (g._st === '' || g._st === 'dot') && !o.instant;
        g._st = st;
        g.innerHTML = !st ? '' : st === 'dot' ? Art.dot({ r: 0.085 }) : `<g class="inner">${Art.star(st, { sw: this.sw })}</g>`;
        g.classList.remove('pop'); g.classList.remove('wob'); g.classList.toggle('oops', st === 'oops');
        if (fresh && !StarBoard.reduced) { g.getBoundingClientRect(); g.classList.add('pop'); }
        else if (st === 'oops' && !o.instant && !StarBoard.reduced) { g.getBoundingClientRect(); g.classList.add('wob'); }
      }
      return res;
    }

    setCursor(i) {
      if (i == null) { this.cursor.style.display = 'none'; return; }
      const n = this.p.n;
      this.cursor.style.display = '';
      this.cursor.setAttribute('x', (i % n) + 0.03); this.cursor.setAttribute('y', ((i / n) | 0) + 0.03);
    }

    /* a soft golden ring that pulses on some squares for a moment (the Hint button points with it) */
    flash(cells, ms = 2600) {
      const n = this.p.n, NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'flash');
      g.innerHTML = cells.map((i) => `<rect x="${(i % n) + 0.04}" y="${((i / n) | 0) + 0.04}" width="0.92" height="0.92" rx="0.2"/>`).join('');
      this.svg.appendChild(g);
      setTimeout(() => g.remove(), ms);
    }

    /* the square under a pointer, or -1 */
    cellAt(clientX, clientY) {
      const b = this.svg.getBoundingClientRect(), n = this.p.n, L = this.padL, span = n + L + PADR;
      const x = ((clientX - b.left) / b.width) * span - L, y = ((clientY - b.top) / b.height) * span - L;
      if (x < 0 || y < 0 || x >= n || y >= n) return -1;
      return Math.floor(y) * n + Math.floor(x);
    }
    /* a square's centre in page pixels, relative to the svg */
    centre(i) {
      const b = this.svg.getBoundingClientRect(), n = this.p.n, L = this.padL, span = n + L + PADR, cell = b.width / span;
      return { x: ((i % n) + 0.5 + L) * cell, y: (((i / n) | 0) + 0.5 + L) * cell, cell };
    }
  }
  StarBoard.reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  StarBoard.PADL = PADL; StarBoard.PADR = PADR;
  window.StarBoard = StarBoard;
})();
