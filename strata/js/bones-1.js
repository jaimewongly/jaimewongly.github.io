/* Strata skeletons, group 1 (see bones.js for the kit and the def format): the meat-eaters and the feathered ones.
 * Albertosaurus, Velociraptor, Allosaurus, Carnotaurus, Coelophysis, Compsognathus, Microraptor, Archaeopteryx. */
(() => {
  "use strict";
  const A = window.STRATA_ART, K = A.kit, f = K.f, LW = K.LW;
  const { tube, bone, chain, ribs, shape, hole, socket, suture, shadeLine, teeth, skullOf, digits } = K;

  // ---------- shared theropod bones ----------
  // a fenestra (a hole in the skull) as any closed path, in the hole tone
  const FAR = "#d6bf94";
  // shift a part (for posing a whole creature up, or a head down) without redrawing it
  const at = (dx, dy, fn) => (k) => `<g transform="translate(${dx} ${dy})">${fn(k)}</g>`;
  // the same, scaled by s round (cx, cy) and turned by r degrees: to size or tilt a head
  const sc = (cx, cy, s, r, fn) => (k) => `<g transform="translate(${cx} ${cy}) rotate(${r}) scale(${s}) translate(${-cx} ${-cy})">${fn(k)}</g>`;
  const fen = (k, d) => `<path d="${d}" fill="${k.hole}"/>`;
  // a theropod hip: the long ilium blade, the pubis reaching down and forward to its round "boot", the ischium back.
  // (cx, cy) is the hip socket, s the size
  function hip(k, cx, cy, s = 1) {
    const S = (n) => f(n * s);
    const P = (dx, dy) => `${f(cx + dx * s)} ${f(cy + dy * s)}`;
    return shape(k, `M${P(-10, 1)}L${P(-16, 16.6)}Q${P(-15.4, 20.6)} ${P(-11.6, 18.8)}L${P(0, 4)}Z`) + shadeLine(k, `M${P(-8, 5)}L${P(-12.6, 15.4)}`, S(1.2)) +
      bone(k, cx + 3 * s, cy + 3 * s, cx + 7 * s, cy + 21 * s, 4.6 * s, null, true) +
      shape(k, `M${P(1, 22)}C${P(3, 18.6)} ${P(12, 18.8)} ${P(14, 22.4)}C${P(12, 25.4)} ${P(2, 25.4)} ${P(1, 22)}Z`) +
      shape(k, `M${P(-20, -3)}C${P(-17, -11)} ${P(0, -14)} ${P(19, -9)}C${P(20, -2)} ${P(10, 4)} ${P(-2, 4.4)}C${P(-12, 4.6)} ${P(-20, 2)} ${P(-20, -3)}Z`) +
      shadeLine(k, `M${P(-16, 0)}Q${P(0, 3)} ${P(15, -4)}`, S(2)) + suture(k, `M${P(-10, -8)}Q${P(-2, -4)} ${P(6, -9)}`);
  }
  // a theropod leg: thigh, shin, the long upright foot bone, and the toes forward on the ground
  function tleg(k, hp, kn, an, ft, toe, w, far) {
    const c = far ? k.far : k.bone;
    return bone(k, hp[0], hp[1], kn[0], kn[1], w, c) + bone(k, kn[0], kn[1], an[0], an[1], w * 0.78, c) +
      bone(k, an[0], an[1], ft[0], ft[1], w * 0.56, c, true) +
      tube(k, `M${f(ft[0])} ${f(ft[1])}Q${f((ft[0] + toe[0]) / 2)} ${f(toe[1] - 1)} ${f(toe[0])} ${f(toe[1])}`, w * 0.38, c) +
      tube(k, `M${f(ft[0])} ${f(ft[1])}L${f(toe[0] - 4)} ${f(toe[1] + 0.6)}`, w * 0.34, c) +
      tube(k, `M${f(ft[0])} ${f(ft[1])}l-4 1.6`, w * 0.3, c);
  }
  // gastralia: the thin belly ribs, a row of little slanted rods under the ribcage
  const gastralia = (k, x0, x1, y0, y1, n) => { let d = ""; for (let i = 0; i < n; i++) { const t = i / (n - 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; d += `M${f(x - 2.6)} ${f(y - 1.4)}L${f(x + 2.6)} ${f(y + 0.4)}`; } return tube(k, d, 1.3); };

  // ---------- feather prints ----------
  // a plume pressed into the stone: n feathers rooted along a bone line pts, angle a0 -> a1 and length L0 -> L1 from
  // first to last. One pale silhouette (no outline) with a scalloped edge at the feather tips, and each feather's quill
  // line, all flat and opaque, outlined like every bone. A ghost (missing) piece shows the outlined silhouette alone.
  function fan(k, pts, n, a0, a1, L0, L1, w, c) {
    const P = [], T = [];
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0, p = K.along(pts, t), a = ((a0 + (a1 - a0) * t) * Math.PI) / 180, L = L0 + (L1 - L0) * t;
      P.push([p.x, p.y]); T.push([p.x + Math.cos(a) * L, p.y + Math.sin(a) * L, Math.cos(a), Math.sin(a)]);
    }
    let d = `M${f(P[0][0])} ${f(P[0][1])}` + P.slice(1).map(([x, y]) => `L${f(x)} ${f(y)}`).join("") + `L${f(T[n - 1][0])} ${f(T[n - 1][1])}`;
    for (let i = n - 1; i > 0; i--) {
      const A1 = T[i], B = T[i - 1], g = Math.hypot(A1[0] - B[0], A1[1] - B[1]) * 0.5, ux = (A1[2] + B[2]) / 2, uy = (A1[3] + B[3]) / 2;
      d += `Q${f((A1[0] + B[0]) / 2 + ux * g)} ${f((A1[1] + B[1]) / 2 + uy * g)} ${f(B[0])} ${f(B[1])}`;
    }
    d += "Z";
    // a missing piece: only a faint shape, so a lost wing still shows where it goes (and the piece box is measured right)
    if (k.ghost) return `<path d="${d}" fill="${k.bone2}" stroke="${k.O}" stroke-width="${LW}" stroke-linejoin="round"/>`;
    const lines = P.map(([x, y], i) => `M${f(x)} ${f(y)}L${f(x + (T[i][0] - x) * 0.9)} ${f(y + (T[i][1] - y) * 0.9)}`).join("");
    return `<path d="${d}" fill="${c || "#e2cfa6"}" stroke="${k.O}" stroke-width="${LW}" stroke-linejoin="round"/><path d="${lines}" stroke="${c ? "#c9ab7c" : "#d2b689"}" stroke-width=".9" stroke-linecap="round" fill="none"/>`;
  }

  // ======================= Albertosaurus: a lighter, longer-legged tyrannosaur =======================
  A.add("alberto", {
    toe: 125, box: [0, 0, 244, 130],
    order: ["legFar", "armFar", "tail", "spine", "ribs", "belly", "arm", "pelvis", "legNear", "neck", "skull"],
    parts: {
      tail: at(0, -6, (k) => chain(k, [[4, 97], [40, 85], [76, 71], [106, 61]], 13, 3, 9.6)),
      spine: at(0, -6, (k) => chain(k, [[106, 61], [132, 56], [156, 55]], 6, 10.4, 9.6, 1.3)),
      ribs: at(0, -6, (k) => ribs(k, [[106, 61], [132, 56], [156, 55]], [115, 123, 131, 139, 147, 154], [20, 27, 30, 29, 24, 17])),
      belly: at(0, -6, (k) => gastralia(k, 122, 150, 89, 80, 6)),
      armFar: at(0, -6, (k) => bone(k, 160, 70, 165, 81, 3.6, k.far) + bone(k, 165, 81, 171, 83, 2.8, k.far, true) + digits(k, 171, 83, [[5, -1], [4.4, 2]], 1.8, k.far)),
      // the tiny two-fingered arms, held out in front of the chest
      arm: at(0, -6, (k) => bone(k, 155, 71, 160, 83, 4.2) + bone(k, 160, 83, 168, 86, 3.2, null, true) + digits(k, 168, 86, [[6, -1.4], [5.4, 2.4]], 2.1)),
      pelvis: at(0, -6, (k) => hip(k, 112, 67, 1)),
      legFar: (k) => tleg(k, [116, 62], [117, 92], [104, 110], [101, 123], [113, 125], 9.6, true),
      legNear: (k) => tleg(k, [110, 62], [127, 87], [127, 108], [133, 123], [146, 125], 9.6),
      neck: at(0, -6, (k) => chain(k, [[156, 55], [166, 46], [178, 38]], 3, 9.4, 8.4, 0.8)),
      skull: at(0, -12, skullOf((k) => teeth(k, 191, 52, 222, 50.2, 3, -1) + shape(k, "M185 52L222 50C229 50.6 231 53 229 56.8C218 63 200 64 190 61.8C185 60 183.4 55 185 52Z") +
          shadeLine(k, "M191 59.4Q207 61.6 224 56.4", 2.2) + hole(k, 210, 56, 4.4, 1.6),
        (k) => teeth(k, 190, 50.2, 232, 46.4, 3.1, 1) +
          shape(k, "M177.6 39C178.6 26 189.6 20.4 203 21.2C217 22 229 25.6 234 31C236 33.4 236.8 37 236.4 44.4C232 48 222 49.4 210 49.8L187 51.8C179.4 49.4 176.2 44.6 177.6 39Z") +
          shape(k, "M194.6 26.6C195.6 22 199.4 20.2 203 21.4C204.4 23.4 203.4 25.8 201.4 26.8Z", k.bone2) +
          shadeLine(k, "M184 45.4Q198 48.6 212 47.4L233 44") + suture(k, "M187 31Q192 27 199 27M205 27Q207 34 204 41M219 29Q217 34 220 38M209 27.4Q222 29 233 37") +
          socket(k, 194, 35.6, 4.8, 6.6) + fen(k, "M204 36.4C206 33 214 32 220 34.6C221 39 218 43 213 43.6C207.4 43.8 203.4 40.4 204 36.4Z") +
          hole(k, 231, 38.4, 2.2, 1.5, -10) + hole(k, 183.6, 42, 2, 3.2), 185, 52)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["armFar", "spine", "ribs", "belly", "arm"] },
      tail: { parts: ["tail"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  });

  // ======================= Allosaurus: long low skull, horn in front of each eye, three-fingered arms =======================
  A.add("allo", {
    toe: 125,
    order: ["legFar", "armFar", "tail", "spine", "ribs", "belly", "arm", "pelvis", "legNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[3, 92], [40, 82], [76, 70], [104, 62]], 13, 3, 9.4),
      spine: (k) => chain(k, [[104, 62], [130, 57], [153, 58]], 6, 10.2, 9.4, 1.5),
      ribs: (k) => ribs(k, [[104, 62], [130, 57], [153, 58]], [113, 121, 129, 137, 145, 151], [21, 28, 31, 30, 25, 18]),
      belly: (k) => gastralia(k, 120, 147, 90, 82, 6),
      armFar: (k) => bone(k, 156, 71, 161, 87, 4.2, k.far) + bone(k, 161, 87, 172, 94, 3.4, k.far) + digits(k, 172, 94, [[8, 1], [7, 4.6], [4.6, 6.6]], 2, k.far),
      // the long arms with three big blunt fingers
      arm: (k) => bone(k, 150, 72, 155, 90, 4.8) + bone(k, 155, 90, 167, 99, 3.8) + digits(k, 167, 99, [[10, 1], [9.4, 5.4], [6, 8.4]], 2.3),
      pelvis: (k) => hip(k, 110, 68, 1),
      legFar: (k) => tleg(k, [116, 69], [132, 93], [132, 111], [138, 123], [150, 125], 9.6, true),
      legNear: (k) => tleg(k, [108, 69], [110, 98], [97, 113], [95, 123], [107, 125], 9.6),
      // the neck curves up in an S, so the head is held high
      neck: (k) => chain(k, [[153, 58], [164, 55], [174, 52], [184, 51]], 4, 9.6, 8, 0.9),
      skull: at(2, 8, sc(186, 50, 1, 7, skullOf((k) => teeth(k, 192, 49.6, 226, 48, 2.8, -1) + shape(k, "M186 50L226 48C232 48.6 233.6 51 231.4 53.6C220 58.6 202 59 191 57.4C186 56.2 184.4 52.6 186 50Z") +
          shadeLine(k, "M192 56Q210 57.6 227 53.6", 2) + hole(k, 203, 53.6, 5, 1.6),
        (k) => teeth(k, 191, 48.4, 234, 44.6, 2.9, 1) +
          shape(k, "M181 39C183 31.6 191 28.4 201 28.8L213 30.4C225 32 234 35 238.6 40.6L238 44.4C233 47.2 223 47.6 213 47.8L188 49.4C181.6 47.4 179.4 43.6 181 39Z") +
          // the lacrimal horn, a rounded little triangle just in front of the eye, and the bumpy ridge along the snout
          shape(k, "M192 31.8C193 26.4 197.6 21.4 205.4 18.6C208.6 18.6 209 22 207.6 26.4C206.6 29 205.4 30.8 204.4 32Z") + shadeLine(k, "M197.6 29.4Q201 24 206 21.4", 1.4) +
          // the brow ridge running back from the horn over the eye
          shape(k, "M183.6 32.4C186 29.4 190 28.6 194 29.4L193.4 32.4C190 31.6 186.6 32.2 184.6 33.6Z", k.bone2) +
          // the low bumpy ridges along the top of the snout
          shape(k, "M205 31.4C206 28.8 210 28.6 212 30C214 28.8 218 29.4 219.6 31C222 30.2 226 31.2 228 33.4C230.6 33.4 233.6 35 234.6 37.4L205.6 33.6Z", k.bone2) +
          shadeLine(k, "M185 45Q200 47.6 214 46.4L235 43.4") + suture(k, "M188 32.6Q193 29.6 199 30.4M206 31Q208 37 205 43.6M224 34Q222 38 225 41.6") +
          socket(k, 191, 36.6, 4, 5.6) + fen(k, "M203.4 40.6L214.6 33.4C219 33 221.4 36.4 220.6 40C220 43.6 216 44.8 210 44.8C205 44.8 202 43.4 203.4 40.6Z") +
          hole(k, 233.4, 40.2, 2.2, 1.5, -8) + hole(k, 184.6, 42.6, 1.8, 3), 186, 50))),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["armFar", "spine", "ribs", "belly", "arm"] },
      tail: { parts: ["tail"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  });

  // ======================= Carnotaurus: short deep head with two thick horns, tiny stub arms =======================
  A.add("carno", {
    toe: 125,
    order: ["legFar", "armFar", "tail", "spine", "ribs", "belly", "arm", "pelvis", "legNear", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[2, 88], [38, 80], [74, 70], [106, 62]], 14, 2.8, 9.4, 1.1),
      spine: (k) => chain(k, [[106, 62], [132, 58], [156, 58]], 6, 10, 9.6, 1.2),
      ribs: (k) => ribs(k, [[106, 62], [132, 58], [156, 58]], [115, 123, 131, 139, 147, 154], [22, 29, 32, 31, 27, 20]),
      belly: (k) => gastralia(k, 122, 150, 91, 84, 6),
      // the famously tiny arms: a short upper arm and a nub of a hand
      armFar: (k) => bone(k, 160, 72, 162, 81, 3.8, k.far, true) + bone(k, 162, 81, 165, 84.6, 3, k.far, true) + `<circle cx="166.4" cy="85.4" r="1.9" fill="${k.far}" stroke="${k.O}" stroke-width="1.2"/>`,
      arm: (k) => bone(k, 155, 72, 157.6, 82, 4.4, null, true) + bone(k, 157.6, 82, 161.4, 86.4, 3.4, null, true) + `<circle cx="163" cy="87.4" r="2.2" fill="${k.bone}" stroke="${k.O}" stroke-width="1.2"/>`,
      pelvis: (k) => hip(k, 113, 68, 1.02),
      legFar: (k) => tleg(k, [119, 69], [131, 95], [125, 113], [129, 123], [141, 125], 9.4, true),
      legNear: (k) => tleg(k, [111, 69], [122, 96], [115, 114], [118, 124], [131, 125], 9.4),
      neck: (k) => chain(k, [[156, 58], [168, 50], [180, 45]], 3, 10.6, 9.6, 1.1),
      skull: skullOf((k) => teeth(k, 192, 55.6, 212, 53.6, 2.3, -1) + shape(k, "M186 56L214 53.4C219 54 219.6 57 217 59C208 63.4 196 64 190.6 62.4C186.4 61.4 184.6 58 186 56Z") +
          shadeLine(k, "M191.4 60.6Q203 61.6 214 58", 1.8) + hole(k, 200, 58.6, 3.2, 1.2),
        (k) => teeth(k, 191, 54.6, 216, 51.2, 2.5, 1) +
          shape(k, "M180 40C180 31 186 27 195 27L204 28C211 29.6 216 34 218.6 41C220 46 219 50 216 51.6L208 54L189 55.6C182.6 52.6 180 47 180 40Z") +
          // the horn: a short, thick, blunt wedge jutting out of the brow right over the eye (they pointed out sideways)
          shape(k, "M195 29.4C199.4 28 204 28.4 208 30.4L207.4 32.6C203.6 31.2 199.6 31.2 196 32.4Z", k.bone2) +
          shape(k, "M182.6 31.2C182 26.4 183 21.4 185.4 18.4C186.8 16.8 189.4 16.8 190.6 18.6C193 22 195.4 26.4 197 30.6Z") +
          shadeLine(k, "M186.6 28.6Q186.4 23.4 187.6 20", 1.4) +
          shadeLine(k, "M185 49.6Q197 53 209 51.4L217 48.6") + suture(k, "M198.4 28.4Q202.4 33 200.6 39M210 31.4Q209.4 36 212.4 39.4M182.4 41.6Q186 44.4 191 44.4") +
          socket(k, 189.4, 37, 3.8, 5) + fen(k, "M198.6 42.6C199.2 39.4 204 37.8 208 39.4C209.8 42.4 208 46.4 204 47C200.4 47.4 198.4 45.4 198.6 42.6Z") +
          hole(k, 214, 42.6, 2.1, 1.7) + hole(k, 184, 47, 1.5, 2.6), 186, 56),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["armFar", "spine", "ribs", "belly", "arm"] },
      tail: { parts: ["tail"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  });

  // ======================= Velociraptor: low upturned snout, stiff tail, folded feathered arms, raised toe claw =======================
  // the raptor foot: long upright foot bone, two toes forward, the big second toe held up off the ground (blunt-rounded)
  function raptorLeg(k, hp, kn, an, ft, w, far) {
    const c = far ? k.far : k.bone, [x, y] = ft;
    return bone(k, hp[0], hp[1], kn[0], kn[1], w, c) + bone(k, kn[0], kn[1], an[0], an[1], w * 0.76, c) +
      bone(k, an[0], an[1], x, y, w * 0.5, c, true) +
      tube(k, `M${x} ${y}Q${x + 7} ${y + 2.4} ${x + 13} ${y + 3}`, w * 0.34, c) + tube(k, `M${x} ${y}L${x + 9} ${y + 3.4}`, w * 0.3, c) +
      // the big second toe, held up off the ground in a hook, its claw blunt and rounded
      tube(k, `M${x + 1} ${y - 1}L${x + 6} ${y - 7}`, w * 0.4, c) +
      tube(k, `M${x + 6} ${y - 7}Q${x + 13} ${y - 13} ${x + 15.4} ${y - 5.4}`, w * 0.5, c) +
      `<circle cx="${x + 15.4}" cy="${y - 5.4}" r="${f(w * 0.3)}" fill="${c}" stroke="${k.O}" stroke-width="${LW}"/>`;
  }
  A.add("velo", {
    toe: 125, box: [-10, 0, 250, 130],
    order: ["prints", "legFar", "armFar", "tail", "spine", "ribs", "belly", "arm", "pelvis", "legNear", "neck", "skull"],
    parts: {
      // soft feather prints in the stone: the tail fan and the wing feathers (drawn under every bone)
      prints: (k) => fan(k, [[5, 72.6], [64, 66.8]], 11, 172, 112, 22, 6) + fan(k, [[5, 71.4], [64, 65.6]], 11, 188, 248, 22, 6),
      // the stiff tail, braced straight by long bony rods
      tail: (k) => chain(k, [[4, 72], [52, 67], [102, 61]], 15, 2.6, 8.6, 0.5) +
        `<path d="M10 70.6L96 60.4M12 73.6L94 63.4" stroke="${k.bone2}" stroke-width="1" stroke-linecap="round" fill="none"/>`,
      spine: (k) => chain(k, [[102, 61], [128, 58], [151, 59]], 6, 9.4, 8.6, 1.1),
      ribs: (k) => ribs(k, [[102, 61], [128, 58], [151, 59]], [111, 119, 127, 135, 143, 149], [19, 25, 28, 27, 23, 16], 2.8),
      belly: (k) => gastralia(k, 118, 145, 87, 80, 6),
      armFar: (k) => fan(k, [[148, 82], [162, 89], [171, 91]], 7, 150, 176, 14, 20, 0, FAR) + bone(k, 152, 68, 148, 82, 3.6, k.far) + bone(k, 148, 82, 162, 89, 3, k.far) + digits(k, 162, 89, [[9, 2], [8, 5]], 1.6, k.far),
      // the long arm, folded like a bird's wing, with its feather prints running back from the forearm and hand
      arm: (k) => fan(k, [[142, 86], [157, 94], [168, 96]], 9, 150, 176, 16, 30) +
        bone(k, 148, 69, 142, 86, 4) + bone(k, 142, 86, 157, 94, 3.4) + digits(k, 157, 94, [[11, 1.4], [10, 4.4], [7, 6]], 1.8),
      pelvis: (k) => hip(k, 108, 66, 0.95),
      legFar: (k) => raptorLeg(k, [115, 67], [127, 92], [120, 110], [124, 121], 8.6, true),
      legNear: (k) => raptorLeg(k, [107, 67], [118, 93], [110, 111], [114, 122], 8.6),
      neck: (k) => chain(k, [[151, 59], [160, 52], [167, 45], [177, 41]], 4, 8.4, 7, 0.7),
      skull: skullOf((k) => teeth(k, 189, 48.4, 224, 45.4, 2.2, -1) + shape(k, "M183 48.6L224 45.4C229 45.6 230 48 227.6 50C216 54.4 198 55.6 188 54.4C183.6 53.6 182 50.6 183 48.6Z") +
          shadeLine(k, "M189 52.6Q206 54 224 49.4", 1.8) + hole(k, 201, 51.2, 4.4, 1.2),
        // the long low head with its gently dished (upturned) snout
        (k) => teeth(k, 188, 47.2, 227, 43.6, 2.3, 1) +
          shape(k, "M177 41C178 34 185 31 193 31.6C201 32.2 207 35.4 214 36.2C221 36.8 228 36.4 231.6 39C232.4 42 229 44.4 223 45L187 48.4C180 47.6 176.4 44.8 177 41Z") +
          shadeLine(k, "M182 45.4Q196 47.2 212 45.8L229 43") + suture(k, "M184 34Q189 31.4 195 32M199 33Q201 39 198 44.6M209 36.4Q220 37.6 229 38.6") +
          socket(k, 189, 38.6, 4.4, 5) + fen(k, "M200 40.6C202 37.4 210 36.8 216 38.6C217.4 41.4 214.4 44 209 44.2C203.4 44.4 199.4 43 200 40.6Z") +
          hole(k, 226.4, 40.4, 2.2, 1.3, -6) + hole(k, 181, 42.6, 1.6, 2.6), 183, 48.6),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["armFar", "spine", "ribs", "belly", "arm"] },
      tail: { parts: ["prints", "tail"] }, legs: { parts: ["legFar", "pelvis", "legNear"] } },
  });

  // ======================= Coelophysis: slim and light, long S-neck, long narrow head with a kinked snout =======================
  A.add("coelo", {
    toe: 125,
    order: ["legFar", "armFar", "tail", "spine", "ribs", "belly", "arm", "pelvis", "legNear", "neck", "skull"],
    parts: {
      // the body held low and level, the long thin tail straight out behind
      tail: (k) => chain(k, [[2, 86], [40, 81], [76, 76], [102, 73]], 17, 1.8, 6, 0.9),
      spine: (k) => chain(k, [[102, 73], [124, 72], [144, 74]], 6, 6.4, 6, 1.1),
      ribs: (k) => ribs(k, [[102, 73], [124, 72], [144, 74]], [110, 117, 124, 131, 138], [12, 15, 16, 15, 12], 1.9),
      belly: (k) => gastralia(k, 114, 136, 89, 88, 5),
      armFar: (k) => bone(k, 145, 80, 148, 89, 2.4, k.far) + bone(k, 148, 89, 154, 93, 2, k.far) + digits(k, 154, 93, [[4.4, 2], [4, 4.2]], 1.2, k.far),
      arm: (k) => bone(k, 141, 80, 144, 90, 2.8) + bone(k, 144, 90, 151, 95, 2.2) + digits(k, 151, 95, [[6, 1.4], [5.4, 4], [3.6, 5.4]], 1.3),
      pelvis: (k) => hip(k, 104, 76, 0.74),
      legFar: (k) => tleg(k, [109, 77], [124, 96], [114, 113], [119, 123], [130, 125], 5.4, true),
      legNear: (k) => tleg(k, [102, 77], [116, 98], [104, 114], [108, 124], [119, 125], 5.4),
      // the long neck curving up from the shoulders
      neck: (k) => chain(k, [[144, 74], [154, 70], [161, 63], [168, 57], [176, 53.6], [183, 53]], 7, 5.8, 4.4, 0.6),
      skull: at(0, 22, sc(184, 40.6, 0.86, 0, skullOf((k) => teeth(k, 189, 40.6, 228, 37.6, 1.8, -1) + shape(k, "M184 40.6L229 37.4C233.6 37.8 234 40 231.4 41.4C219 44.6 200 45.8 189 44.8C185 44.4 183 42.4 184 40.6Z") +
          shadeLine(k, "M189.6 43.4Q207 44.4 226 40.6", 1.4) + hole(k, 199, 42.6, 3.6, 1),
        (k) => teeth(k, 188, 39.8, 215, 38, 1.7, 1) + teeth(k, 222, 37.2, 234, 36.4, 1.6, 1) +
          // the long narrow head; a small notch under the nostril where the snout kinks down
          shape(k, "M181 32C182 26.6 187.6 24 194 24.4L209 26.6C221 28.2 231 30 236.6 33.4C237 36 234.4 37.4 229 37.6L221.6 37.8L218.6 35.2L215 38.2L189 40.4C183.4 39.4 180.4 36 181 32Z") +
          shadeLine(k, "M185 37.4Q197 39 210 38", 2.4) + suture(k, "M187 26.8Q191 24.6 196 25.4M200 26Q202 31 199.4 36.4M212 28Q224 29.6 233 32.6") +
          socket(k, 189.6, 30.6, 3.4, 4) + fen(k, "M200.4 31.8C202 29 210 28.8 214.6 30.6C215 33.4 212 35.4 207 35.4C202.4 35.4 199.6 34 200.4 31.8Z") +
          hole(k, 231, 33.4, 1.8, 1.2, -6) + hole(k, 183.4, 35.4, 1.4, 2.2), 184, 40.6))),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["legFar", "armFar", "spine", "ribs", "belly", "arm", "pelvis", "legNear"] },
      tail: { parts: ["tail"] } },
  });

  // ======================= Compsognathus: chicken-sized and stocky, big round head, a little lizard in its tummy =======================
  A.add("compso", {
    toe: 125,
    order: ["legFar", "tail", "spine", "ribs", "lizard", "pelvis", "legNear", "arm", "neck", "skull"],
    parts: {
      tail: (k) => chain(k, [[8, 98], [46, 88], [84, 76], [113, 67]], 15, 2.4, 8.4, 0.8),
      spine: (k) => chain(k, [[113, 67], [133, 63], [151, 64]], 5, 9.2, 8.8, 1.1),
      ribs: (k) => ribs(k, [[113, 67], [133, 63], [151, 64]], [120, 127, 134, 141, 147], [20, 25, 27, 25, 19], 2.6),
      // its last lunch: a tiny lizard skeleton in the belly, in the darker bone tone so it reads as a second animal
      lizard: at(5, 1, (k) => { const c = k.bone2;
        return tube(k, "M121 79.4Q116 82.6 118.4 86.6Q122.6 90.6 130 88.6Q134 87.4 135.6 85", 1.5, c) +
          tube(k, "M125 77.6l-2.6 -3.4l-2.2 0.2M125.6 81l-2.2 3.4l-2.2 0.2M134.6 77l1.2 -3.6l2.2 -0.6M135.4 81l2.4 2.8l2.2 -0.2", 1.3, c) +
          chain(k, [[121, 79.4], [130, 78.6], [137.4, 79]], 8, 2.8, 3.4, 0, c) +
          shape(k, "M136.6 79C136.8 76.2 140.6 75 144 76C146 76.9 146 79.4 143.6 80.4C140.8 81.4 137.4 80.9 136.6 79Z", c, 1.2) +
          `<circle cx="140.4" cy="77.8" r="1" fill="${k.hole}"/>`; }),
      // one short arm with two fingers, held clear in front of the chest
      arm: (k) => bone(k, 153, 72, 157, 82, 3.4) + bone(k, 157, 82, 164, 85, 2.8, null, true) + digits(k, 164, 85, [[5.4, -0.6], [4.6, 2.8]], 1.7),
      pelvis: (k) => hip(k, 117, 70, 0.88),
      legFar: (k) => tleg(k, [123, 71], [134, 95], [128, 113], [132, 123], [143, 125], 8, true),
      legNear: (k) => tleg(k, [115, 71], [125, 96], [118, 114], [121, 124], [132, 125], 8),
      // a short neck
      neck: (k) => chain(k, [[151, 64], [158, 57], [164, 51], [171, 48]], 3, 8.6, 7.6, 0.6),
      // the big round-eyed head
      skull: sc(171, 55.2, 0.86, 0, skullOf((k) => teeth(k, 177, 55.2, 207, 53, 1.6, -1) + shape(k, "M171 55.2L209 52.4C213 52.8 213.4 55.4 210.4 56.8C202 60 186 61 177 60C172.4 59.4 170.4 57 171 55.2Z") +
          shadeLine(k, "M176.6 57.8Q192 58.8 208 55.6", 1.4) + hole(k, 186, 57.4, 3.2, 1),
        (k) => teeth(k, 176, 54.6, 209, 52, 1.7, 1) +
          shape(k, "M166 46C165 36 173 30 184 30C196 30 206 36 211 44C213.6 48 212.6 51.4 209 52.4L176 55.2C170 54.2 166.4 51 166 46Z") +
          shadeLine(k, "M169.6 50.6Q183 53.4 197 52.6L210 51") + suture(k, "M172 34.4Q178 30.6 185 31.2M189.6 31.6Q192 37 189 43M199 34.6Q205 38 209 42.4") +
          socket(k, 178.6, 41.4, 5.4, 6) + fen(k, "M190.6 44.6C191.6 42 197 41.2 200.6 43C201.2 45.6 199 47.6 195.6 47.8C192.6 47.8 190.2 46.6 190.6 44.6Z") +
          hole(k, 207, 46, 1.6, 1.1, -10) + hole(k, 169.4, 47.6, 1.3, 2.2), 171, 55.2)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, body: { parts: ["legFar", "spine", "ribs", "lizard", "arm", "pelvis", "legNear"] },
      tail: { parts: ["tail"] } },
  });

  // ---------- separate flight feathers ----------
  // one feather: a long oval with a blunt round tip and its quill line, outlined like a bone, rooted at (x, y)
  function plume(k, x, y, a, L, w, c) {
    const t = (a * Math.PI) / 180, ux = Math.cos(t), uy = Math.sin(t), nx = -uy, ny = ux, P = (u, v) => `${f(x + ux * u + nx * v)} ${f(y + uy * u + ny * v)}`;
    return `<path d="M${P(0, w * 0.3)}C${P(L * 0.25, w)} ${P(L * 0.97, w * 0.95)} ${P(L, 0)}C${P(L * 0.97, -w * 0.95)} ${P(L * 0.25, -w)} ${P(0, -w * 0.3)}Z" fill="${k.ghost ? k.bone : c || "#efdcb5"}" stroke="${k.O}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="M${P(0, 0)}L${P(L * 0.86, 0)}" stroke="${k.ghost ? k.bone2 : "#d2b689"}" stroke-width=".9" stroke-linecap="round" fill="none"/>`;
  }
  // a row of n separate feathers rooted along a bone line, angle a0 -> a1 and length L0 -> L1; drawn last-first so the
  // first sits on top
  function plumes(k, pts, n, a0, a1, L0, L1, w, c) {
    let out = "";
    for (let i = n - 1; i >= 0; i--) { const t = n > 1 ? i / (n - 1) : 0, p = K.along(pts, (i + 0.5) / n); out += plume(k, p.x, p.y, a0 + (a1 - a0) * t, L0 + (L1 - L0) * t, w, c); }
    return out;
  }
  const PFAR = "#e2cfa6";
  // an arm-wing: secondaries along the forearm, primaries along the hand (longest at the tip), then the arm bones over
  // their roots and the fingers ending in round nubs
  function featherWing(k, S, E, W, T, sec, pri, nubs, far) {
    const c = far ? k.far : k.bone, pc = far ? PFAR : null;
    return plumes(k, [E, W], sec[0], sec[1], sec[2], sec[3], sec[4], sec[5], pc) + plumes(k, [W, T], pri[0], pri[1], pri[2], pri[3], pri[4], pri[5], pc) +
      bone(k, S[0], S[1], E[0], E[1], 4.4, c) + bone(k, E[0], E[1], W[0], W[1], 3.6, c) + bone(k, W[0], W[1], T[0], T[1], 2.8, c, true) +
      digits(k, T[0], T[1], nubs, 1.6, c) + nubs.map(([x, y]) => `<circle cx="${f(T[0] + x)}" cy="${f(T[1] + y)}" r="1.8" fill="${c}" stroke="${k.O}" stroke-width="1.1"/>`).join("");
  }

  // ======================= Microraptor: a four-winged glider =======================
  // a hind leg stretched back, with its own wing of separate feathers angled back from the shin and foot
  // a few big feathers from the shin and foot bone; the foot itself hangs clear below them, toes curled, claws round
  function microLeg(k, H, N, An, F, a0, a1, far) {
    const c = far ? k.far : k.bone, toes = [[2, 7], [5.6, 6], [-3, 5.4]];
    return plumes(k, [N, An], 4, a0, a1, 22, 32, 4.6, far ? PFAR : null) +
      bone(k, H[0], H[1], N[0], N[1], 6.2, c) + bone(k, N[0], N[1], An[0], An[1], 4.8, c) + bone(k, An[0], An[1], F[0], F[1], 3.2, c, true) +
      digits(k, F[0], F[1], toes, 1.8, c) + toes.map(([x, y]) => `<circle cx="${f(F[0] + x)}" cy="${f(F[1] + y)}" r="1.5" fill="${c}" stroke="${k.O}" stroke-width="1"/>`).join("");
  }
  // the glide pose: the whole animal tipped a little nose-up
  const tip = (fn) => sc(120, 62, 1, -7, fn);
  const MICRO = {
    // a little fan of separate feathers at the tip of the long thin tail
    tailFan: (k) => plumes(k, [[4, 64.6], [20, 63.4]], 5, 214, 146, 12, 10, 2.4),
    tail: (k) => chain(k, [[4, 64.6], [54, 61.6], [100, 60]], 18, 1.8, 6.6, 0.4) + `<path d="M10 63L96 58" stroke="${k.bone2}" stroke-width=".9" stroke-linecap="round" fill="none"/>`,
    spine: (k) => chain(k, [[100, 60], [124, 57], [146, 58]], 6, 8.4, 7.6, 1),
    ribs: (k) => ribs(k, [[100, 60], [124, 57], [146, 58]], [108, 115, 122, 129, 136, 142], [16, 21, 23, 22, 18, 13], 2.4) + gastralia(k, 114, 138, 80, 74, 5),
    pelvis: (k) => hip(k, 107, 64, 0.8),
    // the hind wings: each leg stretched back, its feathers angled back and down; the far pair a step higher
    legFar: (k) => microLeg(k, [109, 65], [100, 72], [86, 76], [80, 86], 152, 170, true),
    legNear: (k) => microLeg(k, [106, 66], [96, 79], [82, 86], [78, 97], 136, 156),
    // the front wings held out forward from the shoulder, the flight feathers swept back along the body (a glider's
    // wings), unlike Archaeopteryx's lifted wing
    wingFar: (k) => featherWing(k, [138, 57], [142, 46], [154, 41], [168, 38], [3, 172, 178, 22, 26, 3], [5, 178, 190, 38, 46, 3.2], [[5, -1.6], [4.4, 1]], true),
    wing: (k) => featherWing(k, [136, 61], [140, 50], [152, 45], [166, 42], [3, 168, 174, 24, 28, 3.2], [5, 174, 186, 40, 50, 3.4], [[5.4, -1.8], [5, 1], [3.6, 3.4]]),
    neck: (k) => chain(k, [[146, 58], [158, 54], [169, 51], [179, 50]], 4, 7.4, 6, 0.6),
    skull: at(5, 1, skullOf((k) => teeth(k, 183, 52, 205, 50.2, 1.5, -1) + shape(k, "M178 52L206.6 49.6C210 50 210 52 207.4 53C200 55.6 189 56.4 183 55.6C179.6 55.2 177.4 53.6 178 52Z") +
        shadeLine(k, "M182.4 54.4Q194 55.2 205 52.4", 1.2),
      (k) => teeth(k, 182, 51.2, 206, 49.2, 1.5, 1) +
        shape(k, "M173 46C173 41 178.4 38 185.6 38C194 38 202 41 207.4 45C210 47 209.6 49 207 49.6L180 52C175.6 51 173 49 173 46Z") +
        shadeLine(k, "M176.6 49.6Q188 51.2 198 50.4L207 49.4", 2) + suture(k, "M178 40.6Q182 38.6 187 39M190.6 39.4Q192.4 43.4 190 47.6M198 41Q203 43.6 206 46.6") +
        socket(k, 182, 44.4, 3.4, 3.8) + fen(k, "M191.6 45.4C192.6 43.6 196.6 43.2 199.4 44.4C199.8 46.4 198 47.8 195.4 48C193 48 191.2 47 191.6 45.4Z") +
        hole(k, 204.6, 46.4, 1.4, 1, -10), 178, 52)),
  };
  A.add("micro", {
    pose: "fly", box: [-12, -6, 252, 128],
    order: ["tailFan", "wingFar", "legFar", "tail", "spine", "ribs", "pelvis", "legNear", "neck", "skull", "wing"],
    parts: Object.fromEntries(Object.entries(MICRO).map(([n, fn]) => [n, tip(fn)])),
    pieces: { skull: { parts: ["neck", "skull"] }, wings: { parts: ["wingFar", "wing"] },
      body: { parts: ["tailFan", "legFar", "tail", "spine", "ribs", "pelvis", "legNear"] } },
  });

  // Archaeopteryx's three free fingers at the front of the wing, each ending in a big hooked claw with a round tip
  const archClaws = (k, T, tips, far) => {
    const c = far ? k.far : k.bone;
    return tips.map(([x, y], i) => tube(k, `M${f(T[0])} ${f(T[1])}L${f(T[0] + x)} ${f(T[1] + y)}`, 2.2 - i * 0.1, c) +
      K.g2.claw(k, T[0] + x, T[1] + y, 4.2, 6, 3.2, 2, c)).join("");
  };
  // ======================= Archaeopteryx: a pigeon-like stance, wing half open, a long tail of paired feathers =======================
  A.add("archaeo", {
    pose: "fly", box: [-12, -6, 252, 136],
    order: ["tailFeathers", "wingFar", "legFar", "tail", "spine", "ribs", "pelvis", "legNear", "wing", "neck", "skull"],
    parts: {
      // the famous frond tail: a pair of separate feathers on each of its many tail bones, longest at the tip
      tailFeathers: (k) => { let out = ""; const pts = [[4, 82], [50, 76.6], [96, 70.2]];
        for (let i = 13; i >= 0; i--) { const p = K.along(pts, (i + 0.4) / 14), L = 17 - i * 0.55;
          out += plume(k, p.x, p.y, 200 - i * 1.2, L, 2.5) + plume(k, p.x, p.y, 148 + i * 1.2, L, 2.5); }
        return out; },
      tail: (k) => chain(k, [[4, 82], [50, 76.6], [98, 69.6]], 21, 2.2, 6.8, 0.4),
      // a pigeon-like body, chest held up
      spine: (k) => chain(k, [[98, 69.6], [120, 63], [140, 58]], 6, 8, 7.4, 0.9),
      ribs: (k) => ribs(k, [[98, 69.6], [120, 63], [140, 58]], [105, 112, 119, 126, 133], [16, 21, 23, 22, 18], 2.4) + gastralia(k, 112, 134, 87, 80, 5),
      pelvis: (k) => hip(k, 104, 72, 0.8),
      // the legs tucked under: thigh forward, shin back, the foot bone down, toes curled
      legFar: (k) => bone(k, 108, 73, 118, 85, 6, k.far) + bone(k, 118, 85, 112, 98, 4.8, k.far) + bone(k, 112, 98, 115, 106, 3.2, k.far, true) + digits(k, 115, 106, [[7, 1.4], [5.4, 4.4]], 1.5, k.far),
      legNear: (k) => bone(k, 103, 74, 110, 89, 6.6) + bone(k, 110, 89, 99, 101, 5.2) + bone(k, 99, 101, 101, 111, 3.4, null, true) + digits(k, 101, 111, [[8, 1.4], [6.6, 4.6], [-3, 3.6]], 1.6),
      // the wing half open, lifted up and back from the shoulder, clear of the legs: secondaries along the forearm, the long
      // primaries fanning from the hand, and the three free fingers with their round nubs at the front; the far wing a sliver behind
      wingFar: (k) => featherWing(k, [138, 56], [134, 43], [151, 33], [166, 26], [3, 192, 200, 18, 22, 3], [4, 204, 226, 26, 36, 3.2], [], true) + archClaws(k, [166, 26], [[5.4, -2.4], [6, 0.8]], true),
      wing: (k) => featherWing(k, [139, 60], [131, 47], [147, 37], [163, 29], [3, 188, 198, 20, 26, 3.2], [5, 200, 228, 30, 42, 3.4], []) + archClaws(k, [163, 29], [[6.4, -3.4], [7.6, 0.4], [5.6, 4.4]]),
      neck: (k) => chain(k, [[140, 58], [150, 51], [159, 47], [168, 46.6]], 4, 7.2, 5.8, 0.5),
      skull: at(1, -1.4, skullOf((k) => teeth(k, 177, 53.4, 197, 51.6, 1.4, -1) + shape(k, "M172 53.4L198.6 51C201.6 51.4 201.6 53.4 199 54.4C192 57 182 57.6 176.6 56.8C173 56.4 171.4 55 172 53.4Z") +
          shadeLine(k, "M176.4 55.4Q187 56.4 197 53.6", 1.2),
        (k) => teeth(k, 176, 52.6, 198, 50.6, 1.4, 1) +
          shape(k, "M167 47C166 41 171 37 178.4 37C186 37 193.4 40.4 199 45.4C201.6 47.8 201.4 50.4 198.6 51L174 53.4C169.6 52.6 167.4 50.4 167 47Z") +
          shadeLine(k, "M170.6 50.4Q182 52.4 192 51.6L199 50.6", 1.8) + suture(k, "M171.6 40.4Q176 37.8 181 38.4M184.6 38.8Q186 43 183.6 47.6M190 41.4Q195.4 44 198.6 47.4") +
          socket(k, 176.6, 44.6, 4.2, 4.6) + fen(k, "M186.6 46.6C187.4 45 190.6 44.6 192.6 45.6C193 47.2 191.6 48.6 189.6 48.6C187.6 48.6 186.2 47.8 186.6 46.6Z") +
          hole(k, 196.6, 47.6, 1.3, 0.9, -10), 172, 53.4)),
    },
    pieces: { skull: { parts: ["neck", "skull"] }, wings: { parts: ["wingFar", "wing"] },
      body: { parts: ["tailFeathers", "legFar", "tail", "spine", "ribs", "pelvis", "legNear"] } },
  });
  // the group's own helpers, shared with the later group files (bones-5.js ...)
  K.g1 = { hip, tleg, gastralia, fan, plume, plumes, featherWing, at, sc, fen, raptorLeg, FAR, PFAR };
})();
