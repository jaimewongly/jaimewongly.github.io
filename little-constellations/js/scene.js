/* Castles in the Sky: the page backdrop behind everything (beauty pass 2027-01-02).
   A rich peach-pink-lavender sunset sky; a low setting sun, half behind the far ridge near the middle, in a soft warm haze; and a
   layered misty mountain range: three ridges from far to near, each fading into the mist at its foot (the far ones
   warm rose and peach, the nearer ones cooler lavender), soft mist bands between them, and on EVERY peak a shaped
   snowcap plus a lit face (sun side, left) and a shade face, all flat colour planes. Then rolling foothills and a
   fluffy cloud bank in three tones (shade, body, sunlit tops) that the buttons sit on.
   The range is anchored to the buttons' top edge, so on every screen it rises just behind the lower board.
   Tiny floating castles sit in the open sky between the board and the buttons (and beside the board on wide
   screens), and fluffy puffs peek in at the top corners: each is placed only where it clears the board (checked
   against the board's box after every layout), so nothing is ever behind or over it.
   The sun: a soft glowing disc by default (it sat better in the haze than the outlined house sun, Picky 01-02);
   ?sun=house shows the house sun (Noon & Moon's shape, house-icons.js) for comparison.
   The win turns it to deep sunset, dusk and night (body.cs-deep / cs-dusk / cs-night, colours in css/glow.css):
   the ridges darken layer by layer, windows in the far castles light, and the stars come out above.
   Gentle motion: the mist bands and the cloud bank drift slowly, stars twinkle. Reduced motion: all still. */
