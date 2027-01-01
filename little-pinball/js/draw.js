// Little Pinball drawing. Every picture is the artist's (img/art.json packs them); this file only places them,
// swaps their frames, and writes the words and numbers. Flat colour swaps only: nothing glows or flashes.
window.PB_DRAW = (() => {
  'use strict';
  const P = window.PB_PHYS, PH = P.PH;
  const INK = '#7a4e32', PAPER = '#fffaf3';
  // what the canvas shows, in table units: the table plus the backglass on top of it
  const VIEW = { x: -6, y: -124, w: 372, h: 780 };   // down to y 656: the whole bottom rail, below the drain
  const BG = { x: 8, y: -118 };                 // the backglass picture's top left corner
  const K = 3;                                  // pictures are made three times table size, so they stay sharp
  const ART = {};
  const TITLE = 'LITTLE PINBALL';

  function load() {
    return fetch('img/art.json?v=' + (window.PB_VER || '')).then((r) => r.json()).then((pack) => Promise.all(Object.entries(pack.pieces).map(([id, p]) => new Promise((done) => {
      const im = new Image();
      const svg = p.svg.replace(/width="[\d.]+" height="[\d.]+"/, 'width="' + p.w * K + '" height="' + p.h * K + '"');
      im.onload = () => { ART[id] = { im, w: p.w, h: p.h, ax: p.ax, ay: p.ay }; done(); };
      im.onerror = () => done();
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }))));
  }
  // draw a picture by its anchor at x,y (turned by rot)
  function art(ctx, id, x, y, rot = 0, s = 1) {
    const p = ART[id]; if (!p) return;
    if (!rot && s === 1) { ctx.drawImage(p.im, x - p.ax, y - p.ay, p.w, p.h); return; }
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (s !== 1) ctx.scale(s, s);
    ctx.drawImage(p.im, -p.ax, -p.ay, p.w, p.h); ctx.restore();
  }

  // ---- everything that never changes, drawn once into its own canvas ----
  let still = null;
  function buildStill(T, px) {
    still = document.createElement('canvas');
    still.width = Math.round(VIEW.w * px); still.height = Math.round(VIEW.h * px);
    const c = still.getContext('2d');
    c.setTransform(px, 0, 0, px, -VIEW.x * px, -VIEW.y * px);
    art(c, 'playfield', 0, 0);
    T.guides.forEach(([x, y]) => art(c, 'lane-guide', x, y));
    T.rails.forEach(([x, y]) => art(c, 'inlane-guide', x, y));
    art(c, 'apron-left', 16, 500); art(c, 'apron-right', 316, 500);
    art(c, 'lane-wall', 316, 184);
    art(c, 'cabinet-rail', 0, 0);
  }

  function text(ctx, s, x, y, font, fill, edge) {
    ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (edge) { ctx.lineWidth = edge; ctx.strokeStyle = PAPER; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
    ctx.fillStyle = fill; ctx.fillText(s, x, y);
  }
  const F = (w, px) => w + ' ' + px + 'px Fredoka, "Trebuchet MS", system-ui, sans-serif';

  // S: { T, ball, pull, t, reduced, lit(kind, id), next(side), hint, popups, confetti, banner, shown, letters, gateOpen, dishOn }
  function draw(ctx, px, S) {
    const T = S.T, t = S.t;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);     // the edges outside the table are see-through
    if (still) ctx.drawImage(still, 0, 0);
    ctx.setTransform(px, 0, 0, px, -VIEW.x * px, -VIEW.y * px);
    // the words on the ticket-booth marquee painted over the drain (written here so they are in Fredoka)
    text(ctx, 'ADMIT ONE', 166, 611, F(600, 13), '#fff0d4');

    // lights on the playfield
    const LANE_ON = ['star-light-coral-on', 'star-light-butter-on', 'star-light-mint-on'];
    for (const s of T.lanes) art(ctx, S.lit('lane', s.id) ? LANE_ON[s.id] : 'star-light-off', s.x, s.y);
    T.orbits.forEach((o) => T.arrowY.forEach((y, i) => {
      // the next arrow to light swaps gently between its two flat pictures
      const on = S.lit('arrow', o.id * 4 + i) || (!S.reduced && S.next(o.id) === i && Math.floor(t / 0.7) % 2 === 0);
      art(ctx, on ? 'arrow-on' : 'arrow-off', o.x, y);
    }));
    T.bigArrows.forEach(([x, y], i) => art(ctx, S.lit('big', i) ? 'arrow-big-on' : 'arrow-big-off', x, y));
    for (const s of T.stars) art(ctx, S.lit('star', s.id) ? 'star-button-on' : 'star-button-off', s.x, s.y);

    // the dish, the spinner, the targets
    art(ctx, S.dishOn ? 'dish-on' : 'dish', T.dish.x, T.dish.y);
    art(ctx, 'spinner-' + [1, 2, 3, 2][Math.floor(Math.abs(T.spinner.a) / 0.7) % 4], T.spinner.x, T.spinner.y);
    const TG = ['target-coral', 'target-butter', 'target-mint'];
    for (const g of T.targets) art(ctx, TG[g.id] + (S.lit('target', g.id) ? '-down' : ''), g.x, g.y);
    // slingshots and pop bumpers: one hit frame each; the bumper also gives a little squash
    T.tri.forEach((pts, i) => art(ctx, 'sling-' + (i ? 'right' : 'left') + (pts.hitT != null && t - pts.hitT < 0.14 ? '-hit' : ''), pts[0][0], pts[0][1]));
    const BC = ['bumper-coral', 'bumper-mint', 'bumper-sky'];
    for (const b of T.bumpers) {
      const dt = b.hitT != null ? t - b.hitT : 9, hit = dt < 0.16;
      art(ctx, BC[b.id] + (hit ? '-hit' : ''), b.x, b.y, 0, hit || S.reduced || dt > 0.34 ? 1 : 1 - 0.05 * Math.sin(((dt - 0.16) / 0.18) * Math.PI));
    }
    // the lane's gate: it swings open while a launched ball goes by
    art(ctx, 'lane-gate', 317, 184, S.gateOpen ? -1.95 : -0.83);

    // the plunger (three frames), its pull meter, the flippers
    const pf = S.pull < 0.2 ? 0 : S.pull < 0.65 ? 1 : 2;
    ctx.save(); ctx.beginPath(); ctx.rect(300, 500, 60, 140.5); ctx.clip();      // the spring stops at the cabinet's bottom rail
    art(ctx, ['plunger-rest', 'plunger-half', 'plunger-full'][pf], T.start.x, 592); ctx.restore();
    if (S.meter) art(ctx, 'pull-meter-' + (S.pull < 0.06 ? 0 : S.pull < 0.4 ? 1 : S.pull < 0.75 ? 2 : 3), 296, 548);
    for (const f of T.flippers) art(ctx, f.side < 0 ? 'flipper-left' : 'flipper-right', f.px, f.py, -f.side * f.a);

    // first game: where to tap. It fades away over the first few flips.
    if (S.hint > 0.02) {
      ctx.save(); ctx.globalAlpha = Math.min(1, S.hint);
      [[66, 'Tap this side'], [266, 'Tap this side']].forEach(([x, a]) => {
        ctx.beginPath(); ctx.roundRect(x - 48, 598, 96, 30, 15); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
        text(ctx, a, x, 613.5, F(600, 13), INK);
      });
      ctx.restore();
    }

    // the ball: four highlight frames step round as it rolls
    const b = S.ball;
    if (b) {
      const by = b.inLane && P.atRest(T, b) ? b.y + pf * 20 : b.y;
      art(ctx, 'ball-' + (1 + ((Math.floor(b.spin / 1.2) % 4) + 4) % 4), b.x, by);
    }

    // the frenzy's extra balls: the same ball in the table's own flat colours
    if (S.extra.length) {
      const COL = ['#f4705a', '#6fd0a8', '#5cb9ea', '#ffc93c', '#fffaf3'];
      ctx.lineWidth = 2.2; ctx.strokeStyle = INK;
      for (const e of S.extra) {
        ctx.beginPath(); ctx.arc(e.x, e.y, PH.R - 1.1, 0, 6.2832); ctx.fillStyle = COL[e.col]; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(e.x - 2.6 + Math.cos(e.spin) * 0.8, e.y - 2.8 + Math.sin(e.spin) * 0.8, 1.7, 0, 6.2832); ctx.fillStyle = e.col === 4 ? '#f1e0bb' : PAPER; ctx.fill();
      }
    }

    // score pops: a blank pill with the points written on it
    for (const p of S.popups) {
      const y = p.y - (S.reduced ? 0 : p.t * 24), s = p.big ? 1.25 : 1;
      if (p.wide) { ctx.save(); ctx.translate(p.x, y); ctx.scale(1.45, 1); art(ctx, 'score-pop-' + p.col, 0, 0); ctx.restore(); } else art(ctx, 'score-pop-' + p.col, p.x, y, 0, s);
      text(ctx, p.text, p.x, y + 0.5, F(600, p.big ? 13.5 : 11), '#6b4426');
    }
    // a banner across the middle (a goal, the big show)
    if (S.banner) {
      const w = 244, x = 166 - w / 2, y = 432;
      ctx.beginPath(); ctx.roundRect(x, y + 4, w, S.banner.sub ? 56 : 44, 16); ctx.fillStyle = '#d9a52f'; ctx.fill();
      ctx.beginPath(); ctx.roundRect(x, y, w, S.banner.sub ? 56 : 44, 16); ctx.fillStyle = '#ffc93c'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      text(ctx, S.banner.text, 166, y + (S.banner.sub ? 21 : 23), F(600, 21), '#6b4426');
      if (S.banner.sub) text(ctx, S.banner.sub, 166, y + 42, F(500, 12.5), '#6b4426');
    }

    // the backglass: bulbs swap slowly between two pictures; the title and the score are written on
    art(ctx, S.reduced || Math.floor(t / 0.9) % 2 === 0 ? 'backglass-a' : 'backglass-b', 180, -6);
    for (let i = 0; i < TITLE.length; i++) {
      const x = BG.x + 172 + (i - 6.5) * 12.6, y = BG.y + 42;
      if (TITLE[i] === ' ') continue;
      if (S.letters != null) art(ctx, i < S.letters ? 'letter-tile-on' : 'letter-tile-off', x, y, 0, 0.8);
      // circus lettering: every other letter cherry or royal blue, with a cream edge
      if (S.letters != null) text(ctx, TITLE[i], x, y + 0.8, F(600, 16), '#6b4426');   // on the big show's letter tiles
      else text(ctx, TITLE[i], x, y + 0.8, F(600, 18.5), ['#d33a3f', '#3a63d1'][i % 2], 3.4);
    }
    const digits = String(Math.min(99999, Math.round(S.shown))).padStart(5, ' ');
    for (let i = 0; i < 5; i++) art(ctx, digits[i] === ' ' ? (i === 4 ? 'reel-0' : 'reel-blank') : 'reel-' + digits[i], BG.x + 127 + 19 * i + 9, BG.y + 66.5 + 12);

    // flat confetti
    for (const c of S.confetti) art(ctx, c.id, c.x + Math.sin(c.sway) * 12, c.y, c.rot, c.s);
  }

  return { load, buildStill, draw, VIEW, ART };
})();
