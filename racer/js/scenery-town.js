// Toot Toot Rally: the world for Around the Town (js/track-town.js), a lap of the arcade's own town (update 2).
// Every building is the town's OWN drawing (../arcade/js/town-art.js), drawn big at one shared scale (1 town unit = 70
// road units), dressed by the town's OWN seasons (../arcade/js/town-season.js): the track follows the town's season and
// time of day exactly like the town map does (the device's date and clock; test with ?season=winter&time=night).
// Winter: snow on the ground, snow caps on every building, bare snowy trees, Christmas lights, a frozen moat, snowfall.
// Spring: fresh green, blossom trees, tulips, petals (and the town's own rain, about 1 in 3). Summer: deep green,
// sunflowers, dandelion fluff (fireflies at night). Autumn: orange trees, pumpkins and leaf piles, falling leaves.
// Night: the town's navy sky with its moon and stars (and a shooting star now and then), every window lit warm yellow.
// How: the town's drawings and season code run against a stand-in window (as js/tieins.js does for the other games);
// one hidden "probe" town picture holds every building, tree and prop this track uses plus a swatch of every ground
// colour, TOWN_SEASON.apply() dresses it the town's way, and each piece is cut out and baked. So the colours, snow caps,
// lit windows and season trees are the town's own, not copies.
// The set pieces: the Speedway's grandstand straight, the lighthouse bend, the level crossing (the toy train), cottage
// lane, the Book Nook corner, the fairground S, a lap of the clock tower (live clock), up Castle Avenue to the ROUND
// MOAT, over the wooden plank DRAWBRIDGE and through the castle gate (the town castle with its middle wall widened),
// across the courtyard and out the back gate, the windmill ridge (sails turning), the bakery S, under the railway
// bridge by the station (the train rumbling over), and the seafront promenade (museum, pier, sailboats) home.
// House look: flat fills, the one #7a4e32 outline, no gradients, glow or blur.
window.TOWNRUN = (() => {
  "use strict";
  const A = window.ART, O = A.O;
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const K = 70;                    // world units per town unit: every town building at the same scale
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#7a4e32", S2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`,
    S15 = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
  const S1 = `stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"`;
  // a colour part way to another (bake time only: the second tones of the hills, clouds, awnings and sails)
  const mixHex = (a, b, t) => {
    const p = (h) => { h = String(h || "").trim(); if (h[0] !== "#") return null; if (h.length === 4) h = "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
    const x = p(a), y = p(b); if (!x || !y) return a;
    return "#" + x.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (y[i] - v) * t))).toString(16).padStart(2, "0")).join("");
  };
  // a lobed clump of pointed leaves round (x, y) (the house rule: crowns of leaf shapes, never plain circles)
  const lobeD = (x, y, r, ph = 0, n = Math.max(6, Math.round(r * 1.1))) => {
    const s = Math.PI * 2 / n, pt = (a, rr) => `${(x + Math.cos(a) * rr).toFixed(2)},${(y + Math.sin(a) * rr).toFixed(2)}`;
    let d = "";
    for (let k = 0; k < n; k++) { const a0 = ph + k * s; if (!k) d += `M${pt(a0, r * 0.84)}`; d += ` Q${pt(a0 + s * 0.22, r * 0.99)} ${pt(a0 + s / 2, r * 1.05)} Q${pt(a0 + s * 0.78, r * 0.99)} ${pt(a0 + s, r * 0.84)}`; }
    return d + "Z";
  };

  // ---------- the town's own drawings and seasons, read from the arcade's files ----------
  const FILES = ["../house/js/trees.js", "../house/js/props.js", "../arcade/js/town-art.js", "../arcade/js/town-season.js"];
  const TW = { win: null, ok: false, items: {}, col: {}, sky: null, state: { season: "summer", time: "day", night: false, rain: false, winter: false }, imgs: {} };

  // the castle gate: the town castle (castleV(0)) with only its middle wall (the keep) widened so its arched gate is
  // the road's width. Same parts and colours: the top tower with the coral flag, the crenellated keep, two side towers
  // with teal cones and yellow flags, arrow slits, brick dashes, the dark arch (now open, the portcullis up).
  const STONE = "#efe6d8", TOWER = "#e6dccb", TEAL = "#7cc9c0", YEL = "#ffe08a", CORAL = "#f08a7a", SOFT = "#9a6e50", WOOD = "#c99560", BRICK = "#d2c6b2", CREAM = "#fffdf8";
  const flagSvg = (x, y, fill, h = 12) => `<path d="M${x},${y} V${y - h}" ${S2}/><path d="M${x},${y - h} L${x + 9},${y - h + 3} L${x},${y - h + 6.5}Z" fill="${fill}" ${S15}/>`;
  const cren = (x, y, w, f) => { let o = ""; const n = Math.round(w / 7.4), cw = w / (n * 2 - 1); for (let i = 0; i < n; i++) o += `<rect x="${(x + i * cw * 2).toFixed(2)}" y="${y - 6}" width="${cw.toFixed(2)}" height="7" fill="${f}" ${S15}/>`; return o; };
  const GW = 46, GH = 40, KW = 70;   // the gate's arch width and height (town units), the keep's width
  const archD = (gw, gh) => `M${-gw / 2},0 V${-gh + gw / 2} A${gw / 2},${gw / 2} 0 0 1 ${gw / 2},${-gh + gw / 2} V0`;
  function gateSvg() {
    const arch = archD(GW, GH);
    return `<rect x="-12" y="-104" width="24" height="40" fill="${STONE}" ${S2}/>${cren(-14, -104, 28, STONE)}${flagSvg(0, -110, CORAL, 14)}
      <rect x="-3.5" y="-92" width="7" height="12" rx="3.5" fill="${SOFT}" ${S15}/>
      <path d="M${-KW / 2},0 V-66 H${KW / 2} V0 Z ${arch} Z" fill="${STONE}" fill-rule="evenodd"/><path d="M${-KW / 2},0 V-66 H${KW / 2} V0 M${-KW / 2},0 H${-GW / 2} M${GW / 2},0 H${KW / 2}" fill="none" ${S2}/>${cren(-KW / 2 - 2, -66, KW + 4, STONE)}
      <path d="${arch}" fill="none" stroke="${BRICK}" stroke-width="5"/><path d="${arch}" fill="none" ${S2}/>
      <path class="tw-portcullis" d="M${-GW / 2 + 3},${-GH + GW / 2 - 2} A${GW / 2 - 3},${GW / 2 - 3} 0 0 1 ${GW / 2 - 3},${-GH + GW / 2 - 2}" fill="none" stroke="${SOFT}" stroke-width="3.2" stroke-dasharray="1.6 4.2"/>
      <path d="M-30,-52 h8 M20,-58 h8 M-31,-30 h6 M26,-36 h6 M-28,-14 h6 M24,-10 h6" stroke="${BRICK}" stroke-width="2" stroke-linecap="round"/>
      ${[-1, 1].map((sd) => { const x = sd * 50; return `<rect x="${x - 14}" y="-76" width="28" height="76" fill="${TOWER}" ${S2}/><path d="M${x - 18},-76 L${x},-112 L${x + 18},-76Z" fill="${TEAL}" ${S2}/>${flagSvg(x, -112, YEL, 11)}<rect x="${x - 3.5}" y="-60" width="7" height="12" rx="3.5" fill="${SOFT}" ${S15}/><rect x="${x - 3.5}" y="-30" width="7" height="12" rx="3.5" fill="${SOFT}" ${S15}/>`; }).join("")}`;
  }
  // the back gate out of the courtyard: the same keep wall and arch, lower, with two little turrets
  function backGateSvg() {
    const arch = archD(GW, GH), W2 = 104;
    return `<path d="M${-W2 / 2},0 V-52 H${W2 / 2} V0 Z ${arch} Z" fill="${STONE}" fill-rule="evenodd"/><path d="M${-W2 / 2},0 V-52 H${W2 / 2} V0 M${-W2 / 2},0 H${-GW / 2} M${GW / 2},0 H${W2 / 2}" fill="none" ${S2}/>${cren(-W2 / 2 - 2, -52, W2 + 4, STONE)}
      <path d="${arch}" fill="none" stroke="${BRICK}" stroke-width="5"/><path d="${arch}" fill="none" ${S2}/>
      <path d="M-44,-40 h8 M36,-44 h8 M-46,-20 h6 M40,-24 h6 M-34,-10 h6 M30,-14 h6 M-40,-30 h5 M34,-32 h5" stroke="${BRICK}" stroke-width="2" stroke-linecap="round"/>
      ${[-1, 1].map((sd) => `<path d="M${sd * 31 - 6},-48 h12 v22 l-6,-4 l-6,4Z" fill="${CORAL}" ${S15}/><path d="M${sd * 31 - 6},-42 h12" stroke="#ffe08a" stroke-width="2.4"/><rect x="${sd * 42 - 2}" y="-40" width="4" height="10" rx="2" fill="${SOFT}" ${S15}/>`).join("")}
      ${[-1, 1].map((sd) => { const x = sd * 46; return `<rect x="${x - 9}" y="-66" width="18" height="66" fill="${TOWER}" ${S2}/><path d="M${x - 12},-66 L${x},-90 L${x + 12},-66Z" fill="${TEAL}" ${S2}/>${flagSvg(x, -90, CORAL, 10)}<rect x="${x - 3}" y="-50" width="6" height="10" rx="3" fill="${SOFT}" ${S15}/>`; }).join("")}`;
  }
  // the railway bridge over the road by the station: a stone span with the town's rails on top (the train runs live)
  function railBridgeSvg() {
    // stone block coursing in two tones, a ring of arch stones with a keystone, a coping, then the line's ballast,
    // sleepers and rail on top (the train runs on y = -46)
    const AW = 27, AY = -22, AR = 12;   // the arch: half width, where it springs, how high it rises
    const open = (y) => (y <= AY - AR ? 0 : y >= AY ? AW : AW * Math.sqrt(1 - ((y - AY) / AR) ** 2));   // the arch's half width at y
    let blocks = "", joints = "";
    const rows = [-38, -32, -26, -20, -14, -8, -2];
    rows.forEach((y0, ri) => {
      const y1 = Math.min(0, y0 + 6), gap = Math.max(open(y0), open(y1)) + 4.6, off = ri % 2 ? 6 : 0, o1 = open(y1);
      if (ri < rows.length - 1) joints += o1 ? `M-79,${y1} H${(-o1 - 4.6).toFixed(2)} M${(o1 + 4.6).toFixed(2)},${y1} H79 ` : `M-79,${y1} H79 `;
      for (let x = -80 + off; x < 80; x += 12) {
        const xa = Math.max(-80, x), xb = Math.min(80, x + 12);
        if (xa > -80 && Math.abs(xa) > gap) joints += `M${xa},${y0 + 0.9} V${y1 - 0.9} `;
        if (xb <= -gap || xa >= gap) { if ((ri * 5 + Math.round(x / 12) * 3) % 4 === 0) blocks += `<rect x="${xa + 0.8}" y="${y0 + 0.8}" width="${Math.max(0, xb - xa - 1.6)}" height="${Math.max(0, y1 - y0 - 1.6)}" fill="#ddd1bd"/>`; }
      }
    });
    const vous = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i + 1) / 10; return `M${(-Math.cos(a) * AW).toFixed(2)},${(AY - Math.sin(a) * AR).toFixed(2)} L${(-Math.cos(a) * (AW + 4.6)).toFixed(2)},${(AY - Math.sin(a) * (AR + 4.6)).toFixed(2)}`; }).join(" ");
    const sleepers = Array.from({ length: 21 }, (_, i) => `<rect x="${-80 + i * 8}" y="-44.8" width="3.6" height="2.6" rx=".5" fill="${WOOD}" ${S1}/>`).join("");
    return `<path d="M-80,0 V-38 H80 V0 H${AW} V${AY} A${AW},${AR} 0 0 0 ${-AW},${AY} V0Z" fill="${STONE}" ${S2}/>
      <g>${blocks}</g><path d="${joints}" fill="none" stroke="#cbbda5" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M${-AW},${AY} A${AW},${AR} 0 0 1 ${AW},${AY} H${AW + 4.6} A${AW + 4.6},${AR + 4.6} 0 0 0 ${-AW - 4.6},${AY}Z" fill="${TOWER}"/>
      <path d="${vous} M${AW + 4.6},${AY} A${AW + 4.6},${AR + 4.6} 0 0 0 ${-AW - 4.6},${AY}" fill="none" stroke="${BRICK}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M${-AW},0 V${AY} A${AW},${AR} 0 0 1 ${AW},${AY} V0" fill="none" ${S2}/>
      <path d="M-3.6,${AY - AR - 6.6} H3.6 L2.6,${AY - AR + 0.4} H-2.6Z" fill="${TOWER}" ${S15}/>
      <rect x="-83" y="-41.6" width="166" height="3.8" rx="1" fill="${TOWER}" ${S15}/>
      <rect x="-82" y="-43.4" width="164" height="1.9" fill="#b9a48a"/>
      ${sleepers}
      <path d="M-82,-45.8 H82" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M-81,-46 H81" stroke="#b9c3cc" stroke-width="0.9" stroke-linecap="round"/>`;
  }
  // a building up on its own grassy hill (the town's hill green, one brown outline)
  const onHill = (inner, w) => { const H = 30, hw = w / 2 + 18; return `<path d="M${-hw + 1},${H} Q${-hw * 0.6},0 0,-2 Q${hw * 0.6},0 ${hw - 1},${H}Z" fill="#b4dfa0" ${S2}/>${inner}`; };
  // the windmill's turning sails (2026-12-28 prop audit), the same size and colours as the town's own: a wooden stock and
  // frame on each sail, the sail-cloth in its colour with a darker fold along the stock and the frame's bars showing
  // through, tie dots at the tip, a hub cap with a bolt
  const sailsSvg = (cloth, hub) => { const fold = mixHex(cloth, "#a9784e", 0.3), bar = mixHex(cloth, "#a9784e", 0.5), hubD = mixHex(hub, INK, 0.25);
    const blade = (a) => `<g transform="rotate(${a})"><path d="M0,-2 V-39" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M0,-2 V-39" stroke="${WOOD}" stroke-width="2" stroke-linecap="round"/>` +
      `<rect x="1.2" y="-38.6" width="10.8" height="25.6" rx=".8" fill="${WOOD}" ${S15}/><path d="M2.5,-37.3 H10.7 Q11.4,-25.8 10.7,-14.3 H2.5Z" fill="${cloth}"/>` +
      `<path d="M2.5,-37.3 H5 Q5.5,-25.8 5,-14.3 H2.5Z" fill="${fold}"/><path d="M2.6,-29.6 H10.9 M2.6,-21.8 H11" stroke="${bar}" stroke-width="1.1"/>` +
      `<circle cx="4" cy="-36" r=".7" fill="${INK}"/><circle cx="9.4" cy="-36" r=".7" fill="${INK}"/></g>`;
    return blade(0) + blade(90) + blade(180) + blade(270) + `<circle r="5" fill="${hub}" ${S2}/><circle r="2.6" fill="${hubD}"/><circle r="1" fill="${INK}"/>`; };
  // the town lamp post: a green post, a little lantern with glass panes (the town's season lights the panes at night)
  // (2026-12-28 prop audit: a stout iron post on a plinth, a collar, scroll brackets, a four-pane lantern with its cap
  // and finial; a holly wreath with a red bow in winter. The lantern's middle stays at y -34.5, where the night halo goes.)
  const lampSvg = (win) => { const G = "#6e9a52", GD = "#557d40";
    return `<rect x="-3.8" y="-3" width="7.6" height="3" rx="1" fill="${G}" ${S15}/><rect x="-2.8" y="-5.4" width="5.6" height="2.6" rx=".8" fill="${G}" ${S15}/>` +
      `<path d="M-1.9,-5.2 L-1.35,-29.6 H1.35 L1.9,-5.2Z" fill="${G}" ${S15}/><path d="M0.55,-6.2 L0.6,-28.6" stroke="${GD}" stroke-width="1"/>` +
      `<rect x="-2.5" y="-14.6" width="5" height="2.2" rx=".8" fill="${G}" ${S15}/>` +
      `<path d="M-1.3,-27.4 C-4.8,-27.4 -5.8,-29.4 -4.8,-30.9 C-4,-32 -2.6,-31.2 -3.1,-30.2 M1.3,-27.4 C4.8,-27.4 5.8,-29.4 4.8,-30.9 C4,-32 2.6,-31.2 3.1,-30.2" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path d="M-2.4,-29.4 H2.4 L3.9,-31 H-3.9Z" fill="${G}" ${S15}/>` +
      `<path d="M-3.9,-31 L-4.8,-38.4 H4.8 L3.9,-31Z" fill="#cfeaf7" ${S15}/><path d="M0,-31.2 V-38.2 M-2.1,-31.2 L-2.5,-38.2 M2.1,-31.2 L2.5,-38.2" stroke="${GD}" stroke-width="1"/>` +
      `<path d="M-6,-38.4 H6 L1.7,-42.8 H-1.7Z" fill="${G}" ${S15}/><path d="M-1.7,-42.8 H1.7 L0.9,-44.2 H-0.9Z" fill="${G}" ${S15}/><circle cx="0" cy="-45.4" r="1.3" fill="${G}" ${S15}/>` +
      (win ? `<path d="M-6.2,-38.5 L-1.8,-43 H1.8 L6.2,-38.5 Q4.8,-39.6 3.4,-39 Q1.8,-40.4 0,-39.4 Q-1.8,-40.4 -3.4,-39 Q-4.8,-39.6 -6.2,-38.5Z" fill="${SNOW}" ${S1}/>` +
        `<path d="${lobeD(0, -19.6, 4, 0.3)} M1.5,-19.6 A1.5,1.5 0 1 0 -1.5,-19.6 A1.5,1.5 0 1 0 1.5,-19.6Z" fill="#4fa86a" fill-rule="evenodd" ${S1}/>` +
        `<path d="M-2.6,-21.6 q.8,-.9 1.8,-.6 M2.4,-17.4 q.6,-.9 1.4,-.9 M-3,-18 q.4,.8 1.2,1" fill="none" stroke="#7cc98e" stroke-width="0.9" stroke-linecap="round"/>` +
        `<circle cx="-1.4" cy="-16.4" r=".85" fill="#e8574a"/><circle cx="0.3" cy="-16" r=".85" fill="#e8574a"/><circle cx="1.7" cy="-16.6" r=".85" fill="#e8574a"/>` +
        `<path d="M0,-23.2 L-1.3,-19.8 M0,-23.2 L1.3,-19.8" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M0,-23.2 L-1.3,-19.8 M0,-23.2 L1.3,-19.8" stroke="#e8574a" stroke-width="1" stroke-linecap="round"/>` +
        `<path d="M0,-23.4 C-1.4,-25.6 -3.6,-25 -3,-23.4 C-2.6,-22.4 -1.2,-22.8 0,-23.4 C1.2,-22.8 2.6,-22.4 3,-23.4 C3.6,-25 1.4,-25.6 0,-23.4Z" fill="#e8574a" ${S1}/><circle cx="0" cy="-23.4" r=".9" fill="#c9443a" ${S1}/>` : "");
  };
  // the level crossing's signal: a crossbuck, two lamps on a bar (lit in special()), a little bell
  const xsigSvg = () => `<rect x="-1.4" y="-44" width="2.8" height="44" fill="#fffaf3" ${S15}/>` +
    `<g transform="translate(0 -40)"><rect x="-12" y="-2" width="24" height="4" rx="1" transform="rotate(32)" fill="#fffaf3" ${S15}/><rect x="-12" y="-2" width="24" height="4" rx="1" transform="rotate(-32)" fill="#fffaf3" ${S15}/>` +
    `<path d="M-8.4,-2.6 l3,2 M3,-1 l4.4,2.2" stroke="#e8574a" stroke-width="1.4" stroke-linecap="round"/></g>` +
    `<rect x="-11" y="-30" width="22" height="3" fill="#4a4a48" ${S15}/><circle cx="-7.5" cy="-24" r="3.6" fill="#8a3b34" ${S15}/><circle cx="7.5" cy="-24" r="3.6" fill="#8a3b34" ${S15}/>` +
    `<path d="M-2.2,-13 q2.2,-4.4 4.4,0Z" fill="#f2c14e" ${S15}/>`;
  // the promenade's railing post and the pier's posts are drawn in code (fence kit); a bench by the sea
  // (2026-12-28 prop audit: slatted back and seat with wood grain, curled iron ends, a mug of cocoa on the seat
  // (house props.js mug); in winter snow along the top and a red knitted scarf over the back)
  const benchSvg = (prop, win) => { const WD = "#a9784e", IR = "#6b4a35";
    const end = (sd) => `M${sd * 9.6},0 V-12.6 q0,-2 ${sd * 2},-2 q${sd * 1.4},0 ${sd * 1.4},1.2 q0,.9 ${-sd * 1},.9 M${sd * 9.4},-12.8 L${sd * 9},-24.2`;
    const ends = end(-1) + " " + end(1);
    return `<rect x="-11" y="-24.4" width="22" height="2.6" rx=".9" fill="${WOOD}" ${S1}/><rect x="-11" y="-20.2" width="22" height="2.6" rx=".9" fill="${WOOD}" ${S1}/>` +
      `<rect x="-11.6" y="-13" width="23.2" height="2" rx=".8" fill="#ebc690" ${S1}/><rect x="-11.6" y="-10.6" width="23.2" height="2.4" rx=".9" fill="${WOOD}" ${S1}/>` +
      `<path d="M-8.4,-23.1 h5 M2,-23.1 h6 M-6.4,-18.9 h7 M4,-18.9 h4.4 M-9,-9.4 h6 M1.4,-9.4 h7" stroke="${WD}" stroke-width="0.8" stroke-linecap="round"/>` +
      `<path d="${ends}" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="${ends}" fill="none" stroke="${IR}" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/>` +
      (win ? `<path d="M-11.3,-24 Q-11.4,-25.8 -9,-25.6 Q-6,-26.3 -3,-25.7 Q0,-26.2 3,-25.6 Q6.4,-26.2 9,-25.6 Q11.4,-25.8 11.3,-24 Q8,-24.6 5,-24.2 Q1,-24.7 -2,-24.2 Q-6,-24.7 -11.3,-24Z" fill="${SNOW}" ${S1}/>` +
        `<path d="M-11.3,-12.8 Q-11.3,-14.2 -9,-14 Q-6,-14.6 -3.4,-13.8 Q-2.2,-13.4 -1.8,-12.8Z" fill="${SNOW}" ${S1}/>` : "") +
      prop("mug", 7.6, win ? 0 : 1, 5.4, -12.7, 4.6);
  };

  // a mailbox on its post (2026-12-28 prop audit: the town's blue with a darker side tone, the red flag raised, a house
  // number, a letter poking out of the front, a snow cap in winter)
  const mailSvg = (win) => `<path d="M-1.7,0 V-14.4 H1.7 V0Z" fill="${WOOD}" ${S15}/><path d="M0.5,-0.8 V-13.8 H1 V-0.8Z" fill="#a9784e"/>` +
    `<path d="M-10.4,-19.6 L-6,-20.6 L-5.4,-17.2 L-9.8,-16.2Z" fill="#fffaf3" ${S1}/><path d="M-10,-19.2 L-7.6,-17.7 L-6.2,-20.1" fill="none" stroke="#d2c6b2" stroke-width="0.8" stroke-linecap="round"/>` +
    `<path d="M-7,-14 V-20.4 Q-7,-25 -2.6,-25 H1.8 Q6.2,-25 6.2,-20.4 V-14Z" fill="#8fc8ec" ${S15}/><path d="M-6.3,-14.7 V-16.6 H5.5 V-14.7Z" fill="#6fa9d2"/>` +
    `<path d="M-5.3,-21 Q-5,-23.5 -2.4,-23.6 H0" fill="none" stroke="#c4e4f6" stroke-width="1.2" stroke-linecap="round"/>` +
    `<text x="-0.4" y="-17.4" font-size="4.4" font-weight="700" text-anchor="middle" fill="#fffaf3">12</text>` +
    (win ? `<path d="M-7.6,-20.4 Q-7.8,-25.8 -2.6,-25.9 H1.8 Q6.8,-25.9 6.8,-20.6 Q5.6,-21.8 4.6,-21 Q3.6,-23 2,-22.2 Q0.4,-23.4 -1.2,-22.4 Q-3,-23.4 -4.4,-22 Q-6,-22.6 -7.6,-20.4Z" fill="${SNOW}" ${S1}/>` : "") +
    `<rect x="4" y="-30.6" width="1.6" height="13.2" rx=".7" fill="#e8574a" ${S1}/><path d="M5.4,-30.6 h4.2 v3.6 h-4.2Z" fill="#e8574a" ${S1}/><circle cx="4.8" cy="-18.4" r=".7" fill="#9a6e50"/>`;
  // a market stall (2026-12-28 prop audit): plank posts, a counter with plank lines and nail heads, two crates of the
  // house's own fruit (props.js: strawberry, cherry, orange, pumpkin), a price card, an awning with a lighter top tone
  // and a darker scalloped trim (one flat colour each, no stripes)
  const stallSvg = (v, prop) => { const aw = [CORAL, TEAL, "#f2c14e"][v], awD = mixHex(aw, INK, 0.2), awL = mixHex(aw, "#fffaf3", 0.3), WD = "#a9784e";
    const kinds = [["strawberry", "cherry"], ["orange", "pumpkin"], ["cherry", "orange"]][v];
    const pile = (x, n) => { const sz = n === "pumpkin" ? 8.4 : n === "cherry" ? 7 : 7.4, vv = n === "orange" || n === "strawberry" ? 0 : 0;
      return prop(n, sz, vv, x - 3.6, -14.2, 4.6) + prop(n, sz, vv, x + 3.4, -14.4, 4.6) + prop(n, sz, vv, x - 0.2, -13.2, 4.6); };
    const crate = (x) => `<rect x="${x - 6.4}" y="-15.4" width="12.8" height="3.6" rx=".6" fill="${WOOD}" ${S15}/><path d="M${x - 5.2},-13.6 h10.4" stroke="${WD}" stroke-width="0.9"/>`;
    return `<rect x="-16.2" y="-28" width="2.4" height="28" rx=".6" fill="${WOOD}" ${S15}/><rect x="13.8" y="-28" width="2.4" height="28" rx=".6" fill="${WOOD}" ${S15}/>` +
      `<rect x="-14" y="-12" width="28" height="12" rx="1" fill="${WOOD}" ${S15}/><path d="M-12.6,-8 h25.2 M-12.6,-4 h25.2" stroke="${WD}" stroke-width="1"/>` +
      `<path d="M-14,-11 h3 v10 h-3Z M11,-11 h3 v10 h-3Z" fill="${WD}"/><circle cx="-12.5" cy="-10" r=".6" fill="${INK}"/><circle cx="12.5" cy="-10" r=".6" fill="${INK}"/><circle cx="-12.5" cy="-2" r=".6" fill="${INK}"/><circle cx="12.5" cy="-2" r=".6" fill="${INK}"/>` +
      pile(-7, kinds[0]) + pile(7, kinds[1]) + crate(-7) + crate(7) +
      `<path d="M-1.4,-6 V-9.4" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/><rect x="-4.6" y="-12.6" width="6.6" height="4.4" rx=".8" fill="#fffaf3" ${S1}/><path d="M-3.4,-11.2 h4 M-3.4,-9.6 h2.6" stroke="#e8574a" stroke-width="0.9" stroke-linecap="round"/>` +
      `<path d="M-18,-26 L-14,-36 H14 L18,-26Z" fill="${aw}" ${S15}/><path d="M-13.2,-34.6 H13.2 L13.8,-33 H-13.8Z" fill="${awL}"/>` +
      `<path d="M-18,-26 H18 V-24.6 ${[0, 1, 2, 3, 4, 5].map(() => "a3,3 0 0 1 -6,0").join(" ")} Z" fill="${awD}" ${S15}/>` +
      `<path d="M-18,-26 H18" ${S15}/>`; };
  // a picnic blanket (2026-12-28 prop audit): a cream border band with dots, tassels at the front, a folded-back corner,
  // a woven basket and a little tea (props.js teacup, cake slice, cookie; a mug of cocoa and a cupcake in winter)
  const blanketSvg = (v, prop, win) => { const c = [TEAL, CORAL, "#f2c14e"][v], cD = mixHex(c, INK, 0.22), WD = "#a9784e";
    const dots = Array.from({ length: 9 }, (_, i) => `<circle cx="${-16 + i * 4}" cy="-2.2" r=".75" fill="${c}"/>`).join("");
    const tassels = Array.from({ length: 10 }, (_, i) => `M${-19.4 + i * 4.3},-0.9 v0.9`).join(" ");
    return `<path d="M-21,-1.4 L-16,-7.4 H16 L21,-1.4Z" fill="#fffdf8" ${S15}/><path d="M-17.6,-3 L-14.4,-6.2 H14.4 L17.6,-3Z" fill="${c}"/>${dots}` +
      `<path d="${tassels}" stroke="${cD}" stroke-width="1.1" stroke-linecap="round"/>` +
      `<path d="M13.2,-1.4 H21 L17.8,-5.2Z" fill="${cD}" ${S1}/>` +
      `<path d="M4.4,-4.6 h10 l-1.1,-6.4 h-7.8Z" fill="${WOOD}" ${S15}/><path d="M5.3,-6.8 h8.2 M5,-8.9 h8.6" stroke="${WD}" stroke-width="0.9"/><path d="M7,-10.8 v1.8 M9.4,-10.8 v1.8 M11.8,-10.8 v1.8 M8.2,-8.8 v2 M10.6,-8.8 v2 M6.6,-6.6 v1.8 M9.4,-6.6 v1.8 M12.2,-6.6 v1.8" stroke="${WD}" stroke-width="0.8"/>` +
      `<path d="M6.4,-11 Q9.4,-12.6 12.4,-11 L12,-10.4 Q9.4,-11.4 6.8,-10.4Z" fill="${c}" ${S1}/><path d="M6.4,-11 A3,3.6 0 0 1 12.4,-11" fill="none" ${S15}/>` +
      (win ? prop("mug", 6.4, v, -11.4, -3.6, 4.6) + prop("cupcake", 6.4, v, -4, -4.2, 4.6) + prop("cookie", 4.8, v, 1.4, -2.8, 4.6)
        : prop("teacup", 7, v, -11.4, -3.6, 4.6) + prop("cake-slice", 6.6, v % 2, -4, -4.2, 4.6) + prop("cookie", 4.8, v, 1.4, -2.8, 4.6)); };
  // the courtyard well: a round stone wall, two posts, a little roof, a bucket on its rope
  const wellSvg = () => `<path d="M-11,-8 V0 A11,3 0 0 0 11,0 V-8" fill="${STONE}" ${S15}/><ellipse cx="0" cy="-8" rx="11" ry="3" fill="${TOWER}" ${S15}/><ellipse cx="0" cy="-8" rx="7.5" ry="1.8" fill="#4f6688"/>` +
    `<path d="M-6,-6 h3 M3,-3 h3 M-2,-2 h3" stroke="${BRICK}" stroke-width="1.4" stroke-linecap="round"/>` +
    `<path d="M-9,-9 V-26 M9,-9 V-26" ${S2}/><path d="M-13,-25 L0,-33 L13,-25Z" fill="${CORAL}" ${S15}/><path d="M0,-25 V-15" stroke="${INK}" stroke-width="1"/><path d="M-2,-15 h4 l-.6,4 h-2.8Z" fill="${WOOD}" ${S15}/>`;

  // ---------- the track's own trees (Jaime, 2026-12-27: the town's trees, with a bit more detail): leaf clumps with a
  // darker inner leaf shape and light tops, bark, branches, apples or blossom by season, bare snowy boughs in winter ----------
  const TRUNK = "#a9784e", BARK = "#8a5a3a", SNOW = "#fffaf3", SNOWS = "#d6e2ee";
  const TREEC = { spring: [["#7fd08a", "#62c07c", "#b5e8b0"], ["#ffc4d6", "#f2a0bc", "#ffe4ec"]], summer: [["#62c07c", "#4fa86a", "#93dca0"], ["#4fb873", "#3f9a5f", "#86d39a"]],
    autumn: [["#f2a14a", "#e0804a", "#ffd08a"], ["#e2b646", "#c99a30", "#f6dc8a"]], winter: [["#62c07c", "#4fa86a", "#93dca0"], ["#62c07c", "#4fa86a", "#93dca0"]] };
  // a crown of lobed leaf clumps (pointed leaf tips, never plain circles): every clump's outline first, then their fills
  const blob = (cs, col) => cs.map(([x, y, r]) => `<path d="${lobeD(x, y, r + 1, x * 0.37 + y * 0.11, Math.max(6, Math.round(r * 1.1)))}" fill="${INK}"/>`).join("") + cs.map(([x, y, r]) => `<path d="${lobeD(x, y, r, x * 0.37 + y * 0.11)}" fill="${col}"/>`).join("");
  // the bare winter trees (2026-12-28 prop audit): outlined limbs (all their outlines under all their bark, so joins
  // stay clean), thin inner twigs with no outline, cream snow pads along the tops of the gentler limbs, a snow mound
  const limbs = (list, col = TRUNK) => list.map(([d, w]) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 1.7}" stroke-linecap="round" stroke-linejoin="round"/>`).join("") +
    list.map(([d, w]) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  const twigs = (d, w = 1.1, col = BARK) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const pad = (x0, y0, x1, y1, t = 0.5, l = 4, lift = 1.3) => {   // a snow pad lying on top of the limb (x0,y0)-(x1,y1)
    if (x1 < x0) [x0, y0, x1, y1] = [x1, y1, x0, y0];
    const dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx) * 180 / Math.PI, x = lerp(x0, x1, t) + dy / n * lift, y = lerp(y0, y1, t) - dx / n * lift;
    return `<path transform="rotate(${a.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})" d="M${(x - l / 2).toFixed(2)},${(y + 0.7).toFixed(2)} Q${(x - l * 0.34).toFixed(2)},${(y - 1.9).toFixed(2)} ${x.toFixed(2)},${(y - 1.6).toFixed(2)} Q${(x + l * 0.34).toFixed(2)},${(y - 2).toFixed(2)} ${(x + l / 2).toFixed(2)},${(y + 0.7).toFixed(2)} Q${x.toFixed(2)},${(y + 0.2).toFixed(2)} ${(x - l / 2).toFixed(2)},${(y + 0.7).toFixed(2)}Z" fill="${SNOW}" ${S1}/>`;
  };
  const mound = (w = 8.6) => `<path d="M${-w},0 Q${-w + 0.6},-2.6 ${-w * 0.5},-2.8 Q${-w * 0.2},-4 ${w * 0.12},-3.3 Q${w * 0.5},-3.9 ${w * 0.76},-2.4 Q${w},-1.8 ${w + 0.2},0Z" fill="${SNOW}" ${S15}/>` +
    `<path d="M${-w + 1.8},-0.8 Q0,-1.9 ${w - 1.4},-0.8" fill="none" stroke="${SNOWS}" stroke-width="1.2" stroke-linecap="round"/>`;
  function bareTree(kind) {
    if (kind === "apple") {   // low and wide, a few red apples still hanging on
      const tr = "M-3.2,0 C-2.4,-3 -2.2,-8 -1.8,-11.6 L1.8,-11.6 C2.2,-8 2.4,-3 3.2,0Z";
      const apple = (x, y) => `<path d="M${x},${y - 1.9} V${y - 3.2}" stroke="${BARK}" stroke-width="0.9" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="2" fill="#e8574a" ${S1}/><path d="M${x + 1.4},${y - 0.4} A1.5,1.5 0 0 1 ${x - 0.2},${y + 1.5}" fill="none" stroke="#c9443a" stroke-width="0.9" stroke-linecap="round"/>`;
      return `<path d="${tr}" fill="${TRUNK}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
        limbs([["M-0.6,-10.6 L-5,-14.6 L-9.4,-16.6 L-11,-19.6", 2.2], ["M0.6,-10.6 L4.6,-14 L9.2,-15.2 L10.8,-18.4", 2.2], ["M-0.4,-11 L-2.6,-18 L-5.6,-22.4", 1.8], ["M0.4,-11 L2.6,-17.6 L6,-21.6", 1.8], ["M0,-11 V-19.4", 1.5]]) +
        `<path d="${tr}" fill="${TRUNK}"/><path d="M-0.9,-3 v-3.4 M0.9,-7.4 v-2.4" stroke="${BARK}" stroke-width="1" stroke-linecap="round"/>` +
        twigs("M-11,-19.6 L-11.2,-22 M-11,-19.6 L-12.4,-20.2 M10.8,-18.4 L11,-21 M10.8,-18.4 L12.2,-19 M-7.2,-15.6 L-7.8,-18.6 M9.2,-15.2 L10,-18 M6.8,-14.6 L7.4,-17.6 M-5.6,-22.4 L-7.4,-24.4 M-5.6,-22.4 L-4.8,-25.4 M6,-21.6 L7.8,-23.6 M6,-21.6 L5.4,-24.6 M0,-19.4 L-1.2,-22.4 M0,-19.4 L1.4,-21.8 M-2.6,-18 L-0.9,-20.4") +
        pad(-5, -14.6, -9.4, -16.6, 0.5, 4.4, 1.9) + pad(4.6, -14, 9.2, -15.2, 0.5, 4.4, 1.9) + pad(-0.6, -10.6, -5, -14.6, 0.55, 3.2, 1.9) + pad(0.6, -10.6, 4.6, -14, 0.55, 3.2, 1.9) +
        apple(-7.2, -12.6) + apple(7.4, -11.8) + apple(3.6, -16.6) + mound(8.4);
    }
    if (kind === "birch") {   // slender and white with dark eye marks, thin dark twigs
      const tr = "M-1.9,0 C-1.6,-10 -1.4,-24 -1.1,-34 L1.1,-34 C1.4,-24 1.6,-10 1.9,0Z", BIRCH = "#f2ece2", BB = "#6e5c50";
      const eye = (x, y, w) => `<path d="M${x - w},${y} Q${x},${y - 0.9} ${x + w},${y} Q${x},${y + 0.9} ${x - w},${y}Z" fill="#4f4440"/>`;
      return `<path d="${tr}" fill="${BIRCH}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
        limbs([["M-0.6,-20 L-4.6,-27 L-6,-31.6", 1.3], ["M0.6,-24 L4.4,-30 L5.2,-34.6", 1.3], ["M-0.4,-29 L-2.8,-35.4", 1.1], ["M0.3,-31 L2.4,-37", 1.1], ["M0,-33.6 V-40", 1.1]], BB) +
        `<path d="${tr}" fill="${BIRCH}"/>` + eye(-0.5, -4, 1.1) + eye(0.6, -9.4, 0.9) + eye(-0.4, -14.6, 1) + eye(0.5, -19.8, 0.8) + eye(-0.3, -25, 0.7) + eye(0.3, -29.6, 0.6) +
        twigs("M-4.6,-27 L-7.4,-28.6 M-6,-31.6 L-7.8,-33.6 M-6,-31.6 L-5.6,-35 M4.4,-30 L7.2,-31 M5.2,-34.6 L6.8,-36.6 M5.2,-34.6 L4.4,-37.6 M-2.8,-35.4 L-4.2,-38 M2.4,-37 L3.6,-39.6 M0,-40 L-1,-42.4 M0,-40 L1,-42.2 M-2.4,-23.4 L-3.6,-22.4", 0.9, BB) +
        pad(-4.6, -27, -7.4, -28.6, 0.5, 2.8, 1.4) + pad(4.4, -30, 7.2, -31, 0.5, 2.8, 1.4) + mound(6);
    }
    // the oaks: broad and gnarled, a thick flared trunk with a knot, crooked limbs fanning out (two different trees)
    const alt = kind === "oak1";
    const tr = alt ? "M-3.8,0 C-2.4,-1 -2,-4 -1.4,-7 C-0.8,-10 0,-12 0.4,-15.2 L4.6,-15.2 C4,-12 3.6,-9 3.4,-6 C3.2,-3 3.8,-1 5.2,0Z"
      : "M-4.4,0 C-3,-1 -2.6,-3 -2.8,-6 C-3.2,-9 -2.2,-12 -2.4,-14.6 L2.6,-14.8 C2.2,-12 3.4,-9 2.9,-6 C2.7,-3 3.2,-1 4.6,0Z";
    const L = alt ? [["M1,-13 L-3.6,-15.6 L-8,-16.6 L-11.4,-20", 2.4], ["M3.8,-14.6 L7,-19 L10.6,-21.4 L12,-25", 2.2], ["M2.4,-14.8 L2.6,-22 L0.8,-27.6 L1.8,-33.4", 2],
      ["M-8,-16.6 L-8.6,-22.4 L-7,-26", 1.3], ["M-3.6,-15.6 L-4.4,-22 L-3.2,-27", 1.3], ["M2.6,-22 L6.4,-26.6 L7.2,-30", 1.3], ["M0.8,-27.6 L-2.6,-30.6", 1.1], ["M7,-19 L6.8,-24", 1.1]]
      : [["M-1,-13 L-5,-17 L-9,-20 L-11.6,-24", 2.4], ["M1.2,-13.4 L5.4,-17.6 L9.4,-20.4 L11.4,-24.6", 2.4], ["M-0.4,-14 L-2.4,-21 L-4.4,-27 L-4,-31", 2], ["M0.4,-14 L2.4,-22 L4.6,-27.6 L5.4,-31.6", 2],
        ["M-9,-20 L-8,-26 L-9.4,-29", 1.4], ["M9.4,-20.4 L8.4,-26 L9.6,-29.6", 1.4], ["M-2.4,-21 L0,-25 L-0.4,-30", 1.3], ["M-5,-17 L-7,-23", 1.2]];
    const tw = alt ? "M-11.4,-20 L-12.2,-23 M-11.4,-20 L-12.6,-19.2 M-7,-26 L-8.2,-28.6 M-7,-26 L-5.6,-28.4 M-3.2,-27 L-4.2,-29.8 M-3.2,-27 L-1.8,-29.4 M12,-25 L11.4,-28 M12,-25 L12.8,-27.4 M7.2,-30 L6.2,-32.6 M7.2,-30 L8.6,-32 M1.8,-33.4 L0.8,-35.8 M1.8,-33.4 L3,-35.4 M-2.6,-30.6 L-4,-32.6 M6.8,-24 L8.2,-26 M10.6,-21.4 L12.2,-21.6"
      : "M-11.6,-24 L-12.4,-27 M-11.6,-24 L-12.8,-23 M11.4,-24.6 L12.2,-27.4 M11.4,-24.6 L12.6,-23.8 M-9.4,-29 L-10.6,-31.4 M-9.4,-29 L-8.4,-31.8 M9.6,-29.6 L10.8,-32 M9.6,-29.6 L8.6,-32.2 M-4,-31 L-5.2,-33.6 M-4,-31 L-2.8,-33.6 M5.4,-31.6 L4.4,-34.2 M5.4,-31.6 L6.8,-33.8 M-0.4,-30 L-1.4,-32.6 M-0.4,-30 L0.8,-32.4 M-7,-23 L-8.6,-24.6 M4.6,-27.6 L6.6,-28.6";
    const pads = alt ? pad(-3.6, -15.6, -8, -16.6, 0.5, 4.2, 2.1) + pad(-8, -16.6, -11.4, -20, 0.5, 3.4, 2.1) + pad(7, -19, 10.6, -21.4, 0.5, 3.4, 2) + pad(2.6, -22, 6.4, -26.6, 0.45, 2.8, 1.6)
      : pad(-5, -17, -9, -20, 0.5, 4.2, 2.1) + pad(5.4, -17.6, 9.4, -20.4, 0.5, 4.2, 2.1) ;
    const kx = alt ? 2 : 0.2;
    return `<path d="${tr}" fill="${TRUNK}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` + limbs(L) + `<path d="${tr}" fill="${TRUNK}"/>` +
      `<ellipse cx="${kx}" cy="-8" rx="0.9" ry="1.4" fill="${BARK}"/><path d="M${kx - 1.6},-3.2 v-3 M${kx + 1.2},-11.6 v-2.6 M${kx + 1.4},-3.6 q.6,-1.4 .2,-2.6" fill="none" stroke="${BARK}" stroke-width="1" stroke-linecap="round"/>` +
      twigs(tw, 0.95) + pads + mound(alt ? 9 : 9.4);
  }
  const trunkD = (h, w) => `<path d="M${-w * 1.5},0 C${-w},-4 ${-w},${-h * 0.6} ${-w * 0.8},${-h} H${w * 0.8} C${w},${-h * 0.6} ${w},-4 ${w * 1.5},0Z" fill="${TRUNK}" ${S15}/><path d="M${w * 0.2},-3 v-5 M${-w * 0.35},${-h * 0.5} v-4" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/><circle cx="${-w * 0.2}" cy="${-h * 0.3}" r="0.8" fill="${INK}"/>`;
  const boughs = (h, snow) => `<path d="M0,${-h} L-7,${-h - 9} M-4,${-h - 5} L-9,${-h - 6} M0,${-h} L6,${-h - 11} M3.5,${-h - 6} L9,${-h - 8} M0,${-h} V${-h - 13}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>` +
    `<path d="M0,${-h} L-7,${-h - 9} M-4,${-h - 5} L-9,${-h - 6} M0,${-h} L6,${-h - 11} M3.5,${-h - 6} L9,${-h - 8} M0,${-h} V${-h - 13}" stroke="${TRUNK}" stroke-width="1.8" stroke-linecap="round"/>` +
    (snow ? `<path d="M-7.5,${-h - 9.6} l3,3 M5.5,${-h - 11.6} l3,2.6 M-1.2,${-h - 13.4} h2.4 M-9.6,${-h - 6.4} l2.4,.4" stroke="${SNOW}" stroke-width="1.6" stroke-linecap="round"/>` : "");
  function leafy(cs, c, inner, lights, ticks) {   // a crown: one outline round the clumps, the darker inner leaf shape, light tops, leaf ticks
    return blob(cs, c[0]) + inner.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c[1]}"/>`).join("") +
      lights.map(([x, y, rx, ry, a]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})" fill="${c[2]}"/>`).join("") +
      `<path d="${ticks.map(([x, y]) => `M${x},${y} q1.6,-1.4 3,0`).join(" ")}" fill="none" stroke="${c[1]}" stroke-width="1.1" stroke-linecap="round"/>`;
  }
  function treeOf(kind, S) {
    const win = S === "winter", c = TREEC[S][0], c2 = TREEC[S][1];
    if (kind === "oak0" || kind === "oak1") {
      const alt = kind === "oak1", cc = alt && S !== "summer" ? c2 : c;
      if (win) return bareTree(kind);
      const cs = alt ? [[0, -33, 12], [-10, -26, 9], [10, -27, 9.5], [-4, -42, 8], [7, -41, 7.5], [1, -22, 9]] : [[0, -30, 11], [-10, -24, 9], [10, -24, 9], [-5, -36, 8.5], [6, -37, 8], [0, -21, 9]];
      return trunkD(20, 2.6) + `<path d="M0,-16 l-5,-6 M0,-18 l5,-5" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` +
        leafy(cs, cc, [[3, -22, 10, 5], [-8, -21, 5, 3.4], [9, -24, 4, 3]], [[-6, -38, 4, 2.2, -20], [4, -40, 3.4, 1.8, -20], [-12, -27, 3, 1.6, -30], [8, -30, 3, 1.6, -20]], [[-3, -28], [5, -33], [-8, -31], [10, -20], [-1, -36]]);
    }
    if (kind === "apple") {
      if (win) return bareTree("apple");
      const cs = [[0, -27, 12], [-9, -22, 9], [9, -22, 9], [-4, -33, 9], [6, -33, 8.5]];
      const fruit = S === "spring" ? [[-6, -29], [4, -34], [9, -25], [-1, -23], [-10, -23], [2, -29]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos(a * Math.PI / 180) * 1.4).toFixed(2)}" cy="${(Math.sin(a * Math.PI / 180) * 1.4).toFixed(2)}" r="1.2" fill="#fffdf8"/>`).join("")}<circle r="0.8" fill="#f2c14e"/></g>`).join("")
        : [[-6, -27], [5, -32], [9, -23], [-2, -21], [-9, -20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="${S === "autumn" ? "#e8574a" : "#e8574a"}" ${S15}/><path d="M${x + 0.6},${y - 2.2} q.8,-1 1.8,-.6" fill="none" stroke="${INK}" stroke-width=".9"/>`).join("");
      const ac = S === "autumn" ? ["#c9cf6a", "#a8b350", "#e4e49a"] : c;
      return trunkD(17, 2.4) + leafy(cs, ac, [[2, -20, 9, 4.6], [-8, -19, 4.4, 3]], [[-5, -36, 3.6, 2, -20], [5, -37, 3.2, 1.7, -20], [-12, -24, 2.6, 1.4, -30]], [[-1, -30], [7, -27], [-7, -32]]) + fruit;
    }
    if (kind === "birch") {
      const bt = `<path d="M-2.2,0 C-1.8,-8 -1.8,-18 -1.5,-26 H1.5 C1.8,-18 1.8,-8 2.2,0Z" fill="#fffdf8" ${S15}/><path d="M-1.6,-5 h1.6 M0.2,-11 h1.4 M-1.5,-17 h1.4 M0,-22 h1.2" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`;
      if (win) return bareTree("birch");
      const bc = S === "autumn" ? ["#f2d34a", "#e2b646", "#fff0a0"] : S === "spring" ? ["#a6dc8f", "#7fd08a", "#d0f0c0"] : ["#86cf7c", "#62c07c", "#b8e8a8"];
      return bt + leafy([[0, -35, 9], [-6, -30, 7], [6, -30, 7], [0, -43, 7], [-3, -26, 6], [4, -25, 6]], bc, [[2, -27, 6, 3.4]], [[-3, -42, 3, 1.6, -20], [-7, -32, 2.4, 1.3, -30], [4, -36, 2.4, 1.3, -20]], [[-2, -33], [3, -40]]);
    }
    if (kind === "pine" || kind === "pine1") {
      const tall = kind === "pine1", h = tall ? 52 : 46, pc = ["#4fa86a", "#3f8f58", "#7cc98e"];
      const tier = (y, w, th) => {
        const sc = Array.from({ length: 4 }, (_, k) => `a${w / 4},${w / 8} 0 0 0 ${-w / 2},0`).join(" ");
        return `<path d="M0,${y - th} L${w},${y} ${sc} Z" fill="${pc[0]}" ${S15}/><path d="M${w * 0.55},${y - 1.4} L${w * 0.15},${y - th * 0.55} L${w * 0.2},${y - 1.4}Z" fill="${pc[1]}"/>` +
          `<path d="M${-w * 0.25},${y - th * 0.55} L${-w * 0.05},${y - th * 0.85}" stroke="${pc[2]}" stroke-width="1.6" stroke-linecap="round"/>` +
          (win ? `<path d="M0,${y - th} L${w * 0.38},${y - th * 0.55} q${-w * 0.2},${th * 0.12} ${-w * 0.38},${th * 0.02} q${-w * 0.2},${th * 0.1} ${-w * 0.38},${-th * 0.02}Z" fill="${SNOW}" ${S15}/>` : "");
      };
      return `<rect x="-2.2" y="-8" width="4.4" height="8" fill="${TRUNK}" ${S15}/>` + tier(-7, 15, 18) + tier(-19, 12, 17) + tier(-31, 9, 16) + (tall ? tier(-42, 6, 11) : "");
    }
    if (kind === "poplar") {
      if (win) {   // a bare poplar (2026-12-28 prop audit): a tall narrow brush of upswept twigs, leaning a little, snow on a few sprigs
        const fl = (x, y, l) => `<path d="M${x - l / 2},${y + 0.5} Q${x},${y - 1.5} ${x + l / 2},${y + 0.5} Q${x},${y} ${x - l / 2},${y + 0.5}Z" fill="${SNOW}" ${S1}/>`;
        const wv = (y) => { const t = Math.min(1, Math.max(0, (y + 8) / -52)); return 0.6 + 6 * Math.pow(Math.sin(Math.PI * (0.07 + t * 0.93)), 0.7); };
        let L = [], R = [];   // the brush's ragged edge: little upswept twig tips all the way up both sides
        for (let y = -8.4, k = 0; y > -57.5; y -= 2.4, k++) { const w = wv(y), w2 = wv(y - 1.2); const jl = 0.5 + ((k * 7) % 5) * 0.4, jr = 0.5 + ((k * 3 + 2) % 5) * 0.4, il = ((k * 5) % 3) * 0.5, ir = ((k * 2 + 1) % 3) * 0.5;
          L.push(`${(-w + 0.4 + il).toFixed(2)},${y.toFixed(2)} ${(-w2 - jl).toFixed(2)},${(y - 2 - jl * 0.5).toFixed(2)}`); R.push(`${(w2 + jr).toFixed(2)},${(y - 1.8 - jr * 0.5).toFixed(2)} ${(w - 0.4 - ir).toFixed(2)},${y.toFixed(2)}`); }
        const brush = `M0,-7 L${L.join(" L")} L0.3,-60.4 L${R.reverse().join(" L")} Z`;
        let D = []; for (let y = -10; y > -53; y -= 3) D.push(`${(wv(y) * 0.78).toFixed(2)},${y}`);
        const shade = `M1.6,-9.4 L${D.join(" L")} L1.6,-53 Z`;
        const strands = "M0,-8.6 L-1.2,-20 L-3.2,-34 L-3.4,-46 M-1.2,-20 L-0.6,-38 L-1.2,-52 M0,-8.6 L1,-22 L3,-36 L3,-47 M1,-22 L0.8,-40 L0.6,-55 M-3.2,-34 L-4.6,-40 M3,-36 L4.6,-42 M-1.6,-14 L-3.8,-22 M1.4,-15 L3.8,-24 M-0.8,-44 L-2.4,-50 M0.8,-46 L2.2,-52";
        return `<g transform="skewX(-5)"><path d="M-2,0 L-1.5,-9 H1.5 L2,0Z" fill="${TRUNK}" ${S15}/>` +
          `<path d="${brush}" fill="#bfa58e" ${S15}/><path d="${shade}" fill="#a68a74"/>` + twigs(strands, 0.9) +
          fl(-6.4, -24, 2.8) + fl(6.6, -31.4, 2.6) + fl(-5.6, -41.6, 2.4) + fl(3.8, -50, 2.2) + `</g>` + mound(5.8);
      }
      const pc = S === "autumn" ? ["#f2c14e", "#e2a030", "#fff0a0"] : c;
      if (!pc) return `<path d="M-1.6,0 V-40 M1.6,0 V-40" stroke="${INK}" stroke-width="3"/>` + `<rect x="-1.6" y="-40" width="3.2" height="40" fill="${TRUNK}"/>` + `<path d="M0,-12 l-4,-8 M0,-20 l4,-9 M0,-28 l-3,-8 M0,-34 l2,-8" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M0,-12 l-4,-8 M0,-20 l4,-9 M0,-28 l-3,-8 M0,-34 l2,-8" stroke="${TRUNK}" stroke-width="1" stroke-linecap="round"/><path d="M-4.4,-20.6 l1.6,1 M4.4,-29.6 l-1.6,1" stroke="${SNOW}" stroke-width="1.4" stroke-linecap="round"/>`;
      return `<rect x="-1.6" y="-9" width="3.2" height="9" fill="${TRUNK}" ${S15}/><path d="M0,-52 C8,-44 9,-20 5,-10 Q0,-6 -5,-10 C-9,-20 -8,-44 0,-52Z" fill="${pc[0]}" ${S15}/>` +
        `<path d="M2,-44 C6,-34 6,-20 3,-12 Q1,-11 0,-13 C2,-22 2,-34 2,-44Z" fill="${pc[1]}"/><path d="M-3,-40 C-4.6,-34 -4.6,-28 -3.8,-24" fill="none" stroke="${pc[2]}" stroke-width="1.8" stroke-linecap="round"/>`;
    }
    if (kind === "shrub") {   // (2026-12-28 prop audit) a round bush of small pointed-leaf clusters in two greens, berries;
      // in winter a deep evergreen with a scalloped cream snow cap and red holly berries
      const sc = win ? ["#4fa86a", "#3f8f58", "#7cc98e"] : c;
      const cs = [[0, -11, 7.4], [-8.4, -7.6, 6.4], [8.4, -7.6, 6.4], [-4.6, -14, 5.4], [5, -14, 5.2], [-12.2, -4.2, 4.2], [12.2, -4.2, 4.2], [0, -4.6, 6.4], [-6, -3.4, 4.4], [6, -3.4, 4.4]];
      const inner = [[4.4, -5.4, 3.8], [-5.6, -6, 3.2], [9.6, -6.6, 2.6], [-10.6, -3.4, 2.4], [1, -9.2, 2.6]].map(([x, y, r]) => `<path d="${lobeD(x, y, r, 0.6)}" fill="${sc[1]}"/>`).join("");
      const leaf = (x, y, a, l) => `<path transform="rotate(${a} ${x} ${y})" d="M${x - l / 2},${y} Q${x},${y - 1.3} ${x + l / 2},${y} Q${x},${y + 1.3} ${x - l / 2},${y}Z" fill="${sc[2]}"/>`;
      const lights = leaf(-5.6, -15.6, -25, 3.4) + leaf(-1.2, -14.6, -10, 3) + leaf(-10.6, -9.6, -35, 3) + leaf(4, -16.4, -15, 2.8) + leaf(-13.4, -5.6, -45, 2.4);
      const berries = (pts, col) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.25" fill="${col}" ${S1}/>`).join("");
      const ber = win || S === "summer" ? berries([[-6.4, -6.6], [-5, -5.4], [-7.4, -5.2], [6, -8.6], [7.4, -7.6], [5.4, -7.2], [0.8, -4.2], [2, -3.2]], "#e8574a") : S === "spring" ? berries([[-6.4, -6.6], [6, -8.6], [0.8, -4.2], [-10, -9.4]], "#ffd3de") : "";
      const cap = win ? `<path d="M-15.6,-6.2 Q-15.8,-10.6 -11.4,-10.8 Q-10,-15.6 -5.4,-16 Q-3,-20.4 1,-19.4 Q5.4,-20.4 7.6,-16 Q11.6,-15.2 12.6,-11 Q16.2,-10.2 15.8,-6.2 Q14,-8.2 12,-7.6 Q10.4,-9.8 8.2,-9.4 Q6.4,-11.8 4,-11 Q1.6,-13 -1,-11.6 Q-3.4,-12.8 -5.6,-10.8 Q-8,-11.4 -9.4,-9 Q-11.8,-9.4 -12.8,-7.4 Q-14.4,-7.8 -15.6,-6.2Z" fill="${SNOW}" ${S15}/>` +
        `<path d="M-13,-8.6 Q-11.6,-10.4 -9.6,-10.4 M-5.4,-12.2 Q-3.2,-14 -1,-13 M4,-12.6 Q6.6,-13.2 8.2,-11 M11.6,-9.2 Q13.4,-9.4 14.4,-8" fill="none" stroke="${SNOWS}" stroke-width="1.1" stroke-linecap="round"/>` : "";
      return blob(cs, sc[0]) + inner + lights + ber + cap;
    }
    return "";
  }

  // ---------- the street houses: ordinary neighbours, so the special buildings stand out ----------
  const HW = ["#fffdf8", "#f6e3b4", "#bfe7e4", "#f08a7a", "#e7d2a8", "#ffd3de", "#d9efae", "#ebc690", "#efe6d8", "#c9a27a"];
  const HR = ["#e8574a", "#7cc9c0", "#9a6e50", "#4fa86a", "#cc6648", "#e8904a", "#a9784e"];
  const HD = ["#e8574a", "#7cc9c0", "#9a6e50", "#f2c14e", "#4fa86a", "#cc6648"];
  const HA = ["#e8574a", "#7cc9c0", "#f2c14e", "#ffd3de", "#4fa86a"];
  function plainHouse(sh, cw) {
    const wall = HW[(sh * 3 + cw * 4) % HW.length], wall2 = HW[(sh * 3 + cw * 4 + 5) % HW.length], roof = HR[(sh * 2 + cw * 3) % HR.length],
      door = HD[(sh + cw * 2 + 1) % HD.length], door2 = HD[(sh + cw * 2 + 3) % HD.length], awn = HA[(sh + cw * 2) % HA.length], GL = "#a8dcf0";
    const R = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${S15}/>`;
    const Pth = (d, f) => `<path d="${d}" fill="${f}" ${S15}/>`;
    const win = (x, y, w, h, o = {}) => (o.shut ? R(x - 4, y, 3.4, h, roof, 0.8) + R(x + w + 0.6, y, 3.4, h, roof, 0.8) : "") + R(x, y, w, h, GL, 1) +
      `<path d="M${x + w / 2},${y} V${y + h} M${x},${y + h / 2} H${x + w}" stroke="${INK}" stroke-width="1.1"/>` +
      (o.box ? R(x - 1.5, y + h, w + 3, 3.6, "#9a6e50", 0.8) + [0.2, 0.5, 0.8].map((t, n) => `<circle cx="${x + w * t}" cy="${y + h - 0.4}" r="1.8" fill="${n % 2 ? "#ffd3de" : "#e8574a"}" ${S15}/>`).join("") : "");
    const dr = (x, w, h, c) => `<path d="M${x},0 V${-h + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${-h + w / 2} V0Z" fill="${c}" ${S15}/><circle cx="${x + w * 0.75}" cy="${-h * 0.42}" r="0.9" fill="${INK}"/>`;
    const chim = (x, y) => R(x, y, 6, 12, "#c99560", 0.6) + R(x - 1, y - 2, 8, 3, "#a9784e", 0.6);
    const scal = (x0, x1, y, n) => { let d = `M${x0},${y - 7} H${x1} V${y}`; const st = (x1 - x0) / n; for (let k = 0; k < n; k++) { const a = x1 - k * st; d += ` Q${a - st / 2},${y + 4} ${a - st},${y}`; } return Pth(d + "Z", awn); };
    switch (sh) {
      case 0: return chim(9, -82) + Pth("M-23,-60 L0,-86 L23,-60Z", roof) + R(-20, -62, 40, 62, wall) + win(-13, -54, 10, 12) + win(3, -54, 10, 12) + win(4, -32, 11, 12, { box: 1 }) + dr(-14, 12, 24, door);
      case 1: return chim(20, -70) + Pth("M-45,-34 L-30,-62 L30,-62 L45,-34Z", roof) + R(-38, -36, 76, 36, wall) + win(-30, -29, 14, 13, { box: 1 }) + win(16, -29, 14, 13, { box: 1 }) + dr(-6, 12, 25, door);
      case 2: return R(-30, -52, 60, 52, wall) + R(-32, -57, 64, 6, roof, 1) + win(-22, -46, 12, 11, { box: 1 }) + win(10, -46, 12, 11, { box: 1 }) + scal(-32, 32, -26, 8) +
        R(-25, -21, 30, 17, GL, 1) + `<path d="M-15,-21 V-4 M-5,-21 V-4" stroke="${INK}" stroke-width="1.1"/>` + dr(12, 12, 24, door);
      case 3: return chim(-20, -84) + Pth("M-33,-62 L0,-88 L33,-62Z", roof) + R(-29, -64, 58, 64, wall) + win(-7, -58, 14, 17, { shut: 1 }) +
        R(-17, -41, 34, 3, "#9a6e50", 0.6) + `<path d="M-17,-48 H17 M-13,-48 V-41 M-6,-48 V-41 M1,-48 V-41 M8,-48 V-41 M15,-48 V-41" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>` +
        win(-22, -28, 11, 12, { shut: 1 }) + win(11, -28, 11, 12, { shut: 1 }) + dr(-6, 12, 22, door);
      case 4: return chim(-16, -54) + Pth("M-33,-26 L-20,-46 L20,-46 L33,-26Z", roof) + R(-27, -28, 54, 28, wall) + Pth("M-11,-24 L0,-31 L11,-24Z", roof) +
        win(-23, -21, 11, 11, { box: 1 }) + win(12, -21, 11, 11, { box: 1 }) + dr(-6, 12, 21, door);
      case 5: return Pth("M-31,-44 L0,-70 L31,-44Z", roof) + R(-28, -46, 56, 46, wall) + `<circle cx="0" cy="-55" r="5" fill="${GL}" ${S15}/>` +
        R(-19, -42, 38, 9, "#c99560", 1.5) + `<path d="M-13,-37.5 H-6 M-3,-37.5 H5 M8,-37.5 H13" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>` +
        R(-23, -28, 22, 20, GL, 1) + `<path d="M-12,-28 V-8 M-23,-18 H-1" stroke="${INK}" stroke-width="1.1"/>` + R(-24, -8, 24, 3, awn, 0.8) + dr(6, 13, 26, door);
      default: return chim(-30, -80) + chim(26, -80) + Pth("M-45,-52 L-21,-76 L3,-52Z", roof) + Pth("M-3,-52 L21,-76 L45,-52Z", roof) +
        R(-42, -54, 42, 54, wall) + R(0, -54, 42, 54, wall2) + win(-27, -46, 12, 12, { shut: 1 }) + win(15, -46, 12, 12, { box: 1 }) +
        win(-34, -26, 11, 11) + win(25, -26, 11, 11) + dr(-17, 12, 23, door) + dr(5, 12, 23, door2);
    }
  }
  function myTown() {
    let o = {};
    try { o = JSON.parse(localStorage.getItem("cozy.town") || "{}"); if (!o || typeof o !== "object") o = {}; } catch (e) { o = {}; }
    try {   // a test switch, like ?season= (?town=cottage:mushroom-house,clock:fountain): looks for this visit only
      const q = new URLSearchParams(location.search).get("town");
      if (q) { o = Object.assign({}, o); q.split(",").forEach((kv) => { const [k, val] = kv.split(":"); if (k && val) o[k] = val; }); }
    } catch (e) { /* none */ }
    return o;
  }
  // a landmark look much shorter than the town's own one is drawn a little bigger, so it still looms at its set piece,
  // never so wide that it comes nearer the road than its spot allows (x: where the track puts it, in road half-widths)
  const LOOM = { twobs: [-7.4, "observatory"], twmill: [6.8, "windmill"], twbook: [-5.0, "booknook"], twbakery: [5.2, "bakery"], twclock: [3.6, "clock"], twcottage: [5.8, "cottage"],
    twfair: [7.0, "fair"], twstation: [5.6, "station"], twmuseum: [5.8, "museum"], twspeed: [5.3, "speedway"], twlight: [-3.8, "harbour"] };
  const BOOST = {};
  function loom(T) {
    for (const k in BOOST) delete BOOST[k];
    for (const k in LOOM) {
      const it = TW.items[k], d = TW.homeH && TW.homeH[k]; if (!it || !d) continue;
      const want = Math.min(1.45, d);   // (d: how much shorter than the town's own look this one is)
      const room = (Math.abs(LOOM[k][0]) * 1300 - 1600) / (it.box[2] / 2 * K);   // stays 1600 world (a kerb and a bit) off the road's middle edge
      const b = Math.min(want, room); if (b > 1.04) BOOST[k] = b;
    }
  }
  // every piece this track uses: key -> what goes in the probe. b/v: the town's building marks (data-b, data-v) so its
  // season code dresses it as a building (snow caps, lit windows, Christmas lights). cut: where the ground is.
  function pieces(T) {
    // YOUR TOWN, YOUR TRACK (Jaime, 2026-12-27): each landmark is the look this player picked for it in the town
    // (cozy.town, as arcade/js/town.js loadPick reads it); only those picks are baked. The castle stays the castle:
    // the road goes through its gate, moat and courtyard.
    const MY = myTown();
    const v = (p) => (p !== "castle" && typeof MY[p] === "string" ? T.version(p, MY[p]) : T.version(p)), tr = TW.win.HOUSE_TREES, hk = TW.win.TOWN_SEASON && TW.win.TOWN_SEASON.hooks, P = TW.win.HOUSE_PROPS;
    const treeSvg = (kind, look) => (hk && hk.tree ? hk.tree(kind, 0, 0, 1, look, { simple: true }) : "") || (tr ? tr.svg(kind, 0, 0, 1, look, { simple: true }) : "");
    const prop = (name, size, variant, x = 0, y = 0, line) => (P && P.info && P.info(name) ? P.svg(name, { x, y, size, variant, line }) : "");
    const L = {
      twgate: { svg: gateSvg(), b: "castle", v: "castle" },
      twback: { svg: backGateSvg(), b: "castle", v: "castle" },
      twrail: { svg: railBridgeSvg(), b: "station", v: "bridge" },
      twobs: { svg: onHill(v("observatory").draw({}), 96), b: "observatory", v: v("observatory").id, full: true },
      twmill: { svg: onHill(v("windmill").draw({}), 104), b: "windmill", v: v("windmill").id, sails: true, full: true },
      twbook: { svg: v("booknook").draw({}), b: "booknook", v: v("booknook").id },
      twbakery: { svg: v("bakery").draw({}), b: "bakery", v: v("bakery").id },
      twclock: { svg: v("clock").draw({}), b: "clock", v: v("clock").id, face: true },
      twcottage: { svg: v("cottage").draw({}), b: "cottage", v: v("cottage").id },
      twfair: { svg: v("fair").draw({}), b: "fair", v: v("fair").id },
      // the station with its name board on the roof (the town's station has none; its sign by the door says Town)
      twstation: v("station").id !== "station" ? { svg: v("station").draw({}), b: "station", v: v("station").id } : { svg: v("station").draw({}).replace(/<path d="M-3\.500,-22 h7"[^>]*\/>/, `<text x="0" y="-20.4" font-size="4.3" font-weight="700" text-anchor="middle" fill="${INK}">Town</text>`) +
        `<rect x="-19" y="-45.5" width="38" height="10" rx="2.5" fill="#fffdf8" ${S15}/><text x="0" y="-38.2" font-size="7.2" font-weight="700" text-anchor="middle" fill="${INK}">Station</text>`, b: "station", v: v("station").id },
      twmuseum: { svg: v("museum").draw({}), b: "museum", v: v("museum").id },
      twspeed: { svg: v("speedway").draw({ move: false }), b: "speedway", v: v("speedway").id, full: true },
      twlight: { svg: v("harbour").draw({}), b: "harbour", v: v("harbour").id, full: true },
      twlamp: { svg: lampSvg(TW.state.season === "winter"), b: "lamp", v: "lamp" },
      twxsig: { svg: xsigSvg() },
      twbench: { svg: benchSvg(prop, TW.state.season === "winter") },
      // the town's own trees (house/js/trees.js, the map's plain style), each season's look from the town's season code
      twoak0: { svg: treeOf("oak0", TW.state.season) }, twoak1: { svg: treeOf("oak1", TW.state.season) }, twapple: { svg: treeOf("apple", TW.state.season) },
      twbirch: { svg: treeOf("birch", TW.state.season) }, twpine: { svg: treeOf("pine", TW.state.season) }, twpine1: { svg: treeOf("pine1", TW.state.season) },
      twpoplar: { svg: treeOf("poplar", TW.state.season) }, twshrub: { svg: treeOf("shrub", TW.state.season) },
    };
    // the town's streets: plain neighbours of the town's own style (never one of the landmark looks, which stand only
    // as their own landmark, in the player's pick): 7 shapes x 3 colourways, twh0... (shape = k % 7)
    for (let k = 0; k < 21; k++) L["twh" + k] = { svg: plainHouse(k % 7, Math.floor(k / 7)), b: "cottage", v: "street-" + k };
    L.twmail = { svg: mailSvg(TW.state.season === "winter") }; L.twwell = { svg: wellSvg() };
    for (let k = 0; k < 3; k++) { L["twstall" + k] = { svg: stallSvg(k, prop) }; L["twblanket" + k] = { svg: blanketSvg(k, prop, TW.state.season === "winter") }; }
    // the season's own little things by the road (the town's props: house/js/props.js), as on the town map
    const S = TW.state.season;
    const flowers = S === "spring" ? [["tulips", 22, 0], ["tulips", 19, 1], ["tulips", 20, 2]]
      : S === "summer" ? [["sunflower", 24, 0], ["wildflowers", 16, 0], ["wildflowers", 16, 1], ["wildflowers", 14, 2]]
        : S === "autumn" ? [["pumpkin", 21, 0], ["pumpkin", 15, 1], ["leaf-pile", 26, 0]]
          : [["snowman", 46, 0]];
    flowers.forEach(([n, size, vv], i) => { const s = prop(n, size, vv); if (s) L["twfl" + i] = { svg: s, prop: n }; });
    return L;
  }

  // run one of the town's files against the stand-in window (it puts what it makes there)
  // (the house files also name their own global, HOUSE_PROPS / HOUSE_TREES, so those get a stand-in of their own)
  const run = (src, win) => { if (src) new Function("window", "var HOUSE_PROPS = window.HOUSE_PROPS, HOUSE_TREES = window.HOUSE_TREES;\n" + src.replace(/window\.(HOUSE_PROPS|HOUSE_TREES) = /g, "window.$1 = $1 = "))(win); };
  // A swatch of every colour this world paints with: the town's season code recolours it with everything else
  const SWATCH = ["#c5e6a6", "#b9c3cc", "#cc6648", "#d6e2ee", "#e2b646", "#e8904a", "#fbfaf4", "#ffd3de", "#bde4a3", "#f2e3c3", "#dceaf2", "#e6f0f5", "#f7fbfd", "#c48e58", "#e7d2a8", "#c9a27a", "#f08a7a", "#a9d98c", "#b4dfa0", "#b9e3a0", "#97c97b", "#f6e7c6", "#dcc79c", "#e9dcc4", "#e2d3b9", "#f0574a", "#fffaf3",
    "#a8dcf0", "#8fcfe8", "#f6e3b4", "#efe6d8", "#e6dccb", "#d2c6b2", "#c99560", "#a9784e", "#ebc690", "#7a4e32", "#fffdf8", "#4fa86a", "#62c07c",
    "#93dca0", "#9ad58f", "#6e9a52", "#e8574a", "#4a4a48", "#cfeaf7", "#dff0fb", "#bfe7e4", "#9a6e50", "#f2c14e", "#ffe08a", "#d9efae", "#7cc9c0"];
  // read a dressed piece's live drawing: its box (in town units), its words (drawn later on the canvas, with the
  // page's own font), and a few anchors the live overlays need (the windmill's hub, the clock's face)
  function cutOut(g, it) {
    const bb = g.getBBox(), pad = 3;
    const x0 = Math.floor(bb.x - pad), x1 = Math.ceil(bb.x + bb.width + pad), y0 = Math.floor(bb.y - pad);
    let y1 = it.full ? Math.ceil(bb.y + bb.height + 1) : 1.2;
    if (it.prop || !it.b) y1 = Math.ceil(bb.y + bb.height + 0.6);
    const half = Math.max(-x0, x1);   // centred on the piece's own 0 (its door, its trunk), so it stands where it's put
    const box = [-half, y0, half * 2, y1 - y0];
    const texts = [];
    g.querySelectorAll("text").forEach((t) => {
      const m = t.getCTM(), gm = g.getCTM().inverse().multiply(m), x = +t.getAttribute("x") || 0, y = +t.getAttribute("y") || 0;
      texts.push({ x: gm.a * x + gm.c * y + gm.e, y: gm.b * x + gm.d * y + gm.f, k: Math.hypot(gm.a, gm.b), s: t.textContent, size: +t.getAttribute("font-size") || 10,
        weight: t.getAttribute("font-weight") || "700", fill: t.getAttribute("fill") || INK, stroke: t.getAttribute("stroke"), sw: +t.getAttribute("stroke-width") || 0, anchor: t.getAttribute("text-anchor") || "start" });
      t.remove();
    });
    return { box, texts };
  }
  async function prepare() {
    const src = await Promise.all(FILES.map((u) => fetch(u).then((r) => (r.ok ? r.text() : "")).catch(() => "")));
    if (!src[2] || !src[3]) return;
    const win = {}; TW.win = win;
    try { run(src[0], win); run(src[1], win); run(src[2], win); run(src[3], win); } catch (e) { TW.err = String(e && e.stack || e); return; }
    const T = win.TOWN_ART, SE = win.TOWN_SEASON; if (!T || !SE) return;
    TW.state = SE.state;
    // the probe: a little town picture (the phone town's frame and sky), every piece far off to the right where the
    // season's decorations, sky bands and falling things (all inside the phone town's 390 x 652) never reach
    const L = pieces(T), keys = Object.keys(L);
    TW.homeH = {}; TW.faceAt = null; TW.sailsSvg = null; TW.sailsAt = null;
    { const hb = document.createElement("div"); hb.style.cssText = "position:absolute;left:-30000px;top:0;visibility:hidden"; document.body.appendChild(hb);
      const MY = myTown(), hOf = (e) => { hb.innerHTML = `<svg xmlns="${NS}" width="10" height="10"><g>${e.draw({ move: false })}</g></svg>`; try { return -hb.querySelector("g").getBBox().y; } catch (er) { return 0; } };
      for (const k in LOOM) { const p = LOOM[k][1], d = T.version(p), mine = typeof MY[p] === "string" ? T.version(p, MY[p]) : d; if (mine.id !== d.id) { const a = hOf(d), m = hOf(mine); if (a && m) TW.homeH[k] = a / m; } }
      hb.remove(); }
    const host = document.createElement("div");
    host.style.cssText = "position:absolute;left:-30000px;top:0;width:10px;height:10px;overflow:hidden;visibility:hidden;pointer-events:none";
    let html = `<svg xmlns="${NS}" viewBox="0 0 390 652" width="390" height="652"><rect x="0" y="0" width="390" height="140" fill="#dff0fb"/>`;
    keys.forEach((k, i) => {
      const it = L[k], x = 4000 + (i % 8) * 400, y = 1000 + Math.floor(i / 8) * 400;
      const inner = it.b ? `<g data-b="${it.b}" data-v="${it.v}">${it.svg}</g>` : it.svg;
      html += `<g class="tw-item" data-k="${k}" transform="translate(${x} ${y})">${inner}</g>`;
    });
    html += `<g class="tw-swatch" transform="translate(9000 9000)">${SWATCH.map((c, i) => `<rect data-c="${c}" x="${i * 4}" y="0" width="3" height="3" fill="${c}"/>`).join("")}</g>`;
    // a dark-sky test patch for the moon and stars, and a spot to read the dusk/dawn sun from: sky() draws them itself
    host.innerHTML = html + "</svg>";
    document.body.appendChild(host);
    const svg = host.firstChild;
    try {
      // the windmill's sails turn live: lift them out before dressing (and keep where their hub is)
      const mill = svg.querySelector('[data-k="twmill"] [data-b]');
      if (mill) { const sl = [...mill.querySelectorAll("g[transform]")].find((g) => /rotate\(/.test(g.getAttribute("transform")) && g.querySelectorAll("rect").length >= 4); if (sl) { const rc = sl.querySelector("rect"), hc = sl.querySelector("circle"); sl.innerHTML = sailsSvg(rc ? rc.getAttribute("fill") : CREAM, hc ? hc.getAttribute("fill") : YEL); TW.sailsSvg = sl.outerHTML; TW.sailsAt = (sl.getAttribute("transform").match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/) || [0, 0, -54]).slice(1).map(Number); sl.remove(); } }
      // the clock tower's hands run live: hide the drawn hands (the face stays)
      const clk = svg.querySelector('[data-k="twclock"] [data-b]');
      if (clk && clk.getAttribute("data-v") === "clock-tower") { const face = [...clk.querySelectorAll("circle")].find((c) => +c.getAttribute("r") > 8); if (face) TW.faceAt = [+face.getAttribute("cx"), +face.getAttribute("cy"), +face.getAttribute("r")];
        [...clk.querySelectorAll("path")].forEach((p) => { const d = p.getAttribute("d") || ""; if (/^M0,-54 V-60/.test(d)) p.remove(); }); [...clk.querySelectorAll("circle")].forEach((c) => { if (+c.getAttribute("r") < 2 && c.getAttribute("cy") === "-54") c.remove(); }); }
      SE.apply(svg, "phone");
      // no lighthouse beam on the track (it points down into the ground here); no shooting stars from this picture
      svg.querySelectorAll(".sn-beam").forEach((b) => { const p = b.parentNode; if (p) p.remove(); });
      // the colours: every swatch as the town's season code left it
      svg.querySelectorAll(".tw-swatch rect").forEach((r) => { TW.col[r.getAttribute("data-c")] = r.getAttribute("fill"); });
      // the sky as the town's season code drew it: the sky rect's colour, then the bands, sun, moon and stars over it
      const sr = svg.querySelector("rect"), sg = sr.nextElementSibling, sky = { top: sr.getAttribute("fill"), bands: [], sun: null, moon: false, stars: false, cloud: null };
      if (sg && sg.tagName === "g" && !sg.classList.contains("tw-item")) {
        sg.querySelectorAll(":scope > path").forEach((p) => { const d = p.getAttribute("d") || ""; if (/ V\d/.test(d) && /^M0,/.test(d)) sky.bands.push(p.getAttribute("fill")); else if (/scale/.test(p.getAttribute("transform") || "") && p.getAttribute("fill") !== "#ffe9a8") sky.cloud = [p.getAttribute("fill"), p.getAttribute("stroke")]; else if (p.getAttribute("fill") === "#ffe9a8") sky.stars = true; });
        const c = sg.querySelectorAll(":scope > circle"); if (c.length >= 2) sky.sun = c[1].getAttribute("fill");
        if (sg.querySelector(":scope > g")) sky.moon = true;
      }
      { const St = SE.state, dark = !!St.night;   // what's in the sky follows the town's own rules (town-season.js sky()): moon and stars at night, the low sun at dusk and dawn, none of them under rain
        sky.moon = dark && !St.rain; sky.stars = dark && !St.rain; sky.sun = St.rain || dark ? null : St.time === "dusk" ? "#ffc070" : St.time === "dawn" ? "#ffe09a" : null; }
      TW.sky = sky;
      // each piece, cut out with its dressing (snow caps sit just before it in its own group)
      for (const k of keys) {
        const g = svg.querySelector(`[data-k="${k}"]`); if (!g) continue;
        const it = L[k], c = cutOut(g, it);
        if (c.box[2] <= 0 || c.box[3] <= 0) continue;
        TW.items[k] = { box: c.box, texts: c.texts, svg: `<svg xmlns="${NS}" viewBox="${c.box.join(" ")}" width="${c.box[2]}" height="${c.box[3]}">${g.innerHTML}</svg>` };
      }
      if (TW.sailsSvg) {   // the sails, tinted for the time of day like everything else (a second little probe)
        const s2 = document.createElement("div"); s2.style.cssText = host.style.cssText;
        s2.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 390 652" width="390" height="652"><rect x="0" y="0" width="390" height="140" fill="#dff0fb"/><g data-b="windmill" data-v="sails" transform="translate(5000 1000)"><g transform="translate(0 0)">${TW.sailsSvg.replace(/translate\([^)]*\)\s*/, "")}</g></g></svg>`;
        document.body.appendChild(s2);
        const sv = s2.firstChild; SE.apply(sv, "phone");
        const sg2 = sv.querySelector('[data-v="sails"]');
        sg2.querySelectorAll(".sn-cap").forEach((e) => e.remove());   // turning sails wear no snow
        sg2.querySelectorAll(".sn-keep").forEach((e) => e.remove());
        TW.items.twsails = { box: [-42, -42, 84, 84], texts: [], svg: `<svg xmlns="${NS}" viewBox="-42 -42 84 84" width="84" height="84">${sg2.firstElementChild.innerHTML}</svg>` };
        s2.remove();
      }
      // the far-off things in the town's sky (the blimp), and the town's sailboat for the harbour: from the town map itself
      try {
        const map = new DOMParser().parseFromString(T.draw("phone", { still: true }), "image/svg+xml");
        const bl = map.querySelector(".mv-float"), bt = map.querySelector(".mv-bob");
        TW.extra = { blimp: bl ? bl.innerHTML : "", boat: bt ? bt.innerHTML : "" };
      } catch (e) { TW.extra = {}; }
    } finally { host.remove(); }
    // the boat and blimp: dressed by a little probe of their own (tinted for the time of day, snow-free)
    if (TW.extra && (TW.extra.boat || TW.extra.blimp)) {
      const s3 = document.createElement("div"); s3.style.cssText = "position:absolute;left:-30000px;top:0;visibility:hidden";
      s3.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 390 652" width="390" height="652"><rect x="0" y="0" width="390" height="140" fill="#dff0fb"/><g class="tw-item" data-k="twboat" transform="translate(5000 1000)">${TW.extra.boat}</g><g class="tw-item" data-k="twblimp" transform="translate(5400 1000)">${TW.extra.blimp}</g></svg>`;
      document.body.appendChild(s3);
      try {
        SE.apply(s3.firstChild, "phone");
        for (const k of ["twboat", "twblimp"]) {
          const g = s3.querySelector(`[data-k="${k}"]`); if (!g || !g.firstElementChild) continue;
          const bb = g.getBBox(); if (!bb.width) continue;
          const x0 = Math.floor(bb.x - 3), x1 = Math.ceil(bb.x + bb.width + 3), y0 = Math.floor(bb.y - 3), y1 = Math.ceil(bb.y + bb.height + (k === "twboat" ? 0.5 : 3));
          TW.items[k] = { box: [x0, y0, x1 - x0, y1 - y0], texts: [], svg: `<svg xmlns="${NS}" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" width="${x1 - x0}" height="${y1 - y0}">${g.innerHTML}</svg>` };
        }
      } finally { s3.remove(); }
    }
    // every piece as an image (vector: drawn sharp at any size when it bakes)
    await Promise.all(Object.keys(TW.items).map((k) => new Promise((ok) => {
      const im = new Image(); im.onload = () => { TW.imgs[k] = im; ok(); }; im.onerror = () => ok();
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(TW.items[k].svg);
    })));
    TW.ok = true;
  }
  const READY = (document.readyState === "loading" ? new Promise((r) => document.addEventListener("DOMContentLoaded", r)) : Promise.resolve()).then(prepare).catch((e) => { TW.err = String(e && e.stack || e); });

  // a colour as the town's season and time of day make it (the swatch); colours not in it come back as they are
  const C = (c) => TW.col[c] || c;

  // ---------- the pictures: each piece baked from its image (vector, so sharp at any size), with its words ----------
  // px per town unit for each (the biggest side kept under 1800 px, see the checklist); WW: their width in the world
  const PPU = { twgate: 12, twback: 11, twrail: 10, twspeed: 11, twfair: 10, twcottage: 10, twmill: 10, twobs: 10, twsails: 12, twclock: 10, twlight: 11 };
  const SCALE = { twlamp: 0.8, twxsig: 1.0, twbench: 0.55, twshrub: 1.1, twblimp: 1, twmail: 0.3, twwell: 0.75, twstall0: 0.66, twstall1: 0.66, twstall2: 0.66, twblanket0: 0.6, twblanket1: 0.6, twblanket2: 0.6 };
  const FL = [];   // the season's roadside props that baked (twfl0, twfl1...)
  let pending = [];
  function drawPiece(k, c) {
    const it = TW.items[k], im = TW.imgs[k], g = c.getContext("2d"), ppu = c.width / it.box[2];
    g.clearRect(0, 0, c.width, c.height);
    if (im) g.drawImage(im, 0, 0, c.width, c.height);
    for (const t of it.texts) {   // the sign words, in the page's own font (an svg picture can't use it)
      const fsz = t.size * t.k * ppu, x = (t.x - it.box[0]) * ppu, y = (t.y - it.box[1]) * ppu;
      g.font = `${t.weight} ${fsz}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = t.anchor === "middle" ? "center" : t.anchor === "end" ? "right" : "left"; g.textBaseline = "alphabetic";
      if (t.stroke && t.sw) { g.lineJoin = "round"; g.lineWidth = t.sw * t.k * ppu; g.strokeStyle = t.stroke; g.strokeText(t.s, x, y); }
      g.fillStyle = t.fill; g.fillText(t.s, x, y);
    }
  }
  function refreshMips(m) { for (let i = 1; i < m.length; i++) { const g = m[i].getContext("2d"); g.clearRect(0, 0, m[i].width, m[i].height); g.imageSmoothingQuality = "high"; g.drawImage(m[i - 1], 0, 0, m[i].width, m[i].height); } }
  function bakePiece(k) {
    const it = TW.items[k]; if (!it) return null;
    let ppu = PPU[k] || (/^twh\d/.test(k) ? 7 : 9); const big = Math.max(it.box[2], it.box[3]) * ppu; if (big > 1800) ppu *= 1800 / big;
    const c = A.mk(Math.max(2, Math.round(it.box[2] * ppu)), Math.max(2, Math.round(it.box[3] * ppu)));
    drawPiece(k, c);
    const m = A.mips(c);
    if (!TW.imgs[k]) pending.push([k, m]);
    return m;
  }
  let SPW = null;   // the game's pictures (kept for the live bits)
  function bakeAll(SP, WORLD_W) {
    SPW = SP; pending = []; FL.length = 0; loom();
    palette();
    for (const k of Object.keys(TW.items)) {
      if (k === "twsails" || k === "twblimp") { SP[k] = bakePiece(k); continue; }
      const m = bakePiece(k); if (!m) continue;
      SP[k] = m; WORLD_W[k] = TW.items[k].box[2] * K * (SCALE[k] || BOOST[k] || (/^twfl/.test(k) ? 0.36 : 1));
      if (/^twfl\d/.test(k)) FL.push(k);
    }
    // stand-ins while the town's files are still on their way (or couldn't be read: offline before they were kept)
    if (!TW.items.twgate) { SP.twgate = A.mips(A.mk(4, 4)); WORLD_W.twgate = 10360; }
    WORLD_W.twcwall = 1400; WORLD_W.twrailing = 1150; WORLD_W.twpicket = 1400; WORLD_W.twhedge = 1400; WORLD_W.twchain = 400; WORLD_W.twbpost = 400; WORLD_W.twfl = 1400;
    sky = null;
  }
  async function warm(breathe) {
    await READY;
    if (TW.ok && SPW && !SPW.twback) { bakeAll(SPW, WWREF); kits(); streets(TT); return; }   // opened straight onto this track, before the town's files were read: bake it now
    if (!pending.length) return;
    for (const [k, m] of pending) { if (!TW.imgs[k]) continue; drawPiece(k, m[0]); refreshMips(m); if (breathe) await breathe(); }
    pending = [];
  }

  // ---------- the colours, as the town's season and time of day make them ----------
  const P = {};
  function palette() {
    const S = TW.state;
    P.grass = [C("#c5e6a6"), C("#b9e3a0")]; P.grassD = C("#a9d98c"); P.hillF = C("#b4dfa0"); P.hillM = C("#97c97b"); P.hillN = C("#a9d98c");   // (the town's own lawn greens: its seasons know them, snow and all)
    P.path = [C("#f6e7c6"), C("#efe0bf")]; P.pathLine = C("#dcc79c"); P.road = [C("#e9dcc4"), C("#e2d3b9")]; P.kerb = [C("#f0574a"), C("#fffaf3")]; P.paint = C("#fffaf3");
    P.ink = C(INK); P.soft = C("#9a6e50"); P.sand = C("#f6e3b4"); P.sea = [C("#a8dcf0"), C("#8fcfe8")]; P.stone = C("#efe6d8"); P.stoneD = C("#e6dccb"); P.brick = C("#d2c6b2");
    P.wood = C("#c99560"); P.woodD = C("#a9784e"); P.woodL = C("#ebc690"); P.cream = C("#fffdf8"); P.leaf = C("#62c07c"); P.leafD = C("#4fa86a"); P.leafL = C("#93dca0");
    P.post = C("#6e9a52"); P.red = C("#e8574a"); P.iron = C("#4a4a48"); P.gold = C("#f2c14e"); P.yel = C("#ffe08a"); P.teal = C("#7cc9c0");
    P.ice = [C("#dceaf2"), C("#e6f0f5")]; P.iceLine = C("#f7fbfd");
    if (S.season === "autumn" && S.time === "day") { P.grass = ["#d3dc9c", "#cdd795"]; P.hillN = "#c4cf8c"; }   // autumn: the verges go olive-gold with the hills
    if (S.time !== "day") P.path = [P.road[1], P.road[0]];   // the verge paths take the road's own tint after dark (no bright cream bands at night)
    P.winter = !!S.winter; P.night = !!S.night; P.dusk = S.time === "dusk"; P.dawn = S.time === "dawn"; P.rain = !!S.rain; P.season = S.season;
    P.lit = S.night || S.time === "dusk";
    // the ground's little things for the season: flowers, fallen leaves, snow drifts
    P.bits = S.season === "spring" ? [C("#ffd3de"), C("#fffaf3"), C("#ffe08a")] : S.season === "summer" ? [C("#ffe08a"), C("#fffaf3"), C("#a9d98c")]
      : S.season === "autumn" ? [C("#e8904a"), C("#cc6648"), C("#e2b646")] : [C("#fbfaf4"), C("#d6e2ee"), C("#fbfaf4")];
    P.sky = TW.sky || { top: "#dff0fb", bands: [], sun: null, moon: false, stars: false, cloud: null };
    P.haze = P.sky.bands.length ? P.sky.bands[P.sky.bands.length - 1] : P.sky.top;
  }
  palette();
  READY.then(() => { palette(); sky = null; });

  // ---------- the town's sky: flat bands, the town's clouds and blimp, the moon and stars, three rows of hills ----------
  let sky = null;
  const cloudPath = (g, k) => {   // the town cloud (town-art.js cloud()): one soft lozenge with a flat bottom
    g.beginPath();
    if (k) { g.moveTo(-24, 6); g.quadraticCurveTo(-29, 6, -28, 0); g.quadraticCurveTo(-27, -5, -20, -4); g.quadraticCurveTo(-16, -11, -6, -9); g.quadraticCurveTo(2, -15, 12, -8); g.quadraticCurveTo(24, -9, 25, 0); g.quadraticCurveTo(26, 6, 20, 6); }
    else { g.moveTo(-22, 6); g.quadraticCurveTo(-28, 6, -27, 0); g.quadraticCurveTo(-26, -6, -17, -5); g.quadraticCurveTo(-12, -14, 0, -11); g.quadraticCurveTo(10, -16, 16, -6); g.quadraticCurveTo(27, -7, 27, 1); g.quadraticCurveTo(27, 6, 21, 6); }
    g.closePath();
  };
  function bakeSky(W, H, horizon, DPR) {
    const w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.3);
    const top = P.sky.top, bands = P.sky.bands;
    // the sky itself: flat, the time of day's bands low down (each with a soft wavy top, as on the town map)
    const back = A.bake(W + 40, horizon + 40, (c) => {
      c.translate(20, 20); c.fillStyle = top; c.fillRect(-20, -20, W + 40, horizon + 40);
      const n = bands.length, step = horizon * 0.1;
      bands.forEach((col, i) => {
        const y0 = horizon - (n - i) * step - horizon * 0.04;
        c.beginPath(); c.moveTo(-20, y0); for (let x = -20; x <= W + 40; x += 40) { c.quadraticCurveTo(x + 10, y0 - step * 0.12, x + 20, y0); c.quadraticCurveTo(x + 30, y0 + step * 0.12, x + 40, y0); }
        c.lineTo(W + 40, horizon + 40); c.lineTo(-20, horizon + 40); c.closePath(); c.fillStyle = col; c.fill();
      });
    }, DPR);
    // the hills: three rows (far soft, near bold), the town's round trees (bare pines' snowy tips in winter) on the middle row
    // (2026-12-28 prop audit) each row has a lighter band along its ridge and a few flat hollows in a darker tone (pale
    // blue snow shadows in winter); the patches use their own seed, so the trees' places stay as they were
    const layer = (topF, fill, line, extra, k = 0) => A.bake(w, h, (c) => {
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, topF(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      const lite = mixHex(fill, "#fffaf3", P.night ? 0.1 : 0.32), dark = mixHex(fill, P.winter ? "#8fa3bd" : "#4f7a45", P.night ? 0.1 : 0.17);
      const bw = (x) => h * 0.028 * (0.65 + 0.35 * Math.sin(x / w * TAU * 9 + k * 2.1));
      c.beginPath(); c.moveTo(0, topF(0)); for (let x = 0; x <= w; x += 4) c.lineTo(x, topF(x)); for (let x = w; x >= 0; x -= 4) c.lineTo(x, topF(x) + bw(x)); c.closePath(); c.fillStyle = lite; c.fill();
      let ps = 31 + k * 977; const pr = () => ((ps = (ps * 9301 + 49297) % 233280) / 233280);
      c.fillStyle = dark;
      for (let x = 40 + pr() * 90; x < w - 40; x += 120 + pr() * 170) {
        const y = topF(x) + h * (0.06 + pr() * 0.07), L = h * (0.07 + pr() * 0.06), T = Math.max(1.5, L * 0.2);
        c.beginPath(); c.moveTo(x - L, y); c.quadraticCurveTo(x, y - T * 1.8, x + L, y); c.quadraticCurveTo(x, y + T * 0.5, x - L, y); c.fill();
      }
      if (extra) extra(c);
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, topF(x)); c.strokeStyle = line; c.lineWidth = 2; c.stroke();
    }, DPR);
    const TAU = Math.PI * 2;
    const farTop = (x) => h * 0.5 - h * 0.16 * (Math.sin(x / w * TAU * 2 + 0.7) * 0.5 + 0.5) - h * 0.1 * (Math.sin(x / w * TAU * 5 + 2) * 0.5 + 0.5);
    const midTop = (x) => h * 0.68 - h * 0.12 * (Math.sin(x / w * TAU * 3 + 1.9) * 0.5 + 0.5) - h * 0.05 * (Math.sin(x / w * TAU * 7) * 0.5 + 0.5);
    const nearTop = (x) => h * 0.84 - h * 0.07 * (Math.sin(x / w * TAU * 4 + 0.3) * 0.5 + 0.5);
    let sd = 17; const r = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
    const far = layer(farTop, P.hillF, "rgba(122,78,50,.28)", null, 0);
    const mid = layer(midTop, P.hillM, "rgba(122,78,50,.5)", (c) => {
      c.lineJoin = "round"; c.lineWidth = 1.4; c.strokeStyle = P.ink;
      for (let x = 20; x < w - 20; x += 34 + r() * 70) {
        const y = midTop(x) + 4, s = h * (0.035 + r() * 0.02);
        c.beginPath(); c.rect(x - s * 0.2, y - s * 0.7, s * 0.4, s * 0.7 + 2); c.fillStyle = P.woodD; c.fill(); c.stroke();   // its trunk
        if (P.winter || r() < 0.3) {   // a little two-tier pine (snow on its tips in winter)
          const pg = P.winter ? C("#4fa86a") : P.leafD;
          const tier = (yb, hw, ht) => { c.beginPath(); c.moveTo(x, yb - ht); c.lineTo(x + hw, yb); c.quadraticCurveTo(x, yb + hw * 0.3, x - hw, yb); c.closePath(); c.fillStyle = pg; c.fill(); c.stroke(); };
          const tip = (yt, hw, ht) => { c.beginPath(); c.moveTo(x, yt); c.lineTo(x + hw * 0.42, yt + ht * 0.42); c.quadraticCurveTo(x, yt + ht * 0.3, x - hw * 0.42, yt + ht * 0.42); c.closePath(); c.fillStyle = P.cream; c.fill(); c.stroke(); };
          tier(y - s * 0.5, s * 1.0, s * 1.3); tier(y - s * 1.3, s * 0.72, s * 1.3);
          if (P.winter) { tip(y - s * 2.6, s * 0.72, s * 1.3); }
        } else {   // a little round tree: a lobed clump of pointed leaves on its trunk
          const cx = x, cy = y - s * 1.45, rr = s * 1.05, n = 7, st = TAU / n, pt = (a, q) => [cx + Math.cos(a) * rr * q, cy + Math.sin(a) * rr * q];
          c.beginPath(); let p0 = pt(-1.2, 0.84); c.moveTo(p0[0], p0[1]);
          for (let q = 0; q < n; q++) { const a0 = -1.2 + q * st, m = pt(a0 + st / 2, 1.05), c1 = pt(a0 + st * 0.22, 0.99), c2 = pt(a0 + st * 0.78, 0.99), e = pt(a0 + st, 0.84); c.quadraticCurveTo(c1[0], c1[1], m[0], m[1]); c.quadraticCurveTo(c2[0], c2[1], e[0], e[1]); }
          c.closePath(); c.fillStyle = r() < 0.5 ? P.leaf : P.leafD; c.fill(); c.stroke();
        }
      }
    }, 1);
    const near = layer(nearTop, P.hillN, P.ink, null, 2);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => { y0 = Math.max(0, Math.floor(y0 - 12)); y1 = Math.min(h, Math.ceil(y1 + 3)); const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 }; };
    const layers = [crop(far, span(farTop, -1), span(midTop, 1)), crop(mid, span(midTop, -1) - h * 0.15, span(nearTop, 1)), crop(near, span(nearTop, -1), h)];
    // the clouds: the town's cloud, tinted for the time of day (the rain's grey bank instead, on a rainy day or night)
    const cfill = P.sky.cloud ? P.sky.cloud[0] : P.cream, cline = P.sky.cloud ? P.sky.cloud[1] : P.ink;
    const clouds = [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.13, 0.16, 0.21][k] * (P.sky.cloud ? 1.5 : 1); return { w: cw, img: A.bake(cw, cw * 0.42, (c) => { c.translate(cw / 2, cw * 0.25); c.scale(cw / 60, cw / 60); cloudPath(c, k % 2); c.fillStyle = cfill; c.fill();
      // (2026-12-28 prop audit) a soft lower tone along its flat base, and the house's line weight (it was twice as heavy)
      c.save(); c.clip(); c.fillStyle = mixHex(cfill, "#9aa6c0", 0.2); c.beginPath(); c.moveTo(-30, 2.6); c.quadraticCurveTo(-10, 0.8, 0, 2); c.quadraticCurveTo(12, 0.6, 30, 2.4); c.lineTo(30, 8); c.lineTo(-30, 8); c.closePath(); c.fill(); c.restore();
      cloudPath(c, k % 2); c.strokeStyle = cline; c.lineWidth = Math.max(1.4, cw * 0.011) * 60 / cw; c.lineJoin = "round"; c.stroke(); }, DPR) }; });
    // the moon (the town's crescent), its flat halo; the stars (the town's four-point sparkles)
    const moon = P.sky.moon ? A.bake(80, 80, (c) => { c.translate(40, 40); c.scale(2, 2); c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fillStyle = "rgba(255,243,214,.16)"; c.fill();
      c.beginPath(); c.moveTo(4, -12); c.arc(0, 0, 12, -1.249, 0.5404, true); c.arc(5.2, -3.6, 9.5, 0.97, -1.95, false); c.closePath(); c.fillStyle = "#fff0c4"; c.fill(); c.strokeStyle = "#c9b98a"; c.lineWidth = 1.4; c.stroke(); }, DPR) : null;
    const stars = []; if (P.sky.stars || (P.night && !P.rain)) { let s2 = 5; const rr = () => ((s2 = (s2 * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < 26; i++) stars.push([rr(), rr() * 0.62, rr() < 0.5 ? 0.7 : 1, rr() * 6]); }
    const blimp = SPW && SPW.twblimp ? SPW.twblimp : null;
    sky = { key: W + "x" + H + "x" + DPR + "x" + horizon + P.sky.top, back, layers, w, h, clouds, moon, stars, blimp, skyRows: horizon - h + 2 + span(farTop, -1) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  const STAR = (g, x, y, k) => { g.moveTo(x, y - 4 * k); g.quadraticCurveTo(x + 0.6 * k, y - 0.6 * k, x + 4 * k, y); g.quadraticCurveTo(x + 0.6 * k, y + 0.6 * k, x, y + 4 * k); g.quadraticCurveTo(x - 0.6 * k, y + 0.6 * k, x - 4 * k, y); g.quadraticCurveTo(x - 0.6 * k, y - 0.6 * k, x, y - 4 * k); g.closePath(); };
  const SHOOT = { next: 0, t0: -9, x: 0, y: 0 };
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    if (!sky || sky.key !== W + "x" + H + "x" + DPR + "x" + horizon + P.sky.top) bakeSky(W, H, horizon, DPR);
    g.drawImage(sky.back, -20, -20, W + 40, horizon + 40);
    const now = performance.now() / 1000;
    if (sky.stars.length) {   // the stars (a slow twinkle), and now and then a shooting star (the town's, 2026-12-27)
      g.fillStyle = "#ffe9a8"; g.beginPath();
      for (const s of sky.stars) { const k = s[2] * H / 400 * (0.75 + 0.25 * Math.sin(now * 1.3 + s[3])); STAR(g, mod(s[0] * W * 1.6 - skyX * 0.02, W * 1.6) - W * 0.3, s[1] * horizon, k); }
      g.fill();
      if (!SHOOT.next) SHOOT.next = now + 4 + Math.random() * 6;
      if (now > SHOOT.next) { SHOOT.t0 = now; SHOOT.next = now + 10 + Math.random() * 15; SHOOT.x = W * (0.2 + Math.random() * 0.6); SHOOT.y = horizon * (0.08 + Math.random() * 0.25); }
      const q = (now - SHOOT.t0) / 1.1;
      if (q >= 0 && q < 1) {
        const len = H * 0.12, run = H * 0.28, a = 150 * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), hx = SHOOT.x + ca * run * q, hy = SHOOT.y + sa * run * q;
        g.globalAlpha = q < 0.2 ? q / 0.2 : q > 0.65 ? (1 - q) / 0.35 : 1;
        g.beginPath(); g.moveTo(hx - sa * 1.3, hy + ca * 1.3); g.lineTo(hx - ca * len, hy - sa * len); g.lineTo(hx + sa * 1.3, hy - ca * 1.3); g.closePath(); g.fillStyle = "#fff3c4"; g.fill();
        g.beginPath(); STAR(g, hx, hy, H / 300); g.fillStyle = "#ffe9a8"; g.fill(); g.globalAlpha = 1;
      }
    }
    if (sky.moon) { const mw = H * 0.16; g.drawImage(sky.moon, px(mod(W * 0.7 - skyX * 0.03, W * 1.5) - W * 0.25 - mw / 2, DPR), px(horizon * 0.2 - mw / 2, DPR), mw, mw); }
    if (P.sky.sun) {   // the low sun at dusk and dawn (the town's flat sun with its see-through ring)
      const r = H * 0.06, x = mod(W * (P.dusk ? 0.66 : 0.32) - skyX * 0.03, W * 1.5) - W * 0.25, y = horizon - H * 0.15;   // (low, just over the far hills)
      g.globalAlpha = 0.35; g.beginPath(); g.arc(x, y, r * 1.45, 0, Math.PI * 2); g.fillStyle = P.sky.sun; g.fill(); g.globalAlpha = 1;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = P.sky.sun; g.fill(); g.strokeStyle = P.soft; g.lineWidth = 1.6; g.stroke();
    }
    for (let i = 0; i < 5; i++) {   // the clouds drift slowly by (always the same way)
      const farC = i < 3, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.53 + 60 - skyX * sp + now * (farC ? 3 : 6), W + cw * 2) - cw, y = horizon * (farC ? 0.12 + (i % 3) * 0.1 : 0.06 + (i % 2) * 0.16);
      g.drawImage(cl.img, px(x, DPR), px(y, DPR), cw, cw * 0.42);
    }
    if (sky.blimp && !P.rain) {   // the town's blimp, drifting along high up
      const bw = H * 0.2, im = A.pick(sky.blimp, bw * DPR), bh = bw * im.height / im.width, x = mod(W * 0.3 - skyX * 0.04 + now * 9, W + bw * 3) - bw * 1.5;
      g.drawImage(im, px(x, DPR), px(horizon * 0.3 + Math.sin(now * 0.5) * H * 0.01, DPR), bw, bh);
    }
    const hy = horizon - sky.h + 2;
    [0.1, 0.2, 0.4].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y, sky.w, L.h); }
    });
    g.fillStyle = P.grass[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawHaze(g, W, H, horizon) { g.globalAlpha = 0.22; g.fillStyle = P.haze; g.fillRect(-20, horizon - H * 0.03, W + 40, H * 0.03); g.globalAlpha = 1; }

  // ---------- the ground and the road ----------
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  function side(g, x1, y1, w1, x2, y2, w2, sd, a, b, col) { poly(g, x1 + sd * w1 * a, y1, x1 + sd * w1 * b, y1, x2 + sd * w2 * b, y2, x2 + sd * w2 * a, y2, col); }
  const hash = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  // the season's little things on the grass: a few per piece, fixed to it (nothing swims)
  function groundBits(g, s, x1, y1, w1, x2, y2, w2) {
    if (w1 < 40 || s.i % 2) return;
    const h = y1 - y2;
    for (let k = 0; k < 3; k++) {
      const sd = k % 2 ? 1 : -1, off = 1.5 + hash(s.i, k) * 5.5;
      if (sd < 0 && s.sea && off > s.sea - 0.3) continue;
      if (s.moat != null && Math.abs(s.moat) < TT.moat.B2 + 800) continue;
      const x = x1 + sd * w1 * off, y = y1 - h * 0.5, r = w1 * 0.035 * (0.7 + hash(s.i, k + 9) * 0.6);
      g.fillStyle = P.bits[k];
      if (P.winter) { g.beginPath(); g.ellipse(x, y, r * 2.2, r * 0.5, 0, 0, Math.PI * 2); g.fill(); }
      else if (P.season === "autumn") { g.beginPath(); g.ellipse(x, y, r * 0.9, r * 0.4, hash(s.i, k) * 3, 0, Math.PI * 2); g.fill(); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.6, r * 0.18); g.stroke(); }
      else { g.beginPath(); g.arc(x, y - r * 0.2, r * 0.55, 0, Math.PI * 2); g.fill(); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.6, r * 0.18); g.stroke(); }
    }
  }
  // the round moat: an oval ring of water on the ground round the castle (inner edges A1 x B1, outer A2 x B2, world units),
  // a narrow stone bank on both its edges; the road crosses it on the two plank bridges. Frozen over in winter.
  const half = (a, b, dz) => (dz > -b && dz < b ? a * Math.sqrt(1 - (dz / b) * (dz / b)) : 0);
  function moat(g, s, x1, y1, w1, x2, y2, w2) {
    const M = TT.moat, rw = 1300, za = s.moat, zb = s.moat + 200, BK = 260;
    const oa = half(M.A2 + BK, M.B2 + BK, za), ob = half(M.A2 + BK, M.B2 + BK, zb); if (!oa && !ob) return;
    const u1 = w1 / rw, u2 = w2 / rw;
    const wa = half(M.A2, M.B2, za), wb = half(M.A2, M.B2, zb), ia = half(M.A1, M.B1, za), ib = half(M.A1, M.B1, zb);
    const ja = half(M.A1 - BK, M.B1 - BK, za), jb = half(M.A1 - BK, M.B1 - BK, zb);
    const water = P.winter ? P.ice[Math.floor(s.i / 2) % 2] : P.sea[Math.floor(s.i / 3) % 2];
    for (let sd = -1; sd <= 1; sd += 2) {
      // the outer bank, the water, the island's bank
      poly(g, x1 + sd * wa * u1, y1, x1 + sd * oa * u1, y1, x2 + sd * ob * u2, y2, x2 + sd * wb * u2, y2, P.stone);
      poly(g, x1 + sd * ia * u1, y1, x1 + sd * wa * u1, y1, x2 + sd * wb * u2, y2, x2 + sd * ib * u2, y2, water);
      if (ia || ib) poly(g, x1 + sd * ja * u1, y1, x1 + sd * ia * u1, y1, x2 + sd * ib * u2, y2, x2 + sd * jb * u2, y2, P.stone);
    }
    // the outlines along the water's edges and the banks' outer edges
    g.strokeStyle = P.ink; g.lineWidth = Math.max(0.7, w1 * 0.006); g.beginPath();
    for (let sd = -1; sd <= 1; sd += 2) {
      g.moveTo(x1 + sd * oa * u1, y1); g.lineTo(x2 + sd * ob * u2, y2);
      g.moveTo(x1 + sd * wa * u1, y1); g.lineTo(x2 + sd * wb * u2, y2);
      if (ia || ib) { g.moveTo(x1 + sd * ia * u1, y1); g.lineTo(x2 + sd * ib * u2, y2); g.moveTo(x1 + sd * ja * u1, y1); g.lineTo(x2 + sd * jb * u2, y2); }
    }
    g.stroke();
    // ripples (cream dashes), or ice glints in winter, on a few pieces
    if (w1 > 25 && s.i % 3 === 0 && wa > ia + 300) {
      g.strokeStyle = P.winter ? P.iceLine : P.cream; g.lineWidth = Math.max(0.8, w1 * 0.008); g.beginPath();
      for (let sd = -1; sd <= 1; sd += 2) { const m = (ia + wa) / 2 * u1, r = Math.max(2, (wa - ia) * u1 * 0.16), y = (y1 + y2) / 2; g.moveTo(x1 + sd * m - r, y); g.quadraticCurveTo(x1 + sd * m - r / 2, y - r * 0.4, x1 + sd * m, y); g.quadraticCurveTo(x1 + sd * m + r / 2, y + r * 0.4, x1 + sd * m + r, y); }
      g.stroke();
    }
  }
  // the plank drawbridge (and the back bridge): planks across, heavy side beams, iron bolts
  function bridge(g, s, x1, y1, w1, x2, y2, w2) {
    const i = s.i, lw = Math.max(0.6, w1 * 0.008);
    pair(g, x1, y1, w1, x2, y2, w2, 1.02, 1.14, P.woodD);
    poly(g, x1 - w1 * 1.02, y1, x1 + w1 * 1.02, y1, x2 + w2 * 1.02, y2, x2 - w2 * 1.02, y2, Math.floor(i / 2) % 2 ? P.wood : C("#c48e58"));
    g.strokeStyle = P.ink; g.lineWidth = lw; g.beginPath();
    g.moveTo(x1 - w1 * 1.14, y1); g.lineTo(x2 - w2 * 1.14, y2); g.moveTo(x1 + w1 * 1.14, y1); g.lineTo(x2 + w2 * 1.14, y2);
    g.moveTo(x1 - w1 * 1.02, y1); g.lineTo(x2 - w2 * 1.02, y2); g.moveTo(x1 + w1 * 1.02, y1); g.lineTo(x2 + w2 * 1.02, y2);
    if (i % 2 === 0) { g.moveTo(x1 - w1 * 1.02, y1); g.lineTo(x1 + w1 * 1.02, y1); }   // the plank seams (wide planks, two pieces each)
    g.stroke();
    if (w1 > 60) { g.fillStyle = P.iron; for (let sd = -1; sd <= 1; sd += 2) { g.beginPath(); g.arc(x1 + sd * w1 * 1.08, (y1 + y2) / 2, Math.max(1, w1 * 0.012), 0, Math.PI * 2); g.fill(); } }
  }
  // the level crossing: the line's bed and sleepers across the land, planks over the road, two rails
  function rails(g, x1, y1, w1, x2, y2, w2, W) {
    const h = y1 - y2;
    g.fillStyle = C("#e7d2a8"); g.fillRect(0, y2, W, h);
    poly(g, x1 - w1 * 1.2, y1, x1 + w1 * 1.2, y1, x2 + w2 * 1.2, y2, x2 - w2 * 1.2, y2, P.wood);
    for (const f of [0.25, 0.75]) { const y = lerp(y1, y2, f), th = Math.max(1.6, h * 0.15); g.fillStyle = P.ink; g.fillRect(0, y - th * 0.75, W, th * 1.5); g.fillStyle = C("#c9a27a"); g.fillRect(0, y - th * 0.4, W, th * 0.8); }
  }
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i;
    g.fillStyle = P.grass[Math.floor(i / 5) % 2]; g.fillRect(0, y2, W, y1 - y2);
    if (s.sea) {   // the shore on the left: sand, then the sea
      const sw = s.sea;
      if (x1 - w1 * sw > 0 || x2 - w2 * sw > 0) {
        side(g, x1, y1, w1, x2, y2, w2, -1, sw, sw + 200, P.sea[Math.floor(i / 4) % 2]);
        side(g, x1, y1, w1, x2, y2, w2, -1, 1.12, sw, P.sand);
        g.strokeStyle = P.ink; g.lineWidth = Math.max(0.7, w1 * 0.006); g.beginPath(); g.moveTo(x1 - w1 * sw, y1); g.lineTo(x2 - w2 * sw, y2); g.stroke();
        if (s.i % 4 === 0 && w1 > 20 && !P.winter) {   // the waves' little cream curls
          g.strokeStyle = P.cream; g.lineWidth = Math.max(0.8, w1 * 0.008); g.beginPath();
          for (let k = 0; k < 2; k++) { const x = x1 - w1 * (sw + 0.8 + hash(i, k) * 4), y = (y1 + y2) / 2, r = w1 * 0.08; g.moveTo(x - r, y); g.quadraticCurveTo(x - r / 2, y - r * 0.4, x, y); g.quadraticCurveTo(x + r / 2, y + r * 0.4, x + r, y); }
          g.stroke();
        }
        if (w1 > 24 && i % 3 === 0 && !P.winter) {   // shells and pebbles on the sand
          const y = (y1 + y2) / 2, r = w1 * 0.022; g.lineWidth = Math.max(0.6, r * 0.4); g.strokeStyle = P.ink;
          for (let k = 0; k < 2; k++) { const off = 1.3 + hash(i, k + 3) * (sw - 1.5), x = x1 - w1 * off; g.beginPath(); g.ellipse(x, y, r * 1.2, r * 0.7, 0, 0, Math.PI * 2); g.fillStyle = k ? C("#ffd3de") : P.cream; g.fill(); g.stroke(); }
        }
        if (s.pier) {   // the pier: planks out over the water, on posts
          side(g, x1, y1, w1, x2, y2, w2, -1, sw - 0.5, sw + 5.5, P.wood);
          g.strokeStyle = P.ink; g.lineWidth = Math.max(0.7, w1 * 0.006); g.beginPath();
          g.moveTo(x1 - w1 * (sw - 0.5), y1); g.lineTo(x1 - w1 * (sw + 5.5), y1);
          if (s.i === TT.pier[0]) { g.moveTo(x1 - w1 * (sw - 0.5), y1); g.lineTo(x1 - w1 * (sw + 5.5), y1); }
          g.stroke();
        }
      }
    }
    if (s.zone === "square") {   // the square's paving, with its cobbles
      pair(g, x1, y1, w1, x2, y2, w2, 1.14, 2.3, P.path[Math.floor(i / 3) % 2]);
      if (w1 > 30) { g.fillStyle = P.pathLine; const y = (y1 + y2) / 2, r = w1 * 0.025, h2 = Math.max(0.8, (y1 - y2) * 0.3); g.beginPath();
        for (let k = 0; k < 6; k++) { const sd = k % 2 ? 1 : -1, off = 1.25 + ((k >> 1) + (i % 2) * 0.5) * 0.33; g.rect(x1 + sd * w1 * off - r, y - h2 / 2, r * 2, h2); } g.fill(); }
    }
    else if (s.zone === "avenue") pair(g, x1, y1, w1, x2, y2, w2, 1.14, 1.75, P.path[Math.floor(i / 4) % 2]); // the avenue's cream paths
    else if (s.zone === "prom") { side(g, x1, y1, w1, x2, y2, w2, -1, 1.14, 1.75, P.path[Math.floor(i / 3) % 2]); side(g, x1, y1, w1, x2, y2, w2, 1, 1.14, 1.45, P.path[Math.floor(i / 3) % 2]); }
    groundBits(g, s, x1, y1, w1, x2, y2, w2);
    if (s.moat != null) moat(g, s, x1, y1, w1, x2, y2, w2);
    if (s.xrail) rails(g, x1, y1, w1, x2, y2, w2, W);
    if (s.bridge) { bridge(g, s, x1, y1, w1, x2, y2, w2); return; }
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, P.kerb[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, P.soft);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? P.paint : s.xrail ? P.wood : P.road[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    if (s.xrail) { for (const f of [0.25, 0.75]) { const y = lerp(y1, y2, f), th = Math.max(1.6, (y1 - y2) * 0.15); g.fillStyle = P.ink; g.fillRect(x1 - w1 * 1.2, y - th * 0.75, w1 * 2.4, th * 1.5); g.fillStyle = C("#c9a27a"); g.fillRect(x1 - w1 * 1.2, y - th * 0.4, w1 * 2.4, th * 0.8); } return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, P.paint);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, P.paint);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
  }

  // ---------- the things by the road: the town's buildings, and their live bits ----------
  let TT = (window.TRACKS || []).find((t) => t.id === "town") || null;
  const KITF = () => window.SCENE.kit;
  const BIG = new Set(["twgate", "twback", "twspeed", "twlight", "twcottage", "twbook", "twfair", "twclock", "twbakery", "twstation", "twmuseum", "twobs", "twmill", "twrail"]);
  const DASH = [3, 2], NODASH = [];
  let RAILING = null, PICKET = null, HEDGE = null, CWALL = null, PUFF = null, WWREF = null;
  function kits() {   // the promenade railing and the courtyard walls, in the season's colours
    PICKET = { kinds: ["twpicket"], W: 1400, h: 360, pw: 80, post: P.cream, cap: "round", capC: P.cream, every: 1, gap: 3, O: P.ink, rails: [[260, 34, P.cream, 0], [110, 30, P.cream, 0]] };
    HEDGE = { kinds: ["twhedge"], W: 1400, h: 420, d: 260, style: "hedge", face: P.leafD, top: P.leaf, dark: P.leafD, every: 0, gap: 4, O: P.ink,
      crown(g, st, sp, Pp, x1, y1, u1, x2, y2, u2, side, h1, h2, d1, d2, O, lw) {   // a row of round clipped tops, a light leaf on each
        g.beginPath();
        for (let k = 0; k < 2; k++) { const t = (k + 0.5) / 2, u = lerp(u1, u2, t), p = Pp(t, st.h), r = st.h * 0.28 * u; g.moveTo(p[0] + side * st.d * 0.4 * u + r, p[1]); g.arc(p[0] + side * st.d * 0.4 * u, p[1], r, 0, Math.PI * 2); }
        g.fillStyle = P.leaf; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
        if (h1 > 10) { g.beginPath(); for (let k = 0; k < 2; k++) { const t = (k + 0.5) / 2, u = lerp(u1, u2, t), p = Pp(t, st.h), r = st.h * 0.28 * u; g.moveTo(p[0] + side * st.d * 0.4 * u - r * 0.1, p[1] - r * 0.35); g.ellipse(p[0] + side * st.d * 0.4 * u - r * 0.3, p[1] - r * 0.35, r * 0.3, r * 0.16, -0.4, 0, Math.PI * 2); } g.fillStyle = P.leafL; g.fill(); }
      },
      tex(g, st, sp, Pp, u1, u2, h1) {   // leafy arcs on the face (a few flowers in spring and summer)
        if (h1 < 8) return; g.strokeStyle = P.leaf; g.lineWidth = Math.max(0.8, 30 * u1); g.beginPath();
        for (let k = 0; k < 4; k++) { const t = 0.12 + k * 0.22, hh = st.h * (0.25 + (k % 2) * 0.35), p = Pp(t, hh), r = 60 * u1; g.moveTo(p[0] - r, p[1]); g.quadraticCurveTo(p[0], p[1] - r, p[0] + r, p[1]); }
        g.stroke();
        if (!P.winter && P.season !== "autumn" && sp._seg % 3 === 0) { const p = Pp(0.5, st.h * 0.55), r = Math.max(1, 34 * u1); g.beginPath(); g.arc(p[0], p[1], r, 0, Math.PI * 2); g.fillStyle = P.season === "spring" ? C("#ffd3de") : C("#fffaf3"); g.fill(); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.6, r * 0.3); g.stroke(); }
      } };
    RAILING = { kinds: ["twrailing"], W: 1150, h: 330, pw: 64, post: P.cream, cap: "ball", capC: P.teal, every: 3, gap: 4, O: P.ink, rails: [[300, 30, P.cream, 0], [170, 22, P.cream, 0]] };
    CWALL = { kinds: ["twcwall"], W: 1400, h: 3500, d: 420, style: "stone", face: P.stone, top: P.stoneD, dark: P.stoneD, every: 0, gap: 4, O: P.ink,
      tex(g, st, sp, Pp, u1, u2, h1) {   // the town castle's brick dashes, a few per stretch
        if (h1 < 14) return; g.strokeStyle = P.brick; g.lineWidth = Math.max(0.8, 120 * u1 * 0.16); g.beginPath();
        for (let k = 0; k < 5; k++) { const a = hash(sp._seg, k), t = 0.1 + a * 0.65, hh = st.h * (0.12 + hash(sp._seg, k + 5) * 0.75), p = Pp(t, hh), q = Pp(Math.min(1, t + 0.2), hh); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }
        g.stroke();
        const quad = (ta, tb, ha, hb, fill) => { const a1 = Pp(ta, ha), a2 = Pp(tb, ha), a3 = Pp(tb, hb), a4 = Pp(ta, hb); g.beginPath(); g.moveTo(a1[0], a1[1]); g.lineTo(a2[0], a2[1]); g.lineTo(a3[0], a3[1]); g.lineTo(a4[0], a4[1]); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.8, 40 * u1); g.stroke(); };
        if (sp._seg % 4 === 1) {   // a castle banner (the gate's coral, a gold band), then a little arched window further along
          quad(0.3, 0.62, st.h * 0.62, st.h * 0.2, C("#f08a7a")); quad(0.3, 0.62, st.h * 0.4, st.h * 0.34, C("#f2c14e"));
        } else if (sp._seg % 4 === 3) quad(0.42, 0.56, st.h * 0.5, st.h * 0.3, C("#9a6e50"));
      },
      crown(g, st, sp, Pp, x1, y1, u1, x2, y2, u2, side, h1, h2, d1, d2, O, lw) {   // crenellations along the top, like the gate's
        const mh = 420; g.fillStyle = P.stone; g.strokeStyle = O; g.lineWidth = lw;
        for (let m = 0; m < 2; m++) { const a = m / 2 + 0.05, b = m / 2 + 0.3, p1 = Pp(a, st.h), p2 = Pp(b, st.h), p3 = Pp(b, st.h + mh), p4 = Pp(a, st.h + mh);
          g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.lineTo(p3[0], p3[1]); g.lineTo(p4[0], p4[1]); g.closePath(); g.fill(); g.stroke(); }
        g.beginPath(); g.moveTo(x1, y1 - h1); g.lineTo(x2, y2 - h2); g.moveTo(x1 + d1, y1 - h1); g.lineTo(x2 + d2, y2 - h2); g.stroke();
      } };
    PUFF = A.bake(60, 52, (c) => { c.beginPath(); c.arc(30, 28, 20, 0, Math.PI * 2); c.fillStyle = P.cream; c.fill(); c.strokeStyle = P.ink; c.globalAlpha = 0.4; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; });
  }
  const pieceU = (k, w) => w / TW.items[k].box[2];   // screen px per town unit for a piece drawn w wide
  const groundY = (k) => TW.items[k].box[1] + TW.items[k].box[3];   // the piece's ground line, in its own units
  function hands(g, x, y, r) {   // the clock tower's hands, the real time (Jaime loves a clock that tells the time)
    const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    const hand = (a, len, w, col) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
    hand(h / 12 * Math.PI * 2, r * 0.45, Math.max(1.2, r * 0.13), P.ink);
    hand(m / 60 * Math.PI * 2, r * 0.66, Math.max(1, r * 0.09), P.ink);
    if (r > 8) hand(s / 60 * Math.PI * 2, r * 0.7, Math.max(0.7, r * 0.04), C("#f08a7a"));
    g.beginPath(); g.arc(x, y, Math.max(1, r * 0.12), 0, Math.PI * 2); g.fillStyle = C("#f08a7a"); g.fill();
  }
  const halo = (g, x, y, r, col, a) => { g.globalAlpha = a; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.globalAlpha = 1; };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind, KIT = KITF();
    if (!RAILING) kits();
    if (k === "twrailing") return KIT.fence(g, sp, sx, sy, ww, clip, RAILING);
    if (k === "twpicket") return KIT.fence(g, sp, sx, sy, ww, clip, PICKET);
    if (k === "twhedge") { KIT.wall(g, sp, sx, sy, ww, clip, HEDGE); return true; }
    if (k === "twcwall") { if (KIT.wall(g, sp, sx, sy, ww, clip, CWALL) !== false) return true; return true; }
    if (k === "twchain" || k === "twbpost") return post(g, sp, sx, sy, ww, clip, k === "twchain");
    if (k === "twfl") { if (!FL.length || (P.winter && (sp.v || 0) % 6)) return true;   // (a snowman now and then, not a crowd)
      const f = FL[(sp.v || 0) % FL.length]; draw(SP[f], sx, sy, ww * (WWREF[f] || 1400) / 1400 * (sp.sc || 1), clip); return true; }
    if (!TW.items[k] || !SP[k]) return k.startsWith("tw");
    if (k === "twrail") return railBridge(g, sp, sx, sy, ww, clip, draw, SP, DPR);
    const a = BIG.has(k) ? KIT.fade(sp) : 1; if (a <= 0) return true;
    const w = ww * (sp.sc || 1);
    g.globalAlpha = a;
    if (k === "twboat") {   // bobbing at anchor, a gentle roll (never turned round)
      const bob = Math.sin(t * 1.6 + (sp.ph || 0)) * w * 0.02, r = Math.sin(t * 1.1 + (sp.ph || 0)) * 0.04;
      g.save(); g.translate(sx, sy); g.rotate(r); draw(SP[k], 0, -bob + w * 0.03, w, clip == null ? null : clip - sy); g.restore(); g.globalAlpha = 1; return true;
    }
    draw(SP[k], sx, sy, w, clip);
    if (w > 10 && sy - w * 2 < (clip == null ? 1e9 : clip)) {
      const u = pieceU(k, w), gy = groundY(k), cl = KIT.clipTo(g, clip);
      if (k === "twmill" && SP.twsails && TW.sailsAt) {   // the sails turn
        const hx = sx + TW.sailsAt[0] * u, hy = sy - (gy - TW.sailsAt[1]) * u, sw = 84 * u, im = A.pick(SP.twsails, sw * DPR);
        g.save(); g.translate(hx, hy); g.rotate(t * 0.6); g.drawImage(im, -sw / 2, -sw / 2, sw, sw); g.restore();
      } else if (k === "twclock" && TW.faceAt) hands(g, sx + TW.faceAt[0] * u, sy - (gy - TW.faceAt[1]) * u, TW.faceAt[2] * u * 0.86);
      else if (k === "twlamp") {
        if (sp.bun != null && TT) bunting(g, sp, sx, sy - (gy + 40) * u, u, gy);
        if (P.lit) halo(g, sx, sy - (gy + 34.5) * u, 7 * u, "#ffd98a", 0.22);
      }
      else if (k === "twxsig" && sp.xing && sp.xing.flash) {   // the crossing's two red lamps take turns
        const lit = mod(Math.floor(t * 2.6), 2), lx = sx + (lit ? 7.5 : -7.5) * u, ly = sy - (gy + 24) * u;
        halo(g, lx, ly, 8 * u, "#ff8a6a", 0.3); g.beginPath(); g.arc(lx, ly, 3.4 * u, 0, Math.PI * 2); g.fillStyle = "#ff5a4a"; g.fill();
      }
      if (cl) g.restore();
    }
    g.globalAlpha = 1;
    return true;
  }
  // bunting from this lamp to the next one along its side: a sagging string, little flags in the town's colours
  const FLAGC = ["#f08a7a", "#ffe08a", "#7cc9c0", "#fffdf8", "#93dca0"];
  function bunting(g, sp, x1, y1, u, gy) {
    const me = TT.segs[sp.seg].p1.screen, n = TT.segs[sp.bun % TT.N], Q = n.p1.screen;
    if (!Q.scale || n.p1.camera.z <= 0 || !me.scale) return;
    const u2 = u * Q.scale / me.scale, x2 = Q.x + sp.x * Q.w, y2 = Q.y - (gy + 40) * u2;
    if (Math.abs(x2 - x1) > 6000) return;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 9 * (u + u2) / 2;
    g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, my, x2, y2); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.6, 0.8 * u); g.stroke();
    const nf = 7;
    for (let f = 1; f < nf; f++) {
      const t = f / nf, a = 1 - t, x = a * a * x1 + 2 * a * t * mx + t * t * x2, y = a * a * y1 + 2 * a * t * my + t * t * y2, s = 3.2 * lerp(u, u2, t);
      if (s < 0.6) continue;
      g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.lineTo(x, y + s * 1.7); g.closePath();
      g.fillStyle = C(FLAGC[(sp.seg + f) % FLAGC.length]); g.fill(); g.lineWidth = Math.max(0.5, s * 0.22); g.stroke();
    }
  }
  // the drawbridge's chain posts at its outer end, the chains running up to the gate over the arch; the back bridge's posts
  function post(g, sp, sx, sy, ww, clip, chain) {
    const u = ww / 400, h = 1100 * u, w = Math.max(1, 150 * u), lw = Math.max(0.8, 26 * u);
    if (h < 1.5) return true;
    const cl = window.SCENE.kit.clipTo(g, clip);
    g.fillStyle = P.ink; g.fillRect(sx - w / 2 - lw / 2, sy - h - lw / 2, w + lw, h + lw / 2);
    g.fillStyle = P.woodD; g.fillRect(sx - w / 2, sy - h, w, h);
    g.beginPath(); g.arc(sx, sy - h, w * 0.62, 0, Math.PI * 2); g.fillStyle = chain ? P.iron : P.woodL; g.fill(); g.strokeStyle = P.ink; g.lineWidth = lw; g.stroke();
    if (chain && TT) {
      const gs = TT.segs[TT.gate], Q = gs.p1.screen;
      if (Q.scale && gs.p1.camera.z > 0) {
        const gx = Q.x + Q.w * Math.sign(sp.x) * (25 * K / 1300), gy = Q.y - 44 * K * Q.w / 1300, mx = (sx + gx) / 2, my = (sy - h + gy) / 2 + Math.abs(sy - h - gy) * 0.08;
        g.lineCap = "round";
        g.beginPath(); g.moveTo(sx, sy - h); g.quadraticCurveTo(mx, my, gx, gy); g.strokeStyle = P.ink; g.lineWidth = Math.max(1.2, 60 * u); g.stroke();
        g.setLineDash(DASH); g.strokeStyle = C("#b9c3cc"); g.lineWidth = Math.max(0.6, 32 * u); g.stroke(); g.setLineDash(NODASH);
      }
    }
    if (cl) g.restore();
    return true;
  }
  // the railway bridge: the embankment the line runs along (out of sight both ways), the stone span, the train on top
  function railBridge(g, sp, sx, sy, ww, clip, draw, SP, DPR) {
    const it = TW.items.twrail, u = ww / it.box[2], gy = groundY("twrail"), top = sy - (gy + 46) * u, cl = window.SCENE.kit.clipTo(g, clip);
    if (top < (clip == null ? 1e9 : clip)) {
      const e0 = 78 * u, e1 = 700 * u, lw = Math.max(0.8, 2 * u);
      g.fillStyle = P.hillN; g.strokeStyle = P.ink; g.lineWidth = lw;
      for (let sd = -1; sd <= 1; sd += 2) { g.beginPath(); g.moveTo(sx + sd * e0, sy); g.lineTo(sx + sd * e0, top + 7 * u); g.lineTo(sx + sd * e1, top + 7 * u); g.lineTo(sx + sd * e1, sy); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(sx + sd * e0, top + 7 * u); g.lineTo(sx + sd * e1, top + 7 * u); g.stroke();
        g.fillStyle = P.wood; g.fillRect(sd < 0 ? sx - e1 : sx + e0, top, e1 - e0, 7 * u); g.beginPath(); g.moveTo(sx + sd * e0, top); g.lineTo(sx + sd * e1, top); g.stroke(); g.fillStyle = P.hillN;
        // the bank's stone courses and a row of fence posts along the top
        g.strokeStyle = P.pathLine || P.ink; g.lineWidth = Math.max(0.8, 2.4 * u); g.beginPath();
        for (let r = 0; r < 4; r++) { const yy = top + 7 * u + (sy - top - 7 * u) * (r + 0.6) / 4.4; for (let c = 0; c < 9; c++) { const xx = sx + sd * (e0 + (c + (r % 2) * 0.5 + 0.3) * (e1 - e0) / 9.5); g.moveTo(xx, yy); g.lineTo(xx + sd * 22 * u, yy); } }
        g.stroke(); g.fillStyle = P.wood; g.strokeStyle = P.ink; g.lineWidth = lw;
        for (let c = 0; c < 10; c++) { const xx = sx + sd * (e0 + (c + 0.5) * (e1 - e0) / 10); g.beginPath(); g.rect(xx - 2.2 * u, top - 12 * u, 4.4 * u, 12 * u); g.fill(); g.stroke(); }
        g.fillStyle = P.hillN; }
    }
    draw(SP.twrail, sx, sy, ww, clip);
    const R = sp.rb;
    if (R && R.on && SP.xeng && SP.xcar && top < (clip == null ? 1e9 : clip)) {
      const pcs = [1.4, 1.108, 1.108], L = 3.716, wu = u / K;   // the toy train (Choo-Choo Circuit's own, js/tieins.js), sized like the crossing's
      let off = 0;
      for (let p = 0; p < 3; p++) {
        const len = pcs[p], cx = R.c + R.dir * (L / 2 - off - len / 2) * 1300, im = p ? SP.xcar[(p - 1) % 2] : SP.xeng, w = len * 1300 * wu, h = w * im[0].height / im[0].width, x = sx + cx * wu;
        off += len + 0.05;
        if (x + w < -50 || x - w > 5000) continue;
        g.save(); g.translate(x, top); if (R.dir < 0) g.scale(-1, 1); g.drawImage(A.pick(im, w * DPR), -w / 2, -h, w, h); g.restore();
      }
    }
    if (cl) g.restore();
    return true;
  }
  // the crossing train on the road (js/track-town.js crossing()): Choo-Choo Circuit's own engine and carriages
  function obstacle(g, o, sx, sy, s, clip, DPR, SP) {
    if (o.kind !== "xtrain" || !SP.xeng || !SP.xcar) return;
    const im = o.part ? SP.xcar[(o.part - 1) % 2] : SP.xeng, w = o.len * 1300 * s, h = w * im[0].height / im[0].width;
    if (sy - h > clip + 2 || w < 2) return;
    const t = performance.now() / 1000, bob = Math.abs(Math.sin(t * 13 + o.part)) * h * 0.012;
    g.save();
    if (sy > clip) { g.beginPath(); g.rect(sx - w, sy - h * 2, w * 2, clip - sy + h * 2); g.clip(); }
    g.fillStyle = "rgba(90,60,40,.16)"; g.beginPath(); g.ellipse(sx, sy, w * 0.5, Math.max(1, w * 0.03), 0, 0, Math.PI * 2); g.fill();
    g.translate(sx, sy - bob); if (o.dir < 0) g.scale(-1, 1);
    g.drawImage(A.pick(im, w * DPR), -w / 2, -h, w, h);
    if (!o.part && w > 30 && PUFF) for (let i = 0; i < 4; i++) {
      const a = mod(t * 1.5 + i * 0.25, 1), r = w * (0.035 + a * 0.06);
      g.globalAlpha = 0.85 * (1 - a); g.drawImage(PUFF, 0.28 * w - a * 0.4 * w - r, -0.88 * h - a * 0.55 * h - r, r * 2, r * 1.75); g.globalAlpha = 1;
    }
    g.restore();
  }

  // ---------- the season in the air: snowflakes, petals, leaves, dandelion fluff, rain, fireflies at night ----------
  const STILL = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
  const PT = Array.from({ length: 40 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 0.6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 2, ph: Math.random() * 6, c: i % 3 }));
  let fxLast = 0;
  function fx(g, o) {
    const now = performance.now() / 1000, dt = o.live && fxLast ? Math.min(0.05, now - fxLast) : 0; fxLast = now;
    const W = o.W, H = o.H, S = P.season, night = P.night, kind = P.rain ? "rain" : S === "winter" ? "snow" : S === "spring" ? "petal" : S === "autumn" ? "leaf" : night || P.dusk ? "fly" : "fluff";
    const n = STILL ? 0 : kind === "rain" ? 40 : kind === "snow" ? 34 : kind === "fly" ? 16 : kind === "fluff" ? 12 : 22;
    const u = H / 400, drift = (o.curve || 0) * 0.06 + (o.speed || 0) * 0.02;
    g.lineJoin = "round"; g.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const p = PT[i];
      if (kind === "rain") { p.y += dt * 1.6; p.x += dt * (-0.25 - drift); }
      else if (kind === "fly") { p.x += Math.sin(now * 0.6 + p.ph) * dt * 0.03; p.y += Math.cos(now * 0.5 + p.ph) * dt * 0.03; }
      else if (kind === "fluff") { p.x += dt * (0.05 - drift); p.y += Math.sin(now * 0.8 + p.ph) * dt * 0.02; }
      else { p.y += dt * (kind === "snow" ? 0.1 : 0.12) * p.r; p.x += dt * (Math.sin(now * 0.9 + p.ph) * 0.04 - drift); p.rot += p.vr * dt; }
      if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); } if (p.y < -0.06) p.y = 1.04;
      if (p.x < -0.05) p.x = 1.05; else if (p.x > 1.05) p.x = -0.05;
      const x = p.x * W, y = kind === "fly" ? H * (0.45 + p.y * 0.4) : p.y * H, s = u * p.r * 4;
      if (kind === "rain") { g.beginPath(); g.moveTo(x, y); g.lineTo(x - s * 0.35, y + s * 1.1); g.strokeStyle = night ? "#a9bcde" : "#6f8fb0"; g.lineWidth = Math.max(1, u * 1.5); g.stroke(); continue; }
      if (kind === "fly") {   // the town's firefly: a small dark beetle with a lit tail, blinking where it hovers
        const on = 0.5 + 0.5 * Math.sin(now * 2.2 + p.ph * 3); if (on < 0.15) continue;
        g.globalAlpha = 0.28 * on; g.beginPath(); g.arc(x, y + s * 0.5, s * 1.5, 0, Math.PI * 2); g.fillStyle = "#f2f0a0"; g.fill(); g.globalAlpha = 1;
        g.beginPath(); g.ellipse(x, y + s * 0.55, s * 0.45, s * 0.55, 0, 0, Math.PI * 2); g.fillStyle = "#f6f29a"; g.fill(); g.strokeStyle = "#3a2e28"; g.lineWidth = Math.max(0.5, s * 0.15); g.stroke();
        g.beginPath(); g.ellipse(x, y - s * 0.3, s * 0.42, s * 0.5, 0, 0, Math.PI * 2); g.fillStyle = "#3a2e28"; g.fill();
        continue;
      }
      g.save(); g.translate(x, y); g.rotate(p.rot);
      if (kind === "snow") {   // the town's six-armed flake: crossing bars with little forks
        g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s); g.moveTo(-s * 0.87, -s * 0.5); g.lineTo(s * 0.87, s * 0.5); g.moveTo(-s * 0.87, s * 0.5); g.lineTo(s * 0.87, -s * 0.5);
        g.strokeStyle = night ? "#6f7fa6" : "#9db4c8"; g.lineWidth = Math.max(1, s * 0.5); g.stroke(); g.strokeStyle = night ? "#e4eaf6" : "#fbfaf4"; g.lineWidth = Math.max(0.6, s * 0.24); g.stroke();
      } else if (kind === "petal") {
        g.beginPath(); g.moveTo(0, -s * 0.75); g.bezierCurveTo(s * 0.6, -s * 0.5, s * 0.5, s * 0.35, 0, s * 0.65); g.bezierCurveTo(-s * 0.5, s * 0.35, -s * 0.6, -s * 0.5, 0, -s * 0.75); g.closePath();
        g.fillStyle = C("#ffd3de"); g.fill(); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.6, s * 0.17); g.stroke();
      } else if (kind === "leaf") {
        g.beginPath(); for (let q = 0; q < 6; q++) { const a = q / 6 * Math.PI * 2, b = a + Math.PI / 6; g.lineTo(Math.cos(a) * s, Math.sin(a) * s); g.lineTo(Math.cos(b) * s * 0.45, Math.sin(b) * s * 0.45); } g.closePath();
        g.fillStyle = P.bits[p.c]; g.fill(); g.strokeStyle = P.ink; g.lineWidth = Math.max(0.6, s * 0.16); g.stroke();
      } else {   // a dandelion seed: a stalk and a fluffy head of fine cream spokes
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, s * 1.2); for (let q = 0; q < 7; q++) { const a = (-90 + (q - 3) * 26) * Math.PI / 180; g.moveTo(0, 0); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); }
        g.strokeStyle = P.ink; g.lineWidth = Math.max(0.8, s * 0.3); g.stroke(); g.strokeStyle = P.cream; g.lineWidth = Math.max(0.5, s * 0.15); g.stroke();
      }
      g.restore();
    }
  }

  // ---------- the menu card's little picture (if the baked card can't be read) ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      g.fillStyle = P.sky.top; g.fillRect(0, 0, w, h); g.fillStyle = P.hillF; g.fillRect(0, h * 0.42, w, h * 0.1);
      g.fillStyle = P.grass[0]; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = P.kerb[0]; g.beginPath(); g.moveTo(w * 0.44, h * 0.5); g.lineTo(w * 0.56, h * 0.5); g.lineTo(w * 0.95, h); g.lineTo(w * 0.05, h); g.fill();
      g.fillStyle = P.road[0]; g.beginPath(); g.moveTo(w * 0.455, h * 0.5); g.lineTo(w * 0.545, h * 0.5); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      if (SP.twgate && SP.twgate[0].width > 8) { const m = SP.twgate[0], gw = w * 0.5, gh = gw * m.height / m.width; g.drawImage(m, w * 0.25, h * 0.56 - gh, gw, gh); }
    }, 2);
  }
  function streets(T) {   // each street house stands its own half-width back from the kerb
    if (!T || !TW.items.twh0) return;
    for (const s of T.segs) for (const sp of s.sprites) if (/^twh\d/.test(sp.kind) && TW.items[sp.kind]) {
      if (sp._x0 == null) sp._x0 = sp.x;
      const half = TW.items[sp.kind].box[2] / 2 * K / 1300;
      sp.x = Math.sign(sp._x0) * (Math.abs(sp._x0) - 3.35 + 2.3 + half);
    }
  }
  function setTrack(T) { TT = T; if (!RAILING) kits(); streets(T); }
  READY.then(() => { kits(); });
  return { BOOST, bake(SP, WW) { WWREF = WW; bakeAll(SP, WW); kits(); streets(TT); }, warm, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card, TW, P };
})();
