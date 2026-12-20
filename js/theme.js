/* Theme hooks. Colours and fonts come from CSS variables (css/theme.css).
   Board shapes are read from the same variables so the board can be drawn
   in cell units. A theme can also replace drawIsland to change the island
   shape (keep the number as the last child). */
(function () {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';

  function num(name, fallback) {
    const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  }

  const Theme = {
    // Set CSS variables, e.g. Theme.apply({ '--bg': '#dff4f6' })
    apply(vars) {
      for (const k in vars) document.documentElement.style.setProperty(k, vars[k]);
      if (Theme.onChange) Theme.onChange();
    },
    geometry() {
      return {
        islandR: num('--island-r', 0.38),
        islandStroke: num('--island-stroke-w', 0.06),
        bridgeW: num('--bridge-width', 0.075),
        bridgeGap: num('--bridge-gap', 0.17),
        numberSize: num('--number-size', 0.46),
        dotR: num('--dot-r', 0.05),
      };
    },
    // Draws one island at (cx, cy) into group `g`.
    drawIsland(g, cx, cy, n, geo) {
      const c = document.createElementNS(SVG, 'circle');
      c.setAttribute('class', 'island-shape');
      c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', geo.islandR);
      c.setAttribute('stroke-width', geo.islandStroke);
      g.appendChild(c);
      const t = document.createElementNS(SVG, 'text');
      t.setAttribute('class', 'island-num');
      t.setAttribute('x', cx); t.setAttribute('y', cy);
      t.setAttribute('font-size', geo.numberSize);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('dominant-baseline', 'central');
      t.textContent = n;
      g.appendChild(t);
    },
    onChange: null,
  };
  window.Theme = Theme;
})();
