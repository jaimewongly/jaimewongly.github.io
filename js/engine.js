/* Spider Solitaire rules (classic): no drawing in here.
   A card is { id, suit, rank, up }. A game is { suits, cols: [10 arrays], stock: [], done: [suit...],
   moves, score }. Score starts at 500, -1 per move (a deal counts), +100 per finished run. */
window.Spider = (() => {
  const SUIT_SETS = { 1: ['spades'], 2: ['spades', 'hearts'], 4: ['spades', 'hearts', 'diamonds', 'clubs'] };

  // a small seeded random (mulberry32), so a Daily deal is the same for everyone
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  function deal(suitCount, seed) {
    const set = SUIT_SETS[suitCount], R = rng(seed), cards = [];
    for (let i = 0; i < 104; i++) cards.push({ id: i, suit: set[Math.floor(i / 13) % set.length], rank: (i % 13) + 1, up: false });
    for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
    const cols = [];
    for (let c = 0; c < 10; c++) cols.push([]);
    for (let k = 0; k < 54; k++) cols[k % 10].push(cards[k]);
    cols.forEach((col) => (col[col.length - 1].up = true));
    return { suits: suitCount, seed, cols, stock: cards.slice(54), done: [], moves: 0, score: 500 };
  }

  /* the run that starts at index i of a column can be picked up: face up, one suit, each one rank lower */
  function canLift(col, i) {
    if (i < 0 || i >= col.length || !col[i].up) return false;
    for (let k = i + 1; k < col.length; k++) if (col[k].suit !== col[k - 1].suit || col[k].rank !== col[k - 1].rank - 1) return false;
    return true;
  }
  // the lowest index the top run can be lifted from
  function runStart(col) {
    let i = col.length - 1;
    if (i < 0) return -1;
    while (i > 0 && canLift(col, i - 1)) i--;
    return i;
  }
  const canDrop = (g, card, to) => { const col = g.cols[to]; return !col.length || col[col.length - 1].rank === card.rank + 1; };
  const canDeal = (g) => g.stock.length > 0 && g.cols.every((c) => c.length);

  /* apply a move; returns what happened (flipped card, finished runs) for the animations */
  function move(g, from, i, to) {
    const run = g.cols[from].splice(i);
    g.cols[to].push(...run);
    g.moves++; g.score--;
    const res = { kind: 'move', from, to, cards: run.map((c) => c.id), flipped: [], runs: [] };
    flipTop(g, from, res);
    collect(g, to, res);
    return res;
  }
  function dealRow(g) {
    const row = g.stock.splice(0, 10), res = { kind: 'deal', cards: row.map((c) => c.id), flipped: [], runs: [] };
    row.forEach((c, k) => { c.up = true; g.cols[k].push(c); });
    g.moves++; g.score--;
    for (let k = 0; k < 10; k++) collect(g, k, res);
    return res;
  }
  function flipTop(g, c, res) {
    const col = g.cols[c];
    if (col.length && !col[col.length - 1].up) { col[col.length - 1].up = true; res.flipped.push(col[col.length - 1].id); }
  }
  // a finished King-to-Ace run of one suit goes to the done pile (+100)
  function collect(g, c, res) {
    const col = g.cols[c];
    if (col.length < 13) return;
    const i = col.length - 13;
    if (col[i].rank !== 13 || !canLift(col, i)) return;
    const run = col.splice(i);
    g.done.push(run[0].suit); g.score += 100;
    res.runs.push({ col: c, cards: run.map((x) => x.id), suit: run[0].suit });
    flipTop(g, c, res);
  }
  const won = (g) => g.done.length === 8;

  /* every legal move, ranked by how much it helps; useless shuffles are left out */
  function moves(g) {
    const out = [];
    // with cards left to deal and a gap on the table, filling the gap is worth doing even if it gains nothing else
    const needFill = g.stock.length > 0 && g.cols.some((c) => !c.length);
    g.cols.forEach((col, from) => {
      if (!col.length) return;
      const top = runStart(col);
      for (let i = top; i < col.length; i++) {
        const card = col[i], below = col[i - 1];
        for (let to = 0; to < 10; to++) {
          if (to === from || !canDrop(g, card, to)) continue;
          const dest = g.cols[to], onto = dest[dest.length - 1];
          const reveals = i > 0 && !below.up, empties = i === 0;
          const sameSuit = onto && onto.suit === card.suit;
          // already sitting on its natural place: moving it gains nothing
          const sitsWell = below && below.up && below.rank === card.rank + 1 && (below.suit === card.suit || !sameSuit);
          let score = 0;
          if (!onto) {
            if (empties) continue;                              // moving a whole column to another gap gains nothing
            if (sitsWell && !needFill) continue;                // no point moving to an empty column
            score = (sitsWell ? 0.5 : 1) + (reveals ? 6 : 0) + (i > top ? 0 : 1);
          } else {
            if (sitsWell) continue;
            if (i > top && !sameSuit) continue;                 // splitting a run onto another suit
            score = (sameSuit ? 10 : 4) + (reveals ? 6 : 0) + (empties ? 3 : 0) + (i === top ? 1 : 0);
          }
          out.push({ from, i, to, score, reveals, sameSuit });
        }
      }
    });
    return out.sort((a, b) => b.score - a.score);
  }

  /* where a tapped card should go: same suit first, then any card one higher, then an empty column */
  function bestTarget(g, from, i) {
    const card = g.cols[from][i];
    let best = -1, bestScore = -1;
    for (let to = 0; to < 10; to++) {
      if (to === from || !canDrop(g, card, to)) continue;
      const dest = g.cols[to], onto = dest[dest.length - 1];
      let s = !onto ? 1 : onto.suit === card.suit ? 6 : 4;
      if (onto) s += Math.min(runLen(dest), 13) * 0.05;    // join the longer run
      if (s > bestScore) { bestScore = s; best = to; }
    }
    return best;
  }
  const runLen = (col) => (col.length ? col.length - runStart(col) : 0);

  const clone = (g) => JSON.parse(JSON.stringify(g));
  return { deal, canLift, runStart, canDrop, canDeal, move, dealRow, won, moves, bestTarget, clone, rng };
})();
