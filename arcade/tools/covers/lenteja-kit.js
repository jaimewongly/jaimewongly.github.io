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

  // Mochi, ginger kitten (Yarn Paws): rebuilt on the house body (Jaime, 2026-12-21): house eyes and face lines,
  // forehead stripes, pink-lined ears, cream tummy, the kittens' pink bow tie at her neck, a striped tail
  A.mochi = (() => {
    const FUR = "#ffc994", MARK = "#f2a468", PINK = "#ff8fb8";
    const [eL, eR] = both("M34,98 C32,74 36,50 44,30 C60,38 76,50 88,60 Z");
    const [iL, iR] = both("M46,82 C45,68 47,54 51,44 C60,50 68,56 75,62 Z");
    const tail = "M128,218 C158,226 182,212 180,188 C179,176 186,168 194,170";
    return {
      fur: FUR, ears: [eL, eR], belly: "#fff1e8", fullChin: true, brow: [22, 98], ovalBrows: true,
      earIn: `<path d="${iL}" fill="#ffc2d0"/><path d="${iR}" fill="#ffc2d0"/>`,
      tail: `<path d="${tail}" fill="none" stroke="${O}" stroke-width="25" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${FUR}" stroke-width="15" stroke-linecap="round"/>` +
        `<path d="M171,200 L182,205 M174,186 L185,184" stroke="${MARK}" stroke-width="4.5" stroke-linecap="round"/>`,
      headPatch: `<path d="M88,58 L90,74 M100,56 V74 M112,58 L110,74" stroke="${MARK}" stroke-width="6" stroke-linecap="round"/>`,
      neck: `<path d="M100,170 L78,157 L78,183 Z M100,170 L122,157 L122,183 Z" fill="${PINK}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="170" r="7" fill="${PINK}" stroke="${O}" stroke-width="4"/>`,
      face: (o) => eyes({ ...o, ey: 114, brow: "#fff1e8", lash: true }) + cheeks(134) +
        `<path d="M45,127 L23,122 M44,133 L20,133 M155,127 L177,122 M156,133 L180,133" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M95,124 L105,124 L100,129 Z" fill="#ff8fb0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` + wMouth(133, o.open),
    };
  })();


  // Lenteja, grey Persian cat (Jaime's friend's cat; look C "Fluffy all round", picked 2026-12-24): the head's own outline
  // is tufted from the ears down, small ears, pale paws and a plume tail. House eyes with a lash each, as Mochi and Daisy
  // have (Jaime, 2026-12-25: no chest ruff, no copper eyes). The body is the house body, untouched.
  A.lenteja = (() => {
    const FUR = "#a6aab3", LIGHT = "#d6d9df";
    const HEAD_L = "M33.1,85.9 L33.9,84.1 L34.8,82.3 L35.8,80.6 L36.9,78.9 L38,77.2 L39.2,75.6 L40.5,74 L41.8,72.5 L43.2,71 L44.6,69.6 L46.2,68.3 L47.7,67 L49.3,65.8 L50.9,64.6 L52.6,63.5 L54.3,62.4 L56.1,61.5 L57.9,60.5 L59.7,59.6 L61.6,58.8 L63.4,58.1 L65.3,57.4 L67.2,56.7 L69.1,56.1 L71.1,55.5 L73,55 L75,54.6 L77,54.1 L78.9,53.8 L80.9,53.4 L82.9,53.1 L84.9,52.9 L86.9,52.6 L88.9,52.5 L90.9,52.3 L92.9,52.2 L95,52.1 L97,52 L99,52 L101,52 L103,52 L105,52.1 L107.1,52.2 L109.1,52.3 L111.1,52.5 L113.1,52.6 L115.1,52.9 L117.1,53.1 L119.1,53.4 L121.1,53.8 L123,54.1 L125,54.6 L127,55 L128.9,55.5 L130.9,56.1 L132.8,56.7 L134.7,57.4 L136.6,58.1 L138.4,58.8 L140.3,59.6 L142.1,60.5 L143.9,61.5 L145.7,62.4 L147.4,63.5 L149.1,64.6 L150.7,65.8 L152.3,67 L153.8,68.3 L155.4,69.6 L156.8,71 L158.2,72.5 L159.5,74 L160.8,75.6 L162,77.2 L163.1,78.9 L164.2,80.6 L165.2,82.3 L166.1,84.1 L166.9,85.9 L165,86.6 Q181.4,93.4 169.3,102 Q183.4,113.8 169.5,120 Q180.2,133.4 165.1,135.3 Q170.6,151.2 154.4,149.6 Q156.1,164.8 141,158.3 Q138.9,173.3 125.8,163.3 Q118.4,178.4 108,165.8 Q97.6,179.8 92,165.8 Q76.3,177.5 74.2,163.3 Q56.7,171.7 59,158.3 Q40.1,162.1 45.6,149.6 Q26.4,147 34.9,135.3 Q18.5,129 30.5,120 Q16.6,108.6 30.7,102 Q19.8,88.9 35,86.6 Z";
    const TAIL = "M129.8,209.3 Q133.5,211 150.9,202.9 Q152.5,198.7 169,187.5 Q174.8,163.7 173.9,166.2 Q173.9,140.5 171.8,142.3 Q175.4,121.3 175.7,126.1 Q188.5,126.6 190.9,143.7 Q204.8,147.1 201.8,162.7 Q214.9,173.7 206.1,186.3 Q214,202.4 201.7,207.7 Q199.7,227.7 187,226.4 Q176.2,242.5 166.8,234.8 Q148.4,243.4 143.2,232 Q124.7,231.3 126.2,218.7 Z";
    return {
      fur: FUR, head: HEAD_L, ears: ["M42,88 C37,72 40,58 48,49 C60,52 73,60 83,69 Z", "M158,88 C163,72 160,58 152,49 C140,52 127,60 117,69 Z"], belly: "#e6e8ec", paws: LIGHT, fullChin: true, brow: [22, 87], ovalBrows: true,
      earIn: `<path d="M51,74 C49,67 50,62 53,58 C58,60 63,63 67,67 Z" fill="#ffc2d0"/><path d="M149,74 C151,67 150,62 147,58 C142,60 137,63 133,67 Z" fill="#ffc2d0"/>`,
      tail: `<g transform="translate(-12 0)"><path d="${TAIL}" fill="${FUR}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M152,216 C168,214 180,200 182,180 M166,206 C174,198 178,188 179,172" fill="none" stroke="${LIGHT}" stroke-width="4.5" stroke-linecap="round"/></g>`,
      headPatch: `<path d="M93,53 Q95,64 100,58 Q105,64 107,53 Z" fill="${LIGHT}"/>`,
      face: (o) => `<ellipse cx="89" cy="137" rx="13" ry="9.5" fill="${LIGHT}"/><ellipse cx="111" cy="137" rx="13" ry="9.5" fill="${LIGHT}"/>` +
        eyes({ ...o, ey: 114, brow: LIGHT, lash: true }) + cheeks(135, 42) +
        `<path d="M44,128 L21,123 M43,135 L18,136 M156,128 L179,123 M157,135 L182,136" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M95.5,123 L104.5,123 L100,127.5 Z" fill="#ff8fb0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` + wMouth(132, o.open),
      // cover prop (swap for her game's own): a little bowl of lentils in her right paw
      item: `<g transform="translate(171,197)"><path d="M-14,-5 C-10,-15 10,-15 14,-5 Z" fill="#c98a4a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
        `<circle cx="-5" cy="-8" r="2" fill="#e6b877"/><circle cx="2" cy="-10" r="2" fill="#e6b877"/><circle cx="7" cy="-7" r="2" fill="#e6b877"/>` +
        `<path d="M-18,-5 H18 C18,9 10,17 0,17 C-10,17 -18,9 -18,-5 Z" fill="#fff4dc" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>` +
        `<path d="M-12,3 C-6,8 6,8 12,3" fill="none" stroke="#7fc4c0" stroke-width="3" stroke-linecap="round"/></g>`,
    };
  })();

  window.MASCOTS = { build, A };
})();
