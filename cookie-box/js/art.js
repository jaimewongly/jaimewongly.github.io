// Cookie Box art: everything drawn lives here, so a theme can drop in later. The cookies themselves are
// Cookie Rush's (js/cookies.js, outline recoloured to the house brown). The box, display case and wall: glow-up A (2026-12-31).
window.ART = (() => {
  "use strict";
  const NAME = "Cookie Box", TAG = "a cozy cookie logic puzzle";
  const O = "#7a4e32";
  const f = (n) => +(+n).toFixed(2);
  const TAU = Math.PI * 2;

  // ---------- cookies ----------
  // key: { s, f } (a full cookie), { s } (just the shape, plain dough) or { f } (just the icing, on a round cookie)
  const cache = {};
  function cookie(k, cls = "ck") {
    const id = (k.s || "any") + "-" + (k.f || "plain");
    if (!cache[id]) {
      const shape = k.s || "round";
      const D = k.f ? Art.DESIGNS[`${k.f}-${k.s || "scallop"}`] : null;
      cache[id] = Art.cookie(shape, { size: 60, dough: D ? D.dough : undefined, deco: D ? D.deco : undefined }).replace(/ width="60" height="60"/, "");
    }
    // ids inside each cookie (clip paths) must be unique on the page
    const n = ++uid;
    return cache[id].replace("<svg ", `<svg class="${cls}" aria-hidden="true" `).replace(/id="([^"]+)"/g, `id="$1_${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1_${n})`);
  }
  let uid = 0;

  // ---------- the lace doily under each spot (Jaime's pick: lace pleats) ----------
  const pt = (r, a) => [f(40 + Math.sin(a) * r), f(40 - Math.cos(a) * r)];
  function scallopEdge(n, rOut, bump) {
    let d = "";
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * TAU, a1 = ((i + 1) / n) * TAU, am = (a0 + a1) / 2;
      const [x0, y0] = pt(rOut - bump, a0), [x1, y1] = pt(rOut - bump, a1), [cx, cy] = pt(rOut + bump * 1.1, am);
      d += (i ? "" : `M${x0} ${y0}`) + `Q${cx} ${cy} ${x1} ${y1}`;
    }
    return d + "Z";
  }
  function lace({ paper, line, soft, hole, shadow }) {
    let pleat = "", holes = "";
    for (let i = 0; i < 40; i++) { const a = ((i + 0.25) / 40) * TAU, [x0, y0] = pt(24.5, a), [x1, y1] = pt(30, a); pleat += `M${x0} ${y0}L${x1} ${y1}`; }
    for (let i = 0; i < 20; i++) { const [x, y] = pt(32.6, ((i + 0.5) / 20) * TAU); holes += `<circle cx="${x}" cy="${y}" r="1.5" fill="${hole}" stroke="${line}" stroke-width=".8"/>`; }
    const shade = shadow ? `<path d="${scallopEdge(20, 37.5, 2.2)}" transform="translate(0 1.6)" fill="${shadow}"/>` : "";
    return `<svg class="doily" viewBox="0 0 80 80" overflow="visible" aria-hidden="true">${shade}<path d="${scallopEdge(20, 37.5, 2.2)}" fill="${paper}" stroke="${line}" stroke-width="1.3" stroke-linejoin="round"/>${holes}` +
      `<path d="${pleat}" stroke="${line}" stroke-width=".9" stroke-linecap="round"/><circle cx="40" cy="40" r="24.5" fill="${paper}" stroke="${line}" stroke-width="1.1"/>` +
      `<circle cx="40" cy="40" r="21.5" fill="none" stroke="${soft}" stroke-width="1" stroke-dasharray="1.6 2.2"/></svg>`;
  }
  const DOILY = lace({ paper: "#fffdf9", line: "#d6b89c", soft: "#ecdccb", hole: "#f7e6dc", shadow: "rgba(150,104,66,.16)" });
  // a cookie that came already in the box sits on a soft pink doily
  const DOILY_GIVEN = lace({ paper: "#ffe9ef", line: "#e3a9b9", soft: "#f2c6d2", hole: "#ffd3df", shadow: "rgba(150,104,66,.16)" });

  // ---------- the box: a folded bakery box, its card lid standing open behind (glow-up A, 2026-12-31) ----------
  // The lid has a tuck flap along its top, a baker's twine bow and a round seal sticker; the body has crease lines,
  // a shade end and a stamped heart; inside, the lining with a scalloped tissue edge folded over its rim.
  // Round 2 (Jaime's pick R, 2026-12-31): a cherry red box with a cream bow, and a warm cream inside (not pink),
  // so the red frames a cream interior that matches the bow and the wallpaper.
  const BOX = { body: "#c8343f", lining: "#fdf3e3", lid: "#d03a45", lidLine: "#e46a72", ribbon: "#fff3e2", ribbonEdge: O,
    bodyL: "#dc5862", bodyD: "#a52632", lidD: "#a92a35", crease: "#97202c", twine: "#fff6ea", loop: "#fff6ea",
    tissue: "#f6e4cb", side: "#f0dfc6", seal: "#c8343f" };
  // w, h: the box's size in px; top: room for the lid above the lining
  function boxShell(w, h, top) {
    const cx = w / 2, sx = cx + 60, sy = top / 2 + 4;
    let s = `<g class="lid-up">`;
    s += `<path d="M40 8 Q42 2 50 2 H${w - 50} Q${w - 42} 2 ${w - 40} 8 L${w - 38} 11 H38Z" fill="${BOX.bodyL}" stroke="${O}" stroke-width="2"/>`;   // the tuck flap
    s += `<path d="M18 ${top - 2} L32 10 H${w - 32} L${w - 18} ${top - 2} Z" fill="${BOX.lid}" stroke="${O}" stroke-width="2.5"/>`;
    s += `<path d="M${w - 40} 12 L${w - 26} ${top - 4}" stroke="${BOX.lidD}" stroke-width="6"/>`;                                   // shade side
    s += `<path d="M38 14 H${cx - 30}" stroke="${BOX.lidLine}" stroke-width="3"/>`;                                                  // lit edge
    s += `<path d="M33 13 H${w - 33}" stroke="${BOX.lidD}" stroke-width="1.4"/>`;                                                      // the fold crease
    // the baker's twine down the lid's middle, a bow on top, its tails hanging
    s += `<path d="M${cx} 10 V${top - 3}" stroke="${BOX.twine}" stroke-width="3"/>`;
    s += `<path d="M${cx} 12 q-14 -12 -18 -2 q2 8 18 2z M${cx} 12 q14 -12 18 -2 q-2 8 -18 2z" fill="${BOX.loop}" stroke="${O}" stroke-width="2"/>`;
    s += `<path d="M${cx - 2} 14 q-4 8 -10 10 M${cx + 2} 14 q5 7 9 12" fill="none" stroke="${BOX.twine}" stroke-width="2.4"/><circle cx="${cx}" cy="12" r="3" fill="${BOX.twine}" stroke="${O}" stroke-width="1.6"/>`;
    // a round seal sticker with a little drawn heart
    s += `<circle cx="${sx}" cy="${sy}" r="9" fill="#fffaf3" stroke="${O}" stroke-width="1.8"/><circle cx="${sx}" cy="${sy}" r="6.4" fill="none" stroke="${BOX.bodyD}" stroke-width="1.2" stroke-dasharray="1.6 1.6"/>` +
      `<path d="M${sx} ${sy + 3.6} q-5 -3.4 -4 -6 q1.6 -2.4 4 -.4 q2.4 -2 4 .4 q1 2.6 -4 6z" fill="${BOX.seal}"/>`;
    s += `</g>`;
    // the box's own flat shadow, then the body: card front, crease lines, a shade end, the cut edge on top
    s += `<rect x="0" y="${h - 4}" width="${w}" height="8" rx="4" fill="#e9d3bd"/>`;
    s += `<rect x="4" y="${top - 6}" width="${w - 8}" height="${h - top + 2}" rx="10" fill="${BOX.body}" stroke="${O}" stroke-width="2.5"/>`;
    s += `<path d="M${w - 14} ${top - 3} V${h - 7}" stroke="${BOX.bodyD}" stroke-width="10"/>`;
    s += `<path d="M16 ${top - 4} V${h - 6} M${w - 20} ${top - 4} V${h - 6}" stroke="${BOX.crease}" stroke-width="1.4"/>`;
    s += `<path d="M10 ${top - 3} H${w - 22}" stroke="${BOX.bodyL}" stroke-width="2.6"/>`;
    s += `<path d="M6 ${h - 18} q4 6 10 8" fill="none" stroke="${BOX.crease}" stroke-width="1.6"/>`;
    s += `<path d="M${cx} ${h - 3.4} q-5 -3 -4 -5.4 q1.4 -2 4 -.2 q2.6 -1.8 4 .2 q1 2.4 -4 5.4z" fill="none" stroke="${BOX.twine}" stroke-width="1.3"/>`;
    // the lining, and the tissue paper's scalloped edge folded over its rim
    s += `<rect x="12" y="${top + 1}" width="${w - 24}" height="${h - top - 14}" rx="7" fill="${BOX.lining}" stroke="${O}" stroke-width="2"/>`;
    let sc = `M14 ${top + 3}`;
    for (let x = 14; x < w - 14; x += 12) sc += ` q6 8 12 0`;
    s += `<path d="${sc} V${top + 1} H14Z" fill="${BOX.tissue}" stroke="#d9b98f" stroke-width="1.4"/>`;
    s += `<path d="M14 ${top + 10} V${h - 18} M${w - 14} ${top + 10} V${h - 18}" stroke="${BOX.side}" stroke-width="3"/>`;
    return `<svg class="shell" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`;
  }

  // ---------- the shelf: a glass-topped display case on an oak counter (glow-up A) ----------
  // sw x sh: the shelf's size; the case's back panel has class case-back (it tints while a cookie is dragged over)
  function displayCase(sw, sh) {
    const ty = sh - 20;   // the counter top's front edge
    let c = `<svg class="case" width="${f(sw)}" height="${f(sh + 6)}" viewBox="0 0 ${f(sw)} ${f(sh + 6)}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">`;
    c += `<rect class="case-back" x="6" y="2" width="${f(sw - 12)}" height="${f(ty - 2)}" rx="8" fill="#f9e7d9" stroke="${O}" stroke-width="2"/>`;
    c += `<rect class="case-mirror" x="10" y="8" width="${f(sw - 20)}" height="${f(Math.max(0, ty - 12))}" rx="5" fill="#f4dccb"/>`;
    c += `<path d="M22 ${f(ty - 8)} L44 10 M34 ${f(ty - 8)} L50 18 M${f(sw - 46)} ${f(ty - 8)} L${f(sw - 26)} 14" stroke="#fbeee4" stroke-width="3"/>`;
    c += `<rect x="2" y="-2" width="${f(sw - 4)}" height="7" rx="3.5" fill="#e3f1f1" stroke="${O}" stroke-width="2"/><path d="M12 1.4 h40 M${f(sw - 70)} 1.4 h22" stroke="#fffaf3" stroke-width="1.8"/>`;
    for (const x of [8, sw - 8]) c += `<rect x="${f(x - 5)}" y="-4" width="10" height="${f(ty + 6)}" rx="4" fill="#e8c069" stroke="${O}" stroke-width="2"/><path d="M${f(x - 1.6)} 2 V${f(ty - 2)}" stroke="#f6dc98" stroke-width="1.8"/><circle cx="${f(x)}" cy="-4" r="4.4" fill="#e8c069" stroke="${O}" stroke-width="1.8"/>`;
    // the oak counter: a lit top, a rounded nosing, the front board with a seam and its shade under
    c += `<rect x="-2" y="${f(ty - 4)}" width="${f(sw + 4)}" height="8" rx="3" fill="#f2cf9f" stroke="${O}" stroke-width="2"/>`;
    c += `<rect x="-2" y="${f(ty + 3)}" width="${f(sw + 4)}" height="17" rx="5" fill="#e9b98c" stroke="${O}" stroke-width="2"/>`;
    c += `<path d="M6 ${f(ty + 8)} H${f(sw - 6)}" stroke="#f3cfa6" stroke-width="2"/><path d="M4 ${f(ty + 15)} H${f(sw - 4)}" stroke="#d39d6c" stroke-width="2.4"/>`;
    c += `<path d="M${f(sw * .62)} ${f(ty + 4)} V${f(ty + 19)}" stroke="#d39d6c" stroke-width="1.6"/><path d="M40 ${f(ty + 11)} q10 -2 22 0 M${f(sw * .72)} ${f(ty + 11)} q12 -2 26 0" fill="none" stroke="#d6a26e" stroke-width="1.4"/>`;
    c += `<rect x="4" y="${f(ty + 21)}" width="${f(sw - 8)}" height="5" rx="2.5" fill="#ecc9b4"/>`;
    return c + `</svg>`;
  }

  // ---------- the wallpaper (round 2, Jaime's pick R): warm cream paper, a half-drop of little tone-on-tone cookie
  // rosettes with small red and pink hearts between; Make your own adds a cream dado rail at the display case's top
  // with a blush panelled wainscot under it (Orders keeps its own panelled counter instead)
  const WALL = { base: "#fbf3e6", ink: "#f3e3d1", ink2: "#fffaf3", heart: "#eca8aa", heart2: "#f4c6cb", rail: "#fffaf2",
    wain: "#f6d9d3", panel: "#fae7e2", pline: "#e2b3ab", pshade: "#ecc5be" };
  function paper(W, H, cy) {
    const P = WALL, tw = 76, th = 88;
    const med = (x, y) => `<g transform="translate(${x} ${y})">` +
      [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${f(Math.sin(i * Math.PI / 3) * 9.5)}" cy="${f(-Math.cos(i * Math.PI / 3) * 9.5)}" r="5" fill="${P.ink}"/>`).join("") +
      `<circle r="7.6" fill="${P.ink2}"/><circle r="7.6" fill="none" stroke="${P.ink}" stroke-width="1.2" stroke-dasharray="2 1.8"/>` +
      `<circle r="4" fill="${P.ink}"/><circle cx="-1.3" cy="-1.3" r="1" fill="${P.ink2}"/></g>`;
    const hrt = (x, y, c) => `<path transform="translate(${x} ${y}) scale(.62)" d="M0 7 C-9 1 -10 -5 -6 -8 C-3 -10 -1 -8 0 -6 C1 -8 3 -10 6 -8 C10 -5 9 1 0 7Z" fill="${c}"/>`;
    const sprig = (x, y) => `<path transform="translate(${x} ${y})" d="M-7 0 Q0 -4 7 0 Q0 4 -7 0Z" fill="${P.ink}"/>`;
    let g = `<defs><pattern id="cb-paper" width="${tw}" height="${th}" patternUnits="userSpaceOnUse" x="${f((W / 2 - tw / 2) % tw)}" y="6">` +
      med(tw / 2, th / 4) + med(0, th * .75) + med(tw, th * .75) +
      hrt(0, th / 4, P.heart) + hrt(tw, th / 4, P.heart) + hrt(tw / 2, th * .75, P.heart2) +
      sprig(tw / 4, th / 2) + sprig(tw * .75, th / 2) + sprig(tw / 4, 0) + sprig(tw * .75, 0) + sprig(tw / 4, th) + sprig(tw * .75, th) +
      `</pattern></defs><rect width="${W}" height="${H}" fill="url(#cb-paper)"/>`;
    // a cornice line at the very top
    g += `<rect x="-4" y="-4" width="${W + 8}" height="9" fill="${P.rail}" stroke="${O}" stroke-width="2"/><path d="M0 9 H${W}" stroke="${P.pline}" stroke-width="2" stroke-dasharray="2 4"/>`;
    const sh = document.getElementById("shelf");
    const dy = sh ? Math.round(sh.getBoundingClientRect().top + scrollY + 22) : 0;
    if (dy > 40 && cy > H - 24) {
      g += `<rect x="-4" y="${dy}" width="${W + 8}" height="${H + 4 - dy}" fill="${P.wain}"/>`;
      const np = Math.max(3, Math.round((W - 16) / 125)) | 1, pw = (W - 16) / np, y0 = dy + 18, hh = H + 4 - y0 - 14;
      if (hh > 20) for (let i = 0; i < np; i++) { const x = 8 + i * pw + 5, ww = pw - 10;
        g += `<rect x="${f(x)}" y="${y0}" width="${f(ww)}" height="${f(hh)}" rx="6" fill="${P.panel}" stroke="${P.pline}" stroke-width="2"/>` +
          `<path d="M${f(x + 4)} ${f(y0 + hh - 3)} H${f(x + ww - 4)} M${f(x + ww - 3)} ${y0 + 4} V${f(y0 + hh - 4)}" stroke="${P.pshade}" stroke-width="2.4"/>`; }
      g += `<rect x="-4" y="${dy - 5}" width="${W + 8}" height="10" rx="3" fill="${P.rail}" stroke="${O}" stroke-width="2"/><path d="M0 ${dy - 1} H${W}" stroke="${P.ink}" stroke-width="1.6"/>`;
    }
    return g;
  }

  // ---------- the counter: a panelled bakery counter with a cooling rack and a menu board (glow-up A) ----------
  // W x H: the page; cy: the counter's top (past H - 24 the counter and its props are left off)
  function wall(W, H, cy) {
    let g = `<svg class="wall" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">`;
    g += `<rect width="${W}" height="${H}" fill="${WALL.base}"/>` + paper(W, H, cy);
    if (cy > H - 24) return g + `</svg>`;
    g += `<rect x="-4" y="${cy}" width="${W + 8}" height="10" rx="3" fill="#f2cf9f" stroke="${O}" stroke-width="2.4"/><path d="M0 ${cy + 3} H${W}" stroke="#f8e0bb" stroke-width="2"/>`;
    g += `<rect x="-4" y="${cy + 10}" width="${W + 8}" height="${H - cy}" fill="${WALL.wain}" stroke="${O}" stroke-width="2.4"/>`;
    // raised panels on the counter front, about one per 125px, a cookie medallion on the middle one
    const np = Math.max(3, Math.round((W - 16) / 125)) | 1, pw = (W - 16) / np, hh = H - cy - 40;
    if (hh > 10) for (let i = 0; i < np; i++) { const x = 8 + i * pw + 5, y = cy + 20, ww = pw - 10;
      g += `<rect x="${f(x)}" y="${y}" width="${f(ww)}" height="${f(hh)}" rx="6" fill="${WALL.panel}" stroke="${WALL.pline}" stroke-width="2"/><path d="M${f(x + 4)} ${f(y + hh - 3)} H${f(x + ww - 4)} M${f(x + ww - 3)} ${y + 4} V${f(y + hh - 4)}" stroke="${WALL.pshade}" stroke-width="2.4"/>`; }
    const mdx = W / 2, mdy = cy + 10 + (H - cy - 24) / 2;
    if (H - cy >= 60) g += `<circle cx="${f(mdx)}" cy="${f(mdy)}" r="17" fill="#fffaf3" stroke="${O}" stroke-width="2"/><circle cx="${f(mdx)}" cy="${f(mdy)}" r="13" fill="none" stroke="#e88aa6" stroke-width="2" stroke-dasharray="3 2.4"/>` +
      `<circle cx="${f(mdx)}" cy="${f(mdy)}" r="7.5" fill="#eec17f" stroke="${O}" stroke-width="1.6"/><circle cx="${f(mdx - 2.4)}" cy="${f(mdy - 1.6)}" r="1.3" fill="#8a5a3c"/><circle cx="${f(mdx + 2.6)}" cy="${f(mdy + 1)}" r="1.3" fill="#8a5a3c"/><circle cx="${f(mdx - .4)}" cy="${f(mdy + 3.2)}" r="1.1" fill="#8a5a3c"/>`;
    g += `<rect x="-4" y="${H - 14}" width="${W + 8}" height="18" fill="#e9b98c" stroke="${O}" stroke-width="2.4"/>`;
    // the cooling rack on the counter, left: a wire grid on little legs, three plain shortbread rounds cooling
    const rx0 = 14, rx1 = 124, ry = cy - 10;
    g += `<rect x="${rx0 + 2}" y="${cy - 2}" width="${rx1 - rx0}" height="4" rx="2" fill="#e5b98f"/>`;
    for (const x of [rx0 + 6, rx1 - 6]) g += `<path d="M${x} ${ry + 2} V${cy}" stroke="${O}" stroke-width="2"/>`;
    g += `<rect x="${rx0}" y="${ry - 2}" width="${rx1 - rx0}" height="5" rx="2.5" fill="#d7d4d8" stroke="${O}" stroke-width="2"/>`;
    for (let x = rx0 + 8; x < rx1 - 4; x += 8) g += `<path d="M${x} ${ry - 1} V${ry + 2}" stroke="#a9a4ad" stroke-width="1.2"/>`;
    for (const [x, c1] of [[rx0 + 20, "#eec17f"], [rx0 + 55, "#e8b26c"], [rx0 + 90, "#eec17f"]]) g += `<ellipse cx="${x}" cy="${ry - 5}" rx="14" ry="5" fill="${c1}" stroke="${O}" stroke-width="1.8"/><ellipse cx="${x}" cy="${ry - 6.4}" rx="8" ry="2.4" fill="#f5d39f"/><path d="M${x - 4} ${ry - 6} h2 M${x + 2} ${ry - 7} h2" stroke="#c98f4f" stroke-width="1.2"/>`;
    // a little standing menu board on the counter, right: a wooden frame, a cream card with three drawn treats
    const mx = W - 74, mw = 60, mt = cy - 58;
    g += `<path d="M${mx + 8} ${cy} L${mx + 14} ${mt + 40} M${mx + mw - 8} ${cy} L${mx + mw - 14} ${mt + 40}" stroke="#b9825a" stroke-width="3"/>`;
    g += `<rect x="${mx}" y="${mt}" width="${mw}" height="46" rx="5" fill="#c99560" stroke="${O}" stroke-width="2.2"/><rect x="${mx + 5}" y="${mt + 5}" width="${mw - 10}" height="36" rx="2.5" fill="#fff4e8" stroke="${O}" stroke-width="1.4"/>`;
    g += `<path d="M${mx + 2} ${mt + 2} h8" stroke="#e0b07c" stroke-width="1.6"/>`;
    for (let i = 0; i < 3; i++) { const y = mt + 12 + i * 10;
      g += [`<circle cx="${mx + 13}" cy="${y}" r="3.4" fill="#eec17f" stroke="${O}" stroke-width="1.1"/>`, `<path d="M${mx + 13} ${y + 3} q-5 -3 -4 -6 q1.6 -2.4 4 -.4 q2.4 -2 4 .4 q1 2.6 -4 6z" fill="#e88aa6" stroke="${O}" stroke-width="1.1"/>`, `<circle cx="${mx + 13}" cy="${y}" r="3.4" fill="#8a5a3c" stroke="${O}" stroke-width="1.1"/>`][i] +
        `<path d="M${mx + 20} ${y} H${mx + mw - 12}" stroke="#c9a58a" stroke-width="1.6" stroke-dasharray="${["14 2", "10 3", "16 2"][i]}"/>`; }
    g += `<rect x="${mx + mw / 2 - 7}" y="${mt - 6}" width="14" height="7" rx="2" fill="#f3b3c6" stroke="${O}" stroke-width="1.4"/>`;
    return g + `</svg>`;
  }
  // the closed lid and its ribbon, laid over the box at the win
  function lidClosed(w, h) {
    const cx = w / 2, cy = h / 2;
    return `<svg class="lid-shut" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <rect class="lid-top" x="2" y="2" width="${w - 4}" height="${h - 4}" rx="16" fill="${BOX.lid}" stroke="${O}" stroke-width="2.5"/>
      <rect x="14" y="14" width="${w - 28}" height="${h - 28}" rx="10" fill="none" stroke="${BOX.lidLine}" stroke-width="4"/>
      <g class="rb-band"><rect x="${cx - 9}" y="3.5" width="18" height="${h - 7}" fill="${BOX.ribbon}"/><rect x="3.5" y="${cy - 9}" width="${w - 7}" height="18" fill="${BOX.ribbon}"/>
      <path d="M${cx - 9} 3.5 V${h - 3.5} M${cx + 9} 3.5 V${h - 3.5} M3.5 ${cy - 9} H${w - 3.5} M3.5 ${cy + 9} H${w - 3.5}" stroke="${O}" stroke-width="2" fill="none"/></g>
    </svg>`;
  }
  // the bow, drawn on its own so it can pop in last
  const BOW = `<svg class="bow" viewBox="0 0 100 70" aria-hidden="true">
    <path d="M50 36 L30 66 L40 64 L44 72 L52 40 Z M50 36 L70 66 L60 64 L56 72 L48 40 Z" fill="${BOX.ribbon}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M50 34 C38 14 12 6 10 22 C8 38 34 42 50 36 Z" fill="${BOX.ribbon}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M50 34 C62 14 88 6 90 22 C92 38 66 42 50 36 Z" fill="${BOX.ribbon}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M22 22 C28 20 36 24 42 30 M78 22 C72 20 64 24 58 30" stroke="#e2c4a2" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="42" y="26" width="16" height="16" rx="6" fill="${BOX.ribbon}" stroke="${O}" stroke-width="2.5"/></svg>`;

  // ---------- clue pictures ----------
  const op = {
    left: `<svg class="op" viewBox="0 0 16 16"><path d="M11 3.5 L5 8 L11 12.5" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    above: `<svg class="op" viewBox="0 0 16 16"><path d="M3.5 11 L8 5 L12.5 11" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    next: `<svg class="op" viewBox="0 0 16 16"><path d="M3 8 H13 M8 3 V13" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    not: `<svg class="op" viewBox="0 0 16 16"><path d="M4 4 L12 12 M12 4 L4 12" fill="none" stroke="#e0607c" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    same: `<svg class="op" viewBox="0 0 16 16"><path d="M3.5 6 H12.5 M3.5 10 H12.5" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    touch: `<svg class="op" viewBox="0 0 16 16"><path d="M2.5 8 H7 M9 8 H13.5" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/><circle cx="8" cy="8" r="1.4" fill="${O}"/></svg>`,
  };
  // ---------- clue signs (Jaime's pick B): a plain picture for each kind of clue, with no real cookies drawn,
  // so the card never gives the answer away. Spot, row and column clues use the little box maps instead.
  const DOUGH = "#f8d7a4", PINK = "#ffadc9", TRACK = "#d9b59a";
  const dot = (x, y, fill = DOUGH) => `<circle cx="${x}" cy="${y}" r="6.2" fill="${fill}" stroke="${O}" stroke-width="2"/>`;
  const sgn = (inner) => `<svg class="sign" viewBox="0 0 50 28" aria-hidden="true">${inner}</svg>`;
  const arrow = (x0, y0, x1, y1) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 5, p = (d) => `${f(x1 - h * Math.cos(a + d))} ${f(y1 - h * Math.sin(a + d))}`;
    return `<path d="M${x0} ${y0} L${x1} ${y1} M${p(0.6)} L${x1} ${y1} L${p(-0.6)}" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`; };
  const cross = (x, y) => `<path d="M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}" stroke="#e0607c" stroke-width="2.4" stroke-linecap="round"/>`;
  const SIGN = {
    left: sgn(dot(36, 14, PINK) + arrow(26, 14, 7, 14)),
    above: sgn(dot(25, 20, PINK) + arrow(25, 11, 25, 1.5)),
    justleft: sgn(dot(19, 15) + dot(31.4, 15, PINK) + arrow(30, 4.5, 20, 4.5)),
    next: sgn(dot(19, 14) + dot(31.4, 14)),
    notnext: sgn(dot(10, 14) + cross(25, 14) + dot(40, 14)),
    between: sgn(dot(12, 14) + dot(38, 14) + dot(25, 14, PINK) + `<path d="M3 4 H47 M3 24 H47" stroke="${TRACK}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="1 3.2"/>`),
    samerow: sgn(`<path d="M4 20 H46" stroke="${TRACK}" stroke-width="2.4" stroke-linecap="round"/>` + dot(15, 13) + dot(35, 13)),
    samecol: sgn(`<path d="M32 2 V26" stroke="${TRACK}" stroke-width="2.4" stroke-linecap="round"/>` + dot(24, 7.5) + dot(24, 20.5)),
  };
  SIGN.apart = SIGN.notnext; SIGN.grouprow = SIGN.samerow;

  // a tiny map of the box with some spots coloured in
  function mini(r, c, cells, no) {
    const s = 7, g = 1.6, W = c * s + (c - 1) * g + 4, H = r * s + (r - 1) * g + 4;
    let out = `<svg class="mini${no ? " no" : ""}" viewBox="0 0 ${f(W)} ${f(H)}" style="width:${f(W * 1.15)}px;height:${f(H * 1.15)}px" aria-hidden="true"><rect x=".8" y=".8" width="${f(W - 1.6)}" height="${f(H - 1.6)}" rx="2.4" fill="#fffaf3" stroke="${O}" stroke-width="1.1"/>`;
    for (let i = 0; i < r * c; i++) {
      const x = 2 + (i % c) * (s + g), y = 2 + Math.floor(i / c) * (s + g), on = cells.includes(i);
      out += `<rect x="${f(x)}" y="${f(y)}" width="${s}" height="${s}" rx="1.6" fill="${on ? (no ? "#ffd0db" : "#ffadc9") : "#f1e4d8"}"${on ? ` stroke="${O}" stroke-width=".8"` : ""}/>`;
    }
    if (no) out += `<path d="M2 2 L${f(W - 2)} ${f(H - 2)}" stroke="#e0607c" stroke-width="1.4" stroke-linecap="round"/>`;
    return out + "</svg>";
  }
  const status = {
    ok: `<svg class="st" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11" fill="#c9f0cf" stroke="${O}" stroke-width="2"/><path d="M7.6 13.4l3.6 3.6 7.2-7.8" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    bad: `<svg class="st" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11" fill="#ffc6d6" stroke="${O}" stroke-width="2"/><path d="M7.6 14.2 q2.7-3 5.4 0 t5.4 0" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    open: `<svg class="st" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="10" fill="none" stroke="#c9ad95" stroke-width="2" stroke-dasharray="3 3.4"/></svg>`,
  };

  // ---------- small bits ----------
  const ORN = () => cookie({ s: "heart", f: "sprinkle" }, "ck orn-ck");
  const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2C6 16.4 3.4 13.4 3.4 10a4.3 4.3 0 0 1 8.6-1.4A4.3 4.3 0 0 1 20.6 10c0 3.4-2.6 6.4-8.6 10.2Z" fill="#ffadc9" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></svg>`;
  const BOXICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2.4" fill="#dc5862" stroke="${O}" stroke-width="1.8"/><path d="M2.4 8 L4.4 4 H19.6 L21.6 8 Z" fill="#c8343f" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 8 V20" stroke="#fff3e2" stroke-width="3"/></svg>`;

  return { NAME, TAG, O, cookie, DOILY, DOILY_GIVEN, SIGN, boxShell, displayCase, wall, lidClosed, BOW, op, mini, status, ORN, HEART, BOXICON };
})();
