/* Theme hooks for the Constellations look. Colours and fonts come from CSS
   variables (css/theme.css); board shapes are read from the same variables so
   the board can be drawn in cell units. */
(function () {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';
  const O = '#7a4e32';

  function num(name, fallback) {
    const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  }
  function el(tag, attrs, parent) {
    const n = document.createElementNS(SVG, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function starPath(x, y, ro, ri) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro;
      d += (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(3) + ' ' + (y + r * Math.sin(a)).toFixed(3);
    }
    return d + 'Z';
  }

  const Theme = {
    apply(vars) {
      for (const k in vars) document.documentElement.style.setProperty(k, vars[k]);
      if (Theme.onChange) Theme.onChange();
    },
    geometry() {
      return {
        islandR: num('--island-r', 0.64),
        islandInner: num('--island-inner', 0.39),
        islandStroke: num('--island-stroke-w', 0.07),
        haloR: num('--halo-r', 0.78),
        bridgeW: num('--bridge-width', 0.085),
        glowW: num('--bridge-glow-width', 0.3),
        bridgeGap: num('--bridge-gap', 0.2),
        numberSize: num('--number-size', 0.6),
        skyStarR: num('--sky-star-r', 0.05),
      };
    },
    starPath,

    // One island: halo (shown when done), chubby star, big number.
    drawIsland(g, cx, cy, n, geo) {
      el('circle', { class: 'island-halo', cx, cy, r: geo.haloR }, g);
      // (glow-up) every star has its own soft glow, breathing gently (each at its own pace, set from where it sits)
      const gl = el('circle', { class: 'island-glow', cx, cy: cy + 0.03, r: geo.islandR * 1.25 }, g);
      gl.style.animationDelay = (-((cx * 1.7 + cy * 2.3) % 4)).toFixed(2) + 's';
      el('path', {
        class: 'island-shape', d: starPath(cx, cy + 0.03, geo.islandR, geo.islandInner),
        'stroke-width': geo.islandStroke, 'stroke-linejoin': 'round',
      }, g);
      const t = el('text', {
        class: 'island-num', x: cx, y: cy + 0.06, 'font-size': geo.numberSize,
        'text-anchor': 'middle', 'dominant-baseline': 'central',
      }, g);
      t.textContent = n;
    },

    // One bridge (1 or 2 lines): a soft glow under bright core lines.
    drawBridge(g, x1, y1, x2, y2, count, horiz, geo) {
      g.innerHTML = '';
      if (!count) return;
      el('line', {
        class: 'glow', x1, y1, x2, y2,
        'stroke-width': count === 1 ? geo.glowW : geo.glowW + geo.bridgeGap * 1.3,
      }, g);
      const offs = count === 1 ? [0] : [-geo.bridgeGap / 2, geo.bridgeGap / 2];
      for (const o of offs) {
        const L = { x1: horiz ? x1 : x1 + o, x2: horiz ? x2 : x2 + o, y1: horiz ? y1 + o : y1, y2: horiz ? y2 + o : y2 };
        el('line', Object.assign({ class: 'core', 'stroke-width': geo.bridgeW }, L), g);
        // (glow-up) a fine bright thread down the middle of each line, with little beads of light along it, so the
        // lines read as drawn threads of starlight
        el('line', Object.assign({ class: 'thread', 'stroke-width': geo.bridgeW * 0.34 }, L), g);
        const len = Math.hypot(L.x2 - L.x1, L.y2 - L.y1), n = Math.max(0, Math.floor(len / 0.9));
        for (let k = 1; k <= n; k++) { const t = (k - 0.5 + 0.5) / (n + 1); el('circle', { class: 'bead', cx: (L.x1 + (L.x2 - L.x1) * t).toFixed(3), cy: (L.y1 + (L.y2 - L.y1) * t).toFixed(3), r: (geo.bridgeW * 0.62).toFixed(3) }, g); }
      }
    },

    // Faint background stars, some of which twinkle. rng gives 0..1.
    // Background sky: dots, four-point sparkles, tiny five-point stars and plus twinkles,
    // in three pale colours. About a third twinkle (CSS turns that off for reduced motion).
    // unit = how big one "cell" is in g's coordinates, so the page sky can reuse it.
    drawSky(g, w, h, rng, avoid, geo, unit = 1, density = 0.34) {
      const count = Math.round(w * h * density / (unit * unit));
      for (let k = 0; k < count; k++) {
        const x = rng() * w, y = rng() * h;
        if (avoid(x, y)) continue;
        this.skyStar(g, x, y, rng, unit);
      }
    },
    skyStar(g, x, y, rng, unit = 1) {
      const t = rng();
      const type = t < 0.42 ? 'dot' : t < 0.7 ? 'sparkle' : t < 0.88 ? 'star' : 'plus';
      const r = unit * (type === 'dot' ? 0.05 + rng() * 0.04 : 0.09 + rng() * 0.13);
      const f = (n) => n.toFixed(3);
      let s;
      if (type === 'dot') s = el('circle', { cx: f(x), cy: f(y), r: f(r) }, g);
      else if (type === 'sparkle') s = el('path', { d: `M${f(x)} ${f(y - r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y + r)}Q${f(x)} ${f(y)} ${f(x - r)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y - r)}Z` }, g);
      else if (type === 'star') s = el('path', { d: starPath(x, y, r * 0.8, r * 0.36), 'stroke-width': f(r * 0.15), 'stroke-linejoin': 'round' }, g);
      else s = el('path', { d: `M${f(x - r * 0.75)} ${f(y)}H${f(x + r * 0.75)}M${f(x)} ${f(y - r * 0.75)}V${f(y + r * 0.75)}`, 'stroke-width': f(r * 0.28) }, g);
      const c = rng();
      s.setAttribute('class', `sky-star ${type}${c < 0.55 ? '' : c < 0.8 ? ' c2' : ' c3'}`);
      const o = (0.3 + rng() * 0.55).toFixed(2);
      s.style.opacity = o;
      s.style.setProperty('--o', o);
      if (rng() < 0.33) {
        s.classList.add('twinkle');
        s.style.animationDelay = (-rng() * 4).toFixed(2) + 's';
        s.style.animationDuration = (2.5 + rng() * 3).toFixed(2) + 's';
      }
      return s;
    },

    // Chibi moon mascot: the house crescent (Noon & Moon's shape and face) in house yellow. Sleepy on the title,
    // a closed-eye smile on a win. Same 64 box as before. Returns SVG markup.
    moon(mood = 'sleepy') {
      const face = mood === 'happy'
        ? '<g transform="translate(0 0) scale(1.6)"><ellipse cx="6.6" cy="24.4" rx="2.1" ry="1.4" fill="#ffb0c0"/><ellipse cx="16.3" cy="24.4" rx="2.1" ry="1.4" fill="#ffb0c0"/><path d="M6.9 21.4Q8.5 19.2 10.1 21.4M12.8 21.4Q14.4 19.2 16 21.4M10.1 23.8Q11.45 25.8 12.8 23.8" fill="none" stroke="' + O + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>'
        : '<g transform="translate(0 0) scale(1.6)"><ellipse cx="6.6" cy="24.4" rx="2.1" ry="1.4" fill="#ffb0c0"/><ellipse cx="16.3" cy="24.4" rx="2.1" ry="1.4" fill="#ffb0c0"/><path d="M6.9 20.6Q8.5 22.6 10.1 20.6M12.8 20.6Q14.4 22.6 16 20.6M10.6 24.2Q11.45 25.2 12.3 24.2" fill="none" stroke="' + O + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>';
      return '<svg viewBox="0 0 64 64" aria-hidden="true">' +
        '<path d="M42.69 6.99A27.2 27.2 0 1 0 54.97 46.57A20.8 20.8 0 0 1 42.69 6.99Z" fill="#ffd45e" stroke="' + O + '" stroke-width="3.5" stroke-linejoin="round"/>' + face +
        '<path d="M50 12 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z" fill="#ffd95a" stroke="' + O + '" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    },

    onChange: null,
  };
  window.Theme = Theme;
})();
