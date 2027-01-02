// Juice Junction: turn the tubes so juice from the taps reaches each thirsty friend in the colour they want.
// Endless: it speeds up gently. One canvas; the art comes from js/art.js (JJArt, see ../ART-API.md) with plain
// placeholders (PH below) for anything it doesn't draw yet.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const KEY = "juice-junction-v1";
  const R = 5, C = 8;          // 8 x 5 like the original (playtest 2): bigger tiles, easier to tap
  const TAP_ROWS = [0, 2, 4];
  const SLOT_ROWS = [0, 2, 4];  // three gophers at a time, level with the taps
  const NS = SLOT_ROWS.length;
  const BIT = { red: 1, yellow: 2, blue: 4 };
  const NAME = { 1: "red", 2: "yellow", 4: "blue", 3: "orange", 6: "green", 5: "purple", 7: "brown" };
  const MIXES = { orange: ["red", "yellow"], green: ["yellow", "blue"], purple: ["red", "blue"] };
  const HEX = { red: "#e8554e", yellow: "#f6c544", blue: "#4f8fe0", orange: "#f39238", green: "#67bd5c", purple: "#a06ad0",
    brown: "#8a6a4a", tube: "#fffaf3", yuck: "#7d8a4a" };
  const BASE = { straight: [0, 2], elbow: [0, 1], tee: [0, 1, 2], cross: [0, 1, 2, 3] };
  const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
  const Q = new URLSearchParams(location.search);

  // ---------------------------------------------------------------- tuning (all in seconds)
  const TUNE = {
    // juice flows instantly (playtest 12-31): a joined path fills at once, a broken one empties at once
    patience: (n) => Math.max(35, 85 - n * 1.2),             // how long a friend waits (n = cups served)
    mix: (n) => (n < 4 ? 0 : Math.min(0.55, 0.12 + (n - 4) * 0.03)),   // chance an order is a mix: none for the first 4 cups
    sludge: (n) => (n < 3 ? 0 : Math.min(4, 1 + Math.floor((n - 3) / 4))),   // sludge tiles on the board
    firstArrive: [0.5, 10, 20],                              // the first friends step up one at a time, ~10 s apart
    fill: 0.8,                                               // a glass fills in this long
    settle: 1.5,                                             // a new friend's glass takes nothing for this long
    hintAfter: 15,                                           // a soft glow shows one tile to turn for a friend waiting this long
    arrive: [2, 4],                                      // a new friend steps up after this long
    leave: 1.5,                                              // cheer / grumble time before leaving
    // the routing promise. false (default): every waiting order always has a route of its own, so they can be served
    // one after another. true: all waiting orders (and the next gopher) can be served at the same time on separate
    // tiles; on this board that forces each gopher to want its own row's tap and rules out mixes when 3 wait.
    joint: Q.get("joint") === "1",
  };

  // ---------------------------------------------------------------- saved
  const blank = () => ({ best: 0, games: 0, sound: true, music: true, seenHelp: false });
  let S;
  try { const raw = JSON.parse(localStorage.getItem(KEY)); S = Object.assign(blank(), raw && typeof raw === "object" ? raw : {}); } catch (e) { S = blank(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on */ } };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------------------------------------------------------------- state
  let G = null;           // the run
  const NCH = R * C * 2;  // two channels per tile (a cross has two separate tubes)
  function newRun() {
    const grid = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) grid.push({ kind: randKind(), rot: Math.floor(Math.random() * 4), sludge: false, turnAt: -9, popAt: -9 });
    G = {
      grid, time: 0, cups: 0, grumpy: 0, over: false, overAt: 0,
      taps: ["red", "yellow", "blue"],
      wet: new Uint8Array(NCH), wetAt: new Float64Array(NCH), entry: new Int8Array(NCH).fill(-1),
      col: new Uint8Array(NCH), yuck: new Uint8Array(NCH), par: Array.from({ length: NCH }, () => []),
      nextTick: 0, slots: [null, null, null], slotNext: shuffle(TUNE.firstArrive.map((x, i) => (i ? x + rnd(-2, 2) : x))), who: 0, tick: 0,
      hint: null, hintAt: 0, reserve: {}, resRoute: {}, fails: 0, emptyAt: [0, 0, 0],
    };
    shuffle(G.taps);
    refill(G.grid.map((_, i) => i));   // the opening board obeys the same promise as every refill
    updateBar();
  }
  function randKind() { const x = Math.random(); return x < 0.33 ? "straight" : x < 0.77 ? "elbow" : x < 0.94 ? "tee" : "cross"; }   // fewer junctions: crosses join all 4 ways now
  const T = (r, c) => G.grid[r * C + c];
  const inside = (r, c) => r >= 0 && r < R && c >= 0 && c < C;
  const isTapCell = (r, c) => c === 0 && TAP_ROWS.includes(r);
  const isOutCell = (r, c) => c === C - 1 && SLOT_ROWS.includes(r);

  // the world directions of a tile's channel k (0=N,1=E,2=S,3=W), or null if it has no channel k
  function dirs(t, k) {
    return k === 0 ? BASE[t.kind].map((d) => (d + t.rot) % 4) : null;
  }
  function chWith(r, c, d) { const t = T(r, c); for (let k = 0; k < 2; k++) { const ds = dirs(t, k); if (ds && ds.includes(d)) return k; } return -1; }
  const cid = (r, c, k) => (r * C + c) * 2 + k;
  const cell = (id) => { const i = id >> 1; return [Math.floor(i / C), i % C, id & 1]; };
  function linked(a, b) {   // a feeds b: neighbours with facing openings
    const [ra, ca, ka] = cell(a), [rb, cb, kb] = cell(b);
    for (let d = 0; d < 4; d++) if (ra + DR[d] === rb && ca + DC[d] === cb) {
      const da = dirs(T(ra, ca), ka), db = dirs(T(rb, cb), kb);
      return !!(da && db && da.includes(d) && db.includes((d + 2) % 4));
    }
    return false;
  }
  function tapOk(p, id) { const k = -1 - p, [r, c, kk] = cell(id); return c === 0 && r === TAP_ROWS[k] && kk === chWith(r, 0, 3); }

  // ---------------------------------------------------------------- the flow
  // Drop broken links, then keep only what a tap still reaches (so a closed loop cut off from the taps drains too).
  function prune() {
    const kids = Array.from({ length: NCH }, () => []), q = [];
    for (let id = 0; id < NCH; id++) {
      if (!G.wet[id]) { G.par[id] = []; continue; }
      G.par[id] = G.par[id].filter((p) => (p < 0 ? tapOk(p, id) : G.wet[p] && linked(p, id)));
      G.par[id].forEach((p) => { if (p >= 0) kids[p].push(id); else q.push(id); });
    }
    const keep = new Uint8Array(NCH);
    q.forEach((id) => { keep[id] = 1; });
    for (let i = 0; i < q.length; i++) kids[q[i]].forEach((k) => { if (!keep[k]) { keep[k] = 1; q.push(k); } });
    for (let id = 0; id < NCH; id++) if (G.wet[id] && !keep[id]) { G.wet[id] = 0; G.par[id] = []; G.entry[id] = -1; }
    return kids;
  }
  function tick() {
    prune(); const born = new Map();
    let sample = null;
    for (let id = 0; id < NCH; id++) {
      if (!G.wet[id] || G.wetAt[id] >= G.tick) continue;
      const [r, c, k] = cell(id);
      for (const d of dirs(T(r, c), k)) {
        const nr = r + DR[d], nc = c + DC[d];
        if (!inside(nr, nc)) continue;
        const nk = chWith(nr, nc, (d + 2) % 4); if (nk < 0) continue;
        const n = cid(nr, nc, nk);
        if (!G.wet[n]) { if (!born.has(n)) born.set(n, { par: [], entry: (d + 2) % 4 }); born.get(n).par.push(id); }
        else if (!G.par[n].includes(id) && !G.par[id].includes(n)) G.par[n].push(id);
      }
    }
    G.taps.forEach((_, k) => {
      const r = TAP_ROWS[k], kk = chWith(r, 0, 3); if (kk < 0) return;
      const n = cid(r, 0, kk);
      if (!G.wet[n]) { if (!born.has(n)) born.set(n, { par: [], entry: 3 }); born.get(n).par.push(-1 - k); }
      else if (!G.par[n].includes(-1 - k)) G.par[n].push(-1 - k);
    });
    const links = G.par.reduce((a, p) => a + p.length, 0);
    born.forEach((b, n) => { G.wet[n] = 1; G.wetAt[n] = G.tick; G.par[n] = b.par; G.entry[n] = b.entry; });
    // colours (and sludge) move one tube per step too, so a mix or a swap creeps downstream. What a tap can't
    // actually reach is dropped, so an old colour can't linger in a loop.
    // Mixing is per connected network (Jaime's rule): every tube joined to one another is one network, and its colour
    // is every flavour any tap pours into it, blended. Where two juices touch at all, the whole network is the blend.
    const allow = reach(prune()), col = new Uint8Array(NCH), yk = new Uint8Array(NCH);
    const net = networks();
    for (let id = 0; id < NCH; id++) {
      if (!G.wet[id]) continue;
      let y = T(...cell(id).slice(0, 2)).sludge ? 1 : 0;
      G.par[id].forEach((p) => { if (p >= 0) y |= G.yuck[p]; });
      col[id] = net[id]; yk[id] = y & allow.yuck[id];
      if (born.has(id) && !sample) sample = NAME[net[id]];
    }
    const same = born.size === 0 && col.every((v, i) => v === G.col[i]) && yk.every((v, i) => v === G.yuck[i]) && links === G.par.reduce((a, p) => a + p.length, 0);
    G.col = col; G.yuck = yk; G.tick++;
    if (sample) G.sample = sample;
    return !same;
  }
  // colour mask of each wet tube's whole network: union-find over the wet links, OR of the taps feeding any member
  function networks() {
    const up = Array.from({ length: NCH }, (_, i) => i), find = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
    for (let id = 0; id < NCH; id++) if (G.wet[id]) G.par[id].forEach((p) => { if (p >= 0 && G.wet[p]) up[find(p)] = find(id); });
    const m = new Uint8Array(NCH), out = new Uint8Array(NCH);
    for (let id = 0; id < NCH; id++) if (G.wet[id]) G.par[id].forEach((p) => { if (p < 0) m[find(id)] |= BIT[G.taps[-1 - p]]; });
    for (let id = 0; id < NCH; id++) if (G.wet[id]) out[id] = m[find(id)];
    return out;
  }
  // Instant flow: run the step-by-step flow until nothing changes, so a joined path fills at once but mixing still
  // follows where the juices meet (what's upstream of the meeting stays its own colour).
  function settle() {
    G.sample = null;
    for (let i = 0; i < 400 && tick(); i++);
    if (G.sample) SND.bubble(G.sample);
  }
  function reach(kids) {
    const col = new Uint8Array(NCH), yuck = new Uint8Array(NCH);
    const spread = (starts, f) => { const q = starts.slice(), seen = new Uint8Array(NCH); q.forEach((i) => { seen[i] = 1; }); for (let i = 0; i < q.length; i++) { f(q[i]); kids[q[i]].forEach((k) => { if (!seen[k]) { seen[k] = 1; q.push(k); } }); } };
    G.taps.forEach((name, k) => {
      const s = []; for (let id = 0; id < NCH; id++) if (G.wet[id] && G.par[id].includes(-1 - k)) s.push(id);
      spread(s, (i) => { col[i] |= BIT[name]; });
    });
    const s = []; for (let id = 0; id < NCH; id++) if (G.wet[id] && T(...cell(id).slice(0, 2)).sludge) s.push(id);
    spread(s, (i) => { yuck[i] = 1; });
    return { col, yuck };
  }
  function drainTile(r, c) { for (let k = 0; k < 2; k++) { const id = cid(r, c, k); G.wet[id] = 0; G.par[id] = []; G.entry[id] = -1; } prune(); }
  // a served glass used up the juice that filled it: that route empties and flows again from the tap
  function drainRoute(id) {
    const q = [id], seen = new Set(q), used = new Set();
    for (let i = 0; i < q.length; i++) G.par[q[i]].forEach((p) => { if (p < 0) used.add(-1 - p); else if (!seen.has(p)) { seen.add(p); q.push(p); } });
    q.forEach((i) => { G.wet[i] = 0; G.par[i] = []; G.entry[i] = -1; });
    prune();
    return [...used];
  }
  const outlet = (s) => { const r = SLOT_ROWS[s], k = chWith(r, C - 1, 1); return k < 0 ? -1 : cid(r, C - 1, k); };

  // ---------------------------------------------------------------- the solver: can this order be routed?
  // A path of distinct, sludge-free tiles from a tap into the friend's outlet, where each tile's own shape
  // allows the turn it makes. A mix needs a second path, from the other tap, into a tee on the first.
  const EXITS = { straight: (e) => [(e + 2) % 4], cross: (e) => [(e + 1) % 4, (e + 2) % 4, (e + 3) % 4], elbow: (e) => [(e + 1) % 4, (e + 3) % 4], tee: (e) => [(e + 1) % 4, (e + 2) % 4, (e + 3) % 4], any: (e) => [(e + 1) % 4, (e + 2) % 4, (e + 3) % 4] };
  // Breadth-first over (tile, side entered) first: finds a short route quickly and never gives up too early, which
  // the old depth-first search could on a board full of junctions (so a routable order looked impossible).
  // While a refill is being built, CHANGE holds the cells whose shape is still ours to choose: any turn goes there.
  let CHANGE = null;
  const changeable = (r, c) => !!(CHANGE && CHANGE.has(r * C + c));
  const exitsAt = (r, c, e) => (changeable(r, c) ? EXITS.any : EXITS[T(r, c).kind])(e);
  const sludgeAt = (r, c) => !changeable(r, c) && T(r, c).sludge;
  function bfsPath(sr, sc, se, tr, tc, tx, block) {
    const bad = new Set(block), key = (r, c, e) => (r * C + c) * 4 + e, prev = new Map(), q = [[sr, sc, se]];
    if (!inside(sr, sc) || bad.has(sr * C + sc) || sludgeAt(sr, sc)) return null;
    prev.set(key(sr, sc, se), null);
    for (let i = 0; i < q.length; i++) {
      const [r, c, e] = q[i];
      for (const x of shuffle(exitsAt(r, c, e).slice())) {
        if (r === tr && c === tc && x === tx) {   // rebuild it, and keep it only if it never uses a tile twice
          const out = [{ r, c, e, x }]; let k = key(r, c, e);
          while (prev.get(k)) { const [pk, px] = prev.get(k); const pc = pk >> 2; out.unshift({ r: Math.floor(pc / C), c: pc % C, e: pk & 3, x: px }); k = pk; }
          return new Set(out.map((st) => st.r * C + st.c)).size === out.length ? out : null;
        }
        const nr = r + DR[x], nc = c + DC[x], ne = (x + 2) % 4;
        if (!inside(nr, nc) || bad.has(nr * C + nc) || sludgeAt(nr, nc) || prev.has(key(nr, nc, ne))) continue;
        prev.set(key(nr, nc, ne), [key(r, c, e), x]); q.push([nr, nc, ne]);
      }
    }
    return null;
  }
  function path(sr, sc, se, tr, tc, tx, block, budget = 6000) {
    { const p = bfsPath(sr, sc, se, tr, tc, tx, block); if (p) return p; }
    const used = new Set(block), out = [];
    const go = (r, c, e) => {
      if (--budget < 0 || !inside(r, c) || used.has(r * C + c)) return false;
      if (sludgeAt(r, c)) return false;
      used.add(r * C + c);
      const ex = shuffle(exitsAt(r, c, e).slice())
        .sort((a, b) => (Math.abs(r + DR[a] - tr) + Math.abs(c + DC[a] - tc)) - (Math.abs(r + DR[b] - tr) + Math.abs(c + DC[b] - tc)));
      for (const x of ex) {
        out.push({ r, c, e, x });
        if (r === tr && c === tc && x === tx) return true;
        if (go(r + DR[x], c + DC[x], (x + 2) % 4)) return true;
        out.pop();
      }
      used.delete(r * C + c);
      return false;
    };
    return go(sr, sc, se) ? out : null;
  }
  function blockFor(s, taps) {   // keep clear of the other taps and the other friends' outlets
    const b = [];
    TAP_ROWS.forEach((r, k) => { if (!taps.includes(k)) b.push(r * C); });
    SLOT_ROWS.forEach((r, i) => { if (i !== s) b.push(r * C + C - 1); });
    return b;
  }
  function route(s, order, extra = []) {
    const tr = SLOT_ROWS[s], tc = C - 1;
    const tapsOf = (n) => [0, 1, 2].filter((k) => G.taps[k] === n);
    if (!MIXES[order]) {
      for (const k of shuffle(tapsOf(order))) { const p = path(TAP_ROWS[k], 0, 3, tr, tc, 1, blockFor(s, [k]).concat(extra)); if (p) return [p]; }
      return null;
    }
    const pairs = [];
    tapsOf(MIXES[order][0]).forEach((a) => tapsOf(MIXES[order][1]).forEach((b) => { if (a !== b) pairs.push([a, b], [b, a]); }));
    for (const [k1, k2] of pairs) for (let tries = 0; tries < 3; tries++) {
      const p1 = path(TAP_ROWS[k1], 0, 3, tr, tc, 1, blockFor(s, [k1, k2]).concat(extra));
      if (!p1) break;
      const idx = shuffle(p1.map((_, i) => i).slice(1));
      for (const i of idx) {
        const st = p1[i];
        if (!changeable(st.r, st.c) && T(st.r, st.c).kind !== "tee" && T(st.r, st.c).kind !== "cross") continue;
        for (const o of shuffle([0, 1, 2, 3].filter((d) => d !== st.e && d !== st.x))) {
          const nr = st.r + DR[o], nc = st.c + DC[o];
          if (!inside(nr, nc)) continue;
          const p2 = path(TAP_ROWS[k2], 0, 3, nr, nc, (o + 2) % 4, blockFor(s, [k1, k2]).concat(extra, p1.map((q) => q.r * C + q.c)), 2500);
          if (p2) { st.third = o; return [p1, p2]; }
        }
      }
    }
    return null;
  }
  function fitRot(kind, need) {
    for (let rot = 0; rot < 4; rot++) { const open = BASE[kind].map((d) => (d + rot) % 4); if (need.every((d) => open.includes(d)) && (kind === "tee" || kind === "cross" || open.length === need.length)) return rot; }
    return 0;
  }
  // ---- the promise: every waiting order can be served at the same time, honestly ----
  // Pipes never move on their own: the player's turns change rotations only, so whether routes exist depends only on
  // tile shapes, sludge and positions. jointPlan() finds one route per waiting order that share no tile (so no juice
  // is needed twice and nothing mixes by accident), plus a flavour and route for every empty slot (the next gophers
  // to step up), and checks that no junction on one route has to leak a spare arm into another.
  const needOf = (st) => (st.third !== undefined ? [st.e, st.x, st.third] : [st.e, st.x]);
  const cellsOf = (ps) => { const set = new Set(); ps.forEach((p) => p.forEach((st) => set.add(st.r * C + st.c))); return set; };
  function leaks(ps, other) {
    for (const p of ps) for (const st of p) {
      if (changeable(st.r, st.c)) continue;
      const kind = T(st.r, st.c).kind, need = needOf(st);
      if (kind !== "cross" && !(kind === "tee" && need.length === 2)) continue;
      const spare = [0, 1, 2, 3].filter((d) => !need.includes(d));
      const hits = spare.filter((d) => inside(st.r + DR[d], st.c + DC[d]) && other.has((st.r + DR[d]) * C + st.c + DC[d]));
      if (kind === "cross" ? hits.length > 0 : hits.length === spare.length) return true;   // a tee can point its spare arm the other way
    }
    return false;
  }
  function perms(a) { return a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map((r) => [x].concat(r))); }
  const isWaiting = (c) => c && (c.mood === "wait" || c.mood === "worried");
  const waitList = () => G.slots.map((c, s) => [s, c]).filter(([, c]) => isWaiting(c)).map(([s, c]) => [s, c.order]);
  const emptySlots = () => G.slots.map((c, s) => s).filter((s) => !isWaiting(G.slots[s]));
  // a stored route still works if every tile on it can still make the turn it needs (shapes only change at a refill)
  function validRoute(ps) {
    return !!ps && ps.every((p) => p.every((st) => {
      if (changeable(st.r, st.c)) return true;
      const t = T(st.r, st.c), need = needOf(st), straight = (need[0] + 2) % 4 === need[1];
      if (t.sludge) return false;
      if (need.length === 3) return t.kind === "tee" || t.kind === "cross";
      return t.kind === "cross" || t.kind === "tee" || (straight ? t.kind === "straight" : t.kind === "elbow");
    }));
  }
  // the routes already promised: each waiting gopher's, and each empty spot's reserved flavour and route (ps.o)
  const fixedRoutes = () => {
    const f = {};
    G.slots.forEach((c, s) => { if (isWaiting(c)) { if (validRoute(c.route)) f[s] = c.route; } else if (G.resRoute[s] && validRoute(G.resRoute[s])) f[s] = G.resRoute[s]; });
    return f;
  };
  // fixed: routes already promised to waiting gophers; they are kept as they are when they still work, so a plan
  // found once is never lost to an unlucky search
  function jointPlan(list, empties, fixed = {}) {
    list = list.slice().sort((a, b) => !!fixed[b[0]] - !!fixed[a[0]]);
    const orders = list.some(([s]) => !fixed[s]) ? perms(list) : [list];
    for (let attempt = 0; attempt < 3; attempt++) for (const ord of orders) {
      const used = new Set(), plans = {}, reserve = {};
      let ok = true;
      const take = (s, o) => {
        const fs = fixed[s], f = fs && (fs.o === undefined || fs.o === o) && validRoute(fs) && ![...cellsOf(fs)].some((i) => used.has(i)) ? fs : null;
        const ps = f || route(s, o, [...used]); if (!ps) return null;
        if (!TUNE.joint) return ps;
        const mine = cellsOf(ps);
        if (leaks(ps, used) || Object.values(plans).some((q) => leaks(q, mine))) return null;
        mine.forEach((i) => used.add(i)); return ps;
      };
      for (const [s, o] of ord) { const ps = take(s, o); if (!ps) { ok = false; break; } plans[s] = ps; }
      if (!ok) continue;
      for (const s of shuffle(empties.slice())) {
        const fl = shuffle(["red", "yellow", "blue"]); if (fixed[s] && fixed[s].o) fl.sort((a, b) => (b === fixed[s].o) - (a === fixed[s].o));
        const f = fl.find((o) => { const ps = take(s, o); if (ps) { ps.o = o; plans[s] = ps; } return !!ps; });
        if (!f) { ok = false; break; }
        reserve[s] = f;
      }
      if (ok) return { plans, reserve, used };
    }
    return null;
  }
  function adopt(jp) {
    Object.keys(jp.reserve).forEach((s) => { G.reserve[s] = jp.reserve[s]; G.resRoute[s] = jp.plans[s]; });
    G.slots.forEach((c, s) => { if (isWaiting(c) && jp.plans[s]) { c.route = jp.plans[s]; c.plan = null; } });
  }
  const outWet = () => SLOT_ROWS.map((_, s) => { const o = outlet(s); return o >= 0 && !!G.wet[o]; });
  // The only time tiles change on their own: after a serve, the served route's cells (or, at the start, the whole
  // board) get new tiles. We roll random shapes until the promise holds; if luck runs out we build it: plan the routes
  // with the cleared cells free to take any shape, give those cells the shapes the plan needs, and fill the rest at
  // random. Sludge only lands here, on a cleared cell off every planned route. The new tiles are turned so they
  // don't join a tap to a waiting gopher by themselves.
  function refill(cells) {
    const inCells = new Set(cells), before = outWet(), old = cells.map((i) => G.grid[i].kind);
    const want = Math.max(0, TUNE.sludge(G.cups) - G.grid.filter((t, i) => t.sludge && !inCells.has(i)).length);
    const wl = waitList(), em = emptySlots(), fx = fixedRoutes();
    const place = () => cells.forEach((i) => { const t = G.grid[i]; t.kind = randKind(); t.rot = Math.floor(Math.random() * 4); t.sludge = false; t.popAt = G.time; t.turnAt = -9; });
    const sprinkle = (avoid) => shuffle(cells.filter((i) => !avoid.has(i) && i % C !== 0 && i % C !== C - 1)).slice(0, want).forEach((i) => { G.grid[i].sludge = true; });
    const instant = () => { cells.forEach((i) => drainTile(Math.floor(i / C), i % C)); settle(); return outWet().some((w, s) => w && !before[s] && isWaiting(G.slots[s])); };
    const turnAway = () => { for (let k = 0; k < 16; k++) { if (!instant()) return true; cells.forEach((i) => { G.grid[i].rot = Math.floor(Math.random() * 4); }); } return !instant(); };
    for (let tries = 0; tries < 30; tries++) {
      place(); sprinkle(new Set());
      const f0 = fixedRoutes(), jp = jointPlan(wl, em, f0) || (tries % 3 === 2 ? jointPlan(wl, em, {}) : null);   // the promised routes, or fresh ones on the same tiles
      if (jp && turnAway()) { G.rolled = (G.rolled || 0) + 1; adopt(jp); return true; }
    }
    // building it one route at a time: plan a route with the still-free cleared cells open to any shape, give those
    // cells the shapes it needs and lock them, then the next route (waiting gophers first, then the empty spots)
    const shapeFor = (st) => (needOf(st).length === 3 ? "tee" : (st.e + 2) % 4 === st.x ? "straight" : "elbow");
    for (let tries = 0; tries < 12; tries++) {
      place();
      const free = new Set(inCells), keep = new Set(), fx2 = fixedRoutes();
      let ok = true;
      const lay = (list, ems) => {
        CHANGE = free; const jp = jointPlan(list, ems, fx2); CHANGE = null;
        if (!jp) return false;
        Object.values(jp.plans).forEach((ps) => ps.forEach((p) => p.forEach((st) => {
          const i = st.r * C + st.c; keep.add(i);
          if (free.has(i)) { G.grid[i].kind = shapeFor(st); free.delete(i); }
        })));
        return true;
      };
      // the order varies from try to try: the empty spots first on every other try, so a long route can't take every cell
      const items = wl.map((w) => [[w], []]).concat(em.map((e) => [[], [e]]));
      if (tries % 2) items.reverse();
      if (tries > 3) shuffle(items);
      for (const [l, e] of items) if (!lay(l, e)) { ok = false; break; }
      if (!ok) continue;
      sprinkle(keep);
      const jp2 = jointPlan(wl, em, fixedRoutes()) || jointPlan(wl, em, {});
      if (jp2 && turnAway()) { G.built = (G.built || 0) + 1; adopt(jp2); return true; }
    }
    // last resort, always safe: the same shapes as before the serve (turned afresh). Shapes are all any promise ever
    // depended on, so every waiting order and reservation is exactly as routable as it was a moment ago.
    cells.forEach((i, k) => { const t = G.grid[i]; t.kind = old[k]; t.sludge = false; t.rot = Math.floor(Math.random() * 4); t.popAt = G.time; t.turnAt = -9; });
    turnAway();
    const jp = jointPlan(wl, em, fixedRoutes()) || jointPlan(wl, [], fixedRoutes());
    if (jp) { adopt(jp); G.kept = (G.kept || 0) + 1; return true; }
    G.fails++;   // counted so a test would show it
    return false;
  }
  function solve(s) {   // demo / test helper: turn the tiles of one friend's route into place
    const c = G.slots[s]; if (!c) return false;
    const ps = c.route || route(s, c.order); if (!ps) return false;
    ps.forEach((p) => p.forEach((st) => { const t = T(st.r, st.c); t.rot = fitRot(t.kind, needOf(st)); }));
    prune();
    return true;
  }

  // ---------------------------------------------------------------- friends
  function arrive(s) {
    const n = G.cups, mix = Math.random() < TUNE.mix(n);
    const pool = shuffle(mix ? ["orange", "green", "purple"] : ["red", "yellow", "blue"]).concat(shuffle(mix ? ["red", "yellow", "blue"] : ["orange", "green", "purple"]));
    const can = (o) => (MIXES[o] ? MIXES[o].every((n) => G.taps.includes(n)) && MIXES[o][0] !== MIXES[o][1] : G.taps.includes(o));
    const ok = pool.filter((o) => can(o) && (!MIXES[o] || new Set(MIXES[o].flatMap((n) => [0, 1, 2].filter((k) => G.taps[k] === n))).size >= 2));
    // only an order that can be served alongside every waiting one (and leaves the other empty slots a flavour)
    const others = emptySlots().filter((x) => x !== s), wl = waitList();
    let order = null, jp = null;
    const fx = fixedRoutes();
    // try keeping every promise; then re-plan them all (other routes, same tiles); only then give up another
    // spot's reservation (it just waits for a later refill)
    // (giving up another spot's reservation only when this spot has been empty longest, so no spot starves)
    const longest = others.every((x) => G.slots[x] || G.emptyAt[x] >= G.emptyAt[s]);
    for (const pass of longest ? [0, 1, 2] : [0, 1]) {
      for (const o of ok) { jp = jointPlan(wl.concat([[s, o]]), pass === 2 ? [] : others, pass === 1 ? {} : fx); if (jp) { order = o; break; } }
      if (order) { G.pass = G.pass || [0, 0, 0]; G.pass[pass]++; break; }
    }
    // nothing can reach this spot right now: nobody steps up yet (the next serve's fresh tiles will open one)
    if (!order) { G.slotNext[s] = G.time + 1; G.deferred = (G.deferred || 0) + 1; return; }
    const pat = TUNE.patience(n);
    G.slots[s] = { who: G.who++, order, pat, patMax: pat, fill: 0, juice: null, yucky: false, mood: "wait", at: G.time, leaveAt: 0, poured: false };
    if (jp) adopt(jp);
  }
  function finish(s, happy) {
    const c = G.slots[s];
    c.mood = happy ? "happy" : "grumpy"; c.leaveAt = G.time + TUNE.leave;
    if (happy) { G.cups++; SND.smack(); if (G.cups > S.best) { S.best = G.cups; save(); } }
    else {
      G.grumpy++; SND.grumble();
    }
    // the spot keeps the route this gopher was promised, as a reservation for the next one (its first path, from
    // one tap, is a whole route for that tap's flavour)
    if (c.route && c.route[0] && c.route[0].length) {
      const p1 = c.route[0].map((st) => ({ r: st.r, c: st.c, e: st.e, x: st.x })), o = G.taps[TAP_ROWS.indexOf(p1[0].r)];
      const ps = [p1]; ps.o = o; G.resRoute[s] = ps; G.reserve[s] = o;
    }
    updateBar();
  }
  function friends(dt) {
    for (let s = 0; s < NS; s++) {
      const c = G.slots[s];
      if (!c) { if (!G.over && G.time >= G.slotNext[s]) arrive(s); continue; }
      if (c.mood === "happy" || c.mood === "grumpy") {
        if (G.time >= c.leaveAt) { G.slots[s] = null; G.emptyAt[s] = G.time; G.slotNext[s] = G.time + rnd(...TUNE.arrive); if (G.grumpy >= 3 && !G.over) gameOver(); }
        continue;
      }
      // a new friend settles in for a moment, and juice that was already joined to their spout when they arrived
      // never pours: only a route joined (or re-joined) after they arrived counts
      const o = outlet(s), joined = o >= 0 && !!G.wet[o];
      if (G.time - c.at < TUNE.settle) { if (joined) c.stale = true; }
      else if (!joined) c.stale = false;
      const here = joined && !c.stale && G.time - c.at >= TUNE.settle ? NAME[G.col[o]] : null;
      // half of a mix they ordered isn't poured yet: they wait for the other juice to join it
      const flowing = here && !(MIXES[c.order] && MIXES[c.order].includes(here) && !G.yuck[o]);
      if (flowing) {
        if (!c.poured) { c.poured = true; SND.pour(); }
        c.juice = NAME[G.col[o]]; c.yucky = c.yucky || !!G.yuck[o];
        c.fill = Math.min(1, c.fill + dt / TUNE.fill);
        c.flowing = true;
      } else if (c.fill >= 1) {
        c.flowing = false;   // full and waiting for a glass it shares juice with: patience is paused
      } else {
        c.flowing = false;
        c.pat -= dt;
        c.mood = c.pat < c.patMax * 0.3 ? "worried" : "wait";
        if (c.pat <= 0) { c.pat = 0; finish(s, false); }
      }
    }
    pours();
    hints();
  }
  // the gentle hint: for the friend who has waited longest (15 s or more, nothing poured yet), one tile of a route
  // that works glows softly until it is turned right
  const opensFor = (t) => BASE[t.kind].map((d) => (d + t.rot) % 4);
  function hints() {
    if (G.time < G.hintAt) return;
    G.hintAt = G.time + 0.5; G.hint = null;
    let best = -1;
    G.slots.forEach((c, s) => { if (c && (c.mood === "wait" || c.mood === "worried") && c.fill === 0 && G.time - c.at >= TUNE.hintAfter && (best < 0 || c.at < G.slots[best].at)) best = s; });
    if (best < 0) return;
    const c = G.slots[best];
    const ok = (p) => p && p.every((q) => q.every((st) => { const t = T(st.r, st.c); return !t.sludge && (st.need.length < 3 || t.kind === "tee" || t.kind === "cross") && (t.kind !== "straight" || (st.need[0] + 2) % 4 === st.need[1]) && (t.kind !== "elbow" || (st.need[0] + 2) % 4 !== st.need[1]); }));
    if (!ok(c.plan)) {
      if (!c.route) { const jp = jointPlan(waitList(), []); if (jp) adopt(jp); }
      const ps = c.route;
      c.plan = ps && ps.map((p) => p.map((st) => ({ r: st.r, c: st.c, need: needOf(st) })));
      if (!c.plan) return;
    }
    for (const p of c.plan) for (const st of p) { const o = opensFor(T(st.r, st.c)); if (!st.need.every((d) => o.includes(d))) { G.hint = st; return; } }
  }
  // After a serve the whole route that poured, tap to glass (every branch of it when several were served at once),
  // pops away and those cells get fresh tiles through refill(), which keeps the promise above.
  function ancestors(id) {
    const q = [id], seen = new Set(q);
    for (let i = 0; i < q.length; i++) G.par[q[i]].forEach((p) => { if (p >= 0 && !seen.has(p)) { seen.add(p); q.push(p); } });
    return seen;
  }
  // Full glasses are served together with every glass that shares their juice: one branching pour can fill two or
  // more friends at once. A full glass waits while a glass it shares juice with is still filling; then they are all
  // served (each counts), the route drains once, and the taps that poured change flavour once.
  function pours() {
    const live = (c) => c && c.mood !== "happy" && c.mood !== "grumpy";
    for (let s = 0; s < NS; s++) {
      const c = G.slots[s]; if (!live(c) || c.fill < 1) continue;
      const anc = ancestors(outlet(s)) , group = [s];
      let wait = false;
      for (let s2 = 0; s2 < NS; s2++) {
        const c2 = G.slots[s2]; if (s2 === s || !live(c2) || c2.fill <= 0) continue;
        const o2 = outlet(s2); if (o2 < 0) continue;
        const a2 = ancestors(o2), shared = [...a2].some((i) => anc.has(i));
        if (!shared) continue;
        if (c2.fill < 1 && c2.flowing) wait = true; else if (c2.fill >= 1) group.push(s2);
      }
      if (wait) continue;
      const used = new Set(), outs = group.map(outlet);
      let happy = 0;
      group.forEach((g) => { const cc = G.slots[g], ok = cc.juice === cc.order && !cc.yucky; if (ok) happy++; finish(g, ok); });
      outs.forEach((o) => { if (o >= 0) ancestors(o).forEach((i) => G.par[i].forEach((p) => { if (p < 0) used.add(-1 - p); })); });
      const cells = new Set();
      outs.forEach((o) => { if (o >= 0) ancestors(o).forEach((i) => cells.add(i >> 1)); });
      outs.forEach((o) => { if (o >= 0) drainRoute(o); });
      refill([...cells]); SND.tick();
      if (happy >= 2) { SND.sparkle(); toast(happy + " at once!", 1.6); }
      // taps keep their flavours all game (the original's rule)
      return;
    }
  }
  const gyOf = (group) => group.reduce((a, g) => a + SLOT_ROWS[g], 0) / group.length;

  // ---------------------------------------------------------------- loop
  let paused = false, last = 0, L = null;
  function frame(ts) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, last ? (ts - last) / 1000 : 0); last = ts;
    if (!paused && !G.over && !blocked()) {
      G.time += dt;
      settle();
      friends(dt);
      settle();
      tips();
    }
    draw();
  }
  const blocked = () => $("help").open || $("settings").open || $("ask").open || turnCard();
  const turnCard = () => matchMedia("(orientation: portrait) and (max-width: 700px)").matches;
  function gameOver() {
    G.over = true; S.games++; save(); SND.music.rest(true); SND.over();
    $("over-sub").textContent = `You served ${G.cups} cup${G.cups === 1 ? "" : "s"}. Best: ${S.best}.`;
    if (window.HOUSE_BOARD) HOUSE_BOARD.button($("over-sub"), "best");   // the app's Leaderboard button (house/js/leaderboard.js)
    setTimeout(() => { $("over").hidden = false; }, 700);
  }
  // cups, best and the grumpy marks sit on the header rail: little gopher heads, outline = still free, cocoa with a
  // cross brow = one grumpy gopher
  const head = (used) => `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="${used ? "#a97352" : "#fffaf3"}" stroke="#7a4e32" stroke-width="1.8">` +
    `<circle cx="6.5" cy="6.5" r="3.4"/><circle cx="17.5" cy="6.5" r="3.4"/><ellipse cx="12" cy="13.5" rx="9" ry="8"/></g>` +
    (used ? `<path d="M7 9.5l4 2.4M17 9.5l-4 2.4" stroke="#7a4e32" stroke-width="1.8" stroke-linecap="round"/>` : "") + `</svg>`;
  function updateBar() {
    if (!G) return;
    $("cups").textContent = `${G.cups} cup${G.cups === 1 ? "" : "s"}`;
    $("best").textContent = `Best ${S.best}`;
    $("lives").innerHTML = [0, 1, 2].map((i) => head(i < G.grumpy)).join("");
  }
  // toasts and tips sit over the title strip, never on the board; tips only in the first 3 games
  let toastT = 0;
  function toast(text, secs = 3) {
    const el = $("toast"); el.textContent = text; el.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), secs * 1000);
  }
  const TIPS = [[0.8, "Tap a tube to turn it"], [5.5, "Join each tap to a gopher who wants that juice"]];
  function tips() {
    if (S.games >= 3 || G.tipN >= TIPS.length) return;
    G.tipN = G.tipN || 0;
    if (G.time >= TIPS[G.tipN][0]) { toast(TIPS[G.tipN][1], 4); G.tipN++; }
  }
  function setPaused(v) { paused = v; SND.music.rest(v); $("paused").hidden = !v; $("pause-btn").textContent = v ? "Resume" : "Pause"; }

  // ---------------------------------------------------------------- drawing
  const cv = $("cv"), ctx = cv.getContext("2d");
  function layout() {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const st = $("stage").getBoundingClientRect();   // the play area under the title strip
    // taps column 1.45 tiles, the gophers' column 2.6 tiles; room under the board for the bottom patience bar
    const s = Math.floor(Math.max(16, Math.min((st.height - 28) / R, (st.width - 4) / (C + 4.05), 80)));
    const total = s * (C + 4.05), x0 = Math.round(st.left + (st.width - total) / 2);
    L = { w, h, s, top: st.top, tx: x0, gx: x0 + Math.round(s * 1.45), gy: Math.round(st.top + Math.max(4, (st.height - 28 - s * R) / 2 + 12)) };   // headroom so the top gopher's ears clear the rail
    L.cx = L.gx + C * s;
  }
  const ART = () => window.JJArt || {};
  const hex = (n) => (ART().hex && ART().hex[n]) || HEX[n];
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
  // placeholders: plain shapes at the exact sizes the art gets
  const PH = {
    backdrop(c, w, h) { c.fillStyle = "#fbe3cf"; c.fillRect(0, 0, w, h); },
    board(c, x, y, w, h) { c.fillStyle = "#f3d2b6"; rr(x - 6, y - 6, w + 12, h + 12, 14); c.fill(); c.strokeStyle = "#7a4e32"; c.lineWidth = 3; c.stroke(); },
    tile(c, x, y, s, kind, rot, fills) {
      c.save(); c.fillStyle = "#fff4e6"; rr(x + 1, y + 1, s - 2, s - 2, 6); c.fill();
      c.translate(x + s / 2, y + s / 2); c.rotate(rot * Math.PI / 2);
      const arms = BASE[kind], half = s / 2;
      c.lineCap = "butt";
      const arm = (d, wdt, col) => { c.save(); c.rotate(d * Math.PI / 2); c.strokeStyle = col; c.lineWidth = wdt; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -half); c.stroke(); c.restore(); };
      const order = kind === "cross" ? [1, 3, 0, 2] : arms;
      order.forEach((d) => { arm(d, s * 0.44, "#7a4e32"); });
      order.forEach((d) => { arm(d, s * 0.3, "#fffaf3"); });
      if (kind !== "straight" && kind !== "cross") { c.fillStyle = "#fffaf3"; c.beginPath(); c.arc(0, 0, s * 0.15, 0, 7); c.fill(); }
      order.forEach((d) => {
        const f = fills && fills[d]; if (!f || f.a <= 0) return;
        c.save(); c.rotate(d * Math.PI / 2); c.strokeStyle = f.y ? shade(hex(f.c)) : hex(f.c); c.lineWidth = s * 0.22;
        const a0 = f.inward ? -half : 0, a1 = f.inward ? -half + half * f.a : -half * f.a;
        c.beginPath(); c.moveTo(0, a0); c.lineTo(0, a1); c.stroke(); c.restore();
      });
      c.restore();
    },
    sludge(c, x, y, s) { c.save(); c.fillStyle = "rgba(95,110,50,.85)"; c.beginPath(); c.ellipse(x + s / 2, y + s / 2, s * 0.2, s * 0.15, 0, 0, 7); c.fill(); c.fillStyle = "#4d5a28"; c.beginPath(); c.arc(x + s * 0.44, y + s * 0.48, s * 0.04, 0, 7); c.arc(x + s * 0.58, y + s * 0.54, s * 0.03, 0, 7); c.fill(); c.restore(); },
    tap(c, x, y, w, h, colour, pouring) {
      c.save(); c.fillStyle = hex(colour); c.strokeStyle = "#7a4e32"; c.lineWidth = 3;
      rr(x, y, w * 0.72, h, 10); c.fill(); c.stroke();
      c.fillStyle = "#fffaf3"; rr(x + w * 0.66, y + h / 2 - h * 0.14, w * 0.34, h * 0.28, 4); c.fill(); c.stroke();
      if (pouring) { c.fillStyle = "#fffaf3"; c.beginPath(); c.arc(x + w * 0.36, y + h * 0.3, 3, 0, 7); c.fill(); }
      c.restore();
    },
    glass(c, x, y, w, h, colour, fill, yucky) {
      c.save(); c.strokeStyle = "#7a4e32"; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w * 0.88, y + h); c.lineTo(x + w * 0.12, y + h); c.closePath();
      c.fillStyle = "#fffaf3"; c.fill();
      c.save(); c.clip();
      if (fill > 0) { c.fillStyle = yucky ? shade(hex(colour)) : hex(colour); c.fillRect(x, y + h * (1 - fill), w, h * fill); }
      else { c.fillStyle = hex(colour); c.fillRect(x, y + h * 0.42, w, h * 0.2); }
      c.restore(); c.stroke(); c.restore();
    },
    customer(c, x, y, s, who, mood, t) {
      const fur = ["#c98b5a", "#e7b67c", "#9c7a64", "#f0c9a0", "#b98f7a"][who % 5];
      const bob = mood === "happy" ? Math.abs(Math.sin(t * 10)) * -4 : Math.sin(t * 2 + who) * 1.2;
      c.save(); c.translate(x + s / 2, y + s / 2 + bob);
      c.fillStyle = fur; c.strokeStyle = "#7a4e32"; c.lineWidth = 2.5;
      c.beginPath(); c.ellipse(0, s * 0.08, s * 0.36, s * 0.4, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = "#5a3b2e";
      c.beginPath(); c.arc(-s * 0.14, -s * 0.05, s * 0.045, 0, 7); c.arc(s * 0.06, -s * 0.05, s * 0.045, 0, 7); c.fill();
      c.beginPath(); c.lineWidth = 2;
      if (mood === "happy") c.arc(-s * 0.04, s * 0.08, s * 0.1, 0.1, Math.PI - 0.1);
      else if (mood === "grumpy" || mood === "worried") c.arc(-s * 0.04, s * 0.2, s * 0.09, Math.PI + 0.3, -0.3);
      else { c.moveTo(-s * 0.1, s * 0.13); c.lineTo(s * 0.02, s * 0.13); }
      c.stroke(); c.restore();
    },
    patience(c, x, y, w, h, frac) {
      c.save(); c.fillStyle = "#fffaf3"; c.strokeStyle = "#7a4e32"; c.lineWidth = 2; rr(x, y, w, h, h / 2); c.fill(); c.stroke();
      c.fillStyle = frac < 0.25 ? "#e8554e" : frac < 0.55 ? "#f2b233" : "#5fba4f"; rr(x + 2, y + 2, Math.max(0, (w - 4) * frac), h - 4, (h - 4) / 2); c.fill(); c.restore();
    },
  };
  function shade(h) { const n = parseInt(h.slice(1), 16); const m = (v) => Math.round(v * 0.55 + 60 * 0.45); return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255) - 20})`; }
  const art = (name, ...a) => { const f = ART()[name]; try { (typeof f === "function" ? f : PH[name]).call(ART(), ctx, ...a); } catch (e) { PH[name](ctx, ...a); } };

  // which ends meet an open neighbour (or a tap spout / glass spout), in the tile's own base directions
  function joinedFor(r, c, t) {
    const j = [false, false, false, false];
    opensFor(t).forEach((d) => {
      const nr = r + DR[d], nc = c + DC[d];
      const hit = inside(nr, nc) ? opensFor(T(nr, nc)).includes((d + 2) % 4) : (d === 3 && isTapCell(r, c)) || (d === 1 && isOutCell(r, c));
      if (hit) j[(d - t.rot + 8) % 4] = true;
    });
    return j;
  }
  function fillsFor(r, c, t) {
    const fills = [null, null, null, null];
    for (let k = 0; k < 2; k++) {
      const id = cid(r, c, k), ds = dirs(t, k); if (!ds || !G.wet[id]) continue;
      ds.forEach((d) => {
        fills[(d - t.rot + 8) % 4] = { c: NAME[G.col[id]] || "red", a: 1, inward: d === G.entry[id], y: !!G.yuck[id] };
      });
    }
    return fills;
  }
  function draw() {
    if (!L) return;
    const { s, gx, gy, cx, tx } = L, t = G.time;
    art("backdrop", L.w, L.h, performance.now() / 1000);
    art("board", gx, gy, s * C, s * R);
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const tl = T(r, c), x = gx + c * s, y = gy + r * s;
      const turn = Math.min(1, (t - tl.turnAt) / 0.12), rot = turn < 1 ? tl.rot - 1 + easeOut(turn) : tl.rot;
      const pop = Math.min(1, (t - tl.popAt) / 0.32);   // fresh tiles pop in with a little overshoot
      if (pop < 1) { ctx.save(); const k = 0.15 + 0.85 * easeOut(pop) + Math.sin(pop * Math.PI) * 0.12; ctx.translate(x + s / 2, y + s / 2); ctx.scale(k, k); ctx.translate(-x - s / 2, -y - s / 2); }
      art("tile", x, y, s, tl.kind, rot, fillsFor(r, c, tl), turn < 1 ? null : joinedFor(r, c, tl));
      if (tl.sludge) art("sludge", x, y, s, t);
      if (pop < 1) ctx.restore();
    }
    // taps
    G.taps.forEach((name, k) => {
      const r = TAP_ROWS[k], kk = chWith(r, 0, 3), pouring = kk >= 0 && !!G.wet[cid(r, 0, kk)];
      art("tap", tx, gy + r * s - s * 0.2, gx - tx, s * 1.4, name, pouring, t);
    });
    // friends
    const gw = Math.round(s * 0.72), gh = Math.round(s * 0.95), cs = Math.round(s * 1.25);
    ctx.save(); ctx.fillStyle = "#e7c677"; ctx.strokeStyle = "#7a4e32"; ctx.lineWidth = 1.8;   // the same small brass nub on every row
    for (let r = 0; r < R; r++) { rr(cx + 1, gy + (r + 0.5) * s - s * 0.15, 7, s * 0.3, 2.5); ctx.fill(); ctx.stroke(); }
    ctx.restore();
    for (let sl = 0; sl < NS; sl++) {
      const c = G.slots[sl], yc = gy + (SLOT_ROWS[sl] + 0.5) * s;
      if (!c) continue;
      {   // a short brass spout from this row's nub over the rim of the glass
        const gX0 = cx + 10, gY0 = Math.round(yc - gh / 2);
        ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
        const sp = () => { ctx.beginPath(); ctx.moveTo(cx + 7, yc); ctx.lineTo(cx + 12, yc); ctx.lineTo(cx + 12, gY0 - 7); ctx.lineTo(gX0 + gw * 0.5, gY0 - 7); ctx.lineTo(gX0 + gw * 0.5, gY0 - 2); };
        sp(); ctx.strokeStyle = "#7a4e32"; ctx.lineWidth = 8; ctx.stroke(); sp(); ctx.strokeStyle = "#e7c677"; ctx.lineWidth = 4.4; ctx.stroke();
        ctx.restore();
      }
      const slide = c.leaveAt ? Math.max(0, (t - (c.leaveAt - 0.45)) / 0.45) : Math.max(0, 1 - (t - c.at) / 0.35);
      ctx.save(); ctx.globalAlpha = 1 - slide; ctx.translate(slide * s * 1.5, 0);
      const gX = cx + 10, gY = Math.round(yc - gh / 2);
      art("glass", gX, gY, gw, gh, c.fill > 0 ? c.juice : c.order, c.fill, c.yucky);
      // one locked unit: the glass on its shelf level with the outlet row, the gopher beside it with its chin just over
      // the rim (pushed down only where the title strip is), the patience bar right under the shelf
      const cX = gX + gw + 2, cY = Math.round(gY + gh + 3 - cs * 0.954);   // feet on the shelf, the same on every row
      art("customer", cX, cY, cs, c.who, c.mood, t, c.order);
      if (c.mood === "wait" || c.mood === "worried") art("patience", gX - 2, Math.min(L.h - 10, gY + gh + 7), cX + cs * 0.9 - gX, 7, c.pat / c.patMax);
      ctx.restore();
    }
  }
  function chip(x, y, text, bg, fg, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.font = "600 14px Fredoka, system-ui, sans-serif";
    const w = ctx.measureText(text).width + 20;
    ctx.fillStyle = bg; ctx.strokeStyle = "#7a4e32"; ctx.lineWidth = 2.5; rr(x - w / 2, y - 12, w, 24, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, x, y + 1); ctx.restore();
  }
  const easeOut = (x) => 1 - (1 - x) * (1 - x);

  // ---------------------------------------------------------------- input
  cv.addEventListener("pointerdown", (e) => {
    if (!L || paused || G.over) return;
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    const c = Math.floor((x - L.gx) / L.s), r = Math.floor((y - L.gy) / L.s);
    if (!inside(r, c)) return;
    e.preventDefault();
    turnTile(r, c);
  });
  function turnTile(r, c) {
    const t = T(r, c); if (t.kind === "cross") { t.turnAt = G.time; SND.tick(); return; }
    t.rot = (t.rot + 1) % 4; t.turnAt = G.time; drainTile(r, c); settle(); SND.tick();
  }

  // ---------------------------------------------------------------- buttons
  const ask = $("ask");
  $("pause-btn").addEventListener("click", () => setPaused(!paused));
  $("resume-btn").addEventListener("click", () => setPaused(false));
  $("restart-btn").addEventListener("click", () => { if (G.cups || G.time > 8) ask.showModal(); else restart(); });
  $("ask-no").addEventListener("click", () => ask.close());
  $("ask-yes").addEventListener("click", () => { ask.close(); if (!G.over) { S.games++; save(); } restart(); });
  $("again-btn").addEventListener("click", restart);
  function restart() { $("over").hidden = true; setPaused(false); SND.music.restart(); newRun(); }
  $("help-btn").addEventListener("click", () => { $("help").showModal(); $("help").scrollTop = 0; });
  $("help").addEventListener("click", () => $("help").close());
  $("settings-btn").addEventListener("click", () => $("settings").showModal());
  $("opt-sound").checked = S.sound;
  $("opt-sound").addEventListener("change", (e) => { S.sound = e.target.checked; save(); SND.set(S.sound); });
  SND.set(S.sound);
  $("opt-music").checked = S.music;
  $("opt-music").addEventListener("change", (e) => { S.music = e.target.checked; save(); SND.music.set(S.music); });
  SND.music.set(S.music); SND.music.start();
  document.addEventListener("visibilitychange", () => { if (document.hidden && G && !G.over) setPaused(true); });
  const ro = new ResizeObserver(layout); ro.observe(cv); ro.observe($("stage"));
  window.addEventListener("resize", layout);

  newRun();
  layout();
  if (!S.seenHelp && !Q.has("nohelp")) { S.seenHelp = true; save(); $("help").showModal(); }
  if (ART().ornamentSVG) $("orn").innerHTML = ART().ornamentSVG(34);
  if (ART().opts) ART().opts.cols = C;
  // the art's cached pictures load first (a second at most), so the first frame isn't blank
  Promise.race([ART().ready ? ART().ready() : 1, new Promise((ok) => setTimeout(ok, 1500))]).catch(() => {}).then(() => { layout(); requestAnimationFrame(frame); });

  // test switches (smoke robot, screenshots): ?demo=mid starts a run already under way
  window.__jj = {
    get G() { return G; }, TUNE, solve, route, tick, settle, jointPlan, waitList, emptySlots,
    validRoute, newRun, refill, step(dt) { G.time += dt; settle(); friends(dt); settle(); },
    demoMid() {
      $("help").open && $("help").close();
      newRun(); G.cups = 7; G.grumpy = 1; G.tipN = 9; S.best = Math.max(S.best, 12);
      for (let s = 0; s < NS; s++) arrive(s);
      G.slots[2].pat = G.slots[2].patMax * 0.25; G.slots[2].mood = "worried";
      for (let s = 0; s < NS; s++) if (!G.slots[s]) arrive(s);
      if (G.slots[0]) { solve(0); G.slots[0].stale = true; }   // joined for the picture, but it never pours (pre-joined rule)
      settle(); G.time = 5; updateBar();
      return 1;
    },
  };
  if (Q.get("demo") === "mid") window.__jj.demoMid();
})();
