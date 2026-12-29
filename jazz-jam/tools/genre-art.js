/* Jazz Jam: the house band's look per genre, for the stage bake only (tools/bake.html; players get the baked
 * img/stage-<look>.svg). It plugs into the museum's own lounge drawing (arcade/js/museum-lounge.js), which reads
 * window.JJ_GENRE_ART[genre] for the room colours and, per player, back / front / tweak / fit.
 * Jaime approved the round-2 looks (rockabilly, country, metal, emo, metalcore) on 2026-12-28; the rest follow the
 * same method. The fitting method, the same for every friend (docs/playbooks/cast-and-props.md):
 *   1. CLIP TO THE BODY: shirts, jackets, tees, vests are flat colour layers clipped to the friend's OWN body clip path
 *      from cast.js (the "bc" clipPath; its first path is the torso, the other two the arms), cut at the hem (y 220)
 *      so the two round feet always show. Re-posed arms: torso only.
 *   2. ANCHOR THE REST: hats, boots, scarves and held instruments are placed from per-friend anchors (JJ_ANCHORS,
 *      measured once from each drawing by bake.html: eye-ring centres, ring size, head clip box; the house body gives
 *      the rest: neck 160, belly 100,204, shoulders 66/134,184, feet 80/120,238).
 *   3. FACE PAINT lives in face space: designed once around canonical eyes (76,104) and (124,104), moved and scaled
 *      onto the measured eyes, clipped to the friend's own head clip ("hc"), and slipped into the drawing UNDER the
 *      face features. Bold eye shapes only: no symbols (hearts, suns, moons, stars, diamonds or dots) as decorations.
 *   4. ARMS FROM THE SHOULDERS: re-posed arms start at (66,184) and (134,184); sleeves, warmers and cuffs are dashes
 *      along the arm path. No hair on anyone. Shoes and boots go in UNDER the clothes, so hems cover their tops. */
