/* Strata skeletons, group 3 (see bones.js for the kit and the def format).
 * Spinosaurus, Diplodocus, Plateosaurus, Dimetrodon, Pteranodon, Mosasaurus, Plesiosaurus, Ichthyosaurus. */
(() => {
  "use strict";
  const A = window.STRATA_ART, K = A.kit;
  const { tube, bone, chain, neckRibs, ribs, leg, shape, hole, socket, suture, shadeLine, teeth, skullOf, digits, flipper, imprint, spines, along, f, O, LW } = K;

  // haemal chevrons: little bones hanging under the tail vertebrae, longest near the hips
  const chevrons = (k, pts, n, l0, l1, t0 = 0.1, t1 = 0.9, w = 1.8) => {
    let out = "";
    for (let i = 0; i < n; i++) {
      const t = t0 + ((t1 - t0) * i) / Math.max(1, n - 1), p = along(pts, t), L = l0 + (l1 - l0) * (i / Math.max(1, n - 1));
      let nx = -p.dy, ny = p.dx; if (ny < 0) { nx = -nx; ny = -ny; }
      out += tube(k, `M${f(p.x)} ${f(p.y)}l${f(nx * L - p.dx * L * 0.35)} ${f(ny * L - p.dy * L * 0.35)}`, w);
    }
    return out;
  };
  // a skin print in the stone between bones (fins, flukes, sails, wing membranes): one flat pale stone fill
  const skin = (k, d) => (k.ghost ? `<path d="${d}" fill="none"/>`   // (an empty ghost keeps the piece box right)
    : `<path d="${d}" fill="#e2cfa6" stroke="#d2b582" stroke-width="1" stroke-linejoin="round"/>`);
  // a sail: tall neural spines that taper to a rounded tip, each with a shaded back edge, the skin stretched between
  // their tips printed pale in the stone behind them
  const sail = (k, pts, hs, w, lean, sag = 3) => {
    const tips = [], bases = [];
    let bonesOut = "";
    hs.forEach((h, i) => {
      const p = along(pts, (i + 0.5) / hs.length), tx = p.x - h * lean, ty = p.y - h, L = Math.hypot(tx - p.x, ty - p.y) || 1;
      const nx = (p.y - ty) / L, ny = (tx - p.x) / L, w0 = w * 0.62, w1 = w * 0.3;
      tips.push([tx, ty]); bases.push([p.x, p.y]);
      const d = `M${f(p.x + nx * w0)} ${f(p.y + ny * w0)}L${f(tx + nx * w1)} ${f(ty + ny * w1)}Q${f(tx - (p.x - tx) / L * w1 * 1.6)} ${f(ty - (p.y - ty) / L * w1 * 1.6)} ${f(tx - nx * w1)} ${f(ty - ny * w1)}L${f(p.x - nx * w0)} ${f(p.y - ny * w0)}Z`;
      bonesOut += shape(k, d) + (h > 14 ? shadeLine(k, `M${f(p.x + nx * w0 * 0.35 - (tx - p.x) * 0.08)} ${f(p.y - (ty - p.y) * 0.08)}L${f(tx + (p.x - tx) * 0.2 + nx * w1 * 0.3)} ${f(ty + (p.y - ty) * 0.2)}`, Math.max(0.8, w * 0.22)) : "");
    });
    let m = `M${f(bases[0][0] - 3)} ${f(bases[0][1])}`;
    tips.forEach(([x, y], i) => { m += i ? `Q${f((tips[i - 1][0] + x) / 2)} ${f((tips[i - 1][1] + y) / 2 + sag)} ${f(x)} ${f(y)}` : `L${f(x)} ${f(y)}`; });
    m += `L${f(bases[bases.length - 1][0] + 3)} ${f(bases[bases.length - 1][1])}Z`;
    return skin(k, m) + bonesOut;
  };
  // a long hydrofoil flipper: rows of finger bones from a root (x, y) along angle ang (degrees), spreading wide in the
  // middle and drawing together at the tip, the front row longest; a flat paddle outline round them
  const foil = (k, x, y, ang, L, n, w, c) => {
    const t = (ang * Math.PI) / 180, ux = Math.cos(t), uy = Math.sin(t), nx = -uy, ny = ux;
    let rows = "";
    const edgeA = [], edgeB = [], tipEdge = [];
    const at = (s, len, tt) => { const g = 0.6 + 0.5 * Math.sin(Math.PI * Math.min(1, tt) * 0.7); return [x + ux * len * tt + nx * s * g, y + uy * len * tt + ny * s * g]; };
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) * w * 1.3, len = L * (1 - i * (0.42 / n)), steps = Math.max(3, Math.round(len / (w * 1.9)));
      for (let j = 0; j < steps; j++) {
        const tt = (j + 0.5) / steps, p = at(s, len, tt), q = at(s, len, tt + 0.02), a = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
        const rx = (len / steps) * 0.42, ry = w * 0.42 * (1 - tt * 0.35);
        rows += `<rect x="${f(p[0] - rx)}" y="${f(p[1] - ry)}" width="${f(rx * 2)}" height="${f(ry * 2)}" rx="${f(ry * 0.8)}" transform="rotate(${f(a)} ${f(p[0])} ${f(p[1])})" fill="${c || k.bone}" stroke="${k.O}" stroke-width="1"/>`;
      }
      if (i === 0) for (let j = 0; j <= 12; j++) edgeA.push(at(s - w * 0.95, len + w * 0.9, j / 12));
      if (i === n - 1) for (let j = 0; j <= 12; j++) edgeB.push(at(s + w * 0.95, len + w * 0.3, j / 12));
      if (i > 0 && i < n - 1) tipEdge.push(at(s, len + w * 0.9, 1));
    }
    const out = edgeA.concat(tipEdge, edgeB.reverse());
    return shape(k, "M" + out.map(([a, b]) => `${f(a)} ${f(b)}`).join("L") + "Z", c === k.far ? k.far : k.bone2, 1.4) + rows;
  };
  // the ichthyosaur's eye ring: a ring of little bony plates inside the socket
  const eyeRing = (k, cx, cy, r, n = 12) => {
    let out = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      out += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * 0.36)}" ry="${f(r * 0.24)}" transform="rotate(${f((a * 180) / Math.PI + 90)} ${f(x)} ${f(y)})" fill="${k.plate}" stroke="${k.O}" stroke-width="0.9"/>`;
    }
    return out;
  };

  // ---------------- Spinosaurus: the sail, the long crocodile snout, short legs, a paddle tail ----------------
  const SPINO_BACK = [[102, 64], [134, 60], [168, 62]], SPINO_TAIL = [[6, 92], [40, 84], [72, 72], [102, 64]];
  A.add("spino", {
    box: [0, 0, 274, 130], toe: 125,
    order: ["legFar", "tailSpines", "tail", "sail", "spine", "ribs", "pelvis", "armFar", "legNear", "armNear", "neck", "skull"],
    parts: {
      // the paddle tail: tall spines above, long chevrons below, as found in 2020
      tailSpines: (k) =>
        sail(k, SPINO_TAIL, [4, 6, 8, 10, 12, 13, 14, 14, 13, 11, 9, 7], 2.2, 0.22, 1.2) + chevrons(k, SPINO_TAIL, 10, 4, 10, 0.12, 0.88, 1.6),
      tail: (k) => chain(k, SPINO_TAIL, 13, 3, 9.6, 0.4),
      sail: (k) => sail(k, SPINO_BACK, [14, 28, 42, 53, 58, 52, 45, 47, 54, 52, 40, 22], 3.4, 0.06, 1.5),
      spine: (k) => chain(k, SPINO_BACK, 8, 10, 9.6, 0.5),
      ribs: (k) => ribs(k, SPINO_BACK, [112, 120, 128, 136, 144, 152, 159], [20, 27, 31, 31, 28, 23, 16], 3),
      pelvis: (k) => bone(k, 114, 68, 108, 86, 5) + shape(k, "M101 87C104 84 111 84 113 87C111 90 103 90 101 87Z") + bone(k, 104, 70, 96, 84, 4) +
        shape(k, "M92 62C96 55 114 53 128 58C127 66 116 70 104 70C96 70 92 67 92 62Z") + shadeLine(k, "M96 65Q110 68 124 61", 2) + suture(k, "M104 58Q106 63 104 68"),
      legFar: (k) => leg(k, [118, 64], [129, 93], [121, 115], [136, 122], 9.4, true),
      legNear: (k) => leg(k, [110, 64], [121, 94], [112, 117], [128, 123], 9.4),
      armFar: (k) => bone(k, 166, 74, 172, 89, 4.2, k.far) + bone(k, 172, 89, 182, 95, 3.4, k.far) + digits(k, 182, 95, [[7, 1], [6, 4], [4, 6]], 2, k.far),
      armNear: (k) => bone(k, 160, 76, 165, 92, 4.6) + bone(k, 165, 92, 176, 99, 3.6) + digits(k, 176, 99, [[8, 0], [7, 4], [4, 6.4]], 2.2),
      neck: (k) => chain(k, [[168, 62], [180, 56], [192, 52]], 4, 9, 8, 0.6),
      skull: skullOf((k) => teeth(k, 204, 59, 244, 58.4, 2.2, -1) + teeth(k, 250, 58.2, 262, 58.6, 2.4, -1) +
          shape(k, "M194 59L244 58.2Q250 58.8 256 57.8L263 58C267 58.8 267 62 263 63.2L206 66C198 66 192 62 194 59Z") +
          shadeLine(k, "M200 63Q230 63.6 260 61.4", 1.8) + hole(k, 205, 61.6, 3, 1.2),
        (k) => teeth(k, 202, 58.6, 242, 57.8, 2.2, 1) + teeth(k, 250, 56.6, 264, 56.8, 2.6, 1) +
          shape(k, "M188 50C188 42 196 37 204 37C210 37 214 40 220 43L258 46.6C264 47.2 268 49.6 267.6 53.4C267 57 263 58 259 57.4L252 55.8Q248 57.2 243 57.6L200 59C192 59 188 55 188 50Z") +
          shape(k, "M204 38.4C207 34 212 33.6 215 36.6C213.4 38.8 211 39.8 208.6 40Z", k.bone2) +
          shadeLine(k, "M193 55Q220 56.8 244 55.4L260 54.4") + suture(k, "M194 43Q199 39 205 40M210 41Q213 47 211 53M240 46.6Q241 51 239 54") +
          socket(k, 204, 46, 3.6, 4.4) + hole(k, 216, 49, 4.2, 2, -4) + hole(k, 233, 48.4, 3.6, 1.2, 3) + hole(k, 263, 51.6, 1.4, 1), 196, 59),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, sail: { parts: ["sail"] }, body: { parts: ["spine", "ribs", "armFar", "armNear"] },
      tail: { parts: ["tailSpines", "tail"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  });

  // ---------------- Diplodocus: a whip tail, a long low neck, peg teeth at the front ----------------
  const DIP_TAIL = [[4, 90], [34, 86], [64, 78], [94, 64], [120, 54]], DIP_BACK = [[120, 54], [148, 52], [176, 62]];
  const DIP_NECK = [[176, 62], [196, 51], [218, 42], [240, 36.6], [260, 34.6], [276, 36]];
  A.add("diplo", {
    box: [0, 0, 318, 130], toe: 125,
    order: ["legFar", "foreFar", "tail", "chevron", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, DIP_TAIL, 20, 1.6, 9.6, 0.5),
      // the double-beamed chevrons under the tail that give Diplodocus its name
      chevron: (k) => chevrons(k, DIP_TAIL, 9, 4, 9, 0.42, 0.92, 2),
      spine: (k) => chain(k, DIP_BACK, 7, 10.4, 10, 1.1),
      ribs: (k) => ribs(k, DIP_BACK, [128, 136, 144, 152, 160, 168], [26, 32, 36, 36, 32, 26], 3.2),
      pelvis: (k) => shape(k, "M106 56C110 46 128 44 136 52C135 62 128 68 120 68C111 67 105 63 106 56Z") + shadeLine(k, "M110 60Q120 65 131 60", 2.2) + suture(k, "M118 48Q121 56 118 64"),
      legFar: (k) => leg(k, [128, 62], [132, 92], [128, 116], [140, 122], 10.4, true),
      legNear: (k) => leg(k, [120, 62], [124, 93], [119, 117], [131, 123], 10.4),
      foreFar: (k) => leg(k, [176, 68], [178, 96], [176, 117], [185, 122], 8.6, true),
      foreNear: (k) => leg(k, [168, 70], [170, 97], [167, 118], [177, 123], 8.6),
      neck: (k) => neckRibs(k, DIP_NECK, 16, 11, 5) + chain(k, DIP_NECK, 16, 11, 5, 0.45),
      skull: skullOf((k) => teeth(k, 298, 41.4, 309, 40.8, 1.8, -1) + shape(k, "M278 42L308 41C311 43 309 46 305 46.4L284 47.4C279 47.4 276 45 278 42Z") + shadeLine(k, "M282 45Q294 45.8 305 44", 1.4),
        (k) => teeth(k, 297, 40.6, 310, 40, 1.9, 1) + shape(k, "M273 34C273 28 279 25 286 26C291 26.4 295 28 300 31L308 33.6C312 35 313 38.6 310 40.4L281 42C275 42 273 38 273 34Z") +
          shadeLine(k, "M277 38.6Q292 40.6 308 38.4", 1.6) + suture(k, "M279 29Q284 27 289 27.6M296 31Q297 35 295 39") +
          socket(k, 282, 32.6, 2.8, 3.2) + hole(k, 290, 28.6, 2.6, 1.3, -10) + hole(k, 297, 35, 3, 1.4, 6), 280, 42),
    },
    pieces: { skull: { parts: ["skull"] }, neck: { parts: ["neck"] }, body: { parts: ["spine", "ribs", "pelvis"] },
      tail: { parts: ["tail", "chevron"] }, legs: { parts: ["legFar", "foreFar", "legNear", "foreNear"] } },
  });

  // ---------------- Plateosaurus: up on its back legs, a mid-length neck, grasping hands with a big thumb ----------------
  // upright on straight back legs, the back tilted up to the shoulders, a heavy body (not a slim runner like Coelophysis)
  const PLAT_BACK = [[106, 58], [128, 48], [150, 41]], PLAT_NECK = [[150, 41], [163, 30], [175, 21], [186, 15]];
  const PLAT_SKULL = skullOf((k) => teeth(k, 194, 40.4, 211, 38.8, 1.8, -1) + shape(k, "M186 41L212 38.6C214.6 40 213 43 209 43.6L192 45.4C187 45.6 184.6 43.6 186 41Z") + shadeLine(k, "M190 43.6Q200 44 210 41.6", 1.4),
        (k) => teeth(k, 193, 39.8, 213, 37.4, 1.9, 1) + shape(k, "M182 35C182 29 188 25.6 195 26C201 26.4 207 28.6 212 31L215 33.6C217 35.6 216 37.8 213 38L190 41C185 41 182 39 182 35Z") +
          shadeLine(k, "M186 38.4Q198 39.6 212 36.4", 1.5) + suture(k, "M187 29Q191 27 196 27.4M199 28.6Q201 33 199 37") +
          socket(k, 191, 32, 2.8, 3.2) + hole(k, 202, 33.4, 3.2, 1.7, -6) + hole(k, 211, 32.4, 1.5, 1.1), 188, 41);
  // a small hand: three short fingers and the big rounded thumb claw
  const platHand = (k, x, y, c) => digits(k, x, y, [[6, 4], [7.4, 7.4], [4.6, 8.6]], 2.3, c) +
    tube(k, `M${x} ${y}Q${x + 4} ${y - 5} ${x + 9} ${y - 4.4}`, 4.2, c) +
    `<circle cx="${x + 9.4}" cy="${y - 4.4}" r="3" fill="${c || k.bone}" stroke="${k.O}" stroke-width="1.3"/><circle cx="${x + 9.4}" cy="${y - 4.4}" r="1.2" fill="${k.bone2}"/>`;
  A.add("plateo", {
    toe: 125,
    order: ["legFar", "armFar", "tail", "spine", "ribs", "pelvis", "legNear", "armNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[4, 80], [38, 72], [74, 64], [106, 58]], 13, 3.2, 10.6, 0.7),
      spine: (k) => chain(k, PLAT_BACK, 6, 11, 11, 1.2),
      ribs: (k) => ribs(k, PLAT_BACK, [113, 120, 127, 134, 141, 147], [28, 35, 39, 38, 34, 27], 3.4),
      pelvis: (k) => bone(k, 116, 62, 114, 82, 4.8) + shape(k, "M108 83C111 80 118 80 120 83C118 86 110 86 108 83Z") + bone(k, 108, 63, 98, 78, 4.2) +
        shape(k, "M96 56C100 48 118 46 128 52C127 60 118 64 108 64C100 64 95 61 96 56Z") + shadeLine(k, "M99 59Q110 62 124 55", 2) + suture(k, "M110 49Q112 55 110 62"),
      legFar: (k) => leg(k, [120, 62], [134, 88], [133, 112], [148, 121], 11, true),
      legNear: (k) => leg(k, [112, 62], [110, 91], [98, 113], [113, 123], 11),
      armFar: (k) => bone(k, 154, 48, 163, 64, 5.4, k.far) + bone(k, 163, 64, 175, 70, 4.4, k.far) + platHand(k, 175, 70, k.far),
      armNear: (k) => bone(k, 148, 51, 156, 69, 5.6) + bone(k, 156, 69, 167, 77, 4.6) + platHand(k, 167, 77),
      neck: (k) => neckRibs(k, PLAT_NECK, 7, 11, 6.4) + chain(k, PLAT_NECK, 7, 11, 6.4, 0.5),
      skull: (k) => `<g transform="translate(0 -21)">${PLAT_SKULL(k)}</g>`,
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs", "armFar", "armNear"] },
      tail: { parts: ["tail"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  });

  // ---------------- Dimetrodon: a sprawling low body, the great sail, a deep skull with a canine step ----------------
  const DIM_BACK = [[80, 86], [116, 81], [152, 86]];
  const DIM_SKULL = skullOf((k) => teeth(k, 172, 97, 204, 95, 1.9, -1) + shape(k, "M161 96.4L207 94.4C210 96 208.4 100.4 203 101.4L172 104C164 104.4 159.6 100.6 161 96.4Z") +
          shadeLine(k, "M166 100Q184 101 204 98", 1.6) + hole(k, 166.4, 99, 2.2, 1.1),
        (k) => teeth(k, 166, 96.4, 186, 96.2, 1.7, 1) + teeth(k, 188, 96.4, 195, 96.2, 3.2, 1) + teeth(k, 198, 95.8, 206, 94.4, 2, 1) +
          shape(k, "M158 95L161 76C162 69 165 65 170 64L177 63.4L204 75C209 78 212 84.6 211.6 89.6C211.4 92.4 210 93.6 208.6 94Q200 97 192 96.4L164 96.6C160 96.6 158 96.4 158 95Z") +
          shadeLine(k, "M161.6 92Q182 95 205 91.6", 2.6) + suture(k, "M166 68Q171 65 178 65.2M188 70Q192 77 190 86M201 78Q204 84 202.6 90") +
          socket(k, 178, 73.6, 4, 4.6) + hole(k, 166.6, 84, 2.4, 3.8, -10) + hole(k, 207.4, 88, 1.4, 1.1), 162, 96.4);
  A.add("dimetro", {
    toe: 125,
    order: ["legFar", "foreFar", "tail", "sail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[4, 108], [28, 104], [54, 96], [80, 86]], 13, 2.4, 8.6, 0.4),
      sail: (k) => sail(k, DIM_BACK, [14, 30, 44, 55, 62, 66, 66, 62, 55, 44, 30, 14], 3, 0.04, 2.4),
      spine: (k) => chain(k, DIM_BACK, 9, 8.6, 8.6, 0.3),
      ribs: (k) => ribs(k, DIM_BACK, [90, 98, 106, 114, 122, 130, 138, 145], [13, 18, 21, 22, 22, 20, 17, 12], 2.8),
      pelvis: (k) => shape(k, "M84 88C86 82 98 81 104 85C103 92 98 96 92 96C86 95 83 92 84 88Z") + shadeLine(k, "M87 91Q94 94 101 89", 1.8),
      // sprawling: the thighs and upper arms stick out sideways, so from the side they look short and flat, knees and
      // elbows out wide, the shins straight down
      legFar: (k) => leg(k, [102, 90], [118, 97], [117, 117], [129, 122], 7.4, true),
      legNear: (k) => leg(k, [94, 91], [111, 100], [109, 119], [121, 124], 7.6),
      foreFar: (k) => leg(k, [148, 90], [134, 97], [137, 117], [147, 122], 6.8, true),
      foreNear: (k) => leg(k, [142, 92], [127, 100], [130, 119], [140, 124], 7),
      neck: (k) => chain(k, [[152, 86], [162, 87]], 2, 8.4, 8, 0.4),
      // a deep wedge of a skull, the eye high at the back, one opening behind it (the mammal-cousin's mark), and
      // teeth of two sizes (its name means "two measures of teeth")
      skull: DIM_SKULL,
    },
    pieces: { skull: { parts: ["neck", "skull"] }, sail: { parts: ["sail"] }, body: { parts: ["legFar", "foreFar", "spine", "ribs", "pelvis", "legNear", "foreNear"] },
      tail: { parts: ["tail"] } },
  });

  // ---------------- Pteranodon: gliding, wings spread; the backswept crest and the long toothless beak ----------------
  const wing = (k, side) => {
    const s = side < 0, c = s ? k.far : k.bone, X = (x) => (s ? 300 - x : x), sh = s ? [146, 64] : [154, 66];
    const P = [[sh[0], sh[1]], [X(166), 52], [X(194), 44], [X(222), 38], [X(246), 42], [X(268), 50], [X(284), 58], [X(294), 66]];
    if (s) P[0] = sh;
    return tube(k, `M${f(P[1][0])} ${f(P[1][1] + 2)}Q${f((P[1][0] + P[3][0]) / 2)} ${f(P[2][1] + 7)} ${f(P[3][0])} ${f(P[3][1] + 2)}`, 1.6, c) +   // the pteroid
      bone(k, P[0][0], P[0][1], P[1][0], P[1][1], 8.4, c) + tube(k, `M${f(P[1][0])} ${f(P[1][1] + 3.2)}L${f(P[2][0])} ${f(P[2][1] + 3.2)}`, 2.6, c) +
      bone(k, P[1][0], P[1][1], P[2][0], P[2][1], 6.4, c) +
      bone(k, P[2][0], P[2][1], P[3][0], P[3][1], 5, c) + digits(k, P[3][0], P[3][1], [[X(232) - X(222), -7], [X(234) - X(222), -3], [X(231) - X(222), 1]].map(([x, y]) => [x * 0.8, y]), 1.9, c) +
      bone(k, P[3][0], P[3][1], P[4][0], P[4][1], 4.6, c) + bone(k, P[4][0], P[4][1], P[5][0], P[5][1], 4, c) +
      bone(k, P[5][0], P[5][1], P[6][0], P[6][1], 3.4, c, true) + tube(k, `M${f(P[6][0])} ${f(P[6][1])}L${f(P[7][0])} ${f(P[7][1])}`, 2.6, c) +
      `<circle cx="${f(P[2][0])}" cy="${f(P[2][1])}" r="4.2" fill="${c}" stroke="${k.O}" stroke-width="${LW}"/>`;
  };
  const PTERA_SKULL = skullOf((k) => shape(k, "M186 88.6L254 92C257 92.6 256.6 94.6 253 95L198 95C190 95 186 92.4 186 88.6Z") + shadeLine(k, "M192 92.6Q222 93.6 250 93.6", 1.4),
        (k) => shape(k, "M186 84C182 82 181 78 183 75L158 60C153 56.6 154 50 160 49.6C174 50 190 60 200 72L252 87.6C258 89 259 91.6 255 92L198 89.4C191 89 188 87 186 84Z") +
          shadeLine(k, "M190 85.4Q222 88.6 250 90", 1.6) + shadeLine(k, "M160 54.6Q178 58 194 70.6", 2.2) + suture(k, "M170 57Q176 62 182 68") + suture(k, "M188 76Q192 74 196 75.4M202 76Q204 81 202 86") +
          socket(k, 192, 80, 2.8, 3.2) + hole(k, 211, 82.4, 7, 1.8, 14), 188, 88);
  A.add("ptera", {
    box: [0, 16, 300, 122], pose: "fly",
    order: ["farSkin", "farWing", "nearSkin", "legFar", "tail", "spine", "ribs", "pelvis", "legNear", "nearWing", "neck", "skull"],
    parts: {
      farSkin: (k) => skin(k, "M134 52L106 44L78 38L54 42L32 50L16 58L6 66C30 68 50 74 66 82C80 88 92 90 102 88L130 76Z"),
      nearSkin: (k) => skin(k, "M166 54L194 46L222 40L246 44L268 52L284 60L294 66C264 66 236 72 210 78C180 84 140 88 100 90Z"),
      farWing: (k) => wing(k, -1),
      nearWing: (k) => wing(k, 1),
      // a clear little torso: backbone, a cage of ribs, the big keeled breastbone (the flight muscles' anchor) with the
      // shoulder strut down to it, the hips, and the legs hanging back from the hip sockets
      spine: (k) => chain(k, [[108, 72], [132, 68], [156, 64]], 8, 7, 9, 0.8),
      ribs: (k) => ribs(k, [[108, 72], [132, 68], [156, 64]], [120, 127, 134, 141, 148], [15, 20, 22, 21, 17], 3) +
        bone(k, 155, 64, 158, 84, 4.4, null, true) +
        shape(k, "M140 86C146 82 162 81 170 84C169 88 165 91.6 159 94C155 96.4 151 97.4 148.6 96C146.4 93.4 143.6 91 141 89.6C139.4 88.6 139.2 87 140 86Z") +
        shadeLine(k, "M145 88Q156 89 166 85.6", 1.6) + suture(k, "M150 94Q152 90 156 87"),
      pelvis: (k) => shape(k, "M100 72C102 66 116 65 122 69C121 75 115 79 108 79C102 78 99 76 100 72Z") + shadeLine(k, "M103 75Q110 77.6 118 73", 1.4) +
        hole(k, 111, 74.4, 2, 1.6),
      tail: (k) => chain(k, [[90, 74], [100, 73]], 2, 2.4, 3, 0),
      legFar: (k) => bone(k, 114, 75, 98, 88, 4.4, k.far) + bone(k, 98, 88, 76, 94, 3.6, k.far) + digits(k, 76, 94, [[-8, 1], [-8, 3.4], [-7, 5.6]], 1.6, k.far),
      legNear: (k) => bone(k, 111, 75, 94, 91, 4.6) + bone(k, 94, 91, 72, 99, 3.8) + digits(k, 72, 99, [[-9, 0], [-9, 3], [-7.6, 5.6]], 1.7),
      neck: (k) => chain(k, [[157, 64], [178, 77], [202, 93]], 7, 7.6, 6.2, 0.35),
      skull: (k) => `<g transform="translate(212 106) scale(1.22) translate(-188 -88)">${PTERA_SKULL(k)}</g>`,
    },
    pieces: { skull: { parts: ["neck", "skull"] }, wings: { parts: ["farSkin", "farWing", "nearSkin", "nearWing"] },
      body: { parts: ["legFar", "tail", "spine", "ribs", "pelvis", "legNear"] } },
  });

  // ---------------- Mosasaurus: a long sea lizard, four paddles, a tail that bends down into a fluke ----------------
  const MOSA_TAIL = [[8, 100], [24, 86], [44, 76], [78, 70], [110, 66]], MOSA_BACK = [[110, 66], [150, 62], [190, 62]];
  const paddle = (k, x, y, ang, L, n, w, hum, c) => bone(k, x, y, x + Math.cos((ang * Math.PI) / 180) * hum, y + Math.sin((ang * Math.PI) / 180) * hum, w * 2.1, c, true) +
    foil(k, x + Math.cos((ang * Math.PI) / 180) * hum, y + Math.sin((ang * Math.PI) / 180) * hum, ang, L, n, w, c);
  A.add("mosa", {
    box: [0, 0, 272, 130], pose: "swim",
    order: ["hindFar", "foreFar", "fluke", "tail", "spine", "ribs", "girdle", "hindNear", "foreNear", "neck", "skull"],
    parts: {
      fluke: (k) => skin(k, "M46 78C36 74 22 68 8 60C4.6 60.6 4.6 64 6.6 67C12 76 16 84 18 90C12 98 7 104 3 111C3 114 7 115 10 112C24 101 36 91 46 82Z"),
      tail: (k) => chain(k, MOSA_TAIL, 20, 2.2, 9, 0.7) + chevrons(k, MOSA_TAIL, 12, 3, 7, 0.3, 0.92, 1.6),
      spine: (k) => chain(k, MOSA_BACK, 10, 9, 10, 0.6),
      ribs: (k) => ribs(k, MOSA_BACK, [118, 126, 134, 142, 150, 158, 166, 174, 182], [18, 24, 28, 30, 30, 28, 25, 20, 14], 2.8),
      girdle: (k) => shape(k, "M106 70C109 66 118 66 120 70C119 75 113 78 109 77C106 76 105 73 106 70Z") + shape(k, "M182 76C186 72 194 72 196 76C195 82 189 84 185 83C182 82 181 79 182 76Z"),
      hindFar: (k) => paddle(k, 116, 74, 136, 22, 3, 3.6, 6, k.far),
      hindNear: (k) => paddle(k, 110, 76, 124, 24, 3, 3.8, 6),
      foreFar: (k) => paddle(k, 196, 78, 132, 28, 3, 4, 7, k.far),
      foreNear: (k) => paddle(k, 190, 80, 118, 32, 3, 4.2, 7),
      neck: (k) => chain(k, [[190, 62], [202, 60]], 2, 9.4, 9, 0.5),
      skull: skullOf((k) => teeth(k, 214, 65, 256, 62.8, 3, -1) + shape(k, "M202 64L258 62C263 63.6 262 67.6 256 68.6L214 72.4C205 72.6 200 68 202 64Z") +
          shadeLine(k, "M208 69Q232 69.6 255 66", 2) + hole(k, 210, 67, 3, 1.4) + suture(k, "M228 64.6Q230 68 228 71"),
        (k) => teeth(k, 212, 63.4, 258, 61.4, 3.2, 1) + shape(k, "M198 56C198 48 206 44 216 44C230 44 246 47.6 258 53C264 55.6 266 59.6 262 61.4L208 64C201 64 198 61 198 56Z") +
          shadeLine(k, "M202 60Q228 62.4 258 59") + suture(k, "M204 48Q210 45 218 45.6M226 46Q228 52 225 59M248 50Q250 54 247 58") +
          socket(k, 220, 51.4, 4.4, 4.8) + hole(k, 240, 51.6, 8, 1.8, 4) + hole(k, 207, 53, 2.4, 3) + hole(k, 259, 56, 1.4, 1), 204, 64),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs", "girdle"] },
      flippers: { parts: ["hindFar", "foreFar", "hindNear", "foreNear"] }, tail: { parts: ["fluke", "tail"] } },
  });

  // ---------------- Plesiosaurus: a long neck, a little head, a broad body on four long wing-like flippers ----------------
  const PLES_BACK = [[56, 74], [90, 68], [124, 70]], PLES_NECK = [[124, 70], [148, 60], [172, 48], [196, 38], [216, 33], [234, 33]];
  A.add("plesio", {
    box: [0, 8, 272, 130], pose: "swim",
    order: ["hindFar", "foreFar", "tail", "spine", "ribs", "belly", "hindNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[18, 84], [38, 80], [56, 74]], 8, 2.4, 8.4, 0.5) + chevrons(k, [[18, 84], [38, 80], [56, 74]], 6, 2.4, 5, 0.2, 0.9, 1.5),
      spine: (k) => chain(k, PLES_BACK, 9, 9, 9, 0.6),
      ribs: (k) => ribs(k, PLES_BACK, [62, 70, 78, 86, 94, 102, 110, 118], [16, 21, 25, 27, 27, 25, 21, 16], 2.8),
      // the gastralia (belly ribs) between the big flat shoulder and hip plates
      belly: (k) => [72, 79, 86, 93, 100, 107].map((x) => tube(k, `M${x - 3} 93Q${x} 97 ${x + 4} 94`, 2)).join("") +
        shape(k, "M54 86C58 80 70 80 74 86C73 94 66 98 60 97C54 96 52 91 54 86Z") + shadeLine(k, "M57 92Q63 95 70 91", 1.6) +
        shape(k, "M106 86C110 79 124 79 128 85C127 94 120 98 113 97C107 96 105 91 106 86Z") + shadeLine(k, "M109 92Q116 95 124 91", 1.6),
      hindFar: (k) => paddle(k, 70, 88, 168, 34, 3, 4.4, 10, k.far),
      hindNear: (k) => paddle(k, 64, 92, 156, 38, 3, 4.6, 10),
      foreFar: (k) => paddle(k, 124, 88, 134, 34, 3, 4.6, 10, k.far),
      foreNear: (k) => paddle(k, 118, 92, 124, 36, 3, 4.8, 10),
      neck: (k) => neckRibs(k, PLES_NECK, 19, 10, 5.4) + chain(k, PLES_NECK, 19, 10, 5.4, 0.45),
      skull: skullOf((k) => teeth(k, 240, 40.6, 264, 39.2, 2.6, -1) + shape(k, "M232 40.4L266 39C268.6 41 266.6 43.6 262 44L238 45.6C233 45.6 230.6 43 232 40.4Z") + shadeLine(k, "M236 43.4Q250 44 263 41.6", 1.4),
        (k) => teeth(k, 240, 39.8, 266, 38.6, 2.8, 1) + shape(k, "M229 34C229 28 235 24.6 242 25.4C250 26.4 260 29.6 268 33.6C271 35.4 270.4 38 267 38.6L236 40.4C231 40.4 229 38 229 34Z") +
          shadeLine(k, "M233 37.6Q250 39.4 266 36.6", 1.4) + suture(k, "M234 28Q239 26 244 26.6M248 28Q250 32 248 37") +
          socket(k, 241, 31.6, 3.4, 3.6) + hole(k, 233, 31.4, 2, 2.6) + hole(k, 256, 32, 2, 1.2), 234, 40),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs", "belly"] },
      flippers: { parts: ["hindFar", "foreFar", "hindNear", "foreNear"] }, tail: { parts: ["tail"] } },
  });

  // ---------------- Ichthyosaurus: a dolphin-shaped body print, a long thin snout, a huge eye ring ----------------
  const ICH_BACK = [[52, 72], [100, 62], [150, 62]], ICH_TAIL = [[6, 100], [18, 88], [32, 79], [52, 72]];
  A.add("ichthyo", {
    pose: "swim",
    order: ["bodyPrint", "fluke", "hindFar", "foreFar", "tail", "spine", "ribs", "hindNear", "foreNear", "skull"],
    parts: {
      // the famous slabs keep the body's outline: the back fin and the top of the tail fin are soft skin only
      bodyPrint: (k) => skin(k, "M152 52C136 48 120 48 108 52C102 42 96 36 86 30C90 40 92 48 90 56C74 62 60 68 46 72L44 80C64 82 96 82 120 80C136 78 148 74 154 70Z"),
      fluke: (k) => skin(k, "M42 74C32 66 21 55 9 43C6 43 5.4 46 6.4 49C10 60 16 70 20 82C14 92 8 102 3 110C14 104 26 92 40 82Z"),
      tail: (k) => chain(k, ICH_TAIL, 11, 2.2, 8, 0.4),
      spine: (k) => chain(k, ICH_BACK, 13, 8, 9.4, 0.5),
      ribs: (k) => ribs(k, ICH_BACK, [62, 71, 80, 89, 98, 107, 116, 125, 134, 142], [12, 15, 18, 20, 21, 21, 20, 18, 15, 11], 2.4),
      hindFar: (k) => paddle(k, 76, 74, 144, 10, 3, 2.4, 4, k.far),
      hindNear: (k) => paddle(k, 72, 76, 136, 12, 3, 2.6, 4),
      foreFar: (k) => paddle(k, 144, 72, 136, 18, 3, 3, 5, k.far),
      foreNear: (k) => paddle(k, 140, 75, 126, 20, 3, 3.2, 5),
      skull: skullOf((k) => teeth(k, 186, 63.4, 228, 59.6, 1.6, -1) + shape(k, "M158 64L230 59.4C233.6 60.6 232 63.4 228 63.8L172 69.4C162 70 156 67.6 158 64Z") + shadeLine(k, "M166 66.6Q198 65.4 226 62", 1.4),
        (k) => teeth(k, 184, 62.6, 230, 58.6, 1.6, 1) + shape(k, "M151 56C150 47 158 41 168 41C178 41 184 46 189 51L229 55.6C234 56.2 234.4 59 230 59.6L170 64.4C158 65.4 152 62 151 56Z") +
          shadeLine(k, "M156 60.6Q190 61 228 57.6", 1.6) + suture(k, "M180 45Q185 50 184 57M198 53.4Q199 56 198 59.6") +
          hole(k, 166.6, 51.4, 9.4, 8.6) + eyeRing(k, 166.6, 51.4, 6.4) + `<ellipse cx="166.6" cy="51.4" rx="3.6" ry="3.4" fill="${k.ghost ? k.hole : "#94664a"}"/>` +
          hole(k, 190, 55.6, 2.6, 1.2, 4) + hole(k, 156, 50, 1.6, 2.4), 162, 64),
    },
    pieces: { skull: { parts: ["skull"] }, body: { parts: ["bodyPrint", "hindFar", "foreFar", "spine", "ribs", "hindNear", "foreNear"] },
      tail: { parts: ["fluke", "tail"] } },
  });
})();
