// All the look-and-words of Many Monsters, in one place. The spooky makeover (Jaime's pick, 2026-12-31, round 2):
// LANTERN GRAVEYARD is the default look and FIREFLY BAYOU the second one, switched by the little two-way pill in the
// row under the title (saved in the game's own save; the first visit is always the Graveyard).
// Each look has seven monster types, each with its own body, hide, face and features (horns, ears, hands, feet,
// tails, lures) that break the outline; the board is a mossy lawn inside a stone wall, or black water inside an old
// dock; the monster who lives under things is the Crypt Ghoul (in the crypt door) or the Bog Lurker (under the dock).
// Flat fills, no gradients, one near-black outline per look. House trees and props draw the lanterns and pines.
// window.THEMES = { graveyard, bayou }; game.js picks one as THEME.
window.THEMES = (() => {
  "use strict";
  const f = v => +(+v).toFixed(2);
  const pt = (a, r, cx, cy) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  // the cap of a circle above the chord from angle a1 round (clockwise, over the top) to angle a2: an eyelid
  const seg = (cx, cy, r, a1, a2) => { const [x1, y1] = pt(a1, r, cx, cy), [x2, y2] = pt(a2, r, cx, cy), span = ((a2 - a1) % 360 + 360) % 360;
    return `M${f(x1)} ${f(y1)}A${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${f(x2)} ${f(y2)}Z`; };
  const teethRow = (x0, x1, y, h, n) => { let d = ""; const s = (x1 - x0) / n; for (let i = 0; i < n; i++) d += `M${f(x0 + s * i)} ${f(y)}L${f(x0 + s * (i + .5))} ${f(y + h)}L${f(x0 + s * (i + 1))} ${f(y)}Z`; return d; };
  const MOON = "M16.01 2.62A10.2 10.2 0 1 0 20.61 17.46A7.8 7.8 0 0 1 16.01 2.62Z";   // the house crescent (house-icons.js)
  const HOUSE_YELLOW = "#ffd45e";

  // ---------- house art helpers ----------
  function lum(hex) { const n = parseInt(hex.slice(1), 16); return (.3 * (n >> 16) + .59 * ((n >> 8) & 255) + .11 * (n & 255)) / 255; }
  // a house tree as a flat silhouette (one fill, no line), for far-off rows
  function flatTree(kind, x, y, s, c) {
    if (!window.HOUSE_TREES) return "";
    return HOUSE_TREES.svg(kind, f(x), f(y), f(s), 0, { simple: true }).replace(/fill="#[0-9a-fA-F]{6}"/g, `fill="${c}"`)
      .replace(/ stroke="[^"]*" stroke-width="[^"]*"/g, "").replace(/fill="none" stroke="[^"]*"/g, `fill="none" stroke="none"`);
  }
  const prop = (name, o, O) => window.HOUSE_PROPS ? HOUSE_PROPS.svg(name, o).replace(/#7a4e32/g, O) : "";
  const moon = (x, y, s, O, c = HOUSE_YELLOW) => `<path transform="translate(${f(x)} ${f(y)}) scale(${f(s)}) translate(-12 -12)" d="${MOON}" fill="${c}" stroke="${O}" stroke-width="${f(1.6)}" stroke-linejoin="round"/>`;
  const sparkle = (x, y, r, c) => `<path transform="translate(${f(x)} ${f(y)}) scale(${f(r / 10)})" d="M0-10q1.6 8.4 10 10-8.4 1.6-10 10-1.6-8.4-10-10 8.4-1.6 10-10Z" fill="${c}"/>`;
  // a firefly: a flat little beetle with a lit tail and a soft round halo (flat, see-through)
  function firefly(th, x, y, s, a = 0, cls = "") {
    return `<g class="fly${cls}" transform="translate(${f(x)} ${f(y)}) rotate(${a}) scale(${f(s)})"><circle class="halo" cy="6" r="9" fill="${th.ffHalo}" opacity=".45"/><circle cy="5" r="5.2" fill="${th.ffTail}" stroke="${th.O}" stroke-width="1.3"/>` +
      `<path d="M0-6.5C-5-6.5-6.2-1.5-5.4 2.6-4.6 4.4-2 4.6 0 3.4 2 4.6 4.6 4.4 5.4 2.6 6.2-1.5 5-6.5 0-6.5Z" fill="${th.ffBody}" stroke="${th.O}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<path d="M0-6v9" stroke="${th.O}" stroke-width="1"/><circle cy="-8.4" r="2.6" fill="${th.ffBody}" stroke="${th.O}" stroke-width="1.3"/><path d="M-1.2-10.5Q-2.6-13-4-12.6M1.2-10.5Q2.6-13 4-12.6" stroke="${th.O}" stroke-width="1" fill="none" stroke-linecap="round"/></g>`;
  }

  // ======================================================================================
  // shapes: one closed outline round a set of squares (any number of loops)
  // ======================================================================================
  function loops(cells) {
    const set = new Set(cells.map(c => c + "")), has = (x, y) => set.has(x + "," + y), E = new Map();
    const add = (a, b) => { const k = a + ""; if (!E.has(k)) E.set(k, []); E.get(k).push(b); };
    for (const [x, y] of cells) {
      if (!has(x, y - 1)) add([x, y], [x + 1, y]);
      if (!has(x + 1, y)) add([x + 1, y], [x + 1, y + 1]);
      if (!has(x, y + 1)) add([x + 1, y + 1], [x, y + 1]);
      if (!has(x - 1, y)) add([x, y + 1], [x, y]);
    }
    const out = [];
    while (E.size) {
      const k0 = E.keys().next().value, start = k0.split(",").map(Number); let cur = start; const pts = [cur];
      for (let guard = 0; guard < 4000; guard++) { const k = cur + "", a = E.get(k); if (!a) break; const nx = a.shift(); if (!a.length) E.delete(k); cur = nx; if (cur + "" === start + "") break; pts.push(cur); }
      const s = pts.filter((p, i) => { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length]; return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1])); });
      if (s.length >= 4) out.push(s);
    }
    return out;
  }
  // st: { r: corner radius, top, bottom: "flat"|"fringe"|"scallop"|"zig"|"fur" }; cs = square size
  function shapePath(cells, cs, ox, oy, st) {
    let d = "";
    const rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5; return x - Math.floor(x); };
    for (const lp of loops(cells)) {
      const P = lp.map(([x, y]) => [ox + x * cs, oy + y * cs]), n = P.length;
      const dir = (a, b) => [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])], len = (a, b) => Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
      const rv = P.map((p, i) => { const a = P[(i - 1 + n) % n], b = P[(i + 1) % n], d1 = dir(a, p), d2 = dir(p, b), cr = d1[0] * d2[1] - d1[1] * d2[0];
        return Math.min(cr > 0 ? st.r : st.r * .55, len(a, p) / 2, len(p, b) / 2); });
      for (let i = 0; i < n; i++) {
        const A = P[i], B = P[(i + 1) % n], [dx, dy] = dir(A, B), nx = -dy, ny = dx;   // (nx, ny) points into the shape
        const s = [A[0] + dx * rv[i], A[1] + dy * rv[i]], e = [B[0] - dx * rv[(i + 1) % n], B[1] - dy * rv[(i + 1) % n]];
        if (i === 0) d += `M${f(s[0])} ${f(s[1])}`;
        const side = dx > 0 ? "top" : dx < 0 ? "bottom" : "x", kind = side === "top" ? st.top : side === "bottom" ? st.bottom : "flat";
        const L = len(s, e);
        if (kind === "flat" || L < cs * .3) d += `L${f(e[0])} ${f(e[1])}`;
        else if (kind === "spikes" || kind === "zig" || kind === "fringe" || kind === "fur") {
          const per = kind === "spikes" ? cs * .3 : kind === "fur" ? cs * .2 : cs * .36, cnt = Math.max(1, Math.round(L / per)), h0 = kind === "spikes" ? cs * .09 : kind === "fur" ? cs * .07 : cs * .1;
          for (let k = 0; k < cnt; k++) { const t = (k + .5) / cnt, t1 = (k + 1) / cnt, h = (kind === "fringe" || kind === "fur") ? h0 * (.7 + .7 * rnd(k + A[0] + A[1])) : h0;
            d += `L${f(s[0] + (e[0] - s[0]) * t + nx * h)} ${f(s[1] + (e[1] - s[1]) * t + ny * h)}L${f(s[0] + (e[0] - s[0]) * t1)} ${f(s[1] + (e[1] - s[1]) * t1)}`; }
        } else if (kind === "scallop") {
          const cnt = Math.max(1, Math.round(L / (cs * .5))), h = cs * .08;
          for (let k = 0; k < cnt; k++) { const t0 = k / cnt, t1 = (k + 1) / cnt, tm = (t0 + t1) / 2;
            const q1 = [s[0] + (e[0] - s[0]) * t1 + (k < cnt - 1 ? nx * h : 0), s[1] + (e[1] - s[1]) * t1 + (k < cnt - 1 ? ny * h : 0)];
            const c = [s[0] + (e[0] - s[0]) * tm - nx * h * 1.1, s[1] + (e[1] - s[1]) * tm - ny * h * 1.1];
            d += `Q${f(c[0])} ${f(c[1])} ${f(q1[0])} ${f(q1[1])}`; }
        }
        const C = P[(i + 2) % n], [ex, ey] = dir(B, C), r2 = rv[(i + 1) % n];
        d += `Q${f(B[0])} ${f(B[1])} ${f(B[0] + ex * r2)} ${f(B[1] + ey * r2)}`;
      }
      d += "Z";
    }
    return d;
  }
  // region geometry: the top-most and bottom-most edge runs, and the lowest left / right edge squares
  function geom(cells, cs, ox, oy) {
    const set = new Set(cells.map(c => c + "")), has = (x, y) => set.has(x + "," + y);
    const runs = (dy) => {
      const rows = {};
      for (const [x, y] of cells) if (!has(x, y + dy)) (rows[y] = rows[y] || []).push(x);
      const out = [];
      for (const y in rows) { const xs = rows[y].sort((a, b) => a - b); let a = xs[0], p = xs[0];
        for (let i = 1; i <= xs.length; i++) { if (i < xs.length && xs[i] === p + 1) { p = xs[i]; continue; } out.push({ y: +y, a, b: p }); if (i < xs.length) { a = p = xs[i]; } } }
      return out;
    };
    const tops = runs(-1), bots = runs(1);
    const minY = Math.min(...tops.map(r => r.y)), maxY = Math.max(...bots.map(r => r.y));
    const pick = (rs, y) => rs.filter(r => r.y === y).sort((p, q) => (q.b - q.a) - (p.b - p.a))[0];
    const t = pick(tops, minY), b = pick(bots, maxY);
    const lefts = cells.filter(([x, y]) => !has(x - 1, y)).sort((p, q) => q[1] - p[1]);
    const rights = cells.filter(([x, y]) => !has(x + 1, y)).sort((p, q) => q[1] - p[1]);
    return {
      n: cells.length, set, cs, ox, oy,
      top: { x0: ox + t.a * cs, x1: ox + (t.b + 1) * cs, y: oy + t.y * cs },
      bot: { x0: ox + b.a * cs, x1: ox + (b.b + 1) * cs, y: oy + (b.y + 1) * cs },
      left: { x: ox + lefts[0][0] * cs, y: oy + lefts[0][1] * cs },
      right: { x: ox + (rights[0][0] + 1) * cs, y: oy + rights[0][1] * cs },
    };
  }

  // ======================================================================================
  // features that break the outline (drawn over every body, under every face)
  // ======================================================================================
  function attach(path, fill, O, lw, patch, pfill) {
    return `<path d="${path}" fill="${fill}" stroke="${O}" stroke-width="${f(lw)}" stroke-linejoin="round"/>` + (patch ? `<path d="${patch}" fill="${pfill}"/>` : "");
  }
  const dbl = (d, O, w, c, w2) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const TOP = {
    catears(g, c, th, body) { const u = g.cs, { x0, x1, y } = g.top, lw = 2.1 * u / 48, L = x1 - x0, w = Math.min(.3 * u, L * .3); let s = "";
      [[x0 + .1 * u, 1], [x1 - .1 * u, -1]].forEach(([e, d]) => { const a = e, b = e + d * w;
        s += attach(`M${f(a)} ${f(y + .07 * u)}L${f(a + d * .04 * u)} ${f(y - .27 * u)}L${f(b)} ${f(y + .07 * u)}Z`, body, th.O, lw, `M${f(Math.min(a, b) + .05 * u)} ${f(y + lw * .55)}h${f(w - .1 * u)}v${f(.1 * u)}h${f(-(w - .1 * u))}Z`, body);
        s += `<path d="M${f(a + d * .07 * u)} ${f(y + .01 * u)}L${f(a + d * .08 * u)} ${f(y - .17 * u)}L${f(a + d * (w - .1 * u))} ${f(y + .01 * u)}Z" fill="${c.deep}"/>`; });
      return s; },
    horns(g, c, th, body) { const u = g.cs, { x0, x1, y } = g.top, lw = 2.1 * u / 48; let s = "";
      [[x0 + .24 * u, 1], [x1 - .24 * u, -1]].forEach(([m, d]) => {
        s += attach(`M${f(m - .07 * u)} ${f(y + .06 * u)}Q${f(m - .04 * u * d - .02 * u)} ${f(y - .14 * u)} ${f(m - d * .17 * u)} ${f(y - .27 * u)}Q${f(m + d * .06 * u)} ${f(y - .18 * u)} ${f(m + .07 * u)} ${f(y + .06 * u)}Z`, c.deep, th.O, lw,
          `M${f(m - .05 * u)} ${f(y + lw * .55)}h${f(.1 * u)}v${f(.08 * u)}h${f(-.1 * u)}Z`, body); });
      return s; },
    nubs(g, c, th, body) { const u = g.cs, { x0, x1, y } = g.top, lw = 2.1 * u / 48; let s = "";
      [x0 + .26 * u, x1 - .26 * u].forEach((m) => {
        s += attach(`M${f(m - .1 * u)} ${f(y + .06 * u)}Q${f(m - .1 * u)} ${f(y - .12 * u)} ${f(m - .02 * u)} ${f(y - .2 * u)}Q${f(m + .1 * u)} ${f(y - .14 * u)} ${f(m + .1 * u)} ${f(y + .06 * u)}Z`, th.horn, th.O, lw,
          `M${f(m - .08 * u)} ${f(y + lw * .55)}h${f(.16 * u)}v${f(.08 * u)}h${f(-.16 * u)}Z`, body);
        s += `<path d="M${f(m - .09 * u)} ${f(y - .05 * u)}q${f(.09 * u)} ${f(.04 * u)} ${f(.18 * u)} 0M${f(m - .06 * u)} ${f(y - .13 * u)}q${f(.06 * u)} ${f(.03 * u)} ${f(.13 * u)} 0" fill="none" stroke="${th.hornD}" stroke-width="${f(1.3 * u / 48)}"/>`; });
      return s; },
    ram(g, c, th) { const u = g.cs, { x0, x1, y } = g.top; let s = "";
      [[x0 + .26 * u, 1], [x1 - .26 * u, -1]].forEach(([m, d]) => { const X = (k) => f(m + d * k * u);
        s += dbl(`M${X(.03)} ${f(y + .08 * u)}C${X(-.02)} ${f(y - .2 * u)} ${X(-.25)} ${f(y - .22 * u)} ${X(-.23)} ${f(y - .06 * u)}C${X(-.22)} ${f(y + .03 * u)} ${X(-.12)} ${f(y + .02 * u)} ${X(-.13)} ${f(y - .06 * u)}`, th.O, .1 * u, th.horn, .055 * u); });
      return s; },
    spikes(g, c, th, body) { const u = g.cs, { x0, x1, y } = g.top, lw = 2 * u / 48, a = x0 + .16 * u, b = x1 - .16 * u, n = Math.max(2, Math.round((b - a) / (.22 * u))), w = (b - a) / n; let s = "";
      for (let i = 0; i < n; i++) s += attach(`M${f(a + i * w + w * .08)} ${f(y + .05 * u)}L${f(a + i * w + w * .5)} ${f(y - .15 * u)}L${f(a + (i + 1) * w - w * .08)} ${f(y + .05 * u)}Z`, c.deep, th.O, lw);
      return s + `<path d="M${f(a)} ${f(y + lw * .55)}H${f(b)}v${f(.07 * u)}H${f(a)}Z" fill="${body}"/>`; },
    stem(g, c, th, body) { const u = g.cs, { x0, x1, y } = g.top, m = (x0 + x1) / 2 - .06 * u, lw = 2 * u / 48;
      return dbl(`M${f(m + .04 * u)} ${f(y - .12 * u)}q${f(.12 * u)} ${f(-.1 * u)} ${f(.2 * u)} ${f(-.02 * u)}q${f(.06 * u)} ${f(.08 * u)} ${f(-.03 * u)} ${f(.07 * u)}`, th.O, .06 * u, th.vine, .028 * u) +
        attach(`M${f(m - .06 * u)} ${f(y + .06 * u)}L${f(m - .05 * u)} ${f(y - .12 * u)}Q${f(m - .02 * u)} ${f(y - .2 * u)} ${f(m + .08 * u)} ${f(y - .2 * u)}L${f(m + .06 * u)} ${f(y + .06 * u)}Z`, th.stemC, th.O, lw,
          `M${f(m - .04 * u)} ${f(y + lw * .55)}h${f(.08 * u)}v${f(.07 * u)}h${f(-.08 * u)}Z`, body); },
    wisp(g, c, th, body) { const u = g.cs, { x0, x1, y } = g.top, m = (x0 + x1) / 2, lw = 2.1 * u / 48;
      return attach(`M${f(m - .16 * u)} ${f(y + .06 * u)}C${f(m - .18 * u)} ${f(y - .1 * u)} ${f(m - .02 * u)} ${f(y - .1 * u)} ${f(m - .04 * u)} ${f(y - .3 * u)}C${f(m + .1 * u)} ${f(y - .2 * u)} ${f(m + .2 * u)} ${f(y - .1 * u)} ${f(m + .16 * u)} ${f(y + .06 * u)}Z`, body, th.O, lw,
        `M${f(m - .13 * u)} ${f(y + lw * .55)}h${f(.26 * u)}v${f(.08 * u)}h${f(-.26 * u)}Z`, body) +
        `<path d="M${f(m - .02 * u)} ${f(y - .02 * u)}q${f(.06 * u)} ${f(-.08 * u)} 0 ${f(-.16 * u)}" fill="none" stroke="${c.light}" stroke-width="${f(1.6 * u / 48)}" stroke-linecap="round"/>`; },
    lure(g, c, th) { const u = g.cs, { x0, x1, y } = g.top, m = x0 + Math.min(.42 * u, (x1 - x0) / 2);
      return dbl(`M${f(m)} ${f(y + .06 * u)}Q${f(m - .03 * u)} ${f(y - .3 * u)} ${f(m + .17 * u)} ${f(y - .28 * u)}`, th.O, .075 * u, c.deep, .035 * u) +
        `<circle cx="${f(m + .2 * u)}" cy="${f(y - .23 * u)}" r="${f(.13 * u)}" fill="${th.eye}" opacity=".28"/><circle cx="${f(m + .2 * u)}" cy="${f(y - .23 * u)}" r="${f(.065 * u)}" fill="${th.eye}" stroke="${th.O}" stroke-width="${f(1.6 * u / 48)}"/>`; },
    antlers(g, c, th) { const u = g.cs, { x0, x1, y } = g.top; let s = "";
      [[x0 + .26 * u, 1], [x1 - .26 * u, -1]].forEach(([m, d]) => { const X = (k) => f(m + d * k * u), Y = (k) => f(y + k * u);
        const p = `M${X(.02)} ${Y(.06)}L${X(-.04)} ${Y(-.16)}L${X(-.02)} ${Y(-.3)}M${X(-.04)} ${Y(-.16)}L${X(-.17)} ${Y(-.24)}M${X(-.02)} ${Y(-.07)}L${X(.08)} ${Y(-.17)}`;
        s += dbl(p, th.O, .085 * u, th.horn, .04 * u);
        s += `<path d="M${X(-.15)} ${Y(-.235)}q${f(-d * .03 * u)} ${f(.08 * u)} ${f(d * .01 * u)} ${f(.13 * u)}q${f(d * .02 * u)} ${f(-.06 * u)} ${f(d * .04 * u)} ${f(-.11 * u)}Z" fill="${th.moss}" stroke="${th.O}" stroke-width="${f(1.3 * u / 48)}" stroke-linejoin="round"/>`; });
      return s; },
    reeds(g, c, th) { const u = g.cs, { x0, x1, y } = g.top, m = (x0 + x1) / 2; let s = "";
      [[-.12, -.26, -.2], [.0, .02, -.33], [.12, .22, -.22]].forEach(([dx, tx, ty]) => { s += `<path d="M${f(m + dx * u - .03 * u)} ${f(y + .05 * u)}Q${f(m + dx * u)} ${f(y + ty * u * .5)} ${f(m + tx * u)} ${f(y + ty * u)}Q${f(m + dx * u + .03 * u)} ${f(y + ty * u * .4)} ${f(m + dx * u + .04 * u)} ${f(y + .05 * u)}Z" fill="${th.reed}" stroke="${th.O}" stroke-width="${f(1.6 * u / 48)}" stroke-linejoin="round"/>`; });
      s += dbl(`M${f(m - .2 * u)} ${f(y + .04 * u)}L${f(m - .24 * u)} ${f(y - .32 * u)}`, th.O, .05 * u, th.reed, .022 * u) + `<rect x="${f(m - .285 * u)}" y="${f(y - .31 * u)}" width="${f(.08 * u)}" height="${f(.16 * u)}" rx="${f(.04 * u)}" transform="rotate(-6 ${f(m - .245 * u)} ${f(y - .23 * u)})" fill="${th.cattail}" stroke="${th.O}" stroke-width="${f(1.5 * u / 48)}"/>`;
      return s; },
    leafhat(g, c, th) { const u = g.cs, { x1, y: y0 } = g.top, y = y0 - .01 * u, m = x1 - .32 * u, rx = .22 * u, lw = 1.9 * u / 48;
      return `<g transform="rotate(-8 ${f(m)} ${f(y)})"><path d="M${f(m)} ${f(y - .02 * u)}L${f(m + rx * .9)} ${f(y - .1 * u)}A${f(rx)} ${f(.11 * u)} 0 1 1 ${f(m + rx * .35)} ${f(y - .13 * u)}Z" fill="${th.pad}" stroke="${th.O}" stroke-width="${f(lw)}" stroke-linejoin="round"/>` +
        `<path d="M${f(m - rx * .6)} ${f(y - .06 * u)}Q${f(m - rx * .2)} ${f(y - .12 * u)} ${f(m + rx * .2)} ${f(y - .1 * u)}" fill="none" stroke="${th.padD}" stroke-width="${f(1.4 * u / 48)}" stroke-linecap="round"/>` +
        `<path d="M${f(m - rx * .45)} ${f(y - .14 * u)}l${f(-.04 * u)} ${f(-.1 * u)} ${f(.05 * u)} ${f(.04 * u)} ${f(.03 * u)} ${f(-.08 * u)} ${f(.03 * u)} ${f(.08 * u)} ${f(.05 * u)} ${f(-.04 * u)} ${f(-.04 * u)} ${f(.1 * u)}Z" fill="${th.lily}" stroke="${th.O}" stroke-width="${f(1.4 * u / 48)}" stroke-linejoin="round"/></g>`; },
    shawl(g, c, th) { const u = g.cs, { x0, x1, y } = g.top, a = x0 + .03 * u, b = x1 - .03 * u, n = Math.max(3, Math.round((b - a) / (.14 * u))), w = (b - a) / n;
      let d = `M${f(a)} ${f(y + .1 * u)}Q${f(a)} ${f(y - .06 * u)} ${f(a + .12 * u)} ${f(y - .07 * u)}H${f(b - .12 * u)}Q${f(b)} ${f(y - .06 * u)} ${f(b)} ${f(y + .1 * u)}`;
      for (let i = n - 1; i >= 0; i--) { const L = (.16 + .14 * ((i * 7 + 3) % 5) / 4) * u, xm = a + (i + .5) * w; d += `L${f(xm + w * .32)} ${f(y + .1 * u)}L${f(xm)} ${f(y + L)}L${f(xm - w * .32)} ${f(y + .1 * u)}`; }
      return `<path d="${d}Z" fill="${th.moss}" stroke="${th.O}" stroke-width="${f(1.8 * u / 48)}" stroke-linejoin="round"/>`; },
  };
  const SIDE = {
    hands(g, c, th, body, webbed) { const u = g.cs, lw = 1.9 * u / 48; let s = "";
      [[g.left.x, g.left.y, -1]].concat(g.tail ? [] : [[g.right.x, g.right.y, 1]]).forEach(([x, y0, d]) => { const y = y0 + .62 * u, cx = x + d * .02 * u;
        s += `<ellipse cx="${f(cx)}" cy="${f(y)}" rx="${f(.1 * u)}" ry="${f(.12 * u)}" fill="${body}" stroke="${th.O}" stroke-width="${f(lw)}"/>`;
        if (webbed) [-.07, 0, .07].forEach(k => s += `<circle cx="${f(cx + d * .09 * u)}" cy="${f(y + k * u)}" r="${f(.035 * u)}" fill="${body}" stroke="${th.O}" stroke-width="${f(1.4 * u / 48)}"/>`);
        else [-.06, .01, .08].forEach(k => s += `<path d="M${f(cx + d * .08 * u)} ${f(y + k * u - .025 * u)}l${f(d * .08 * u)} ${f(.02 * u)}l${f(-d * .07 * u)} ${f(.035 * u)}Z" fill="${th.tooth}" stroke="${th.O}" stroke-width="${f(1.2 * u / 48)}" stroke-linejoin="round"/>`);
        s += `<path d="M${f(cx - .02 * u * d)} ${f(y - .03 * u)}h${f(d * .06 * u)}M${f(cx - .02 * u * d)} ${f(y + .04 * u)}h${f(d * .06 * u)}" stroke="${c.deep}" stroke-width="${f(1.3 * u / 48)}" stroke-linecap="round"/>`; });
      return s; },
    webhands(g, c, th, body) { return SIDE.hands(g, c, th, body, true); },
    wings(g, c, th, body) { const u = g.cs, lw = 1.9 * u / 48; let s = "";
      [[g.left.x, g.left.y, -1], [g.right.x, g.right.y, 1]].forEach(([x, y0, d]) => { const y = y0 + .18 * u, X = (k) => f(x + d * k * u), Y = (k) => f(y + k * u);
        s += attach(`M${X(-.06)} ${Y(0)}L${X(.17)} ${Y(-.06)}L${X(.12)} ${Y(.1)}Q${X(.15)} ${Y(.16)} ${X(.08)} ${Y(.2)}Q${X(.07)} ${Y(.28)} ${X(-.06)} ${Y(.32)}Z`, c.deep, th.O, lw,
          `M${X(-.065)} ${Y(.03)}L${X(-.01)} ${Y(.03)}L${X(-.01)} ${Y(.28)}L${X(-.065)} ${Y(.28)}Z`, body);
        s += `<path d="M${X(.01)} ${Y(.02)}L${X(.13)} ${Y(-.03)}M${X(.01)} ${Y(.12)}L${X(.1)} ${Y(.15)}" stroke="${th.O}" stroke-width="${f(1.3 * u / 48)}" stroke-linecap="round"/>`; });
      return s; },
    fins(g, c, th, body) { const u = g.cs, lw = 1.9 * u / 48; let s = "";
      [[g.left.x, g.left.y, -1], [g.right.x, g.right.y, 1]].forEach(([x, y0, d]) => { const y = y0 + .2 * u, X = (k) => f(x + d * k * u), Y = (k) => f(y + k * u);
        s += attach(`M${X(-.05)} ${Y(0)}L${X(.15)} ${Y(-.06)}Q${X(.11)} ${Y(.02)} ${X(.16)} ${Y(.07)}Q${X(.11)} ${Y(.12)} ${X(.14)} ${Y(.2)}L${X(-.05)} ${Y(.22)}Z`, c.deep, th.O, lw,
          `M${X(-.055)} ${Y(.03)}L${X(-.01)} ${Y(.03)}L${X(-.01)} ${Y(.19)}L${X(-.055)} ${Y(.19)}Z`, body);
        s += `<path d="M${X(.01)} ${Y(.05)}L${X(.11)} ${Y(.0)}M${X(.01)} ${Y(.15)}L${X(.11)} ${Y(.16)}" stroke="${c.fill}" stroke-width="${f(1.3 * u / 48)}" stroke-linecap="round"/>`; });
      return s; },
  };
  const LOW = {
    feet(g, c, th) { const u = g.cs, { x0, x1, y } = g.bot, L = x1 - x0, lw = 1.9 * u / 48, xs = L > 1.5 * u ? [x0 + .38 * u, x1 - .38 * u] : [x0 + L * .3, x1 - L * .3]; let s = "";
      xs.forEach((x) => { s += `<ellipse cx="${f(x)}" cy="${f(y + .01 * u)}" rx="${f(.12 * u)}" ry="${f(.065 * u)}" fill="${c.deep}" stroke="${th.O}" stroke-width="${f(lw)}"/>`;
        [-.07, 0, .07].forEach(k => s += `<path d="M${f(x + k * u - .025 * u)} ${f(y + .055 * u)}l${f(.025 * u)} ${f(.06 * u)}l${f(.025 * u)} ${f(-.06 * u)}Z" fill="${th.tooth}" stroke="${th.O}" stroke-width="${f(1.1 * u / 48)}" stroke-linejoin="round"/>`); });
      return s; },
    tail(g, c, th, body, tip) { const u = g.cs, { x1, y } = g.bot, X = (k) => f(x1 + k * u), Y = (k) => f(y + k * u);
      let s = dbl(`M${X(-.1)} ${Y(-.14)}C${X(.12)} ${Y(-.1)} ${X(.2)} ${Y(-.26)} ${X(.1)} ${Y(-.36)}`, th.O, .085 * u, body, .042 * u);
      if (tip === "arrow") s += `<path d="M${X(.02)} ${Y(-.36)}L${X(.13)} ${Y(-.47)}L${X(.17)} ${Y(-.32)}Z" fill="${c.deep}" stroke="${th.O}" stroke-width="${f(1.6 * u / 48)}" stroke-linejoin="round"/>`;
      else if (tip === "fluff") s += `<path d="M${X(.04)} ${Y(-.33)}q${f(-.04 * u)} ${f(-.1 * u)} ${f(.05 * u)} ${f(-.13 * u)}q${f(.09 * u)} ${f(.03 * u)} ${f(.05 * u)} ${f(.13 * u)}Z" fill="${c.deep}" stroke="${th.O}" stroke-width="${f(1.6 * u / 48)}" stroke-linejoin="round"/>`;
      return s; },
    arrowtail(g, c, th, body) { return LOW.tail(g, c, th, body, "arrow"); },
    fluffytail(g, c, th, body) { return LOW.tail(g, c, th, body, "fluff"); },
  };

  // ---------- hides (clipped inside the body, in the body's own deeper tone; on every finished monster) ----------
  function texPoints(g, dot, offs) {
    const u = g.cs, fx = g.ox + dot.x / 2 * u, fy = g.oy + dot.y / 2 * u, pts = [];
    for (const k of g.set) { const [x, y] = k.split(",").map(Number);
      offs.forEach(([a, b], i) => { const px = g.ox + (x + ((y % 2) ? (a + .5) % 1 : a)) * u, py = g.oy + (y + b) * u;
        if (Math.abs(px - fx) < .58 * u && Math.abs(py - fy) < .52 * u) return; pts.push([px, py, (x * 3 + y * 5 + i) % 4]); }); }
    return pts;
  }
  const TEX = {
    scales(g, dot, c) { const u = g.cs, w = 1.7 * u / 48; return texPoints(g, dot, [[.25, .3], [.75, .72]]).map(([x, y]) => `<path d="M${f(x - .12 * u)} ${f(y)}a${f(.06 * u)} ${f(.06 * u)} 0 0 0 ${f(.12 * u)} 0a${f(.06 * u)} ${f(.06 * u)} 0 0 0 ${f(.12 * u)} 0M${f(x - .06 * u)} ${f(y + .08 * u)}a${f(.06 * u)} ${f(.06 * u)} 0 0 0 ${f(.12 * u)} 0" fill="none" stroke="${c.deep}" stroke-width="${f(w)}" stroke-linecap="round"/>`).join(""); },
    ribs(g, dot, c) { const u = g.cs, w = 1.8 * u / 48; return texPoints(g, dot, [[.3, .5], [.75, .5]]).map(([x, y]) => `<path d="M${f(x - .05 * u)} ${f(y - .2 * u)}q${f(-.06 * u)} ${f(.2 * u)} 0 ${f(.4 * u)}" fill="none" stroke="${c.deep}" stroke-width="${f(w)}" stroke-linecap="round"/>`).join(""); },
    wisps(g, dot, c) { const u = g.cs, w = 1.7 * u / 48; return texPoints(g, dot, [[.3, .35], [.7, .75]]).map(([x, y]) => `<path d="M${f(x - .1 * u)} ${f(y + .04 * u)}q${f(.05 * u)} ${f(-.1 * u)} ${f(.1 * u)} ${f(-.03 * u)}t${f(.1 * u)} ${f(-.02 * u)}" fill="none" stroke="${c.deep}" stroke-width="${f(w)}" stroke-linecap="round"/>`).join(""); },
    bone(g, dot, c) { const u = g.cs, w = 1.6 * u / 48; return texPoints(g, dot, [[.3, .3], [.72, .7]]).map(([x, y, r]) => r % 2 ?
        `<path d="M${f(x - .1 * u)} ${f(y - .08 * u)}l${f(.06 * u)} ${f(.06 * u)} ${f(-.02 * u)} ${f(.06 * u)} ${f(.07 * u)} ${f(.05 * u)}" fill="none" stroke="${c.deep}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>` :
        `<path d="M${f(x - .12 * u)} ${f(y)}H${f(x + .12 * u)}M${f(x - .08 * u)} ${f(y - .04 * u)}v${f(.08 * u)}M${f(x)} ${f(y - .04 * u)}v${f(.08 * u)}M${f(x + .08 * u)} ${f(y - .04 * u)}v${f(.08 * u)}" stroke="${c.deep}" stroke-width="${f(w)}" stroke-linecap="round"/>`).join(""); },
    stone(g, dot, c) { const u = g.cs, w = 1.7 * u / 48; return texPoints(g, dot, [[.28, .28], [.72, .7]]).map(([x, y, r]) => r % 2 ?
        `<path d="M${f(x - .14 * u)} ${f(y)}H${f(x + .02 * u)}V${f(y + .14 * u)}M${f(x + .02 * u)} ${f(y)}V${f(y - .1 * u)}" fill="none" stroke="${c.deep}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>` :
        `<path d="M${f(x - .08 * u)} ${f(y - .08 * u)}l${f(.05 * u)} ${f(.07 * u)} ${f(-.01 * u)} ${f(.05 * u)} ${f(.07 * u)} ${f(.06 * u)}M${f(x - .02 * u)} ${f(y + .04 * u)}l${f(.06 * u)} ${f(-.02 * u)}" fill="none" stroke="${c.deep}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`).join(""); },
    catfur(g, dot, c) { const u = g.cs, w = 1.6 * u / 48; return texPoints(g, dot, [[.28, .3], [.72, .72]]).map(([x, y, r]) => r % 2 ?
        `<path transform="translate(${f(x)} ${f(y)}) scale(${f(u / 48 * .36)}) translate(-12 -12)" d="${MOON}" fill="${c.deep}"/>` :
        `<path d="M${f(x - .08 * u)} ${f(y + .04 * u)}l${f(.04 * u)} ${f(-.08 * u)} ${f(.04 * u)} ${f(.06 * u)} ${f(.04 * u)} ${f(-.08 * u)} ${f(.04 * u)} ${f(.08 * u)}" fill="none" stroke="${c.deep}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`).join(""); },
    glowspots(g, dot, c) { const u = g.cs; return texPoints(g, dot, [[.3, .32], [.7, .7]]).map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f((.05 + .02 * (r % 2)) * u)}" fill="${c.glow || c.light}" stroke="${c.deep}" stroke-width="${f(1.5 * u / 48)}"/>`).join(""); },
    bark(g, dot, c) { const u = g.cs, w = 1.7 * u / 48; return texPoints(g, dot, [[.3, .5], [.74, .5]]).map(([x, y, r]) => r === 1 ?
        `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(.05 * u)}" ry="${f(.08 * u)}" fill="none" stroke="${c.deep}" stroke-width="${f(w)}"/>` :
        `<path d="M${f(x)} ${f(y - .22 * u)}q${f(.05 * u)} ${f(.11 * u)} 0 ${f(.22 * u)}t0 ${f(.22 * u)}" fill="none" stroke="${c.deep}" stroke-width="${f(w)}" stroke-linecap="round"/>`).join(""); },
    warts(g, dot, c) { const u = g.cs; return texPoints(g, dot, [[.26, .3], [.7, .66], [.4, .82]]).map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f((.035 + .02 * (r % 3 === 0)) * u)}" fill="${c.light2 || c.light}" stroke="${c.deep}" stroke-width="${f(1.4 * u / 48)}"/>`).join(""); },
    mud(g, dot, c) { const u = g.cs, { x0, x1, y } = g.top, n = Math.max(2, Math.round((x1 - x0) / (.32 * u))); let s = "";
      for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * (x1 - x0) / n, L = (.12 + .1 * ((i * 7 + 1) % 3)) * u, w = .05 * u;
        s += `<path d="M${f(x - w * 1.8)} ${f(y)}Q${f(x - w)} ${f(y + .04 * u)} ${f(x - w)} ${f(y + L - w)}a${f(w)} ${f(w)} 0 0 0 ${f(2 * w)} 0Q${f(x + w)} ${f(y + .04 * u)} ${f(x + w * 1.8)} ${f(y)}Z" fill="${c.deep}"/>`; }
      return s + texPoints(g, dot, [[.7, .75]]).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.04 * u)}" fill="${c.deep}"/><circle cx="${f(x + .08 * u)}" cy="${f(y - .05 * u)}" r="${f(.022 * u)}" fill="${c.deep}"/>`).join(""); },
    frogspots(g, dot, c) { const u = g.cs; return texPoints(g, dot, [[.3, .3], [.72, .72]]).map(([x, y, r]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f((.07 - .015 * (r % 2)) * u)}" ry="${f(.05 * u)}" fill="${r % 2 ? c.deep : c.light}"/>`).join(""); },
    shag(g, dot, c) { const u = g.cs, w = 1.7 * u / 48; return texPoints(g, dot, [[.25, .3], [.7, .55], [.35, .8]]).map(([x, y]) => `<path d="M${f(x - .07 * u)} ${f(y - .06 * u)}q${f(.02 * u)} ${f(.08 * u)} ${f(-.01 * u)} ${f(.12 * u)}M${f(x)} ${f(y - .08 * u)}q${f(.02 * u)} ${f(.09 * u)} ${f(-.01 * u)} ${f(.14 * u)}M${f(x + .07 * u)} ${f(y - .06 * u)}q${f(.02 * u)} ${f(.08 * u)} ${f(-.01 * u)} ${f(.12 * u)}" fill="none" stroke="${c.deep}" stroke-width="${f(w)}" stroke-linecap="round"/>`).join(""); },
  };

  // ======================================================================================
  // faces (one square = 10 units round the spin point). The eyes are their own layer (they blink and follow your
  // finger: whites, then every pupil in one .look group, then the lids in the body colour as .skin), the mouth
  // another (.shut as it rests, .open for the win's chomp and roar), and the marks (nose, whiskers...) a third.
  // ======================================================================================
  function lidSeg(cx, cy, r, kind, side) {
    if (kind === "angry") return side < 0 ? seg(cx, cy, r, 198, 16) : seg(cx, cy, r, 164, 342);
    if (kind === "sad") return side < 0 ? seg(cx, cy, r, 160, 338) : seg(cx, cy, r, 202, 20);
    if (kind === "sleepy") return seg(cx, cy, r, 176, 4);
    return seg(cx, cy, r, 206, 334);
  }
  // mood (2026-12-31, Jaime: happy and not-happy monsters looked too alike after the redesign): "worry" gives the
  // same eyes sad lids, raised worried brows and a sweat drop (the unsure face); the happy face is grinSvg below.
  // pos collects every eye [x, y, r, side], so those two can sit their brows and closed eyes on the real eyes.
  function eyesSvg(th, sp, body, brow, mood, pos = []) {
    const O = th.O, F = sp.face, W = [], P = [], L = [], worry = mood === "worry";
    const eye = (cx, cy, r, side, pupil, lids) => {
      pos.push([cx, cy, r, side]);
      W.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${th.eye}" stroke="${O}" stroke-width=".42"/>`);
      const p = pupil || F.pupil;
      if (p === "dot") P.push(`<circle cx="${cx}" cy="${f(cy + r * .25)}" r="${f(r * .4)}" fill="${O}"/>`);
      else if (p === "bar") P.push(`<ellipse cx="${cx}" cy="${f(cy + r * .22)}" rx="${f(r * .55)}" ry="${f(r * .22)}" fill="${O}"/>`);
      else P.push(`<ellipse cx="${cx}" cy="${f(cy + r * .22)}" rx="${f(r * .2)}" ry="${f(r * .58)}" fill="${O}"/>`);
      let lk = lids || F.lids;
      if (worry && lk && lk !== "none" && lk !== "top") lk = "sad";
      if (lk && lk !== "none") L.push(`<path class="skin" d="${lidSeg(cx, cy, r, lk, side)}" fill="${body}" stroke="${O}" stroke-width=".42" stroke-linejoin="round"/>`);
    };
    switch (F.eyes) {
      case "cyclops": eye(0, -1.1, 2.55, 0, null, "top"); break;
      case "three": eye(-2.5, -.5, 1.5, -1); eye(2.5, -.5, 1.5, 1); eye(0, -3.1, 1.15, 0, null, "top"); break;
      case "mismatch": eye(-2.3, -1.2, 2.1, -1); eye(2.6, -.6, 1.3, 1); break;
      case "carved": pos.push([-2.4, -1.1, 1.6, -1], [2.4, -1.1, 1.6, 1]); W.push([-1, 1].map(s => `<path d="M${2.4 * s} -2.9L${s * 4} 0H${s * .8}Z" fill="${th.eye}" stroke="${O}" stroke-width=".42" stroke-linejoin="round"/>`).join("")); break;
      case "hollow": pos.push([-2.1, -1, 1.7, -1], [2.1, -1, 1.7, 1]); W.push([-1, 1].map(s => `<ellipse cx="${2.1 * s}" cy="-1" rx="1.45" ry="1.95" fill="${O}"/>`).join("")); P.push([-1, 1].map(s => `<circle cx="${2.1 * s + .2 * s}" cy="-.6" r=".55" fill="${th.eye}"/>`).join("")); break;
      case "squint": eye(-2.2, -.6, 1.45, -1, null, "none"); eye(2.2, -.6, 1.45, 1, null, "none");
        if (!worry) L.push(`<path class="brow" d="M-4.4-2.9Q0-2.5 4.4-2.9L4.1-1.1Q2.2-.2 0-1.3-2.2-.2-4.1-1.1Z" fill="${brow}" stroke="${O}" stroke-width=".42" stroke-linejoin="round"/>`); break;
      case "frog": W.push([-1, 1].map(s => `<circle class="skin" cx="${2.5 * s}" cy="-2" r="2.05" fill="${body}" stroke="${O}" stroke-width=".42"/>`).join(""));
        eye(-2.5, -2, 1.45, -1, "bar", "sleepy"); eye(2.5, -2, 1.45, 1, "bar", "sleepy"); break;
      default: eye(-2.2, -1, 1.8, -1); eye(2.2, -1, 1.8, 1);
    }
    if (worry) {   // brows whose inner ends lift (over the side eyes, or one peaked brow over a lone eye), and a sweat drop
      const side = pos.filter(e => e[3]), br = side.length ? side : pos;
      L.push(`<path class="worry-brow" d="${br.map(([cx, cy, r, s]) => s ? `M${f(cx + s * r * .95)} ${f(cy - r - .35)}L${f(cx - s * r * .45)} ${f(cy - r - 1.7)}`
        : `M${f(cx - r)} ${f(cy - r - .25)}L${f(cx)} ${f(cy - r - 1.05)}L${f(cx + r)} ${f(cy - r - .25)}`).join("")}" fill="none" stroke="${O}" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round"/>`);
      const x = Math.max(...pos.map(e => e[0] + e[2])) + .75, y = Math.min(...pos.map(e => e[1] - e[2])) + .9;
      L.push(`<path class="sweat" d="M${f(x)} ${f(y)}q-.85 1.2-.85 1.75a.85.85 0 0 0 1.7 0q0-.55-.85-1.75Z" fill="#bfe3f5" stroke="${O}" stroke-width=".3" stroke-linejoin="round"/>`);
    }
    return W.join("") + `<g class="look">${P.join("")}</g>` + L.join("");
  }
  // the happy face (2026-12-31, Jaime: the ^ ^ eyes and cheeks were too cutesy; keep the monsters' own faces): its
  // own eyes and lids stay, and its mouth becomes a big wide toothy monster grin with its own teeth (fangs, tusks,
  // a jaw of teeth, the pumpkin's carved grin). A filled grin against the growing one's flat line.
  function grinSvg(th, sp) {
    const O = th.O, T = th.tooth, tline = `fill="${T}" stroke="${O}" stroke-width=".22" stroke-linejoin="round"`, k = sp.face.mouth;
    if (k === "carved") return openSvg(th, sp, "carved");
    const gob = `<path d="M-3 1.1Q0 1.9 3 1.1 2.7 4.1 0 4.1T-3 1.1Z" fill="${O}" stroke="${O}" stroke-width=".35" stroke-linejoin="round"/>`;
    const top = `<path d="${teethRow(-2.15, 2.15, 1.42, .52, 7)}" fill="${T}"/>`;
    const fangs = `<path d="M-2.05 1.32-1.72 2.85-1.35 1.44ZM2.05 1.32 1.72 2.85 1.35 1.44Z" ${tline}/>`;
    const tusks = `<path d="M-1.95 3.8-1.68 2.15-1.25 3.95ZM1.95 3.8 1.68 2.15 1.25 3.95Z" ${tline}/>`;
    if (k === "hollow") return `<path d="M-2.8 1.2Q0 2 2.8 1.2 2.5 4 0 4T-2.8 1.2Z" fill="${O}"/>`;
    if (k === "jaw") return gob + top + `<path d="${teethRow(-1.5, 1.5, 4.02, -.5, 5)}" fill="${T}"/>`;
    if (k === "tusks" || k === "underbite") return gob + top + tusks;
    if (k === "cat") return gob + top + fangs + `<path d="M-.5.3H.5L0 .85Z" fill="${sp.deep}" stroke="${O}" stroke-width=".25" stroke-linejoin="round"/>`;
    return gob + top + fangs;
  }
  function marksSvg(th, sp, full) {
    const O = th.O, ex = sp.face.extra || [], deep = full ? sp.deep : sp.fill, lt = sp.light2 || sp.light; let h = "";
    if (ex.includes("nose")) h += `<path d="M-.55 .9Q0 .3.55.9L0 1.55Z" fill="${deep}" stroke="${O}" stroke-width=".25" stroke-linejoin="round"/>`;
    if (ex.includes("bulb")) h += `<ellipse cy="1.05" rx="1" ry=".75" fill="${deep}" stroke="${O}" stroke-width=".3"/>`;
    if (ex.includes("whiskers")) h += [-1, 1].map(s => `<path d="M${3 * s} 1.7l${1.6 * s} -.4M${3 * s} 2.3l${1.7 * s} .2" stroke="${O}" stroke-width=".28" stroke-linecap="round"/>`).join("");
    if (ex.includes("freckles")) h += [-1, 1].map(s => `<circle cx="${3.3 * s}" cy="1.2" r=".3" fill="${deep}"/><circle cx="${3.9 * s}" cy="1.8" r=".26" fill="${deep}"/><circle cx="${3.1 * s}" cy="2.1" r=".24" fill="${deep}"/>`).join("");
    if (ex.includes("stitch")) h += `<path d="M3.1 .9 4.2 2.5" stroke="${O}" stroke-width=".3" stroke-linecap="round"/><path d="M3.2 1.7 3.9 1.3M3.6 2.3 4.3 1.9" stroke="${O}" stroke-width=".24" stroke-linecap="round"/>`;
    if (ex.includes("warts")) h += `<circle cx="-3.6" cy="1.4" r=".42" fill="${lt}" stroke="${deep}" stroke-width=".22"/><circle cx="3.9" cy="-3" r=".34" fill="${lt}" stroke="${deep}" stroke-width=".2"/>`;
    return h;
  }
  // a growing monster's closed mouth, in its own character (2026-12-31, Jaime: the wide toothy grin must only ever
  // mean "exactly right"): always a straight line or a downturn, never an upward curve or an open mouth
  function restSvg(th, sp) {
    const O = th.O, T = th.tooth, tline = `fill="${T}" stroke="${O}" stroke-width=".22" stroke-linejoin="round"`, k = sp.face.mouth;
    const line = (w = 1.6, y = 2.55) => `<path d="M${-w} ${y}H${w}" fill="none" stroke="${O}" stroke-width=".5" stroke-linecap="round"/>`;
    switch (k) {
      case "fangs": return line(1.7) + `<path d="M-1.2 2.55-.95 3.5-.7 2.55ZM1.2 2.55.95 3.5.7 2.55Z" ${tline}/>`;   // two fangs poking down
      case "carved": return `<path d="M-2.3 2.2H2.3V2.8H-2.3Z" fill="${th.eye}" stroke="${O}" stroke-width=".42" stroke-linejoin="round"/>`;   // a straight carved slit
      case "hollow": return `<ellipse cy="2.6" rx="1.1" ry=".36" fill="${O}"/>`;   // a small shut slot
      case "tusks": return line(1.6, 2.75) + `<path d="M-1.25 2.75-1.05 1.75-.75 2.75ZM1.25 2.75 1.05 1.75.75 2.75Z" ${tline}/>`;   // tusks poking up
      case "underbite": return line(1.7, 2.75) + `<path d="M-1.3 2.75-1.1 2-.85 2.75ZM1.3 2.75 1.1 2 .85 2.75Z" ${tline}/>`;   // lower fangs up
      case "cat": return `<path d="M-.5 1.1H.5L0 1.65Z" fill="${sp.deep}" stroke="${O}" stroke-width=".25" stroke-linejoin="round"/>` + line(1.1, 2.4) + `<path d="M.35 2.4.6 3.15.85 2.4Z" ${tline}/>`;
      case "jaw": return line(1.9) + `<path d="${teethRow(-1.2, 1.2, 2.55, .55, 3)}" fill="${T}" stroke="${O}" stroke-width=".2" stroke-linejoin="round"/>`;   // a clenched row of teeth
      case "frown": return `<path d="M-1.7 2.9Q0 2 1.7 2.9" fill="none" stroke="${O}" stroke-width=".5" stroke-linecap="round"/><path d="M.6 2.5.85 3.3 1.1 2.62Z" ${tline}/>`;   // its grumpy frown
      default: return line(1.45) + `<path d="M.45 2.55.7 3.35.95 2.55Z" ${tline}/>`;   // calm and flat, one fang
    }
  }
  // the resting mouths (a growing monster keeps its mouth shut: restSvg)
  function mouthSvg(th, sp, kind) {
    const O = th.O, T = th.tooth, tline = `fill="${T}" stroke="${O}" stroke-width=".22" stroke-linejoin="round"`, body = sp.fill;
    switch (kind) {
      case "shut": return `<path d="M-1.45 2.55H1.45" fill="none" stroke="${O}" stroke-width=".5" stroke-linecap="round"/><path d="M.45 2.55.7 3.35.95 2.55Z" ${tline}/>`;   // calm and flat: never a smile
      case "carved": return `<path d="M-3.3 1.3L-2.3 2.1-1.2 1.5 0 2.3 1.2 1.5 2.3 2.1 3.3 1.3Q3 3.9 0 4 -3 3.9-3.3 1.3Z" fill="${th.eye}" stroke="${O}" stroke-width=".42" stroke-linejoin="round"/><path d="M-1.3 4 -.9 3.1-.4 3.95ZM.6 3.95 1 3.1 1.4 3.9Z" fill="${body}"/>`;
      case "frown": return `<path d="M-2.4 3.3Q0 1.6 2.4 3.3" fill="none" stroke="${O}" stroke-width=".6" stroke-linecap="round"/><path d="M-1.75 2.7-1.45 3.85-1.05 2.4ZM1.75 2.7 1.45 3.85 1.05 2.4Z" ${tline}/>`;
      case "underbite": return `<path d="M-2.7 1.9Q0 2.6 2.7 1.9 2.4 3.9 0 3.95-2.4 3.9-2.7 1.9Z" fill="${O}"/><path d="M-1.9 3.55-1.55 1.55-1.15 3.65ZM1.9 3.55 1.55 1.55 1.15 3.65Z" ${tline}/>`;
      case "grin": return `<path d="M-3.6 1.3Q0 4.2 3.6 1.3" fill="none" stroke="${O}" stroke-width=".55" stroke-linecap="round"/><path d="M1 2.55 1.3 3.6 1.65 2.4Z" ${tline}/><path d="M-3.9 1.05-3.3 1.6M3.9 1.05 3.3 1.6" stroke="${O}" stroke-width=".45" stroke-linecap="round"/>`;
      case "cat": return `<path d="M-1.9 2.1Q-.95 3 0 2.1Q.95 3 1.9 2.1" fill="none" stroke="${O}" stroke-width=".5" stroke-linecap="round"/><path d="M-1.25 2.45-1 3.3-.7 2.5ZM1.25 2.45 1 3.3.7 2.5Z" ${tline}/><path d="M-.5 1.1H.5L0 1.65Z" fill="${sp.deep}" stroke="${O}" stroke-width=".25" stroke-linejoin="round"/>`;
      case "fangs": return `<path d="M-2.5 1.55Q0 2.55 2.5 1.55 1.8 3.85 0 3.85T-2.5 1.55Z" fill="${O}"/><path d="${teethRow(-1, 1, 2.02, .5, 3)}" fill="${T}"/><path d="M-1.85 1.86-1.5 3.35-1.08 2.02ZM1.85 1.86 1.5 3.35 1.08 2.02Z" ${tline}/>`;
      case "jaw": return `<path d="M-2.7 1.5H2.7L1.65 3.95H-1.65Z" fill="${O}" stroke="${O}" stroke-width=".3" stroke-linejoin="round"/><path d="${teethRow(-2.45, 2.45, 1.5, .85, 5)}" fill="${T}"/><path d="M-1.5 3.95-1.15 3.2-.8 3.95ZM.8 3.95 1.15 3.2 1.5 3.95Z" fill="${T}"/>`;
      case "hollow": return `<ellipse cy="2.75" rx="1.25" ry="1.25" fill="${O}"/>`;
      case "tusks": return `<path d="M-2.3 2.55Q0 3.5 2.3 2.55" fill="none" stroke="${O}" stroke-width=".55" stroke-linecap="round"/><path d="M-1.75 2.95-2 1.2-1.05 2.98Z M1.75 2.95 2 1.2 1.05 2.98Z" ${tline}/>`;
      default: return `<path d="M-1.4 2.45Q0 2.95 1.4 2.45" fill="none" stroke="${O}" stroke-width=".5" stroke-linecap="round"/><path d="M.45 2.7.7 3.5.95 2.62Z" ${tline}/>`;
    }
  }
  // the same mouth wide open, for the win's chomp and roar and an idle yawn
  function openSvg(th, sp, kind) {
    const O = th.O, T = th.tooth, tline = `fill="${T}" stroke="${O}" stroke-width=".22" stroke-linejoin="round"`;
    const gob = (c = O) => `<path d="M-2.5 1.4Q0 2.1 2.5 1.4 2 4.2 0 4.2T-2.5 1.4Z" fill="${c}" stroke="${O}" stroke-width=".3" stroke-linejoin="round"/>`;
    const tongue = `<ellipse cy="3.55" rx=".9" ry=".38" fill="${th.tongue}"/>`;
    switch (kind) {
      case "carved": return `<path d="M-3.4 1.2L-2.3 2-1.2 1.4 0 2.1 1.2 1.4 2.3 2 3.4 1.2Q3.1 4.6 0 4.7-3.1 4.6-3.4 1.2Z" fill="${th.eye}" stroke="${O}" stroke-width=".42" stroke-linejoin="round"/>`;
      case "hollow": return `<ellipse cy="2.9" rx="1.45" ry="1.75" fill="${O}"/>`;
      case "tusks": case "underbite": return gob() + tongue + `<path d="M-1.85 4-1.55 2.2-1.15 4.05ZM1.85 4 1.55 2.2 1.15 4.05Z" ${tline}/>`;
      case "jaw": return `<path d="M-2.7 1.4H2.7L1.75 4.4H-1.75Z" fill="${O}" stroke="${O}" stroke-width=".3" stroke-linejoin="round"/><path d="${teethRow(-2.45, 2.45, 1.4, .8, 5)}" fill="${T}"/>` + tongue;
      case "fangs": case "cat": case "grin": return gob() + tongue + `<path d="M-1.75 1.7-1.45 2.9-1.05 1.82ZM1.75 1.7 1.45 2.9 1.05 1.82Z" ${tline}/>`;
      default: return gob() + tongue + `<path d="M.5 1.82.8 2.9 1.15 1.75Z" ${tline}/>`;
    }
  }
  const faceBox = (dot, cs, ox, oy) => { const x = ox + dot.x / 2 * cs, y = oy + dot.y / 2 * cs; return [x - .44 * cs, y - .44 * cs, x + .44 * cs, y + .4 * cs]; };
  const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  function fbox(k, g) { const u = g.cs, t = g.top, b = g.bot, L = g.left, R = g.right;
    if (TOP[k]) { const y0 = t.y - .32 * u, y1 = t.y;
      if (["catears", "horns", "nubs", "ram", "antlers"].includes(k)) return [[t.x0 - .1 * u, y0, t.x0 + .45 * u, y1], [t.x1 - .45 * u, y0, t.x1 + .1 * u, y1]];
      if (k === "lure") { const m = t.x0 + Math.min(.42 * u, (t.x1 - t.x0) / 2); return [[m - .05 * u, y0, m + .3 * u, y1]]; }
      if (["stem", "wisp", "reeds", "leafhat"].includes(k)) { const m = (t.x0 + t.x1) / 2; return [[m - .3 * u, y0, m + .3 * u, y1]]; }
      return [[t.x0, t.y - .18 * u, t.x1, y1]]; }
    if (SIDE[k]) return [[L.x - .22 * u, L.y, L.x - .01 * u, L.y + u]].concat(g.tail && k.includes("hands") ? [] : [[R.x + .01 * u, R.y, R.x + .22 * u, R.y + u]]);
    if (k === "feet") return [[b.x0, b.y + .01 * u, b.x1, b.y + .14 * u]];
    return [[b.x1 + .01 * u, b.y - .5 * u, b.x1 + .24 * u, b.y]]; }
  const allowed = (n) => n <= 1 ? 1 : n <= 3 ? 2 : n <= 5 ? 3 : 4;
  // One monster: its body (one outline round its squares, a hide clipped inside it once finished) and its features
  // (`over`, drawn after every body). full: finished (its own colour, all the features that fit, its own mouth);
  // otherwise growing (the light tint, just the top feature). Features never land on another monster's face (avoid).
  // o: { hide, pop (ms into the hide's win re-pop, else -1), id (unique clip id), face (also draw the whole face: pictures only) }
  function creature(th, sp, cells, dot, cs, ox, oy, full, avoid, o = {}) {
    if (!cells.length) return { body: "", over: "" };
    const O = th.O, g = geom(cells, cs, ox, oy), body = full ? sp.fill : sp.light;
    const path = shapePath(cells, cs, ox, oy, { r: sp.r * cs / 48, top: "flat", bottom: sp.hem || "flat" });
    const c = full ? sp : Object.assign({}, sp, { deep: sp.fill });
    let s = `<path d="${path}" fill="${body}"/>`, over = "";
    if (o.hide && sp.tex) s += `<clipPath id="${o.id}"><path d="${path}"/></clipPath><g clip-path="url(#${o.id})"${o.pop >= 0 ? ` class="hpop" style="animation-delay:-${Math.round(o.pop)}ms"` : ""}>${TEX[sp.tex](g, dot, c, th)}</g>`;
    s += `<path d="${path}" fill="none" stroke="${O}" stroke-width="${f(2.3 * cs / 48)}" stroke-linejoin="round"/>`;
    const want = full ? allowed(g.n) : 1, chosen = [];
    for (const k of sp.feats) { if (chosen.length >= want) break; if (!(avoid || []).some(r => fbox(k, g).some(b => hit(b, r)))) chosen.push(k); }
    g.tail = chosen.some(k => /tail/.test(k));
    for (const k of chosen) { const fn = TOP[k] || SIDE[k] || LOW[k]; over += fn(g, c, th, body); }
    if (o.face) s += `<g transform="translate(${f(ox + dot.x / 2 * cs)} ${f(oy + dot.y / 2 * cs)}) scale(${f(cs / 10)})">${eyesSvg(th, sp, body, c.deep)}${marksSvg(th, sp, full)}${full ? mouthSvg(th, sp, sp.face.mouth) : restSvg(th, sp)}</g>`;
    return { body: s, over };
  }

  // ======================================================================================
  // The lost-and-found finds (one from each of the other games), as before
  // ======================================================================================
  function makeFinds(O, CREAM) {
    const s = `stroke="${O}" stroke-linejoin="round"`;
    const golf = `<circle cy="-11" r="10.5" fill="#fffaf2"/><path d="M-9.4-6.3A10.5 10.5 0 0 0 9.4-6.3 13 13 0 0 1-9.4-6.3Z" fill="#e6ddd0"/>` +
      `<g fill="#d9cfc0"><circle cx="-2.6" cy="-14.9" r="1.2"/><circle cx="2.6" cy="-13.6" r="1.2"/><circle cx="-1.3" cy="-9.7" r="1.2"/><circle cx="-6.4" cy="-11.6" r="1.2"/><circle cx="5.8" cy="-8.8" r="1.2"/><circle cx="1.4" cy="-18.4" r="1.1"/></g>` +
      `<circle cy="-11" r="10.5" fill="none" ${s} stroke-width="2"/>`;
    const heart = (x, y) => `<path transform="translate(${x} ${y}) scale(1.3)" d="M0 1.6C-2.6-.2-2.2-2.6-.8-2.6-.2-2.6 0-2 0-1.6 0-2 .2-2.6.8-2.6 2.2-2.6 2.6-.2 0 1.6Z" fill="#fbf6ee"/>`;
    const SOCKP = "M12 6C12 4 14 3 16 3H26C28 3 29 4 29 6V21C29 24 31 25 34 25.5 37.5 26 39 29 39 31.5 39 35.5 36 37.5 31.5 37.5H18C13.5 37.5 11 34.5 11 30V6Z";
    const sock = `<g transform="scale(.72) translate(-25 -37.5)"><path d="${SOCKP}" fill="#6fb9ec"/>` +
      `<path d="M12 6C12 4 14 3 16 3H26C28 3 29 4 29 6V10H12Z" fill="#fbf6ee"/><path d="M14.6 4.6V9M18 4.6V9M21.4 4.6V9M24.8 4.6V9" stroke="#bcdcf2" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path d="M11 30.2C14 30.6 16 33.2 16.4 37.5H18C13.5 37.5 11 34.5 11 30.2Z" fill="#fbf6ee"/><path d="M32.6 25.2C37.5 26 39 29 39 31.5 39 35.5 36 37.5 31.5 37.5H29.5C32 34.5 33 30 32.6 25.2Z" fill="#fbf6ee"/>` +
      heart(18, 29) + heart(26.6, 32.6) +
      `<path d="${SOCKP}" fill="none" ${s} stroke-width="2.7"/><path d="M12 10H29" ${s} stroke-width="2"/>` +
      `<circle cx="16.6" cy="15.6" r="1.6" fill="${O}"/><circle cx="23.4" cy="15.6" r="1.6" fill="${O}"/><ellipse cx="14.2" cy="18.6" rx="1.8" ry="1.1" fill="#ffb0c0"/><ellipse cx="25.8" cy="18.6" rx="1.8" ry="1.1" fill="#ffb0c0"/>` +
      `<path d="M18.6 18q1.4 1.5 2.8 0" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    const seed = `<g transform="translate(0 -11.5) rotate(16) scale(1.32)"><path d="M0-9.5C5.4-5 5.4 5 0 9.5-5.4 5-5.4-5 0-9.5Z" fill="#6e625c" ${s} stroke-width="1.6"/>` +
      `<path d="M-1.9-6.2V6.4M1.9-6.2V6.4" stroke="#efe5d6" stroke-width="1.1" stroke-linecap="round"/></g>`;
    const PINP = "M8 1C10.7 1 12.2 3.2 12.2 5.7 12.2 8.3 10.9 9.9 10.9 12.2 10.9 16.2 15 20 15 28 15 33 13.6 37 12.4 39H3.6C2.4 37 1 33 1 28 1 20 5.1 16.2 5.1 12.2 5.1 9.9 3.8 8.3 3.8 5.7 3.8 3.2 5.3 1 8 1Z";
    const pin = `<g transform="translate(-5.4 -26) scale(.68)"><path d="${PINP}" fill="#fffaf3"/>` +
      `<path d="M11.4 16.4C13.6 19.4 14.2 23.4 14.2 28 14.2 32.4 13 36 12 38.4H10.4C11.4 35 12 31.6 12 28 12 23.4 11.8 19.4 11.4 16.4Z" fill="#f1e3c8"/>` +
      `<path d="M5 10.4H11V13.8H5Z" fill="#f0745c"/><path d="${PINP}" fill="none" ${s} stroke-width="2.9"/></g>`;
    const amm = (() => {
      const cx = 0, cy = -12, R = 12.2; let ribs = "", sp = "";
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), b = a + .22;
        ribs += `M${(cx + c * 8.2).toFixed(2)} ${(cy + sn * 8.2).toFixed(2)}Q${(cx + Math.cos(a + .1) * 10.4).toFixed(2)} ${(cy + Math.sin(a + .1) * 10.4).toFixed(2)} ${(cx + Math.cos(b) * 11.6).toFixed(2)} ${(cy + Math.sin(b) * 11.6).toFixed(2)}`; }
      for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 2 * 2.1 + 1, r = 1.2 + t * 7; sp += `${i ? "L" : "M"}${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`; }
      return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#efd6a6"/><path d="M-8.6-3.4A12.2 12.2 0 0 0 10.6-18 14 14 0 0 1-8.6-3.4Z" fill="#ddb983"/>` +
        `<path d="${ribs}" fill="none" stroke="#c99d63" stroke-width="1.15" stroke-linecap="round"/><path d="${sp}" fill="none" stroke="#a47546" stroke-width="1.7" stroke-linecap="round"/>` +
        `<circle cx="${cx}" cy="${cy}" r="1.5" fill="#c49660"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" ${s} stroke-width="2"/>`;
    })();
    const hex = [0, 1, 2, 3, 4, 5].map(i => { const a = (60 * i - 90) * Math.PI / 180; return `${(12.6 * Math.cos(a)).toFixed(2)} ${(-12.6 + 12.6 * Math.sin(a)).toFixed(2)}`; });
    const tile = `<path d="M${hex.join("L")}Z" fill="#ee8a3c" ${s} stroke-width="2.2"/><text x="0" y="-7.4" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="15" fill="#4a3426">M</text>`;
    const shoe = `<path d="M-8.4-24C-9.8-10-6-1.6 0-1.6S9.8-10 8.4-24" fill="none" stroke="${O}" stroke-width="7.4" stroke-linecap="round"/>` +
      `<path d="M-8.4-24C-9.8-10-6-1.6 0-1.6S9.8-10 8.4-24" fill="none" stroke="#cfd8e3" stroke-width="3.4" stroke-linecap="round"/>` +
      `<g fill="${O}"><circle cx="-8.3" cy="-16" r=".85"/><circle cx="-6.6" cy="-8.6" r=".85"/><circle cx="6.6" cy="-8.6" r=".85"/><circle cx="8.3" cy="-16" r=".85"/></g>`;
    const oni = `<g transform="translate(-14 -24.6) scale(.7)"><path d="M20 5.5C25 5.5 34.5 22 34.5 28 34.5 33 30 35 20 35 10 35 5.5 33 5.5 28 5.5 22 15 5.5 20 5.5Z" fill="#fffaf3" ${s} stroke-width="2.9"/>` +
      `<path d="M12.5 26H27.5V35H12.5Z" fill="#4f6b4a" ${s} stroke-width="2.7"/><ellipse cx="15" cy="21" rx="1.5" ry="1.8" fill="${O}"/><ellipse cx="25" cy="21" rx="1.5" ry="1.8" fill="${O}"/>` +
      `<ellipse cx="12.2" cy="23.6" rx="2" ry="1.2" fill="#ffb0c0"/><ellipse cx="27.8" cy="23.6" rx="2" ry="1.2" fill="#ffb0c0"/><path d="M18.4 23.2Q20 25 21.6 23.2" fill="none" stroke="${O}" stroke-width="1.7" stroke-linecap="round"/></g>`;
    const shell = `<path d="M-4.2-2L-5.6 1.4H5.6L4.2-2Z" fill="#ffc9b8" ${s} stroke-width="1.9"/><path d="M-13-2A13 13 0 0 1 13-2Z" fill="#ffc9b8" ${s} stroke-width="2"/>` +
      `<path d="M0-2V-12.4M0-2L-7.4-10.4M0-2L7.4-10.4M0-2L-11-6.4M0-2L11-6.4" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>`;
    const BOWL = "M-17-14H17C17 1 10 10 0 10-10 10-17 1-17-14Z";
    const cup = `<g transform="translate(-.8 -8.2) scale(.58)"><path d="M14-10C26-11 26 4 12 4" fill="none" stroke="${O}" stroke-width="7.6" stroke-linecap="round"/><path d="M14-10C26-11 26 4 12 4" fill="none" stroke="#fff6ea" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="${BOWL}" fill="#fff6ea"/><path d="M-16.6-11.4H16.6" stroke="#ee6a6a" stroke-width="3.6"/><path d="M-15.2 1Q-11.4-2.2-7.6 1T0 1 7.6 1 15.2 1" fill="none" stroke="#9fd8a8" stroke-width="3.4" stroke-linecap="round"/>` +
      `<path d="${BOWL}" fill="none" ${s} stroke-width="3.4"/><path d="M-23 10C-12 16 12 16 23 10 19 6-19 6-23 10Z" fill="#ee6a6a" ${s} stroke-width="3.2"/></g>`;
    const marble = `<circle cy="-11" r="10.5" fill="#bfe6f2"/><path d="M-8.4-6.4C-4.6-4.6-3.4-12.6 0-12.6S4.8-15.8 8.4-15.6C5.4-12.4 4.4-8.8 0-9.2S-4.6-5-8.4-6.4Z" fill="#f08a5d" ${s} stroke-width="1.3"/>` +
      `<path d="M-6-6.6C-3.4-6.4-2.6-11 0-10.9S4.2-13.6 6.4-14.4" fill="none" stroke="#3f8fc9" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="-4.6" cy="-15.6" rx="2.2" ry="1.3" transform="rotate(-35 -4.6 -15.6)" fill="#fffdf8"/>` +
      `<circle cy="-11" r="10.5" fill="none" ${s} stroke-width="2"/>`;
    return [
      { id: "golf", name: "a Teeny Golf ball", svg: golf },
      { id: "sock", name: "a sock from the Sock Drawer", svg: sock },
      { id: "onigiri", name: "a Snug Lunch onigiri", svg: oni },
      { id: "marble", name: "a cat's-eye marble", svg: marble },
      { id: "ammonite", name: "a Hoodoo Digs ammonite", svg: amm },
      { id: "teacup", name: "a little teacup", svg: cup },
      { id: "pin", name: "a Roly Poly Lanes pin", svg: pin },
      { id: "shell", name: "a Fish Tanks shell", svg: shell },
      { id: "horseshoe", name: "a Trail Ride horseshoe", svg: shoe },
      { id: "tile", name: "a Hive Five letter tile", svg: tile },
      { id: "seed", name: "a Hamster Tubes seed", svg: seed },
    ];
  }

  // ======================================================================================
  // The monster who lives under things (the Crypt Ghoul, the Bog Lurker): the same body, arms and feet as the old
  // imp under the bed, so the win's lost-and-found poses and timing are unchanged; only his horns, colours, eyes and
  // grin are new. Ground at y = 0, his eyes at (+-13, -68), 72 wide.
  // p: { aL, aR (arm angles), eye (open, sparkle, happy), lx, ly, mouth (smile, open, wide), sx, sy, lean, front, hand, rest }
  // ======================================================================================
  function makeLurker(th) {
    const O = th.O, LK = th.lurk, G = LK.fill, W = th.tooth, L = 21, EX = 13, EY = -68;
    const claws = (y) => `<path d="M-5.2 ${y}l-.9 3.6 2.6-2.4ZM-.9 ${y + .6} 0 ${y + 4.2}l.9-3.6ZM5.2 ${y}l.9 3.6-2.6-2.4Z" fill="${W}" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>`;
    const arm = (side, a) => `<g transform="translate(${side * 29} -40) rotate(${(-side * a).toFixed(1)})">` +
      `<path d="M-7.5 0a7.5 7.5 0 0 1 15 0V${L}a7.5 7.5 0 0 1-15 0Z" fill="${G}" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>${claws(L + 4.4)}</g>`;
    const tip = (side, a) => { const r = a * Math.PI / 180; return [side * 29 + side * L * Math.sin(r), -40 + L * Math.cos(r)]; };
    // both slanted lids; u (0..1) lifts them as he looks up at your finger, so his pupils never vanish under them
    function lids(u = 0, r = 9) { const m = 287, h = (174 - 70 * u) / 2; return seg(-EX, EY, r, m - h, m + h) + seg(EX, EY, r, 180 - m - h, 180 - m + h); }
    function eye(e, lx = 0, ly = 0, rest) {
      if (e === "happy") return [-1, 1].map(s => `<path d="M${s * EX - 7.5} ${EY + 3}q7.5-9.5 15 0" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`).join("");
      const sp = e === "sparkle", r = sp ? 9.6 : 9;
      const whites = [-1, 1].map(s => `<circle cx="${s * EX}" cy="${EY}" r="${r}" fill="${th.eye}" stroke="${O}" stroke-width="2.3"/>`).join("");
      let pupils = sp ? [-1, 1].map(s => `<circle cx="${(s * EX + lx * .75).toFixed(2)}" cy="${(EY + 2 + ly * .75).toFixed(2)}" r="4.6" fill="${O}"/><circle cx="${(s * EX + lx * .75 - 1.8).toFixed(2)}" cy="${(EY - .2 + ly * .75).toFixed(2)}" r="1.8" fill="${W}"/>`).join("")
        : [-1, 1].map(s => `<ellipse cx="${(s * EX + s * .5 + lx * .75).toFixed(2)}" cy="${(EY + 2.4 + ly * .75).toFixed(2)}" rx="1.9" ry="5" fill="${O}"/>`).join("");
      const lid = sp ? "" : `<path${rest ? ` class="ub-lid"` : ""} d="${lids(0, r)}" fill="${G}" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>`;
      return rest ? `<g class="ub-eye">${whites}<g class="ub-look">${pupils}</g>${lid}</g>` : whites + pupils + lid;
    }
    function mouth(m) {
      if (m === "open") return `<path d="M-9-55Q0-52 9-55 7-44 0-44T-9-55Z" fill="${O}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><ellipse cy="-47" rx="3.6" ry="1.6" fill="${th.tongue}"/><path d="${teethRow(-7, 7, -54, 3, 4)}" fill="${W}"/>`;
      if (m === "wide") return `<path d="M-11-56Q0-53 11-56 9-41 0-41T-11-56Z" fill="${O}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><ellipse cy="-45" rx="4.6" ry="2" fill="${th.tongue}"/><path d="${teethRow(-8.5, 8.5, -55, 3.4, 5)}" fill="${W}"/>`;
      return `<path d="M-14-53Q0-47 14-53 9-39 0-39T-14-53Z" fill="${O}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><path d="${teethRow(-8, 8, -50.6, 3.2, 5)}" fill="${W}"/>` +
        `<path d="M-12-52.2-10.2-43.6-8.2-50.8ZM12-52.2 10.2-43.6 8.2-50.8Z" fill="${W}" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>`;
    }
    const horns = LK.horns(th), extra = LK.extra ? LK.extra(th) : "";
    const bodyP = `<path d="M-36-60a36 36 0 0 1 72 0V-27Q36-6 0-6T-36-27Z" fill="${G}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const belly = `<ellipse cx="0" cy="-23" rx="20" ry="12.5" fill="${LK.belly}"/>`;
    function monster(p) {
      const q = Object.assign({ aL: 12, aR: 12, eye: "open", lx: 0, ly: 0, mouth: "smile", sx: 1, sy: 1, lean: 0, front: "", hand: "" }, p);
      const feet = [-1, 1].map(s => `<ellipse cx="${s * 15}" cy="-4.5" rx="11" ry="6.8" fill="${G}" stroke="${O}" stroke-width="2.3"/><g transform="translate(${s * 15} -4)">${claws(1)}</g>`).join("");
      const face = belly + eye(q.eye, q.lx, q.ly, q.rest) + mouth(q.mouth) + extra;
      if (q.rest) return horns + bodyP + face;
      return `<g transform="rotate(${q.lean.toFixed(1)}) scale(${q.sx.toFixed(3)} ${q.sy.toFixed(3)})">${feet}${horns}${bodyP}${face}${q.front}${arm(-1, q.aL)}${q.hand ? "" : arm(1, q.aR)}${q.hand}</g>`;
    }
    const paw = (x, y = 0) => `<g transform="translate(${x} ${y})"><path d="M-9.5 4.5v-6a9.5 8 0 0 1 19 0v6Z" fill="${G}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>${claws(-4.6)}</g>`;
    const upPaw = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-5.5 12V-2h11V12Z" fill="${G}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><circle cy="-6" r="9" fill="${G}" stroke="${O}" stroke-width="2.2"/><g transform="rotate(180 0 -13)">${claws(-12.6)}</g></g>`;
    const star = (x, y, r, c = "#f3d58a") => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r / 10).toFixed(3)})" d="M0-10q1.6 8.4 10 10-8.4 1.6-10 10-1.6-8.4-10-10 8.4-1.6 10-10Z" fill="${c === "#ffcdbd" ? "#f5cfa3" : c}" stroke="${O}" stroke-width="${(16 / Math.max(r, .5)).toFixed(2)}" stroke-linejoin="round"/>`;
    const ticks = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" stroke="${th.ticks}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M0-9v-6M8-6l4-4M-8-6l-4-4"/></g>`;
    const puff = (x, y, s) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})" d="M-13 4a6 6 0 0 1 3-10 8 8 0 0 1 15-2 6 6 0 0 1 8 7 4 4 0 0 1 0 5Z" fill="${th.puff}" stroke="${O}" stroke-width="${(2.2 / Math.max(s, .3)).toFixed(2)}" stroke-linejoin="round"/>`;
    const head = () => horns + bodyP + belly + eye("open") + mouth("smile") + extra;
    return { monster, arm, tip, eye, lids, paw, upPaw, star, ticks, puff, head };
  }

  // ======================================================================================
  // A: LANTERN GRAVEYARD
  // ======================================================================================
  const A = {
    id: "graveyard", label: "Lantern Graveyard",
    O: "#2a2034", field: "#4b6747", grid: "#526f4d", eye: "#ffd36a", tooth: "#f2e6cc", horn: "#efe2c4", hornD: "#cdb894", tongue: "#d9707a",
    ffHalo: "#ffd36a", ffTail: "#ffd36a", ffBody: "#3a3048", vine: "#5e7a52", stemC: "#6b5a3a", moss: "#5e7a52",
    ticks: "#e9a13b", puff: "#c9cde0", sky: "#232a4a",
    css: { "--ink": "#4a3a40", "--ink-soft": "#7a6470", "--outline": "#2a2034", "--cream": "#f4ead6", "--white": "#f2e6cc", "--tongue": "#d9707a", "--shadow": "#c7bba6",
      "--wall-shadow": "#141830", "--on-wall": "#e6dcc6", "--bg": "#232a4a", "--floor": "#2f3a3e", "--accent": "#e9a13b", "--accent-deep": "#b2731f", "--on-accent": "#2a2034",
      "--accent-2": "#4f72b8", "--accent-2-deep": "#36528c", "--on-accent-2": "#f4ead6", "--title": "#3f5ea2", "--ground": "#4b6747", "--frame": "#3a5238", "--grid": "#526f4d",
      "--oops": "#f07b8e", "--hintc": "#ffd36a", "--star": "#3c4573", "--star-2": "#8a7a4a", "--hf-tag": "#7a6470", "--hf-shadow": "#141830" },
    species: [
      { name: "Crypt Imp", fill: "#4f72b8", light: "#b3c2e3", deep: "#36528c", r: 10, tex: "scales", feats: ["horns", "hands", "arrowtail", "feet"],
        face: { eyes: "pair", pupil: "slit", lids: "angry", mouth: "fangs", extra: ["nose"] } },
      { name: "Lantern Ghoul", fill: "#ec8a3a", light: "#f5c79b", deep: "#b96427", r: 13, tex: "ribs", hem: "zig", feats: ["stem", "hands", "feet"],
        face: { eyes: "carved", mouth: "carved" } },
      { name: "Grave Wraith", fill: "#b2a0de", light: "#dbd1f0", deep: "#8a78bc", r: 14, tex: "wisps", hem: "fringe", feats: ["wisp", "hands"],
        face: { eyes: "hollow", mouth: "hollow" } },
      { name: "Bone Gremlin", fill: "#e8d8b3", light: "#f4ecd8", deep: "#b89e70", r: 10, tex: "bone", feats: ["ram", "hands", "feet"],
        face: { eyes: "mismatch", pupil: "dot", lids: "angry", mouth: "tusks", extra: ["stitch"] } },
      { name: "Gargoyle", fill: "#a0988e", light: "#d3cec7", deep: "#746c63", r: 3, tex: "stone", feats: ["spikes", "wings", "feet"],
        face: { eyes: "squint", pupil: "slit", mouth: "underbite" } },
      { name: "Hex Cat", fill: "#9a5394", light: "#d0a8cc", deep: "#733c6e", r: 11, tex: "catfur", feats: ["catears", "fluffytail", "hands"],
        face: { eyes: "pair", pupil: "slit", lids: "sleepy", mouth: "cat", extra: ["whiskers"] } },
      { name: "Mire Wisp", fill: "#47a8a1", light: "#a7d6d1", deep: "#2f7c76", glow: "#ffd36a", r: 12, tex: "glowspots", hem: "scallop", feats: ["lure", "hands"],
        face: { eyes: "cyclops", pupil: "slit", mouth: "jaw" } },
    ],
    lurk: { name: "the Crypt Ghoul", fill: "#8296c0", deep: "#5f739e", belly: "#a6b4d4",
      horns: (th) => [-1, 1].map(s => `<g transform="scale(${s} 1)"><path d="M-24-86C-34-104-56-100-56-82-56-68-42-64-38-74-35-81-42-86-47-82" fill="none" stroke="${th.O}" stroke-width="11" stroke-linecap="round"/><path d="M-24-86C-34-104-56-100-56-82-56-68-42-64-38-74-35-81-42-86-47-82" fill="none" stroke="${th.horn}" stroke-width="6.4" stroke-linecap="round"/><path d="M-30-93C-36-97-44-96-48-92M-50-80C-50-74-46-71-43-72" fill="none" stroke="#cdb894" stroke-width="1.6" stroke-linecap="round"/></g>`).join(""),
      extra: () => `<path d="M-30-80Q-36-70-35-58L-30-62-28-54-24-60Z" fill="#6a7fae"/>` },
    words: { winSubs: ["Every monster is in one piece.", "The lanterns are lit and the gang is home.", "Not a square of lawn left over.", "Scales, ribs and stitches all round."] },
  };
  const STONE = ["#77748f", "#8e8aa6", "#5f5c78"], IRON = "#262236", MOSS = "#5d7d53", MOSS_D = "#3f5a3c";
  function crow(x, y, s, flip, O) {
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(flip ? -s : s)} ${f(s)})"><path d="M-3 0-12 3-9-1Z" fill="#1f1b2c" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<ellipse cx="0" cy="-4" rx="7.5" ry="5.2" fill="#2e2a40" stroke="${O}" stroke-width="1.4"/><circle cx="6" cy="-9" r="3.8" fill="#2e2a40" stroke="${O}" stroke-width="1.4"/>` +
      `<path d="M9.2-9.8 14-8.6 9.4-7.4Z" fill="#6f6a80" stroke="${O}" stroke-width="1" stroke-linejoin="round"/><circle cx="7" cy="-9.6" r="1" fill="#ffd36a"/>` +
      `<path d="M-5-4.5Q0-7.5 4-3.5" fill="none" stroke="#4a4462" stroke-width="1.4" stroke-linecap="round"/><path d="M-1 1v3.5M2 1v3.5" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/></g>`;
  }
  const flyingCrow = (x, y, s, c) => `<path transform="translate(${f(x)} ${f(y)}) scale(${f(s)})" d="M-12-2Q-6-7 0 0-6-3-12-2ZM12-2Q6-7 0 0 6-3 12-2Z M-2 0Q0-3 2 0 0 2-2 0Z" fill="${c}"/>`;
  function headstone(kind, x, y, sc, tilt, O, mossy) {
    const S = STONE; let b = "";
    if (kind === "round") b = `<path d="M-13 0V-24a13 13 0 0 1 26 0V0Z" fill="${S[0]}" stroke="${O}" stroke-width="2"/><path d="M-9-3V-24a9 9 0 0 1 9-9" fill="none" stroke="${S[1]}" stroke-width="2" stroke-linecap="round"/><path d="M-5-20h10M-5-14h7" stroke="${S[2]}" stroke-width="2" stroke-linecap="round"/>`;
    if (kind === "cross") b = `<path d="M-4 0V-26H-12V-33H-4V-42H4V-33H12V-26H4V0Z" fill="${S[0]}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-2-28V-39" stroke="${S[1]}" stroke-width="1.8" stroke-linecap="round"/><path d="M-9 0h18v4h-18Z" fill="${S[2]}" stroke="${O}" stroke-width="1.8"/>`;
    if (kind === "obelisk") b = `<path d="M-9 0-6-40 0-47 6-40 9 0Z" fill="${S[0]}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-3-6-1.5-38" stroke="${S[1]}" stroke-width="1.8" stroke-linecap="round"/><path d="M-13 0h26v5h-26Z" fill="${S[2]}" stroke="${O}" stroke-width="1.8"/><path d="M2-30l2 4-1 3" fill="none" stroke="${S[2]}" stroke-width="1.5" stroke-linecap="round"/>`;
    if (kind === "slab") b = `<path d="M-12 0V-26L-8-30H8L12-26V0Z" fill="${S[0]}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-6-22H6M-6-16H4" stroke="${S[2]}" stroke-width="2" stroke-linecap="round"/><path d="M5-30 3-24 6-20" fill="none" stroke="${S[2]}" stroke-width="1.6" stroke-linecap="round"/>`;
    if (mossy) b += kind === "cross" ? `<path d="M-12-33q2-4 6-3 1-3 3-1 3-2 5 1 4-1 6 3Z" fill="${MOSS}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` :
      `<path d="M-11-${kind === "obelisk" ? 8 : 18}q4-6 9-3 4-4 8 0 4-1 5 3" fill="none" stroke="${MOSS}" stroke-width="4" stroke-linecap="round"/>`;
    b += `<path d="M-15 1q15-6 30 0" fill="${MOSS_D}" stroke="${O}" stroke-width="1.6"/>`;
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${tilt}) scale(${f(sc)})">${b}</g>`;
  }
  function ivy(x, y, n, dir, O) {   // a hanging ivy strand of small three-point leaves
    let s = `<path d="M${f(x)} ${f(y)}q${dir * 4} ${n * 4} 0 ${n * 8}" fill="none" stroke="${MOSS_D}" stroke-width="1.6" stroke-linecap="round"/>`;
    for (let i = 0; i < n; i++) { const yy = y + 3 + i * 8, xx = x + (i % 2 ? 3 : -3) * dir;
      s += `<path transform="translate(${f(xx)} ${f(yy)}) rotate(${i % 2 ? 30 : -30})" d="M0 3.4C-1 1.6-4.4 1.8-4.2-.6-3.2-1.8-2-1.2-1.2-.9-2-2.6-1.4-4.6 0-4.8 1.4-4.6 2-2.6 1.2-.9 2-1.2 3.2-1.8 4.2-.6 4.4 1.8 1 1.6 0 3.4Z" fill="${i % 3 ? MOSS : "#4b6a48"}" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>`; }
    return s;
  }
  function fence(xa, xb, base, h, seed) {
    let s = "", rails = `M${f(xa)} ${f(base - h * .3)}Q${f((xa + xb) / 2)} ${f(base - h * .3 + 2)} ${f(xb)} ${f(base - h * .32)}M${f(xa)} ${f(base - h * .78)}Q${f((xa + xb) / 2)} ${f(base - h * .76)} ${f(xb)} ${f(base - h * .8)}`;
    for (let x = xa + 5, i = seed; x < xb; x += 10, i++) { const t = ((i * 37) % 9 - 4) * 1.1, hh = h - (i % 3) * 2;
      s += `<g transform="translate(${f(x)} ${f(base)}) rotate(${f(t)})"><path d="M0 0V${f(-hh)}" stroke="${IRON}" stroke-width="2.6"/><path d="M-3 ${f(-hh + 1)}L0 ${f(-hh - 7)}L3 ${f(-hh + 1)}Z" fill="${IRON}"/></g>`; }
    return `<path d="${rails}" fill="none" stroke="${IRON}" stroke-width="2.6" stroke-linecap="round"/>` + s;
  }
  function gate(x0, x1, base, h, open) {   // one leaf; open > 0 squashes it as it swings (it creaks half open)
    const w = (x1 - x0) * (1 - open), xr = x0 + w, mid = (x0 + xr) / 2; let s = "";
    const topY = (x) => base - h - 10 * Math.sin(Math.PI * (x - x0) / (Math.abs(w) || 1)) - (open ? (x - x0) / w * 8 : 0);
    for (let i = 0; i <= 8; i++) { const x = x0 + i * w / 8; s += `<path d="M${f(x)} ${f(base + (open ? i : 0))}V${f(topY(x))}" stroke="${IRON}" stroke-width="2.4"/><path d="M${f(x - 2.6)} ${f(topY(x) + 1)}L${f(x)} ${f(topY(x) - 6)}L${f(x + 2.6)} ${f(topY(x) + 1)}Z" fill="${IRON}"/>`; }
    s += `<path d="M${f(x0)} ${f(base - 6)}L${f(xr)} ${f(base - 6 + (open ? 8 : 0))}M${f(x0)} ${f(base - h + 6)}Q${f(mid)} ${f(base - h - 4)} ${f(xr)} ${f(base - h + 6 - (open ? 2 : 0))}" fill="none" stroke="${IRON}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M${f(mid - 6)} ${f(base - h * .55)}a5 5 0 1 1 6 4a5 5 0 1 1 6-4" fill="none" stroke="${IRON}" stroke-width="2.2" stroke-linecap="round"/>`;
    return s;
  }
  function mausoleum(x, base, O) {
    const S = STONE; let s = "";
    s += `<path d="M${x - 58} ${base}h116v-8h-116Z" fill="${S[2]}" stroke="${O}" stroke-width="2"/><path d="M${x - 52} ${base - 8}h104v-7h-104Z" fill="${S[0]}" stroke="${O}" stroke-width="2"/>`;
    s += `<rect x="${x - 44}" y="${base - 70}" width="88" height="55" fill="${S[0]}" stroke="${O}" stroke-width="2.2"/>`;
    s += `<path d="M${x - 50} ${base - 70}L${x} ${base - 96}L${x + 50} ${base - 70}Z" fill="${S[1]}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x - 50} ${base - 70}h100v-5h-100Z" fill="${S[0]}" stroke="${O}" stroke-width="2"/><circle cx="${x}" cy="${base - 82}" r="5" fill="${S[2]}" stroke="${O}" stroke-width="1.8"/>`;
    s += `<path d="M${x - 5} ${base - 96}q0-6 5-8 5 2 5 8Z" fill="${S[1]}" stroke="${O}" stroke-width="1.8"/>`;
    [-34, -24, 24, 34].forEach(dx => s += `<rect x="${x + dx - 3.5}" y="${base - 66}" width="7" height="51" fill="${S[1]}" stroke="${O}" stroke-width="1.8"/>`);
    s += `<path d="M${x - 14} ${base - 15}V${base - 46}a14 14 0 0 1 28 0V${base - 15}Z" fill="#141322" stroke="${O}" stroke-width="2"/><path d="M${x - 7} ${base - 15}V${base - 52}M${x} ${base - 15}V${base - 54}M${x + 7} ${base - 15}V${base - 52}M${x - 13} ${base - 36}h26" stroke="${IRON}" stroke-width="2"/>`;
    s += `<path d="M${x - 44} ${base - 62}h10M${x + 32} ${base - 40}h12M${x - 44} ${base - 30}h8" stroke="${S[2]}" stroke-width="1.8" stroke-linecap="round"/>`;
    s += `<path d="M${x - 50} ${base - 70}q8 2 14 0 4 4 10 0" fill="none" stroke="${MOSS}" stroke-width="4" stroke-linecap="round"/>` + ivy(x - 46, base - 70, 5, 1, O) + ivy(x + 42, base - 68, 3, -1, O);
    s += `<path d="M${x - 58} ${base - 8}q10-5 22-1M${x + 30} ${base - 15}q10-4 22 0" fill="none" stroke="${MOSS}" stroke-width="3.4" stroke-linecap="round"/>`;
    return s;
  }
  // The old churchyard yew (2026-12-31 fix: round 2's was a round bush): a thick, fluted, many-stemmed red trunk and a
  // broad dark bell of dense foliage in ragged tiers, lit a little on the moon side. About 80 wide and 112 tall.
  function yew(x, base, O) {
    const L = [[-30, -20], [-37, -32], [-39, -45], [-35, -58], [-30, -71], [-24, -84], [-16, -96], [-8, -106], [0, -110]];
    const R = [[0, -110], [9, -105], [17, -95], [25, -83], [31, -70], [36, -57], [40, -44], [38, -31], [31, -20]];
    const bumpy = (pts, out) => { let d = ""; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], mx = (ax + bx) / 2, my = (ay + by) / 2;
      let nx = by - ay, ny = -(bx - ax); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if ((mx + nx) * Math.sign(out) < mx * Math.sign(out) && Math.abs(nx) > .2) { nx = -nx; ny = -ny; }
      if (ny > .3 && my < -100) ny = -Math.abs(ny); d += `Q${f(mx + nx * 6)} ${f(my + ny * 6)} ${bx} ${by}`; } return d; };
    // the underside hangs in little scallops
    let under = ""; for (let i = 0; i < 6; i++) { const xa = 31 - i * 61 / 6, xb = 31 - (i + 1) * 61 / 6; under += `Q${f((xa + xb) / 2)} ${f(-14 + (i % 2) * 2)} ${f(xb)} -20`; }
    const crown = `M${L[0][0]} ${L[0][1]}` + bumpy(L, -1) + bumpy(R, 1) + under + "Z";
    const back = `M-34-24Q-44-40-38-56Q-34-80-14-100Q0-114 14-102Q38-80 42-52Q46-34 36-22Z`;
    const tier = (y, w) => { let d = `M${f(-w)} ${y}`; const n = Math.max(3, Math.round(w / 6)); for (let i = 0; i < n; i++) d += `q${f(w / n)} ${4} ${f(2 * w / n)} 0`; return d; };
    let s = `<g transform="translate(${f(x)} ${f(base)})">`;
    s += `<path d="M-12 0C-8-4-9-12-7-22H7C9-12 8-4 12 0Z" fill="#6b4436" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M-4-2V-20M2-2V-21M-8-3Q-6-10-6-18" fill="none" stroke="#4f3027" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<path d="${back}" fill="#1b2d26"/>`;
    s += `<path d="${crown}" fill="#22382f" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<path d="${tier(-36, 30) + tier(-56, 27) + tier(-76, 20) + tier(-94, 11)}" fill="none" stroke="#162720" stroke-width="2" stroke-linecap="round"/>`;
    s += `<path d="M-30-42q3-5 8-3 3-4 7-1M-27-62q3-5 7-3 3-3 6 0M-20-82q3-4 6-2 2-3 5 0M-11-98q2-3 5-1" fill="none" stroke="#35523f" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M-14-20q-3 6-1 10M14-20q4 5 2 10" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    return s;
  }
  // the sky beside the size row: the moon in torn clouds
  A.moonArt = (th) => `<svg class="moon-art" viewBox="0 0 96 62" aria-hidden="true">` +
    `<path d="M6 30q8-10 22-6 8-12 26-8 14-8 30 0 8 2 8 8H6Z" fill="#2c3459"/><circle cx="58" cy="32" r="21" fill="#2b3357"/>` + moon(58, 32, 1.35, th.O) +
    `<path d="M18 52q6-8 18-5 8-9 22-4 12-6 24 2 8 0 10 7H18Z" fill="#323b62"/><path d="M36 43h26" stroke="#3a4470" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  // the stone wall round the lawn (w x w px, the board sits FR in from each side)
  A.frame = (th, w, FR) => {
    const O = th.O, k = FR / 13; let s = `<svg class="frame-art" width="${w}" height="${w + 5}" viewBox="0 0 ${w} ${w + 5}">`;
    s += `<rect x="1" y="5" width="${w - 2}" height="${w - 2}" rx="${f(10 * k)}" fill="#141830"/><rect x="1.2" y="1.2" width="${w - 2.4}" height="${w - 2.4}" rx="${f(10 * k)}" fill="${STONE[0]}" stroke="${O}" stroke-width="2.4"/>`;
    let j = ""; const n = Math.max(4, Math.round(w / 38));
    for (let i = 0; i < n; i++) { const t = (i + .5) * w / n; j += `M${f(t)} 3v${f(FR - 4)}M${f(t + w / n / 2)} ${f(w - FR + 1)}v${f(FR - 4)}M3 ${f(t)}h${f(FR - 4)}M${f(w - FR + 1)} ${f(t + w / n / 2)}h${f(FR - 4)}`; }
    s += `<path d="${j}" stroke="${STONE[2]}" stroke-width="1.8" stroke-linecap="round"/>`;
    s += `<path d="M${f(w * .09)} 2q14-5 30 0M${f(w * .7)} 2q12-5 26 0M2 ${f(w * .33)}q-1 14 0 26M${w - 2} ${f(w * .6)}q1 14 0 28M${f(w * .4)} ${w - 2}q12 4 26 0" fill="none" stroke="${MOSS}" stroke-width="4" stroke-linecap="round"/>`;
    return s + `</svg>`;
  };
  // in front of the board: ivy over two corners and two crows perched on the wall top
  A.frameOver = (th, w, FR) => { const O = th.O;
    return `<svg class="frame-over" width="${w}" height="${w}" viewBox="0 0 ${w} ${w}">` + ivy(FR - 8, 4, 4, 1, O) + ivy(w - FR + 8, 6, 3, -1, O) +
      crow(FR + 36, 1, .8, false, O) + crow(w - FR - 30, 1, .75, true, O) + `</svg>`; };
  // The churchyard behind the buttons, w x h px with the ground (where the buttons stand, by the gate) gy px up from the
  // bottom; k scales it. Far pines and a hill, the yew, the mausoleum, headstones, a crooked fence, the creaky gate
  // between two lantern posts, three mist layers. Anything above the board's bottom edge is hidden behind the board.
  A.yard = (th, w, h, k, gy) => {
    const O = th.O, cx = w / 2, base = h - gy; let s = `<svg class="yard-art" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">`;
    const T = (x, y, sc, body) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(sc)})">${body}</g>`;
    const ky = (v) => base + v * k;
    for (let x = -10, i = 0; x < w + 40; x += 52 * k, i++) s += flatTree("pine", x, ky(-86 + (i % 2) * 6), (1.4 + (i % 3) * .2) * k, "#2b3456");
    s += `<path d="M0 ${f(ky(-98))}Q${f(w * .15)} ${f(ky(-110))} ${f(w * .3)} ${f(ky(-100))}T${f(w * .6)} ${f(ky(-104))} ${w} ${f(ky(-100))}V${f(ky(-64))}H0Z" fill="#323b60"/>`;
    s += `<rect x="0" y="${f(ky(-76))}" width="${w}" height="${f(h - ky(-76) + 2)}" fill="#2f3a3e"/>`;
    s += T(cx - 151 * k, ky(-2), k, yew(0, 0, O));
    s += T(cx, ky(-10), k, mausoleum(0, 0, O));
    const back = [["cross", -125, .9, -7, true], ["slab", 71, .8, 6, false], ["obelisk", 135, .95, 3, true], ["round", 170, .8, -5, false]];
    for (let rep = 0; rep < 4; rep++) back.forEach(([kd, dx, sc, tl, m], i) => { const ox = rep === 0 ? 0 : (rep % 2 ? -1 : 1) * Math.ceil(rep / 2) * 380;
      const x = cx + (dx + ox) * k; if (x > -30 && x < w + 30 && (rep === 0 || Math.abs(x - cx) > 200 * k)) s += headstone(kd, x, ky(-10), sc * k, tl, O, m); });
    s += `<path class="mist mist-m" d="M0 ${f(ky(-28))}Q${f(w * .13)} ${f(ky(-36))} ${f(w * .26)} ${f(ky(-29))}T${f(w * .54)} ${f(ky(-32))} ${f(w * .77)} ${f(ky(-28))} ${w} ${f(ky(-34))}V${f(ky(-14))}H0Z" fill="#3a4468" opacity=".8"/>`;
    s += crow(cx + 25 * k, ky(-100), .8 * k, true, O) + crow(cx - 131 * k, ky(-52), .75 * k, false, O);
    s += T(0, base, k, fence(-10 / k, (cx / k) - 103, 0, 34, 1)) + T(0, base, k, fence(cx / k + 103, (w / k) + 10, 0, 34, 5));
    s += T(0, base, k, gate(cx / k - 79, cx / k, 0, 40, 0)) + T(0, base, k, gate(cx / k + 79, cx / k, 0, 40, .42));
    [-91, 91].forEach((dx) => { const x = cx + dx * k;
      s += T(x, base, k, `<rect x="-12" y="-58" width="24" height="60" rx="2" fill="${STONE[0]}" stroke="${O}" stroke-width="2.2"/><path d="M-8-44h10M-2-28h10M-8-14h8" stroke="${STONE[2]}" stroke-width="1.8" stroke-linecap="round"/>` +
        `<rect x="-16" y="-66" width="32" height="9" rx="3" fill="${STONE[1]}" stroke="${O}" stroke-width="2.2"/>` +
        `<circle class="glow" cy="-86" r="25" fill="#ffd36a" opacity=".16"/>` + prop("lantern", { x: 0, y: -65, size: 36, variant: 1 }, O) + ivy(dx < 0 ? -10 : 10, -56, dx < 0 ? 5 : 4, dx < 0 ? 1 : -1, O)); });
    s += headstone("round", cx - 171 * k, ky(48), .95 * k, -8, O, true) + headstone("cross", cx + 173 * k, ky(50), .8 * k, 7, O, false);
    if (w > 600) s += headstone("slab", cx - 300 * k, ky(46), .9 * k, 5, O, true) + headstone("round", cx + 290 * k, ky(48), .85 * k, -6, O, true);
    s += `<path class="mist mist-f" d="M0 ${f(ky(38))}Q${f(w * .15)} ${f(ky(30))} ${f(w * .33)} ${f(ky(36))}T${f(w * .7)} ${f(ky(32))} ${w} ${f(ky(37))}V${f(ky(58))}H0Z" fill="#3a4468" opacity=".9"/>`;
    return s + `</svg>`;
  };
  // the crypt at the bottom (the old bed's place): a stone wall and an arched door where the Crypt Ghoul lives, with a
  // little barred vent at the other end where a lost sock now and then pokes out
  A.bedGeom = (w, h, bubble) => {
    const hem = Math.round(Math.min(14, Math.max(9, h * .18))), leg = 8;
    const gy = hem + 2, gh = h - gy - 6, k = Math.min(gh / 40, bubble ? Math.max(1.05, w / 420) : 1.7);
    const mx = Math.round(bubble ? leg + 50 * k + 6 : w * .4);
    return { hem, leg, gy, gh, k, mx, sx: Math.round(w - leg - 30 * k), bubbleOff: (found) => found ? (54 + 15) * k : 54 * k };
  };
  A.bed = (th, w, h, bubble, find, lf) => {
    const O = th.O, g = A.bedGeom(w, h, bubble), { hem, gy, gh, k, mx } = g, dw = 50 * k, top = gy, spring = Math.min(gy + gh * .5, gy + 28 * k);
    const arch = `M${f(mx - dw)} ${h}V${f(spring)}A${f(dw)} ${f(spring - top)} 0 0 1 ${f(mx + dw)} ${f(spring)}V${h}Z`;
    let bricks = ""; for (let y = hem + 14, r = 0; y < h; y += 18, r++) { bricks += `M0 ${y}H${w}`; for (let x = (r % 2) * 22; x < w; x += 44) bricks += `M${x} ${y - 18}V${y}`; }
    const vx = w - 8 - 56 * k, vy = h - 6 - 34 * k, vw = 48 * k, vh = 34 * k;
    return `<svg class="bed-art" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
      `<rect x="0" y="0" width="${w}" height="${h + 20}" fill="${STONE[2]}"/><path d="${bricks}" stroke="#4f4c68" stroke-width="2"/>` +
      // the vent and its sock
      `<rect x="${f(vx)}" y="${f(vy)}" width="${f(vw)}" height="${f(vh + 8)}" rx="${f(4 * k)}" fill="#141322" stroke="${O}" stroke-width="2.2"/>` +
      `<svg x="${f(vx)}" y="${f(vy)}" width="${f(vw)}" height="${f(vh)}" viewBox="0 0 ${f(vw)} ${f(vh)}"><g transform="translate(${f(vw / 2)} ${f(vh + 2)}) scale(${f(k * .9)})"><g class="ub-sock">` +
        `<path d="M-6-25h11v13.5l6.2 3.6a5.6 5.6 0 0 1-2.8 10.4H-.2a5.8 5.8 0 0 1-5.8-5.8Z" fill="#f4ecdc" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M-6-25h11v5.5H-6Z" fill="#47a8a1" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></g></g></svg>` +
      `<path d="M${f(vx + vw * .25)} ${f(vy)}V${f(vy + vh + 6)}M${f(vx + vw * .5)} ${f(vy)}V${f(vy + vh + 6)}M${f(vx + vw * .75)} ${f(vy)}V${f(vy + vh + 6)}" stroke="${IRON}" stroke-width="2.4"/>` +
      // the stone arch, the dark doorway and him inside it
      `<path d="M${f(mx - dw - 9 * k)} ${h}V${f(spring)}A${f(dw + 9 * k)} ${f(spring - top + 9 * k)} 0 0 1 ${f(mx + dw + 9 * k)} ${f(spring)}V${h}Z" fill="${STONE[0]}" stroke="${O}" stroke-width="2.4"/>` +
      `<path d="M${f(mx - 7 * k)} ${f(top - 11 * k)}h${f(14 * k)}l${f(-2 * k)} ${f(11 * k)}h${f(-10 * k)}Z" fill="${STONE[1]}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="${arch}" fill="#141322" stroke="${O}" stroke-width="2"/>` +
      `<clipPath id="crypt-door"><path d="${arch}"/></clipPath><g clip-path="url(#crypt-door)">` +
        `<g transform="translate(${mx} ${h - 6}) scale(${k.toFixed(3)})"><g class="ub-mon"><g class="ub-bob"><g transform="translate(0 44)">${lf.monster({ rest: true })}</g></g></g></g>` +
        `<g transform="translate(${mx} ${h - 6}) scale(${k.toFixed(3)})"><g class="ub-lf"></g></g></g>` +
      `<g transform="translate(${mx} ${h - 6}) scale(${k.toFixed(3)})"><g class="ub-paws">${lf.paw(-25)}${lf.paw(25)}</g><g class="ub-lfp"></g></g>` +
      (find ? `<g class="ub-find" transform="translate(${(mx + 54 * k).toFixed(1)} ${(h - 6 + 3 * k).toFixed(1)}) scale(${(1.1 * k).toFixed(3)})">${th.findSvg(find)}</g>` : "") +
      // the coping along the top, ivy over it
      `<rect x="-3" y="-3" width="${w + 6}" height="${hem + 3}" fill="${STONE[1]}" stroke="${O}" stroke-width="2.4"/>` +
      ivy(mx + dw + 22 * k, hem, 4, -1, O) + ivy(w * .72, hem, 2, 1, O) + ivy(w - 18, hem, 3, -1, O) +
      `<rect class="ub-hit" x="${f(mx - 40 * k)}" y="${gy}" width="${f(80 * k)}" height="${h - gy}" fill="${O}" opacity="0"/>` +
      `<rect class="sock-hit" x="${f(vx)}" y="${f(vy)}" width="${f(vw)}" height="${f(vh)}" fill="${O}" opacity="0"/>` +
      `</svg>`;
  };
  // crows wheeling over the churchyard (placed on the wall, hidden near anything you tap)
  A.decor = (th) => [[8, 26, 0], [92, 34, 1.7], [6, 64, 3.1, " ff-wide"], [94, 60, .9, " ff-wide"]].map(([x, y, d, c = ""]) =>
    `<svg class="ff${c}" style="left:${x}%;top:${y}%;animation-delay:-${d}s" viewBox="-14 -8 28 14" aria-hidden="true">${flyingCrow(0, 0, 1, "#141526")}</svg>`).join("");
  A.icon = (th) => `<svg viewBox="-16 -22 32 30" aria-hidden="true">${headstone("round", 0, 4, .82, -6, th.O, true)}</svg>`;

  // ======================================================================================
  // C: FIREFLY BAYOU
  // ======================================================================================
  const C = {
    id: "bayou", label: "Firefly Bayou",
    O: "#13211f", field: "#1a4042", grid: "#235052", eye: "#e8f27e", tooth: "#eee6cc", horn: "#e9dfc0", hornD: "#c8bc98", tongue: "#d9707a",
    ffHalo: "#d9ec6a", ffTail: "#e3f07a", ffBody: "#3a4438",
    moss: "#5e7a52", reed: "#7d9a5a", cattail: "#7a5236", pad: "#5e7a52", padD: "#4a6342", lily: "#f2b8c6", vine: "#5e7a52", stemC: "#6b5240",
    ticks: "#e3f07a", puff: "#bcd6cc", sky: "#11262b",
    css: { "--ink": "#2e3a36", "--ink-soft": "#5e6e66", "--outline": "#13211f", "--cream": "#efe8d2", "--white": "#eee6cc", "--tongue": "#d9707a", "--shadow": "#c3bca4",
      "--wall-shadow": "#0a1416", "--on-wall": "#dfe6c8", "--bg": "#11262b", "--floor": "#0b1a1b", "--accent": "#c9de5a", "--accent-deep": "#93a536", "--on-accent": "#13211f",
      "--accent-2": "#3f9a88", "--accent-2-deep": "#2b7062", "--on-accent-2": "#efe8d2", "--title": "#c4602e", "--ground": "#1a4042", "--frame": "#14363a", "--grid": "#235052",
      "--oops": "#f07b8e", "--hintc": "#e3f07a", "--star": "#2a4a4e", "--star-2": "#7c8a3a", "--hf-tag": "#5e6e66", "--hf-shadow": "#0a1416" },
    species: [
      { name: "Bog Beast", fill: "#b5d44e", light: "#dcebaa", deep: "#82a030", r: 10, tex: "bark", hem: "fringe", feats: ["antlers", "hands", "feet"],
        face: { eyes: "squint", pupil: "slit", mouth: "jaw" } },
      { name: "Murk Wight", fill: "#a79cdc", light: "#d7d1f1", deep: "#7f73ba", r: 14, tex: "wisps", hem: "fringe", feats: ["shawl", "hands"],
        face: { eyes: "hollow", mouth: "hollow" } },
      { name: "Reed Troll", fill: "#4cbca3", light: "#a9e0d3", deep: "#2f8c78", light2: "#86d6c2", r: 5, tex: "warts", feats: ["reeds", "hands", "feet"],
        face: { eyes: "mismatch", pupil: "dot", lids: "angry", mouth: "tusks", extra: ["bulb", "warts"] } },
      { name: "Wisp", fill: "#ecc44c", light: "#f6e3a3", deep: "#b88f24", glow: "#f8eaa0", r: 12, tex: "glowspots", hem: "scallop", feats: ["lure", "hands"],
        face: { eyes: "three", pupil: "slit", lids: "angry", mouth: "fangs" } },
      { name: "Mud Grumble", fill: "#dc7a3e", light: "#f1bd9b", deep: "#a45324", r: 10, tex: "mud", feats: ["nubs", "feet", "hands"],
        face: { eyes: "pair", pupil: "slit", lids: "angry", mouth: "frown", extra: ["freckles"] } },
      { name: "Lily Lurker", fill: "#e47e97", light: "#f4c2ce", deep: "#b65a71", r: 12, tex: "frogspots", hem: "scallop", feats: ["leafhat", "fins", "webhands"],
        face: { eyes: "frog", mouth: "grin" } },
      { name: "Mist Bogle", fill: "#e5dcc2", light: "#f3eedf", deep: "#b3a680", r: 10, tex: "shag", hem: "fur", feats: ["ram", "hands", "feet"],
        face: { eyes: "pair", pupil: "dot", lids: "sleepy", mouth: "underbite", extra: ["stitch"] } },
    ],
    lurk: { name: "the Bog Lurker", fill: "#4cbca3", deep: "#348c79", belly: "#7fd1bd",
      horns: (th) => [-1, 1].map(s => { const p = "M-20-90L-34-118L-30-136M-34-118L-52-126M-26-104L-44-102";
        return `<g transform="scale(${s} 1)"><path d="${p}" fill="none" stroke="${th.O}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="${th.horn}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M-37-121Q-42-110-38-100Q-34-108-33-118Z" fill="#5e7a52" stroke="${th.O}" stroke-width="1.8" stroke-linejoin="round"/></g>`; }).join(""),
      extra: (th) => [-1, 1].map(s => `<path transform="scale(${s} 1)" d="M-35-52L-46-58-42-48-48-42-37-40Z" fill="#348c79" stroke="${th.O}" stroke-width="2" stroke-linejoin="round"/>`).join("") },
    words: { winSubs: ["Every monster is in one piece.", "The fireflies are out and the gang is home.", "Not a drop of water left over.", "Bark, warts and lily spots all round."] },
  };
  function hangingMoss(x, y, L, w, c) {
    let d = `M${f(x - w)} ${f(y)}`; const n = 4;
    for (let i = 0; i < n; i++) { const xx = x - w + (i + .5) * 2 * w / n, l = L * (.55 + .45 * ((i * 3 + Math.round(x)) % 4) / 3); d += `L${f(xx - w / n * .6)} ${f(y + l * .5)}L${f(xx)} ${f(y + l)}L${f(xx + w / n * .5)} ${f(y + l * .45)}`; }
    return `<path d="${d}L${f(x + w)} ${f(y)}Z" fill="${c}"/>`;
  }
  function cypress(x, base, top, w, flip, c) {
    const d = flip ? -1 : 1;
    return `<path d="M${f(x - w * d)} ${f(top)}V${f(base - 30)}Q${f(x - w * d)} ${f(base - 6)} ${f(x - (w + 14) * d)} ${f(base)}H${f(x + (w + 16) * d)}Q${f(x + w * d)} ${f(base - 8)} ${f(x + w * d)} ${f(base - 30)}V${f(top)}Z" fill="${c}"/>`;
  }
  const knee = (x, y, h, O) => `<path d="M${f(x - 6)} ${f(y)}Q${f(x - 4)} ${f(y - h)} ${f(x)} ${f(y - h)}Q${f(x + 4)} ${f(y - h)} ${f(x + 6)} ${f(y)}Z" fill="#5a4636" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f(x - 1)} ${f(y - h + 4)}v${f(h - 7)}" stroke="#46362a" stroke-width="1.4" stroke-linecap="round"/>`;
  const ripple = (x, y, w, c) => `<path d="M${f(x - w)} ${f(y)}q${f(w / 2)} -3 ${f(w)} 0t${f(w)} 0" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
  function lilyPad(x, y, r, O, flower) {
    let s = `<path d="M${f(x)} ${f(y)}L${f(x + r * .978)} ${f(y - r * .094)}A${f(r)} ${f(r * .45)} 0 1 0 ${f(x + r * .978)} ${f(y + r * .094)}Z" fill="#5e7a52" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f(x - r * .7)} ${f(y - r * .05)}Q${f(x - r * .3)} ${f(y - r * .3)} ${f(x + r * .2)} ${f(y - r * .25)}" fill="none" stroke="#4a6342" stroke-width="1.5" stroke-linecap="round"/>`;
    if (flower) s += `<g transform="translate(${f(x - r * .2)} ${f(y - r * .2)})"><path d="M-7 0-5-7-2-2 0-9 2-2 5-7 7 0Z" fill="#f2b8c6" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-3 0-2-4 0-1 2-4 3 0Z" fill="#e47e97"/><circle cy="-1.4" r="1.6" fill="#ecc44c"/></g>`;
    return s;
  }
  function heron(x, y, c) {
    return `<g transform="translate(${f(x)} ${f(y)})"><path d="M0 0V-14M0-9l-4 5" stroke="${c}" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M-9-15Q-6-24 3-23 7-22 5-17-1-12-9-15Z" fill="${c}"/><path d="M3-21Q6-28 4-33 3-37 7-37" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><path d="M7-38 15-36 7-35.5Z" fill="${c}"/><path d="M6-38.5q-5-1-7 1" stroke="${c}" stroke-width="1" fill="none"/></g>`;
  }
  C.moonArt = (th) => `<svg class="moon-art" viewBox="0 0 96 62" aria-hidden="true"><circle cx="54" cy="30" r="22" fill="#1a3338"/>` + moon(54, 30, 1.4, th.O) +
    `<path d="M10 52q10-6 24-3 10-6 24 0 12-3 18 3H10Z" fill="#1c3a3d"/></svg>`;
  // the cypress boughs across the top of the screen, dripping Spanish moss (behind the title)
  C.top = (th, w, k) => { const h = Math.round(96 * k); let s = `<svg class="top-art" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><g transform="scale(${f(k)})">`;
    const W = w / k;
    s += `<path d="M-6 6Q50 24 140 14L150 20Q60 34-6 20Z" fill="#17302f"/><path d="M${f(W + 6)} 2Q${f(W - 60)} 22 ${f(W - 140)} 18L${f(W - 146)} 25Q${f(W - 60)} 34 ${f(W + 6)} 16Z" fill="#17302f"/>`;
    [[14, 18, 50, 9], [44, 22, 70, 10], [78, 22, 44, 9], [112, 18, 60, 9], [138, 18, 30, 6]].forEach(([x, y, L, ww], i) => s += hangingMoss(x, y, L, ww, i % 2 ? "#2c4a44" : "#3a5c50"));
    [[-12, 14, 56, 9], [-44, 20, 74, 10], [-78, 23, 46, 9], [-110, 22, 58, 9], [-134, 22, 30, 6]].forEach(([x, y, L, ww], i) => s += hangingMoss(W + x, y, L, ww, i % 2 ? "#2c4a44" : "#3a5c50"));
    return s + `</g></svg>`; };
  C.frame = (th, w, FR) => {
    const O = th.O; let s = `<svg class="frame-art" width="${w}" height="${w + 5}" viewBox="0 0 ${w} ${w + 5}">`;
    s += `<rect x="1" y="5" width="${w - 2}" height="${w - 2}" rx="6" fill="#0a1416"/><rect x="1.2" y="1.2" width="${w - 2.4}" height="${w - 2.4}" rx="6" fill="#7a5d44" stroke="${O}" stroke-width="2.4"/>`;
    let j = ""; for (let i = 1; i < 9; i++) { const t = i * w / 9; j += `M${f(t)} 3v${f(FR - 4)}M${f(t)} ${f(w - FR + 1)}v${f(FR - 4)}M3 ${f(t)}h${f(FR - 4)}M${f(w - FR + 1)} ${f(t)}h${f(FR - 4)}`; }
    return s + `<path d="${j}" stroke="#5f4733" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  };
  C.frameOver = (th, w, FR) => { const O = th.O, c = FR / 2 + 1; let s = `<svg class="frame-over" width="${w}" height="${w}" viewBox="0 0 ${w} ${w}">`;
    [[c, c], [w - c, c], [c, w - c], [w - c, w - c]].forEach(([x, y], i) => {
      s += `<rect x="${f(x - 9)}" y="${f(y - 14)}" width="18" height="26" rx="4" fill="#6b5240" stroke="${O}" stroke-width="2.2"/><ellipse cx="${f(x)}" cy="${f(y - 14)}" rx="9" ry="3.6" fill="#94745a" stroke="${O}" stroke-width="2"/><path d="M${f(x - 9)} ${f(y - 3)}H${f(x + 9)}M${f(x - 9)} ${f(y + 2)}H${f(x + 9)}" stroke="#c9b48a" stroke-width="2.2"/>`;
      if (i < 2) s += hangingMoss(x, y + 4, 14, 6, "#3a5c50"); });
    return s + `</svg>`; };
  // the swamp behind the buttons: a far bank with poplars and a heron, still water with the moon's reflection (broken
  // ripple dashes, 2026-12-31 fix: it read as a ladder), cypress knees, a rickety boardwalk and its brass lantern,
  // lily pads in flower, reeds and cattails, a few fireflies and ripples
  C.yard = (th, w, h, k, gy, moonX) => {
    const O = th.O, cx = w / 2, base = h - gy, ky = (v) => base + v * k; let s = `<svg class="yard-art" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">`;
    const T = (x, y, sc, body) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(sc)})">${body}</g>`;
    s += cypress(8 * k, ky(-4), -10, 14 * k, false, "#17302f") + cypress(w - 8 * k, ky(-4), -10, 14 * k, true, "#17302f");
    for (let x = 20, i = 0; x < w + 30; x += 50 * k, i++) s += flatTree("poplar", x, ky(-74 + (i % 2) * 4), (1.3 + (i % 3) * .25) * k, "#16303a");
    s += `<path d="M0 ${f(ky(-82))}Q${f(w * .18)} ${f(ky(-92))} ${f(w * .36)} ${f(ky(-84))}T${f(w * .72)} ${f(ky(-88))} ${w} ${f(ky(-84))}V${f(ky(-64))}H0Z" fill="#1d3a3a"/>`;
    s += T(cx + 63 * k, ky(-76), k, heron(0, 0, "#0d1c1f"));
    s += `<rect x="0" y="${f(ky(-68))}" width="${w}" height="${f(h - ky(-68) + 2)}" fill="#12302f"/>`;
    // the moon's reflection: short wavy dashes, each a little off the last, getting smaller as they come nearer
    const mx = moonX != null ? moonX : w - 52 * k;
    s += `<g class="refl" opacity=".62" fill="none" stroke="#c9b65a" stroke-width="${f(2.4 * k)}" stroke-linecap="round">` +
      [[-6, -54, 9], [7, -50, 6], [-2, -44, 12], [10, -38, 5], [-9, -33, 7], [3, -27, 10], [-4, -20, 6]].map(([dx, y, hw]) =>
        `<path d="M${f(mx + (dx - hw) * k)} ${f(ky(y))}q${f(hw * .5 * k)} ${f(-1.8 * k)} ${f(hw * k)} 0t${f(hw * k)} 0"/>`).join("") + `</g>`;
    s += `<path class="mist" d="M0 ${f(ky(-58))}Q${f(w * .15)} ${f(ky(-66))} ${f(w * .33)} ${f(ky(-60))}T${f(w * .67)} ${f(ky(-64))} ${w} ${f(ky(-59))}V${f(ky(-48))}H0Z" fill="#24403f" opacity=".75"/>`;
    s += knee(26 * k, ky(0), 14 * k, O) + knee(40 * k, ky(-4), 9 * k, O) + knee(w - 84 * k, ky(-4), 10 * k, O) + knee(w - 34 * k, ky(0), 14 * k, O) + knee(cx + 19 * k, ky(-22), 8 * k, O);
    // the rickety boardwalk (one plank missing, one sprung) and its lantern post
    let bw = ""; [8, 52, 96, 138].forEach((x, i) => bw += `<rect x="${x - 4}" y="-32" width="8" height="${44 - i * 3}" fill="#5a4636" stroke="${O}" stroke-width="1.8"/>`);
    for (let x = -2, i = 0; x < 150; x += 12, i++) { if (i === 7) continue; const dy = i === 4 ? -3 : 0, rot = i === 4 ? -8 : 0;
      bw += `<rect x="${x}" y="${-38 + dy}" width="11" height="9" rx="1.5" transform="rotate(${rot} ${x + 5} -34)" fill="${i % 2 ? "#7a5d44" : "#86684c"}" stroke="${O}" stroke-width="1.6"/>`; }
    bw += `<path d="M8-58V-38M52-56V-38M96-54V-38" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M8-58V-38M52-56V-38M96-54V-38" stroke="#6b5240" stroke-width="2.6" stroke-linecap="round"/>`;
    bw += `<path d="M8-54Q30-44 52-52Q74-42 96-50" fill="none" stroke="#c9b48a" stroke-width="2" stroke-linecap="round"/>` + hangingMoss(30, -49, 10, 6, "#3a5c50");
    bw += `<rect x="134" y="-100" width="9" height="72" fill="#6b5240" stroke="${O}" stroke-width="2"/><path d="M138-92h26" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M138-92h26" stroke="#6b5240" stroke-width="3" stroke-linecap="round"/>`;
    bw += `<circle class="glow" cx="162" cy="-68" r="26" fill="#ffd36a" opacity=".14"/><path d="M162-92v4" stroke="${O}" stroke-width="1.6"/>` + prop("lantern", { x: 162, y: -54, size: 34, variant: 2 }, O);
    s += T(0, base, k, bw);
    s += lilyPad(cx + 27 * k, ky(-12), 14 * k, O, true) + lilyPad(cx + 61 * k, ky(-20), 10 * k, O, false) + lilyPad(cx - 9 * k, ky(-4), 9 * k, O, false) + lilyPad(cx + 97 * k, ky(-14), 12 * k, O, true);
    if (w > 600) s += lilyPad(cx - 150 * k, ky(-10), 12 * k, O, true) + lilyPad(cx + 200 * k, ky(-6), 10 * k, O, false);
    const reeds = [[-18, 8, 58, -6], [-10, 10, 44, 4], [-2, 8, 64, -4], [-26, 12, 40, -10]];
    s += T(w, base, k, `<g stroke="${O}" stroke-width="4.6" stroke-linecap="round" fill="none">${reeds.map(([x, y, hh, b]) => `<path d="M${x} ${y}q${b / 2} ${-hh / 2} ${b} ${-hh}"/>`).join("")}</g>` +
      `<g stroke="#7d9a5a" stroke-width="2.2" stroke-linecap="round" fill="none">${reeds.map(([x, y, hh, b]) => `<path d="M${x} ${y}q${b / 2} ${-hh / 2} ${b} ${-hh}"/>`).join("")}</g>` +
      [reeds[0], reeds[2]].map(([x, y, hh, b]) => `<rect x="${x + b - 3.5}" y="${y - hh + 4}" width="7" height="16" rx="3.5" fill="#7a5236" stroke="${O}" stroke-width="1.6"/>`).join(""));
    s += ripple(cx + 25 * k, ky(-14), 10 * k, "#2a4e4c") + ripple(cx - 85 * k, ky(-4), 8 * k, "#2a4e4c") + ripple(cx + 105 * k, ky(-24), 9 * k, "#2a4e4c");
    [[cx + 1 * k, -54, .8, 0], [cx - 85 * k, -76, .7, 30], [cx + 105 * k, -64, .75, -10], [cx + 45 * k, -28, .6, 15], [24 * k, -104, .8, 5], [w - 20 * k, -104, .7, -25]].forEach(([x, y, sc, a]) =>
      s += firefly(th, x, ky(y), sc * k, a, " yf"));
    return s + `</svg>`;
  };
  // the dock at the bottom (the old bed's place): planks on two posts over dark water, where the Bog Lurker waits
  C.bedGeom = (w, h, bubble) => {
    const hem = Math.round(Math.min(16, Math.max(10, h * .2))), leg = Math.round(Math.min(18, Math.max(12, w * .04)));
    const gy = hem - 3, gh = h - gy - 6, k = Math.min(gh / 40, bubble ? Math.max(1.05, w / 420) : 1.7);
    return { hem, leg, gy, gh, k, mx: Math.round(bubble ? leg + 38 * k + 6 : w * .4), sx: Math.round(w - 2 * leg - 30 * k) };
  };
  C.bed = (th, w, h, bubble, find, lf) => {
    const O = th.O, { hem, leg, gy, gh, k, mx, sx } = C.bedGeom(w, h, bubble);
    let rip = ""; for (let x = 10, i = 0; x < w; x += 70, i++) rip += `M${x} ${h - 8 - (i % 2) * 8}q10 -4 20 0t20 0`;
    return `<svg class="bed-art" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
      `<rect x="${leg - 2}" y="${gy}" width="${w - 2 * leg + 4}" height="${gh + 20}" fill="#0b1a1b"/>` +
      `<svg x="${leg}" y="${gy}" width="${w - 2 * leg}" height="${gh}" viewBox="0 0 ${w - 2 * leg} ${gh}">` +
        `<path d="${rip}" fill="none" stroke="#24403f" stroke-width="2.2" stroke-linecap="round"/>` +
        `<g transform="translate(${sx} ${gh}) scale(${k.toFixed(3)})"><g class="ub-sock">` +
          `<path d="M-6-25h11v13.5l6.2 3.6a5.6 5.6 0 0 1-2.8 10.4H-.2a5.8 5.8 0 0 1-5.8-5.8Z" fill="#f4ecdc" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
          `<path d="M-6-25h11v5.5H-6Z" fill="#e47e97" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></g></g>` +
        `<g transform="translate(${mx - leg} ${gh}) scale(${k.toFixed(3)})"><g class="ub-mon"><g class="ub-bob"><g transform="translate(0 44)">${lf.monster({ rest: true })}</g></g></g></g>` +
        `<g transform="translate(${mx - leg} ${gh}) scale(${k.toFixed(3)})"><g class="ub-lf"></g></g>` +
        `<path d="M0 ${gh - 2}q${f((w - 2 * leg) / 8)} -4 ${f((w - 2 * leg) / 4)} 0t${f((w - 2 * leg) / 4)} 0t${f((w - 2 * leg) / 4)} 0t${f((w - 2 * leg) / 4)} 0" fill="none" stroke="#2e5250" stroke-width="2.4" stroke-linecap="round"/>` +
      `</svg>` +
      `<g transform="translate(${mx} ${h - 6}) scale(${k.toFixed(3)})"><g class="ub-paws">${lf.paw(-25)}${lf.paw(25)}</g><g class="ub-lfp"></g></g>` +
      (find ? `<g class="ub-find" transform="translate(${(mx + 54 * k).toFixed(1)} ${(h - 6 + 3 * k).toFixed(1)}) scale(${(1.1 * k).toFixed(3)})">${th.findSvg(find)}</g>` : "") +
      [0, 1].map(i => { const x = i ? w - leg - 2 : 2; return `<rect x="${x}" y="${gy - 4}" width="${leg}" height="${h - gy + 10}" rx="3" fill="#6b5240" stroke="${O}" stroke-width="2.4"/><path d="M${x + leg * .32} ${gy + 9}V${h}" stroke="#5a4434" stroke-width="2" stroke-linecap="round"/>`; }).join("") +
      `<rect x="-3" y="-3" width="${w + 6}" height="${hem}" fill="#7a5d44" stroke="${O}" stroke-width="2.4"/>` +
      Array.from({ length: Math.max(2, Math.round(w / 90)) }, (_, i) => `<path d="M${f((i + .5) * w / Math.max(2, Math.round(w / 90)))} -2V${hem - 4}" stroke="#5f4733" stroke-width="2"/>`).join("") +
      hangingMoss(w * .52, hem - 2, 12, 9, "#3a5c50") + hangingMoss(w * .8, hem - 2, 9, 7, "#3a5c50") +
      `<rect class="ub-hit" x="${f(mx - 40 * k)}" y="${gy}" width="${f(80 * k)}" height="${h - gy}" fill="${O}" opacity="0"/>` +
      `<rect class="sock-hit" x="${f(sx + leg - 20 * k)}" y="${gy}" width="${f(40 * k)}" height="${h - gy}" fill="${O}" opacity="0"/>` +
      `</svg>`;
  };
  // fireflies everywhere on the night (hidden near anything you tap)
  C.decor = (th) => [[6, 24, 0], [94, 30, 1.7], [5, 62, 3.1, " ff-wide"], [95, 66, .9, " ff-wide"], [4, 44, 2.2, " ff-wide"], [96, 48, 1.2, " ff-wide"]].map(([x, y, d, c = ""]) =>
    `<svg class="ff${c}" style="left:${x}%;top:${y}%;animation-delay:-${d}s" viewBox="-12 -16 24 28" aria-hidden="true">${firefly(th, 0, 0, 1, 0)}</svg>`).join("");
  C.icon = (th) => `<svg viewBox="-12 -16 24 28" aria-hidden="true">${firefly(th, 0, -1, .95, 0)}</svg>`;

  // ======================================================================================
  // one look, put together for game.js
  // ======================================================================================
  function build(th) {
    th.FINDS = makeFinds(th.O);
    th.findSvg = (id) => { const x = th.FINDS.find(q => q.id === id) || th.FINDS[0]; return `<g class="find">${x.svg}</g>`; };
    const lk = makeLurker(th);
    const lf = { FINDS: th.FINDS, findSvg: th.findSvg, DX: 54, monster: lk.monster, arm: lk.arm, tip: lk.tip, eye: lk.eye, lids: lk.lids, paw: lk.paw, upPaw: lk.upPaw, star: lk.star, ticks: lk.ticks, puff: lk.puff };
    const head = (blink) => `<g class="${blink ? "bob" : ""}"><g transform="translate(22 41) scale(.3)">${lk.head()}</g></g>`;
    // a single-square monster of each type (the portrait, the win card)
    const one = (sp, x, y, cs) => { const r = creature(th, sp, [[0, 0]], { x: 1, y: 1 }, cs, x, y, true, null, { face: true }); return r.body + r.over; };
    const portrait = (cols) => { const c = (cols && cols.length ? cols : [0, 1, 2]).map(i => th.species[i % 7]); while (c.length < 3) c.push(c[c.length - 1]);
      const O = th.O, wood = th.id === "bayou" ? "#7a5d44" : STONE[0], inner = th.id === "bayou" ? "#1a4042" : "#4b6747";
      return `<svg class="wa-portrait" viewBox="0 0 84 66" aria-hidden="true"><rect x="4" y="8" width="76" height="54" rx="5" fill="${wood}" stroke="${O}" stroke-width="2.4"/>` +
        `<rect x="10" y="14" width="64" height="42" rx="3" fill="${inner}" stroke="${O}" stroke-width="1.8"/>` + one(c[1], 13, 30, 18) + one(c[2], 53, 30, 18) + one(c[0], 31, 24, 22) + `</svg>`; };
    return {
      id: th.id, label: th.label, name: "Many Monsters", tag: "a spin-symmetry puzzle",
      colours: th.species, species: th.species, outline: th.O, theme: th, css: th.css, sky: th.sky,
      words: { winTitle: "Monsters made!", winSubs: th.words.winSubs,
        startTip: "Tap a monster's face to choose it, then tap or drag over empty squares to make it bigger." },
      // the eye pairs, for the googly-eye rain on the win card: each type's own eyes, in the colour given
      eyes: th.species.map(sp => ({ name: sp.name, look: .35, svg: (c) => eyesSvg(th, sp, c.fill, c.deep || c.fill) })),
      creature: (sp, cells, dot, cs, ox, oy, full, avoid, o) => creature(th, sp, cells, dot, cs, ox, oy, full, avoid, o),
      faceBox, eyesSvg: (sp, body, brow, mood) => eyesSvg(th, sp, body, brow, mood), grinSvg: (sp) => grinSvg(th, sp), marksSvg: (sp, full) => marksSvg(th, sp, full),
      mouthSvg: (sp) => mouthSvg(th, sp, sp.face.mouth), shutSvg: (sp) => restSvg(th, sp), openSvg: (sp) => openSvg(th, sp, sp.face.mouth),
      room: {
        bed: (w, h, bubble, find) => th.bed(th, w, h, bubble, find, lf), bedGeom: th.bedGeom, lf,
        yard: (w, h, k, gy, moonX) => th.yard(th, w, h, k, gy, moonX), top: th.top ? (w, k) => th.top(th, w, k) : null,
        frame: (w, FR) => th.frame(th, w, FR), frameOver: (w, FR) => th.frameOver(th, w, FR),
        moonArt: () => th.moonArt(th), portrait, decor: () => th.decor(th),
      },
      icon: th.icon(th),
      ornament() { return `<svg viewBox="0 0 44 36" aria-hidden="true" style="overflow:visible">${head(true)}</svg>`; },
      ribbonArt() { return `<svg viewBox="0 0 44 36" aria-hidden="true" style="overflow:visible">${one(th.species[th.id === "bayou" ? 3 : 0], 9, 6, 26)}</svg>`; },
      favicon: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -8 44 44">${head(false)}</svg>`),
    };
  }
  return { graveyard: build(A), bayou: build(C), order: ["graveyard", "bayou"], DEFAULT: "graveyard" };
})();
