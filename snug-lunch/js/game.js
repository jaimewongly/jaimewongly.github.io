/* Snug Lunch: the game. Puzzles in puzzle.js (baked levels in levels.js), pictures in art.js (the foods and boxes from
   art/), win shows in wins.js, sounds in sound.js, the friends from the Dress-Up Closet (../dress-up/js/visit.js;
   friends.js stands in until it loads). */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const T = ART.THEMES, PACKS = PZ.PACKS;

  // ---------------- saved things (a damaged save never stops the game) ----------------
  const KEY = "bentobox.v1", ID = /^[a-z][a-z0-9-]{0,23}$/;
  const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!isObj(s)) s = {};
    // every lunch is endless, at Easy, Medium or Hard. box: boxes packed, by "lunch:band"; band: the band last picked
    // for each lunch (Easy to start); games: the box left half packed in each lunch and band (game is the latest one);
    // turns: how many foods of each shape the lunch has served, so the run takes turns through every drawing
    const out = { opts: { sound: true, lift: true }, seenHelp: !!s.seenHelp, friend: "surprise", last: null, photos: [], box: {}, band: {}, games: {}, turns: {}, winIdx: 0, game: null, pick: null };
    // pick: the kind of lunch picked on the menu (new; older saves start on the lunch they last played)
    if (PACKS.includes(s.pick)) out.pick = s.pick;
    if (isObj(s.opts)) for (const k of ["sound", "lift"]) if (typeof s.opts[k] === "boolean") out.opts[k] = s.opts[k];
    if (typeof s.friend === "string" && (s.friend === "surprise" || ID.test(s.friend))) out.friend = s.friend;
    if (typeof s.last === "string" && ID.test(s.last)) out.last = s.last;
    if (Array.isArray(s.photos)) out.photos = [...new Set(s.photos.filter((p) => typeof p === "string" && ID.test(p)))].slice(0, 60);
    for (const p of PACKS) {
      for (const bd of PZ.BANDS) { const k = p + ":" + bd; if (isObj(s.box) && Number.isInteger(s.box[k]) && s.box[k] >= 0) out.box[k] = Math.min(s.box[k], 1e6); }
      // older saves: one count per lunch (or the old fixed boxes), carried over into Easy
      const old = isObj(s.box) && Number.isInteger(s.box[p]) ? s.box[p] : isObj(s.done) && Array.isArray(s.done[p]) ? new Set(s.done[p].filter((i) => Number.isInteger(i) && i >= 0 && i < 20)).size : 0;
      if (old > 0 && out.box[p + ":easy"] === undefined) out.box[p + ":easy"] = Math.min(old, 1e6);
      if (isObj(s.band) && PZ.BANDS.includes(s.band[p])) out.band[p] = s.band[p];
      if (isObj(s.games)) for (const bd of PZ.BANDS) { const g = s.games[p + ":" + bd]; if (goodGame(g) && g.pack === p && g.band === bd) out.games[p + ":" + bd] = g; }
      if (isObj(s.turns) && isObj(s.turns[p])) { const t = {}; for (const fp in s.turns[p]) if (PZ.FOOT[fp] && Number.isInteger(s.turns[p][fp]) && s.turns[p][fp] >= 0) t[fp] = Math.min(s.turns[p][fp], 1e7); out.turns[p] = t; }
    }
    if (Number.isInteger(s.winIdx) && s.winIdx >= 0) out.winIdx = s.winIdx;
    if (goodGame(s.game) && out.games[s.game.pack + ":" + s.game.band]) out.game = out.games[s.game.pack + ":" + s.game.band];
    return out;
  }
  function goodGame(g) {
    if (!isObj(g) || g.mode !== "box" || !PACKS.includes(g.pack) || !PZ.BANDS.includes(g.band) || typeof g.friend !== "string" || !ID.test(g.friend)) return false;
    if (!(Number.isInteger(g.i) && g.i >= 0 && Number.isInteger(g.seed) && g.seed >= 0)) return false;
    if (!Array.isArray(g.foods) || !g.foods.every((f) => typeof f === "string" && f.length < 50)) return false;
    return Array.isArray(g.pieces) && g.pieces.every((p) => isObj(p) && Number.isInteger(p.r) && typeof p.on === "boolean" && Number.isInteger(p.x) && Number.isInteger(p.y));
  }
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on without saving */ } };
  SND.set(S.opts.sound);

  // ---------------- the friends: the closet's whole cast, in their closet outfits ----------------
  const BAKED = [{ id: "capy", name: "Capy" }, { id: "pip", name: "Pip" }, { id: "gator", name: "Pickle" }];
  let CAST = BAKED.slice();
  const nameOf = (id) => (CAST.find((f) => f.id === id) || BAKED.find((f) => f.id === id) || { name: "Your friend" }).name;
  const art = {}, headArt = {};
  const friendSvg = (id) => art[id] || (window.FRIEND_ART || {})[id] || "";
  // face framing, the way the closet frames its circles (dress-up closet.js FACE: centre x, centre y, size)
  const FACE = { hazel: [100, 101, 180], skunky: [100, 101, 180], lion: [100, 106, 198], rosie: [100, 146, 196], cheese: [100, 110, 184] };
  const headBox = (id) => { const [cx, cy, n] = FACE[id] || [100, 104, 176]; return `${cx - n / 2} ${cy - n / 2} ${n} ${n}`; };
  // ...widened whenever a hat, ear or tail would touch the top half of the circle (friends are never clipped). Each drawing
  // is measured once by painting it onto a hidden canvas and reading which pixels it covers (Ducks Ahoy!'s check).
  const FRAME = [-20, -40, 240, 290], fits = new Map(), measuring = new Set();
  function measure(svg, id) {
    if (!svg || fits.has(svg) || measuring.has(svg)) return;
    measuring.add(svg);
    const K = 2, X0 = -100, Y0 = -120, VW = 400, VH = 450;
    const big = svg.replace(/<svg\b([^>]*?)\sviewBox="[^"]*"/, `<svg$1 viewBox="${X0} ${Y0} ${VW} ${VH}" width="${VW * K}" height="${VH * K}"`);
    const img = new Image();
    img.onload = () => {
      measuring.delete(svg);
      try {
        const c = document.createElement("canvas"); c.width = VW * K; c.height = VH * K;
        const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data, [cx, cy, n] = FACE[id] || [100, 104, 176];
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; const pts = [];
        for (let py = 0; py < c.height; py += 1) for (let px = 0; px < c.width; px += 1) {
          if (d[(py * c.width + px) * 4 + 3] < 24) continue;
          const x = X0 + px / K, y = Y0 + py / K;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          if (y < cy + 84 && px % 2 === 0 && py % 2 === 0) pts.push(x, y);
        }
        let best = null;
        for (let up = 0; up <= 60; up += 4) {
          const ccy = cy - up; let need = n / 2;
          for (let k = 0; k < pts.length; k += 2) if (pts[k + 1] < ccy + 84) need = Math.max(need, Math.hypot(pts[k] - cx, pts[k + 1] - ccy));
          if (!best || need < best.need - 3) best = { need, ccy };
        }
        const m = Math.min((best.need + 14) * 2, 300), pad = 4;
        x0 = Math.min(FRAME[0], x0 - pad); x1 = Math.max(FRAME[0] + FRAME[2], x1 + pad); y0 = Math.min(FRAME[1], y0 - pad); y1 = Math.max(FRAME[1] + FRAME[3], y1 + pad);
        const half = Math.max(100 - x0, x1 - 100), w = Math.max(half * 2, (y1 - y0) * FRAME[2] / FRAME[3]), h = w * FRAME[3] / FRAME[2];
        fits.set(svg, { head: `${cx - m / 2} ${best.ccy - m / 2} ${m} ${m}`, full: `${100 - w / 2} ${y1 - h} ${w} ${h}` });
      } catch (e) { fits.set(svg, null); }
      redrawFriends();
    };
    img.onerror = () => { measuring.delete(svg); fits.set(svg, null); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(big);
  }
  let idN = 0;
  // every copy of a drawing gets its own ids (two copies on one page must never share a clip)
  const fresh = (svg) => { const tag = "_b" + (++idN); return svg.replace(/(\bid="|url\(#|href="#)([\w-]+)/g, (m, a, b) => a + b + tag); };
  const framed = (svg, box) => fresh(box ? svg.replace(/(<svg\b[^>]*?\sviewBox=")[^"]*"/, `$1${box}"`) : svg);
  // the head frame: the closet's own portrait() frame (every friend picker in the arcade uses it, so tails never zoom a
  // friend out), else this game's own measure, else the plain head circle
  const portraits = new Map();
  const headSvg = (id) => { const svg = headArt[id] || friendSvg(id), f = fits.get(svg); if (f === undefined) measure(svg, id); return svg ? framed(svg, portraits.get(svg) || (f ? f.head : headBox(id))) : ""; };
  const fullSvg = (id) => { const svg = friendSvg(id), f = fits.get(svg); if (f === undefined) measure(svg, id); return svg ? framed(svg, f ? f.full : null) : ""; };
  // a photo for the string: head, shoulders and some of the outfit, framed the way the closet's Photo wall frames them
  const photoBox = (id) => { const [cx, cy] = FACE[id] || [100, 104, 176], dy = cy - 104; return [cx - 112, -30 + (Math.abs(dy) > 10 ? dy : 0), 224, 224].join(" "); };
  const photoSvg = (id) => { const svg = headArt[id] || friendSvg(id); return svg ? framed(svg, photoBox(id)).replace("<svg", '<svg preserveAspectRatio="xMidYMin slice"') : ""; };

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
      // Leelee wears the closet's Leaf hat (Jaime, 2026-12-24), in this game only. A hat the player chose in the closet stays: this only fills an empty head.
      { const base = V.drawFriend; V.drawFriend = function (id, o) {
        if (id !== "leelee") return base.call(V, id, o);
        let raw = null, w = null; try { raw = localStorage.getItem("cozy.wardrobe"); w = JSON.parse(raw); } catch (e) { w = null; }
        const all = w && typeof w === "object" && !Array.isArray(w) ? w : null, mine = all && all[id] && typeof all[id] === "object" ? all[id] : {};
        if (typeof mine["head"] === "string" && mine["head"] !== "none") return base.call(V, id, o);
        try { const n = Object.assign({ v: 2 }, all || {}); n[id] = Object.assign({}, mine, { head: "leafhat" }); localStorage.setItem("cozy.wardrobe", JSON.stringify(n)); return base.call(V, id, o); }
        catch (e) { return base.call(V, id, o); }
        finally { try { if (raw !== null) localStorage.setItem("cozy.wardrobe", raw); else localStorage.removeItem("cozy.wardrobe"); } catch (e) { /* private mode */ } }
      }; }
      V.ready.then(() => {
        const list = (V.friends() || []).filter((f) => f && ID.test(f.id) && f.name);
        if (!list.length) return;
        for (const f of list) {
          // what a paw holds comes from the player's own closet choice only (no other game's props)
          const chose = savedHand(f.id), svg = chose ? V.drawFriend(f.id) : drawWith(V, f.id, { hand: "none" }) || V.drawFriend(f.id);
          if (!svg) continue;
          art[f.id] = svg; headArt[f.id] = (chose && drawWith(V, f.id, { hand: "none" })) || svg;
          const hs = headArt[f.id];
          if (typeof V.portrait === "function") V.portrait(f.id, hs).then((vb) => { if (typeof vb === "string" && /^[\d.\s-]+$/.test(vb)) { portraits.set(hs, vb); redrawFriends(); } }).catch(() => {});
        }
        const got = list.filter((f) => art[f.id]);
        if (!got.length) return;
        CAST = got;
        window.WINS_ART = art;
        redrawFriends(); drawPhotos(); if ($("pals").open) drawPals();
      }).catch(() => {});
    };
    document.head.appendChild(s);
  })();
  function redrawFriends() {
    if (!$("menu").hidden) drawPanel();
    if (G) $("who").innerHTML = headSvg(G.friend);
    if (!$("endCard").hidden && G) $("endArt").innerHTML = headSvg(G.friend);
    document.querySelectorAll(".pal-card").forEach((b) => { b.querySelector(".head").innerHTML = headSvg(b.dataset.k); });
  }
  function chooseFriend() {
    if (S.friend !== "surprise" && (CAST.some((f) => f.id === S.friend) || (BAKED.some((f) => f.id === S.friend)))) return S.friend;
    const pool = CAST.filter((f) => f.id !== S.last);
    return pick(pool.length ? pool : CAST).id;
  }

  // ---------------- the page furniture ----------------
  $("wall").innerHTML = ART.wall();
  $("orn").innerHTML = ART.ornament();
  $("favicon").href = ART.favicon();
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------- the photo string: the closet's favourite friends, five at most (as in Sunny Slice) ----------------
  // Up to ten can be pinned (2026-12-28): with more than five, a random five each visit (COZY_VISIT.someFavourites).
  // No favourites pinned, no string. Everyone you've packed a lunch for is kept in the Lunch photos album.
  function favs() {
    try { const V = window.COZY_VISIT; return ((V && (V.someFavourites ? V.someFavourites(5) : V.favourites && V.favourites())) || []).filter((id) => typeof id === "string" && ID.test(id) && nameOf(id)).slice(0, 5); } catch (e) { return []; }
  }
  function drawPhotos() {
    const ids = favs(), was = $("photos").hidden;
    $("photos").hidden = !ids.length;
    // the photos arrive a moment after the box is sized: give the box its room again (phones hide them while packing)
    if (was !== $("photos").hidden && G && !$("game").hidden && !drag && !kb) requestAnimationFrame(fit);
    $("pols").innerHTML = ids.map((id, i) => `<span class="pol" style="--tilt:${[-4, 3, -2, 4, -3][i]}deg"><span class="peg"></span><span class="ph">${photoSvg(id)}</span></span>`).join("");
    $("photos").setAttribute("aria-label", "Photos of your favourite friends: " + ids.map(nameOf).join(", "));
    $("albumBtn").textContent = S.photos.length ? `Lunch photos (${S.photos.length})` : "Lunch photos";
  }
  $("albumBtn").addEventListener("click", () => {
    const ids = S.photos;
    $("albumSub").textContent = ids.length ? "Everyone you've packed a lunch for." : "Pack a lunch for a friend and their photo goes in here.";
    $("albumGrid").innerHTML = ids.map((id) => `<figure class="pol big"><span class="ph">${photoSvg(id)}</span><figcaption>${esc(nameOf(id))}</figcaption></figure>`).join("");
    $("album").showModal(); $("album").scrollTop = 0;
  });

  // ---------------- the menu: who you're packing for, then what kind of lunch ----------------
  const levelOf = (g) => PZ.bandBox(g.pack, g.band, g.i, g.seed);
  const BAND_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const bandOf = (p) => S.band[p] || "easy";
  const keyOf = (p, bd) => p + ":" + bd;
  const newSeed = () => (Math.random() * 2 ** 31) | 0;
  // a solved box, each piece wearing the food it has in play
  function solvedPieces(lv, foods) {
    const used = new Set();
    return lv.solution.map((s) => { const k = lv.tray.findIndex((t, j) => t.fp === s.fp && !used.has(j)); used.add(k); return Object.assign({ food: foods[k] }, s); });
  }
  function drawPanel() {
    const sur = S.friend === "surprise", id = sur ? null : S.friend;
    $("panelPal").innerHTML = sur ? `<div class="surprise-art">${HOUSE_ICONS.svg("dice")}</div>` : fullSvg(id);
    $("forName").textContent = sur ? "a surprise friend" : nameOf(id);
    $("panelSay").textContent = sur ? "A different friend comes by for each box. Who will it be?" : pick(["I'm so hungry! What's for lunch?", "Ooh, are you packing for me?", "I can't wait to see what's in my box!"]);
    $("surpriseBtn").setAttribute("aria-pressed", String(sur));
  }
  function drawMenu() {
    drawPanel();
    $("contBtn").hidden = !begun(S.game);
    if (S.game) $("contBtn").textContent = `Carry on: ${T[S.game.pack].name}, ${BAND_NAME[S.game.band].toLowerCase()} box ${S.game.i + 1}`;
    // the choices at the top, as in the other games: a button for each kind of lunch, then Easy / Medium / Hard (each
    // its own endless run), then the picked lunch's card: a little box packed with its real foods (drawn once the art
    // has loaded; until then the box waits empty, never with stand-in blocks) and the Pack button
    const p = pickedPack(), bd = bandOf(p), key = keyOf(p, bd), n = S.box[key] || 0, going = begun(S.games[key]) && S.games[key];
    $("kinds").innerHTML = PACKS.map((q) => `<button class="kind" role="radio" data-p="${q}" style="--pk:${T[q].card}" aria-checked="${q === p}" tabindex="${q === p ? 0 : -1}">${esc(T[q].name)}</button>`).join("");
    $("bands").innerHTML = PZ.BANDS.map((b) => `<button class="band" role="radio" data-b="${b}" aria-checked="${b === bd}" tabindex="${b === bd ? 0 : -1}">${BAND_NAME[b]}</button>`).join("");
    const ready = ART.hasArt(), lv = PZ.sample(p), foods = ART.foodsFor(lv, {});
    const pk = $("pack"); pk.style.setProperty("--pk", T[p].card);
    pk.innerHTML = `<span class="pk-art" aria-hidden="true">${ART.box(lv, { pieces: ready ? solvedPieces(lv, foods) : [], ledge: false })}</span>` +
      `<span class="pk-words"><span class="pk-name">${T[p].name}</span><span class="pk-tag">${T[p].tag}</span>` +
      `<span class="pk-done">${going ? `Box ${going.i + 1}, half packed` : n ? `${HOUSE_ICONS.svg("check")} ${n} packed` : `${BAND_NAME[bd]}, box 1`}</span>` +
      `<button class="btn primary pk-go" id="packGo" aria-label="${esc(T[p].name)}, ${BAND_NAME[bd]}: ${going ? `carry on box ${going.i + 1}` : `pack box ${n + 1}`}">${going ? "Carry on" : `Pack box ${n + 1}`}</button></span>`;
  }
  // the lunch picked on the menu: the last one chosen, else the one last played, else Bento
  function pickedPack() { return PACKS.includes(S.pick) ? S.pick : S.game && PACKS.includes(S.game.pack) ? S.game.pack : PACKS[0]; }
  // a lunch goes on forever: its next box, or the one you left half packed
  function openPack(p) {
    const bd = bandOf(p), key = keyOf(p, bd);
    if (S.games[key]) { resumeGame(S.games[key]); return; }
    startGame({ pack: p, band: bd, i: S.box[key] || 0 });
  }
  function choose(sel, set) {
    set(); save(); drawMenu(); SND.pick();
    const n = document.querySelector(sel); if (n) n.focus({ preventScroll: true });
  }
  $("kinds").addEventListener("click", (e) => { const c = e.target.closest(".kind"); if (c) choose(`.kind[data-p="${c.dataset.p}"]`, () => { S.pick = c.dataset.p; }); });
  $("bands").addEventListener("click", (e) => { const c = e.target.closest(".band"); if (c) choose(`.band[data-b="${c.dataset.b}"]`, () => { S.band[pickedPack()] = c.dataset.b; }); });
  // arrow keys move along a row of choices, as radio buttons do
  for (const [row, cls, attr, list, set] of [["kinds", "kind", "p", PACKS, (v) => { S.pick = v; }], ["bands", "band", "b", PZ.BANDS, (v) => { S.band[pickedPack()] = v; }]]) {
    $(row).addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; const c = e.target.closest("." + cls); if (!d || !c) return;
      e.preventDefault(); const v = list[(list.indexOf(c.dataset[attr]) + d + list.length) % list.length];
      choose(`.${cls}[data-${attr}="${v}"]`, () => set(v));
    });
  }
  $("pack").addEventListener("click", (e) => { if (e.target.closest(".pk-go, .pk-art")) openPack(pickedPack()); });
  $("contBtn").addEventListener("click", () => { if (S.game) resumeGame(S.game); });
  $("chooseBtn").addEventListener("click", openPals);
  // "Surprise me" always means a surprise friend (it used to switch back to the last friend when tapped again, so a
  // second tap always gave the same friend); choosing one friend is in "Choose a friend"
  $("surpriseBtn").addEventListener("click", () => { S.friend = "surprise"; save(); drawPanel(); SND.pick(); });
  $("who").addEventListener("click", openPals);

  function openPals() { drawPals(); $("pals").showModal(); $("pals").scrollTop = 0; }
  function drawPals() {
    const cur = G ? G.friend : S.friend;
    $("palList").innerHTML = CAST.map((f) => `<button class="pal-card" role="radio" data-k="${f.id}" aria-checked="${f.id === cur && S.friend !== "surprise"}"><span class="head">${headSvg(f.id)}</span><span class="nm">${esc(f.name)}</span></button>`).join("");
    $("palSurprise").setAttribute("aria-pressed", String(S.friend === "surprise"));
  }
  $("palList").addEventListener("click", (e) => {
    const b = e.target.closest(".pal-card"); if (!b) return;
    S.friend = b.dataset.k; save(); SND.pick(); $("pals").close();
    if (G && !G.won) { G.friend = S.friend; S.last = G.friend; persist(); drawStrip(true); } else drawPanel();
  });
  $("palSurprise").addEventListener("click", () => {
    S.friend = "surprise"; save(); $("pals").close();
    if (G && !G.won) { G.friend = chooseFriend(); S.last = G.friend; persist(); drawStrip(true); } else drawPanel();
  });

  // ---------------- a game ----------------
  let G = null;   // { lv, mode, pack, i, seed, size, friend, foods, pieces: [{ fp, food, r, on, x, y, t }], undo, won, ask }
  function startGame(spec) {
    const friend = chooseFriend(); S.last = friend;
    const g = { mode: "box", pack: PACKS.includes(spec.pack) ? spec.pack : "bento", band: PZ.BANDS.includes(spec.band) ? spec.band : "easy", i: Math.max(0, spec.i | 0), seed: Number.isInteger(spec.seed) ? spec.seed : newSeed(), friend };
    let lv;
    try { lv = levelOf(g); } catch (e) { return; }
    g.pieces = lv.tray.map((p) => ({ r: p.r, on: false, x: 0, y: 0 }));
    // this box's foods take the next turns through the lunch's drawings
    const turns = S.turns[g.pack] || (S.turns[g.pack] = {});
    g.foods = ART.hasArt() ? ART.foodsFor(lv, turns) : [];
    if (g.foods.length) lv.tray.forEach((p) => { turns[p.fp] = (turns[p.fp] || 0) + 1; });
    S.game = S.games[keyOf(g.pack, g.band)] = g; S.band[g.pack] = g.band; S.pick = g.pack; save();
    resumeGame(g);
  }
  function resumeGame(g) {
    let lv; try { lv = levelOf(g); } catch (e) { delete S.games[keyOf(g.pack, g.band)]; S.game = null; save(); drawMenu(); return; }
    if (g.pieces.length !== lv.tray.length) g.pieces = lv.tray.map((p) => ({ r: p.r, on: false, x: 0, y: 0 }));
    if (!Array.isArray(g.foods) || g.foods.length !== lv.tray.length) g.foods = ART.hasArt() ? ART.foodsFor(lv, S.turns[g.pack] || {}) : [];
    const foods = g.foods.length ? g.foods : ART.foodsFor(lv, S.turns[g.pack] || {});
    G = { lv, mode: "box", pack: g.pack, band: g.band, i: g.i, seed: g.seed, friend: g.friend, foods, undo: [], won: false, seq: 0, touched: begun(g),
      pieces: lv.tray.map((p, k) => ({ fp: p.fp, food: foods[k], r: ((g.pieces[k].r % 4) + 4) % 4, on: g.pieces[k].on, x: g.pieces[k].x, y: g.pieces[k].y, t: 0 })) };
    // a saved board that no longer fits (it shouldn't happen) is simply unpacked
    const filled = new Set();
    G.pieces.forEach((p) => { if (!p.on) return; const c = PZ.at(PZ.turned(p.fp, p.r), p.x, p.y); if (!PZ.fits(lv.box, c, filled)) p.on = false; else { c.forEach(([x, y]) => filled.add(x + "," + y)); p.t = ++G.seq; } });
    G.ask = pick(T[G.pack].asks);
    $("menu").hidden = true; $("game").hidden = false;
    closeEnd();
    if (window.SETTING) SETTING.show(G.pack);
    drawStrip(); hintLine(); fit();
    window.scrollTo(0, 0);
    if (!S.seenHelp) openHelp();
  }
  // a box only counts as half packed (and gets "Carry on") once a food has been moved; an opened, untouched box is
  // still kept, so coming back to that lunch gives the same box
  function begun(g) { return !!g && (g.touched === true || (Array.isArray(g.pieces) && g.pieces.some((p) => p && p.on))); }
  function persist() {
    if (!G) return;
    const key = keyOf(G.pack, G.band);
    S.game = G.won ? null : { mode: "box", pack: G.pack, band: G.band, i: G.i, seed: G.seed, friend: G.friend, touched: !!G.touched, foods: G.foods.filter((f) => !f.startsWith("ph:")).length === G.foods.length ? G.foods : [], pieces: G.pieces.map((p) => ({ r: p.r, on: p.on, x: p.x, y: p.y })) };
    if (S.game) S.games[key] = S.game; else delete S.games[key];
    save();
  }
  function toMenu() {
    if (G) persist();
    if (show) show.skip();
    closeEnd(); G = null;
    if (window.SETTING) SETTING.hide();
    $("game").hidden = true; $("menu").hidden = false; drawMenu(); window.scrollTo(0, 0);
  }
  $("menuBtn").addEventListener("click", toMenu);

  function drawStrip(pop) {
    $("who").innerHTML = headSvg(G.friend);
    $("who").setAttribute("aria-label", `Packing for ${nameOf(G.friend)}. Tap to choose someone else`);
    say(`For ${nameOf(G.friend)}: "${G.ask}"`, pop);
    $("boxline").textContent = `${T[G.pack].name} · ${BAND_NAME[G.band]} · box ${G.i + 1}`;
  }
  function say(text, pop) {
    const b = $("say"); b.textContent = text;
    if (pop && !reduced()) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
  }
  let hintT = 0;
  function hintLine(text) {
    clearTimeout(hintT);
    if (text !== undefined) { $("hint").textContent = text; return; }
    if (!G) return;
    const left = G.pieces.filter((p) => !p.on).length;
    $("hint").textContent = G.won ? "" : left === G.pieces.length ? "Drag a food into the box. Tap it to turn it." : left ? `${left} more to fit. Every square gets filled.` : "";
  }
  function tempHint(text, ms = 3400) { hintLine(text); hintT = setTimeout(() => hintLine(), ms); }

  // ---------------- sizes: as big a box as fits the screen, never too small to grab ----------------
  let cell = 44, tcell = 22, ox = 10, oy = 10;
  function layout() {
    // phones: up to 68 px a square; tablets (700 px and wider) let the box grow into the space, up to 112 px a square
    const big = window.innerWidth >= 700, b = G.lv.box, geo = ART.boxGeom(G.lv), vw = Math.min(window.innerWidth, big ? 980 : 560), vh = window.innerHeight;
    let byW = (vw - 24) / (geo.w / 100);
    // leave room for the header, photo string, friend, tray and buttons
    const tc = big ? 44 : 30, perRow = Math.max(3, Math.floor((vw - 24) / (tc * 2.8))), trayRows = Math.ceil(G.pieces.length / perRow);
    let byH = (vh - (big ? 380 : 330) - trayRows * (tc * 2.1)) / (geo.h / 100);
    if (WIDE.matches) {
      // sideways iPad: the box has the middle column (the friend on its left, the tray and buttons on its right),
      // as tall as the screen below the title allows
      const top = $("stage").getBoundingClientRect().top + window.scrollY, mid = Math.min(1400, window.innerWidth - 40) - 220 - 300 - 56;
      byW = (mid - 8) / (geo.w / 100); byH = (vh - top - 26 - (geo.utensil || 0)) / (geo.h / 100);
    }
    cell = Math.floor(Math.max(34, Math.min(big ? 112 : 68, fitCap, byW, Math.max(byH + fitGrow, 40))));
    tcell = Math.max(16, Math.min(tc, Math.round(cell * trayK)));   // tray foods big enough to catch with a thumb (every slot stays 48 px or more)
    ox = -geo.x / 100 * cell; oy = -geo.y / 100 * cell;
    const board = $("board");
    board.style.width = geo.w / 100 * cell + "px"; board.style.height = geo.h / 100 * cell + "px";
    board.style.setProperty("--cell", cell + "px");
    $("tray").style.setProperty("--tc", tcell + "px");
    board.innerHTML = `<div class="bx">${ART.box(G.lv)}</div><div class="shadow" id="shadow" style="left:${ox}px;top:${oy}px"></div><div class="pcs" id="pcs" style="left:${ox}px;top:${oy}px"></div>`;
  }
  // after a first layout, shrink the box if the buttons fell off the bottom of the screen (never below 34 px a cell)
  // the biggest squares that still keep the buttons and hint on the screen (bigger squares are easier to aim at):
  // a few tries, halving the gap each time, never below 34 px a square
  let fitCap = 999, fitGrow = 0, trayK = 0.6, trayH = 0, trayLock = false;   // trayH: the tallest the tray has been this box, so the buttons never rise as foods leave it
  const WIDE = window.matchMedia("(min-width: 900px) and (min-height: 600px) and (min-aspect-ratio: 5/4)");
  function fit() {
    trayLock = true; trayH = 0; $("tray").style.minHeight = "";
    // everything on the screen with no page scroll: the hint, the box, and the page's own bottom padding
    const ok = () => Math.max($("hint").getBoundingClientRect().bottom, $("stage").getBoundingClientRect().bottom) + window.scrollY <= window.innerHeight - 6 &&
      document.documentElement.scrollHeight <= window.innerHeight + 1;
    const search = () => {
      fitGrow = 9999; fitCap = 999; layout(); render();
      if (!ok()) {
        let lo = 34, hi = cell;
        for (let k = 0; k < 6 && hi - lo > 1; k++) { fitCap = Math.floor((lo + hi) / 2); layout(); render(); if (ok()) lo = fitCap; else hi = fitCap; }
        fitCap = lo; layout(); render();
      }
      return { cell, ok: ok() };
    };
    // a big box with lots of foods on a phone: the tray foods get a little smaller (they're full size again once
    // picked up) before the box does, if that keeps the box clearly bigger or stops the page scrolling
    // the game sits at the bottom of the screen and the lunch's scene shows above it: measured with no lift first
    $("game").style.setProperty("--lift", "0px");
    trayK = 0.6; const a = search();
    if (!a.ok || a.cell < 44) {
      trayK = 0.46; const b = search();
      if (!(b.ok && (!a.ok || b.cell >= a.cell + 3))) { trayK = 0.6; search(); }
    }
    fitCap = 999; fitGrow = 0;
    trayLock = false; render();
    // then the room left over goes above the game (2026-12-31, Jaime's idea), where the lunch's scene is drawn
    $("game").style.setProperty("--lift", Math.max(0, Math.floor(window.innerHeight - $("game").getBoundingClientRect().bottom - window.scrollY)) + "px");
    // the lunch's table and the things on it, laid out round the box as it is now
    if (window.SETTING) SETTING.place();
  }
  window.addEventListener("resize", () => { if (G && !drag && !kb) fit(); drawPhotos(); });

  const pieceSvg = (p) => ART.piece(p.food, p.fp, p.r);
  const label = (p) => `${ART.foodName(p.food)}${p.on ? ", in the box" : ", in the tray"}. Tap to turn, drag to move, or press Enter to pick it up`;
  function render() {
    if (!G) return;
    const pcs = $("pcs");
    pcs.innerHTML = G.pieces.map((p, k) => {
      if (!p.on || (drag && drag.k === k && drag.lifted) || (kb && kb.k === k)) return "";
      const t = PZ.turned(p.fp, p.r);
      return `<div class="bed" style="left:${p.x * cell}px;top:${p.y * cell}px;width:${t.w * cell}px;height:${t.h * cell}px">${ART.bed(p.fp, p.r, G.pack)}</div><div class="pc on" data-k="${k}" tabindex="0" role="button" aria-label="${esc(label(p))}" style="left:${p.x * cell}px;top:${p.y * cell}px;width:${t.w * cell}px;height:${t.h * cell}px">${pieceSvg(p)}</div>`;
    }).join("");
    const off = G.pieces.map((p, k) => [p, k]).filter(([p]) => !p.on);
    $("tray").innerHTML = off.map(([p, k]) => {
      const t = PZ.turned(p.fp, p.r), lifted = (drag && drag.k === k && drag.lifted) || (kb && kb.k === k), m = Math.max(t.w, t.h);
      return `<div class="slot" style="width:${Math.max(48, m * tcell + 8)}px;height:${Math.max(48, m * tcell + 8)}px"><div class="pc${lifted ? " away" : ""}" data-k="${k}" tabindex="0" role="button" aria-label="${esc(label(p))}" style="width:${t.w * tcell}px;height:${t.h * tcell}px">${pieceSvg(p)}</div></div>`;
    }).join("") || (G.won ? "" : `<span class="tray-empty">Every food is in the box</span>`);
    if (!trayLock) { const tr = $("tray"); tr.style.minHeight = ""; trayH = Math.max(trayH, tr.offsetHeight); tr.style.minHeight = trayH + "px"; }
    $("undoBtn").disabled = !G.undo.length || G.won;
    $("clearBtn").disabled = !G.pieces.some((p) => p.on) || G.won;
    $("hintBtn").disabled = G.won;
    if (window.SETTING) SETTING.check();
  }

  // ---------------- moves ----------------
  const snap = () => JSON.stringify(G.pieces.map((p) => [p.r, p.on, p.x, p.y]));
  function remember() { G.undo.push(snap()); if (G.undo.length > 200) G.undo.shift(); }
  function filledBut(k) {
    const f = new Set();
    G.pieces.forEach((p, j) => { if (j !== k && p.on) PZ.at(PZ.turned(p.fp, p.r), p.x, p.y).forEach(([x, y]) => f.add(x + "," + y)); });
    return f;
  }
  const canPut = (k, r, x, y) => PZ.fits(G.lv.box, PZ.at(PZ.turned(G.pieces[k].fp, r), x, y), filledBut(k));
  function occupant(cx, cy) {
    for (let k = G.pieces.length - 1; k >= 0; k--) {
      const p = G.pieces[k]; if (!p.on) continue;
      if (PZ.turned(p.fp, p.r).cells.some(([x, y]) => x + p.x === cx && y + p.y === cy)) return k;
    }
    return -1;
  }
  function moved(sound) {
    G.touched = true; persist(); render(); hintLine();
    if (sound) SND[sound]();
    if (sound === "place") SND.buzz("light");     // the food snaps into its spot
    checkWin();
  }
  function place(k, r, x, y) {
    remember();
    const p = G.pieces[k]; p.r = r; p.on = true; p.x = x; p.y = y; p.t = ++G.seq;
    moved("place");
    if (!reduced()) { const el = document.querySelector(`#pcs .pc[data-k="${k}"]`); if (el) el.classList.add("drop"); }
  }
  function unplace(k, sound = "pick") { remember(); G.pieces[k].on = false; moved(sound); }
  // turn a food a quarter turn: in the tray it just turns; in the box it turns about its middle and slides the least
  // it can to stay inside; with no room to turn there it gives a little wiggle and stays put
  function turn(k) {
    const p = G.pieces[k], r = (p.r + 1) % 4;
    if (!p.on) { remember(); p.r = r; moved("turn"); spin(k); return; }
    const a = PZ.turned(p.fp, p.r), b = PZ.turned(p.fp, r);
    const bx = Math.round(p.x + a.w / 2 - b.w / 2), by = Math.round(p.y + a.h / 2 - b.h / 2);
    const tries = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) tries.push([bx + dx, by + dy, Math.abs(dx) + Math.abs(dy)]);
    tries.sort((u, v) => u[2] - v[2]);
    const ok = tries.find(([x, y]) => canPut(k, r, x, y));
    if (ok) { remember(); p.r = r; p.x = ok[0]; p.y = ok[1]; moved("turn"); spin(k); return; }
    SND.boop();
    const el = document.querySelector(`#pcs .pc[data-k="${k}"]`); if (el && !reduced()) { el.classList.remove("wiggle"); void el.offsetWidth; el.classList.add("wiggle"); }
    tempHint("No room to turn it there. Drag it somewhere roomier, or back to the tray, then tap it.");
  }
  function spin(k) { if (reduced()) return; const el = document.querySelector(`.pc[data-k="${k}"]`); if (el) el.classList.add("spin"); }
  $("undoBtn").addEventListener("click", () => {
    if (!G || !G.undo.length || G.won) return;
    const s = JSON.parse(G.undo.pop());
    s.forEach(([r, on, x, y], k) => Object.assign(G.pieces[k], { r, on, x, y }));
    persist(); render(); hintLine(); SND.pick(); SND.buzz("light");
  });
  $("clearBtn").addEventListener("click", () => {
    if (!G || G.won || !G.pieces.some((p) => p.on)) return;
    remember(); G.pieces.forEach((p) => { p.on = false; }); persist(); render(); SND.pick(); SND.buzz("light");
    tempHint("Everything's back in the tray. Undo puts it all back.");
  });

  // ---------------- the hint: one food set where it can go, or one that's in the way taken out ----------------
  const cellsKey = (fp, r, x, y) => PZ.at(PZ.turned(fp, r), x, y).map((c) => c.join(",")).sort().join(";");
  function hint() {
    if (!G || G.won) return;
    const placed = G.pieces.map((p, k) => [p, k]).filter(([p]) => p.on);
    const fixed = placed.map(([p]) => ({ fp: p.fp, r: p.r, x: p.x, y: p.y }));
    const all = G.pieces.map((p) => p.fp);
    const sol = PZ.solve(G.lv.box, all, fixed, 150000);
    if (sol && sol.length) { hintPlace(sol[0]); return; }
    // stuck: the food most recently put in that, taken out, lets everything fit again
    if (sol === null) {
      for (const [p, k] of placed.slice().sort((a, b) => b[0].t - a[0].t)) {
        const rest = placed.filter(([, j]) => j !== k).map(([q]) => ({ fp: q.fp, r: q.r, x: q.x, y: q.y }));
        if (PZ.solve(G.lv.box, all, rest, 60000)) { hintOut(k); return; }
      }
    }
    // still stuck (or it ran out of tries): follow the answer the box was made with
    const want = G.lv.solution.find((s) => !placed.some(([p]) => cellsKey(p.fp, p.r, p.x, p.y) === cellsKey(s.fp, s.r, s.x, s.y)));
    if (!want) return;
    const cover = new Set(PZ.at(PZ.turned(want.fp, want.r), want.x, want.y).map((c) => c.join(",")));
    const blocker = placed.find(([p]) => PZ.at(PZ.turned(p.fp, p.r), p.x, p.y).some((c) => cover.has(c.join(","))));
    if (blocker) hintOut(blocker[1]); else hintPlace(want);
  }
  function hintPlace(s) {
    let k = G.pieces.findIndex((p) => !p.on && p.fp === s.fp && p.r % 4 === s.r % 4);
    if (k < 0) k = G.pieces.findIndex((p) => !p.on && p.fp === s.fp);
    if (k < 0) return;
    place(k, s.r, s.x, s.y);
    if (!G.won) { SND.chime(); tempHint(`There's a spot for the ${ART.foodName(G.pieces[k].food).toLowerCase()}.`); }
  }
  function hintOut(k) {
    unplace(k, "pick");
    tempHint(`The ${ART.foodName(G.pieces[k].food).toLowerCase()} was in the way, so it's back in the tray. Try it somewhere else.`, 4400);
  }
  $("hintBtn").addEventListener("click", hint);

  // ---------------- dragging, tapping and turning ----------------
  // pointer events with a little slop: a tap turns a food, a drag carries it. The food you're carrying is drawn at box
  // size, held up above your finger (Settings), and the spot it would land on shows as a soft shadow in the box.
  let drag = null;
  const hold = $("hold");
  function gridOrigin() { const r = $("board").getBoundingClientRect(); return { x: r.left + ox, y: r.top + oy }; }
  const GRAB = 14;
  function trayHit(x, y) {
    let best = -1, bd = Infinity;
    for (const sl of document.querySelectorAll("#tray .slot")) {
      const pc = sl.querySelector(".pc"); if (!pc) continue;
      const r = sl.getBoundingClientRect();
      if (x < r.left - GRAB || x > r.right + GRAB || y < r.top - GRAB || y > r.bottom + GRAB) continue;
      const d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2);
      if (d < bd) { bd = d; best = +pc.dataset.k; }
    }
    return best;
  }
  function boardHit(x, y) {
    const b = $("board").getBoundingClientRect();
    if (x < b.left - GRAB || x > b.right + GRAB || y < b.top - GRAB || y > b.bottom + GRAB) return -1;
    const o = gridOrigin(), at = (px, py) => occupant(Math.floor((px - o.x) / cell), Math.floor((py - o.y) / cell));
    let k = at(x, y);
    if (k >= 0) return k;
    for (const [dx, dy] of [[GRAB, 0], [-GRAB, 0], [0, GRAB], [0, -GRAB], [GRAB, GRAB], [-GRAB, GRAB], [GRAB, -GRAB], [-GRAB, -GRAB]]) { k = at(x + dx, y + dy); if (k >= 0) return k; }
    return -1;
  }
  function startDrag(e, k, from) {
    if (!G || G.won || drag || kb) return;
    const p = G.pieces[k], t = PZ.turned(p.fp, p.r);
    let fx = 0.5, fy = 0.5;
    if (from === "board") { const o = gridOrigin(); fx = ((e.clientX - o.x) / cell - p.x) / t.w; fy = ((e.clientY - o.y) / cell - p.y) / t.h; }
    else {   // held where you touched it, kept inside the food
      const el = document.querySelector(`#tray .pc[data-k="${k}"]`), r = el.getBoundingClientRect();
      fx = Math.max(0.1, Math.min(0.9, (e.clientX - r.left) / r.width)); fy = Math.max(0.1, Math.min(0.9, (e.clientY - r.top) / r.height));
    }
    if (from === "board") { fx = Math.max(0, Math.min(1, fx)); fy = Math.max(0, Math.min(1, fy)); }
    drag = { k, from, id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, fx, fy, lifted: false, touch: e.pointerType !== "mouse", at: null, t: performance.now() };
  }
  function lift() {
    drag.lifted = true;
    hold.innerHTML = `<div class="held">${pieceSvg(G.pieces[drag.k])}</div>`;
    hold.hidden = false;
    render(); SND.pick(); SND.buzz("select");   // picked up a food
    follow();
  }
  function follow() {
    const p = G.pieces[drag.k], t = PZ.turned(p.fp, p.r), w = t.w * cell, h = t.h * cell;
    const up = drag.touch && S.opts.lift ? Math.max(cell * 1.1, 50) : 0;
    const left = drag.x - drag.fx * w, top = drag.y - drag.fy * h - up;
    const held = hold.firstChild; held.style.width = w + "px"; held.style.height = h + "px";
    held.style.transform = `translate(${left}px, ${top}px)`;
    // forgiving drops: the nearest spot it fits, up to most of a square away from where it's held
    const o = gridOrigin(), fx = (left - o.x) / cell, fy = (top - o.y) / cell;
    let best = null;
    for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 2; dx++) {
      const gx = Math.floor(fx) + dx, gy = Math.floor(fy) + dy, dd = Math.hypot(gx - fx, gy - fy);
      if (dd < 0.8 && (!best || dd < best[2]) && canPut(drag.k, p.r, gx, gy)) best = [gx, gy, dd];
    }
    drag.at = best ? [best[0], best[1]] : null;
    showShadow(drag.at ? PZ.at(t, drag.at[0], drag.at[1]) : null);
  }
  function showShadow(cells) {
    const sh = $("shadow"); if (!sh) return;
    sh.innerHTML = cells ? cells.map(([x, y]) => `<i style="left:${x * cell}px;top:${y * cell}px;width:${cell}px;height:${cell}px"></i>`).join("") : "";
  }
  function endDrag(cancel) {
    const d = drag; drag = null;
    hold.hidden = true; hold.innerHTML = ""; showShadow(null);
    if (!d) return;
    if (!d.lifted) { if (!cancel) turn(d.k); else render(); return; }
    const p = G.pieces[d.k];
    if (!cancel && d.at) { place(d.k, p.r, d.at[0], d.at[1]); return; }
    if (!cancel && p.on) { unplace(d.k, "pick"); return; }   // dragged out of the box: back to the tray
    persist(); render();
    if (!cancel) SND.pick();
  }
  document.addEventListener("pointerdown", (e) => {
    if (!G || $("game").hidden) return;
    // a food we think is still held, but this new touch is the only finger on the glass (isPrimary) or the same
    // pointer pressing again: the phone never told us the last finger lifted, so let that food go and start fresh
    if (drag && (e.pointerId === drag.id || (e.pointerType !== "mouse" && e.isPrimary))) endDrag(true);
    if (drag && e.pointerId !== drag.id) {   // a real second finger while carrying: turn it
      if (drag.lifted) { rotateHeld(); e.preventDefault(); }
      return;
    }
    if (e.button && e.button !== 0) return;
    // generous grabbing (Jaime found small foods finicky on the phone): a tray food can be caught anywhere in its
    // slot or up to 14 px around it, and a food in the box up to 14 px outside its own squares
    const tk = trayHit(e.clientX, e.clientY);
    if (tk >= 0) { e.preventDefault(); startDrag(e, tk, "tray"); return; }
    const bk = boardHit(e.clientX, e.clientY);
    if (bk >= 0) { e.preventDefault(); startDrag(e, bk, "board"); }
  });
  document.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.x = e.clientX; drag.y = e.clientY;
    if (!drag.lifted && Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 6) lift();
    if (drag.lifted) { follow(); e.preventDefault(); }
  }, { passive: false });
  document.addEventListener("pointerup", (e) => { if (drag && e.pointerId === drag.id) endDrag(false); });
  document.addEventListener("pointercancel", (e) => { if (drag && e.pointerId === drag.id) endDrag(true); });
  // safety net (a tester's phone, in the app): if the phone never tells us the finger lifted, the game thought a food
  // was still held, so every new tap counted as "a second finger" and turned it again and again. With no finger on
  // the glass nothing can be held, and nothing stays held when the app goes to the background.
  document.addEventListener("touchend", (e) => { if (drag && drag.touch && e.touches.length === 0) setTimeout(() => { if (drag && drag.touch) endDrag(false); }, 0); });
  document.addEventListener("touchcancel", (e) => { if (drag && drag.touch && e.touches.length === 0) endDrag(true); });
  document.addEventListener("touchstart", (e) => {   // a fresh first finger while we think one is already down: the old hold is stale
    if (drag && drag.touch && e.touches.length === 1 && e.changedTouches.length === 1 && performance.now() - drag.t > 250) endDrag(true);
  }, { capture: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden && drag) endDrag(true); });
  window.addEventListener("pagehide", () => { if (drag) endDrag(true); });
  window.addEventListener("blur", () => { if (drag) endDrag(true); });
  // no page scroll or long-press menu while carrying a food
  document.addEventListener("touchmove", (e) => { if (drag) e.preventDefault(); }, { passive: false });
  document.addEventListener("contextmenu", (e) => { if (e.target.closest && e.target.closest(".pc, #board")) e.preventDefault(); });
  document.addEventListener("wheel", (e) => { if (drag && drag.lifted) { e.preventDefault(); rotateHeld(); } }, { passive: false });
  function rotateHeld() {
    const p = G.pieces[drag.k];
    p.r = (p.r + 1) % 4;
    [drag.fx, drag.fy] = [1 - drag.fy, drag.fx];   // the spot you're holding turns with it
    hold.innerHTML = `<div class="held${reduced() ? "" : " spin"}">${pieceSvg(p)}</div>`;
    SND.turn(); follow();
  }

  // ---------------- keyboard: Enter picks a food up, arrows move it over the box, R turns, Enter puts it down ----------------
  let kb = null;
  function kbShow() {
    const p = G.pieces[kb.k], t = PZ.turned(p.fp, p.r), o = gridOrigin();
    hold.hidden = false;
    hold.innerHTML = `<div class="held kb">${pieceSvg(p)}</div>`;
    const held = hold.firstChild; held.style.width = t.w * cell + "px"; held.style.height = t.h * cell + "px";
    held.style.transform = `translate(${o.x + kb.x * cell}px, ${o.y + kb.y * cell}px)`;
    const ok = canPut(kb.k, p.r, kb.x, kb.y);
    showShadow(ok ? PZ.at(t, kb.x, kb.y) : null);
    hintLine(ok ? "Enter puts it here. Arrows move it, R turns it, Escape puts it back." : "It doesn't fit here. Arrows move it, R turns it, Escape puts it back.");
  }
  function kbEnd(put) {
    const k = kb.k, p = G.pieces[k], at = [kb.x, kb.y]; kb = null;
    hold.hidden = true; hold.innerHTML = ""; showShadow(null);
    if (put && canPut(k, p.r, at[0], at[1])) place(k, p.r, at[0], at[1]); else { persist(); render(); hintLine(); }
    const el = document.querySelector(`.pc[data-k="${k}"]`); if (el) el.focus();
  }
  document.addEventListener("keydown", (e) => {
    if (!G || G.won || $("game").hidden || document.querySelector("dialog[open]")) return;
    if (drag && drag.lifted && (e.key === "r" || e.key === "R" || e.key === " ")) { e.preventDefault(); rotateHeld(); return; }
    if (kb) {
      const p = G.pieces[kb.k], t = PZ.turned(p.fp, p.r), b = G.lv.box;
      const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (mv) { e.preventDefault(); kb.x = Math.max(0, Math.min(b.w - t.w, kb.x + mv[0])); kb.y = Math.max(0, Math.min(b.h - t.h, kb.y + mv[1])); kbShow(); return; }
      if (e.key === "r" || e.key === "R") { e.preventDefault(); p.r = (p.r + 1) % 4; const t2 = PZ.turned(p.fp, p.r); kb.x = Math.max(0, Math.min(kb.x, b.w - t2.w)); kb.y = Math.max(0, Math.min(kb.y, b.h - t2.h)); SND.turn(); kbShow(); return; }
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); kbEnd(true); return; }
      if (e.key === "Escape") { e.preventDefault(); kbEnd(false); return; }
      return;
    }
    const el = document.activeElement && document.activeElement.closest && document.activeElement.closest(".pc");
    if (!el) return;
    const k = +el.dataset.k, p = G.pieces[k];
    if (e.key === "r" || e.key === "R") { e.preventDefault(); turn(k); const n = document.querySelector(`.pc[data-k="${k}"]`); if (n) n.focus(); return; }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const t = PZ.turned(p.fp, p.r), b = G.lv.box;
      kb = { k, x: Math.max(0, Math.min(p.on ? p.x : 0, b.w - t.w)), y: Math.max(0, Math.min(p.on ? p.y : 0, b.h - t.h)) };
      render(); SND.pick(); kbShow();
    }
  });

  // ---------------- the win ----------------
  let show = null;
  function checkWin() {
    if (G.won || G.pieces.some((p) => !p.on)) return;
    let n = 0; G.pieces.forEach((p) => { n += PZ.size(p.fp); });
    if (n === G.lv.box.cells.size) win();
  }
  async function win() {
    G.won = true;
    SND.buzz("medium", 0.05);     // the box is full (50 ms after the snap's buzz, so the 40 ms throttle keeps both)
    const g = G;
    const key = keyOf(G.pack, G.band);
    S.box[key] = Math.max(S.box[key] || 0, G.i + 1);
    delete S.games[key];
    const newPhoto = !S.photos.includes(G.friend);
    if (newPhoto) S.photos.push(G.friend);
    S.game = null; save();
    render(); hintLine("");
    const which = S.winIdx % WINS.list.length, showId = WINS.list[which].id;
    // the feast eats it all, so its thank-you is about eating; the other shows keep the box for later
    const name = nameOf(G.friend), thanks = showId === "feast" ? pick(T[G.pack].thanks) : pick(["It all fits! I can't wait to eat it all up!", "Wow, so neat! Yummy yummy yummy!", "Look at it! It's perfect! Thank you!"]);
    say(`${name}: "${thanks}"`, true);
    await wait(reduced() ? 150 : 600);
    if (G !== g) return;
    // the long, showy win: skippable with a tap (after a short grace, so the last placing tap can't skip it), Enter, Space or Escape
    const host = $("winHost");
    host.hidden = false; host.className = "win-host catch";
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const onTap = (e) => { if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return; if (e.type === "keydown") e.preventDefault();
      if (performance.now() - t0 < GRACE) return; if (show) show.skip(); };
    host.addEventListener("pointerdown", onTap); document.addEventListener("keydown", onTap);
    S.winIdx = (S.winIdx + 1) % WINS.list.length; save();
    try {
      show = WINS.play(showId, host, { friend: G.friend, name, line: thanks, reduced: reduced(), level: G.lv, pack: G.pack, newPhoto,
        pieces: G.pieces.map((p) => ({ fp: p.fp, food: p.food, r: p.r, x: p.x, y: p.y })) });
      await show.done;
    } catch (e) { /* a show that can't play is skipped */ }
    show = null;
    clearTimeout(chipT); chip.remove(); host.removeEventListener("pointerdown", onTap); document.removeEventListener("keydown", onTap);
    host.hidden = true; host.className = "win-host"; host.innerHTML = "";
    if (G !== g) return;
    drawPhotos();
    openEnd(name, thanks, newPhoto);
  }
  function openEnd(name, thanks, newPhoto) {
    const c = $("endCard");
    $("endArt").innerHTML = headSvg(G.friend);
    $("endTitle").textContent = G.pack === "breakfast" ? "Breakfast is served!" : G.pack === "picnic" ? "Picnic packed!" : "Lunch packed!";
    const n = G.i + 1, many = n % 10 === 0 ? ` That's ${n} boxes of ${T[G.pack].name.toLowerCase()}!` : "";
    $("endSub").textContent = `${name}: "${thanks}"` + (newPhoto ? ` Their photo is in your Lunch photos now.` : "") + many;
    $("nextBtn").textContent = "Next box";
    c.hidden = false; cardAt = performance.now();
    const r = $("board").getBoundingClientRect(); c.style.top = Math.max(80, r.top + r.height / 2 + window.scrollY) + "px";
    $("miniNext").hidden = true;
    SND.chime(); SND.buzz("success", 0.05);
    $("nextBtn").focus({ preventScroll: true });
  }
  function closeEnd() { $("endCard").hidden = true; $("miniNext").hidden = true; }
  $("admireBtn").addEventListener("click", () => { closeEnd(); $("miniNext").textContent = $("nextBtn").textContent; $("miniNext").hidden = false; });
  // a tap around the win card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it did.
  // A tap in the card's first moment is ignored, so the tap that skipped the show never closes the card it brought.
  let cardAt = 0;
  document.addEventListener("click", (e) => {
    if ($("endCard").hidden || performance.now() - cardAt < 400) return;
    if (e.target.closest("#endCard, button, a, input, select, label, dialog")) return;
    $("admireBtn").click();
  });
  function next() {
    closeEnd();
    if (!G) return;
    startGame({ pack: G.pack, band: G.band, i: S.box[keyOf(G.pack, G.band)] || G.i + 1 });
  }
  $("nextBtn").addEventListener("click", next);
  $("miniNext").addEventListener("click", next);

  // ---------------- how to play: a little box where one food slides in, the other turns and drops in ----------------
  function drawHow() {
    const lv = { pack: "bento", box: PZ.makeBox(["...", "..."]), tray: [], seed: 1 }, geo = ART.boxGeom(lv), W = window.matchMedia("(min-width: 700px) and (min-height: 700px)").matches ? 240 : 170, k = W / geo.w;
    const L = (ART.FOODS.bento.find((f) => f.footprint === "4L") || { id: "ph:bento:1" }).id, D = (ART.FOODS.bento.find((f) => f.footprint === "2") || { id: "ph:bento:2" }).id;
    const at = (x, y, w, h) => `left:${((x * 100 - geo.x) * k).toFixed(1)}px;top:${((y * 100 - geo.y) * k).toFixed(1)}px;width:${(w * 100 * k).toFixed(1)}px;height:${(h * 100 * k).toFixed(1)}px`;
    $("how").innerHTML = `<div class="how-box" style="width:${W}px;height:${(geo.h * k).toFixed(1)}px">${ART.box(lv)}` +
      `<div class="how-pc h-l" style="${at(0, 0, 3, 2)}">${ART.piece(L, "4L", 0)}</div><div class="how-pc h-d" style="${at(1, 0, 2, 1)}">${ART.piece(D, "2", 0)}</div>` +
      `<div class="how-tap" style="left:${((200 - geo.x) * k).toFixed(0)}px;top:${((geo.h - 30) * k).toFixed(0)}px"></div></div>`;
  }
  function openHelp() { drawHow(); $("help").showModal(); $("help").scrollTop = 0; }
  $("helpBtn").addEventListener("click", openHelp);
  // a tap anywhere (on the sheet or around it) closes How to play
  $("help").addEventListener("click", () => $("help").close());
  $("help").addEventListener("close", () => { if (!S.seenHelp) { S.seenHelp = true; save(); } });
  $("setBtn").addEventListener("click", () => { $("optSound").checked = S.opts.sound; $("optLift").checked = S.opts.lift; $("settings").showModal(); $("settings").scrollTop = 0; });
  $("optSound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); if (S.opts.sound) SND.chime(); });
  $("optLift").addEventListener("change", (e) => { S.opts.lift = e.target.checked; save(); });

  // ---------------- start ----------------
  drawPhotos(); drawMenu();
  ART.loadFoods().then(() => {
    if (G) { G.foods = ART.foodsFor(G.lv); G.pieces.forEach((p, i) => { p.food = G.foods[i]; }); fit(); }
    if (!$("menu").hidden) drawMenu();
    window.BENTO_READY = true;
  });
  if (!S.seenHelp) setTimeout(() => { if (!S.seenHelp && !$("help").open) openHelp(); }, 400);
  // for the screenshot and GIF tools in tools/
  window.BENTO = { get G() { return G; }, get S() { return S; }, startGame, toMenu, hint, rotate: turn,
    fill(n) { const sp = solvedPieces(G.lv, G.foods); let c = 0; for (const s of sp) { if (c >= n) break; const k = G.pieces.findIndex((p) => !p.on && p.food === s.food && p.fp === s.fp); if (k < 0) continue; Object.assign(G.pieces[k], { r: s.r, x: s.x, y: s.y, on: true }); c++; } persist(); render(); hintLine(); checkWin(); } };
})();
