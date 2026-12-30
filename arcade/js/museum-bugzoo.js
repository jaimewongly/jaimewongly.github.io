/* Cozy Arcade Museum: the Bug Zoo room, run time (museum.html#bugzoo; the art and layout are js/museum-bugtree.js).
 *
 * js/museum.js hands the room over to this file (MUSEUM_BUGZOO.draw), and passes it every tap in the room first
 * (MUSEUM_BUGZOO.click); the beetle cards, the beetle book (#bugzoo/all) and the header stay museum.js's.
 *
 * What it does:
 *   - lays the 100 beetles over the tree as buttons: found ones in Beetle Match's own drawing; not found yet, the
 *     drawing's shape in one flat shade of what it sits on, with a "?" (as the Dinosaur Hall's finds);
 *   - OPENS AT THE BOTTOM (the roots) and you climb up (Jaime, 2026-12-27). The floor-guide chips run in climbing order
 *     (Roots, Forest floor, Trunk, Treetop); the yellow "Scroll up for more" pill bobs until the first scroll, ever;
 *   - new beetles crawl into place once each: beetles found since the last visit wait as a pale shape where they will
 *     live, then walk in, facing the way they walk (never backwards, never flipped), with a little waddle, and settle;
 *     each arrival a soft step and a light buzz, the zone's sign counting up. The room climbs zone by zone with them.
 *     A tap anywhere skips to the end; with reduced motion they fade in. Which beetles the zoo has shown lives in
 *     cozy.museum.bugs { shown: [ids] };
 *   - playthings (Jaime: "fun things to touch"): the pool ripples, the acorn wobbles, the worm wriggles, the ammonite
 *     gleams, the snail tucks into its shell, the toadstools and the shelf fungus puff spores, the leaves rustle down,
 *     the fireflies blink, and the moon sends a shooting star. Each with its own soft sound and a light buzz.
 *   - nothing found yet: a welcome on the first screen that points to Beetle Match.
 * Cheap per frame: the tree is one still picture; only small things move (CSS transforms and opacity).
 * Sets window.MUSEUM_BUGZOO. */
