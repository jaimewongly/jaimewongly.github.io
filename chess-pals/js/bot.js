/* Chess Pals: the animal bots' brain. A small alpha-beta search written for this game (no outside engine).
   Each bot's strength is ONE number, its target Elo (see BOTS); strength() turns that into search depth,
   time, how much it fuzzes its judgement, and how often it slips up. Retune a bot by changing its elo only.
   Each bot also has a STYLE (see STYLES): small evaluation tweaks, a nudge among near-best moves and a few
   favourite openings. A style changes how a pal plays, not how well; strength still comes from the elo. */
(function (root) {
  'use strict';
  const C = root.Chess;
  const { PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, BLACK } = C;

  // ---- the three opponents (Jaime, 2026-12-20: Bunny easy ~800 (Daisy was a horse until 2026-12-20), Alligator medium ~1200, Lion hard ~1600) ----
  // (Jaime, 2026-12-22: each pal plays differently, so his dad stays on his toes)
  const BOTS = {
    bunny: { elo: 800, style: 'hopper' },
    alligator: { elo: 1200, style: 'ambusher' },
    // Jaime, 2026-12-24: three levels still. Lion is Medium now, Baba the conductor bear is Hard, and Pickle has left the
    // line-up (he stays here only so a game saved against him can be finished).
    lion: { elo: 1200, style: 'royal' },
    baba: { elo: 1600, style: 'conductor' },
  };

  // ---- styles: how a pal likes to play. Eval terms are in centipawns and only touch the pal's own side
  // (bc = the pal's colour), so a pal can be a little over-keen, like a person with a favourite plan.
  //  atk/atkOpp: per unit of pieces crowding the enemy king (pal / opponent); storm: per rank a pawn has
  //  marched toward the enemy king; line: rook or queen on an open file at the enemy king; pawn: change to
  //  the pal's own pawn value (below 0 = happy to give one for play); knight/npst: knight bonus and
  //  knight-square weight; lurk: minor piece settled in the enemy half; greed: extra worth of enemy material (%);
  //  trade: per 100 of pieces off the board.  pick: nudges among near-best moves (cp): cap, check, fork,
  //  pin, hop (knight move), zone (lands next to the enemy king), push (pawn storm).  book: favourite openings.
  const STYLES = {
    // Daisy: hops her knights about and can't resist a capture
    hopper: {
      atk: 0, atkOpp: 0, storm: 0, line: 0, pawn: 0, knight: 15, npst: 1.6, lurk: 0, greed: 6, trade: 4,
      pick: { cap: 30, check: 10, hop: 70 },
      book: {
        '': ['g1f3', 'b1c3', 'e2e4', 'd2d4'],
        'e2e4': ['b8c6', 'g8f6', 'e7e5'], 'd2d4': ['g8f6', 'd7d5', 'b8c6'], 'c2c4': ['g8f6', 'b8c6'], 'g1f3': ['g8f6', 'b8c6', 'd7d5'], 'b1c3': ['g8f6', 'b8c6', 'd7d5'],
        'g1f3 g8f6': ['b1c3', 'd2d4'], 'g1f3 d7d5': ['b1c3', 'd2d4'], 'g1f3 b8c6': ['b1c3', 'd2d4', 'e2e4'], 'b1c3 e7e5': ['g1f3'], 'b1c3 g8f6': ['g1f3', 'e2e4'], 'b1c3 b8c6': ['g1f3', 'e2e4'],
        'e2e4 e7e5': ['g1f3', 'b1c3'], 'e2e4 b8c6': ['g1f3', 'b1c3'], 'e2e4 g8f6': ['b1c3'], 'd2d4 d7d5': ['b1c3', 'g1f3'], 'd2d4 g8f6': ['g1f3', 'b1c3'],
        'e2e4 e7e5 g1f3': ['b8c6'], 'e2e4 e7e5 b1c3': ['g8f6', 'b8c6'], 'd2d4 d7d5 g1f3': ['g8f6', 'b8c6'], 'd2d4 g8f6 g1f3': ['d7d5', 'b8c6'],
      },
    },
    // Pickle: lurks, then snaps: checks, forks and pins, and he'll leave a pawn out as bait
    ambusher: {
      atk: 2, atkOpp: 2, storm: 0, line: 8, pawn: -12, knight: 0, npst: 1, lurk: 12, greed: 0, trade: 0,
      pick: { cap: 10, check: 35, fork: 45, pin: 25 },
      book: {
        '': ['e2e4', 'd2d4', 'g1f3', 'b1c3'],
        'e2e4': ['g8f6', 'e7e5', 'd7d5', 'e7e6', 'b8c6'], 'd2d4': ['g8f6', 'd7d5', 'b8c6'], 'c2c4': ['e7e5', 'g8f6'], 'g1f3': ['d7d5', 'g8f6'], 'b1c3': ['d7d5', 'e7e5', 'g8f6'],
        'e2e4 e7e5': ['g1f3', 'f1c4', 'b1c3'], 'e2e4 e7e6': ['d2d4'], 'e2e4 c7c6': ['d2d4'], 'e2e4 b8c6': ['d2d4', 'g1f3'], 'e2e4 g8f6': ['b1c3', 'e4e5'], 'e2e4 d7d5': ['e4d5'],
        'd2d4 d7d5': ['g1f3', 'b1c3', 'c1f4'], 'd2d4 g8f6': ['g1f3', 'c1f4', 'b1c3'], 'g1f3 d7d5': ['d2d4', 'e2e3'], 'g1f3 g8f6': ['d2d4', 'b1c3'],
        'e2e4 e7e5 g1f3': ['b8c6', 'g8f6'], 'e2e4 e7e5 g1f3 b8c6': ['f1c4', 'f1b5', 'd2d4'], 'e2e4 e7e5 f1c4': ['g8f6', 'b8c6'], 'd2d4 d7d5 c2c4': ['d5c4', 'b8c6'],
        'e2e4 g8f6 e4e5': ['f6d5'], 'e2e4 d7d5 e4d5': ['d8d5', 'g8f6'],
      },
    },
    // Lion: goes for the king: pieces near it, open lines at it, pawns marching on it, even for a pawn or two
    royal: {
      atk: 4, atkOpp: 3, storm: 5, line: 16, pawn: -8, knight: 0, npst: 1, lurk: 4, greed: 0, trade: 0,
      pick: { cap: 0, check: 15, zone: 25, push: 15 },
      book: {
        '': ['e2e4', 'd2d4', 'g1f3', 'e2e4'],
        'e2e4': ['e7e5', 'd7d5', 'g8f6', 'e7e5'], 'd2d4': ['d7d5', 'g8f6'], 'c2c4': ['e7e5', 'g8f6'], 'g1f3': ['d7d5', 'g8f6'], 'b1c3': ['d7d5', 'e7e5'],
        'e2e4 e7e5': ['g1f3', 'b1c3', 'd2d4'], 'e2e4 e7e6': ['d2d4'], 'e2e4 c7c6': ['d2d4'], 'e2e4 c7c5': ['g1f3', 'b1c3'], 'e2e4 b8c6': ['d2d4', 'g1f3'], 'e2e4 g8f6': ['b1c3', 'e4e5'], 'e2e4 d7d5': ['e4d5'],
        'd2d4 d7d5': ['g1f3', 'c1f4', 'b1c3'], 'd2d4 g8f6': ['g1f3', 'c1f4', 'b1c3'], 'g1f3 d7d5': ['d2d4'], 'g1f3 g8f6': ['d2d4', 'b1c3'],
        'e2e4 e7e5 g1f3': ['b8c6', 'g8f6'], 'e2e4 e7e5 g1f3 b8c6': ['f1c4', 'd2d4', 'f1b5'], 'e2e4 e7e5 b1c3': ['g8f6', 'b8c6'], 'e2e4 d7d5 e4d5': ['d8d5', 'g8f6'],
        'd2d4 d7d5 c2c4': ['d5c4', 'e7e6'], 'd2d4 d7d5 g1f3': ['g8f6', 'c8f5'],
      },
    },
    // Baba: runs the game like a railway. Rooks and queen down open lines at the king, pawns rolling forward, and he's
    // glad to swap pieces off and steam into a tidy endgame
    conductor: {
      atk: 2, atkOpp: 2, storm: 3, line: 14, pawn: 0, knight: 0, npst: 1, lurk: 0, greed: 0, trade: 3,
      pick: { cap: 12, check: 10, push: 20 },
      book: {
        '': ['d2d4', 'd2d4', 'c2c4', 'g1f3'],
        'e2e4': ['e7e5', 'e7e6', 'c7c6'], 'd2d4': ['d7d5', 'g8f6'], 'c2c4': ['e7e6', 'g8f6'], 'g1f3': ['d7d5', 'g8f6'], 'b1c3': ['d7d5', 'e7e5'],
        'd2d4 d7d5': ['c2c4', 'g1f3'], 'd2d4 g8f6': ['c2c4', 'g1f3'], 'd2d4 e7e6': ['c2c4', 'g1f3'], 'c2c4 e7e5': ['b1c3'], 'c2c4 g8f6': ['b1c3', 'd2d4'], 'g1f3 d7d5': ['d2d4'], 'g1f3 g8f6': ['d2d4', 'c2c4'],
        'e2e4 e7e5 g1f3': ['b8c6'], 'e2e4 e7e6 d2d4': ['d7d5'], 'e2e4 c7c6 d2d4': ['d7d5'], 'd2d4 d7d5 c2c4': ['e7e6', 'c7c6'], 'd2d4 d7d5 g1f3': ['g8f6', 'e7e6'], 'd2d4 g8f6 c2c4': ['e7e6'],
        'd2d4 d7d5 c2c4 e7e6': ['b1c3', 'g1f3'], 'd2d4 d7d5 c2c4 c7c6': ['g1f3', 'b1c3'], 'd2d4 g8f6 c2c4 e7e6': ['g1f3', 'b1c3'],
      },
    },
  };
  const styleOf = (s) => (typeof s === 'string' ? STYLES[s] || (BOTS[s] && STYLES[BOTS[s].style]) || null : s || null);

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

  const ATKW = [0, 0, 2, 2, 3, 4, 0];   // how much each piece type counts when crowding a king
  const fileOf = new Int8Array(16);    // scratch: [colour * 8 + file] = pawns on that file
  const lines = [];                    // scratch: squares of the pal's rooks and queens
  let EW = null, EC = 0;               // the style in use and the pal's colour (set by search())
  // a style's knight bonus by square, worked out once (the evaluation runs millions of times, so integers only)
  const knights = (W) => W.kn || (W.kn = Int16Array.from(T[KNIGHT], (v) => Math.round(W.knight + (W.npst - 1) * v)));

  // W = a style (or none for the plain evaluation), bc = the pal's colour
  function evaluate(pos, W = EW, bc = EC) {
    const B = pos.board;
    let mg = [0, 0], eg = [0, 0], phase = 0, mat = [0, 0], bishops = [0, 0];
    let atk0 = 0, atk1 = 0, storm = 0, lurk = 0, nl = 0, pawns = 0, kn = 0;
    const ek0 = pos.kings[1], ek1 = pos.kings[0];   // the enemy king of white, of black
    const KN = W ? knights(W) : null;
    if (W) fileOf.fill(0);
    for (let s = 0; s < 128; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = B[s]; if (!p) continue;
      const c = p & BLACK ? 1 : 0, t = p & 7, i = idx(s, c);
      if (t === KING) { mg[c] += T.KMG[i]; eg[c] += T.KEG[i]; continue; }
      const v = VAL[t] + T[t][i];
      mg[c] += v; eg[c] += v; mat[c] += VAL[t];
      if (t === KNIGHT || t === BISHOP) phase += 1; else if (t === ROOK) phase += 2; else if (t === QUEEN) phase += 4;
      if (t === BISHOP) bishops[c]++;
      if (!W) continue;
      const ek = c ? ek1 : ek0, df0 = (s & 7) - (ek & 7), dr0 = (s >> 4) - (ek >> 4), df = df0 < 0 ? -df0 : df0, dr = dr0 < 0 ? -dr0 : dr0;
      if (t === PAWN) {
        fileOf[c * 8 + (s & 7)]++;
        if (c === bc) { pawns++; if (df <= 1) storm += c ? 6 - (s >> 4) : (s >> 4) - 1; }   // ranks marched from home
        continue;
      }
      const d = df > dr ? df : dr;
      if (d <= 2) { if (c) atk1 += ATKW[t] * (3 - d); else atk0 += ATKW[t] * (3 - d); }
      if (c !== bc) continue;
      if (t === KNIGHT) kn += KN[i];
      if ((t === KNIGHT || t === BISHOP) && (c ? (s >> 4) <= 3 : (s >> 4) >= 4)) lurk++;
      if (t === ROOK || t === QUEEN) { lines[nl++] = s; }
    }
    for (let c = 0; c < 2; c++) if (bishops[c] >= 2) { mg[c] += 30; eg[c] += 40; }
    if (W) {
      const them = bc ^ 1;
      const both = W.pawn * pawns + kn;
      mg[bc] += both + W.atk * (bc ? atk1 : atk0) + W.storm * storm + W.lurk * lurk; eg[bc] += both;
      mg[them] += W.atkOpp * (them ? atk1 : atk0);
      // a rook or queen on a file with none of the pal's pawns, at or beside the enemy king's file
      if (W.line) {
        const ekf = pos.kings[them] & 7;
        for (let j = 0; j < nl; j++) { const f = lines[j] & 7; if (f - ekf <= 1 && ekf - f <= 1 && !fileOf[bc * 8 + f]) mg[bc] += fileOf[them * 8 + f] ? W.line >> 1 : W.line; }
      }
      if (W.greed) { const g = (W.greed * mat[them] / 100) | 0; mg[them] += g; eg[them] += g; }
      if (W.trade) { const off = 8000 - mat[0] - mat[1], g = off > 0 ? (W.trade * off / 100) | 0 : 0; mg[bc] += g; eg[bc] += g; }
    }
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
    EW = styleOf(S.style); EC = pos.turn;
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

  // ---- style at the root: what a move "looks like" to the pal (checks it, forks, pins, lands by the king) ----
  const N_OFF = [33, 31, 18, 14, -33, -31, -18, -14], K_OFF = [17, 15, -17, -15, 16, -16, 1, -1];
  const DIAG = [17, 15, -17, -15], ORTH = [16, -16, 1, -1];
  function flavour(pos, m, P) {
    let b = 0;
    const t = m.promo || (m.piece & 7), me = pos.turn, them = me ^ 1, ek = pos.kings[them];
    if (m.cap && P.cap) b += P.cap;
    if (t === KNIGHT && P.hop) b += P.hop;
    if (P.zone && t !== KING && t !== PAWN && Math.max(Math.abs((m.to >> 4) - (ek >> 4)), Math.abs((m.to & 7) - (ek & 7))) <= 2) b += P.zone;
    if (P.push && t === PAWN && Math.abs((m.to & 7) - (ek & 7)) <= 1 && Math.abs((m.to >> 4) - (ek >> 4)) <= 4) b += P.push;
    if (!P.check && !P.fork && !P.pin) return b;
    pos.make(m);
    const B = pos.board;
    if (P.check && pos.inCheck()) b += P.check;
    if (P.fork || P.pin) {
      // the moved piece now hits two worthwhile targets (fork), or a piece with a bigger one behind it (pin/skewer)
      let hits = 0, pin = 0;
      const tgt = (q) => q && (q & BLACK ? 1 : 0) === them && ((q & 7) === KING || VAL[q & 7] > VAL[t] || (q & 7) >= KNIGHT && !pos.attacked(m.to, them));
      if (t === KNIGHT || t === KING) { for (const d of t === KNIGHT ? N_OFF : K_OFF) { const s = m.to + d; if (!(s & 0x88) && tgt(B[s])) hits++; } }
      else if (t === PAWN) { const f = me ? -16 : 16; for (const d of [f - 1, f + 1]) { const s = m.to + d; if (!(s & 0x88) && B[s] && (B[s] & BLACK ? 1 : 0) === them && (B[s] & 7) > PAWN) hits++; } }
      else {
        const dirs = t === BISHOP ? DIAG : t === ROOK ? ORTH : DIAG.concat(ORTH);
        for (const d of dirs) {
          let s = m.to + d, first = 0;
          while (!(s & 0x88)) {
            const q = B[s];
            if (q) {
              if (!first) { if ((q & BLACK ? 1 : 0) !== them) break; first = q; if (tgt(q)) hits++; }
              else { if ((q & BLACK ? 1 : 0) === them && (first & 7) !== KING && ((q & 7) === KING || VAL[q & 7] > VAL[first & 7])) pin++; break; }
            }
            s += d;
          }
        }
      }
      if (P.fork && hits >= 2) b += P.fork;
      if (P.pin && pin) b += P.pin;
    }
    pos.unmake();
    return b;
  }

  // a favourite opening move, if the game so far is in the pal's book (most of the time: a quarter of the
  // time the pal just thinks for itself, so openings keep changing)
  function bookMove(pos, W, rand) {
    if (!W || !W.book || pos.stack.length > 5 || rand() < 0.25) return null;
    const line = pos.stack.map((u) => u.m && C.sqName(u.m.from) + C.sqName(u.m.to)).join(' ');
    const opts = W.book[line];
    return opts ? opts[Math.floor(rand() * opts.length)] : null;
  }

  // the bot's move: search, then pick like a player of that Elo (and style) would
  function choose(pos, elo, rand = Math.random, style = null) {
    const st = strength(elo), W = styleOf(style);
    const res = search(pos, { depth: st.depth, quiesce: st.quiesce, ms: st.ms, window: Math.max(st.noise * 2, st.slipWindow), style: W });
    if (!res) return null;
    const list = res.scored;
    const best = list[0].v;
    // never miss a mate in one, and never fuzz away a forced mate
    if (best > MATE - 100) return { m: list[0].m, v: best, depth: res.depth, nodes: res.nodes };
    // a favourite opening, as long as the search doesn't think it's a mistake here
    const bk = bookMove(pos, W, rand);
    if (bk) {
      const r = list.find((x) => C.sqName(x.m.from) + C.sqName(x.m.to) === bk);
      if (r && r.v >= best - 60) return { m: r.m, v: r.v, depth: res.depth, nodes: res.nodes, book: true };
    }
    // fuzz each move's score, so equal-ish moves vary from game to game; a pal's style tips near-equal moves its way
    const P = W && W.pick;
    let pick = list.map((r) => ({ m: r.m, v: r.v + (rand() * 2 - 1) * st.noise + (P && r.v > -MATE + 100 && r.v >= best - 150 ? flavour(pos, r.m, P) : 0) })).sort((a, b) => b.v - a.v)[0];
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

  root.Bot = { BOTS, STYLES, strength, evaluate, search, choose };
})(typeof self !== 'undefined' ? self : this);
