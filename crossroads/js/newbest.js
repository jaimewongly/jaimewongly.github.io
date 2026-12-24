// Beep Beep Crossing: the new-best show. The Breezy Blimp drifts over town towing a fluttering
// NEW BEST banner, and a line of traffic cones congas along the bottom the other way.
// Everything is drawn on the town canvas in town units, on top of the traffic, so it sits above and
// below the "New best!" card and keeps going while the card is up.
//   NEWBEST.start(score)             // from newBestShow(): the banner reads NEW BEST and the score
//   NEWBEST.stop()                   // a new round, or a change of layout
//   NEWBEST.draw(ctx, W, H, THEME)   // every frame, after the vehicles
// Reduced motion: one still picture (the blimp and its banner parked at the top), no conga.
// House style: flat fills, #7a4e32 outlines. No gradients, gloss, blur or glow.
(function () {
  "use strict";
  const O = "#7a4e32";
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- the house blimp: copied as it is from masyu/js/art.js (Breezy Blimp). Keep the two in step. ----
  const ART = { colors: { blimp: "#ff9f87", blimpFin: "#8fd0c8", blimpTrim: "#fff3e4" } };
  function blimp(s, col) {
    const c = ART.colors, fin = c.blimpFin, trim = c.blimpTrim;
    const finPath = (k) => `<path d="M-7 ${-5.5 * k}L-13.5 ${-10.2 * k}Q-16.6 ${-11.4 * k} -16.6 ${-8.4 * k}L-15.5 ${-2.5 * k}Z" fill="${fin}" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>`;
    return `<g transform="scale(${s})">` + finPath(1) + finPath(-1) +
      `<rect x="-17.4" y="-1.3" width="6" height="2.6" rx="1.3" fill="${fin}" stroke="${O}" stroke-width="1.1"/>` +
      `<path d="M-17.4 0H-19.6" stroke="${O}" stroke-width=".7"/>` +
      `<ellipse cx="-20" cy="-2.6" rx="1" ry="2.6" fill="${trim}" stroke="${O}" stroke-width=".9"/><ellipse cx="-20" cy="2.6" rx="1" ry="2.6" fill="${trim}" stroke="${O}" stroke-width=".9"/><circle cx="-20" cy="0" r=".9" fill="${O}"/>` +
      `<rect x="-5" y="5" width="11" height="5" rx="2.2" fill="${trim}" stroke="${O}" stroke-width="1"/>` +
      [-2.2, 0.5, 3.2].map((x) => `<circle cx="${x}" cy="7.9" r=".95" fill="${fin}"/>`).join("") +
      `<ellipse cx="0" cy="0" rx="14" ry="7" fill="${col}" stroke="${O}" stroke-width="1.15"/>` +
      `<path d="M-4 -6.4Q-6 0 -4 6.4" fill="none" stroke="${trim}" stroke-width="1.8"/>` +
      `<ellipse cx="6.4" cy="-1" rx=".9" ry="1.35" fill="${O}"/><ellipse cx="10.2" cy="-1" rx=".9" ry="1.35" fill="${O}"/>` +
      `<ellipse cx="5" cy="2" rx="1.5" ry=".9" fill="#ffb0c0"/><path d="M7.4 1.6q.9 1 1.8 0" fill="none" stroke="${O}" stroke-width=".6" stroke-linecap="round"/></g>`;
  }
  // ---- end of the copy ----

  // the blimp as a picture the canvas can draw (its art is 48 x 28 units around its centre)
  const BOX = { x: -24, y: -14, w: 48, h: 28 }, RES = 10;
  let img = null;
  function blimpImage() {
    if (img) return img;
    img = new Image();
    img.src = "data:image/svg+xml," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}" width="${BOX.w * RES}" height="${BOX.h * RES}">${blimp(1, ART.colors.blimp)}</svg>`);
    return img;
  }
  blimpImage();   // ready long before the first new best

  // ---- tuning (town units; the town is about 440 wide on a phone) ----
  const K = 2.5;                 // blimp size: 34 x K long
  let WORDS = "NEW BEST", fontPx = 25;   // set at start(): the score goes on the end
  const BAN = { h: 30, pad: 14, tail: 12, rope: 26, gap: 3.2, font: 25 };
  const PAPER = "#fffaf3", INK = "#e0685a", ROPE = O, SHADE = "rgba(70, 90, 60, .16)";
  const CONES = 7, BEAT = 0.34;  // conga: hop, hop, hop, kick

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

  // where the blimp's centre is at time t: in from the left, a slow drift while the banner is read, then away
  function blimpX(t, W) {
    const total = 20 * K + BAN.rope + banLen + BAN.tail;          // nose to banner tip, roughly
    const hold = W / 2 + total / 2 - 17 * K;                      // the whole train centred
    const start = -18 * K;
    if (t < 1.7) return start + (hold - 6 - start) * ease(t / 1.7);
    if (t < 5.6) return hold - 6 + (t - 1.7) * 6;                 // a lazy drift
    const u = t - 5.6;
    return hold - 6 + 3.9 * 6 + 6 * u + 46 * u * u;               // and off it goes
  }

  function drawBlimpTrain(ctx, W, H, t) {
    if (!widths) measure(ctx, W);
    const wig = still ? 0 : 1;
    const bx = still ? W / 2 + (20 * K + BAN.rope + banLen + BAN.tail) / 2 - 17 * K : blimpX(t, W);
    const by = Math.min(52, H * 0.11) + wig * Math.sin(t * 1.9) * 3;
    const tailX = bx - 20 * K, lead = tailX - BAN.rope;
    // the banner's middle line: it hangs a touch low and ripples more toward its free end
    const wave = (u) => 2 + wig * (1.2 + 4.6 * u / banLen) * Math.sin(u * 0.05 - t * 7.5) + 3 * Math.sin(Math.min(1, u / banLen) * Math.PI) * 0.6;
    const slope = (u) => (wave(u + 2) - wave(u - 2)) / 4;
    const Y = (u) => by + wave(u), X = (u) => lead - u;

    // flat shadows on the ground, well below: they say "up in the air"
    ctx.fillStyle = SHADE;
    const sy = by + 64;
    ctx.beginPath(); ctx.ellipse(bx, sy, 14 * K, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(lead - banLen / 2, sy + 2, banLen / 2, 3.2, 0, 0, Math.PI * 2); ctx.fill();

    // tow rope and bridle
    ctx.strokeStyle = ROPE; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const knot = lead + 12;
    ctx.beginPath();
    ctx.moveTo(tailX, by); ctx.quadraticCurveTo((tailX + knot) / 2, by + 5, knot, Y(0));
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
    ctx.strokeStyle = "#8fd0c8"; ctx.lineWidth = 2;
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

    // the blimp itself, with the smallest nod as it bobs
    const im = blimpImage();
    if (im.complete && im.naturalWidth) {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(wig * Math.cos(t * 1.9) * 0.035);
      ctx.drawImage(im, BOX.x * K, BOX.y * K, BOX.w * K, BOX.h * K);
      ctx.restore();
    }
  }

  // the cones' conga: in from the right along the bottom, three hops and a kick, each a beat behind the one ahead
  function drawConga(ctx, W, H, t, T) {
    const y0 = H - 60, gap = 38, speed = 80, big = 1.5;   // between the two rows of lane cones, and a size up from them
    const headX = W + 30 - (t - 0.5) * speed;
    for (let i = CONES - 1; i >= 0; i--) {
      const x = headX + i * gap;
      if (x < -20 || x > W + 20) continue;
      const beat = (t - 0.5) / BEAT - i * 0.5;
      const k = ((Math.floor(beat) % 4) + 4) % 4, f = beat - Math.floor(beat);
      const hop = Math.sin(f * Math.PI);
      const kick = k === 3;
      const lift = hop * (kick ? 13 : 6);
      const tilt = kick ? hop * 0.42 * (Math.floor(beat / 4) % 2 ? -1 : 1) : (k % 2 ? 1 : -1) * hop * 0.1;
      ctx.fillStyle = SHADE;
      ctx.beginPath(); ctx.ellipse(x, y0 + 1, (8 - hop * 2) * big, 3 * big, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(x, y0 - lift); ctx.rotate(tilt); ctx.scale(big, big);
      T.cone(ctx, 0, 0, 1);
      ctx.fillStyle = O;                               // the dancers have eyes, so they stand out from the lane cones
      for (const ex of [-1.9, 1.9]) { ctx.beginPath(); ctx.arc(ex, -2.9, 0.85, 0, Math.PI * 2); ctx.fill(); }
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
      if (still) { drawBlimpTrain(ctx, W, H, 0); return; }
      if (t > 9.5) { t0 = -1; return; }             // both have left town
      drawConga(ctx, W, H, t, T);
      drawBlimpTrain(ctx, W, H, t);
    },
  };
  window.NEWBEST = NEWBEST;
})();
