// Toot Toot Rally: the beauty layer for Castle in the Clouds (js/track-sky.js), floating islands and suspension bridges.
// A luminous blue sky (deep blue up high, aqua then pale gold at the horizon, the sun's soft rays turning slowly, a
// rainbow), sunlit cloud ranges far off with floating isles, waterfalls spilling off them, and THE HIGH CASTLE: a grand
// castle on its own floating island (layered towers with blue cones and gold trim, banners, a rose window, falls pouring
// into the clouds) seen far off for much of the lap, growing on the way home until it towers over the gatehouse.
// Below the road: the cloud sea, drifting. By the road: green island tops with earthy cliff edges, blossom trees, cloud
// houses, hot-air balloons, floating isles, rock spires, a rainbow arch, the castle's walls, round towers, keep and two
// grand gatehouses you drive through. The grand bridge is regal: gilded pillars, warm wood portals with a royal crest,
// gold cupolas, brass cables with brass bands, a gold-and-wood railing.
// The bridges and two sky strips (stone causeways between islands) are narrow: a thin edge, a low rail, then the drop.
// THE BRIDGES: drawn live from the sprite pass, far to near: a hanger every 2 road pieces (a thin line from the deck up
// to the main cable), and the main cable itself is the line joining each hanger's top to the next one's, so it swoops
// down from the tower tops to mid-span and up again; string lights twinkle along it. The towers are baked pictures whose
// cable saddles sit exactly where the cable heights say. The rope bridges are the same with wooden towers and ropes that
// sway a touch. The drawbridge: lamp posts at both ends (the lamps flash red while it moves), chains to the leaf tips.
// Moving all the time: the cloud sea, waterfalls, bobbing balloons, flapping pennants, drifting clouds, golden motes,
// twinkling string lights, and a soft white-out as you drive through a cloud.
// Same house look as the other tracks: flat fills, the chunky brown outline, baked once.
window.SKYWORLD = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  // (art round 3, clip audit) bake with a margin, pt on top and pl each side, so a puff, cherry or glow that bulges past
  // the old edge isn't cut flat; the art keeps its size and place (WORLD_W grows with pl, see bakeAll)
  const PADS = {};
  function padBake(key, pl, pt, w, h, fn, res) { if (key) PADS[key] = [pl, w]; return bake(w + 2 * pl, h + pt, (g) => { g.translate(pl, pt); fn(g, w, h); }, res); }
  const SOFT = "#9a6e50", CREAM = "#fffdf8", CORAL = "#f08a7a", CORALD = "#e46f61", TEAL = "#7cc9c0", YEL = "#ffe08a",
    GOLD = "#ffcf4d", GOLDD = "#f0a92c", PINK = "#ffb8c8", RED = "#e9675a", LILAC = "#b9a2ef", LILACD = "#9b82e0",
    MINT = "#9fe0bf", LOG = "#c88752", LOGD = "#a96a3e", WOODL = "#ebc690", STONE = "#f6e9da", STONED = "#e6d0bc",
    LEAF = "#6cc48a", LEAFD = "#55ad74", BLOSSOM = "#ffb3c8", BLOSSOMD = "#f592ad", ROCK = "#e2c09a", ROCKD = "#c9a27c",
    WATER = "#6fd3e6", WATERL = "#c4f1f7", SKYB = "#8fc6f0",
    // the regal set: gilded brass, warm brown wood, royal blue roofs and banners, a cool blue shade under the clouds
    BRASS = "#f0bd52", BRASSD = "#cf9433", BRASSL = "#ffe08a", WOODB = "#9a6236", WOODBD = "#7f4e2a", ROYAL = "#4a6fe0",
    ROYALD = "#3a5ac6", ROYALL = "#7fa0f2", CSH = "#dde9f8", LIT = "#ffe9a8";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 5; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(60,50,60,.14)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  // a puffy cloud made of circles (list of [x, y, r]), flat-ish bottom, pink shade underneath
  function puffs(g, list, fill, lw, shade) {
    g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); }
    g.fillStyle = fill; g.fill();
    if (shade) { g.save(); g.clip(); let my = 0; for (const [, y, r] of list) my = Math.max(my, y + r); g.fillStyle = shade; g.fillRect(-9999, my - (my - Math.min(...list.map((c) => c[1]))) * 0.32, 99999, 9999); g.restore(); }
    if (lw) {   // outline only the outer edge: stroke every circle, then cover the insides again
      g.save(); g.strokeStyle = O; g.lineWidth = lw * 2;
      g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.stroke(); g.restore();
      g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r - 0.5, y); g.arc(x, y, r - 0.5, 0, Math.PI * 2); } g.fillStyle = fill; g.fill();
      if (shade) { g.save(); g.clip(); let my = 0, mn = 1e9; for (const [, y, r] of list) { my = Math.max(my, y + r); mn = Math.min(mn, y); } g.fillStyle = shade; g.fillRect(-9999, my - (my - mn) * 0.32, 99999, 9999); g.restore(); }
    }
  }

  // (Mr. Picky round 2) a colour-blocked cloud: an outer outline, a cool shade, then each puff's lit body and a bright
  // top, scalloped, so the cloud has depth instead of one flat fill
  function tier(g, L, dark, mid, light, lw) {
    g.beginPath(); for (const [x, y, r] of L) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); }
    g.strokeStyle = O; g.lineWidth = lw * 2; g.stroke(); g.fillStyle = dark; g.fill();
    const list = L.slice().sort((p, q) => p[1] - q[1]);
    for (const [col, ox, oy, k] of [[mid, -0.1, -0.16, 0.88], [light, -0.26, -0.4, 0.48]]) for (const [x, y, r] of list) {
      g.save(); g.beginPath(); g.arc(x, y, r - 0.5, 0, Math.PI * 2); g.clip();
      g.beginPath(); g.arc(x + ox * r, y + oy * r, r * k, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.restore();
    }
  }
  // ---------- (prop audit 2026-12-28) house-style pieces: one-silhouette clouds, pointed-leaf crowns, garden flowers ----------
  const CL_BODY = "#fff8ee", CL_TOP = "#fffdf8", CL_UNDER = "#dde9f8", CL_LINE = "#c3d4ee";
  // one cloud silhouette from a row of bumps [x, y, r]: the top is their upper edge, the sides round off, the bottom is
  // cut flat at yb. Cream body, a lighter top band, a pale blue underside band and a few darker inner curves, one outline.
  function cloud(g, list, yb, lw, o) {
    o = o || {};
    let x0 = 1e9, x1 = -1e9, ymin = 1e9; for (const [cx, cy, r] of list) { x0 = Math.min(x0, cx - r); x1 = Math.max(x1, cx + r); ymin = Math.min(ymin, cy - r); }
    const st = Math.max(1.5, (x1 - x0) / 240);
    let ca = 1e9, cb = -1e9; for (const [cx, cy, r] of list) if (cy + r >= yb - 1) { ca = Math.min(ca, cx); cb = Math.max(cb, cx); }   // flat between the bumps that reach the base
    const edge = (x, up) => { if (!up && x >= ca && x <= cb) return yb; let v = up ? 1e9 : -1e9; for (const [cx, cy, r] of list) { const dx = x - cx; if (dx > -r && dx < r) { const s = Math.sqrt(r * r - dx * dx); v = up ? Math.min(v, cy - s) : Math.max(v, cy + s); } } return v; };
    const path = () => {
      g.beginPath(); let first = true;
      for (let x = x0 + 0.01; x <= x1; x += st) { const y = edge(x, true); if (y > 1e8) continue; if (first) { g.moveTo(x, Math.min(y, yb)); first = false; } else g.lineTo(x, Math.min(y, yb)); }
      for (let x = x1 - 0.01; x >= x0; x -= st) { const y = edge(x, false); if (y < -1e8) continue; g.lineTo(x, Math.min(y, yb)); }
      g.closePath();
    };
    path(); g.fillStyle = o.body || CL_BODY; g.fill();
    g.save(); path(); g.clip();
    const H = yb - ymin, band = o.under == null ? 0.26 : o.under;
    g.fillStyle = o.light || CL_TOP; g.beginPath(); g.moveTo(x0 - 4, ymin - 4);
    for (let x = x0 - 4; x <= x1 + 4; x += st * 2) g.lineTo(x, ymin + H * 0.36 + Math.sin(x * 0.045) * H * 0.05);
    g.lineTo(x1 + 4, ymin - 4); g.closePath(); g.fill();
    g.fillStyle = o.shade || CL_UNDER; g.beginPath(); g.moveTo(x0 - 4, yb + 4);
    for (let x = x0 - 4; x <= x1 + 4; x += st * 2) g.lineTo(x, yb - H * band + Math.sin(x * 0.03 + 1) * H * 0.04);
    g.lineTo(x1 + 4, yb + 4); g.closePath(); g.fill();
    g.restore();
    // the darker inner curves: a short arc under a few of the bigger bumps
    if (o.curves !== false) {
      const L = list.slice().sort((a, b) => b[2] - a[2]).slice(0, o.curves || 2);
      g.strokeStyle = o.line || CL_LINE; g.lineWidth = Math.max(lw * 0.9, 2);
      for (const [cx, cy, r] of L) { g.beginPath(); g.arc(cx + r * 0.18, cy + r * 0.12, r * 0.55, Math.PI * 0.15, Math.PI * 0.62); g.stroke(); }
    }
    path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  // a clump of pointed leaves (rx, ry): the rim is a ring of leaf tips, each bulge comes to a point, not round bumps
  function leafClump(g, x, y, rx, ry, n, ph) {
    n = Math.max(7, n | 0); const st = Math.PI * 2 / n;
    g.beginPath();
    for (let k = 0; k < n; k++) {
      const a0 = (ph || 0) + k * st, am = a0 + st * 0.5, a1 = a0 + st;
      if (!k) g.moveTo(x + Math.cos(a0) * rx * 0.8, y + Math.sin(a0) * ry * 0.8);
      g.quadraticCurveTo(x + Math.cos(a0 + st * 0.12) * rx * 1.02, y + Math.sin(a0 + st * 0.12) * ry * 1.02, x + Math.cos(am) * rx, y + Math.sin(am) * ry);
      g.quadraticCurveTo(x + Math.cos(a1 - st * 0.12) * rx * 1.02, y + Math.sin(a1 - st * 0.12) * ry * 1.02, x + Math.cos(a1) * rx * 0.8, y + Math.sin(a1) * ry * 0.8);
    }
    g.closePath();
  }
  // a crown of clumps [x, y, r], back to front: one outline pass, then per clump a dark under-shade, the mid tone, a lit
  // upper-left, and darker leaf ticks (pal: [dark, mid, light])
  function leafCrown(g, blobs, pal, lw, ticks) {
    const list = blobs.slice().sort((a, b) => a[1] - b[1]), nb = (r) => Math.max(8, Math.round(r / 6.5));
    for (const [x, y, r] of list) { leafClump(g, x, y, r, r, nb(r), x * 0.02); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
    for (const [x, y, r] of list) {
      leafClump(g, x, y, r, r, nb(r), x * 0.02); g.fillStyle = pal[0]; g.fill();
      leafClump(g, x - r * 0.06, y - r * 0.14, r * 0.8, r * 0.8, nb(r * 0.8), x * 0.02 + 0.5); g.fillStyle = pal[1]; g.fill();
      leafClump(g, x - r * 0.22, y - r * 0.36, r * 0.46, r * 0.46, nb(r * 0.46), x * 0.02 + 1.1); g.fillStyle = pal[2]; g.fill();
      if (ticks !== false) {
        g.strokeStyle = pal[0]; g.lineWidth = Math.max(2.4, r * 0.06);
        for (const [dx, dy] of [[0.34, 0.12], [-0.4, 0.28], [0.08, 0.44], [0.46, -0.2]]) { const cx = x + dx * r, cy = y + dy * r, q = r * 0.13; g.beginPath(); g.moveTo(cx - q, cy - q * 0.7); g.lineTo(cx, cy); g.lineTo(cx + q, cy - q * 0.7); g.stroke(); }
      }
    }
  }
  // a five-petal flower: petals in col, a darker petal base, a round centre (the house-icons flower)
  function bloom(g, x, y, r, col, mid, lw, rot) {
    const dk = A.shade(col, -0.16);
    for (let k = 0; k < 5; k++) { const a = (rot || 0) - Math.PI / 2 + k * Math.PI * 2 / 5; ell(g, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.36, a); g.fillStyle = col; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); }
    for (let k = 0; k < 5; k++) { const a = (rot || 0) - Math.PI / 2 + k * Math.PI * 2 / 5; ell(g, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5 - lw * 0.5, r * 0.36 - lw * 0.5, a); g.fillStyle = col; g.fill(); }
    circ(g, x, y, r * 0.42); g.fillStyle = dk; g.fill();
    circ(g, x, y, r * 0.26); fs(g, mid || GOLD, lw * 0.8);
  }
  // a pointed leaf from its base (x, y), length len, angle ang (0 = right), with a darker lower half and a midrib
  function leaf(g, x, y, len, ang, col, lw) {
    g.save(); g.translate(x, y); g.rotate(ang);
    const p = () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.45, -len * 0.36, len, 0); g.quadraticCurveTo(len * 0.45, len * 0.36, 0, 0); g.closePath(); };
    p(); g.fillStyle = col; g.fill();
    g.save(); p(); g.clip(); g.fillStyle = A.shade(col, -0.16); g.fillRect(0, 0, len, len); g.restore();
    p(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.restore();
  }
  // a stalk: the brown outline under a green stem
  function stalk(g, pts, lw, col) {
    g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    g.strokeStyle = O; g.lineWidth = lw * 2.1; g.stroke(); g.strokeStyle = col || "#6cb85a"; g.lineWidth = lw; g.stroke();
  }

  // ---------- the bridges ----------
  // the grand bridge tower: two tapered gilded pillars, warm wood portals with gold trim and a crest, lit arched windows,
  // brass bands with rivets and a domed gold cupola with a finial on each top
  // (760 x 1300 for 4940 world: the cable saddles sit at x 96 and 664, y 100, where the cable is 7800 up)
  function tower() {
    return bake(760, 1300, (g) => {
      const rivets = (x0, x1, y) => { for (let x = x0; x <= x1; x += 22) { circ(g, x, y, 4); g.fillStyle = BRASSL; g.fill(); } };
      for (const [y0, y1] of [[300, 370], [650, 720]]) {
        const arch = () => { g.beginPath(); g.moveTo(120, y0); g.lineTo(640, y0); g.lineTo(640, y1 + 24); g.quadraticCurveTo(380, y1 - 40, 120, y1 + 24); g.closePath(); };
        arch(); fs(g, WOODB, 7);
        g.save(); arch(); g.clip(); g.fillStyle = WOODBD; g.fillRect(0, y1 - 10, 760, 80); g.restore();
        g.beginPath(); g.moveTo(132, y1 + 8); g.quadraticCurveTo(380, y1 - 54, 628, y1 + 8); g.strokeStyle = BRASS; g.lineWidth = 6; g.stroke();
        rr(g, 112, y0 - 12, 536, 26, 10); fs(g, BRASS, 5); rivets(140, 620, y0 + 1);
        // gold scrolls either side of the crest
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(380 + s * 40, y0 + 36); g.bezierCurveTo(380 + s * 90, y0 + 20, 380 + s * 120, y0 + 60, 380 + s * 96, y0 + 66); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = BRASSL; g.lineWidth = 4; g.stroke(); circ(g, 380 + s * 96, y0 + 64, 7); fs(g, BRASS, 3); }
        g.beginPath(); g.moveTo(352, y0 + 12); g.lineTo(408, y0 + 12); g.lineTo(408, y0 + 52); g.quadraticCurveTo(380, y0 + 76, 352, y0 + 52); g.closePath(); fs(g, ROYAL, 5);
        A.star(g, 380, y0 + 40, 15, 6.5); fs(g, BRASSL, 3.5);
      }
      for (const x of [96, 664]) {
        g.beginPath(); g.moveTo(x - 48, 1300); g.lineTo(x - 37, 150); g.lineTo(x + 37, 150); g.lineTo(x + 48, 1300); g.closePath(); fs(g, BRASS, 7);
        g.beginPath(); g.moveTo(x - 32, 1296); g.lineTo(x - 24, 160); g.lineTo(x - 11, 160); g.lineTo(x - 15, 1296); g.closePath(); g.fillStyle = "rgba(255,255,255,.3)"; g.fill();
        g.beginPath(); g.moveTo(x + 18, 1296); g.lineTo(x + 16, 160); g.lineTo(x + 34, 160); g.lineTo(x + 44, 1296); g.closePath(); g.fillStyle = "rgba(150,90,20,.2)"; g.fill();
        for (const y of [470, 560, 900, 960, 1220]) { rr(g, x - 52, y, 104, 24, 8); fs(g, WOODB, 5); for (const dx of [-30, 0, 30]) { circ(g, x + dx, y + 12, 4); g.fillStyle = BRASSL; g.fill(); } }
        for (const y of [250, 780, 1080]) {
          g.beginPath(); g.moveTo(x - 17, y + 52); g.lineTo(x - 17, y + 16); g.arc(x, y + 16, 17, Math.PI, 0); g.lineTo(x + 17, y + 52); g.closePath(); fs(g, WOODB, 5);
          g.beginPath(); g.moveTo(x - 10, y + 46); g.lineTo(x - 10, y + 17); g.arc(x, y + 17, 10, Math.PI, 0); g.lineTo(x + 10, y + 46); g.closePath(); g.fillStyle = LIT; g.fill();
        }
        // the cupola: a riveted wood band, a gold dome with a highlight, a finial and an orb
        rr(g, x - 46, 104, 92, 54, 12); fs(g, WOODB, 6);
        for (const dx of [-26, 0, 26]) { rr(g, x + dx - 6, 114, 12, 30, 6); g.fillStyle = LIT; g.fill(); }
        g.beginPath(); g.moveTo(x - 50, 112); g.bezierCurveTo(x - 54, 70, x - 10, 66, x - 4, 30); g.lineTo(x + 4, 30); g.bezierCurveTo(x + 10, 66, x + 54, 70, x + 50, 112); g.closePath(); fs(g, BRASS, 6);
        g.beginPath(); g.moveTo(x - 30, 100); g.quadraticCurveTo(x - 30, 74, x - 8, 56); g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 5; g.stroke();
        rr(g, x - 54, 104, 108, 14, 6); fs(g, BRASSL, 4);
        g.beginPath(); g.moveTo(x, 34); g.lineTo(x, 2); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = BRASSL; g.lineWidth = 2.5; g.stroke();
        circ(g, x, 22, 9); fs(g, BRASSL, 4);
      }
    }, 1.4);
  }
  // a rope bridge's wooden tower (prop audit): two thick barked log posts with bark rings, a cross log with knee braces,
  // rope lashings at every joint, little red shingle roofs with a gold finial, and a lantern hung from a bracket on each
  // (640 x 560 for 4030 world: saddles at x 52 and 588, y 84, where the rope is 3000 up; pennants live at y 30)
  function rtower() {
    return bake(640, 560, (g) => {
      const LOGL = "#dba06a", ROOFD = "#c9574b", ROOFL = "#f2897b";
      const log = (draw, x0, y0, x1, y1) => {   // a log body clipped for its bark: a lit left strip, rings, a shaded side
        draw(); g.fillStyle = LOG; g.fill(); g.save(); draw(); g.clip();
        if (x1 - x0 < y1 - y0) {   // upright
          g.fillStyle = LOGL; g.fillRect(x0, y0, (x1 - x0) * 0.28, y1 - y0); g.fillStyle = LOGD; g.fillRect(x1 - (x1 - x0) * 0.3, y0, x1 - x0, y1 - y0);
          g.strokeStyle = LOGD; g.lineWidth = 4; for (let y = y0 + 60; y < y1 - 20; y += 74) { g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + 10, x1, y); g.stroke(); }
          g.strokeStyle = "#b97a48"; g.lineWidth = 3.5; for (let y = y0 + 30; y < y1 - 30; y += 74) { g.beginPath(); g.moveTo(x0 + (x1 - x0) * 0.45, y); g.lineTo(x0 + (x1 - x0) * 0.5, y + 26); g.stroke(); }
        } else {
          g.fillStyle = LOGL; g.fillRect(x0, y0, x1 - x0, (y1 - y0) * 0.3); g.fillStyle = LOGD; g.fillRect(x0, y1 - (y1 - y0) * 0.3, x1 - x0, y1 - y0);
          g.strokeStyle = "#b97a48"; g.lineWidth = 3.5; for (let x = x0 + 70; x < x1 - 40; x += 90) { g.beginPath(); g.moveTo(x, y0 + (y1 - y0) * 0.45); g.lineTo(x + 30, y0 + (y1 - y0) * 0.5); g.stroke(); }
        }
        g.restore(); draw(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      };
      const lash = (x, y, w, h) => {   // a rope binding: wraps with an outline, a darker groove between
        rr(g, x - w / 2, y - h / 2, w, h, 6); fs(g, ROPEC, 4.5);
        g.strokeStyle = "#b98d5a"; g.lineWidth = 3.5; for (let k = 1; k < 4; k++) { const yy = y - h / 2 + h * k / 4; g.beginPath(); g.moveTo(x - w / 2 + 4, yy - 3); g.lineTo(x + w / 2 - 4, yy + 3); g.stroke(); }
      };
      // knee braces under the cross log
      for (const s of [1, -1]) {
        const xa = s > 0 ? 52 : 588;
        const br = () => { g.beginPath(); g.moveTo(xa + s * 14, 288); g.lineTo(xa + s * 30, 300); g.lineTo(xa + s * 132, 168); g.lineTo(xa + s * 104, 158); g.closePath(); };
        br(); g.fillStyle = LOG; g.fill(); g.save(); br(); g.clip(); g.fillStyle = LOGD; g.beginPath(); g.moveTo(xa + s * 24, 296); g.lineTo(xa + s * 34, 304); g.lineTo(xa + s * 136, 172); g.lineTo(xa + s * 124, 160); g.closePath(); g.fill(); g.restore();
        br(); g.strokeStyle = O; g.lineWidth = 5.5; g.stroke();
      }
      log(() => rr(g, 34, 126, 572, 40, 18), 34, 126, 606, 166);
      for (const x of [52, 588]) {
        log(() => rr(g, x - 30, 84, 60, 476, 14), x - 30, 84, x + 30, 560);
        lash(x, 146, 72, 54);   // where the cross log meets the post
        lash(x, 298, 66, 26);   // the brace foot
        lash(x, 524, 68, 22);   // the foot band
        // the lantern on its bracket, hung on the road side
        const s = x < 320 ? 1 : -1, bx = x + s * 30;
        g.beginPath(); g.moveTo(bx - s * 2, 216); g.lineTo(bx + s * 46, 216); g.quadraticCurveTo(bx + s * 58, 216, bx + s * 58, 228); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = WOODBD; g.lineWidth = 5; g.stroke();
        g.beginPath(); g.moveTo(bx + s * 2, 238); g.lineTo(bx + s * 30, 216); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = WOODBD; g.lineWidth = 3.5; g.stroke();
        const lx = bx + s * 58;
        g.beginPath(); g.moveTo(lx, 226); g.lineTo(lx, 240); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        rr(g, lx - 15, 238, 30, 10, 4); fs(g, BRASSD, 3.5);
        rr(g, lx - 18, 246, 36, 44, 10); fs(g, LIT, 4.5);
        g.fillStyle = "#ffd27a"; g.fillRect(lx + 4, 250, 10, 36);
        g.beginPath(); g.moveTo(lx, 248); g.lineTo(lx, 288); g.strokeStyle = BRASSD; g.lineWidth = 3.5; g.stroke();
        rr(g, lx - 15, 288, 30, 10, 4); fs(g, BRASSD, 3.5);
        // the shingle roof: a wide eave, three rows of round-ended shingles, a darker underside, a gold finial
        const roof = () => { g.beginPath(); g.moveTo(x - 44, 100); g.quadraticCurveTo(x - 22, 72, x, 38); g.quadraticCurveTo(x + 22, 72, x + 44, 100); g.closePath(); };
        roof(); g.fillStyle = RED; g.fill(); g.save(); roof(); g.clip();
        g.fillStyle = ROOFL; g.beginPath(); g.moveTo(x - 60, 104); g.quadraticCurveTo(x - 26, 70, x - 2, 30); g.lineTo(x - 10, 104); g.closePath(); g.fill();
        g.strokeStyle = ROOFD; g.lineWidth = 3.5;
        for (const [y, n] of [[66, 3], [84, 5]]) { g.beginPath(); for (let k = 0; k < n; k++) { const sx = x - (n - 1) * 9 + k * 18; g.moveTo(sx - 9, y); g.quadraticCurveTo(sx, y + 9, sx + 9, y); } g.stroke(); }
        g.restore(); roof(); g.strokeStyle = O; g.lineWidth = 5.5; g.stroke();
        rr(g, x - 46, 96, 92, 12, 6); fs(g, ROOFD, 4.5);
        circ(g, x, 34, 7); fs(g, GOLD, 3.5);
      }
    });
  }
  // the pier each main cable dives into at the bridge's ends (prop audit: the old banded clamp read as a beehive): a
  // tapered pier of coursed stone with a shaded side and a royal crest plaque, a mossy coping, and on top a flat brass
  // saddle plate with two big bolts, two cheek plates and a pin through the cable's eye, the cable running into it
  // (200 x 300, drawn 400 wide: the cable ends 560 up, at the eye's top, x 100 y 20)
  function anchor() {
    return bake(200, 300, (g) => {
      shadow(g, 100, 296, 84, 5);
      const pier = () => { g.beginPath(); g.moveTo(26, 300); g.lineTo(42, 112); g.lineTo(158, 112); g.lineTo(174, 300); g.closePath(); };
      pier(); g.fillStyle = STONE; g.fill(); g.save(); pier(); g.clip();
      bricks(g, 20, 112, 180, 300, 30, 46, 13);
      g.fillStyle = "rgba(110,120,170,.16)"; g.beginPath(); g.moveTo(128, 112); g.lineTo(200, 112); g.lineTo(200, 300); g.lineTo(140, 300); g.closePath(); g.fill();
      g.restore(); pier(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 30, 286, 140, 14, 5); fs(g, STONED, 4.5);   // the plinth
      // the crest plaque: a royal blue shield in a gold rim with a gold star
      const shield = (s) => { g.beginPath(); g.moveTo(100 - 24 * s, 186 - 26 * s); g.lineTo(100 + 24 * s, 186 - 26 * s); g.lineTo(100 + 24 * s, 186 + 2 * s); g.quadraticCurveTo(100 + 20 * s, 186 + 24 * s, 100, 186 + 34 * s); g.quadraticCurveTo(100 - 20 * s, 186 + 24 * s, 100 - 24 * s, 186 + 2 * s); g.closePath(); };
      shield(1.18); fs(g, BRASS, 4.5); shield(0.92); g.fillStyle = ROYAL; g.fill();
      g.save(); shield(0.92); g.clip(); g.fillStyle = ROYALD; g.fillRect(100, 140, 40, 90); g.restore();
      A.star(g, 100, 186, 14, 6); fs(g, BRASSL, 3);
      // the coping with a mossy cap draped over it
      rr(g, 30, 96, 140, 24, 8); fs(g, STONED, 5);
      g.beginPath(); g.moveTo(28, 104);
      for (const [x, y] of [[44, 116], [56, 108], [70, 122], [86, 110], [104, 118], [120, 108], [136, 124], [152, 110], [172, 106]]) g.quadraticCurveTo(x - 8, y + 6, x, y);
      g.lineTo(170, 96); g.quadraticCurveTo(100, 84, 30, 96); g.closePath(); fs(g, "#8fd07a", 4);
      g.beginPath(); g.moveTo(40, 96); g.quadraticCurveTo(80, 90, 110, 92); g.strokeStyle = "#b5e39a"; g.lineWidth = 4; g.stroke();
      for (const [x, y] of [[62, 112], [128, 116]]) { circ(g, x, y, 3.5); g.fillStyle = "#6cb85a"; g.fill(); }
      // the saddle: a wide flat plate with a darker lower edge and two big hex bolts
      const plate = () => rr(g, 34, 70, 132, 26, 6);
      plate(); g.fillStyle = BRASS; g.fill(); g.save(); plate(); g.clip(); g.fillStyle = BRASSD; g.fillRect(30, 86, 140, 14); g.fillStyle = BRASSL; g.fillRect(30, 70, 140, 6); g.restore(); plate(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      for (const x of [54, 146]) {
        g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g.lineTo(x + Math.cos(a) * 10, 82 + Math.sin(a) * 10); } g.closePath(); fs(g, BRASSL, 3.5);
        circ(g, x, 82, 3.5); g.fillStyle = BRASSD; g.fill();
      }
      // the cable running down into its eye round the pin (a teardrop loop), between two cheek plates
      const eye = () => { g.beginPath(); g.moveTo(100, 12); g.lineTo(100, 24); g.bezierCurveTo(116, 30, 116, 56, 100, 56); g.bezierCurveTo(84, 56, 84, 30, 100, 24); };
      eye(); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = CABLE; g.lineWidth = 7; g.stroke();
      g.strokeStyle = HANGC; g.lineWidth = 2.5; for (const y of [14]) { g.beginPath(); g.moveTo(97, y); g.lineTo(103, y + 3); g.stroke(); }
      rr(g, 92, 18, 16, 9, 3); fs(g, BRASSD, 3);   // the ferrule where the cable is swaged
      for (const x of [74, 126]) {
        const ch = () => { g.beginPath(); g.moveTo(x - 9, 72); g.lineTo(x - 9, 42); g.arc(x, 42, 9, Math.PI, 0); g.lineTo(x + 9, 72); g.closePath(); };
        ch(); g.fillStyle = BRASS; g.fill(); g.save(); ch(); g.clip(); g.fillStyle = BRASSD; g.fillRect(x + 2, 20, 10, 60); g.restore(); ch(); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke();
      }
      rr(g, 66, 37, 68, 11, 5); fs(g, BRASSD, 3.5);   // the pin
      for (const x of [68, 132]) { circ(g, x, 42.5, 6.5); fs(g, BRASSL, 3.5); }
    });
  }
  function spost() {   // a sky strip's low rail post: stone with a brass cap (60 x 200)
    return bake(60, 200, (g) => {
      // (second pass) dressed stone in bands with a shaded side, a gold collar under the cap, a cloud tuft at the foot
      const body = () => rr(g, 13, 40, 34, 150, 7);
      body(); g.fillStyle = STONE; g.fill();
      g.save(); body(); g.clip();
      g.fillStyle = STONED; g.fillRect(34, 40, 14, 160);
      g.fillStyle = MORTAR; for (const y of [78, 112, 146]) g.fillRect(13, y, 34, 4);
      g.fillStyle = CARVEL; g.fillRect(17, 50, 6, 22); g.fillRect(17, 84, 6, 22);
      g.restore();
      body(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 10, 50, 40, 12, 5); fs(g, BRASS, 4); g.fillStyle = BRASSD; g.fillRect(32, 53, 14, 6);
      rr(g, 7, 26, 46, 22, 8); fs(g, BRASS, 4.5); rr(g, 13, 30, 14, 6, 3); g.fillStyle = BRASSL; g.fill();
      circ(g, 30, 20, 9); fs(g, BRASSL, 3.5);
      cloud(g, [[14, 186, 11], [30, 180, 14], [46, 187, 10]], 197, 3.5, { curves: false });
    });
  }

  // ---------- the islands ----------
  function stree(v) {   // 0: a pink blossom tree, 1: a round mint tree, 2: a tall green topiary
    // (prop audit: stacked circles) a tapered barked trunk with a root flare; crowns built from pointed-leaf clumps
    // (mint), clipped scalloped tiers (topiary) or blossom clusters over a branch fork that shows through (blossom)
    return padBake("stree" + v, 16, 24, 260, 420, (g) => {
      shadow(g, 130, 412, 80, 7);
      const trunk = () => { g.beginPath(); g.moveTo(118, 230); g.lineTo(142, 230); g.lineTo(146, 380); g.quadraticCurveTo(150, 404, 170, 414); g.lineTo(90, 414); g.quadraticCurveTo(110, 404, 114, 380); g.closePath(); };
      const bark = () => {
        trunk(); g.fillStyle = LOG; g.fill(); g.save(); trunk(); g.clip();
        g.fillStyle = LOGD; g.fillRect(134, 220, 40, 200);
        for (const [x, y0, y1] of [[122, 250, 340], [128, 300, 400]]) { g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 4, (y0 + y1) / 2, x - 1, y1); g.strokeStyle = LOGD; g.lineWidth = 4; g.stroke(); }
        g.restore(); trunk(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      };
      if (v === 2) {
        bark();
        // clipped tiers, bottom up: a scalloped leafy edge, a darker underside, a lit upper-left, leaf ticks
        const TI = [[130, 252, 82, 50], [130, 172, 68, 42], [130, 104, 54, 36], [130, 46, 38, 30]];
        for (let i = TI.length - 1; i >= 0; i--) { const [x, y, rx, ry] = TI[i]; leafClump(g, x, y, rx, ry, 16, 0.1); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); }
        for (let i = 0; i < TI.length; i++) {
          const [x, y, rx, ry] = TI[i];
          leafClump(g, x, y, rx, ry, 16, 0.1); g.fillStyle = LEAF; g.fill();
          g.save(); leafClump(g, x, y, rx, ry, 16, 0.1); g.clip();
          g.fillStyle = LEAFD; g.beginPath(); g.ellipse(x, y + ry * 0.95, rx * 1.2, ry * 0.62, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#94dca6"; g.beginPath(); g.ellipse(x - rx * 0.3, y - ry * 0.38, rx * 0.5, ry * 0.34, -0.3, 0, Math.PI * 2); g.fill();
          g.strokeStyle = LEAFD; g.lineWidth = 3;
          for (const [dx, dy] of [[0.5, -0.1], [-0.05, 0.12], [0.25, 0.3], [-0.55, 0.05]]) { const cx = x + dx * rx, cy = y + dy * ry, q = ry * 0.16; g.beginPath(); g.moveTo(cx - q, cy - q * 0.7); g.lineTo(cx, cy); g.lineTo(cx + q, cy - q * 0.7); g.stroke(); }
          g.restore();
          if (i) { leafClump(g, x, y, rx, ry, 16, 0.1); g.strokeStyle = O; g.lineWidth = 5; g.save(); g.beginPath(); g.rect(0, y + ry * 0.2, 260, ry); g.clip(); leafClump(g, x, y, rx, ry, 16, 0.1); g.stroke(); g.restore(); }
        }
        // a gold ribbon round the bottom tier, tied in a bow
        g.beginPath(); g.moveTo(54, 236); g.quadraticCurveTo(130, 268, 206, 236); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 7; g.stroke();
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(130, 252); g.quadraticCurveTo(130 + s * 22, 234, 130 + s * 26, 252); g.quadraticCurveTo(130 + s * 22, 268, 130, 252); g.closePath(); fs(g, GOLD, 4); }
        circ(g, 130, 252, 6); fs(g, GOLDD, 3.5);
        circ(g, 130, 12, 8); fs(g, GOLD, 4);   // a gold ball on the top
        return;
      }
      if (v === 1) {
        bark();
        leafCrown(g, [[64, 206, 54], [196, 206, 54], [130, 236, 56], [130, 150, 80], [84, 118, 50], [176, 116, 48], [130, 74, 46]], ["#62bf96", MINT, "#cdf3df"], 6);
        for (const [x, y, r] of [[92, 122, 9], [164, 172, 8], [116, 216, 8], [180, 110, 8], [66, 196, 8], [200, 214, 7], [140, 70, 8]]) bloom(g, x, y, r * 1.3, "#fffaf3", GOLD, 2.4, x);
        return;
      }
      // the blossom tree: the trunk forks into branches; blossom clusters at their ends with gaps so the wood shows
      const BR = [[128, 240, 70, 170, 16], [132, 236, 196, 166, 15], [130, 236, 130, 120, 14], [96, 196, 60, 120, 10], [166, 196, 200, 112, 10]];
      for (const [x0, y0, x1, y1, w] of BR) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 6, (y0 + y1) / 2 + 8, x1, y1); g.strokeStyle = O; g.lineWidth = w + 10; g.stroke(); }
      for (const [x0, y0, x1, y1, w] of BR) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 6, (y0 + y1) / 2 + 8, x1, y1); g.strokeStyle = LOG; g.lineWidth = w; g.stroke(); }
      bark();
      const pal = ["#ee8fae", BLOSSOM, "#ffd9e4"];
      const CL = [[60, 168, 46], [204, 162, 44], [130, 104, 52], [72, 104, 36], [190, 96, 38], [132, 196, 30], [130, 48, 34]];
      leafCrown(g, CL, pal, 6, false);
      // the blossoms: five-petal flowers in a deeper pink and cream, in clusters
      seed = 23;
      for (const [x, y, r] of CL) for (let k = 0; k < 4; k++) { const a = rnd() * Math.PI * 2, d = r * (0.2 + rnd() * 0.5); bloom(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 11 + rnd() * 3, k % 2 ? "#fffaf3" : "#f7a3bd", k % 2 ? "#f592ad" : GOLD, 2.4, a); }
    });
  }
  function sflowers() {   // (prop audit) a little garden tuft: daisies, tulip cups and bell flowers on leafy stems
    return bake(160, 90, (g) => {
      const GR = "#6cb85a", GRL = "#8fd07a", lw = 2.4;
      // stems and leaves (x, top y, bend)
      const F = [[24, 34, -6, "bell"], [48, 22, 4, "daisy"], [72, 40, -3, "tulip"], [94, 18, 5, "daisy2"], [116, 32, -4, "tulip2"], [138, 26, 6, "bell2"]];
      for (const [x, ty, bd] of F) stalk(g, [x, 84, x + bd, (84 + ty) / 2, x + bd * 0.4, ty + 6], 3);
      for (const [x, ty, bd] of F) { const my = (84 + ty) / 2 + 8; leaf(g, x + bd * 0.5, my, 18, bd > 0 ? -2.5 : -0.6, GR, lw); }
      for (const [x, ty, bd, kind] of F) {
        const hx = x + bd * 0.4, hy = ty;
        if (kind === "daisy") bloom(g, hx, hy, 13, "#fffaf3", GOLD, lw, 0.2);
        else if (kind === "daisy2") bloom(g, hx, hy, 13, "#ffd45e", "#c9803a", lw, 0.5);
        else if (kind === "tulip" || kind === "tulip2") {
          const c = kind === "tulip" ? "#f58fa8" : CORAL, d = A.shade(c, -0.16);
          const cup = () => { g.beginPath(); g.moveTo(hx - 9, hy - 2); g.quadraticCurveTo(hx - 10, hy - 12, hx - 8, hy - 16); g.lineTo(hx - 4, hy - 9); g.lineTo(hx, hy - 17); g.lineTo(hx + 4, hy - 9); g.lineTo(hx + 8, hy - 16); g.quadraticCurveTo(hx + 10, hy - 12, hx + 9, hy - 2); g.quadraticCurveTo(hx, hy + 6, hx - 9, hy - 2); g.closePath(); };
          cup(); g.fillStyle = c; g.fill(); g.save(); cup(); g.clip(); g.fillStyle = d; g.fillRect(hx - 12, hy - 1, 24, 10); g.fillRect(hx + 2, hy - 20, 10, 30); g.restore();
          cup(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
        } else {   // two bells drooping off an arched tip
          const c = kind === "bell" ? LILAC : ROYALL, d = A.shade(c, -0.2), s = kind === "bell" ? 1 : -1;
          g.beginPath(); g.moveTo(hx, hy + 4); g.quadraticCurveTo(hx + s * 4, hy - 8, hx + s * 14, hy - 4); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = GR; g.lineWidth = 3; g.stroke();
          for (const [bx, by, r] of [[hx - s * 1, hy + 6, 1], [hx + s * 14, hy, 0.8]]) {
            const bell = () => { g.beginPath(); g.moveTo(bx - 4 * r, by); g.quadraticCurveTo(bx - 7 * r, by + 6 * r, bx - 9 * r, by + 13 * r); g.quadraticCurveTo(bx - 6 * r, by + 11 * r, bx - 3 * r, by + 14 * r); g.quadraticCurveTo(bx, by + 11 * r, bx + 3 * r, by + 14 * r); g.quadraticCurveTo(bx + 6 * r, by + 11 * r, bx + 9 * r, by + 13 * r); g.quadraticCurveTo(bx + 7 * r, by + 6 * r, bx + 4 * r, by); g.quadraticCurveTo(bx, by - 3 * r, bx - 4 * r, by); g.closePath(); };
            bell(); g.fillStyle = c; g.fill(); g.save(); bell(); g.clip(); g.fillStyle = d; g.fillRect(bx - 12 * r, by + 9 * r, 24 * r, 8 * r); g.fillRect(bx + 2 * r, by - 4 * r, 10 * r, 14 * r); g.restore();
            bell(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
          }
        }
      }
      // the grass tuft they grow from: pointed blades, a darker back row, flat on the ground
      const tuft = (x0, x1, yt, n, col) => { g.beginPath(); g.moveTo(x0, 89); const st = (x1 - x0) / n; for (let k = 0; k < n; k++) { const x = x0 + k * st; g.quadraticCurveTo(x + st * 0.2, yt + (k % 2 ? 6 : 0) + 8, x + st * 0.5 + (k % 3 - 1) * 2, yt + (k % 2 ? 6 : 0)); g.quadraticCurveTo(x + st * 0.7, yt + 10, x + st, 82); } g.lineTo(x1, 89); g.closePath(); fs(g, col, lw); };
      tuft(8, 152, 62, 12, GR);
      tuft(14, 146, 70, 10, GRL);
    });
  }
  function cpuff() {   // a cloud puff resting on the island's edge (prop audit: one cream silhouette, a flat lit top)
    return padBake("cpuff", 24, 0, 360, 190, (g) => { cloud(g, [[90, 124, 58], [170, 96, 78], [260, 118, 64], [318, 148, 38], [40, 152, 36]], 188, 4.5); });
  }
  function chouse(v) {   // a little round cloud house: pastel walls, a dome roof, a chimney with a puff, window boxes, a step
    const wall = v ? "#ffd2dc" : "#d8f3e6", roofC = v ? ROYALL : CORAL, roofD = v ? "#5f84e6" : CORALD, roofL = v ? "#a6bdf6" : "#f7aa9c";
    return bake(440, 420, (g) => {
      rr(g, 280, 74, 40, 90, 6); fs(g, STONED, 5);   // the chimney
      g.fillStyle = "#d8bea4"; g.fillRect(304, 82, 13, 78);
      rr(g, 272, 66, 56, 16, 6); fs(g, STONE, 4.5);
      cloud(g, [[290, 46, 16], [314, 34, 20], [338, 42, 14]], 58, 3.5, { curves: 1, under: 0.3 });   // its puff of smoke
      const body = () => rr(g, 100, 170, 240, 190, 50);
      body(); g.fillStyle = wall; g.fill(); g.save(); body(); g.clip(); g.fillStyle = A.shade(wall, -0.08); g.fillRect(290, 160, 60, 210); g.restore(); body(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      const dome = () => { g.beginPath(); g.moveTo(84, 196); g.quadraticCurveTo(90, 60, 220, 56); g.quadraticCurveTo(350, 60, 356, 196); g.closePath(); };
      dome(); g.fillStyle = roofC; g.fill(); g.save(); dome(); g.clip();
      g.fillStyle = roofL; g.beginPath(); g.moveTo(80, 200); g.quadraticCurveTo(96, 74, 200, 62); g.quadraticCurveTo(150, 100, 130, 200); g.closePath(); g.fill();
      g.fillStyle = roofD; g.fillRect(60, 176, 320, 30);
      g.strokeStyle = roofD; g.lineWidth = 4; for (const y of [110, 148]) { g.beginPath(); for (let x = 70; x < 380; x += 34) { g.moveTo(x, y); g.quadraticCurveTo(x + 17, y + 14, x + 34, y); } g.stroke(); }
      g.restore(); dome(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      circ(g, 220, 48, 13); fs(g, GOLD, 4);
      for (const x of [150, 290]) {
        circ(g, x, 250, 26); fs(g, "#ffe7a8", 5); g.beginPath(); g.moveTo(x - 26, 250); g.lineTo(x + 26, 250); g.moveTo(x, 224); g.lineTo(x, 276); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke();
        // a window box of flowers under it
        for (const [dx, c] of [[-20, PINK], [-4, YEL], [12, v ? CORAL : LILAC], [24, PINK]]) { leaf(g, x + dx, 282, 14, -1.9 + (dx % 3) * 0.3, "#6cb85a", 2.5); }
        for (const [dx, c] of [[-18, PINK], [0, YEL], [18, v ? CORAL : LILAC]]) bloom(g, x + dx, 276, 11, c, c === YEL ? "#c9803a" : GOLD, 2.5, dx);
        rr(g, x - 32, 282, 64, 18, 5); fs(g, WOODB, 4.5); g.fillStyle = WOODBD; g.fillRect(x - 28, 293, 56, 4);
      }
      const door = () => { g.beginPath(); g.moveTo(196, 352); g.lineTo(196, 300); g.quadraticCurveTo(220, 270, 244, 300); g.lineTo(244, 352); g.closePath(); };
      door(); g.fillStyle = TEAL; g.fill(); g.save(); door(); g.clip(); g.fillStyle = "#62b0a7"; g.fillRect(222, 270, 30, 90); g.restore(); door(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      circ(g, 234, 324, 4.5); fs(g, GOLD, 2.5);
      cloud(g, [[56, 384, 44], [134, 392, 48], [220, 402, 46], [306, 392, 50], [386, 382, 40]], 418, 6, { curves: 3 });
      rr(g, 184, 350, 72, 16, 6); fs(g, STONED, 4.5);   // the door step, on the cloud
      g.fillStyle = "#f6e9da"; g.fillRect(190, 353, 60, 4);
    });
  }
  function spire() {   // a tall sandstone rock spire with grassy ledges and a little blossom tree with a bench on top
    return padBake("spire", 40, 70, 360, 1000, (g) => {
      const TAN = ROCK, TAN2 = "#ebcfa6", RIM = "#b98d64";
      const shape = () => { g.beginPath(); g.moveTo(20, 1000); g.lineTo(60, 640); g.lineTo(40, 420); g.lineTo(90, 200); g.lineTo(120, 120); g.lineTo(250, 110); g.lineTo(290, 260); g.lineTo(320, 520); g.lineTo(300, 760); g.lineTo(344, 1000); g.closePath(); };
      shape(); g.fillStyle = TAN; g.fill(); g.save(); shape(); g.clip();
      // (prop audit) bold strata: alternating bands in two tans, a darker lip under each ledge, a shaded right side
      const LEDGES = [120, 190, 290, 400, 520, 640, 770, 890, 1010];
      const wv = (x, k) => LEDGES[k] + Math.sin(x / 46 + k * 1.7) * 9;
      for (let k = 0; k < LEDGES.length - 1; k++) {
        g.beginPath(); for (let x = -10; x <= 370; x += 10) g.lineTo(x, wv(x, k)); for (let x = 370; x >= -10; x -= 10) g.lineTo(x, wv(x, k + 1)); g.closePath();
        g.fillStyle = k % 2 ? TAN2 : TAN; g.fill();
        g.beginPath(); for (let x = -10; x <= 370; x += 10) g.lineTo(x, wv(x, k + 1) - 4); g.strokeStyle = RIM; g.lineWidth = 7; g.stroke();
        g.beginPath(); for (let x = -10; x <= 370; x += 10) g.lineTo(x, wv(x, k) + 6); g.strokeStyle = "#f7e2c2"; g.lineWidth = 5; g.stroke();
      }
      g.beginPath(); g.moveTo(230, 100); g.lineTo(290, 260); g.lineTo(320, 520); g.lineTo(300, 760); g.lineTo(344, 1000); g.lineTo(220, 1000); g.lineTo(240, 700); g.lineTo(220, 400); g.closePath(); g.fillStyle = "rgba(150,100,62,.26)"; g.fill();
      g.restore(); shape(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // ledges jutting out of the face, each with a grassy cap and a tiny flower
      for (const [x, y, w, s, f] of [[56, 412, 64, -1, PINK], [304, 516, 60, 1, YEL], [68, 636, 70, -1, "#fffaf3"], [300, 762, 56, 1, LILAC], [46, 890, 72, -1, PINK]]) {
        const sh = () => { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(x + w / 2 - (s > 0 ? 0 : 18), y + 22); g.quadraticCurveTo(x, y + 30, x - w / 2 + (s > 0 ? 18 : 0), y + 22); g.closePath(); };
        sh(); g.fillStyle = TAN2; g.fill(); g.save(); sh(); g.clip(); g.fillStyle = RIM; g.fillRect(x - w, y + 14, w * 2, 20); g.restore(); sh(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
        g.beginPath(); g.moveTo(x - w / 2 - 4, y + 4); for (let k = 0; k < 6; k++) { const xx = x - w / 2 + (k + 1) * (w + 8) / 6 - 4; g.quadraticCurveTo(xx - (w + 8) / 12 - 3, y - (k % 2 ? 20 : 12), xx - (w + 8) / 12, y - (k % 2 ? 22 : 14)); g.quadraticCurveTo(xx - 4, y - 4, xx, y + 4); } g.quadraticCurveTo(x, y + 14, x - w / 2 - 4, y + 4); g.closePath(); fs(g, "#8fd07a", 5);
        bloom(g, x + w * 0.16 * s, y - 18, 11, f, f === YEL ? "#c9803a" : GOLD, 2.6, x);
      }
      // the grassy top, a little blossom tree and a bench beside it
      g.beginPath(); g.moveTo(96, 140); for (let k = 0; k < 9; k++) { const xx = 96 + (k + 1) * 20; g.quadraticCurveTo(xx - 12, 102 - (k % 2 ? 10 : 2), xx - 10, 100 - (k % 2 ? 12 : 4)); g.quadraticCurveTo(xx - 4, 116, xx, 118); } g.quadraticCurveTo(200, 168, 96, 140); g.closePath(); fs(g, "#8fd07a", 6);
      g.beginPath(); g.moveTo(110, 136); g.quadraticCurveTo(170, 150, 270, 128); g.strokeStyle = "#6cb85a"; g.lineWidth = 6; g.stroke();
      // the bench: two legs, a seat and a back rail in warm wood
      for (const x of [214, 254]) { rr(g, x - 4, 82, 8, 30, 3); fs(g, WOODBD, 4); }
      rr(g, 202, 78, 64, 12, 4); fs(g, WOODB, 4.5); rr(g, 204, 56, 60, 10, 4); fs(g, WOODB, 4.5); for (const x of [212, 256]) { rr(g, x - 3, 62, 6, 18, 2); fs(g, WOODBD, 3); }
      // the tree: a short trunk, a branch, and a blossom crown
      g.beginPath(); g.moveTo(140, 112); g.quadraticCurveTo(146, 70, 154, 40); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = LOG; g.lineWidth = 12; g.stroke();
      g.beginPath(); g.moveTo(148, 70); g.quadraticCurveTo(128, 50, 116, 34); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = LOG; g.lineWidth = 7; g.stroke();
      const CL = [[116, 8, 30], [178, 4, 32], [148, -22, 36], [140, 22, 26]];
      leafCrown(g, CL, ["#ee8fae", BLOSSOM, "#ffd9e4"], 5.5, false);
      for (const [x, y, c] of [[110, 4, "#fffaf3"], [126, 22, "#f7a3bd"], [150, -28, "#fffaf3"], [176, 8, "#f7a3bd"], [190, -2, "#fffaf3"], [140, -6, "#f7a3bd"], [162, 24, "#fffaf3"]]) bloom(g, x, y, 11, c, c === "#fffaf3" ? "#f592ad" : GOLD, 2.4, x);
      cloud(g, [[30, 566, 40], [90, 590, 46], [16, 606, 30], [140, 610, 28]], 636, 5, { curves: 1 });   // a wisp of cloud round its waist
    }, 1.4);
  }
  // a floating isle: a grassy top with trees or a cloud house, a rocky underside, a waterfall spilling off into a cloud
  function fisle(v, f) {
    return bake(600, 780, (g) => {
      const rock = () => { g.beginPath(); g.moveTo(26, 160); g.quadraticCurveTo(30, 300, 130, 340); g.quadraticCurveTo(170, 440, 260, 450); g.quadraticCurveTo(300, 500, 340, 446); g.quadraticCurveTo(450, 420, 470, 330); g.quadraticCurveTo(570, 290, 574, 160); g.closePath(); };
      rock(); g.fillStyle = ROCK; g.fill(); g.save(); g.clip();
      ell(g, 360, 330, 150, 80); g.fillStyle = ROCKD; g.fill();
      for (const [x, y, r] of [[150, 230, 26], [300, 300, 20], [430, 250, 24], [250, 380, 16]]) { circ(g, x, y, r); g.fillStyle = "rgba(255,255,255,.22)"; g.fill(); }
      g.restore(); rock(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      // the waterfall, from a notch near the right edge, all the way down into a cloud
      const wx = v ? 160 : 430;
      g.beginPath(); g.moveTo(wx - 22, 168); g.quadraticCurveTo(wx - 34, 450, wx - 26, 720); g.lineTo(wx + 26, 720); g.quadraticCurveTo(wx + 34, 450, wx + 22, 168); g.closePath(); fs(g, WATER, 5);
      g.save(); g.clip();
      for (let k = 0; k < 12; k++) { const y = 160 + ((k * 52 + f * 18) % 580), x = wx - 20 + (k * 13) % 34; rr(g, x, y, 7, 34 + (k % 3) * 12, 4); g.fillStyle = k % 2 ? CREAM : WATERL; g.fill(); }
      g.restore();
      puffs(g, [[wx - 60, 730, 34], [wx, 716, 46], [wx + 60, 734, 34]], CREAM, 2.5, CSH);
      // the grassy top
      ell(g, 300, 160, 280, 44); fs(g, "#8fdc7a", 7);
      ell(g, 240, 146, 140, 16); g.fillStyle = "rgba(255,255,255,.25)"; g.fill();
      if (v) {
        rr(g, 380, 60, 140, 92, 36); fs(g, "#ffd2dc", 5);
        g.beginPath(); g.moveTo(370, 80); g.quadraticCurveTo(376, 10, 450, 8); g.quadraticCurveTo(524, 10, 530, 80); g.closePath(); fs(g, ROYALL, 5);
        circ(g, 450, 108, 16); fs(g, "#ffe7a8", 4);
        rr(g, 232, 60, 16, 84, 5); fs(g, LOGD, 4); puffs(g, [[240, 50, 44], [210, 70, 30], [272, 70, 30]], MINT, 3, "#7fcda4");
      } else {
        // a little windmill tower (its sails turn, drawn live at MILL)
        g.beginPath(); g.moveTo(296, 152); g.lineTo(308, 70); g.lineTo(352, 70); g.lineTo(364, 152); g.closePath(); fs(g, CREAM, 5);
        g.beginPath(); g.moveTo(300, 74); g.quadraticCurveTo(330, 34, 360, 74); g.closePath(); fs(g, ROYALL, 5);
        rr(g, 320, 118, 20, 32, [10, 10, 0, 0]); fs(g, WOODB, 3.5); rr(g, 322, 86, 16, 18, 6); fs(g, LIT, 3);
        for (const [x, s, c] of [[140, 1, BLOSSOM], [230, 0.8, MINT]]) { rr(g, x - 8, 150 - 80 * s, 16, 80 * s, 5); fs(g, LOGD, 4); puffs(g, [[x, 150 - 90 * s, 44 * s], [x - 30 * s, 150 - 70 * s, 30 * s], [x + 30 * s, 150 - 70 * s, 30 * s]], c, 3, c === MINT ? "#7fcda4" : BLOSSOMD); }
      }
    }, 1.2);
  }
  // the windmill's sails on the tree isle: 4 lattice blades turning round the hub (image units of the 600 x 780 isle)
  const MILL = { x: 330, y: 62, r: 58 };
  function sails(g, x, y, r, a) {
    if (r < 2) return;
    const lw = Math.max(0.8, r * 0.07);
    g.save(); g.translate(x, y); g.rotate(a);
    for (let k = 0; k < 4; k++) {
      g.rotate(Math.PI / 2);
      g.beginPath(); g.rect(-lw * 0.6, -r, lw * 1.2, r); g.fillStyle = WOODB; g.fill();
      g.beginPath(); g.rect(lw * 0.6, -r * 0.96, r * 0.3, r * 0.7); g.fillStyle = CREAM; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    }
    g.beginPath(); g.arc(0, 0, r * 0.12, 0, Math.PI * 2); g.fillStyle = BRASS; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.restore();
  }
  function balloon(v) {   // a hot-air balloon: colour panels, a band, ropes, a wicker basket
    const cols = [[CORAL, YEL], [TEAL, CREAM], [ROYALL, CREAM]][v];
    return bake(300, 440, (g) => {
      const env = () => { g.beginPath(); g.moveTo(104, 300); g.bezierCurveTo(10, 220, 10, 20, 150, 16); g.bezierCurveTo(290, 20, 290, 220, 196, 300); g.closePath(); };
      env(); g.fillStyle = cols[0]; g.fill(); g.save(); g.clip();
      for (let k = -2; k <= 2; k += 2) { g.beginPath(); g.moveTo(150 + k * 30, 0); g.quadraticCurveTo(150 + k * 62, 150, 150 + k * 22, 310); g.lineTo(150 + (k + 1) * 22, 310); g.quadraticCurveTo(150 + (k + 1) * 62, 150, 150 + (k + 1) * 30, 0); g.closePath(); g.fillStyle = cols[1]; g.fill(); }
      g.fillStyle = "rgba(255,255,255,.22)"; ell(g, 100, 100, 26, 60, 0.2); g.fill();
      g.restore(); env(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 98, 286, 104, 20, 8); fs(g, GOLD, 5);
      g.beginPath(); g.moveTo(108, 306); g.lineTo(122, 370); g.moveTo(192, 306); g.lineTo(178, 370); g.moveTo(150, 306); g.lineTo(150, 370); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke();
      rr(g, 112, 366, 76, 60, 10); fs(g, WOODL, 5);
      g.beginPath(); g.moveTo(116, 390); g.lineTo(184, 390); g.moveTo(116, 408); g.lineTo(184, 408); g.strokeStyle = LOGD; g.lineWidth = 3; g.stroke();
    });
  }
  function rainbow() {   // a rainbow arching over the road, its feet in two clouds
    return padBake("rainbow", 44, 0, 1000, 540, (g) => {
      const cols = ["#ff8a8a", "#ffb36b", "#ffe08a", "#8fdc9a", SKYB, LILAC], R0 = 470, bw = 24;
      for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(500, 520, R0 - k * bw, Math.PI, 0); g.arc(500, 520, R0 - (k + 1) * bw, 0, Math.PI, true); g.closePath(); g.fillStyle = cols[k]; g.fill(); }
      g.beginPath(); g.arc(500, 520, R0, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.arc(500, 520, R0 - 6 * bw, Math.PI, 0); g.stroke();
      for (const x of [74, 926]) puffs(g, [[x - 50, 500, 40], [x, 482, 56], [x + 50, 500, 40]], CREAM, 3, CSH);
    }, 1);
  }
  // the bank of cloud you dive into (prop audit: it was stacked circles with highlights): one long bank with a gently
  // scalloped top, a pale blue-grey back range peeking over it, a flat cream body with a lighter top band, a pale blue
  // underside and a few darker inner curves; padded so nothing is cut at the sides or top
  function pwall() {
    return padBake("pwall", 110, 90, 1000, 420, (g) => {
      const back = [], front = [];
      for (let k = 0; k < 8; k++) back.push([40 + k * 132, 150 - Math.sin(k * 1.7 + 0.4) * 40, 96 + (k % 3) * 16]);
      for (let k = 0; k < 12; k++) front.push([10 + k * 86, 250 - Math.sin(k * 1.3) * 40 - (k % 2) * 22, 82 + (k % 3) * 18]);
      back.push([40, 350, 80], [960, 350, 80]); front.push([0, 352, 76], [1000, 340, 90]);   // the base, so the bank sits flat on it
      cloud(g, back, 420, 6, { body: "#e6eefa", light: "#f1f5fc", shade: "#d3dff2", line: "#bccde8", under: 0.5, curves: 3 });
      cloud(g, front, 420, 6, { curves: 5, under: 0.3 });
    }, 1.6);   // (soft cloud: 1.6x keeps it under 2000 px)
  }
  function hpar() {   // the hump bridge's stone parapet (Mr. Picky round 2: a plain slab): dressed stone blocks, a carved
    // coping with a lit edge and gold-capped end posts, a carved roundel in the middle, moss and a flower trailing over it
    return padBake("hpar", 8, 34, 300, 130, (g) => {
      const body = () => rr(g, 8, 40, 284, 86, 18);
      body(); g.fillStyle = STONE; g.fill(); g.save(); g.clip();
      bricks(g, 8, 52, 292, 126, 24, 54, 9);
      g.fillStyle = "rgba(150,110,80,.16)"; g.fillRect(8, 104, 284, 30);
      g.restore(); body(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      circ(g, 150, 88, 22); fs(g, STONED, 4); rosette(g, 150, 88, 15);
      rr(g, 0, 28, 300, 24, 10); fs(g, "#efdcc6", 5);
      g.beginPath(); g.moveTo(14, 34); g.lineTo(286, 34); g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 4; g.stroke();
      for (const x of [22, 278]) { rr(g, x - 16, 6, 32, 40, 8); fs(g, STONED, 4.5); circ(g, x, 2, 10); fs(g, GOLD, 4); }
      g.beginPath(); g.moveTo(60, 52); g.quadraticCurveTo(80, 70, 74, 96); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = "#8fdc7a"; g.lineWidth = 3; g.stroke();   // an ivy trail
      for (const [x, y] of [[66, 64], [78, 84], [72, 98]]) { ell(g, x, y, 8, 5, 0.6); fs(g, "#8fdc7a", 2.5); }
      circ(g, 228, 56, 7); fs(g, PINK, 3);
    });
  }
  // (Mr. Picky round 2: the islands' midground was trees only) a garden lamp: a carved stone plinth, a royal blue post
  // with brass bands, a brass lantern with lit glass (its glow is live) and a hanging basket of flowers on a scroll arm
  function slamp() {
    return padBake("slamp", 30, 24, 200, 560, (g) => {
      shadow(g, 100, 552, 60, 6);
      rr(g, 64, 470, 72, 86, 10); g.fillStyle = STONE; g.fill(); g.save(); rr(g, 64, 470, 72, 86, 10); g.clip(); bricks(g, 64, 480, 136, 556, 22, 36, 4); g.restore(); rr(g, 64, 470, 72, 86, 10); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 56, 458, 88, 20, 8); fs(g, STONED, 4.5);
      rr(g, 90, 150, 20, 312, 8); fs(g, ROYAL, 4.5);
      g.beginPath(); g.moveTo(96, 160); g.lineTo(96, 450); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 4; g.stroke();
      for (const y of [200, 330, 440]) { rr(g, 84, y, 32, 12, 5); fs(g, BRASS, 3.5); }
      // the scroll arm and the flower basket
      g.beginPath(); g.moveTo(110, 220); g.quadraticCurveTo(160, 210, 168, 250); g.quadraticCurveTo(170, 266, 156, 262); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = BRASS; g.lineWidth = 4.5; g.stroke();
      g.beginPath(); g.moveTo(168, 252); g.lineTo(168, 290); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.moveTo(146, 296); g.quadraticCurveTo(168, 336, 190, 296); g.closePath(); fs(g, WOODL, 4);
      for (const [x, y, c] of [[152, 292, PINK], [166, 284, CREAM], [180, 292, BLOSSOM], [160, 300, YEL], [176, 302, LILAC]]) { circ(g, x, y, 8); fs(g, c, 2.5); }
      ell(g, 150, 306, 8, 4, 0.6); fs(g, "#8fdc7a", 2.5); ell(g, 186, 308, 8, 4, -0.6); fs(g, "#8fdc7a", 2.5);
      // the lantern: a domed brass cap with a finial, lit glass panes, a brass base
      rr(g, 72, 136, 56, 18, 6); fs(g, BRASSD, 4.5);
      rr(g, 76, 66, 48, 72, 8); fs(g, LIT, 5);
      g.beginPath(); g.moveTo(100, 70); g.lineTo(100, 134); g.strokeStyle = BRASSD; g.lineWidth = 4; g.stroke();
      ell(g, 90, 92, 6, 14); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
      g.beginPath(); g.moveTo(66, 70); g.quadraticCurveTo(100, 22, 134, 70); g.closePath(); fs(g, BRASS, 5);
      circ(g, 100, 22, 9); fs(g, GOLD, 4);
    });
  }
  const SLAMP = { x: 100, y: 102 };   // the lantern's middle (image px, unpadded)
  function ppole() {   // a pennant pole (the flag is drawn live)
    // (second pass: it was a hairline) a thick two-tone wood pole with gold collars, a stone foot and a gold finial
    return bake(60, 480, (g) => {
      shadow(g, 30, 474, 26, 5);
      const pole = () => rr(g, 19, 34, 22, 410, 8);
      pole(); g.fillStyle = WOODB; g.fill(); g.save(); pole(); g.clip(); g.fillStyle = WOODBD; g.fillRect(32, 30, 12, 420); g.fillStyle = "#b67a48"; g.fillRect(22, 30, 5, 420); g.restore();
      pole(); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke();
      for (const y of [60, 250]) { rr(g, 15, y, 30, 12, 5); fs(g, BRASS, 4); g.fillStyle = BRASSD; g.fillRect(32, y + 3, 10, 6); }
      rr(g, 9, 426, 42, 46, 7); fs(g, STONE, 5); g.save(); rr(g, 9, 426, 42, 46, 7); g.clip(); g.fillStyle = STONED; g.fillRect(34, 420, 20, 60); g.fillStyle = MORTAR; g.fillRect(9, 446, 42, 4); g.restore(); rr(g, 9, 426, 42, 46, 7); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      rr(g, 14, 30, 32, 12, 5); fs(g, BRASS, 4);
      circ(g, 30, 20, 12); fs(g, GOLD, 4); circ(g, 26, 16, 4); g.fillStyle = BRASSL; g.fill();
    });
  }

  // ---------- the castle ----------
  // shared pieces: a flared conical roof in royal blue with tile rows, a gold eave band and a gold finial; a stone tower
  // body with lit arched windows and a shaded side; a hanging banner with a gold star
  // ---------- carved stone (ART ROUND 2, Jaime: "bricks, gorgeous engravings or carvings") ----------
  const MORTAR = "#d9bfa4", CARVE = "#b08664", CARVEL = "#fffaf1", SLIT = "#4f4663";
  // offset courses of dressed stone blocks, drawn inside the current clip: a few darker and paler stones, a lit top
  // edge and a soft shade under each block, mortar lines between
  function bricks(g, x0, y0, x1, y1, ch, bw, sd) {
    let s = sd || 7; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let y = y0, row = 0; y < y1; y += ch, row++) {
      const off = row % 2 ? bw / 2 : 0;
      for (let x = x0 - off; x < x1; x += bw) {
        const v = r(), w = bw * (0.85 + (row % 3) * 0.05);
        if (v < 0.18) { g.fillStyle = v < 0.07 ? "#dcc2a8" : "#e9d3bd"; g.fillRect(x + 1, y + 1, bw - 2, ch - 2); }
        else if (v > 0.9) { g.fillStyle = "#fcf3e8"; g.fillRect(x + 1, y + 1, bw - 2, ch - 2); }
        g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(x + ch * 0.12, y + ch * 0.1, w - ch * 0.4, ch * 0.13);
        g.fillStyle = "rgba(140,100,70,.12)"; g.fillRect(x + 2, y + ch * 0.74, bw - 4, ch * 0.24);
      }
      g.strokeStyle = MORTAR; g.lineWidth = Math.max(1.5, ch * 0.09); g.beginPath();
      g.moveTo(x0 - 4, y); g.lineTo(x1 + 4, y);
      for (let x = x0 - off; x < x1; x += bw) { g.moveTo(x, y); g.lineTo(x, y + ch); }
      g.stroke();
    }
  }
  // an engraved line: a dark cut with a pale lip just under it
  function cut(g, pts, lw) {
    for (const [col, dy, w] of [[CARVEL, lw * 0.7, lw * 0.8], [CARVE, 0, lw]]) {
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy))); g.strokeStyle = col; g.lineWidth = w; g.stroke();
    }
  }
  function rosette(g, cx, cy, r) {   // a carved six-petal rosette with a gold boss
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.save(); g.translate(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5); g.rotate(a); ell(g, 0, 0, r * 0.5, r * 0.28); g.fillStyle = CARVEL; g.fill(); g.strokeStyle = CARVE; g.lineWidth = Math.max(1.5, r * 0.12); g.stroke(); g.restore(); }
    circ(g, cx, cy, r * 0.3); fs(g, BRASS, Math.max(1.5, r * 0.12));
    circ(g, cx - r * 0.08, cy - r * 0.1, r * 0.1); g.fillStyle = BRASSL; g.fill();
  }
  // a carved frieze band: engraved edges, rosettes, gold-inlaid diamonds between them
  function frieze(g, x0, x1, y, h, lw) {
    rr(g, x0, y, x1 - x0, h, 4); fs(g, "#efdcc7", lw);
    cut(g, [[x0 + 6, y + h * 0.17], [x1 - 6, y + h * 0.17]], Math.max(1.5, h * 0.06));
    cut(g, [[x0 + 6, y + h * 0.8], [x1 - 6, y + h * 0.8]], Math.max(1.5, h * 0.06));
    const n = Math.max(2, Math.round((x1 - x0) / (h * 1.7))), st = (x1 - x0) / n;
    for (let k = 0; k < n; k++) {
      const cx = x0 + st * (k + 0.5), cy = y + h / 2;
      rosette(g, cx, cy, h * 0.3);
      if (k < n - 1) { const dx = cx + st / 2, d = h * 0.17; g.beginPath(); g.moveTo(dx, cy - d); g.lineTo(dx + d * 0.8, cy); g.lineTo(dx, cy + d); g.lineTo(dx - d * 0.8, cy); g.closePath(); fs(g, BRASS, Math.max(1.2, h * 0.05)); }
    }
  }
  // an arrow slit (a cross loop with round ends) in a carved stone frame
  function slit(g, x, y, h, lw) {
    const w = h * 0.42;
    rr(g, x - w / 2 - lw * 1.4, y - lw * 1.8, w + lw * 2.8, h + lw * 3.4, [w * 0.6, w * 0.6, lw, lw]); fs(g, "#efdcc7", lw * 0.7);
    rr(g, x - w / 2 - lw * 2, y + h + lw * 0.6, w + lw * 4, lw * 1.4, lw * 0.4); fs(g, STONED, lw * 0.55);
    g.fillStyle = SLIT;
    rr(g, x - h * 0.065, y, h * 0.13, h, h * 0.06); g.fill();
    rr(g, x - w * 0.42, y + h * 0.36, w * 0.84, h * 0.1, h * 0.05); g.fill();
    for (const [cx, cy] of [[x, y + h * 0.03], [x, y + h * 0.97], [x - w * 0.4, y + h * 0.41], [x + w * 0.4, y + h * 0.41]]) { circ(g, cx, cy, h * 0.075); g.fill(); }
  }
  // a hood mould over an arched window: a carved drip band with little gold end stops
  function hood(g, x, y, w, lw) {
    g.beginPath(); g.arc(x, y + w / 2, w / 2 + lw * 1.6, Math.PI, 0); g.strokeStyle = O; g.lineWidth = lw * 2.4; g.stroke();
    g.strokeStyle = "#efdcc7"; g.lineWidth = lw * 1.3; g.stroke();
    for (const s of [-1, 1]) { circ(g, x + s * (w / 2 + lw * 1.6), y + w / 2 + lw * 0.6, lw * 0.9); fs(g, BRASS, lw * 0.4); }
    circ(g, x, y - lw * 1.6, lw * 0.9); fs(g, BRASSL, lw * 0.4);
  }
  function roof(g, cx, by, hw, h, col, lw) {
    lw = lw || 7;
    const path = () => { g.beginPath(); g.moveTo(cx - hw, by); g.quadraticCurveTo(cx - hw * 0.3, by - h * 0.4, cx, by - h); g.quadraticCurveTo(cx + hw * 0.3, by - h * 0.4, cx + hw, by); g.closePath(); };
    path(); g.fillStyle = col || ROYAL; g.fill();
    g.save(); path(); g.clip();
    // fish-scale slates: rows of little scallops, each with a pale rim, for depth
    const sr = Math.max(5, hw * 0.13), rows = Math.ceil(h / (sr * 1.1));
    g.lineWidth = Math.max(1.5, lw * 0.32);
    for (let k = 0; k < rows; k++) {
      const y = by - k * sr * 1.1, off = k % 2 ? sr : 0;
      g.beginPath(); for (let x = cx - hw - sr * 2 + off; x < cx + hw + sr; x += sr * 2) { g.moveTo(x + sr, y - sr * 0.2); g.arc(x, y - sr * 0.2, sr, 0, Math.PI); }
      g.strokeStyle = "rgba(20,30,100,.25)"; g.stroke();
      g.beginPath(); for (let x = cx - hw - sr * 2 + off; x < cx + hw + sr; x += sr * 2) { g.moveTo(x + sr * 0.7, y - sr * 0.3); g.arc(x, y - sr * 0.45, sr * 0.72, 0.3, Math.PI - 0.3); }
      g.strokeStyle = "rgba(255,255,255,.16)"; g.stroke();
    }
    g.fillStyle = "rgba(20,30,90,.16)"; g.beginPath(); g.moveTo(cx + hw * 0.15, by + 2); g.lineTo(cx, by - h); g.lineTo(cx + hw + 4, by + 2); g.closePath(); g.fill();
    g.restore();
    path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(cx - hw * 0.6, by - h * 0.08); g.quadraticCurveTo(cx - hw * 0.3, by - h * 0.5, cx - hw * 0.06, by - h * 0.86); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = Math.max(3, hw * 0.08); g.stroke();
    rr(g, cx - hw - lw * 0.4, by - lw * 0.9, hw * 2 + lw * 0.8, lw * 2.1, lw); fs(g, BRASS, lw * 0.7);
    g.beginPath(); g.moveTo(cx, by - h); g.lineTo(cx, by - h - hw * 0.34); g.strokeStyle = O; g.lineWidth = Math.max(3, lw * 0.7); g.stroke();
    circ(g, cx, by - h - hw * 0.1, Math.max(4, hw * 0.09)); fs(g, BRASSL, lw * 0.55);
  }
  function win(g, x, y, w, h, lw) {   // a lit arched window with a stone sill
    g.beginPath(); g.moveTo(x - w / 2, y + h); g.lineTo(x - w / 2, y + w / 2); g.arc(x, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y + h); g.closePath(); fs(g, LIT, lw);
    g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y + h); g.strokeStyle = "rgba(200,140,60,.45)"; g.lineWidth = Math.max(1.5, w * 0.12); g.stroke();
    rr(g, x - w / 2 - lw * 0.6, y + h - lw * 0.4, w + lw * 1.2, lw * 1.4, lw * 0.5); fs(g, STONED, lw * 0.6);
  }
  function banner(g, x, y, w, h, col, lw) {   // a hanging banner: a pole, a swallowtail cloth, a gold star
    const cloth = (ins) => { g.beginPath(); g.moveTo(x - w / 2 + ins, y + ins * 0.4); g.lineTo(x + w / 2 - ins, y + ins * 0.4); g.lineTo(x + w / 2 - ins, y + h - ins * 1.3); g.lineTo(x, y + h * 0.82 - ins * 0.9); g.lineTo(x - w / 2 + ins, y + h - ins * 1.3); g.closePath(); };
    cloth(0); fs(g, col || ROYAL, lw);
    g.save(); cloth(0); g.clip(); g.fillStyle = "rgba(20,30,90,.16)"; g.fillRect(x + w * 0.22, y, w, h); g.restore();   // a fold in the cloth
    // the embroidered edge: a gold braid with a running stitch inside it
    cloth(lw * 1.1); g.strokeStyle = BRASS; g.lineWidth = Math.max(2, lw * 0.75); g.stroke();
    g.setLineDash([Math.max(2, lw * 0.6), Math.max(2, lw * 0.6)]); cloth(lw * 2.3); g.strokeStyle = BRASSL; g.lineWidth = Math.max(1, lw * 0.32); g.stroke(); g.setLineDash([]);
    // an embroidered star in a ring of gold dots, tiny scrolls under it
    const sy = y + h * 0.4, R = w * 0.3;
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; circ(g, x + Math.cos(a) * R, sy + Math.sin(a) * R, Math.max(1.2, w * 0.03)); g.fillStyle = BRASSL; g.fill(); }
    A.star(g, x, sy, w * 0.22, w * 0.095); fs(g, BRASSL, lw * 0.55);
    if (h > w * 1.6) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y + h * 0.64); g.quadraticCurveTo(x + s * w * 0.2, y + h * 0.58, x + s * w * 0.24, y + h * 0.66); g.strokeStyle = BRASSL; g.lineWidth = Math.max(1.5, lw * 0.4); g.stroke(); }
    for (const [tx, ty] of [[x - w / 2 + lw * 0.6, y + h], [x, y + h * 0.82], [x + w / 2 - lw * 0.6, y + h]]) {   // gold tassels on the points
      g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx, ty + lw * 1.6); g.strokeStyle = O; g.lineWidth = Math.max(1.5, lw * 0.4); g.stroke();
      g.beginPath(); g.moveTo(tx - lw * 0.8, ty + lw * 3.4); g.quadraticCurveTo(tx, ty + lw * 0.8, tx + lw * 0.8, ty + lw * 3.4); g.closePath(); fs(g, BRASS, lw * 0.4);
    }
    rr(g, x - w / 2 - lw * 1.4, y - lw, w + lw * 2.8, lw * 2, lw); fs(g, WOODB, lw * 0.6);
    for (const s of [-1, 1]) { circ(g, x + s * (w / 2 + lw * 1.4), y, lw * 1.1); fs(g, BRASS, lw * 0.45); }
  }
  function tbody(g, x, top, w, base, lw, rows) {   // a stone tower body in coursed blocks, crenels, framed windows and a shaded side
    const body = () => rr(g, x - w / 2, top, w, base - top, Math.min(18, w * 0.08));
    body(); g.fillStyle = STONE; g.fill();
    g.save(); body(); g.clip(); bricks(g, x - w / 2, top + lw, x + w / 2, base, Math.max(13, w * 0.1), Math.max(26, w * 0.22), Math.round(x + top)); g.restore();
    body(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    rr(g, x + w * 0.22, top + lw, w * 0.24, base - top - lw * 2, w * 0.06); g.fillStyle = "rgba(90,110,170,.12)"; g.fill();
    if (w >= 100) { frieze(g, x - w / 2 + lw * 0.3, x + w / 2 - lw * 0.3, top + lw, Math.max(14, w * 0.11), lw * 0.6); }
    const n = rows || 3, ww = Math.max(10, w * 0.16);
    for (let k = 0; k < n; k++) {
      const y = top + (base - top) * (0.16 + k * 0.72 / n);
      if (k % 2 && w >= 100) slit(g, x, y, ww * 1.8, lw * 0.55);
      else { win(g, x, y, ww, ww * 2, lw * 0.6); if (w >= 100) hood(g, x, y, ww, lw * 0.55); }
    }
  }
  function ctower(f) {   // a round tower: a blue cone roof with gold trim, a hanging banner and a flapping pennant (three frames)
    return bake(300, 820, (g) => {
      g.translate(0, 40);
      shadow(g, 150, 770, 130, 8);
      tbody(g, 150, 230, 212, 774, 7, 3);
      for (let x = 44; x < 256; x += 42) { rr(g, x, 214, 30, 30, 4); fs(g, STONE, 5); }
      rr(g, 40, 236, 220, 14, 6); fs(g, STONED, 4);
      banner(g, 92, 280, 44, 150, ROYAL, 4);
      roof(g, 150, 228, 128, 190, ROYAL, 7);
      const sw = [0, 8, -6][f];
      g.beginPath(); g.moveTo(150, 0); g.lineTo(150, -36); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.moveTo(152, -34); g.quadraticCurveTo(190, -32 + sw, 232, -20 + sw); g.lineTo(200, -12 + sw * 0.5); g.lineTo(230, -2 + sw); g.quadraticCurveTo(190, -6, 152, 0); g.closePath(); fs(g, CORAL, 4);
    });
  }
  function cwall() {   // a run of crenellated castle wall with arrow slits, a gold-trimmed blue banner and lanterns
    return bake(520, 300, (g) => {
      shadow(g, 260, 294, 250, 6);
      rr(g, 6, 90, 508, 206, 8); g.fillStyle = STONE; g.fill();
      g.save(); rr(g, 6, 90, 508, 206, 8); g.clip(); bricks(g, 6, 128, 514, 296, 28, 64, 11); g.restore();
      rr(g, 6, 90, 508, 206, 8); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      for (let x = 6; x < 514; x += 64) { rr(g, x, 56, 40, 44, 5); fs(g, STONE, 6); g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(x + 6, 62, 26, 5); }
      frieze(g, 6, 514, 96, 32, 4);
      for (const x of [90, 430]) slit(g, x, 152, 64, 4.5);
      banner(g, 260, 128, 90, 150, ROYAL, 5);
      for (const x of [170, 350]) { rr(g, x - 12, 150, 24, 34, 8); fs(g, LIT, 4); rr(g, x - 16, 142, 32, 10, 4); fs(g, WOODB, 3); }
    });
  }
  function keep() {   // the great keep: layered towers with blue cones and gold trim, many lit windows, banners, a rose window
    return bake(1000, 1100, (g) => {
      g.translate(0, 140);
      shadow(g, 500, 948, 470, 10);
      const tw = (x, y, w, flag) => {
        tbody(g, x, y, w, 950, 7, Math.max(2, Math.round((950 - y) / 150)));
        for (let xx = x - w / 2; xx < x + w / 2 - 6; xx += w / 5) { rr(g, xx, y - 22, w / 8, 26, 4); fs(g, STONE, 5); }
        roof(g, x, y - 4, w / 2 + 22, w * 1.05, ROYAL, 7);
        const ty = y - 4 - w * 1.05 - (w / 2 + 22) * 0.34;
        g.beginPath(); g.moveTo(x + 2, ty); g.lineTo(x + 56, ty + 12); g.lineTo(x + 2, ty + 26); g.closePath(); fs(g, flag, 4);
      };
      tw(110, 560, 110, BRASS); tw(890, 560, 110, BRASS);
      rr(g, 150, 520, 700, 430, 10); g.fillStyle = STONE; g.fill();
      g.save(); rr(g, 150, 520, 700, 430, 10); g.clip(); bricks(g, 150, 560, 850, 950, 30, 66, 23); g.restore();
      rr(g, 150, 520, 700, 430, 10); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      for (let x = 150; x < 850; x += 56) { rr(g, x, 494, 34, 36, 4); fs(g, STONE, 5); }
      frieze(g, 150, 850, 526, 34, 4);
      for (const x of [220, 300, 700, 780]) { win(g, x, 600, 30, 60, 4.5); hood(g, x, 600, 30, 4); }
      for (const x of [220, 300, 700, 780]) slit(g, x, 742, 56, 4);
      banner(g, 375, 560, 70, 190, ROYAL, 5); banner(g, 625, 560, 70, 190, ROYAL, 5);
      g.beginPath(); g.moveTo(430, 950); g.lineTo(430, 770); g.quadraticCurveTo(500, 690, 570, 770); g.lineTo(570, 950); g.closePath(); fs(g, WOODB, 6);
      g.beginPath(); g.moveTo(430, 772); g.quadraticCurveTo(500, 692, 570, 772); g.strokeStyle = BRASS; g.lineWidth = 7; g.stroke();
      for (const x of [460, 500, 540]) { g.beginPath(); g.moveTo(x, 770); g.lineTo(x, 948); g.strokeStyle = WOODBD; g.lineWidth = 4; g.stroke(); }
      tw(190, 400, 130, CORAL); tw(810, 400, 130, BRASS); tw(340, 300, 110, CORAL); tw(660, 300, 110, CORAL);
      tw(500, 170, 180, BRASS);
      circ(g, 500, 300, 50); fs(g, LIT, 6);   // the rose window on the great tower
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(500, 300); g.lineTo(500 + Math.cos(a) * 48, 300 + Math.sin(a) * 48); g.strokeStyle = BRASSD; g.lineWidth = 4; g.stroke(); }
      circ(g, 500, 300, 14); fs(g, BRASS, 4); circ(g, 500, 300, 50); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
    }, 1.4);
  }
  // the gatehouse you drive through, the showstopper: coursed stone with a rusticated plinth, two tall turrets with
  // fish-scale cones, carved friezes of rosettes with gold-inlaid diamonds, a grand arch of alternating voussoirs with a
  // carved keystone, engraved scrollwork in the spandrels, gold-inlaid roundels, a royal crest with a crown, carved
  // laurels and a ribbon, framed arrow slits, hooded windows, embroidered banners and lanterns, the portcullis up
  // (880 x 1180 for 5720 world: the arch's opening is x 180 to 700, 1.3 road half-widths either side)
  function gate() {
    return bake(880, 1180, (g) => {
      g.translate(0, 180);
      const hole = () => { g.moveTo(180, 1000); g.lineTo(180, 800); g.arc(440, 800, 260, Math.PI, 0); g.lineTo(700, 1000); g.closePath(); };
      const block = () => { g.beginPath(); g.rect(150, 240, 580, 760); hole(); };
      block(); g.fillStyle = STONE; g.fill("evenodd");
      g.save(); block(); g.clip("evenodd");
      bricks(g, 150, 308, 730, 930, 34, 76, 3);
      bricks(g, 150, 930, 730, 1000, 70, 116, 9);   // the plinth: big rusticated blocks
      g.fillStyle = "rgba(140,100,70,.12)"; g.fillRect(150, 930, 580, 70);
      g.restore();
      block(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      rr(g, 146, 922, 588, 14, 5); fs(g, STONED, 4.5);   // the plinth's carved string course
      g.save(); g.beginPath(); hole(); g.clip();
      g.fillStyle = "rgba(70,60,100,.16)"; g.fillRect(150, 520, 580, 110);   // the shadow under the arch's crown
      g.strokeStyle = "#7d6f86"; g.lineWidth = 12; g.beginPath();
      for (let x = 200; x < 700; x += 52) { g.moveTo(x, 520); g.lineTo(x, 612); } g.moveTo(180, 580); g.lineTo(700, 580); g.stroke();
      g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 3; g.beginPath(); for (let x = 196; x < 700; x += 52) { g.moveTo(x, 520); g.lineTo(x, 606); } g.stroke();
      g.fillStyle = "#7d6f86"; for (let x = 200; x < 700; x += 52) { g.beginPath(); g.moveTo(x - 9, 610); g.lineTo(x, 634); g.lineTo(x + 9, 610); g.closePath(); g.fill(); }
      g.restore();
      // the spandrels: engraved scrollwork curling up from the arch, a gold-inlaid roundel each side
      for (const s of [-1, 1]) {
        const cx = 440 + s * 230;
        cut(g, [[440 + s * 120, 516], [440 + s * 170, 474], [cx, 470], [cx + s * 26, 500]], 5);
        g.beginPath(); g.arc(cx - s * 4, 492, 18, 0, Math.PI * 2); g.strokeStyle = CARVE; g.lineWidth = 5; g.stroke(); circ(g, cx - s * 4, 492, 7); fs(g, BRASS, 2.5);
        for (let k = 0; k < 4; k++) { const lx = 440 + s * (138 + k * 26), ly = 500 - k * 9; g.save(); g.translate(lx, ly); g.rotate(s * (0.6 + k * 0.2)); ell(g, 0, 0, 12, 6); fs(g, BRASSL, 2.5); g.restore(); }
        circ(g, cx + s * 22, 556, 26); fs(g, "#efdcc7", 5); circ(g, cx + s * 22, 556, 17); fs(g, BRASS, 3.5); A.star(g, cx + s * 22, 556, 11, 5); fs(g, BRASSL, 2.5);
      }
      // the arch: alternating pale and honey voussoirs, a carved dentil band inside, a gold inlay, a carved keystone
      g.beginPath(); g.arc(440, 800, 266, Math.PI, 0); g.arc(440, 800, 220, 0, Math.PI, true); g.closePath(); fs(g, STONED, 5);
      for (let k = 0; k < 13; k++) {
        const a0 = Math.PI + k * Math.PI / 13, a1 = a0 + Math.PI / 13;
        g.beginPath(); g.arc(440, 800, 264, a0, a1); g.arc(440, 800, 222, a1, a0, true); g.closePath();
        g.fillStyle = k % 2 ? "#f3e2cf" : "#e8cfb4"; g.fill(); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
        const am = (a0 + a1) / 2; g.beginPath(); g.arc(440, 800, 258, a0 + 0.03, a1 - 0.03); g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 3; g.stroke();
        if (k % 2) { circ(g, 440 + Math.cos(am) * 243, 800 + Math.sin(am) * 243, 5); fs(g, BRASS, 2); }
      }
      for (let k = 0; k <= 30; k++) { const a = Math.PI + k * Math.PI / 30; rr(g, 440 + Math.cos(a) * 214 - 5, 800 + Math.sin(a) * 214 - 5, 10, 10, 2); fs(g, "#efdcc7", 2); }
      g.beginPath(); g.arc(440, 800, 204, Math.PI, 0); g.strokeStyle = BRASS; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.arc(440, 800, 204, Math.PI, 0); g.strokeStyle = BRASSL; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.moveTo(406, 520); g.lineTo(474, 520); g.lineTo(464, 594); g.lineTo(416, 594); g.closePath(); fs(g, "#f3e2cf", 5);   // the keystone
      rosette(g, 440, 552, 18); cut(g, [[418, 584], [462, 584]], 2.5);
      // the machicolations: a corbelled gallery with arched cut-outs, crenels with lit tops
      rr(g, 140, 236, 600, 30, 6); fs(g, STONED, 5);
      for (let x = 160; x < 720; x += 40) { g.beginPath(); g.moveTo(x, 262); g.lineTo(x + 20, 262); g.lineTo(x + 16, 284); g.quadraticCurveTo(x + 10, 290, x + 4, 284); g.closePath(); fs(g, "#d8c3ae", 3); }
      for (let x = 180; x < 710; x += 40) { g.beginPath(); g.arc(x, 270, 7, Math.PI, 0); g.lineTo(x + 7, 280); g.lineTo(x - 7, 280); g.closePath(); g.fillStyle = SLIT; g.fill(); }
      for (let x = 150; x < 730; x += 58) { rr(g, x, 198, 36, 44, 5); fs(g, STONE, 6); g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(x + 6, 204, 24, 6); cut(g, [[x + 8, 228], [x + 28, 228]], 2); }
      frieze(g, 146, 734, 296, 40, 5);   // the great frieze: rosettes and gold diamonds the whole width
      // the crest: a royal blue shield quartered in gold, a carved crown on top, carved laurels and a ribbon
      for (const s of [-1, 1]) for (let k = 0; k < 6; k++) {
        const a = -0.3 + k * 0.42, lx = 440 + s * (84 + Math.sin(a) * 10 - k * 2), ly = 470 - k * 22;
        g.save(); g.translate(lx, ly); g.rotate(s * (0.9 - k * 0.12)); ell(g, 0, 0, 15, 7); fs(g, k % 2 ? BRASS : BRASSL, 3); g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.strokeStyle = BRASSD; g.lineWidth = 2; g.stroke(); g.restore();
      }
      const shield = (i) => { g.beginPath(); g.moveTo(376 + i, 362 + i); g.lineTo(504 - i, 362 + i); g.lineTo(504 - i, 438); g.quadraticCurveTo(496 - i, 482 - i, 440, 500 - i * 1.3); g.quadraticCurveTo(384 + i, 482 - i, 376 + i, 438); g.closePath(); };
      shield(0); fs(g, ROYAL, 6);
      g.save(); shield(0); g.clip(); g.fillStyle = ROYALD; g.fillRect(440, 362, 70, 62); g.fillRect(370, 424, 70, 80); g.restore();
      g.beginPath(); g.moveTo(440, 366); g.lineTo(440, 496); g.moveTo(380, 424); g.lineTo(500, 424); g.strokeStyle = BRASS; g.lineWidth = 6; g.stroke();
      shield(10); g.strokeStyle = BRASSL; g.lineWidth = 3; g.stroke();
      A.star(g, 410, 394, 13, 5.5); fs(g, BRASSL, 3); A.star(g, 470, 456, 13, 5.5); fs(g, BRASSL, 3);
      rosette(g, 470, 394, 11); rosette(g, 410, 456, 11);
      g.beginPath(); g.moveTo(404, 362); g.lineTo(400, 330); g.lineTo(420, 346); g.lineTo(440, 320); g.lineTo(460, 346); g.lineTo(480, 330); g.lineTo(476, 362); g.closePath(); fs(g, BRASSL, 4);   // the crown
      for (const [x, y] of [[400, 328], [440, 318], [480, 328]]) { circ(g, x, y, 6); fs(g, BRASS, 2.5); }
      for (const x of [418, 440, 462]) { circ(g, x, 354, 3.5); g.fillStyle = CORAL; g.fill(); }
      g.beginPath(); g.moveTo(370, 506); g.quadraticCurveTo(440, 492, 510, 506); g.lineTo(518, 520); g.quadraticCurveTo(440, 506, 362, 520); g.closePath(); fs(g, CREAM, 4);   // the ribbon
      cut(g, [[392, 508], [488, 508]], 2);
      // two hooded windows over the arch, lanterns with brass caps either side of it
      for (const x of [250, 630]) { win(g, x, 362, 36, 76, 5); hood(g, x, 362, 36, 5); }
      for (const x of [214, 666]) {
        rr(g, x - 14, 640, 28, 40, 9); fs(g, LIT, 4.5); rr(g, x - 19, 630, 38, 12, 5); fs(g, BRASS, 3.5);
        g.beginPath(); g.moveTo(x, 630); g.lineTo(x, 612); g.lineTo(x + (x < 440 ? -22 : 22), 612); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        rr(g, x - 8, 680, 16, 8, 3); fs(g, BRASS, 3);
      }
      // the turrets: coursed stone, a carved string course, framed arrow slits, a hooded window, an embroidered banner
      for (const x of [90, 790]) {
        const tb = () => rr(g, x - 86, 220, 172, 780, 16);
        tb(); g.fillStyle = STONE; g.fill();
        g.save(); tb(); g.clip(); bricks(g, x - 86, 238, x + 86, 930, 30, 58, x); bricks(g, x - 86, 930, x + 86, 1000, 70, 86, x + 5); g.restore();
        tb(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
        rr(g, x + 30, 230, 46, 760, 12); g.fillStyle = "rgba(90,110,170,.13)"; g.fill();
        for (let xx = x - 86; xx < x + 80; xx += 43) { rr(g, xx, 196, 28, 30, 4); fs(g, STONE, 5); g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(xx + 5, 201, 18, 5); }
        frieze(g, x - 90, x + 90, 222, 30, 4.5);
        win(g, x, 290, 30, 64, 4.5); hood(g, x, 290, 30, 4.5);
        frieze(g, x - 88, x + 88, 640, 26, 4);
        slit(g, x, 690, 70, 4.5); slit(g, x, 806, 70, 4.5);
        banner(g, x, 410, 84, 196, ROYAL, 5);
        rr(g, x - 92, 922, 184, 14, 5); fs(g, STONED, 4.5);
        roof(g, x, 214, 112, 300, ROYAL, 8);
      }
    }, 1.4);
  }
  // a drawbridge post (prop audit: a plain slab): coursed stone with a shaded side and a crest, a corbelled cap, a
  // lantern housing with brass corner posts, a royal blue roof and a gold finial, an iron chain ring where the chain
  // hangs (the lamp itself is drawn live: a disc at x 60, y 55, r 29; the chain leaves at y 112)
  function dpost() {
    return bake(120, 430, (g) => {
      shadow(g, 60, 424, 52, 5);
      const body = () => rr(g, 24, 112, 72, 300, 8);
      body(); g.fillStyle = STONE; g.fill(); g.save(); body(); g.clip();
      bricks(g, 24, 120, 96, 412, 28, 36, 21);
      g.fillStyle = "rgba(110,120,170,.16)"; g.fillRect(72, 100, 30, 320);
      g.restore(); body(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 16, 398, 88, 30, 6); fs(g, STONED, 5); g.fillStyle = "rgba(110,120,170,.16)"; g.fillRect(78, 402, 22, 22);   // the plinth
      // a small crest: a blue shield with a gold star
      g.beginPath(); g.moveTo(44, 220); g.lineTo(76, 220); g.lineTo(76, 240); g.quadraticCurveTo(74, 258, 60, 266); g.quadraticCurveTo(46, 258, 44, 240); g.closePath(); fs(g, ROYAL, 4.5);
      g.save(); g.beginPath(); g.moveTo(60, 220); g.lineTo(76, 220); g.lineTo(76, 240); g.quadraticCurveTo(74, 258, 60, 266); g.closePath(); g.fillStyle = ROYALD; g.fill(); g.restore();
      A.star(g, 60, 239, 10, 4.4); fs(g, BRASSL, 2.6);
      // the corbelled cap: a wide band on a row of corbels
      for (let x = 26; x <= 86; x += 15) { rr(g, x, 108, 12, 16, [0, 0, 6, 6]); fs(g, STONED, 3.5); }
      rr(g, 14, 92, 92, 20, 6); fs(g, STONED, 5); g.fillStyle = "#fbf3e9"; g.fillRect(20, 96, 80, 4);
      // the chain ring on its staple
      rr(g, 54, 112, 12, 10, 3); fs(g, CHAIN, 3);
      g.beginPath(); g.arc(60, 132, 11, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = CHAIN; g.lineWidth = 4; g.stroke();
      // the lantern housing: a base, lit panes behind brass corner posts, a royal blue roof, a gold finial
      rr(g, 22, 82, 76, 12, 5); fs(g, BRASSD, 4.5);
      rr(g, 28, 24, 64, 60, 6); fs(g, LIT, 4.5);
      g.fillStyle = "#ffd98a"; g.fillRect(64, 28, 24, 52);
      for (const x of [28, 92]) { rr(g, x - 5, 22, 10, 64, 4); fs(g, BRASS, 3.5); }
      const rf = () => { g.beginPath(); g.moveTo(16, 28); g.quadraticCurveTo(44, 22, 60, 6); g.quadraticCurveTo(76, 22, 104, 28); g.closePath(); };
      rf(); g.fillStyle = ROYAL; g.fill(); g.save(); rf(); g.clip(); g.fillStyle = ROYALL; g.beginPath(); g.moveTo(10, 30); g.quadraticCurveTo(42, 22, 60, 2); g.lineTo(52, 30); g.closePath(); g.fill(); g.restore();
      rf(); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke();
      rr(g, 14, 25, 92, 8, 4); fs(g, BRASS, 3.5);
      circ(g, 60, 8, 5.5); fs(g, GOLD, 3);
    });
  }
  function signBoard(top, bottom, w, h, icon) {
    return bake(w, h, (g) => {
      shadow(g, w / 2, h - 8, w * 0.42, 7);
      rr(g, w * 0.18 - 8, h * 0.45, 16, h * 0.55, 5); fs(g, STONED, 5); rr(g, w * 0.82 - 8, h * 0.45, 16, h * 0.55, 5); fs(g, STONED, 5);
      rr(g, 16, 40, w - 32, h * 0.46, 18); fs(g, CREAM, 7);
      words(g, top, w / 2, 40 + h * 0.15, w - 70, h * 0.12); words(g, bottom, w / 2, 40 + h * 0.32, w - 90, h * 0.13, ROYALD);
      if (icon) icon(g);
    });
  }

  // ---------- the high castle: the showpiece, seen from all over the lap and growing as you come home ----------
  // a grand castle on its own floating island: a great keep with a rose window, layered towers with blue cones and gold
  // trim, banners, a gatehouse in the curtain wall, rows of lit windows; the island's rocky underside below, the falls
  // (drawn live from fallArt, at FALLS) pour off it into the clouds. 1200 x 1500, the castle's grass line at y 1000.
  const FALLS = [[318, 1010, 46], [640, 1040, 64], [905, 1012, 44]];   // x, top, width (they run to the bottom)
  function citadel() {
    return bake(1200, 1500, (g) => {
      // the island underside
      const rock = () => { g.beginPath(); g.moveTo(70, 1000); g.quadraticCurveTo(110, 1130, 250, 1170); g.quadraticCurveTo(330, 1300, 470, 1310); g.quadraticCurveTo(560, 1440, 640, 1440); g.quadraticCurveTo(740, 1430, 780, 1300); g.quadraticCurveTo(930, 1280, 980, 1160); g.quadraticCurveTo(1100, 1120, 1130, 1000); g.closePath(); };
      rock(); g.fillStyle = ROCK; g.fill(); g.save(); g.clip();
      ell(g, 760, 1200, 300, 140); g.fillStyle = ROCKD; g.fill(); ell(g, 660, 1360, 120, 90); g.fill();
      for (const [x, y, r] of [[230, 1080, 30], [420, 1180, 24], [560, 1260, 20], [860, 1100, 28], [700, 1110, 18]]) { circ(g, x, y, r); g.fillStyle = "rgba(255,255,255,.22)"; g.fill(); }
      g.strokeStyle = "rgba(120,80,50,.25)"; g.lineWidth = 5;
      for (const [x0, y0, x1, y1] of [[300, 1060, 380, 1150], [500, 1090, 540, 1210], [820, 1070, 760, 1180], [640, 1250, 660, 1350]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
      g.restore(); rock(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // little roots and a lantern hanging under the rock
      for (const [x, y, l] of [[400, 1250, 60], [840, 1200, 50], [560, 1380, 40]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 12, y + l * 0.6, x - 6, y + l); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); g.strokeStyle = "#8fcf7a"; g.lineWidth = 3; g.stroke(); }
      // the grass top
      ell(g, 600, 1000, 540, 50); fs(g, "#8fdc7a", 8);
      ell(g, 470, 986, 260, 18); g.fillStyle = "rgba(255,255,255,.25)"; g.fill();
      const lw = 7;
      // back: the great keep and its two tall flankers
      const tower = (x, top, w, rows, flag, crown) => {
        tbody(g, x, top, w, 1000, lw, rows);
        for (let xx = x - w / 2; xx < x + w / 2 - 6; xx += w / 5) { rr(g, xx, top - 24, w / 8, 28, 4); fs(g, STONE, 5); }
        rr(g, x - w / 2 - 4, top - 2, w + 8, 14, 6); fs(g, STONED, 4.5);
        const hw = w / 2 + 24, rh = w * (crown || 1.15);
        roof(g, x, top - 6, hw, rh, ROYAL, lw);
        if (flag) {
          const ty = top - 6 - rh - hw * 0.34;
          g.beginPath(); g.moveTo(x, ty + 4); g.lineTo(x, ty - 46); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
          g.beginPath(); g.moveTo(x + 2, ty - 46); g.quadraticCurveTo(x + 40, ty - 50, x + 74, ty - 34); g.lineTo(x + 48, ty - 24); g.lineTo(x + 70, ty - 12); g.quadraticCurveTo(x + 36, ty - 18, x + 2, ty - 14); g.closePath(); fs(g, flag, 4);
        }
      };
      tower(420, 380, 120, 4, BRASS); tower(780, 380, 120, 4, BRASS);
      tower(600, 250, 190, 5, CORAL, 1.05);
      circ(g, 600, 420, 52); fs(g, LIT, 6);   // the rose window
      for (let k = 0; k < 8; k++) { const a2 = k * Math.PI / 4; g.beginPath(); g.moveTo(600, 420); g.lineTo(600 + Math.cos(a2) * 50, 420 + Math.sin(a2) * 50); g.strokeStyle = BRASSD; g.lineWidth = 4; g.stroke(); }
      circ(g, 600, 420, 15); fs(g, BRASS, 4); circ(g, 600, 420, 52); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // middle: the great hall, crenellated, gold banded, two big banners
      rr(g, 300, 580, 600, 420, 12); fs(g, STONE, lw);
      for (let x = 300; x < 900; x += 50) { rr(g, x, 554, 30, 34, 4); fs(g, STONE, 5); }
      rr(g, 300, 588, 600, 14, 6); fs(g, BRASS, 4.5);
      for (const x of [350, 420, 780, 850]) { win(g, x, 640, 30, 62, 4.5); win(g, x, 760, 30, 62, 4.5); }
      banner(g, 510, 620, 72, 200, ROYAL, 5); banner(g, 690, 620, 72, 200, ROYAL, 5);
      win(g, 600, 640, 54, 120, 5.5);
      // side towers and corner turrets
      tower(230, 560, 130, 3, CORAL); tower(970, 560, 130, 3, CORAL);
      tower(110, 720, 90, 2, BRASS, 1.3); tower(1090, 720, 90, 2, BRASS, 1.3);
      // front: the curtain wall and its gatehouse
      rr(g, 140, 830, 920, 170, 8); fs(g, STONE, lw);
      for (let x = 140; x < 1060; x += 46) { rr(g, x, 804, 28, 34, 4); fs(g, STONE, 5); }
      rr(g, 140, 838, 920, 12, 5); fs(g, BRASS, 4);
      g.strokeStyle = STONED; g.lineWidth = 4;
      for (const y of [900, 950]) { g.beginPath(); g.moveTo(150, y); g.lineTo(1050, y); g.stroke(); }
      for (const x of [260, 350, 850, 940]) { rr(g, x - 12, 866, 24, 34, 8); fs(g, LIT, 4); }
      tower(500, 760, 86, 1, null, 1.25); tower(700, 760, 86, 1, null, 1.25);
      rr(g, 530, 800, 140, 200, 6); fs(g, STONE, lw);
      for (let x = 530; x < 670; x += 35) { rr(g, x, 778, 22, 28, 4); fs(g, STONE, 5); }
      g.beginPath(); g.moveTo(552, 1000); g.lineTo(552, 900); g.arc(600, 900, 48, Math.PI, 0); g.lineTo(648, 1000); g.closePath(); fs(g, WOODB, 6);
      g.beginPath(); g.arc(600, 900, 48, Math.PI, 0); g.strokeStyle = BRASS; g.lineWidth = 6; g.stroke();
      for (const x of [576, 600, 624]) { g.beginPath(); g.moveTo(x, 870); g.lineTo(x, 996); g.strokeStyle = WOODBD; g.lineWidth = 4; g.stroke(); }
      A.star(g, 600, 836, 16, 7); fs(g, BRASSL, 4);
      // trees and cloud puffs on the island lip, either side
      for (const [x, s2, c] of [[60, 0.9, BLOSSOM], [1150, 0.8, MINT], [1010, 0.7, BLOSSOM]]) { rr(g, x - 9, 1000 - 90 * s2, 18, 90 * s2, 5); fs(g, LOGD, 4); puffs(g, [[x, 1000 - 100 * s2, 50 * s2], [x - 34 * s2, 1000 - 76 * s2, 34 * s2], [x + 34 * s2, 1000 - 76 * s2, 34 * s2]], c, 3, c === MINT ? "#7fcda4" : BLOSSOMD); }
    }, 1);
  }
  function fallArt(f) {   // one waterfall strip, 100 x 520 (three frames, the streaks run down)
    return bake(100, 520, (g) => {
      const path = () => { g.beginPath(); g.moveTo(14, 0); g.quadraticCurveTo(4, 260, 10, 520); g.lineTo(90, 520); g.quadraticCurveTo(96, 260, 86, 0); g.closePath(); };
      // (second pass) a shaded right side, flow streaks of varied length running down, a foam lip on top, a splash below
      path(); g.fillStyle = WATER; g.fill();
      g.save(); path(); g.clip();
      g.fillStyle = "#4fbad4"; g.beginPath(); g.moveTo(68, 0); g.quadraticCurveTo(76, 260, 70, 520); g.lineTo(100, 520); g.lineTo(100, 0); g.closePath(); g.fill();
      g.fillStyle = WATERL; g.fillRect(16, 0, 10, 520);
      for (let k = 0; k < 14; k++) {
        const len = [30, 70, 46, 110, 54, 84][k % 6], y = ((k * 73 + f * 26) % 600) - 80, x = 24 + (k * 29) % 52;
        rr(g, x, y, k % 3 ? 7 : 9, len, 4); g.fillStyle = k % 2 ? CREAM : WATERL; g.fill();
      }
      g.restore();
      path(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); for (let k = 0; k < 5; k++) { const x = 16 + k * 17; g.moveTo(x + 11, 6); g.arc(x, 6, 11, 0, Math.PI * 2); }
      g.fillStyle = CREAM; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); for (let k = 0; k < 5; k++) { const x = 16 + k * 17; g.moveTo(x + 9.5, 6); g.arc(x, 6, 9.5, 0, Math.PI * 2); } g.fillStyle = CREAM; g.fill();
      g.beginPath(); for (let k = 0; k < 5; k++) { const x = 14 + k * 18, y = 510 - (k % 2) * 10; g.moveTo(x + 12, y); g.arc(x, y, 12, 0, Math.PI * 2); }
      g.fillStyle = CREAM; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      g.beginPath(); for (let k = 0; k < 5; k++) { const x = 14 + k * 18, y = 510 - (k % 2) * 10; g.moveTo(x + 10.5, y); g.arc(x, y, 10.5, 0, Math.PI * 2); } g.fillStyle = CREAM; g.fill();
      for (const [x, y] of [[22, 496], [60, 488]]) { circ(g, x, y, 4); g.fillStyle = WATERL; g.fill(); }
    }, 1);
  }
  // draws the high castle with its falls running and a mist of cloud where they land; (x, base) is the grass line's middle
  function drawCitadel(g, x, base, hgt, t, alpha) {
    const img = SPR.citadel, w = hgt * 1200 / 1500, k = hgt / 1500, x0 = x - w / 2, y0 = base - 1000 * k;
    g.globalAlpha = alpha;
    g.drawImage(A.pick(img, w * DPRn), x0, y0, w, hgt);
    const fr = SPR["fall_" + mod(Math.floor(t * 8), 3)];
    for (const [fx0, ft, fw] of FALLS) {
      const im = A.pick(fr, fw * k * 2 * DPRn), fh = (1500 - ft) * k + hgt * 0.1;
      g.drawImage(im, x0 + (fx0 - fw) * k, y0 + (ft - 22) * k, fw * 2 * k, fh);
      const cw = hgt * 0.2 * 408 / 360; g.drawImage(A.pick(SPR.cpuff, cw * DPRn), x0 + fx0 * k - cw / 2, y0 + 1500 * k + hgt * 0.1 - cw * 0.36 * 360 / 408, cw, cw * 190 / 408);   // (408: the padded puff)
      for (let j = 0; j < 2; j++) {   // spray glinting where the water lands
        const tw = Math.sin(t * 5 + fx0 + j * 2.1), r = hgt * 0.022 * (0.6 + 0.4 * tw);
        if (tw > -0.3) { g.globalAlpha = alpha * (0.4 + 0.5 * tw); g.drawImage(TWINK, x0 + (fx0 + (j ? 40 : -44)) * k - r, y0 + (1430 + j * 40) * k - r, r * 2, r * 2); }
      }
      g.globalAlpha = alpha;
    }
    g.globalAlpha = 1;
  }

  // ---------- the far view: a luminous blue sky over sunlit cloud ranges ----------
  let sky = null, now = 0, TR = null, WW = {};
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.3);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#2c66d8"); gr.addColorStop(0.3, "#3f86ea"); gr.addColorStop(0.58, "#6fbdf4"); gr.addColorStop(0.8, "#aee6f4"); gr.addColorStop(0.93, "#e2f6ea"); gr.addColorStop(1, "#fff0c6");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    // puffy tops: the lowest point of a row of circles (they wrap, so the tiles join)
    // (second pass) each bump is at least wide enough to meet its neighbours (an ellipse, same height), and a floor
    // band joins them, so a range reads as one continuous scalloped bank, never loose arches with gaps
    const bumps = (list, floor) => { const sp = w / list.length; return (x) => {
      let best = floor * h;
      for (const [cx, r, cy] of list) {
        const dx = Math.abs(mod(x - cx * w + w / 2, w) - w / 2), R = r * h, RX = Math.max(R, sp * 0.68);
        if (dx < RX) best = Math.min(best, cy * h - R * Math.sqrt(1 - (dx / RX) * (dx / RX)));
      }
      return best;
    }; };
    const layer = (top, fill, line, extra, rim) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 3) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      if (rim) { c.beginPath(); for (let x = -3; x <= w + 3; x += 3) c.lineTo(x, top(x) + rim * 0.9); c.strokeStyle = "#fff3d2"; c.lineWidth = rim; c.stroke(); }   // sunlit tops
      c.beginPath(); for (let x = -3; x <= w + 3; x += 3) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = 3; c.stroke();
    }, 1);
    seed = 41;
    const farL = []; for (let k = 0; k < 16; k++) farL.push([k / 16 + rnd() * 0.02, 0.18 + rnd() * 0.22 + (k % 4 === 1 ? 0.2 : 0), 0.92]);
    const farTop = bumps(farL, 0.78);
    const far = layer(farTop, "#e4f0fd", O, (c) => {
      c.fillStyle = "#c9dcf5"; c.fillRect(0, h * 0.72, w, h);   // a flat cool blue shade low down
    }, 2.5);
    const midL = []; for (let k = 0; k < 22; k++) midL.push([k / 22 + rnd() * 0.015, 0.1 + rnd() * 0.12, 0.98]);
    const midTop = bumps(midL, 0.9);
    const mid = layer(midTop, "#f7fbff", O, (c) => { c.fillStyle = "#e0ebf9"; c.fillRect(0, h * 0.84, w, h); }, 3);
    const nearL = []; for (let k = 0; k < 30; k++) nearL.push([k / 30 + rnd() * 0.01, 0.05 + rnd() * 0.05, 1.02]);
    const nearTop = bumps(nearL, 0.97);
    const near = layer(nearTop, CLOUD[0], O, (c) => { c.fillStyle = "#e3edfa"; c.fillRect(0, h * 0.9, w, h); }, 3);
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,244,214,0)"); gr.addColorStop(0.35, "rgba(255,244,214,.5)"); gr.addColorStop(1, "rgba(255,244,214,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop, -1) - h * 0.5, h), crop(mid, span(midTop, -1), h), crop(near, span(nearTop, -1), h)];
    const rbW = W * 1.15, rb = A.bake(Math.round(rbW * DPR), Math.round(rbW * 0.5 * DPR), (c) => {
      c.scale(DPR, DPR); const R0 = rbW * 0.48, bw = rbW * 0.026, cols = ["#ff8a8a", "#ffb766", "#ffe27a", "#8fdc98", "#8cc8f4", "#b9a8f2"];
      for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(rbW / 2, rbW * 0.5, R0 - k * bw, Math.PI, 0); c.arc(rbW / 2, rbW * 0.5, R0 - (k + 1) * bw, 0, Math.PI, true); c.closePath(); c.fillStyle = cols[k]; c.fill(); }
      c.strokeStyle = "rgba(122,78,50,.45)"; c.lineWidth = 2;
      for (const r of [R0, R0 - 6 * bw]) { c.beginPath(); c.arc(rbW / 2, rbW * 0.5, r, Math.PI, 0); c.stroke(); }
    }, 1);
    // soft god-rays fanning out from the sun (baked small: they're soft, they scale up fine)
    const rays = A.bake(512, 512, (c) => {
      const gr = c.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, "rgba(255,250,225,.75)"); gr.addColorStop(0.5, "rgba(255,246,210,.28)"); gr.addColorStop(1, "rgba(255,246,210,0)");
      c.fillStyle = gr;
      for (let k = 0; k < 14; k++) { const a = k * Math.PI * 2 / 14 + (k % 3) * 0.07, wd = 0.05 + (k % 2) * 0.04; c.beginPath(); c.moveTo(256, 256); c.arc(256, 256, 256, a - wd, a + wd); c.closePath(); c.fill(); }
    }, 1);
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh, rb, rbW, rays, skyRows: horizon - h + 2 + span(farTop, 1) + 24,
      sun: SC.sunArt(H * 0.42 * DPR / 200), clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.1, 0.13, 0.17, 0.22][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  let SPR = null;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const rows = Math.min(horizon + 40, sky.skyRows + 20);
    g.drawImage(sky.grad, 0, 0, sky.grad.width, rows * DPR, -20, -20, W + 40, rows);
    const hy = horizon - sky.h + 2;
    // two little flocks of birds far off, flapping as they glide (behind the sun, so they never give it a face)
    g.strokeStyle = "rgba(90,70,90,.75)"; g.lineCap = "round"; g.lineJoin = "round";
    for (let f = 0; f < 2; f++) {
      const fx = mod(W * (0.15 + f * 0.8) + t * (14 + f * 6) - skyX * 0.08, W * 1.6) - W * 0.3, fy = horizon * (0.3 + f * 0.18) + Math.sin(t * 0.4 + f) * H * 0.02;
      for (let b = 0; b < 4; b++) {
        const s = H * (0.011 - b * 0.0012), bx = fx - b * H * 0.035 * (b % 2 ? 1 : 0.7), by = fy + (b % 2 ? -1 : 1) * b * H * 0.012, fl = Math.sin(t * 9 + b * 1.7 + f) * s * 0.6;
        g.lineWidth = Math.max(1, s * 0.28); g.beginPath(); g.moveTo(bx - s, by - fl); g.quadraticCurveTo(bx - s * 0.4, by - s * 0.3, bx, by); g.quadraticCurveTo(bx + s * 0.4, by - s * 0.3, bx + s, by - fl); g.stroke();
      }
    }
    // the sun with its slowly turning rays, and the rainbow, far away
    const sr = H * 0.21, sunX = mod(W * 1.1 - skyX * 0.05, W * 1.6) - W * 0.3, sunY = horizon * 0.4, RS = H * 2.2;
    g.save(); g.translate(sunX, sunY); g.rotate(t * 0.025); g.globalAlpha = 0.55; g.drawImage(sky.rays, -RS / 2, -RS / 2, RS, RS); g.restore(); g.globalAlpha = 1;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(sunY - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    // the rainbow arches over the far castle (the same drift, so it's in view most of the race), its feet down behind
    // the cloud tops; drawn at both ends of the drift so it never pops in
    const rbC = mod(W * 0.3 - skyX * 0.05, W * 1.6) - W * 0.3, rbY = px(hy + sky.h * 0.9 - sky.rbW * 0.5, DPR);
    g.globalAlpha = 0.78;
    for (const o of [-1.6, 0, 1.6]) { const x = rbC + o * W - sky.rbW / 2; if (x < W && x + sky.rbW > 0) g.drawImage(sky.rb, px(x, DPR), rbY, sky.rbW, sky.rbW * 0.5); }
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {   // high clouds
      const cl = sky.clouds[i % 2], cw = cl.w, x = mod(i * W * 0.61 + 40 - skyX * 0.05 + t * 3, W + cw * 2) - cw;
      g.globalAlpha = 0.9; g.drawImage(cl.img, px(x, DPR), px(horizon * (0.05 + i * 0.1), DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    if (SPR) for (let b = 0; b < 2; b++) {   // and two balloons drifting by, way up
      const m = SPR["balloon" + (b + 1)], bh = H * (0.075 - b * 0.02), bw = bh * 300 / 440, bx = mod(W * (0.55 + b * 0.7) + t * (5 + b * 3) - skyX * 0.1, W * 1.6) - W * 0.3, by = horizon * (0.12 + b * 0.3) + Math.sin(t * 0.8 + b * 2) * H * 0.012;
      g.drawImage(A.pick(m, bw * DPR), px(bx - bw / 2, DPR), px(by, DPR), bw, bh);
    }
    [0.08, 0.2, 0.4].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y, sky.w, L.h); }
      if (li === 0 && SPR) for (let i = 0; i < 2; i++) {   // two floating isles far off, their waterfalls running
        const m = SPR["fisle" + i + "_" + mod(Math.floor(t * 8 + i), 3)], iw = H * (0.16 + i * 0.05), x = mod(W * (0.2 + i * 0.75) - skyX * 0.06, W * 1.6) - W * 0.3;
        const y = hy + sky.h * (0.1 - i * 0.18) + Math.sin(t * 0.7 + i * 2) * H * 0.006, im = A.pick(m, iw * DPR);
        g.drawImage(im, px(x - iw / 2, DPR), px(y - iw * 1.3, DPR), iw, iw * 1.3);
        if (i === 0) sails(g, x - iw / 2 + MILL.x / 600 * iw, y - iw * 1.3 + MILL.y / 600 * iw, MILL.r / 600 * iw, t * 1.2);
      }
      if (li === 0) highCastle(g, W, H, horizon, t, skyX);
      if (li === 1) for (let i = 0; i < 3; i++) {   // clouds drifting low over the cloud ranges
        const cl = sky.clouds[2 + (i % 2)], cw = cl.w, x = mod(i * W * 0.47 + 120 - skyX * 0.25 + t * (5 + i * 2), W + cw * 2) - cw;
        g.globalAlpha = 0.85; g.drawImage(cl.img, px(x, DPR), px(hy + sky.h * (0.62 + i * 0.07) - cl.img.height / DPR * 0.5, DPR), cl.img.width / DPR, cl.img.height / DPR); g.globalAlpha = 1;
      }
    });
    g.fillStyle = CLOUD[0]; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  // where the high castle is from here: for most of the lap it floats far off in the sky (turning with the view, like
  // the sun); on the way home it slides over to where the road leads and grows, towering over the gatehouse by the
  // drawbridge; it's behind you in the courtyard and just after
  const HC = { x: null, h: 0, t: 0 };
  function highCastle(g, W, H, horizon, t, skyX) {
    const R = window.__racer, me = R && R.player && R.player();
    if (!me || !SPR || !SPR.citadel || !TR) return;
    const i = TR.at(me.z).i, N = TR.N, gate = TR.stretch.court + 3, dA = mod(gate - i, N);
    const farX = mod(W * 0.3 - skyX * 0.05, W * 1.6) - W * 0.3;   // the sun is always 0.8 of a view away
    // Jaime: it "zooms around" as you drive. Far off it now drifts with the sky like the sun (very far away), and only in
    // the home straight does it glide, slowly and with a speed limit, over to where the road leads, so it never swings
    const w = clamp((250 - dA) / 130, 0, 1);
    let tx = farX;
    if (w > 0) { const s = TR.segs[(i + Math.min(dA, 190)) % N]; if (s.p1.camera.z > 1) tx = lerp(farX, clamp(s.p1.screen.x, -W * 0.3, W * 1.3), w); }
    const th = H * (0.27 + 0.33 * clamp((520 - dA) / 470, 0, 1));
    const dt = clamp(t - HC.t, 0, 0.2); HC.t = t;
    if (HC.x == null || dt === 0 || (w === 0 && Math.abs(tx - HC.x) > W * 0.9)) { HC.x = tx; HC.h = th; }   // (the far drift wraps off-screen)
    else {
      const lim = W * (w > 0 ? 0.16 : 0.5) * dt;
      HC.x += clamp((tx - HC.x) * Math.min(1, dt * (w > 0 ? 1.6 : 6)), -lim, lim); HC.h += (th - HC.h) * Math.min(1, dt * 2);
    }
    const a = clamp((dA - 14) / 26, 0, 1) * clamp((N - 260 - dA) / 60, 0, 1);
    if (a <= 0.01) return;
    const far = clamp((dA - 150) / 300, 0, 1), base = horizon - H * 0.03 - HC.h * (0.05 + 0.2 * far) + Math.sin(t * 0.6) * H * 0.006;
    drawCitadel(g, HC.x, base, HC.h, t, a);
  }
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }

  // ---------- the road ----------
  const CLOUD = ["#f5f9ff", "#ecf3fd"], CLOUDL = "#ffffff", GRASS = ["#8fdc7a", "#84d06f"], CLIFF = "#d39066", CLIFFD = "#b8744e",
    COBBLE = ["#efe1cf", "#e7d6c2"], ROAD = ["#d8ccd6", "#cfc2cc"], KERB = ["#f0574a", "#fffaf3"], VERGE = "#6cc05a", PAINT = "#fffaf3",
    DECK = ["#d9d2d2", "#d0c8c8"], WALK = ["#e2b77e", "#d6a96e"], GIRD = "#8e5a34", PLANK = ["#dcaa70", "#d19e64"], BEAM = "#a9784e",
    STREAM = ["#7fd8ea", "#72cfe3"];
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  function band(g, x1, y1, w1, x2, y2, w2, side, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 + side * w1 * a, y1); g.lineTo(x1 + side * w1 * b, y1); g.lineTo(x2 + side * w2 * b, y2); g.lineTo(x2 + side * w2 * a, y2); g.closePath(); g.fill();
  }
  // ---------- Mr. Picky round 2: textured ground (the islands read as flat green, the road as plain lilac) ----------
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const hexA = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixH = (a, b, p) => { const A2 = hexA(a), B2 = hexA(b); return `rgb(${lerp(A2[0], B2[0], p) | 0},${lerp(A2[1], B2[1], p) | 0},${lerp(A2[2], B2[2], p) | 0})`; };
  function quad(g, x1, y1, w1, x2, y2, w2, pa, pb, ua, ub, col) {
    const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
    poly(g, xa + ua * wa, ya, xa + ub * wa, ya, xb + ub * wb, yb, xb + ua * wb, yb, col);
  }
  // the island meadow: colour-blocked patches of grass and clover, rows three pieces deep, a sunlit near lip on each,
  // and little flowers (cream, pink, gold, lilac) dotted over it, up to the island's earthy edge
  const MEAD = ["#99e283", "#7fcf6c", "#a6e78e", "#8ad876", "#b2ea94", "#76c766", "#9adf9a"], MFLOW = [CREAM, "#ffc3d3", "#ffe08a", "#cdb8f6"];
  function meadow(g, s, x1, y1, w1, x2, y2, w2, W, eL, eR) {
    const dy = y1 - y2; if (dy < 1.1) return;
    const i = s.i, row = Math.floor(i / 3), ri = i % 3;
    for (const sd of [-1, 1]) {
      const e = sd < 0 ? eL : eR, uScr = sd < 0 ? (x1 + 20) / Math.max(1, w1) : (W - x1 + 20) / Math.max(1, w1), uMax = Math.min(e - 0.05, uScr, 14);
      let u = 1.25 + hsh(row * 3.7 + sd) * 0.3, k = 0;
      while (u < uMax && k < 14) {
        const h = hsh(row * 13.1 + k * 7.7 + sd * 3.3), wid = (0.5 + h * 0.9) * (1 + u * 0.12), a = u + 0.06, b = Math.min(u + wid - 0.04, uMax);
        u += wid; k++;
        if (b <= a || hsh(row * 5.3 + k * 2.1 + sd) < 0.32) continue;
        const ua = sd < 0 ? -b : a, ub = sd < 0 ? -a : b;
        quad(g, x1, y1, w1, x2, y2, w2, 0, 1, ua, ub, MEAD[(h * 97 | 0) % MEAD.length]);
        if (ri === 0 && dy > 2.2) quad(g, x1, y1, w1, x2, y2, w2, 0, 0.34, ua, ub, "rgba(255,255,220,.25)");
      }
    }
    if (dy < 1.6) return;
    const n = Math.min(10, 3 + (dy / 3 | 0));
    for (let k = 0; k < n; k++) {
      const h = hsh(i * 5.7 + k * 3.1), sd = h < 0.5 ? -1 : 1, e = sd < 0 ? eL : eR, u = 1.35 + hsh(i * 2.3 + k * 9.1) * Math.max(0.2, e - 1.6), p = hsh(i * 1.9 + k * 4.3) * 0.8;
      const xx = lerp(x1, x2, p) + sd * u * lerp(w1, w2, p), yy = lerp(y1, y2, p);
      if (xx < -10 || xx > W + 10) continue;
      const r = Math.max(0.8, w1 * 0.016 * (0.6 + h));
      if (k % 3 === 2) { g.fillStyle = "rgba(70,140,70,.32)"; g.beginPath(); g.ellipse(xx, yy, r * 1.2, r * 0.5, 0, 0, Math.PI * 2); g.fill(); continue; }   // a clump of clover
      g.fillStyle = MFLOW[(k + i) % 4]; g.beginPath(); g.arc(xx, yy, r * 0.75, 0, Math.PI * 2); g.fill();
      if (r > 2.5) { g.fillStyle = "#ffcf4d"; g.beginPath(); g.arc(xx, yy, r * 0.28, 0, Math.PI * 2); g.fill(); }
    }
  }
  const RTEX = {};   // opaque tints of each road colour (see-through ones would show the seams between pieces)
  function roadTex(g, s, x1, y1, w1, x2, y2, w2, base) {
    const dy = y1 - y2; if (dy < 1.1) return;
    const pal = RTEX[base] || (RTEX[base] = [mixH(base, "#a898b4", 0.16), mixH(base, "#ffffff", 0.22), mixH(base, "#8f7f9c", 0.3)]);
    const row = Math.floor(s.i / 3), h = hsh(row * 7.3);
    if (h < 0.55) { const c = (hsh(row * 2.9) - 0.5) * 1.2, wd = 0.18 + hsh(row * 4.1) * 0.3; quad(g, x1, y1, w1, x2, y2, w2, 0, 1, c - wd, c + wd, pal[0]); }
    if (h > 0.4) { const c = (hsh(row * 6.1) - 0.5) * 1.4, wd = 0.1 + hsh(row * 8.3) * 0.18; quad(g, x1, y1, w1, x2, y2, w2, 0, 1, c - wd, c + wd, pal[1]); }
    if (dy > 2.5 && s.i % 2) { const q = hsh(s.i * 3.3), c = (q - 0.5) * 1.7, r = 0.008 + q * 0.01; quad(g, x1, y1, w1, x2, y2, w2, 0.35, 0.6, c - r, c + r, pal[2]); }
  }
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone;
    g.fillStyle = CLOUD[mod(Math.floor(i / 4 + now * 1.3), 2)]; g.fillRect(0, y2, W, y1 - y2);
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (z === "grand") {   // the grand bridge: pavers, a cream walkway, coral girders, nothing but cloud below
      pair(g, x1, y1, w1, x2, y2, w2, 1.2, 1.26, GIRD);
      pair(g, x1, y1, w1, x2, y2, w2, 1.26, 1.26 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.2, WALK[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.06, BRASS);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, DECK[Math.floor(i / 3) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (z === "rope" || z === "draw") {   // planks, a plank walkway each side (a thin one on the rope bridges), a dark beam at the edge
      const ew = z === "rope" ? 1.12 : 1.36;
      pair(g, x1, y1, w1, x2, y2, w2, ew, ew + 0.08, BEAM);
      pair(g, x1, y1, w1, x2, y2, w2, ew + 0.08, ew + 0.08 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, ew, PLANK[(i + 1) % 2]);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1 * ew, y1, x1 + w1 * ew, y1, x1 + w1 * ew, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1 * ew, y1 - Math.max(0.6, (y1 - y2) * 0.12), "#b98455");
      if (z === "draw" && (i - TR.stretch.draw === 17 || i - TR.stretch.draw === 18)) poly(g, x1 - w1 * 1.36, y1, x1 + w1 * 1.36, y1, x2 + w2 * 1.36, y2, x2 - w2 * 1.36, y2, i - TR.stretch.draw === 17 ? BRASS : GOLD);   // the leaves' tips
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.8)");
      return;
    }
    if (z === "strip") {   // a sky causeway: kerbs, a thin stone ledge with a gold edge line, then nothing but the drop
      pair(g, x1, y1, w1, x2, y2, w2, 1.28, 1.34, CLIFFD);
      pair(g, x1, y1, w1, x2, y2, w2, 1.34, 1.34 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.28, COBBLE[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.24, 1.27, BRASS);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.1, KERB[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.1, 1.1 + o, SOFT);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, ROAD[Math.floor(i / 3) % 2]);
      roadTex(g, s, x1, y1, w1, x2, y2, w2, ROAD[Math.floor(i / 3) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
      return;
    }
    // an island: grass out to its edge, an earthy cliff lip, a cloud puff fringe, then the cloud sea
    const k5 = Math.floor(i / 5) % 2, eL = s.edgeL, eR = s.edgeR;
    if (z === "hump") {   // the stream running under the hump bridge, right across the island
      const k = i - TR.stretch.hump;
      if (k >= 5 && k < 15) { g.fillStyle = STREAM[mod(Math.floor(i / 2 + now * 4), 2)]; g.fillRect(0, y2, W, y1 - y2); }
    }
    for (const [side, e] of [[-1, eL], [1, eR]]) {
      if (z === "hump" && i - TR.stretch.hump >= 5 && i - TR.stretch.hump < 15) break;
      band(g, x1, y1, w1, x2, y2, w2, side, e + 0.2, e + 0.42, CLOUDL);
      band(g, x1, y1, w1, x2, y2, w2, side, e, e + 0.22, CLIFF);
      band(g, x1, y1, w1, x2, y2, w2, side, 1.18, e, GRASS[k5]);
      if (z === "castle") band(g, x1, y1, w1, x2, y2, w2, side, 1.18, Math.min(e, 2.35), COBBLE[Math.floor(i / 2) % 2]);
    }
    if (z !== "castle" && !(z === "hump" && i - TR.stretch.hump >= 5 && i - TR.stretch.hump < 15)) meadow(g, s, x1, y1, w1, x2, y2, w2, W, eL, eR);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, z === "castle" ? COBBLE[1] : VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, SOFT);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : z === "castle" || z === "hump" ? COBBLE[Math.floor(i / 2) % 2] : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    if (z !== "castle" && z !== "hump") roadTex(g, s, x1, y1, w1, x2, y2, w2, ROAD[Math.floor(i / 3) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
  }
  // the rainbow boost pads: a bright pad with rainbow chevrons lighting up one after another, running forwards
  const PADC = ["#ff8a8a", "#ffb36b", "#ffe08a", "#8fdc9a"];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#6fa6ee");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      const pts = [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]];
      pts.forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- the bridges' cables and hangers (drawn from the sprite pass, far to near) ----------
  const CABLE = "#e8b04a", HANGC = "#b98634", ROPEC = "#d9b27a", CHAIN = "#8a8f9c";
  let cT = -1; const prev = []; let dPrev = null, VK = 0, DPRn = 1, GLOW = null, BULB = null;
  function frameStart(g, t) {
    if (t === cT) return;
    cT = t; prev.length = 0; sPrev.length = 0; dPrev = null;
    const cw = g.canvas.width / DPRn, chh = g.canvas.height / DPRn, hz = Math.round(chh * 0.42);
    VK = (chh - hz) / (1300 * cw / 2);   // screen pixels up per world unit, per road half-width pixel
  }
  function cable(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const Wv = g.canvas.width / DPRn, LWX = Wv * 0.011;   // (art round 3: no gigantic cables right by the camera)
    const B = TR.bridges[sp.b], rw = ww * 1300 / WW[sp.kind], P = prev[sp.b];
    if (!sp.tower && !sp.anchor && rw < 4 && sp.n % 6 !== 1) return;   // far off: one hanger in three is plenty
    if (sp.tower) draw(SP[sp.kind], sx, sy, ww, clip);
    const vk = VK * rw, wob = B.rope && !sp.tower && !sp.anchor ? Math.sin(t * 1.7 + sp.n * 0.3) * 60 : 0;
    const off = B.cx * rw, yT = sy - (sp.h + wob) * vk, yR = sy - B.rail * vk, xl = sx - off, xr = sx + off;
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPRn + 40, clip + 20); g.clip(); }
    g.lineCap = "round"; const fadeA = Math.max(0, Math.min(1, (Wv * 2.4 - rw) / (Wv * 1.1))); if (fadeA <= 0) { if (clipIt) g.restore(); return; } g.globalAlpha = fadeA;   // fades out over the last few road pieces
    if (!sp.tower && !sp.anchor && rw > 2.5) {   // the hangers
      g.beginPath(); g.moveTo(xl, sy); g.lineTo(xl, yT); g.moveTo(xr, sy); g.lineTo(xr, yT);
      g.strokeStyle = B.rope ? ROPEC : HANGC; g.lineWidth = Math.min(Math.max(0.7, rw * (B.rope ? 0.018 : 0.02)), LWX); g.stroke();
      if (!B.rope && rw > 4) {   // the grand bridge's ornate railing: wood posts with gold knobs, and brass bands on the cable
        g.lineWidth = Math.min(Math.max(1.2, rw * 0.034), LWX); g.strokeStyle = O;
        g.beginPath(); g.moveTo(xl, sy); g.lineTo(xl, yR); g.moveTo(xr, sy); g.lineTo(xr, yR); g.stroke();
        g.lineWidth = Math.min(Math.max(0.8, rw * 0.02), LWX); g.strokeStyle = WOODB; g.stroke();
        const kr = Math.max(1.1, rw * 0.026), br = Math.max(1.2, rw * 0.03);
        for (const x of [xl, xr]) {
          g.beginPath(); g.arc(x, yR, kr, 0, Math.PI * 2); g.fillStyle = BRASSL; g.fill(); g.strokeStyle = O; g.lineWidth = Math.min(Math.max(0.7, kr * 0.45), LWX); g.stroke();
          g.beginPath(); g.ellipse(x, yT, br * 0.8, br * 1.3, 0, 0, Math.PI * 2); g.fillStyle = BRASS; g.fill(); g.stroke();
        }
      }
    }
    if (P && rw < g.canvas.width / DPRn * 1.6) {   // (a cable end right under the camera would smear across the view)
      const lw = Math.min(Wv * 0.0062, 18, Math.max(1.1, (rw + P.rw) / 2 * (B.rope ? 0.04 : 0.065)));
      g.beginPath(); g.moveTo(P.xl, P.yT); g.lineTo(xl, yT); g.moveTo(P.xr, P.yT); g.lineTo(xr, yT);
      g.strokeStyle = O; g.lineWidth = Math.min(lw + Math.max(1, lw * 0.6), LWX); g.stroke();
      g.strokeStyle = B.rope ? ROPEC : CABLE; g.lineWidth = Math.min(lw, LWX); g.stroke();
      if (!sp.tower && !P.tower) {   // the handrail (a gold rail over a wood one on the grand bridge)
        g.beginPath(); g.moveTo(P.xl, P.yR); g.lineTo(xl, yR); g.moveTo(P.xr, P.yR); g.lineTo(xr, yR);
        if (B.rope) { g.strokeStyle = ROPEC; g.lineWidth = Math.min(Math.max(0.8, rw * 0.025), LWX); g.stroke(); }
        else {
          const hl = Math.min(Wv * 0.0062, Math.max(1, rw * 0.032)); g.strokeStyle = O; g.lineWidth = Math.min(hl + Math.max(0.8, hl * 0.5), LWX); g.stroke(); g.strokeStyle = BRASSL; g.lineWidth = Math.min(hl, LWX); g.stroke();
          g.beginPath(); g.moveTo(P.xl, (P.yR + P.sy) / 2); g.lineTo(xl, (yR + sy) / 2); g.moveTo(P.xr, (P.yR + P.sy) / 2); g.lineTo(xr, (yR + sy) / 2);
          g.strokeStyle = WOODB; g.lineWidth = Math.min(Math.max(0.7, rw * 0.018), LWX); g.stroke();
        }
      }
    }
    if (sp.anchor) for (const x of [xl, xr]) draw(SP.anchor, x, sy, rw * (B.rope ? 230 : 400) / 1300, clip);
    if (!sp.tower && !sp.anchor && sp.n % 4 === 1 && rw > 3) {   // string lights along the cable
      const r = Math.max(1.4, rw * 0.05), tw = 0.6 + 0.4 * Math.sin(t * 3 + sp.n * 0.9);
      for (const x of [xl, xr]) {
        g.globalAlpha = 0.5 * tw; g.drawImage(GLOW, x - r * 3, yT - r * 3, r * 6, r * 6); g.globalAlpha = 1;
        g.drawImage(BULB[(sp.n >> 2) % 3], x - r, yT - r, r * 2, r * 2);
      }
    }
    if (sp.tower) {   // pennants on the tower tops
      const im = SP[sp.kind][0], h = ww * im.height / im.width;
      for (const ix of B.rope ? [52, 588] : [96, 664]) pennant(g, sx + (ix / im.width - 0.5) * ww, sy - h * (1 - (B.rope ? 30 : 8) / im.height), rw * (B.rope ? 0.22 : 0.3), t, ix + sp.b, B.rope ? TEAL : ROYAL);
    }
    g.globalAlpha = 1; if (clipIt) g.restore();
    prev[sp.b] = { xl, xr, yT, yR, rw, sy, tower: !!sp.tower };
  }
  // the sky strips' low rails: a post either side every 2 road pieces, a brass top rail and a wood one joining them
  const sPrev = [];
  function skyRail(g, sp, sx, sy, ww, clip, draw, SP) {
    const Wv = g.canvas.width / DPRn, LWX = Wv * 0.011;   // (art round 3: no gigantic cables right by the camera)
    const rw = ww * 1300 / WW.spost, P = sPrev[sp.st], pw = rw * 100 / 1300, yT = sy - 300 * VK * rw, yM = sy - 160 * VK * rw;
    const xl = sx - rw * 1.31, xr = sx + rw * 1.31;
    if (P && rw > 1.2) {
      const clipIt = clip < sy - 1;
      if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPRn + 40, clip + 20); g.clip(); }
      const lw = Math.min(Wv * 0.0062, Math.max(0.8, Math.min(rw, P.rw * 1.6) * 0.017));
      g.lineCap = "round";
      g.beginPath(); g.moveTo(P.xl, P.yM); g.lineTo(xl, yM); g.moveTo(P.xr, P.yM); g.lineTo(xr, yM); g.strokeStyle = WOODB; g.lineWidth = Math.min(lw * 0.7, LWX); g.stroke();
      g.beginPath(); g.moveTo(P.xl, P.yT); g.lineTo(xl, yT); g.moveTo(P.xr, P.yT); g.lineTo(xr, yT);
      g.strokeStyle = O; g.lineWidth = Math.min(lw + Math.max(0.7, lw * 0.45), LWX); g.stroke(); g.strokeStyle = BRASSL; g.lineWidth = Math.min(lw, LWX); g.stroke();
      if (clipIt) g.restore();
    }
    if (rw > 2) for (const x of [xl, xr]) draw(SP.spost, x, sy, pw, clip);
    sPrev[sp.st] = { xl, xr, yT, yM, rw };
  }
  // a little flapping pennant on a pole whose top is at (x, y); s is its length
  function pennant(g, x, y, s, t, ph, col) {
    if (s < 3) return;
    const lw = Math.max(1, s * 0.06), w1 = Math.sin(t * 6 + ph) * s * 0.12, w2 = Math.sin(t * 6 + ph + 1.4) * s * 0.16;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * 0.7); g.strokeStyle = O; g.lineWidth = lw * 1.4; g.stroke();
    g.beginPath(); g.moveTo(x, y - s * 0.7); g.quadraticCurveTo(x + s * 0.5, y - s * 0.72 + w1, x + s, y - s * 0.62 + w2); g.lineTo(x + s * 0.72, y - s * 0.52 + w1); g.lineTo(x + s * 0.95, y - s * 0.4 + w2); g.quadraticCurveTo(x + s * 0.5, y - s * 0.44 + w1, x, y - s * 0.42); g.closePath();
    g.fillStyle = col; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  // the drawbridge: posts with lamps at both ends, chains to the leaf tips
  function drawbridge(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const rw = ww * 1300 / WW[sp.kind], DB = TR.drawbridge;
    if (sp.kind === "dtip") {
      const tip = { xl: sx - rw * 1.2, xr: sx + rw * 1.2, y: sy - 60 * VK * rw, rw };
      if (dPrev) chains(g, dPrev, tip);
      dPrev = tip; return;
    }
    const pw = rw * 380 / 1300, ph = pw * 430 / 120, top = sy - ph * (1 - 112 / 430), lampY = sy - ph * (1 - 55 / 430);
    const pts = { xl: sx - rw * 1.5, xr: sx + rw * 1.5, y: top, rw };
    if (sp.end === 0 && dPrev) chains(g, pts, dPrev);
    for (const x of [pts.xl, pts.xr]) {
      draw(SP.dpost, x, sy, pw, clip);
      if (lampY > clip) continue;
      const on = DB.warn && Math.sin(t * 12 + (x > sx ? Math.PI : 0)) > 0, r = pw * 0.24;
      if (on) { g.globalAlpha = 0.8; g.drawImage(RGLOW, x - r * 4, lampY - r * 4, r * 8, r * 8); g.globalAlpha = 1; }
      g.fillStyle = on ? "#ff5a4a" : DB.warn ? "#7a3a3a" : "#ffe39a"; g.beginPath(); g.arc(x, lampY, r, 0, Math.PI * 2); g.fill();
    }
    if (sp.end === 1) dPrev = pts;
  }
  function chains(g, a, b) {
    const Wv = g.canvas.width / DPRn, LWX = Wv * 0.011;   // (art round 3: no gigantic cables right by the camera)
    const lw = Math.max(1, Math.min(a.rw, b.rw) * 0.022);
    g.beginPath(); g.moveTo(a.xl, a.y); g.lineTo(b.xl, b.y); g.moveTo(a.xr, a.y); g.lineTo(b.xr, b.y);
    g.strokeStyle = O; g.lineWidth = Math.min(lw * 1.8, LWX); g.stroke();
    g.setLineDash([lw * 1.6, lw * 1.1]); g.strokeStyle = CHAIN; g.lineWidth = Math.min(lw, LWX); g.stroke(); g.setLineDash([]);
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  let RGLOW = null;
  // (r3-d2: the audit's "cards side by side": these rows of face-on pictures are laid along the road as one wall each)
  const PICWALLS = [{ kinds: ["cwall"], W: 1800, gap: 9, inset: 700 }];
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    if (window.SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, PICWALLS)) return true;   // the castle walls
    const k = sp.kind;
    DPRn = DPR; frameStart(g, t);
    if (k === "hang" || k === "anchor" || k === "tower" || k === "rtower") { cable(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k === "stree0" || k === "stree1" || k === "stree2") {   // (audit: no stamped rows) each tree its own size, and some face the other way
      const hv = Math.sin(sp.x * 91.37) * 43758.5453, q = hv - Math.floor(hv), z = 0.72 + q * 0.6, w = ww * z;
      if (q * 7 % 1 < 0.5) { draw(SP[k], sx, sy, w, clip); return true; }
      g.save(); g.translate(sx, 0); g.scale(-1, 1); draw(SP[k], 0, sy, w, clip); g.restore(); return true; }
    if (k === "dpost" || k === "dtip") { drawbridge(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k === "spost") { skyRail(g, sp, sx, sy, ww, clip, draw, SP); return true; }
    if (sp.lift != null) {   // floating things: isles and balloons, bobbing gently
      const up = (sp.lift + Math.sin(t * 0.9 + sp.ph) * 120) * VK * ww * 1300 / WW[k];
      const m = k === "fisle0" || k === "fisle1" ? SP[k + "_" + mod(Math.floor(t * 8 + sp.ph), 3)] : SP[k];
      if (ww < 1.5) return true;
      draw(m, sx, sy - up, ww, clip);
      if (k === "fisle0") { const hy2 = sy - up - ww * 1.3 + MILL.y / 600 * ww; if (hy2 < clip) sails(g, sx + (MILL.x / 600 - 0.5) * ww, hy2, MILL.r / 600 * ww, t * 1.2 + sp.ph); }
      return true;
    }
    if (k === "ctower") { draw(SP["ctower_" + mod(Math.floor(t * 5 + sp.ph), 3)], sx, sy, ww, clip); return true; }
    if (k === "pennant") {
      draw(SP.ppole, sx, sy, ww * 60 / 520, clip);
      const h = ww * 60 / 520 * 480 / 60;
      if (sy - h < clip) pennant(g, sx, sy - h * 0.94, ww * 0.55, t, sp.ph, [ROYAL, BRASS, CORAL, TEAL][Math.floor(sp.ph * 3) % 4]);
      return true;
    }
    if (k === "slamp") {   // a garden lamp, its lantern glowing softly
      draw(SP.slamp, sx, sy, ww, clip);
      const u = ww / 260, lx = sx + (SLAMP.x + 30 - 130) * u, ly = sy - 584 * u + (SLAMP.y + 24) * u;
      if (ww > 3 && (clip == null || ly < clip)) { const r = 70 * u * (0.85 + 0.15 * Math.sin(t * 2.4 + (sp.ph || 0))); g.globalAlpha = 0.6; g.drawImage(GLOW, lx - r, ly - r, r * 2, r * 2); g.globalAlpha = 1; }
      return true;
    }
    if (k === "pwall") {   // the cloud bank thins away as it reaches the camera (the white-out takes over, no slab)
      const Wv = g.canvas.width / DPR, f = clamp((Wv * 1.7 - ww) / (Wv * 0.95), 0, 1);
      if (f <= 0.01) return true;
      g.globalAlpha = f; draw(SP.pwall, sx, sy, ww, clip); g.globalAlpha = 1; return true;
    }
    if (k === "rainbow") { g.globalAlpha = 0.92; draw(SP.rainbow, sx, sy, ww, clip); g.globalAlpha = 1; return true; }
    return false;
  }
  function obstacle() { /* the drawbridge is part of the road: nothing on it to draw */ }

  // ---------- atmosphere over the view ----------
  let fxSeed = 13; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const motes = [], wisps = [];
  let last = 0, fog = 0, TWINK = null, SOFTB = null;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    const R = window.__racer, me = R && R.player && R.player();
    let inPuff = false, near = 0;
    if (me && TR) {
      const pi = TR.at(me.z).i;   // (Mr. Picky round 2) the white-out rises as the cloud bank comes up, so it never shows as a slab
      for (const a of [TR.stretch.puff1, TR.stretch.puff2]) { const d = mod(a - pi, TR.N); if (d < 38) near = Math.max(near, clamp((38 - d) / 26, 0, 1)); }
      inPuff = TR.at(me.z - 840).zone === "puff" || near > 0;
    }
    if (o.live) {
      fog = Math.max(near, clamp(fog + (inPuff ? dt * 3.2 : -dt * 2.4), 0, 1));
      // golden motes drifting on the breeze
      while (motes.length < 16) motes.push({ x: rand() * W, y: rand() * H * 0.8, vy: -(6 + rand() * 10), ph: rand() * 6, s: H * (0.008 + rand() * 0.008) });
      for (const p of motes) { p.ph += dt * 1.3; p.x += (Math.sin(p.ph) * 12 - o.curve * o.speed * 70) * dt; p.y += p.vy * dt; if (p.y < -10 || p.x < -20 || p.x > W + 20) { p.y = H * (0.3 + rand() * 0.6); p.x = rand() * W; } }
      // in a cloud: wisps rush past from the middle of the view outwards
      if (fog > 0.05 && wisps.length < 9 && rand() < dt * 14) { const a = rand() * Math.PI * 2; wisps.push({ a, d: 0.05, v: 0.9 + rand() * 0.8, s: 0.2 + rand() * 0.2 }); }
      for (let i = wisps.length - 1; i >= 0; i--) { const w = wisps[i]; w.d += w.v * dt * (0.6 + w.d * 2.5) * (0.4 + o.speed); if (w.d > 1.4) wisps.splice(i, 1); }
    }
    for (const p of motes) { g.globalAlpha = 0.5 + 0.4 * Math.sin(p.ph * 2); g.drawImage(TWINK, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
    g.globalAlpha = 1;
    if (fog > 0.01) {   // the soft white-out
      // (audit 2026-12-25: no white-out) a soft veil, thicker round the edges, the road ahead always showing through
      const vg = g.createRadialGradient(W / 2, H * 0.55, H * 0.12, W / 2, H * 0.5, W * 0.62);
      vg.addColorStop(0, `rgba(250,252,255,${(0.22 * fog).toFixed(3)})`); vg.addColorStop(0.55, `rgba(250,252,255,${(0.42 * fog).toFixed(3)})`); vg.addColorStop(1, `rgba(250,252,255,${(0.62 * fog).toFixed(3)})`);
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      for (const w of wisps) {
        const s = W * w.s * (0.5 + w.d * 2), x = W / 2 + Math.cos(w.a) * w.d * W * 0.6, y = H * 0.45 + Math.sin(w.a) * w.d * H * 0.6;
        g.globalAlpha = fog * Math.min(1, (1.4 - w.d) * 2) * 0.6; g.drawImage(SOFTB, x - s / 2, y - s / 2, s, s);
      }
      g.globalAlpha = 1;
    }
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, "#2f6ad8"); gr.addColorStop(0.6, "#7cc6f2"); gr.addColorStop(1, "#fff0c6"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.lineJoin = "round"; g.lineCap = "round";
      circ(g, w * 0.78, h * 0.36, h * 0.13); g.fillStyle = "#ffd86a"; g.fill();
      g.fillStyle = CLOUD[0]; g.fillRect(0, h * 0.5, w, h * 0.5);
      for (let k = 0; k < 9; k++) { circ(g, w * (k / 8), h * 0.5, h * (0.05 + (k % 3) * 0.02)); g.fill(); }
      // the deck in perspective and a tower with its cables
      g.fillStyle = WALK[0]; g.beginPath(); g.moveTo(w * 0.44, h * 0.5); g.lineTo(w * 0.56, h * 0.5); g.lineTo(w * 1.02, h); g.lineTo(-w * 0.02, h); g.fill();
      g.fillStyle = DECK[0]; g.beginPath(); g.moveTo(w * 0.47, h * 0.5); g.lineTo(w * 0.53, h * 0.5); g.lineTo(w * 0.82, h); g.lineTo(w * 0.18, h); g.fill();
      const tw = SP.tower[0], tww = w * 0.3, twh = tww * tw.height / tw.width; g.drawImage(tw, w * 0.5 - tww / 2, h * 0.58 - twh, tww, twh);
      g.strokeStyle = CABLE; g.lineWidth = 2.2;
      for (const s of [-1, 1]) {
        const tx = w * 0.5 + s * tww * (284 / 760), ty = h * 0.58 - twh * (1200 / 1300);
        g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(w * 0.5 + s * w * 0.36, h * 0.88, w * 0.5 + s * w * 0.6, h * 0.2); g.stroke();
        g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(w * 0.5 + s * w * 0.12, h * 0.46, w * 0.5 + s * w * 0.07, h * 0.5); g.stroke();
      }
      const fi = SP.fisle0_0[0], fw = w * 0.2; g.drawImage(fi, w * 0.04, h * 0.06, fw, fw * fi.height / fi.width);
      const ct = SP.citadel[0], cw2 = w * 0.17; g.drawImage(ct, w * 0.62, h * 0.12, cw2, cw2 * ct.height / ct.width);
      const bl = SP.balloon0[0], bw = w * 0.09; g.drawImage(bl, w * 0.8, h * 0.08, bw, bw * bl.height / bl.width);
    }, 2);
  }

  function setTrack(T) {
    TR = T; fog = 0; motes.length = 0; wisps.length = 0;
    HC.x = null;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips;
    SP.tower = M(tower()); SP.rtower = M(rtower()); SP.anchor = M(anchor());
    for (let v = 0; v < 3; v++) { SP["stree" + v] = M(stree(v)); SP["balloon" + v] = M(balloon(v)); SP["ctower_" + v] = M(ctower(v)); }
    for (let v = 0; v < 2; v++) { SP["chouse" + v] = M(chouse(v)); for (let f = 0; f < 3; f++) SP["fisle" + v + "_" + f] = M(fisle(v, f)); }
    SP.sflowers = M(sflowers()); SP.cpuff = M(cpuff()); SP.spire = M(spire()); SP.rainbow = M(rainbow()); SP.pwall = M(pwall());
    SP.slamp = M(slamp()); SP.hpar = M(hpar()); SP.ppole = M(ppole()); SP.cwall = M(cwall()); SP.keep = M(keep()); SP.gate = M(gate()); SP.dpost = M(dpost());
    SP.spost = M(spost()); SP.citadel = M(citadel()); for (let f = 0; f < 3; f++) SP["fall_" + f] = M(fallArt(f));
    SP.ssign = M(signBoard("Castle in the", "Clouds", 400, 300, (g) => { puffs(g, [[60, 46, 26], [96, 36, 30], [130, 48, 22]], CREAM, 3, CSH); }));
    SP.dsign = M(signBoard("Drawbridge", "lifts!", 300, 300, (g) => { g.beginPath(); g.moveTo(150, 4); g.lineTo(176, 36); g.lineTo(124, 36); g.closePath(); fs(g, "#ff5a4a", 4); }));
    Object.assign(WORLD_W, { tower: 4175, rtower: 3565, anchor: 1300, spost: 100, hang: 1300, stree0: 900, stree1: 900, stree2: 700, sflowers: 330,
      cpuff: 1400, chouse0: 1600, chouse1: 1600, spire: 1500, fisle0: 5000, fisle1: 5000, balloon0: 1400, balloon1: 1400, balloon2: 1400,
      rainbow: 8840, pwall: 9880, hpar: 1150, pennant: 520, ctower: 1300, cwall: 1800, keep: 7000, gate: 5720, dpost: 1300, dtip: 1300,
      ssign: 1000, dsign: 700, slamp: 560 });
    for (const k in PADS) if (PADS[k][0] && WORLD_W[k]) WORLD_W[k] *= (PADS[k][1] + 2 * PADS[k][0]) / PADS[k][1];   // padded sides: same size art
    WW = WORLD_W; SPR = SP;
    const radial = (size, stops) => A.bake(size, size, (g) => { const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, size, size); }, 1);
    GLOW = radial(64, [[0, "rgba(255,226,150,.95)"], [0.4, "rgba(255,210,130,.35)"], [1, "rgba(255,200,120,0)"]]);
    RGLOW = radial(64, [[0, "rgba(255,110,90,.95)"], [0.4, "rgba(255,90,80,.35)"], [1, "rgba(255,90,80,0)"]]);
    BULB = [GOLD, BRASSL, "#fff6c9"].map((c) => A.bake(24, 24, (g) => { circ(g, 12, 12, 9); fs(g, c, 2.5); }));
    TWINK = A.bake(40, 40, (g) => { window.SCENE.parts.twinkle(g, 20, 20, 17); fs(g, "#fff3c4", 3); });
    SOFTB = radial(96, [[0, "rgba(255,255,255,.95)"], [0.5, "rgba(255,252,250,.6)"], [1, "rgba(255,250,248,0)"]]);
  }

  return { hc: HC, bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
