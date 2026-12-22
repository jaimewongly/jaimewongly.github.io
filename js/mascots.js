// eye rings: a cream oval behind every open eye, as Tumble has (Jaime, 2026-12-21)
// Shared mascot body (Mabel's body from Parcel Post): every animal mascot is drawn on it, keeping its own
// head, face, colours and accessories. Approved by Jaime on the mascot consistency sheet (2026-12-20).
// House style and the neck rule: see house-style.md in the notes folder. Generated from the sheet source; keep in step.
(function () {
  "use strict";
  const O = "#7a4e32", CH = "#ffb0c0", SW = 5;
  let uid = 0;
  const id = (p) => p + (++uid);
  // mirror an "x,y" path across the centre line
  const mir = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
  const both = (d) => [d, mir(d)];

  // ---- Mabel's body, exactly ----
  const BODY = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z";
  const ARM_R = "M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z";
  const ARM_L = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z";
  const HEAD = "M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z";
  // The head is 92% of the house width about its centre line (x 100): Jaime's pick for Capy (2026-12-22), as in the
  // dress-up closet. Everything drawn with the head (ears, face, hat) narrows with it; the body stays house size.
  const RAISE = 80, UP = 6, HEAD_W = 0.92, HU = `transform="translate(0,-${UP}) translate(100,0) scale(${HEAD_W},1) translate(-100,0)"`;
  const joint = (cx) => `M${cx - 11},168 C${cx - 11},162 ${cx - 6},157 ${cx},157 C${cx + 6},157 ${cx + 11},162 ${cx + 11},168 C${cx + 11},174 ${cx + 6},179 ${cx},179 C${cx - 6},179 ${cx - 11},174 ${cx - 11},168 Z`;
  // paw and foot tips (clipped inside arms / body), for animals with darker paws
  const PAW_R = `<ellipse cx="160" cy="203" rx="13" ry="11"/>`, PAW_L = `<ellipse cx="40" cy="203" rx="13" ry="11"/>`;
  const FEET = `<path d="M50,222 C58,214 92,214 100,226 L100,250 L50,250 Z M150,222 C142,214 108,214 100,226 L100,250 L150,250 Z"/>`;

  // ---- face pieces (in head space, before the UP shift is applied by the caller) ----
  const eyes = (o = {}) => {
    const y = o.ey || 113, dx = o.edx || 22;
    if (o.happy) return (o.brow ? `<ellipse cx="${100 - dx}" cy="${y - 27}" rx="6.5" ry="3.6" fill="${o.brow}"/><ellipse cx="${100 + dx}" cy="${y - 27}" rx="6.5" ry="3.6" fill="${o.brow}"/>` : "") + `<path d="M${100 - dx - 8},${y + 1} Q${100 - dx},${y - 9} ${100 - dx + 8},${y + 1} M${100 + dx - 8},${y + 1} Q${100 + dx},${y - 9} ${100 + dx + 8},${y + 1}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
    // brows and lashes (Jaime, 2026-12-22): o.brow = a colour for soft oval brows 26 above the eye's centre (while worried,
    // tipped up at the inner ends); o.lash = one lash at each eye's outer top corner, tucked behind the eye's white ring
    const cy = y - 1, lash = o.lash ? `<path d="M${100 - dx - 3.98},${cy - 5.81} L${100 - dx - 11.91},${cy - 8.86} M${100 + dx + 3.98},${cy - 5.81} L${100 + dx + 11.91},${cy - 8.86}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>` : "";
    const tilt = o.worried ? 20 : 0, by = cy - 26 - (o.worried ? 1 : 0);   // worried: the same ovals, inner ends tipped up
    const brow = o.brow ? `<ellipse cx="${100 - dx}" cy="${by}" rx="6.5" ry="3.6" fill="${o.brow}" transform="rotate(${-tilt} ${100 - dx} ${by})"/><ellipse cx="${100 + dx}" cy="${by}" rx="6.5" ry="3.6" fill="${o.brow}" transform="rotate(${tilt} ${100 + dx} ${by})"/>` : "";
    return brow + lash + `<ellipse cx="${100 - dx}" cy="${y - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 - dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/>` +
      `<circle cx="${100 - dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/><circle cx="${100 + dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/>`;
  };
  const cheeks = (y = 132, dx = 40) => `<ellipse cx="${100 - dx}" cy="${y}" rx="11" ry="6.5" fill="${CH}"/><ellipse cx="${100 + dx}" cy="${y}" rx="11" ry="6.5" fill="${CH}"/>`;
  let MOOD = "idle";
  const wMouth = (y = 134, open) => MOOD === "worried" ? `<ellipse cx="100" cy="${y + 3}" rx="3.6" ry="4.2" fill="${O}"/>` : open ? `<path d="M90,${y + 1} Q100,${y + 14} 110,${y + 1} Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
    : `<path d="M91,${y} Q95.5,${y + 5} 100,${y} Q104.5,${y + 5} 109,${y}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const triNose = (y = 122, fill = O) => `<path d="M94,${y} Q100,${y - 3} 106,${y} Q104,${y + 6} 100,${y + 7} Q96,${y + 6} 94,${y} Z" fill="${fill}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;

  // ---- the builder ----
  // s: { fur, ears:[paths], earIn:svg, headFill, headPatch:svg (clipped to head), face(o):svg, hat:svg, body:svg (clipped to body+arms),
  //      neck:svg (over body, under head), tail:svg (behind), paws, feet, belly, item:svg (in the right paw), extraParts:[paths] }
  // build(spec, "idle" | "tada", { mood: "idle"|"happy"|"worried", vb, attrs, size, noItem, hatExtra, hooks })
  // hooks (for games that animate parts): { root, earL, earR, arm } each "class" or ["class", [x, y] pivot].
  // Hooked ears / raised arm are drawn as their own stroke and fill layers (stroke under the body's stroke, fill over
  // it), which joins them exactly like the one-silhouette union, but lets them move.
  function build(s, pose, opt = {}) {
    const up = pose === "tada", mood = opt.mood || "idle", hk = opt.hooks || {};
    const vb = (opt.vb || "0 -40 200 290").split(" ").map(Number);
    const tfL = up ? `transform="rotate(${RAISE} 64 182)"` : "";
    const ears = s.ears || [];
    const earSep = !!(hk.earL && ears.length === 2), armSep = !!(hk.arm && up);
    const parts = [...(earSep ? [] : ears.map((d) => [d, 1])), [BODY], ...(up ? [[joint(76)]] : []), ...(armSep ? [] : [[ARM_L, 0, tfL]]), [ARM_R], [s.head || HEAD, 1], ...(s.extra || []).map((d) => [d, 1])];
    const P = ([d, u, tf]) => `<path d="${d}"${u ? " " + HU : ""}${tf ? " " + tf : ""}/>`;
    const hook = (h) => { if (!h) return ""; const [c, pv] = Array.isArray(h) ? h : [h]; return ` class="${c}"` + (pv ? ` style="transform-box:view-box;transform-origin:${+(pv[0] - vb[0]).toFixed(1)}px ${+(pv[1] - vb[1]).toFixed(1)}px"` : ""); };
    const strokeG = (inner) => `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">${inner}</g>`;
    const bc = id("bc"), hc = id("hc"), ac = id("ac");
    const size = opt.size ? ` width="${opt.size}" height="${+(opt.size * vb[3] / vb[2]).toFixed(1)}"` : "";
    let o = `<svg viewBox="${vb.join(" ")}" xmlns="http://www.w3.org/2000/svg"${size}${opt.attrs ? " " + opt.attrs : ""}><style>.mk-nk *{fill:#fff!important;stroke:#fff!important}</style>`;
    o += `<defs><clipPath id="${bc}"><path d="${BODY}"/>${armSep ? "" : `<path d="${ARM_L}" ${tfL}/>`}<path d="${ARM_R}"/>${up ? `<path d="${joint(76)}"/>` : ""}</clipPath>` +
      `<clipPath id="${hc}"><path d="${s.head || HEAD}" ${HU}/></clipPath>${armSep ? `<clipPath id="${ac}"><path d="${ARM_L}" ${tfL}/></clipPath>` : ""}</defs>`;
    o += `<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>`;
    o += `<g${hook(hk.root)}>`;
    o += typeof s.tail === "function" ? s.tail(opt) : (s.tail || "");
    if (earSep) o += `<g${hook(hk.earL)}>${strokeG(P([ears[0], 1]))}</g><g${hook(hk.earR)}>${strokeG(P([ears[1], 1]))}</g>`;
    if (armSep) o += `<g${hook(hk.arm)}>${strokeG(P([ARM_L, 0, tfL]))}</g>`;
    o += strokeG(parts.map(P).join(""));
    if (earSep) o += `<g${hook(hk.earL)}><path d="${ears[0]}" fill="${s.fur}" ${HU}/><g ${HU}>${s.earInL || ""}</g></g><g${hook(hk.earR)}><path d="${ears[1]}" fill="${s.fur}" ${HU}/><g ${HU}>${s.earInR || ""}</g></g>`;
    if (armSep) o += `<g${hook(hk.arm)}><path d="${ARM_L}" fill="${s.fur}" ${tfL}/>${s.paws ? `<g clip-path="url(#${ac})"><g fill="${s.paws}" ${tfL}>${PAW_L}</g></g>` : ""}</g>`;
    o += `<g fill="${s.fur}">` + parts.map(P).join("") + `</g>`;
    if (s.headFill) o += `<path d="${s.head || HEAD}" fill="${s.headFill}" ${HU}/>`;
    // body markings: belly, paws, feet, clothes (all clipped inside the body and arms)
    let b = "";
    if (s.belly) b += `<ellipse cx="100" cy="204" rx="${s.bellyRx || 24}" ry="${s.bellyRy || 24}" fill="${s.belly}"/>`;
    if (s.paws) b += `<g fill="${s.paws}">${armSep ? "" : `<g ${tfL}>${PAW_L}</g>`}${PAW_R}</g>`;
    if (s.feet) b += `<g fill="${s.feet}">${FEET}</g>`;
    b += s.body || "";
    o += `<g clip-path="url(#${bc})">${b}</g>`;
    o += s.neck || "";
    // the head again on top, so collars and straps tuck under it
    o += `<path d="${s.head || HEAD}" fill="${s.headFill || s.fur}" ${HU}/>`;
    // NECK RULE (house-style.md): the head's own outline passes over anything at the neck, as one line at the normal
    // weight on the head's bottom edge: a double-width stroke clipped to outside the head, masked to the accessory
    // (or, for narrow straps, the whole lower head outline: fullChin).
    // Round 7: every mascot gets this chin line, also those with nothing at the neck (they use the whole lower
    // head outline, like fullChin), so the head always reads as sitting on top of the body.
    {
      const full = s.fullChin || !s.neck;
      const nm = id("nm"), oc = id("oh"), hd = s.head || HEAD;
      const hdUp = hd.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${x},${+(y - UP).toFixed(1)}`);
      o += `<defs><mask id="${nm}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="380"><g class="mk-nk">${s.neck || ""}</g></mask>` +
        `<clipPath id="${oc}"><path d="M-60,-60 H260 V320 H-60 Z ${hdUp}" clip-rule="evenodd"/></clipPath>` +
        (full ? `<clipPath id="${oc}l"><rect x="-60" y="120" width="320" height="200"/></clipPath>` : "") + `</defs>` +
        `<g clip-path="url(#${oc})"><g${full ? ` clip-path="url(#${oc}l)"` : ""}><path d="${hd}" fill="none" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" ${HU}${full ? "" : ` mask="url(#${nm})"`}/></g></g>`;
    }
    if (!earSep) o += `<g ${HU}>${s.earIn || ""}</g>`;
    if (s.headPatch) o += `<g clip-path="url(#${hc})"><g ${HU}>${s.headPatch}</g></g>`;
    MOOD = mood;
    const fo = { happy: false, open: up || mood === "happy", worried: mood === "worried" };
    let face = s.face(fo);
    MOOD = "idle";
    if (fo.worried && s.brow && !s.ovalBrows) { const [dx, y] = s.brow; face += `<path d="M${100 - dx - 9},${y - 3} L${100 - dx + 6},${y - 8} M${100 + dx + 9},${y - 3} L${100 + dx - 6},${y - 8}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`; }
    o += `<g ${HU}>${face}${s.faceExtra || ""}${s.hat || ""}${opt.hatExtra || ""}</g>`;
    if (!opt.noItem) o += typeof s.item === "function" ? s.item(opt) : (s.item || "");
    if (s.over) o += s.over(up, opt);
    o += `</g></svg>`;
    const suf = "_" + id("d");
    const ids = [...new Set([...o.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))];
    for (const k of ids) o = o.split(`id="${k}"`).join(`id="${k}${suf}"`).split(`url(#${k})`).join(`url(#${k}${suf})`);
    return o;
  }

  // an apron that ends above the leg split, so it reads as one apron (not overalls), with its own hem outline
  const apron = (fill, inner = "", hem = "") => {
    const d = "M70,172 H130 L135,212 Q100,222 65,212 Z", c = id("ap");
    return `<defs><clipPath id="${c}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${fill}"/><g clip-path="url(#${c})">${inner}${hem}</g><path d="${d}" fill="none" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`;
  };
  // two straps from the apron bib up under the chin, each outlined
  const straps = (c) => `<path d="M77,174 L80,150 M123,174 L120,150" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M77,174 L80,150 M123,174 L120,150" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
  // Cookie Rush's wavy-edged "scallop" biscuit, with its ring of pressed dots
  const biscuit = (cx, cy, R) => {
    let d = "";
    for (let i = 0; i <= 112; i++) { const t = (i / 112) * Math.PI * 2, rr = R * (0.9 + 0.1 * Math.pow(Math.abs(Math.cos(t * 7)), 0.55)); d += (i ? " L" : "M") + (cx + Math.cos(t) * rr).toFixed(1) + "," + (cy + Math.sin(t) * rr).toFixed(1); }
    let dots = ""; for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; dots += `<circle cx="${(cx + Math.cos(t) * R * 0.52).toFixed(1)}" cy="${(cy + Math.sin(t) * R * 0.52).toFixed(1)}" r="${(R * 0.075).toFixed(1)}" fill="#d9a15e"/>`; }
    return `<path d="${d}Z" fill="#f3c88a" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>${dots}<circle cx="${cx}" cy="${cy}" r="${(R * 0.075).toFixed(1)}" fill="#d9a15e"/>`;
  };

  // ---------- the animals ----------
  const A = {};

  // Capy, capybara (Little Lagoons host; Jaime, 2026-12-21): the chillest friend. A big soft round head, small round
  // ears, sleepy closed eyes, a small filled squashed-V nose (no muzzle patch), warm brown fur, a yuzu on his head.
  A.capy = (() => {
    const FUR = "#d6a06e", BELLY = "#ecc99c", DARK = "#9c6b45";
    const HEAD = "M100,54 C150,54 176,80 176,116 C176,152 146,170 100,170 C54,170 24,152 24,116 C24,80 50,54 100,54 Z";
    const yuzu = `<g transform="translate(110 50) rotate(10) scale(1.05)"><path d="M2,-16 C8,-24 18,-24 22,-20 C16,-14 8,-14 2,-16 Z" fill="#7cc46a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M0,-17 V-12" stroke="${O}" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="0" r="14" fill="#ffc94a" stroke="${O}" stroke-width="3.6"/>` +
      `<circle cx="-4" cy="-5" r="1.6" fill="#f2a92c"/><circle cx="5" cy="3" r="1.6" fill="#f2a92c"/><circle cx="-2" cy="6" r="1.4" fill="#f2a92c"/></g>`;
    const sleepy = [72, 128].map((x) => `<path d="M${x - 9},102 Q${x},111 ${x + 9},102" fill="none" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/>`).join("");
    // his hibiscus lei (Jaime, 2026-12-21): seven flowers on a loose, deep loop that tucks under his head, in warm
    // tropical colours: soft pink, coral, his yuzu's yellow and a hibiscus red, with little leaves between
    const lei = (() => {
      const hib = (x, y, rot, [c, d]) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot}) scale(1.08)">` +
        [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0,0 C-7,-3 -10,-10 -7,-14 C-5,-16.5 -2,-15 0,-14 C2,-15 5,-16.5 7,-14 C10,-10 7,-3 0,0 Z" fill="${c}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`).join("") +
        `<circle r="4.6" fill="${d}"/><path d="M0,0 L7,-9" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M0,0 L7,-9" stroke="#fff1c9" stroke-width="1.6" stroke-linecap="round"/>` +
        `<circle cx="8" cy="-10.5" r="1.9" fill="#ffd45c" stroke="${O}" stroke-width="1.2"/><circle cx="5" cy="-11.5" r="1.6" fill="#ffd45c" stroke="${O}" stroke-width="1.2"/><circle cx="9.6" cy="-7.6" r="1.6" fill="#ffd45c" stroke="${O}" stroke-width="1.2"/></g>`;
      const leaf = (x, y, rot) => `<path transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot})" d="M0,-6 C5,-2 5,2 0,6 C-5,2 -5,-2 0,-6 Z" fill="#9fd68a" stroke="${O}" stroke-width="1.6"/>`;
      const K = ["#ffa3bd", "#ef7396"], C = ["#ff8466", "#e0563c"], Y = ["#ffc94a", "#f2a92c"], R = ["#ee4e5c", "#c23442"];
      const cols = [K, C, Y, R, K, Y, C], spin = [-20, 30, -60, 10, 60, -10, 40];
      // the loop: a curve from shoulder to shoulder; flowers spaced evenly along its length
      const at = (t) => { const u = 1 - t; return [u * u * 64 + 2 * u * t * 100 + t * t * 136, u * u * 150 + 2 * u * t * 268 + t * t * 150]; };
      const pts = Array.from({ length: 401 }, (_, k) => at(k / 400)), len = [0];
      for (let k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      const along = (f) => pts[Math.max(0, len.findIndex((v) => v >= f * len[400]))];
      let s = "";
      for (let i = 0; i < 6; i++) { const [x, y] = along((i + 0.5) / 6); s += leaf(x, y, 90 + (i % 2 ? 40 : -40)); }
      for (let i = 0; i < 7; i++) { const [x, y] = along(i / 6); s += hib(x, y, spin[i], cols[i]); }
      return s;
    })();
    return {
      fur: FUR, head: HEAD,
      ears: ["M44,84 C34,66 44,48 60,51 C72,53 76,64 72,74 Z", "M156,84 C166,66 156,48 140,51 C128,53 124,64 128,74 Z"],
      earIn: `<path d="M52,74 C48,64 52,57 59,58 C65,59 67,65 65,70 Z M148,74 C152,64 148,57 141,58 C135,59 133,65 135,70 Z" fill="${DARK}"/>`,
      paws: DARK, feet: DARK, belly: BELLY, bellyRx: 26, bellyRy: 26, brow: [28, 92], ovalBrows: true,
      face: (o) => [73, 127].map((x, i) => `<ellipse cx="${x}" cy="${o.worried ? 87 : 88}" rx="6.5" ry="3.6" fill="#ecc99c"${o.worried ? ` transform="rotate(${i ? 20 : -20} ${x} 87)"` : ""}/>`).join("") +   // soft brows (Jaime, 2026-12-22)
        (o.worried ? eyes({ ey: 107, edx: 28 }) : sleepy) + cheeks(128, 46) +   // worried: eyes open, like everyone's (Jaime)
        `<path d="M85,124 Q100,121.5 115,124 Q105,129.5 100,129.5 Q95,129.5 85,124 Z" fill="${O}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
        (o.worried ? `<ellipse cx="100" cy="140" rx="3.6" ry="4.2" fill="${O}"/>` : o.open ? `<path d="M92,138 Q100,150 108,138 Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
          : `<path d="M91,137 Q95.5,142 100,137 Q104.5,142 109,137" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`),
      hat: yuzu,
      neck: lei, fullChin: true,
    };
  })();

  window.MASCOTS = { build, A };
})();
