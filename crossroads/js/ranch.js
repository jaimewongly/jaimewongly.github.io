// Stampede's ranch scenery (art round 2): tonal ground zones and little vignettes (a stable, a windmill, a campfire,
// a trough with a horseshoe sign, a cart wheel, cacti in bloom, rocks, desert marigolds...). Everything is flat fills
// with the house outline and is baked ONCE into the ground picture; nothing here runs per frame.
// Props are planned around every trail the layout will ever open, so nothing moves when a trail or lane opens.
window.RANCH = (H) => {
  "use strict";
  const { O, PAL, BAND, oval, dot, shape, rr, poly, box, line } = H;
  // Everything stands on its ground point (0, 0) and rises upwards, in front view. Three flat tones a piece
  // (light from the upper left), darker detail lines with no outline, no faces, nothing that could read as a horse.
  const WOOD = "#cc935a", WOOD_D = "#b37234", WOOD_L = "#e4af75", CREAM = "#fdf0d1", WARM = "#fbe9b3", TEAL = "#4cb4bb", TEAL_D = "#3a9fa8", RED = "#e14435";
  const CACTUS = "#62b070", CACTUS_D = "#47a45e", CACTUS_L = "#87d18e", STONE = "#d6ccb6", STONE_D = "#bdb096", WATER = "#5facc7";
  const ground = (ctx, w) => oval(ctx, 0, 0, w, w * 0.2, "rgba(90,70,40,.17)");
  function ovalLine(ctx, x, y, rx, ry, fill, lw = 2.2) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); shape(ctx, fill, lw); }
  function flower(ctx, x, y, col, r = 2.6) {
    for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2 - Math.PI / 2; dot(ctx, x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3, r, col); }
    dot(ctx, x, y, r * 0.85, PAL.flowerMid);
  }
  const planks = (ctx, x, y, w, h, col, step = 6) => {
    ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath();
    for (let k = y + step; k < y + h - 1; k += step) { ctx.moveTo(x + 1.5, k); ctx.lineTo(x + w - 1.5, k); }
    ctx.stroke();
  };
  const rib = (ctx, pts, col, lw = 1.2) => line(ctx, pts, col, lw);
  const TOWN_ART = {
    // a house: the saloon (teal, with a sign), an adobe, or a wooden bunkhouse with a porch: 56 wide, 52 tall
    cottage(ctx, r) {
      const q = Math.floor(r * 4) % 4, style = q === 0 ? "saloon" : q === 2 ? "bunk" : "adobe";
      ground(ctx, 29);
      if (style === "saloon") {
        box(ctx, -27, -30, 54, 30, 3, TEAL, 2.2);
        ctx.strokeStyle = TEAL_D; ctx.lineWidth = 1; ctx.beginPath(); for (let x = -19; x < 26; x += 8) { ctx.moveTo(x, -28); ctx.lineTo(x, -2); } ctx.stroke();
        box(ctx, -27, -46, 54, 18, 3, TEAL, 2.2);
        box(ctx, -30, -50, 60, 6, 2, WOOD, 2.2);
        poly(ctx, [[-13, -49], [-13, -55], [-7, -59], [7, -59], [13, -55], [13, -49]], 2); shape(ctx, WOOD, 2.2);
        box(ctx, -19, -45, 38, 13, 3, CREAM, 1.8);
        ctx.fillStyle = RED; ctx.font = "600 9.4px Fredoka, 'Trebuchet MS', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("SALOON", 0, -38.2);
        for (const x of [-23, 9]) { box(ctx, x, -24, 14, 14, 2, WARM, 1.8); rib(ctx, [[x + 7, -24], [x + 7, -10]], O, 1.1); rib(ctx, [[x, -17], [x + 14, -17]], O, 1.1); }
        box(ctx, -8, -26, 16, 26, 2, "#3a2a22", 2); box(ctx, -7, -20, 6.4, 14, 2, WOOD, 1.6); box(ctx, 0.6, -20, 6.4, 14, 2, WOOD, 1.6);
        rib(ctx, [[-5, -18], [-3.4, -8]], WOOD_D, 1); rib(ctx, [[3.6, -18], [2, -8]], WOOD_D, 1);
        box(ctx, -31, -31, 62, 4, 1.5, WOOD, 1.8);
        for (const sx of [-1, 1]) box(ctx, sx * 27 - 2, -27, 4, 27, 1, WOOD_D, 1.6);
        box(ctx, 19, -9, 9, 9, 2.5, WOOD, 1.6); rib(ctx, [[19.4, -6], [27.6, -6]], WOOD_D, 1); rib(ctx, [[19.4, -3], [27.6, -3]], WOOD_D, 1);
      } else if (style === "adobe") {
        box(ctx, -23, -30, 46, 30, 5, "#f9cc96", 2.2);
        ctx.fillStyle = "#e9b277"; rr(ctx, 12, -28, 9, 26, 3); ctx.fill();
        box(ctx, -12, -46, 24, 18, 4, "#f9cc96", 2.2);
        ctx.fillStyle = "#e9b277"; rr(ctx, 5, -44, 6, 14, 2); ctx.fill();
        box(ctx, -25, -33, 50, 5, 2.5, "#e9b277", 2); box(ctx, -14, -49, 28, 5, 2.5, "#e9b277", 2);
        for (const x of [-17, -8, 1, 10, 19]) { ctx.beginPath(); ctx.arc(x, -25.5, 1.9, 0, Math.PI * 2); shape(ctx, WOOD, 1.3); }
        poly(ctx, [[-5.5, 0], [-5.5, -14], [-2.8, -19], [2.8, -19], [5.5, -14], [5.5, 0]], 2.5); shape(ctx, TEAL, 2); dot(ctx, 2.6, -8, 1, O);
        box(ctx, 10, -19, 8, 8, 2, "#72533a", 1.8); box(ctx, 9, -20, 10, 2.4, 1, TEAL, 1.2);
        rib(ctx, [[-13, -28], [-13, -22]], O, 1.2); for (const [x, y] of [[-13, -20], [-13, -15.6], [-11.4, -18]]) { ctx.beginPath(); ctx.ellipse(x, y, 1.7, 2.4, 0, 0, Math.PI * 2); shape(ctx, RED, 1.1); }
        box(ctx, -21, -8, 7, 8, 2, "#de7c4c", 1.6); ctx.beginPath(); ctx.ellipse(-17.5, -11, 3.2, 3.6, 0, 0, Math.PI * 2); shape(ctx, CACTUS, 1.5);
      } else {
        box(ctx, -23, -24, 46, 24, 3, "#cc935a", 2.2);
        planks(ctx, -23, -24, 46, 24, WOOD_D, 6);
        poly(ctx, [[-30, -22], [0, -46], [30, -22]], 3); shape(ctx, "#a67154", 2.2);
        ctx.strokeStyle = "#8d5c45"; ctx.lineWidth = 1.2; ctx.beginPath(); for (const [k, w] of [[-29, 15], [-33, 22], [-37, 28]]) { ctx.moveTo(-w + 2, k + 12); ctx.lineTo(w - 2, k + 12); } ctx.stroke();
        box(ctx, 12, -47, 9, 16, 1.5, STONE, 2); rib(ctx, [[12, -41], [21, -41]], STONE_D, 1.2); rib(ctx, [[16, -47], [16, -41]], STONE_D, 1.2);
        box(ctx, -5, -16, 10, 16, 2, WOOD_D, 2); dot(ctx, 2.4, -8, 1, "#fceece");
        box(ctx, -19, -18, 9, 9, 1.5, WARM, 1.8); box(ctx, 10, -18, 9, 9, 1.5, WARM, 1.8);
        for (const x of [-19, 10]) { rib(ctx, [[x + 4.5, -18], [x + 4.5, -9]], O, 1); box(ctx, x - 3.6, -18, 3, 9, 1, TEAL, 1.3); box(ctx, x + 9.6, -18, 3, 9, 1, TEAL, 1.3); }
        box(ctx, -26, -3, 52, 3.4, 1, WOOD, 1.6);
      }
    },
    // the general store with a scalloped awning and crates: 60 wide, 46 tall
    shop(ctx, r = 0) {
      const v = Math.floor(r * 3) % 3;
      if (v === 1) return TOWN_ART.feedStore(ctx);
      if (v === 2) return TOWN_ART.marketStall(ctx);
      ground(ctx, 30);
      box(ctx, -26, -30, 52, 30, 3, "#f4c78b", 2.2); planks(ctx, -26, -30, 52, 30, "#e2b072", 6);
      box(ctx, -29, -43, 58, 13, 3, "#926346", 2.2);
      ctx.fillStyle = "#fdf0d1"; ctx.font = "600 9.4px Fredoka, 'Trebuchet MS', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("STORE", 0, -36.4);
      ctx.beginPath(); ctx.moveTo(-29, -30); ctx.lineTo(29, -30); ctx.lineTo(29, -24);
      for (let k = 0; k < 4; k++) ctx.arc(21.75 - k * 14.5, -24, 7.25, 0, Math.PI, false);
      ctx.closePath(); shape(ctx, RED, 2.2);
      box(ctx, -21, -20, 22, 12, 2, WARM, 1.8); rib(ctx, [[-10, -20], [-10, -8]], O, 1); box(ctx, 7, -21, 12, 21, 3, WOOD_D, 2);
      box(ctx, -25, -9, 10, 9, 1.5, WOOD, 1.8); rib(ctx, [[-25, -4.5], [-15, -4.5]], WOOD_D, 1);
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(-13, -9, -8, -10); ctx.quadraticCurveTo(-3, -9, -4, 0); ctx.closePath(); shape(ctx, "#f3dcae", 1.6);
    },
    // art round 4: a sage-green feed store with a teal awning and sacks (60 wide)
    feedStore(ctx) {
      ground(ctx, 30);
      box(ctx, -26, -30, 52, 30, 3, "#dfe3b4", 2.2); planks(ctx, -26, -30, 52, 30, "#c9cf98", 6);
      box(ctx, -29, -43, 58, 13, 3, "#7a5a44", 2.2);
      ctx.fillStyle = "#fdf0d1"; ctx.font = "600 9.4px Fredoka, 'Trebuchet MS', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("FEED", 0, -36.4);
      ctx.beginPath(); ctx.moveTo(-29, -30); ctx.lineTo(29, -30); ctx.lineTo(29, -24);
      for (let k = 0; k < 4; k++) ctx.arc(21.75 - k * 14.5, -24, 7.25, 0, Math.PI, false);
      ctx.closePath(); shape(ctx, TEAL, 2.2);
      box(ctx, 9, -21, 12, 21, 3, WOOD_D, 2); box(ctx, -23, -20, 16, 12, 2, WARM, 1.8); rib(ctx, [[-15, -20], [-15, -8]], O, 1);
      for (const [x, h] of [[-24, 11], [-14, 9]]) { poly(ctx, [[x, 0], [x + 1, -h], [x + 8, -h], [x + 9, 0]], 3); shape(ctx, "#f6e4b8", 1.8); rib(ctx, [[x + 1.6, -h + 3], [x + 7.4, -h + 3]], O, 1); }
      box(ctx, 22, -9, 9, 9, 2, WOOD, 1.6); for (const dx of [-2, 0, 2]) rib(ctx, [[26.5 + dx * 0.5, -9], [26.5 + dx, -15]], "#f6ce58", 1.5);
    },
    // an open market stall: two posts, a scalloped cream-and-coral canopy, a counter of melons, peppers and a basket (56 wide)
    marketStall(ctx) {
      ground(ctx, 28);
      for (const sx of [-1, 1]) box(ctx, sx * 22 - 2, -32, 4, 32, 1, WOOD_D, 1.8);
      box(ctx, -25, -15, 50, 15, 3, WOOD, 2.2); planks(ctx, -25, -15, 50, 15, WOOD_D, 5);
      box(ctx, -27, -18, 54, 5, 2, WOOD_L, 1.8);
      for (const [x, col] of [[-17, "#74b85c"], [-6, "#f08a3c"], [5, "#e14435"]]) { ctx.beginPath(); ctx.ellipse(x, -22, 5.6, 5, 0, 0, TAU); shape(ctx, col, 1.8); rib(ctx, [[x - 2, -25], [x - 1, -19]], "rgba(255,255,255,.5)", 1.1); }
      ctx.beginPath(); ctx.ellipse(16.5, -21, 5.6, 4.2, 0, 0, TAU); shape(ctx, WOOD, 1.8); for (const dx of [-2.6, 0, 2.6]) dot(ctx, 16.5 + dx, -24, 2, "#e8a63a");
      ctx.beginPath(); ctx.moveTo(-31, -32); ctx.lineTo(31, -32); ctx.lineTo(27, -46); ctx.lineTo(-27, -46); ctx.closePath(); shape(ctx, "#ef7f68", 2.2);
      ctx.beginPath(); ctx.moveTo(-31, -32); ctx.lineTo(31, -32); ctx.lineTo(31, -28);
      for (let k = 0; k < 5; k++) ctx.arc(26.4 - k * 11.6, -28, 5.8, 0, Math.PI, false);
      ctx.closePath(); shape(ctx, CREAM, 2.2);
    },
    // a well (three looks, picked by v): a red gabled roof, a teal-roofed stone well, or an open wooden frame with a crank: 64 wide, 58 tall
    well(ctx, v = 0) {
      if (v === 0) return TOWN_ART.pond(ctx, 0.9);
      ground(ctx, 19);
      ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(-14, -2); ctx.quadraticCurveTo(0, 6, 14, -2); ctx.lineTo(14, -16); ctx.closePath(); shape(ctx, v === 1 ? "#e8dcc2" : STONE, 2.2);
      ctx.fillStyle = STONE_D; ctx.beginPath(); ctx.moveTo(6, -15); ctx.lineTo(14, -16); ctx.lineTo(14, -2); ctx.quadraticCurveTo(10, 0, 6, 0.6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = STONE_D; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-14, -9); ctx.quadraticCurveTo(0, -4, 14, -9); ctx.moveTo(-8, -16); ctx.lineTo(-8, -6); ctx.moveTo(1, -16); ctx.lineTo(1, -6); ctx.stroke();
      ovalLine(ctx, 0, -16, 14, 5, STONE, 2.2); ovalLine(ctx, 0, -16, 10.4, 3.4, WATER, 1.4);
      if (v === 1) {
        for (const sx of [-1, 1]) box(ctx, sx * 12 - 1.8, -42, 3.6, 28, 1, WOOD, 1.8);
        box(ctx, -17, -46, 34, 6, 2, WOOD, 2);
        poly(ctx, [[-20, -45], [0, -58], [20, -45]], 2); shape(ctx, TEAL, 2.2);
        ctx.fillStyle = TEAL_D; ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(20, -45); ctx.lineTo(9, -45); ctx.closePath(); ctx.fill();
        line(ctx, [[0, -41], [0, -24]], "#8c4e21", 1.4); box(ctx, -3.4, -26, 6.8, 6, 1.6, WOOD, 1.4);
      } else {
        for (const sx of [-1, 1]) box(ctx, sx * 13 - 2, -38, 4, 24, 1, WOOD, 1.8);
        box(ctx, -17, -42, 34, 5, 2, WOOD_L, 2);
        line(ctx, [[-13, -36], [-13, -32]], O, 1.4); ctx.beginPath(); ctx.arc(-16.5, -39.5, 3, 0, TAU); shape(ctx, WOOD, 1.5); line(ctx, [[-16.5, -39.5], [-21, -37]], O, 1.6);
        line(ctx, [[0, -37], [0, -24]], "#8c4e21", 1.4); box(ctx, -3.4, -26, 6.8, 6, 1.6, WOOD, 1.4);
      }
    },
    // art round 4: a little pueblo hut: a stepped flat roof, a ladder, a red door with a string of chilies (52 wide, 48 tall)
    pueblo(ctx) {
      ground(ctx, 27);
      box(ctx, -24, -26, 48, 26, 4, "#f2b98a", 2.2);
      ctx.fillStyle = "#e09f6e"; rr(ctx, 13, -24, 9, 22, 3); ctx.fill();
      box(ctx, -14, -42, 28, 17, 4, "#f2b98a", 2.2); ctx.fillStyle = "#e09f6e"; rr(ctx, 6, -40, 6, 13, 2); ctx.fill();
      box(ctx, -27, -29, 54, 5, 2.5, "#e09f6e", 2);
      for (const x of [-19, -10, -1, 8, 17]) { ctx.beginPath(); ctx.arc(x, -26.5, 1.9, 0, TAU); shape(ctx, WOOD, 1.3); }
      box(ctx, -20, -18, 11, 11, 2.5, WARM, 1.8); rib(ctx, [[-14.5, -18], [-14.5, -7]], O, 1); box(ctx, -21.5, -19.4, 14, 2.4, 1, TEAL, 1.2);
      box(ctx, -5, -20, 10, 20, 3, "#cf4a36", 2);
      for (const [x, y] of [[-3, -16], [-3, -12], [-3, -8]]) { ctx.beginPath(); ctx.ellipse(x - 5.6, y, 1.5, 2.8, 0.15, 0, TAU); shape(ctx, RED, 1.1); }
      rib(ctx, [[-8.6, -20], [-8.6, -7]], O, 1);
      for (const x of [22, 28]) rib(ctx, [[x, -30], [x - 3.4, 0]], WOOD_D, 1.8);
      for (let k = 0; k < 4; k++) rib(ctx, [[23.6 - k * 0.3, -6 - k * 7], [26.4 - k * 0.3 + 0.4, -6 - k * 7]], WOOD_D, 1.8);
      box(ctx, 27, -6, 7, 6, 2, "#de7c4c", 1.4);
    },
    // a well with a red roof (or a water trough with a hay tuft): 64 wide, 58 tall
    pond(ctx, r) {
      if (r > 0.5) {
        ground(ctx, 19);
        for (const sx of [-1, 1]) box(ctx, sx * 13 - 2, -46, 4, 32, 1, WOOD, 1.8);
        ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(-14, -2); ctx.quadraticCurveTo(0, 6, 14, -2); ctx.lineTo(14, -16); ctx.closePath(); shape(ctx, STONE, 2.2);
        ctx.fillStyle = STONE_D; ctx.beginPath(); ctx.moveTo(6, -15); ctx.lineTo(14, -16); ctx.lineTo(14, -2); ctx.quadraticCurveTo(10, 0, 6, 0.6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = STONE_D; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-14, -9); ctx.quadraticCurveTo(0, -4, 14, -9); ctx.moveTo(-4, -16); ctx.lineTo(-4, -6); ctx.moveTo(-9, -9); ctx.lineTo(-9, -3); ctx.moveTo(3, -9); ctx.lineTo(3, -3); ctx.stroke();
        ovalLine(ctx, 0, -16, 14, 5, STONE, 2.2); ovalLine(ctx, 0, -16, 10.4, 3.4, WATER, 1.4);
        line(ctx, [[0, -46], [0, -24]], "#8c4e21", 1.4); box(ctx, -3.4, -26, 6.8, 6, 1.6, WOOD, 1.4);
        poly(ctx, [[-19, -43], [0, -57], [19, -43]], 2); shape(ctx, RED, 2.2);
        ctx.fillStyle = "#cd3021"; ctx.beginPath(); ctx.moveTo(0, -57); ctx.lineTo(19, -43); ctx.lineTo(8, -43); ctx.closePath(); ctx.fill();
      } else {
        ground(ctx, 25);
        for (const sx of [-1, 1]) box(ctx, sx * 15 - 2.4, -9, 4.8, 9, 1, WOOD_D, 1.6);
        box(ctx, -22, -24, 44, 15, 5, WOOD, 2.2); box(ctx, -19, -22, 38, 8, 3.5, WATER, 1.6);
        rib(ctx, [[-12, -18], [-7, -19.4], [-2, -18]], "#fefaf4", 1.3); rib(ctx, [[5, -17], [9, -18], [13, -17]], "#fefaf4", 1.3);
        box(ctx, -22, -15, 44, 8, 3, WOOD, 2.2); planks(ctx, -22, -15, 44, 8, WOOD_D, 3);
        for (const [dx, h] of [[-3, 9], [0, 12], [3, 8], [6, 10]]) rib(ctx, [[25 + dx * 0.4, -0.5], [27 + dx, -h]], "#f6ce58", 1.6);
      }
    },
  };
  // ---------- new pieces (art round 2): stable, windmill, campfire, trough sign, cart wheel, rocks, flowers and more ----------
  const TAU = Math.PI * 2;
  const SHADOWC = "rgba(90,70,40,.17)";
  const ROCK = "#d8c6a7", ROCK_D = "#b5a384", ROCK_L = "#f0e3ca", IRON = "#95a0ad", IRON_L = "#c7ced7", STRAW = "#f7cf66", STRAW_D = "#f0b63f";
  const MARI = "#f6c954", MARI_D = "#f49337", SAGE = "#8eb98e", SAGE_D = "#759f76", ROOF = "#a37156", ROOF_D = "#875841", ROOF_L = "#b3876c", PLANK = "#e2a55f", PLANK_D = "#c5873e";
  const shd = (c, rx, y = 0, ry = rx * 0.2) => oval(c, 0, y, rx, ry, SHADOWC);
  const tri = (c, pts, fill, lw = 2) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.closePath(); shape(c, fill, lw); };
  const daisy = (c, x, y, r, petal = MARI, mid = MARI_D, n = 6) => { for (let p = 0; p < n; p++) { const a = p / n * TAU; ellipseAt(c, x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, r * 0.62, r * 0.42, a, petal); } dot(c, x, y, r * 0.55, mid); };
  function ellipseAt(c, x, y, rx, ry, rot, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill(); }
  // art round 4: drawn meadow detail (leaf-shaped blades with a faint house-brown edge, clover with a little bloom), not texture
  const FAINT = "rgba(122,78,50,.36)";
  function tuft(c, x, y, s = 1, dk = "#6fa94f", lt = "#9fd072", n = 5) {
    c.save(); c.translate(x, y); c.scale(s * 0.86, s * 0.86); c.lineJoin = "round";
    oval(c, 0.5, 0.6, 8.5, 2.2, "rgba(60,90,40,.22)");
    for (let i = 0; i < n; i++) {
      const f = n > 1 ? i / (n - 1) - 0.5 : 0, bx = f * 7, tx = f * 17 + (i % 2 ? 1.2 : -0.8), ty = -(11 + (1 - Math.abs(f) * 1.6) * 7 - (i % 2) * 2);
      c.beginPath(); c.moveTo(bx - 2.3, 0); c.quadraticCurveTo(bx - 1.6 + f * 2, ty * 0.55, tx, ty); c.quadraticCurveTo(bx + 1.8 + f * 2, ty * 0.5, bx + 2.3, 0); c.closePath();
      c.fillStyle = i % 2 ? dk : lt; c.fill(); c.lineWidth = 0.9; c.strokeStyle = FAINT; c.stroke();
      c.beginPath(); c.moveTo(bx, -1); c.quadraticCurveTo(bx + f * 2, ty * 0.5, tx * 0.92, ty * 0.86); c.lineWidth = 0.8; c.strokeStyle = i % 2 ? lt : dk; c.stroke();
    }
    c.restore();
  }
  function clover(c, x, y, s = 1) {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (const [dx, dy, k] of [[-5, 0, 0.9], [4.5, 1, 1], [-0.5, -3.6, 0.85]]) {
      for (let p = 0; p < 3; p++) { const a = -Math.PI / 2 + p * TAU / 3; oval(c, dx + Math.cos(a) * 2.1 * k, dy + Math.sin(a) * 2.1 * k, 2.2 * k, 1.8 * k, p ? "#79b457" : "#8cc565"); }
      dot(c, dx, dy, 0.8, "#5e9a47");
    }
    c.restore();
  }
  // a little flowering patch: clover leaves, three stemmed blooms, a tuft behind
  function bloomPatch(c, x, y, r, rnd) {
    tuft(c, x + 7, y - 1, 0.8, "#6fa94f", "#9fd072", 4);
    clover(c, x, y, 1);
    const cols = [["#fdf5e1", "#f6c954"], ["#fbabc0", "#fdf5e1"], ["#cca6fa", "#fdf5e1"], ["#f6c954", "#f49337"]], pick = cols[Math.floor(r * 4) % 4];
    for (let i = 0; i < 3; i++) {
      const fx = x - 6 + i * 6 + (rnd() - 0.5) * 3, fy = y - 8 - rnd() * 5;
      line(c, [[fx, fy + 6], [fx + 0.4, y + 1]], "#5e9a47", 1.1);
      daisy(c, fx, fy, 2.1, i === 1 ? cols[(Math.floor(r * 4) + 1) % 4][0] : pick[0], pick[1], 5);
    }
  }
  // a boulder with a light top-left facet and a dark underside
  function boulder(c, x, y, w, h, col = ROCK, dk = ROCK_D, lt = ROCK_L) {
    const p = () => { c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 1.05, y - h * 0.8, x - w * 0.45, y - h * 1.02, x + w * 0.05, y - h); c.bezierCurveTo(x + w * 0.7, y - h * 0.98, x + w * 1.05, y - h * 0.55, x + w, y); c.closePath(); };
    p(); c.fillStyle = col; c.fill();
    c.save(); p(); c.clip(); c.fillStyle = dk; c.fillRect(x - w * 1.1, y - h * 0.3, w * 2.2, h); c.fillStyle = lt; c.beginPath(); c.ellipse(x - w * 0.35, y - h * 0.72, w * 0.42, h * 0.2, -0.4, 0, TAU); c.fill(); c.restore();
    p(); c.lineWidth = 2; c.strokeStyle = O; c.stroke();
    line(c, [[x + w * 0.1, y - h * 0.55], [x + w * 0.02, y - h * 0.3], [x + w * 0.2, y - h * 0.12]], ROCK_D, 1.1);
  }
  const A2 = {
    rocks(c, r) { shd(c, 22); boulder(c, -8, 0, 13, 13 + r * 3); boulder(c, 10, 1, 8, 8); boulder(c, 18, 0, 5, 5, ROCK, ROCK_D, ROCK_L); },
    // desert marigold: grey-green foliage with bright yellow daisies
    marigold(c, r) {
      const tuft = (x, s) => { c.save(); c.translate(x, 0); c.scale(s, s);
        for (const [tx, ty] of [[-6, -9], [-2, -12], [3, -11], [7, -8]]) { c.beginPath(); c.moveTo(-2, 0); c.quadraticCurveTo(tx * 0.8, ty * 0.5, tx, ty); c.quadraticCurveTo(tx * 0.8 + 2, ty * 0.5, 2, 0); c.closePath(); shape(c, SAGE, 1.2); }
        for (const [fx, fy] of [[-5, -14], [2, -17], [8, -12]]) { line(c, [[fx * 0.6, -8], [fx, fy + 2]], SAGE_D, 1.1); daisy(c, fx, fy, 3.1); }
        c.restore(); };
      shd(c, 15, 0, 3); tuft(-7, 1); tuft(8, 0.82); if (r > 0.5) tuft(0, 0.6);
    },
    saguaro(c, r) {
      const big = r > 0.4, H = big ? 46 : 32; shd(c, 13);
      const arm = (sx, y0, yh, w) => { const pts = [[sx * 4, y0], [sx * w, y0], [sx * w, yh]]; line(c, pts, O, 9.6); line(c, pts, CACTUS, 6.2); line(c, [[sx * w + sx * 1.2, y0 - 1], [sx * w + sx * 1.2, yh + 2]], CACTUS_D, 1.4); line(c, [[sx * w - sx * 1.2, y0 - 1], [sx * w - sx * 1.2, yh + 2]], CACTUS_L, 1.2); };
      if (big) { arm(-1, -17, -32, 12); arm(1, -25, -38, 12); } else arm(1, -15, -24, 11);
      box(c, -5.6, -H, 11.2, H, 5.6, CACTUS, 2.2);
      c.fillStyle = CACTUS_D; rr(c, 1.6, -H + 2, 3.2, H - 4, 1.6); c.fill();
      c.fillStyle = CACTUS_L; rr(c, -4.4, -H + 4, 2.2, H - 9, 1.1); c.fill();
      rib(c, [[-0.6, -H + 3], [-0.6, -3]], CACTUS_D, 1);
      for (let y = -H + 8; y < -4; y += 7) { dot(c, -2.2, y, 0.7, "#fdf0d1"); dot(c, 3, y + 3, 0.7, "#fdf0d1"); }
      daisy(c, 0, -H - 2, 2.4, "#fbbac7", "#fae098", 5); if (big) { daisy(c, -12, -33, 2, "#fbbac7", "#fae098", 5); daisy(c, 12, -39, 2, "#fdf5e1", "#fae098", 5); }
    },
    barrelCactus(c, r) {
      shd(c, 16);
      for (const [x, s, fc] of [[-6, 1, "#f8d472"], [9, 0.68, "#fbabc0"]]) {
        c.save(); c.translate(x, 0); c.scale(s, s);
        c.beginPath(); c.ellipse(0, -10, 10.5, 10.5, 0, 0, TAU); shape(c, CACTUS, 2.2);
        c.strokeStyle = CACTUS_D; c.lineWidth = 1.3;
        for (const dx of [-6, -2.2, 2.2, 6]) { c.beginPath(); c.moveTo(dx * 0.6, -19.4); c.quadraticCurveTo(dx * 1.6, -10, dx * 0.6, -0.8); c.stroke(); }
        c.fillStyle = CACTUS_L; c.beginPath(); c.ellipse(-4.6, -13, 1.6, 4.4, 0.2, 0, TAU); c.fill();
        for (const [px, py] of [[-5, -6], [4, -12], [-1, -15], [6, -5]]) dot(c, px, py, 0.7, "#fdf0d1");
        daisy(c, 0, -21.4, 2.6, fc, "#fae098", 6);
        c.restore();
      }
    },
    // prickly pear in bloom: flat pads with yellow and red flowers and ripe red fruit
    pear(c, r) {
      shd(c, 17);
      const pad = (x, y, rx, ry, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); shape(c, CACTUS, 2);
        c.fillStyle = CACTUS_L; c.beginPath(); c.ellipse(-rx * 0.35, -ry * 0.3, rx * 0.35, ry * 0.3, 0, 0, TAU); c.fill();
        c.fillStyle = "#fdf0d1"; for (const [dx, dy] of [[-2, 1], [2.4, -2.4], [3.4, 2.4], [-4, -3]]) c.fillRect(dx * rx / 6, dy * ry / 6, 1.2, 1.2); c.restore(); };
      pad(0, -6.5, 9.4, 6.4, 0); pad(-8, -16, 6.2, 8.4, -0.5); pad(8, -18, 6.2, 8.4, 0.45); pad(1, -27, 5.2, 7.2, 0.1);
      daisy(c, -9, -24, 3, "#f8d472", "#f49337", 6); daisy(c, 9, -26, 3, "#f89b7d", "#f8d472", 6); daisy(c, 1, -35, 2.8, "#f8d472", "#f49337", 6);
      for (const [x, y] of [[-12, -10], [13, -11]]) { c.beginPath(); c.ellipse(x, y, 2.4, 3.2, 0, 0, TAU); shape(c, "#f55471", 1.2); }
    },
    sage(c, r) { shd(c, 14, 0, 3); const blades = [[-9, -9], [-5, -13], [-1, -15], [4, -13], [8, -10], [-7, -6], [6, -6]];
      for (const [tx, ty] of blades) { c.beginPath(); c.moveTo(-2.6 + tx * 0.18, 0); c.quadraticCurveTo(tx * 0.9 - 2.4, ty * 0.5, tx, ty); c.quadraticCurveTo(tx * 0.9 + 3, ty * 0.5, 2.6 + tx * 0.18, 0); c.closePath(); shape(c, (tx + ty) % 2 ? "#8eb98e" : "#81a880", 1.4); }
      if (r > 0.3) for (const [x, y] of [[-5, -13.5], [4, -13], [0.4, -16.4]]) dot(c, x, y, 1.5, "#f8d472"); },
    barrel(c) { shd(c, 12, 0, 2.6);
      c.beginPath(); c.moveTo(-8, -26); c.quadraticCurveTo(-12, -13, -8, 0); c.lineTo(8, 0); c.quadraticCurveTo(12, -13, 8, -26); c.closePath(); shape(c, WOOD, 2);
      c.fillStyle = WOOD_D; c.beginPath(); c.moveTo(3, -26); c.quadraticCurveTo(6, -13, 3, 0); c.lineTo(8, 0); c.quadraticCurveTo(12, -13, 8, -26); c.fill();
      for (const y of [-20, -6]) line(c, [[-10, y], [10, y]], IRON, 2.6);
      rib(c, [[-3, -25], [-4, -1]], WOOD_D, 1); ovalLine(c, 0, -26, 8, 2.6, WATER, 1.8); },
    crate(c, r) { shd(c, 12, 0, 2.6); box(c, -10, -18, 20, 18, 1.5, PLANK, 2); rib(c, [[-9, -16], [9, -2]], PLANK_D, 1.3); rib(c, [[-9, -9], [9, -9]], PLANK_D, 1.1); box(c, -10, -18, 20, 3, 1, WOOD_L, 1.2); },
    wheel(c) { shd(c, 15, 0, 2.6); const cy = -15;
      c.beginPath(); c.arc(0, cy, 14.5, 0, TAU); c.lineWidth = 6.6; c.strokeStyle = O; c.stroke(); c.lineWidth = 4.2; c.strokeStyle = WOOD; c.stroke();
      c.beginPath(); c.arc(0, cy, 14.5, 0, TAU); c.lineWidth = 1.3; c.strokeStyle = IRON; c.stroke();
      c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI; c.moveTo(Math.cos(a) * 12.4, cy + Math.sin(a) * 12.4); c.lineTo(-Math.cos(a) * 12.4, cy - Math.sin(a) * 12.4); } c.lineWidth = 4; c.strokeStyle = O; c.stroke(); c.lineWidth = 2; c.strokeStyle = WOOD_L; c.stroke();
      dot(c, 0, cy, 3.8, WOOD_D); c.beginPath(); c.arc(0, cy, 3.8, 0, TAU); c.lineWidth = 1.6; c.strokeStyle = O; c.stroke(); dot(c, 0, cy, 1.2, IRON_L); },
    hitch(c) { shd(c, 17, 0, 2.6);
      for (const x of [-12, 12]) { box(c, x - 2.6, -22, 5.2, 22, 1.4, WOOD, 1.8); c.fillStyle = WOOD_D; c.fillRect(x + 0.4, -20, 2, 20); }
      box(c, -16, -18, 32, 4.4, 2, WOOD_L, 1.8); c.beginPath(); c.arc(0, -13, 2.4, 0, TAU); c.lineWidth = 1.8; c.strokeStyle = IRON; c.stroke(); c.beginPath(); c.arc(0, -13, 2.4, 0, TAU); c.lineWidth = 0.6; c.strokeStyle = O; c.stroke(); },
    bench(c) { shd(c, 20, 0, 3);
      for (const x of [-15, 15]) { box(c, x - 2.2, -15, 4.4, 15, 1.2, WOOD_D, 1.8); }
      box(c, -20, -20, 40, 4.6, 2, WOOD_L, 1.8); box(c, -21, -13, 42, 5, 2, WOOD, 1.8); rib(c, [[-14, -11], [14, -11]], WOOD_D, 1); },
    horseshoe(c, s = 1) { c.save(); c.scale(s, s); c.beginPath(); c.arc(0, 0, 6, Math.PI * 0.8, Math.PI * 2.2); c.lineWidth = 5.4; c.strokeStyle = O; c.stroke(); c.lineWidth = 3.2; c.strokeStyle = IRON_L; c.stroke();
      for (const a of [1.0, 1.5, 2.0]) dot(c, Math.cos(Math.PI * a + Math.PI * 0.05) * 6, Math.sin(Math.PI * a + Math.PI * 0.05) * 6 - 0.0, 0.5, O); c.restore(); },
    // a brown plank stable (not a barn): tan boards, a dark slate-brown gable roof, three stalls with half doors, a loft door
    stable(c) { shd(c, 40, 0, 6);
      box(c, -32, -28, 64, 28, 2, PLANK, 2.2);
      c.fillStyle = PLANK_D; c.fillRect(-32 + 1, -5, 62, 4);
      for (let x = -24; x < 30; x += 8) rib(c, [[x, -26], [x, -2]], PLANK_D, 0.9);
      tri(c, [[-38, -26], [0, -52], [38, -26]], ROOF, 2.4);
      c.fillStyle = ROOF_L; c.beginPath(); c.moveTo(-36, -27); c.lineTo(0, -51); c.lineTo(0, -27); c.closePath(); c.globalAlpha = .5; c.fill(); c.globalAlpha = 1;
      c.save(); c.beginPath(); c.moveTo(-36, -27); c.lineTo(0, -51); c.lineTo(36, -27); c.closePath(); c.clip();
      c.strokeStyle = ROOF_D; c.lineWidth = 1.1; for (let y = -47; y < -28; y += 5) { c.beginPath(); c.moveTo(-40, y); c.lineTo(40, y); c.stroke(); }
      c.beginPath(); for (let y = -47, k = 0; y < -28; y += 5, k++) for (let x = -34 + (k % 2) * 4; x < 36; x += 8) { c.moveTo(x, y); c.lineTo(x, y + 5); } c.stroke(); c.restore();
      tri(c, [[-38, -26], [0, -52], [38, -26]], "none", 2.4);
      box(c, -40, -29, 80, 5, 1.6, WOOD_D, 2);
      box(c, -7, -45, 14, 11, 1.5, "#4a342a", 1.8); line(c, [[-4, -34], [-3, -38], [-1, -35], [1, -39], [3, -35], [5, -37]], STRAW, 2.2);   // the loft door, straw poking out
      line(c, [[0, -52], [0, -56]], O, 2); dot(c, 0, -57, 2, IRON_L);
      for (const x of [-22, 0, 22]) {
        box(c, x - 8, -24, 16, 24, 1.5, "#4a342a", 1.8);
        box(c, x - 8, -12, 16, 12, 1, PLANK, 1.8); rib(c, [[x - 7, -11], [x + 7, -1]], PLANK_D, 1.3); rib(c, [[x - 7, -1], [x + 7, -11]], PLANK_D, 1.3);
        dot(c, x + 5, -15, 1, IRON);
      }
      c.save(); c.translate(0, -29.5); A2.horseshoe(c, 0.78); c.restore();
      for (const sx of [-1, 1]) box(c, sx * 31 - 2.4, -28, 4.8, 28, 1, WOOD_D, 1.8);
      // a lantern on the right post
      line(c, [[34, -21], [38, -21]], O, 1.6); box(c, 36, -20, 5, 7, 1.6, "#fae1a6", 1.4);
    },
    // a windmill: a braced timber tower, a wheel of cream and teal blades, a tail vane and a round water tank at its foot
    windmill(c, r) { shd(c, 22, 0, 4);
      const top = -62;
      tri(c, [[-14, 0], [-4.6, top], [4.6, top], [14, 0]], WOOD, 2.2);
      c.fillStyle = WOOD_D; c.beginPath(); c.moveTo(2, top); c.lineTo(4.6, top); c.lineTo(14, 0); c.lineTo(8, 0); c.closePath(); c.fill();
      for (const [y, hw] of [[-16, 11.3], [-32, 8.7], [-47, 6.5]]) { line(c, [[-hw, y], [hw, y]], O, 3.4); line(c, [[-hw, y], [hw, y]], WOOD_L, 1.6); }
      rib(c, [[-12, -2], [8.6, -17]], WOOD_D, 1.4); rib(c, [[12, -2], [-8.6, -17]], WOOD_D, 1.4); rib(c, [[-9.6, -17], [6.5, -32]], WOOD_D, 1.3); rib(c, [[9.6, -17], [-6.5, -32]], WOOD_D, 1.3);
      box(c, -6.4, top - 4, 12.8, 6, 1.5, WOOD_D, 1.8);
      const hy = top - 8;
      line(c, [[0, hy], [31, hy]], O, 4.4); line(c, [[0, hy], [31, hy]], WOOD_L, 2);
      tri(c, [[27, hy - 5], [41, hy - 8], [41, hy + 7], [27, hy + 4]], TEAL, 1.8); rib(c, [[31, hy - 4], [31, hy + 3]], TEAL_D, 1);
      for (let k = 0; k < 12; k++) { c.save(); c.translate(0, hy); c.rotate(k / 12 * TAU + 0.2); tri(c, [[5, -1.9], [20, -3.6], [20, 3.6], [5, 1.9]], k % 2 ? CREAM : TEAL, 1.5); c.restore(); }
      c.beginPath(); c.arc(0, hy, 20.6, 0, TAU); c.lineWidth = 1.2; c.strokeStyle = O; c.stroke();
      dot(c, 0, hy, 4, IRON_L); c.beginPath(); c.arc(0, hy, 4, 0, TAU); c.lineWidth = 1.6; c.strokeStyle = O; c.stroke();
      // the tank
      box(c, -30, -16, 18, 16, 3, WOOD, 2); for (const y of [-11, -5]) line(c, [[-30, y], [-12, y]], IRON, 1.8); rib(c, [[-24, -15], [-24, -1]], WOOD_D, 1);
      ovalLine(c, -21, -16, 9, 2.8, WATER, 1.6); line(c, [[-12, -9], [-2, -7]], IRON, 2);
    },
    campfire(c, r) { shd(c, 30, 0, 5);
      oval(c, 0, -2, 27, 8.5, "rgba(255,214,120,.42)");
      // a ring of stones
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + 0.3; boulder(c, Math.cos(a) * 16, Math.sin(a) * 5.6 - 1 + 3, 4.8, 4.6, k % 2 ? ROCK : "#cab694"); }
      // two crossed logs
      for (const [rot, x] of [[-0.35, -2], [0.38, 2]]) { c.save(); c.translate(x, -4); c.rotate(rot); box(c, -13, -3.4, 26, 6.8, 3.2, "#b9743b", 1.8); rib(c, [[-10, -1], [9, -1]], "#9a5c2e", 1); ovalLine(c, 13, 0, 2, 3.4, "#e4a163", 1.2); c.restore(); }
      // flames
      const fl = (s, col, lw) => { c.save(); c.translate(0, -5); c.scale(s, s); c.beginPath(); c.moveTo(-9, 0); c.bezierCurveTo(-13, -8, -6, -13, -6, -20); c.bezierCurveTo(-2, -16, -1, -12, 0, -9); c.bezierCurveTo(1, -16, 5, -20, 4, -28); c.bezierCurveTo(11, -20, 13, -10, 9, 0); c.closePath(); shape(c, col, lw); c.restore(); };
      fl(1, "#f6724e", 2); fl(0.68, "#f6aa57", 0); fl(0.38, "#f9e18a", 0);
      for (const [x, y] of [[-9, -26], [10, -30], [3, -38]]) dot(c, x, y, 1, "#f8d472");
      // log seats
      for (const [x, y, s] of [[-34, 5, 1], [34, 7, 0.92]]) { c.save(); c.translate(x, y); c.scale(s, s); shd(c, 11, 0, 2.4);
        box(c, -8, -10, 16, 10, 3, "#c87b37", 1.8); rib(c, [[-3, -8], [-3, -1]], "#9a5c2e", 1); ovalLine(c, 0, -10, 8, 3, "#efbe81", 1.8); c.beginPath(); c.ellipse(0, -10, 4.6, 1.6, 0, 0, TAU); c.lineWidth = 0.9; c.strokeStyle = "#c87b37"; c.stroke(); c.restore(); }
      // a blue enamel coffee pot on a stone
      c.save(); c.translate(24, -1); boulder(c, 0, 1, 7, 4.6); box(c, -4.6, -12, 9.2, 9, 2.4, "#5ca8e3", 1.6); line(c, [[-4.2, -12], [4.2, -12]], "#fdf0d1", 1.3); line(c, [[4.6, -10], [8, -8], [4.8, -5]], O, 1.6); box(c, -3, -14.4, 6, 2.6, 1.2, IRON_L, 1.3); c.restore();
    },
    // a water trough in front of a horseshoe sign on two posts
    troughSign(c) { shd(c, 30, 0, 5);
      for (const x of [-20, 20]) { box(c, x - 2.6, -42, 5.2, 42, 1.4, WOOD, 1.8); c.fillStyle = WOOD_D; c.fillRect(x + 0.4, -40, 2.2, 40); }
      box(c, -27, -47, 54, 20, 4, CREAM, 2); box(c, -27, -47, 54, 5, 3, WOOD_L, 1.4); rib(c, [[-23, -35], [-12, -35]], "#e2b072", 1.2); rib(c, [[12, -35], [23, -35]], "#e2b072", 1.2);
      c.save(); c.translate(0, -36); A2.horseshoe(c, 1.25); c.restore();
      for (const x of [-22, 22]) { dot(c, x, -44, 1, IRON); dot(c, x, -30, 1, IRON); }
      for (const sx of [-1, 1]) box(c, sx * 15 - 2.4, -8, 4.8, 8, 1, WOOD_D, 1.6);
      box(c, -22, -20, 44, 14, 5, WOOD, 2.2); box(c, -19, -18.6, 38, 7, 3.5, WATER, 1.6);
      rib(c, [[-12, -15], [-7, -16.4], [-2, -15]], "#fefaf4", 1.3); rib(c, [[5, -14], [9, -15], [13, -14]], "#fefaf4", 1.3);
      box(c, -22, -12, 44, 7, 3, WOOD, 2.2); planks(c, -22, -12, 44, 7, WOOD_D, 3); },
    sign(c) { shd(c, 10, 0, 2); box(c, -2.4, -28, 4.8, 28, 1.4, WOOD, 1.8); box(c, -14, -38, 28, 14, 3, CREAM, 2); rib(c, [[-10, -34], [10, -34]], "#e2b072", 1.1); rib(c, [[-10, -29], [6, -29]], "#e2b072", 1.1); },
    // art round 3: small pieces that give the narrow blocks of the Busy ranch some life
    // a low round shrub (bushy, no trunk) with a few buds
    scrub(c, r) { shd(c, 15, 0, 3);
      for (const [x, y, rx, ry, col] of [[-7, -5, 8, 6.4, SAGE], [7, -5.4, 8.4, 6.6, SAGE], [0, -10, 9, 7.4, "#79cc7c"]]) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); shape(c, col, 2); }
      c.fillStyle = "#9fe6a0"; c.beginPath(); c.ellipse(-2.6, -13, 3.6, 2, -0.3, 0, TAU); c.fill();
      for (const [x, y] of [[-8, -6], [4, -8], [9, -4], [-1, -13]]) dot(c, x, y, r > 0.5 ? 1.7 : 1.2, r > 0.5 ? "#fbabc0" : "#f9e18a"); },
    // wildflowers: thin stems with little pink, lilac, white and yellow blooms, nothing outlined
    wild(c, r) { shd(c, 13, 0, 2.6);
      const cols = ["#fbabc0", "#cca6fa", "#fdf5e1", "#f8d472", "#fbabc0", "#cca6fa"];
      [[-9, 12], [-4, 16], [1, 13], [6, 17], [10, 11], [-1, 9]].forEach(([x, h], i) => { line(c, [[x * 0.7, 0], [x, -h]], "#6caa66", 1.3); daisy(c, x, -h, 2.5, cols[i], i % 2 ? "#f9e18a" : "#f49337", 5); });
      for (const x of [-7, 3, 8]) { c.beginPath(); c.moveTo(x - 2, 0); c.quadraticCurveTo(x - 3, -5, x - 5, -8); c.quadraticCurveTo(x, -4, x + 2, 0); c.closePath(); shape(c, "#79cc7c", 1.1); } },
    // a low grassy mound with a lighter top and a darker side, a few tufts on it
    mound(c, r) { shd(c, 22, 0, 3.6);
      c.beginPath(); c.moveTo(-21, 0); c.bezierCurveTo(-20, -12, -9, -17, 2, -17); c.bezierCurveTo(14, -17, 21, -9, 22, 0); c.closePath(); shape(c, "#a1de7d", 2);
      c.fillStyle = "#80c567"; c.beginPath(); c.moveTo(6, -16.6); c.bezierCurveTo(16, -15, 21, -8, 22, 0); c.lineTo(9, 0); c.bezierCurveTo(11, -6, 10, -12, 6, -16.6); c.closePath(); c.fill();
      c.fillStyle = "#c0ef98"; c.beginPath(); c.ellipse(-8, -12, 6, 2.6, -0.35, 0, TAU); c.fill();
      for (const [x, y] of [[-12, -4], [-3, -8], [-6, -3]]) { line(c, [[x - 1.6, y], [x - 2.4, y - 5]], "#53b153", 1.4); line(c, [[x + 1, y], [x + 1.6, y - 6]], "#53b153", 1.4); }
      if (r > 0.4) for (const [x, y, col] of [[-1, -5, "#fbabc0"], [3, -9, "#fdf5e1"], [-14, -7, "#f8d472"]]) daisy(c, x, y, 2, col, "#f49337", 5); },
    // a few rails of fence, three posts
    fence(c) { shd(c, 20, 0, 2.6);
      box(c, -19, -15, 38, 3.4, 1.4, WOOD_L, 1.6); box(c, -19, -9, 38, 3.4, 1.4, WOOD_L, 1.6);
      for (const x of [-17, 0, 17]) { box(c, x - 2.3, -19, 4.6, 19, 1.2, WOOD, 1.8); c.fillStyle = WOOD_D; c.fillRect(x + 0.2, -17, 1.8, 17); } },
    // a cut stump with rings
    stump(c) { shd(c, 11, 0, 2.4);
      c.beginPath(); c.moveTo(-8, -13); c.quadraticCurveTo(-10, -4, -11, 0); c.lineTo(11, 0); c.quadraticCurveTo(10, -4, 8, -13); c.closePath(); shape(c, WOOD, 2);
      c.fillStyle = WOOD_D; c.beginPath(); c.moveTo(3, -13); c.quadraticCurveTo(5, -5, 6, 0); c.lineTo(11, 0); c.quadraticCurveTo(10, -4, 8, -13); c.fill();
      ovalLine(c, 0, -13, 8, 3, "#f6cb8a", 1.8); c.beginPath(); c.ellipse(0, -13, 4.6, 1.6, 0, 0, TAU); c.lineWidth = 0.9; c.strokeStyle = WOOD; c.stroke(); dot(c, 0, -13, 0.8, WOOD); },
    chili(c) { line(c, [[0, 0], [0, 10]], O, 1.2); for (const [x, y] of [[0, 2], [-1.6, 6], [1.6, 9]]) { c.beginPath(); c.ellipse(x, y, 1.9, 3.2, 0, 0, TAU); shape(c, RED, 1.1); } },
    pot(c, col = "#de7c4c") { shd(c, 9, 0, 2); c.beginPath(); c.moveTo(-6, -11); c.lineTo(6, -11); c.lineTo(4.6, 0); c.lineTo(-4.6, 0); c.closePath(); shape(c, col, 1.6); box(c, -7, -14, 14, 4, 1.6, col, 1.6); rib(c, [[-5, -8], [5, -8]], "#ca5f2e", 1); },
  };
  // the groups: each is a little vignette standing on its ground point. hw = half width, h = height (for the fit test)
  const put = (c, f, x, y, r, s = 1) => { c.save(); c.translate(x, y); if (s !== 1) c.scale(s, s); f(c, r); c.restore(); };
  const B = TOWN_ART;
  const GROUPS = {
    stable: { big: { hw: 72, h: 58, draw(c, r) { put(c, A2.hitch, -58, 7, r); put(c, A2.stable, 0, 0, r); put(c, A2.troughSmall || A2.barrel, 52, 5, r); put(c, A2.marigold, 64, 2, r) } }, small: { hw: 40, h: 58, draw(c, r) { put(c, A2.stable, 0, 0, r); } } },
    windmill: { big: { hw: 44, h: 92, draw(c, r) { put(c, A2.windmill, 0, 0, r); put(c, A2.marigold, 30, 4, r); put(c, A2.rocks, 26, 6, r, 0.5); } }, small: { hw: 40, h: 92, draw(c, r) { put(c, A2.windmill, 0, 0, r); } } },
    campfire: { big: { hw: 50, h: 40, draw(c, r) { put(c, A2.campfire, 0, 0, r); put(c, A2.marigold, -46, 8, r, 0.8); } }, small: { hw: 30, h: 40, draw(c, r) { put(c, A2.campfire, 0, 0, r, 0.72); } } },
    saloon: { big: { hw: 60, h: 62, draw(c, r) { put(c, B.cottage, 0, 0, 0.01); put(c, A2.hitch, -50, 8, r, 0.9); put(c, A2.barrel, 40, 5, r); put(c, A2.barrel, 50, 7, r, 0.85); put(c, A2.bench, -32, 10, r, 0.7); } }, small: { hw: 32, h: 60, draw(c, r) { put(c, B.cottage, 0, 0, 0.01); } } },
    store: { big: { hw: 56, h: 48, draw(c, r) { put(c, B.shop, 0, 0, r); put(c, A2.wheel, -44, 7, r); put(c, A2.crate, 40, 6, r); put(c, A2.crate, 52, 7, r, 0.8); put(c, A2.sage, -54, 9, r, 0.8); } }, small: { hw: 32, h: 48, draw(c, r) { put(c, B.shop, 0, 0, r); } } },
    adobe: { big: { hw: 50, h: 52, draw(c, r) { const v = Math.floor(r * 3) % 3; put(c, v === 2 ? B.pueblo : B.cottage, 0, 0, v === 1 ? 0.6 : 0.26); put(c, A2.pot, -34, 9, r); put(c, A2.pear, 40, 9, r, 0.7); } }, small: { hw: 26, h: 52, draw(c, r) { const v = Math.floor(r * 3) % 3; put(c, v === 2 ? B.pueblo : B.cottage, 0, 0, v === 1 ? 0.6 : 0.26); } } },
    well: { big: { hw: 40, h: 58, draw(c, r) { put(c, B.well, 0, 0, Math.floor(r * 3) % 3); put(c, A2.marigold, 28, 6, r, 0.9); put(c, A2.rocks, -28, 7, r, 0.55); } }, small: { hw: 22, h: 58, draw(c, r) { put(c, B.well, 0, 0, Math.floor(r * 3) % 3); } } },
    troughSign: { big: { hw: 34, h: 48, draw(c, r) { put(c, A2.troughSign, 0, 0, r); put(c, A2.marigold, 30, 6, r, 0.7); } }, small: { hw: 28, h: 48, draw(c, r) { put(c, A2.troughSign, 0, 0, r, 0.9); } } },
    cactus: { big: { hw: 50, h: 48, draw(c, r) { put(c, A2.saguaro, -14, 0, 0.9); put(c, A2.saguaro, 8, 6, 0.1, 0.9); put(c, A2.barrelCactus, 30, 9, r, 0.9); put(c, A2.rocks, -38, 8, r, 0.6); put(c, A2.marigold, 44, 10, r, 0.7); } }, small: { hw: 16, h: 48, draw(c, r) { put(c, A2.saguaro, 0, 0, r); } } },
    pear: { big: { hw: 40, h: 40, draw(c, r) { put(c, A2.pear, -8, 0, r); put(c, A2.rocks, 22, 6, r, 0.7); put(c, A2.marigold, 30, 7, r, 0.7); } }, small: { hw: 16, h: 40, draw(c, r) { put(c, A2.pear, 0, 0, r); } } },
    barrelC: { big: { hw: 34, h: 24, draw(c, r) { put(c, A2.barrelCactus, 0, 0, r); put(c, A2.marigold, 24, 4, r, 0.8); put(c, A2.sage, -26, 4, r, 0.8); } }, small: { hw: 18, h: 24, draw(c, r) { put(c, A2.barrelCactus, 0, 0, r, 0.9); } } },
    rocks: { big: { hw: 34, h: 26, draw(c, r) { put(c, A2.rocks, 0, 0, r, 1.2); put(c, A2.marigold, 22, 5, r, 0.8); put(c, A2.sage, -26, 3, r, 0.8); } }, small: { hw: 22, h: 20, draw(c, r) { put(c, A2.rocks, 0, 0, r); } } },
    marigolds: { big: { hw: 24, h: 22, draw(c, r) { put(c, A2.marigold, -12, 0, r); put(c, A2.marigold, 10, 4, r, 1.1); } }, small: { hw: 12, h: 20, draw(c, r) { put(c, A2.marigold, 0, 0, r); } } },
    sage: { big: { hw: 18, h: 18, draw(c, r) { put(c, A2.sage, -8, 0, r); put(c, A2.sage, 8, 3, r, 0.8); } }, small: { hw: 12, h: 18, draw(c, r) { put(c, A2.sage, 0, 0, r); } } },
    mound: { big: { hw: 26, h: 20, draw(c, r) { put(c, A2.mound, -6, 0, r); put(c, A2.wild, 22, 5, r, 0.7); } }, small: { hw: 24, h: 19, draw(c, r) { put(c, A2.mound, 0, 0, r); } } },
    scrub: { big: { hw: 22, h: 20, draw(c, r) { put(c, A2.scrub, -8, 0, r); put(c, A2.wild, 14, 5, r, 0.8); } }, small: { hw: 15, h: 18, draw(c, r) { put(c, A2.scrub, 0, 0, r); } } },
    wild: { big: { hw: 24, h: 20, draw(c, r) { put(c, A2.wild, -9, 0, r); put(c, A2.wild, 10, 3, r, 0.85); put(c, A2.rocks, 22, 5, r, 0.35); } }, small: { hw: 14, h: 18, draw(c, r) { put(c, A2.wild, 0, 0, r); } } },
    fence: { big: { hw: 34, h: 22, draw(c, r) { put(c, A2.fence, -18, 0, r); put(c, A2.fence, 18, 3, r); put(c, A2.wild, 40, 6, r, 0.7); } }, small: { hw: 22, h: 20, draw(c, r) { put(c, A2.fence, 0, 0, r); } } },
    stump: { big: { hw: 24, h: 18, draw(c, r) { put(c, A2.stump, -8, 0, r); put(c, A2.sage, 12, 4, r, 0.8); } }, small: { hw: 12, h: 16, draw(c, r) { put(c, A2.stump, 0, 0, r); } } },
    bench: { big: { hw: 32, h: 28, draw(c, r) { put(c, A2.bench, 0, 0, r); put(c, A2.pot, -26, 4, r, 0.8); put(c, A2.barrel, 28, 3, r, 0.8); } }, small: { hw: 22, h: 22, draw(c, r) { put(c, A2.bench, 0, 0, r); } } },
  };
  // a "mini" of every group (60%), for the narrow blocks of the Busy ranch layout
  for (const k of Object.keys(GROUPS)) { const g = GROUPS[k].small, m = 0.6; GROUPS[k].mini = { hw: g.hw * m, h: g.h * m, draw(c, r) { c.scale(m, m); g.draw(c, r); } }; }

  // ---------- the ground: tonal zones, then the vignettes ----------
  const K = 1.12;   // everything stands a little larger than drawn, so it reads on a phone
  const ZONES = [
    { kind: "prairie", col: "#dada8e" }, { kind: "sand", col: "#f1cc8c" }, { kind: "sage", col: "#addb98" }, { kind: "lush", col: "#bbe28e" }, { kind: "prairie", col: "#e0d389" }, { kind: "sand", col: "#eec082" },
  ];
  function blob(ctx, cx, cy, rx, ry, rnd, col, edge) {
    const n = 9, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 0.8 + rnd() * 0.36; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!i) ctx.moveTo((pts[n - 1][0] + p[0]) / 2, (pts[n - 1][1] + p[1]) / 2); ctx.quadraticCurveTo(p[0], p[1], mx, my); }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.6; ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(122,78,50," + (edge || 0.2) + ")"; ctx.stroke();
  }
  let lastLots = [];
  function scenery(ctx, W, H, isAnyRoad, skyBand) {
    const top = BAND + 4;
    ctx.fillStyle = PAL.grass; ctx.fillRect(0, 0, W, H);
    let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    // zones of different ground: dry prairie, dusty sand, sage, lush meadow: soft flat patches that sit under everything
    const zones = [];
    for (let i = 0; i < Math.ceil((W * H) / 19000); i++) {
      const z = ZONES[Math.floor(rnd() * ZONES.length)], cx = rnd() * W, cy = BAND + rnd() * (H - BAND), rx = 46 + rnd() * 50, ry = 34 + rnd() * 40;
      zones.push([z, cx, cy, rx, ry]); blob(ctx, cx, cy, rx, ry, rnd, z.col, z.kind === "sand" ? 0.34 : 0.22);
    }
    for (const [z, cx, cy, rx, ry] of zones) {
      const n = Math.round(rx * ry / 300);
      for (let i = 0; i < n; i++) {
        const a = rnd() * TAU, d = Math.sqrt(rnd()) * 0.78, x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
        if (y < BAND + 8 || isAnyRoad(x, y, 2)) continue;
        if (z.kind !== "sand" && rnd() < 0.32) continue;   // art round 4: fewer, so the tufts read as drawn, not speckle
        if (z.kind === "sand") { if (rnd() < 0.5) oval(ctx, x, y, 2.2 + rnd() * 1.6, 1.3, ROCK_D); else line(ctx, [[x - 6, y], [x - 2, y - 2.4], [x + 2, y], [x + 6, y - 2.4]], "#fadca3", 1.4); }
        else if (z.kind === "prairie") { if (rnd() < 0.3) bloomPatch(ctx, x, y, rnd(), rnd); else tuft(ctx, x, y, 0.9 + rnd() * 0.4, "#c4b25a", "#e2d582", 5); }
        else if (z.kind === "sage") { if (rnd() < 0.4) tuft(ctx, x, y, 0.9 + rnd() * 0.3, "#6fa17a", "#9cc9a1", 4); else { oval(ctx, x, y, 5, 2.8, "#8eb98e"); oval(ctx, x - 1.2, y - 1.4, 2.8, 1.4, "#a6cfa4"); } }
        else if (rnd() < 0.42) bloomPatch(ctx, x, y, rnd(), rnd); else tuft(ctx, x, y, 0.95 + rnd() * 0.45, "#6fa94f", "#9fd072", 5);
      }
    }
    for (let i = 0; i < (W * H) / 3600; i++) {
      const x = rnd() * W, y = rnd() * H, f = rnd();
      if (y < BAND + 6) continue;
      if (f < 0.1) flower(ctx, x, y, PAL.flower);
      else if (f < 0.2) clover(ctx, x, y, 0.9);
      else tuft(ctx, x, y, 0.8 + rnd() * 0.3, "#72ab52", "#a3d476", 4);
    }
    skyBand(ctx, W);
    s = 23;
    const LAND = ["stable", "windmill", "campfire", "saloon", "store", "well", "troughSign", "adobe", "stable", "campfire", "store", "windmill", "well", "troughSign", "saloon", "adobe"];
    const FILL = ["cactus", "rocks", "marigolds", "bench", "cactus", "barrelC", "sage", "cactus", "marigolds", "pear"];
    const CAP = { pear: 3, bench: 3, cactus: 6 };
    const lots = [], counts = {};
    const box4 = (g, x, y) => [x - g.hw * K, y - g.h * K * 0.9, x + g.hw * K, y];
    const fitsAt = (g, x, y) => {
      const [x0, y0, x1, y1] = box4(g, x, y);
      if (x0 < 3 || x1 > W - 3 || y0 < top || y1 > H - 3) return false;
      for (let px = x0; px <= x1 + 1; px += Math.max(8, (x1 - x0) / 6)) for (let py = y0; py <= y1 + 1; py += Math.max(8, (y1 - y0) / 3)) if (isAnyRoad(px, py + 2, 4)) return false;
      return !lots.some((l) => x0 < l.b[2] + 3 && l.b[0] < x1 + 3 && y0 < l.b[3] + 1 && l.b[1] < y1 + 1);
    };
    const near = (kind, x, y, d) => lots.some((l) => l.kind === kind && Math.hypot(x - l.x, y - l.y) < d);
    const place = (kind, x, y, r, sz) => { const g = GROUPS[kind][sz]; lots.push({ kind, x, y, r, g, b: box4(g, x, y) }); counts[kind] = (counts[kind] || 0) + 1; };
    // every place the ranch could put something: a jittered grid, shuffled
    const anchors = [];
    for (let y = top + 40; y < H; y += 34) for (let x = 40; x < W; x += 36) anchors.push([x + (rnd() - 0.5) * 20, y + (rnd() - 0.5) * 16, rnd()]);
    for (let i = anchors.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [anchors[i], anchors[j]] = [anchors[j], anchors[i]]; }
    const wanted = Math.min(LAND.length, Math.ceil((W * H) / 26000));
    for (let i = 0; i < wanted; i++) {
      const kind = LAND[i]; let done = false;
      for (const sz of ["big", "small", "mini"]) { for (const [x, y, r] of anchors) { if (near(kind, x, y, 150) || !fitsAt(GROUPS[kind][sz], x, y)) continue; place(kind, x, y, r, sz); done = true; break; } if (done) break; }
    }
    // the little things fill the gaps between them
    for (let pass = 0; pass < 2; pass++) for (const [x, y, r] of anchors) {
      for (let t = 0; t < 4; t++) {
        const kind = FILL[(Math.floor(r * 997) + t * 3) % FILL.length];
        if ((CAP[kind] || 99) <= (counts[kind] || 0) || near(kind, x, y, pass ? 50 : 90)) continue;
        const sz = pass ? (t % 2 ? "mini" : "small") : "big", g = GROUPS[kind][sz]; if (fitsAt(g, x, y)) { place(kind, x, y, r, sz); break; }
      }
    }
    // art round 3 (Busy ranch): a third, finer pass of little things in every gap the first two left (the narrow blocks), each
    // kept clear of the roads and of what is already there. It uses its own dice, so the ranch above does not move.
    {
      let s3 = 91; const r3 = () => { s3 = (s3 * 16807) % 2147483647; return s3 / 2147483647; };
      const TINY = ["mound", "wild", "scrub", "mound", "sage", "marigolds", "stump", "rocks", "fence", "barrelC", "wild", "scrub"];
      const A3 = [];
      for (let y = top + 22; y < H; y += 22) for (let x = 18; x < W; x += 24) A3.push([x + (r3() - 0.5) * 14, y + (r3() - 0.5) * 12, r3()]);
      for (let i = A3.length - 1; i > 0; i--) { const j = Math.floor(r3() * (i + 1)); [A3[i], A3[j]] = [A3[j], A3[i]]; }
      const tinyCap = { stump: 4, fence: 5, barrelC: 4 };
      for (const [x, y, r] of A3) {
        for (let t = 0; t < 3; t++) {
          const kind = TINY[(Math.floor(r * 997) + t * 3) % TINY.length];
          if ((tinyCap[kind] || 99) <= (counts[kind] || 0) || near(kind, x, y, 46)) continue;
          const g = GROUPS[kind][t % 2 ? "mini" : "small"]; if (fitsAt(g, x, y)) { place(kind, x, y, r, t % 2 ? "mini" : "small"); break; }
        }
      }
    }
    lastLots = lots;
    lots.sort((p, q) => p.y - q.y);
    for (const l of lots) { ctx.save(); ctx.translate(Math.round(l.x), Math.round(l.y)); ctx.scale(K, K); ctx.lineJoin = "round"; ctx.lineCap = "round"; l.g.draw(ctx, l.r); ctx.restore(); }
    // art round 3: the trails that are not open yet are still meadow, so they get low ground detail of their own (tufts, little
    // flowers, pebbles). The trail is drawn in over it (roads and footpaths are painted on top) when the lane opens; the detail
    // stays a few pixels inside the future trail so nothing is left sticking out beside it.
    {
      let s4 = 417; const r4 = () => { s4 = (s4 * 16807) % 2147483647; return s4 / 2147483647; };
      const n = Math.round(W * H / 520);
      for (let i = 0; i < n; i++) {
        const x = 6 + r4() * (W - 12), y = top + 6 + r4() * (H - top - 12), f = r4();
        if (!isAnyRoad(x, y, -9)) continue;
        if (f < 0.42) tuft(ctx, x, y, 0.85 + r4() * 0.3, "#6fa94f", "#9fd072", 4);
        else if (f < 0.66) bloomPatch(ctx, x, y, r4(), r4);
        else if (f < 0.82) { oval(ctx, x, y, 3.4 + r4() * 2, 2, ROCK_D); oval(ctx, x - 0.8, y - 0.9, 1.8, 0.9, ROCK_L); }
        else { oval(ctx, x, y, 5, 2.6, SAGE); oval(ctx, x - 1.2, y - 1.3, 2.6, 1.3, "#a6cfa4"); }
      }
    }
  }
  return { scenery, lots: () => lastLots.map((l) => [l.kind, Math.round(l.x), Math.round(l.y)]) };
};
