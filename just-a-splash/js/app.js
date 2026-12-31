/* Just a Splash: the tea shop counter. Picking up jugs and pouring (taps or drags), the pour animation, saving, hints,
 * How to play and the win show (the jug pours the friend's cup, the shop's lights come on one by one, the china on the
 * shelves gives a little hop, a treat arrives on the saucer and the street outside turns to evening). */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";
  const STORE = "just-a-splash-v1";
  const $ = (id) => document.getElementById(id);
  const board = $("board"), wrap = $("board-wrap");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard", master: "Master" };
  const { DRINK, f1 } = ART;
  const Q = new URLSearchParams(location.search);
  const DEMO = Q.get("demo");   // test pages never save
  const FRIENDS = Object.keys(window.SPLASH_FRIENDS || {});
  const NAMES = window.SPLASH_NAMES || {};

  /* ---------- saved data ---------- */
  function loadStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  const store = Object.assign({ diff: "easy", sound: true, games: {}, next: {}, stats: {}, tips: {}, bestTimes: {} }, loadStore());
  function saveStore() { if (DEMO) return; try { localStorage.setItem(STORE, JSON.stringify(store)); } catch (e) { /* full or blocked */ } }
  // a damaged save never stops the game: unknown settings go back to the defaults, broken puzzles are dropped
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v);
    const okPath = (p, path) => Array.isArray(path) && Splash.replay(p, path).ok;
    if (!DIFF_NAME[store.diff]) store.diff = "easy";
    ["games", "next", "stats", "tips", "bestTimes"].forEach((k) => { if (!obj(store[k])) store[k] = {}; });
    store.sound = store.sound !== false;
    for (const k in store.next) if (!DIFF_NAME[k] || !Splash.valid(store.next[k])) delete store.next[k];
    for (const k in store.games) {
      const g = store.games[k], p = g && g.puzzle;
      if (!DIFF_NAME[k] || !obj(g) || !Splash.valid(p)) { delete store.games[k]; continue; }
      if (!okPath(p, g.path)) g.path = [];
      if (g.before && !okPath(p, g.before)) g.before = null;
      g.hints = g.hints | 0;
      g.t = Math.max(0, +g.t || 0);   // the seconds on the clock so far (consistency pass 2026-12-30)
      g.solved = g.solved === true && Splash.replay(p, g.path).won;
    }
    for (const k in store.bestTimes) if (!(store.bestTimes[k] > 0)) delete store.bestTimes[k];
    for (const k in store.stats) { const s = store.stats[k]; if (!obj(s)) { delete store.stats[k]; continue; } s.served = s.served | 0; s.fewest = s.fewest | 0; }
  }

  /* ---------- puzzles (made in a worker, so the page never stalls) ---------- */
  // Workers run on the web and in the iPhone app. If one can't start, throws, fires "error" or never says "ready",
  // the job is done on the page instead (Tide Pools' pattern).
  const WORKER_URL = "js/worker.js?v=2";
  function startWorker(onDead) {
    let w;
    try { w = new Worker(WORKER_URL); } catch (e) { return null; }
    let ready = false, dead = false;
    const die = () => { if (dead) return; dead = true; clearTimeout(t); try { w.terminate(); } catch (e) { /* gone */ } onDead(); };
    const t = setTimeout(() => { if (!ready) die(); }, 10000);
    w.addEventListener("message", (e) => { if (e.data && e.data.ready) { ready = true; clearTimeout(t); } });
    w.addEventListener("error", die);
    return w;
  }
  let reqId = 0;
  const waiting = new Map();
  let worker = DEMO ? null : startWorker(() => { worker = null; const jobs = [...waiting.values()]; waiting.clear(); jobs.forEach((f) => f()); });
  const newSeed = () => (Math.random() * 2 ** 32) >>> 0;
  const make = (diff, seed) => Splash.generate(diff, seed, FRIENDS);
  function makeAsync(diff, seed) {
    return new Promise((resolve) => {
      const local = () => setTimeout(() => { try { resolve(make(diff, seed)); } catch (e) { resolve(null); } }, 0);
      if (!worker) return local();
      const id = ++reqId, w = worker;
      const onMsg = (e) => { if (e.data.id !== id) return; w.removeEventListener("message", onMsg); waiting.delete(id); e.data.p ? resolve(e.data.p) : local(); };
      waiting.set(id, () => { w.removeEventListener("message", onMsg); local(); });
      w.addEventListener("message", onMsg);
      w.postMessage({ id, diff, seed, friends: FRIENDS });
    });
  }
  // the next order for this difficulty is made ahead and kept in the save, so New order is instant
  function makeAhead() {
    const d = store.diff;
    if (DEMO || store.next[d]) return;
    makeAsync(d, newSeed()).then((p) => { if (!store.next[d] && Splash.valid(p)) { store.next[d] = p; saveStore(); } }).catch(() => {});
  }

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, path, before, hints, solved }
  let L = null, G = [], sel = null, show = null, anim = null;
  const P = () => game.puzzle;
  const amounts = () => Splash.replay(P(), game.path).a;
  function persist() { if (game) { if (!game.solved && clock.running) game.t = clock.sec; store.games[game.key] = game; saveStore(); } }
  function freshGame(p) { return { key: p.diff, puzzle: p, path: [], before: null, hints: 0, solved: false, t: 0 }; }
  // the house clock (house-clock.js): TIME and this difficulty's BEST; it pauses by itself while the tab is hidden or
  // a pop-up is open, and the seconds are kept with the order (bests in store.bestTimes["<diff>"])
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (game && !game.solved) { game.t = sec; if (sec % 5 === 0) persist(); } } });
  let making = 0, busy = false;
  function newGame() {
    const d = store.diff, mine = ++making;
    stopShow(); Sfx.stopWin(); clock.reset(0);
    const p = store.next[d]; delete store.next[d];
    if (p && Splash.valid(p)) { startGame(freshGame(p)); return; }
    tip("A friend is on the way to the counter...");
    busy = true; syncButtons();
    makeAsync(d, newSeed()).then((q) => { if (mine !== making) return; busy = false; startGame(freshGame(Splash.valid(q) ? q : make(d, newSeed()))); });
  }
  function startGame(g) {
    game = g; sel = null; busy = false; endAnim();
    stopShow(); Sfx.stopWin();
    $("win-modal").hidden = true;
    buildBoard();
    clock.best = store.bestTimes[game.key] || null;
    if (game.solved) clock.reset(game.t || 0); else clock.start(game.t || 0);
    if (game.solved) finishedLook();
    else if (!game.path.length) {
      const p = P(), full = p.start.findIndex((x) => x > 0);
      const who = p.friends.map((id) => NAMES[id] || "A friend"), D = DRINK[p.drink];
      const order = p.orders.length === 2 ? `${who[0]} would like ${cups(p.orders[0])} of ${D.name}, and ${who[1]} ${cups(p.orders[1])}.` : `${who[0]} would like ${cups(p.orders[0])} of ${D.name}.`;
      if (full >= 0) tip(`${order} A fresh pot is already brewed: the ${nameOf(full)} starts full.`, 6000);
      else if (!store.tips.pick) tip(`${order} Tap a jug to pick it up.`, 0);
      else tip(order, 4000);
    } else tip("");
    updateStatus();
    persist();
    makeAhead();
  }
  function openCurrent() {
    syncPickers();
    const saved = store.games[store.diff];
    if (saved && saved.puzzle) startGame(saved); else newGame();
  }
  const nameOf = (i) => `${P().caps[i]}-cup ${P().kinds[i]}`;
  const cups = (n) => `${n} ${n === 1 ? "cup" : "cups"}`;

  /* ---------- drawing the counter ---------- */
  const el = (tag, attrs, parent) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  let layers = {}, idN = 0, wallH = 0;
  const fresh = (svg) => { const tag = "_s" + (++idN); return svg.replace(/(\bid="|url\(#|href="#)([\w-]+)/g, (m, a, b) => a + b + tag); };
  function friendSvg(id, x, y, s) {
    const raw = liveArt[id] || (window.SPLASH_FRIENDS || {})[id];
    if (!raw) return "";
    return fresh(raw).replace(/<svg\b([^>]*?)\sviewBox="([^"]*)"/, (m, a, vb) => `<svg${a.replace(/\s(width|height|x|y)="[^"]*"/g, "")} x="${f1(x)}" y="${f1(y)}" width="${f1(240 * s)}" height="${f1(290 * s)}" viewBox="${vb}" overflow="visible"`);
  }
  // the friends at the counter, at their places
  function drawFriends() {
    if (!layers.friends || !game) return;
    const p = P(), s = p.orders.length === 2 ? 0.84 : 1;
    layers.friends.innerHTML = p.friends.map((id, k) => `<g class="friend" data-k="${k}"><g class="friend-in">${friendSvg(id, L.friends[k] - 120 * s, L.C + 8 - 240 * s, s)}</g></g>`).join("");
  }
  // The visiting friends wear the outfits the player picked in the Dress-Up Closet (house rule, Jaime 2026-12-29), as in
  // Beetle Match and Snug Lunch: the closet's visit.js draws them live; the baked usual looks (friends.js) stand in
  // until it has loaded, or if it can't. What a paw holds comes from the player's own closet choice only.
  const liveArt = {};
  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  function savedHand(k) { try { const w = JSON.parse(localStorage.getItem("cozy.wardrobe") || "null"); return !!(isObj(w) && isObj(w[k]) && w[k].hand && w[k].hand !== "none"); } catch (e) { return false; } }
  // the closet always reads the saved outfit, so draw once with nothing held, then put the save back as it was
  function drawWith(V, k, patch) {
    let raw = null; try { raw = localStorage.getItem("cozy.wardrobe"); let w = null; try { w = JSON.parse(raw); } catch (e) { w = null; }
      if (!isObj(w)) w = { v: 2 };
      w[k] = Object.assign({}, isObj(w[k]) ? w[k] : {}, patch); localStorage.setItem("cozy.wardrobe", JSON.stringify(w)); return V.drawFriend(k);
    } catch (e) { return null; } finally { try { if (raw !== null) localStorage.setItem("cozy.wardrobe", raw); else localStorage.removeItem("cozy.wardrobe"); } catch (e) { /* private mode */ } }
  }
  (function closet() {
    const s = document.createElement("script"); s.async = true; s.src = "../dress-up/js/visit.js";
    s.onload = () => {
      const V = window.COZY_VISIT; if (!V || !V.ready) return;
      V.ready.then(() => {
        let n = 0;
        for (const id of FRIENDS) {
          const svg = savedHand(id) ? V.drawFriend(id) : (drawWith(V, id, { hand: "none" }) || V.drawFriend(id));
          if (typeof svg === "string" && /^<svg\b/.test(svg.trim())) { liveArt[id] = svg; n++; }
        }
        if (n) drawFriends();
      }).catch(() => {});
    };
    document.head.appendChild(s);
  })();
  // how tall the shop wall is: as tall as the screen allows (more window and shelves on tall phones), within limits
  function pickWall() {
    const r = wrap.getBoundingClientRect(), w = Math.max(200, r.width || 360);
    const side = sideways();
    const top = boardTop();
    const below = side ? 0 : [".hint-slot", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const h = e ? e.getBoundingClientRect().height : 0; return n + (h > 0 ? h + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const h = Math.max(240, innerHeight - (side ? Math.max(8, top) : top) - below - pad - 6);
    const H = (628 / Math.max(160, Math.min(w, 600))) * h - 28;
    return Math.round(Math.max(300, Math.min(side ? 380 : 560, H - ART.depthFor(maxT()))) / 10) * 10;
  }
  // where the shop can start: just under the controls above it (the board itself is centred with auto margins, so its
  // own top moves with its height)
  function boardTop() {
    const prev = wrap.previousElementSibling;
    return (prev && !sideways() ? prev.getBoundingClientRect().bottom + 10 : wrap.getBoundingClientRect().top) + scrollY;
  }
  const maxT = () => Math.max(...P().caps.map((c, i) => ART.jug(P().kinds[i], c).T));
  const sideways = () => matchMedia("(orientation: landscape) and (max-height: 520px), (min-width: 1000px) and (min-aspect-ratio: 5/4)").matches;
  function buildBoard() {
    const p = P(), two = p.orders.length === 2;
    wallH = pickWall();
    L = ART.layout(p.caps.length, two, wallH, maxT());
    board.setAttribute("viewBox", `-14 -14 ${L.W + 28} ${L.H + 28}`);
    board.innerHTML = "";
    layers = {};
    ["frame", "scene", "friends", "bubbles", "counter", "urn", "sink", "cups", "treats", "tags", "marks", "jugs", "pour", "fx", "top"].forEach((k) => { layers[k] = el("g", { class: k }, board); });
    layers.frame.innerHTML = `<defs><clipPath id="shop-clip"><rect x="0" y="0" width="${L.W}" height="${L.H}" rx="18"/></clipPath></defs>` +
      `<rect x="-10" y="-10" width="${L.W + 20}" height="${L.H + 20}" rx="26" fill="${ART.frame}" stroke="${ART.O}" stroke-width="5"/>`;
    ["scene", "friends", "bubbles", "counter", "urn", "sink", "cups", "treats"].forEach((k) => layers[k].setAttribute("clip-path", "url(#shop-clip)"));
    layers.scene.innerHTML = ART.scene(L);
    // the friends behind the counter, and their orders
    drawFriends();
    layers.bubbles.innerHTML = p.orders.map((n, k) => {
      const x = L.friends[k], y = two ? L.C - 232 : L.C - 250;
      return `<g class="order" data-k="${k}">${ART.bubble(x, y, n, p.drink, two, x + (two ? (k ? -18 : 18) : -30))}</g>`;
    }).join("");
    layers.counter.innerHTML = ART.counter(L);
    layers.urn.innerHTML = ART.urn(L, p.drink, false) + (DRINK[p.drink].hot ? `<g class="urn-steam">${ART.steam(L.urn[0], L.urn[1] - 150, 0.8)}</g>` : "");
    layers.sink.innerHTML = ART.sink(L);
    layers.cups.innerHTML = L.cups.map(([x, y], k) => `<g class="cup" data-k="${k}">${ART.cup(x, y, p.drink, 0, two)}</g>`).join("");
    layers.treats.innerHTML = "";
    // the jugs
    G = p.caps.map((c, i) => {
      const g = ART.jug(p.kinds[i], c);
      const node = el("g", { class: "jug", "data-i": i }, layers.jugs);
      const cid = "cav" + (++idN);
      node.innerHTML = `<defs><clipPath id="${cid}"><path class="cavp" d="${g.cav}"/></clipPath></defs>` +
        `<g class="tilt">${g.back}</g><g clip-path="url(#${cid})"><rect class="liq" x="-260" width="520" y="0" height="0" fill="${DRINK[p.drink].c}"/><rect class="liq-top" x="-260" width="520" y="0" height="0" fill="${DRINK[p.drink].top}"/><g class="fizz"></g></g>` +
        `<g class="tilt">${g.front}</g>`;
      return { g, node, cav: node.querySelector(".cavp"), tilts: node.querySelectorAll(".tilt"), liq: node.querySelector(".liq"), top: node.querySelector(".liq-top"), fizz: node.querySelector(".fizz"),
        x: L.slots[i], y: L.base, a: 0, f: 0, fizzAt: -1 };
    });
    // the tags under the jugs: how much is in each, of how much it holds
    layers.tags.innerHTML = p.caps.map((c, i) => `<g class="tag" data-i="${i}"><rect x="${L.slots[i] - 50}" y="${L.tagY}" width="100" height="42" rx="21" fill="${ART.CREAM}" stroke="${ART.O}" stroke-width="4"/>` +
      `<text x="${L.slots[i]}" y="${L.tagY + 31}" text-anchor="middle" font-family="Fredoka, sans-serif" fill="#4a2f1c"><tspan class="tag-n" font-weight="700" font-size="30">0</tspan><tspan font-weight="500" font-size="22" fill="#7a5a44">/${c}</tspan></text></g>`).join("");
    restAll();
    fitBoard();
  }
  // where a jug stands when it isn't pouring (a picked-up jug is lifted a little)
  const homeOf = (i) => [L.slots[i], L.base - (sel && sel.t === "jug" && sel.i === i ? 18 : 0)];
  function restAll() {
    const a = amounts();
    G.forEach((J, i) => { J.a = a[i]; const [x, y] = homeOf(i); place(i, x, y, 0, a[i] / P().caps[i]); });
    syncTags(a);
    drawMarks();
  }
  // put jug i at (x, y), tipped by deg about its lip, holding fraction f of its size
  function place(i, x, y, deg, f) {
    const J = G[i], g = J.g;
    J.x = x; J.y = y; J.f = f;
    J.node.setAttribute("transform", `translate(${f1(x)} ${f1(y)})`);
    const rot = deg ? `rotate(${f1(deg)} ${g.lip[0]} ${g.lip[1]})` : "";
    J.tilts.forEach((t) => rot ? t.setAttribute("transform", rot) : t.removeAttribute("transform"));
    rot ? J.cav.setAttribute("transform", rot) : J.cav.removeAttribute("transform");
    const sy = surfaceY(g, deg, f);
    if (f <= 0.001) { J.liq.setAttribute("height", 0); J.top.setAttribute("height", 0); J.fizz.innerHTML = ""; J.fizzAt = -1; return; }
    J.liq.setAttribute("y", f1(sy)); J.liq.setAttribute("height", 520);
    J.top.setAttribute("y", f1(sy)); J.top.setAttribute("height", 7);
    // lemonade fizz: a few bubbles below the surface (redrawn only when the level settles)
    if (DRINK[P().drink].fizz && !deg && J.fizzAt !== Math.round(sy)) {
      J.fizzAt = Math.round(sy);
      const r = ART.rngOf(i * 31 + 7), n = Math.round((g.yb - sy) / 18);
      let s = "";
      for (let k = 0; k < n; k++) { const yy = sy + 14 + r() * Math.max(1, g.yb - sy - 20), xx = (r() - 0.5) * g.w * 1.1; s += `<circle cx="${f1(xx)}" cy="${f1(yy)}" r="${f1(2.5 + r() * 2.5)}" fill="#fbeaa2"/>`; }
      J.fizz.innerHTML = s;
    } else if (deg) J.fizz.innerHTML = "", J.fizzAt = -1;
  }
  // the drink's surface (always level), in the jug's own frame: the level on its centre line, turned about the lip
  function surfaceY(g, deg, f) {
    const y = g.yb + (g.yt - g.yb) * f;
    if (!deg) return y;
    const t = (deg * Math.PI) / 180, [lx, ly] = g.lip, dx = -lx, dy = y - ly;
    return ly + dx * Math.sin(t) + dy * Math.cos(t);
  }
  // the lip's place on the board when jug i stands at (x, y)
  const lipAt = (i, x, y) => [x + G[i].g.lip[0], y + G[i].g.lip[1]];
  function syncTags(a) {
    layers.tags.querySelectorAll(".tag").forEach((t, i) => {
      t.querySelector(".tag-n").textContent = a[i];
      t.classList.toggle("on", !!(sel && sel.t === "jug" && sel.i === i));
      t.classList.toggle("good", !!(game && P().orders.includes(a[i])));
    });
    // an order bubble goes the same mint as the tag of a jug holding its amount (on Master: which jug is whose)
    if (game) layers.bubbles.querySelectorAll(".order").forEach((o) => o.classList.toggle("held", a.includes(P().orders[+o.dataset.k])));
  }
  // the gold ring on the picked-up jug (or the tap), and the soft glow on the places it can go
  function drawMarks(extra) {
    const g = layers.marks; g.innerHTML = "";
    $("board").classList.toggle("holding", !!sel);
    if (!game || game.solved || show) return;
    let s = "";
    const ring = (x, y, w, h, cls) => markRect(x, y, w, h, cls, "#fff4d6");
    if (sel && sel.t === "tap") s += ring(L.urn[0] + 20, L.urn[1] - 60, 190, 190, "ring");
    if (sel && sel.t === "jug") { s += ring(L.urn[0] + 20, L.urn[1] - 60, 190, 190, "ring soft"); s += ring(L.sink[0], L.sink[1] + 2, 150, 70, "ring soft"); }
    if (extra) s += extra;
    g.innerHTML = s;
  }

  /* ---------- the pour animation ---------- */
  // one at a time; a new tap or a drag finishes the one playing at once
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  function endAnim() { if (anim) { const a = anim; anim = null; cancelAnimationFrame(a.raf); a.done(); } }
  function play(parts, done) {
    // parts: [{ dur, step(t) }] in a row; done() when the last ends
    endAnim();
    if (reduceMotion()) { parts.forEach((p) => p.step(1)); done(); return; }
    const total = parts.reduce((n, p) => n + p.dur, 0), t0 = performance.now();
    const a = { done: () => { parts.forEach((p) => p.step(1)); layers.pour.innerHTML = ""; done(); }, raf: 0 };
    const frame = (now) => {
      if (anim !== a) return;
      let t = (now - t0) / 1000;
      if (t >= total) { anim = null; a.done(); return; }
      for (const p of parts) { if (t <= p.dur) { p.step(Math.max(0, t / p.dur)); break; } p.step(1); t -= p.dur; }
      a.raf = requestAnimationFrame(frame);
    };
    anim = a; a.raf = requestAnimationFrame(frame);
  }
  // move one jug somewhere and back, pouring in the middle
  function moveAnim(i, from, to, deg, pourDur, onPour, sound) {
    const J = G[i], f0 = J.f;
    layers.jugs.appendChild(J.node);   // the moving jug goes in front
    const travel = (a, b, d0, d1) => (t) => { const e = ease(t); place(i, lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(d0, d1, Math.max(0, (e - 0.35) / 0.65)), J.f); };
    let started = false;
    return [
      { dur: 0.32, step: travel(from, to, 0, deg) },
      { dur: pourDur, step: (t) => { if (!started) { started = true; if (sound) sound(); } onPour(t); } },
      { dur: 0.3, step: (t) => { const back = homeOf(i), e = ease(t); place(i, lerp(to[0], back[0], e), lerp(to[1], back[1], e), lerp(deg, 0, Math.min(1, e * 1.6)), J.f); } },
    ];
    // (f0 is kept by J.f; onPour changes it)
  }
  function showStream(x1, y1, x2, y2) { layers.pour.innerHTML = ART.stream(x1, y1, x2, y2, P().drink); }
  function animateMove(mv, a, b, after) {
    const p = P(), k = mv[0], i = +mv[1], j = +mv[2];
    const fa = (n) => n / p.caps[n === undefined ? 0 : 0];
    const home = homeOf(i), from = [G[i].x, G[i].y];
    const cap = (q) => p.caps[q];
    const amount = Math.abs(b[i] - a[i]);
    const pd = Math.min(0.85, 0.3 + amount * 0.05);
    let parts;
    if (k === "f") {
      // to the urn's spout; the tap turns and the drink runs in
      const g = G[i].g, to = [L.spout[0], L.spout[1] + 26 + g.T];
      const tapH = layers.urn.querySelector(".tap-handle");
      parts = moveAnim(i, from, to, 0, pd, (t) => {
        const f = lerp(a[i], b[i], t) / cap(i);
        place(i, to[0], to[1], 0, f);
        if (t < 1) { showStream(L.spout[0], L.spout[1], L.spout[0], to[1] + surfaceY(g, 0, f)); tapH.setAttribute("transform", `rotate(40 ${L.spout[0] - 14} ${L.urn[1] - 66})`); }
        else { layers.pour.innerHTML = ""; tapH.removeAttribute("transform"); }
        tagCount(i, lerp(a[i], b[i], t));
      }, () => Sfx.fill(amount));
    } else if (k === "t") {
      // over the sink and tipped right out
      const g = G[i].g, deg = 104, lip = [L.basin[0] - 6, L.basin[1] - 60];
      const to = [lip[0] - g.lip[0], lip[1] - g.lip[1]];
      parts = moveAnim(i, from, to, deg, Math.min(0.7, pd), (t) => {
        place(i, to[0], to[1], deg, lerp(a[i], 0, t) / cap(i));
        if (t < 1) { showStream(lip[0], lip[1], lip[0], L.basin[1] + 4); layers.pour.innerHTML += t > 0.2 ? ART.splash(lip[0], L.basin[1] + 2, p.drink) : ""; } else layers.pour.innerHTML = "";
        tagCount(i, lerp(a[i], 0, t));
      }, () => Sfx.tip(amount));
    } else {
      // over the other jug, tipped until it's full or this one's empty
      const g = G[i].g, gj = G[j].g, deg = 62;
      const lip = [L.slots[j] - 6, L.base - gj.T - 30];
      const to = [lip[0] - Math.cos(0) * g.lip[0], lip[1] - g.lip[1]];
      const lidJ = G[j].node.querySelector(".lid");
      parts = moveAnim(i, from, to, deg, pd, (t) => {
        const ai = lerp(a[i], b[i], t), aj = lerp(a[j], b[j], t);
        place(i, to[0], to[1], deg, ai / cap(i));
        place(j, G[j].x, G[j].y, 0, aj / cap(j));
        if (t < 1) showStream(lip[0], lip[1], lip[0], L.base + surfaceY(gj, 0, aj / cap(j))); else layers.pour.innerHTML = "";
        tagCount(i, ai); tagCount(j, aj);
        if (lidJ) lidJ.setAttribute("transform", t < 1 ? "translate(0 -16)" : "");
      }, () => Sfx.pour(amount));
    }
    play(parts, after);
  }
  function tagCount(i, v) { const t = layers.tags.querySelectorAll(".tag-n")[i]; if (t) t.textContent = Math.round(v); }

  /* ---------- playing ---------- */
  const canPlay = () => game && !game.solved && !show && !busy;
  function act(mv) {
    if (!canPlay()) return false;
    endAnim();
    const p = P(), a = amounts(), b = Splash.apply(p.caps, a, mv);
    if (!b) { explain(mv, a); return false; }
    game.path.push(mv); game.before = null;
    store.played = true;
    sel = null; tip("");
    persist();
    updateStatus();
    const won = Splash.served(p.orders, b);
    if (won) { record(); syncButtons(); }
    animateMove(mv, a, b, () => { restAll(); if (won) setTimeout(win, reduceMotion() ? 80 : 160); else afterMove(b); });
    return true;
  }
  function afterMove(b) {
    const p = P();
    if (!store.tips.poured) { store.tips.poured = true; saveStore(); tip(`A pour stops when the other jug is full or this one is empty. Make exactly ${cups(p.orders[0])}${p.orders.length > 1 ? ` and ${cups(p.orders[1])}` : ""}.`, 6000); return; }
    if (p.orders.length === 2) {
      const have = p.orders.filter((o) => b.includes(o));
      if (have.length === 1) tip(`${cups(have[0])} ready. Keep it there and make ${cups(p.orders.find((o) => o !== have[0]))} in another jug.`, 4500);
    }
  }
  function explain(mv, a) {
    const p = P(), k = mv[0], i = +mv[1], j = +mv[2];
    Sfx.bonk();
    if (k === "f") tip(`The ${nameOf(i)} is already full to the brim.`, 3000);
    else if (k === "t") tip(`The ${nameOf(i)} is already empty.`, 3000);
    else if (!a[i]) tip(`The ${nameOf(i)} is empty. Fill it at the tap first.`, 3200);
    else if (a[j] >= p.caps[j]) tip(`The ${nameOf(j)} is already full.`, 3000);
    wobble(k === "p" && a[i] ? j : i);
  }
  function wobble(i) { const t = G[i] && G[i].tilts[1]; if (!t) return; const n = G[i].node; n.classList.remove("wobble"); void n.getBoundingClientRect(); n.classList.add("wobble"); }
  function pick(next) {
    sel = next;
    restAll();
    if (next) {
      Sfx.pick();
      if (next.t === "jug" && (store.tips.picks | 0) < 2) { store.tips.pick = true; store.tips.picks = (store.tips.picks | 0) + 1; saveStore(); tip("Now tap where it goes: another jug to pour into, the tap to fill it, or the sink to tip it out.", 0); }
      else if (next.t === "tap") tip("Now tap a jug to fill it from the tap.", 3000);
    } else { Sfx.set(); tip(""); }
  }
  function tapThing(t) {
    if (!canPlay()) return;
    if (anim) endAnim();
    if (t.t === "jug") {
      if (!sel) return pick(t);
      if (sel.t === "jug" && sel.i === t.i) return pick(null);
      if (sel.t === "jug") return act("p" + sel.i + t.i);
      if (sel.t === "tap") return act("f" + t.i);
    }
    if (t.t === "tap") {
      if (sel && sel.t === "jug") return act("f" + sel.i);
      if (sel && sel.t === "tap") return pick(null);
      return pick(t);
    }
    if (t.t === "sink") {
      if (sel && sel.t === "jug") return act("t" + sel.i);
      Sfx.bonk();
      tip("Pick up a jug first, then tap the sink to tip it out.", 3000);
      if (sel) pick(null);
      return;
    }
    if (sel) pick(null);
  }
  function undo() {
    if (!game || game.solved || show) return;
    endAnim();
    if (game.path.length) game.path.pop();
    else if (game.before) { game.path = game.before; game.before = null; tip("Back where you were before the restart.", 2500); }
    else return;
    sel = null;
    Sfx.undo();
    restAll(); updateStatus(); persist();
  }
  function restart() {
    if (!canPlay() || !game.path.length) return;
    endAnim();
    game.before = game.path; game.path = []; sel = null;
    Sfx.undo();
    restAll(); updateStatus(); persist();
    tip("All the jugs are back as they started. (Undo brings your pours back.)", 3200);
  }

  /* ---------- input: taps and drags ---------- */
  function svgPt(ev) {
    const m = board.getScreenCTM(); if (!m) return null;
    return new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
  }
  function thingAt(pt, skip) {
    if (!pt || !L) return null;
    const p = P();
    for (let i = 0; i < G.length; i++) {
      if (i === skip) continue;
      const w = Math.max(56, Math.min(G[i].g.hw + 6, (p.caps.length === 4 ? 73 : 95)));
      if (Math.abs(pt.x - L.slots[i]) <= w && pt.y >= L.base - G[i].g.T - 40 && pt.y <= L.tagY + 60) return { t: "jug", i };
    }
    if (pt.x >= -10 && pt.x <= 200 && pt.y >= L.C - 160 && pt.y <= L.C + 70) return { t: "tap" };
    if (pt.x >= 440 && pt.x <= 610 && pt.y >= L.C - 40 && pt.y <= L.C + 90) return { t: "sink" };
    return { t: "none" };
  }
  let press = null;
  const hold = window.HOUSE_KIT && HOUSE_KIT.hold ? HOUSE_KIT.hold({ end: (cancelled) => endDrag(cancelled ? null : undefined) }) : null;
  wrap.addEventListener("pointerdown", (ev) => {
    if (ev.button > 0 || !canPlay()) return;
    if (hold && !hold.start(ev)) return;
    ev.preventDefault();
    if (anim) endAnim();
    const pt = svgPt(ev), t = thingAt(pt);
    press = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, pt, t, drag: false };
  });
  document.addEventListener("pointermove", (ev) => {
    if (!press || ev.pointerId !== press.id) return;
    const d = Math.hypot(ev.clientX - press.x, ev.clientY - press.y);
    if (!press.drag && d > 12 && press.t && (press.t.t === "jug" || press.t.t === "tap")) {
      press.drag = true;
      if (press.t.t === "jug") { sel = { t: "jug", i: press.t.i }; restAll(); layers.jugs.appendChild(G[press.t.i].node); Sfx.pick(); }
      else { sel = { t: "tap" }; drawMarks(); }
    }
    if (!press.drag) return;
    const pt = svgPt(ev);
    if (press.t.t === "jug") { const i = press.t.i, [hx, hy] = homeOf(i); place(i, hx + pt.x - press.pt.x, hy + pt.y - press.pt.y, 0, G[i].f); }
    const over = thingAt(pt, press.t.t === "jug" ? press.t.i : -1);
    press.over = over;
    hover(over);
  });
  // a flat mark: the house brown edge under a dashed gold (or cream) line
  function markRect(x, y, w, h, cls, c = "#ffd45e") {
    const at = `x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(Math.min(w, h) / 2)}" fill="none"`;
    return `<g class="${cls}"><rect ${at} stroke="${ART.O}" stroke-width="10"/><rect class="dash" ${at} stroke="${c}" stroke-width="5" stroke-dasharray="12 8" stroke-linecap="round"/></g>`;
  }
  function hover(over) {
    let s = "";
    if (over && over.t === "jug") { const i = over.i; s = markRect(L.slots[i], L.tagY + 21, 112, 54, "ring"); }
    else if (over && over.t === "tap" && press && press.t.t === "jug") s = markRect(L.spout[0], L.spout[1], 60, 60, "ring");
    else if (over && over.t === "sink") s = markRect(L.sink[0], L.sink[1] + 2, 152, 72, "ring");
    drawMarks(s);
  }
  function endDrag(ev) {
    const pr = press; press = null;
    if (!pr) return;
    if (!pr.drag) { if (ev !== null && ev) tapThing(pr.t || { t: "none" }); return; }
    const over = ev ? thingAt(svgPt(ev), pr.t.t === "jug" ? pr.t.i : -1) : null;
    if (pr.t.t === "jug") {
      const i = pr.t.i;
      let done = false;
      if (over && over.t === "jug") done = act("p" + i + over.i);
      else if (over && over.t === "tap") done = act("f" + i);
      else if (over && over.t === "sink") done = act("t" + i);
      if (!done) { sel = null; restAll(); if (over && over.t !== "none") { /* explained */ } else Sfx.set(); }
    } else if (pr.t.t === "tap") {
      if (over && over.t === "jug") act("f" + over.i); else { sel = null; drawMarks(); }
    }
  }
  document.addEventListener("pointerup", (ev) => {
    if (!press || ev.pointerId !== press.id) return;
    if (hold) hold.clear();
    endDrag(ev);
  });
  document.addEventListener("pointercancel", () => { if (hold) hold.cancel(); else if (press) endDrag(null); });

  /* ---------- hints ---------- */
  function hint() {
    if (!canPlay()) return;
    endAnim();
    const p = P(), a = amounts(), sol = Splash.solve(p, a);
    if (!sol || !sol.length) return;
    game.hints++;
    const mv = sol[0], k = mv[0], i = +mv[1], j = +mv[2];
    sel = null; restAll();
    let ring = "";
    const gold = (x, y, w, h) => markRect(x, y, w, h, "hint-ring");
    const jugRing = (q) => gold(L.slots[q], L.tagY + 21, 116, 58);
    let say;
    if (k === "f") { ring = jugRing(i) + gold(L.spout[0] - 40, L.urn[1] - 60, 200, 200); say = `fill the ${nameOf(i)} at the tap`; }
    else if (k === "t") { ring = jugRing(i) + gold(L.sink[0], L.sink[1] + 2, 156, 76); say = `tip the ${nameOf(i)} out into the sink`; }
    else { ring = jugRing(i) + jugRing(j); say = `pour the ${nameOf(i)} into the ${nameOf(j)}`; }
    // pick up the jug for them, so one more tap does it (a fill from the tap starts with the jug picked up too)
    sel = { t: "jug", i }; restAll();
    drawMarks(ring);
    Sfx.hint();
    tip(`Hint: ${say}. ${sol.length === 1 ? "That serves it!" : `${sol.length} pours to go.`}`, 6000);
    updateStatus(); persist();
  }

  /* ---------- status ---------- */
  function updateStatus() {
    const p = P();
    // the order itself is on each friend's speech bubble, so the strip keeps to the pours (room for the clock)
    HOUSE_STATUS.chip($("order-read"), [["Pours", game.path.length], ["Fewest", p.par]]);
    $("order-read").setAttribute("aria-label", `The order: ${p.orders.map(cups).join(" and ")} of ${DRINK[p.drink].name}. Pours ${game.path.length}, fewest ${p.par}`);
    syncButtons();
  }
  function syncButtons() {
    const g = game, off = !g || g.solved || !!show || busy;
    $("undo-btn").disabled = off || !(g.path.length || g.before);
    $("restart-btn").disabled = off || !g.path.length;
    $("hint-btn").disabled = off;
  }
  let tipTimer = 0;
  function tip(text, ms = 0, bad = false) {
    const t = $("hint-toast");
    clearTimeout(tipTimer);
    if (!text) { t.hidden = true; return; }
    t.textContent = text; t.hidden = false;
    t.classList.toggle("bad", !!bad);
    t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
    if (ms) tipTimer = setTimeout(() => { t.hidden = true; }, ms);
  }
  // fit the shop so the header, tip line and buttons all stay in view
  function fitBoard() {
    if (!L) return;
    const side = sideways(), top = boardTop();
    const below = side ? 0 : [".hint-slot", ".tools"].reduce((n, s) => { const e = document.querySelector(s); const r = e ? e.getBoundingClientRect().height : 0; return n + (r > 0 ? r + 8 : 0); }, 0);
    const pad = parseFloat(getComputedStyle($("app")).paddingBottom) || 12;
    const aspect = (L.W + 28) / (L.H + 28);
    const h = Math.max(200, innerHeight - (side ? Math.max(8, top) : top) - below - pad - 6);
    wrap.style.setProperty("--fit-w", Math.floor(h * aspect) + "px");
  }
  let rsT = 0;
  addEventListener("resize", () => {
    fitBoard(); drawWall();
    clearTimeout(rsT);
    rsT = setTimeout(() => { if (game && !show && !anim && Math.abs(pickWall() - wallH) >= 20) { buildBoard(); if (game.solved) finishedLook(); } fitBoard(); }, 200);
  });

  /* ---------- the win show ---------- */
  // The jug (or jugs) holding the order pours into the friend's cup, the cup steams or sparkles and the friend gives a
  // happy little hop. The string of lights over the window comes on, bulb by bulb, the china on the shelves hops in a
  // wave, a treat arrives on the saucer, and the street outside turns to evening. 1.2 s grace, then a tap skips it.
  let pending = null, cardAt = 0;
  const TREATS = [["cupcake", 0], ["cookie", 0], ["cake-slice", 0], ["cupcake", 1], ["cookie", 1], ["strawberry", 0]];
  const treatOf = () => TREATS[(P().seed >>> 3) % TREATS.length];
  function record() {
    const p = P(), n = game.path.length;
    game.solved = true;
    const s = store.stats[p.diff] || (store.stats[p.diff] = { served: 0, fewest: 0 });
    s.served++; if (n <= p.par) s.fewest++;
    game.t = clock.stop();
    const prevBest = store.bestTimes[game.key] || null;   // this difficulty's best before this win (the card's line)
    if (game.t > 0 && !(store.bestTimes[game.key] <= game.t)) store.bestTimes[game.key] = game.t;
    clock.best = store.bestTimes[game.key] || null;
    persist();
    pending = { n, winT: game.t, prevBest };
  }
  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    if (show.raf) cancelAnimationFrame(show.raf);
    document.removeEventListener("pointerdown", show.skip, true);
    document.removeEventListener("keydown", show.skip, true);
    if (show.chip) show.chip.remove();
    show = null;
  }
  function swallowNextClick() {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("click", eat, true); };
    document.addEventListener("click", eat, true);
    setTimeout(() => document.removeEventListener("click", eat, true), 600);
  }
  function lightsOn(k) {
    const cols = ["#ffd45e", "#f7a9b8", "#9fdccd", "#f6b47e", "#c9b8f0"];
    layers.scene.querySelectorAll(".bulb").forEach((b, q) => { if (k == null || q <= k) b.querySelector(".glass").setAttribute("fill", cols[q % cols.length]); });
  }
  function cupsFull() {
    const p = P();
    layers.cups.innerHTML = L.cups.map(([x, y], k) => `<g class="cup" data-k="${k}">${ART.cup(x, y, p.drink, 1, p.orders.length === 2)}${DRINK[p.drink].hot ? `<g class="cup-steam">${ART.steam(x, y - 58, 0.7)}</g>` : ""}</g>`).join("");
  }
  function treatsHTML(cls) {
    const [name, v] = treatOf(), PR = window.HOUSE_PROPS;
    if (!PR) return "";
    return L.cups.map(([x, y]) => `<g transform="translate(${x + 54} ${y + 6})"><g class="${cls || ""}">${PR.svg(name, { x: 0, y: 0, size: 54, variant: v })}</g></g>`).join("");
  }
  // the jugs that served the order have been poured out into the cups
  function servedLook() {
    restAll();
    Splash.servers(P().orders, amounts()).forEach((i) => { place(i, ...homeOf(i), 0, 0); tagCount(i, 0); });
    layers.tags.querySelectorAll(".tag").forEach((t) => t.classList.remove("good"));
  }
  function finishedLook() {
    stopShow();
    servedLook();
    layers.marks.innerHTML = ""; layers.fx.innerHTML = ""; layers.top.innerHTML = ""; layers.pour.innerHTML = "";
    cupsFull();
    layers.treats.innerHTML = treatsHTML("");
    lightsOn();
    const eve = layers.scene.querySelector(".window-eve"); if (eve) eve.setAttribute("opacity", "1");
    updateStatus();
  }
  function win() {
    if (!game || !pending) return;
    const { n, winT, prevBest } = pending; pending = null;
    stopShow(); Sfx.stopWin(); tip("");
    fillWinCard(n, winT, prevBest);
    const toCard = () => { stopShow(); if (game && game.solved) { finishedLook(); showWinCard(); Sfx.chime(); Sfx.buzz("success"); } };
    if (reduceMotion()) { finishedLook(); setTimeout(toCard, 900); return; }

    const p = P(), a = amounts(), who = Splash.servers(p.orders, a);
    const plan = { glow: 0, pour: 0.6, hop: 2.3, lights: 2.9, china: 4.4, eve: 5.0, treat: 5.6, end: 8.0 };
    Sfx.win(plan);
    const timers = [], at = (s, fn) => timers.push(setTimeout(fn, s * 1000));
    layers.marks.innerHTML = "";
    // 1. the serving jugs sparkle where they stand
    const fx = el("g", {}, layers.fx);
    fx.innerHTML = who.map((i) => [[-50, -40, 11], [50, -70, 9], [0, -110, 10]].map(([dx, dy, r], q) => `<g transform="translate(${L.slots[i] + dx} ${L.base - G[i].g.T * 0.5 + dy})"><g class="tw" style="animation-delay:${(q * 0.1).toFixed(2)}s">${ART.sparkle(0, 0, r)}</g></g>`).join("")).join("");
    // 2. each pours into its friend's cup (at the same time, so every win is the same length)
    at(plan.pour, () => {
      const parts = [], t0 = performance.now();
      const jobs = who.map((i, k) => {
        const g = G[i].g, [cx, cy] = L.cups[k], lip = [cx - 8, cy - 98], to = [lip[0] - g.lip[0], lip[1] - g.lip[1]], from = [G[i].x, G[i].y];
        layers.jugs.appendChild(G[i].node);
        return { i, k, g, cx, cy, lip, to, from, a0: a[i] };
      });
      const cupEls = () => layers.cups.querySelectorAll(".cup-drink");
      const frame = (now) => {
        if (!show) return;
        const t = (now - t0) / 1000;
        let pour = "";
        jobs.forEach((J) => {
          const s = (k) => Math.max(0, Math.min(1, k));
          if (t < 0.4) { const e = ease(s(t / 0.4)); place(J.i, lerp(J.from[0], J.to[0], e), lerp(J.from[1], J.to[1], e), lerp(0, 62, s((e - 0.3) / 0.7)), J.a0 / P().caps[J.i]); }
          else if (t < 1.3) {
            const e = s((t - 0.4) / 0.9);
            place(J.i, J.to[0], J.to[1], 62, lerp(J.a0, 0, e) / P().caps[J.i]); tagCount(J.i, lerp(J.a0, 0, e));
            pour += ART.stream(J.lip[0], J.lip[1], J.cx, J.cy - 48, P().drink, 9);
            const c = cupEls()[J.k]; if (c) { c.removeAttribute("opacity"); c.setAttribute("rx", f1(26 * e)); c.setAttribute("ry", f1(4.5 * e)); }
          } else if (t < 1.7) { const e = ease(s((t - 1.3) / 0.4)), [hx, hy] = homeOf(J.i); place(J.i, lerp(J.to[0], hx, e), lerp(J.to[1], hy, e), lerp(62, 0, s(e * 1.6)), 0); }
          else place(J.i, ...homeOf(J.i), 0, 0);
        });
        layers.pour.innerHTML = pour;
        if (t < 1.75) show.raf = requestAnimationFrame(frame); else { layers.pour.innerHTML = ""; servedLook(); }
      };
      show.raf = requestAnimationFrame(frame);
    });
    // 3. the cups steam or sparkle; the friends give a little hop
    at(plan.hop, () => {
      cupsFull();
      layers.friends.querySelectorAll(".friend-in").forEach((f) => { f.classList.remove("cheer"); void f.getBoundingClientRect(); f.classList.add("cheer"); });
      const s = el("g", {}, layers.fx);
      s.innerHTML = L.cups.map(([x, y]) => [[-46, -70, 10], [44, -84, 9], [0, -112, 8]].map(([dx, dy, r], q) => `<g transform="translate(${x + dx} ${y + dy})"><g class="tw" style="animation-delay:${(q * 0.12).toFixed(2)}s">${ART.sparkle(0, 0, r)}</g></g>`).join("")).join("");
    });
    // 4. the lights over the window come on, one by one
    const bulbs = layers.scene.querySelectorAll(".bulb").length;
    for (let k = 0; k < bulbs; k++) at(plan.lights + k * 0.12, () => { lightsOn(k); const b = layers.scene.querySelectorAll(".bulb")[k]; if (b) { b.classList.remove("pop"); void b.getBoundingClientRect(); b.classList.add("pop"); } });
    // 5. the china on the shelves hops in a wave
    const props = [...layers.scene.querySelectorAll(".shelf-prop .hopper")].sort((x, y) => x.getBBox().x - y.getBBox().x);
    props.forEach((h, k) => at(plan.china + k * 0.16, () => { h.classList.remove("hop"); void h.getBoundingClientRect(); h.classList.add("hop"); }));
    // 6. a treat for each friend, on the house
    at(plan.treat, () => { layers.treats.innerHTML = treatsHTML("try-on"); });
    // 7. evening comes to the street outside
    at(plan.eve, () => {
      const eve = layers.scene.querySelector(".window-eve");
      if (eve) eve.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2000, fill: "forwards" });
      const tw = el("g", {}, layers.fx), r = ART.rngOf(p.seed | 0);
      tw.innerHTML = Array.from({ length: 9 }, (_, q) => `<g transform="translate(${f1(60 + r() * 480)} ${f1(30 + r() * (L.C - 80))})"><g class="tw" style="animation-delay:${(q * 0.14).toFixed(2)}s">${ART.sparkle(0, 0, 7 + r() * 4)}</g></g>`).join("");
    });
    const GRACE = 1200;   // ms: taps and keys are ignored this long, then the "Tap to skip" chip shows
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE / 1000, () => { chip.hidden = false; });
    at(plan.end, toCard);
    const finish = () => { Sfx.stopWin(); toCard(); };
    const skip = (ev) => {
      if (ev.type === "keydown" && !["Enter", " ", "Escape"].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) {   // the pour that won never skips the show, and never reaches a button either
        if (ev.type === "pointerdown") { ev.preventDefault(); swallowNextClick(); }
        return;
      }
      ev.preventDefault(); ev.stopPropagation();
      if (ev.type === "pointerdown" || ev.key === " " || ev.key === "Enter") swallowNextClick();
      finish();
    };
    show = { timers, skip, finish, chip, raf: 0 };
    syncButtons();
    document.addEventListener("pointerdown", skip, true);
    document.addEventListener("keydown", skip, true);
  }
  function fillWinCard(n, winT, prevBest) {
    const p = P(), hints = game.hints | 0, D = DRINK[p.drink];
    $("win-thumb").innerHTML = ART.thumb(p.drink);
    $("win-title").textContent = p.orders.length === 2 ? "Both orders served!" : "Order served!";
    const what = p.orders.length === 2 ? `${p.orders[0]} and ${cups(p.orders[1])}` : cups(p.orders[0]);
    $("win-info").textContent = `${what} of ${D.name} in ${n} ${n === 1 ? "pour" : "pours"}` + (hints ? ` · ${hints} ${hints === 1 ? "hint" : "hints"}` : "");
    $("win-best").textContent = n <= p.par ? `Fewest possible: ${p.par} pours. You matched it!` : n === p.par + 1 ? `Fewest possible: ${p.par} pours. Just one over!` : `Fewest possible: ${p.par} pours, if you'd like to look for a shorter way.`;
    HOUSE_CLOCK.bestLine($("win-best-t"), winT, prevBest);   // the house "New best time!" line, only on a real new best
  }
  function cardOverBoard() {
    const card = $("win-modal").querySelector(".win-card");
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const o = card.offsetParent ? card.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height * 0.42 - h / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  addEventListener("resize", cardOverBoard);
  function showWinCard() { $("win-modal").hidden = false; cardAt = performance.now(); cardOverBoard(); $("win-new-btn").focus({ preventScroll: true }); }
  function closeWinCard() { $("win-modal").hidden = true; }

  /* ---------- how to play: five pages, each a picture and a caption ---------- */
  const sv = (vb, s) => `<svg viewBox="${vb}" aria-hidden="true">${s}</svg>`;
  // a little picture of jugs: [kind, cap, amount, x]
  function jugPic(list, base, drink = "tea", ring = -1) {
    let s = "", tags = "";
    list.forEach(([kind, cap, amt, x], q) => {
      const g = ART.jug(kind, cap), id = "hp" + (++idN), lv = g.yb + (g.yt - g.yb) * (amt / cap);
      s += `<g transform="translate(${x} ${base})"><defs><clipPath id="${id}"><path d="${g.cav}"/></clipPath></defs>${g.back}` +
        (amt ? `<rect x="-200" y="${f1(lv)}" width="400" height="300" fill="${DRINK[drink].c}" clip-path="url(#${id})"/><rect x="-200" y="${f1(lv)}" width="400" height="7" fill="${DRINK[drink].top}" clip-path="url(#${id})"/>` : "") + `${g.front}</g>`;
      tags += `<g><rect x="${x - 44}" y="${base + 10}" width="88" height="38" rx="19" fill="${ART.CREAM}" stroke="${q === ring ? "#e0a020" : ART.O}" stroke-width="${q === ring ? 6 : 4}"/><text x="${x}" y="${base + 38}" text-anchor="middle" font-family="Fredoka, sans-serif" fill="#4a2f1c"><tspan font-weight="700" font-size="27">${amt}</tspan><tspan font-size="20" fill="#7a5a44">/${cap}</tspan></text></g>`;
    });
    return s + tags;
  }
  const label = (x, y, t, size = 22) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="${size}" fill="#5a4636">${t}</text>`;
  const arrow = (x1, x2, y) => { const d = x2 > x1 ? 1 : -1; return `<path d="M${x1} ${y}H${x2}" stroke="${ART.O}" stroke-width="10" stroke-linecap="round"/><path d="M${x1} ${y}H${x2}" stroke="#ffd45e" stroke-width="4.5" stroke-linecap="round"/><path d="M${x2 - 7 * d} ${y - 10}L${x2 + 5 * d} ${y}L${x2 - 7 * d} ${y + 10}" fill="#ffd45e" stroke="${ART.O}" stroke-width="3" stroke-linejoin="round"/>`; };
  // the worked example, 5 + 3 to make 4: six small steps
  const STEPS = [["fill 5", 5, 0], ["pour into 3", 2, 3], ["tip out 3", 2, 0], ["pour into 3", 0, 2], ["fill 5", 5, 2], ["pour into 3", 4, 3]];
  function examplePic(from, to) {
    let s = "";
    STEPS.slice(from, to).forEach(([t, a, b], q) => {
      const k = from + q, col = q % 2, row = (q / 2) | 0, x = 6 + col * 250, y = 150 + row * 232;
      s += `<g transform="translate(${x} ${y}) scale(0.82)">${jugPic([["jar", 5, a, 74], ["mug", 3, b, 222]], 0, "tea", k === 5 ? 0 : -1)}</g>`;
      s += label(x + 121, y + 70, `${k + 1}. ${t}`, 23);
    });
    return sv(`0 0 500 ${to - from > 2 ? 456 : 228}`, s).replace("<svg ", '<svg class="big" ');
  }
  const HOW = [
    () => ({ pic: sv("0 0 420 320", `<g transform="translate(212 52)">${ART.bubble(0, 0, 4, "tea", false, -30)}</g>` + jugPic([["jar", 5, 0, 130], ["mug", 3, 0, 300]], 262)),
      text: "A friend orders an <b>exact amount</b>. Your jugs have no marks: here a <b>5&#8209;cup</b> jar and a <b>3&#8209;cup</b> mug. Make <b>exactly 4 cups</b> in one jug to serve it." }),
    () => ({ pic: sv("0 0 460 250", `<g transform="translate(4 52) scale(0.72)">${ART.urn({ urn: [80, 160], spout: [168, 142] }, "tea", true)}</g>` + label(66, 200, "the tap") +
        jugPic([["jar", 5, 3, 238]], 190) + arrow(170, 140, 120) + arrow(306, 336, 120) +
        `<g transform="translate(290 0)">${ART.sink({ sink: [100, 132] })}</g>` + label(390, 200, "the sink")),
      text: "<b>Tap a jug</b> to pick it up, then tap where it goes: <b>the tap</b> fills it to the brim, <b>another jug</b> gets poured into, and <b>the sink</b> tips it out. Or drag it there." }),
    () => ({ pic: examplePic(0, 4),
      text: "A pour stops when the other jug is <b>full</b> or this one is <b>empty</b>. Here's how <b>5 and 3 make 4</b>: fill, pour, tip out, pour..." }),
    () => ({ pic: examplePic(4, 6),
      text: "...then fill the 5 again: the 3 takes just <b>1 more</b>, and <b>4 cups</b> are left. <b>Fewest</b> shows the fewest pours there are; <b>Undo</b> is free and <b>Hint</b> shows the next pour." }),
    () => ({ pic: sv("0 0 440 360", `<g transform="translate(140 52)">${ART.bubble(0, 0, 4, "lemonade", true, 0)}</g><g transform="translate(300 52)">${ART.bubble(0, 0, 2, "lemonade", true, 0)}</g>` + jugPic([["pitcher", 7, 4, 80], ["jar", 5, 0, 220], ["mug", 3, 2, 360]], 300, "lemonade")),
      text: "On <b>Master</b>, two friends order at once: make <b>both amounts</b> in two different jugs, at the same time." }),
  ];
  let howAt = 0;
  function drawHow() {
    const pg = HOW[howAt]();
    $("how-page").innerHTML = pg.pic + `<p>${pg.text}</p>`;
    $("how-dots").innerHTML = HOW.map((_, k) => `<i class="${k === howAt ? "on" : ""}"></i>`).join("");
    $("how-back").disabled = howAt === 0;
    $("how-next").textContent = howAt === HOW.length - 1 ? "Play" : "Next";
  }
  function openHow() { if (show) show.finish(); howAt = 0; drawHow(); $("how-modal").hidden = false; $("how-modal").querySelector(".card").scrollTop = 0; $("how-next").focus({ preventScroll: true }); }
  function closeHow() { $("how-modal").hidden = true; }
  $("how-btn").onclick = openHow;
  $("how-next").addEventListener("click", (ev) => { ev.stopPropagation(); if (howAt < HOW.length - 1) { howAt++; drawHow(); Sfx.tap(); } else closeHow(); });
  $("how-back").addEventListener("click", (ev) => { ev.stopPropagation(); if (howAt > 0) { howAt--; drawHow(); Sfx.tap(); } });
  $("how-modal").addEventListener("click", () => { $("how-modal").hidden = true; });   // a tap anywhere else closes it
  HOUSE_CLOCK.mountSwitch($("how-foot"));   // "Show the clock", one switch for the whole arcade

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $("confirm-text").textContent = text;
    $("confirm-modal").hidden = false;
    $("confirm-yes").onclick = () => { $("confirm-modal").hidden = true; yes(); };
    $("confirm-no").onclick = () => { $("confirm-modal").hidden = true; };
    $("confirm-no").focus();
  }
  $("confirm-modal").addEventListener("click", (ev) => { if (ev.target === $("confirm-modal")) $("confirm-modal").hidden = true; });
  const inProgress = () => game && !game.solved && game.path.length > 0;
  $("undo-btn").onclick = undo;
  $("restart-btn").onclick = restart;
  $("hint-btn").onclick = hint;
  function syncSound() {
    Sfx.setEnabled(store.sound);
    const b = $("sound-btn");
    b.setAttribute("aria-pressed", String(store.sound)); b.setAttribute("aria-label", store.sound ? "Sound on" : "Sound off"); b.title = store.sound ? "Sound on" : "Sound off";
  }
  $("sound-btn").onclick = () => { store.sound = !store.sound; saveStore(); syncSound(); if (store.sound) Sfx.tap(); };
  syncSound();
  $("new-btn").onclick = () => {
    if (inProgress()) ask("Start a new order? These pours will be lost.", () => { delete store.games[store.diff]; newGame(); });
    else { delete store.games[store.diff]; newGame(); }
  };
  $("win-new-btn").onclick = () => { closeWinCard(); delete store.games[store.diff]; newGame(); };
  $("admire-btn").onclick = () => { closeWinCard(); tip("Served! Tap New for the next friend.", 4000); };
  $("win-modal").addEventListener("click", (ev) => {
    if (ev.target !== $("win-modal") || performance.now() - cardAt < 400) return;
    $("admire-btn").click();
  });
  const modalOpen = () => [...document.querySelectorAll(".modal")].some((m) => !m.hidden);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (!$("confirm-modal").hidden) $("confirm-no").click();
      else if (!$("win-modal").hidden) $("admire-btn").click();
      else if (!$("how-modal").hidden) closeHow();
      else if (sel) pick(null);
      return;
    }
    if (modalOpen() || !game) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const n = parseInt(ev.key, 10);
    if (n >= 1 && n <= G.length) { ev.preventDefault(); tapThing({ t: "jug", i: n - 1 }); }
    else if (ev.key === "f" || ev.key === "F") tapThing({ t: "tap" });
    else if (ev.key === "s" || ev.key === "S") tapThing({ t: "sink" });
  });
  function syncPickers() { document.querySelectorAll("#diff-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === store.diff))); }
  function switchTo(change) { persist(); stopShow(); Sfx.stopWin(); Object.assign(store, change); saveStore(); openCurrent(); }
  document.querySelectorAll("#diff-seg button").forEach((b) => { b.onclick = () => { if (b.dataset.diff !== store.diff || !game) switchTo({ diff: b.dataset.diff }); }; });
  window.addEventListener("pagehide", () => persist());

  /* ---------- the page wall ---------- */
  function drawWall() {
    const w = innerWidth, h = innerHeight, svg = $("page-wall");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = ART.pageWall(w, h);
  }
  drawWall();
  $("orn").innerHTML = ART.ornament();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitBoard(); });

  /* ---------- start ---------- */
  if (DEMO) {
    store.seenHow = true; store.played = true; store.games = {}; store.next = {}; store.tips = { pick: true, picks: 9, poured: true };
    if (DIFF_NAME[Q.get("diff")]) store.diff = Q.get("diff");
    syncPickers();
    const p = make(store.diff, +(Q.get("seed") || 4242));
    const g = freshGame(p);
    if (DEMO === "mid") g.path = p.sol.slice(0, Math.max(0, p.sol.length - (+Q.get("left") || 1)));
    startGame(g);
    if (Q.get("pick") != null) pick({ t: "jug", i: +Q.get("pick") });
    if (DEMO === "solved") setTimeout(() => window.__splash.solveIt(true), 0);
  } else {
    openCurrent();
    if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }
  }

  // test hooks (the smoke robot, the checker and the console)
  window.__splash = {
    get game() { return game; }, store, act, tapThing, hint, undo, restart, amounts: () => game && amounts(), newGame,
    // play the shortest pours (instant: and finish at once)
    solveIt(instant) {
      if (!game || game.solved) return 0;
      endAnim();
      const sol = Splash.solve(P(), amounts());
      game.path = game.path.concat(sol);
      restAll(); updateStatus(); persist();
      if (instant) { record(); win(); if (show) show.finish(); }
      return 1;
    },
    // the robot's tap check: a touch press and lift on a jug through the real pointer handlers picks it up
    touchTap() {
      if (!$("how-modal").hidden) closeHow();
      const r = layers.tags.querySelector(".tag").getBoundingClientRect();
      const o = { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, pointerId: 7, pointerType: "touch", isPrimary: true, button: 0, bubbles: true, cancelable: true };
      board.dispatchEvent(new PointerEvent("pointerdown", o));
      document.dispatchEvent(new PointerEvent("pointerup", o));
      if (!sel || sel.t !== "jug" || sel.i !== 0) throw new Error("a touch tap on the first jug did not pick it up");
      return 1;
    },
    // walk the shortest pours to one from the end, then make the last pour for real, so the show plays as in a game
    demoWin() {
      if (!game || game.solved) return 0;
      if (!$("how-modal").hidden) closeHow();
      endAnim();
      const sol = Splash.solve(P(), amounts());
      game.path = game.path.concat(sol.slice(0, -1));
      restAll(); updateStatus();
      act(sol[sol.length - 1]);
      return 1;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
