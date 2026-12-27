/* Hoodoo Digs: every drawing, in code (first-pass stand-ins in the flat house style, to be refined by the house artist).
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
  const GHOST = { O: "#d4bd98", bone: "#f6eedd", bone2: "#efe3cb", far: "#f6eedd", hole: "#efe3cb", plate: "#efe3cb", ghost: true };

  // ---------- bones ----------
  // a tube: a brown stroke with a bone-coloured core, round ends (vertebrae, ribs, little bones)
  const tube = (k, d, w, c) => `<path d="${d}" fill="none" stroke="${k.O}" stroke-width="${f(w + LW * 2)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${c || k.bone}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // a long bone with two knobbly ends, drawn as one outline then one fill so the knobs join the shaft
  function bone(k, x1, y1, x2, y2, w, c) {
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
      `<path d="${ring(0.13)}${ring(0.87)}" stroke="${k.bone2}" stroke-width="${f(Math.max(0.8, w * 0.1))}" stroke-linecap="round" fill="none"/>`;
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
  // ribs hang from the spine and curve back a little
  function ribs(k, pts, xs, lens, w = 3) {
    return xs.map((x, i) => {
      const p = along(pts, (x - pts[0][0]) / (pts[pts.length - 1][0] - pts[0][0])), L = lens[i];
      const d = `M${f(p.x)} ${f(p.y + 3)}Q${f(p.x + L * 0.32)} ${f(p.y + L * 0.5)} ${f(p.x - L * 0.12)} ${f(p.y + L)}`;
      return tube(k, d, w) + `<path d="M${f(p.x + 0.8)} ${f(p.y + 3 + L * 0.15)}Q${f(p.x + L * 0.32 + 0.8)} ${f(p.y + L * 0.5)} ${f(p.x - L * 0.12 + 0.8)} ${f(p.y + L * 0.85)}" fill="none" stroke="${k.bone2}" stroke-width="${f(w * 0.3)}" stroke-linecap="round"/>`;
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
  const ORDER = ["legFar", "foreFar", "tailPlates", "spikes", "tail", "club", "plates", "spine", "ribs", "armour", "pelvis", "arm", "legNear", "foreNear", "neck", "frill", "skull"];
  const DINO = {
    trex: {
      parts: {
        tail: (k) => chain(k, [[6, 94], [40, 82], [74, 69], [104, 60]], 12, 3.4, 10),
        spine: (k) => chain(k, [[104, 60], [130, 55], [158, 52]], 6, 11, 10, 1.4),
        ribs: (k) => ribs(k, [[104, 60], [130, 55], [158, 52]], [114, 122, 130, 138, 146, 153], [22, 30, 33, 31, 26, 18]),
        arm: (k) => bone(k, 156, 72, 163, 84, 4) + tube(k, "M163 84l7-1", 3) + tube(k, "M170 83l3 -1", 2.2),
        pelvis: (k) => shape(k, "M95 61C99 52 120 50 127 58C126 70 118 79 110 79C101 78 94 70 95 61Z"),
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
        skull: skullOf((k) => teeth(k, 183, 77.4, 199, 76.6, 1.8, -1) + shape(k, "M178 77L202 76C205 78 203 81 199 82L186 83C180 83 177 80 178 77Z") + shadeLine(k, "M183 80.6Q192 81.6 200 79.6", 1.6),
          (k) => teeth(k, 184, 76.4, 202, 75.4, 1.8, 1) + shape(k, "M170 70C172 63 182 61 190 63L204 67C209 69 209 74 205 76L190 77C180 78 171 77 170 70Z") +
            shadeLine(k, "M174 74Q188 76.4 204 73.6", 2) + suture(k, "M178 64.6Q182 62.6 187 63.4M189 63.6Q190 67 188.6 71") +
            socket(k, 180, 68.6, 3.2, 3.8) + hole(k, 202, 70.4, 1.7, 1.3), 179, 77),
      },
      pieces: { skull: { parts: ["neck", "skull"], box: [150, 52, 62, 36] }, body: { parts: ["legFar", "foreFar", "plates", "spine", "ribs", "pelvis", "legNear", "foreNear"], box: [80, 6, 92, 120] },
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
        frill: (k) => shape(k, "M176 64C160 60 152 42 160 26C168 12 186 8 198 16C206 22 206 36 198 46C192 56 186 64 176 64Z", k.bone2) +
          [[163, 30], [170, 18], [184, 13], [196, 19]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${k.bone}"/>`).join(""),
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
      parts: {
        tail: (k) => chain(k, [[20, 78], [46, 74], [72, 68], [94, 64]], 9, 3.4, 8, 0.4),
        club: (k) => shape(k, "M4 78C4 70 12 67 20 70C26 72 28 78 26 82C22 88 10 88 6 84C4 82 4 80 4 78Z") + shape(k, "M14 73C16 76 16 80 14 83", "none", 1.2),
        spine: (k) => chain(k, [[94, 64], [126, 57], [160, 63]], 7, 9, 9, 0.5),
        ribs: (k) => ribs(k, [[94, 64], [126, 57], [160, 63]], [104, 114, 124, 134, 144, 152], [18, 22, 24, 24, 22, 18], 3),
        armour: (k) => shape(k, "M88 66C92 44 110 34 128 34C146 34 162 46 166 64C152 58 104 58 88 66Z", k.plate) +
          [[100, 54], [113, 46], [128, 43], [143, 46], [156, 54], [106, 60], [120, 54], [136, 54], [150, 60]].map(([x, y], i) => `<path d="M${x} ${y - 4}L${x + 4} ${y}L${x} ${y + 4}L${x - 4} ${y}Z" fill="${k.bone}" stroke="${k.O}" stroke-width="1.2" stroke-linejoin="round"/>`).join(""),
        pelvis: (k) => "",
        legFar: (k) => leg(k, [108, 70], [111, 92], [107, 110], [118, 115], 8, true),
        legNear: (k) => leg(k, [100, 70], [103, 93], [99, 112], [110, 117], 8),
        foreFar: (k) => leg(k, [156, 70], [158, 92], [154, 110], [164, 115], 7, true),
        foreNear: (k) => leg(k, [148, 70], [150, 93], [146, 112], [156, 117], 7),
        neck: (k) => chain(k, [[160, 63], [170, 64]], 2, 8, 8, 0.3),
        skull: skullOf((k) => teeth(k, 182, 71.4, 200, 70.8, 2, -1) + shape(k, "M176 71L204 70C206 74 202 79 196 80C186 81 178 78 176 71Z") + shadeLine(k, "M182 76Q192 78.4 200 75.4", 2),
          (k) => shape(k, "M170 56C176 50 194 50 202 56C208 60 210 66 206 70L176 71C168 68 166 60 170 56Z") +
            [[176, 55], [186, 53], [196, 55]].map(([x, y]) => `<path d="M${x} ${y - 2.6}L${x + 3} ${y}L${x} ${y + 2.6}L${x - 3} ${y}Z" fill="${k.plate}" stroke="${k.O}" stroke-width="1.1" stroke-linejoin="round"/>`).join("") +
            shadeLine(k, "M173 66Q188 69.4 204 67.6") + shape(k, "M172 56L166 50L176 52Z") + shape(k, "M200 56L206 50L203 59Z") + socket(k, 186, 62.6, 3.8, 4.6) + hole(k, 203, 64.6, 1.8, 1.4), 177, 71),
      },
      pieces: { skull: { parts: ["neck", "skull"], box: [160, 40, 54, 46] }, body: { parts: ["legFar", "foreFar", "spine", "ribs", "armour", "legNear", "foreNear"], box: [84, 28, 86, 94] },
        tail: { parts: ["tail", "club"], box: [0, 56, 100, 38] } },
    },
  };
  const SKEL_BOX = [0, 0, 240, 130];
  const splitId = (id) => { const i = id.indexOf("-"); return [id.slice(0, i), id.slice(i + 1)]; };
  function pieceInner(id, ghost) {
    const [set, part] = splitId(id), D = DINO[set], p = D && D.pieces[part];
    if (!p) return "";
    const k = ghost ? GHOST : SOLID;
    return ORDER.filter((n) => p.parts.includes(n) && D.parts[n]).map((n) => D.parts[n](k)).join("");
  }
  function skeleton(setId, foundIds, opts = {}) {
    const D = DINO[setId]; if (!D) return "";
    const have = new Set(foundIds || []);
    const pieceOf = {}; Object.entries(D.pieces).forEach(([pn, p]) => p.parts.forEach((n) => { pieceOf[n] = setId + "-" + pn; }));
    const body = ORDER.filter((n) => D.parts[n] && pieceOf[n]).map((n) => D.parts[n](have.has(pieceOf[n]) ? SOLID : GHOST)).join("");
    const shadow = opts.ground === false ? "" : `<ellipse cx="128" cy="126" rx="${setId === "ankylo" ? 84 : 96}" ry="4" fill="#5a3e2a" opacity=".09"/>`;
    return `<svg viewBox="${SKEL_BOX.join(" ")}" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true">${shadow}${body}</svg>`;
  }

  // ---------- the other finds: each in its own box ----------
  const ol = (w = LW) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const ink = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  function spiral(cx, cy, r0, r1, turns) {
    let d = "";
    for (let i = 0; i <= turns * 40; i++) { const t = i / (turns * 40), a = t * turns * Math.PI * 2, r = r0 + (r1 - r0) * t; d += (i ? "L" : "M") + f(cx + Math.cos(a) * r) + " " + f(cy + Math.sin(a) * r); }
    return d;
  }
  // real geode colours: [light, middle, deep]
  const GEO = { amethyst: ["#d9c2ec", "#a47cc9", "#6c4693"], quartz: ["#fbfcfc", "#dde5e8", "#aebdc4"], citrine: ["#fbe3a0", "#e9b04c", "#b67a24"], agate: ["#efe2c8", "#b5553a", "#8fa1ad"] };
  const ROCK_LUMP = "M8 23C5 11 16 6 21 6C30 6 35 12 35 20C36 30 28 35 20 35C13 35 9 30 8 23Z";
  function geodeOpen(c) {
    if (c === "agate") {   // banded agate: rings instead of crystals
      const [cream, rust, grey] = GEO.agate, rings = [[11.6, 10.8, rust], [9.6, 8.8, cream], [8, 7.2, grey], [6.2, 5.6, cream], [4.6, 4, rust], [3, 2.6, grey]];
      return `<path d="${ROCK_LUMP}" fill="#c3ad94" ${ol()}/>` + rings.map(([rx, ry, c2], i) => `<ellipse cx="${f(21 + i * 0.3)}" cy="${f(20.5 - i * 0.2)}" rx="${rx}" ry="${ry}" fill="${c2}"${i ? "" : " " + ol(1.3)}/>`).join("") +
        `<path d="M12 30Q16 33 22 33" ${ink("#d8c6ae", 1.4)}/>`;
    }
    const [l, m, d] = GEO[c] || GEO.amethyst;
    let pts = "";
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, x = 21 + Math.cos(a) * 10, y = 20.5 + Math.sin(a) * 9.2, a1 = a - 0.26, a2 = a + 0.26;
      pts += `<path d="M${f(21 + Math.cos(a1) * 11.4)} ${f(20.5 + Math.sin(a1) * 10.6)}L${f(21 + Math.cos(a) * 6.6)} ${f(20.5 + Math.sin(a) * 6)}L${f(21 + Math.cos(a2) * 11.4)} ${f(20.5 + Math.sin(a2) * 10.6)}Z" fill="${i % 2 ? l : m}"/>`; void x; void y; }
    return `<path d="${ROCK_LUMP}" fill="#c3ad94" ${ol()}/><ellipse cx="21" cy="20.5" rx="11.6" ry="10.8" fill="${d}" ${ol(1.3)}/>${pts}<ellipse cx="21" cy="20.5" rx="5" ry="4.4" fill="${d}"/><path d="M12 30Q16 33 22 33" ${ink("#d8c6ae", 1.4)}/>`;
  }
  const ITEMS = {
    ammonite: { box: [0, 0, 40, 40], draw: () => `<circle cx="20" cy="20.5" r="16" fill="#ecd3a4" ${ol()}/>` +
      Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return `<path d="M${f(20 + Math.cos(a) * 10.8)} ${f(20.5 + Math.sin(a) * 10.8)}L${f(20 + Math.cos(a) * 15)} ${f(20.5 + Math.sin(a) * 15)}" ${ink("#d6b27c", 1.3)}/>`; }).join("") +
      `<path d="${spiral(20, 20.5, 1.2, 11, 2.6)}" ${ink("#b88a58", 1.7)}/>` },
    trilobite: { box: [0, 0, 40, 40], draw: () => `<path d="M20 4C30 4 34 10 34 16L31 29C29 35 24 37 20 37C16 37 11 35 9 29L6 16C6 10 10 4 20 4Z" fill="#ccb99c" ${ol()}/>` +
      `<path d="M16.4 15H23.6L22.6 33C21.6 34.6 18.4 34.6 17.4 33Z" fill="#b8a385"/>` +
      [18, 20.6, 23.2, 25.8, 28.4].map((y) => `<path d="M${f(8.4 + (y - 16) * 0.2)} ${y}H${f(31.6 - (y - 16) * 0.2)}" ${ink("#a88f72", 1.1)}/>`).join("") +
      `<path d="M7.4 15.4Q20 12.4 32.6 15.4" ${ink("#a88f72", 1.3)}/><path d="M11 9.6Q15 7.4 18 8" ${ink("#e2d3bb", 1.5)}/>` },
    fish: { box: [0, 0, 60, 20], draw: () => `<path d="M3 10C3 7 6 5 9 5H52C56 5 58 7 58 10C58 13 56 15 52 15H9C6 15 3 13 3 10Z" fill="#d9c7a6" ${ol()}/>` +
      `<path d="M9 10C14 5 28 5.4 38 8.6L46 6.4L44.6 10L46 13.6L38 11.4C28 14.6 14 15 9 10Z" fill="#c4ab84" ${ol(1.2)}/>` +
      `<path d="M14 10H40" ${ink("#8f7556", 1.1)}/>` + [18, 22, 26, 30, 34].map((x) => `<path d="M${x} 7.6Q${x + 1} 10 ${x} 12.4" ${ink("#8f7556", 0.8)}/>`).join("") +
      `<circle cx="13" cy="9.2" r="1.3" fill="#8f7556"/><path d="M22 6.6L25 4.6L28 6.8" ${ink("#8f7556", 0.9)}/>` },
    wood: { box: [0, 0, 60, 20], draw: () => `<path d="M7 4H50C55 4 57 7 57 10C57 13 55 16 50 16H7C4 16 2 13 2 10C2 7 4 4 7 4Z" fill="#c69a74" ${ol()}/>` +
      `<path d="M8 8H30M14 12H42M34 7H46" ${ink("#ad7f5c", 1.3)}/><ellipse cx="50.5" cy="10" rx="5.6" ry="5.8" fill="#e7b48c" ${ol(1.3)}/>` +
      `<ellipse cx="50.5" cy="10" rx="3.6" ry="3.8" fill="#d98e7c"/><ellipse cx="50.5" cy="10" rx="1.7" ry="1.9" fill="#f0cfa2"/>` },
    ammolite: { box: [0, 0, 40, 20], draw: () => { const id = "fdam" + (++uid);
      return `<clipPath id="${id}"><ellipse cx="20" cy="10" rx="17" ry="8.4"/></clipPath><ellipse cx="20" cy="10" rx="17" ry="8.4" fill="#6fa8dc"/>` +
        `<g clip-path="url(#${id})"><path d="M0 0H13C10 6 12 12 9 20H0Z" fill="#e8665a"/><path d="M13 0H21C18 7 20 13 17 20H9C12 12 10 6 13 0Z" fill="#f2a14a"/>` +
        `<path d="M21 0H28C26 7 28 13 26 20H17C20 13 18 7 21 0Z" fill="#8fd06a"/><path d="M8 6Q12 4 15 5" ${ink("#ffd08a", 1.5)}/><path d="M27 15Q31 14 34 11" ${ink("#a9d0f2", 1.5)}/></g>` +
        `<ellipse cx="20" cy="10" rx="17" ry="8.4" fill="none" ${ol()}/>`; } },
    amber: { box: [0, 0, 20, 20], draw: () => `<path d="M10 2C15 6 17.5 9.5 17.5 12.6C17.5 16.6 14.4 18.6 10 18.6C5.6 18.6 2.5 16.6 2.5 12.6C2.5 9.5 5 6 10 2Z" fill="#f0a53a" ${ol(1.3)}/>` +
      `<path d="M5.4 12.4C5.4 10.4 6.4 8.6 8 7.2" ${ink("#f8cb72", 1.4)}/>` +
      `<path d="M8.6 11.6L7 10.6M8.6 13.2L6.8 13.6M8.6 14.8L7.2 16M12.4 11.6L14 10.6M12.4 13.2L14.2 13.6M12.4 14.8L13.8 16" ${ink("#7a4a24", 0.7)}/>` +
      `<ellipse cx="10.5" cy="13.4" rx="2.3" ry="3" fill="#7a4a24"/><circle cx="10.5" cy="9.8" r="1.25" fill="#7a4a24"/><path d="M10.5 10.8V16.2" ${ink("#a5672e", 0.5)}/>` },
    geode: { box: [0, 0, 40, 40], draw: () => `<path d="${ROCK_LUMP}" fill="#bba68e" ${ol()}/><path d="M12 14Q15 9 20 9" ${ink("#d3c2ab", 1.8)}/>` +
      [[15, 24], [24, 15], [27, 26], [20, 29], [29, 20], [13, 18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#a18c74"/>`).join("") },
    "geode-amethyst": { box: [0, 0, 40, 40], draw: () => geodeOpen("amethyst") },
    "geode-quartz": { box: [0, 0, 40, 40], draw: () => geodeOpen("quartz") },
    "geode-citrine": { box: [0, 0, 40, 40], draw: () => geodeOpen("citrine") },
    "geode-agate": { box: [0, 0, 40, 40], draw: () => geodeOpen("agate") },
    gold: { box: [0, 0, 20, 20], draw: () => `<path d="M3.6 12C3 7 7 5 9.6 4.6C12.4 3.6 15.6 5 16.6 8.2C17.8 11.6 16 15.4 12 16C9 16.8 4.4 15.8 3.6 12Z" fill="#f5c542" ${ol(1.3)}/>` +
      `<path d="M10 8L13.6 9.4L12 13L8.4 12Z" fill="#dfa92e"/><path d="M6 9Q7 7 9 6.6" ${ink("#fbe39a", 1.3)}/>` },
    spur: { box: [0, 0, 40, 40], draw: () => tube(SOLID, "M7 9C6 22 11 28 20 26", 3.4, "#b9b3a6") + tube(SOLID, "M20 26L28 23.4", 2.6, "#b9b3a6") +
      `<rect x="3.4" y="6.6" width="7" height="5" rx="1.4" fill="#b87048" ${ol(1.3)}/>` +
      (() => { let d = ""; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 2.6 : 7; d += (i ? "L" : "M") + f(32 + Math.cos(a) * r) + " " + f(22 + Math.sin(a) * r); } return `<path d="${d}Z" fill="#d9b25e" ${ol(1.3)}/>`; })() +
      `<circle cx="32" cy="22" r="1.4" fill="${O}"/>` },
    horseshoe: { box: [0, 0, 40, 40], draw: () => tube(SOLID, "M11 7C5 20 9 33 20 33C31 33 35 20 29 7", 6, "#a7a399") +
      [[9.2, 14], [8.6, 22], [12, 28.6], [30.8, 14], [31.4, 22], [28, 28.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#6f6b62"/>`).join("") + `<path d="M10.4 9.4L12.6 9.4M27.4 9.4L29.6 9.4" ${ink(O, 1.6)}/>` },
    boot: { box: [0, 0, 40, 40], draw: () => `<path d="M11 4H25L25.6 21C31 21.6 35.6 24.2 36.4 28.4C37 31.4 35.6 33 33 33H17.6L16.6 36H10.6L10.4 30Z" fill="#c07a4c" ${ol()}/>` +
      `<path d="M11 4H25L25.1 8H11.1Z" fill="#8e5a36"/><path d="M10.6 33H17.6L16.6 36H10.6Z" fill="#8e5a36"/>` +
      `<path d="M14 12C17 11 21 13 19 16C17 18.6 21 20.6 23 19" ${ink("#e8b07a", 1.4)}/><path d="M17.6 33H33" ${ink("#8e5a36", 1.4)}/>` },
    golfball: { box: [0, 0, 20, 20], draw: () => `<circle cx="10" cy="10.4" r="7.4" fill="#f6f1e6" ${ol(1.3)}/>` +
      [[7, 8], [10, 6.6], [13, 8], [6.4, 11.4], [9.6, 10.4], [13, 11.6], [8.4, 14], [11.8, 14.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#ddd5c4"/>`).join("") },
    hubcap: { box: [0, 0, 40, 40], draw: () => `<circle cx="20" cy="20.5" r="16" fill="#cdd4d9" ${ol()}/><circle cx="20" cy="20.5" r="11.6" fill="#e5e9ec" stroke="#a9b2b9" stroke-width="1.2"/>` +
      Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return `<path d="M${f(20 + Math.cos(a) * 4.6)} ${f(20.5 + Math.sin(a) * 4.6)}L${f(20 + Math.cos(a) * 11)} ${f(20.5 + Math.sin(a) * 11)}" ${ink("#a9b2b9", 2)}/>`; }).join("") +
      `<circle cx="20" cy="20.5" r="4.4" fill="#f2b84b" ${ol(1.3)}/>` },
    // the shared china teacup, emptied (no tea: it was lost a while ago)
    teacup: { box: [-20, -40, 40, 40], draw: () => (window.HOUSE_PROPS ? HOUSE_PROPS.svg("teacup", { x: 0, y: -4, size: 38, variant: 0 })
      .replace(/<ellipse[^>]*fill="#a8642e"[^>]*\/>/, "").replace(/<path[^>]*stroke="#c98a52"[^>]*\/>/, "") :
      `<path d="M-14 -30H12C12 -18 6 -10 -1 -10C-8 -10 -14 -18 -14 -30Z" fill="#fff4ea" ${ol()}/><ellipse cx="0" cy="-8" rx="17" ry="3.4" fill="#fff4ea" ${ol()}/>`) },
    pin: { box: [0, 0, 20, 40], draw: () => `<path d="M10 3C13.6 3 14.4 6 14 9.6C13.8 12 12.6 13.4 12.2 15C16 20 17 26 16 31C15.2 35.6 13 37.4 10 37.4C7 37.4 4.8 35.6 4 31C3 26 4 20 7.8 15C7.4 13.4 6.2 12 6 9.6C5.6 6 6.4 3 10 3Z" fill="#fbf3e4" ${ol(1.3)}/>` +
      `<path d="M6.5 11.2Q10 12.4 13.5 11.2" ${ink("#e0574b", 1.6)}/><path d="M6.9 13.6Q10 14.8 13.1 13.6" ${ink("#e0574b", 1.6)}/><path d="M7 20Q6 26 7.4 31" ${ink("#ffffff", 1.4)}/>` },
    pinball: { box: [0, 0, 20, 20], draw: () => `<circle cx="10" cy="10.4" r="7.4" fill="#c3cbd1" ${ol(1.3)}/>` +
      `<path d="M4.4 13.4A7 7 0 0 0 15.6 15" ${ink("#9aa5ae", 2)}/><ellipse cx="7.6" cy="7.6" rx="2.4" ry="1.6" transform="rotate(-35 7.6 7.6)" fill="#f1f4f6"/><circle cx="12.6" cy="6.6" r=".8" fill="#f1f4f6"/>` },
    pawn: { box: [0, 0, 20, 40], draw: () => `<path d="M10 4.6C12.6 4.6 14.6 6.6 14.6 9.2C14.6 10.8 13.8 12 12.8 12.8H14.4C15.2 12.8 15.6 13.4 15.6 14C15.6 14.6 15.2 15 14.4 15H12.8C13 21 14.4 26 16.4 30H17.2C18 30 18.6 30.8 18.6 31.6V35.6H1.4V31.6C1.4 30.8 2 30 2.8 30H3.6C5.6 26 7 21 7.2 15H5.6C4.8 15 4.4 14.6 4.4 14C4.4 13.4 4.8 12.8 5.6 12.8H7.2C6.2 12 5.4 10.8 5.4 9.2C5.4 6.6 7.4 4.6 10 4.6Z" fill="#e8c08a" ${ol(1.3)}/>` +
      `<path d="M7.6 8.6Q8.2 6.8 10 6.4" ${ink("#f6dcb2", 1.3)}/><path d="M3 32.4H17" ${ink("#c9995e", 1.2)}/>` },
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
    w.finds.forEach((q, i) => {
      if (o.hideFinds && o.hideFinds.includes(i)) return;
      const b = box(q.id);
      s += `<svg x="${q.x * 20 + 1}" y="${q.y * 20 + 1}" width="${q.w * 20 - 2}" height="${q.h * 20 - 2}" viewBox="${b.join(" ")}" overflow="visible" class="wf" data-f="${i}">${inner(q.id)}</svg>`;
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
  // a real Alberta hoodoo: a slender sandstone pillar, wider at the foot, tapering up with eroded bulges and pinches,
  // banded in flat tones, under a small flat capstone of darker rock (only a little wider than the neck it sits on).
  // x, base: the foot's centre; h: height; w: half the foot's width. cols: [body, band dark, band light, cap].
  function hoodooOne(x, base, h, w, cols, lw = 2) {
    const id = "fdh" + (++uid), prof = [[0, 1], [0.14, 0.74], [0.3, 0.66], [0.44, 0.5], [0.56, 0.54], [0.7, 0.38], [0.84, 0.33], [0.93, 0.24], [1, 0.27]];
    const L = prof.map(([t, r]) => [x - w * r, base - h * t]), R = prof.map(([t, r]) => [x + w * r * 0.94, base - h * t]).reverse();
    const sm = (pts) => pts.map((p, i) => (i ? `Q${f(pts[i - 1][0])} ${f(pts[i - 1][1])} ${f((pts[i - 1][0] + p[0]) / 2)} ${f((pts[i - 1][1] + p[1]) / 2)}` : "")).join("");
    const d = `M${f(L[0][0])} ${f(L[0][1])}${sm(L)}L${f(L[L.length - 1][0])} ${f(L[L.length - 1][1])}L${f(R[0][0])} ${f(R[0][1])}${sm(R)}L${f(R[R.length - 1][0])} ${f(R[R.length - 1][1])}Z`;
    let bands = "";
    for (let i = 0; i < 7; i++) bands += `<rect x="${f(x - w)}" y="${f(base - h * (0.08 + i * 0.13))}" width="${f(w * 2)}" height="${f(h * (i % 2 ? 0.035 : 0.05))}" fill="${i % 2 ? cols[2] : cols[1]}"/>`;
    const top = base - h, cw = w * 0.42;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${cols[0]}"/><g clip-path="url(#${id})">${bands}</g><path d="${d}" fill="none" stroke="${O}" stroke-width="${lw}" stroke-linejoin="round"/>` +
      `<path d="M${f(x - cw)} ${f(top + 1)}L${f(x - cw * 0.9)} ${f(top - h * 0.055)}L${f(x + cw * 0.5)} ${f(top - h * 0.07)}L${f(x + cw)} ${f(top - h * 0.03)}L${f(x + cw * 0.9)} ${f(top + 1.5)}Z" fill="${cols[3]}" stroke="${O}" stroke-width="${lw}" stroke-linejoin="round"/>`;
  }
  // a cluster: one tall, one middling, one short, overlapping
  const hoodooCluster = (x, base, h, w, cols, lw, flip) => [[-0.9, 0.62, 0.8], [0.85, 0.78, 0.9], [0, 1, 1]].map(([dx, hs, ws]) => hoodooOne(x + dx * w * (flip ? -1 : 1), base, h * hs, w * ws, cols, lw)).join("");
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
    if (name === "hammer") return `<svg viewBox="-24 -26 48 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="rotate(-31.5)">` +
      `<rect x="-3.5" y="-6" width="7" height="30" rx="3.5" fill="#c99560" ${ol(2.5)}/><rect x="-15" y="-20" width="30" height="16" rx="6" fill="#ff8a72" ${ol(2.5)}/>` +
      `<rect x="-15" y="-20" width="6" height="16" rx="3" fill="#ffad5c" ${ol(2)}/><rect x="9" y="-20" width="6" height="16" rx="3" fill="#ffad5c" ${ol(2)}/></g></svg>`;
    return `<svg viewBox="-24 -26 48 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="rotate(28.6)">` +
      `<rect x="-3" y="-8" width="6" height="32" rx="3" fill="#c99560" ${ol(2.5)}/><path d="M-4 -14C4 -18 12 -18 22 -12C12 -13 6 -11 4 -8L-4 -8Z" fill="#cfd8e3" ${ol(2.5)}/>` +
      `<path d="M-4 -14L-12 -13L-12 -9L-4 -8Z" fill="#cfd8e3" ${ol(2.5)}/></g></svg>`;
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
  const meterHoodoo = () => `<svg viewBox="-12 -32 24 34" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${hoodooOne(0, 0, 30, 9, HOODOO_COLS, 1.5)}</svg>`;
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
  return { find, piece: pieceInner, skeleton, box, wall, tool, site, badlands, backdrop, brush, meterHoodoo, pebble, boneIcon, chatter, hoodooOne, ornament, favicon, dust, SITE, DINO, GEO, ITEMS };
})();
