/* Weigh-In theme: Gourds, the autumn harvest fair. Weigh-day at the Sunville harvest fair: straw bales, autumn leaves,
 * warm oranges and a charmingly spooky scarecrow in the field (stitched grin, button eyes, crooked hat, a crow on its
 * shoulder; scenery, not a host). Seventeen gourds and squashes, a fresh mix every puzzle: pumpkins, a giant lumpy
 * one, a white ghost pumpkin, crooknecks, swan and bottle gourds, turban squash and more, and now and then a rare
 * golden gourd.
 * Win: the gourds roll into a line on the straw, lightest first; then the champion grows and grows until it nearly
 * fills the stage, settles with a wobble, and a huge prize ribbon is pinned on it.
 * The fields are the same as themes/beetles.js (its header lists them); items may carry rare: true (seldom picked). */
(function () {
  "use strict";
  const OL = "#7a4e32", SW = 3.2;
  const T = (window.WEIGH_THEMES = window.WEIGH_THEMES || {});
  /* Every gourd is ONE closed outline (its body path), drawn the way the Conservatory plants are (house/js/plant-kit.js,
   * docs/playbooks/plants.md): a flat fill, a lighter half on one side, carved rib grooves (a dark groove with a light
   * ridge beside it), a light inked band just inside the edge and a sparse fleck, all clipped inside the outline, then
   * the one warm-brown outline over the top. The stem goes underneath, so it grows out of the body. */
  const OUT = (d, w = SW) => `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const groove = (d, dark, light, w = 2.6) => `<path d="${d}" fill="none" stroke="${dark}" stroke-width="${w}" stroke-linecap="round"/>` +
    (light ? `<path d="${d}" fill="none" stroke="${light}" stroke-width="${(w * 0.55).toFixed(2)}" stroke-linecap="round" transform="translate(1.9 0)"/>` : "");
  const fleck = (pts, c, r = 1.6) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("");
  // one gourd: { body, fill, light, lightD (the lighter side), inner (clipped details), stem, top (drawn over) }
  function gourd(o) {
    const lightD = o.lightD || `M0 0H${o.lx || 48}C${(o.lx || 48) - 3} 40 ${(o.lx || 48) - 3} 70 ${o.lx || 48} 100H0Z`;
    return `<defs><clipPath id="g"><path d="${o.body}"/></clipPath></defs>` + (o.stem || "") +
      `<path d="${o.body}" fill="${o.fill}"/><g clip-path="url(#g)"><path d="${lightD}" fill="${o.light}"/>${o.inner || ""}` +
      `<path d="${o.body}" fill="none" stroke="${o.band || o.light}" stroke-width="5.2"/></g>` + OUT(o.body) + (o.top || "");
  }
  const STEM = (x, y, c = "#7a8a3a", lean = 6) => `<path d="M${x - 4} ${y + 6}C${x - 5} ${y - 4} ${x - 2} ${y - 12} ${x + lean - 2} ${y - 18}L${x + lean + 4} ${y - 14}C${x + 1} ${y - 9} ${x + 2} ${y - 2} ${x + 4} ${y + 6}Z" fill="${c}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<path d="M${x - 1} ${y + 2}C${x - 1} ${y - 6} ${x + 1} ${y - 11} ${x + lean - 1} ${y - 15}" fill="none" stroke="#9aab52" stroke-width="1.5" stroke-linecap="round"/>`;
  const NUB = (x, y, c = "#8a6a3a", rot = 0) => `<path transform="rotate(${rot} ${x} ${y})" d="M${x - 3.5} ${y + 4}L${x - 3} ${y - 6}Q${x} ${y - 8} ${x + 3} ${y - 6}L${x + 3.5} ${y + 4}Z" fill="${c}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const LEAF = (x, y, rot = -18) => `<g transform="rotate(${rot} ${x} ${y})"><path d="M${x} ${y}C${x + 6} ${y - 9} ${x + 18} ${y - 10} ${x + 24} ${y - 2}C${x + 17} ${y + 5} ${x + 6} ${y + 5} ${x} ${y}Z" fill="#8fbf5a" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path d="M${x + 3} ${y - 0.5}C${x + 9} ${y - 3} ${x + 15} ${y - 3.5} ${x + 21} ${y - 2}" fill="none" stroke="#6f9a3e" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const CURL = (x, y) => `<path d="M${x} ${y}c4 -6 11 -6 12 -1c1 4 -4 6 -6 3" fill="none" stroke="#6f9a3e" stroke-width="2.4" stroke-linecap="round"/>`;
  // a ribbed pumpkin body: a wide round with a dimple top and bottom, and its fanned ribs
  const PUMP = (t, b, w) => `M50 ${t + 4}C58 ${t - 1} ${50 + w * 0.5} ${t - 1} ${50 + w * 0.8} ${t + 5}C${50 + w * 1.02} ${t + 13} ${50 + w * 1.06} ${b - 26} ${50 + w * 0.94} ${b - 13}C${50 + w * 0.82} ${b - 2} ${50 + w * 0.4} ${b + 1} 50 ${b - 2}C${50 - w * 0.4} ${b + 1} ${50 - w * 0.82} ${b - 2} ${50 - w * 0.94} ${b - 13}C${50 - w * 1.06} ${b - 26} ${50 - w * 1.02} ${t + 13} ${50 - w * 0.8} ${t + 5}C${50 - w * 0.5} ${t - 1} 42 ${t - 1} 50 ${t + 4}Z`;
  const RIBS = (t, b, w, dark, light) => [0.32, 0.66].map((k) => [-1, 1].map((sg) => groove(`M${50 + sg * 3} ${t + 5}C${50 + sg * w * k * 1.25} ${t + 10} ${50 + sg * w * k * 1.3} ${b - 18} ${50 + sg * w * k * 0.8} ${b - 2}`, dark, light)).join("")).join("") +
    groove(`M50 ${t + 6}C48.5 ${t + 24} 48.5 ${b - 18} 50 ${b - 3}`, dark, light);
  function pumpkin(t, b, w, c, extraTop = "", stemC = "#7a8a3a") {
    return gourd({ body: PUMP(t, b, w), fill: c[0], light: c[1], band: c[1], lx: 50 - w * 0.33, inner: RIBS(t, b, w, c[2], c[3]) + (c[4] || ""), stem: STEM(50, t + 3, stemC), top: extraTop });
  }
  const DRAW = {
    pumpkin: () => pumpkin(36, 94, 44, ["#ec8a3a", "#f5a352", "#cc6a26", "#f8b468"], LEAF(55, 33) + CURL(36, 32)),
    giant: () => gourd({
      body: "M50 42C58 36 70 37 78 41C90 44 99 56 97 70C99 82 90 92 76 93C66 96 56 94 50 93C44 94 34 96 24 93C10 92 1 82 3 70C1 56 10 44 22 41C30 37 42 36 50 42Z",
      fill: "#f0a25a", light: "#f7b874", lx: 30,
      inner: groove("M50 44C47 60 47 80 50 92", "#d27f3a", "#f8c48a") + groove("M47 44C30 48 24 72 32 92", "#d27f3a", "#f8c48a") + groove("M53 44C70 48 76 72 68 92", "#d27f3a", "#f8c48a") +
        groove("M44 45C18 48 10 70 16 88", "#d27f3a", "#f8c48a") + groove("M56 45C82 48 90 70 84 88", "#d27f3a", "#f8c48a") + fleck([[22, 64], [40, 76], [62, 60], [78, 78]], "#e08e48", 2),
      stem: STEM(50, 41, "#8a7a3a", 7), top: CURL(58, 36),
    }),
    white: () => pumpkin(40, 94, 42, ["#f3ead8", "#f9f3e6", "#d2bf9a", "#fbf6ec"], LEAF(55, 37, -10), "#8a8a4a"),
    golden: () => pumpkin(38, 94, 40, ["#e8b84a", "#f0c868", "#c9962e", "#f5d47e", fleck([[32, 58], [64, 74]], "#fbf0c8", 2.2)], LEAF(55, 35) +
      `<path d="M28 56l2.4 -5l2.4 5l-2.4 5z" fill="#fff4cc"/><path d="M68 70l1.8 -3.6l1.8 3.6l-1.8 3.6z" fill="#fff4cc"/>`, "#9a7a3a"),
    red: () => gourd({
      body: "M50 28C56 30 68 40 79 53C92 69 87 89 68 93C60 95 40 95 32 93C13 89 8 69 21 53C32 40 44 30 50 28Z",
      fill: "#d4573f", light: "#e2704f", lx: 36,
      inner: groove("M50 32C47 52 47 76 50 93", "#b4432f", "#e8805c") + groove("M47 32C30 46 24 74 34 93", "#b4432f", "#e8805c") + groove("M53 32C70 46 76 74 66 93", "#b4432f", "#e8805c"),
      stem: STEM(50, 30, "#7a8a3a", 4), top: LEAF(54, 27, -24),
    }),
    cheese: () => gourd({
      body: "M50 54C62 47 82 49 92 59C99 67 97 83 88 89C76 96 60 95 50 93C40 95 24 96 12 89C3 83 1 67 8 59C18 49 38 47 50 54Z",
      fill: "#e6d4ac", light: "#efe1c0", lx: 32,
      inner: groove("M50 56C48 70 48 82 50 93", "#c8b080", "#f4e8cc") + groove("M46 55C30 58 24 78 30 93", "#c8b080", "#f4e8cc") + groove("M54 55C70 58 76 78 70 93", "#c8b080", "#f4e8cc") +
        groove("M42 55C16 58 8 74 14 88", "#c8b080", "#f4e8cc") + groove("M58 55C84 58 92 74 86 88", "#c8b080", "#f4e8cc"),
      stem: STEM(50, 54, "#8a8a4a", 5),
    }),
    crookneck: () => gourd({
      body: "M60 94C80 94 91 80 87 64C84 52 73 45 63 41C55 37 47 31 43 23C40 16 34 11 27 13C21 15 21 22 26 25C33 29 36 36 38 44C40 54 35 62 33 71C30 85 42 94 60 94Z",
      fill: "#f2c23e", light: "#f6d266", lx: 46, lightD: "M0 0H40C46 40 50 60 56 100H0Z",
      inner: [[48, 70], [62, 60], [70, 80], [56, 84], [76, 66], [42, 54], [40, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#d99e22"/><circle cx="${x - 0.9}" cy="${y - 1}" r="1.1" fill="#f8dc80"/>`).join(""),
      top: NUB(25, 14, "#7a8a3a", -60),
    }),
    swan: () => gourd({
      body: "M50 94C26 94 14 84 14 72C14 58 30 50 46 50C50 50 53 51 56 52C55 40 56 28 62 20C68 12 80 10 88 16C91 18 92 22 90 25C87 23 82 22 77 23C71 25 68 32 68 42C68 46 69 50 70 54C80 58 86 64 86 72C86 84 74 94 50 94Z",
      fill: "#7fb04e", light: "#92c060", lx: 40,
      inner: fleck([[30, 66], [40, 80], [58, 62], [72, 76], [52, 86], [24, 78], [62, 36], [66, 26], [76, 18], [44, 60]], "#eef0c8", 2.1),
      top: NUB(90, 21, "#8a6a3a", 70),
    }),
    turban: () => gourd({
      body: "M50 30C64 28 84 34 92 50C96 58 92 66 82 68C80 72 77 74 74 76C76 86 66 94 50 94C34 94 24 86 26 76C23 74 20 72 18 68C8 66 4 58 8 50C16 34 36 28 50 30Z",
      fill: "#d9572f", light: "#e46d3e", lx: 34,
      inner: groove("M50 32C46 44 46 58 50 70", "#b8431f", "#ec8450") + groove("M46 31C30 38 26 56 32 70", "#b8431f", "#ec8450") + groove("M54 31C70 38 74 56 68 70", "#b8431f", "#ec8450") +
        `<path d="M10 69C20 66 28 72 36 70C44 68 56 72 64 70C72 68 80 72 92 68V100H10Z" fill="#f0e2b4"/>` +
        groove("M36 72C34 80 36 88 40 94", "#6fa04a") + groove("M50 72V95", "#6fa04a") + groove("M64 72C66 80 64 88 60 94", "#6fa04a") +
        `<path d="M10 69C20 66 28 72 36 70C44 68 56 72 64 70C72 68 80 72 92 68" fill="none" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`,
      band: "#e46d3e", stem: STEM(50, 30),
    }),
    warty: () => gourd({
      body: "M50 34C68 32 82 46 82 64C82 82 68 94 50 94C32 94 18 82 18 64C18 46 32 32 50 34Z",
      fill: "#6fa84a", light: "#82b85a", lx: 42,
      inner: [[38, 48, 4.2], [58, 44, 3.6], [68, 60, 4.4], [46, 62, 3.8], [30, 70, 4], [56, 78, 4.4], [42, 84, 3.4], [72, 78, 3.6], [52, 52, 3]].map(([x, y, r], i) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 ? "#558a3a" : "#e8d36a"}" stroke="${OL}" stroke-width="1.6"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${(r * 0.3).toFixed(1)}" fill="${i % 3 ? "#7fae5a" : "#f6e69a"}"/>`).join(""),
      stem: NUB(50, 33, "#8a6a3a"),
    }),
    dumpling: () => gourd({
      body: "M50 50C70 46 86 56 86 72C86 88 70 94 50 94C30 94 14 88 14 72C14 56 30 46 50 50Z",
      fill: "#f3e6c4", light: "#f8eed6", lx: 38,
      inner: groove("M50 51C48 66 48 80 50 94", "#5e9440", "", 3.4) + groove("M44 50C30 56 26 76 32 92", "#5e9440", "", 3.4) + groove("M56 50C70 56 74 76 68 92", "#5e9440", "", 3.4) +
        groove("M38 51C20 56 16 74 22 88", "#5e9440", "", 3.4) + groove("M62 51C80 56 84 74 78 88", "#5e9440", "", 3.4) + fleck([[38, 64], [62, 66], [44, 82], [58, 84]], "#8cb86a", 1.8),
      stem: STEM(50, 50, "#7a8a3a", 5), top: CURL(56, 44),
    }),
    acorn: () => gourd({
      body: "M50 32C66 34 80 48 78 66C76 84 62 94 50 94C38 94 24 84 22 66C20 48 34 34 50 32Z",
      fill: "#3f6b3a", light: "#4f7d47", lx: 42,
      inner: `<path d="M58 94C70 90 78 80 79 70C72 78 64 84 58 94Z" fill="#e8a84a"/>` +
        groove("M50 34C48 54 48 76 50 94", "#2a4f2c", "#5e8f55", 3) + groove("M44 34C30 46 28 74 38 92", "#2a4f2c", "#5e8f55", 3) + groove("M56 34C70 46 72 74 62 92", "#2a4f2c", "#5e8f55", 3),
      band: "#4f7d47", stem: NUB(50, 31, "#a08a4a"),
    }),
    butternut: () => gourd({
      body: "M44 18C50 14 58 18 58 26C58 38 56 46 62 54C74 64 76 92 50 94C24 92 26 64 38 54C44 46 42 38 42 28C42 22 42 20 44 18Z",
      fill: "#eec58a", light: "#f4d4a2", lx: 46,
      inner: `<ellipse cx="50" cy="76" rx="9" ry="7" fill="#e3ad6a"/>` + groove("M46 30C46 40 45 48 42 54", "#d9a868", "", 1.8) + fleck([[38, 70], [60, 84]], "#e3b47a", 1.6),
      stem: NUB(50, 17, "#9a7a4a"),
    }),
    bottle: () => gourd({
      body: "M50 14C57 14 60 20 58 30C57 38 63 42 64 50C65 56 61 58 62 62C78 66 82 90 50 94C18 90 22 66 38 62C39 58 35 56 36 50C37 42 43 38 42 30C40 20 43 14 50 14Z",
      fill: "#c9d98a", light: "#d8e6a2", lx: 46,
      inner: fleck([[40, 74], [58, 72], [50, 84], [46, 46], [55, 52], [32, 82], [66, 82]], "#a9bf66", 2.2),
      stem: NUB(50, 14, "#7a8a3a", 8),
    }),
    spoon: () => gourd({
      body: "M46 14C54 12 58 18 56 26C54 36 54 44 60 52C74 62 76 90 50 92C24 90 26 62 40 52C46 44 46 36 44 26C42 20 42 16 46 14Z",
      fill: "#f2c94c", light: "#f6d872", lx: 46,
      inner: `<path d="M20 62C30 58 40 66 50 62C60 58 70 66 80 62V100H20Z" fill="#5e9440"/>` +
        fleck([[38, 76], [54, 80], [62, 72], [46, 86]], "#e8e6b0", 2.1) +
        `<path d="M20 62C30 58 40 66 50 62C60 58 70 66 80 62" fill="none" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>`,
      band: "#f6d872", stem: NUB(48, 14, "#7a8a3a", 10),
    }),
    hubbard: () => gourd({
      body: "M50 22C60 24 66 32 72 40C86 52 90 70 82 82C74 94 26 94 18 82C10 70 14 52 28 40C34 32 40 24 50 22Z",
      fill: "#8fa8b0", light: "#a3bac0", lx: 40,
      inner: groove("M44 28C32 46 30 70 36 90", "#6f8a94", "#b6c8cc", 2.8) + groove("M56 28C68 46 70 70 64 90", "#6f8a94", "#b6c8cc", 2.8) + fleck([[46, 56], [56, 68], [44, 76], [58, 46], [26, 70], [74, 66]], "#c2d2d4", 2.4),
      stem: NUB(50, 23, "#9a8a5a"),
    }),
    kabocha: () => gourd({
      body: "M50 46C76 42 90 54 88 70C86 86 72 94 50 94C28 94 14 86 12 70C10 54 24 42 50 46Z",
      fill: "#4f7a44", light: "#5f8a52", lx: 38,
      inner: groove("M46 46C30 52 26 74 34 92", "#3a6334", "#6a9a5c") + groove("M54 46C70 52 74 74 66 92", "#3a6334", "#6a9a5c") +
        [[26, 64], [42, 58], [56, 72], [72, 62], [40, 82], [62, 84], [50, 54], [78, 76]].map(([x, y], i) => `<path d="M${x - 3} ${y}q3 -${2 + (i % 2)} 6 0" fill="none" stroke="#c9d98a" stroke-width="2.2" stroke-linecap="round"/>`).join(""),
      band: "#5f8a52", stem: STEM(50, 46, "#a08a4a", 5), top: LEAF(55, 42, -14),
    }),
  };
  const NAMES = {
    pumpkin: "Orange pumpkin", giant: "Giant lumpy pumpkin", white: "Ghost pumpkin", golden: "Golden gourd", crookneck: "Crookneck squash", swan: "Swan gourd",
    turban: "Turban squash", warty: "Warty gourd", dumpling: "Sweet dumpling", acorn: "Acorn squash", butternut: "Butternut squash",
    bottle: "Bottle gourd", spoon: "Spoon gourd", hubbard: "Blue hubbard", kabocha: "Kabocha squash", red: "Red kuri pumpkin", cheese: "Cheese pumpkin",
  };
  const svgOf = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${DRAW[id]()}</svg>`;
  const LIST = Object.keys(DRAW).map((id) => ({ id, name: NAMES[id], rare: id === "golden", src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgOf(id)) }));
  const load = () => Promise.resolve(LIST);

  const mapleLeaf = (x, y, r, rot, c) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${r / 10})" d="M0 -10L3 -4L9 -6L6 0L10 3L3 4L2 10L0 6L-2 10L-3 4L-10 3L-6 0L-9 -6L-3 -4Z" fill="${c}" stroke="${OL}" stroke-width="${(14 / r).toFixed(2)}" stroke-linejoin="round"/>`;
  const bale = (x, by, w, h) => `<rect x="${x}" y="${by - h}" width="${w}" height="${h}" rx="8" fill="#efc46a" stroke="${OL}" stroke-width="2.4"/>` +
    `<path d="M${x + 10} ${by - h + 12}h${w * 0.16}M${x + w * 0.4} ${by - h + 9}h${w * 0.2}M${x + w * 0.72} ${by - h + 14}h${w * 0.14}M${x + 14} ${by - 12}h${w * 0.2}M${x + w * 0.5} ${by - 14}h${w * 0.18}" stroke="#c99a3a" stroke-width="2.2" stroke-linecap="round"/>` +
    `<rect x="${x + w * 0.22}" y="${by - h}" width="5" height="${h}" fill="#b07f2a"/><rect x="${x + w * 0.72}" y="${by - h}" width="5" height="${h}" fill="#b07f2a"/>`;
  // the fair tent along the top of the page, behind the title: a peaked roof of canvas panels (the tent's own panels,
  // not a page background), a scalloped valance and a flag on the pole
  function topTent(w, panels, valance, flag) {
    const W = Math.min(w * 0.94, 470), cx = w / 2, peak = 2, eave = 64, n = 8, seg = W / n, L = cx - W / 2;
    let s = `<path d="M${cx} ${peak + 4}V${peak - 20}" stroke="${OL}" stroke-width="2.4"/>`;
    for (let i = 0; i < n; i++) {
      const a = L + i * seg;
      s += `<path d="M${cx} ${peak}L${a.toFixed(1)} ${eave}H${(a + seg).toFixed(1)}Z" fill="${panels[i % panels.length]}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    }
    let v = `M${L} ${eave}H${L + W}V${eave + 6}`;
    for (let i = 0; i < n; i++) { const x = L + W - i * seg; v += `Q${(x - seg / 2).toFixed(1)} ${eave + 22} ${(x - seg).toFixed(1)} ${eave + 6}`; }
    s += `<path d="${v}Z" fill="${valance}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<circle cx="${cx}" cy="${peak + 2}" r="5" fill="${valance}" stroke="${OL}" stroke-width="1.8"/>`;
    return s;
  }
  // the scarecrow: charmingly spooky, Halloween fun rather than scary. A sack head with two matching stitched-button
  // eyes and a stitched grin, a crooked hat, a rust shirt along the cross-bar under teal overalls with a mustard patch,
  // straw at the cuffs, and a crow on its shoulder. Scenery only, on its post at the edge of the field.
  function scarecrow(x, by, k) {
    const S = (d, f, w = 2.6) => `<path d="${d}" fill="${f}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    let s = `<path d="M0 0V-64" stroke="${OL}" stroke-width="8" stroke-linecap="round"/><path d="M0 0V-64" stroke="#b98c5a" stroke-width="4" stroke-linecap="round"/>`;
    // straw at the cuffs and the ankles
    s += `<path d="M-50 -84l-9 -5M-50 -80h-11M-50 -76l-9 5M50 -84l9 -5M50 -80h11M50 -76l9 5M-10 -42l-4 10M-4 -42v11M4 -42v11M10 -42l4 10" stroke="#e8b84a" stroke-width="3.2" stroke-linecap="round"/>`;
    // the shirt: sleeves out along the bar
    s += S("M-50 -88H50V-72H-50Z", "#d8743a");
    s += `<path d="M-40 -88V-72M-28 -88V-72M28 -88V-72M40 -88V-72" stroke="#b85a2a" stroke-width="2"/>`;
    // the overalls with their straps, a bib pocket and a patch
    s += S("M-17 -90L-19 -44H19L17 -90Z", "#5f8fa0");
    s += S("M-17 -90L-12 -100M17 -90L12 -100", "none", 3.4);
    s += `<circle cx="-12" cy="-86" r="2.4" fill="#e8b84a" stroke="${OL}" stroke-width="1.4"/><circle cx="12" cy="-86" r="2.4" fill="#e8b84a" stroke="${OL}" stroke-width="1.4"/>`;
    s += S("M-8 -80H8V-70Q0 -67 -8 -70Z", "#6f9fb0", 2);
    s += S("M-15 -62h12v11h-12Z", "#e2b04f", 2) + `<path d="M-13 -60l3 3l3 -3l3 3M-13 -54l3 3l3 -3l3 3" fill="none" stroke="${OL}" stroke-width="1.1"/>`;
    s += `<path d="M0 -60V-44" stroke="#4a7486" stroke-width="2"/>`;
    // the sack head, the drawstring and a tuft of straw
    s += S("M-22 -112C-23 -128 -11 -136 0 -136C11 -136 23 -128 22 -112C21 -100 12 -94 0 -94C-12 -94 -21 -100 -22 -112Z", "#ecd5a4");
    s += `<path d="M-12 -96Q0 -91 12 -96" fill="none" stroke="#9a6a44" stroke-width="2.6"/><path d="M-12 -95l-4 8M-5 -93l-1 8M5 -93l1 8M12 -95l4 8" stroke="#e8b84a" stroke-width="2.8" stroke-linecap="round"/>`;
    // two matching stitched-button eyes
    [-9, 9].forEach((ex) => {
      s += `<circle cx="${ex}" cy="-116" r="5.6" fill="#3f2a1e" stroke="${OL}" stroke-width="1.4"/>`;
      s += `<path d="M${ex - 2.4} -118.4l4.8 4.8M${ex + 2.4} -118.4l-4.8 4.8" stroke="#ecd5a4" stroke-width="1.5" stroke-linecap="round"/>`;
    });
    s += `<ellipse cx="-15" cy="-106" rx="4" ry="2.6" fill="#f0a890"/><ellipse cx="15" cy="-106" rx="4" ry="2.6" fill="#f0a890"/>`;
    // the stitched grin
    s += `<path d="M-11 -106Q0 -98 11 -106" fill="none" stroke="#3f2a1e" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<path d="M-7 -105.4l1.4 4.4M-2.4 -103.4l0.4 4.4M2.4 -103.4l-0.4 4.4M7 -105.4l-1.4 4.4" stroke="#3f2a1e" stroke-width="1.7" stroke-linecap="round"/>`;
    // the crooked hat: a wide brim, a tall crown bent over at the tip, a rust band and a little patch
    s += `<g transform="rotate(-10 0 -130)">` + S("M-33 -129Q0 -137 33 -129Q31 -123 0 -124Q-31 -123 -33 -129Z", "#6a4e3a", 2.4) +
      S("M-16 -130L-8 -156Q-4 -164 5 -163L15 -158L8 -155L17 -131Q0 -126 -16 -130Z", "#6a4e3a", 2.4) +
      `<path d="M-15 -134Q0 -130 16 -134" fill="none" stroke="#d8743a" stroke-width="4.4"/>` +
      S("M-7 -150h9v8h-9Z", "#e2b04f", 1.6) + `</g>`;
    s += `<path d="M-30 -124l-8 3M31 -128l8 2" stroke="#e8b84a" stroke-width="2.8" stroke-linecap="round"/>`;
    // the crow on its shoulder: round, soft-black, one bright eye, one small beak
    s += `<g transform="translate(36 -96)">` + S("M-12 0C-12 -10 -4 -16 4 -14C10 -13 13 -8 12 -2L20 2L11 4C8 9 -6 10 -12 0Z", "#3a3340", 2.2) +
      S("M-14 -2L-23 0L-14 4Z", "#3a3340", 2) + S("M7 -10L15 -8L7 -6Z", "#e8b84a", 1.6) +
      `<circle cx="3" cy="-9" r="2.4" fill="#f3ead8"/><circle cx="3.5" cy="-9" r="1.2" fill="#3a3340"/>` +
      `<path d="M-6 -2Q0 2 6 -1" fill="none" stroke="#5a5260" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M-2 8l-1 4M3 8l1 4" stroke="#e8b84a" stroke-width="2" stroke-linecap="round"/></g>`;
    return `<g transform="translate(${x} ${by}) scale(${k})">${s}</g>`;
  }
  // the page wall: warm straw, autumn leaves drifting, the harvest tent and bunting along the top, the field with straw
  // bales and the scarecrow
  function wall(w, h, R) {
    let s = `<rect width="${w}" height="${h}" fill="#f4dcb0"/>`;
    const cols = ["#e8963a", "#c8582c", "#e2b04f", "#b9692e"];
    for (let y = 70; y < h - 90; y += 74) for (let x = 0; x < w + 60; x += 88) {
      const jx = x + (R() - 0.5) * 40 + ((y / 74) % 2 ? 44 : 0), jy = y + (R() - 0.5) * 30;
      s += mapleLeaf(jx, jy, 6 + R() * 2.5, R() * 360, cols[Math.floor(R() * cols.length)]);
    }
    s += topTent(w, ["#c8502c", "#e2b04f", "#f3ead8", "#e2b04f"], "#c8502c");
    const bc = ["#d8475a", "#e2b04f", "#e8963a", "#6fae4c", "#8a5a8a"];
    s += `<path d="M-10 6Q${w / 2} 32 ${w + 10} 6" fill="none" stroke="${OL}" stroke-width="2"/>`;
    for (let i = 0, nf = Math.ceil(w / 37) + 1; i < nf; i++) {
      const x = 8 + i * 37, t = (x - w / 2) / (w / 2 + 10), yy = 6 + 24 * (1 - t * t) * 0.98;
      s += `<path d="M${x - 12} ${yy - 1}L${x + 12} ${yy - 1}L${x} ${yy + 19}Z" fill="${bc[i % bc.length]}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
    }
    s += `<path d="M0 ${h - 70}Q${w * 0.25} ${h - 86} ${w * 0.5} ${h - 72}T${w} ${h - 76}V${h}H0Z" fill="#e7c27a"/>`;
    s += scarecrow(Math.max(56, w * 0.12), h - 26, w < 500 ? 0.72 : 0.9);
    s += bale(w * 0.62, h - 18, 96, 44) + bale(w * 0.62 + 30, h - 62, 70, 40);
    s += `<path d="M0 ${h - 26}Q${w * 0.3} ${h - 40} ${w * 0.6} ${h - 28}T${w} ${h - 30}V${h}H0Z" fill="#dcb164"/>`;
    return s;
  }
  // the prize ribbon: a big red rosette with long tails, a pink ring and a gold centre saying 1st
  function ribbon(x, y, r, c1 = "#d8475a", c2 = "#f2c94c") {
    const k = r / 17;
    let s = `<path d="M${x - 8 * k} ${y + r * 0.5}L${x - 18 * k} ${y + r + 40 * k}L${x - 8 * k} ${y + r + 33 * k}L${x - 2 * k} ${y + r + 44 * k}L${x + 3 * k} ${y + r * 0.5}Z" fill="${c1}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M${x + 8 * k} ${y + r * 0.5}L${x + 18 * k} ${y + r + 40 * k}L${x + 8 * k} ${y + r + 33 * k}L${x + 2 * k} ${y + r + 44 * k}L${x - 3 * k} ${y + r * 0.5}Z" fill="${c1}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
    let p = "", p2 = "";
    for (let i = 0; i < 28; i++) { const a = (i * Math.PI) / 14, rr = i % 2 ? r : r * 0.86; p += (i ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(1) + " " + (y + Math.sin(a) * rr).toFixed(1); }
    for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, rr = (i % 2 ? 0.8 : 0.7) * r; p2 += (i ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(1) + " " + (y + Math.sin(a) * rr).toFixed(1); }
    return s + `<path d="${p}Z" fill="${c1}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="${p2}Z" fill="#f08a96" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="${c2}" stroke="${OL}" stroke-width="2.2"/>` +
      (r > 20 ? `<text x="${x}" y="${y + r * 0.19}" text-anchor="middle" font-size="${(r * 0.52).toFixed(1)}" font-weight="700" fill="#7a4e32">1st</text>` : "");
  }
  const orn = `<svg viewBox="0 0 100 100"><image href="${LIST[0].src}" x="0" y="0" width="100" height="100"/></svg>`;

  /* ---------- the win show: the line-up and the giant ----------
   * Same contract as the beetles' win (themes/beetles.js). The gourds roll in along the straw from the right, lightest
   * first; then the champion, last in the line, grows and grows until it nearly fills the stage, settles with a
   * wobble, and a huge prize ribbon is pinned on. */
  function win(stage, items, at, motion) {
    const n = items.length, W = 360, ground = 268;
    const x0 = 30, x1 = 330, gap = (x1 - x0) / Math.max(1, n - 1), size = Math.min(52, gap * 0.95);
    let s = `<rect x="-300" y="-300" width="${W + 600}" height="900" fill="#f4dcb0"/>`;   // past the viewBox, so a tall table is filled too
    s += `<path d="M0 ${ground - 4}Q90 ${ground - 16} 180 ${ground - 6}T360 ${ground - 8}V300H0Z" fill="#e7c27a"/><rect x="-300" y="${ground + 8}" width="${W + 600}" height="600" fill="#dcb164"/><path d="M0 ${ground + 14}Q120 ${ground + 6} 240 ${ground + 14}T360 ${ground + 12}V300H0Z" fill="#dcb164"/>`;
    s += `<g><path d="M60 12H300L290 29L300 46H60L70 29Z" fill="#e8963a" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<text x="180" y="35" text-anchor="middle" font-size="17" font-weight="600" fill="#fbf3e4">Giant Gourd Prize</text></g>`;
    for (let i = 0; i < n; i++) {
      const cx = x0 + i * gap;
      s += `<g class="wv-tag" visibility="hidden"><rect x="${cx - 12}" y="${ground + 3}" width="24" height="21" rx="6" fill="#fbf3e4" stroke="${OL}" stroke-width="2"/>` +
        `<text x="${cx}" y="${ground + 18.5}" text-anchor="middle" font-size="14" font-weight="600" fill="#5a3a26">${items[i].w}</text></g>`;
    }
    for (let i = 0; i < n; i++) {
      const cx = x0 + i * gap;
      s += `<g transform="translate(${cx} ${ground})"><g class="${i === n - 1 ? "wv-champ" : "wv-in"}" style="opacity:0"><image href="${items[i].src}" x="${-size / 2}" y="${-size}" width="${size}" height="${size}"/></g></g>`;
    }
    // the giant: the champion again, drawn big in the middle; it grows out of its spot at the end of the line
    const G = 256, gx = 180, gy = ground + 2;
    s += `<g transform="translate(${gx} ${gy})"><g class="wv-giant" style="opacity:0"><image href="${items[n - 1].src}" x="${-G / 2}" y="${-G}" width="${G}" height="${G}"/></g></g>`;
    s += `<g class="wv-gtag" visibility="hidden"><rect x="${gx - 18}" y="${ground + 4}" width="36" height="24" rx="7" fill="#fbf3e4" stroke="${OL}" stroke-width="2.2"/>` +
      `<text x="${gx}" y="${ground + 21}" text-anchor="middle" font-size="16" font-weight="600" fill="#5a3a26">${items[n - 1].w}</text></g>`;
    s += `<g transform="translate(${gx + 70} ${gy - 120})"><g class="wv-ros" style="opacity:0">${ribbon(0, 0, 36)}</g></g>`;
    const cols = ["#e8963a", "#c8582c", "#e2b04f", "#b9692e"];
    for (let i = 0; i < 16; i++) {
      const x = 12 + ((i * 53) % 336), d = (i % 5) * 0.23;
      s += `<g transform="translate(${x} -14)"><g class="wv-leaf" style="animation-delay:${d}s">${mapleLeaf(0, 0, 7, (i * 47) % 360, cols[i % cols.length])}</g></g>`;
    }
    stage.innerHTML = s;
    const q = (sel) => [...stage.querySelectorAll(sel)];
    const gs = q(".wv-in"), tags = q(".wv-tag"), champ = stage.querySelector(".wv-champ"), giant = stage.querySelector(".wv-giant");
    const gtag = stage.querySelector(".wv-gtag"), ros = stage.querySelector(".wv-ros");
    const step = 3.0 / n, beats = [];
    // the line-up: each gourd rolls in from the right edge and rocks to a stop
    const roll = (el, i, t) => {
      beats.push(t + 0.55);
      at(t, () => {
        el.style.opacity = "1";
        if (motion) {
          const dx = W - (x0 + i * gap) + 40, o = `0px ${-size / 2}px`;
          el.style.transformOrigin = o;
          el.animate([{ transform: `translateX(${dx}px) rotate(${Math.round(dx * 1.4)}deg)` },
            { transform: "translateX(-3px) rotate(-8deg)", offset: 0.8 }, { transform: "translateX(0) rotate(0deg)" }], { duration: 700, easing: "cubic-bezier(.25,.7,.4,1)" });
        }
      });
      at(t + 0.65, () => tags[i].setAttribute("visibility", "visible"));
    };
    gs.forEach((el, i) => roll(el, i, 0.35 + i * step));
    roll(champ, n - 1, 0.35 + (n - 1) * step);
    // the champion grows: the line fades back, the giant swells out of its spot, wobbles, and the ribbon is pinned on
    const tGrow = 0.35 + n * step + 0.55, tRos = tGrow + 1.75, end = tRos + 2.0;
    beats.push(tGrow + 1.3);
    at(tGrow, () => {
      gs.forEach((el) => { el.style.transition = "opacity 0.5s"; el.style.opacity = "0.3"; });
      champ.style.opacity = "0"; tags.forEach((t) => t.setAttribute("visibility", "hidden"));
      giant.style.opacity = "1";
      if (motion) {
        const sx = x0 + (n - 1) * gap - gx, k0 = size / G;
        giant.animate([
          { transform: `translate(${sx}px, -2px) scale(${k0})` },
          { transform: `translate(${sx * 0.45}px, 0) scale(0.42)`, offset: 0.32 },
          { transform: "translate(0, 0) scale(1.1, 0.92)", offset: 0.7 },
          { transform: "translate(0, 0) scale(0.95, 1.06)", offset: 0.82 },
          { transform: "translate(0, 0) scale(1.03, 0.98)", offset: 0.92 },
          { transform: "translate(0, 0) scale(1)" }], { duration: 1550, easing: "ease-out" });
      }
    });
    at(tGrow + 1.5, () => gtag.setAttribute("visibility", "visible"));
    at(tRos, () => {
      ros.style.opacity = "1";
      if (motion) {
        ros.animate([{ transform: "translateY(-170px) scale(0.5) rotate(-24deg)" }, { transform: "translateY(8px) scale(1.12) rotate(5deg)", offset: 0.7 }, { transform: "none" }], { duration: 650, easing: "ease-out" });
        q(".wv-leaf").forEach((l) => l.classList.add("fall"));
      }
    });
    function finish() {
      [...gs, champ, giant, ros].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      gs.forEach((el) => { el.style.transition = "none"; el.style.opacity = "0.3"; });
      champ.style.opacity = "0"; tags.forEach((t) => t.setAttribute("visibility", "hidden"));
      giant.style.opacity = "1"; gtag.setAttribute("visibility", "visible"); ros.style.opacity = "1";
      q(".wv-leaf").forEach((l) => l.classList.remove("fall"));
    }
    return { end, beats, champAt: tGrow, prizeAt: tRos, finish };
  }

  T.gourds = {
    id: "gourds", label: "Gourds", name: "Prize Gourds", tag: "a weighing puzzle", cardTitle: "Judge's Card",
    one: "gourd", many: "gourds", winTitle: "Giant gourd prize", nextWord: "Next weigh-day",
    help: {
      intro: "It's weigh-day at the Sunville harvest fair. Every gourd has a secret weight, and the balance scales are the only way to tell.",
      looks: "Looks don't tell: the giant pumpkin can be hollow as a drum, and a tiny squash can be solid all the way through.",
    },
    colours: { felt: "#f3e6c8", rail: "#8f5a34", line: "#d9b98a", wall: "#f4dcb0", title: "#c8582c", shadow: "#ecc89a", tagc: "#8a5a32", shelf: "#c9874a", shelfIn: "#e9b97a", panel: "#fbf3e4",
      accent: "#f2c94c", accentLedge: "#b9902a", strip: "#8a4a22", stripPaper: "#fbefdc", stripLine: "#c99a6a", cardTitle: "#c8582c" },
    // the theme's own touches on the page (js/app.js puts them in a <style>): the felt's fringe, the card's look
    css: [
      `#shelf { background-color: #f3e6c8; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='70'%3E%3Cpath d='M10 12l9 3M60 8l-8 4M38 40l10 -2M78 52l-9 4M18 58l8 -3' stroke='%23e3cc98' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E"); }`,
      `.fringe { bottom: -16px; height: 24px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='76' height='24'%3E%3Cpath d='M0 1H76' stroke='%237a4e32' stroke-width='2'/%3E%3Cpath d='M7 1H31L19 21Z' fill='%23d8475a' stroke='%237a4e32' stroke-width='1.8' stroke-linejoin='round'/%3E%3Cpath d='M45 1H69L57 21Z' fill='%23e8963a' stroke='%237a4e32' stroke-width='1.8' stroke-linejoin='round'/%3E%3C/svg%3E"); }`,
      `.wc-title { display: inline-block; background: #c8502c; color: #fbf3e4; font-style: normal; font-size: 1rem; padding: 1px 16px; margin-top: -16px; clip-path: polygon(0 0, 100% 0, 94% 50%, 100% 100%, 0 100%, 6% 50%); }`,
      `.weigh-card { margin-top: 12px; }`,
      `.how-pic .felt { background: #f3e6c8; }`,
    ].join("\n"),
    icon: LIST[0].src,
    load, wall, orn, win, scarecrow,
    prize: (x, y, k) => ribbon(x, y, 17 * k),
  };
})();
