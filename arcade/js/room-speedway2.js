/* Cozy Arcade rooms: The Garage, REFINED (room.html?b=speedway2). A second look, unlisted (Jaime, 2026-12-26 night:
 * "lean into the Studio Ghibli style... a little away from kid-ish"). REFINED.md in the hub notes is the look. The same
 * slots and the same Kart Wash as The Garage (room-speedway.js); the drawing grows up into a lived-in workshop: olive
 * panelling, a warm shaft of afternoon light through the half-open door, a dim far corner, tools on a real pegboard,
 * plants on the shelf and bench, a broom, a mug, a rag over the lift, and thinner lines.
 * The trophy shelf shows only real Toot Toot Rally results: for each cup, the best trophy any of your racers has won in
 * its Grand Prix (read from the racer's own save, "cozy.racer.cups", never written). A cup with no trophy yet is a soft
 * dashed cup shape, and a little cup plaque under the shelf says what the shelf is for. No counts, no times, no lists.
 *
 * The Speedway's game, and its nods:
 *   Toot Toot Rally   the kart on the lift (the racers' own kart paints), the cup posters (Sunny, Jolly, Yummy, Tides,
 *                     Magic Nights, Hometown, Daydream), the trophy shelf, the chequered flag by the door, the helmet on the tyres
 *
 * Lively: the lifted kart's wheels turn slowly, the lamp over the lift sways, the bunting by the door flutters, music
 * notes drift up from the radio. Scene 390 x 600; the wall meets the floor at y 436. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK;
  // thinner lines than the kid rooms (REFINED.md: 2.2 on big things, 1.6 to 1.8 on small, 1.3 on tiny)
  const S = (w = 2.4) => R.S(w >= 2.4 ? 2.2 : w >= 2 ? 1.8 : w >= 1.6 ? 1.5 : 1.3);
  const C = Object.assign({}, R.C, { wood: "#c48e58", woodDark: "#8a5a3a", woodLight: "#d8a874", soft: "#8f8270", cream: "#f5ecd6" });
  const W = 390, H = 600, FLOOR = 436;
  const WHITE = "#f5ecd6", GOLD = "#c9a050", TYRE = "#554c54", TYRE_LT = "#6f656d";

  // ---------- the slots ----------
  // the kart's paint: the racers' own kart colours (racer/js/art.js CAST), each with its trim
  const PAINTS = [
    { id: "royal", name: "Royal Red", body: "#ac4e5d", trim: "#c4a64d" },
    { id: "bubble", name: "Bubble Blue", body: "#5897bd", trim: "#e9d6bc" },
    { id: "carrot", name: "Carrot Orange", body: "#c37b4b", trim: "#559f63" },
    { id: "ribbon", name: "Ribbon Mint", body: "#57a88d", trim: "#d278a0" },
    { id: "sock", name: "Sock Purple", body: "#896ac2", trim: "#c4a64d" },
    { id: "mail", name: "Mailbox Yellow", body: "#bfa440", trim: "#c9675d" },
  ];
  // the poster: one per Grand Prix cup (racer/js/cup.js CUPS), in the cup's own colour
  const POSTERS = [
    { id: "sunny", name: "Sunny Cup", bg: "#dac891" }, { id: "jolly", name: "Jolly Cup", bg: "#e0a3b0" },
    { id: "yummy", name: "Yummy Cup", bg: "#dcbd95" }, { id: "tides", name: "Tides Cup", bg: "#a1ccc7" },
    { id: "magic", name: "Magic Nights", bg: "#b4add7" }, { id: "home", name: "Hometown Cup", bg: "#b9d3a0" },
    { id: "daydream", name: "Daydream Cup", bg: "#a9c0dc" },
  ];
  // the buddy riding in the kart's seat: any friend with a plushie (no accessories; the picker offers all of them)
  const BUDDIES = [
    { id: "lion", name: "Lion" }, { id: "cheese", name: "Cheese" }, { id: "daisy", name: "Daisy" },
    { id: "capy", name: "Capy" }, { id: "pepper", name: "Pepper" }, { id: "jingles", name: "Jingles" },
  ];
  // the workshop radio on the bench
  const RADIOS = [
    { id: "cream", name: "Retro Cream", kind: "retro", a: "#e4d1ad", b: "#bc696f" },
    { id: "boombox", name: "Cherry Boombox", kind: "boombox", a: "#bc696f", b: "#e4d1ad" },
    { id: "walnut", name: "Walnut Arch", kind: "arch", a: "#a8876a", b: "#e4d1ad" },
    { id: "teal", name: "Teal Transistor", kind: "transistor", a: "#5fa09c", b: "#e4d1ad" },
    { id: "sunny", name: "Sunny Retro", kind: "sunny", a: "#cfb670", b: "#5fa09c" },
  ];
  // the corner piece, front left (in place of the toolbox)
  const CORNERS = [
    { id: "cabinet", name: "Oak Cabinet" }, { id: "crate", name: "Oil Can Crate" },
    { id: "pump", name: "Petrol Pump" }, { id: "rack", name: "Wheel Rack" },
  ];
  // walls and floors that belong in a garage (Jaime 2026-12-27: "hardwood floors and fancy walls don't make sense in a
  // garage"): block, brick, metal, pegboard and tiles on the walls; concrete, tiles, mats and epoxy underfoot. The brick
  // ones use the shared base (api.wall); the rest are drawn here by gWall / gFloor, which the Kart Wash uses too.
  const WALLS = [
    { id: "tbrick", name: "Whitewashed Brick", kind: "brick", base: "#dccfae", a: "#cfc09c" },
    { id: "cinder", name: "Cinder Block", kind: "block", base: "#b9b3a5", a: "#c9c3b4", b: "#a29b8c" },
    { id: "pbrick", name: "Painted Brick", kind: "brick", base: "#a3af8b", a: "#93a07c" },
    { id: "redbrick", name: "Warm Red Brick", kind: "brick", base: "#b0603e", a: "#9e5436" },
    { id: "metal", name: "Corrugated Metal", kind: "corrugated", base: "#a3acb3", a: "#b9c1c7", b: "#8d98a2" },
    { id: "tealmetal", name: "Teal Corrugated", kind: "corrugated", base: "#7fa3a0", a: "#94b6b2", b: "#6a8e8b" },
    { id: "pegboard", name: "Pegboard", kind: "pegboard", base: "#c5ab8a", a: "#aa9173", b: "#b49978" },
    { id: "wtiles", name: "Workshop Tiles", kind: "wtiles", base: "#ece0c4", a: "#dccfae", band: "#7fa3a0" },
    { id: "twotone", name: "Garage Green Paint", kind: "twotone", base: "#b9c4a0", a: "#7d8f55", band: "#d4a843" },
  ];
  const FLOORS = [
    { id: "concrete", name: "Sealed Concrete", kind: "concrete", a: "#b9b2a4", b: "#a39b8b", e: "#c9c3b6" },
    { id: "checker", name: "Checker Tiles", kind: "checker", a: "#e2d3ae", b: "#7c8791", e: "#6e7983" },
    { id: "mats", name: "Rubber Mats", kind: "mats", a: "#5e5c58", b: "#4a4a48", e: "#74716b" },
    { id: "epoxy", name: "Teal Epoxy", kind: "epoxy", a: "#7fa3a0", b: "#6a8e8b", e: "#94b6b2" },
    { id: "epoxyred", name: "Rust Epoxy", kind: "epoxy", a: "#b8643e", b: "#9e5436", e: "#c98a5e" },
  ];
  // a garage wall, in (x, y, w, h)
  function gWall(api, o, x, y, w, h) {
    const base = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.base}"/>`;
    if (o.kind === "block") {   // big cinder blocks, staggered, each with a lighter face and a shaded bottom edge
      let s = base;
      for (let r = 0, yy = y + 2; yy < y + h; r++, yy += 24) {
        for (let xx = x - (r % 2 ? 26 : 2); xx < x + w; xx += 52) s += `<rect x="${xx}" y="${yy}" width="49" height="21" rx="1.5" fill="${o.a}"/><rect x="${xx}" y="${yy + 17}" width="49" height="4" fill="${o.b}" opacity=".55"/>`;
      }
      return s;
    }
    if (o.kind === "corrugated") {   // ribbed metal sheets: a light and a shaded side to every rib, a seam and rivets
      let s = base;
      for (let xx = x; xx < x + w; xx += 14) s += `<rect x="${xx}" y="${y}" width="5" height="${h}" fill="${o.a}"/><rect x="${xx + 9}" y="${y}" width="4" height="${h}" fill="${o.b}"/>`;
      for (let yy = y + 150; yy < y + h; yy += 180) s += `<rect x="${x}" y="${yy}" width="${w}" height="3" fill="${o.b}"/>` + Array.from({ length: Math.ceil(w / 42) }, (_, i) => `<circle cx="${x + 12 + i * 42}" cy="${yy - 4}" r="1.6" fill="${o.b}"/>`).join("");
      return s;
    }
    if (o.kind === "pegboard") {   // hardboard sheets with rows of holes and a batten between them
      let s = base;
      for (let yy = y + 12; yy < y + h; yy += 18) for (let xx = x + 10; xx < x + w; xx += 18) s += `<circle cx="${xx}" cy="${yy}" r="2.2" fill="${o.a}"/>`;
      for (let xx = x + 130; xx < x + w; xx += 130) s += `<rect x="${xx - 2}" y="${y}" width="4" height="${h}" fill="${o.b}"/>`;
      return s;
    }
    if (o.kind === "wtiles") {   // cream subway tiles with a band of teal tiles at hand height
      let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.a}"/>`, bandY = y + h - 150;
      for (let r = 0, yy = y + 1; yy < y + h; r++, yy += 14) {
        const f = yy >= bandY && yy < bandY + 28 ? o.band : o.base;
        for (let xx = x - (r % 2 ? 14 : 0); xx < x + w; xx += 28) s += `<rect x="${xx + 1}" y="${yy}" width="26" height="12" rx="1.5" fill="${f}"/>`;
      }
      return s;
    }
    if (o.kind === "twotone") {   // a painted garage wall: light above, a darker band below hand height, a mustard line
      const lo = y + h - 140;
      return base + `<rect x="${x}" y="${lo}" width="${w}" height="${y + h - lo}" fill="${o.a}"/><rect x="${x}" y="${lo - 6}" width="${w}" height="6" fill="${o.band}"/>` +
        `<path d="M${x},${y + 30} H${x + w}" stroke="${INK}" stroke-width="2" opacity=".1"/>`;
    }
    return api.wall(o, x, y, w, h);   // brick
  }
  // a garage floor, in (x, y, w, h)
  function gFloor(o, x, y, w, h) {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.a}"/>`;
    if (o.kind === "concrete") {   // poured slabs with saw-cut joints, a few trowel patches and an old oil stain
      for (let yy = y + 70; yy < y + h; yy += 110) s += `<path d="M${x},${yy} H${x + w}" stroke="${o.b}" stroke-width="2"/>`;
      for (let xx = x + 130; xx < x + w; xx += 130) s += `<path d="M${xx},${y} V${y + h}" stroke="${o.b}" stroke-width="2"/>`;
      s += [[.18, .3, 30, 7], [.62, .55, 40, 8], [.4, .85, 34, 6], [.85, .2, 22, 5]].map(([fx, fy, rx, ry]) => `<ellipse cx="${(x + w * fx).toFixed(0)}" cy="${(y + h * fy).toFixed(0)}" rx="${rx}" ry="${ry}" fill="${o.e}" opacity=".7"/>`).join("") +
        `<path d="M${x + w * .5},${y + 52} c14,-4 30,-1 34,5 c3,6 -12,9 -26,7 c-12,-1 -18,-8 -8,-12Z" fill="#5e5c58" opacity=".18"/>`;
      return s;
    }
    if (o.kind === "checker") {   // big two-tone tiles
      for (let r = 0, yy = y; yy < y + h; r++, yy += 32) for (let c = 0, xx = x; xx < x + w; c++, xx += 32) if ((r + c) % 2) s += `<rect x="${xx}" y="${yy}" width="32" height="32" fill="${o.b}"/>`;
      for (let yy = y + 32; yy < y + h; yy += 32) s += `<path d="M${x},${yy} H${x + w}" stroke="${o.e}" stroke-width="1.2" opacity=".5"/>`;
      return s;
    }
    if (o.kind === "mats") {   // interlocking rubber mats: square tiles with puzzle edges and a raised diamond tread
      for (let yy = y + 2; yy < y + h; yy += 48) for (let xx = x - 10; xx < x + w; xx += 48) {
        s += `<rect x="${xx + 2}" y="${yy + 2}" width="44" height="44" rx="2" fill="${o.b}"/><rect x="${xx + 4}" y="${yy + 4}" width="40" height="40" rx="2" fill="${o.a}"/>`;
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += `<path d="M${xx + 11 + i * 13},${yy + 8 + j * 13} l4,4 -4,4 -4,-4Z" fill="${o.e}"/>`;
      }
      return s;
    }
    if (o.kind === "epoxy") {   // a poured, glossy floor: a few flecks and the window's soft sheen
      s += Array.from({ length: Math.round(w * h / 900) }, (_, i) => `<rect x="${(x + (i * 97.3) % w).toFixed(0)}" y="${(y + (i * 53.7) % h).toFixed(0)}" width="${2 + i % 2}" height="1.6" fill="${i % 3 ? o.b : o.e}"/>`).join("");
      return s + `<path d="M${x + w * .08},${y + h} L${x + w * .3},${y} H${x + w * .42} L${x + w * .26},${y + h}Z" fill="${o.e}" opacity=".35"/>`;
    }
    return s;
  }
  // picker tiles for the wall and floor (a little corner of the garage: the wall over the floor)
  function roomTile(api, wo, fo) {
    const id = R.uid("gct");
    return `<defs><clipPath id="${id}"><rect x="6" y="6" width="68" height="68" rx="14"/></clipPath></defs><g clip-path="url(#${id})">` +
      `<g transform="translate(6 6) scale(.7)">${gWall(api, wo, 0, 0, 98, 54)}</g><g transform="translate(6 46) scale(.7)">${gFloor(fo, 0, 0, 98, 42)}</g>` +
      `<rect x="2" y="42" width="76" height="5" fill="#8a5a3a" ${S(2)}/></g><rect x="6" y="6" width="68" height="68" rx="14" fill="none" ${S(2.6)}/>`;
  }

  // ---------- the racer's trophies (read only) ----------
  const MEDALS = ["gold", "silver", "bronze"];
  const METAL = { gold: { lt: "#cfb670", md: "#c29f5a", dk: "#ac8449" }, silver: { lt: "#c5cdd7", md: "#b0b7c3", dk: "#929db0" }, bronze: { lt: "#cc9f7b", md: "#b98a68", dk: "#9b7052" } };
  function cupTrophies() {
    let won = null;
    try { won = JSON.parse(localStorage.getItem("cozy.racer.cups")); } catch (e) { won = null; }
    if (!won || typeof won !== "object" || Array.isArray(won)) return {};
    const best = {};
    for (const racer of Object.values(won)) {
      if (!racer || typeof racer !== "object") continue;
      for (const p of POSTERS) {
        const w = racer[p.id];
        if (!w || typeof w !== "object") continue;
        const m = MEDALS.find((k) => +w[k] > 0);
        if (m && (!best[p.id] || MEDALS.indexOf(m) < MEDALS.indexOf(best[p.id]))) best[p.id] = m;
      }
    }
    return best;
  }

  // ---------- drawing bits ----------
  // ---------- foliage (from room-conservatory.js: no circle blobs; pointed leaf tips, 3-4 greens) ----------
  const LG1 = "#4f7a45", LG2 = "#6e9a52", LG3 = "#97b872", LG4 = "#5d8a50", LGD = "#3f6338";
  const leafP = (l, w) => `M0,0 C${w},${-l * .3} ${w},${-l * .75} 0,${-l} C${-w},${-l * .75} ${-w},${-l * .3} 0,0Z`;
  // leafy(cx, cy, rx, ry, fill, seed, dark): a far tree crown or bush as an uneven outline of pointed leaf tips
  function leafy(cx, cy, rx, ry, fill, seed = 1, dark) {
    const n = Math.max(9, Math.round((rx + ry) / 3)), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, wob = 1 + .12 * Math.sin(i * 2.7 + seed * 1.9) + .06 * Math.cos(i * 5.1 + seed);
      pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob * (Math.sin(a) > .55 ? .86 : 1)]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      d += ` Q${(mx + (cx - mx) * .16).toFixed(1)},${(my + (cy - my) * .16).toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`;
    }
    let s = `<path d="${d}Z" fill="${fill}"/>`;
    if (dark) for (let i = 0; i < Math.round(n / 3); i++) {
      const a = i * 2.39 + seed, r = .55 * Math.sqrt((i + .5) / (n / 3)), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      s += `<path d="M${x.toFixed(1)},${y.toFixed(1)} q${(rx * .12).toFixed(1)},${(-ry * .14).toFixed(1)} ${(rx * .24).toFixed(1)},${(-ry * .05).toFixed(1)}" fill="none" stroke="${dark}" stroke-width="${Math.max(.6, rx / 14).toFixed(1)}" stroke-linecap="round"/>`;
    }
    return s;
  }
  // cluster(cx, cy, r, n, sz, seed, cols): many small pointed leaves round (cx, cy), the back ones darker, each pointing out
  function cluster(cx, cy, r, n, sz, seed = 0, cols = [LG1, LG4, LG2, LG3]) {
    let back = "", front = "";
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, d = r * Math.sqrt((i + .6) / n), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .85;
      const rot = (a * 180 / Math.PI) + 90 + Math.sin(i * 3.1) * 25, l = sz * (.8 + .4 * ((i * 7) % 5) / 5);
      const lf = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"><path d="${leafP(l, l * .3)}" fill="${cols[(i * 3) % 4]}" ${S(1)}/><path d="M0,-1.5 V${(-l + 2.5).toFixed(1)}" stroke="${LGD}" stroke-opacity=".35" stroke-width=".9"/></g>`;
      if (i < n * .45) back += lf; else front += lf;
    }
    return back + front;
  }
  // leafTree(x, y, k): a far tree, its trunk's foot on (x, y): the trunk forks into three branches, and three crowns of
  // leaf-tipped foliage (dark at the back, mid, light on top) sit on the branch ends with the branches showing between
  function leafTree(x, y, k = 1, seed = 1) {
    const f = (n) => (n * k).toFixed(1), X = (n) => (x + n * k).toFixed(1), Y = (n) => (y - n * k).toFixed(1);
    return `<path d="M${X(-1.5)},${y} C${X(-1.1)},${Y(5)} ${X(-.9)},${Y(8)} ${X(-.4)},${Y(11)} H${X(.4)} C${X(.9)},${Y(8)} ${X(1.1)},${Y(5)} ${X(1.5)},${y}Z" fill="#6b4e36"/>` +
      `<path d="M${X(0)},${Y(7)} Q${X(-3)},${Y(9)} ${X(-6)},${Y(13)} M${X(.2)},${Y(8.5)} Q${X(3)},${Y(10)} ${X(6)},${Y(14)} M${X(0)},${Y(10)} V${Y(16)}" fill="none" stroke="#6b4e36" stroke-width="${f(1)}" stroke-linecap="round"/>` +
      leafy(x, y - 17.5 * k, 6.6 * k, 5 * k, LG1, seed + 4) + leafy(x - 5.8 * k, y - 15.5 * k, 6 * k, 4.8 * k, LG1, seed) + leafy(x + 6 * k, y - 16 * k, 5.8 * k, 4.6 * k, LG4, seed + 2) +
      leafy(x + .4 * k, y - 21 * k, 7 * k, 5.2 * k, LG2, seed + 1, LGD) + leafy(x - 2 * k, y - 23.2 * k, 3.6 * k, 2.6 * k, LG3, seed + 3) +
      `<path d="M${X(-3)},${Y(12.6)} Q${X(-4.6)},${Y(14)} ${X(-5.6)},${Y(13)} M${X(3.4)},${Y(13)} Q${X(4.6)},${Y(14.6)} ${X(5.8)},${Y(13.6)}" fill="none" stroke="#6b4e36" stroke-width="${f(.8)}" stroke-linecap="round"/>` +
      `<ellipse cx="${x}" cy="${(y + .4).toFixed(1)}" rx="${f(5)}" ry="${f(1)}" fill="#3f5a34" opacity=".35"/>`;
  }
  const viewTree = (x, y, k = 1) => leafTree(x, y, .95 * k, Math.round(x) % 7);
  const tufts = (pts, col = "#6e9a52") => pts.map(([x, y]) => `<path d="M${x - 2},${y} l1,-3.4 M${x},${y} l0,-4 M${x + 2},${y} l-1,-3.4" stroke="${col}" stroke-width="1.1" stroke-linecap="round"/>`).join("");
  const star = (x, y, r, fill, w = 2) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${fill}" ${S(w)}/>`; };
  const heart = (x, y, k, fill, w = 2) => `<path d="M${x},${y + 6 * k} C${x - 10 * k},${y - 1 * k} ${x - 6 * k},${y - 10 * k} ${x},${y - 4.6 * k} C${x + 6 * k},${y - 10 * k} ${x + 10 * k},${y - 1 * k} ${x},${y + 6 * k}Z" fill="${fill}" ${S(w)}/>`;
  // a cup's emblem (the poster picture, and the little picture on its trophy), centred on x, y, about 2r across
  function emblem(id, x, y, r) {
    if (id === "sunny") {
      let s = "";
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += `<path d="M${(x + r * .7 * Math.cos(a - .2)).toFixed(1)},${(y + r * .7 * Math.sin(a - .2)).toFixed(1)} L${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)} L${(x + r * .7 * Math.cos(a + .2)).toFixed(1)},${(y + r * .7 * Math.sin(a + .2)).toFixed(1)}Z" fill="#c79d57" ${S(1.6)}/>`; }
      return s + `<circle cx="${x}" cy="${y}" r="${r * .6}" fill="#cfb670" ${S(2)}/><circle cx="${x}" cy="${y}" r="${r * .4}" fill="#dcc788"/><path d="M${x - r * .38},${y - r * .1} A${r * .4},${r * .4} 0 0 1 ${x - r * .05},${y - r * .4}" fill="none" stroke="#efe0b4" stroke-width="${(r * .1).toFixed(1)}" stroke-linecap="round"/>`;
    }
    if (id === "jolly") return `<rect x="${x - r * .75}" y="${y - r * .45}" width="${r * 1.5}" height="${r * 1.2}" rx="${r * .15}" fill="#d58194" ${S(2)}/><path d="M${x},${y - r * .45} V${y + r * .75} M${x - r * .75},${y + r * .05} H${x + r * .75}" stroke="#d7c186" stroke-width="${r * .22}"/>` +
      `<path d="M${x},${y - r * .45} C${x - r * .6},${y - r * 1.1} ${x - r * .8},${y - r * .5} ${x},${y - r * .45} C${x + r * .8},${y - r * .5} ${x + r * .6},${y - r * 1.1} ${x},${y - r * .45}Z" fill="#d7c186" ${S(1.6)}/>`;
    // refined (2026-12-27): a cupcake like the house one: a pleated wrapper, two-tone swirled frosting, sprinkles, a cherry
    if (id === "yummy") { const q = (n) => (n * r).toFixed(1);
      return `<path d="M${x - r * .6},${y} L${x - r * .45},${y + r * .8} H${x + r * .45} L${x + r * .6},${y}Z" fill="#83a4c3" ${S(1.8)}/><path d="M${x - r * .3},${y + r * .1} L${x - r * .24},${y + r * .74} M${x},${y + r * .1} V${y + r * .74} M${x + r * .3},${y + r * .1} L${x + r * .24},${y + r * .74}" stroke="#6a8aaa" stroke-width="${q(.09)}" stroke-linecap="round"/>` +
        `<path d="M${x - r * .78},${y} C${x - r * .95},${y - r * .55} ${x - r * .4},${y - r * .75} ${x - r * .2},${y - r * .6} C${x - r * .1},${y - r},${x + r * .5},${y - r} ${x + r * .45},${y - r * .55} C${x + r * .9},${y - r * .55} ${x + r * .95},${y} ${x + r * .78},${y}Z" fill="#e0a3b0" ${S(1.8)}/>` +
        `<path d="M${x - r * .6},${y - r * .2} C${x - r * .3},${y - r * .05} ${x + r * .2},${y - r * .1} ${x + r * .62},${y - r * .22} M${x - r * .3},${y - r * .55} C${x - r * .05},${y - r * .42} ${x + r * .2},${y - r * .45} ${x + r * .38},${y - r * .58}" fill="none" stroke="#c97f90" stroke-width="${q(.09)}" stroke-linecap="round"/>` +
        [[-.45, -.32, "#f5ecd6"], [.1, -.3, "#83a4c3"], [.45, -.38, "#e0bc63"], [-.1, -.62, "#e0bc63"], [.28, -.68, "#f5ecd6"]].map(([a, b2, c]) => `<path d="M${q(a) * 1 + x - r * .05},${y + r * b2} l${q(.1)},${q(-.06)}" stroke="${c}" stroke-width="${q(.1)}" stroke-linecap="round"/>`).join("") +
        `<circle cx="${x + r * .1}" cy="${y - r * .95}" r="${r * .2}" fill="#ba6b67" ${S(1.4)}/><circle cx="${x + r * .04}" cy="${y - r}" r="${r * .06}" fill="#f0c4bc"/>`; }
    // refined: a breaking wave: the curl rolling over with a cream foam crest and a hollow, a band of sea under it
    if (id === "tides") return `<path d="M${x - r},${y + r * .65} V${y + r * .2} C${x - r * .7},${y - r * .55} ${x - r * .05},${y - r * .95} ${x + r * .45},${y - r * .6} C${x + r * .75},${y - r * .38} ${x + r * .7},${y - r * .02} ${x + r * .42},${y - r * .05} C${x + r * .22},${y - r * .08} ${x + r * .2},${y - r * .32} ${x + r * .36},${y - r * .36} C${x + r * .05},${y - r * .42} ${x - r * .15},${y - r * .05} ${x + r * .15},${y + r * .2} C${x + r * .45},${y + r * .32} ${x + r * .75},${y + r * .2} ${x + r},${y + r * .22} V${y + r * .65}Z" fill="#72aab4" ${S(1.8)}/>` +
      `<path d="M${x - r * .78},${y - r * .02} C${x - r * .5},${y - r * .52} ${x},${y - r * .78} ${x + r * .42},${y - r * .5}" fill="none" stroke="#f5ecd6" stroke-width="${(r * .13).toFixed(1)}" stroke-linecap="round"/>` +
      `<path d="M${x - r * .9},${y + r * .45} C${x - r * .55},${y + r * .34} ${x - r * .25},${y + r * .52} ${x + r * .1},${y + r * .42} C${x + r * .45},${y + r * .32} ${x + r * .7},${y + r * .5} ${x + r * .92},${y + r * .42}" fill="none" stroke="#a9d0d4" stroke-width="${(r * .09).toFixed(1)}" stroke-linecap="round"/>`;
    // the Hometown Cup (2026-12-28): a little cottage, its red roof, a lit window and a chimney
    if (id === "home") return `<path d="M${x + r * .3},${y - r * .78} V${y - r * 1.02} H${x + r * .56} V${y - r * .52}" fill="#c9675d" ${S(1.6)}/>` +
      `<rect x="${x - r * .62}" y="${y - r * .2}" width="${r * 1.24}" height="${r * .95}" fill="#f5ecd6" ${S(1.8)}/>` +
      `<path d="M${x - r * .85},${y - r * .12} L${x},${y - r * .9} L${x + r * .85},${y - r * .12}Z" fill="#ba6b67" ${S(1.8)}/>` +
      `<path d="M${x - r * .18},${y + r * .75} V${y + r * .28} H${x + r * .18} V${y + r * .75}" fill="#8a5a3a" ${S(1.4)}/>` +
      `<rect x="${x + r * .28}" y="${y + r * .05}" width="${r * .24}" height="${r * .24}" fill="#e0bc63" ${S(1.2)}/>`;
    // the Daydream Cup (2026-12-28): a puffy cloud with a gold star peeping over it and a little twinkle
    if (id === "daydream") return `<path d="M${x - r * .62},${y - r * .52} l${r * .1},${r * .24} l${r * .26},${r * .02} l${-r * .2},${r * .16} l${r * .07},${r * .25} l${-r * .23},${-r * .14} l${-r * .23},${r * .14} l${r * .07},${-r * .25} l${-r * .2},${-r * .16} l${r * .26},${-r * .02}Z" fill="#e0bc63" ${S(1.3)}/>` +
      `<path d="M${x - r * .7},${y + r * .5} C${x - r * 1.05},${y + r * .5} ${x - r * 1.05},${y - r * .05} ${x - r * .55},${y - r * .02} C${x - r * .5},${y - r * .5} ${x + r * .1},${y - r * .62} ${x + r * .22},${y - r * .18} C${x + r * .55},${y - r * .42} ${x + r * 1.02},${y - r * .1} ${x + r * .78},${y + r * .18} C${x + r * 1.08},${y + r * .26} ${x + r * 1.02},${y + r * .5} ${x + r * .72},${y + r * .5}Z" fill="#f5ecd6" ${S(1.8)}/>` +
      `<path d="M${x - r * .5},${y + r * .32} C${x - r * .1},${y + r * .4} ${x + r * .3},${y + r * .4} ${x + r * .6},${y + r * .32}" fill="none" stroke="#c8d6e6" stroke-width="${(r * .1).toFixed(1)}" stroke-linecap="round"/>` +
      `<path d="M${x + r * .62},${y - r * .78} l${r * .05},${r * .12} l${r * .12},${r * .05} l${-r * .12},${r * .05} l${-r * .05},${r * .12} l${-r * .05},${-r * .12} l${-r * .12},${-r * .05} l${r * .12},${-r * .05}Z" fill="#f5ecd6"/>`;
    // magic nights: a moon with its craters, a star and a twinkle
    return `<path d="M${x + r * .1},${y - r * .8} A${r * .8},${r * .8} 0 1 0 ${x + r * .7},${y + r * .45} A${r * .62},${r * .62} 0 0 1 ${x + r * .1},${y - r * .8}Z" fill="#d7c186" ${S(1.8)}/>` +
      `<circle cx="${x - r * .42}" cy="${y + r * .1}" r="${r * .12}" fill="#c4ab6a"/><circle cx="${x - r * .12}" cy="${y + r * .48}" r="${r * .09}" fill="#c4ab6a"/><circle cx="${x - r * .5}" cy="${y - r * .3}" r="${r * .07}" fill="#c4ab6a"/>` +
      star(x + r * .55, y - r * .45, r * .32, "#e9ddbe", 1.4) + `<path d="M${x + r * .75},${y + r * .1} l${r * .06},${r * .14} l${r * .14},${r * .06} l${-r * .14},${r * .06} l${-r * .06},${r * .14} l${-r * .06},${-r * .14} l${-r * .14},${-r * .06} l${r * .14},${-r * .06}Z" fill="#f5ecd6"/>`;
  }
  // a small trophy standing with its base on y
  function trophy(m, cup, x, y, k = 1) {
    const c = METAL[m], g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    return g(`<rect x="-15" y="-11" width="30" height="11" rx="2" fill="${C.woodDark}" ${S(2)}/><path d="M-4,-11 V-19 H4 V-11Z" fill="${c.md}" ${S(1.8)}/>` +
      `<path d="M-14,-46 H14 C14,-30 8,-20 0,-20 C-8,-20 -14,-30 -14,-46Z" fill="${c.lt}" ${S(2.2)}/><path d="M-14,-42 C-24,-44 -24,-30 -10,-28 M14,-42 C24,-44 24,-30 10,-28" fill="none" ${S(2.2)}/>` +
      `<circle cx="0" cy="-34" r="7" fill="${WHITE}" ${S(1.6)}/>${emblem(cup, 0, -34, 5.4)}<path d="M-10,-44 C-10,-36 -8,-30 -5,-27" fill="none" stroke="${WHITE}" stroke-width="2" stroke-linecap="round" opacity=".8"/>`);
  }
  // the kart's roundel (part of its paint), centred on x, y
  const roundel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${WHITE}" ${S(2)}/>` + star(x, y + .5, r * .72, "#cfb670", 1.6);
  // a wheel: tyre, rim, hub and spokes (the spokes turn when spin is set)
  function wheel(x, y, r, trim, spin, api) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${TYRE}" ${S(2.6)}/><circle cx="${x}" cy="${y}" r="${r * .58}" fill="${trim}" ${S(2)}/>` +
      `<g class="${spin && api && !api.reduced ? "rm-anim " : ""}ga-spin" style="transform-origin:${x}px ${y}px"><path d="M${x - r * .5},${y} H${x + r * .5} M${x},${y - r * .5} V${y + r * .5}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g>` +
      `<circle cx="${x}" cy="${y}" r="${r * .2}" fill="#c9c2b7" ${S(1.8)}/><path d="M${x - r * .78},${y - r * .35} A${r * .85},${r * .85} 0 0 1 ${x - r * .3},${y - r * .8}" fill="none" stroke="${TYRE_LT}" stroke-width="3" stroke-linecap="round"/>`;
  }
  // the kart from the side, facing right, its wheels' bottoms on y; x is the middle
  function kart(p, x, y, k, api, spin, rider = "") {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    return g(
      // the seat back and the steering wheel behind the body
      `<path d="M-30,-56 C-34,-80 -16,-86 -10,-70 L-6,-46Z" fill="${p.trim}" ${S(2.4)}/>` + rider +
      `<path d="M24,-48 L32,-68" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M24,-48 L32,-68" fill="none" stroke="#bbb5af" stroke-width="2.6" stroke-linecap="round"/>` +
      `<g transform="rotate(-24 33 -71)"><ellipse cx="33" cy="-71" rx="6" ry="13" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="33" cy="-71" rx="6" ry="13" fill="none" stroke="${TYRE}" stroke-width="3.6"/></g>` +
      // the body: a low tub with a nose, the bumper and the side pod
      `<path d="M-66,-26 C-68,-46 -54,-54 -36,-50 L44,-50 C60,-50 76,-42 80,-30 L82,-22 C82,-16 78,-14 72,-14 L-60,-14 C-64,-14 -66,-18 -66,-26Z" fill="${p.body}" ${S(2.8)}/>` +
      `<path d="M-60,-40 C-40,-44 20,-44 56,-42" fill="none" stroke="${WHITE}" stroke-width="3.4" stroke-linecap="round" opacity=".45"/>` +
      `<rect x="-70" y="-20" width="14" height="10" rx="4" fill="${p.trim}" ${S(2.2)}/><rect x="74" y="-24" width="14" height="10" rx="4" fill="${p.trim}" ${S(2.2)}/>` +
      // the exhaust at the back
      `<path d="M-64,-34 H-80" fill="none" stroke="${INK}" stroke-width="8.4" stroke-linecap="round"/><path d="M-64,-34 H-80" fill="none" stroke="#bbb5af" stroke-width="4.4" stroke-linecap="round"/>` +
      roundel(8, -31, 13) +
      wheel(-44, -20, 24, p.trim, spin, api) + wheel(54, -16, 18, p.trim, spin, api));
  }
  // the poster for a cup: a printed paper poster pinned to the wall with two brass thumbtacks (Jaime 2026-12-27: "simply
  // pinned up" instead of the coloured tape), a soft shadow behind it and its bottom corner curling off the wall
  function poster(p, x, y, w, h) {
    const fit = p.name.length > 9 || w < 60;   // a long title, or the small picker tile: held inside the border
    const tack = (tx, ty) => `<ellipse cx="${tx + 1.4}" cy="${ty + 2.4}" rx="4.2" ry="2.6" fill="#3a2a1a" opacity=".22"/><circle cx="${tx}" cy="${ty}" r="4.4" fill="#d9574a" ${S(1.4)}/><circle cx="${tx}" cy="${ty}" r="1.8" fill="#b84a3e"/><path d="M${tx - 2.4},${ty - 1.6} a2.8,2.8 0 0 1 2.2,-1.8" fill="none" stroke="#f0b0a0" stroke-width="1.1" stroke-linecap="round"/>`;
    return `<path d="M${x + 4},${y + 5} H${x + w + 4} V${y + h + 2} L${x + w - 12},${y + h + 5} H${x + 4}Z" fill="#3a2a1a" opacity=".16"/>` +
      `<path d="M${x},${y} H${x + w} V${y + h - 14} L${x + w - 14},${y + h} H${x}Z" fill="${p.bg}" ${S(2)}/>` +
      `<path d="M${x + w},${y + h - 14} L${x + w - 14},${y + h} C${x + w - 12},${y + h - 7} ${x + w - 9},${y + h - 11} ${x + w},${y + h - 14}Z" fill="#efe4cc" ${S(1.5)}/>` +
      `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="2" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".35"/>` +
      // refined (2026-12-27): rolling hills along the foot, the road winding over them (below the emblem, never across
      // it), and the emblem on a cream sun disc with a fine ring
      `<path d="M${x + 5},${y + h * .62} C${x + w * .3},${y + h * .54} ${x + w * .55},${y + h * .64} ${x + w - 5},${y + h * .56} V${y + h - 15} L${x + w - 15},${y + h - 5} H${x + 5}Z" fill="#3a2a1a" opacity=".1"/>` +
      [[11, 6.6], [7, 4.2]].map(([k, k2], i) => `<path d="M${x + 7},${y + h * .7} C${x + w * .3},${y + h * .62} ${x + w * .65},${y + h * .76} ${x + w - 7},${y + h * .64}" fill="none" stroke="${i ? "#887f85" : INK}" stroke-width="${(w * (i ? .072 : .118)).toFixed(1)}" stroke-linecap="round"/>`).join("") +
      `<path d="M${x + 7},${y + h * .7} C${x + w * .3},${y + h * .62} ${x + w * .65},${y + h * .76} ${x + w - 7},${y + h * .64}" fill="none" stroke="${WHITE}" stroke-width="${(w * .016).toFixed(1)}" stroke-dasharray="${(w * .05).toFixed(1)} ${(w * .05).toFixed(1)}"/>` +
      `<circle cx="${x + w / 2}" cy="${y + h * .32}" r="${(w * .29).toFixed(1)}" fill="#f5ecd6" opacity=".7"/><circle cx="${x + w / 2}" cy="${y + h * .32}" r="${(w * .29).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1" opacity=".3"/>` +
      emblem(p.id, x + w / 2, y + h * .32, w * .21) +
      // (picky run1: MAGIC NIGHTS ran over the border and into the curled corner) a long title is set a little smaller and
      // held to the width inside the border, whatever font the phone has
      `<text x="${x + w / 2}" y="${y + h - 10}" text-anchor="middle" font-family="Fredoka, system-ui, sans-serif" font-weight="700" font-size="${(w * (fit ? .112 : .13)).toFixed(1)}"${fit ? ` textLength="${w - 20}" lengthAdjust="spacingAndGlyphs"` : ""} fill="${INK}">${p.name.toUpperCase()}</text>` +
      tack(x + 9, y + 8) + tack(x + w - 9, y + 8);
  }
  // an empty trophy spot: a soft dashed cup shape (so the shelf reads as the place for the race cups)
  const cupSpot = (x, y) => `<path d="M${x - 9},${y - 26} H${x + 9} C${x + 9},${y - 16} ${x + 5},${y - 11} ${x + 2},${y - 10} V${y - 6} H${x + 7} V${y - 1} H${x - 7} V${y - 6} H${x - 2} V${y - 10} C${x - 5},${y - 11} ${x - 9},${y - 16} ${x - 9},${y - 26}Z" fill="${C.cream}" fill-opacity=".5" stroke="${INK}" stroke-opacity=".3" stroke-width="2" stroke-dasharray="4 4" stroke-linejoin="round"/>`;
  // a music note (an eighth note), its head at x, y
  const note = (x, y, f) => `<path d="M${x + 4},${y} V${y - 16} Q${x + 10},${y - 13} ${x + 11},${y - 7}" fill="none" ${S(2.2)}/><ellipse cx="${x}" cy="${y}" rx="5" ry="4" fill="${f}" ${S(2)} transform="rotate(-20 ${x} ${y})"/>`;
  // the radio, its feet on y, its middle at x
  function radio(r, x, y, k = 1) {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    const dial = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="4.4" fill="#d7cfc4" ${S(1.8)}/><path d="M${cx},${cy - 4} V${cy - 1}" ${S(1.6)}/>`;
    const grille = (cx, cy, rr) => `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="#887f85" ${S(2)}/><circle cx="${cx}" cy="${cy}" r="${rr * .6}" fill="none" stroke="#6f656d" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="${rr * .22}" fill="#6f656d"/>`;
    if (r.kind === "boombox") return g(`<path d="M-20,-36 V-44 H20 V-36" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-20,-36 V-44 H20 V-36" fill="none" stroke="#b7c1ce" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<rect x="-30" y="-37" width="60" height="35" rx="7" fill="${r.a}" ${S(2.4)}/>` + grille(-16, -19, 10) + grille(16, -19, 10) +
      `<rect x="-6" y="-32" width="12" height="8" rx="2" fill="#e1d8a6" ${S(1.6)}/><rect x="-5" y="-20" width="10" height="5" rx="2" fill="${r.b}" ${S(1.4)}/><rect x="-24" y="-3" width="8" height="4" rx="1.5" fill="${INK}"/><rect x="16" y="-3" width="8" height="4" rx="1.5" fill="${INK}"/>`);
    // refined (2026-12-27): the walnut cathedral radio with a cream inlay round its arch so it stands off the walnut
    // bench, grain in the wood, a cloth grille behind carved fretwork, a dial window and a sheen on the lit side
    if (r.kind === "arch") return g(`<path d="M-24,0 V-24 C-24,-46 24,-46 24,-24 V0Z" fill="${r.a}" ${S(2.4)}/><path d="M-20.5,-2 V-24 C-20.5,-42 20.5,-42 20.5,-24 V-2" fill="none" stroke="#e4d1ad" stroke-width="2"/>` +
      `<path d="M-14,-24 C-14,-28 -12,-32 -9,-34 M10,-28 C12,-24 13,-20 13,-14" fill="none" stroke="#8a6a50" stroke-width="1.1" stroke-linecap="round"/><path d="M14,-36 C20,-32 22,-28 22,-24 V-2 H16 C17,-14 17,-28 14,-36Z" fill="#3a2a1a" opacity=".14"/>` +
      `<path d="M-14,-13 V-24 C-14,-36 14,-36 14,-24 V-13Z" fill="#d9c9a6" ${S(1.8)}/><path d="M-10,-14 V-27 M-5,-14 V-31 M0,-14 V-32.4 M5,-14 V-31 M10,-14 V-27" stroke="#c4b08a" stroke-width="1.1"/>` +
      `<path d="M-7,-13 V-28 C-7,-31 -4,-33 0,-33 C4,-33 7,-31 7,-28 V-13" fill="none" stroke="${C.woodDark}" stroke-width="2.6" stroke-linecap="round"/><path d="M0,-13 V-33" stroke="${C.woodDark}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<rect x="-7" y="-11" width="14" height="5" rx="1.6" fill="#e1d8a6" ${S(1.2)}/><path d="M1,-10.4 V-6.6" stroke="#c8453c" stroke-width="1"/>` + dial(-15, -6) + dial(15, -6) +
      `<path d="M-19,-26 C-19,-34 -14,-38 -8,-40" fill="none" stroke="#c8a888" stroke-width="2" stroke-linecap="round"/><rect x="-26" y="-2" width="52" height="5" rx="2" fill="#e4d1ad" ${S(1.8)}/>`);
    if (r.kind === "transistor") return g(`<path d="M14,-34 L32,-48" ${S(2.4)}/><circle cx="33" cy="-49" r="2.6" fill="#b7c1ce" ${S(1.6)}/>` +
      `<rect x="-22" y="-36" width="44" height="34" rx="9" fill="${r.a}" ${S(2.4)}/>` + grille(-7, -19, 11) +
      `<rect x="7" y="-30" width="10" height="20" rx="3" fill="${r.b}" ${S(1.8)}/><path d="M9,-25 H15 M9,-20 H15 M9,-15 H15" stroke="${INK}" stroke-width="1.6" opacity=".55"/><rect x="-16" y="-4" width="6" height="4" rx="1.5" fill="${INK}"/><rect x="10" y="-4" width="6" height="4" rx="1.5" fill="${INK}"/>`);
    // refined (2026-12-27): the Sunny Retro, its own radio: a mustard tabletop set with a teal top band and a chrome
    // carry bar, a sunburst speaker grille (rays fanning from a teal hub), a dial window with its scale and needle, two
    // teal knobs, a chrome strip at the foot, a sheen and the shade side
    if (r.kind === "sunny") { let rays = ""; for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; rays += `<path d="M${(-12 + 4 * Math.cos(an)).toFixed(1)},${(-18 + 4 * Math.sin(an)).toFixed(1)} L${(-12 + 10.6 * Math.cos(an)).toFixed(1)},${(-18 + 10.6 * Math.sin(an)).toFixed(1)}" stroke="#b89a48" stroke-width="2" stroke-linecap="round"/>`; }
      return g(`<g transform="scale(.87)"><path d="M-18,-40 V-47 H18 V-40" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-18,-40 V-47 H18 V-40" fill="none" stroke="#b7c1ce" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<rect x="-30" y="-41" width="60" height="40" rx="9" fill="${r.a}" ${S(2.4)}/><path d="M-29,-31 V-33 C-29,-37 -26,-40 -21,-40 H21 C26,-40 29,-37 29,-33 V-31Z" fill="${r.b}" ${S(1.4)}/>` +
        `<path d="M19,-30 H29 V-9 C29,-5 26,-2 22,-2 H19Z" fill="#3a2a1a" opacity=".12"/><path d="M-26,-27 V-12" stroke="#ead79a" stroke-width="2" stroke-linecap="round"/>` +
        `<circle cx="-12" cy="-18" r="12" fill="#efe0b4" ${S(1.8)}/>${rays}<circle cx="-12" cy="-18" r="3.6" fill="${r.b}" ${S(1.2)}/>` +
        `<rect x="4" y="-28" width="21" height="10" rx="2.6" fill="#e1d8a6" ${S(1.5)}/><path d="M7,-21 V-23 M10,-21 V-24 M13,-21 V-23 M16,-21 V-24 M19,-21 V-23 M22,-21 V-24" stroke="${INK}" stroke-width=".9" opacity=".6"/><path d="M15,-27 V-19.5" stroke="#c8453c" stroke-width="1.4"/>` +
        [8.5, 20.5].map((kx) => `<circle cx="${kx}" cy="-11" r="4.2" fill="${r.b}" ${S(1.5)}/><circle cx="${kx - 1.2}" cy="-12.2" r="1.1" fill="#a9d0cc"/>`).join("") +
        `<path d="M-29,-6 H29" stroke="#b7c1ce" stroke-width="2.4"/><rect x="-22" y="-2" width="8" height="4" rx="1.5" fill="${INK}"/><rect x="14" y="-2" width="8" height="4" rx="1.5" fill="${INK}"/></g>`); }
    // retro: a rounded box with a big speaker and a dial window, a handle on top
    return g(`<path d="M-14,-38 C-14,-50 14,-50 14,-38" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M-14,-38 C-14,-50 14,-50 14,-38" fill="none" stroke="${r.b}" stroke-width="3" stroke-linecap="round"/>` +
      `<rect x="-26" y="-38" width="52" height="36" rx="12" fill="${r.a}" ${S(2.4)}/>` + grille(-10, -20, 11) +
      `<rect x="5" y="-31" width="15" height="9" rx="3" fill="#e1d8a6" ${S(1.6)}/><path d="M12.5,-30 V-23" stroke="${r.b}" stroke-width="1.8"/>` + dial(12.5, -12) +
      `<rect x="-20" y="-3" width="7" height="4" rx="1.5" fill="${INK}"/><rect x="13" y="-3" width="7" height="4" rx="1.5" fill="${INK}"/>`);
  }
  // the corner piece, its bottom on y, its middle at x; paint gives the kart's colours for the pump
  function corner(id, x, y, p, api) {
    const g = (s) => `<g transform="translate(${x} ${y})">${s}</g>`;
    // refined (2026-12-27): a slatted wooden crate (corner posts with nails, gaps between the slats, grain, an outlined
    // cross brace, the shade side), a red oil can with a chrome cap, a long spout and a thumb
    // pump, a cream label, a sheen and a shade side, and a blue rag with a frayed hem folded over the crate's edge
    if (id === "crate") { const sl = (y0, h) => `<rect x="-33" y="${y0}" width="66" height="${h}" fill="${C.woodLight}" ${S(1.6)}/><path d="M-30,${y0 + h * .4} C-16,${y0 + h * .3} -4,${y0 + h * .55} 10,${y0 + h * .4} C18,${y0 + h * .32} 24,${y0 + h * .5} 30,${y0 + h * .45}" fill="none" stroke="${C.wood}" stroke-width="1.2" stroke-linecap="round"/>`;
      return g(`<rect x="-42" y="-50" width="84" height="50" rx="3" fill="${C.woodDark}" ${S(2.2)}/>` + sl(-48, 14) + sl(-32, 14) + sl(-16, 14) +
        `<path d="M-30,-42 L30,-8" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M-30,-42 L30,-8" stroke="${C.wood}" stroke-width="6" stroke-linecap="round"/><path d="M-28,-44 L28,-12" stroke="#e4c08e" stroke-width="1.2" stroke-linecap="round"/>` +
        [-42, 33].map((px) => `<rect x="${px}" y="-50" width="9" height="50" rx="2" fill="${C.wood}" ${S(1.6)}/><circle cx="${px + 4.5}" cy="-44" r="1.2" fill="${INK}"/><circle cx="${px + 4.5}" cy="-6" r="1.2" fill="${INK}"/>`).join("") +
        `<path d="M33.6,-49 H41 V-1 H33.6Z M22,-47 H33 V-2 H22Z" fill="#3a2a1a" opacity=".12"/>` +
        `<path d="M-38,-50 V-74 C-38,-79 -10,-79 -10,-74 V-50Z" fill="#bc696f" ${S(2.2)}/><path d="M-36,-70 H-12 V-58 H-36Z" fill="#e4d1ad" ${S(1.3)}/><path d="M-24,-67 C-26,-64 -27,-62 -27,-61 C-27,-59 -21,-59 -21,-61 C-21,-62 -22,-64 -24,-67Z" fill="#bc696f"/>` +
        `<path d="M-34,-56 V-73" stroke="#d99a9c" stroke-width="2" stroke-linecap="round"/><path d="M-17,-76.4 C-13,-76 -11,-75 -11,-74 V-51 H-17Z" fill="#3a2a1a" opacity=".14"/>` +
        `<path d="M-37,-75 L-30,-84 H-18 L-11,-75Z" fill="#b7c1ce" ${S(1.8)}/><path d="M-27,-84 V-88 H-21 V-84" fill="#8791a0" ${S(1.4)}/>` +
        `<path d="M-15,-80 L6,-100" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/><path d="M-15,-80 L6,-100" stroke="#b7c1ce" stroke-width="1.8" stroke-linecap="round"/>` +
        `<path d="M-36,-66 C-44,-66 -46,-56 -38,-54" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M-36,-66 C-44,-66 -46,-56 -38,-54" fill="none" stroke="#8791a0" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="M8,-52 H34 V-30 C31,-26 29,-31 26,-27 C23,-23 20,-30 17,-26 C14,-22 11,-29 8,-26Z" fill="#98b9d3" ${S(1.8)}/><path d="M12,-46 V-30 M28,-46 V-31" stroke="#7d9fbd" stroke-width="2"/><path d="M7,-53 H35 V-46 C26,-44 16,-44 7,-46Z" fill="#8bafcb" ${S(1.6)}/>` +
        `<path d="M10,-28 l-1,3 M15,-27 l0,3.4 M22,-28 l1,3 M30,-29 l1,3" stroke="#98b9d3" stroke-width="1.2" stroke-linecap="round"/>`); }
    if (id === "pump") return g(`<rect x="-30" y="-8" width="60" height="8" rx="3" fill="#8791a0" ${S(2.2)}/><rect x="-24" y="-104" width="48" height="98" rx="8" fill="${p.body}" ${S(2.6)}/>` +
      `<circle cx="0" cy="-118" r="18" fill="${WHITE}" ${S(2.6)}/><circle cx="0" cy="-118" r="11" fill="${p.trim}" ${S(1.8)}/>` + star(0, -118, 7, WHITE, 1.4) +
      `<rect x="-16" y="-90" width="32" height="24" rx="4" fill="#e1d8a6" ${S(2)}/><path d="M0,-86 V-78 L6,-74" fill="none" ${S(2)}/>` +
      `<rect x="-14" y="-56" width="28" height="8" rx="3" fill="${WHITE}" ${S(1.8)}/>` +
      `<path d="M24,-70 C40,-70 40,-30 36,-14" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M24,-70 C40,-70 40,-30 36,-14" fill="none" stroke="#554c54" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M30,-62 L38,-74 L44,-70 L38,-58Z" fill="#b7c1ce" ${S(2)}/>`);
    // refined (2026-12-27): a steel wheel rack: a base plate on two feet, two uprights with bolts and a top bar, two
    // cradle bars the wheels sit in, and the wheels with tread blocks round their tyres
    if (id === "rack") { const ST = "#8791a0", SL = "#a9b2bf", bar = (d, w = 4) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3.4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${ST}" stroke-width="${w}" stroke-linecap="round"/>`;
      const tread = (cy) => Array.from({ length: 16 }, (_, i) => { const an = i * Math.PI / 8; return `<path d="M${(21 * Math.cos(an)).toFixed(1)},${(cy + 21 * Math.sin(an)).toFixed(1)} L${(17.6 * Math.cos(an)).toFixed(1)},${(cy + 17.6 * Math.sin(an)).toFixed(1)}" stroke="#463f46" stroke-width="2.2" stroke-linecap="round"/>`; }).join("");
      return g(`<rect x="-42" y="-8" width="84" height="7" rx="2.4" fill="${ST}" ${S(1.8)}/><rect x="-38" y="-2" width="10" height="3" fill="#5f6874"/><rect x="28" y="-2" width="10" height="3" fill="#5f6874"/>` +
        bar("M-34,-8 V-94 M34,-8 V-94 M-34,-94 H34") + `<path d="M-35.4,-90 V-12 M32.6,-90 V-12" stroke="${SL}" stroke-width="1.2" stroke-linecap="round"/>` +
        wheel(0, -70, 22, p.trim, false, api) + tread(-70) + wheel(0, -24, 22, p.trim, false, api) + tread(-24) +
        bar("M-34,-48 H-14 M14,-48 H34 M-34,-4 H-16 M16,-4 H34", 3.4) +
        [-94, -48, -8].map((by) => `<circle cx="-34" cy="${by}" r="2.2" fill="${SL}" ${S(1)}/><circle cx="34" cy="${by}" r="2.2" fill="${SL}" ${S(1)}/>`).join("")); }
    // the oak cabinet: two doors, a drawer, a little potted plant and the kart manual on top
    return g(`<rect x="-46" y="-6" width="92" height="6" rx="1.5" fill="#8a5a3a" ${S(1.8)}/><rect x="-42" y="-2" width="8" height="4" fill="#74482d"/><rect x="34" y="-2" width="8" height="4" fill="#74482d"/>` +
      `<rect x="-44" y="-88" width="88" height="82" rx="4" fill="${C.wood}" ${S(2.2)}/><rect x="-46" y="-92" width="92" height="7" rx="2" fill="#d8a874" ${S(1.8)}/>` +
      `<rect x="-38" y="-80" width="76" height="18" rx="2.5" fill="${C.woodLight}" ${S(1.8)}/><rect x="-10" y="-76" width="20" height="9" rx="1.5" fill="#efe4cc" ${S(1.2)}/><path d="M-6,-72.5 H6" stroke="#a89a84" stroke-width="1.2"/><path d="M-6,-64.5 H6" stroke="#c9a050" stroke-width="2.6" stroke-linecap="round"/>` +
      [-38, 2].map((dx) => `<rect x="${dx}" y="-56" width="36" height="46" rx="2.5" fill="${C.woodLight}" ${S(1.8)}/><rect x="${dx + 6}" y="-50" width="24" height="34" rx="2" fill="none" stroke="#a8743f" stroke-width="1.6"/><path d="M${dx + 10},-44 C${dx + 14},-38 ${dx + 12},-28 ${dx + 16},-22" fill="none" stroke="#c48e58" stroke-width="1.2"/>`).join("") +
      `<circle cx="-7" cy="-33" r="2.6" fill="#c9a050" ${S(1.3)}/><circle cx="7" cy="-33" r="2.6" fill="#c9a050" ${S(1.3)}/>` +
      R.refined.fern({ x: -20, y: -92, k: .72 }) +
      `<path d="M4,-92 L8,-104 H38 L36,-92Z" fill="#efe4cc" ${S(1.6)}/><path d="M7,-95 H36 M8,-98.5 H36.6 M9,-102 H37.4" stroke="#dccfae" stroke-width="1"/>` +
      `<path d="M2,-92 H37 L36,-89 H3Z" fill="${p.body}" ${S(1.4)}/><path d="M7,-104 L10,-108 H41 L38,-104Z" fill="${p.body}" ${S(1.6)}/><path d="M18,-106 H32" stroke="#f5ecd6" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M30,-104 V-96 l2,-2 2,2 V-104" fill="#c9a050" ${S(1)}/>`);
  }
  // the racing helmet, resting on the tyres, facing right (in the kart's paint, a stripe in its trim): a rounded shell with
  // a flat shade side and a light patch, the visor window with its tinted visor and pivot, the chin bar with vents, the
  // padded rim, and the chin strap with its D-ring hanging over the tyre. Its bottom sits on y; k scales it.
  const helmet = (p, x, y, k = 1.15) => `<g transform="translate(${x} ${y}) scale(${k})">` +
    `<ellipse cx="0" cy="1" rx="30" ry="4" fill="#2a2228" opacity=".35"/>` +
    `<path d="M-27,-2 C-31,-24 -18,-44 2,-44 C20,-44 30,-31 30,-16 V-5 C30,-2 28,0 25,0 H-24 C-26,0 -27,-1 -27,-2Z" fill="${p.body}" ${S(2)}/>` +
    `<path d="M-27,-2 C-30,-16 -26,-28 -17,-35 C-21,-22 -19,-10 -12,0 H-24 C-26,0 -27,-1 -27,-2Z" fill="#3a2a1a" opacity=".16"/>` +
    `<path d="M-20,-30 C-14,-38 -4,-41 6,-41 C-2,-37 -11,-33 -17,-27Z" fill="#fffaf0" opacity=".3"/>` +
    `<path d="M-23,-21 C-17,-33 -4,-40 9,-40 C16,-40 22,-37 25,-33 L22,-29 C19,-33 14,-35 8,-35 C-3,-35 -13,-29 -18,-19Z" fill="${p.trim}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M5,-27 C14,-30 25,-27 29,-18 V-10 H8 C5,-10 3,-12 3,-15 V-22 C3,-25 4,-26 5,-27Z" fill="#4a4a48" ${S(1.6)}/>` +
    `<path d="M8,-24 C15,-26 23,-23 26,-17 V-13 H9 C8,-13 7,-14 7,-15 V-22 C7,-23 7.5,-23.6 8,-24Z" fill="#7d97b5"/>` +
    `<path d="M11,-21 q6,-2 11,0" fill="none" stroke="#e8f2ee" stroke-width="1.8" stroke-linecap="round"/>` +
    `<circle cx="0" cy="-18" r="2.6" fill="#c9a050" ${S(1.2)}/>` +
    `<path d="M8,-10 H29 V-5 C29,-2 27,-1 25,-1 H8Z" fill="${p.body}" ${S(1.4)}/><rect x="14" y="-8" width="4" height="4" rx="1" fill="#4a4a48"/><rect x="20" y="-8" width="4" height="4" rx="1" fill="#4a4a48"/>` +
    `<path d="M-25,-3.4 H7" stroke="#4a4a48" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M-6,-1 C-8,6 -1,9 3,5" fill="none" stroke="#4a4a48" stroke-width="2" stroke-linecap="round"/><path d="M1.6,3.2 l3,1 -1,3 -3,-1Z" fill="#c9a050" stroke="${INK}" stroke-width="1"/>` +
    `</g>`;

  // the little garage for the top bar
  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M4,18 L30,5 L56,18 V43 H4Z" fill="#caae88" ${S(2.4)}/>` +
    `<rect x="12" y="20" width="36" height="23" rx="2" fill="#b0b9c5" ${S(2.2)}/><path d="M12,26 H48 M12,32 H48 M12,38 H48" stroke="${INK}" stroke-width="1.6" opacity=".6"/>` +
    `<path d="M26,9 h8 v6 h-8z" fill="#e9ddbe" ${S(1.4)}/><path d="M26,9 h4 v3 h-4z M30,12 h4 v3 h-4z" fill="${INK}"/></svg>`;


  // ---------- refined bits: ivy, a potted fern, shadows and light ----------
  function ivy(x, y, len, k = 1) {
    let s = `<path d="M${x},${y} C${x + 6 * k},${y + len * .3} ${x - 6 * k},${y + len * .65} ${x + 2 * k},${y + len}" fill="none" stroke="#5d8a50" stroke-width="1.6"/>`;
    for (let i = 1; i <= 6; i++) { const t = i / 6.4, yy = (y + len * t).toFixed(1), xx = (x + Math.sin(t * 7) * 5 * k).toFixed(1), side = i % 2 ? 1 : -1, f = ["#4f7a45", "#6e9a52", "#97b872"][i % 3];
      s += `<path d="M${xx},${yy} q${7 * side * k},${-3 * k} ${9 * side * k},${3 * k} q${-4 * side * k},${4 * k} ${-9 * side * k},${-3 * k}Z" fill="${f}" stroke="${INK}" stroke-width="1.2"/>`; }
    return s;
  }
  const fern = (x, y, k = 1) => `<ellipse cx="${x}" cy="${y + 1}" rx="${18 * k}" ry="${4 * k}" fill="#5a3e2a" opacity=".16"/>` +
    [[-1, -.2], [-.6, -.7], [0, -1], [.6, -.7], [1, -.2]].map(([a, b], i) => `<path d="M${x},${y - 18 * k} Q${x + a * 14 * k},${y - 18 * k + b * 26 * k} ${x + a * 26 * k},${y - 18 * k + b * 18 * k + 8 * k} Q${x + a * 12 * k},${y - 18 * k + b * 12 * k} ${x},${y - 18 * k}Z" fill="${["#5d8a50", "#6e9a52", "#4f7a45"][i % 3]}" stroke="${INK}" stroke-width="1.3"/>`).join("") +
    `<path d="M${x - 11 * k},${y - 18 * k} H${x + 11 * k} L${x + 8 * k},${y} H${x - 8 * k}Z" fill="#b87048" ${S(1.8)}/><rect x="${x - 12.5 * k}" y="${y - 21 * k}" width="${25 * k}" height="${5 * k}" rx="1.5" fill="#c98a5e" ${S(1.6)}/>`;
  // the light and shade over the whole room, drawn after the wall and floor and before the furniture
  function workshopLight() {
    return `<rect width="${W}" height="24" fill="#3a2a1a" opacity=".12"/><path d="M${W - 110},0 H${W} V${H} H${W - 60}Z" fill="#3a2a1a" opacity=".12"/>` +
      `<rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#3a2a1a" opacity=".05"/>` +
      // afternoon sun through the half-open door: a shaft down to a bright patch on the floor
      `<path d="M20,114 L132,114 L292,${FLOOR + 120} L120,${FLOOR + 120}Z" fill="#fff3d6" opacity=".22"/>` +
``;
  }
  // lived-in bits that sit in front of the wall: a broom, a hook with a canvas apron and cap, a calendar, plants
  function workshopBits() {
    let s = "";
    // a broom leaning between the door and the poster
    s += `<g transform="translate(-118 0)"><ellipse cx="146" cy="${FLOOR - 3}" rx="22" ry="3.4" fill="#5a3e2a" opacity=".22"/><path d="M150,262 L146,${FLOOR - 26}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M150,262 L146,${FLOOR - 26}" stroke="#c48e58" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M136,${FLOOR - 30} H158 L164,${FLOOR - 4} H128Z" fill="#d4a843" ${S(1.8)}/><path d="M138,${FLOOR - 22} L134,${FLOOR - 4} M146,${FLOOR - 22} L145,${FLOOR - 4} M154,${FLOOR - 22} L157,${FLOOR - 4}" stroke="#a8823a" stroke-width="1.4"/>` +
      `<rect x="135" y="${FLOOR - 33}" width="24" height="6" rx="2" fill="#b85a4a" ${S(1.5)}/></g>`;
    // a green garden hose coiled on a hook between the door and the poster
    // (picky run1: its hanging end ran down onto the buddy's head) hung a little higher, its end looped back up beside
    // the coil with the brass nozzle pointing up, so nothing reaches down to the kart
    const hose = "M149,232 C148.5,243 142,245 141.4,236 C141,231 141.4,227 142,223";
    s += `<path d="M153,184 V194" stroke="#4a4a48" stroke-width="2.4" stroke-linecap="round"/>` +
      [0, 1, 2].map((i) => `<ellipse cx="153" cy="${214 + i * 3}" rx="${11 - i}" ry="${18 - i}" fill="none" stroke="${INK}" stroke-width="5.4"/><ellipse cx="153" cy="${214 + i * 3}" rx="${11 - i}" ry="${18 - i}" fill="none" stroke="#5d8a50" stroke-width="3.2"/>`).join("") +
      `<path d="${hose}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="${hose}" fill="none" stroke="#5d8a50" stroke-width="3.2" stroke-linecap="round"/><rect x="138.5" y="215" width="7" height="9" rx="1.5" fill="#c9a050" ${S(1.3)}/>`;
    // a round wall clock above the poster
    s += `<circle cx="212" cy="34" r="17" fill="#8a5a3a" ${S(1.8)}/><circle cx="212" cy="34" r="12.5" fill="#f5ecd6" ${S(1.4)}/><path d="M212,34 V25 M212,34 L218,37" stroke="#4a4a48" stroke-width="1.8" stroke-linecap="round"/>`;
    // a hanging basket of ivy in the dim right corner
    s += `<path d="M372,0 V30 M360,42 L372,28 L384,42" stroke="#4a4a48" stroke-width="1.3" fill="none"/>` + ivy(364, 46, 30) + ivy(380, 46, 36, -.9) +
      `<path d="M358,42 H386 Q384,54 372,55 Q360,54 358,42Z" fill="#b87048" ${S(1.6)}/>` + cluster(372, 38, 12, 18, 7, 3);
    // a calendar pinned beside the poster, under the shelf's end
    s += `<g transform="rotate(2 280 210)"><path d="M276,180 V186" stroke="#4a4a48" stroke-width="1.3"/><rect x="264" y="188" width="24" height="34" rx="1.5" fill="#efe4cc" ${S(1.5)}/><rect x="264" y="188" width="24" height="9" fill="#d9574a" ${S(1.3)}/>` +
      `<circle cx="270" cy="188" r="1.8" fill="none" stroke="#4a4a48" stroke-width="1.2"/><circle cx="282" cy="188" r="1.8" fill="none" stroke="#4a4a48" stroke-width="1.2"/>` +
      [0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${266.4 + c * 4}" y="${200 + r * 5}" width="2.6" height="2.6" fill="#a89a84"/>`).join("")).join("") +
      `<circle cx="279.7" cy="206.3" r="3" fill="none" stroke="#d9574a" stroke-width="1.2"/></g>`;
    // a little fern on the bench (the trophy shelf stays clear)

    s += fern(376, 290, .62);
    // a pair of worn cowboy boots stood under the bench
    const boot = (x) => `<path d="M${x + 2},${FLOOR - 40} q-1.4,-4 1,-5 q2,1 1.6,5Z M${x + 12},${FLOOR - 40} q-.4,-4 2,-5 q2,1 1,5Z" fill="#74482d" ${S(1.1)}/>` +
      `<path d="M${x},${FLOOR - 40} Q${x + 7.5},${FLOOR - 37} ${x + 15},${FLOOR - 40} L${x + 16},${FLOOR - 15} C${x + 22},${FLOOR - 14} ${x + 28},${FLOOR - 11} ${x + 31},${FLOOR - 5} Q${x + 32},${FLOOR - 2} ${x + 28},${FLOOR - 2} H${x + 6} L${x + 5},${FLOOR - 6} H${x} Z" fill="#8a5a3a" ${S(1.6)}/>` +
      `<path d="M${x},${FLOOR - 6} H${x + 6} V${FLOOR - 1} H${x}Z" fill="#5a3e2a" ${S(1.2)}/>` +
      `<path d="M${x + 3},${FLOOR - 35} C${x + 5},${FLOOR - 30} ${x + 10},${FLOOR - 30} ${x + 12},${FLOOR - 35} M${x + 4},${FLOOR - 24} C${x + 2},${FLOOR - 28} ${x + 6},${FLOOR - 30} ${x + 7.5},${FLOOR - 27} C${x + 9},${FLOOR - 30} ${x + 13},${FLOOR - 28} ${x + 11},${FLOOR - 24}" fill="none" stroke="#c9a050" stroke-width="1.2" stroke-linecap="round"/>` +
      `<path d="M${x + 20},${FLOOR - 13} C${x + 22},${FLOOR - 8} ${x + 22},${FLOOR - 5} ${x + 21},${FLOOR - 2}" fill="none" stroke="#74482d" stroke-width="1.2"/><path d="M${x + 6},${FLOOR - 2} H${x + 30}" stroke="#5a3e2a" stroke-width="2.4"/>`;
    s += `<ellipse cx="338" cy="${FLOOR}" rx="32" ry="4" fill="#5a3e2a" opacity=".2"/>` + boot(305) + boot(337);
    // a mug on the bench by the radio, steam none (it has gone cold: the radio's too good)
    s += `<path d="M308,281 c6,0 6,8 0,8" fill="none" ${S(2.6)}/><path d="M308,281 c6,0 6,8 0,8" fill="none" stroke="#4f6688" stroke-width="1.2"/><path d="M296,278 H308 V288 C308,291 296,291 296,288Z" fill="#4f6688" ${S(1.5)}/>` +
      `<ellipse cx="302" cy="278" rx="6" ry="1.6" fill="#3e5272" ${S(1.2)}/><path d="M296,284 H308" stroke="#efe4cc" stroke-width="1.6"/>`;
    return s;
  }

  // ---------- the scene ----------
  function draw(api) {
    const bu = api.pick("buddy"), pt = api.pick("paint"), po = api.pick("poster"), ra = api.pick("radio"), co = api.pick("corner"), wl = api.pick("wall"), fo = api.pick("floor");
    const anim = api.reduced ? "" : "rm-anim ";
    let s = `<defs><style>.rm-anim.ga-spin{animation:ga-spin 3.2s linear infinite}.rm-anim.ga-lamp{animation:ga-lamp 4.6s ease-in-out infinite}` +
      `.rm-anim.ga-flut{animation:ga-flut 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}.rm-anim.ga-flut.d1{animation-delay:-1.1s}` +
      `.rm-anim.ga-note{animation:ga-note 4.2s ease-in-out infinite;opacity:0}.rm-anim.ga-note.d1{animation-delay:-1.4s}.rm-anim.ga-note.d2{animation-delay:-2.8s}` +
      `@keyframes ga-note{0%{transform:translate(0,0);opacity:0}15%{opacity:1}70%{opacity:1}100%{transform:translate(18px,-52px);opacity:0}}` +
      `@keyframes ga-spin{to{transform:rotate(360deg)}}@keyframes ga-lamp{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}` +
      `@keyframes ga-flut{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}</style></defs>`;

    // the garage: the wall (tap to change it), the skirting, and the floor (tap to change it)
    s += `<g data-slot="wall">${gWall(api, wl, 0, 0, W, FLOOR)}</g><g data-slot="floor" data-hop="floor">${gFloor(fo, 0, FLOOR, W, H - FLOOR)}</g>` +
      `<rect y="${FLOOR - 12}" width="${W}" height="12" fill="${C.woodDark}" ${S(2.4)}/>`;

    s += workshopLight();
    // the roll-up door on the left: open a little, the sunny track outside, a chequered flag and bunting
    s += `<rect x="12" y="60" width="128" height="188" rx="4" fill="${C.woodLight}" ${S(2.6)}/><rect x="20" y="68" width="112" height="180" fill="#a5c8d5" ${S(2)}/>` +
      `<path d="M20,186 Q66,164 132,180 V200 H20Z" fill="#b5cfa0"/>` + viewTree(38, 192, 1) + viewTree(62, 190, .8) +
      `<path d="M20,196 C50,186 96,188 132,194 V248 H20Z" fill="#96b88d" ${S(2)}/>` + tufts([[30, 206], [52, 202], [78, 204], [118, 206]], "#7fb06e") + `<path d="M20,226 C56,214 96,218 132,222 V248 H20Z" fill="#887f85" ${S(2)}/>` +
      `<path d="M28,226 C56,216 92,219 124,222" fill="none" stroke="${WHITE}" stroke-width="2" stroke-dasharray="7 6"/>` +
      `<path d="M104,206 V172" ${S(2.6)}/><path d="M104,172 H124 V186 H104Z" fill="${WHITE}" ${S(2)}/><path d="M104,172 h5 v4.7 h-5z M114,172 h5 v4.7 h-5z M109,176.7 h5 v4.7 h-5z M119,176.7 h5 v4.7 h-5z M104,181.4 h5 v4.6 h-5z M114,181.4 h5 v4.6 h-5z" fill="${INK}"/>` +
      `<path d="M38,104 c0,-8 10,-10 14,-5 c3,-8 16,-6 16,2 c6,0 7,8 1,8 h-28 c-6,0 -7,-5 -3,-5z" fill="${WHITE}" ${S(2)}/>`;
    // the door itself, rolled most of the way up
    s += `<rect x="20" y="68" width="112" height="46" fill="#b7c1ce" ${S(2.2)}/><path d="M20,80 H132 M20,92 H132 M20,104 H132" stroke="${INK}" stroke-width="1.8" opacity=".55"/><path d="M21,82.4 H131 M21,94.4 H131 M21,106.4 H131 M21,70.4 H131" stroke="#e4eaf0" stroke-width="1.4" opacity=".8"/><rect x="20" y="111" width="112" height="3.4" fill="#4a4a48"/><rect x="66" y="108" width="20" height="6" rx="3" fill="#887f85" ${S(1.6)}/>`;
    // bunting over the door
    const fl = [pt.body, "#d7c186", "#98b9d3", "#de9bad", "#8cbc9d"];
    s += `<path d="M8,48 Q76,70 144,48" fill="none" ${S(2)}/><circle cx="8" cy="48" r="3" fill="#c9a050" ${S(1.3)}/><circle cx="144" cy="48" r="3" fill="#c9a050" ${S(1.3)}/>`;
    for (let i = 0; i < 6; i++) { const x = 18 + i * 23, y = 48 + 18 * (1 - Math.pow((x - 76) / 68, 2)) * .62; s += `<g class="${anim}ga-flut${i % 2 ? " d1" : ""}"><path d="M${x - 8},${(48 + 18 * (1 - Math.pow((x - 84) / 68, 2)) * .62).toFixed(1)} L${x + 8},${(48 + 18 * (1 - Math.pow((x - 68) / 68, 2)) * .62).toFixed(1)} L${x},${y + 15}Z" fill="${fl[i % 5]}" ${S(1.8)}/></g>`; }

    // the poster (tap to change)
    s += `<g data-slot="poster" data-hop="poster">${poster(po, 166, 66, 92, 124)}</g>`;

    // the trophy shelf: a real trophy for each cup you have won a podium in, soft spots for the rest
    const won = cupTrophies();
    s += R.shelf({ x: 265, y: 136, w: 121, n: POSTERS.length, items: POSTERS, draw: (p, cx, y) => (won[p.id] ? trophy(won[p.id], p.id, cx, y, .56) : cupSpot(cx, y)) });
    // a little wooden plaque hung under the shelf with a gold cup on it: this is where the race cups go
    s += `<path d="M318,145 V152 M336,145 V152" ${S(1.8)}/><rect x="309" y="151" width="36" height="22" rx="5" fill="${C.woodLight}" ${S(2.2)}/>` +
      `<path d="M321,156 H333 C333,163 330,166 327,166 C324,166 321,163 321,156Z M327,166 V169 M323,170 H331" fill="${GOLD}" ${S(1.6)}/>` +
      `<path d="M321,158 C317,157 317,163 322,163 M333,158 C337,157 337,163 332,163" fill="none" ${S(1.4)}/>`;

    // the pegboard and workbench on the right, with tools hung up
    s += `<rect x="292" y="176" width="90" height="112" rx="5" fill="#c5ab8a" ${S(2.4)}/>`;
    for (let y = 190; y < 284; y += 22) for (let x = 304; x < 380; x += 22) s += `<circle cx="${x}" cy="${y}" r="3.6" fill="#aa9173"/>`;
    s += `<g transform="translate(56 0)"><path d="M306,190 V198" ${S(1.8)}/><path d="M298,198 C298,192 314,192 314,198 C314,204 310,206 309,207 V238 C309,242 303,242 303,238 V207 C302,206 298,204 298,198Z" fill="#b7c1ce" ${S(2)}/><path d="M303,194 V200 H309 V194" fill="#c5ab8a" ${S(1.6)}/><circle cx="306" cy="234" r="2" fill="#c5ab8a" ${S(1.2)}/></g>` +   // a wrench hanging
      `<path d="M334,196 V204" ${S(1.8)}/><rect x="331" y="212" width="6" height="32" rx="2.5" fill="#c48e58" ${S(1.8)}/><path d="M333,216 V240" stroke="#a8743f" stroke-width="1.2"/><path d="M325,204 H340 C344,204 346,206 348,210 C344,209 342,210 340,212 H325Z" fill="#8d98a2" ${S(1.8)}/><path d="M344,207 L347,211" stroke="${INK}" stroke-width="1.2"/>` +   // a hammer
      `<g transform="translate(-56 0)"><path d="M362,196 V202" ${S(1.8)}/><rect x="357" y="202" width="10" height="24" rx="4" fill="${pt.body}" ${S(2)}/><rect x="360.5" y="226" width="3" height="20" rx="1.5" fill="#b7c1ce" ${S(1.6)}/></g>`;   // a screwdriver in the kart's paint
    // the bench
    s += `<rect x="288" y="290" width="100" height="12" rx="3" fill="${C.wood}" ${S(2.4)}/><rect x="296" y="302" width="9" height="${FLOOR - 302}" fill="${C.woodDark}" ${S(2.2)}/><rect x="371" y="302" width="9" height="${FLOOR - 302}" fill="${C.woodDark}" ${S(2.2)}/>` +
      `<rect x="305" y="380" width="66" height="8" rx="2" fill="${C.wood}" ${S(2)}/>` +
      `<path d="M292,295 C310,293 330,297 350,294 M356,297 C366,295 376,297 384,295 M310,384 C330,382 350,385 366,383" fill="none" stroke="#a8743f" stroke-width="1.2"/>` +
      [300.5, 375.5].map((nx) => `<circle cx="${nx}" cy="296" r="1.3" fill="#5a3e2a"/>`).join("") + [309, 367].map((nx) => `<circle cx="${nx}" cy="384" r="1.2" fill="#5a3e2a"/>`).join("") +
      ``;
    // the radio on the bench, playing: music notes drift up from it (one still note when motion is off)
    s += `<g data-slot="radio" data-say="radio" data-hop="radio">${radio(ra, 338, 290)}</g>`;
    s += workshopBits();
    // the radio's music notes: drawn after the wall bits so they float in front, rising up and to the right over the
    // pegboard, never across the calendar (one still note when motion is off)
    s += api.reduced ? note(318, 232, "#d8899c") : [["#d8899c", 0], ["#8bafcb", 1], ["#cfb670", 2]].map(([f, d], i) => `<g class="rm-anim ga-note d${d}">${note(312 + i * 6, 252, f)}</g>`).join("");
    // ---- the lift in the middle, the kart up on it (tap the kart for its paint; the sticker has its own button) ----
    const LX = 160, LY = 352;
    s += `<g class="${anim}ga-lamp" style="transform-origin:${LX}px 0px"><path d="M${LX},4 V22" ${S(2.2)}/><path d="M${LX - 6},44 A6,5 0 0 0 ${LX + 6},44" fill="#f5e3a8" ${S(1.4)}/><path d="M${LX - 22},42 C${LX - 22},22 ${LX + 22},22 ${LX + 22},42Z" fill="#5fa09c" ${S(2.6)}/>` +
      `<path d="M${LX - 19},33 C${LX - 8},30 ${LX + 8},30 ${LX + 19},33" fill="none" stroke="#2f8f88" stroke-width="2.2"/><rect x="${LX - 4}" y="19" width="8" height="6" rx="1.5" fill="#5e5c58" ${S(1.2)}/><path d="M${LX - 16},42 H${LX + 16}" stroke="#dac891" stroke-width="5" stroke-linecap="round"/></g>` +
      `<path d="M${LX - 8},0 H${LX + 8} L${LX + 6},4 H${LX - 6}Z" fill="#5e5c58" ${S(1.3)}/>`;
    s += `<rect x="${LX - 112}" y="${LY - 70}" width="16" height="${FLOOR - LY + 82}" rx="3" fill="#8791a0" ${S(2.4)}/><rect x="${LX + 96}" y="${LY - 70}" width="16" height="${FLOOR - LY + 82}" rx="3" fill="#8791a0" ${S(2.4)}/>` +
      `<rect x="${LX - 120}" y="${FLOOR + 6}" width="32" height="10" rx="3" fill="#6f7885" ${S(2.2)}/><rect x="${LX + 88}" y="${FLOOR + 6}" width="32" height="10" rx="3" fill="#6f7885" ${S(2.2)}/>` +
      [LX - 104, LX + 104].map((px) => `<path d="M${px},${LY - 64} V${FLOOR}" stroke="#6b7686" stroke-width="3" stroke-linecap="round"/><path d="M${px - 4},${FLOOR - 44} H${px + 4}" stroke="#d4a843" stroke-width="5"/><path d="M${px - 4},${FLOOR - 40} H${px + 4}" stroke="#5e5c58" stroke-width="2"/>` +
        `<circle cx="${px - 10}" cy="${FLOOR + 11}" r="1.8" fill="#4a4a48"/><circle cx="${px + 10}" cy="${FLOOR + 11}" r="1.8" fill="#4a4a48"/>`).join("");
    s += `<g data-slot="paint" data-hop="paint">${kart(pt, LX, LY - 4, 1.05, api, true, `<g data-slot="buddy" data-hop="buddy"><svg x="-46" y="-104" width="60" height="68" viewBox="-34 -50 268 306" overflow="visible">${api.plush(bu.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg></g>`)}</g>`;
    // the lift's arms, under the kart, onto the posts
    s += `<rect x="${LX - 112}" y="${LY - 4}" width="224" height="12" rx="4" fill="#ccad65" ${S(2.4)}/><path d="M${LX - 90},${LY + 2} H${LX + 90}" stroke="#b79355" stroke-width="3" stroke-dasharray="10 8"/>` +
      `<rect x="${LX - 116}" y="${LY - 10}" width="24" height="24" rx="4" fill="#6f7885" ${S(2.2)}/><rect x="${LX + 92}" y="${LY - 10}" width="24" height="24" rx="4" fill="#6f7885" ${S(2.2)}/>`;

    s += `<path d="M${LX - 104},${LY - 6} C${LX - 98},${LY - 9} ${LX - 88},${LY - 9} ${LX - 82},${LY - 6} L${LX - 80},${LY + 30} L${LX - 83},${LY + 27} L${LX - 86},${LY + 31} L${LX - 89},${LY + 27} L${LX - 92},${LY + 31} L${LX - 95},${LY + 27} L${LX - 98},${LY + 30} L${LX - 101},${LY + 26} L${LX - 104},${LY + 29}Z" fill="#c98478" ${S(1.5)}/>` +
      `<path d="M${LX - 99},${LY - 4} C${LX - 98},${LY + 8} ${LX - 99},${LY + 18} ${LX - 98},${LY + 26} M${LX - 89},${LY - 4} C${LX - 88},${LY + 8} ${LX - 90},${LY + 18} ${LX - 89},${LY + 27}" fill="none" stroke="#a8604f" stroke-width="1.3"/>` +
      `<path d="M${LX - 104},${LY + 18} H${LX - 81}" stroke="#efe4cc" stroke-width="2" opacity=".8"/>`;   // a shop rag folded over the lift arm
    s += `<ellipse cx="60" cy="592" rx="60" ry="7" fill="#5a3e2a" opacity=".16"/><ellipse cx="330" cy="588" rx="56" ry="8" fill="#5a3e2a" opacity=".16"/>`;
    // ---- the corner piece (front left) ----
    s += `<g data-slot="corner" data-hop="corner">${corner(co.id, 60, 590, pt, api)}</g>`;

    // ---- the tyre stack (front right) with the racing helmet on top ----
    const TX = 330;
    // two tyres lying flat, one on another: each a band with a rounded front, and the top one's hole showing
    for (let i = 0; i < 2; i++) {
      const b = 584 - i * 26, t = b - 26;
      s += `<path d="M${TX - 46},${t} V${b - 8} A46,14 0 0 0 ${TX + 46},${b - 8} V${t} Z" fill="${TYRE}" ${S(2.6)}/>` +
        `<path d="M${TX - 40},${b - 12} A40,10 0 0 0 ${TX + 40},${b - 12}" fill="none" stroke="${TYRE_LT}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M${TX - 30},${t + 10} l6,4 M${TX - 10},${t + 13} l6,4 M${TX + 10},${t + 13} l6,4 M${TX + 30},${t + 10} l6,4" stroke="${TYRE_LT}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    const TOPY = 584 - 26 - 26;
    s += `<ellipse cx="${TX}" cy="${TOPY}" rx="46" ry="14" fill="${TYRE_LT}" ${S(2.6)}/><ellipse cx="${TX}" cy="${TOPY}" rx="24" ry="7" fill="#403841" ${S(2)}/>`;
    s += `<g data-slot="paint">${helmet(pt, TX, TOPY + 4)}</g>`;
    return s;
  }

  // ---------- the activity: wash and polish your kart (Jaime 2026-12-26). Pick Soap, Rinse or Shine and rub the kart
  // with your finger: soap makes suds, rinse washes suds and mud away, shine leaves sparkles. Use them in any order;
  // nothing can go wrong. When the mud is gone and the kart sparkles, it gives a happy toot toot.
  const DROP = (x, y, k = 1) => `<path d="M${x},${y - 9 * k} C${x + 6 * k},${y - 2 * k} ${x + 6 * k},${y + 5 * k} ${x},${y + 5 * k} C${x - 6 * k},${y + 5 * k} ${x - 6 * k},${y - 2 * k} ${x},${y - 9 * k}Z" fill="#8bb6cb" ${S(1.8 * k)}/>`;
  const BUBBLE = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${WHITE}" fill-opacity=".92" ${S(1.8)}/><path d="M${x - r * .5},${y - r * .2} a${r * .55},${r * .55} 0 0 1 ${r * .45},${-r * .4}" fill="none" stroke="#98b9d3" stroke-width="${Math.max(1.4, r * .22)}" stroke-linecap="round"/>`;
  const SPARK = (x, y, r, f = "#e1d8a6") => `<path d="M${x},${y - r} Q${x + r * .18},${y - r * .18} ${x + r},${y} Q${x + r * .18},${y + r * .18} ${x},${y + r} Q${x - r * .18},${y + r * .18} ${x - r},${y} Q${x - r * .18},${y - r * .18} ${x},${y - r}Z" fill="${f}" ${S(1.6)}/>` +
    `<path d="M${x},${y - r * .45} Q${x + r * .08},${y - r * .08} ${x + r * .45},${y} Q${x + r * .08},${y + r * .08} ${x},${y + r * .45} Q${x - r * .08},${y + r * .08} ${x - r * .45},${y} Q${x - r * .08},${y - r * .08} ${x},${y - r * .45}Z" fill="#e9ddbe"/>` +
    `<circle cx="${x + r * .85}" cy="${y - r * .85}" r="${Math.max(1.2, r * .16)}" fill="#e9ddbe" ${S(1)}/>`;
  const WASH_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="13" r="6" fill="#e9ddbe" ${S(1.8)}/><circle cx="16.5" cy="8.5" r="4" fill="#e9ddbe" ${S(1.6)}/><path d="M6.5,12 a3,3 0 0 1 2.4,-2.4" fill="none" stroke="#98b9d3" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  const TOOLS = [
    { id: "soap", name: "Soap", icon: (x, y) => BUBBLE(x - 3, y + 2, 6) + BUBBLE(x + 5, y - 4, 4) },
    { id: "rinse", name: "Rinse", icon: (x, y) => DROP(x - 4, y + 1, .8) + DROP(x + 5, y - 2, .6) },
    { id: "shine", name: "Shine", icon: (x, y) => SPARK(x, y, 8, "#cfb670") },
  ];
  function wash(host) {
    const api = host.api, live = !host.reduced, pt = host.pick("paint"), bu = host.pick("buddy"), wl = host.pick("wall"), fo = host.pick("floor");
    const VW = 390, VH = 560, KX = 192, KY = 466, KK = 2, ks = (lx, ly) => [KX + KK * lx, KY + KK * ly];
    const MUD = [[-50, -30], [-24, -40], [10, -24], [40, -38], [64, -26], [-44, -6], [56, -2]];
    const rider = `<svg x="-46" y="-104" width="60" height="68" viewBox="-34 -50 268 306" overflow="visible">${api.plush(bu.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
    const svg = `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:100%;touch-action:none">` +
      `<defs><style>.ga-fall{animation:ga-fall .7s ease-in forwards}@keyframes ga-fall{to{transform:translateY(46px);opacity:0}}` +
      `.ga-pop{animation:ga-pop .9s ease-out forwards}@keyframes ga-pop{0%{transform:scale(.3)}40%{transform:scale(1.15)}100%{transform:scale(1)}}` +
      `.ga-twk{animation:ga-twk 2.4s ease-in-out infinite}@keyframes ga-twk{0%,100%{opacity:1}50%{opacity:.35}}` +
      `.ga-sheet{animation:ga-sheet .75s ease-in forwards}@keyframes ga-sheet{0%{transform:translateY(-14px);opacity:0}25%{opacity:.75}100%{transform:translateY(40px);opacity:0}}` +
      `.ga-slide{animation:ga-slide .6s ease-in forwards}@keyframes ga-slide{to{transform:translateY(34px);opacity:0}}` +
      `.ga-glint{animation:ga-glint .55s ease-out forwards}@keyframes ga-glint{0%{transform:translateX(-14px);opacity:0}40%{opacity:.85}100%{transform:translateX(16px);opacity:0}}` +
      `.ga-hop{animation:ga-hop .9s ease-in-out 2}@keyframes ga-hop{0%,100%{transform:translateY(0)}40%{transform:translateY(-22px)}}</style></defs>` +
      // the wall reaches well up and the floor well down, for tall screens (the view grows to fit, see fit())
      gWall(api, wl, 0, -420, VW, 820) + gFloor(fo, 0, 400, VW, 640) + `<rect y="388" width="${VW}" height="12" fill="${C.woodDark}" ${S(2.4)}/>` +
      // the wash bay: an iron hose reel with a brass hub on the wall, the green hose hanging down to the floor
      `<rect x="62" y="70" width="16" height="16" rx="3" fill="#5e5c58" ${S(1.8)}/>` +
      `<circle cx="70" cy="122" r="38" fill="#4a4a48" ${S(2.2)}/><circle cx="70" cy="122" r="30" fill="#5d8a50" ${S(1.6)}/>` +
      [24, 18, 12].map((r) => `<circle cx="70" cy="122" r="${r}" fill="none" stroke="#4f7a45" stroke-width="2.2"/>`).join("") +
      `<circle cx="70" cy="122" r="9" fill="#c9a050" ${S(1.8)}/><circle cx="70" cy="122" r="3" fill="#a8823a"/><path d="M108,122 H118 V132" fill="none" stroke="#5e5c58" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M70,160 C70,220 32,330 40,412" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M70,160 C70,220 32,330 40,412" fill="none" stroke="#5d8a50" stroke-width="4.4" stroke-linecap="round"/>` +
      `<ellipse cx="56" cy="424" rx="30" ry="4" fill="#5a3e2a" opacity=".2"/><rect x="34" y="408" width="14" height="10" rx="2" fill="#c9a050" ${S(1.6)}/><path d="M37,408 V418 M45,408 V418" stroke="#a8823a" stroke-width="1.2"/>` +
      `<path d="M48,409 H74 C79,409 80,416 75,417 H48Z" fill="#7c8791" ${S(1.6)}/><path d="M74,410 H84 V416 H76" fill="#5e5c58" ${S(1.4)}/><path d="M56,417 C56,423 62,425 66,422 L64,417" fill="#5e5c58" ${S(1.4)}/><path d="M52,411.5 H70" stroke="#a9b3bb" stroke-width="1.4" stroke-linecap="round"/>` +
      // a bucket of suds on the floor by the front wheel: a galvanised pail (tapered, two raised ribs, a rolled rim, a
      // shade side), its wire handle up over the foam from its two ears, foam heaped up over the rim and a sponge resting on it
      `<ellipse cx="330" cy="553" rx="34" ry="5" fill="#5a3e2a" opacity=".2"/>` +
      `<path d="M298,507 C296,454 364,454 362,507" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M298,507 C296,454 364,454 362,507" fill="none" stroke="#a9b3bb" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M299,507 L305,548 C306,554 354,554 355,548 L361,507Z" fill="#a9b3bb" ${S(2)}/>` +
      `<path d="M346,507 H361 L355,548 C354.6,551 351,553 346,553.4Z" fill="#8d98a2"/>` +
      `<path d="M301,521 C318,526 342,526 359,521 M303,537 C319,541 341,541 357,537" fill="none" stroke="#8d98a2" stroke-width="3"/>` +
      `<path d="M312,512 L315,546" stroke="#cfd6dc" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M299,507 L305,548 C306,554 354,554 355,548 L361,507" fill="none" ${S(2)}/>` +
      `<ellipse cx="330" cy="507" rx="32" ry="7" fill="#7d97b5" ${S(2)}/>` +
      `<path d="M300,507 C296,496 306,490 312,494 C314,484 328,482 332,490 C338,482 352,486 350,495 C358,493 364,502 360,507 C350,511 310,511 300,507Z" fill="#f4efe4" ${S(1.8)}/>` +
      BUBBLE(312, 494, 5) + BUBBLE(331, 489, 6) + BUBBLE(347, 494, 4) +
      `<path d="M298,507 C298,513 362,513 362,507" fill="none" stroke="#8d98a2" stroke-width="3.6"/><path d="M298,507 C298,513 362,513 362,507" fill="none" ${S(1.6)}/>` +
      `<circle cx="298" cy="507" r="3.2" fill="#8d98a2" ${S(1.4)}/><circle cx="362" cy="507" r="3.2" fill="#8d98a2" ${S(1.4)}/>` +
      `<g transform="rotate(-14 352 500)"><rect x="338" y="492" width="28" height="15" rx="5" fill="#cfb670" ${S(1.8)}/><ellipse cx="346" cy="498" rx="2.2" ry="1.6" fill="#b89f58"/><ellipse cx="357" cy="502" rx="2.6" ry="1.8" fill="#b89f58"/></g>` +
      `<path d="M146,78 V-12 A50,50 0 0 1 246,-12 V78Z" fill="#8a5a3a" ${S(2.2)}/>` +
      `<path d="M154,78 V-12 A42,42 0 0 1 238,-12 V78Z" fill="#cfe3e6"/><path d="M154,30 Q196,10 238,20 V78 H154Z" fill="#b5c9a6"/>` + viewTree(176, 36, 1) + viewTree(214, 32, .8) + `<path d="M154,40 C180,28 212,34 238,26 V78 H154Z" fill="#9fbf98"/><path d="M154,58 C186,50 210,56 238,50 V78 H154Z" fill="#6e9a52"/>` + tufts([[162, 66], [182, 64], [204, 66], [226, 62]], "#55803f") +
      `<path d="M168,-22 c4,-6 12,-6 14,0 c6,-1 8,6 2,7 h-16 c-4,0 -4,-6 0,-7Z" fill="#f5ecd6"/>` +
      `<path d="M154,78 V-12 A42,42 0 0 1 238,-12 V78Z" fill="none" stroke="#74482d" stroke-width="5"/><path d="M196,-54 V78 M154,12 H238 M154,46 H238" stroke="#74482d" stroke-width="3.4"/>` +
      `<rect x="138" y="78" width="116" height="8" rx="2" fill="#9e6c48" ${S(1.8)}/><rect x="140" y="86" width="112" height="6" fill="#74482d" ${S(1.4)}/>` +
      `<path d="M162,64 H180 L178,78 H164Z" fill="#b87048" ${S(1.5)}/>` + cluster(171, 60, 8, 11, 7, 1) +
      `<path d="M214,66 H230 L228,78 H216Z" fill="#c98a5e" ${S(1.5)}/>` + R.refined.ivy({ x: 220, y: 70, len: 40 }) + R.refined.ivy({ x: 226, y: 70, len: 26, dir: -1 }) +
      // high on the wall: bunting, and the wash bay's round sign (a kart in bubbles)
      `<path d="M8,-70 Q195,-40 382,-70" fill="none" ${S(2)}/><circle cx="8" cy="-70" r="3.4" fill="#c9a050" ${S(1.4)}/><circle cx="382" cy="-70" r="3.4" fill="#c9a050" ${S(1.4)}/>` + Array.from({ length: 9 }, (_, i) => { const x = 45.4 + i * 37.4, y = -70 + 30 * (1 - Math.pow((x - 195) / 199, 2)) * .5; const at = (u) => -70 + 30 * (1 - Math.pow((u - 195) / 199, 2)) * .5; return `<path d="M${(x - 10).toFixed(1)},${at(x - 10).toFixed(1)} L${(x + 10).toFixed(1)},${at(x + 10).toFixed(1)} L${x.toFixed(1)},${(y + 17).toFixed(1)}Z" fill="${[pt.body, "#d7c186", "#98b9d3", "#de9bad", "#8cbc9d"][i % 5]}" ${S(1.8)}/>`; }).join("") +
      R.refined.lightShaft({ win: { x: 154, y: -30, w: 84, h: 100 }, patch: { x: 236, y: 420, w: 120, h: 40, skew: -20 }, reduced: !live, drift: 5, shaft: .18, glow: .08 }) +
      `<path d="M296,-5 L317,-20 L338,-5" fill="none" stroke="#4a4a48" stroke-width="1.3"/><circle cx="317" cy="-20" r="2.2" fill="#a9b3bb" ${S(1)}/><rect x="286" y="-6" width="62" height="74" rx="3" fill="#8a5a3a" ${S(2)}/><rect x="290" y="-2" width="54" height="66" fill="#f5ecd6" ${S(1)}/><rect x="295" y="3" width="44" height="56" fill="#cfe3e6" ${S(1.2)}/>` +
      `` + Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${(317 + Math.cos(a) * 9).toFixed(1)},${(20 + Math.sin(a) * 9).toFixed(1)} L${(317 + Math.cos(a) * 12.5).toFixed(1)},${(20 + Math.sin(a) * 12.5).toFixed(1)}" stroke="#d4a843" stroke-width="1.6" stroke-linecap="round"/>`; }).join("") +
      `<circle cx="317" cy="20" r="6.4" fill="#d4a843" ${S(1.2)}/><path d="M295,44 Q312,32 339,40 V59 H295Z" fill="#a9bf94"/>` + leafTree(331, 41, .55, 2) +
      `<path d="M300,46 V36" stroke="#5a3e2a" stroke-width="1"/><path d="M300,36 h6 v4 h-6Z" fill="#fffdf8" stroke="#5a3e2a" stroke-width=".8"/><path d="M300,36 h2 v2 h-2Z M304,36 h2 v2 h-2Z M302,38 h2 v2 h-2Z" fill="#4a4a48"/>` +
      `<path d="M295,50 C306,40 326,46 339,38 V59 H295Z" fill="#7d8f55" ${S(1.3)}/><path d="M296,54 C308,47 326,52 338,46" fill="none" stroke="#4a4a48" stroke-width="3"/>` +
      R.refined.dimCorner({ side: "left", w: 70, foot: 30, h: 980, top: -420 }) +
      // a peg rail with the wash things hung up: a big yellow sponge and a soft chamois for the shine
      `<g transform="translate(30 34)">` +
      `<rect x="196" y="96" width="132" height="14" rx="5" fill="${C.wood}" ${S(2.4)}/><circle cx="232" cy="103" r="4" fill="${C.woodDark}" ${S(1.6)}/><circle cx="292" cy="103" r="4" fill="${C.woodDark}" ${S(1.6)}/>` +
      `<path d="M232,106 V116" ${S(2)}/><rect x="212" y="114" width="40" height="30" rx="9" fill="#cfb670" ${S(2.4)}/><ellipse cx="224" cy="124" rx="3.4" ry="2.6" fill="#b89f58"/><ellipse cx="240" cy="132" rx="4" ry="3" fill="#b89f58"/><ellipse cx="236" cy="121" rx="2.6" ry="2" fill="#b89f58"/>` +
      `<path d="M292,106 V114" ${S(2)}/><path d="M276,114 H308 C310,130 306,146 310,158 C304,154 300,160 294,156 C288,160 284,154 278,158 C280,146 274,130 276,114Z" fill="#cdb994" ${S(2.4)}/><path d="M284,122 C286,134 284,144 286,152 M300,122 C298,134 300,144 299,152 M292,118 C291,128 293,138 292,148" fill="none" stroke="#b8a181" stroke-width="2" stroke-linecap="round"/>` +
      `</g>` +
      `<path d="M${KX - 186},${KY + 8} C${KX - 180},${KY - 4} ${KX - 120},${KY - 8} ${KX - 60},${KY - 5} C${KX - 20},${KY - 10} ${KX + 40},${KY - 6} ${KX + 90},${KY - 7} C${KX + 150},${KY - 8} ${KX + 192},${KY - 2} ${KX + 186},${KY + 9} C${KX + 196},${KY + 18} ${KX + 140},${KY + 26} ${KX + 80},${KY + 22} C${KX + 30},${KY + 27} ${KX - 40},${KY + 24} ${KX - 100},${KY + 23} C${KX - 150},${KY + 25} ${KX - 196},${KY + 18} ${KX - 186},${KY + 8}Z" fill="#4f6688" opacity=".22"/>` +
      `<path d="M${KX - 150},${KY + 15} q20,-4 40,-1 M${KX + 110},${KY + 16} q18,-3 34,0" fill="none" stroke="#fffdf8" stroke-width="2.2" stroke-linecap="round" opacity=".55"/><path d="M${KX - 60},${KY + 20} q10,-2 20,0" fill="none" stroke="#fffdf8" stroke-width="1.6" stroke-linecap="round" opacity=".45"/><ellipse cx="${KX}" cy="${KY + 6}" rx="150" ry="9" fill="#5a3e2a" opacity=".16"/>` +
      `<ellipse cx="83" cy="508" rx="26" ry="8" fill="#5e5c58" ${S(1.6)}/><ellipse cx="83" cy="508" rx="20" ry="5.6" fill="#4a4a48"/>` +
      [-12, -6, 0, 6, 12].map((d) => `<path d="M${83 + d},${508 - 4.6 + Math.abs(d) * .12} V${508 + 4.6 - Math.abs(d) * .12}" stroke="#7c8791" stroke-width="2" stroke-linecap="round"/>`).join("") + `<path d="M64,505 q19,-6 38,0" fill="none" stroke="#a9b3bb" stroke-width="1.4" opacity=".7"/>` +
      `<g id="ga-kart"><g id="ga-kartin">${kart(pt, KX, KY, KK, api, false, rider)}<g id="ga-mud"></g><g id="ga-suds"></g><g id="ga-spark"></g></g></g><g id="ga-fx"></g></svg>`;
    host.el.innerHTML = `<div class="ga-stage" style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center"><div class="ga-box" style="box-sizing:border-box;border:3px solid ${INK};border-radius:22px;overflow:hidden;background:#e6d2b4">${svg}</div></div>` +
      `<div style="display:flex;justify-content:center;gap:8px;padding-bottom:4px">` + TOOLS.map((t) => `<button type="button" class="rm-tab" data-tool="${t.id}" style="height:48px;padding:0 14px 0 6px;font-size:16px;display:inline-flex;align-items:center;gap:4px"><svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true">${t.icon(15, 15)}</svg>${t.name}</button>`).join("") + `</div>`;
    const stage = host.el.querySelector(".ga-stage"), box = host.el.querySelector(".ga-box"), sv = box.querySelector("svg");
    // the picture fills the space: on a tall phone the view grows taller (more wall above, more floor below)
    const fit = () => { const sw = stage.clientWidth, sh = stage.clientHeight; if (!sw || !sh) return;
      const vh = Math.max(VH, Math.min(VH * 1.5, VW * sh / sw)), w = Math.min(sw, sh * VW / vh);
      box.style.width = w + "px"; box.style.height = (w * vh / VW) + "px"; sv.setAttribute("viewBox", `0 ${-(vh - VH) * .5} ${VW} ${vh}`); };
    fit(); const ro = window.ResizeObserver ? new ResizeObserver(fit) : null; if (ro) ro.observe(stage); else addEventListener("resize", fit);
    const q = (id) => sv.querySelector("#" + id), mudG = q("ga-mud"), sudsG = q("ga-suds"), sparkG = q("ga-spark"), fx = q("ga-fx"), kin = q("ga-kartin");
    let tool = "soap", mud = [], suds = [], sparks = 0, done = false, lastP = null, lastSound = 0;
    const NS = "http://www.w3.org/2000/svg", add = (g, html) => { const e = document.createElementNS(NS, "g"); e.innerHTML = html; g.appendChild(e); return e; };
    function reset() {
      done = false; sparks = 0; mudG.innerHTML = ""; sudsG.innerHTML = ""; sparkG.innerHTML = ""; suds = [];
      // mud splashes (flicked up off the track): a flat, wide splatter in tan earth, scalloped edges, a damp middle, a few
      // dried cracks, specks thrown sideways, and on some a blade of grass. Never a lumpy blob, never a drip.
      mud = MUD.map(([lx, ly], i) => { const [x, y] = ks(lx, ly), r = 13 + (i % 3) * 3, f = (v) => v.toFixed(1);
        let d = ""; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, q = (k % 2 ? .72 : 1) * (1 + .18 * Math.sin(k * 2.3 + i)); d += (k ? "L" : "M") + f(x + Math.cos(a) * r * 1.35 * q) + "," + f(y + Math.sin(a) * r * .62 * q); }
        const e = add(mudG, `<path d="${d}Z" fill="#b49a72" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>` +
          `<ellipse cx="${f(x - r * .1)}" cy="${f(y + r * .05)}" rx="${f(r * .7)}" ry="${f(r * .28)}" fill="#a3895f"/>` +
          `<path d="M${f(x + r * .5)},${f(y - r * .3)} l${f(r * .25)},${f(r * .12)} l${f(r * .2)},${f(-r * .05)} M${f(x - r * .9)},${f(y + r * .1)} l${f(r * .22)},${f(-r * .1)} l${f(r * .12)},${f(r * .14)}" fill="none" stroke="#8a7356" stroke-width="1.1" stroke-linecap="round"/>` +
          [[1.75, -.25, .15], [2.05, .05, .1], [-1.75, .2, .13], [-2.05, -.1, .08], [.6, -.75, .09]].map(([dx, dy, rr]) => `<ellipse cx="${f(x + r * dx)}" cy="${f(y + r * dy)}" rx="${f(r * rr * 1.4)}" ry="${f(r * rr)}" fill="#b49a72" stroke="${INK}" stroke-width=".9"/>`).join("") +
          (i % 3 === 0 ? `<path d="M${f(x + r * .2)},${f(y + r * .1)} q${f(r * .15)},${f(-r * .5)} ${f(r * .5)},${f(-r * .7)} M${f(x + r * .3)},${f(y + r * .1)} q${f(-r * .05)},${f(-r * .45)} ${f(-r * .25)},${f(-r * .6)}" fill="none" stroke="#6e9a52" stroke-width="1.6" stroke-linecap="round"/>` : ""));
        return { x, y, e, hp: 3 }; });
    }
    function setTool(id) { tool = id; host.el.querySelectorAll("[data-tool]").forEach((b) => b.classList.toggle("on", b.dataset.tool === id)); }
    const onKart = (x, y) => x > KX - 170 && x < KX + 190 && y > KY - 190 && y < KY + 10;
    function rub(x, y) {
      if (!onKart(x, y)) return;
      const now = performance.now(), noise = now - lastSound > 160; if (noise) { lastSound = now; host.buzz("light"); }
      if (tool === "soap") {
        // the lather builds: the more suds already here, the bigger the new bubbles, over a soft foam patch
        const near = suds.filter((b) => Math.hypot(b.x - x, b.y - y) < 30).length, k = Math.min(1.4, 1 + near * .15);
        if (near < 3 && suds.length < 44) {
        const r = (5 + Math.random() * 5) * k, ox = (Math.random() - .5) * 12, oy = (Math.random() - .5) * 8;
        const e = add(sudsG, `<ellipse cx="${Math.round(x)}" cy="${Math.round(y + r * .4)}" rx="${Math.round(r * 1.7)}" ry="${Math.round(r * .9)}" fill="#f4efe4" fill-opacity=".45"/>` +
          BUBBLE(Math.round(x), Math.round(y), Math.round(r)) + BUBBLE(Math.round(x + ox + r * .9), Math.round(y + oy - r * .5), Math.max(3, Math.round(r * .5))));
        e.setAttribute("opacity", ".82"); suds.push({ x, y, e });
        if (live) { e.setAttribute("class", "ga-pop"); e.style.transformOrigin = `${x}px ${y}px`; }
        }
        // scrubbing: each pass over a mud splat rubs some of it off
        mud = mud.filter((m) => { if (Math.hypot(m.x - x, m.y - y) < 30) { m.hp--; m.e.style.transition = "opacity .25s"; m.e.style.opacity = String(m.hp / 3);
          if (m.hp <= 0) { setTimeout(() => m.e.remove(), 260); return false; } } return true; });
        if (noise) host.sound.hush(0, .16, { freq: 2600, vol: .12 });
      } else if (tool === "rinse") {
        const d = add(fx, DROP(Math.round(x - 10), Math.round(y - 14), 1) + DROP(Math.round(x + 9), Math.round(y - 4), .7));
        if (live) { d.setAttribute("class", "ga-fall"); setTimeout(() => d.remove(), 720); } else setTimeout(() => d.remove(), 300);
        // a sheet of water running down the paint, with streaks in it
        if (live && noise) { const w = add(fx, `<path d="M${x - 26},${y - 18} C${x - 10},${y - 24} ${x + 10},${y - 24} ${x + 26},${y - 18} L${x + 22},${y + 26} C${x + 8},${y + 32} ${x - 8},${y + 32} ${x - 22},${y + 26}Z" fill="#8bb6cb" fill-opacity=".45" stroke="#6f9bb3" stroke-width="1.4"/>` +
          `<path d="M${x - 12},${y - 14} V${y + 18} M${x + 4},${y - 16} V${y + 22} M${x + 15},${y - 12} V${y + 12}" stroke="#e8f2ee" stroke-width="2" stroke-linecap="round" opacity=".8"/>`);
          w.setAttribute("class", "ga-sheet"); setTimeout(() => w.remove(), 780); }
        suds = suds.filter((b) => { if (Math.hypot(b.x - x, b.y - y) < 38) { if (live) { b.e.setAttribute("class", "ga-slide"); setTimeout(() => b.e.remove(), 620); } else b.e.remove(); return false; } return true; });
        mud = mud.filter((m) => { if (Math.hypot(m.x - x, m.y - y) < 38) { m.e.style.transition = "opacity .4s"; m.e.style.opacity = "0"; setTimeout(() => m.e.remove(), 420); return false; } return true; });
        if (noise) host.sound.hush(0, .3, { freq: 900, vol: .14 });
      } else {
        // sparkles land on the kart's paint near your finger, never over the buddy's face
        const lx = Math.max(-58, Math.min(74, (x - KX) / KK + (Math.random() - .5) * 26)), ly = -45 + Math.random() * 13, [sx, sy] = ks(lx, ly);
        if (sparks < 18) { const e = add(sparkG, SPARK(Math.round(sx), Math.round(sy), Math.round(8 + Math.random() * 5))); sparks++;
          if (live) { e.setAttribute("class", "ga-twk"); e.style.animationDelay = (-Math.random() * 2.4).toFixed(2) + "s"; } }
        if (live && noise && sparks <= 18) { const g = add(fx, `<path d="M${sx - 6},${sy - 16} h7 l-10,30 h-7Z M${sx + 6},${sy - 16} h3 l-10,30 h-3Z" fill="#fffaf0" opacity=".8"/>`);
          g.setAttribute("class", "ga-glint"); setTimeout(() => g.remove(), 600); }
        if (noise) host.sound.tone(1400 + Math.random() * 500, 0, .14, { type: "sine", vol: .12 });
      }
      if (!done && !mud.length && !suds.length && sparks >= 5) finish();
    }
    function finish() {
      done = true; host.buzz("success");
      host.sound.notes([[523, 0, .8], [523, 1, .8], [784, 2, 2]], 240, { type: "square", vol: .12 });
      if (live) { kin.setAttribute("class", "ga-hop"); const gl = add(sparkG, `<path d="M${KX + 40},${KY - 96} h16 l-30,58 h-16Z M${KX + 66},${KY - 96} h7 l-30,58 h-7Z" fill="#e9ddbe" opacity=".5"/>`);
        setTimeout(() => { kin.removeAttribute("class"); gl.remove(); }, 1900); }
      host.say(kin, ["Squeaky clean! Toot toot!", "Sparkly! Ready to race.", "Ooh, I can see myself in it!", "Best wash in town.", "Shiny as a gold cup!"]);
      const again = document.createElement("button"); again.type = "button"; again.className = "rm-tab"; again.textContent = "Wash again";
      again.style.cssText = "position:absolute;left:50%;transform:translateX(-50%);bottom:72px;height:44px;padding:0 20px;font-size:15px";
      again.addEventListener("click", () => { again.remove(); reset(); setTool("soap"); });
      host.el.appendChild(again);
    }
    const pt2 = (e) => { const m = sv.getScreenCTM(); if (!m) return null; const p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m.inverse()); };
    let down = false;
    sv.addEventListener("pointerdown", (e) => { down = true; const p = pt2(e); if (p) { lastP = p; rub(p.x, p.y); } });
    sv.addEventListener("pointermove", (e) => { if (!down) return; const p = pt2(e); if (!p) return; if (!lastP || Math.hypot(p.x - lastP.x, p.y - lastP.y) > 16) { lastP = p; rub(p.x, p.y); } });
    const up = () => { down = false; lastP = null; };
    sv.addEventListener("pointerup", up); sv.addEventListener("pointercancel", up); sv.addEventListener("pointerleave", up);
    host.el.querySelectorAll("[data-tool]").forEach((b) => b.addEventListener("click", () => { host.buzz("light"); setTool(b.dataset.tool); }));
    reset(); setTool("soap");
    return () => { if (ro) ro.disconnect(); };
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const paintTile = (o, api) => kart(o, 41, 64, .48, api, false);
  const posterTile = (o) => poster(o, 14, 8, 52, 66);
  const buddyTile = (o, api) => `<svg x="-2" y="0" width="84" height="80" viewBox="-34 -50 268 306">${api.plush(o.id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
  const radioTile = (o) => radio(o, 40, 66, 1.05);
  const cornerTile = (o, api) => `<g transform="translate(40 76) scale(.52) translate(-40 -590)">${corner(o.id, 40, 590, PAINTS[0], api)}</g>`;

  // the room's music (room-music.js plays it; Jaime 2026-12-27: "add some music to all of the special rooms"):
  // an easygoing ukulele shuffle with someone whistling the tune, a soft bass and a shaker.
  // G major, 4/4 at 92, swung; about 2 minutes
  const MUSIC = {
    bpm: 92, meter: 4, swing: 0.63, level: 8.17, echo: [1.2, 0.16], accLo: 48, pattern: "shuffle4",
    inst: { lead: "whistle", alt: "uke", acc: "uke", bass: "bass" }, mix: { acc: 0.5, bass: 0.75 },
    sections: {
      A: { chords: "G G C G A7 D7 G,E7 A7,D7",
        tune: "B4:0.5 D5:0.5 G5:1.5 E5:0.5 D5:1 | B4:1 A4:0.5 G4:1.5 r:1 | E5:0.5 G5:0.5 E5:1 C5:1 E5:1 | D5:3 r:1 | C#5:0.5 E5:0.5 A5:1.5 G5:0.5 E5:1 | F#5:1 D5:1 C5:1 A4:1 | B4:1 G4:1 G#4:1 B4:1 | A4:2 F#4:1 r:1" },
      A2: { chords: "G G C G A7 D7 A7,D7 G",
        tune: "B4:0.5 D5:0.5 G5:1.5 E5:0.5 D5:1 | B4:1 A4:0.5 G4:1.5 r:1 | E5:0.5 G5:0.5 E5:1 C5:1 E5:1 | D5:3 r:1 | C#5:0.5 E5:0.5 A5:1.5 G5:0.5 E5:1 | F#5:1 D5:1 C5:1 A4:1 | C#5:1 A4:1 C5:1 A4:1 | G4:2 r:2" },
      B: { chords: "C C G E7 A7 D7 G D7",
        tune: "G5:1.5 E5:0.5 C5:1 E5:1 | G5:2 A5:1 G5:1 | D5:1.5 B4:0.5 G4:2 | G#4:1 B4:1 D5:1 E5:1 | C#5:1.5 E5:0.5 A5:2 | F#5:1 E5:0.5 D5:0.5 C5:2 | B4:1 D5:1 G5:1 D5:1 | A4:2 r:2" },
    },
    form: [{ s: "A", shaker: true }, { s: "A2", shaker: true }, { s: "B", shaker: true }, { s: "A2", lead: "alt" }, { s: "B", shaker: true }, { s: "A2", shaker: true }],
  };
  R.add({
    music: MUSIC,
    id: "speedway2", title: "The Garage", sub: "at the Speedway", building: "speedway", view: [W, H], mark: MARK, needs: ["plush"],
    slots: [
      { id: "paint", label: "Kart", options: PAINTS, tile: paintTile, pickTitle: "Pick your kart's paint" },
      { id: "poster", label: "Poster", options: POSTERS, tile: posterTile, pickTitle: "Pick a race poster" },
      { id: "buddy", label: "Buddy", get options() { return R.plushOptions(BUDDIES); }, tile: buddyTile, pickTitle: "Who rides in your kart?" },
      { id: "radio", label: "Radio", options: RADIOS, tile: radioTile, pickTitle: "Pick the workshop radio" },
      { id: "corner", label: "Corner", options: CORNERS, tile: cornerTile, pickTitle: "What stands in the corner?" },
      { id: "wall", label: "Wall", options: WALLS, pickTitle: "Pick the garage walls", tile: (o, api) => roomTile(api || { wall: R.wall }, o, FLOORS[0]) },
      { id: "floor", label: "Floor", options: FLOORS, pickTitle: "Pick the garage floor", tile: (o, api) => roomTile(api || { wall: R.wall }, WALLS[0], o) },
    ],
    groups: [
      { id: "garage", label: "Garage", slots: ["paint", "buddy", "radio", "corner", "poster"] },
      { id: "room", label: "Walls and Floor", slots: ["wall", "floor"] },
    ],
    activities: [{ id: "wash", label: "Wash", title: "Kart Wash", sub: "at the Garage", icon: WASH_ICON, pin: { x: 38, y: 99.5 }, open: wash }],
    talk: { radio: ["Now playing: the Sunny Cup song!", "And here's one for the pit crew.", "Traffic report: all clear on the Jolly Cup road.", "Coming up: a slow one, for polishing.", "Weather: sunny, with a chance of toot toots.", "This one goes out to Skunky, still in the lead!"] },
    draw,
  });
})();
