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
  const RAISE = 80, UP = 6, HU = `transform="translate(0,-${UP})"`;
  const joint = (cx) => `M${cx - 11},168 C${cx - 11},162 ${cx - 6},157 ${cx},157 C${cx + 6},157 ${cx + 11},162 ${cx + 11},168 C${cx + 11},174 ${cx + 6},179 ${cx},179 C${cx - 6},179 ${cx - 11},174 ${cx - 11},168 Z`;
  // paw and foot tips (clipped inside arms / body), for animals with darker paws
  const PAW_R = `<ellipse cx="160" cy="203" rx="13" ry="11"/>`, PAW_L = `<ellipse cx="40" cy="203" rx="13" ry="11"/>`;
  const FEET = `<path d="M50,222 C58,214 92,214 100,226 L100,250 L50,250 Z M150,222 C142,214 108,214 100,226 L100,250 L150,250 Z"/>`;

  // ---- face pieces (in head space, before the UP shift is applied by the caller) ----
  const eyes = (o = {}) => {
    const y = o.ey || 113, dx = o.edx || 22;
    if (o.happy) return `<path d="M${100 - dx - 8},${y + 1} Q${100 - dx},${y - 9} ${100 - dx + 8},${y + 1} M${100 + dx - 8},${y + 1} Q${100 + dx},${y - 9} ${100 + dx + 8},${y + 1}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
    return `<ellipse cx="${100 - dx}" cy="${y - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 - dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/>` +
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
    if (fo.worried && s.brow) { const [dx, y] = s.brow; face += `<path d="M${100 - dx - 9},${y - 3} L${100 - dx + 6},${y - 8} M${100 + dx + 9},${y - 3} L${100 + dx - 6},${y - 8}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`; }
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

  // Tumble, raccoon (Sock Drawer): grey with a dark mask, cream muzzle, dark paws; bolder tail stripes kept inside the tail;
  // he holds a sock in his paw (never his mouth)
  A.tumble = (() => {
    const GREY = "#c9c3d3", DARK = "#7e7896", CREAM = "#fffaf0";
    const [eL, eR] = both("M42,86 C36,66 40,42 54,36 C66,32 80,44 90,58 Z");
    const tail = "M132,214 C158,226 194,214 198,182 C200,160 192,140 180,132 C172,148 170,166 162,180 C154,192 144,198 134,198 Z";
    const tc = id("tt"), oc = id("ov");
    const stripes = `<g fill="${DARK}"><path d="M166,130 L204,146 L204,158 L162,144 Z"/><path d="M156,164 L204,170 L204,182 L152,178 Z"/><path d="M144,194 L204,194 L204,206 L142,208 Z"/></g>`;
    return {
      fur: GREY, ears: [eL, eR],
      earIn: `<path d="M52,78 C48,64 50,50 56,46 C64,44 72,52 78,60 Z" fill="${DARK}"/><path d="M148,78 C152,64 150,50 144,46 C136,44 128,52 122,60 Z" fill="${DARK}"/>`,
      tail: `<defs><clipPath id="${tc}"><path d="${tail}"/></clipPath></defs><path d="${tail}" fill="${GREY}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/><g clip-path="url(#${tc})">${stripes}</g><path d="${tail}" fill="none" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>`,
      paws: DARK, feet: DARK, belly: "#e6e1ec", brow: [22, 84],
      // denim overalls (Jaime, 2026-12-21): trousers down to the tops of his feet, a bib with a pocket and two buttons
      // clipped to the body alone, so the denim never runs onto his paws (Jaime, 2026-12-22)
      body: `<clipPath id="${oc}"><path d="${BODY}"/></clipPath><g clip-path="url(#${oc})"><path d="M40,198 H160 L150,222 C142,214 108,214 100,226 C92,214 58,214 50,222 Z" fill="#6f9fd8"/>` +
        `<path d="M50,198 H150" stroke="${O}" stroke-width="3.4"/><path d="M58,205 H142" stroke="#f7d46a" stroke-width="1.8" stroke-dasharray="4 4"/>` +
        `<path d="M100,210 V226" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M76,199 V170 C76,166 78,164 82,164 H118 C122,164 124,166 124,170 V199" fill="#6f9fd8" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
        `<path d="M81,196 V172 C81,170 82,169 84,169 H116 C118,169 119,170 119,172 V196" fill="none" stroke="#f7d46a" stroke-width="1.8" stroke-dasharray="4 4"/>` +
        `<rect x="90" y="176" width="20" height="15" rx="3" fill="#5b88c2" stroke="${O}" stroke-width="2.6"/>` +
        `<circle cx="84" cy="171" r="3.6" fill="#f7d46a" stroke="${O}" stroke-width="2"/><circle cx="116" cy="171" r="3.6" fill="#f7d46a" stroke="${O}" stroke-width="2"/></g>`,
      headPatch: `<path d="M20,104 C40,92 76,96 100,104 C124,96 160,92 180,104 C178,122 160,130 138,126 C124,124 112,118 100,122 C88,118 76,124 62,126 C40,130 22,122 20,104 Z" fill="${DARK}"/>` +
        `<path d="M66,86 C74,80 86,82 90,88 C82,90 72,90 66,86 Z M134,86 C126,80 114,82 110,88 C118,90 128,90 134,86 Z" fill="${CREAM}"/>` +
        `<ellipse cx="100" cy="134" rx="24" ry="18" fill="${CREAM}"/>`,
      face: (o) => (o.happy ? eyes(o) : `<ellipse cx="78" cy="111" rx="8" ry="13" fill="${CREAM}"/><ellipse cx="122" cy="111" rx="8" ry="13" fill="${CREAM}"/>` + eyes({ ...o, ey: 112 })) +
        cheeks(136, 46) + `<ellipse cx="100" cy="126" rx="6" ry="4.5" fill="${O}"/>` + wMouth(134, o.open),
      // a striped sock held in his right paw. Sock Drawer's art.js swaps in the game's own Sky Hearts sock (Jaime, 2026-12-22)
      item: `<g transform="translate(166,198) rotate(-14)"><path d="M-8,-20 L8,-20 L8,6 C8,14 2,18 -6,18 L-14,18 C-20,18 -22,10 -16,6 L-8,2 Z" fill="#8fc6f0" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-8,-12 H8 M-8,-4 H8" stroke="#fffaf0" stroke-width="3.4"/></g>`,
    };
  })();
  // whiskers, like the cats, Cheese and Skunky (Jaime, 2026-12-21)
  // Tumble wears a sock on his head (Jaime, 2026-12-24): the sock from his paw, flopped over like a nightcap, in this game only
  A.tumble.hat = `<g transform="translate(96,44) rotate(74) scale(1.3)"><path d="M-8,-20 L8,-20 L8,6 C8,14 2,18 -6,18 L-14,18 C-20,18 -22,10 -16,6 L-8,2 Z" fill="#8fc6f0" stroke="#7a4e32" stroke-width="3.2" stroke-linejoin="round"/><path d="M-8,-12 H8 M-8,-4 H8" stroke="#fffaf0" stroke-width="3.4"/></g>`;
  { const face = A.tumble.face; A.tumble.face = (o) => face(o) + `<path d="M45,127 L23,122 M44,133 L20,133 M155,127 L177,122 M156,133 L180,133" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`; }

  window.MASCOTS = { build, A };
})();
