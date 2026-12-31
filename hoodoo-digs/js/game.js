/* Hoodoo Digs: the game. The finds and the collection reader are in finds.js, the wall's rules in dig.js, every drawing
   in art.js, the dinosaur win show in wins.js and the sounds (with their buzzes) in sound.js. Endless: pick a site and a
   wall size and dig; there are no levels, no daily and no streaks. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const F = FOSSIL_FINDS, D = FOSSIL_DIG, A = FOSSIL_ART;
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const DINO_NAME = /^(T\. rex|Stegosaurus|Triceratops|Parasaurolophus|Brachiosaurus|Ankylosaurus)/;
  const the = (name) => "the " + (DINO_NAME.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const nameOf = (id) => (F.SPOT[id] || F.FIND[id] || { name: "find" }).name;

  // ---------------- saved things (a damaged save never stops the game) ----------------
  const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(F.KEY) || "null"); } catch (e) { s = null; }
    if (!isObj(s)) s = {};
    const out = { opts: { sound: true }, seenHelp: !!s.seenHelp, site: "hoodoo", size: "little", tool: "hammer", found: F.cleanFound(s.found), fresh: [], dig: null };
    if (isObj(s.opts) && typeof s.opts.sound === "boolean") out.opts.sound = s.opts.sound;
    if (F.SITES.some((x) => x.id === s.site)) out.site = s.site;
    if (D.SIZES[s.size]) out.size = s.size;
    if (s.tool === "pick") out.tool = "pick";
    if (Array.isArray(s.fresh)) out.fresh = s.fresh.filter((id) => typeof id === "string" && out.found[id]).slice(0, 60);
    try { out.dig = D.check(s.dig); } catch (e) { out.dig = null; }
    return out;
  }
  let S = load();
  const save = () => { try { localStorage.setItem(F.KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on without saving */ } };
  SND.set(S.opts.sound);

  // ---------------- the page furniture ----------------
  $("orn").innerHTML = A.ornament();
  $("favicon").href = A.favicon();
  $("meterEnd").innerHTML = A.meterHoodoo();
  $("toolHammer").querySelector(".tc-ic").innerHTML = A.tool("hammer");
  $("toolPick").querySelector(".tc-ic").innerHTML = A.tool("pick");
  $("findsBtn").querySelector(".fb-ic").innerHTML = A.boneIcon();
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());
  const setSky = (site) => { $("sky").innerHTML = A.backdrop(site); document.body.dataset.site = site; };

  // ---------------- the menu ----------------
  function drawMenu() {
    setSky(S.site);
    const g = S.dig;
    $("contBtn").hidden = !g;
    if (g) $("contBtn").textContent = `Carry on: ${F.SITES.find((x) => x.id === g.site).name}, ${D.SIZES[g.size].name.toLowerCase()}`;
    $("sizeChips").innerHTML = Object.entries(D.SIZES).map(([k, z]) => `<button class="chip" role="radio" data-v="${k}" aria-checked="${S.size === k}">${z.name}</button>`).join("");
    $("sizeNote").textContent = S.size === "big" ? "A big wall: 10 by 9, with 3 or 4 finds hiding in it." : "A little wall: 8 by 7, with 2 or 3 finds hiding in it.";
    $("sites").innerHTML = F.SITES.map((x) => `<button class="site" data-s="${x.id}"><span class="site-art">${A.site(x.id)}</span><span class="site-txt"><b>${esc(x.name)}</b><span>${esc(x.line)}</span></span></button>`).join("");
    const c = F.collection();
    $("caseBtn").innerHTML = `<span class="cb-ic">${A.find("ammonite")}</span><span>Your finds <small>${c.count.found} of ${c.count.total}</small>${S.fresh.length ? '<b class="new-dot">New!</b>' : ""}</span>`;
    padDig();
  }
  // iPad: the ground under the menu becomes a badlands dig (art.js digScene: the striped ledge, the dig tent, the
  // hoodoos, a dig square, a sieve, the wheelbarrow and a crate of finds). Only on the menu; phones keep the plain
  // sandy ground (iPad wave 1, 2026-12-31).
  const PAD = window.matchMedia("(min-width: 700px) and (min-height: 700px)");
  function padDig() {
    const de = document.documentElement, W = de.clientWidth, H = de.clientHeight, land = W > H;
    const on = !$("menu").hidden;   // phones too since the phone menus pass (the scene needs room: none on a sideways phone)
    document.body.classList.toggle("hd-pad", on && PAD.matches); document.body.classList.toggle("hd-pad-l", on && PAD.matches && land);
    let sc = $("padDig");
    if (!on) { if (sc) sc.innerHTML = ""; return; }
    if (!sc) { sc = document.createElement("div"); sc.id = "padDig"; sc.setAttribute("aria-hidden", "true"); $("sky").after(sc); }
    const foot = $("caseBtn").getBoundingClientRect(), box = $("sites").getBoundingClientRect();
    sc.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${A.digScene(W, H, foot.bottom + 14, { land, left: box.left - 10, right: box.right + 10 })}</svg>`;
  }
  addEventListener("resize", () => { if (!$("menu").hidden) padDig(); });
  $("sizeChips").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (!b) return; S.size = b.dataset.v; save(); drawMenu(); SND.pick(); });
  $("sites").addEventListener("click", (e) => { const b = e.target.closest(".site"); if (!b) return; S.site = b.dataset.s; SND.pick(); startDig(); });
  $("contBtn").addEventListener("click", () => { if (S.dig) openDig(); });

  // ---------------- a dig ----------------
  // G: the wall (see dig.js) plus what this visit has seen: seen (finds glimpsed), wobbled (the meter passed 3/4)
  let G = null, busy = false, token = 0;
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
      if (!SEL) return;   // no element to hide: callers gate the text with firstTips.on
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
  })("hoodoodigs.tips", null);
  // (the dig's opening line and the brushing line are the how-to tips; the counts and finds lines always show)
  const maxP = () => D.maxOf(G);
  function startDig() { if (S.dig && S.dig.hits) firstTips.done(S.dig); S.dig = D.make(S.site, S.size, S.found); save(); openDig(); }   // a new dig leaves a started one unfinished
  const glimpsed = (i) => { const q = G.finds[i]; for (let j = 0; j < q.h; j++) for (let k = 0; k < q.w; k++) if (G.hp[(q.y + j) * G.cols + q.x + k] <= 0) return true; return false; };
  function openDig() {
    G = S.dig; G.seen = G.finds.map((_, i) => glimpsed(i)); G.wobbled = G.crack >= maxP() * 0.75;
    token++; busy = false;
    closeEnd(); hideWin(); closeClean(true);
    setSky(G.site);
    $("menu").hidden = true; $("case").hidden = true; $("game").hidden = false; padDig();
    $("board").style.setProperty("--cols", G.cols); $("board").style.setProperty("--rows", G.rows);
    $("board").classList.remove("tumbling", "rubble"); $("meter").classList.remove("tipped");
    drawTools(); render(); drawMeter(); drawTray();
    hint(G.hits ? "Carry on digging. Every find is still where you left it." : firstTips.on ? "Tap the rock to dig. Uncover a find all the way to keep it." : idleHint());
    window.scrollTo(0, 0);
    if (!S.seenHelp) openHelp();
  }
  function persist() { if (!G || G.ended) return; const { seen, wobbled, cur, ended, ...wall } = G; void ended; void seen; void wobbled; void cur; S.dig = wall; save(); }
  function toMenu() {
    if (G && !busy) persist();
    token++; busy = false; G = null;
    if (show) show.skip();
    closeEnd(); hideWin(); closeClean(true);
    $("game").hidden = true; $("case").hidden = true; $("menu").hidden = false;
    drawMenu(); window.scrollTo(0, 0);
  }
  $("menuBtn").addEventListener("click", toMenu);
  $("doneBtn").addEventListener("click", () => { if (G && !busy) endDig("done"); });

  function render() {
    if (!G) return;
    $("wallArt").innerHTML = A.wall(G);
    $("board").setAttribute("aria-label", `Rock wall, ${G.cols} by ${G.rows}. ${G.finds.filter((_, i) => D.isOpen(G, i)).length} of ${G.finds.length} finds uncovered. Arrow keys move, Enter digs.`);
  }
  // the Wobble meter: a pebble for each step; the colours warm up as it fills
  const PEB = ["#f4c17c", "#f2b562", "#eea86a", "#eda07a", "#e3906a", "#d97f5f"];
  function drawMeter() {
    if (!G) return;
    const n = D.pebblesOf(G), per = D.CRACK.grain, have = G.crack, full = Math.floor(have / per), part = (have % per) / per;
    $("pebbles").style.setProperty("--row", n);
    let s = "";
    for (let i = 0; i < n; i++) {
      const c = PEB[Math.min(PEB.length - 1, Math.floor((i / n) * PEB.length))];
      if (i < full) s += `<i class="pb on">${A.pebble(c)}</i>`;
      else if (i === full && part > 0) s += `<i class="pb on part" style="--p:${part.toFixed(2)}">${A.pebble(c)}</i>`;   // a pebble on its way
      else s += `<i class="pb"></i>`;
    }
    $("pebbles").innerHTML = s;
    $("meter").classList.toggle("wobbly", have >= maxP() * 0.75);
    $("meter").setAttribute("aria-label", `Wobble: ${full} of ${n} pebbles. When it's full the wall tumbles.`);
  }
  function drawTray() {
    if (!G) return;
    $("trayN").textContent = `${G.finds.length} finds`;
    $("slots").innerHTML = G.finds.map((q, i) => D.isOpen(G, i) ? `<span class="slot got" title="${esc(nameOf(q.id))}">${A.find(q.id)}</span>` : `<span class="slot"><b>?</b></span>`).join("");
  }
  function drawTools() { [["toolHammer", "hammer"], ["toolPick", "pick"]].forEach(([id, t]) => $(id).setAttribute("aria-checked", String(S.tool === t))); }
  [["toolHammer", "hammer"], ["toolPick", "pick"]].forEach(([id, t]) => $(id).addEventListener("click", () => {
    if (S.tool === t) return; S.tool = t; save(); drawTools(); SND.pick(); if (G && !busy) hint(idleHint());
  }));

  let hintT = 0;
  function hint(text, ms) {
    clearTimeout(hintT); $("hint").textContent = text;
    if (ms) hintT = setTimeout(() => { if (G && !busy) $("hint").textContent = idleHint(); }, ms);
  }
  function idleHint() {
    if (!G) return "";
    const left = G.finds.length - G.finds.filter((_, i) => D.isOpen(G, i)).length;
    if (G.crack >= maxP() * 0.75) return "The wall is getting wobbly. Dig carefully!";
    return `${left} ${left === 1 ? "find is" : "finds are"} still hiding. ` + (S.tool === "hammer" ? "The hammer clears one layer of a 3x3 patch." : "The pick digs one square deeper.");
  }

  // ---------------- digging ----------------
  $("board").addEventListener("pointerdown", (e) => {
    if (!G || busy || (e.pointerType === "mouse" && e.button !== 0) || !e.isPrimary) return;
    e.preventDefault();
    const r = $("wallArt").getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * G.cols), y = Math.floor(((e.clientY - r.top) / r.height) * G.rows);
    if (x < 0 || y < 0 || x >= G.cols || y >= G.rows) return;
    dig(S.tool, x, y);
  });
  $("board").addEventListener("keydown", (e) => {   // keyboard: arrows move a cursor, Enter or Space digs
    if (!G || busy) return;
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    G.cur = G.cur || [Math.floor(G.cols / 2), Math.floor(G.rows / 2)];
    if (k) { e.preventDefault(); G.cur = [Math.max(0, Math.min(G.cols - 1, G.cur[0] + k[0])), Math.max(0, Math.min(G.rows - 1, G.cur[1] + k[1]))]; showCursor(); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showCursor(); dig(S.tool, G.cur[0], G.cur[1]); }
  });
  $("board").addEventListener("blur", () => { $("cursor").hidden = true; });
  function showCursor() { const c = $("cursor"); if (!G || !G.cur) { c.hidden = true; return; } c.hidden = false; c.style.left = (G.cur[0] / G.cols) * 100 + "%"; c.style.top = (G.cur[1] / G.rows) * 100 + "%"; c.style.width = 100 / G.cols + "%"; c.style.height = 100 / G.rows + "%"; }

  function dig(tool, x, y) {
    if (!G || busy) return;
    const res = D.hit(G, tool, x, y);
    fx(tool, x, y, res);
    if (res.dud === "empty") { SND.dud(); hint("That spot is already dug out.", 2200); return; }
    if (res.dud === "hard") { SND.clunk(); hint("That grey stone is too hard for the hammer. Try the pick!", 3200); }
    else if (tool === "hammer") SND.hammer(res.cleared.length > 0); else SND.chip(res.cleared.length > 0);
    render(); drawMeter();
    let said = res.dud === "hard";
    G.finds.forEach((_, i) => { if (!G.seen[i] && glimpsed(i)) { G.seen[i] = true; if (!res.uncovered.includes(i)) { hint("Ooh, something's peeking out! The pick will free it gently.", 3600); said = true; } } });
    if (res.uncovered.length) {
      SND.found(); drawTray();
      res.uncovered.forEach((i) => sparkleOn(i));
      const q = G.finds[res.uncovered[0]];
      hint(q.id === "geode" ? "A geode! It might have a surprise inside." : `You found ${the(nameOf(q.id))}!`, 3200); said = true;
    }
    if (!G.wobbled && G.crack >= maxP() * 0.75 && !res.collapsed) { G.wobbled = true; setTimeout(() => SND.wobble(), 160); if (!said) hint("The wall is getting wobbly. Dig carefully!", 3600); said = true; }
    if (!said) hint(idleHint());
    persist();
    if (G.finds.every((_, i) => D.isOpen(G, i))) { endDig("all"); return; }
    if (res.collapsed) endDig("tumble");
  }
  // a little life on each hit: chips fly, the tool swings in, the patch it hit flashes
  function fx(tool, x, y, res) {
    if (reduced()) return;
    const host = $("fx"), cw = 100 / G.cols, ch = 100 / G.rows;
    const area = document.createElement("i"); area.className = "hit-area";
    const n = tool === "hammer" ? 3 : 1, ox = tool === "hammer" ? x - 1 : x, oy = tool === "hammer" ? y - 1 : y;
    area.style.cssText = `left:${ox * cw}%;top:${oy * ch}%;width:${n * cw}%;height:${n * ch}%`;
    host.appendChild(area); setTimeout(() => area.remove(), 380);
    const sw = document.createElement("i"); sw.className = "swing"; sw.innerHTML = A.tool(tool);
    sw.style.cssText = `left:${(x + 0.5) * cw}%;top:${(y + 0.5) * ch}%`;
    host.appendChild(sw); setTimeout(() => sw.remove(), 420);
    if (res.dud === "empty") return;
    const cols = (A.SITE[G.site] || A.SITE.hoodoo).rock;
    const count = res.dud === "hard" ? 2 : Math.min(6, 2 + res.dug.length);
    for (let i = 0; i < count; i++) {
      const c = document.createElement("i"); c.className = "chipfly";
      const ang = -Math.random() * Math.PI, d = 18 + Math.random() * 22;
      c.style.cssText = `left:${(x + 0.5) * cw}%;top:${(y + 0.5) * ch}%;--dx:${(Math.cos(ang) * d).toFixed(1)}px;--dy:${(Math.sin(ang) * d).toFixed(1)}px;background:${cols[i % 3]}`;
      host.appendChild(c); setTimeout(() => c.remove(), 520);
    }
    if (tool === "hammer" && res.dug.length) { $("board").classList.remove("thud"); void $("board").offsetWidth; $("board").classList.add("thud"); }
  }
  function sparkleOn(i) {
    if (reduced() || !G) return;
    const q = G.finds[i], s = document.createElement("i"); s.className = "find-spark";
    s.style.cssText = `left:${((q.x + q.w / 2) / G.cols) * 100}%;top:${((q.y + q.h / 2) / G.rows) * 100}%`;
    s.innerHTML = HOUSE_ICONS.svg("sparkle");
    $("fx").appendChild(s); setTimeout(() => s.remove(), 1100);
  }

  // ---------------- the end of a dig: keep what's uncovered, clean the new finds, maybe a dinosaur is complete ----------------
  async function endDig(reason) {
    if (!G || busy) return;
    busy = true; clearTimeout(hintT); $("cursor").hidden = true;
    const g = G, t = token, site = G.site;
    firstTips.done(g);
    const keptIdx = g.finds.map((_, i) => i).filter((i) => D.isOpen(g, i));
    const lost = g.finds.length - keptIdx.length;
    // a geode opens to a colour, new colours first
    const out = keptIdx.map((i) => {
      let id = g.finds[i].id;
      if (id === "geode") { const fresh = F.GEODES.filter((x) => !S.found[x.id]), pool = fresh.length ? fresh : F.GEODES; id = pool[Math.floor(Math.random() * pool.length)].id; }
      return { id, from: g.finds[i].id, isNew: !S.found[id] };
    });
    const before = new Set(Object.keys(S.found));
    out.forEach((o) => { if (o.isNew) { S.found[o.id] = { at: today(), site }; if (!S.fresh.includes(o.id)) S.fresh.push(o.id); } });
    const sets = F.SETS.filter((st) => F.piecesOf(st.id).every((p) => S.found[p.id]) && F.piecesOf(st.id).some((p) => !before.has(p.id)));
    S.dig = null; save();
    if (reason === "tumble") {
      hint("The wall gave a big wobble and tumbled down.");
      SND.tumble(); $("meter").classList.add("tipped");
      if (!reduced()) { $("board").classList.add("tumbling"); await wait(1300); }
      if (t !== token) return;
      // rubble slides over everything that was still buried (what you uncovered is already safe in the tray)
      const rubble = Object.assign({}, g, { hp: g.hp.map(() => 1), hard: g.hard.map(() => 0) });
      $("board").classList.remove("tumbling"); $("board").classList.add("rubble");
      $("wallArt").innerHTML = A.wall(rubble, { hideFinds: g.finds.map((_, i) => i) });
    } else {
      hint(reason === "all" ? "Every find is out of the rock!" : "Time to clean up your finds.");
      await wait(reduced() ? 100 : 700);
      if (t !== token) return;
    }
    // the cleaning step: each new find gets a dusting (a tap skips it)
    const fresh = out.filter((o) => o.isNew);
    for (let i = 0; i < fresh.length; i++) { await cleanStep(fresh[i], i, fresh.length); if (t !== token) return; }
    // a whole dinosaur: the long showy win
    for (const st of sets) { await winShow(st.id); if (t !== token) return; }
    busy = false; g.ended = true;   // a finished dig is never saved again or returned to
    openEnd({ reason, out, lost, sets });
  }

  // ---------------- the cleaning step: brush swipes on a close-up tray (a tap skips) ----------------
  const DG = 14;   // the dust grid
  let C = null;
  function cleanStep(o, i, n) {
    return new Promise((resolve) => {
      const el = $("clean"), art = $("cleanArt"), cv = $("dust");
      $("cleanCount").textContent = n > 1 ? `${i + 1} of ${n}` : "";
      $("cleanName").textContent = ""; $("cleanLine").textContent = ""; $("cleanNew").hidden = true; $("cleanNext").hidden = true;
      $("cleanTip").textContent = firstTips.on ? "Swipe to brush the dust away. Tap to skip." : "";
      const geo = o.from === "geode";
      art.innerHTML = A.find(geo ? "geode" : o.id); art.className = "clean-art";
      $("cleanNext").textContent = i + 1 < n ? "Next find" : "All clean";
      el.hidden = false; document.body.classList.add("cleaning");
      const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.max(10, Math.round(r.width * dpr)); cv.height = Math.max(10, Math.round(r.height * dpr));
      C = { o, cells: new Array(DG * DG).fill(1), live: DG * DG, done: false, resolve, geo, last: null, lastSound: 0, moved: 0, start: null, opened: performance.now() };
      drawDust();
    });
  }
  function drawDust() {
    if (!C) return;
    const cv = $("dust"), g = cv.getContext("2d"), W = cv.width, H = cv.height, cw = W / DG, chh = H / DG;
    g.clearRect(0, 0, W, H); g.globalAlpha = 0.93;
    for (let y = 0; y < DG; y++) for (let x = 0; x < DG; x++) {
      if (!C.cells[y * DG + x]) continue;
      const h = ((x * 73 + y * 151) % 17) / 17;
      g.fillStyle = h < 0.5 ? "#ead5ae" : "#e2c99e";
      g.beginPath(); g.ellipse((x + 0.5) * cw + (h - 0.5) * cw * 0.4, (y + 0.5) * chh, cw * 0.78, chh * 0.7, 0, 0, Math.PI * 2); g.fill();
      if (h > 0.7) { g.fillStyle = "#cdb185"; g.beginPath(); g.arc((x + 0.3) * cw, (y + 0.4) * chh, cw * 0.12, 0, Math.PI * 2); g.fill(); }
    }
  }
  function brushAt(px, py) {
    const r = $("dust").getBoundingClientRect(), gx = ((px - r.left) / r.width) * DG, gy = ((py - r.top) / r.height) * DG, R = 2.3;
    let n = 0;
    for (let y = Math.floor(gy - R); y <= gy + R; y++) for (let x = Math.floor(gx - R); x <= gx + R; x++) {
      if (x < 0 || y < 0 || x >= DG || y >= DG || Math.hypot(x + 0.5 - gx, y + 0.5 - gy) > R) continue;
      const k = y * DG + x; if (C.cells[k]) { C.cells[k] = 0; C.live--; n++; }
    }
    return n;
  }
  function brushPos(e) {
    const b = $("brushIc"), st = $("cleanStage").getBoundingClientRect();
    b.hidden = false; b.style.left = e.clientX - st.left + "px"; b.style.top = e.clientY - st.top + "px";
  }
  const cleanHold = HOUSE_KIT.hold({ end: () => { if (C) C.start = null; $("brushIc").hidden = true; } });
  $("cleanStage").addEventListener("pointerdown", (e) => {
    if (!C) return;
    if (C.done) { nextClean(); return; }
    if (!cleanHold.start(e)) return;
    C.start = [e.clientX, e.clientY]; C.last = [e.clientX, e.clientY]; C.moved = 0;
    try { $("cleanStage").setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
    brushPos(e);
  });
  $("cleanStage").addEventListener("pointermove", (e) => {
    if (!C || C.done || !C.start) return;
    brushPos(e);
    const [lx, ly] = C.last, d = Math.hypot(e.clientX - lx, e.clientY - ly);
    C.moved += d;
    const steps = Math.max(1, Math.ceil(d / 8));
    let n = 0;
    for (let s = 1; s <= steps; s++) n += brushAt(lx + ((e.clientX - lx) * s) / steps, ly + ((e.clientY - ly) * s) / steps);
    C.last = [e.clientX, e.clientY];
    if (n) {
      drawDust();
      const now = performance.now(); if (now - C.lastSound > 300) { C.lastSound = now; SND.brush(); }
      if (C.live <= DG * DG * 0.2) cleaned();
    }
  });
  function liftBrush(e) {
    if (!C || !C.start) return;
    const tap = C.moved < 10;
    C.start = null; cleanHold.clear(); $("brushIc").hidden = true;
    if (tap && !C.done && e.type === "pointerup" && performance.now() - C.opened > 450) cleaned();   // a tap skips the brushing
  }
  $("cleanStage").addEventListener("pointerup", liftBrush);
  $("cleanStage").addEventListener("pointercancel", (e) => { cleanHold.cancel(); liftBrush(e); });
  $("clean").addEventListener("pointerdown", (e) => {   // a tap outside the tray also skips (or goes on once it's clean)
    if (!C || e.target.closest(".clean-card")) return;   // only a tap on the dimmed backdrop skips: never a brush stroke that strays off the tray
    if (performance.now() - C.opened < 450) return;      // a tap still landing from the dig doesn't skip the fresh find
    if (C.done) nextClean(); else cleaned();
  });
  $("cleanNext").addEventListener("click", () => nextClean());
  document.addEventListener("keydown", (e) => {
    if (!C || $("clean").hidden || !["Enter", " ", "Escape"].includes(e.key)) return;
    e.preventDefault(); if (C.done) nextClean(); else cleaned();
  });
  async function cleaned() {
    if (!C || C.done) return;
    C.done = true; C.cells.fill(0); C.live = 0; drawDust();
    const c = C, sp = F.SPOT[c.o.id] || {};
    $("cleanTip").textContent = "";
    SND.clean();
    const pop = (cls) => { if (reduced()) return; const a = $("cleanArt"); a.classList.remove("pop", "crack"); void a.offsetWidth; a.classList.add(cls); };
    pop("pop");
    if (c.geo) {
      await wait(reduced() ? 0 : 650);
      if (C !== c) return;
      SND.crack(); $("cleanArt").innerHTML = A.find(c.o.id); pop("crack");
    }
    $("cleanName").textContent = sp.name || nameOf(c.o.id);
    $("cleanLine").textContent = (sp.line || "") + (sp.from ? ` From ${sp.from}.` : "");
    $("cleanNew").hidden = false; $("cleanNext").hidden = false;
    $("cleanNext").focus({ preventScroll: true });
  }
  function nextClean() { if (!C || !C.done) return; const r = C.resolve; closeClean(); r(); }
  function closeClean(quiet) {
    const r = quiet && C ? C.resolve : null;
    C = null; $("clean").hidden = true; $("cleanNext").hidden = true; $("brushIc").hidden = true; document.body.classList.remove("cleaning");
    if (r) r();
  }

  // ---------------- the dinosaur win show ----------------
  let show = null;
  async function winShow(setId) {
    const host = $("winHost");
    host.hidden = false; host.className = "win-host catch";
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const onTap = (e) => { if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return; if (e.type === "keydown") e.preventDefault();
      if (performance.now() - t0 < GRACE) return; if (show) show.skip(); };
    host.addEventListener("pointerdown", onTap); document.addEventListener("keydown", onTap);
    try { show = WINS.play(host, { set: setId, reduced: reduced() }); await show.done; } catch (e) { /* a show that can't play is skipped */ }
    show = null; SND.hush();
    clearTimeout(chipT); chip.remove(); host.removeEventListener("pointerdown", onTap); document.removeEventListener("keydown", onTap);
    host.className = "win-host";   // stays on its last picture behind the card, for "Admire it"
  }
  function hideWin() { const h = $("winHost"); h.hidden = true; h.className = "win-host"; h.innerHTML = ""; }

  // ---------------- the end card (no friends on it) ----------------
  function openEnd(r) {
    const kept = r.out, nNew = kept.filter((o) => o.isNew).length, again = kept.filter((o) => !o.isNew);
    let title, sub = "";
    if (r.sets.length) {
      const st = F.setOf(r.sets[0].id);
      title = `The ${st.name} is complete!`;
      sub = `All ${F.piecesOf(st.id).length} pieces are in your collection.` + (r.sets.length > 1 ? ` So is the whole ${F.setOf(r.sets[1].id).name}!` : "");
      $("endArt").innerHTML = A.skeleton(st.id, F.piecesOf(st.id).map((p) => p.id), { ground: false });
      $("endArt").className = "end-art wide";
    } else {
      title = r.reason === "tumble" ? "The wall tumbled down" : r.reason === "all" ? "Every find dug out!" : "A good dig";
      if (!kept.length) sub = "Nothing came out of this one. The next wall might be lucky!";
      else {
        sub = r.reason === "tumble" ? `You saved ${kept.length} of ${kept.length + r.lost} finds before it went.` : r.lost ? `You took home ${kept.length} of ${kept.length + r.lost} finds.` : `You took home all ${kept.length} finds.`;
        if (nNew) sub += ` ${nNew === 1 ? "One is" : nNew + " are"} new to your collection.`;
      }
      $("endArt").innerHTML = kept.length ? kept.slice(0, 4).map((o) => `<i>${A.find(o.id)}</i>`).join("") : `<i>${A.find("geode")}</i>`;
      $("endArt").className = "end-art row";
    }
    if (again.length) sub += ` ${again.length === 1 ? cap(the(nameOf(again[0].id))) + " was" : again.length + " finds were"} already in your collection.`;
    $("endTitle").textContent = title; $("endSub").textContent = sub;
    $("endCard").hidden = false; cardAt = performance.now(); $("miniNext").hidden = true;
    if (r.sets.length) SND.chime(); else SND.done();
    $("nextBtn").focus({ preventScroll: true });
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
  const again = () => { closeEnd(); hideWin(); startDig(); };
  $("nextBtn").addEventListener("click", again);
  $("miniNext").addEventListener("click", again);
  $("endCaseBtn").addEventListener("click", () => { closeEnd(); hideWin(); openCase(); });

  // ---------------- the collection ----------------
  let caseFrom = "menu";
  function siteFor(id) {
    const f = F.FIND[id] || F.FIND[(F.SPOT[id] || {}).of] || null;
    const w = f && (f.sites || (f.set && F.setOf(f.set).sites));
    return w ? F.SITES.slice().sort((a, b) => (w[b.id] || 0) - (w[a.id] || 0))[0] : null;
  }
  function openCase() {
    caseFrom = G && !busy ? (G.ended ? "done" : "game") : "menu";
    if (G && !busy) persist();
    const c = F.collection(), fresh = S.fresh.slice();
    $("caseCount").textContent = `${c.count.found} of ${c.count.total} found`;
    let h = `<h3>Dinosaurs</h3><div class="sets">`;
    c.sets.forEach((st) => {
      const got = st.pieces.filter((p) => p.found);
      h += `<figure class="set${st.complete ? " complete" : ""}"><span class="set-art">${A.skeleton(st.id, got.map((p) => p.id))}</span>` +
        `<figcaption><b>${esc(st.name)}</b><span class="pcs">${got.length} of ${st.pieces.length} pieces${st.complete ? ": complete!" : ""}</span>` +
        `<span class="plist">${st.pieces.map((p) => `<i class="${p.found ? "got" : ""}${fresh.includes(p.id) ? " fresh" : ""}">${p.found ? esc(p.name.replace(st.name + " ", "")) : "?"}</i>`).join("")}</span>` +
        `<span class="line">${got.length ? esc(st.line) : "Look for its bones at " + esc(siteFor(st.pieces[0].id).name) + "."}</span>` +
        (got.length && !st.complete ? `<span class="line hint">Its other bones turn up most at ${esc(siteFor(st.pieces[0].id).name)}.</span>` : "") + `</figcaption>` +
        (st.pieces.some((p) => fresh.includes(p.id)) ? '<i class="new-dot">New!</i>' : "") + `</figure>`;
    });
    h += `</div>`;
    F.GROUPS.filter((g) => g.id !== "dino").forEach((g) => {
      h += `<h3>${esc(g.name)}</h3><div class="items">`;
      c.items.filter((it) => it.group === g.id).forEach((it) => {
        const st = siteFor(it.id);
        h += it.found ? `<figure class="item${fresh.includes(it.id) ? " fresh" : ""}"><span class="item-art">${A.find(it.id)}</span><figcaption><b>${esc(it.name)}</b><span>${esc(it.line)}</span>${it.from ? `<span class="from">From ${esc(it.from)}</span>` : ""}</figcaption>${fresh.includes(it.id) ? '<i class="new-dot">New!</i>' : ""}</figure>`
          : `<figure class="item missing"><span class="item-art">${A.find(it.id, { ghost: true })}</span><figcaption><b>Not found yet</b><span>${st ? "Try " + esc(st.name) + "." : ""}</span></figcaption></figure>`;
      });
      h += `</div>`;
    });
    $("caseBody").innerHTML = h;
    S.fresh = []; save();
    $("caseBack2").textContent = caseFrom === "game" ? "Back to the dig" : caseFrom === "done" ? "Dig again" : "Back to the menu";
    $("menu").hidden = true; $("game").hidden = true; $("case").hidden = false; padDig(); window.scrollTo(0, 0);
  }
  $("caseBtn").addEventListener("click", openCase);
  $("findsBtn").addEventListener("click", () => { if (!busy) openCase(); });
  const closeCase = () => { $("case").hidden = true; if (caseFrom === "done") { G = null; startDig(); } else if (caseFrom === "game" && G && !busy) { $("game").hidden = false; render(); } else toMenu(); };
  $("caseBack").addEventListener("click", closeCase);
  $("caseBack2").addEventListener("click", closeCase);

  // ---------------- how to play and settings ----------------
  function openHelp() { $("help").showModal(); $("help").scrollTop = 0; }
  $("helpBtn").addEventListener("click", openHelp);
  $("help").addEventListener("click", () => $("help").close());   // a tap anywhere closes it
  $("help").addEventListener("close", () => { if (!S.seenHelp) { S.seenHelp = true; save(); } });
  $("howHammer").innerHTML = A.tool("hammer"); $("howPick").innerHTML = A.tool("pick"); $("howBrush").innerHTML = A.brush();
  $("brushIc").innerHTML = A.brush();
  $("setBtn").addEventListener("click", () => { $("optSound").checked = S.opts.sound; $("settings").showModal(); $("settings").scrollTop = 0; });
  $("optSound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); if (S.opts.sound) SND.chime(); });

  // ---------------- start ----------------
  drawMenu();
  if (!S.seenHelp) setTimeout(() => { if (!S.seenHelp && !$("help").open) openHelp(); }, 400);
  // for testing and the smoke robot
  window.HOODOO = {
    get G() { return G; }, get S() { return S; }, get busy() { return busy; }, startDig, toMenu, openCase, endDig, dig,
    start(site, size) { if (site) S.site = site; if (size) S.size = size; startDig(); },
    // dig a find all the way out without touching the meter
    uncover(i) { if (!G) return; const q = G.finds[i]; for (let j = 0; j < q.h; j++) for (let k = 0; k < q.w; k++) G.hp[(q.y + j) * G.cols + q.x + k] = 0; render(); drawTray(); persist(); },
    // the long win for a dinosaur, straight away (for pictures and the smoke robot)
    async demoWin(setId = "trex") { if (!G) { S.seenHelp = true; startDig(); } busy = true; await winShow(setId); busy = false; openEnd({ reason: "all", out: [], lost: 0, sets: [F.setOf(setId)] }); },
    skipClean() { if (C) { if (C.done) nextClean(); else cleaned(); } },
  };
})();
