/* Flying Pig Racers: all the art, drawn in code in Jaime's house style.
 * Flat fills, one warm-brown outline (#7a4e32), round joins, dot eyes, pink cheeks.
 * No gradients, no gloss. Every shape is one smooth path (no stacked circles).
 */
(function () {
  "use strict";
  const OUT = "#7a4e32";

  const PIGS = {
    pink:  { name: "Rosie",   fur: "#ffc9d5", belly: "#ffe1e8", snout: "#ff9fb6", cheek: "#ff8fab", hoof: "#e98fa5", trail: "#ffb3c6", trail2: "#ffd6e1" },
    peach: { name: "Biscuit", fur: "#ffd8b5", belly: "#ffebd6", snout: "#ffb088", cheek: "#ff9f8f", hoof: "#e7a37c", trail: "#ffc79e", trail2: "#ffe2c9" },
    mint:  { name: "Minty",   fur: "#c6ecd5", belly: "#e2f6ea", snout: "#96d8b2", cheek: "#ffb0c0", hoof: "#86c3a1", trail: "#a5e0be", trail2: "#d2f1df" },
    lilac: { name: "Lulu",    fur: "#ddcff7", belly: "#eee6fb", snout: "#c1aaf0", cheek: "#ffb0c0", hoof: "#ad97dc", trail: "#c9b4f2", trail2: "#e4d9fa" },
  };
  const RAINBOW = ["#ffb3c6", "#ffd59a", "#fff0a0", "#b5e8c4", "#b6d8ff", "#d4c0f5"];
  const WING = "#fffdf8", FEATHER = "#d2b195";

  const P = (d) => new Path2D(d);
  // Which look to draw. The live game keeps the approved look; style sheets try the options.
  //  pig: "v3" | "v4"   trail: "ribbon" | "puff" | "sparkle" | "dots"   sky: "flat" | "layers" (day) | "sunset" (round 5+)
  const ART = { pig: "v4", trail: "puff", sky: "layers" };
  // ---- pig parts, in a 100-unit box centred on (0,0); ear tips near -54, hooves at +46 ----
  const PIG = {
    // head and body are ONE outline: a big round head flowing into a small round body
    shape: P("M0 -40 C22 -40 34 -28 34 -14 C34 -3 28 4 20 8 C25 14 26 26 22 33 C18 40 9 42 0 42 C-9 42 -18 40 -22 33 C-26 26 -25 14 -20 8 C-28 4 -34 -3 -34 -14 C-34 -28 -22 -40 0 -40 Z"),
    // soft ears that flop forward and down over the top of the head (drawn in front)
    earL: P("M-9 -37.5 C-13 -46 -21 -50.5 -28 -47.5 C-31 -44 -32.5 -36 -33.5 -27.5 C-29 -31 -23 -33 -17.5 -32.5 C-14 -32 -11 -34 -9 -37.5 Z"),
    earInL: P("M-12.5 -38.5 C-16 -44.5 -21.5 -47 -26.5 -45 C-25 -40.5 -21 -36.5 -15.5 -35 Z"),
    leg: P("M-16 33 L-15.5 45 Q-15.5 48.5 -12 48.5 L-7 48.5 Q-3.5 48.5 -3.5 45 L-3.5 38 Z"),
    hoof: P("M-15.6 43 L-3.5 43 L-3.5 45 Q-3.5 48.5 -7 48.5 L-12 48.5 Q-15.5 48.5 -15.5 45 Z"),
    arm: P("M-20 14 C-28 14 -30 22 -23.5 25 C-22 25.5 -21 25 -20.5 24 Z"),
    // v4: one outline with little front trotters growing out of the sides
    shape4: P("M0 -40 C22 -40 34 -28 34 -14 C34 -3 28 4 20 8 C26.5 8.4 35 10.6 37.6 16.6 C39.4 21 36.6 26.6 30.4 26.4 C27.6 26.3 25 25.2 23.2 23.4 C24.5 27 24 30 22 33 C18 40 9 42 0 42 C-9 42 -18 40 -22 33 C-24 30 -24.5 27 -23.2 23.4 C-25 25.2 -27.6 26.3 -30.4 26.4 C-36.6 26.6 -39.4 21 -37.6 16.6 C-35 10.6 -26.5 8.4 -20 8 C-28 4 -34 -3 -34 -14 C-34 -28 -22 -40 0 -40 Z"),
    armHoof: P("M29 26.4 C35 26.8 39.4 22.4 38.4 17.6 C36 21 33 24.2 29 26.4 Z"),
    // v4 ear: pointier tip, one flat colour, a little crease that follows the fold
    ear4: P("M-8.5 -37.5 C-12.5 -46.5 -21 -51.5 -28.5 -48.5 C-31 -44 -32.5 -36 -34.5 -26.5 C-29.5 -30.5 -23 -33 -17.5 -32.5 C-14 -32 -10.5 -34 -8.5 -37.5 Z"),
    crease4: P("M-13 -38 C-18 -41 -24 -41.5 -28.5 -40"),
    // v5 ear: an upright back lobe, and the tip folding forward and down in front of it.
    // The fold shows in the silhouette: the flap's own outline marks where it overlaps.
    earBack5: P("M-8.5 -37.5 C-12.5 -46.5 -21 -51.5 -28.5 -48.5 C-31 -44 -32.5 -36 -34.5 -26.5 C-29.5 -30.5 -23 -33 -17.5 -32.5 C-14 -32 -10.5 -34 -8.5 -37.5 Z"),
    earFlap5: P("M-31.9 -39 C-32.8 -34.6 -33.6 -30.4 -34.5 -26.5 C-31.8 -28.6 -29.2 -30.2 -26.6 -31.4 C-28.6 -33.8 -30.4 -36.2 -31.9 -39 Z"),
    // wings grow from behind the shoulders, below the head
    wing: P("M12 12 C24 1 40 -7 53 -5 C51 -1 54 3 50 6.5 C53 10.5 49 15 44 14.5 C45 20 39 23.5 34 21 C30 27 21 28.5 12 26 Z"),
    feathers: P("M36 5 C40 6 44 7 48 6.5 M30 12 C35 13.5 39 14.5 43.5 14.5 M24 18 C27 20 30 21 33.5 21"),
    tail: P("M21 26 C29 27 33 21 30 17 C27 13.5 22 17 25.5 21 C29 25 35 24 37 19.5"),
    snout: P("M-10.5 -8 C-10.5 -14 10.5 -14 10.5 -8 L10.5 -3.5 C10.5 2 -10.5 2 -10.5 -3.5 Z"),
    mouth: P("M-5 4.5 Q-2.5 7.5 0 4.5 Q2.5 7.5 5 4.5"),
    bowL: P("M-17 -40 C-25 -50 -32 -43 -27.5 -37.5 C-24.5 -34 -20 -37 -17 -40 Z"),
    bowR: P("M-17 -40 C-12 -50 -3.5 -46 -6.5 -39.5 C-8.5 -35 -14 -37 -17 -40 Z"),
    knot: P("M-20 -40 C-20 -44 -14 -44 -14 -40 C-14 -36 -20 -36 -20 -40 Z"),
    bandage: P("M-9 -33 L9 -36 Q11 -36.3 11.5 -34 L12 -31 Q12.3 -29 10.3 -28.6 L-7.6 -25.6 Q-9.6 -25.3 -10 -27.3 L-10.6 -30.6 Q-11 -32.7 -9 -33 Z"),
  };

  function lw(ctx, units, s) { ctx.lineWidth = Math.max(units * s, units > 3 ? 1.4 : 1) / s; }
  function fillStroke(ctx, path, fill, width, s) {
    ctx.fillStyle = fill; ctx.fill(path);
    lw(ctx, width, s); ctx.strokeStyle = OUT; ctx.stroke(path);
  }

  // drawPig(ctx, x, y, size, opts)
  //  opts.kind: "pink"|"peach"|"mint"|"lilac"; opts.look: [dx,dy]; opts.flap: 0..1 phase;
  //  opts.face: "happy"|"joy"|"dizzy"|"pout"; opts.bow: true; opts.tilt: radians; opts.bandage: true
  function drawPig(ctx, x, y, size, o) {
    o = o || {};
    const c = PIGS[o.kind || "pink"];
    const s = size / 100;
    const look = o.look || [0, 0];
    const flap = o.flap == null ? 0.5 : o.flap;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(o.tilt || 0);
    ctx.scale(s, s);
    ctx.lineJoin = "round"; ctx.lineCap = "round";

    // wings (behind everything), flapping around the shoulder
    const ang = -0.3 + Math.sin(flap * Math.PI * 2) * 0.36;
    const sy = 0.88 + Math.cos(flap * Math.PI * 2) * 0.12;
    for (const side of [1, -1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.translate(13, 19); ctx.rotate(ang); ctx.scale(1, sy); ctx.translate(-13, -19);
      fillStroke(ctx, PIG.wing, WING, 3.6, s);
      lw(ctx, 2.6, s); ctx.strokeStyle = FEATHER; ctx.stroke(PIG.feathers);
      ctx.restore();
    }
    // corkscrew tail poking out on the right: a brown tube with a fur-coloured core
    lw(ctx, 8.4, s); ctx.strokeStyle = OUT; ctx.stroke(PIG.tail);
    ctx.lineWidth = 4.2; ctx.strokeStyle = c.fur; ctx.stroke(PIG.tail);
    const v4 = ART.pig === "v4";
    // legs (and in v3 little arms) grow out of the body edge (the body outline covers their roots)
    for (const side of [1, -1]) {
      ctx.save(); ctx.scale(side, 1);
      ctx.fillStyle = c.fur; ctx.fill(PIG.leg);
      ctx.fillStyle = c.hoof; ctx.fill(PIG.hoof);
      lw(ctx, 3.4, s); ctx.strokeStyle = OUT; ctx.stroke(PIG.leg);
      if (!v4) fillStroke(ctx, PIG.arm, c.fur, 3.4, s);
      ctx.restore();
    }
    // one silhouette for head + body (v4: the front trotters are part of it, with hoof tips)
    if (v4) {
      ctx.fillStyle = c.fur; ctx.fill(PIG.shape4);
      ctx.fillStyle = c.hoof;
      for (const side of [1, -1]) { ctx.save(); ctx.scale(side, 1); ctx.fill(PIG.armHoof); ctx.restore(); }
      lw(ctx, 4, s); ctx.strokeStyle = OUT; ctx.stroke(PIG.shape4);
    } else {
      fillStroke(ctx, PIG.shape, c.fur, 4, s);
    }
    // ears fold forward over the head
    for (const side of [1, -1]) {
      ctx.save(); ctx.scale(side, 1);
      if (v4) {
        fillStroke(ctx, PIG.earBack5, c.fur, 3.6, s);
        fillStroke(ctx, PIG.earFlap5, c.fur, 3.2, s);
      } else {
        fillStroke(ctx, PIG.earL, c.fur, 3.6, s);
        ctx.fillStyle = c.snout; ctx.fill(PIG.earInL);
      }
      ctx.restore();
    }
    if (o.bow) {
      fillStroke(ctx, PIG.bowL, "#ff7f9c", 3, s);
      fillStroke(ctx, PIG.bowR, "#ff7f9c", 3, s);
      fillStroke(ctx, PIG.knot, "#ff6a8c", 2.6, s);
    }
    if (o.bandage) {
      fillStroke(ctx, PIG.bandage, "#ffe6c2", 2.8, s);
      ctx.fillStyle = "#e9c79b";
      for (const [bx, by] of [[-2, -31.2], [2, -31.8], [0, -29.2]]) { ctx.beginPath(); ctx.ellipse(bx, by, 0.9, 0.9, 0, 0, 7); ctx.fill(); }
    }

    // face, nudged toward where the pig is looking
    ctx.save();
    ctx.translate(look[0] * 3.2, look[1] * 2.6);
    ctx.fillStyle = c.cheek;
    for (const side of [1, -1]) { ctx.beginPath(); ctx.ellipse(side * 23, -3.5, 5.6, 3.6, 0, 0, 7); ctx.fill(); }
    const face = o.face || "happy";
    ctx.strokeStyle = OUT; ctx.fillStyle = OUT;
    if (face === "joy") {
      lw(ctx, 3, s);
      for (const side of [1, -1]) { ctx.beginPath(); ctx.arc(side * 12, -14.5, 3.6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    } else if (face === "dizzy") {
      lw(ctx, 1.8, s);
      for (const side of [1, -1]) {
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 2.6; a += 0.2) {
          const r = 0.7 + a * 0.6;
          const px = side * 12 + Math.cos(a * side) * r, py = -16 + Math.sin(a * side) * r;
          a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    } else {
      // house eyes: tall ovals scaled from the old dot (ry 3.6, so k = 3.6 / 6.2), a touch higher;
      // nudged up and out one unit more so the taller eyes clear the snout
      const k = 3.6 / 6.2;
      for (const side of [1, -1]) { ctx.beginPath(); ctx.ellipse(side * 13, -17 - k, 5.33 * k, 10.4 * k, 0, 0, 7); ctx.fill(); }
      if (face === "pout") {
        lw(ctx, 2.4, s);
        if (ART.pig === "v4") {
          lw(ctx, 2, s);
          for (const side of [1, -1]) { ctx.beginPath(); ctx.moveTo(side * 17.8, -24.4); ctx.quadraticCurveTo(side * 15.6, -25.4, side * 13.6, -27.6); ctx.stroke(); }
        } else {
          for (const side of [1, -1]) { ctx.beginPath(); ctx.moveTo(side * 18.3, -23.9); ctx.lineTo(side * 13.3, -28); ctx.stroke(); }
        }
      }
    }
    fillStroke(ctx, PIG.snout, c.snout, 3, s);
    ctx.fillStyle = OUT;
    for (const side of [1, -1]) { ctx.beginPath(); ctx.ellipse(side * 3.8, -5.6, 1.6, 2.5, 0, 0, 7); ctx.fill(); }
    lw(ctx, 2.4, s); ctx.strokeStyle = OUT;
    if (face === "joy") {
      const m = P("M-5 4 Q0 4 5 4 Q4 9.5 0 9.5 Q-4 9.5 -5 4 Z");
      ctx.fillStyle = "#ff7f9c"; ctx.fill(m); ctx.stroke(m);
    } else if (face === "dizzy") {
      ctx.beginPath(); ctx.ellipse(0, 6, 2.6, 2.2, 0, 0, 7); ctx.stroke();
    } else if (face === "pout") {
      ctx.beginPath(); ctx.moveTo(-5, 7); ctx.quadraticCurveTo(-3.3, 4.6, -1.7, 6); ctx.quadraticCurveTo(0, 7.4, 1.7, 6); ctx.quadraticCurveTo(3.3, 4.6, 5, 7); ctx.stroke();
    } else {
      ctx.stroke(PIG.mouth);
    }
    ctx.restore();
    ctx.restore();
  }

  // little four-point twinkle star (one path)
  function star(ctx, x, y, r, fill) {
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
    ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r); ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
    ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r); ctx.closePath();
    ctx.fillStyle = fill || "#ffe07a"; ctx.fill();
    ctx.lineWidth = Math.max(1, r * 0.16); ctx.strokeStyle = OUT; ctx.lineJoin = "round"; ctx.stroke();
    ctx.restore();
  }
  function heart(ctx, x, y, r, fill) {
    ctx.save(); ctx.translate(x, y); ctx.scale(r / 10, r / 10);
    const h = P("M0 8 C-12 0 -11 -9 -5.5 -9 C-2.5 -9 -0.5 -7 0 -5 C0.5 -7 2.5 -9 5.5 -9 C11 -9 12 0 0 8 Z");
    ctx.fillStyle = fill || "#ff7f9c"; ctx.fill(h);
    ctx.lineWidth = 1.8; ctx.strokeStyle = OUT; ctx.lineJoin = "round"; ctx.stroke(h);
    ctx.restore();
  }

  // ---- obstacles, drawn in a 100-unit box over (x, y, w, h) pixels ----
  const OBS = {
    cloud: P("M15 64 C3 64 2 46 14 43 C11 29 29 20 40 28 C46 14 68 13 72 28 C86 23 97 36 90 48 C100 52 97 66 85 65 C70 67 30 67 15 64 Z"),
    bolt: P("M47 60 L40 78 L50 76 L44 94 L61 70 L51 72 L56 60 Z"),
    balloon: P("M50 6 C74 6 87 24 85 41 C83 55 66 64 59 71 L41 71 C34 64 17 55 15 41 C13 24 26 6 50 6 Z"),
    stripe: P("M50 6 C39 18 37 48 43 71 L57 71 C63 48 61 18 50 6 Z"),
    basket: P("M39 81 L61 81 L59 94 Q59 96 57 96 L43 96 Q41 96 41 94 Z"),
    ropes: P("M43 71 L41 81 M57 71 L59 81"),
    kite: P("M50 -4 L88 34 L50 76 L12 34 Z"),
    kiteBand: P("M50 -4 L88 34 L50 34 Z M50 34 L12 34 L50 76 Z"),
    kiteTail: P("M50 76 C38 86 66 94 54 108"),
    kiteBow: P("M0 0 L-8 -5 L-8 5 Z M0 0 L8 -5 L8 5 Z"),
  };
  function face(ctx, cx, cy, sp, mood) {
    ctx.fillStyle = OUT;
    // house eyes: tall ovals scaled from the old dot (ry 2.8, so k = 2.8 / 6.2), a touch higher
    const k = 2.8 / 6.2;
    for (const side of [1, -1]) { ctx.beginPath(); ctx.ellipse(cx + side * sp, cy - k, 5.33 * k, 10.4 * k, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#ffb0c0";
    for (const side of [1, -1]) { ctx.beginPath(); ctx.ellipse(cx + side * (sp + 5.5), cy + 4.5, 4, 2.6, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath();
    if (mood === "grump") {
      ctx.moveTo(cx - 3, cy + 7); ctx.quadraticCurveTo(cx, cy + 4.5, cx + 3, cy + 7);
      for (const side of [1, -1]) { ctx.moveTo(cx + side * (sp + 3), cy - 9.5); ctx.lineTo(cx + side * (sp - 2.5), cy - 7.5); }
    } else {
      ctx.moveTo(cx - 3, cy + 5); ctx.quadraticCurveTo(cx, cy + 8, cx + 3, cy + 5);
    }
    ctx.stroke();
  }
  function drawObstacle(ctx, type, x, y, w, h, t) {
    t = t || 0;
    const s = Math.min(w, h) / 100;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(s, s);
    ctx.translate(-50, -50);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const W = (u) => Math.max(u * s, 1.2) / s;
    if (type === "storm") {
      ctx.translate(0, Math.sin(t * 2) * 1.5);
      ctx.fillStyle = "#ffe07a"; ctx.fill(OBS.bolt); ctx.lineWidth = W(3); ctx.strokeStyle = OUT; ctx.stroke(OBS.bolt);
      ctx.fillStyle = "#c8c2dc"; ctx.fill(OBS.cloud); ctx.lineWidth = W(3.6); ctx.stroke(OBS.cloud);
      face(ctx, 50, 45, 10, "grump");
    } else if (type === "balloon") {
      ctx.translate(0, Math.sin(t * 1.6 + 1) * 2);
      ctx.lineWidth = W(2.4); ctx.strokeStyle = OUT; ctx.stroke(OBS.ropes);
      ctx.fillStyle = "#e7bb86"; ctx.fill(OBS.basket); ctx.lineWidth = W(3); ctx.stroke(OBS.basket);
      ctx.beginPath(); ctx.moveTo(40, 87); ctx.lineTo(60, 87); ctx.lineWidth = W(2); ctx.stroke();
      ctx.fillStyle = "#ffd59a"; ctx.fill(OBS.balloon);
      ctx.save(); ctx.clip(OBS.balloon); ctx.fillStyle = "#ffb3c6"; ctx.fill(OBS.stripe); ctx.restore();
      ctx.lineWidth = W(3.6); ctx.strokeStyle = OUT; ctx.stroke(OBS.balloon);
      face(ctx, 50, 40, 12, "happy");
    } else if (type === "kite") {
      ctx.rotate(Math.sin(t * 2.4) * 0.04);
      ctx.lineWidth = W(3); ctx.strokeStyle = OUT; ctx.stroke(OBS.kiteTail);
      ctx.fillStyle = "#b6d8ff"; ctx.fill(OBS.kite);
      ctx.fillStyle = "#8fc3f7"; ctx.fill(OBS.kiteBand);
      ctx.lineWidth = W(4); ctx.stroke(OBS.kite);
      for (const [bx, by, br] of [[45, 87, 0.3], [58, 100, -0.3]]) {
        ctx.save(); ctx.translate(bx, by); ctx.rotate(br);
        ctx.fillStyle = "#ffb3c6"; ctx.fill(OBS.kiteBow); ctx.lineWidth = W(2.6); ctx.stroke(OBS.kiteBow);
        ctx.restore();
      }
      face(ctx, 50, 34, 10, "happy");
    }
    ctx.restore();
  }

  // a racer's trail: a puffy outlined ribbon through cell centres
  // pts: [[x,y],...] in pixels; width in px; style: pig kind or "rainbow"; alpha 0..1
  // points every `gap` px along a polyline
  function along(pts, gap) {
    const out = [pts[0]];
    let carry = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const len = Math.hypot(x1 - x0, y1 - y0);
      let d = gap - carry;
      while (d <= len) { out.push([x0 + (x1 - x0) * d / len, y0 + (y1 - y0) * d / len]); d += gap; }
      carry = len - (d - gap);
    }
    const last = pts[pts.length - 1], tail = out[out.length - 1];
    if (Math.hypot(last[0] - tail[0], last[1] - tail[1]) > gap * 0.35) out.push(last);
    return out;
  }
  function trailColors(kind, i) {
    if (kind === "rainbow") return [RAINBOW[Math.floor(i / 2) % RAINBOW.length], "#fffdf8"];
    return [PIGS[kind].trail, PIGS[kind].trail2];
  }

  // a racer's trail through cell centres. pts: [[x,y],...] px; width px; kind: pig kind or "rainbow"
  function drawTrail(ctx, pts, width, kind, alpha, style) {
    if (!pts.length) return;
    style = style || ART.trail;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const ow = Math.max(1.6, width * 0.1);
    if (style === "puff" || style === "dots") {
      // puff: overlapping round puffs (outlines first, so the puffs join into one fluffy wall)
      // dots: a dotted cloud line, one round cloud dot per tile
      const gap = style === "puff" ? width * 0.55 : width / 0.62;
      const r = style === "puff" ? width * 0.58 : width * 0.56;
      const ps = along(pts, gap);
      ctx.fillStyle = OUT;
      for (const [x, y] of ps) { ctx.beginPath(); ctx.arc(x, y, r + ow, 0, 7); ctx.fill(); }
      ps.forEach(([x, y], i) => { ctx.fillStyle = trailColors(kind, i)[0]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
      ps.forEach(([x, y], i) => { ctx.fillStyle = trailColors(kind, i)[1]; ctx.beginPath(); ctx.ellipse(x - r * 0.28, y - r * 0.3, r * 0.34, r * 0.24, -0.5, 0, 7); ctx.fill(); });
      ctx.restore();
      return;
    }
    const path = new Path2D();
    path.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) path.lineTo(pts[i][0], pts[i][1]);
    if (pts.length === 1) path.lineTo(pts[0][0] + 0.01, pts[0][1]);
    ctx.strokeStyle = OUT; ctx.lineWidth = width + ow * 2; ctx.stroke(path);
    if (kind === "rainbow") {
      const n = RAINBOW.length;
      for (let i = 0; i < n; i++) { ctx.strokeStyle = RAINBOW[i]; ctx.lineWidth = width * (1 - i / n); ctx.stroke(path); }
    } else {
      const c = PIGS[kind];
      ctx.strokeStyle = c.trail; ctx.lineWidth = width; ctx.stroke(path);
      if (style === "ribbon") { ctx.strokeStyle = c.trail2; ctx.lineWidth = width * 0.38; ctx.stroke(path); }
    }
    if (style === "sparkle") {
      // a soft ribbon with little stars twinkling along it
      along(pts, width * 2.6).forEach(([x, y], i) => { if (i % 2 === 1) star(ctx, x, y, width * 0.36, i % 4 === 1 ? "#fffdf8" : "#ffe07a"); });
    }
    ctx.restore();
  }

  // ---- the sky behind the race ----
  function band(ctx, y, h, W, color, wave, amp, phase) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, y + h);
    for (let x = 0; x <= W; x += W / 24) ctx.lineTo(x, y + Math.sin(x / W * Math.PI * 2 * wave + phase) * amp);
    ctx.lineTo(W, y + h); ctx.closePath(); ctx.fill();
  }
  function drawSky(ctx, W, H, cell, style) {
    style = style || ART.sky;
    const M = Math.max(W, H);
    if (style === "flat") {
      ctx.fillStyle = "#cfe8fb"; ctx.fillRect(0, 0, W, H);
      for (const [x, y, w] of [[0.04, 0.08, 0.26], [0.6, 0.04, 0.22], [0.3, 0.42, 0.3], [0.72, 0.6, 0.28], [0.02, 0.74, 0.24], [0.45, 0.82, 0.2]])
        drawSkyCloud(ctx, x * W, y * H, w * M * 0.8, "rgba(255,255,255,0.5)");
    } else {
      // flat horizontal bands, lightest near the horizon (hard edges, no gradients)
      const sunset = style === "sunset";
      const bands = sunset
        ? ["#cfdffa", "#d9dcf7", "#e6d8f2", "#f3d9e8", "#fbdfdf", "#ffe7d8"]
        : ["#c4e2fa", "#cbe5fb", "#d2e9fb", "#d9ecfc", "#e0f0fd", "#e7f3fd"];
      bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, Math.round((H * i) / bands.length), W, Math.ceil(H / bands.length) + 1); });
      // far clouds: small, a shade lighter than the sky
      const far = sunset ? "#efe6f7" : "#e8f3fd";
      for (const [x, y, w] of [[0.06, 0.1, 0.12], [0.4, 0.05, 0.1], [0.8, 0.14, 0.11], [0.58, 0.3, 0.08], [0.18, 0.36, 0.09]])
        drawSkyCloud(ctx, x * W, y * H, w * M, far);
      // a distant rainbow: crisp, opaque pastel stripes, peeking low behind the near clouds
      const cx = W * 0.7, cy = H * 1.04, r0 = Math.min(W, H) * 0.46, sw = Math.max(3, M * 0.012);
      ["#ffc9d5", "#ffdcbc", "#fff0b0", "#cdeccf", "#c9e1fb", "#dacff5"].forEach((c, i) => {
        ctx.strokeStyle = c; ctx.lineWidth = sw + 0.6; ctx.lineCap = "butt";
        ctx.beginPath(); ctx.arc(cx, cy, r0 - i * sw, Math.PI, Math.PI * 2); ctx.stroke();
      });
      // near clouds: bigger and whiter, covering the rainbow's feet
      const near = sunset ? "#fff6f4" : "#f6fbff";
      for (const [x, y, w] of [[-0.05, 0.62, 0.27], [0.36, 0.7, 0.24], [0.72, 0.6, 0.24], [0.9, 0.7, 0.18]])
        drawSkyCloud(ctx, x * W, y * H, w * M, near);
      // a soft cloud bank along the bottom (two flat layers)
      band(ctx, H * 0.9, H * 0.1 + 2, W, sunset ? "#fff8f5" : "#f9fcff", 5, H * 0.018, 0.6);
      band(ctx, H * 0.95, H * 0.05 + 2, W, "#ffffff", 7, H * 0.012, 2.1);
    }
    // subtle grid dots so you can judge space
    ctx.fillStyle = style === "flat" ? "rgba(122,78,50,0.10)" : "rgba(122,78,50,0.13)";
    const r = Math.max(1, cell * 0.06);
    for (let x = cell / 2; x < W; x += cell) for (let y = cell / 2; y < H; y += cell) { ctx.beginPath(); ctx.ellipse(x, y, r, r, 0, 0, 7); ctx.fill(); }
  }

  // a fluffy background cloud (flat, no outline) for the sky
  const SKYCLOUD = P("M10 40 C0 40 0 26 12 25 C12 12 30 8 38 18 C44 4 66 4 70 18 C84 14 96 26 88 36 C96 40 92 48 84 48 L14 48 C8 48 6 42 10 40 Z");
  function drawSkyCloud(ctx, x, y, w, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(w / 100, w / 100);
    ctx.fillStyle = color || "rgba(255,255,255,0.55)"; ctx.fill(SKYCLOUD);
    ctx.restore();
  }
  // a puff for knock-outs and pops (one scalloped path)
  function drawPuff(ctx, x, y, r, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha;
    ctx.beginPath();
    const n = 8;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, a2 = ((i + 0.5) / n) * Math.PI * 2;
      const px = Math.cos(a) * r * 0.78, py = Math.sin(a) * r * 0.78;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.quadraticCurveTo(Math.cos(a2 - Math.PI / n) * r * 1.15, Math.sin(a2 - Math.PI / n) * r * 1.15, px, py);
    }
    ctx.closePath();
    ctx.fillStyle = "#fffdf8"; ctx.fill();
    ctx.lineWidth = Math.max(1.2, r * 0.09); ctx.strokeStyle = OUT; ctx.lineJoin = "round"; ctx.stroke();
    ctx.restore();
  }

  window.PigArt = { OUT, PIGS, RAINBOW, ART, drawPig, drawObstacle, drawTrail, drawSky, drawSkyCloud, drawPuff, star, heart };
})();
