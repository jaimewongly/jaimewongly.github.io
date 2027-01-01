/* Juice Junction art, glow-up (2026-12-31): a summer roadside fruit stand.
 * Follows ART-API.md: one global JJArt, canvas 2D, x/y = top-left in CSS px, every function save()/restore()s.
 * House style: flat fills, one brown outline #7a4e32, flat light and shade tones, no gradients, no gleam streaks,
 * no emojis, no stripe backgrounds (the cherry-and-cream awning is the stall's own canopy).
 *
 * What changed from the first pass:
 *  - Tubes: every tile is CLIPPED to its own square and its tube ends run flush to the edge, so neighbouring tubes
 *    meet edge to edge. Nothing from one tile draws over the next one, so the draw order no longer matters and the
 *    little bow / pinch shapes between tiles are gone. Inside a tile the outline goes down first for all arms, then
 *    the casing, then the juice, so a tee is one clean T. No collars or caps.
 *  - JJArt.opts.casing: false (default) = a tube with juice in it is juice right out to its thin brown edge;
 *    true = the juice runs in a channel inside the beige casing.
 *  - Gophers are built on the house mascot body (Mabel's body, the shared kit in js/mascots.js) so they are house
 *    size, with one outline round the whole silhouette, so the arms join the body smoothly. House tall-oval eyes with
 *    cream rings and brows. JJArt.opts.gopher: "A" honey (darker brows), "A2" honey (light brows), "C" cocoa and cream,
 *    "mix" = honey and cocoa taking turns by `who`.
 *  - Patience bar: green, then amber, then red when nearly empty.
 *
 * Extras beyond ART-API.md (all optional):
 *  - customer(ctx, x, y, s, who, mood, t, order): `order` = the colour name they want; their BANDANA is that colour.
 *    If the game leaves it out, the customer borrows the order colour of the last glass drawn on its row.
 *  - JJArt.marks(): true when the arcade-wide colour-blind marks are on (localStorage cozy.colour-marks = "on").
 *  - JJArt.ornamentSVG(size): the title-card ornament (a strawberry), an SVG document string for the HTML title.
 *  - JJArt.gopherSVG(who, mood, order, blink, style): one gopher as SVG markup in a 200 x 200 box (viewBox -8 32 216 216). */
