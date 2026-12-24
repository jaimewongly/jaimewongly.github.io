/* Tip-Top Clowns: the booth's rules. No drawing and no sound here, so the tuning runs can play whole games in a blink.
   Units are booth units (the booth is 360 x 640, like the artist's drawings). Every feel number is in K. */
window.BOOTH = (() => {
  'use strict';
  const K = {
    W: 360, H: 640,
    // the three shelves, nearest first: where the clowns stand, their size, their places, and how the shelf slides
    rows: [
      { y: 408, s: 1.0, xs: [72, 144, 216, 288], amp: 18, per: 5.2, ph: 0.0, pts: 10 },
      { y: 298, s: 0.9, xs: [72, 144, 216, 288], amp: -18, per: 4.2, ph: 1.3, pts: 20 },
      { y: 196, s: 0.8, xs: [90, 180, 270], amp: 40, per: 3.4, ph: 2.1, pts: 30 },
    ],
    hitRx: 22, hitRy: 31, hitCy: 36,     // a clown's body at full size: an ellipse this big, centred this far above its feet
    ballR: 13, slop: 0.55,               // the ball, and how much of it counts when it only clips a clown
    handY: 534, handMin: 60, handMax: 300,
    tyLow: 430, tyHigh: 150,             // where a throw of no power and of full power lands: full power is the far shelf, never over it
    aimMin: 30, aimMax: 330,
    flyBase: 0.42, flyGain: 0.14, humpBase: 26, humpGain: 44,
    trayMax: 3, serve: 0.45,
    solo: 50, duo: 30, lastBalls: 8,
    litMul: 3, litFor: 4.5, litGap: [3.2, 5.0], litGapLate: [1.8, 2.8], late: 15,
    clearBonus: 50, clearUp: 0.9,
    fall: 0.28, down: [2.6, 3.8], rise: 0.45,
    counterY: 500,
  };
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // a fresh booth. o: { dur, left, score, tray, seed }
  function world(o = {}) {
    const S = {
      t: 0, dur: o.dur || K.solo, left: o.left != null ? o.left : (o.dur || K.solo), started: false, timeUp: false, over: false, endT: 0, settle: 0,
      score: o.score || 0, hits: 0, throws: 0, lits: 0, clears: 0, byRow: [0, 0, 0],
      tray: o.tray != null ? o.tray : K.trayMax, serveT: K.serve, litT: 2.2,
      clowns: [], balls: [], ev: [], rnd: rng(o.seed || 1),
    };
    let n = 0;
    K.rows.forEach((R, r) => R.xs.forEach((x, i) => S.clowns.push({ id: n++, row: r, i, x0: x, st: 0, a: 0, up: 0, lit: 0, wob: 0 })));
    if (S.left <= 0) { S.left = 0; S.timeUp = true; S.started = true; S.endT = K.lastBalls; }
    return S;
  }
  const slide = (r, t) => { const R = K.rows[r]; return R.amp * Math.sin(TAU * t / R.per + R.ph); };
  const clownX = (S, c, t = S.t) => c.x0 + slide(c.row, t);
  const clownMid = (S, c, t = S.t) => { const R = K.rows[c.row]; return { x: clownX(S, c, t), y: R.y - K.hitCy * R.s }; };

  // power (0..1) <-> where the ball lands, how long it flies, how big it looks when it gets there
  const tyOf = (p) => lerp(K.tyLow, K.tyHigh, clamp(p, 0, 1));
  const pOf = (ty) => clamp((K.tyLow - ty) / (K.tyLow - K.tyHigh), 0, 1);
  const flyTime = (p) => K.flyBase + K.flyGain * p;
  const scaleAt = (y) => clamp(0.8 + (y - 196) / (408 - 196) * 0.2, 0.74, 1);
  // which shelf's space the point is in (0 near .. 2 far), or -1 for the counter in front of them all
  function bandOf(ty) {
    if (ty > K.rows[0].y + 14) return -1;
    if (ty > K.rows[1].y + 12) return 0;
    if (ty > K.rows[2].y + 12) return 1;
    return 2;
  }
  // the ball in the air, k = 0..1 along its throw
  function along(b, k) {
    const p = pOf(b.ty), hump = K.humpBase + K.humpGain * p;
    return { x: lerp(b.x0, b.tx, k), y: lerp(K.handY, b.ty, k) - hump * 4 * k * (1 - k), s: lerp(1, scaleAt(b.ty), k) };
  }
  // would a ball landing at x,y knock this clown?
  function touches(S, c, x, y, t = S.t) {
    if (c.st !== 0) return false;
    const R = K.rows[c.row], m = clownMid(S, c, t), pad = K.ballR * R.s * K.slop;
    const dx = (x - m.x) / (K.hitRx * R.s + pad), dy = (y - m.y) / (K.hitRy * R.s + pad);
    return dx * dx + dy * dy <= 1;
  }

  function toss(S, hx, tx, ty) {
    if (S.over || S.tray <= 0) return null;
    hx = clamp(hx, K.handMin, K.handMax); tx = clamp(tx, K.aimMin, K.aimMax); ty = clamp(ty, K.tyHigh, K.tyLow);
    const b = { x0: hx, tx, ty, t: 0, dur: flyTime(pOf(ty)), st: 0, x: hx, y: K.handY, s: 1, vx: 0, vy: 0, band: -1, spin: 0 };
    S.tray--; S.throws++; S.balls.push(b);
    if (!S.started) S.started = true;
    S.ev.push({ t: 'toss', p: pOf(ty) });
    return b;
  }
  function land(S, b) {
    b.st = 1; b.x = b.tx; b.y = b.ty; b.s = scaleAt(b.ty); b.band = bandOf(b.ty);
    let hit = null;
    for (const c of S.clowns) { if (touches(S, c, b.tx, b.ty)) { hit = c; break; } }   // nearest shelf first: it is in front
    if (hit) {
      const R = K.rows[hit.row], lit = hit.lit > 0, pts = R.pts * (lit ? K.litMul : 1);
      hit.st = 1; hit.a = 0; hit.lit = 0; hit.wob = 0;
      S.score += pts; S.hits++; S.byRow[hit.row]++; if (lit) S.lits++;
      b.band = hit.row; b.vx = (b.tx - clownX(S, hit)) * 3 + (S.rnd() - 0.5) * 30; b.vy = -110;
      S.ev.push({ t: 'hit', id: hit.id, row: hit.row, x: clownX(S, hit), y: R.y - 78 * R.s, bx: b.tx, by: b.ty, pts, lit });
      const mates = S.clowns.filter((c) => c.row === hit.row);
      if (mates.every((c) => c.st === 1 || c.st === 2)) {
        S.score += K.clearBonus; S.clears++;
        mates.forEach((c) => { c.up = K.clearUp; c.fast = true; });
        S.ev.push({ t: 'clear', row: hit.row, x: K.W / 2, y: R.y - 84 * R.s, pts: K.clearBonus });
      }
    } else {
      const kind = b.band < 0 ? 'counter' : (Math.abs(b.ty - (K.rows[b.band].y + 6)) < 9 ? 'shelf' : 'wall');
      b.vx = (S.rnd() - 0.5) * 40; b.vy = b.band < 0 ? -40 : -60;
      S.ev.push({ t: 'miss', kind, x: b.tx, y: b.ty });
    }
  }

  function step(S, dt) {
    if (S.over) return;
    S.t += dt;
    if (S.started && !S.timeUp && !S.frozen) {     // frozen: the capture and test scripts hold the clock still
      const was = Math.ceil(S.left);
      S.left -= dt;
      if (S.left <= 0) { S.left = 0; S.timeUp = true; S.endT = K.lastBalls; S.ev.push({ t: 'time', tray: S.tray }); }
      else if (Math.ceil(S.left) !== was) S.ev.push({ t: 'sec', left: Math.ceil(S.left) });
    }
    // the tray serves balls only while the clock runs
    if (!S.timeUp && S.tray < K.trayMax) { S.serveT -= dt; if (S.serveT <= 0) { S.tray++; S.serveT = K.serve; S.ev.push({ t: 'serve' }); } }
    // balls
    for (const b of S.balls) {
      b.t += dt;
      if (b.st === 0) {
        if (b.t >= b.dur) land(S, b);
        else { const q = along(b, b.t / b.dur); b.x = q.x; b.y = q.y; b.s = q.s; b.spin += dt * 9; }
      } else { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.spin += dt * 5; if (b.y > K.counterY + 30 || b.t > b.dur + 1.4) b.st = 2; }
    }
    S.balls = S.balls.filter((b) => b.st !== 2);
    // clowns
    for (const c of S.clowns) {
      if (c.st === 1) { c.a += dt / K.fall; if (c.a >= 1) { c.st = 2; c.a = 1; if (!c.fast) c.up = lerp(K.down[0], K.down[1], S.rnd()); } }
      else if (c.st === 2) { c.up -= dt; if (c.up <= 0 && !S.timeUp) { c.st = 3; c.a = 0; c.fast = false; S.ev.push({ t: 'pop', id: c.id }); } }
      else if (c.st === 3) { c.a += dt / K.rise; if (c.a >= 1) { c.st = 0; c.a = 0; c.wob = 1; } }
      else { if (c.wob > 0) c.wob = Math.max(0, c.wob - dt * 1.8); if (c.lit > 0) c.lit = Math.max(0, c.lit - dt); }
    }
    // now and then a standing clown lights up
    if (S.started && !S.timeUp) {
      S.litT -= dt;
      if (S.litT <= 0) {
        const late = S.left <= K.late, gap = late ? K.litGapLate : K.litGap;
        S.litT = lerp(gap[0], gap[1], S.rnd());
        const litNow = S.clowns.filter((c) => c.lit > 0).length, free = S.clowns.filter((c) => c.st === 0 && c.lit <= 0);
        if (litNow < (late ? 2 : 1) && free.length) { const c = free[Math.floor(S.rnd() * free.length)]; c.lit = K.litFor; S.ev.push({ t: 'lit', id: c.id }); }
      }
    }
    // after the clock: the balls left in the tray may still be thrown, and a ball in the air still counts
    if (S.timeUp) {
      for (const c of S.clowns) c.lit = 0;
      S.endT -= dt;
      const flying = S.balls.some((b) => b.st === 0);
      if (S.endT <= 0 && S.tray > 0) { S.tray = 0; S.ev.push({ t: 'expire' }); }
      if (S.tray <= 0 && !flying) { S.settle += dt; if (S.settle >= 0.9) { S.over = true; S.ev.push({ t: 'over' }); } }
    }
  }

  // ---- the friend, and the tuning runs: someone who picks a clown and throws at it, more or less well ----
  // skill: { every, sx, sy, lead (0..1), pickLit (0..1), far (0..1) }
  const gauss = (r) => { let s = 0; for (let i = 0; i < 4; i++) s += r(); return (s - 2) * 1.73; };
  function botShot(S, skill, r = Math.random) {
    const up = S.clowns.filter((c) => c.st === 0); if (!up.length) return null;
    const lit = up.filter((c) => c.lit > 0.7);
    let c;
    if (lit.length && r() < skill.pickLit) c = lit[0];
    else if (r() < skill.far) c = up.reduce((a, b) => (b.row > a.row ? b : a));
    else c = up[Math.floor(r() * up.length)];
    const R = K.rows[c.row], ty0 = R.y - K.hitCy * R.s, fly = flyTime(pOf(ty0));
    const xNow = clownX(S, c), xThen = clownX(S, c, S.t + fly), tx = lerp(xNow, xThen, skill.lead) + gauss(r) * skill.sx, ty = ty0 + gauss(r) * skill.sy;
    return { hx: clamp(tx, K.handMin, K.handMax), tx, ty, row: c.row };
  }
  // one whole game by a bot, as fast as the sums go
  function botGame(skill, seed = 1, dur = K.solo) {
    const S = world({ dur, seed }), r = rng(seed * 7 + 3), dt = 1 / 120; let wait = 0.4, guard = 0;
    while (!S.over && guard++ < 120 * 120) {
      wait -= dt;
      if (wait <= 0 && S.tray > 0) { const sh = botShot(S, skill, r); if (sh) toss(S, sh.hx, sh.tx, sh.ty); wait = skill.every * (0.8 + 0.4 * r()); }
      step(S, dt); S.ev.length = 0;
    }
    return { score: S.score, hits: S.hits, throws: S.throws, lits: S.lits, clears: S.clears, byRow: S.byRow };
  }

  return { K, world, step, toss, slide, clownX, clownMid, tyOf, pOf, flyTime, scaleAt, bandOf, along, touches, botShot, botGame, clamp, lerp, rng };
})();