(function () {
  "use strict";
  const T = window.MUSEUM_BUGTREE; if (!T) return;
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pct = (v, of) => (100 * v / of).toFixed(3) + "%";
  let room = null;   // { sc, list, api, t: [timeouts], i: [intervals], onScroll, show }
  const MORE0 = (() => { const m = $("mu-more"); return m ? m.innerHTML : ""; })();

  // ---------------- soft sounds, each with its light buzz (every one measured at tap loudness, -32 within 1, with the
  // house volume check's method: the loudest 100 ms, K-weighted; the arrival step a little softer, at -35) ----------------
  // They share the museum's audio (MUSEUM_MUSIC.ctx) and follow its sound switch; they only ever follow a real tap,
  // or a show a tap began. voice() is kept apart so the loudness can be measured offline.
  let noiseBuf = null;
  function noise(ac) { if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf; const n = Math.floor(ac.sampleRate * .6), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let s = 7; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; } noiseBuf = b; return b; }
  // kind -> how it sounds. Tones: [wave, from Hz, to Hz, gain, seconds]; several play together or one after another.
  const VOICE = {
    tap: [["sine", 520, 420, 0.104, .08]],
    step: [["triangle", 880, 760, 0.088, .05], ["triangle", 990, 860, 0.069, .05, .07]],
    plip: [["sine", 820, 1500, 0.09, .09], ["sine", 1100, 1900, 0.048, .08, .11]],
    tok: [["triangle", 430, 360, 0.137, .07], ["triangle", 470, 390, 0.103, .07, .16]],
    shloop: [["sine", 760, 240, 0.057, .26]],
    squish: [["sine", 300, 460, 0.092, .1], ["sine", 460, 280, 0.079, .12, .1]],
    puff: [["noise", 1200, 500, 0.216, .32]],
    rustle: [["noise", 3200, 2200, 0.109, .34], ["noise", 2600, 1800, 0.08, .26, .12]],
    twinkle: [["sine", 1568, 1568, 0.038, .22], ["sine", 2093, 2093, 0.033, .26, .09], ["sine", 2637, 2637, 0.027, .3, .18]],
    whee: [["sine", 1300, 2500, 0.034, .5], ["sine", 2637, 2637, 0.019, .4, .45]],
    ting: [["sine", 2093, 2090, 0.026, .5], ["sine", 3136, 3130, 0.013, .4, .03]],
  };
  function voice(ac, out, kind, t0) {
    (VOICE[kind] || VOICE.tap).forEach(([wave, f0, f1, vol, len, at]) => {
      const t = t0 + (at || 0), g = ac.createGain(); let src;
      if (wave === "noise") { src = ac.createBufferSource(); src.buffer = noise(ac); const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + len); src.connect(bp); bp.connect(g); }
      else { src = ac.createOscillator(); src.type = wave; src.frequency.setValueAtTime(f0, t); if (f1 !== f0) src.frequency.exponentialRampToValueAtTime(f1, t + len * .8); src.connect(g); }
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.02, len * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      g.connect(out); src.start(t); src.stop(t + len + .05);
    });
  }
  let ac = null;
  function snd(kind, o = {}) {
    if (!o.quiet) buzz(o.buzz || "light");
    const M = window.MUSEUM_MUSIC; if (M && !M.isOn()) return;
    try {
      if (navigator.userActivation && !navigator.userActivation.isActive && !(o.going && ac && ac.state === "running")) return;
      ac = (M && M.ctx()) || ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      voice(ac, ac.destination, kind, ac.currentTime + .005);
    } catch (e) { /* no sound, no matter */ }
  }
  const buzz = (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } };
  const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const later = (ms, fn) => { if (!room) return; const r = room; r.t.push(setTimeout(() => { if (room === r && document.contains(r.sc)) fn(); }, ms)); };

  // ---------------- the scene ----------------
  // a beetle's not-found shape: its drawing as a mask, in one flat colour (the hidden <img> gives the size)
  const sil = (url, colour) => { const u = String(url).replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29");
    return `<span class="mu-sil" style="background-color:${colour};-webkit-mask-image:url('${esc(u)}');mask-image:url('${esc(u)}')"><img src="${esc(u)}" alt=""></span>`; };
  // every found beetle has a little life of its own (Jaime, 2026-12-28: the tree had gone still with only a few rocking):
  // most rock gently, the ones below scoot a step forward and back now and then. CSS only, and only while on screen
  // (an IntersectionObserver adds .bt-on), so the long tree stays cheap.
  const SCOOT = new Set(["golden", "ladybird-pink", "christmas", "click", "violin", "tortoise", "milkweed", "scarab", "cockchafer", "whirligig", "ironclad", "japanese"]);
  function beetle(it, i, o) {
    const q = T.spot(it.id); if (!q) return "";
    const [x, y, w, rot] = q, held = o.hold && o.hold.has(it.id);
    const art = it.found ? `<img src="${esc(it.img)}" alt="" decoding="async">` : sil(it.img, T.shadeAt(it.id));
    const cls = `mu-it bt-b${it.found ? "" : " locked"}${it.found ? (SCOOT.has(it.id) || i % 5 === 2 ? " bt-scoot" : " bt-rock") : ""}${held ? " bt-held" : ""}`;
    const dur = (SCOOT.has(it.id) || i % 5 === 2) ? 9 + (i % 5) * 1.3 : 4.5 + (i % 4) * .8, mv = it.found ? ` style="animation-duration:${dur.toFixed(1)}s;animation-delay:${(-((i * 37) % 100) / 100 * dur).toFixed(1)}s"` : "";
    return `<button type="button" class="${cls}" data-i="${i}" data-b="${esc(it.id)}" aria-label="${esc(it.found ? it.name : "Not found yet")}" style="left:${pct(x, T.W)};top:${pct(y, T.H)};width:${pct(w, T.W)}">
      <span class="rot" style="transform:rotate(${rot.toFixed(0)}deg)"><span class="mv"${mv}>${art}</span></span>${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</button>`;
  }
  // where the new ones will live, while they wait to crawl in: a pale shape of themselves
  function waiting(it) {
    const q = T.spot(it.id); if (!q) return ""; const [x, y, w, rot] = q;
    return `<span class="bt-wait" data-w="${esc(it.id)}" aria-hidden="true" style="left:${pct(x, T.W)};top:${pct(y, T.H)};width:${pct(w, T.W)}"><span class="rot" style="transform:rotate(${rot.toFixed(0)}deg)">${sil(it.img, "#fffaf0")}</span></span>`;
  }
  const toyHtml = (t) => `<button type="button" class="bt-toy bt-toy-${t.id}" data-bz="${t.id}" aria-label="${esc(t.label)}" style="left:${pct(t.x, T.W)};top:${pct(t.y, T.H)};width:${pct(t.w, T.W)};height:${pct(t.h, T.H)}">${t.svg}</button>`;
  const fly = ([x, y, k], i) => `<i class="bt-fly" aria-hidden="true" style="left:${pct(x, T.W)};top:${pct(y, T.H)};width:${pct(26 * k, T.W)};animation-delay:${(-(i * 1.37) % 4.2).toFixed(2)}s"><svg viewBox="-13 -13 26 26"><circle r="12" fill="#ffe878" opacity=".16"/><circle r="7" fill="#ffe878" opacity=".3"/><circle r="2.8" fill="#fff4a8"/></svg></i>`;

  // the counts for the zone signs (a beetle waiting to crawl in is not counted yet)
  function counts(list, hold) {
    const c = {}; T.ZONES.forEach((z) => { c[z.id] = [0, 0]; });
    list.forEach((it) => { const s = T.SPOTS[it.id]; if (!s) return; c[s[0]][1]++; if (it.found && !(hold && hold.has(it.id))) c[s[0]][0]++; });
    return c;
  }

  function draw(sc, o) {
    stop();
    const list = o.list || [], api = o.api;
    const shown = shownSave(), saved = hasSave();
    // the beetles found since the last visit crawl in (only once the list is in, and only with a Beetle Match save)
    const queue = list.length && saved ? list.filter((it) => it.found && T.SPOTS[it.id] && shown.indexOf(it.id) < 0).map((it) => it.id) : [];
    const hold = new Set(queue);
    room = { sc, list, api, t: [], i: [], hold, zc: counts(list, hold) };
    const got = list.filter((it) => it.found).length;
    room.empty = !got;   // no tapping tip over the welcome card and its Play button (Jaime, 2026-12-30)
    sc.style.removeProperty("--ar");
    let html = T.scene({ counts: room.zc });
    html += T.FLIES.map(fly).join("");
    html += T.TOYS.map(toyHtml).join("");
    html += list.filter((it) => hold.has(it.id)).map(waiting).join("");
    html += list.map((it, i) => beetle(it, i, { hold })).join("");
    const wl = T.WELCOME, box = `style="left:${pct(wl.x, T.W)};top:${pct(wl.y, T.H)};width:${pct(wl.w, T.W)}"`;
    if (!list.length) html += `<p class="mu-welcome bt-welcome" ${box}><b>${o.failed ? "The beetles are hiding" : "The beetles are on their way"}</b><span>${o.failed ? "Come back in a moment." : "Just a moment."}</span></p>`;
    else if (!got) html += `<div class="mu-welcome bt-welcome" ${box}><b>No beetles here yet</b><span>Every beetle you find in Beetle Match comes to live in this tree.</span><a href="../beetle-match/">Play Beetle Match${api.ICON.next}</a></div>`;
    sc.innerHTML = html;
    sc.setAttribute("aria-label", `The Bug Zoo: a giant tree, from its roots up to the treetop. ${got} of ${list.length || 100} beetles live here.`);
    $("mu-hint").innerHTML = `Tap a beetle for its plaque. Try the pool, the snail, the leaves and the moon too.<span class="bt-links"><a class="mu-dig" href="#bugzoo/all">The beetle book${api.ICON.next}</a><a class="mu-dig" href="../beetle-match/">Find more in Beetle Match${api.ICON.next}</a></span>`;
    // the chips, in climbing order
    $("mu-chips").innerHTML = T.ZONES.map((z, i) => `<button type="button" class="mu-chip${i ? "" : " on"}" data-sec="${i}">${esc(z.name)}</button>`).join("");
    $("mu-chips").setAttribute("aria-label", "The Bug Zoo's levels, from the roots up");
    const more = $("mu-more"); more.innerHTML = `<i aria-hidden="true"></i>Scroll up for more<i aria-hidden="true"></i>`; more.classList.add("bt-up");
    more.hidden = api.isTried("bugzoo", "climb") || queue.length > 0;
    room.onScroll = () => onScroll();
    addEventListener("scroll", room.onScroll, { passive: true }); addEventListener("resize", room.onScroll);
    room.i.push(setInterval(hint, 11000));
    watch(sc);
    if (!queue.length) tip();
    if (queue.length) later(calm() ? 300 : 700, () => crawl(queue));
  }
  // the room opens at its bottom (museum.js calls this after its own scroll to the top)
  function home() { if (!room) return; window.scrollTo(0, document.documentElement.scrollHeight); onScroll(); }
  // the beetles move only while they are on screen (or near it)
  function watch(sc) {
    const bs = sc.querySelectorAll(".bt-b.bt-rock, .bt-b.bt-scoot");
    if (!("IntersectionObserver" in window)) { bs.forEach((el) => el.classList.add("bt-on")); return; }
    room.io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("bt-on", e.isIntersecting)), { rootMargin: "120px 0px" });
    bs.forEach((el) => room.io.observe(el));
  }
  function stop() {
    if (!room) return;
    if (room.io) room.io.disconnect();
    room.t.forEach(clearTimeout); room.i.forEach(clearInterval);
    removeEventListener("scroll", room.onScroll); removeEventListener("resize", room.onScroll);
    endShow(true); room = null;
    const m = $("mu-more"); if (m) { m.innerHTML = MORE0; m.classList.remove("bt-up"); m.hidden = true; }
    const ch = $("mu-chips"); if (ch) ch.setAttribute("aria-label", "The Dinosaur Hall's sections");
  }

  // ---------------- the wayfinding ----------------
  const K = () => { const b = room.sc.getBoundingClientRect(); return [b, b.width / T.W]; };
  function onScroll() {
    if (!room) return;
    const chips = $("mu-chips"), top = document.querySelector(".mu-top"); chips.style.top = (top ? top.offsetHeight : 64) + "px";
    const de = document.documentElement, atBottom = innerHeight + scrollY >= de.scrollHeight - 8;
    if (!atBottom && room.opened && !room.show && !room.api.isTried("bugzoo", "climb")) { room.api.tried("bugzoo", "climb"); $("mu-more").hidden = true; }
    if (atBottom) room.opened = true;
    if (scrollY < 60) $("mu-more").hidden = true;   // nothing more above: no pill
    const [b, k] = K(), bar = chips.getBoundingClientRect().bottom, mid = (bar + innerHeight) / 2, sy = (mid - b.top) / k;
    let on = 0; T.ZONES.forEach((z, i) => { if (sy >= z.y && sy < (i ? T.ZONES[i - 1].y : 1e9)) on = i; });
    if (scrollY < 4) on = T.ZONES.length - 1;   // the very top: the treetop's chip
    chips.querySelectorAll(".mu-chip").forEach((el, i) => { el.classList.toggle("on", i === on); if (i === on) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current"); });
  }
  // climbing to a level lands with its bottom at the bottom of the screen (the roots: the very bottom; the treetop: the top)
  function jump(i) {
    const z = T.ZONES[i]; if (!z || !room) return;
    const [b, k] = K(), de = document.documentElement;
    const y = i === 0 ? de.scrollHeight : i === T.ZONES.length - 1 ? 0 : b.top + scrollY + z.foot * k - innerHeight;
    window.scrollTo({ top: Math.max(0, y), behavior: calm() ? "auto" : "smooth" });
  }

  // ---------------- new beetles crawl in ----------------
  const KEY = "cozy.museum.bugs";
  function shownSave() { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && Array.isArray(v.shown) ? v.shown.filter((x) => typeof x === "string") : []; } catch (e) { return []; } }
  function markShown(ids) { const v = shownSave(); ids.forEach((id) => { if (v.indexOf(id) < 0) v.push(id); }); try { localStorage.setItem(KEY, JSON.stringify({ shown: v })); } catch (e) { /* private mode: they crawl in again next time */ } }
  function hasSave() { try { return localStorage.getItem("beetlematch.v1") != null; } catch (e) { return false; } }
  // the way each one walks in: its own heading if it has one, else the way it faces when it sits
  function heading(id) { const s = T.SPOTS[id], q = T.spot(id); return s[5] == null ? q[3] : s[5]; }
  function crawl(queue) {
    const still = calm(), r = room, show = r.show = { left: queue.slice(), skip: null };
    show.skip = (e) => { if (e.type === "keydown" && e.key !== "Escape" && e.key !== " " && e.key !== "Enter") return; e.preventDefault(); e.stopPropagation(); finish(); };
    addEventListener("pointerdown", show.skip, true); addEventListener("keydown", show.skip, true);
    const k = document.createElement("div"); k.id = "mu-skip"; k.className = "mu-skip bt-skip"; k.textContent = queue.length > 1 ? "New beetles! Tap to skip" : "A new beetle! Tap to skip"; document.body.appendChild(k);
    function finish() { if (room !== r || !r.show) return; const left = r.show.left.slice(); endShow(); markShown(left); left.forEach((id) => place(id, true)); updateSigns(); tip(); }
    // climbing order: the roots first, then up; inside a level, bottom first; each screenful a group
    const order = { roots: 0, floor: 1, trunk: 2, top: 3 };
    const ids = queue.slice().sort((a, b) => order[T.SPOTS[a][0]] - order[T.SPOTS[b][0]] || T.spot(b)[1] - T.spot(a)[1]);
    const groups = []; ids.forEach((id) => { const y = T.spot(id)[1], g = groups[groups.length - 1];
      if (g && T.SPOTS[g.ids[0]][0] === T.SPOTS[id][0] && g.y0 - y < 380) { g.ids.push(id); g.top = y; } else groups.push({ ids: [id], y0: y, top: y }); });
    let gi = 0;
    const next = () => {
      if (room !== r || !r.show) return;
      if (gi >= groups.length) { endShow(); tip(); return; }
      const g = groups[gi++];
      // bring the group into view, above the skip pill
      const [b, kk] = K(), bar = $("mu-chips").getBoundingClientRect().bottom, room2 = innerHeight - bar - 110, mid = (g.y0 + g.top) / 2;
      const want = b.top + scrollY + mid * kk - bar - room2 / 2;
      window.scrollTo({ top: Math.max(0, want), behavior: still ? "auto" : "smooth" });
      let at = still ? 250 : 650;
      g.ids.forEach((id) => { later(at, () => walkIn(id, still)); at += still ? 260 : 420; });
      later(at + (still ? 500 : 1900), next);
    };
    later(still ? 150 : 400, next);
  }
  // one beetle walks in: from a little way behind it, facing its way, waddling; then it turns to sit as it likes
  function walkIn(id, still) {
    const r = room, el = r.sc.querySelector(`.bt-b[data-b="${CSS.escape(id)}"]`), q = T.spot(id); if (!el || !q) return;
    const [, kk] = K(), a = heading(id) * Math.PI / 180, dist = Math.min(70, q[2] * 1.6), dx = -Math.sin(a) * dist * kk, dy = Math.cos(a) * dist * kk;
    const rot = el.querySelector(".rot");
    el.classList.remove("bt-held");
    if (still) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: "backwards" }); arrive(id, el); return; }
    rot.style.transition = "none"; rot.style.transform = `rotate(${heading(id).toFixed(0)}deg)`;
    el.classList.add("bt-walk");
    const go = el.animate([{ transform: `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px))`, opacity: 0 }, { opacity: 1, offset: .18 }, { transform: "translate(-50%, -50%)", opacity: 1 }],
      { duration: 1500, easing: "cubic-bezier(.3,.1,.5,1)", fill: "backwards" });
    go.onfinish = () => { if (room !== r) return; el.classList.remove("bt-walk"); rot.style.transition = ""; void rot.offsetWidth; rot.style.transform = `rotate(${q[3].toFixed(0)}deg)`; arrive(id, el); };
  }
  function arrive(id, el) {
    const r = room; if (!r || !r.show) return;
    r.show.left = r.show.left.filter((x) => x !== id); markShown([id]);
    const w = r.sc.querySelector(`.bt-wait[data-w="${CSS.escape(id)}"]`); if (w) { w.classList.add("bye"); later(500, () => w.remove()); }
    const now = Date.now(); if (!r.lastStep || now - r.lastStep > 200) { r.lastStep = now; snd("step", { going: true }); }   // several at once: one step sound and buzz for them all
    r.hold.delete(id); updateSigns(); twinkleAt(el);
  }
  function place(id) { const r = room, el = r && r.sc.querySelector(`.bt-b[data-b="${CSS.escape(id)}"]`); if (!el) return; el.getAnimations().forEach((a) => a.cancel()); el.classList.remove("bt-held", "bt-walk"); const rot = el.querySelector(".rot"); rot.style.transition = ""; rot.style.transform = `rotate(${T.spot(id)[3].toFixed(0)}deg)`; r.hold.delete(id); const w = r.sc.querySelector(`.bt-wait[data-w="${CSS.escape(id)}"]`); if (w) w.remove(); }
  function endShow(quiet) {
    const r = room; if (!r || !r.show) return; const sh = r.show; r.show = null;
    removeEventListener("pointerdown", sh.skip, true); removeEventListener("keydown", sh.skip, true);
    const k = $("mu-skip"); if (k) k.remove();
    if (!quiet && sh.left.length) markShown(sh.left);
  }
  // the zone signs count each beetle as it settles
  function updateSigns() {
    const r = room; if (!r) return; const c = counts(r.list, r.hold);
    r.sc.querySelectorAll("svg.bt-bg text").forEach((t) => { const z = T.ZONES.find((q) => t.textContent.indexOf(q.sign === "TREETOP" ? "TREETOP" : q.sign) === 0); if (z) t.textContent = `${z.sign} · ${c[z.id][0]} of ${c[z.id][1]}`; });
  }
  const SPARK = `<svg viewBox="-6 -6 12 12"><path d="M0,-5.5 Q1.3,-1.3 5.5,0 Q1.3,1.3 0,5.5 Q-1.3,1.3 -5.5,0 Q-1.3,-1.3 0,-5.5Z" fill="#fffaf0" stroke="#7a4e32" stroke-width=".9" stroke-linejoin="round"/></svg>`;
  function twinkleAt(el) {
    const r = room; if (!r) return; const b = el.getBoundingClientRect(), s = r.sc.getBoundingClientRect();
    const t = document.createElement("i"); t.className = "mu-twk"; t.setAttribute("aria-hidden", "true"); t.innerHTML = SPARK;
    t.style.left = pct((b.right - s.left) / s.width * T.W - 2, T.W); t.style.top = pct((b.top - s.top) / s.width * T.W + 2, T.H);
    r.sc.appendChild(t); later(1700, () => t.remove());
  }

  // ---------------- the playthings ----------------
  const flash = (el, c, ms) => { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); later(ms, () => el.classList.remove(c)); };
  const rest = {};
  const ready = (k, ms) => { const now = Date.now(); if ((rest[k] || 0) > now) return false; rest[k] = now + ms; return true; };
  // something small laid over the scene for a moment: at x, y (scene units), w wide
  function bit(cls, x, y, w, html, ms, style) {
    const r = room; if (!r) return null; const el = document.createElement("i"); el.className = cls; el.setAttribute("aria-hidden", "true");
    el.style.left = pct(x, T.W); el.style.top = pct(y, T.H); if (w) el.style.width = pct(w, T.W); if (style) el.setAttribute("style", el.getAttribute("style") + ";" + style);
    el.innerHTML = html || ""; r.sc.appendChild(el); later(ms, () => el.remove()); return el;
  }
  const SPORE = `<svg viewBox="-4 -4 8 8"><circle r="3" fill="#fffaf0" stroke="#7a4e32" stroke-width="1.1"/></svg>`;
  function spores(x, y, n, spread) { for (let j = 0; j < n; j++) bit("bt-spore", x + (j - (n - 1) / 2) * spread, y, 6 + (j % 3), SPORE, 2400, `--dx:${((j % 2 ? 1 : -1) * (4 + j * 3)).toFixed(0)}px;animation-delay:${(j * .07).toFixed(2)}s`); }
  const LEAFS = ["#67b46f", "#86c97f", "#519d5d"];
  const leafSvg = (c) => `<svg viewBox="-7 -12 14 14"><path d="M0,0 C5,-3 4,-9 0,-11 C-4,-9 -5,-3 0,0Z" fill="${c}" stroke="#7a4e32" stroke-width="1.4" stroke-linejoin="round"/><path d="M0,-1 L0,-9" stroke="#7a4e32" stroke-width="1"/></svg>`;
  const ringSvg = `<svg viewBox="-20 -7 40 14"><ellipse rx="18" ry="5" fill="none" stroke="#fffaf0" stroke-width="2.2"/></svg>`;
  const STAR = `<svg viewBox="0 -8 120 16"><path d="M8,0 L104,-3.2 L104,3.2 Z" fill="#fff4c8" stroke="#7a4e32" stroke-width="1.2" stroke-linejoin="round"/><path d="M110,-7 Q111,-1 117,0 Q111,1 110,7 Q109,1 103,0 Q109,-1 110,-7Z" fill="#fffdf6" stroke="#7a4e32" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  function playToy(name) {
    const r = room, el = r.sc.querySelector(`.bt-toy-${name}`); if (!el) return;
    const still = calm(); r.api.tried("bugzoo", "t-" + name);
    if (name === "snail") { if (!ready("snail", 2600)) return; snd("shloop"); flash(el, "go", 2400); }
    else if (name === "shrooms") { if (!ready("shrooms", 900)) return; snd("puff"); flash(el, "go", 700); if (!still) spores(48, T.Y(1786), 5, 12); }
    else if (name === "acorn") { if (!ready("acorn", 1200)) return; snd("tok"); flash(el, "go", 1000); }
    else if (name === "worm") { if (!ready("worm", 1600)) return; snd("squish"); flash(el, "go", 1500); }
    else if (name === "ammonite") { if (!ready("ammonite", 1400)) return; snd("ting"); flash(el, "go", 1300); }
    else if (name === "moon") { if (!ready("moon", 3000)) return; snd("whee"); flash(el, "go", 900);
      if (!still) { const n = (r.stars = (r.stars || 0) + 1), y = 40 + (n % 3) * 42; bit("bt-star", 250 - (n % 2) * 40, y, 120, STAR, 1500); } }
  }
  function ripple(x, y) { if (!ready("pool", 350)) return; room.api.tried("bugzoo", "t-pool"); snd("plip"); const still = calm(); [0, 1, 2].forEach((j) => { if (!still || !j) bit("bt-ring", x, Math.max(T.POOL.line + 6, y), 40, ringSvg, 1800, `animation-delay:${j * .28}s`); }); }
  function rustle(x, y) { if (!ready("rustle", 700)) return; room.api.tried("bugzoo", "t-leaves"); snd("rustle"); if (calm()) return;
    for (let j = 0; j < 4; j++) bit("bt-fall", x + (j - 1.5) * 18, y + (j % 2) * 8, 17, leafSvg(LEAFS[j % 3]), 3000, `--dx:${((j % 2 ? 1 : -1) * (14 + j * 6))}px;animation-delay:${(j * .14).toFixed(2)}s`); }
  function blink(x, y) { if (!ready("flies", 900)) return; room.api.tried("bugzoo", "t-flies"); snd("twinkle");
    room.sc.querySelectorAll(".bt-fly").forEach((f) => { const fx = parseFloat(f.style.left) / 100 * T.W, fy = parseFloat(f.style.top) / 100 * T.H; if (Math.hypot(fx - x, fy - y) < 220) flash(f, "go", 1300); });
    if (!calm()) for (let j = 0; j < 3; j++) bit("bt-newfly", x + (j - 1) * 26, y + 10 + (j % 2) * 10, 22, `<svg viewBox="-13 -13 26 26"><circle r="12" fill="#ffe878" opacity=".16"/><circle r="7" fill="#ffe878" opacity=".3"/><circle r="2.8" fill="#fff4a8"/></svg>`, 2600, `animation-delay:${j * .18}s`); }
  function fungus(x, y) { if (!ready("fungus", 900)) return; room.api.tried("bugzoo", "t-fungus"); snd("puff"); if (!calm()) spores(x, y, 4, 10); }

  // where a tap in the scene lands, in scene units
  const at = (e) => { const [b, k] = K(); return [(e.clientX - b.left) / k, (e.clientY - b.top) / k]; };
  function region(x, y) {
    const P = T.POOL; if (x > P.x0 + 4 && x < P.x1 - 4 && y > P.line - 8 && y < P.bot - 4) return "pool";
    const Y = T.Y;   // the scene is the grown tree (update 3); these places were set in the first tree's coordinates
    if ((Math.abs(x - 300) < 26 && y > Y(1404) && y < Y(1430)) || (Math.abs(x - 92) < 26 && y > Y(1660) && y < Y(1680))) return "fungus";   // the lower shelves (the beetles sit on the upper ones)
    if (y < 300 && !(Math.hypot(x - 322, y - 72) < 40)) return "sky";
    if (y >= 230 && y < Y(960)) return "leaves";
    if ((y > Y(1050) && y < Y(1120) && x < 60) || (y > Y(1410) && y < Y(1470) && x > 340)) return "leaves";
    return null;
  }
  function click(e, el) {
    if (!room) return false;
    if (el.closest("#mu-all") || el.closest("#mu-mark") || el.closest("#mu-snd")) return false;
    const sec = el.closest("[data-sec]"); if (sec) { snd("tap", { buzz: "select" }); jump(+sec.dataset.sec); return true; }
    if (el.closest("#mu-more")) { snd("tap", { buzz: "select" }); jump(1); room.api.tried("bugzoo", "climb"); $("mu-more").hidden = true; return true; }
    if (el.closest(".bt-links a")) return false;
    const sc = el.closest("#mu-scene"); if (!sc) return false;
    if (el.closest(".mu-welcome")) return false;
    let b = el.closest(".bt-b");
    const tg = el.closest("[data-bz]"); if (tg && !b) { playToy(tg.dataset.bz); return true; }
    if (!b) {   // a plaything is never a near miss (the shelf fungus under the Hercules beetle, the pool)
      const [x, y] = at(e), what = region(x, y);
      if (what === "pool") { ripple(x, y); return true; } if (what === "fungus") { fungus(x, y - 10); return true; } }
    if (!b && e.detail) {   // a near miss still finds its beetle: the nearest one within 26px
      let bd = 26; sc.querySelectorAll(".bt-b").forEach((q) => { const r = q.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < bd) { bd = d; b = q; } });
    }
    if (b) { snd("tap", { buzz: "select" }); room.api.openCard(+b.dataset.i); return true; }
    const [x, y] = at(e), what = region(x, y);
    if (what === "sky") blink(x, y); else if (what === "leaves") rustle(x, y);
    return true;
  }

  // ---------------- finding the playthings: a twinkle now and then by one not tried yet (on screen), and a one-time tip ----------------
  const HINTS = [["t-pool", 196, 2846], ["t-acorn", 300, 2458], ["t-worm", 250, 2104], ["t-ammonite", 350, 2530], ["t-snail", 324, 1902], ["t-shrooms", 50, 1786], ["t-fungus", 304, 1418], ["t-leaves", 300, 440], ["t-moon", 322, 72], ["t-flies", 120, 150]]
    .map(([n, x, y]) => [n, x, T.Y(y)]);
  function hint() {
    const r = room; if (!r || r.show || document.hidden || document.querySelector(".mu-modal:not([hidden])")) return;
    const [b, k] = K(), left = HINTS.filter(([n, , y]) => !r.api.isTried("bugzoo", n) && b.top + y * k > 120 && b.top + y * k < innerHeight - 60); if (!left.length) return;
    const [, x, y] = left[(r.hn = (r.hn || 0) + 1) % left.length]; bit("mu-twk", x, y, 18, SPARK, 1700);
  }
  function tip() {
    const r = room; if (!r || r.empty) return; let seen = []; try { const v = JSON.parse(localStorage.getItem("cozy.museum.tips") || "null"); seen = Array.isArray(v) ? v : []; } catch (e) { seen = []; }
    if (seen.indexOf("bugtree") >= 0) return;
    later(1400, () => { if (r.show || document.querySelector(".mu-modal:not([hidden])")) return; const p = bit("mu-tip bt-tip", 196, T.Y(2760), 0, "", 6500); if (!p) return; p.textContent = "Psst... try tapping around!"; later(6000, () => p.classList.add("bye"));
      try { localStorage.setItem("cozy.museum.tips", JSON.stringify(seen.concat("bugtree"))); } catch (e) { /* fine */ } });
  }

  window.MUSEUM_BUGZOO = { draw, home, stop, click, voice, VOICE, get on() { return !!room; } };
})();
