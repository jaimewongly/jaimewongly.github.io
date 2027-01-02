/* (Hoodoo Digs retired 2027-01-01: its six dinosaurs moved into Strata, and the museum's Dinosaur Hall still draws them with
 * this file. Only the DINO drawings and skeleton/find/box/skelBox/ORDER are used now; the rest is the old game's.)
 * Hoodoo Digs: every drawing, in code (first-pass stand-ins in the flat house style, to be refined by the house artist).
 * Flat fills, the one house outline #7a4e32, round joins, no gradients, glow, gloss or faces on objects, no teeth.
 *
 *   FOSSIL_ART.find(id, { ghost })           -> an <svg> string for any find or collection spot (ghost: the soft outline)
 *   FOSSIL_ART.piece(id, ghost)              -> the inside of a dinosaur piece, in its skeleton's 240 x 130 space
 *   FOSSIL_ART.skeleton(setId, foundIds)     -> a whole skeleton <svg>, missing pieces as soft outlines
 *   FOSSIL_ART.box(id)                       -> [x, y, w, h] the drawing's own box (its viewBox)
 *   FOSSIL_ART.wall(wall)                    -> the rock wall <svg> (raised rock tiles, the clay floor, finds showing through)
 *   FOSSIL_ART.tool("hammer" | "pick"), .site(id), .badlands(w, h), .backdrop(site), .brush(), .ornament(), .favicon(), .dust()
 * Unique ids: the one clip path (the ammolite's) gets a running number. */
