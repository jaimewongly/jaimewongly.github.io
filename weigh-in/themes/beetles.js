/* Best in Show theme: Beetles, the summer fair (Jaime's pick 2026-12-31: the sunny meadow show tent). High summer in a
 * Sunville meadow: a blue sky with the house sun and Wobble Rock's clouds, far hills with the house trees, bunting, and
 * the green-and-cream show tent along the top. The scales stand on a cream linen cloth on a honey-wood bench, so the
 * dark shiny beetles pop; the entries are on a clipboard. The beetles are the real Beetle Match drawings
 * (../beetle-match/img/beetles/ and beetles.json, the same ones the museum's Beetle Hall shows), a fresh mix every
 * puzzle. Win: the beetles hop onto a stepped winners' podium, lightest first (the lowest steps), and the champion
 * jumps onto the top step, puffs up proud with a happy bounce and a glint of shine, and the red 1st-prize rosette is
 * pinned to the front of the top step, under it. No numbers on the podium.
 *
 * Every theme file adds one entry to window.WEIGH_THEMES with the same fields (themes/gourds.js has them too):
 *   id, label, name, tag, cardTitle, one, many, winTitle, nextWord, help { intro, looks }, colours, scale, css, icon,
 *   load() -> Promise of [{ id, name, src }]   every item, drawn in a square, nose or stalk up
 *   wall(w, h, R) -> SVG for the page wall       R: a seeded random 0..1
 *   orn -> the title plate ornament (SVG)
 *   win(stage, items, at, motion) -> the theme's own win show (see "the win show" below)
 *   prize(x, y, k) -> the prize drawn on the win card
 *   scale -> the balance scale's metal, pan and tag colours (js/art.js)
 * No friends or hosts appear in the game (Jaime, 2026-12-31). */
