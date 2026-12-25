/* Spot of Tea: a cozy spot-the-difference in Rosie's tea shop. No timer to beat, no lives, no hint counts.
   The shop and the puzzles are made in scene.js, Rosie in rosie.js, the win show in win.js, sounds in sound.js.
   The visiting friend comes from the Dress-Up Closet (../dress-up/js/visit.js) in their saved outfit; friends.js holds
   baked stand-ins for a first visit with no internet. Lenteja is the game's home friend: she visits the very first
   shop and every Daily in her tea-shop best (a strawberry hat and a flower neckerchief), and like anyone else after that. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = window.TEA_SCENE, R = window.TEA_ROSIE, SND = window.SND;
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);
  const NS = "http://www.w3.org/2000/svg";
  const DIFFS = ["easy", "medium", "hard"], LABEL = { easy: "Easy", medium: "Medium", hard: "Hard", daily: "Daily" };
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

  // ---------- the save (one key, prefix "spotoftea.") ----------
  const KEY = "spotoftea.v1", ID = /^[a-z][a-z0-9-]{0,23}$/;
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!isObj(s)) s = {};
    const num = (v) => (typeof v === "number" && isFinite(v) && v >= 0 ? v : 0);
    const out = { v: 1, sound: s.sound !== false, seenHelp: !!s.seenHelp, count: Math.floor(num(s.count)), best: {}, daily: null, last: null, cur: null };
    if (isObj(s.best)) for (const k of DIFFS.concat("daily")) if (num(s.best[k]) > 0) out.best[k] = num(s.best[k]);
    if (isObj(s.daily) && typeof s.daily.date === "string") out.daily = { date: s.daily.date.slice(0, 10), ms: num(s.daily.ms) };
    if (typeof s.last === "string" && ID.test(s.last)) out.last = s.last;
    const c = s.cur;
    if (isObj(c) && (c.mode === "daily" || c.mode === "endless") && DIFFS.includes(c.diff) && typeof c.seed === "string" && c.seed.length < 60 && Array.isArray(c.found))
      out.cur = { mode: c.mode, diff: c.diff, seed: c.seed, found: c.found.filter((x) => typeof x === "string" && ID.test(x)).slice(0, 12), ms: num(c.ms),
        friend: typeof c.friend === "string" && ID.test(c.friend) ? c.friend : "lenteja", home: !!c.home };
    return out;
  }
  const S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on without saving */ } };
  SND.set(S.sound);
  window.HOUSE_KIT && HOUSE_KIT.tapSound(() => SND.tap());

  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const fmt = (ms) => { const s = Math.max(1, Math.round(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  // ---------- friends from the closet ----------
  const HOME = { id: "lenteja", wear: { head: "strawberry", neck: "flower-red", hand: "none" } };
  const NAMES = { lenteja: "Lenteja", capy: "Capy", hazel: "Hazel", leelee: "Leelee" };
  let V = null, cast = Object.keys(NAMES);
  // the closet always draws the saved outfit, so draw with ours swapped in for a moment, then put the save back as it was
  function drawWith(id, entry) {
    let raw = null;
    try {
      raw = localStorage.getItem("cozy.wardrobe"); let w = null; try { w = JSON.parse(raw); } catch (e) { w = null; }
      if (!isObj(w)) w = { v: 2 };
      w[id] = entry(isObj(w[id]) ? w[id] : {}); localStorage.setItem("cozy.wardrobe", JSON.stringify(w));
      return V.drawFriend(id);
    } catch (e) { return null; }
    finally { try { if (raw !== null) localStorage.setItem("cozy.wardrobe", raw); else localStorage.removeItem("cozy.wardrobe"); } catch (e) { /* private mode */ } }
  }
  // a visitor keeps their closet outfit but comes with empty paws, so nothing they carry can hide part of the shop
  function friendSvg(id, home) {
    const baked = window.FRIEND_ART || {};
    if (V) { const s = home ? drawWith(HOME.id, () => HOME.wear) : drawWith(id, (mine) => Object.assign({}, mine, { hand: "none" })); if (s) return s; }
    return baked[home ? "home" : id] || baked.home || "";
  }
  const nameOf = (id) => NAMES[id] || "A friend";
  const closet = new Promise((res) => {
    const s = document.createElement("script"); s.async = true; s.src = "../dress-up/js/visit.js";
    s.onload = () => {
      const v = window.COZY_VISIT; if (!v || !v.ready) return res(false);
      v.ready.then(() => {
        const list = (v.friends() || []).filter((f) => f && ID.test(f.id) && f.name && f.id !== "rosie");
        if (!list.length) return res(false);
        V = v; cast = list.map((f) => f.id); for (const f of list) NAMES[f.id] = f.name;
        res(true);
      }, () => res(false));
    };
    s.onerror = () => res(false);
    document.head.appendChild(s);
  });
  const closetSoon = () => Promise.race([closet, new Promise((r) => setTimeout(() => r(false), 2500))]);

  // ---------- small drawings ----------
  const cupSvg = (o) => `<svg viewBox="-30 -36 60 60" aria-hidden="true">${R.cupInner(o)}</svg>`;
  $("orn").innerHTML = cupSvg({ steam: true });
  $("favicon").href = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -36 60 60">${R.cupInner({ steam: true })}</svg>`);
  $("face").innerHTML = R.face(); $("helloFace").innerHTML = R.face();
  // the wallpaper: calm matcha with sparse tea-leaf sprigs (a flat pattern, drawn once)
  (function wall() {
    let w = `<svg xmlns="http://www.w3.org/2000/svg" width="336" height="232" viewBox="0 0 336 232"><rect width="336" height="232" fill="#dcebc6"/>`;
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
      const x = 28 + k * 84 + (r % 2 ? 42 : 0), y = 20 + r * 58, a = ((r * 37 + k * 53) % 40) - 20;
      w += `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0,0 C-9,-3 -13,-11 -11,-17 C-4,-15 0,-8 0,0 Z M0,0 C9,-3 13,-11 11,-17 C4,-15 0,-8 0,0 Z" fill="#cfe2b5"/></g>`;
    }
    document.body.style.backgroundImage = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(w + "</svg>")}")`;
  })();

  // ---------- the menu ----------
  let G = null;   // the puzzle on screen: { puz, mode, diff, seed, friend, home, found:Set, hits, ms, t0, won }
  function drawHero() {
    const p = T.make("welcome-in", "easy");
    $("heroPic").innerHTML = T.svg(p, "was", { friend: friendSvg(HOME.id, true) });
    const cup = $("heroPic").querySelector('.it[data-id="teacup"]');
    if (cup) cup.innerHTML = `<g transform="translate(220 213)"><g transform="scale(.7)">${R.cupInner({ steam: true, tea: true })}</g></g>`;
  }
  function drawMenu() {
    const t = today(), d = new Date();
    $("contBtn").hidden = !S.cur;
    const doneToday = !!S.daily && S.daily.date === t;
    $("dailySub").textContent = d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }) + (doneToday ? "" : " · 7 things to tidy");
    $("dailyDone").hidden = !doneToday;
    if (doneToday) $("dailyDone").textContent = "Tidied in " + fmt(S.daily.ms);
    $("sizes").innerHTML = DIFFS.map((k) => `<button class="size" data-diff="${k}"><b>${LABEL[k]}</b><small>${T.SIZES[k]} things</small><span class="best">${S.best[k] ? "Best " + fmt(S.best[k]) : ""}</span></button>`).join("");
    $("helloSay").textContent = S.cur ? "Welcome back! The shop's still in a bit of a muddle." : S.count ? "Hello again! Lenteja's having a cup. Fancy tidying a shop?" : "Welcome in! Somebody's muddled my tea shop. Will you help me tidy up?";
  }
  function showMenu() {
    pause(); TEA_WIN.reset(); hideCard();
    document.body.classList.remove("playing");
    $("game").hidden = true; $("menu").hidden = false; G = null;
    drawMenu(); window.scrollTo(0, 0);
  }

  // ---------- a puzzle ----------
  // Rosie's line. A short phone has room for two short rows, so every line has a short form too
  const say = (t, short) => { $("say").textContent = short && window.innerHeight < 700 ? short : t; };
  function pickFriend(puz, mode) {
    if (mode === "daily" || S.count === 0) return { friend: HOME.id, home: true };
    let i = Math.floor(puz.friendRoll * cast.length) % cast.length;
    if (cast[i] === S.last && cast.length > 1) i = (i + 1) % cast.length;
    return { friend: cast[i], home: false };
  }
  async function start(mode, diff, seed, resume) {
    await closetSoon();
    const puz = T.make(seed, diff);
    const who = resume ? { friend: resume.friend, home: resume.home } : pickFriend(puz, mode);
    if (!V && !(window.FRIEND_ART || {})[who.friend]) { who.friend = HOME.id; who.home = true; }
    const known = new Set(puz.changes.map((c) => c.id));
    G = { puz, mode, diff, seed, friend: who.friend, home: who.home, found: new Set(resume ? resume.found.filter((id) => known.has(id)) : []), hits: {}, ms: resume ? resume.ms : 0, t0: 0, won: false, hintId: null, wrongs: 0 };
    for (const c of puz.changes) G.hits[c.id] = T.hit(puz, c);
    S.cur = { mode, diff, seed, found: [...G.found], ms: G.ms, friend: G.friend, home: G.home }; save();
    TEA_WIN.reset(); hideCard();
    $("menu").hidden = true; $("game").hidden = false; document.body.classList.add("playing");
    render(); fit(); resumeClock(); idle();
    const left = puz.n - G.found.size;
    say(resume ? `Welcome back! ${cap(WORDS[left])} more to tidy.` : `${nameOf(G.friend)} popped in for tea, and now my shop's in a muddle! Tap what changed.`, resume ? "" : "My shop's in a muddle! Tap what changed.");
    if (!resume) SND.chime();
    window.scrollTo(0, 0);
  }
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  function render() {
    const fr = friendSvg(G.friend, G.home);
    $("picA").innerHTML = T.svg(G.puz, "was", { friend: fr });
    $("picB").innerHTML = T.svg(G.puz, "now", { friend: fr, found: G.found });
    $("picA").classList.add("play"); $("picB").classList.add("play"); $("hintBtn").disabled = false;
    for (const id of G.found) ring(id, false);
    $("tabB").classList.remove("done"); $("tabB").innerHTML = `<b>Now</b><span>tap what changed</span>`;
    $("kind").textContent = G.mode === "daily" ? "Daily" : LABEL[G.diff];
    pips();
  }
  function pips() {
    const n = G.puz.n, f = G.found.size;
    $("pips").innerHTML = Array.from({ length: n }, (_, i) => `<svg viewBox="-30 -36 60 60">${i < f ? R.cupInner({ steam: true }) : R.cupGhost()}</svg>`).join("");
    $("pips").setAttribute("aria-label", `${f} of ${n} tidy`);
  }
  const fxOf = (pic) => pic.querySelector("svg.scene .fx");
  const addG = (parent, html, cls) => { const g = document.createElementNS(NS, "g"); if (cls) g.setAttribute("class", cls); g.innerHTML = html; parent.appendChild(g); return g; };
  // the found ring: the item's own box plus 4, so it never covers a neighbour that is still to find
  function ring(id, pop) {
    const h = G.hits[id], rx = (h.x1 - h.x0) / 2 + 4, ry = (h.y1 - h.y0) / 2 + 4;
    const html = `<rect x="${h.cx - rx}" y="${h.cy - ry}" width="${rx * 2}" height="${ry * 2}" rx="${Math.min(rx, ry, 13)}" fill="none" stroke="#7a4e32" stroke-width="5"/>` +
      `<rect x="${h.cx - rx}" y="${h.cy - ry}" width="${rx * 2}" height="${ry * 2}" rx="${Math.min(rx, ry, 13)}" fill="none" stroke="#9bd583" stroke-width="2.2"/>` +
      `<g transform="translate(${Math.min(T.W - 9, h.cx + rx - 2)} ${Math.min(T.H - 9, h.cy + ry - 2)})"><circle r="7.5" fill="#fffaf3" stroke="#7a4e32" stroke-width="2"/><path d="M-3.6,.4 l2.6,2.8 l4.8,-5.6" fill="none" stroke="#5aa84f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    for (const pic of [$("picA"), $("picB")]) addG(fxOf(pic), html, "ring" + (pop ? "" : " still")).dataset.ring = id;
  }
  // a cloud poof that stays inside the found item's ring and is gone in 0.6 s
  function poof(pic, h) {
    if (reduced()) return;
    const { cloud, sparkle } = T.art, w = Math.min(16, (h.x1 - h.x0) / 2 - 4), hh = Math.min(12, (h.y1 - h.y0) / 2 - 4);
    const g = addG(fxOf(pic), cloud(h.cx - w * 0.5, h.cy + hh * 0.4, 0.6, 1.5) + cloud(h.cx + w * 0.55, h.cy - hh * 0.2, 0.5, 1.5) + cloud(h.cx - w * 0.1, h.cy - hh * 0.7, 0.42, 1.5) + sparkle(h.cx + w * 0.7, h.cy - hh, 4.5) + sparkle(h.cx - w * 0.8, h.cy - hh * 0.5, 3.6, "#ffb0c0"));
    g.style.transformBox = "fill-box"; g.style.transformOrigin = "50% 50%";
    const a = g.animate([{ transform: "scale(.5)", opacity: 1 }, { transform: "scale(1)", opacity: 1, offset: 0.55 }, { transform: "scale(1.12)", opacity: 0 }], { duration: 600, easing: "ease-out", fill: "both" });
    a.onfinish = a.oncancel = () => g.remove();
  }

  function onTap(e, pic) {
    if (!G || G.won || (e.button && e.button !== 0)) return;
    const r = pic.querySelector("svg.scene").getBoundingClientRect(), k = r.width / T.W;
    const x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, minHalf = 22 / k;
    let best = null, bd = 1e9, onFound = false;
    for (const ch of G.puz.changes) {
      const h = G.hits[ch.id], hw = Math.max((h.x1 - h.x0) / 2 + 4, minHalf), hh = Math.max((h.y1 - h.y0) / 2 + 4, minHalf);   // every target is at least 44px
      if (Math.abs(x - h.cx) > hw || Math.abs(y - h.cy) > hh) continue;
      if (G.found.has(ch.id)) { onFound = true; continue; }
      const d = Math.hypot(x - h.cx, y - h.cy); if (d < bd) { bd = d; best = ch; }   // the nearest one still to find wins the tap
    }
    idle();
    if (best) found(best);
    else if (!onFound) wrong(pic);
  }
  function found(ch) {
    if (G.found.has(ch.id)) return;
    G.found.add(ch.id); clearHint();
    const g = $("picB").querySelector(`.it[data-id="${ch.id}"]`);
    if (g) { g.innerHTML = T.itemSvg(T.state(G.puz, ch.id, "was")); g.classList.remove("pop"); void g.getBBox(); g.classList.add("pop"); }
    ring(ch.id, true); poof($("picB"), G.hits[ch.id]);
    SND.found(G.found.size - 1);
    pips();
    const left = G.puz.n - G.found.size;
    S.cur.found = [...G.found]; S.cur.ms = elapsed(); save();
    if (left === 0) return win();
    say(`${ch.say} ${left === 1 ? "Just one more to tidy." : cap(WORDS[left]) + " more to tidy."}`, ch.say);
  }
  const OOPS = ["Hmm, that looks the same to me. Have another look!", "Not that one. No rush at all.", "That one's just as it was."], OOPS_S = ["Hmm, that looks the same to me."];
  function wrong(pic) {
    SND.tok();   // no buzz: a wrong tap costs nothing
    if (!reduced()) { pic.classList.remove("shake"); void pic.offsetWidth; pic.classList.add("shake"); }
    G.wrongs++;
    if (G.wrongs % 3 === 1) { const i = Math.floor(G.wrongs / 3) % OOPS.length; say(OOPS[i], OOPS_S[i] || OOPS[i]); }
  }

  // ---------- hints: Rosie leans and puffs a little steam over one changed thing. Free, and never counted ----------
  let hintT = 0;
  function clearHint() {
    clearTimeout(hintT);
    document.querySelectorAll(".scene .hintfx").forEach((n) => n.remove());
    document.querySelectorAll(".scene .rosie").forEach((n) => n.classList.remove("lean-l", "lean-r"));
  }
  function hint() {
    if (!G || G.won) return;
    const un = G.puz.changes.filter((c) => !G.found.has(c.id)); if (!un.length) return;
    const ch = un.find((c) => c.id === G.hintId) || un[Math.floor(Math.random() * un.length)];
    G.hintId = ch.id; clearHint(); idle();
    const h = G.hits[ch.id], { cloud, sparkle } = T.art, sx = 141, sy = 88;   // her spout tip
    const tx = h.cx, ty = Math.max(12, h.y0 - 7);
    let s = "";
    [[0.3, 0.3], [0.55, 0.4], [0.78, 0.5]].forEach(([t, k]) => { s += cloud(sx + (tx - sx) * t, sy + (ty - sy) * t - 10 * Math.sin(Math.PI * t), k, 1.4); });
    s += `<g class="puff">${cloud(tx, ty, 0.95, 1.8)}${sparkle(Math.min(T.W - 8, tx + 17), Math.max(7, ty - 9), 4.5)}</g>`;
    const g = addG(fxOf($("picB")), s, "hintfx"); g.style.pointerEvents = "none";
    $("picB").querySelector(".rosie").classList.add(tx < 190 ? "lean-l" : "lean-r");
    SND.hint();
    say(`Psst! Something's different ${ch.region}. See my little puff of steam?`, `Psst! Look ${ch.region}.`);
    hintT = setTimeout(clearHint, 5200);
  }
  // a kind nudge after a long quiet spell
  let idleT = 0;
  function idle() {
    clearTimeout(idleT);
    idleT = setTimeout(() => {
      if (!G || G.won || document.hidden) return;
      const un = G.puz.changes.filter((c) => !G.found.has(c.id)); if (!un.length) return;
      const where = un[Math.floor(Math.random() * un.length)].region; say(`No rush at all. Maybe have a look ${where}.`, `No rush. Maybe look ${where}.`);
    }, 32000);
  }

  // ---------- the clock: only ever a read-out on the win card ----------
  const elapsed = () => (G ? G.ms + (G.t0 ? performance.now() - G.t0 : 0) : 0);
  function pause() { if (G && G.t0) { G.ms = elapsed(); G.t0 = 0; if (S.cur && !G.won) { S.cur.ms = G.ms; save(); } } clearTimeout(idleT); }
  function resumeClock() { if (G && !G.won && !G.t0) G.t0 = performance.now(); }
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); else if (G && !$("game").hidden) resumeClock(); });
  window.addEventListener("pagehide", pause);

  // ---------- the win ----------
  function win() {
    const ms = elapsed(); G.t0 = 0; G.ms = ms; G.won = true; clearHint(); clearTimeout(idleT);
    const key = G.mode === "daily" ? "daily" : G.diff, old = S.best[key] || 0;
    G.newBest = !old || ms < old; if (G.newBest) S.best[key] = Math.round(ms);
    S.count++; S.last = G.friend; S.cur = null;   // saved as solved straight away: coming back always offers a fresh puzzle
    if (G.mode === "daily") S.daily = { date: G.seed, ms: Math.round(ms) };
    save();
    $("tabB").classList.add("done"); $("tabB").innerHTML = "<b>All tidy!</b>";
    $("picA").classList.remove("play"); $("picB").classList.remove("play"); $("hintBtn").disabled = true;
    say(`All tidy! Thank you. Tea for ${nameOf(G.friend)}, and a cup for you.`, `All tidy! Tea for ${nameOf(G.friend)}.`);
    TEA_WIN.play({ pics: $("pics"), wrapA: $("wrapA"), wrapB: $("wrapB"), pic: $("picB"), n: G.puz.n, side: $("pics").classList.contains("side"), host: $("winHost"), chip: $("skipChip"), done: showCard });
  }
  function showCard() {
    if (!G || !G.won) return;
    $("endArt").innerHTML = R.pot("tada", { noSteam: true, noShadow: true, vb: "-14 22 228 228" });
    $("endTitle").textContent = "All tidy!";
    const best = S.best[G.mode === "daily" ? "daily" : G.diff];
    $("endSub").textContent = (G.mode === "daily" ? "Today's shop, tidied in " : "Tidied in ") + fmt(G.ms) + (G.newBest || !best ? "." : ". Your best is " + fmt(best) + ".");
    $("miniNext").hidden = true; $("endCard").hidden = false;
    $("nextBtn").focus({ preventScroll: true });
  }
  function hideCard() { $("endCard").hidden = true; $("miniNext").hidden = true; }
  const freshSeed = () => Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36);
  function next() { const d = G && G.mode === "endless" ? G.diff : "medium"; SND.pick(); start("endless", d, freshSeed()); }

  // ---------- fitting the two pictures to the screen ----------
  // stacked on a phone; side by side when that makes them bigger (a phone held sideways, an iPad)
  function fit() {
    const g = $("game"); if (g.hidden) return;
    const pics = $("pics"), tab = pics.querySelector(".tab"), th = (tab ? tab.offsetHeight : 24) - 3;
    const w = pics.clientWidth, h = pics.clientHeight, ar = T.W / T.H, gapV = parseFloat(getComputedStyle(pics).rowGap) || 8;
    const stacked = Math.min(w, ((h - gapV - 2 * th - 10) / 2) * ar), side = Math.min((w - 14) / 2, (h - th - 8) * ar);
    const useSide = side > stacked * 1.06;
    pics.classList.toggle("side", useSide);
    g.style.setProperty("--pw", Math.max(170, Math.min(700, Math.floor(useSide ? side : stacked))) + "px");
  }
  // turning the phone in the middle of the win show jumps to its last picture, so nothing is left half-way
  let fitT = 0, lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    const turned = Math.abs(window.innerWidth - lastW) > 40; lastW = window.innerWidth;
    if (turned && TEA_WIN.playing) TEA_WIN.skip();
    if (!TEA_WIN.playing) fit();
    clearTimeout(fitT); fitT = setTimeout(() => { if (!TEA_WIN.playing) fit(); }, 120);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  // ---------- buttons ----------
  for (const id of ["picA", "picB"]) $(id).addEventListener("pointerdown", (e) => onTap(e, $(id)));
  $("hintBtn").addEventListener("click", hint);
  $("menuBtn").addEventListener("click", showMenu);
  $("contBtn").addEventListener("click", () => { const c = S.cur; if (c) { SND.pick(); start(c.mode, c.diff, c.seed, c); } });
  $("dailyBtn").addEventListener("click", () => {
    const t = today(), c = S.cur; SND.pick();
    if (c && c.mode === "daily" && c.seed === t) start(c.mode, c.diff, c.seed, c); else start("daily", "medium", t);
  });
  $("sizes").addEventListener("click", (e) => { const b = e.target.closest(".size"); if (b) { SND.pick(); start("endless", b.dataset.diff, freshSeed()); } });
  $("nextBtn").addEventListener("click", next);
  $("miniNext").addEventListener("click", next);
  $("admireBtn").addEventListener("click", () => { $("endCard").hidden = true; $("miniNext").hidden = false; say("All tidy!"); });
  $("arcadeBtn").href = (window.HOUSE_KIT && HOUSE_KIT.ARCADE) || "../arcade/";

  // how to play: two tiny shelves; one tin changed colour, a tap puts it right. Reduced motion shows the last step.
  function drawHow() {
    const tin = (x, c) => T.itemSvg({ part: "tin", x, y: 52, v: { c, m: "leaf" } });
    const shelf = `<rect x="6" y="52" width="108" height="6" rx="3" fill="#f3cf9a" stroke="#7a4e32" stroke-width="2"/>`;
    const one = (label, extra) => `<div class="hw"><svg viewBox="0 0 120 66">${shelf}${tin(36, "sage")}${extra}</svg>${label}</div>`;
    $("how").innerHTML = one("How it was", tin(84, "sky")) +
      one("Now", `<g class="h-right">${tin(84, "sky")}</g><g class="h-wrong">${tin(84, "coral")}</g>` +
        `<g class="h-ring"><rect x="63" y="11" width="42" height="45" rx="11" fill="none" stroke="#7a4e32" stroke-width="4.4"/><rect x="63" y="11" width="42" height="45" rx="11" fill="none" stroke="#9bd583" stroke-width="2"/></g>` +
        `<circle class="h-tap" cx="84" cy="34" r="11" fill="#fffaf3" fill-opacity=".7" stroke="#7a4e32" stroke-width="2.4"/>`);
  }
  function openHelp() { drawHow(); $("help").showModal(); $("help").scrollTop = 0; }
  $("helpBtn").addEventListener("click", openHelp);
  $("help").addEventListener("click", () => $("help").close());
  $("help").addEventListener("close", () => { if (!S.seenHelp) { S.seenHelp = true; save(); } });
  $("setBtn").addEventListener("click", () => { $("optSound").checked = S.sound; $("settings").showModal(); $("settings").scrollTop = 0; });
  $("settings").addEventListener("click", (e) => { if (e.target === $("settings")) $("settings").close(); });
  $("optSound").addEventListener("change", () => { S.sound = $("optSound").checked; SND.set(S.sound); save(); if (S.sound) SND.tap(); });

  // ---------- go ----------
  drawHero(); drawMenu();
  closet.then((ok) => { if (ok) { drawHero(); if (G && !G.won) render(); } });
  if (!S.seenHelp) setTimeout(() => { if (!S.seenHelp && !$("help").open) openHelp(); }, 400);

  // test hooks (the smoke robot's forced win, and the click-through scripts)
  window.__tea = {
    get state() { return G ? { mode: G.mode, diff: G.diff, seed: G.seed, n: G.puz.n, found: [...G.found], won: G.won, friend: G.friend, home: G.home, ceiling: G.puz.ceiling, changes: G.puz.changes.map((c) => ({ id: c.id, kind: c.kind })) } : null; },
    save: S, start, hint, showMenu,
    // where to tap for each change still to find, in page pixels, in the given picture ("A" or "B")
    spots(which = "B") { const r = $("pic" + which).querySelector("svg.scene").getBoundingClientRect(), k = r.width / T.W; return G.puz.changes.filter((c) => !G.found.has(c.id)).map((c) => { const h = G.hits[c.id]; return { id: c.id, x: r.left + h.cx * k, y: r.top + h.cy * k, w: (h.x1 - h.x0) * k, h: (h.y1 - h.y0) * k }; }); },
    solveIt(leave = 0) { if (!G) return; const un = G.puz.changes.filter((c) => !G.found.has(c.id)); for (const c of un.slice(0, Math.max(0, un.length - leave))) found(c); },
    async demo(diff = "medium", seed = "demo") { await start("endless", diff, seed); this.solveIt(); },
  };
})();
