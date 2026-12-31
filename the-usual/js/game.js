/* The tea counter: screens, saving and the game loop. The rules and the shelf maker are in shop.js, the drawings in
   art.js, the sounds in sound.js, the friends (from the Dress-Up Closet) in friends.js, and the game's name in name.js.
   One order is three choices, read off the friend's photo: TEA (the tin on the shelf) -> TEACUP (their cup on the
   dresser) -> TREAT (their chocolate on the spinning stand). Between the teacup and the treat Rosie scoops the leaves
   in and the cup fills (a tap on the shop hurries the scoops). While the treat is being found, the little dishes on
   the counter are extras for fun (never checked).
   Nothing is timed and nothing can be lost: a wrong pick just goes back. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const NAME = window.GAME_NAME || { name: "", tag: "" };
  const RM = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const REG = SHOP.REG;

  // ---------------- saved things (a damaged save never stops the game) ----------------
  const KEY = "theusual.v1", BANDS = ["easy", "medium", "tricky"];
  const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);
  // Endless only (Jaime, 2026-12-27: no levels or daily in games that make their own puzzles): pick Easy, Medium or
  // Tricky and open the shop; eight friends at that difficulty, then closing time, then a fresh eight. runs.shop is the
  // eight in progress: { mode: "shop", band, seed, i (cups done), friends (eight closet ids) }.
  function cleanRun(r, band) {
    if (!isObj(r) || typeof r.seed !== "string" || r.seed.length > 60 || !Number.isInteger(r.i) || r.i < 0) return null;
    const friends = Array.isArray(r.friends) && r.friends.length === 8 && r.friends.every((id) => typeof id === "string" && REG[id]) ? r.friends.slice() : null;
    return { mode: "shop", band: BANDS.includes(r.band) ? r.band : band, seed: r.seed, i: r.i, friends };
  }
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!isObj(s)) s = {};
    const o = isObj(s.opts) ? s.opts : {}, runs = isObj(s.runs) ? s.runs : {}, book = {};
    if (isObj(s.book)) for (const id of SHOP.IDS) if (s.book[id]) book[id] = 1;
    const band = BANDS.includes(s.band) ? s.band : "easy";
    // an old save's day number and Daily shop are let go quietly; a day half-served carries on as an eight at the
    // picked difficulty, and so does a slow afternoon (from the cup it was on in its eight)
    let shop = cleanRun(runs.shop, band);
    if (shop && (shop.i > 7 || !shop.friends)) shop = null;
    if (!shop) { const d = cleanRun(runs.day, band); if (d && d.i > 0 && d.i <= 7 && d.friends) shop = d; }
    if (!shop) { const w = cleanRun(runs.slow, band); if (w && w.i % 8 > 0) shop = Object.assign(w, { i: w.i % 8, friends: null }); }
    return {
      v: 1,
      served: Number.isFinite(s.served) && s.served >= 0 ? Math.floor(s.served) : 0,
      book, seenHelp: !!s.seenHelp, band,
      opts: { sound: o.sound !== false, tins: !!o.tins },
      runs: { shop },
    };
  }
  const S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on without saving */ } };
  SND.set(S.opts.sound);
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------- the page's fixed drawings and the name ----------------
  document.querySelectorAll("[data-name]").forEach((el) => { el.textContent = NAME.name; });
  document.querySelectorAll("[data-tag]").forEach((el) => { el.textContent = NAME.tag; });
  $("favicon").href = ART.favicon();
  $("orn").innerHTML = `<svg viewBox="-34 -76 68 78" class="orn-bob">${ART.tinParts(REG.capy.tin)}</svg>`;
  $("kettle").innerHTML = ART.kettle() + `<span class="puffs" id="puffs"></span>`;
  $("shopBtn").innerHTML = ART.door();
  $("dragon").innerHTML = ART.dragon(); $("rug").innerHTML = ART.rug(); $("dresserBg").innerHTML = ART.dresser();
  $("turnL").innerHTML = ART.turn(-1); $("turnR").innerHTML = ART.turn(1);
  $("dishes").innerHTML = ART.TOPS.map((n) => `<button class="dish" data-top="${n}" aria-pressed="false" aria-label="${n === "sugar" ? "A sugar cube" : n === "milk" ? "Milk" : n === "honey" ? "Honey" : n === "mint" ? "A mint leaf" : "A slice of lemon"}">${ART.dish(n)}</button>`).join("") + `<i class="ledge"></i>`;
  $("bookIc").innerHTML = ART.book(); $("stripBookIc").innerHTML = ART.book();
  $("dayIc").innerHTML = ART.kettle();
  $("how").innerHTML = `<div class="h-step a1">${ART.tin(REG.lion.tin)}<span>tea</span></div><i class="h-arrow"></i><div class="h-step">${ART.chinaSvg(REG.lion.china, { ry: 6 })}<span>teacup</span></div><i class="h-arrow"></i><div class="h-step">${TRUF.svg(REG.lion.treat, { size: 54, face: true })}<span>treat</span></div>`;
  function drawRosie() {
    const svg = PALS.rosie();
    $("rosie").innerHTML = svg; $("menuRosie").innerHTML = PALS.rosie();
  }
  drawRosie();
  // the closing card shows the shop's own piece, a cup of tea with its leaf (friends stay off the win cards: Jaime, 2026-12-27)
  $("endArt").innerHTML = ART.cup("full").replace('class="cup"', 'class="cup leafy"').replace('viewBox="-30 -40 60 46"', 'viewBox="-31 -45 62 56"')
    .replace('fill="#fffdf8" stroke="none"', 'fill="#e0a868" stroke="none"');
  PALS.ready.then(() => { drawRosie(); drawFrames(); if (!$("menu").hidden) { renderMenu(); sceneFriend = ""; menuScene(); } });

  // ---------------- the antique photo frames on top of the tin cabinet, right of the dragon kettle ----------------
  // The player's favourite friends first (the arcade's shared favourites); any frame left over gets one of this shop's
  // regulars (Rosie, then friends who come in for tea), so a frame is never empty. Just pictures: they take no taps.
  //   a: dark walnut with a gold inner bevel, on an easel leg   b: an oval gilt frame on a little wooden stand
  //   c: a small oak frame with gold corners, on an easel leg
  const FRAMES = [
    { w: 34, h: 38, win: [6.5, 6.5, 17, 25], bg: "#f3e6c6", art: (W, H) =>
      `<path d="M15,20 L${W - 2.5},${H - 1.2}" stroke="${ART.O}" stroke-width="4.4" stroke-linecap="round"/><path d="M15,20 L${W - 2.5},${H - 1.2}" stroke="#5a3420" stroke-width="2" stroke-linecap="round"/>`,
      ring: (W, H) => `<path fill-rule="evenodd" fill="#6b3f24" stroke="${ART.O}" stroke-width="1.5" d="M1.5,1.5 H28.5 V${H - 1.5} H1.5 Z M6.5,6.5 V31.5 H23.5 V6.5 Z"/>` +
        `<path fill-rule="evenodd" fill="${"#e0b040"}" stroke="${ART.O}" stroke-width="1" d="M4.5,4.5 H25.5 V33.5 H4.5 Z M6.5,6.5 V31.5 H23.5 V6.5 Z"/>` },
    { w: 32, h: 42, oval: [16, 18, 9.5, 12.5], bg: "#e4ead0", art: () =>
      `<path d="M8,41 H24 L22.5,36 H9.5 Z" fill="#a86c42" stroke="${ART.O}" stroke-width="1.5" stroke-linejoin="round"/><rect x="13" y="32" width="6" height="5" fill="#8a5533" stroke="${ART.O}" stroke-width="1.2"/>`,
      ring: () => `<path fill-rule="evenodd" fill="#e0b040" stroke="${ART.O}" stroke-width="1.5" d="M16,2.5 a14,16.5 0 1 0 0.01,0 Z M16,5.5 a9.5,12.5 0 1 1 -0.01,0 Z"/>` +
        `<ellipse cx="16" cy="18" rx="11.6" ry="14.4" fill="none" stroke="#b98528" stroke-width="1.2"/><circle cx="16" cy="2.6" r="2.2" fill="#e0b040" stroke="${ART.O}" stroke-width="1.2"/>` },
    { w: 29, h: 27.5, win: [5.5, 5.5, 13, 17.5], bg: "#f6e2d6", art: (W, H) =>
      `<path d="M12,14 L${W - 2.3},${H - 1.2}" stroke="${ART.O}" stroke-width="4.2" stroke-linecap="round"/><path d="M12,14 L${W - 2.3},${H - 1.2}" stroke="#7a4a2c" stroke-width="1.9" stroke-linecap="round"/>`,
      ring: () => `<path fill-rule="evenodd" fill="#a86c42" stroke="${ART.O}" stroke-width="1.5" d="M1.5,5.5 H22.5 V30.5 H1.5 Z M5.5,9.5 V27 H18.5 V9.5 Z" transform="translate(0 -4)"/>` +
        [[1.5, 1.5], [18.5, 1.5], [1.5, 22.5], [18.5, 22.5]].map(([x, y]) => `<rect x="${x - 0.5}" y="${y - 0.5}" width="5" height="5" rx="1" fill="#e0b040" stroke="${ART.O}" stroke-width="1"/>`).join("") },
  ];
  let frameN = 0, framesKey = "";
  const inner = (svg) => svg.replace(/^\s*<svg\b[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  function frameWho() {
    const favs = PALS.favs(), out = favs.slice(0, FRAMES.length);
    const regs = ["rosie"].concat(PALS.pool().filter((id) => !out.includes(id)).sort((a, b) => ((a.charCodeAt(0) * 7 + new Date().getDate()) % 13) - ((b.charCodeAt(0) * 7 + new Date().getDate()) % 13)));
    for (const id of regs) { if (out.length >= FRAMES.length) break; if (!out.includes(id)) out.push(id); }
    return out;
  }
  function drawFrames() {
    const who = frameWho(), key = who.join(","); if (key === framesKey && $("frames").firstChild) return; framesKey = key;
    const drawn = [];
    $("frames").innerHTML = FRAMES.map((f, i) => {
      const id = who[i], svg = id ? (id === "rosie" ? PALS.rosie() : PALS.draw(id)) : "", n = ++frameN, W = f.w, H = f.h;
      const box = f.oval ? [f.oval[0] - f.oval[2], f.oval[1] - f.oval[3], f.oval[2] * 2, f.oval[3] * 2] : f.win;
      const clip = f.oval ? `<ellipse cx="${f.oval[0]}" cy="${f.oval[1]}" rx="${f.oval[2]}" ry="${f.oval[3]}"/>` : `<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}"/>`;
      const pic = svg ? `<svg class="pf-pic" data-n="${drawn.push(svg) - 1}" data-id="${esc(id)}" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" viewBox="${id === "rosie" ? "-2 48 204 204" : "12 16 176 176"}" preserveAspectRatio="xMidYMin slice">${inner(svg)}</svg>` : "";
      return `<svg class="pf pf${i}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${f.art(W, H)}<defs><clipPath id="pfc${n}">${clip}</clipPath></defs>` +
        `<g clip-path="url(#pfc${n})"><rect x="0" y="0" width="${W}" height="${H}" fill="${f.bg}"/>${pic}</g>${f.ring(W, H)}</svg>`;
    }).join("");
    // the closet's own head-and-shoulders crop, once it has measured each drawing
    $("frames").querySelectorAll(".pf-pic").forEach((p, i) => { const id = p.dataset.id; PALS.portrait(id, drawn[+p.dataset.n]).then((vb) => { if (vb && p.isConnected) p.setAttribute("viewBox", vb); }); });
  }
  drawFrames();
  window.addEventListener("storage", (e) => { if (e.key === "cozy.favourites") drawFrames(); });
  window.addEventListener("pageshow", (e) => { if (e.persisted) drawFrames(); });

  // ---------------- the shop front ----------------
  const HELLOS = ["Welcome in! The kettle's on.", "Hello, dear! Who's thirsty today?", "Come in, come in. Mind the step!", "The tins are dusted and the cups are warm."];
  function renderMenu() {
    const r = S.runs.shop, on = !!r && r.i > 0 && r.band === S.band;
    $("dayTitle").textContent = on ? "Carry on" : "Open the shop";
    $("daySub").textContent = on ? `Cup ${r.i + 1} of 8` : "Eight friends, then closing time";
    renderBands();
    $("menuSay").textContent = rnd(HELLOS);
  }
  function showMenu() {
    token++; clearShow(); phase = "menu"; R = null; ord = null;
    document.body.classList.remove("playing");
    $("game").hidden = true; $("menu").hidden = false;
    renderMenu(); menuScene(); window.scrollTo(0, 0);
  }
  document.querySelectorAll("#bands .chip").forEach((c) => c.addEventListener("click", () => { S.band = c.dataset.band; save(); SND.pick(); renderMenu(); }));
  function renderBands() { document.querySelectorAll("#bands .chip, #phoneBands button").forEach((c) => c.setAttribute("aria-checked", String(c.dataset.band === S.band))); }
  // phones: the strip's chip picks how tricky right at the counter; a run is per band, so a new one opens (start() drops the old)
  document.querySelectorAll("#phoneBands button").forEach((c) => c.addEventListener("click", () => {
    if (c.dataset.band === S.band) return;
    S.band = c.dataset.band; save(); renderBands(); start();
  }));
  // phones have no shop front: the closing card's Home and the shop door (both hidden there) open the next day instead
  const goHome = () => { if (IPAD.matches) showMenu(); else start(); };
  $("dayBtn").addEventListener("click", () => start());

  // ---------------- a run: eight friends at the picked difficulty, then closing time ----------------
  let R = null, ord = null, phase = "menu", token = 0, starting = false;
  let found = [], landed = [], scooped = [], serveTimer = 0;
  // the brewing show's pauses: a tap on the shop hurries them (each one left gets cut short, and the rest run quick)
  let naps = [], hurried = false;
  function nap(ms) {
    if (hurried) ms = Math.round(ms * 0.3);
    return new Promise((ok) => { const n = { ok, end: performance.now() + ms }; n.t = setTimeout(() => { naps = naps.filter((x) => x !== n); ok(); }, ms); naps.push(n); });
  }
  function hurryUp() {
    if (hurried) return; hurried = true;
    naps.forEach((n) => { const left = n.end - performance.now(); if (left > 90) { clearTimeout(n.t); n.t = setTimeout(() => { naps = naps.filter((x) => x !== n); n.ok(); }, 90); } });
  }
  // how tricky each of the eight cups is (level 0 to 5: more tins, closer look-alikes) and which ask for a blend of two.
  // Easy is gentle enough for a first visit: six or nine tins, few look-alikes and no blends.
  const PLAN = {
    easy: (i) => ({ level: [0, 0, 1, 0, 1, 1, 0, 1][i % 8], two: false }),
    medium: (i) => ({ level: [2, 3, 2, 3, 3, 2, 3, 4][i % 8], two: i % 8 === 5 }),
    tricky: (i) => ({ level: [4, 5, 4, 5, 5, 4, 5, 5][i % 8], two: i % 8 === 2 || i % 8 === 6 }),
  };
  const planAt = (r, i) => (PLAN[r.band] || PLAN.easy)(i);
  function friendAt(r, i) {
    const pool = PALS.pool(), ok = (id) => pool.includes(id);
    return ok(r.friends[i]) ? r.friends[i] : pool[i % pool.length];
  }
  async function start(quiet) {
    if (starting) return; starting = true;
    if (!quiet) SND.pick();
    await Promise.race([PALS.ready, wait(2500)]);
    starting = false;
    const pool = PALS.pool(); if (!pool.length) return;
    let r = S.runs.shop;
    if (r && (r.band !== S.band || r.i > 7)) r = null;
    if (!r) r = { mode: "shop", band: S.band, seed: "shop:" + Math.floor(Math.random() * 1e9).toString(36), i: 0 };
    if (!r.friends) r.friends = SHOP.guests(pool, r.seed);
    R = r; S.runs.shop = r; save(); renderBands();
    clearShow();
    $("menu").hidden = true; $("game").hidden = false; document.body.classList.add("playing"); menuScene();
    window.scrollTo(0, 0); fit();
    $("pal").innerHTML = ""; $("pal").className = "pal";
    nextOrder();
  }

  // ---------------- sizing: the shop is drawn at a design size and scaled as one piece ----------------
  const stage = $("stage"), wrap = $("wrap");
  const SHELF_H = 210, COUNTER_H = 236, SLAB_Y = 158, DRAGON_H = 44;   // DRAGON_H: room above the cabinet for the brass dragon kettle
  let k = 1;
  // On a short sideways phone the leave and hint buttons (and the cup row, when there is room) sit in the header's
  // own row, so the shop gets the whole height under it.
  const shortLand = window.matchMedia("(orientation: landscape) and (max-height: 520px)");
  function dock() {
    const bar = document.querySelector(".bar"), hf = document.querySelector(".hf"), L = hf.querySelector(".hf-l"), Rr = hf.querySelector(".hf-r");
    const shop = $("shopBtn"), hint = $("hintBtn"), row = $("pipsWrap"), on = shortLand.matches;
    document.body.classList.toggle("docked", on);
    const roomy = on && hf.clientWidth >= 800;
    if (on) { if (shop.parentNode !== L) L.appendChild(shop); if (hint.parentNode !== Rr) Rr.insertBefore(hint, $("setBtn")); }
    else if (shop.parentNode !== bar) { bar.insertBefore(shop, bar.firstChild); bar.appendChild(hint); }
    if (roomy) { if (row.parentNode !== Rr) Rr.insertBefore(row, hint); }
    else if (row.parentNode !== bar) bar.insertBefore(row, on ? null : hint);
    document.body.classList.toggle("docked", on); document.body.classList.toggle("docked-all", roomy);
  }
  function fit() {
    dock();
    const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
    const land = w >= 600 && w > h * 1.25;
    const W = land ? 770 : 390, minH = land ? COUNTER_H + 40 + 166 : DRAGON_H + SHELF_H + COUNTER_H + 40 + 166;
    k = Math.min((w - (land ? 8 : 0)) / W, h / minH, land ? 2 : 1.7);
    // spare height: a deeper counter front first, then more floor, then (sideways) a little more wall
    const H = Math.min(h / k, minH + 16 + (land ? 150 : 70)), extra = H - minH;
    const front = 40 + Math.min(16, extra), floorH = 166 + Math.min(land ? 96 : 70, Math.max(0, extra - 16));
    const floorTop = H - floorH, frontTop = floorTop - front, counterTop = frontTop - COUNTER_H, x0 = land ? 380 : 0;
    stage.classList.toggle("land", land);
    stage.style.width = W + "px"; stage.style.height = H + "px";
    stage.style.setProperty("--k", k.toFixed(4)); stage.style.setProperty("--W", W);
    // the header and the button row are as wide as the shop, so nothing floats in the middle of a big screen
    document.body.style.setProperty("--shop-w", Math.round(Math.max(W * k, 560)) + "px");
    const put = (el, x, y, hh) => { el.style.left = x == null ? "" : x + "px"; el.style.top = y + "px"; if (hh != null) el.style.height = hh + "px"; };
    // sideways the cabinet stands on the floor at the left, its top level with Rosie when there is height to spare
    put($("shelf"), land ? 6 : 14, land ? Math.max(DRAGON_H, Math.min(H - SHELF_H - 8, counterTop + 6)) : counterTop - SHELF_H);
    put($("counter"), x0, counterTop);
    put($("front"), x0, frontTop, front); put($("floor"), x0, floorTop, floorH);
    put(stage.querySelector(".bg-floor"), null, floorTop); put(stage.querySelector(".bg-front"), null, counterTop + SLAB_Y + 16, frontTop - counterTop - SLAB_Y - 16 + front + 2);
    if (stage.classList.contains("closing")) placePools();
  }
  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", () => setTimeout(fit, 120));
  if (window.ResizeObserver) new ResizeObserver(fit).observe(wrap);
  // a point on an element, in the shop's own design pixels
  function pt(el, ax = 0.5, ay = 1) { const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: (r.left + r.width * ax - s.left) / k, y: (r.top + r.height * ay - s.top) / k }; }
  // something hops from one point to another (its bottom centre rides the points)
  function fly(html, from, to, o = {}) {
    const el = document.createElement("div"); el.className = "flyer" + (o.cls ? " " + o.cls : ""); el.innerHTML = html; $("fly").appendChild(el);
    const s0 = o.s0 == null ? 1 : o.s0, s1 = o.s1 == null ? 1 : o.s1, hop = o.hop == null ? 44 : o.hop;
    const mx = (from.x + to.x) / 2, my = Math.min(from.y, to.y) - hop, tf = (x, y, s) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
    el.style.transform = tf(to.x, to.y, s1);
    if (RM() || !el.animate) { el.remove(); return Promise.resolve(); }
    const a = el.animate([{ transform: tf(from.x, from.y, s0), easing: "ease-out" }, { transform: tf(mx, my, (s0 + s1) / 2), easing: "ease-in" }, { transform: tf(to.x, to.y, s1) }], { duration: o.dur || 400 });
    return a.finished.catch(() => {}).then(() => el.remove());
  }
  function popIcon(host, name, x, y, delay) {
    const el = document.createElement("span"); el.className = "pop-ic"; el.style.left = x + "px"; el.style.top = y + "px"; el.style.animationDelay = (delay || 0) + "ms";
    el.innerHTML = HOUSE_ICONS.svg(name); host.appendChild(el); setTimeout(() => el.remove(), 1100 + (delay || 0));
  }
  function puff(host, x, y, delay) {
    const el = document.createElement("span"); el.style.cssText = `position:absolute;left:${x}px;top:${y}px`; el.innerHTML = ART.steam();
    el.firstChild.style.animationDelay = (delay || 0) + "ms"; host.appendChild(el); setTimeout(() => el.remove(), 1200 + (delay || 0));
  }
  const again = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  // ---------------- one order ----------------
  // Three steps, each a choice the player makes: TEA (the tin on the shelf), TEACUP (the friend's cup on the dresser),
  // TREAT (the chocolate on the spinning stand). Between the teacup and the treat Rosie scoops the leaves in and the cup
  // fills with a pour sound (Jaime, 2026-12-28: no pouring show, no steeping wait). A wrong pick just goes back.
  const slots = $("slots"), tray = $("tray"), kettle = $("kettle"), pal = $("pal");
  const ASK = "The usual, please!";   // the game's name: every single order asks with it
  const BYE = ["Bye for now!", "See you tomorrow!", "Ta-ta, Rosie!", "Lovely. Bye!", "Back soon!"];
  const ASK2 = (n) => rnd([`My usual, blended with ${n}'s!`, `Half mine, half ${n}'s, please!`, `A blend: mine and ${n}'s!`]);
  const NOPE = ["Hmm, not quite!", "Not that one, I think!", "Close! Have another look.", "Ooh, nearly. Not that one."];
  const YES = ["That's the one!", "Yes! That one!", "You found it!"];
  const CUP_NO = ["Not my cup, I think!", "Hmm, not that cup.", "Close! Not that cup, though."];
  const CUP_YES = ["My cup!", "That's my cup!", "Ooh, my favourite cup!"];
  const TREAT_NO = ["Not that one!", "Hmm, not that chocolate.", "Ooh, close! Not that one."];
  const TOP_NAME = { lemon: "lemon", honey: "honey", mint: "mint", milk: "milk", sugar: "sugar" };
  // Every topping is an extra, just for fun (Jaime, 2026-12-27: honey, mint and milk first, then lemon and sugar too).
  // None is in the order photo and nothing checks them: once the cup is filled, tap a dish to add it and tap again to
  // take it out (the sugar bowl adds a cube a tap, up to three, then a fourth tap takes them all back).
  const EXTRAS = ["lemon", "honey", "sugar", "milk", "mint"];
  const asked = (t) => Object.assign({}, t, { lemon: 0, honey: 0, mint: 0, milk: 0, sugar: 0 });
  const THANKS = ["Ahh, lovely!", "Just right. Thank you!", "Mmm, cozy!", "A perfect cup!", "Thank you, Rosie!", "That hits the spot!"];
  const STEP_WORDS = ["tea", "teacup", "treat"];
  const STEP_OF = { pick: "tea", cup: "teacup", treat: "treat" };
  let lineBase = "", lineN = 0;
  // the friend's line always fits inside the bubble: one line, a touch smaller if it is long; a very long one wraps to
  // two lines and the order photo gives up the room for it (the photo is never pushed out of the bubble, nor the text)
  function fitLine() {
    const l = $("line"), bub = $("bub"); if (!l || !bub) return;
    l.style.fontSize = ""; bub.classList.remove("two-line");
    const base = parseFloat(getComputedStyle(l).fontSize) || 14.5;
    l.style.whiteSpace = "nowrap";
    for (let f = base; f >= 12; f -= 0.5) { l.style.fontSize = f + "px"; if (l.scrollWidth <= l.clientWidth + 0.5) { l.style.whiteSpace = ""; return; } }
    l.style.whiteSpace = ""; l.style.fontSize = ""; bub.classList.add("two-line");
  }
  const setLine = (t) => { $("line").textContent = t; fitLine(); };
  function say(text, ms) {
    const n = ++lineN; setLine(text);
    if (ms) setTimeout(() => { if (n === lineN) setLine(lineBase); }, ms); else lineBase = text;
  }
  // the carved sign on the counter front: TEA . TEACUP . TREAT. The step to do now is gilt, the ones done stay carved.
  // It is a sign, not a button. The area for the step to do now gets a dashed butter panel.
  function setSteps(now) {   // now: "tea" | "teacup" | "treat" | "done"
    const at = now === "done" ? STEP_WORDS.length : STEP_WORDS.indexOf(now);
    document.querySelectorAll("#steps .st").forEach((li, i) => { li.classList.toggle("done", at >= 0 && i < at); li.classList.toggle("now", i === at); });
    $("front").hidden = false; $("steps").style.visibility = S.opts.tins ? "hidden" : "";
    stage.dataset.step = S.opts.tins || at < 0 || at >= STEP_WORDS.length ? "" : now;
  }
  function renderPips() {
    const p = $("pips");
    let h = ""; for (let i = 0; i < 8; i++) h += ART.pip(i < R.i ? "done" : i === R.i ? "now" : "todo");
    p.innerHTML = h; p.setAttribute("aria-label", R.i >= 8 ? "All eight cups served" : `Cup ${R.i + 1} of 8`);
  }
  function renderShelf(tins, cols, live) {
    slots.style.setProperty("--cols", cols);
    slots.innerHTML = tins.map((t, i) => `<button class="slot in" style="--i:${i}" data-i="${i}"${live ? ` aria-label="Tin ${i + 1}"` : ' tabindex="-1"'}>${ART.tin(t)}</button>`).join("") +
      (tins.length === 6 ? ["plant", "cups", "book"].map((d) => `<span class="slot deco-slot">${ART.deco(d)}</span>`).join("") : "");
  }
  // the dresser's six cups (no order yet: the shop's own six)
  const SHOP_CUPS = ["wr", "wb", "pg", "sh", "br", "yb"];
  function renderRack(cups, gone) {
    $("cups").innerHTML = cups.map((c, i) => `<button class="rcup${i === gone ? " gone" : ""}" data-i="${i}" aria-label="Cup ${i + 1}"${i === gone ? ' tabindex="-1"' : ""}>${ART.chinaSvg(c, { ry: 4.5, rack: 1 })}</button>`).join("");
  }
  // the order photo in the friend's bubble, with a tick by each step that is done
  function renderPhoto() {
    if (!ord) return;
    const d = ord.done;
    $("want").innerHTML = ART.photo({ tins: ord.targets, cup: ord.cup, tea: REG_CUP(0), tops: asked(ord.tops), treat: ord.treat, done: d });
  }
  function resetTray(two) {
    clearTimeout(serveTimer);
    tray.classList.toggle("two", !!two);
    $("spot0").innerHTML = ""; $("spot1").innerHTML = ""; $("trayFx").innerHTML = ""; $("fly").innerHTML = "";
    $("cup0").innerHTML = ""; $("cup0").className = "cupslot c0"; sugarShown = 0;
    document.querySelectorAll(".dish[aria-pressed]").forEach((d) => d.setAttribute("aria-pressed", "false"));
    kettle.classList.remove("tip", "sing");
    document.querySelectorAll("#floor .served-cup, #floor .pop-ic").forEach((e) => e.remove());
    if (!ord) { renderRack(SHOP_CUPS, -1); st.items.forEach((it) => { it.gone = false; it.g.style.visibility = ""; }); }
  }
  let made = null;   // what is on the tray so far: { tops: {...}, sugar }
  let sugarShown = 0;   // how many of the sugar cubes have landed on the saucer so far (they drop in one after another)
  function nextOrder() {
    const tok = ++token;
    const p = planAt(R, R.i), friend = friendAt(R, R.i);
    ord = SHOP.order({ friend, level: p.level, two: p.two && PALS.pool().length > 1, seed: R.seed + ":" + R.i });
    ord.done = { tea: false, cup: false, brewed: false, treat: false };
    const two = ord.targets.length === 2;
    found = ord.targets.map(() => false); landed = found.slice(); scooped = found.slice(); naps.forEach((n) => clearTimeout(n.t)); naps = []; hurried = false;
    made = { lemon: 0, honey: 0, mint: 0, milk: 0, sugar: 0 };
    resetTray(two);
    renderShelf(ord.shelf.tins, ord.shelf.cols, true);
    renderRack(ord.rack.cups, -1);
    standSet(ord.stand);
    renderPips(); setSteps("tea");
    $("who").textContent = PALS.name(friend);
    renderPhoto();
    say(two ? ASK2(PALS.name(ord.plus)) : ASK);
    pal.innerHTML = PALS.draw(friend); pal.className = "pal"; pal.setAttribute("aria-label", PALS.name(friend));
    again(pal, "in"); again($("bub"), "in"); SND.step(0.12); SND.step(0.3);
    phase = "pick";
    return tok;
  }
  // a tap on a part of the counter that isn't this step's: a gentle nudge towards the right place
  const NUDGE = { pick: "First, my tea tin!", cup: "Next, my cup!", treat: "And a chocolate, please!" };
  function nudge() {
    if (!NUDGE[phase]) return;
    say(NUDGE[phase], 1400);
    const z = stage.querySelector(".zone-" + STEP_OF[phase]); if (z && !RM()) again(z, "nudge");
  }

  // ----- 1. TEA: the tin on the shelf -----
  const slotEl = (i) => slots.children[i];
  slots.addEventListener("click", (e) => { const b = e.target.closest(".slot"); if (b) onSlot(+b.dataset.i); });
  function onSlot(i) {
    if (!ord) return;
    if (phase !== "pick") { if (phase === "cup" || phase === "treat") nudge(); return; }
    const el = slotEl(i); if (!el || el.classList.contains("gone") || el.classList.contains("away") || el.classList.contains("deco-slot")) return;
    const j = ord.shelf.want.indexOf(i);
    SND.tin();
    if (j >= 0 && !found[j]) rightTin(i, j); else wrongTin(i);
  }
  async function rightTin(i, j) {
    const tok = token, el = slotEl(i), t = ord.shelf.tins[i], spot = $("spot" + j);
    found[j] = true;
    const all = found.every(Boolean);
    if (all) phase = "brew";
    const from = pt(el.querySelector(".tin")); el.classList.add("away", "gone"); el.setAttribute("tabindex", "-1");
    say(all ? rnd(YES) : "Yes! And the other one?", 1600);
    again(pal, "yes"); SND.right(RM() ? 0 : 0.3);
    await fly(ART.tin(t), from, pt(spot), { s1: spot.offsetWidth / 68 });
    if (tok !== token) return;
    spot.innerHTML = ART.tin(t); landed[j] = true; again($("rosie"), "cheer");
    if (!landed.every(Boolean)) return;
    ord.done.tea = true; renderPhoto();
    if (S.opts.tins) return quickServe(tok);
    phase = "cup"; setSteps("teacup");
  }
  async function wrongTin(i) {
    const tok = token, el = slotEl(i), t = ord.shelf.tins[i];
    again(pal, "tilt"); SND.hmm(); say(rnd(NOPE), 1500);
    if (RM()) { again(el, "hop"); return; }
    const j = Math.max(0, found.indexOf(false)), spot = $("spot" + j), from = pt(el.querySelector(".tin")), to = pt(spot), s = spot.offsetWidth / 68;
    el.classList.add("away");
    await fly(ART.tin(t), from, to, { s1: s, dur: 300 });
    if (tok !== token) return;
    const rest = document.createElement("div"); rest.className = "flyer"; rest.innerHTML = ART.tin(t); rest.style.transform = `translate(${to.x}px, ${to.y}px) scale(${s})`; $("fly").appendChild(rest);
    await wait(260); rest.remove();
    if (tok !== token) return;
    await fly(ART.tin(t), to, from, { s0: s, dur: 300 });
    if (tok !== token) return;
    el.classList.remove("away");
  }

  // ----- 2. TEACUP: the friend's cup on the dresser -----
  $("cups").addEventListener("click", (e) => { const b = e.target.closest(".rcup"); if (b) onCup(+b.dataset.i); });
  // a tap on the dresser's frame, just off a cup, counts for the nearest cup
  $("dresser").addEventListener("click", (e) => {
    if (e.target.closest(".rcup")) return;
    let best = -1, bd = 1e9;
    [...$("cups").children].forEach((b, i) => { const r = b.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height * 0.7)) / k; if (d < bd) { bd = d; best = i; } });
    if (best >= 0 && bd < 44) onCup(best);
  });
  function onCup(i) {
    if (!ord) return;
    if (phase !== "cup") { if (phase === "pick" || phase === "treat") nudge(); return; }
    const b = $("cups").children[i]; if (!b || b.classList.contains("gone") || b.classList.contains("hop")) return;
    SND.tin();
    if (i === ord.rack.want) rightCup(i); else { again(b, "hop"); again(pal, "tilt"); SND.hmm(); say(rnd(CUP_NO), 1500); }
  }
  async function rightCup(i) {
    const tok = token, b = $("cups").children[i], slot = $("cup0");
    phase = "brew"; ord.done.cup = true;
    const from = pt(b.querySelector("svg")); b.classList.add("gone"); b.setAttribute("tabindex", "-1");
    say(rnd(CUP_YES), 1600); again(pal, "yes"); SND.right(RM() ? 0 : 0.3);
    await fly(ART.chinaSvg(ord.cup, { ry: 6 }), from, pt(slot), { cls: "cupf", s0: (b.querySelector("svg").getBoundingClientRect().width / k / 80) / (52 / 96), s1: slot.offsetWidth / 52, hop: 30, dur: 420 });
    if (tok !== token) return;
    slot.innerHTML = ART.chinaSvg(ord.cup, { ry: 6 }, "cup"); again(slot, "pop"); renderPhoto();
    brew(tok);
  }
  // Rosie's part: every tin scoops into the cup, then the cup fills with a pour sound and it is straight on to the treat
  // (Jaime, 2026-12-28: the pouring show and the steeping wait were too long, and the water missed the cup)
  const FILL = 500;   // ms: the tea rising in the cup
  async function brew(tok) {
    setSteps("teacup");
    const cupSvg = () => $("cup0").querySelector("svg");
    for (let j = 0; j < ord.targets.length; j++) {
      const tinEl = $("spot" + j).querySelector(".tin"); if (tinEl) tinEl.classList.add("open"); SND.scoop();
      $("trayFx").insertAdjacentHTML("beforeend", ART.spoon()); const sp = $("trayFx").lastElementChild;
      sp.classList.add("rev"); sp.style.left = (j ? 76 : 66) + "px";
      await nap(RM() ? 120 : 480);
      if (tok !== token) return;
      const c = cupSvg(); if (c) c.classList.add("leafy"); again($("cup0"), "pop");
      await nap(RM() ? 40 : 120);
      if (tok !== token) return;
      sp.remove(); if (tinEl) tinEl.classList.remove("open"); scooped[j] = true;
    }
    // the fill: the pour sound (and its buzz) while the tea rises in the cup, then a puff of steam
    SND.pour(0, FILL / 1000);
    const c = cupSvg(), liq = c && c.querySelector(".c-liq");
    if (c) { c.classList.remove("leafy"); if (!RM()) again(c, "filling"); }
    if (liq) liq.style.fill = REG_CUP(0);
    await nap(RM() ? 80 : FILL);
    if (tok !== token) return;
    if (c) c.classList.remove("filling");
    puff($("trayFx"), 26, 2, 0); puff($("trayFx"), 40, -4, 140);
    hurried = false;
    ord.done.brewed = true; renderPhoto();
    phase = "treat"; setSteps("treat"); $("cup0").classList.add("big");
  }
  const REG_CUP = (j) => { const id = j === 0 ? ord.friend : ord.plus; return (REG[id] && REG[id].cup) || "#cfe08a"; };
  // draws what is in the cup on the tray right now (the toppings and the sugar cubes so far)
  function drawMade() {
    const c = $("cup0").querySelector("svg"); if (!c) return;
    ["lemon", "honey", "mint", "milk"].forEach((n) => { const g = c.querySelector(".tp-" + n); if (g) g.setAttribute("display", made[n] ? "inline" : "none"); });
    c.querySelectorAll(".tp-sugar").forEach((g, i) => g.setAttribute("display", Math.min(made.sugar, sugarShown) > i ? "inline" : "none"));
    const l = c.querySelector(".c-liq"); if (l) l.style.fill = made.milk ? ART.mix(REG_CUP(0), "#fff3e0", 0.5) : REG_CUP(0);
  }

  // ----- the extras: the little dishes (for fun, any time during the treat step) -----
  $("dishes").addEventListener("click", (e) => { const b = e.target.closest(".dish"); if (b) onDish(b.dataset.top, b); });
  function onDish(name, b) {
    if (!ord) return;
    if (phase === "treat") return extra(name, b);
    if (phase === "pick" || phase === "cup") nudge();
  }
  // an extra: one tap pops it in (or takes it back out), whenever the cup is filled and still on the tray
  function extra(name, b) {
    const slot = $("cup0");
    SND.tin(); again(b, "dip");
    if (name === "sugar") return extraSugar(b, slot);
    if (made[name]) { made[name] = 0; b.setAttribute("aria-pressed", "false"); drawMade(); again(slot, "pop"); return; }
    made[name] = 1; b.setAttribute("aria-pressed", "true");
    const tok = token;
    fly(ART.topBit(name), pt(b, 0.5, 0.45), pt(slot, 0.5, 0.3), { cls: "topf", hop: 40, dur: 360 }).then(() => {
      if (tok !== token || !ord || !made[name]) return;
      drawMade(); again(slot, "pop"); SND.seat(EXTRAS.indexOf(name) + 3);
    });
  }
  // The sugar bowl: each tap drops one more cube onto the saucer with a little splash, up to three; a fourth tap takes
  // them all back. Where each cube sits on the saucer, in the cup's own units (see ART.china).
  const CUBE_AT = [[27, -6.4], [38.4, -6.4], [32.7, -17]];
  function extraSugar(b, slot) {
    if (made.sugar >= 3) { made.sugar = 0; sugarShown = 0; b.setAttribute("aria-pressed", "false"); drawMade(); again(slot, "pop"); return; }
    const i = made.sugar++, tok = token; b.setAttribute("aria-pressed", "true");
    const [x, y] = CUBE_AT[i], to = pt(slot, (x + 48) / 96, (y + 5.4 + 64) / 72);
    fly(ART.topBit("sugar"), pt(b, 0.5, 0.45), to, { cls: "topf", hop: 46 + i * 6, dur: 380 }).then(() => {
      if (tok !== token || !ord || made.sugar <= i) return;
      sugarShown = Math.max(sugarShown, i + 1); drawMade(); again(slot, "pop"); SND.seat(3 + i);
      splash(to.x, to.y - 6);
    });
  }
  // a tiny splash where a cube lands: two cream drops hop out and a sparkle pops
  function splash(x, y) {
    if (RM()) return;
    const host = $("fly"), el = document.createElement("span"); el.className = "splash"; el.style.left = x + "px"; el.style.top = y + "px";
    el.innerHTML = `<i></i><i></i><i></i>`; host.appendChild(el); setTimeout(() => el.remove(), 650);
    popIcon(host, "sparkle", x + 4, y - 22, 0);
  }

  // ----- 3. TREAT: the spinning stand -----
  // All three tiers turn together, like a lazy Susan: drag or swipe it round (it glides on a little after a flick), or
  // use the two turn buttons. A tap picks the nearest chocolate that faces the front.
  const st = { svg: $("standSvg"), turn: 0, items: [], want: [0, 0], vel: 0, raf: 0, drag: null, spun: false };
  function standSet(s) {
    const svg = st.svg; st.turn = s.turn; st.want = s.want; st.items = [];
    let h = ART.standFoot();
    ART.TIERS.forEach((T, ti) => { h += `<g class="pl">${ART.plate(T)}<g class="studs"></g></g><g class="back b${ti}"></g>${ART.upper(ti)}<g class="front f${ti}"></g>`; });
    svg.innerHTML = h;
    s.tiers.forEach((list, ti) => list.forEach((kind, i) => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "tr"); g.innerHTML = TRUF.inner(kind, true);
      st.items.push({ g, kind, ti, i, n: list.length, x: 0, y: 0, z: 0, s: 1 });
    }));
    standDraw();
  }
  function standDraw() {
    const rad = Math.PI / 180, svg = st.svg, studs = svg.querySelectorAll(".studs");
    ART.TIERS.forEach((T, ti) => { if (studs[ti]) studs[ti].innerHTML = ART.studs(T, st.turn); });
    const layers = ART.TIERS.map((T, ti) => [svg.querySelector(".b" + ti), svg.querySelector(".f" + ti)]);
    const byLayer = new Map();
    let top = null;
    for (const it of st.items) {
      const T = ART.TIERS[it.ti], a = (it.i * 360 / it.n + st.turn) * rad;
      it.z = Math.cos(a); it.x = T.R * 0.7 * Math.sin(a); it.y = T.y + T.ry * 0.62 * it.z; it.s = (T.size / 40) * (0.74 + 0.26 * (it.z + 1) / 2);
      it.g.setAttribute("transform", `translate(${(it.x - 30 * it.s).toFixed(2)} ${(it.y - 47 * it.s).toFixed(2)}) scale(${it.s.toFixed(3)})`);
      const L = layers[it.ti][it.z < 0 ? 0 : 1]; if (!byLayer.has(L)) byLayer.set(L, []); byLayer.get(L).push(it);
      if (it.ti === 2 && (!top || it.z > top.z)) top = it;
    }
    for (const [L, list] of byLayer) list.sort((a, b) => a.z - b.z).forEach((it) => { if (it.g.parentNode !== L || L.lastChild !== it.g) L.appendChild(it.g); });
    st.items.forEach((it) => it.g.classList.toggle("tk", it === top));   // the one Rosie sneaks at closing time
  }
  function standStop() { cancelAnimationFrame(st.raf); st.raf = 0; st.vel = 0; }
  // glide on after a flick, slowing down
  function standGlide() {
    standStop();
    if (RM()) return;
    let last = performance.now(), v = st.velIn || 0;
    const step = (now) => {
      const dt = Math.min(40, now - last); last = now; st.turn += v * dt; v *= Math.pow(0.9935, dt); standDraw();
      if (Math.abs(v) > 0.012) st.raf = requestAnimationFrame(step); else st.raf = 0;
    };
    if (Math.abs(v) > 0.03) st.raf = requestAnimationFrame(step);
  }
  // a turn button: one step round (a fifth of the bottom plate)
  function standNudge(dir) {
    standStop(); st.spun = true; SND.lid(dir > 0 ? 2 : 4);
    const from = st.turn, to = st.turn + dir * 72;
    if (RM()) { st.turn = to; standDraw(); return; }
    const t0 = performance.now();
    const step = (now) => { const x = Math.min(1, (now - t0) / 320), e = 1 - Math.pow(1 - x, 3); st.turn = from + (to - from) * e; standDraw(); if (x < 1) st.raf = requestAnimationFrame(step); else st.raf = 0; };
    st.raf = requestAnimationFrame(step);
  }
  $("turnL").addEventListener("click", (e) => { e.stopPropagation(); if (phase === "treat") standNudge(-1); else nudge(); });
  $("turnR").addEventListener("click", (e) => { e.stopPropagation(); if (phase === "treat") standNudge(1); else nudge(); });
  // the chocolate nearest a tap, among the ones facing the front (generous: anything within 30 design px)
  function standNearest(cx, cy) {
    const m = st.svg.getScreenCTM(); if (!m) return null;
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    let best = null, bd = 1e9;
    for (const it of st.items) {
      if (it.z < 0.1 || it.gone) continue;
      const d = Math.hypot(p.x - it.x, p.y - (it.y - 19 * it.s * 1.2));
      if (d < bd) { bd = d; best = it; }
    }
    return bd <= 32 ? best : null;
  }
  const standEl = $("tstand");
  standEl.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".turn") || $("game").hidden) return;
    standStop();
    st.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: st.turn, lx: e.clientX, lt: performance.now(), v: 0, moved: 0 };
    try { standEl.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
  });
  standEl.addEventListener("pointermove", (e) => {
    const d = st.drag; if (!d || d.id !== e.pointerId) return;
    d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.x0, e.clientY - d.y0) / k);
    if (d.moved < 7 || phase !== "treat") return;
    const now = performance.now(), dx = (e.clientX - d.x0) / k;
    st.turn = d.t0 + dx * 1.15;
    const dt = Math.max(1, now - d.lt); d.v = 0.6 * d.v + 0.4 * (((e.clientX - d.lx) / k) * 1.15 / dt); d.lx = e.clientX; d.lt = now;
    if (!st.spun) { st.spun = true; SND.lid(3); }
    standDraw();
  });
  const standUp = (e) => {
    const d = st.drag; if (!d || d.id !== e.pointerId) return; st.drag = null;
    if (d.moved < 7) { if (phase !== "treat") { nudge(); return; } const it = standNearest(e.clientX, e.clientY); if (it) onTreat(it); return; }
    if (phase !== "treat") return;
    st.velIn = performance.now() - d.lt > 90 ? 0 : Math.max(-1.6, Math.min(1.6, d.v)); standGlide();
  };
  standEl.addEventListener("pointerup", standUp);
  standEl.addEventListener("pointercancel", (e) => { if (st.drag && st.drag.id === e.pointerId) st.drag = null; });
  renderRack(SHOP_CUPS, -1); standSet(SHOP.stand("caramel", 0, "shop"));
  function onTreat(it) {
    if (phase !== "treat") return;
    const right = it.ti === st.want[0] && it.i === st.want[1];
    SND.tin();
    if (!right) { again(pal, "tilt"); SND.hmm(); say(rnd(TREAT_NO), 1500); hopTreat(it); return; }
    rightTreat(it);
  }
  function hopTreat(it) {
    if (RM() || !it.g.animate) return;
    it.g.animate([{ translate: "0 0" }, { translate: "0 -7px" }, { translate: "0 0" }], { duration: 320, easing: "ease-out" });
  }
  async function rightTreat(it) {
    const tok = token; phase = "brew"; standStop();
    it.gone = true; it.g.style.visibility = "hidden";
    const r = it.g.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const from = { x: (r.left + r.width / 2 - s.left) / k, y: (r.bottom - s.top) / k }, to = pt($("cup0"), 0.2, 0.82);
    say("Mmm! That's the one!"); again(pal, "yes"); SND.right(RM() ? 0 : 0.3);
    await fly(TRUF.svg(it.kind, { size: 22, face: true }), from, to, { cls: "trf", hop: 46, dur: 520, s0: (r.width / k) / 22 * 1.1, s1: 0.9 });
    if (tok !== token) return;
    const c = $("cup0").querySelector("svg"), g = c && c.querySelector("g");
    if (g && !c.querySelector(".c-treat")) g.insertAdjacentHTML("beforeend", `<g class="c-treat" transform="translate(-44.5 -21.5) scale(.4)">${TRUF.inner(ord.treat, true)}</g>`);
    again($("cup0"), "pop"); ord.done.treat = true; renderPhoto(); setSteps("done");
    puff($("trayFx"), 26, 2, 0); puff($("trayFx"), 40, -4, 140); SND.done();
    phase = "ready";
    await nap(RM() ? 200 : 420);
    if (tok === token && phase === "ready") serve();
  }
  // "Just the tins": once the tin is found, the cup comes over all made up
  function quickServe(tok) {
    phase = "ready"; setSteps("done");
    const slot = $("cup0");
    slot.innerHTML = ART.chinaSvg(ord.cup, { ry: 6, tea: REG_CUP(0), tops: ord.tops, treat: ord.treat }, "cup"); again(slot, "pop");
    made = Object.assign({}, ord.tops); sugarShown = made.sugar || 0; drawMade();
    ord.done = { tea: true, cup: true, brewed: true, treat: true }; renderPhoto();
    SND.done(0.05);
    serveTimer = setTimeout(() => { if (tok === token && phase === "ready") serve(); }, 420);
  }
  // a tap anywhere on the shop hurries Rosie's scooping along
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slot, .rcup, .dish, .tstand, #cupBtn")) return;
    if (phase === "brew") hurryUp();
    else if (phase === "ready") { hurryUp(); serve(); }
  });
  async function serve() {
    if (phase !== "ready") return;
    const tok = token; phase = "serve";
    SND.slide();
    const floor = $("floor"), flights = [];
    [0].forEach((j) => {
      const slot = $("cup" + j), html = slot.innerHTML, from = pt(slot);
      const rest = document.createElement("div"); rest.className = "served-cup" + (j ? " b" : ""); rest.innerHTML = html; rest.style.visibility = "hidden"; floor.appendChild(rest);
      const grown = slot.classList.contains("big") ? 1.45 : 1;   // the filled cup sits big on the tray
      slot.innerHTML = ""; slot.classList.remove("big");
      flights.push(fly(html, from, pt(rest), { cls: "cupf", s0: grown * slot.offsetWidth / 52, s1: 44 / 52, hop: 30, dur: 460 }).then(() => { rest.style.visibility = ""; }));
    });
    await Promise.all(flights);
    if (tok !== token) return;
    again(pal, "sip"); floor.querySelectorAll(".served-cup").forEach((c) => again(c, "sip")); SND.sip(RM() ? 0 : 0.3);
    say(rnd(THANKS));
    ["heart", "sparkle", "heart"].forEach((n, x) => popIcon(floor, n, 36 + x * 34, floor.offsetHeight - 150 - (x === 1 ? 12 : 0), (RM() ? 0 : 650) + x * 120));
    // counted the moment it is served, so leaving now never loses the cup
    const fresh = [ord.friend, ord.plus].filter((id) => id && !S.book[id]); fresh.forEach((id) => { S.book[id] = 1; });
    newPages = newPages.concat(fresh);
    S.served++; R.i++; S.runs.shop = R;
    const closing = R.i >= 8;
    if (closing) finishRun();
    save(); renderPips();
    await wait(RM() ? 700 : 1500);
    if (tok !== token) return;
    // tea drunk, a little wave, and off they go; the last friend of the day too, so the shop is empty at closing
    say(rnd(BYE)); again(pal, "bye"); $("floor").querySelectorAll(".served-cup").forEach((c) => c.classList.add("gone"));
    await wait(RM() ? 60 : 900);
    if (tok !== token) return;
    if (closing) return closingTime();
    nextOrder();
  }
  let newPages = [];
  // the eight are done: a fresh eight is on offer from this moment, whatever happens to the closing-time show
  function finishRun() { S.runs.shop = null; }

  // ---------------- the hint: which detail to look at (it never points at the answer) ----------------
  const LOOK = { lid: ["Look at the lid's colour.", ".t-lid"], band: ["Look at the stripe at the bottom.", ".t-band"], shape: ["Look at the label's shape.", ".t-label"], motif: ["Look at the little picture.", ".t-motif"], bow: ["Is there a bow?", ".t-bow"] };
  const wig = (sel) => { const p = $("want").querySelector(sel); if (p && !RM()) again(p, "wig"); };
  $("hintBtn").addEventListener("click", () => {
    if (!ord) return;
    SND.think();
    if (phase === "brew" || phase === "ready") { say("Just a moment...", 1500); return; }
    if (phase === "cup") {
      say("Look at the cup's colour and pattern.", 2600); wig(".ph-china .ch-cup"); return;
    }
    if (phase === "treat") { say(st.spun ? "Look at the chocolate's shape." : "Spin the stand round to see them all!", 2600); wig(".ph-china .c-treat"); return; }
    if (phase !== "pick") return;
    const j = Math.max(0, found.indexOf(false)), gone = ord.shelf.want.filter((w, x) => found[x]);
    const attr = SHOP.hintAttr(ord.shelf, ord.shelf.want[j], gone), look = LOOK[attr] || LOOK.lid;
    const tins = $("want").querySelectorAll(".ph-tin"), root = tins[j] || tins[0] || $("want");
    const part = root.querySelector(look[1]) || root.querySelector(".t-lid");
    say(attr === "bow" && !ord.targets[j].bow ? "No bow on this one." : look[0], 2600);
    if (part && !RM()) again(part, "wig");
  });

  // ---------------- closing time: the long, showy end (tap to skip after 1.2 s) ----------------
  // No customers in it: every friend has had their tea and gone home. The tin cabinet is the stage: a few big beats that
  // overlap (the tins dance, the lids pop in a cascade with leaf fountains, a confetti finale), with the lamps, the
  // dragon kettle and one small moment for Rosie as the trimmings.
  let showTimers = [], skipOK = false, cardAt = 0, showing = false;
  const GRACE = 1200;   // ms before a tap can skip the show (wins.md)
  const SHOW_LEN = 8700, BULBS = 10, BULB_COL = ["#ebc452", "#c8505c", "#f6e3a1", "#5f9a58", "#e6adb0"];
  function clearShow() {
    showTimers.forEach(clearTimeout); showTimers = []; showing = false; skipOK = false;
    document.body.classList.remove("evening"); stage.classList.remove("closing", "party", "lids-up", "dim2");
    $("pipsWrap").classList.remove("flip"); $("crowd").innerHTML = ""; $("crowd").className = "crowd"; $("lights").innerHTML = "";
    $("endCard").hidden = true; $("miniNext").hidden = true; $("skip").hidden = true; $("fly").innerHTML = "";
    kettle.classList.remove("sing", "tip"); $("rosie").classList.remove("sipping", "bow", "cheer");
    $("tstand").classList.remove("taken"); $("dragon").classList.remove("wake");
    $("dragon").querySelectorAll(".rp").forEach((e) => e.remove()); document.querySelector(".plaque").classList.remove("gleam");
    newPages = [];
  }
  // the string of little lamps along the counter front, either side of the ROSIE'S sign
  function lightsHtml() {
    const swag = (x0, x1) => { let d = `M${x0},3`, b = ""; const n = BULBS / 2, w = (x1 - x0) / n;
      for (let i = 0; i < n; i++) { const xa = x0 + i * w; d += ` Q${xa + w / 2},15 ${xa + w},3`; b += `<g class="bulb" transform="translate(${xa + w / 2} 13)"><rect x="-2" y="-5" width="4" height="4" rx="1" fill="#a86c42"/><circle r="5" cy="2.5" stroke="${ART.O}" stroke-width="1.5"/></g>`; }
      return `<path d="${d}" fill="none" stroke="${ART.O}" stroke-width="1.6" stroke-linecap="round"/>` + b; };
    return `<svg viewBox="0 0 390 24" aria-hidden="true">${swag(6, 128)}${swag(262, 384)}</svg>`;
  }
  // the two flat pools of lamplight: one over the tin cabinet, one along the counter where the lamps hang
  function placePools() {
    const sh = $("shelf"), fr = $("front"), a = $("poolA"), b = $("poolB");
    a.style.cssText = `left:${sh.offsetLeft - 34}px;top:${sh.offsetTop - 40}px;width:${sh.offsetWidth + 68}px;height:${sh.offsetHeight + 74}px`;
    b.style.cssText = `left:${fr.offsetLeft - 24}px;top:${fr.offsetTop - 40}px;width:${fr.offsetWidth + 48}px;height:${fr.offsetHeight + 96}px`;
  }
  function bulbOn(n) { const b = $("lights").querySelectorAll(".bulb")[n]; if (b) { b.classList.add("on"); b.style.setProperty("--c", BULB_COL[n % BULB_COL.length]); b.style.setProperty("--i", n); } }
  const flash = (el, cls, ms) => { again(el, cls); showTimers.push(setTimeout(() => el.classList.remove(cls), ms)); };
  // the dragon kettle blows a steam ring
  function ringPuff(i) {
    SND.puff(i);
    if (RM()) return;
    const el = document.createElement("span"); el.className = "rp"; el.innerHTML = ART.ringPuff(); $("dragon").appendChild(el); setTimeout(() => el.remove(), 1500);
  }
  function closingTime() {
    const tok = ++token, run = R, guests = run.friends.map((id, i) => friendAt(run, i));
    phase = "show"; showing = true; skipOK = false; ord = null;
    const at = (ms, fn) => showTimers.push(setTimeout(() => { if (tok === token && showing) fn(); }, RM() ? Math.min(ms, 1300) : ms));
    resetTray(false);
    $("floor").querySelectorAll(".served-cup, .pop-ic").forEach((c) => c.remove());
    stage.classList.add("closing"); $("crowd").innerHTML = ""; $("lights").innerHTML = lightsHtml();
    const tins = SHOP.display(guests, run.seed), rosieCup = $("cup0"), rosie = $("rosie"), plaque = document.querySelector(".plaque");
    const SNAKE = [0, 1, 2, 3, 7, 6, 5, 4, 8, 9, 10, 11];
    const COLS = [[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7, 11]], ROWS = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]], ALL = SNAKE;
    const move = (ids, cls, ms) => ids.forEach((i) => { const el = slotEl(i); if (el) flash(el, cls, ms); });
    const wave = (t, groups, cls, gap, note) => groups.forEach((ids, n) => at(t + n * gap, () => { move(ids, cls, 520); SND.lid(note + n); }));
    // 1. the Closed sign drops in with a ding and the shop dims for the night in two quick steps; then the lamps pop on,
    //    one after another, and throw warm pools of light: the rest of the show plays in the lamplight
    document.body.classList.add("evening"); $("pipsWrap").classList.add("flip"); SND.bell();
    placePools(); at(250, () => stage.classList.add("dim2"));
    for (let n = 0; n < BULBS; n++) at(600 + n * 50, () => { bulbOn(n); SND.seat(n % 8); });
    at(300, () => renderShelf(tins, 4, false));
    // the tins have popped in by now: drop their entrance class, or it would replay (and blink them out) after every dance step
    at(1000, () => slots.querySelectorAll(".slot.in").forEach((s) => s.classList.remove("in")));
    at(1100, () => { stage.classList.add("party"); SND.buzz("light"); });
    // 2. the big tin dance: the whole cabinet hops in waves, sways in a checkerboard, then jumps as one
    wave(1250, COLS, "jig", 90, 0);
    wave(1650, COLS.slice().reverse(), "jig", 90, 4);
    wave(2050, ROWS, "jig", 120, 1);
    [0, 1, 2].forEach((b) => at(2400 + b * 280, () => { move(ALL.filter((i) => ((i % 4) + Math.floor(i / 4) + b) % 2 === 0), "sway", 520); SND.lid(b * 2); SND.lid(b * 2 + 2, 0.08); }));
    at(3350, () => { move(ALL, "big", 700); SND.right(0); SND.buzz("medium"); });
    // 3. the lid-pop cascade: all twelve lids pop one after another, each with its own fountain of tea leaves
    SNAKE.forEach((i, n) => at(3900 + n * 85, () => { const el = slotEl(i); if (!el) return; flash(el, "lidpop", 620); SND.lid(n); if (n % 4 === 0) SND.buzz("light");
      if (!RM()) for (let q = 0; q < 4; q++) leafFall(n * 4 + q, el, q); }));
    // 4. the dragon kettle wakes and puffs three steam rings as the accent, while the tins settle with a bow
    at(4900, () => { flash($("dragon"), "wake", 700); kettle.classList.add("sing"); SND.whistle(); [0, 300, 600, 900].forEach((d, x) => puff($("puffs"), (x % 2) * 8 - 4, 0, d)); });
    [5050, 5350, 5650].forEach((t, i) => at(t, () => ringPuff(i)));
    ROWS.forEach((ids, n) => at(5150 + n * 140, () => move(ids, "bow", 700)));
    // Rosie's one small moment: she sneaks a chocolate from the stand
    at(5600, () => { const st = $("tstand"); st.classList.add("taken"); SND.tin();
      fly(window.TRUF ? TRUF.svg("caramel", { size: 22, face: true }) : "", pt(st, 0.5, 0.2), pt(rosie, 0.52, 0.7), { cls: "trf", hop: 34, dur: 480 }).then(() => { if (tok === token && showing) { flash(rosie, "cheer", 520); popIcon($("counter"), "heart", 62, -70, 0); } }); });
    at(6300, () => kettle.classList.remove("sing"));
    // 5. the finale: every lid jumps, the tune plays, and tea-leaf confetti pours down over everything while the tins keep hopping
    at(6300, () => { stage.classList.add("lids-up"); move(ALL, "big", 700); SND.win(); SND.buzz("medium"); flash(plaque, "gleam", 900); });
    if (!RM()) for (let n = 0; n < 84; n++) at(6300 + n * 18, () => leafFall(n + 50));
    at(6750, () => stage.classList.remove("lids-up"));
    wave(6950, COLS, "jig", 85, 0);
    wave(7350, COLS.slice().reverse(), "jig", 85, 4);
    at(7800, () => { stage.classList.add("lids-up"); ringPuff(2); flash($("dragon"), "wake", 700); });
    at(8150, () => stage.classList.remove("lids-up"));
    at(SHOW_LEN, () => endShow(tok, run, guests, tins, false));
    // taps and keys are ignored for the first 1.2 s, so the tap that served the last cup can't skip the show
    showTimers.push(setTimeout(() => { if (tok === token && showing) { skipOK = true; $("skip").hidden = false; } }, GRACE));
    skipper = () => endShow(tok, run, guests, tins, true);
  }
  let skipper = null;
  // one piece of tea-leaf confetti: up out of the shelf, then a slow drift down to the floor
  function leafFall(n, from, q) {
    const el = document.createElement("span"); el.innerHTML = ART.mote(["leaf", "twin", "leaf", "flower", "leaf", "star", "twin", "heart"][n % 8]);
    const m = el.firstChild, W = stage.offsetWidth, H = stage.offsetHeight, sh = $("shelf");
    const o = from ? pt(from, 0.5, 0.15) : null;
    const x0 = o ? o.x - 11 : sh.offsetLeft + 30 + ((n * 83) % Math.max(60, sh.offsetWidth - 60)), y0 = o ? o.y - 11 : sh.offsetTop + 40 + ((n * 41) % 180);
    const x1 = o ? Math.max(8, Math.min(W - 30, x0 + (q - 1.5) * 46 + ((n * 17) % 21) - 10)) : 14 + ((n * 131) % (W - 40));
    m.style.left = x0 + "px"; m.style.top = y0 + "px";
    m.style.setProperty("--dx", x1 - x0 + "px"); m.style.setProperty("--up", -(o ? 62 + (q % 2) * 26 : 50 + (n % 5) * 16) + "px"); m.style.setProperty("--dy", H - y0 - 30 - (n % 4) * 9 + "px");
    m.style.setProperty("--r", (n % 2 ? 220 : -260) + "deg"); m.style.setProperty("--d", 2.2 + (n % 5) * 0.22 + "s"); m.classList.add("fall");
    $("fly").appendChild(m); setTimeout(() => m.remove(), 3600);
  }
  function endShow(tok, run, guests, tins, skipped) {
    if (tok !== token || !showing) return;
    showTimers.forEach(clearTimeout); showTimers = []; showing = false; skipOK = false; skipper = null; $("skip").hidden = true;
    if (skipped) { SND.hush(); setTimeout(() => SND.right(0), 140); }
    // the final picture, the same whether it was watched or skipped
    document.body.classList.add("evening"); $("pipsWrap").classList.add("flip"); kettle.classList.remove("sing", "tip"); stage.classList.remove("lids-up"); stage.classList.add("party");
    if (slots.children.length !== 12 || skipped) renderShelf(tins, 4, false);
    if (skipped) slots.querySelectorAll(".slot").forEach((s) => s.classList.remove("in"));
    if (!$("lights").firstChild) $("lights").innerHTML = lightsHtml();
    for (let n = 0; n < BULBS; n++) bulbOn(n);
    placePools();
    $("tstand").classList.add("taken");
    $("dragon").classList.remove("wake"); $("dragon").querySelectorAll(".rp").forEach((e) => e.remove()); document.querySelector(".plaque").classList.remove("gleam");
    $("trayFx").innerHTML = ""; $("rosie").classList.remove("sipping", "bow", "cheer");
    $("crowd").className = "crowd"; $("fly").innerHTML = "";
    phase = "card";
    const names = [...new Set(newPages)].map((id) => PALS.name(id));
    const list = names.length > 4 ? names.slice(0, 3).join(", ") + " and " + (names.length - 3) + " more" : names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0];
    $("endTitle").textContent = "Lovely day!";
    $("endSub").innerHTML = `<b>8 cups served.</b>` + (names.length ? `<br>New in the regulars' book: ${esc(list)}.` : "");
    $("endCard").hidden = false; again($("endCard"), "show"); cardAt = performance.now();
    $("nextBtn").focus({ preventScroll: true });
  }
  // a tap anywhere, or Enter, Space or Escape, skips to the final picture and the card
  document.addEventListener("pointerdown", () => { if (showing && skipOK && skipper) skipper(); }, true);
  document.addEventListener("keydown", (e) => { if (showing && skipOK && skipper && (e.key === "Enter" || e.key === " " || e.key === "Escape")) { e.preventDefault(); skipper(); } }, true);
  const cardTap = (fn) => (e) => { if (performance.now() - cardAt < 350) return; fn(e); };   // the skipping tap never presses a card button
  $("admireBtn").addEventListener("click", cardTap(() => { $("endCard").hidden = true; $("miniNext").hidden = false; }));
  // a tap around the card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it did,
  // and a tap in the card's first 400 ms is ignored, so the tap that skipped the show never closes the card it brought
  document.addEventListener("click", (e) => {
    if ($("endCard").hidden || performance.now() - cardAt < 400 || e.target.closest("#endCard, button, a, input, select, label, dialog")) return;
    $("admireBtn").click();
  });
  $("homeBtn").addEventListener("click", cardTap(goHome));
  $("nextBtn").addEventListener("click", cardTap(() => start()));
  $("miniNext").addEventListener("click", () => start());
  $("shopBtn").addEventListener("click", goHome);
  $("stripBook").addEventListener("click", () => $("bookBtn").click());

  // ---------------- help, settings, the regulars' book ----------------
  const help = $("help"), settings = $("settings"), book = $("book");
  function openSheet(d) { if (!d.open) d.showModal(); d.scrollTop = 0; }
  // a tap anywhere closes How to play and the book
  [help, book].forEach((d) => d.addEventListener("click", () => d.close()));
  settings.addEventListener("click", (e) => { if (e.target === settings) settings.close(); });
  $("helpBtn").addEventListener("click", () => openSheet(help));
  help.addEventListener("close", () => { if (!S.seenHelp) { S.seenHelp = true; save(); } });
  $("setBtn").addEventListener("click", () => { $("optSound").checked = S.opts.sound; $("optTins").checked = S.opts.tins; openSheet(settings); });
  $("optSound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); if (S.opts.sound) SND.right(0); });
  $("optTins").addEventListener("change", (e) => { S.opts.tins = e.target.checked; save(); if (ord) $("steps").style.visibility = S.opts.tins ? "hidden" : ""; });
  $("bookBtn").addEventListener("click", () => {
    $("pages").innerHTML = SHOP.IDS.map((id) => {
      const r = REG[id], nm = esc(PALS.name(id));
      return S.book[id]
        ? `<div class="page"><div class="pics">${ART.tin(r.tin)}${ART.chinaSvg(r.china, { ry: 6, tea: r.cup, tops: r.tops, treat: r.treat }, "cup")}</div><b>${nm}</b><span class="tea">${esc(r.tea)}</span><span class="q">"${esc(r.says)}"</span></div>`
        : `<div class="page blank"><div class="pics">${ART.cup("blank")}</div><b>${nm}</b><span class="q">Hasn't had the usual here yet.</span></div>`;
    }).join("");
    openSheet(book);
  });

  // a little life: the kettle lets out a curl of steam now and then while the shop is open
  setInterval(() => { if (!RM() && !document.hidden && !$("game").hidden && phase === "pick") { puff($("puffs"), -4, 0, 0); puff($("puffs"), 5, -2, 260); } }, 5200);

  // ---------------- iPad: the shop front hangs on the tea-counter wall (iPad wave 1, 2026-12-31) ----------------
  // On an iPad the menu card sits where the tin cabinet goes, over the shop itself: Rosie behind the counter with the
  // cups and the cake stand, and a regular waiting on the rug. Only a picture (inert): nothing in it takes a tap, and
  // a run starts exactly as before. Phones keep the plain shop front.
  const IPAD = window.matchMedia("(min-width: 700px) and (min-height: 700px)");
  let sceneFriend = "";
  function menuScene() {
    const menu = $("menu"), game = $("game"), on = IPAD.matches && !menu.hidden;
    const was = document.body.classList.contains("menu-scene");
    document.body.classList.toggle("menu-scene", on);
    game.inert = on; if (on) game.setAttribute("aria-hidden", "true"); else game.removeAttribute("aria-hidden");
    if (!menu.hidden) game.hidden = !on;
    if (!on) { if (was) menu.removeAttribute("style"); return; }
    if (!was || !sceneFriend) {
      resetTray(false); standSet(SHOP.stand(REG.lion.treat, 0, "menu"));
      document.querySelectorAll("#steps .st").forEach((li) => li.classList.remove("done", "now")); stage.dataset.step = "";
      const pool = PALS.pool().filter((id) => id !== "rosie");
      sceneFriend = pool.length ? pool[(new Date().getDate() * 5) % pool.length] : "";
      pal.innerHTML = sceneFriend ? PALS.draw(sceneFriend) : ""; pal.className = "pal";
    }
    fit();
    // the card is centred over the cabinet's spot, from under the header to the cabinet's foot, a size up
    const Z = innerWidth > innerHeight ? 1.1 : 1.3, sh = $("shelf").getBoundingClientRect(), hf = document.querySelector(".hf").getBoundingClientRect();
    const top = hf.bottom + 6, bottom = Math.max(sh.bottom + 4, top + 200);
    Object.assign(menu.style, { position: "fixed", left: sh.left + sh.width / 2 + "px", top: (top + bottom) / 2 + "px", width: Math.min(440, (sh.width + 10) / Z) + "px",
      transform: `translate(-50%, -50%) scale(${Z})`, zIndex: 30, maxWidth: "none", padding: "0", margin: "0" });
  }
  window.addEventListener("resize", () => { if (!$("menu").hidden) { if (IPAD.matches) menuScene(); else start(); } });

  // ---------------- start ----------------
  renderMenu();
  // phones go straight in: the counter opens on the first customer (or carries on the run), as Open the shop does
  if (IPAD.matches) menuScene();
  else { $("menu").hidden = true; $("game").hidden = false; document.body.classList.add("playing"); start(true); }
  if (!S.seenHelp) setTimeout(() => { openSheet(help); S.seenHelp = true; save(); }, 350);

  // for the test robot: play by script (nothing here is used by the game itself)
  window.TEA_TEST = {
    get state() { return { phase, mode: R && R.mode, i: R && R.i, band: R && R.band, two: !!(ord && ord.targets.length === 2), want: ord ? ord.shelf.want.slice() : [], found: found.slice(), tins: ord ? ord.shelf.tins.length : 0, k, showing, skipOK }; },
    tapRight() { if (!ord) return false; const j = found.indexOf(false); if (j < 0) return false; slotEl(ord.shelf.want[j]).click(); return true; },
    tapWrong() { if (!ord) return false; const i = ord.shelf.tins.findIndex((t, x) => !ord.shelf.want.includes(x)); slotEl(i).click(); return true; },
    jump(i) { if (R) { R.i = i; nextOrder(); } },
    get order() { return ord ? { friend: ord.friend, cup: ord.cup, cups: ord.rack.cups.slice(), cupWant: ord.rack.want, tops: Object.assign({}, ord.tops), treat: ord.treat, made: Object.assign({}, made), turn: st.turn, done: Object.assign({}, ord.done) } : null; },
    // where each chocolate is on screen right now, and whether it faces the front
    treats() { const m = st.svg.getScreenCTM(); return st.items.map((it) => { const q = new DOMPoint(it.x, it.y - 19 * it.s * 1.2).matrixTransform(m); return { kind: it.kind, z: +it.z.toFixed(2), x: q.x, y: q.y, want: it.ti === st.want[0] && it.i === st.want[1], gone: !!it.gone }; }); },
    show() { if (R) { R.i = 8; finishRun(); save(); closingTime(); } },
    say: (t) => say(t),
    save: S,
  };
})();
