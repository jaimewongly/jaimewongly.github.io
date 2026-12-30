/* Strata skeletons, group 2 (see bones.js for the kit and the def format). */
(() => {
  "use strict";
  const A = window.STRATA_ART, K = A.kit;
  const { f, tube, bone, chain, column, ribs, leg, shape, hole, socket, suture, shadeLine, teeth, skullOf, digits, LW } = K;

  // a tapering horn or spike from a base (bx, by) along angle a (degrees, 0 = right, -90 = up), length L, base width w,
  // bend: how far the middle bows sideways (+ toward the left of its direction); the tip is rounded, never sharp
  function spike(k, bx, by, a, L, w, fill, bend = 0, shade = true, tip = 0.32) {
    const t = (a * Math.PI) / 180, ux = Math.cos(t), uy = Math.sin(t), nx = uy, ny = -ux, r = Math.max(1.3, w * tip);
    const tx = bx + ux * L, ty = by + uy * L, mx = bx + ux * L * 0.5 + nx * bend, my = by + uy * L * 0.5 + ny * bend;
    const b1 = [bx + nx * w / 2, by + ny * w / 2], b2 = [bx - nx * w / 2, by - ny * w / 2];
    const p1 = [tx - ux * r + nx * r, ty - uy * r + ny * r], p2 = [tx - ux * r - nx * r, ty - uy * r - ny * r];
    const d = `M${f(b1[0])} ${f(b1[1])}Q${f(mx + nx * w * 0.3)} ${f(my + ny * w * 0.3)} ${f(p1[0])} ${f(p1[1])}` +
      `C${f(tx + ux * r * 0.55 + nx * r)} ${f(ty + uy * r * 0.55 + ny * r)} ${f(tx + ux * r * 0.55 - nx * r)} ${f(ty + uy * r * 0.55 - ny * r)} ${f(p2[0])} ${f(p2[1])}Q${f(mx - nx * w * 0.3)} ${f(my - ny * w * 0.3)} ${f(b2[0])} ${f(b2[1])}Z`;
    const sh = shade ? shadeLine(k, `M${f(bx + ux * L * 0.15 - nx * w * 0.14)} ${f(by + uy * L * 0.15 - ny * w * 0.14)}Q${f(mx - nx * w * 0.12)} ${f(my - ny * w * 0.12)} ${f(bx + ux * L * 0.72 + nx * bend * 0.5 - nx * w * 0.06)} ${f(by + uy * L * 0.72 + ny * bend * 0.5 - ny * w * 0.06)}`, Math.max(0.9, w * 0.16)) : "";
    return shape(k, d, fill || k.bone) + sh;
  }
  // a keeled armour scute (osteoderm): an oval with a ridge, turned rot degrees
  const scute = (k, x, y, rx, ry, rot, fill) => {
    const d = `M${f(x - rx)} ${y}Q${f(x - rx * 0.5)} ${f(y - ry * 1.3)} ${x} ${f(y - ry * 1.1)}Q${f(x + rx * 0.5)} ${f(y - ry * 1.3)} ${f(x + rx)} ${y}Q${f(x + rx * 0.5)} ${f(y + ry * 1.25)} ${x} ${f(y + ry * 1.05)}Q${f(x - rx * 0.5)} ${f(y + ry * 1.25)} ${f(x - rx)} ${y}Z`;
    return `<g transform="rotate(${rot} ${x} ${y})">${shape(k, d, fill || (k.ghost ? k.bone : "#f4e4c3"))}${shadeLine(k, `M${f(x - rx * 0.62)} ${y}L${f(x + rx * 0.62)} ${y}`, 1.2)}</g>`;
  };
  // a ceratopsian frill: an oval fan behind the skull from angle A0 to A1 (bumps: rim knobs), a shaded band inside
  function frill(k, cx, cy, rx, ry, A0, A1, bumps, endX, endY) {
    const n = bumps || 10;
    let d = "";
    for (let i = 0; i <= n * 4; i++) {
      const a = A0 + ((A1 - A0) * i) / (n * 4), t = (a * Math.PI) / 180, bump = bumps ? 1 + 0.08 * Math.sin(((i % 4) / 4) * Math.PI) : 1;
      d += (i ? "L" : "M") + f(cx + Math.cos(t) * rx * bump) + " " + f(cy + Math.sin(t) * ry * bump);
    }
    d += `L${endX} ${endY}Z`;
    let band = "";
    for (let a = A0 + 14; a <= A1 - 8; a += 4) { const t = (a * Math.PI) / 180; band += (band ? "L" : "M") + f(cx + Math.cos(t) * rx * 0.8) + " " + f(cy + Math.sin(t) * ry * 0.8); }
    return shape(k, d, k.bone2) + `<path d="${band}" fill="none" stroke="${k.ghost ? k.bone : "#d8bb8a"}" stroke-width="3" stroke-linecap="round"/>`;
  }
  // a narrow upright back plate (kite) standing on (x, y), height h, width factor wf
  const plate = (k, x, y, h, wf = 0.45, lean = 0) => shape(k, `M${f(x - h * wf)} ${y + 2}Q${f(x - h * wf * 1.3 + lean * 0.4)} ${f(y - h * 0.6)} ${f(x + lean - h * 0.1)} ${f(y - h * 1.02)}Q${f(x + lean)} ${f(y - h * 1.2)} ${f(x + lean + h * 0.1)} ${f(y - h * 1.02)}Q${f(x + h * wf * 1.3 + lean * 0.4)} ${f(y - h * 0.6)} ${f(x + h * wf)} ${y + 2}Z`, k.plate) +
    shadeLine(k, `M${x} ${y}L${f(x + lean * 0.75)} ${f(y - h * 0.8)}`, 1.1);
  // a big rounded finger claw: a curved tapering bone from the knuckle (x, y), sweeping by (dx, dy), bowing by bend
  const claw = (k, x, y, dx, dy, w, bend, c) => {
    const a = (Math.atan2(dy, dx) * 180) / Math.PI;
    return spike(k, x, y, a, Math.hypot(dx, dy), w, c || k.bone, bend, true, 0.42);
  };
  // a three-toed foot on the ground: toes fanning forward from the ankle
  const foot = (k, ax, ay, gy, len, w, c) => tube(k, `M${f(ax)} ${f(ay)}L${f(ax + len)} ${f(gy)}`, w * 0.5, c) + tube(k, `M${f(ax)} ${f(ay)}L${f(ax + len * 0.7)} ${f(gy + 1)}`, w * 0.44, c) + tube(k, `M${f(ax)} ${f(ay)}L${f(ax - len * 0.25)} ${f(gy)}`, w * 0.36, c);
  const leg3 = (k, hip, knee, ankle, gy, len, w, far) => { const c = far ? k.far : k.bone;
    return bone(k, hip[0], hip[1], knee[0], knee[1], w, c) + bone(k, knee[0], knee[1], ankle[0], ankle[1], w * 0.8, c) + foot(k, ankle[0], ankle[1], gy, len, w, c); };

  // ===================== Pachycephalosaurus: the dome head, walking on two legs =====================
  const PACHY_SKULL = skullOf(
    (k) => teeth(k, 196, 57.4, 213, 57, 1.7, -1) + shape(k, "M188 57L217 56.6C220 58.6 218 62 213 63L197 64C190 64 186 61 188 57Z") + shadeLine(k, "M193 61Q204 62.4 214 60", 1.6),
    (k) => teeth(k, 197, 56.6, 213, 56.2, 1.7, 1) +
      // the knobs round the back of the dome, then the head and its great dome as one bone, the snout knobs on top
      [[178.6, 31.6, 2.6], [175.6, 37.4, 3], [174, 43.6, 3.2], [173.6, 50, 3], [176.6, 55, 2.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k.bone}" stroke="${k.O}" stroke-width="${LW}"/>`).join("") +
      shape(k, "M178 52C174.6 46 174.6 38 178 31C182 22.4 190 18 198.6 18.4C208 19 214 26 213.6 35C213.4 39.6 214 42 215.4 45L220.6 51C222.4 54 220.4 56.6 216.4 56.6L198 57.4C188 58 181 56.4 178 52Z") +
      [[213.6, 43.4, 1.8], [217, 46.8, 1.6], [219.6, 50, 1.3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k.bone}" stroke="${k.O}" stroke-width="1.2"/>`).join("") +
      // the dome's thickness: a shaded base line, its growth rings and a row of little nodes along its back edge
      shadeLine(k, "M180.6 41Q195 32.6 211.6 37.4", 2.6) + suture(k, "M184 28.4Q195 21.6 206 25M182.6 34.6Q195 27.6 209 31") +
      [[181.4, 37.6], [180.6, 44], [182, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="${k.bone2}"/>`).join("") +
      `<path d="M186 23Q192 19 199 19.6" fill="none" stroke="${k.O}" stroke-width="1.3" stroke-linecap="round"/>` +
      shadeLine(k, "M184 52Q198 55.6 216 53.4") + suture(k, "M197 40Q199.6 45 197 50M210 44Q212 48 211 52") +
      socket(k, 203.6, 44, 3.4, 4) + hole(k, 217.6, 52, 1.6, 1.3) + hole(k, 189.6, 47, 2.4, 2, 20), 190, 57);
  A.add("pachy", {
    box: [0, 0, 240, 130], toe: 124,
    order: ["legFar", "armFar", "tail", "spine", "ribs", "pelvis", "scapula", "arm", "legNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[6, 76], [40, 69], [76, 62], [106, 58]], 13, 3, 9.5, 0.7) +
        // the stiff tail's ossified tendons: a thin rod along the tail's top
        tube(k, "M30 68Q60 60 98 54", 1.2),
      spine: (k) => chain(k, [[106, 58], [132, 55], [156, 59]], 6, 10, 9, 1.0),
      ribs: (k) => ribs(k, [[106, 58], [132, 55], [156, 59]], [114, 122, 130, 138, 146, 152], [22, 28, 31, 30, 25, 18], 3),
      pelvis: (k) => bone(k, 108, 68, 98, 86, 4.4) + shape(k, "M96 60C100 51 120 50 126 57C125 68 118 74 110 74C102 73 95 68 96 60Z") + shadeLine(k, "M100 66Q110 71 122 63", 2),
      legFar: (k) => leg3(k, [118, 66], [128, 94], [120, 116], 123, 15, 9.4, true),
      legNear: (k) => leg3(k, [110, 66], [119, 95], [110, 117], 124, 15, 9.4),
      armFar: (k) => bone(k, 157, 69, 163, 80, 3.6, k.far) + digits(k, 163, 80, [[5, 3], [6, 1]], 1.6, k.far),
      // the shoulder blade, from the backbone down to the little arm
      scapula: (k) => shape(k, "M143 57C146 54 152 55 154 58L157.6 66C158.6 69.4 155.6 71 153.4 69L145 61.6C142.6 60.4 142 58.6 143 57Z") + shadeLine(k, "M147 59L154.6 66.4", 1.3),
      arm: (k) => bone(k, 155, 68, 159, 81, 3.8) + digits(k, 159, 81, [[5, 3], [6, 1], [3, 5]], 1.7),
      neck: (k) => chain(k, [[154, 59], [163, 54], [171, 51], [181, 50]], 4, 11, 10, 0.7),
      skull: PACHY_SKULL,
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs", "armFar", "scapula", "arm"] }, tail: { parts: ["tail"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  });

  // ===================== Iguanodon: big and heavy, a spiky thumb =====================
  // long and fairly low, tapering to a small toothless beak; cheek teeth behind it
  const IGUANO_SKULL = skullOf(
    (k) => teeth(k, 197, 60.4, 220, 59.2, 1.8, -1) + shape(k, "M188 60L236 57.6C239.4 59.4 237.6 62.8 233 63.8L202 67.4C193 67.8 186 64.6 188 60Z") + shadeLine(k, "M193 64Q210 65 230 61.6", 1.8) +
      shape(k, "M228 58.2L238 57.6C239 60 237 62.6 233.4 63.4L228 63.6Z", k.bone2),
    (k) => teeth(k, 198, 59.6, 220, 58.4, 1.8, 1) +
      shape(k, "M179 50C178 42 184 37 194 36.4L214 38C226 39.6 236 44 243 50.4C245.4 52.6 244.6 55.6 241.6 56.2L228 58.4L200 61C188 61 179 57.6 179 50Z") +
      shape(k, "M234 46.6C238 47.8 241 49 243 50.4C245.4 52.6 244.6 55.6 241.6 56.2L232 57.6C235 54 235.6 50 234 46.6Z", k.bone2) +
      shadeLine(k, "M185 55.4Q204 58.4 222 57.4L236 55.4") + suture(k, "M186 41Q192 37.4 200 37.8M204 37.4Q207 45 204 53M218 39.4Q221 46 218 53") +
      `<path d="M188 37.6Q208 36.6 230 42" fill="none" stroke="${k.O}" stroke-width="1.3" stroke-linecap="round"/>` +
      socket(k, 196.6, 46.4, 4, 4.6) + hole(k, 211, 48.6, 2.6, 1.6, -8) + hole(k, 233, 49, 4.4, 2, 22) + hole(k, 186, 47.6, 2.4, 3.2), 190, 60);
  const IGU_HAND = (k, x, y, c, gy) => digits(k, x, y, [[5, gy - y - 1], [9, gy - y], [12, gy - y - 0.4]], 2.8, c) +
    shape(k, `M${f(x - 3)} ${f(gy - 1)}C${f(x - 2)} ${f(gy - 4.6)} ${f(x + 12)} ${f(gy - 4.6)} ${f(x + 15)} ${f(gy - 0.6)}Q${f(x + 6)} ${f(gy + 1)} ${f(x - 3)} ${f(gy - 1)}Z`, c);
  A.add("iguano", {
    box: [0, 0, 248, 130], toe: 124,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[4, 94], [38, 81], [74, 68], [104, 58]], 12, 3.4, 11.4, 0.9) + tube(k, "M28 82Q62 66 98 52", 1.2),
      spine: (k) => chain(k, [[104, 58], [132, 52], [162, 60]], 7, 12, 11, 1.0),
      ribs: (k) => ribs(k, [[104, 58], [132, 52], [162, 60]], [113, 121, 129, 137, 145, 153, 159], [27, 34, 38, 38, 35, 29, 22], 3.6),
      pelvis: (k) => shape(k, "M126 72L140 82C142 85 139 87 136 86L122 77Z") + tube(k, "M114 70Q106 80 101 90", 3.4) + shape(k, "M97 90C99 87 104 87 105 90C104 92.6 98 92.6 97 90Z") +
        shape(k, "M96 60C100 50 122 49 128 56C127 68 120 75 112 75C104 74 95 68 96 60Z") + shadeLine(k, "M100 67Q112 72 124 63", 2),
      legFar: (k) => leg3(k, [120, 66], [130, 94], [121, 116], 122, 15, 12, true),
      legNear: (k) => leg3(k, [111, 66], [121, 95], [111, 117], 124, 15, 12),
      // the arms are walking legs: straight pillars down to a broad hoofed hand
      foreFar: (k) => bone(k, 168, 68, 171, 90, 8, k.far) + bone(k, 171, 90, 178, 106, 6.6, k.far) + digits(k, 178, 106, [[1, 9], [4, 8.6], [7, 7]], 2.6, k.far),
      // the near arm, with the famous thumb spike standing up from the wrist
      foreNear: (k) => bone(k, 159, 68, 162, 91, 8.4) + bone(k, 162, 91, 169, 108, 7) + digits(k, 169, 108, [[1, 10], [4, 9.4], [7, 7.6]], 2.8) +
        // the thumb: a short bone from the wrist, capped by the big cone of the spike, pointing forward and up
        tube(k, "M169.4 106.6L174 101", 4.6) + spike(k, 173.4, 102, -56, 21, 11.4, k.bone, 0.8, true, 0.34),
      neck: (k) => chain(k, [[162, 60], [172, 56], [183, 52]], 3, 9.4, 8.4, 0.7),
      skull: IGUANO_SKULL,
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs"] }, tail: { parts: ["tail"] },
      legs: { parts: ["legFar", "foreFar", "pelvis", "legNear", "foreNear"] } },
  });

  // ===================== Edmontosaurus: the long flat duck bill, tall back spines =====================
  const EDMONTO_SKULL = skullOf(
    (k) => teeth(k, 194, 59.4, 220, 58.6, 1.3, -1) + shape(k, "M186 59L224 58C228 59.6 227 63 222 64L196 66.6C189 67 184 63.6 186 59Z") + shadeLine(k, "M191 63.4Q206 65 220 61.6", 1.8) +
      shape(k, "M222 59.4L246 61.2C249 63.4 246 66.6 240 66.6L222 64.6Z", k.bone2),
    (k) => teeth(k, 195, 58.6, 220, 57.8, 1.3, 1) +
      shape(k, "M182 50C182 43.4 189 40.4 198 40.6L216 43C224 44.4 230 46.4 235 48.4L242 47.4C249 47.4 253 51 253 55.4C253 60 248.6 62.4 243 62L224 60.4L198 61C188 61.4 182 57 182 50Z") +
      // the duck bill: a wide flat toothless spoon at the front, and the long hollow round the nostril
      shape(k, "M235 48.4L242 47.4C249 47.4 253 51 253 55.4C253 60 248.6 62.4 243 62L234 61C238.6 57 238.6 52 235 48.4Z", k.bone2) +
      `<path d="M206 48Q222 44.4 238 49.4Q226 53.4 206 51.4Z" fill="${k.bone2}"/>` +
      shadeLine(k, "M187 55.4Q204 58.4 222 56.8") + suture(k, "M188 43Q194 39.4 201 40M204 40.4Q207 47 204 54M214 54Q224 55 234 55.6") +
      `<path d="M192 41.4Q210 41 230 46" fill="none" stroke="${k.O}" stroke-width="1.3" stroke-linecap="round"/>` +
      socket(k, 196, 47.4, 3.8, 4.2) + hole(k, 236, 51.4, 4, 1.5, 8) + hole(k, 186, 48, 2.2, 3.2), 188, 59);
  A.add("edmonto", {
    box: [0, 0, 258, 130], toe: 124,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[4, 88], [38, 77], [74, 66], [104, 60]], 13, 3, 10, 1.4),
      // tall spines over the hips, tied together by the ossified tendons
      spine: (k) => chain(k, [[104, 60], [133, 53], [162, 62]], 7, 11, 10, 1.6),
      ribs: (k) => ribs(k, [[104, 60], [133, 53], [162, 62]], [113, 121, 129, 137, 145, 153, 159], [23, 29, 33, 33, 30, 25, 19], 3.1),
      pelvis: (k) => shape(k, "M122 72L139 80C141.6 83 139 85.6 136 84.6L119 77Z") + tube(k, "M112 72Q107 82 104 91", 3.4) + shape(k, "M99.6 91.4C101.6 88.4 106.4 88.4 107.4 91.4C106.4 94 100.6 94 99.6 91.4Z") +
        shape(k, "M90 62C94 53 112 50 132 55C134 63 124 72 112 75C102 75 91 70 90 62Z") + shadeLine(k, "M95 67Q112 72 128 61", 2),
      legFar: (k) => leg3(k, [118, 67], [128, 95], [120, 116], 122, 15, 10.6, true),
      legNear: (k) => leg3(k, [110, 67], [120, 96], [110, 117], 124, 15, 10.6),
      foreFar: (k) => bone(k, 165, 70, 169, 94, 5.6, k.far) + bone(k, 169, 94, 165, 115, 4.6, k.far) + tube(k, "M165 115l8 6", 2.8, k.far),
      foreNear: (k) => bone(k, 158, 70, 162, 95, 5.8) + bone(k, 162, 95, 158, 116, 4.8) + tube(k, "M158 116l8 7", 3) + tube(k, "M158 116l4 7.6", 2.4),
      neck: (k) => chain(k, [[162, 62], [172, 57], [180, 55], [188, 54]], 4, 9.2, 8, 0.6),
      skull: EDMONTO_SKULL,
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["spine", "ribs"] }, tail: { parts: ["tail"] },
      legs: { parts: ["legFar", "foreFar", "pelvis", "legNear", "foreNear"] } },
  });

  // ===================== Styracosaurus: one tall nose horn and a crown of frill spikes =====================
  const STYRACO_SKULL = skullOf(
    (k) => teeth(k, 202, 66.6, 216, 66.2, 2, -1) + shape(k, "M195 66L229 65C232 67 231 70 227 71L203 74C197 74 193 70 195 66Z") + shadeLine(k, "M201 71.4Q213 72 225 69.4", 2),
    (k) => shape(k, "M178 50C182 40 196 38 208 42C220 46 230 54 234 61C235 64 232 66 228 66L200 66.4C186 66 176 61 178 50Z") +
      // the beak's hook, the tall nose horn, the little brow bump
      shape(k, "M228 58C233 59 236 62 235 66L229 67Z", k.bone2) +
      spike(k, 220, 49, -82, 34, 9, k.bone, -3.4) + spike(k, 200, 42.4, -70, 6, 5, k.bone, 0, false) +
      shadeLine(k, "M184 61Q198 64 214 63.4L230 62.6") + suture(k, "M186 46Q192 42 200 43M212 46Q216 54 214 60") +
      socket(k, 199.6, 51, 4.4, 5.4) + hole(k, 226, 57, 2, 1.6) + hole(k, 211, 55, 3, 2.2, -10), 197, 67);
  // the frill spikes: six long ones round the back of the frill, the middle ones longest
  const STY_SPIKES = [[198, 21, 7], [214, 25, 7], [230, 27, 7], [246, 27, 6.8], [262, 24, 6.4], [278, 19, 6]];
  A.add("styraco", {
    box: [0, -14, 240, 144], toe: 124,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "frill", "skull"],
    parts: {
      tail: (k) => chain(k, [[8, 80], [38, 73], [68, 65], [94, 58]], 10, 3, 9, 0.6),
      spine: (k) => chain(k, [[94, 58], [126, 52], [160, 56]], 7, 10, 10, 0.8),
      ribs: (k) => ribs(k, [[94, 58], [126, 52], [160, 56]], [104, 113, 122, 131, 140, 149], [26, 32, 35, 35, 31, 25], 3.2),
      pelvis: (k) => shape(k, "M86 61C90 51 110 50 116 57C115 69 108 75 100 75C92 74 85 69 86 61Z") + shadeLine(k, "M90 68Q100 73 111 66", 2),
      legFar: (k) => leg(k, [106, 67], [112, 94], [106, 115], [119, 121], 9, true),
      legNear: (k) => leg(k, [98, 67], [104, 95], [97, 117], [110, 123], 9),
      foreFar: (k) => leg(k, [158, 67], [163, 92], [157, 114], [168, 120], 7.6, true),
      foreNear: (k) => leg(k, [150, 67], [154, 93], [148, 116], [160, 122], 7.6),
      neck: (k) => chain(k, [[160, 56], [171, 57]], 2, 9, 9, 0.5),
      frill: (k) => {
        const cx = 180, cy = 42, rx = 21, ry = 22;
        const sp = STY_SPIKES.map(([a, L, w]) => { const t = (a * Math.PI) / 180; return spike(k, f(cx + Math.cos(t) * rx * 0.88), f(cy + Math.sin(t) * ry * 0.88), a + 6, L + 3, w, k.bone2, -1.4); }).join("");
        return sp + frill(k, cx, cy, rx, ry, 88, 330, 8, cx + 6, cy + 8) + hole(k, 172, 36, 4.6, 3.4, -30);
      },
      skull: STYRACO_SKULL,
    },
    pieces: { skull: { parts: ["neck", "frill", "skull"] }, body: { parts: ["foreFar", "spine", "ribs", "foreNear"] },
      tail: { parts: ["legFar", "tail", "pelvis", "legNear"] } },
  });

  // ===================== Protoceratops: a sheep-sized frill and parrot beak, no horns =====================
  const PROTO_SKULL = skullOf(
    (k) => teeth(k, 192, 70.4, 206, 70, 1.8, -1) + shape(k, "M182 70L214 69C216 73 212 78 205 79.6L192 80.6C185 80.6 181 76 182 70Z") + shadeLine(k, "M187 75.4Q198 77 210 73.4", 1.8) +
      shape(k, "M200 70.4L208 69.8L205 74Z", k.bone2),
    (k) => teeth(k, 193, 69.6, 207, 69.2, 1.8, 1) +
      shape(k, "M170 56C172 45 186 42 198 46C210 50 218 57 220 64L218 70L190 71C178 71 168 66 170 56Z") +
      // the hooked parrot beak and the cheek's little downward flare
      shape(k, "M211 54C219 55 226 62 225 72C222 72.6 218 71 216 68Z", k.bone2) +
      shape(k, "M181 65L179 73C182 73.6 185 70 186 66Z") +
      shadeLine(k, "M175 64.6Q190 68 210 66.6") + suture(k, "M178 50Q184 46 192 46.6M200 48Q206 54 205 62") +
      `<path d="M196 46.4Q206 48.6 213 54" fill="none" stroke="${k.O}" stroke-width="1.3" stroke-linecap="round"/>` +
      socket(k, 189.6, 55, 4.6, 5.4) + hole(k, 208, 57, 2.6, 2, -20) + hole(k, 178, 57, 2.6, 3.4), 184, 70);
  A.add("proto", {
    box: [0, 0, 240, 130], toe: 124,
    order: ["legFar", "foreFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "frill", "skull"],
    parts: {
      // the tail's tall spines make a low bony fin along its top
      tail: (k) => chain(k, [[10, 92], [36, 84], [64, 75], [92, 66]], 11, 3, 8.6, 0) +
        [5, 7.6, 10.4, 12.6, 14, 14.4, 13.6, 11.8, 9.6, 7.4].map((h, i) => { const p = K.along([[16, 90], [40, 83], [66, 74], [88, 67]], (i + 0.5) / 10); return spike(k, f(p.x), f(p.y), -104 - i * 0.6, h + 2, 3.8 - i * 0.05, k.bone, 0, false, 0.3); }).join(""),
      spine: (k) => chain(k, [[92, 66], [122, 60], [150, 66]], 7, 9.4, 9, 0.8),
      ribs: (k) => ribs(k, [[92, 66], [122, 60], [150, 66]], [101, 110, 119, 128, 137, 145], [22, 28, 31, 31, 27, 21], 3),
      pelvis: (k) => shape(k, "M82 68C86 59 104 58 110 65C109 76 102 81 95 81C87 80 81 75 82 68Z") + shadeLine(k, "M86 74Q96 79 106 72", 2),
      legFar: (k) => leg(k, [102, 74], [110, 98], [104, 116], [117, 121], 8.6, true),
      legNear: (k) => leg(k, [94, 74], [100, 99], [94, 118], [107, 123], 8.6),
      foreFar: (k) => leg(k, [150, 74], [154, 96], [150, 116], [160, 121], 6.8, true),
      foreNear: (k) => leg(k, [143, 74], [146, 97], [141, 118], [152, 123], 6.8),
      neck: (k) => chain(k, [[150, 66], [162, 65], [172, 64]], 2, 8.6, 8.6, 0.5),
      // the frill sweeps up and back, with its big window
      frill: (k) => {
        // a thick bony rim all round, the thin fan inside it, and the big window
        let rim = "", fan = "";
        for (let i = 0; i <= 40; i++) { const t = ((92 + 230 * i / 40) * Math.PI) / 180; rim += (i ? "L" : "M") + f(172 + Math.cos(t) * 17) + " " + f(36 + Math.sin(t) * 25);
          fan += (i ? "L" : "M") + f(173 + Math.cos(t) * 12.6) + " " + f(37.4 + Math.sin(t) * 19.6); }
        return `<g transform="rotate(-48 180 56)">${shape(k, rim + "L180 52Z")}${shape(k, fan + "L179 50Z", k.bone2, 1.1)}` +
          `${shadeLine(k, "M157 44Q154 30 160 18", 1.6)}${hole(k, 171, 32, 4.4, 8.2, 4)}</g>`;
      },
      skull: PROTO_SKULL,
    },
    pieces: { skull: { parts: ["neck", "frill", "skull"] }, body: { parts: ["foreFar", "spine", "ribs", "foreNear"] },
      tail: { parts: ["legFar", "tail", "pelvis", "legNear"] } },
  });

  // ===================== Borealopelta: armour all over, big shoulder spikes, no tail club =====================
  const BOREALO_SKULL = skullOf(
    (k) => teeth(k, 192, 99.4, 212, 98.4, 1.6, -1) + shape(k, "M186 99L218 97.6C220 100 217 103 213 103.6L192 105.4C187 105.4 184 102 186 99Z") + shadeLine(k, "M190 102.6Q200 103.6 209 101.4", 1.6),
    (k) => teeth(k, 193, 98.6, 213, 97.8, 1.6, 1) +
      shape(k, "M180 91C181 85 189 82 198 82.6C208 83.4 216 87 222 92C224 94.6 222 97 219 97.4L190 99.4C183 99.4 179 96 180 91Z") +
      [[187, 85], [195, 83.6], [203, 84.6], [211, 87.6]].map(([x, y]) => `<path d="M${x} ${y - 2.2}L${x + 2.6} ${y}L${x} ${y + 2.2}L${x - 2.6} ${y}Z" fill="${k.plate}" stroke="${k.O}" stroke-width="1.1" stroke-linejoin="round"/>`).join("") +
      shadeLine(k, "M184 95.6Q200 97.4 219 95") + suture(k, "M200 85Q203 90 201 95") + socket(k, 193.6, 91, 3.2, 3.6) + hole(k, 218, 92.6, 1.6, 1.3), 187, 99);
  // a short, strong leg: thigh (or upper arm), shin, and a broad round foot pad
  const BOR_LEG = (k, hip, knee, ankle, gy, w, c) => bone(k, hip[0], hip[1], knee[0], knee[1], w, c) + bone(k, knee[0], knee[1], ankle[0], ankle[1], w * 0.86, c) +
    shape(k, `M${f(ankle[0] - w * 0.6)} ${gy}C${f(ankle[0] - w * 0.6)} ${f(gy - 5)} ${f(ankle[0] + w * 0.8)} ${f(gy - 5.6)} ${f(ankle[0] + w * 1.1)} ${gy}Z`, c) +
    tube(k, `M${f(ankle[0] + w * 0.4)} ${f(gy - 1.4)}l${f(w * 0.5)} 0.6`, w * 0.26, c);
  A.add("borealo", {
    box: [0, 0, 240, 130], toe: 124,
    order: ["legFar", "foreFar", "tail", "tailArmour", "spine", "ribs", "pelvis", "legNear", "foreNear", "neck", "skull", "armour", "neckArmour", "shoulder"],
    parts: {
      tail: (k) => chain(k, [[6, 104], [34, 100], [62, 95], [90, 88]], 11, 3, 8.4, 0.3),
      // small keeled scutes and side spikes down the tail
      tailArmour: (k) => [[16, 102.6, 2.6], [28, 101, 3], [40, 99, 3.4], [52, 96.8, 3.8], [64, 94.4, 4.2], [76, 91.6, 4.6]].map(([x, y, s]) =>
        spike(k, x, y + 2, 166, s * 1.9, s * 1.1, k.plate, 0, false) + scute(k, x, y - 3.4, s, s * 0.7, -10)).join(""),
      spine: (k) => chain(k, [[90, 88], [126, 81], [164, 88]], 7, 9, 9, 0.3),
      ribs: (k) => ribs(k, [[90, 88], [126, 81], [164, 88]], [100, 110, 120, 130, 140, 150, 158], [12, 16, 18, 18, 16, 14, 10], 3),
      pelvis: (k) => shape(k, "M82 86C86 79 102 78 108 84C107 92 100 96 94 96C86 95 81 92 82 86Z"),
      legFar: (k) => BOR_LEG(k, [111, 88], [114, 106], [110, 119], 123, 10.4, k.far),
      legNear: (k) => BOR_LEG(k, [99, 89], [102, 107], [98, 120], 124, 10.4, k.bone),
      foreFar: (k) => BOR_LEG(k, [161, 88], [158, 105], [161, 119], 123, 9.4, k.far),
      foreNear: (k) => BOR_LEG(k, [149, 89], [146, 106], [149, 120], 124, 9.4, k.bone),
      neck: (k) => chain(k, [[164, 87], [176, 86], [186, 87]], 3, 8.4, 7.8, 0.3),
      skull: (k) => `<g transform="translate(4 -6)">${BOREALO_SKULL(k)}</g>`,
      // the armour: a low shell of rows of keeled scutes over the back, from hips to shoulders
      armour: (k) => {
        const shell = shape(k, "M78 96C79 76 100 66 126 66C150 66 168 74 172 93C150 89 100 89 78 96Z", k.plate) + shadeLine(k, "M82 92.8Q126 85.6 168 90.6", 2.6);
        const top = [[92, 80.4, 4.6, 3.2, -32], [104, 74.4, 5.2, 3.6, -20], [117, 70.4, 5.6, 3.8, -8], [130, 69.6, 5.6, 3.8, 4], [143, 71.2, 5.4, 3.7, 14], [155, 75.6, 5, 3.4, 26], [164, 81.6, 4.2, 3, 36]];
        const mid = [[88, 88.6, 3.4, 2.5, -24], [99, 83.6, 4, 2.8, -16], [111, 80.2, 4.4, 3, -8], [124, 78.6, 4.6, 3.1, 0], [137, 78.8, 4.6, 3.1, 6], [149, 81.4, 4.4, 3, 14], [160, 86.4, 3.8, 2.7, 24]];
        const low = [[100, 89, 3, 2.1, -8], [111, 87, 3.2, 2.2, -4], [122, 86.2, 3.2, 2.2, 0], [133, 86.2, 3.2, 2.2, 2], [144, 87.2, 3.2, 2.2, 6], [155, 89.6, 3, 2.1, 12]];
        return shell + [...low, ...mid, ...top].map((o) => scute(k, ...o)).join("");
      },
      // half-rings of bony bands over the neck
      neckArmour: (k) => [[172, 84, 8.4], [181, 84, 7.6]].map(([x, y, w]) => shape(k, `M${x - w * 0.62} ${y + 4}Q${x - w * 0.7} ${y - 5} ${x} ${y - 6}Q${x + w * 0.7} ${y - 5} ${x + w * 0.62} ${y + 4}Q${x} ${y}  ${x - w * 0.62} ${y + 4}Z`, k.plate) +
        scute(k, x, y - 3.4, 2.6, 1.8, 0)).join(""),
      // the great shoulder spikes, sweeping up, out and forward: Borealopelta's trademark
      shoulder: (k) => spike(k, 162, 80, -42, 26, 8, k.plate, -3) + spike(k, 166, 86, -16, 22, 7, k.plate, -2.4) + spike(k, 150, 76, -66, 15, 6.4, k.plate, -1.6),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, armour: { parts: ["armour", "neckArmour", "shoulder"] },
      body: { parts: ["legFar", "foreFar", "spine", "ribs", "pelvis", "legNear", "foreNear"] }, tail: { parts: ["tail", "tailArmour"] } },
  });

  // ===================== Kentrosaurus: narrow plates up front turning into long spikes down the tail =====================
  const KENTRO_SKULL = skullOf(
    (k) => teeth(k, 180, 79.2, 189, 78.8, 1.4, -1) + shape(k, "M175 79L193 78C194 80 192 82.4 188 83L180 83.4C176 83.4 174 81.4 175 79Z") + shadeLine(k, "M179 81.8Q186 82.6 191 80.8", 1.3),
    (k) => teeth(k, 180, 78.6, 190, 78.2, 1.4, 1) + shape(k, "M168 74C169 69 175 67 182 68C189 69 194 72 198 76C194 78 188 79 180 79C173 79 168 78 168 74Z") +
      shape(k, "M192.6 72.8C195.6 74 198 76 198 76C196 77.6 193.6 78.2 191.4 78.2Z", k.bone2) + shadeLine(k, "M171 76.6Q181 78.4 191 77.2", 1.5) +
      suture(k, "M175 69.6Q179 68.2 183 68.8") + socket(k, 176.4, 72.6, 2.3, 2.7) + hole(k, 192, 74, 1, 0.8), 176, 79);
  // tail spikes in pairs (near, far) standing up and back from the tail's top; [x, y, length]
  const KEN_SPIKES = [[112, 46, 18], [96, 54, 23], [80, 64, 26], [63, 73, 26], [46, 80, 23], [30, 85, 19], [16, 88, 15]];
  A.add("kentro", {
    box: [0, 0, 240, 130], toe: 124,
    order: ["legFar", "foreFar", "spikesFar", "tail", "spine", "ribs", "pelvis", "legNear", "foreNear", "plates", "spikes", "shoulder", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[6, 92], [36, 86], [66, 74], [98, 54]], 11, 3, 9, 0.4),
      spine: (k) => chain(k, [[98, 54], [124, 48], [150, 60]], 7, 10, 9, 0.5),
      ribs: (k) => ribs(k, [[98, 54], [124, 48], [150, 60]], [107, 116, 125, 134, 143], [25, 31, 32, 29, 23], 3),
      pelvis: (k) => shape(k, "M86 56C90 44 108 42 114 50C113 62 106 68 98 68C90 67 85 63 86 56Z") + shadeLine(k, "M90 63Q100 67 110 60", 2),
      legFar: (k) => leg(k, [106, 60], [112, 92], [106, 116], [118, 122], 9.4, true),
      legNear: (k) => leg(k, [98, 60], [102, 92], [96, 117], [108, 123], 9.4),
      foreFar: (k) => leg(k, [148, 68], [150, 94], [146, 116], [156, 121], 6.6, true),
      foreNear: (k) => leg(k, [141, 68], [143, 95], [138, 117], [148, 122], 6.6),
      neck: (k) => chain(k, [[150, 60], [160, 62], [170, 65]], 3, 7.6, 6.6, 0.4),
      skull: (k) => `<g transform="translate(0 -9)">${KENTRO_SKULL(k)}</g>`,
      // narrow plates over the neck and shoulders (smaller and slimmer than Stegosaurus's)
      plates: (k) => [[159, 59, 8], [151, 55, 11], [143, 50.6, 13], [134, 47.4, 14], [125, 46.6, 13.4]].map(([x, y, h]) => plate(k, x, y, h, 0.3, -1)).join(""),
      // from the hips back, the plates become long spikes, in pairs
      // each pair splays in a V from one vertebra (the far one is left out of the ghost, to keep it calm)
      spikesFar: (k) => k.ghost ? "" : KEN_SPIKES.map(([x, y, L]) => spike(k, x + 1, y + 1, -132, L * 0.9, 5, "#ddbf86", -1.2, false)).join(""),
      spikes: (k) => KEN_SPIKES.map(([x, y, L]) => spike(k, x, y, -100, L, 5.6, k.plate, -1.4)).join(""),
      // the long shoulder spike, pointing back along the flank
      shoulder: (k) => spike(k, 149, 67, 160, 28, 8.4, k.plate, 3),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, plates: { parts: ["plates", "spikesFar", "spikes", "shoulder"] },
      body: { parts: ["legFar", "foreFar", "spine", "ribs", "pelvis", "legNear", "foreNear"] }, tail: { parts: ["tail"] } },
  });

  // ===================== Therizinosaurus: tall, pot-bellied, long neck, enormous finger claws =====================
  const THERI_SKULL = skullOf(
    (k) => teeth(k, 176, -6.6, 186, -7.2, 1.3, -1) + shape(k, "M170 -6.4L192 -8C194 -6 192 -3.4 188 -2.6L176 -1.6C171 -1.6 168 -3.6 170 -6.4Z") + shadeLine(k, "M174 -3.8Q182 -3 189 -5", 1.3),
    (k) => teeth(k, 176, -7.4, 186, -8, 1.3, 1) +
      shape(k, "M164 -11C164 -17 171 -20.4 178 -19.6C185 -19 191 -15.4 195 -11.4C196 -9.4 195 -8 192 -8L172 -6.6C167 -6.6 164 -8 164 -11Z") +
      shape(k, "M189 -15C192 -13.4 195 -11.4 195 -11.4C195 -9 193.6 -8 191 -8Z", k.bone2) + shadeLine(k, "M167 -9Q178 -7.6 191 -9.4", 1.5) +
      suture(k, "M170 -17Q175 -19 180 -18.4") + socket(k, 173.4, -13.2, 2.8, 3.2) + hole(k, 185, -12.4, 2.2, 1.4, -10) + hole(k, 192.4, -11, 1, 0.8), 172, -6.6);
  // one big arm: upper arm and forearm reaching forward, the hand, and three long, curved, rounded claws
  const theriArm = (k, s, c) => {
    const [sx, sy] = s;
    return bone(k, sx, sy, sx + 10, sy + 26, 6.4, c) + bone(k, sx + 10, sy + 26, sx + 28, sy + 38, 5.4, c) +
      digits(k, sx + 28, sy + 38, [[7, 3], [7, 6], [5, 7]], 2.6, c) +
      claw(k, sx + 34, sy + 40, 9, 31, 7.8, 9, c) + claw(k, sx + 35, sy + 43.6, 3.6, 31, 7.4, 9, c) + claw(k, sx + 32, sy + 44.6, -1.4, 27, 7, 8, c);
  };
  A.add("therizino", {
    box: [0, -26, 240, 156], toe: 124,
    order: ["legFar", "armFar", "tail", "spine", "ribs", "belly", "pelvis", "legNear", "neck", "skull", "scapula", "arm"],
    parts: {
      tail: (k) => chain(k, [[18, 90], [46, 80], [74, 69], [100, 60]], 11, 3, 9.4, 0.7),
      spine: (k) => chain(k, [[100, 60], [120, 46], [140, 32]], 7, 10, 9, 0.9),
      // the deep pot belly: long ribs and the belly ribs (gastralia) under them
      ribs: (k) => ribs(k, [[100, 60], [120, 46], [140, 32]], [104, 110, 116, 122, 128, 134, 139], [30, 40, 48, 52, 52, 46, 36], 3.4),
      belly: (k) => [[104, 96, 124, 100], [106, 93, 130, 95.4], [112, 89, 136, 89], [118, 84, 140, 81]].map(([x1, y1, x2, y2]) => tube(k, `M${x1} ${y1}Q${(x1 + x2) / 2} ${y1 + 5} ${x2} ${y2}`, 1.8)).join(""),
      // a tall ilium and the pubis pointing down and back, like a bird's
      pelvis: (k) => bone(k, 101, 66, 100, 96, 6.4) + shape(k, "M91 97C93 92 106 92 110 97C107 100.6 94 100.6 91 97Z") + bone(k, 94, 66, 79, 81, 4.6) +
        shape(k, "M79 56C83 42 106 39 116 49C117 62 109 70 98 70C86 70 78 65 79 56Z") + shadeLine(k, "M86 62Q98 67 110 58", 2),
      legFar: (k) => leg3(k, [106, 66], [121, 91], [117, 114], 123, 15, 10.6, true) + tube(k, "M117 114L120 123.6", 4.2, k.far),
      legNear: (k) => leg3(k, [98, 66], [113, 92], [108, 115], 124, 15, 10.6) + tube(k, "M108 115L112 124.6", 4.4),
      neck: (k) => chain(k, [[140, 32], [150, 18], [158, 6], [166, -4], [172, -8]], 7, 9, 6.4, 0.6),
      skull: THERI_SKULL,
      scapula: (k) => shape(k, "M126 32C129 28 136 30 140 34L150 50C150 53 147 54 145 52L128 38C125 36 124 34 126 32Z") + shadeLine(k, "M130 34L145 49", 1.4),
      armFar: (k) => theriArm(k, [151, 46], k.far),
      arm: (k) => theriArm(k, [145, 46], k.bone),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, arms: { parts: ["armFar", "scapula", "arm"] },
      body: { parts: ["tail", "spine", "ribs", "belly"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  });
})();