(function () {
  'use strict';
  const f = (n) => +n.toFixed(1);
  let seed = 20270102;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const X0 = -760, X1 = 1160;   // the art runs well past the 0..400 phone strip, for wide screens
  const BASE = 2400;            // ridges are filled down past any screen bottom

  /* ---------- ridges ---------- */
  // one ridge: peaks of varied width, height and lean, with shoulders on their slopes
  function range(o) {
    const pts = [], peaks = [];
    let x = X0, sy = -(o.s0 + rnd() * (o.s1 - o.s0));
    pts.push([x, sy]);
    while (x < X1) {
      const w = o.w0 + rnd() * (o.w1 - o.w0);
      let h = o.h0 + rnd() * (o.h1 - o.h0);
      if (o.dip && Math.abs(x + w / 2 - o.dip[0]) < o.dip[1]) h = o.s1 + 14 + rnd() * 8;   // a low notch: the sun sets in it
      const tx = x + w * (0.3 + rnd() * 0.4), ty = -h;
      const nx = x + w, ny = -(o.s0 + rnd() * (o.s1 - o.s0));
      const L = [[tx, ty]], R = [[tx, ty]];
      const sh = (ax, ay, bx, by, arr) => {
        const n = 1 + (rnd() < 0.5 ? 1 : 0);
        for (let i = 1; i <= n; i++) {
          const t = i / (n + 1) + (rnd() - 0.5) * 0.12;
          const bump = (rnd() - 0.35) * (by - ay) * 0.16;
          arr.push([f(ax + (bx - ax) * t + (rnd() - 0.5) * w * 0.05), f(ay + (by - ay) * t - bump)]);
        }
        arr.push([bx, by]);
      };
      sh(tx, ty, x, sy, L); sh(tx, ty, nx, ny, R);
      for (let i = L.length - 2; i >= 1; i--) pts.push(L[i]);
      pts.push([f(tx), f(ty)]);
      for (let i = 1; i < R.length; i++) pts.push(R[i]);
      peaks.push({ tx, ty, L, R, base: Math.max(sy, ny), w });
      x = nx; sy = ny;
    }
    return { pts, peaks };
  }
  const poly = (pts) => 'M' + pts.map(([a, b]) => `${f(a)},${f(b)}`).join(' L') + ' Z';
  const ridgePath = (pts) => `M${X0},${BASE} L` + pts.map(([a, b]) => `${a},${b}`).join(' L') + ` L${X1 + 40},${pts[pts.length - 1][1]} L${X1 + 40},${BASE} Z`;
  // the point on a slope (tip first) a depth d below the tip
  function at(slope, d) {
    const y = slope[0][1] + d;
    for (let i = 1; i < slope.length; i++) {
      const [ax, ay] = slope[i - 1], [bx, by] = slope[i];
      if (by >= y) { const t = (y - ay) / ((by - ay) || 1); return [ax + (bx - ax) * t, y]; }
    }
    return slope[slope.length - 1];
  }
  // lit (towards the sun) and shade faces: from the tip down its slope to below the foot, back up a
  // slightly crooked centre line
  function faces(pk) {
    const b = pk.base + 30, cx = pk.tx, d = b - pk.ty;
    const c0 = [cx + d * 0.03, pk.ty + d * 0.35], c1 = [cx - d * 0.02, pk.ty + d * 0.65];
    const left = poly([[cx, pk.ty], ...pk.L.slice(1), [pk.L[pk.L.length - 1][0], b], [cx - d * 0.01, b], c1, c0]);
    const right = poly([[cx, pk.ty], ...pk.R.slice(1), [pk.R[pk.R.length - 1][0], b], [cx + d * 0.02, b], c1, c0]);
    // the face turned towards the sun is the lit one
    return pk.tx < SUN.x ? { lit: right, shade: left } : { lit: left, shade: right };
  }
  // a snowcap that follows the slopes, with a jagged, dripping lower edge; its right half in shade
  function snow(pk, depth) {
    const d = depth * (0.88 + rnd() * 0.24);
    const pl = at(pk.L, d * (0.82 + rnd() * 0.3)), pr = at(pk.R, d * (0.78 + rnd() * 0.3));
    const n = 4 + Math.floor(rnd() * 2), edge = [];
    for (let i = 1; i < n; i++) {
      const x = pl[0] + (pr[0] - pl[0]) * i / n;
      edge.push([x + (rnd() - 0.5) * 2, pk.ty + d * (i % 2 ? 1.16 + rnd() * 0.18 : 0.64 + rnd() * 0.14)]);
    }
    const c = [pk.tx + d * 0.06, pk.ty + d * 0.55];
    return { lit: poly([[pk.tx, pk.ty], pl, ...edge, pr]), shade: poly([[pk.tx, pk.ty], c, ...edge.filter((p) => p[0] > c[0]), pr]) };
  }

  // the three ridges, far to near (y is up from the buttons' top edge; the sun side is the left)
  const SUN = { x: 238 };
  const LAY = [
    { o: { w0: 74, w1: 132, h0: 124, h1: 156, s0: 88, s1: 102, dip: [SUN.x, 50] } },
    { o: { w0: 62, w1: 120, h0: 96, h1: 122, s0: 66, s1: 78 } },
    { o: { w0: 58, w1: 112, h0: 64, h1: 88, s0: 38, s1: 50 } },
  ].map((l) => ({ ...l, r: range(l.o) }));
  function hills(y0, amp, step) {
    let d = `M${X0},${BASE} L${X0},${y0}`, x = X0;
    while (x < X1) { const nx = x + step * (0.7 + rnd() * 0.6), my = y0 - amp * (0.5 + rnd() * 0.7); d += ` Q${f((x + nx) / 2)},${f(my)} ${f(nx)},${f(y0 - rnd() * amp * 0.25)}`; x = nx; }
    return d + ` L${X1 + 40},${BASE} Z`;
  }

  /* ---------- fluffy clouds: overlapping billows in three tones (shade underneath, body, sunlit tops) ---------- */
  function fluff(x, y, w, cls = '') {
    const n = 5 + Math.floor(rnd() * 3), B = [];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, r = (w / n) * (0.78 + 0.62 * Math.sin(Math.PI * u)) * (0.9 + rnd() * 0.25);
      B.push([x - w / 2 + w * u + (rnd() - 0.5) * w * 0.04, y - r * (0.45 + rnd() * 0.2), r]);
    }
    const h = w * 0.16;
    const tone = (c, k, dx, dy, base) => `<g class="${c}">` + B.map(([bx, by, r]) => `<circle cx="${f(bx + dx * r)}" cy="${f(by + dy * r)}" r="${f(r * k)}"/>`).join('') +
      (base ? `<rect x="${f(x - w / 2 - B[0][2] * .3)}" y="${f(y - h * base)}" width="${f(w + B[0][2] * .6)}" height="${f(h * (base + .2))}" rx="${f(h * .6)}"/>` : '') + '</g>';
    return `<g class="cs-cl${cls ? ' ' + cls : ''}">${tone('s', 1, 0, 0.04, 1)}${tone('b', 0.9, -0.07, -0.09, 0.9)}${tone('t', 0.6, -0.2, -0.27, 0)}</g>`;
  }

  /* ---------- the tiny far castles (flat, no outline, hazed) ---------- */
  const ROOF = ['#f2a3bf', '#bea4e2', '#9fd3cb', '#f4cf82'];
  function farCastle(i) {
    const rf = ROOF[i % 4], rf2 = ROOF[(i + 1) % 4];
    return `<g class="cs-far"><g class="bd">` +
      `<g class="pf"><circle cx="-9" cy="15" r="6"/><circle cx="0" cy="17" r="7.5"/><circle cx="10" cy="15" r="5.5"/><rect x="-15" y="15" width="30" height="7" rx="3.5"/></g>` +
      `<g class="pft"><circle cx="-10" cy="13.4" r="3.8"/><circle cx="-1.2" cy="14.6" r="5"/><circle cx="8.6" cy="13.4" r="3.4"/></g>` +
      `<path class="rk" d="M-15,0 L-13,5 L-8,10 L-3,17 L1,13 L6,9 L11,5 L15,0 Z"/>` +
      `<path class="rkl" d="M-15,0 L-13,5 L-8,10 L-3,17 L-4,8 L-8,2 Z"/>` +
      `<path class="gr" d="M-15.8,0.6 Q-8,-2.8 0,-2.4 Q8,-2.8 15.8,0.6 Q8,2.4 0,2 Q-8,2.4 -15.8,0.6 Z"/>` +
      `<rect class="wl" x="-11.4" y="-8.6" width="4.6" height="8.6"/><rect class="wl" x="6.8" y="-8.6" width="4.6" height="8.6"/>` +
      `<rect class="wl" x="-5.2" y="-12.6" width="10.4" height="12.6"/><rect class="ws" x="2" y="-12.6" width="3.2" height="12.6"/><rect class="ws" x="9.4" y="-8.6" width="2" height="8.6"/>` +
      `<path d="M-6.2,-12.4 L0,-22.4 L6.2,-12.4 Z" fill="${rf}"/><path d="M-12.2,-8.4 L-9.1,-15 L-6,-8.4 Z" fill="${rf2}"/><path d="M6,-8.4 L9.1,-15 L12.2,-8.4 Z" fill="${rf2}"/>` +
      `<path class="rfs" d="M0,-22.4 L6.2,-12.4 L2.6,-12.4 Z M9.1,-15 L12.2,-8.4 L10.2,-8.4 Z M-9.1,-15 L-6,-8.4 L-8,-8.4 Z"/>` +
      `<path class="fl" d="M-.3,-22.2 L-.3,-26.6 L.3,-26.6 L.3,-22.2 Z M.3,-26.6 L4,-25.4 L.3,-24.2 Z"/>` +
      `<path class="dr" d="M-1.5,0 L-1.5,-3.2 Q0,-4.8 1.5,-3.2 L1.5,0 Z"/></g>` +
      `<g class="lt"><rect x="-.8" y="-9.6" width="1.6" height="2.2" rx=".5"/><rect x="-9.8" y="-5.6" width="1.4" height="2" rx=".5"/><rect x="8.4" y="-5.6" width="1.4" height="2" rx=".5"/></g></g>`;
  }

  /* ---------- stars (their own full-screen layer) ---------- */
  function stars() {
    let s = '';
    for (let k = 0; k < 90; k++) {
      const x = rnd() * 400, y = rnd() * 600, big = rnd() < 0.16, d = (rnd() * 4).toFixed(1);
      s += big ? `<g class="cs-tw" style="animation-delay:-${d}s">${CASTLES.spark(f(x), f(y), f(2.6 + rnd() * 2.4), '#fff3c4', 0.95)}</g>`
        : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.6 + rnd() * 1.1)}" fill="#fff6dd" opacity="${(0.45 + rnd() * 0.5).toFixed(2)}"${rnd() < 0.3 ? ` class="cs-tw" style="animation-delay:-${d}s"` : ''}/>`;
    }
    return s;
  }

  /* ---------- assemble ---------- */
  const grad = (id, y1, y2, a, b) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}"><stop offset="0" class="${a}"/><stop offset="1" class="${b}"/></linearGradient>`;
  let defs = `<radialGradient id="cs-haze" r="0.5"><stop offset="0" class="hz0"/><stop offset=".4" class="hz1"/><stop offset="1" class="hz2"/></radialGradient>` +
    `<linearGradient id="cs-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="mi0"/><stop offset=".55" class="mi1"/><stop offset="1" class="mi2"/></linearGradient>`;
  // the sun sits in the far ridge's low notch, half set
  const near = LAY[0].r.peaks.filter((p) => Math.abs(p.tx - SUN.x) < 70), notch = near.length ? Math.min(...near.map((p) => -p.ty)) : LAY[0].o.s1 + 18;
  const sy = f(-notch + 22);
  const houseSun = `<circle class="halo" cx="${SUN.x}" cy="${sy}" r="54"/><circle class="halo2" cx="${SUN.x}" cy="${sy}" r="45"/><g transform="translate(${SUN.x - 12 * 3.3} ${sy - 12 * 3.3}) scale(3.3)"><path class="hsr" d="M10.13 6.72L11.32 2.28Q12 1.02 12.68 2.28L13.87 6.72ZM14.41 6.95L18.39 4.64Q19.76 4.24 19.36 5.61L17.05 9.59ZM17.28 10.13L21.72 11.32Q22.98 12 21.72 12.68L17.28 13.87ZM17.05 14.41L19.36 18.39Q19.76 19.76 18.39 19.36L14.41 17.05ZM13.87 17.28L12.68 21.72Q12 22.98 11.32 21.72L10.13 17.28ZM9.59 17.05L5.61 19.36Q4.24 19.76 4.64 18.39L6.95 14.41ZM6.72 13.87L2.28 12.68Q1.02 12 2.28 11.32L6.72 10.13ZM6.95 9.59L4.64 5.61Q4.24 4.24 5.61 4.64L9.59 6.95Z"/><circle class="hsd" cx="12" cy="12" r="6.72"/></g>`;
  const glowSun = `<circle class="halo" cx="${SUN.x}" cy="${sy}" r="50"/><circle class="halo2" cx="${SUN.x}" cy="${sy}" r="40"/><circle class="disc" cx="${SUN.x}" cy="${sy}" r="31"/>`;
  const sunStyle = /[?&]sun=house/.test(location.search) ? 'house' : 'glow';
  let land = `<g class="cs-sun sun-${sunStyle}"><circle class="haze" cx="${SUN.x}" cy="${sy}" r="300" fill="url(#cs-haze)"/>${sunStyle === 'glow' ? glowSun : houseSun}</g>`;
  const MIST = [-96, -70, -40];
  LAY.forEach((l, k) => {
    const top = Math.min(...l.r.peaks.map((p) => p.ty)), foot = -(l.o.s0 - 14);
    defs += grad(`cs-g${k}`, top, foot, `a${k}`, `b${k}`) + grad(`cs-l${k}`, top, foot + 20, `la${k}`, 'lz') + grad(`cs-s${k}`, top, foot + 20, `sa${k}`, 'sz');
    const fc = l.r.peaks.map(faces);
    // every peak gets its cap, sized to the peak
    const caps = l.r.peaks.map((p) => snow(p, Math.max(9, (p.base - p.ty) * 0.24)));
    land += `<g class="cs-ridge r${k + 1}"><path fill="url(#cs-g${k})" d="${ridgePath(l.r.pts)}"/>` +
      `<g fill="url(#cs-l${k})">${fc.map((q) => `<path d="${q.lit}"/>`).join('')}</g>` +
      `<g fill="url(#cs-s${k})">${fc.map((q) => `<path d="${q.shade}"/>`).join('')}</g>` +
      `<g class="snow">${caps.map((q) => `<path d="${q.lit}"/>`).join('')}</g><g class="snow-s">${caps.map((q) => `<path d="${q.shade}"/>`).join('')}</g></g>`;
    const my = MIST[k];
    land += `<g class="cs-mist m${k + 1}"><path fill="url(#cs-mist)" d="M${X0 - 80},${my} Q${X0 + 60},${my - 12} ${X0 + 200},${my - 4} ` +
      Array.from({ length: 12 }, (_, i) => `T${X0 + 200 + (i + 1) * 160},${my - 4 - (i % 2 ? 8 : 0)}`).join(' ') + ` L${X1 + 120},${my + 30} L${X0 - 80},${my + 30} Z"/></g>`;
  });
  defs += grad('cs-g3', -70, 10, 'a3', 'b3');
  land += `<path class="cs-hill" fill="url(#cs-g3)" d="${hills(-16, 26, 130)}"/>`;
  // the cloud bank: a softer back row, then the big front billows, over a filled base
  let back = '', front = '';
  for (let x = X0 + 30; x < X1; x += 118 + rnd() * 40) back += fluff(f(x), f(-4 + rnd() * 14), f(110 + rnd() * 110), 'bk');
  for (let x = X0 + 90; x < X1; x += 140 + rnd() * 46) front += fluff(f(x), f(30 + rnd() * 22), f(150 + rnd() * 130));
  land += `<g class="cs-bank"><g class="back">${back}</g><rect class="cs-bank-fill bk" x="${X0}" y="4" width="${X1 - X0 + 60}" height="60"/>` +
    `<g class="front">${front}</g><rect class="cs-bank-fill" x="${X0}" y="40" width="${X1 - X0 + 60}" height="${BASE}"/></g><g class="cs-fars"></g>`;

  const svg = `<svg class="cs-starsky" viewBox="0 0 400 900" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g class="cs-stars">${stars()}</g>` +
    `<path class="cs-moon" d="M338,92 a24,24 0 1,0 16,42 a19,19 0 1,1 -16,-42 Z"/></svg>` +
    `<svg class="cs-land" aria-hidden="true"><defs>${defs}</defs><g class="cs-top"></g><g class="cs-anchor">${land}</g></svg>`;

  const layer = document.createElement('div');
  layer.className = 'cs-back';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<div class="cs-sky day"></div><div class="cs-sky deep"></div><div class="cs-sky dusk"></div><div class="cs-sky night"></div>' + svg;
  const sky = document.getElementById('page-sky');
  if (sky) sky.after(layer); else document.body.prepend(layer);

  /* ---------- layout: anchor the range to the buttons, place castles and puffs clear of the board ---------- */
  const landSvg = layer.querySelector('.cs-land'), anchor = layer.querySelector('.cs-anchor');
  const farsG = layer.querySelector('.cs-fars'), topG = layer.querySelector('.cs-top');
  // candidate spots: x in art units (0..400 is the phone strip) and a size; the outer ones are for wide screens
  const FARS = [[88, 1, -0.1], [262, 0.72, -0.3], [372, 0.86, 0.12], [-80, 0.9, -0.2], [486, 0.95, 0.05], [-196, 0.7, -0.35], [600, 0.75, -0.25]];
  const PUFFS = [[-96, 150], [500, 140], [-150, 120], [560, 110]];
  farsG.innerHTML = FARS.map((_, i) => farCastle(i)).join('');
  topG.innerHTML = PUFFS.map(([, w]) => `<g class="cs-puff">${fluff(0, 0, w)}</g>`).join('');
  const hit = (a, b, pad = 6) => a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
  function layout() {
    const W = innerWidth, H = innerHeight;
    landSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const k = Math.max(0.78, Math.min(W / 400, H / 760)), ox = W / 2 - 200 * k;
    const tools = document.querySelector('.tools'), wrap = document.getElementById('board-wrap');
    const tr = tools && tools.getBoundingClientRect(), br = wrap && wrap.getBoundingClientRect();
    const ay = tr && tr.height ? tr.top : H * 0.82;
    anchor.setAttribute('transform', `translate(${f(ox)} ${f(ay)}) scale(${+k.toFixed(4)})`);
    topG.setAttribute('transform', `translate(${f(ox)} 0) scale(${+k.toFixed(4)})`);
    if (!br) return;
    // the open sky between the board and the buttons, in art units (up from the buttons is negative)
    const gapTop = (br.bottom - ay) / k + 4, gapBot = -4, gap = gapBot - gapTop;
    const cs = Math.max(0, Math.min(0.95, gap / 60));   // a castle is about 48 units tall (flag to puff)
    farsG.querySelectorAll('.cs-far').forEach((g, i) => {
      const [x, sc, dy] = FARS[i], s = sc * cs;
      const y = gapTop + 27 * s + (gap - 48 * s) / 2 + dy * (gap - 48 * s);
      g.setAttribute('transform', `translate(${x} ${f(y)}) scale(${+s.toFixed(3)})`);
      g.style.visibility = '';
      const r = g.getBoundingClientRect();
      g.style.visibility = s < 0.5 || hit(r, br, 2) || (tr && hit(r, tr, 2)) || r.right < 0 || r.left > W ? 'hidden' : '';
    });
    // the corner puffs: level with the timer strip, peeking in from the sides; only where they clear the board
    const hdr = document.querySelector('.hs-strip') || document.querySelector('.top');
    const py = hdr ? hdr.getBoundingClientRect().top / k : 160;
    topG.querySelectorAll('.cs-puff').forEach((g, i) => {
      const y = py + 130 + i * 90;
      g.setAttribute('transform', `translate(${PUFFS[i][0]} ${f(y)})`);
      g.style.visibility = '';
      const r = g.getBoundingClientRect();
      g.style.visibility = hit(r, br, 8) || r.left < -r.width * 0.3 || r.right > W + r.width * 0.3 ? 'hidden' : '';
    });
  }
  let raf = 0;
  const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); };
  addEventListener('resize', later);
  addEventListener('load', later);
  setTimeout(layout, 0); setTimeout(layout, 400); setTimeout(layout, 1200);
  if (document.fonts) document.fonts.ready.then(later);
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(later);
    const watch = () => { const w = document.getElementById('board-wrap'), t = document.querySelector('.tools'); if (w) ro.observe(w); if (t) ro.observe(t); };
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', watch); else watch();
  }

  // the win's phases: '' (day), 'deep', 'dusk', 'night'
  window.CastleScene = {
    phase(p) { document.body.classList.remove('cs-deep', 'cs-dusk', 'cs-night'); if (p) document.body.classList.add('cs-' + p); },
    layout,
  };
})();