window.FOSSIL_ART = (() => {
  "use strict";
  const O = "#7a4e32", LW = 1.6;
  const f = (n) => Math.round(n * 100) / 100;
  let uid = 0;
  // the colours of a drawing; the "ghost" set draws the same shapes as a soft outline for a missing piece
  const SOLID = { O, bone: "#f5e7c8", bone2: "#e6cfa3", far: "#e9d6ae", hole: "#b88a64", plate: "#e8c991", ghost: false };
  const GHOST = { O: "#e0cfb2", bone: "#f8f2e6", bone2: "#f2e9d8", far: "#f8f2e6", hole: "#f2e9d8", plate: "#f2e9d8", ghost: true };

  // ---------- bones ----------
  // a tube: a brown stroke with a bone-coloured core, round ends (vertebrae, ribs, little bones)
  const tube = (k, d, w, c) => `<path d="${d}" fill="none" stroke="${k.O}" stroke-width="${f(w + LW * 2)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${c || k.bone}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // a long bone with two knobbly ends, drawn as one outline then one fill so the knobs join the shaft
  function bone(k, x1, y1, x2, y2, w, c, plainEnds) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, r = w * 0.42, off = w * 0.36;
    const ends = [[x1, y1], [x2, y2]].flatMap(([x, y]) => [[x + nx * off, y + ny * off], [x - nx * off, y - ny * off]]);
    const d = `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`, sx = nx * w * 0.16, sy = ny * w * 0.16;
    // the shaft's shaded side (a flat darker tone, no outline) and a worn groove near each end
    const shade = `M${f(x1 + dx * 0.2 + sx)} ${f(y1 + dy * 0.2 + sy)}L${f(x2 - dx * 0.2 + sx)} ${f(y2 - dy * 0.2 + sy)}`;
    const ring = (t) => { const x = x1 + dx * t, y = y1 + dy * t; return `M${f(x + nx * w * 0.3)} ${f(y + ny * w * 0.3)}L${f(x - nx * w * 0.3)} ${f(y - ny * w * 0.3)}`; };
    return ends.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r + LW)}" fill="${k.O}"/>`).join("") +
      `<path d="${d}" stroke="${k.O}" stroke-width="${f(w * 0.72 + LW * 2)}" stroke-linecap="round" fill="none"/>` +
      ends.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c || k.bone}"/>`).join("") +
      `<path d="${d}" stroke="${c || k.bone}" stroke-width="${f(w * 0.72)}" stroke-linecap="round" fill="none"/>` +
      `<path d="${shade}" stroke="${k.bone2}" stroke-width="${f(w * 0.24)}" stroke-linecap="round" fill="none"/>` +
      (plainEnds ? "" : `<path d="${ring(0.13)}${ring(0.87)}" stroke="${k.bone2}" stroke-width="${f(Math.max(0.8, w * 0.1))}" stroke-linecap="round" fill="none"/>`);
  }
  // a point along a polyline, t from 0 to 1, with its direction
  function along(pts, t) {
    const segs = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
    let d = t * tot;
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i] || i === segs.length - 1) {
        const p = Math.min(1, d / (segs[i] || 1)), a = pts[i], b = pts[i + 1];
        return { x: a[0] + (b[0] - a[0]) * p, y: a[1] + (b[1] - a[1]) * p, dx: (b[0] - a[0]) / (segs[i] || 1), dy: (b[1] - a[1]) / (segs[i] || 1) };
      }
      d -= segs[i];
    }
    return { x: pts[0][0], y: pts[0][1], dx: 1, dy: 0 };
  }
  // a row of vertebrae along a path, from w0 to w1 thick: each an hourglass with flared ends, its lower half in a
  // shaded tone, a joint line, and a little spine on top
  function chain(k, pts, n, w0, w1, spike = 0.9, c) {
    let spikes = "", bodies = "";
    for (let i = 0; i < n; i++) {
      const w = w0 + (w1 - w0) * (n > 1 ? i / (n - 1) : 0);
      const a = along(pts, (i + 0.1) / n), b = along(pts, (i + 0.9) / n), m = along(pts, (i + 0.5) / n);
      let nx = -m.dy, ny = m.dx; if (ny > 0) { nx = -nx; ny = -ny; }
      if (spike > 0) spikes += tube(k, `M${f(m.x)} ${f(m.y)}l${f(nx * w * spike - m.dx * w * 0.25)} ${f(ny * w * spike - m.dy * w * 0.25)}`, w * 0.42, c);
      const h = w / 2, q = w * 0.34, P = (p, s2) => `${f(p.x + nx * s2)} ${f(p.y + ny * s2)}`;
      bodies += `<path d="M${P(a, h)}Q${P(m, q)} ${P(b, h)}L${P(b, -h)}Q${P(m, -q)} ${P(a, -h)}Z" fill="${c || k.bone}" stroke="${k.O}" stroke-width="${LW}" stroke-linejoin="round"/>` +
        `<path d="M${P(a, -h * 0.15)}Q${P(m, -q * 0.15)} ${P(b, -h * 0.15)}L${P(b, -h + 0.9)}Q${P(m, -q + 0.9)} ${P(a, -h + 0.9)}Z" fill="${k.bone2}"/>` +
        (w > 5 ? `<path d="M${P(m, q * 0.7)}L${P(m, -q * 0.7)}" stroke="${k.bone2}" stroke-width="1" stroke-linecap="round"/>` : "");
    }
    return spikes + bodies;
  }
  // a short, thick column leg (thigh and shin) with a round foot pad: for the low, sturdy armoured dinosaur
  function column(k, x, top, w, far) {
    const c = far ? k.far : k.bone;
    return bone(k, x, top, x + 1.5, top + 14, w, c, true) + bone(k, x + 1.5, top + 14, x, top + 26, w * 0.9, c, true) +
      shape(k, `M${x - w * 0.62} ${top + 30}C${x - w * 0.6} ${top + 26} ${x + w * 0.6} ${top + 26} ${x + w * 0.7} ${top + 30}Z`, c);
  }
  // a long neck's cervical ribs: thin rods running along under each vertebra, so it reads as bone, not beads
  function neckRibs(k, pts, n, w0, w1) {
    let out = "";
    for (let i = 0; i < n; i++) {
      const w = w0 + (w1 - w0) * (n > 1 ? i / (n - 1) : 0), a = along(pts, (i + 0.05) / n), b = along(pts, Math.min(1, (i + 1.25) / n));
      let nx = -a.dy, ny = a.dx; if (ny < 0) { nx = -nx; ny = -ny; }
      out += tube(k, `M${f(a.x + nx * w * 0.55)} ${f(a.y + ny * w * 0.55)}L${f(b.x + nx * w * 0.5)} ${f(b.y + ny * w * 0.5)}`, 1.6);
    }
    return out;
  }
  // ribs hang from the spine and curve back a little; each rib's shade runs along its own curve, on its back edge,
  // kept well inside the rib's outline
  function ribs(k, pts, xs, lens, w = 3) {
    return xs.map((x, i) => {
      const p = along(pts, (x - pts[0][0]) / (pts[pts.length - 1][0] - pts[0][0])), L = lens[i];
      const P0 = [p.x, p.y + 3], P1 = [p.x + L * 0.32, p.y + L * 0.5], P2 = [p.x - L * 0.12, p.y + L];
      const d = `M${f(P0[0])} ${f(P0[1])}Q${f(P1[0])} ${f(P1[1])} ${f(P2[0])} ${f(P2[1])}`;
      let sh = "";
      for (let j = 0; j <= 10; j++) {
        const t = 0.14 + (0.72 * j) / 10, u = 1 - t;
        const x0 = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], y0 = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1];
        const dx = 2 * u * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]), dy = 2 * u * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), l = Math.hypot(dx, dy) || 1;
        let nx = -dy / l, ny = dx / l; if (nx > 0) { nx = -nx; ny = -ny; }   // the rib's back (left) edge
        sh += (j ? "L" : "M") + f(x0 + nx * w * 0.2) + " " + f(y0 + ny * w * 0.2);
      }
      return tube(k, d, w) + `<path d="${sh}" fill="none" stroke="${k.bone2}" stroke-width="${f(w * 0.28)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }).join("");
  }
  // a leg: thigh, shin and foot, with a little toe bump
  function leg(k, hip, knee, ankle, toe, w, far) {
    const c = far ? k.far : k.bone;
    return bone(k, hip[0], hip[1], knee[0], knee[1], w, c) + bone(k, knee[0], knee[1], ankle[0], ankle[1], w * 0.8, c) +
      tube(k, `M${f(ankle[0])} ${f(ankle[1])}L${f(toe[0])} ${f(toe[1])}`, w * 0.5, c) + tube(k, `M${f(ankle[0])} ${f(ankle[1])}L${f(toe[0] - 2)} ${f(toe[1] + 2)}`, w * 0.42, c);
  }
  const shape = (k, d, fill, w = LW) => `<path d="${d}" fill="${fill || k.bone}" stroke="${k.O}" stroke-width="${f(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const hole = (k, cx, cy, rx, ry, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${k.hole}"/>`;
  // a deep eye socket: the opening, then a darker hollow inside it
  const socket = (k, cx, cy, rx, ry) => hole(k, cx, cy, rx, ry) + `<ellipse cx="${f(cx + rx * 0.12)}" cy="${f(cy + ry * 0.18)}" rx="${f(rx * 0.55)}" ry="${f(ry * 0.58)}" fill="${k.ghost ? k.hole : "#94664a"}"/>`;
  const suture = (k, d) => `<path d="${d}" fill="none" stroke="${k.ghost ? k.bone2 : "#d2b582"}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shadeLine = (k, d, w = 3) => `<path d="${d}" fill="none" stroke="${k.bone2}" stroke-width="${w}" stroke-linecap="round"/>`;
  // a row of rounded little teeth along an edge from (x0, y0) to (x1, y1); dir 1 points down, -1 up
  function teeth(k, x0, y0, x1, y1, size, dir) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (size * 1.25)));
    let d = "";
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, h = size * (i % 3 === 1 ? 1.2 : 1) * dir;
      d += `M${f(x - size * 0.42)} ${f(y)}Q${f(x - size * 0.2)} ${f(y + h)} ${f(x + size * 0.1)} ${f(y + h * 1.05)}Q${f(x + size * 0.3)} ${f(y + h * 0.5)} ${f(x + size * 0.42)} ${f(y)}Z`;
    }
    return `<path d="${d}" fill="${k.ghost ? k.bone : "#fffaf0"}" stroke="${k.O}" stroke-width="1.1" stroke-linejoin="round"/>`;
  }
  // a skull: the jaw (in its own group, so it can chatter round its hinge) then the head over it
  const skullOf = (jaw, head, hx, hy) => (k) => `<g class="fd-jaw" data-hx="${hx}" data-hy="${hy}">${jaw(k)}</g>${head(k)}`;

  // Stegosaurus back plates: rounded kites standing up from (x, y), size h, in the plate tone with a centre ridge
  const stegoPlates = (k, list) => list.map(([x, y, h]) => shape(k, `M${f(x - h * 0.45)} ${y + 2}Q${f(x - h * 0.62)} ${f(y - h * 0.6)} ${x} ${f(y - h * 1.15)}Q${f(x + h * 0.62)} ${f(y - h * 0.6)} ${f(x + h * 0.45)} ${y + 2}Z`, k.plate) +
    shadeLine(k, `M${x} ${y}L${x} ${f(y - h * 0.8)}`, 1.2)).join("");
  // ---------- the five dinosaurs, facing right, in a 240 x 130 space (ground at about y 126) ----------
  // parts: drawn in this order. pieces: which parts each find holds, and its own box.
  const ANKY_SKULL = skullOf((k) => teeth(k, 182, 71.4, 200, 70.8, 2, -1) + shape(k, "M176 71L204 70C206 74 202 79 196 80C186 81 178 78 176 71Z") + shadeLine(k, "M182 76Q192 78.4 200 75.4", 2),
          (k) => shape(k, "M171 52L161.4 46.4Q164.4 52 166 58Z") + shape(k, "M171 63L158.6 73.4Q166 72.4 174 70Z") + shadeLine(k, "M164 49L169 53", 1) +
            shape(k, "M170 56C176 50 194 50 202 56C208 60 210 66 206 70L176 71C168 68 166 60 170 56Z") +
            [[176, 55], [186, 53], [196, 55]].map(([x, y]) => `<path d="M${x} ${y - 2.6}L${x + 3} ${y}L${x} ${y + 2.6}L${x - 3} ${y}Z" fill="${k.plate}" stroke="${k.O}" stroke-width="1.1" stroke-linejoin="round"/>`).join("") +
            shadeLine(k, "M173 66Q188 69.4 204 67.6") + socket(k, 186, 62.6, 3.8, 4.6) + hole(k, 203, 64.6, 1.8, 1.4), 177, 71);
  const ORDER = ["legFar", "foreFar", "tailPlates", "spikes", "tail", "club", "plates", "spine", "ribs", "armour", "flank", "pelvis", "arm", "legNear", "foreNear", "neck", "frill", "skull"];
  const DINO = {
    trex: {
      parts: {
        tail: (k) => chain(k, [[6, 94], [40, 82], [74, 69], [104, 60]], 12, 3.4, 10),
        spine: (k) => chain(k, [[104, 60], [130, 55], [158, 52]], 6, 11, 10, 1.4),
        ribs: (k) => ribs(k, [[104, 60], [130, 55], [158, 52]], [114, 122, 130, 138, 146, 153], [22, 30, 33, 31, 26, 18]),
        arm: (k) => bone(k, 156, 72, 163, 84, 4) + tube(k, "M163 84l7-1", 3) + tube(k, "M170 83l3 -1", 2.2),
        pelvis: (k) => bone(k, 110, 64, 104, 84, 5) + shape(k, "M98 85C101 82 108 82 110 85C108 88 100 88 98 85Z") + shape(k, "M91 60C95 53 113 50 129 55C128 63 117 67 104 67C96 67 91 65 91 60Z") + shadeLine(k, "M95 63Q110 66 125 59", 2),
        legFar: (k) => leg(k, [116, 68], [128, 98], [119, 118], [135, 124], 10, true),
        legNear: (k) => leg(k, [108, 68], [119, 99], [108, 119], [126, 125], 10),
        neck: (k) => chain(k, [[158, 52], [170, 46], [181, 43]], 3, 9.5, 8.5, 0.8),
        skull: skullOf((k) => teeth(k, 192, 52.4, 222, 50.6, 3.4, -1) + shape(k, "M186 52L222 50C229 51 231 54 229 57C217 63 199 63 189 60C184 58 184 54 186 52Z") +
            shadeLine(k, "M192 58.5Q208 60.5 224 55.5", 2.4) + hole(k, 212, 55.4, 4, 1.6),
          (k) => teeth(k, 191, 50.4, 233, 45.6, 3.6, 1) + shape(k, "M180 35C184 23 196 20 207 21C222 22 233 29 237 37L237 44C233 48 222 49 210 49L188 51C180 48 177 42 180 35Z") +
            shadeLine(k, "M185 45Q198 48.4 212 47.4L233 44") + suture(k, "M188 29Q194 23 203 23.6M205 23.6Q207 31 203.6 40M218 25.4Q216 31 219 35") +
            socket(k, 196, 33, 5.6, 7) + hole(k, 212, 38, 7, 4.4, -6) + hole(k, 230.5, 36.5, 2.2, 1.6) + `<path d="M189 24.6Q195 19.8 202 22.4" fill="none" stroke="${k.O}" stroke-width="1.4" stroke-linecap="round"/>`, 186, 52),
      },
      pieces: { skull: { parts: ["neck", "skull"], box: [152, 14, 90, 54] }, torso: { parts: ["spine", "ribs", "arm"], box: [98, 34, 80, 70] },
        tail: { parts: ["tail"], box: [0, 46, 110, 56] }, legs: { parts: ["legFar", "pelvis", "legNear"], box: [90, 46, 52, 84] } },
    },
    stego: {
      parts: {
        tail: (k) => chain(k, [[8, 90], [36, 84], [66, 70], [96, 52]], 11, 3, 9, 0.4),
        // the tail spikes, pointing up and back
        spikes: (k) => [[12, 89, -12, -13], [20, 87, -7, -18], [28, 86, 3, -18], [35, 84, 9, -15]].map(([x, y, dx, dy]) =>
          shape(k, `M${x - 3} ${y}L${x + dx} ${y + dy}L${x + 3} ${y - 1}Z`) + shadeLine(k, `M${x} ${y - 1}L${f(x + dx * 0.6)} ${f(y + dy * 0.6)}`, 1.4)).join(""),
        tailPlates: (k) => stegoPlates(k, [[48, 72, 10], [64, 62, 13], [80, 51, 16]]),
        plates: (k) => stegoPlates(k, [[98, 42, 19], [116, 36, 20], [134, 38, 18], [150, 47, 14], [161, 57, 10]]),
        spine: (k) => chain(k, [[96, 52], [124, 46], [152, 60]], 7, 10, 9, 0.5),
        ribs: (k) => ribs(k, [[96, 52], [124, 46], [152, 60]], [106, 116, 126, 136, 146], [26, 32, 33, 30, 24], 3),
        pelvis: (k) => shape(k, "M84 56C88 44 106 42 112 50C111 62 104 68 96 68C88 67 83 63 84 56Z"),
        legFar: (k) => leg(k, [104, 60], [110, 92], [104, 116], [116, 122], 10, true),
        legNear: (k) => leg(k, [96, 60], [100, 92], [94, 117], [106, 123], 10),
        foreFar: (k) => leg(k, [150, 68], [152, 94], [148, 116], [158, 121], 7, true),
        foreNear: (k) => leg(k, [143, 68], [145, 95], [140, 117], [150, 122], 7),
        neck: (k) => chain(k, [[152, 60], [162, 68], [172, 73]], 3, 7, 6, 0.3),
        skull: skullOf((k) => teeth(k, 180, 77.2, 190, 76.8, 1.5, -1) + shape(k, "M175 77L194 76C195 78 193 80.4 189 81L180 81.4C176 81.4 174 79.4 175 77Z") + shadeLine(k, "M179 79.8Q186 80.6 192 78.8", 1.4),
          (k) => teeth(k, 180, 76.6, 191, 76.2, 1.5, 1) + shape(k, "M168 72C169 67 176 65 183 66C190 67 195 70 199 74C195 76 189 77 181 77C174 77 168 76 168 72Z") +
            shape(k, "M193.6 70.8C196.6 72 199 74 199 74C197 75.6 194.6 76.2 192.4 76.2Z", k.bone2) + shadeLine(k, "M171 74.6Q182 76.4 192 75.2", 1.6) +
            suture(k, "M175 67.6Q179 66.2 183 66.8") + socket(k, 176.4, 70.6, 2.4, 2.8) + hole(k, 193, 72, 1, 0.8), 176, 77),
      },
      pieces: { skull: { parts: ["neck", "skull"], box: [150, 54, 54, 32] }, body: { parts: ["legFar", "foreFar", "plates", "spine", "ribs", "pelvis", "legNear", "foreNear"], box: [80, 6, 92, 120] },
        tail: { parts: ["tailPlates", "spikes", "tail"], box: [0, 28, 100, 70] } },
    },
    trike: {
      parts: {
        tail: (k) => chain(k, [[8, 78], [38, 72], [68, 64], [94, 57]], 10, 3, 9, 0.6),
        spine: (k) => chain(k, [[94, 57], [126, 51], [160, 55]], 7, 10, 10, 0.8),
        ribs: (k) => ribs(k, [[94, 57], [126, 51], [160, 55]], [104, 113, 122, 131, 140, 149], [26, 32, 35, 35, 31, 25], 3.2),
        pelvis: (k) => shape(k, "M86 60C90 50 110 49 116 56C115 68 108 74 100 74C92 73 85 68 86 60Z"),
        legFar: (k) => leg(k, [106, 66], [112, 93], [106, 114], [119, 120], 9, true),
        legNear: (k) => leg(k, [98, 66], [104, 94], [97, 116], [110, 122], 9),
        foreFar: (k) => leg(k, [158, 66], [163, 91], [157, 113], [168, 119], 7.6, true),
        foreNear: (k) => leg(k, [150, 66], [154, 92], [148, 115], [160, 121], 7.6),
        neck: (k) => chain(k, [[160, 55], [171, 56]], 2, 9, 9, 0.5),
        // the frill: one shape, its rim set with little triangular epoccipital spikes, a shaded band inside the rim
        // the frill: one shape whose rim rises into ten rounded epoccipital bumps, a flat shaded band inside the rim
        frill: (k) => {
          const cx = 180, cy = 38, rx = 25, ry = 27, A0 = 82, A1 = 334, n = 10;
          let d = "";
          for (let i = 0; i <= n * 4; i++) {
            const a = A0 + ((A1 - A0) * i) / (n * 4), t = (a * Math.PI) / 180, ph = (i % 4) / 4, bump = 1 + 0.1 * Math.sin(ph * Math.PI);
            d += (i ? "L" : "M") + f(cx + Math.cos(t) * rx * bump) + " " + f(cy + Math.sin(t) * ry * bump);
          }
          d += `L${cx + 6} ${cy + 8}Z`;
          let band = "";
          for (let a = 96; a <= 326; a += 4) { const t = (a * Math.PI) / 180; band += (band ? "L" : "M") + f(cx + Math.cos(t) * rx * 0.8) + " " + f(cy + Math.sin(t) * ry * 0.8); }
          return shape(k, d, k.bone2) + `<path d="${band}" fill="none" stroke="${k.ghost ? k.bone : "#d8bb8a"}" stroke-width="3.4" stroke-linecap="round"/>`;
        },
        skull: skullOf((k) => teeth(k, 203, 64.6, 216, 64.2, 2.2, -1) + shape(k, "M196 64L230 63C233 65 232 68 228 69L204 72C198 72 194 68 196 64Z") + shadeLine(k, "M202 69.4Q214 70 226 67.4", 2),
          (k) => shape(k, "M178 46C182 36 196 34 208 38C222 42 232 50 236 58C237 61 234 63 230 63L200 64C186 64 176 58 178 46Z") +
            shadeLine(k, "M184 58Q198 62 214 61.6L230 60.4") + suture(k, "M186 44Q192 40 200 41M212 44Q216 52 214 58") +
            shape(k, "M192 43C200 33 218 25 244 21C224 30 210 38 200 47Z", k.bone2) + shape(k, "M197 46C206 37 222 31 248 30C228 37 214 43 205 50Z") + shadeLine(k, "M204 44Q220 35 240 31.4", 1.4) +
            shape(k, "M224 48C226 42 229 38 233 34C233 40 232 45 230 50Z") + socket(k, 200, 50, 4.6, 5.6) + hole(k, 227, 55, 2, 1.6), 197, 65),
      },
      pieces: { skull: { parts: ["neck", "frill", "skull"], box: [150, 6, 100, 70] }, body: { parts: ["foreFar", "spine", "ribs", "foreNear"], box: [92, 34, 82, 92] },
        tail: { parts: ["legFar", "tail", "pelvis", "legNear"], box: [0, 44, 124, 84] } },
    },
    para: {
      parts: {
        tail: (k) => chain(k, [[6, 84], [40, 75], [76, 64], [104, 57]], 12, 3, 9.5),
        spine: (k) => chain(k, [[104, 57], [134, 52], [162, 58]], 7, 10, 9, 1.1),
        ribs: (k) => ribs(k, [[104, 57], [134, 52], [162, 58]], [113, 121, 129, 137, 145, 153], [22, 28, 31, 30, 26, 20], 3),
        pelvis: (k) => shape(k, "M98 60C102 51 122 50 128 57C127 68 120 75 112 75C104 74 97 68 98 60Z"),
        legFar: (k) => leg(k, [118, 66], [128, 94], [120, 116], [134, 122], 9.4, true),
        legNear: (k) => leg(k, [110, 66], [120, 95], [110, 117], [125, 123], 9.4),
        foreFar: (k) => leg(k, [162, 68], [166, 90], [161, 112], [170, 117], 5.4, true),
        foreNear: (k) => leg(k, [156, 68], [159, 91], [154, 114], [163, 119], 5.4),
        neck: (k) => chain(k, [[162, 58], [174, 49], [186, 42]], 4, 8, 7, 0.6),
        skull: skullOf((k) => teeth(k, 196, 51, 214, 50.6, 2, -1) + shape(k, "M192 50L224 50C228 52 228 55 224 56L200 57C194 57 190 54 192 50Z"),
          (k) => tube(k, "M200 34Q184 20 158 12", 7.4) + shadeLine(k, "M196 31Q182 21 162 14.6", 2) + shape(k, "M155 8C151 10 151 15 156 16Z") +
            teeth(k, 197, 49.6, 214, 49.4, 2, 1) + shape(k, "M184 40C186 32 196 29 206 31L226 34C234 34 240 38 240 43C240 48 234 50 228 49L212 50C200 52 188 50 184 40Z") +
            shadeLine(k, "M189 46Q200 49.6 214 48.4L236 46") + suture(k, "M190 35Q196 31 203 32M206 32Q208 38 205 44M222 35.4Q224 39 222 42") +
            socket(k, 197, 38, 3.8, 4.8) + hole(k, 214, 39, 4.8, 2.8, -4) + hole(k, 233, 41, 2, 1.5), 193, 51),
      },
      pieces: { skull: { parts: ["neck", "skull"], box: [148, 4, 94, 64] }, body: { parts: ["legFar", "foreFar", "spine", "ribs", "pelvis", "legNear", "foreNear"], box: [94, 38, 82, 90] },
        tail: { parts: ["tail"], box: [0, 46, 110, 50] } },
    },
    ankylo: {
      // low and wide: short sturdy legs, the armour hugging a flat back, the club tail held low
      parts: {
        tail: (k) => chain(k, [[22, 102], [46, 99], [70, 94], [92, 88]], 9, 3.4, 8, 0.3),
        // the tail club: two big bony lobes either side of the tail's end, knobbly, held low
        club: (k) => shape(k, "M25 103C25 96.6 18.6 94.6 12 95.4C5.6 95.6 1.6 98 1.8 101.4L4.6 103L1.8 104.6C1.6 108.2 5.6 110.4 12 110.6C18.6 111.4 25 109.4 25 103Z") +
          shadeLine(k, "M5.4 108.2Q12 110.4 20 108.8", 2.2) + suture(k, "M21.6 99Q18 103 21.6 107") +
          [[10, 99.4, 1.4], [10, 106.6, 1.4], [17, 98.6, 1.2], [17, 107.4, 1.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k.bone2}"/>`).join("") +
          `<circle cx="25.6" cy="103" r="2.4" fill="${k.bone}" stroke="${k.O}" stroke-width="${LW}"/>`,
        spine: (k) => chain(k, [[92, 88], [126, 82], [162, 88]], 7, 9, 9, 0.3),
        ribs: (k) => ribs(k, [[92, 88], [126, 82], [162, 88]], [102, 112, 122, 132, 142, 152], [7, 9, 10, 10, 9, 7], 3),
        // the armour: a low shell of bony plates (osteoderms): bands of keeled ovals across the back, big ones on the
        // crest and smaller ones down the flanks, a row of flank spikes along the lower edge and big shoulder spikes
        armour: (k) => {
          const oval = (x, y, rx, ry, rot) => { const d = `M${f(x - rx)} ${y}Q${f(x - rx * 0.5)} ${f(y - ry * 1.3)} ${x} ${f(y - ry * 1.1)}Q${f(x + rx * 0.5)} ${f(y - ry * 1.3)} ${f(x + rx)} ${y}Q${f(x + rx * 0.5)} ${f(y + ry * 1.25)} ${x} ${f(y + ry * 1.05)}Q${f(x - rx * 0.5)} ${f(y + ry * 1.25)} ${f(x - rx)} ${y}Z`;
            return `<g transform="rotate(${rot} ${x} ${y})">${shape(k, d, k.ghost ? k.bone : "#f4e4c3")}${shadeLine(k, `M${f(x - rx * 0.62)} ${y}L${f(x + rx * 0.62)} ${y}`, 1.2)}</g>`; };
          const shell = shape(k, "M80 97C81 77 101 66 126 66C151 66 169 76 172 95C152 91 100 91 80 97Z", k.plate) + shadeLine(k, "M84 93.6Q126 86.4 168 92.4", 2.6);
          const crest = [[96, 80.6, 4.8, 3.4, -32], [108, 74, 5.4, 3.8, -18], [121, 70.6, 5.6, 3.9, -6], [134, 70.4, 5.6, 3.9, 5], [147, 72.8, 5.4, 3.8, 16], [158, 78.4, 4.8, 3.4, 30]];
          const mid = [[90, 89.4, 3.6, 2.7, -30], [101, 84, 4.2, 3, -20], [113, 80.4, 4.4, 3.1, -8], [126, 79.2, 4.6, 3.1, 0], [139, 79.8, 4.4, 3.1, 8], [151, 82.4, 4.2, 3, 18], [162, 87.4, 3.6, 2.7, 28]];
          const low = [[106, 88.2, 3, 2.1, -6], [117, 86.6, 3.2, 2.2, -3], [128, 86.2, 3.2, 2.2, 0], [139, 86.6, 3.2, 2.2, 3], [150, 88, 3, 2.1, 7]];
          return shell + [...low, ...mid, ...crest].map((o) => oval(...o)).join("");
        },
        // flank spikes: a row of triangles sticking out sideways and back from the shell's lower edge, smaller toward
        // the tail (drawn over the legs' tops, the way the real spikes overhang them); the roots tuck under the shell edge
        // flank spikes: a row of cream triangles along the shell's lower edge, pointing back and down, smaller toward
        // the tail; the legs stand in front of them
        flank: (k) => [[170, 93.6, 7.4], [157, 92, 7], [143, 91.3, 6.6], [130, 91.2, 6.2], [117, 91.5, 5.8], [104, 92.3, 5.4]].map(([x, y, h]) =>
          shape(k, `M${f(x + h * 0.8)} ${f(y - 0.4)}L${f(x - h * 1.25)} ${f(y + h * 0.95)}L${f(x - h * 0.8)} ${f(y - 0.4)}Z`, k.plate)).join("") +
          shape(k, "M84 93L72 95.4L83.6 97.4Z", k.plate) + shape(k, "M168 90.6L180 87L171 95Z", k.plate),
        pelvis: (k) => "",
        legFar: (k) => column(k, 112, 94, 10.2, true),
        legNear: (k) => column(k, 100, 95, 10.2),
        foreFar: (k) => column(k, 160, 94, 9.4, true),
        foreNear: (k) => column(k, 148, 95, 9.4),
        neck: (k) => chain(k, [[164, 90], [174, 93]], 2, 8, 8, 0.3),
        skull: (k) => `<g transform="translate(2 24)">${ANKY_SKULL(k)}</g>`,
      },
      pieces: { skull: { parts: ["neck", "skull"], box: [162, 64, 54, 46] }, body: { parts: ["legFar", "foreFar", "spine", "ribs", "armour", "legNear", "foreNear", "flank"], box: [76, 58, 102, 68] },
        tail: { parts: ["tail", "club"], box: [0, 82, 100, 38] } },
    },
    brachio: {
      parts: {
        tail: (k) => chain(k, [[4, 104], [30, 96], [56, 86], [80, 76]], 11, 3, 9, 0.3),
        spine: (k) => chain(k, [[80, 76], [110, 62], [140, 46]], 7, 10, 11, 0.6),
        ribs: (k) => ribs(k, [[80, 76], [110, 62], [140, 46]], [90, 100, 110, 120, 130], [24, 30, 34, 34, 30], 3.2),
        pelvis: (k) => shape(k, "M68 78C72 68 88 66 94 74C93 84 86 89 79 89C71 88 67 84 68 78Z") + shadeLine(k, "M72 82Q80 87 89 83", 2.2),
        legFar: (k) => leg(k, [86, 84], [90, 104], [86, 119], [96, 123], 10, true),
        legNear: (k) => leg(k, [78, 84], [82, 105], [77, 120], [88, 124], 10),
        foreFar: (k) => leg(k, [140, 54], [143, 90], [140, 118], [150, 123], 10.5, true),
        foreNear: (k) => leg(k, [132, 54], [134, 91], [131, 119], [141, 124], 10.5),
        // the long neck (2026-12-27, Jaime: "aren't their necks super long?"): it rises steeply from the shoulders, NECK
        // units higher than the old short one, with more vertebrae the longer it is; the skull rides on top
        neck: (k) => { const X = NECK, pts = [[140, 46], [150, 30], [157, f(14 - X * 0.3)], [163, f(14 - X * 0.62)], [168, f(14 - X * 0.88)], [172, 14 - X]], n = 7 + Math.round(X / 15);
          return neckRibs(k, pts, n, 13, 6.5) + chain(k, pts, n, 13, 6.5, 0.5); },
        skull: (k) => `<g transform="translate(0 ${-NECK})">${BRACHIO_SKULL(k)}</g>`,
      },
      pieces: { skull: { parts: ["skull"], get box() { return [164, -10 - NECK, 50, 38]; } }, neck: { parts: ["neck"], get box() { return [132, 6 - NECK, 46, 50 + NECK]; } },
        body: { parts: ["spine", "ribs", "pelvis"], box: [64, 32, 86, 64] }, tail: { parts: ["tail"], box: [0, 62, 88, 48] },
        legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"], box: [66, 50, 90, 78] } },
    },
  };
  const BRACHIO_SKULL = skullOf((k) => teeth(k, 182, 19.4, 202, 17.8, 2, -1) + shape(k, "M176 19L206 17.4C209 19.4 207 23 202 24L184 25C178 25 175 22 176 19Z") + shadeLine(k, "M181 22.6Q194 23.4 204 20.6", 1.8),
          (k) => teeth(k, 182, 18.4, 206, 16.2, 2, 1) + shape(k, "M176 4C177 -6 190 -7 193 2C193 5 190 6 187 5Z") +
            shape(k, "M168 14C168 6 176 2 184 3L204 7C211 9 212 15 207 17L186 20C176 21 168 20 168 14Z") +
            shadeLine(k, "M172 16.6Q188 18.6 206 15", 2) + suture(k, "M174 7Q178 4.6 183 5M186 5Q187 10 185 15") +
            socket(k, 179, 10, 3.4, 4) + hole(k, 185.4, -1.4, 2.6, 1.8, -10) + hole(k, 206.6, 11, 1.3, 1), 177, 19);
  const SKEL_BOX = [0, 0, 240, 130];
  // how much longer the Brachiosaurus's neck is than the old short one: the game's own size; the museum's Dinosaur Hall
  // passes a much taller one (opts.neck) for its scroll-up-the-neck gallery
  const NECK_GAME = 90;
  let NECK = NECK_GAME;
  const withNeck = (opts, fn) => { const was = NECK; NECK = opts && opts.neck != null ? opts.neck : NECK_GAME; try { return fn(); } finally { NECK = was; } };
  // a skeleton's own box: the usual 240 x 130, taller for the long-necked Brachiosaurus (its head rises above the top)
  const skelBox = (setId, opts) => withNeck(opts, () => setId === "brachio" ? [0, -16 - NECK, 240, 146 + NECK] : SKEL_BOX.slice());
  const splitId = (id) => { const i = id.indexOf("-"); return [id.slice(0, i), id.slice(i + 1)]; };
  // Bone texture. The drawing is copied into a mask (bone white; outlines, holes and soft-outline parts black), and a
  // repeating tile of flat pits, worn nicks and grain dashes is laid through it, so the texture sits only on real bone.
  const DARK = new Set(["#f4e4c3", O, "#b88a64", "#94664a", "#5a3e2a", GHOST.O, GHOST.bone, GHOST.bone2, GHOST.far, "#f2e9d8", "#d2b582"]);
  function textured(svg, box) {
    if (!/fill="#f5e7c8"|stroke="#f5e7c8"|fill="#e9d6ae"|stroke="#e9d6ae"/.test(svg)) return svg;   // nothing solid to texture
    const n = ++uid, m = "fdm" + n, p = "fdp" + n;
    const mask = svg.replace(/(fill|stroke)="([^"]+)"/g, (all, a, c) => (c === "none" ? all : `${a}="${DARK.has(c) ? "#000" : "#fff"}"`))
      .replace(/ class="fd-jaw"/g, "");
    const [x, y, w, h] = box;
    return svg + `<defs><mask id="${m}" maskUnits="userSpaceOnUse" x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}">${mask}</mask>` +
      `<pattern id="${p}" patternUnits="userSpaceOnUse" width="13" height="11" patternTransform="rotate(-18)">` +
      `<ellipse cx="2.4" cy="2.6" rx=".85" ry=".65" fill="#ddc597"/><ellipse cx="8.6" cy="7.4" rx=".55" ry=".45" fill="#ddc597"/>` +
      `<path d="M5.2 1.8H8.4M1.4 7.6H3.8M9.6 3.8H11.6" stroke="#e5cfa4" stroke-width=".7" stroke-linecap="round"/><circle cx="11.4" cy="9.6" r=".4" fill="#d3b886"/></pattern></defs>` +
      `<rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" fill="url(#${p})" mask="url(#${m})"/>`;
  }
  function pieceInner(id, ghost, opts) { return withNeck(opts, () => {
    const [set, part] = splitId(id), D = DINO[set], p = D && D.pieces[part];
    if (!p) return "";
    const k = ghost ? GHOST : SOLID;
    const raw = ORDER.filter((n) => p.parts.includes(n) && D.parts[n]).map((n) => D.parts[n](k)).join("");
    return ghost ? raw : textured(raw, p.box);
  }); }
  // opts.neck: the Brachiosaurus's neck length (the museum's is far taller); its viewBox is then skelBox(setId, opts)
  function skeleton(setId, foundIds, opts = {}) { return withNeck(opts, () => {
    const D = DINO[setId]; if (!D) return "";
    const vb = skelBox(setId, opts);
    const have = new Set(foundIds || []);
    const pieceOf = {}; Object.entries(D.pieces).forEach(([pn, p]) => p.parts.forEach((n) => { pieceOf[n] = setId + "-" + pn; }));
    const body = ORDER.filter((n) => D.parts[n] && pieceOf[n]).map((n) => D.parts[n](have.has(pieceOf[n]) ? SOLID : GHOST)).join("");
    const shadow = opts.ground === false ? "" : `<ellipse cx="128" cy="126" rx="${setId === "ankylo" ? 84 : 96}" ry="4" fill="#5a3e2a" opacity=".09"/>`;
    return `<svg viewBox="${vb.join(" ")}" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true">${shadow}${textured(body, [0, Math.min(-10, vb[1]), 240, Math.max(140, vb[3])])}</svg>`;
  }); }

  // ---------- the other finds: each in its own box ----------
  const ol = (w = LW) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const ink = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  // ---------- drawing kit for the other finds ----------
  // A find is drawn the house way: a flat base, a flat shade (kept inside the shape by a clip), flat highlights, then
  // the one brown outline on top. Sparkles are little four-point stars.
  const plain = (d, c) => `<path d="${d}" fill="${c}"/>`;
  function inside(d, body) { const id = "fdi" + (++uid); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; }
  const solid = (d, c, extras, w = LW) => plain(d, c) + (extras ? inside(d, extras) : "") + `<path d="${d}" fill="none" ${ol(w)}/>`;
  // the shade: the shape filled in its darker tone, then the base again shifted up-left, leaving a crescent low right
  const crescent = (d, base, shade, dx = -2.2, dy = -2.4) => plain(d, shade) + `<path d="${d}" fill="${base}" transform="translate(${dx} ${dy})"/>`;
  const star4 = (x, y, r, c = "#fffaf0") => { const q = r * 0.2;
    return `<path d="M${f(x)} ${f(y - r)}Q${f(x + q)} ${f(y - q)} ${f(x + r)} ${f(y)}Q${f(x + q)} ${f(y + q)} ${f(x)} ${f(y + r)}Q${f(x - q)} ${f(y + q)} ${f(x - r)} ${f(y)}Q${f(x - q)} ${f(y - q)} ${f(x)} ${f(y - r)}Z" fill="${c}" stroke="${O}" stroke-width="${f(Math.max(0.55, r * 0.26))}" stroke-linejoin="round"/>`; };
  const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}A${r} ${r} 0 1 0 ${f(cx + r)} ${f(cy)}A${r} ${r} 0 1 0 ${f(cx - r)} ${f(cy)}Z`;
  const ell = (cx, cy, rx, ry) => `M${f(cx - rx)} ${f(cy)}A${rx} ${ry} 0 1 0 ${f(cx + rx)} ${f(cy)}A${rx} ${ry} 0 1 0 ${f(cx - rx)} ${f(cy)}Z`;
  function spiral(cx, cy, r0, r1, turns) {
    let d = "";
    for (let i = 0; i <= turns * 40; i++) { const t = i / (turns * 40), a = t * turns * Math.PI * 2, r = r0 + (r1 - r0) * t; d += (i ? "L" : "M") + f(cx + Math.cos(a) * r) + " " + f(cy + Math.sin(a) * r); }
    return d;
  }

  // ---------- geodes: a knobbly grey rock, and the four kinds it can open to ----------
  // real geode colours: [light, middle, deep]
  const GEO = { amethyst: ["#e4d2f2", "#ad84d2", "#6c4693"], quartz: ["#ffffff", "#e3eaee", "#a9bac3"], citrine: ["#fde9b0", "#eeb54e", "#b67a24"], agate: ["#efe2c8", "#b5553a", "#8fa1ad"] };
  const GEODE_ROCK = "M5.6 21.4L6.8 14.6L10.6 9.2L15.4 6.4L21.6 5.6L27.4 7.4L32 11.4L34.6 17L35 23.4L32.6 29.4L27.6 33.6L20.6 35.2L13.8 34L8.6 30Z";
  const rockSkin = () => crescent(GEODE_ROCK, "#bba890", "#9d8a71", -2.4, -2.6) +
    `<path d="M10.6 15Q14 8.8 21 8.4" ${ink("#d4c6b1", 2)}/>` +
    [[13, 24, 1.1], [26, 13, 0.9], [29, 25, 1.2], [19, 30, 0.8], [11, 18, 0.7], [23, 21, 0.9], [31, 18, 0.7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8e7b63"/>`).join("") +
    [[16, 13, 1.8], [24, 27, 2], [30, 21, 1.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c7b69e"/><path d="M${x - r * 0.6} ${y + r * 0.5}Q${x} ${y + r} ${x + r * 0.7} ${y + r * 0.3}" ${ink("#a3907a", 0.7)}/>`).join("");
  const geodeShut = () => solid(GEODE_ROCK, "#bba890", rockSkin() + `<path d="M15.4 11L18.2 15.2L16.6 19.4L19 22" ${ink("#857159", 1)}/>`);
  function geodeOpen(c) {
    const cx = 20.6, cy = 19.2, cav = ell(cx, cy, 10.6, 10);
    let core;
    if (c === "agate") {   // banded agate: wobbly rings of rust, cream and blue-grey round a little sparkly crystal heart
      const [cream, rust, grey] = GEO.agate, cols = [rust, cream, grey, "#d9a27c", cream];
      core = "";
      cols.forEach((col, i) => {
        const k = 1 - i * 0.17; let d = "";
        for (let a = 0; a <= 360; a += 10) { const t = (a * Math.PI) / 180, wob = 1 + 0.1 * Math.sin(3 * t + i * 0.7) + 0.05 * Math.sin(5 * t + i);
          d += (a ? "L" : "M") + f(cx + 0.6 * i * 0.3 + Math.cos(t) * 10.6 * k * wob) + " " + f(cy - 0.3 * i * 0.3 + Math.sin(t) * 10 * k * wob); }
        core += `<path d="${d}Z" fill="${col}"/>`;
      });
      core += [[0, 0], [1.4, -0.6], [-1, 0.8], [0.6, 1.2]].map(([dx, dy]) => `<path d="M${f(cx + 1 + dx - 0.9)} ${f(cy - 0.4 + dy + 0.8)}L${f(cx + 1 + dx)} ${f(cy - 0.4 + dy - 1)}L${f(cx + 1 + dx + 0.9)} ${f(cy - 0.4 + dy + 0.8)}Z" fill="#fbfcfc" stroke="#a9bac3" stroke-width=".4"/>`).join("") +
        `<path d="${cav}" fill="none" stroke="#7d5a48" stroke-width=".6"/>`;
    } else {
      const [l, m, dp] = GEO[c] || GEO.amethyst, line = c === "quartz" ? "#9fb1ba" : dp;
      const tri = (a, w, r0, r1) => {   // one crystal point: two flat facets, light and middle
        const p1 = [cx + Math.cos(a - w) * 10.8 * r0, cy + Math.sin(a - w) * 10.2 * r0], p2 = [cx + Math.cos(a + w) * 10.8 * r0, cy + Math.sin(a + w) * 10.2 * r0],
          tip = [cx + Math.cos(a) * 10.8 * r1, cy + Math.sin(a) * 10.2 * r1], mid = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
        const P = (p) => `${f(p[0])} ${f(p[1])}`;
        return `<path d="M${P(p1)}L${P(tip)}L${P(mid)}Z" fill="${l}"/><path d="M${P(mid)}L${P(tip)}L${P(p2)}Z" fill="${m}"/>` +
          `<path d="M${P(p1)}L${P(tip)}L${P(p2)}" fill="none" stroke="${line}" stroke-width=".55" stroke-linejoin="round"/>`;
      };
      core = `<path d="${cav}" fill="${dp}"/>`;
      for (let i = 0; i < 14; i++) core += tri((i / 14) * Math.PI * 2 + 0.1, 0.24, 1.02, i % 2 ? 0.5 : 0.42);
      for (let i = 0; i < 9; i++) core += tri((i / 9) * Math.PI * 2 + 0.35, 0.36, 0.52, 0.2);
      core += star4(cx - 4.4, cy - 3.8, 1.9) + star4(cx + 4.6, cy + 3, 1.2);
    }
    // the rind: the rock skin, a thin milky band of chalcedony, then the hollow full of crystals
    // the rough outside shows low down; the flat cut face is lighter, with a milky chalcedony band round the hollow
    const face = "M7.4 19.4L8.8 13.6L12.4 9L17 6.8L22.6 6.4L28 8.2L32 12L33.8 17L33.6 22.6L31 27.6L26 30.8L19.6 31.6L13.4 30.4L9 26.6Z";
    return solid(GEODE_ROCK, "#9d8a71", rockSkin() + `<path d="${face}" fill="#cbbaa2"/><path d="${face}" fill="none" stroke="#a8957c" stroke-width=".9" stroke-linejoin="round"/>` +
      `<path d="M10 22L12 25.6M30.6 13.6L32 17M13.6 9.6L16 8.6" ${ink("#b3a088", 0.8)}/>` +
      `<path d="${ell(cx, cy, 12, 11.4)}" fill="#efe9df"/><path d="${ell(cx, cy, 12, 11.4)}" fill="none" stroke="#d6cdc0" stroke-width=".8"/><path d="${ell(cx, cy, 11.2, 10.6)}" fill="#e2dacd"/>` + core +
      `<path d="${cav}" fill="none" ${ol(0.9)}/>`);
  }

  // ---------- every other find ----------
  // the cowboy boot, side on, toe to the right, standing on a level floor at y 39: a tall shaft with a scalloped top,
  // the foot (vamp) curving down to a snip toe that rests on the floor, an arched shank, and an underslung riding heel
  const BOOT_SHAFT = "M8 3.2Q11.6 3 14.4 6.2Q17.2 3 21 2.8L20.6 12Q20.4 17 21.2 20.6L8 27Q8.8 20 8 12Z";
  const BOOT_FOOT = "M8 25.6Q14.6 24.6 21.2 20.2Q21.4 25.6 26.4 27.6C29.8 29 33 30.8 35.4 32.6L36.4 33L36.4 35.2C34.8 36.4 33.2 36.8 31.4 36.8H23.6C21.4 36.8 19.6 35.8 17.2 34.8H8C7 32 7 29 8 25.6Z";
  const BOOT_SOLE = "M17 34.4C19.4 35.6 21.4 36.8 23.6 36.8H31.4C33.2 36.8 35 36.4 36 35.2C36.8 36.8 35.2 38.4 32.4 38.4H23.4C21 38.4 19 37.2 17 36Z";
  const BOOT_HEEL = "M7.8 34.4H17.8L15 38.4H10.2Z";
  const NUGGET = "M2.6 12.4C2 9.6 3 7.6 4.8 6.6C5.6 4.2 8 3 10.2 3.6C12.4 2.4 15.6 3.4 16.6 5.8C18.4 7.4 18.4 10.4 17.2 12C17.4 14.8 15 17 12.4 16.6C10 17.8 6.6 17.4 5.4 15.6C3.8 15.2 2.8 14 2.6 12.4Z";
  const PAWN = { base: "M1.4 32.4C1.4 30.6 2.6 29.8 4.2 29.8H15.8C17.4 29.8 18.6 30.6 18.6 32.4V37.2H1.4Z", plinth: "M3.4 29.8C3.4 28 4.8 26.8 6.6 26.8H13.4C15.2 26.8 16.6 28 16.6 29.8Z",
    body: "M6.8 16H13.2C13.2 20.8 14.2 24 16 26.8H4C5.8 24 6.8 20.8 6.8 16Z", collar: "M3.6 15.6C3.6 13.8 4.8 12.8 6.6 12.8H13.4C15.2 12.8 16.4 13.8 16.4 15.6C16.4 16.8 15.6 17.4 14.4 17.4H5.6C4.4 17.4 3.6 16.8 3.6 15.6Z", head: circ(10, 8.2, 5.4) };
  const PIN = "M10 3C13.6 3 14.4 6 14 9.6C13.8 12 12.6 13.4 12.2 15C16 20 17 26 16 31C15.2 35.6 13 37.4 10 37.4C7 37.4 4.8 35.6 4 31C3 26 4 20 7.8 15C7.4 13.4 6.2 12 6 9.6C5.6 6 6.4 3 10 3Z";
  const ITEMS = {
    ammonite: { box: [0, 0, 40, 40], draw: () => {
      const shell = circ(20, 20.5, 16);
      let ribs = "";
      for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, b = a + 0.2, r0 = 10.6, r1 = 15.4;
        ribs += `<path d="M${f(20 + Math.cos(a) * r0)} ${f(20.5 + Math.sin(a) * r0)}Q${f(20 + Math.cos(b) * 13.4)} ${f(20.5 + Math.sin(b) * 13.4)} ${f(20 + Math.cos(a + 0.08) * r1)} ${f(20.5 + Math.sin(a + 0.08) * r1)}" ${ink("#c99d63", 1.15)}/>`; }
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + 0.2;
        ribs += `<path d="M${f(20 + Math.cos(a) * 4.6)} ${f(20.5 + Math.sin(a) * 4.6)}L${f(20 + Math.cos(a + 0.18) * 9.6)} ${f(20.5 + Math.sin(a + 0.18) * 9.6)}" ${ink("#cfa76f", 0.95)}/>`; }
      return solid(shell, "#efd6a6", crescent(shell, "#efd6a6", "#ddb983") + ribs + `<path d="${spiral(20, 20.5, 1.4, 10.6, 2.2)}" ${ink("#a47546", 1.8)}/>` +
        `<circle cx="20" cy="20.5" r="2" fill="#c49660"/><path d="M8.6 13Q12 7.4 18.6 6" ${ink("#fbecd0", 2)}/>`);
    } },
    trilobite: { box: [0, 0, 40, 40], draw: () => {
      const slab = "M5 8.4C9 3.4 30.6 2.6 35 7.4C39 13 38.4 30 34.4 35C29.4 39 11 39 6 34.4C2 29.6 2 13.4 5 8.4Z";
      const head = "M9 13.4C10 7.4 15 5.2 20 5.2C25 5.2 30 7.4 31 13.4C31 15.4 29.4 16.4 27.4 16.4H12.6C10.6 16.4 9 15.4 9 13.4Z";
      let segs = "";
      for (let i = 0; i < 7; i++) { const y = 16.8 + i * 1.84, hw = 11 - i * 0.62;
        const d = `M${f(20 - hw)} ${f(y)}H${f(20 + hw)}Q${f(20 + hw + 1)} ${f(y + 0.92)} ${f(20 + hw)} ${f(y + 1.84)}H${f(20 - hw)}Q${f(20 - hw - 1)} ${f(y + 0.92)} ${f(20 - hw)} ${f(y)}Z`;
        segs += `<path d="${d}" fill="${i % 2 ? "#a3815a" : "#ab8962"}" ${ol(0.8)}/><rect x="17" y="${f(y + 0.3)}" width="6" height="1.3" rx=".6" fill="#c2a077"/>`; }
      return solid(slab, "#d3c4a9", crescent(slab, "#d3c4a9", "#bcab8d", -2.6, -2.6) + `<circle cx="9" cy="30" r=".9" fill="#b3a283"/><circle cx="33" cy="10" r=".7" fill="#b3a283"/>`) +
        `<path d="M10 15L6.4 23L11.8 16.2Z" fill="#a3815a" ${ol(1)}/><path d="M30 15L33.6 23L28.2 16.2Z" fill="#a3815a" ${ol(1)}/>` + segs +
        `<path d="M14.4 29.8H25.6C25.6 33.2 23 35.6 20 35.6C17 35.6 14.4 33.2 14.4 29.8Z" fill="#ab8962" ${ol(1)}/><path d="M18 30.4H22L21.4 33.6H18.6Z" fill="#c2a077"/>` +
        solid(head, "#ab8962", `<path d="M17.4 7.6C17.4 6.4 22.6 6.4 22.6 7.6L22 15H18Z" fill="#c2a077"/><path d="M11.6 11Q14.6 7.4 17.4 7" ${ink("#d1b28a", 1.2)}/>`, 1.2) +
        `<path d="M12 11.4Q13.8 9.2 15.4 11.4Z" fill="#7d5f40"/><path d="M28 11.4Q26.2 9.2 24.6 11.4Z" fill="#7d5f40"/>`;
    } },
    fish: { box: [2.4, 2.4, 56, 15.4], draw: () => {
      const slab = "M3 7C4 3.6 9 2.6 14 3H50C55 3 58 5.4 58 9.4C58 14.4 55 17.2 50 17.2H10C5 17.2 2.6 14 3 10Z";
      const body = "M9.4 10C13.6 4.4 26 4 36 7.2L44.6 4.4L43 10L44.6 15.6L36 12.8C26 16 13.6 15.6 9.4 10Z";
      let ribs = "";
      for (let x = 19; x <= 34; x += 2.2) ribs += `<path d="M${f(x)} 6.8Q${f(x + 1.3)} 10 ${f(x)} 13.2" ${ink("#7f6344", 0.75)}/>`;
      return solid(slab, "#dacbae", crescent(slab, "#dacbae", "#c3b190", -2.2, -2) + `<circle cx="52" cy="6" r=".8" fill="#b8a585"/><circle cx="6" cy="13" r=".7" fill="#b8a585"/>`) +
        `<path d="M24 6.4L27.4 3.4L31.4 6.8Z" fill="#b19370" ${ol(0.9)}/><path d="M28.4 13.4L31.4 16.4L34.4 13Z" fill="#b19370" ${ol(0.9)}/>` +
        solid(body, "#b8996f", `<path d="M9 10.6C14 14.6 26 15 36 11.6L44 14.4V20H9Z" fill="#a8885f"/>`, 1.1) +
        `<path d="M16 6.4Q18.8 10 16 13.6" ${ink("#7f6344", 1)}/><path d="M17 10H38.6" ${ink("#7f6344", 1)}/>${ribs}` +
        `<path d="M38.4 8L43 6M38.4 10H43M38.4 12L43 14" ${ink("#7f6344", 0.7)}/><circle cx="12.8" cy="9" r="1.3" fill="#6e5236"/><path d="M12 7.4Q15 5.6 19 5.8" ${ink("#cfb48d", 0.9)}/>`;
    } },
    wood: { box: [1.4, 3, 56.6, 14], draw: () => {
      const log = "M7 3.6H50C55 3.6 57.4 6.6 57.4 10C57.4 13.4 55 16.4 50 16.4H7C4 16.4 2 13.4 2 10C2 6.6 4 3.6 7 3.6Z";
      return solid(log, "#c59a72", `<rect x="0" y="11.6" width="60" height="6" fill="#ac7f59"/><path d="M6 6.6Q14 5.4 22 6.8T38 6.4T48 6.8" ${ink("#9a6d4b", 1.1)}/>` +
        `<path d="M8 10.2Q18 9 28 10.4T46 10" ${ink("#a67652", 1)}/><path d="M10 14Q20 13 30 14.2T47 13.6" ${ink("#8e6344", 1)}/>` +
        `<ellipse cx="25" cy="8.6" rx="2.6" ry="1.5" fill="#9a6d4b"/><ellipse cx="25" cy="8.6" rx="1.2" ry=".6" fill="#d8ae84"/><path d="M8 5.4H20" ${ink("#dcb48c", 1.2)}/>` +
        `<path d="M34 12.6L37 13.4L40 12.4" ${ink("#d88f72", 1.3)}/><path d="M14 12.4L16 13.2" ${ink("#8fa1ad", 1.2)}/>`) +
        solid(ell(50.6, 10, 5.6, 6), "#e8bd90", `<path d="${ell(50.6, 10, 4.2, 4.6)}" fill="#d9946e"/><path d="${ell(50.6, 10, 3, 3.3)}" fill="#efcca0"/>` +
          `<path d="${ell(50.6, 10, 1.8, 2)}" fill="#c87a5e"/><path d="${ell(50.6, 10, 0.7, 0.8)}" fill="#8fa1ad"/>`, 1.3) +
        `<path d="M50.6 4.4L49.8 8.2L51.4 9.6" ${ink(O, 0.8)}/>`;
    } },
    // ammolite: a face-on ammonite of opal-like shell, each whorl band in long flat patches of soft red, green, gold
    // and teal, the whorl outlines and the spiral kept clear; it sits in the middle of its 2 x 1 tile
    ammolite: { box: [0, 0, 40, 20], draw: () => {
      const cx = 20, cy = 10, arc = (r0, r1, a0, a1) => { const P = (r, a) => `${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)}`;
        return `M${P(r0, a0)}L${P(r1, a0)}A${r1} ${r1} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${P(r1, a1)}L${P(r0, a1)}A${r0} ${r0} 0 ${a1 - a0 > Math.PI ? 1 : 0} 0 ${P(r0, a0)}Z`; };
      const bands = [[5.8, 9, ["#d8695c", "#7fbf6a", "#e3b84c"], 0.4], [3, 5.8, ["#5fb0b4", "#d8695c", "#7fbf6a"], 1.7], [0.8, 3, ["#e3b84c", "#5fb0b4"], 0.9]];
      let g = "";
      bands.forEach(([r0, r1, cols, off]) => cols.forEach((c, i) => { const a0 = off + (i / cols.length) * Math.PI * 2, a1 = off + ((i + 1) / cols.length) * Math.PI * 2;
        g += `<path d="${arc(r0, r1, a0, a1)}" fill="${c}"/>`; }));
      let ribs = "";
      for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; ribs += `M${f(cx + Math.cos(a) * 6.2)} ${f(cy + Math.sin(a) * 6.2)}L${f(cx + Math.cos(a + 0.1) * 8.6)} ${f(cy + Math.sin(a + 0.1) * 8.6)}`; }
      return `<ellipse cx="20" cy="10.2" rx="10.8" ry="9.8" fill="#4b3a33" ${ol(1.2)}/>` + g +
        `<path d="${ribs}" fill="none" stroke="#3a2c27" stroke-width=".5" opacity=".55"/>` +
        `<circle cx="${cx}" cy="${cy}" r="5.8" fill="none" stroke="#3a2c27" stroke-width=".9"/><circle cx="${cx}" cy="${cy}" r="3" fill="none" stroke="#3a2c27" stroke-width=".8"/>` +
        `<path d="${spiral(cx, cy, 0.8, 9, 2.2)}" fill="none" stroke="#3a2c27" stroke-width="1"/><path d="M13.4 6Q15.6 2.6 20 2.2" ${ink("#fbe8c4", 1.2)}/>` +
        `<circle cx="${cx}" cy="${cy}" r="9" fill="none" ${ol(1.4)}/>` + star4(31.4, 3.6, 2.2);
    } },
    amber: { box: [0, 0, 20, 20], draw: () => {
      const drop = "M10 2C15 6 17.5 9.5 17.5 12.6C17.5 16.6 14.4 18.6 10 18.6C5.6 18.6 2.5 16.6 2.5 12.6C2.5 9.5 5 6 10 2Z";
      return solid(drop, "#f2a83c", crescent(drop, "#f2a83c", "#d98428", -1.4, -1.6) +
        `<path d="M8.6 11.6L7 10.6M8.6 13.2L6.8 13.6M8.6 14.8L7.2 16M12.4 11.6L14 10.6M12.4 13.2L14.2 13.6M12.4 14.8L13.8 16" ${ink("#7a4a24", 0.7)}/>` +
        `<ellipse cx="10.5" cy="13.4" rx="2.3" ry="3" fill="#7a4a24"/><circle cx="10.5" cy="9.8" r="1.25" fill="#7a4a24"/><path d="M10.5 10.8V16.2" ${ink("#a5672e", 0.5)}/>` +
        `<path d="M5 12.6C5 10.2 6.2 8.2 8 6.6" ${ink("#ffd88a", 1.5)}/><circle cx="14" cy="15.6" r=".6" fill="#ffd88a"/>`, 1.3) + star4(16.4, 4.4, 2.2);
    } },
    geode: { box: [0, 0, 40, 40], draw: geodeShut },
    "geode-amethyst": { box: [0, 0, 40, 40], draw: () => geodeOpen("amethyst") },
    "geode-quartz": { box: [0, 0, 40, 40], draw: () => geodeOpen("quartz") },
    "geode-citrine": { box: [0, 0, 40, 40], draw: () => geodeOpen("citrine") },
    "geode-agate": { box: [0, 0, 40, 40], draw: () => geodeOpen("agate") },
    // a chunky nugget: warm faceted gold, a deep shadow underneath, and sparkles
    gold: { box: [0, 0, 20, 20], draw: () =>
      solid(NUGGET, "#f4bf3e", `<path d="M2.6 12.4L7 9.4L11.4 7.8L13.4 10.6L17.8 10.2L16.2 14.8L11 17L5.6 16.2Z" fill="#e8a52c"/>` +
        `<path d="M3.8 7.4L7.8 3.8L12.6 3L11.4 7.8L7 9.4Z" fill="#ffe27c"/><path d="M12.6 3L16.4 5.4L17.8 10.2L13.4 10.6L11.4 7.8Z" fill="#f8cd52"/>` +
        `<path d="M5.6 16.2L11 17L16.2 14.8L14.6 13.4L10.4 15L6.6 14.6Z" fill="#c9861c"/>` +
        `<path d="M7 9.4L11.4 7.8L13.4 10.6M11.4 7.8L12.6 3" ${ink("#d9962a", 0.6)}/><path d="M5.2 6.8L7.4 5" ${ink("#fff6cc", 1.2)}/><circle cx="9.6" cy="12.4" r=".7" fill="#ffe27c"/>`, 1.3) +
      star4(17, 3.2, 2.6) + star4(3, 3.4, 1.4) + star4(18.2, 15.6, 1.1, "#ffe9a0") },
    spur: { box: [0, 0, 40, 40], draw: () =>
      tube(SOLID, "M7 10C6 22 11 28 20 26.4", 3.8, "#c3bdae") + `<path d="M8 12C7.6 20 11 25 18 24.6" ${ink("#e2ddd2", 1)}/>` + tube(SOLID, "M20 26.4L28 23.8", 2.8, "#c3bdae") +
      solid("M2.6 6.4C2.6 5.4 3.4 4.6 4.4 4.6H11C12 4.6 12.8 5.4 12.8 6.4V11.6C12.8 12.6 12 13.4 11 13.4H4.4C3.4 13.4 2.6 12.6 2.6 11.6Z", "#a9663c",
        `<rect x="0" y="10.6" width="16" height="4" fill="#8e5230"/><path d="M4.4 6.6H11" ${ink("#c9875a", 1)}/>`, 1.3) +
      `<rect x="5.4" y="6.6" width="4.4" height="4.8" rx="1" fill="none" stroke="${O}" stroke-width="2.6"/><rect x="5.4" y="6.6" width="4.4" height="4.8" rx="1" fill="none" stroke="#e8bb5a" stroke-width="1.2"/>` +
      (() => { let d = ""; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, r = i % 2 ? 3 : 7.6; d += (i ? "L" : "M") + f(32 + Math.cos(a) * r) + " " + f(22 + Math.sin(a) * r); } return solid(d + "Z", "#e4bd5e", `<path d="M26 22L32 16L38 22H32Z" fill="#f3d686"/><path d="M28 26L32 22L36 26Z" fill="#c99a3c"/>`, 1.3); })() +
      `<circle cx="32" cy="22" r="2" fill="#c99a3c" ${ol(1)}/><circle cx="31.4" cy="21.4" r=".6" fill="#f3d686"/>` + star4(36.6, 13.4, 1.6) },
    horseshoe: { box: [0, 0, 40, 40], draw: () => {
      const d = "M11 7C5 20 9 33 20 33C31 33 35 20 29 7";
      return tube(SOLID, d, 7.4, "#a8a49a") + `<path d="M8.6 12C6.4 20 9 29 16 31.4" ${ink("#cdcac2", 1.4)}/>` +
        `<path d="M11.4 9.4C7.6 20 10.6 30.4 20 30.4C29.4 30.4 32.4 20 28.6 9.4" ${ink("#827e75", 1.5)}/>` +
        [[9.6, 15], [9.2, 21.6], [11.6, 27], [30.4, 15], [30.8, 21.6], [28.4, 27]].map(([x, y]) => `<rect x="${x - 0.9}" y="${y - 1.3}" width="1.8" height="2.6" rx=".5" fill="${O}"/>`).join("") +
        `<path d="M9.2 7.2H12.8M27.2 7.2H30.8" ${ink(O, 2.4)}/><circle cx="25.4" cy="31" r="1.2" fill="#b0714a"/><circle cx="13" cy="25" r=".8" fill="#b0714a"/><circle cx="31" cy="12" r=".9" fill="#b0714a"/>`;
    } },
    // the cowboy boot: tan shaft with flame-and-scroll stitch rows and a contrast inlay along the scalloped top, pull
    // straps, a chocolate foot with a stitched toe cap and heel counter, a welt line, a stacked riding heel, a bit of dust
    boot: { box: [0, 0, 40, 40], draw: () => {
      const strap = (d) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#7a4424" stroke-width="1.4" stroke-linecap="round"/>`;
      const stitch = (d, c, w = 0.75) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="1.2 .9"/>`;
      const scroll = (m) => { const X = (x) => f(m ? 28.8 - (x - 1.4) : x - 1.4);   // mirrored about x 14.4   // one half of the stitch pattern, mirrored about x 16
        return stitch(`M${X(10.4)} 21.4C${X(9.8)} 16 ${X(10.8)} 11.6 ${X(13.2)} 10.4C${X(14.8)} 9.6 ${X(15.6)} 11 ${X(14.6)} 11.8C${X(13.8)} 12.4 ${X(13)} 11.6 ${X(13.6)} 11`, "#fff1d6") +
          stitch(`M${X(12.4)} 21.4C${X(12.2)} 17.6 ${X(12.8)} 15 ${X(14.4)} 13.8`, "#2f8a8a");
      };
      return strap("M9 5.2C8.8 2.6 11 2.4 11 5") + strap("M17.6 5C17.6 2.4 19.8 2.6 19.6 5.2") +
        solid(BOOT_SHAFT, "#d99a5b", `<path d="M18.8 0H26V28H19.6Q19.6 20 19.4 12Z" fill="#c4844a"/>` +
          `<path d="M8 3.2Q11.6 3 14.4 6.2Q17.2 3 21 2.8" fill="none" stroke="#9c5a32" stroke-width="3.2"/>` + stitch("M8.4 5.2Q11.8 5 14.4 8.8Q17 5 20.6 4.8", "#fff1d6", 0.6) +
          stitch("M10.4 10.6Q14.4 13.2 18.4 10.6", "#2f8a8a", 0.7) + scroll(false) + scroll(true) +
          `<path d="M14.4 21Q13 18.4 14.4 16.2Q15.8 18.4 14.4 21Z" fill="#2f8a8a"/><path d="M9.2 9Q10.2 7.8 11.4 8.2" ${ink("#efbf86", 1)}/>`) +
        solid(BOOT_FOOT, "#8a4a26", `<path d="M5 33H41V38H5Z" fill="#743c1e"/>` +
          `<path d="M28.6 27.4Q26.8 32 27.6 37H40V27.4Z" fill="#7a3f1f"/>` + stitch("M27.6 28.4Q26 32.2 26.6 36.2", "#e8b783", 0.65) +
          `<path d="M4 25Q11.4 26.2 13 35H4Z" fill="#7a3f1f"/>` + stitch("M8 26.8Q11.2 28 11.8 34.2", "#e8b783", 0.65) +
          `<path d="M22.4 25.4Q26.4 28.4 31 30" ${ink("#ad6a3e", 1.2)}/>` + stitch("M15 29Q18.6 27.4 22.4 28.8", "#e8b783", 0.6)) +
        `<path d="M8 25.6Q14.6 24.6 21.2 20.2" ${ink(O, 1.1)}/>` +
        solid(BOOT_SOLE, "#4f2c16", `<path d="M17 35.2C19.4 36.4 21.6 37.4 23.6 37.4H31.6C33.6 37.4 35.2 37 36.2 36.2" ${ink("#d9a46c", 0.55)}/>`, 1.2) +
        solid(BOOT_HEEL, "#5c3319", `<path d="M7 37H18V40H7Z" fill="#3e220f"/><path d="M8.6 35.6H17M9.2 36.4H16.4" ${ink("#7a4a28", 0.55)}/>`, 1.3) +
        `<ellipse cx="29.4" cy="34.2" rx="2" ry=".75" fill="#c79a6c"/><circle cx="11" cy="31" r=".6" fill="#c79a6c"/><circle cx="24.6" cy="34.6" r=".5" fill="#c79a6c"/>`;
    } },
    golfball: { box: [0, 0, 20, 20], draw: () => {
      const ball = circ(10, 10.4, 7.4);
      return solid(ball, "#f7f3ea", crescent(ball, "#f7f3ea", "#e0d9c9", -1.3, -1.4) +
        [[7, 7.6], [10.2, 6.4], [13.4, 7.8], [5.8, 10.8], [9, 10], [12.4, 10.6], [15, 11.4], [7.4, 13.6], [10.8, 13.8], [13.6, 14.6], [5.4, 14.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".95" fill="#e3dccd"/><path d="M${x - 0.7} ${y - 0.3}Q${x} ${y - 1.1} ${x + 0.7} ${y - 0.3}" ${ink("#c9c0ad", 0.4)}/>`).join("") +
        `<path d="M5 7.6Q6.6 5 9 4.2" ${ink("#ffffff", 1.4)}/><path d="M13 16.6Q14.6 16.6 15.6 15.4" ${ink("#b9d993", 1.2)}/>`, 1.3);
    } },
    hubcap: { box: [0, 0, 40, 40], draw: () => {
      const cap = circ(20, 20.5, 16);
      return solid(cap, "#cfd6db", crescent(cap, "#cfd6db", "#aab4bc", -2, -2.2) + `<path d="${circ(20, 20.5, 11.8)}" fill="#e7ebee"/><path d="${circ(20, 20.5, 11.8)}" fill="none" stroke="#a3adb5" stroke-width="1.2"/>` +
        Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return `<path d="M${f(20 + Math.cos(a) * 4.8)} ${f(20.5 + Math.sin(a) * 4.8)}L${f(20 + Math.cos(a) * 11)} ${f(20.5 + Math.sin(a) * 11)}" ${ink("#a3adb5", 2.2)}/>` +
          `<circle cx="${f(20 + Math.cos(a + 0.63) * 7.6)}" cy="${f(20.5 + Math.sin(a + 0.63) * 7.6)}" r="1" fill="#8f99a2"/>`; }).join("") +
        `<path d="M8.4 14Q11 8 17.4 6" ${ink("#ffffff", 1.8)}/>`) + `<circle cx="20" cy="20.5" r="4.6" fill="#f2b84b" ${ol(1.3)}/><path d="M18 19Q19 17.6 20.6 17.6" ${ink("#fbe1a0", 1)}/>` + star4(31, 9.4, 2);
    } },
    // the shared china teacup, emptied (no tea: it was lost a while ago)
    teacup: { box: [-20, -40, 40, 40], draw: () => (window.HOUSE_PROPS ? HOUSE_PROPS.svg("teacup", { x: 0, y: -4, size: 38, variant: 0 })
      .replace(/<ellipse[^>]*fill="#a8642e"[^>]*\/>/, "").replace(/<path[^>]*stroke="#c98a52"[^>]*\/>/, "") :
      `<path d="M-14 -30H12C12 -18 6 -10 -1 -10C-8 -10 -14 -18 -14 -30Z" fill="#fff4ea" ${ol()}/><ellipse cx="0" cy="-8" rx="17" ry="3.4" fill="#fff4ea" ${ol()}/>`) },
    pin: { box: [0, 0, 20, 40], draw: () =>
      solid(PIN, "#fbf5e8", `<path d="M11.6 0H20V40H12.6C14.8 34 15.6 26 13 18.4C13.4 16 15 13 13.6 8Z" fill="#e8dfcc"/>` +
        `<path d="M5.8 11.2Q10 12.6 14.2 11.2" ${ink("#e0574b", 1.7)}/><path d="M6.4 13.7Q10 15 13.6 13.7" ${ink("#e0574b", 1.7)}/>` +
        `<path d="M6.8 20Q5.6 26 7 31" ${ink("#ffffff", 1.6)}/><path d="M7.6 4.6Q8.6 3.6 10 3.8" ${ink("#ffffff", 1.2)}/><path d="M12.4 27.4L13.6 28.4" ${ink("#cfc4ae", 0.8)}/>`, 1.3) },
    // a Little Pinball steel ball: cool grey, a dark lower half, a bright window reflection
    pinball: { box: [0, 0, 20, 20], draw: () => {
      const ball = circ(10, 10.4, 7.6);
      return `<ellipse cx="10.6" cy="18.4" rx="6" ry="1.2" fill="#5a3e2a" opacity=".12"/>` +
        solid(ball, "#b3bdc6", `<rect x="0" y="10.6" width="20" height="10" fill="#7f8b96"/><path d="M2 10.6Q10 8.6 18 10.6V11.6Q10 9.6 2 11.6Z" fill="#eef1f3"/>` +
          `<path d="${ell(13.6, 15, 3.4, 1.6)}" fill="#7f8b96"/><path d="M5.2 7.6Q6.4 4.6 9.2 3.8" ${ink("#ffffff", 1.6)}/><rect x="11.4" y="5" width="2.4" height="2" rx=".5" fill="#ffffff"/>`, 1.3) + star4(16.4, 3.6, 1.8);
    } },
    // a chess pawn: an ivory-wood piece, turned, with a shaded right side
    pawn: { box: [0, 0, 20, 40], draw: () => {
      const sh = (d, c1, c2) => solid(d, c1, `<rect x="12.4" y="0" width="10" height="40" fill="${c2}"/>`, 1.3);
      const W1 = "#dba46a", W2 = "#b97e48";
      return sh(PAWN.base, "#a86b3c", "#8c5630") + `<path d="M2.6 33.6H17.4" ${ink("#c88a54", 1)}/>` + sh(PAWN.plinth, W1, W2) + sh(PAWN.body, W1, W2) +
        `<path d="M8.4 18.4Q8.2 23 6.4 26" ${ink("#f2c995", 1.3)}/>` + sh(PAWN.collar, W1, W2) + sh(PAWN.head, W1, W2) +
        `<path d="M6.4 7Q7.2 4.4 9.8 3.8" ${ink("#f2c995", 1.4)}/><path d="M6 21H6.8M13.4 22.6H14" ${ink("#a56d3c", 0.8)}/>`;
    } },
  };
  function box(id) { if (ITEMS[id]) return ITEMS[id].box; const [set, part] = splitId(id), D = DINO[set]; return D && D.pieces[part] ? D.pieces[part].box : [0, 0, 40, 40]; }
  // the inside of any find, in its own box
  function inner(id, ghost) {
    if (ITEMS[id]) {
      const s = ITEMS[id].draw();
      return ghost ? s.replace(/fill="(?!none)[^"]*"/g, `fill="${GHOST.bone2}"`).replace(/stroke="(?!none)[^"]*"/g, `stroke="${GHOST.O}"`) : s;
    }
    return pieceInner(id, ghost);
  }
  const find = (id, o = {}) => { const b = box(id); return `<svg viewBox="${b.join(" ")}" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true">${inner(id, o.ghost)}</svg>`; };

  // ---------- the rock wall ----------
  // each site's rock (from the approved mock-up): one colour set per layer left, [face, side, lip line] -- cream on top,
  // then ochre, then rust; hard stone is a faceted grey cobble; the dug floor is clay. River and canyon are tinted cousins.
  const SITE = {
    hoodoo: { layer: { 3: ["#f8e6c2", "#e2c597", "#fbefd6"], 2: ["#f4c17c", "#dca35e", "#f8d6a2"], 1: ["#eda07a", "#d4845e", "#f4bfa0"] },
      stone: { 3: ["#d6cac1", "#b8a89d"], 2: ["#c6b8ad", "#a8978c"], 1: ["#b6a79c", "#988779"] }, floor: "#a9724f", speck: "#96633f", sky: "#d4ecf1", cliff: "#efc28d", cliffD: "#e3a473", cliffL: "#f7dcb6", rock: ["#f8e6c2", "#f4c17c", "#eda07a"] },
    river: { layer: { 3: ["#eee8d6", "#d2c9ae", "#f6f2e6"], 2: ["#c9d1bd", "#a9b39b", "#dde3d2"], 1: ["#a9b8b0", "#899a92", "#c8d3cd"] },
      stone: { 3: ["#ccd0cc", "#aab0ab"], 2: ["#bcc2bd", "#9aa29c"], 1: ["#adb4af", "#8c958f"] }, floor: "#8c7462", speck: "#7a6352", sky: "#d4ecf1", cliff: "#d8d4bd", cliffD: "#b9bfa8", cliffL: "#ece9dc", rock: ["#eee8d6", "#c9d1bd", "#a9b8b0"] },
    canyon: { layer: { 3: ["#fbdcb0", "#e8b981", "#fde9cc"], 2: ["#efa56c", "#d4874f", "#f6c49b"], 1: ["#d97b62", "#bb6149", "#eba692"] },
      stone: { 3: ["#d4c4bc", "#b5a197"], 2: ["#c4b3aa", "#a69186"], 1: ["#b4a299", "#978277"] }, floor: "#9a5f45", speck: "#854f38", sky: "#fbe6cc", cliff: "#eda775", cliffD: "#d4845e", cliffL: "#f8d2a8", rock: ["#fbdcb0", "#efa56c", "#d97b62"] },
  };
  const hash = (n) => { let x = (n + 1) * 2654435761 >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  const K = 20 / 38, SW = 1.05;   // the mock-up drew 38 px squares; the wall is 20 units a square
  const lineP = (pts, w, c) => `<path d="M${pts.map(([x, y]) => f(x) + " " + f(y)).join("L")}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // one square: a raised tile that gets smaller and shows one lip line per layer left (the mock-up's look)
  function cellRock(pal, d, stone, c, cx, cy) {
    const inset = (d === 3 ? 1.5 : d === 2 ? 3 : 4.5) * K, slab = 3 * K, ledge = d * slab;
    const x = cx * 20 + inset, y = cy * 20 + inset, w = 20 - inset * 2, h = 20 - inset * 2;
    if (stone) {
      const [face, side] = pal.stone[d], fh = h - ledge;
      const body = `M${f(x + 3 * K)} ${f(y + fh * 0.3)}L${f(x + w * 0.3)} ${f(y + K)}L${f(x + w * 0.72)} ${f(y + 2.5 * K)}L${f(x + w - K)} ${f(y + fh * 0.36)}L${f(x + w - 1.5 * K)} ${f(y + h - 3 * K)}Q${f(x + w - 2 * K)} ${f(y + h)} ${f(x + w - 6 * K)} ${f(y + h)}L${f(x + 5 * K)} ${f(y + h)}Q${f(x + K)} ${f(y + h)} ${f(x + 1.5 * K)} ${f(y + h - 4 * K)}Z`;
      let s = `<path d="${body}" fill="${side}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>`;
      for (let k = 1; k < d; k++) s += lineP([[x + 5 * K, y + h - k * slab], [x + w - 5 * K, y + h - k * slab]], 0.75, "#e6ddd6");
      s += `<path d="M${f(x + 3 * K)} ${f(y + fh * 0.3)}L${f(x + w * 0.3)} ${f(y + K)}L${f(x + w * 0.72)} ${f(y + 2.5 * K)}L${f(x + w - K)} ${f(y + fh * 0.36)}L${f(x + w - 1.5 * K)} ${f(y + fh)}L${f(x + 1.5 * K)} ${f(y + fh)}Z" fill="${face}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>` +
        `<path d="M${f(x + 5 * K)} ${f(y + fh * 0.34)}L${f(x + w * 0.32)} ${f(y + 4.5 * K)}L${f(x + w * 0.56)} ${f(y + 6 * K)}L${f(x + w * 0.42)} ${f(y + fh * 0.55)}Z" fill="#ece3dc"/>` +
        `<path d="M${f(x + w * 0.42)} ${f(y + fh * 0.55)}L${f(x + w * 0.56)} ${f(y + 6 * K)}L${f(x + w - 3.5 * K)} ${f(y + fh * 0.4)}L${f(x + w - 4 * K)} ${f(y + fh - 3 * K)}L${f(x + w * 0.5)} ${f(y + fh - 3 * K)}Z" fill="${side}"/>` +
        lineP([[x + w * 0.42, y + fh * 0.55], [x + w * 0.56, y + 6 * K]], 0.7, "#9c8a7e") + lineP([[x + w * 0.72, y + 2.5 * K], [x + w * 0.76, y + 7 * K], [x + w * 0.84, y + 5 * K]], 0.8, O);
      return s;
    }
    const [face, side, lip] = pal.layer[d];
    let s = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(7 * K)}" fill="${side}" stroke="${O}" stroke-width="${SW}"/>`;
    for (let k = 1; k < d; k++) s += lineP([[x + 4 * K, y + h - k * slab], [x + w - 4 * K, y + h - k * slab]], 0.75, lip);
    s += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h - ledge)}" rx="${f(7 * K)}" fill="${face}" stroke="${O}" stroke-width="${SW}"/>`;
    for (let k = 0; k < 4; k++) s += `<ellipse cx="${f(x + 6 * K + hash(c * 7 + k) * (w - 12 * K))}" cy="${f(y + 5 * K + hash(c * 13 + k * 3) * Math.max(0.5, h - ledge - 10 * K))}" rx="${f(1.4 * K)}" ry="${f(1.1 * K)}" fill="${side}"/>`;
    return s;
  }
  function wall(w, o = {}) {
    const pal = SITE[w.site] || SITE.hoodoo, W = w.cols * 20, H = w.rows * 20;
    let s = `<rect width="${W}" height="${H}" fill="${pal.floor}"/>`;
    for (let i = 0; i < w.cols * w.rows * 1.1; i++) s += `<ellipse cx="${f(hash(i * 3 + 1) * W)}" cy="${f(hash(i * 5 + 2) * H)}" rx=".95" ry=".7" fill="${pal.speck}"/>`;
    // the finds show ONLY through squares dug all the way down: everything else is clipped away, so nothing of a find
    // (not a pixel of it, its outline or a tint) shows between or under the rock tiles until you dig down to it
    const cid = "fdc" + (++uid);
    let open = "";
    for (let c = 0; c < w.cols * w.rows; c++) if (w.hp[c] <= 0) open += `<rect x="${(c % w.cols) * 20}" y="${Math.floor(c / w.cols) * 20}" width="20" height="20"/>`;
    s += `<clipPath id="${cid}">${open || '<rect width="0" height="0"/>'}</clipPath><g clip-path="url(#${cid})">`;
    w.finds.forEach((q, i) => {
      if (o.hideFinds && o.hideFinds.includes(i)) return;
      const b = box(q.id);
      s += `<svg x="${q.x * 20 + 1}" y="${q.y * 20 + 1}" width="${q.w * 20 - 2}" height="${q.h * 20 - 2}" viewBox="${b.join(" ")}" overflow="visible" class="wf" data-f="${i}">${inner(q.id)}</svg>`;
    });
    s += `</g>`;
    // a little glint on each dug-down square that sits over a find not yet fully out, so a partly uncovered find reads
    // as "something's here, keep digging" (only squares already dug show one; nothing is given away under the rock)
    w.finds.forEach((q, i) => {
      if (o.hideFinds && o.hideFinds.includes(i)) return;
      const cells = [];
      for (let j = 0; j < q.h; j++) for (let k = 0; k < q.w; k++) cells.push([q.x + k, q.y + j]);
      const open = cells.filter(([x, y]) => w.hp[y * w.cols + x] <= 0);
      if (!open.length || open.length === cells.length) return;
      open.forEach(([x, y]) => { s += star4(x * 20 + 14.6, y * 20 + 5.6, 3.9, "#fff6dc"); });
    });
    for (let y = 0; y < w.rows; y++) for (let x = 0; x < w.cols; x++) {
      const c = y * w.cols + x, hp = w.hp[c];
      if (hp > 0) s += cellRock(pal, Math.min(3, hp), w.hard[c], c, x, y);
    }
    return `<svg class="wall-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`;
  }
  // a little strata picture of a site, for the menu cards
  function site(id) {
    const p = SITE[id] || SITE.hoodoo;
    const towers = id === "hoodoo" ? hoodooCluster(24, 60, 46, 9, [p.cliff, p.cliffD, p.cliffL, "#8f6a52"], 1.6, false) + hoodooCluster(80, 60, 36, 8, [p.cliff, p.cliffD, p.cliffL, "#8f6a52"], 1.6, true)
      : id === "river" ? `<path d="M0 50C20 46 30 54 50 50C70 46 80 54 100 50V60H0Z" fill="#8fc6f0" ${ol(2)}/><path d="M14 54H28M60 53H74" ${ink("#d8ecfb", 2)}/>`
      : `<path d="M0 24L22 20L30 34L48 30L56 18L78 22L100 18V60H0Z" fill="${p.rock[2]}" ${ol(2)}/>`;
    return `<svg viewBox="0 0 100 60" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="100" height="60" fill="${p.sky}"/>` +
      `<path d="M0 30C25 26 50 34 100 28V60H0Z" fill="${p.rock[0]}"/><path d="M0 40C30 36 60 44 100 38V60H0Z" fill="${p.rock[1]}"/><path d="M0 50C30 47 60 53 100 48V60H0Z" fill="${p.rock[2]}"/>${towers}</svg>`;
  }
  // a real Alberta hoodoo (Drumheller): a tall, slender sandstone pillar, 3 to 5 times taller than it is wide, standing
  // on a soft scree mound that runs out into the ground. It tapers as it climbs, with uneven knobbly waists and bulges
  // (each side its own, never a regular zigzag), is banded across in cream, tan and rust that bow with the bulges, and
  // wears a small flat slab of hard darker caprock, ragged and angular, only a little wider than the column's top.
  // A worn one (cap: false) has lost its caprock and ends in a rounded, crumbly nub.
  // x, base: the foot's centre; h: height to the top of the column; w: half the scree foot's width.
  // cols: [body, band tan, band cream, cap, band rust?]; o: { v: shape 0-2, cap: true }
  const HOODOO_SHAPES = [
    // [t up the pillar, half-width as a share of w] for the left and right sides, from the scree mound's toe to the top.
    // The mound is convex rubble with a rounded toe (never a flared point), no wider than about 1.6x the column's foot.
    { L: [[0, 1.08], [0.04, 1.04], [0.09, 0.94], [0.14, 0.8], [0.2, 0.74], [0.28, 0.76], [0.36, 0.62], [0.45, 0.66], [0.55, 0.54], [0.64, 0.55], [0.72, 0.47], [0.8, 0.5], [0.9, 0.44], [1, 0.42]],
      R: [[0, 1.04], [0.05, 0.99], [0.1, 0.9], [0.15, 0.78], [0.22, 0.72], [0.31, 0.64], [0.4, 0.7], [0.5, 0.57], [0.6, 0.6], [0.69, 0.5], [0.78, 0.47], [0.86, 0.5], [0.94, 0.43], [1, 0.42]] },
    { L: [[0, 1.1], [0.05, 1.04], [0.1, 0.94], [0.16, 0.8], [0.25, 0.76], [0.34, 0.65], [0.44, 0.7], [0.55, 0.57], [0.66, 0.6], [0.77, 0.5], [0.88, 0.48], [1, 0.45]],
      R: [[0, 1.06], [0.04, 1.02], [0.1, 0.92], [0.17, 0.78], [0.24, 0.8], [0.33, 0.68], [0.42, 0.63], [0.52, 0.68], [0.63, 0.56], [0.74, 0.54], [0.85, 0.5], [1, 0.45]] },
    { L: [[0, 1.12], [0.06, 1.05], [0.14, 0.9], [0.24, 0.82], [0.36, 0.7], [0.48, 0.72], [0.6, 0.6], [0.72, 0.56], [0.84, 0.48], [0.92, 0.45]],
      R: [[0, 1.08], [0.07, 1.0], [0.16, 0.88], [0.28, 0.78], [0.4, 0.78], [0.52, 0.64], [0.64, 0.62], [0.76, 0.52], [0.86, 0.47], [0.93, 0.44]] },
    // the Wobble meter's: a plain tapered column on a tiny bump, so it never reads as a trophy at icon size
    { L: [[0, 0.86], [0.06, 0.8], [0.12, 0.66], [0.4, 0.6], [0.7, 0.5], [1, 0.44]], R: [[0, 0.84], [0.06, 0.78], [0.12, 0.64], [0.45, 0.56], [0.75, 0.48], [1, 0.44]] },
  ];
  function hoodooOne(x, base, h, w, cols, lw = 2, o = {}) {
    const id = "fdh" + (++uid), sh = HOODOO_SHAPES[(o.v || 0) % 4], capped = o.cap !== false, rust = cols[4] || "#e08f62";
    const L = sh.L.map(([t, r]) => [x - w * r, base - h * t]), R = sh.R.map(([t, r]) => [x + w * r, base - h * t]).reverse();
    const sm = (pts) => pts.map((p, i) => (i ? `Q${f(pts[i - 1][0])} ${f(pts[i - 1][1])} ${f((pts[i - 1][0] + p[0]) / 2)} ${f((pts[i - 1][1] + p[1]) / 2)}` : "")).join("");
    const lt = L[L.length - 1], rt = R[0], topY = Math.min(lt[1], rt[1]);
    // the top: a flat cut under the caprock, or a worn rounded nub
    // a worn top: broken and jagged, an off-centre notched peak (never a smooth dome)
    const tw = (rt[0] - lt[0]) / 2, nub = [[x - tw * 0.55, topY - h * 0.05], [x - tw * 0.12, topY - h * 0.025], [x + tw * 0.22, topY - h * 0.085], [x + tw * 0.62, topY - h * 0.035]];
    const top = capped ? `L${f(rt[0])} ${f(rt[1])}` : nub.map(([a, b]) => `L${f(a)} ${f(b)}`).join("") + `L${f(rt[0])} ${f(rt[1])}`;
    const d = `M${f(L[0][0])} ${f(L[0][1])}${sm(L)}L${f(lt[0])} ${f(lt[1])}${top}${sm(R)}L${f(R[R.length - 1][0])} ${f(R[R.length - 1][1])}Z`;
    // bands: uneven strips that bow a little, as the layers wrap round the bulges; the scree mound below stays plain
    const seq = [[0.24, 0.055, cols[1]], [0.33, 0.03, cols[2]], [0.41, 0.06, rust], [0.52, 0.035, cols[2]], [0.6, 0.05, cols[1]], [0.7, 0.03, cols[2]], [0.78, 0.05, rust], [0.88, 0.035, cols[1]]];
    seq[(o.v || 0) % 2 ? 6 : 2][2] = "#c9704f";   // one deeper rust band, the badlands' darker seam
    const sag = (o.v || 0) % 2 ? -1 : 1;
    let bands = "";
    for (const [t, th, c] of seq) {
      const y = base - h * t, y2 = y + h * th, b = Math.min(h * 0.02, w * 0.12) * sag;
      bands += `<path d="M${f(x - w)} ${f(y)}Q${f(x)} ${f(y + b)} ${f(x + w)} ${f(y - b * 0.4)}V${f(y2 - b * 0.4)}Q${f(x)} ${f(y2 + b)} ${f(x - w)} ${f(y2)}Z" fill="${c}"/>`;
    }
    // the scree mound: lighter crumbled rock round the foot, with a couple of rills running down it
    const sy = base - h * 0.15;
    const scree = `<path d="M${f(x - w * 1.1)} ${f(sy + h * 0.06)}Q${f(x - w * 0.6)} ${f(sy - h * 0.015)} ${f(x - w * 0.2)} ${f(sy + h * 0.01)}T${f(x + w * 1.1)} ${f(sy + h * 0.03)}V${f(base + 2)}H${f(x - w * 1.1)}Z" fill="${cols[2]}"/>` +
      (lw >= 1.8 ? `<path d="M${f(x - w * 0.42)} ${f(base - h * 0.1)}l${f(-w * 0.14)} ${f(h * 0.07)}M${f(x + w * 0.3)} ${f(base - h * 0.11)}l${f(w * 0.12)} ${f(h * 0.08)}" ${ink(cols[1], lw * 0.8)}/>` : "");
    // under the caprock, a thin shadowed band where the soft rock is tucked in
    const shade = capped ? `<rect x="${f(x - w)}" y="${f(topY)}" width="${f(w * 2)}" height="${f(Math.max(h * 0.03, lw))}" fill="${cols[1]}"/>` : "";
    let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${cols[0]}"/><g clip-path="url(#${id})">${bands}${shade}${scree}</g><path d="${d}" fill="none" stroke="${O}" stroke-width="${lw}" stroke-linejoin="round"/>`;
    if (capped) {
      // the caprock: a flat, ragged slab, angular corners, only a little wider than the column's top
      const cw = Math.max((rt[0] - lt[0]) / 2 * 1.25, (rt[0] - lt[0]) / 2 + lw * 1.4), ch = Math.max(h * 0.06, lw * 2.2), cy = topY + lw * 0.3;
      const pts = [[-1, 0.15], [-1.06, -0.45], [-0.72, -0.8], [-0.3, -0.72], [0.12, -1.05], [0.62, -0.9], [1.04, -0.55], [0.98, 0.1], [0.4, 0.28], [-0.35, 0.22]];
      s += `<path d="M${pts.map(([a, b]) => f(x + (o.v === 1 ? -a : a) * cw) + " " + f(cy + b * ch)).join("L")}Z" fill="${cols[3]}" stroke="${O}" stroke-width="${lw}" stroke-linejoin="round"/>`;
      if (lw >= 1.8) s += `<path d="M${f(x - cw * 0.55)} ${f(cy - ch * 0.42)}L${f(x + cw * 0.05)} ${f(cy - ch * 0.38)}" ${ink("#a8876d", lw * 0.7)}/>`;
    }
    return s;
  }
  // a group: a stubby worn one (no cap), a middling one and the tall one in front, their scree mounds run together
  const hoodooCluster = (x, base, h, w, cols, lw, flip) => [[-1.15, 0.44, 0.85, 2, false], [1.05, 0.7, 0.88, 1, true], [0, 1, 1, 0, true]]
    .map(([dx, hs, ws, v, cap]) => hoodooOne(x + dx * w * (flip ? -1 : 1), base, h * hs, w * ws, cols, lw, { v, cap })).join("");
  const HOODOO_COLS = ["#efc28d", "#e3a473", "#f7dcb6", "#8f6a52"];
  // the win show's backdrop: a sunny badlands evening, flat bands, hoodoos and a sun
  function badlands(W, H) {
    const g = H * 0.62;
    const hoodoo = (x, h, s) => hoodooCluster(x, g, h * s * 1.5, 13 * s, HOODOO_COLS, 2.5, x > W / 2);
    return `<svg class="ws-bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#ffe2b8"/>` +
      `<rect width="${W}" height="${f(H * 0.26)}" fill="#ffd2a0"/><circle cx="${f(W * 0.78)}" cy="${f(H * 0.2)}" r="${f(Math.min(W, H) * 0.08)}" fill="#ffd45e" ${ol(3)}/>` +
      `<path d="M0 ${f(g - H * 0.1)}L${f(W * 0.18)} ${f(g - H * 0.16)}L${f(W * 0.3)} ${f(g - H * 0.08)}L${f(W * 0.5)} ${f(g - H * 0.14)}L${f(W * 0.68)} ${f(g - H * 0.07)}L${f(W * 0.86)} ${f(g - H * 0.15)}L${W} ${f(g - H * 0.1)}V${f(g)}H0Z" fill="#e8a677" ${ol(3)}/>` +
      `<path d="M0 ${f(g - H * 0.05)}C${f(W * 0.3)} ${f(g - H * 0.08)} ${f(W * 0.6)} ${f(g - H * 0.02)} ${W} ${f(g - H * 0.06)}" ${ink("#f8d4a0", 4)}/>` +
      hoodoo(W * 0.1, 40, Math.max(1, W / 420)) + hoodoo(W * 0.9, 52, Math.max(1, W / 380)) +
      `<rect y="${f(g)}" width="${W}" height="${f(H - g)}" fill="#f5dfb6" ${ol(3)}/><path d="M0 ${f(g + (H - g) * 0.45)}C${f(W * 0.4)} ${f(g + (H - g) * 0.38)} ${f(W * 0.7)} ${f(g + (H - g) * 0.52)} ${W} ${f(g + (H - g) * 0.44)}V${H}H0Z" fill="#e5bd93"/></svg>`;
  }
  // tools (the mock-up's coral hammer and steel pick)
  function tool(name) {
    // the hammer: a geologist's rock hammer: steel head with a flat striking face and a chisel end, wood handle, coral grip
    if (name === "hammer") { const head = "M-13 -19H3C8 -18.4 13 -15.8 18 -13C13 -10.2 8 -7.6 3 -7H-13Z", hdl = "M-3.5 -8H3.5V20.5C3.5 22.4 2 24 0 24C-2 24 -3.5 22.4 -3.5 20.5Z";
      return `<svg viewBox="-24 -26 48 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="rotate(-31.5)">` +
        solid(hdl, "#c99560", `<rect x="0.8" y="-10" width="4" height="36" fill="#a97a48"/>`, 2.5) +
        solid("M-4.2 11H4.2V20.5C4.2 22.8 2.4 24.6 0 24.6C-2.4 24.6 -4.2 22.8 -4.2 20.5Z", "#ff8a72", `<rect x="1" y="9" width="4" height="17" fill="#e8705a"/>`, 2.2) +
        solid(head, "#c6cfd8", `<rect x="-16" y="-12.4" width="36" height="7" fill="#9aa7b3"/><path d="M-8 -16.6H2" ${ink("#eef2f5", 1.6)}/>`, 2.5) +
        solid("M-18 -20.4C-18 -21 -17.4 -21.4 -16.8 -21.4H-13V-4.6H-16.8C-17.4 -4.6 -18 -5 -18 -5.6Z", "#aab6c1", `<rect x="-19" y="-12.4" width="7" height="9" fill="#8794a1"/>`, 2.5) +
        `</g></svg>`; }
    const pk = "M-4 -14C4 -18 12 -18 22 -12C12 -13 6 -11 4 -8L-4 -8Z";
    return `<svg viewBox="-24 -26 48 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="rotate(28.6)">` +
      solid("M-3 -8H3V21C3 22.6 1.6 24 0 24C-1.6 24 -3 22.6 -3 21Z", "#c99560", `<rect x="0.6" y="-10" width="4" height="36" fill="#a97a48"/>`, 2.5) +
      solid(pk, "#cfd8e3", `<path d="M-6 -11.6C4 -14.2 12 -14 23 -11V-6H-6Z" fill="#9fabb8"/><path d="M0 -14.6Q8 -16.4 14 -15" ${ink("#eef2f5", 1.4)}/>`, 2.5) +
      solid("M-4 -14L-12 -13L-12 -9L-4 -8Z", "#cfd8e3", `<rect x="-13" y="-10.6" width="10" height="4" fill="#9fabb8"/>`, 2.5) + `</g></svg>`;
  }
  // the page's sky and badlands ridge (the mock-up's): flat bands, two hoodoos, a cloud. 390 x 200, sits at the top.
  function backdrop(siteId) {
    const p = SITE[siteId] || SITE.hoodoo, id = "fdbg" + (++uid);
    const ridge = "M0 140L18 128L34 132L52 118L78 122L96 114L122 120L150 116L176 124L206 114L236 120L262 112L290 118L318 114L346 124L370 118L390 126V200H0Z";
    const cols = [p.cliff, p.cliffD, p.cliffL, "#8f6a52"];
    return `<svg viewBox="0 0 390 200" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
      `<rect width="390" height="200" fill="${p.sky}"/><path class="bg-cloud" d="M290 38h50a7 7 0 0 0 0-14h-8c-3-8-16-9-20-1c-3-3-9-2-10 1h-12a7 7 0 0 0 0 14Z" fill="#fffaf3" ${ol(2)}/>` +
      `<clipPath id="${id}r"><path d="${ridge}"/></clipPath><path d="${ridge}" fill="${p.cliffL}"/><g clip-path="url(#${id}r)">` +
      [[136, p.cliff, 7], [150, p.cliffL, 6], [162, p.cliffD, 6], [176, p.cliff, 10]].map(([y, c, h]) => `<rect y="${y}" width="390" height="${h}" fill="${c}"/>`).join("") + `</g>` +
      `<path d="${ridge}" fill="none" ${ol(2)}/>${hoodooCluster(22, 200, 86, 14, cols, 2, false)}${hoodooCluster(368, 200, 74, 13, cols, 2, true)}</svg>`;
  }
  // the dusting brush (the mock-up's), bristles to the right
  const brush = () => `<svg viewBox="-28 -12 58 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="-24" y="-3.5" width="28" height="7" rx="3.5" fill="#c99560" ${ol(2)}/>` +
    `<rect x="4" y="-7" width="10" height="14" rx="3" fill="#f2b562" ${ol(2)}/><path d="M14 -7L26 -9L26 9L14 7Z" fill="#f8e6c2" ${ol(2)}/></svg>`;
  // the Wobble meter's little hoodoo (it tips over when the wall tumbles)
  const meterHoodoo = () => `<svg viewBox="-12 -32 24 34" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${hoodooOne(0, 0, 30, 9, HOODOO_COLS, 1.5, { v: 3 })}</svg>`;
  const boneIcon = () => `<svg viewBox="-16 -16 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="rotate(-34)"><path d="M-7 -2.4h14a3.6 3.6 0 1 1 2.8 3.6 3.6 3.6 0 1 1 -2.8 3.6h-14a3.6 3.6 0 1 1 -2.8 -3.6 3.6 3.6 0 1 1 2.8 -3.6Z" fill="#f8ead0" ${ol(1.8)}/></g></svg>`;
  // a dinosaur's skull alone, for chattering: its jaw is the .fd-jaw group (rotate it round data-hx, data-hy)
  function chatter(setId) {
    const D = DINO[setId] || DINO.trex, box = D.pieces.skull.box, k = SOLID;
    const inner = (D.parts.frill ? D.parts.frill(k) : "") + D.parts.skull(k);
    return `<svg viewBox="${box.join(" ")}" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true">${inner}</svg>`;
  }
  const pebble = (c) => `<svg viewBox="-8 -7 16 13" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M-7 2c0-5 3-8 7-8s7 3 7 8c0 3-3 5-7 5s-7-2-7-5Z" fill="${c}" ${ol(1.6)}/></svg>`;
  const ornament = () => `<span class="orn-bob">${find("ammonite")}</span>`;
  const favicon = () => "data:image/svg+xml," + encodeURIComponent(find("ammonite").replace("<svg ", '<svg width="64" height="64" '));
  // a little dust puff for hits
  const dust = (c) => `<svg viewBox="-12 -12 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M-9 3C-11 -2 -6 -6 -2 -4C0 -9 8 -8 8 -2C12 -1 11 6 6 6H-6C-8 6 -9 5 -9 3Z" fill="${c || "#f3e3c4"}" ${ol(1.4)}/></svg>`;
  // ---------------------------------------------------------------- the iPad dig scene (iPad wave 1, 2026-12-31)
  // On an iPad the empty ground under the menu becomes a real badlands dig, drawn in screen px: a striped rock ledge
  // (the same bands as the hoodoos) with a canvas dig tent on top, the game's own hoodoos standing on it, and on the
  // dig floor in front a roped-off dig square with an ammonite showing, a sieve, the hammer and brush, a
  // wheelbarrow and a crate of finds on a lower step. Sideways, tall hoodoo towers stand either side of the menu.
  // top: the menu's foot (nothing is drawn above it except the side towers); o: { land, left, right }.
  function digScene(W, H, top, o = {}) {
    const P = window.HOUSE_PROPS, land = !!o.land, R = H - top, cols = HOODOO_COLS, LW2 = 2.5;
    if (R < (W < 700 ? 110 : 150)) return "";
    let s = "";
    const put = (svg, x, y, w, h) => svg.replace("<svg ", `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" `);
    const yA = top + R * (land ? 0.3 : 0.36), yB = top + R * (land ? 0.54 : 0.6);   // the ledge's top, the dig floor
    // sideways: tall towers either side of the menu, standing on the dig floor
    if (land) {
      const big = Math.min(330, yB - 70);
      if (o.left > 150) s += hoodooCluster(Math.min(110, o.left * 0.5), yB + 6, big, 44, cols, LW2, false);
      if (W - o.right > 150) s += hoodooCluster(W - Math.min(110, (W - o.right) * 0.5), yB + 6, big * 0.86, 42, cols, LW2, true);
    }
    // the ledge: a gently stepped top edge, its face in the hoodoos' bands
    const ledge = `M-4 ${f(yA + 8)}L${f(W * 0.16)} ${f(yA + 4)}L${f(W * 0.2)} ${f(yA - 6)}L${f(W * 0.46)} ${f(yA - 10)}L${f(W * 0.52)} ${f(yA)}L${f(W * 0.78)} ${f(yA - 4)}L${f(W * 0.83)} ${f(yA + 6)}L${W + 4} ${f(yA + 2)}V${f(yB + 4)}H-4Z`;
    const id = "fdl" + (++uid), face = yB - yA, bands = [[0.12, 0.1, cols[1]], [0.3, 0.07, cols[2]], [0.45, 0.1, "#e08f62"], [0.62, 0.07, cols[2]], [0.76, 0.1, cols[1]]];
    s += `<clipPath id="${id}"><path d="${ledge}"/></clipPath><path d="${ledge}" fill="${cols[0]}"/><g clip-path="url(#${id})">` +
      bands.map(([t, h, c], i) => `<path d="M-4 ${f(yA + face * t)}Q${f(W * 0.5)} ${f(yA + face * t + (i % 2 ? 5 : -5))} ${W + 4} ${f(yA + face * t)}V${f(yA + face * (t + h))}Q${f(W * 0.5)} ${f(yA + face * (t + h) + (i % 2 ? 5 : -5))} -4 ${f(yA + face * (t + h))}Z" fill="${c}"/>`).join("") +
      `</g><path d="${ledge}" fill="none" ${ol(LW2)}/>`;
    // upright: the game's hoodoos standing on the ledge at both ends, no taller than the room under the menu
    if (!land) {
      const hh = Math.min(R * 0.42, yA - top - 4);
      if (hh > (W < 700 ? 40 : 70)) s += hoodooCluster(W * 0.1, yA + 6, hh, Math.max(18, hh * 0.17), cols, LW2, false) + hoodooOne(W * 0.92, yA + 4, hh * 0.72, Math.max(16, hh * 0.15), cols, LW2, { v: 2 });
    }
    // the canvas dig tent on the ledge: an A-frame with its door flap tied back, a pole and a little pennant
    {
      const th = Math.min(land ? 92 : 150, yA - top - 6), tw = th * 1.5, tx = W * (land ? 0.36 : 0.33), tb = yA - 8;
      if (th > 50) {
        s += `<path d="M${f(tx - tw / 2 - th * 0.12)} ${f(tb)}L${f(tx + th * 0.05)} ${f(tb - th * 0.98)}" ${ink(O, 2)}/><path d="M${f(tx + tw / 2 + th * 0.12)} ${f(tb)}L${f(tx + th * 0.05)} ${f(tb - th * 0.98)}" ${ink(O, 2)}/>`;
        s += `<path d="M${f(tx - tw / 2)} ${f(tb)}L${f(tx)} ${f(tb - th * 0.92)}L${f(tx + tw / 2)} ${f(tb)}Z" fill="#f4e6cf" ${ol(LW2)}/>`;
        s += `<path d="M${f(tx - tw * 0.04)} ${f(tb - th * 0.84)}L${f(tx - tw / 2 + tw * 0.08)} ${f(tb)}H${f(tx + tw * 0.32)}L${f(tx + tw * 0.04)} ${f(tb - th * 0.84)}Z" fill="#e3cfae"/>`;
        s += `<path d="M${f(tx - tw * 0.2)} ${f(tb)}L${f(tx)} ${f(tb - th * 0.62)}L${f(tx + tw * 0.2)} ${f(tb)}Z" fill="#8f6a52" ${ol(2)}/>`;
        s += `<path d="M${f(tx + tw * 0.2)} ${f(tb)}L${f(tx)} ${f(tb - th * 0.62)}L${f(tx + tw * 0.3)} ${f(tb)}Z" fill="#efdcbc" ${ol(2)}/>`;
        s += `<path d="M${f(tx - tw / 2)} ${f(tb)}L${f(tx)} ${f(tb - th * 0.92)}L${f(tx + tw / 2)} ${f(tb)}" fill="none" ${ol(LW2)}/>`;
        s += `<path d="M${f(tx)} ${f(tb - th * 0.92)}V${f(tb - th * 1.22)}" ${ink(O, 3)}/><path d="M${f(tx + 1)} ${f(tb - th * 1.21)}L${f(tx + th * 0.26)} ${f(tb - th * 1.13)}L${f(tx + 1)} ${f(tb - th * 1.05)}Z" fill="#ff8a72" ${ol(2)}/>`;
      }
    }
    // the dig floor
    s += `<rect x="-4" y="${f(yB)}" width="${W + 8}" height="${f(H - yB + 4)}" fill="#e9c08d" ${ol(LW2)}/>`;
    s += `<path d="M-4 ${f(yB + (H - yB) * 0.55)}C${f(W * 0.3)} ${f(yB + (H - yB) * 0.45)} ${f(W * 0.6)} ${f(yB + (H - yB) * 0.65)} ${W + 4} ${f(yB + (H - yB) * 0.5)}V${H + 4}H-4Z" fill="#ddb07c"/>`;
    const fl = H - yB, k = Math.min(land ? 0.95 : 1.35, fl / (land ? 112 : 160));   // the size of things on the floor
    // a lower step at the right, with a crate of finds on it (an ammonite, a geode, a trilobite)
    {
      const sx = W * (land ? 0.68 : 0.64), sy = yB + fl * 0.18;
      s += `<path d="M${f(sx)} ${f(yB + 2)}V${f(sy)}H${W + 4}V${f(yB + 2)}" fill="#e3a473" ${ol(LW2)}/><path d="M${f(sx)} ${f(sy - (sy - yB) * 0.45)}H${W + 4}" ${ink("#f7dcb6", 4)}/>`;
      s += `<path d="M${f(sx)} ${f(sy)}H${W + 4}V${H + 4}H${f(sx)}Z" fill="#e9c08d" ${ol(LW2)}/>`;
      const cw = 120 * k, ch = 62 * k, cx = sx + (W - sx) * 0.5, cb = sy + fl * 0.42;
      s += put(find("ammonite"), cx - cw * 0.42, cb - ch - 34 * k, 40 * k, 40 * k) + put(find("geode"), cx - cw * 0.08, cb - ch - 30 * k, 36 * k, 36 * k) + put(find("trilobite"), cx + cw * 0.18, cb - ch - 28 * k, 34 * k, 34 * k);
      s += `<rect x="${f(cx - cw / 2)}" y="${f(cb - ch)}" width="${f(cw)}" height="${f(ch)}" rx="4" fill="#c99560" ${ol(LW2)}/>`;
      s += `<path d="M${f(cx - cw / 2 + 4)} ${f(cb - ch / 2)}H${f(cx + cw / 2 - 4)}" ${ink("#a97a48", 3)}/><path d="M${f(cx - cw / 2 + 12)} ${f(cb - ch + 4)}V${f(cb - 4)}M${f(cx + cw / 2 - 12)} ${f(cb - ch + 4)}V${f(cb - 4)}" ${ink("#a97a48", 3)}/>`;
    }
    // the dig square: four pegs and a string, the dug patch darker, an ammonite half out of it, the brush beside it
    {
      const dx = W * (land ? 0.47 : 0.45), dy = yB + fl * (land ? 0.5 : 0.4), dw = 150 * k, dh = 46 * k;
      s += `<path d="M${f(dx - dw / 2)} ${f(dy - dh / 2)}L${f(dx + dw / 2)} ${f(dy - dh / 2)}L${f(dx + dw / 2 + 10 * k)} ${f(dy + dh / 2)}L${f(dx - dw / 2 - 10 * k)} ${f(dy + dh / 2)}Z" fill="#c58a55" ${ol(2)}/>`;
      s += `<path d="M${f(dx - dw / 2 + 8 * k)} ${f(dy - dh / 2 + 6 * k)}H${f(dx + dw / 2 - 6 * k)}" ${ink("#b0774a", 3)}/>`;
      s += put(find("ammonite"), dx - 20 * k, dy - 22 * k, 40 * k, 40 * k);
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const px = dx + a * (dw / 2 + (b > 0 ? 10 * k : 0)), py = dy + b * dh / 2; s += `<path d="M${f(px)} ${f(py)}V${f(py - 16 * k)}" ${ink(O, 5)}/><path d="M${f(px)} ${f(py)}V${f(py - 16 * k)}" ${ink("#c99560", 2.4)}/>`; });
      s += `<path d="M${f(dx - dw / 2)} ${f(dy - dh / 2 - 12 * k)}H${f(dx + dw / 2)}L${f(dx + dw / 2 + 10 * k)} ${f(dy + dh / 2 - 12 * k)}H${f(dx - dw / 2 - 10 * k)}Z" ${ink("#fffaf3", 1.6)}/>`;
      s += put(brush(), dx + dw / 2 + 12 * k, dy + dh / 2 + 2 * k, 58 * k, 24 * k);
      s += put(tool("hammer"), dx + dw / 2 + 4 * k, dy - dh / 2 - 34 * k, 48 * k, 52 * k);
    }
    // the sieve, lying on the floor by the ledge: a shallow wooden ring, its mesh and a few pebbles caught in it
    {
      const rx = 46 * k, ry = 15 * k, sx = W * (land ? 0.62 : 0.45), sy = yB + fl * (land ? 0.6 : 0.82);
      s += `<path d="M${f(sx - rx)} ${f(sy)}V${f(sy + 9 * k)}A${f(rx)} ${f(ry)} 0 0 0 ${f(sx + rx)} ${f(sy + 9 * k)}V${f(sy)}Z" fill="#c99560" ${ol(LW2)}/>`;
      s += `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#c99560" ${ol(LW2)}/><ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(rx - 6 * k)}" ry="${f(ry - 4 * k)}" fill="#efe2c8" ${ol(2)}/>`;
      s += [-0.45, 0, 0.45].map((q) => `<path d="M${f(sx + q * (rx - 6 * k))} ${f(sy - (ry - 4 * k) * Math.sqrt(1 - q * q) + 1)}V${f(sy + (ry - 4 * k) * Math.sqrt(1 - q * q) - 1)}" ${ink("#cdb592", 1.6)}/>`).join("");
      s += [[-18, 1, "#d9b48a"], [4, -3, "#c9a07a"], [20, 3, "#e3c9a4"]].map(([x, y, c]) => `<ellipse cx="${f(sx + x * k)}" cy="${f(sy + y * k)}" rx="${f(6 * k)}" ry="${f(3.6 * k)}" fill="${c}" ${ol(1.6)}/>`).join("");
    }
    // a wheelbarrow at the front left: a coral tub on one wheel, two handles and a leg
    {
      const b = 1.15 * k, wx = W * (land ? 0.29 : 0.14), wy = yB + fl * (land ? 0.86 : 0.8);
      s += `<g transform="translate(${f(wx)} ${f(wy)}) scale(${f(b)})">` +
        `<path d="M-6 -30L54 -30L66 -42" ${ink(O, 7)}/><path d="M-6 -30L54 -30L66 -42" ${ink("#a97a48", 3.4)}/><path d="M30 -30L36 0" ${ink(O, 6)}/><path d="M30 -30L36 0" ${ink("#a97a48", 2.6)}/>` +
        `<path d="M-46 -58H26L14 -26H-30Z" fill="#ff8a72" ${ol(2.5)}/><path d="M-42 -50H23" ${ink("#ffb4a2", 3)}/><path d="M-30 -26H14" ${ink("#e8705a", 3)}/>` +
        `<ellipse cx="-18" cy="-60" rx="22" ry="6" fill="#e3a473" ${ol(2)}/>` +
        `<circle cx="-26" cy="-14" r="14" fill="#8f6a52" ${ol(2.5)}/><circle cx="-26" cy="-14" r="5" fill="#c6cfd8" ${ol(1.8)}/></g>`;
    }
    return s;
  }
  return { find, piece: pieceInner, skeleton, skelBox, box, wall, tool, site, badlands, backdrop, brush, meterHoodoo, pebble, boneIcon, chatter, hoodooOne, hoodooCluster, ornament, favicon, dust, digScene, SITE, DINO, GEO, ITEMS, ORDER };
})();