(function () {
  "use strict";
  const OL = "#7a4e32";
  const T = (window.WEIGH_THEMES = window.WEIGH_THEMES || {});
  const BASE = "../beetle-match/img/";
  let list = null;
  const ROS_Y = {"golden":62,"stag":59,"atlas":60,"goliath":62,"jewel":61,"scarab":65,"ironclad":65,"rainbow-stag":61,"ladybird":66,"tortoise":64,"rhino":59,"violin":60,"weevil":59,"fungus":63,"hercules":59,"frog-legged":64,"rosalia":63,"milkweed":63,"giraffe-weevil":59,"tiger":63,"firefly":65,"silver-chafer":62,"mirror-stag":60,"cardinal":61,"ladybird-lemon":66,"ladybird-cream":66,"ladybird-twin":66,"dung":60,"picasso":62,"desert-blue":65,"ladybird-pink":66,"ladybird-eyed":66,"ladybird-steel":66,"giraffe-stag":59,"elephant":59,"five-horned":59,"rainbow-scarab":61,"christmas":63,"japanese":63,"cockchafer":62,"sun":65,"fiddler":65,"glorious":63,"harlequin":60,"starry-sky":63,"jewel-spotted":61,"click":62,"rove":60,"violet-ground":62,"net-winged":63,"bombardier":64,"burying":65,"colorado":63,"acorn-weevil":59,"tortoise-target":64,"tortoise-teddy":64,"pie-dish":66,"diving":62,"whirligig":70,"trilobite":63,"tamamushi":61,"hairy-jewel":64,"golden-jewel":62,"tortoise-green":64,"tortoise-spotted":64,"tortoise-palmetto":67,"titan":66,"wallace":61,"musk":63,"elderberry":63,"sabertooth":58,"golden-stag":64,"eastern-hercules":61,"minotaur":69,"manticora":59,"diamond-weevil":59,"easter-egg-weevil":64,"bearded-weevil":61,"flower-gralli":60,"hermit":67,"rose-chafer":65,"figeater":64,"june-ten-lined":62,"rosemary":63,"asparagus":63,"calligrapher":64,"lily":62,"dogbane":63,"malachite":63,"splendid-tiger":60,"ground-golden":63,"fog-basking":66,"oil":64,"bess":64,"headlight":62,"checkered":62,"silver-water":61,"screech":64,"sunburst-diving":62,"reed":61};
  function load() {
    if (list) return list;
    list = fetch(BASE + "beetles.json").then((r) => r.json()).then((a) => a.filter((b) => b && b.id && b.svg && b.name)
      .map((b) => ({ id: b.id, name: b.name, src: BASE + b.svg })));
    list.catch(() => { list = null; });
    return list;
  }
  const f = (n) => Math.round(n * 10) / 10;
  const shp = (d, c, w = 2) => `<path d="${d}" fill="${c}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ln = (d, c, w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fl = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const PAL = { sky: "#bfe3ec", skyL: "#d3edf2", hillFar: "#b6dc9c", hill: "#a6d488", field: "#9fd07f", fieldD: "#8cc46e", green: "#4f9a5a", greenD: "#3f8a4e",
    canvas: "#f6ecd0", gold: "#f2c94c", red: "#cf5a54", cloud: "#f6faf6", cloudU: "#dcecf0" };
  const leaf = (x, y, r, rot, c) => `<path d="M${f(x)} ${f(y)}q${f(r)} ${f(-r * 0.9)} ${f(r * 2)} 0q${f(-r)} ${f(r * 0.9)} ${f(-r * 2)} 0z" fill="${c}" stroke="${OL}" stroke-width="1.5" transform="rotate(${f(rot)} ${f(x)} ${f(y)})"/>`;
  const daisy = (x, y, r) => {
    let s = "";
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s += `<circle cx="${f(x + Math.cos(a) * r)}" cy="${f(y + Math.sin(a) * r)}" r="${f(r * 0.62)}" fill="#fbf3e4"/>`; }
    return s + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.6)}" fill="#f2c94c"/>`;
  };
  // the house sun (Noon & Moon's shape, from house-icons.js), drawn size px wide with its middle at (x, y)
  const sun = (x, y, size) => window.HOUSE_ICONS ? HOUSE_ICONS.svg("sun").replace("<svg ", `<svg x="${f(x - size / 2)}" y="${f(y - size / 2)}" width="${size}" height="${size}" `) : "";
  // Wobble Rock's cloud: one bumpy top, a flat bottom, a light underline
  const cloud = (x, y, k) => `<g transform="translate(${f(x)} ${f(y)}) scale(${k})"><path d="M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z" fill="${PAL.cloud}" stroke="${OL}" stroke-width="${f(2 / k)}" stroke-linejoin="round"/><path d="M-22 -4H18" stroke="${PAL.cloudU}" stroke-width="3" stroke-linecap="round"/></g>`;
  // a far cloud: the same shape, flat and paler, no outline (it sits behind the near ones)
  const farCloud = (x, y, k) => `<path transform="translate(${f(x)} ${f(y)}) scale(${k})" d="M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z" fill="#e2f1f4"/>`;
  // a far-off bird: two soft arcs
  const bird = (x, y, k) => ln(`M${f(x - 5 * k)} ${f(y - 1 * k)}Q${f(x - 2.5 * k)} ${f(y - 3.5 * k)} ${f(x)} ${f(y)}Q${f(x + 2.5 * k)} ${f(y - 3.5 * k)} ${f(x + 5 * k)} ${f(y - 1 * k)}`, "#6f8f9a", 1.3);
  // the fair far off on the hills: a little tent and a flag on a pole, flat and faded, no outline
  const farTent = (x, y, k) => fl(`M${f(x - 9 * k)} ${f(y)}L${f(x - 7 * k)} ${f(y - 7 * k)}L${f(x)} ${f(y - 13 * k)}L${f(x + 7 * k)} ${f(y - 7 * k)}L${f(x + 9 * k)} ${f(y)}Z`, "#eef0dc") +
    fl(`M${f(x - 7.6 * k)} ${f(y - 6 * k)}L${f(x)} ${f(y - 13 * k)}L${f(x + 7.6 * k)} ${f(y - 6 * k)}Z`, "#e7a49a") + fl(`M${f(x - 0.5 * k)} ${f(y - 13 * k)}h${f(k)}v${f(-4 * k)}h${f(-k)}Z`, "#a7b9a0");
  const farFlag = (x, y, c) => fl(`M${f(x - 0.5)} ${f(y)}V${f(y - 15)}h1V${f(y)}Z`, "#a7b9a0") + fl(`M${f(x + 0.5)} ${f(y - 15)}l6 2l-6 2Z`, c);
  // a clover sprig: three round leaves, a shade darker than the grass
  const clover = (x, y, r) => `<g fill="#7fbb62"><circle cx="${f(x)}" cy="${f(y - r)}" r="${f(r)}"/><circle cx="${f(x - r)}" cy="${f(y + r * 0.5)}" r="${f(r)}"/><circle cx="${f(x + r)}" cy="${f(y + r * 0.5)}" r="${f(r)}"/></g>`;
  const tree = (kind, x, y, s, look) => window.HOUSE_TREES ? HOUSE_TREES.svg(kind, x, y, s, look) : "";
  // a tuft of grass
  const tuft = (x, y, c, k = 1) => shp(`M${f(x - 8 * k)} ${f(y)}Q${f(x - 7 * k)} ${f(y - 9 * k)} ${f(x - 9 * k)} ${f(y - 14 * k)}Q${f(x - 3 * k)} ${f(y - 9 * k)} ${f(x - 2 * k)} ${f(y - 4 * k)}Q${f(x)} ${f(y - 13 * k)} ${f(x + 2 * k)} ${f(y - 18 * k)}Q${f(x + 4 * k)} ${f(y - 10 * k)} ${f(x + 3 * k)} ${f(y - 4 * k)}Q${f(x + 6 * k)} ${f(y - 9 * k)} ${f(x + 10 * k)} ${f(y - 12 * k)}Q${f(x + 8 * k)} ${f(y - 5 * k)} ${f(x + 8 * k)} ${f(y)}Z`, c, 1.4);
  const flowers = (x, y, size, v) => window.HOUSE_PROPS ? HOUSE_PROPS.svg("wildflowers", { x, y, size, variant: v }) : "";
  function caterpillar(x, y) {
    let s = "";
    for (let i = 0; i < 5; i++) s += `<circle cx="${x + i * 7}" cy="${y - (i % 2) * 2}" r="5" fill="${i % 2 ? "#7fb84e" : "#9cd06a"}" stroke="${OL}" stroke-width="1.4"/>`;
    return s + `<circle cx="${x + 36}" cy="${y - 4}" r="6" fill="#9cd06a" stroke="${OL}" stroke-width="1.5"/><circle cx="${x + 38}" cy="${y - 5}" r="1.2" fill="${OL}"/>` + ln(`M${x + 36} ${y - 10}l-1 -4M${x + 40} ${y - 9}l2 -4`, OL, 1.2);
  }
  // bunting along a curve: little triangle flags
  function bunting(x0, y0, cx, cy, x1, y1, n, cols, size = 12) {
    let s = ln(`M${f(x0)} ${f(y0)}Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}`, OL, 1.5);
    for (let i = 1; i < n; i++) {
      const t = i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      s += `<path d="M${f(x - size * 0.55)} ${f(y)}L${f(x + size * 0.55)} ${f(y)}L${f(x)} ${f(y + size)}Z" fill="${cols[i % cols.length]}" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`;
    }
    return s;
  }
  // the show tent along the top of the page, behind the title: bowed green-and-cream canvas panels, a gold trim with
  // studs, a scalloped valance with red tassels, a finial and pennant, and bunting strung out to the edges
  function topTent(w) {
    const W = Math.min(w * 0.96, 480), cx = w / 2, peak = -6, eave = 60, n = 8, seg = W / n, L = cx - W / 2;
    let s = ln(`M${cx} ${peak + 6}V${peak - 30}`, OL, 2.4) + shp(`M${cx} ${peak - 30}L${cx + 18} ${peak - 25}L${cx} ${peak - 20}Z`, PAL.red, 1.6);
    const cols = ["#cf5a54", "#f2c94c", "#5b8fd6", "#f0a060", "#7fb86a"];
    [-1, 1].forEach((d) => {
      const x0 = cx + (d * W) / 2, x1 = d < 0 ? -10 : w + 10;
      s += bunting(x0, eave - 4, (x0 + x1) / 2, eave + 30, x1, eave - 20, 6, d < 0 ? cols : cols.slice().reverse());
    });
    for (let i = 0; i < n; i++) {
      const a = L + i * seg, b = a + seg, mx = (a + b) / 2;
      s += `<path d="M${cx} ${peak}L${f(a)} ${eave}Q${f(mx)} ${eave + 5} ${f(b)} ${eave}Z" fill="${i % 2 ? PAL.canvas : PAL.green}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
      if (i % 2 === 0) s += ln(`M${f(cx + (a - cx) * 0.25 + 2)} ${f(peak + (eave - peak) * 0.25)}L${f(a + 6)} ${eave - 2}`, PAL.greenD, 1.6);
    }
    s += `<path d="M${f(L - 4)} ${eave - 1}H${f(L + W + 4)}V${eave + 8}H${f(L - 4)}Z" fill="${PAL.gold}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    for (let i = 0; i <= n * 2; i++) s += `<circle cx="${f(L + (i * W) / (n * 2))}" cy="${eave + 3.5}" r="1.9" fill="${PAL.red}" stroke="${OL}" stroke-width="0.9"/>`;
    for (let i = 0; i < n * 2; i++) {
      const x0 = L + (i * W) / (n * 2), x1 = x0 + W / (n * 2), m = (x0 + x1) / 2;
      s += `<path d="M${f(x0)} ${eave + 8}Q${f(m)} ${eave + 26} ${f(x1)} ${eave + 8}Z" fill="${i % 2 ? PAL.canvas : PAL.green}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
      if (i) s += ln(`M${f(x0)} ${eave + 8}V${eave + 16}`, OL, 1.2) + `<path d="M${f(x0 - 2.2)} ${eave + 16}h4.4l-0.8 6h-2.8Z" fill="${PAL.red}" stroke="${OL}" stroke-width="1"/>`;
    }
    s += `<circle cx="${cx}" cy="${peak + 2}" r="5.5" fill="${PAL.gold}" stroke="${OL}" stroke-width="1.8"/>`;
    return s;
  }
  // the board and the picked-beetle highlight. MOCK switches: ?board=live|tent|tint  ?hl=a|b|c|live (Jaime picks, then hard-code)
  const QS = new URLSearchParams(location.search);
  const BOARDS = {
    live: { felt: "#bfe08f", dash: "#90c25f", line: "#a2cf73", shadow: "#86b45a" },
    tent: { felt: "#4f9a5a", dash: "#3a7f48", line: "#3f8a4e", shadow: "#3b7f47" },
    tint: { felt: "#8cc796", dash: "#6cae78", line: "#7bb986", shadow: "#68a873" },
  };
  const BD = BOARDS[QS.get("board")] || BOARDS.tent;
  const CREAM = "#fff6dc";
  // a ring of round scallops round an ellipse (a prize rosette's frilled edge)
  const scallops = (x, y, rx, ry, n, r, fill) => {
    let s = "";
    for (let i = 0; i < n; i++) { const a = (i * 2 * Math.PI) / n; s += `<circle cx="${f(x + Math.cos(a) * rx)}" cy="${f(y + Math.sin(a) * ry)}" r="${f(r)}" fill="${fill}" stroke="${OL}" stroke-width="1.3"/>`; }
    return s;
  };
  const HL = {
    // (a) prize-ribbon rosette: a cream halo inside a frilled ribbon ring (fair blue, with a gold inner line)
    a: (x, y, rx, ry, s) => scallops(x, y, rx + s * 0.05, ry + s * 0.05, 14, s * 0.12, "#4f86c8") +
      `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx + s * 0.05)}" ry="${f(ry + s * 0.05)}" fill="${CREAM}" stroke="${OL}" stroke-width="1.3"/>` +
      `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx - s * 0.03)}" ry="${f(ry - s * 0.03)}" fill="none" stroke="#e0ae48" stroke-width="2.6"/>`,
    // (b) soft cream halo with a warm gold ring
    b: (x, y, rx, ry, s) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx + s * 0.05)}" ry="${f(ry + s * 0.05)}" fill="${CREAM}" fill-opacity="0.55"/>` +
      `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${CREAM}" stroke="${OL}" stroke-width="1.3"/>` +
      `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx - 3)}" ry="${f(ry - 3)}" fill="none" stroke="#dca128" stroke-width="5"/>`,
    // (c) the show-ring rope: a cream and gold twisted rope round a cream halo, with a little brass stake at the top
    c: (x, y, rx, ry, s) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${CREAM}"/>` +
      `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${OL}" stroke-width="6.2"/>` +
      `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${CREAM}" stroke-width="3.4"/>` +
      `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="#e0ae48" stroke-width="3.4" stroke-dasharray="5 6" stroke-linecap="round"/>`,
  };
  const HLC = {
    a: { bd: "#4f86c8", bg: "#fff6dc", ring: "#fff6dc" },
    b: { bd: "#e7b43c", bg: "#fff6dc", ring: "#f7e4a6" },
    c: { bd: "#e0ae48", bg: "#fff6dc", ring: "#fff6dc" },
    live: { bd: "#cf5a54", bg: "#fbf3e4", ring: "#f6c3c3" },
  };
  const HLK = HL[QS.get("hl")] ? QS.get("hl") : QS.get("hl") === "live" ? "live" : "a";
  const horizonY = (w) => (w < 700 ? 164 : 214);
  // the page wall: sky, sun and clouds; far hills with the house trees; the meadow with daisies and clover; the tent
  // and bunting along the top; at the bottom a grassy bank with wildflowers and a caterpillar
  function wall(w, h, R) {
    const HZ = horizonY(w);
    let s = `<rect width="${w}" height="${h}" fill="${PAL.field}"/><rect width="${w}" height="${HZ}" fill="${PAL.sky}"/>`;
    s += fl(`M0 ${f(HZ * 0.55)}Q${f(w * 0.3)} ${f(HZ * 0.5)} ${f(w * 0.6)} ${f(HZ * 0.56)}T${w} ${f(HZ * 0.54)}V${HZ}H0Z`, PAL.skyL);
    s += w < 700 ? sun(w - 30, HZ * 0.5, 52) + cloud(34, HZ * 0.66, 0.6) : sun(w - 66, 56, 84) + cloud(66, 74, 0.95) + cloud(w - 60, 150, 0.6);
    // far hills, then the house trees on them, then a nearer hill
    s += fl(`M0 ${HZ - 18}Q${f(w * 0.15)} ${HZ - 40} ${f(w * 0.34)} ${HZ - 22}T${f(w * 0.68)} ${HZ - 26}T${w} ${HZ - 30}V${HZ + 30}H0Z`, PAL.hillFar);
    const ts = w < 700 ? 1.25 : 1.7, kinds = [["oak", 0.2], ["poplar", 0.4], ["apple", 0.7], ["oak", 0.9], ["birch", 0.3], ["pine", 0.6]];
    const spots = w < 700 ? [16, 46, w - 46, w - 16] : [24, 70, 112, w - 112, w - 70, w - 24];
    spots.forEach((x, i) => { const [k, look] = kinds[i % kinds.length]; s += tree(k, x, HZ - 8 + (i % 2) * 6, ts * (i % 2 ? 0.9 : 1), look); });
    s += fl(`M0 ${HZ - 4}Q${f(w * 0.3)} ${HZ - 16} ${f(w * 0.55)} ${HZ - 6}T${w} ${HZ - 8}V${HZ + 20}H0Z`, PAL.hill);
    s += fl(`M0 ${HZ + 4}Q${f(w * 0.25)} ${HZ - 2} ${f(w * 0.5)} ${HZ + 4}T${w} ${HZ + 3}V${h}H0Z`, PAL.field);
    for (let y = HZ + 40; y < h - 70; y += 72) for (let x = 0; x < w + 60; x += 86) {
      const jx = x + (R() - 0.5) * 40 + ((y / 72) % 2 ? 43 : 0), jy = y + (R() - 0.5) * 30, r = R();
      if (r < 0.4) s += leaf(jx, jy, 5 + R() * 2, R() * 360, R() < 0.5 ? "#b9d79c" : "#c4dda9");
      else if (r < 0.7) s += `<g transform="translate(${f(jx)} ${f(jy)})" fill="#bdd8a3"><circle cx="0" cy="-3" r="3"/><circle cx="-3" cy="1.5" r="3"/><circle cx="3" cy="1.5" r="3"/></g>`;
      else s += daisy(jx, jy, 3.2);
    }
    // the grassy bank along the bottom
    s += fl(`M0 ${h - 60}Q${f(w * 0.2)} ${h - 74} ${f(w * 0.42)} ${h - 62}T${f(w * 0.8)} ${h - 64}T${w} ${h - 66}V${h}H0Z`, PAL.fieldD);
    const fk = w < 700 ? 34 : 46;
    [[0.06, 0], [0.22, 1], [0.5, 2], [0.78, 0], [0.94, 1]].forEach(([a, v], i) => { s += flowers(w * a, h - 14 - (i % 2) * 18, fk, v); });
    s += tuft(w * 0.36, h - 20, "#6fae55") + tuft(w * 0.66, h - 34, "#6fae55", 0.9) + caterpillar(w * 0.58, h - 12);
    s += topTent(w);
    return s;
  }
  // the prize: a RED rosette with gold "1st" lettering (Sunville's first prize is red, a nod to Canadian fairs)
  function rosette(x, y, r, label = true) {
    const k = r / 17, red = "#d23f3a", redD = "#a92e2e", gold = "#f6c84c";
    const tail = (sg) => `<path d="M${f(x + sg * 3 * k)} ${f(y + r * 0.4)}L${f(x + sg * 15 * k)} ${f(y + r + 28 * k)}L${f(x + sg * 8 * k)} ${f(y + r + 23 * k)}L${f(x + sg * 2 * k)} ${f(y + r + 31 * k)}L${f(x - sg * 4 * k)} ${f(y + r * 0.4)}Z" fill="${sg < 0 ? red : redD}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    let s = tail(-1) + tail(1), p = "";
    for (let i = 0; i < 28; i++) { const a = (i * Math.PI) / 14, rr = i % 2 ? r : r * 0.86; p += (i ? "L" : "M") + f(x + Math.cos(a) * rr) + " " + f(y + Math.sin(a) * rr); }
    s += `<path d="${p}Z" fill="${red}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.7)}" fill="${redD}" stroke="${OL}" stroke-width="1.5"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.56)}" fill="${red}" stroke="${gold}" stroke-width="${f(Math.max(1.3, r * 0.07))}"/>`;
    if (label && r >= (label === "small" ? 11 : 14)) s += `<text x="${f(x)}" y="${f(y + r * 0.2)}" text-anchor="middle" font-size="${f(r * 0.56)}" font-weight="700" fill="${gold}" stroke="${OL}" stroke-width="${f(Math.max(0.6, r * 0.035))}" paint-order="stroke">1st</text>`;
    return s;
  }
  const orn = `<svg viewBox="0 0 40 40"><image href="${BASE}beetles/golden.svg" x="0" y="0" width="40" height="40"/></svg>`;
  // a little glint of shine (the house sparkle, never a star)
  const glint = (x, y, size) => window.HOUSE_ICONS ? HOUSE_ICONS.svg("sparkle").replace("<svg ", `<svg x="${f(x - size / 2)}" y="${f(y - size / 2)}" width="${size}" height="${size}" `) : "";

  /* ---------- the win show: the winners' podium ----------
   * stage: an SVG <g> drawn in a 360 x 300 box; items: [{ src, name, w }] lightest first; at(sec, fn) schedules a step;
   * motion: false under reduced motion. Returns { end, beats, champAt, prizeAt, finish() }: the length, the moments
   * the sound follows, and the final picture (for a skip). Every piece is built once here, each parked where it ends
   * up inside a wrapper that keeps its place (never at 0,0); the steps only show and move them.
   * The podium is stepped: 1st in the middle on the top step, 2nd to its left, 3rd to its right, then 4th, 5th and 6th
   * on the lower steps further out. No numbers on it; the steps' colours say gold, silver and bronze. */
  function win(stage, items, at, motion) {
    const n = items.length, W = 360, ground = 270;
    let s = `<rect x="-300" y="-300" width="${W + 600}" height="900" fill="${PAL.sky}"/>`;   // past the viewBox, so a tall table is filled too
    s += fl(`M-300 150Q60 140 180 150T660 148V600H-300Z`, PAL.skyL);
    // the sky in layers: a long thin haze of cloud high up, far soft clouds, then the near clouds (each with one behind it)
    s += fl(`M-300 24Q40 16 120 22T300 18T660 22V30Q300 34 120 30T-300 32Z`, "#cbe8ef");
    s += farCloud(148, 132, 0.42) + farCloud(282, 150, 0.36) + farCloud(20, 150, 0.4);
    s += sun(312, 98, 60) + farCloud(88, 106, 0.6) + cloud(58, 112, 0.75) + farCloud(262, 134, 0.42) + cloud(236, 140, 0.5);
    s += bird(116, 128, 1) + bird(130, 120, 0.8) + bird(142, 130, 0.7) + bird(270, 112, 0.8);
    // a soft distant hill line with the fair far off on it: two little tents and a few flags
    s += fl(`M-300 186Q20 170 100 180T250 174T660 178V600H-300Z`, "#cbe5c2");
    s += farTent(238, 180, 1) + farTent(262, 182, 0.8) + farFlag(222, 182, "#cf5a54") + farFlag(282, 181, "#5b8fd6") + farFlag(296, 182, "#f2c94c");
    s += fl(`M-300 196Q40 172 120 188T300 184T660 186V600H-300Z`, PAL.hillFar);
    s += tree("oak", 22, 198, 1.2, 0.2) + tree("poplar", 340, 196, 1.1, 0.4) + tree("apple", 62, 204, 0.9, 0.7);
    s += fl(`M-300 206Q80 196 180 206T660 204V900H-300Z`, PAL.hill) + fl(`M-300 222Q100 214 200 222T660 220V900H-300Z`, PAL.field);
    // the meadow behind the podium: clover and daisies
    [[18, 238], [96, 232], [300, 234], [344, 244], [140, 246], [250, 248]].forEach(([cx, cy], i) => { s += i % 2 ? daisy(cx, cy, 2.6) : clover(cx, cy, 2.4); });
    s += fl(`M-300 ${ground + 6}Q90 ${ground - 2} 180 ${ground + 6}T660 ${ground + 4}V900H-300Z`, PAL.fieldD);
    s += bunting(-10, 8, 180, 50, 370, 8, 12, ["#cf5a54", "#f2c94c", "#5b8fd6", "#f0a060", "#7fb86a"], 13);
    s += `<g><path d="M66 58H294L284 75L294 92H66L76 75Z" fill="${PAL.gold}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<text x="180" y="81" text-anchor="middle" font-size="17" font-weight="600" fill="#5a3a26">Heavyweight Class</text></g>`;
    // the steps: ranks laid out 6 4 2 1 3 5 (as many as there are beetles)
    const order = [1]; for (let r = 2; r <= n; r++) { if (r % 2 === 0) order.unshift(r); else order.push(r); }
    const H = { 1: 96, 2: 74, 3: 60, 4: 46, 5: 36, 6: 28 };
    const bw = Math.min(58, 324 / n), bw1 = bw + 10, total = bw * (n - 1) + bw1;
    let x = 180 - total / 2;
    const place = {};
    const COL = { 1: ["#f2c94c", "#f8dc7a", "#c99a2a"], 2: ["#d6dbe0", "#e8ecef", "#a9b0b8"], 3: ["#e0a46a", "#ecbc88", "#b57a44"] };
    let steps = "";
    // a soft shadow on the grass under the whole podium
    s += `<rect x="${f(x - 8)}" y="${ground + 3}" width="${f(total + 16)}" height="11" rx="5.5" fill="#86bc68"/>`;
    order.forEach((rank) => {
      const w = rank === 1 ? bw1 : bw, h = H[rank], top = ground - h, c = COL[rank] || ["#c9935a", "#dcae78", "#a5733f"];
      // the body, a darker skirting board along its foot, and the moulded cap with a brass stud at each end
      steps += `<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h + 8)}" fill="${c[0]}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
      steps += `<rect x="${f(x)}" y="${ground - 1}" width="${f(w)}" height="9" fill="${c[2]}" stroke="${OL}" stroke-width="2"/>` + ln(`M${f(x + 3)} ${ground + 2.5}H${f(x + w - 3)}`, c[1], 1.3);
      steps += `<rect x="${f(x - 2)}" y="${f(top - 6)}" width="${f(w + 4)}" height="8" rx="3" fill="${c[1]}" stroke="${OL}" stroke-width="2.2"/>` + ln(`M${f(x + 1)} ${f(top + 3.6)}H${f(x + w - 1)}`, c[2], 1.6);
      steps += [x + 4, x + w - 4].map((sx) => `<circle cx="${f(sx)}" cy="${f(top - 2)}" r="1.6" fill="${c[2]}" stroke="${OL}" stroke-width="0.9"/>`).join("");
      // the carved panel, on every step (the lowest too): a recessed frame with its lit lower edge, an inner line
      // and, on the plain wooden steps, a little wood grain
      const pt = top + (rank === 1 ? 15 : 9), pb = ground - 5, ph = pb - pt, px = x + 6, pw = w - 12;
      steps += `<rect x="${f(px)}" y="${f(pt)}" width="${f(pw)}" height="${f(ph)}" rx="4" fill="none" stroke="${c[2]}" stroke-width="2"/>`;
      steps += ln(`M${f(px + 3)} ${f(pb + 1.6)}H${f(px + pw - 3)}M${f(px + pw + 1.6)} ${f(pt + 3)}V${f(pb - 3)}`, c[1], 1.4);
      if (ph > 10) steps += `<rect x="${f(px + 4)}" y="${f(pt + 4)}" width="${f(pw - 8)}" height="${f(ph - 8)}" rx="2.5" fill="none" stroke="${c[2]}" stroke-width="1.1"/>`;
      if (rank >= 4) for (let g = 0; g < 2; g++) {
        const gy = pt + 4 + ((g + 1) * (ph - 8)) / 3;
        steps += ln(`M${f(px + 7)} ${f(gy)}Q${f(px + pw * 0.35)} ${f(gy - 2)} ${f(px + pw * 0.5)} ${f(gy)}T${f(px + pw - 7)} ${f(gy)}`, c[2], 1);
      }
      if (rank === 1) steps += [0, 1, 2].map((i) => `<path d="M${f(x + w * (0.22 + i * 0.28) - 5)} ${f(top + 2)}L${f(x + w * (0.22 + i * 0.28) + 5)} ${f(top + 2)}L${f(x + w * (0.22 + i * 0.28))} ${f(top + 12)}Z" fill="${["#cf5a54", "#5b8fd6", "#cf5a54"][i]}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`).join("");
      place[rank] = { x: x + w / 2, top: top - 6, side: x + w / 2 < 180 ? -1 : 1 };
      x += w;
    });
    s += `<g class="wv-block">${steps}</g>`;
    // the grass in front of the podium: tufts at its foot, clover, daisies and the house wildflowers at the sides
    const L = 180 - total / 2, Rt = 180 + total / 2;
    s += tuft(L - 4, ground + 9, "#6fae55", 0.7) + tuft(Rt + 4, ground + 9, "#6fae55", 0.7) + tuft(150, ground + 12, "#7cba5e", 0.55) + tuft(226, ground + 12, "#7cba5e", 0.55);
    [[40, 290, 0], [120, 300, 1], [204, 296, 0], [280, 292, 1], [328, 312, 0], [70, 318, 1], [178, 326, 0], [250, 320, 1]].forEach(([cx, cy, k]) => { s += k ? daisy(cx, cy, 3) : clover(cx, cy, 2.8); });
    s += flowers(14, 306, 34, 0) + flowers(348, 300, 32, 1) + tuft(98, 312, "#6fae55", 0.8) + tuft(300, 318, "#6fae55", 0.75);
    // the beetles: each parked on its step (lightest = lowest rank); the champion is bigger
    const size = Math.min(50, bw * 0.95), cS = 72;
    for (let i = 0; i < n - 1; i++) {
      const p = place[n - i];
      s += `<g transform="translate(${f(p.x)} ${f(p.top + 2)})"><g class="wv-in" style="opacity:0"><image href="${items[i].src}" x="${f(-size / 2)}" y="${f(-size)}" width="${f(size)}" height="${f(size)}"/></g></g>`;
    }
    const p1 = place[1], last = items[n - 1];
    s += `<g transform="translate(${f(p1.x)} ${f(p1.top + 3)})"><g class="wv-champ" style="opacity:0"><g class="wv-proud"><image href="${last.src}" x="${-cS / 2}" y="${-cS}" width="${cS}" height="${cS}"/></g></g></g>`;
    // glints of shine round the champion, then the rosette pinned to the front of the top step, right under it
    // (the beetles are too small to wear it): a brass pin holds it to the panel
    [[-34, -58, 16], [36, -70, 12], [30, -24, 10], [-30, -18, 9]].forEach(([dx, dy, z], i) => {
      s += `<g class="wv-glint" style="animation-delay:${(i * 0.12).toFixed(2)}s">${glint(p1.x + dx, p1.top + dy, z)}</g>`;
    });
    s += `<g transform="translate(${f(p1.x)} ${f(p1.top + 38)})"><g class="wv-ros" style="opacity:0">${rosette(0, 0, 15)}` +
      `<circle cx="0" cy="-13.5" r="2.1" fill="#f6c84c" stroke="${OL}" stroke-width="1"/></g></g>`;
    // leaf confetti: a fixed pool
    const cols = ["#8cc56a", "#b9d79c", "#f2c94c", "#e86a5a", "#6fb3d9"];
    for (let i = 0; i < 16; i++) {
      const lx = 12 + ((i * 53) % 336), d = (i % 5) * 0.23;
      s += `<g transform="translate(${lx} -14)"><g class="wv-leaf" style="animation-delay:${d}s">${leaf(-6, 0, 6, (i * 47) % 360, cols[i % cols.length])}</g></g>`;
    }
    stage.innerHTML = s;
    const q = (sel) => [...stage.querySelectorAll(sel)];
    const bs = q(".wv-in"), champ = stage.querySelector(".wv-champ"), proud = stage.querySelector(".wv-proud"), ros = stage.querySelector(".wv-ros"), glints = q(".wv-glint");
    // the line-up: the beetles hop onto their steps from the nearer side, lightest first (more beetles hop a little faster)
    const step = 3.2 / n, beats = [];
    for (let i = 0; i < n - 1; i++) {
      const t = 0.35 + i * step, el = bs[i], p = place[n - i];
      beats.push(t + 0.5);
      at(t, () => {
        el.style.opacity = "1";
        if (motion) {
          const dx = p.side < 0 ? -(p.x + 50) : W - p.x + 50;
          el.animate([{ transform: `translate(${dx}px, ${ground - p.top}px)` }, { transform: `translate(${dx * 0.3}px, -46px)`, offset: 0.62 },
            { transform: "translate(0, 4px) scale(1.1, 0.88)", offset: 0.86 }, { transform: "translate(0, 0)" }], { duration: 620, easing: "cubic-bezier(.3,.7,.4,1)" });
        }
      });
    }
    const tHop = 0.35 + (n - 1) * step + 0.3, tProud = tHop + 0.85, tRos = tProud + 0.95, tLeaves = tRos + 0.3, end = tLeaves + 1.9;
    beats.push(tHop + 0.45);
    // the champion: a big hop onto the top step...
    at(tHop, () => {
      champ.style.opacity = "1";
      if (motion) champ.animate([{ transform: `translate(0, ${ground - p1.top + 30}px) scale(0.8)` }, { transform: "translate(0, -70px) scale(1.04)", offset: 0.55 },
        { transform: "translate(0, 6px) scale(1.12, 0.88)", offset: 0.82 }, { transform: "translate(0, 0)" }], { duration: 760, easing: "ease-out" });
    });
    // ...then it puffs up proud with a happy bounce, and glints of shine pop round it
    at(tProud, () => {
      proud.style.transformOrigin = "0px 0px";
      if (motion) proud.classList.add("puff"); else proud.style.transform = "scale(1.08)";
      glints.forEach((g) => g.classList.add("on"));
    });
    // ...and the rosette is pinned on
    at(tRos, () => {
      ros.style.opacity = "1";
      if (motion) ros.animate([{ transform: "translate(40px, -150px) rotate(30deg) scale(0.6)" }, { transform: "translate(0, 6px) rotate(-8deg) scale(1.12)", offset: 0.7 }, { transform: "none" }], { duration: 620, easing: "ease-out" });
    });
    at(tLeaves, () => { if (motion) q(".wv-leaf").forEach((l) => l.classList.add("fall")); });
    function finish() {
      bs.forEach((el) => { el.getAnimations().forEach((a) => a.cancel()); el.style.opacity = "1"; });
      [champ, ros].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      champ.style.opacity = "1"; ros.style.opacity = "1";
      proud.classList.remove("puff"); proud.style.transformOrigin = "0px 0px"; proud.style.transform = "scale(1.08)";
      glints.forEach((g) => { g.classList.remove("on"); g.classList.add("shown"); });
      q(".wv-leaf").forEach((l) => l.classList.remove("fall"));
    }
    return { end, beats, champAt: tHop, prizeAt: tRos, finish };
  }

  // the linen cloth: a sprig of leaves and a pink flower embroidered in each corner
  const sprig = (rot) => encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30"><g transform="rotate(${rot} 15 15)">` +
    `<path d="M6 22q5 -6 12 -6q-5 6 -12 6z" fill="#9cc98a" stroke="#7a4e32" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 13q5 -1 8 3q-5 2 -8 -3z" fill="#b5d99f" stroke="#7a4e32" stroke-width="1.1" stroke-linejoin="round"/>` +
    [0, 72, 144, 216, 288].map((a) => `<circle cx="${(20 + Math.cos(((a - 90) * Math.PI) / 180) * 3).toFixed(1)}" cy="${(9 + Math.sin(((a - 90) * Math.PI) / 180) * 3).toFixed(1)}" r="2.3" fill="#f0a0b4" stroke="#7a4e32" stroke-width="0.9"/>`).join("") +
    `<circle cx="20" cy="9" r="1.7" fill="#f2c94c"/></g></svg>`);
  T.beetles = {
    id: "beetles", label: "Beetles", name: "Best in Show", tag: "a weighing puzzle", cardTitle: "Entry List",
    one: "beetle", many: "beetles", winTitle: "Heavyweight champ", nextWord: "Next show",
    help: {
      intro: "It's the summer beetle show at the Sunville fair. Every beetle has a secret weight, and the balance scales are the only way to tell.",
      looks: "Looks don't tell: a big beetle can be all puffed-up wing cases, and a tiny one can be the heavyweight.",
    },
    colours: { felt: BD.felt, rail: "#c9935a", line: BD.line, wall: PAL.sky, title: "#2f7a52", shadow: "#bcd7a8", tagc: "#5e7b45", panel: "#fbf3e4",
      accent: "#f2c94c", accentLedge: "#b9902a", strip: "#3f6b3f", stripPaper: "#eef4e6", stripLine: "#86a873", cardTitle: "#2f7a52", pager: "#f2c94c", pagerLedge: "#b9902a" },
    scale: { brass: "#e0ae48", brassD: "#b07f2a", brassL: "#f4d07e", pan: "#ecc060", panD: "#c9962e", chain: OL, shadow: BD.shadow, hl: HL[HLK],
      tag: "#fbf3e4", chip: "#f2c94c", chipEmpty: "#fbf3e4", ring: "#ffe7a0", ringLine: "#cf5a54" },
    css: [
      `#shelf { background-color: ${BD.felt}; background-image: url("data:image/svg+xml,${sprig(270)}"), url("data:image/svg+xml,${sprig(180)}");` +
        ` background-repeat: no-repeat; background-position: left 6px bottom 6px, right 6px bottom 6px; background-size: 26px 26px; padding-bottom: 10px;` +
        ` border: 8px solid #c9935a; outline: 2.5px solid var(--ink); outline-offset: 0; box-shadow: inset 0 0 0 2px var(--ink), 0 5px 0 #8a5a34; }`,
      `#shelf::before { content: ""; position: absolute; inset: 6px; border: 1.8px dashed ${BD.dash}; border-radius: 8px; pointer-events: none; }`,
      `.fringe { display: none; }`,
      `.page svg.scale.sc-t { border-top: 2.5px dotted ${BD.line}; } .page svg.scale.sc-l { border-left: 2.5px dotted ${BD.line}; }`,
      `.weigh-card { position: relative; background: #fbf3e4; border: 8px solid #c9935a; outline: 2.5px solid var(--ink); outline-offset: 0; box-shadow: inset 0 0 0 2px var(--ink), 0 5px 0 #8a5a34; margin-top: 14px; padding-top: 4px; }`,
      `.wc-title { position: relative; z-index: 1; display: inline-block; background: #d3d6dc; color: #2f7a52; font-style: normal; font-size: 0.95rem; padding: 1px 16px 2px; line-height: 1.25; margin-top: -21px; border: 2px solid var(--ink); border-radius: 7px; box-shadow: 0 2px 0 #9aa0a8; }`,
      `.wi.sel .slot { border: 3px solid ${HLC[HLK].bd}; background: ${HLC[HLK].bg}; box-shadow: 0 0 0 3px ${HLC[HLK].ring}; }`,
      `.pad button.used { background: #e6dcc6; color: #ab9878; border-color: #ab9878; }`,
      `.how-pic .felt { background: ${BD.felt}; border-color: #c9935a; }`,
    ].join("\n"),
    icon: BASE + "beetles/ladybird.svg",
    load, wall, orn, win,
    prize: (x, y, k) => rosette(x, y, 17 * k),
    // the win card's picture: the champion with a small rosette pinned on its wing cases, inside its body
    cardPic(champ) {
      // the rosette sits on the wing cases, lower-middle of each beetle's own body (ROS_Y: its centre, in the beetle's
      // 100 x 100 box, worked out from each drawing's head-to-foot extent), never up on the head or shoulders
      const r = 12, y = 8 + (ROS_Y[champ.id] || 60);
      return `<ellipse cx="66" cy="110" rx="46" ry="7" fill="#e6dccb"/><image href="${champ.src}" x="16" y="8" width="100" height="100"/>` +
        `<g transform="translate(66 ${y})"><circle cx="1.2" cy="1.8" r="${r * 1.02}" fill="#1c1410" opacity="0.3"/>${rosette(0, 0, r, "small")}</g>`;
    },  };
})();
