// Letter dice, rolling boards, and finding every word on a board.
// The dice are an original set made by tools/design_dice.py.
(function () {
  "use strict";

  const DICE = {
    4: [
      "A,B,I,J,N,Y", "A,L,M,P,R,U", "A,E,F,L,M,Qu", "E,L,S,T,U,Z",
      "E,I,R,S,T,U", "D,E,I,N,S,W", "A,D,E,L,R,X", "A,C,E,H,S,T",
      "B,E,H,I,P,V", "E,I,L,O,R,S", "E,H,I,P,R,T", "A,G,N,O,T,W",
      "G,I,K,N,O,T", "C,E,M,O,R,Y", "A,C,E,H,O,S", "A,D,N,O,S,T",
    ],
    5: [
      "A,F,G,H,I,T", "E,G,L,O,R,W", "B,I,L,R,U,X", "E,I,L,N,O,S",
      "A,E,M,N,O,T", "E,I,M,S,T,Z", "C,D,E,O,R,S", "A,B,C,E,N,P",
      "A,I,L,N,S,W", "D,E,J,L,O,T", "A,C,I,L,O,T", "E,M,N,R,S,U",
      "A,G,H,I,N,R", "A,D,E,M,T,V", "D,E,F,I,S,Y", "A,E,H,K,N,T",
      "B,E,O,S,T,U", "A,D,E,I,R,T", "E,I,N,P,S,Y", "E,O,R,S,T,U",
      "E,H,I,L,N,T", "A,D,O,P,Qu,R", "F,H,N,O,P,U", "A,E,R,S,W,Y",
      "A,C,E,H,O,R",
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

  // Every common word on the board (tiles are lower case, "qu" is one tile).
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
      const t = tiles[i];
      if (word.substr(pos, t.length) !== t) {
        // a lone "q" typed at the end still matches the Qu tile
        if (!(t === "qu" && pos === word.length - 1 && word[pos] === "q")) return false;
      }
      used[i] = true;
      path.push(i);
      const next = pos + t.length;
      if (next >= word.length) return true;
      for (const j of nb[i]) if (!used[j] && walk(j, next)) return true;
      used[i] = false;
      path.pop();
      return false;
    }
    for (let i = 0; i < tiles.length; i++) if (walk(i, 0)) return path;
    return null;
  }

  function newBoard(size, dict) {
    let best = null;
    for (let tries = 0; tries < 300; tries++) {
      const tiles = roll(size);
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
