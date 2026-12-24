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
    if (o.happy) return (o.brow ? `<ellipse cx="${100 - dx}" cy="${y - 27}" rx="6.5" ry="3.6" fill="${o.brow}"/><ellipse cx="${100 + dx}" cy="${y - 27}" rx="6.5" ry="3.6" fill="${o.brow}"/>` : "") + `<path d="M${100 - dx - 8},${y + 1} Q${100 - dx},${y - 9} ${100 - dx + 8},${y + 1} M${100 + dx - 8},${y + 1} Q${100 + dx},${y - 9} ${100 + dx + 8},${y + 1}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
    // brows and lashes (Jaime, 2026-12-22): o.brow = a colour for soft oval brows 26 above the eye's centre (while worried,
    // tipped up at the inner ends); o.lash = one lash at each eye's outer top corner, tucked behind the eye's white ring
    const cy = y - 1, lash = o.lash ? `<path d="M${100 - dx - 3.98},${cy - 5.81} L${100 - dx - 11.91},${cy - 8.86} M${100 + dx + 3.98},${cy - 5.81} L${100 + dx + 11.91},${cy - 8.86}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>` : "";
    const tilt = o.worried ? 20 : 0, by = cy - 26 - (o.worried ? 1 : 0);   // worried: the same ovals, inner ends tipped up
    const brow = o.brow ? `<ellipse cx="${100 - dx}" cy="${by}" rx="6.5" ry="3.6" fill="${o.brow}" transform="rotate(${-tilt} ${100 - dx} ${by})"/><ellipse cx="${100 + dx}" cy="${by}" rx="6.5" ry="3.6" fill="${o.brow}" transform="rotate(${tilt} ${100 + dx} ${by})"/>` : "";
    return brow + lash + `<ellipse cx="${100 - dx}" cy="${y - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 - dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/>` +
      `<circle cx="${100 - dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/><circle cx="${100 + dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/>`;
  };
  // whiskers (round 8): three thin lines each side. The bunny's start just outside her blush; Pip's fan out from his muzzle dots, under his blush.
  const WH_BUNNY = `<path d="M45,127 L23,122 M44,133 L20,133 M45,139 L23,144 M155,127 L177,122 M156,133 L180,133 M155,139 L177,144" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
  const WH_SEAL = `<path d="M77,133 L52,132 M78,138 L54,143 M81,142 L60,152 M123,133 L148,132 M122,138 L146,143 M119,142 L140,152" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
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

  // The Carrot Patch bunny is DAISY (Jaime, 2026-12-22: one bunny; Clover folds into Daisy): Daisy's peachy-cream fur,
  // pink-lined ears and cream belly and paws, wearing Clover's gingham neckerchief, holding a carrot (brows only when sad)
  A.bunny = (() => {
    const FUR = "#f8e5d8", IN = "#ffc2d0", BELLY = "#fffaf3";
    const [eL, eR] = both("M66,66 C58,40 56,6 62,-16 C66,-30 82,-30 86,-16 C90,6 90,40 86,62 Z");
    return {
      fur: FUR, ears: [eL, eR],
      earInL: `<path d="M70,56 C66,34 64,10 68,-8 C70,-16 78,-16 79,-8 C82,10 82,34 80,54 Z" fill="${IN}"/>`,
      earInR: `<path d="M130,56 C134,34 136,10 132,-8 C130,-16 122,-16 121,-8 C118,10 118,34 120,54 Z" fill="${IN}"/>`,
      get earIn() { return this.earInL + this.earInR; },
      // soft white brows (Jaime, 2026-12-22); when she's sad (.mascot.sad) the game swaps them for the same brows tipped up inside
      faceExtra: `<g class="b-calm" fill="#fffaf2"><ellipse cx="78" cy="89" rx="6.5" ry="3.6"/><ellipse cx="122" cy="89" rx="6.5" ry="3.6"/></g>` +
        `<g class="b-sad" fill="#fffaf2"><ellipse cx="78" cy="88" rx="6.5" ry="3.6" transform="rotate(-20 78 88)"/><ellipse cx="122" cy="88" rx="6.5" ry="3.6" transform="rotate(20 122 88)"/></g>`,
      over: (up) => up ? `<path class="b-wave" d="M24,146 q-6,4 -6,12 M15,140 q-8,6 -8,18" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>` : "",
      belly: BELLY, paws: BELLY,
      // a red gingham neckerchief, tucked under her chin and knotted at one side (Jaime, 2026-12-21)
      neck: `<defs><pattern id="ging" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#e8504f"/><rect width="5" height="10" fill="#fff" opacity=".45"/><rect width="10" height="5" fill="#fff" opacity=".45"/></pattern></defs>` +
        `<path d="M66,154 C88,166 112,166 134,154 L104,200 C102,203 98,203 96,200 Z" fill="url(#ging)" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
        `<path d="M128,158 L146,166 L138,174 Z M130,160 L140,178 L130,180 Z" fill="url(#ging)" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`,
      face: (o) => eyes({ ...o, ey: 116, lash: true }) + cheeks(134) + WH_BUNNY + `<path d="M95,124 L105,124 L100,129 Z" fill="#ff8fb0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` + wMouth(133, o.open),
      item: `<g transform="translate(168,200) rotate(-30)"><path d="M-6,-14 L6,-14 L1,22 Q0,25 -1,22 Z" fill="#ff9a4d" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/><path d="M-2,-14 Q-10,-28 -4,-30 Q0,-24 0,-14 M2,-14 Q8,-28 12,-24 Q6,-18 2,-14" fill="#8fd47a" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/></g>`,
    };
  })();

  // Daisy wears the closet's Leaf hat, her ears through it (Jaime, 2026-12-24: the Windmill garden bunny), in this game only
  A.bunny.hat = `<defs><clipPath id="r2dlhc"><path d="M-80,-80 H280 V114 H190 C180,88 142,60 100,54 C58,60 20,88 10,114 H-80 Z"/></clipPath><clipPath id="r2dlhn"><path d="M66,66 C58,40 56,6 62,-16 C66,-30 82,-30 86,-16 C90,6 90,40 86,62 Z M134,66 C142,40 144,6 138,-16 C134,-30 118,-30 114,-16 C110,6 110,40 114,62 Z"/></clipPath><clipPath id="r2dlho"><path d="M-80,-80 H280 V340 H-80 Z M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" clip-rule="evenodd"/></clipPath><mask id="r2dlhm" maskUnits="userSpaceOnUse" x="-80" y="-80" width="360" height="420"><rect x="-80" y="-80" width="360" height="420" fill="#fff"/><path d="M-80,-80 H280 V114 H190 C180,88 142,60 100,54 C58,60 20,88 10,114 H-80 Z" fill="#000" clip-path="url(#r2dlhn)"/></mask></defs><g mask="url(#r2dlhm)"><path d="M100,40 C98,26 104,16 112,12" fill="none" stroke="#7a4e32" stroke-width="8" stroke-linecap="round"/><path d="M100,40 C98,26 104,16 112,12" fill="none" stroke="#7cc46a" stroke-width="3.6" stroke-linecap="round"/><defs><clipPath id="r2dlhb"><path d="M10,102 C18,76 56,46 100,40 C144,46 182,76 190,102 Q175.0,101.0 160.0,91.0 Q145.0,91.5 130.0,82.9 Q115.0,86.0 100.0,80.0 Q85.0,86.0 70.0,82.9 Q55.0,91.5 40.0,91.0 Q25.0,101.0 10.0,102.0 Z"/></clipPath></defs><path d="M10,102 C18,76 56,46 100,40 C144,46 182,76 190,102 Q175.0,101.0 160.0,91.0 Q145.0,91.5 130.0,82.9 Q115.0,86.0 100.0,80.0 Q85.0,86.0 70.0,82.9 Q55.0,91.5 40.0,91.0 Q25.0,101.0 10.0,102.0 Z" fill="#8fcf7a"/><g clip-path="url(#r2dlhb)" fill="none" stroke="#6fb35f" stroke-width="2.6" stroke-linecap="round"><path d="M100,42 C72,52 42,74 24,98 M100,42 C128,52 158,74 176,98 M100,42 C86,56 72,70 62,84 M100,42 C114,56 128,70 138,84 M100,42 V78"/></g><path d="M10,102 C18,76 56,46 100,40 C144,46 182,76 190,102 Q175.0,101.0 160.0,91.0 Q145.0,91.5 130.0,82.9 Q115.0,86.0 100.0,80.0 Q85.0,86.0 70.0,82.9 Q55.0,91.5 40.0,91.0 Q25.0,101.0 10.0,102.0 Z" fill="none" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round"/></g><clipPath id="r2dlhx"><path d="M-80,-80 H280 V340 H-80 Z M66,66 C58,40 56,6 62,-16 C66,-30 82,-30 86,-16 C90,6 90,40 86,62 Z M134,66 C142,40 144,6 138,-16 C134,-30 118,-30 114,-16 C110,6 110,40 114,62 Z" clip-rule="evenodd"/></clipPath><g clip-path="url(#r2dlhc)"><g clip-path="url(#r2dlho)"><g clip-path="url(#r2dlhx)"><path d="M66,66 C58,40 56,6 62,-16 C66,-30 82,-30 86,-16 C90,6 90,40 86,62 Z M134,66 C142,40 144,6 138,-16 C134,-30 118,-30 114,-16 C110,6 110,40 114,62 Z" fill="none" stroke="#7a4e32" stroke-width="10" stroke-linejoin="round"/></g></g></g><g clip-path="url(#r2dlhn)"><path d="M10,114 C20,88 58,60 100,54 C142,60 180,88 190,114" fill="none" stroke="#7a4e32" stroke-width="4" stroke-linecap="round"/></g>`;
  window.MASCOTS = { build, A };
})();
