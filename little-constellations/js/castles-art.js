/* Castles in the Sky: the drawing kit for the board (islands, castles, bridges, lanterns) and soft clouds.
   Board art is drawn in CELL units (1 = one grid cell), like the game's board SVG.
   mode "full" (7x7, 9x9): castle with a keep and two turrets.  mode "small" (11x11, 13x13): one turret on a rock,
   bigger shield, so the number stays readable at ~27 px cells. */
(function () {
  const O = "#7a4e32";
  const ROOFS = [
    { c: "#f48fab", d: "#d9708e" },   // pink
    { c: "#5fbfb8", d: "#439f99" },   // teal
    { c: "#b38ad8", d: "#9369bd" },   // lavender
    { c: "#f5c542", d: "#d9a72a" },   // yellow
  ];
  const f = (n) => +n.toFixed(3);
  const P = (pts, cx, cy, k = 1) => "M" + pts.map(([x, y]) => `${f(cx + x * k)},${f(cy + y * k)}`).join(" L") + " Z";

  // a soft cloud (used by the page backdrop): two flat layers, the underside a shade darker
  function cloud(x, y, w, cls = "cs-cl") {
    const h = w * 0.34, bumps = [[-.36, .1, .2], [-.14, -.08, .26], [.12, -.02, .22], [.33, .12, .17]];
    return `<g class="${cls}"><g class="u">` + bumps.map(([dx, dy, r]) => `<circle cx="${f(x + dx * w)}" cy="${f(y + dy * w + h * .16)}" r="${f(r * w)}"/>`).join("") +
      `<rect x="${f(x - w * .5)}" y="${f(y + h * .1)}" width="${f(w)}" height="${f(h * .42)}" rx="${f(h * .21)}"/></g><g class="t">` +
      bumps.map(([dx, dy, r]) => `<circle cx="${f(x + dx * w)}" cy="${f(y + dy * w)}" r="${f(r * w)}"/>`).join("") +
      `<rect x="${f(x - w * .5)}" y="${f(y)}" width="${f(w)}" height="${f(h * .36)}" rx="${f(h * .18)}"/></g></g>`;
  }
  const spark = (x, y, r, c, op = 1) => `<path d="M${x},${y - r} Q${x + r * .18},${y - r * .18} ${x + r},${y} Q${x + r * .18},${y + r * .18} ${x},${y + r} Q${x - r * .18},${y + r * .18} ${x - r},${y} Q${x - r * .18},${y - r * .18} ${x},${y - r} Z" fill="${c}" opacity="${op}"/>`;

  /* ---------- islands (cell units) ---------- */
  const ROCK = { full: [[-.56, 0], [-.52, .16], [-.4, .3], [-.33, .44], [-.18, .56], [-.05, .72], [.08, .62], [.2, .52], [.34, .4], [.47, .27], [.55, .12], [.56, 0]],
                 small: [[-.6, 0], [-.54, .2], [-.38, .34], [-.2, .5], [-.02, .66], [.16, .52], [.36, .36], [.52, .2], [.6, 0]] };
  const LIGHT = { full: [[-.56, 0], [-.52, .16], [-.4, .3], [-.33, .44], [-.18, .56], [-.05, .72], [-.12, .4], [-.24, .12]],
                  small: [[-.6, 0], [-.54, .2], [-.38, .34], [-.2, .5], [-.02, .66], [-.14, .3]] };
  const DARK = { full: [[.2, .52], [.08, .62], [-.05, .72], [.1, .4], [.34, .4]],
                 small: [[.16, .52], [-.02, .66], [.12, .34], [.36, .36]] };

  function shieldPath(cx, cy, w, h) {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, r = w * .16;
    return `M${f(x0 + r)},${f(y0)} H${f(x1 - r)} Q${f(x1)},${f(y0)} ${f(x1)},${f(y0 + r)} V${f(cy + h * .08)} Q${f(x1)},${f(cy + h * .36)} ${f(cx)},${f(cy + h / 2)} Q${f(x0)},${f(cy + h * .36)} ${f(x0)},${f(cy + h * .08)} V${f(y0 + r)} Q${f(x0)},${f(y0)} ${f(x0 + r)},${f(y0)} Z`;
  }
  const win = (x, y, w, h, lit, sw, glow) => (lit && glow ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(w, h) * (glow > 1 ? 1.5 : 1.05))}" fill="#ffe27a" opacity="${glow > 1 ? .5 : .32}"/>` : "") +
    `<path d="M${f(x - w / 2)},${f(y + h / 2)} V${f(y - h / 2 + w / 2)} A${f(w / 2)},${f(w / 2)} 0 0 1 ${f(x + w / 2)},${f(y - h / 2 + w / 2)} V${f(y + h / 2)} Z" fill="${lit ? "#ffd95a" : "#8c6d96"}" stroke="${O}" stroke-width="${f(sw * .6)}" stroke-linejoin="round"/>`;
  function flag(px, py, up, col, sw, len) {
    // pole from (px,py) up len; raised = waving pennant at the top, lowered = folded at the foot
    let s = `<path d="M${f(px)},${f(py)} V${f(py - len)}" stroke="${O}" stroke-width="${f(sw * .8)}" stroke-linecap="round"/>`;
    const fw = len * .78, fh = len * .46;
    if (up) s += `<path class="wave" d="M${f(px)},${f(py - len)} Q${f(px + fw * .5)},${f(py - len - fh * .2)} ${f(px + fw)},${f(py - len + fh * .2)} Q${f(px + fw * .55)},${f(py - len + fh * .5)} ${f(px)},${f(py - len + fh)} Z" fill="${col}" stroke="${O}" stroke-width="${f(sw * .7)}" stroke-linejoin="round"/>`;
    else s += `<path d="M${f(px)},${f(py - fh * .9)} Q${f(px + fw * .28)},${f(py - fh * .55)} ${f(px + fw * .32)},${f(py - fh * .1)} L${f(px)},${f(py - fh * .05)} Z" fill="${col}" stroke="${O}" stroke-width="${f(sw * .7)}" stroke-linejoin="round" opacity=".9"/>`;
    return s + `<circle cx="${f(px)}" cy="${f(py - len)}" r="${f(sw * .9)}" fill="#ffd95a" stroke="${O}" stroke-width="${f(sw * .5)}"/>`;
  }
  const cone = (cx, yb, hw, h, roof, sw) => {
    const d = `M${f(cx - hw)},${f(yb)} Q${f(cx - hw * .35)},${f(yb - h * .45)} ${f(cx)},${f(yb - h)} Q${f(cx + hw * .35)},${f(yb - h * .45)} ${f(cx + hw)},${f(yb)} Z`;
    const half = `M${f(cx)},${f(yb - h)} Q${f(cx + hw * .35)},${f(yb - h * .45)} ${f(cx + hw)},${f(yb)} L${f(cx + hw * .3)},${f(yb)} Z`;
    return `<path d="${d}" fill="${roof.c}"/><path d="${half}" fill="${roof.d}"/><path d="${d}" fill="none" stroke="${O}" stroke-width="${f(sw)}" stroke-linejoin="round"/>` +
      `<rect x="${f(cx - hw - sw * .6)}" y="${f(yb - sw * .4)}" width="${f(hw * 2 + sw * 1.2)}" height="${f(sw * 1.6)}" rx="${f(sw * .6)}" fill="${roof.d}" stroke="${O}" stroke-width="${f(sw * .7)}"/>`;
  };
  const tower = (x0, y0, x1, y1, sw, cren) => {
    let s = `<rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" fill="#fff5e4" stroke="${O}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
    s += `<rect x="${f(x0 + (x1 - x0) * .62)}" y="${f(y0 + sw * .5)}" width="${f((x1 - x0) * .38 - sw * .5)}" height="${f(y1 - y0 - sw)}" fill="#f3dfc6"/>`;
    if (cren) { const n = cren, w = (x1 - x0) / (n * 2 - 1); for (let i = 0; i < n; i++) s += `<rect x="${f(x0 + i * 2 * w)}" y="${f(y0 - w * .9)}" width="${f(w)}" height="${f(w * .9 + sw * .5)}" fill="#fff5e4" stroke="${O}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`; }
    return s;
  };

  // island({ cx, cy, n, mode, roof, done, over, lit (night glow 2), fall: -1|1, flowers })
  function island(o) {
    const { cx, cy, n, mode = "full" } = o;
    const full = mode === "full", sw = full ? .034 : .05;
    const roof = ROOFS[o.roof % 4];
    const y0 = full ? cy - .1 : cy - .02;
    const litLvl = o.lit ? 2 : o.done ? 1 : 0;
    const K = o.k || 1;
    let s = `<g class="castle${o.done ? " done" : ""}${o.over ? " over" : ""}"${K !== 1 ? ` transform="translate(${cx} ${cy}) scale(${K}) translate(${-cx} ${-cy})"` : ""}>`;
    // contrast: a soft plum shadow under the rock
    s += `<path d="${P(ROCK[mode], cx + .05, y0 + .08)}" fill="#5b3f73" opacity=".2"/>`;
    // rock
    s += `<path d="${P(ROCK[mode], cx, y0)}" fill="#cdb6c6"/>`;
    s += `<path d="${P(LIGHT[mode], cx, y0)}" fill="#e7d7df"/><path d="${P(DARK[mode], cx, y0)}" fill="#ac93a9"/>`;
    s += `<path d="${P(ROCK[mode], cx, y0)}" fill="none" stroke="${O}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
    if (full) s += `<path d="M${f(cx + .3)},${f(y0 + .14)} L${f(cx + .22)},${f(y0 + .28)} M${f(cx - .36)},${f(y0 + .2)} L${f(cx - .3)},${f(y0 + .3)}" stroke="#9c7f97" stroke-width="${f(sw * .7)}" stroke-linecap="round"/>`;
    // grass cap with a scalloped lip
    const gw = full ? .6 : .64, gt = full ? .1 : .12, lip = full ? .1 : .1;
    let lipD = `M${f(cx - gw)},${f(y0)}`;
    const nS = full ? 6 : 4;
    for (let i = 0; i < nS; i++) { const xa = cx - gw + (2 * gw) * (i + .5) / nS, xb = cx - gw + (2 * gw) * (i + 1) / nS; lipD += ` Q${f(xa)},${f(y0 + lip * (i % 2 ? 1.25 : .95))} ${f(xb)},${f(y0)}`; }
    const top = `M${f(cx - gw)},${f(y0)} Q${f(cx - gw)},${f(y0 - gt)} ${f(cx)},${f(y0 - gt)} Q${f(cx + gw)},${f(y0 - gt)} ${f(cx + gw)},${f(y0)}`;
    s += `<path d="${lipD} Z" fill="#79b65e" stroke="${O}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
    s += `<path d="${top} Z" fill="#a4d67e" stroke="${O}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
    // castle
    const yb = y0 - (full ? .05 : .06);
    if (full) {
      s += tower(cx - .37, yb - .34, cx - .22, yb, sw, 0) + tower(cx + .22, yb - .34, cx + .37, yb, sw, 0);
      s += cone(cx - .295, yb - .34, .105, .22, roof, sw) + cone(cx + .295, yb - .34, .105, .22, roof, sw);
      s += `<circle cx="${f(cx - .295)}" cy="${f(yb - .57)}" r="${f(sw * 1.1)}" fill="#ffd95a" stroke="${O}" stroke-width="${f(sw * .5)}"/><circle cx="${f(cx + .295)}" cy="${f(yb - .57)}" r="${f(sw * 1.1)}" fill="#ffd95a" stroke="${O}" stroke-width="${f(sw * .5)}"/>`;
      s += tower(cx - .25, yb - .24, cx + .25, yb, sw, 5);
      s += tower(cx - .12, yb - .44, cx + .12, yb, sw, 0);
      s += cone(cx, yb - .44, .16, .3, roof, sw);
      s += win(cx, yb - .32, .075, .1, litLvl, sw, litLvl) + win(cx - .18, yb - .13, .055, .08, litLvl, sw, litLvl) + win(cx + .18, yb - .13, .055, .08, litLvl, sw, litLvl) +
        win(cx - .295, yb - .22, .045, .07, litLvl, sw, litLvl) + win(cx + .295, yb - .22, .045, .07, litLvl, sw, litLvl);
      s += `<path d="M${f(cx - .055)},${f(yb)} V${f(yb - .08)} A.055,.055 0 0 1 ${f(cx + .055)},${f(yb - .08)} V${f(yb)} Z" fill="#b57546" stroke="${O}" stroke-width="${f(sw * .7)}"/>`;
      s += flag(cx, yb - .75, o.done || o.lit, roof.c, sw, .2);
      // flowers on the grass edge
      s += `<g>${[[-.48, -.02, "#fff3f6"], [-.42, .01, "#f59ab0"], [.44, 0, "#fff3f6"], [.5, -.03, "#f7c948"]].map(([dx, dy, c]) => `<circle cx="${f(cx + dx)}" cy="${f(y0 + dy)}" r="${f(.028)}" fill="${c}" stroke="${O}" stroke-width="${f(sw * .4)}"/>`).join("")}</g>`;
    } else {
      s += tower(cx - .13, yb - .3, cx + .13, yb, sw, 0);
      s += cone(cx, yb - .3, .18, .3, roof, sw);
      s += win(cx, yb - .17, .09, .11, litLvl, sw, litLvl);
      s += flag(cx, yb - .61, o.done || o.lit, roof.c, sw * 1.2, .27);
    }
    // shield with the clue number
    const sy = full ? y0 + .25 : y0 + .3, shw = full ? .36 : .64, shh = full ? .4 : .66;
    const fill = o.over ? "#ffc3cf" : (o.done || o.lit) ? (full ? "#ffe08a" : "#ffcf45") : "#fff6e6";
    s += `<path d="${shieldPath(cx, sy, shw, shh)}" fill="${fill}" stroke="${O}" stroke-width="${f(sw * 1.1)}" stroke-linejoin="round"/>`;
    s += `<text x="${f(cx)}" y="${f(sy - shh * .04)}" font-size="${full ? .3 : .53}" font-family="Fredoka, sans-serif" font-weight="700" fill="${o.over ? "#b3344f" : "#5a3a28"}" text-anchor="middle" dominant-baseline="central">${n}</text>`;
    return s + `</g>`;
  }

  /* ---------- bridges (cell units) ---------- */
  function plankRun(x1, y1, x2, y2, bw, mode, rail, sag) {
    const full = mode === "full", sw = full ? .03 : .045;
    const horiz = Math.abs(y2 - y1) < 1e-6, len = Math.hypot(x2 - x1, y2 - y1);
    const step = full ? .095 : .12, n = Math.max(2, Math.round(len / step));
    const pt = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + (horiz ? sag * Math.sin(Math.PI * t) : 0)];
    let s = "";
    // soft plum shadow for contrast on the pink sky
    const shadow = [];
    for (let i = 0; i <= 20; i++) shadow.push(pt(i / 20));
    s += `<path d="M${shadow.map(([x, y]) => `${f(x + .03)},${f(y + .06)}`).join(" L")}" stroke="#5b3f73" stroke-opacity=".2" stroke-width="${f(bw)}" fill="none"/>`;
    // ropes along both edges
    const edge = (off) => "M" + shadow.map(([x, y]) => horiz ? `${f(x)},${f(y + off)}` : `${f(x + off)},${f(y)}`).join(" L");
    s += `<path d="${edge(-bw / 2)}" stroke="${O}" stroke-width="${f(sw * 1.2)}" fill="none"/><path d="${edge(bw / 2)}" stroke="${O}" stroke-width="${f(sw * 1.2)}" fill="none"/>`;
    for (let i = 0; i < n; i++) {
      const [x, y] = pt((i + .5) / n), pw = len / n * .74;
      s += horiz ? `<rect x="${f(x - pw / 2)}" y="${f(y - bw / 2)}" width="${f(pw)}" height="${f(bw)}" rx="${f(sw * .5)}" fill="${i % 3 === 1 ? "#d29a60" : "#e0ac70"}" stroke="${O}" stroke-width="${f(sw)}"/>`
        : `<rect x="${f(x - bw / 2)}" y="${f(y - pw / 2)}" width="${f(bw)}" height="${f(pw)}" rx="${f(sw * .5)}" fill="${i % 3 === 1 ? "#d29a60" : "#e0ac70"}" stroke="${O}" stroke-width="${f(sw)}"/>`;
    }
    // hand rope with little posts (single horizontal bridges in full mode)
    if (rail && horiz) {
      const h = bw * .9;
      s += `<path d="${edge(-bw / 2 - h)}" stroke="${O}" stroke-width="${f(sw * 1.1)}" fill="none"/>`;
      for (let i = 1; i < n; i += 3) { const [x, y] = pt(i / n); s += `<path d="M${f(x)},${f(y - bw / 2)} V${f(y - bw / 2 - h)}" stroke="${O}" stroke-width="${f(sw * .9)}"/>`; }
    }
    return s;
  }
  // bridge(a, b, count, mode): a,b = {cx, cy}
  function bridge(a, b, count, mode) {
    if (!count) return "";
    const full = mode === "full";
    const horiz = Math.abs(a.cy - b.cy) < 1e-6;
    const lift = full ? .115 : .02;
    const x1 = Math.min(a.cx, b.cx), x2 = Math.max(a.cx, b.cx), y1 = Math.min(a.cy, b.cy), y2 = Math.max(a.cy, b.cy);
    const len = horiz ? x2 - x1 : y2 - y1;
    const sag = horiz ? Math.min(.09, len * .022) : 0;
    let s = `<g class="bridge">`;
    if (count === 1) {
      const bw = full ? .2 : .22;
      s += horiz ? plankRun(x1, y1 - lift, x2, y1 - lift, bw, mode, full, sag) : plankRun(x1, y1, x1, y2, bw, mode, false, 0);
    } else {
      const bw = full ? .14 : .16, off = full ? .13 : .15;
      if (horiz) { s += plankRun(x1, y1 - lift - off, x2, y1 - lift - off, bw, mode, false, sag) + plankRun(x1, y1 - lift + off, x2, y1 - lift + off, bw, mode, false, sag); }
      else { s += plankRun(x1 - off, y1, x1 - off, y2, bw, mode, false, 0) + plankRun(x1 + off, y1, x1 + off, y2, bw, mode, false, 0); }
    }
    return s + `</g>`;
  }
  // lanterns along a bridge (win), t0..t1 lit fraction
  function lanterns(a, b, count, mode) {
    const full = mode === "full", horiz = Math.abs(a.cy - b.cy) < 1e-6;
    const x1 = Math.min(a.cx, b.cx), x2 = Math.max(a.cx, b.cx), y1 = Math.min(a.cy, b.cy), y2 = Math.max(a.cy, b.cy);
    const len = horiz ? x2 - x1 : y2 - y1, inner = len - 1.2;
    if (inner <= 0) return "";
    const n = Math.max(1, Math.round(inner / .9)), lift = full ? .115 : .02;
    let s = "";
    for (let i = 0; i < n; i++) {
      const t = .6 + inner * (i + .5) / n;
      const x = horiz ? x1 + t : x1 + (count === 2 ? .3 : .2), y = horiz ? y1 - lift - (count === 2 ? .3 : .34) : y1 + t;
      s += `<g class="lantern"><g class="glowc"><circle cx="${f(x)}" cy="${f(y)}" r=".2" fill="#ffc25a" opacity=".14"/><circle cx="${f(x)}" cy="${f(y)}" r=".13" fill="#ffd36a" opacity=".22"/><circle cx="${f(x)}" cy="${f(y)}" r=".075" fill="#ffe9a0" opacity=".35"/></g><path d="M${f(x)},${f(y + .2)} V${f(y + .04)}" stroke="${O}" stroke-width=".025"/>` +
        `<rect x="${f(x - .04)}" y="${f(y - .05)}" width=".08" height=".1" rx=".02" fill="#ffd95a" stroke="${O}" stroke-width=".022"/><path d="M${f(x - .05)},${f(y - .05)} H${f(x + .05)}" stroke="${O}" stroke-width=".03"/></g>`;
    }
    return s;
  }

  window.CASTLES = { island, bridge, lanterns, cloud, spark, ROOFS, O };
})();
