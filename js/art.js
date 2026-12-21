// Cookie Box art: everything drawn lives here, so a theme can drop in later. The cookies themselves are
// Cookie Rush's (js/cookies.js, outline recoloured to the house brown). Box, shelf and counter are placeholders.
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
      cache[id] = Art.cookie(shape, { size: 60, deco: D ? D.deco : undefined }).replace(/ width="60" height="60"/, "");
    }
    // ids inside each cookie (clip paths) must be unique on the page
    const n = ++uid;
    return cache[id].replace("<svg ", `<svg class="${cls}" aria-hidden="true" `).replace(/id="([^"]+)"/g, `id="$1_${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1_${n})`);
  }
  let uid = 0;

  // ---------- the paper doily under each spot: three designs, picked with the doily button (just for looks) ----------
  const PAPER = "#fffdf9", LINE = "#dcc0a6", SOFT = "#ecdccb", HOLE = "#f7e6dc";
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
  const pleats = (n, r0, r1, off = 0, w = 0.9) => {
    let d = "";
    for (let i = 0; i < n; i++) { const a = ((i + off) / n) * TAU, [x0, y0] = pt(r0, a), [x1, y1] = pt(r1, a); d += `M${x0} ${y0}L${x1} ${y1}`; }
    return `<path d="${d}" stroke="${LINE}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  const holeRing = (n, r, rr, off = 0, fill = HOLE) => Array.from({ length: n }, (_, i) => { const [x, y] = pt(r, ((i + off) / n) * TAU); return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${fill}" stroke="${LINE}" stroke-width=".8"/>`; }).join("");
  const petal = (r, a, len, w) => { const [x0, y0] = pt(r - len / 2, a), [x1, y1] = pt(r + len / 2, a), [lx, ly] = pt(r, a - w), [rx, ry] = pt(r, a + w);
    return `<path d="M${x0} ${y0}Q${lx} ${ly} ${x1} ${y1}Q${rx} ${ry} ${x0} ${y0}Z" fill="${HOLE}" stroke="${LINE}" stroke-width=".8"/>`; };
  const heartCut = (x, y, s, a) => `<path transform="translate(${x} ${y}) rotate(${f(a * 180 / Math.PI)}) scale(${s})" d="M0 2.2C-2.4 .6-3.2-.6-3.2-1.6a1.6 1.6 0 0 1 3.2-.4 1.6 1.6 0 0 1 3.2.4c0 1-.8 2.2-3.2 3.8Z" fill="${HOLE}" stroke="${LINE}" stroke-width="${f(.8 / s)}"/>`;
  const wrapD = (inner) => `<svg class="doily" viewBox="0 0 80 80" aria-hidden="true">${inner}</svg>`;
  const DOILIES = {
    // A: lace pleats. Scalloped edge, a ring of punched holes, pleats out from the middle.
    lace: { name: "Lace pleats", svg: wrapD(`<path d="${scallopEdge(20, 37.5, 2.2)}" fill="${PAPER}" stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"/>` + holeRing(20, 32.6, 1.5, 0.5) +
      pleats(40, 24.5, 30, 0.25) + `<circle cx="40" cy="40" r="24.5" fill="${PAPER}" stroke="${LINE}" stroke-width="1.1"/>` +
      `<circle cx="40" cy="40" r="21.5" fill="none" stroke="${SOFT}" stroke-width="1" stroke-dasharray="1.6 2.2"/>`) },
    // B: rosette. Two rows of scallops with petal cut-outs, fine pleats inside.
    rosette: { name: "Rosette", svg: wrapD(`<path d="${scallopEdge(16, 37.5, 2.6)}" fill="${PAPER}" stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"/>` +
      Array.from({ length: 16 }, (_, i) => petal(31.6, ((i + .5) / 16) * TAU, 7, .09)).join("") +
      `<path d="${scallopEdge(24, 27.6, 1.4)}" fill="${PAPER}" stroke="${LINE}" stroke-width="1"/>` + pleats(24, 22.5, 26, 0) +
      `<circle cx="40" cy="40" r="22.5" fill="${PAPER}" stroke="${LINE}" stroke-width="1.1"/>` + holeRing(24, 19.6, 0.7, 0, SOFT)) },
    // C: little hearts. Scalloped lace with a ring of heart cut-outs and pleats between.
    hearts: { name: "Little hearts", svg: wrapD(`<path d="${scallopEdge(24, 37.5, 1.9)}" fill="${PAPER}" stroke="${LINE}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<circle cx="40" cy="40" r="34.3" fill="none" stroke="${SOFT}" stroke-width="1" stroke-dasharray="1.4 2"/>` +
      Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU, [x, y] = pt(30.2, a); return heartCut(x, y, .95, a); }).join("") +
      pleats(12, 24.5, 34, 0.5, 1) + `<circle cx="40" cy="40" r="24.5" fill="${PAPER}" stroke="${LINE}" stroke-width="1.1"/>`) },
  };
  const DOILY_ORDER = ["lace", "rosette", "hearts"];
  let doilyStyle = "lace";
  const setDoily = (k) => { if (DOILIES[k]) doilyStyle = k; };
  // the doily button's drawn icon: a little scalloped doily in the house outline
  const DOILY_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true">` +
    `<g transform="translate(12 12) scale(.27) translate(-40 -40)"><path d="${scallopEdge(12, 37.5, 3.4)}" fill="#fffdf9" stroke="${O}" stroke-width="6.6" stroke-linejoin="round"/>` +
    `<circle cx="40" cy="40" r="19" fill="#ffd6e2" stroke="${O}" stroke-width="5.4"/>${Array.from({ length: 12 }, (_, i) => { const [x, y] = pt(29.5, ((i + .5) / 12) * TAU); return `<circle cx="${x}" cy="${y}" r="2.6" fill="${O}"/>`; }).join("")}</g></svg>`;

  // ---------- the box: an open bakery box, lid flipped up behind ----------
  const BOX = { body: "#ffd6e2", lining: "#fff4ee", lid: "#ffc9d9", lidLine: "#ffe3ec", ribbon: "#f08aa6", ribbonEdge: O };
  // w, h: the box's size in px; top: room for the lid above the lining
  function boxShell(w, h, top) {
    return `<svg class="shell" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <g class="lid-up"><path d="M${16} ${top - 2} L${28} 2 H${w - 28} L${w - 16} ${top - 2} Z" fill="${BOX.lid}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M${42} 10 H${w - 42}" stroke="${BOX.lidLine}" stroke-width="5" stroke-linecap="round"/></g>
      <rect x="4" y="${top - 6}" width="${w - 8}" height="${h - top + 2}" rx="14" fill="${BOX.body}" stroke="${O}" stroke-width="2.5"/>
      <rect x="12" y="${top + 1}" width="${w - 24}" height="${h - top - 14}" rx="9" fill="${BOX.lining}" stroke="${O}" stroke-width="2"/>
    </svg>`;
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
    <path d="M22 22 C28 20 36 24 42 30 M78 22 C72 20 64 24 58 30" stroke="#d96a8a" stroke-width="2" fill="none" stroke-linecap="round"/>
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
  const BOXICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2.4" fill="#ffd6e2" stroke="${O}" stroke-width="1.8"/><path d="M2.4 8 L4.4 4 H19.6 L21.6 8 Z" fill="#ffc9d9" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 8 V20" stroke="#f08aa6" stroke-width="3"/></svg>`;

  return { NAME, TAG, O, cookie, get DOILY() { return DOILIES[doilyStyle].svg; }, DOILIES, DOILY_ORDER, setDoily, get doilyStyle() { return doilyStyle; }, DOILY_ICON, boxShell, lidClosed, BOW, op, mini, status, ORN, HEART, BOXICON };
})();
