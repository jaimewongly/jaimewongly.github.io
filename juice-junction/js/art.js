/* Juice Junction art (2026-12-31): a summer roadside fruit stand.
 * Follows ART-API.md: one global JJArt, canvas 2D, x/y = top-left in CSS px, every function save()/restore()s.
 * House style: flat fills, one brown outline #7a4e32, 2-3 flat tones, no gradients, no gleam streaks, no emojis,
 * no stripe backgrounds (the red-and-cream awning is the stall's own canopy). The juice is the brightest thing.
 *
 * Static pieces (backdrop, taps, customers, sludge) are drawn as SVG and cached as images at the screen's pixel
 * ratio; the live pieces (tube tiles with creeping juice, glasses filling, the patience bar) draw straight to canvas.
 * An image draws nothing until it has loaded (a frame or two); JJArt.ready() resolves once the common ones have.
 *
 * Extras beyond ART-API.md (all optional):
 *  - customer(ctx, x, y, s, who, mood, t, order): `order` = the colour name they want; their BANDANA is that colour,
 *    so it doubles as the order hint. If the game leaves it out, the customer borrows the order colour of the last
 *    glass drawn on its row (glass() remembers it while empty).
 *  - JJArt.marks(): true when the arcade-wide colour-blind marks are on (localStorage cozy.colour-marks = "on").
 *    Marks: red circle, yellow triangle, blue square; a mix shows both of its parents'. Drawn on taps, bandanas,
 *    glasses and the tube hubs.
 *  - JJArt.ornamentSVG(size): the title-card ornament (a strawberry), an SVG document string for the HTML title.
 *  - The bandana gophers are drawn by gopherSVG() alone, so the cast can be swapped later in one place. */
