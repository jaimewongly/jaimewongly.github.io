// Stampede: the new-best show. A hot-air balloon drifts over the ranch towing a fluttering
// NEW BEST banner, and a herd of horses gallops along the bottom the other way, hopping in turn,
// with the last one rearing up. Everything is drawn on the canvas in ranch units, on top of the trails, so it
// sits above and below the "New best!" card and keeps going while the card is up.
//   NEWBEST.start(score)             // from newBestShow(): the banner reads NEW BEST and the score
//   NEWBEST.stop()                   // a new round, or a change of layout
//   NEWBEST.draw(ctx, W, H, THEME)   // every frame, after the horses
// Reduced motion: one still picture (the balloon and its banner parked at the top), no herd.
// House style: flat fills, #7a4e32 outlines. No gradients, gloss, blur or glow.
(function () {
  "use strict";
  const O = "#7a4e32";
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- the hot-air balloon (drawn straight on the canvas; about a dozen paths a frame) ----
  // Its art is centred on (0, 0) and about 36 wide, 46 tall with the basket; K scales it.
  function balloon(ctx, K, bob) {
    ctx.save(); ctx.scale(K, K); ctx.lineJoin = "round"; ctx.lineCap = "round";
    const lw = 1.15;
    // ropes from the envelope to the basket
    ctx.strokeStyle = O; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(-4, 15); ctx.moveTo(8, 8); ctx.lineTo(4, 15); ctx.stroke();
    // the basket
    ctx.beginPath(); ctx.moveTo(-5.4, 14.6); ctx.lineTo(5.4, 14.6); ctx.lineTo(4.4, 21); ctx.quadraticCurveTo(0, 22.4, -4.4, 21); ctx.closePath();
    ctx.fillStyle = "#c98f5e"; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = O; ctx.stroke();
    ctx.strokeStyle = "#a9744f"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-4.8, 17.4); ctx.lineTo(4.8, 17.4); ctx.moveTo(-4.6, 19.6); ctx.lineTo(4.6, 19.6); ctx.stroke();
    // the envelope: a rounded teardrop in sunset orange, a cream centre panel and a red star badge
    ctx.beginPath(); ctx.moveTo(-3.6, 12); ctx.bezierCurveTo(-11, 7, -18, -1, -18, -8); ctx.bezierCurveTo(-18, -19, -9, -24, 0, -24);
    ctx.bezierCurveTo(9, -24, 18, -19, 18, -8); ctx.bezierCurveTo(18, -1, 11, 7, 3.6, 12); ctx.closePath();
    ctx.fillStyle = "#f08a4b"; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = O; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = "#fff1cf"; ctx.beginPath(); ctx.moveTo(-6, 13); ctx.quadraticCurveTo(-9.5, -6, 0, -26); ctx.quadraticCurveTo(9.5, -6, 6, 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#d9574a"; ctx.beginPath(); ctx.moveTo(11, 12); ctx.quadraticCurveTo(15, -4, 2, -26); ctx.lineTo(20, -26); ctx.lineTo(20, 14); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = O; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-6, 13); ctx.quadraticCurveTo(-9.5, -6, 0, -24); ctx.moveTo(6, 13); ctx.quadraticCurveTo(9.5, -6, 0, -24); ctx.stroke();
    // a gold sheriff star on the middle panel
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 2.6 : 5.4; ctx[i ? "lineTo" : "moveTo"](q * Math.cos(an), -8 + q * Math.sin(an)); }
    ctx.closePath(); ctx.fillStyle = "#f5c84a"; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = O; ctx.stroke();
    ctx.restore();
  }
  // ---- end of the balloon ----

  // ---- tuning (town units; the town is about 440 wide on a phone) ----
  const K = 2.5;                 // balloon size: 36 x K wide
  let WORDS = "NEW BEST", fontPx = 25;   // set at start(): the score goes on the end
  const BAN = { h: 30, pad: 14, tail: 12, rope: 26, gap: 3.2, font: 25 };
  const PAPER = "#fffaf3", INK = "#e0685a", ROPE = O, SHADE = "rgba(70, 90, 60, .16)";
  const HERD = 6, BEAT = 0.34;   // the herd: hop, hop, hop, rear

  let t0 = -1, still = false, widths = null, banLen = 0;
  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

  function measure(ctx, W) {
    // a long score makes the letters a little smaller, so the whole train still fits across the town
    const room = W - 20 * K - BAN.rope - BAN.tail - 26;
    fontPx = BAN.font;
    for (let i = 0; i < 2; i++) {
      ctx.font = `600 ${fontPx}px Fredoka, "Trebuchet MS", sans-serif`;
      widths = [...WORDS].map((ch) => (ch === " " ? 9 : ctx.measureText(ch).width));
      const len = widths.reduce((a, w) => a + w + BAN.gap, -BAN.gap) + BAN.pad * 2;
      if (len <= room) break;
      fontPx = Math.max(15, BAN.font * room / len);
    }
    banLen = widths.reduce((a, w) => a + w + BAN.gap, -BAN.gap) + BAN.pad * 2;
  }

  // where the balloon's centre is at time t: in from the left, a slow drift while the banner is read, then away
  function balloonX(t, W) {
    const total = 20 * K + BAN.rope + banLen + BAN.tail;          // nose to banner tip, roughly
    const hold = W / 2 + total / 2 - 18 * K;                      // the whole train centred
    const start = -20 * K;
    if (t < 1.7) return start + (hold - 6 - start) * ease(t / 1.7);
    if (t < 5.6) return hold - 6 + (t - 1.7) * 6;                 // a lazy drift
    const u = t - 5.6;
    return hold - 6 + 3.9 * 6 + 6 * u + 46 * u * u;               // and off it goes
  }

  function drawTrain(ctx, W, H, t) {
    if (!widths) measure(ctx, W);
    const wig = still ? 0 : 1;
    const bx = still ? W / 2 + (20 * K + BAN.rope + banLen + BAN.tail) / 2 - 18 * K : balloonX(t, W);
    const by = Math.min(80, H * 0.11 + 24) + wig * Math.sin(t * 1.9) * 3;
    const tailX = bx - 19 * K, lead = tailX - BAN.rope;
    // the banner's middle line: it hangs a touch low and ripples more toward its free end
    const wave = (u) => 2 + wig * (1.2 + 4.6 * u / banLen) * Math.sin(u * 0.05 - t * 7.5) + 3 * Math.sin(Math.min(1, u / banLen) * Math.PI) * 0.6;
    const slope = (u) => (wave(u + 2) - wave(u - 2)) / 4;
    const Y = (u) => by + wave(u), X = (u) => lead - u;

    // flat shadows on the ground, well below: they say "up in the air"
    ctx.fillStyle = SHADE;
    const sy = by + 72;
    ctx.beginPath(); ctx.ellipse(bx, sy, 13 * K, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(lead - banLen / 2, sy + 2, banLen / 2, 3.2, 0, 0, Math.PI * 2); ctx.fill();

    // tow rope and bridle
    ctx.strokeStyle = ROPE; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const knot = lead + 12;
    ctx.beginPath();
    ctx.moveTo(tailX, by - 2 * K); ctx.quadraticCurveTo((tailX + knot) / 2, by + 5, knot, Y(0));
    ctx.moveTo(lead, Y(0) - BAN.h / 2); ctx.lineTo(knot, Y(0)); ctx.lineTo(lead, Y(0) + BAN.h / 2);
    ctx.stroke();

    // the banner: a rippling strip with a swallowtail end
    const N = 28, top = [], bot = [];
    for (let i = 0; i <= N; i++) { const u = banLen * i / N; top.push([X(u), Y(u) - BAN.h / 2]); bot.push([X(u), Y(u) + BAN.h / 2]); }
    const ue = banLen, ye = Y(ue);
    ctx.beginPath();
    top.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y));
    ctx.lineTo(X(ue) - BAN.tail, ye - BAN.h / 2 - 1); ctx.lineTo(X(ue) - 3, ye); ctx.lineTo(X(ue) - BAN.tail, ye + BAN.h / 2 + 1);
    for (let i = N; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.closePath();
    ctx.fillStyle = PAPER; ctx.fill();
    ctx.strokeStyle = O; ctx.lineWidth = 2.4; ctx.stroke();
    // a thin trim line along each edge
    ctx.strokeStyle = "#4f9ea3"; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      for (let i = 1; i < N; i++) { const u = banLen * i / N; ctx[i > 1 ? "lineTo" : "moveTo"](X(u), Y(u) + s * (BAN.h / 2 - 4.6)); }
      ctx.stroke();
    }
    // the letters ride the ripple one by one. N is at the far end, so it reads left to right.
    ctx.font = `600 ${fontPx}px Fredoka, "Trebuchet MS", sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = INK;
    let u = banLen - BAN.pad;
    [...WORDS].forEach((ch, i) => {
      const w = widths[i], um = u - w / 2;
      if (ch !== " ") {
        ctx.save(); ctx.translate(X(um), Y(um) + 1.2); ctx.rotate(-Math.atan(slope(um)));
        ctx.fillText(ch, 0, 0); ctx.restore();
      }
      u -= w + BAN.gap;
    });

    // the balloon itself, with the smallest sway as it drifts
    ctx.save(); ctx.translate(bx, by + 2 * K); ctx.rotate(wig * Math.cos(t * 1.9) * 0.03);
    balloon(ctx, K, 0);
    ctx.restore();
  }

  // the herd: in from the right along the bottom, three hops and a rear, each a beat behind the one ahead
  const COATS = ["bay", "palomino", "appy", "paint", "bay", "palomino"];
  function drawConga(ctx, W, H, t, T) {
    const y0 = H - 62, gap = 64, speed = 92, big = 0.74;
    const headX = W + 50 - (t - 0.5) * speed;
    for (let i = HERD - 1; i >= 0; i--) {
      const x = headX + i * gap;
      if (x < -60 || x > W + 60) continue;
      const beat = (t - 0.5) / BEAT - i * 0.5;
      const k = ((Math.floor(beat) % 4) + 4) % 4, f = beat - Math.floor(beat);
      const hop = Math.sin(f * Math.PI);
      const rear = k === 3;
      const lift = hop * (rear ? 8 : 5);
      ctx.fillStyle = SHADE;
      ctx.beginPath(); ctx.ellipse(x + 2, y0 + 5, (30 - hop * 3) * big, 7 * big, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(x, y0 - lift); ctx.scale(-1, 1);          // running left
      if (rear) { ctx.rotate(-hop * 0.2); ctx.scale(1 - hop * 0.12, 1 + hop * 0.2); }
      else ctx.scale(1 + hop * 0.04, 1 + hop * 0.1);
      T.stampHorse(ctx, COATS[i % COATS.length], big);
      ctx.restore();
    }
  }

  const NEWBEST = {
    get on() { return t0 >= 0; },
    start(score) { WORDS = "NEW BEST" + (score > 0 ? " " + score : ""); t0 = performance.now(); still = reduced(); widths = null; },
    stop() { t0 = -1; },
    draw(ctx, W, H, T) {
      if (t0 < 0) return;
      const t = (performance.now() - t0) / 1000;
      if (still) { drawTrain(ctx, W, H, 0); return; }
      if (t > 9.5) { t0 = -1; return; }             // both have left town
      drawConga(ctx, W, H, t, T);
      drawTrain(ctx, W, H, t);
    },
  };
  window.NEWBEST = NEWBEST;
})();
