/* The tide pool creatures (the reskin of Mole Pop, round 5): twelve that peek out of a pool, all in code.
   The look is Jaime's round 3, close to the museum's sea style: real shapes, gentle eyes, natural texture, no light face
   patches. Creatures are drawn in round 3's own units (656 wide, pool centre 328,500) and placed in the game's hole box
   (viewBox 0 -20 120 170) by AT. What is under the waterline WL is cut off by the water; nothing rests on the rim: every part has to rise with its creature. */
window.TIDE_ART = (() => {
  "use strict";
  const O = "#7a4e32", RING = "#f6dca8", PUPIL = "#38231c";
  const n = (v) => +(+v).toFixed(2), rad = (a) => a * Math.PI / 180;
  const S = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const K = 0.223, AT = `translate(${n(60 - 328 * K)} ${n(119 - 500 * K)}) scale(${K})`, W = 11.5;
  let uid = 0;
  const P = (d, fill, w = W) => `<path d="${d}" fill="${fill}" ${w ? S(w) : ""}/>`;
  const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const E = (x, y, rx, ry, c) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  const on = (cx, cy, a, d) => [cx + Math.sin(rad(a)) * d, cy - Math.cos(rad(a)) * d];
  // a shape with its shading kept inside it
  const inside = (d, fill, art, w = W) => { const id = "ti" + (++uid); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${art}</g><path d="${d}" fill="none" ${S(w)}/>`; };
  // a tapered limb along a smooth curve through pts, round at the tip; at(t) gives a point, side(t, k) one across it
  const limb = (pts, w0, w1) => {
    const q = [], m = pts.length, g = (i) => pts[Math.max(0, Math.min(m - 1, i))];
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < 8; j++) { const t = j / 8, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      q.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); }
    q.push(pts[m - 1]); const N = q.length - 1, l = [], r = [];
    const nor = (i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(N, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / h, (b[0] - a[0]) / h]; };
    const hw = (i) => (w0 + (w1 - w0) * i / N) / 2;
    q.forEach((v, i) => { const u = nor(i), h = hw(i); l.push([v[0] + u[0] * h, v[1] + u[1] * h]); r.unshift([v[0] - u[0] * h, v[1] - u[1] * h]); });
    const s = (a) => a.map((v) => `${n(v[0])} ${n(v[1])}`).join(" L");
    return { d: `M${s(l)} A${n(w1 / 2)} ${n(w1 / 2)} 0 0 0 ${s(r)} Z`, side: (t, k) => { const i = Math.round(t * N), u = nor(i), h = hw(i); return [q[i][0] + u[0] * h * k, q[i][1] + u[1] * h * k]; } };
  };
  const bands = (a, c, w, from = 0.12, to = 0.95, k = 9) => Array.from({ length: k }, (_, i) => { const t = from + (to - from) * i / (k - 1), x = a.side(t, 1.3), y = a.side(t, -1.3); return L(`M${n(x[0])} ${n(x[1])} L${n(y[0])} ${n(y[1])}`, c, w); }).join("");
  const sparkle = (x, y, r) => { const q = r * 0.24; return P(`M${x} ${y - r} Q${x + q} ${y - q} ${x + r} ${y} Q${x + q} ${y + q} ${x} ${y + r} Q${x - q} ${y + q} ${x - r} ${y} Q${x - q} ${y - q} ${x} ${y - r} Z`, "#ffe98f", 8); };

  // ---------------- the face: gentle eyes, a soft smile, a faint blush ----------------
  const eye = (x, y, f, k = 1, ring = RING) => f === "bonk" ? L(`M${x - 20 * k} ${y + 8} Q${x} ${y - 24 * k} ${x + 20 * k} ${y + 8}`, PUPIL, 11)
    : `<ellipse cx="${x}" cy="${y}" rx="${22 * k}" ry="${26 * k}" fill="${ring}" ${S(7)}/>${E(x + 1, y + 1, 14.5 * k, 19.5 * k, PUPIL)}${E(x + 6 * k, y - 8 * k, 5.6 * k, 5.6 * k, "#fff")}`;
  const smile = (x, y, f, w = 21, c = "#4a2a20") => f === "bonk" ? `<path d="M${x - w} ${y - 3} H${x + w} C${x + w} ${y + 26} ${x - w} ${y + 26} ${x - w} ${y - 3} Z" fill="#b5484f" stroke="${c}" stroke-width="7" stroke-linejoin="round"/>` : L(`M${x - w} ${y - 4} Q${x} ${y + 18} ${x + w} ${y - 4}`, c, 8.5);
  const blush = (x, y, c, g = 56) => E(x - g, y, 17, 10.5, c) + E(x + g, y, 17, 10.5, c);

  // ---------------- the stars' shading: a light ridge down each arm, a dark groove with pale beads, fine speckles ----------------
  // arms: [angle, length]; w: the ridge's half width; col: [ridge, groove, bead]
  const ridges = (cx, cy, arms, w, r0, col) => {
    const at = (a, d, s) => { const [x, y] = on(cx, cy, a, d), [u, v] = on(0, 0, a + 90, s); return `${n(x + u)} ${n(y + v)}`; };
    return arms.map(([a, l]) => `<path d="M${at(a, 0, -w)} L${at(a, r0, -w)} Q${at(a, l * 0.6, -w * 0.95)} ${at(a, l * 0.84, -w * 0.12)} L${at(a, l * 0.84, w * 0.12)} Q${at(a, l * 0.6, w * 0.95)} ${at(a, r0, w)} L${at(a, 0, w)} Z" fill="${col[0]}"/>`).join("") +
      arms.map(([a, l]) => L(`M${at(a, l * 0.5, 0)} L${at(a, l * 0.9, 0)}`, col[1], w * 0.62) + [0.53, 0.7, 0.86].map((t, i) => { const [x, y] = on(cx, cy, a, l * t); return E(x, y, n(w * (0.27 - i * 0.045)), n(w * (0.27 - i * 0.045)), col[2]); }).join("") +
        [[0.5, 1.02], [0.66, -1.06], [0.74, 0.92], [0.86, -0.72]].map(([t, k]) => { const [x, y] = on(cx, cy, a, l * t), [u, v] = on(0, 0, a + 90, w * k); return E(x + u, y + v, n(w * 0.13), n(w * 0.13), col[1]); }).join("")).join("");
  };
  const star5 = (f) => inside("M313 160 C345 158 372 190 372 240 C373 258 371 270 378 278 C400 262 430 250 460 248 C495 246 508 278 500 305 C492 338 460 360 425 368 C413 372 412 377 420 386 C445 410 474 452 484 500 C490 530 480 545 450 540 C405 520 368 478 345 446 C338 436 332 437 326 447 C305 485 265 525 225 545 C195 550 186 530 192 500 C202 445 225 405 248 384 C252 378 250 376 240 374 C205 368 165 350 148 325 C138 300 155 272 185 268 C215 264 245 270 262 278 C268 280 268 272 266 262 C262 215 275 162 313 160 Z", "#8f4b82",
    ridges(324, 335, [[-3, 172], [77, 178], [141, 215], [213, 215], [278, 176]], 33, 62, ["#ad6ca3", "#8f4b82", "#f1e0ee"]) + E(324, 340, 68, 62, "#ad6ca3")) + blush(326, 380, "#d184a6", 54) + eye(292, 344, f, 1) + eye(361, 344, f, 1) + smile(327, 377, f);
  const sunstar = (f) => { const N = 12, C = [328, 330], A = Array.from({ length: N }, (_, i) => [i * 360 / N + 15, 246 + (i * 37 % 5) * 4]);
    const arms = A.map(([a, l], i) => { const b = 7; return limb([on(...C, a, 60), on(...C, a + b * 0.3, l * 0.62), on(...C, a + b, l - 20)], 72, 42); });
    const body = `M214 330 A114 114 0 1 0 442 330 A114 114 0 1 0 214 330 Z`, id = "tv" + (++uid), all = arms.map((a) => a.d).concat(body);
    return `<g fill="${O}" stroke="${O}" stroke-width="${W * 2 - 2}" stroke-linejoin="round">${all.map((d) => `<path d="${d}"/>`).join("")}</g><clipPath id="${id}">${all.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g fill="#d96a30">${all.map((d) => `<path d="${d}"/>`).join("")}</g>` +
      `<g clip-path="url(#${id})">${ridges(...C, A.map(([a, l], i) => [a + 3.5, l]), 25, 100, ["#f2934d", "#d96a30", "#ffe6c4"])}${E(...C, 104, 104, "#f2934d")}${A.map(([a]) => { const [x, y] = on(...C, a + 15, 92); return E(x, y, 5, 5, "#d96a30"); }).join("")}</g>` +
      blush(328, 364, "#f0876f", 60) + eye(291, 326, f, 1.05) + eye(366, 326, f, 1.05) + smile(328, 360, f); };
  const urchin = (f) => { const C = [328, 355]; let out = "", tex = "";
    const spine = (a, r0, r1, w, c) => P(limb([on(...C, a, r0), on(...C, a, r1)], w, w * 0.45).d, c, 8);
    for (let i = -11; i <= 10; i++) out += spine(i * 11.4 + 5.7, 130, 212 + (Math.abs(i) * 29 % 11), 36, "#68409a");
    for (let i = -11; i <= 11; i++) out += spine(i * 11.4, 130, 236 - (Math.abs(i) * 17 % 13), 40, i % 2 ? "#a77bd0" : "#9466c6");
    // the shell's own pattern instead of dots: short spines lying on it, all pointing out from the middle
    for (const [r, k, l] of [[146, 21, 26], [116, 17, 24]]) for (let i = 0; i < k; i++) { const a = i * 360 / k + (r > 120 ? 0 : 9), x = on(...C, a, r), y = on(...C, a, r + l); if (r < 120 && (x[1] > 318 && x[1] < 428)) continue; tex += L(`M${n(x[0])} ${n(x[1])} L${n(y[0])} ${n(y[1])}`, i % 2 ? "#a77bd0" : "#68409a", 11); }
    return out + inside("M168 355 A160 158 0 1 1 488 355 A160 158 0 1 1 168 355 Z", "#7d4cab", E(328, 540, 210, 90, "#68409a") + tex) + blush(328, 394, "#c57fb5", 62) + eye(288, 356, f, 1.15) + eye(368, 356, f, 1.15) + smile(328, 392, f, 23); };
  const crabClaw = (m, c, dk, tip, dots) => { const d = "M78 300 C66 262 84 250 104 252 C120 256 112 276 110 300 C112 322 126 330 138 322 C146 306 142 290 142 276 C146 260 172 268 184 296 C190 318 180 342 178 356 C196 392 190 428 172 440 C150 456 104 452 84 434 C72 414 76 384 86 364 C80 342 82 322 78 300 Z";
    return `<g${m ? ` transform="translate(656 0) scale(-1 1)"` : ""}>${P(limb([[136, 410], [140, 470], [178, 530], [215, 580]], 46, 58).d, c)}${inside(d, c, `<path d="M40 404 H220 V470 H40 Z" fill="${dk}"/><path d="M60 230 H200 V306 H150 L112 304 H60 Z" fill="${tip}"/>` + (dots ? E(122, 386, 6.5, 6.5, dots) + E(146, 367, 5.5, 5.5, dots) + E(148, 394, 4.5, 4.5, dots) : ""))}</g>`; };
  const crab = (f) => { const c = "#8d5a98", dk = "#77487f", lt = "#a575ae";
    return [265, 391].map((x) => P(`M${x - 13} 330 L${x - 10} 262 H${x + 10} L${x + 13} 330 Z`, c)).join("") +
      inside("M104 560 C100 470 128 388 176 348 C208 318 266 306 328 306 C390 306 448 318 480 348 C528 388 556 470 552 560 Z", c,
        `<path d="M150 372 C210 318 446 318 506 372 C450 346 206 346 150 372 Z" fill="${lt}"/><path d="M90 476 C200 500 456 500 566 476 V580 H90 Z" fill="${dk}"/>`) +
      eye(265, 262, f, 1.05) + eye(391, 262, f, 1.05) + blush(328, 436, "#c07f9f", 62) + smile(328, 422, f, 28) + crabClaw(0, c, dk, "#ead0e6", lt) + crabClaw(1, c, dk, "#ead0e6", lt); };
  // the octopus: only the tops of the tentacles show, spreading from the body into the water, so it all rises in one piece
  const OC = "#dc6a44", OD = "#c4552f";
  const octopus = (f) => inside("M112 600 C116 524 150 480 200 452 C222 438 220 420 206 394 C189 360 180 334 180 300 C182 212 245 160 328 160 C410 160 475 212 476 300 C476 334 467 360 450 394 C436 420 434 438 456 452 C506 480 540 524 544 600 Z", OC,
    [[276, 228, 9], [330, 204, 8], [382, 228, 9], [242, 278, 8], [304, 260, 7], [356, 262, 7], [414, 278, 8], [222, 324, 7], [436, 324, 7]].map(([x, y, r]) => E(x, y, r, r, "#f0946f") + E(x + 14, y + 11, 4.5, 4.5, OD)).join("") +
      [[160, 508], [180, 484], [496, 508], [476, 484], [252, 462], [404, 462]].map(([x, y]) => E(x, y, 5.5, 5.5, OD)).join("")) +
    L("M190 590 C196 544 212 508 240 482 M276 590 C276 552 282 520 296 494 M466 590 C460 544 444 508 416 482 M380 590 C380 552 374 520 360 494", O, 9) +
    [[204, 546], [216, 520], [290, 548], [296, 522], [452, 546], [440, 520], [366, 548], [360, 522]].map(([x, y], i) => E(x + (i < 4 ? 12 : -12), y, i % 2 ? 6 : 7.5, i % 2 ? 6 : 7.5, "#f8cdb4")).join("") +
    blush(328, 390, "#ee8a78", 66) + eye(288, 350, f, 1.15) + eye(368, 350, f, 1.15) + smile(328, 388, f, 22);
  const hermit = (f) => { const c = "#dd7740", dk = "#c2602f", sh = "#8c7593", sd = "#705b7b", sl = "#ab94b0";
    return inside("M372 560 C358 470 372 404 394 372 C386 344 398 318 422 306 C420 284 434 262 452 254 C454 234 470 212 494 198 C510 214 516 236 512 254 C530 266 538 288 532 308 C550 324 558 350 548 376 C574 430 564 510 530 560 Z", sh,
      L("M394 372 Q470 412 548 376", sd, 20) + L("M422 306 Q478 336 532 308", sd, 16) + L("M452 254 Q484 272 512 254", sd, 12) + L("M424 428 Q492 450 552 424 M420 470 Q492 492 560 466", sl, 8) + L("M424 344 Q476 364 530 346 M444 286 Q482 300 516 286", sl, 7)) + L("M394 372 Q470 412 548 376 M422 306 Q478 336 532 308 M452 254 Q484 272 512 254", O, 7) +
      P("M222 560 C206 420 260 352 326 350 C396 352 448 420 432 560 Z", "#f3e6d8") + P("M246 560 C236 440 276 378 328 376 C390 378 420 440 412 560 Z", "#54405c", 0) +
      P(limb([[300, 392], [306, 330], [292, 270], [276, 226]], 13, 9).d, "#b9502e", 7) + P(limb([[262, 392], [238, 338], [202, 292], [168, 262]], 13, 9).d, "#b9502e", 7) +
      [0, 1].map((i) => P(`M${i ? 352 : 264} 400 L${i ? 356 : 258} 322 H${i ? 376 : 278} L${i ? 378 : 290} 400 Z`, c)).join("") +
      inside("M234 560 C234 440 254 378 318 376 C382 378 402 440 402 560 Z", c, `<path d="M220 486 H420 V580 H220 Z" fill="${dk}"/>` + L("M284 398 Q318 386 352 398", "#ee9a63", 9)) + eye(267, 312, f, 1.1) + eye(366, 312, f, 1.1) + blush(318, 452, "#ef8f78", 52) + smile(318, 444, f, 24) +
      P(limb([[290, 500], [244, 522], [204, 510], [172, 470]], 54, 42).d, c) + inside("M196 500 C172 520 122 512 104 476 C92 444 98 408 124 388 C130 404 130 420 142 430 C150 412 168 392 192 392 C216 420 218 474 196 500 Z", c, `<path d="M84 470 C120 500 190 500 230 462 V530 H84 Z" fill="${dk}"/><path d="M90 380 H210 V402 C170 410 150 412 90 412 Z" fill="#f4b184"/>` + E(150, 458, 6, 6, "#f4b184") + E(172, 444, 5, 5, "#f4b184")); };
  // a fin that opens like a fan: soft rounded ends to its rays, two bands across
  const fan = (cx, cy, r, a0, a1, k, c, ray, bow = 1.13) => { let d = `M${cx} ${cy}`; const A = (i) => a0 + (a1 - a0) * i / k, p = (a, q) => on(cx, cy, a, q).map(n).join(" "); for (let i = 0; i <= k; i++) d += i ? ` Q${p((A(i) + A(i - 1)) / 2, r * bow)} ${p(A(i), r)}` : ` L${p(A(0), r)}`;
    return inside(d + " Z", c, Array.from({ length: k - 1 }, (_, i) => L(`M${p(A(i + 1), r * 0.18)} L${p(A(i + 1), r)}`, ray, 6)).join("") + [0.74].map((q) => L(`M${Array.from({ length: 9 }, (_, i) => p(a0 + (a1 - a0) * i / 8, r * q)).join(" L")}`, ray, 9)).join("")); };
  const sculpin = (f) => { const c = "#b9694a", dk = "#964b35";
    const fin = fan(206, 512, 118, -84, -4, 5, "#e8a872", "#c27a4e");   // in the water beside it, so the fins rise with the fish
    return inside("M252 318 C250 280 256 246 270 232 C282 246 286 262 292 276 C296 254 302 232 314 218 C326 232 328 252 334 272 C338 250 348 230 360 222 C370 236 372 256 374 276 C382 260 388 248 396 244 C406 262 408 290 404 318 Z", "#e8a872", L("M272 300 V254 M314 300 V242 M358 300 V246 M394 300 V264", "#c27a4e", 6)) +
      inside("M140 560 C132 470 148 388 196 334 C226 300 276 286 328 286 C380 286 430 300 460 334 C508 388 524 470 516 560 Z", c, E(328, 312, 34, 24, dk) + E(206, 372, 42, 32, dk) + E(450, 372, 42, 32, dk) + E(168, 462, 36, 42, dk) + E(488, 462, 36, 42, dk) + [[300, 352], [356, 352], [328, 372], [238, 430], [418, 430]].map(([x, y]) => E(x, y, 6, 5, dk)).join("") + `<path d="M130 500 C230 474 426 474 526 500 V580 H130 Z" fill="#f3dcc0"/>`) +
      blush(328, 424, "#d98a78", 104) + eye(258, 340, f, 1.25, "#efc36e") + eye(398, 340, f, 1.25, "#efc36e") + (f === "bonk" ? smile(328, 424, f, 40) : L("M236 412 Q328 462 420 412", "#4a2a20", 9.5)) + fin + `<g transform="translate(656 0) scale(-1 1)">${fin}</g>`; };
  const shrimp = (f) => { const c = "#e27a5c", dk = "#c95f45", st = "#f9e6d2", b = limb([[330, 236], [404, 300], [428, 390], [404, 480], [372, 570]], 150, 128);
    return P(limb([[226, 212], [150, 190], [112, 128], [150, 74], [226, 58]], 12, 7).d, "#b9502e", 7) + [0.34, 0.5, 0.66].map((t) => { const [x, y] = b.side(t, 0.86), a = [-112, -104, -98][Math.round((t - 0.34) / 0.16)]; return P(limb([[x, y], on(x, y, a, 34), on(x, y, a - 26, 62)], 34, 24).d, "#ef9a7c", 9); }).join("") +
      inside(b.d, c, [0.2, 0.33, 0.46, 0.59, 0.72, 0.85].map((t) => { const x = b.side(t, 1.2), m = b.side(t + 0.07, 0), y = b.side(t, -1.2); return L(`M${x.map(n).join(" ")} Q${m.map(n).join(" ")} ${y.map(n).join(" ")}`, st, 13) + L(`M${b.side(t + 0.045, 1.2).map(n).join(" ")} Q${b.side(t + 0.115, 0).map(n).join(" ")} ${b.side(t + 0.045, -1.2).map(n).join(" ")}`, dk, 6); }).join("")) +
      P("M232 196 C196 176 160 158 120 148 C152 180 186 210 222 236 Z", dk, 9) + [254, 332].map((x) => P(`M${x - 11} 220 L${x - 8} 158 H${x + 12} L${x + 13} 220 Z`, c)).join("") +
      inside("M196 262 C192 212 232 176 294 176 C366 178 416 230 420 300 C420 346 388 366 346 356 C276 342 200 322 196 262 Z", c, L("M360 168 C392 226 400 300 372 372", st, 12) + `<path d="M180 290 C240 330 330 350 430 330 V390 H180 Z" fill="${dk}"/>`) +
      P(limb([[222, 244], [150, 242], [92, 198], [72, 130]], 12, 7).d, "#b9502e", 7) + eye(252, 158, f, 1.12) + eye(334, 164, f, 1.12) + blush(282, 284, "#f09a84", 48) + smile(282, 268, f, 23); };
  const anemone = (f) => { const t = (a, x, y, l, w, c) => { const q = limb([[x, y], on(x, y, a * 0.9, l * 0.55), on(x, y, a, l)], w, w * 0.66), id = on(x, y, a, l - 5); return P(q.d, c, 9) + E(id[0], id[1], n(w * 0.25), n(w * 0.25), "#dff3bd"); }; let back = "", front = "";
    for (const i of [6, 5, 4, 3, 2, 1, 0]) for (const s of i ? [-1, 1] : [1]) { const q = s * i / 6.4; back += t(q * 62, 328 + Math.sin(q * 1.5) * 168, 262 - Math.cos(q * 1.5) * 42, 92 - Math.abs(q) * 14, 34, i % 2 ? "#83c987" : "#97d790"); }
    for (const i of [5, 4, 3, 2, 1, 0]) for (const s of i ? [-1, 1] : [1]) { const q = s * i / 5.4; front += t(180 - q * 70, 328 + Math.sin(q * 1.45) * 166, 270 + Math.cos(q * 1.45) * 40, 50, 30, i % 2 ? "#97d790" : "#a9e09b"); }
    return back + inside("M140 560 C158 470 168 390 176 292 H480 C488 390 498 470 516 560 Z", "#5ea35c", `<path d="M430 270 H540 V580 H452 C446 480 440 370 430 270 Z" fill="#4f9150"/>` + L("M224 330 C218 400 208 470 196 540 M262 340 V372 M394 340 V372", "#78ba70", 9) + [[190, 392], [184, 430], [178, 468], [466, 392], [472, 430], [478, 468]].map(([x, y]) => E(x, y, 8, 7, "#9bd18a")).join("")) +
      inside("M152 266 A176 54 0 1 1 504 266 A176 54 0 1 1 152 266 Z", "#aede94", Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8 + 0.2; return L(`M${n(328 + Math.cos(a) * 48)} ${n(266 + Math.sin(a) * 15)} L${n(328 + Math.cos(a) * 170)} ${n(266 + Math.sin(a) * 52)}`, "#c8ecb0", 5); }).join("")) + `<ellipse cx="328" cy="264" rx="28" ry="10" fill="#5ea35c" ${S(6)}/>` + front + blush(328, 448, "#a9b882", 58) + eye(290, 414, f, 1.1) + eye(366, 414, f, 1.1) + smile(328, 446, f, 22); };
  const brittle = (f) => { const c = "#dc9474", a = "#c97c60", bd = "#a95f47"; const arm = (p, w = 50) => { const l = limb(p, w, 17); return inside(l.d, a, bands(l, bd, 7, 0.1, 0.94, 11)); };
    return `<g transform="translate(0 42)">` + arm([[262, 330], [226, 270], [222, 200], [262, 148], [312, 142], [322, 172]]) + arm([[394, 330], [448, 282], [504, 246], [548, 262], [560, 306], [534, 322]]) + arm([[280, 420], [206, 408], [142, 430], [98, 476], [72, 548]], 54) + arm([[376, 420], [450, 408], [514, 430], [558, 476], [584, 548]], 54) +
      inside("M262 282 C304 268 352 268 394 282 C414 292 424 320 438 356 C450 388 446 412 424 430 C408 444 404 480 392 530 H264 C252 480 248 444 232 430 C210 412 206 388 218 356 C232 320 242 292 262 282 Z", c,
        [[0, 62], [72, 74], [144, 82], [216, 82], [288, 74]].map(([r, d]) => { const [x, y] = on(328, 384, r, d); return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="13" ry="27" transform="rotate(${r} ${n(x)} ${n(y)})" fill="#edb594"/>`; }).join("") + [36, 108, 252, 324].map((r) => { const [x, y] = on(328, 384, r, 88); return E(x, y, 6, 6, bd); }).join("")) + blush(328, 420, "#e58c80", 56) + eye(290, 386, f, 1.05) + eye(366, 386, f, 1.05) + smile(328, 418, f) + "</g>"; };
  const fish = (f) => { const c = "#f0b022", dk = "#d98f12", lt = "#f9cf5a"; let sc = ""; for (let r = 0; r < 12; r++) for (let i = 0; i < 12; i++) { const x = 176 + i * 32 + (r % 2) * 16, y = 268 + r * 25; sc += L(`M${x - 16} ${y} Q${x} ${y + 24} ${x + 16} ${y}`, dk, 4.5); }
    return inside("M284 190 C238 172 192 214 168 300 C148 380 142 460 146 560 H236 Z", dk, [[236, 176, 300, 260], [176, 250, 290, 300], [150, 330, 280, 360], [138, 410, 280, 430], [130, 490, 280, 500]].map(([a, b, x, y]) => L(`M${a} ${b} L${x} ${y}`, "#f7c64c", 9)).join("")) + inside("M404 430 C452 436 478 470 480 560 H360 Z", dk, L("M420 440 L440 540 M440 450 L468 530", "#f7c64c", 8)) +
      inside("M204 560 C178 430 200 300 270 205 C310 150 370 120 420 132 C480 150 500 220 490 290 C475 390 430 470 364 560 Z", c, `<g>${sc}</g><path d="M478 180 C500 300 440 440 330 570 H420 L520 400 Z" fill="${lt}" opacity=".55"/><path d="M180 140 H520 V274 C440 288 350 270 290 200 Z" fill="${c}"/>` + L("M292 208 Q340 268 418 280", O, 8)) +
      fan(404, 340, 104, 176, 246, 5, "#f7c64c", dk) + (f === "bonk" ? eye(372, 196, f, 1.3) : `<g transform="rotate(14 372 196)">${eye(372, 196, f, 1.3)}</g>`) + E(400, 248, 15, 10, "#ec9440") + L("M478 222 Q458 240 434 226", "#4a2a20", 9) + sparkle(112, 190, 30) + sparkle(560, 262, 23); };
  const clam = () => { const C = [328, 404], R = (a, q) => [n(328 + Math.sin(rad(a)) * 262 * q), n(404 - Math.cos(rad(a)) * 216 * q)], N = 13, A = (i) => -84 + 168 * i / N; let d = `M${R(-84, 0.98).join(" ")}`; for (let i = 1; i <= N; i++) d += ` Q${R((A(i) + A(i - 1)) / 2, 1.13).join(" ")} ${R(A(i), 0.98).join(" ")}`;
    const ribs = (q0, q1, c, w) => Array.from({ length: N }, (_, i) => L(`M${R((A(i) + A(i + 1)) / 2, q0).join(" ")} L${R((A(i) + A(i + 1)) / 2, q1).join(" ")}`, c, w)).join("");
    return inside(d + " L540 440 H116 Z", "#ea9a96", ribs(0.6, 1.04, "#f4bcb4", 15) + `<path d="M116 440 C110 300 200 222 328 222 C456 222 546 300 540 440 Z" fill="#fbeee4"/>` + ribs(0.5, 0.78, "#f1dcd8", 7)) +
      inside("M104 420 C190 372 466 372 552 420 C546 480 516 530 470 570 H186 C140 530 110 480 104 420 Z", "#ea9a96", Array.from({ length: 11 }, (_, i) => L(`M${128 + i * 40} 420 L${218 + i * 22} 580`, "#f4bcb4", 13)).join("") + `<path d="M90 420 C190 364 466 364 566 420 C466 474 190 474 90 420 Z" fill="#fbeee4"/>`) + L("M104 420 C190 468 466 468 552 420", O, W) +
      `<circle cx="328" cy="364" r="82" fill="#fbf6ee" ${S(W)}/><path d="M392 322 A76 76 0 0 1 268 408 A92 92 0 0 0 392 322 Z" fill="#dcdcee"/>${E(300, 334, 20, 14, "#fff")}`; };
  // the hermit crab after the first tap: tucked into its shell, two eyes in the dark and a claw across the door
  const hermitIn = () => { const c = "#dd7740", dk = "#c2602f", sh = "#8c7593", sd = "#705b7b", sl = "#ab94b0";
    return inside("M150 560 C136 470 158 392 214 352 C210 316 236 288 268 278 C270 244 300 214 340 196 C362 216 372 244 368 272 C404 286 424 316 420 350 C486 388 520 470 506 560 Z", sh,
      L("M214 352 Q318 412 420 350", sd, 22) + L("M268 278 Q318 306 368 272", sd, 15) + L("M250 322 Q318 352 392 318 M292 246 Q324 260 358 240", sl, 8)) + L("M214 352 Q318 412 420 350 M268 278 Q318 306 368 272", O, 7) +
      P("M204 560 C196 452 250 398 328 396 C408 398 460 452 452 560 Z", "#f3e6d8") + P("M228 560 C222 468 268 422 328 420 C390 422 434 468 428 560 Z", "#54405c", 0) +
      [288, 352].map((x) => `<ellipse cx="${x}" cy="458" rx="19" ry="22" fill="${RING}" ${S(6)}/>${E(x, 462, 12, 15, PUPIL)}${E(x + 5, 455, 4.6, 4.6, "#fff")}`).join("") +
      inside("M238 580 C232 520 262 494 304 502 C316 510 314 522 326 530 C340 504 372 494 404 512 C420 530 420 556 414 580 Z", c, `<path d="M230 546 H420 V590 H230 Z" fill="${dk}"/>` + E(286, 528, 6, 6, "#f4b184") + E(372, 530, 6, 6, "#f4b184")); };
  // the clam tapped by mistake: it snaps shut over its pearl
  const clamShut = () => { const top = "M104 430 C112 318 200 250 328 250 C456 250 544 318 552 430 C466 462 190 462 104 430 Z", ribs = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
    return inside("M104 430 C190 462 466 462 552 430 C546 486 516 532 470 570 H186 C140 532 110 486 104 430 Z", "#ea9a96", ribs.map((i) => L(`M${328 + i * 40} 440 L${328 + i * 22} 580`, "#f4bcb4", 13)).join("")) +
      inside(top, "#ea9a96", ribs.map((i) => L(`M${328 + i * 13} 250 Q${328 + i * 36} 330 ${328 + i * 42} 450`, "#f4bcb4", 13)).join("")); };
  const LIST = {
    star: { name: "Ochre sea star", w: 36, art: star5 }, urchin: { name: "Purple sea urchin", w: 34, art: urchin }, crab: { name: "Purple shore crab", w: 46, art: crab },
    octopus: { name: "Giant Pacific octopus", w: 44, art: octopus }, hermit: { name: "Hermit crab", w: 42, art: hermit }, sculpin: { name: "Tidepool sculpin", w: 42, art: sculpin },
    shrimp: { name: "Coon-stripe shrimp", w: 24, art: shrimp }, anemone: { name: "Giant green anemone", w: 42, art: anemone }, sunstar: { name: "Sunflower star", w: 36, art: sunstar },
    brittle: { name: "Brittle star", w: 46, art: brittle }, fish: { name: "Gold garibaldi", w: 36, art: fish }, clam: { name: "Pearl clam", w: 38, art: clam },
  };

  // ---------------- the pool ----------------
  // Water at y 119; the waterline a creature is cut at is the front half of an ellipse, so the cut curves with the water.
  const WL = "M-40 -70 H160 V116 H112 A52 10.5 0 0 1 8 116 H-40 Z";
  const ROCK = "#d9b598", LT = "#ecd2b8", DK = "#bd967b", WATER = "#8ed3e6", DEEP = "#5fb3cf", FOAM = "#eefbfd";
  const stone = (x, y, r, k = 1) => `<path d="M${n(x - r)} ${y} C${n(x - r * 1.1)} ${n(y - r * 0.9 * k)} ${n(x - r * 0.3)} ${n(y - r * 1.2 * k)} ${n(x + r * 0.25)} ${n(y - r * 1.05 * k)} C${n(x + r)} ${n(y - r * 0.9 * k)} ${n(x + r * 1.2)} ${n(y - r * 0.2)} ${n(x + r)} ${y} C${n(x + r * 0.5)} ${n(y + r * 0.32)} ${n(x - r * 0.5)} ${n(y + r * 0.32)} ${n(x - r)} ${y} Z" fill="${ROCK}" ${S(2.6)}/><path d="M${n(x - r * 0.6)} ${n(y - r * 0.55 * k)} Q${n(x - r * 0.2)} ${n(y - r * 0.85 * k)} ${n(x + r * 0.25)} ${n(y - r * 0.75 * k)}" fill="none" stroke="${LT}" stroke-width="2.8" stroke-linecap="round"/>`;
  const weed = (x, y, k, c = "#5fae74") => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0 C-12 -8 -11 -14 -14 -20 C-7 -17 -5 -10 -4 -5 C-4 -14 -2 -22 1 -27 C5 -20 4 -12 3 -5 C6 -11 9 -14 14 -16 C12 -9 11 -4 8 0 Z" fill="${c}" ${S(2.6 / k)}/></g>`;
  const mussel = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-9 1 C-7 -6 4 -7 10 -1 C7 5 -4 6 -9 1 Z" fill="#4f5688" ${S(2.4)}/><path d="M-4 -1.5 Q1 -3.5 5 -1.6" fill="none" stroke="#8d95c6" stroke-width="2" stroke-linecap="round"/></g>`;
  const BACK = `<ellipse cx="60" cy="139" rx="63" ry="10" fill="#d9b981"/><path d="M-1 122 C-4 110 8 102 20 102 C26 95 40 94 48 97 C58 92 72 92 80 97 C92 94 104 98 106 104 C118 106 124 114 121 124 C119 138 96 146 60 146 C24 146 1 138 -1 122 Z" fill="${ROCK}" ${S(3)}/><path d="M9 112 C20 103 38 100 58 100 C80 100 99 103 111 111" fill="none" stroke="${LT}" stroke-width="5" stroke-linecap="round"/>`;
  const POOL = `<ellipse cx="60" cy="119" rx="51" ry="15.5" fill="${WATER}" ${S(2.8)}/><path d="M11 115 C20 105 100 105 109 115 C96 110 24 110 11 115 Z" fill="${DEEP}"/>`;
  const LIP = `<path d="M-1 121 C2 126 6 126 9 119 A51 15.5 0 0 0 111 119 C114 126 118 126 121 121 C122 138 98 146 60 146 C22 146 -2 138 -1 121 Z" fill="${ROCK}" ${S(3)}/><path d="M16 133 C30 140 46 141.5 62 141.5" fill="none" stroke="${LT}" stroke-width="4" stroke-linecap="round"/><path d="M78 141 C90 140 101 137 108 133" fill="none" stroke="${DK}" stroke-width="3.4" stroke-linecap="round"/>`;
  const DECO = [[weed(6, 112, 0.72) + stone(88, 103, 9), stone(101, 141, 9, 0.8) + mussel(20, 140, 14)], [weed(112, 110, 0.72, "#e0879a") + stone(28, 104, 10), mussel(98, 141, -12) + mussel(106, 136, 10)], [stone(98, 105, 11) + weed(18, 106, 0.6), stone(18, 140, 10, 0.8)]];
  // where the body meets the water: the line, then ripples round it. Still while the creature moves.
  const arc = (w, ry, y = 116) => `M${n(60 - w)} ${n(y + ry * Math.sqrt(Math.max(0, 1 - (w / 52) ** 2)))} Q60 ${n(y + ry * 1.22)} ${n(60 + w)} ${n(y + ry * Math.sqrt(Math.max(0, 1 - (w / 52) ** 2)))}`;
  const ripple = (id) => { const C = LIST[id]; if (!C) return ""; const w = Math.min(48, C.w + 4), y = 120;
    return `<path d="M${60 - w} ${y} C${60 - w + 4} ${y + 8.4} ${60 + w - 4} ${y + 8.4} ${60 + w} ${y}" fill="none" stroke="${FOAM}" stroke-width="3.6" stroke-linecap="round"/>`; };
  function hole(id, f = "up", { deco = 0, k = 1, down = 122 } = {}) {
    const u = "tw" + (++uid), C = LIST[id], [d1, d2] = DECO[deco % DECO.length], tr = `transform="translate(0 ${n(down * (1 - k))})"`;
    return `<defs><clipPath id="${u}"><path d="${WL}"/></clipPath></defs>${BACK}${d1}${POOL}${C ? `<g clip-path="url(#${u})"><g ${tr}><g transform="${AT}">${C.art(f)}</g></g></g>${k > 0.1 ? ripple(id) : ""}` : `<path d="M38 121 Q50 125 62 121 M70 117 Q77 120 84 117" fill="none" stroke="${FOAM}" stroke-width="3" stroke-linecap="round"/>`}${LIP}${d2}${C && C.over && k > 0.85 ? `<g transform="${AT}">${C.over(f)}</g>` : ""}`;
  }
  // for the game: one creature in the pool's units; face up | bonk, or hide (the hermit crab tucked in) and shut (the clam)
  const draw = (id, f) => `<g transform="${AT}">${f === "hide" ? hermitIn() : f === "shut" ? clamShut() : LIST[id].art(f)}</g>`;
  return { LIST, draw, hole, BACK, POOL, LIP, DECO, WL, ripple, stone, weed, mussel, S, O };
})();
