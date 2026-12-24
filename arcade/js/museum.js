/* Cozy Arcade Museum: the page (museum.html). App only: js/museum-gate.js has already sent everyone else to the town.
 *
 * Views, by the address's #: "" the entrance hall; #aquarium, #cafe, #bugzoo a room; #aquarium/all (and so on) that
 * room's collection menu, a scrolling grid. Tapping anything on show opens its plaque card; tapping a portrait
 * opens that person's credits card. Arrows on a card step through the set; swiping is never needed.
 *
 * Reads (never writes) fins-frosting-v1 and beetlematch.v1 through museum-data.js, which also holds the
 * secret-tier rule. Stores nothing of its own. The café's guest, drink and treat are a new draw on every visit. */
(function () {
  "use strict";
  const G = window.COZY_MUSEUM || { on: false, q: "" };
  if (!G.on) return;   // the gate is already sending this visitor to the town
  const D = window.MUSEUM_DATA, A = window.MUSEUM_ART, F = window.MUSEUM_FISH;
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const buzz = (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } };

  // ---------- the three rooms ----------
  const ROOMS = {
    aquarium: { kind: "fish", name: "Aquarium", things: "sea friends", plaque: "Sea friends", game: "Two by Two", hint: "Tap a sea friend to read its plaque." },
    cafe: { kind: "cupcake", name: "Café", things: "cupcakes", plaque: "The cupcake menu", game: "Two by Two", hint: "Tap a cupcake to read its plaque." },
    bugzoo: { kind: "beetle", name: "Bug Zoo", things: "beetles", plaque: "The beetle book", game: "Beetle Match", hint: "Tap a beetle to read its plaque." },
  };
  const ORDER = ["aquarium", "cafe", "bugzoo"];

  // Two by Two's own cupcake drawings (its stickers.js). If that file is missing, the cupcakes simply have no picture.
  const CAKE_URL = [];
  const cakeUrl = (i) => {
    if (CAKE_URL[i] === undefined) { try { CAKE_URL[i] = window.FF_STICKERS.cupcake[i]() || ""; } catch (e) { CAKE_URL[i] = ""; } }
    return CAKE_URL[i];
  };
  const artOf = (kind, it) => kind === "fish" ? F.draw(it.id)
    : kind === "cupcake" ? (cakeUrl(it.tier - 1) ? `<img src="${cakeUrl(it.tier - 1)}" alt="">` : "<svg viewBox=\"0 0 10 10\"></svg>")
    : `<img src="${esc(it.img)}" alt="" loading="lazy" decoding="async">`;
  const countLine = (room) => { const c = D.count(ROOMS[room].kind); return `${c.got} of ${c.of} ${ROOMS[room].things}`; };

  // ---------- today's café guest (a new draw every visit), dressed in their closet outfit by the closet's own code ----------
  const drink = pick(A.DRINKS), treat = pick(A.TREATS);
  let guest = null;   // { id, name } once the closet's drawings have loaded
  function guestSvg(box) {
    const V = window.COZY_VISIT; if (!guest || !V) return "";
    let s = null; try { s = V.drawFriend(guest.id, { viewBox: "-50 -40 300 290" }); } catch (e) { s = null; }
    if (typeof s !== "string" || !/^\s*<svg[\s>]/.test(s)) return "";
    return s.replace(/^\s*<svg/, `<svg x="${box.x.toFixed(1)}" y="${box.y.toFixed(1)}" width="${box.w.toFixed(1)}" height="${box.h.toFixed(1)}"`);
  }
  function seatGuest() {
    const h = $("muHallGuest"); if (h) h.innerHTML = guestSvg(A.guestBox(A.HALL.TX, A.HALL.TY, 1));
    const c = $("muCafeGuest"); if (c) { const [x, y, k] = A.CAFE.table; c.innerHTML = guestSvg(A.guestBox(x, y, k)); }
    const sc = $("mu-scene"); if (sc && route.room === "cafe" && guest) sc.setAttribute("aria-label", `The café. ${guest.name} is in today, with ${drink.name} and ${treat.name}.`);
  }
  function loadGuest() {
    const s = document.createElement("script"); s.src = "../dress-up/js/visit.js"; s.async = true;
    s.onload = () => {
      const V = window.COZY_VISIT; if (!V || typeof V.drawFriend !== "function") return;
      Promise.resolve(V.ready).then(() => {
        const cast = (V.friends() || []).filter((f) => f && typeof f.id === "string");
        if (!cast.length) return;
        guest = pick(cast); seatGuest();
      }).catch(() => { /* the table stays set, with nobody at it */ });
    };
    document.head.appendChild(s);
  }

  // ---------- routing ----------
  let route = { room: null, all: false };
  function parse() {
    const [r, sub] = location.hash.replace(/^#/, "").split("/");
    return ROOMS[r] ? { room: r, all: sub === "all" } : { room: null, all: false };
  }
  const go = (hash) => { if (location.hash.replace(/^#/, "") === hash) show(); else location.hash = hash; };

  function header() {
    const r = route.room ? ROOMS[route.room] : null, back = $("mu-back");
    $("mu-back-ic").innerHTML = A.ICON.back + (r ? "" : A.ICON.town);
    $("mu-back-t").textContent = !r ? "Town" : route.all ? r.name : "Museum";
    back.setAttribute("href", !r ? "town.html" + G.q : "#" + (route.all ? route.room : ""));
    back.setAttribute("aria-label", !r ? "Back to the town" : route.all ? `Back to the ${r.name}` : "Back to the museum's hall");
    $("mu-h").textContent = !r ? "Museum" : route.all ? r.plaque : r.name;
    $("mu-sub").textContent = !r ? "your collections, on show" : countLine(route.room);
    $("mu-mark").innerHTML = A.ICON.museum;
    document.title = r ? `${r.name}: Cozy Arcade Museum` : "Cozy Arcade Museum";
  }

  // ---------- the entrance hall ----------
  function drawHall() {
    $("mu-hall-art").innerHTML = A.hall({ fish: (id) => F.inner(id), cake: cakeUrl, drink, treat });
    const thumb = { aquarium: F.draw("clownfish"), cafe: cakeUrl(1) ? `<img src="${cakeUrl(1)}" alt="">` : "", bugzoo: `<img src="../beetle-match/img/beetles/golden.svg" alt="">` };
    const fill = { aquarium: "#cfeaf7", cafe: "#ffe9c4", bugzoo: "#dcefc4" };
    $("mu-cards").innerHTML = ORDER.map((id) => `<button type="button" class="mu-door-card" data-room="${id}">
      <span class="pic" style="background:${fill[id]}">${thumb[id]}</span><b>${ROOMS[id].name}</b><small>${countLine(id)}</small><span class="go">Go in${A.ICON.next}</span></button>`).join("");
    seatGuest();
  }

  // ---------- the rooms ----------
  // one thing on show, as a button over the scene: x, y, w in scene units (W wide, H tall)
  function item(it, i, x, y, w, W, H, o = {}) {
    const lock = !it.found, label = lock ? "Not found yet" : it.name;
    return `<button type="button" class="mu-it${lock ? " locked" : ""}${o.walk ? " walk" : ""}" data-i="${i}" aria-label="${esc(label)}" style="left:${(100 * x / W).toFixed(2)}%;top:${(100 * y / H).toFixed(2)}%;width:${(100 * w / W).toFixed(2)}%">
      <span class="rot"${o.rot ? ` style="transform:rotate(${o.rot}deg)"` : ""}><span class="mv" style="animation-duration:${(4 + (i * 7 % 10) * .3).toFixed(1)}s;animation-delay:${(-(i * 13 % 17) * .4).toFixed(1)}s">${o.art}</span></span>${lock ? `<span class="mu-q" aria-hidden="true">?</span>` : ""}</button>`;
  }
  let list = [];   // what the open room shows, in the order the cards step through
  function drawRoom() {
    const id = route.room, R = ROOMS[id], sc = $("mu-scene");
    list = D.shown(R.kind);
    const c = D.count(R.kind);
    $("mu-room").className = "mu-view mu-room-" + id;
    $("mu-all").innerHTML = `${A.ICON.plaque}<span class="t">${esc(R.plaque)}<small>${c.got} of ${c.of} found in ${esc(R.game)}</small></span><span class="go">See all${A.ICON.next}</span>`;
    $("mu-hint").textContent = R.hint;
    sc.setAttribute("role", "group"); sc.setAttribute("aria-label", "The " + R.name);
    if (id === "aquarium") {
      const T = A.TANK; sc.style.setProperty("--ar", T.w / T.h);
      sc.innerHTML = A.tankRoom() + list.map((it, i) => { const p = T.at[it.id]; return p ? item(it, i, p[0], p[1], p[2], T.w, T.h, { art: F.draw(it.id, { flip: !!p[3] }) }) : ""; }).join("");
    } else if (id === "cafe") {
      const C = A.CAFE, rows = Math.max(3, Math.ceil(list.length / 4)), [x, y, w, h] = C.caseBox; sc.style.setProperty("--ar", C.w / C.h);
      const cells = list.map((it, i) => `<button type="button" class="mu-it${it.found ? "" : " locked"}" data-i="${i}" aria-label="${esc(it.found ? it.name : "Not found yet")}"><span class="mv">${artOf("cupcake", it)}</span>${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</button>`).join("");
      sc.innerHTML = A.cafeRoom({ rows, drink, treat }) + `<div class="mu-case" style="left:${100 * x / C.w}%;top:${100 * y / C.h}%;width:${100 * w / C.w}%;height:${100 * h / C.h}%;grid-template-rows:repeat(${rows},1fr)">${cells}</div>`;
      seatGuest();
    } else {
      const Z = A.ZOO; sc.style.removeProperty("--ar");
      const bugs = list.map((it, i) => { const p = Z.spots[i % Z.spots.length]; return item(it, i, p[0], p[1], 38, Z.w, Z.h, { art: artOf("beetle", it), rot: p[2], walk: !!p[3] }); }).join("");
      sc.innerHTML = A.zooRoom() + bugs + (list.length ? "" : `<p class="mu-empty">${beetlesFailed ? "The beetles are hiding just now. Come back in a moment." : "The beetles are on their way."}</p>`);
    }
  }
  function drawList() {
    const R = ROOMS[route.room], c = D.count(R.kind);
    list = D.shown(R.kind);
    let order = list.map((it, i) => i), head = () => "";
    if (R.kind === "beetle") {   // found first, then the ones still to find, each under its heading
      const got = order.filter((i) => list[i].found), not = order.filter((i) => !list[i].found);
      order = got.concat(not);
      head = (k) => k === 0 && got.length ? `<h2 class="mu-section">Found</h2>` : k === got.length && not.length ? `<h2 class="mu-section">Not found yet</h2>` : "";
      list = order.map((i) => list[i]); order = list.map((it, i) => i);
    }
    $("mu-intro").textContent = c.of ? `${c.got} of ${c.of} ${R.things} found in ${R.game}. Tap one to read its plaque.` : "Nothing here just yet.";
    $("mu-grid").innerHTML = order.map((i, k) => { const it = list[i];
      return `${head(k)}<button type="button" class="mu-cell${it.found ? "" : " locked"}" data-i="${i}"><span class="art">${artOf(R.kind, it)}${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</span><b>${it.found ? esc(it.name) : "Not found yet"}</b></button>`; }).join("");
  }

  function show() {
    closeCard(true);
    route = parse();
    header();
    $("mu-hall").hidden = !!route.room; $("mu-room").hidden = !route.room || route.all; $("mu-list").hidden = !route.room || !route.all;
    if (!route.room) drawHall(); else if (route.all) drawList(); else drawRoom();
    window.scrollTo(0, 0);
  }

  // ---------- the plaque card and the credits card ----------
  let card = null, lastFocus = null;   // card: { type: "item", i } or { type: "person", name }
  const NAMES = Object.keys(A.PEOPLE);
  function cardHtml() {
    const nav = (n, of, what) => `<div class="nav"><button type="button" data-step="-1" aria-label="Previous ${what}">${A.ICON.back}</button><span>${n} of ${of}</span><button type="button" data-step="1" aria-label="Next ${what}">${A.ICON.next}</button></div>`;
    const close = `<button type="button" class="close" data-close>Close</button>`;
    if (card.type === "person") {
      const p = A.PEOPLE[card.name];
      return `<div class="art person"><svg viewBox="-11 -9 122 142" aria-hidden="true">${frameFor(card.name)}</svg></div>
        <p class="eyebrow">Very special thanks</p><h2 id="mu-card-h">${esc(card.name)}</h2><p class="fact">${esc(p.line)}</p>${nav(NAMES.indexOf(card.name) + 1, NAMES.length, "portrait")}${close}`;
    }
    const R = ROOMS[route.room], it = list[card.i], bg = { fish: "#cfeaf7", cupcake: "#fff1dc", beetle: "#e7f1cf" }[R.kind];
    return `<div class="art${it.found ? "" : " locked"}" style="background:${bg}">${artOf(R.kind, it)}${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</div>
      <h2 id="mu-card-h">${it.found ? esc(it.name) : "Not found yet"}</h2>${it.found ? `<span class="from">${esc(it.from)}</span>` : ""}
      <p class="fact">${esc(it.found ? it.fact : it.how)}</p>${list.length > 1 ? nav(card.i + 1, list.length, "plaque") : ""}${close}`;
  }
  // the portrait in its frame, drawn large (the hall's frame, in the portrait's own units)
  function frameFor(name) {
    const p = A.PEOPLE[name], b = 9;
    return `<rect x="${-b}" y="${2 - b + 3}" width="${100 + 2 * b}" height="${116 + 2 * b}" rx="9" fill="#7a4e32"/>
      <rect x="${-b}" y="${2 - b}" width="${100 + 2 * b}" height="${116 + 2 * b}" rx="9" fill="#e0b04a" stroke="#7a4e32" stroke-width="2.8"/>
      <rect x="${-b + 4}" y="${2 - b + 4}" width="${100 + 2 * b - 8}" height="${116 + 2 * b - 8}" rx="5.5" fill="none" stroke="#b98a2c" stroke-width="1.7"/>
      <rect x="0" y="2" width="100" height="116" fill="${p.mat}"/><svg x="0" y="2" width="100" height="116" viewBox="0 2 100 116">${p.draw()}</svg>
      <rect x="0" y="2" width="100" height="116" rx="3" fill="none" stroke="#7a4e32" stroke-width="2.4"/>`;
  }
  function openCard(c) {
    if (!card) lastFocus = document.activeElement;
    card = c;
    $("mu-card").innerHTML = cardHtml();
    $("mu-modal").hidden = false; document.body.classList.add("mu-open");
    $("mu-card").scrollTop = 0; $("mu-card").focus({ preventScroll: true });
  }
  function closeCard(quiet) {
    if (!card) return;
    card = null; $("mu-modal").hidden = true; $("mu-card").innerHTML = ""; document.body.classList.remove("mu-open");
    if (!quiet && lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }
  function step(d) {
    if (!card) return;
    if (card.type === "person") { const n = NAMES.length; openCard({ type: "person", name: NAMES[(NAMES.indexOf(card.name) + d + n) % n] }); }
    else { const n = list.length; openCard({ type: "item", i: (card.i + d + n) % n }); }
  }

  // ---------- taps and keys ----------
  document.addEventListener("click", (e) => {
    const el = e.target.closest ? e.target : e.target.parentElement; if (!el) return;
    const st = el.closest("[data-step]"); if (st) { buzz("light"); step(+st.dataset.step); return; }
    if (el.closest("[data-close]") || el === $("mu-modal")) { closeCard(); return; }
    if (card) return;
    const person = el.closest("[data-person]"); if (person) { buzz("select"); openCard({ type: "person", name: person.dataset.person }); return; }
    const room = el.closest("[data-room]"); if (room) { buzz("select"); go(room.dataset.room); return; }
    if (el.closest("#mu-all")) { buzz("select"); go(route.room + "/all"); return; }
    const it = el.closest("[data-i]"); if (it && route.room) { buzz("select"); openCard({ type: "item", i: +it.dataset.i }); }
  });
  document.addEventListener("keydown", (e) => {
    if (card) {
      if (e.key === "Escape") { closeCard(); return; }
      if (e.key === "ArrowLeft") { step(-1); return; }
      if (e.key === "ArrowRight") { step(1); return; }
      if (e.key === "Tab") {   // keep the keyboard inside the card
        const f = [...$("mu-card").querySelectorAll("button")]; if (!f.length) return;
        const first = f[0], last = f[f.length - 1], at = document.activeElement;
        if (e.shiftKey && (at === first || at === $("mu-card"))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    const t = e.target.closest && e.target.closest(".mu-tap");   // the hall's doors and portraits are drawn, not buttons
    if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); t.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  });
  addEventListener("hashchange", show);
  document.addEventListener("visibilitychange", () => document.body.classList.toggle("mu-still", document.hidden));

  // ---------- go ----------
  let beetlesFailed = false;
  show();
  loadGuest();
  fetch("../beetle-match/img/beetles.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((b) => { D.setBeetles(b); })
    .catch(() => { beetlesFailed = true; })
    .then(() => { if (!card) { const y = window.scrollY; show(); window.scrollTo(0, y); } });
})();
