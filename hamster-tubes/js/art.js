// Hamster Tubes art: every picture in the game is drawn here, so a new look drops in by replacing
// this one file (and the colour variables at the top of css/style.css).
// House style: flat fills, one warm-brown outline (#7a4e32), pink cheeks, no gloss. The big hamster has the house
// tall-oval eye on a cream ring with a small highlight; the tiny ones in the houses keep dot eyes.
// Outlines are given in screen pixels: `px` is how wide the 40-unit picture shows on screen,
// so pieces stay 2 px and characters 2.5 px at every board size.
window.ART = (() => {
  "use strict";
  const NAME = "Hamster Tubes";                    // the game's display name, used everywhere
  const TAG = "a tube-turning puzzle";
  const O = "#7a4e32";
  const C = {
    tube: "#ffffff", ring: "#c9d7ec",              // a tube not joined to the bowl yet: clear plastic
    tubeLit: "#ffd89a", ringLit: "#f4ad62",        // joined up: a warm honey tint
    fur: "#f6b46a", cream: "#fff4e4", pink: "#ffb8c8", blush: "#ffb0c0", nose: "#ff8fa6",
    door: "#c98d62",
    bowl: "#8fd3b6", bowlRim: "#bfe9d4", seeds: "#f3d29a", seed: "#9b7a63",
  };
  const HOUSES = ["#ffc9d4", "#c8ecd7", "#ddd0f7", "#ffe6a3", "#cfe3ff"];
  const W = 13;                                    // tube width, in 40-unit tile space
  const MID = [[20, 0], [40, 20], [20, 40], [0, 20]];
  const f = (x) => +x.toFixed(2);
  const sw = (screenPx, px) => f(screenPx * 40 / Math.max(12, px));   // a screen width in tile units

  // ---------- the tubes (glow-up 2026-12-31): glossy plastic with a light stripe and a shade side, screw-ring clips
  // where a tube meets the next tile, and a moulded hub where three or four tubes meet. Light from the top-left. ----------
  const T = { body: "#f3f7fc", hi: "#fffdf8", sh: "#d5e2f1", ring: "#c9d7ec", ringHi: "#e6eef9", screw: "#9fb3cf" };
  const L = { body: "#ffd89a", hi: "#fff2d2", sh: "#f2b866", ring: "#f4ad62", ringHi: "#ffd08f", screw: "#c98238" };
  // the arms of one tile: a corner bends round in a quarter circle about the shared tile corner
  function armsG(mask) {
    const d = [0, 1, 2, 3].filter((k) => mask & (1 << k));
    if (d.length === 2 && (d[1] - d[0]) % 2 === 1) {
      const [a, b] = d, pa = MID[a], pb = MID[b];
      const cx = pa[0] === 20 ? pb[0] : pa[0], cy = pa[1] === 20 ? pb[1] : pa[1];
      const cross = (pa[0] - cx) * (pb[1] - cy) - (pa[1] - cy) * (pb[0] - cx);
      return { bend: { cx, cy, sweep: cross > 0 ? 1 : 0, pa, pb }, d };
    }
    return { d };
  }
  // a stripe running along the tube, `off` units from its centre line (negative = towards the light, up/left)
  function stripe(mask, off, col, w) {
    const a = armsG(mask);
    if (a.bend) {
      const { cx, cy, sweep, pa, pb } = a.bend;
      // light comes from the top-left: on a bend round the bottom-right corner the outside faces the light
      const out = (cx + cy) >= 40 ? -1 : 1, r = 20 + off * out;
      const p = (q) => [f(cx + (q[0] - cx) * r / 20), f(cy + (q[1] - cy) * r / 20)];
      const A = p(pa), B = p(pb);
      return `<path d="M${A[0]} ${A[1]} A${f(r)} ${f(r)} 0 0 ${sweep} ${B[0]} ${B[1]}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="butt"/>`;
    }
    let s = "";
    for (const k of a.d) {
      const horiz = k % 2 === 1, e = MID[k];
      const x1 = horiz ? 20 : 20 + off, y1 = horiz ? 20 + off : 20, x2 = horiz ? e[0] : e[0] + off, y2 = horiz ? e[1] + off : e[1];
      s += `<path d="M${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)}" stroke="${col}" stroke-width="${w}" stroke-linecap="${a.d.length === 1 ? "round" : "butt"}"/>`;
    }
    return s;
  }
  function tubes(mask, lit, px) {
    const w = sw(1.5, px), C = lit ? L : T, a = armsG(mask);
    const p = a.bend ? `M${a.bend.pa[0]} ${a.bend.pa[1]} A20 20 0 0 ${a.bend.sweep} ${a.bend.pb[0]} ${a.bend.pb[1]}` : a.d.map((k) => `M20 20 L${MID[k][0]} ${MID[k][1]}`).join(" ");
    let s = `<g class="tb">`;
    s += `<path d="${p}" fill="none" stroke="${O}" stroke-width="${f(W + 2 * w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="${p}" fill="none" stroke="${C.body}" stroke-width="${W}" stroke-linecap="round" stroke-linejoin="round"/>`;
    // shade side (bottom/right), then the shine stripe and a thin second glint (top/left)
    s += stripe(mask, 3.9, C.sh, 3.4) + stripe(mask, -3.1, C.hi, 2.4) + stripe(mask, -0.6, C.hi, 0.7);
    // a hub where three or four tubes meet: a moulded junction box with its own shine
    if (!a.bend && a.d.length >= 3) {
      s += `<rect x="11.2" y="11.2" width="17.6" height="17.6" rx="5" fill="${C.body}" stroke="${O}" stroke-width="${w}"/>` +
        `<path d="M14 23.5 V15.6 Q14 14 15.6 14 H23.5" fill="none" stroke="${C.hi}" stroke-width="1.9" stroke-linecap="round"/>` +
        `<path d="M26 16.5 V24.4 Q26 26 24.4 26 H16.5" fill="none" stroke="${C.sh}" stroke-width="1.9" stroke-linecap="round"/>` +
        `<circle cx="20" cy="20" r="2.1" fill="${C.ring}" stroke="${O}" stroke-width="${f(w * .7)}"/>`;
    }
    // screw-ring clips where a tube meets the next tile: a ring with a lit band and two screw heads
    for (let k = 0; k < 4; k++) {
      if (!(mask & (1 << k))) continue;
      const along = k % 2 === 0, x = MID[k][0], y = MID[k][1];
      const rw = along ? W + 5 : 6, rh = along ? 6 : W + 5;
      const rx = k === 1 ? 40 - rw + 1.2 : k === 3 ? -1.2 : x - rw / 2;
      const ry = k === 2 ? 40 - rh + 1.2 : k === 0 ? -1.2 : y - rh / 2;
      s += `<rect x="${f(rx)}" y="${f(ry)}" width="${rw}" height="${rh}" rx="1.8" fill="${C.ring}" stroke="${O}" stroke-width="${w}"/>`;
      if (along) s += `<path d="M${f(rx + 1.6)} ${f(ry + 1.9)} H${f(rx + rw - 1.6)}" stroke="${C.ringHi}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<circle cx="${f(rx + 2.6)}" cy="${f(ry + rh / 2 + .6)}" r=".95" fill="${C.screw}"/><circle cx="${f(rx + rw - 2.6)}" cy="${f(ry + rh / 2 + .6)}" r=".95" fill="${C.screw}"/>`;
      else s += `<path d="M${f(rx + 1.9)} ${f(ry + 1.6)} V${f(ry + rh - 1.6)}" stroke="${C.ringHi}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<circle cx="${f(rx + rw / 2 + .6)}" cy="${f(ry + 2.6)}" r=".95" fill="${C.screw}"/><circle cx="${f(rx + rw / 2 + .6)}" cy="${f(ry + rh - 2.6)}" r=".95" fill="${C.screw}"/>`;
    }
    return s + `</g>`;
  }

  // a little hamster house; the hamster in the doorway naps until its tube is joined to the bowl
  function house(colour, awake, px, fur = C.fur) {
    const w = sw(1.5, px), wf = sw(1.2, px);
    const eyes = awake
      ? `<circle cx="18.1" cy="27.4" r="0.95" fill="${O}"/><circle cx="21.9" cy="27.4" r="0.95" fill="${O}"/>`
      : `<path d="M17.2 27.5q.9 .9 1.8 0M21 27.5q.9 .9 1.8 0" fill="none" stroke="${O}" stroke-width="${wf}" stroke-linecap="round"/>`;
    return `<g class="hs">` +
      `<path d="M8.5 32.5V22.5a11.5 11.5 0 0 1 23 0v10z" fill="${colour}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      `<path d="M14.2 32.5v-6.4a5.8 5.8 0 0 1 11.6 0v6.4z" fill="${C.door}"/>` +
      `<g class="hm">` +
        `<circle cx="16.4" cy="23.6" r="1.9" fill="${fur}" stroke="${O}" stroke-width="${wf}"/><circle cx="23.6" cy="23.6" r="1.9" fill="${fur}" stroke="${O}" stroke-width="${wf}"/>` +
        `<path d="M14.7 32.5v-3.6a5.3 5 0 0 1 10.6 0v3.6z" fill="${fur}" stroke="${O}" stroke-width="${wf}" stroke-linejoin="round"/>` +
        `<path d="M16.6 32.4v-1.7a3.4 2.6 0 0 1 6.8 0v1.7z" fill="${C.cream}"/>` +
        eyes +
        `<ellipse cx="16.6" cy="29.4" rx="1.2" ry=".75" fill="${C.blush}"/><ellipse cx="23.4" cy="29.4" rx="1.2" ry=".75" fill="${C.blush}"/>` +
        `<circle cx="20" cy="29" r=".7" fill="${C.nose}"/>` +
      `</g>` +
      `<path d="M8.5 32.5h23" stroke="${O}" stroke-width="${w}" stroke-linecap="round"/>` +
      `<circle cx="20" cy="15.4" r="1.5" fill="#fffaf3" stroke="${O}" stroke-width="${wf}"/>` +
      `</g>`;
  }

  // the snack bowl, heaped with seeds
  function bowl(px) {
    const w = sw(1.5, px), wf = sw(1.2, px);
    return `<g class="bw">` +
      `<path d="M11 21.5c1.5-6.5 16.5-6.5 18 0z" fill="${C.seeds}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      `<g fill="${C.seed}"><ellipse cx="16" cy="18.6" rx="1.5" ry=".8" transform="rotate(-25 16 18.6)"/><ellipse cx="21" cy="17.2" rx="1.5" ry=".8" transform="rotate(15 21 17.2)"/><ellipse cx="24.6" cy="19.6" rx="1.5" ry=".8" transform="rotate(35 24.6 19.6)"/><ellipse cx="19" cy="20.4" rx="1.4" ry=".75"/></g>` +
      `<path d="M8 22h24c0 6.5-5 10-12 10S8 28.5 8 22z" fill="${C.bowl}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      `<rect x="7" y="20.4" width="26" height="3.6" rx="1.8" fill="${C.bowlRim}" stroke="${O}" stroke-width="${wf}"/>` +
      `</g>`;
  }

  // one tile: tubes, then a house or the bowl on top
  function tile(mask, o) {
    const px = o.px || 44;
    let s = tubes(mask, o.lit, px);
    if (o.bowl) s += `<g transform="translate(20 22) scale(1.18) translate(-20 -23)">${bowl(px * 1.18)}</g>`;
    // the house sits small in the middle, so the tube's open side still shows round it
    else if (o.house) s += `<g transform="translate(20 21) scale(.74) translate(-20 -21.5)">${house(HOUSES[o.house % HOUSES.length], o.lit, px * .74, peekColour(o.house - 1))}</g>`;
    return `<svg class="pc" viewBox="0 0 40 40" aria-hidden="true">${s}</svg>`;
  }

  // ---------- the hamster cast (Jaime's round-2 picks): chubby side-on loaves, facing right ----------
  // smooth or fluffy outline, a coat, and one extra each. Every house gets the next one in the list.
  const COAT = {
    golden: { base: "#f6b46a", belly: "#fff4e4", ear: "#f6b46a", peek: "#f6b46a", patches: [] },
    orange: { base: "#fffdf8", belly: null, ear: "#f6b46a", peek: "#f6b46a",
              patches: ["M4 27C6 15 16 6.5 31 6.5C41 6.5 50 10 55 18C51 21.5 46.5 22 43 19.5C38 22.5 30 23.5 22 25.5C14 27.5 9 30 4 34Z"] },
    greyw:  { base: "#fffdf8", belly: null, ear: "#bfb8c6", peek: "#bfb8c6",
              patches: ["M4 30C6 14 16 6 32 6C44 6 52 11 54.5 17.5C51.5 22.5 46.5 25 41.5 24.2C34 23.5 24 26.5 4 37Z"] },
    cream:  { base: "#f4d6a6", belly: "#fffdf8", ear: "#f4d6a6", peek: "#f4d6a6", patches: [] },
    grey:   { base: "#bfb8c6", belly: "#fffdf8", ear: "#bfb8c6", peek: "#bfb8c6", patches: [] },
    patch:  { base: "#fffdf8", belly: null, ear: "#f6b46a", peek: "#fffdf8",
              patches: ["M40 20.5a6.2 5.8 0 1 0 12.4 0a6.2 5.8 0 1 0-12.4 0z", "M2 22C8 16 15 17 17 24C19 31 12 36 2 36Z"] },
  };
  const PATCH_FILL = { orange: "#f6b46a", greyw: "#bfb8c6", patch: "#f6b46a" };
  const CAST = [
    ["smooth", "golden", "sprout"], ["fluffy", "orange", "flower"], ["smooth", "greyw", "glasses"], ["fluffy", "cream", "bow"],
    ["fluffy", "grey", "sprout"], ["smooth", "patch", ""], ["fluffy", "golden", "crumbs"], ["smooth", "orange", "bow"],
  ];
  const HERO = 6;                                   // the golden crumbs hamster: title plate and win card
  // the loaf: a squashed super-ellipse with a flat bottom; the fluffy one has soft bumps on the back, bum and cheek
  function loafPt(t) {
    const c = Math.cos(t), s = Math.sin(t), e = 2.35;
    return [30 + 24 * Math.sign(c) * Math.pow(Math.abs(c), 2 / e), Math.min(38, 25 + 15.5 * Math.sign(s) * Math.pow(Math.abs(s), 2 / e))];
  }
  const LOAF = {};
  function loaf(style) {
    if (LOAF[style]) return LOAF[style];
    const N = 140, pts = [];
    for (let i = 0; i <= N; i++) { const t = -0.75 + (i / N) * 2 * Math.PI; pts.push([t, ...loafPt(t)]); }
    const bumpy = (t) => { const d = ((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return (d > 2.55 && d < 5.55) || (d > 0.5 && d < 1.05); };
    let d = `M${f(pts[0][1])} ${f(pts[0][2])}`;
    if (style !== "fluffy") d += pts.slice(1).map((p) => `L${f(p[1])} ${f(p[2])}`).join("");
    else {
      let i = 0;
      while (i < N) {
        if (bumpy(pts[i][0]) && pts[i][2] < 37.5) {
          let j = i, len = 0;
          while (j < N && len < 6.4) { len += Math.hypot(pts[j + 1][1] - pts[j][1], pts[j + 1][2] - pts[j][2]); j++; }
          d += `A${f(len * 0.6)} ${f(len * 0.6)} 0 0 1 ${f(pts[j][1])} ${f(pts[j][2])}`; i = j;
        } else { i++; d += `L${f(pts[i][1])} ${f(pts[i][2])}`; }
      }
    }
    return (LOAF[style] = d + "Z");
  }
  function extra(kind, sf, big) {
    const s = `stroke="${O}" stroke-width="${sf}" stroke-linejoin="round" stroke-linecap="round"`;
    switch (kind) {
      case "sprout": return { front: `<path d="M46 10.2C46 7.4 46.4 5.4 47.4 4" fill="none" ${s}/><path d="M47.4 4.4C44.4 1.9 40.9 2.7 40.4 5.1C42.9 6.5 45.8 6.3 47.4 4.4Z" fill="#9bd583" ${s}/><path d="M47.4 4.5C48.6 1.5 52 .7 53.6 2.5C52.2 4.9 49.6 5.7 47.4 4.5Z" fill="#7cc46a" ${s}/>` };
      case "flower": return { mid: `<g ${s}>` + [0, 72, 144, 216, 288].map((a) => `<circle cx="36.4" cy="5.6" r="1.7" fill="#ffc0d6" transform="rotate(${a} 36.4 7.6)"/>`).join("") + `</g><circle cx="36.4" cy="7.6" r="1.2" fill="#ffd166" stroke="${O}" stroke-width="${f(sf * .8)}"/>` };
      case "glasses": return { front: `<circle cx="46" cy="20.5" r="4.2" fill="none" stroke="${O}" stroke-width="${f(sf * 1.4)}"/><path d="M50.2 20.2L55 19.6M41.8 19.6L37.6 16.6" fill="none" ${s}/>` };
      // a ribbon round the middle, tied in a bow on top, like a little present
      case "bow": return {
        band: `<path d="M23.6 0h5.2v44h-5.2z" fill="#ff9fb3"/>`,
        front: `<path d="M26.2 8.6C22.6 4.4 17.6 4.6 18 7.6C18.3 10.2 22.8 10.6 26.2 8.6Z" fill="#ff9fb3" ${s}/><path d="M26.2 8.6C29.8 4.4 34.8 4.6 34.4 7.6C34.1 10.2 29.6 10.6 26.2 8.6Z" fill="#ff9fb3" ${s}/>` +
          `<path d="M25.4 9.4L22.8 14.2M27 9.4L29.6 14.2" fill="none" ${s}/><circle cx="26.2" cy="8.8" r="1.7" fill="#ff8fa6" ${s}/>` };
      case "crumbs": {
        // just two little crumbs stuck on his cheek
        const r = big ? 1.3 : 1;
        // and a sunflower on his head (Jaime, 2026-12-24)
        return { front: `<g><ellipse cx="44.4" cy="6.94" rx="1.39" ry="2.05" transform="rotate(0 44.4 10.4)" fill="#ffd23f" stroke="#7a4e32" stroke-width="${f(sf * .7)}" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="44.4" cy="6.94" rx="1.39" ry="2.05" transform="rotate(36 44.4 10.4)" fill="#ffd23f" stroke="#7a4e32" stroke-width="${f(sf * .7)}" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="44.4" cy="6.94" rx="1.39" ry="2.05" transform="rotate(72 44.4 10.4)" fill="#ffd23f" stroke="#7a4e32" stroke-width="${f(sf * .7)}" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="44.4" cy="6.94" rx="1.39" ry="2.05" transform="rotate(108 44.4 10.4)" fill="#ffd23f" stroke="#7a4e32" stroke-width="${f(sf * .7)}" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="44.4" cy="6.94" rx="1.39" ry="2.05" transform="rotate(144 44.4 10.4)" fill="#ffd23f" stroke="#7a4e32" stroke-width="${f(sf * .7)}" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="44.4" cy="6.94" rx="1.39" ry="2.05" transform="rotate(180 44.4 10.4)" fill="#ffd23f" stroke="#7a4e32" stroke-width="${f(sf * .7)}" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="44.4" cy="6.94" rx="1.39" ry="2.05" transform="rotate(216 44.4 10.4)" fill="#ffd23f" stroke="#7a4e32" stroke-width="${f(sf * .7)}" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="44.4" cy="6.94" rx="1.39" ry="2.05" transform="rotate(252 44.4 10.4)" fill="#ffd23f" stroke="#7a4e32" stroke-width="${f(sf * .7)}" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="44.4" cy="6.94" rx="1.39" ry="2.05" transform="rotate(288 44.4 10.4)" fill="#ffd23f" stroke="#7a4e32" stroke-width="${f(sf * .7)}" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="44.4" cy="6.94" rx="1.39" ry="2.05" transform="rotate(324 44.4 10.4)" fill="#ffd23f" stroke="#7a4e32" stroke-width="${f(sf * .7)}" stroke-linejoin="round" stroke-linecap="round"/><circle cx="44.4" cy="10.4" r="2.05" fill="#8a5a3a" stroke="#7a4e32" stroke-width="${f(sf * .7)}" stroke-linejoin="round" stroke-linecap="round"/><circle cx="43.81" cy="9.81" r="0.53" fill="#b98050"/></g><g fill="#f0c784" stroke="${O}" stroke-width="${f(sf * .6)}" stroke-linejoin="round">` +
          `<path d="M${f(48.4)} ${f(27.2)}l${f(2.6 * r)} ${f(-0.9 * r)}l${f(0.8 * r)} ${f(2.3 * r)}l${f(-2.5 * r)} ${f(0.8 * r)}z"/>` +
          `<circle cx="45.2" cy="${f(28.4)}" r="${f(1.15 * r)}"/></g>` };
      }
      default: return {};
    }
  }
  // one hamster of the cast. `k` picks who; `munch` puffs the cheeks and adds a seed; `big` draws larger crumbs.
  // Outlines are 2.5 px on screen for big art and 1.75 px at game size.
  let uid = 0;
  function hamster(px, munch, k = HERO, big = false) {
    const [style, coatKey, kind] = CAST[((k % CAST.length) + CAST.length) % CAST.length];
    const coat = COAT[coatKey], b = loaf(style), id = "hl" + (++uid);
    const sw = f((px >= 60 ? 2.5 : 1.75) * 62 / Math.max(12, px)), sf = f(sw * 0.75);
    const x = extra(kind, sf, big);
    const ear = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${coat.ear}" stroke="${O}" stroke-width="${sf}"/><circle cx="${cx + .2}" cy="${cy + .3}" r="${f(r * .55)}" fill="${C.pink}"/>`;
    const cheek = munch ? `<ellipse class="ck" cx="48" cy="27.4" rx="4" ry="2.8" fill="${C.blush}"/>` : `<ellipse cx="47.6" cy="27.2" rx="3" ry="1.9" fill="${C.blush}"/>`;
    return `<svg class="ham" viewBox="-1 -2 62 46" aria-hidden="true">` +
      `<defs><clipPath id="${id}"><path d="${b}"/></clipPath></defs>` +
      `<ellipse cx="30" cy="40.4" rx="22" ry="2" fill="rgba(0,0,0,.08)"/>` +
      ear(34.6, 9.4, 2.7) +
      `<path d="${b}" fill="${coat.base}"/>` +
      `<g clip-path="url(#${id})">` + coat.patches.map((d) => `<path d="${d}" fill="${PATCH_FILL[coatKey]}"/>`).join("") +
        (coat.belly ? `<path d="M18 44C20 33 30 27 41 26.5C48 26 53 25 58 22V44Z" fill="${coat.belly}"/>` : "") + (x.band || "") + `</g>` +
      `<path d="${b}" fill="none" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>` +
      (x.mid || "") + ear(39.4, 10.9, 3) +
      `<g class="ey"><ellipse cx="46" cy="20.2" rx="2.26" ry="3.67" fill="#fffaf2"/><ellipse cx="46" cy="20.2" rx="1.5" ry="2.93" fill="${O}"/><circle cx="46.55" cy="19.15" r=".5" fill="#fffaf2"/></g>` + cheek +
      `<ellipse cx="53.7" cy="23.6" rx="1.3" ry="1.05" fill="${C.nose}"/>` +
      `<path d="M53.3 26.2q-.8 1.2-1.9.5" fill="none" stroke="${O}" stroke-width="${sf}" stroke-linecap="round"/>` +
      `<ellipse cx="45" cy="38.3" rx="2.6" ry="1.4" fill="#ffc7d2" stroke="${O}" stroke-width="${sf}"/><ellipse cx="15" cy="38.3" rx="2.6" ry="1.4" fill="#ffc7d2" stroke="${O}" stroke-width="${sf}"/>` +
      (x.front || "") + `</svg>`;
  }
  const peekColour = (k) => COAT[CAST[k % CAST.length][1]].peek;

  // the title plate's little friend: the golden fluffy hamster, sitting on the plate
  const mascot = (px = 56) => hamster(px, false, HERO, true);

  // the page wallpaper: striped sunflower seeds with pumpkin seeds, peanuts and millet (it drifts very slowly; see style.css)
  const WP = 160;
  const wpSeed = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0-9.5C5.4-5 5.4 5 0 9.5C-5.4 5-5.4-5 0-9.5Z" fill="#6e625c" stroke="${O}"/><path d="M-1.9-6.2V6.4M1.9-6.2V6.4" stroke="#efe5d6" stroke-width="1.1" stroke-linecap="round"/><path d="M0-8V8" stroke="#efe5d6" stroke-width=".8" stroke-linecap="round" opacity=".7"/></g>`;
  const wpPumpkin = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0-8C5-6 5 5 0 8C-5 5-5-6 0-8Z" fill="#ece4bd" stroke="${O}"/><path d="M0-5.5V5" stroke="#d6cc9c" stroke-linecap="round"/></g>`;
  const wpPeanut = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-5 0a5 5.4 0 0 1 8-4.2a5 5.4 0 1 1 0 8.4A5 5.4 0 0 1-5 0Z" fill="#e9c78f" stroke="${O}"/><path d="M-3-2l.1 1M1 1.5l.1 1M5-1.5l.1 1" stroke="#c99f62" stroke-width="1.1" stroke-linecap="round"/></g>`;
  const wpMillet = (x, y) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#f3d98c" stroke="${O}" stroke-width=".8"/>`;
  const wallpaper = () => "url(\"data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WP}" height="${WP}" viewBox="0 0 ${WP} ${WP}"><g opacity=".62">` +
    wpSeed(22, 24, 30) + wpPumpkin(76, 18, -40) + wpMillet(118, 30) + wpMillet(124, 36) + wpSeed(140, 70, -20, .95) + wpPeanut(56, 70, 25) +
    wpMillet(18, 88) + wpSeed(98, 104, 70) + wpPumpkin(30, 136, 15) + wpSeed(130, 140, 140, .9) + wpMillet(70, 140) + wpMillet(150, 112) +
    `</g></svg>`) + "\")";

  return { NAME, TAG, C, tile, tubes, house, bowl, hamster, mascot, wallpaper, HOUSES, CAST, HERO };
})();