(function () {
  "use strict";
  const O = "#7a4e32";
  const hex = {
    red: "#ec4137", yellow: "#ffc418", blue: "#2f7be6", orange: "#ff8a1c", green: "#38b24a", purple: "#9b4fd8",
    brown: "#94603a", tube: "#f6ead2", yuck: "#8d7d63",
  };
  // one darker tone per juice, for inner detail (never an outline)
  const dark = {
    red: "#bf2c25", yellow: "#e29a00", blue: "#1f58b4", orange: "#d9650e", green: "#25863a", purple: "#7033a8",
    brown: "#6f4426", yuck: "#66584a",
  };
  const light = {
    red: "#ff7a6e", yellow: "#ffe06a", blue: "#6fa6f4", orange: "#ffb45e", green: "#7fd27d", purple: "#c08ae8",
    brown: "#b58257", yuck: "#a9997e",
  };
  const SHELL = "#f6ead2", SHELL_D = "#e9d4ae", CHANNEL = "#e2c99c", GLASS = "#e3f1f2", GLASS_D = "#c9e1e6";
  const MIXOF = { red: ["red"], yellow: ["yellow"], blue: ["blue"], orange: ["red", "yellow"], green: ["yellow", "blue"], purple: ["red", "blue"] };
  const f = (n) => Math.round(n * 100) / 100;
  const col = (c) => hex[c] || c || hex.tube;
  const dk = (c) => dark[c] || "#5a3b2e";
  const lt = (c) => light[c] || col(c);

  function marksOn() { if (window.JJArt && window.JJArt.forceMarks != null) return window.JJArt.forceMarks; try { return localStorage.getItem("cozy.colour-marks") === "on"; } catch (e) { return false; } }

  /* ---------------- image cache for the static SVG pieces ---------------- */
  const CACHE = new Map();
  function dpr() { return Math.min(3, Math.max(1, window.devicePixelRatio || 1)); }
  function image(key, w, h, body) {
    const k = key + "|" + dpr();
    let e = CACHE.get(k);
    if (!e) {
      const img = new Image();
      const r = dpr();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${f(w * r)}" height="${f(h * r)}" viewBox="0 0 ${w} ${h}">${body()}</svg>`);
      e = { img, ok: false };
      img.onload = () => { e.ok = true; };
      CACHE.set(k, e);
      if (CACHE.size > 400) CACHE.delete(CACHE.keys().next().value);
    }
    return e;
  }
  function blit(ctx, e, x, y, w, h) { if (e.ok) ctx.drawImage(e.img, x, y, w, h); }

  /* ---------------- colour-blind marks ---------------- */
  // one mark shape in SVG, centred on (x, y), r = half its size
  function markShape(kind, x, y, r, fill, line) {
    const st = `fill="${fill}" stroke="${line}" stroke-width="${f(r * .32)}" stroke-linejoin="round"`;
    if (kind === "red") return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .82)}" ${st}/>`;
    if (kind === "yellow") return `<path d="M${f(x)} ${f(y - r)}L${f(x + r)} ${f(y + r * .78)}H${f(x - r)}Z" ${st}/>`;
    return `<rect x="${f(x - r * .78)}" y="${f(y - r * .78)}" width="${f(r * 1.56)}" height="${f(r * 1.56)}" rx="${f(r * .2)}" ${st}/>`;
  }
  function markSVG(c, x, y, r) {
    const m = MIXOF[c];
    if (!m) return "";
    const fill = "#fff6e6";
    if (m.length === 1) return markShape(m[0], x, y, r, fill, O);
    return markShape(m[0], x - r * 1.05, y, r * .8, fill, O) + markShape(m[1], x + r * 1.05, y, r * .8, fill, O);
  }
  function markCanvas(ctx, c, x, y, r) {   // same marks, drawn live (used on tube hubs)
    const m = MIXOF[c];
    if (!m) return;
    const one = (k, cx, cy, rr) => {
      ctx.beginPath();
      if (k === "red") ctx.arc(cx, cy, rr * .82, 0, Math.PI * 2);
      else if (k === "yellow") { ctx.moveTo(cx, cy - rr); ctx.lineTo(cx + rr, cy + rr * .78); ctx.lineTo(cx - rr, cy + rr * .78); ctx.closePath(); }
      else ctx.rect(cx - rr * .78, cy - rr * .78, rr * 1.56, rr * 1.56);
      ctx.fillStyle = "#fff6e6"; ctx.fill(); ctx.lineWidth = rr * .32; ctx.strokeStyle = O; ctx.lineJoin = "round"; ctx.stroke();
    };
    if (m.length === 1) one(m[0], x, y, r);
    else { one(m[0], x - r * 1.05, y, r * .8); one(m[1], x + r * 1.05, y, r * .8); }
  }

  /* ---------------- fruit ---------------- */
  function strawberry(sc) {   // centred, about 24 x 26 before scale
    return `<g transform="scale(${sc})"><path d="M0 13C-7 10-12 3-12-3C-12-9-7-11 0-9.6C7-11 12-9 12-3C12 3 7 10 0 13Z" fill="${hex.red}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M12-3C12 3 7 10 0 13C4 9 7.6 4 8.4-2.6Z" fill="${dark.red}"/>` +
      `<g fill="#ffe2a0">${[[-6, -3], [0, -4], [6, -3], [-3, 2], [3, 2], [-7, 3], [7, 3], [0, 7]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".9" ry="1.3"/>`).join("")}</g>` +
      `<path d="M-9-9.5L-3-8.5L0-13L3-8.5L9-9.5L5-6L0-7L-5-6Z" fill="#5fae4e" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M0-12.5Q0-16 2.6-17.4" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="M0-12.5Q0-16 2.6-17.4" fill="none" stroke="#8aa64a" stroke-width="1.1" stroke-linecap="round"/></g>`;
  }
  function lemon(sc) {
    return `<g transform="scale(${sc})"><path d="M-13 1C-13-6-7-10 0-10S13-6 13 1 7 10 0 10-13 8-13 1Z" fill="${hex.yellow}" stroke="${O}" stroke-width="1.8"/>` +
      `<path d="M13 1C13 6 7 10 0 10C6 7.5 9.5 4 10-2Z" fill="#f0a900"/>` +
      `<path d="M-13 1L-16 0M13 1L16 0" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M1-10Q3-15 9-15Q7-10 1-10Z" fill="#5fae4e" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<g fill="#e9a400"><circle cx="-5" cy="-2" r=".8"/><circle cx="3" cy="3" r=".8"/><circle cx="-1" cy="5" r=".7"/></g></g>`;
  }
  function blueberries(sc) {
    const b = (x, y) => `<circle cx="${x}" cy="${y}" r="6.4" fill="${hex.blue}" stroke="${O}" stroke-width="1.7"/>` +
      `<path d="M${x + 1.4} ${y + 6.2}A6.4 6.4 0 0 0 ${x + 6.2} ${y + 1.4}A5 5 0 0 1 ${x + 1.4} ${y + 6.2}Z" fill="${dark.blue}"/>` +
      `<path d="M${x - 2} ${y - 3.2}l2 1.6 2-1.6M${x} ${y - 1.6}v-2" stroke="#173f86" stroke-width="1.2" stroke-linecap="round" fill="none"/>`;
    return `<g transform="scale(${sc})">${b(-6, 4)}${b(6, 4)}${b(0, -5)}<path d="M3-11q4-4 8-2q-3 4-8 2z" fill="#5fae4e" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/></g>`;
  }
  const FRUIT = { red: strawberry, yellow: lemon, blue: blueberries };
  function orangeFruit(sc) {
    return `<g transform="scale(${sc})"><circle r="11" fill="${hex.orange}" stroke="${O}" stroke-width="1.8"/><path d="M11 0A11 11 0 0 1 0 11A8.5 8.5 0 0 0 8.5 -1.5Z" fill="${dark.orange}"/>` +
      `<g fill="#e56f12"><circle cx="-4" cy="-3" r=".8"/><circle cx="3" cy="4" r=".8"/><circle cx="-2" cy="5" r=".7"/></g>` +
      `<path d="M0-11Q4-17 10-15Q7-10 0-11Z" fill="#5fae4e" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/></g>`;
  }
  function watermelonSlice(sc) {
    return `<g transform="scale(${sc})"><path d="M-14-4A14 14 0 0 0 14-4Z" fill="#5fae4e" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M-11.4-4A11.4 11.4 0 0 0 11.4-4Z" fill="#f0f0c8"/><path d="M-10-4A10 10 0 0 0 10-4Z" fill="#f2575a"/>` +
      `<g fill="#4a2f22"><ellipse cx="-4" cy="0" rx=".9" ry="1.4"/><ellipse cx="2" cy="1.6" rx=".9" ry="1.4"/><ellipse cx="5.6" cy="-1.4" rx=".9" ry="1.4"/></g></g>`;
  }

  /* ---------------- backdrop ---------------- */
  let GRID = null;   // the grid rect, learned from board(); lets the backdrop build the stall around it
  function crate(x, y, w, h, fruit, n) {   // a wooden crate with fruit heaped over the rim
    let s = "";
    const per = Math.max(2, Math.round(w / 15));
    for (let i = 0; i < per; i++) s += `<g transform="translate(${f(x + 8 + i * (w - 16) / (per - 1))} ${f(y - 2 + (i % 2) * 2)})">${fruit(.6)}</g>`;
    for (let i = 0; i < per - 1 && n; i++) s += `<g transform="translate(${f(x + 14 + i * (w - 28) / Math.max(1, per - 2))} ${f(y - 9)})">${fruit(.6)}</g>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#d2a06a" stroke="${O}" stroke-width="2"/>` +
      `<rect x="${x}" y="${y + h * .42}" width="${w}" height="${f(h * .16)}" fill="#b5804b"/>` +
      `<path d="M${x + 6} ${y + 3}v${h - 6}M${x + w - 6} ${y + 3}v${h - 6}" stroke="#a8743f" stroke-width="1.6"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="none" stroke="${O}" stroke-width="2"/>`;
    return s;
  }
  function cloud(x, y, sc) {
    return `<path transform="translate(${x} ${y}) scale(${sc})" d="M-30 8C-38 8-38-2-30-3C-30-12-18-14-14-8C-10-18 6-18 9-8C14-13 26-10 24-1C32-1 32 8 24 8Z" fill="#f8f4ea" stroke="#9bc7dc" stroke-width="1.6"/>`;
  }
  function backdropSVG(w, h, g) {
    const gx = g ? g.x : w * .26, gw = g ? g.w : w * .48, gy = g ? g.y : 52, gh = g ? g.h : 280;
    const groundY = Math.round(gy + gh * .34);
    const roadY = Math.round(gy + gh + 14);
    let s = `<rect width="${w}" height="${h}" fill="#a6daf0"/><rect y="${f(groundY - 70)}" width="${w}" height="70" fill="#c3e8f4"/>`;
    // sun and clouds
    const sunX = Math.max(60, gx - 150), sunY = gy + 44;
    s += `<circle cx="${f(sunX)}" cy="${f(sunY)}" r="30" fill="#ffeaa0"/><circle cx="${f(sunX)}" cy="${f(sunY)}" r="20" fill="#ffd24d" stroke="${O}" stroke-width="1.8"/>`;
    s += cloud(w * .2, groundY - 30, .7) + cloud(w * .86, groundY - 60, .8) + cloud(w * .7, gy + 20, .55);
    // rolling hills: far, near
    let far = `M0 ${groundY - 22}`, near = `M0 ${groundY - 4}`;
    for (let x = 0; x <= w + 80; x += 80) { far += ` Q${x + 40} ${groundY - 46 - (x / 80 % 2) * 10} ${x + 80} ${groundY - 22}`; near += ` Q${x + 55} ${groundY - 28 - (x / 80 % 3) * 5} ${x + 110} ${groundY - 4}`; x += 30; }
    s += `<path d="${far} V${groundY + 10} H0Z" fill="#b5dc98"/>`;
    s += `<path d="${near} V${groundY + 10} H0Z" fill="#9dcd78" stroke="${O}" stroke-width="1.2" stroke-opacity=".35"/>`;
    // grass field
    s += `<rect y="${groundY}" width="${w}" height="${h - groundY}" fill="#93c56c"/>`;
    for (let i = 0; i < 26; i++) {   // tufts and tiny flowers scattered on the verge
      const x = (i * 97.3) % w, y = groundY + 14 + ((i * 53) % Math.max(20, roadY - groundY - 24));
      s += `<path d="M${f(x)} ${f(y)}l-3-6M${f(x)} ${f(y)}l0-7M${f(x)} ${f(y)}l3-6" stroke="#6fa452" stroke-width="1.6" stroke-linecap="round"/>`;
      if (i % 3 === 0) s += `<circle cx="${f(x + 6)}" cy="${f(y - 2)}" r="2.2" fill="${i % 2 ? "#fff2c4" : "#f7a9b4"}" stroke="${O}" stroke-width=".9"/>`;
    }
    // the dusty road along the bottom
    s += `<path d="M0 ${roadY} H${w} V${h} H0Z" fill="#e8cf9e"/><path d="M0 ${roadY} H${w}" stroke="#c9a56c" stroke-width="3"/>`;
    for (let i = 0; i < 40; i++) s += `<ellipse cx="${f((i * 61.7) % w)}" cy="${f(roadY + 8 + (i * 17) % Math.max(8, h - roadY - 12))}" rx="2.2" ry="1.2" fill="#d4b47e"/>`;
    // the stall: posts, a counter behind the board, the awning
    const sx = Math.max(8, gx - 120), ex = Math.min(w - 8, gx + gw + 150);
    s += `<rect x="${sx}" y="26" width="12" height="${roadY - 20}" fill="#c48e58" stroke="${O}" stroke-width="2"/><rect x="${sx + 8}" y="26" width="4" height="${roadY - 20}" fill="#a8743f"/>`;
    s += `<rect x="${ex - 12}" y="26" width="12" height="${roadY - 20}" fill="#c48e58" stroke="${O}" stroke-width="2"/><rect x="${ex - 4}" y="26" width="4" height="${roadY - 20}" fill="#a8743f"/>`;
    const cy = gy + gh * .62;
    s += `<rect x="${sx + 12}" y="${f(cy)}" width="${ex - sx - 24}" height="${f(roadY - cy + 2)}" fill="#d9ab74" stroke="${O}" stroke-width="2"/>`;
    for (let x = sx + 12 + 34; x < ex - 14; x += 34) s += `<path d="M${x} ${f(cy + 8)}V${roadY}" stroke="#bf8d57" stroke-width="2"/>`;
    s += `<rect x="${sx + 6}" y="${f(cy - 6)}" width="${ex - sx - 12}" height="9" rx="3" fill="#c48e58" stroke="${O}" stroke-width="2"/>`;
    // the canopy: cherry and cream, scalloped
    const SW = 30, top = 0, band = 24;
    let canopy = "";
    for (let x = -SW / 2, i = 0; x < w; x += SW, i++) {
      const c = i % 2 ? "#f6ead2" : "#d94a45";
      canopy += `<path d="M${x} ${top}H${x + SW}V${band}A${SW / 2} ${SW / 2 * .62} 0 0 1 ${x} ${band}Z" fill="${c}"/>`;
    }
    let edge = `M${-SW / 2} ${band}`;
    for (let x = -SW / 2; x < w; x += SW) edge += ` A${SW / 2} ${SW / 2 * .62} 0 0 0 ${x + SW} ${band}`;
    s += `<g>${canopy}` +
      `<path d="${edge}" fill="none" stroke="${O}" stroke-width="2"/><rect x="-2" y="${band - 3}" width="${w + 4}" height="3" fill="#b93a36" opacity=".5"/></g>`;
    // crates of fruit on the verge, outside the play area
    if (sx > 60) s += crate(6, roadY - 30, 54, 26, orangeFruit, 1);
    if (w - ex > 60) s += crate(w - 62, roadY - 30, 54, 26, watermelonSlice, 1);
    return s;
  }
  function backdrop(ctx, w, h, t) {
    const g = GRID ? `${GRID.x},${GRID.y},${GRID.w},${GRID.h}` : "none";
    const e = image(`bd|${w}|${h}|${g}`, w, h, () => backdropSVG(w, h, GRID));
    ctx.save(); ctx.fillStyle = "#a6daf0"; if (!e.ok) ctx.fillRect(0, 0, w, h); blit(ctx, e, 0, 0, w, h); ctx.restore();
  }

  /* ---------------- board tray ---------------- */
  function board(ctx, x, y, w, h) {
    GRID = { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
    const p = 9;
    ctx.save();
    ctx.fillStyle = "rgba(90,59,46,.22)"; rr(ctx, x - p + 4, y - p + 5, w + 2 * p, h + 2 * p, 12); ctx.fill();
    ctx.fillStyle = "#c48e58"; rr(ctx, x - p, y - p, w + 2 * p, h + 2 * p, 12); ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = O; ctx.stroke();
    ctx.fillStyle = "#a8743f"; rr(ctx, x - 3, y - 3, w + 6, h + 6, 7); ctx.fill();
    ctx.fillStyle = "#d6eaf2"; rr(ctx, x, y, w, h, 5); ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = O; ctx.stroke();
    // faint cell guides (a play mat, not a pattern)
    ctx.strokeStyle = "rgba(122,78,50,.10)"; ctx.lineWidth = 1;
    const cs = h / 7 > 20 ? h / Math.round(h / 40) : 40;
    ctx.beginPath();
    for (let gx = x + cs; gx < x + w - 1; gx += cs) { ctx.moveTo(gx, y + 3); ctx.lineTo(gx, y + h - 3); }
    for (let gy = y + cs; gy < y + h - 1; gy += cs) { ctx.moveTo(x + 3, gy); ctx.lineTo(x + w - 3, gy); }
    ctx.stroke();
    // brass corner studs
    ctx.fillStyle = "#e0bd72"; ctx.strokeStyle = O; ctx.lineWidth = 1.2;
    for (const [cx, cy] of [[x - p / 2, y - p / 2], [x + w + p / 2, y - p / 2], [x - p / 2, y + h + p / 2], [x + w + p / 2, y + h + p / 2]]) {
      ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  /* ---------------- tube tiles (live) ---------------- */
  const MID = [[20, 0], [40, 20], [20, 40], [0, 20]];
  const BASE = { straight: 1 | 4, elbow: 1 | 2, tee: 1 | 2 | 4, cross: 15 };
  const P2 = new Map();
  const path2 = (d) => { let p = P2.get(d); if (!p) { p = new Path2D(d); P2.set(d, p); } return p; };
  function wholeD(mask) {
    const d = [0, 1, 2, 3].filter((k) => mask & (1 << k));
    if (d.length === 2 && (d[1] - d[0]) % 2 === 1) {
      const [a, b] = d, pa = MID[a], pb = MID[b];
      const cx = pa[0] === 20 ? pb[0] : pa[0], cy = pa[1] === 20 ? pb[1] : pa[1];
      const cr = (pa[0] - cx) * (pb[1] - cy) - (pa[1] - cy) * (pb[0] - cx);
      return `M${pa[0]} ${pa[1]} A20 20 0 0 ${cr > 0 ? 1 : 0} ${pb[0]} ${pb[1]}`;
    }
    return d.map((k) => `M20 20 L${MID[k][0]} ${MID[k][1]}`).join(" ");
  }
  // one arm as a path from its edge toward the middle (inward) or the reverse, plus its length
  function armD(k, mask, inward) {
    const d = [0, 1, 2, 3].filter((i) => mask & (1 << i));
    const pa = MID[k];
    if (d.length === 2 && (d[1] - d[0]) % 2 === 1) {
      const o = d[0] === k ? d[1] : d[0], pb = MID[o];
      const cx = pa[0] === 20 ? pb[0] : pa[0], cy = pa[1] === 20 ? pb[1] : pa[1];
      const cr = (pa[0] - cx) * (pb[1] - cy) - (pa[1] - cy) * (pb[0] - cx);
      const sw = cr > 0 ? 1 : 0, q = 14.1421;
      const mx = f(cx + (20 - cx) / 20 * q), my = f(cy + (20 - cy) / 20 * q);
      return { d: inward ? `M${pa[0]} ${pa[1]} A20 20 0 0 ${sw} ${mx} ${my}` : `M${mx} ${my} A20 20 0 0 ${1 - sw} ${pa[0]} ${pa[1]}`, L: 15.708 };
    }
    return { d: inward ? `M${pa[0]} ${pa[1]} L20 20` : `M20 20 L${pa[0]} ${pa[1]}`, L: 20 };
  }
  function tubeBody(ctx, mask, over) {
    const p = path2(wholeD(mask));
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (over) { ctx.strokeStyle = "rgba(90,59,46,.25)"; ctx.lineWidth = 20; ctx.stroke(p); }
    ctx.strokeStyle = O; ctx.lineWidth = 16.4; ctx.stroke(p);
    ctx.strokeStyle = SHELL; ctx.lineWidth = 13; ctx.stroke(p);
    ctx.strokeStyle = CHANNEL; ctx.lineWidth = 7.6; ctx.stroke(p);
  }
  function juiceArms(ctx, mask, fills, only) {
    let hub = null;
    for (let k = 0; k < 4; k++) {
      if (only && !(only & (1 << k))) continue;
      const fl = fills && fills[k];
      if (!fl || !(mask & (1 << k)) || !(fl.a > 0)) continue;
      const a = Math.min(1, fl.a), inward = fl.inward !== false;
      const arm = armD(k, mask, inward);
      ctx.strokeStyle = col(fl.c); ctx.lineWidth = 7.6; ctx.lineCap = "round";
      ctx.setLineDash(a >= 1 ? [] : [a * arm.L, 99]); ctx.lineDashOffset = 0;
      ctx.stroke(path2(arm.d));
      if (a >= 1) {   // pulp flecks in the darker tone, so the juice reads as juice, not paint
        ctx.setLineDash([0.01, 6.3]); ctx.lineDashOffset = -2.6;
        ctx.strokeStyle = dk(fl.c); ctx.globalAlpha = .5; ctx.lineWidth = 1.8; ctx.stroke(path2(arm.d)); ctx.globalAlpha = 1;
      }
      ctx.setLineDash([]);
      if (!hub || !inward) hub = fl;
    }
    return hub;
  }
  function collars(ctx, mask) {
    ctx.lineWidth = 1.5; ctx.strokeStyle = O; ctx.fillStyle = SHELL_D;
    for (let k = 0; k < 4; k++) {
      if (!(mask & (1 << k))) continue;
      const along = k % 2 === 0, rw = along ? 16.6 : 4.6, rh = along ? 4.6 : 16.6;
      const x = k === 1 ? 40 - rw + .8 : k === 3 ? -.8 : 20 - rw / 2, y = k === 2 ? 40 - rh + .8 : k === 0 ? -.8 : 20 - rh / 2;
      rr(ctx, x, y, rw, rh, 1.8); ctx.fill(); ctx.stroke();
    }
  }
  function tile(ctx, x, y, s, kind, rot, fills) {
    const mask = BASE[kind] || BASE.straight;
    ctx.save();
    ctx.translate(x + s / 2, y + s / 2); ctx.rotate((rot || 0) * Math.PI / 2); ctx.scale(s / 40, s / 40); ctx.translate(-20, -20);
    if (kind === "cross") {
      tubeBody(ctx, 2 | 8); juiceArms(ctx, 2 | 8, fills); collars(ctx, 2 | 8);
      tubeBody(ctx, 1 | 4, true); juiceArms(ctx, 1 | 4, fills); collars(ctx, 1 | 4);
    } else {
      tubeBody(ctx, mask);
      const hub = juiceArms(ctx, mask, fills);
      collars(ctx, mask);
      if (kind === "tee") {   // the junction box where juices meet and mix
        ctx.fillStyle = SHELL; ctx.strokeStyle = O; ctx.lineWidth = 1.8; rr(ctx, 10.6, 10.6, 18.8, 18.8, 6); ctx.fill(); ctx.stroke();
        if (hub) {
          ctx.fillStyle = col(hub.c); rr(ctx, 13.6, 13.6, 12.8, 12.8, 4); ctx.fill();
          if (marksOn()) { ctx.save(); ctx.translate(20, 20); ctx.rotate(-(rot || 0) * Math.PI / 2); markCanvas(ctx, hub.c, 0, 0, MIXOF[hub.c] && MIXOF[hub.c].length > 1 ? 3 : 4); ctx.restore(); }
        } else { ctx.fillStyle = CHANNEL; rr(ctx, 13.6, 13.6, 12.8, 12.8, 4); ctx.fill(); }
      }
    }
    ctx.restore();
  }

  /* ---------------- sludge (on top of a tile) ---------------- */
  function sludgeSVG() {
    return `<g transform="translate(20 21)">` +
      `<path d="M-12 1C-14-6-8-11-3-10C0-13 7-12 9-8C14-6 14 1 11 4C12 9 5 12 0 10C-5 13-12 10-11 5C-14 4-13 2-12 1Z" fill="#8d7d63" stroke="${O}" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M11 4C12 9 5 12 0 10C4 8 8 6 9 1Z" fill="#6f604b"/>` +
      `<circle cx="-5" cy="-3" r="3.2" fill="#6a5b47" stroke="${O}" stroke-width="1.2"/><circle cx="4" cy="3" r="2.6" fill="#6a5b47" stroke="${O}" stroke-width="1.2"/>` +
      `<circle cx="5" cy="-5" r="1.6" fill="#a99a7f"/><circle cx="-4" cy="5" r="1.3" fill="#a99a7f"/></g>`;
  }
  function sludge(ctx, x, y, s, t) {
    const e = image("sludge", 40, 40, sludgeSVG);
    ctx.save();
    blit(ctx, e, x, y, s, s);
    // a drawn stink swirl rising off it, gently wavering
    const k = s / 40, wob = Math.sin((t || 0) * 2.2) * 1.4;
    ctx.translate(x + s * .78 + wob * k, y + s * .02);
    ctx.scale(k, k);
    ctx.strokeStyle = O; ctx.lineWidth = 1.7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(-4, 9, 4, 6, 0, 3); ctx.bezierCurveTo(-4, 0, 3, -3, 0, -6); ctx.stroke();
    ctx.strokeStyle = "#8d7d63"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-6, 13); ctx.bezierCurveTo(-9, 10, -3, 8, -6, 5); ctx.stroke();
    ctx.restore();
  }

  /* ---------------- taps: a fruit keg on its shelf ---------------- */
  function tapSVG(c) {
    const J = col(c), fr = FRUIT[c] || ((sc) => `<circle r="${10 * sc}" fill="${J}" stroke="${O}" stroke-width="1.8"/>`);
    // drawn in a 70 x 64 box, spout tip at (70, 32)
    let s = `<rect x="2" y="54" width="60" height="7" rx="2" fill="#c48e58" stroke="${O}" stroke-width="1.8"/><path d="M10 61v3M54 61v3" stroke="${O}" stroke-width="2"/>`;
    s += `<g transform="translate(30 0)">` +
      `<path d="M-19 14C-22 26-22 42-19 54H19C22 42 22 26 19 14Z" fill="#cf9a62" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M13 14C15.5 26 15.5 42 13 54H19C22 42 22 26 19 14Z" fill="#b07a45"/>` +
      `<path d="M-7 14.5C-8 27-8 41-7 53.5M7 14.5C8 27 8 41 7 53.5" stroke="#a8743f" stroke-width="1.3" fill="none"/>` +
      `<rect x="-21.5" y="20" width="43" height="5.4" rx="1.6" fill="${J}" stroke="${O}" stroke-width="1.6"/>` +
      `<rect x="-21.5" y="43" width="43" height="5.4" rx="1.6" fill="${J}" stroke="${O}" stroke-width="1.6"/>` +
      `<ellipse cx="0" cy="14" rx="19" ry="3.4" fill="#dcae78" stroke="${O}" stroke-width="1.8"/>` +
      `<g transform="translate(0 6)">${fr(.78)}</g></g>`;
    if (marksOn()) s += `<circle cx="30" cy="34.5" r="6.4" fill="${J}" stroke="${O}" stroke-width="1.5"/>` + markSVG(c, 30, 34.5, 3.6);
    // brass spigot to the right edge
    s += `<path d="M49 32H68" stroke="${O}" stroke-width="9.6" stroke-linecap="round"/><path d="M49 32H68" stroke="#e0bd72" stroke-width="6" stroke-linecap="round"/>` +
      `<rect x="54" y="21" width="5" height="8" rx="2" fill="#e0bd72" stroke="${O}" stroke-width="1.5"/><rect x="51.5" y="19" width="10" height="3.6" rx="1.8" fill="#c9a050" stroke="${O}" stroke-width="1.4"/>`;
    return s;
  }
  function tap(ctx, x, y, w, h, colour, pouring, t) {
    const k = Math.min(w / 70, h / 64), dw = 70 * k, dh = 64 * k;
    const ox = x + w - dw, oy = y + h / 2 - 32 * k;
    ctx.save();
    blit(ctx, image(`tap|${colour}|${marksOn()}`, 70, 64, () => tapSVG(colour)), ox, oy, dw, dh);
    if (pouring) {   // juice showing at the spout mouth, pulsing gently
      const p = .5 + .5 * Math.sin((t || 0) * 8);
      ctx.fillStyle = col(colour); ctx.strokeStyle = O; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(x + w - 1.5 * k, y + h / 2, (2.4 + p) * k, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------------- glasses (live) ---------------- */
  const ORDERS = [];   // [{y0, y1, c}] the order colour of each empty glass, by row, for customers without an order
  function glass(ctx, x, y, w, h, colour, fill, yucky) {
    fill = Math.max(0, Math.min(1, fill || 0));
    if (fill === 0 && colour) {
      const r = ORDERS.find((o) => Math.abs(o.y - y) < 2 && Math.abs(o.x - x) < 2);
      if (r) r.c = colour; else { ORDERS.push({ x, y, h, c: colour }); if (ORDERS.length > 24) ORDERS.shift(); }
    }
    const k = Math.min(w / 28, h / 38);
    ctx.save();
    ctx.translate(x + w / 2, y + h); ctx.scale(k, k);   // origin: bottom centre; the glass is 28 x 38 up from here
    // the serving shelf it stands on
    ctx.fillStyle = "#c48e58"; ctx.strokeStyle = O; ctx.lineWidth = 1.8; rr(ctx, -19, -3, 38, 6, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(90,59,46,.2)"; ctx.beginPath(); ctx.ellipse(0, -3, 12.5, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    const top = -38, bot = -3, hwTop = 13, hwBot = 10;
    const glassP = new Path2D(`M${-hwTop} ${top}L${-hwBot} ${bot}H${hwBot}L${hwTop} ${top}Z`);
    ctx.fillStyle = GLASS; ctx.fill(glassP);
    // the drink, filling all the way up to the brim
    const inTop = top + 2.5, inBot = bot - 4.5;
    if (fill > 0) {
      const lvl = inBot - (inBot - inTop) * fill;
      const wAt = (yy) => hwBot - 1.6 + (hwTop - hwBot) * (bot - yy) / (bot - top);
      const c = yucky ? "yuck" : colour;
      ctx.fillStyle = col(c);
      ctx.beginPath(); ctx.moveTo(-wAt(lvl), lvl); ctx.lineTo(-wAt(inBot), inBot); ctx.lineTo(wAt(inBot), inBot); ctx.lineTo(wAt(lvl), lvl); ctx.closePath(); ctx.fill();
      ctx.fillStyle = dk(c); ctx.globalAlpha = .35;   // the far side of the drink a touch deeper
      ctx.beginPath(); ctx.moveTo(wAt(lvl) - 4, lvl); ctx.lineTo(wAt(inBot) - 3, inBot); ctx.lineTo(wAt(inBot), inBot); ctx.lineTo(wAt(lvl), lvl); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = lt(c); ctx.beginPath(); ctx.ellipse(0, lvl, wAt(lvl), 1.7, 0, 0, Math.PI * 2); ctx.fill();
      if (yucky) {   // lumps floating in it and a stink swirl over the top
        ctx.fillStyle = "#64553f"; ctx.strokeStyle = O; ctx.lineWidth = 1;
        for (const [lx, ly, r] of [[-4, 0.25, 2.6], [4, .5, 2], [-1, .75, 1.6]]) {
          const yy = lvl + (inBot - lvl) * ly; if (yy > inBot - 1) continue;
          ctx.beginPath(); ctx.arc(lx, yy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.strokeStyle = O; ctx.lineWidth = 1.6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(2, top - 2); ctx.bezierCurveTo(-2, top - 5, 5, top - 8, 1, top - 11); ctx.bezierCurveTo(-3, top - 14, 4, top - 16, 1, top - 19); ctx.stroke();
      } else if (fill >= 1) {   // served: a straw and a slice of fruit on the rim
        ctx.lineCap = "round";
        ctx.strokeStyle = O; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(3, top + 8); ctx.lineTo(9, top - 11); ctx.stroke();
        ctx.strokeStyle = "#fff3dc"; ctx.lineWidth = 2.2; ctx.stroke();
        const c2 = colour || "orange";
        ctx.save(); ctx.translate(-hwTop + 3, top + 1);
        ctx.fillStyle = "#5fae4e"; ctx.strokeStyle = O; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 0, 6.2, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff3d0"; ctx.beginPath(); ctx.arc(0, 0, 4.8, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lt(c2); ctx.beginPath(); ctx.arc(0, 0, 4, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#fff3d0"; ctx.lineWidth = .9; ctx.beginPath();
        for (const a of [-2.4, -1.57, -.75]) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 4, Math.sin(a) * 4); } ctx.stroke();
        ctx.restore();
      }
      if (fill > 0 && fill < 1 && !yucky) {   // a thin pour coming in over the rim
        ctx.strokeStyle = col(colour); ctx.lineWidth = 2.6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-hwTop + 3, top - 5); ctx.quadraticCurveTo(-3, top + 2, -2, lvl); ctx.stroke();
      }
    }
    // thick glass base and the outline on top
    ctx.fillStyle = GLASS_D; ctx.beginPath(); ctx.moveTo(-hwBot - .3, bot - 4.5); ctx.lineTo(-hwBot, bot); ctx.lineTo(hwBot, bot); ctx.lineTo(hwBot + .3, bot - 4.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.stroke(glassP);
    ctx.beginPath(); ctx.ellipse(0, top, hwTop, 2, 0, 0, Math.PI * 2); ctx.lineWidth = 1.5; ctx.stroke();
    if (marksOn() && colour && !yucky) markCanvas(ctx, colour, 0, (inTop + inBot) / 2 + 2, MIXOF[colour] && MIXOF[colour].length > 1 ? 3.2 : 4);
    ctx.restore();
  }

  /* ---------------- customers: bandana gophers, standing tall at the counter ---------------- */
  const FUR = [   // natural warm browns: body, darker back, tan belly
    { b: "#b57c4b", d: "#93603a", bel: "#efd3a6" },
    { b: "#c99a62", d: "#a87945", bel: "#f4e0bb" },
    { b: "#a06640", d: "#804d2e", bel: "#e8c49a" },
    { b: "#8c6243", d: "#6e4a31", bel: "#dfbd94" },
  ];
  // drawn in a 60 x 60 box facing left, feet on y = 58. mood: wait | worried | happy | grumpy. blink: eyes shut.
  function gopherSVG(who, mood, order, blink) {
    const F = FUR[who % FUR.length], B = col(order || "tube"), BD = order ? dk(order) : SHELL_D;
    const ol = `stroke="${O}" stroke-width="2" stroke-linejoin="round"`;
    let s = `<ellipse cx="31" cy="58" rx="16" ry="2.6" fill="rgba(90,59,46,.22)"/>`;
    // tail peeking out behind
    s += `<path d="M44 50q9 0 9-7" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M44 50q9 0 9-7" fill="none" stroke="${F.d}" stroke-width="2.6" stroke-linecap="round"/>`;
    // feet
    s += `<ellipse cx="23" cy="55.5" rx="6.4" ry="3.4" fill="${F.d}" ${ol}/><ellipse cx="38" cy="55.5" rx="6.4" ry="3.4" fill="${F.d}" ${ol}/>`;
    // the body: one plump upright bean, head and body together, a darker back on the right
    const BODY = "M31 6C18 6 12 16 12 27C12 34 11 42 13 49C15 55 22 56 31 56C40 56 47 55 49 49C51 42 50 34 50 27C50 16 44 6 31 6Z";
    s += `<path d="${BODY}" fill="${F.b}"/>`;
    s += `<path d="M44 11C49 16 50 22 50 27C50 34 51 42 49 49C47.5 53 44 55 40 55.6C44 46 45 30 44 11Z" fill="${F.d}"/>`;
    s += `<path d="M31 30C22 30 18 37 18 44C18 51 23 55 31 55C39 55 43 51 43 44C43 37 40 30 31 30Z" fill="${F.bel}"/>`;
    s += `<path d="${BODY}" fill="none" ${ol}/>`;
    // little round ears, low on the head
    s += `<ellipse cx="15.5" cy="14" rx="4" ry="3.6" fill="${F.b}" ${ol}/><ellipse cx="15.8" cy="14.3" rx="2" ry="1.8" fill="#e7a59a"/>`;
    s += `<ellipse cx="46" cy="14" rx="4" ry="3.6" fill="${F.d}" ${ol}/><ellipse cx="45.8" cy="14.3" rx="2" ry="1.8" fill="#d9958a"/>`;
    // chubby cheek pouches + muzzle (a bit to the left: they face the board)
    const puff = mood === "happy" ? 1.15 : 1;
    s += `<ellipse cx="${f(21 - puff)}" cy="24" rx="${f(8 * puff)}" ry="${f(6.4 * puff)}" fill="${F.bel}" ${ol}/>`;
    s += `<ellipse cx="${f(37 + puff)}" cy="24" rx="${f(8 * puff)}" ry="${f(6.4 * puff)}" fill="${F.bel}" ${ol}/>`;
    s += `<ellipse cx="29" cy="22.5" rx="7" ry="5.4" fill="${F.bel}"/>`;
    // blush
    s += `<ellipse cx="17" cy="25" rx="3.4" ry="2" fill="#f2a0a0" opacity="${mood === "grumpy" ? .95 : .75}"/><ellipse cx="41" cy="25" rx="3.4" ry="2" fill="#f2a0a0" opacity="${mood === "grumpy" ? .95 : .75}"/>`;
    // nose + whiskers
    s += `<ellipse cx="29" cy="19.6" rx="3" ry="2.2" fill="#7a4238" stroke="${O}" stroke-width="1.2"/>`;
    s += `<path d="M14 21.5l-5-1M14 24l-5 .8M44 21.5l5-1M44 24l5 .8" stroke="${O}" stroke-width="1" stroke-linecap="round" opacity=".7"/>`;
    // eyes: small, soft dark ovals, set close (friendly, not staring)
    const ey = 14.2, exL = 23, exR = 35;
    const shut = blink || mood === "happy";
    if (shut) {
      const arc = mood === "happy" ? (x) => `M${x - 3} ${ey + 1}Q${x} ${ey - 3} ${x + 3} ${ey + 1}` : (x) => `M${x - 2.8} ${ey}Q${x} ${ey + 2.2} ${x + 2.8} ${ey}`;
      s += `<path d="${arc(exL)} ${arc(exR)}" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>`;
    } else {
      s += `<ellipse cx="${exL}" cy="${ey}" rx="2.3" ry="2.9" fill="#3e2a22"/><ellipse cx="${exR}" cy="${ey}" rx="2.3" ry="2.9" fill="#3e2a22"/>`;
      s += `<circle cx="${exL - .7}" cy="${ey - 1.1}" r=".85" fill="#fff6e6"/><circle cx="${exR - .7}" cy="${ey - 1.1}" r=".85" fill="#fff6e6"/>`;
      if (mood === "grumpy") s += `<path d="M${exL - 3.4} ${ey - 1.2}H${exL + 3.2}M${exR - 3.2} ${ey - 1.2}H${exR + 3.4}" stroke="${F.b}" stroke-width="3"/><path d="M${exL - 3} ${ey - .4}H${exL + 3}M${exR - 3} ${ey - .4}H${exR + 3}" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/>`;
    }
    // brows
    if (mood === "worried") s += `<path d="M${exL - 3.5} ${ey - 4.4}L${exL + 2.5} ${ey - 6.2}M${exR + 3.5} ${ey - 4.4}L${exR - 2.5} ${ey - 6.2}" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>`;
    if (mood === "grumpy") s += `<path d="M${exL - 3.5} ${ey - 6}L${exL + 3} ${ey - 3.6}M${exR + 3.5} ${ey - 6}L${exR - 3} ${ey - 3.6}" stroke="${O}" stroke-width="1.7" stroke-linecap="round"/>`;
    // mouth + buck teeth
    const teeth = (y) => `<path d="M26.6 ${y}h4.8v3.8a1 1 0 0 1-1 1h-2.8a1 1 0 0 1-1-1z" fill="#fff6e6" stroke="${O}" stroke-width="1.1"/><path d="M29 ${y}v4.6" stroke="${O}" stroke-width=".9"/>`;
    if (mood === "happy") {   // the lip-smack: a wide happy mouth, tongue licking the corner
      s += `<path d="M23.5 24.2Q29 28 34.5 24.2" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>${teeth(25.4)}` +
        `<path d="M34.2 24.6q3.4.4 3 3.2q-2.8.6-3.6-2.4z" fill="#ee8f9a" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>`;
    } else if (mood === "worried") {
      s += `<path d="M24.5 25.6q2-1.6 4.5 0t4.5 0" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>${teeth(25.8)}`;
      s += `<path d="M48.6 8.6q3.2 4.2 0 5.6q-3.2-1.4 0-5.6z" fill="#8fd0f0" stroke="${O}" stroke-width="1.1"/>`;
    } else if (mood === "grumpy") {
      s += `<path d="M24.5 26.4Q29 23.4 33.5 26.4" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>${teeth(25.2)}`;
    } else {
      s += `<path d="M25 24.4Q27 25.8 29 24.4Q31 25.8 33 24.4" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>${teeth(24.9)}`;
    }
    // the bandana: tied round the neck in the order colour, point hanging on the chest, knot at the side
    s += `<path d="M14.5 30.5Q31 37 47.5 30.5L47 34.4Q31 41 15 34.4Z" fill="${B}" ${ol}/>`;
    s += `<path d="M18.5 34.4Q31 39.4 43.5 34.4L31 50Z" fill="${B}" ${ol}/>`;
    s += `<path d="M34 37.6L31 50L39.8 36Z" fill="${BD}" opacity=".55"/>`;
    s += `<g fill="#fff3dc" opacity=".9"><circle cx="24.5" cy="37.8" r="1.1"/><circle cx="31" cy="43" r="1.1"/><circle cx="31" cy="38.6" r="1"/><circle cx="37.5" cy="37.8" r="1"/><circle cx="21" cy="33.4" r=".9"/><circle cx="41" cy="33.2" r=".9"/></g>`;
    s += `<path d="M47 31.6q5-2.6 6.4 1q-2.6 2.8-6.4.6z" fill="${B}" ${ol}/><path d="M47.4 33.6q3.4 3.2 2.2 6.4q-3.4-1.2-3.6-5.2z" fill="${B}" ${ol}/><circle cx="47" cy="32.8" r="2.2" fill="${BD}" stroke="${O}" stroke-width="1.4"/>`;
    if (order && marksOn()) s += markSVG(order, 31, 40.6, 3);
    // arms: reaching for the glass (wait, worried), paws up in delight (happy), folded (grumpy)
    const arm = (d, fill) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="4" stroke-linecap="round"/>`;
    if (mood === "happy") s += arm("M16 40Q9 38 8 31", F.b) + arm("M46 40Q52 38 53 31", F.d);
    else if (mood === "grumpy") s += arm("M16 47Q24 50.5 35 47.5", F.b) + arm("M46 47Q38 51 28 48.4", F.d);
    else if (mood === "worried") s += arm("M16 41Q11 45 5 43", F.b) + arm("M46 41Q50 46 48 50", F.d);
    else s += arm("M16 40Q9 39 3 35", F.b) + arm("M46 41Q50 46 48 50", F.d);
    if (mood === "grumpy") s += `<path d="M9 7q-3-3 0-5q3-2 5 1q3-2 5 1q0 3-3 3z" fill="#f0e6d6" stroke="${O}" stroke-width="1.2" stroke-linejoin="round" opacity=".95"/>`;
    return s;
  }
  function customer(ctx, x, y, s, who, mood, t, order) {
    mood = ({ wait: "wait", waiting: "wait", worried: "worried", worry: "worried", happy: "happy", grumpy: "grumpy" })[mood] || "wait";
    if (!order) {   // borrow the order of the empty glass on this row
      const cyc = y + s / 2;
      for (let i = ORDERS.length - 1; i >= 0; i--) { const o = ORDERS[i]; if (cyc > o.y - 10 && cyc < o.y + o.h + 10) { order = o.c; break; } }
    }
    t = t || 0;
    const blink = mood !== "happy" && mood !== "grumpy" && (t + who * 1.3 + 2) % 4.2 < .13;
    const e = image(`gopher|${who % FUR.length}|${mood}|${order}|${blink}|${marksOn()}`, 60, 60, () => gopherSVG(who, mood, order, blink));
    let bob = 0, sq = 1;
    if (mood === "happy") { bob = -Math.abs(Math.sin(t * 7)) * s * .06; sq = 1 + Math.sin(t * 14) * .015; }
    else if (mood === "worried") bob = Math.sin(t * 11) * s * .012;
    else if (mood === "wait") bob = Math.sin(t * 2.4 + who) * s * .014;
    ctx.save();
    ctx.translate(x + s / 2, y + s); ctx.scale(1 / sq, sq); ctx.translate(-s / 2, -s + bob);
    blit(ctx, e, 0, 0, s, s);
    ctx.restore();
  }

  /* ---------------- patience bar ---------------- */
  function patience(ctx, x, y, w, h, frac) {
    frac = Math.max(0, Math.min(1, frac));
    ctx.save();
    ctx.fillStyle = "#fff3dc"; ctx.strokeStyle = O; ctx.lineWidth = 1.6; rr(ctx, x, y, w, h, h / 2); ctx.fill(); ctx.stroke();
    const p = 2, iw = (w - 2 * p) * frac;
    if (iw > .5) { ctx.fillStyle = frac < .25 ? "#e8554e" : frac < .55 ? "#f2b233" : "#5fba4f"; rr(ctx, x + p, y + p, Math.max(h - 2 * p, iw), h - 2 * p, (h - 2 * p) / 2); ctx.fill(); }
    ctx.restore();
  }

  function ornamentSVG(size) {
    size = size || 28;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-15 -19 30 34">${strawberry(1)}</svg>`;
  }

  function ready() {
    const list = ["red", "yellow", "blue"].map((c) => image(`tap|${c}|${marksOn()}`, 70, 64, () => tapSVG(c)));
    list.push(image("sludge", 40, 40, sludgeSVG));
    return Promise.all(list.map((e) => e.ok ? 1 : new Promise((r) => { e.img.addEventListener("load", r); e.img.addEventListener("error", r); })));
  }

  window.JJArt = {
    hex, dark, backdrop, board, tile, sludge, tap, glass, customer, patience,
    marks: marksOn, ornamentSVG, ready, gopherSVG,
  };
})();
