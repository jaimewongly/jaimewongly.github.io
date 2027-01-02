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
    grass: "#b8d588", grassDot: "#a4c476", flower: "#f7a765", flowerMid: "#fae098", walk: "#f9e2ab", centre: "#fcf0cb",
    road: "#ddd0b8", roadEdge: "#c9bb9f", dash: "#fff8e6", zebra: "#f2dfae",
    cheek: "#ffb0c0", bubble: "#fffaf3", stop: "#ff8f8f", wait: "#ffd45e", star: "#ffd45e",
    cars: ["bay", "palomino", "appy", "paint"], bus: "bay",
    newLane: "#ffe27a", roadDust: "#fff4da", roadFresh: "#f3e9d2",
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
    bay: { body: "#b9592e", shade: "#8f3f22", mane: "#2a1a14", hoof: "#2a1a14", blanket: "#1f9aa8", hair: "#140c08", marks: "#fbf3e6" },
    palomino: { body: "#dca048", shade: "#b87a32", mane: "#fff3d6", hoof: "#8b6a4a", blanket: "#c2304f", hair: "#d9c08a" },
    appy: { body: "#e4d9c4", shade: "#bfb199", mane: "#3a2a22", hoof: "#4a3a30", kind: "appy", blanket: "#2f63c8", hair: "#1f1510" },
    paint: { body: "#fffaf0", shade: "#d9cdb8", mane: "#2a1d18", hoof: "#8b6a4a", kind: "paint", blanket: "#e3a21a", hair: "#140c08" },
  };
  const DARK = "#2a1d18", EYE = "#1a120d";
  // the body from above, in two lobes: a round rump, a barrel that pinches in a little, a broad chest and shoulders
  const BODY_D = "M-19,0 C-19,-5.2 -15.5,-8.4 -10,-8.5 C-6,-8.7 -3,-7.6 1,-7.7 C4.6,-7.8 7.4,-9.9 12,-9.6 C15.6,-9.3 17.6,-6.4 17.8,-3 Q18.3,0 17.8,3 C17.6,6.4 15.6,9.3 12,9.6 C7.4,9.9 4.6,7.8 1,7.7 C-3,7.6 -6,8.7 -10,8.5 C-15.5,8.4 -19,5.2 -19,0Z";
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
      c.save(); c.translate(10.5, sg * 9.8); c.rotate(sg * -18 * Math.PI / 180); R(-2, -2.2, 7, 4.4, 2.2, C.hoof, 1.6); c.restore();
      c.save(); c.translate(-12, sg * 9.4); c.rotate(sg * 18 * Math.PI / 180); R(-4.6, -2.2, 7, 4.4, 2.2, C.hoof, 1.6); c.restore();
    }
    // the tail: a long tapering plume that sweeps back and curls, with hair streaks
    P("M-15,-2.8 Q-22,-5.2 -29,-2.6 Q-36,0.4 -45,5 Q-37,8 -30,5.8 Q-22,5 -15,3Z", C.mane, 1.9);
    Ln("M-19,-1 q-7,-.6 -13,2 M-19,1.6 q-7,.8 -14,2.6 M-28,0.2 q-5,1.4 -11,4", C.hair, .9);
    // the neck tapers from the shoulders to the poll; the head is long, wider at the cheeks, narrowing to the muzzle
    P("M10,-7.8 C16,-7.2 23,-5.4 30,-4.2 L30,4.2 C23,5.4 16,7.2 10,7.8Z", C.body, 2.1);
    P("M28,-4.2 C31,-6.2 35,-6.4 39,-5.4 C44,-4.6 48,-3.6 51,-3.1 Q53.8,-2.8 53.8,0 Q53.8,2.8 51,3.1 C48,3.6 44,4.6 39,5.4 C35,6.4 31,6.2 28,4.2Z", C.body, 2.1);
    if (C.kind === "paint") P("M29,-4.6 Q34,-6 39,-5.2 L39,-1.6 Q34,-2.2 29,-2.4Z", DARK, 0);
    E(50.6, 0, 3, 3.2, MUZZLE[coat] || "#5a4636", 1.2); N(51.6, -1.3, .7, EYE); N(51.6, 1.3, .7, EYE);
    N(38, -3.4, 1.35, EYE); N(38, 3.4, 1.35, EYE);                      // the eyes: two small dark dots on top of the head
    P("M31.2,-5 L29.4,-10 L36,-5.8Z", C.body, 1.4); P("M31.2,5 L29.4,10 L36,5.8Z", C.body, 1.4);   // small ears at the top of the head
    P("M31.6,-6.2 L30.8,-8.8 L33.8,-6.4Z", "#e9b3a6", 0); P("M31.6,6.2 L30.8,8.8 L33.8,6.4Z", "#e9b3a6", 0);
    P("M8,-3.2 Q13,-4.6 18,-3 Q22,-4.6 26,-3.2 L32,-2.2 Q34.8,0 32,2.2 L26,3.2 Q22,4.6 18,3 Q13,4.6 8,3.2Z", C.mane, 1.5);   // mane and forelock
    // the body: a round rump behind, a broad chest in front, coat marks clipped inside it
    P(BODY_D, C.body, 2.1);
    if (C.kind) {
      c.save(); c.clip(new Path2D(BODY_D));
      if (C.kind === "paint") { E(-11, -7, 8, 5.6, DARK, 0); E(-13, 7.6, 7, 4.4, DARK, 0); E(9, 7.6, 6, 4, DARK, 0); }
      else for (const [x, y] of [[-16, -4], [-12, 1.5], [-8, -6], [-15, 5], [-5, 4.6], [-10, 7], [-13, -.8], [-3, -2], [3, 6.2], [2, -6.4], [-17.5, 1], [6, -4.4], [-7, 1.2]]) N(x, y, 2.3, "#2b1c15");
      c.restore();
    }
    P(BODY_D, "none", 2.1);
    // a shoulder line and a hip line: a chest and a rump
    Ln("M8.6,-8.4 Q11.4,0 8.6,8.4", C.shade, 1.3); Ln("M-11.6,-7.4 Q-14.6,0 -11.6,7.4", C.shade, 1.3);
    R(-7.2, -6.2, 12.6, 12.4, 3, C.blanket, 1.6);                        // the saddle blanket, a bold colour, with a cream edge
    R(-5.4, -4.2, 9, 8.4, 2, "none", 0.9, "#f6ead0");
    R(-4.2, -3.4, 6.6, 6.8, 2.6, "#8b5a36", 1.3); N(-.9, 0, 1.2, "#6b4326");
    return cv;
  }
  const SPRITES = {};
  const horseSprite = (coat) => SPRITES[coat] || (SPRITES[coat] = bakeHorse(coat));
  Object.keys(COATS).forEach(horseSprite);       // baked at load, so the first frame already has them
  // stamp a horse at (0, 0), facing right, its body centre on the origin; s = size (0.61 is a pony)
  const FAT = 1.22;   // the body is drawn a bit wider than it is long, so it reads as a chunky horse at phone size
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
    ctx.beginPath(); ctx.ellipse(1 + hop * 1.5, 2 + hop * 2, v.axis === "h" ? L / 2 - 8 : W / 2 - 7, v.axis === "h" ? W / 2 - 7 : L / 2 - 8, 0, 0, Math.PI * 2); ctx.fill();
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

  // a speech bubble over a horse: "stopped" (two bars), "waiting" (getting impatient) or a queue of dots
  // tail: "d" (default, points down), "l" (points left) or "r" (points right)
  function bubble(ctx, x, y, kind, t, tail) {
    ctx.save();
    ctx.translate(x, y);
    if (kind === "waiting") ctx.rotate(Math.sin(t * 30) * 0.12);
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2);
    if (tail === "r") { ctx.moveTo(7.5, -3); ctx.lineTo(13, 0); ctx.lineTo(7.5, 3); }
    else if (tail === "l") { ctx.moveTo(-7.5, -3); ctx.lineTo(-13, 0); ctx.lineTo(-7.5, 3); }
    else { ctx.moveTo(-3, 7.5); ctx.lineTo(0, 13); ctx.lineTo(3, 7.5); }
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
  // where a horse's bubble goes, pointing at its HEAD (the front of its run): centred over the head when it runs
  // left or right, to the left of the head (tail pointing right) going down, to the right (tail pointing left) going up
  function bubbleAt(v, W, H) {
    const kd = KINDS[v.kind], hl = (v.L || kd.L) / 2, hwid = kd.W / 2;
    let x, y, tail;
    if (v.axis === "h") { x = v.x + v.dir * hl * 0.62; y = v.y - hwid - 22; tail = "d"; }
    else {
      y = v.y + v.dir * hl * 0.6;
      if (v.dir > 0) { x = v.x - hwid - 16; tail = "r"; } else { x = v.x + hwid + 16; tail = "l"; }
    }
    return { x: Math.max(16, Math.min(W - 16, x)), y: Math.max(BAND + 16, Math.min(H - 16, y)), tail };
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
    ctx.fillStyle = "#b2dcf0"; ctx.fillRect(0, 0, W, BAND);
    ctx.fillStyle = "#d8eef2"; ctx.fillRect(0, BAND - 20, W, 20);
    ctx.beginPath(); ctx.arc(W * 0.8, BAND - 8, 15, 0, Math.PI * 2); shape(ctx, "#f8d780", 2);
    ctx.beginPath(); ctx.moveTo(0, BAND); ctx.lineTo(0, BAND - 14); ctx.lineTo(W * 0.14, BAND - 20); ctx.lineTo(W * 0.3, BAND - 12); ctx.lineTo(W * 0.52, BAND - 22);
    ctx.lineTo(W * 0.74, BAND - 13); ctx.lineTo(W * 0.92, BAND - 19); ctx.lineTo(W, BAND - 11); ctx.lineTo(W, BAND); ctx.closePath(); ctx.fillStyle = "#f6cda8"; ctx.fill();
    const mesa = (x0, w, h) => {
      const top = BAND - h;
      ctx.beginPath(); ctx.moveTo(x0, BAND); ctx.lineTo(x0 + w * 0.06, top + 10); ctx.lineTo(x0 + w * 0.14, top + 3); ctx.lineTo(x0 + w * 0.2, top); ctx.lineTo(x0 + w * 0.8, top);
      ctx.lineTo(x0 + w * 0.88, top + 6); ctx.lineTo(x0 + w * 0.95, top + 12); ctx.lineTo(x0 + w, BAND); ctx.closePath();
      ctx.save(); shape(ctx, "#ec8f5f", 2.2); ctx.clip();
      ctx.fillStyle = "#d9794c"; ctx.fillRect(x0 + w * 0.66, top, w, h);
      ctx.strokeStyle = "#d16937"; ctx.lineWidth = 1.5;
      for (const f of [0.36, 0.62, 0.84]) { ctx.beginPath(); ctx.moveTo(x0, top + h * f); ctx.lineTo(x0 + w, top + h * f); ctx.stroke(); }
      ctx.restore();
    };
    mesa(W * 0.01, W * 0.3, 40); mesa(W * 0.62, W * 0.34, 46); mesa(W * 0.38, W * 0.13, 22);
    ctx.fillStyle = "#f3deaa"; ctx.fillRect(0, BAND - 3, W, 3);
    ctx.strokeStyle = O; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, BAND); ctx.lineTo(W, BAND); ctx.stroke();
  }
  // the ranch gate over the top of an up-and-down trail: cx = the trail's centre, half = how far the posts stand out
  function gate(ctx, cx, half) {
    const yb = BAND + 4, wood = "#cc935a", woodD = "#b37234", woodL = "#e4af75";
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
    box(ctx, cx - 25, yb - 41, 50, 19, 4, "#fdf0d1", 2);
    ctx.fillStyle = "#e14435"; ctx.font = "600 13px Fredoka, 'Trebuchet MS', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("RANCH", cx, yb - 31);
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
      shape(ctx, "#fefaf4", 1.8);
    }
    ctx.restore();
  }

  // ---------- the ranch around the trails: js/ranch.js draws it, baked once into the ground picture ----------
  const RANCH = window.RANCH({ O, PAL, BAND, oval, dot, shape, rr, poly, box, line });
  const scenery = (ctx, W, H, isAnyRoad) => RANCH.scenery(ctx, W, H, isAnyRoad, skyBand);
  const sceneryLots = () => RANCH.lots();

  // the title plate ornament and the tab icon: a little cowboy hat
  const hatSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 40"><g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M10 26 Q9 12 16 9 Q22 13 28 9 Q35 12 34 26Z" fill="#f05444"/><path d="M10.6 22.4 Q22 25.6 33.4 22.4 L33.8 26 Q22 29 10.2 26Z" fill="#fdf0d1" stroke-width="1.6"/>` +
    `<path d="M3 27 Q2 22 8 24 Q22 31 36 24 Q42 22 41 27 Q41 33 22 33 Q3 33 3 27Z" fill="#f7bf5f"/></g>` +
    `<path d="M16 12.5 Q17 16 16.4 19" fill="none" stroke="#e0391d" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  const ornament = () => `<span class="orn-car">${hatSvg}</span>`;
  const favicon = () => "data:image/svg+xml," + encodeURIComponent(hatSvg);

  return { NAME, TAGLINE, PAL, KINDS, BAND, colourFor, dress, topOf, lengthOn, vehicle, bubble, bubbleAt, bonk, star, scenery, sceneryLots, gate, clouds, ornament, favicon, rr, shape, stampHorse, horseSprite };
})();