(function () {
  const ML = window.MUSEUM_LOUNGE, L = ML.kit, INK = L.INK, GOLD = L.GOLD, K = L.K;
  const S = (w = 2.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, f, w = 2.6) => `<path d="${d}" fill="${f}" ${S(w)}/>`;
  const BLK = "#2e2628", STUD = "#d9dde3", CRM = "#fffaf3", RED = "#d8323f", PINK = "#ff9fb2", DENIM = "#6f8fc4";
  const PAINT_W = "#fffaf2", PAINT_K = "#2a2224";
  const HOUSE_TORSO = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z";
  const HOUSE_HEAD = "M100,46 C146,46 172,68 172,106 C172,144 142,162 100,162 C58,162 28,144 28,106 C28,68 54,46 100,46 Z";
  const AN = (id) => (window.JJ_ANCHORS && window.JJ_ANCHORS[id]) || { eyes: [[76, 104], [124, 104]], ring: [16, 26], head: [28, 46, 144, 116], fallback: true };
  let uid = 0;

  // ---------- 1. clip to the body ----------
  const HEM = L.HEM;   // 220: every garment stops here, so the two round feet at the bottom of the body always show
  // where clothes go in: right after the belly patch (the last body-clipped group before the head), so the head covers
  // the neckline; else before the chin mask
  const closeOf = (svg, i) => { const re = /<g[\s>]|<\/g>/g; re.lastIndex = i; let d = 0, m; while ((m = re.exec(svg))) { d += m[0] === "</g>" ? -1 : 1; if (!d) return m.index + 4; } return -1; };
  const chinAt = (svg) => { const bc = /<clipPath id="([^"]*bc[^"]*)">/.exec(svg), chin = svg.search(/<defs>\s*<mask id="[^"]*chin"/);
    const lim = chin > 0 ? chin : svg.search(/<defs>\s*(<mask[^>]*>[\s\S]*?<\/mask>\s*)?<clipPath id="[^"]*oh\d/);
    if (bc && lim > 0) { const tag = `<g clip-path="url(#${bc[1]})">`; let g = -1, k = svg.indexOf(tag);
      while (k > 0 && k < lim) { g = k; k = svg.indexOf(tag, k + 1); }
      if (g > 0) { const e = closeOf(svg, g); if (e > 0 && e < lim) return e; } }
    return chin; };
  function clothes(svg, id, layer, keepArms, sleeve) {
    const cp = /<clipPath id="([^"]*bc[^"]*)">([\s\S]*?)<\/clipPath>/.exec(svg);
    const paths = cp ? cp[2].match(/<path [^>]*\/>/g) : null;
    const torso = paths ? paths[0] : `<path d="${HOUSE_TORSO}"/>`;
    const ins = chinAt(svg);
    if (ins < 0) return svg;
    const n = ++uid;
    let out = `<defs><clipPath id="jgb${n}">${torso}</clipPath><clipPath id="jgf${n}"><rect x="-60" y="-60" width="320" height="${HEM + 60}"/></clipPath></defs>`
      + `<g clip-path="url(#jgf${n})"><g clip-path="url(#jgb${n})">${layer}<path d="M20,${HEM - 1.4} H180" stroke="${INK}" stroke-width="3"/></g></g>`;
    // the friend's own arms kept (Pepper on drums): short sleeves on the upper arm only, cut with a cuff line
    if (keepArms && paths && paths.length > 2) out += `<defs><clipPath id="jga${n}">${paths[1]}${paths[2]}</clipPath><clipPath id="jgs${n}"><rect x="56" y="120" width="88" height="120"/></clipPath></defs>`
      + `<g clip-path="url(#jga${n})"><g clip-path="url(#jgs${n})"><rect x="20" y="120" width="160" height="120" fill="${sleeve}"/></g><path d="M56,150 V214 M144,150 V214" stroke="${INK}" stroke-width="3"/></g>`;
    return svg.slice(0, ins) + out + svg.slice(ins);
  }
  // shoes and boots go in UNDER the clothes (just before them), so the pant hem covers their tops; only the feet show
  const underClothes = (svg, s) => { const ins = chinAt(svg); return ins < 0 ? svg : svg.slice(0, ins) + s + svg.slice(ins); };
  // ---------- 2. anchors ----------
  const hatTf = (id) => { const [x, y, w] = AN(id).head, k = w / 144; return `translate(${(x + w / 2).toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)}) translate(-100 -46) translate(0 -10)`; };
  const faceTf = (id) => { const [[a, ay], [b, by]] = AN(id).eyes, ey = (ay + by) / 2, sx = (b - a) / 48, sy = AN(id).ring[1] / 26;
    return `translate(${((a + b) / 2).toFixed(1)} ${ey.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-100 -104)`; };
  // the neck: just under the head clip's bottom (house head 162). A deeper or wider head (Snowball) moves neck pieces down
  // so they sit under the chin, never on it
  const neckTf = (id) => { const [, y, w, h] = AN(id).head, dy = Math.max(0, (y + h - 162) * 2 + (w - 144) * 0.3); return `translate(0 ${dy.toFixed(1)})`; };
  const onTop = (svg, s) => svg.replace(/<\/svg>\s*$/, `${s}</svg>`);
  // ---------- 3. face paint: under the features, clipped to the head ----------
  function paintFace(svg, id, design, base) {
    // the friend's own brows (the little cream marks above the eyes) are kept in their usual spot and moved on top of
    // the paint; on the white base they would vanish, so each metal design puts black under them and the brows go
    // cream-white (Pepper: white on her black half, black on her white half)
    const keptBrows = [], BROWS = /<ellipse cx="[\d.]+" cy="(7\d|8\d|9[0-4])(\.\d+)?" rx="(6\.5|9)" ry="(3\.6|5\.5)" fill="#[0-9a-fA-F]{6}"( transform="[^"]*")?\s*\/>/g;
    // (wherever they sit in the drawing; each keeps the transforms of the groups it sat in, e.g. Lion's head lift)
    const tfAt = (t, i) => { const re = /<g\b[^>]*>/g; let m, out = ""; while ((m = re.exec(t)) && m.index < i) { const tf = /transform="([^"]*)"/.exec(m[0]); if (tf && closeOf(t, m.index) > i) out += tf[1] + " "; } return out.trim(); };
    svg = svg.replace(BROWS, (m, ...r) => { const tf = tfAt(svg, r[r.length - 2]); keptBrows.push(tf ? `<g transform="${tf}">${m}</g>` : m); return ""; });
    const hc = /<clipPath id="([^"]*hc[^"]*)">/.exec(svg), n = ++uid;
    const clip = hc ? `url(#${hc[1]})` : `url(#jgh${n})`;
    const defs = hc ? "" : `<defs><clipPath id="jgh${n}"><path d="${HOUSE_HEAD}"/></clipPath></defs>`;
    const layer = `${defs}<g clip-path="${clip}">${base ? `<rect x="-60" y="-60" width="320" height="320" fill="${PAINT_W}"/>` : ""}<g transform="${faceTf(id)}">${design}</g></g>`;
    const eye0 = svg.search(/<ellipse[^>]*rx="8" ry="13" fill="#fffaf2"/), headFill = eye0 > 0 ? svg.lastIndexOf('d="M100,52 C146', eye0) : -1;
    let at = hc ? svg.indexOf(`clip-path="url(#${hc[1]})"`, Math.max(headFill, svg.indexOf("_chin"))) : -1;
    if (at > eye0 && eye0 > 0) at = -1;
    if (at > 0) at = svg.lastIndexOf("<g", at);
    if (at < 0) { const e = svg.search(/<ellipse[^>]*rx="8" ry="13" fill="#fffaf2"/); at = e > 0 ? svg.lastIndexOf("<g", e) : -1; }
    // any paint replaces Luigi's blaze (it would read as a stray line on the paint)
    const BLAZE = /<path d="M99\.3,50 H100\.7 L103\.5,118 H96\.5 Z" fill="#fffaf2"\s*\/>/g;
    const noBrows = (t) => { t = t.replace(BLAZE, ""); return base ? t.replace(/<(path|ellipse)[^>]*fill="#5e5359"[^>]*\/>/g, "") : t.replace(/fill="#5e5359"/g, `fill="${PAINT_K}"`); };
    const browsOn = () => keptBrows.map((b) => !base ? b : b.replace(/fill="#[0-9a-fA-F]{6}"/, `fill="${id === "pepper" && +/cx="([\d.]+)"/.exec(b)[1] > 100 ? PAINT_K : PAINT_W}"`)).join("");
    if (at < 0) { const t = noBrows(svg); return onTop(t, layer + browsOn()); }
    const rest = noBrows(svg.slice(at));
    return svg.slice(0, at) + layer + browsOn() + rest;
  }

  // ---------- clothes (closet units, inside the body clip) ----------
  const tee = (c, print = "") => `<rect x="20" y="130" width="160" height="100" fill="${c}"/><path d="M80,164 C90,172 110,172 120,164" fill="none" stroke="${INK}" stroke-width="2" opacity=".5"/>${print}`;
  const jeans = (c, cuff) => `<rect x="20" y="204" width="160" height="30" fill="${c}"/><path d="M20,204 H180" stroke="${INK}" stroke-width="2.6"/><path d="M100,206 V220" stroke="${INK}" stroke-width="2"/>${cuff ? `<rect x="20" y="212" width="160" height="10" fill="${cuff}"/><path d="M20,212 H180" stroke="${INK}" stroke-width="2"/>` : ""}`;
  const skirt = (c, line) => `<path d="M20,200 H180 V240 H20 Z" fill="${c}"/><path d="M20,200 H180" stroke="${INK}" stroke-width="2.6"/>${line ? `<path d="M20,212 H180" stroke="${line}" stroke-width="2.4"/>` : ""}`;
  const belt = (c, stud) => `<rect x="20" y="197" width="160" height="8" fill="${c}"/><path d="M20,197 H180 M20,205 H180" stroke="${INK}" stroke-width="2"/><rect x="93" y="195" width="14" height="12" rx="2" fill="${STUD}" ${S(1.8)}/>${stud ? [66, 78, 122, 134].map((x) => `<rect x="${x - 2.4}" y="198.6" width="4.8" height="4.8" fill="${stud}" ${S(1)}/>`).join("") : ""}`;
  const jacket = (c, studs, trim) => `<path d="M20,130 H82 L92,176 L84,262 H20 Z" fill="${c}" ${S(3.2)}/><path d="M180,130 H118 L108,176 L116,262 H180 Z" fill="${c}" ${S(3.2)}/>
    ${trim ? `<path d="M82,132 L92,176 L84,262 M118,132 L108,176 L116,262" fill="none" stroke="${trim}" stroke-width="2.4"/>` : ""}
    <path d="M82,160 L72,180 L88,192 M118,160 L128,180 L112,192" fill="none" ${S(2.4)}/>${studs ? [[70, 168], [64, 182], [130, 168], [136, 182], [78, 210], [122, 210]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${STUD}" ${S(1.4)}/>`).join("") : `<circle cx="86" cy="210" r="2.6" fill="${trim || STUD}" ${S(1.2)}/>`}`;
  const vestFringe = (c) => `<path d="M20,140 H80 L94,190 L90,202 H20 Z M180,140 H120 L106,190 L110,202 H180 Z" fill="${c}" ${S(3)}/>
    ${[64, 72, 80, 120, 128, 136].map((x) => `<path d="M${x},203 V211" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M${x - 2.6},203 V211 M${x + 2.6},203 V211" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`).join("")}
    <path d="M66,184 C72,188 80,188 86,184 M114,184 C120,188 128,188 134,184" fill="none" stroke="#fff1dc" stroke-width="1.6" stroke-dasharray="3 3"/>`;
  // an explorer's vest: two front panels, a pocket with a flap on each
  const vestPockets = (c) => `<path d="M20,140 H82 L96,196 L92,206 H20 Z M180,140 H118 L104,196 L108,206 H180 Z" fill="${c}" ${S(3)}/>
    <rect x="64" y="182" width="18" height="14" rx="2" fill="${c}" ${S(2)}/><path d="M64,182 H82 L80,188 H66 Z" fill="${c}" ${S(1.8)}/><rect x="118" y="182" width="18" height="14" rx="2" fill="${c}" ${S(2)}/><path d="M118,182 H136 L134,188 H120 Z" fill="${c}" ${S(1.8)}/>`;
  // a hoodie: the body, a kangaroo pocket and two drawstrings down from the neck (no hood: it would sit like hair)
  const hoodie = (c, pocket) => `<rect x="20" y="130" width="160" height="100" fill="${c}"/><path d="M70,192 H130 L138,214 H62 Z" fill="${pocket || c}" ${S(2.2)}/><path d="M74,196 L68,212 M126,196 L132,212" stroke="${INK}" stroke-width="1.6" opacity=".55"/>
    <path d="M92,162 V184 M108,162 V184" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M92,162 V184 M108,162 V184" stroke="${CRM}" stroke-width="2" stroke-linecap="round"/>`;
  // a suit: a shirt, a thin tie, a jacket with lapels
  const suit = (c, tie, shirt = CRM) => `<rect x="20" y="130" width="160" height="100" fill="${shirt}"/>${P("M97,164 H103 L104,200 L100,206 L96,200 Z", tie, 1.8)}${P("M95,160 H105 L103,168 H97 Z", tie, 1.6)}` + jacket(c, false);
  // a shiny vest (funk): the band vest, with sparkles on the cloth
  const shinyVest = (c, shirt, sp) => L.vest(c, null, CRM).replace(/fill="#fff4dc"/, `fill="${shirt}"`) + L.sparkle([[60, 168], [70, 190], [62, 208], [140, 168], [130, 190], [138, 208]], sp);
  const dots = (c, rows) => rows.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}"/>`).join("");
  const DOTS = [[74, 178], [126, 178], [64, 198], [100, 194], [136, 198], [82, 212], [118, 212]];
  const flower = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-4" rx="2.6" ry="3.6" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="1.8" fill="#ffe08a"/></g>`;
  // a lapel flower with an outline (Latin: a coral bloom; Ballads: a rose), on the left of the chest
  const lapel = (c, rose) => `<g transform="translate(78 178)">${rose
    ? `<path d="M-2,7 L-7,13 M0,7 L4,12" stroke="#4f9e64" stroke-width="2.6" stroke-linecap="round"/><circle r="7" fill="${c}" ${S(2)}/><path d="M-3.4,-1 C-2,-4.6 3.4,-4 3,0 C2.6,3.4 -2,3.4 -1.4,0.4" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`
    : `${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5.4" rx="4" ry="5.2" fill="${c}" ${S(1.6)} transform="rotate(${a})"/>`).join("")}<circle r="2.6" fill="#ffe08a" ${S(1.2)}/>`}</g>`;
  // a flower tucked by the friend's left ear (on our right) (head space: designed on the house head, moved by hatTf)
  const earFlower = (c, rose) => `<g transform="translate(142 64) scale(1.5)">${lapel(c, rose).replace('translate(78 178)', 'translate(0 0)')}</g>`;
  const heart = (x, y, c, k = 1, w = 1.6) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0,6 C-12,-2 -10,-12 -4,-12 C-1,-12 0,-9 0,-8 C0,-9 1,-12 4,-12 C10,-12 12,-2 0,6 Z" fill="${c}" ${w ? S(w) : ""}/>`;
  const star = (x, y, ro, ri, n = 5, rot = -90) => { let d = ""; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? ri : ro, a = (rot + i * 180 / n) * Math.PI / 180; d += (i ? "L" : "M") + (x + r * Math.cos(a)).toFixed(1) + "," + (y + r * Math.sin(a)).toFixed(1); } return d + "Z"; };
  // a pixel print (chiptune): little squares in two colours all over the tee
  const pixelPrint = (a, b) => { let r = ""; for (let y = 168, j = 0; y < 220; y += 12, j++) for (let x = 30 + (j % 2) * 8, k = 0; x < 172; x += 16, k++) r += `<rect x="${x}" y="${y}" width="6" height="6" fill="${(k + j) % 2 ? b : a}"/>`; return r; };
  // anchored at the neck (house neck line ~160, centre x 100): drawn on top, after the head, so it sits under the chin
  const kerchief = (c, dot) => `<path d="M80,162 C90,168 110,168 120,162 L100,186 Z" fill="${c}" ${S(2.6)}/>${dot ? `<circle cx="100" cy="174" r="2" fill="${dot}"/><circle cx="92" cy="167" r="1.6" fill="${dot}"/><circle cx="108" cy="167" r="1.6" fill="${dot}"/>` : ""}`;
  const bolo = `<path d="M94,163 L98,192 M106,163 L102,192" stroke="${INK}" stroke-width="2.2" fill="none"/><circle cx="100" cy="176" r="5.4" fill="#7fd3c8" ${S(2)}/><circle cx="100" cy="176" r="1.8" fill="${GOLD}"/>`;
  const collar = (c) => `<path d="M80,162 C86,174 96,176 100,168 C104,176 114,174 120,162 Z" fill="${c}" ${S(2.2)}/>`;
  const bigCollar = (c) => `<path d="M86,160 L74,180 L96,168 Z M114,160 L126,180 L104,168 Z" fill="${c}" ${S(2.2)}/>`;
  // an explorer's scarf: a wrap under the chin and one tail
  const scarf = (c, edge, noTail) => `<path d="M74,158 C88,168 112,168 126,158 L128,170 C112,180 88,180 72,170 Z" fill="${c}" ${S(2.4)}/>${noTail ? "" : `<path d="M106,174 L118,200 L108,204 L98,176 Z" fill="${c}" ${S(2.2)}/>${edge ? `<path d="M109,201 L117,197" stroke="${edge}" stroke-width="2.2" stroke-linecap="round"/>` : ""}`}`;
  // a satchel: the strap from the right shoulder down to the left hip, the bag low on the left hip (inside the body clip)
  const satchel = (c, strap) => `<path d="M142,150 L72,206" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M142,150 L72,206" stroke="${strap}" stroke-width="5" stroke-linecap="round"/>
    <rect x="50" y="198" width="32" height="20" rx="4" fill="${c}" ${S(2.4)}/><path d="M50,200 H82 L80,208 H52 Z" fill="${strap}" ${S(2)}/><circle cx="66" cy="208" r="2" fill="${GOLD}" ${S(1)}/>`;

  // ---------- on the head (designed on the house head, top 46; moved by hatTf) ----------
  const cowboy = (c, band) => `<path d="M70,50 C66,30 76,16 88,18 C95,20 97,27 100,25 C103,27 105,20 112,18 C124,16 134,30 130,50 Z" fill="${c}" ${S(3)}/>
    <path d="M70,43 C90,47 110,47 130,43 L130,50 C110,54 90,54 70,50 Z" fill="${band}" ${S(2.2)}/>
    <path d="M38,50 C34,40 50,42 66,47 C84,52 116,52 134,47 C150,42 166,40 162,50 C158,62 138,62 100,62 C62,62 42,62 38,50 Z" fill="${c}" ${S(3)}/>`;
  const bowScarf = (c) => `<path d="M100,50 L80,38 C74,36 72,40 72,48 C72,56 74,60 80,58 Z M100,50 L120,38 C126,36 128,40 128,48 C128,56 126,60 120,58 Z" fill="${c}" ${S(2.6)}/><circle cx="100" cy="50" r="6" fill="${c}" ${S(2.4)}/>${dots(CRM, [[80, 46], [120, 46]])}`;
  const strawHat = (c, band) => cowboy(c, band) + flower(118, 46, "#6f8fd8");
  // a pork-pie hat (ska): a short flat-topped crown, a band, a narrow brim
  const porkpie = (c, band) => `<path d="M68,52 L72,26 C88,21 112,21 128,26 L132,52 Z" fill="${c}" ${S(3)}/><path d="M70,40 H130 L131.6,50 H68.4 Z" fill="${band}" ${S(2)}/>
    <path d="M48,54 C48,45 152,45 152,54 C152,61 48,61 48,54 Z" fill="${c}" ${S(3)}/>`;
  const Kp = (d, w = 2) => P(d, PAINT_K, w);
  // ---------- face paint, face space (eyes at 76,104 and 124,104; ring 16 x 26). Black and white only. ----------
  // Metal: a full cream-white base and one bold eye-shape design each. No symbols: no hearts, suns, moons, stars,
  // diamonds or dots as decorations. Eye rings, pupils, cheeks, nose, mouth, muzzle and patches stay on top. Nothing
  // runs along the top of the head (a fringe) or under the mouth (a beard).
  // the right eye's shape: the left one's path with every x mirrored about the face's middle line (x 100)
  const mirrorD = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(2)},${y}`);
  const pair = (d, w = 2.2) => Kp(d, w) + Kp(mirrorD(d), w);
  const DESIGNS = {
    // (each design runs black under the friend's brows, which sit on top in cream-white)
    // Lion: a tall black diamond round each eye
    lion: pair("M76,60 L98,104 L76,146 L54,104 Z"),
    // Luigi: a thick black ring round each eye
    // (a filled ring, the hole a little low, so the top of the ring runs under his brows)
    luigi: pair("M76,66 C96,66 108,82 108,102 C108,122 96,138 76,138 C56,138 44,122 44,102 C44,82 56,66 76,66 Z M76,87 C64,87 58,96 58,106 C58,117 65,125 76,125 C87,125 94,117 94,106 C94,96 88,87 76,87 Z"),
    // Snowball: a big black teardrop round each eye, its point sweeping down and out onto the cheek
    snowpig: pair("M80,66 C96,68 98,92 96,106 C94,120 80,134 50,150 C54,132 52,118 54,104 C56,84 66,66 80,66 Z"),
    // Leelee: her panda patches painted bigger and bolder, a slanted almond round each eye sweeping down and out
    leelee: pair("M96,76 C102,96 98,118 84,128 C68,138 44,134 44,114 C46,94 66,74 96,76 Z", 2.4),
    // Pepper: the face split clean down the middle, her left half black and her right half cream
    pepper: Kp("M100,-40 V240 H-60 V-40 Z", 2.4),
  };
  // Metalcore: no white base; a clean cream-edged black band across the eyes (no cheek bars: they read as stripes), and the band's eye
  // shape varies per friend (Lion pointed, Luigi a long rounded bar, Snowball a drop pointing up, Leelee a slanted almond, Pepper a flat-topped cat-eye).
  // The brows stay in their usual spot on top: Lion's, Luigi's and Snowball's shapes stop below them, Pepper's (her brows
  // touch her eye rings) rises to run under hers
  const CK = (d) => `<path d="${d}" fill="${PAINT_K}" stroke="${PAINT_W}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const CKpair = (d) => CK(d) + CK(mirrorD(d));
  const BAND = CK("M20,98 C60,95 140,95 180,98 L180,110 C140,113 60,113 20,110 Z"), BARS = CK("M30,134 L60,131 L58,141 L32,144 Z M170,134 L140,131 L142,141 L168,144 Z");
  const CORE_EYES = {
    lion: "M76,88 L95,104 L76,128 L57,104 Z",
    luigi: "M62,90 H90 C98,90 102,96 102,104 C102,112 98,118 90,118 H62 C54,118 50,112 50,104 C50,96 54,90 62,90 Z",
    snowpig: "M76,88 C84,92 94,98 93,106 C92,116 84,124 76,124 C68,124 60,116 59,106 C58,98 68,92 76,88 Z",
    leelee: "M94,84 C98,100 92,120 76,130 C62,138 52,130 54,116 C56,100 74,84 94,84 Z",
    pepper: "M98,74 C100,104 92,120 74,120 C58,120 50,110 50,90 C62,78 80,72 98,74 Z",
  };
  // (the band and both eye shapes as one cream-edged black shape: the band first, then the eyes, then the band again
  // without its edge, so no cream line cuts between them)
  // (each eye shape a little bigger than drawn, about the eye's centre, so it reads past the band)
  const grow = (d, k) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(76 + (x - 76) * k).toFixed(2)},${+(104 + (y - 104) * k).toFixed(2)}`);
  const core = (id) => BAND + CKpair(grow(CORE_EYES[id], 1.18)) + `<path d="M22,99.6 C60,96.6 140,96.6 178,99.6 L178,108.4 C140,111.4 60,111.4 22,108.4 Z" fill="${PAINT_K}"/>`;

  // ---------- boots and shoes, at the feet (80,238) and (120,238), in UNDER the clothes ----------
  // Each covers one foot (the round lobe at the bottom of the body); the shaft rises to y 200, inside the body, so the
  // pant or skirt hem always covers its top. o: { trim (stitching), sole, toe (a toe cap), pat: "check" }
  function shoes(c, o = {}) {
    const one = (x, dir) => { const a = x - 14 * dir, b = x + 13 * dir, n = ++uid;   // a: inner edge, b: outer edge, dir: the toe's way
      const d = `M${a},200 H${b} V226 C${b + 2 * dir},229 ${b + 7 * dir},230 ${b + 11 * dir},232 C${b + 17 * dir},234 ${b + 17 * dir},242 ${b + 9 * dir},242 H${a} Z`;
      const box = (x0, x1, y0, y1, f) => `<rect x="${Math.min(x0, x1)}" y="${y0}" width="${Math.abs(x1 - x0)}" height="${y1 - y0}" fill="${f}"/>`;
      let s = o.pat === "check" ? `<defs><pattern id="jgk${n}" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${CRM}"/><rect width="3.5" height="3.5" fill="${c}"/><rect x="3.5" y="3.5" width="3.5" height="3.5" fill="${c}"/></pattern></defs>` : "";
      s += `<defs><clipPath id="jgc${n}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${o.pat === "check" ? `url(#jgk${n})` : c}"/><g clip-path="url(#jgc${n})">`;
      if (o.toe) s += box(x + 3 * dir, x + 40 * dir, 226, 250, o.toe) + `<path d="M${x + 3 * dir},226 V250" stroke="${INK}" stroke-width="2"/>`;
      if (o.sole) s += box(a - 10 * dir, b + 30 * dir, 237, 250, o.sole) + `<path d="M${a - 10 * dir},237 H${b + 30 * dir}" stroke="${INK}" stroke-width="2"/>`;
      s += `</g><path d="${d}" fill="none" ${S(3)}/>`;
      if (!o.sole) s += `<path d="M${a},242 H${a + 9 * dir} V237 H${a} Z" fill="${o.heel || "#5a3a2a"}" ${S(2)}/>`;
      if (o.trim) s += `<path d="M${a + 4 * dir},223 C${x},227 ${x + 4 * dir},223 ${b - 2 * dir},227" fill="none" stroke="${o.trim}" stroke-width="2.4" stroke-linecap="round"/>`;
      if (o.lace) s += `<path d="M${x - 2 * dir},229 L${x + 6 * dir},227 M${x - 1 * dir},233 L${x + 7 * dir},231" stroke="${o.lace}" stroke-width="2" stroke-linecap="round"/>`;
      return s; };
    return one(79, -1) + one(121, 1);
  }
  const boots = (c, trim) => shoes(c, { trim });
  const sneakers = (c, lace = CRM, sole = CRM) => shoes(c, { sole, lace });

  // ---------- held instruments (local: body at the origin, neck along +x) ----------
  function guitar(kind, c, o = {}) {
    if (kind === "keytar") {   // a keytar: a slim keyboard body, a handle neck with a grip, no strings
      let keys = ""; for (let i = 1; i < 12; i++) keys += `M${-36 + i * 6},-7 V7 `;
      const blacks = [1, 2, 4, 5, 6, 8, 9].map((i) => `<rect x="${-36 + i * 6 - 1.8}" y="-7" width="3.6" height="8" fill="${INK}"/>`).join("");
      return `${P("M-46,-14 H28 C40,-14 46,-8 46,0 C46,8 40,14 28,14 H-46 C-52,14 -52,-14 -46,-14 Z", c, 2.8)}<rect x="-36" y="-7" width="66" height="14" rx="1.6" fill="#fffdf8" ${S(1.8)}/><path d="${keys}" stroke="${INK}" stroke-width=".9"/>${blacks}
        ${P("M44,-4.6 H108 V4.6 H44 Z", o.board || BLK, 2.2)}${[60, 70, 80, 90].map((x) => `<rect x="${x}" y="-3" width="6" height="6" rx="1.4" fill="${o.trim || STUD}" ${S(1)}/>`).join("")}${P("M108,-7 C114,-8 118,-4 118,0 C118,4 114,8 108,7 Z", c, 2.2)}
        <circle cx="-42" cy="-8" r="2.2" fill="${o.trim || STUD}" ${S(1)}/><circle cx="-42" cy="0" r="2.2" fill="${o.trim || STUD}" ${S(1)}/>`;
    }
    const bass = /bass/.test(kind), nl = bass ? 112 : 96, nStr = bass ? (o.five ? 5 : 4) : 6, bd = o.board || "#3a2a26";
    let body = "", extra = "";
    if (kind === "hollow") { body = "M-34,0 C-34,-22 -18,-28 -6,-22 C2,-18 6,-26 16,-24 C30,-21 32,-8 30,0 C32,8 30,21 16,24 C6,26 2,18 -6,22 C-18,28 -34,22 -34,0 Z";
      extra = `<path d="M-22,-14 c-4,3 4,7 0,11 M-22,14 c-4,-3 4,-7 0,-11" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>${P("M-6,-8 h8 v16 h-8 Z", STUD, 1.6)}${P("M-32,-6 h6 v12 h-6 Z", STUD, 1.6)}`; }
    if (kind === "acoustic" || kind === "acbass") { body = "M-38,0 C-38,-22 -25,-28 -12,-23 C-4,-20 0,-17 8,-18 C23,-21 31,-13 31,0 C31,13 23,21 8,18 C0,17 -4,20 -12,23 C-25,28 -38,22 -38,0 Z";
      extra = `<circle cx="6" cy="0" r="9.4" fill="#fff1dc" ${S(1.6)}/><circle cx="6" cy="0" r="6.6" fill="#3a2a26"/>${P("M-29,-8 h6 v16 h-6 Z", "#5a3a2a", 1.8)}`; }
    if (kind === "flyingv") { body = "M24,-8 L-42,-28 C-46,-28 -46,-22 -42,-18 L2,0 L-42,18 C-46,22 -46,28 -42,28 L24,8 Z";
      extra = `${P("M-2,-6 h7 v12 h-7 Z", BLK, 1.6)}${P("M10,-6 h7 v12 h-7 Z", BLK, 1.6)}<path d="M18,-5 L-36,-22 M18,5 L-36,22" stroke="${o.trim || STUD}" stroke-width="1.8"/>`; }
    if (kind === "offset" || kind === "pbass") { body = "M-34,-4 C-36,-20 -22,-25 -10,-21 C0,-18 8,-25 20,-23 C29,-21 29,-11 23,-5 C31,3 31,18 19,22 C9,25 0,18 -10,22 C-27,26 -32,10 -34,-4 Z";
      extra = `<path d="M-24,-12 C-14,-16 0,-14 6,-8 C12,-2 10,10 0,14 C-10,18 -22,14 -26,6 Z" fill="${o.guard || CRM}" ${S(1.8)}/>${P("M-12,-7 h7 v14 h-7 Z", BLK, 1.6)}`; }
    if (kind === "pointy" || kind === "pointybass") { body = "M-32,0 C-32,-14 -24,-20 -12,-16 L4,-12 L30,-28 L18,-8 L24,0 L18,6 L32,22 L4,12 L-12,16 C-24,20 -32,14 -32,0 Z";
      extra = `${P("M-6,-7 h7 v14 h-7 Z", BLK, 1.6)}${P("M-20,-7 h7 v14 h-7 Z", BLK, 1.6)}<path d="M-29,0 C-29,-11 -22,-16 -12,-13" fill="none" stroke="${o.trim || STUD}" stroke-width="2"/>`; }
    if (kind === "banjo") { body = "M-24,0 A24,24 0 1 0 24,0 A24,24 0 1 0 -24,0 Z";
      extra = `<circle r="19" fill="#fff6e4" ${S(1.8)}/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = a * Math.PI / 180; return `<circle cx="${(21.5 * Math.cos(r)).toFixed(1)}" cy="${(21.5 * Math.sin(r)).toFixed(1)}" r="1.4" fill="${INK}"/>`; }).join("")}${P("M-10,-4 h5 v8 h-5 Z", "#8a5c40", 1.4)}`; }
    const start = 22;
    const neck = P(`M${start},-4.4 H${nl} V4.4 H${start} Z`, bd, 2.2) + [44, 62, 78].map((x) => `<circle cx="${x}" cy="0" r="1.5" fill="#fff1dc"/>`).join("");
    const pointed = kind === "flyingv" || kind === "pointy" || kind === "pointybass";
    const head = pointed ? P(`M${nl},-5 L${nl + 26},-11 L${nl + 22},2 L${nl},5 Z`, o.headC || c, 2.2)
      : P(`M${nl},-5 C${nl + 8},-8 ${nl + 18},-8 ${nl + 22},-5 V5 C${nl + 18},8 ${nl + 8},8 ${nl},5 Z`, o.headC || (/banjo|acoustic|acbass|hollow/.test(kind) ? "#5a3a2a" : c), 2.2);
    const tun = Array.from({ length: bass ? nStr : Math.ceil(nStr / 2) }, (_, i) => `<circle cx="${nl + 5 + (bass ? (i % (Math.ceil(nStr / 2))) * 7 : i * 7)}" cy="${bass && i >= Math.ceil(nStr / 2) ? 8.4 : -8.4}" r="2.2" fill="${STUD}" ${S(1.2)}/>`).join("");
    let str = ""; for (let i = 0; i < nStr; i++) { const y = (i - (nStr - 1) / 2) * (6 / nStr); str += `M${kind === "banjo" ? -12 : -26},${y.toFixed(2)} H${nl + 4} `; }
    return `${P(body, c, 2.8)}${extra}${neck}${head}${tun}<path d="${str}" stroke="#fff1dc" stroke-width=".7" fill="none"/>${kind === "banjo" ? "" : P("M-28,-5 h5 v10 h-5 Z", o.bridge || BLK, 1.4)}`;
  }
  const fiddle = (c) => `<g transform="translate(130 178) rotate(-14)">${P("M-22,0 C-22,-10 -16,-12 -10,-10 C-6,-9 -4,-12 0,-12 C6,-12 8,-9 12,-10 C18,-12 22,-8 22,0 C22,8 18,12 12,10 C8,9 6,12 0,12 C-4,12 -6,9 -10,10 C-16,12 -22,10 -22,0 Z", c, 2.4)}
    <path d="M-6,-6 c-2,2 2,4 0,6 M6,-6 c2,2 -2,4 0,6" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>${P("M18,-3 H46 V3 H18 Z", "#3a2a26", 1.8)}${P("M46,-4 C54,-6 56,4 48,4 Z", c, 1.8)}<path d="M-16,-1.5 H46 M-16,1.5 H46" stroke="#fff1dc" stroke-width=".6"/></g>`;
  const bow = `<path d="M58,212 L176,150" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M58,212 L176,150" stroke="#a06d4b" stroke-width="2" stroke-linecap="round"/><path d="M62,216 L178,155" stroke="#fff1dc" stroke-width="1.4" stroke-linecap="round"/>`;

  // re-posed arms from the shoulder anchors: fur tubes; a sleeve over the shoulder end (round ends, so it covers the fur's
  // round shoulder end); arm warmers are straight-sided bands; cuffs and wristbands are flat bands (square studs)
  function arm(d, fur, paw, at, o = {}) {
    let s = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fur}" stroke-width="21" stroke-linecap="round"/>`;
    if (o.sleeve) { const L2 = o.long ? 74 : 34; s += `<path d="${d}" pathLength="100" fill="none" stroke="${INK}" stroke-width="30" stroke-dasharray="${L2} 200" stroke-linecap="round"/><path d="${d}" pathLength="100" fill="none" stroke="${o.sleeve}" stroke-width="21" stroke-dasharray="${L2 - 2} 200" stroke-linecap="round"/>`; }
    if (o.warmer) s += `<path d="${d}" pathLength="100" fill="none" stroke="${INK}" stroke-width="30" stroke-dasharray="0 40 46 200"/><path d="${d}" pathLength="100" fill="none" stroke="${o.warmer[0]}" stroke-width="21" stroke-dasharray="0 41 44 200"/><path d="${d}" pathLength="100" fill="none" stroke="${o.warmer[1]}" stroke-width="21" stroke-dasharray="0 45 36 200"/>`;
    if (o.cuff) s += `<path d="${d}" pathLength="100" fill="none" stroke="${INK}" stroke-width="30" stroke-dasharray="0 70 12 200" stroke-linecap="round"/><path d="${d}" pathLength="100" fill="none" stroke="${o.cuff}" stroke-width="22" stroke-dasharray="0 71 10 200" stroke-linecap="round"/>`;
    if (o.band) s += `<path d="${d}" pathLength="100" fill="none" stroke="${INK}" stroke-width="30" stroke-dasharray="0 58 16 200"/><path d="${d}" pathLength="100" fill="none" stroke="${o.band}" stroke-width="22" stroke-dasharray="0 59 14 200"/><path d="${d}" pathLength="100" fill="none" stroke="${STUD}" stroke-width="3.4" stroke-dasharray="0 62.5 .1 4 .1 4 .1 200" stroke-linecap="square"/>`;
    return s + (at ? `<ellipse cx="${at[0]}" cy="${at[1]}" rx="13" ry="11.5" fill="${paw}" stroke="${INK}" stroke-width="4"/>` : "");
  }
  // the same arm drawn in the scene (closet units moved onto a player standing at x, fy)
  const inScene = (x, fy, s) => { const k = L.H / 290; return `<g transform="translate(${(x - 100 * k).toFixed(2)} ${(fy - 238 * k).toFixed(2)}) scale(${k.toFixed(4)})">${s}</g>`; };
  // shoulders: the sides of the body, well below the head: (66,184) and (134,184). Every re-posed arm starts there.
  const FRET = "M134,184 C148,184 160,180 168,174", STRUM = "M66,184 C54,196 60,208 84,205", PAW_F = [169, 174], PAW_S = [86, 205];
  const spikes = (x, y, r) => `<g transform="rotate(${r} ${x} ${y})">${[-1, 0, 1].map((i) => P(`M${x + i * 7 - 3},${y} L${x + i * 7},${y - 8} L${x + i * 7 + 3},${y} Z`, STUD, 1.4)).join("")}</g>`;
  function held(fur, pw, kind, c, o) {
    const a = o.arm || {};
    if (kind === "fiddle") return fiddle(c) + arm("M134,184 C150,180 160,170 166,162", fur, pw, [166, 162], a) + arm("M66,184 C56,192 56,200 62,206", fur, pw, [62, 207], a) + bow;
    return `<g transform="translate(90 206) rotate(-22)${kind === "acbass" ? " scale(1.3)" : /bass/.test(kind) ? " scale(1.16)" : ""}">${guitar(kind, c, o)}</g>` + arm(FRET, fur, pw, PAW_F, a) + `<g class="jz-pluck">${arm(STRUM, fur, pw, PAW_S, a)}</g>`
      + (a.spike ? spikes(158, 174, -12) + spikes(70, 207, 20) : "");
  }
  const strip = (svg) => L.noArms(svg).replace(/<g class="jz-pluck">[\s\S]*?<\/g><\/svg>\s*$/, "</svg>");

  // ---------- one look, the same steps for every friend ----------
  // look = { body, keepArms, sleeve, paint: design key | "core", hat, neck, shoes, hold: [kind, colour, opts], noArms }
  function wear(look, id) {
    return (svg) => {
      const fur = ((window.JJ_FUR || {})[id]) || ["#ffcf7a", "#ffcf7a"];
      if (look.hold || look.noArms) svg = strip(svg);
      if (look.body) svg = clothes(svg, id, look.body, look.keepArms, look.sleeve || "#3a2a26");
      if (look.shoes) svg = underClothes(svg, look.shoes);   // goes in at the same spot, so just BEFORE the clothes
      if (look.paint) svg = paintFace(svg, id, look.paint === "core" ? core(id) : DESIGNS[id], look.paint !== "core");
      if (look.neck) svg = onTop(svg, `<g transform="${neckTf(id)}">${look.neck}</g>`);
      if (look.hat) svg = onTop(svg, `<g transform="${hatTf(id)}">${look.hat}</g>`);
      if (look.hold) svg = onTop(svg, held(fur[0], fur[1], look.hold[0], look.hold[1], look.hold[2] || {}));
      return svg;
    };
  }

  // ---------- the stage props per genre (scene units; the player stands at x, fy) ----------
  // Leelee plays with her arms hidden under the piano: no arms or sleeves drawn, only her body behind it
  const piano = (cs, tr) => (x, y) => L.piano(x, y + 9, cs, tr);
  // Luigi's saxophone and Snowball's trumpet, as in the jazz look, with sleeves on the arms (both arms from the shoulders)
  const saxFront = (sleeve) => (x, y) => L.sax(x, y, K) + inScene(x, y, arm("M68,184 C60,188 58,194 64,198", "#7d7a8f", null, null, { sleeve, long: true }))
    + L.paw(x - 12, y - 21, "#fffaf2", 5.4, 4.6, -90) + inScene(x, y, arm("M134,184 C144,206 108,214 82,209", "#7d7a8f", "#fffaf2", [80, 209], { sleeve, long: true }));
  const hornFront = (sleeve, long = true) => (x, y) => inScene(x, y, arm("M132,180 C140,188 146,194 152,190", "#fcf5e9", null, null, { sleeve, long: true })) + L.trumpet(x - 2, y, K, 5)
    + L.paw(x + 20, y - 18, "#fcf5e9", 5.4, 4.6, 40) + inScene(x, y, arm("M68,186 C86,202 116,192 132,174", "#fcf5e9", "#fcf5e9", [134, 171], { sleeve, long }));
  function kit(o) {
    return (x, y) => {
      const k = K * 0.7, sh = o.shell, hd = o.head || L.CREAM, cy = o.cym || GOLD;
      const cym = (cx, cyy, w) => P(`M${cx - w},${cyy} C${cx - w / 2},${cyy - 7} ${cx + w / 2},${cyy - 7} ${cx + w},${cyy} C${cx + w / 2},${cyy + 5} ${cx - w / 2},${cyy + 5} ${cx - w},${cyy} Z`, cy, 2.2);
      const drum = (cx, r, em) => `<circle cx="${cx}" cy="-28" r="${r}" fill="${sh}" ${S(2.8)}/><circle cx="${cx}" cy="-28" r="${r - 6}" fill="${hd}" ${S(2.2)}/>${em ? `<path transform="translate(${cx} -28) scale(${((r - 6) / 22).toFixed(2)})" d="${em}" fill="${o.em || GOLD}" ${S(1.8)}/>` : ""}`;
      const E = o.mark === "none" ? "" : o.mark === "ring" ? "M0,-10 A10,10 0 1 0 0.1,-10 Z M0,-5 A5,5 0 1 1 -0.1,-5 Z" : "M0,-9 L2.6,-3 L9,-2.6 L4,1.6 L5.6,8 L0,4.6 L-5.6,8 L-4,1.6 L-9,-2.6 L-2.6,-3 Z";
      let s = P("M66,-2 L70,-58 M70,-58 L74,-2", "none", 3.2) + `<g class="jz-ride">${cym(70, -60, 26)}</g>`;
      if (o.double) {
        s += P("M-74,-2 L-70,-66 M-70,-66 L-66,-2", "none", 3.2) + cym(-70, -68, 24) + cym(44, -78, 16) + P("M44,-78 V-58", "none", 2.6);
        s += drum(-25, 25, E) + drum(25, 25, E);
        s += `<path d="M-24,-54 h18 v12 c0,4 -18,4 -18,0 Z" fill="${sh}" ${S(2.2)}/><ellipse cx="-15" cy="-54" rx="9" ry="3" fill="${hd}" ${S(1.8)}/><path d="M6,-54 h18 v12 c0,4 -18,4 -18,0 Z" fill="${sh}" ${S(2.2)}/><ellipse cx="15" cy="-54" rx="9" ry="3" fill="${hd}" ${S(1.8)}/>`;
        s += P("M-42,-4 L-48,2 M42,-4 L48,2 M-8,-4 L-4,2 M8,-4 L4,2", "none", 3);
      } else {
        s += `${P("M-54,-2 L-48,-36 M-42,-2 L-48,-36", "none", 3)}<path d="M-68,-40 V-50 H-28 V-40 C-28,-36 -68,-36 -68,-40 Z" fill="${sh}" ${S(2.4)}/><ellipse cx="-48" cy="-50" rx="20" ry="5" fill="${hd}" ${S(2.4)}/>`;
        s += drum(0, 28, E) + P("M-18,-4 L-24,2 M18,-4 L24,2", "none", 3);
      }
      return `<g class="jz-sticks">${L.stick(x - 24, y - 12, -20, K * .8)}${L.stick(x + 24, y - 12, 42, K * .8)}</g><g transform="translate(${x} ${y}) scale(${k.toFixed(3)})">${s}</g>`;
    };
  }
  const upright = (wood, purf) => (x, y) => L.bass(x - 38, y + 2, K * .75, 2, wood, purf, "#3a2a26");

  // ---------- the looks per genre ----------
  const metalTee = tee("#3a2a26", `<path d="${star(100, 194, 11, 4.6)}" fill="${RED}" ${S(1.4)}/>`), mArm = { sleeve: BLK, long: true, spike: true };
  const emoTee = (c) => tee(BLK, heart(100, 194, c, 1.1)), eArm = (w) => ({ sleeve: BLK, warmer: [BLK, w] });
  const mcTee = tee("#2a2226", heart(100, 192, CRM, 1.1) + `<path d="M100,186 L96,191 L102,195 L99,199" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`), cArm = { sleeve: BLK };
  const SPARK = "#fff6d8";
  const LOOKS = {
    // Jazz Club's own band clothes with one small touch each (the museum lounge's FITS do the clothes)
    ballad: { all: { jazz: true, extra: lapel("#d8323f", true) }, luigi: { jazz: true, ear: earFlower("#d8323f", true) }, snowpig: { jazz: true, ear: earFlower("#d8323f", true) }, leelee: { jazz: true, ear: earFlower("#d8323f", true) } },
    latin: { all: { jazz: true, ear: earFlower("#ff8a5c") } },
    rockabilly: {
      lion: { body: tee("#8fc6f0") + jeans("#4a66a0", "#8fb0d8"), neck: kerchief(RED, CRM) },
      luigi: { body: tee(CRM) + jacket(BLK, false) + jeans("#4a66a0", "#8fb0d8"), hold: ["hollow", "#e8873a", { arm: { sleeve: BLK, long: true } }] },
      snowpig: { body: tee(RED) + `<rect x="88" y="150" width="24" height="100" fill="${CRM}"/><path d="M88,150 V250 M112,150 V250" stroke="${INK}" stroke-width="2.4"/>` + dots(INK, [[100, 188], [100, 204]]) + jeans("#4a66a0", "#8fb0d8"), noArms: true },
      leelee: { body: tee(RED) + dots(CRM, DOTS), neck: collar(CRM) + kerchief(RED, CRM), hat: bowScarf(RED), noArms: true },
      pepper: { body: tee(CRM) + jeans("#4a66a0", "#8fb0d8"), keepArms: true, sleeve: CRM, neck: kerchief("#3a4680", CRM) },
    },
    country: {
      lion: { body: tee(DENIM) + vestFringe("#c98548") + jeans("#4a66a0"), hat: cowboy("#8a5c40", "#5a3a2a"), shoes: boots(RED, CRM), hold: ["acbass", "#e9c27a", { arm: { sleeve: DENIM } }] },
      luigi: { body: tee("#a9c4e8") + jeans("#4a66a0"), neck: kerchief(RED, CRM), hat: cowboy("#e0b070", "#8a5c40"), shoes: boots("#8a5c40", "#ffe08a"), hold: ["acoustic", "#e0a050", { arm: { sleeve: "#a9c4e8" } }] },
      snowpig: { body: tee("#f0c050") + vestFringe("#a06d4b") + jeans("#4a66a0"), neck: bolo, hat: cowboy("#fff1dc", "#c98548"), shoes: boots("#4f9e94", "#fff1dc"), hold: ["fiddle", "#b8642e", { arm: { sleeve: "#f0c050" } }] },
      leelee: { body: tee("#fff1dc") + [[64, 178], [86, 190], [116, 180], [136, 192]].map(([x, y]) => flower(x, y, "#6f8fd8")).join("") + skirt("#6f8fc4"), hat: strawHat("#f0d29a", "#6f8fd8"), shoes: boots("#c98548", "#fff1dc"), hold: ["banjo", "#e8c069", { board: "#5a3a2a" }] },
      pepper: { body: tee(DENIM) + jeans("#8a5c40"), keepArms: true, sleeve: DENIM, neck: kerchief("#ffd45e", CRM), hat: cowboy("#8a5c40", "#5a3a2a"), shoes: boots(RED, CRM) },
    },
    metal: {
      lion: { body: metalTee + jacket(BLK, true) + belt(BLK, STUD) + jeans("#3a3a48"), paint: "metal", hold: ["pointybass", BLK, { arm: mArm, trim: RED, headC: BLK }] },
      luigi: { body: metalTee + jacket(BLK, true) + jeans("#3a3a48"), paint: "metal", hold: ["flyingv", "#c8323e", { arm: mArm, trim: CRM }] },
      snowpig: { body: metalTee + jacket(BLK, true) + jeans("#3a3a48"), paint: "metal", hold: ["flyingv", BLK, { arm: mArm, trim: RED }] },
      leelee: { body: metalTee + jacket(BLK, true) + jeans("#2f3a6e"), paint: "metal", noArms: true },
      pepper: { body: metalTee + jacket(BLK, true) + jeans("#3a3a48"), keepArms: true, sleeve: BLK, paint: "metal" },
    },
    emo: {
      lion: { body: emoTee(PINK) + belt(CRM, BLK) + jeans("#2f3a6e"), hold: ["pbass", "#8fc6f0", { arm: eArm(PINK), guard: CRM }] },
      luigi: { body: emoTee("#8fdc9a") + belt(CRM, BLK) + jeans("#2f3a6e"), hold: ["offset", BLK, { arm: eArm("#8fdc9a"), guard: PINK }] },
      snowpig: { body: emoTee(PINK) + belt(CRM, BLK) + jeans("#2f3a6e"), hold: ["offset", "#8fdc9a", { arm: eArm(PINK), guard: CRM }] },
      leelee: { body: emoTee("#8fc6f0") + belt(CRM, BLK) + jeans("#2f3a6e"), noArms: true },
      pepper: { body: emoTee(PINK) + belt(CRM, BLK) + jeans("#2f3a6e"), keepArms: true, sleeve: BLK },
    },
    metalcore: {
      lion: { body: mcTee + jeans("#3a3a48"), paint: "core", hold: ["pointybass", "#c8323e", { arm: cArm, five: true, trim: BLK }] },
      luigi: { body: mcTee + jeans("#3a3a48"), paint: "core", hold: ["pointy", "#f3e2c4", { arm: cArm, trim: BLK, headC: BLK }] },
      snowpig: { body: mcTee + jeans("#3a3a48"), paint: "core", hold: ["pointy", "#3a4680", { arm: cArm }] },
      leelee: { body: mcTee + jeans("#2f3a6e"), paint: "core", noArms: true },
      pepper: { body: mcTee + jeans("#3a3a48"), keepArms: true, sleeve: "#2a2226", paint: "core" },
    },
    // Pop: pastel tees, light jeans, pastel sneakers; Luigi on a keytar
    pop: {
      lion: { body: tee("#8fdcc8") + jeans("#a9c4e8"), shoes: sneakers("#ffd45e"), hold: ["pbass", "#fff1dc", { arm: { sleeve: "#8fdcc8" }, guard: "#8fdcc8" }] },
      luigi: { body: tee("#ffd45e") + jeans("#a9c4e8"), shoes: sneakers("#8fc6f0"), hold: ["keytar", "#ff9fb2", { arm: { sleeve: "#ffd45e" }, trim: "#fff1dc" }] },
      snowpig: { body: tee("#8fc6f0") + jeans("#a9c4e8"), shoes: sneakers("#8fdcc8"), hold: ["offset", "#ffd45e", { arm: { sleeve: "#8fc6f0" }, guard: CRM }] },
      leelee: { body: tee("#ffb48a") + skirt("#8fdcc8"), shoes: sneakers("#fff1dc", "#ffb48a"), noArms: true },
      pepper: { body: tee("#c7e6a0") + jeans("#a9c4e8"), keepArms: true, sleeve: "#c7e6a0", shoes: sneakers("#ff9fb2") },
    },
    // Idol Pop: one matching stage jacket for the whole band, coral with gold trim, cream trousers, white sneakers
    idol: {},
    // Pop-Punk: bright tees with a star, studded wristbands, dark jeans, checkered sneakers
    poppunk: {
      lion: { body: tee("#ff7a6b", `<path d="${star(100, 192, 10, 4.2)}" fill="${CRM}" ${S(1.4)}/>`) + jeans("#2f3a6e"), shoes: shoes(BLK, { pat: "check", sole: CRM }), hold: ["pbass", "#8fdc9a", { arm: { sleeve: "#ff7a6b", band: BLK }, guard: CRM }] },
      luigi: { body: tee("#8fdc9a", `<path d="${star(100, 192, 10, 4.2)}" fill="${BLK}" ${S(1.4)}/>`) + jeans("#2f3a6e"), shoes: shoes(RED, { pat: "check", sole: CRM }), hold: ["offset", RED, { arm: { sleeve: "#8fdc9a", band: BLK }, guard: CRM }] },
      snowpig: { body: tee(BLK, `<path d="${star(100, 192, 10, 4.2)}" fill="#ffd45e" ${S(1.4)}/>`) + jeans("#4a66a0"), shoes: shoes(BLK, { pat: "check", sole: CRM }), hold: ["offset", "#8fc6f0", { arm: { sleeve: BLK, band: RED }, guard: BLK }] },
      leelee: { body: tee("#ffd45e", `<path d="${star(100, 192, 10, 4.2)}" fill="${RED}" ${S(1.4)}/>`) + skirt(BLK, RED), shoes: shoes("#3a4680", { pat: "check", sole: CRM }), noArms: true },
      pepper: { body: tee("#8fc6f0", `<path d="${star(100, 192, 10, 4.2)}" fill="${RED}" ${S(1.4)}/>`) + jeans("#2f3a6e"), keepArms: true, sleeve: "#8fc6f0", shoes: shoes(BLK, { pat: "check", sole: CRM }) },
    },
    // Ska: black suits, thin ties, pork-pie hats, black-and-white shoes; the horns keep their horns
    ska: {
      lion: { body: suit(BLK, BLK) + jeans(BLK), hat: porkpie(BLK, CRM), shoes: shoes(CRM, { toe: BLK }), hold: ["pbass", CRM, { arm: { sleeve: BLK, long: true }, guard: BLK }] },
      luigi: { body: suit(BLK, BLK) + jeans(BLK), hat: porkpie(BLK, CRM), shoes: shoes(CRM, { toe: BLK }), noArms: true },
      snowpig: { body: suit(BLK, RED) + jeans(BLK), hat: porkpie("#d9d4cc", BLK), shoes: shoes(BLK, { toe: CRM }), noArms: true },
      leelee: { body: suit(BLK, BLK) + skirt(BLK), hat: porkpie(BLK, CRM), shoes: shoes(CRM, { toe: BLK }), noArms: true },
      pepper: { body: suit(BLK, BLK) + jeans(BLK), keepArms: true, sleeve: BLK, hat: porkpie(BLK, CRM), shoes: shoes(BLK, { toe: CRM }) },
    },
    // Funk & Disco: big-collared shirts, shiny vests, bright flares, platform shoes
    funk: {
      lion: { body: shinyVest("#e8873a", "#3a8f86", SPARK) + jeans("#6a2e7a"), neck: bigCollar("#8fdcc8"), shoes: shoes("#fff1dc", { sole: "#e8873a" }), hold: ["pbass", "#6a2e7a", { arm: { sleeve: "#3a8f86", long: true }, guard: CRM }] },
      luigi: { body: shinyVest("#6a2e7a", "#ffad5c", SPARK) + jeans("#e8873a"), neck: bigCollar("#ffad5c"), shoes: shoes("#fff1dc", { sole: "#6a2e7a" }), hold: ["hollow", "#fff1dc", { arm: { sleeve: "#ffad5c", long: true } }] },
      snowpig: { body: shinyVest("#3a8f86", "#ffd45e", SPARK) + jeans("#6a2e7a"), shoes: shoes("#fff1dc", { sole: "#3a8f86" }), noArms: true },
      leelee: { body: shinyVest("#e0b04a", "#ff9fb2", SPARK) + skirt("#6a2e7a"), neck: bigCollar("#ff9fb2"), shoes: shoes("#fff1dc", { sole: "#e0b04a" }), noArms: true },
      pepper: { body: shinyVest("#3a8f86", "#ffad5c", SPARK) + jeans("#e8873a"), neck: bigCollar("#ffad5c"), keepArms: true, sleeve: "#ffad5c", shoes: shoes("#fff1dc", { sole: "#3a8f86" }) },
    },
    // Lo-Fi: soft hoodies in muted colours, joggers, comfy sneakers
    lofi: {
      lion: { body: hoodie("#9fbf9a") + jeans("#6b6a7a", "#5e5d6c"), shoes: sneakers("#fff1dc", "#9fbf9a"), hold: ["pbass", "#b8865a", { arm: { sleeve: "#9fbf9a", long: true }, guard: "#f3e2c4" }] },
      luigi: { body: hoodie("#d9b48a") + jeans("#6b6a7a", "#5e5d6c"), shoes: sneakers("#fff1dc", "#d9b48a"), hold: ["hollow", "#9a6a4a", { arm: { sleeve: "#d9b48a", long: true } }] },
      snowpig: { body: hoodie("#8aa8c8") + jeans("#6b6a7a", "#5e5d6c"), shoes: sneakers("#fff1dc", "#8aa8c8"), noArms: true },
      leelee: { body: hoodie("#d99a8a") + skirt("#6b6a7a"), shoes: sneakers("#fff1dc", "#d99a8a"), noArms: true },
      pepper: { body: hoodie("#c9b26a") + jeans("#6b6a7a", "#5e5d6c"), keepArms: true, sleeve: "#c9b26a", shoes: sneakers("#fff1dc", "#c9b26a") },
    },
    // Chiptune: tees with a pixel print, bright sneakers; Luigi on a keytar
    chiptune: {
      lion: { body: tee("#3a4680", pixelPrint("#8fdc9a", "#ffd45e")) + jeans("#2f3a6e"), shoes: sneakers("#8fdc9a", BLK), hold: ["pbass", "#8fdc9a", { arm: { sleeve: "#3a4680" }, guard: BLK }] },
      luigi: { body: tee("#c8323e", pixelPrint("#ffd45e", "#8fc6f0")) + jeans("#2f3a6e"), shoes: sneakers("#ff9fb2", BLK), hold: ["keytar", "#8fc6f0", { arm: { sleeve: "#c8323e" }, trim: "#ffd45e" }] },
      snowpig: { body: tee("#3a8f86", pixelPrint("#ffd45e", "#ff9fb2")) + jeans("#2f3a6e"), shoes: sneakers("#ffd45e", BLK), hold: ["offset", "#ff9fb2", { arm: { sleeve: "#3a8f86" }, guard: "#fff1dc" }] },
      leelee: { body: tee("#ffd45e", pixelPrint("#3a4680", "#3a8f86")) + skirt("#3a4680"), shoes: sneakers("#8fc6f0", BLK), noArms: true },
      pepper: { body: tee("#ff7a6b", pixelPrint("#fff1dc", "#3a4680")) + jeans("#2f3a6e"), keepArms: true, sleeve: "#ff7a6b", shoes: sneakers("#ffd45e", BLK) },
    },
    // Adventure: explorer vests, scarves and satchels, sturdy boots
    adventure: {
      lion: { body: tee("#f3e2c4") + vestPockets("#8a9a5a") + satchel("#a06d4b", "#6b4636") + jeans("#b8956a"), neck: scarf("#d8323f", CRM), shoes: boots("#8a5c40", "#e8c069"), hold: ["pbass", "#3a8f86", { arm: { sleeve: "#f3e2c4" }, guard: CRM }] },
      luigi: { body: tee("#a9c4e8") + vestPockets("#b8956a") + satchel("#8a5c40", "#5a3a2a") + jeans("#6b6a5a"), neck: scarf("#3a8f86", CRM), shoes: boots("#6b4636", "#e8c069"), hold: ["acoustic", "#e0a050", { arm: { sleeve: "#a9c4e8" } }] },
      snowpig: { body: tee("#f0c050") + vestPockets("#6b7a4a") + satchel("#a06d4b", "#6b4636") + jeans("#b8956a"), neck: scarf("#3a4680", CRM), shoes: boots("#8a5c40", "#e8c069"), hold: ["fiddle", "#b8642e", { arm: { sleeve: "#f0c050" } }] },
      leelee: { body: tee("#fff1dc") + vestPockets("#8a9a5a") + satchel("#a06d4b", "#6b4636") + skirt("#b8956a"), neck: scarf("#ff8a5c", CRM, true), shoes: boots("#8a5c40", "#e8c069"), noArms: true },
      pepper: { body: tee("#c7e6a0") + vestPockets("#b8956a") + satchel("#a06d4b", "#6b4636") + jeans("#6b6a5a"), keepArms: true, sleeve: "#c7e6a0", neck: scarf("#d8323f", CRM), shoes: boots("#6b4636", "#e8c069") },
    },
  };
  // Idol Pop: the same coral stage jacket on all five, gold trim, cream trousers (Leelee a cream skirt), white sneakers
  const IDOL = (low) => tee("#fff1dc") + jacket("#ff7a6b", false, GOLD) + low;
  LOOKS.idol = {
    lion: { body: IDOL(jeans("#fff1dc")), shoes: sneakers(CRM, "#ff7a6b", "#ff7a6b"), hold: ["pbass", "#fff1dc", { arm: { sleeve: "#ff7a6b", long: true }, guard: "#ff7a6b" }] },
    luigi: { body: IDOL(jeans("#fff1dc")), shoes: sneakers(CRM, "#ff7a6b", "#ff7a6b"), hold: ["offset", "#ffd45e", { arm: { sleeve: "#ff7a6b", long: true }, guard: CRM }] },
    snowpig: { body: IDOL(jeans("#fff1dc")), shoes: sneakers(CRM, "#ff7a6b", "#ff7a6b"), hold: ["keytar", "#fff1dc", { arm: { sleeve: "#ff7a6b", long: true }, trim: GOLD }] },
    leelee: { body: IDOL(skirt("#fff1dc", GOLD)), shoes: sneakers(CRM, "#ff7a6b", "#ff7a6b"), noArms: true },
    pepper: { body: IDOL(jeans("#fff1dc")), keepArms: true, sleeve: "#ff7a6b", shoes: sneakers(CRM, "#ff7a6b", "#ff7a6b") },
  };
  const ROOMS = {
    ballad: { wall: "#463a4c", panel: "#54465c", drape: "#3a4f8a", fold: "#2a3a6e" },
    latin: { wall: "#5b3b30", panel: "#6b4636", drape: "#b8503a", fold: "#8e3a2a" },
    rockabilly: { drape: "#b8323e", fold: "#8e2b27" },
    country: { wall: "#6b4636", panel: "#8a5c40", drape: "#3d6b5a", fold: "#2c5143" },
    metal: { wall: "#2a2226", panel: "#3a2e32", drape: "#5a1a22", fold: "#3e1018" },
    emo: { wall: "#2a2430", panel: "#3a3242", drape: "#2e2638", fold: "#1e1a26" },
    metalcore: { wall: "#22262e", panel: "#2e3440", drape: "#1c2448", fold: "#121836" },
    pop: { wall: "#4a5a6e", panel: "#58697e", drape: "#3a8f86", fold: "#2c6e67" },
    idol: { wall: "#4a3448", panel: "#5a4058", drape: "#b8326e", fold: "#8e2656" },
    poppunk: { wall: "#33383a", panel: "#424a4c", drape: "#3f7a4a", fold: "#2e5c37" },
    ska: { wall: "#2a2628", panel: "#3a3436", drape: "#2a2226", fold: "#141012" },
    funk: { wall: "#4a2e3a", panel: "#5a3a48", drape: "#6a2e7a", fold: "#4e2058" },
    lofi: { wall: "#3e3a42", panel: "#4a4650", drape: "#5a6a5e", fold: "#445048" },
    chiptune: { wall: "#1e2238", panel: "#2a3050", drape: "#2e3a8a", fold: "#1e2868" },
    adventure: { wall: "#4a3e2e", panel: "#5a4c38", drape: "#3d5a3a", fold: "#2c4428" },
  };
  // the stage props per genre (what the lounge draws behind / in front of each player)
  const ST = (lionBack, luigiFront, snowFront, keys, drums) => ({ lion: { back: lionBack }, luigi: { front: luigiFront }, snowpig: { front: snowFront }, leelee: keys, pepper: { front: drums } });
  const STAGE = {
    rockabilly: ST(upright("#f0d29a", "#fffaf3"), null, undefined, { front: piano("#fff1dc", RED) }, kit({ shell: RED, em: CRM })),
    country: ST(null, null, null, { back: null, front: null }, kit({ shell: "#c98548", em: "#8fdc9a" })),
    metal: ST(null, null, null, { front: piano(BLK, RED) }, kit({ shell: BLK, em: RED, double: true, cym: "#cfd3da" })),
    emo: ST(null, null, null, { front: piano(BLK, PINK) }, kit({ shell: BLK, em: PINK })),
    metalcore: ST(null, null, null, { front: piano(BLK, "#8fc6f0") }, kit({ shell: "#2a2226", em: "#8fc6f0", double: true, cym: "#cfd3da" })),
    pop: ST(null, null, null, { front: piano("#fff1dc", "#8fdcc8", "#ffb48a") }, kit({ shell: "#8fc6f0", em: "#ffd45e", mark: "ring" })),
    idol: ST(null, null, null, { front: piano("#fff1dc", GOLD, "#ff7a6b") }, kit({ shell: "#ff7a6b", em: GOLD, mark: "ring" })),
    poppunk: ST(null, null, null, { front: piano(BLK, "#8fdc9a", "#ffd45e") }, kit({ shell: "#8fdc9a", em: RED })),
    ska: ST(null, saxFront(BLK), hornFront(BLK), { front: piano(BLK, CRM, BLK) }, kit({ shell: CRM, em: BLK, mark: "ring", head: "#fff6e4" })),
    funk: ST(null, null, hornFront("#ffd45e", false), { front: piano("#6a2e7a", GOLD, "#ff9fb2") }, kit({ shell: "#e8873a", em: "#6a2e7a", mark: "ring" })),
    lofi: ST(null, null, hornFront("#8aa8c8"), { front: piano("#6b4636", "#d9b48a", "#d99a8a") }, kit({ shell: "#9a6a4a", em: "#d9b48a", mark: "none" })),
    chiptune: ST(null, null, null, { front: piano("#2e3a8a", "#8fdc9a", "#ffd45e") }, kit({ shell: "#3a8f86", em: "#ffd45e", mark: "ring" })),
    adventure: ST(null, null, null, { front: piano("#6b4636", "#e8c069", "#fff1dc") }, kit({ shell: "#a06d4b", em: "#8fdc9a", mark: "ring" })),
  };
  const BANDM = (id) => ML.BAND.find((b) => b.id === id);
  const G = { jazz: {} };
  Object.keys(LOOKS).forEach((g) => {
    G[g] = { room: ROOMS[g] };
    ["lion", "luigi", "snowpig", "leelee", "pepper"].forEach((id) => {
      const look = LOOKS[g][id] || LOOKS[g].all; if (!look) return;
      const m = BANDM(id), st = Object.assign({}, (STAGE[g] || {})[id] || {});
      Object.keys(st).forEach((k) => { if (st[k] === undefined) delete st[k]; });
      if (look.jazz) { G[g][id] = { tweak: (svg) => onTop(m.tweak ? m.tweak(svg) : svg, look.ear ? `<g transform="${hatTf(id)}">${look.ear}</g>` : look.extra) }; return; }   // jazz clothes (the lounge's fit), plus a touch
      // a look with no held instrument keeps the jazz pose (Lion's upright, Luigi's sax, Snowball's trumpet, the piano)
      const base = look.hold ? null : m.tweak;
      G[g][id] = Object.assign({ fit: false, tweak: (svg) => wear(look, id)(base ? base(svg) : svg) }, st);
    });
  });
  window.JJ_GENRE_ART = G;
  window.JJ_LOOKS = LOOKS;
  window.JJ_WEAR = wear;
  window.JJ_DESIGNS = DESIGNS;
})();
