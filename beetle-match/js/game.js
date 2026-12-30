/* Beetle Match: the game. Pictures in art.js (the beetles and hiding spots from img/beetles.json), the win show in
   wins.js, sounds in sound.js, friends from the Dress-Up Closet (../dress-up/js/visit.js; friends.js stands in). */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // the patches: pairs, and the grid (long side x short side; turned to suit the screen)
  const SIZES = {
    s: { pairs: 6, a: 4, b: 3, name: "Little patch" },
    m: { pairs: 8, a: 4, b: 4, name: "Garden bed" },
    l: { pairs: 10, a: 5, b: 4, name: "Meadow" },
    xl: { pairs: 15, a: 6, b: 5, name: "Big woods" },
  };
  const SCUTTLE_AFTER = 3;
  // the hiding spots: ONE kind of cover per game (Jaime: mixed covers are too busy), taking turns game by game.
  // To try mixed covers instead, set COVERS_MIXED = true (each spot then gets any cover).
  const COVER_TURNS = ["rock", "mushroom", "log", "leaf"], COVERS_MIXED = false;
  function coverFor(n) {
    const have = ART.covers(), turns = COVER_TURNS.filter((c) => have.includes(c)), list = turns.length ? turns : have;
    if (COVERS_MIXED) return () => pick(have);
    const one = list[n % list.length];
    return () => one;
  }   // in Scuttle, every third miss two hiding spots swap places

  // ---------------- saved things (a damaged save never stops the game) ----------------
  const KEY = "beetlematch.v1", ID = /^[a-z][a-z0-9-]{0,23}$/, BID = /^[a-z0-9][a-z0-9-]{0,39}$/;
  const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!isObj(s)) s = {};
    const out = { opts: { sound: true }, seenHelp: !!s.seenHelp, friend: "surprise", last: null, play: "solo", mode: "scuttle", modePicked: false, size: "m",
      found: [], fresh: [], game: null, style: null, coverN: 0 };
    if (isObj(s.opts) && typeof s.opts.sound === "boolean") out.opts.sound = s.opts.sound;
    if (typeof s.friend === "string" && (s.friend === "surprise" || ID.test(s.friend))) out.friend = s.friend;
    if (typeof s.last === "string" && ID.test(s.last)) out.last = s.last;
    if (["solo", "duo"].includes(s.play)) out.play = s.play;
    // Scuttle is the way to play; Classic only if the player chose it themselves (older saves stored "classic" untouched)
    out.modePicked = s.modePicked === true;
    if (out.modePicked && ["classic", "scuttle"].includes(s.mode)) out.mode = s.mode;
    if (SIZES[s.size]) out.size = s.size;
    if (Array.isArray(s.found)) out.found = [...new Set(s.found.filter((b) => typeof b === "string" && BID.test(b)))].slice(0, 200);
    if (Array.isArray(s.fresh)) out.fresh = s.fresh.filter((b) => out.found.includes(b));
    if (STYLES.some((x) => x.id === s.style)) out.style = s.style;
    if (Number.isInteger(s.coverN) && s.coverN >= 0) out.coverN = s.coverN % 1000;
    if (goodGame(s.game) && !untouched(s.game)) out.game = s.game;
    return out;
  }
  function goodGame(g) {
    if (!isObj(g) || !SIZES[g.size] || !["classic", "scuttle"].includes(g.mode) || !["solo", "duo"].includes(g.play) || typeof g.friend !== "string" || !ID.test(g.friend)) return false;
    const n = SIZES[g.size].pairs * 2;
    if (!Array.isArray(g.cards) || g.cards.length !== n) return false;
    if (!g.cards.every((c) => isObj(c) && typeof c.b === "string" && BID.test(c.b) && typeof c.cv === "string" && BID.test(c.cv) && [0, 1, 2].includes(c.by) && typeof c.seen === "boolean")) return false;
    if (!Array.isArray(g.slots) || g.slots.length !== n || new Set(g.slots).size !== n || !g.slots.every((k) => Number.isInteger(k) && k >= 0 && k < n)) return false;
    return ["moves", "misses"].every((k) => Number.isInteger(g[k]) && g[k] >= 0) && Array.isArray(g.mem);
  }
  // a game nobody has peeked in yet isn't worth a Carry on
  const untouched = (g) => g.moves === 0 && !g.cards.some((c) => c.by || c.seen);
  // the friend's ways of playing: a sharp memory, an ordinary one, a dreamy one. Never named in the game.
  const STYLES = [{ id: "sharp", keep: 0.8 }, { id: "steady", keep: 0.5 }, { id: "dreamy", keep: 0.25 }];
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on without saving */ } };
  SND.set(S.opts.sound);

  // ---------------- the friends: the closet's whole cast, in their closet outfits (as in Snug Lunch) ----------------
  const BAKED = [{ id: "capy", name: "Capy" }, { id: "pip", name: "Pip" }, { id: "gator", name: "Pickle" }];
  let CAST = BAKED.slice();
  const nameOf = (id) => (CAST.find((f) => f.id === id) || BAKED.find((f) => f.id === id) || { name: "Your friend" }).name;
  const art = {}, headArt = {};
  const friendSvg = (id) => art[id] || (window.FRIEND_ART || {})[id] || "";
  const FACE = { hazel: [100, 101, 180], skunky: [100, 101, 180], lion: [100, 106, 198], rosie: [100, 146, 196], cheese: [100, 110, 184] };
  const headBox = (id) => { const [cx, cy, n] = FACE[id] || [100, 104, 176]; return `${cx - n / 2} ${cy - n / 2} ${n} ${n}`; };
  // a full drawing is framed by painting it once and reading its pixels, so hats and tails are never cut off
  const FRAME = [-20, -40, 240, 290], fits = new Map(), measuring = new Set();
  function measure(svg) {
    if (!svg || fits.has(svg) || measuring.has(svg)) return;
    measuring.add(svg);
    const K = 1, X0 = -100, Y0 = -120, VW = 400, VH = 450;
    const big = svg.replace(/<svg\b([^>]*?)\sviewBox="[^"]*"/, `<svg$1 viewBox="${X0} ${Y0} ${VW} ${VH}" width="${VW * K}" height="${VH * K}"`);
    const img = new Image();
    img.onload = () => {
      measuring.delete(svg);
      try {
        const c = document.createElement("canvas"); c.width = VW * K; c.height = VH * K;
        const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let py = 0; py < c.height; py++) for (let px = 0; px < c.width; px++) {
          if (d[(py * c.width + px) * 4 + 3] < 24) continue;
          const x = X0 + px / K, y = Y0 + py / K;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
        const pad = 4;
        x0 = Math.min(FRAME[0], x0 - pad); x1 = Math.max(FRAME[0] + FRAME[2], x1 + pad); y0 = Math.min(FRAME[1], y0 - pad); y1 = Math.max(FRAME[1] + FRAME[3], y1 + pad);
        const half = Math.max(100 - x0, x1 - 100), w = Math.max(half * 2, (y1 - y0) * FRAME[2] / FRAME[3]), h = w * FRAME[3] / FRAME[2];
        fits.set(svg, { full: `${100 - w / 2} ${y1 - h} ${w} ${h}` });
      } catch (e) { fits.set(svg, null); }
      redrawFriends();
    };
    img.onerror = () => { measuring.delete(svg); fits.set(svg, null); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(big);
  }
  let idN = 0;
  const fresh = (svg) => { const tag = "_g" + (++idN); return svg.replace(/(\bid="|url\(#|href="#)([\w-]+)/g, (m, a, b) => a + b + tag); };
  const framed = (svg, box) => fresh(box ? svg.replace(/(<svg\b[^>]*?\sviewBox=")[^"]*"/, `$1${box}"`) : svg);
  const portraits = new Map();
  // the head frame is the closet's own portrait() frame (every friend picker in the arcade uses it)
  const headSvg = (id) => { const svg = headArt[id] || friendSvg(id); return svg ? framed(svg, portraits.get(svg) || headBox(id)) : ""; };
  const fullSvg = (id) => { const svg = friendSvg(id), f = fits.get(svg); if (f === undefined) measure(svg); return svg ? framed(svg, f ? f.full : null) : ""; };
  function savedHand(k) { try { const w = JSON.parse(localStorage.getItem("cozy.wardrobe") || "null"); return !!(isObj(w) && isObj(w[k]) && w[k].hand && w[k].hand !== "none"); } catch (e) { return false; } }
  // the closet reads the saved outfit, so draw once with empty paws, then put the save back as it was
  function drawWith(V, k, patch) {
    let raw = null; try { raw = localStorage.getItem("cozy.wardrobe"); let w = null; try { w = JSON.parse(raw); } catch (e) { w = null; }
      if (!isObj(w)) w = { v: 2 };
      w[k] = Object.assign({}, isObj(w[k]) ? w[k] : {}, patch); localStorage.setItem("cozy.wardrobe", JSON.stringify(w)); return V.drawFriend(k);
    } catch (e) { return null; } finally { try { if (raw !== null) localStorage.setItem("cozy.wardrobe", raw); else localStorage.removeItem("cozy.wardrobe"); } catch (e) { /* private mode */ } }
  }
  // In this game only, every friend wears a leaf on their head (Jaime, 2026-12-24: "we're turning over leaves to look
  // for the bugs"). The closet's own three leaf pieces, one fixed pick a friend, at that friend's own head placing.
  // A hat the player chose in the closet stays: the leaf only goes on an empty head (Capy's everyday yuzu counts as empty).
  const LEAVES = ["leaf2", "leaf", "leafhat"];
  const LEAF = { mabel: "leaf2", tumble: "leaf2", capy: "leaf", baba: "leafhat", skunky: "leaf2", leelee: "leaf", jingles: "leafhat", daisy: "leaf2", snowball: "leafhat",
    hazel: "leaf2", lion: "leaf", pepper: "leafhat", lenteja: "leaf", pip: "leaf2", luigi: "leafhat", cheese: "leaf", gator: "leaf2", camel: "leaf", rosie: "leaf2", snowpig: "leaf2", blueberry: "leaf" };
  const HEAD_SLOT = { capy: "fruit", lion: "style" };   // the closet's name for each friend's head piece ("head" for the rest)
  const plain = (svg) => String(svg || "").replace(/\bv[0-9a-z]+_/g, "").replace(/\bvnk[0-9a-z]*/g, "");   // a drawing without its per-call ids, to compare two
  function leafFor(V, k) {
    try {
      const slot = HEAD_SLOT[k] || "head"; let w = null; try { w = JSON.parse(localStorage.getItem("cozy.wardrobe") || "null"); } catch (e) { w = null; }
      const worn = isObj(w) && isObj(w[k]) ? w[k][slot] : null;
      if (typeof worn === "string" && worn !== "none") return null;   // their own choice of hat
      let n = 0; for (const c of k) n = (n * 31 + c.charCodeAt(0)) % 997;
      const first = LEAF[k] || LEAVES[n % LEAVES.length], none = plain(drawWith(V, k, { [slot]: "none" }));
      // a piece this friend can't wear draws nothing new (the leaf hat on Pickle, the little leaf on Rosie): try the next
      for (const id of [first].concat(LEAVES.filter((x) => x !== first))) { const d = drawWith(V, k, { [slot]: id }); if (d && plain(d) !== none) return { [slot]: id }; }
    } catch (e) { /* no leaf */ }
    return null;
  }
  (function closet() {
    const s = document.createElement("script"); s.async = true; s.src = "../dress-up/js/visit.js";
    s.onload = () => {
      const V = window.COZY_VISIT; if (!V || !V.ready) return;
      V.ready.then(() => {
        const list = (V.friends() || []).filter((f) => f && ID.test(f.id) && f.name);
        for (const f of list) {
          // what a paw holds comes from the player's own closet choice only (no other game's props)
          const chose = savedHand(f.id), leaf = leafFor(V, f.id), bare = Object.assign({ hand: "none" }, leaf);
          const svg = (chose ? (leaf ? drawWith(V, f.id, leaf) : V.drawFriend(f.id)) : drawWith(V, f.id, bare)) || V.drawFriend(f.id);
          if (!svg) continue;
          art[f.id] = svg; headArt[f.id] = (chose && drawWith(V, f.id, bare)) || svg;
          const hs = headArt[f.id];
          if (typeof V.portrait === "function") V.portrait(f.id, hs).then((vb) => { if (typeof vb === "string" && /^[\d.\s-]+$/.test(vb)) { portraits.set(hs, vb); redrawFriends(); } }).catch(() => {});
        }
        const got = list.filter((f) => art[f.id]);
        if (!got.length) return;
        CAST = got;
        redrawFriends(); if ($("pals").open) drawPals();
      }).catch(() => {});
    };
    document.head.appendChild(s);
  })();
  function redrawFriends() {
    if (!$("menu").hidden) drawPanel();
    if (G) { $("who").innerHTML = headSvg(G.friend); drawScore(); }
    if (!$("endCard").hidden && G) $("endArt").innerHTML = headSvg(G.friend);
    document.querySelectorAll(".pal-card").forEach((b) => { b.querySelector(".head").innerHTML = headSvg(b.dataset.k); });
  }
  function chooseFriend() {
    if (S.friend !== "surprise" && (CAST.some((f) => f.id === S.friend) || BAKED.some((f) => f.id === S.friend))) return S.friend;
    const pool = CAST.filter((f) => f.id !== S.last);
    return pick(pool.length ? pool : CAST).id;
  }

  // ---------------- the page furniture ----------------
  $("orn").innerHTML = ART.ornament();
  $("favicon").href = ART.favicon();
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------- the menu ----------------
  function drawPanel() {
    const sur = S.friend === "surprise", id = sur ? null : S.friend;
    $("panelPal").innerHTML = sur ? `<div class="surprise-art">${HOUSE_ICONS.svg("dice")}</div>` : fullSvg(id);
    $("forName").textContent = sur ? "a surprise friend" : nameOf(id);
    $("panelSay").textContent = sur ? "A different friend comes along each game. Who will it be?" :
      pick(["Let's go beetle spotting! I'll look under the leaves.", "I love beetles! Can we play together?", "I wonder who's hiding under that rock..."]);
    $("surpriseBtn").setAttribute("aria-pressed", String(sur));
    $("panel").hidden = S.play !== "duo";   // a friend only comes along to play: Just me is just you and the beetles
  }
  function chips(el, list, cur) { el.innerHTML = list.map(([v, label]) => `<button class="chip" role="radio" data-v="${v}" aria-checked="${cur === v}">${label}</button>`).join(""); }
  function drawMenu() {
    drawPanel();
    if (S.game && untouched(S.game)) { S.game = null; save(); }
    $("contBtn").hidden = !S.game;
    if (S.game) $("contBtn").textContent = `Carry on: ${SIZES[S.game.size].name}${S.game.play === "duo" ? " with " + nameOf(S.game.friend) : ""}`;
    chips($("playChips"), [["solo", "Just me"], ["duo", "With a friend"]], S.play);
    chips($("modeChips"), [["scuttle", "Scuttle"], ["classic", "Classic"]], S.mode);
    $("modeNote").textContent = S.mode === "scuttle" ? "Every few misses, two hiding spots wiggle and scuttle to swap places. Watch closely!" : "The hiding spots stay put. Remember where each beetle is.";
    $("playNote").textContent = S.play === "duo" ? "Take turns with your friend. Find a pair and you go again." : "Just you and the beetles. Find every pair in as few moves as you can.";
    $("sizes").innerHTML = Object.entries(SIZES).map(([k, z]) => {
      const one = coverFor(Object.keys(SIZES).indexOf(k))(), cells = Array.from({ length: z.a * z.b }, () => `<i>${ART.cover(one)}</i>`).join("");
      return `<button class="size" data-z="${k}"><span class="sz-grid" style="--c:${z.b};--r:${z.a}">${cells}</span><span class="sz-name">${z.name}</span><span class="sz-n">${z.pairs} pairs</span></button>`;
    }).join("");
    $("caseBtn").innerHTML = `${ART.beetle("golden")}<span>The beetle case${S.fresh.length ? '<b class="new-dot">New!</b>' : ""}</span>`;
  }
  $("playChips").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (!b) return; S.play = b.dataset.v; save(); drawMenu(); SND.pick(); });
  $("modeChips").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (!b) return; S.mode = b.dataset.v; S.modePicked = true; save(); drawMenu(); SND.pick(); });
  $("sizes").addEventListener("click", (e) => { const b = e.target.closest(".size"); if (!b) return; S.size = b.dataset.z; save(); startGame(); });
  $("contBtn").addEventListener("click", () => { if (S.game) resumeGame(S.game); });
  $("chooseBtn").addEventListener("click", openPals);
  // "Surprise me" always means a surprise (it used to toggle off to the last or first friend, so a tester kept getting Leelee);
  // to pick one friend, use the friends list
  $("surpriseBtn").addEventListener("click", () => { S.friend = "surprise"; save(); drawPanel(); SND.pick(); });
  $("who").addEventListener("click", () => { if (!G || G.won || G.turn !== "me" || busy) return; openPals(); });

  function openPals() { drawPals(); $("pals").showModal(); $("pals").scrollTop = 0; }
  function drawPals() {
    const cur = G ? G.friend : S.friend;
    $("palList").innerHTML = CAST.map((f) => `<button class="pal-card" role="radio" data-k="${f.id}" aria-checked="${f.id === cur && S.friend !== "surprise"}"><span class="head">${headSvg(f.id)}</span><span class="nm">${esc(f.name)}</span></button>`).join("");
    $("palSurprise").setAttribute("aria-pressed", String(S.friend === "surprise"));
  }
  function friendChanged() {
    if (G && !G.won) { S.last = G.friend; persist(); drawStrip(true); } else drawPanel();
  }
  $("palList").addEventListener("click", (e) => {
    const b = e.target.closest(".pal-card"); if (!b) return;
    S.friend = b.dataset.k; save(); SND.pick(); $("pals").close();
    if (G && !G.won) G.friend = S.friend;
    friendChanged();
  });
  $("palSurprise").addEventListener("click", () => {
    S.friend = "surprise"; save(); $("pals").close();
    if (G && !G.won) G.friend = chooseFriend();
    friendChanged();
  });

  // ---------------- a game ----------------
  // G: { size, mode, play, friend, style, cards: [{ b, cv, by (0 not found, 1 you, 2 friend), seen }], slots: [card at each spot],
  //      moves, misses, mine, theirs, turn ("me" | "pal"), open: [cards face up], mem: [cards the friend remembers], won }
  let G = null, busy = false, token = 0;
  const known = (id) => ART.beetles().some((b) => b.id === id);
  function newStyle() { const pool = STYLES.filter((x) => x.id !== S.style); return pick(pool).id; }
  // games wait for the art (a moment on the first visit), so a board never swaps its beetles mid-game
  function startGame() {
    if (!window.BEETLE_READY) { ART.load().then(() => setTimeout(startGame, 0)); return; }
    const z = SIZES[S.size], friend = chooseFriend(); S.last = friend;
    // a random set of beetles each game, leaning towards ones not found yet so the case fills up
    const all = shuffle(ART.beetles().map((b) => b.id)), notYet = all.filter((id) => !S.found.includes(id));
    const take = shuffle(notYet.slice(0, Math.ceil(z.pairs / 2)).concat(all.filter((id) => !notYet.slice(0, Math.ceil(z.pairs / 2)).includes(id)))).slice(0, z.pairs);
    const cv = coverFor(S.coverN = (S.coverN || 0) + 1);
    const cards = shuffle(take.concat(take)).map((b) => ({ b, cv: cv(), by: 0, seen: false }));
    S.style = newStyle();
    const g = { size: S.size, mode: S.mode, play: S.play, friend, style: S.style, cards, slots: cards.map((_, i) => i), moves: 0, misses: 0, mem: [], turn: "me" };
    S.game = g; save();
    resumeGame(g);
  }
  function resumeGame(g) {
    if (!window.BEETLE_READY) { ART.load().then(() => setTimeout(() => resumeGame(g), 0)); return; }
    if (!g.cards.every((c) => known(c.b))) { S.game = null; save(); drawMenu(); return; }   // a beetle that's no longer drawn
    const cvs = ART.covers(), fix = coverFor(S.coverN)();
    G = { size: g.size, mode: g.mode, play: g.play, friend: g.friend, style: STYLES.find((x) => x.id === g.style) ? g.style : "steady",
      cards: g.cards.map((c) => ({ b: c.b, cv: cvs.includes(c.cv) ? c.cv : fix, by: c.by, seen: c.seen })), slots: g.slots.slice(),
      moves: g.moves, misses: g.misses, mem: g.mem.filter((k) => Number.isInteger(k) && k >= 0 && k < g.cards.length && !g.cards[k].by),
      fresh: Array.isArray(g.fresh) ? g.fresh.filter((b) => typeof b === "string" && BID.test(b)) : [],
      turn: g.play === "duo" && g.turn === "pal" ? "pal" : "me", open: [], won: false };
    token++; busy = false;
    clearTimeout(missT); $("who").classList.remove("thinking");   // nothing left over from the game before (a miss still settling, a friend mid-think)
    $("menu").hidden = true; $("case").hidden = true; $("game").hidden = false;
    closeEnd();
    drawStrip(); hintLine(); fit();   // the hint line first: its height is part of what the board must leave room for
    window.scrollTo(0, 0);
    if (!S.seenHelp) openHelp();
    if (G.turn === "pal") palTurn();   // left during the friend's turn: it's still theirs
  }
  function persist() {
    if (!G) return;
    S.game = G.won ? null : { size: G.size, mode: G.mode, play: G.play, friend: G.friend, style: G.style, moves: G.moves, misses: G.misses, mem: G.mem.slice(), fresh: G.fresh.slice(), turn: G.turn,
      slots: G.slots.slice(), cards: G.cards.map((c) => ({ b: c.b, cv: c.cv, by: c.by, seen: c.seen })) };
    save();
  }
  function toMenu() {
    if (G && !G.won) {
      // two that didn't match are still showing: that turn is over, so the other player is next when you carry on
      if (G.play === "duo" && G.open.length === 2 && G.cards[G.open[0]].b !== G.cards[G.open[1]].b) G.turn = G.turn === "me" ? "pal" : "me";
      flipDownAll(true); persist();
    }
    if (show) show.skip();
    token++; busy = false; clearTimeout(missT);
    closeEnd(); G = null;
    $("game").hidden = true; $("case").hidden = true; $("menu").hidden = false; drawMenu(); window.scrollTo(0, 0);
  }
  $("menuBtn").addEventListener("click", toMenu);
  $("againBtn").addEventListener("click", () => { if (G) { flipDownAll(true); S.size = G.size; S.mode = G.mode; S.play = G.play; save(); } startGame(); });

  function drawStrip(pop) {
    // the friend's strip is only for a game together: on your own there's no one watching and cheering (Jaime, 2026-12-28)
    document.querySelector("#game .strip").hidden = G.play !== "duo";
    $("who").innerHTML = headSvg(G.friend);
    $("who").setAttribute("aria-label", `Playing with ${nameOf(G.friend)}. Tap to choose someone else`);
    const n = nameOf(G.friend);
    if (G.play === "duo") say(pick([`${n}: "You go first! Lift up two hiding spots."`, `${n}: "A beetle hunt! You start."`]), pop);
    drawScore();
  }
  function say(text, pop) {
    const b = $("say"); b.textContent = text;
    if (pop && !reduced()) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
  }
  const pairsLeft = () => G.cards.filter((c) => !c.by).length / 2;
  function drawScore() {
    if (!G) return;
    const z = SIZES[G.size], found = z.pairs - pairsLeft();
    const mode = G.mode === "scuttle" ? `<span class="tag">Scuttle</span>` : "";
    if (G.play === "duo") {
      const mine = G.cards.filter((c) => c.by === 1).length / 2, theirs = G.cards.filter((c) => c.by === 2).length / 2;
      $("score").innerHTML = `<span class="sc me${G.turn === "me" ? " turn" : ""}">You <b>${mine}</b></span>${mode}<span class="sc pal${G.turn === "pal" ? " turn" : ""}"><span class="mini">${headSvg(G.friend)}</span>${esc(nameOf(G.friend))} <b>${theirs}</b></span>`;
    } else {
      $("score").innerHTML = `<span class="sc">Moves <b>${G.moves}</b></span>${mode}<span class="sc">Pairs <b>${found}</b> of ${z.pairs}</span>`;
    }
    $("hintBtn").disabled = G.won || G.turn !== "me";
  }
  let hintT = 0;
  function hintLine(text) {
    clearTimeout(hintT);
    if (text !== undefined) { $("hint").textContent = text; return; }
    if (!G) return;
    const n = nameOf(G.friend);
    $("hint").textContent = G.won ? "" : G.turn === "pal" ? `${n}'s turn. Watch which spots they lift!` :
      G.moves === 0 && !G.open.length ? "Tap a hiding spot to peek underneath. Find two beetles that match." :
      G.open.length === 1 ? "Now find its twin." :
      G.mode === "scuttle" ? "Find the pairs. Keep an eye out for scuttling!" : "Find the pairs. Take your time.";
  }
  function tempHint(text, ms = 3400) { hintLine(text); hintT = setTimeout(() => hintLine(), ms); }

  // ---------------- sizes: as big a board as fits the screen ----------------
  let cell = 60, gap = 6, cols = 4, rows = 4;
  // the screen's own height (some browsers stretch innerHeight to a tall page, which would grow the board each time)
  const viewH = () => Math.min(window.innerHeight, document.documentElement.clientHeight || 1e9, window.visualViewport ? window.visualViewport.height : 1e9);
  const PAD = 10;
  function fit() {
    if (!G) return;
    const z = SIZES[G.size], big = window.innerWidth >= 700 && window.innerHeight >= 600;
    const vw = Math.min(document.documentElement.clientWidth, big ? 1000 : 560) - 24 - PAD * 2;
    const stage = $("stage"); stage.style.minHeight = "0";
    $("board").style.width = "0px"; $("board").style.height = "0px";
    const top = stage.getBoundingClientRect().top + window.scrollY, below = $("below").offsetHeight;
    const homeBar = Math.max(0, (parseFloat(getComputedStyle($("game")).paddingBottom) || 16) - 16);   // env(safe-area-inset-bottom), from the page's own padding
    const vh = viewH() - top - below - 22 - PAD * 2 - homeBar;
    // the width is a hard limit; the height may make the page scroll a little on a tiny phone, but cards stay at least 44 px
    const tryIt = (c, r, g0 = 6) => Math.min((vw - g0 * (c - 1)) / c, Math.max(44, (vh - g0 * (r - 1)) / r));
    const portrait = tryIt(z.b, z.a), land = tryIt(z.a, z.b);
    if (land > portrait * 1.04) { cols = z.a; rows = z.b; } else { cols = z.b; rows = z.a; }
    cell = Math.min(big ? 170 : 104, Math.max(portrait, land));
    gap = Math.max(5, Math.round(cell * 0.08));
    cell = Math.floor(Math.min(big ? 170 : 104, tryIt(cols, rows, gap)));
    const board = $("board");
    board.style.width = cols * cell + (cols - 1) * gap + PAD * 2 + "px";
    board.style.height = rows * cell + (rows - 1) * gap + PAD * 2 + "px";
    board.style.setProperty("--cell", cell + "px");
    render();
  }
  // a turn of the phone mid-move (the friend's turn, a scuttle) waits for the move to finish, then the board is fitted
  let fitT = 0;
  const refit = () => { clearTimeout(fitT); if (!G) return; if (busy) fitT = setTimeout(refit, 250); else fit(); };
  window.addEventListener("resize", refit);
  const spotXY = (slot) => [PAD + (slot % cols) * (cell + gap), PAD + Math.floor(slot / cols) * (cell + gap)];
  function cardLabel(k, slot) {
    const c = G.cards[k], where = `row ${Math.floor(slot / cols) + 1}, spot ${(slot % cols) + 1}`;
    if (c.by) return `${ART.info(c.b).name}, found by ${c.by === 1 ? "you" : nameOf(G.friend)}. ${where}`;
    if (G.open.includes(k)) return `${ART.info(c.b).name}, peeking out. ${where}`;
    return `A hiding spot under a ${c.cv.split("-")[0]}. ${where}. Tap to peek`;
  }
  function render() {
    if (!G) return;
    $("board").innerHTML = G.slots.map((k, slot) => {
      const c = G.cards[k], [x, y] = spotXY(slot), up = G.open.includes(k);
      return `<button class="card${c.by ? " done by" + c.by : ""}${up ? " up" : ""}" data-k="${k}" style="left:${x}px;top:${y}px;width:${cell}px;height:${cell}px;--d:${(slot % 7) * 0.4}s" aria-label="${esc(cardLabel(k, slot))}">` +
        `<span class="tl">${ART.tile(tileOf(k))}</span><span class="tl tl-up">${ART.upTile()}</span><span class="bug">${ART.beetle(c.b)}</span><span class="cover">${ART.cover(c.cv)}</span>` +
        `<span class="legs" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${c.by === 2 ? `<span class="tok">${headSvg(G.friend)}</span>` : c.by === 1 && G.play === "duo" ? `<span class="tok me">${HOUSE_ICONS.svg("star")}</span>` : ""}</button>`;
    }).join("");
    drawScore();
  }
  // every spot in a game sits on the same ground, so the board stays calm (soil, the artist's first tile)
  const tileOf = () => { const t = ART.tiles(); return t.includes("soil") ? "soil" : t[0]; };
  const cardEl = (k) => $("board").querySelector(`.card[data-k="${k}"]`);
  function setUp(k, up) {
    const el = cardEl(k); if (!el) return;
    el.classList.remove("landed", "wiggle"); el.classList.toggle("up", up); // a lift always wins over a settling hop
    el.setAttribute("aria-label", cardLabel(k, G.slots.indexOf(k)));
  }
  function flipDownAll(quiet) {
    if (!G) return;
    G.open.forEach((k) => setUp(k, false)); G.open = [];
    if (!quiet) SND.down();
  }

  // ---------------- turning over hiding spots ----------------
  let missT = 0;
  // the friend sees every card that's lifted, and remembers it as well as their way of playing allows
  function seenBy(k) {
    G.cards[k].seen = true;
    const keep = (STYLES.find((x) => x.id === G.style) || STYLES[1]).keep;
    if (!G.mem.includes(k) && Math.random() < keep) G.mem.push(k);
  }
  function lift(k, who) {
    G.open.push(k); setUp(k, true); seenBy(k);
    const el = cardEl(k);
    if (el && who === "pal") { el.classList.remove("pal-pick"); void el.offsetWidth; el.classList.add("pal-pick"); }
    SND.buzz("select"); SND.flip(who !== "pal");
  }
  $("board").addEventListener("click", (e) => {
    const el = e.target.closest(".card"); if (!el || !G || G.won) return;
    if (G.turn === "pal") { hurry = true; tempHint(`${nameOf(G.friend)}'s turn...`, 1600); return; }
    if (busy) return;
    const k = +el.dataset.k, c = G.cards[k];
    if (c.by || G.open.includes(k)) return;
    // a third tap while two are showing: they settle at once and this one lifts
    if (G.open.length >= 2) { clearTimeout(missT); flipDownAll(true); afterMiss(); if (G.turn !== "me" || busy) return; }
    lift(k, "me");
    $("board").querySelectorAll(".hinted").forEach((n) => n.classList.remove("hinted"));
    if (G.open.length === 2) { G.moves++; settle("me"); } else hintLine();
  });

  // two are up: a pair, or back down they go
  function settle(who) {
    const [a, b] = G.open, me = who === "me", n = nameOf(G.friend);
    if (G.cards[a].b === G.cards[b].b) {
      G.cards[a].by = G.cards[b].by = me ? 1 : 2; G.open = [];
      G.mem = G.mem.filter((k) => k !== a && k !== b);
      const id = G.cards[a].b, inf = ART.info(id), last = pairsLeft() === 0;
      if (!S.found.includes(id)) { S.found.push(id); S.fresh.push(id); G.fresh.push(id); }
      [a, b].forEach((k) => { const el = cardEl(k); if (el) { el.classList.add("done", me ? "by1" : "by2"); el.classList.remove("up"); el.setAttribute("aria-label", cardLabel(k, G.slots.indexOf(k))); } });
      setTimeout(() => render(), reduced() ? 0 : 520);
      SND.match(last); SND.buzz(last ? "medium" : "light", 0.05);
      if (me) { if (G.play === "duo") say(`${n}: "${pick(["A pair! Your turn again.", "You found the " + inf.name.toLowerCase() + "s. Go again."])}"`, true); }
      else say(`${n}: "${pick(["I found the " + inf.name.toLowerCase() + "s! I'll go again.", "Yay, a pair! One more go for me.", "Hee hee, I remembered that one!"])}"`, true);
      persist();
      if (last) { win(); return; }
      if (G.play === "duo") G.turn = me ? "me" : "pal";
      drawScore(); hintLine();
      if (G.turn === "pal") palTurn();
      return;
    }
    // not a pair
    G.misses++;
    SND.miss(); drawScore();
    if (me) hintLine(G.play === "duo" ? "Not a pair. They'll tuck back in." : "Not a pair. They'll tuck back in, or tap another spot.");
    if (me && G.play === "duo") say(`${nameOf(G.friend)}: "${pick(["Not those two.", "Different beetles.", "Now we know two more."])}"`);
    persist();
    // a scuttle coming: taps lock from this moment, through the flip back and the walk
    if (me && scuttleDue()) { busy = true; missT = setTimeout(() => { flipDownAll(); afterMiss(); }, 900); return; }
    if (me && G.play === "solo") { missT = setTimeout(() => { flipDownAll(); afterMiss(); }, 1100); return; }
    if (me) { busy = true; missT = setTimeout(() => { busy = false; flipDownAll(); afterMiss(); }, 1100); }
  }
  // after a miss: in Scuttle, every few misses two hiding spots swap; with a friend, it's their turn next
  const scuttleDue = () => G && G.mode === "scuttle" && G.misses >= SCUTTLE_AFTER && pairsLeft() >= 2;
  const FLIP_BACK = 420; // the covers' tuck-back transition (.34 s) plus a breath
  function afterMiss() {
    if (!G || G.won) return;
    const t = token;
    const next = () => { if (t !== token || !G) return; if (G.play === "duo") { G.turn = G.turn === "me" ? "pal" : "me"; persist(); drawScore(); hintLine(); if (G.turn === "pal") palTurn(); else say(`${nameOf(G.friend)}: "${pick(["Your turn!", "Your go! I'll watch.", "Over to you!"])}"`); } else hintLine(); };
    if (scuttleDue()) {
      // never move a card mid-flip: the missed pair finishes tucking back in first, then the scuttle starts right away
      G.misses = 0; persist(); busy = true;
      wait(reduced() ? 0 : FLIP_BACK).then(() => (t === token && G ? scuttle() : null)).then(() => { if (t === token && G) { busy = false; next(); } });
      return;
    }
    next();
  }

  // ---------------- Scuttle: two hiding spots wiggle, then slowly swap places ----------------
  async function scuttle() {
    const still = (k) => { const el = cardEl(k); return !G.cards[k].by && !G.open.includes(k) && !(el && (el.classList.contains("up") || el.getAnimations().some((a) => a.playState === "running"))); };
    const down = G.slots.map((k, s) => [k, s]).filter(([k]) => still(k));
    if (down.length < 4) return;
    // at least one of them has been peeked at, so the swap matters
    const seen = shuffle(down.filter(([k]) => G.cards[k].seen)), rest = shuffle(down.slice());
    const first = seen[0] || rest[0], second = rest.find(([k, s]) => k !== first[0] && G.cards[k].b !== G.cards[first[0]].b) || rest.find(([k]) => k !== first[0]);
    if (!second) return;
    const t = token; busy = true;
    const [ka, sa] = first, [kb, sb] = second, ea = cardEl(ka), eb = cardEl(kb);
    if (G.play === "duo") say(`${nameOf(G.friend)}: "${pick(["Something's moving!", "The beetles are scuttling!", "They're on the move!"])}"`, true);
    hintLine("Two hiding spots are scuttling. Watch where they go!");
    const slow = !reduced();
    if (slow && ea && eb) {
      [ea, eb].forEach((n) => n.classList.add("wiggle"));
      SND.rustle(); SND.buzz("light");
      await wait(400);
      if (t !== token) return;
      [ea, eb].forEach((n) => { n.classList.remove("wiggle"); n.classList.add("walk"); });
      const [ax, ay] = spotXY(sa), [bx, by] = spotXY(sb), dx = bx - ax, dy = by - ay;
      // each walks a gentle curve, one on each side of the straight line, so they never hide each other
      const len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, bend = Math.min(cell * 0.7, len * 0.35);
      const path = (sx, sy, bnd) => [0, 0.25, 0.5, 0.75, 1].map((p) => ({ transform: `translate(${(sx * p + nx * bnd * Math.sin(p * Math.PI)).toFixed(1)}px, ${(sy * p + ny * bnd * Math.sin(p * Math.PI)).toFixed(1)}px)` }));
      const dur = Math.min(950, 560 + len * 0.95); // about 2/3 of the last version (Jaime, 2026-12-25): quick enough not to drag, still easy to follow
      SND.scuttle(dur / 1000);
      const an = [ea.animate(path(dx, dy, bend), { duration: dur, easing: "ease-in-out", fill: "forwards" }), eb.animate(path(-dx, -dy, bend), { duration: dur, easing: "ease-in-out", fill: "forwards" })];
      await Promise.all(an.map((x) => x.finished.catch(() => {})));
      if (t !== token) return;
    } else { SND.rustle(); SND.buzz("light"); await wait(330); }
    G.slots[sa] = kb; G.slots[sb] = ka;
    // a dreamy friend may lose track of a spot that moved
    const keep = (STYLES.find((x) => x.id === G.style) || STYLES[1]).keep;
    G.mem = G.mem.filter((k) => (k !== ka && k !== kb) || Math.random() < keep);
    persist(); render(); busy = false;
    [ka, kb].forEach((k) => { const n = cardEl(k); if (n && slow) n.classList.add("landed"); });
    tempHint("They've settled into their new spots.", 2600);
  }

  // ---------------- the friend's turn (about a second a step; a tap hurries it) ----------------
  let hurry = false;
  async function palTurn() {
    const t = token; busy = true; hurry = false;
    const step = (ms) => wait(hurry ? 120 : ms);
    const n = nameOf(G.friend);
    say(`${n}: "${pick(["My turn! Hmm, let me think...", "Ooh, my go. Where were they...", "Let me see..."])}"`, true);
    SND.friend(); hintLine();
    $("who").classList.add("thinking");
    await step(850);
    if (t !== token || !G) return;
    const down = G.cards.map((c, k) => k).filter((k) => !G.cards[k].by);
    const mem = G.mem.filter((k) => down.includes(k));
    // a pair they remember?
    let a = -1, b = -1;
    for (let i = 0; i < mem.length && a < 0; i++) for (let j = i + 1; j < mem.length; j++) if (G.cards[mem[i]].b === G.cards[mem[j]].b) { a = mem[i]; b = mem[j]; break; }
    if (a < 0) {
      const unknown = down.filter((k) => !mem.includes(k));
      const fresh2 = unknown.filter((k) => !G.cards[k].seen);
      a = pick(fresh2.length ? fresh2 : unknown.length ? unknown : down);
    }
    lift(a, "pal");
    await step(1000);
    if (t !== token || !G) return;
    if (b < 0) {
      const twin = G.mem.find((k) => k !== a && down.includes(k) && G.cards[k].b === G.cards[a].b);
      if (twin !== undefined) b = twin;
      else { const others = down.filter((k) => k !== a && !G.mem.includes(k)); b = pick(others.length ? others : down.filter((k) => k !== a)); }
    }
    lift(b, "pal");
    $("who").classList.remove("thinking");
    await step(700);
    if (t !== token || !G) return;
    if (G.cards[a].b === G.cards[b].b) { busy = false; settle("pal"); return; }
    say(`${n}: "${pick(["Oops, not a pair! Your turn.", "Hee hee, wrong ones. Your go!", "Oh! I thought that was it. Your turn!"])}"`);
    settle("pal");
    await step(1300);
    if (t !== token || !G) return;
    busy = false; flipDownAll(); afterMiss();
  }

  // ---------------- the hint: points at a spot worth lifting, never gives the answer away outright ----------------
  $("hintBtn").addEventListener("click", () => {
    if (!G || G.won || busy || G.turn !== "me") return;
    if (G.open.length >= 2) { clearTimeout(missT); flipDownAll(true); afterMiss(); if (G.turn !== "me" || busy) return; }
    const down = G.slots.filter((k) => !G.cards[k].by && !G.open.includes(k));
    let k = -1, text = "";
    if (G.open.length === 1) {
      const o = G.open[0], twin = down.find((j) => G.cards[j].b === G.cards[o].b);
      if (G.cards[twin].seen) { k = twin; text = "You've seen its twin before. Is it here?"; }
      else { const fresh = down.filter((j) => !G.cards[j].seen); k = pick(fresh.length ? fresh : down); text = "Its twin hasn't been peeked at yet. Try somewhere new!"; }
    } else {
      const seen = down.filter((j) => G.cards[j].seen), pair = seen.find((j) => seen.some((i) => i !== j && G.cards[i].b === G.cards[j].b));
      if (pair !== undefined) { k = pair; text = "You've already seen both of this one's beetles. Remember where?"; }
      else { const fresh = down.filter((j) => !G.cards[j].seen); k = pick(fresh.length ? fresh : down); text = fresh.length ? "Nobody's peeked under this one yet." : "Try this one!"; }
    }
    $("board").querySelectorAll(".hinted").forEach((n) => n.classList.remove("hinted"));
    const el = cardEl(k); if (el) el.classList.add("hinted");
    SND.hint(); tempHint(text, 4000);
  });

  // ---------------- the win ----------------
  let show = null;
  async function win() {
    G.won = true; busy = true;
    const g = G, n = nameOf(G.friend), mine = G.cards.filter((c) => c.by === 1).length / 2, theirs = G.cards.filter((c) => c.by === 2).length / 2;
    const fresh = G.fresh.length;   // only the beetles first found in this game
    S.game = null; save(); drawScore(); hintLine("");
    // the opponent's word on how it went (with a friend only); no friend pops up over the beetles' show (Jaime, 2026-12-28)
    if (G.play === "duo") say(`${n}: "${mine > theirs ? "You found the most. Good game!" : mine === theirs ? "A tie! Good game." : "I found the most this time. Good game!"}"`, true);
    await wait(reduced() ? 150 : 900);
    if (G !== g) return;
    // the long, showy win: skippable with a tap after a short grace, so the last tap can't skip it
    const host = $("winHost");
    host.hidden = false; host.className = "win-host catch";
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const onTap = (e) => { if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return; if (e.type === "keydown") e.preventDefault();
      if (performance.now() - t0 < GRACE) return; if (show) show.skip(); };
    host.addEventListener("pointerdown", onTap); document.addEventListener("keydown", onTap);
    const ids = []; G.slots.forEach((k) => { const b = G.cards[k].b; if (!ids.includes(b)) ids.push(b); });
    try {
      show = WINS.play(host, { beetles: ids, reduced: reduced() });
      await show.done;
    } catch (e) { /* a show that can't play is skipped */ }
    show = null; SND.hush();
    clearTimeout(chipT); chip.remove(); host.removeEventListener("pointerdown", onTap); document.removeEventListener("keydown", onTap);
    host.hidden = true; host.className = "win-host"; host.innerHTML = "";
    if (G !== g) return;
    busy = false;
    openEnd(n, mine, theirs, fresh);
  }
  function openEnd(n, mine, theirs, fresh) {
    const c = $("endCard"), z = SIZES[G.size];
    $("endArt").innerHTML = G.play === "duo" ? headSvg(G.friend) : ART.beetle("golden");
    $("endTitle").textContent = "Every beetle found!";
    $("endSub").textContent = (G.play === "duo" ? `You found ${mine}, ${n} found ${theirs}.${mine === theirs ? " A tie!" : ""}` : `All ${z.pairs} pairs, in ${G.moves} moves.`) +
      (fresh && !window.FIND_CARD ? ` ${fresh === 1 ? "A new beetle is" : fresh + " new beetles are"} in your beetle case.` : "");
    // the new beetles as find cards: a tap on one opens its plaque, the museum's own words (house/js/find-card.js)
    const old = c.querySelector(".fc-strip"); if (old) old.remove();
    if (fresh && window.FIND_CARD) $("endSub").after(FIND_CARD.strip(G.fresh.map(findItem)));
    c.hidden = false; cardAt = performance.now();
    const r = $("board").getBoundingClientRect(); c.style.top = Math.max(110, r.top + r.height / 2 + window.scrollY) + "px";
    $("miniNext").hidden = true;
    SND.chime(); SND.buzz("success", 0.05);
    $("nextBtn").focus({ preventScroll: true });
  }
  // a beetle as the museum's Bug Zoo plaque shows it: its picture, name, where it was found and its line
  function findItem(id) {
    const b = ART.info(id);
    return { name: b.name, fact: b.line || "", art: ART.beetle(id), snug: true, bg: "#e7f1cf", eyebrow: "New in your beetle case",
      from: FIND_CARD.foundIn("Beetle Match"), hall: "Now on show in the museum's Bug Zoo too." };
  }
  function closeEnd() { $("endCard").hidden = true; $("miniNext").hidden = true; }
  $("admireBtn").addEventListener("click", () => { closeEnd(); $("miniNext").hidden = false; });
  // a tap around the win card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it did.
  // A tap in the card's first moment is ignored, so the tap that skipped the show never closes the card it brought.
  let cardAt = 0;
  document.addEventListener("click", (e) => {
    if ($("endCard").hidden || performance.now() - cardAt < 400) return;
    if (e.target.closest("#endCard, button, a, input, select, label, dialog")) return;
    $("admireBtn").click();
  });
  const again = () => { closeEnd(); if (G) { S.size = G.size; S.mode = G.mode; S.play = G.play; save(); } startGame(); };
  $("nextBtn").addEventListener("click", again);
  $("miniNext").addEventListener("click", again);
  $("endCaseBtn").addEventListener("click", () => { closeEnd(); openCase(); });

  // ---------------- the beetle case: every beetle you've found, with its name and a line about it ----------------
  function openCase() {
    if (G && !G.won) persist();
    const all = ART.beetles(), freshNow = S.fresh.slice();
    const got = all.filter((b) => S.found.includes(b.id)).length;
    $("caseCount").textContent = `${got} of ${all.length} found`;
    $("caseGrid").innerHTML = all.map((b) => {
      const have = S.found.includes(b.id);
      return have ? `<figure class="pin${freshNow.includes(b.id) ? " fresh" : ""}"><span class="pin-art">${ART.beetle(b.id)}</span><figcaption><b>${esc(b.name)}</b>${b.line ? `<span>${esc(b.line)}</span>` : ""}</figcaption>${freshNow.includes(b.id) ? '<i class="new-dot">New!</i>' : ""}</figure>`
        : `<figure class="pin hiding"><span class="pin-art">${ART.cover(ART.covers()[b.id.length % ART.covers().length])}</span><figcaption><b>Still hiding</b><span>Somewhere on the forest floor...</span></figcaption></figure>`;
    }).join("");
    $("caseSub").textContent = got ? "Every beetle you've found, safe and snug. They come out to play whenever you visit." : "Find a pair of beetles and they'll come and live here.";
    S.fresh = []; save();
    $("caseFrom").value = G && !G.won ? "game" : "menu";
    $("caseBack2").textContent = $("caseFrom").value === "game" ? "Back to the game" : "Back to the menu";
    $("menu").hidden = true; $("game").hidden = true; $("case").hidden = false; window.scrollTo(0, 0);
  }
  $("caseBtn").addEventListener("click", openCase);
  const closeCase = () => { $("case").hidden = true; if ($("caseFrom").value === "game" && G && !G.won) { $("game").hidden = false; fit(); } else toMenu(); };
  $("caseBack").addEventListener("click", closeCase);
  $("caseBack2").addEventListener("click", closeCase);

  // ---------------- how to play ----------------
  function drawHow() {
    const bs = ART.beetles(), a = bs[1] || bs[0], b = bs[0], one = coverFor(0)(), cv = [one, one, one, one, one, one, one];
    const card = (cls, bug, c) => `<span class="how-card ${cls}"><span class="tl">${ART.tile(tileOf())}</span><span class="tl tl-up">${ART.upTile()}</span><span class="bug">${ART.beetle(bug.id)}</span><span class="cover">${ART.cover(c)}</span></span>`;
    $("how").innerHTML = `<div class="how-row">${card("h1", a, cv[0])}${card("h2", b, cv[2 % cv.length])}${card("h3", a, cv[6 % cv.length])}</div><div class="how-tap"></div>`;
  }
  function openHelp() { drawHow(); $("help").showModal(); $("help").scrollTop = 0; }
  $("helpBtn").addEventListener("click", openHelp);
  $("help").addEventListener("click", () => $("help").close());   // a tap anywhere closes it
  $("help").addEventListener("close", () => { if (!S.seenHelp) { S.seenHelp = true; save(); } });
  $("setBtn").addEventListener("click", () => { $("optSound").checked = S.opts.sound; $("settings").showModal(); $("settings").scrollTop = 0; });
  $("optSound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); if (S.opts.sound) SND.chime(); });

  // ---------------- start ----------------
  drawMenu();
  ART.load().then(() => {
    $("orn").innerHTML = ART.ornament(); $("favicon").href = ART.favicon();
    if (!$("menu").hidden) drawMenu();
    window.BEETLE_READY = true;
  });
  if (!S.seenHelp) setTimeout(() => { if (!S.seenHelp && !$("help").open) openHelp(); }, 400);
  // the font arriving can re-wrap the speech bubble and nudge the board down: fit once more when it's here
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit).catch(() => {});
  // for the screenshot and GIF tools
  window.BEETLE = { get G() { return G; }, get S() { return S; }, startGame, toMenu, openCase, scuttle, fit,
    flipAt(slot) { const k = G.slots[slot]; const el = cardEl(k); if (el) el.click(); },
    // solve n pairs straight away (for pictures)
    solve(n, who = 1) { let c = 0; for (const k of G.slots) { if (c >= n) break; const card = G.cards[k]; if (card.by) continue; const j = G.cards.findIndex((x, i) => i !== k && !x.by && x.b === card.b); card.by = G.cards[j].by = who; card.seen = G.cards[j].seen = true; if (!S.found.includes(card.b)) S.found.push(card.b); c++; } persist(); render(); },
    // for the smoke robot: every pair found, then the win show as it really plays
    demoWin() { if (!G || G.won) return 0; this.solve(99); win(); return 1; } };
})();
