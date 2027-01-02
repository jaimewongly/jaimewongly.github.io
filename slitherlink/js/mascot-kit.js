// eye rings: a cream oval behind every open eye, as Tumble has (Jaime, 2026-12-21)
// House mascot kit, cut down to Choo-Choo Circuit's conductor bear. Every animal sits on Mabel's body (parcel-post js/art.js mouse(), 9c20bb6).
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
  // The head is 92% of the house width about its centre line (x 100): Jaime's pick for Baba (2026-12-22), as in the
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
    // the house eyes, tall ovals like the rest of the cast (Jaime, 2026-12-21)
    // brows and lashes (Jaime, 2026-12-22): o.brow = a colour for soft oval brows 26 above the eye's centre (while worried,
    // tipped up at the inner ends); o.lash = one lash at each eye's outer top corner, tucked behind the eye's white ring
    const cy = y - 1, lash = o.lash ? `<path d="M${100 - dx - 3.98},${cy - 5.81} L${100 - dx - 11.91},${cy - 8.86} M${100 + dx + 3.98},${cy - 5.81} L${100 + dx + 11.91},${cy - 8.86}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>` : "";
    const tilt = o.worried ? 20 : 0, by = cy - (o.browUp || 26) - (o.worried ? 1 : 0);   // o.browUp: lower brows where a cap brim sits   // worried: the same ovals, inner ends tipped up
    const brow = o.brow ? `<ellipse cx="${100 - dx}" cy="${by}" rx="6.5" ry="3.6" fill="${o.brow}" transform="rotate(${-tilt} ${100 - dx} ${by})"/><ellipse cx="${100 + dx}" cy="${by}" rx="6.5" ry="3.6" fill="${o.brow}" transform="rotate(${tilt} ${100 + dx} ${by})"/>` : "";
    return brow + lash + `<ellipse cx="${100 - dx}" cy="${y - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 - dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/>` +
      `<circle cx="${100 - dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/><circle cx="${100 + dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/>`;
  };
  const cheeks = (y = 132, dx = 40) => `<ellipse cx="${100 - dx}" cy="${y}" rx="11" ry="6.5" fill="${CH}"/><ellipse cx="${100 + dx}" cy="${y}" rx="11" ry="6.5" fill="${CH}"/>`;
  let MOOD = "idle";
  const wMouth = (y = 134, open) => MOOD === "worried" ? `<ellipse cx="100" cy="${y + 3}" rx="3.6" ry="4.2" fill="${O}"/>` : open ? `<path d="M90,${y + 1} Q100,${y + 14} 110,${y + 1} Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
    : `<path d="M91,${y} Q95.5,${y + 5} 100,${y} Q104.5,${y + 5} 109,${y}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;

  // ---- the builder ----
  // s: { fur, ears:[paths], earIn:svg, headFill, headPatch:svg (clipped to head), face(o):svg, hat:svg, body:svg (clipped to body+arms),
  //      neck:svg (over body, under head), tail:svg (behind), paws, feet, belly, item:svg (in the right paw), extraParts:[paths] }
  // build(spec, "idle" | "tada", { mood: "idle"|"happy"|"worried", vb, attrs, size, noItem, hatExtra, hooks })
  // hooks (for games that animate parts): { root, earL, earR, arm } each "class" or ["class", [x, y] pivot].
  // Hooked ears / raised arm are drawn as their own stroke and fill layers (stroke under the body's stroke, fill over
  // it), which joins them exactly like the one-silhouette union, but lets them move.
  // (the page needs this one rule for the chin mask: .mk-nk * { fill: #fff !important; stroke: #fff !important; })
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
    // the chin mask's rule travels with the drawing (as in the other games' kits), so pictures made off this page are right too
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
    if (fo.worried && s.brow && !s.ovalBrows) { const [dx, y] = s.brow; face += `<path d="M${100 - dx - 9},${y + 3} L${100 - dx + 6},${y - 2} M${100 + dx + 9},${y + 3} L${100 + dx - 6},${y - 2}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`; }
    o += `<g ${HU}>${face}${s.faceExtra || ""}${s.hat || ""}${opt.hatExtra || ""}</g>`;
    if (!opt.noItem) o += typeof s.item === "function" ? s.item(opt) : (s.item || "");
    if (s.over) o += s.over(up, opt);
    o += `</g></svg>`;
    const suf = "_" + id("d");
    const ids = [...new Set([...o.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))];
    for (const k of ids) o = o.split(`id="${k}"`).join(`id="${k}${suf}"`).split(`url(#${k})`).join(`url(#${k}${suf})`);
    return o;
  }

  // ---------- the animals ----------
  const A = {};

  // Conductor bear (Choo-Choo Circuit): a faded blue-black bear, tan-brown snout, a striped conductor's cap
  // and a red neckerchief knotted at the side. Standard house head (the kit's HEAD, Tumble's size).
  A.conductor = (() => {
    const FUR = "#77696a", SNOUT = "#dcb48a", RED = "#e5534b", CAP = "#7fa7d6", CAPD = "#5b7fb4";
    const ear = (cx) => `M${cx - 22},72 C${cx - 22},58 ${cx - 12},48 ${cx},48 C${cx + 12},48 ${cx + 22},58 ${cx + 22},72 C${cx + 22},86 ${cx + 12},94 ${cx},94 C${cx - 12},94 ${cx - 22},86 ${cx - 22},72 Z`;
    const crown = "M54,80 C50,50 70,30 100,30 C130,30 150,50 146,80 Z", cc = id("cap");
    let stripes = ""; for (let x = 56; x <= 146; x += 11) stripes += `<rect x="${x}" y="26" width="4.5" height="60" fill="#fffaf3"/>`;
    return {
      fur: FUR, ears: [ear(40), ear(160)], brow: [22, 100], ovalBrows: true,
      earIn: `<circle cx="40" cy="72" r="11" fill="#e0a3a0"/><circle cx="160" cy="72" r="11" fill="#e0a3a0"/>`,
      belly: "#dcb48a", bellyRx: 22, bellyRy: 22,
      headPatch: `<ellipse cx="100" cy="135" rx="27" ry="20" fill="${SNOUT}"/>`,
      // red neckerchief round the neck, knotted on his right side; the two short ends stick out sideways, so it reads
      // as tied at the side rather than a scarf (Jaime, 2026-12-21)
      neck: `<path d="M56,148 Q100,162 144,148 L142,168 Q100,186 58,168 Z" fill="${RED}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<path transform="rotate(90 72 172)" d="M72,174 L50,198 L62,204 Z M72,174 L70,206 L82,202 Z" fill="${RED}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
        `<ellipse cx="72" cy="172" rx="9" ry="7.5" fill="#d8433b" stroke="${O}" stroke-width="3.6"/>`,
      face: (o) => eyes({ ...o, brow: "#dcb48a" }) + cheeks(126, 48) + `<path d="M92,122 Q100,118 108,122 Q105,129 100,130 Q95,129 92,122 Z" fill="#4a3a44" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` + wMouth(137, o.open),
      // striped conductor's cap with a darker brim, small and set high, so his eyebrows show (Jaime, 2027-01-02)
      hat: `<g transform="translate(100,75) scale(.74) translate(-100,-90)"><defs><clipPath id="${cc}"><path d="${crown}"/></clipPath></defs><path d="${crown}" fill="${CAP}"/><g clip-path="url(#${cc})">${stripes}</g>` +
        `<path d="${crown}" fill="none" stroke="${O}" stroke-width="5.2" stroke-linejoin="round"/>` +
        `<path d="M50,80 Q100,70 150,80 Q154,92 140,92 Q100,84 60,92 Q46,92 50,80 Z" fill="${CAPD}" stroke="${O}" stroke-width="5.2" stroke-linejoin="round"/>` +
        `<rect x="90" y="54" width="20" height="13" rx="3" fill="#ffd166" stroke="${O}" stroke-width="3.9"/></g>`,
      // a little ticket in his paw
      item: `<g transform="translate(166,200) rotate(-16)"><rect x="-14" y="-10" width="28" height="20" rx="3" fill="#fff4dc" stroke="${O}" stroke-width="3.4"/><path d="M-6,-10 v20" stroke="${O}" stroke-width="2" stroke-dasharray="3 3"/><circle cx="5" cy="0" r="3.4" fill="${RED}"/></g>`,
    };
  })();

  window.MASCOTS = { build, A, ORDER: ["conductor"] };
})();
