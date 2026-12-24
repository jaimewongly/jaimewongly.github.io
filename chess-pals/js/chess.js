/* Chess Pals: the rules of chess. Works in the page and in the bot's Web Worker (no DOM).
   Board: 0x88 (128 squares; sq & 0x88 means off the board). a1 = 0, h1 = 7, a8 = 0x70, h8 = 0x77.
   A piece is colour | type: colour 0 = white, 8 = black; type 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king.
   Full rules: castling, en passant, promotion, check, mate, stalemate, the 50-move rule,
   threefold repetition and insufficient material. */
(function (root) {
  'use strict';
  const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6, BLACK = 8;
  const N_OFF = [33, 31, 18, 14, -33, -31, -18, -14];
  const B_OFF = [17, 15, -17, -15];
  const R_OFF = [16, -16, 1, -1];
  const K_OFF = [17, 15, -17, -15, 16, -16, 1, -1];
  const CASTLE = { WK: 1, WQ: 2, BK: 4, BQ: 8 };
  const LETTER = ' pnbrqk';
  const FILES = 'abcdefgh';

  const sqName = (s) => FILES[s & 7] + ((s >> 4) + 1);
  const sqOf = (name) => FILES.indexOf(name[0]) + ((+name[1] - 1) << 4);
  const colourOf = (p) => (p & BLACK ? 1 : 0);
  const typeOf = (p) => p & 7;

  // zobrist keys (two 32-bit halves, so repetition checks are practically exact)
  let seed = 0x9e3779b9;
  const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed >>> 0; };
  const ZP = [], ZP2 = [];
  for (let p = 0; p < 16; p++) { ZP[p] = new Uint32Array(128); ZP2[p] = new Uint32Array(128); for (let s = 0; s < 128; s++) { ZP[p][s] = rnd(); ZP2[p][s] = rnd(); } }
  const ZSIDE = [rnd(), rnd()], ZC = [], ZC2 = [], ZE = [], ZE2 = [];
  for (let i = 0; i < 16; i++) { ZC[i] = rnd(); ZC2[i] = rnd(); }
  for (let i = 0; i < 8; i++) { ZE[i] = rnd(); ZE2[i] = rnd(); }

  // castling rights lost when a piece leaves or lands on these squares
  const CASTLE_MASK = new Uint8Array(128).fill(15);
  CASTLE_MASK[0x04] = 15 & ~(CASTLE.WK | CASTLE.WQ); CASTLE_MASK[0x00] = 15 & ~CASTLE.WQ; CASTLE_MASK[0x07] = 15 & ~CASTLE.WK;
  CASTLE_MASK[0x74] = 15 & ~(CASTLE.BK | CASTLE.BQ); CASTLE_MASK[0x70] = 15 & ~CASTLE.BQ; CASTLE_MASK[0x77] = 15 & ~CASTLE.BK;

  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  class Position {
    constructor(fen = START) { this.load(fen); }

    load(fen) {
      const [placement, side, castle, ep, half, full] = fen.trim().split(/\s+/);
      this.board = new Uint8Array(128);
      this.kings = [-1, -1];
      let r = 7, f = 0;
      for (const ch of placement) {
        if (ch === '/') { r--; f = 0; continue; }
        if (/\d/.test(ch)) { f += +ch; continue; }
        const t = LETTER.indexOf(ch.toLowerCase()), p = t | (ch === ch.toLowerCase() ? BLACK : 0), s = (r << 4) | f;
        this.board[s] = p; if (t === KING) this.kings[colourOf(p)] = s; f++;
      }
      this.turn = side === 'b' ? 1 : 0;
      this.castle = 0;
      if (castle && castle !== '-') for (const c of castle) this.castle |= { K: 1, Q: 2, k: 4, q: 8 }[c] || 0;
      this.ep = ep && ep !== '-' ? sqOf(ep) : -1;
      this.half = +half || 0; this.full = +full || 1;
      this.stack = [];      // undo records
      this.hashes = [];     // hash of every earlier position, for repetition
      this.hashNow();
    }

    hashNow() {
      let a = 0, b = 0;
      for (let s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } const p = this.board[s]; if (p) { a ^= ZP[p][s]; b ^= ZP2[p][s]; } }
      if (this.turn) { a ^= ZSIDE[0]; b ^= ZSIDE[1]; }
      a ^= ZC[this.castle]; b ^= ZC2[this.castle];
      if (this.ep >= 0) { a ^= ZE[this.ep & 7]; b ^= ZE2[this.ep & 7]; }
      this.h1 = a >>> 0; this.h2 = b >>> 0;
    }
    key() { return this.h1 * 4294967296 + this.h2; }

    fen() {
      let out = '';
      for (let r = 7; r >= 0; r--) {
        let empty = 0;
        for (let f = 0; f < 8; f++) {
          const p = this.board[(r << 4) | f];
          if (!p) { empty++; continue; }
          if (empty) { out += empty; empty = 0; }
          const l = LETTER[typeOf(p)]; out += p & BLACK ? l : l.toUpperCase();
        }
        if (empty) out += empty;
        if (r) out += '/';
      }
      let c = ''; if (this.castle & 1) c += 'K'; if (this.castle & 2) c += 'Q'; if (this.castle & 4) c += 'k'; if (this.castle & 8) c += 'q';
      return `${out} ${this.turn ? 'b' : 'w'} ${c || '-'} ${this.ep >= 0 ? sqName(this.ep) : '-'} ${this.half} ${this.full}`;
    }

    // is square s attacked by colour `by`?
    attacked(s, by) {
      const B = this.board, col = by ? BLACK : 0;
      // pawns
      const pd = by ? 16 : -16;
      for (const d of [pd - 1, pd + 1]) { const t = s + d; if (!(t & 0x88) && B[t] === (col | PAWN)) return true; }
      for (const d of N_OFF) { const t = s + d; if (!(t & 0x88) && B[t] === (col | KNIGHT)) return true; }
      for (const d of K_OFF) { const t = s + d; if (!(t & 0x88) && B[t] === (col | KING)) return true; }
      for (const d of B_OFF) { let t = s + d; while (!(t & 0x88)) { const p = B[t]; if (p) { if (p === (col | BISHOP) || p === (col | QUEEN)) return true; break; } t += d; } }
      for (const d of R_OFF) { let t = s + d; while (!(t & 0x88)) { const p = B[t]; if (p) { if (p === (col | ROOK) || p === (col | QUEEN)) return true; break; } t += d; } }
      return false;
    }
    inCheck(side = this.turn) { return this.attacked(this.kings[side], side ^ 1); }

    // every move, ignoring whether it leaves your own king in check. A move is
    // { from, to, piece, cap (captured piece), promo (type), flag: 'n' normal, 'd' double push, 'e' en passant, 'k'/'q' castle }
    pseudo(capturesOnly = false) {
      const B = this.board, me = this.turn, col = me ? BLACK : 0, out = [];
      const add = (from, to, piece, cap, flag = 'n') => {
        if (typeOf(piece) === PAWN && ((to >> 4) === 7 || (to >> 4) === 0)) for (const pr of [QUEEN, ROOK, BISHOP, KNIGHT]) out.push({ from, to, piece, cap, promo: pr, flag });
        else out.push({ from, to, piece, cap, promo: 0, flag });
      };
      for (let s = 0; s < 128; s++) {
        if (s & 0x88) { s += 7; continue; }
        const p = B[s]; if (!p || colourOf(p) !== me) continue;
        const t = typeOf(p);
        if (t === PAWN) {
          const dir = me ? -16 : 16, startRank = me ? 6 : 1, one = s + dir;
          if (!capturesOnly || ((one >> 4) === 7 || (one >> 4) === 0)) {
            if (!(one & 0x88) && !B[one]) {
              add(s, one, p, 0);
              const two = one + dir;
              if (!capturesOnly && (s >> 4) === startRank && !B[two]) add(s, two, p, 0, 'd');
            }
          }
          for (const d of [dir - 1, dir + 1]) {
            const x = s + d; if (x & 0x88) continue;
            if (B[x] && colourOf(B[x]) !== me) add(s, x, p, B[x]);
            else if (x === this.ep) add(s, x, p, (me ? 0 : BLACK) | PAWN, 'e');
          }
        } else if (t === KNIGHT || t === KING) {
          for (const d of t === KNIGHT ? N_OFF : K_OFF) {
            const x = s + d; if (x & 0x88) continue;
            const q = B[x];
            if (!q) { if (!capturesOnly) add(s, x, p, 0); } else if (colourOf(q) !== me) add(s, x, p, q);
          }
          if (t === KING && !capturesOnly) {
            // castling: rights, empty squares between, and the king may not be in, pass through or land in check
            const home = me ? 0x74 : 0x04, them = me ^ 1;
            if (s === home && !this.attacked(home, them)) {
              const kBit = me ? CASTLE.BK : CASTLE.WK, qBit = me ? CASTLE.BQ : CASTLE.WQ;
              if (this.castle & kBit && !B[home + 1] && !B[home + 2] && B[home + 3] === (col | ROOK) && !this.attacked(home + 1, them) && !this.attacked(home + 2, them)) add(s, home + 2, p, 0, 'k');
              if (this.castle & qBit && !B[home - 1] && !B[home - 2] && !B[home - 3] && B[home - 4] === (col | ROOK) && !this.attacked(home - 1, them) && !this.attacked(home - 2, them)) add(s, home - 2, p, 0, 'q');
            }
          }
        } else {
          const offs = t === BISHOP ? B_OFF : t === ROOK ? R_OFF : K_OFF;
          for (const d of offs) {
            let x = s + d;
            while (!(x & 0x88)) {
              const q = B[x];
              if (!q) { if (!capturesOnly) add(s, x, p, 0); }
              else { if (colourOf(q) !== me) add(s, x, p, q); break; }
              x += d;
            }
          }
        }
      }
      return out;
    }

    make(m) {
      const B = this.board, me = this.turn;
      this.stack.push({ m, castle: this.castle, ep: this.ep, half: this.half, h1: this.h1, h2: this.h2 });
      this.hashes.push(this.key());
      let a = this.h1, b = this.h2;
      const xor = (p, s) => { a ^= ZP[p][s]; b ^= ZP2[p][s]; };
      // move the piece
      xor(m.piece, m.from); B[m.from] = 0;
      if (m.flag === 'e') { const cs = m.to + (me ? 16 : -16); xor(B[cs], cs); B[cs] = 0; }
      else if (m.cap) xor(m.cap, m.to);
      const placed = m.promo ? (m.piece & BLACK) | m.promo : m.piece;
      B[m.to] = placed; xor(placed, m.to);
      if (typeOf(m.piece) === KING) {
        this.kings[me] = m.to;
        if (m.flag === 'k') { const rf = m.from + 3, rt = m.from + 1; xor(B[rf], rf); B[rt] = B[rf]; B[rf] = 0; xor(B[rt], rt); }
        if (m.flag === 'q') { const rf = m.from - 4, rt = m.from - 1; xor(B[rf], rf); B[rt] = B[rf]; B[rf] = 0; xor(B[rt], rt); }
      }
      // rights, en passant, clocks, side
      a ^= ZC[this.castle]; b ^= ZC2[this.castle];
      this.castle &= CASTLE_MASK[m.from] & CASTLE_MASK[m.to];
      a ^= ZC[this.castle]; b ^= ZC2[this.castle];
      if (this.ep >= 0) { a ^= ZE[this.ep & 7]; b ^= ZE2[this.ep & 7]; }
      this.ep = m.flag === 'd' ? (m.from + m.to) >> 1 : -1;
      if (this.ep >= 0) { a ^= ZE[this.ep & 7]; b ^= ZE2[this.ep & 7]; }
      this.half = typeOf(m.piece) === PAWN || m.cap ? 0 : this.half + 1;
      if (me) this.full++;
      this.turn ^= 1; a ^= ZSIDE[0]; b ^= ZSIDE[1];
      this.h1 = a >>> 0; this.h2 = b >>> 0;
    }

    unmake() {
      const u = this.stack.pop(); if (!u) return null;
      this.hashes.pop();
      const m = u.m, B = this.board;
      this.turn ^= 1;
      const me = this.turn;
      if (me) this.full--;
      B[m.from] = m.piece;
      B[m.to] = m.flag === 'e' ? 0 : m.cap;
      if (m.flag === 'e') B[m.to + (me ? 16 : -16)] = m.cap;
      if (typeOf(m.piece) === KING) {
        this.kings[me] = m.from;
        if (m.flag === 'k') { B[m.from + 3] = B[m.from + 1]; B[m.from + 1] = 0; }
        if (m.flag === 'q') { B[m.from - 4] = B[m.from - 1]; B[m.from - 1] = 0; }
      }
      this.castle = u.castle; this.ep = u.ep; this.half = u.half; this.h1 = u.h1; this.h2 = u.h2;
      return m;
    }

    // a null move (pass), for the bot's search only
    makeNull() {
      this.stack.push({ m: null, castle: this.castle, ep: this.ep, half: this.half, h1: this.h1, h2: this.h2 });
      this.hashes.push(this.key());
      let a = this.h1, b = this.h2;
      if (this.ep >= 0) { a ^= ZE[this.ep & 7]; b ^= ZE2[this.ep & 7]; }
      this.ep = -1; this.turn ^= 1; a ^= ZSIDE[0]; b ^= ZSIDE[1];
      this.h1 = a >>> 0; this.h2 = b >>> 0;
    }
    unmakeNull() { const u = this.stack.pop(); this.hashes.pop(); this.turn ^= 1; this.ep = u.ep; this.h1 = u.h1; this.h2 = u.h2; }

    legal() {
      const out = [], me = this.turn;
      for (const m of this.pseudo()) { this.make(m); if (!this.attacked(this.kings[me], me ^ 1)) out.push(m); this.unmake(); }
      return out;
    }

    // how many times the current position has appeared (counting now)
    repeats() {
      const k = this.key(); let n = 1;
      // only positions since the last pawn move or capture can repeat
      for (let i = this.hashes.length - 2, back = 2; i >= 0 && back <= this.half; i -= 2, back += 2) if (this.hashes[i] === k) n++;
      return n;
    }

    insufficient() {
      const minors = [], others = [];
      for (let s = 0; s < 128; s++) {
        if (s & 0x88) { s += 7; continue; }
        const p = this.board[s]; if (!p) continue;
        const t = typeOf(p);
        if (t === KING) continue;
        if (t === BISHOP || t === KNIGHT) minors.push({ t, c: colourOf(p), sq: ((s >> 4) + (s & 7)) & 1 }); else others.push(p);
      }
      if (others.length) return false;
      if (minors.length <= 1) return true;
      // only bishops, all on the same square colour
      return minors.every((m) => m.t === BISHOP && m.sq === minors[0].sq);
    }

    // the game's state: { over, result: '1-0' | '0-1' | '1/2-1/2', reason }
    status() {
      const moves = this.legal();
      if (!moves.length) {
        if (this.inCheck()) return { over: true, result: this.turn ? '1-0' : '0-1', reason: 'checkmate', moves };
        return { over: true, result: '1/2-1/2', reason: 'stalemate', moves };
      }
      if (this.half >= 100) return { over: true, result: '1/2-1/2', reason: 'fifty', moves };
      if (this.repeats() >= 3) return { over: true, result: '1/2-1/2', reason: 'repetition', moves };
      if (this.insufficient()) return { over: true, result: '1/2-1/2', reason: 'material', moves };
      return { over: false, moves };
    }

    // standard algebraic notation for a legal move m, played from this position
    san(m, legalMoves = this.legal()) {
      let s;
      const t = typeOf(m.piece);
      if (m.flag === 'k') s = 'O-O';
      else if (m.flag === 'q') s = 'O-O-O';
      else {
        s = '';
        if (t === PAWN) { if (m.cap) s = FILES[m.from & 7]; }
        else {
          s = LETTER[t].toUpperCase();
          const twins = legalMoves.filter((o) => o.to === m.to && o.piece === m.piece && o.from !== m.from);
          if (twins.length) {
            const sameFile = twins.some((o) => (o.from & 7) === (m.from & 7)), sameRank = twins.some((o) => (o.from >> 4) === (m.from >> 4));
            if (!sameFile) s += FILES[m.from & 7];
            else if (!sameRank) s += (m.from >> 4) + 1;
            else s += sqName(m.from);
          }
        }
        if (m.cap) s += 'x';
        s += sqName(m.to);
        if (m.promo) s += '=' + LETTER[m.promo].toUpperCase();
      }
      this.make(m);
      if (this.inCheck()) s += this.legal().length ? '+' : '#';
      this.unmake();
      return s;
    }

    // find the legal move from -> to (and promotion type, if any)
    find(from, to, promo = QUEEN) {
      const all = this.legal().filter((m) => m.from === from && m.to === to);
      return all.find((m) => !m.promo || m.promo === promo) || null;
    }
  }

  const api = { Position, START, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, BLACK, sqName, sqOf, colourOf, typeOf, LETTER, FILES };
  root.Chess = api;
})(typeof self !== 'undefined' ? self : this);
