// Mascot consistency proposal: every animal on Mabel's body (parcel-post js/art.js mouse(), 9c20bb6).
// Same 200x250 box, same body / short shoulder arms / round paws / feet, same outline method
// (every silhouette part stroked brown at double width, then filled), same 80-degree shoulder swing
// for the ta-da arm. Each animal keeps its own head, face, colours and accessories.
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
    return `<ellipse cx="${100 - dx}" cy="${y}" rx="5.4" ry="6.2" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y}" rx="5.4" ry="6.2" fill="${O}"/>` +
      `<circle cx="${100 - dx + 2}" cy="${y - 2.5}" r="1.7" fill="#fff"/><circle cx="${100 + dx + 2}" cy="${y - 2.5}" r="1.7" fill="#fff"/>`;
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
    if (fo.worried && s.brow) { const [dx, y] = s.brow; face += `<path d="M${100 - dx - 9},${y + 3} L${100 - dx + 6},${y - 2} M${100 + dx + 9},${y + 3} L${100 + dx - 6},${y - 2}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`; }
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

  // Mochi, ginger cat (Yarn Paws): his own head (pointed ears, forehead stripes, pink bow), now with whiskers
  A.mochi = (() => {
    const FUR = "#ffc78e", STRIPE = "#f0a067", PINK = "#ff8fb8";
    const [eL, eR] = both("M40,98 C36,76 40,50 50,36 C64,42 80,52 90,62 Z");
    const tail = "M134,222 C162,234 198,222 198,190 C198,172 192,160 182,156 C172,152 164,162 172,168 C178,174 182,182 182,192 C182,206 162,214 136,206 Z";
    const tailStripes = `<path d="M180,170 L200,166 M180,192 L200,196 M164,210 L172,226" stroke="${STRIPE}" stroke-width="6" stroke-linecap="round"/>`;
    const tc = id("tc");
    return {
      fur: FUR, ears: [eL, eR],
      earIn: `<path d="M48,82 C46,68 48,56 53,48 C60,52 68,58 74,64 Z M152,82 C154,68 152,56 147,48 C140,52 132,58 126,64 Z" fill="#ffb6c6"/>`,
      tail: `<defs><clipPath id="${tc}"><path d="${tail}"/></clipPath></defs><path d="${tail}" fill="${FUR}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/><g clip-path="url(#${tc})">${tailStripes}</g><path d="${tail}" fill="none" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>`,
      belly: "#fff0dc", bellyRx: 22, bellyRy: 22,
      headPatch: `<path d="M88,62 L90,80 M100,58 L100,78 M112,62 L110,80" stroke="${STRIPE}" stroke-width="6" stroke-linecap="round"/>`,
      face: (o) => eyes(o) + cheeks() + `<path d="M96,121 L104,121 L100,126 Z" fill="${PINK}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` + wMouth(130, o.open) +
        // whiskers (new): three soft lines each side, out past the cheeks
        `<path d="M52,120 L30,116 M52,126 L28,127 M54,132 L32,138 M148,120 L170,116 M148,126 L172,127 M146,132 L168,138" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`,
      hat: `<g transform="translate(150,56) rotate(18)"><path d="M0,0 L-18,-11 L-18,11 Z M0,0 L18,-11 L18,11 Z" fill="${PINK}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle r="6" fill="${PINK}" stroke="${O}" stroke-width="3"/></g>`,
      item: `<g transform="translate(166,206)"><circle r="17" fill="${PINK}" stroke="${O}" stroke-width="4"/><path d="M-12,-6 Q0,-14 12,-6 M-14,2 Q0,-6 14,4 M-8,12 Q4,2 14,-2" fill="none" stroke="#e86a9a" stroke-width="2.4" stroke-linecap="round"/></g>`,
    };
  })();

  // Pom, penguin (Snowfall Stars): navy with a white face, pink earmuffs, red scarf, beak only (no mouth)
  A.pom = (() => {
    const NAVY = "#4f5b91", BELLY = "#fffaf0", RED = "#e8576a", MUFF = "#ffb3c8", BEAK = "#ffa94d";
    return {
      fur: NAVY,
      headPatch: `<path d="M100,84 C80,64 46,74 46,106 C46,138 70,160 100,160 C130,160 154,138 154,106 C154,74 120,64 100,84 Z" fill="${BELLY}"/>`,
      belly: BELLY, bellyRx: 28, bellyRy: 30, feet: null,
      over: () => `<g fill="${BEAK}" stroke="${O}" stroke-width="4" stroke-linejoin="round"><ellipse cx="80" cy="236" rx="17" ry="8"/><ellipse cx="120" cy="236" rx="17" ry="8"/></g>`,
      neck: `<path d="M56,150 Q100,166 144,150 L140,174 Q100,190 60,174 Z" fill="${RED}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M118,176 L126,206 L112,208 L108,180 Z" fill="${RED}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M84,166 v12 M100,170 v12 M116,166 v12" stroke="#fff" stroke-width="4"/>`,
      face: (o) => eyes({ ...o, ey: 112, edx: 21 }) + cheeks(128, 38) + `<path d="M92,118 L108,118 Q104,128 100,129 Q96,128 92,118 Z" fill="${BEAK}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`,
      hat: `<path d="M34,100 Q100,20 166,100" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M34,100 Q100,20 166,100" fill="none" stroke="${RED}" stroke-width="6" stroke-linecap="round"/>` +
        `<ellipse cx="32" cy="106" rx="16" ry="18" fill="${MUFF}" stroke="${O}" stroke-width="4"/><ellipse cx="168" cy="106" rx="16" ry="18" fill="${MUFF}" stroke="${O}" stroke-width="4"/>`,
      item: `<g transform="translate(164,206)"><rect x="-12" y="-12" width="22" height="22" rx="5" fill="#fff4dc" stroke="${O}" stroke-width="3.4"/><path d="M10,-6 q8,0 8,6 q0,6 -8,6" fill="none" stroke="${O}" stroke-width="3"/><rect x="-10" y="-10" width="18" height="5" fill="#9a5a3a"/></g>`,
    };
  })();

  // Tumble, raccoon (Sock Drawer): grey with a dark mask, cream muzzle, dark paws; bolder tail stripes kept inside the tail;
  // he holds a sock in his paw (never his mouth)
  A.tumble = (() => {
    const GREY = "#c9c3d3", DARK = "#7e7896", CREAM = "#fffaf0";
    const [eL, eR] = both("M42,86 C36,66 40,42 54,36 C66,32 80,44 90,58 Z");
    const tail = "M132,214 C158,226 194,214 198,182 C200,160 192,140 180,132 C172,148 170,166 162,180 C154,192 144,198 134,198 Z";
    const tc = id("tt");
    const stripes = `<g fill="${DARK}"><path d="M166,130 L204,146 L204,158 L162,144 Z"/><path d="M156,164 L204,170 L204,182 L152,178 Z"/><path d="M144,194 L204,194 L204,206 L142,208 Z"/></g>`;
    return {
      fur: GREY, ears: [eL, eR],
      earIn: `<path d="M52,78 C48,64 50,50 56,46 C64,44 72,52 78,60 Z" fill="${DARK}"/><path d="M148,78 C152,64 150,50 144,46 C136,44 128,52 122,60 Z" fill="${DARK}"/>`,
      tail: `<defs><clipPath id="${tc}"><path d="${tail}"/></clipPath></defs><path d="${tail}" fill="${GREY}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/><g clip-path="url(#${tc})">${stripes}</g><path d="${tail}" fill="none" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>`,
      paws: DARK, feet: DARK, belly: "#e6e1ec", brow: [22, 84],
      headPatch: `<path d="M20,104 C40,92 76,96 100,104 C124,96 160,92 180,104 C178,122 160,130 138,126 C124,124 112,118 100,122 C88,118 76,124 62,126 C40,130 22,122 20,104 Z" fill="${DARK}"/>` +
        `<path d="M66,86 C74,80 86,82 90,88 C82,90 72,90 66,86 Z M134,86 C126,80 114,82 110,88 C118,90 128,90 134,86 Z" fill="${CREAM}"/>` +
        `<ellipse cx="100" cy="134" rx="24" ry="18" fill="${CREAM}"/>`,
      face: (o) => (o.happy ? eyes(o) : `<circle cx="78" cy="112" r="8" fill="${CREAM}"/><circle cx="122" cy="112" r="8" fill="${CREAM}"/>` + eyes({ ...o, ey: 112 })) +
        cheeks(136, 46) + `<ellipse cx="100" cy="126" rx="6" ry="4.5" fill="${O}"/>` + wMouth(134, o.open),
      // a striped sock held in his right paw
      item: `<g transform="translate(166,198) rotate(-14)"><path d="M-8,-20 L8,-20 L8,6 C8,14 2,18 -6,18 L-14,18 C-20,18 -22,10 -16,6 L-8,2 Z" fill="#8fc6f0" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-8,-12 H8 M-8,-4 H8" stroke="#fffaf0" stroke-width="3.4"/></g>`,
    };
  })();

  // The Carrot Patch bunny: cream, tall pink-lined ears, holds a carrot (brows only in the game's sad state)
  A.bunny = (() => {
    const FUR = "#fffdf8";
    const [eL, eR] = both("M66,66 C58,40 56,6 62,-16 C66,-30 82,-30 86,-16 C90,6 90,40 86,62 Z");
    return {
      fur: FUR, ears: [eL, eR],
      earInL: `<path d="M70,56 C66,34 64,10 68,-8 C70,-16 78,-16 79,-8 C82,10 82,34 80,54 Z" fill="#ffc2d4"/>`,
      earInR: `<path d="M130,56 C134,34 136,10 132,-8 C130,-16 122,-16 121,-8 C118,10 118,34 120,54 Z" fill="#ffc2d4"/>`,
      get earIn() { return this.earInL + this.earInR; },
      // the game shows these only when she's sad (.mascot.sad .b-sad)
      faceExtra: `<path class="b-sad" d="M64,104 L80,98 M136,104 L120,98" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`,
      over: (up) => up ? `<path class="b-wave" d="M24,146 q-6,4 -6,12 M15,140 q-8,6 -8,18" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>` : "",
      belly: "#fff1e8",
      face: (o) => eyes({ ...o, ey: 116 }) + cheeks(134) + WH_BUNNY + `<path d="M95,124 L105,124 L100,129 Z" fill="#ff8fb0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` + wMouth(133, o.open),
      item: `<g transform="translate(168,200) rotate(-30)"><path d="M-6,-14 L6,-14 L1,22 Q0,25 -1,22 Z" fill="#ff9a4d" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/><path d="M-2,-14 Q-10,-28 -4,-30 Q0,-24 0,-14 M2,-14 Q8,-28 12,-24 Q6,-18 2,-14" fill="#8fd47a" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/></g>`,
    };
  })();

  // The clown bear (Big Top Meadow): tan, round ears, the game's own two-horn jester hat, red nose, pleated ruff, striped ball
  A.bear = (() => {
    const FUR = "#d9a066", IN = "#fbe3c4", YEL = "#ffd166", RED = "#ff6b6b", TEAL = "#4ecdc4";
    const ear = (cx) => `M${cx - 22},70 C${cx - 22},56 ${cx - 12},46 ${cx},46 C${cx + 12},46 ${cx + 22},56 ${cx + 22},70 C${cx + 22},84 ${cx + 12},92 ${cx},92 C${cx - 12},92 ${cx - 22},84 ${cx - 22},70 Z`;
    // circus-tents units -> ours: x' = 100 + (x-48)*3, y' = 52 + (y-14)*3; strokes in those units are 4/3
    const K = `transform="translate(100,52) scale(3) translate(-48,-14)"`, w = 4 / 3;
    const out = (inner) => `<g stroke="${O}" stroke-width="${w}" stroke-linejoin="round">${inner}</g>`;
    const tip = (x, y, bell) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${YEL}"/>` + (bell ? `<path d="M${x - 2.4} ${y + 1.5} H${x + 2.4}" stroke="${O}" stroke-width="0.8" stroke-linecap="round"/><circle cx="${x}" cy="${y + 2.75}" r="0.65" fill="${O}" stroke="none"/>` : "");
    const hatOf = (bell) => `<g ${K}><g transform="translate(0,-6)">` +
      out(`<path d="M48 20 C46 9 42 1 34 -1 C31 -1.4 30 1.4 32.4 2.6 C37 6 38.4 14 37.4 21Z" fill="${TEAL}"/>` +
        `<path d="M48 20 C50 9 54 1 62 -1 C65 -1.4 66 1.4 63.6 2.6 C59 6 57.6 14 58.6 21Z" fill="${RED}"/>` +
        `<path d="M34 25 C33 21 34 18.6 37 18.4 C44 17.2 52 17.2 59 18.4 C62 18.6 63 21 62 25 C53 23 43 23 34 25Z" fill="${YEL}"/>` +
        tip(31.4, -0.6, bell) + tip(64.6, -0.6, bell)) + `</g></g>`;
    const hat = hatOf(false), hatBells = hatOf(true);
    // the ruffle: centre at the neck (just under the chin), folds run out from there
    const cx = 48, cy = 60.5, rx = 24, ry = 8.4, k = 12, f = (v) => v.toFixed(2);
    let d = "";
    for (let i = 0; i <= k; i++) {
      const t = (i / k) * Math.PI * 2, P = [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
      if (!i) { d = `M${f(P[0])} ${f(P[1])}`; continue; }
      const t0 = ((i - 1) / k) * Math.PI * 2, sp = (Math.PI * 2) / k, m1 = t0 + sp * 0.12, m2 = t0 + sp * 0.88, b = 1.22;
      d += ` C${f(cx + rx * b * Math.cos(m1))} ${f(cy + ry * b * Math.sin(m1))} ${f(cx + rx * b * Math.cos(m2))} ${f(cy + ry * b * Math.sin(m2))} ${f(P[0])} ${f(P[1])}`;
    }
    d += "Z";
    let folds = "";
    for (let i = 0; i < k; i++) {
      const t = (i / k) * Math.PI * 2;
      const Q = (r, wd) => { const nx = -rx * Math.sin(t), ny = ry * Math.cos(t), n = Math.hypot(nx, ny); return [cx + rx * r * Math.cos(t), cy + ry * r * Math.sin(t), nx / n * wd, ny / n * wd]; };
      const [ax, ay, au, av] = Q(0.08, 0.3), [bx, by, bu, bv] = Q(0.99, 2.1);
      folds += `M${f(ax - au)} ${f(ay - av)} L${f(ax + au)} ${f(ay + av)} L${f(bx + bu)} ${f(by + bv)} L${f(bx - bu)} ${f(by - bv)}Z `;
    }
    const ruff = `<g transform="translate(100,150) scale(2.3,3.9) translate(-48,-60.5)"><path d="${d}" fill="${YEL}"/><path d="${folds}" fill="#f2b43a"/><path d="${d}" fill="none" stroke="${O}" stroke-width="4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></g>`;
    return {
      fur: FUR, ears: [ear(44), ear(156)],
      earIn: `<circle cx="44" cy="70" r="11" fill="#ffb6c6"/><circle cx="156" cy="70" r="11" fill="#ffb6c6"/>`,
      belly: IN,
      neck: ruff,
      headPatch: `<ellipse cx="100" cy="134" rx="28" ry="21" fill="${IN}"/>`,
      face: (o) => eyes({ ...o, happy: true }) + cheeks(130, 46) + `<circle cx="100" cy="126" r="8" fill="${RED}" stroke="${O}" stroke-width="3"/><circle cx="97" cy="123" r="2.2" fill="#fff"/>` + wMouth(138, o.open),
      hat, hatBells,
      item: `<g transform="translate(170,214)"><circle r="20" fill="${YEL}" stroke="${O}" stroke-width="4"/><path d="M-8,-18 Q-2,0 -8,18 M8,-18 Q14,0 8,18" stroke="${RED}" stroke-width="7" fill="none"/><circle r="20" fill="none" stroke="${O}" stroke-width="4"/></g>`,
    };
  })();

  // Pip the seal (Big Top Meadow): blue-grey, no ears, whisker pad, ball balanced on his head, rear flippers for feet
  A.seal = (() => {
    const FUR = "#a9c6dc", BELLY = "#e4eff7";
    return {
      fur: FUR, belly: BELLY, bellyRx: 28, bellyRy: 28,
      headPatch: `<path d="M74,128 C74,118 88,114 100,120 C112,114 126,118 126,128 C126,140 112,144 100,138 C88,144 74,140 74,128 Z" fill="${BELLY}"/>`,
      face: (o) => eyes({ ...o, ey: 108, edx: 24 }) + cheeks(126, 46) + `<path d="M93,118 Q100,114 107,118 Q105,125 100,126 Q95,125 93,118 Z" fill="${O}"/>` +
        `<g fill="${O}"><circle cx="84" cy="130" r="1.9"/><circle cx="90" cy="135" r="1.9"/><circle cx="116" cy="130" r="1.9"/><circle cx="110" cy="135" r="1.9"/></g>` + WH_SEAL + (o.open ? `<path d="M94,138 Q100,146 106,138 Z" fill="#e8687f" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` : ""),
      tail: `<g fill="${FUR}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"><path d="M74,224 C62,232 44,236 34,230 C40,220 56,214 72,214 Z"/><path d="M126,224 C138,232 156,236 166,230 C160,220 144,214 128,214 Z"/></g>`,
      over: () =>
        `<g transform="translate(100,22)"><circle r="22" fill="#ff8070" stroke="${O}" stroke-width="4"/><path d="M-21,-6 H21 V6 H-21 Z" fill="#fff4dc"/><path d="M0,-6 L2,-1 L7,-1 L3,2 L4.5,7 L0,4 L-4.5,7 L-3,2 L-7,-1 L-2,-1 Z" fill="#f6c843" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><circle r="22" fill="none" stroke="${O}" stroke-width="4"/></g>`,
    };
  })();

  // The bear cub baker (Hazel's Cookie Rush): tan bear with cream ears and muzzle, chef hat, white apron, a teddy cookie in paw
  A.baker = (() => {
    const FUR = "#e8ad74", IN = "#fbe3c4";
    const ear = (cx) => `M${cx - 22},74 C${cx - 22},60 ${cx - 12},50 ${cx},50 C${cx + 12},50 ${cx + 22},60 ${cx + 22},74 C${cx + 22},88 ${cx + 12},96 ${cx},96 C${cx - 12},96 ${cx - 22},88 ${cx - 22},74 Z`;
    return {
      fur: FUR, ears: [ear(42), ear(158)],
      earIn: `<circle cx="42" cy="74" r="11" fill="${IN}"/><circle cx="158" cy="74" r="11" fill="${IN}"/>`,
      body: apron("#fffaf3", `<rect x="86" y="186" width="28" height="17" rx="5" fill="none" stroke="${O}" stroke-width="3.4"/>`, `<path d="M60,210 Q100,222 140,210" stroke="#7fd1a7" stroke-width="9" fill="none"/>`),
      neck: straps("#fffaf3"), fullChin: true,
      headPatch: `<ellipse cx="100" cy="134" rx="26" ry="19" fill="${IN}"/>`,
      face: (o) => eyes(o) + cheeks(132, 46) + `<ellipse cx="100" cy="125" rx="7" ry="5" fill="${O}"/>` + wMouth(133, o.open),
      hat: `<path d="M62,60 C44,58 42,32 62,30 C62,12 86,6 94,20 C102,4 128,8 128,26 C150,24 156,52 138,60 Z" fill="#fffdf8" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M62,58 H138 L136,74 C112,70 88,70 64,74 Z" fill="#fffdf8" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M66,64 Q100,60 134,64" stroke="#f0675c" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      item: biscuit(166, 204, 17),
    };
  })();

  // Pepper, red panda (Cozy Kitchen): orange with cream ear tips and brow spots, dark limbs, chef hat, red neckerchief, ringed tail
  A.pepper = (() => {
    const FUR = "#ec8f55", CREAM = "#fff3e3", DARK = "#a8573a";
    const [eL, eR] = both("M38,96 C34,74 38,50 50,40 C64,44 80,54 90,64 Z");
    const tail = "M134,212 C160,222 188,206 186,178 C184,160 176,146 166,140 C160,154 158,170 150,182 C144,192 138,196 132,198 Z";
    const tc = id("pt");
    const rings = `<g fill="${CREAM}"><path d="M150,140 L190,150 L190,160 L146,152 Z"/><path d="M140,170 L192,176 L192,186 L136,182 Z"/><path d="M128,196 L190,198 L188,208 L126,208 Z"/></g>`;
    return {
      fur: FUR, ears: [eL, eR], brow: [22, 100],
      earIn: `<path d="M48,82 C46,68 48,56 54,50 C62,54 70,60 76,66 Z M152,82 C154,68 152,56 146,50 C138,54 130,60 124,66 Z" fill="${CREAM}"/>`,
      tail: `<defs><clipPath id="${tc}"><path d="${tail}"/></clipPath></defs><path d="${tail}" fill="${FUR}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/><g clip-path="url(#${tc})">${rings}</g><path d="${tail}" fill="none" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>`,
      paws: DARK, feet: DARK, belly: null,
      neck: `<path d="M58,146 Q100,160 142,146 L140,166 Q100,186 60,166 Z" fill="#e5534b" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<path d="M88,174 Q100,180 112,174 L102,200 Q100,203 98,200 Z" fill="#e5534b" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<ellipse cx="100" cy="176" rx="8" ry="6" fill="#d8433b" stroke="${O}" stroke-width="3.6"/>`,
      headPatch: `<ellipse cx="100" cy="134" rx="24" ry="17" fill="${CREAM}"/><ellipse cx="76" cy="96" rx="9" ry="5.5" fill="${CREAM}"/><ellipse cx="124" cy="96" rx="9" ry="5.5" fill="${CREAM}"/>`,
      face: (o) => eyes(o) + cheeks(132, 46) + `<path d="M93,123 L107,123 L100,130 Z" fill="${O}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` + wMouth(135, o.open) +
        (A.pepperWhiskers ? `<path d="M56,124 L34,120 M56,130 L32,132 M144,124 L166,120 M144,130 L168,132" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>` : ""),
      hat: `<path d="M64,58 C46,56 44,30 64,28 C64,10 88,4 96,18 C104,2 130,6 130,24 C152,22 158,50 140,58 Z" fill="#fffdf8" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M64,56 H140 L138,72 C114,68 90,68 66,72 Z" fill="#fffdf8" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`,
    };
  })();

  // Gordon, frog (Cozy Kitchen): green, eyes up on two bumps, wide smile, blue-striped apron
  A.gordon = (() => {
    const FUR = "#9bd89a", IN = "#c9f0c4";
    const bump = (cx) => `M${cx - 26},74 C${cx - 26},56 ${cx - 14},44 ${cx},44 C${cx + 14},44 ${cx + 26},56 ${cx + 26},74 C${cx + 26},88 ${cx + 14},96 ${cx},96 C${cx - 14},96 ${cx - 26},88 ${cx - 26},74 Z`;
    return {
      fur: FUR, ears: [bump(62), bump(138)], brow: [38, 56],
      body: apron("#fff6e6", `<g fill="#8fc6f0"><rect x="74" y="170" width="9" height="60"/><rect x="95.5" y="170" width="9" height="60"/><rect x="117" y="170" width="9" height="60"/></g>`) + `<rect x="88" y="190" width="24" height="14" rx="3" fill="#fff6e6" stroke="${O}" stroke-width="3.2"/>`,
      neck: straps("#8fc6f0"), fullChin: true,
      face: (o) => (o.happy ? `<path d="M54,70 Q62,61 70,70 M130,70 Q138,61 146,70" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`
        : `<ellipse cx="62" cy="70" rx="5.4" ry="6.2" fill="${O}"/><ellipse cx="138" cy="70" rx="5.4" ry="6.2" fill="${O}"/><circle cx="64" cy="67.5" r="1.7" fill="#fff"/><circle cx="140" cy="67.5" r="1.7" fill="#fff"/>`) +
        cheeks(126, 50) + `<circle cx="94" cy="106" r="2" fill="${O}"/><circle cx="106" cy="106" r="2" fill="${O}"/>` +
        (o.worried ? `<ellipse cx="100" cy="128" rx="4" ry="4.6" fill="${O}"/>` : o.open ? `<path d="M74,124 Q100,150 126,124 Z" fill="#e8687f" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>` : `<path d="M76,124 Q100,142 124,124" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/>`),
    };
  })();


  // Conductor bear (Choo-Choo Circuit): a faded blue-black bear, tan-brown snout, a striped conductor's cap
  // and a red neckerchief knotted at the side. Standard house head (the kit's HEAD, Tumble's size).
  A.conductor = (() => {
    const FUR = "#8983aa", SNOUT = "#d2a77c", RED = "#e5534b", CAP = "#7fa7d6", CAPD = "#5b7fb4";
    const ear = (cx) => `M${cx - 22},72 C${cx - 22},58 ${cx - 12},48 ${cx},48 C${cx + 12},48 ${cx + 22},58 ${cx + 22},72 C${cx + 22},86 ${cx + 12},94 ${cx},94 C${cx - 12},94 ${cx - 22},86 ${cx - 22},72 Z`;
    const crown = "M54,80 C50,50 70,30 100,30 C130,30 150,50 146,80 Z", cc = id("cap");
    let stripes = ""; for (let x = 56; x <= 146; x += 11) stripes += `<rect x="${x}" y="26" width="4.5" height="60" fill="#fffaf3"/>`;
    return {
      fur: FUR, ears: [ear(40), ear(160)], brow: [22, 100],
      earIn: `<circle cx="40" cy="72" r="11" fill="#c9b3cc"/><circle cx="160" cy="72" r="11" fill="#c9b3cc"/>`,
      belly: "#a29dbf", bellyRx: 22, bellyRy: 22,
      headPatch: `<ellipse cx="100" cy="135" rx="27" ry="20" fill="${SNOUT}"/>`,
      // red neckerchief round the neck, knotted on his right side with two short ends
      neck: `<path d="M56,148 Q100,162 144,148 L142,168 Q100,186 58,168 Z" fill="${RED}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<path d="M72,174 L50,198 L62,204 Z M72,174 L70,206 L82,202 Z" fill="${RED}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<ellipse cx="72" cy="172" rx="9" ry="7.5" fill="#d8433b" stroke="${O}" stroke-width="3.6"/>`,
      face: (o) => eyes(o) + cheeks(126, 48) + `<ellipse cx="100" cy="127" rx="8" ry="5.6" fill="${O}"/><ellipse cx="97.5" cy="125.5" rx="2.2" ry="1.4" fill="#fff" opacity=".7"/>` + wMouth(137, o.open),
      // striped conductor's cap with a darker brim, sitting between the ears
      hat: `<defs><clipPath id="${cc}"><path d="${crown}"/></clipPath></defs><path d="${crown}" fill="${CAP}"/><g clip-path="url(#${cc})">${stripes}</g>` +
        `<path d="${crown}" fill="none" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<path d="M50,80 Q100,70 150,80 Q154,92 140,92 Q100,84 60,92 Q46,92 50,80 Z" fill="${CAPD}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<rect x="90" y="54" width="20" height="13" rx="3" fill="#ffd166" stroke="${O}" stroke-width="3"/>`,
      // a little ticket in his paw
      item: `<g transform="translate(166,200) rotate(-16)"><rect x="-14" y="-10" width="28" height="20" rx="3" fill="#fff4dc" stroke="${O}" stroke-width="3.4"/><path d="M-6,-10 v20" stroke="${O}" stroke-width="2" stroke-dasharray="3 3"/><circle cx="5" cy="0" r="3.4" fill="${RED}"/></g>`,
    };
  })();

  A.pepperWhiskers = true;
  window.MASCOTS = { build, A, ORDER: ["mochi", "pom", "tumble", "bunny", "bear", "seal", "baker", "pepper", "gordon"] };
})();
