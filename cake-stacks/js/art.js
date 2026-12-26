// Cake Stacks art: every picture in the game is drawn here, so a new theme drops in by replacing
// this one file (and the colour variables at the top of css/style.css).
// Glow-up (2026-12-25, Mr. Picky): a bakery counter, lovingly drawn cakes.
window.ART = (() => {
  "use strict";
  const NAME = "Cake Stacks";                     // the game's display name, used everywhere
  const TAG = "a cake-stacking logic puzzle";
  const O = "#7a4e32";
  // one frosting colour per cake height, so heights read by colour as well as size
  const FROST = ["", "#ffd6e0", "#ffe7a8", "#c9ecd2", "#cfe3ff", "#e5d4ff", "#ffd2b0", "#f6c9e8"];
  const SPONGE = "#f9e3c4";

  // A cake `h` tiers tall out of `n`, standing on a plate, in a 40 x 40 box (glow-up: the same tier sizes as ever, now
  // with a crumbly sponge, a line of cream filling between the tiers, frosting that drips over each tier's edge,
  // sprinkles on top and a glossy cherry with its stem, on a little cake plate with a lace edge).
  const f2 = v => (+v).toFixed(2);
  const SPR = ["#f58aa6", "#7fcfb7", "#8fb6ee", "#f6c75a", "#c3a6ee"];
  function cake(h, n) {
    const plateY = 35, top = 6, room = plateY - top, th = room / n;   // every tier is the same height
    // the plate: a paper doily with a scalloped lace edge peeking out under a cream plate
    let d = `M2.6 ${plateY + 1}`;
    for (let k = 1; k <= 9; k++) { const a = Math.PI * k / 9, x = 20 - Math.cos(a) * 17.4, y = plateY + 1 + Math.sin(a) * 3.2; d += ` A2.1 1.5 0 0 0 ${f2(x)} ${f2(y)}`; }
    let s = `<path d="${d} Z" fill="#fff" stroke="#d9b9a0" stroke-width=".8"/>`;
    s += `<ellipse cx="20" cy="${plateY + 0.6}" rx="15.2" ry="2.3" fill="#fffaf3" stroke="${O}" stroke-width="1.4"/>`;
    for (let t = 0; t < h; t++) {
      const w = 28 - t * (16 / Math.max(1, n - 1)) * 0.9;            // each tier a little narrower
      const y = plateY - (t + 1) * th, x = 20 - w / 2, r = Math.min(2.4, th / 3);
      s += `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(th)}" rx="${f2(r)}" fill="${SPONGE}"/>`;
      // the sponge's crumb: a few soft darker crumbs and a baked shade along its bottom
      s += `<rect x="${f2(x + 0.6)}" y="${f2(y + th * 0.74)}" width="${f2(w - 1.2)}" height="${f2(th * 0.24)}" rx="${f2(Math.min(1.6, th * 0.12))}" fill="#efcc9f"/>`;
      if (th > 3.2) for (let k = 0; k < Math.max(2, Math.round(w / 6)); k++) { const cx = x + w * (0.14 + 0.72 * ((k * 0.618 + t * 0.37) % 1)), cy = y + th * (0.55 + 0.18 * ((k * 0.41 + t * 0.29) % 1));
        s += `<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(Math.max(0.35, th * 0.06))}" ry="${f2(Math.max(0.25, th * 0.04))}" fill="#e3b47e"/>`; }
      // the cream filling under this tier (between it and the one below)
      if (t > 0) s += `<rect x="${f2(x - 0.3)}" y="${f2(y + th - Math.max(0.9, th * 0.14))}" width="${f2(w + 0.6)}" height="${f2(Math.max(1.1, th * 0.17))}" rx="${f2(Math.max(0.5, th * 0.08))}" fill="#fffaf3" stroke="${O}" stroke-width=".7"/>`;
      // the frosting: a band along the top with drips running down over the edge
      const fh = Math.max(1.3, th * 0.3), m = Math.max(3, Math.round(w / 4.6)), d = (w - 1.2) / m;
      let p = `M${f2(x + 0.6)} ${f2(y + r * 0.6)} Q${f2(x + 0.6)} ${f2(y + 0.6)} ${f2(x + r)} ${f2(y + 0.6)} H${f2(x + w - r)} Q${f2(x + w - 0.6)} ${f2(y + 0.6)} ${f2(x + w - 0.6)} ${f2(y + r * 0.6)} V${f2(y + fh)}`;
      for (let k = m - 1; k >= 0; k--) { const L = [0.55, 0.1, 0.85, 0.25, 0.65][(k + t * 2) % 5] * th * 0.26 + Math.min(d * 0.5, th * 0.1), xa = x + 0.6 + (k + 1) * d, xb = x + 0.6 + k * d;
        p += ` L${f2(xa)} ${f2(y + fh)} Q${f2(xa)} ${f2(y + fh + L)} ${f2((xa + xb) / 2)} ${f2(y + fh + L)} Q${f2(xb)} ${f2(y + fh + L)} ${f2(xb)} ${f2(y + fh)}`; }
      p += " Z";
      s += `<path d="${p}" fill="${FROST[h]}"/>`;
      s += `<rect x="${f2(x + w * 0.16)}" y="${f2(y + 1.2)}" width="${f2(w * 0.3)}" height="${f2(Math.max(0.5, fh * 0.22))}" rx=".4" fill="#fff" opacity=".7"/>`;   // a shine on the frosting
      s += `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(th)}" rx="${f2(r)}" fill="none" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
      if (t === h - 1) for (let k = 0; k < Math.max(3, Math.round(w / 3.2)); k++) {   // sprinkles on the top tier
        const sx = x + w * (0.12 + 0.76 * ((k * 0.618 + 0.2) % 1)), sy = y + Math.min(fh * 0.55, 1.2 + (k % 2) * 0.8), a = (k * 47) % 180 - 90;
        s += `<rect x="${f2(sx - 0.9)}" y="${f2(sy - 0.3)}" width="1.8" height=".62" rx=".31" fill="${SPR[k % SPR.length]}" transform="rotate(${a} ${f2(sx)} ${f2(sy)})"/>`; }
    }
    // a glossy cherry on the very top, with its stem
    const ty = plateY - h * th;
    s += `<path d="M20 ${f2(ty - 3.6)} q.8 -2.6 3 -3.4" fill="none" stroke="#6a9a4e" stroke-width="1" stroke-linecap="round"/>`;
    s += `<circle cx="20" cy="${f2(ty - 2.2)}" r="2.5" fill="#ff7088" stroke="${O}" stroke-width="1.2"/><ellipse cx="19.1" cy="${f2(ty - 3)}" rx=".8" ry=".55" fill="#fff" opacity=".85"/>`;
    return `<svg class="pc" viewBox="0 0 40 40" aria-hidden="true">${s}</svg>`;
  }

  // The house mascot for the header: a small smiling cake.
  function mascot() {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="m-cake">
      <ellipse cx="20" cy="35.4" rx="15" ry="2.6" fill="#fffaf3" stroke="${O}" stroke-width="1.8"/>
      <rect x="7" y="20" width="26" height="15" rx="3" fill="${SPONGE}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M7.8 21.6c0-.9.6-1.6 1.6-1.6h21.2c1 0 1.6.7 1.6 1.6v3.2c-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0-1.4 1.6-2.8 1.6-4.2 0Z" fill="${FROST[1]}"/>
      <rect x="11" y="10" width="18" height="10" rx="2.6" fill="${SPONGE}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="11.8" y="10.8" width="16.4" height="3.6" rx="1.6" fill="${FROST[3]}"/>
      <circle cx="20" cy="7.4" r="2.8" fill="#ff8a9a" stroke="${O}" stroke-width="1.6"/>
      <circle cx="15.4" cy="28" r="1.3" fill="${O}"/><circle cx="24.6" cy="28" r="1.3" fill="${O}"/>
      <path d="M18.4 30.2q1.6 1.4 3.2 0" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>
      <ellipse cx="12.6" cy="30.6" rx="1.8" ry="1.1" fill="#ffb0c0"/><ellipse cx="27.4" cy="30.6" rx="1.8" ry="1.1" fill="#ffb0c0"/>
    </g></svg>`;
  }

  // A customer's order tag on the tablecloth's border: the number of cakes they can see.
  // side (0 top, 1 right, 2 bottom, 3 left) is kept for callers; every tag looks the same.
  // mood: "" waiting, "happy" their line is right, "worried" their line is full but wrong.
  function clue(num, side, mood) {
    const fill = mood === "happy" ? "#c9ecd2" : mood === "worried" ? "#ffd6da" : "#fffaf3";
    return `<svg viewBox="0 0 40 40" aria-hidden="true">
      <rect x="6" y="6" width="28" height="28" rx="8" fill="${fill}" stroke="${O}" stroke-width="2.2"/>
      <text x="20" y="21" text-anchor="middle" dominant-baseline="central" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="19" fill="${O}">${num}</text>
    </svg>`;
  }

  // the little drawings in How to play: a row seen from the left
  function ruleRow(heights, n) { return heights.map(h => `<span class="mini">${cake(h, n)}</span>`).join(""); }

  return { NAME, TAG, FROST, cake, mascot, clue, ruleRow };
})();
