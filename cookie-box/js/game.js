// Cookie Box: friends bring order cards, you arrange the cookies so every clue is true.
// Modes: Orders (a new friend every time, endless) and Make your own (any box that fits counts).
(() => {
  "use strict";
  const E = window.CookieEngine, ART = window.ART, FR = window.FRIENDS;
  const $ = (id) => document.getElementById(id);
  const KEY = "cookiebox:v1";
  const DIFFS = ["easy", "medium", "hard"], DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const SIZES = ["small", "long", "big"], SIZE_NAME = { small: "2 × 3", long: "2 × 4", big: "3 × 3" };
  const PADQ = matchMedia("(min-width: 700px) and (min-height: 700px)");   // an iPad screen, either way up
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.title = `${ART.NAME} · ${ART.TAG}`;
  $("game-name").textContent = ART.NAME;
  $("game-tag").textContent = ART.TAG;
  $("orn").innerHTML = ART.ORN();

  // ---------- saved state ----------
  const blank = () => ({ mode: "orders", diff: "easy", size: "small", order: { easy: 1, medium: 1, hard: 1 }, served: { easy: 0, medium: 0, hard: 0 }, freeServed: 0,
    games: {}, opts: { sound: true, mistakes: true }, seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
  if (!["orders", "free"].includes(S.mode)) S.mode = "orders";
  // a damaged save never stops the game: unknown settings go back to the defaults
  {
    const obj = (v) => v && typeof v === "object" && !Array.isArray(v), B = blank();
    if (!DIFFS.includes(S.diff)) S.diff = B.diff;
    if (!SIZES.includes(S.size)) S.size = B.size;
    for (const k of ["order", "served", "games", "opts"]) if (!obj(S[k])) S[k] = B[k];
    for (const d of DIFFS) {
      if (!Number.isInteger(S.order[d]) || S.order[d] < 1) S.order[d] = 1;
      if (!Number.isFinite(S.served[d])) S.served[d] = 0;
    }
    if (!Number.isFinite(S.freeServed)) S.freeServed = 0;
    // endless only (Jaime, 2026-12-27: no daily in games that make their own puzzles): an old save's Daily boxes
    // and days done are let go quietly (a Daily on screen goes back to Orders); orders, counts and Make your own stay
    delete S.dailyDone;
    for (const k of Object.keys(S.games)) if (k.startsWith("daily-")) delete S.games[k];
  }
  // saves from before the 2026-12-22 cast change hold a friend's old place in the list: find the same friend again
  // (Clover's boxes go to Daisy; Cubby's and Lacey's to Tumble), and never keep a place that's off the end of the list
  {
    const FR0 = window.FRIENDS, BEFORE = window.FRIENDS_BEFORE || [], MOVED = { "carrot-patch": "chess-pals" };
    const at = (id) => Math.max(0, FR0.findIndex((F) => F.id === id));
    for (const g of Object.values(S.games || {})) {
      if (!g || typeof g !== "object") continue;
      if (!S.cast2 && Number.isInteger(g.friend) && BEFORE[g.friend]) { const id = BEFORE[g.friend]; g.friend = at(MOVED[id] || id); }
      if (!Number.isInteger(g.friend) || g.friend < 0 || g.friend >= FR0.length) g.friend = 0;
    }
    S.cast2 = true;
  }
  let frozen = false;   // set by the test hook while it resets
  const save = () => { if (frozen) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } };
  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  const gameKey = () => (S.mode === "free" ? `free-${S.size}` : `orders-${S.diff}`);
  // the house clock (house-clock.js, consistency pass 2026-12-30), Orders only: it pauses by itself while a sheet is
  // open or the tab is away; the "Show the clock" switch can hide it. Bests: S.bestTimes[diff] (seconds); the time
  // so far is saved with the order (t), so a box left and reopened carries on
  if (!S.bestTimes || typeof S.bestTimes !== "object" || Array.isArray(S.bestTimes)) S.bestTimes = {};
  const clock = HOUSE_CLOCK.make({ el: $("clock") });

  // ---------- the current game ----------
  // puzzle modes: puz (from the engine), pos[cookie] = spot or -1 (on the shelf)
  // free boxes: fp (the order), box[spot] = "finish-shape" or null
  let G = null, puz = null, pos = [], fp = null, box = [], hist = [], hints = 0, done = false, friend = 0, celebrating = false;
  // Make your own invites the whole cast, drawn whole (ears to feet) by the closet: the list comes from the closet's own
  // cast (js/visitors.js), so no friend can go missing. Until it's here, or if it can't be had, the friends with
  // pictures stand in. A friend's place in Orders (OL) and in Make your own (FL) aren't the same.
  // Orders: every friend places orders too (Jaime). The friends with pictures come first, in their old
  // places (so saves keep their friend), then the rest of the closet's cast once its list is here; those peek over the
  // order card in the closet's own drawing. A saved order remembers its friend by name as well.
  const cidOf = (F) => VISITORS.cidOf(F.name, F.cid);   // the closet id: the name in small letters, but Pudding's is still "snowball"
  let FL = FR.map((F) => Object.assign({}, F, { cid: cidOf(F) })), castIn = false, castAsked = false, waitingFor = null;
  let OL = FL.slice(), ordWait = null;
  const cur = () => (S.mode === "free" ? FL : OL)[friend] || OL[0];
  let statuses = [], sel = null;

  function friendFor() {
    if (S.mode === "free") return (((S.freeServed + 7) % FL.length) + FL.length) % FL.length;
    return (S.order[S.diff] - 1 + DIFFS.indexOf(S.diff) * 4) % OL.length;
  }

  // puzzles made ahead of time in a background worker (Hard can take a moment on a phone)
  const READY = {}, asked = new Set();
  let maker = null;
  try { maker = new Worker("js/maker.js?v=20261231ng"); maker.onmessage = (e) => { READY[e.data.key] = e.data.puz; }; maker.onerror = () => { maker = null; }; } catch { maker = null; }
  function prepare(diff, key) { if (!maker || asked.has(key) || READY[key]) return; asked.add(key); maker.postMessage({ diff, key }); }
  function prepareAhead() {
    for (const d of DIFFS) {
      if (!S.games[`orders-${d}`]) prepare(d, `order-${d}-${S.order[d]}`);
    }
    prepare(S.diff, `order-${S.diff}-${S.order[S.diff] + 1}`);
  }
  function loadGame(fresh) {
    giveTok++;   // a friend still eating a Make your own box stops: they've gone home
    $("mess").innerHTML = "";
    winTok++; endShow(); stopHearts(); SND.hush(); $("box").classList.remove("settled", "open");
    hideRibbon(); celebrating = false; sel = null;
    const k = gameKey();
    const saved = S.games[k];
    // the page takes this mode's shape first, so the friend is sized for the counter they'll stand at
    document.body.classList.toggle("free", S.mode === "free"); $("card").hidden = S.mode === "free";
    askCast();
    if (S.mode === "free") {
      if (!fresh && saved && saved.fp && !saved.done && Array.isArray(saved.box)) { fp = saved.fp; box = saved.box.slice(); hist = saved.hist || []; hints = 0; done = false; friend = freeAt(saved); }
      else { const [r, c] = E.FREE_BOXES[S.size] || E.FREE_BOXES.small; fp = { r, c }; box = new Array(r * c).fill(null); hist = []; done = false; friend = friendFor(); }
      puz = null; G = E.geo(fp.r, fp.c);
    } else {
      // a puzzle saved before cookies stopped being pre-filled is made again, with no cookies in the box
      const oldGivens = saved && saved.puz && Object.keys(saved.puz.givens || {}).length > 0;
      if (!fresh && saved && saved.puz && Array.isArray(saved.puz.cookies) && Array.isArray(saved.pos) && !oldGivens && !saved.done) { puz = saved.puz; pos = saved.pos.slice(); hist = saved.hist || []; hints = saved.hints || 0; done = false; friend = ordAt(saved); }
      else {
        // an order that was packed and then left before Next order (the page closed, or another tab picked): the next
        // order is waiting, not the same one over again (packing it twice counted twice)
        if (!fresh && saved && saved.done) S.order[S.diff]++;
        const seedKey = `order-${S.diff}-${S.order[S.diff]}`;
        puz = READY[seedKey] || E.generate(S.diff, E.hash(seedKey)); delete READY[seedKey];
        pos = puz.cookies.map((_, i) => (puz.givens[i] !== undefined ? puz.givens[i] : -1));
        hist = []; hints = 0; done = false; friend = friendFor();
      }
      fp = null; G = E.geo(puz.r, puz.c);
    }
    clock.reset(0);
    if (S.mode !== "free") { clock.best = S.bestTimes[S.diff] || null; clock.start((!fresh && saved && !saved.done && saved.t) || 0); }
    persist();
    setTimeout(prepareAhead, 400);
    buildBox(); buildShelf(); renderAll(true);
    showFriend(true);
    renderChrome(); renderGive();
    document.documentElement.style.setProperty("--cell", "100px");
    fitBox();
    if (S.mode === "free") setHint("Pack any box you like. Each friend has a favourite, if you'd like to treat them!");
    else {
      const g = Object.keys(puz.givens).length, left = puz.cookies.length - g;
      setHint(g ? `${g === 1 ? "One cookie" : (g === 2 ? "Two cookies" : "Three cookies")} came already in the box, on a pink doily. The other ${left} are on the shelf.`
        : firstTips.on ? "Drag a cookie from the shelf into the box, or tap a cookie and then tap a spot." : "", false, !g);
    }
  }

  // a saved Make your own box remembers its friend by name (older saves: by their place in FR)
  function freeAt(g) {
    const cid = g.who || (FR[g.friend] && cidOf(FR[g.friend]));
    const i = FL.findIndex((F) => F.cid === cid);
    if (i < 0 && !castIn) waitingFor = cid;   // a friend only the closet's list has: found again once it's here
    return i >= 0 ? i : 0;
  }
  // a saved order remembers its friend by name too (older saves: by their place, which never moves for them)
  function ordAt(g) {
    ordWait = null;
    if (!g.who) return Number.isInteger(g.friend) && g.friend >= 0 && g.friend < OL.length ? g.friend : 0;
    const i = OL.findIndex((F) => F.cid === g.who);
    if (i < 0 && !castIn) ordWait = g.who;   // one of the closet's friends: found again once the list is here
    return i >= 0 ? i : 0;
  }
  function persist() {
    const k = gameKey();
    if (S.mode === "free") S.games[k] = { fp, box, hist: hist.slice(-100), friend, who: cur().cid, done };
    else S.games[k] = { puz, pos, hist: hist.slice(-100), hints, friend: ordWait ? -1 : friend, who: ordWait || cur().cid, done, t: clock.sec };
    save();
  }
  addEventListener("pagehide", persist);
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });

  // ---------- the friend at the counter ----------
  function showFriend(arrive) {
    const box = $("friend");
    placeFriend();
    box.querySelectorAll(".face-crumbs").forEach((x) => x.remove());
    box.className = "friend" + (arrive && !reduced() ? " arrive" : "");
    const pw = $("paws");   // the paws come up onto the card's edge just after the friend
    if (pw) { pw.classList.remove("in"); if (arrive && !reduced()) { void pw.offsetWidth; pw.classList.add("in"); } }
    if (arrive) setTimeout(() => { if (!celebrating) box.className = "friend bob"; }, 600);
    say(greeting());
  }
  // the friend's picture, sized and placed by their face (in their closet outfit, if they have one)
  function placeFriend() {
    const img = $("friend-img"), box = $("friend");
    $("counter").classList.remove("whole");
    $("bubble").style.top = "";
    if ((S.mode === "free" && !castIn) || ordWait) { img.style.visibility = "hidden"; faceAt = null; setPaws(null); return; }   // the cast is on its way
    img.style.visibility = "";
    const Wh = S.mode === "free" && VISITORS.whole(cur().cid);
    if (Wh) {
      // Make your own: no order card to stand behind, so the friend stands whole on the counter, sized to its height
      // everyone at one scale, so they keep their sizes next to each other (the closet's tallest, ears and all, just fit)
      const H = $("counter").clientHeight + 12, h = Math.min(H, (Wh.uh * H) / 245), w = h * Wh.ar;   // feet reach 20px below it
      img.src = Wh.src; img.width = Math.round(w); img.height = Math.round(h);
      $("counter").classList.add("whole");
      box.style.width = Math.round(w) + "px"; box.style.height = Math.round(h) + "px";
      $("counter").style.setProperty("--bx", Math.round(Math.max(w, 70) + 18) + "px");
      faceAt = { w, h, mx: Wh.mx * w, my: Wh.my * h, u: (w / Wh.u) * 3.9 };
      setPaws(null);
      levelBubble();
      return;
    }
    const F = cur().peek ? peekOf(cur()) : VISITORS.fit(cur());
    // tall friends (long ears, hats) peek a little smaller, so they never poke into the row above
    const wide = matchMedia("(min-width: 900px)").matches, pad = PADQ.matches;
    const sc = pad ? Math.min(1.6, 100 / (F.hb * F.h)) : Math.min(wide ? 1.4 : 1.25, (wide ? 96 : 86) / (F.hb * F.h));
    const w = F.w * sc, h = F.h * sc, chin = F.hb * h;
    img.src = F.src || `img/friends/${F.id}.png`; img.width = Math.round(w); img.height = Math.round(h);
    box.style.width = Math.round(w) + "px"; box.style.height = Math.round(chin + 4) + "px";
    $("counter").style.setProperty("--bx", Math.round(Math.max(w, 70) + 18) + "px");
    faceAt = { w, h, mx: F.hx * w, my: F.hb * h - 0.085 * h, u: w / 46 };
    setPaws(F, w, h);
  }
  // round 2 (Jaime, 2026-12-31): the friend holds the order card's top edge with two little round paws, the way Lion
  // peeks over the castle wall on the app icon, so they're someone standing behind the card, not a floating head.
  // The paws are their own face fur colour (friends.js paw; a closet friend's is read from their picture).
  const pawCache = {};
  function pawColour(F, img) {
    if (F.paw !== undefined) return F.paw;
    const key = img.currentSrc || img.src;
    if (key in pawCache) return pawCache[key];
    try {
      // the commonest light colour across the lower face, outline, eyes and shadows left out
      const w = img.naturalWidth, h = img.naturalHeight, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      const x = cv.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
      const y0 = Math.max(0, Math.round((F.hb - 0.3) * h)), y1 = Math.round(F.hb * h), d = x.getImageData(0, y0, w, Math.max(1, y1 - y0)).data, n = {};
      let best = null;
      for (let i = 0; i < d.length; i += 8) {
        if (d[i + 3] < 250 || d[i] + d[i + 1] + d[i + 2] < 330) continue;
        const k = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3);
        n[k] = (n[k] || 0) + 1; if (!best || n[k] > n[best]) best = k;
      }
      pawCache[key] = best === null ? null : "#" + [best >> 10, (best >> 5) & 31, best & 31].map((v) => ((v << 3) + 4).toString(16).padStart(2, "0")).join("");
    } catch (e) { pawCache[key] = null; }   // a picture the page can't read: no paws rather than the wrong colour
    return pawCache[key];
  }
  function setPaws(F, w) {
    let el = $("paws");
    if (!F) { if (el) el.hidden = true; return; }
    if (!el) { el = document.createElement("div"); el.id = "paws"; el.className = "paws"; el.setAttribute("aria-hidden", "true"); $("card").appendChild(el); }
    const img = $("friend-img");
    const draw = () => {
      const col = pawColour(F, img);
      if (!col) { el.hidden = true; return; }
      // sizes from Lion's icon: each paw a fat oval about a quarter of the picture wide, most of a paw's width apart
      const pw = Math.round(w * 0.245), ph = Math.round(pw * 0.74), sep = w * 0.42, sw = 2.2;
      const W = Math.ceil(sep + pw + sw * 2), H = Math.ceil(ph + sw * 2), cx = 10 - 2.5 + faceAt.mx;   // the card sits 2.5px of border in
      const oval = (x) => `<ellipse cx="${(x).toFixed(1)}" cy="${(H / 2).toFixed(1)}" rx="${(pw / 2).toFixed(1)}" ry="${(ph / 2).toFixed(1)}" fill="${col}" stroke="#7a4e32" stroke-width="${sw}"/>`;
      el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${oval(sw + pw / 2)}${oval(W - sw - pw / 2)}</svg>`;
      el.style.left = (cx - W / 2).toFixed(1) + "px";
      el.style.top = (-2.5 - H / 2 + 1).toFixed(1) + "px";   // centred on the card's top edge
      el.hidden = false;
    };
    el.hidden = true;
    if (F.paw === null) return;
    if (F.paw || (img.complete && img.naturalWidth && img.src.endsWith(F.src || `img/friends/${F.id}.png`))) draw();
    else img.addEventListener("load", draw, { once: true });
  }
  // a friend with no picture of their own, peeking over the order card like the others: the closet's whole drawing,
  // sized like the pictures (3/8 px a closet unit), with their chin about 38 units below their mouth
  function peekOf(F) {
    const Wh = VISITORS.whole(F.cid);
    if (!Wh) return Object.assign({}, FR[0], { name: F.name });
    return { src: Wh.src, w: Wh.u * 0.375, h: Wh.uh * 0.375, hx: Wh.mx, hb: Math.min(0.95, Wh.my + 38 / Wh.uh) };
  }
  // Make your own: every friend has one favourite. It's only a wish: any box makes them happy.
  const WISHES = [
    { by: "f", v: "chocDip", text: "chocolate dip", yay: "Chocolate dip! My favourite!", loved: "loved the chocolate dip" },
    { by: "s", v: "heart", text: "heart cookies", yay: "Hearts! My very favourite!", loved: "loved the hearts" },
    { by: "f", v: "sprinkle", text: "sprinkles", yay: "Sprinkles! My favourite!", loved: "loved the sprinkles" },
    { by: "s", v: "teddy", text: "teddy cookies", yay: "A teddy! My favourite!", loved: "loved the teddies" },
    { by: "f", v: "pinkLace", text: "anything pink", yay: "Pink ones! My favourite!", loved: "loved all the pink" },
    { by: "s", v: "flower", text: "flower cookies", yay: "Flowers! My favourite!", loved: "loved the flowers" },
    { by: "f", v: "chocStripe", text: "stripy cookies", yay: "Stripes! My favourite!", loved: "loved the stripes" },
    { by: "s", v: "scallop", text: "scallop cookies", yay: "Scallops! My favourite!", loved: "loved the scallops" },
  ];
  // a friend from Orders keeps the same favourite; a friend only Make your own has gets one by their name
  const wishOfF = (F) => F.wish || WISHES[(F.was ?? E.hash(F.cid || cidOf(F))) % WISHES.length];
  const wishOf = () => wishOfF(cur());
  const greeting = () => {
    const F = cur(), n = G.n;
    if (S.mode === "free") return `<b>${F.name}</b> loves ${wishOf().text}! Pack any box you like.`;
    const lines = ["Here's my order card.", "I wrote it all down for you.", "Could you pack them just so?"];
    return `<b>${F.name}</b> wants a box of ${n}! ${lines[(friend + n) % lines.length]}`;
  };
  function say(html) { const b = $("bubble"); b.innerHTML = html; b.classList.remove("pop"); void b.offsetWidth; if (!reduced()) b.classList.add("pop"); levelBubble(); }
  // Make your own: the bubble sits level with the middle of the friend standing beside it
  function levelBubble() {
    const b = $("bubble"), c = $("counter"), f = $("friend");
    if (!c.classList.contains("whole")) { b.style.top = ""; return; }
    const mid = c.clientHeight - parseFloat(getComputedStyle(f).bottom) - f.offsetHeight / 2;
    b.style.top = Math.max(0, Math.round(mid - b.offsetHeight / 2)) + "px";
  }

  // ---------- mode picker and options ----------
  const MODES = [
    { id: "orders", name: "Orders", ds: "Friends' orders", icon: () => ART.BOXICON },
    { id: "free", name: "Make your own", ds: "Any box you like", icon: () => ART.HEART },
  ];
  function renderChrome() {
    $("modes").innerHTML = MODES.map((m) => `<button class="pm-card${S.mode === m.id ? " on" : ""}" role="radio" aria-checked="${S.mode === m.id}" data-mode="${m.id}"><span class="nm">${m.icon()}${m.name}</span><span class="ds">${m.ds}</span></button>`).join("");
    const free = S.mode === "free";
    $("opt-lbl").textContent = free ? "Box" : "Difficulty";
    $("strip").hidden = free;
    $("opts").innerHTML = (free ? SIZES : DIFFS).map((v) => `<button class="tab${(free ? S.size : S.diff) === v ? " active" : ""}" data-opt="${v}" aria-pressed="${(free ? S.size : S.diff) === v}">${free ? SIZE_NAME[v] : DIFF_NAME[v]}</button>`).join("");
    $("card-meta").textContent = free ? `Make your own · ${SIZE_NAME[S.size]}` : DIFF_NAME[S.diff];
    $("new-btn").hidden = free;
    $("hint-btn").hidden = free;
    $("invite-btn").hidden = !free;
    $("card").hidden = free;
    document.body.classList.toggle("free", free);
    $("next-btn").textContent = $("back-btn").textContent = "Next order";
  }
  $("modes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode]"); if (!b || b.dataset.mode === S.mode) return;
    persist(); S.mode = b.dataset.mode; save(); loadGame(false);
  });
  $("opts").addEventListener("click", (e) => {
    const b = e.target.closest("[data-opt]"); if (!b) return;
    persist();
    if (S.mode === "free") { if (S.size === b.dataset.opt) return; S.size = b.dataset.opt; } else { if (S.diff === b.dataset.opt) return; S.diff = b.dataset.opt; }
    save(); loadGame(false);
  });

  // ---------- the box ----------
  let cellEls = [];
  function buildBox() {
    const b = $("box");
    b.className = "box";
    b.innerHTML = `<div class="grid" id="grid"></div>`;
    const grid = b.querySelector(".grid");
    grid.style.gridTemplateColumns = `repeat(${G.c}, var(--cell))`;
    cellEls = [];
    for (let i = 0; i < G.n; i++) {
      const el = document.createElement("button");
      el.className = "cell"; el.dataset.i = i; el.setAttribute("role", "gridcell");
      grid.appendChild(el); cellEls.push(el);
    }
  }
  // the shell is drawn to the box's measured size
  function drawShell() {
    const b = $("box"), w = b.offsetWidth, h = b.offsetHeight, top = parseFloat(getComputedStyle(b).getPropertyValue("--top")) || 38;
    b.querySelectorAll("svg.shell, svg.lid-shut, svg.bow").forEach((s) => s.remove());
    b.insertAdjacentHTML("afterbegin", ART.boxShell(w, h, top));
    b.insertAdjacentHTML("beforeend", ART.lidClosed(w, h - top + 6) + ART.BOW);
    drawDecor();
  }
  // glow-up A (2026-12-31): the shelf is a glass-topped display case, and the page a pink plaster wall over a
  // panelled counter (a cooling rack and a menu board on it) that starts under the hint, or 96px off the bottom.
  // Both are drawn to measure, again whenever the page or the shelf changes size. Never makes the page longer.
  let decorT = 0;
  function drawDecor() { cancelAnimationFrame(decorT); decorT = requestAnimationFrame(paintDecor); }
  function paintDecor() {
    const sh = $("shelf"), sw = sh.offsetWidth, shh = sh.offsetHeight;
    if (sw && shh) {
      let cs = sh.querySelector(".case-wrap");
      if (!cs) { cs = document.createElement("div"); cs.className = "case-wrap"; sh.insertBefore(cs, sh.firstChild); }
      cs.innerHTML = ART.displayCase(sw, shh);
    }
    let wl = $("wall");
    if (!wl) { wl = document.createElement("div"); wl.id = "wall"; wl.setAttribute("aria-hidden", "true"); document.body.insertBefore(wl, document.body.firstChild); }
    wl.style.height = "0px";
    const W = document.documentElement.clientWidth, total = Math.max(innerHeight, document.documentElement.scrollHeight);
    const last = Math.max(...[".controls", ".give", "#hint"].map((q) => { const e = document.querySelector(q), r = e && e.getBoundingClientRect(); return r && r.height ? r.bottom : 0; })) + scrollY;
    const cy = Math.round(Math.max(last + 18, total - 96));
    wl.style.height = total + "px";
    wl.innerHTML = ART.wall(W, total, cy);
  }
  if (window.ResizeObserver) { const ro = new ResizeObserver(drawDecor); ro.observe($("app")); ro.observe($("shelf")); }
  // pick the spot size so the whole game fits on the screen, between 54 and 84 px
  function fitBox() {
    const wide = matchMedia("(min-width: 900px)").matches, pad = PADQ.matches;
    const tab = !wide && innerWidth >= 600;
    // iPad: the box fills the packing column, whatever its width
    const maxW = pad ? document.querySelector(".packing").clientWidth - 36 : Math.min(innerWidth - 20, wide ? 470 : tab ? 560 : 460) - 36;
    let cell = Math.floor((maxW - (G.c - 1) * 7) / G.c);
    cell = Math.max(54, Math.min(pad ? 168 : wide || tab ? 100 : 84, cell));   // iPad: up to 168 (was 132, 2026-12-31: bigger box)
    document.documentElement.style.setProperty("--cell", cell + "px");
    // shrink until the page fits the screen height (a 3 by 3 tin may go a little smaller on a phone)
    const MINC = G.r >= 3 && innerWidth < 520 ? 46 : 50;
    {
      for (let guard = 0; guard < 12; guard++) {
        const over = document.documentElement.scrollHeight - innerHeight;
        if (over <= 0 || cell <= MINC) break;
        cell = Math.max(MINC, cell - Math.ceil(over / G.r) - 1);
        document.documentElement.style.setProperty("--cell", cell + "px");
      }
    }
    drawShell();
  }
  let fitT = 0;
  addEventListener("resize", () => { clearTimeout(fitT); fitT = setTimeout(() => { if (G) { document.documentElement.style.setProperty("--cell", "100px"); buildShelfSize(); fitBox(); showFriend(false); } }, 120); });

  // ---------- the shelf ----------
  // puzzle: one slot per loose cookie, always in the same place (an empty crumb spot once it's in the box)
  // free: all twenty-four cookies (sixteen iced, then the eight specials), as many of each as you like
  let slotKeys = [];
  function buildShelf() {
    const items = $("shelf-items");
    if (fp) slotKeys = E.DESIGNS.map((d) => d.f + "-" + d.s);
    else slotKeys = puz.cookies.map((_, k) => k).filter((k) => puz.givens[k] === undefined);
    items.innerHTML = slotKeys.map((k, j) => `<button class="slot" data-j="${j}"></button>`).join("");
    buildShelfSize();
  }
  function buildShelfSize() {
    const pad = PADQ.matches;
    const n = slotKeys.length, W = pad ? document.querySelector(".packing").clientWidth - 20 : Math.min(innerWidth - 20, matchMedia("(min-width: 900px)").matches ? 470 : innerWidth >= 600 ? 560 : 460) - 20;
    const perRow = fp ? 8 : n;
    $("shelf").classList.toggle("free", !!fp);
    // a 3 by 3 tin's nine cookies sit in one row on a phone: tighter gaps, slightly smaller slots
    const gap = fp ? 4 : n > 6 && innerWidth < 520 ? 3 : 6;
    const slot = Math.max(fp ? 34 : n > 6 ? 32 : 38, Math.min(pad ? (fp ? 76 : n > 6 ? 66 : 92) : innerWidth < 520 ? 50 : 62, Math.floor((W - 16 - (perRow - 1) * gap) / perRow)));
    $("shelf").style.setProperty("--slot", slot + "px");
    $("shelf").style.setProperty("--sgap", gap + "px");
  }
  const designOf = (key) => { const [f, s] = key.split("-"); return { s, f }; };

  // ---------- drawing ----------
  function renderAll(first) {
    // the box
    for (let i = 0; i < G.n; i++) {
      const el = cellEls[i];
      let html = ART.DOILY, label;
      if (fp) {
        const d = box[i];
        if (d) html += ART.cookie(designOf(d));
        label = `Spot ${i + 1}: ${d ? cookieName(designOf(d)) : "empty"}`;
      } else {
        const k = pos.indexOf(i);
        const given = k >= 0 && puz.givens[k] !== undefined;
        if (given) html = ART.DOILY_GIVEN;
        if (k >= 0) html += ART.cookie(puz.cookies[k]);
        el.classList.toggle("given", given);
        label = `${cap(G.cellName(i))}: ${k >= 0 ? cookieName(puz.cookies[k]) + (given ? ", already in the box" : "") : "empty"}`;
      }
      if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
      el.setAttribute("aria-label", label);
    }
    // the shelf
    $("shelf-items").querySelectorAll(".slot").forEach((el, j) => {
      let html = "", empty = false, label;
      if (fp) { html = ART.cookie(designOf(slotKeys[j])); label = cookieName(designOf(slotKeys[j])); }
      else { const k = slotKeys[j]; empty = pos[k] >= 0; if (!empty) html = ART.cookie(puz.cookies[k]); label = empty ? "empty, in the box" : cookieName(puz.cookies[k]); }
      if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
      el.classList.toggle("empty", empty);
      el.setAttribute("aria-label", label);
    });
    renderClues(first);
    renderSel();
    const full = fp ? box.every(Boolean) : pos.every((p) => p >= 0);
    $("undo-btn").disabled = !hist.length || done;
    $("hint-btn").disabled = done;
    $("restart-btn").disabled = done || (fp ? box.every((d) => !d) : pos.every((p, k) => p < 0 || puz.givens[k] !== undefined));
    const ready = !!fp && box.some(Boolean) && !done;   // any box can be given, even one cookie
    // the give bar is always there in Make your own, so the box never changes size; Give waits for a cookie
    $("give").hidden = !fp;
    $("give-btn").disabled = !ready;
    $("give-prev").disabled = $("give-next").disabled = !fp || done;
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const cookieName = (k) => E.nameOf(k);

  // clue pictures: the cookies it names, a little sign between them
  // Jaime's pick B: a sign for the kind of clue; spot, row and column clues show a little map of the box
  function clueArt(cl) {
    switch (cl.t) {
      case "at": case "allin": return ART.mini(G.r, G.c, E.regCells(G, cl.reg));
      case "notat": return ART.mini(G.r, G.c, E.regCells(G, cl.reg), true);
      case "eachrow": return ART.mini(G.r, G.c, [...Array(G.r).keys()].map((r) => r * G.c));
    }
    return ART.SIGN[cl.t] || "";
  }
  let builtFor = null;
  function renderClues(first) {
    if (fp) { statuses = []; builtFor = null; return; }   // Make your own has no card
    const list = $("clues");
    const items = puz.clues, texts = puz.text;
    if (builtFor !== (fp || puz)) {
      builtFor = fp || puz;
      list.innerHTML = items.map((x, i) => `<li class="clue" data-c="${i}"><span class="ic" aria-hidden="true">${clueArt(x)}</span><span class="tx">${texts[i]}</span><span class="stx"></span></li>`).join("");
      statuses = [];
    }
    const before = statuses.map((s) => s.st);
    statuses = items.map((x) => E.test(G, x, pos));
    const bad = new Set();
    list.querySelectorAll(".clue").forEach((li, i) => {
      let st = statuses[i].st;
      if (st === "bad" && !S.opts.mistakes) st = "open";
      if (li.dataset.st !== st) { li.dataset.st = st; li.className = "clue " + st; li.querySelector(".stx").innerHTML = ART.status[st]; li.querySelector(".stx").setAttribute("aria-label", st === "ok" ? "true" : st === "bad" ? "not true yet" : "not decided yet"); }
      if (st === "bad") (statuses[i].cells || []).forEach((c) => bad.add(c));
    });
    cellEls.forEach((el, i) => el.classList.toggle("err", bad.has(i)));
    if (!first && before.length === statuses.length) {
      const nowOk = statuses.some((s, i) => s.st === "ok" && before[i] !== "ok");
      const nowBad = statuses.findIndex((s, i) => s.st === "bad" && before[i] !== "bad");
      if (nowBad >= 0 && S.opts.mistakes) { SND.boop(); setHint(`Hmm, not quite: "${texts[nowBad]}"`, true); }
      else if (nowOk) SND.tick();
    }
  }

  /* Tips: first 3 games only (house rule, handbook style-guide.md "Tips: first 3 games only").
     Copied, not shared. KEY must start with one of this game's saves: prefixes in arcade/js/games.js so
     Move my progress carries it. SEL picks the static tip element(s). Call firstTips.done(id) once per game
     that ends: won, or left unfinished for a new one (the id stops one game counting twice).
     After the 3rd, the tip fades out once; on later loads it's hidden from the start. visibility, not
     display, so nothing around it moves. */
  const firstTips = (function (KEY, SEL) {
    const LIMIT = 3;
    let last = null;
    const count = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
    function hide(fade) {
      document.querySelectorAll(SEL).forEach((el) => {
        if (!fade) { el.style.visibility = "hidden"; return; }
        el.style.transition = "opacity .9s ease";
        el.style.opacity = "0";
        setTimeout(() => { if (el.matches(SEL)) el.style.visibility = "hidden"; else el.style.opacity = ""; }, 950);   // a feedback line came in meanwhile: keep it
      });
    }
    if (count() >= LIMIT) hide(false);
    return {
      get on() { return count() < LIMIT; },
      done(id) {
        if (id !== undefined && id === last) return;
        last = id;
        const n = count();
        if (n >= LIMIT) return;
        try { localStorage.setItem(KEY, String(n + 1)); } catch (e) {}
        if (n + 1 >= LIMIT) hide(true);
      },
    };
  })("cookiebox:tips", "#hint.tipline");
  // isTip: the opening how-to line (first 3 orders only); every other line is feedback
  function setHint(text, kind, isTip) { const h = $("hint"); h.textContent = text; h.classList.toggle("kind", !!kind); h.classList.toggle("tipline", !!isTip); h.style.visibility = h.style.opacity = ""; }

  // ---------- moving cookies ----------
  // a "source" is { from: "shelf", j } or { from: "cell", i }
  const isGiven = (i) => !fp && pos.indexOf(i) >= 0 && puz.givens[pos.indexOf(i)] !== undefined;
  const hasCookie = (src) => src.from === "shelf" ? (fp ? true : pos[slotKeys[src.j]] < 0) : (fp ? !!box[src.i] : pos.indexOf(src.i) >= 0) && !isGiven(src.i);
  const snap = () => (fp ? box.slice() : pos.slice());
  function commit() { hist.push(lastSnap); if (hist.length > 200) hist.shift(); persist(); renderAll(); checkWin(); }
  let lastSnap = null;

  function placeInto(src, i) {
    if (done || celebrating) return;
    if (isGiven(i)) { nudge(i); setHint("That cookie was already in the box when the order came in, so it stays put.", true); return; }
    lastSnap = snap();
    if (fp) {
      if (src.from === "shelf") box[i] = slotKeys[src.j];
      else { if (src.i === i) return; const t = box[i]; box[i] = box[src.i]; box[src.i] = t; }
    } else {
      const occ = pos.indexOf(i);
      if (src.from === "shelf") { const k = slotKeys[src.j]; if (occ >= 0) pos[occ] = -1; pos[k] = i; }
      else { if (src.i === i) return; const k = pos.indexOf(src.i); if (occ >= 0) pos[occ] = src.i; pos[k] = i; }
    }
    const swapped = src.from === "cell" && (fp ? box[src.i] : pos.indexOf(src.i) >= 0);
    swapped ? SND.swap() : SND.place();
    flash(cellEls[i], "placed");
    if (swapped) flash(cellEls[src.i], "placed");
    commit();
  }
  function takeOut(i) {
    if (done || celebrating || isGiven(i)) return;
    lastSnap = snap();
    if (fp) { if (!box[i]) return; box[i] = null; }
    else { const k = pos.indexOf(i); if (k < 0) return; pos[k] = -1; const j = slotKeys.indexOf(k); if (j >= 0) flash($("shelf-items").children[j], "back"); }
    SND.back(); SND.buzz("select");   // a cookie back on the shelf
    commit();
  }
  const flash = (el, cls, ms = 400) => { if (!el || reduced()) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
  const nudge = (i) => { flash(cellEls[i], "nudge"); SND.boop(); };

  // tap a cookie to pick it up, then tap a spot; tap the shelf to put a picked box cookie back
  function renderSel() {
    cellEls.forEach((el, i) => el.classList.toggle("sel", !!sel && sel.from === "cell" && sel.i === i));
    $("shelf-items").querySelectorAll(".slot").forEach((el, j) => el.classList.toggle("sel", !!sel && sel.from === "shelf" && sel.j === j));
    // light up the clues about the picked cookie
    $("clues").querySelectorAll(".clue").forEach((li, c) => {
      let on = false;
      if (sel && !fp) { const k = sel.from === "shelf" ? slotKeys[sel.j] : pos.indexOf(sel.i); on = k >= 0 && E.cookieList(puz.clues[c]).includes(k); }
      li.classList.toggle("lit", on);
    });
  }
  function tap(src) {
    if (done || celebrating) return;
    if (src.from === "cell") {
      if (sel) { const s = sel; sel = null; if (s.from === "cell" && s.i === src.i) { renderSel(); return; } placeInto(s, src.i); renderSel(); return; }
      if (isGiven(src.i)) { nudge(src.i); setHint("That cookie was already in the box when the order came in, so it stays put.", true); return; }
      if (!hasCookie(src)) { setHint("Pick a cookie from the shelf first, then tap this spot.", false); return; }
      sel = src; SND.lift(); renderSel(); return;
    }
    // shelf
    if (sel && sel.from === "cell") { const i = sel.i; sel = null; takeOut(i); renderSel(); return; }
    if (!hasCookie(src)) return;
    sel = sel && sel.from === "shelf" && sel.j === src.j ? null : src;
    if (sel) SND.lift();
    renderSel();
  }

  // ---------- dragging (mouse, finger or pen) ----------
  let drag = null, suppressClick = false;
  const ghost = $("ghost");
  function srcOf(el) {
    const c = el.closest(".cell"); if (c) return { from: "cell", i: +c.dataset.i, el: c };
    const s = el.closest(".slot"); if (s) return { from: "shelf", j: +s.dataset.j, el: s };
    return null;
  }
  document.addEventListener("pointerdown", (e) => {
    // something we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if (drag && (e.pointerId === drag.id || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    suppressClick = false;
    if (e.button > 0 || done || celebrating) return;
    const src = srcOf(e.target); if (!src || !hasCookie(src)) return;
    drag = { src, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
  });
  document.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      drag.on = true; sel = null; renderSel();
      const key = drag.src.from === "shelf" ? (fp ? designOf(slotKeys[drag.src.j]) : puz.cookies[slotKeys[drag.src.j]]) : (fp ? designOf(box[drag.src.i]) : puz.cookies[pos.indexOf(drag.src.i)]);
      ghost.innerHTML = ART.cookie(key); ghost.classList.add("on");
      if (!fp || drag.src.from === "cell") drag.src.el.classList.add("lift");
      SND.lift();
    }
    e.preventDefault();
    ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px";
    const over = document.elementFromPoint(e.clientX, e.clientY);
    const c = over && over.closest(".cell");
    cellEls.forEach((el) => el.classList.toggle("hover", el === c));
    $("shelf").classList.toggle("hover", drag.src.from === "cell" && !!(over && over.closest("#shelf")));
  }, { passive: false });
  function endDrag(e, cancel) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag; drag = null;
    ghost.classList.remove("on");
    d.src.el.classList.remove("lift");
    cellEls.forEach((el) => el.classList.remove("hover"));
    $("shelf").classList.remove("hover");
    if (!d.on) return;
    suppressClick = true;   // the click that follows a drag isn't a tap (cleared by the next press)
    if (cancel) return;
    const over = document.elementFromPoint(e.clientX, e.clientY);
    const c = over && over.closest(".cell");
    if (c) placeInto(d.src, +c.dataset.i);
    else if (d.src.from === "cell") takeOut(d.src.i);   // dropped anywhere else: back to the shelf
  }
  document.addEventListener("pointerup", (e) => endDrag(e, false));
  document.addEventListener("pointercancel", (e) => endDrag(e, true));
  function dropStale() { if (drag) endDrag(null, true); }   // the cookie goes back where it came from
  // safety net: some phones (in the app) now and then never say the finger lifted, and the cookie stayed floating in the air.
  // With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener("touchend", (e) => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", (e) => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());
  document.addEventListener("click", (e) => {
    if (suppressClick) { e.preventDefault(); return; }
    const src = srcOf(e.target);
    if (src) { tap(src); return; }
    if (e.target.closest("#shelf") && sel && sel.from === "cell") { const i = sel.i; sel = null; takeOut(i); renderSel(); }
  });
  document.addEventListener("keydown", (e) => {
    suppressClick = false;
    if (e.key === "Escape" && sel) { sel = null; renderSel(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
    if ((e.key === "Delete" || e.key === "Backspace") && document.activeElement && document.activeElement.classList.contains("cell")) takeOut(+document.activeElement.dataset.i);
  });

  // ---------- buttons ----------
  function undo() {
    if (!hist.length || done || celebrating) return;
    const prev = hist.pop();
    if (fp) box = prev; else pos = prev;
    sel = null; SND.back(); SND.buzz("light"); persist(); renderAll();
  }
  $("undo-btn").addEventListener("click", undo);
  $("restart-btn").addEventListener("click", () => {
    if (done || celebrating) return;
    hist.push(snap());
    if (fp) box = box.map(() => null); else pos = pos.map((p, k) => (puz.givens[k] !== undefined ? puz.givens[k] : -1));
    sel = null; SND.back(); SND.buzz("light"); persist(); renderAll();
    setHint(fp ? "A fresh empty box. Undo brings your cookies back." : "Everything's back on the shelf. Undo brings it all back.", false);
  });
  // New (in the difficulty row): an order with cookies packed asks first in the house sheet
  function newOrder() {
    if (S.mode === "orders" && puz && !done && pos.some((p, i) => p >= 0 && puz.givens[i] === undefined)) firstTips.done(puz);   // an order left unfinished
    if (S.mode === "orders") S.order[S.diff]++;
    delete S.games[gameKey()];
    save(); loadGame(true);
  }
  $("new-btn").addEventListener("click", () => {
    if (celebrating) return;
    if (!fp && !done && pos.some((p, k) => p >= 0 && puz.givens[k] === undefined)) { $("newask").returnValue = ""; $("newask").showModal(); return; }
    newOrder();
  });
  $("newask").addEventListener("close", () => { if ($("newask").returnValue === "yes" && !celebrating) newOrder(); });
  $("newask").addEventListener("click", (e) => { if (e.target === $("newask")) $("newask").close(); });   // a tap around it keeps packing
  $("hint-btn").addEventListener("click", () => {
    if (done || celebrating) return;
    SND.hint();
    const F = cur();
    if (fp) return;   // Make your own has nothing to hint at
    hints++;
    // first, a cookie in the wrong spot; otherwise set one out
    const wrong = pos.findIndex((p, k) => p >= 0 && p !== puz.sol[k]);
    if (wrong >= 0) {
      const el = cellEls[pos[wrong]]; flash(el, "hint", 3100);
      setHint(`${F.name} thinks the ${cookieName(puz.cookies[wrong])} belongs somewhere else.`, true);
      persist(); return;
    }
    // a cookie the clues settle for sure, in the fewest rounds of logic (any shelf cookie if the logic can't say)
    let k = pos.findIndex((p) => p < 0);
    if (k < 0) return;
    if (E.logic) {
      const have = {};
      pos.forEach((p, j) => { if (p >= 0) have[j] = p; });
      for (let pass = 1, found = false; pass <= 12 && !found; pass++) {
        const { cand } = E.logic(G, puz.cookies.length, puz.clues, have, pass);
        for (let j = 0; j < cand.length; j++) if (pos[j] < 0 && cand[j] === 1 << puz.sol[j]) { k = j; found = true; break; }
      }
    }
    lastSnap = snap(); pos[k] = puz.sol[k];
    flash(cellEls[pos[k]], "placed"); flash(cellEls[pos[k]], "hint", 3100);
    setHint(`${F.name} points: the ${cookieName(puz.cookies[k])} goes ${G.cellName(pos[k])}.`, true);
    SND.place(); commit();
  });
  // ---------- Make your own: call a friend over to eat the box ----------
  let faceAt = null;
  function renderGive() { $("give-name").textContent = cur().name; }
  // the arrows bring a different friend to the counter, each with their own wish
  const turnGive = (d) => {
    if (done || celebrating || !fp) return;
    friend = (friend + d + FL.length) % FL.length; persist();
    showFriend(true); renderGive(); SND.call();
  };
  // the friend picker: every friend's face, name and favourite; tap one to call them over
  // the friend's head in the picker's round frame, framed the way the closet frames its own picker (js/visitors.js)
  const faceHtml = (F, size) => VISITORS.face(F, size);
  function openPals() {
    if (done || celebrating || !fp) return;
    $("pal-list").innerHTML = FL.map((F, i) => `<li><button class="pal${i === friend ? " here" : ""}" data-i="${i}" aria-pressed="${i === friend}">
      <span class="pal-face">${faceHtml(F, 52)}</span><b>${F.name}</b><small>loves ${wishOfF(F).text}</small></button></li>`).join("");
    $("pals").showModal();
    const here = $("pal-list").querySelector(".here"); if (here) here.focus({ preventScroll: true });
  }
  $("pal-list").addEventListener("click", (e) => {
    const b = e.target.closest(".pal"); if (!b) return;
    $("pals").close();
    const i = +b.dataset.i; if (i === friend) return;
    friend = i; persist(); showFriend(true); renderGive(); SND.call();
  });
  $("invite-btn").addEventListener("click", openPals);
  $("invite-ic").innerHTML = ART.HEART;
  $("friend").addEventListener("click", () => { if (fp) openPals(); });
  $("give-prev").addEventListener("click", () => turnGive(-1));
  $("give-next").addEventListener("click", () => turnGive(1));
  $("give-btn").addEventListener("click", () => { if (fp && !done && box.some(Boolean)) giveBox(); });

  const wait = (ms) => new Promise((r) => setTimeout(r, reduced() ? Math.min(ms, 250) : ms));
  // how long a friend takes to eat a whole box, on every box size (Jaime: the same length everywhere, never rushed)
  const EAT_MS = 1700;
  // which Make your own box is being eaten: a trip to another mode or box size mid-feast ends it there
  let giveTok = 0;
  async function giveBox() {
    const tok = giveTok, gone = () => tok !== giveTok;
    done = true; celebrating = true; sel = null; renderSel();
    S.freeServed++; persist(); renderAll(); setHint("");
    const F = cur(), W = wishOf();
    const met = box.some((d) => d && designOf(d)[W.by] === W.v);
    const hello = ["Wow, delicious!", "Thank you, I love them!", "For me? They look so yummy!", "Ooh, they look so good!", "Mmm, they smell amazing!"];
    say(`<b>${F.name}</b>: ${met ? W.yay + " Thank you!" : hello[(S.freeServed + friend) % hello.length]}`);
    SND.yum(); SND.buzz("light"); if (met) { setTimeout(() => SND.bow(), 260); heartBurst(); }
    $("friend").className = "friend" + (reduced() ? "" : met ? " wiggle big" : " wiggle");
    await wait(met ? 1200 : 850);
    if (gone()) return;
    $("friend").className = "friend bob";
    const bites = G.n > 6 ? 2 : 3;
    // eating the whole box takes the same time however many cookies are in it (EAT_MS)
    const eat = [...Array(G.n).keys()].filter((i) => cellEls[i].querySelector("svg.ck") && box[i]), per = EAT_MS / Math.max(1, eat.length);
    for (const i of eat) {
      const ck = cellEls[i].querySelector("svg.ck");
      const d = designOf(box[i]);
      for (let j = 0; j < bites; j++) { bite(ck, d, j); SND.chomp(); await wait(per * 0.76 / bites); if (gone()) return; }
      ck.classList.add("gone"); crumbBurst(ck.getBoundingClientRect(), d, 0.5, 0.5, 40);
      await wait(per * 0.24);
      if (gone()) return;
    }
    faceCrumbs();
    const after = ["Mmm, every last crumb!", "That was the best box ever!", "Oops, I ate them all!", "So good! Thank you!"];
    say(`<b>${F.name}</b>: ${after[(S.freeServed + friend) % after.length]}`);
    SND.yum();
    await wait(1500);
    if (gone()) return;
    showRibbon(F, met);
  }
  // little hearts floating up from a happy friend
  function heartBurst() {
    if (reduced()) return;
    const r = $("friend").getBoundingClientRect(), layer = $("crumbs");
    for (let i = 0; i < 7; i++) {
      const h = document.createElement("b"); h.className = "luv"; h.innerHTML = ART.HEART;
      const x = r.left + r.width * (0.2 + Math.random() * 0.6), y = r.top + r.height * 0.4;
      h.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px`;
      layer.appendChild(h);
      const dx = (Math.random() - 0.5) * 70, up = 60 + Math.random() * 50;
      h.animate([
        { transform: "translate(-50%, -50%) scale(.3)", opacity: 0 },
        { transform: `translate(-50%, -50%) translate(${(dx * 0.4).toFixed(0)}px, ${(-up * 0.4).toFixed(0)}px) scale(1)`, opacity: 1, offset: 0.3 },
        { transform: `translate(-50%, -50%) translate(${dx.toFixed(0)}px, ${(-up).toFixed(0)}px) scale(.9)`, opacity: 0 },
      ], { duration: 1100 + Math.random() * 500, delay: i * 90, easing: "ease-out", fill: "backwards" }).onfinish = () => h.remove();
    }
  }
  // a bite out of a cookie: one big round bite with two little tooth scallops beside it
  const BITE_AT = [-0.7, 2.6, 1.1];
  function bite(ck, d, j) {
    const r = ck.getBoundingClientRect(), size = r.width, th = BITE_AT[j % 3];
    const circ = (ang, dist, rad) => ({ x: 50 + Math.cos(ang) * dist, y: 50 + Math.sin(ang) * dist, r: rad * size });
    const cuts = [circ(th, 47, 0.2), circ(th - 0.46, 41, 0.1), circ(th + 0.46, 41, 0.1)];
    ck._bites = (ck._bites || []).concat(cuts.map((c) => `radial-gradient(circle at ${c.x.toFixed(1)}% ${c.y.toFixed(1)}%, transparent ${c.r.toFixed(1)}px, #000 ${(c.r + 0.8).toFixed(1)}px)`));
    const img = ck._bites.join(", ");
    ck.style.webkitMaskImage = ck.style.maskImage = img;
    ck.style.webkitMaskComposite = "source-in"; ck.style.maskComposite = "intersect";
    ck.classList.remove("chomp"); void ck.getBoundingClientRect(); ck.classList.add("chomp");
    crumbBurst(r, d, cuts[0].x / 100, cuts[0].y / 100, 30);
  }
  const CRUMB = { sprinkle: ["#ff9fbf", "#8fd0ff", "#ffe07a", "#9fe0a8"], chocDip: ["#7a4a2e"], chocStripe: ["#7a4a2e", "#ffadc9"], pinkLace: ["#ffadc9"] };
  // crumbs fly out in an arc, land on the table at the foot of the box, bounce, and roll to a stop.
  // A few stay behind as a happy mess until the next box.
  function crumbBurst(r, d, fx, fy, count) {
    if (reduced()) return;
    const layer = $("crumbs"), x0 = r.left + r.width * fx, y0 = r.top + r.height * fy;
    const floor = $("box").getBoundingClientRect().bottom - 3;
    const fin = CRUMB[d.f] || ["#f3c98f"];
    // keep phones smooth: never more than 320 crumbs in the air at once
    count = Math.min(count, 320 - layer.children.length);
    for (let i = 0; i < count; i++) {
      const c = document.createElement("i"), sz = 3.5 + Math.random() * 6;
      const col = Math.random() < 0.55 ? (Math.random() < 0.5 ? "#f3c98f" : "#e8b877") : fin[Math.floor(Math.random() * fin.length)];
      c.style.cssText = `left:${x0.toFixed(1)}px;top:${y0.toFixed(1)}px;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;background:${col}`;
      layer.appendChild(c);
      // a little physics: throw, fall, bounce twice, slide to a stop
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.6 + (fx - 0.5) * 0.8, sp = 160 + Math.random() * 300;
      let vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp - 60, x = 0, y = 0, rot = 0, bounces = 0;
      const vr = (Math.random() - 0.5) * 1400, g = 1500, dt = 0.03, frames = [], fy0 = floor - y0 - sz / 2;
      for (let t = 0; t < 2.2 && bounces < 3; t += dt) {
        vy += g * dt; x += vx * dt; y += vy * dt; rot += vr * dt * (bounces ? 0.4 : 1);
        if (y > fy0 && vy > 0) { y = fy0; vy *= -(0.42 - bounces * 0.1); vx *= 0.6; bounces++; }
        frames.push({ transform: `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(0)}deg)` });
      }
      for (let k = 0; k < 5; k++) { x += vx * dt * (1 - k / 5); frames.push({ transform: `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(0)}deg)` }); }
      const stay = Math.random() < 0.11;
      if (!stay) frames.push({ ...frames[frames.length - 1], opacity: 0 });
      const anim = c.animate(frames, { duration: frames.length * dt * 1000 + (stay ? 0 : 500), easing: "linear", fill: "forwards" });
      anim.onfinish = () => {
        if (!stay || $("mess").children.length >= 24) { c.remove(); return; }
        // keep it as part of the mess, pinned to the box so it scrolls with the page; one that rolled off the side
        // of the screen goes (kept there, it would make the whole page wider on a phone and push the card off)
        const wrap = $("mess"), wr = wrap.getBoundingClientRect(), cr = c.getBoundingClientRect();
        if (cr.left < 2 || cr.right > document.documentElement.clientWidth - 2) { c.remove(); return; }
        const keep = document.createElement("i");
        keep.style.cssText = c.style.cssText + `;left:${(cr.left + cr.width / 2 - wr.left).toFixed(1)}px;top:${(cr.top + cr.height / 2 - wr.top).toFixed(1)}px;transform:translate(-50%, -50%) rotate(${rot.toFixed(0)}deg)`;
        wrap.appendChild(keep); c.remove();
      };
    }
  }
  // crumbs left on the friend's face, around the mouth
  function faceCrumbs() {
    if (!faceAt) return;
    const { w, h, mx, my, u } = faceAt;
    const dots = [[-7, 1, 2.1, "#f3c98f"], [6.5, 2, 1.8, "#f3c98f"], [-2, 5.5, 1.5, "#7a4a2e"], [9, -3, 1.4, "#ffadc9"], [-10, -4, 1.3, "#f3c98f"]];
    const g = dots.map(([dx, dy, rr, col]) => `<circle cx="${(mx + dx * u).toFixed(1)}" cy="${(my + dy * u).toFixed(1)}" r="${(rr * u).toFixed(1)}" fill="${col}" stroke="#7a4e32" stroke-width="${(0.9 * u).toFixed(2)}"/>`).join("");
    const el = document.createElement("div"); el.className = "face-crumbs";
    el.innerHTML = `<svg viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" aria-hidden="true">${g}</svg>`;
    $("friend").appendChild(el);
  }

  // ---------- the win ----------
  function checkWin() {
    if (fp || done) return;
    if (!pos.every((p) => p >= 0)) return;
    if (!puz.clues.every((cl) => E.holds(G, cl, pos))) {
      const F = cur();
      if (S.opts.mistakes) setHint(`The box is full, but ${F.name}'s card isn't all ticked yet. Swap some cookies around.`, true);
      else setHint(`The box is full, but something on ${F.name}'s card isn't true yet.`, true);
      return;
    }
    win();
  }
  function win() {
    done = true; celebrating = true; sel = null; renderSel();
    S.served[S.diff]++;
    firstTips.done(puz);
    { const t = clock.stop(), b = S.bestTimes[S.diff]; if (!b || t < b) S.bestTimes[S.diff] = t; clock.best = S.bestTimes[S.diff]; }
    persist(); renderAll();
    const F = cur();
    SND.win();
    $("box").classList.add("closed");
    // the lid lands (lidDown, .45s) and the bow pops on (bowPop starts at .7s), as in css/style.css; with
    // reduced motion nothing moves, so one soft tap on the waltz's second bar instead
    if (reduced()) SND.buzz("light", 0.51); else { SND.buzz("medium", 0.45); SND.buzz("light", 0.7); SND.lid(0.45); SND.bow(0.8); }   // and the lid's soft "tup" and the bow's pop, to hear
    const thank = () => {
      $("friend").className = "friend" + (reduced() ? "" : " wiggle");
      const thanks = ["Thank you! It's perfect!", "Oh, it's just right. Thank you!", "Look at that bow! Thank you so much!", "My favourite box ever!"];
      say(`<b>${F.name}</b>: ${thanks[(friend + G.n) % thanks.length]}`);
    };
    setHint("");
    // reduced motion: the card after a moment, unless the order was left (or changed) in that moment
    if (reduced()) { thank(); const rt = ++winTok; setTimeout(() => { if (rt === winTok) showRibbon(F); }, 200); return; }
    // the lid shuts and the bow pops (CSS), then the friend can't wait: off comes the lid and they gobble
    // the lot, bite by bite at Make your own's pace and with its munching (Jaime), then the card.
    // A tap or key anywhere skips to the card.
    heartStream();
    const tok = ++winTok;
    winShow([
      [650, thank],
      [1600, () => { stopHearts(); const w = ["I can't wait!", "Ooh, I can't wait!", "I have to try one right now!"];
        say(`<b>${F.name}</b>: ${w[(friend + G.n) % w.length]}`); SND.yum(); $("friend").className = "friend wiggle big"; }],
      [2300, () => gobble(F, tok)],
      [60000, () => {}],                                // keeps the tap-to-skip on while they eat (gobble ends it)
    ], () => { winTok++; stopHearts(); $("box").classList.add("settled"); thank(); showRibbon(F); });
  }
  // which win show is running: a skip or a new box ends a gobble where it is
  let winTok = 0;
  async function gobble(F, tok) {
    const gone = () => tok !== winTok;
    $("box").classList.add("open");
    await wait(320);
    if (gone()) return;
    $("friend").className = "friend bob";
    const bites = G.n > 6 ? 2 : 3;                      // the same as Make your own
    // eating the whole box takes the same time on every box size (EAT_MS): a bigger box is eaten a little faster
    const eat = [...Array(G.n).keys()].filter((i) => cellEls[i].querySelector("svg.ck") && pos.indexOf(i) >= 0), per = EAT_MS / Math.max(1, eat.length);
    for (const i of eat) {
      const ck = cellEls[i].querySelector("svg.ck"), d = puz.cookies[pos.indexOf(i)];
      for (let j = 0; j < bites; j++) { bite(ck, d, j); SND.chomp(); await wait(per * 0.76 / bites); if (gone()) return; }
      ck.classList.add("gone"); crumbBurst(ck.getBoundingClientRect(), d, 0.5, 0.5, 40);
      await wait(per * 0.24);
      if (gone()) return;
    }
    faceCrumbs();
    say(`<b>${F.name}</b>: Oops, I ate them all!`);
    SND.yum();
    await wait(1100);
    if (gone()) return;
    endShow(); showRibbon(F);
  }
  // Admire it: the box as you packed it again (the crumbs stay)
  function unbite() {
    document.querySelectorAll("#box svg.ck").forEach((ck) => {
      ck.classList.remove("gone", "chomp"); ck._bites = null;
      ck.style.webkitMaskImage = ck.style.maskImage = ""; ck.style.webkitMaskComposite = ck.style.maskComposite = "";
    });
  }
  // the friend who ordered the box is so happy: a soft stream of hearts rises from them, swaying,
  // up past the top of the screen
  let luvTimers = [];
  const LUV = ["#ffadc9", "#f08aa6", "#ff9fbf"];
  function heartStream() {
    stopHearts();
    if (reduced()) return;
    for (let i = 0; i < 13; i++) luvTimers.push(setTimeout(() => {
      const fr = $("friend").getBoundingClientRect(), layer = $("crumbs");
      if (!fr.width) return;
      const h = document.createElement("b"); h.className = "luv rise";
      h.innerHTML = ART.HEART.replace("#ffadc9", LUV[i % LUV.length]);
      const sz = 22 + Math.random() * 10, x = fr.left + fr.width * (0.25 + Math.random() * 0.5), y = fr.top + fr.height * 0.35;
      h.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${sz.toFixed(0)}px;height:${sz.toFixed(0)}px`;
      layer.appendChild(h);
      if (y + sz + 10 <= 0) { h.remove(); return; }   // the friend has scrolled off the top: nowhere to rise to
      const up = y + sz + 10, sway = 9 + Math.random() * 9, dir = Math.random() < 0.5 ? -1 : 1, drift = (Math.random() - 0.5) * 40;
      const frames = [];
      for (let k = 0; k <= 8; k++) {
        const f = k / 8, sx = dir * sway * Math.sin(f * Math.PI * 3) + drift * f, sy = -up * f;
        frames.push({ transform: `translate(-50%, -50%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) rotate(${(dir * 10 * Math.cos(f * Math.PI * 3)).toFixed(1)}deg) scale(${k ? 1 : 0.4})`, offset: k ? f : 0 });
      }
      frames.splice(1, 0, { transform: frames[0].transform.replace("scale(0.4)", "scale(1)"), offset: 0.04 });
      h.animate(frames, { duration: up / (95 + Math.random() * 25) * 1000, easing: "linear", fill: "forwards" }).onfinish = () => h.remove();
    }, 250 + i * 210));
  }
  function stopHearts() {
    luvTimers.forEach(clearTimeout); luvTimers = [];
    document.querySelectorAll("#crumbs b.luv.rise").forEach((h) => h.remove());
  }
  // a show before the card: timed steps. After a 1.2 s grace (so the tap that placed the last cookie never skips it)
  // a small "Tap to skip" chip shows, and a pointerdown, Enter, Space or Escape runs skip() at once and eats the click after it
  let show = null;
  const GRACE = 1200;
  function winShow(steps, skip) {
    endShow();
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
    const timers = steps.map(([ms, fn], k) => setTimeout(() => { if (k === steps.length - 1) endShow(); fn(); }, ms));
    timers.push(setTimeout(() => { chip.hidden = false; }, GRACE));
    const onSkip = (e) => {
      if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
      if (performance.now() - t0 < GRACE) return;
      e.preventDefault(); e.stopPropagation();
      if (e.type === "pointerdown") {
        const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); removeEventListener("click", eat, true); };
        addEventListener("click", eat, true);
        setTimeout(() => removeEventListener("click", eat, true), 600);
      }
      endShow(); skip();
    };
    show = { timers, onSkip, chip };
    addEventListener("pointerdown", onSkip, true);
    addEventListener("keydown", onSkip, true);
  }
  function endShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout); show.chip.remove();
    removeEventListener("pointerdown", show.onSkip, true);
    removeEventListener("keydown", show.onSkip, true);
    show = null;
  }
  function showRibbon(F, met) {
    celebrating = false;
    SND.buzz("success");   // the very end of the show
    const Wh = fp && F.cid && VISITORS.whole(F.cid), L = !Wh && VISITORS.look(F.id, F.name);
    $("r-art").innerHTML = `<img src="${Wh ? Wh.src : L ? L.src : `img/friends/${F.id}.png`}" alt="">`;
    $("r-title").textContent = fp ? "All gone!" : "Order packed!";
    $("admire-btn").hidden = !!fp;
    if (fp) $("next-btn").textContent = $("back-btn").textContent = "Make another";
    const n = fp ? S.freeServed : S.served[S.diff];
    $("r-sub").textContent = fp ? `${F.name} ate every cookie${met ? " and " + wishOf().loved : ""}. ${n} ${n === 1 ? "box" : "boxes"} shared.`
      : `${F.name} loves it. ${n} ${DIFF_NAME[S.diff].toLowerCase()} ${n === 1 ? "order" : "orders"} packed${hints ? `, with ${hints} ${hints === 1 ? "hint" : "hints"}` : ""}.`;
    if (fp) HOUSE_CLOCK.bestLine($("r-best"), null, null); else clock.bestLine($("r-best"));   // the house "New best time!" line (orders only)
    const r = $("box").getBoundingClientRect();
    $("ribbon").style.setProperty("--rx", Math.round(r.left + r.width / 2) + "px");
    $("ribbon").style.setProperty("--ry", Math.round(Math.min(innerHeight - 90, Math.max(90, r.top + r.height / 2))) + "px");
    $("ribbon").classList.add("show"); cardAt = performance.now();
    $("next-btn").focus({ preventScroll: true });
    $("friend").className = "friend bob";
  }
  function hideRibbon() { $("ribbon").classList.remove("show"); $("back-btn").classList.remove("show"); }
  function showAdmire() { $("back-btn").classList.add("show"); }
  // Admire it: the lid opens again so you can look at your box
  $("admire-btn").addEventListener("click", () => { $("ribbon").classList.remove("show"); winTok++; unbite(); $("box").classList.remove("closed", "open"); showAdmire(); setHint("Take a look! Every clue is ticked.", false); });
  // a tap around the win card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it did.
  // A tap in the card's first moment is ignored, so the tap that skipped the show never closes the card it brought.
  let cardAt = 0;
  document.addEventListener("click", (e) => {
    if (!$("ribbon").classList.contains("show") || $("admire-btn").hidden || performance.now() - cardAt < 400) return;
    if (e.target.closest("#ribbon, button, a, input, select, label, dialog")) return;
    $("admire-btn").click();
  });
  function next() {
    hideRibbon();
    if (S.mode === "orders") S.order[S.diff]++;
    delete S.games[gameKey()]; save(); loadGame(true);
  }
  $("next-btn").addEventListener("click", next);
  $("back-btn").addEventListener("click", next);

  // ---------- dialogs ----------
  function fillHelp() {
    const ck = (s, f) => ART.cookie({ s, f });
    $("demo").innerHTML = `<div class="dbox">${ART.DOILY}${ART.DOILY}${ART.DOILY}</div><div class="dshelf"></div><div class="dck">${ck("heart", "sprinkle")}</div>`;
    $("rule-1").innerHTML = ART.SIGN.left;
    $("rule-2").innerHTML = ART.status.ok + ART.status.bad;
    $("rule-3").innerHTML = ART.BOXICON.replace("<svg ", '<svg style="width:36px;height:36px" ');
    $("rule-4").innerHTML = ck("round", "chocChip");
  }
  $("help-btn").addEventListener("click", () => { fillHelp(); $("help").showModal(); $("help").scrollTop = 0; });
  $("help").addEventListener("click", () => $("help").close());   // a tap anywhere, on the sheet or around it, closes it
  $("help").addEventListener("close", () => { if (!S.seenHelp) { S.seenHelp = true; save(); } });
  HOUSE_CLOCK.mountSwitch($("settings"), $("settings").querySelector("form"));   // "Show the clock", one switch for the whole arcade (above Done)
  $("settings-btn").addEventListener("click", () => { $("opt-mistakes").checked = S.opts.mistakes; $("opt-sound").checked = S.opts.sound; $("settings").showModal(); });
  $("opt-sound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); });
  $("opt-mistakes").addEventListener("change", (e) => { S.opts.mistakes = e.target.checked; save(); builtFor = null; renderAll(true); });

  // ---------- start ----------
  // start where they left off
  loadGame(false);
  // closet outfits arrive a moment after the page: dress whoever is at the counter (crumbs and all stay put)
  VISITORS.ready.then(() => { if (S.mode !== "free" && VISITORS.look(cur().id, cur().name)) placeFriend(); });
  // Make your own: the whole cast arrives (or doesn't), and the friend at the counter is the same one, drawn whole
  function askCast() {
    if (castAsked) return; castAsked = true;
    VISITORS.cast().then((L) => {
      const was = waitingFor || (S.mode === "free" ? cur().cid : null); waitingFor = null;
      if (L) {
        FL = L.map((c) => { const F = FR.find((f) => cidOf(f) === c.cid); return Object.assign({}, F || {}, { cid: c.cid, name: c.name }); });
        OL = OL.concat(L.filter((c) => !OL.some((F) => F.cid === c.cid)).map((c) => ({ cid: c.cid, name: c.name, peek: true })));
      }
      castIn = true;   // no drawings: the friends with pictures, peeking as before
      if (S.mode === "free") { const i = FL.findIndex((F) => F.cid === was); friend = i >= 0 ? i : 0; persist(); showFriend(false); renderGive(); }
      else if (ordWait) { const i = OL.findIndex((F) => F.cid === ordWait); ordWait = null; friend = i >= 0 ? i : 0; persist(); showFriend(false); }
    });
  }
  VISITORS.regulars($("regulars"), FR);   // the favourites pinned on the closet's Photo wall, on a string
  const startHelp = () => { if (!S.seenHelp) { fillHelp(); $("help").showModal(); $("help").scrollTop = 0; } };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitBox(); startHelp(); }); else startHelp();
  // test hook for the automated checks (tools/): read-only peek at the game
  window.__cookieBox = { get puz() { return puz; }, get pos() { return pos; }, get fp() { return fp; }, get box() { return box; }, placeInto, takeOut, get statuses() { return statuses; }, get done() { return done; },
    reset(state) { frozen = true; localStorage.setItem(KEY, JSON.stringify(state || {})); location.reload(); } };
})();
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());
