/* Pocket Parlour: 8-ball with a friend. The rules (simple and forgiving) and the friends who play them.
   Pure game logic on the ball list from physics.js, no drawing: game.js shows it, and the test robot plays whole
   games with it in the background to check the friends stay beatable.

   The rules, kindly:
   - The table is open until someone pots a ball: that ball's kind (solids 1-7, stripes 9-15) is theirs.
   - Pot one of yours (and nothing goes wrong) and you go again; otherwise it's the other player's turn.
   - Something goes wrong ("a foul") if the cue ball drops in, touches nothing, or touches the other player's balls
     (or the 8) first. Then the other player gets the cue ball in hand: they place it anywhere they like.
   - Clear your kind, then pot the 8 to win.
   - The 8 dropping in early is never a loss: it just pops back on its spot (the least punishing choice). */
window.BL_EIGHT = (() => {
  "use strict";
  const PHY = window.BL_PHY, T = PHY.T;
  const kind = (n) => (n === 8 ? "eight" : n < 8 ? "solids" : "stripes");
  const other = (g) => (g === "solids" ? "stripes" : "solids");
  const FOOT = { x: T.W * 0.72, y: T.H / 2 };

  // ---------------- the friends ----------------
  // Even the steadiest one wobbles: aim (degrees of wobble), power (how far off the strength wanders), and how
  // often they pick a harder shot than the best one on the table. Tuned by self-play (see sim below).
  const FRIENDS = [
    { id: "tumble", name: "Tumble", level: "Easy-going", blurb: "Loves a fancy shot. Lands one now and then!", aim: 1.4, pow: 0.18, slip: 0.32, think: [0.9, 1.5],
      hello: "Ooh, a game! Rack 'em up.", win: "I won one! You'll get me next time.", lose: "You got me! What a game." },
    { id: "hazel", name: "Hazel", level: "Middling", blurb: "Quick and keen. Some days she's on fire!", aim: 1.2, pow: 0.16, slip: 0.27, think: [0.7, 1.2],
      hello: "Ready when you are!", win: "I sneaked that one! So close.", lose: "Well played! You earned that." },
    { id: "leelee", name: "Leelee", level: "Steady", blurb: "Calm and careful. Still misses plenty!", aim: 1.05, pow: 0.13, slip: 0.2, think: [1.1, 1.7],
      hello: "A quiet game? Lovely.", win: "That was a lovely game.", lose: "Beautifully played." },
  ];
  const friend = (id) => FRIENDS.find((f) => f.id === id) || FRIENDS[0];

  // ---------------- the game state ----------------
  // { turn: "p" | "f", groups: { p, f }, bih: the shooter has the cue ball in hand, brk: this is the break }
  const newState = (breaker) => ({ turn: breaker, groups: { p: null, f: null }, bih: false, brk: true });
  const okState = (s) => s && (s.turn === "p" || s.turn === "f") && s.groups && typeof s.groups === "object"
    && [null, "solids", "stripes"].includes(s.groups.p) && [null, "solids", "stripes"].includes(s.groups.f) && typeof s.bih === "boolean";
  function targets(S, who, balls) {
    const g = S.groups[who];
    const live = balls.filter((b) => b.n > 0 && b.on && !b.sink).map((b) => b.n);
    if (!g) return live.filter((n) => n !== 8);
    const mine = live.filter((n) => kind(n) === g);
    return mine.length ? mine : [8];
  }
  const leftOf = (S, who, balls) => { const g = S.groups[who]; return g ? balls.filter((b) => b.n > 0 && b.n !== 8 && b.on && !b.sink && kind(b.n) === g).length : null; };
  const rack = () => { const balls = PHY.rack(15); balls.unshift(PHY.ball(0, PHY.HEAD.x, PHY.HEAD.y)); return balls; };

  // after a shot has settled. shot: { first, potted: [], cue, tg: targets before the shot }. Changes S and the balls.
  function resolve(S, balls, shot) {
    const who = S.turn, opp = who === "p" ? "f" : "p", tg = shot.tg, on8 = tg.length === 1 && tg[0] === 8;
    const eightIn = shot.potted.includes(8);
    let foul = null;
    if (shot.cue) foul = "scratch";
    else if (shot.first == null) foul = "miss";
    else if (!tg.includes(shot.first)) foul = "wrong";
    const out = { who, foul, eightBack: false, assigned: null, keep: false, own: 0, theirs: 0, wasBreak: S.brk };
    if (eightIn && on8 && !foul) { out.win = who; S.brk = false; return out; }
    if (eightIn) {
      const e = balls.find((b) => b.n === 8);
      e.on = true; e.sink = 0; e.vx = e.vy = 0;
      const sp = PHY.freeSpot(balls, FOOT.x, FOOT.y, e); e.x = sp.x; e.y = sp.y; e.pop = 0.0001;
      out.eightBack = true;
    }
    if (!S.groups[who] && !foul) {
      const firstPot = shot.potted.find((n) => n !== 8);
      if (firstPot) { S.groups[who] = kind(firstPot); S.groups[opp] = other(kind(firstPot)); out.assigned = S.groups[who]; }
    }
    const g = S.groups[who];
    out.own = shot.potted.filter((n) => n !== 8 && (!g || kind(n) === g)).length;
    out.theirs = g ? shot.potted.filter((n) => n !== 8 && kind(n) !== g).length : 0;
    out.keep = !foul && out.own > 0;
    if (shot.cue) {
      const c = balls.find((b) => b.n === 0);
      c.on = true; c.sink = 0; c.vx = c.vy = 0;
      const sp = PHY.freeSpot(balls, PHY.HEAD.x, PHY.HEAD.y, c); c.x = sp.x; c.y = sp.y; c.pop = 0.0001;
    }
    if (!out.keep) S.turn = opp;
    S.bih = !!foul;
    S.brk = false;
    return out;
  }

  // ---------------- a friend's eye for a shot ----------------
  const roll = (v) => { const d = T.decel, k = T.drag; return v / k - (d / (k * k)) * Math.log(1 + (k * v) / d); };
  function speedFor(dist, end) {
    const want = roll(end) + dist;
    let lo = end, hi = 6000;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (roll(m) < want) lo = m; else hi = m; }
    return hi;
  }
  const speedOf = (p) => 220 + Math.pow(p, 1.6) * 3800;
  const powerOf = (v) => Math.max(0.06, Math.min(1, Math.pow(Math.max(0, v - 220) / 3800, 1 / 1.6)));
  const segBlocked = (balls, x1, y1, x2, y2, skip, gap) => {
    const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1;
    return balls.some((b) => {
      if (!b.on || b.sink || skip.includes(b)) return false;
      const t = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / L2));
      return Math.hypot(b.x - (x1 + dx * t), b.y - (y1 + dy * t)) < gap;
    });
  };
  const aimPt = (p) => (p.k === "c" ? { x: p.x === 0 ? 6 : T.W - 6, y: p.y === 0 ? 6 : T.H - 6 } : { x: p.x, y: p.y < 0 ? 2 : T.H - 2 });

  function shots(balls, tg, cue) {
    const r = T.r, out = [];
    for (const b of balls) {
      if (!b.on || b.sink || !tg.includes(b.n)) continue;
      PHY.POCKETS.forEach((pk, pi) => {
        const P = aimPt(pk);
        let ox = P.x - b.x, oy = P.y - b.y; const d2 = Math.hypot(ox, oy); ox /= d2; oy /= d2;
        if (pk.k === "s" && Math.abs(oy) < 0.42) return;
        const gx = b.x - ox * 2 * r, gy = b.y - oy * 2 * r;
        if (gx < r - 2 || gx > T.W - r + 2 || gy < r - 2 || gy > T.H - r + 2) return;
        let cx = gx - cue.x, cy = gy - cue.y; const d1 = Math.hypot(cx, cy); if (d1 < 1) return; cx /= d1; cy /= d1;
        const cos = cx * ox + cy * oy;
        if (cos < 0.22) return;
        if (segBlocked(balls, cue.x, cue.y, gx, gy, [cue, b], 2 * r - 1)) return;
        if (segBlocked(balls, b.x, b.y, P.x, P.y, [cue, b], 2 * r - 2)) return;
        const score = Math.pow(cos, 1.6) * Math.exp(-d1 / 1500) * Math.exp(-d2 / 1000) * (pk.k === "s" ? 0.85 : 1);
        const vObj = speedFor(d2 + 30, 120), vHit = vObj / (cos * (1 + T.eBall) / 2), v = speedFor(d1, vHit) * 1.08;
        out.push({ ang: Math.atan2(cy, cx) * 180 / Math.PI, p: powerOf(v), score, n: b.n, pk: pi });
      });
    }
    return out.sort((a, b) => b.score - a.score);
  }
  function play(balls, ang, p, sub = 3) {
    const bs = balls.map((b) => ({ n: b.n, x: b.x, y: b.y, vx: 0, vy: 0, on: b.on && !b.sink, sink: 0, pk: -1 }));
    const c = bs.find((b) => b.n === 0), v = speedOf(p), a = ang * Math.PI / 180;
    c.vx = Math.cos(a) * v; c.vy = Math.sin(a) * v;
    const st = { first: null }, ev = [], potted = []; let cueIn = false;
    const h = 1 / (60 * sub);
    for (let i = 0; i < 60 * sub * 20; i++) {
      ev.length = 0; PHY.step(bs, h, ev, st);
      for (const e of ev) if (e.t === "pot") { if (e.n === 0) cueIn = true; else potted.push(e.n); }
      if (!PHY.moving(bs)) break;
    }
    return { first: st.first, potted, cue: cueIn, balls: bs };
  }
  function value(S, who, tg, res) {
    const g = S.groups[who], on8 = tg.length === 1 && tg[0] === 8;
    const foul = res.cue || res.first == null || !tg.includes(res.first);
    if (res.potted.includes(8)) return on8 && !foul ? 10 : -2;
    if (foul) return -3;
    const own = res.potted.filter((n) => !g || kind(n) === g).length;
    return own ? 3 + own * 0.4 : 0;
  }
  const gauss = (rnd) => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  function choose(S, who, balls, sk, rnd = Math.random) {
    const cue = balls.find((b) => b.n === 0), tg = targets(S, who, balls);
    if (S.brk) {
      const ang = Math.atan2(FOOT.y - cue.y, FOOT.x - cue.x) * 180 / Math.PI + gauss(rnd) * (0.6 + sk.aim * 0.4);
      return { ang, p: Math.min(1, 0.86 + rnd() * 0.12), plan: "break" };
    }
    const list = shots(balls, tg, cue).slice(0, 6);
    let best = null;
    if (list.length) {
      for (const c of list.slice(0, 4)) {
        let val = -9;
        for (const pm of [1, 1.25]) {
          const p = Math.min(1, c.p * pm), v = value(S, who, tg, play(balls, c.ang, p));
          if (v > val) { val = v; c.p = p; }
        }
        c.val = val + c.score * 2;
        if (!best || c.val > best.val) best = c;
      }
      if (rnd() < sk.slip && list.length > 1) best = list[1 + Math.floor(rnd() * (list.length - 1))];
    }
    if (!best || best.val < -1) {
      let near = null, nd = 1e9;
      for (const b of balls) if (b.on && !b.sink && tg.includes(b.n)) { const d = Math.hypot(b.x - cue.x, b.y - cue.y); if (d < nd) { nd = d; near = b; } }
      if (!near) return { ang: 0, p: 0.4, plan: "none" };
      best = { ang: Math.atan2(near.y - cue.y, near.x - cue.x) * 180 / Math.PI, p: powerOf(speedFor(nd + 200, 150)), n: near.n, pk: -1 };
    }
    return { ang: best.ang + gauss(rnd) * sk.aim, p: Math.max(0.06, Math.min(1, best.p * Math.exp(gauss(rnd) * sk.pow))), plan: best };
  }
  function place(S, who, balls, rnd = Math.random) {
    const r = T.r, cue = balls.find((b) => b.n === 0), tg = targets(S, who, balls);
    let bestSpot = null, bs = -1;
    for (const b of balls) {
      if (!b.on || b.sink || !tg.includes(b.n)) continue;
      for (const pk of PHY.POCKETS) {
        const P = aimPt(pk); let ox = P.x - b.x, oy = P.y - b.y; const d2 = Math.hypot(ox, oy); ox /= d2; oy /= d2;
        if (pk.k === "s" && Math.abs(oy) < 0.42) continue;
        if (segBlocked(balls, b.x, b.y, P.x, P.y, [cue, b], 2 * r - 2)) continue;
        for (const back of [150, 230, 320]) {
          const tw = (rnd() - 0.5) * 0.25;
          const ux = ox * Math.cos(tw) - oy * Math.sin(tw), uy = ox * Math.sin(tw) + oy * Math.cos(tw);
          const x = b.x - ux * (2 * r + back), y = b.y - uy * (2 * r + back);
          if (x < r || x > T.W - r || y < r || y > T.H - r) continue;
          if (balls.some((q) => q !== cue && q.on && Math.hypot(q.x - x, q.y - y) < 2 * r + 2)) continue;
          if (segBlocked(balls, x, y, b.x, b.y, [cue, b], 2 * r - 1)) continue;
          const sc = Math.exp(-d2 / 900) * Math.exp(-Math.abs(back - 200) / 300);
          if (sc > bs) { bs = sc; bestSpot = { x, y }; }
        }
      }
    }
    return bestSpot || PHY.freeSpot(balls, PHY.HEAD.x, PHY.HEAD.y, cue);
  }

  function sim(skP, skF, breaker = "p", rnd = Math.random) {
    let balls = rack(); const S = newState(breaker); let n = 0;
    while (n++ < 300) {
      const who = S.turn, sk = who === "p" ? skP : skF;
      const cue = balls.find((b) => b.n === 0);
      if (S.bih) { const sp = place(S, who, balls, rnd); cue.x = sp.x; cue.y = sp.y; }
      const tg = targets(S, who, balls);
      const c = choose(S, who, balls, sk, rnd);
      const res = play(balls, c.ang, c.p, 4);
      for (const b of res.balls) { const o = balls.find((q) => q.n === b.n); o.x = b.x; o.y = b.y; o.on = b.on; o.sink = 0; o.vx = o.vy = 0; }
      const out = resolve(S, balls, { first: res.first, potted: res.potted, cue: res.cue, tg });
      if (out.win) return { winner: out.win, shots: n };
    }
    return { winner: null, shots: n };
  }

  return { FRIENDS, friend, kind, other, newState, okState, targets, leftOf, rack, resolve, choose, place, sim, FOOT };
})();
