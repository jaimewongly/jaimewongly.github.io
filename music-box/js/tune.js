/* Music Box: the puzzle. A music-box drum is a grid: columns are beats (left to right), rows are notes of a
 * pentatonic scale (row 0 is the lowest). Each beat holds one pin, or two (a chord) where the beat is marked.
 * Clues: an arrow between every two neighbouring beats (the tune steps up or down one note, leaps up or down two
 * notes or more, or stays on the same note; for a chord the top note counts), a count for each note (how many
 * times it plays), and a few pins that come already in the drum. Some arrows (and on Hard one count) are left
 * blank on the harder settings.
 *
 * Every puzzle is made backwards from a pleasant tune and kept only when the counting solver below finds exactly
 * one answer. tools/check.html proves that again with a second, separate solver.
 *
 * A puzzle: { B, K, ch: [1|2 per beat], sol: [[rows] per beat], arrows: ["u"|"d"|"U"|"D"|"s"|null], counts:
 * [n|null per note], givens: [[beat, row]], name, seed, size, diff }. Codes: u/d one note up/down, U/D two or
 * more up/down, s the same note, null a blank arrow. */
window.Tune = (function () {
  "use strict";
  const SIZES = ["small", "large"];
  // beats and notes for each size; chords on Hard; how many arrows may be left blank; a helping pin on Easy
  const DIFFS = {
    easy: { beats: { small: 6, large: 8 }, notes: { small: 5, large: 5 }, chords: { small: 0, large: 0 }, blank: 0, blankCounts: 0, help: 1 },
    medium: { beats: { small: 8, large: 10 }, notes: { small: 6, large: 6 }, chords: { small: 0, large: 0 }, blank: 0.55, blankCounts: 1, help: 0 },
    hard: { beats: { small: 8, large: 10 }, notes: { small: 7, large: 7 }, chords: { small: 2, large: 3 }, blank: 0.65, blankCounts: 2, help: 0 },
  };
  const beatCount = (size, diff) => DIFFS[diff].beats[size];

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- arrows ---------- */
  function rel(a, b) { const d = b - a; return d === 0 ? "s" : d === 1 ? "u" : d === -1 ? "d" : d > 0 ? "U" : "D"; }
  function relOk(code, a, b) {
    const d = b - a;
    switch (code) {
      case "s": return d === 0;
      case "u": return d === 1;
      case "d": return d === -1;
      case "U": return d >= 2;
      case "D": return d <= -2;
      default: return true;
    }
  }
  const top = (rows) => Math.max(...rows);

  /* ---------- the counting solver (dynamic programming over beats) ---------- */
  // every way to fill one beat that keeps its given pins
  function beatOptions(p, c) {
    const given = p.givens.filter((g) => g[0] === c).map((g) => g[1]);
    const out = [];
    if (p.ch[c] === 1) {
      for (let r = 0; r < p.K; r++) if (given.every((g) => g === r)) out.push({ rows: [r], top: r });
    } else {
      for (let lo = 0; lo < p.K; lo++) for (let hi = lo + 1; hi < p.K; hi++) if (given.every((g) => g === lo || g === hi)) out.push({ rows: [lo, hi], top: hi });
    }
    return out;
  }
  // how many answers fit the clues (stops counting at cap)
  function count(p, cap = 2) {
    const { B, K } = p, opts = [], known = p.counts.map((x) => x != null), rem = p.counts.map((x) => (x == null ? 0 : x));
    for (let c = 0; c < B; c++) opts.push(beatOptions(p, c));
    const pinsFrom = []; pinsFrom[B] = 0;
    for (let c = B - 1; c >= 0; c--) pinsFrom[c] = pinsFrom[c + 1] + p.ch[c];
    const allKnown = known.every(Boolean), memo = new Map(), BASE = B + 2;
    let need = rem.reduce((a, b) => a + b, 0);
    function rec(c, prev) {
      if (c === B) return need === 0 ? 1 : 0;
      const left = B - c;
      if (need > pinsFrom[c] || (allKnown && need !== pinsFrom[c])) return 0;
      for (let r = 0; r < K; r++) if (rem[r] > left) return 0;
      // the previous top note only matters if the next arrow is shown
      const pv = c > 0 && p.arrows[c - 1] ? prev : -1;
      let code = 0; for (let r = 0; r < K; r++) code = code * BASE + rem[r];
      const key = (code * (K + 1) + (pv + 1)) * (B + 1) + c;
      const m = memo.get(key); if (m !== undefined) return m;
      const a = c > 0 ? p.arrows[c - 1] : null;
      let total = 0;
      for (const o of opts[c]) {
        if (a && !relOk(a, pv, o.top)) continue;
        if (o.rows.some((r) => known[r] && rem[r] === 0)) continue;
        o.rows.forEach((r) => { if (known[r]) { rem[r]--; need--; } });
        total += rec(c + 1, o.top);
        o.rows.forEach((r) => { if (known[r]) { rem[r]++; need++; } });
        if (total >= cap) break;
      }
      memo.set(key, total);
      return total;
    }
    return rec(0, -1);
  }

  /* ---------- logic only, no guessing (2026-12-31) ---------- */
  // Works a drum out the way a person does, never guessing. Each beat keeps the ways it could still be filled:
  // - an arrow keeps a way for one beat only while the beat beside it still has a way that fits the arrow;
  // - a note's count: when the beats that surely play it already make the count, no other beat plays it; when
  //   the beats that still could play it are just enough, they all do;
  // - one blank count is the pins left over (every beat's pins are known, so the counts add up to that).
  // A tune is only handed out when this finishes it, so there is always a sure next pin (and one answer).
  // `passes` stops early (for the hint). Returns { ok, cand } (cand[beat] = list of beatOptions).
  function logic(p, passes = Infinity, pins = null) {
    const { B, K } = p, cand = [];
    for (let c = 0; c < B; c++) {
      let o = beatOptions(p, c);
      if (pins && pins[c] && pins[c].length) o = o.filter((x) => pins[c].every((r) => x.rows.includes(r)));
      cand.push(o);
    }
    const counts = p.counts.slice(), blanks = counts.map((k, r) => (k == null ? r : -1)).filter((r) => r >= 0);
    if (blanks.length === 1) counts[blanks[0]] = p.ch.reduce((a, b) => a + b, 0) - counts.reduce((a, k) => a + (k || 0), 0);
    for (let changed = true, pass = 0; changed && pass < passes; pass++) {
      changed = false;
      for (let c = 0; c + 1 < B; c++) {
        const a = p.arrows[c];
        if (!a) continue;
        const L = cand[c].filter((x) => cand[c + 1].some((y) => relOk(a, x.top, y.top)));
        const R = cand[c + 1].filter((y) => L.some((x) => relOk(a, x.top, y.top)));
        if (!L.length || !R.length) return { ok: false, cand };
        if (L.length !== cand[c].length) { cand[c] = L; changed = true; }
        if (R.length !== cand[c + 1].length) { cand[c + 1] = R; changed = true; }
      }
      for (let r = 0; r < K; r++) {
        const k = counts[r];
        if (k == null) continue;
        let sure = 0, may = 0;
        for (let c = 0; c < B; c++) { if (cand[c].every((x) => x.rows.includes(r))) sure++; if (cand[c].some((x) => x.rows.includes(r))) may++; }
        if (sure > k || may < k) return { ok: false, cand };
        if (sure === may) continue;
        for (let c = 0; c < B; c++) {
          const all = cand[c].every((x) => x.rows.includes(r)), some = cand[c].some((x) => x.rows.includes(r));
          if (all || !some) continue;
          const nw = cand[c].filter((x) => x.rows.includes(r) === (may === k));
          if (!nw.length) return { ok: false, cand };
          if (nw.length !== cand[c].length) { cand[c] = nw; changed = true; }
        }
      }
    }
    return { ok: cand.every((o) => o.length === 1), cand };
  }

  /* ---------- a pleasant tune ---------- */
  // mostly steps, some small leaps, never more than two of one note in a row, and it ends on the home note
  function melody(B, K, rnd, minDistinct) {
    const homes = K >= 6 ? [0, 5] : [0];
    for (let tries = 0; tries < 200; tries++) {
      let r = Math.floor(rnd() * Math.min(K, 4));
      const out = [r];
      let ok = true;
      for (let i = 1; i < B - 1 && ok; i++) {
        let next = -1;
        for (let g = 0; g < 40; g++) {
          const x = rnd(), mag = x < 0.12 ? 0 : x < 0.6 ? 1 : x < 0.87 ? 2 : 3;
          const n = r + (rnd() < 0.5 ? -mag : mag);
          if (n < 0 || n >= K) continue;
          if (mag === 0 && out.length >= 2 && out[out.length - 2] === r) continue;   // no third same note
          if (mag === 3 && out.length >= 2 && Math.abs(out[out.length - 2] - r) >= 3) continue;   // no two big leaps in a row
          next = n; break;
        }
        if (next < 0) ok = false; else { out.push(next); r = next; }
      }
      if (!ok) continue;
      // home at the end: the nearest home note, reached by a step or a small leap
      const last = homes.slice().sort((a, b) => Math.abs(a - r) - Math.abs(b - r))[0];
      if (Math.abs(last - r) > 3) continue;
      if (last === r && out[out.length - 2] === r) continue;
      out.push(last);
      if (new Set(out).size < minDistinct) continue;
      return out;
    }
    return null;
  }

  // a name for the tune, for the brass plate and the tune book
  const NAME_A = ["Teacup", "Lantern", "Snowdrop", "Pebble", "Hazelnut", "Moonlit", "Puddle", "Clover", "Marmalade", "Willow",
    "Ribbon", "Biscuit", "Acorn", "Meadow", "Raindrop", "Thimble", "Honey", "Lighthouse", "Pinecone", "Starlit", "Velvet",
    "Peppermint", "Sunday", "Windowsill", "Firefly", "Plum", "Daisy", "Harbour", "Cocoa", "Snowglobe", "Button", "Maple",
    "Seashell", "Teapot", "Blossom", "Paper Boat", "Rooftop", "Candle", "Lullaby Hill", "Garden Gate", "Sleepy Fox", "Mitten",
    "Orchard", "Kite", "Quilt", "Cinnamon", "Little Bear", "Rainy Day", "Tin Soldier", "Wishing Well"];
  const NAME_B = ["Lullaby", "Song", "Waltz", "Ditty", "Air", "Serenade", "Jig", "Carol", "Tune", "Polka", "March", "Melody",
    "Round", "Hum", "Minuet", "Reverie"];
  function tuneName(rnd) { return `${NAME_A[Math.floor(rnd() * NAME_A.length)]} ${NAME_B[Math.floor(rnd() * NAME_B.length)]}`; }

  /* ---------- making a puzzle ---------- */
  function clues(p) {
    p.arrows = []; for (let c = 0; c + 1 < p.B; c++) p.arrows.push(rel(top(p.sol[c]), top(p.sol[c + 1])));
    p.counts = Array(p.K).fill(0); p.sol.forEach((rows) => rows.forEach((r) => p.counts[r]++));
  }
  function generate(size, diff, seed) {
    const D = DIFFS[diff]; if (!D || !D.beats[size]) throw new Error("no such size");
    const B = D.beats[size], K = D.notes[size], nCh = D.chords[size], rnd = rng(seed);
    const minDistinct = diff === "hard" ? K - 2 : Math.min(K - 1, B - 2);
    // Medium and Hard make a few fair tunes and keep the one whose clues lean on each other most
    // (fewest pins given, most blanks, and the arrows alone leaving the most tunes open, so the counts must join in)
    const want = diff === "easy" ? 1 : diff === "medium" ? 5 : 4;
    let best = null, bestScore = -Infinity, made = 0;
    const depth = (p) => {
      const saved = p.counts; p.counts = p.counts.map(() => null);
      const open = count(p, 4096); p.counts = saved;
      return p.arrows.filter((a) => !a).length + 2 * p.counts.filter((k) => k == null).length - 2 * p.givens.length + Math.log2(open) / 2;
    };
    for (let tries = 0; tries < 160 && made < want; tries++) {
      const mel = melody(B, K, rnd, minDistinct); if (!mel) continue;
      const p = { B, K, seed: seed >>> 0, size, diff, ch: Array(B).fill(1), sol: mel.map((r) => [r]), givens: [] };
      // chords: a second, lower note two or three notes under the tune, on beats that aren't side by side
      if (nCh) {
        const spots = shuffle([...Array(B).keys()].filter((c) => mel[c] >= 2), rnd).sort((a, b) => (a % 2) - (b % 2));
        const pick = [];
        for (const c of spots) if (pick.length < nCh && !pick.some((q) => Math.abs(q - c) < 2)) pick.push(c);
        if (pick.length < nCh) continue;
        pick.forEach((c) => { const lo = mel[c] - (rnd() < 0.5 || mel[c] < 3 ? 2 : 3); p.ch[c] = 2; p.sol[c] = [lo, mel[c]]; });
      }
      clues(p);
      // pins that come in the drum, one at a time, each the one that rules out the most, until one answer is left
      const pool = []; p.sol.forEach((rows, c) => rows.forEach((r) => pool.push([c, r])));
      let n = count(p, 1e9), guard = 0;
      while (n > 1 && guard++ < 30) {
        let best = null, bn = Infinity;
        for (const g of shuffle(pool.filter((g) => !p.givens.some((h) => h[0] === g[0] && h[1] === g[1])), rnd)) {
          p.givens.push(g); const k = count(p, bn); p.givens.pop();
          if (k < bn) { bn = k; best = g; }
        }
        if (!best) break;
        p.givens.push(best); n = bn;
      }
      if (n !== 1) continue;
      // one answer is not enough: it must be worked out without guessing (logic above). While the logic is stuck,
      // put in the pin (from a stuck beat) that settles the most.
      const left = (lg) => lg.cand.reduce((a, o) => a + o.length, 0);
      let lg = logic(p);
      for (let guard2 = 0; !lg.ok && guard2 < 2 * B; guard2++) {
        let pin = null, pinLg = null;
        lg.cand.forEach((o, c) => {
          if (o.length < 2) return;
          for (const r of p.sol[c]) {
            if (p.givens.some((g) => g[0] === c && g[1] === r)) continue;
            p.givens.push([c, r]); const t = logic(p); p.givens.pop();
            if (!pinLg || left(t) < left(pinLg)) { pin = [c, r]; pinLg = t; }
          }
        });
        if (!pin) break;
        p.givens.push(pin); lg = pinLg;
      }
      if (!lg.ok) continue;
      const fair = () => logic(p).ok;
      // blank arrows (and a blank count on Hard), as many as stay fair
      const maxBlank = Math.floor(D.blank * (B - 1));
      let blanks = 0;
      for (const i of shuffle([...Array(B - 1).keys()], rnd)) {
        if (blanks >= maxBlank) break;
        const a = p.arrows[i]; p.arrows[i] = null;
        if (fair()) blanks++; else p.arrows[i] = a;
      }
      let blankCounts = 0;
      for (const r of shuffle([...Array(K).keys()], rnd)) {
        if (blankCounts >= D.blankCounts) break;
        const k = p.counts[r]; p.counts[r] = null;
        if (fair()) blankCounts++; else p.counts[r] = k;
      }
      // then any given pin that's no longer needed goes
      for (const g of shuffle(p.givens.slice(), rnd)) {
        const i = p.givens.indexOf(g); p.givens.splice(i, 1);
        if (!fair()) p.givens.splice(i, 0, g);
      }
      // Easy starts with a helping pin (the first beat's, if it isn't there yet)
      for (let h = 0; h < D.help && p.givens.length < 2; h++) {
        const free = pool.filter((g) => !p.givens.some((q) => q[0] === g[0] && q[1] === g[1]));
        if (free.length) p.givens.push(free.find((g) => g[0] === 0) || free[Math.floor(rnd() * free.length)]);
      }
      // the harder settings must ask for real thinking: some blank arrows
      if (diff !== "easy" && blanks < Math.max(1, Math.floor(maxBlank / 2))) continue;
      p.givens.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      p.name = tuneName(rnd);
      made++;
      const sc = want > 1 ? depth(p) : 0;
      if (sc > bestScore) { best = p; bestScore = sc; }
    }
    if (best) return best;
    throw new Error("could not make a tune");
  }

  /* ---------- checking a board ---------- */
  // pins: [[rows] per beat]. Returns what each clue thinks: arrows "ok" | "bad" | "" (not both beats full),
  // counts "ok" | "over" | "", and whether the whole drum is a right answer.
  function judge(p, pins) {
    const full = pins.map((rows, c) => rows.length === p.ch[c]);
    const arrows = p.arrows.map((a, i) => {
      if (!a || !full[i] || !full[i + 1]) return "";
      return relOk(a, top(pins[i]), top(pins[i + 1])) ? "ok" : "bad";
    });
    const used = Array(p.K).fill(0); pins.forEach((rows) => rows.forEach((r) => used[r]++));
    // a count of 0 only turns gold once the player has pinned something (else it looks done before you start)
    const own = pins.reduce((n, rows, c) => n + rows.filter((r) => !p.givens.some(([gc, gr]) => gc === c && gr === r)).length, 0);
    const counts = p.counts.map((k, r) => (k == null ? "" : used[r] > k ? "over" : used[r] === k && (k > 0 || own > 0) ? "ok" : ""));
    const done = full.every(Boolean) && arrows.every((s, i) => !p.arrows[i] || s === "ok") &&
      p.counts.every((k, r) => k == null || used[r] === k) && p.givens.every(([c, r]) => pins[c].includes(r));
    return { arrows, counts, used, done };
  }

  // a saved puzzle is only used if it's whole and sensible
  function valid(p) {
    try {
      if (!p || !Number.isInteger(p.B) || !Number.isInteger(p.K) || p.B < 3 || p.B > 16 || p.K < 3 || p.K > 9) return false;
      if (!Array.isArray(p.ch) || p.ch.length !== p.B || !p.ch.every((x) => x === 1 || x === 2)) return false;
      if (!Array.isArray(p.sol) || p.sol.length !== p.B || !p.sol.every((rows, c) => Array.isArray(rows) && rows.length === p.ch[c] && rows.every((r) => Number.isInteger(r) && r >= 0 && r < p.K) && new Set(rows).size === rows.length)) return false;
      if (!Array.isArray(p.arrows) || p.arrows.length !== p.B - 1 || !p.arrows.every((a) => a == null || "udUDs".includes(a) && a.length === 1)) return false;
      if (!Array.isArray(p.counts) || p.counts.length !== p.K || !p.counts.every((k) => k == null || (Number.isInteger(k) && k >= 0))) return false;
      if (!Array.isArray(p.givens) || !p.givens.every((g) => Array.isArray(g) && g.length === 2 && p.sol[g[0]] && p.sol[g[0]].includes(g[1]))) return false;
      if (typeof p.name !== "string") return false;
      return judge(p, p.sol).done;
    } catch (e) { return false; }
  }

  return { SIZES, DIFFS, beatCount, rng, rel, relOk, top, count, logic, generate, judge, valid, melody, beatOptions };
})();
