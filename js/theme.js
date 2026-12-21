// Crossroads: the name and all the PLACEHOLDER art live here, so a real theme can drop in later
// by replacing this one file (and the colour variables at the top of css/style.css).
// House rules: flat fills, the warm-brown outline #7a4e32, round joins, dot eyes, pink cheeks,
// no gradients, gloss or blur. Everything is drawn on the canvas in world units.
//
// The view is three-quarter: we look down at the town at an angle, so every vehicle shows its roof
// AND the side facing us (sideways traffic shows its side and wheels, traffic coming towards us
// shows its face, traffic driving away shows its back).
window.THEME = (() => {
  "use strict";
  const NAME = "Crossroads";
  const TAGLINE = "a traffic rush game";

  const O = "#7a4e32";
  const PAL = {
    // Sunny park: bright grass, lavender-grey road, a pale footpath and a sunny centre line
    grass: "#8ee36b", grassDot: "#74d052", flower: "#ff8fb4", flowerMid: "#ffd23f", walk: "#fff1c9", centre: "#ffd23f",
    road: "#c8c4d8", roadEdge: "#b3aec6", dash: "#fffaf3", zebra: "#fffaf3",
    glass: "#cfeaf7", cheek: "#ffb0c0", tail: "#ff8f8f", wheel: "#6b5647", hub: "#e8dccf",
    bubble: "#fffaf3", stop: "#ff8f8f", wait: "#ffd45e", star: "#ffd45e",
    cars: ["#ff9f8f", "#8fc6f0", "#ffd45e", "#8fdc9a", "#c7a6f0", "#ffb8c8"],
    van: "#fff1e2", bus: "#ffad5c", truck: "#7fd3c8", truckTrim: "#ff9fb2",
    cone: "#ff9f6b", coneBand: "#fffaf3", newLane: "#ffe27a",
  };

  // vehicle kinds: length and width on the road, how tall the body is, speed share, how often
  const KINDS = {
    car: { L: 46, W: 26, H: 20, speed: 1, weight: 62 },
    van: { L: 56, W: 28, H: 26, speed: 0.92, weight: 18 },
    bus: { L: 80, W: 30, H: 30, speed: 0.82, weight: 12 },
    // the chunky chibi monster truck: big, slow, heavy to stop, and it bounces as it goes
    monster: { L: 58, W: 32, H: 34, speed: 0.72, weight: 8, heavy: true },
  };
  const colourFor = (kind, r) => kind === "van" ? PAL.van : kind === "bus" ? PAL.bus : kind === "monster" ? PAL.truck : PAL.cars[Math.floor(r * PAL.cars.length)];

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

  // Draw one vehicle. v: { kind, axis "h"|"v", dir 1|-1, x, y (ground centre), colour, mood, bounce, braking }
  function vehicle(ctx, v, t) {
    const k = KINDS[v.kind], L = k.L, W = k.W, mon = v.kind === "monster";
    const lift = mon ? 9 : 0;                                   // monster trucks ride high on big wheels
    const H = k.H - lift;
    const bob = mon ? Math.abs(Math.sin(t * 9 + v.id)) * -2.5 * (v.speed > 5 ? 1 : 0.2) : 0;
    ctx.save();
    ctx.translate(v.x, v.y);
    // flat shadow on the road
    ctx.fillStyle = "rgba(0,0,0,.08)";
    if (v.axis === "h") { rr(ctx, -L / 2, -W / 2 + 2, L, W, 8); ctx.fill(); }
    else { rr(ctx, -W / 2, -L / 2 + 2, W, L, 8); ctx.fill(); }
    if (v.rush && v.speed > 60) whoosh(ctx, v, L, W, H, t);
    if (v.axis === "h") side(ctx, v, k, L, W, H, lift, bob);
    else end(ctx, v, k, L, W, H, lift, bob);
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
  function whoosh(ctx, v, L, W, H, t) {
    ctx.save();
    ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.globalAlpha = 0.55;
    const wob = Math.sin(t * 40) * 2;
    for (let i = 0; i < 3; i++) {
      const len = 10 + (i === 1 ? 6 : 0) + wob;
      ctx.beginPath();
      if (v.axis === "h") {
        const x0 = -v.dir * (L / 2 + 5), y0 = W / 2 - H * 0.25 - i * H * 0.3;
        ctx.moveTo(x0, y0); ctx.lineTo(x0 - v.dir * len, y0);
      } else {
        const y0 = -v.dir * (L / 2 + 5) - H * 0.4, x0 = (i - 1) * W * 0.32;
        ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 - v.dir * len);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // sideways traffic: we see the roof and the near side, with wheels and a face at the front
  function side(ctx, v, k, L, W, H, lift, bob) {
    const mon = v.kind === "monster", bus = v.kind === "bus";
    if (v.dir < 0) ctx.scale(-1, 1);                       // drawn facing right, flipped for leftwards
    const yNear = W / 2, ySide = yNear - H - lift + bob;   // near edge on the ground, top of the side panel
    const roofTop = ySide - W * 0.55;                        // the roof, seen from above at an angle
    const wr = mon ? 10.5 : bus ? 6 : 5.5;
    if (mon) {
      // big wheels first, the body sits on top of them
      wheel(ctx, -L / 2 + 13, yNear - wr + 1, wr); wheel(ctx, L / 2 - 13, yNear - wr + 1, wr);
      ctx.lineWidth = 2.2; ctx.strokeStyle = O;
      ctx.beginPath(); ctx.moveTo(-L / 2 + 13, yNear - wr); ctx.lineTo(-L / 2 + 17, ySide + H - 2); ctx.moveTo(L / 2 - 13, yNear - wr); ctx.lineTo(L / 2 - 17, ySide + H - 2); ctx.stroke();
    }
    // roof
    const cab = bus ? 0 : mon ? 0.16 : v.kind === "van" ? 0.08 : 0.2;   // cars have a hood in front of the cabin
    rr(ctx, -L / 2 + 2, roofTop, L * (1 - cab) - 4, W * 0.55 + 6, 7); shape(ctx, lighten(v.colour));
    if (cab) { rr(ctx, L / 2 - L * cab - 6, ySide - W * 0.3, L * cab + 4, W * 0.3 + 6, 6); shape(ctx, lighten(v.colour)); }
    // side panel
    const sideH = H;
    rr(ctx, -L / 2, ySide, L, sideH, 7); shape(ctx, v.colour);
    // windows
    ctx.lineWidth = 1.8;
    if (bus) {
      for (let x = -L / 2 + 8; x < L / 2 - 18; x += 14) { rr(ctx, x, ySide + 4, 10, 9, 3); shape(ctx, PAL.glass, 1.6); }
    } else {
      const wx = -L / 2 + 6, ww = L * (1 - cab) - 18;
      rr(ctx, wx, ySide + 3.5, ww * 0.48, H * 0.38, 3); shape(ctx, PAL.glass, 1.6);
      rr(ctx, wx + ww * 0.54, ySide + 3.5, ww * 0.46, H * 0.38, 3); shape(ctx, PAL.glass, 1.6);
    }
    if (mon) { ctx.fillStyle = PAL.truckTrim; ctx.fillRect(-L / 2 + 3, ySide + H - 7, L - 6, 3.5); }
    // face at the front of the side panel
    const fx = L / 2 - (bus ? 10 : 9), fy = ySide + H * (bus ? 0.62 : 0.66);
    sideFace(ctx, fx, fy, v.mood);
    // brake light at the back
    if (v.braking) { rr(ctx, -L / 2 - 1, ySide + H * 0.5, 4, 5, 1.5); shape(ctx, PAL.tail, 1.4); }
    if (!mon) { wheel(ctx, -L / 2 + 11, yNear - 1, wr); wheel(ctx, L / 2 - 11, yNear - 1, wr); }
  }
  // a face seen from the side: one dot eye, a cheek and a little smile
  function sideFace(ctx, x, y, mood) {
    if (mood === "dizzy") {
      ctx.lineWidth = 1.6; ctx.strokeStyle = O; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x - 2.2, y - 3); ctx.lineTo(x + 0.6, y - 1.4); ctx.lineTo(x - 2.2, y + 0.2); ctx.stroke();
    } else dot(ctx, x, y - 1.4, 1.9, O);
    oval(ctx, x - 3.4, y + 2.2, 2.2, 1.4, PAL.cheek);
    ctx.lineWidth = 1.5; ctx.strokeStyle = O; ctx.lineCap = "round";
    ctx.beginPath();
    if (mood === "worried" || mood === "dizzy") ctx.arc(x + 2.6, y + 3, 1.2, 0, Math.PI * 2);
    else ctx.arc(x + 2.2, y + 1.6, 1.9, 0.1 * Math.PI, 0.75 * Math.PI);
    ctx.stroke();
  }

  // traffic going up or down: we see the roof, and the face (coming towards us) or the back (driving away)
  function end(ctx, v, k, L, W, H, lift, bob) {
    const mon = v.kind === "monster", bus = v.kind === "bus", toUs = v.dir > 0;
    const yNear = L / 2, yFace = yNear - H - lift + bob;
    const roofTop = -L / 2 - H - lift + bob;
    if (mon) {
      for (const sx of [-1, 1]) { rr(ctx, sx * (W / 2 + 1) - 5, yNear - 20, 10, 20, 4); shape(ctx, PAL.wheel, 2); }
      for (const sx of [-1, 1]) { rr(ctx, sx * (W / 2 + 1) - 5, -L / 2 + 4, 10, 18, 4); shape(ctx, PAL.wheel, 2); }
    }
    // roof: the length of the vehicle, seen from above
    rr(ctx, -W / 2, roofTop, W, yFace - roofTop + 6, 8); shape(ctx, lighten(v.colour));
    // windscreen on the roof, at the front
    if (!bus) {
      const wy = toUs ? yFace - 13 : roofTop + 5;
      rr(ctx, -W / 2 + 4, wy, W - 8, 8, 3); shape(ctx, PAL.glass, 1.6);
    } else {
      for (let y = roofTop + 6; y < yFace - 10; y += 14) { rr(ctx, -W / 2 + 4, y, W - 8, 8, 3); shape(ctx, PAL.glass, 1.6); }
    }
    // the near end: a face, or the back with tail lights
    rr(ctx, -W / 2, yFace, W, H, 7); shape(ctx, v.colour);
    if (mon) { ctx.fillStyle = PAL.truckTrim; ctx.fillRect(-W / 2 + 3, yFace + H - 7, W - 6, 3.5); }
    if (toUs) face(ctx, 0, yFace + H * 0.42, 1, v.mood, 6);
    else {
      const lit = v.braking;
      for (const sx of [-1, 1]) { rr(ctx, sx * (W / 2 - 6) - 3, yFace + H * 0.35, 6, 5, 2); shape(ctx, lit ? PAL.tail : "#ffd6da", 1.4); }
    }
    if (!mon) {
      for (const sx of [-1, 1]) { rr(ctx, sx * (W / 2 - 4) - 4, yNear - 5, 8, 6, 2.5); shape(ctx, PAL.wheel, 1.8); }
    } else {
      for (const sx of [-1, 1]) { rr(ctx, sx * (W / 2 + 1) - 5, yNear - 14, 10, 14, 4); shape(ctx, PAL.wheel, 2); }
    }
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

  // ground details: grass dots and little flowers, placed from a seed so they stay put
  function scenery(ctx, W, H, isRoad) {
    ctx.fillStyle = PAL.grass; ctx.fillRect(0, 0, W, H);
    let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < (W * H) / 2600; i++) {
      const x = rnd() * W, y = rnd() * H, f = rnd();
      if (isRoad(x, y, 24)) continue;
      if (f < 0.16) {
        for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; dot(ctx, x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 2.6, PAL.flower); }
        dot(ctx, x, y, 2.2, PAL.flowerMid);
      } else {
        ctx.strokeStyle = PAL.grassDot; ctx.lineWidth = 2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x - 1, y - 5); ctx.moveTo(x + 1, y); ctx.lineTo(x + 3, y - 6); ctx.stroke();
      }
    }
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

  return { NAME, TAGLINE, PAL, KINDS, colourFor, vehicle, bubble, bonk, star, scenery, ornament, favicon, rr, shape, cone };
})();
