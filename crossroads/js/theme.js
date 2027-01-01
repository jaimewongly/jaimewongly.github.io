// Stampede (folder and id "crossroads", formerly Beep Beep Crossing): the name and all the art live here.
// A Western ranch crossing: galloping horses come down the dirt trails from every side and Jaime's swipes
// and taps decide who crosses. The rules are unchanged from the traffic version; only the look changed.
// House rules: flat fills, the warm-brown outline #7a4e32, round joins, dot eyes, no gradients, gloss or blur.
// Everything is drawn on the canvas in world units. Horses are seen from above (head to the right, tail to the
// left) and are baked ONCE per coat into small sprite canvases; a frame only stamps them, turned to face the
// way they run, so there is no per-frame path work for the bodies.
window.THEME = (() => {
  "use strict";
  const NAME = "Stampede";
  const TAGLINE = "a busy-trail ranch crossing";

  const O = "#7a4e32";
  const PAL = {
    // dry-grass ranch ground, a lighter, cooler packed-dirt trail (so golden and white coats stand out), a pale boardwalk edge
    grass: "#b9c888", grassDot: "#a4b574", flower: "#f0a05e", flowerMid: "#ffe08a", walk: "#efdcae", centre: "#fff0c4",
    road: "#ddd0b8", roadEdge: "#c9bb9f", dash: "#fff8e6", zebra: "#fff6df",
    cheek: "#ffb0c0", bubble: "#fffaf3", stop: "#ff8f8f", wait: "#ffd45e", star: "#ffd45e",
    cars: ["bay", "palomino", "appy", "paint"], bus: "bay",
    cone: "#e6c25a", coneBand: "#b8902f", newLane: "#ffe27a", roadDust: "#fff4da",
  };
  const BAND = 64;   // the strip of sky and mesas along the top of the board; the trails begin under the ranch gate

  // horse kinds keep their old internal keys (same game logic): car = pony, taxi = quick palomino, van = stocky draft
  // horse, bus = big slow Clydesdale, monster = the bucking bronco (big, slow, heavy to stop, and it hops)
  const KINDS = {
    car: { L: 68, W: 28, speed: 1, weight: 53, scale: 0.73 },
    taxi: { L: 68, W: 28, speed: 1.06, weight: 9, scale: 0.73 },
    van: { L: 76, W: 30, speed: 0.92, weight: 18, scale: 0.81 },
    bus: { L: 88, W: 32, speed: 0.82, weight: 12, scale: 0.94 },
    monster: { L: 76, W: 34, speed: 0.72, weight: 8, heavy: true, scale: 0.81 },
  };
  const pickFrom = (list, r) => list[Math.floor(r * list.length) % list.length];
  const COAT_LISTS = { car: ["bay", "palomino", "appy", "paint"], taxi: ["palomino", "bay", "paint", "appy"], van: ["bay", "appy", "paint"],
    bus: ["bay", "palomino", "appy"], monster: ["paint", "appy", "bay"] };
  const colourFor = (kind, r) => pickFrom(COAT_LISTS[kind] || COAT_LISTS.car, r);
  const dress = (kind, rnd = Math.random) => ({ colour: colourFor(kind, rnd()), trim: "", style: "" });
  const lengthOn = (kind) => KINDS[kind].L;
  function topOf(v) { return v.axis === "h" ? v.y - KINDS[v.kind].W / 2 - 5 : v.y - (v.L || KINDS[v.kind].L) / 2; }

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function shape(ctx, fill, lw = 2.2) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = O; ctx.stroke(); }
  function dot(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
  function oval(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
  function poly(ctx, pts, r) {
    const n = pts.length, a = pts[n - 1], b = pts[0];
    ctx.beginPath(); ctx.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ctx.arcTo(p[0], p[1], q[0], q[1], r); }
    ctx.closePath();
  }
  const box = (ctx, x, y, w, h, r, fill, lw) => { rr(ctx, x, y, w, h, r); shape(ctx, fill, lw); };
  const line = (ctx, pts, col, lw) => { ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y)); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); };

  // ---------- the horses: drawn once per coat, from above, head to the right ----------
  // Richer coats and bold saddle blankets (teal, berry, cobalt, mustard) so each horse pops against the trail.
  const COATS = {
    bay: { body: "#9a3f26", mane: "#2a1a14", hoof: "#2a1a14", blanket: "#1f9aa8", hair: "#140c08", marks: "#fbf3e6" },
    palomino: { body: "#f2b632", mane: "#fff3d6", hoof: "#8b6a4a", blanket: "#c2304f", hair: "#c9a55a" },
    appy: { body: "#f1ece2", mane: "#4a3a30", hoof: "#4a3a30", kind: "appy", blanket: "#2f63c8", hair: "#1f1510" },
    paint: { body: "#fffaf0", mane: "#2a1d18", hoof: "#8b6a4a", kind: "paint", blanket: "#e3a21a", hair: "#140c08" },
  };
  const DARK = "#2a1d18", EYE = "#1a120d";
  const BODY_D = "M-19,0 Q-19,-9 -9,-9.5 Q0,-8.2 7,-9.3 Q14,-9.4 15.5,-3 Q16.4,0 15.5,3 Q14,9.4 7,9.3 Q0,8.2 -9,9.5 Q-19,9 -19,0Z";
  const RS = 4, SPR = { ox: 46, oy: 18, w: 100, h: 36 };   // sprite: units -46..54 across, -18..18 up and down, 4 px a unit
  const MUZZLE = { bay: "#4a2f24", palomino: "#c98f5e", appy: "#a98a7a", paint: "#d9a9a0" };

  function bakeHorse(coat) {
    const C = COATS[coat] || COATS.bay;
    const cv = document.createElement("canvas");
    cv.width = SPR.w * RS; cv.height = SPR.h * RS;
    const c = cv.getContext("2d");
    c.scale(RS, RS); c.translate(SPR.ox, SPR.oy); c.lineJoin = "round"; c.lineCap = "round";
    const P = (d, fill, sw = 2.1) => { const p = new Path2D(d); if (fill !== "none") { c.fillStyle = fill; c.fill(p); } if (sw) { c.lineWidth = sw; c.strokeStyle = O; c.stroke(p); } };
    const E = (x, y, rx, ry, fill, sw = 2.1) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill !== "none") { c.fillStyle = fill; c.fill(); } if (sw) { c.lineWidth = sw; c.strokeStyle = O; c.stroke(); } };
    const N = (x, y, r, fill) => dot(c, x, y, r, fill);
    const R = (x, y, w, h, r, fill, sw = 2.1, col = O) => { rr(c, x, y, w, h, r); if (fill !== "none") { c.fillStyle = fill; c.fill(); } if (sw) { c.lineWidth = sw; c.strokeStyle = col; c.stroke(); } };
    const Ln = (d, col, sw) => { c.lineWidth = sw; c.strokeStyle = col; c.stroke(new Path2D(d)); };
    // the hoof stubs, tucked under the belly mid-gallop (front pair forward, hind pair back)
    for (const sg of [-1, 1]) {
      c.save(); c.translate(10, sg * 10.2); c.rotate(sg * -18 * Math.PI / 180); R(-2, -2.2, 7, 4.4, 2.2, C.hoof, 1.6); c.restore();
      c.save(); c.translate(-12, sg * 10.2); c.rotate(sg * 18 * Math.PI / 180); R(-4.6, -2.2, 7, 4.4, 2.2, C.hoof, 1.6); c.restore();
    }
    // the tail: a long tapering plume that sweeps back and curls, with hair streaks
    P("M-14,-2.6 Q-22,-5 -29,-2.4 Q-36,0.4 -44,4.6 Q-37,7.4 -30,5.6 Q-22,4.8 -14,3Z", C.mane, 1.9);
    Ln("M-19,-1 q-7,-.6 -13,2 M-19,1.6 q-7,.8 -14,2.6 M-28,0.2 q-5,1.4 -11,4", C.hair, .9);
    // the neck (narrower than the body, with the mane running down it), then the head
    P("M8,-6.4 Q18,-5.4 28,-3.6 L29,3.6 Q18,5.4 8,6.4Z", C.body, 2.1);
    P("M52,0 Q52,-2.6 47,-3.2 Q42,-4.6 36,-5.4 Q31,-5.8 26,-4.8 L26,4.8 Q31,5.8 36,5.4 Q42,4.6 47,3.2 Q52,2.6 52,0Z", C.body, 2.1);
    if (C.kind === "paint") P("M27,-4.4 Q32,-5.2 37,-4.6 L37,-1.2 Q32,-1.8 27,-2Z", DARK, 0);
    E(49.4, 0, 2.7, 3.1, MUZZLE[coat] || "#5a4636", 1.2); N(50.6, -1.2, .7, EYE); N(50.6, 1.2, .7, EYE);
    N(36.6, -2.9, 1.3, EYE); N(36.6, 2.9, 1.3, EYE);                 // the eyes: two small dark dots on top of the head
    P("M30,-3.4 L28.2,-8.8 L34.6,-4.4Z", C.body, 1.4); P("M30,3.4 L28.2,8.8 L34.6,4.4Z", C.body, 1.4);   // small ears at the top of the head
    P("M30.2,-4.6 L29.4,-7.2 L32.4,-4.8Z", "#e9b3a6", 0); P("M30.2,4.6 L29.4,7.2 L32.4,4.8Z", "#e9b3a6", 0);
    P("M9,-2.6 Q14,-3.8 18,-2.2 Q22,-3.8 26,-2.4 L31,-1.8 Q33.4,0 31,1.8 L26,2.4 Q22,3.8 18,2.2 Q14,3.8 9,2.6Z", C.mane, 1.5);   // mane and forelock
    // the body: a round rump behind, a deeper chest in front, coat marks clipped inside it
    P(BODY_D, C.body, 2.1);
    if (C.kind) {
      c.save(); c.clip(new Path2D(BODY_D));
      if (C.kind === "paint") { E(-11, -7, 8, 5.6, DARK, 0); E(-13, 7.6, 7, 4.4, DARK, 0); E(7, 6.8, 6, 4, DARK, 0); }
      else for (const [x, y] of [[-16, -4], [-12, 1.5], [-8, -6], [-15, 5], [-5, 4.6], [-10, 7], [-13, -.8], [-3, -2], [3, 6.2], [2, -6.4]]) N(x, y, 1.9, "#3b2a20");
      c.restore();
    }
    P(BODY_D, "none", 2.1);
    const shade = C.kind === "paint" ? "#d9cdb8" : "rgba(60,30,15,.25)";   // a shoulder line and a hip line: a chest and a rump
    Ln("M9,-6.6 Q12,0 9,6.6", shade, 1.2); Ln("M-11,-5.6 Q-14,0 -11,5.6", shade, 1.2);
    R(-6.6, -6.6, 11.4, 13.2, 3, C.blanket, 1.6);                    // the saddle blanket, a bold colour, with a cream edge
    R(-4.8, -4.8, 7.8, 9.6, 2, "none", 0.9, "#f6ead0");
    R(-3.8, -3.8, 6.2, 7.6, 2.6, "#8b5a36", 1.3); N(-.4, 0, 1.2, "#6b4326");
    return cv;
  }
  const SPRITES = {};
  const horseSprite = (coat) => SPRITES[coat] || (SPRITES[coat] = bakeHorse(coat));
  Object.keys(COATS).forEach(horseSprite);       // baked at load, so the first frame already has them
  // stamp a horse at (0, 0), facing right, its body centre on the origin; s = size (0.61 is a pony)
  const FAT = 1.3;   // the body is drawn a bit wider than it is long, so it reads as a chunky horse at phone size
  function stampHorse(ctx, coat, s) {
    ctx.drawImage(horseSprite(coat), (-SPR.ox - 3.5) * s, -SPR.oy * s * FAT, SPR.w * s, SPR.h * s * FAT);
  }

  // Draw one horse. v: { kind, axis "h"|"v", dir 1|-1, x, y (footprint centre), colour (a coat), mood, speed, rush }
  function vehicle(ctx, v, t) {
    const k = KINDS[v.kind], L = v.L || k.L, W = k.W, s = k.scale, mon = v.kind === "monster";
    const moving = v.speed > 4, spooked = v.mood === "dizzy";
    const ph = t * (7 + v.speed * 0.045) + (v.id || 0) * 1.7;   // the gait: a small stretch with each stride; the bronco hops
    const stretch = moving ? 1 + 0.035 * Math.sin(ph) : 1;
    const hop = mon && moving ? Math.abs(Math.sin(ph * 0.5)) : 0;
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.fillStyle = "rgba(90,70,40,.2)";   // a small soft shadow (offset down and right, so it does not turn with the horse)
    ctx.beginPath(); ctx.ellipse(1.5 + hop * 2, 3 + hop * 2.5, v.axis === "h" ? L / 2 - 2 : W / 2 - 3, v.axis === "h" ? W / 2 - 3 : L / 2 - 2, 0, 0, Math.PI * 2); ctx.fill();
    if (v.rush && v.speed > 60) trail(ctx, v, L, W, t);
    if (v.axis === "h") { if (v.dir < 0) ctx.scale(-1, 1); } else ctx.rotate(v.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    if (spooked) { ctx.rotate(Math.sin(t * 13) * 0.09); ctx.scale(0.9, 1.12); }          // spooked: it rears and shies
    else ctx.scale(stretch * (1 + hop * 0.05), (1 + hop * 0.14) / Math.sqrt(stretch));
    stampHorse(ctx, v.colour, s);
    ctx.restore();
  }

  // a rushed horse: three short speed lines and two puffs of trail dust streaming out behind it
  function trail(ctx, v, L, W, t) {
    ctx.save();
    ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.globalAlpha = 0.5;
    const wob = Math.sin(t * 40) * 2;
    for (let i = 0; i < 3; i++) {
      const len = 10 + (i === 1 ? 6 : 0) + wob, o = (i - 1) * W * 0.3;
      ctx.beginPath();
      if (v.axis === "h") { const x0 = -v.dir * (L / 2 + 4); ctx.moveTo(x0, o); ctx.lineTo(x0 - v.dir * len, o); }
      else { const y0 = -v.dir * (L / 2 + 4); ctx.moveTo(o, y0); ctx.lineTo(o, y0 - v.dir * len); }
      ctx.stroke();
    }
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 2; i++) {
      const back = L / 2 + 8 + i * 12 + ((t * 30 + i * 9) % 8), r = 4 + i * 1.6, side = i ? 5 : -5;
      if (v.axis === "h") oval(ctx, -v.dir * back, side, r + 1.5, r, PAL.roadDust); else oval(ctx, side, -v.dir * back, r, r + 1.5, PAL.roadDust);
    }
    ctx.restore();
  }

  // a hay bale that closes a lane that is not open yet (it rolls away when the lane opens), standing on (x, y)
  function cone(ctx, x, y, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    oval(ctx, x, y, 11, 3.4, PAL.roadEdge);
    box(ctx, x - 9, y - 13, 18, 13, 3, PAL.cone, 1.8);
    ctx.fillStyle = PAL.coneBand; ctx.fillRect(x - 5, y - 12, 1.8, 11); ctx.fillRect(x + 3.2, y - 12, 1.8, 11);
    line(ctx, [[x - 8, y - 9], [x - 3, y - 7.5]], "#f5dc8e", 1.2); line(ctx, [[x + 1, y - 5], [x + 7, y - 6.4]], "#f5dc8e", 1.2);
    ctx.restore();
  }

  // a speech bubble over a horse: "stopped" (two bars), "waiting" (getting impatient) or a queue of dots
  function bubble(ctx, x, y, kind, t) {
    ctx.save();
    ctx.translate(x, y);
    if (kind === "waiting") ctx.rotate(Math.sin(t * 30) * 0.12);
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.moveTo(-3, 7.5); ctx.lineTo(0, 13); ctx.lineTo(3, 7.5);
    ctx.fillStyle = kind === "waiting" ? PAL.wait : PAL.bubble; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = O; ctx.lineJoin = "round"; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fillStyle = kind === "waiting" ? PAL.wait : PAL.bubble; ctx.fill();
    if (kind === "queue") {
      for (const dx of [-4, 0, 4]) dot(ctx, dx, 0.5, 1.5, O);
    } else if (kind === "stopped") {
      ctx.fillStyle = PAL.stop;
      rr(ctx, -4.5, -4.5, 3.4, 9, 1.4); ctx.fill(); rr(ctx, 1.1, -4.5, 3.4, 9, 1.4); ctx.fill();
    } else {
      ctx.fillStyle = O; rr(ctx, -1.4, -5.5, 2.8, 7, 1.4); ctx.fill(); dot(ctx, 0, 4, 1.6, O);
    }
    ctx.restore();
  }
  function star(ctx, x, y, r, rot, fill) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; ctx[i ? "lineTo" : "moveTo"](q * Math.cos(a), q * Math.sin(a)); }
    ctx.closePath(); ctx.lineJoin = "round"; shape(ctx, fill || PAL.star, 2);
    ctx.restore();
  }
  // where two horses spooked: a big puff of trail dust, with a few stars circling
  function bonk(ctx, x, y, t) {
    const s = 1 + Math.min(1, t * 4) * 0.3;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = 0.82;
    ctx.beginPath();
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; ctx.arc(Math.cos(a) * 9, Math.sin(a) * 7, 5.6, 0, Math.PI * 2); }
    ctx.fillStyle = "#fff6e2"; ctx.fill();
    ctx.restore();
    for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; star(ctx, x + Math.cos(a) * 26, y - 30 + Math.sin(a) * 8, 7, a, PAL.star); }
  }

  // ---------- the sky, the mesas and the ranch gate along the top of the board ----------
  function skyBand(ctx, W) {
    ctx.fillStyle = "#cfe6e8"; ctx.fillRect(0, 0, W, BAND);
    ctx.fillStyle = "#e3f0e8"; ctx.fillRect(0, BAND - 20, W, 20);
    ctx.beginPath(); ctx.arc(W * 0.8, BAND - 8, 15, 0, Math.PI * 2); shape(ctx, "#ffd76e", 2);
    ctx.beginPath(); ctx.moveTo(0, BAND); ctx.lineTo(0, BAND - 14); ctx.lineTo(W * 0.14, BAND - 20); ctx.lineTo(W * 0.3, BAND - 12); ctx.lineTo(W * 0.52, BAND - 22);
    ctx.lineTo(W * 0.74, BAND - 13); ctx.lineTo(W * 0.92, BAND - 19); ctx.lineTo(W, BAND - 11); ctx.lineTo(W, BAND); ctx.closePath(); ctx.fillStyle = "#ebc9aa"; ctx.fill();
    const mesa = (x0, w, h) => {
      const top = BAND - h;
      ctx.beginPath(); ctx.moveTo(x0, BAND); ctx.lineTo(x0 + w * 0.06, top + 10); ctx.lineTo(x0 + w * 0.14, top + 3); ctx.lineTo(x0 + w * 0.2, top); ctx.lineTo(x0 + w * 0.8, top);
      ctx.lineTo(x0 + w * 0.88, top + 6); ctx.lineTo(x0 + w * 0.95, top + 12); ctx.lineTo(x0 + w, BAND); ctx.closePath();
      ctx.save(); shape(ctx, "#d98b63", 2.2); ctx.clip();
      ctx.fillStyle = "#c4744f"; ctx.fillRect(x0 + w * 0.66, top, w, h);
      ctx.strokeStyle = "#b5653f"; ctx.lineWidth = 1.5;
      for (const f of [0.36, 0.62, 0.84]) { ctx.beginPath(); ctx.moveTo(x0, top + h * f); ctx.lineTo(x0 + w, top + h * f); ctx.stroke(); }
      ctx.restore();
    };
    mesa(W * 0.01, W * 0.3, 40); mesa(W * 0.62, W * 0.34, 46); mesa(W * 0.38, W * 0.13, 22);
    ctx.fillStyle = "#e9d7ac"; ctx.fillRect(0, BAND - 3, W, 3);
    ctx.strokeStyle = O; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, BAND); ctx.lineTo(W, BAND); ctx.stroke();
  }
  // the ranch gate over the top of an up-and-down trail: cx = the trail's centre, half = how far the posts stand out
  function gate(ctx, cx, half) {
    const yb = BAND + 4, wood = "#b98a5a", woodD = "#94673c", woodL = "#d4a877";
    for (const sx of [-1, 1]) {
      const px = cx + sx * half;
      box(ctx, px - 5, yb - 52, 10, 56, 2, wood, 2.2);
      ctx.fillStyle = woodD; ctx.fillRect(px, yb - 50, 4.2, 52);
      ctx.fillStyle = woodL; ctx.fillRect(px - 3.4, yb - 50, 1.8, 52);
      dot(ctx, px, yb - 44, 1.1, O);
    }
    box(ctx, cx - half - 9, yb - 58, half * 2 + 18, 11, 3, wood, 2.2);
    ctx.fillStyle = woodD; ctx.fillRect(cx - half - 7, yb - 51.4, half * 2 + 14, 2.6);
    ctx.strokeStyle = "rgba(122,78,50,.35)"; ctx.lineWidth = 1;
    for (let k = -half; k < half; k += 22) { ctx.beginPath(); ctx.moveTo(cx + k, yb - 55); ctx.lineTo(cx + k + 9, yb - 55); ctx.stroke(); }
    line(ctx, [[cx - 17, yb - 47], [cx - 17, yb - 41]], O, 1.6); line(ctx, [[cx + 17, yb - 47], [cx + 17, yb - 41]], O, 1.6);
    box(ctx, cx - 25, yb - 41, 50, 19, 4, "#fff1cf", 2);
    ctx.fillStyle = "#c9463a"; ctx.font = "600 13px Fredoka, 'Trebuchet MS', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("RANCH", cx, yb - 31);
  }
  // a few clouds drifting across the sky strip (called every frame, before the trails; a handful of paths)
  const CLOUDS = [[0.1, 9, 7, 1], [0.5, 14, 5.6, 0.8], [0.85, 21, 6.4, 0.9]];
  function clouds(ctx, W, t) {
    ctx.save(); ctx.lineJoin = "round";
    for (const [f, y, sp, k] of CLOUDS) {
      const span = W + 120, x = ((f * W + 60 + t * sp) % span) - 60;
      ctx.beginPath();
      ctx.moveTo(x - 20 * k, y + 8 * k); ctx.arc(x - 14 * k, y + 2 * k, 6.4 * k, Math.PI * 0.8, Math.PI * 1.55);
      ctx.arc(x - 2 * k, y - 3 * k, 9 * k, Math.PI * 1.1, Math.PI * 1.85); ctx.arc(x + 12 * k, y + 1 * k, 7 * k, Math.PI * 1.3, Math.PI * 0.35);
      ctx.lineTo(x - 20 * k, y + 8 * k); ctx.closePath();
      shape(ctx, "#fffaf3", 1.8);
    }
    ctx.restore();
  }

  // ---------- the ranch around the trails ----------
  // Everything stands on its ground point (0, 0) and rises upwards, in front view. Three flat tones a piece
  // (light from the upper left), darker detail lines with no outline, no faces, nothing that could read as a horse.
  const WOOD = "#b98a5a", WOOD_D = "#94673c", WOOD_L = "#d4a877", CREAM = "#fff1cf", WARM = "#ffe9a8", TEAL = "#4f9ea3", TEAL_D = "#3f858b", RED = "#c9463a";
  const CACTUS = "#5fa06a", CACTUS_D = "#4a8a5a", CACTUS_L = "#86c48c", STONE = "#cfc6b4", STONE_D = "#b3a892", WATER = "#5f9fb5";
  const ground = (ctx, w) => oval(ctx, 0, 0, w, w * 0.24, "#a4b574");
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
    // cacti in three kinds: a tall saguaro with arms, a pair of barrel cacti in flower, a prickly pear: 30 wide, 44 tall
    tree(ctx, r) {
      const kind = r < 0.5 ? 0 : r < 0.78 ? 1 : 2;
      ground(ctx, kind === 0 ? 12 : 14);
      if (kind === 0) {
        for (const [sx, y0, yh, w] of [[-1, -16, -31, 12], [1, -24, -38, 12]]) {
          const pts = [[sx * 4, y0], [sx * w, y0], [sx * w, yh]];
          line(ctx, pts, O, 9.6); line(ctx, pts, CACTUS, 6.2); line(ctx, [[sx * w - 1.2, y0 - 1], [sx * w - 1.2, yh + 2]], CACTUS_L, 1.4);
        }
        box(ctx, -5.2, -44, 10.4, 44, 5.2, CACTUS, 2.2);
        ctx.fillStyle = CACTUS_D; rr(ctx, 1.4, -42, 3, 40, 1.5); ctx.fill();
        rib(ctx, [[-1.6, -41], [-1.6, -3]], CACTUS_D, 1.1); rib(ctx, [[-3.6, -39], [-3.6, -5]], CACTUS_L, 1.1);
        flower(ctx, 0, -46, "#ffb0c0", 1.5); flower(ctx, -12, -33, "#ffb0c0", 1.3); flower(ctx, 12, -40, "#ffb0c0", 1.3);
      } else if (kind === 1) {
        for (const [x, s, fc] of [[-6, 1, "#ffd45e"], [9, 0.68, "#ff9fb8"]]) {
          ctx.save(); ctx.translate(x, 0); ctx.scale(s, s);
          ctx.beginPath(); ctx.ellipse(0, -10, 10.5, 10.5, 0, 0, Math.PI * 2); shape(ctx, CACTUS, 2.2);
          ctx.strokeStyle = CACTUS_D; ctx.lineWidth = 1.3;
          for (const dx of [-6, -2.2, 2.2, 6]) { ctx.beginPath(); ctx.moveTo(dx * 0.6, -19.4); ctx.quadraticCurveTo(dx * 1.6, -10, dx * 0.6, -0.8); ctx.stroke(); }
          ctx.fillStyle = CACTUS_L; ctx.beginPath(); ctx.ellipse(-4.6, -13, 1.6, 4.4, 0.2, 0, Math.PI * 2); ctx.fill();
          flower(ctx, 0, -21.4, fc, 2.2);
          ctx.restore();
        }
      } else {
        const pad = (x, y, rx, ry, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); shape(ctx, CACTUS, 2);
          ctx.fillStyle = CACTUS_L; ctx.beginPath(); ctx.ellipse(-rx * 0.35, -ry * 0.3, rx * 0.35, ry * 0.3, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff1cf"; for (const [dx, dy] of [[-2, 1], [2.4, -2.4], [3.4, 2.4], [-4, -3]]) ctx.fillRect(dx * rx / 6, dy * ry / 6, 1.2, 1.2); ctx.restore(); };
        pad(0, -6.5, 9.4, 6.4, 0); pad(-8, -17, 6.2, 8.6, -0.5); pad(8, -19, 6.2, 8.6, 0.45); pad(1, -28, 5.2, 7.4, 0.1);
        for (const [x, y] of [[-8, -26.6], [8, -28.4], [1, -35.4]]) { ctx.beginPath(); ctx.ellipse(x, y, 2.3, 3, 0, 0, Math.PI * 2); shape(ctx, "#e05a72", 1.2); }
      }
    },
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
        box(ctx, -23, -30, 46, 30, 5, "#ecc79a", 2.2);
        ctx.fillStyle = "#d9ab7a"; rr(ctx, 12, -28, 9, 26, 3); ctx.fill();
        box(ctx, -12, -46, 24, 18, 4, "#ecc79a", 2.2);
        ctx.fillStyle = "#d9ab7a"; rr(ctx, 5, -44, 6, 14, 2); ctx.fill();
        box(ctx, -25, -33, 50, 5, 2.5, "#d9ab7a", 2); box(ctx, -14, -49, 28, 5, 2.5, "#d9ab7a", 2);
        for (const x of [-17, -8, 1, 10, 19]) { ctx.beginPath(); ctx.arc(x, -25.5, 1.9, 0, Math.PI * 2); shape(ctx, WOOD, 1.3); }
        poly(ctx, [[-5.5, 0], [-5.5, -14], [-2.8, -19], [2.8, -19], [5.5, -14], [5.5, 0]], 2.5); shape(ctx, TEAL, 2); dot(ctx, 2.6, -8, 1, O);
        box(ctx, 10, -19, 8, 8, 2, "#5a4636", 1.8); box(ctx, 9, -20, 10, 2.4, 1, TEAL, 1.2);
        rib(ctx, [[-13, -28], [-13, -22]], O, 1.2); for (const [x, y] of [[-13, -20], [-13, -15.6], [-11.4, -18]]) { ctx.beginPath(); ctx.ellipse(x, y, 1.7, 2.4, 0, 0, Math.PI * 2); shape(ctx, RED, 1.1); }
        box(ctx, -21, -8, 7, 8, 2, "#c9774f", 1.6); ctx.beginPath(); ctx.ellipse(-17.5, -11, 3.2, 3.6, 0, 0, Math.PI * 2); shape(ctx, CACTUS, 1.5);
      } else {
        box(ctx, -23, -24, 46, 24, 3, "#b98a5a", 2.2);
        planks(ctx, -23, -24, 46, 24, WOOD_D, 6);
        poly(ctx, [[-30, -22], [0, -46], [30, -22]], 3); shape(ctx, "#8f6a55", 2.2);
        ctx.strokeStyle = "#755444"; ctx.lineWidth = 1.2; ctx.beginPath(); for (const [k, w] of [[-29, 15], [-33, 22], [-37, 28]]) { ctx.moveTo(-w + 2, k + 12); ctx.lineTo(w - 2, k + 12); } ctx.stroke();
        box(ctx, 12, -47, 9, 16, 1.5, STONE, 2); rib(ctx, [[12, -41], [21, -41]], STONE_D, 1.2); rib(ctx, [[16, -47], [16, -41]], STONE_D, 1.2);
        box(ctx, -5, -16, 10, 16, 2, WOOD_D, 2); dot(ctx, 2.4, -8, 1, "#f6ead0");
        box(ctx, -19, -18, 9, 9, 1.5, WARM, 1.8); box(ctx, 10, -18, 9, 9, 1.5, WARM, 1.8);
        for (const x of [-19, 10]) { rib(ctx, [[x + 4.5, -18], [x + 4.5, -9]], O, 1); box(ctx, x - 3.6, -18, 3, 9, 1, TEAL, 1.3); box(ctx, x + 9.6, -18, 3, 9, 1, TEAL, 1.3); }
        box(ctx, -26, -3, 52, 3.4, 1, WOOD, 1.6);
      }
    },
    // the general store with a scalloped awning and crates: 60 wide, 46 tall
    shop(ctx) {
      ground(ctx, 30);
      box(ctx, -26, -30, 52, 30, 3, "#e6c08e", 2.2); planks(ctx, -26, -30, 52, 30, "#d2a874", 6);
      box(ctx, -29, -43, 58, 13, 3, "#7a5a46", 2.2);
      ctx.fillStyle = "#fff1cf"; ctx.font = "600 9.4px Fredoka, 'Trebuchet MS', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("STORE", 0, -36.4);
      ctx.beginPath(); ctx.moveTo(-29, -30); ctx.lineTo(29, -30); ctx.lineTo(29, -24);
      for (let k = 0; k < 4; k++) ctx.arc(21.75 - k * 14.5, -24, 7.25, 0, Math.PI, false);
      ctx.closePath(); shape(ctx, RED, 2.2);
      box(ctx, -21, -20, 22, 12, 2, WARM, 1.8); rib(ctx, [[-10, -20], [-10, -8]], O, 1); box(ctx, 7, -21, 12, 21, 3, WOOD_D, 2);
      box(ctx, -25, -9, 10, 9, 1.5, WOOD, 1.8); rib(ctx, [[-25, -4.5], [-15, -4.5]], WOOD_D, 1);
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(-13, -9, -8, -10); ctx.quadraticCurveTo(-3, -9, -4, 0); ctx.closePath(); shape(ctx, "#e9d6b0", 1.6);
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
        line(ctx, [[0, -46], [0, -24]], "#6b4326", 1.4); box(ctx, -3.4, -26, 6.8, 6, 1.6, WOOD, 1.4);
        poly(ctx, [[-19, -43], [0, -57], [19, -43]], 2); shape(ctx, RED, 2.2);
        ctx.fillStyle = "#a83a30"; ctx.beginPath(); ctx.moveTo(0, -57); ctx.lineTo(19, -43); ctx.lineTo(8, -43); ctx.closePath(); ctx.fill();
      } else {
        ground(ctx, 25);
        for (const sx of [-1, 1]) box(ctx, sx * 15 - 2.4, -9, 4.8, 9, 1, WOOD_D, 1.6);
        box(ctx, -22, -24, 44, 15, 5, WOOD, 2.2); box(ctx, -19, -22, 38, 8, 3.5, WATER, 1.6);
        rib(ctx, [[-12, -18], [-7, -19.4], [-2, -18]], "#fffaf3", 1.3); rib(ctx, [[5, -17], [9, -18], [13, -17]], "#fffaf3", 1.3);
        box(ctx, -22, -15, 44, 8, 3, WOOD, 2.2); planks(ctx, -22, -15, 44, 8, WOOD_D, 3);
        for (const [dx, h] of [[-3, 9], [0, 12], [3, 8], [6, 10]]) rib(ctx, [[25 + dx * 0.4, -0.5], [27 + dx, -h]], "#e6c25a", 1.6);
      }
    },
    // bales and a corral fence: 62 wide, 40 tall
    garden(ctx) {
      const bale = (x, y, w, h) => {
        box(ctx, x, y, w, h, 2.4, "#e6c25a", 2);
        ctx.fillStyle = "#f2d982"; rr(ctx, x + 2, y + 2, w - 4, 3, 1); ctx.fill();
        ctx.fillStyle = "#b8902f"; ctx.fillRect(x + w * 0.27, y + 1, 1.8, h - 2); ctx.fillRect(x + w * 0.66, y + 1, 1.8, h - 2);
        rib(ctx, [[x + 3, y + h * 0.6], [x + w * 0.22, y + h * 0.7]], "#c9a23f", 1.1); rib(ctx, [[x + w * 0.74, y + h * 0.4], [x + w - 3, y + h * 0.5]], "#c9a23f", 1.1);
      };
      ground(ctx, 30);
      bale(-31, -13, 24, 13); bale(-7, -13, 24, 13); bale(-24, -26, 24, 13);
      for (const x of [13, 25, 37]) box(ctx, x - 2.2, -23, 4.4, 23, 1.4, WOOD, 1.8);
      box(ctx, 12, -19, 27, 3.6, 1.4, WOOD_L, 1.8); box(ctx, 12, -9, 27, 3.6, 1.4, WOOD_L, 1.8);
    },
    // a hitching rail: 30 wide, 18 tall
    bench(ctx) {
      for (const x of [-11, 11]) box(ctx, x - 2.4, -16, 4.8, 16, 2, WOOD, 1.8);
      box(ctx, -15, -13, 30, 4.4, 2, WOOD_L, 1.8);
      line(ctx, [[-4, -9], [-2, -4], [1, -9]], "#c9a23f", 1.6);
      box(ctx, 14, -6, 8, 6, 2, "#c9774f", 1.4);
    },
    // sagebrush: a tuft of grey-green leaves with a few yellow flowers: 22 wide, 15 tall
    bush(ctx, r) {
      ground(ctx, 10);
      const blades = [[-9, -9], [-5, -13], [-1, -15], [4, -13], [8, -10], [-7, -6], [6, -6]];
      for (const [tx, ty] of blades) {
        ctx.beginPath(); ctx.moveTo(-2.6 + tx * 0.18, 0); ctx.quadraticCurveTo(tx * 0.9 - 2.4, ty * 0.5, tx, ty); ctx.quadraticCurveTo(tx * 0.9 + 3, ty * 0.5, 2.6 + tx * 0.18, 0); ctx.closePath();
        shape(ctx, (tx + ty) % 2 ? "#8fae8a" : "#7b9c7a", 1.4);
      }
      if (r > 0.3) for (const [x, y] of [[-5, -13.5], [4, -13], [0.4, -16.4]]) dot(ctx, x, y, 1.5, "#ffd45e");
    },
  };
  const TOWN_SIZE = { tree: [15, 44], cottage: [29, 60], shop: [31, 46], pond: [33, 58], garden: [33, 42], bench: [17, 18], bush: [11, 17] };

  // ground details: dry-grass tufts, little desert flowers, and the ranch. isRoad is true on the open trails and their edges.
  // The ranch is laid out around the trails a round starts with (isStartRoad), so it is the same every time the ground is drawn.
  // When Busy town opens a new trail, whatever stands in its way makes room and everything else stays put.
  function scenery(ctx, W, H, isRoad, isStartRoad, isAnyRoad) {
    const clear = isStartRoad || isRoad;
    ctx.fillStyle = PAL.grass; ctx.fillRect(0, 0, W, H);
    let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < (W * H) / 2600; i++) {
      const x = rnd() * W, y = rnd() * H, f = rnd();
      if (y < BAND + 6 || isRoad(x, y, 24)) continue;
      if (f < 0.12) flower(ctx, x, y, PAL.flower);
      else {
        ctx.strokeStyle = PAL.grassDot; ctx.lineWidth = 2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x - 1, y - 5); ctx.moveTo(x + 1, y); ctx.lineTo(x + 3, y - 6); ctx.stroke();
      }
    }
    skyBand(ctx, W);
    s = 23;
    const top = BAND + 4;
    const fits = (kind, x, y) => { const hw = TOWN_SIZE[kind][0] * K, h = TOWN_SIZE[kind][1] * K;
      if (x - hw < 3 || x + hw > W - 3 || y - h < top || y > H - 3) return false;
      return offRoad(kind, x, y, clear); };
    const offRoad = (kind, x, y, road, pad = kind === "bush" ? 2 : 5) => { const hw = TOWN_SIZE[kind][0] * K, h = TOWN_SIZE[kind][1] * K;
      for (const dx of [-hw, 0, hw]) for (const dy of [-h, -h / 2, 0]) if (road(x + dx, y + dy + 2, pad)) return false;
      return true; };
    const DEAL = ["cottage", "tree", "garden", "tree", "cottage", "pond", "tree", "shop", null, "cottage", "tree", "bench", "tree", "pond", "cottage", "garden", null, "tree"];
    const lots = [], cw = 80, ch = 62, K = 1.2; let homes = 0; let n = Math.floor(rnd() * DEAL.length);
    const free = (kind, x, y) => fits(kind, x, y) && !lots.some(([k2, x2, y2]) =>
      Math.abs(x - x2) < (TOWN_SIZE[kind][0] + TOWN_SIZE[k2][0]) * K + 4 && Math.abs(y - y2) < Math.max(TOWN_SIZE[kind][1], TOWN_SIZE[k2][1]) * K * 0.86);
    for (let gy = 0; gy < Math.ceil(H / ch); gy++) for (let gx = 0; gx < Math.ceil(W / cw); gx++) {
      const x0 = (gx + 0.5) * cw + (rnd() - 0.5) * 16, y = (gy + 0.9) * ch + (rnd() - 0.5) * 14, r = rnd();
      const kind = DEAL[(n += 5) % DEAL.length];
      if (!kind) continue;
      let done = false;
      const crowded = kind !== "tree" && kind !== "cottage" && lots.some(([k2, x2, y2]) => k2 === kind && Math.hypot(x0 - x2, y - y2) < 300);
      for (const k of crowded ? ["garden", "tree", "bush"] : [kind, "tree", "bush"]) { if (k === "bush" && r < 0.55) break;
        for (const dx of [0, -12, 12, -24, 24, -36, 36]) if (free(k, x0 + dx, y)) { lots.push([k, x0 + dx, y, k === "cottage" ? (homes++ % 4) / 4 + 0.01 + (r > 0.5 ? 0.12 : 0) : r]); done = true; break; } if (done) break; }
    }
    const apart = (kind, x, y, [k2, x2, y2]) => Math.abs(x - x2) >= (TOWN_SIZE[kind][0] + TOWN_SIZE[k2][0]) * K + 4 || Math.abs(y - y2) >= Math.max(TOWN_SIZE[kind][1], TOWN_SIZE[k2][1], 24) * K * 0.86;
    const standing = lots.filter(([kind, x, y]) => offRoad(kind, x, y, isRoad));
    const shown = standing.slice();
    if (isAnyRoad) {
      s = 41;
      const extras = [], inside = (kind, x, y) => { const hw = TOWN_SIZE[kind][0] * K, h = TOWN_SIZE[kind][1] * K; return x - hw >= 3 && x + hw <= W - 3 && y - h >= top && y <= H - 3; };
      for (let gy = 0; gy < Math.ceil(H / 44); gy++) for (let gx = 0; gx < Math.ceil(W / 22); gx++) {
        const x = (gx + 0.5) * 22 + (rnd() - 0.5) * 8, y = (gy + 0.95) * 44 + (rnd() - 0.5) * 12, r = rnd();
        if (r < 0.12) continue;
        let put = false;
        for (const k of r > 0.4 ? ["tree", "bush"] : ["bush"]) { for (const dx of [0, -6, 6]) if (inside(k, x + dx, y) && offRoad(k, x + dx, y, isAnyRoad, 1) && extras.every((e) => apart(k, x + dx, y, e))) { extras.push([k, x + dx, y, r]); put = true; break; } if (put) break; }
      }
      for (const e of extras) if (standing.every((l) => apart(e[0], e[1], e[2], l))) shown.push(e);
    }
    shown.sort((p, q) => p[2] - q[2]);
    for (const [kind, x, y, r] of shown) {
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(K, K); ctx.lineJoin = "round"; TOWN_ART[kind](ctx, r); ctx.restore(); }
  }

  // the title plate ornament and the tab icon: a little cowboy hat
  const hatSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 40"><g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M10 26 Q9 12 16 9 Q22 13 28 9 Q35 12 34 26Z" fill="#d9574a"/><path d="M10.6 22.4 Q22 25.6 33.4 22.4 L33.8 26 Q22 29 10.2 26Z" fill="#fff1cf" stroke-width="1.6"/>` +
    `<path d="M3 27 Q2 22 8 24 Q22 31 36 24 Q42 22 41 27 Q41 33 22 33 Q3 33 3 27Z" fill="#e9b65e"/></g>` +
    `<path d="M16 12.5 Q17 16 16.4 19" fill="none" stroke="#b8432f" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  const ornament = () => `<span class="orn-car">${hatSvg}</span>`;
  const favicon = () => "data:image/svg+xml," + encodeURIComponent(hatSvg);

  return { NAME, TAGLINE, PAL, KINDS, BAND, colourFor, dress, topOf, lengthOn, vehicle, bubble, bonk, star, scenery, gate, clouds, ornament, favicon, rr, shape, cone, stampHorse, horseSprite };
})();
