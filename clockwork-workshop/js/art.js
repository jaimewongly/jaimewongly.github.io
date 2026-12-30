/* Clockwork Workshop art: flat drawings in SVG strings. One wall unit is U = 40 drawing units.
 * Gears (three sizes, all the same tooth size), the crank, pegs, clock faces, the pegboard wall, the cuckoo clock
 * for the win, and the little pictures for How to play. House style: flat fills, one brown outline, no gradients. */
window.ART = (function () {
  "use strict";
  const U = 40, INK = "#7a4e32";
  const COL = {
    s: { fill: "#ef9070", deep: "#d4704f", name: "small" },
    m: { fill: "#f2c24f", deep: "#d29f2e", name: "middle" },
    l: { fill: "#8cc6b2", deep: "#67a690", name: "big" },
    crank: { fill: "#d98252", deep: "#b5643a" },
    board: "#ecd3a4", hole: "#d4b47f", frame: "#a86d42", frameIn: "#c48a55",
    peg: "#e8b443", dial: "#fff4e0", hand: "#4a2f1c", way: "#3f6fb5", wayBack: "#2f8a5e", good: "#5fae6b", bad: "#d9574b", cream: "#fffaf3",
  };
  const KR = { s: 1, m: 2, l: 4 }, KT = { s: 8, m: 16, l: 32 };
  const f1 = (n) => Math.round(n * 10) / 10;

  // the outline of a gear: T teeth on pitch radius R (teeth stick out and dip in 0.15 U, so meshed gears interleave)
  const pathCache = {};
  function gearPath(k) {
    if (pathCache[k]) return pathCache[k];
    const R = KR[k] * U, T = KT[k], ro = R + 0.15 * U, rr = R - 0.15 * U, a = (2 * Math.PI) / T;
    const pt = (r, t) => `${f1(r * Math.sin(t))} ${f1(-r * Math.cos(t))}`;
    let d = "";
    for (let i = 0; i < T; i++) {
      const c = i * a;
      d += (i ? "L" : "M") + pt(rr, c - 0.3 * a) + "L" + pt(ro, c - 0.16 * a) + "L" + pt(ro, c + 0.16 * a) + "L" + pt(rr, c + 0.3 * a);
      d += `A${f1(rr)} ${f1(rr)} 0 0 1 ` + pt(rr, c + 0.7 * a);
    }
    return (pathCache[k] = d + "Z");
  }
  // a whole gear, centred on 0,0 (it turns as one piece): teeth, a flat inner ring, round holes, a brass hub
  function gear(k, o = {}) {
    const c = o.crank ? COL.crank : COL[k], R = KR[k] * U, sw = o.sw || 2.6;
    let s = `<path d="${gearPath(k)}" fill="${c.fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<circle r="${f1(R - 0.42 * U)}" fill="none" stroke="${c.deep}" stroke-width="${k === "s" ? 2.2 : 3}"/>`;
    const holes = k === "s" ? 0 : k === "m" ? 4 : 6, hr = k === "m" ? 0.3 * U : 0.62 * U, hd = k === "m" ? 0.95 * U : 2.05 * U;
    for (let i = 0; i < holes; i++) {
      const t = (i / holes) * 2 * Math.PI + Math.PI / holes;
      s += `<circle cx="${f1(hd * Math.sin(t))}" cy="${f1(-hd * Math.cos(t))}" r="${f1(hr)}" fill="${c.deep}" stroke="${INK}" stroke-width="2"/>`;
    }
    if (k === "s") s += `<circle cx="0" cy="${f1(-0.52 * U)}" r="3" fill="${c.deep}"/>`;   // a dot, so a small gear's turning shows
    s += `<circle r="${f1(0.27 * U)}" fill="#f8dc8a" stroke="${INK}" stroke-width="2.2"/><circle r="3.4" fill="${INK}"/>`;
    return s;
  }
  // the crank's handle: a wooden arm over the crank gear with a cream knob (turns with the gear)
  function crankArm() {
    const L = 1.45 * U;
    return `<path d="M-7 0L-5 ${-L}L5 ${-L}L7 0Z" fill="#8a5a36" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<circle r="11" fill="#8a5a36" stroke="${INK}" stroke-width="2.4"/>` +
      `<circle cy="${-L}" r="${f1(0.36 * U)}" fill="${COL.cream}" stroke="${INK}" stroke-width="2.6"/><circle cy="${-L}" r="4" fill="#ecd3a4"/>` +
      `<circle r="4" fill="${INK}"/>`;
  }
  // a brass peg on the wall
  function peg(x, y, faint) {
    return `<circle cx="${x}" cy="${y}" r="${f1(0.24 * U)}" fill="${faint ? "#e3c487" : COL.peg}" stroke="${INK}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="3" fill="${INK}"/>`;
  }
  // a small curved arrow: the way the clock must turn (dir 1 = clockwise), centred on 0,0, radius r
  function wayArrow(dir, r, col = COL.way, w = 3.2) {
    const a0 = -200, a1 = 20, p = (a) => [f1(r * Math.cos((a * Math.PI) / 180)), f1(r * Math.sin((a * Math.PI) / 180))];
    const [x0, y0] = p(dir > 0 ? a0 : a1), [x1, y1] = p(dir > 0 ? a1 : a0);
    const end = dir > 0 ? a1 : a0, tx = -Math.sin((end * Math.PI) / 180) * dir, ty = Math.cos((end * Math.PI) / 180) * dir;   // the way it points
    const nx = -ty, ny = tx, h = w * 1.9;
    const tip = [f1(x1 + tx * h * 1.2), f1(y1 + ty * h * 1.2)], b1 = [f1(x1 + nx * h), f1(y1 + ny * h)], b2 = [f1(x1 - nx * h), f1(y1 - ny * h)];
    return `<path d="M${x0} ${y0}A${r} ${r} 0 1 ${dir > 0 ? 1 : 0} ${x1} ${y1}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
      `<path d="M${b1.join(" ")}L${tip.join(" ")}L${b2.join(" ")}Z" fill="${col}" stroke="${col}" stroke-width="1.4" stroke-linejoin="round"/>`;
  }
  // a clock face (fixed to its peg; the gear behind it turns the hand). The plate on top says its way and speed.
  const DIAL = 0.84 * U;
  function dial(clock, label) {
    let s = `<circle r="${DIAL}" fill="${COL.dial}" stroke="${INK}" stroke-width="2.8"/><circle r="${f1(DIAL - 5)}" fill="none" stroke="#e7cfa4" stroke-width="2"/>`;
    for (let i = 0; i < 12; i++) {
      const t = (i / 12) * 2 * Math.PI, big = i % 3 === 0, r0 = DIAL - (big ? 11 : 8), r1 = DIAL - 5;
      s += `<path d="M${f1(r0 * Math.sin(t))} ${f1(-r0 * Math.cos(t))}L${f1(r1 * Math.sin(t))} ${f1(-r1 * Math.cos(t))}" stroke="${INK}" stroke-width="${big ? 2.6 : 1.6}" stroke-linecap="round"/>`;
    }
    return s;
  }
  // the plate above a clock: [arrow  x2]
  function plate(clock, label) {
    const w = 2.0 * U, h = 0.82 * U, y = -DIAL - h * 0.62;
    return `<g transform="translate(0 ${f1(y)})"><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="#f8e2a0" stroke="${INK}" stroke-width="2.4"/>` +
      `<g transform="translate(${f1(-w / 2 + h * 0.6)} 1.5)">${wayArrow(clock.dir, h * 0.31, clock.dir > 0 ? COL.way : COL.wayBack, 3.8)}</g>` +
      `<text x="${f1(h * 0.42)}" y="${f1(h * 0.2)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${f1(h * 0.62)}" fill="#4a2f1c">${label}</text></g>`;
  }
  function hand() {
    const L = DIAL - 9;
    return `<path d="M-4.2 6L-2 ${-L + 6}L0 ${-L}L2 ${-L + 6}L4.2 6Z" fill="${COL.hand}" stroke="${COL.hand}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<circle r="6" fill="#f2c24f" stroke="${INK}" stroke-width="2"/>`;
  }
  // a mark by a clock after a test: a green tick or a red cross in a round badge
  function mark(ok) {
    const c = ok ? COL.good : COL.bad;
    const sym = ok ? `<path d="M-5.5 0.5L-1.5 4.5L6 -4.5" fill="none" stroke="${COL.cream}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path d="M-4.5 -4.5L4.5 4.5M4.5 -4.5L-4.5 4.5" fill="none" stroke="${COL.cream}" stroke-width="3.4" stroke-linecap="round"/>`;
    return `<g transform="scale(1.3)"><circle r="12" fill="${c}" stroke="${INK}" stroke-width="2.4"/>${sym}</g>`;
  }
  // a four-point glint
  function glint(r, col = "#fff4d0") {
    const q = r * 0.28;
    return `<path d="M0 ${-r}Q${q} ${-q} ${r} 0Q${q} ${q} 0 ${r}Q${-q} ${q} ${-r} 0Q${-q} ${-q} 0 ${-r}Z" fill="${col}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }

  // the wall: a wooden frame round a pegboard; small holes on every wall spot help count how far apart pegs are
  function wall(W, H) {
    const F = 0.62 * U, w = W * U, h = H * U;
    let s = `<rect x="${-F}" y="${-F}" width="${w + 2 * F}" height="${h + 2 * F}" rx="16" fill="${COL.frame}" stroke="${INK}" stroke-width="3"/>`;
    s += `<rect x="${-F + 6}" y="${-F + 6}" width="${w + 2 * F - 12}" height="${h + 2 * F - 12}" rx="11" fill="none" stroke="${COL.frameIn}" stroke-width="3"/>`;
    s += `<rect x="-6" y="-6" width="${w + 12}" height="${h + 12}" rx="6" fill="${COL.board}" stroke="${INK}" stroke-width="2.6"/>`;
    let d = "";
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) d += `M${x * U - 2.6} ${y * U}a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0`;
    s += `<path d="${d}" fill="${COL.hole}"/>`;
    // four brass screws in the frame's corners
    [[-F / 2, -F / 2], [w + F / 2, -F / 2], [-F / 2, h + F / 2], [w + F / 2, h + F / 2]].forEach(([x, y]) => {
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="5.5" fill="#e8b443" stroke="${INK}" stroke-width="1.8"/><path d="M${f1(x - 3)} ${f1(y)}h6" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
    });
    return s;
  }

  // the cuckoo clock for the win: a little wooden house with a clock face, two doors and a bird on a spring.
  // Parts are returned separately so the doors can swing and the bird can pop out. Centred on 0,0 at the face.
  function cuckoo() {
    const body = `<path d="M-56 -30L-56 74L56 74L56 -30Z" fill="#a86d42" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M-48 -22L-48 66L48 66L48 -22Z" fill="none" stroke="#c48a55" stroke-width="3"/>` +
      // the gable behind the doorway, then the roof: two slopes with a little carved ridge
      `<path d="M-60 -18L0 -74L60 -18Z" fill="#a86d42" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M-74 -22L0 -88L74 -22L62 -14L0 -70L-62 -14Z" fill="#7d4f30" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
      `<circle cx="0" cy="-92" r="7" fill="#e8b443" stroke="${INK}" stroke-width="2.4"/>` +
      // the doorway above the face
      `<path d="M-17 -12L-17 -44A17 17 0 0 1 17 -44L17 -12Z" fill="#4a2f1c" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
      // the face
      `<circle cx="0" cy="26" r="30" fill="${COL.dial}" stroke="${INK}" stroke-width="3"/>` +
      [0, 1, 2, 3].map((i) => { const t = (i / 4) * 2 * Math.PI; return `<path d="M${f1(23 * Math.sin(t))} ${f1(26 - 23 * Math.cos(t))}L${f1(27 * Math.sin(t))} ${f1(26 - 27 * Math.cos(t))}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`; }).join("") +
      `<path d="M0 26L0 6M0 26L12 30" stroke="${COL.hand}" stroke-width="3.4" stroke-linecap="round"/><circle cx="0" cy="26" r="4" fill="#f2c24f" stroke="${INK}" stroke-width="1.8"/>` +
      // carved leaves under the house, and the two pine-cone weights on chains
      `<path d="M-40 74Q-20 92 0 78Q20 92 40 74Z" fill="#8cae5a" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="M-22 78V120M22 78V108" stroke="#b98222" stroke-width="2.4" stroke-dasharray="4 3"/>` +
      `<path d="M-29 120Q-22 112 -15 120L-15 138Q-22 146 -29 138Z" fill="#7d4f30" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M15 108Q22 100 29 108L29 126Q22 134 15 126Z" fill="#7d4f30" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const doorL = `<path d="M-17 -12L-17 -44A17 17 0 0 1 0 -61L0 -12Z" fill="#c48a55" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="-5" cy="-30" r="2.4" fill="${INK}"/>`;
    const doorR = `<path d="M17 -12L17 -44A17 17 0 0 0 0 -61L0 -12Z" fill="#c48a55" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="5" cy="-30" r="2.4" fill="${INK}"/>`;
    // the bird, facing the player: a round body with a cream belly patch, one small beak, tall-oval eyes
    const bird = `<path d="M-4 0V-26" stroke="#b98222" stroke-width="3"/>` +
      `<path d="M-15 -36Q-24 -30 -20 -22L-11 -28Z" fill="#8a5a36" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M15 -36Q24 -30 20 -22L11 -28Z" fill="#8a5a36" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
      `<ellipse cx="0" cy="-34" rx="15" ry="14" fill="#b5643a" stroke="${INK}" stroke-width="2.6"/>` +
      `<ellipse cx="0" cy="-29" rx="8" ry="7" fill="#f8e2c0"/>` +
      `<ellipse cx="-5.5" cy="-39" rx="3.6" ry="4.6" fill="${COL.cream}"/><ellipse cx="5.5" cy="-39" rx="3.6" ry="4.6" fill="${COL.cream}"/>` +
      `<ellipse cx="-5.5" cy="-38.6" rx="2" ry="3" fill="#3a2414"/><ellipse cx="5.5" cy="-38.6" rx="2" ry="3" fill="#3a2414"/>` +
      `<path d="M-4 -34L0 -28L4 -34Z" fill="#f2c24f" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<circle cx="-10" cy="-33" r="2.4" fill="#ffb0c0"/><circle cx="10" cy="-33" r="2.4" fill="#ffb0c0"/>` +
      `<path d="M-3 -48Q0 -55 3 -48" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    return { body, doorL, doorR, bird };
  }

  // the header ornament: a little gold gear that turns slowly
  function ornament() {
    return `<svg viewBox="-100 -100 200 200" aria-hidden="true"><g class="orn-turn">${gear("m", { sw: 7 })}</g></svg>`;
  }

  // a small picture of one gear for the tray chips
  function chipGear(k) {
    const R = KR[k] * U + 0.15 * U + 3;
    return `<svg viewBox="${-R} ${-R} ${2 * R} ${2 * R}" aria-hidden="true">${gear(k, { sw: k === "l" ? 5 : k === "m" ? 3.6 : 2.6 })}</svg>`;
  }

  // every gear's resting angle (degrees), so meshed teeth sit between each other: worked out from the crank outwards.
  // place[i] = the kind on peg i or null; returns { c: crank angle, <peg index>: angle }
  function phases(p, place) {
    const G = window.Gears, pos = (i) => (i === "c" ? p.crank : p.pegs[i]), k = (i) => (i === "c" ? G.CRANK : place[i]);
    const nodes = ["c"].concat(p.pegs.map((_, i) => i).filter((i) => place[i]));
    const ph = {}, adj = {};
    nodes.forEach((i) => { adj[i] = []; });
    for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) {
      const i = nodes[a], j = nodes[b];
      if (G.touch(pos(i), k(i), pos(j), k(j)) === 1) { adj[i].push(j); adj[j].push(i); }
    }
    for (const s of nodes) {
      if (s in ph) continue;
      ph[s] = 0; const q = [s];
      while (q.length) {
        const i = q.shift();
        for (const j of adj[i]) {
          if (j in ph) continue;
          const A = pos(i), B = pos(j), al = (Math.atan2(B.x - A.x, -(B.y - A.y)) * 180) / Math.PI;   // 0 = straight up, clockwise
          const Ta = KT[k(i)], Tb = KT[k(j)], ua = ((((al - ph[i]) * Ta) / 360) % 1 + 1) % 1;
          ph[j] = al + 180 - ((0.5 - ua) * 360) / Tb;
          q.push(j);
        }
      }
    }
    return ph;
  }
  // the whole wall as one still picture (the win card, the cover board): frame, pegs, gears, clock faces and plates
  function scene(p, place, o = {}) {
    const ph = phases(p, place), sw = o.sw || 2.6;
    let s = wall(p.w, p.h);
    s += p.pegs.map((g) => peg(g.x * U, g.y * U)).join("");
    const g1 = (g, k, a, crank) => `<g transform="translate(${g.x * U} ${g.y * U}) rotate(${(a || 0).toFixed(1)})">${gear(k, { crank, sw })}${crank ? "" : ""}</g>`;
    p.pegs.forEach((g, i) => { if (place[i]) s += g1(g, place[i], ph[i]); });
    p.pegs.forEach((g) => { if (g.clock) s += `<g transform="translate(${g.x * U} ${g.y * U})">${dial(g.clock)}${hand()}${o.plates === false ? "" : plate(g.clock, window.Gears.SPEED[g.clock.k])}</g>`; });
    s += `<g transform="translate(${p.crank.x * U} ${p.crank.y * U})"><g transform="rotate(${(ph.c || 0).toFixed(1)})">${gear("m", { crank: true, sw })}</g>${crankArm()}</g>`;
    const F = 0.62 * U;
    return { svg: s, viewBox: `${-F - 4} ${-F - 4} ${p.w * U + 2 * F + 8} ${p.h * U + 2 * F + 8}` };
  }

  return { phases, scene, U, INK, COL, KR, KT, DIAL, gearPath, gear, crankArm, peg, wayArrow, dial, plate, hand, mark, glint, wall, cuckoo, ornament, chipGear };
})();
