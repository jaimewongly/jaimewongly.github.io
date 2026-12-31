/* Draws a Light Up board into an <svg> and keeps it in step with the lanterns and dots.
   Used by the game and by the animated how-to. Drawing units: 1 = one square. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const PAD = 0.22;
  const el = (tag, attrs = {}, html) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  };

  class LanternBoard {
    /* opt: marks (show mistakes), px (rendered size of one square, for line widths) */
    constructor(svg, p, opt = {}) {
      this.svg = svg; this.p = p; this.marks = opt.marks !== false; this.px = opt.px || 40;
      const N = p.n * p.n;
      this.lamps = new Uint8Array(N); this.dots = new Uint8Array(N);
      this.joy = false; this.dusk = false; this.res = null;
      this.build();
    }

    get sw() { return Math.max(0.055, 1.6 / this.px); }

    build() {
      const { n, cells } = this.p, svg = this.svg;
      svg.innerHTML = '';
      svg.classList.add('lfboard'); svg.classList.remove('dusk', 'mwin');
      svg.setAttribute('viewBox', `${-PAD} ${-PAD} ${n + 2 * PAD} ${n + 2 * PAD}`);
      svg.appendChild(el('rect', { x: -PAD, y: -PAD, width: n + 2 * PAD, height: n + 2 * PAD, rx: 0.42, class: 'panel' }));
      // the spooky look (js/manor.js) adds a carved wood rim; the festival adds nothing here
      const rim = Art.panelExtra ? Art.panelExtra(n, PAD) : '';
      if (rim) svg.appendChild(el('g', { class: 'rim' }, rim));
      this.manor = !!rim;
      const gTiles = el('g'), gLamps = el('g', { class: 'lamps' });
      this.sq = []; this.lampEl = []; this.wallEl = []; this.lampState = [];
      const G = Art.GEO, h = 0.5 - G.gap;
      for (let i = 0; i < n * n; i++) {
        const r = (i / n) | 0, c = i % n, tf = `translate(${c + 0.5} ${r + 0.5})`;
        if (cells[i] === Akari.WHITE) {
          const g = el('g', { class: 'sq', transform: tf, 'data-i': i });
          g.appendChild(el('rect', { class: 'tile', x: -h, y: -h, width: 2 * h, height: 2 * h, rx: G.rx }));
          // manor only: the rug's diamond and, on some squares, a faint ghost (drawn under the dot)
          const ex = this.manor ? Art.tileExtra(r, c) : '';
          if (ex) { g.insertAdjacentHTML('beforeend', ex); if (g.querySelector('.ghost')) g.classList.add('haunt'); }
          g.appendChild(el('circle', { class: 'dot', r: 0.085 }));
          gTiles.appendChild(g); this.sq[i] = g;
          const lg = el('g', { class: 'lamp', transform: tf }); gLamps.appendChild(lg); this.lampEl[i] = lg;
        } else {
          const g = el('g', { class: 'wall', transform: tf, 'data-i': i });
          g.innerHTML = Art.wall(cells[i] <= 4 ? cells[i] : null, '', { sw: this.sw, i, n });
          gTiles.appendChild(g); this.wallEl[i] = g; this.wallEl[i]._st = '';
        }
      }
      svg.appendChild(gTiles); svg.appendChild(gLamps);
      this.cursor = el('rect', { class: 'cursor', x: -0.5, y: -0.5, width: 1, height: 1, rx: 0.24 });
      svg.appendChild(this.cursor);
      this.prevLit = new Uint8Array(n * n);
      this.update(null, { instant: true });
    }

    setPx(px) {
      if (Math.abs(px - this.px) < 2) return;
      this.px = px;
      for (let i = 0; i < this.wallEl.length; i++) if (this.wallEl[i]) { this.wallEl[i]._st = null; }
      this.lampState = [];
      this.update(null, { instant: true });
    }

    /* Refresh everything. origin: the square that changed, so light spreads out from it. */
    update(origin, o = {}) {
      const { n, cells } = this.p, res = Akari.check(this.p, this.lamps);
      this.res = res;
      const or = origin == null ? 0 : (origin / n) | 0, oc = origin == null ? 0 : origin % n;
      for (let i = 0; i < n * n; i++) {
        const g = this.sq[i];
        if (g) {
          const lit = res.lit[i] > 0;
          if (lit !== !!this.prevLit[i]) {
            const d = origin == null || o.instant ? 0 : Math.abs(((i / n) | 0) - or) + Math.abs((i % n) - oc);
            g.style.setProperty('--d', d);
            g.classList.toggle('lit', lit);
            this.prevLit[i] = lit ? 1 : 0;
          }
          g.classList.toggle('dotted', !!this.dots[i] && !this.lamps[i]);
          if (this.manor && !lit) {
            // a ghost next to a lit square squeezes its eyes shut
            const r = (i / n) | 0, c = i % n, on = (j) => res.lit[j] > 0 && cells[j] === Akari.WHITE;
            g.classList.toggle('shy', (r > 0 && on(i - n)) || (r < n - 1 && on(i + n)) || (c > 0 && on(i - 1)) || (c < n - 1 && on(i + 1)));
          }
          const lg = this.lampEl[i];
          const st = !this.lamps[i] ? '' : this.joy ? 'joy' : (this.marks && res.conflict[i]) ? 'oops' : 'lit';
          if (st !== (this.lampState[i] || '')) {
            const was = this.lampState[i] || '';
            this.lampState[i] = st;
            if (!st) { lg.innerHTML = ''; lg.classList.remove('pop'); continue; }
            const fresh = !was && !o.instant;
            if (fresh && !o.noSleep && !LanternBoard.reduced) {
              // the lantern arrives sleepy, then wakes up as it lights
              lg.innerHTML = `<g class="inner">${Art.lantern('sleep', { sw: this.sw, glow: false })}</g>`;
              lg.classList.remove("pop"); lg.getBoundingClientRect(); lg.classList.add("pop");
              const token = (lg._tok = (lg._tok || 0) + 1);
              setTimeout(() => {
                if (lg._tok !== token || this.lampState[i] !== st) return;
                lg.innerHTML = `<g class="inner">${this.lampArt(this.lampState[i])}</g>`;
              }, 170);
            } else {
              lg._tok = (lg._tok || 0) + 1;
              lg.innerHTML = `<g class="inner">${this.lampArt(st)}</g>`;
            }
          }
        } else if (this.wallEl[i] && cells[i] <= 4) {
          const ws = this.marks || this.joy ? (res.wall[i] === 'short' ? '' : res.wall[i]) : '';
          const shown = cells[i] === 0 && ws === 'ok' ? '' : ws;
          if (shown !== this.wallEl[i]._st) { this.wallEl[i]._st = shown; this.wallEl[i].innerHTML = Art.wall(cells[i], shown, { sw: this.sw, i, n }); }
        } else if (this.wallEl[i] && this.wallEl[i]._st === null) {
          this.wallEl[i]._st = ''; this.wallEl[i].innerHTML = Art.wall(null, '', { sw: this.sw, i, n });
        }
      }
      return res;
    }

    /* a lantern's drawing; after the win the board is at dusk and each lantern glows */
    lampArt(st) {
      return this.dusk && !this.manor ? Art.lanternGlow() + Art.lantern(st, { sw: this.sw, glow: false }) : Art.lantern(st, { sw: this.sw });
    }

    setCursor(i) {
      if (i == null) { this.cursor.style.display = 'none'; return; }
      const n = this.p.n;
      this.cursor.style.display = '';
      this.cursor.setAttribute('x', (i % n) + 0.03); this.cursor.setAttribute('y', ((i / n) | 0) + 0.03);
      this.cursor.setAttribute('width', 0.94); this.cursor.setAttribute('height', 0.94);
    }

    /* the square under a pointer, or -1 */
    cellAt(clientX, clientY) {
      const b = this.svg.getBoundingClientRect(), n = this.p.n, span = n + 2 * PAD;
      const x = ((clientX - b.left) / b.width) * span - PAD, y = ((clientY - b.top) / b.height) * span - PAD;
      if (x < 0 || y < 0 || x >= n || y >= n) return -1;
      return Math.floor(y) * n + Math.floor(x);
    }
    /* centre of a square in page pixels, relative to the svg's box */
    centre(i) {
      const b = this.svg.getBoundingClientRect(), n = this.p.n, span = n + 2 * PAD;
      return { x: ((i % n) + 0.5 + PAD) / span * b.width, y: (((i / n) | 0) + 0.5 + PAD) / span * b.height, cell: b.width / span };
    }
  }
  LanternBoard.PAD = PAD;
  LanternBoard.reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.LanternBoard = LanternBoard;
})();
