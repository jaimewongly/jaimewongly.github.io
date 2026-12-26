/* Spot of Tea: a cozy spot-the-difference in Rosie's tea shop, after closing time. No timer to beat, no lives, no hint counts.
   The shop and the puzzles are made in scene.js, Rosie in rosie.js, each other place's host in hosts.js, the win show
   in win.js, sounds in sound.js.
   The truffles are Sweet Sleuth's (truffles.js, a copy); the friends in the photo frame and Lenteja on the menu are baked
   from the Dress-Up Closet (friends.js), so the game loads nothing from another game. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const T = window.TEA_SCENE, R = window.TEA_ROSIE, HOST = window.TEA_HOST, SND = window.SND;
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);
  const NS = "http://www.w3.org/2000/svg";
  const DIFFS = ["easy", "medium", "hard"], LABEL = { easy: "Easy", medium: "Medium", hard: "Hard", daily: "Daily" };
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

  // ---------- the save (one key, prefix "spotoftea.") ----------
  // The tea shop keeps the save's first fields (best, cur), so a save from before the scenes plays on as it was. Each
  // other scene has its own best times and its own half-tidied puzzle in places[id]; pick is the scene on the menu.
  const KEY = "spotoftea.v1", ID = /^[a-z][a-z0-9-]{0,23}$/;
  const readCur = (c) => (isObj(c) && (c.mode === "daily" || c.mode === "endless") && DIFFS.includes(c.diff) && typeof c.seed === "string" && c.seed.length < 60 && Array.isArray(c.found)
    ? { mode: c.mode, diff: c.diff, seed: c.seed, found: c.found.filter((x) => typeof x === "string" && ID.test(x)).slice(0, 16), ms: Math.max(0, +c.ms || 0), gen: typeof c.gen === "number" ? c.gen : 1 } : null);
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!isObj(s)) s = {};
    const num = (v) => (typeof v === "number" && isFinite(v) && v >= 0 ? v : 0);
    const out = { v: 1, sound: s.sound !== false, seenHelp: !!s.seenHelp, count: Math.floor(num(s.count)), best: {}, daily: null, last: null, cur: null, pick: "shop", places: {} };
    const bests = (b) => { const o = {}; if (isObj(b)) for (const k of DIFFS.concat("daily")) if (num(b[k]) > 0) o[k] = num(b[k]); return o; };
    out.best = bests(s.best);
    if (typeof s.pick === "string" && T.SCENES[s.pick]) out.pick = s.pick;
    if (isObj(s.places)) for (const id of T.ORDER) if (id !== "shop" && isObj(s.places[id])) out.places[id] = { best: bests(s.places[id].best), cur: readCur(s.places[id].cur) };
    if (isObj(s.daily) && typeof s.daily.date === "string") out.daily = { date: s.daily.date.slice(0, 10), ms: num(s.daily.ms) };
    if (typeof s.last === "string" && ID.test(s.last)) out.last = s.last;
    out.cur = readCur(s.cur);
    return out;
  }
  const S = load();
  // a scene's own corner of the save: the shop's is the save itself
  const slot = (id) => (id === "shop" || !T.SCENES[id] ? S : (S.places[id] = S.places[id] || { best: {}, cur: null }));
  const SC = (id) => T.SCENES[id] || T.SCENES.shop;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on without saving */ } };
  SND.set(S.sound);
  window.HOUSE_KIT && HOUSE_KIT.tapSound(() => SND.tap());

  const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  // the Daily takes the scenes in turn, a new one each day, starting with the tea shop on 2026-12-25
  const dailyScene = (t) => { const [y, m, d] = t.split("-").map(Number), n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 11, 25)) / 864e5); return T.ORDER[((n % T.ORDER.length) + T.ORDER.length) % T.ORDER.length]; };
  const fmt = (ms) => { const s = Math.max(1, Math.round(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  // Nobody visits after hours, so the shop pictures have no friend in them. Lenteja, the game's home friend, sits at
  // the table in the menu's picture only, in her tea-shop best (baked in js/friends.js, like the photo-frame portraits).
  const HOME_ART = (window.TEA_FRIENDS || {}).home || "";

  // ---------- small drawings ----------
  const cupSvg = (o) => `<svg viewBox="-30 -36 60 60" aria-hidden="true">${R.cupInner(o)}</svg>`;
  $("orn").innerHTML = cupSvg({ steam: true });
  $("favicon").href = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -36 60 60">${R.cupInner({ steam: true })}</svg>`);
  // the speech-bubble faces are the host of the place on screen (Rosie in the tea shop)
  const faces = { game: "", hello: "" };
  function setFace(el, id) { if (faces[el] !== id) { faces[el] = id; $(el === "game" ? "face" : "helloFace").innerHTML = HOST.face(id); } }
  // the wallpaper: calm matcha with sparse tea-leaf sprigs (a flat pattern, drawn once)
  (function wall() {
    let w = `<svg xmlns="http://www.w3.org/2000/svg" width="336" height="232" viewBox="0 0 336 232"><rect width="336" height="232" fill="#cdd7b1"/>`;
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
      const x = 28 + k * 84 + (r % 2 ? 42 : 0), y = 20 + r * 58, a = ((r * 37 + k * 53) % 40) - 20;
      w += `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0,0 C-9,-3 -13,-11 -11,-17 C-4,-15 0,-8 0,0 Z M0,0 C9,-3 13,-11 11,-17 C4,-15 0,-8 0,0 Z" fill="#bfcb9f"/></g>`;
    }
    document.body.style.backgroundImage = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(w + "</svg>")}")`;
  })();

  // ---------- the menu ----------
  let G = null;   // the puzzle on screen: { puz, mode, diff, seed, found:Set, hits, ms, t0, won }
  // the menu's picture is the scene picked below it; Lenteja has her cup in the tea shop only
  function drawHero() {
    const id = S.pick, sc = SC(id), p = T.make("welcome-in", "easy", { scene: id });
    $("heroPic").innerHTML = T.svg(p, "was", id === "shop" ? { friend: HOME_ART } : {});
    $("heroPic").setAttribute("aria-label", id === "shop" ? "Rosie's tea shop, with Lenteja having a cup of tea. Tap Rosie, Lenteja, the kettle or the clock." : `${cap(sc.the)}, with ${HOST.name(id)}. Tap ${HOST.name(id)} or anything in it.`);
  }
  // the scene cards: a little picture of each place, the picked one marked
  let thumbs = null;
  function drawPlaces() {
    if (!thumbs) thumbs = T.ORDER.map((id) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(T.svg(T.make("welcome-in", "easy", { scene: id }), "was")));
    const first = !$("places").children.length;
    $("places").innerHTML = T.ORDER.map((id, i) => `<button class="place" data-scene="${id}" aria-pressed="${id === S.pick}"><img src="${thumbs[i]}" alt="" draggable="false"><b>${SC(id).short}</b></button>`).join("");
    if (first) {   // the picked card in view, without scrolling the page
      const row = $("places"), on = row.querySelector('[aria-pressed="true"]');
      if (on) row.scrollLeft = Math.max(0, on.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - on.offsetWidth) / 2);
    }
  }
  // the title plate's tagline names the place: "tidy up the castle hall"; the shop keeps its own words
  function setTag(id) { const t = document.querySelector(".hf-tag"), sc = T.SCENES[id]; if (t) t.textContent = id === "shop" || !sc ? "tidy up Rosie's tea shop" : `tidy up ${sc.tag || sc.the}`; }
  function drawMenu() {
    const t = today(), d = new Date(), me = slot(S.pick), ds = dailyScene(t);
    $("contBtn").hidden = !me.cur;
    const doneToday = !!S.daily && S.daily.date === t;
    const wide = window.innerWidth >= 370;
    $("dailySub").textContent = d.toLocaleDateString(undefined, wide ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" }) + " · " + SC(ds).short;
    $("dailyDone").hidden = !doneToday;
    if (doneToday) $("dailyDone").textContent = "Tidied in " + fmt(S.daily.ms);
    $("sizes").innerHTML = DIFFS.map((k) => `<button class="size" data-diff="${k}"><b>${LABEL[k]}</b><small>${T.SIZES[k]} things</small><span class="best">${me.best[k] ? "Best " + fmt(me.best[k]) : ""}</span></button>`).join("");
    const sc = SC(S.pick);
    $("helloSay").textContent = me.cur ? (S.pick === "shop" ? "Welcome back! The shop's still in a bit of a muddle." : `Welcome back! ${cap(sc.the)} is still in a bit of a muddle.`)
      : S.pick !== "shop" ? (sc.host && sc.host.hello) || `Off to ${sc.the}! Will you help me tidy it up?` : S.count ? "Hello again! Lenteja stayed for a cup. Fancy tidying a shop?" : "Welcome in! Somebody's muddled my tea shop. Will you help me tidy up?";
    setTag(S.pick); setFace("hello", S.pick);
    $("pickLabel").textContent = S.pick === "shop" ? "Any shop you like: they never run out." : `Any ${sc.word || "puzzle"} you like: they never run out.`;
    drawPlaces();
  }
  function showMenu() {
    pause(); TEA_WIN.reset(); hideCard();
    document.body.classList.remove("playing", "rowhead");
    $("game").hidden = true; $("menu").hidden = false; G = null;
    drawMenu(); window.scrollTo(0, 0);
  }

  // ---------- a puzzle ----------
  // the host's line. A short phone has room for two short rows, so every line has a short form too
  const say = (t, short) => { $("say").textContent = pickLine(t, short); };
  const pickLine = (t, short) => (short && window.innerHeight < 700 ? short : t);
  // every line Rosie can say, as [long, short]. Each other place's host has the same set (sc.host.lines, hosts.js),
  // none longer than Rosie's. fit() measures them all so the row keeps one height for the whole board
  const ROSIE_LINES = {
    open: ["Closing time, and my shop's in a muddle! Tap anything that changed.", "My shop's in a muddle! Tap what changed."],
    back: (left) => [`Welcome back! ${cap(WORDS[left])} more to tidy.`, ""],
    more: (left) => (left === 1 ? "Just one more to tidy." : cap(WORDS[left]) + " more to tidy."),
    oops: [["Hmm, that looks the same to me. Have another look!", "Hmm, that looks the same to me."], ["Not that one. No rush at all."], ["That one's just as it was."]],
    hint: (where) => [`Psst! Something's different ${where}. See my little puff of steam?`, `Psst! Look ${where}.`],
    nudge: (where) => [`No rush at all. Maybe have a look ${where}.`, `No rush. Maybe look ${where}.`],
    win: ["All tidy! Thank you. Time for a nice cup of tea.", "All tidy! Time for tea."],
    tidy: ["All tidy!"],
  };
  const HL = () => { const h = G && G.scene !== "shop" && SC(G.scene).host; return (h && h.lines) || ROSIE_LINES; };
  const LINE = {
    open: () => HL().open,
    back: (left) => HL().back(left),
    found: (ch, left) => [`${ch.say} ${HL().more(left)}`, ch.say],
    oops: (i) => { const o = HL().oops[i % HL().oops.length]; return [o[0], o[1] || o[0]]; },
    hint: (where) => HL().hint(where),
    nudge: (where) => HL().nudge(where),
    win: () => HL().win,
    tidy: () => HL().tidy,
  };
  function allLines() {
    const n = G.puz.n, out = [LINE.open(), LINE.win(), LINE.tidy()];
    for (let l = 1; l <= n; l++) out.push(LINE.back(l));
    HL().oops.forEach((_, i) => out.push(LINE.oops(i)));
    for (const ch of G.puz.changes) {
      out.push(LINE.hint(ch.region), LINE.nudge(ch.region));
      for (let l = 1; l < n; l++) out.push(LINE.found(ch, l));
    }
    return out;
  }
  async function start(mode, diff, seed, resume, scene) {
    scene = T.SCENES[scene] ? scene : "shop";
    if (resume && resume.gen !== T.GEN) resume = null;   // saved by an older puzzle maker: the same seed now makes a different muddle, so start it fresh
    const puz = T.make(seed, diff, { scene });
    const known = new Set(puz.changes.map((c) => c.id));
    G = { puz, scene, mode, diff, seed, found: new Set(resume ? resume.found.filter((id) => known.has(id)) : []), hits: {}, ms: resume ? resume.ms : 0, t0: 0, won: false, hintId: null, wrongs: 0 };
    for (const c of puz.changes) G.hits[c.id] = T.hit(puz, c);
    setTag(scene); setFace("game", scene);
    slot(scene).cur = G.cur = { mode, diff, seed, found: [...G.found], ms: G.ms, gen: T.GEN }; save();
    TEA_WIN.reset(); hideCard();
    $("menu").hidden = true; $("game").hidden = false; document.body.classList.add("playing");
    render(); fit(); resumeClock(); idle();
    const left = puz.n - G.found.size;
    say(...(resume ? LINE.back(left) : LINE.open()));
    if (!resume) SND.chime();
    window.scrollTo(0, 0);
  }
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  function render() {
    $("picA").innerHTML = T.svg(G.puz, "was");
    $("picB").innerHTML = T.svg(G.puz, "now", { found: G.found });
    $("picA").classList.add("play"); $("picB").classList.add("play"); $("hintBtn").disabled = false;
    for (const id of G.found) ring(id, false);
    $("tabB").classList.remove("done"); $("tabB").innerHTML = `<b>Now</b><span>tap what changed</span>`;
    $("kind").textContent = G.mode === "daily" ? "Daily" : LABEL[G.diff];
    pips();
  }
  // the cups along the top: one fills for every find, and the newest pops as it fills
  function pips(pop) {
    const n = G.puz.n, f = G.found.size;
    $("pips").innerHTML = Array.from({ length: n }, (_, i) => `<svg viewBox="-30 -36 60 60"${pop && i === f - 1 ? ' class="pop"' : ""}>${i < f ? R.cupInner({ steam: true }) : R.cupGhost()}</svg>`).join("");
    $("pips").setAttribute("aria-label", `${f} of ${n} tidy`);
  }
  const fxOf = (pic) => pic.querySelector("svg.scene .fx");
  const addG = (parent, html, cls) => { const g = document.createElementNS(NS, "g"); if (cls) g.setAttribute("class", cls); g.innerHTML = html; parent.appendChild(g); return g; };
  // the found ring: the item's own box plus 4, so it never covers a neighbour that is still to find
  function ring(id, pop) {
    const h = G.hits[id], rx = (h.x1 - h.x0) / 2 + 4, ry = (h.y1 - h.y0) / 2 + 4;
    const html = `<rect x="${h.cx - rx}" y="${h.cy - ry}" width="${rx * 2}" height="${ry * 2}" rx="${Math.min(rx, ry, 13)}" fill="none" stroke="#7a4e32" stroke-width="5"/>` +
      `<rect x="${h.cx - rx}" y="${h.cy - ry}" width="${rx * 2}" height="${ry * 2}" rx="${Math.min(rx, ry, 13)}" fill="none" stroke="#b9d79b" stroke-width="2.2"/>` +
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
    pips(true);
    const left = G.puz.n - G.found.size;
    G.cur.found = [...G.found]; G.cur.ms = elapsed(); save();
    if (left === 0) return win();
    say(...LINE.found(ch, left));
  }
  function wrong(pic) {
    SND.tok();   // no buzz: a wrong tap costs nothing
    if (!reduced()) {
      pic.classList.remove("shake"); void pic.offsetWidth; pic.classList.add("shake");
      document.querySelectorAll("#pics .scene .rosie").forEach((r) => { r.classList.remove("tilt"); void r.getBBox(); r.classList.add("tilt"); });   // the host tips their head: "hmm?"
    }
    G.wrongs++;
    if (G.wrongs % 3 === 1) { const i = Math.floor(G.wrongs / 3) % HL().oops.length; say(...LINE.oops(i)); }
  }

  // ---------- hints: the host leans and a little puff appears over one changed thing. Free, and never counted ----------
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
    // one puff of steam on the changed thing itself, and nothing in between: a trail could hide another change
    const h = G.hits[ch.id], { cloud, sparkle } = T.art;
    const tx = Math.max(16, Math.min(T.W - 16, h.cx)), ty = Math.max(13, Math.min(h.cy, h.y0 + 12));
    const g = addG(fxOf($("picB")), `<g class="puff">${cloud(tx, ty, 0.95, 1.8)}${sparkle(Math.min(T.W - 8, tx + 17), Math.max(7, ty - 9), 4.5)}</g>`, "hintfx"); g.style.pointerEvents = "none";
    const r0 = SC(G.scene).rosie || T.ROSIE, ro = $("picB").querySelector(".rosie");
    if (ro) ro.classList.add(tx < r0.x + 52.2 ? "lean-l" : "lean-r");
    SND.hint();
    say(...LINE.hint(ch.region));
    hintT = setTimeout(clearHint, 5200);
  }
  // a kind nudge after a long quiet spell
  let idleT = 0;
  function idle() {
    clearTimeout(idleT);
    idleT = setTimeout(() => {
      if (!G || G.won || document.hidden) return;
      const un = G.puz.changes.filter((c) => !G.found.has(c.id)); if (!un.length) return;
      const where = un[Math.floor(Math.random() * un.length)].region; say(...LINE.nudge(where));
    }, 32000);
  }

  // ---------- the clock: only ever a read-out on the win card ----------
  const elapsed = () => (G ? G.ms + (G.t0 ? performance.now() - G.t0 : 0) : 0);
  function pause() { if (G && G.t0) { G.ms = elapsed(); G.t0 = 0; if (G.cur && !G.won) { G.cur.ms = G.ms; save(); } } clearTimeout(idleT); }
  function resumeClock() { if (G && !G.won && !G.t0) G.t0 = performance.now(); }
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); else if (G && !$("game").hidden) resumeClock(); });
  window.addEventListener("pagehide", pause);

  // ---------- the win ----------
  function win() {
    const ms = elapsed(); G.t0 = 0; G.ms = ms; G.won = true; clearHint(); clearTimeout(idleT);
    const me = slot(G.scene), key = G.mode === "daily" ? "daily" : G.diff, old = me.best[key] || 0;
    G.newBest = !old || ms < old; if (G.newBest) me.best[key] = Math.round(ms);
    S.count++; me.cur = null;   // saved as solved straight away: coming back always offers a fresh puzzle
    if (G.mode === "daily") S.daily = { date: G.seed, ms: Math.round(ms) };
    save();
    $("tabB").classList.add("done"); $("tabB").innerHTML = "<b>All tidy!</b>";
    $("picA").classList.remove("play"); $("picB").classList.remove("play"); $("hintBtn").disabled = true;
    say(...LINE.win());
    TEA_WIN.play({ pics: $("pics"), wrapA: $("wrapA"), wrapB: $("wrapB"), pic: $("picB"), n: G.puz.n, side: $("pics").classList.contains("side"), host: $("winHost"), chip: $("skipChip"), done: showCard });
  }
  function showCard() {
    if (!G || !G.won) return;
    $("endArt").innerHTML = HOST.card(G.scene);
    $("endTitle").textContent = "All tidy!";
    const best = slot(G.scene).best[G.mode === "daily" ? "daily" : G.diff];
    $("endSub").textContent = (G.mode === "daily" ? `Today's ${G.scene === "shop" ? "shop" : SC(G.scene).word || "puzzle"}, tidied in ` : "Tidied in ") + fmt(G.ms) + (G.newBest || !best ? "." : ". Your best is " + fmt(best) + ".");
    $("miniNext").hidden = true; $("endCard").hidden = false;
    dock();
    $("nextBtn").focus({ preventScroll: true });
  }
  // The card sits under the tidy shop (beside it on a phone held sideways) and the shop slides up to make room, so the
  // reward stays in view. If there is no room for both, the card goes back to the middle of the screen.
  function dock() {
    const pics = $("pics"), card = $("endCard"), wrap = $("wrapB");
    pics.classList.remove("carded", "carded-side"); wrap.style.transform = ""; card.classList.remove("docked"); card.style.left = card.style.top = "";
    if (card.hidden || !pics.classList.contains("merged")) return;
    const A = pics.getBoundingClientRect(), w0 = wrap.getBoundingClientRect(), c0 = card.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, gap = 12;
    let dx = 0, dy = 0, left, top;
    if (W > H && W >= 560) {   // sideways: shop on the left, card on the right
      const total = w0.width + gap + c0.width; if (total > W - 16) return;
      const x0 = Math.max(8, (W - total) / 2); dx = x0 - w0.left; left = x0 + w0.width + gap; top = Math.max(8, Math.min(H - c0.height - 8, w0.top + (w0.height - c0.height) / 2));
    } else {
      const room = H - A.top - 10; if (w0.height + gap + c0.height > room) return;
      const y0 = A.top + Math.max(0, (room - w0.height - gap - c0.height) / 2); dy = y0 - w0.top; left = (W - c0.width) / 2; top = y0 + w0.height + gap;
    }
    wrap.style.transform = `translate(${dx}px, ${dy}px)`;
    if (!reduced()) wrap.animate([{ transform: "translate(0,0)" }, { transform: `translate(${dx}px, ${dy}px)` }], { duration: 320, easing: "ease-out" });
    card.classList.add("docked"); card.style.left = left + "px"; card.style.top = top + "px";
  }
  function undock() { const wrap = $("wrapB"); wrap.style.transform = ""; $("endCard").classList.remove("docked"); $("endCard").style.left = $("endCard").style.top = ""; }
  function hideCard() { $("endCard").hidden = true; $("miniNext").hidden = true; undock(); }
  const freshSeed = () => Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36);
  function next() { const d = G && G.mode === "endless" ? G.diff : "medium", sc = G ? G.scene : S.pick; SND.pick(); start("endless", d, freshSeed(), null, sc); }

  // ---------- fitting the two pictures to the screen ----------
  // stacked on a phone; side by side when that makes them bigger (a phone held sideways, an iPad)
  // A phone held sideways has no height to spare: the Menu button and the cups sit in the header row, either side of the
  // name plate, and the row they had goes to the pictures.
  function headRow(g) {
    const on = !g.hidden && window.innerHeight <= 480 && window.innerWidth > window.innerHeight;
    document.body.classList.toggle("rowhead", on);
    const btn = $("menuBtn"), pp = $("pips");
    if (!on) { btn.style.left = btn.style.top = pp.style.left = pp.style.top = pp.style.width = ""; return; }
    const r = (sel) => document.querySelector(sel).getBoundingClientRect(), L = r("#helpBtn"), P = r(".hf .hf-plate"), Rr = r("#setBtn");
    const mid = P.top + P.height / 2;
    btn.style.left = Math.round(Math.min(L.right + 10, P.left - btn.offsetWidth - 10)) + "px"; btn.style.top = Math.round(mid - btn.offsetHeight / 2) + "px";
    const x0 = P.right + 12, room = Rr.left - 10 - x0, n = (G && G.puz.n) || 7, size = Math.max(11, Math.min(22, Math.floor((room - (n - 1) * 3) / n)));
    pp.style.left = Math.round(x0) + "px"; pp.style.top = Math.round(mid - size / 2) + "px"; pp.style.width = Math.round(room) + "px";
    pp.style.setProperty("--pip", size + "px");
  }
  // The speech row is as tall as the longest thing the host can say on this board, at this width, from the start. Her lines run
  // from one row to five on a narrow phone; if the row grew and shrank with them, the pictures above it would hop.
  function holdSay() {
    const bot = $("say").parentElement; bot.style.minHeight = "";
    if (!G) return;
    const m = $("say").cloneNode(false); m.removeAttribute("id"); m.removeAttribute("aria-live"); m.setAttribute("aria-hidden", "true");
    m.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;box-sizing:border-box;width:${$("say").offsetWidth}px`;
    $("game").appendChild(m);
    let tall = 0;
    for (const [t, short] of allLines()) { m.textContent = pickLine(t, short); tall = Math.max(tall, m.getBoundingClientRect().height); }
    m.remove();
    bot.style.minHeight = Math.ceil(Math.max(parseFloat(getComputedStyle(bot).minHeight) || 0, tall)) + "px";
  }
  function fit() {
    const g = $("game"); headRow(g); if (g.hidden) return;
    holdSay();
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
    clearTimeout(fitT); fitT = setTimeout(() => { if (!TEA_WIN.playing) { fit(); if (!$("endCard").hidden) dock(); } }, 120);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  // ---------- buttons ----------
  for (const id of ["picA", "picB"]) $(id).addEventListener("pointerdown", (e) => onTap(e, $(id)));
  $("hintBtn").addEventListener("click", hint);
  $("menuBtn").addEventListener("click", showMenu);
  $("contBtn").addEventListener("click", () => { const c = slot(S.pick).cur; if (c) { SND.pick(); start(c.mode, c.diff, c.seed, c, S.pick); } });
  $("dailyBtn").addEventListener("click", () => {
    const t = today(), ds = dailyScene(t), c = slot(ds).cur; SND.pick();
    if (c && c.mode === "daily" && c.seed === t) start(c.mode, c.diff, c.seed, c, ds); else start("daily", "medium", t, null, ds);
  });
  $("sizes").addEventListener("click", (e) => { const b = e.target.closest(".size"); if (b) { SND.pick(); start("endless", b.dataset.diff, freshSeed(), null, S.pick); } });
  $("places").addEventListener("click", (e) => {
    const b = e.target.closest(".place"); if (!b || b.dataset.scene === S.pick) return;
    SND.pick(); S.pick = b.dataset.scene; save(); drawHero(); drawMenu();
  });
  $("nextBtn").addEventListener("click", next);
  $("endMenuBtn").addEventListener("click", showMenu);   // the win card goes back to this game's menu, like the other games
  $("miniNext").addEventListener("click", next);
  $("admireBtn").addEventListener("click", () => { $("endCard").hidden = true; undock(); $("miniNext").hidden = false; say(...LINE.tidy()); });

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

  // the menu's shop is tappable, just for fun: Rosie hops with a plink, Lenteja takes a sip, the clock chimes
  let heroN = 0;
  $("heroPic").addEventListener("click", (e) => {
    const hop = (el, frames, ms) => { if (el && !reduced()) { el.style.transformBox = "fill-box"; el.style.transformOrigin = "50% 100%"; el.animate(frames, { duration: ms, easing: "ease-in-out" }); } };
    const pic = $("heroPic"), at = (sel) => e.target.closest && e.target.closest(sel);
    if (at(".rosie")) { SND.found(heroN++ % 8); hop(pic.querySelector(".rosie"), [{ transform: "translateY(0)" }, { transform: "translateY(-9px)" }, { transform: "translateY(0)" }], 340); }
    else if (at(".friend") || at(".your-cup")) {
      SND.sip(0.12); hop(pic.querySelector(".friend"), [{ transform: "rotate(0deg)" }, { transform: "rotate(-4deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(0deg)" }], 620);
      hop(pic.querySelector(".your-cup"), [{ transform: "translate(0,0) rotate(0deg)" }, { transform: "translate(-22px,-17px) rotate(-22deg)", offset: 0.4 }, { transform: "translate(-22px,-17px) rotate(-22deg)", offset: 0.6 }, { transform: "translate(0,0) rotate(0deg)" }], 760);
    } else if (at('.it[data-id="clock"]')) { SND.clock(0); hop(pic.querySelector('.it[data-id="clock"]'), [{ transform: "rotate(0deg)" }, { transform: "rotate(-2deg)" }, { transform: "rotate(2deg)" }, { transform: "rotate(0deg)" }], 420); }
    else if (S.pick !== "shop" && at(".it")) { SND.found(heroN++ % 8); hop(at(".it"), [{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }], 340); }
    else if (at('.it[data-id="kettle"]')) { SND.whistle(0); hop(pic.querySelector('.it[data-id="kettle"]'), [{ transform: "translateY(0)" }, { transform: "translateY(-5px)" }, { transform: "translateY(0)" }, { transform: "translateY(-5px)" }, { transform: "translateY(0)" }], 700); }
  });

  // ---------- go ----------
  drawHero(); drawMenu();
  if (!S.seenHelp) setTimeout(() => { if (!S.seenHelp && !$("help").open) openHelp(); }, 400);

  // test hooks (the smoke robot's forced win, and the click-through scripts)
  window.__tea = {
    get state() { return G ? { scene: G.scene, mode: G.mode, diff: G.diff, seed: G.seed, n: G.puz.n, found: [...G.found], won: G.won, ceiling: G.puz.ceiling, changes: G.puz.changes.map((c) => ({ id: c.id, kind: c.kind })) } : null; },
    save: S, start, hint, showMenu,
    // where to tap for each change still to find, in page pixels, in the given picture ("A" or "B")
    spots(which = "B") { const r = $("pic" + which).querySelector("svg.scene").getBoundingClientRect(), k = r.width / T.W; return G.puz.changes.filter((c) => !G.found.has(c.id)).map((c) => { const h = G.hits[c.id]; return { id: c.id, x: r.left + h.cx * k, y: r.top + h.cy * k, w: (h.x1 - h.x0) * k, h: (h.y1 - h.y0) * k }; }); },
    solveIt(leave = 0) { if (!G) return; const un = G.puz.changes.filter((c) => !G.found.has(c.id)); for (const c of un.slice(0, Math.max(0, un.length - leave))) found(c); },
    async demo(diff = "medium", seed = "demo", scene = "shop") { await start("endless", diff, seed, null, scene); this.solveIt(); },
    dailyScene,
  };
})();
