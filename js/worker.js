/* Chess Pals: the bots think here, so the board never freezes. */
importScripts('chess.js?v=20261220', 'bot.js?v=20261220bun');
// message: { id, fen (the game's start), moves: [[from, to, promo], ...], elo }
onmessage = (e) => {
  const { id, fen, moves, elo } = e.data;
  const pos = new Chess.Position(fen);
  for (const [f, t, pr] of moves) { const m = pos.find(f, t, pr || Chess.QUEEN); if (m) pos.make(m); }
  const r = Bot.choose(pos, elo);
  postMessage({ id, move: r ? [r.m.from, r.m.to, r.m.promo] : null, score: r ? r.v : 0, depth: r ? r.depth : 0, nodes: r ? r.nodes : 0 });
};
