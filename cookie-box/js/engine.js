// Cookie Box engine: cookies, clue rules, the solver and the puzzle maker. No drawing here.
// A box is a grid of spots (r rows x c columns). Every cookie in a puzzle is different, and every puzzle
// has exactly one arrangement that makes all the clues true (checked by trying every arrangement).
(function (root) {
  "use strict";

  // Six shapes. The four iced shapes come in every icing; "round" and "star" are only ever specials.
  const SHAPES = ["scallop", "heart", "teddy", "flower", "round", "star"];
  const ICED_SHAPES = ["scallop", "heart", "teddy", "flower"];
  const FINISHES = ["sprinkle", "chocDip", "chocStripe", "pinkLace"];
  const SHAPE_WORD = { scallop: ["scallop", "scallops"], heart: ["heart", "hearts"], teddy: ["teddy", "teddies"], flower: ["flower", "flowers"], round: ["round cookie", "round cookies"], star: ["star", "stars"] };
  // icing words say "iced" (or "dipped"), so a chocolate chip cookie never reads as sprinkly (Jaime)
  const FIN_ADJ = { sprinkle: "sprinkly iced", chocDip: "chocolate-dipped", chocStripe: "stripy iced", pinkLace: "pink iced" };
  const FIN_NOUN = { sprinkle: "sprinkly icing", chocDip: "chocolate dip", chocStripe: "stripy icing", pinkLace: "pink icing" };
  // The bakery's specials: none of the four icings, each counts as its shape. A special's f is its own key, which
  // is never an icing, so icing clues never include it. It is named by its own name (or its shape).
  const SPECIALS = {
    jamSwirl: { s: "scallop", name: "jam swirl" },
    cocoaTeddy: { s: "teddy", name: "cocoa teddy" },
    chocChip: { s: "round", name: "chocolate chip cookie" },
    pbCross: { s: "round", name: "peanut butter cookie" },
    pinwheel: { s: "round", name: "pinwheel" },
    macadamia: { s: "round", name: "macadamia cookie" },
    // two of the bakery's first drawings, back by request (Jaime): they have their own icing, which is not one of
    // the four icing words, so like every special they go by their own name (or their shape)
    twinkleStar: { s: "star", name: "twinkle star" },
    mintFlower: { s: "flower", name: "mint daisy" },
  };
  const isIced = (k) => FINISHES.includes(k.f);
  // every cookie in the bakery: the sixteen iced ones, then the specials
  const ALL = [];
  for (const s of ICED_SHAPES) for (const f of FINISHES) ALL.push({ s, f });
  for (const [f, X] of Object.entries(SPECIALS)) ALL.push({ s: X.s, f });
  const nameOf = (k) => (SPECIALS[k.f] ? SPECIALS[k.f].name : `${FIN_ADJ[k.f]} ${SHAPE_WORD[k.s][0]}`);

  // a tiny seeded random (mulberry32), so a number always makes the same puzzle
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const hash = (str) => { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const shuffle = (a, R) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickW = (items, w, R) => { const tot = items.reduce((s, x) => s + w(x), 0); let t = R() * tot; for (const x of items) { t -= w(x); if (t <= 0) return x; } return items[items.length - 1]; };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- box geometry ----------
  function geo(r, c) {
    const n = r * c;
    const row = (i) => Math.floor(i / c), col = (i) => i % c;
    const adj = (i, j) => Math.abs(row(i) - row(j)) + Math.abs(col(i) - col(j)) === 1;
    const corner = (i) => (r === 1 ? (col(i) === 0 || col(i) === c - 1) : ((row(i) === 0 || row(i) === r - 1) && (col(i) === 0 || col(i) === c - 1)));
    const centre = r % 2 && c % 2 && n > 1 ? Math.floor(r / 2) * c + Math.floor(c / 2) : -1;
    const rowName = (v) => (v === 0 ? "top" : v === r - 1 ? "bottom" : "middle");
    const colName = (v) => (v === 0 ? "left" : v === c - 1 ? "right" : "middle");
    function cellName(i) {
      if (r === 1) {
        const x = col(i);
        if (x === 0) return "on the left end";
        if (x === c - 1) return "on the right end";
        if (c === 3) return "in the middle";
        return x === 1 ? "second from the left" : "second from the right";
      }
      if (i === centre) return "right in the centre";
      if (corner(i)) return `in the ${rowName(row(i))}-${colName(col(i))} corner`;
      const x = col(i), y = row(i);
      if (x === 0 || x === c - 1) return `in the middle of the ${colName(x)} side`;
      if (c % 2 && x === Math.floor(c / 2)) return `in the middle of the ${rowName(y)} row`;
      return `in the ${rowName(y)} row, second from the ${x < c / 2 ? "left" : "right"}`;
    }
    return { r, c, n, row, col, adj, corner, centre, rowName, colName, cellName };
  }

  // regions a clue can point at; each has a test, a phrase and the spots it covers (for the little map)
  function regions(G) {
    const out = [];
    for (let i = 0; i < G.n; i++) out.push({ k: "cell", v: i });
    if (G.r > 1) for (let v = 0; v < G.r; v++) out.push({ k: "row", v });
    if (G.r > 1) for (let v = 0; v < G.c; v++) out.push({ k: "col", v });
    if (G.n > 3) out.push({ k: "corner" });
    return out;
  }
  function inReg(G, reg, i) {
    switch (reg.k) {
      case "cell": return i === reg.v;
      case "row": return G.row(i) === reg.v;
      case "col": return G.col(i) === reg.v;
      case "corner": return G.corner(i);
    }
    return false;
  }
  function regText(G, reg, not) {
    switch (reg.k) {
      case "cell": return not ? "not " + G.cellName(reg.v) : G.cellName(reg.v);
      case "row": return `${not ? "not " : ""}in the ${G.rowName(reg.v)} row`;
      case "col": return `${not ? "not " : ""}in the ${G.colName(reg.v)} column`;
      case "corner": return G.r === 1 ? (not ? "not on either end" : "on one of the ends") : (not ? "not in a corner" : "in a corner");
    }
    return "";
  }
  const regCells = (G, reg) => { const s = []; for (let i = 0; i < G.n; i++) if (inReg(G, reg, i)) s.push(i); return s; };

  // ---------- naming the cookies ----------
  // Each cookie gets the shortest name that picks it out: "the teddy", "the pink cookie" or "the pink heart".
  function nameCookies(cookies, R) {
    const sc = {}, fc = {};
    for (const k of cookies) { sc[k.s] = (sc[k.s] || 0) + 1; fc[k.f] = (fc[k.f] || 0) + 1; }
    return cookies.map((k) => {
      const opts = [];
      if (sc[k.s] === 1) opts.push({ text: SHAPE_WORD[k.s][0], icon: { s: k.s } });
      if (SPECIALS[k.f]) opts.push({ text: SPECIALS[k.f].name, icon: { s: k.s, f: k.f } });
      else if (fc[k.f] === 1) opts.push({ text: FIN_ADJ[k.f] + " cookie", icon: { f: k.f } });
      if (!opts.length) opts.push({ text: nameOf(k), icon: { s: k.s, f: k.f } });
      return opts[Math.floor(R() * opts.length)];
    });
  }
  // groups of two or more that share a shape or a finish
  function groups(cookies) {
    const out = [];
    for (const s of SHAPES) { const m = cookies.map((k, i) => (k.s === s ? i : -1)).filter((i) => i >= 0); if (m.length >= 2) out.push({ by: "s", v: s, m, text: SHAPE_WORD[s][1], icon: { s } }); }
    for (const f of FINISHES) { const m = cookies.map((k, i) => (k.f === f ? i : -1)).filter((i) => i >= 0); if (m.length >= 2) out.push({ by: "f", v: f, m, text: FIN_ADJ[f] + " cookies", noun: FIN_NOUN[f], icon: { f } }); }
    return out;
  }

  // ---------- clues ----------
  // A clue is plain data: { t, a, b, c, reg, A, B } (a/b/c are cookie numbers, A/B are groups).
  // test(cl, pos): pos[cookie] = spot, or -1 when that cookie is still on the shelf.
  // It answers "ok", "bad" or "open" (not decided yet), with the spots to blush when it's bad.
  function test(G, cl, pos) {
    const P = (k) => pos[k];
    const placed = (...ks) => ks.every((k) => P(k) >= 0);
    const res = (ok, bad) => (ok ? { st: "ok" } : { st: "bad", cells: bad });
    switch (cl.t) {
      case "at": if (!placed(cl.a)) return { st: "open" }; return res(inReg(G, cl.reg, P(cl.a)), [P(cl.a)]);
      case "notat": if (!placed(cl.a)) return { st: "open" }; return res(!inReg(G, cl.reg, P(cl.a)), [P(cl.a)]);
      case "left": if (!placed(cl.a, cl.b)) return { st: "open" }; return res(G.col(P(cl.a)) < G.col(P(cl.b)), [P(cl.a), P(cl.b)]);
      case "above": if (!placed(cl.a, cl.b)) return { st: "open" }; return res(G.row(P(cl.a)) < G.row(P(cl.b)), [P(cl.a), P(cl.b)]);
      case "next": if (!placed(cl.a, cl.b)) return { st: "open" }; return res(G.adj(P(cl.a), P(cl.b)), [P(cl.a), P(cl.b)]);
      case "notnext": if (!placed(cl.a, cl.b)) return { st: "open" }; return res(!G.adj(P(cl.a), P(cl.b)), [P(cl.a), P(cl.b)]);
      case "justleft": if (!placed(cl.a, cl.b)) return { st: "open" }; return res(G.row(P(cl.a)) === G.row(P(cl.b)) && G.col(P(cl.a)) + 1 === G.col(P(cl.b)), [P(cl.a), P(cl.b)]);
      case "samerow": if (!placed(cl.a, cl.b)) return { st: "open" }; return res(G.row(P(cl.a)) === G.row(P(cl.b)), [P(cl.a), P(cl.b)]);
      case "samecol": if (!placed(cl.a, cl.b)) return { st: "open" }; return res(G.col(P(cl.a)) === G.col(P(cl.b)), [P(cl.a), P(cl.b)]);
      case "between": {
        if (!placed(cl.a, cl.b, cl.c)) return { st: "open" };
        const a = P(cl.a), b = P(cl.b), c = P(cl.c);
        const ok = G.row(a) === G.row(b) && G.row(a) === G.row(c) && Math.abs(G.col(b) - G.col(c)) === 2 && G.col(a) === (G.col(b) + G.col(c)) / 2;
        return res(ok, [a, b, c]);
      }
      case "apart": {   // no cookie of group A next to one of group B
        const bad = new Set();
        for (const x of cl.A.m) for (const y of cl.B.m) if (x !== y && P(x) >= 0 && P(y) >= 0 && G.adj(P(x), P(y))) { bad.add(P(x)); bad.add(P(y)); }
        if (bad.size) return { st: "bad", cells: [...bad] };
        return placed(...cl.A.m, ...cl.B.m) ? { st: "ok" } : { st: "open" };
      }
      case "allin": {   // every cookie of a group is in a region
        const bad = cl.A.m.filter((k) => P(k) >= 0 && !inReg(G, cl.reg, P(k))).map(P);
        if (bad.length) return { st: "bad", cells: bad };
        return placed(...cl.A.m) ? { st: "ok" } : { st: "open" };
      }
      case "grouprow": { // a group all in one row
        const on = cl.A.m.filter((k) => P(k) >= 0);
        if (new Set(on.map((k) => G.row(P(k)))).size > 1) return { st: "bad", cells: on.map(P) };
        return on.length === cl.A.m.length ? { st: "ok" } : { st: "open" };
      }
      case "eachrow": {  // one of a group in every row
        const on = cl.A.m.filter((k) => P(k) >= 0), seen = {}, bad = new Set();
        for (const k of on) { const rr = G.row(P(k)); if (seen[rr] !== undefined) { bad.add(P(k)); bad.add(P(seen[rr])); } else seen[rr] = k; }
        if (bad.size) return { st: "bad", cells: [...bad] };
        return on.length === cl.A.m.length ? { st: "ok" } : { st: "open" };
      }
    }
    return { st: "open" };
  }
  const holds = (G, cl, pos) => test(G, cl, pos).st === "ok";

  // the words for a clue, and the cookies it talks about
  function words(G, cl, names) {
    const N = (k) => "the " + names[k].text;
    switch (cl.t) {
      case "at": return `${cap(N(cl.a))} is ${regText(G, cl.reg)}.`;
      case "notat": return `${cap(N(cl.a))} is ${regText(G, cl.reg, true)}.`;
      case "left": return `${cap(N(cl.a))} is somewhere left of ${N(cl.b)}.`;
      case "above": return `${cap(N(cl.a))} is somewhere above ${N(cl.b)}.`;
      case "next": return `${cap(N(cl.a))} is right next to ${N(cl.b)}.`;
      case "notnext": return `${cap(N(cl.a))} is not next to ${N(cl.b)}.`;
      case "justleft": return `${cap(N(cl.a))} is just left of ${N(cl.b)}.`;
      case "samerow": return `${cap(N(cl.a))} and ${N(cl.b)} are in the same row.`;
      case "samecol": return `${cap(N(cl.a))} and ${N(cl.b)} are in the same column.`;
      case "between": return `${cap(N(cl.a))} sits between ${N(cl.b)} and ${N(cl.c)}.`;
      case "apart":
        if (cl.A.by === "f" && cl.B.by === "f") return `No ${cl.A.noun} next to ${cl.B.noun}.`;
        return `No ${cl.A.text} next to ${cl.B.text}.`;
      case "allin": {
        const both = cl.A.m.length === 2 ? "Both" : "All the";
        if (cl.reg.k === "corner") return G.r === 1 ? `The ${cl.A.text} are at the two ends.` : `${both} ${cl.A.text} are in corners.`;
        return `${both} ${cl.A.text} are ${regText(G, cl.reg)}.`;
      }
      case "grouprow": return cl.A.m.length === 2 ? `The two ${cl.A.text} are in the same row.` : `All the ${cl.A.text} are in one row.`;
      case "eachrow": return `There's one of the ${cl.A.text} in every row.`;
    }
    return "";
  }

  // ---------- every way to arrange the loose cookies ----------

  // Every order of n cookies in n spots, as one flat table: T[p * n + k] = the spot of cookie k in order p.
  // Built once per box size and shared, so the maker never builds 362,880 little arrays for a 3 by 3 tin.
  const TABLES = {};
  function permTable(n) {
    if (TABLES[n]) return TABLES[n];
    let count = 1; for (let i = 2; i <= n; i++) count *= i;
    const T = new Int8Array(count * n), a = Int8Array.from({ length: n }, (_, i) => i);
    let p = 0;
    const go = (i) => { if (i === n) { T.set(a, p++ * n); return; } for (let j = i; j < n; j++) { let t = a[i]; a[i] = a[j]; a[j] = t; go(i + 1); t = a[i]; a[i] = a[j]; a[j] = t; } };
    go(0);
    return (TABLES[n] = { T, count });
  }
  // A clue only looks at a few cookies, so it is worked out once for every way those cookies can sit
  // (a small lookup table), then read off for any order p. Returns ok(p).
  function compile(G, cl, n) {
    const { T } = permTable(n), pos = new Array(n).fill(-1), ks = cookieList(cl), m = ks.length;
    if (m > 4) return (p) => { for (let k = 0; k < n; k++) pos[k] = T[p * n + k]; return holds(G, cl, pos); };
    const tbl = new Uint8Array(n ** m), spots = new Array(m);
    for (let idx = 0; idx < tbl.length; idx++) {
      let x = idx;
      for (let j = m - 1; j >= 0; j--) { spots[j] = x % n; x = (x - spots[j]) / n; }
      if (new Set(spots).size < m) continue;
      pos.fill(-1); for (let j = 0; j < m; j++) pos[ks[j]] = spots[j];
      tbl[idx] = holds(G, cl, pos) ? 1 : 0;
    }
    if (m === 1) { const a = ks[0]; return (p) => tbl[T[p * n + a]]; }
    if (m === 2) { const a = ks[0], b = ks[1]; return (p) => tbl[T[p * n + a] * n + T[p * n + b]]; }
    return (p) => { let idx = 0; const o = p * n; for (let j = 0; j < m; j++) idx = idx * n + T[o + ks[j]]; return tbl[idx]; };
  }
  // the orders (by number) that every one of these tests passes, stopping at limit
  function filterAll(n, tests, limit = Infinity) {
    const { count } = permTable(n), out = [];
    for (let p = 0; p < count && out.length < limit; p++) { let ok = true; for (const t of tests) if (!t(p)) { ok = false; break; } if (ok) out.push(p); }
    return out;
  }
  const orderAt = (n, p) => Array.from(permTable(n).T.subarray(p * n, p * n + n));

  // Find the arrangements that make every clue true (up to limit). Used by the tests.
  function solve(G, cookies, clues, givens, limit = 2) {
    const n = cookies.length, fixed = Object.entries(givens || {});
    const tests = clues.map((cl) => compile(G, cl, n)), { T } = permTable(n);
    if (fixed.length) tests.unshift((p) => fixed.every(([k, cell]) => T[p * n + +k] === cell));
    return filterAll(n, tests, limit).map((p) => orderAt(n, p));
  }

  // ---------- logic only, no guessing (2026-12-31) ----------
  // Works a puzzle out the way a person does, never guessing. Each cookie keeps the spots it could still be in:
  // - one clue at a time: a spot is crossed off for a cookie when no way of putting the clue's other cookies in
  //   spots they could still be in makes the clue true;
  // - a cookie with one spot left takes it; a spot only one cookie can still take gets that cookie;
  // - two cookies that can only be in the same two spots keep every other cookie out of them.
  // A puzzle is only handed out when this finishes it, so there is always a sure next cookie (and one answer).
  // `passes` stops early (for the hint). Returns { ok, cand } (cand[cookie] = bit mask of spots).
  function logic(G, n, clues, givens, passes = Infinity) {
    const FULL = (1 << n) - 1, cand = new Array(n).fill(FULL), lists = clues.map(cookieList), pos = new Array(n).fill(-1);
    for (const [k, cell] of Object.entries(givens || {})) cand[+k] = 1 << cell;
    const one = (m) => m && !(m & (m - 1));
    const pop = (m) => { let c = 0; for (; m; m &= m - 1) c++; return c; };
    for (let changed = true, pass = 0; changed && pass < passes; pass++) {
      changed = false;
      for (let k = 0; k < n; k++) if (one(cand[k])) for (let j = 0; j < n; j++) if (j !== k && cand[j] & cand[k]) { cand[j] &= ~cand[k]; changed = true; }
      for (let s = 0; s < n; s++) {
        let who = -1, cnt = 0;
        for (let k = 0; k < n; k++) if ((cand[k] >> s) & 1) { who = k; cnt++; }
        if (!cnt) return { ok: false, cand };
        if (cnt === 1 && cand[who] !== 1 << s) { cand[who] = 1 << s; changed = true; }
      }
      for (let a = 0; a < n; a++) if (pop(cand[a]) === 2) for (let b = a + 1; b < n; b++) if (cand[b] === cand[a])
        for (let j = 0; j < n; j++) if (j !== a && j !== b && cand[j] & cand[a]) { cand[j] &= ~cand[a]; changed = true; }
      for (let q = 0; q < clues.length; q++) {
        const ks = lists[q], m = ks.length, sup = new Array(m).fill(0);
        let used = 0;
        const rec = (j) => {
          if (j === m) { if (holds(G, clues[q], pos)) for (let t = 0; t < m; t++) sup[t] |= 1 << pos[ks[t]]; return; }
          const k = ks[j];
          for (let s = 0; s < n; s++) if ((cand[k] >> s) & 1 && !((used >> s) & 1)) {
            pos[k] = s; used |= 1 << s; rec(j + 1); used &= ~(1 << s); pos[k] = -1;
          }
        };
        rec(0);
        for (let t = 0; t < m; t++) { const k = ks[t], nw = cand[k] & sup[t]; if (!nw) return { ok: false, cand }; if (nw !== cand[k]) { cand[k] = nw; changed = true; } }
      }
      if (cand.some((x) => !x)) return { ok: false, cand };
    }
    return { ok: cand.every(one), cand };
  }

  // ---------- the puzzle maker ----------
  const LEVEL = {
    easy:   { boxes: [[1, 3], [1, 4]], givens: [0, 0], min: [2, 3], max: [3, 4], kinds: ["at", "notat", "left", "next", "notnext", "justleft", "between"] },
    medium: { boxes: [[2, 3]], givens: [0], min: [4], max: [6], kinds: ["at", "notat", "left", "above", "next", "notnext", "justleft", "samerow", "samecol", "apart", "allin", "grouprow"] },
    hard:   { boxes: [[3, 3]], givens: [0], min: [5], max: [6], kinds: ["at", "notat", "left", "above", "next", "notnext", "justleft", "samerow", "samecol", "between", "apart", "allin", "grouprow", "eachrow"],
              // nine loose cookies need clues that say more, so the card stays short
              draw: 6, slack: 2,
              boost: { at: 2.6, justleft: 2.4, between: 2.6, next: 1.6, allin: 2.2, eachrow: 1.6, left: 0.7, above: 0.7, notat: 0.35, notnext: 0.35, samerow: 0.6, samecol: 0.6 } },
  };
  const WEIGHT = { at: 0.55, notat: 0.5, left: 1.2, above: 1.1, next: 1, notnext: 0.8, justleft: 0.9, samerow: 0.8, samecol: 0.8, between: 1.1, apart: 3.2, allin: 1.3, grouprow: 1.8, eachrow: 1.4 };

  function pickCookies(diff, n, R) {
    if (diff === "easy") {   // every cookie has its own shape and its own icing (or is a special)
      for (;;) {
        const pick = [], ss = new Set(), ff = new Set();
        for (const k of shuffle(ALL.slice(), R)) if (!ss.has(k.s) && !ff.has(k.f)) { pick.push(k); ss.add(k.s); ff.add(k.f); if (pick.length === n) return pick; }
      }
    }
    const all = ALL.slice();
    for (;;) {   // keep a good mix: at least three shapes and three icings (a special counts as its own)
      const pick = shuffle(all.slice(), R).slice(0, n);
      if (new Set(pick.map((k) => k.s)).size >= 3 && new Set(pick.map((k) => k.f)).size >= 3) return pick;
    }
  }

  // every clue that is true for the answer
  function pool(G, cookies, sol, kinds) {
    const out = [], n = cookies.length, K = new Set(kinds), regs = regions(G), grp = groups(cookies);
    const add = (cl) => { if (K.has(cl.t) && holds(G, cl, sol)) out.push(cl); };
    for (let a = 0; a < n; a++) {
      for (const reg of regs) {
        if (reg.k === "cell" || reg.k === "corner" || reg.k === "row") add({ t: "at", a, reg });
        if (reg.k !== "col" || G.c > 2) add({ t: "notat", a, reg });
        if (reg.k === "col") add({ t: "at", a, reg });
      }
      for (let b = 0; b < n; b++) {
        if (a === b) continue;
        add({ t: "left", a, b }); if (G.r > 1) add({ t: "above", a, b });
        add({ t: "justleft", a, b });
        if (a < b) { add({ t: "next", a, b }); add({ t: "notnext", a, b }); if (G.r > 1) { add({ t: "samerow", a, b }); add({ t: "samecol", a, b }); } }
        for (let c = b + 1; c < n; c++) if (c !== a) add({ t: "between", a, b, c });
      }
    }
    for (const A of grp) {
      for (const B of grp) if (A !== B && A.by <= B.by && !A.m.some((k) => B.m.includes(k)) && (A.by !== B.by || A.v < B.v)) add({ t: "apart", A, B });
      if (G.r > 1) { add({ t: "grouprow", A }); if (A.m.length === G.r) add({ t: "eachrow", A }); }
      for (const reg of regs) if (reg.k === "corner" || reg.k === "row" || reg.k === "col") add({ t: "allin", A, reg });
    }
    return out;
  }

  function generate(diff, seed) {
    const L = LEVEL[diff] || LEVEL.easy;
    const R = rng(seed);
    const bi = Math.floor(R() * L.boxes.length);
    const [r, c] = L.boxes[bi], G = geo(r, c), n = r * c;
    let best = null;
    for (let tries = 0; tries < 60; tries++) {
      const cookies = pickCookies(diff, n, R);
      const sol = shuffle([...Array(n).keys()], R);         // sol[cookie] = spot
      const givens = {};   // every cookie starts on the shelf
      let alive = null;                                   // orders still possible (null = all of them)
      const { count: NP } = permTable(n);
      const cand = pool(G, cookies, sol, L.kinds);
      const chosen = [], tests = [];
      const used = (x) => chosen.filter((y) => y.t === x.t).length;   // keep the card varied
      while ((alive ? alive.length : NP) > 1 && cand.length && chosen.length < L.max[bi] + (L.slack || 3)) {
        // draw a few clues (Hard draws three) and keep the one that rules out the most orders
        const before = alive ? alive.length : NP;
        let pick = null;
        for (let d = 0; d < (L.draw || 1) && cand.length; d++) {
          const cl = pickW(cand, (x) => (WEIGHT[x.t] || 1) * ((L.boost || {})[x.t] || 1) / (1 + 2 * used(x)), R);
          cand.splice(cand.indexOf(cl), 1);
          const t = compile(G, cl, n);
          const next = alive ? alive.filter(t) : filterAll(n, [t]);
          if (next.length === before) continue;            // tells nothing new
          if (next.length === 1 && chosen.length + 1 < L.min[bi]) continue;   // too strong this early
          if (!pick || next.length < pick.next.length) { if (pick) cand.push(pick.cl); pick = { cl, t, next }; } else cand.push(cl);
        }
        if (!pick) continue;
        const { cl, t, next } = pick;
        alive = next; chosen.push(cl); tests.push(t);
      }
      if (!alive || alive.length !== 1) continue;
      // one answer is not enough: it must also be worked out without guessing (logic above). While the logic gets
      // stuck, add the true clue (of a few drawn) that lets it get furthest.
      const openSpots = (lg) => lg.cand.reduce((a, m) => { let c = 0; for (; m; m &= m - 1) c++; return a + c; }, 0);
      let lg = logic(G, n, chosen, givens);
      while (!lg.ok && cand.length && chosen.length < L.max[bi] + (L.slack || 3)) {
        let pick = null;
        for (let d = 0; d < (L.draw || 1) && cand.length; d++) {
          const cl = pickW(cand, (x) => (WEIGHT[x.t] || 1) * ((L.boost || {})[x.t] || 1) / (1 + 2 * used(x)), R);
          cand.splice(cand.indexOf(cl), 1);
          const got = logic(G, n, chosen.concat([cl]), givens), sc = openSpots(got);
          if (sc >= openSpots(lg)) continue;               // helps the logic none
          if (!pick || sc < pick.sc) { if (pick) cand.push(pick.cl); pick = { cl, got, sc }; } else cand.push(cl);
        }
        if (!pick) continue;
        chosen.push(pick.cl); tests.push(compile(G, pick.cl, n)); lg = pick.got;
      }
      if (!lg.ok) continue;
      // trim clues that aren't needed: drop one if the rest can still be worked out by logic alone
      const keepIt = chosen.map(() => true);
      for (const i of shuffle([...chosen.keys()], R).sort((x, y) => (chosen[x].t === "at") - (chosen[y].t === "at")).reverse()) {
        const rest = chosen.filter((_, j) => j !== i && keepIt[j]);
        if (logic(G, n, rest, givens).ok) keepIt[i] = false;
      }
      const clues = chosen.filter((_, i) => keepIt[i]);
      const puz = { diff, r, c, cookies, sol, givens, clues: shuffle(clues, R), names: nameCookies(cookies, R) };
      const ok = clues.length >= L.min[bi] && clues.length <= L.max[bi];
      if (ok) return finish(puz);
      if (!best || Math.abs(clues.length - L.max[bi]) < Math.abs(best.clues.length - L.max[bi])) best = puz;
    }
    return finish(best);
  }
  // words for each clue, put once into the puzzle so saved games read the same later
  function finish(puz) {
    const G = geo(puz.r, puz.c);
    puz.text = puz.clues.map((cl) => words(G, cl, puz.names));
    return puz;
  }
  function cookieList(cl) {
    const s = new Set();
    for (const k of ["a", "b", "c"]) if (cl[k] !== undefined) s.add(cl[k]);
    for (const g of [cl.A, cl.B]) if (g) g.m.forEach((k) => s.add(k));
    return [...s];
  }

  // ---------- Free boxes: loose orders, any box that fits counts ----------
  // A free box holds any cookies, repeats allowed. design = "finish-shape", as in Cookie Rush.
  const DESIGNS = ALL.slice();
  const FREE_BOXES = { small: [2, 3], big: [3, 3], long: [2, 4] };
  // free rules: { t, by, v, n, cell, row } on a box = array of {s,f} or null
  function freeTest(G, rule, box) {
    const full = box.every(Boolean);
    const has = (k, by, v) => k && k[by] === v;
    const cnt = (by, v) => box.filter((k) => has(k, by, v)).length;
    switch (rule.t) {
      case "has": { const n = cnt(rule.by, rule.v); return n >= rule.n ? { st: "ok" } : { st: full ? "bad" : "open", cells: [] }; }
      case "none": { const bad = box.map((k, i) => (has(k, rule.by, rule.v) ? i : -1)).filter((i) => i >= 0); return bad.length ? { st: "bad", cells: bad } : { st: full ? "ok" : "open" }; }
      case "exact": { const n = cnt(rule.by, rule.v); if (n > rule.n) return { st: "bad", cells: box.map((k, i) => (has(k, rule.by, rule.v) ? i : -1)).filter((i) => i >= 0) }; return n === rule.n && full ? { st: "ok" } : { st: full ? "bad" : "open", cells: [] }; }
      case "spot": { const cells = rule.cells; const bad = cells.filter((i) => box[i] && !has(box[i], rule.by, rule.v)); if (bad.length) return { st: "bad", cells: bad }; return cells.every((i) => box[i]) ? { st: "ok" } : { st: "open" }; }
      case "nosame": { const bad = new Set(); for (let i = 0; i < G.n; i++) for (let j = i + 1; j < G.n; j++) if (G.adj(i, j) && box[i] && box[j] && box[i].s === box[j].s && box[i].f === box[j].f) { bad.add(i); bad.add(j); } return bad.size ? { st: "bad", cells: [...bad] } : { st: full ? "ok" : "open" }; }
      case "mirror": { const bad = new Set(); for (let i = 0; i < G.n; i++) { const j = G.row(i) * G.c + (G.c - 1 - G.col(i)); if (box[i] && box[j] && (box[i].s !== box[j].s || box[i].f !== box[j].f)) { bad.add(i); bad.add(j); } } return bad.size ? { st: "bad", cells: [...bad] } : { st: full ? "ok" : "open" }; }
      case "allshapes": { const n = new Set(box.filter(Boolean).map((k) => k.s)).size; return n >= 4 ? { st: "ok" } : { st: full ? "bad" : "open", cells: [] }; }
    }
    return { st: "open" };
  }
  function freeWords(G, rule) {
    const word = (by, v, n) => (by === "s" ? (n === 1 ? "a " + SHAPE_WORD[v][0] : SHAPE_WORD[v][1]) : (n === 1 ? "a " + FIN_ADJ[v] + " cookie" : FIN_ADJ[v] + " cookies"));
    const num = ["no", "one", "two", "three", "four", "five", "six"];
    switch (rule.t) {
      case "has": return rule.n === 1 ? cap(word(rule.by, rule.v, 1)) + ", please!" : `At least ${num[rule.n]} ${word(rule.by, rule.v, 2)}.`;
      case "none": return rule.by === "s" ? `No ${SHAPE_WORD[rule.v][1]}, please.` : `No ${FIN_NOUN[rule.v]}, please.`;
      case "exact": return `Exactly ${num[rule.n]} ${rule.n === 1 ? (rule.by === "s" ? SHAPE_WORD[rule.v][0] : FIN_ADJ[rule.v] + " cookie") : word(rule.by, rule.v, 2)}.`;
      case "spot": {
        const what = rule.by === "s" ? (rule.cells.length === 1 ? "A " + SHAPE_WORD[rule.v][0] : cap(SHAPE_WORD[rule.v][1])) : (rule.cells.length === 1 ? "A " + FIN_ADJ[rule.v] + " cookie" : cap(FIN_ADJ[rule.v]) + " cookies");
        return `${what} ${rule.where}.`;
      }
      case "nosame": return "No two matching cookies side by side.";
      case "mirror": return "The left and right sides match, like a mirror.";
      case "allshapes": return "At least four different shapes in the box.";
    }
    return "";
  }
  function makeFree(size, seed) {
    const R = rng(seed);
    const [r, c] = FREE_BOXES[size] || FREE_BOXES.small, G = geo(r, c), n = r * c;
    // a pretty target box: a small palette, sometimes mirrored
    const palette = shuffle(DESIGNS.slice(), R).slice(0, 3 + Math.floor(R() * 3));
    const mirror = R() < 0.35;
    const target = new Array(n);
    for (let i = 0; i < n; i++) {
      const j = G.row(i) * c + (c - 1 - G.col(i));
      target[i] = mirror && j < i ? target[j] : palette[Math.floor(R() * palette.length)];
    }
    const cands = [];
    const cnt = (by, v) => target.filter((k) => k[by] === v).length;
    for (const s of SHAPES) { const m = cnt("s", s); if (!m) cands.push({ t: "none", by: "s", v: s, g: "no" }); else { cands.push({ t: "has", by: "s", v: s, n: Math.min(m, 1 + Math.floor(R() * m)), g: "has" }); if (m <= 3) cands.push({ t: "exact", by: "s", v: s, n: m, g: "has" }); } }
    for (const f of FINISHES) { const m = cnt("f", f); if (!m) cands.push({ t: "none", by: "f", v: f, g: "no" }); else cands.push({ t: "has", by: "f", v: f, n: Math.min(m, 1 + Math.floor(R() * Math.min(m, 3))), g: "has" }); }
    // spots
    const nameable = (by, v) => by === "s" || FINISHES.includes(v);   // a special's own key is not an icing word
    if (G.centre >= 0) for (const by of ["s", "f"]) if (nameable(by, target[G.centre][by])) cands.push({ t: "spot", by, v: target[G.centre][by], cells: [G.centre], where: "right in the middle", g: "spot" });
    const corners = [...Array(n).keys()].filter(G.corner);
    for (const by of ["s", "f"]) if (nameable(by, target[corners[0]][by]) && corners.every((i) => target[i][by] === target[corners[0]][by])) cands.push({ t: "spot", by, v: target[corners[0]][by], cells: corners, where: "in every corner", g: "spot" });
    for (let rr = 0; rr < r; rr++) { const cells = [...Array(c).keys()].map((x) => rr * c + x); for (const by of ["s", "f"]) if (nameable(by, target[cells[0]][by]) && cells.every((i) => target[i][by] === target[cells[0]][by])) cands.push({ t: "spot", by, v: target[cells[0]][by], cells, where: `all along the ${G.rowName(rr)} row`, g: "spot" }); }
    for (const i of corners) for (const by of ["s", "f"]) if (nameable(by, target[i][by])) cands.push({ t: "spot", by, v: target[i][by], cells: [i], where: G.cellName(i), g: "spot" });
    let nosame = true; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (G.adj(i, j) && target[i] === target[j]) nosame = false;
    if (nosame) cands.push({ t: "nosame", g: "look" });
    if (mirror) cands.push({ t: "mirror", g: "look" });
    if (new Set(target.map((k) => k.s)).size >= 4) cands.push({ t: "allshapes", g: "look" });
    // one of each kind where we can: something to include, a place, and a "no" or a look
    const want = n >= 8 ? ["has", "spot", "no", "look"] : ["has", "spot", "no"];
    const rules = [];
    for (const g of want) {
      const opts = cands.filter((x) => x.g === g && !rules.some((y) => y.by === x.by && y.v === x.v));
      if (opts.length) rules.push(opts[Math.floor(R() * opts.length)]);
    }
    if (rules.length < 3) { const rest = cands.filter((x) => !rules.includes(x) && !rules.some((y) => y.by === x.by && y.v === x.v)); while (rules.length < 3 && rest.length) rules.push(rest.splice(Math.floor(R() * rest.length), 1)[0]); }
    rules.forEach((x) => { delete x.g; x.text = freeWords(G, x); });
    return { r, c, size, rules, target };
  }

  const API = { SHAPES, ICED_SHAPES, FINISHES, SHAPE_WORD, FIN_ADJ, FIN_NOUN, SPECIALS, ALL, isIced, nameOf, DESIGNS, FREE_BOXES, LEVEL, rng, hash, geo, regions, regCells, inReg, test, holds, words, solve, logic, generate, cookieList, groups, freeTest, freeWords, makeFree };
  if (typeof module !== "undefined") module.exports = API;
  root.CookieEngine = API;
})(typeof self !== "undefined" ? self : this);
