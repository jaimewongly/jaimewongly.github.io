/* Theme hooks for Castles in the Sky. The board is drawn in cell units (1 = one grid cell) by js/castles-art.js:
   full castles (a keep and two turrets) at 7x7 and 9x9, small castles (one turret on a rock, a bigger shield) at
   11x11 and 13x13, so the numbers stay big on a phone. */
(function () {
  'use strict';
  const O = '#7a4e32';

  function starPath(x, y, ro, ri) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro;
      d += (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(3) + ' ' + (y + r * Math.sin(a)).toFixed(3);
    }
    return d + 'Z';
  }

  const Theme = {
    // the board's drawing mode and its viewBox [x, y, w, h] (square, so the board fills its square box)
    modeFor: (size) => (size <= 9 ? 'full' : 'small'),
    viewBox(w, h, mode) {
      // full castles reach 0.67 cells above an island's centre row and 0.62 below; small ones 0.93 / 0.66
      const top = mode === 'full' ? 0.78 : 0.46, bottom = mode === 'full' ? 0.22 : 0.22;
      const span = Math.max(h + top + bottom, w + 0.6);
      return [-(span - w) / 2, -top - (span - (h + top + bottom)) / 2, span, span];
    },
    geometry() { return { islandInner: 0.45 }; },   // the drag code's "on the island" reach
    starPath,

    // One island: a hint/drag halo behind, then the castle on its floating rock. st: { mode, roof, done, over, lit }
    drawIsland(g, cx, cy, n, st) {
      const r = st.mode === 'full' ? 0.7 : 0.62;
      g.innerHTML = `<circle class="island-halo" cx="${cx}" cy="${cy - 0.2}" r="${r}"/>` +
        CASTLES.island({ cx, cy, n, mode: st.mode, roof: st.roof, done: st.done, over: st.over, lit: st.lit, k: st.mode === 'full' ? 0.95 : 1 });
    },
    // One bridge: one plank rope bridge, or two side by side for a double
    drawBridge(g, x1, y1, x2, y2, count, mode) {
      g.innerHTML = count ? CASTLES.bridge({ cx: x1, cy: y1 }, { cx: x2, cy: y2 }, count, mode) : '';
    },
    lanterns(x1, y1, x2, y2, count, mode) { return CASTLES.lanterns({ cx: x1, cy: y1 }, { cx: x2, cy: y2 }, count, mode); },

    // the title-card ornament: a little castle on its rock (on the LEFT of the plate, house rule)
    ornament() {
      return '<svg viewBox="-0.7 -1.08 1.4 1.5" aria-hidden="true">' + CASTLES.island({ cx: 0, cy: 0, n: '', mode: 'full', roof: 0, done: true }) + '</svg>';
    },
    // the win card's corner: a little castle on its rock (no host friend in the game, Jaime 2027-01-02)
    friend() { return Theme.ornament(); },

    onChange: null,
  };
  void O;
  window.Theme = Theme;
})();
