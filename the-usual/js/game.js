/* The tea counter: screens, saving and the game loop. The rules and the shelf maker are in shop.js, the drawings in
   art.js, the sounds in sound.js, the friends (from the Dress-Up Closet) in friends.js, and the game's name in name.js.
   One order goes: pick (find the tin) -> brew (it scoops itself) -> pour -> steep (the ring) -> ready -> serve.
   Only the pick is the player's: once every tin is found, the pour, the steep and the serve play by themselves as a
   short show (about 2.5 s; a tap on the shop hurries it). Nothing is timed and nothing can be lost. */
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
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  function cleanRun(r, mode) {
    if (!isObj(r) || typeof r.seed !== "string" || r.seed.length > 60 || !Number.isInteger(r.i) || r.i < 0) return null;
    const out = { mode, seed: r.seed, i: r.i };
    if (mode === "slow") { out.band = BANDS.includes(r.band) ? r.band : "easy"; return r.i > 5000 ? null : out; }
    if (r.i > 7 || !Array.isArray(r.friends) || r.friends.length !== 8 || !r.friends.every((id) => typeof id === "string" && REG[id])) return null;
    out.friends = r.friends.slice();
    if (mode === "day") { if (!Number.isInteger(r.day) || r.day < 1) return null; out.day = r.day; }
    if (mode === "daily") { if (typeof r.date !== "string" || !/^\d{4}-\d\d-\d\d$/.test(r.date)) return null; out.date = r.date; }
    return out;
  }
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!isObj(s)) s = {};
    const o = isObj(s.opts) ? s.opts : {}, runs = isObj(s.runs) ? s.runs : {}, book = {};
    if (isObj(s.book)) for (const id of SHOP.IDS) if (s.book[id]) book[id] = 1;
    return {
      v: 1,
      day: Number.isInteger(s.day) && s.day >= 1 && s.day < 1e6 ? s.day : 1,   // the next day to open (days finished + 1)
      served: Number.isFinite(s.served) && s.served >= 0 ? Math.floor(s.served) : 0,
      book, seenHelp: !!s.seenHelp,
      band: BANDS.includes(s.band) ? s.band : "easy",
      daily: isObj(s.daily) && typeof s.daily.date === "string" ? { date: s.daily.date.slice(0, 10), done: !!s.daily.done } : { date: "", done: false },
      opts: { sound: o.sound !== false, tins: !!o.tins },
      runs: { day: cleanRun(runs.day, "day"), daily: cleanRun(runs.daily, "daily"), slow: cleanRun(runs.slow, "slow") },
    };
  }
  const S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on without saving */ } };
  if (S.runs.day && S.runs.day.day !== S.day) S.runs.day = null;
  SND.set(S.opts.sound);
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------- the page's fixed drawings and the name ----------------
  document.querySelectorAll("[data-name]").forEach((el) => { el.textContent = NAME.name; });
  document.querySelectorAll("[data-tag]").forEach((el) => { el.textContent = NAME.tag; });
  $("favicon").href = ART.favicon();
  $("orn").innerHTML = `<svg viewBox="-34 -76 68 78" class="orn-bob">${ART.tinParts(REG.capy.tin)}</svg>`;
  $("kettle").innerHTML = ART.kettle() + `<span class="puffs" id="puffs"></span>`;
  $("shopBtn").innerHTML = ART.door();
  $("dragon").innerHTML = ART.dragon(); $("rug").innerHTML = ART.rug(); $("tstand").innerHTML = ART.stand();
  $("bookIc").innerHTML = ART.book();
  $("dayIc").innerHTML = ART.kettle();
  $("how").innerHTML = `<div class="h-step a1">${ART.tin(REG.capy.tin)}<span>find the tin</span></div><i class="h-arrow"></i><div class="h-step">${ART.kettle()}<span>Rosie brews</span></div><i class="h-arrow"></i><div class="h-step">${liquid(ART.cup(ART.LID.blue), REG.capy.cup)}<span>served</span></div>`;
  function liquid(cupSvg, col) { return cupSvg.replace('class="c-liq" cx="0" cy="-26.6" rx="15.4" ry="4.6" fill="#fffdf8"', `class="c-liq" cx="0" cy="-26.6" rx="15.4" ry="4.6" fill="${col}"`); }
  function drawRosie() {
    const svg = PALS.rosie();
    $("rosie").innerHTML = svg; $("menuRosie").innerHTML = PALS.rosie();
    $("endArt").innerHTML = PALS.rosie().replace(/(<svg\b[^>]*?\sviewBox=")[^"]*"/, '$1-2 48 204 204"');   // her face, in the closet's own head circle
  }
  drawRosie();
  PALS.ready.then(() => { drawRosie(); drawFrames(); if (!$("menu").hidden) renderMenu(); });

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
    const t = today();
    if (S.runs.daily && S.runs.daily.date !== t) S.runs.daily = null;
    const d = S.runs.day, dl = S.runs.daily, sl = S.runs.slow;
    $("dayTitle").textContent = d && d.i > 0 ? "Carry on" : "Open the shop";
    $("daySub").textContent = d && d.i > 0 ? `Day ${d.day} · cup ${d.i + 1} of 8` : `Day ${S.day} · eight cups, then closing time`;
    $("dailySub").innerHTML = dl && dl.i > 0 ? `Carry on · cup ${dl.i + 1} of 8`
      : S.daily.date === t && S.daily.done ? `${HOUSE_ICONS.svg("check")} Served today. Play it again any time.` : "Today's eight friends, the same for everyone.";
    $("slowSub").textContent = sl && sl.i > 0 && sl.band === S.band ? `Carry on · ${sl.i} ${sl.i === 1 ? "cup" : "cups"} so far` : "Friends keep dropping by. Leave whenever you like.";
    document.querySelectorAll("#bands .chip").forEach((c) => c.setAttribute("aria-checked", String(c.dataset.band === S.band)));
    $("menuSay").textContent = rnd(HELLOS);
  }
  function showMenu() {
    token++; clearShow(); phase = "menu"; R = null; ord = null;
    document.body.classList.remove("playing");
    $("game").hidden = true; $("menu").hidden = false;
    renderMenu(); window.scrollTo(0, 0);
  }
  document.querySelectorAll("#bands .chip").forEach((c) => c.addEventListener("click", () => { S.band = c.dataset.band; save(); SND.pick(); renderMenu(); }));
  $("dayBtn").addEventListener("click", () => start("day"));
  $("dailyBtn").addEventListener("click", () => start("daily"));
  $("slowBtn").addEventListener("click", () => start("slow"));

  // ---------------- a run: a day, the daily, or a slow afternoon ----------------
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
  const SLOW = {
    easy: (i) => ({ level: [0, 1, 1, 0, 1, 2, 1, 1][i % 8], two: false }),
    medium: (i) => ({ level: [2, 3, 2, 3, 3, 2, 3, 4][i % 8], two: i % 8 === 5 }),
    tricky: (i) => ({ level: [4, 5, 4, 5, 5, 4, 5, 5][i % 8], two: i % 8 === 2 || i % 8 === 6 }),
  };
  const planAt = (r, i) => (r.mode === "slow" ? SLOW[r.band](i) : (r.mode === "daily" ? SHOP.dailyPlan() : SHOP.dayPlan(r.day))[i]);
  function friendAt(r, i) {
    const pool = PALS.pool(), ok = (id) => pool.includes(id);
    if (r.mode !== "slow") return ok(r.friends[i]) ? r.friends[i] : pool[i % pool.length];
    const round = SHOP.guests(pool, r.seed + ":" + Math.floor(i / 8));
    return round[i % 8];
  }
  async function start(mode) {
    if (starting) return; starting = true;
    SND.pick();
    await Promise.race([PALS.ready, wait(2500)]);
    starting = false;
    const pool = PALS.pool(); if (!pool.length) return;
    let r = S.runs[mode];
    if (mode === "daily" && r && r.date !== today()) r = null;
    if (mode === "day" && r && r.day !== S.day) r = null;
    if (mode === "slow" && r && r.band !== S.band) r = null;
    if (!r) {
      if (mode === "day") r = { mode, day: S.day, seed: "day:" + S.day, i: 0 };
      else if (mode === "daily") r = { mode, date: today(), seed: "daily:" + today(), i: 0 };
      else r = { mode, band: S.band, seed: "slow:" + Math.floor(Math.random() * 1e9).toString(36), i: 0 };
      if (mode !== "slow") r.friends = SHOP.guests(pool, r.seed);
    }
    R = r; S.runs[mode] = r; save();
    clearShow();
    $("menu").hidden = true; $("game").hidden = false; document.body.classList.add("playing");
    window.scrollTo(0, 0); fit();
    $("pal").innerHTML = ""; $("pal").className = "pal";
    nextOrder();
  }

  // ---------------- sizing: the shop is drawn at a design size and scaled as one piece ----------------
  const stage = $("stage"), wrap = $("wrap");
  const SHELF_H = 276, COUNTER_H = 119, DRAGON_H = 44;   // DRAGON_H: room above the cabinet for the brass dragon kettle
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
    put(stage.querySelector(".bg-floor"), null, floorTop); put(stage.querySelector(".bg-front"), null, frontTop, front + 2);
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
  const slots = $("slots"), tray = $("tray"), kettle = $("kettle"), pal = $("pal"), ring = $("ring");
  const ASK = "The usual, please!";   // the game's name: every single order asks with it
  const BYE = ["Bye for now!", "See you tomorrow!", "Ta-ta, Rosie!", "Lovely. Bye!", "Back soon!"];
  const ASK2 = (n) => rnd([`One for me, one for ${n}!`, `The usual, and ${n}'s too!`, `Mine, and one for ${n}!`]);
  const NOPE = ["Hmm, not quite!", "Not that one, I think!", "Close! Have another look.", "Ooh, nearly. Not that one."];
  const YES = ["That's the one!", "Yes! That one!", "You found it!"];
  const THANKS = ["Ahh, lovely!", "Just right. Thank you!", "Mmm, cozy!", "A perfect cup!", "Thank you, Rosie!", "That hits the spot!"];
  let lineBase = "", lineN = 0;
  function say(text, ms) {
    const n = ++lineN; $("line").textContent = text;
    if (ms) setTimeout(() => { if (n === lineN) $("line").textContent = lineBase; }, ms); else lineBase = text;
  }
  // the carved sign on the counter front: each word lights up gently in turn as the show plays (it is not a button)
  function setSteps(now) {   // now: "" (the pick) | "pour" | "steep" | "serve" | "done"
    const order = ["pour", "steep", "serve"], at = now === "done" ? 3 : order.indexOf(now);
    document.querySelectorAll("#steps .st").forEach((li, i) => { li.classList.toggle("done", at >= 0 && i < at); li.classList.toggle("now", i === at); });
    $("front").hidden = false; $("steps").style.visibility = S.opts.tins ? "hidden" : "";
  }
  function renderPips() {
    const p = $("pips");
    if (R.mode === "slow") { p.innerHTML = ART.pip(R.i ? "done" : "now") + `<span>${R.i} ${R.i === 1 ? "cup" : "cups"} served</span>`; p.setAttribute("aria-label", `${R.i} cups served`); return; }
    let h = ""; for (let i = 0; i < 8; i++) h += ART.pip(i < R.i ? "done" : i === R.i ? "now" : "todo");
    p.innerHTML = h; p.setAttribute("aria-label", R.i >= 8 ? "All eight cups served" : `Cup ${R.i + 1} of 8`);
  }
  function renderShelf(tins, cols, live) {
    slots.style.setProperty("--cols", cols);
    slots.innerHTML = tins.map((t, i) => `<button class="slot in" style="--i:${i}" data-i="${i}"${live ? ` aria-label="Tin ${i + 1}"` : ' tabindex="-1"'}>${ART.tin(t)}</button>`).join("") +
      (tins.length === 6 ? ["plant", "cups", "book"].map((d) => `<span class="slot deco-slot">${ART.deco(d)}</span>`).join("") : "");
  }
  function resetTray(two) {
    clearTimeout(serveTimer);
    tray.classList.toggle("two", !!two);
    $("spot0").innerHTML = ""; $("spot1").innerHTML = ""; $("trayFx").innerHTML = ""; $("fly").innerHTML = "";
    $("cup0").innerHTML = ""; $("cup1").innerHTML = "";
    ring.classList.remove("on", "done"); kettle.classList.remove("tip", "sing");
    document.querySelectorAll("#floor .served-cup, #floor .pop-ic").forEach((e) => e.remove());
  }
  function nextOrder() {
    const tok = ++token;
    const p = planAt(R, R.i), friend = friendAt(R, R.i);
    ord = SHOP.order({ friend, level: p.level, two: p.two && PALS.pool().length > 1, seed: R.seed + ":" + R.i });
    const two = ord.targets.length === 2;
    found = ord.targets.map(() => false); landed = found.slice(); scooped = found.slice(); naps.forEach((n) => clearTimeout(n.t)); naps = []; hurried = false;
    resetTray(two);
    ord.targets.forEach((t, j) => { $("cup" + j).innerHTML = ART.cup("", (REG[j ? ord.plus : ord.friend] || {}).treat); });
    renderShelf(ord.shelf.tins, ord.shelf.cols, true);
    renderPips(); setSteps("");
    $("who").textContent = PALS.name(friend);
    $("want").innerHTML = two ? ART.tinPair(ord.targets[0], ord.targets[1]) : ART.tin(ord.targets[0]);
    say(two ? ASK2(PALS.name(ord.plus)) : ASK);
    pal.innerHTML = PALS.draw(friend); pal.className = "pal"; pal.setAttribute("aria-label", PALS.name(friend));
    again(pal, "in"); again($("bub"), "in"); SND.step(0.12); SND.step(0.3);
    phase = "pick";
    return tok;
  }
  const slotEl = (i) => slots.children[i];
  slots.addEventListener("click", (e) => { const b = e.target.closest(".slot"); if (b) onSlot(+b.dataset.i); });
  function onSlot(i) {
    if (phase !== "pick" || !ord) return;
    const el = slotEl(i); if (!el || el.classList.contains("gone") || el.classList.contains("away")) return;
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
    const part = $("want").querySelector(j ? ".pair-b" : ".pair-a"); if (part) part.classList.add("found");
    say(all ? rnd(YES) : "Yes! And the other one?");
    again(pal, "yes"); SND.right(RM() ? 0 : 0.3);
    await fly(ART.tin(t), from, pt(spot), { s1: spot.offsetWidth / 68 });
    if (tok !== token) return;
    spot.innerHTML = ART.tin(t); landed[j] = true; again($("rosie"), "cheer");
    if (S.opts.tins) { scooped[j] = true; if (scooped.every(Boolean)) quickServe(tok); return; }
    // the tin scoops itself (so a quick second tap can never scoop by accident)
    const tinEl = spot.querySelector(".tin"); tinEl.classList.add("open"); SND.scoop();
    $("trayFx").insertAdjacentHTML("beforeend", ART.spoon()); const sp = $("trayFx").lastElementChild;
    sp.style.setProperty("--sx", (tray.classList.contains("two") ? 44 + j * 16 : 56) + "px"); sp.style.left = (j ? 30 : 12) + "px";
    await wait(RM() ? 120 : 520);
    if (tok !== token) return;
    const cup = $("cup" + j).querySelector(".cup"); if (cup) cup.classList.add("leafy"); again($("cup" + j), "pop");
    await wait(RM() ? 40 : 160);
    if (tok !== token) return;
    sp.remove(); tinEl.classList.remove("open"); scooped[j] = true;
    // every tin is in: Rosie takes it from here (no more taps needed)
    if (scooped.every(Boolean)) { phase = "pour"; await nap(140); if (tok === token) pour(); }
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
  const STEEP = 850;
  async function pour() {
    if (phase !== "pour") return;
    const tok = token; phase = "steep";
    setSteps("pour"); kettle.classList.add("tip"); SND.pour(0.1, 0.6);
    const two = ord.targets.length === 2, cups = ord.targets.map((t, j) => $("cup" + j).querySelector(".cup"));
    $("trayFx").insertAdjacentHTML("beforeend", `<svg class="water" viewBox="0 0 44 30"><path pathLength="100" d="M40,6 C32,2 ${two ? 14 : 18},6 ${two ? 8 : 12},25"/></svg>`); const w = $("trayFx").lastElementChild;
    await nap(RM() ? 80 : 240);
    if (tok !== token) return;
    cups.forEach((c, j) => { c.classList.add("quick"); c.classList.remove("leafy"); c.querySelector(".c-liq").style.fill = ART.mix(REG_CUP(j), "#fffdf8", 0.62); });
    await nap(RM() ? 80 : 420);
    if (tok !== token) return;
    kettle.classList.remove("tip"); w.remove();
    // steeping: the ring goes round once while the tea darkens. No tap, nothing to get wrong.
    setSteps("steep");
    const steep = hurried ? Math.round(STEEP * 0.3) : STEEP;
    ring.style.setProperty("--steep", steep + "ms"); ring.classList.remove("done"); again(ring, "on");
    cups.forEach((c, j) => { c.classList.remove("quick"); void c.getBoundingClientRect(); c.querySelector(".c-liq").style.fill = REG_CUP(j); });
    await nap(STEEP);
    if (tok !== token) return;
    ready();
  }
  const REG_CUP = (j) => { const id = j === 0 ? ord.friend : ord.plus; return (REG[id] && REG[id].cup) || "#cfe08a"; };
  async function ready() {
    const tok = token; phase = "ready";
    ring.classList.add("done"); ord.targets.forEach((t, j) => { again($("cup" + j), "pop"); $("cup" + j).querySelector(".cup").classList.add("treat"); });   // a chocolate lands on each saucer
    puff($("trayFx"), 80, 6, 0); puff($("trayFx"), 94, 0, 140); if (R.i % 2) puff($("trayFx"), 68, 2, 260);
    SND.done();
    setTimeout(() => ring.classList.remove("on"), 420);
    await nap(RM() ? 200 : 320);
    if (tok === token && phase === "ready") serve();
  }
  function quickServe(tok) {
    phase = "ready"; setSteps("done");
    ord.targets.forEach((t, j) => { const c = $("cup" + j).querySelector(".cup"); c.classList.add("quick", "treat"); c.querySelector(".c-liq").style.fill = REG_CUP(j); again($("cup" + j), "pop"); });
    SND.done(0.05);
    serveTimer = setTimeout(() => { if (tok === token && phase === "ready") serve(); }, 420);
  }
  // a tap anywhere on the shop hurries the brewing show along (the tap that picked the last tin doesn't count)
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".slot")) return;
    if (phase === "brew" || phase === "pour" || phase === "steep") hurryUp();
    else if (phase === "ready") { hurryUp(); serve(); }
  });
  async function serve() {
    if (phase !== "ready") return;
    const tok = token; phase = "serve";
    setSteps("serve"); SND.slide();
    const floor = $("floor"), flights = [];
    ord.targets.forEach((t, j) => {
      const slot = $("cup" + j), html = slot.innerHTML, from = pt(slot);
      const rest = document.createElement("div"); rest.className = "served-cup" + (j ? " b" : ""); rest.innerHTML = html; rest.style.visibility = "hidden"; floor.appendChild(rest);
      slot.innerHTML = "";
      flights.push(fly(html, from, pt(rest), { cls: "cupf", s0: slot.offsetWidth / 52, s1: 44 / 52, hop: 30, dur: 460 }).then(() => { rest.style.visibility = ""; }));
    });
    await Promise.all(flights);
    if (tok !== token) return;
    setSteps("done"); again(pal, "sip"); floor.querySelectorAll(".served-cup").forEach((c) => again(c, "sip")); SND.sip(RM() ? 0 : 0.3);
    say(rnd(THANKS));
    ["heart", "sparkle", "heart"].forEach((n, x) => popIcon(floor, n, 36 + x * 34, floor.offsetHeight - 150 - (x === 1 ? 12 : 0), (RM() ? 0 : 650) + x * 120));
    // counted the moment it is served, so leaving now never loses the cup
    const fresh = [ord.friend, ord.plus].filter((id) => id && !S.book[id]); fresh.forEach((id) => { S.book[id] = 1; });
    newPages = newPages.concat(fresh);
    S.served++; R.i++; S.runs[R.mode] = R;
    const closing = R.mode !== "slow" && R.i >= 8;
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
  // the day is done: the next day is on offer from this moment, whatever happens to the closing-time show
  function finishRun() {
    if (R.mode === "day") { S.day = Math.max(S.day, R.day + 1); S.runs.day = null; }
    if (R.mode === "daily") { S.daily = { date: R.date, done: true }; S.runs.daily = null; }
  }

  // ---------------- the hint: which detail to look at (it never points at a tin) ----------------
  const LOOK = { lid: ["Look at the lid's colour.", ".t-lid"], band: ["Look at the stripe at the bottom.", ".t-band"], shape: ["Look at the label's shape.", ".t-label"], motif: ["Look at the little picture.", ".t-motif"], bow: ["Is there a bow?", ".t-bow"] };
  $("hintBtn").addEventListener("click", () => {
    if (!ord) return;
    SND.think();
    if (phase === "brew" || phase === "pour" || phase === "steep" || phase === "ready") { say("Just a moment...", 1500); return; }
    if (phase !== "pick") return;
    const j = Math.max(0, found.indexOf(false)), gone = ord.shelf.want.filter((w, x) => found[x]);
    const attr = SHOP.hintAttr(ord.shelf, ord.shelf.want[j], gone), look = LOOK[attr] || LOOK.lid;
    const root = $("want").querySelector(j ? ".pair-b" : ".pair-a") || $("want");
    const part = root.querySelector(look[1]) || root.querySelector(".t-lid");
    say(attr === "bow" && !ord.targets[j].bow ? "No bow on this one." : look[0], 2600);
    if (part && !RM()) again(part, "wig");
  });

  // ---------------- closing time: the long, showy end (tap to skip after 1.2 s) ----------------
  // No customers in it: every friend has had their tea and gone home. The tin cabinet is the stage: a few big beats that
  // overlap (the tins dance, the lids pop in a cascade with leaf fountains, a confetti finale), with the lamps, the
  // dragon kettle and one small moment for Rosie as the trimmings.
  let showTimers = [], skipOK = false, cardAt = 0, showing = false;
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
      fly(window.TRUF ? TRUF.svg("caramel", { size: 22 }) : "", pt(st, 0.5, 0.2), pt(rosie, 0.52, 0.7), { cls: "trf", hop: 34, dur: 480 }).then(() => { if (tok === token && showing) { flash(rosie, "cheer", 520); popIcon($("counter"), "heart", 62, -70, 0); } }); });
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
    showTimers.push(setTimeout(() => { if (tok === token && showing) { skipOK = true; $("skip").hidden = false; } }, 1200));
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
    $("endSub").innerHTML = `<b>8 cups served.</b> ${run.mode === "daily" ? "Today's daily shop is done." : `Day ${run.day} is done.`}` + (names.length ? `<br>New in the regulars' book: ${esc(list)}.` : "");
    $("endCard").hidden = false; again($("endCard"), "show"); cardAt = performance.now();
    $("nextBtn").focus({ preventScroll: true });
  }
  // a tap anywhere, or Enter, Space or Escape, skips to the final picture and the card
  document.addEventListener("pointerdown", () => { if (showing && skipOK && skipper) skipper(); }, true);
  document.addEventListener("keydown", (e) => { if (showing && skipOK && skipper && (e.key === "Enter" || e.key === " " || e.key === "Escape")) { e.preventDefault(); skipper(); } }, true);
  const cardTap = (fn) => (e) => { if (performance.now() - cardAt < 350) return; fn(e); };   // the skipping tap never presses a card button
  $("admireBtn").addEventListener("click", cardTap(() => { $("endCard").hidden = true; $("miniNext").hidden = false; }));
  $("homeBtn").addEventListener("click", cardTap(showMenu));
  $("nextBtn").addEventListener("click", cardTap(() => start("day")));
  $("miniNext").addEventListener("click", () => start("day"));
  $("shopBtn").addEventListener("click", showMenu);

  // ---------------- help, settings, the regulars' book ----------------
  const help = $("help"), settings = $("settings"), book = $("book");
  function openSheet(d) { if (!d.open) d.showModal(); d.scrollTop = 0; }
  [help, book].forEach((d) => d.addEventListener("click", () => d.close()));   // a tap anywhere closes it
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
        ? `<div class="page"><div class="pics">${ART.tin(r.tin)}${liquid(ART.cup("", r.treat), r.cup)}</div><b>${nm}</b><span class="tea">${esc(r.tea)}</span><span class="q">"${esc(r.says)}"</span></div>`
        : `<div class="page blank"><div class="pics">${ART.cup("blank")}</div><b>${nm}</b><span class="q">Hasn't had the usual here yet.</span></div>`;
    }).join("");
    openSheet(book);
  });

  // a little life: the kettle lets out a curl of steam now and then while the shop is open
  setInterval(() => { if (!RM() && !document.hidden && !$("game").hidden && (phase === "pick" || phase === "pour")) { puff($("puffs"), -4, 0, 0); puff($("puffs"), 5, -2, 260); } }, 5200);

  // ---------------- start ----------------
  renderMenu();
  if (!S.seenHelp) setTimeout(() => { openSheet(help); S.seenHelp = true; save(); }, 350);

  // for the test robot: play by script (nothing here is used by the game itself)
  window.TEA_TEST = {
    get state() { return { phase, mode: R && R.mode, i: R && R.i, day: S.day, two: !!(ord && ord.targets.length === 2), want: ord ? ord.shelf.want.slice() : [], found: found.slice(), tins: ord ? ord.shelf.tins.length : 0, k, showing, skipOK }; },
    tapRight() { if (!ord) return false; const j = found.indexOf(false); if (j < 0) return false; slotEl(ord.shelf.want[j]).click(); return true; },
    tapWrong() { if (!ord) return false; const i = ord.shelf.tins.findIndex((t, x) => !ord.shelf.want.includes(x)); slotEl(i).click(); return true; },
    jump(i) { if (R) { R.i = i; nextOrder(); } },
    show() { if (R && R.mode !== "slow") { R.i = 8; finishRun(); save(); closingTime(); } },
    save: S,
  };
})();
