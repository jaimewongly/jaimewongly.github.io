// Beep Beep Crossing: the name and all the PLACEHOLDER art live here, so a real theme can drop in later
// by replacing this one file (and the colour variables at the top of css/style.css).
// House rules: flat fills, the warm-brown outline #7a4e32, round joins, dot eyes, pink cheeks,
// no gradients, gloss or blur. Everything is drawn on the canvas in world units.
//
// The view is three-quarter: we look down at the town at an angle, so every vehicle shows its roof
// AND the side facing us (sideways traffic shows its side and wheels, traffic coming towards us
// shows its face, traffic driving away shows its back).
window.THEME = (() => {
  "use strict";
  const NAME = "Beep Beep Crossing";
  const TAGLINE = "a busy-crossing traffic puzzle";

  const O = "#7a4e32";
  const PAL = {
    // Garden greens (Jaime picked option A): soft Carrot Patch grass, lavender-grey road, a pale footpath, a mellow centre line
    grass: "#b6e29c", grassDot: "#a3d68a", flower: "#f6a6bd", flowerMid: "#ffd76e", walk: "#fff1c9", centre: "#f6d06a",
    road: "#c8c4d8", roadEdge: "#b3aec6", dash: "#fffaf3", zebra: "#fffaf3",
    glass: "#cfeaf7", cheek: "#ffb0c0", tail: "#ff8f8f", wheel: "#6b5647", hub: "#e8dccf",
    bubble: "#fffaf3", stop: "#ff8f8f", wait: "#ffd45e", star: "#ffd45e",
    // vehicle paint (Bright toy box): each new vehicle picks one from its list
    cars: ["#ff4f4f", "#2f8cff", "#8a5cff", "#ff5fa2", "#ff8a1f", "#3cc45a"],
    vans: ["#2f8cff", "#ff4f4f", "#8a5cff", "#3cc45a"],
    bus: "#ff9a1f", taxi: "#ffd000", taxiSign: "#fffaf3",
    monsters: ["#ff4f4f", "#8a5cff", "#2f8cff", "#ff5fa2"],
    trims: ["#ffd000", "#fffaf3", "#ffd000"], trim: "#ffd000",
    // kept for the help pictures
    van: "#2f8cff", truck: "#8a5cff",
    cone: "#ff9f6b", coneBand: "#fffaf3", newLane: "#ffe27a",
  };

  // vehicle kinds: length and width on the road, how tall the body is, speed share, how often
  const KINDS = {
    car: { L: 46, W: 26, speed: 1, weight: 53 },
    taxi: { L: 46, W: 26, speed: 1.06, weight: 9 },
    van: { L: 56, W: 28, speed: 0.92, weight: 18 },
    bus: { L: 80, W: 30, speed: 0.82, weight: 12 },
    // the monster truck: a pickup on massive wheels. Big, slow, heavy to stop, and it bounces
    monster: { L: 58, W: 32, speed: 0.72, weight: 8, heavy: true },
  };
  const LAMP = "#fff3b0";
  const pickFrom = (list, r) => list[Math.floor(r * list.length) % list.length];
  const colourFor = (kind, r) => kind === "van" ? pickFrom(PAL.vans, r) : kind === "bus" ? PAL.bus : kind === "taxi" ? PAL.taxi
    : kind === "monster" ? pickFrom(PAL.monsters, r) : pickFrom(PAL.cars, r);
  // paint and body for a new vehicle
  const dress = (kind, rnd = Math.random) => ({
    colour: colourFor(kind, rnd()),
    trim: kind === "monster" ? pickFrom(PAL.trims, rnd()) : kind === "van" ? pickFrom(["#fffaf3", "#ffd23f", "#ff8fb4"], rnd()) : PAL.trim,
    style: kind === "monster" ? "pickup" : "",
  });

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function shape(ctx, fill, lw = 2.2) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = O; ctx.stroke(); }
  function dot(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
  function oval(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
  function wheel(ctx, x, y, r) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); shape(ctx, PAL.wheel, 2);
    dot(ctx, x, y, r * 0.38, PAL.hub);
  }
  // a mouth: a small smile, or a little "o" when worried
  function face(ctx, x, y, s, mood, eyeGap) {
    const g = eyeGap || 6 * s;
    if (mood === "dizzy") {
      ctx.lineWidth = 1.6; ctx.strokeStyle = O; ctx.lineCap = "round";
      for (const ex of [x - g, x + g]) { ctx.beginPath(); ctx.moveTo(ex - 2.2 * s, y - 1.6 * s); ctx.lineTo(ex + 0.6 * s, y); ctx.lineTo(ex - 2.2 * s, y + 1.6 * s); ctx.stroke(); }
    } else if (mood === "sleepy") {
      ctx.lineWidth = 1.6; ctx.strokeStyle = O; ctx.lineCap = "round";
      for (const ex of [x - g, x + g]) { ctx.beginPath(); ctx.arc(ex, y - 0.6 * s, 2 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    } else {
      dot(ctx, x - g, y, 1.9 * s, O); dot(ctx, x + g, y, 1.9 * s, O);
    }
    oval(ctx, x - g - 2.6 * s, y + 3.2 * s, 2.2 * s, 1.4 * s, PAL.cheek);
    oval(ctx, x + g + 2.6 * s, y + 3.2 * s, 2.2 * s, 1.4 * s, PAL.cheek);
    ctx.lineWidth = 1.5; ctx.strokeStyle = O; ctx.lineCap = "round";
    ctx.beginPath();
    if (mood === "worried" || mood === "dizzy") ctx.arc(x, y + 4 * s, 1.3 * s, 0, Math.PI * 2);
    else ctx.arc(x, y + 2.6 * s, 2 * s, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // ---------- vehicles: flat and chunky, like toys ----------
  // Sideways traffic is a straight side view (facing right, flipped for leftwards); up-and-down traffic is a
  // straight front view (coming at you) or back view (driving away). Every drawing stands on the near edge of
  // the vehicle's footprint, at (0, 0), and rises upwards.
  function poly(ctx, pts, r) {
    const n = pts.length, a = pts[n - 1], b = pts[0];
    ctx.beginPath(); ctx.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; ctx.arcTo(p[0], p[1], q[0], q[1], r); }
    ctx.closePath();
  }
  const box = (ctx, x, y, w, h, r, fill, lw) => { rr(ctx, x, y, w, h, r); shape(ctx, fill, lw); };
  const glass = (ctx, pts) => { poly(ctx, pts, 2.4); shape(ctx, PAL.glass, 1.8); };
  function bigWheel(ctx, x, y, r) {
    ctx.fillStyle = PAL.wheel; ctx.strokeStyle = O; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {                       // chunky tread blocks round the rim
      const a = i * Math.PI / 6;
      ctx.save(); ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.rotate(a); rr(ctx, -2.2, -3, 4.4, 6, 1.5); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = PAL.wheel; ctx.fill(); ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, Math.PI * 2); shape(ctx, PAL.hub, 1.8);
    dot(ctx, x, y, r * 0.13, O);
  }
  function spring(ctx, x, y0, y1, w) {
    ctx.lineWidth = 2.4; ctx.strokeStyle = O; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    for (let i = 0; i <= 6; i++) ctx.lineTo(x + (i % 2 ? w : -w), y0 + (y1 - y0) * i / 6);
    ctx.stroke();
  }

  // side views ------------------------------------------------------------
  function carSide(ctx, v, taxi) {
    if (taxi) {                                          // the roof sign
      box(ctx, -8.5, -41, 17, 7, 2.5, PAL.taxiSign, 1.8);
      ctx.fillStyle = O; ctx.font = "800 5px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText("TAXI", 0, -35.9);
    }
    poly(ctx, [[-23, -5], [-23, -17], [-21, -21], [-14, -23], [-9, -35], [9, -35], [14, -23], [21, -21], [23, -17], [23, -5]], 6); shape(ctx, v.colour, 2.4);
    glass(ctx, [[-11.5, -24], [-7.5, -32], [-1.5, -32], [-1.5, -24]]);
    glass(ctx, [[1.5, -24], [1.5, -32], [7.5, -32], [11.5, -24]]);
    if (taxi) for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? PAL.taxiSign : O; ctx.fillRect(-19 + i * 3.4, -19, 3.4, 3); }
    face(ctx, 18, -16.5, 0.8, v.mood, 2.6);
    box(ctx, 19, -10, 4, 3.2, 1.4, LAMP, 1.4);
    box(ctx, -23, -11, 3, 3.2, 1.2, PAL.tail, 1.2);
    wheel(ctx, -12, -6, 7); wheel(ctx, 12, -6, 7);
  }
  function vanSide(ctx, v) {
    poly(ctx, [[-28, -5], [-28, -38], [8, -38], [19, -27], [27, -24], [28, -5]], 7); shape(ctx, v.colour, 2.4);
    box(ctx, -24, -33, 12, 10, 2.5, PAL.glass, 1.8); box(ctx, -9, -33, 11, 10, 2.5, PAL.glass, 1.8);
    glass(ctx, [[7, -33], [9, -33], [16, -26], [7, -26]]);
    box(ctx, -26, -19, 52, 4, 1.5, v.trim, 1.4);
    ctx.lineWidth = 1.4; ctx.strokeStyle = O; ctx.beginPath(); ctx.moveTo(4.5, -36); ctx.lineTo(4.5, -8); ctx.stroke();
    face(ctx, 18, -23.5, 0.8, v.mood, 3);
    box(ctx, 23, -11, 4, 3.5, 1.4, LAMP, 1.4);
    wheel(ctx, -16, -6, 7.5); wheel(ctx, 15, -6, 7.5);
  }
  function busSide(ctx, v) {
    poly(ctx, [[-40, -5], [-40, -42], [34, -42], [40, -36], [40, -5]], 8); shape(ctx, v.colour, 2.4);
    for (let x = -35; x < 16; x += 12) box(ctx, x, -36, 9, 10, 2.5, PAL.glass, 1.8);
    box(ctx, 27, -36, 9, 10, 2.5, PAL.glass, 1.8);
    ctx.lineWidth = 1.6; ctx.strokeStyle = O; ctx.beginPath(); ctx.moveTo(24.5, -36); ctx.lineTo(24.5, -8); ctx.stroke();
    ctx.fillStyle = PAL.walk; ctx.fillRect(-37, -22, 58, 3.5);
    face(ctx, 33, -17, 0.85, v.mood, 3);
    wheel(ctx, -26, -6, 8); wheel(ctx, 20, -6, 8);
  }
  function monsterSide(ctx, v, bob) {
    const R = 15;
    ctx.lineWidth = 3.4; ctx.strokeStyle = O; ctx.lineCap = "round";
    for (const x of [-16, 16]) { ctx.beginPath(); ctx.moveTo(x, -R); ctx.lineTo(x * 0.75, -28 + bob); ctx.stroke(); }
    for (const x of [-7, 7]) spring(ctx, x, -R + 2, -27 + bob, 2.8);
    ctx.save(); ctx.translate(0, bob);
    poly(ctx, [[-29, -27], [-29, -41], [-6, -41], [-4, -54], [10, -54], [15, -42], [27, -40], [29, -34], [29, -27]], 5); shape(ctx, v.colour, 2.4);
    ctx.lineWidth = 2; ctx.strokeStyle = O; ctx.beginPath(); ctx.moveTo(-27, -37); ctx.lineTo(-8, -37); ctx.stroke();   // the bed's top rail
    glass(ctx, [[-2, -43], [-1, -50], [8, -50], [12, -43]]);
    box(ctx, -27, -32, 54, 3.5, 1.4, v.trim, 1.2);
    face(ctx, 21, -36.5, 0.8, v.mood, 3);
    box(ctx, 27, -31, 4.5, 4, 1.4, PAL.roadEdge, 1.4);                 // bumper
    ctx.restore();
    bigWheel(ctx, -16, -R, R); bigWheel(ctx, 16, -R, R);
  }

  // front and back views --------------------------------------------------
  const FRONT = {
    car: { hw: 13, rw: 9, belt: -18, roof: -36 },
    taxi: { hw: 13, rw: 9, belt: -18, roof: -36, sign: true },
    van: { hw: 14, rw: 12, belt: -26, roof: -44 },
    bus: { hw: 15, rw: 14, belt: -28, roof: -48, stripe: true },
    pickup: { hw: 12, rw: 8, belt: -42, roof: -56, base: -24, bar: true },
  };
  function straight(ctx, v, front, bob) {
    const f = FRONT[v.kind === "monster" ? v.style || "pickup" : v.kind];
    const { hw, rw, belt, roof } = f, base = f.base || -4, mon = v.kind === "monster";
    if (mon) {
      // the frame: an axle between the wheels and two chunky springs holding the body up (no centre post)
      const R = 13;
      for (const s of [-1, 1]) { box(ctx, s * (hw + 7) - 6, -2 * R, 12, 2 * R, 5, PAL.wheel, 2.2); ctx.fillStyle = "#4f3f33"; for (let y = -2 * R + 5; y < -3; y += 5) ctx.fillRect(s * (hw + 7) - 4.5, y, 9, 2); }
      ctx.lineWidth = 2.4; ctx.strokeStyle = O; ctx.beginPath(); ctx.moveTo(-hw - 1, -R); ctx.lineTo(hw + 1, -R); ctx.stroke();
      for (const s of [-1, 1]) spring(ctx, s * (hw - 4), -R - 2, base + bob + 1, 2.8);
    } else {
      for (const s of [-1, 1]) box(ctx, s * (hw - 4) - 4.5, -9, 9, 10, 3, PAL.wheel, 2);
    }
    ctx.save(); ctx.translate(0, mon ? bob : 0);
    if (f.sign) { box(ctx, -8.5, roof - 6, 17, 7, 2.5, PAL.taxiSign, 1.8); ctx.fillStyle = O; ctx.font = "800 5px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText("TAXI", 0, roof - 0.9); }
    if (f.bar) { box(ctx, -rw + 1, roof - 5, 2 * rw - 2, 6, 2.5, PAL.wheel, 1.8); for (const s of [-1, 0, 1]) dot(ctx, s * (rw - 4) * 0.8, roof - 2, 1.6, LAMP); }
    poly(ctx, [[-hw, base], [-hw, belt + 2], [-rw, roof], [rw, roof], [hw, belt + 2], [hw, base]], 6); shape(ctx, v.colour, 2.4);
    if (f.stripe) { ctx.fillStyle = PAL.walk; ctx.fillRect(-hw + 2, belt - 1, 2 * hw - 4, 3); }
    if (mon) box(ctx, -hw + 1.5, base - 5, 2 * hw - 3, 3, 1.2, v.trim, 1.2);
    const gy = roof + 4, gh = belt - roof - 6, mid = mon ? belt + 4 : base - 10;
    if (front) {
      glass(ctx, [[-rw + 3, gy], [rw - 3, gy], [rw + (hw - rw) * 0.6 - 3, gy + gh], [-rw - (hw - rw) * 0.6 + 3, gy + gh]]);
      face(ctx, 0, mid, 0.8, v.mood, 3.2);
      if (!mon) for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * (hw - 3.2), base - 3.2, 1.9, 0, Math.PI * 2); shape(ctx, LAMP, 1.3); }
    } else {
      box(ctx, -rw + 3.5, gy, 2 * rw - 7, gh * 0.8, 2.5, PAL.glass, 1.8);
      for (const s of [-1, 1]) box(ctx, s * (hw - 4) - 2.5, mid - 2, 5, 6, 1.8, v.braking ? PAL.tail : "#ffd6da", 1.4);
      box(ctx, -5, mon ? mid + 2 : mid + 4.5, 10, 4.5, 1.5, PAL.walk, 1.4);
    }
    ctx.restore();
  }

  // how tall each look is drawn: side views above the near side, front and back views above the near end
  const LOOK = { car: { side: 35, face: 37 }, taxi: { side: 41, face: 43 }, van: { side: 38, face: 45 }, bus: { side: 42, face: 49 }, monster: { side: 57, face: 62 } };
  // how long a vehicle is on the road: up-and-down traffic is only as long as its front or back view is tall
  const lengthOn = (kind, axis) => axis === "v" ? Math.min(KINDS[kind].L, LOOK[kind].face + 4) : KINDS[kind].L;
  function topOf(v) {
    const k = KINDS[v.kind], l = LOOK[v.kind];
    return v.axis === "h" ? v.y + k.W / 2 - l.side : v.y + (v.L || lengthOn(v.kind, "v")) / 2 - l.face;
  }

  // Draw one vehicle. v: { kind, style, axis "h"|"v", dir 1|-1, x, y (footprint centre), colour, trim, mood, braking }
  function vehicle(ctx, v, t) {
    const k = KINDS[v.kind], L = v.L || lengthOn(v.kind, v.axis), W = k.W, mon = v.kind === "monster";
    if (!v.trim) v.trim = PAL.trim;
    const bob = mon ? -Math.abs(Math.sin(t * 9 + (v.id || 0))) * 2.2 * (v.speed > 5 ? 1 : 0.2) : 0;
    ctx.save();
    ctx.translate(v.x, v.y);
    // a small soft shadow right under the wheels
    const half = v.axis === "h" ? L / 2 + (mon ? 4 : 1) : W / 2 + (mon ? 12 : 3);
    ctx.fillStyle = "rgba(60,40,90,.13)";
    ctx.beginPath(); ctx.ellipse(0, (v.axis === "h" ? W : L) / 2 + 0.5, half, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    if (v.rush && v.speed > 60) whoosh(ctx, v, L, W, t);
    if (v.axis === "h") {
      ctx.translate(0, W / 2);
      if (v.dir < 0) ctx.scale(-1, 1);
      if (v.kind === "car" || v.kind === "taxi") carSide(ctx, v, v.kind === "taxi");
      else if (v.kind === "van") vanSide(ctx, v);
      else if (v.kind === "bus") busSide(ctx, v);
      else monsterSide(ctx, v, bob);
    } else {
      ctx.translate(0, L / 2);
      straight(ctx, v, v.dir > 0, bob);
    }
    ctx.restore();
  }

  // a rushed vehicle: three short speed lines streaming out behind it
  // a little traffic cone standing on the ground point (x, y), drawn upright for the three-quarter view
  function cone(ctx, x, y, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    oval(ctx, x, y, 8, 3.2, PAL.roadEdge);
    ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x - 1.6, y - 15); ctx.lineTo(x + 1.6, y - 15); ctx.lineTo(x + 6, y); ctx.closePath();
    shape(ctx, PAL.cone, 1.8);
    ctx.fillStyle = PAL.coneBand; ctx.fillRect(x - 3.6, y - 8.6, 7.2, 3);
    ctx.restore();
  }
  function whoosh(ctx, v, L, W, t) {
    ctx.save();
    ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.globalAlpha = 0.55;
    const wob = Math.sin(t * 40) * 2, l = LOOK[v.kind];
    for (let i = 0; i < 3; i++) {
      const len = 10 + (i === 1 ? 6 : 0) + wob;
      ctx.beginPath();
      if (v.axis === "h") {
        const x0 = -v.dir * (L / 2 + 5), y0 = W / 2 - l.side * (0.22 + 0.26 * i);
        ctx.moveTo(x0, y0); ctx.lineTo(x0 - v.dir * len, y0);
      } else {
        const x0 = (i - 1) * W * 0.32, y0 = v.dir > 0 ? L / 2 - l.face - 4 : L / 2 + 4;
        ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 - v.dir * len);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // a speech bubble over a vehicle: "stopped" (two bars), "waiting" (getting impatient) or a crash star
  function bubble(ctx, x, y, kind, t, fill) {
    ctx.save();
    ctx.translate(x, y);
    if (kind === "waiting") ctx.rotate(Math.sin(t * 30) * 0.12);
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.moveTo(-3, 7.5); ctx.lineTo(0, 13); ctx.lineTo(3, 7.5);
    ctx.fillStyle = kind === "waiting" ? PAL.wait : PAL.bubble; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = O; ctx.lineJoin = "round"; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fillStyle = kind === "waiting" ? PAL.wait : PAL.bubble; ctx.fill();
    if (kind === "queue") {
      // politely waiting for a turn: three little dots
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
  // a soft cartoon puff where two vehicles bumped
  function bonk(ctx, x, y, t) {
    const s = 1 + Math.min(1, t * 4) * 0.4;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath();
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; ctx.arc(Math.cos(a) * 14, Math.sin(a) * 11, 8, 0, Math.PI * 2); }
    ctx.fillStyle = "#fffaf3"; ctx.fill();
    ctx.restore();
    for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; star(ctx, x + Math.cos(a) * 26, y - 30 + Math.sin(a) * 8, 7, a, PAL.star); }
  }

  // ---------- the town around the roads (art pass, 2026-12-24) ----------
  // Little front-view cottages, a shop, trees, ponds, flower beds and benches fill the grass, all placed from a
  // seed so they stay put. Every drawing stands on its ground point (0, 0) and rises upwards, like the vehicles.
  // No paths or lanes: doors open straight onto the grass (Jaime).
  const TOWN = { roofs: ["#f4705a", "#5cb9ea", "#ffc93c", "#6fd0a8"], wall: "#fffaf3", wall2: "#fff1cf", wood: "#c98f5e", trunk: "#a9744f",
    leaf: ["#5fc27e", "#7fd08a", "#6cc98a"], leafLite: "#a4e6b0", water: "#bfe6f8", pad: "#8fe0a4", soil: "#b98a5e", petals: ["#f4705a", "#ffc93c", "#ffb0c0", "#fffaf3"],
    awning: "#6fd0a8", shade: "#a3d68a" };
  const ground = (ctx, w) => oval(ctx, 0, 0, w, w * 0.24, TOWN.shade);
  function ovalLine(ctx, x, y, rx, ry, fill, lw = 2.2) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); shape(ctx, fill, lw); }
  function flower(ctx, x, y, col, r = 2.6) {
    for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2 - Math.PI / 2; dot(ctx, x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3, r, col); }
    dot(ctx, x, y, r * 0.85, PAL.flowerMid);
  }
  const TOWN_ART = {
    // a tree from the house tree set (../house/js/trees.js, glow-up 2026-12-25: no more lollipops): oaks, pines,
    // poplars, apple, blossom and birch trees, picked from the lot's seed so each stays the same; 30 wide, 44 tall
    tree(ctx, r) {
      ground(ctx, 12);
      ctx.save(); ctx.scale(0.9, 0.9); HOUSE_TREES.draw(ctx, HOUSE_TREES.pick((r * 13.7) % 1), r); ctx.restore();
    },
    // a cottage: 56 wide, 50 tall; the door is centred on the wall
    cottage(ctx, r) {
      const roof = pickFrom(TOWN.roofs, r), cream = (r * 4) % 1 > 0.4;   // homes take the roof colours in turn
      ground(ctx, 27);
      box(ctx, 8, -48, 8, 14, 2, TOWN.wood, 2);                              // chimney, behind the roof
      box(ctx, -21, -27, 42, 27, 4, cream ? TOWN.wall2 : TOWN.wall, 2.2);   // wall
      poly(ctx, [[-28, -25], [0, -49], [28, -25]], 3.5); shape(ctx, roof, 2.2);
      for (let k = -3; k <= 3; k++) dot(ctx, k * 6.6, -24.2, 3.3, roof);       // a scalloped eave
      ctx.beginPath(); ctx.moveTo(-26, -25); ctx.lineTo(26, -25); ctx.lineWidth = 2.2; ctx.strokeStyle = O; ctx.lineCap = "round"; ctx.stroke();
      box(ctx, -5, -16, 10, 16, 5, TOWN.wood, 2); dot(ctx, 2.2, -7.5, 1.1, O);   // door, centred
      box(ctx, -17, -19, 8.5, 8.5, 2.5, PAL.glass, 1.8); box(ctx, 8.5, -19, 8.5, 8.5, 2.5, PAL.glass, 1.8);
    },
    // a corner shop with a scalloped awning: 60 wide, 44 tall
    shop(ctx) {
      ground(ctx, 30);
      box(ctx, -26, -29, 52, 29, 4, TOWN.wall2, 2.2);
      box(ctx, -29, -42, 58, 13, 4, TOWN.wood, 2.2); dot(ctx, 0, -35.5, 3.6, "#ffc93c");
      ctx.beginPath(); ctx.moveTo(-29, -29); ctx.lineTo(29, -29); ctx.lineTo(29, -23);
      for (let k = 0; k < 4; k++) ctx.arc(21.75 - k * 14.5, -23, 7.25, 0, Math.PI, false);
      ctx.closePath(); shape(ctx, TOWN.awning, 2.2);
      box(ctx, -21, -13, 22, 10, 3, PAL.glass, 1.8); box(ctx, 7, -15, 11, 15, 4, "#f4705a", 2);
    },
    // a pond: 64 wide, 36 tall, with two lily pads
    pond(ctx) {
      ovalLine(ctx, 0, -18, 31, 17, TOWN.water);
      ovalLine(ctx, -9, -21, 6.5, 3.8, TOWN.pad, 1.5); ovalLine(ctx, 11, -13, 5.5, 3.2, TOWN.pad, 1.5);
      ctx.strokeStyle = "#fffaf3"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-20, -13); ctx.quadraticCurveTo(-16, -16, -12, -13); ctx.moveTo(4, -25); ctx.quadraticCurveTo(8, -28, 12, -25); ctx.stroke();
      // a lily flower on a pad, and reeds with cattails on the far bank (glow-up 2026-12-25)
      flower(ctx, -9, -22, "#ffd2df", 1.9);
      for (const [x, h, lean] of [[19, 15, 2], [23, 19, -1], [27, 13, 3], [-25, 12, -2], [-21, 16, 1]]) {
        ctx.strokeStyle = "#5fae55"; ctx.lineWidth = 2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x, -21); ctx.quadraticCurveTo(x + lean * 0.4, -21 - h * 0.6, x + lean, -21 - h); ctx.stroke();
        if (h > 14) { ctx.save(); ctx.translate(x + lean * 0.9, -21 - h + 3); ctx.rotate(lean * 0.06); rr(ctx, -2, -4.5, 4, 9, 2); shape(ctx, "#a8693f", 1.4); ctx.restore(); }
      }
      // two stepping stones at the near edge
      ovalLine(ctx, -6, 0.5, 5, 2.4, "#efe6d4", 1.4); ovalLine(ctx, 6, 1, 4.2, 2, "#efe6d4", 1.4);
    },
    // a little flower garden: six planters, 62 wide, 40 tall
    // (glow-up 2026-12-25: one curved bed edged with wood, mixed flowers on leafy stems, not six stamped boxes)
    garden(ctx, r) {
      box(ctx, -31, -30, 62, 30, 12, TOWN.wood, 2.2);                      // the wooden edging
      box(ctx, -27, -27, 54, 22, 9, TOWN.soil, 1.6);                       // the soil
      let q = Math.floor(r * 1000) + 3;
      const rn = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
      const plants = [];
      for (let k = 0; k < 9; k++) plants.push([-22 + k * 5.6 + (rn() - 0.5) * 2, -9 - (k % 2) * 6 - rn() * 3, 9 + rn() * 9, TOWN.petals[Math.floor(rn() * 4)]]);
      plants.sort((a, b) => a[1] - b[1]);
      for (const [x, y, h, col] of plants) {
        ctx.strokeStyle = "#5fae55"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x, y + 4 - h); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x - 2.6, y + 1 - h * 0.4, 3, 1.6, -0.5, 0, Math.PI * 2); ctx.fillStyle = "#7cc06a"; ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + 2.6, y + 2 - h * 0.55, 3, 1.6, 0.5, 0, Math.PI * 2); ctx.fill();
        flower(ctx, x, y + 4 - h, col, 2.4);
      }
    },
    // a low round bush with a couple of blossoms, for the narrow strips between roads: 22 wide, 15 tall
    bush(ctx, r) {
      ground(ctx, 10);
      ctx.save(); ctx.scale(0.92, 0.92); HOUSE_TREES.draw(ctx, "shrub", r); ctx.restore();
    },
    // a park bench: 30 wide, 16 tall
    bench(ctx) {
      ctx.strokeStyle = O; ctx.lineWidth = 2.2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(-10, 0); ctx.moveTo(10, -6); ctx.lineTo(10, 0); ctx.stroke();
      box(ctx, -15, -15, 30, 5, 2.5, TOWN.wood, 2); box(ctx, -15, -9, 30, 5, 2.5, TOWN.wood, 2);
    },
  };
  // half-width and height of each drawing's footprint, used to keep it clear of every road and footpath
  const TOWN_SIZE = { tree: [15, 44], cottage: [29, 52], shop: [31, 46], pond: [33, 38], garden: [33, 42], bench: [17, 18], bush: [11, 15] };

  // ground details: grass tufts, little flowers, and the town. isRoad is true on the open roads and their footpaths.
  // The town is always laid out around the roads a round starts with (isStartRoad), so it is the same every time the
  // ground is drawn. When Busy town opens a new road, whatever stands in its way makes room and everything else stays put.
  // Trees and bushes are also planned for the strips left once every road is open (isAnyRoad); each one shows as soon
  // as the lot it would overlap has gone, and never moves either.
  function scenery(ctx, W, H, isRoad, isStartRoad, isAnyRoad) {
    const clear = isStartRoad || isRoad;
    ctx.fillStyle = PAL.grass; ctx.fillRect(0, 0, W, H);
    let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < (W * H) / 2600; i++) {
      const x = rnd() * W, y = rnd() * H, f = rnd();
      if (isRoad(x, y, 24)) continue;
      if (f < 0.16) flower(ctx, x, y, PAL.flower);
      else {
        ctx.strokeStyle = PAL.grassDot; ctx.lineWidth = 2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x - 1, y - 5); ctx.moveTo(x + 1, y); ctx.lineTo(x + 3, y - 6); ctx.stroke();
      }
    }
    // the town: one lot every 74 units or so, each tried with its pick and then with a tree if the pick does not fit
    s = 23;
    const fits = (kind, x, y) => { const hw = TOWN_SIZE[kind][0] * K, h = TOWN_SIZE[kind][1] * K;
      if (x - hw < 3 || x + hw > W - 3 || y - h < 3 || y > H - 3) return false;
      return offRoad(kind, x, y, clear); };
    const offRoad = (kind, x, y, road, pad = kind === "bush" ? 2 : 5) => { const hw = TOWN_SIZE[kind][0] * K, h = TOWN_SIZE[kind][1] * K;
      for (const dx of [-hw, 0, hw]) for (const dy of [-h, -h / 2, 0]) if (road(x + dx, y + dy + 2, pad)) return false;
      return true; };
    // kinds are dealt in turn (from a seeded start) so every corner gets a mix, with the odd empty lot for breathing room
    const DEAL = ["cottage", "tree", "garden", "tree", "cottage", "pond", "tree", "shop", null, "cottage", "tree", "bench", "tree", "pond", "cottage", "garden", null, "tree"];
    const lots = [], cw = 80, ch = 62, K = 1.2; let homes = 0; let n = Math.floor(rnd() * DEAL.length);
    // a lot is free when its drawing clears the roads and every lot already placed
    const free = (kind, x, y) => fits(kind, x, y) && !lots.some(([k2, x2, y2]) =>
      Math.abs(x - x2) < (TOWN_SIZE[kind][0] + TOWN_SIZE[k2][0]) * K + 4 && Math.abs(y - y2) < Math.max(TOWN_SIZE[kind][1], TOWN_SIZE[k2][1]) * K * 0.86);
    for (let gy = 0; gy < Math.ceil(H / ch); gy++) for (let gx = 0; gx < Math.ceil(W / cw); gx++) {
      const x0 = (gx + 0.5) * cw + (rnd() - 0.5) * 16, y = (gy + 0.9) * ch + (rnd() - 0.5) * 14, r = rnd();
      const kind = DEAL[(n += 5) % DEAL.length];   // 5 and 18 share no factor, so the deal visits every kind
      if (!kind) continue;
      // nudge sideways to find room; if the pick still does not fit, plant a tree there if one does
      let done = false;
      // ponds, shops and benches keep well apart from their own kind; a garden goes in where one would crowd
      const crowded = kind !== "tree" && kind !== "cottage" && lots.some(([k2, x2, y2]) => k2 === kind && Math.hypot(x0 - x2, y - y2) < 300);
      for (const k of crowded ? ["garden", "tree", "bush"] : [kind, "tree", "bush"]) { if (k === "bush" && r < 0.55) break;   // only some of the leftover gaps get a bush
        for (const dx of [0, -12, 12, -24, 24, -36, 36]) if (free(k, x0 + dx, y)) { lots.push([k, x0 + dx, y, k === "cottage" ? (homes++ % 4) / 4 + 0.01 + (r > 0.5 ? 0.12 : 0) : r]); done = true; break; } if (done) break; }
    }
    const apart = (kind, x, y, [k2, x2, y2]) => Math.abs(x - x2) >= (TOWN_SIZE[kind][0] + TOWN_SIZE[k2][0]) * K + 4 || Math.abs(y - y2) >= Math.max(TOWN_SIZE[kind][1], TOWN_SIZE[k2][1], 24) * K * 0.86;
    const standing = lots.filter(([kind, x, y]) => offRoad(kind, x, y, isRoad));   // the rest have made room for a road opened since the round began
    const shown = standing.slice();
    if (isAnyRoad) {
      s = 41;
      const extras = [], inside = (kind, x, y) => { const hw = TOWN_SIZE[kind][0] * K, h = TOWN_SIZE[kind][1] * K; return x - hw >= 3 && x + hw <= W - 3 && y - h >= 3 && y <= H - 3; };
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

  // lighten a hex colour a little (roof tops are a shade lighter than the sides)
  function lighten(hex) {
    const n = parseInt(hex.slice(1), 16), m = (c) => Math.round(c + (255 - c) * 0.38);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((c) => m(c).toString(16).padStart(2, "0")).join("");
  }

  // the title plate ornament and the tab icon: a little car from the side
  const carSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 40"><g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">` +
    `<rect x="7" y="8" width="24" height="12" rx="5" fill="#ffc4ba"/><rect x="4" y="16" width="36" height="14" rx="6" fill="#ff9f8f"/>` +
    `<rect x="10" y="11" width="8" height="6" rx="2" fill="${PAL.glass}" stroke-width="1.6"/><rect x="20" y="11" width="8" height="6" rx="2" fill="${PAL.glass}" stroke-width="1.6"/>` +
    `<circle cx="12" cy="30" r="4.6" fill="${PAL.wheel}" stroke-width="2"/><circle cx="32" cy="30" r="4.6" fill="${PAL.wheel}" stroke-width="2"/></g>` +
    `<circle cx="34" cy="21" r="1.7" fill="${O}"/><ellipse cx="30.8" cy="24.4" rx="2" ry="1.3" fill="${PAL.cheek}"/>` +
    `<path d="M35 23.6a2 2 0 0 0 2.6 .2" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  const ornament = () => `<span class="orn-car">${carSvg}</span>`;
  const favicon = () => "data:image/svg+xml," + encodeURIComponent(carSvg);

  return { NAME, TAGLINE, PAL, KINDS, colourFor, dress, topOf, lengthOn, vehicle, bubble, bonk, star, scenery, ornament, favicon, rr, shape, cone };
})();
