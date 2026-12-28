/* Cozy Arcade rooms: the CLOSE-UP hamster, for the hamster visit (room-cottage2-hamster.js), where the hamster is
 * drawn about 236 px wide. Jaime, 2026-12-27: the zoomed-in hamsters were "so plain": they were Hamster Tubes' small
 * game drawing, scaled up. This is its own, richer drawing of the same six hamsters: soft fur tufts along the outline,
 * flat two-tone shading, tufted coat edges, pink inner ears with a fur rim, a cheek pouch, a twinkle in the eye,
 * whiskers, a nose and mouth, tiny pink paws with toes, and each one's own extra, redrawn in more detail.
 *
 * It keeps Hamster Tubes' frame exactly (viewBox -1 -2 62 46, facing right, feet on y 38.3, the eye at 46,20.2), so
 * the bows (bowArt) and everything placed round the hamster line up as before. The small hamsters (the game, the
 * room's shelf, the picker tiles) still use window.ART.hamster unchanged.
 *
 * window.HAMSTER_CLOSEUP.draw(k, st, w) -> an <svg class="ham" viewBox="-1 -2 62 46"> string. k: Hamster Tubes' cast
 * number. st (all optional):
 *   munch  cheeks puffed and chewing (the old snack look)      happy  happy closed eyes
 *   pet    the petting look: squinted eyes, ears folded back, a bigger blush, a tilt into the hand
 *   eat    { food: svg markup about 30 across, its middle at 0 0; bite: 0..4 (each smaller); pouch: 0..3; nib: nibbling now }
 *   fluffy the after-bath look: a big, soft, puffed-out coat, stray wisps, a soap bubble and a sparkle
 *   settle that fluff settling back down (drawn over the normal coat, fading)
 *   still  reduced motion: nothing inside moves
 * House style: flat fills, the warm-brown outline #7a4e32, no gradients, glow or blur. */
