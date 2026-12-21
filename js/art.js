// Balance art: every picture is drawn here (canvas for the scene, SVG for the tray), so a new theme
// drops in by replacing this one file. PLACEHOLDER ART: flat fills, the house brown outline, plain wood.
window.ART = (() => {
  "use strict";
  const NAME = "Balance";                         // the game's display name, used everywhere
  const TAG = "a block balancing game";
  const O = "#7a4e32";
  const WOOD = ["#f2c88e", "#eab878", "#f6d7a4", "#e7bf86"];
  const GRAIN = "#d29e62";
  const ICE = "#d4f0fb", ICE_LINE = "#a9d9ec";
  const C = {
    sky: "#e3f3f8", cloud: "#ffffff", hill: "#cfe9d9", hill2: "#bfe0c9",
    water: "#9fd6e6", water2: "#b9e4ef", foam: "#e8f7fb",
    stone: "#d9d0c6", stoneDark: "#c6bbae", danger: "#f08a96",
  };

  // Each block kind as an outline around its centre of mass (what Matter.js uses as the body's position).
  const SHAPES = {
    rect: { w: 130, h: 50 }, square: { w: 62, h: 62 }, small: { w: 44, h: 44 }, plank: { w: 240, h: 26 },
    long: { w: 320, h: 26 }, tall: { w: 40, h: 120 }, circle: { r: 32 }, half: { r: 62, half: true },
    plus: { arm: 112, thick: 36, plus: true },
  };
  function outline(k) {
    const s = SHAPES[k];
    if (s.r && !s.half) return null;
    if (s.half) {
      const pts = [], cy = (4 * s.r) / (3 * Math.PI);           // centre of mass sits this far above the flat side
      for (let i = 0; i <= 16; i++) { const t = Math.PI * i / 16; pts.push([s.r * Math.cos(t), -s.r * Math.sin(t) + cy]); }
      return pts;
    }
    if (s.plus) {
      const a = s.arm / 2, t = s.thick / 2;
      return [[-t, -a], [t, -a], [t, -t], [a, -t], [a, t], [t, t], [t, a], [-t, a], [-t, t], [-a, t], [-a, -t], [-t, -t]];
    }
    const w = s.w / 2, h = s.h / 2;
    return [[-w, -h], [w, -h], [w, h], [-w, h]];
  }

  // a block's look: wood (one of a few warm tones), ice, or vanishing (dotted edge)
  function blockLook(b, i) { return { fill: b.ice ? ICE : WOOD[i % WOOD.length], line: b.ice ? ICE_LINE : GRAIN, dashed: !!b.vanish }; }

  // ---------- canvas drawing (world units; the caller scales) ----------
  function pathPoly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
  function drawBlock(ctx, k, x, y, ang, look, alpha = 1, lw = 3) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = alpha;
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const s = SHAPES[k], pts = outline(k);
    if (pts) pathPoly(ctx, pts); else { ctx.beginPath(); ctx.arc(0, 0, s.r, 0, Math.PI * 2); }
    ctx.fillStyle = look.fill; ctx.fill();
    // a few drawn grain lines, kept inside the shape
    ctx.save(); ctx.clip();
    ctx.strokeStyle = look.line; ctx.lineWidth = lw * 0.7;
    if (!pts) { ctx.beginPath(); ctx.arc(0, 0, s.r * 0.55, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, s.r * 0.2, 0, Math.PI * 2); ctx.stroke(); }
    else if (s.half) { ctx.beginPath(); ctx.arc(0, (4 * s.r) / (3 * Math.PI), s.r * 0.55, Math.PI, 0); ctx.stroke(); }
    else if (s.plus) { ctx.beginPath(); ctx.moveTo(-s.arm / 2 + 8, -4); ctx.lineTo(s.arm / 2 - 14, -4); ctx.moveTo(4, -s.arm / 2 + 10); ctx.lineTo(4, s.arm / 2 - 8); ctx.stroke(); }
    else {
      const long = s.w >= s.h, L = long ? s.w : s.h, T = long ? s.h : s.w;
      ctx.beginPath();
      for (const [f, off] of [[0.28, -0.18], [0.62, 0.16]]) {
        const a = -L / 2 + L * 0.12, b = -L / 2 + L * (0.12 + f), o = T * off;
        if (long) { ctx.moveTo(a + L * 0.1 * (off > 0), o); ctx.lineTo(b + L * 0.1 * (off > 0), o); }
        else { ctx.moveTo(o, a + L * 0.1 * (off > 0)); ctx.lineTo(o, b + L * 0.1 * (off > 0)); }
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = O; ctx.lineWidth = lw;
    if (look.dashed) ctx.setLineDash([lw * 2.2, lw * 1.6]);
    if (pts) pathPoly(ctx, pts); else { ctx.beginPath(); ctx.arc(0, 0, s.r, 0, Math.PI * 2); }
    ctx.stroke();
    ctx.restore();
  }

  function drawStone(ctx, piece, lw = 3) {
    ctx.save(); ctx.lineJoin = "round";
    const pts = piece.pts || [[piece.x - piece.w / 2, piece.y - piece.h / 2], [piece.x + piece.w / 2, piece.y - piece.h / 2], [piece.x + piece.w / 2, piece.y + piece.h / 2], [piece.x - piece.w / 2, piece.y + piece.h / 2]];
    pathPoly(ctx, pts); ctx.fillStyle = C.stone; ctx.fill();
    ctx.save(); ctx.clip();
    // flat speckles and one soft band, so it reads as stone
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    pts.forEach(([x, y]) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
    ctx.fillStyle = C.stoneDark;
    for (let i = 0; i < 14; i++) {
      const fx = ((i * 37) % 100) / 100, fy = ((i * 61) % 100) / 100;
      ctx.beginPath(); ctx.ellipse(minX + 8 + fx * (maxX - minX - 16), minY + 10 + fy * (maxY - minY - 20), 4 + (i % 3) * 2, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    pathPoly(ctx, pts); ctx.strokeStyle = O; ctx.lineWidth = lw; ctx.stroke();
    ctx.restore();
  }

  // sky, far hills and a drifting cloud; water with gentle waves, and a little duck bobbing about
  function drawScene(ctx, x0, x1, H, water, t, front) {
    if (!front) {
      ctx.fillStyle = C.sky; ctx.fillRect(x0, -400, x1 - x0, H + 800);
      const cx = ((t * 0.008) % (x1 - x0 + 300)) + x0 - 150;
      cloud(ctx, cx, 150, 1); cloud(ctx, ((cx + (x1 - x0) * 0.55) % (x1 - x0 + 300)) + x0 - 150, 260, 0.7);
      ctx.fillStyle = C.hill2; ctx.beginPath(); ctx.ellipse(x0 + (x1 - x0) * 0.18, water + 10, 240, 90, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = C.hill; ctx.beginPath(); ctx.ellipse(x0 + (x1 - x0) * 0.85, water + 10, 280, 70, 0, Math.PI, 0); ctx.fill();
      return;
    }
    // water in front of the stones
    ctx.save();
    ctx.fillStyle = C.water;
    ctx.beginPath(); ctx.moveTo(x0, H + 400);
    for (let x = x0; x <= x1 + 20; x += 20) ctx.lineTo(x, water + Math.sin(x * 0.03 + t * 0.002) * 3);
    ctx.lineTo(x1 + 20, H + 400); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = O; ctx.lineWidth = 3; ctx.lineJoin = "round";
    ctx.beginPath(); for (let x = x0; x <= x1 + 20; x += 20) { const y = water + Math.sin(x * 0.03 + t * 0.002) * 3; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    ctx.strokeStyle = C.water2; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const wx = x0 + ((i * 173 + t * 0.01) % (x1 - x0)), wy = water + 40 + (i % 4) * 34;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 12, wy - 6, wx + 24, wy); ctx.stroke();
    }
    ctx.restore();
    duck(ctx, x0 + 60 + Math.sin(t * 0.0004) * 30, water + Math.sin(t * 0.003) * 2.5, Math.cos(t * 0.0004) < 0);
  }
  function cloud(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = C.cloud;
    ctx.beginPath(); ctx.ellipse(0, 0, 60, 22, 0, 0, Math.PI * 2); ctx.ellipse(-22, -14, 26, 20, 0, 0, Math.PI * 2); ctx.ellipse(18, -18, 30, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function duck(ctx, x, y, flip) {
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = O; ctx.lineWidth = 2.6;
    ctx.fillStyle = "#ffe58a";
    ctx.beginPath(); ctx.moveTo(-20, -4); ctx.quadraticCurveTo(-22, -20, -4, -18); ctx.quadraticCurveTo(8, -18, 12, -10); ctx.lineTo(18, -10); ctx.quadraticCurveTo(16, 2, 0, 2); ctx.lineTo(-20, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(8, -26, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffa65c"; ctx.beginPath(); ctx.moveTo(18, -27); ctx.quadraticCurveTo(26, -26, 25, -22); ctx.quadraticCurveTo(21, -20, 17, -22); ctx.closePath(); ctx.fill(); ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = O; ctx.beginPath(); ctx.arc(11, -28, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffb0c0"; ctx.beginPath(); ctx.ellipse(6, -21, 2.6, 1.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // the water line drawn across the duck's bottom
    ctx.fillStyle = C.water; ctx.fillRect(x - 24, y + 1, 48, 6);
  }

  // ---------- SVG for the tray ----------
  function blockSVG(k, ang, look, size = 56) {
    const s = SHAPES[k], pts = outline(k);
    const ext = pts ? Math.max(...pts.map(([x, y]) => Math.hypot(x, y))) : s.r;
    const vb = ext * 2 + 10, sw = Math.max(2.4, vb / size * 2.2);
    const deg = ang * 180 / Math.PI;
    const shape = pts ? `<polygon points="${pts.map(p => p.join(",")).join(" ")}"` : `<circle r="${s.r}"`;
    return `<svg viewBox="${-vb / 2} ${-vb / 2} ${vb} ${vb}" aria-hidden="true"><g transform="rotate(${deg.toFixed(1)})">${shape} fill="${look.fill}" stroke="${O}" stroke-width="${sw.toFixed(2)}" stroke-linejoin="round"${look.dashed ? ` stroke-dasharray="${(sw * 2).toFixed(1)} ${(sw * 1.5).toFixed(1)}"` : ""}/></g></svg>`;
  }

  // the little ornament on the title plate: two blocks balanced on a pebble
  function mascot() {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="m-bal">
      <ellipse cx="20" cy="34" rx="9" ry="4.4" fill="${C.stone}" stroke="${O}" stroke-width="2"/>
      <g class="m-top"><rect x="5" y="24" width="30" height="6" rx="1.6" fill="${WOOD[0]}" stroke="${O}" stroke-width="2"/>
      <rect x="14" y="13" width="12" height="11" rx="1.6" fill="${WOOD[1]}" stroke="${O}" stroke-width="2"/>
      <circle cx="17.6" cy="18" r="1.1" fill="${O}"/><circle cx="22.4" cy="18" r="1.1" fill="${O}"/>
      <path d="M18.8 20.2q1.2 1 2.4 0" fill="none" stroke="${O}" stroke-width="1.1" stroke-linecap="round"/></g>
    </g></svg>`;
  }

  return { NAME, TAG, O, C, SHAPES, outline, blockLook, drawBlock, drawStone, drawScene, blockSVG, mascot };
})();
