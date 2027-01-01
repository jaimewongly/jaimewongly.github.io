/* Pyrotechnics: the board's drawing (the final art, ported from the approved mock "chain-art12").
 * game.js only calls these functions. Everything is authored in REFERENCE UNITS where one board square is 42 wide;
 * game.js scales the canvas context so that 42 units = one square on screen. Flat fills, brown #7a4e32 outlines,
 * no gleam streaks. The sky is a gradient (as approved); the few soft glows are the mock's radial glows.
 *
 * Pictures that are SVG (pads, tubes, the match, clouds, the Sunville strip) are turned into images once per scale
 * (ART.setScale) and drawn with drawImage, so the canvas shows exactly what the mock's SVG showed.
 * The finale's blooms live in js/finale-art.js (so they can be swapped on their own).
 * Shell kinds: 0 ring, 1 cross, 2 willow, 3 spinner.
 */
window.ART = (() => {
  "use strict";
  const INK = "#7a4e32", NAVY = "#1a1850", CREAM = "#fffaf3";
  const KINDS = ["ring", "cross", "willow", "spinner"], TYPE_NAME = ["Ring", "Cross", "Willow", "Spinner"];
  const SC = { ring: "#ef4b5b", cross: "#1fb5a5", willow: "#f7b733", spinner: "#9a6bff" };
  const TYPE_COL = KINDS.map((k) => SC[k]);
  const FIRE = ["#e8554b", "#ffcf4a", "#27c0ae", "#f27aac", "#9b6ee0"];
  const GOLD = "#f7b733", GOLDO = "#ffcf2e", WARM = "#ffc24a", RED = "#ef4b5b", GREEND = "#2f5f4a";
  const CS = 42;   // one square, in reference units
  const f1 = (v) => (Math.round(v * 10) / 10);

  // ---------------- small SVG pieces (ports of the mock's Python drawing functions) ----------------
  const GLOW_DEF = '<defs><radialGradient id="glow"><stop offset="0" stop-color="#fff6c8" stop-opacity="1"/><stop offset=".4" stop-color="#ffd36b" stop-opacity=".7"/><stop offset="1" stop-color="#ff9a5a" stop-opacity="0"/></radialGradient></defs>';
  function glyph(kind, x, y, col = "#fff") {
    if (kind === "ring") return `<circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="${col}" stroke-width="2"/>`;
    if (kind === "cross") return `<path d="M${x - 5} ${y}H${x + 5}M${x} ${y - 5}V${y + 5}" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`;
    if (kind === "spinner") return `<path d="M${x - 4.2} ${y - 4.2}L${x + 4.2} ${y + 4.2}M${x + 4.2} ${y - 4.2}L${x - 4.2} ${y + 4.2}" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="1.4" fill="${col}"/>`;
    return `<path d="M${x - 4} ${y - 4}V${y + 4}M${x} ${y - 4}V${y + 5}M${x + 4} ${y - 4}V${y + 4}" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 3"/>`;
  }
  function shell(kind, x, y, r = 9) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${SC[kind]}" stroke="${INK}" stroke-width="2"/>${glyph(kind, x, y)}<path d="M${x + r * 0.5} ${y - r * 0.8} q4 -5 7 -3" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  }
  const twinkle = (x, y, r, op = 0.8, col = "#fff6c8") => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${col}" opacity="${op}"/>`;
  // a mortar's tube, centred on (0,0); state: empty | lit | cold
  function tube(state, kind) {
    const cx = 0, cy = 1;
    let g = `<path d="M${cx - 11} ${cy + 14} L${cx - 9.5} ${cy - 2} H${cx + 9.5} L${cx + 11} ${cy + 14}Z" fill="#fff1d2" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
    g += `<path d="M${cx - 10.3} ${cy + 5}H${cx + 10.3}L${cx + 10.7} ${cy + 9.5}H${cx - 10.7}Z" fill="#d9793f" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
    g += `<rect x="${cx - 12.5}" y="${cy - 6}" width="25" height="7.5" rx="3" fill="#fff2d2" stroke="${INK}" stroke-width="2.2"/>`;
    if (state === "empty") return g + `<ellipse cx="${cx}" cy="${cy - 2.3}" rx="8" ry="2.8" fill="#1a0f1c"/>`;
    g += `<ellipse cx="${cx}" cy="${cy - 2.3}" rx="6.5" ry="2.2" fill="#2a1a2a"/>` + shell(kind, cx, cy - 9);
    if (state === "lit") g += twinkle(cx + 14, cy - 18, 4.5, 1, WARM);
    return g;
  }
  // a mortar's pad, same size as a tile; lit adds the under-glow and the brown + gold ring (ONLY for will-light)
  function pad(lit, first) {
    const w = CS - 3, x = -w / 2, y = -w / 2;
    let s = first ? `<circle cx="0" cy="0" r="${CS * 1.05}" fill="url(#glow)"/>` : "";
    if (lit) s += `<ellipse cx="0" cy="${w / 2 - 3}" rx="${w / 2 + 3}" ry="7" fill="#ffe9a0" opacity=".5"/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="9" fill="#e68fab" stroke="#a8456a" stroke-width="1.2"/>`;
    s += `<path d="M${x + 4} ${y + w - 9} V${y + 10} Q${x + 4} ${y + 4} ${x + 10} ${y + 4} H${x + w - 9}" fill="none" stroke="#ffd3e0" stroke-width="2.2" stroke-linecap="round" opacity=".95"/>`;
    s += `<path d="M${x + w - 4} ${y + 9} V${y + w - 10} Q${x + w - 4} ${y + w - 4} ${x + w - 10} ${y + w - 4} H${x + 9}" fill="none" stroke="#8e3659" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
    if (lit) s += `<rect x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${w + 2}" rx="10" fill="none" stroke="${INK}" stroke-width="6.6"/><rect x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${w + 2}" rx="10" fill="none" stroke="${GOLDO}" stroke-width="3.5"/>`;
    return s;
  }
  const cloudSvg = () => `<g transform="scale(.74)"><path d="M-18 10 a8 8 0 0 1 1 -15 a10 10 0 0 1 19 -4 a9 9 0 0 1 15 8 a7 7 0 0 1 -1 11Z" fill="#e5deec" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
  // the big teardrop-head match lying in the gutter (head at 0,0; stick to the right, or the left when flip is set),
  // its flame and a glowing fuse rising from the head toward the first mortar
  function matchSvg(flip) {
    let s = `<ellipse cx="0" cy="-8" rx="52" ry="30" fill="url(#glow)" opacity=".95"/>`;
    s += `<rect x="-4" y="-2" width="92" height="15" rx="7.5" fill="#e8c48a" stroke="${INK}" stroke-width="2.6"/><path d="M14 3H78" stroke="#c99560" stroke-width="2" stroke-linecap="round"/>`;
    s += `<path d="M12 -1 C3 -8 -15 -6 -15 5.5 C-15 17 3 19 12 12Z" fill="${RED}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`;
    s += `<path d="M0 -6 q-13 -10 -3 -26 q3 7 8 7 q8 9 -5 19Z" fill="${GOLD}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M0 -8 q-5 -6 0 -13 q5 6 0 13Z" fill="#fff6c8"/>`;
    const d = "M0 -28 q8 -5 0 -9 q-8 -4 0 -9";
    s += `<path d="${d}" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${GOLD}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff6c8" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    return flip ? `<g transform="scale(-1 1)">${s}</g>` : s;
  }

  // ---------------- turning SVG into images, once per scale ----------------
  let K = 1, DPR = 1; const cache = new Map(); let onReady = null, pending = 0;
  function image(key, vb, svgInner, needGlow) {
    let e = cache.get(key);
    if (e) return e.img.complete && e.img.naturalWidth ? e.img : null;
    const [vx, vy, vw, vh] = vb, px = (n) => Math.max(1, Math.round(n * K * DPR));
    const img = new Image(); e = { img }; cache.set(key, e); pending++;
    img.onload = () => { if (--pending === 0 && onReady) onReady(); };
    img.onerror = () => { pending--; };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${px(vw)}" height="${px(vh)}" viewBox="${vx} ${vy} ${vw} ${vh}">${needGlow ? GLOW_DEF : ""}${svgInner}</svg>`);
    return null;
  }
  // k: screen pixels per reference unit (cell px / 42); dpr: device pixel ratio. Call again when either changes.
  function setScale(k, dpr, cb) { const nk = Math.round(k * 100) / 100; if (nk === K && dpr === DPR) return; K = nk; DPR = dpr; cache.clear(); pending = 0; onReady = cb || onReady; }
  const E = 46, EV = [-E, -E, E * 2, E * 2];   // a square image, 92 units, centred on a square
  const draw = (c, img, x, y, w, h) => { if (img) c.drawImage(img, x, y, w, h); };

  // ---------------- the sky and the Sunville strip (drawn on the page canvas, in CSS pixels) ----------------
  const DUSK = { "#fff1dc": "#5b4585", "#fffdf8": "#7a66a8", "#efe6d8": "#6b5a96", "#f08a7a": "#b0506c", "#7cc9c0": "#3e7f9c", "#bfe7e4": "#ffd36b", "#ffe08a": "#c4a050", "#c99560": "#8b5a4c", "#f9dfb0": "#7d5b86", "#9cc7ea": "#4e60ab", "#ffb8c8": "#c4607f", "#a9d98c": "#35614f", "#c5e6a6": "#3f6f5a", "#e6dccb": "#54407c", "#a8dcf0": "#ffd36b", "#ffffff": "#8a78b8", "#ffd98a": "#b8923e", "#d9a94e": "#8a6a2c" };
  const DUSKC = [92, 76, 150];
  const h2 = (c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16));
  const hx = (v) => "#" + v.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
  function tf(c) {   // the mock's dusk recolour: lit glass stays warm, thatch muted, roofs darker
    c = c.toLowerCase(); if (c === "#7a4e32" || c === "#9a6e50") return c;
    const m = DUSK[c] || c; if (m === "#ffd36b") return m;
    let v = h2(m); const r = v[0], g = v[1], b = v[2], lum = 0.3 * r + 0.59 * g + 0.11 * b;
    if (c === "#e8ad74") return "#8f5530";
    if (b - (r + g) / 2 > 12) { const t = 0.3; v = [r + (lum * 1.04 - r) * t, g + (lum * 0.98 - g) * t, b + (lum * 0.95 - b) * t]; }
    else { const t = 0.18; v = v.map((x, i) => x + (DUSKC[i] - x) * t); }
    const mx = Math.max(...v), mn = Math.min(...v); if (mx > 200 && mx - mn > 85) v = v.map((x) => x * 0.88);
    v = v.map((x) => x * 1.3 + 10); const a = Math.max(...v), b2 = Math.min(...v); if (a - b2 > 66 && !(v[0] > 240 && v[1] > 190)) v = v.map((x) => x * 0.66);
    return hx(v);
  }
  const PL = [["cottage", "thatched-cottage", 62, 0.72], ["bakery", "cottage-bakery", 134, 0.88], ["clock", "clock-tower", 204, 1.25], ["booknook", "book-nook", 276, 0.85], ["windmill", "windmill", 330, 0.68]];
  const B = 768;   // the strip's ground line, in the mock's 390x844 frame
  let shrubN = 0;
  function shrub(x, base) {   // a scalloped mound of five overlapping bumps (big middle, smaller each side), flat foot only at the ground
    const id = "shb" + (shrubN++), C = [[3, -4, 4.5], [8.5, -8, 6], [15, -11, 8.5], [22, -8, 6.5], [27.5, -4, 4.5]];
    const cs = (f) => C.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" ${f}/>`).join("");
    return `<g transform="translate(${x} ${base})"><clipPath id="${id}"><rect x="-4" y="-24" width="40" height="24"/></clipPath><g clip-path="url(#${id})">${cs('fill="#7a4e32" stroke="#7a4e32" stroke-width="4"')}${cs(`fill="${GREEND}"`)}</g><path d="M-1.5 0 H32" stroke="#7a4e32" stroke-width="2"/></g>`;
  }
  function townSvg() {   // the five real town buildings, recoloured, in the mock's 390x844 frame (transparent behind)
    // small bushes first, tucked BEHIND the buildings as accents in the gaps (Jaime: an accent, not drawn over them)
    let s = [98, 169, 240, 305].map((x) => `<g transform="translate(${x} ${B + 2}) scale(0.5)">${shrub(-15.5, 0)}</g>`).join("");
    const T = window.TOWN_ART;
    if (T && T.BUILDINGS) PL.forEach(([p, id, x, k]) => {
      try {
        const list = T.BUILDINGS[p], e = (list || []).find((q) => q.id === id) || (list || [])[0]; if (!e) return;
        let d = e.draw();
        if (p === "booknook") d = d.replace(/(<rect x="-30" y="-35"[^>]*fill=")#fffdf8/, "$1#ffd36b").replace(/(<rect[^>]*width="4\\.600"[^>]*fill=")#ffe08a/g, "$1#a8864a");
        if (p === "windmill") d = d.replace(/#a8dcf0/g, "#b8923e");
        s += `<g transform="translate(${x} ${B - 2}) scale(${k})">${d.replace(/#[0-9a-fA-F]{6}/g, tf)}</g>`;
      } catch (err) { /* a building that fails to draw is left out */ }
    });
    return s;
  }
  const stripScale = (W, H) => Math.max(0.5, Math.min(W / 390, H / 844, 1.5));
  const townGap = (W, H) => 122 * stripScale(W, H);   // the room the game leaves above the buttons so the town shows
  let townKey = "";
  // the town's own gentle motion (arcade/js/town.js motion(), same classes and timing as arcade/css/town.css): the
  // windmill sails turn (mv-spin) and the chimney puffs drift up and fade (mv-puff); see the keyframes in style.css
  function townMotion(svg) {
    const wrap = (el, cls, delay) => { const w = document.createElementNS("http://www.w3.org/2000/svg", "g"); w.setAttribute("class", cls);
      if (delay) w.style.animationDelay = delay; while (el.firstChild) w.appendChild(el.firstChild); el.appendChild(w); };
    svg.querySelectorAll("g[transform]").forEach((el) => {
      if (!/^translate\([^)]*\)\s*rotate\(/.test(el.getAttribute("transform"))) return;
      const sails = [...el.children].filter((c) => c.tagName === "g" && /^rotate\(/.test(c.getAttribute("transform") || ""));
      if (sails.length >= 3 && !el.closest(".mv-spin")) wrap(el, "mv-spin");
    });
    let n = 0;
    svg.querySelectorAll('path[d^="M0,0 q-5,-4 -1,-8"]').forEach((p) => { const host = p.parentNode; if (host && host.tagName === "g" && !host.closest(".mv-puff")) wrap(host, "mv-puff", `${-(n++ * 1.3) % 6}s`); });
  }
  // paints the whole page backdrop; returns the y where the sky ends (the finale blooms above it)
  function backdrop(c, W, H, dpr, cb) {
    const s = stripScale(W, H);   // the strip's scale
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1f2a6b"); g.addColorStop(0.45, "#6a3b8e"); g.addColorStop(0.72, "#d4567f"); g.addColorStop(1, "#f59a5a");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    let a = 4; const rn = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < 38; i++) { c.globalAlpha = [0.5, 0.7, 0.9][Math.floor(rn() * 3)]; c.fillStyle = "#fff"; c.beginPath(); c.arc(6 + rn() * (W - 12), 4 + rn() * Math.min(H * 0.55, 470 * s), [1, 1, 1.5][Math.floor(rn() * 3)], 0, 6.2832); c.fill(); }
    c.globalAlpha = 1;
    // hills and ground in the mock's frame, anchored to the bottom and centred; the flat ends run out to the edges
    c.save(); c.translate((W - 390 * s) / 2, H - 844 * s); c.scale(s, s);
    const L = -W / s, R = W / s + 390;
    c.fillStyle = "#5a3178"; c.beginPath(); c.moveTo(L, 640); c.lineTo(0, 640); c.quadraticCurveTo(90, 590, 190, 625); c.quadraticCurveTo(290, 660, 390, 600); c.lineTo(R, 600); c.lineTo(R, 900); c.lineTo(L, 900); c.closePath(); c.fill();
    c.fillStyle = "#3b2360"; c.beginPath(); c.moveTo(L, 690); c.lineTo(0, 690); c.quadraticCurveTo(100, 660, 210, 685); c.quadraticCurveTo(310, 710, 390, 670); c.lineTo(R, 670); c.lineTo(R, B); c.lineTo(L, B); c.closePath(); c.fill();
    c.fillStyle = "#1e1338"; c.fillRect(L, B, R - L, 200); c.fillStyle = "#3a2a60"; c.fillRect(L, B - 3, R - L, 8);
    c.restore();
    const key = Math.round(s * 100) + "/" + dpr;
    if (townKey !== key) {
      townKey = key;
      const el = document.getElementById("town") || (() => { const e = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.id = "town"; e.setAttribute("aria-hidden", "true"); e.setAttribute("viewBox", "0 544 390 300"); const bg = document.getElementById("bg"); bg.parentNode.insertBefore(e, bg.nextSibling); return e; })();
      el.innerHTML = townSvg(); townMotion(el);
    }
    const tv = document.getElementById("town");
    if (tv) { const st = tv.style; st.left = (W - 390 * s) / 2 + "px"; st.top = H - 300 * s + "px"; st.width = 390 * s + "px"; st.height = 300 * s + "px"; }
    return H - 215 * s;   // the tallest roof (the clock tower) is about here
  }

  // ---------------- the board (reference units; 1 square = 42) ----------------
  const o = { x: 10, y: 10 };   // where the first square starts, in the board canvas
  const boardSize = (cols, rows) => ({ w: cols * CS + 20, h: rows * CS + 40 });
  const sqx = (col) => o.x + col * CS, sqy = (row) => o.y + row * CS;
  const mid = (col, row) => [o.x + col * CS + CS / 2, o.y + row * CS + CS / 2];
  const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function frame(c, cols, rows) {
    const x = o.x - 8, w = cols * CS + 16, h = rows * CS + 16;
    c.globalAlpha = 0.5; c.fillStyle = "#0d0a26"; rrect(c, x, o.y - 5, w, h, 16); c.fill(); c.globalAlpha = 1;
    c.fillStyle = "#27346e"; rrect(c, x, o.y - 8, w, h, 16); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const px = o.x + q * CS + 1.5, py = o.y + r * CS + 1.5, s = CS - 3;
      c.fillStyle = (r + q) % 2 === 0 ? "#3d4e98" : "#36478d"; rrect(c, px, py, s, s, 9); c.fill(); c.lineWidth = 1.2; c.strokeStyle = "#4a5aa3"; c.stroke();
      c.globalAlpha = 0.6; c.strokeStyle = "#28357a"; c.lineWidth = 1.8; c.lineCap = "round";
      c.beginPath(); c.moveTo(px + s - 4, py + 9); c.lineTo(px + s - 4, py + s - 10); c.quadraticCurveTo(px + s - 4, py + s - 4, px + s - 10, py + s - 4); c.lineTo(px + 9, py + s - 4); c.stroke(); c.globalAlpha = 1;
    }
  }
  // the selected (or just-placed) shell's reach: a stronger tint with a border
  function tint(c, col, row) { const s = CS - 3; c.fillStyle = "#7a6ad8"; rrect(c, o.x + col * CS + 1.5, o.y + row * CS + 1.5, s, s, 9); c.fill(); c.lineWidth = 1.5; c.strokeStyle = "#a99cf0"; c.stroke(); }
  const SLOTS = [[-4.7, -4.7], [4.7, 4.7], [4.7, -4.7], [-4.7, 4.7]];
  function dot(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.lineWidth = 1; c.strokeStyle = NAVY; c.stroke(); }
  // reach dots: one shell = one dot; two or more = a 2x2 cluster, never blended (kinds are shell type indexes)
  function dots(c, col, row, kinds) {
    const [x, y] = mid(col, row);
    if (kinds.length === 1) dot(c, x, y, 4.2, TYPE_COL[kinds[0]]);
    else kinds.slice(0, 4).forEach((k, i) => dot(c, x + SLOTS[i][0], y + SLOTS[i][1], 3.5, TYPE_COL[k]));
  }
  function cloud(c, col, row) { const [x, y] = mid(col, row); draw(c, image("cloud", EV, cloudSvg()), x - E, y - E, E * 2, E * 2); }
  // a mortar: pad (ring only when it will light), then its tube (empty = open dark mouth). kind -1 = empty
  function mortar(c, col, row, kind, lit, first) {
    const [x, y] = mid(col, row);
    draw(c, image("pad" + (lit ? "L" : "") + (first ? "F" : ""), EV, pad(lit, first), true), x - E, y - E, E * 2, E * 2);
    if (kind < 0) draw(c, image("tubeE", EV, `<g transform="scale(1.2)">${tube("empty")}</g>`), x - E, y - E, E * 2, E * 2);
    else draw(c, image("tube" + kind + (lit ? "L" : "C"), EV, `<g transform="scale(1.18)">${tube(lit ? "lit" : "cold", KINDS[kind])}</g>`), x - E, y - E, E * 2, E * 2);
  }
  function hintRing(c, col, row) { const [x, y] = mid(col, row), s = CS - 3; c.save(); c.setLineDash([5, 4]); c.lineWidth = 3; c.strokeStyle = "#ff8fb1"; rrect(c, x - s / 2 - 2, y - s / 2 - 2, s + 4, s + 4, 11); c.stroke(); c.restore(); }
  // the big match in the gutter under the board, head below the first mortar's column; a straight glowing fuse
  // runs up through the empty squares into the mortar. Returns where the flame is, for the show's spark.
  // the match sits in the frame's bottom edge, under the first mortar (head overlapping the frame, stick along the edge),
  // with its flame and glowing fuse reaching up to the mortar. Returns where the flame is, for the show's spark.
  const MS = 0.66;
  function match(c, cols, rows, startCol, startRow) {
    const mx = o.x + startCol * CS + CS / 2, my = o.y + rows * CS + 12, flip = mx > (cols * CS + 20) * 0.55;
    draw(c, image("match" + (flip ? "F" : ""), [-100, -64, 200, 100], matchSvg(flip), true), mx - 100 * MS, my - 64 * MS, 200 * MS, 100 * MS);
    const topY = my - 44 * MS, botY = o.y + (startRow + 1) * CS - 8;
    if (topY > botY) {   // start mortar above the bottom row: a straight fuse through the squares between
      c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(mx, topY); c.lineTo(mx, botY); c.stroke();
      c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.moveTo(mx, topY); c.lineTo(mx, botY); c.stroke();
      c.strokeStyle = "#fff6c8"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(mx, topY); c.lineTo(mx, botY); c.stroke();
    }
    return [mx, my - 20 * MS];
  }
  // the mortar a dragged shell is over
  function dropRing(c, col, row) { const [x, y] = mid(col, row), s = CS - 3; c.save(); c.lineWidth = 3.5; c.strokeStyle = CREAM; c.shadowColor = "#fff6c8"; c.shadowBlur = 10; rrect(c, x - s / 2 - 2, y - s / 2 - 2, s + 4, s + 4, 11); c.stroke(); c.restore(); }
  function link(c, x0, y0, x1, y1) { c.strokeStyle = "#ffd95a"; c.globalAlpha = 0.6; c.lineWidth = 1.6; c.lineCap = "round"; c.setLineDash([1, 5]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }

  // ---------------- the tray chips and the help pictures (inline SVG strings) ----------------
  function pattern(kind) {
    if (kind === "ring") return { pts: [-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dy) => [dx * 20, dy * 20])).filter(([a, b]) => a || b), sh: [0, 0] };
    if (kind === "cross") return { pts: [17, 28].flatMap((d) => [[-d, 0], [d, 0], [0, -d], [0, d]]), sh: [0, 0] };
    if (kind === "willow") return { pts: [16, 30, 44].map((d) => [0, d]), sh: [0, -22] };
    return { pts: [16, 27].flatMap((d) => [[-d, -d], [-d, d], [d, -d], [d, d]]), sh: [0, 0] };
  }
  // one tray chip: dark glass, the shell with its real spread as dots, a cream count badge. n: count (null = no badge).
  function chipSvg(kind, n, spent, sel) {
    const W = 68, H = 76, cx = W / 2, cy = H / 2, { pts, sh } = pattern(kind);
    let g = `<rect x="0" y="3" width="${W}" height="${H}" rx="13" fill="#b39270"/>${sel ? `<rect x="-1.5" y="-1.5" width="${W + 3}" height="${H + 3}" rx="14.5" fill="none" stroke="${CREAM}" stroke-width="3"/>` : ""}<rect x="0" y="0" width="${W}" height="${H}" rx="13" fill="${spent ? "#262b3c" : "#2c3448"}" stroke="${INK}" stroke-width="2.4"/>`;
    let inner = "";
    pts.forEach(([dx, dy]) => { inner += `<circle cx="${f1(cx + dx)}" cy="${f1(cy + (kind === "willow" ? sh[1] : 0) + dy)}" r="4.2" fill="${SC[kind]}" stroke="${NAVY}" stroke-width="1"/>`; });
    inner += shell(kind, cx + sh[0], cy + sh[1], 11);
    g += `<g opacity="${spent ? 0.5 : 1}">${inner}</g>`;
    if (n != null) g += `<circle cx="${W - 6}" cy="${H - 5}" r="11" fill="${spent ? "#efe3cc" : CREAM}" stroke="${INK}" stroke-width="1.8"/><text x="${W - 6}" y="${H}" text-anchor="middle" font-size="14" font-weight="700" fill="#5a3a28" font-family="Fredoka, 'Trebuchet MS', system-ui, sans-serif">${n}</text>`;
    return `<svg viewBox="-4 -6 78 92" width="78" height="92" aria-hidden="true">${g}</svg>`;
  }

  return { townGap, INK, CREAM, KINDS, TYPE_NAME, TYPE_COL, FIRE, SC, CS, setScale, backdrop, boardSize, mid, frame, tint, dots, cloud, mortar, hintRing, dropRing, match, link, chipSvg, shell };
})();