(function () {
  "use strict";
  const O = "#7a4e32";
  const f = (x) => +(+x).toFixed(2);
  // the coats: base, shade (the flat second tone), light (top of the back), belly and its shade, the patch colour
  const COAT = {
    golden: { base: "#f6b46a", shade: "#e89d55", light: "#fbc78a", belly: "#fff4e4", bellyS: "#f6e2c8", ear: "#f6b46a", patches: [] },
    orange: { base: "#fffdf8", shade: "#efe5d7", light: "#ffffff", belly: null, ear: "#f6b46a", patch: "#f6b46a", patchS: "#e89d55", patchL: "#fbc78a",
      patches: ["M4 27C6 15 16 6.5 31 6.5C41 6.5 50 10 55 18C51 21.5 46.5 22 43 19.5C38 22.5 30 23.5 22 25.5C14 27.5 9 30 4 34Z"] },
    greyw: { base: "#fffdf8", shade: "#efe5d7", light: "#ffffff", belly: null, ear: "#bfb8c6", patch: "#bfb8c6", patchS: "#a8a0b2", patchL: "#cec8d5",
      patches: ["M4 30C6 14 16 6 32 6C44 6 52 11 54.5 17.5C51.5 22.5 46.5 25 41.5 24.2C34 23.5 24 26.5 4 37Z"] },
    cream: { base: "#f4d6a6", shade: "#e6c08a", light: "#f9e3bd", belly: "#fffdf8", bellyS: "#f1e6d6", ear: "#f4d6a6", patches: [] },
    grey: { base: "#bfb8c6", shade: "#a8a0b2", light: "#cec8d5", belly: "#fffdf8", bellyS: "#efe7dc", ear: "#bfb8c6", patches: [] },
    patch: { base: "#fffdf8", shade: "#efe5d7", light: "#ffffff", belly: null, ear: "#f6b46a", patch: "#f6b46a", patchS: "#e89d55", patchL: "#fbc78a",
      patches: ["M40 20.5a6.2 5.8 0 1 0 12.4 0a6.2 5.8 0 1 0-12.4 0z", "M2 22C8 16 15 17 17 24C19 31 12 36 2 36Z"] },
  };
  const BELLY = "M18 44C20 33 30 27 41 26.5C48 26 53 25 58 22V44Z";
  const PINK = "#ffb8c8", PINK_D = "#f59ab0", PAW = "#ffc7d2", NOSE = "#ff8fa6", BLUSH = "#ffb0c0", RING = "#fffaf2";
  const CAST_FALLBACK = [["smooth", "golden", "sprout"], ["fluffy", "orange", "flower"], ["smooth", "greyw", "glasses"], ["fluffy", "cream", "bow"],
    ["fluffy", "grey", "sprout"], ["smooth", "patch", ""], ["fluffy", "golden", "crumbs"], ["smooth", "orange", "bow"]];
  const castOf = (k) => { const C = (window.ART && window.ART.CAST) || CAST_FALLBACK; return C[((k % C.length) + C.length) % C.length]; };

  // ---------- outlines ----------
  // Hamster Tubes' loaf (a squashed super-ellipse with a flat bottom), sampled as points; sc puffs it up from the feet
  function loafPts(sc = 1, N = 260) {
    const pts = [];
    for (let i = 0; i < N; i++) {
      const t = -0.75 + (i / N) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), e = 2.35;
      const x = 30 + 24 * Math.sign(c) * Math.pow(Math.abs(c), 2 / e), y = Math.min(38, 25 + 15.5 * Math.sign(s) * Math.pow(Math.abs(s), 2 / e));
      pts.push([30 + (x - 30) * sc, 38 - (38 - y) * sc]);
    }
    return pts;
  }
  // (Jaime 2026-12-27: "the fluff goes so far the nose is no longer at the front") the after-bath coat puffs out round
  // the back, the top and the bum, growing from the eye, but not at all at the face: the snout and nose stay the front
  const PUFF = 1.1, AX = 46, AY = 20;
  const puffK = (x) => 1 + (PUFF - 1) * Math.max(0, Math.min(1, (50 - x) / 10));
  const puffPts = () => loafPts().map(([x, y]) => { const k = puffK(x); return [AX + (x - AX) * k, Math.min(38, AY + (y - AY) * k)]; });
  // a little seeded wobble, so the tufts are irregular but the same every time
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const signedArea = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  // walk a closed run of points; where sel(x, y) holds, the edge breaks into soft fur tufts (each a little swept-back
  // flick that bulges out and comes to a soft point). o: { len, h, jit, seed, sweep }
  function tufted(P, sel, o) {
    const n = P.length, cw = signedArea(P) > 0 ? 1 : -1;
    const seg = (i) => Math.hypot(P[(i + 1) % n][0] - P[i][0], P[(i + 1) % n][1] - P[i][1]);
    // start on a plain stretch, so a tuft run never wraps across the start
    let s0 = 0; for (let i = 0; i < n; i++) if (!sel(P[i][0], P[i][1])) { s0 = i; break; }
    const at = (i) => P[(s0 + i) % n];
    let d = `M${f(at(0)[0])} ${f(at(0)[1])}`, i = 0, tn = 0;
    while (i < n) {
      const p = at(i);
      if (sel(p[0], p[1])) {
        const want = o.len * (1 + (rnd(o.seed + tn) - .5) * o.jit);
        let j = i, L = 0;
        while (j < n && L < want) { L += seg((s0 + j) % n); j++; }
        const a = p, b = at(Math.min(j, n));
        const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, tx = dx / m, ty = dy / m;
        const nx = ty * cw, ny = -tx * cw;                       // outward
        const h = o.h * (1 + (rnd(o.seed + tn + 50) - .5) * o.jit), sw = o.sweep == null ? .35 : o.sweep;
        // the tip leans back along the edge (fur lies backwards); two curves: up the front of the tuft, down its back
        const tip = [a[0] + dx * (.62 + sw * .2) + nx * h, a[1] + dy * (.62 + sw * .2) + ny * h];
        // o.round: a soft round puff (the after-bath coat), like a cloud of fluff
        if (o.round) d += `C${f(a[0] + nx * h * 1.1)} ${f(a[1] + ny * h * 1.1)} ${f(b[0] + nx * h * 1.25 + tx * m * .1)} ${f(b[1] + ny * h * 1.25 + ty * m * .1)} ${f(b[0])} ${f(b[1])}`;
        // round up the front, a soft point at the tip, then a quick dip back in (a cusp reads as fur, not lace)
        else d += `C${f(a[0] + nx * h * .75)} ${f(a[1] + ny * h * .75)} ${f(tip[0] - tx * m * .3 - nx * h * .08)} ${f(tip[1] - ty * m * .3 - ny * h * .08)} ${f(tip[0])} ${f(tip[1])}` +
          `C${f(tip[0] - nx * h * .45 + tx * m * .02)} ${f(tip[1] - ny * h * .45 + ty * m * .02)} ${f(b[0] + nx * h * .15 - tx * m * .08)} ${f(b[1] + ny * h * .15 - ty * m * .08)} ${f(b[0])} ${f(b[1])}`;
        i = j; tn++;
      } else { i++; const q = at(Math.min(i, n) % n); d += `L${f(q[0])} ${f(q[1])}`; }
    }
    return d + "Z";
  }
  // any path drawn as points (for the coat patches and the belly), sampled once through the page
  const SAMPLED = {};
  function sample(d, step = .35) {
    if (SAMPLED[d]) return SAMPLED[d];
    const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    p.setAttribute("d", d); svg.appendChild(p); document.body.appendChild(svg);
    const L = p.getTotalLength(), pts = [];
    for (let s = 0; s < L; s += step) { const q = p.getPointAtLength(s); pts.push([q.x, q.y]); }
    svg.remove();
    return (SAMPLED[d] = pts);
  }
  const OUT = {};
  function bodyPath(style, puff) {
    const key = style + (puff ? "p" : "");
    if (OUT[key]) return OUT[key];
    let d;
    if (puff) d = tufted(puffPts(), (x, y) => y < 37.85 && x < 46.5, { len: 3.8, h: 1.25, jit: .9, seed: 7, round: true });
    else if (style === "fluffy") d = tufted(loafPts(), (x, y) => y < 37.6 && (x < 44 || (x > 48 && y > 29 && y < 35)), { len: 5, h: 1.1, jit: .5, seed: 3, round: true });
    // smooth coats: a few small tufts, on the chest, at the bum and one on the crown
    else d = tufted(loafPts(), (x, y) => (x < 9 && y > 19 && y < 35) || (x > 23 && x < 29 && y < 12), { len: 2.7, h: .8, jit: .3, seed: 11 });
    return (OUT[key] = d);
  }
  const edgeOf = (d, len = 2.4, h = .85, seed = 1, round = false) => { const k = d + len + h; return OUT[k] || (OUT[k] = tufted(sample(d), () => true, { len, h, jit: .5, seed, sweep: .6, round })); };

  // ---------- the parts ----------
  const st2 = (w) => `stroke="${O}" stroke-width="${f(w)}" stroke-linejoin="round" stroke-linecap="round"`;
  // an ear: a soft cup with a little tuft on top, the pink inside, a fur rim; folded lies it flat back along the head
  function ear(cx, cy, r, coat, sf, folded) {
    if (folded) return `<g transform="translate(${cx - 1.5} ${cy - .5}) rotate(-20)"><g class="${ANIM ? "hcu-earin" : ""}"><ellipse rx="${f(r * 1.08)}" ry="${f(r * .58)}" fill="${coat.ear}" ${st2(sf)}/>` +
      `<ellipse cx="${f(r * .12)}" cy="${f(r * .05)}" rx="${f(r * .66)}" ry="${f(r * .26)}" fill="${PINK}"/></g></g>`;
    const d = `M${f(cx - r * .95)} ${f(cy + r * .55)}C${f(cx - r * 1.25)} ${f(cy - r * .55)} ${f(cx - r * .55)} ${f(cy - r * 1.12)} ${f(cx + r * .05)} ${f(cy - r * 1.02)}` +
      `C${f(cx + r * .2)} ${f(cy - r * 1.3)} ${f(cx + r * .45)} ${f(cy - r * 1.18)} ${f(cx + r * .42)} ${f(cy - r * .98)}` +
      `C${f(cx + r * 1.2)} ${f(cy - r * .62)} ${f(cx + r * 1.25)} ${f(cy + r * .45)} ${f(cx + r * .85)} ${f(cy + r * .8)}` +
      `C${f(cx + r * .4)} ${f(cy + r * 1.25)} ${f(cx - r * .6)} ${f(cy + r * 1.15)} ${f(cx - r * .95)} ${f(cy + r * .55)}Z`;
    const ix = cx + r * .12, iy = cy + r * .05;
    return `<path d="${d}" fill="${coat.ear}"/><path d="${d.replace(/C[^C]*Z$/, "")}" fill="none" ${st2(sf)}/>` +
      `<ellipse cx="${f(ix)}" cy="${f(iy)}" rx="${f(r * .56)}" ry="${f(r * .64)}" fill="${PINK}"/>` +
      `<path d="M${f(ix - r * .32)} ${f(iy + r * .48)}C${f(ix - r * .1)} ${f(iy + r * .05)} ${f(ix + r * .05)} ${f(iy - r * .2)} ${f(ix + r * .08)} ${f(iy - r * .5)}" fill="none" stroke="${PINK_D}" stroke-width="${f(sf * .7)}" stroke-linecap="round"/>` +
      // the fur rim: one pale curve of fur along the inside edge
      `<path d="M${f(ix - r * .46)} ${f(iy + r * .3)}C${f(ix - r * .56)} ${f(iy - r * .1)} ${f(ix - r * .4)} ${f(iy - r * .42)} ${f(ix - r * .12)} ${f(iy - r * .56)}" fill="none" stroke="#fffaf2" stroke-width="${f(sf * .8)}" stroke-linecap="round"/>`;
  }
  // a paw with toes, its middle at x, y (s scales it); side: the toes face right
  const paw = (x, y, s, sf) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` +
    `<path d="M-2.7 .5C-2.8-.9-1.2-1.45.4-1.4C1.5-1.4 2.1-1.15 2.4-.7C3-.75 3.2.15 2.7.45C3.15.75 2.85 1.45 2.2 1.35C1.6 1.5-1.2 1.6-1.9 1.35C-2.4 1.2-2.7.95-2.7.5Z" fill="${PAW}" ${st2(sf / s)}/>` +
    `<path d="M1.75-.55L1.35-.1M1.9.6L1.4.55" fill="none" stroke="${O}" stroke-width="${f(sf * .55 / s)}" stroke-linecap="round"/><ellipse cx="-.5" cy=".25" rx=".75" ry=".42" fill="${PINK_D}"/></g>`;
  // a small hand (front paw), seen from the side, fingers curled forward
  const hand = (x, y, s, sf, rot = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})">` +
    `<path d="M-1.3-.9C-.4-1.5 1.1-1.4 1.6-.6C2.1-.5 2.2.3 1.75.45C2 .85 1.55 1.35 1 1.15C.2 1.5-1 1.3-1.45.6C-1.75.1-1.7-.6-1.3-.9Z" fill="${PAW}" ${st2(sf / s)}/>` +
    `<path d="M1.6-.1L1.05-.05M1.25.75L.8.55" fill="none" stroke="${O}" stroke-width="${f(sf * .5 / s)}" stroke-linecap="round"/></g>`;
  const cr2 = (x, y, r, c, sf) => `<path d="M${f(x)} ${f(y)}l.9-.3l.3.8l-.8.35z" transform="rotate(${r} ${f(x + .5)} ${f(y + .2)})" fill="${c || "#f0c784"}" ${st2(sf * .5)}/>`;
  // a four-point sparkle
  const sparkle = (x, y, r, sf) => `<path d="M${x} ${f(y - r)}C${f(x + r * .14)} ${f(y - r * .2)} ${f(x + r * .2)} ${f(y - r * .14)} ${f(x + r)} ${y}C${f(x + r * .2)} ${f(y + r * .14)} ${f(x + r * .14)} ${f(y + r * .2)} ${x} ${f(y + r)}C${f(x - r * .14)} ${f(y + r * .2)} ${f(x - r * .2)} ${f(y + r * .14)} ${f(x - r)} ${y}C${f(x - r * .2)} ${f(y - r * .14)} ${f(x - r * .14)} ${f(y - r * .2)} ${x} ${f(y - r)}Z" fill="#fff3c4" ${st2(sf)}/>`;
  const bubble = (x, y, r, sf) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8f2ee" ${st2(sf)}/><path d="M${f(x - r * .55)} ${f(y - r * .05)}A${f(r * .55)} ${f(r * .55)} 0 0 1 ${f(x - r * .05)} ${f(y - r * .55)}" fill="none" stroke="#ffffff" stroke-width="${f(sf * 1.1)}" stroke-linecap="round"/>`;

  // each hamster's own extra, redrawn richer (same places as Hamster Tubes' extra())
  function extra(kind, sf) {
    const s = st2(sf), s7 = st2(sf * .75);
    switch (kind) {
      // (Jaime 2026-12-28: "too high, not touching his head") moved down so the stem grows out of the top of his head
      case "sprout": return { front: `<g transform="translate(0 2.1)">` +
        `<path d="M46 11C46 7.6 46.4 5.4 47.4 4" fill="none" ${st2(sf * 1.9)}/><path d="M46 11C46 7.6 46.4 5.4 47.4 4" fill="none" stroke="#86c46e" stroke-width="${f(sf * .8)}" stroke-linecap="round"/>` +
        `<path d="M47.4 4.4C44.4 1.9 40.9 2.7 40.4 5.1C42.9 6.5 45.8 6.3 47.4 4.4Z" fill="#9bd583" ${s}/><path d="M47.4 4.4C45 4.9 42.6 4.9 40.4 5.1C42.9 6.5 45.8 6.3 47.4 4.4Z" fill="#7cc46a"/>` +
        `<path d="M46.9 4.5C45.2 4.3 43.4 4.4 41.6 4.9" fill="none" stroke="#5e9e52" stroke-width="${f(sf * .55)}" stroke-linecap="round"/>` +
        `<path d="M47.4 4.5C48.6 1.5 52 .7 53.6 2.5C52.2 4.9 49.6 5.7 47.4 4.5Z" fill="#7cc46a" ${s}/><path d="M47.4 4.5C49.4 3.6 51.4 2.9 53.6 2.5C52.2 4.9 49.6 5.7 47.4 4.5Z" fill="#62ab55"/>` +
        `<path d="M47.9 4.2C49.5 3.2 51.2 2.6 52.8 2.5" fill="none" stroke="#4f8e45" stroke-width="${f(sf * .55)}" stroke-linecap="round"/>` +
        `<path d="M47.4 4.4C44.4 1.9 40.9 2.7 40.4 5.1C42.9 6.5 45.8 6.3 47.4 4.4ZM47.4 4.5C48.6 1.5 52 .7 53.6 2.5C52.2 4.9 49.6 5.7 47.4 4.5Z" fill="none" ${s}/></g>` };
      // (Jaime 2026-12-28) Blossom's flower sits where Crumbs' sunflower does: on top of the head, in front of the ear
      case "flower": {
        const pet = [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a} 44.4 10.4)"><ellipse cx="44.4" cy="8.3" rx="1.55" ry="1.9" fill="#ffc0d6" ${s7}/><path d="M44.4 9.4V7.7" stroke="#f59ab8" stroke-width="${f(sf * .5)}" stroke-linecap="round"/></g>`).join("");
        return { front: `<g>${pet}</g><circle cx="44.4" cy="10.4" r="1.25" fill="#ffd166" ${st2(sf * .7)}/><circle cx="44" cy="10.1" r=".35" fill="#fff3c4"/><circle cx="44.8" cy="10.8" r=".22" fill="#e8a33a"/>` };
      }
      case "glasses": return { front:
        `<circle cx="46" cy="20.5" r="4.2" fill="none" stroke="${O}" stroke-width="${f(sf * 1.5)}"/><circle cx="46" cy="20.5" r="4.2" fill="none" stroke="#a06a44" stroke-width="${f(sf * .45)}"/>` +
        `<path d="M43.1 18.6L44.2 17.4M43.4 20.4L45.6 18" fill="none" stroke="#ffffff" stroke-width="${f(sf * .6)}" stroke-linecap="round"/>` +
        `<path d="M41.8 19.6L37.6 16.6" fill="none" ${st2(sf * 1.05)}/><circle cx="41.8" cy="19.6" r=".45" fill="${O}"/>` };
      case "bow": return {
        band: `<path d="M23.6 0C23.2 14 24.4 28 22.8 44H28C29.6 28 28.6 14 28.8 0Z" fill="#ff9fb3"/><path d="M27.6 0C27.4 14 28.4 28 26.8 44H28C29.6 28 28.6 14 28.8 0Z" fill="#f2869d"/><path d="M23.6 0C23.2 14 24.4 28 22.8 44M28 44C29.6 28 28.6 14 28.8 0" fill="none" stroke="#e8768f" stroke-width="${f(sf * .5)}"/><path d="M23.1 33.6C24.8 34.4 26.8 34.4 28.6 33.4" fill="none" stroke="#e8768f" stroke-width="${f(sf * .5)}" stroke-linecap="round"/>`,
        front: `<path d="M25.4 9.4L22.6 14.6L24 14.1L24.4 15.6L26.4 10M27 9.4L29.8 14.6L28.4 14.1L28 15.6L26 10" fill="#ff9fb3" ${s}/>` +
          `<path d="M26.2 8.6C22.6 4.4 17.6 4.6 18 7.6C18.3 10.2 22.8 10.6 26.2 8.6Z" fill="#ff9fb3" ${s}/><path d="M26.2 8.6C29.8 4.4 34.8 4.6 34.4 7.6C34.1 10.2 29.6 10.6 26.2 8.6Z" fill="#ff9fb3" ${s}/>` +
          `<path d="M24.8 8.5C22.6 6.4 20.2 6.1 19.6 7.6C21.2 8.9 23 9 24.8 8.5ZM27.6 8.5C29.8 6.4 32.2 6.1 32.8 7.6C31.2 8.9 29.4 9 27.6 8.5Z" fill="#f2869d"/>` +
          `<path d="M20 6.4C20.8 5.7 21.8 5.6 22.6 5.9M32.3 6.4C31.6 5.7 30.6 5.6 29.8 5.9" fill="none" stroke="#ffd0db" stroke-width="${f(sf * .65)}" stroke-linecap="round"/>` +
          `<circle cx="26.2" cy="8.8" r="1.75" fill="#ff8fa6" ${s}/><circle cx="25.8" cy="8.3" r=".45" fill="#ffd0db"/>` };
      case "crumbs": {
        // the sunflower on his head (two rings of petals, a seedy middle) and two crumbs stuck on his cheek
        const ring = (n, a0, rx, ry, c) => Array.from({ length: n }, (_, i) => `<ellipse cx="44.4" cy="${f(10.4 - 3.46)}" rx="${rx}" ry="${ry}" transform="rotate(${a0 + i * 360 / n} 44.4 10.4)" fill="${c}" ${st2(sf * .7)}/>`).join("");
        const seeds = [[-.8, -.6], [.6, -.8], [-1, .5], [.2, .2], [1.1, .5], [-.2, 1.2], [.9, -.1]].map(([dx, dy]) => `<circle cx="${f(44.4 + dx)}" cy="${f(10.4 + dy)}" r=".26" fill="#5e3a22"/>`).join("");
        return { front: `<g>${ring(10, 18, 1.25, 1.85, "#f2b52a")}${ring(10, 0, 1.39, 2.05, "#ffd23f")}` +
          Array.from({ length: 10 }, (_, i) => `<path d="M44.4 ${f(7.4)}V${f(6.2)}" transform="rotate(${i * 36} 44.4 10.4)" stroke="#f2b52a" stroke-width="${f(sf * .55)}" stroke-linecap="round"/>`).join("") +
          `<circle cx="44.4" cy="10.4" r="2.05" fill="#8a5a3a" ${st2(sf * .7)}/>${seeds}<circle cx="43.7" cy="9.7" r=".45" fill="#b98050"/></g>` +
          `<g transform="translate(.5 .45)"><g stroke="${O}" stroke-width="${f(sf * .6)}" stroke-linejoin="round"><path d="M48.4 27.2l3.38-1.17l1.04 2.99l-3.25 1.04z" fill="#f0c784"/><circle cx="45.2" cy="28.4" r="1.5" fill="#f0c784"/></g>` +
          `<circle cx="50.2" cy="27.6" r=".28" fill="#c99a52"/><circle cx="51.3" cy="28.3" r=".24" fill="#c99a52"/><circle cx="44.8" cy="28" r=".25" fill="#c99a52"/></g>` };
      }
      default: return {};
    }
  }

  // ---------- moves (inside the hamster; with reduced motion none of these classes is used) ----------
  const CSS = `
.hcu-nib { animation: hcu-nib .17s ease-in-out infinite alternate; }
@keyframes hcu-nib { from { transform: none; } to { transform: translate(-.7px, -.45px) rotate(-4deg); } }
.hcu-jaw { transform-box: fill-box; transform-origin: 50% 0; animation: hcu-jaw .17s ease-in-out infinite alternate; }
@keyframes hcu-jaw { from { transform: none; } to { transform: scale(1, .3); } }
.hcu-crumb { animation: hcu-crumb .55s cubic-bezier(.5,0,.9,.6) both; }
@keyframes hcu-crumb { from { transform: none; } to { transform: translate(var(--dx), var(--dy)); } }
.hcu-tilt { transform-origin: 53px 25px; animation: hcu-tilt 2.2s ease-in-out both; }
@keyframes hcu-tilt { 0% { transform: none; } 18%, 72% { transform: rotate(-5deg); } 40% { transform: rotate(-3deg); } 56% { transform: rotate(-6deg); } 100% { transform: none; } }
.hcu-earin { transform-box: fill-box; transform-origin: 70% 60%; animation: hcu-earin 1.6s ease-in-out both; }
@keyframes hcu-earin { 0% { transform: rotate(32deg) scale(.9, 1.2); } 20% { transform: none; } 40% { transform: rotate(-10deg); } 60% { transform: none; } 80% { transform: rotate(-8deg); } 100% { transform: none; } }
.hcu-settle { transform-origin: 46px 38px; animation: hcu-settle .9s ease-in both; }
@keyframes hcu-settle { 0% { transform: none; opacity: 1; } 75% { transform: scale(.925); opacity: 1; } 100% { transform: scale(.915); opacity: 0; } }
.hcu-wisp { animation: hcu-wisp 1.6s ease-in-out infinite alternate; }
@keyframes hcu-wisp { from { transform: none; } to { transform: translate(.6px, -.7px); } }
.hcu-tw { transform-box: fill-box; transform-origin: 50% 50%; animation: hcu-tw 1.2s ease-in-out infinite alternate; }
@keyframes hcu-tw { from { transform: scale(.7); } to { transform: scale(1.1); } }
@media (prefers-reduced-motion: reduce) { .hcu-nib, .hcu-jaw, .hcu-crumb, .hcu-tilt, .hcu-earin, .hcu-settle, .hcu-wisp, .hcu-tw { animation: none; } .hcu-settle { opacity: 0; } }
`;
  function css() {
    if (document.getElementById("hcu-css")) return;
    const el = document.createElement("style"); el.id = "hcu-css"; el.textContent = CSS; document.head.appendChild(el);
  }

  let uid = 0, ANIM = true;
  // the coat inside one outline: base, flat shading, patches and belly with tufted edges, fur strokes; sc grows the
  // inside to fill a puffed outline (from the eye, so the face stays put)
  function coatLayer(d, coat, coatKey, id, sc, sf, puff) {
    const T = sc === 1 ? "" : ` transform="translate(${AX} ${AY}) scale(${sc}) translate(${-AX} ${-AY})"`;
    let s = `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${coat.base}"/><g clip-path="url(#${id})"><g${T}>`;
    // the base's own two tones: light along the top of the back, shade low on the back and bum
    s += `<path d="M10 15C16 8.6 26 6.2 36 7.2C30 8.6 22 10.6 15.5 15.6C13 17.4 11 17.2 10 15Z" fill="${coat.light}"/>`;
    s += `<path d="M-2 21C2 30 9 36.6 20 38.6C28 40 40 40 60 39V46H-2Z" fill="${coat.shade}"/>`;
    for (const pd of coat.patches) {
      const pe = edgeOf(pd, 3.6, .55, pd.length, true);
      s += `<path d="${pe}" fill="${coat.patch}"/>`;
      // the patch's own shade (low and back) and light (along the top)
      s += `<g clip-path="url(#${id}p${pd.length})"><path d="M-2 26C6 33 14 35 24 35.4L-2 46Z" fill="${coat.patchS}"/><path d="M12 12.6C18 8.4 27 7.2 35 8C28 9.4 21 11.4 15.4 15C13.6 16 12.2 14.4 12 12.6Z" fill="${coat.patchL}"/></g>` +
        `<defs><clipPath id="${id}p${pd.length}"><path d="${pe}"/></clipPath></defs>`;
    }
    if (coat.belly) {
      const be = edgeOf(BELLY, 4.6, .75, 5, true);
      s += `<path d="${be}" fill="${coat.belly}"/><g clip-path="url(#${id}b)"><path d="M14 46C20 39 30 37.4 44 37.6C50 37.6 56 37 62 36V46Z" fill="${coat.bellyS}"/></g><defs><clipPath id="${id}b"><path d="${be}"/></clipPath></defs>`;
    } else {
      // white-coated: a soft shade under the chin and chest so the front is not one flat sheet
      s += `<path d="M36 46C38 39 44 35.2 52 34.4C55 34 58 33 62 31V46Z" fill="${coat.shade}"/>`;
    }
    // fur strokes: short swept-back flicks on the back and the bum, a darker tone of whatever they sit on
    const flicks = puff
      ? [[9, 18, 30], [14, 13, 18], [21, 10, 6], [29, 9, -4], [6, 26, 52], [12, 24, 36], [19, 18, 20], [27, 15, 8], [35, 14, -6], [9, 32, 70], [40, 11.5, -12]]
      : [[10, 19, 34], [15.5, 14, 20], [22, 11, 8], [7.4, 27, 56], [13, 25, 40], [20, 19.5, 24], [28, 14.5, 10]];
    const fc = coat.patches.length && coatKey !== "patch" ? coat.patchS : coat.shade;
    s += flicks.map(([x, y, r]) => `<path d="M${x} ${y}c-.9 .5-1.7 1.4-2 2.6" transform="rotate(${r - 20} ${x} ${y})" fill="none" stroke="${fc}" stroke-width="${f(sf * .7)}" stroke-linecap="round"/>`).join("");
    return s + `</g></g>`;
  }

  // the whole close-up hamster
  function draw(k, st = {}, w = 236) {
    css();
    const [style, coatKey, kind] = castOf(k), coat = COAT[coatKey], id = "hcu" + (++uid);
    const sw = f(2.5 * 62 / Math.max(60, w)), sf = f(sw * .75), anim = !st.still;
    ANIM = anim;
    const x = extra(kind, sf), pet = !!st.pet, eat = st.eat || null;
    const pouch = eat ? (eat.pouch || 0) : st.munch ? 2 : 0;
    const puff = !!st.fluffy;
    const d = bodyPath(style, false), dp = puff || st.settle ? bodyPath(style, true) : null;
    let s = `<svg class="ham" viewBox="-1 -2 62 46" aria-hidden="true">`;
    s += `<ellipse cx="30" cy="40.4" rx="${puff ? 24 : 22}" ry="2" fill="rgba(0,0,0,.08)"/>`;
    // ears behind: the far ear (and, petting, both lie back)
    s += ear(34.6, 9.4 + (puff ? -.6 : 0), 2.7, coat, sf, pet);
    // the coat
    const band = x.band ? `<g clip-path="url(#${id}c)">${x.band}</g>` : "";
    if (puff) s += coatLayer(dp, coat, coatKey, id + "c", 1.1, sf, true) + band + `<path d="${dp}" fill="none" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    else s += coatLayer(d, coat, coatKey, id + "c", 1, sf, false) + band + `<path d="${d}" fill="none" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    // the fluff settling back down: the puffed coat over the normal one, fading as it shrinks
    if (st.settle && !puff && anim) s += `<g class="hcu-settle">${coatLayer(dp, coat, coatKey, id + "s", 1.1, sf, true)}${x.band ? `<g clip-path="url(#${id}s)">${x.band}</g>` : ""}<path d="${dp}" fill="none" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/></g>`;
    // the legs are Hamster Tubes' own: a back foot and a front foot, both on the floor. When it eats, the front foot
    // comes up off the floor to hold the snack (never both: the side-on hamster shows one front paw)
    const holding = !!(eat && eat.food);
    s += paw(15, 38.3, 1, sf) + (holding ? "" : paw(45, 38.3, 1, sf));
    s += x.mid || "";
    // the face: ears, eye, cheek, nose, mouth, whiskers (it tilts into your hand when petted)
    let face = ear(39.4, 10.9 + (puff ? -.6 : 0), 3, coat, sf, pet);
    // happy and petted eyes: ONE soft ^ arc per eye (Jaime 2026-12-27: "probably 1 line for the eye is good, not 2")
    if (pet || st.happy) {
      face += `<g class="ey"><path d="M43.6 21.2Q46 17.8 48.4 21.2" fill="none" stroke="${O}" stroke-width="${f(sf * 1.25)}" stroke-linecap="round"/></g>`;
    } else {
      face += `<g class="ey"><ellipse cx="46" cy="20.2" rx="2.26" ry="3.67" fill="${RING}"/><ellipse cx="46" cy="20.2" rx="1.5" ry="2.93" fill="${O}"/>` +
        `<path d="M44.62 21.3C44.9 22.5 45.4 23.1 46 23.1C46.6 23.1 47.1 22.5 47.38 21.3C47 21.9 46.5 22.15 46 22.15C45.5 22.15 45 21.9 44.62 21.3Z" fill="#a8744c"/>` +
        `<circle cx="46.6" cy="18.95" r=".66" fill="${RING}"/><circle cx="45.45" cy="21.15" r=".3" fill="${RING}"/></g>`;
    }
    // the cheek: always the same spot (below the eye, a touch behind it), in every state. A full cheek pouch (munching,
    // eating) grows from that same spot: a rounder, fuller blush with a little shine. No outline (Jaime
    // 2026-12-27: the outlined half-circle under the cheek read as a second mouth)
    const CX = 46.4, CY = 26.9;
    const pr = [0, 1.16, 1.3, 1.44][Math.min(3, pouch)];
    if (pr) {
      face += `<g class="ck"><ellipse cx="${CX}" cy="${f(CY + .25)}" rx="${f(2.9 * pr)}" ry="${f(1.85 * pr)}" fill="${BLUSH}"/>` +
        `<ellipse cx="${f(CX - .9 * pr)}" cy="${f(CY - .75 * pr)}" rx="${f(.75 * pr)}" ry="${f(.4 * pr)}" fill="#ffffff" opacity=".8"/></g>`;
    }
    else face += `<g class="ck"><ellipse cx="${CX}" cy="${CY}" rx="${pet ? 3.3 : 2.9}" ry="${pet ? 2.05 : 1.85}" fill="${BLUSH}"/></g>`;
    if (pet) face += `<path d="M${f(CX - 1.6)} ${f(CY - .6)}l-.45 .95M${CX} ${f(CY - .7)}l-.45 .95M${f(CX + 1.6)} ${f(CY - .6)}l-.45 .95" fill="none" stroke="#f08aa0" stroke-width="${f(sf * .6)}" stroke-linecap="round"/>`;
    // whiskers (Jaime 2026-12-27/28: "on backwards", "they need to be basically flipped"): rooted on the snout, just
    // under and behind the nose, they sweep BACK over the muzzle toward the cheek, fanning up and down a little
    face += `<path d="M52.6 24.7C51.4 24 50.1 23.4 48.7 23.1M52.7 25.35C51.4 25.2 49.9 25.2 48.3 25.4M52.6 26C51.4 26.7 50.2 27.4 48.8 28.1" fill="none" stroke="#8a5c3e" stroke-width="${f(sf * .55)}" stroke-linecap="round"/>`;
    // the nose at the very front, then ONE small mouth under it
    face += `<path d="M51.8 23.1C51.9 22.2 54.4 22.1 54.5 23C54.6 23.9 53.6 24.7 53.2 24.75C52.8 24.7 51.75 24 51.8 23.1Z" fill="${NOSE}" ${st2(sf * .6)}/><ellipse cx="52.8" cy="22.85" rx=".45" ry=".28" fill="#ffd0db"/>`;
    const nib = eat && eat.nib && eat.food;
    // nibbling: the little mouth opens on the snack, a front tooth showing
    if (nib) face += `<path d="M53.2 24.75V25.3" stroke="${O}" stroke-width="${f(sf * .6)}" stroke-linecap="round"/><g class="${anim ? "hcu-jaw" : ""}"><path d="M52.1 25.4C52.3 26.5 53.4 26.7 53.9 25.5Z" fill="#c9607a" ${st2(sf * .6)}/><rect x="52.75" y="25.35" width=".8" height=".8" rx=".2" fill="#fffaf2" ${st2(sf * .35)}/></g>`;
    // a small "w" under the nose (a touch rounder when happy)
    else face += `<path d="M53.2 24.75V25.45M53.2 25.45C52.95 ${pet || st.happy ? 26.35 : 26.1} 52.45 ${pet || st.happy ? 26.4 : 26.2} 52.05 25.95M53.2 25.45C53.45 ${pet || st.happy ? 26.35 : 26.1} 53.95 ${pet || st.happy ? 26.4 : 26.2} 54.3 25.95" fill="none" stroke="${O}" stroke-width="${f(sf * .65)}" stroke-linecap="round"/>`;
    s += `<g class="${pet && anim ? "hcu-tilt" : ""}">${face}${x.front || ""}</g>`;
    // eating: the front paw up holding the food (a nibbling group, the food bite by bite smaller)
    if (eat && eat.food) {
      const fk = f(.32 * [1, .8, .62, .44, .3][Math.min(4, eat.bite || 0)]);
      s += `<g class="${nib && anim ? "hcu-nib" : ""}" style="transform-origin:53px 32px">` +
        `<g transform="translate(56.2 28.2) scale(${fk})">${eat.food}</g>` +
        // the one front paw, come up off the floor to the chest, curled round the snack's bottom
        hand(55, 30.7, 1.35, sf, -70) + `</g>`;
      // crumbs: a few falling from the bite (with less motion they are simply on the floor)
      const cr = (x, y, r = 0) => `<path d="M${f(x)} ${f(y)}l.9-.3l.3.8l-.8.35z" transform="rotate(${r} ${f(x + .5)} ${f(y + .2)})" fill="${eat.crumbC || "#f0c784"}" ${st2(sf * .5)}/>`;
      if (eat.crumbs && anim) s += [[-2, 7.4, 0], [1.4, 7.8, .1], [3, 7.2, .2]].slice(0, eat.crumbs).map(([dx, dy, dl], i) =>
        `<g class="hcu-crumb" style="--dx:${dx}px;--dy:${dy}px;animation-delay:${dl}s">${cr(55.4 + i * .8, 31)}</g>`).join("");
    }
    // the crumbs that have landed
    if (eat && eat.floor) s += [[52.8, 38.3, 0], [56.6, 38.5, 40], [58.8, 38.1, 80], [51, 38.7, 20], [55, 38.9, 60]].slice(0, eat.floor).map(([x, y, r]) => cr2(x, y, r, eat.crumbC, sf)).join("");
    // fresh from the bath: stray wisps, a soap bubble or two and a sparkle
    if (puff) {
      s += bubble(4.2, 6.4, 1.6, sf * .8) + bubble(1.6, 2.6, .9, sf * .7) + bubble(58.4, 13.6, 1.2, sf * .8);
      s += `<g class="${anim ? "hcu-tw" : ""}">${sparkle(52.4, 7.4, 1.9, sf * .7)}</g><g class="${anim ? "hcu-tw" : ""}" style="animation-delay:.6s">${sparkle(18.6, 1.4, 1.3, sf * .6)}</g>`;
    }
    return s + `</svg>`;
  }

  window.HAMSTER_CLOSEUP = { draw, COAT };
})();
