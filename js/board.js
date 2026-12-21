// Letter dice, rolling boards, and finding every word on a board.
// The dice are an original set made by tools/design_dice.py.
(function () {
  "use strict";

  const DICE = {
    4: [
      "F,H,K,O,T,U", "A,D,E,S,T,U", "A,C,I,J,S,T", "A,B,E,N,R,X",
      "C,E,I,P,S,T", "B,E,I,M,O,R", "A,E,L,O,P,S", "E,N,S,T,U,W",
      "A,D,G,L,N,O", "A,H,N,O,R,V", "A,E,G,L,R,Y", "C,I,M,O,R,S",
      "D,E,I,L,Q,T", "A,E,L,P,U,Y", "E,I,N,R,T,Z", "E,H,I,M,S,W",
    ],
    5: [
      "A,D,E,I,L,M", "E,I,M,N,R,S", "A,E,I,L,N,T", "E,I,L,T,U,Y",
      "E,F,H,I,M,T", "D,E,O,P,U,Y", "A,E,H,L,P,R", "A,E,L,S,W,Z",
      "D,E,O,Q,R,S", "E,G,H,R,S,U", "A,D,O,P,R,T", "E,G,I,N,O,Y",
      "B,I,N,O,R,S", "A,B,N,T,U,X", "A,C,O,S,T,U", "E,F,I,L,O,W",
      "A,E,J,L,S,T", "A,B,C,I,M,S", "A,E,F,H,K,P", "C,D,E,G,I,N",
      "N,O,R,T,U,W", "D,I,N,O,T,V", "A,C,E,O,R,S", "E,H,N,O,R,T",
      "A,E,N,R,S,T",
    ],
  };

  // A board is re-rolled until it has at least this many common words and
  // one word of 6+ letters, so nobody gets a dud.
  const MIN_WORDS = { 4: 35, 5: 90 };

  function neighbours(size) {
    const out = [];
    for (let i = 0; i < size * size; i++) {
      const r = Math.floor(i / size), c = i % size, list = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const rr = r + dr, cc = c + dc;
          if ((dr || dc) && rr >= 0 && rr < size && cc >= 0 && cc < size) {
            list.push(rr * size + cc);
          }
        }
      }
      out.push(list);
    }
    return out;
  }

  function adjacent(size, a, b) {
    const ra = Math.floor(a / size), ca = a % size;
    const rb = Math.floor(b / size), cb = b % size;
    return a !== b && Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1;
  }

  function roll(size, rng = Math.random) {
    const dice = DICE[size].slice();
    for (let i = dice.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [dice[i], dice[j]] = [dice[j], dice[i]];
    }
    return dice.map((d) => {
      const faces = d.split(",");
      return faces[Math.floor(rng() * faces.length)].toLowerCase();
    });
  }

  // Every common word on the board (tiles are single lower-case letters).
  function solve(tiles, size, dict) {
    const nb = neighbours(size);
    const found = new Set();
    const used = new Array(tiles.length).fill(false);
    function walk(i, word) {
      word += tiles[i];
      const isWord = word.length >= 3 && dict.common.has(word);
      if (isWord) found.add(word);
      if (!dict.prefixes.has(word)) return;
      used[i] = true;
      for (const j of nb[i]) if (!used[j]) walk(j, word);
      used[i] = false;
    }
    for (let i = 0; i < tiles.length; i++) walk(i, "");
    return found;
  }

  // Find a path that spells `word` (for typing). Returns tile indexes or null.
  function findPath(tiles, size, word) {
    const nb = neighbours(size);
    const used = new Array(tiles.length).fill(false);
    const path = [];
    function walk(i, pos) {
      if (word[pos] !== tiles[i]) return false;
      used[i] = true;
      path.push(i);
      const next = pos + 1;
      if (next >= word.length) return true;
      for (const j of nb[i]) if (!used[j] && walk(j, next)) return true;
      used[i] = false;
      path.pop();
      return false;
    }
    for (let i = 0; i < tiles.length; i++) if (walk(i, 0)) return path;
    return null;
  }

  // A Q is only useful next to a U.
  function qHasU(tiles, size) {
    const nb = neighbours(size);
    return tiles.every((t, i) => t !== "q" || nb[i].some((j) => tiles[j] === "u"));
  }

  function newBoard(size, dict, rng) {
    let best = null;
    for (let tries = 0; tries < 300; tries++) {
      const tiles = roll(size, rng || Math.random);
      if (!qHasU(tiles, size)) continue;
      const words = solve(tiles, size, dict);
      let long = false;
      for (const w of words) if (w.length >= 6) { long = true; break; }
      if (words.size >= MIN_WORDS[size] && long) return { tiles, words };
      if (!best || words.size > best.words.size) best = { tiles, words };
    }
    return best;
  }

  window.Board = { DICE, roll, solve, findPath, newBoard, adjacent };
})();
