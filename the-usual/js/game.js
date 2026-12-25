/* The tea counter: screens, saving and the game loop. The rules and the shelf maker are in shop.js, the drawings in
   art.js, the sounds in sound.js, the friends (from the Dress-Up Closet) in friends.js, and the game's name in name.js.
   One order goes: pick (find the tin) -> brew (it scoops itself) -> pour (tap the kettle) -> steep (the ring) ->
   ready (the cup goes over by itself, or sooner on a tap) -> serve. Nothing is timed and nothing can be lost. */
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
  $("bookIc").innerHTML = ART.book();
  $("dayIc").innerHTML = ART.kettle();
  document.querySelectorAll("#steps li").forEach((li) => { li.querySelector(".st-ic").innerHTML = ART.STEP[li.dataset.step]; });
  $("how").innerHTML = `<div class="h-step a1">${ART.tin(REG.capy.tin)}<span>find the tin</span></div><i class="h-arrow"></i><div class="h-step">${ART.kettle()}<span>pour</span></div><i class="h-arrow"></i><div class="h-step">${liquid(ART.cup(ART.LID.blue), REG.capy.cup)}<span>serve</span></div>`;
  function liquid(cupSvg, col) { return cupSvg.replace('class="c-liq" cx="0" cy="-26.6" rx="15.4" ry="4.6" fill="#fffdf8"', `class="c-liq" cx="0" cy="-26.6" rx="15.4" ry="4.6" fill="${col}"`); }
  function drawRosie() {
    const svg = PALS.rosie();
    $("rosie").innerHTML = svg; $("menuRosie").innerHTML = PALS.rosie();
    $("endArt").innerHTML = PALS.rosie().replace(/(<svg\b[^>]*?\sviewBox=")[^"]*"/, '$1-2 48 204 204"');   // her face, in the closet's own head circle
  }
  drawRosie();
  PALS.ready.then(() => { drawRosie(); if (!$("menu").hidden) renderMenu(); });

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
  let found = [], landed = [], scooped = [], pourQueued = false, serveQueued = false, serveTimer = 0;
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
  const SHELF_H = 276, COUNTER_H = 119;
  let k = 1;
  function fit() {
    const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
    const land = w >= 600 && w > h * 1.25;
    const W = land ? 770 : 390, minH = land ? COUNTER_H + 40 + 166 : SHELF_H + COUNTER_H + 40 + 166;
    k = Math.min((w - (land ? 8 : 0)) / W, h / minH, 1.6);
    const H = Math.min(h / k, minH + 16 + 70), extra = H - minH;
    const front = 40 + Math.min(16, extra), floorH = 166 + Math.min(70, Math.max(0, extra - 16));
    const floorTop = H - floorH, frontTop = floorTop - front, counterTop = frontTop - COUNTER_H, x0 = land ? 380 : 0;
    stage.classList.toggle("land", land);
    stage.style.width = W + "px"; stage.style.height = H + "px";
    stage.style.setProperty("--k", k.toFixed(4)); stage.style.setProperty("--W", W);
    const put = (el, x, y, hh) => { el.style.left = x == null ? "" : x + "px"; el.style.top = y + "px"; if (hh != null) el.style.height = hh + "px"; };
    put($("shelf"), land ? 6 : 14, land ? H - SHELF_H - 12 : counterTop - SHELF_H);
    put($("counter"), x0, counterTop);
    put($("front"), x0, frontTop, front); put($("floor"), x0, floorTop, floorH);
    put(stage.querySelector(".bg-floor"), null, floorTop); put(stage.querySelector(".bg-front"), null, frontTop, front + 2);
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
  const slots = $("slots"), tray = $("tray"), kettle = $("kettle"), cupBtn = $("cupBtn"), pal = $("pal"), ring = $("ring");
  const ASK = ["The usual, please!", "My usual, please!", "The usual! You know the one.", "My favourite tin, please!", "The usual, Rosie!"];
  const ASK2 = (n) => rnd([`One for me, one for ${n}!`, `The usual, and ${n}'s too!`, `Mine, and one for ${n}!`]);
  const NOPE = ["Hmm, not quite!", "Not that one, I think!", "Close! Have another look.", "Ooh, nearly. Not that one."];
  const YES = ["That's the one!", "Yes! That one!", "You found it!"];
  const THANKS = ["Ahh, lovely!", "Just right. Thank you!", "Mmm, cozy!", "A perfect cup!", "Thank you, Rosie!", "That hits the spot!"];
  let lineBase = "", lineN = 0;
  function say(text, ms) {
    const n = ++lineN; $("line").textContent = text;
    if (ms) setTimeout(() => { if (n === lineN) $("line").textContent = lineBase; }, ms); else lineBase = text;
  }
  function setSteps(now) {   // now: "scoop" | "pour" | "steep" | "done"
    const order = ["scoop", "pour", "steep"], at = now === "done" ? 3 : order.indexOf(now);
    document.querySelectorAll("#steps li").forEach((li, i) => { li.classList.toggle("done", i < at); li.classList.toggle("now", i === at); });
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
    ring.classList.remove("on", "done"); cupBtn.classList.remove("ready"); kettle.classList.remove("next", "tip", "sing");
    document.querySelectorAll("#floor .served-cup, #floor .pop-ic").forEach((e) => e.remove());
  }
  function nextOrder() {
    const tok = ++token;
    const p = planAt(R, R.i), friend = friendAt(R, R.i);
    ord = SHOP.order({ friend, level: p.level, two: p.two && PALS.pool().length > 1, seed: R.seed + ":" + R.i });
    const two = ord.targets.length === 2;
    found = ord.targets.map(() => false); landed = found.slice(); scooped = found.slice(); pourQueued = serveQueued = false;
    resetTray(two);
    ord.targets.forEach((t, j) => { $("cup" + j).innerHTML = ART.cup(ART.LID[t.lid]); });
    renderShelf(ord.shelf.tins, ord.shelf.cols, true);
    renderPips(); setSteps("scoop");
    $("who").textContent = PALS.name(friend);
    $("want").innerHTML = two ? ART.tinPair(ord.targets[0], ord.targets[1]) : ART.tin(ord.targets[0]);
    say(two ? ASK2(PALS.name(ord.plus)) : R.i === 0 ? ASK[0] : rnd(ASK));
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
    if (scooped.every(Boolean)) { phase = "pour"; setSteps("pour"); kettle.classList.add("next"); if (pourQueued) pour(); }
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
  kettle.addEventListener("click", () => {
    if (phase === "pour") pour();
    else if (phase === "brew" && !S.opts.tins) pourQueued = true;
    else if (phase === "pick") say("First, the tin from the shelf.", 1600);
  });
  const STEEP = 1500;
  async function pour() {
    if (phase !== "pour") return;
    const tok = token; phase = "steep";
    kettle.classList.remove("next"); kettle.classList.add("tip"); SND.pour(0.1, 0.6);
    const two = ord.targets.length === 2, cups = ord.targets.map((t, j) => $("cup" + j).querySelector(".cup"));
    $("trayFx").insertAdjacentHTML("beforeend", `<svg class="water" viewBox="0 0 44 30"><path pathLength="100" d="M40,6 C32,2 ${two ? 14 : 18},6 ${two ? 8 : 12},25"/></svg>`); const w = $("trayFx").lastElementChild;
    await wait(RM() ? 80 : 260);
    if (tok !== token) return;
    cups.forEach((c, j) => { c.classList.add("quick"); c.classList.remove("leafy"); c.querySelector(".c-liq").style.fill = ART.mix(REG_CUP(j), "#fffdf8", 0.62); });
    await wait(RM() ? 80 : 480);
    if (tok !== token) return;
    kettle.classList.remove("tip"); w.remove();
    // steeping: the ring goes round once while the tea darkens. No tap, nothing to get wrong.
    setSteps("steep");
    ring.style.setProperty("--steep", STEEP + "ms"); ring.classList.remove("done"); again(ring, "on");
    cups.forEach((c, j) => { c.classList.remove("quick"); void c.getBoundingClientRect(); c.querySelector(".c-liq").style.fill = REG_CUP(j); });
    await wait(STEEP);
    if (tok !== token) return;
    ready();
  }
  const REG_CUP = (j) => { const id = j === 0 ? ord.friend : ord.plus; return (REG[id] && REG[id].cup) || "#cfe08a"; };
  function ready() {
    const tok = token; phase = "ready"; setSteps("done");
    ring.classList.add("done"); ord.targets.forEach((t, j) => again($("cup" + j), "pop"));
    puff($("trayFx"), 80, 6, 0); puff($("trayFx"), 94, 0, 140); if (R.i % 2) puff($("trayFx"), 68, 2, 260);
    SND.done(); cupBtn.classList.add("ready");
    setTimeout(() => ring.classList.remove("on"), 420);
    serveTimer = setTimeout(() => { if (tok === token && phase === "ready") serve(); }, serveQueued ? 260 : 950);
  }
  function quickServe(tok) {
    phase = "ready"; setSteps("done");
    ord.targets.forEach((t, j) => { const c = $("cup" + j).querySelector(".cup"); c.classList.add("quick"); c.querySelector(".c-liq").style.fill = REG_CUP(j); again($("cup" + j), "pop"); });
    SND.done(0.05);
    serveTimer = setTimeout(() => { if (tok === token && phase === "ready") serve(); }, 420);
  }
  const hurry = () => { if (phase === "ready") { clearTimeout(serveTimer); serve(); } else if (phase === "steep") serveQueued = true; };
  cupBtn.addEventListener("click", hurry);
  pal.addEventListener("click", hurry);
  async function serve() {
    if (phase !== "ready") return;
    const tok = token; phase = "serve";
    cupBtn.classList.remove("ready"); SND.slide();
    const floor = $("floor"), flights = [];
    ord.targets.forEach((t, j) => {
      const slot = $("cup" + j), html = slot.innerHTML, from = pt(slot);
      const rest = document.createElement("div"); rest.className = "served-cup" + (j ? " b" : ""); rest.innerHTML = html; rest.style.visibility = "hidden"; floor.appendChild(rest);
      slot.innerHTML = "";
      flights.push(fly(html, from, pt(rest), { cls: "cupf", s0: slot.offsetWidth / 52, s1: 44 / 52, hop: 30, dur: 460 }).then(() => { rest.style.visibility = ""; }));
    });
    await Promise.all(flights);
    if (tok !== token) return;
    again(pal, "sip"); floor.querySelectorAll(".served-cup").forEach((c) => again(c, "sip")); SND.sip(RM() ? 0 : 0.3);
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
    if (closing) return closingTime();
    again(pal, "out");
    await wait(RM() ? 60 : 380);
    if (tok !== token) return;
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
    if (phase === "pour") { say("Tap the kettle to pour.", 2200); return; }
    if (phase === "steep" || phase === "brew") { say("Just a moment...", 1500); return; }
    if (phase === "ready") { say("Tap the cup to hand it over.", 2200); return; }
    if (phase !== "pick") return;
    const j = Math.max(0, found.indexOf(false)), gone = ord.shelf.want.filter((w, x) => found[x]);
    const attr = SHOP.hintAttr(ord.shelf, ord.shelf.want[j], gone), look = LOOK[attr] || LOOK.lid;
    const root = $("want").querySelector(j ? ".pair-b" : ".pair-a") || $("want");
    const part = root.querySelector(look[1]) || root.querySelector(".t-lid");
    say(attr === "bow" && !ord.targets[j].bow ? "No bow on this one." : look[0], 2600);
    if (part && !RM()) again(part, "wig");
  });

  // ---------------- closing time: the long, showy end (tap to skip after 1.2 s) ----------------
  let showTimers = [], skipOK = false, cardAt = 0, showing = false;
  const SHOW_LEN = 14200;
  function clearShow() {
    showTimers.forEach(clearTimeout); showTimers = []; showing = false; skipOK = false;
    document.body.classList.remove("evening"); stage.classList.remove("closing");
    $("pipsWrap").classList.remove("flip"); $("crowd").innerHTML = ""; $("crowd").className = "crowd";
    $("endCard").hidden = true; $("miniNext").hidden = true; $("skip").hidden = true; $("fly").innerHTML = "";
    kettle.classList.remove("sing", "next", "tip"); newPages = [];
  }
  function seatHtml(id, n) {
    const back = n < 4, c = n % 4, x = (back ? 20 : 2) + c * 88, y = back ? 44 : 2;
    return `<div class="seat" data-n="${n}" style="left:${x}px;bottom:${y}px;--i:${n}">${PALS.draw(id).replace("<svg", '<svg class="who-art"')}${liquid(ART.cup(ART.LID[REG[id].tin.lid]), REG[id].cup)}</div>`;
  }
  function closingTime() {
    const tok = ++token, run = R, guests = run.friends.map((id, i) => friendAt(run, i));
    phase = "show"; showing = true; skipOK = false; ord = null;
    const at = (ms, fn) => showTimers.push(setTimeout(() => { if (tok === token && showing) fn(); }, RM() ? Math.min(ms, 1300) : ms));
    resetTray(false);
    stage.classList.add("closing"); $("crowd").innerHTML = "";
    $("cup0").innerHTML = liquid(ART.cup("#ee6a6a"), "#f4a08e");   // Rosie pours one for herself
    const tins = SHOP.display(guests, run.seed);
    // 1. the sign flips to Closed and the wall warms to evening butter
    document.body.classList.add("evening"); $("pipsWrap").classList.add("flip"); SND.bell();
    at(600, () => renderShelf(tins, 4, false));
    // 2. the day's friends file back in, each with their own cup
    guests.forEach((id, n) => at(1400 + n * 600, () => { $("crowd").insertAdjacentHTML("beforeend", seatHtml(id, n)); $("crowd").lastChild.classList.add("in"); SND.seat(n); if (n % 3 === 0) SND.buzz("light"); }));
    // 3. the kettle whistles a little tune, and the cups lift for a toast
    at(6400, () => { kettle.classList.add("sing"); SND.whistle(); [0, 300, 600, 900, 1200, 1500].forEach((d, x) => puff($("puffs"), (x % 2) * 8 - 4, 0, d)); });
    at(8300, () => kettle.classList.remove("sing"));
    at(8400, () => { $("crowd").classList.add("toast"); SND.clink(); SND.clink(0.22); });
    // 4. the steam drifts up as leaves, flowers and stars
    for (let n = 0; n < 34; n++) at(8900 + n * 80, () => mote(n));
    at(9300, () => { $("crowd").classList.remove("toast"); $("crowd").classList.add("sway"); void $("crowd").offsetWidth; $("crowd").classList.add("toast"); });
    // 5. the tins hop in a wave, left to right, lids popping like a keyboard
    [10600, 11700, 12700].forEach((t0, pass) => { for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) at(t0 + c * 200 + r * 66, () => { const el = slotEl(r * 4 + c); if (el) again(el, "hop"); SND.lid(pass === 1 ? 11 - (c * 3 + r) : c * 3 + r); }); });
    at(11700, () => SND.buzz("light")); at(12700, () => SND.buzz("light"));
    at(13500, () => SND.win());
    at(SHOW_LEN, () => endShow(tok, run, guests, tins, false));
    // taps and keys are ignored for the first 1.2 s, so the tap that served the last cup can't skip the show
    showTimers.push(setTimeout(() => { if (tok === token && showing) { skipOK = true; $("skip").hidden = false; } }, 1200));
    skipper = () => endShow(tok, run, guests, tins, true);
  }
  let skipper = null;
  function mote(n) {
    const f = $("floor"), el = document.createElement("span"); el.innerHTML = ART.mote(["leaf", "flower", "star", "heart", "twin"][n % 5]);
    const m = el.firstChild, x = f.offsetLeft + 24 + ((n * 97) % 340), y = f.offsetTop + 20 + ((n * 37) % 70);
    m.style.left = x + "px"; m.style.top = y + "px"; m.style.setProperty("--dx", ((n % 5) - 2) * 14 + "px"); m.style.setProperty("--r", (n % 2 ? 50 : -40) + "deg"); m.style.setProperty("--d", 2.3 + (n % 4) * 0.25 + "s");
    $("fly").appendChild(m); setTimeout(() => m.remove(), 3400);
  }
  function endShow(tok, run, guests, tins, skipped) {
    if (tok !== token || !showing) return;
    showTimers.forEach(clearTimeout); showTimers = []; showing = false; skipOK = false; skipper = null; $("skip").hidden = true;
    if (skipped) { SND.hush(); setTimeout(() => SND.right(0), 140); }
    // the final picture, the same whether it was watched or skipped
    document.body.classList.add("evening"); $("pipsWrap").classList.add("flip"); kettle.classList.remove("sing");
    if (slots.children.length !== 12 || skipped) renderShelf(tins, 4, false);
    if (skipped) slots.querySelectorAll(".slot").forEach((s) => s.classList.remove("in"));
    if ($("crowd").children.length !== guests.length) { $("crowd").innerHTML = guests.map(seatHtml).join(""); }
    $("crowd").querySelectorAll(".seat").forEach((s) => s.classList.remove("in"));
    $("crowd").className = "crowd toast sway"; $("fly").innerHTML = "";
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
        ? `<div class="page"><div class="pics">${ART.tin(r.tin)}${liquid(ART.cup(ART.LID[r.tin.lid]), r.cup)}</div><b>${nm}</b><span class="tea">${esc(r.tea)}</span><span class="q">"${esc(r.says)}"</span></div>`
        : `<div class="page blank"><div class="pics">${ART.cup("#e6dccb")}</div><b>${nm}</b><span class="q">Hasn't had the usual here yet.</span></div>`;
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
