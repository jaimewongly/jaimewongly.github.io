/* Cozy Arcade Museum: the Conservatory (museum.html#conservatory, Jaime 2026-12-30): a tall white-iron glasshouse in one
 * vertical scroll, from the water garden on the floor up through the forest floor, the understory and the canopy to the
 * Dry House gallery under the glass dome, with the light pouring in at the top. Like the Bug Zoo it OPENS AT THE
 * BOTTOM and you climb up: floor-guide chips in climbing order, the "Scroll up for more" pill until the first climb.
 *
 * The plants are the house's own drawings (../house/js/plants-1..4.js), BAKED to pictures by arcade/tools/plants/bake_plants.py
 * (img/plants/*.webp and js/museum-plants.js: window.MUSEUM_PLANTS); the drawings' scripts never load here. What is found is
 * MUSEUM_DATA.shown("plant") (no game finds plants yet: every plant is on show as the Conservatory's own collection).
 *
 * THE LAYOUT IS DATA. Each plant stands in its own zone (its data's zone). ROWS below hand-places plants: each zone is a
 * list of rows, the BOTTOM row first, each row a list of plant ids left to right. A plant with no row here is packed
 * into its zone by itself: into a hand row that still has room, else into a new row above them. So adding a plant is
 * PLANTS.add(...) in its group file, re-running the baker, and (only if it should stand somewhere particular) its id in a row here.
 * Everything is drawn at ONE shared scale (K plant units a scene unit), so sizes stay true to life. The scene's height
 * grows with the rows. Hanging plants (data.hang) hang by a chain from the beam over their row.
 *
 * js/museum.js hands the room over (MUSEUM_CONS.draw) and passes it every tap in the room first (MUSEUM_CONS.click); the
 * plaque cards and the plant book (#conservatory/all) stay museum.js's. Sets window.MUSEUM_CONS. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const W = 390, K = .5, INK = "#7a4e32", IRON = "#4f6f5f", IRON2 = "#7f9e8c", BRASS = "#e8c069", GOLD = "#e0b04a";
  const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif';
  const S = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const n1 = (v) => Math.round(v * 10) / 10;
  const pct = (v, of) => (100 * v / of).toFixed(3) + "%";

  // ---------------- the zones (climbing order) and the hand-placed rows ----------------
  const ZONES = [
    { id: "pond", name: "Pond", sign: "WATER GARDEN" },
    { id: "floor", name: "Floor", sign: "FOREST FLOOR" },
    { id: "under", name: "Understory", sign: "UNDERSTORY" },
    { id: "dry", name: "Dry house", sign: "DRY HOUSE" },
    { id: "canopy", name: "Canopy", sign: "CANOPY" },
  ];
  const ROWS = {
    pond: [["papyrus", "waterlily", "lotus", "bluelily"]],
    floor: [["moss", "bostonfern", "flytrap", "maidenhair"], ["pitcher", "caladium", "peacelily", "mimosa"]],
    under: [["begonia", "monstera", "calathea", "anthurium"], ["philodendron", "alocasia", "treefern", "strelitzia"]],
    canopy: [["orchid", "bromeliad", "jadevine", "staghorn"], ["pearls", "tillandsia", "ghostorchid", "spanishmoss", "pothos"]],
    dry: [["saguaro"]],
  };
  const ZK = { pond: 1.4, dry: 1.2 }, kz = (z) => K * (ZK[z] || 1);
  const X0 = 16, X1 = W - 16, ROOMW = X1 - X0, PACK = .74;   // a plant takes about this much of its box's width in a row

  // ---------------- the drawings, as pictures (one still image each: cheap to scroll) ----------------
  // the plants come BAKED (arcade/tools/plants/bake_plants.py): js/museum-plants.js (window.MUSEUM_PLANTS) holds each one's
  // words, zone and the mini drawing's box; img/plants/<id>.webp is the room's picture, <id>-big.webp the plaque's
  const IDX = {}; ((window.MUSEUM_PLANTS || {}).list || []).forEach((p) => { IDX[p.id] = p; });
  const PL = (id) => IDX[id] || {};
  function url(id, mini) { const p = IDX[id]; return p ? `img/plants/${id}${mini ? "" : "-big"}.webp?v=${mini ? p.h : p.hb}` : ""; }
  // the plaque's and the book's picture
  function art(id, mini) { const u = url(id, mini); return u ? `<img src="${u}" alt="" loading="lazy" decoding="async">` : `<svg viewBox="0 0 10 10"></svg>`; }
  const boxOf = (id) => PL(id).box || [200, 200];

  // ---------------- the layout ----------------
  // rows: { zone, ids: [...], h (scene units), y0, y1, hang? }. Returns { zones: [{ id, y0, y1, rows }], H, spots: { id: [cx, foot, w, h, hang] } }
  function layout(list) {
    const byZone = {}; ZONES.forEach((z) => { byZone[z.id] = []; });
    list.forEach((it) => { if (byZone[it.zone]) byZone[it.zone].push(it.id); });
    const have = new Set(list.map((it) => it.id)), hang = (id) => !!PL(id).hang;
    const out = {};
    ZONES.forEach((z) => { const width = (id) => boxOf(id)[0] * kz(z.id) * PACK;
      const rows = (ROWS[z.id] || []).map((r) => r.filter((id) => have.has(id) && byZone[z.id].includes(id)));
      const placed = new Set([].concat(...rows)), rest = [];
      byZone[z.id].filter((id) => !placed.has(id)).forEach((id) => {   // the rest: a hand row with room first
        const w = width(id), r = rows.find((row) => row.reduce((a, q) => a + width(q), 0) + w <= ROOMW * .92);
        if (r) r.push(id); else rest.push(id); });
      // then new rows on top, as even as they can be (never one lonely plant on a long bed)
      if (rest.length) { const tot = rest.reduce((a, id) => a + width(id), 0), nr = Math.ceil(tot / (ROOMW * .9)), per = tot / nr; let cur = [], acc = 0;
        let made = 0; rest.forEach((id) => { const w = width(id); if (cur.length && made < nr - 1 && acc + w / 2 > per * (made + 1)) { rows.push(cur); cur = []; made++; } cur.push(id); acc += w; });
        if (cur.length) rows.push(cur); }
      out[z.id] = rows.filter((r) => r.length);
    });
    return out;
  }
  // the heights, top to bottom: the dome, then the zones from the Dry House down to the pond, then the floor
  const DOME = 300, SIGN = 40, BASE = 70;
  function measure(list) {
    const rows = layout(list), zones = [], spots = {};
    let y = DOME;
    ZONES.slice().reverse().forEach((z) => {
      const zr = rows[z.id].slice().reverse();   // top row first
      const z0 = y; y += SIGN; const K = kz(z.id);
      if (zr.length && z.id !== "canopy" && z.id !== "pond") y += Math.max(0, ...zr[0].map((id) => boxOf(id)[1] * K)) * .2;   // the top row's tops clear the sign
      const rs = zr.map((ids) => {
        const hs = ids.map((id) => boxOf(id)[1] * K), stand = ids.filter((id) => !PL(id).hang), hangs = ids.filter((id) => PL(id).hang);
        const hS = Math.max(0, ...stand.map((id) => boxOf(id)[1] * K)), hH = Math.max(0, ...hangs.map((id) => boxOf(id)[1] * K));
        const lap = z.id === "canopy" || z.id === "pond" ? 1 : .8;
        const h = Math.max(z.id === "pond" ? 170 : 64, hS * lap + (z.id === "pond" ? 30 : 20), hH + 34);
        const r = { ids, y0: y, y1: y + h, hasHang: hangs.length > 0 }; y += h;
        // left to right, spread evenly
        const ws = ids.map((id) => boxOf(id)[0] * K * PACK), free = ROOMW - ws.reduce((a, b) => a + b, 0), gap = free / (ids.length + 1);
        let x = X0 + Math.max(gap, -8);
        ids.forEach((id, i) => { const [bw, bh] = boxOf(id), isH = !!PL(id).hang, cx = x + ws[i] / 2;
          const foot = isH ? r.y0 + 26 + bh * K : r.y1 - (z.id === "pond" ? 4 : 12);
          spots[id] = { cx, foot, w: bw * K, h: bh * K, hang: isH, zone: z.id, top: r.y0 };
          x += ws[i] + (gap > 0 ? gap : (ROOMW - ws.reduce((a, b) => a + b, 0)) / Math.max(1, ids.length - 1)); });
        return r;
      });
      if (!rs.length) y += 60;   // an empty zone still has its place (a bed waiting)
      y += 8;
      zones.push({ id: z.id, name: z.name, sign: z.sign, y0: z0, y1: y, rows: rs });
    });
    return { zones: zones.reverse(), H: y + BASE, spots };   // zones in climbing order again
  }

  // ---------------- the scene ----------------
  // a soft flat leaf (scenery behind the plants: no outline), from base, ang degrees, len long
  function backLeaf(x, y, ang, len, wid, col) {
    const a = ang * Math.PI / 180, T = [Math.cos(a), Math.sin(a)], N = [-T[1], T[0]], P = (u, v) => `${n1(x + T[0] * u + N[0] * v)},${n1(y + T[1] * u + N[1] * v)}`;
    return `<path d="M${P(0, 0)} C${P(len * .3, wid)} ${P(len * .75, wid * .8)} ${P(len, 0)} C${P(len * .75, -wid * .8)} ${P(len * .3, -wid)} ${P(0, 0)}Z" fill="${col}"/>`;
  }
  // a seeded random, so the scenery is the same on every visit
  function rnd(seed) { let s = seed % 2147483647 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  // light at the top, shade at the bottom: pale gold-green canopy, the sandy gallery, then deeper greens down to the pond
  const TINT = { canopy: ["#eef3dc", "#e4edd0"], dry: ["#f4e2c2", "#efd8b0"], under: ["#cadfc3", "#bfd7b8"], floor: ["#a8c7a6", "#9dbf9b"], pond: ["#a9c8bf", "#9dbfb5"] };
  const BACKG = { canopy: ["#c9dcb4", "#bcd3a6"], dry: ["#e6cf9e", "#d8bf8a"], under: ["#9fc196", "#92b78a"], floor: ["#7ea67e", "#739c73"], pond: ["#a3c4b4", "#94b9a8"] };

  function scene(M, o) {
    const H = M.H, R = rnd(4242); let s = "";
    // the sky behind the dome, and the glass walls, tinted by zone
    s += `<rect width="${W}" height="${H}" fill="#cfe5ec"/>`;
    M.zones.forEach((z) => { const [a, b] = TINT[z.id]; s += `<rect x="0" y="${z.y0}" width="${W}" height="${z.y1 - z.y0}" fill="${a}"/>`;
      // a few panes a shade deeper (scattered, never in stripes)
      });
    // the glass's iron: slim mullions and transoms, faint (it is glass, not a pattern)
    let mull = ""; for (let x = 12 + 45.75; x < W - 12; x += 45.75) mull += `M${n1(x)},${DOME} V${H - BASE} `;
    for (let y = DOME + 64; y < H - BASE; y += 64) mull += `M12,${y} H${W - 12} `;
    s += `<path d="${mull}" stroke="${IRON}" stroke-width="1.4" opacity=".32"/>`;
    // the dome
    s += dome();
    // the light pouring down from the dome (flat pale shafts)
    s += `<path d="M120,150 L196,150 L340,${DOME + 1100} L190,${DOME + 1100} Z M230,160 L262,160 L390,${DOME + 620} L340,${DOME + 700} Z M60,190 L92,182 L120,${DOME + 640} L40,${DOME + 600} Z" fill="#fbe6ae" opacity=".34"/>`;
    // the zones: back leaves, beds, signs
    M.zones.forEach((z) => { s += zoneArt(z, M, o, R); });
    // the iron frame over it all: columns at both sides with capitals at each zone line, and girders with brackets
    s += frame(M);
    // the floor at the very bottom
    s += base(H);
    return `<svg class="cv-bg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family='${FONT}' aria-hidden="true" preserveAspectRatio="xMidYMin meet">${s}</svg>`;
  }

  function dome() {
    const cx = W / 2, r = 205, cy = DOME - 10, RY = .95;
    // outside: the sky and two flat clouds
    let s = `<path d="M-40,60 h80 M300,40 h70" stroke="#e8f3f5" stroke-width="10" stroke-linecap="round"/><path d="M-10,96 h60 M320,80 h50" stroke="#e8f3f5" stroke-width="7" stroke-linecap="round"/>`;
    const D = `M${cx - r},${cy} A${r},${r * RY} 0 0 1 ${cx + r},${cy} Z`;
    s += `<path d="${D}" fill="#e4f1ee"/>`;
    // the panes between the ribs, in two soft tones of glass
    let panes = ""; for (let i = 0; i < 12; i++) { const a0 = Math.PI * i / 12, a1 = Math.PI * (i + 1) / 12, P = (a, k) => `${n1(cx - Math.cos(a) * r * k)},${n1(cy - Math.sin(a) * r * RY * k)}`;
      panes += `<path d="M${cx},${n1(cy - r * RY + 22)} L${P(a0, 1)} L${P(a1, 1)} Z" fill="${i % 2 ? "#d6ebe6" : "#e9f4ef"}"/>`; }
    s += `<clipPath id="cvDome0"><path d="${D}"/></clipPath><g clip-path="url(#cvDome0)">${panes}</g>`;
    // the ribs, fanning from the lantern
    let ribs = ""; for (let i = 1; i < 12; i++) { const a = Math.PI * i / 12; ribs += `M${cx},${cy - r * RY + 22} L${n1(cx - Math.cos(a) * r)},${n1(cy - Math.sin(a) * r * RY)} `; }
    const rings = [.45, .72].map((k) => `M${n1(cx - r * k)},${cy - .5} A${n1(r * k)},${n1(r * RY * k)} 0 0 1 ${n1(cx + r * k)},${cy - .5}`).join(" ");
    s += `<clipPath id="cvDome"><path d="${D}"/></clipPath><g clip-path="url(#cvDome)">
      <path d="M${cx - 60},0 L${cx - 10},0 L${cx + 70},${cy} L${cx - 10},${cy} Z M${cx + 40},0 L${cx + 62},0 L${cx + 150},${cy} L${cx + 112},${cy} Z" fill="#f6fbf7" opacity=".8"/>
      <path d="${ribs}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="${ribs}" stroke="${IRON}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="${rings}" fill="none" stroke="${INK}" stroke-width="6.4"/><path d="${rings}" fill="none" stroke="${IRON}" stroke-width="3.8"/></g>
      <path d="${D}" fill="none" stroke="${INK}" stroke-width="9"/><path d="${D}" fill="none" stroke="${IRON}" stroke-width="5.6"/>`;
    // the lantern on top, with its brass finial
    const ly = cy - r * RY;
    s += `<path d="M${cx - 22},${ly + 8} V${ly - 14} Q${cx},${ly - 34} ${cx + 22},${ly - 14} V${ly + 8} Z" fill="#e4f1ee" ${S(2.4)}/>
      <path d="M${cx - 8},${ly + 6} V${ly - 14} M${cx + 8},${ly + 6} V${ly - 14} M${cx - 22},${ly - 6} H${cx + 22}" stroke="${IRON2}" stroke-width="2"/>
      <path d="M${cx - 26},${ly - 12} Q${cx},${ly - 40} ${cx + 26},${ly - 12}" fill="none" ${S(3)}/><path d="M${cx},${ly - 30} V${ly - 46}" ${S(3)}/><circle cx="${cx}" cy="${ly - 49}" r="4.2" fill="${BRASS}" ${S(1.8)}/>
      <path d="M${cx - 26},${ly + 8} H${cx + 26}" ${S(3)}/>`;
    // a fern basket hanging on a long chain from the lantern, into the light
    const by = cy - 70;
    s += `<path d="M${cx},${ly + 8} V${by - 14}" stroke="${INK}" stroke-width="2" stroke-dasharray="4 2"/>
      ${[-58, -34, -12, 12, 34, 58].map((a, i) => backLeaf(cx, by - 4, 90 + a * 1.6, 40 + (i % 2) * 10, 7, i % 2 ? "#6e9a52" : "#5f8a46")).join("")}
      <path d="M${cx - 18},${by - 8} H${cx + 18} L${cx + 12},${by + 8} H${cx - 12} Z" fill="#a8744a" ${S(2)}/><path d="M${cx - 16},${by - 2} H${cx + 16}" stroke="#7d5636" stroke-width="1.4"/>`;
    // the sun, peeping in at the top right (a plaything: tap it)
    s += `<g class="cv-sun"><circle cx="338" cy="58" r="20" fill="#ffd97a" ${S(2.2)}/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = Math.PI * i / 4; return `<path d="M${n1(338 + Math.cos(a) * 27)},${n1(58 + Math.sin(a) * 27)} L${n1(338 + Math.cos(a) * 34)},${n1(58 + Math.sin(a) * 34)}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`; }).join("")}</g>`;
    let vn = ""; [[70, 60], [150, 90], [250, 74], [330, 52]].forEach(([x, L]) => { let d = `M${x},${cy + 8}`; for (let y = 0; y < L; y += 14) d += ` q${y % 28 ? 5 : -5},7 0,14`; vn += `<path d="${d}" fill="none" stroke="#5f8a46" stroke-width="2.2" stroke-linecap="round"/>`;
      for (let y = 10; y < L; y += 14) vn += `<path transform="translate(${x + ((y / 14) % 2 ? 4 : -4)} ${cy + 8 + y}) rotate(${(y / 14) % 2 ? -40 : 40})" d="M0,0 C4,-3 6,-8 0,-12 C-6,-8 -4,-3 0,0Z" fill="#6e9a52" ${S(1.2)}/>`; });
    // the dome's foot: the ring beam the glasshouse hangs from
    s += `<rect x="0" y="${cy - 2}" width="${W}" height="12" fill="${IRON}" ${S(2.4)}/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${30 + i * 55}" cy="${cy + 4}" r="2" fill="${BRASS}"/>`).join("")}`;
    return s + vn;
  }

  // a brass sign on a little bracket: the zone's name (and its count)
  function sign(x, y, text, id) {
    const w = text.length * 6.6 + 26;
    return `<g class="cv-sign" data-zone="${id}"><rect x="${n1(x - w / 2)}" y="${y + 1.6}" width="${n1(w)}" height="20" rx="5" fill="${INK}"/><rect x="${n1(x - w / 2)}" y="${y}" width="${n1(w)}" height="20" rx="5" fill="${BRASS}" ${S(1.8)}/>
      <rect x="${n1(x - w / 2 + 3)}" y="${y + 3}" width="${n1(w - 6)}" height="14" rx="3" fill="none" stroke="#cf9f45" stroke-width="1"/>
      <text x="${x}" y="${y + 14.2}" font-size="10.5" font-weight="900" fill="${INK}" text-anchor="middle" letter-spacing=".8">${esc(text)}</text></g>`;
  }

  function zoneArt(z, M, o, R) {
    let s = "";
    const [b1, b2] = BACKG[z.id];
    // back leaves along every row (soft, outline-free, behind the plants)
    z.rows.forEach((r) => { const base = r.y1 - 10;
      if (z.id === "dry" || z.id === "pond") return;
      for (let i = 0; i < 9; i++) { const x = 14 + R() * (W - 28), len = 56 + R() * 64, a = -90 + (R() - .5) * 90;
        s += backLeaf(x, base, a, len, len * (z.id === "canopy" ? .16 : .26), i % 2 ? b1 : b2); } });
    if (z.id === "pond") s += pond(z);
    else if (z.id === "dry") s += dry(z, R);
    // the understory alternates sandstone beds and iron gallery walks, so the long climb has a rhythm
    else z.rows.forEach((r, ri) => { s += z.id === "floor" ? bank(r, R) : z.id === "under" ? (ri % 2 ? walk(r) : bed(r)) : walk(r);
      if (r.hasHang && z.id !== "canopy") s += `<rect x="0" y="${r.y0 + 2}" width="${W}" height="6" fill="${IRON}" ${S(2)}/>`; });
    // canopy: vines climbing the columns and swagging across
    if (z.id === "canopy") s += vines(z);
    // the zone's sign, at its top
    const c = o.counts[z.id] || [0, 0], label = o.collection ? `${z.sign} · ${c[1]}` : `${z.sign} · ${c[0]} of ${c[1]}`;
    s += sign(W / 2, z.y0 + 10, label, z.id);
    return s;
  }
  // the forest floor: a mossy earth bank under each row, a pebble or two
  function bank(r, R) {
    const y = r.y1 - 12, d = `M0,${y} C60,${y - 6} 120,${y + 4} 195,${y - 2} C270,${y - 8} 330,${y + 3} ${W},${y - 3} V${r.y1 + 8} H0 Z`;
    let s = `<path d="${d}" fill="#9a7656" ${S(2)}/><path d="M0,${y} C60,${y - 6} 120,${y + 4} 195,${y - 2} C270,${y - 8} 330,${y + 3} ${W},${y - 3} V${y + 5} C330,${y + 8} 270,${y - 2} 195,${y + 4} C120,${y + 9} 60,${y} 0,${y + 6} Z" fill="#8fb565"/>`;
    for (let i = 0; i < 3; i++) { const x = 30 + R() * 330; s += `<ellipse cx="${n1(x)}" cy="${n1(y + 9)}" rx="${n1(5 + R() * 3)}" ry="3" fill="#b9ab96" ${S(1.4)}/>`; }
    return s;
  }
  // the understory: a long sandstone bed with dark soil on top
  function bed(r) {
    const y = r.y1 - 12;
    let s = `<rect x="6" y="${y - 3}" width="${W - 12}" height="8" rx="3" fill="#6b4a34" ${S(2)}/><rect x="6" y="${y + 3}" width="${W - 12}" height="14" rx="2" fill="#e3cfa6" ${S(2.2)}/>`;
    for (let x = 6 + 46; x < W - 10; x += 46) s += `<path d="M${x},${y + 4} V${y + 16}" stroke="#c9b083" stroke-width="1.6"/>`;
    return s;
  }
  // the canopy walk: an iron catwalk with a scrolled railing (and the beam the baskets hang from, at the row's top)
  function walk(r) {
    const y = r.y1 - 12;
    let s = `<rect x="0" y="${y}" width="${W}" height="7" fill="${IRON}" ${S(2.2)}/>`;
    let curls = ""; for (let x = 20; x < W - 10; x += 30) curls += `M${x},${y + 7} q8,10 15,0 `;
    s += `<path d="${curls}" fill="none" stroke="${INK}" stroke-width="3.4"/><path d="${curls}" fill="none" stroke="${IRON}" stroke-width="1.6"/>`;
    if (r.hasHang) s += `<rect x="0" y="${r.y0 + 2}" width="${W}" height="6" fill="${IRON}" ${S(2)}/>`;
    return s;
  }
  function vines(z) {
    const leaf = (x, y, a) => `<path transform="translate(${n1(x)} ${n1(y)}) rotate(${a})" d="M0,0 C4,-3 6,-8 0,-12 C-6,-8 -4,-3 0,0Z" fill="#6e9a52" ${S(1.2)}/>`;
    let s = "", L = "";
    [[14, 1], [W - 14, -1]].forEach(([x, sd]) => { let d = `M${x},${z.y1}`; for (let y = z.y1; y > z.y0 + 40; y -= 40) d += ` q${sd * 10},-20 0,-40`; L += d + " ";
      for (let y = z.y1 - 20; y > z.y0 + 50; y -= 26) s += leaf(x + sd * 6 * ((y / 26) % 2 ? 1 : -1), y, sd * ((y / 26) % 2 ? 50 : -50)); });
    // a swag across the top of the canopy
    const ys = z.y0 + 30, sw = `M10,${ys} Q100,${ys + 40} 195,${ys + 8} Q290,${ys + 40} 380,${ys}`;
    for (let t = .08; t < 1; t += .085) { const x = 10 + 370 * t, y = ys + 26 * Math.sin(t * Math.PI * 2) ** 2; s += leaf(x, y + 4, t * 400 % 80 - 40); }
    return `<path d="${L}${sw}" fill="none" stroke="#5f8a46" stroke-width="2.4" stroke-linecap="round"/>` + s;
  }
  // the water garden: one pool from its top row down to a stone rim
  function pond(z) {
    const y0 = z.y0 + SIGN + 10, y1 = z.y1 - 4;
    let s = `<path d="M0,${y0} C80,${y0 - 6} 300,${y0 - 6} ${W},${y0} V${y1} H0 Z" fill="#6aa3ad" ${S(2.2)}/>`;
    s += `<path d="M30,${y0 + 30} q14,-4 28,0 M300,${y0 + 22} q14,-4 28,0 M150,${y1 - 30} q16,-4 32,0 M40,${y1 - 22} q12,-3 24,0 M320,${y1 - 40} q12,-3 24,0" fill="none" stroke="#8fc2c4" stroke-width="2.2" stroke-linecap="round"/>`;
    // reeds at the edges
    [[18, -1], [W - 18, 1]].forEach(([x, sd]) => { for (let i = 0; i < 4; i++) { const xx = x + sd * i * -5; s += `<path d="M${xx},${y1 - 4} Q${xx + sd * 4},${y1 - 50} ${xx + sd * (8 + i * 2)},${y1 - 70 - i * 8}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/><path d="M${xx},${y1 - 4} Q${xx + sd * 4},${y1 - 50} ${xx + sd * (8 + i * 2)},${y1 - 70 - i * 8}" fill="none" stroke="#7fa65a" stroke-width="2.2" stroke-linecap="round"/>`; }
      s += `<rect x="${x + sd * 4 - 3}" y="${y1 - 62}" width="6" height="16" rx="3" fill="#8a5c40" ${S(1.6)}/>`; });
    // the stone rim along the front
    let st = ""; for (let x = -10; x < W; x += 44) st += `<rect x="${x}" y="${y1 - 2}" width="42" height="14" rx="5" fill="#cfc6b6" ${S(2)}/>`;
    return s + st;
  }
  // the Dry House: a sunny gallery behind a glass partition, warm sand terraces with pebbles
  function dry(z, R) {
    let s = "";
    // the partition: a low arched iron screen with a door, and its little sign
    const py = z.y0 + 36;
    s += `<path d="M12,${py} H${W - 12}" stroke="${INK}" stroke-width="4"/><path d="M12,${py} H${W - 12}" stroke="${IRON}" stroke-width="2"/>`;
    s += `<path d="M${W - 70},${z.y1 - 10} V${py + 40} Q${W - 50},${py + 18} ${W - 30},${py + 40} V${z.y1 - 10}" fill="#f8ecd2" ${S(2.2)}/><circle cx="${W - 37}" cy="${z.y1 - 46}" r="2" fill="${BRASS}" ${S(1)}/>`;
    z.rows.forEach((r) => { const y = r.y1 - 12, d = `M0,${y + 2} C60,${y - 8} 140,${y - 4} 200,${y - 8} C270,${y - 12} 330,${y - 2} ${W},${y} V${r.y1 + 8} H0 Z`;
      s += `<path d="${d}" fill="#dcbc84" ${S(2.2)}/>`;
      for (let i = 0; i < 4; i++) { const x = 20 + R() * 350; s += `<ellipse cx="${n1(x)}" cy="${n1(y + 4 + R() * 6)}" rx="${n1(3 + R() * 3)}" ry="2.2" fill="#b9ab96" ${S(1.2)}/>`; } });
    return s;
  }
  // the white iron frame: two columns, a girder with brackets at every zone line
  function frame(M) {
    let s = "";
    const col = (x) => `<rect x="${x - 6}" y="${DOME}" width="12" height="${M.H - BASE - DOME}" fill="${IRON}" ${S(2.2)}/><path d="M${x - 2},${DOME + 4} V${M.H - BASE - 4}" stroke="${IRON2}" stroke-width="2" opacity=".9"/>`;
    s += col(6) + col(W - 6);
    M.zones.forEach((z, i) => { if (z.id === "pond") return; const y = z.y1;
      s += `<rect x="0" y="${y - 4}" width="${W}" height="8" fill="${IRON}" ${S(2.2)}/>`;
      // the brackets: a quarter arch with a ring of filigree at each column
      [[12, 1], [W - 12, -1]].forEach(([x, sd]) => { s += `<path d="M${x},${y + 4} H${x + sd * 34} A34,34 0 0 0 ${x},${y + 38} Z" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/><path d="M${x},${y + 4} H${x + sd * 34} A34,34 0 0 0 ${x},${y + 38} Z" fill="none" stroke="${IRON}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="${x + sd * 11}" cy="${y + 15}" r="6" fill="none" stroke="${INK}" stroke-width="3.6"/><circle cx="${x + sd * 11}" cy="${y + 15}" r="6" fill="none" stroke="${IRON}" stroke-width="1.6"/>`; });
      s += `<rect x="0" y="${y - 7}" width="12" height="14" rx="2" fill="${BRASS}" ${S(1.8)}/><rect x="${W - 12}" y="${y - 7}" width="12" height="14" rx="2" fill="${BRASS}" ${S(1.8)}/>`; });
    return s;
  }
  // the floor: warm encaustic tiles (a flower in each, no checkerboard) and a doormat
  function base(H) {
    const y = H - BASE; let s = `<rect x="0" y="${y}" width="${W}" height="${BASE}" fill="#e6d2ad"/><path d="M0,${y} H${W}" ${S(2.6)}/>`;
    for (let x = 0; x < W; x += 39) for (let r = 0; r < 2; r++) { const cy = y + 18 + r * 34, cx = x + 19.5 + (r ? 19.5 : 0);
      s += `<path d="M${cx},${cy - 9} l9,9 l-9,9 l-9,-9 Z" fill="#c98a68" opacity=".55"/><circle cx="${cx}" cy="${cy}" r="2.2" fill="#7fa65a" opacity=".8"/>`; }
    return s;
  }

  // ---------------- the room at run time ----------------
  let room = null;   // { sc, list, api, M, t: [], onScroll, io }
  const MORE0 = (() => { const m = $("mu-more"); return m ? m.innerHTML : ""; })();
  const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const buzz = (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } };
  let ac = null;
  // soft sounds through the museum's own audio and sound switch (the Bug Zoo's voices: one sound kit for the museum)
  function snd(kind) {
    buzz(kind === "tap" ? "select" : "light");
    const M = window.MUSEUM_MUSIC, BZ = window.MUSEUM_BUGZOO; if ((M && !M.isOn()) || !BZ || !BZ.voice) return;
    try { if (navigator.userActivation && !navigator.userActivation.isActive) return;
      ac = (M && M.ctx()) || ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      BZ.voice(ac, ac.destination, kind, ac.currentTime + .005); } catch (e) { /* no sound, no matter */ }
  }
  const later = (ms, fn) => { if (!room) return; const r = room; r.t.push(setTimeout(() => { if (room === r && document.contains(r.sc)) fn(); }, ms)); };

  function counts(list) { const c = {}; ZONES.forEach((z) => { c[z.id] = [0, 0]; }); list.forEach((it) => { if (!c[it.zone]) return; c[it.zone][1]++; if (it.found) c[it.zone][0]++; }); return c; }
  const sil = (u) => `<span class="mu-sil" style="background-color:#7d9a86;-webkit-mask-image:url('${u}');mask-image:url('${u}')"><img src="${u}" alt=""></span>`;
  function plantHtml(it, i, sp, H) {
    const u = url(it.id, true); if (!u) return "";
    const left = sp.cx - sp.w / 2, top = sp.foot - sp.h;
    const chain = sp.hang ? `<i class="cv-chain" aria-hidden="true" style="left:${pct(sp.cx - 1.5, W)};top:${pct(sp.top + 4, H)};height:${pct(top - sp.top - 3, H)}"></i>` : "";
    return chain + `<button type="button" class="cv-p${it.found ? "" : " locked"}${sp.hang ? " cv-hang" : ""}" data-i="${i}" aria-label="${esc(it.found ? it.name : "Not grown yet")}" style="left:${pct(left, W)};top:${pct(top, H)};width:${pct(sp.w, W)}">
      <span class="mv">${it.found ? `<img src="${u}" alt="" loading="lazy" decoding="async">` : sil(u)}</span>${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</button>`;
  }
  // the playthings: the watering can on the forest floor (it tips and sprinkles), the pond (ripples), the sun (it beams)
  const CAN = `<svg viewBox="-34 -30 64 40"><g class="cv-can-b"><path d="M-14,-2 L-30,-20" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M-14,-2 L-30,-20" stroke="#7fa3a0" stroke-width="3" stroke-linecap="round"/><ellipse cx="-31" cy="-21" rx="3.4" ry="5" transform="rotate(-40 -31 -21)" fill="#94b6b2" ${S(1.6)}/>
    <path d="M-16,8 V-14 Q0,-20 16,-14 V8 Z" fill="#7fa3a0" ${S(2.2)}/><path d="M-16,-6 Q0,-11 16,-6" fill="none" stroke="#6a8e8b" stroke-width="1.6"/><path d="M-8,-17 Q2,-30 12,-16" fill="none" ${S(3.4)}/><path d="M-8,-17 Q2,-30 12,-16" fill="none" stroke="#94b6b2" stroke-width="1.6"/><rect x="-16" y="6" width="32" height="4" rx="1.5" fill="#6a8e8b" ${S(1.6)}/></g></svg>`;
  function toys(M) {
    const f = M.zones.find((z) => z.id === "floor"), r = f && f.rows[0]; if (!r) return "";
    const x = 356, y = r.y1 - 12;
    return `<button type="button" class="cv-toy cv-can" data-cv="can" aria-label="The watering can" style="left:${pct(x - 26, W)};top:${pct(y - 30, M.H)};width:${pct(52, W)}">${CAN}</button>`;
  }

  function draw(sc, o) {
    stop();
    const list = o.list || [], api = o.api, M = measure(list), coll = !!o.collection;
    room = { sc, list, api, M, t: [] };
    const c = counts(list);
    let html = scene(M, { counts: c, collection: coll }) + toys(M);
    // back rows first, so a nearer row's plants stand in front of the row behind
    html += list.map((it, i) => [it, i]).filter(([it]) => M.spots[it.id]).sort((a, b) => M.spots[a[0].id].foot - M.spots[b[0].id].foot).map(([it, i]) => plantHtml(it, i, M.spots[it.id], M.H)).join("");
    if (!list.length) html += `<p class="mu-welcome cv-welcome" style="left:${pct(45, W)};top:${pct(M.H - 420, M.H)};width:${pct(300, W)}"><b>The plants are on their way</b><span>Just a moment.</span></p>`;
    sc.style.removeProperty("--ar");
    sc.style.setProperty("--cvh", M.H / W);
    sc.innerHTML = html;
    sc.setAttribute("aria-label", `The Conservatory: a glasshouse from the water garden up to the glass dome. ${list.length} plants ${coll ? "on show" : `, ${list.filter((it) => it.found).length} grown`}.`);
    $("mu-hint").innerHTML = `Tap a plant for its plaque.<span class="bt-links"><span class="cv-try">Try the pond, the watering can and the sun too.</span><a class="mu-dig" href="#conservatory/all">The plant book${api.ICON.next}</a></span>`;
    $("mu-chips").innerHTML = ZONES.map((z, i) => `<button type="button" class="mu-chip${i ? "" : " on"}" data-sec="${i}">${esc(z.name)}</button>`).join("");
    $("mu-chips").setAttribute("aria-label", "The Conservatory's levels, from the pond up");
    const more = $("mu-more"); more.innerHTML = `<i aria-hidden="true"></i>Scroll up for more<i aria-hidden="true"></i>`; more.classList.add("bt-up");
    more.hidden = api.isTried("conservatory", "climb");
    room.onScroll = () => onScroll();
    addEventListener("scroll", room.onScroll, { passive: true }); addEventListener("resize", room.onScroll);
    api.tried("conservatory", "visit");
  }
  function home() { if (!room) return; window.scrollTo(0, document.documentElement.scrollHeight); onScroll(); }
  function stop() {
    if (!room) return;
    room.t.forEach(clearTimeout);
    removeEventListener("scroll", room.onScroll); removeEventListener("resize", room.onScroll);
    room = null;
    const m = $("mu-more"); if (m) { m.innerHTML = MORE0; m.classList.remove("bt-up"); m.hidden = true; }
    const ch = $("mu-chips"); if (ch) ch.setAttribute("aria-label", "The Dinosaur Hall's sections");
  }
  const scale = () => { const b = room.sc.getBoundingClientRect(); return [b, b.width / W]; };
  function onScroll() {
    if (!room) return;
    const chips = $("mu-chips"), top = document.querySelector(".mu-top"); chips.style.top = (top ? top.offsetHeight : 64) + "px";
    const de = document.documentElement, atBottom = innerHeight + scrollY >= de.scrollHeight - 8;
    if (!atBottom && room.opened && !room.api.isTried("conservatory", "climb")) { room.api.tried("conservatory", "climb"); $("mu-more").hidden = true; }
    if (atBottom) room.opened = true;
    if (scrollY < 60) $("mu-more").hidden = true;
    const [b, k] = scale(), bar = chips.getBoundingClientRect().bottom, mid = (bar + innerHeight) / 2, sy = (mid - b.top) / k;
    let on = 0; room.M.zones.forEach((z, i) => { if (sy >= z.y0) on = Math.max(on, 0); if (sy >= z.y0 && sy < z.y1) on = i; });
    if (sy < room.M.zones[ZONES.length - 1].y0) on = ZONES.length - 1;   // the dome: the top level's chip
    chips.querySelectorAll(".mu-chip").forEach((el, i) => { el.classList.toggle("on", i === on); if (i === on) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current"); });
  }
  // a level lands with its floor at the bottom of the screen (the pond: the very bottom; the Dry House: the very top)
  function jump(i) {
    const z = room && room.M.zones[i]; if (!z) return;
    const [b, k] = scale(), de = document.documentElement;
    const y = i === 0 ? de.scrollHeight : i === ZONES.length - 1 ? 0 : b.top + scrollY + z.y1 * k - innerHeight + 20;
    window.scrollTo({ top: Math.max(0, y), behavior: calm() ? "auto" : "smooth" });
  }
  // something small laid over the scene for a moment
  function bit(cls, x, y, w, html, ms, style) {
    const r = room; if (!r) return null; const el = document.createElement("i"); el.className = cls; el.setAttribute("aria-hidden", "true");
    el.style.left = pct(x, W); el.style.top = pct(y, r.M.H); if (w) el.style.width = pct(w, W); if (style) el.setAttribute("style", el.getAttribute("style") + ";" + style);
    el.innerHTML = html || ""; r.sc.appendChild(el); later(ms, () => el.remove()); return el;
  }
  const rest = {}, ready = (k, ms) => { const t = Date.now(); if ((rest[k] || 0) > t) return false; rest[k] = t + ms; return true; };
  const RING = `<svg viewBox="-20 -7 40 14"><ellipse rx="18" ry="5" fill="none" stroke="#fffaf0" stroke-width="2.2"/></svg>`;
  const DROP = `<svg viewBox="-4 -6 8 11"><path d="M0,-5 C2.6,-1 3,1 3,2 A3,3 0 0 1 -3,2 C-3,1 -2.6,-1 0,-5Z" fill="#a9d6e0" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
  const SPARK = `<svg viewBox="-6 -6 12 12"><path d="M0,-5.5 Q1.3,-1.3 5.5,0 Q1.3,1.3 0,5.5 Q-1.3,1.3 -5.5,0 Q-1.3,-1.3 0,-5.5Z" fill="#fff6c8" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/></svg>`;
  function flash(el, c, ms) { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); later(ms, () => el.classList.remove(c)); }
  function play(what, x, y) {
    const r = room, still = calm();
    if (what === "pond") { if (!ready("pond", 350)) return; r.api.tried("conservatory", "t-pond"); snd("plip"); [0, 1, 2].forEach((j) => { if (!still || !j) bit("bt-ring", x, y, 40, RING, 1800, `animation-delay:${j * .28}s`); }); }
    else if (what === "can") { if (!ready("can", 1600)) return; r.api.tried("conservatory", "t-can"); snd("shloop"); const el = r.sc.querySelector(".cv-can"); if (el) flash(el, "go", 1500);
      if (!still) for (let j = 0; j < 5; j++) bit("cv-drop", x - 40 - j * 5, y - 6, 7, DROP, 1700, `animation-delay:${(.35 + j * .1).toFixed(2)}s;--dx:${-4 - j * 2}px`); }
    else if (what === "sun") { if (!ready("sun", 1500)) return; r.api.tried("conservatory", "t-sun"); snd("twinkle"); const el = r.sc.querySelector("svg.cv-bg .cv-sun"); if (el) flash(el, "go", 1300);
      if (!still) for (let j = 0; j < 6; j++) bit("cv-spark", 338 + Math.cos(j) * 46, 58 + Math.sin(j) * 40 + 10, 14, SPARK, 1500, `animation-delay:${(j * .12).toFixed(2)}s`); }
  }
  function region(x, y) {
    const p = room.M.zones[0], P = { y0: p.y0 + SIGN + 16, y1: p.y1 - 8 };
    if (y > P.y0 && y < P.y1 && x > 30 && x < W - 30) return "pond";
    if (Math.hypot(x - 338, y - 58) < 40) return "sun";
    return null;
  }
  function click(e, el) {
    if (!room) return false;
    if (el.closest("#mu-all") || el.closest("#mu-mark") || el.closest("#mu-snd")) return false;
    const sec = el.closest("[data-sec]"); if (sec) { snd("tap"); jump(+sec.dataset.sec); return true; }
    if (el.closest("#mu-more")) { snd("tap"); jump(1); room.api.tried("conservatory", "climb"); $("mu-more").hidden = true; return true; }
    if (el.closest(".bt-links a")) return false;
    const sc = el.closest("#mu-scene"); if (!sc) return false;
    if (el.closest(".mu-welcome")) return false;
    const [b, k] = scale(), x = (e.clientX - b.left) / k, y = (e.clientY - b.top) / k;
    const toy = el.closest("[data-cv]"); if (toy) { play(toy.dataset.cv, x, y); return true; }
    let p = el.closest(".cv-p");
    if (!p) { const what = e.detail ? region(x, y) : null; if (what) { play(what, x, y); return true; } }
    if (!p && e.detail) {   // a near miss still finds its plant: the nearest within 24px
      let bd = 24; sc.querySelectorAll(".cv-p").forEach((q) => { const r = q.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (d < bd) { bd = d; p = q; } });
    }
    if (p) { snd("tap"); room.api.openCard(+p.dataset.i); return true; }
    return true;
  }

  // the hall card's picture (a monstera), and the plaque/book art
  function thumb() { return art("monstera", true); }
  window.MUSEUM_CONS = { draw, home, stop, click, art, thumb, ZONES, ROWS, measure, get on() { return !!room; } };
})();
