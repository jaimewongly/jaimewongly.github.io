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
  function lace({ paper, line, soft, hole }) {
    let pleat = "", holes = "";
    for (let i = 0; i < 40; i++) { const a = ((i + 0.25) / 40) * TAU, [x0, y0] = pt(24.5, a), [x1, y1] = pt(30, a); pleat += `M${x0} ${y0}L${x1} ${y1}`; }
    for (let i = 0; i < 20; i++) { const [x, y] = pt(32.6, ((i + 0.5) / 20) * TAU); holes += `<circle cx="${x}" cy="${y}" r="1.5" fill="${hole}" stroke="${line}" stroke-width=".8"/>`; }
    return `<svg class="doily" viewBox="0 0 80 80" aria-hidden="true"><path d="${scallopEdge(20, 37.5, 2.2)}" fill="${paper}" stroke="${line}" stroke-width="1.3" stroke-linejoin="round"/>${holes}` +
      `<path d="${pleat}" stroke="${line}" stroke-width=".9" stroke-linecap="round"/><circle cx="40" cy="40" r="24.5" fill="${paper}" stroke="${line}" stroke-width="1.1"/>` +
      `<circle cx="40" cy="40" r="21.5" fill="none" stroke="${soft}" stroke-width="1" stroke-dasharray="1.6 2.2"/></svg>`;
  }
  const DOILY = lace({ paper: "#fffdf9", line: "#dcc0a6", soft: "#ecdccb", hole: "#f7e6dc" });
  // a cookie that came already in the box sits on a soft pink doily
  const DOILY_GIVEN = lace({ paper: "#ffe9ef", line: "#e3a9b9", soft: "#f2c6d2", hole: "#ffd3df" });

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
  const BOXICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2.4" fill="#ffd6e2" stroke="${O}" stroke-width="1.8"/><path d="M2.4 8 L4.4 4 H19.6 L21.6 8 Z" fill="#ffc9d9" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 8 V20" stroke="#f08aa6" stroke-width="3"/></svg>`;

  return { NAME, TAG, O, cookie, DOILY, DOILY_GIVEN, SIGN, boxShell, lidClosed, BOW, op, mini, status, ORN, HEART, BOXICON };
})();