(function () {
  "use strict";
  const O = "#7a4e32";
  const hex = {
    red: "#ee4a3c", yellow: "#ffc62a", blue: "#3483e8", orange: "#ff8e2b", green: "#3db65a", purple: "#9a55d6",
    brown: "#94603a", tube: "#f7ecd6", yuck: "#8d7d63",
  };
  const dark = {
    red: "#c2312a", yellow: "#e39d00", blue: "#215db8", orange: "#d9680f", green: "#268a3e", purple: "#7136aa",
    brown: "#6f4426", yuck: "#66584a",
  };
  const light = {
    red: "#ff8276", yellow: "#ffe27a", blue: "#7db0f6", orange: "#ffb766", green: "#8fd88c", purple: "#c592ea",
    brown: "#b58257", yuck: "#a9997e",
  };
  const OPTS = { casing: false, gopher: "mix", honey: "A" };   // honey: "A" darker brows (Jaime's pick 12-31), "A2" light brows
  const SHELL = "#f7ecd6", SHELL_D = "#e8d6b2", CHANNEL = "#eadbbb", GLASS = "#e6f3f4", GLASS_D = "#cde3e8";
  const MIXOF = { red: ["red"], yellow: ["yellow"], blue: ["blue"], orange: ["red", "yellow"], green: ["yellow", "blue"], purple: ["red", "blue"] };
  const LEAF = "#6cb85a", LEAF_D = "#4f9a44";
  const f = (n) => Math.round(n * 100) / 100;
  const col = (c) => hex[c] || c || hex.tube;
  const dk = (c) => dark[c] || "#5a3b2e";
  const lt = (c) => light[c] || col(c);
  const MIXC = new Map();
  function mixHex(a, b, t) {   // a flat in-between colour of two #rrggbb colours
    const k = a + b + t; let m = MIXC.get(k);
    if (!m) {
      const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
      m = "#" + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, "0")).join("");
      MIXC.set(k, m);
    }
    return m;
  }

  function marksOn() { if (window.JJArt && window.JJArt.forceMarks != null) return window.JJArt.forceMarks; try { return localStorage.getItem("cozy.colour-marks") === "on"; } catch (e) { return false; } }

  /* ---------------- image cache for the static SVG pieces ---------------- */
  const CACHE = new Map();
  function dpr() { return Math.min(3, Math.max(1, window.devicePixelRatio || 1)); }
  // vb = "x y w h" of the drawing; ow, oh = the CSS px size it will be drawn at (the bitmap is made at that size x dpr)
  function image(key, vb, ow, oh, body) {
    const r = dpr(), k = key + "|" + r + "|" + Math.ceil(ow) + "x" + Math.ceil(oh);
    let e = CACHE.get(k);
    if (!e) {
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${f(ow * r)}" height="${f(oh * r)}" viewBox="${vb}">${body()}</svg>`);
      e = { img, ok: false };
      img.onload = () => { e.ok = true; };
      CACHE.set(k, e);
      if (CACHE.size > 500) CACHE.delete(CACHE.keys().next().value);
    }
    return e;
  }
  function blit(ctx, e, x, y, w, h) { if (e.ok) ctx.drawImage(e.img, x, y, w, h); }

  /* ---------------- colour-blind marks ---------------- */
  function markShape(kind, x, y, r, fill, line) {
    const st = `fill="${fill}" stroke="${line}" stroke-width="${f(r * .32)}" stroke-linejoin="round"`;
    if (kind === "red") return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .82)}" ${st}/>`;
    if (kind === "yellow") return `<path d="M${f(x)} ${f(y - r)}L${f(x + r)} ${f(y + r * .78)}H${f(x - r)}Z" ${st}/>`;
    return `<rect x="${f(x - r * .78)}" y="${f(y - r * .78)}" width="${f(r * 1.56)}" height="${f(r * 1.56)}" rx="${f(r * .2)}" ${st}/>`;
  }
  function markSVG(c, x, y, r) {
    const m = MIXOF[c];
    if (!m) return "";
    if (m.length === 1) return markShape(m[0], x, y, r, "#fff6e6", O);
    return markShape(m[0], x - r * 1.05, y, r * .8, "#fff6e6", O) + markShape(m[1], x + r * 1.05, y, r * .8, "#fff6e6", O);
  }
  function markCanvas(ctx, c, x, y, r) {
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

  /* ---------------- fruit (light side, shade side, one small pale highlight) ---------------- */
  function strawberry(sc) {   // centred, about 24 x 30 before scale
    const body = "M0 13C-8 10-12.5 2.5-12.5-3.5C-12.5-9.5-7-11.5 0-10C7-11.5 12.5-9.5 12.5-3.5C12.5 2.5 8 10 0 13Z";
    return `<g transform="scale(${sc})"><path d="${body}" fill="${hex.red}"/>` +
      `<path d="M12.5-3.5C12.5 2.5 8 10 0 13C5 8.6 8.2 3 8.6-3.8C9-7.6 8-9.6 6.6-10.7C10.4-10.6 12.5-8.2 12.5-3.5Z" fill="${dark.red}"/>` +
      `<path d="${body}" fill="none" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<g fill="#ffe3a6">${[[-6.5, -3], [0, -4.5], [5.5, -3.2], [-3.2, 1.6], [3, 1.8], [-7, 2.8], [0, 6.4], [-2.6, -7]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".85" ry="1.25"/>`).join("")}</g>` +
      `<path d="M-8.6-5.4Q-8.4-8 -6-8.6" fill="none" stroke="#ffb3a8" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M-9.5-9.8L-3.6-8.8L0-13.4L3.6-8.8L9.5-9.8L5.4-6.2L0-7.4L-5.4-6.2Z" fill="${LEAF}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M0-12.8Q.2-16.4 2.8-17.6" fill="none" stroke="${O}" stroke-width="2.8" stroke-linecap="round"/><path d="M0-12.8Q.2-16.4 2.8-17.6" fill="none" stroke="#9ab94e" stroke-width="1.1" stroke-linecap="round"/></g>`;
  }
  function lemon(sc) {
    const body = "M-13 1C-13-6-7-10 0-10S13-6 13 1 7 10 0 10-13 8-13 1Z";
    return `<g transform="scale(${sc})"><path d="M-13 1L-16.2 0M13 1L16.2 0" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/><path d="M-13 1L-15.6 .2M13 1L15.6 .2" stroke="${hex.yellow}" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="${body}" fill="${hex.yellow}"/><path d="M13 1C13 6 7 10 0 10C6 7.2 9.6 3.6 10-2.6C10.6-5.4 10-7 8.8-8C11.4-6.4 13-3.6 13 1Z" fill="#f2a900"/>` +
      `<path d="${body}" fill="none" stroke="${O}" stroke-width="1.8"/>` +
      `<path d="M-8.6-3Q-7.8-6.2-4.6-7" fill="none" stroke="#fff0b0" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M1-10Q3-15.4 9.4-15.2Q7.4-10 1-10Z" fill="${LEAF}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<g fill="#eaa300"><circle cx="-3" cy="2" r=".8"/><circle cx="4" cy="4" r=".8"/><circle cx="1" cy="-3" r=".7"/></g></g>`;
  }
  function blueberries(sc) {
    const b = (x, y) => `<circle cx="${x}" cy="${y}" r="6.6" fill="${hex.blue}" stroke="${O}" stroke-width="1.7"/>` +
      `<path d="M${x + 1.2} ${y + 5.6}A5.7 5.7 0 0 0 ${x + 5.6} ${y + 1.2}A4.6 4.6 0 0 1 ${x + 1.2} ${y + 5.6}Z" fill="${dark.blue}"/>` +
      `<path d="M${x - 1.9} ${y - 2.8}l1.9 1.5 1.9-1.5" stroke="#173f86" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
      `<circle cx="${x - 3.4}" cy="${y + .4}" r=".9" fill="#a9ccfa"/>`;
    return `<g transform="scale(${sc})">${b(-6, 4)}${b(6, 4)}${b(0, -5.2)}<path d="M3-11.4q4.4-4.2 8.6-2q-3.2 4.2-8.6 2z" fill="${LEAF}" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/></g>`;
  }
  const FRUIT = { red: strawberry, yellow: lemon, blue: blueberries };
  function orangeFruit(sc) {
    return `<g transform="scale(${sc})"><circle r="11" fill="${hex.orange}"/><path d="M11 0A11 11 0 0 1 0 11A9 9 0 0 0 8.4-3.6A11 11 0 0 0 7-8.4A11 11 0 0 1 11 0Z" fill="${dark.orange}"/>` +
      `<circle r="11" fill="none" stroke="${O}" stroke-width="1.8"/>` +
      `<path d="M-7-2.6Q-6.2-6.4-2.8-7.4" fill="none" stroke="#ffd09a" stroke-width="1.4" stroke-linecap="round"/>` +
      `<g fill="#e56f12"><circle cx="2" cy="3" r=".8"/><circle cx="-3" cy="5" r=".7"/><circle cx="5" cy="-2" r=".7"/></g>` +
      `<path d="M0-11Q4-17 10-15.2Q7.4-10 0-11Z" fill="${LEAF}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/></g>`;
  }
  function watermelonSlice(sc) {
    return `<g transform="scale(${sc})"><path d="M-14-4A14 14 0 0 0 14-4Z" fill="#4f9f45" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M-12-4A12 12 0 0 0 12-4Z" fill="#f3f0cc"/><path d="M-10.4-4A10.4 10.4 0 0 0 10.4-4Z" fill="#f2575a"/>` +
      `<path d="M10.4-4A10.4 10.4 0 0 1 2.6 6.1A9 9 0 0 0 8.6-4Z" fill="#d8413f"/>` +
      `<g fill="#4a2f22"><ellipse cx="-4" cy="0" rx=".9" ry="1.4"/><ellipse cx="2" cy="1.8" rx=".9" ry="1.4"/><ellipse cx="5.4" cy="-1.6" rx=".9" ry="1.4"/><ellipse cx="-1" cy="-2" rx=".8" ry="1.2"/></g></g>`;
  }

  /* ---------------- the sun (Noon & Moon's shapes, house yellow, no face: it is scenery) ---------------- */
  function sunSVG(cx, cy, sc) {
    let rays = "";
    const n = 8, R = 19;
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / n + Math.PI / 8, w = 0.34, t = 0.07;
      const P = (ang, r) => f(20 + r * Math.cos(ang)) + " " + f(20 + r * Math.sin(ang));
      rays += `M${P(a - w, 10)} L${P(a - t, R - 1.6)} Q${P(a, R + 0.6)} ${P(a + t, R - 1.6)} L${P(a + w, 10)}Z`;
    }
    return `<g transform="translate(${f(cx - 20 * sc)} ${f(cy - 20 * sc)}) scale(${sc})">` +
      `<g stroke="${O}" stroke-width="${f(2.2 / sc * 1.3)}" stroke-linejoin="round"><path d="${rays}" fill="#ffa94d"/><circle cx="20" cy="20" r="12" fill="#ffd45e"/></g>` +
      `<path d="M28.6 20A8.6 8.6 0 0 1 20 28.6A10.6 10.6 0 0 0 28.6 20Z" fill="#f7bf3c"/></g>`;
  }

  /* ---------------- backdrop ---------------- */
  let GRID = null;   // the grid rect, learned from board(); lets the backdrop build the stall around it
  function crate(x, y, w, h, fruit) {   // a slatted crate with fruit heaped over the rim
    let s = "";
    // a full, rounded heap: three rows stacked into a dome (fruit may be one drawing or a list to mix)
    const fr = Array.isArray(fruit) ? fruit : [fruit], per = Math.max(3, Math.round(w / 13));
    let n = 0;
    const row = (k, yy, inset) => { for (let i = 0; i < k; i++) s += `<g transform="translate(${f(x + inset + i * (w - 2 * inset) / Math.max(1, k - 1))} ${f(yy)})">${fr[n++ % fr.length](.5)}</g>`; };
    row(Math.max(1, per - 3), y - 14, w * .32); row(per - 1, y - 8, w * .2); row(per, y - 2, 8);
    s += `<ellipse cx="${f(x + w / 2)}" cy="${y + h + 1}" rx="${f(w / 2 + 4)}" ry="3" fill="#5a3b2e" opacity=".14"/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="#dcae74"/>` +
      `<rect x="${x + w - 9}" y="${y}" width="9" height="${h}" fill="#c4915a"/>` +
      `<path d="M${x} ${f(y + h / 2)}H${x + w}" stroke="${O}" stroke-width="1.4" opacity=".55"/>` +
      `<path d="M${x + 7} ${y + 2}V${y + h - 2}M${x + w - 7} ${y + 2}V${y + h - 2}" stroke="#b07c46" stroke-width="2.4"/>` +
      `<g fill="${O}" opacity=".7"><circle cx="${x + 7}" cy="${y + 5}" r="1"/><circle cx="${x + w - 7}" cy="${y + 5}" r="1"/><circle cx="${x + 7}" cy="${y + h - 5}" r="1"/><circle cx="${x + w - 7}" cy="${y + h - 5}" r="1"/></g>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="none" stroke="${O}" stroke-width="2"/>`;
    return s;
  }
  function cloud(x, y, sc) {
    return `<path transform="translate(${x} ${y}) scale(${sc})" d="M-30 8C-38 8-38-2-30-3C-30-12-18-14-14-8C-10-18 6-18 9-8C14-13 26-10 24-1C32-1 32 8 24 8Z" fill="#fbf8ef" stroke="#a9cfe0" stroke-width="1.6"/>`;
  }
  function bush(x, y, w, h, fruitCol, seed) {   // a far fruit bush: a lumpy, irregular top sitting on the ground (no trunk)
    const n = 4 + (seed % 2);
    let d = `M${f(x)} ${f(y)}`;
    for (let i = 0; i < n; i++) {
      const x0 = x + w * i / n, x1 = x + w * (i + 1) / n, top = y - h * (.62 + .38 * Math.abs(Math.sin(seed * 1.7 + i * 2.1)));
      d += ` C${f(x0 - w * .03)} ${f(top)} ${f(x1 + w * .03)} ${f(top)} ${f(x1)} ${f(i === n - 1 ? y : y - h * .45)}`;
    }
    d += "Z";
    let s = `<path d="${d}" fill="#8cc47c" stroke="#6f9f66" stroke-width="1.1" stroke-linejoin="round"/>`;
    s += `<path d="M${f(x + w * .62)} ${f(y - h * .2)}Q${f(x + w * .8)} ${f(y - h * .55)} ${f(x + w * .96)} ${f(y - h * .25)}L${f(x + w)} ${f(y)}H${f(x + w * .55)}Z" fill="#79b36c"/>`;
    for (let i = 0; i < 4; i++) s += `<circle cx="${f(x + w * (.18 + i * .2))}" cy="${f(y - h * (.3 + .25 * ((i + seed) % 2)))}" r="1.8" fill="${fruitCol}"/>`;
    return s;
  }
  function backdropSVG(w, h, g) {
    const gx = g ? g.x : w * .26, gw = g ? g.w : w * .48, gy = g ? g.y : 52, gh = g ? g.h : 280;
    const groundY = Math.round(gy + gh * .36);
    const roadY = Math.round(gy + gh + 14);
    let s = `<rect width="${w}" height="${h}" fill="#a9dcf2"/><rect y="${f(groundY - 60)}" width="${w}" height="60" fill="#c3e8f5"/>`;
    const sx = Math.max(8, gx - 120), ex = Math.min(w - 8, gx + gw + 150);
    // the sun: low in the left sky, between the title and the stall post
    {   // the sun: upper right over open sky, only where there is sky beyond the gophers (never over a chip or a friend)
      const tile = gw / (OPTS.cols || 8), free = w - (gx + gw + tile * 2.6);
      if (g && free >= 64) s += sunSVG(w - free / 2, 84, 0.95);
    }
    s += cloud(w * .12, groundY - 26, .62) + cloud(w * .9, groundY - 66, .72) + cloud(w * .955, gy + 18, .5);
    // far hills, then a soft orchard line
    let far = `M0 ${groundY - 18}`;
    for (let x = 0; x <= w + 120; x += 120) far += ` Q${x + 60} ${groundY - 44 - ((x / 120) % 2) * 12} ${x + 120} ${groundY - 18}`;
    s += `<path d="${far} V${groundY + 10} H0Z" fill="#c2e2aa"/>`;
    const fc = ["#ff9d57", "#f26a5e", "#ffcf4a"];
    for (let i = 0; i < 16; i++) { const x = -10 + i * 56 + (i % 3) * 8; s += bush(x, groundY + 2, 44 + (i % 3) * 8, 17 + (i % 2) * 5, fc[i % 3], i + 1); }
    // the grass field and a scalloped hedge line in front of the orchard
    s += `<rect y="${groundY}" width="${w}" height="${h - groundY}" fill="#9fd071"/>`;
    let hedge = `M0 ${groundY + 4}`;
    for (let x = 0; x < w + 20; x += 20) hedge += ` Q${x + 10} ${groundY - 6} ${x + 20} ${groundY + 4}`;
    s += `<path d="${hedge} V${groundY + 12} H0Z" fill="#8bc262"/>`;
    // mown patches and tufts: big flat shapes, no fine texture
    for (let i = 0; i < 7; i++) {
      const x = (i * 131.7 + 40) % w, y = groundY + 28 + ((i * 47) % Math.max(20, roadY - groundY - 60));
      s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="34" ry="7" fill="#aad87c"/>`;
    }
    for (let i = 0; i < 22; i++) {
      const x = (i * 97.3 + 11) % w, y = groundY + 20 + ((i * 53) % Math.max(20, roadY - groundY - 30));
      s += `<path d="M${f(x - 4)} ${f(y)}Q${f(x - 3)} ${f(y - 6)} ${f(x - 6)} ${f(y - 9)}Q${f(x)} ${f(y - 5)} ${f(x)} ${f(y - 11)}Q${f(x + 2)} ${f(y - 5)} ${f(x + 6)} ${f(y - 8)}Q${f(x + 3)} ${f(y - 4)} ${f(x + 4)} ${f(y)}Z" fill="#7fb858"/>`;
      if (i % 3 === 0) {   // little clover flowers
        const fx = x + 9, fy = y - 3, pc = i % 2 ? "#fff6d8" : "#f9b8c4";
        s += `<g>${[0, 1, 2, 3, 4].map((k) => `<circle cx="${f(fx + Math.cos(k * 1.2566) * 2.4)}" cy="${f(fy + Math.sin(k * 1.2566) * 2.4)}" r="1.9" fill="${pc}"/>`).join("")}<circle cx="${f(fx)}" cy="${f(fy)}" r="1.4" fill="#ffcf4a"/></g>`;
      }
    }
    // the dusty road along the bottom, with a grassy lip
    s += `<path d="M0 ${roadY} H${w} V${h} H0Z" fill="#edd5a5"/><path d="M0 ${roadY + 1} H${w}" stroke="#d2b07a" stroke-width="2.4"/>`;
    for (let i = 0; i < 30; i++) s += `<ellipse cx="${f((i * 61.7) % w)}" cy="${f(roadY + 9 + (i * 17) % Math.max(8, h - roadY - 14))}" rx="${2 + (i % 3) * .6}" ry="1.3" fill="#d9bb86"/>`;
    let lip = `M0 ${roadY + 1}`;
    for (let x = 0; x < w + 14; x += 14) lip += ` Q${x + 7} ${roadY + 6} ${x + 14} ${roadY + 1}`;
    s += `<path d="${lip} V${roadY - 2} H0Z" fill="#8bc262"/>`;
    // the stall. Posts: round timber with a shade side
    const post = (px) => `<rect x="${px}" y="20" width="13" height="${roadY - 16}" fill="#d09a62"/><rect x="${px + 8.5}" y="20" width="4.5" height="${roadY - 16}" fill="#b07c46"/>` +
      `<rect x="${px}" y="20" width="13" height="${roadY - 16}" fill="none" stroke="${O}" stroke-width="2"/>` +
      `<ellipse cx="${px + 6.5}" cy="${roadY + 4}" rx="11" ry="2.6" fill="#5a3b2e" opacity=".14"/>`;
    s += post(sx) + post(ex - 13);
    // the counter: painted mint panels under a wooden top rail (wood is the trim, not the whole stand)
    const cy = Math.round(gy + gh * .62);
    const cx0 = sx + 13, cx1 = ex - 13;
    s += `<rect x="${cx0}" y="${cy}" width="${cx1 - cx0}" height="${roadY - cy + 1}" fill="#a3c48a"/>`;
    const pw = 46;
    for (let x = cx0 + 6; x + pw <= cx1 - 4; x += pw + 6) {
      s += `<rect x="${x}" y="${cy + 12}" width="${pw}" height="${roadY - cy - 20}" rx="3" fill="#aecd95"/>` +
        `<path d="M${x + pw} ${cy + 13}V${roadY - 8}H${x + 1}" fill="none" stroke="#86c3a8" stroke-width="2.4"/>`;
    }
    s += `<rect x="${cx0}" y="${roadY - 7}" width="${cx1 - cx0}" height="8" fill="#93ccb2"/>`;
    s += `<rect x="${cx0}" y="${cy}" width="${cx1 - cx0}" height="${roadY - cy + 1}" fill="none" stroke="${O}" stroke-width="2"/>`;
    s += `<rect x="${sx + 5}" y="${cy - 7}" width="${ex - sx - 10}" height="10" rx="3" fill="#dcaa6e" stroke="${O}" stroke-width="2"/>` +
      `<path d="M${sx + 8} ${cy}H${ex - 8}" stroke="#b9854c" stroke-width="2.4"/>`;
    // the canopy: cherry and cream, scalloped, with a shade band under the valance
    const SW = 30, band = 11;
    let canopy = "";
    for (let x = -SW / 2, i = 0; x < w; x += SW, i++) {
      const c = i % 2 ? "#fbf0da" : "#e2544c";
      canopy += `<path d="M${x} 0H${x + SW}V${band}A${SW / 2} ${SW / 2 * .62} 0 0 1 ${x} ${band}Z" fill="${c}"/>`;
    }
    let edge = `M${-SW / 2} ${band}`;
    for (let x = -SW / 2; x < w; x += SW) edge += ` A${SW / 2} ${SW / 2 * .62} 0 0 0 ${x + SW} ${band}`;
    s += `<g><rect y="${band - 2}" width="${w}" height="14" fill="#5a3b2e" opacity=".12"/>${canopy}` +
      `<path d="M0 ${band - 9}H${w}" stroke="${O}" stroke-width="1.4" opacity=".35"/>` +
      `<path d="${edge}" fill="none" stroke="${O}" stroke-width="2"/></g>`;
    // crates of fruit on the verge, outside the play area
    if (sx > 60) s += crate(8, roadY - 30, 56, 26, [strawberry, lemon]);
    if (w - ex > 60) s += crate(w - 66, roadY - 30, 56, 26, [blueberries, strawberry, lemon]);
    return s;
  }
  function backdrop(ctx, w, h, t) {
    const g = GRID ? `${GRID.x},${GRID.y},${GRID.w},${GRID.h}` : "none";
    const e = image(`bd|${w}|${h}|${g}`, `0 0 ${w} ${h}`, w, h, () => backdropSVG(w, h, GRID));
    ctx.save(); ctx.fillStyle = "#a9dcf2"; if (!e.ok) ctx.fillRect(0, 0, w, h); blit(ctx, e, 0, 0, w, h); ctx.restore();
  }

  /* ---------------- board tray ---------------- */
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function board(ctx, x, y, w, h) {
    GRID = { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
    const p = 9;
    ctx.save();
    ctx.fillStyle = "rgba(90,59,46,.2)"; rr(ctx, x - p + 3, y - p + 5, w + 2 * p, h + 2 * p, 12); ctx.fill();
    // the honey-wood tray: a lighter top lip and a shade side on the bottom and right
    ctx.fillStyle = "#c48e56"; rr(ctx, x - p, y - p, w + 2 * p, h + 2 * p, 12); ctx.fill();
    ctx.fillStyle = "#dcaa6e"; rr(ctx, x - p, y - p, w + 2 * p - 4, h + 2 * p - 4, 11); ctx.fill();
    rr(ctx, x - p, y - p, w + 2 * p, h + 2 * p, 12); ctx.lineWidth = 3; ctx.strokeStyle = O; ctx.stroke();
    // mitred corner joins
    ctx.strokeStyle = "rgba(122,78,50,.45)"; ctx.lineWidth = 1.4; ctx.beginPath();
    for (const [ax, ay, bx, by] of [[x - p + 3, y - p + 3, x - 2, y - 2], [x + w + p - 3, y - p + 3, x + w + 2, y - 2], [x - p + 3, y + h + p - 3, x - 2, y + h + 2], [x + w + p - 3, y + h + p - 3, x + w + 2, y + h + 2]]) { ctx.moveTo(ax, ay); ctx.lineTo(bx, by); }
    ctx.stroke();
    // the play mat: calm sky teal so the beige tubes and the juice pop
    ctx.fillStyle = "#8fc9c4"; rr(ctx, x - 2, y - 2, w + 4, h + 4, 6); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = O; ctx.stroke();
    const cs = w / (OPTS.cols || 8);
    ctx.fillStyle = "#80bdb8";
    for (let gy = y; gy < y + h - 1; gy += cs) for (let gx = x; gx < x + w - 1; gx += cs) { rr(ctx, gx + 2, gy + 2, cs - 4, cs - 4, 5); ctx.fill(); }
    ctx.restore();
  }

  /* ---------------- tube tiles (live) ----------------
   * Drawn in a 40 x 40 space, clipped to the tile. Arms run 3 units past the edge (clipped away) so every open end
   * is a clean flush cut that meets the neighbour's tube exactly. */
  const TW = 21, TIN = 17.2, CH_W = 7, BAND = 7.4;   // outer width, inside of the brown edge, juice channel (casing look), the soft lighter band along the pipe
  const EDGE = [[20, 0], [40, 20], [20, 40], [0, 20]];
  const OUT = [[20, -3], [43, 20], [20, 43], [-3, 20]];
  const BASE = { straight: 1 | 4, elbow: 1 | 2, tee: 1 | 2 | 4, cross: 15 };
  const P2 = new Map();
  const path2 = (d) => { let p = P2.get(d); if (!p) { p = new Path2D(d); P2.set(d, p); } return p; };
  const dirs = (mask) => [0, 1, 2, 3].filter((k) => mask & (1 << k));
  const isElbow = (d) => d.length === 2 && (d[1] - d[0]) % 2 === 1;
  function elbowGeo(a, b) {
    const pa = EDGE[a], pb = EDGE[b];
    const cx = pa[0] === 20 ? pb[0] : pa[0], cy = pa[1] === 20 ? pb[1] : pa[1];
    const cr = (pa[0] - cx) * (pb[1] - cy) - (pa[1] - cy) * (pb[0] - cx);
    return { cx, cy, sw: cr > 0 ? 1 : 0 };
  }
  function wholeD(mask) {
    const d = dirs(mask);
    if (isElbow(d)) {
      const [a, b] = d, g = elbowGeo(a, b);
      return `M${OUT[a][0]} ${OUT[a][1]}L${EDGE[a][0]} ${EDGE[a][1]}A20 20 0 0 ${g.sw} ${EDGE[b][0]} ${EDGE[b][1]}L${OUT[b][0]} ${OUT[b][1]}`;
    }
    if (d.length === 2 && Math.abs(d[0] - d[1]) === 2) return `M${OUT[d[0]][0]} ${OUT[d[0]][1]}L${OUT[d[1]][0]} ${OUT[d[1]][1]}`;
    return d.map((k) => `M20 20L${OUT[k][0]} ${OUT[k][1]}`).join("");
  }
  // one arm as a path (edge to middle when inward, else middle to edge), with its drawable length
  function armD(k, mask, inward) {
    const d = dirs(mask);
    const E = EDGE[k], X = OUT[k];
    if (isElbow(d)) {
      const o = d[0] === k ? d[1] : d[0], g = elbowGeo(k, o), q = 14.1421;
      const mx = f(g.cx + (20 - g.cx) / 20 * q), my = f(g.cy + (20 - g.cy) / 20 * q);
      return { d: inward ? `M${X[0]} ${X[1]}L${E[0]} ${E[1]}A20 20 0 0 ${g.sw} ${mx} ${my}` : `M${mx} ${my}A20 20 0 0 ${1 - g.sw} ${E[0]} ${E[1]}L${X[0]} ${X[1]}`, L: 15.708 };
    }
    return { d: inward ? `M${X[0]} ${X[1]}L20 20` : `M20 20L${X[0]} ${X[1]}`, L: 20 };
  }
  function casing(ctx, mask) {
    const p = path2(wholeD(mask));
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = O; ctx.lineWidth = TIN + (TW - TIN) * 1.25; ctx.stroke(p);   // outline 1.25x (Picky)
    ctx.strokeStyle = SHELL_D; ctx.lineWidth = TIN; ctx.stroke(p);
    if (OPTS.casing) { ctx.strokeStyle = SHELL; ctx.lineWidth = TIN - 3; ctx.stroke(p); ctx.strokeStyle = CHANNEL; ctx.lineWidth = CH_W; ctx.stroke(p); }
    else { ctx.strokeStyle = SHELL; ctx.lineWidth = TIN - 4.4; ctx.stroke(p); ctx.strokeStyle = "#fffaf0"; ctx.lineWidth = BAND; ctx.stroke(p); }
  }
  function juice(ctx, mask, fills, rot) {
    const wide = !OPTS.casing;
    let out = null, any = null;
    const order = [];   // inward arms first, the arm leaving the tile last, so the middle shows the mixed colour
    for (let k = 0; k < 4; k++) {
      const fl = fills && fills[k];
      if (!fl || !(mask & (1 << k)) || !(fl.a > 0)) continue;
      if (fl.inward === false) order.push(k); else order.unshift(k);
    }
    // layer by layer across all the arms (rims, then juice, then the band), so arms of one pipe merge with no beads
    const arms = order.map((k) => {
      const fl = fills[k], a = Math.min(1, fl.a), inward = fl.inward !== false, arm = armD(k, mask, inward);
      any = fl; if (!inward) out = fl;
      if (!inward && dirs(mask).length > 2) {   // in a tee the mixed juice fills the junction: a square start just inside the other pipe
        const e = (TIN - 4.4) / 2, dx = Math.sign(EDGE[k][0] - 20), dy = Math.sign(EDGE[k][1] - 20);
        return { fl, c: fl.y ? "yuck" : fl.c, p: path2(`M${20 - dx * e} ${20 - dy * e}L20 20L${OUT[k][0]} ${OUT[k][1]}`), dash: a >= 1 ? [] : [e + a * arm.L, 999], mid: true, sq: true };
      }
      return { fl, c: fl.y ? "yuck" : fl.c, p: path2(arm.d), dash: a >= 1 ? [] : [inward ? 3 + a * arm.L : a * arm.L, 999], mid: !inward || a >= 1 };
    });
    ctx.lineCap = "round";
    const junction = dirs(mask).length > 2;   // in a tee, rims stop square at the middle so no rim arc shows inside the other pipe
    const pass = (w, colr, alpha, rim) => { for (const r of arms) { ctx.lineCap = r.sq || (rim && junction && r.mid) ? "butt" : "round"; ctx.setLineDash(r.dash); ctx.globalAlpha = alpha(r); ctx.strokeStyle = colr(r); ctx.lineWidth = w; ctx.stroke(r.p); } ctx.globalAlpha = 1; ctx.setLineDash([]); };
    if (wide) {   // rounded-pipe shading along its length: a darker rim, the juice, a soft lighter centre band
      pass(TIN, (r) => dk(r.c), () => 1, true);
      pass(TIN - 4.4, (r) => col(r.c), () => 1);
      pass(BAND, (r) => mixHex(col(r.c), lt(r.c), r.fl.y ? .35 : .6), () => 1);   // solid, so overlapping caps never show as dots
    } else pass(CH_W, (r) => col(r.c), () => 1);
    return out || any;
  }
  // a flush end gets a thin rim line right on the tile edge (half of it is clipped away), unless juice reaches that
  // edge: two empty neighbours show one neat 2 px joint, and juice flows across a join with no line at all
  // joined[k] (base direction, from the game): this end meets an open neighbour, so the pipe runs on with no line
  function rims(ctx, mask, fills, joined) {
    ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.lineCap = "butt"; ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      if (!(mask & (1 << k)) || (joined && joined[k])) continue;
      const fl = fills && fills[k];
      if (fl && fl.a > 0 && (fl.inward !== false || fl.a >= 1)) continue;
      const [ex, ey] = EDGE[k], h = TW / 2;
      if (k % 2 === 0) { ctx.moveTo(ex - h, ey); ctx.lineTo(ex + h, ey); } else { ctx.moveTo(ex, ey - h); ctx.lineTo(ex, ey + h); }
    }
    ctx.stroke();
  }
  function tile(ctx, x, y, s, kind, rot, fills, joined) {
    const mask = BASE[kind] || BASE.straight;
    ctx.save();
    ctx.translate(x + s / 2, y + s / 2); ctx.rotate((rot || 0) * Math.PI / 2); ctx.scale(s / 40, s / 40); ctx.translate(-20, -20);
    ctx.beginPath(); ctx.rect(0, 0, 40, 40); ctx.clip();
    {   // a cross is a plain 4-way junction now (playtest 2): drawn like a tee, one solid piece

      casing(ctx, mask);
      const hub = juice(ctx, mask, fills, rot);
      rims(ctx, mask, fills, joined);
      if ((kind === "tee" || kind === "cross") && hub && marksOn()) { ctx.save(); ctx.translate(20, 20); ctx.rotate(-(rot || 0) * Math.PI / 2); markCanvas(ctx, hub.c, 0, 0, MIXOF[hub.c] && MIXOF[hub.c].length > 1 ? 2.8 : 3.6); ctx.restore(); }
    }
    ctx.restore();
  }

  /* ---------------- sludge (on top of a tile) ---------------- */
  function sludgeSVG() {
    return `<g transform="translate(20 21)">` +
      `<ellipse cx="0" cy="9.6" rx="11" ry="2.4" fill="#5a3b2e" opacity=".18"/>` +
      `<path d="M-11 2C-13-5-7.6-10-2.8-9.2C0-12 6.6-11.4 8.6-7.6C13-5.6 13 1 10.4 4C11.2 8.4 4.8 10.6 0 9.2C-4.8 11.4-11.2 8.8-10.4 4.6C-12.6 3.8-12 2.6-11 2Z" fill="#8d8273"/>` +
      `<path d="M10.4 4C11.2 8.4 4.8 10.6 0 9.2C4.4 7.6 8 5.4 8.6.6Z" fill="#6f604b"/>` +
      `<path d="M-11 2C-13-5-7.6-10-2.8-9.2C0-12 6.6-11.4 8.6-7.6C13-5.6 13 1 10.4 4C11.2 8.4 4.8 10.6 0 9.2C-4.8 11.4-11.2 8.8-10.4 4.6C-12.6 3.8-12 2.6-11 2Z" fill="none" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `</g>`;
  }
  function sludge(ctx, x, y, s, t) {
    const e = image("sludge", "0 0 40 40", s, s, sludgeSVG);
    ctx.save();
    blit(ctx, e, x, y, s, s);
    const k = s / 40;   // a short, flat wavy "murky" mark across the blob (no rising smoke)
    ctx.translate(x + s / 2, y + s * .5); ctx.scale(k, k);
    ctx.strokeStyle = "#5a4a38"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-3, -2.4, 0, 0); ctx.quadraticCurveTo(3, 2.4, 6, 0); ctx.stroke();
    ctx.restore();
  }

  /* ---------------- taps: a fruit barrel on its bracket shelf ---------------- */
  function tapSVG(c) {
    const J = col(c), JD = dk(c), fr = FRUIT[c] || ((sc) => `<circle r="${10 * sc}" fill="${J}" stroke="${O}" stroke-width="1.8"/>`);
    // drawn in a 70 x 64 box, spout tip at (70, 32)
    let s = `<path d="M8 61L14 64H18L14 61ZM50 61L46 64H42L46 61Z" fill="#b07c46" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<rect x="2" y="55" width="58" height="6.4" rx="2" fill="#dcaa6e" stroke="${O}" stroke-width="1.8"/><path d="M4 59.6H58" stroke="#b9854c" stroke-width="1.6"/>`;
    s += `<g transform="translate(30 0)">`;
    const BAR = "M-18 15C-21.6 27-21.6 43-18 55H18C21.6 43 21.6 27 18 15Z";
    s += `<path d="${BAR}" fill="#d8a268"/>` +
      `<path d="M11 15C13.6 27 13.6 43 11 55H18C21.6 43 21.6 27 18 15Z" fill="#b98148"/>` +
      `<path d="M-6.4 15.6C-7.4 27-7.4 43-6.4 54.4M4.6 15.6C5.4 27 5.4 43 4.6 54.4" stroke="#b98148" stroke-width="1.4" fill="none"/>` +
      // the two painted hoops in the juice colour, shade side on the right
      `<path d="M-20.4 21.4H20.4V27H-20.4Z" fill="${J}"/><path d="M13.6 21.4H20.4V27H13.6Z" fill="${JD}" opacity=".6"/>` +
      `<path d="M-20.4 43H20.4V48.6H-20.4Z" fill="${J}"/><path d="M13.6 43H20.4V48.6H13.6Z" fill="${JD}" opacity=".6"/>` +
      `<path d="M-20.4 21.4H20.4M-20.4 27H20.4M-20.4 43H20.4M-20.4 48.6H20.4" stroke="${O}" stroke-width="1.5"/>` +
      `<path d="${BAR}" fill="none" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<ellipse cx="0" cy="15" rx="18" ry="3.6" fill="#e6bb85" stroke="${O}" stroke-width="1.8"/>` +
      `<ellipse cx="0" cy="35" rx="12" ry="7.4" fill="#f3dcb4" stroke="${O}" stroke-width="1.5"/>` +   // a painted label on the front
      `<g transform="translate(0 35.4)">${fr(.5)}</g></g>`;
    if (marksOn()) s += `<circle cx="30" cy="15" r="5.6" fill="${J}" stroke="${O}" stroke-width="1.5"/>` + markSVG(c, 30, 15, 3.2);
    // brass spigot with a little lever
    s += `<path d="M46 32H70" stroke="${O}" stroke-width="22"/><path d="M46 32H70" stroke="${J}" stroke-width="17.6"/><path d="M46 36.6H70" stroke="${JD}" stroke-width="3" opacity=".5"/>` +
      `<rect x="63" y="19.6" width="7" height="24.8" rx="1.6" fill="#e7c677" stroke="${O}" stroke-width="1.8"/><path d="M66.5 21.6V42.4" stroke="#c9a050" stroke-width="1.4"/>` +
      `<path d="M50 34.4H66" stroke="#c9a050" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M57 28V20.6" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/><path d="M57 28V20.6" stroke="#e7c677" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="57" cy="19.4" r="3.2" fill="${J}" stroke="${O}" stroke-width="1.5"/>`;
    return s;
  }
  function tap(ctx, x, y, w, h, colour, pouring, t) {
    const k = Math.min(w / 70, h / 64), dw = 70 * k, dh = 64 * k;
    const ox = x + w - dw, oy = y + h / 2 - 32 * k;
    ctx.save();
    blit(ctx, image(`tap|${colour}|${marksOn()}`, "0 0 70 64", dw, dh, () => tapSVG(colour)), ox, oy, dw, dh);
    if (pouring) {
      const p = .5 + .5 * Math.sin((t || 0) * 8);
      ctx.fillStyle = col(colour); ctx.strokeStyle = O; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(x + w - 1.5 * k, y + h / 2, (2.2 + p * .8) * k, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------------- glasses (live) ---------------- */
  const ORDERS = [];
  function glass(ctx, x, y, w, h, colour, fill, yucky) {
    fill = Math.max(0, Math.min(1, fill || 0));
    let band = colour;   // the order colour: remembered from the empty glass at this spot, so the band stays while it fills
    if (fill > 0) { const r = ORDERS.find((o) => Math.abs(o.y - y) < 2 && Math.abs(o.x - x) < 2); band = r ? r.c : null; }
    if (fill === 0 && colour) {
      const r = ORDERS.find((o) => Math.abs(o.y - y) < 2 && Math.abs(o.x - x) < 2);
      if (r) r.c = colour; else { ORDERS.push({ x, y, h, c: colour }); if (ORDERS.length > 24) ORDERS.shift(); }
    }
    const k = Math.min(w / 28, h / 38);
    ctx.save();
    ctx.translate(x + w / 2, y + h); ctx.scale(k, k);   // origin: bottom centre; the glass is 28 x 38 up from here
    // the little bracket shelf it stands on
    ctx.fillStyle = "#b07c46"; ctx.strokeStyle = O; ctx.lineWidth = 1.4; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-13, 3); ctx.lineTo(-13, 8); ctx.lineTo(-8, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(13, 3); ctx.lineTo(13, 8); ctx.lineTo(8, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#dcaa6e"; ctx.lineWidth = 1.8; rr(ctx, -19, -3, 38, 6, 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#b9854c"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-17, 1.2); ctx.lineTo(17, 1.2); ctx.stroke();
    ctx.fillStyle = "rgba(90,59,46,.2)"; ctx.beginPath(); ctx.ellipse(0, -3, 12.5, 1.6, 0, 0, Math.PI * 2); ctx.fill();
    const top = -38, bot = -3, hwTop = 13, hwBot = 10;
    const glassP = new Path2D(`M${-hwTop} ${top}L${-hwBot} ${bot}H${hwBot}L${hwTop} ${top}Z`);
    ctx.fillStyle = GLASS; ctx.fill(glassP);
    // the order colour, as a painted band round an empty glass
    const inTop = top + 2.5, inBot = bot - 4.5;
    const wAt = (yy) => hwBot - 1.4 + (hwTop - hwBot) * (bot - yy) / (bot - top);
    if (fill > 0) {
      const lvl = inBot - (inBot - inTop) * fill;
      const c = yucky ? "yuck" : colour;
      ctx.fillStyle = col(c);
      ctx.beginPath(); ctx.moveTo(-wAt(lvl), lvl); ctx.lineTo(-wAt(inBot), inBot); ctx.lineTo(wAt(inBot), inBot); ctx.lineTo(wAt(lvl), lvl); ctx.closePath(); ctx.fill();
      ctx.fillStyle = dk(c); ctx.globalAlpha = .35;
      ctx.beginPath(); ctx.moveTo(wAt(lvl) - 4, lvl); ctx.lineTo(wAt(inBot) - 3, inBot); ctx.lineTo(wAt(inBot), inBot); ctx.lineTo(wAt(lvl), lvl); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = lt(c); ctx.beginPath(); ctx.ellipse(0, lvl, wAt(lvl), 1.7, 0, 0, Math.PI * 2); ctx.fill();
      if (yucky) {
        ctx.fillStyle = "#64553f"; ctx.strokeStyle = O; ctx.lineWidth = 1;
        for (const [lx, ly, r] of [[-4, 0.25, 2.6], [4, .5, 2], [-1, .75, 1.6]]) {
          const yy = lvl + (inBot - lvl) * ly; if (yy > inBot - 1) continue;
          ctx.beginPath(); ctx.arc(lx, yy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.strokeStyle = O; ctx.lineWidth = 1.6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(2, top - 2); ctx.bezierCurveTo(-2, top - 5, 5, top - 8, 1, top - 11); ctx.bezierCurveTo(-3, top - 14, 4, top - 16, 1, top - 19); ctx.stroke();
      } else if (fill >= 1) {   // served: a straw and a slice of fruit on the rim
        ctx.lineCap = "round";
        ctx.strokeStyle = O; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(3, top + 8); ctx.lineTo(8, top - 8); ctx.lineTo(12, top - 11); ctx.stroke();
        ctx.strokeStyle = "#fff3dc"; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.save(); ctx.translate(-hwTop + 3, top + 1);
        ctx.fillStyle = LEAF; ctx.strokeStyle = O; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 0, 6.2, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff3d0"; ctx.beginPath(); ctx.arc(0, 0, 4.8, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lt(colour || "orange"); ctx.beginPath(); ctx.arc(0, 0, 4, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#fff3d0"; ctx.lineWidth = .9; ctx.beginPath();
        for (const a of [-2.4, -1.57, -.75]) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 4, Math.sin(a) * 4); } ctx.stroke();
        ctx.restore();
      }
      if (fill > 0 && fill < 1 && !yucky) {
        ctx.strokeStyle = col(colour); ctx.lineWidth = 2.6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-hwTop + 3, top - 5); ctx.quadraticCurveTo(-3, top + 2, -2, lvl); ctx.stroke();
      }
    }
    if (band) {   // drawn over the juice, with its own outline, so it always reads: about a third of the glass
      const y0 = -30, y1 = -18;
      ctx.fillStyle = col(band);
      ctx.beginPath(); ctx.moveTo(-wAt(y0) - 1.2, y0); ctx.lineTo(-wAt(y1) - 1.2, y1); ctx.lineTo(wAt(y1) + 1.2, y1); ctx.lineTo(wAt(y0) + 1.2, y0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = O; ctx.lineWidth = 1.2; ctx.stroke();
    }
    ctx.fillStyle = GLASS_D; ctx.beginPath(); ctx.moveTo(-hwBot - .3, bot - 4.5); ctx.lineTo(-hwBot, bot); ctx.lineTo(hwBot, bot); ctx.lineTo(hwBot + .3, bot - 4.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.stroke(glassP);
    ctx.beginPath(); ctx.moveTo(-hwBot - .3, bot - 4.5); ctx.lineTo(hwBot + .3, bot - 4.5); ctx.lineWidth = 1.1; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, top, hwTop, 2, 0, 0, Math.PI * 2); ctx.lineWidth = 1.5; ctx.stroke();
    if (band) {   // the small fruit(s) of the order on the glass front, like the barrel tops; a mix shows both
      const fr = MIXOF[band] || [], n = fr.length, sz = n > 1 ? 8.4 : 12;
      fr.forEach((fc, i) => { const fx = n > 1 ? (i ? 4.2 : -4.2) : 0, z = sz * 34 / 26, e = image(`gfruit|${fc}`, "-17 -17 34 34", z * k, z * k, () => (FRUIT[fc] ? FRUIT[fc](1) : "")); blit(ctx, e, fx - z / 2, -11.5 - z / 2, z, z); });
    }
    if (marksOn() && colour && !yucky) markCanvas(ctx, colour, 0, (inTop + inBot) / 2 + 2, MIXOF[colour] && MIXOF[colour].length > 1 ? 3.2 : 4);
    ctx.restore();
  }

  /* ---------------- customers: bandana gophers on the house mascot body ----------------
   * 200-unit space, body centre line x = 100, feet on y = 238, head top y = 46 (house size: head top to feet).
   * They face LEFT toward the board: the face sits 7 units left of the centre line and the pupils glance left. */
  const GSTYLE = {
    A: { name: "Honey, darker brows", eye: 1.08, tones: [
      { fur: "#eab46a", sh: "#d4964c", mz: "#fff3dd", bel: "#fbe2b8", paw: "#f2c08c", brow: "#b5763a" },
      { fur: "#e6a85e", sh: "#cc8a42", mz: "#fff1d8", bel: "#f9ddb0", paw: "#f0b882", brow: "#ad6e33" },
      { fur: "#f0c07a", sh: "#d9a15a", mz: "#fff5e3", bel: "#fce7c2", paw: "#f6cc98", brow: "#bb7e42" }] },
    A2: { name: "Honey, light brows", eye: 1.08, tones: [
      { fur: "#eab46a", sh: "#d4964c", mz: "#fff3dd", bel: "#fbe2b8", paw: "#f2c08c", brow: "#fff3dd" },
      { fur: "#e6a85e", sh: "#cc8a42", mz: "#fff1d8", bel: "#f9ddb0", paw: "#f0b882", brow: "#fff1d8" },
      { fur: "#f0c07a", sh: "#d9a15a", mz: "#fff5e3", bel: "#fce7c2", paw: "#f6cc98", brow: "#fff5e3" }] },
    C: { name: "Cocoa and cream", eye: 1.1, tones: [
      { fur: "#a97352", sh: "#8c5c3f", mz: "#fff1dc", bel: "#fbe6c8", paw: "#f0c6a4", brow: "#f6dcc0" },
      { fur: "#b98159", sh: "#9a6644", mz: "#fff3e0", bel: "#fce9cd", paw: "#f3caa8", brow: "#f8e0c6" },
      { fur: "#9c6b4f", sh: "#80553c", mz: "#fff0da", bel: "#fae4c4", paw: "#eec2a0", brow: "#f4d8ba" }] },
  };
  const SW = 6;   // the body outline, in 200-unit space (about 1.7 px at a 56 px customer)
  const BODY = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z";
  const ARM_R = "M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z";
  const ARM_L = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z";
  // a gopher head: wide and soft at the bottom for the cheek pouches
  const HEAD = "M100,46 C143,46 170,68 171,104 C172,126 165,142 152,152 C139,161 122,164 100,164 C78,164 61,161 48,152 C35,142 28,126 29,104 C30,68 57,46 100,46 Z";
  const EAR_L = "M34,86 C20,74 23,47 43,43 C60,40 72,52 71,66 Z";
  const EAR_R = "M166,86 C180,74 177,47 157,43 C140,40 128,52 129,66 Z";
  const FEET = "M50,222 C58,214 92,214 100,226 L100,250 L50,250 Z M150,222 C142,214 108,214 100,226 L100,250 L150,250 Z";
  const joint = (cx) => `M${cx - 11},168 C${cx - 11},162 ${cx - 6},157 ${cx},157 C${cx + 6},157 ${cx + 11},162 ${cx + 11},168 C${cx + 11},174 ${cx + 6},179 ${cx},179 C${cx - 6},179 ${cx - 11},174 ${cx - 11},168 Z`;

  function gopherSVG(who, mood, order, blink, style) {
    const G = GSTYLE[style] || GSTYLE[OPTS.gopher] || GSTYLE.A;
    const T = G.tones[(who || 0) % G.tones.length];
    const B = order ? col(order) : "#fbf0da", BD = order ? dk(order) : "#e6d2ad";
    const FX = -7, k = G.eye;
    // arms: wait = hanging by the sides; happy = both up, cheering; worried = paws wrung together; grumpy = folded
    const up = mood === "happy", front = false;
    // arms: one silhouette with the body. happy = both paws up; worried = paws tucked in close; else by the sides
    const tuck = mood === "worried" ? 14 : 0;
    const tfL = up ? `transform="rotate(80 64 182)"` : tuck ? `transform="rotate(${-tuck} 84 162)"` : "";
    const tfR = up ? `transform="rotate(-80 136 182)"` : tuck ? `transform="rotate(${tuck} 116 162)"` : "";
    const armL = `<path d="${ARM_L}" ${tfL}/>`, armR = `<path d="${ARM_R}" ${tfR}/>`;
    const silhouette = `<path d="${EAR_L}"/><path d="${EAR_R}"/><path d="${BODY}"/>` + (front ? "" : armL + armR) + (up ? `<path d="${joint(76)}"/><path d="${joint(124)}"/>` : "") + `<path d="${HEAD}"/>`;
    let s = `<defs><clipPath id="bd"><path d="${BODY}"/></clipPath><clipPath id="hd"><path d="${HEAD}"/></clipPath>` +
      `<clipPath id="al"><path d="${ARM_L}" ${tfL}/></clipPath><clipPath id="ar"><path d="${ARM_R}" ${tfR}/></clipPath>` +
      `<clipPath id="oh"><path d="M-60,-60 H260 V320 H-60 Z ${HEAD}" clip-rule="evenodd"/></clipPath></defs>`;
    s += `<ellipse cx="100" cy="238" rx="50" ry="6.5" fill="#5a3b2e" opacity=".16"/>`;
    // the tail, a short flat paddle peeking out on the right
    s += `<path d="M132,224 C152,228 164,220 166,206" fill="none" stroke="${O}" stroke-width="${12 + 2 * SW}" stroke-linecap="round"/><path d="M132,224 C152,228 164,220 166,206" fill="none" stroke="${T.sh}" stroke-width="12" stroke-linecap="round"/>`;
    // ONE outline round the whole silhouette (a double-width stroke under the fills), so nothing looks stuck on
    s += `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">${silhouette}</g>`;
    s += `<g fill="${T.fur}">${silhouette}</g>`;
    // inner ears
    s += `<path d="M41,70 C35,60 39,51 47,51 C56,51 61,58 60,66 Z" fill="${T.paw}"/><path d="M159,70 C165,60 161,51 153,51 C144,51 139,58 140,66 Z" fill="${T.paw}"/>`;
    // Cocoa: a thin flat cream rim along the ear tops (Picky; flat, no gleam)
    if (style === "C") s += `<path d="M29,70 C27,58 32,49 43,46.5 M171,70 C173,58 168,49 157,46.5" fill="none" stroke="${T.mz}" stroke-width="3" stroke-linecap="round" opacity=".85"/>`;
    // belly, feet, paws (clipped inside)
    s += `<g clip-path="url(#bd)"><circle cx="100" cy="204" r="25" fill="${T.bel}"/><path d="${FEET}" fill="${T.sh}"/></g>`;
    if (!front) s += `<g clip-path="url(#al)"><ellipse cx="40" cy="203" rx="13" ry="11" fill="${T.paw}" ${tfL}/></g><g clip-path="url(#ar)"><ellipse cx="160" cy="203" rx="13" ry="11" fill="${T.paw}" ${tfR}/></g>`;
    // the bandana, tied at the neck in the order colour: it tucks under the head (the neck rule)
    s += `<path d="M60,150 Q100,172 140,150 L138,170 Q120,180 100,206 Q80,180 62,170 Z" fill="${B}" stroke="${O}" stroke-width="4.4" stroke-linejoin="round"/>`;
    s += `<path d="M112,180 Q106,190 100,206 Q116,186 128,176 Z" fill="${BD}" opacity=".5"/>`;
    s += `<g fill="#fff6e6" opacity=".9"><circle cx="86" cy="180" r="3"/><circle cx="100" cy="192" r="3"/><circle cx="114" cy="180" r="3"/><circle cx="100" cy="172" r="2.6"/><circle cx="72" cy="168" r="2.4"/><circle cx="128" cy="168" r="2.4"/></g>`;
    s += `<path d="M138,160 q14,-4 18,6 q-8,8 -18,2 z" fill="${B}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M138,166 q10,8 6,18 q-9,-3 -10,-14 z" fill="${B}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><circle cx="139" cy="163" r="6" fill="${BD}" stroke="${O}" stroke-width="3.6"/>`;
    if (order && marksOn()) s += markSVG(order, 100, 184, 8);
    // the head again on top, then its lower outline once: the only chin line
    s += `<path d="${HEAD}" fill="${T.fur}"/>`;
    s += `<g clip-path="url(#oh)"><path d="${HEAD}" fill="none" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round"/></g>`;
    if (style === "C") s += `<g clip-path="url(#hd)"><path d="M66,55 C82,49.5 118,49.5 134,55" fill="none" stroke="${T.mz}" stroke-width="3.2" stroke-linecap="round" opacity=".85"/></g>`;   // and the crown
    // face (clipped to the head)
    let fc = "";
    const puff = mood === "grumpy" ? 1.12 : mood === "happy" ? 1.05 : 1;
    const mx = 100 + FX;
    // the cheek pouches: one soft cream muzzle, no outline
    fc += `<ellipse cx="${mx - 14}" cy="126" rx="${f(18 * puff)}" ry="${f(13 * puff)}" fill="${T.mz}"/><ellipse cx="${mx + 14}" cy="126" rx="${f(18 * puff)}" ry="${f(13 * puff)}" fill="${T.mz}"/><ellipse cx="${mx}" cy="118" rx="14" ry="11" fill="${T.mz}"/>`;
    // cheeks
    fc += `<ellipse cx="${mx - 39}" cy="131" rx="11" ry="6.5" fill="#ffb0c0"/><ellipse cx="${mx + 39}" cy="131" rx="11" ry="6.5" fill="#ffb0c0"/>`;
    // whiskers
    fc += `<path d="M${mx - 33},119 L${mx - 57},115 M${mx - 33},125 L${mx - 56},129 M${mx + 33},119 L${mx + 57},115 M${mx + 33},125 L${mx + 56},129" stroke="${O}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`;
    // eyes: house tall ovals in cream rings, a touch larger for the small customer size
    const ey = 100, edx = 25, exL = mx - edx, exR = mx + edx, look = -1.6 * k;
    const shut = blink || mood === "happy";
    {   // brows on every gopher, in every mood
      const bc = T.brow || T.sh, tilt = mood === "worried" ? 20 : mood === "grumpy" ? -22 : 0, by = ey - 26 * k + (mood === "grumpy" ? 6 : mood === "happy" ? -2 : 0);
      fc += `<ellipse cx="${exL}" cy="${f(by)}" rx="8" ry="4" fill="${bc}" transform="rotate(${-tilt} ${exL} ${f(by)})"/><ellipse cx="${exR}" cy="${f(by)}" rx="8" ry="4" fill="${bc}" transform="rotate(${tilt} ${exR} ${f(by)})"/>`;
    }
    if (shut) {
      const arc = mood === "happy" ? (x) => `M${x - 9},${ey + 2} Q${x},${ey - 9} ${x + 9},${ey + 2}` : (x) => `M${x - 8},${ey} Q${x},${ey + 7} ${x + 8},${ey}`;
      fc += `<path d="${arc(exL)} ${arc(exR)}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
    } else {
      for (const ex of [exL, exR]) {
        fc += `<ellipse cx="${ex}" cy="${ey}" rx="${f(8 * k)}" ry="${f(13 * k)}" fill="#fffaf2"/>` +
          `<ellipse cx="${f(ex + look)}" cy="${f(ey + .6)}" rx="${f(5.33 * k)}" ry="${f(10.4 * k)}" fill="${O}"/>` +
          `<circle cx="${f(ex + look + 1.82 * k)}" cy="${f(ey - 4.7 * k)}" r="${f(1.9 * k)}" fill="#fff"/>`;
      }
      if (mood === "grumpy") {   // half-lidded: fur lids over the top of each eye, one line each
        for (const ex of [exL, exR]) fc += `<path d="M${f(ex - 10 * k)},${f(ey - 15 * k)} H${f(ex + 10 * k)} V${f(ey - 2)} Q${ex},${f(ey - 5)} ${f(ex - 10 * k)},${f(ey - 2)} Z" fill="${T.fur}"/><path d="M${f(ex - 7.6 * k)},${f(ey - 2.4)} Q${ex},${f(ey - 5.2)} ${f(ex + 7.6 * k)},${f(ey - 2.4)}" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`;
      }
    }
    // nose
    fc += `<path d="M${mx - 7},113 Q${mx},109 ${mx + 7},113 Q${mx + 5},119 ${mx},120 Q${mx - 5},119 ${mx - 7},113 Z" fill="#c8705f" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
    // mouth and the two buck teeth
    const teeth = (y) => `<path d="M${mx - 6.5},${y} h13 v9 a2.5 2.5 0 0 1 -2.5 2.5 h-8 a2.5 2.5 0 0 1 -2.5 -2.5 z" fill="#fffdf6" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${mx},${y + 1} v9.5" stroke="${O}" stroke-width="2"/>`;
    if (mood === "happy") {   // lip-smack: a closed, wide "mm" smile with little smack creases at the corners
      fc += `<path d="M${mx - 13},124 Q${mx},134 ${mx + 13},124" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>` + teeth(128.6) +
        `<path d="M${mx - 16.5},121.5 q-1,3 1.6,4.6 M${mx + 16.5},121.5 q1,3 -1.6,4.6" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
    } else if (mood === "worried") {
      fc += `<path d="M${mx - 11},127 q3.6,-3.4 7.3,0 t7.3,0 t7.3,0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` + teeth(127.4);
      fc += `<path d="M${mx + 56},80 q7,9 0,12.5 q-7,-3.5 0,-12.5 z" fill="#9ed6f2" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
    } else if (mood === "grumpy") {   // a small pout
      fc += `<path d="M${mx - 9},128 Q${mx},121 ${mx + 9},128" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>` + teeth(125.8);
    } else {
      fc += `<path d="M${mx - 10},123 Q${mx - 5},128 ${mx},123 Q${mx + 5},128 ${mx + 10},123" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` + teeth(125.4);
    }
    s += `<g clip-path="url(#hd)">${fc}</g>`;
    if (mood === "grumpy") s += `<path d="M14,70 q-7,-5 -2,-10 q4,-4 9,0 q4,-5 9,-1 q3,4 -1,8 q-3,3 -8,2 q-4,3 -7,1 z" fill="#f4ece0" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
    return s;
  }
  function customer(ctx, x, y, s, who, mood, t, order) {
    mood = ({ wait: "wait", waiting: "wait", worried: "worried", worry: "worried", happy: "happy", grumpy: "grumpy" })[mood] || "wait";
    if (!order) {
      const cyc = y + s / 2;
      for (let i = ORDERS.length - 1; i >= 0; i--) { const o = ORDERS[i]; if (cyc > o.y - 10 && cyc < o.y + o.h + 10) { order = o.c; break; } }
    }
    t = t || 0;
    const blink = mood !== "happy" && (t + who * 1.3 + 2) % 4.2 < .13;
    const st = OPTS.gopher === "mix" ? (who % 2 ? "C" : OPTS.honey || "A") : OPTS.gopher;
    const e = image(`gopher|${st}|${who % 3}|${mood}|${order}|${blink}|${marksOn()}`, "-8 32 216 216", s, s, () => gopherSVG(who, mood, order, blink, st));
    let bob = 0, sq = 1;
    if (mood === "happy") { bob = -Math.abs(Math.sin(t * 7)) * s * .06; sq = 1 + Math.sin(t * 14) * .015; }
    else if (mood === "worried") bob = Math.sin(t * 11) * s * .012;
    else if (mood === "wait") bob = Math.sin(t * 2.4 + who) * s * .014;
    ctx.save();
    ctx.translate(x + s / 2, y + s); ctx.scale(1 / sq, sq); ctx.translate(-s / 2, -s + bob);
    blit(ctx, e, 0, 0, s, s);
    ctx.restore();
  }

  /* ---------------- patience bar: green, amber, then red ---------------- */
  function patience(ctx, x, y, w, h, frac) {
    frac = Math.max(0, Math.min(1, frac));
    ctx.save();
    ctx.fillStyle = "#fff6e6"; ctx.strokeStyle = O; ctx.lineWidth = 1.6; rr(ctx, x, y, w, h, h / 2); ctx.fill(); ctx.stroke();
    const p = 2, iw = (w - 2 * p) * frac, ih = h - 2 * p;
    if (iw > .5) {
      const c = frac >= .55 ? ["#5fba4f", "#449d3c"] : frac >= .25 ? ["#ffc23d", "#e39a12"] : ["#ef5a45", "#c73d2e"];
      const bw = Math.max(ih, iw);
      ctx.fillStyle = c[0]; rr(ctx, x + p, y + p, bw, ih, ih / 2); ctx.fill();
      ctx.save(); rr(ctx, x + p, y + p, bw, ih, ih / 2); ctx.clip();
      ctx.fillStyle = c[1]; ctx.fillRect(x + p, y + p + ih * .62, bw, ih);   // a flat shade along the bottom
      ctx.restore();
    }
    ctx.restore();
  }

  function ornamentSVG(size) {
    size = size || 28;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-15 -19 30 34">${strawberry(1)}</svg>`;
  }

  function ready() {
    const list = ["red", "yellow", "blue"].map((c) => image(`tap|${c}|${marksOn()}`, "0 0 70 64", 64, 58, () => tapSVG(c)));
    return Promise.all(list.map((e) => e.ok ? 1 : new Promise((r) => { e.img.addEventListener("load", r); e.img.addEventListener("error", r); })));
  }

  window.JJArt = {
    hex, dark, opts: OPTS, backdrop, board, tile, sludge, tap, glass, customer, patience,
    marks: marksOn, ornamentSVG, ready, gopherSVG, gopherStyles: GSTYLE,
    fruitSVG: { strawberry, lemon, blueberries, orange: orangeFruit, watermelon: watermelonSlice }, sunSVG, crateSVG: crate, bushSVG: bush,
  };
})();
