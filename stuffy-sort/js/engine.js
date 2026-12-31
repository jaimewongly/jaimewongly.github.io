// Plushie shelf puzzle engine: traits, shelf rules, solver, human-style grader and generator.
// Plain JS, no DOM. window.SHELF (or module.exports).
(function (G) {
  "use strict";

  // ---------- the cast (no owls or spiders; Lenteja and Luigi are the cats, Rosie is a teapot) ----------
  // unclear: traits a player could read either way (Tumble's ears, Daisy's long ears, "is a bunny a rodent?").
  //   A puzzle never has rules on that trait while that friend is in it.
  // whisk: whiskers show (no nose line); tail: a tail shows beside the plushie. From the approved plushie sheets (2026-12-22).
  const FRIENDS = [
    { id: "baba", name: "Baba", animal: "bear", fam: "bear", whisk: false, tail: false, ears: "round" },
    { id: "jingles", name: "Jingles", animal: "bear", fam: "bear", whisk: false, tail: false, ears: "round" },
    { id: "snowball", name: "Pudding", animal: "polar bear", fam: "bear", whisk: false, tail: false, ears: "round" },
    { id: "leelee", name: "Leelee", animal: "panda", fam: "bear", whisk: false, tail: false, ears: "round" },
    { id: "capy", name: "Capy", animal: "capybara", fam: "rodent", whisk: false, tail: false, ears: "round" },
    { id: "mabel", name: "Mabel", animal: "mouse", fam: "rodent", whisk: true, tail: true, ears: "round" },
    { id: "hazel", name: "Hazel", animal: "squirrel", fam: "rodent", whisk: true, tail: true, ears: "pointy" },
    { id: "cheese", name: "Cheese", animal: "hamster", fam: "rodent", whisk: true, tail: false, ears: "round" },
    { id: "tumble", name: "Tumble", animal: "raccoon", fam: null, whisk: true, tail: true, ears: "pointy", unclear: ["ears"] },
    { id: "skunky", name: "Skunky", animal: "skunk", fam: null, whisk: true, tail: true, ears: "pointy" },
    { id: "pepper", name: "Pepper", animal: "red panda", fam: null, whisk: true, tail: true, ears: "pointy" },
    { id: "daisy", name: "Daisy", animal: "bunny", fam: null, whisk: true, tail: false, ears: "long", unclear: ["ears", "fam:rodent"] },
    { id: "lion", name: "Lion", animal: "lion", fam: "cat", whisk: true, tail: true, ears: "round" },
    { id: "pip", name: "Pip", animal: "seal", fam: null, whisk: true, tail: false, ears: "none" },
    // Pickle the alligator (2026-12-23): the only reptile, so no family of his own (a one-member family rule would just name him)
    { id: "gator", name: "Pickle", animal: "alligator", fam: null, whisk: false, tail: true, ears: "none" },
    // Camel (2026-12-23), Parcel Post's delivery camel: the only camel, so no family of his own either
    { id: "camel", name: "Camel", animal: "camel", fam: null, whisk: false, tail: false, ears: "round" },
    // Snowball the white pig (2026-12-24; id "snowpig", never "snowball", who is Pudding): the only pig, so no family; his
    // curly tail shows; his folded ears could be read as round or pointy, so no ear rules while he is in a puzzle.
    // His puzzles were added at the END of each pack, so every earlier puzzle and solved mark stays where it was.
    { id: "snowpig", name: "Snowball", animal: "pig", fam: null, whisk: false, tail: true, ears: "pointy", unclear: ["ears"] },
    // Jaime, 2026-12-22: the cats are in
    // Lenteja the grey Persian took Mochi's place when Mochi retired (Jaime, 2026-12-24): the same traits, so every
    // puzzle in the packs is unchanged
    { id: "lenteja", name: "Lenteja", animal: "cat", fam: "cat", whisk: true, tail: true, ears: "pointy" },
    { id: "luigi", name: "Luigi", animal: "cat", fam: "cat", whisk: true, tail: true, ears: "pointy" },
    // Blueberry the blue pony (2026-12-31): the only horse, so no family of his own; tall pointed ears, his ink tail
    // shows beside him, no whiskers (his big muzzle has nostrils and a smile)
    { id: "blueberry", name: "Blueberry", animal: "pony", fam: null, whisk: false, tail: true, ears: "pointy" },
  ];
  const COLOURS = ["red", "blue", "yellow", "green"];
  const FAMS = ["bear", "rodent", "cat"];
  const SEATS = 4;

  // ---------- chips ----------
  // { k: "fam", v } | { k: "tie", v } (bow-tie colour) | { k: "tag", v } (tag colour) | { k: "heart" }
  function matches(p, c) {
    switch (c.k) {
      case "fam": return p.fam === c.v;
      case "tag": return p.tag === c.v;
      case "tie": return p.tie === c.v;
      case "heart": return !!p.heart;
      case "whisk": return !!p.whisk;
      case "tail": return !!p.tail;
      case "ears": return p.ears === c.v;
    }
    return false;
  }
  const FAM_WORD = { bear: ["bear", "bears"], rodent: ["rodent", "rodents"], stripy: ["stripy tail", "stripy tails"], cat: ["cat", "cats"] };
  function chipText(c, plural) {
    const i = plural ? 1 : 0;
    switch (c.k) {
      case "fam": return FAM_WORD[c.v][i];
      case "tag": return c.v + (plural ? " tags" : " tag");
      case "tie": return c.v + (plural ? " bow ties" : " bow tie");
      case "heart": return plural ? "hearts" : "heart";
      case "whisk": return plural ? "whiskered friends" : "whiskered friend";
      case "tail": return plural ? "friends with a tail showing" : "friend with a tail showing";
      case "ears": return c.v === "none" ? (plural ? "friends without ears" : "friend without ears") : c.v + (plural ? "-eared friends" : "-eared friend");
    }
  }
  function ruleText(r) {
    if (r.t === "only") return r.chips.map((c) => chipText(c, true)).join(" or ") + " only";
    if (r.t === "no") return "No " + chipText(r.chip, true);
    if (r.t === "exactly") return "Exactly " + r.n + " " + chipText(r.chip, r.n !== 1);
    if (r.t === "atleast") return "At least " + r.n + " " + chipText(r.chip, r.n !== 1);
  }
  const chipKey = (c) => c.k + ":" + (c.v || "");

  const names = (arr) => (arr.length < 2 ? arr.join("") : arr.slice(0, -1).join(", ") + " and " + arr[arr.length - 1]);

  // ---------- rng ----------
  function rng(seed) {
    let a = seed >>> 0;
    const f = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.int = (n) => Math.floor(f() * n);
    f.pick = (arr) => arr[f.int(arr.length)];
    f.shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = f.int(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
    return f;
  }

  // ---------- checking ----------
  function staticFit(p, shelf) {
    for (const r of shelf.rules) {
      if (r.t === "only" && !r.chips.some((c) => matches(p, c))) return false;
      if (r.t === "no" && matches(p, r.chip)) return false;
    }
    return true;
  }
  // which rules does this shelf currently break? (for gentle feedback) full = shelf is full
  // done = every plushie is seated (open-seat puzzles only judge counts then)
  function brokenRules(puz, shelfIdx, members, done) {
    const shelf = puz.shelves[shelfIdx], out = [];
    const full = puz.open ? !!done : members.length >= shelf.cap;
    shelf.rules.forEach((r, ri) => {
      if (r.t === "only" || r.t === "no") { if (members.some((p) => !staticFit(p, { rules: [r] }))) out.push(ri); }
      else {
        const k = members.filter((p) => matches(p, r.chip)).length;
        if (r.t === "exactly" && (k > r.n || (full && k !== r.n))) out.push(ri);
        if (r.t === "atleast" && full && k < r.n) out.push(ri);
      }
    });
    return out;
  }
  function isSolution(puz, assign) {
    const by = puz.shelves.map(() => []);
    assign.forEach((s, i) => by[s].push(puz.plushies[i]));
    return by.every((m, s) => (puz.open ? m.length <= puz.shelves[s].cap : m.length === puz.shelves[s].cap) && brokenRules(puz, s, m, true).length === 0);
  }

  // ---------- exact solver: enumerate solutions (up to limit) ----------
  function solve(puz, limit) {
    const P = puz.plushies, S = puz.shelves, n = P.length;
    const fit = P.map((p) => S.map((s) => staticFit(p, s)));
    const order = P.map((_, i) => i).sort((a, b) => fit[a].filter(Boolean).length - fit[b].filter(Boolean).length);
    const free = S.map((s) => s.cap);
    const cnt = S.map((s) => s.rules.map(() => 0));
    const assign = new Array(n).fill(-1), sols = [];
    // remaining matching plushies per shelf-rule (for at least / exactly lower bounds)
    const rem = S.map((s) => s.rules.map((r) => (r.chip ? P.filter((p, i) => fit[i][S.indexOf(s)] && matches(p, r.chip)).length : 0)));
    function rec(d) {
      if (sols.length >= limit) return;
      if (d === n) {
        for (let s = 0; s < S.length; s++) for (let ri = 0; ri < S[s].rules.length; ri++) {
          const r = S[s].rules[ri];
          if (r.t === "exactly" && cnt[s][ri] !== r.n) return;
          if (r.t === "atleast" && cnt[s][ri] < r.n) return;
        }
        sols.push(assign.slice()); return;
      }
      const i = order[d], p = P[i];
      for (let s = 0; s < S.length; s++) {
        if (!fit[i][s] || free[s] === 0) continue;
        let ok = true;
        S[s].rules.forEach((r, ri) => { if (r.t === "exactly" && matches(p, r.chip) && cnt[s][ri] + 1 > r.n) ok = false; });
        if (!ok) continue;
        assign[i] = s; free[s]--;
        S[s].rules.forEach((r, ri) => { if (r.chip && matches(p, r.chip)) cnt[s][ri]++; });
        for (let t = 0; t < S.length; t++) S[t].rules.forEach((r, ri) => { if (r.chip && fit[i][t] && matches(p, r.chip)) rem[t][ri]--; });
        // lower-bound prune
        let feasible = true;
        for (let t = 0; t < S.length && feasible; t++) S[t].rules.forEach((r, ri) => {
          if ((r.t === "exactly" || r.t === "atleast") && cnt[t][ri] + Math.min(rem[t][ri], free[t]) < r.n) feasible = false;
        });
        if (feasible) rec(d + 1);
        for (let t = 0; t < S.length; t++) S[t].rules.forEach((r, ri) => { if (r.chip && fit[i][t] && matches(p, r.chip)) rem[t][ri]++; });
        S[s].rules.forEach((r, ri) => { if (r.chip && matches(p, r.chip)) cnt[s][ri]--; });
        free[s]++; assign[i] = -1;
      }
    }
    rec(0);
    return sols;
  }

  // ---------- human-style solver: the reasoning chain ----------
  // state: place[i] = shelf or -1; excl = Set("i|s")
  function mkState(puz, place) {
    return { place: place ? place.slice() : puz.plushies.map(() => -1), excl: new Set() };
  }
  function freeOf(puz, st, s) { return puz.shelves[s].cap - st.place.filter((x) => x === s).length; }
  function placedMatching(puz, st, s, chip) { return st.place.reduce((a, x, i) => a + (x === s && matches(puz.plushies[i], chip) ? 1 : 0), 0); }
  // basic candidates: shelf has room, plushie is allowed by only/no, not excluded by earlier reasoning,
  // and no "exactly N" on that shelf is already full of this kind (saturation is basic: you can see it)
  function cands(puz, st, i) {
    const p = puz.plushies[i], out = [];
    puz.shelves.forEach((sh, s) => {
      if (freeOf(puz, st, s) === 0 || !staticFit(p, sh) || st.excl.has(i + "|" + s)) return;
      for (const r of sh.rules) if (r.t === "exactly" && matches(p, r.chip) && placedMatching(puz, st, s, r.chip) >= r.n) return;
      out.push(s);
    });
    return out;
  }
  function unplaced(st) { return st.place.map((x, i) => (x < 0 ? i : -1)).filter((i) => i >= 0); }
  function contradiction(puz, st) {
    const U = unplaced(st);
    for (const i of U) if (cands(puz, st, i).length === 0) return true;
    for (let s = 0; s < puz.shelves.length; s++) {
      const f = freeOf(puz, st, s);
      if (f < 0) return true;
      const L = U.filter((i) => cands(puz, st, i).includes(s));
      if (!puz.open && L.length < f) return true;
      for (const r of puz.shelves[s].rules) {
        if (!r.chip || r.t === "no") continue;
        const have = placedMatching(puz, st, s, r.chip);
        if (r.t === "exactly" && have > r.n) return true;
        const need = r.n - have;
        if (need > 0 && L.filter((i) => matches(puz.plushies[i], r.chip)).length < need) return true;
        if (need > f) return true;
        if (!puz.open && r.t === "exactly" && need >= 0 && L.filter((i) => !matches(puz.plushies[i], r.chip)).length < f - need) return true;
      }
    }
    return false;
  }
  // find the next easiest deduction. tiers: 1 one-home, 2 shelf-fill, 3 count rule, 4 try-and-see
  function nextStep(puz, st, maxTier) {
    const U = unplaced(st), S = puz.shelves, P = puz.plushies;
    // T1: a plushie with only one possible home
    for (const i of U) {
      const c = cands(puz, st, i);
      if (c.length === 1) return { tier: 1, kind: "home", place: [[i, c[0]]], why: P[i].name + " has only one possible home: shelf " + (c[0] + 1) + "." };
    }
    if (maxTier < 2) return null;
    // T2: a shelf whose free spots equal the plushies that can still go there (only when every seat gets filled)
    for (let s = 0; s < S.length && !puz.open; s++) {
      const f = freeOf(puz, st, s); if (f === 0) continue;
      const L = U.filter((i) => cands(puz, st, i).includes(s));
      if (L.length === f) return { tier: 2, kind: "fill", place: L.map((i) => [i, s]), why: "Shelf " + (s + 1) + " has " + f + " spot" + (f > 1 ? "s" : "") + " and only " + names(L.map((i) => P[i].name)) + " can go there." };
    }
    if (maxTier < 3) return null;
    // T3: count rules
    for (let s = 0; s < S.length; s++) {
      const f = freeOf(puz, st, s); if (f === 0) continue;
      const L = U.filter((i) => cands(puz, st, i).includes(s));
      for (const r of S[s].rules) {
        if (r.t !== "exactly" && r.t !== "atleast") continue;
        const need = r.n - placedMatching(puz, st, s, r.chip);
        if (need <= 0) continue;
        const LX = L.filter((i) => matches(P[i], r.chip));
        if (LX.length === need) return { tier: 3, kind: "count-place", place: LX.map((i) => [i, s]), why: "Shelf " + (s + 1) + " (" + ruleText(r).toLowerCase() + ") still needs " + need + " more " + chipText(r.chip, need !== 1) + ", and only " + names(LX.map((i) => P[i].name)) + (LX.length > 1 ? " are" : " is") + " left to give " + (need > 1 ? "them." : "it.") };
        if (need === f) {
          const ex = L.filter((i) => !matches(P[i], r.chip));
          if (ex.length) return { tier: 3, kind: "count-reserve", excl: ex.map((i) => [i, s]), why: "Shelf " + (s + 1) + "'s " + (f > 1 ? "last " + f + " spots are" : "last spot is") + " saved for " + chipText(r.chip, true) + ", so " + names(ex.map((i) => P[i].name)) + " can't go there." };
        }
      }
      // exactly rules: if the non-matching plushies are needed to fill the rest
      for (const r of S[s].rules) {
        if (puz.open || r.t !== "exactly") continue;
        const need = r.n - placedMatching(puz, st, s, r.chip);
        const nonX = L.filter((i) => !matches(P[i], r.chip));
        if (need >= 0 && nonX.length === f - need && nonX.length > 0) return { tier: 3, kind: "count-rest", place: nonX.map((i) => [i, s]), why: "Shelf " + (s + 1) + " can take only " + need + " more " + chipText(r.chip, need !== 1) + ", so its other spots go to " + names(nonX.map((i) => P[i].name)) + "." };
      }
    }
    if (maxTier < 4) return null;
    // T4: try one of two homes and see it go wrong
    for (const i of U) {
      const c = cands(puz, st, i);
      if (c.length !== 2) continue;
      for (const s of c) {
        const t = { place: st.place.slice(), excl: new Set(st.excl) };
        t.place[i] = s;
        const r = propagate(puz, t, 3, 40);
        if (r.contra) {
          const other = c[0] === s ? c[1] : c[0];
          return { tier: 4, kind: "try", place: [[i, other]], depth: r.steps, why: "If " + P[i].name + " sat on shelf " + (s + 1) + ", " + r.reason + " So " + P[i].name + " goes on shelf " + (other + 1) + "." };
        }
      }
    }
    return null;
  }
  function apply(st, step) {
    (step.place || []).forEach(([i, s]) => { st.place[i] = s; });
    (step.excl || []).forEach(([i, s]) => st.excl.add(i + "|" + s));
  }
  function propagate(puz, st, maxTier, cap) {
    let steps = 0;
    while (steps < cap) {
      if (contradiction(puz, st)) return { contra: true, steps, reason: "something runs out of room within " + (steps + 1) + " step" + (steps ? "s" : "") + "." };
      if (unplaced(st).length === 0) return { contra: false, done: true, steps };
      const step = nextStep(puz, st, maxTier);
      if (!step) return { contra: false, steps };
      apply(st, step); steps++;
    }
    return { contra: false, steps };
  }
  // full graded walkthrough
  function grade(puz) {
    const st = mkState(puz), path = [], tiers = [0, 0, 0, 0, 0];
    let tryDepth = 0;
    const firstOneHome = unplaced(st).filter((i) => cands(puz, st, i).length === 1).length;
    while (unplaced(st).length) {
      const step = nextStep(puz, st, 4);
      if (!step) return { solved: false, path, tiers };
      tiers[step.tier]++;
      if (step.depth) tryDepth = Math.max(tryDepth, step.depth);
      path.push(step); apply(st, step);
    }
    const ok = st.place.every((s, i) => s === puz.solution[i]);
    // score: easy deductions count 1, packing 2, counting 3, try-and-see 6 + depth
    const score = tiers[1] + 2 * tiers[2] + 3 * tiers[3] + path.filter((s) => s.tier === 4).reduce((a, s) => a + 6 + s.depth, 0);
    return { solved: ok, path, tiers, score, firstOneHome, tryDepth };
  }

  // ---------- hint for play: given the player's board ----------
  function hint(puz, place) {
    // 1) anything sitting in the wrong home? point to it gently
    const wrong = place.findIndex((s, i) => s >= 0 && s !== puz.solution[i]);
    if (wrong >= 0) return { kind: "wrong", i: wrong, why: puz.plushies[wrong].name + " might be happier somewhere else." };
    // 2) the next move a person would spot; "can't go there" steps are noted on the way to one that seats someone
    const st = mkState(puz, place), before = [];
    for (let k = 0; k < 40; k++) {
      const step = nextStep(puz, st, 4);
      if (!step) return null;
      if (step.place && step.place.length) { step.before = before; return step; }
      before.push(step.why); apply(st, step);
    }
    return null;
  }

  // ---------- generator ----------
  // Retuned with Jaime (2026-12-23): shelves are packed nearly full, so seat counting matters, and every puzzle mixes
  // kinds of rule (colour with ears, whiskers or family), even on easy. firstMax caps how many plushies have only
  // one possible home before anyone is seated, so the rules can't simply sort everyone at a glance.
  const LEVELS = {
    easy: { n: [7, 8], caps: [[4, 4], [4, 3]], kinds: ["tie", "ears", "whisk", "fam"], types: ["only", "no"], rulesPerShelf: 2, extras: false, maxTier: 2, minFirst: 1, firstMax: 5, minKinds: 2, minRules: 3, everyShelf: true, maxRules: 4 },
    // two shelves on every level so the plushies can be big (Jaime, 2026-12-23): medium and hard get harder through the rules
    medium: { n: [8, 8], caps: [[4, 4]], kinds: ["tie", "ears", "whisk", "fam"], types: ["only", "no", "exactly", "atleast"], rulesPerShelf: 2, extras: false, maxTier: 3, minFirst: 1, firstMax: 3, minKinds: 3, minRules: 4, everyShelf: true, needTier: [2, 3], minScore: 9, maxRules: 5 },
    hard: { n: [8, 8], caps: [[4, 4]], kinds: ["tie", "ears", "whisk", "fam"], types: ["only", "no", "exactly", "atleast"], rulesPerShelf: 3, extras: false, maxTier: 4, minFirst: 0, firstMax: 1, minKinds: 3, minRules: 5, everyShelf: true, needTier: [4], orHard: 3, minScore: 13, maxRules: 6 },
  };


  function makePlushies(R, n, L, opts) {
    const fr = R.shuffle(FRIENDS.slice()).slice(0, n);
    return fr.map((f) => {
      const p = { id: f.id, name: f.name, animal: f.animal, fam: f.fam, whisk: f.whisk, tail: f.tail, ears: f.ears, unclear: f.unclear || [], tie: R.pick(COLOURS), tag: R.pick(COLOURS), heart: false };
      if (L.extras && !(opts && opts.noHeart) && R() < 0.4) p.heart = true;
      return p;
    });
  }
  function chipUniverse(P, L) {
    const out = [];
    if (L.kinds.includes("fam")) FAMS.forEach((v) => out.push({ k: "fam", v }));
    if (L.kinds.includes("tie")) COLOURS.forEach((v) => out.push({ k: "tie", v }));
    if (L.kinds.includes("tag")) COLOURS.forEach((v) => out.push({ k: "tag", v }));
    if (L.kinds.includes("heart")) out.push({ k: "heart" });
    if (L.kinds.includes("whisk")) out.push({ k: "whisk" });
    if (L.kinds.includes("tail")) out.push({ k: "tail" });
    if (L.kinds.includes("ears")) ["round", "pointy"].forEach((v) => out.push({ k: "ears", v }));
    // only chips that split the plushies (some match, some don't)
    return out.filter((c) => { const k = P.filter((p) => matches(p, c)).length; return k > 0 && k < P.length; });
  }
  function candidateRules(P, members, chips, L) {
    const out = [];
    const M = members.map((i) => P[i]);
    const cov = (c) => M.filter((p) => matches(p, c)).length;
    const anyone = (c) => P.some((p) => matches(p, c));   // a rule must say something about this puzzle's plushies
    const all = (cs) => P.every((p) => cs.some((c) => matches(p, c)));
    for (const c of chips) {
      const k = cov(c);
      if (L.types.includes("only") && k === M.length && !all([c])) out.push({ t: "only", chips: [c] });
      if (L.types.includes("no") && k === 0 && anyone(c)) out.push({ t: "no", chip: c });
      if (L.types.includes("exactly") && k >= 1 && k < M.length) out.push({ t: "exactly", n: k, chip: c });
      if (L.types.includes("atleast") && k >= 2) out.push({ t: "atleast", n: k, chip: c });
    }
    if (L.types.includes("only")) for (let a = 0; a < chips.length; a++) for (let b = a + 1; b < chips.length; b++) {
      const A = chips[a], B = chips[b];
      if (A.k === B.k && A.k !== "ears") {   // "round or pointy ears only" just means "has ears": reads oddly
        const ka = cov(A), kb = cov(B);
        if (ka < M.length && kb < M.length && M.every((p) => matches(p, A) || matches(p, B)) && ka && kb && !all([A, B])) out.push({ t: "only", chips: [A, B] });
      }
    }
    return out;
  }
  function filterSols(puz, sols) { return sols.filter((a) => isSolution(puz, a)); }

  function generateOne(R, level, opts) {
    const L = LEVELS[level];
    const caps = R.pick(L.caps).slice();
    const n = caps.reduce((a, b) => a + b, 0);
    if (n < L.n[0] || n > L.n[1]) return FAIL(1);
    const P = makePlushies(R, n, L, opts);
    const order = R.shuffle(P.map((_, i) => i));
    const solution = new Array(n);
    let k = 0;
    caps.forEach((c, s) => { for (let j = 0; j < c; j++) solution[order[k++]] = s; });
    const open = !(opts && opts.open === false);   // default: four open seats per shelf (Jaime, 2026-12-22)   // open seats: every shelf shows SEATS seats, and how many get used is part of the puzzle
    const shelves = caps.map((cap) => ({ cap: open ? SEATS : cap, rules: [] }));
    const puz = { level, open, plushies: P, shelves, solution };
    const tricky = new Set([].concat(...P.map((p) => p.unclear || [])));
    const chips = chipUniverse(P, opts && opts.kinds ? Object.assign({}, L, { kinds: opts.kinds[level] }) : L).filter((c) => !tricky.has(c.k) && !tricky.has(c.k + ":" + c.v));
    const members = shelves.map((_, s) => P.map((_, i) => i).filter((i) => solution[i] === s));
    const pool = [];
    shelves.forEach((_, s) => candidateRules(P, members[s], chips, L).forEach((r) => pool.push({ s, r })));
    // seed: one "only"/"no" rule on each shelf so enumeration is small
    shelves.forEach((sh, s) => {
      const opts = pool.filter((x) => x.s === s && (x.r.t === "only" || x.r.t === "no"));
      if (opts.length) sh.rules.push(R.pick(opts).r);
    });
    let sols = solve(puz, 20000);
    if (sols.length >= 20000) return FAIL(2);
    let totalRules = shelves.reduce((a, s) => a + s.rules.length, 0);
    while (sols.length > 1) {
      if (totalRules >= L.maxRules + 2) return FAIL(3);
      // score each candidate by how many solutions it leaves; pick randomly among the better half, favour simple rule types
      const scored = [];
      for (const x of pool) {
        const sh = shelves[x.s];
        if (sh.rules.length >= L.rulesPerShelf) continue;
        if (sh.rules.some((r) => JSON.stringify(r) === JSON.stringify(x.r))) continue;
        if (x.r.t === "only" && sh.rules.some((r) => r.t === "only")) continue;
        sh.rules.push(x.r);
        const left = filterSols(puz, sols).length;
        sh.rules.pop();
        if (left < sols.length) scored.push({ x, left });
      }
      if (!scored.length) return FAIL(4);
      scored.sort((a, b) => a.left - b.left);
      const top = scored.slice(0, Math.max(1, Math.ceil(scored.length / 2)));
      const pickd = R.pick(top).x;
      shelves[pickd.s].rules.push(pickd.r);
      totalRules++;
      sols = filterSols(puz, sols);
    }
    // prune rules that aren't needed
    let kept = shelves.reduce((a, s) => a + s.rules.length, 0);
    for (let s = 0; s < shelves.length; s++) for (let ri = shelves[s].rules.length - 1; ri >= 0; ri--) {
      // keep a rule on every shelf, and enough rules to mix (a kept extra rule is still true, just another way in)
      if ((L.everyShelf && shelves[s].rules.length === 1) || (L.minRules && kept <= L.minRules)) continue;
      const r = shelves[s].rules.splice(ri, 1)[0]; kept--;
      if (solve(puz, 2).length !== 1) { shelves[s].rules.splice(ri, 0, r); kept++; }
    }
    totalRules = shelves.reduce((a, s) => a + s.rules.length, 0);
    if (totalRules > L.maxRules) return FAIL(5);
    // check grade
    const g = grade(puz);
    if (!g.solved) return FAIL(6);
    const maxT = g.tiers.reduce((m, c, t) => (c ? t : m), 0);
    if (maxT > L.maxTier) return FAIL(7);
    if (g.firstOneHome < L.minFirst) return FAIL(8);
    if (L.firstMax !== undefined && g.firstOneHome > L.firstMax) return FAIL(11);
    const kindsUsed = new Set(); shelves.forEach((sh) => sh.rules.forEach((r) => (r.chips || [r.chip]).forEach((c) => kindsUsed.add(c.k))));
    if (L.minKinds && kindsUsed.size < L.minKinds) return FAIL(12);
    if (L.minRules && totalRules < L.minRules) return FAIL(13);
    if (L.minScore && g.score < L.minScore) return FAIL(15);
    if (L.everyShelf && shelves.some((sh) => !sh.rules.length)) return FAIL(14);
    if (L.needTier && !L.needTier.some((t) => g.tiers[t] > 0) && !(L.orHard && g.tiers[2] + g.tiers[3] >= L.orHard)) return FAIL(9);
    if (level === "hard" && (g.tryDepth > 4 || g.tiers[4] > 1)) return FAIL(10);
    puz.grade = { tiers: g.tiers, score: g.score, firstOneHome: g.firstOneHome, rules: totalRules };
    puz.path = g.path;
    return puz;
  }
  function generate(level, seed, tries, opts) {
    const R = rng(seed);
    for (let t = 0; t < (tries || 4000); t++) {
      const p = generateOne(R, level, opts);
      if (p) { p.seed = seed; p.attempt = t; return p; }
    }
    return null;
  }

  const STATS = {}; function FAIL(k) { STATS[k] = (STATS[k] || 0) + 1; return null; }
  const API = { STATS, FRIENDS, COLOURS, FAMS, LEVELS, matches, chipText, ruleText, staticFit, brokenRules, isSolution, solve, grade, hint, generate, rng };
  if (typeof module !== "undefined") module.exports = API; else G.SHELF = API;
})(typeof window !== "undefined" ? window : this);
