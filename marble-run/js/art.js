/* Marble Run: the drawings, as SVG strings in board units (the board is 320 x 440). House style: flat fills, the
 * warm-brown outline #7a4e32, round joins, no gradients or glow.
 *
 * Look rule: every piece the player places is chunky honey wood or teal metal with a blue working edge and screw dots;
 * every fixed part is dark walnut with little brass bolts. The rooms stay calm and low-contrast so the marbles, bells and pieces
 * carry the colour (Jaime, 2026-12-28).
 */
window.MR_ART = (() => {
  "use strict";
  const HONEY = "#f2c98c", HONEY_D = "#dca866", TEAL = "#a6dcd2", TEAL_D = "#7fc2b6";
  const O = "#7a4e32", CREAM = "#fffaf3", BLUE = "#4f8fb0", BLUE_L = "#9cc7d9", WOOD = "#b07546", WOOD_L = "#c98e5c", GOLD = "#f0b94a";
  const f1 = (n) => Math.round(n * 10) / 10;
  const screw = (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.5" fill="${CREAM}" stroke="${O}" stroke-width="1.3"/><path d="M${f1(x - 1.3)} ${f1(y - 1.3)}L${f1(x + 1.3)} ${f1(y + 1.3)}" stroke="${O}" stroke-width="1" stroke-linecap="round"/>`;

  // ---------------------------------------------------------------- rooms (one per chapter)
  // Each room is a real little scene drawn in the house style, then laid behind the board at reduced strength
  // (one flat group opacity, no gradients) so the bells, marbles and pieces still carry the colour (Jaime, 2026-12-28).
  const ROOMS = {
    workshop: { wall: "#f4e4cc", far: "#e6cfae", bench: "#d9b083", benchFront: "#c69866", frame: "#b9824d", stud: "#e9c48f", name: "The Workshop", lantern: "#f2a65a" },
    clock: { wall: "#ebe4f1", far: "#d9cde6", bench: "#cbbcd9", benchFront: "#b6a5c8", frame: "#8f7ba9", stud: "#e7c870", name: "The Clock Tower", lantern: "#b18bd0" },
    saloon: { wall: "#f6dfc4", far: "#e8c6a0", bench: "#c98f5f", benchFront: "#b07a4c", frame: "#a8653a", stud: "#f0c55a", name: "The Saloon", lantern: "#e56f5c" },
  };
  const L = (w = 2.2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const SOFT = ".5";   // how strongly the scene shows behind the pieces
  // a jar on a shelf: glass with a lid and some sweets inside
  function jarProp(x, y, w, h, lid, sweets) {
    let m = "";
    sweets.forEach((c, i) => { const cx = x - w / 2 + 6 + (i * 7) % (w - 10), cy = y - 6 - Math.floor((i * 7) / (w - 10)) * 6; m += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="3.4" fill="${c}"/>`; });
    return `<rect x="${f1(x - w / 2)}" y="${f1(y - h)}" width="${w}" height="${h}" rx="5" fill="#eef6f6" ${L(2)}/>${m}` +
      `<rect x="${f1(x - w / 2 + 2)}" y="${f1(y - h - 6)}" width="${w - 4}" height="7" rx="2.5" fill="${lid}" ${L(2)}/><path d="M${f1(x - w / 2 + 5)} ${f1(y - h + 6)}V${f1(y - 8)}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  // a thin wall shelf in the wall's own soft tones (it must never look like a ledge the marble can use)
  const shelf = (x1, x2, y, c) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="4" rx="2" fill="${c}" opacity=".55"/>`;
  function room(id) {
    const R = ROOMS[id] || ROOMS.workshop;
    let s = `<rect x="-20" y="-20" width="360" height="480" fill="${R.wall}"/>`, d = "";
    if (id === "workshop") {
      // a pegboard of tools, a window onto a sunny sky, a shelf of jars of screws and marbles, a plan pinned up
      let holes = ""; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) holes += `<circle cx="${30 + c * 16}" cy="${84 + r * 16}" r="2" fill="#c99d6c"/>`;
      d += `<rect x="18" y="70" width="120" height="90" rx="6" fill="#e3c093" ${L()}/>${holes}` +
        // hammer, wrench, saw
        `<path d="M44 82V136" stroke="#b07546" stroke-width="6" stroke-linecap="round"/><path d="M44 82V136" ${L(1.6)} fill="none"/><rect x="32" y="80" width="24" height="11" rx="3" fill="#a9b4bf" ${L(2)}/>` +
        `<path d="M76 84l0 48" stroke="#a9b4bf" stroke-width="6" stroke-linecap="round"/><path d="M68 84a8 8 0 1 1 16 0l-4 1h-8z" fill="#a9b4bf" ${L(2)}/><circle cx="76" cy="134" r="5" fill="#a9b4bf" ${L(2)}/>` +
        `<path d="M98 86h22l6 4v40l-28 -6z" fill="#c6d0d8" ${L(2)}/><path d="M98 124l28 6" stroke="${O}" stroke-width="1" stroke-dasharray="2 2"/><rect x="92" y="82" width="10" height="20" rx="3" fill="#d9734f" ${L(2)}/>` +
        // the window
        `<rect x="190" y="70" width="104" height="92" rx="8" fill="#cfe7ef" ${L()}/><path d="M204 132q10 -14 26 -8q8 -12 24 -6q14 -2 16 10z" fill="#fffaf3" ${L(1.8)}/><circle cx="270" cy="96" r="11" fill="#ffe08a" ${L(1.8)}/>` +
        `<path d="M242 70V162M190 116H294" stroke="#c98e5c" stroke-width="6"/><rect x="190" y="70" width="104" height="92" rx="8" fill="none" ${L()}/>` +
        // shelf of jars
        shelf(176, 312, 248, "#c98e5c") + jarProp(196, 248, 26, 30, "#d9734f", ["#e0574b", "#3f7fc0", "#f3d56a", "#7cae6e", "#ef6f86"]) +
        jarProp(232, 248, 24, 24, "#4f8fb0", ["#a9b4bf", "#a9b4bf", "#a9b4bf", "#a9b4bf"]) + jarProp(268, 248, 28, 34, "#7cae6e", ["#f39a5b", "#9d82cf", "#e0574b", "#6fa8dc", "#f3d56a", "#4f9a5e"]) +
        // a plan of a marble run pinned up, and a ruler
        `<rect x="30" y="250" width="86" height="64" rx="3" fill="#dcebf3" ${L(2)}/><path d="M40 264l24 12l28 -6M44 296q16 -12 34 0q10 6 26 -2" fill="none" stroke="#7fa9c6" stroke-width="2.6" stroke-linecap="round"/><circle cx="72" cy="250" r="4" fill="#d9734f" ${L(1.6)}/>` +
        `<rect x="22" y="352" width="120" height="14" rx="2" fill="#b9cad8" ${L(2)}/><path d="M32 352v6M44 352v4M56 352v6M68 352v4M80 352v6M92 352v4M104 352v6M116 352v4M128 352v6" stroke="${O}" stroke-width="1.6"/>` +
        // wood floor boards under the bench
        `<path d="M-20 390H340" stroke="#e6cfae" stroke-width="3"/>`;
    } else if (id === "clock") {
      // inside the tower: a big cream clock face with a brass rim, solid gears turning, an arched window with stars
      const ticks = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, c = Math.cos(a), n = Math.sin(a); return `M${f1(160 + c * 74)} ${f1(214 + n * 74)}L${f1(160 + c * (i % 3 ? 82 : 86))} ${f1(214 + n * (i % 3 ? 82 : 86))}`; }).join("");
      d += gear(34, 368, 30, O, "#e7c870") + gear(300, 300, 22, O, "#c9b4ea") + gear(296, 92, 18, O, "#e7c870") + gear(26, 96, 16, O, "#c9b4ea") +
        
        `<circle cx="160" cy="214" r="104" fill="#e7c870" ${L(2.6)}/><circle cx="160" cy="214" r="94" fill="#fffaf0" ${L(2.2)}/><path d="${ticks}" stroke="${O}" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M160 214V150" stroke="#5f4a7a" stroke-width="3.6" stroke-linecap="round"/><path d="M160 214L194 232" stroke="#5f4a7a" stroke-width="4.4" stroke-linecap="round"/><circle cx="160" cy="214" r="8" fill="#e7c870" ${L(2)}/>` +
        // a pendulum below the face
        `<path d="M160 318V372" ${L(2.4)}/><circle cx="160" cy="382" r="13" fill="#e7c870" ${L(2.2)}/>` +
        // two arched windows with a night sky
        [[62, 36], [258, 36]].map(([x, y]) => `<path d="M${x - 18} ${y + 54}V${y + 16}a18 18 0 0 1 36 0V${y + 54}Z" fill="#6d6aa8" ${L(2.2)}/><circle cx="${x - 6}" cy="${y + 22}" r="2" fill="#fff6c0"/><circle cx="${x + 7}" cy="${y + 36}" r="1.6" fill="#fff6c0"/><path d="M${x + 4} ${y + 14}a7 7 0 1 0 6 9a6 6 0 1 1 -6 -9z" fill="#fff6c0"/>`).join("");
    } else if (id === "saloon") {
      // a Western sweet shop: star wallpaper, a shelf of candy and pickle jars, a wanted poster, a lucky horseshoe,
      // a lasso, and the swinging half-doors (no bar, no bottles)
      let stars = ""; for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) stars += `<path transform="translate(${20 + c * 70 + (r % 2) * 35} ${30 + r * 66}) scale(.55)" d="M0 -8L2.4 -2.6L8 -2.4L3.6 1.2L5 7L0 3.8L-5 7L-3.6 1.2L-8 -2.4L-2.4 -2.6Z" fill="#ecc9a0"/>`;
      s += stars;
      d += shelf(170, 312, 120, "#b0703f") + jarProp(190, 120, 26, 32, "#e56f5c", ["#ef6f86", "#fffaf3", "#ef6f86", "#f3d56a", "#ef6f86"]) +
        jarProp(226, 120, 26, 38, "#7cae6e", ["#8db86a", "#8db86a", "#8db86a", "#8db86a", "#8db86a", "#8db86a"]) + jarProp(262, 120, 24, 28, "#f0c55a", ["#e0574b", "#f39a5b", "#f3d56a", "#9d82cf"]) +
        jarProp(296, 120, 22, 24, "#4f8fb0", ["#c98e5c", "#c98e5c", "#c98e5c"]) +
        // wanted poster
        `<rect x="28" y="160" width="78" height="96" rx="3" fill="#fbecd0" ${L(2.2)}/><rect x="38" y="170" width="58" height="10" rx="2" fill="#c9583f"/><rect x="42" y="188" width="50" height="40" rx="3" fill="#f1d9b4" ${L(1.6)}/>` +
        `<path transform="translate(67 208) scale(1.4)" d="M0 -8L2.4 -2.6L8 -2.4L3.6 1.2L5 7L0 3.8L-5 7L-3.6 1.2L-8 -2.4L-2.4 -2.6Z" fill="#f0c55a" ${L(1.4)}/><path d="M42 238H92M48 246H86" stroke="#c9a57c" stroke-width="3" stroke-linecap="round"/><circle cx="67" cy="160" r="3.5" fill="#a9b4bf" ${L(1.4)}/>` +
        // horseshoe and lasso
        `<path d="M44 60a22 22 0 1 1 34 0l-7 -7a13 13 0 1 0 -20 0z" fill="#f0c55a" ${L(2.2)}/>${[[38, 44], [44, 30], [56, 24], [70, 30], [76, 44]].map(([a, b]) => `<circle cx="${a + 3}" cy="${b + 4}" r="1.6" fill="${O}"/>`).join("")}` +
        `<ellipse cx="270" cy="236" rx="26" ry="20" fill="none" stroke="#d7a86a" stroke-width="5"/><ellipse cx="270" cy="236" rx="18" ry="13" fill="none" stroke="#d7a86a" stroke-width="4"/><path d="M290 248q10 20 -2 40" fill="none" stroke="#d7a86a" stroke-width="4" stroke-linecap="round"/>` +
        // the swinging half-doors, low on the left
        // a doorway with the two swinging half-doors (batwing tops, a gap between them)
        `<path d="M16 420V296a8 8 0 0 1 8 -8h108a8 8 0 0 1 8 8V420" fill="#d8ad80" ${L(2.4)}/><path d="M28 420V300h96V420" fill="#f8e6c8" ${L(2)}/>` +
        `<path d="M34 420h84" stroke="#e8c69c" stroke-width="3"/><circle cx="96" cy="330" r="10" fill="#ffe08a" ${L(1.6)}/>` +
        `<path d="M30 336Q54 324 74 340V392H30Z" fill="#c98e5c" ${L(2.2)}/><path d="M122 336Q98 324 78 340V392H122Z" fill="#c98e5c" ${L(2.2)}/>` +
        `<path d="M38 352h28v30h-28zM86 352h28v30h-28z" fill="#b0703f" ${L(1.6)}/><circle cx="70" cy="368" r="2.2" fill="#f0c55a"/><circle cx="82" cy="368" r="2.2" fill="#f0c55a"/>`;
    }
    s += `<g opacity="${{ workshop: ".46", clock: ".42", saloon: ".5" }[id] || SOFT}">${d}</g>`;
    // the workbench along the bottom (the run ends here), with a little wood grain
    s += `<rect x="-20" y="420" width="360" height="40" fill="${R.benchFront}"/><rect x="-20" y="418" width="360" height="9" fill="${R.bench}" stroke="${O}" stroke-width="2"/>` +
      `<path d="M20 436q30 -4 60 0M150 444q40 -4 80 0M250 434q24 -3 50 0" fill="none" stroke="${R.bench}" stroke-width="2.4" stroke-linecap="round"/>`;
    if (id === "saloon") s += cactus(286, 418);
    return s;
  }
  function gear(cx, cy, r, stroke, fill) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a0 = (i / 10) * Math.PI * 2, a1 = a0 + Math.PI / 10, rr = r + 7;
      const p = (a, q) => `${f1(cx + Math.cos(a) * q)} ${f1(cy + Math.sin(a) * q)}`;
      d += (i ? "L" : "M") + p(a0, r) + "L" + p(a0 + 0.06, rr) + "L" + p(a1 - 0.06, rr) + "L" + p(a1, r);
    }
    return `<g><path d="${d}Z" fill="${fill}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${f1(r * 0.35)}" fill="none" stroke="${stroke}" stroke-width="4"/></g>`;
  }
  function cactus(x, y) {
    return `<g><path d="M${x - 6} ${y - 4}V${y - 34}a6 6 0 0 1 12 0V${y - 4}Z" fill="#8cc79a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M${x + 6} ${y - 18}h5a3 3 0 0 0 3 -3v-7a3 3 0 0 1 6 0v8a7 7 0 0 1 -7 7h-7" fill="#8cc79a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M${x - 11} ${y - 6}h22l-3 8h-16z" fill="#e7a07a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></g>`;
  }

  // ---------------------------------------------------------------- fixed parts (plain dark wood)
  function plank(x1, y1, x2, y2, w, fill, stroke = O, sw = 2.2) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
    return `<path d="M${f1(x1 + nx)} ${f1(y1 + ny)}L${f1(x2 + nx)} ${f1(y2 + ny)}A${w / 2} ${w / 2} 0 0 0 ${f1(x2 - nx)} ${f1(y2 - ny)}L${f1(x1 - nx)} ${f1(y1 - ny)}A${w / 2} ${w / 2} 0 0 0 ${f1(x1 + nx)} ${f1(y1 + ny)}Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  function fixed(f) {
    if (f.k === "peg") {
      // a bumper pin: a little wood plate screwed to the wall, a green rubber ring the marble bounces off
      // (ring edge = the collision radius in physics.js, 7) and a brass pin cap in the middle
      const x = f.x, y = f.y;
      return `<g class="peg">` +
        `<rect x="${x - 7.5}" y="${y - 7.5}" width="15" height="15" rx="3" transform="rotate(45 ${x} ${y})" fill="#8a5a3a" stroke="${O}" stroke-width="1.8"/>` +
        `<circle cx="${x}" cy="${y - 8.6}" r="1.3" fill="#e0b450"/><circle cx="${x}" cy="${y + 8.6}" r="1.3" fill="#e0b450"/>` +
        `<g class="peg-bump"><circle cx="${x}" cy="${y}" r="7" fill="#7cae6e" stroke="${O}" stroke-width="2"/>` +
        `<path d="M${x - 4.6} ${y - 2.2}A5 5 0 0 1 ${x - 1.4} ${y - 4.8}" fill="none" stroke="#b9dcae" stroke-width="1.5" stroke-linecap="round"/>` +
        `<circle cx="${x}" cy="${y}" r="3.3" fill="#e0b450" stroke="${O}" stroke-width="1.5"/><circle cx="${x - 1.1}" cy="${y - 1.2}" r="1" fill="#fff4cf"/></g></g>`;
    }
    // the wall-side end gets a little bracket when it touches the board's edge
    const dx = f.x2 - f.x1, dy = f.y2 - f.y1, len = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.floor(len / 46));
    let s = plank(f.x1, f.y1, f.x2, f.y2, 11, "#8a5a3a");
    for (let k = 0; k <= n; k++) { const u = n ? (0.12 + 0.76 * k / n) : 0.5; s += `<circle cx="${f1(f.x1 + dx * u)}" cy="${f1(f.y1 + dy * u)}" r="1.8" fill="#e0b450"/>`; }
    return `<g>${s}</g>`;
  }

  // ---------------------------------------------------------------- the dispenser
  function dispenser(d) {
    const x = d.x, y = d.y, BR = "#e0b450";
    const ms = (cx, cy) => [[-7, 3, "#e0574b"], [6, 2, "#7cae6e"], [-1, -6, "#3f7fc0"], [8, -7, "#f3d56a"]].map(([a, b, c]) => `<circle cx="${cx + a}" cy="${cy + b}" r="4.6" fill="${c}" stroke="${O}" stroke-width="1.3"/>`).join("");
    if (d.dir === 0) {
      // a round glass jar upside down over the drop point, with a brass neck and gate
      return `<g><path d="M${x - 22} ${y - 22}H${x + 22}V${y - 10}Q${x + 22} ${y - 2} ${x + 12} ${y - 2}H${x - 12}Q${x - 22} ${y - 2} ${x - 22} ${y - 10}Z" fill="#e6f2f4" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
        ms(x, y - 10) + `<path d="M${x - 16} ${y - 18}V${y - 9}" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` +
        `<rect x="${x - 25}" y="${y - 27}" width="50" height="7" rx="3.5" fill="${BR}" stroke="${O}" stroke-width="2.2"/>` +
        `<rect x="${x - 10}" y="${y - 3}" width="20" height="10" rx="3" fill="${BR}" stroke="${O}" stroke-width="2.2"/><circle cx="${x}" cy="${y + 2}" r="1.8" fill="${O}"/></g>`;
    }
    const m = d.dir < 0 ? `transform="translate(${2 * x} 0) scale(-1 1)"` : "";
    return `<g ${m}><rect x="${x - 26}" y="${y - 20}" width="44" height="36" rx="9" fill="#e6f2f4" stroke="${O}" stroke-width="2.2"/>${ms(x - 4, y - 2)}` +
      `<path d="M${x - 20} ${y - 14}V${y + 6}" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` +
      `<rect x="${x - 20}" y="${y - 26}" width="32" height="8" rx="3.5" fill="${BR}" stroke="${O}" stroke-width="2.2"/>` +
      `<rect x="${x + 12}" y="${y + 1}" width="16" height="14" rx="3" fill="${BR}" stroke="${O}" stroke-width="2.2"/></g>`;
  }

  // ---------------------------------------------------------------- bells and lanterns
  // a bell centred on its ring zone (x, y): hangs from a little wooden bracket above
  function bellShape(fill = GOLD) {
    return `<path d="M-13 13Q-13 -2 -8 -7Q-4 -11 0 -11Q4 -11 8 -7Q13 -2 13 13Q16.5 14.5 16.5 17.5L-16.5 17.5Q-16.5 14.5 -13 13Z" fill="${fill}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M-6.5 2Q-6 -4.5 -1.8 -6.5" fill="none" stroke="#fff4d6" stroke-width="2.6" stroke-linecap="round"/>` +
      `<circle cx="0" cy="20.5" r="3.8" fill="#c9864a" stroke="${O}" stroke-width="1.8"/><circle cx="0" cy="-12.6" r="3" fill="${fill}" stroke="${O}" stroke-width="1.8"/>`;
  }
  function bell(b, i, num) {
    const x = b.x, y = b.y;
    // hung from a little brass hook screwed into the wall
    return `<g class="bell" data-i="${i}"><path d="M${x} ${y - 27}V${y - 15}" stroke="${O}" stroke-width="2"/>` +
      `<circle cx="${x}" cy="${y - 31}" r="4.2" fill="${WOOD}" stroke="${O}" stroke-width="1.8"/><path d="M${x} ${y - 31}V${y - 26}q0 3 3 3" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>` +
      `<g class="bell-swing" style="transform-origin:${x}px ${y - 14}px"><g transform="translate(${x} ${y})">${bellShape()}</g></g>` +
      `<g class="bell-tick" transform="translate(${x + 15} ${y + 15})"><circle r="6.5" fill="#8fdc9a" stroke="${O}" stroke-width="1.8"/><path d="M-3 0l2 2.4l4 -4.4" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>` +
      (num ? `<text x="${x}" y="${y + 9}" text-anchor="middle" font-size="10" font-weight="600" fill="${O}">${num}</text>` : "") + `</g>`;
  }
  function lantern(l, i, rm) {
    const x = l.x, y = l.y + 4, c = (ROOMS[rm] || ROOMS.workshop).lantern;
    return `<g class="lantern" data-i="${i}"><path d="M${x} 9V${y - 15}" stroke="${O}" stroke-width="1.6"/>` +
      `<circle class="lantern-halo" cx="${x}" cy="${y}" r="24" fill="#fff1b0"/>` +
      `<rect x="${x - 7}" y="${y - 17}" width="14" height="5" rx="2" fill="#5f4a3a" stroke="${O}" stroke-width="1.6"/>` +
      `<path class="lantern-paper" d="M${x - 12} ${y - 12}H${x + 12}Q${x + 17} ${y} ${x + 12} ${y + 12}H${x - 12}Q${x - 17} ${y} ${x - 12} ${y - 12}Z" fill="${c}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path class="lantern-glass" d="M${x - 5} ${y - 11}Q${x - 8} ${y} ${x - 5} ${y + 11}H${x + 5}Q${x + 8} ${y} ${x + 5} ${y - 11}Z" fill="#f6eedd" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path class="lantern-flame" d="M${x} ${y - 5}q4 5 0 9q-4 -4 0 -9z" fill="#f2a64a"/>` +
      `<rect x="${x - 7}" y="${y + 11}" width="14" height="5" rx="2" fill="#5f4a3a" stroke="${O}" stroke-width="1.6"/><path d="M${x} ${y + 16}v6" stroke="${c}" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  // the string the lanterns hang from, with little paper flags in the room's colour
  function garland(rm) {
    const c = (ROOMS[rm] || ROOMS.workshop).lantern;
    let flags = ""; for (let k = 0; k < 9; k++) { const x = 22 + k * 35, y = 6 + Math.sin((x / 320) * Math.PI) * 5; flags += `<path d="M${f1(x - 5)} ${f1(y)}L${f1(x + 5)} ${f1(y)}L${f1(x)} ${f1(y + 8)}Z" fill="${k % 2 ? c : "#fffaf3"}" stroke="${O}" stroke-width="1.3" stroke-linejoin="round" opacity=".85"/>`; }
    return `<path d="M-4 4Q160 18 324 4" fill="none" stroke="${O}" stroke-width="1.5"/>${flags}`;
  }

  // ---------------------------------------------------------------- the pieces (cream, a blue working edge, two screws)
  // drawn at the cell centre (0, 0) for turn 0; the caller rotates by 45 * turns (seesaw and lift draw their own state)
  const COIL = "M-9 9L9 5L-9 1L9 -3L-9 -7";
  function piece(k, o = {}) {
    const t = o.rot | 0;
    switch (k) {
      case "ramp":
        return `<g transform="rotate(${t * 45})"><rect x="-42" y="-5" width="84" height="14" rx="6" fill="${HONEY}" stroke="${O}" stroke-width="2.4"/>` +
          `<path d="M-40 5.5H40" stroke="${HONEY_D}" stroke-width="3.4"/><path d="M-14 1.5q8 -2 16 0M10 1.5q6 -1.6 12 0" fill="none" stroke="${HONEY_D}" stroke-width="1.6" stroke-linecap="round"/>` +
          `<rect x="-42" y="-5" width="84" height="14" rx="6" fill="none" stroke="${O}" stroke-width="2.4"/>` +
          `<path d="M-38 -4.4H38" stroke="${BLUE}" stroke-width="3.4" stroke-linecap="round"/>${screw(-31, 1.5)}${screw(31, 1.5)}</g>`;
      case "chute": {
        // the quarter-pipe band: inner edge radius 56 around (28,-28), 9 thick outside it
        const inner = "M-28 -28A56 56 0 0 0 28 28", band = "M-28 -28A56 56 0 0 0 28 28L28 40A68 68 0 0 1 -40 -28Z";
        return `<g transform="rotate(${t * 45})"><path d="${band}" fill="${TEAL}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-36 -28A64 64 0 0 0 28 36" fill="none" stroke="${TEAL_D}" stroke-width="3"/>` +
          `<path d="${inner}" fill="none" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/>${screw(-22, 12)}${screw(14, 28)}</g>`;
      }
      case "spring": {
        const sq = o.squash || 0;   // 0..1: the coil pressed down a moment after a launch
        return `<g transform="rotate(${t * 45})"><rect x="-16" y="8" width="32" height="11" rx="4" fill="${HONEY}" stroke="${O}" stroke-width="2.4"/>${screw(-9, 13.5)}${screw(9, 13.5)}` +
          `<g transform="translate(0 ${f1(8)}) scale(1 ${f1(1 - sq * 0.45)}) translate(0 ${f1(-8)})"><path d="${COIL}" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 1)"/>` +
          `<path d="${COIL}" fill="none" stroke="#e86a5a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 1)"/></g>` +
          `<rect x="-14" y="${f1(-14 + sq * 6)}" width="28" height="8" rx="3.5" fill="${BLUE}" stroke="${O}" stroke-width="2.2"/></g>`;
      }
      case "funnel":
        return `<g><path d="M-39 -28H39L9 10V25H-9V10Z" fill="${TEAL}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-9 12H9" stroke="${TEAL_D}" stroke-width="3"/>` +
          `<path d="M-37 -27H37" stroke="${BLUE}" stroke-width="3.4" stroke-linecap="round"/><path d="M-26 -16H26" stroke="#d9f0ec" stroke-width="2.4" stroke-linecap="round"/>${screw(-24, -20)}${screw(24, -20)}</g>`;
      case "fan": {
        // a little desk fan; it blows to the right at turn 0. Its breeze is drawn as the exact rectangle where it
        // pushes (MR_PHYS.FAN): a marble touching the pale box is blown along it, evenly all across, so what you see
        // is what it does. Brighter while the fan is picked or being dragged (o.live) and while it blows (o.blowing).
        const spin = o.blowing ? " mr-spin-fast" : "", F = (window.MR_PHYS && window.MR_PHYS.FAN) || { S0: 16, LEN: 112, HW: 26 };
        const x0 = F.S0, x1 = F.S0 + F.LEN, hw = F.HW, fo = o.blowing ? 0.42 : o.live ? 0.32 : 0.24;
        const flow = [-hw / 2, 0, hw / 2].map((y) => `M${x0 + 8} ${y}H${x1 - 22}`).join("");
        // still arrowheads at the far end, in every state, so the push's direction shows even when the fan is idle
        const heads = [-hw / 2, 0, hw / 2].map((y) => `M${x1 - 19} ${y - 6}L${x1 - 11} ${y}L${x1 - 19} ${y + 6}`).join("");
        return `<g transform="rotate(${t * 45})"><g class="breeze${o.blowing ? " on" : ""}${o.live ? " live" : ""}">` +
          `<rect x="${x0}" y="${-hw}" width="${F.LEN}" height="${2 * hw}" rx="9" fill="${BLUE_L}" fill-opacity="${fo}" stroke="${BLUE}" stroke-width="${o.live ? 2.2 : 1.8}" stroke-dasharray="7 5" stroke-opacity="${o.live || o.blowing ? 0.95 : 0.7}"/>` +
          `<path class="bz-flow" d="${flow}" fill="none" stroke="${BLUE}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="10 8" opacity="${o.live || o.blowing ? 0.75 : 0.5}"/>` +
          `<path d="${heads}" fill="none" stroke="${BLUE}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="${o.live || o.blowing ? 0.9 : 0.7}"/></g>` +
          `<rect x="-17" y="-16" width="11" height="32" rx="4" fill="${HONEY}" stroke="${O}" stroke-width="2.2"/>` +
          `<circle cx="2" cy="0" r="16" fill="#bfe6d2" stroke="${O}" stroke-width="2.4"/><circle cx="2" cy="0" r="11.5" fill="${CREAM}" stroke="${O}" stroke-width="1.4"/>` +
          `<g class="mr-blades${spin}" style="transform-origin:2px 0px"><path d="M2 0Q-4 -12 4 -13Q7 -7 2 0ZM2 0Q14 -4 13 4Q7 5 2 0ZM2 0Q-2 12 -8 6Q-5 1 2 0Z" fill="${BLUE}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/></g>` +
          `<circle cx="2" cy="0" r="3" fill="${GOLD}" stroke="${O}" stroke-width="1.5"/><path d="M15 -9V9" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/>${screw(-11, -8)}${screw(-11, 8)}</g>`;
      }
      case "seesaw": {
        // o.tilt: -1 left end low, +1 right end low; o.ang: the drawn angle (animated); o.held: the green marble on
        const ang = o.ang !== undefined ? o.ang : (o.tilt < 0 ? -19 : 19);
        const g = o.held ? `<g transform="translate(${o.tilt < 0 ? -32 : 32} -15)">${marble("green", 0)}</g>` : "";
        return `<g><path d="M0 4L12 23H-12Z" fill="${TEAL}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>${screw(0, 15)}` +
          `<g transform="translate(0 4) rotate(${f1(ang)})"><rect x="-42" y="-5" width="84" height="12" rx="5" fill="${HONEY}" stroke="${O}" stroke-width="2.4"/><path d="M-40 4.5H40" stroke="${HONEY_D}" stroke-width="2.6"/>` +
          `<path d="M-38 -4.6H38" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/><path d="M-41 -5V-12M41 -5V-12" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>${g}</g>` +
          `<circle cx="0" cy="4" r="3" fill="${GOLD}" stroke="${O}" stroke-width="1.5"/></g>`;
      }
      case "lift": {
        // a rope lift: two thin posts up 128, a pulley wheel on top, and a cowboy boot (saloon) or bucket that rides up
        const side = o.side || 1, ride = o.ride || 0, by = f1(-ride * 120), boot = o.boot;
        const tipArrow = `<path d="M${10 * side} -146q${14 * side} -6 ${22 * side} 4" fill="none" stroke="${BLUE}" stroke-width="2.6" stroke-linecap="round"/><path d="M${30 * side} -146l${2 * side} 7l${-7 * side} -1" fill="none" stroke="${BLUE}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
        let cup;
        if (boot) {
          cup = `<g transform="scale(${side} 1)"><path d="M-14 -18H8L9 2Q18 4 22 10Q24 15 19 16H-14Q-16 4 -14 -18Z" fill="#d9a066" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
            `<path d="M-14 -15H8" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/><path d="M-9 -6q4 6 0 12M-3 -6q4 6 0 12" fill="none" stroke="#fff1d6" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2 2.4"/><path d="M-1 -1l3 3l3 -3l-3 -3z" fill="${GOLD}"/>` +
            `<path d="M-14 16v3h9v-3" fill="${WOOD}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
        } else {
          cup = `<path d="M-18 -14H18L15 16H-15Z" fill="${CREAM}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-17 -13H17" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/>${screw(-9, 6)}${screw(9, 6)}`;
        }
        return `<g><path d="M-23 20V-134M23 20V-134" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M-23 20V-134M23 20V-134" stroke="${HONEY}" stroke-width="3.6" stroke-linecap="round"/>` +
          `<path d="M0 -136V${f1(by - 16)}" stroke="${O}" stroke-width="1.8"/>` +
          `<circle cx="0" cy="-136" r="8" fill="${CREAM}" stroke="${O}" stroke-width="2.2"/><circle cx="0" cy="-136" r="2.4" fill="${BLUE}"/>${tipArrow}` +
          `<rect x="-28" y="17" width="56" height="9" rx="3.5" fill="${HONEY}" stroke="${O}" stroke-width="2.4"/>` +
          `<g transform="translate(0 ${by})">${cup}</g></g>`;
      }
    }
    return "";
  }
  // a small picture of a piece for the tray and the cards (fits a 64 x 64 box centred at 0,0)
  function icon(k, boot) {
    switch (k) {
      case "ramp": return `<g transform="scale(.62) rotate(-20)">${piece("ramp")}</g>`;
      case "chute": return `<g transform="translate(-2 -2) scale(.66)">${piece("chute")}</g>`;
      case "spring": return `<g transform="scale(1.15)">${piece("spring")}</g>`;
      case "funnel": return `<g transform="scale(.72)">${piece("funnel")}</g>`;
      case "fan": return `<g transform="translate(-4 0) scale(.95)"><g transform="scale(1)">${piece("fan").replace(/<g class="breeze[^]*?<\/g>/, "")}</g></g>`;
      case "seesaw": return `<g transform="translate(0 -4) scale(.66)">${piece("seesaw", { tilt: -1, held: true })}</g>`;
      case "lift": return `<g transform="translate(0 20) scale(.36)">${piece("lift", { side: 1, boot })}</g>`;
    }
    return "";
  }

  // ---------------------------------------------------------------- marbles (flat shapes, one highlight dot)
  // spin: the pattern's turn in degrees (the marble rolls); the highlight stays put
  const MARBLES = [
    { id: "ruby", name: "Cherry Red", at: 0 },
    { id: "blueeye", name: "Blue Cat\u2019s\u2011Eye", at: 3 },
    { id: "jupiter", name: "Little Jupiter", at: 6 },
    { id: "greeneye", name: "Green Cat\u2019s\u2011Eye", at: 9 },
    { id: "mint", name: "Peppermint Swirl", at: 12 },
    { id: "earth", name: "Tiny Earth", at: 15 },
    { id: "sunset", name: "Sunset Bands", at: 18 },
    { id: "ringed", name: "Ringed Planet", at: 21 },
    { id: "galaxy", name: "Starry Night", at: 24 },
  ];
  let mid = 0;
  function marble(skin, spin = 0, r = 10) {
    const id = "mc" + (++mid), k = r / 9;
    let fill = "#e0574b", pat = "";
    switch (skin) {
      case "green": fill = "#7cae6e"; break;
      case "blueeye": fill = "#dceff6"; pat = `<path d="M-10 1Q-4 -6 0 0Q4 6 10 -1Q4 4 0 1Q-5 -4 -10 1Z" fill="#3f7fc0"/><path d="M-6 -1Q-2 -3 0 0Q2 3 6 1" fill="none" stroke="#8cc3ec" stroke-width="1.4" stroke-linecap="round"/>`; break;
      case "greeneye": fill = "#e5f4df"; pat = `<path d="M-1 -10Q6 -4 0 0Q-6 4 1 10Q-4 4 -1 0Q4 -5 -1 -10Z" fill="#4f9a5e"/><path d="M-2 -6Q2 -3 0 0Q-2 3 2 6" fill="none" stroke="#f3d56a" stroke-width="1.4" stroke-linecap="round"/>`; break;
      case "jupiter": fill = "#f6d9b0"; pat = `<path d="M-10 -4Q0 -1 10 -5V-1Q0 3 -10 0Z" fill="#d98b5a"/><path d="M-10 3Q0 6 10 2V5Q0 9 -10 6Z" fill="#e8b07c"/><path d="M-10 -8Q0 -6 10 -9V-7Q0 -4 -10 -6Z" fill="#e8b07c"/><ellipse cx="3.5" cy="3.4" rx="2.4" ry="1.4" fill="#c4583f"/>`; break;
      case "mint": fill = "#fffaf6"; pat = [0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M0 0Q6 -2 7 -8Q10 -3 6 2Q3 4 0 0Z" fill="#ef6f86"/>`).join(""); break;
      case "earth": fill = "#6fa8dc"; pat = `<path d="M-6 -7Q-1 -9 1 -5Q-1 -2 -5 -2Q-8 -3 -6 -7Z M2 1Q7 -1 8 4Q5 8 1 6Q0 3 2 1Z M-8 3Q-5 2 -4 5Q-6 7 -8 6Z" fill="#7cc46a"/><path d="M-4 -9Q0 -10 4 -9" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`; break;
      case "sunset": fill = "#ffd46a"; pat = `<path d="M-10 0Q0 -3 10 0V4Q0 1 -10 4Z" fill="#f39a5b"/><path d="M-10 4Q0 1 10 4V10H-10Z" fill="#e9738a"/>`; break;
      case "ringed": fill = "#c9b4ea"; pat = `<path d="M-11 2Q0 -6 11 -3L11 0Q0 -3 -11 5Z" fill="#f3d56a"/><circle cx="-3" cy="-4" r="1.6" fill="#ab92d6"/><circle cx="3" cy="5" r="1.2" fill="#ab92d6"/>`; break;
      case "galaxy": fill = "#3d4a7a"; pat = `<path d="M0 0Q5 -1 6 -5Q8 1 2 3Q-4 4 -6 -1Q-4 3 0 0Z" fill="#8d9ad6"/><circle cx="-5" cy="-5" r="1" fill="#fff"/><circle cx="5" cy="5" r="1.1" fill="#fff6c0"/><circle cx="-2" cy="6" r=".8" fill="#fff"/><circle cx="6" cy="-1" r=".7" fill="#fff"/>`; break;
    }
    const inner = pat ? `<clipPath id="${id}"><circle r="8.6"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(${f1(spin)})">${pat}</g></g>` : "";
    return `<g transform="scale(${f1(k)})"><circle r="9" fill="${fill}"/>${inner}<path d="M5.6 3.4A6.6 6.6 0 0 1 1.2 6.4" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".55"/><circle r="9" fill="none" stroke="${O}" stroke-width="1.8"/><circle cx="-3.2" cy="-3.6" r="2.3" fill="#fff" opacity=".92"/></g>`;
  }

  // a small marble jar (the menu button and the jar sheet's header)
  function jar(skins) {
    const pos = [[-9, 12], [3, 13], [14, 10], [-4, 2], [9, 1], [-12, -4], [2, -8]];
    let m = "";
    skins.slice(0, pos.length).forEach((s, i) => { m += `<g transform="translate(${pos[i][0]} ${pos[i][1]})">${marble(s, i * 40, 6)}</g>`; });
    return `<g><path d="M-18 -16H18V16Q18 23 11 23H-11Q-18 23 -18 16Z" fill="#eef6f8" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>${m}` +
      `<path d="M-18 -16H18V16Q18 23 11 23H-11Q-18 23 -18 16Z" fill="none" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<rect x="-20" y="-24" width="40" height="9" rx="3" fill="${WOOD_L}" stroke="${O}" stroke-width="2.2"/><path d="M-13 -6V10" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></g>`;
  }

  // the gold star (bonus) and a sparkle
  function star(r = 10, fill = "#ffd45e") {
    let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; d += (i ? "L" : "M") + f1(q * Math.cos(a)) + " " + f1(q * Math.sin(a)); }
    return `<path d="${d}Z" fill="${fill}" stroke="${O}" stroke-width="${f1(Math.max(1.4, r * 0.16))}" stroke-linejoin="round"/>`;
  }
  const sparkle = (s = 1) => `<path transform="scale(${s})" d="M0 -7L1.8 -1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8 -1.8Z" fill="#fff3b0" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`;
  const note = () => `<path d="M0 0V-12L7 -14V-3" fill="none" stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="-2.6" cy="0.6" rx="3.2" ry="2.5" fill="${O}"/><ellipse cx="4.4" cy="-1.6" rx="3.2" ry="2.5" fill="${O}"/>`;

  // ---------------------------------------------------------------- the iPad workshop (iPad wave 1, 2026-12-31)
  // On an iPad the level menu stands in a fuller workshop, drawn in screen px behind the page: oak floorboards, a
  // workbench along the bottom (a half-built run on its stand, the marble jar, two loose marbles, a mallet, a pot plant,
  // a crate of spare pieces on the low shelf) and, between the run and the jar, a pegboard of tools on the wall. Sideways
  // the bookcase stands left of the menu, and a short bench (the run and the jar) and the grandfather clock right of it.
  // Upright nothing is drawn higher than o.top (the menu's foot); everything stands on a surface.
  // o: { land, top, left, right (the menu's edges), skins (the open marbles) }.
  function workshop(W, H, o) {
    const P = window.HOUSE_PROPS, land = !!o.land, floorY = H - (land ? 70 : 84), OAK = "#c48e58", OAK_D = "#a8743f", OAK_L = "#d8a874", WAL = "#8a5a3a";
    const STEEL = "#b9c3c8", STEEL_D = "#97a3aa", LW = `stroke="${O}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
    let s = "";
    // the floor: oak boards with seams, a skirting board on the wall
    s += `<rect x="-5" y="${floorY - 14}" width="${W + 10}" height="16" fill="#b07a4a" ${LW}/>`;
    s += `<rect x="-5" y="${floorY}" width="${W + 10}" height="${H - floorY + 5}" fill="#d2a26c" ${LW}/>`;
    for (let i = 0; i < 3; i++) { const y = floorY + 24 + i * 26; s += `<path d="M0 ${y}H${W}" stroke="#b9875a" stroke-width="2"/>`; for (let x = (i % 2) * 90 + 40; x < W; x += 180) s += `<path d="M${x} ${y - 26}V${y}" stroke="#b9875a" stroke-width="2"/>`; }
    // where the bench goes: upright, right along the bottom under the menu; sideways, beside the menu on the right,
    // with the bookcase on the left and the grandfather clock at the right-hand end
    let x0, x1, bh, top;
    if (land) {
      // the tall furniture together on the left (the bookcase about 0.68 of its size wide, the clock about 66 px), the
      // bench on the right; a narrow screen keeps the bookcase left and the clock right, with no bench
      const L = o.left, R = W - o.right, both = L >= 200 && R >= 200;
      if (P && both) {
        const bs = Math.min(220, (L - 66 - 40) / 0.68), bw = bs * 0.68, gap = Math.max(12, (L - bw - 66) / 3);
        s += P.svg("bookcase", { x: gap + bw / 2, y: floorY + 4, size: bs }) + P.svg("grandfather-clock", { x: gap * 2 + bw + 33, y: floorY + 4, size: 270 });
      } else {
        if (P && L >= 120) s += P.svg("bookcase", { x: L / 2, y: floorY + 4, size: Math.min(240, (L - 24) / 0.68) });
        if (P && R >= 90) s += P.svg("grandfather-clock", { x: W - R / 2, y: floorY + 4, size: 270 });
        return s;
      }
      x0 = o.right + 18; x1 = W - 22; bh = 104; top = 90;
    } else {
      x0 = 40; x1 = W - 40; top = o.top;
      const room = floorY - top;
      if (room < (W < 500 ? 100 : 120)) return s;
      bh = Math.round(Math.min(W < 500 ? 96 : 132, Math.max(W < 500 ? 58 : 0, room * 0.44)));
    }
    const bt = floorY - bh, up = bt - top - 10, span = x1 - x0;   // up: the height free above the bench top
    // ---- the bench: legs and a low shelf, a crate of spare pieces on it, an apron, a thick oak top
    const legW = 22, lx0 = x0 + 14, lx1 = x1 - 14 - legW, ap = bt + 16, sh = floorY - 34;
    s += `<rect x="${lx0}" y="${ap}" width="${legW}" height="${floorY - ap + 2}" fill="${OAK_D}" ${LW}/><rect x="${lx1}" y="${ap}" width="${legW}" height="${floorY - ap + 2}" fill="${OAK_D}" ${LW}/>`;
    s += `<path d="M${lx0 + 7} ${ap + 6}V${floorY - 4}M${lx1 + 7} ${ap + 6}V${floorY - 4}" stroke="${WAL}" stroke-width="2.4" opacity=".55"/>`;
    const cw = Math.min(140, (lx1 - lx0 - legW) * (land ? 0.62 : 0.3)), cx = lx0 + legW + 14 + cw / 2, ch = Math.min(38, sh - ap - 48);
    if (ch > 22) {
      s += `<g transform="translate(${f1(cx - cw * 0.12)} ${f1(sh - ch)}) rotate(-22) scale(${f1(cw / 165)})">${piece("ramp")}</g><g transform="translate(${f1(cx + cw * 0.18)} ${f1(sh - ch - 2)}) rotate(14) scale(${f1(cw / 165)})">${piece("ramp")}</g>`;
      s += `<rect x="${f1(cx - cw / 2)}" y="${f1(sh - ch)}" width="${f1(cw)}" height="${f1(ch)}" rx="3" fill="${OAK_L}" ${LW}/>`;
      s += `<path d="M${f1(cx - cw / 2 + 4)} ${f1(sh - ch / 2)}H${f1(cx + cw / 2 - 4)}" stroke="${OAK_D}" stroke-width="2.4"/>`;
      s += `<path d="M${f1(cx - cw / 2 + 10)} ${f1(sh - ch + 4)}V${f1(sh - 4)}M${f1(cx + cw / 2 - 10)} ${f1(sh - ch + 4)}V${f1(sh - 4)}" stroke="${OAK_D}" stroke-width="2.4"/>`;
    }
    s += `<rect x="${lx0 - 4}" y="${sh}" width="${lx1 - lx0 + legW + 8}" height="12" rx="3" fill="${OAK}" ${LW}/>`;
    s += `<rect x="${x0 + 8}" y="${ap - 2}" width="${span - 16}" height="24" fill="${OAK_D}" ${LW}/>`;
    (land ? [0.5] : [0.3, 0.7]).forEach((t) => { const dx = x0 + span * t, dw = Math.min(104, span * 0.5); s += `<rect x="${f1(dx - dw / 2)}" y="${ap + 2}" width="${f1(dw)}" height="15" rx="3" fill="${OAK}" stroke="${O}" stroke-width="2"/><circle cx="${f1(dx)}" cy="${ap + 9.5}" r="3.6" fill="${GOLD}" stroke="${O}" stroke-width="1.6"/>`; });
    s += `<rect x="${x0}" y="${bt}" width="${span}" height="18" rx="4" fill="${OAK}" ${LW}/><path d="M${x0 + 6} ${bt + 5}H${x1 - 6}" stroke="${OAK_L}" stroke-width="3.4" stroke-linecap="round"/>`;
    // ---- on the bench
    // the half-built run: a walnut stand with two posts, a funnel on top and two honey ramps zig-zagging down, a marble on its way
    const run = (bx, k) => `<g transform="translate(${f1(bx)} ${bt}) scale(${f1(k)})">` +
      `<rect x="-62" y="-12" width="124" height="12" rx="3" fill="${WAL}" ${LW}/>` +
      `<rect x="-50" y="-128" width="11" height="117" rx="3" fill="${WAL}" ${LW}/><rect x="40" y="-92" width="11" height="81" rx="3" fill="${WAL}" ${LW}/>` +
      `<g transform="translate(0 -84) rotate(14) scale(.78)">${piece("ramp")}</g><g transform="translate(-6 -40) rotate(-14) scale(.78)">${piece("ramp")}</g>` +
      [[-44, -118], [45, -82], [-44, -30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${GOLD}" stroke="${O}" stroke-width="1.6"/>`).join("") +
      `<g transform="translate(-44 -128) scale(.5)">${piece("funnel")}</g><g transform="translate(-26 -103)">${marble("red", 20, 9)}</g></g>`;
    const jarAt = (jx, k) => `<g transform="translate(${f1(jx)} ${f1(bt - 23 * k)}) scale(${f1(k)})">${jar(o.skins && o.skins.length ? o.skins : ["red"])}</g>`;
    const mallet = (mx) => `<g transform="translate(${f1(mx)} ${bt})"><rect x="-6" y="-11" width="66" height="9" rx="4" fill="${OAK_L}" ${LW}/><rect x="-34" y="-26" width="30" height="26" rx="5" fill="${OAK}" ${LW}/><path d="M-30 -20H-8" stroke="${OAK_L}" stroke-width="3" stroke-linecap="round"/></g>`;
    const loose = (x) => `<g transform="translate(${f1(x)} ${bt - 10})">${marble("blueeye", 30, 10)}</g><g transform="translate(${f1(x + 24)} ${bt - 8})">${marble("sunset", 200, 8)}</g>`;
    if (land) {
      // a short bench: the run at the left, the jar at the right
      const k = Math.min(0.9, (span - 20) / 210);
      s += run(x0 + 14 + 62 * k, k) + jarAt(x1 - 14 - 20 * k * 1.6, k * 1.6);
      return s;
    }
    // a phone (narrow): the pegboard (when there is height) goes high on the wall and everything on the bench stays under
    // it; just the run and the jar on the bench
    const narrow = W < 500, pegH = narrow ? Math.min(100, up - 116) : 0, low = narrow && pegH >= 80 ? up - pegH - 14 : up;
    const kr = Math.min(narrow ? 0.85 : 1.15, low / 140), kj = Math.min(narrow ? 1.6 : 2.3, (low - 4) / 47);
    if (kr > (narrow ? 0.35 : 0.55)) s += run(x0 + 20 + 62 * kr, kr);
    const jx = x1 - span * (narrow ? 0.2 : 0.27);
    if (kj > (narrow ? 0.7 : 1)) s += jarAt(jx, kj) + (narrow ? "" : loose(jx + 26 * kj + 16));
    if (!narrow) s += mallet(x0 + span * 0.47);
    if (P && up > 90 && !narrow) s += P.svg("pot-plant", { x: x1 - 46, y: bt + 2, size: Math.min(112, up + 10) });
    // ---- the pegboard on the wall over the middle of the bench, when there is room under the menu
    const pt = top + 12, pb = narrow ? pt + pegH : bt - 40, pw = narrow ? Math.min(190, span * 0.62) : Math.min(310, span * 0.36), px = x0 + span * (narrow ? 0.5 : 0.47) - pw / 2, ph = Math.min(200, pb - pt);
    if (ph >= (narrow ? 80 : 96)) {
      const py = pb - ph;
      s += `<rect x="${f1(px)}" y="${f1(py)}" width="${f1(pw)}" height="${f1(ph)}" rx="8" fill="#e6cfa4" stroke="${O}" stroke-width="2.5"/>`;
      s += `<rect x="${f1(px + 6)}" y="${f1(py + 6)}" width="${f1(pw - 12)}" height="${f1(ph - 12)}" rx="5" fill="none" stroke="#c9a46e" stroke-width="2"/>`;
      for (let y = py + 20; y < py + ph - 12; y += 22) for (let x = px + 20; x < px + pw - 12; x += 22) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.3" fill="#c9a46e"/>`;
      const peg = (x, y) => `<rect x="${f1(x - 3)}" y="${f1(y - 3)}" width="6" height="9" rx="2" fill="${WAL}" stroke="${O}" stroke-width="1.6"/>`;
      const tk = Math.min(1.2, (ph - 26) / 84), cy = py + 15, step = (pw - 30) / 4;
      const tools = [
        // a hammer: an oak handle, a steel head
        `<rect x="-5" y="8" width="10" height="66" rx="4" fill="${OAK_L}" ${LW}/><rect x="-20" y="-2" width="40" height="16" rx="4" fill="${STEEL}" ${LW}/><path d="M-15 3H15" stroke="#e1e7ea" stroke-width="3" stroke-linecap="round"/>`,
        // a screwdriver: a teal handle and a steel shaft
        `<rect x="-2.5" y="38" width="5" height="38" fill="${STEEL}" ${LW}/><rect x="-9" y="2" width="18" height="38" rx="7" fill="${TEAL}" ${LW}/><path d="M-3 9V33" stroke="${TEAL_D}" stroke-width="3" stroke-linecap="round"/>`,
        // a spanner: an open jaw at the top, a ring at the foot
        `<rect x="-5.5" y="14" width="11" height="50" rx="4" fill="${STEEL}" ${LW}/><path d="M-13 18Q-17 4 -9 -2V8H9V-2Q17 4 13 18Z" fill="${STEEL}" ${LW}/><circle cx="0" cy="68" r="10" fill="${STEEL}" ${LW}/><circle cx="0" cy="68" r="4.2" fill="#e6cfa4" stroke="${O}" stroke-width="2"/><path d="M0 22V54" stroke="${STEEL_D}" stroke-width="3" stroke-linecap="round"/>`,
        // a set square
        `<path d="M-14 0V72H36Z" fill="${HONEY}" ${LW}/><path d="M-6 28V64H18Z" fill="#e6cfa4" ${LW}/>`,
      ];
      tools.forEach((t, i) => { const tx = px + 15 + step * (i + 0.5) - (i === 3 ? 10 * tk : 0); s += `<g transform="translate(${f1(tx)} ${f1(cy + 2)}) scale(${f1(tk)})">${t}</g>` + peg(tx, cy); });
    }
    return s;
  }

  return { O, ROOMS, room, fixed, plank, dispenser, bell, bellShape, lantern, garland, piece, icon, marble, MARBLES, jar, star, sparkle, note, screw, workshop };
})();
