/* Chess Pals: the animal bots' brain. A small alpha-beta search written for this game (no outside engine).
   Each bot's strength is ONE number, its target Elo (see BOTS); strength() turns that into search depth,
   time, how much it fuzzes its judgement, and how often it slips up. Retune a bot by changing its elo only. */
(function (root) {
  'use strict';
  const C = root.Chess;
  const { PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, BLACK } = C;

  // ---- the three opponents (Jaime, 2026-12-20: Bunny easy ~800 (Daisy was a horse until 2026-12-20), Alligator medium ~1200, Lion hard ~1600) ----
  const BOTS = {
    bunny: { elo: 800 },
    alligator: { elo: 1200 },
    lion: { elo: 1600 },
  };

  // Elo -> how the bot plays. Rough calibration: 1 ply with heavy noise and frequent slips plays like a
  // beginner; 2 plies with captures resolved like a club novice; 4+ plies with little noise like a solid club player.
  function strength(elo) {
    const k = (lo, hi, a, b) => a + (b - a) * Math.max(0, Math.min(1, (elo - lo) / (hi - lo)));
    return {
      depth: elo < 900 ? 1 : elo < 1100 ? 2 : elo < 1350 ? 3 : elo < 1750 ? 4 : elo < 2000 ? 5 : 6,
      quiesce: elo >= 950,                       // look at captures to the end before judging
      noise: Math.round(k(600, 1800, 160, 6)),   // +/- centipawns of fuzz on each root move
      slip: k(600, 1800, 0.3, 0.0),              // chance to play a "natural-looking" weaker move
      slipWindow: Math.round(k(600, 1800, 350, 60)), // how much worse that move may be (centipawns)
      ms: Math.round(k(600, 1800, 250, 2600)),   // thinking-time cap
    };
  }

  // ---- evaluation (centipawns, from the side to move) ----
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  // piece-square tables from white's view, a8 first (the well-known "simplified evaluation" tables)
  const T = {
    [PAWN]: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    [KNIGHT]: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    [BISHOP]: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    [ROOK]: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    [QUEEN]: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    KMG: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    KEG: [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50],
  };
  const idx = (s, black) => (black ? (s >> 4) * 8 : (7 - (s >> 4)) * 8) + (s & 7);
  const centreDist = (s) => Math.max(3 - (s >> 4), (s >> 4) - 4) + Math.max(3 - (s & 7), (s & 7) - 4);

  function evaluate(pos) {
    const B = pos.board;
    let mg = [0, 0], eg = [0, 0], phase = 0, mat = [0, 0], bishops = [0, 0];
    for (let s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = B[s]; if (!p) continue;
      const c = p & BLACK ? 1 : 0, t = p & 7, i = idx(s, c);
      if (t === KING) { mg[c] += T.KMG[i]; eg[c] += T.KEG[i]; continue; }
      const v = VAL[t] + T[t][i];
      mg[c] += v; eg[c] += v; mat[c] += VAL[t];
      if (t === KNIGHT || t === BISHOP) phase += 1; else if (t === ROOK) phase += 2; else if (t === QUEEN) phase += 4;
      if (t === BISHOP) bishops[c]++;
    }
    for (let c = 0; c < 2; c++) if (bishops[c] >= 2) { mg[c] += 30; eg[c] += 40; }
    const ph = Math.min(24, phase);
    let score = ((mg[0] - mg[1]) * ph + (eg[0] - eg[1]) * (24 - ph)) / 24;
    // mop-up: when well ahead late on, herd the lone king to the edge and walk your king over (helps finish mates)
    const diff = mat[0] - mat[1];
    if (ph <= 8 && Math.abs(diff) >= 400) {
      const win = diff > 0 ? 0 : 1, k1 = pos.kings[win], k2 = pos.kings[win ^ 1];
      const kd = Math.abs((k1 >> 4) - (k2 >> 4)) + Math.abs((k1 & 7) - (k2 & 7));
      const bonus = 10 * centreDist(k2) + 4 * (14 - kd);
      score += win === 0 ? bonus : -bonus;
    }
    return pos.turn ? -score : score;
  }

  // ---- search ----
  const MATE = 100000, INF = 1e9;
  const mvv = (m) => (m.cap ? VAL[m.cap & 7] * 10 - VAL[m.piece & 7] / 10 + 10000 : 0) + (m.promo ? VAL[m.promo] + 9000 : 0);
  const same = (a, b) => a && b && a.from === b.from && a.to === b.to && a.promo === b.promo;

  function search(pos, opts = {}) {
    const S = Object.assign({ depth: 4, quiesce: true, ms: 2000 }, opts);
    const t0 = Date.now(), deadline = t0 + S.ms;
    let nodes = 0, stop = false;
    const killers = [], tt = new Map();
    const timeUp = () => { if ((++nodes & 1023) === 0 && Date.now() > deadline) stop = true; return stop; };

    function order(moves, ply, ttMove) {
      const k = killers[ply] || [];
      for (const m of moves) m.o = same(m, ttMove) ? 1e6 : mvv(m) + (same(m, k[0]) ? 800 : same(m, k[1]) ? 700 : 0);
      moves.sort((a, b) => b.o - a.o);
    }
    // only legal moves get searched; we test legality lazily after making each move
    const legalAfter = (me) => !pos.attacked(pos.kings[me], me ^ 1);

    function qs(alpha, beta, ply) {
      if (timeUp()) return 0;
      const stand = evaluate(pos);
      if (!S.quiesce || ply > 40) return stand;
      if (stand >= beta) return stand;
      if (stand > alpha) alpha = stand;
      const moves = pos.pseudo(true); order(moves, ply, null);
      const me = pos.turn;
      for (const m of moves) {
        // skip captures that can't possibly raise alpha
        if (!m.promo && stand + VAL[m.cap & 7] + 200 < alpha) continue;
        pos.make(m);
        if (!legalAfter(me)) { pos.unmake(); continue; }
        const v = -qs(-beta, -alpha, ply + 1);
        pos.unmake();
        if (stop) return 0;
        if (v >= beta) return v;
        if (v > alpha) alpha = v;
      }
      return alpha;
    }

    function ab(depth, alpha, beta, ply, allowNull) {
      if (ply && (pos.half >= 100 || pos.repeats() >= 2)) return 0;
      const inCheck = pos.inCheck();
      if (inCheck) depth++;
      if (depth <= 0) return qs(alpha, beta, ply);
      if (timeUp()) return 0;
      const key = pos.key(), hit = tt.get(key);
      if (hit && hit.d >= depth && ply) {
        if (hit.f === 0) return hit.v;
        if (hit.f === 1 && hit.v >= beta) return hit.v;
        if (hit.f === -1 && hit.v <= alpha) return hit.v;
      }
      // null move: if passing still beats beta, this line is good enough
      if (allowNull && !inCheck && depth >= 3 && ply) {
        let big = 0; for (let s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } const p = pos.board[s]; if (p && (p & BLACK ? 1 : 0) === pos.turn && (p & 7) > PAWN && (p & 7) < KING) { big = 1; break; } }
        if (big) { pos.makeNull(); const v = -ab(depth - 3, -beta, -beta + 1, ply + 1, false); pos.unmakeNull(); if (stop) return 0; if (v >= beta) return v; }
      }
      const moves = pos.pseudo(); order(moves, ply, hit && hit.m);
      const me = pos.turn, a0 = alpha;
      let best = -INF, bestM = null, legal = 0;
      for (const m of moves) {
        pos.make(m);
        if (!legalAfter(me)) { pos.unmake(); continue; }
        legal++;
        let v;
        if (legal === 1) v = -ab(depth - 1, -beta, -alpha, ply + 1, true);
        else { v = -ab(depth - 1, -alpha - 1, -alpha, ply + 1, true); if (v > alpha && v < beta) v = -ab(depth - 1, -beta, -alpha, ply + 1, true); }
        pos.unmake();
        if (stop) return 0;
        if (v > best) { best = v; bestM = m; }
        if (v > alpha) alpha = v;
        if (alpha >= beta) { if (!m.cap) { const k = killers[ply] || (killers[ply] = []); if (!same(k[0], m)) { k[1] = k[0]; k[0] = m; } } break; }
      }
      if (!legal) return inCheck ? -MATE + ply : 0;
      tt.set(key, { d: depth, v: best, f: best <= a0 ? -1 : best >= beta ? 1 : 0, m: bestM });
      if (tt.size > 400000) tt.clear();
      return best;
    }

    // root: score every legal move (so a bot can pick among near-best moves), deepening until time or depth runs out
    const root = pos.legal();
    if (!root.length) return null;
    let scored = root.map((m) => ({ m, v: 0 })), done = 0;
    for (let d = 1; d <= S.depth; d++) {
      const cur = [];
      let alpha = -INF;
      for (const r of scored) {
        pos.make(r.m);
        // a window a little below the best so far: anything worse just reports "worse", which is all we need
        const floor = alpha === -INF ? -INF : alpha - (S.window || 0) - 1;
        const v = -ab(d - 1, -INF, -floor, 1, true);
        pos.unmake();
        if (stop) break;
        cur.push({ m: r.m, v });
        if (v > alpha) alpha = v;
      }
      if (stop && d > 1) break;
      if (cur.length === scored.length) { scored = cur.sort((a, b) => b.v - a.v); done = d; }
      if (Math.abs(scored[0].v) > MATE - 100) break;   // found a mate
      if (stop) break;
    }
    return { scored, depth: done, nodes, ms: Date.now() - t0 };
  }

  // the bot's move: search, then pick like a player of that Elo would
  function choose(pos, elo, rand = Math.random) {
    const st = strength(elo);
    const res = search(pos, { depth: st.depth, quiesce: st.quiesce, ms: st.ms, window: Math.max(st.noise * 2, st.slipWindow) });
    if (!res) return null;
    const list = res.scored;
    const best = list[0].v;
    // never miss a mate in one, and never fuzz away a forced mate
    if (best > MATE - 100) return { m: list[0].m, v: best, depth: res.depth, nodes: res.nodes };
    // fuzz each move's score, so equal-ish moves vary from game to game
    let pick = list.map((r) => ({ m: r.m, v: r.v + (rand() * 2 - 1) * st.noise })).sort((a, b) => b.v - a.v)[0];
    // sometimes slip: play a different move that's somewhat worse, but not a blunder that loses on the spot to mate
    if (rand() < st.slip) {
      // slips should look like a person's mistake, so never a pointless king walk while the queens are still on
      let queens = 0;
      for (let s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } if (C.typeOf(pos.board[s]) === QUEEN) queens++; }
      const kingWalk = (m) => queens > 0 && C.typeOf(m.piece) === KING && m.flag !== 'k' && m.flag !== 'q';
      const ok = list.filter((r) => r.v < best && r.v >= best - st.slipWindow && r.v > -MATE + 100 && !kingWalk(r.m));
      if (ok.length) pick = ok[Math.floor(rand() * ok.length)];
    }
    return { m: pick.m, v: pick.v, depth: res.depth, nodes: res.nodes };
  }

  root.Bot = { BOTS, strength, evaluate, search, choose };
})(typeof self !== 'undefined' ? self : this);
