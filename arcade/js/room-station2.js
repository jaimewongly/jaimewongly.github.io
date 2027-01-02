/* Cozy Arcade rooms: the Station waiting room, REFINED (room.html?b=station2). A second direction, 2026-12-26 night.
 *
 * Jaime: "take the bones of the project... all the activities, all the customizable things, but really lean into the Studio
 * Ghibli style... a little away from kid-ish". Same slots, tabs, talk and activity (All Aboard) as room-station.js; the room
 * art is redrawn after REFINED.md: a country waiting room with a dusty teal wall over a walnut dado, a deep-framed window
 * onto green hills and the platform, a light shaft, a walnut-and-brass ticket booth with a grille, trailing ivy, a hanging
 * fern, parcels in kraft paper, an umbrella stand, a newspaper left on the bench, a fern cropped at the corner.
 * The shared helper art (train, poster, suitcase, blimp) is recoloured through refine(); the friend, the plushie and the
 * conductor keep their own art. Every game nod stays (the loop sign, Breezy's blimp, the crossing model on the sill, the
 * parcels, the signal box).
 *
 * Scene: 390 x 600. The wall meets the floor at y 420. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK, S = R.S, C = R.C;
  const W = 390, H = 600, FLOOR = 452;
  const anim = (api, cls) => (api.reduced ? "" : "rm-anim ") + cls;
  const FONT = `font-family="ui-rounded, Nunito, system-ui, sans-serif" font-weight="900"`;

  // ---------- little shapes ----------
  const heart = (x, y, k, fill) => `<path d="M${x},${y + 5 * k} C${x - 8 * k},${y - 1 * k} ${x - 5 * k},${y - 8 * k} ${x},${y - 4 * k} C${x + 5 * k},${y - 8 * k} ${x + 8 * k},${y - 1 * k} ${x},${y + 5 * k}Z" fill="${fill}"/>`;
  const star = (x, y, r, fill, line) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${fill}" ${line ? S(line) : `stroke="${fill}" stroke-width="1.4" stroke-linejoin="round"`}/>`; };
  const daisy = (x, y, k, petal, mid) => { let s = ""; for (let i = 0; i < 5; i++) s += `<path d="M0,0 C${-2.6 * k},${-2.4 * k} ${-2.2 * k},${-6.4 * k} 0,${-7.6 * k} C${2.2 * k},${-6.4 * k} ${2.6 * k},${-2.4 * k} 0,0Z" fill="${petal}" transform="translate(${x} ${y}) rotate(${i * 72})"/>`; return s + `<circle cx="${x}" cy="${y}" r="${1.9 * k}" fill="${mid}"/>`; };
  const cloud = (x, y, k, fill = "#fffdf8") => `<path d="M${x},${y} c0,${-8 * k} ${10 * k},${-10 * k} ${14 * k},${-5 * k} c${3 * k},${-8 * k} ${16 * k},${-6 * k} ${16 * k},${2 * k} c${6 * k},0 ${7 * k},${8 * k} ${1 * k},${8 * k} h${-28 * k} c${-6 * k},0 ${-7 * k},${-5 * k} ${-3 * k},${-5 * k}z" fill="${fill}" ${S(2)}/>`;
  const moon = (x, y, r, fill) => `<path d="M${x + r * .3},${y - r} C${x - r * .9},${y - r} ${x - r * 1.2},${y + r * .9} ${x + r * .4},${y + r} C${x - r * .4},${y + r * .5} ${x - r * .5},${y - r * .5} ${x + r * .3},${y - r}Z" fill="${fill}" ${S(1.8)}/>`;

  // ---------- the bench cushion's patterns ----------
  function pattern(id, p, k = 1) {
    const t = (n) => n * k, open = (sz) => `<pattern id="${id}" width="${t(sz)}" height="${t(sz)}" patternUnits="userSpaceOnUse"><rect width="${t(sz)}" height="${t(sz)}" fill="${p.base}"/>`;
    if (p.kind === "flowers") return open(30) + daisy(t(8), t(9), k * .9, p.a, p.c) + daisy(t(23), t(23), k * .9, p.a, p.c) + `</pattern>`;
    if (p.kind === "dots") return open(26) + `<circle cx="${t(6.5)}" cy="${t(6.5)}" r="${t(4.2)}" fill="${p.a}"/><circle cx="${t(19.5)}" cy="${t(19.5)}" r="${t(4.2)}" fill="${p.a}"/></pattern>`;
    if (p.kind === "stars") return open(30) + star(t(8), t(9), t(5.5), p.a) + star(t(23), t(23), t(5.5), p.a) + `</pattern>`;
    if (p.kind === "hearts") return open(28) + heart(t(7), t(8), k * .9, p.a) + heart(t(21), t(22), k * .9, p.a) + `</pattern>`;
    if (p.kind === "quilt") {
      const sz = 20, order = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
      let s = `<pattern id="${id}" width="${t(sz * 4)}" height="${t(sz * 4)}" patternUnits="userSpaceOnUse">`;
      // (picky run2: "simpler patchwork than cottage2") each square its own print (dots, a little flower, a cross
      // stitch, a diamond) in cream, with a running stitch round it and a darker seam
      const motif = (cx, cy, m) => m === 0 ? [[-4, -4], [4, -4], [0, 0], [-4, 4], [4, 4]].map(([a, b]) => `<circle cx="${t(cx + a)}" cy="${t(cy + b)}" r="${t(1.1)}" fill="#efe4cc"/>`).join("")
        : m === 1 ? [0, 1, 2, 3, 4].map((j) => { const a = j * 72 * Math.PI / 180; return `<circle cx="${t(cx + 2.6 * Math.sin(a))}" cy="${t(cy - 2.6 * Math.cos(a))}" r="${t(1.7)}" fill="#efe4cc"/>`; }).join("") + `<circle cx="${t(cx)}" cy="${t(cy)}" r="${t(1.2)}" fill="#d4a843"/>`
        : m === 2 ? `<path d="M${t(cx - 3)},${t(cy - 3)} L${t(cx + 3)},${t(cy + 3)} M${t(cx + 3)},${t(cy - 3)} L${t(cx - 3)},${t(cy + 3)}" stroke="#efe4cc" stroke-width="${t(1.3)}" stroke-linecap="round"/>`
        : `<path d="M${t(cx)},${t(cy - 4)} L${t(cx + 4)},${t(cy)} L${t(cx)},${t(cy + 4)} L${t(cx - 4)},${t(cy)}Z" fill="none" stroke="#efe4cc" stroke-width="${t(1.2)}"/>`;
      order.forEach((row, r) => row.forEach((c, i) => { s += `<rect x="${t(i * sz)}" y="${t(r * sz)}" width="${t(sz)}" height="${t(sz)}" fill="${p.q[c]}"/>` + motif(i * sz + sz / 2, r * sz + sz / 2, (r + i * 3) % 4) +
        `<rect x="${t(i * sz + 3)}" y="${t(r * sz + 3)}" width="${t(sz - 6)}" height="${t(sz - 6)}" rx="${t(2)}" fill="none" stroke="#fffdf8" stroke-width="${t(1)}" stroke-dasharray="${t(2)} ${t(2)}" opacity=".8"/>` +
        `<path d="M${t(i * sz)},${t(r * sz)} H${t(i * sz + sz)} M${t(i * sz)},${t(r * sz)} V${t(r * sz + sz)}" stroke="#3a2a1a" stroke-width="${t(1)}" opacity=".25"/>`; }));
      return s + `</pattern>`;
    }
    // (picky run2: "plain tufting") deep-buttoned velvet: each diamond with a lit upper half and pleats running into the
    // buttons, the buttons covered in the same velvet with a little shine
    if (p.kind === "tufted") return open(26) + `<path d="M${t(13)},0 L${t(26)},${t(13)} L${t(13)},${t(13)} L0,${t(13)}Z" fill="#fff3d6" opacity=".1"/>` +
      `<path d="M0,0 L${t(13)},${t(13)} L${t(26)},0 M0,${t(26)} L${t(13)},${t(13)} L${t(26)},${t(26)}" stroke="${p.a}" stroke-width="${t(1.8)}" fill="none"/>` +
      [[13, 13], [0, 0], [26, 0], [0, 26], [26, 26]].map(([x, y]) => `<path d="M${t(x - 5)},${t(y)} H${t(x + 5)} M${t(x)},${t(y - 5)} V${t(y + 5)}" stroke="${p.a}" stroke-width="${t(1)}" opacity=".7"/><circle cx="${t(x)}" cy="${t(y)}" r="${t(2.8)}" fill="${p.a}"/><circle cx="${t(x - .9)}" cy="${t(y - .9)}" r="${t(.9)}" fill="#fff3d6" opacity=".45"/>`).join("") + `</pattern>`;
    return open(20) + `</pattern>`;
  }
  const CUSHIONS = [
    { id: "velvet", name: "Rust Velvet", kind: "tufted", base: "#b8643e", a: "#9e5232" },
    { id: "quilt", name: "Patchwork", kind: "quilt", q: ["#c98478", "#a3b58e", "#d4a843", "#7d97b5"] },
    { id: "daisy", name: "Indigo Sprig", kind: "flowers", base: "#4f6688", a: "#efe4cc", c: "#d4a843" },
    { id: "linen", name: "Linen Rose", kind: "flowers", base: "#efe4cc", a: "#c98478", c: "#6e9a52" },
    { id: "stars", name: "Night Stars", kind: "stars", base: "#3e4f72", a: "#d4a843" },
    { id: "moss", name: "Moss Velvet", kind: "tufted", base: "#7d8f55", a: "#6a7a46" },
  ];

  // ---------- the train in the window (drawn with its rear at x 0, its wheels on y 0, about 190 long) ----------
  const TRAINS = [
    { id: "steam", name: "Steam Engine" }, { id: "express", name: "Blue Express" }, { id: "toy", name: "Toy Choo-Choo" },
    { id: "mail", name: "Mail Train" }, { id: "tram", name: "Yellow Tram" }, { id: "sleeper", name: "Night Sleeper" },
  ];
  // (picky run2: "flat one-tone bodies, disc wheels, no doors, panels or buffers") spoked wheels with a rim and a crank pin
  const wheel = (x, y, r, hub = "#ffe08a") => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5a4a46" ${S(2)}/><circle cx="${x}" cy="${y}" r="${r * .72}" fill="none" stroke="#8f8270" stroke-width="1.2"/>` +
    `<path d="M${x - r * .7},${y} H${x + r * .7} M${x},${y - r * .7} V${y + r * .7}" stroke="#8f8270" stroke-width="1.1"/><circle cx="${x}" cy="${y}" r="${r * .34}" fill="${hub}" ${S(1)}/>`;
  const buffer = (x, dir) => `<path d="M${x},-21 h${dir * 4} M${x},-15 h${dir * 4}" stroke="${INK}" stroke-width="1.6"/><rect x="${dir > 0 ? x + 3 : x - 5}" y="-23.4" width="2" height="4.8" rx=".8" fill="#5a4a46"/><rect x="${dir > 0 ? x + 3 : x - 5}" y="-17.4" width="2" height="4.8" rx=".8" fill="#5a4a46"/>`;
  // a coach: x its left end, len its length, body colour, roof colour, window colour
  const coach = (x, len, body, roof, win, extra = "") => {
    let w = ""; for (let i = 0; i < Math.floor((len - 14) / 22); i++) w += `<rect x="${x + 10 + i * 22}" y="-40" width="15" height="14" rx="4" fill="${win}" ${S(1.8)}/>`;
    return `<rect x="${x}" y="-48" width="${len}" height="38" rx="8" fill="${body}" ${S(2.4)}/><path d="M${x + 2},-48 C${x + 2},-56 ${x + len - 2},-56 ${x + len - 2},-48Z" fill="${roof}" ${S(2.2)}/>` +
      `<path d="M${x + 1.4},-21 H${x + len - 1.4}" stroke="#3a2a1a" stroke-width="1.4" opacity=".35"/><path d="M${x + 4},-46 H${x + len - 4}" stroke="#fffaf0" stroke-width="1.6" opacity=".35" stroke-linecap="round"/>` +
      `<rect x="${x + 3}" y="-19" width="${len - 6}" height="7" rx="2" fill="#3a2a1a" opacity=".14"/>${w}${extra}` +
      buffer(x, -1) + wheel(x + 14, -6, 7) + wheel(x + len - 14, -6, 7) + `<rect x="${x + len}" y="-20" width="8" height="5" fill="#5a4a46"/>`;
  };
  function train(id, api) {
    if (id === "express") return coach(0, 64, "#7fb6e8", "#5f97cf", "#fffdf8") + coach(72, 64, "#7fb6e8", "#5f97cf", "#fffdf8") +
      `<path d="M144,-10 V-48 H176 C196,-48 208,-30 208,-10Z" fill="#5f97cf" ${S(2.4)}/><path d="M178,-44 C192,-42 200,-34 202,-26 H180Z" fill="#fffdf8" ${S(1.8)}/>` +
      `<path d="M144,-26 H206" stroke="#ffe08a" stroke-width="4"/><circle cx="204" cy="-16" r="3.5" fill="#ffe08a" ${S(1.6)}/>` +
      `<rect x="150" y="-44" width="12" height="16" rx="2" fill="none" stroke="#3e4f72" stroke-width="1.4"/><path d="M146,-14 H206" stroke="#3e4f72" stroke-width="1.4"/>` +
      [20, 92].map((d) => `<rect x="${d + 30}" y="-44" width="7" height="30" rx="1.6" fill="none" stroke="#5f97cf" stroke-width="1.4"/>`).join("") + wheel(158, -6, 7) + wheel(190, -6, 7);
    if (id === "toy") return [0, 1].map((i) => `<rect x="${i * 50}" y="-40" width="42" height="28" rx="5" fill="${["#ffd24d", "#7cc58f"][i]}" ${S(2.4)}/><rect x="${i * 50 + 6}" y="-56" width="30" height="16" rx="4" fill="${["#ff7f9c", "#7fb6e8"][i]}" ${S(2.2)}/>` +
      wheel(i * 50 + 11, -8, 8, "#fffdf8") + wheel(i * 50 + 31, -8, 8, "#fffdf8") + `<rect x="${i * 50 + 42}" y="-22" width="8" height="5" fill="#5a4a46"/>`).join("") +
      `<rect x="100" y="-40" width="64" height="28" rx="6" fill="#e5534b" ${S(2.4)}/><rect x="100" y="-66" width="30" height="28" rx="4" fill="#7fb6e8" ${S(2.4)}/><rect x="106" y="-60" width="18" height="12" rx="3" fill="#fffdf8" ${S(1.6)}/>` +
      `<path d="M146,-40 V-60 H158 V-40" fill="#ffd24d" ${S(2.2)}/><rect x="143" y="-66" width="18" height="7" rx="3" fill="#ffd24d" ${S(2)}/>` + wheel(114, -9, 9, "#fffdf8") + wheel(146, -9, 9, "#fffdf8") +
      `<circle cx="168" cy="-24" r="4" fill="#ffe08a" ${S(1.6)}/>`;
    if (id === "mail") return coach(0, 74, "#5fa877", "#3f8a5c", "#fffdf8", `<rect x="22" y="-40" width="30" height="20" rx="2" fill="#fffdf8" ${S(1.8)}/><path d="M22,-40 L37,-29 L52,-40" fill="none" ${S(1.8)}/>`.replace(/<rect x="10"[^>]*\/>|<rect x="32"[^>]*\/>|<rect x="54"[^>]*\/>/g, "")) +
      `<rect x="82" y="-48" width="70" height="38" rx="8" fill="#e5534b" ${S(2.4)}/><path d="M84,-44 H150" stroke="#fffaf0" stroke-width="1.6" opacity=".35" stroke-linecap="round"/>` +
      `<path d="M83,-18 H151" stroke="#d4a843" stroke-width="3"/><rect x="88" y="-42" width="12" height="24" rx="2" fill="none" stroke="#8a3e32" stroke-width="1.4"/><rect x="134" y="-42" width="12" height="24" rx="2" fill="none" stroke="#8a3e32" stroke-width="1.4"/>` +
      `<rect x="104" y="-42" width="26" height="22" rx="3" fill="#efe4cc" ${S(1.4)}/>${heart(117, -31, 1.2, "#e5534b")}` + buffer(82, -1) + wheel(96, -6, 7) + wheel(138, -6, 7) + `<rect x="152" y="-20" width="8" height="5" fill="#5a4a46"/>` +
      `<path d="M160,-10 V-50 H184 C198,-50 204,-36 204,-10Z" fill="#3f8a5c" ${S(2.4)}/><rect x="166" y="-44" width="16" height="14" rx="3" fill="#fffdf8" ${S(1.8)}/>` +
      `<path d="M161,-24 H203" stroke="#d4a843" stroke-width="3"/><path d="M204,-18 h4 M204,-13 h4" stroke="${INK}" stroke-width="1.6"/>` + wheel(172, -6, 7) + wheel(194, -6, 7);
    if (id === "tram") return `<path d="M60,-62 L80,-84 M100,-62 L80,-84" fill="none" ${S(2.4)}/><path d="M20,-84 H190" stroke="${INK}" stroke-width="2"/>` +
      `<rect x="10" y="-62" width="180" height="52" rx="12" fill="#ffd24d" ${S(2.6)}/><path d="M14,-34 H186" stroke="#e5534b" stroke-width="5"/>` +
      [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${22 + i * 27}" y="-56" width="20" height="18" rx="4" fill="#fffdf8" ${S(1.8)}/>`).join("") +
      `<path d="M18,-59 H182" stroke="#fffaf0" stroke-width="1.8" opacity=".35" stroke-linecap="round"/><rect x="14" y="-26" width="172" height="12" rx="3" fill="#3a2a1a" opacity=".12"/><path d="M12,-16 H188" stroke="#3a2a1a" stroke-width="1.4" opacity=".35"/>` +
      `<rect x="92" y="-30" width="18" height="20" rx="2" fill="#fff1d6" ${S(1.8)}/><rect x="95" y="-28" width="12" height="7" rx="1.4" fill="#a9c4cc" ${S(1)}/><circle cx="106" cy="-18" r="1" fill="#b88f35"/>` +
      buffer(10, -1) + buffer(190, 1) + wheel(40, -6, 7) + wheel(160, -6, 7) + `<circle cx="186" cy="-20" r="3.5" fill="#fffdf8" ${S(1.4)}/><circle cx="186" cy="-20" r="5" fill="none" stroke="#b88f35" stroke-width="1.2"/>`;
    if (id === "sleeper") {
      const winS = (x) => `<rect x="${x}" y="-40" width="15" height="14" rx="4" fill="#ffe08a" ${S(1.8)}/>`;
      const blinds = (x0) => [0, 1].map((i) => `<path d="M${x0 + 10 + i * 22},-38 H${x0 + 25 + i * 22}" stroke="#8a5a7a" stroke-width="4"/><path d="M${x0 + 10 + i * 22},-35.4 H${x0 + 25 + i * 22}" stroke="${INK}" stroke-width=".8"/>`).join("") +
        `<path d="M${x0 + 2},-23 H${x0 + 64}" stroke="#d4a843" stroke-width="2"/>`;
      return coach(0, 66, "#4e5a9c", "#3a4580", "#ffe08a", blinds(0)) + coach(74, 66, "#4e5a9c", "#3a4580", "#ffe08a", blinds(74)) +
        star(33, -54, 4.5, "#ffe08a") + moon(107, -54, 5, "#ffe08a") +
        `<path d="M148,-10 V-50 H174 C194,-50 206,-32 206,-10Z" fill="#3a4580" ${S(2.4)}/><rect x="156" y="-44" width="16" height="14" rx="3" fill="#ffe08a" ${S(1.8)}/>` +
        `<path d="M149,-24 H205" stroke="#d4a843" stroke-width="2"/><circle cx="201" cy="-17" r="3" fill="#ffe08a" ${S(1.4)}/>` + wheel(160, -6, 7) + wheel(192, -6, 7) + winS(-100).slice(0, 0);
    }
    // steam: a rosy engine with a tall chimney and puffs, pulling a butter coach and a mint coach
    return coach(0, 60, "#a8dcbc", "#7cc58f", "#fffdf8") + coach(68, 60, "#ffe08a", "#f2c75a", "#fffdf8") +
      `<rect x="136" y="-44" width="44" height="34" rx="6" fill="#ff7f9c" ${S(2.4)}/><rect x="136" y="-64" width="30" height="24" rx="4" fill="#e5534b" ${S(2.4)}/><rect x="142" y="-58" width="16" height="12" rx="3" fill="#fffdf8" ${S(1.6)}/>` +
      `<path d="M168,-44 V-62 H178 V-44" fill="#5a4a46" ${S(2.2)}/><rect x="165" y="-68" width="16" height="7" rx="3" fill="#5a4a46" ${S(2)}/><path d="M180,-14 L196,-6 H180Z" fill="#ffd24d" ${S(2)}/>` +
      wheel(150, -8, 9) + wheel(172, -7, 7) +
      [[173, -73, 3.4], [174.5, -80, 4.2], [176.5, -88.5, 5]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#e6e2da" stroke="#b8b0a4" stroke-width=".8"/>`).join("") +   // steam rising off the funnel, seen even with motion turned off
      // (picky run2 review: the old drifting puffs were cream clouds and read as sky clouds) they are steam now, matching the stack
      `<g class="${anim(api, "st-puff")}">${[[172, -98, 5.4], [165, -107, 6.4]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#e6e2da" stroke="#b8b0a4" stroke-width=".8"/>`).join("")}</g>`;
  }

  // ---------- the travel poster on the booth (drawn in a 74 x 100 box at 0,0) ----------
  const POSTERS = [
    { id: "sea", name: "By the Sea", band: "#7fb6e8" }, { id: "hills", name: "Snowy Peaks", band: "#5fa877" }, { id: "fair", name: "The Big Top", band: "#9e3a48" },
    { id: "blimp", name: "Blimp Day", band: "#ffd24d" }, { id: "castle", name: "Castle Trip", band: "#cdb8ef" }, { id: "lanterns", name: "Lantern Night", band: "#e5534b" },
  ];
  function poster(id) {
    let p = "";
    if (id === "sea") p = `<rect width="74" height="80" fill="#bfe6f5"/><circle cx="54" cy="22" r="10" fill="#ffe08a" ${S(1.8)}/><path d="M0,52 C12,48 24,56 37,52 C50,48 62,56 74,52 V80 H0Z" fill="#7fb6e8" ${S(1.8)}/>` +
      `<path d="M20,50 H44 L40,58 H24Z" fill="#ff7f9c" ${S(1.6)}/><path d="M32,50 V32 L44,46Z" fill="#fffdf8" ${S(1.6)}/><path d="M0,66 C12,62 24,70 37,66 C50,62 62,70 74,66" fill="none" stroke="#fffdf8" stroke-width="2.4"/>`;
    else if (id === "hills") p = `<rect width="74" height="80" fill="#d8eefc"/><path d="M-4,70 L24,24 L46,58 L58,40 L80,70Z" fill="#9db7d6" ${S(1.8)}/><path d="M16,37 L24,24 L32,37 L27,34 L24,38 L20,34Z" fill="#fffdf8" ${S(1.4)}/><path d="M52,49 L58,40 L64,49 Z" fill="#fffdf8" ${S(1.4)}/>` +
      `<path d="M0,64 C20,58 50,62 74,60 V80 H0Z" fill="#7cc58f" ${S(1.8)}/><path d="M14,72 L20,60 L26,72Z M50,74 L56,62 L62,74Z" fill="#3f8a5c" ${S(1.4)}/>`;
    else if (id === "fair") p = `<rect width="74" height="80" fill="#fff1d6"/><path d="M10,70 V40 L37,16 L64,40 V70Z" fill="#fffdf8" ${S(1.8)}/><path d="M10,40 L37,16 L24,40Z M37,16 L50,40 H64Z" fill="#ff7f9c" ${S(1.6)}/>` +
      `<path d="M37,16 V8 L46,11 L37,14" fill="#ffd24d" ${S(1.4)}/><path d="M30,70 V56 C30,50 44,50 44,56 V70Z" fill="#e5534b" ${S(1.6)}/><path d="M0,72 H74 V80 H0Z" fill="#9fd68f"/>`;
    else if (id === "blimp") p = `<rect width="74" height="80" fill="#bfe6f5"/>${cloud(8, 62, .9)}${cloud(44, 30, .8)}<ellipse cx="38" cy="44" rx="26" ry="12" fill="#ffd24d" ${S(1.8)}/>` +
      `<path d="M12,44 L4,36 V52Z" fill="#ff7f9c" ${S(1.6)}/><rect x="30" y="56" width="14" height="7" rx="2" fill="#ff7f9c" ${S(1.6)}/><path d="M20,44 H56" stroke="#fffdf8" stroke-width="2.4"/>`;
    else if (id === "castle") p = `<rect width="74" height="80" fill="#e8f4fb"/><path d="M0,66 C20,60 50,64 74,62 V80 H0Z" fill="#9fd68f" ${S(1.8)}/><rect x="18" y="34" width="38" height="32" fill="#ffd3dd" ${S(1.8)}/>` +
      `<rect x="10" y="26" width="12" height="40" fill="#ffc2cf" ${S(1.8)}/><rect x="52" y="26" width="12" height="40" fill="#ffc2cf" ${S(1.8)}/><path d="M8,26 L16,12 L24,26Z M50,26 L58,12 L66,26Z" fill="#cdb8ef" ${S(1.6)}/>` +
      `<path d="M31,66 V54 C31,48 43,48 43,54 V66Z" fill="#d99a5c" ${S(1.6)}/>`;
    else p = `<rect width="74" height="80" fill="#4e5a9c"/>${star(12, 14, 3.5, "#ffe08a")}${star(62, 20, 3, "#ffe08a")}` +
      [[22, 40, "#ff9f5a"], [50, 30, "#ffd24d"], [38, 56, "#ff7f9c"]].map(([x, y, c]) => `<path d="M${x},${y - 14} V${y - 9}" stroke="#fffdf8" stroke-width="1.4"/><rect x="${x - 8}" y="${y - 9}" width="16" height="18" rx="7" fill="${c}" ${S(1.6)}/><path d="M${x - 8},${y} H${x + 8}" stroke="${INK}" stroke-width="1.2" opacity=".5"/>`).join("") +
      `<path d="M0,70 C20,66 50,68 74,66 V80 H0Z" fill="#3e7a62"/>`;
    return p;
  }
  const posterArt = (o, x, y, api) => { const id = api.uid("po"); return `<defs><clipPath id="${id}"><rect x="0" y="0" width="74" height="80"/></clipPath></defs>` +
    `<g transform="translate(${x} ${y})"><rect x="-5" y="-5" width="84" height="110" rx="3" fill="#fffdf8" ${S(2.4)}/><g clip-path="url(#${id})">${poster(o.id)}</g><rect width="74" height="80" fill="none" ${S(1.8)}/>` +
    `<rect x="0" y="84" width="74" height="14" rx="3" fill="${o.band}" ${S(1.8)}/>${[0, 1, 2].map((i) => `<rect x="${12 + i * 18}" y="89" width="12" height="4" rx="2" fill="#fffdf8"/>`).join("")}</g>`; };

  // ---------- the suitcase and its luggage tag ----------
  const BAGS = [
    { id: "cherry", name: "Cherry & Heart", body: "#ef6f7e", band: "#cf5262", tag: "#fff1d6", icon: "heart" },
    { id: "mint", name: "Mint & Star", body: "#a8dcbc", band: "#7cc58f", tag: "#ffe08a", icon: "star" },
    { id: "butter", name: "Butter & Daisy", body: "#ffd46b", band: "#e0a93a", tag: "#a9d4f5", icon: "daisy" },
    { id: "sky", name: "Sky & Cloud", body: "#7fb6e8", band: "#5f97cf", tag: "#fffdf8", icon: "cloud" },
    { id: "plum", name: "Plum & Moon", body: "#9d86d8", band: "#7f69bd", tag: "#fff1d6", icon: "moon" },
    { id: "leather", name: "Old Leather", body: "#b5794a", band: "#8a5a36", tag: "#ffc2cf", icon: "train" },
  ];
  const tagIcon = (icon, x, y) => icon === "heart" ? heart(x, y, 1.1, "#ff7f9c") : icon === "star" ? star(x, y, 6, "#ff9f5a") : icon === "daisy" ? daisy(x, y, .9, "#fffdf8", "#ffd24d") + `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${INK}" stroke-width="0"/>`
    : icon === "cloud" ? cloud(x - 8, y + 3, .55, "#bfe6f5") : icon === "moon" ? moon(x, y, 6, "#ffe08a")
      : `<rect x="${x - 7}" y="${y - 5}" width="14" height="8" rx="2" fill="#e5534b" ${S(1.4)}/><circle cx="${x - 4}" cy="${y + 4}" r="2" fill="${INK}"/><circle cx="${x + 4}" cy="${y + 4}" r="2" fill="${INK}"/>`;
  // a suitcase standing on y, its left edge at x
  function suitcase(o, x, y, api, k = 1) {
    const L = "#6a4630";   // the leather of the straps, corners and handle
    let b = `<g transform="translate(${x} ${y}) scale(${k})">` +
      // the leather handle on two brass mounts
      `<path d="M27,-74 V-84 C27,-91 53,-91 53,-84 V-74" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M27,-74 V-84 C27,-90 53,-90 53,-84 V-74" fill="none" stroke="${L}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<rect x="22" y="-79" width="10" height="5" rx="1" fill="#c9a050" ${S(1.3)}/><rect x="48" y="-79" width="10" height="5" rx="1" fill="#c9a050" ${S(1.3)}/>` +
      // the case, its lid seam, stitched piping
      `<rect x="0" y="-76" width="80" height="70" rx="6" fill="${o.body}" ${S(2.4)}/><rect x="70" y="-74" width="8" height="66" rx="3" fill="#3a2a1a" opacity=".12"/>` +
      `<path d="M2,-62 H78" stroke="#3a2a1a" stroke-opacity=".3" stroke-width="1.4"/><rect x="4" y="-72" width="72" height="62" rx="4" fill="none" stroke="#efe4cc" stroke-opacity=".5" stroke-width="1" stroke-dasharray="2.4 2"/>` +
      // leather corner caps, each with two rivets
      [[0, -76, 1, 1], [80, -76, -1, 1], [0, -6, 1, -1], [80, -6, -1, -1]].map(([cx, cy, dx, dy]) => `<path d="M${cx},${cy + dy * 13} V${cy + dy * 5} Q${cx},${cy} ${cx + dx * 5},${cy} H${cx + dx * 13} Q${cx + dx * 7},${cy + dy * 7} ${cx},${cy + dy * 13}Z" fill="${L}" ${S(1.4)}/>` +
        `<circle cx="${cx + dx * 4}" cy="${cy + dy * 8}" r="1" fill="#c9a050"/><circle cx="${cx + dx * 8}" cy="${cy + dy * 4}" r="1" fill="#c9a050"/>`).join("");
    // two leather straps, each through a brass buckle with its prong, the strap end tucked through a keeper
    [18, 54].forEach((sx) => { b += `<rect x="${sx}" y="-76" width="9" height="70" fill="${L}" ${S(1.6)}/><path d="M${sx + 1.6},-74 V-8 M${sx + 7.4},-74 V-8" stroke="#a8743f" stroke-width=".8" stroke-dasharray="2 1.6"/>` +
      `<rect x="${sx - 2}" y="-44" width="13" height="10" rx="1.4" fill="none" stroke="${INK}" stroke-width="3.4"/><rect x="${sx - 2}" y="-44" width="13" height="10" rx="1.4" fill="none" stroke="#c9a050" stroke-width="1.8"/>` +
      `<path d="M${sx + 4.5},-44 V-35" stroke="#c9a050" stroke-width="1.4"/><circle cx="${sx + 4.5}" cy="-28" r="1.2" fill="#3a2a1a"/><circle cx="${sx + 4.5}" cy="-22" r="1.2" fill="#3a2a1a"/><rect x="${sx - 1}" y="-56" width="11" height="4" fill="${L}" ${S(1.1)}/>`; });
    // the brass clasps on the lid, little feet studs
    b += [8, 66].map((cx) => `<rect x="${cx}" y="-66" width="6" height="8" rx="1" fill="#c9a050" ${S(1.2)}/><circle cx="${cx + 3}" cy="-61" r="1" fill="#8a6a2a"/>`).join("") +
      `<rect x="6" y="-6" width="8" height="4" rx="1.6" fill="#4a3a30" ${S(1.1)}/><rect x="66" y="-6" width="8" height="4" rx="1.6" fill="#4a3a30" ${S(1.1)}/>`;
    // the luggage tag tied to the handle by a string loop, swinging a little: a reinforced hole, an address, the icon
    b += `<g class="${anim(api, "st-tag")}"><path d="M40,-87 C39,-80 44,-72 50,-64" fill="none" stroke="#efe4cc" stroke-width="1.4"/><path d="M40,-87 C42,-80 47,-72 50,-64" fill="none" stroke="#a89a84" stroke-width=".8"/>` +
      `<g transform="rotate(-12 58 -50)"><path d="M46,-64 H72 V-34 H46 L41,-49Z" fill="${o.tag}" ${S(1.8)}/><circle cx="48" cy="-49" r="3.2" fill="#c9a050" ${S(1.1)}/><circle cx="48" cy="-49" r="1.3" fill="#3a2a1a"/>` +
      `<path d="M54,-39 H69 M54,-36.4 H65" stroke="#7a4e32" stroke-opacity=".45" stroke-width=".9"/>${tagIcon(o.icon, 62, -52)}</g></g></g>`;
    return b;
  }


  // a real friend sits on the bench (their own Dress-Up Closet art; plushies are for the cozy spots)
  const TRAVELLERS = [
    { id: "mabel", name: "Mabel", bg: "#ffd3dd" }, { id: "lion", name: "Lion", bg: "#ffe3a3" }, { id: "capy", name: "Capy", bg: "#bfe6f5" },
    { id: "snowpig", name: "Snowball", bg: "#c6ebd3" }, { id: "hazel", name: "Hazel", bg: "#ffe0c2" }, { id: "jingles", name: "Jingles", bg: "#e0d4f7" },
    { id: "cheese", name: "Cheese", bg: "#fff1b8" }, { id: "skunky", name: "Skunky", bg: "#d8eefc" },
    { id: "typhoon", name: "Typhoon", bg: "#c9efe9" },
  ];
  // the bench takes EVERY friend in the closet (window.CAST, loaded after the room opens): the ones above first (the
  // first is the default), then everyone else in closet order on a soft colour, so a new friend needs no edit here
  const TRAVELLER_BGS = ["#ffd3dd", "#ffe3a3", "#bfe6f5", "#c6ebd3", "#ffe0c2", "#e0d4f7", "#fff1b8", "#d8eefc", "#c9efe9"];
  function travellerOptions() {
    const have = {}, nm = {};
    TRAVELLERS.forEach((t) => { have[t.id] = 1; });
    R.plushOptions().forEach((o) => { nm[o.id] = o.name; });
    const rest = Object.keys(window.CAST || {}).filter((id) => !have[id]);
    return TRAVELLERS.concat(rest.map((id, i) => ({ id, name: nm[id] || id.charAt(0).toUpperCase() + id.slice(1), bg: TRAVELLER_BGS[i % TRAVELLER_BGS.length] })));
  }
  // every plushie (house/js/plushies.js, automatically) can come along (Jaime: people might want one that isn't a favourite, and be confused if it
  // wasn't there), so any friend can have their own matching plushie beside them
  const PLUSHIES = [
    { id: "lion", name: "Lion" }, { id: "baba", name: "Baba" }, { id: "jingles", name: "Jingles" }, { id: "cheese", name: "Cheese" },
    { id: "skunky", name: "Skunky" }, { id: "snowpig", name: "Snowball" }, { id: "mabel", name: "Mabel" }, { id: "capy", name: "Capy" },
    { id: "hazel", name: "Hazel" }, { id: "leelee", name: "Leelee" }, { id: "tumble", name: "Tumble" }, { id: "snowball", name: "Pudding" },
    { id: "pepper", name: "Pepper" }, { id: "pip", name: "Pip" }, { id: "luigi", name: "Luigi" }, { id: "daisy", name: "Daisy" },
    { id: "lenteja", name: "Lenteja" }, { id: "gator", name: "Pickle" }, { id: "camel", name: "Camel" },
    { id: "blueberry", name: "Blueberry" }, { id: "typhoon", name: "Typhoon" },
  ];
  const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, "");

  // ---------- the blimp in the window: Breezy Blimp's own smiling blimp, in colourways ----------
  const BLIMPS = [
    { id: "breezy", name: "Breezy", body: "#d98a6a", fin: "#7fa3a0", trim: "#efe4cc" },
    { id: "town", name: "Town Star", body: "#a3b58e", fin: "#d98a6a", trim: "#d4a843", motif: "star" },
    { id: "sunny", name: "Mustard", body: "#d4a843", fin: "#c98478", trim: "#efe4cc", motif: "heart" },
    { id: "sky", name: "Dusty Blue", body: "#7d97b5", fin: "#d4a843", trim: "#efe4cc", motif: "cloud" },
    { id: "moon", name: "Moonlight", body: "#8a5a7a", fin: "#4f6688", trim: "#d4a843", motif: "moon" },
    { id: "rosy", name: "Madder Rose", body: "#c98478", fin: "#a3b58e", trim: "#efe4cc", motif: "flower" },
  ];
  // centred on (0,0), facing right; the same fins, propeller, gondola and smile as the game's blimp (1 = 34 long)
  function blimp(o, k) {
    const O = INK, fin = o.fin, trim = o.trim;
    const finPath = (q) => `<path d="M-7 ${-5.5 * q}L-13.5 ${-10.2 * q}Q-16.6 ${-11.4 * q} -16.6 ${-8.4 * q}L-15.5 ${-2.5 * q}Z" fill="${fin}" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>`;
    const m = o.motif === "star" ? star(-9.5, 0, 2.6, "#ffe08a") : o.motif === "heart" ? heart(-9.5, -.4, .42, "#ff7f9c")
      : o.motif === "cloud" ? `<path d="M-12.5,1.6 c-1.6,0 -1.6,-2.4 0,-2.4 c.3,-1.8 3.2,-1.8 3.6,-.4 c1.6,-.4 2.6,1.2 1.6,2.8Z" fill="#fffdf8"/>`
      : o.motif === "moon" ? `<path d="M-9,-3 c-2.6,0 -3.6,2 -3.6,3 c0,2 1.8,3.2 3.8,3 c-1.4,-.4 -2.4,-1.6 -2.4,-3 c0,-1.4 1,-2.6 2.2,-3Z" fill="#ffe08a"/>`
      : o.motif === "flower" ? daisy(-9.5, 0, .42, "#fffdf8", "#ffd24d") : "";
    return `<g transform="scale(${k})">` + finPath(1) + finPath(-1) +
      `<rect x="-17.4" y="-1.3" width="6" height="2.6" rx="1.3" fill="${fin}" stroke="${O}" stroke-width="1.1"/><path d="M-17.4 0H-19.6" stroke="${O}" stroke-width=".7"/>` +
      `<ellipse cx="-20" cy="-2.6" rx="1" ry="2.6" fill="${trim}" stroke="${O}" stroke-width=".9"/><ellipse cx="-20" cy="2.6" rx="1" ry="2.6" fill="${trim}" stroke="${O}" stroke-width=".9"/><circle cx="-20" cy="0" r=".9" fill="${O}"/>` +
      `<rect x="-5" y="5" width="11" height="5" rx="2.2" fill="${trim}" stroke="${O}" stroke-width="1"/>` + [-2.2, .5, 3.2].map((x) => `<circle cx="${x}" cy="7.9" r=".95" fill="${fin}"/>`).join("") +
      `<ellipse cx="0" cy="0" rx="14" ry="7" fill="${o.body}" stroke="${O}" stroke-width="1.15"/><path d="M-4 -6.4Q-6 0 -4 6.4" fill="none" stroke="${trim}" stroke-width="1.8"/>` + m +
      `<ellipse cx="6.4" cy="-1" rx=".9" ry="1.35" fill="${O}"/><ellipse cx="10.2" cy="-1" rx=".9" ry="1.35" fill="${O}"/>` +
      `<ellipse cx="5" cy="2" rx="1.5" ry=".9" fill="#ffb0c0"/><path d="M7.4 1.6q.9 1 1.8 0" fill="none" stroke="${O}" stroke-width=".6" stroke-linecap="round"/></g>`;
  }

  // ---------- the ticket booth: wood tones and paints, each with its own trim ----------
  const BOOTHS = [
    { id: "walnut", name: "Walnut & Brass", wood: "#8a5a3a", dark: "#5a3a26", trim: "#c9a050", line: "#5a3a26" },
    { id: "oak", name: "Honey Oak", wood: "#c48e58", dark: "#8a5a3a", trim: "#d8a874", line: "#8a5a3a" },
    { id: "green", name: "Railway Green", wood: "#4f7a45", dark: "#3e6238", trim: "#c9a050", line: "#3e6238" },
    { id: "red", name: "Station Red", wood: "#b85a4a", dark: "#8a3e32", trim: "#efe4cc", line: "#8a3e32" },
    { id: "teal", name: "Teal & Cream", wood: "#6a8e8b", dark: "#4f6e6b", trim: "#ece0c4", line: "#4f6e6b" },
    { id: "olive", name: "Olive & Linen", wood: "#8f9a63", dark: "#6a7448", trim: "#ece0c4", line: "#6a7448" },
  ];

  // ---------- walls (each with its own dado below the rail) and floors ----------
  const SWALLS = [
    { id: "teal", name: "Dusty Teal", kind: "paint", base: "#7fa3a0", dado: "#8a5a3a" },
    { id: "sage", name: "Sage Sprigs", kind: "paper", base: "#a3af8b", a: "#b9c4a0", motif: "leaves", dado: "#74482d" },
    { id: "ochre", name: "Ochre Plaster", kind: "paint", base: "#d9b878", dado: "#7b8653" },
    { id: "linen", name: "Linen Florals", kind: "paper", base: "#ece0c4", a: "#dccfae", motif: "flowers", dado: "#4f7a45" },
    { id: "brick", name: "Old Brick", kind: "brick", base: "#bdb09a", a: "#b87048", dado: "#5e6840" },
    { id: "stone", name: "Old Stone", kind: "stone", base: "#8f8270", a: "#a89a84", b: "#8f8270", dado: "#4f6e6b" },
  ];
  const SFLOORS = [
    { id: "oak", name: "Oak Boards", kind: "boards", a: "#c48e58", b: "#a8743f" },
    { id: "terra", name: "Terracotta Tiles", kind: "tiles", a: "#d98a6a", b: "#c47658" },
    { id: "flags", name: "Flagstones", kind: "flags", a: "#8d98a2", b: "#7c8791" },
    { id: "walnut", name: "Walnut Boards", kind: "boards", a: "#8a5a3a", b: "#74482d" },
    { id: "weathered", name: "Weathered Boards", kind: "boards", a: "#a89a84", b: "#8f8270" },
    { id: "moss", name: "Moss Tiles", kind: "tiles", a: "#a3b58e", b: "#8fa07a" },
  ];

  // the framed route map on the booth (Jaime: "a framed route map or timetable board with real detail"): the line runs
  // from the Station to the five stops; the poster pick's stop gets a pin flag in its colour
  const STOPS = { sea: [64, 30], hills: [20, 30], fair: [30, 54], castle: [58, 60], lanterns: [16, 74], blimp: [70, 72] };
  const LM_AT = { sea: [75, 44], hills: [15, 44], fair: [13, 57], castle: [45, 64], lanterns: [16, 90], blimp: [73, 60] };   // where each landmark sits
  const LANDMARK = {
    sea: (x, y) => `<path d="M${x - 2},${y + 3} L${x - 1.4},${y - 6} H${x + 1.4} L${x + 2},${y + 3}Z" fill="#efe4cc" stroke="${INK}" stroke-width=".8"/><path d="M${x - 1.7},${y - 1} H${x + 1.7} M${x - 1.9},${y + 1.4} H${x + 1.9}" stroke="#b85a4a" stroke-width="1.1"/><rect x="${x - 1.6}" y="${y - 8.4}" width="3.2" height="2.4" fill="#e0b860" stroke="${INK}" stroke-width=".7"/>`,
    hills: (x, y) => `<path d="M${x - 5},${y + 3} L${x},${y - 5} L${x + 5},${y + 3}Z" fill="#8f98a2" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/><path d="M${x - 2},${y - 1.8} L${x},${y - 5} L${x + 2},${y - 1.8} L${x + 1},${y - 1} L${x},${y - 2} L${x - 1},${y - 1}Z" fill="#f5ecd6"/>`,
    fair: (x, y) => `<path d="M${x - 4.4},${y + 3} V${y - 1} L${x},${y - 5} L${x + 4.4},${y - 1} V${y + 3}Z" fill="#efe4cc" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/><path d="M${x - 1.4},${y + 3} V${y - 3.4} M${x + 1.4},${y + 3} V${y - 3.4}" stroke="#c96a5a" stroke-width="1.1"/><path d="M${x},${y - 5} V${y - 7.4} l2,.8 -2,.8" fill="#c96a5a" stroke="#c96a5a" stroke-width=".5"/>`,
    castle: (x, y) => `<path d="M${x - 3},${y + 3} V${y - 4} H${x - 1.8} V${y - 5.4} H${x - .6} V${y - 4} H${x + .6} V${y - 5.4} H${x + 1.8} V${y - 4} H${x + 3} V${y + 3}Z" fill="#d9c8ae" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/><path d="M${x - .8},${y + 3} V${y + .6} a.8,.8 0 0 1 1.6,0 V${y + 3}Z" fill="#74482d"/>`,
    lanterns: (x, y) => `<path d="M${x},${y - 6.4} V${y - 4.4}" stroke="${INK}" stroke-width=".7"/><ellipse cx="${x}" cy="${y - 1}" rx="3" ry="3.6" fill="#c96a5a" stroke="${INK}" stroke-width=".8"/><path d="M${x},${y - 4.4} V${y + 2.4}" stroke="#e0b860" stroke-width=".7"/><rect x="${x - 1.6}" y="${y + 2.4}" width="3.2" height="1.2" fill="#74482d"/>`,
    blimp: (x, y) => `<ellipse cx="${x}" cy="${y - 2}" rx="5.4" ry="2.8" fill="#d98a6a" stroke="${INK}" stroke-width=".8"/><path d="M${x + 4.6},${y - 2} l2,-2 v4Z" fill="#7fa3a0" stroke="${INK}" stroke-width=".6"/><rect x="${x - 1.6}" y="${y + .8}" width="3.2" height="1.6" fill="#74482d"/>`,
  };
  function routeMap(o, x, y) {
    const st = [40, 86], pin = STOPS[o.id] || STOPS.sea;
    let m = `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="84" height="100" fill="#8a5a3a" ${S(1.8)}/><rect x="4" y="4" width="76" height="92" fill="#efe4cc" ${S(1)}/>` +
      `<rect x="4" y="4" width="76" height="12" fill="#4f6688"/><text x="42" y="13.4" text-anchor="middle" font-size="7.4" font-weight="900" font-family="ui-rounded, Nunito, system-ui, sans-serif" fill="#efe4cc" letter-spacing=".6">RAILWAY MAP</text>` +
      // the sea on the right with a wave or two, the land's hills, a forest, a river
      `<path d="M58,16 C70,30 64,44 78,52 L80,16Z" fill="#a9bfd2"/><path d="M66,26 q3,-2 6,0 M70,38 q3,-2 6,0" fill="none" stroke="#7d97b5" stroke-width="1"/>` +
      `<path d="M8,34 C14,28 22,28 28,34" fill="none" stroke="#8fa07a" stroke-width="1.4"/><path d="M10,38 C16,32 26,32 32,38" fill="none" stroke="#a3b58e" stroke-width="1.2"/>` +
      [[46, 40], [51, 43], [47, 46]].map(([a, b]) => `<path d="M${a},${b} l3,-6 l3,6Z" fill="#6e9a52"/>`).join("") +
      `<path d="M8,64 C20,60 26,70 36,66 C46,62 50,74 60,72" fill="none" stroke="#a9bfd2" stroke-width="2"/>`;
    // the track: a line of ties from the Station to every stop
    const path = (a) => `M${st[0]},${st[1]} Q${(st[0] + a[0]) / 2 + 6},${(st[1] + a[1]) / 2} ${a[0]},${a[1]}`;
    Object.keys(STOPS).forEach((k) => { m += `<path d="${path(STOPS[k])}" fill="none" stroke="#4a4a48" stroke-width="1.6"/><path d="${path(STOPS[k])}" fill="none" stroke="#efe4cc" stroke-width=".8" stroke-dasharray="1.5 2"/>`; });
    // your route drawn over the others in its own colour, so each map shows where you're going at a glance
    m += `<path d="${path(pin)}" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/><path d="${path(pin)}" fill="none" stroke="${o.band}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="${path(pin)}" fill="none" stroke="#fffdf8" stroke-width=".9" stroke-dasharray="1.5 2"/>`;
    // (picky run2: "the stops are bare circles") every stop has its landmark: a lighthouse by the sea, a snowy peak, the
    // big top, a castle tower, a paper lantern, a little blimp; each set beside its stop clear of the rings, nodes and flags
    Object.keys(STOPS).forEach((k) => { const [a, b] = STOPS[k]; m += `<circle cx="${a}" cy="${b}" r="2.6" fill="#f5ecd6" ${S(1)}/>` + LANDMARK[k](...LM_AT[k]); });
    m += `<rect x="${st[0] - 5}" y="${st[1] - 4}" width="10" height="7" fill="#b85a4a" ${S(1)}/>` +
      `<circle cx="${pin[0]}" cy="${pin[1]}" r="5.6" fill="none" stroke="${o.band}" stroke-width="2.4"/>` + `<path d="M${pin[0]},${pin[1]} V${pin[1] - 11}" stroke="#4a4a48" stroke-width="1.2"/><path d="M${pin[0]},${pin[1] - 11} L${pin[0] + 8},${pin[1] - 8.5} L${pin[0]},${pin[1] - 6}Z" fill="${o.band}" ${S(.9)}/>` +
      // a little compass rose and brass corner pins
      `<g transform="translate(70 84)"><path d="M0,-6 L1.6,0 L0,6 L-1.6,0Z" fill="#b85a4a"/><path d="M-6,0 L0,1.6 L6,0 L0,-1.6Z" fill="#7a4e32"/></g>` +
      [[4, 4], [80, 4], [4, 96], [80, 96]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="#c9a050" ${S(.8)}/>`).join("") + `</g>`;
    return m;
  }
  // the conductor: Choo-Choo Circuit's own conductor bear, built by that game's house mascot kit (slitherlink/js/mascot-kit.js,
  // loaded with the room), so he stands on the same house body as Snowball and the rest of the cast, at house body size:
  // the house eyes with their cream rings and white highlights, the kit's outline weight, his head drawn over his body
  // with the chin line, the striped conductor's cap and the red neckerchief knotted at the side, a ticket in his paw.
  // Here he also wears a navy waistcoat with brass buttons, open at the front so his round belly shows, and smiles hello.
  // cx: his middle; top: the top of his cap; k: the scale (0.5 = the friend on the bench, the house size in this room)
  const VEST = `<path d="M50,146 H92 L82,184 L80,244 H50Z" fill="#3e5272" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M150,146 H108 L118,184 L120,244 H150Z" fill="#3e5272" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    [196, 214].map((v) => `<circle cx="73" cy="${v}" r="4.2" fill="#d4a843" stroke="${INK}" stroke-width="2.4"/>`).join("") +
    `<path d="M121,200 h16" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
  // his own uniform, so he is clearly not Baba (who wears Choo-Choo Circuit's striped cap and side-knotted neckerchief):
  // a navy peaked conductor's cap with a brass band and badge, and a red ascot tied at the front, its ends on his waistcoat
  const CAP_CROWN = "M52,82 C48,52 70,32 100,32 C130,32 152,52 148,82 Z";
  const CAP = `<path d="${CAP_CROWN}" fill="#34405e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M54,70 C80,64 120,64 146,70 L147,80 C120,74 80,74 53,80Z" fill="#d4a843" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M48,82 Q100,72 152,82 Q156,94 142,94 Q100,86 58,94 Q44,94 48,82 Z" fill="#232a3e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M100,44 L106,52 L100,60 L94,52Z" fill="#e0c060" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  const ASCOT = `<path d="M64,150 Q100,166 136,150 L134,166 Q100,180 66,166 Z" fill="#c8453c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M94,176 L84,210 Q92,216 100,208 Q108,216 116,210 L106,176Z" fill="#c8453c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
    `<ellipse cx="100" cy="176" rx="9" ry="7.5" fill="#a8372f" stroke="${INK}" stroke-width="3.6"/>`;
  function conductor(api, cx, top, k = .5) {
    const K = window.MASCOTS, base = K && K.A && K.A.conductor;
    if (!base || !K.build) return "";
    // a proper black bear here (Jaime 2026-12-27; the kit's own fur is a faded blue-black close to Baba's purple):
    // charcoal-black fur, a lighter charcoal belly, tan inner ears and brows to match his tan muzzle
    const art = K.build(Object.assign({}, base, { body: VEST, fur: "#3b3538", belly: "#5d5558", hat: CAP, neck: ASCOT, item: base.item }), "idle", { mood: "happy" })
      .replace(/#c9b3cc/gi, "#c9a27a");
    // the cap's top is at y 24 in the kit's own units (viewBox 0 -40 200 290)
    return `<svg x="${(cx - 100 * k).toFixed(1)}" y="${(top - 64 * k).toFixed(1)}" width="${200 * k}" height="${290 * k}" viewBox="0 -40 200 290" overflow="visible">${inner(art)}</svg>`;
  }

  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M4,20 L30,6 L56,20Z" fill="#7fb6e8" ${S(2.4)}/><rect x="9" y="19" width="42" height="23" rx="2" fill="#fff1d6" ${S(2.4)}/>` +
    `<circle cx="30" cy="12.5" r="4" fill="#fffdf8" ${S(1.6)}/><path d="M24,42 V30 C24,26 36,26 36,30 V42" fill="#d99a5c" ${S(2.2)}/><rect x="12.5" y="25" width="8" height="8" rx="1.5" fill="#bfe6f5" ${S(1.8)}/><rect x="39.5" y="25" width="8" height="8" rx="1.5" fill="#bfe6f5" ${S(1.8)}/></svg>`;

  const STYLE = `<style>.rm-anim.st-train{animation:st-train 12s ease-in-out infinite}.rm-anim.st-puff{animation:st-puff 1.4s ease-out infinite}` +
    `.rm-anim.st-blimp{animation:st-blimp 14s ease-in-out infinite}.rm-anim.st-lamp1{animation:st-blink 1.2s steps(1) infinite}.rm-anim.st-lamp2{animation:st-blink 1.2s steps(1) infinite;animation-delay:-.6s}` +
    `.rm-anim.st-wave{animation:st-wave 2.4s ease-in-out infinite}.rm-anim.st-tick{animation:st-tick 60s steps(60) infinite}` +
    `.rm-anim.st-tag{animation:st-tag 3s ease-in-out infinite;transform-box:fill-box;transform-origin:0 0}.rm-anim.st-loop{animation:st-loop 6s linear infinite}` +
    `@keyframes st-train{0%{transform:translateX(-240px)}28%,62%{transform:translateX(0)}92%,100%{transform:translateX(250px)}}` +
    `@keyframes st-puff{0%{opacity:0;transform:translate(0,4px) scale(.7)}30%{opacity:1}100%{opacity:0;transform:translate(-14px,-12px) scale(1.1)}}` +
    `@keyframes st-blimp{0%,100%{transform:translateX(0)}50%{transform:translateX(60px)}}@keyframes st-blink{0%{opacity:1}50%{opacity:.2}}` +
    `@keyframes st-wave{0%,100%{transform:rotate(0)}25%{transform:rotate(-16deg)}50%{transform:rotate(4deg)}75%{transform:rotate(-14deg)}}@keyframes st-tick{to{transform:rotate(360deg)}}` +
    `@keyframes st-tag{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(6deg)}}@keyframes st-loop{to{stroke-dashoffset:-150}}</style>`;

  // ---------- refined colours: the shared helper art (train, poster, suitcase, blimp) is drawn in the kid palette; refine()
  // maps it onto REFINED.md's earthy palette and thins the outlines. The friend, the plushie and the conductor are never refined. ----------
  const MAP = {
    "#ff9fb3": "#c98478", "#e57d96": "#b06a5e", "#ffc2cf": "#d9a898", "#ffd3dd": "#e3bfb2", "#ff7f9c": "#c96a5a", "#ffb3c4": "#d39a8c",
    "#fffdf8": "#f5ecd6", "#ffe08a": "#e0b860", "#ffd24d": "#d4a843", "#e0a93a": "#b88f35", "#ffd46b": "#d9b25a", "#f2c75a": "#c9a050",
    "#e0b04a": "#c9a050", "#7fb6e8": "#7d97b5", "#5f97cf": "#4f6688", "#a9d4f5": "#a9bfd2", "#bfe6f5": "#cfe3e6", "#bfdcf5": "#b9cbdc",
    "#7cc58f": "#6e9a52", "#5fa877": "#4f7a45", "#9fd68f": "#97b872", "#9fd0a4": "#8fae7a", "#8fc26a": "#8a9a4a", "#a8dcbc": "#a3b58e",
    "#bfe6cf": "#b9c8a4", "#cdb8ef": "#a593b5", "#b6a3e6": "#9a88b0", "#9d86d8": "#8a5a7a", "#7f69bd": "#74486a", "#e5534b": "#b85a4a", "#ef5b6a": "#c45a4a",
    "#ff9f5a": "#d4884a", "#f2994a": "#cc8048", "#fff1d6": "#efe4cc", "#fff6e6": "#f2e8d2", "#fbf1dd": "#efe4cc", "#f0c48a": "#d8a874",
    "#d99a5c": "#c48e58", "#a86c3a": "#8a5a3a", "#e8b46a": "#c99a5e", "#e0a25a": "#b87048", "#c9a27a": "#b89a74", "#5f6fc4": "#4f6688",
    "#4e5a9c": "#3e4f72", "#ffe46b": "#e0c050", "#fff6b8": "#efe0a0", "#f5c84a": "#c9a440", "#ffe9a8": "#efe0b0", "#fff36b": "#e8d870",
    "#ffb0c0": "#d9a090", "#c7d9ef": "#c4d4dc", "#d8eefc": "#d6e4e6", "#d9b45c": "#c4a255", "#ffe3b8": "#ecd4a8", "#fff3c4": "#f3e6b8",
    "#e8c27a": "#c9a568", "#c9963e": "#a8823a", "#f0d08a": "#d8b874", "#fff4e3": "#efe4cc", "#e9c99a": "#c9a878", "#c99a62": "#a8834f",
    "#e8f4fb": "#dfe9e6", "#8ec3ef": "#7d97b5", "#ff9f87": "#d98a6a", "#8fd0c8": "#7fa3a0", "#fff3e4": "#efe4cc", "#ef6f7e": "#b85a4a",
    "#cf5262": "#9e4a3c", "#3f8a5c": "#4f7a45", "#9db7d6": "#8fa4b8", "#e8a77a": "#d98a6a", "#cf8c60": "#c47658", "#ff5c5c": "#d9574a",
    "#5a4a46": "#4a4a48", "#3f5aa6": "#4f6688", "#3e7a62": "#3e6248", "#f3e6cf": "#e6d8b8", "#b8a99a": "#a89a84", "#d9a066": "#c48e58",
    "#c48a52": "#a8743f", "#efe2cf": "#e6d8b8", "#8fd3c8": "#8fb8b0", "#6dbfb2": "#6a9e96", "#e3a35a": "#b87048", "#2f6a4e": "#3e5a40",
  };
  const refine1 = (svg) => svg.replace(/#[0-9a-f]{6}\b/gi, (h) => MAP[h.toLowerCase()] || h)
    .replace(/stroke="#7a4e32" stroke-width="([\d.]+)"/g, (m, w) => `stroke="#7a4e32" stroke-width="${(w * .8).toFixed(1)}"`);
  // keep(x) marks a character's art (the friend, the plushie, the conductor) so refine() leaves it alone
  const keep = (x) => `<!--k-->${x}<!--/k-->`;
  const refine = (svg) => svg.split(/(<!--k-->[\s\S]*?<!--\/k-->)/).map((part) => part.startsWith("<!--k-->") ? part : refine1(part)).join("");
  const SH = (o = .1) => `fill="#3a2a1a" opacity="${o}"`;
  const leaf = (x, y, a, k, c, line) => `<path d="M0,0 C${3 * k},${-5 * k} ${9 * k},${-5 * k} ${12 * k},0 C${9 * k},${4 * k} ${3 * k},${4 * k} 0,0Z" fill="${c}"${line ? " " + S(1.2) : ""} transform="translate(${x} ${y}) rotate(${a})"/>`;
  // trailing stems: the rooms base's refined ivy (COZY_ROOMS.refined, REFINED.md's greens)
  const vine = (x, y, len, side = 1) => R.refined.ivy({ x, y, len, dir: side, leaves: Math.max(4, Math.round(len / 10)) });

  const potPlant = (x, y, k, pot = "#b87048", flowers) => `<path d="M${x - 11 * k},${y - 16 * k} L${x - 8 * k},${y} H${x + 8 * k} L${x + 11 * k},${y - 16 * k}Z" fill="${pot}" ${S(1.6)}/><rect x="${x - 12 * k}" y="${y - 19 * k}" width="${24 * k}" height="${5 * k}" rx="1.5" fill="${pot}" ${S(1.4)}/>` +
    [[-8, -30, -120], [-2, -36, -95], [5, -33, -70], [9, -26, -40], [-11, -24, -150], [1, -28, -88]].map(([dx, dy, a], i) => leaf(x + dx * k, y + dy * k + 8 * k, a, 1.05 * k, ["#4f7a45", "#6e9a52", "#5d8a50"][i % 3])).join("") +
    (flowers ? [[-6, -30], [4, -34], [9, -24]].map(([dx, dy]) => `<circle cx="${x + dx * k}" cy="${y + dy * k}" r="${3.2 * k}" fill="${flowers}" ${S(1.2)}/>`).join("") : "");
  const FL = 420;

  // (picky run2: "a flat fill with a thin grid") the shared tile floor (rooms.js: rows 34 apart, joints at x 30 + 40n)
  // gets every other tile a shade deeper and a small inlaid diamond where the tiles meet
  function tileInlay(o, x, y, w, h) {
    if (o.kind !== "tiles") return "";
    const ink = { terra: ["#b8643e", "#e6b080"], moss: ["#6e8a52", "#d9dcbf"] }[o.id] || [o.b, "#efe4cc"];
    let s = "";
    for (let r = 0, yy = y; yy < y + h; r++, yy += 34) for (let c = 0, xx = x - 10; xx < x + w; c++, xx += 40) if ((r + c) % 2) s += `<rect x="${xx + 1.5}" y="${yy + 1.5}" width="37" height="31" fill="#3a2a1a" opacity=".07"/>`;
    for (let yy = y + 34; yy < y + h; yy += 34) for (let xx = x + 30; xx < x + w; xx += 40) s += `<path d="M${xx},${yy - 5} L${xx + 5},${yy} L${xx},${yy + 5} L${xx - 5},${yy}Z" fill="${ink[1]}" stroke="${ink[0]}" stroke-width="1.2"/>`;
    return s;
  }
  function draw(api) {
    const tr = api.pick("train"), po = api.pick("poster"), cu = api.pick("cushion"), bg = api.pick("bag"), tv = api.pick("traveller");
    const bl = api.pick("blimp"), bo = api.pick("booth"), wl = api.pick("wall");
    const pC = api.uid("cush"), cw = api.uid("win"), boothWin = api.uid("bw");
    let s = `<defs>${pattern(pC, cu)}<clipPath id="${cw}"><rect x="30" y="56" width="196" height="186"/></clipPath>` +
      `<clipPath id="${boothWin}"><path d="M282,286 V214 C282,190 300,178 323,178 C346,178 364,190 364,214 V286Z"/></clipPath>${STYLE}${STYLE2}</defs>`;
    const R1 = [];   // refined parts are gathered here, then refined together; the characters go in by placeholder
    R1.push(s);      // the defs first: the cushion pattern, the window clip and the room's styles

    // ---- the room: wall, its dim side, a tongue-and-groove dado, the ceiling beam, the floor ----
    let p = `<g data-slot="wall" data-hop="wall">${api.wall(wl, 0, 0, W, 300)}<rect y="300" width="${W}" height="${FL - 300}" fill="${wl.dado}" ${S(2.2)}/>` +
      Array.from({ length: 20 }, (_, i) => `<path d="M${10 + i * 20},306 V${FL - 8}" stroke="#3a2a1a" stroke-opacity=".16" stroke-width="1.6"/>`).join("") +
      `<rect y="294" width="${W}" height="10" fill="#8a5a3a" ${S(2)}/><path d="M0,302 H390" stroke="#74482d" stroke-width="2"/></g>`;
    p += `<path d="M240,0 H390 V${FL} H226Z" ${SH(.1)}/><rect y="0" width="${W}" height="16" fill="#8a5a3a" ${S(2.2)}/><path d="M0,12 H390" stroke="#74482d" stroke-width="2"/>`;
    p += `<g data-slot="floor" data-hop="floor">${api.floor(api.pick("floor"), 0, FL, W, H - FL)}${tileInlay(api.pick("floor"), 0, FL, W, H - FL)}</g><path d="M0,${FL} H390 V${H} H0Z" ${SH(.05)}/>` +
      `<rect y="${FL - 8}" width="${W}" height="8" fill="#74482d" ${S(1.8)}/>`;

    // ---- the big window onto the platform: a deep walnut frame, a sill with a geranium and a lantern ----
    p += `<rect x="14" y="40" width="228" height="218" fill="#8a5a3a" ${S(2.2)}/><rect x="22" y="48" width="212" height="202" fill="#74482d"/><path d="M22,48 H234 L226,56 H30 V242 L22,250Z" fill="#9e6c48"/>`;
    p += `<g data-slot="train" data-hop="train"><g clip-path="url(#${cw})">` +
      `<rect x="30" y="56" width="196" height="186" fill="#cfe3e6"/><rect x="30" y="120" width="196" height="40" fill="#dbe9e6"/>` +
      `<g class="${anim(api, "bn2-drift")}">${bigCloud(44, 104, 1.2)}${bigCloud(150, 84, .9)}</g>` +
      // layered country beyond the platform: a far blue ridge, a nearer hill with fields and hedgerows, a cottage with
      // smoke, real trees with trunks (no blobs), every distant thing standing on its ground
      `<path d="M30,160 C60,146 90,142 120,150 C150,138 196,140 226,150 V242 H30Z" fill="#b3c4c4"/><path d="M120,150 C150,138 196,140 226,150 V160 H120Z" fill="#a3b6b8"/>` +
      `<path d="M30,172 C60,156 100,154 130,162 C160,150 200,150 226,158 V242 H30Z" fill="#9fbf98"/>` +
      [[34, 168, 40, "#d9c27e", "#c4a85e"], [84, 162, 44, "#8fa86e", "#7a9258"], [140, 160, 40, "#b89a74", "#9e8060"], [184, 158, 42, "#d9c27e", "#c4a85e"]].map(([x, y, w, c, rc]) =>
        `<path d="M${x},${y + 3} L${x + w},${y} L${x + w + 2},${y + 14} L${x - 2},${y + 16}Z" fill="${c}"/>` + [1, 2, 3].map((r) => `<path d="M${x - r * .6},${y + 3 + r * 3.6} L${x + w + r * .6},${y + r * 3.4}" stroke="${rc}" stroke-width=".9"/>`).join("") +
        `<path d="M${x + w},${y} L${x + w + 2},${y + 14}" stroke="#4f7a45" stroke-width="1.8" stroke-linecap="round"/>`).join("") +
      `<path d="M30,184 C70,172 120,176 160,182 C190,176 210,176 226,180 V242 H30Z" fill="#7d9f6a"/>` +
      `<path d="M30,186 C80,180 150,182 226,184" fill="none" stroke="#4f7a45" stroke-width="2.4"/>` +
      house(194, 168, 11, 8, "#efe4cc", "#b85a4a") + tree(60, 188, .42, null, 2) + tree(150, 186, .5, null, 3) + tree(170, 188, .36, G[2], 5) + tree(213, 188, .4, null, 7) +
      `<path d="M30,194 H226 V200 H30Z" fill="#8f8270"/><path d="M30,200 H226" stroke="#4a4a48" stroke-width="1.8"/>` +
      `<g class="${anim(api, "st-train")}"><g transform="translate(40 199) scale(.72)">@@TRAIN@@</g></g>` +
      `<rect x="30" y="206" width="196" height="36" fill="#bdb09a"/><path d="M30,206 H226" stroke="#7a4e32" stroke-width="2"/><path d="M30,211 H226" stroke="#e8d870" stroke-width="2.4" stroke-dasharray="12 8" opacity=".8"/>` +
      [70, 190].map((x) => `<path d="M${x},242 V150" stroke="#4a4a48" stroke-width="3"/><path d="M${x - 7},150 H${x + 7} L${x + 4},140 H${x - 4}Z" fill="#4a4a48"/><rect x="${x - 4}" y="142" width="8" height="7" fill="#e8d098"/>`).join("") +
      `</g></g>` +
      `<g data-slot="blimp" data-hop="blimp"><g clip-path="url(#${cw})"><g class="${anim(api, "st-blimp")}"><g transform="translate(84 86) rotate(-4)">@@BLIMP@@</g></g></g></g>` +
      `<path d="M30,56 L226,56 L226,92 L30,140Z" fill="#e8f2ee" opacity=".16"/>` +
      `<path d="M30,120 H226 M95,56 V242 M161,56 V242" stroke="#8a5a3a" stroke-width="5"/><path d="M30,120 H226 M95,56 V242 M161,56 V242" stroke="#7a4e32" stroke-width="1.2" opacity=".5"/>` +
      `<rect x="30" y="56" width="196" height="186" fill="none" ${S(1.8)}/>`;
    p += `<rect x="8" y="252" width="240" height="10" fill="#c48e58" ${S(2)}/><rect x="8" y="262" width="240" height="5" fill="#8a5a3a"/>` +
      potPlant(42, 252, .7, "#b87048", "#d9574a") + potPlant(68, 252, .5, "#c98478") +
      `<path d="M208,220 V214 C208,208 222,208 222,214 V220" fill="none" stroke="#4a4a48" stroke-width="1.8"/><rect x="204" y="220" width="22" height="6" fill="#4a4a48" ${S(1.2)}/>` +
      `<rect x="206" y="226" width="18" height="20" fill="#e8d098" stroke="#4a4a48" stroke-width="2"/><path d="M215,226 V246" stroke="#4a4a48" stroke-width="1.4"/><rect x="203" y="246" width="24" height="6" fill="#4a4a48"/>`;

    // ---- the light shaft from the window across the floor (it drifts a little); it starts under the sill, never a
    // pale band with a hard top edge over the glass (it stepped across the blimp) ----
    p += R.refined.lightShaft({ win: { x: 30, y: 266, w: 196, h: 2 }, patch: { x: 150, y: 536, w: 170, h: 48, skew: 30 }, reduced: api.reduced, shaft: .18, glow: .22 });

    // ---- the station clock under the beam, a hanging fern ----
    const kx = 323, ky = 54;   // centred over the ticket booth, between its sign cords
    p += `<path d="M${kx},16 V${ky - 26}" stroke="#4a4a48" stroke-width="3"/><circle cx="${kx}" cy="${ky}" r="22" fill="#c9a050" ${S(2)}/><circle cx="${kx}" cy="${ky}" r="17" fill="#f5ecd6" ${S(1.4)}/>` +
      Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${(kx + 13.5 * Math.sin(a)).toFixed(1)},${(ky - 13.5 * Math.cos(a)).toFixed(1)} L${(kx + 15.5 * Math.sin(a)).toFixed(1)},${(ky - 15.5 * Math.cos(a)).toFixed(1)}" stroke="#4a4a48" stroke-width="1.4"/>`; }).join("") +
      `<path d="M${kx},${ky} L${kx - 6},${ky - 5} M${kx},${ky} L${kx},${ky - 12}" stroke="#4a4a48" stroke-width="2" stroke-linecap="round"/>` +
      `<g class="${anim(api, "st-tick")}" style="transform-origin:${kx}px ${ky}px"><path d="M${kx},${ky + 3} V${ky - 14}" stroke="#b85a4a" stroke-width="1.2" stroke-linecap="round"/></g><circle cx="${kx}" cy="${ky}" r="1.8" fill="#4a4a48"/>`;

    // ---- the ticket booth: walnut and brass, Choo-Choo Circuit's loop on its sign, the arched window with the conductor ----
    const loop = "M290,112 H356 C364,112 368,118 368,125 C368,132 364,138 356,138 H290 C282,138 278,132 278,125 C278,118 282,112 290,112Z";
    p += `<g data-slot="booth" data-hop="booth"><path d="M270,96 V16 M376,96 V16" stroke="#4a4a48" stroke-width="1.8"/><circle cx="270" cy="17" r="2.2" fill="#c9a050"/><circle cx="376" cy="17" r="2.2" fill="#c9a050"/>` +
      `<rect x="262" y="96" width="122" height="54" rx="3" fill="${bo.wood}" ${S(2.2)}/><rect x="267" y="101" width="112" height="44" rx="2" fill="#efe4cc" stroke="${bo.trim}" stroke-width="2.4"/>` +
      `<path d="${loop}" fill="none" stroke="#a89a84" stroke-width="6" stroke-linejoin="round"/><path d="${loop}" fill="none" stroke="#4a4a48" stroke-width="6" stroke-dasharray="1.6 4.6" stroke-linejoin="round"/>` +
      `<path d="${loop}" fill="none" stroke="#b85a4a" stroke-width="6" stroke-linecap="round" stroke-dasharray="12 130" class="${anim(api, "st-loop")}"/>` +
      `<rect x="314" y="118" width="18" height="12" fill="#efe4cc" ${S(1.3)}/><path d="M311,119 L323,112 L335,119Z" fill="#4f6688" ${S(1.3)}/><circle cx="298" cy="125" r="4.4" fill="#6e9a52" ${S(1.2)}/><circle cx="350" cy="125" r="4.4" fill="#4f7a45" ${S(1.2)}/>`;
    p += `<rect x="260" y="150" width="126" height="${FL - 150}" fill="${bo.wood}" ${S(2.2)}/><path d="M386,150 V${FL} H368 V150Z" ${SH(.14)}/><rect x="256" y="150" width="134" height="12" fill="${bo.trim}" ${S(1.8)}/>` +
      `<path d="M262,162 H386" stroke="#3a2a1a" stroke-opacity=".18" stroke-width="3"/>` +
      // the booth's joinery: fluted pilasters at both edges, a fine grain, a kick plate with brass screws
      [263, 375].map((x) => `<rect x="${x}" y="162" width="9" height="${FL - 174}" fill="${bo.dark}" fill-opacity=".35"/><path d="M${x + 3},170 V${FL - 12} M${x + 6},170 V${FL - 12}" stroke="#3a2a1a" stroke-opacity=".22" stroke-width="1"/>` +
        `<rect x="${x - 1}" y="${FL - 12}" width="11" height="6" fill="${bo.trim}"/>`).join("") +
      [290, 318, 352].map((x, i) => `<path d="M${x},${300} C${x + 2},${330 + i * 6} ${x - 2},${360} ${x + 1},${FL - 18}" fill="none" stroke="#3a2a1a" stroke-opacity=".1" stroke-width="1"/>`).join("") +
      `<rect x="256" y="${FL - 6}" width="134" height="6" fill="${bo.dark}" ${S(1.8)}/>` +
      [270, 323, 376].map((x) => `<circle cx="${x}" cy="${FL - 3}" r="1.4" fill="#c9a050" ${S(.8)}/>`).join("") +
      `<path d="M274,292 V212 C274,184 296,170 323,170 C350,170 372,184 372,212 V292Z" fill="${bo.dark}" ${S(2)}/>` +
      `<g clip-path="url(#${boothWin})"><rect x="270" y="170" width="110" height="130" fill="#e8d8b4"/><rect x="270" y="170" width="110" height="130" ${SH(.08)}/>` +
      `<rect x="284" y="184" width="30" height="40" fill="#8a5a3a" ${S(1.2)}/>` + [0, 1, 2].map((r) => [0, 1].map((c) => `<rect x="${286 + c * 14}" y="${186 + r * 12.6}" width="12" height="11" fill="#5a3a26"/>` +
        `<rect x="${287.5 + c * 14}" y="${190 + r * 12.6}" width="9" height="7" fill="${["#efe4cc", "#c98478", "#a3b58e", "#d4a843", "#7d97b5", "#efe4cc"][r * 2 + c]}"/><path d="M${287.5 + c * 14},${192.5 + r * 12.6} h9" stroke="#3a2a1a" stroke-opacity=".25" stroke-width=".8"/>`).join("")).join("") +
      `<rect x="334" y="186" width="26" height="34" fill="#f5ecd6" ${S(1.1)}/><rect x="334" y="186" width="26" height="6" fill="#4f6688"/><circle cx="347" cy="185" r="1.6" fill="#d9574a"/>` +
      [0, 1, 2, 3].map((r) => `<path d="M337,${197 + r * 5.6} H347 M350,${197 + r * 5.6} H357" stroke="#a89a84" stroke-width="1.2"/>`).join("") +
      `<g data-say="conductor">@@BEAR@@</g></g>` +
      `<path d="M282,286 V214 C282,190 300,178 323,178 C346,178 364,190 364,214 V286" fill="none" ${S(1.8)}/>` +
      `<path d="M276,292 V212 C276,186 297,172 323,172 C349,172 370,186 370,212 V292" fill="none" stroke="${bo.trim}" stroke-width="2.6"/>` +
      `<rect x="254" y="286" width="136" height="12" fill="${bo.trim}" ${S(1.8)}/><rect x="254" y="298" width="136" height="5" ${SH(.2)}/>` +
            `<g data-act="ride" transform="rotate(-8 292 282)"><rect x="278" y="275" width="28" height="12" rx="1" fill="#efe4cc" ${S(1.5)}/><rect x="278" y="275" width="8" height="12" fill="#b85a4a"/><path d="M286,275 V287" stroke="${INK}" stroke-width="1" stroke-dasharray="2 2"/></g>` +
      `<path d="M346,286 C346,276 360,276 360,286Z" fill="#c9a050" ${S(1.6)}/><circle cx="353" cy="274" r="2.2" fill="#c9a050" ${S(1.2)}/><rect x="343" y="285" width="20" height="3" fill="#74482d"/>` +
      potPlant(372, 286, .5, "#b87048") + `</g>`;
    p += `<rect x="272" y="306" width="102" height="110" fill="${bo.dark}" ${S(1.8)}/><rect x="276" y="310" width="94" height="102" fill="none" stroke="${bo.trim}" stroke-width="1.6" opacity=".8"/>` +
      `<g data-slot="poster" data-hop="poster">${routeMap(po, 281, 314)}</g>`;
    // a trailing ivy from the booth's sign
    p += vine(380, 100, 70, 1) + vine(268, 100, 44, -1);

    // ---- Circuit Trace's signal box on the dado: copper traces joining matching pads ----
    p += `<rect x="8" y="310" width="42" height="46" rx="2" fill="#3e5a40" ${S(1.8)}/><rect x="12" y="314" width="34" height="38" fill="#2f4a34"/>` +
      `<path d="M17,320 H28 V332 M41,320 V346 H31 M17,346 V330" fill="none" stroke="#b87048" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      [[17, 320, "#c96a5a"], [28, 332, "#c96a5a"], [41, 320, "#d4a843"], [31, 346, "#d4a843"], [17, 346, "#7d97b5"], [17, 330, "#7d97b5"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}" ${S(1.1)}/>`).join("");
    R1.push(p);

    // ---- the bench: oak slats, iron ends, the cushion; the friend sits on it, their plushie beside them ----
    const fab = `url(#${pC})`, BY = -30;
    let b = `<ellipse cx="152" cy="${FL + 24}" rx="110" ry="9" ${SH(.16)}/><g data-slot="cushion" data-hop="cushion">` +
      [0, 1, 2].map((i) => `<rect x="62" y="${338 + BY + i * 18}" width="180" height="12" rx="2" fill="#c48e58" ${S(1.8)}/><path d="M66,${343 + BY + i * 18} H238" stroke="#a8743f" stroke-width="1.4"/>`).join("") + `</g>`;
    R1.push(b);
    // the seat plank, then the cushion lying on it (a plump pad with a piped edge and two tufts), drawn under the friend
    R1.push(`<g data-slot="cushion" data-hop="cushion">` +
      `<rect x="52" y="${404 + BY}" width="200" height="14" rx="2" fill="#d8a874" ${S(2)}/><rect x="52" y="${414 + BY}" width="200" height="4" fill="#a8743f"/>` +
      `<path d="M66,${408 + BY} C62,${390 + BY} 72,${384 + BY} 86,${384 + BY} H218 C232,${384 + BY} 242,${390 + BY} 238,${408 + BY}Z" fill="${fab}" ${S(2)}/>` +
      `<path d="M66,${408 + BY} C64,${402 + BY} 66,${400 + BY} 72,${400 + BY} H232 C238,${400 + BY} 240,${402 + BY} 238,${408 + BY}" fill="#3a2a1a" fill-opacity=".14"/>` +
      `<circle cx="112" cy="${393 + BY}" r="1.6" fill="#3a2a1a" fill-opacity=".3"/><circle cx="192" cy="${393 + BY}" r="1.6" fill="#3a2a1a" fill-opacity=".3"/></g>` +
      `<ellipse cx="148" cy="${398 + BY}" rx="34" ry="4" fill="#3a2a1a" opacity=".2"/>`);
    const art = api.cast(tv.id);
    R1.push(`<g data-slot="traveller"><g data-hop="traveller">` + (art ? `@@ART@@` : `<ellipse cx="148" cy="${360 + BY}" rx="34" ry="30" fill="#f5ecd6" fill-opacity=".45" stroke="${INK}" stroke-opacity=".28" stroke-width="2" stroke-dasharray="5 5"/>`) + `</g></g>`);
    b = `<g data-slot="cushion" data-hop="cushion">` +
      `<path d="M56,${334 + BY} V${470 + BY} M248,${334 + BY} V${470 + BY}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M56,${336 + BY} V${468 + BY} M248,${336 + BY} V${468 + BY}" stroke="#4a4a48" stroke-width="2.6"/>` +
      `<path d="M56,${410 + BY} C40,${410 + BY} 40,${386 + BY} 52,${384 + BY} M248,${410 + BY} C264,${410 + BY} 264,${386 + BY} 252,${384 + BY}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M56,${410 + BY} C42,${410 + BY} 42,${388 + BY} 52,${386 + BY} M248,${410 + BY} C262,${410 + BY} 262,${388 + BY} 252,${386 + BY}" fill="none" stroke="#4a4a48" stroke-width="1.6"/>` +
      `<path d="M72,${470 + BY} V${420 + BY} M232,${470 + BY} V${420 + BY}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M72,${468 + BY} V${422 + BY} M232,${468 + BY} V${422 + BY}" stroke="#4a4a48" stroke-width="2"/>` +
      `</g>`;
    const trip = TRIPS.find((t) => t.id === api.pick("trip").id) || TRIPS[0];
    b += `<g transform="translate(8 12) rotate(-6 88 ${390 + BY})"><rect x="76" y="${382 + BY}" width="24" height="12" rx="1" fill="#efe4cc" ${S(1.5)}/><rect x="76" y="${382 + BY}" width="24" height="4" fill="${trip.band}"/><path d="M83,${382 + BY} V${394 + BY}" stroke="${INK}" stroke-width="1" stroke-dasharray="2 2"/></g>`;
    // a folded newspaper left on the bench end
    b += `<g transform="rotate(-6 236 ${378 + BY})"><path d="M214,${384 + BY} L250,${380 + BY} L252,${394 + BY} L216,${398 + BY}Z" fill="#e6d8b8" ${S(1.4)}/><path d="M220,${386 + BY} H244 M220,${390 + BY} H240" stroke="#a89a84" stroke-width="1.4"/></g>`;
    R1.push(b);
    R1.push(`<ellipse cx="215" cy="${396 + BY}" rx="16" ry="3" fill="#3a2a1a" opacity=".2"/><g data-slot="plush"><g data-hop="plush"><svg x="190" y="${343 + BY}" width="50" height="57" viewBox="-34 -50 268 306" overflow="visible">@@PLUSH@@</svg></g></g>`);

    // ---- Beep Beep Crossing's little model signal on the sill, its two lamps glowing in turn (a slow fade) ----
    const xx = 98;
    p = `<rect x="${xx - 9}" y="246" width="18" height="6" fill="#4a4a48" ${S(1.3)}/><path d="M${xx},248 V206" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M${xx},247 V207" stroke="#efe4cc" stroke-width="1.6"/>` +
      `<g transform="translate(${xx} 210)"><g transform="rotate(35)"><rect x="-13" y="-3.4" width="26" height="6.8" rx="1" fill="#efe4cc" ${S(1.2)}/><path d="M-8,-3.4 V3.4 M0,-3.4 V3.4 M8,-3.4 V3.4" stroke="#b85a4a" stroke-width="2.6"/></g>` +
      `<g transform="rotate(-35)"><rect x="-13" y="-3.4" width="26" height="6.8" rx="1" fill="#efe4cc" ${S(1.2)}/><path d="M-8,-3.4 V3.4 M0,-3.4 V3.4 M8,-3.4 V3.4" stroke="#b85a4a" stroke-width="2.6"/></g></g>` +
      `<rect x="${xx - 12}" y="224" width="24" height="9" rx="4.5" fill="#4a4a48" ${S(1.3)}/>` +
      `<g class="${anim(api, "bn2-lamp1")}"><circle cx="${xx - 6}" cy="228.5" r="3.2" fill="#d9574a"/></g><g class="${anim(api, "bn2-lamp2")}"><circle cx="${xx + 6}" cy="228.5" r="3.2" fill="#d9574a"/></g>`;
    // ---- a woven runner in front of the bench, and a pair of cowboy boots left on it ----
    p += keep(stRunner(153, FL + 73, 218, 246, 54));
    // cowboy boots: a shaft with a scalloped top and a V notch, a two-tone upper with a stitched flourish, a pull loop,
    // a pointed toe with a stitched toe cap, a slanted stacked heel and a sole edge
    const boot = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(1.12)">` +
      `<path d="M3,-37 C1,-43 6,-44 6,-38" fill="none" stroke="${INK}" stroke-width="2.6"/><path d="M3,-37 C1,-43 6,-44 6,-38" fill="none" stroke="#c48e58" stroke-width="1.2"/>` +
      `<path d="M-1,-38 C2,-36 4,-36 7,-39 C9,-36 12,-36 15,-38 L14.4,-10 C22,-8 30,-5 34,-1 C35,1 33,2.4 30,2.4 H8 L4,7 H-1 L0,-2Z" fill="#8a5a3a" ${S(1.6)}/>` +
      `<path d="M-1,-38 C2,-36 4,-36 7,-39 C9,-36 12,-36 15,-38 L14.8,-28 C10,-26 4,-26 -.6,-28Z" fill="#5a3a26"/><path d="M5,-37 L7,-32 L9,-37" fill="none" stroke="#3a2a1a" stroke-opacity=".5" stroke-width="1"/>` +
      `<path d="M-.6,-28 C4,-26 10,-26 14.8,-28" fill="none" stroke="#d4a843" stroke-width="1" stroke-dasharray="1.4 1"/>` +
      `<path d="M7,-24 C3,-21 3,-16 7,-13 C11,-16 11,-21 7,-24Z M7,-13 V-8 M7,-18 C4,-17 2,-15 1,-12 M7,-18 C10,-17 12,-15 13,-12" fill="none" stroke="#d4a843" stroke-width="1"/>` +
      `<path d="M12,-35 L11.6,-12" stroke="#3a2a1a" stroke-opacity=".18" stroke-width="3"/><path d="M1.4,-34 L1.8,-6" stroke="#c48e58" stroke-opacity=".5" stroke-width="1.2"/>` +
      `<path d="M20,-6.8 C24,-6 28,-3 29,1.6" fill="none" stroke="#5a3a26" stroke-width="1.1"/><path d="M15,-5 C20,-5 26,-3 30,0" fill="none" stroke="#d4a843" stroke-width=".9" stroke-dasharray="1.6 1.2"/>` +
      `<path d="M8,2.4 H31 C33,2.4 34,3.6 32.6,4.4 H8Z" fill="#3a2418" ${S(1)}/>` +
      `<path d="M-1,2 H8 L5,7.6 H.6Z" fill="#4a3020" ${S(1.3)}/><path d="M0,4 H6.8 M.4,6 H5.6" stroke="#8a5a3a" stroke-width=".7"/></g>`;
    p += boot(178, FL + 82, -4) + boot(198, FL + 86, 8);
    // ---- the suitcase, an umbrella stand and parcels by the booth, a big fern cropped at the corner ----
    p += `<ellipse cx="116" cy="568" rx="48" ry="7" ${SH(.18)}/><g data-slot="bag" data-hop="bag">@@BAG@@</g>`;
    // the umbrella stand: a glazed pot with a brass rim and foot and a fern motif; a furled umbrella with its folds, a strap
    // and a crook handle, and a walking stick with a carved knob
    { const ux = 12, top = FL + 6, bot = FL + 54;
      p += `<ellipse cx="${ux + 14}" cy="${bot + 2}" rx="18" ry="4" ${SH(.18)}/>` +
        `<path d="M${ux + 3},${top} L${ux + 3},${top - 52} C${ux + 3},${top - 60} ${ux - 6},${top - 60} ${ux - 6},${top - 52}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M${ux + 3},${top} L${ux + 3},${top - 52} C${ux + 3},${top - 58} ${ux - 6},${top - 58} ${ux - 6},${top - 52}" fill="none" stroke="#a8743f" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="M${ux + 18},${top - 34} V${top - 46} C${ux + 18},${top - 57} ${ux + 31},${top - 57} ${ux + 31},${top - 47}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${ux + 18},${top - 34} V${top - 46} C${ux + 18},${top - 55} ${ux + 31},${top - 55} ${ux + 31},${top - 47}" fill="none" stroke="#d29a5e" stroke-width="2.6" stroke-linecap="round"/>` +
        `<rect x="${ux + 15.6}" y="${top - 40}" width="4.8" height="4" rx="1" fill="#c9a050" ${S(1)}/>` +
        `<path d="M${ux + 18},${top - 36} C${ux + 24},${top - 26} ${ux + 26},${top - 10} ${ux + 25},${top + 4} H${ux + 9} C${ux + 9},${top - 10} ${ux + 12},${top - 26} ${ux + 18},${top - 36}Z" fill="#4f6688" ${S(1.5)}/>` +
        `<path d="M${ux + 18},${top - 32} C${ux + 17},${top - 18} ${ux + 15},${top - 6} ${ux + 14},${top + 4} M${ux + 18},${top - 32} C${ux + 20},${top - 18} ${ux + 21},${top - 6} ${ux + 21},${top + 4}" fill="none" stroke="#3e5272" stroke-width="1.2"/>` +
        `<path d="M${ux + 11.4},${top - 16} L${ux + 23.6},${top - 18} L${ux + 24},${top - 14} L${ux + 11},${top - 12}Z" fill="#3e5272" ${S(1)}/><circle cx="${ux + 20}" cy="${top - 15}" r="1.3" fill="#c9a050"/>` +
        `<rect x="${ux}" y="${top}" width="28" height="48" rx="3" fill="#7b8653" ${S(1.8)}/><rect x="${ux + 21}" y="${top + 1}" width="6" height="46" fill="#3a2a1a" opacity=".12"/>` +
        `<path d="M${ux + 14},${top + 40} C${ux + 13},${top + 30} ${ux + 15},${top + 20} ${ux + 14},${top + 12}" fill="none" stroke="#efe4cc" stroke-opacity=".55" stroke-width="1.2"/>` +
        [16, 22, 28, 34].map((v, q) => `<path d="M${ux + 14},${top + v} q${q % 2 ? 5 : -5},-2 ${q % 2 ? 7 : -7},-5 q${q % 2 ? -4 : 4},4 ${q % 2 ? -7 : 7},5Z" fill="#efe4cc" opacity=".5"/>`).join("") +
        `<rect x="${ux - 2}" y="${top - 2}" width="32" height="6" rx="2" fill="#c9a050" ${S(1.5)}/><path d="M${ux},${top + 1} H${ux + 28}" stroke="#e6c878" stroke-width="1"/>` +
        `<rect x="${ux - 1}" y="${bot - 4}" width="30" height="5" rx="1.6" fill="#c9a050" ${S(1.4)}/>`; }
    // parcels in brown paper: a lit top face, paper fibres and a folded flap, string that wraps over each edge and ties in a bow,
    // a perforated stamp with a wavy postmark and an address label
    const parcel = (x, y, w, h, c, st, lab = true) => {
      let b = `<path d="M${x},${y} L${x + 5},${y - 5} H${x + w + 5} L${x + w},${y}Z" fill="#d8b884" ${S(1.4)}/><path d="M${x + w},${y} L${x + w + 5},${y - 5} V${y + h - 5} L${x + w},${y + h}Z" fill="#8a6a44" ${S(1.4)}/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${S(1.8)}/>` +
        [[.2, .3, .5], [.6, .7, .4], [.35, .8, .3]].map(([a, b2, l]) => `<path d="M${x + w * a},${y + h * b2} h${w * l * .3}" stroke="#7a5a34" stroke-opacity=".25" stroke-width=".8"/>`).join("") +
        `<path d="M${x + 2},${y + h * .62} L${x + w * .3},${y + h - 2}" stroke="#7a5a34" stroke-opacity=".25" stroke-width="1"/>`;
      // the string: down the front, across the front, over the top face to the back edge, and up the right side
      const sx = x + w * .46, sy = y + h * .5;
      b += `<path d="M${sx},${y} V${y + h} M${x},${sy} H${x + w}" stroke="#efe4cc" stroke-width="1.8"/><path d="M${sx},${y} L${sx + 5},${y - 5} M${x + w},${sy} L${x + w + 5},${sy - 5}" stroke="#efe4cc" stroke-width="1.6"/>` +
        `<path d="M${sx},${sy} c-7,-6 -11,1 0,0 c7,-6 11,1 0,0 M${sx},${sy} l-3,6 M${sx},${sy} l3,6" fill="none" stroke="#efe4cc" stroke-width="1.6"/><circle cx="${sx}" cy="${sy}" r="1.6" fill="#efe4cc"/>`;
      if (lab) b += `<rect x="${x + 4}" y="${y + 4}" width="${Math.min(22, w * .34)}" height="12" fill="#efe4cc" ${S(1)}/><path d="M${x + 6},${y + 8} h${Math.min(16, w * .26)} M${x + 6},${y + 11} h${Math.min(12, w * .2)} M${x + 6},${y + 14} h${Math.min(15, w * .24)}" stroke="#7a4e32" stroke-opacity=".5" stroke-width=".8"/>`;
      b += `<rect x="${x + w - 14}" y="${y + 4}" width="10" height="11" fill="${st}" stroke="#efe4cc" stroke-width="1.4" stroke-dasharray="1.6 1"/><rect x="${x + w - 12}" y="${y + 6}" width="6" height="5" fill="#efe4cc" opacity=".5"/>` +
        `<circle cx="${x + w - 16}" cy="${y + 13}" r="4.4" fill="none" stroke="#4a3a30" stroke-opacity=".4" stroke-width=".8"/><path d="M${x + w - 24},${y + 12} q2,-1.4 4,0 t4,0 t4,0" fill="none" stroke="#4a3a30" stroke-opacity=".4" stroke-width=".8"/>`;
      return b;
    };
    p += `<ellipse cx="318" cy="566" rx="58" ry="7" ${SH(.18)}/>` + parcel(282, 520, 70, 44, "#c99a5e", "#b85a4a") + parcel(290, 490, 54, 30, "#b89a74", "#4f6688") + parcel(300, 466, 34, 24, "#a8834f", "#6e8a52", false);
    p += `<g transform="translate(386 606)">` + [[-6, -150, -100, 2.6], [-26, -140, -125, 2.4], [8, -138, -75, 2.3], [-44, -116, -150, 2.3], [-20, -112, -112, 2.6], [4, -110, -88, 2.4], [-52, -86, -168, 2.0], [-34, -92, -138, 2.2]].map(([x, y, a, k], i) => { const px = -9 + (i % 3 - 1) * 5, py = -46; return `<path d="M${px},${py} Q${(px + x) / 2 + 0},${(py + y + 40) / 2 + 6} ${x},${y + 40}" fill="none" stroke="#4a6a3a" stroke-width="2"/>` +
      `<g transform="translate(${x} ${y + 40}) rotate(${a})"><path d="M0,0 C${4 * k},${-7 * k} ${12 * k},${-7 * k} ${17 * k},0 C${12 * k},${6 * k} ${4 * k},${6 * k} 0,0Z" fill="${["#4f7a45", "#5d8a50", "#6e9a52"][i % 3]}" ${S(1.4)}/>` +
      `<path d="M${1 * k},0 Q${8 * k},${-.8 * k} ${16 * k},0" fill="none" stroke="#3e6238" stroke-width="1.1"/>` +
      [4, 7.5, 11].map((v) => `<path d="M${v * k},${-.3 * k} l${2.4 * k},${-3.4 * k} M${v * k},${-.1 * k} l${2.4 * k},${3.2 * k}" stroke="#3e6238" stroke-opacity=".7" stroke-width=".8"/>`).join("") +
      `<path d="M${3 * k},${-2.6 * k} C${7 * k},${-4.4 * k} ${11 * k},${-4.4 * k} ${14 * k},${-2.4 * k}" fill="none" stroke="#a3c07e" stroke-opacity=".45" stroke-width="1"/></g>`; }).join("") +
      `<path d="M-30,0 L-26,-40 H8 L12,0Z" fill="#b87048" ${S(2)}/><path d="M-32,-44 H14 V-36 H-32Z" fill="#a8603e" ${S(1.6)}/></g>`;
    // hanging fern on the clock's beam hook, spilling down
    p += R.refined.hangingBasket({ x: 206, y: 32, len: 70, k: .8, top: 16 });
    R1.push(p);
    const bear = conductor(api, 323, 187, .5);
    return R1.map(refine).join("")
      .replace("@@TRAIN@@", refine(train(tr.id, api))).replace("@@BLIMP@@", refine(blimp(bl, 1.7))).replace("@@POSTER@@", refine(posterArt(po, 0, 0, api)))
      .replace("@@BAG@@", refine(suitcase(bg, 76, 566, api))).replace("@@BEAR@@", bear)
      .replace("@@ART@@", art ? `<svg x="98" y="${282 + BY}" width="100" height="145" viewBox="0 -40 200 290" overflow="visible">${inner(art)}</svg>` : "")
      .replace("@@PLUSH@@", inner(api.plush(api.pick("plush").id)));
  }
  const bigCloud = (x, y, k) => `<path d="M${x - 6 * k},${y + 1} c${-1 * k},${-6 * k} ${6 * k},${-8 * k} ${10 * k},${-4 * k} c${4 * k},${-6 * k} ${14 * k},${-4 * k} ${12 * k},${4 * k}Z" fill="#e6e0d0" opacity=".9"/><path d="M${x},${y} c${-2 * k},${-9 * k} ${8 * k},${-13 * k} ${13 * k},${-7 * k} c${2 * k},${-12 * k} ${19 * k},${-13 * k} ${21 * k},${-2 * k} c${8 * k},${-4 * k} ${15 * k},${4 * k} ${10 * k},${9 * k}Z" fill="#f5ecd6"/>` +
    `<path d="M${x + 2 * k},${y} h${40 * k} c${-5 * k},${3 * k} ${-32 * k},${3 * k} ${-40 * k},0Z" fill="#dfe3d6"/>`;
  const STYLE2 = `<style>.rm-anim.bn2-drift{animation:bn2-drift 16s ease-in-out infinite}` +
    `.rm-anim.bn2-lamp1{animation:bn2-lamp 2.4s ease-in-out infinite}.rm-anim.bn2-lamp2{animation:bn2-lamp 2.4s ease-in-out -1.2s infinite}` +
    `@keyframes bn2-drift{0%,100%{transform:translateX(0)}50%{transform:translateX(16px)}}` +
    `@keyframes bn2-lamp{0%,100%{opacity:1}50%{opacity:.35}}</style>`;

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const still = (api) => Object.assign({}, api, { reduced: true });
  const trainTile = (o, api) => { const id = api.uid("tt"); return `<defs><clipPath id="${id}"><rect x="4" y="10" width="72" height="60" rx="10"/></clipPath></defs><rect x="4" y="10" width="72" height="60" rx="10" fill="#bfe6f5"/>` +
    `<g clip-path="url(#${id})"><rect x="4" y="56" width="72" height="14" fill="#f3e6cf"/><g transform="translate(5 58) scale(.335)">${train(o.id, still(api))}</g></g><rect x="4" y="10" width="72" height="60" rx="10" fill="none" ${S(2.6)}/>`; };
  const posterTile = (o) => `<g transform="translate(14 6) scale(.62)">${routeMap(o, 0, 0)}</g>`;
  const cushionTile = (o, api) => { const id = api.uid("sw"); return `<defs>${pattern(id, o, 1.2)}</defs><path d="M8,58 C6,36 16,28 30,28 H50 C64,28 74,36 72,58Z" fill="url(#${id})" ${S(2.6)}/><rect x="4" y="56" width="72" height="12" rx="4" fill="${C.woodLight}" ${S(2.4)}/>`; };
  const bagTile = (o, api) => suitcase(o, 8, 76, still(api), .82);
  const friendTile = (o, api) => { const id = api.uid("ft"), art = api.cast(o.id);
    return `<defs><clipPath id="${id}"><rect x="6" y="6" width="68" height="68" rx="16"/></clipPath></defs><g clip-path="url(#${id})"><rect x="6" y="6" width="68" height="68" fill="${o.bg}"/>` +
      (art ? `<svg x="6" y="8" width="68" height="68" viewBox="4 -30 192 192" preserveAspectRatio="xMidYMin slice">${inner(art)}</svg>` : "") + `</g><rect x="6" y="6" width="68" height="68" rx="16" fill="none" ${S(2.6)}/>`; };
  const plushTile = (o, api) => `<svg x="-2" y="0" width="84" height="80" viewBox="-34 -50 268 306">${inner(api.plush(o.id))}</svg>`;
  const blimpTile = (o) => `<rect x="4" y="10" width="72" height="60" rx="10" fill="#bfe6f5"/>${cloud(10, 60, .55)}<g transform="translate(42 38) rotate(-4)">${blimp(o, 1.9)}</g><rect x="4" y="10" width="72" height="60" rx="10" fill="none" ${S(2.6)}/>`;
  const boothTile = (o, api) => `<rect x="12" y="8" width="56" height="68" rx="4" fill="${o.wood}" ${S(2.6)}/><rect x="12" y="8" width="56" height="10" rx="4" fill="${o.trim}" ${S(2.2)}/>` +
    `<path d="M20,52 V34 C20,24 30,20 40,20 C50,20 60,24 60,34 V52Z" fill="${o.dark}" ${S(2.2)}/><path d="M24,52 V35 C24,27 32,24 40,24 C48,24 56,27 56,35 V52" fill="#fff3d6" stroke="${o.trim}" stroke-width="2.6"/>` +
    (api ? ((c) => `<defs><clipPath id="${c}"><rect x="20" y="16" width="40" height="38"/></clipPath></defs><g clip-path="url(#${c})">${keep(conductor(still(api), 40, 30.5, .16))}</g>`)(api.uid("bt")) : "") + `<rect x="8" y="50" width="64" height="8" rx="3" fill="${o.trim}" ${S(2.2)}/>`;

  // ---------- the activity: get a ticket and ride (Jaime: "buy a ticket and ride... a beautiful scene that you drive
  // past"). The conductor bear prints your ticket, then you sit in the carriage while the country rolls past the window:
  // our station, then two stops in your ticket's own country (THEMES), then wherever your ticket says.
  // No timers that run out, nothing to get wrong; the last trip's ticket waits on the bench in the room. ----------
  const TRIPS = [
    { id: "sea", place: "Seaside", band: "#7fb6e8", sky: "#cfe3e6", hello: "Smell that sea air! Mind the seagulls." },
    { id: "hills", place: "Snowy Peaks", band: "#5fa877", sky: "#d6e4e6", hello: "Brr! Snowy Peaks. Wrap up warm." },
    { id: "fair", place: "The Big Top", band: "#9e3a48", sky: "#d8e6dc", hello: "The Big Top! I can hear the music already." },
    { id: "castle", place: "Castle Hill", band: "#cdb8ef", sky: "#dfe9e6", hello: "Castle Hill. Wave to the dragon for me!" },
    { id: "lanterns", place: "Lantern Town", band: "#e5534b", sky: "#3e4f72", hello: "Lantern Town, just in time for the lanterns." },
  ];
  const mixC = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, "0")).join("");
  // the landscape is drawn in 300-wide pieces (the window is 300 x 180; the track runs along y 160)
  const SEG = 300;
  // a soft leafy outline (the conservatory's leafy()): a wobbling ring of points joined by inward curves; dark: a few leaf strokes
  function leafy(cx, cy, rx, ry, fill, seed = 1, dark, line) {
    const n = Math.max(9, Math.round((rx + ry) / 3)), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, wob = 1 + .12 * Math.sin(i * 2.7 + seed * 1.9) + .06 * Math.cos(i * 5.1 + seed);
      pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob * (Math.sin(a) > .55 ? .86 : 1)]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      d += ` Q${(mx + (cx - mx) * .16).toFixed(1)},${(my + (cy - my) * .16).toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`; }
    let o = `<path d="${d}Z" fill="${fill}"${line ? ` stroke="${INK}" stroke-width="${line}"` : ""}/>`;
    if (dark) for (let i = 0; i < Math.round(n / 3); i++) {
      const a = i * 2.39 + seed, r = .55 * Math.sqrt((i + .5) / (n / 3)), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      o += `<path d="M${x.toFixed(1)},${y.toFixed(1)} q${(rx * .12).toFixed(1)},${(-ry * .14).toFixed(1)} ${(rx * .24).toFixed(1)},${(-ry * .05).toFixed(1)}" fill="none" stroke="${dark}" stroke-width="${Math.max(1, rx / 14).toFixed(1)}" stroke-linecap="round"/>`;
    }
    return o;
  }
  const G = ["#3e6238", "#4f7a45", "#5d8a50", "#6e9a52", "#86ad66"];
  // a leaf cluster (the conservatory's cluster()): many small pointed leaves fanned round (cx, cy), the back ones darker,
  // each pointing outward; r its reach, n how many, sz the leaf length
  const leafP = (l, w) => `M0,0 C${w},${-l * .3} ${w},${-l * .75} 0,${-l} C${-w},${-l * .75} ${-w},${-l * .3} 0,0Z`;
  function cluster(cx, cy, r, n, sz, seed = 0, cols = [G[1], G[4], G[2], G[3]]) {
    let back = "", front = "";
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, d = r * Math.sqrt((i + .6) / n), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .85;
      const rot = (a * 180 / Math.PI) + 90 + Math.sin(i * 3.1) * 25, l = sz * (.8 + .4 * ((i * 7) % 5) / 5);
      const lf = `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})" d="${leafP(l, l * .32)}" fill="${cols[(i * 3) % 4]}" stroke="${INK}" stroke-width="${Math.max(.5, sz / 9).toFixed(2)}"/>`;
      if (i < n * .45) back += lf; else front += lf;
    }
    return back + front;
  }
  // a tree: a tapering trunk that forks into two limbs, an uneven crown of three leafy lobes (dark at the back, lighter to
  // the upper left), fringed with clusters of pointed leaves so its edge is leaves, not a circle; a soft shadow on the ground
  const tree = (x, y, k = 1, c, seed = x * .13, m = Math.max(1, k / 1.1), n = (v) => Math.round(v * m * m), z = (v) => v * k / m) => `<ellipse cx="${x}" cy="${y + 1}" rx="${14 * k}" ry="${2.4 * k}" fill="#3a2a1a" opacity=".16"/>` +
    `<path d="M${x - 2.2 * k},${y} C${x - 1.6 * k},${y - 8 * k} ${x - 1.4 * k},${y - 14 * k} ${x - 5 * k},${y - 20 * k} M${x + 2.2 * k},${y} C${x + 1.6 * k},${y - 8 * k} ${x + 1.6 * k},${y - 14 * k} ${x + 5 * k},${y - 22 * k}" fill="none" stroke="${INK}" stroke-width="${1.4}"/>` +
    `<path d="M${x - 2.2 * k},${y} C${x - 1.6 * k},${y - 8 * k} ${x - 1.4 * k},${y - 14 * k} ${x - 5 * k},${y - 20 * k} L${x},${y - 16 * k} L${x + 5 * k},${y - 22 * k} C${x + 1.6 * k},${y - 14 * k} ${x + 1.6 * k},${y - 8 * k} ${x + 2.2 * k},${y}Z" fill="#74482d"/>` + +
    leafy(x + 4 * k, y - 25 * k, 11 * k, 9 * k, G[0], seed, null, 1.2) + leafy(x - 7 * k, y - 24 * k, 9 * k, 7.5 * k, c || G[1], seed + 1, null, 1.2) + leafy(x - 1 * k, y - 33 * k, 10 * k, 8 * k, c || G[1], seed + 2, null, 1.2) +
    cluster(x + 8 * k, y - 23 * k, 7 * k, n(9), z(6.4), seed, [G[0], G[1], G[2], G[1]]) + cluster(x - 10 * k, y - 22 * k, 6 * k, n(8), z(6), seed + 1, [G[1], G[2], G[3], G[2]]) +
    leafy(x - 3 * k, y - 29 * k, 8 * k, 6.5 * k, G[2], seed + 3, G[1]) + cluster(x - 2 * k, y - 36 * k, 7 * k, n(10), z(6.4), seed + 2, [G[2], G[4], G[3], G[3]]) +
    leafy(x - 5 * k, y - 34 * k, 4.6 * k, 3.6 * k, G[4], seed + 4);
  // pines in three tiers, a little snow on each tier's tips when it's cold
  const pine = (x, y, k = 1, snow) => `<path d="M${x},${y} V${y - 6 * k}" stroke="#74482d" stroke-width="${2.4 * k}"/>` + [[0, 14, 14], [10, 11, 12], [19, 8, 11]].map(([dy, hw, h]) =>
    `<path d="M${x - hw * k},${y - (5 + dy) * k} L${x},${y - (5 + dy + h) * k} L${x + hw * k},${y - (5 + dy) * k} Q${x},${y - (2 + dy) * k} ${x - hw * k},${y - (5 + dy) * k}Z" fill="#4f7a55" ${S(1.4)}/>` +
    (snow ? `<path d="M${x - hw * .45 * k},${y - (5 + dy + h * .55) * k} L${x},${y - (5 + dy + h) * k} L${x + hw * .45 * k},${y - (5 + dy + h * .55) * k} L${x + hw * .2 * k},${y - (5 + dy + h * .45) * k} L${x},${y - (5 + dy + h * .6) * k} L${x - hw * .2 * k},${y - (5 + dy + h * .45) * k}Z" fill="#f5ecd6"/>` : "")).join("");
  // a cottage: walls with a lit side and a shade side, a tiled roof with an overhang and a ridge, a chimney, a window with
  // mullions, a sill and a flower box, an arched door with a knob and a step
  const house = (x, y, w, h, wall, roof, k = 1) => {
    const rh = w * .48, ax = x + w / 2, chx = x + w * .68;
    const sx = chx + w * .065, sy = y - h - rh * .9 - 3;
    let b = `<path d="M${sx},${sy} C${sx - 3},${sy - 4} ${sx + 3},${sy - 7} ${sx},${sy - 11} C${sx - 2},${sy - 14} ${sx + 3},${sy - 16} ${sx + 1},${sy - 20}" fill="none" stroke="#efe4cc" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>` +
      `<rect x="${chx}" y="${y - h - rh * .9}" width="${w * .13}" height="${rh * .7}" fill="#a8603e" ${S(1.3)}/><rect x="${chx - 1}" y="${y - h - rh * .9 - 2.4}" width="${w * .13 + 2}" height="3" fill="#8a4a32" ${S(1)}/>` +
      `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${wall}" ${S(1.6)}/><rect x="${x + w - w * .2}" y="${y - h}" width="${w * .2}" height="${h}" fill="#3a2a1a" opacity=".1"/>` +
      `<path d="M${x - 4},${y - h + 1} L${ax},${y - h - rh} L${x + w + 4},${y - h + 1}Z" fill="${roof}" ${S(1.6)}/>`;
    for (let r = 1; r <= 2; r++) { const t = r / 3, yy = y - h - rh * t + 1, hx = (w / 2 + 4) * (1 - t); b += `<path d="M${(ax - hx).toFixed(1)},${yy.toFixed(1)} H${(ax + hx).toFixed(1)}" stroke="#3a2a1a" stroke-opacity=".22" stroke-width="1"/>`;
      for (let c = -2; c <= 2; c++) b += `<path d="M${(ax + c * hx / 2.6).toFixed(1)},${yy.toFixed(1)} v${(rh / 3).toFixed(1)}" stroke="#3a2a1a" stroke-opacity=".14" stroke-width=".9"/>`; }
    b += `<path d="M${x - 4},${y - h + 1} H${x + w + 4}" stroke="#3a2a1a" stroke-opacity=".25" stroke-width="2"/>`;
    const wx = x + w * .14, ww = Math.min(9, w * .26), wy = y - h + h * .2;
    b += `<rect x="${wx}" y="${wy}" width="${ww}" height="${ww}" fill="#a9c4cc" ${S(1.2)}/><path d="M${wx + ww / 2},${wy} V${wy + ww} M${wx},${wy + ww / 2} H${wx + ww}" stroke="#efe4cc" stroke-width="1"/>` +
      `<rect x="${wx - 1.4}" y="${wy + ww}" width="${ww + 2.8}" height="2.6" fill="#8a5a3a"/>` + [0, 1, 2].map((q) => `<circle cx="${wx + 1.4 + q * ww / 2.4}" cy="${wy + ww - .6}" r="1.4" fill="${["#c96a5a", "#d4a843", "#c98478"][q]}"/>`).join("") +
      `<path d="M${x + w * .58},${y} V${y - 9} C${x + w * .58},${y - 13} ${x + w * .84},${y - 13} ${x + w * .84},${y - 9} V${y}Z" fill="#8a5a3a" ${S(1.2)}/><circle cx="${x + w * .79}" cy="${y - 5}" r=".9" fill="#d4a843"/>` +
      `<rect x="${x + w * .55}" y="${y - 1}" width="${w * .32}" height="2" fill="#a89a84"/>`;
    return b;
  };
  // stone blocks drawn into a wall (a few staggered courses, no outlines: inner detail)
  const stones = (x, y, w, h, c = "#3a2a1a") => { let b = ""; for (let r = 0; r * 6 < h - 2; r++) { b += `<path d="M${x + 1},${y + r * 6 + 6} H${x + w - 1}" stroke="${c}" stroke-opacity=".14" stroke-width=".8"/>`;
    for (let q = (r % 2) * 5; q < w - 2; q += 10) b += `<path d="M${x + q + 1},${y + r * 6} v6" stroke="${c}" stroke-opacity=".12" stroke-width=".8"/>`; } return b; };
  // a stone bridge's body: one solid shape from under the deck down to the arch's feet, the arch opening cut out of its
  // bottom, its coursed stones kept inside it (the deck used to float over the arch with a gap, the stones spilling out)
  let BRN = 0;
  const bridgeBody = (d, fill, box, sc) => { const id = "st-br" + (++BRN);
    return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${stones(box[0], box[1], box[2], box[3], sc)}</g><path d="${d}" fill="none" ${S(1.4)}/>`; };
  // a castle: a curtain wall with crenellations and a gatehouse (an arched gate with a portcullis), two round towers with
  // arrow slits and conical tiled roofs with pennants, a taller keep behind with a window
  function castle(x, y, k = 1) {
    const T = (tx, w, h) => `<rect x="${tx}" y="${y - h}" width="${w}" height="${h}" fill="#d9c8ae" ${S(1.6)}/>` + stones(tx, y - h, w, h) + `<rect x="${tx + w - w * .25}" y="${y - h}" width="${w * .25}" height="${h}" fill="#3a2a1a" opacity=".1"/>` +
      `<rect x="${tx - 2}" y="${y - h - 4}" width="${w + 4}" height="5" fill="#cdb89a" ${S(1.3)}/>` +
      `<path d="M${tx - 3},${y - h - 4} L${tx + w / 2},${y - h - 4 - w * 1.2} L${tx + w + 3},${y - h - 4}Z" fill="#8a6a8a" ${S(1.6)}/>` +
      [.33, .62].map((t) => `<path d="M${tx + w / 2 - (w / 2 + 3) * (1 - t)},${y - h - 4 - w * 1.2 * t} H${tx + w / 2 + (w / 2 + 3) * (1 - t)}" stroke="#3a2a1a" stroke-opacity=".2" stroke-width="1"/>`).join("") +
      `<path d="M${tx + w / 2},${y - h - 4 - w * 1.2} V${y - h - 14 - w * 1.2}" stroke="#4a4a48" stroke-width="1.2"/><path d="M${tx + w / 2},${y - h - 14 - w * 1.2} l9,2.6 l-9,2.6Z" fill="#b85a4a" ${S(.9)}/>` +
      `<rect x="${tx + w / 2 - 1.4}" y="${y - h * .62}" width="2.8" height="8" rx="1.4" fill="#4a3a30"/>`;
    let b = `<g transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})">`;
    // the keep
    b += `<rect x="${x + 22}" y="${y - 62}" width="36" height="40" fill="#cdb89a" ${S(1.6)}/>` + stones(x + 22, y - 62, 36, 40) +
      [0, 1, 2, 3, 4].map((q) => `<rect x="${x + 22 + q * 8}" y="${y - 68}" width="5" height="6" fill="#cdb89a" ${S(1.2)}/>`).join("") +
      `<path d="M${x + 36},${y - 40} V${y - 48} C${x + 36},${y - 53} ${x + 44},${y - 53} ${x + 44},${y - 48} V${y - 40}Z" fill="#4a3a30"/><path d="M${x + 40},${y - 52} V${y - 40} M${x + 36},${y - 46} H${x + 44}" stroke="#a89a84" stroke-width=".9"/>`;
    // the curtain wall with its crenellations and the gate
    b += `<rect x="${x + 10}" y="${y - 30}" width="60" height="30" fill="#d9c8ae" ${S(1.6)}/>` + stones(x + 10, y - 30, 60, 30) +
      [0, 1, 2, 3, 4, 5, 6].map((q) => `<rect x="${x + 11 + q * 8.4}" y="${y - 35}" width="5" height="5.4" fill="#d9c8ae" ${S(1.2)}/>`).join("") +
      `<path d="M${x + 32},${y} V${y - 12} C${x + 32},${y - 20} ${x + 48},${y - 20} ${x + 48},${y - 12} V${y}Z" fill="#4a3a30" ${S(1.4)}/>` +
      [35, 40, 45].map((q) => `<path d="M${x + q},${y - 17} V${y - 4}" stroke="#8a7a6a" stroke-width="1"/>`).join("") + [-12, -8].map((q) => `<path d="M${x + 33},${y + q} H${x + 47}" stroke="#8a7a6a" stroke-width="1"/>`).join("") +
      `<path d="M${x + 30},${y - 21} C${x + 30},${y - 23} ${x + 50},${y - 23} ${x + 50},${y - 21}" fill="none" stroke="#a89a84" stroke-width="1.4"/>`;
    b += T(x, 16, 44) + T(x + 64, 16, 44) + `</g>`;
    return b;
  }
  // a lighthouse on its rocks: a tapered white tower with curved red bands, a door, a gallery with a railing, the lantern
  // room's glass panes with a warm light, a domed cap with a vane, a keeper's cottage beside it
  function lighthouse(x, y) {
    const W0 = 13, W1 = 8, H = 56, xa = (t, d) => (x + d * (W0 + (W1 - W0) * t)).toFixed(1), ya = (t) => (y - H * t).toFixed(1);
    // the rock reaches right under the keeper's cottage and down into the water (the cottage used to hang off its edge)
    let b = `<path d="M${x - 24},${y + 2} C${x - 22},${y - 6} ${x - 12},${y - 8} ${x - 6},${y - 4} C${x},${y - 9} ${x + 14},${y - 8} ${x + 18},${y - 3} C${x + 28},${y - 5} ${x + 38},${y - 4} ${x + 41},${y + 1} C${x + 43},${y + 5} ${x + 40},${y + 10} ${x + 33},${y + 10} H${x - 16} C${x - 22},${y + 9} ${x - 25},${y + 6} ${x - 24},${y + 2}Z" fill="#8f8270" ${S(1.6)}/>` +
      `<path d="M${x - 16},${y - 2} l5,-3 M${x + 8},${y - 3} l6,1 M${x + 22},${y} l4,-1" stroke="#3a2a1a" stroke-opacity=".25" stroke-width="1"/>` +
      house(x + 16, y - 2, 22, 14, "#efe4cc", "#4f6688") +
      `<path d="M${xa(0, -1)},${y - 2} L${xa(1, -1)},${ya(1)} H${xa(1, 1)} L${xa(0, 1)},${y - 2}Z" fill="#efe4cc" ${S(1.8)}/>`;
    [[.18, .32], [.56, .7]].forEach(([a, c]) => { b += `<path d="M${xa(a, -1)},${ya(a)} Q${x},${(+ya(a) + 2.4).toFixed(1)} ${xa(a, 1)},${ya(a)} L${xa(c, 1)},${ya(c)} Q${x},${(+ya(c) + 2.4).toFixed(1)} ${xa(c, -1)},${ya(c)}Z" fill="#b85a4a"/>`; });
    b += `<path d="M${x + 4},${y - 2} L${(+xa(1, 1) - 1).toFixed(1)},${ya(1)} H${xa(1, 1)} L${xa(0, 1)},${y - 2}Z" fill="#3a2a1a" opacity=".1"/>` +
      `<path d="M${x - 3},${y - 2} V${y - 9} C${x - 3},${y - 13} ${x + 3},${y - 13} ${x + 3},${y - 9} V${y - 2}Z" fill="#8a5a3a" ${S(1.1)}/><rect x="${x - 1.6}" y="${y - 30}" width="3.2" height="5" rx="1.6" fill="#a9c4cc" ${S(.9)}/>` +
      // the gallery and its railing
      `<rect x="${x - 13}" y="${y - H - 3}" width="26" height="4" fill="#4a4a48" ${S(1.3)}/>` + `<path d="M${x - 12},${y - H - 9} H${x + 12}" stroke="#4a4a48" stroke-width="1.2"/>` + [-12, -6, 0, 6, 12].map((q) => `<path d="M${x + q},${y - H - 3} V${y - H - 9}" stroke="#4a4a48" stroke-width="1"/>`).join("") +
      // the lantern room
      `<rect x="${x - 7}" y="${y - H - 16}" width="14" height="13" fill="#ecd59a" ${S(1.4)}/><path d="M${x - 2.4},${y - H - 16} V${y - H - 3} M${x + 2.4},${y - H - 16} V${y - H - 3}" stroke="#4a4a48" stroke-width="1"/><ellipse cx="${x}" cy="${y - H - 9.6}" rx="3" ry="3.6" fill="#f5e4a8"/>` +
      `<path d="M${x - 9},${y - H - 16} C${x - 8},${y - H - 25} ${x + 8},${y - H - 25} ${x + 9},${y - H - 16}Z" fill="#b85a4a" ${S(1.4)}/><path d="M${x},${y - H - 23} V${y - H - 30} M${x - 3},${y - H - 28} H${x + 4}" stroke="#4a4a48" stroke-width="1.2"/>`;
    return b;
  }
  // a windmill: a tapered stone tower with a door and a little window, a shingled cap, four lattice sails on a hub
  function windmill(x, y, spin) {
    let b = `<path d="M${x - 15},${y} L${x - 10},${y - 52} H${x + 10} L${x + 15},${y}Z" fill="#d9c8ae" ${S(1.8)}/>` + `<g clip-path="none">${stones(x - 13, y - 50, 26, 50)}</g>` +
      `<path d="M${x + 6},${y - 52} H${x + 10} L${x + 15},${y} H${x + 8}Z" fill="#3a2a1a" opacity=".1"/>` +
      `<path d="M${x - 4},${y} V${y - 10} C${x - 4},${y - 15} ${x + 4},${y - 15} ${x + 4},${y - 10} V${y}Z" fill="#8a5a3a" ${S(1.2)}/><rect x="${x - 3}" y="${y - 34}" width="6" height="7" rx="3" fill="#a9c4cc" ${S(1)}/>` +
      `<path d="M${x - 13},${y - 52} C${x - 12},${y - 66} ${x + 12},${y - 66} ${x + 13},${y - 52}Z" fill="#8a5a3a" ${S(1.6)}/><path d="M${x - 10},${y - 57} H${x + 10} M${x - 6},${y - 61} H${x + 6}" stroke="#3a2a1a" stroke-opacity=".22" stroke-width="1"/>`;
    const sail = (a) => `<g transform="rotate(${a})"><path d="M0,0 V-38" stroke="#74482d" stroke-width="2.2"/><rect x="1" y="-37" width="9" height="28" fill="#efe4cc" fill-opacity=".9" ${S(1.2)}/>` +
      [-30, -23, -16].map((q) => `<path d="M1,${q} H10" stroke="#a89a84" stroke-width=".9"/>`).join("") + `<path d="M5.5,-37 V-9" stroke="#a89a84" stroke-width=".9"/></g>`;
    b += `<g transform="translate(${x} ${y - 50})"><g${spin ? ` class="${spin}"` : ""}>${[20, 110, 200, 290].map(sail).join("")}</g><circle r="3.4" fill="#c9a050" ${S(1.3)}/></g>`;
    return b;
  }
  // round hay bales: a rolled side with its spiral, a few loose straws
  const bale = (x, y) => `<ellipse cx="${x - 1}" cy="${y + .4}" rx="15" ry="2.2" fill="#3a2a1a" opacity=".16"/><path d="M${x - 12},${y} V${y - 15} C${x - 12},${y - 20} ${x + 8},${y - 20} ${x + 8},${y - 15} V${y}Z" fill="#c9a050" ${S(1.4)}/>` +
    [-8, -3, 2].map((q) => `<path d="M${x + q},${y - 17} V${y - 1}" stroke="#a8823a" stroke-width=".9" opacity=".7"/>`).join("") +
    `<ellipse cx="${x + 8}" cy="${y - 8}" rx="6" ry="8.4" fill="#d9b878" ${S(1.4)}/><path d="M${x + 8},${y - 8} m-1.6,0 a1.6,2 0 1 1 1.6,2 a3.4,4.2 0 1 0 -3.4,-4.2 a5,6.4 0 1 1 5,6.4" fill="none" stroke="#a8823a" stroke-width="1"/>` +
    // a few loose straws lying in the grass at its foot (they used to stick up into the air)
    `<path d="M${x - 19},${y + 1.2} l5,-.8 M${x - 15},${y + 2.4} l4,.6 M${x + 10},${y + 1.6} l5,-.6" stroke="#c9a050" stroke-width="1.1" stroke-linecap="round"/>`;
  // the platform: its paving with the yellow edge line, a sloped ramp at its open end (the right end at the station you
  // leave from, the left end at the stop you arrive at), the name board on two posts
  const platform = (x, name, band, side = "start") => { const a = side === "start" ? 0 : 40, b = side === "start" ? 262 : 300;
    return `<path d="M${a},147 H${b} V158 H${a}Z" fill="#d9c8ae" ${S(1.8)}/><path d="M${a},150 H${b}" stroke="#d4a843" stroke-width="2" stroke-dasharray="8 5"/>` +
      (side === "start" ? `<path d="M262,147 L292,158 H262Z" fill="#cdb89a" ${S(1.6)}/>` : `<path d="M40,147 L10,158 H40Z" fill="#cdb89a" ${S(1.6)}/>`) +
      [30, 70, 110, 150, 190, 230, 270].filter((q) => q > a && q < b).map((q) => `<path d="M${q},151 V158" stroke="#3a2a1a" stroke-opacity=".15" stroke-width="1"/>`).join("") +
      `<path d="M62,147 V126 M118,147 V126" stroke="${INK}" stroke-width="3.4"/><path d="M62,147 V126 M118,147 V126" stroke="#74482d" stroke-width="1.6"/>` +
      `<rect x="50" y="108" width="80" height="21" rx="3" fill="#efe4cc" ${S(1.8)}/><rect x="50" y="108" width="80" height="5" rx="2.5" fill="${band}"/>` +
      `<text x="90" y="125" text-anchor="middle" font-size="${name.length > 10 ? 9.4 : 10.6}" ${FONT} fill="${INK}">${name}</text>`; };
  // little things for the stops: a gull, a small sail, a reed tuft, a sparkle
  const gull = (x, y, k = 1) => `<path d="M${x - 6 * k},${y} q${3 * k},${-3.4 * k} ${6 * k},0 q${3 * k},${-3.4 * k} ${6 * k},0" fill="none" stroke="#5a5048" stroke-width="1.2" stroke-linecap="round"/>`;
  const sail = (x, y, k, c) => `<path d="M${x - 7 * k},${y} H${x + 7 * k} L${x + 5 * k},${y + 2.4 * k} H${x - 5 * k}Z" fill="#8a5a3a"/><path d="M${x},${y} V${y - 12 * k} L${x + 6 * k},${y - 1 * k}Z" fill="${c}"/><path d="M${x - .6},${y - 10 * k} L${x - 5 * k},${y - 1 * k} H${x - .6}Z" fill="#efe4cc"/>`;
  const tuft = (x, y, k = 1, c = "#8fa06a") => `<path d="M${x},${y} q${-3 * k},${-6 * k} ${-6 * k},${-9 * k} M${x},${y} q${0},${-7 * k} ${1 * k},${-11 * k} M${x},${y} q${3 * k},${-5 * k} ${7 * k},${-8 * k}" fill="none" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/>`;
  const spark = (x, y, r, c = "#f5ecd6", cls = "") => `<path class="${cls}" d="M${x},${y - r} Q${x + r * .18},${y - r * .18} ${x + r},${y} Q${x + r * .18},${y + r * .18} ${x},${y + r} Q${x - r * .18},${y + r * .18} ${x - r},${y} Q${x - r * .18},${y - r * .18} ${x},${y - r}Z" fill="${c}"/>`;
  // the seaside at golden afternoon: a low sun with its path on the water, a far headland with a cottage, two sails,
  // gulls; a pier on posts with a lamp; a row of beach huts on the sand, a striped-free umbrella, deck chair, sandcastle,
  // dune grass and shells
  function seaside() {
    let d = `<!--sky-->` + `<circle cx="196" cy="20" r="15" fill="#f3d894" ${S(1.2)}/>` +
      `<path d="M120,26 H170 M214,30 H262 M150,36 H190" stroke="#efe4cc" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>` +
      bigCloud(60, -6, 1.2) + bigCloud(230, -24, .9) + gull(90, 30) + gull(104, 22, .8) + gull(240, 44, .7) + `<!--/sky-->`;
    // the sea: its horizon and tones the same as the travel sea behind (THEMES.sea.far), so there is no hard-edged block
    // where the arrival starts; at the left the shore curves in (sand, the travel dunes' colour) under the pier; the
    // sun's path on the water
    d += `<rect x="0" y="66" width="300" height="66" fill="#8aa2bc"/><rect x="0" y="66" width="300" height="5" fill="#9fb3c4"/><path d="M120,96 H300 V132 H150 C140,120 130,106 120,96Z" fill="#7d97b5" opacity=".55"/>` +
      `<path d="M-2,102 C14,108 30,120 46,132 H-2Z" fill="#dcc596"/><path d="M-2,102 C14,108 30,120 46,132" fill="none" stroke="#efe4cc" stroke-width="1.8" stroke-linecap="round"/>` +
      [[66, 26], [72, 30], [79, 22], [86, 26], [94, 18], [102, 20], [110, 14], [118, 16]].map(([y, w], q) => `<path d="M${196 - w / 2 + (q % 2 ? 3 : -3)},${y} h${w}" stroke="#f3d894" stroke-width="${2.4 - q * .14}" stroke-linecap="round" opacity="${.9 - q * .05}"/>`).join("") +
      [[30, 92, 18], [70, 100, 22], [140, 88, 14], [250, 96, 20], [120, 112, 26], [230, 116, 18]].map(([x, y, w]) => `<path d="M${x},${y} q${w / 4},-2 ${w / 2},0 t${w / 2},0" fill="none" stroke="#c9d6dc" stroke-width="1.1"/>`).join("");
    // the far headland with a cottage and trees
    d += `<g transform="translate(0 6)"><path d="M-10,60 C10,46 40,40 70,44 C90,46 104,52 116,60Z" fill="#8f9f86" ${S(1.2)}/><path d="M70,44 C90,46 104,52 116,60 H86 C82,54 76,48 70,44Z" fill="#3a2a1a" opacity=".1"/>` +
      `<rect x="48" y="40" width="9" height="7" fill="#efe4cc"/><path d="M47,40 L52.5,36 L58,40Z" fill="#b85a4a"/>` + tree(26, 48, .22, G[1], 2) + tree(34, 47, .28, G[2], 3) + tree(41, 48, .2, G[1], 5) + tree(70, 48, .24, G[2], 4) + tree(79, 49, .2, G[1], 6) + tree(89, 51, .18, G[2], 7) + `</g>` +
      sail(118, 74, .9, "#d4a843") + sail(238, 82, .7, "#b85a4a");
    // the pier: a planked deck on posts going out to sea, their reflections, a lamp post at the end
    d += [28, 44, 60, 76, 92].map((x) => `<rect x="${x - 1.6}" y="104" width="3.2" height="18" fill="#5a3a26"/><path d="M${x},123 v6" stroke="#5a3a26" stroke-opacity=".3" stroke-width="2.4"/>`).join("") +
      `<rect x="16" y="100" width="88" height="5" fill="#a8743f" ${S(1.2)}/><path d="M16,98 H104" stroke="#74482d" stroke-width="1.4"/>` + [20, 36, 52, 68, 84, 100].map((x) => `<path d="M${x},98 V100" stroke="#74482d" stroke-width="1.2"/>`).join("") +
      `<path d="M98,98 V80" stroke="#4a4a48" stroke-width="1.6"/><path d="M95,80 H101 L100,76 H96Z" fill="#ecd59a" ${S(1)}/>`;
    // the beach: wet sand at the waterline with foam, dry sand, dunes
    d += `<path d="M0,124 C60,118 150,122 300,116 V160 H0Z" fill="#d8c090"/><path d="M0,124 C60,118 150,122 300,116" fill="none" stroke="#efe4cc" stroke-width="2.2"/>` +
      `<path d="M0,130 C70,124 160,128 300,122 V160 H0Z" fill="#e8d4a8"/><path d="M180,140 C210,126 250,124 300,128 V160 H170Z" fill="#dcc596"/>`;
    // beach huts in a row, each with a pitched roof, a door and plank walls
    [[196, "#a3b58e", "#6e8a52"], [216, "#c98478", "#a8603e"], [236, "#7d97b5", "#4f6688"], [256, "#d4a843", "#a8823a"]].forEach(([x, wc, rc]) => {
      d += `<rect x="${x}" y="110" width="17" height="18" fill="${wc}" ${S(1.3)}/>` + [4, 8.5, 13].map((q) => `<path d="M${x + q},112 V128" stroke="#3a2a1a" stroke-opacity=".12" stroke-width=".8"/>`).join("") +
        `<path d="M${x - 2},110.6 L${x + 8.5},102 L${x + 19},110.6Z" fill="${rc}" ${S(1.3)}/><path d="M${x + 5},128 V119 C${x + 5},116 ${x + 12},116 ${x + 12},119 V128Z" fill="#efe4cc" ${S(.9)}/>` +
        `<rect x="${x - 1}" y="128" width="19" height="2" fill="#a89a84"/>`;
    });
    // umbrella, deck chair, bucket and spade, a sandcastle with a flag, shells, dune grass
    d += `<path d="M150,140 V114" stroke="#74482d" stroke-width="1.6"/><path d="M130,118 C134,104 166,104 170,118 ${[0, 1, 2, 3].map(() => "a5,3 0 0 1 -10,0").join(" ")}Z" fill="#b85a4a" ${S(1.3)}/>` +
      `<path d="M150,105 C146,110 142,114 140,118 M150,105 C154,110 158,114 160,118" fill="none" stroke="#efe4cc" stroke-width="1.2"/><ellipse cx="150" cy="141" rx="18" ry="2.4" fill="#3a2a1a" opacity=".12"/>` +
      `<path d="M160,142 L168,128 M168,128 H178 L172,142" fill="none" stroke="#74482d" stroke-width="1.4"/><path d="M168,129 L177,129 L173,138 L164,138Z" fill="#4f6688" opacity=".9"/>` +
      `<g transform="translate(92 -2)">` +
      `<path d="M110,142 L112,132 H130 L132,142Z" fill="#d8b884" ${S(1.2)}/><rect x="114" y="126" width="6" height="6" fill="#d8b884" ${S(1)}/><rect x="122" y="126" width="6" height="6" fill="#d8b884" ${S(1)}/><path d="M117,126 V118 l5,2 l-5,2" fill="#b85a4a" stroke="#4a4a48" stroke-width=".8"/>` +
      `<path d="M116,142 V137 C116,135 120,135 120,137 V142Z" fill="#a8834f"/>` +
      `</g><g transform="translate(140 -2)"><path d="M94,144 L92,136 H101 L99,144Z" fill="#d4a843" ${S(1)}/><path d="M92,136 C92,131 101,131 101,136" fill="none" stroke="#4a4a48" stroke-width=".9"/>` +
      `</g>` +
      `<path d="M140,144 c2,-3 5,-3 6,0Z M200,138 c1.4,-2.4 4,-2.4 5,0Z" fill="#efd9c4" ${S(.8)}/>` + tuft(182, 136) + tuft(190, 138, .8) + tuft(286, 134) + tuft(10, 140) + tuft(20, 142, .8);
    return d;
  }
  // Snowy Peaks on a soft morning: three ranges of mountains (the far ones paler), snow caps with drips and shaded faces,
  // a frozen lake holding their reflections, a pine forest on its far shore, a log cabin with smoke from its chimney,
  // snowbanks and big snow-tipped pines in front, a sled, footprints, and snow sparkle
  function peaks() {
    const mtn = (x, y, w, h, c, sh, cap) => {
      const L = x - w / 2, Rr = x + w / 2;
      let m = `<path d="M${L},${y} L${x - w * .12},${y - h * .7} L${x},${y - h} L${x + w * .16},${y - h * .76} L${Rr},${y}Z" fill="${c}" ${S(1.3)}/>` +
        `<path d="M${x},${y - h} L${x + w * .16},${y - h * .76} L${Rr},${y} H${x + w * .06} L${x + w * .02},${y - h * .5}Z" fill="${sh}"/>` +
        `<path d="M${x - w * .2},${y - h * .5} L${x - w * .1},${y - h * .38} M${x + w * .1},${y - h * .4} L${x + w * .2},${y - h * .26}" stroke="#3a2a1a" stroke-opacity=".12" stroke-width="1"/>`;
      if (cap) { const t = .34; m += `<path d="M${x - w * .12 * (1 - .15)},${y - h * .72} L${x},${y - h} L${x + w * .16 * .95},${y - h * .77} L${x + w * .1},${y - h * (1 - t) + 4} L${x + w * .05},${y - h * (1 - t) - 2} L${x},${y - h * (1 - t) + 5} L${x - w * .05},${y - h * (1 - t) - 1} L${x - w * .09},${y - h * (1 - t) + 3}Z" fill="#efe4cc" ${S(1)}/>` +
        `<path d="M${x},${y - h} L${x + w * .16 * .95},${y - h * .77} L${x + w * .1},${y - h * (1 - t) + 4} L${x + w * .03},${y - h * .8}Z" fill="#c9d0dc"/>`; }
      return m;
    };
    let d = `<!--sky-->` + `<circle cx="226" cy="6" r="13" fill="#f3e4b8" ${S(1.2)}/>` + bigCloud(50, 0, 1.1) + bigCloud(180, -24, .8) +
      [[40, -30], [120, -10], [170, 12], [250, -4], [90, 24], [210, 30], [140, -34]].map(([x, y]) => spark(x, y, 2, "#efe4cc")).join("") + `<!--/sky-->`;
    d += mtn(40, 92, 120, 46, "#b8c0d4", "#a8b0c6", true) + mtn(260, 92, 130, 52, "#b8c0d4", "#a8b0c6", true) +
      mtn(110, 94, 150, 82, "#8f9fb8", "#7a8aa6", true) + mtn(210, 94, 120, 64, "#8f9fb8", "#7a8aa6", true) +
      `<path d="M-10,96 C30,84 70,88 100,92 C140,86 200,84 240,90 C270,86 290,88 310,92 V100 H-10Z" fill="#6e8098"/>`;
    // the forest on the far shore: rows of small pines in three tones
    for (let q = 0; q < 26; q++) { const x = -4 + q * 12 + (q % 3) * 2, k = .32 + ((q * 7) % 5) * .03; d += pine(x, 100 - (q % 2) * 1.4, k, q % 3 === 0).replace(/#4f7a55/g, ["#3e6238", "#4f7a55", "#5d7a5a"][q % 3]); }
    // the frozen lake: pale ice, the mountains' reflection, sheen lines
    d += `<path d="M-10,100 H310 V118 C230,122 80,122 -10,118Z" fill="#c9d6dc"/>` +
      `<g opacity=".35" transform="translate(0 200) scale(1 -1)">${mtn(110, 100, 150, 30, "#8f9fb8", "#7a8aa6")}${mtn(210, 100, 120, 24, "#8f9fb8", "#7a8aa6")}</g>` +
      [[30, 106, 30], [120, 110, 46], [200, 105, 28], [250, 112, 34], [80, 114, 24]].map(([x, y, w]) => `<path d="M${x},${y} h${w}" stroke="#efe4cc" stroke-width="1.2" stroke-linecap="round"/>`).join("");
    // the log cabin by the lake: stacked logs, a snowy roof, a lit window, a chimney with smoke curling up
    const cx = 212, cy = 126;
    d += `<path d="M-10,124 C30,116 80,120 120,124 C170,116 240,118 310,122 V160 H-10Z" fill="#efe4cc"/><path d="M60,130 C90,126 120,128 150,132 C120,134 90,134 60,130Z M200,136 C230,132 260,132 290,136 C260,138 230,138 200,136Z" fill="#c9d0dc"/>`;
    d += `<rect x="${cx + 18}" y="${cy - 34}" width="6" height="12" fill="#8f8270" ${S(1.1)}/>` +
      `<path d="M${cx + 21},${cy - 36} C${cx + 16},${cy - 42} ${cx + 26},${cy - 46} ${cx + 20},${cy - 52} C${cx + 15},${cy - 57} ${cx + 24},${cy - 62} ${cx + 19},${cy - 68}" fill="none" stroke="#efe4cc" stroke-width="3" stroke-linecap="round" opacity=".85"/>` +
      `<rect x="${cx}" y="${cy - 18}" width="34" height="18" fill="#8a5a3a" ${S(1.4)}/>` + [0, 1, 2, 3].map((r) => `<path d="M${cx},${cy - 18 + r * 4.6 + 4.4} H${cx + 34}" stroke="#5a3a26" stroke-width="1"/>`).join("") +
      [0, 1, 2, 3].map((r) => `<circle cx="${cx}" cy="${cy - 15.6 + r * 4.6}" r="2" fill="#c48e58" ${S(.8)}/><circle cx="${cx + 34}" cy="${cy - 15.6 + r * 4.6}" r="2" fill="#c48e58" ${S(.8)}/>`).join("") +
      `<path d="M${cx - 4},${cy - 17} L${cx + 17},${cy - 32} L${cx + 38},${cy - 17}Z" fill="#74482d" ${S(1.4)}/><path d="M${cx - 5},${cy - 16} L${cx + 17},${cy - 33} L${cx + 39},${cy - 16} C${cx + 30},${cy - 19} ${cx + 4},${cy - 19} ${cx - 5},${cy - 16}Z" fill="#efe4cc" ${S(1.2)}/>` +
      `<rect x="${cx + 5}" y="${cy - 13}" width="8" height="7" fill="#ecd59a" ${S(1)}/><path d="M${cx + 9},${cy - 13} V${cy - 6}" stroke="#5a3a26" stroke-width=".9"/><path d="M${cx + 20},${cy} V${cy - 11} H${cx + 28} V${cy}Z" fill="#5a3a26" ${S(1)}/>` +
      `<path d="M${cx + 38},${cy} h10 v-5 h-10Z" fill="#a8743f" ${S(1)}/><path d="M${cx + 40},${cy - 5} v5 M${cx + 44},${cy - 5} v5" stroke="#74482d" stroke-width=".8"/>`;
    // snowbanks in front, shadows in their hollows, footprints to the cabin, a sled leaning on a bank, big pines
    d += 
      [[150, 140], [160, 137], [170, 134], [180, 131], [190, 129], [200, 127]].map(([x, y], q) => `<ellipse cx="${x + (q % 2) * 3}" cy="${y}" rx="1.8" ry="1" fill="#c9d0dc"/>`).join("") +
      `<g transform="rotate(-50 140 132)"><path d="M120,136 H156 C162,136 162,128 156,129" fill="none" stroke="${INK}" stroke-width="3"/><path d="M120,136 H156 C162,136 162,128 156,129" fill="none" stroke="#a89a84" stroke-width="1.4"/>` +
        `<path d="M126,136 V132 M148,136 V132" stroke="#4a4a48" stroke-width="1.4"/><rect x="122" y="127" width="32" height="5" rx="1.4" fill="#b85a4a" ${S(1.2)}/>` + [130, 138, 146].map((x) => `<path d="M${x},127 V132" stroke="#8a3a2e" stroke-width=".9"/>`).join("") + `</g>` +
      pine(52, 146, 1.2, true) + pine(70, 142, .85, true) + pine(262, 146, 1.15, true) + pine(246, 142, .8, true) +
      [[60, 120], [100, 128], [176, 122], [240, 126], [290, 130], [120, 140], [10, 128]].map(([x, y]) => spark(x, y, 2.4, "#ffffff".replace("ffffff", "f5ecd6"))).join("");
    return d;
  }
  // The Big Top at golden hour: a big wheel with its gondolas on an A-frame, a helter-skelter with its spiral slide,
  // the big top with panels and a valance, a smaller tent, bunting strung between two poles, a balloon cart, a lemonade
  // stall and a sweet stall with scalloped awnings, grass with a sandy path, warm evening clouds
  function fairground() {
    let d = `<!--sky-->` + `<circle cx="206" cy="-22" r="12" fill="#f3d894" ${S(1.2)}/>` + bigCloud(150, -10, 1.2) + bigCloud(250, 20, .9).replace(/#f5ecd6/g, "#f3e0c4") + gull(200, 0, .7) + `<!--/sky-->`;
    d += `<path d="M-10,104 C40,90 100,94 150,100 C200,92 260,92 310,100 V130 H-10Z" fill="#a3b58e"/>` + tree(14, 106, .7) + tree(290, 104, .8, G[2]);
    // grass and a sandy path in front (drawn first, everything stands on it)
    d += `<path d="M-10,130 C60,126 200,128 310,126 V160 H-10Z" fill="#8fa86e"/><path d="M110,160 C120,146 130,138 150,132 C170,138 182,148 190,160Z" fill="#d8c090"/>` +
      tuft(20, 140) + tuft(60, 144, .8) + tuft(230, 142) + tuft(270, 146, .8) + daisy(36, 146, .6, "#efe4cc", "#d4a843") + daisy(250, 150, .6, "#c98478", "#d4a843");
    // the big wheel
    const wx = 92, wy = 44, wr = 38;
    d += `<path d="M${wx},${wy} L${wx - 26},116 M${wx},${wy} L${wx + 26},116" stroke="${INK}" stroke-width="4.4"/><path d="M${wx},${wy} L${wx - 26},116 M${wx},${wy} L${wx + 26},116" stroke="#efe4cc" stroke-width="2.2"/>` +
      `<path d="M${wx - 18},94 H${wx + 18}" stroke="#efe4cc" stroke-width="1.6"/>` +
      Array.from({ length: 12 }, (_, q) => { const a = q * Math.PI / 6; return `<path d="M${wx},${wy} L${(wx + Math.cos(a) * wr).toFixed(1)},${(wy + Math.sin(a) * wr).toFixed(1)}" stroke="#d9c8ae" stroke-width="1.1"/>`; }).join("") +
      `<circle cx="${wx}" cy="${wy}" r="${wr}" fill="none" stroke="${INK}" stroke-width="3.4"/><circle cx="${wx}" cy="${wy}" r="${wr}" fill="none" stroke="#b85a4a" stroke-width="1.8"/><circle cx="${wx}" cy="${wy}" r="${wr - 5}" fill="none" stroke="#d9c8ae" stroke-width="1"/>` +
      Array.from({ length: 12 }, (_, q) => { const a = q * Math.PI / 6 + .26, x = wx + Math.cos(a) * wr, y = wy + Math.sin(a) * wr, c = ["#4f6688", "#d4a843", "#7d8f55", "#c98478"][q % 4];
        return `<path d="M${x.toFixed(1)},${y.toFixed(1)} v3" stroke="#4a4a48" stroke-width="1"/><path d="M${(x - 4).toFixed(1)},${(y + 3).toFixed(1)} h8 l-1,5 h-6Z" fill="${c}" ${S(1)}/><path d="M${(x - 4.6).toFixed(1)},${(y + 3).toFixed(1)} h9.2" stroke="#efe4cc" stroke-width="1"/>`; }).join("") +
      `<circle cx="${wx}" cy="${wy}" r="4" fill="#d4a843" ${S(1.2)}/>`;
    // the helter-skelter: a tapering tower wound with its slide, a cone roof and a pennant
    const hx = 170;
    d += `<path d="M${hx - 12},120 L${hx - 8},46 H${hx + 8} L${hx + 12},120Z" fill="#efe4cc" ${S(1.4)}/>` +
      [0, 1, 2, 3, 4].map((q) => `<path d="M${hx - 12 + q * .8},${110 - q * 14} C${hx - 4},${104 - q * 14} ${hx + 6},${102 - q * 14} ${hx + 12 - q * .8},${98 - q * 14} L${hx + 12 - q * .8},${102 - q * 14} C${hx + 6},${107 - q * 14} ${hx - 4},${109 - q * 14} ${hx - 12 + q * .8},${115 - q * 14}Z" fill="#b85a4a"/>`).join("") +
      `<path d="M${hx - 11},46 L${hx},28 L${hx + 11},46Z" fill="#4f6688" ${S(1.3)}/><path d="M${hx},28 V20" stroke="#4a4a48" stroke-width="1"/><path d="M${hx},20 l7,2 l-7,2Z" fill="#d4a843"/><path d="M${hx - 3},120 V112 C${hx - 3},109 ${hx + 3},109 ${hx + 3},112 V120Z" fill="#5a3a26"/>`;
    // the big top
    const tx = 244, ty = 124;
    d += `<path d="M${tx - 44},${ty} V${ty - 30} H${tx + 44} V${ty}Z" fill="#efe4cc" ${S(1.6)}/>` + [-33, -11, 11, 33].map((q) => `<rect x="${tx + q - 5.5}" y="${ty - 30}" width="11" height="30" fill="#b85a4a"/>`).join("") +
      `<path d="M${tx - 9},${ty} V${ty - 16} C${tx - 9},${ty - 22} ${tx + 9},${ty - 22} ${tx + 9},${ty - 16} V${ty}Z" fill="#4a3a30" ${S(1.2)}/><path d="M${tx - 9},${ty - 16} L${tx - 3},${ty} M${tx + 9},${ty - 16} L${tx + 3},${ty}" stroke="#efe4cc" stroke-width="1.4"/>` +
      `<path d="M${tx - 48},${ty - 30} L${tx},${ty - 66} L${tx + 48},${ty - 30}Z" fill="#efe4cc" ${S(1.6)}/>` + [-1, 1].map((sd) => `<path d="M${tx},${ty - 66} L${tx + sd * 24},${ty - 30} H${tx + sd * 36}Z M${tx},${ty - 66} L${tx + sd * 6},${ty - 30} H${tx + sd * 16}Z" fill="#b85a4a"/>`).join("") +
      `<path d="M${tx - 48},${ty - 30} ${Array.from({ length: 12 }, () => "a4,4 0 0 0 8,0").join(" ")}" fill="#d4a843" ${S(1.2)}/>` +
      `<path d="M${tx},${ty - 66} V${ty - 78}" stroke="#4a4a48" stroke-width="1.4"/><path d="M${tx},${ty - 78} l11,3 l-11,3Z" fill="#d4a843" ${S(1)}/><path d="M${tx - 48},${ty - 30} L${tx - 56},${ty} M${tx + 48},${ty - 30} L${tx + 56},${ty}" stroke="#74482d" stroke-width="1"/>`;
    // bunting between two poles (tied at both ends)
    d += `<path d="M126,120 V60 M206,120 V64" stroke="${INK}" stroke-width="3"/><path d="M126,120 V60 M206,120 V64" stroke="#a8743f" stroke-width="1.4"/><circle cx="126" cy="59" r="2" fill="#d4a843"/><circle cx="206" cy="63" r="2" fill="#d4a843"/>` +
      `<path d="M126,62 C150,78 182,80 206,66" fill="none" stroke="#4a4a48" stroke-width="1"/>` +
      [[134, 68], [144, 72.6], [154, 75.6], [164, 76.8], [174, 76.6], [184, 74.6], [194, 71]].map(([x, y], q) => `<path d="M${x - 3.4},${y} L${x + 3.4},${y} L${x},${y + 7}Z" fill="${["#b85a4a", "#d4a843", "#4f6688", "#7d8f55"][q % 4]}"/>`).join("");
    // the stalls: a lemonade stall and a sweet stall, scalloped awnings on posts, a counter with jars
    const stall = (x, c, goods) => `<path d="M${x},134 V112 M${x + 30},134 V112" stroke="#74482d" stroke-width="1.6"/><rect x="${x - 1}" y="122" width="32" height="12" fill="#c48e58" ${S(1.3)}/>` +
      `<path d="M${x - 3},112 H${x + 33} V106 L${x + 15},100 L${x - 3},106Z" fill="${c}" ${S(1.3)}/><path d="M${x - 3},112 ${Array.from({ length: 6 }, () => "a3,3 0 0 0 6,0").join(" ")}" fill="#efe4cc" ${S(1)}/>` + goods;
    d += stall(196, "#c98478", [202, 210, 218].map((x, q) => `<circle cx="${x}" cy="118" r="3.2" fill="${["#c98478", "#efe4cc", "#a3b58e"][q]}" ${S(.8)}/><path d="M${x},121 v3" stroke="#efe4cc" stroke-width="1"/>`).join(""));
    // the balloon cart: a little cart with a wheel and balloons tied to it
    d += `<g transform="translate(6 0)">` + `<rect x="136" y="128" width="20" height="8" fill="#4f6688" ${S(1.2)}/><circle cx="141" cy="137" r="2.6" fill="#5a3a26"/><circle cx="152" cy="137" r="2.6" fill="#5a3a26"/>` +
      [[132, 100, "#b85a4a"], [142, 94, "#d4a843"], [152, 98, "#7d97b5"], [160, 104, "#a3b58e"]].map(([x, y, c]) => `<path d="M146,128 Q${(146 + x) / 2},${(128 + y) / 2 + 4} ${x},${y + 6}" fill="none" stroke="#4a4a48" stroke-width=".7"/><path d="M${x},${y - 6} C${x + 5},${y - 6} ${x + 5},${y + 3} ${x},${y + 6} C${x - 5},${y + 3} ${x - 5},${y - 6} ${x},${y - 6}Z" fill="${c}" ${S(1)}/><path d="M${x - 2},${y - 3} q1,-1.4 2,-1.6" stroke="#efe4cc" stroke-width=".9" fill="none"/>`).join("") + `</g>`;
    return d;
  }
  // Castle Hill: blue ranges far off, the castle on its green hill, a road winding up between low stone walls, a village of
  // cottages with smoke from their chimneys on the slope, woods at the hill's foot, and a river with a stone bridge in front
  function castleHill() {
    const smoke = (x, y) => `<path d="M${x},${y} C${x - 4},${y - 5} ${x + 4},${y - 9} ${x},${y - 14} C${x - 3},${y - 18} ${x + 3},${y - 21} ${x + 1},${y - 25}" fill="none" stroke="#efe4cc" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
    let d = `<!--sky-->` + bigCloud(60, -20, 1.1) + bigCloud(230, -4, 1) + gull(150, -10, .8) + gull(162, -16, .6) + `<!--/sky-->`;
    d += `<path d="M-10,80 L30,56 L60,70 L100,50 L140,72 L180,58 L220,74 L260,54 L310,76 V100 H-10Z" fill="#b8c0d4"/>` +
      `<path d="M30,56 L60,70 L44,72Z M100,50 L140,72 L118,74Z M260,54 L310,76 L282,78Z" fill="#a8b0c6"/>` +
      `<path d="M-10,96 C50,84 120,86 160,92 C220,84 270,86 310,92 V120 H-10Z" fill="#a3b58e"/>`;
    // the hill and its castle
    d += `<path d="M70,124 C96,70 150,44 186,44 C226,44 264,80 290,124Z" fill="#8fa86e" ${S(1.6)}/><path d="M186,44 C226,44 264,80 290,124 H250 C236,90 214,62 186,44Z" fill="#3a2a1a" opacity=".08"/>` +
      `<path d="M132,90 C150,94 170,96 182,100" fill="none" stroke="#6e8a52" stroke-width="1" stroke-dasharray="3 3"/><path d="M110,108 C140,110 220,112 266,110" fill="none" stroke="#6e8a52" stroke-width="1" stroke-dasharray="3 3"/>` +
      castle(150, 60, 1.05) +
      // the hilltop's grass comes up round the castle's foot, so it stands on the hill rather than floating over it
      `<path d="M131,60 Q182,50 233,60 L240,70 H126Z" fill="#8fa86e"/><path d="M131,60 Q182,50 233,60" fill="none" ${S(1.6)}/>`;
    // the road up: a sandy track winding from the bridge to the gate, edged with a low stone wall
    d += `<path d="M192,57 C200,66 172,68 176,78 C180,90 214,92 206,106 C200,116 160,116 150,130" fill="none" stroke="#d9c8ae" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M195,58 C203,66 176,68 180,78 C184,89 218,92 210,106 C204,118 166,118 157,131" fill="none" stroke="#a89a84" stroke-width="1.4" stroke-dasharray="3 1.4"/>`;
    // the village on the slope: cottages with smoke, trees between them
    d += smoke(110, 82) + smoke(238, 86) + house(96, 104, 22, 16, "#efe4cc", "#b85a4a") + house(224, 108, 22, 16, "#e6d8b8", "#4f6688") + house(248, 118, 20, 14, "#efe4cc", "#6e8a52") +
      tree(126, 108, .55) + tree(216, 112, .6, G[2]) + tree(270, 116, .6);
    // woods at the foot of the hill
    for (let q = 0; q < 9; q++) d += tree(-4 + q * 36 + (q % 2) * 8, 126 + (q % 2) * 2, .6 + (q % 3) * .12, [G[1], G[2], G[1]][q % 3], q * 1.7);
    // the river in front: deeper in the middle, the bridge's reflection, ripples, reeds on its banks
    d += `<path d="M-10,126 C60,124 200,128 310,124 V146 H-10Z" fill="#7d97b5"/><path d="M-10,126 C60,124 200,128 310,124" fill="none" stroke="#a9bfc4" stroke-width="2"/>` +
      `<path d="M150,128 C164,138 196,138 210,128" fill="none" stroke="#a89a84" stroke-opacity=".5" stroke-width="3"/>` +
      bridgeBody("M136,116 C156,108 204,108 224,116 L220,128 H210 C202,118 158,118 150,128 H140Z", "#d9c8ae", [136, 108, 88, 20]) +
      `<path d="M140,128 C152,112 208,112 220,128 H210 C202,118 158,118 150,128Z" fill="#cdb89a" ${S(1.4)}/>` + `<path d="M136,114 C156,106 204,106 224,114 V117 C204,109 156,109 136,117Z" fill="#cdb89a" ${S(1.2)}/>` +
      [[30, 134, 20], [90, 138, 26], [240, 136, 22], [280, 140, 16]].map(([x, y, w]) => `<path d="M${x},${y} h${w}" stroke="#c9d6dc" stroke-width="1.2" stroke-linecap="round"/>`).join("") +
      `<path d="M-10,144 C60,140 200,142 310,140 V160 H-10Z" fill="#8fa86e"/>` + [[24, 146], [130, 146], [232, 144], [286, 146]].map(([x, y]) => tuft(x, y, 1, "#6e8a52")).join("");
    return d;
  }
  // Lantern Town at dusk: a crescent moon and stars, rooftops on the far bank with warm windows, a canal down the middle
  // holding the lights' reflections, a humped bridge hung with lanterns, tall houses either side with lantern strings tied
  // between their brackets, a little boat with its own lantern, fireflies over the water
  function lanternTown() {
    const W = "#ecd59a";
    const lan = (x, y, c, k = 1) => `<path d="M${x},${y - 3 * k} V${y}" stroke="#4a4a48" stroke-width=".9"/><rect x="${x - 2.6 * k}" y="${y}" width="${5.2 * k}" height="${1.8 * k}" fill="#3a2a20"/>` +
      `<path d="M${x - 4.6 * k},${y + 6.8 * k} C${x - 4.6 * k},${y + 1 * k} ${x + 4.6 * k},${y + 1 * k} ${x + 4.6 * k},${y + 6.8 * k} C${x + 4.6 * k},${y + 12.6 * k} ${x - 4.6 * k},${y + 12.6 * k} ${x - 4.6 * k},${y + 6.8 * k}Z" fill="${c}" ${S(1)}/>` +
      `<path d="M${x - 1.8 * k},${y + 2 * k} C${x - 3 * k},${y + 5 * k} ${x - 3 * k},${y + 8.6 * k} ${x - 1.8 * k},${y + 11.6 * k} M${x + 1.8 * k},${y + 2 * k} C${x + 3 * k},${y + 5 * k} ${x + 3 * k},${y + 8.6 * k} ${x + 1.8 * k},${y + 11.6 * k}" fill="none" stroke="#3a2a1a" stroke-opacity=".3" stroke-width=".8"/>` +
      `<rect x="${x - 2.6 * k}" y="${y + 11.8 * k}" width="${5.2 * k}" height="${1.8 * k}" fill="#3a2a20"/><path d="M${x},${y + 13.6 * k} V${y + 17 * k}" stroke="#b85a4a" stroke-width="1.2"/>`;
    const tall = (x, y, w, h, c, roof, win = 2) => {
      let b = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}" ${S(1.4)}/><path d="M${x - 3},${y - h} L${x + w / 2},${y - h - w * .5} L${x + w + 3},${y - h}Z" fill="${roof}" ${S(1.4)}/>` +
        `<rect x="${x + w - w * .22}" y="${y - h}" width="${w * .22}" height="${h}" fill="#1e2438" opacity=".2"/>`;
      for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < win; c2++) { const wx = x + 4 + c2 * ((w - 8) / win) + 1, wy = y - h + 6 + r * (h - 10) / 3, ww = (w - 8) / win - 3, lit = (r + c2 + x) % 3 !== 0;
        b += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${ww.toFixed(1)}" height="${((h - 10) / 3 - 4).toFixed(1)}" fill="${lit ? W : "#4a5674"}" ${S(.9)}/>`; }
      return b + `<path d="M${x + w / 2 - 3},${y} V${y - 8} C${x + w / 2 - 3},${y - 11} ${x + w / 2 + 3},${y - 11} ${x + w / 2 + 3},${y - 8} V${y}Z" fill="#3a2a20"/>`;
    };
    // paper sky lanterns drifting up over the town, each with its little flame
    const sky = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5,-7 H5 L4,6 H-4Z" fill="#e6b45a" ${S(1.1)}/><path d="M-1.6,-7 L-1.2,6 M1.6,-7 L1.2,6" stroke="#b8803a" stroke-width=".7"/><rect x="-2.6" y="6" width="5.2" height="1.6" fill="#5a3a26"/><path d="M0,8.6 c-1.3,1.5 -1.1,3.2 0,3.9 c1.1,-.7 1.3,-2.4 0,-3.9Z" fill="#f5d27a"/></g>`;
    let d = `<!--sky-->` + bigCloud(70, 28, 1).replace(/#f5ecd6/g, "#6a7896").replace(/#e6e0d0/g, "#5a6886").replace(/#dfe3d6/g, "#56647e") + sky(84, 24, 1.1) + sky(160, -2, .8) + sky(196, 40, .65) + moon(232, 0, 10, "#efe0a8") + [[60, -30, 3], [100, -6, 2.4], [150, -36, 3], [190, 10, 2], [270, -20, 2.6], [40, 4, 2], [130, 20, 1.8], [210, -40, 2]].map(([x, y, r]) => spark(x, y, r, "#efe0a8")).join("") + `<!--/sky-->`;
    // far rooftops across the water, a little clock tower among them
    d += `<path d="M-10,96 V78 L6,70 L22,78 V74 L36,66 L50,74 V80 H62 V68 L72,60 L82,68 V82 L96,74 L110,82 V96Z" fill="#4a5674"/>` +
      `<path d="M190,96 V80 L206,72 L222,80 V70 H232 V54 L238,46 L244,54 V70 H254 V78 L270,70 L286,78 L310,72 V96Z" fill="#4a5674"/><circle cx="238" cy="60" r="3" fill="${W}"/>` +
      [[10, 82], [28, 80], [44, 76], [70, 74], [86, 86], [200, 84], [214, 86], [262, 80], [278, 84]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3" height="4" fill="${W}"/>`).join("");
    // the canal: dark water, reflections of the lights as broken streaks
    d += `<path d="M-10,96 H310 V146 H-10Z" fill="#3e4f72"/>` + [[28, 98], [76, 98], [238, 98], [120, 112], [180, 112]].map(([x, y]) => [0, 1, 2, 3].map((q) => `<path d="M${x - 3 + (q % 2) * 2},${y + q * 5} h${6 - q}" stroke="${W}" stroke-width="1.4" stroke-linecap="round" opacity="${.7 - q * .14}"/>`).join("")).join("") +
      [[40, 120, 18], [220, 126, 22], [140, 138, 26]].map(([x, y, w]) => `<path d="M${x},${y} h${w}" stroke="#6a7896" stroke-width="1.1" stroke-linecap="round"/>`).join("");
    // the humped bridge with two lanterns on posts
    d += bridgeBody("M92,104 C114,91 186,91 208,104 L204,118 H190 C180,104 120,104 110,118 H96Z", "#a89a84", [92, 90, 116, 28], "#1e2438") +
      `<path d="M96,118 C110,92 190,92 204,118 H190 C180,104 120,104 110,118Z" fill="#9a8c78" ${S(1.4)}/>` +
      `<path d="M92,102 C114,88 186,88 208,102 V105 C186,92 114,92 92,105Z" fill="#8f8270" ${S(1.2)}/>` +
      `<path d="M110,118 C124,128 176,128 190,118" fill="none" stroke="#6a7896" stroke-width="2"/>` +
      `<path d="M118,96 V82 M182,96 V82" stroke="#3a2a20" stroke-width="1.6"/>` + lan(118, 82, "#d4a843", .8) + lan(182, 82, "#d4a843", .8);
    // tall houses on both banks, lantern strings tied between their brackets
    d += tall(-6, 128, 34, 56, "#8a6a5a", "#5a3a34") + tall(30, 128, 26, 44, "#a8865e", "#4a5674", 2) + tall(240, 128, 30, 52, "#8a6a5a", "#4a5674") + tall(272, 128, 32, 60, "#a8865e", "#5a3a34");
    d += `<path d="M58,90 h5 M240,86 h-5" stroke="#3a2a20" stroke-width="2"/><path d="M62,90 C110,112 190,110 236,86" fill="none" stroke="#4a4a48" stroke-width="1"/>` +
      [[80, 98.4, "#b85a4a"], [100, 104, "#d4a843"], [120, 106.6, "#c98a44"], [140, 107.6, "#b85a4a"], [160, 107, "#d4a843"], [180, 104.8, "#c98a44"], [200, 100.6, "#b85a4a"], [220, 94, "#d4a843"]].map(([x, y, c]) => lan(x, y, c, .7)).join("");
    // a boat on the canal with its lantern, fireflies over the water
    d += `<g transform="translate(66 -2)">` + `<path d="M126,136 H170 L164,143 H132Z" fill="#74482d" ${S(1.2)}/><path d="M128,138 H168" stroke="#c48e58" stroke-width="1"/><path d="M162,136 V122" stroke="#4a4a48" stroke-width="1"/>` + lan(162, 122, "#d4a843", .6) + `</g>` +
      [[70, 120], [86, 112], [214, 116], [230, 124], [150, 124], [196, 132], [56, 134]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${W}" opacity=".35"/><circle cx="${x}" cy="${y}" r="1" fill="#f5e4a8"/>`).join("");
    // the near bank
    d += `<path d="M-10,140 C60,138 200,140 310,138 V160 H-10Z" fill="#4f6a52"/>` + [[24, 144], [130, 146], [232, 144], [286, 146]].map(([x, y]) => tuft(x, y, 1, "#6e8a52")).join("");
    return d;
  }
  // the station's woven runner (the shared rug kit, REFINED.md "Rugs"): the waiting room and the carriage aisle use the same one
  const stRunner = (cx, cy, wFar, wNear, h, depth) => R.refined.rug({ style: "runner", cx, cy, wFar, wNear, h, depth: depth || (wFar + wNear) / 2 * .4, bw: 9, pal: R.refined.P.rugs.navy });
  // where the stop's view begins (its x = 0 slides in from the right) a stand of trees and a hedge stand by the line, tall
  // enough to cover the start of the stop's far bands, so its view grows out from behind them instead of starting at a
  // hard vertical cut; pines with snow at Snowy Peaks, the town's last tall houses and a dark tree at Lantern Town
  function edge(id) {
    const hedge = (c1, c2, c3) => `<path d="M-90,160 C-86,134 -64,126 -44,132 C-30,118 -6,118 6,130 C18,122 34,128 38,160Z" fill="${c1}" ${S(1.6)}/>` +
      Array.from({ length: 16 }, (_, q) => { const x = -82 + q * 7.6, y = 140 + ((q * 5) % 4) * 4; return `<path d="M${x},${y} q3.4,-4.6 6.8,0 q-3.4,3.4 -6.8,0Z" fill="${q % 2 ? c2 : c3}"/>`; }).join("");
    if (id === "hills") return pine(-62, 160, 2.6, true) + pine(-30, 160, 3.4, true) + pine(2, 160, 2.4, true) + pine(22, 160, 1.6, true) +
      `<path d="M-90,160 C-70,148 -20,146 40,152 V160Z" fill="#efe4cc" ${S(1.4)}/>`;
    if (id === "lanterns") { const dk = (t) => t.replace(/#3e6238/g, "#24342e").replace(/#4f7a45/g, "#2e4436").replace(/#5d8a50/g, "#34503e").replace(/#6e9a52/g, "#3c5a44").replace(/#86ad66/g, "#46664c");
      return keep(dk(tree(-56, 150, 2.4, null, 3) + hedge("#2e4436", "#34503e", "#3c5a44")).replace(/#74482d/g, "#3a2a26").replace(/#8a5a3a/g, "#4a3430")) + `<rect x="-36" y="56" width="40" height="96" fill="#5a4a4a" ${S(1.6)}/><path d="M-40,56 L-16,36 L8,56Z" fill="#3a2a30" ${S(1.6)}/>` +
        [[-30, 66], [-14, 66], [-30, 92], [-14, 92], [-30, 118]].map(([x, y], q) => `<rect x="${x}" y="${y}" width="10" height="14" fill="${q % 3 ? "#ecd59a" : "#4a5674"}" ${S(1)}/>`).join(""); }
    // at the Seaside: a high dune with marram grass and a beach hut on it
    if (id === "sea") return `<path d="M-90,160 C-84,120 -60,92 -30,90 C-4,88 20,112 40,160Z" fill="#dcc596" ${S(1.6)}/><path d="M-30,90 C-4,88 20,112 40,160 H20 C12,128 -6,100 -30,90Z" fill="#3a2a1a" opacity=".07"/>` +
      `<rect x="-52" y="72" width="24" height="24" fill="#7d97b5" ${S(1.4)}/><path d="M-55,73 L-40,62 L-25,73Z" fill="#4f6688" ${S(1.4)}/><path d="M-45,96 V84 C-45,80 -35,80 -35,84 V96Z" fill="#efe4cc" ${S(1)}/><rect x="-54" y="95" width="28" height="3" fill="#a89a84"/>` +
      [[-76, 130], [-64, 112], [-14, 100], [0, 112], [14, 132], [-40, 140]].map(([x, y]) => tuft(x, y, 1.6)).join("");
    return tree(-64, 150, 2.2, null, 1) + tree(-30, 154, 2.9, null, 2) + tree(4, 152, 1.9, null, 4) + hedge(G[1], G[2], G[3]);
  }
  // ---------- every ticket has its own journey (Jaime 2026-12-27: five rides looked "pretty much the same till the very
  // end"). Each trip has its own sky and time of day, its own far layer, middle hills and the bank flicking past by the
  // line, and its own two stops between the station and the arrival. Every piece's ground meets its neighbours' at y 128
  // at both edges (no steps at the joins), and everything stands on the ground. ----------
  const gnd = (c, tufts = [], tc = "#4f7a45") => `<path d="M0,128 C70,122 220,122 300,128 V160 H0Z" fill="${c}"/><path d="M0,142 C80,138 220,138 300,142 V160 H0Z" fill="#3a2a1a" opacity=".06"/>` +
    tufts.map(([x, y]) => `<path d="M${x},${y} l-2,-4 M${x},${y} l0,-5 M${x},${y} l2.4,-4" stroke="${tc}" stroke-width="1"/>`).join("");
  // a post driven into the ground: dark outline, wood fill, a cap
  const post = (x, y0, y1, w = 3, c = "#8a5a3a") => `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${c}" ${S(1)}/>`;
  // the sun on the water / a flat-topped stone
  const rock = (x, y, w, h, c = "#8f8270") => `<path d="M${x - w / 2},${y} C${x - w / 2},${y - h * .7} ${x - w * .2},${y - h} ${x},${y - h} C${x + w * .3},${y - h} ${x + w / 2},${y - h * .6} ${x + w / 2},${y}Z" fill="${c}" ${S(1.2)}/>` +
    `<path d="M${x + w * .1},${y - h * .9} C${x + w * .34},${y - h * .8} ${x + w * .44},${y - h * .4} ${x + w * .42},${y}" fill="none" stroke="#3a2a1a" stroke-opacity=".14" stroke-width="${Math.max(1, w / 8).toFixed(1)}"/>`;
  // a hot-air balloon: gored envelope, the skirt, four ropes from the skirt down to the basket's rim
  const balloon = (x, y, k, a, b) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-12,-2 C-16,-12 -12,-26 0,-26 C12,-26 16,-12 12,-2 L5,8 H-5Z" fill="${a}" ${S(1.4)}/>` +
    `<path d="M0,-26 C-6,-18 -6,-4 -3,8 M0,-26 C6,-18 6,-4 3,8" fill="none" stroke="${b}" stroke-width="2.6"/><path d="M-12,-2 C-4,1 4,1 12,-2" fill="none" stroke="${b}" stroke-width="1.6"/>` +
    `<path d="M-5,8 L-4,16 M5,8 L4,16 M-2,8 L-1.6,16 M2,8 L1.6,16" stroke="#5a3a26" stroke-width=".8"/><rect x="-4.6" y="16" width="9.2" height="6" rx="1" fill="#a8743f" ${S(1)}/></g>`;
  // a paper lantern hung by its cord from a point (x, y) on a line
  const plan = (x, y, c, k = 1) => `<path d="M${x},${y} V${y + 3 * k}" stroke="#4a4a48" stroke-width=".8"/><rect x="${x - 2 * k}" y="${y + 3 * k}" width="${4 * k}" height="${1.4 * k}" fill="#3a2a20"/>` +
    `<path d="M${x - 4 * k},${y + 8.6 * k} C${x - 4 * k},${y + 3.6 * k} ${x + 4 * k},${y + 3.6 * k} ${x + 4 * k},${y + 8.6 * k} C${x + 4 * k},${y + 13.6 * k} ${x - 4 * k},${y + 13.6 * k} ${x - 4 * k},${y + 8.6 * k}Z" fill="${c}" ${S(.9)}/>` +
    `<path d="M${x - 1.5 * k},${y + 4.6 * k} C${x - 2.6 * k},${y + 7 * k} ${x - 2.6 * k},${y + 10 * k} ${x - 1.5 * k},${y + 12.6 * k}" fill="none" stroke="#3a2a1a" stroke-opacity=".3" stroke-width=".7"/><rect x="${x - 2 * k}" y="${y + 12.8 * k}" width="${4 * k}" height="${1.4 * k}" fill="#3a2a20"/>`;
  // a sagging line between two points with things hung along it at t (0..1): returns the path and the hang points
  const sag = (x0, y0, x1, y1, drop) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + drop * 2;
    const at = (t) => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1];
    return { d: `M${x0},${y0} Q${mx},${my} ${x1},${y1}`, at }; };
  // a chalet: deep eaves heavy with snow, a balcony, shutters, lit windows
  const chalet = (x, y, w, h, wall = "#a8743f") => {
    const ax = x + w / 2, rh = w * .42;
    return `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${wall}" ${S(1.4)}/>` + [.33, .66].map((t) => `<path d="M${x},${y - h + h * t} H${x + w}" stroke="#5a3a26" stroke-opacity=".35" stroke-width="1"/>`).join("") +
      `<rect x="${x + w * .18}" y="${y - h * .78}" width="${w * .22}" height="${h * .26}" fill="#ecd59a" ${S(1)}/><rect x="${x + w * .6}" y="${y - h * .78}" width="${w * .22}" height="${h * .26}" fill="#ecd59a" ${S(1)}/>` +
      `<rect x="${x + w * .38}" y="${y - h * .36}" width="${w * .24}" height="${h * .36}" fill="#5a3a26" ${S(1)}/>` +
      `<path d="M${x - 2},${y - h * .5} H${x + w + 2}" stroke="${INK}" stroke-width="2.6"/><path d="M${x - 2},${y - h * .5} H${x + w + 2}" stroke="#c48e58" stroke-width="1.2"/>` +
      [x + 2, x + w * .3, x + w * .7, x + w - 2].map((v) => `<path d="M${v},${y - h * .5} v${h * .14}" stroke="#74482d" stroke-width="1"/>`).join("") +
      `<path d="M${x - 6},${y - h + 1} L${ax},${y - h - rh} L${x + w + 6},${y - h + 1}Z" fill="#74482d" ${S(1.4)}/>` +
      `<path d="M${x - 7},${y - h + 1} L${ax},${y - h - rh - 1.6} L${x + w + 7},${y - h + 1} C${x + w * .8},${y - h - 2.4} ${x + w * .6},${y - h + 1.4} ${x + w * .42},${y - h - 1.6} C${x + w * .24},${y - h + 1} ${x + w * .1},${y - h - 2} ${x - 7},${y - h + 1}Z" fill="#f5ecd6" ${S(1.2)}/>`;
  };
  // a sunflower on its stalk: a ring of pointed petals round a seed head (with its seeds), two leaves
  const sunflower = (x, y, h, k = 1) => `<path d="M${x},${y} C${x - 1},${y - h * .5} ${x + 1},${y - h * .8} ${x},${y - h}" fill="none" stroke="#5d7a3a" stroke-width="${1.6 * k}"/>` +
    `<path d="M${x},${y - h * .45} c${-4 * k},${-4 * k} ${-8 * k},${-2 * k} ${-9 * k},${1 * k} c${3 * k},${2 * k} ${7 * k},${2 * k} ${9 * k},${-1 * k}Z M${x},${y - h * .62} c${4 * k},${-4 * k} ${8 * k},${-2 * k} ${9 * k},${1 * k} c${-3 * k},${2 * k} ${-7 * k},${2 * k} ${-9 * k},${-1 * k}Z" fill="#6e8a42"/>` +
    Array.from({ length: 12 }, (_, i) => `<path d="M0,0 C${-1.6 * k},${-2 * k} ${-1.4 * k},${-5.6 * k} 0,${-7.2 * k} C${1.4 * k},${-5.6 * k} ${1.6 * k},${-2 * k} 0,0Z" fill="${i % 2 ? "#d4a843" : "#e0b860"}" transform="translate(${x} ${y - h}) rotate(${i * 30})"/>`).join("") +
    `<circle cx="${x}" cy="${y - h}" r="${3.2 * k}" fill="#6a4a2a" ${S(.8)}/><path d="M${x - 1.2 * k},${y - h - .6 * k} h.1 M${x + 1 * k},${y - h + .8 * k} h.1 M${x + .6 * k},${y - h - 1.4 * k} h.1" stroke="#a8823a" stroke-width="1" stroke-linecap="round"/>`;
  // reeds and a bulrush head
  const reed = (x, y, k = 1, c = "#6e8a52") => `<path d="M${x},${y} q${-1 * k},${-8 * k} ${1 * k},${-15 * k} M${x + 3 * k},${y} q${1 * k},${-7 * k} ${3 * k},${-11 * k} M${x - 2 * k},${y} q${-3 * k},${-5 * k} ${-5 * k},${-8 * k}" fill="none" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/>` +
    `<path d="M${x + 1 * k},${y - 15 * k} v${-4.6 * k}" stroke="#74482d" stroke-width="${2.4 * k}" stroke-linecap="round"/>`;
  // a little narrowboat: a long hull, a cabin with portholes, a chimney, a tiller
  const narrowboat = (x, y, body, trim) => `<path d="M${x - 40},${y - 6} H${x + 36} C${x + 42},${y - 6} ${x + 44},${y - 2} ${x + 40},${y + 1} H${x - 38}Z" fill="#3a2a30" ${S(1.3)}/>` +
    `<rect x="${x - 34}" y="${y - 16}" width="62" height="10" fill="${body}" ${S(1.2)}/><path d="M${x - 35},${y - 16} H${x + 29}" stroke="${trim}" stroke-width="2.4"/>` +
    [-26, -14, -2, 10].map((q) => `<circle cx="${x + q}" cy="${y - 11}" r="2.2" fill="#ecd59a" ${S(.8)}/>`).join("") +
    `<rect x="${x + 18}" y="${y - 22}" width="3.4" height="6" fill="#4a4a48"/><path d="M${x - 40},${y - 6} L${x - 46},${y - 12}" stroke="#74482d" stroke-width="1.6" stroke-linecap="round"/>`;

  // ---- the stops on the way, 300 wide, each drawn on its trip's ground (T.gnd) ----
  // the station, where every trip starts: the platform with a sloped end, trees or pines in the trip's own country
  const stationPiece = (T) => gnd(T.gnd) + (T.id === "hills" ? pine(36, 128, 1.3, true) + pine(268, 128, 1.5, true) + pine(252, 128, 1, true)
    : T.id === "sea" ? tuft(24, 130) + tuft(34, 132, .8) + rock(262, 130, 26, 12) + tuft(284, 130)
      : tree(30, 128, .9, T.leaf) + tree(266, 128, 1.1, T.leaf2)) + platform(150, "Station", "#7fb6e8", "start");

  // SEA: the fishing village: cottages along a sandy lane, a net hung between two poles, lobster pots, an upturned boat
  function fishVillage(T) {
    const n = sag(118, 108, 172, 108, 3);
    let d = gnd(T.gnd, [[14, 140], [104, 142], [288, 140]]) + `<path d="M0,147 C80,143 220,143 300,147 V153 C220,149 80,149 0,153Z" fill="#d8c090"/>`;
    d += house(26, 136, 30, 24, "#efe4cc", "#4f6688") + house(64, 138, 26, 20, "#e6d8b8", "#b85a4a") + house(196, 136, 32, 26, "#efe4cc", "#7d8f55") + house(238, 138, 26, 19, "#dfe3dc", "#4f6688");
    d += `<path d="M118,142 V106 M172,142 V106" stroke="${INK}" stroke-width="3.4"/><path d="M118,142 V106 M172,142 V106" stroke="#8a5a3a" stroke-width="1.8"/>` +
      `<path d="${n.d}" fill="none" stroke="#4a4a48" stroke-width="1"/><path d="M121,109.6 Q145,116 169,109.6 L166,132 Q145,136 124,132Z" fill="#7fa3a0" opacity=".5"/>` +
      [124, 132, 140, 148, 156, 164].map((x) => `<path d="M${x},${112.4 + (x > 128 && x < 162 ? 1.6 : 0)} V${133}" stroke="#4f6a68" stroke-width=".7"/>`).join("") +
      [118, 125, 132].map((y) => `<path d="M122,${y} Q145,${y + 4} 168,${y}" fill="none" stroke="#4f6a68" stroke-width=".7"/>`).join("") +
      [[178, 144], [186, 144], [182, 135]].map(([x, y]) => `<path d="M${x - 6},${y} V${y - 5} C${x - 6},${y - 11} ${x + 6},${y - 11} ${x + 6},${y - 5} V${y}Z" fill="#c99a5e" ${S(1.1)}/><path d="M${x - 3},${y} V${y - 9} M${x + 3},${y} V${y - 9} M${x - 6},${y - 4.4} H${x + 6}" stroke="#8a5a3a" stroke-width=".8"/>`).join("") +
      `<path d="M92,146 C94,138 112,136 116,146Z" fill="#b85a4a" ${S(1.3)}/><path d="M96,140 C102,138 108,138 113,141" fill="none" stroke="#efe4cc" stroke-width="1.2"/>`;
    return d;
  }
  // SEA: the harbour: the bay between two green headlands (the land meets the next stops at the edges), the lighthouse
  // on its rocks, a sailing boat, a jetty on posts from the shingle out into the water
  function harbour(T) {
    const boat = (x, y) => `<path d="M${x - 20},${y - 8} H${x + 20} L${x + 14},${y} H${x - 15}Z" fill="#8a5a3a" ${S(1.5)}/><path d="M${x - 18},${y - 5} H${x + 18}" stroke="#efe4cc" stroke-width="1.4"/>` +
      `<path d="M${x},${y - 8} V${y - 44}" stroke="#74482d" stroke-width="1.8"/><path d="M${x + 2},${y - 42} C${x + 12},${y - 30} ${x + 16},${y - 20} ${x + 17},${y - 11} H${x + 2}Z" fill="#efe4cc" ${S(1.3)}/>` +
      `<path d="M${x - 2},${y - 36} C${x - 8},${y - 26} ${x - 12},${y - 18} ${x - 14},${y - 11} H${x - 2}Z" fill="#d4a843" ${S(1.3)}/><path d="M${x},${y - 44} l8,2.4 l-8,2.4Z" fill="#b85a4a" ${S(.9)}/>`;
    let d = `<rect x="20" y="96" width="260" height="56" fill="#8aa2bc"/><rect x="20" y="96" width="260" height="6" fill="#9fb3c4"/>` +
      [[80, 118, 14], [200, 112, 18], [130, 132, 16], [236, 128, 12]].map(([x, y, w]) => `<path d="M${x},${y} q${w / 4},-2 ${w / 2},0 t${w / 2},0" fill="none" stroke="#c9d6dc" stroke-width="1.2"/>`).join("") + boat(160, 136);
    // the headlands: each rises from the shared ground line at the piece's edge and dips into the bay
    d += `<path d="M0,128 C0,112 14,100 34,98 C58,96 76,104 86,118 C92,128 96,140 100,152 H0Z" fill="${T.gnd}" ${S(1.6)}/>` +
      `<path d="M300,128 C300,114 292,102 272,100 C250,98 232,106 222,120 C216,130 212,142 210,152 H300Z" fill="${T.gnd}" ${S(1.6)}/>` +
      rock(84, 136, 22, 12) + rock(220, 138, 18, 10) + lighthouse(40, 100) + tuft(14, 120) + tuft(268, 112) + tuft(284, 120, .8);
    // the shingle in front, tapering away to nothing at both headlands, and the jetty on its posts
    d += `<path d="M60,160 C90,148 130,146 160,146 C200,146 236,148 258,160Z" fill="#d8c090"/>` +
      [192, 214, 236].map((x) => post(x, 141, 152, 3.4, "#74482d")).join("") + `<path d="M180,138 H248 V142 H180Z" fill="#a8743f" ${S(1.4)}/>` +
      [192, 204, 216, 228, 240].map((x) => `<path d="M${x},138 V142" stroke="#74482d" stroke-width=".8"/>`).join("");
    return d;
  }
  // HILLS: the pine wood: pines in three depths, a stacked log pile, a woodsman's hut with a snowy roof, a frozen pond
  function pineWood(T) {
    let d = gnd(T.gnd);
    for (let q = 0; q < 12; q++) d += pine(8 + q * 26 + (q % 2) * 6, 116 + (q % 3), .8 + (q % 3) * .1, true).replace(/#4f7a55/g, ["#3e6238", "#4f7a55", "#46664c"][q % 3]);
    d += `<path d="M0,120 C80,116 220,116 300,120 V128 H0Z" fill="${T.gnd}"/>`;
    d += `<ellipse cx="200" cy="142" rx="44" ry="7" fill="#c9d6dc" ${S(1.2)}/><path d="M172,140 h22 M206,144 h18" stroke="#efe4cc" stroke-width="1.2" stroke-linecap="round"/>`;
    d += `<rect x="66" y="112" width="34" height="22" fill="#8a5a3a" ${S(1.4)}/>` + [0, 1, 2, 3].map((r) => `<path d="M66,${116.4 + r * 4.6} H100" stroke="#5a3a26" stroke-width="1"/>`).join("") +
      `<rect x="78" y="122" width="9" height="12" fill="#5a3a26" ${S(1)}/><rect x="88" y="116" width="8" height="6" fill="#ecd59a" ${S(.9)}/>` +
      `<path d="M61,113 L83,98 L105,113 C96,110 70,110 61,113Z" fill="#f5ecd6" ${S(1.2)}/>`;
    d += [[118, 134], [126, 134], [122, 128.6], [134, 134], [130, 128.6], [126, 123.2]].map(([x, y]) => `<circle cx="${x}" cy="${y - 3}" r="3.4" fill="#a8743f" ${S(1)}/><circle cx="${x}" cy="${y - 3}" r="1.4" fill="none" stroke="#74482d" stroke-width=".7"/>`).join("") +
      `<path d="M113,121 C120,117 132,117 139,121" fill="none" stroke="#f5ecd6" stroke-width="2.4" stroke-linecap="round"/>`;
    d += pine(36, 146, 1.4, true) + pine(268, 148, 1.3, true) + pine(150, 150, .9, true);
    return d;
  }
  // HILLS: the alpine hamlet: chalets with deep snowy eaves, a lamp post, a sledge at the foot of a run, a snow friend
  function hamlet(T) {
    let d = gnd(T.gnd) + `<path d="M120,128 C150,100 190,88 236,92 C270,96 290,110 300,128Z" fill="#f5ecd6" ${S(1.4)}/>` +
      `<path d="M150,116 C170,104 196,98 224,100" fill="none" stroke="#c9d0dc" stroke-width="3" stroke-linecap="round"/>`;
    d += chalet(24, 136, 40, 26) + chalet(78, 132, 30, 20, "#c48e58") + chalet(214, 134, 36, 24);
    d += `<path d="M140,140 V112" stroke="${INK}" stroke-width="3"/><path d="M140,140 V112" stroke="#4a4a48" stroke-width="1.6"/><path d="M136,112 H144 L143,106 H137Z" fill="#ecd59a" ${S(1)}/><path d="M135,106 L140,102 L145,106Z" fill="#4a4a48"/>` +
      `<g transform="rotate(-4 176 140)"><path d="M160,142 H190 C195,142 195,136 190,137" fill="none" stroke="${INK}" stroke-width="3"/><path d="M160,142 H190 C195,142 195,136 190,137" fill="none" stroke="#a89a84" stroke-width="1.4"/><rect x="162" y="134" width="26" height="4" rx="1.2" fill="#b85a4a" ${S(1)}/><path d="M166,142 V138 M184,142 V138" stroke="#4a4a48" stroke-width="1.2"/></g>` +
      `<path d="M270,146 C262,146 260,138 266,134 C262,130 264,122 272,122 C280,122 282,130 278,134 C284,138 282,146 274,146Z" fill="#f5ecd6" ${S(1.3)}/><circle cx="269.6" cy="127" r=".9" fill="#4a3a30"/><circle cx="274.4" cy="127" r=".9" fill="#4a3a30"/><path d="M272,129 l3,1 l-3,.8Z" fill="#d98a6a"/>` +
      `<path d="M266,133 C270,135 276,135 279,133 L280,136 C276,138 270,138 265,136Z" fill="#b85a4a"/><path d="M266,120 C266,114 278,114 278,120Z" fill="#4f6688" ${S(1)}/>`;
    return d + pine(300, 150, 1.1, true) + pine(10, 150, 1, true);
  }
  // FAIR: the fields and the town windmill, round hay bales
  const fieldsPiece = (T) => gnd(T.gnd, [[20, 138], [180, 150], [272, 146]]) +   // (no green lane bar across the field: it floated)
    [[40, 142], [80, 148], [218, 144]].map(([x, y]) => bale(x, y)).join("") + windmill(154, 130) +
    `<path d="M118,136 L122,124 M118,136 L128,125 M190,134 L194,123 M190,134 L200,124" stroke="#6e9a52" stroke-width="1.2"/>` + daisy(110, 142, .8, "#fffdf8", "#ffd24d") + daisy(256, 148, .8, "#ffc2cf", "#ffd24d");
  // FAIR: the way to the fair: bunting strung between two tall poles (tied at both ends), a little ticket kiosk, a
  // candy-floss cart, a signpost; the big top's flag just showing over the trees
  function fairWay(T) {
    const b = sag(40, 84, 260, 84, 9);
    let d = gnd(T.gnd, [[20, 148], [150, 150], [284, 146]]) + tree(110, 130, .9, T.leaf) + tree(206, 130, 1, T.leaf2);
    d += [40, 260].map((x) => `<path d="M${x},140 V82" stroke="${INK}" stroke-width="3.4"/><path d="M${x},140 V82" stroke="#a8743f" stroke-width="1.6"/><circle cx="${x}" cy="81" r="2.2" fill="#d4a843" ${S(.8)}/>`).join("") +
      `<path d="${b.d}" fill="none" stroke="#4a4a48" stroke-width="1"/>` + Array.from({ length: 11 }, (_, q) => { const [x, y] = b.at((q + 1) / 12); return `<path d="M${(x - 4).toFixed(1)},${y.toFixed(1)} L${(x + 4).toFixed(1)},${y.toFixed(1)} L${x.toFixed(1)},${(y + 8).toFixed(1)}Z" fill="${["#b85a4a", "#d4a843", "#4f6688", "#7d8f55"][q % 4]}"/>`; }).join("");
    d += `<rect x="58" y="112" width="30" height="26" fill="#efe4cc" ${S(1.4)}/><rect x="64" y="118" width="18" height="10" fill="#5a3a26" ${S(1)}/><path d="M54,113 L73,100 L92,113Z" fill="#b85a4a" ${S(1.3)}/><path d="M73,100 V94" stroke="#4a4a48" stroke-width="1"/><path d="M73,94 l6,2 l-6,2Z" fill="#d4a843"/>` +
      `<rect x="56" y="136" width="34" height="3" fill="#a89a84"/>`;
    d += `<rect x="150" y="124" width="28" height="12" rx="2" fill="#c98478" ${S(1.3)}/><circle cx="156" cy="139" r="3" fill="#5a3a26" ${S(.9)}/><circle cx="172" cy="139" r="3" fill="#5a3a26" ${S(.9)}/>` +
      `<path d="M152,124 V110 M176,124 V110" stroke="#74482d" stroke-width="1.4"/><path d="M148,110 H180 L176,104 H152Z" fill="#efe4cc" ${S(1.2)}/>` +
      [[158, 118, "#e3bfb2"], [166, 116, "#efe4cc"]].map(([x, y, c]) => `<path d="M${x},124 V${y + 4}" stroke="#efe4cc" stroke-width="1"/><path d="M${x - 4},${y} C${x - 4},${y - 6} ${x + 4},${y - 6} ${x + 4},${y} C${x + 4},${y + 4} ${x - 4},${y + 4} ${x - 4},${y}Z" fill="${c}" ${S(.8)}/>`).join("");
    d += post(232, 112, 140, 3) + `<path d="M234,114 H256 L262,118 L256,122 H234Z" fill="#efe4cc" ${S(1.1)}/><path d="M230,124 H210 L204,128 L210,132 H230Z" fill="#efe4cc" ${S(1.1)}/>` +
      `<text x="247" y="120.4" text-anchor="middle" font-size="5" ${FONT} fill="${INK}">BIG TOP</text><text x="218" y="130.4" text-anchor="middle" font-size="5" ${FONT} fill="${INK}">TOWN</text>`;
    return d;
  }
  // CASTLE: the woods: a deep stand of trees, a woodcutter's hut with smoke, a path into the trees, toadstools and ferns
  function woods(T) {
    let d = gnd(T.gnd, [[150, 150], [286, 148]]);
    for (let q = 0; q < 8; q++) d += tree(14 + q * 40 + (q % 2) * 6, 124 + (q % 2) * 2, .8 + (q % 3) * .14, [G[0], G[1], G[2]][q % 3], q * 2.1);
    d += `<path d="M150,160 C148,146 152,136 160,128" fill="none" stroke="#c9b48a" stroke-width="8" stroke-linecap="round"/>` +
      house(196, 142, 30, 18, "#c48e58", "#5a3a26") + `<path d="M219,112 C214,106 224,102 218,96 C213,90 222,86 217,80" fill="none" stroke="#efe4cc" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
    d += [[60, 148, "#b85a4a"], [70, 150, "#c98478"], [252, 150, "#b85a4a"]].map(([x, y, c]) => `<path d="M${x - 1.4},${y} V${y - 5} H${x + 1.4} V${y}Z" fill="#efe4cc" ${S(.8)}/><path d="M${x - 5},${y - 4.6} C${x - 5},${y - 10} ${x + 5},${y - 10} ${x + 5},${y - 4.6}Z" fill="${c}" ${S(.9)}/><circle cx="${x - 1.6}" cy="${y - 7}" r=".9" fill="#efe4cc"/><circle cx="${x + 2}" cy="${y - 6.4}" r=".7" fill="#efe4cc"/>`).join("") +
      tree(100, 150, 1.25, G[1], 7) + tree(290, 152, 1.1, G[2], 9);
    return d;
  }
  // CASTLE: the river: a stone bridge, its reflection, reeds; trees on both banks, wild flowers in the grass. The water
  // stays inside the piece, its banks meeting the ground on both sides
  function riverPiece(T) {
    let r = gnd(T.gnd) + `<path d="M96,160 C104,144 106,134 112,128 H188 C194,134 196,144 204,160Z" fill="#7d97b5"/>` +
      `<path d="M112,128 H188 C190,130 191,132 192,134 H108 C109,132 110,130 112,128Z" fill="#a9bfc4"/>` +
      [[118, 142, 20], [150, 150, 26], [170, 138, 14], [130, 156, 18]].map(([x, y, w]) => `<path d="M${x},${y} h${w}" stroke="#c9d6dc" stroke-width="1.4" stroke-linecap="round"/>`).join("") +
      bridgeBody("M100,113 C120,103 180,103 200,113 L196,130 H186 C176,116 124,116 114,130 H104Z", "#d9c8ae", [100, 102, 100, 28]) +
      `<path d="M104,130 C120,106 180,106 196,130 H186 C176,116 124,116 114,130Z" fill="#cdb89a" ${S(1.6)}/>` +
      `<path d="M100,110 C120,100 180,100 200,110 V114 C180,104 120,104 100,114Z" fill="#cdb89a" ${S(1.4)}/>` +
      `<path d="M118,134 C130,142 170,142 182,134" fill="none" stroke="#a89a84" stroke-opacity=".6" stroke-width="2"/>` +
      [[100, 132], [196, 134]].map(([x, y]) => reed(x, y, 1, "#6e8a52")).join("");
    r += tree(30, 132, 1.1, T.leaf) + tree(66, 134, .8, T.leaf2) + tree(234, 132, 1.2, T.leaf) + tree(272, 134, .9, T.leaf2) +
      [[44, 148, "#efe4cc"], [80, 144, "#c98478"], [222, 150, "#d4a843"], [254, 144, "#efe4cc"], [288, 152, "#c98478"]].map(([x, y, c]) => daisy(x, y, .7, c, "#d4a843")).join("");
    return r;
  }
  // LANTERNS: the canal: a lock with its two black-and-white beams (the gates), a narrowboat waiting, a lock-keeper's cottage
  function canal(T) {
    let d = gnd(T.gnd) + `<path d="M20,160 C30,146 40,138 56,136 H244 C260,138 270,146 280,160Z" fill="#5a6a86"/><path d="M56,136 H244" stroke="#8a96aa" stroke-width="2"/>` +
      [[90, 146, 18], [190, 150, 22]].map(([x, y, w]) => `<path d="M${x},${y} h${w}" stroke="#8a96aa" stroke-width="1.2" stroke-linecap="round"/>`).join("") + narrowboat(140, 150, "#4f6a52", "#d4a843");
    d += [70, 226].map((x) => `<rect x="${x - 4}" y="124" width="8" height="22" fill="#3a2a20" ${S(1.2)}/><path d="M${x},124 L${x + (x < 150 ? -26 : 26)},118" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M${x},124 L${x + (x < 150 ? -26 : 26)},118" stroke="#efe4cc" stroke-width="2" stroke-linecap="round"/>`).join("");
    d += house(248, 130, 30, 22, "#c9a878", "#5a3a34") + tree(28, 130, .9, T.leaf, 3);
    return d;
  }
  // LANTERNS: the lantern-maker's yard: paper lanterns drying on a line between two posts, a workshop with a lit door,
  // frames waiting on a bench
  function lanternYard(T) {
    const l = sag(70, 98, 230, 98, 7);
    let d = gnd(T.gnd, [[20, 152], [288, 150]]) + house(16, 132, 40, 28, "#a8865e", "#5a3a34");
    d += [70, 230].map((x) => post(x, 96, 140, 3.4, "#5a3a26")).join("") + `<path d="${l.d}" fill="none" stroke="#4a4a48" stroke-width="1"/>` +
      Array.from({ length: 7 }, (_, q) => { const [x, y] = l.at((q + 1) / 8); return plan(+x.toFixed(1), +y.toFixed(1), ["#b85a4a", "#d4a843", "#c98a44", "#7d8f55"][q % 4], .9); }).join("");
    d += `<rect x="190" y="130" width="40" height="4" fill="#a8743f" ${S(1)}/><path d="M194,134 V142 M226,134 V142" stroke="#74482d" stroke-width="1.6"/>` +
      [200, 212].map((x) => `<path d="M${x - 4},130 C${x - 5},124 ${x + 5},124 ${x + 4},130" fill="none" stroke="#c99a5e" stroke-width="1"/><path d="M${x},124 V130" stroke="#c99a5e" stroke-width=".8"/>`).join("") + tree(270, 134, .9, T.leaf, 5);
    return d;
  }

  // ---- the moving layers behind and in front of the stops, one look per trip ----
  // the far layer (slowest, repeats every 360): mountain ranges with shaded right faces and snow on the high peaks
  function ranges(o, c = "#b8c0d4", sh = "#a3abc2", base = "#9fb2bd", tall = 1, snowTo = 24) {
    const pk = [[0, 60], [34, 30], [62, 44], [96, 6], [130, 36], [160, 18], [196, 48], [228, 12], [262, 34], [300, 0], [336, 40], [360, 60]].map(([x, y]) => [x, 92 - (92 - y) * tall]);
    let d = `<path d="M${o},92 ${pk.map(([x, y]) => `L${o + x},${y.toFixed(1)}`).join(" ")} L${o + 360},92Z" fill="${c}"/>`;
    pk.forEach(([x, y], q) => { if (q && q < pk.length - 1 && y < 46) { const [nx, ny] = pk[q + 1], [px, py] = pk[q - 1];
      d += `<path d="M${o + x},${y.toFixed(1)} L${o + nx},${ny.toFixed(1)} L${o + x + 4},92 Z" fill="${sh}"/>`;
      if (y < snowTo) { const t = .34, lx = x + (px - x) * t, ly = y + (py - y) * t, rx2 = x + (nx - x) * t, ry2 = y + (ny - y) * t;
        d += `<path d="M${o + x},${y.toFixed(1)} L${(o + rx2).toFixed(1)},${ry2.toFixed(1)} L${(o + (x + rx2) / 2 + 1).toFixed(1)},${((y + ry2) / 2 + 4).toFixed(1)} L${o + x},${(y + 8).toFixed(1)} L${(o + (x + lx) / 2 - 1).toFixed(1)},${((y + ly) / 2 + 5).toFixed(1)} L${(o + lx).toFixed(1)},${ly.toFixed(1)}Z" fill="#efe4cc"/>`; } } });
    return d + `<path d="M${o},80 C${o + 60},72 ${o + 120},78 ${o + 180},74 C${o + 240},70 ${o + 300},78 ${o + 360},80 V92 H${o}Z" fill="${base}"/>`;
  }
  const skyClouds = (o, tint) => { const s = bigCloud(o + 30, 18, 1.5) + bigCloud(o + 210, -6, 1.1) + bigCloud(o + 290, 26, .7) + bigCloud(o + 120, -24, .6) +
    `<path d="M${o + 140},6 h46 M${o + 152},12 h30 M${o + 20},-16 h40 M${o + 30},-10 h24" stroke="#efe4cc" stroke-width="2" stroke-linecap="round" opacity=".8"/>`; return tint ? tint(s) : s; };
  const warm = (s) => s.replace(/#f5ecd6/g, "#f6e2c8").replace(/#e6e0d0/g, "#ecd2bc").replace(/#dfe3d6/g, "#e8cdb8").replace(/#efe4cc/g, "#f3dcc4");
  const dusky = (s) => s.replace(/#f5ecd6/g, "#e8c4b8").replace(/#e6e0d0/g, "#c9a4a8").replace(/#dfe3d6/g, "#b894a0").replace(/#efe4cc/g, "#e0b8b0");
  // the middle layer's patchwork fields (repeats every 400): rolling ridges with copses, fields of wheat, green crop and
  // ploughed earth edged by hedgerows, a farmhouse; the Big Top line
  function fieldsLayer(o) {
    let h = `<path d="M${o},92 C${o + 40},70 ${o + 100},62 ${o + 160},80 C${o + 220},58 ${o + 320},56 ${o + 400},92 V140 H${o}Z" fill="#b8b48e"/>` +
      `<path d="M${o},90 C${o + 50},76 ${o + 120},74 ${o + 190},82 C${o + 260},72 ${o + 340},74 ${o + 400},90 V140 H${o}Z" fill="#8f9a6e"/>`;
    for (let q = 0; q < 14; q++) h += tree(o + 12 + q * 28.6 + (q % 2) * 7, 94 - Math.sin(((q * 28.6 + 12) / 400) * Math.PI * 2) * 5, .3 + (q % 3) * .04, ["#5d7a5a", "#4f7a45", "#6a8666"][q % 3], q);
    h += `<path d="M${o},104 C${o + 60},88 ${o + 130},90 ${o + 200},100 C${o + 270},88 ${o + 340},90 ${o + 400},104 V140 H${o}Z" fill="#a3b58e"/>`;
    [[10, 106, 70, "#d9c27e", "#c4a85e"], [80, 104, 64, "#8fa86e", "#7a9258"], [144, 106, 56, "#b89a74", "#9e8060"], [200, 102, 70, "#d9c27e", "#c4a85e"], [270, 100, 62, "#8fa86e", "#7a9258"], [332, 104, 68, "#b89a74", "#9e8060"]].forEach(([x, y, w, c, rc]) => {
      h += `<path d="M${o + x},${y + 4} L${o + x + w},${y} L${o + x + w + 4},${y + 22} L${o + x - 4},${y + 24}Z" fill="${c}"/>`;
      for (let rr = 1; rr < 5; rr++) h += `<path d="M${o + x - rr},${y + 4 + rr * 4.6} L${o + x + w + rr},${y + rr * 4.4}" stroke="${rc}" stroke-width="1"/>`;
      h += `<path d="M${o + x + w},${y} L${o + x + w + 4},${y + 22}" stroke="#4f7a45" stroke-width="2.4" stroke-linecap="round"/>`;
    });
    h += `<path d="M${o},110 C${o + 100},104 ${o + 300},104 ${o + 400},110" fill="none" stroke="#4f7a45" stroke-width="2.4"/>` +
      [[60, 108], [240, 106], [370, 110]].map(([x, y], q) => tree(o + x - 8, y, .36, G[1], q) + tree(o + x + 4, y + 1, .44, G[2], q + 3) + tree(o + x + 15, y, .32, G[1], q + 5)).join("") +
      house(o + 300, 106, 16, 11, "#efe4cc", "#b85a4a");
    return h;
  }
  const THEMES = {
    // the coast on a bright morning turning golden: the open sea on the horizon with sails and an island, sand dunes with
    // marram grass and cottages, a rope fence through the dune grass by the line; the fishing village and the harbour
    sea: { gnd: "#a3b58e", leaf: G[1], leaf2: G[2], sky: ["#d4e6ea", "#efe0c4"], cloud: null, poles: false,
      far: (o) => skyClouds(o) + `<rect x="${o}" y="66" width="360" height="40" fill="#8aa2bc"/><rect x="${o}" y="66" width="360" height="5" fill="#9fb3c4"/>` +
        `<path d="M${o + 236},68 C${o + 250},56 ${o + 284},54 ${o + 300},68Z" fill="#8f9f86" ${S(1)}/><rect x="${o + 262}" y="52" width="4" height="9" fill="#efe4cc"/><path d="M${o + 261},52 h6 l-3,-3Z" fill="#b85a4a"/>` +
        sail(o + 90, 80, .7, "#d4a843") + sail(o + 176, 86, .55, "#b85a4a") + [[40, 78, 20], [150, 76, 16], [320, 82, 18]].map(([x, y, w]) => `<path d="M${o + x},${y} h${w}" stroke="#c9d6dc" stroke-width="1.2" stroke-linecap="round"/>`).join("") + gull(o + 120, 30, .7) + gull(o + 132, 24, .55),
      mid: (o) => `<path d="M${o},100 C${o + 40},90 ${o + 90},88 ${o + 130},98 C${o + 170},86 ${o + 240},84 ${o + 290},96 C${o + 330},88 ${o + 370},90 ${o + 400},100 V140 H${o}Z" fill="#dcc596"/>` +
        `<path d="M${o + 130},98 C${o + 170},86 ${o + 240},84 ${o + 290},96 C${o + 250},94 ${o + 200},96 ${o + 160},104Z" fill="#3a2a1a" opacity=".06"/>` +
        house(o + 196, 92, 16, 11, "#efe4cc", "#4f6688") + house(o + 216, 93, 13, 9, "#efe4cc", "#b85a4a") +
        `<path d="M${o},112 C${o + 60},104 ${o + 140},104 ${o + 200},110 C${o + 260},104 ${o + 340},104 ${o + 400},112 V140 H${o}Z" fill="#a3b58e"/>` +
        [[20, 100], [70, 92], [110, 97], [160, 93], [250, 89], [330, 94], [380, 98]].map(([x, y]) => tuft(o + x, y, .8, "#8fa06a")).join("") +
        [[40, 112], [140, 108], [300, 108]].map(([x, y], q) => tree(o + x, y, .38, G[q % 2 + 1], q)).join(""),
      near: (o) => `<path d="M${o},166 C${o + 20},158 ${o + 40},157 ${o + 50},161 C${o + 64},156 ${o + 86},158 ${o + 100},166 V180 H${o}Z" fill="#d8c090"/>` +
        post(o + 25, 148, 166, 3.4, "#a8743f") + post(o + 75, 148, 164, 3.4, "#a8743f") + `<path d="M${o + 25},152 Q${o + 50},160 ${o + 75},152 Q${o + 100},160 ${o + 125},152" fill="none" stroke="#a89a84" stroke-width="1.6"/>` +
        tuft(o + 10, 164, 1.2) + tuft(o + 46, 160, 1) + tuft(o + 60, 160, 1.3) + tuft(o + 92, 164, 1.1) + `<path d="M${o + 34},170 c2,-3 5,-3 6,0Z" fill="#efd9c4" ${S(.8)}/>`,
      stops: [fishVillage, harbour] },
    // up into the snow on a cold clear morning, flakes falling: tall white ranges, pine-clad foothills, a log fence through
    // the snowbanks; the pine wood and the alpine hamlet
    hills: { gnd: "#efe4cc", leaf: G[1], leaf2: G[2], sky: ["#c9d8e0", "#e4ecee"], poles: false, snow: true,
      far: (o) => skyClouds(o) + ranges(o, "#c4cbdc", "#aab2c8", "#9fb2bd", 1.25, 40),
      mid: (o) => { let h = `<path d="M${o},96 C${o + 50},80 ${o + 120},78 ${o + 190},88 C${o + 260},76 ${o + 340},78 ${o + 400},96 V140 H${o}Z" fill="#5d7a6a"/>`;
        for (let q = 0; q < 22; q++) { const x = o + 6 + q * 18.2, y = 100 - Math.sin(((q * 18.2) / 400) * Math.PI * 2) * 6; h += pine(x, y, .42 + (q % 3) * .05, true).replace(/#4f7a55/g, ["#3e6238", "#46664c", "#4f7a55"][q % 3]); }
        return h + `<path d="M${o},108 C${o + 70},100 ${o + 140},100 ${o + 200},106 C${o + 270},98 ${o + 340},100 ${o + 400},108 V140 H${o}Z" fill="#efe4cc"/>` +
          `<path d="M${o + 40},114 C${o + 80},110 ${o + 120},110 ${o + 160},114 M${o + 240},112 C${o + 280},108 ${o + 320},108 ${o + 360},112" fill="none" stroke="#c9d0dc" stroke-width="2.4" stroke-linecap="round"/>` +
          chalet(o + 300, 108, 16, 10); },
      near: (o) => `<path d="M${o},164 C${o + 16},156 ${o + 36},155 ${o + 50},159 C${o + 66},154 ${o + 86},156 ${o + 100},164 V180 H${o}Z" fill="#f5ecd6"/>` +
        post(o + 20, 146, 166, 4.4, "#8a5a3a") + post(o + 70, 146, 164, 4.4, "#8a5a3a") +
        `<path d="M${o + 18},151 H${o + 120} M${o + 18},159 H${o + 120}" stroke="${INK}" stroke-width="4.4"/><path d="M${o + 18},151 H${o + 120} M${o + 18},159 H${o + 120}" stroke="#a8743f" stroke-width="2.4"/>` +
        `<path d="M${o + 17},146 C${o + 19},143 ${o + 22},143 ${o + 23},146Z M${o + 67},146 C${o + 69},143 ${o + 72},143 ${o + 73},146Z" fill="#f5ecd6"/>` + pine(o + 46, 166, .7, true),
      stops: [pineWood, hamlet] },
    // a warm golden afternoon: soft hills with hot-air balloons drifting over, the patchwork fields, the hedgerow with roses
    // and a rail fence, telegraph poles; the windmill fields and the way to the fair
    fair: { gnd: "#a3b58e", leaf: G[1], leaf2: "#5fa877", sky: ["#f2e0c4", "#efcfae"], poles: true,
      far: (o) => skyClouds(o, warm) + `<path d="M${o},92 C${o + 50},70 ${o + 110},66 ${o + 170},80 C${o + 230},64 ${o + 310},62 ${o + 360},92Z" fill="#c9b89a"/>` +
        `<path d="M${o},92 C${o + 70},80 ${o + 140},82 ${o + 200},88 C${o + 260},80 ${o + 320},82 ${o + 360},92Z" fill="#b8a888"/>` +
        balloon(o + 40, -12, .9, "#b85a4a", "#d4a843") + balloon(o + 150, 8, .75, "#4f6688", "#efe4cc") + balloon(o + 280, -16, .65, "#7d8f55", "#d4a843"),
      mid: fieldsLayer,
      near: (o) => `<path d="M${o},166 C${o + 10},156 ${o + 30},154 ${o + 50},158 C${o + 66},152 ${o + 90},154 ${o + 100},166 V180 H${o}Z" fill="#4f7a45"/>` +
        [[12, 170], [26, 163], [40, 166], [56, 160], [70, 163], [86, 162], [94, 172], [20, 176], [48, 175], [78, 174]].map(([dx, y], q) => `<path d="M${o + dx},${y} q3,-4 6,0 q-3,3 -6,0Z" fill="${q % 2 ? "#5d8a50" : "#6e9a52"}"/>`).join("") +
        post(o + 25, 148, 168, 4, "#8a5a3a") + post(o + 75, 148, 168, 4, "#8a5a3a") +
        `<path d="M${o + 23},152 H${o + 127} M${o + 23},160 H${o + 127}" stroke="${INK}" stroke-width="4"/><path d="M${o + 23},152 H${o + 127} M${o + 23},160 H${o + 127}" stroke="#a8743f" stroke-width="2"/>` +
        [[40, 164], [88, 168]].map(([x, y]) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${o + x}" cy="${y - 2.4}" rx="1.9" ry="2.6" transform="rotate(${a} ${o + x} ${y})" fill="#c98478"/>`).join("") + `<circle cx="${o + x}" cy="${y}" r="1.4" fill="#d4a843"/>`).join("") +
        daisy(o + 12, 172, .55, "#efe4cc", "#d4a843") + daisy(o + 60, 170, .5, "#e6c26a", "#a8743f"),
      stops: [fieldsPiece, fairWay] },
    // a misty green morning: the blue ranges, wooded hills with a far-off tower, a dry-stone wall with ferns; the woods and
    // the river bridge
    castle: { gnd: "#9fb87a", leaf: G[1], leaf2: G[2], sky: ["#dfe9e6", "#e6ece2"], poles: false,
      far: (o) => skyClouds(o) + ranges(o, "#b0b8d0", "#9ea6c0", "#9aaab6", .9, 18),
      mid: (o) => { let h = `<path d="M${o},92 C${o + 60},74 ${o + 130},72 ${o + 200},84 C${o + 270},70 ${o + 340},72 ${o + 400},92 V140 H${o}Z" fill="#7d9a7a"/>` +
          `<path d="M${o + 262},76 V62 H${o + 272} V76Z" fill="#a89a84" ${S(1)}/><path d="M${o + 261},62 h12 v-3 h-2 v2 h-2 v-2 h-2 v2 h-2 v-2 h-2 v2 h-2Z" fill="#a89a84"/><path d="M${o + 267},59 V52" stroke="#4a4a48" stroke-width=".8"/><path d="M${o + 267},52 l5,1.6 l-5,1.6Z" fill="#b85a4a"/>`;
        for (let q = 0; q < 16; q++) h += tree(o + 10 + q * 25 + (q % 2) * 6, 96 - Math.sin(((q * 25) / 400) * Math.PI * 2) * 6 + (q % 2) * 2, .42 + (q % 3) * .06, ["#4f7a45", "#3e6238", "#5d8a50"][q % 3], q);
        return h + `<path d="M${o},108 C${o + 60},100 ${o + 140},100 ${o + 200},106 C${o + 260},100 ${o + 340},100 ${o + 400},108 V140 H${o}Z" fill="#8fa86e"/>` +
          `<path d="M${o + 20},118 C${o + 80},110 ${o + 150},116 ${o + 200},112 C${o + 260},108 ${o + 330},116 ${o + 400},112" fill="none" stroke="#a9bfc4" stroke-width="3" stroke-linecap="round"/>` +
          [[80, 110], [180, 108], [340, 108]].map(([x, y], q) => tree(o + x, y, .5, G[q % 2 + 1], q + 4)).join(""); },
      near: (o) => `<path d="M${o},162 C${o + 30},158 ${o + 70},158 ${o + 100},162 V180 H${o}Z" fill="#6e9a52"/>` +
        `<path d="M${o},158 H${o + 100} V168 H${o}Z" fill="#a89a84" ${S(1.4)}/>` + [0, 1].map((r) => Array.from({ length: 6 }, (_, c) => `<path d="M${o + c * 18 + r * 9},${158 + r * 5} h16" stroke="#3a2a1a" stroke-opacity=".2" stroke-width="1"/><path d="M${o + c * 18 + r * 9},${158 + r * 5} v5" stroke="#3a2a1a" stroke-opacity=".16" stroke-width="1"/>`).join("")).join("") +
        `<path d="M${o},157 H${o + 100}" stroke="#8f8270" stroke-width="3"/>` + [20, 70].map((x) => `<path d="M${o + x},168 c-6,-6 -12,-8 -16,-6 M${o + x},168 c-2,-8 -1,-14 2,-18 M${o + x},168 c6,-6 12,-6 15,-3" fill="none" stroke="#5d8a50" stroke-width="2" stroke-linecap="round"/>`).join(""),
      stops: [woods, riverPiece] },
    // sunset turning to dusk: low rose clouds, purple hills with a town's first lights, dusky meadows and cottages with lit
    // windows, reeds by the ditch, telegraph poles with paper lanterns on their wires; the canal lock
    // and the lantern-maker's yard
    lanterns: { gnd: "#7d8f68", leaf: "#4f6a4a", leaf2: "#5a7656", sky: ["#f0cdb4", "#3e4f72"], poles: true, dusk: true,
      far: (o) => skyClouds(o, dusky) + `<path d="M${o},92 C${o + 60},54 ${o + 120},52 ${o + 180},70 C${o + 240},50 ${o + 310},48 ${o + 360},92Z" fill="#9a8aa6"/>` +
        `<path d="M${o + 228},72 V62 L${o + 234},58 L${o + 240},62 V66 H${o + 246} V54 L${o + 250},50 L${o + 254},54 V72Z" fill="#7a6a8a"/>` + [[232, 64], [248, 58], [250, 64]].map(([x, y]) => `<rect x="${o + x}" y="${y}" width="2" height="2.4" fill="#ecd59a"/>`).join(""),
      mid: (o) => { let h = `<path d="M${o},96 C${o + 60},82 ${o + 130},80 ${o + 200},90 C${o + 270},80 ${o + 340},82 ${o + 400},96 V140 H${o}Z" fill="#6e7a62"/>`;
        for (let q = 0; q < 12; q++) h += tree(o + 14 + q * 33, 98 - Math.sin(((q * 33) / 400) * Math.PI * 2) * 5, .36 + (q % 3) * .05, ["#4f6a4a", "#465e44", "#5a7656"][q % 3], q);
        return h + `<path d="M${o},108 C${o + 60},100 ${o + 140},100 ${o + 200},106 C${o + 260},100 ${o + 340},100 ${o + 400},108 V140 H${o}Z" fill="#7d8f68"/>` +
          [[90, 106, "#c9a878", "#5a3a34"], [260, 104, "#a8865e", "#4a5674"]].map(([x, y, w, r]) => house(o + x, y, 18, 12, w, r).replace(/#a9c4cc/g, "#ecd59a")).join(""); },
      near: (o) => `<path d="M${o},166 C${o + 30},160 ${o + 70},160 ${o + 100},166 V180 H${o}Z" fill="#3e5a40"/>` +
        reed(o + 14, 168, 1.2, "#5a7656") + reed(o + 40, 166, 1, "#5a7656") + reed(o + 66, 168, 1.3, "#5a7656") + reed(o + 88, 167, .9, "#5a7656") +
        [[28, 152], [78, 146]].map(([x, y]) => `<circle cx="${o + x}" cy="${y}" r="1.2" fill="#f5e4a8"/>`).join(""),
      stops: [canal, lanternYard] },
  };
  // telegraph poles every 100, standing in the bank (their feet go down behind it), the wires sagging from pole to pole;
  // on the way to Lantern Town paper lanterns hang from the wires
  function polesLayer(T) {
    let s = ""; for (let k = 0; k < 6; k++) { const o = k * 100;
      s += `<path d="M${o + 20},176 V40" stroke="${INK}" stroke-width="5"/><path d="M${o + 20},176 V40" stroke="#8a6a4a" stroke-width="3"/>` +
        `<path d="M${o + 8},46 H${o + 32}" stroke="${INK}" stroke-width="4"/><path d="M${o + 8},46 H${o + 32}" stroke="#8a6a4a" stroke-width="2.2"/>` +
        [10, 30].map((x) => `<rect x="${o + x - 1.4}" y="41.4" width="2.8" height="3.6" rx="1" fill="#e6d8b8" ${S(.8)}/>`).join("") +
        `<path d="M${o + 10},42 Q${o + 60},54 ${o + 110},42 M${o + 30},42 Q${o + 80},53 ${o + 130},42" fill="none" stroke="#4a4a48" stroke-width="1"/>`;
      if (T.dusk) { const w = sag(o + 30, 42, o + 130, 42, 2.75); s += [.3, .5, .7].map((t, q) => { const [x, y] = w.at(t); return plan(+x.toFixed(1), +y.toFixed(1), ["#b85a4a", "#d4a843", "#c98a44"][q], .9); }).join(""); }
    }
    return s;
  }
  // falling snow on the way to Snowy Peaks (still flakes when motion is reduced)
  const snowfall = (api) => { let s = ""; for (let q = 0; q < 40; q++) { const x = (q * 53) % 300, y = -40 + ((q * 37) % 200), r = 1 + (q % 3) * .5; s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf2" opacity=".85"/>`; }
    return `<g class="${anim(api, "st-snow")}">${s}<g transform="translate(0 -200)">${s}</g></g>`; };

  function piece(i, trip) {
    const T = Object.assign({ id: trip.id }, THEMES[trip.id]), x0 = i * SEG, g = (s) => `<g transform="translate(${x0} 0)">${s}</g>`;
    if (i === 0) return g(stationPiece(T));
    if (i < ROUTE) return g(T.stops[(i - 1) % T.stops.length](T));
    // the destination, with its own platform and sign
    let d = "";
    if (trip.id === "sea") d = seaside();
    else if (trip.id === "hills") d = peaks();
    else if (trip.id === "fair") d = fairground();
    else if (trip.id === "castle") d = castleHill();
    else d = lanternTown();
    return g(d + edge(trip.id) + platform(150, trip.place, trip.band, "end"));
  }
  const ROUTE = 3;   // pieces before the destination: the station and the route's two stops (Jaime: rides were too long)
  const RIDE_CSS = `<style>.st-ride{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px}.st-stage{position:relative;flex:1;min-height:140px;border:3px solid #7a4e32;border-radius:22px;background:#fff1d6;overflow:hidden}` +
    `.st-stage{display:flex;align-items:flex-end;justify-content:center}.st-stage svg{position:relative;flex:none;width:100%;height:100%;display:block}.st-panel{display:flex;flex-direction:column;gap:8px}.st-row{display:flex;gap:8px;overflow-x:auto;padding:3px 3px 6px;scrollbar-width:none}.st-row::-webkit-scrollbar{display:none}` +
    `.st-row .rm-tile{flex:none;width:92px}.st-msg{margin:0;text-align:center;font-weight:900;font-size:16px;line-height:1.3;min-height:21px}` +
    `.st-btn{height:46px;border-radius:23px;background:#ff7f9c;color:#fffdf8;border:2.5px solid #7a4e32;box-shadow:0 3px 0 #7a4e32;font:inherit;font-size:16px;font-weight:900;cursor:pointer;text-shadow:0 1px 0 rgba(122,78,50,.35);flex:1}` +
    `.st-btn.alt{background:#fffdf8;color:#7a4e32;text-shadow:none}.st-btn:active{transform:translateY(3px);box-shadow:none}.st-btns{display:flex;gap:8px}` +
    `.st-skip{position:absolute;left:10px;top:10px;height:34px;padding:0 14px;border-radius:17px;background:#fffdf8;border:2.5px solid #7a4e32;box-shadow:0 2px 0 #7a4e32;font:inherit;font-weight:900;font-size:13.5px;color:#7a4e32;cursor:pointer}` +
    `.st-tk{transition:transform .7s cubic-bezier(.3,1.4,.6,1)}.st-tk.out{transform:translateY(0)}.st-fade{transition:opacity .6s}` +
    `@media (orientation:landscape) and (max-height:560px){.st-ride{flex-direction:row}.st-stage{flex:1.35}.st-panel{flex:1;justify-content:center}.st-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;overflow:visible}` +
    `.st-row .rm-tile{width:auto;min-width:0;padding:4px 2px 6px}.st-row .rm-tile-pic{width:46px;height:46px}.st-row .rm-tile-t{font-size:11.5px}.st-btn{flex:none;height:42px}.st-btns{flex-direction:column}}` +
    `.rm-anim.st-snow{animation:st-snow 9s linear infinite}@keyframes st-snow{to{transform:translateY(200px)}}` +
    `@media (prefers-reduced-motion:reduce){.st-tk,.st-fade{transition:none!important}}</style>`;
  function openRide(host) {
    const api = host.api, timers = [], later = (f, ms) => timers.push(setTimeout(f, host.reduced ? Math.min(ms, 400) : ms));
    let trip = TRIPS.find((x) => x.id === host.pick("trip").id) || TRIPS[0], raf = 0, skip = null;
    host.el.innerHTML = RIDE_CSS + `<div class="st-ride"><div class="st-stage" id="st-stage"></div><div class="st-panel" id="st-panel"></div></div>`;
    const $ = (id) => host.el.querySelector("#" + id);
    const ticketArt = (t, x, y) => `<g transform="translate(${x} ${y}) rotate(-4)"><rect x="-62" y="-26" width="124" height="52" rx="6" fill="#fff6e6" ${S(2.4)}/><rect x="-62" y="-26" width="124" height="13" rx="6" fill="${t.band}" ${S(2)}/>` +
      `<text x="0" y="-15.5" text-anchor="middle" font-size="9" ${FONT} fill="#fffdf8">ADMIT ONE</text><text x="-12" y="10" text-anchor="middle" font-size="${t.place.length > 10 ? 12 : 14}" ${FONT} fill="${INK}">${t.place}</text>` +
      `<path d="M38,-13 V26" stroke="${INK}" stroke-width="1.6" stroke-dasharray="3 3"/>` + heart(50, 6, 1.1, t.band) + `<circle cx="-62" cy="6" r="5" fill="#fff1d6" ${S(1.6)}/><circle cx="62" cy="6" r="5" fill="#fff1d6" ${S(1.6)}/></g>`;
    // ---- step 1: the ticket window ----
    function booth(showTicket) {
      // the ticket office: the waiting room's own wall, and the booth front with its sign, arched window, counter, bell and plant
      const bo = host.pick("booth"), wl = host.pick("wall"), clip = api.uid("bw");
      const arch = "M78,206 V118 C78,92 112,78 150,78 C188,78 222,92 222,118 V206";
      $("st-stage").innerHTML = refine(`<svg viewBox="0 0 300 330" preserveAspectRatio="xMidYMid meet" overflow="visible" aria-label="The ticket window">${STYLE}` +
        api.wall(wl, -400, -400, 1100, 660) + `<rect x="-400" y="260" width="1100" height="30" fill="${wl.dado}" ${S(2.4)}/><rect x="-400" y="254" width="1100" height="9" fill="${C.wood}" ${S(2)}/>` +
        api.floor(host.pick("floor"), -400, 330, 1100, 500) + `<rect x="-400" y="322" width="1100" height="9" fill="${C.woodDark}" ${S(2.2)}/>` +
        // the booth: body, a trim band, two lower panels
        `<rect x="40" y="62" width="220" height="266" rx="6" fill="${bo.wood}" ${S(2.8)}/><rect x="40" y="62" width="220" height="14" rx="6" fill="${bo.trim}" ${S(2.4)}/>` +
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<circle cx="${56 + i * 23.5}" cy="69" r="2.6" fill="${bo.dark}"/>`).join("") +
        `<rect x="56" y="244" width="84" height="70" rx="5" fill="none" stroke="${bo.line}" stroke-width="2.4"/><rect x="160" y="244" width="84" height="70" rx="5" fill="none" stroke="${bo.line}" stroke-width="2.4"/>` +
        [[64, 256], [70, 282], [168, 262], [176, 292], [48, 120], [236, 160], [46, 220]].map(([x, y]) => `<path d="M${x},${y} c16,-4 34,-4 50,0 M${x + 10},${y + 7} c10,-2 20,-2 30,0" fill="none" stroke="#3a2a1a" stroke-opacity=".16" stroke-width="1.4"/>`).join("") +
        [[48, 69], [252, 69], [40, 212], [260, 212]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#c9a050" ${S(1)}/>`).join("") +
        // the sign, hung from two chains so it reads clearly
        `<path d="M92,62 V50 M208,62 V50" ${S(2.4)}/><rect x="70" y="14" width="160" height="40" rx="7" fill="#fffdf8" ${S(2.6)}/><rect x="75" y="19" width="150" height="30" rx="5" fill="none" stroke="${bo.trim === "#fffdf8" || bo.trim === "#fff4e3" || bo.trim === "#fff1d6" ? bo.dark : bo.trim}" stroke-width="2.4"/>` +
        `<text x="150" y="41" text-anchor="middle" font-size="19" ${FONT} fill="${INK}" id="st-sign">TICKETS</text>` +
        // refined: ivy trailing off the sign, a fern by the booth, a framed timetable on the wall, the window's light across it
        R.refined.ivy({ x: 76, y: 50, len: 60, dir: -1 }) + R.refined.ivy({ x: 226, y: 50, len: 46 }) + R.refined.fern({ x: 18, y: 336, k: 1.3 }) + R.refined.fern({ x: 284, y: 336, k: 1.1 }) +
        `<g transform="rotate(-3 -6 120)"><rect x="-34" y="92" width="56" height="70" fill="#8a5a3a" ${S(1.6)}/><rect x="-29" y="97" width="46" height="60" fill="#efe4cc"/>` +
        [0, 1, 2, 3, 4].map((r) => `<path d="M-24,${108 + r * 10} H-4 M2,${108 + r * 10} H12" stroke="#a89a84" stroke-width="1.6"/>`).join("") + `<rect x="-29" y="97" width="46" height="6" fill="#b85a4a"/></g>` +
        R.refined.lightShaft({ win: { x: -60, y: -40, w: 120, h: 60 }, patch: { x: -40, y: 300, w: 140, h: 28, skew: 40 }, reduced: true, shaft: .14, glow: .2 }) +
        // the arched window with the conductor in it
        `<defs><clipPath id="${clip}"><path d="${arch}Z"/></clipPath></defs><path d="M68,210 V116 C68,84 106,68 150,68 C194,68 232,84 232,116 V210Z" fill="${bo.dark}" ${S(2.6)}/>` +
        `<g clip-path="url(#${clip})"><rect x="70" y="70" width="160" height="140" fill="#fff3d6"/><rect x="80" y="100" width="34" height="44" fill="#8a5a3a" ${S(1.6)}/>` + [0, 1, 2].map((r) => [0, 1].map((c) => `<rect x="${83 + c * 15}" y="${103 + r * 14}" width="13" height="12" fill="#5a3a26"/><rect x="${85 + c * 15}" y="${108 + r * 14}" width="9" height="6" fill="${["#efe4cc", "#c98478", "#a3b58e", "#d4a843", "#7d97b5", "#efe4cc"][r * 2 + c]}"/>`).join("")).join("") + `` +
        `<rect x="190" y="100" width="30" height="34" fill="#efe4cc" ${S(1.4)}/><rect x="190" y="100" width="30" height="7" fill="#b85a4a"/>` + [0, 1, 2, 3].map((r) => `<path d="M194,${112 + r * 5.6} H206 M209,${112 + r * 5.6} H216" stroke="#a89a84" stroke-width="1.4"/>`).join("") + `` +
        `<g data-say="bear" id="st-bear">${keep(conductor(api, 150, 99, .62))}</g></g>` +
        `<path d="${arch}" fill="none" stroke="${bo.trim}" stroke-width="3.6"/><path d="${arch}" fill="none" ${S(2.2)}/>` +
        // the counter: a little plant, the bell, the ticket slot
        `<rect x="30" y="204" width="240" height="16" rx="4" fill="${bo.trim}" ${S(2.6)}/><rect x="118" y="220" width="64" height="7" rx="3" fill="${INK}" opacity=".55"/>` +
        `<path d="M50,204 L47,186 H71 L68,204Z" fill="#e0a25a" ${S(2)}/><path d="M59,186 C52,176 44,176 42,168 C52,166 58,174 59,186 C60,172 66,164 74,162 C74,172 66,180 59,186" fill="#7cc58f" ${S(1.8)}/>` +
        `<path d="M232,204 C232,190 252,190 252,204Z" fill="#f2c75a" ${S(2)}/><circle cx="242" cy="188" r="2.8" fill="#f2c75a" ${S(1.6)}/><rect x="228" y="203" width="28" height="3" rx="1.5" fill="${C.woodDark}"/>` +
        (showTicket ? `<g class="st-tk" id="st-tk" style="transform:translateY(-34px)">${ticketArt(trip, 150, 262)}</g>` : "") + `</svg>`);
    }
    function chooseStep() {
      booth(false);
      $("st-panel").innerHTML = `<p class="st-msg">Where would you like to go?</p><div class="st-row" id="st-row"></div><div class="st-btns"><button type="button" class="st-btn" id="st-buy">Get a ticket</button></div>`;
      const draw = () => { $("st-row").innerHTML = TRIPS.map((t) => `<button type="button" class="rm-tile${t.id === trip.id ? " on" : ""}" data-id="${t.id}" aria-pressed="${t.id === trip.id}"><span class="rm-tile-pic"><svg viewBox="0 0 80 80" aria-hidden="true">${posterTile(POSTERS.find((p) => p.id === t.id), api)}</svg></span><span class="rm-tile-t">${t.place}</span></button>`).join("");
        $("st-row").querySelectorAll("[data-id]").forEach((b) => b.addEventListener("click", () => { trip = TRIPS.find((x) => x.id === b.getAttribute("data-id")); host.buzz("light"); host.sound.tone(660, 0, .12, { vol: .18 }); draw(); })); };
      draw();
      $("st-buy").addEventListener("click", () => {
        host.buzz("medium"); booth(true); host.setPick("trip", trip.id);
        host.sound.notes([[523, 0, 1], [659, 1, 1], [784, 2, 1]], 260, { vol: .2 });
        requestAnimationFrame(() => requestAnimationFrame(() => { const tk = $("st-tk"); if (tk) tk.style.transform = "translateY(0)"; }));
        later(() => { host.say($("st-sign"), [`One ticket to ${trip.place}! All aboard, platform one.`], { stay: 3000 }); }, 700);
        $("st-panel").innerHTML = `<p class="st-msg">Your ticket to ${trip.place}</p><div class="st-btns"><button type="button" class="st-btn" id="st-go">Board the train</button><button type="button" class="st-btn alt" id="st-back">Pick again</button></div>`;
        $("st-go").addEventListener("click", ride); $("st-back").addEventListener("click", chooseStep);
      });
    }
    // ---- step 2: the ride ----
    const friendArt = (a) => keep(`<svg x="36" y="186" width="116" height="168" viewBox="0 -40 200 290" overflow="visible">${inner(a)}</svg>`);
    function ride() {
      host.hush();   // the conductor's bubble stays at the window
      const tv = host.pick("traveller"), art = api.cast(tv.id), bag = host.pick("bag"), win = api.uid("rw"), seat = api.uid("seat");
      // the trip's own country in layers (THEMES): the far layer (slowest), the middle hills, the stops, the bank by the line
      const TH = THEMES[trip.id];
      let clouds = "", hills = "", near = ""; for (let k = 0; k < 3; k++) { clouds += TH.far(k * 360); hills += TH.mid(k * 400); }
      for (let k = 0; k < 6; k++) near += TH.near(k * 100);
      const poles = TH.poles ? polesLayer(TH) : "";
      let mid = "", destSky = ""; for (let i = 0; i <= ROUTE; i++) mid += piece(i, trip);
      mid = mid.replace(/<!--sky-->([\s\S]*?)<!--\/sky-->/g, (m, sk) => { destSky += sk; return ""; });
      const fab = `url(#${seat})`;
      // the carriage: the big window is the hero; under it a little table with a teacup and your ticket, your friend on
      // one side and your plushie on the other, the seat a low band in front; the suitcase on the rack above
      $("st-stage").innerHTML = refine(`<svg viewBox="0 0 360 440" preserveAspectRatio="xMidYMid meet" overflow="visible" aria-label="The view from the train">` +
        `<defs>${pattern(seat, host.pick("cushion"))}<clipPath id="${win}"><rect x="14" y="-110" width="332" height="336" rx="24"/></clipPath></defs>` +
        `<rect x="-400" y="-400" width="1160" height="1300" fill="#b9c4a0"/><rect x="-400" y="240" width="1160" height="120" fill="#8a5a3a"/><path d="M-400,240 H760" stroke="${C.wood}" stroke-width="6"/>` +
        R.refined.lightShaft({ win: { x: 30, y: -60, w: 300, h: 40 }, patch: { x: 40, y: 330, w: 200, h: 40, skew: 30 }, reduced: true, shaft: .14, glow: .2 }) + `<rect x="-400" y="402" width="1160" height="500" fill="#74482d"/><path d="M-400,420 H760 M-400,436 H760" stroke="#b37b48" stroke-width="2.4"/>` +
        [40, 320].map((x) => `<path d="M${x},-400 V-186" stroke="#4a4a48" stroke-width="1.6"/><path d="M${x - 5},-186 H${x + 5} L${x + 4},-180 H${x - 4}Z" fill="#c9a050" ${S(1.4)}/>` +
          `<path d="M${x - 4},-180 C${x - 6},-174 ${x - 14},-172 ${x - 15},-162 H${x + 15} C${x + 14},-172 ${x + 6},-174 ${x + 4},-180Z" fill="#efe0b0" ${S(1.6)}/><path d="M${x - 15},-162 H${x + 15}" stroke="#c9a050" stroke-width="2.4"/><path d="M${x - 8},-170 C${x - 6},-174 ${x - 4},-176 ${x - 2},-177" fill="none" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round"/>`).join("") +
        `<path d="M24,-150 H336" stroke="${INK}" stroke-width="5"/><path d="M24,-150 H336" stroke="#c9a050" stroke-width="2.6"/>` +
        [40, 180, 320].map((x) => `<path d="M${x},-150 V-122 M${x},-128 L${x - 14},-150" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${x},-150 V-122 M${x},-128 L${x - 14},-150" fill="none" stroke="#c9a050" stroke-width="2.6" stroke-linecap="round"/><rect x="${x - 5}" y="-124" width="10" height="5" rx="1.6" fill="#a8823a" ${S(1.2)}/><circle cx="${x}" cy="-121.5" r="1.1" fill="#5a3a26"/>`).join("") +
        `<path d="M26,-148 Q180,-120 334,-148" fill="none" stroke="#a8823a" stroke-width="1.2"/>` + Array.from({ length: 16 }, (_, k) => `<path d="M${30 + k * 19.5},-148 L${39 + k * 19.5},-${135 - Math.sin(k / 15 * Math.PI) * 9} M${49 + k * 19.5},-148 L${39 + k * 19.5},-${135 - Math.sin(k / 15 * Math.PI) * 9}" stroke="#a8823a" stroke-width="1"/>`).join("") +
        `<ellipse cx="251" cy="-134" rx="22" ry="2" fill="#3a2a1a" opacity=".22"/><g transform="translate(232 -134) scale(.46)">${suitcase(bag, 0, 0, Object.assign({}, api, { reduced: true }))}</g>` +
        `<rect x="20" y="-136" width="320" height="6" rx="3" fill="#c9a050" ${S(1.8)}/>` + [60, 120, 180, 240, 300].map((x) => `<path d="M${x},-136 v6" stroke="#a8823a" stroke-width="1.4"/>`).join("") +
`<g clip-path="url(#${win})"><rect x="14" y="-110" width="332" height="336" fill="${TH.sky[0]}" id="st-sky"/>` +
        `${(trip.id === "fair" ? warm : trip.id === "lanterns" ? dusky : (x) => x)(bigCloud(40, -50, 1.3) + bigCloud(220, -80, 1))}<g transform="translate(-45 -44) scale(1.5)">` +
        // the arrival's sky (its sun and clouds) is far away: behind the far layer, so the Big Top's balloon drifts in
        // front of the sun, never behind it. Lantern Town's dusk sky (stars, moon, lanterns) stays over the dusk tint.
        `${TH.dusk ? "" : `<g id="st-dsky">${destSky}</g>`}<g id="st-l0">${clouds}</g><g id="st-l1">${hills}</g>` +
        `<rect x="-200" y="-200" width="1600" height="400" fill="#4a4870" opacity="0" id="st-dusk"/>${TH.dusk ? `<g id="st-dsky">${destSky}</g>` : ""}<g class="st-fade" id="st-fade"><g id="st-l2">${mid}</g>` +
        `<rect x="0" y="158" width="300" height="22" fill="#8f8270"/><g id="st-poles">${poles}</g><g id="st-l3">${near}</g><rect x="-200" y="140" width="1600" height="60" fill="#3e4f72" opacity="0" id="st-dusk2"/></g>${TH.snow ? snowfall(api) : ""}</g></g>` +
        `<rect x="14" y="-110" width="332" height="336" rx="24" fill="none" stroke="#8a5a3a" stroke-width="12"/><rect x="8" y="-116" width="344" height="348" rx="29" fill="none" ${S(2.6)}/><rect x="20" y="-104" width="320" height="324" rx="18" fill="none" ${S(2.2)}/>` +
        `<rect x="6" y="226" width="348" height="10" rx="4" fill="${C.woodLight}" ${S(2.2)}/>` +
        [[1, 0], [-1, 360]].map(([d, x0]) => `<path d="M${x0},-122 H${x0 + d * 34} C${x0 + d * 34},-40 ${x0 + d * 26},40 ${x0 + d * 18},90 C${x0 + d * 26},140 ${x0 + d * 32},190 ${x0 + d * 34},224 H${x0}Z" fill="#c98478" ${S(1.8)}/>` +
          `<path d="M${x0 + d * 12},-118 C${x0 + d * 12},-40 ${x0 + d * 10},40 ${x0 + d * 9},90 C${x0 + d * 11},140 ${x0 + d * 13},190 ${x0 + d * 14},222 M${x0 + d * 24},-118 C${x0 + d * 24},-40 ${x0 + d * 18},40 ${x0 + d * 14},90 C${x0 + d * 20},140 ${x0 + d * 24},190 ${x0 + d * 26},222" fill="none" stroke="#b06a5e" stroke-width="1.4"/>` +
          `<path d="M${x0},86 C${x0 + d * 8},96 ${x0 + d * 20},96 ${x0 + d * 26},86" fill="none" stroke="#7a4e32" stroke-width="5" stroke-linecap="round"/><path d="M${x0},86 C${x0 + d * 8},96 ${x0 + d * 20},96 ${x0 + d * 26},86" fill="none" stroke="#d4a843" stroke-width="2.6" stroke-linecap="round"/>`).join("") +
        `<path d="M-4,-124 H364" stroke="#7a4e32" stroke-width="5" stroke-linecap="round"/><path d="M-4,-124 H364" stroke="#c9a050" stroke-width="2.4" stroke-linecap="round"/>` +
        `<rect x="170" y="214" width="20" height="7" rx="2" fill="#c9a050" ${S(1.3)}/><circle cx="180" cy="217.5" r="1.6" fill="#a8823a"/>` +
        // two facing seats with upholstered backs: the friend sits on the left one, the plushie on the right, both up at the table
        `<path d="M12,344 V262 C12,249 22,242 36,242 H116 C130,242 140,249 140,262 V344Z" fill="${fab}" ${S(2.4)}/>` +
        `<path d="M22,336 V266 C22,257 28,252 38,252 H114 C124,252 130,257 130,266 V336" fill="none" stroke="#3a2a1a" stroke-opacity=".16" stroke-width="2"/>` +
        `<path d="M220,344 V262 C220,249 230,242 244,242 H324 C338,242 348,249 348,262 V344Z" fill="${fab}" ${S(2.4)}/>` +
        `<path d="M230,336 V266 C230,257 236,252 246,252 H322 C332,252 338,257 338,266 V336" fill="none" stroke="#3a2a1a" stroke-opacity=".16" stroke-width="2"/>` +
        // the little table between them: a teacup and your ticket
        `<path d="M180,306 V400" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M180,308 V398" stroke="#8a5a3a" stroke-width="3"/>` +
        `<path d="M170,312 L180,330 L190,312" fill="none" stroke="${INK}" stroke-width="4"/><path d="M170,312 L180,330 L190,312" fill="none" stroke="#c9a050" stroke-width="2"/><rect x="174" y="396" width="12" height="5" rx="1.4" fill="#c9a050" ${S(1.2)}/>` +
        `<path d="M128,296 H232 L228,306 H132Z" fill="#b8864a" ${S(2)}/><path d="M132,306 H228 V312 H132Z" fill="#8a5a3a" ${S(1.8)}/><path d="M136,300 H224" stroke="#d8ae70" stroke-width="1.2"/>` +
        `<ellipse cx="164" cy="296" rx="15" ry="3.4" fill="#efe4cc" ${S(1.4)}/><ellipse cx="164" cy="295.4" rx="9" ry="1.8" fill="none" stroke="#c98478" stroke-width="1"/>` +
        `<g transform="translate(164 296)"><path d="M-10,-16 H10 C10,-6 6,-1 0,-1 C-6,-1 -10,-6 -10,-16Z" fill="#c98478" ${S(1.8)}/><path d="M-9,-12 H9" stroke="#efe4cc" stroke-width="1.2"/><path d="M9,-13 C15,-13 15,-6 8,-6" fill="none" ${S(1.8)}/><ellipse cx="0" cy="-16" rx="10" ry="2.4" fill="#b9733f" ${S(1.4)}/>` +
        `<path d="M-3,-22 C-6,-26 0,-28 -3,-32 M3,-22 C0,-26 6,-28 3,-32" fill="none" stroke="#d8c6b8" stroke-width="1.8" stroke-linecap="round"/></g>` +
        `<g transform="translate(206 290) scale(.3)">${ticketArt(trip, 0, 0)}</g>` +
        // the friend (their paws on the table edge) and the plushie, drawn over the seat backs
        `<g id="st-friend">${art ? friendArt(art) : ""}</g>` +
        keep(`<svg x="234" y="236" width="104" height="120" viewBox="-34 -50 268 306" overflow="visible">${inner(api.plush(host.pick("plush").id))}</svg>`) +
        // the seat cushions in front, the seat fronts, a basket under the right seat, a runner down the aisle
        `<rect x="4" y="340" width="144" height="22" rx="9" fill="${fab}" ${S(2.4)}/><rect x="212" y="340" width="144" height="22" rx="9" fill="${fab}" ${S(2.4)}/>` +
        `<rect x="10" y="362" width="132" height="40" fill="${C.woodDark}" ${S(2.2)}/><rect x="218" y="362" width="132" height="40" fill="${C.woodDark}" ${S(2.2)}/>` +
        `<rect x="18" y="368" width="116" height="28" rx="2" fill="none" stroke="#3a2a1a" stroke-opacity=".2" stroke-width="2"/>` + [[26, 378], [70, 388], [234, 376], [286, 388]].map(([x, y]) => `<path d="M${x},${y} c14,-3 28,-3 42,0" fill="none" stroke="#3a2a1a" stroke-opacity=".16" stroke-width="1.3"/>`).join("") + `<rect x="226" y="368" width="116" height="28" rx="2" fill="none" stroke="#3a2a1a" stroke-opacity=".2" stroke-width="2"/>` +
        `<path d="M256,378 C256,364 296,364 296,378" fill="none" stroke="${INK}" stroke-width="5"/><path d="M256,378 C256,365 296,365 296,378" fill="none" stroke="#c99a5e" stroke-width="2.4"/>` +
        `<path d="M260,378 C262,372 280,370 292,378Z" fill="#7d97b5" ${S(1.3)}/><path d="M264,376 C272,373 282,373 290,377" fill="none" stroke="#efe4cc" stroke-width="1" stroke-dasharray="2 1.6"/>` +
        `<path d="M250,402 L246,378 H306 L302,402Z" fill="#c99a5e" ${S(1.8)}/>` + [0, 1, 2].map((r) => Array.from({ length: 8 }, (_, c) => { const xx = 249 + c * 7 + (r % 2) * 3.5 + r * .6; return xx + 5 < 304 - r ? `<rect x="${xx.toFixed(1)}" y="${383 + r * 6}" width="5.4" height="4" rx="2" fill="${(r + c) % 2 ? "#b8864a" : "#dcb478"}"/>` : ""; }).join("")).join("") +
        `<rect x="244" y="376" width="64" height="5" rx="2.5" fill="#dcb478" ${S(1.4)}/>` + Array.from({ length: 11 }, (_, q) => `<path d="M${247 + q * 5.6},377 l2.2,3.4" stroke="#a8834f" stroke-width="1"/>`).join("") +
        stRunner(180, 421, 60, 92, 38, 110) +
        `</svg>`) + `<button type="button" class="st-skip" id="st-skip">Skip ahead</button>`;
      host.fit($("st-stage"), $("st-stage").querySelector("svg"), { w: 360, h: 440, maxH: 630 });
      $("st-panel").innerHTML = `<p class="st-msg" id="st-msg">Off we go! Next stop: ${trip.place}</p>`;
      const L = [0, 1, 2, 3].map((k) => $("st-l" + k)), sky = $("st-sky"), END = ROUTE * SEG, T = 17000;
      const place = (p) => {
        L[0].setAttribute("transform", `translate(${-((p * .08) % 360)} 0)`); L[1].setAttribute("transform", `translate(${-((p * .3) % 400)} 0)`);
        L[2].setAttribute("transform", `translate(${-p} 0)`); L[3].setAttribute("transform", `translate(${-((p * 2.2) % 100)} 0)`); const pl = $("st-poles"); pl.setAttribute("transform", L[3].getAttribute("transform")); pl.setAttribute("opacity", Math.max(0, Math.min(1, (END - SEG * .55 - p) / (SEG * .3))).toFixed(2));
        // the destination's own sky drifts in slowly from the right and settles over it as the train pulls in
        $("st-dsky").setAttribute("transform", `translate(${((END - p) * .12).toFixed(1)} 0)`);
        if (TH.dusk) $("st-dsky").setAttribute("opacity", Math.max(0, Math.min(1, (p / END - .45) * 2.4)).toFixed(2));   // Lantern Town's stars come out at dusk
        // the sky changes through the ride (morning to golden, sunset to dusk on the way to Lantern Town)
        const t = Math.max(0, Math.min(1, p / END));
        if (TH.dusk) { const dk = Math.max(0, Math.min(1, (p - END * .3) / (END * .7))); sky.setAttribute("fill", dk < .5 ? mixC(TH.sky[0], "#c49aa8", dk * 2) : mixC("#c49aa8", TH.sky[1], dk * 2 - 1)); $("st-dusk").setAttribute("opacity", (dk * .5).toFixed(2)); $("st-dusk2").setAttribute("opacity", (dk * .4).toFixed(2)); }
        else sky.setAttribute("fill", mixC(TH.sky[0], TH.sky[1], t));
      };
      host.buzz("medium"); host.sound.tone(880, 0, .45, { type: "sine", vol: .2, slide: 940 }); host.sound.tone(1108, .05, .4, { type: "sine", vol: .14 });
      let t0 = performance.now(), lastClack = 0, done = false;
      const arrive = () => {
        if (done) return; done = true; host.buzz("success"); cancelAnimationFrame(raf); place(END);
        const sk = $("st-skip"); if (sk) sk.remove();
        host.sound.notes([[784, 0, 1], [659, 1, 1], [523, 2, 2]], 180, { vol: .2 });
        host.say($("st-sky"), [trip.hello], { stay: 3600 });
        $("st-panel").innerHTML = `<p class="st-msg">Welcome to ${trip.place}!</p><div class="st-btns"><button type="button" class="st-btn" id="st-again">Ride again</button><button type="button" class="st-btn alt" id="st-home">Back to the room</button></div>`;
        $("st-again").addEventListener("click", chooseStep); $("st-home").addEventListener("click", () => host.back());
      };
      skip = arrive; $("st-skip").addEventListener("click", arrive);
      if (host.reduced) {
        // still pictures, one piece of the trip at a time, faded softly (no drifting)
        let i = 0; const fd = $("st-fade"); place(0);
        const next = () => { if (done) return; i++; if (i > ROUTE) { arrive(); return; } fd.style.opacity = 0; timers.push(setTimeout(() => { place(i * SEG); fd.style.opacity = 1; }, 300)); timers.push(setTimeout(next, 2600)); };
        timers.push(setTimeout(next, 2600)); return;
      }
      const ease = (x) => x < .12 ? (x / .12) * (x / .12) * .06 : x > .82 ? 1 - Math.pow((1 - x) / .18, 2) * .14 : .06 + (x - .12) / .7 * .8;
      const tick = (now) => {
        const x = Math.min(1, (now - t0) / T), p = ease(x) * END; place(p);
        if (now - lastClack > 620 && x > .05 && x < .95) { lastClack = now; host.sound.hush(0, .06, { freq: 500, vol: .06 }); host.sound.hush(.14, .06, { freq: 420, vol: .05 }); }
        if (x >= 1) arrive(); else raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    chooseStep();
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }

  // the room's music (room-music.js plays it; Jaime 2026-12-27: "add some music to all of the special rooms"):
  // a gentle ragtime piano at an easy stroll, like an old upright in a station waiting room.
  // C major with an F major B, 4/4 at 82; about 2 minutes
  const MUSIC = {
    bpm: 82, meter: 4, level: 14.55, echo: [1.3, 0.18], accLo: 48, pattern: "stride4",
    inst: { lead: "piano", alt: "piano", acc: "piano", bass: "piano" }, mix: { acc: 0.4, bass: 0.6 },
    sections: {
      A: { chords: "C C G7 C F C D7,G7 C",
        tune: "E5:0.5 G5:1 E5:0.5 C5:1 G4:1 | A4:0.5 C5:1 A4:0.5 G4:2 | D5:0.5 F5:1 D5:0.5 B4:1 G4:1 | C5:0.5 E5:1 G5:0.5 E5:2 | A5:0.5 C6:1 A5:0.5 F5:1 A5:1 | G5:1 E5:0.5 C5:1 E5:0.5 G5:1 | F#5:1 A5:1 F5:1 D5:1 | C5:1 G4:1 C5:1 r:1" },
      B: { chords: "F F C A7 D7 G7 C,A7 D7,G7",
        tune: "A4:0.5 C5:0.5 F5:1 A5:1.5 G5:0.5 | F5:2 r:1 A4:1 | G4:0.5 C5:0.5 E5:1 G5:1.5 F5:0.5 | E5:2 r:1 C#5:1 | D5:0.5 F#5:1 A5:0.5 C6:1 A5:1 | G5:1 F5:0.5 D5:1 B4:0.5 G4:1 | C5:1 E5:1 C#5:1 E5:1 | D5:1 F#5:1 F5:1 B4:1" },
    },
    form: [{ s: "A" }, { s: "A", lead: "alt", oct: 1, bass: false }, { s: "B" }, { s: "A" }, { s: "B", lead: "alt", oct: 1 }, { s: "A" }],
  };
  R.add({
    music: MUSIC,
    id: "station2", title: "Waiting Room", sub: "at the Station", building: "station", view: [W, H], mark: MARK, needs: ["plush"], later: ["cast"], scripts: ["../slitherlink/js/mascot-kit.js?v=20270102babacoal"],
    groups: [
      { id: "window", label: "Window", slots: ["train", "blimp"] },
      { id: "bench", label: "Bench", slots: ["traveller", "plush", "cushion", "bag"] },
      { id: "room", label: "Room", slots: ["booth", "poster", "wall", "floor"] },
    ],
    slots: [
      { id: "train", label: "Train", options: TRAINS, tile: (o, api) => refine(trainTile(o, api)), pickTitle: "Which train is pulling in?" },
      { id: "traveller", label: "Traveller", get options() { return travellerOptions(); }, tile: friendTile, pickTitle: "Who's off on a trip?" },
      { id: "plush", label: "Plushie", get options() { return R.plushOptions(PLUSHIES); }, tile: plushTile, pickTitle: "Which plushie came along?" },
      { id: "blimp", label: "Blimp", options: BLIMPS, tile: (o, api) => refine(blimpTile(o, api)), pickTitle: "Which blimp is drifting by?" },
      { id: "booth", label: "Booth", options: BOOTHS, tile: (o, api) => refine(boothTile(o, api)), pickTitle: "Paint the ticket booth" },
      R.wallSlot({ options: SWALLS, floor: SFLOORS[0], pickTitle: "Pick the waiting room walls" }),
      R.floorSlot({ options: SFLOORS, wall: SWALLS[0], pickTitle: "Pick the waiting room floor" }),
      { id: "trip", label: "Trip", hidden: true, options: TRIPS.map((t) => ({ id: t.id, name: t.place })), tile: () => "" },
      { id: "cushion", label: "Cushion", options: CUSHIONS, tile: cushionTile, pickTitle: "Pick the bench cushion" },
      { id: "bag", label: "Suitcase", options: BAGS, tile: (o, api) => refine(bagTile(o, api)), pickTitle: "Pick your suitcase and tag" },
      { id: "poster", label: "Route Map", options: POSTERS, tile: (o, api) => refine(posterTile(o, api)), pickTitle: "Where shall we go?" },
    ],
    talk: {
      conductor: ["Next train in two minutes. Or maybe five.", "Tickets, please! Oh, you're just visiting. Hello!", "Mind the gap! It's a very small gap.",
        "I love the sound of a whistle in the morning.", "The blimp always waves back. Try it!", "Choo choo! Sorry, I can't help it.",
        "All aboard! Well, nearly. Finish your tea first.", "Every train here runs on time. Cosy time."],
    },
    activities: [{
      id: "ride", label: "Ride", title: "All Aboard", sub: "from the Station", pin: { x: 42, y: 97 },
      icon: `<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3" fill="#7fb6e8" ${S(1.8)}/><rect x="6" y="8.5" width="5" height="4" rx="1" fill="#fffdf8" ${S(1.2)}/><rect x="13" y="8.5" width="5" height="4" rx="1" fill="#fffdf8" ${S(1.2)}/><circle cx="8" cy="19.5" r="2" fill="#5a4a46" ${S(1.2)}/><circle cx="16" cy="19.5" r="2" fill="#5a4a46" ${S(1.2)}/></svg>`,
      open: openRide,
    }],
    draw,
  });
})();
