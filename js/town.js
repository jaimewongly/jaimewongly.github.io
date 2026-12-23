/* Cozy Arcade town (Jaime approved building it for real, 2026-12-23; spec: the hub notes' arcade-world-build-spec.md).
 * PREVIEW ONLY for now: town.html. The live home page (index.html, the List) is untouched until Jaime OKs the town
 * on her phone; then the List/Town toggle and the first-open tip go live there.
 *
 * Keys: reads arcade.played / arcade.favs (the List's own, so hearts and New! match), cozy.favourites (the closet's
 * favourite friends) and cozy.town (building versions, shared with the closet). Writes cozy.town, arcade.favs,
 * arcade.played, arcade.view (only when the toggle is used), arcade.towntip (the tip was dismissed) and
 * arcade.townseen (Town was opened, so the List's future "New!" badge on the toggle can go). */
(function () {
  "use strict";
  // Which first-open tip: "A" = a bubble under the List button, "B" = a bar in the Keep playing spot.
  // Still Jaime's pick (2026-12-23); town.html?tip=a or ?tip=b shows either one again for comparing.
  const TIP = "A";

  const T = window.TOWN_ART, IC = window.ARCADE_ICON || {};
  const HIDDEN = window.ARCADE_HIDDEN || [], KIND = window.ARCADE_KIND || {}, PLACE = window.ARCADE_PLACE || {};
  const GAMES = (window.ARCADE_GAMES || []).filter((g) => !HIDDEN.includes(g.id) && !g.soon);
  const BY = new Map(GAMES.map((g) => [g.id, g]));
  const $ = (id) => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  // ---------- storage (every read and write survives private mode) ----------
  const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const raw = (k) => { try { return ls ? ls.getItem(k) : null; } catch (e) { return null; } };
  const put = (k, v) => { try { ls && ls.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) { /* private mode */ } };
  const json = (k) => { try { const v = raw(k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } };
  const obj = (k) => { const v = json(k); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; };

  // ---------- games: places, played, favourites ----------
  const places = {};
  T.ORDER.forEach((id) => { places[id] = []; });
  const homeless = [];
  GAMES.forEach((g) => { const p = PLACE[g.id]; if (p && places[p] && p !== "clock") places[p].push(g); else homeless.push(g); });
  if (homeless.length) console.warn("town: games with no place (shown in the Town Square under New):", homeless.map((g) => g.id).join(", "));
  // inside a place, games keep the shelf order (games.js lists them best first already)

  const tapped = obj("arcade.played"), favs = obj("arcade.favs");
  const S = {
    json, num(k) { const n = parseFloat(raw(k)); return isFinite(n) ? n : 0; },
    keys(p) { try { return ls ? Object.keys(ls).filter((k) => k.startsWith(p)) : []; } catch (e) { return []; } },
    vals(o) { return o && typeof o === "object" ? Object.values(o).filter((v) => v != null && v !== false) : []; },
    size(o) { return o && typeof o === "object" ? Object.keys(o).length : 0; },
    time() { return ""; },
  };
  function hasSave(g) {   // the List's rule: any save key the game's read() asks for exists
    if (!g.read) return false;
    let found = false;
    const t = { ...S, json(k) { if (raw(k) != null) found = true; return S.json(k); }, num(k) { if (raw(k) != null) found = true; return S.num(k); },
      keys(p) { const r = S.keys(p); if (r.length) found = true; return r; } };
    try { g.read(t); } catch (e) { /* a changed save format still means it was played */ }
    return found;
  }
  const played = (g) => !!tapped[g.id] || hasSave(g);
  const isFav = (g) => !!favs[g.id];
  function toggleFav(id) {
    if (favs[id]) delete favs[id]; else favs[id] = Date.now();
    put("arcade.favs", favs);
    return !!favs[id];
  }
  const favGames = () => GAMES.filter(isFav).sort((a, b) => favs[b.id] - favs[a.id]);
  const lastPlayed = () => GAMES.filter((g) => tapped[g.id]).sort((a, b) => tapped[b.id] - tapped[a.id])[0] || null;

  // ---------- building versions (cozy.town, shared with the closet's Town tab) ----------
  function loadPick() {
    const v = obj("cozy.town"), pick = {};
    T.ORDER.forEach((id) => { if (typeof v[id] === "string") pick[id] = T.version(id, v[id]).id; });
    return pick;
  }
  let pick = loadPick();
  function savePick(place, id) {
    const v = obj("cozy.town"); v.v = 1; v[place] = id; put("cozy.town", v);
    pick[place] = id;
  }
  const swappable = () => T.ORDER.filter((id) => (T.BUILDINGS[id] || []).length > 1);

  // ---------- friends: up to 5 favourites from the closet, then today's fill-ins ----------
  // Party pictures are 220 tall; width / height. Pickle and Camel fill their whole frame (the others leave hat room),
  // so they're drawn at 0.8 until the pictures are re-exported (dress-up, 2026-12-23).
  const PARTY = { luigi: 147, capy: 132, skunky: 175, baba: 139, jingles: 140, tumble: 147, rosie: 175, lion: 150, cheese: 131, leelee: 134, gator: 183, camel: 123 };
  const SMALL = { gator: 0.8, camel: 0.8 };
  const partyOf = (id) => PARTY[id] ? { id, img: `img/friends/party-${id}.png`, ar: PARTY[id] / 220, k: SMALL[id] || 1 } : null;
  let closetFavs = [];
  try { const f = json("cozy.favourites"); if (Array.isArray(f)) closetFavs = f.filter((x) => typeof x === "string").slice(0, 5); } catch (e) { /* none */ }
  function rng(seed) {   // a small seeded PRNG: the same fill-ins all day, a new draw tomorrow
    let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
  let dressed = {};   // favourites drawn in their closet outfits, once the closet's module has loaded
  function friends() {
    const mine = closetFavs.map((id) => dressed[id] || partyOf(id)).filter(Boolean);
    const r = rng(today()), cast = Object.keys(PARTY).filter((id) => !closetFavs.includes(id));
    for (let i = cast.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cast[i], cast[j]] = [cast[j], cast[i]]; }
    const list = mine.slice(0, 5);
    for (const id of cast) { if (list.length >= 5) break; list.push(partyOf(id)); }
    return list;
  }
  // the closet's own drawings, so favourites wear their outfits (as on the List's hill); a failure keeps the pictures
  const DK = 0.195;   // closet drawing units -> map units (matched by eye to the party pictures)
  function dressFavourites() {
    if (!closetFavs.length) return;
    const SRC = "../dress-up/js/visit.js";
    const s = document.createElement("script"); s.src = SRC; s.async = true;
    const fail = setTimeout(() => { s.onload = null; }, 10000);
    s.onload = () => {
      clearTimeout(fail);
      const V = window.COZY_VISIT;
      if (!V || typeof V.drawFriend !== "function") return;
      Promise.resolve(V.ready).then(() => {
        const box = document.createElement("div");
        box.style.cssText = "position:absolute;left:-9999px;top:0;width:240px;height:290px;visibility:hidden";
        document.body.appendChild(box);
        closetFavs.forEach((id) => {
          try {
            const svg = V.drawFriend(id);
            if (typeof svg !== "string" || !/^\s*<svg[\s>]/.test(svg)) return;
            box.innerHTML = svg;
            const el = box.querySelector("svg"); if (!el) return;
            el.setAttribute("width", "240"); el.setAttribute("height", "290");
            const b = el.getBBox(); if (!(b.width > 20 && b.height > 20)) return;
            const pad = 3, w = b.width + 2 * pad, h = b.height + 2 * pad;
            el.setAttribute("viewBox", `${b.x - pad} ${b.y - pad} ${w} ${h}`);
            el.removeAttribute("width"); el.removeAttribute("height"); el.removeAttribute("class"); el.removeAttribute("style");
            el.setAttribute("overflow", "visible");
            el.querySelectorAll('[vector-effect="non-scaling-stroke"]').forEach((e) => { e.removeAttribute("vector-effect"); e.setAttribute("stroke-width", "4"); });
            // ids inside the drawing must not clash with the map's or another friend's
            let out = el.outerHTML;
            const ids = [...out.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
            ids.forEach((x) => { out = out.split(`"${x}"`).join(`"tw-${id}-${x}"`).split(`#${x})`).join(`#tw-${id}-${x})`).split(`"#${x}"`).join(`"#tw-${id}-${x}"`); });
            dressed[id] = { id, svg: out, ar: w / h, k: (h * DK) / 55 };
          } catch (e) { /* this friend keeps the picture */ }
        });
        box.remove();
        if (Object.keys(dressed).length) render();
      }).catch(() => {});
    };
    document.head.appendChild(s);
  }

  // ---------- the map ----------
  const wide = () => matchMedia("(min-width: 900px)").matches;
  let open = null;   // the place picked on desktop (its sign is pink)
  function counts() { const c = {}; T.ORDER.forEach((id) => { c[id] = places[id].length; }); return c; }
  function taps(isWide) {
    return `<g class="taps">${T.ORDER.map((id) => {
      const p = T.PLACES[id], [x, y, w, h] = p.tap, n = id === "clock" ? "" : `, ${places[id].length} games`;
      return `<rect class="tap" data-place="${id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="16" role="button" tabindex="0" aria-label="${esc(p.name)}: ${esc(p.sub)}${n}"/>`;
    }).join("")}</g>`;
  }
  function render() {
    const isWide = wide(), mid = !isWide && innerWidth > 500;   // tablets: the phone town centred, scenery either side
    let svg = T.draw({ wide: isWide || mid, pick, counts: counts(), friends: friends(), on: isWide ? open : null, hide: spotPlace });
    if (mid) {
      const m = $("map"), W = m.clientWidth || innerWidth, H = m.clientHeight || 652, vw = Math.min(1150, 652 * W / H);
      svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${(195 - vw / 2).toFixed(1)} 0 ${vw.toFixed(1)} 652"`).replace('preserveAspectRatio="xMinYMin slice"', 'preserveAspectRatio="xMidYMid meet"');
    }
    $("map").innerHTML = svg.replace(/<\/svg>\s*$/, taps(isWide) + "</svg>");
    drawSpot();
  }

  // ---------- tiles and sheets ----------
  const heart = (g) => `<button type="button" class="h" data-fav="${g.id}" aria-pressed="${isFav(g)}" aria-label="Favourite ${esc(g.name)}">${isFav(g) ? IC.heartOn || "" : IC.heartOff || ""}</button>`;
  const tile = (g) => `<li class="t"><a href="${g.url}" data-id="${g.id}" aria-label="Play ${esc(g.name)}"><img src="${g.img}" alt="" loading="lazy" decoding="async" width="480" height="480">
    ${played(g) ? "" : `<span class="new">New!</span>`}<b>${esc(g.name)}</b><i>${esc(KIND[g.id] || "")}</i></a>${heart(g)}</li>`;
  const X = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6,6 L18,18 M18,6 L6,18" stroke="#7a4e32" stroke-width="3" stroke-linecap="round"/></svg>`;
  const CHECK = `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5,12 L10,17 L19,7" fill="none" stroke="#7a4e32" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const BRUSH = (px) => `<svg viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><path d="M14,4 L20,10 L11,19 L5,13Z" fill="#bfe7e4" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/><path d="M5,13 L3,21 L11,19" fill="#ffe08a" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/></svg>`;
  const nextStop = (id) => { const i = T.ORDER.indexOf(id); for (let k = 1; k <= T.ORDER.length; k++) { const n = T.ORDER[(i + k) % T.ORDER.length]; if (n !== "clock" && places[n].length) return n; } return null; };

  function placeBody(id) {
    if (id === "clock") return favBody();
    const p = T.PLACES[id], list = places[id];
    const hop = nextStop(id);
    return `<div class="sh">${T.icon(id, pick[id], 52, 52)}<div><h2 id="sheet-h">${esc(p.name)}</h2><p>${list.length} games · ${esc(p.sub)}</p></div><button type="button" class="x" data-close aria-label="Close">${X}</button></div>
      <ul class="grid">${list.map(tile).join("")}${wide() && hop ? `<li class="t hop"><button type="button" data-place="${hop}">${T.icon(hop, pick[hop], 44, 40)}<b>Next stop: ${esc(T.PLACES[hop].name)}</b><small>or click any place on the map</small></button></li>` : ""}</ul>`;
  }
  function favBody() {
    const list = favGames();
    const extra = homeless.length ? `<h3 class="sub">New</h3><ul class="grid">${homeless.map(tile).join("")}</ul>` : "";
    return `<div class="sh"><div><h2 id="sheet-h">Your favourites</h2><p>${list.length ? `${list.length} game${list.length === 1 ? "" : "s"}` : "Heart a game to keep it here"}</p></div><button type="button" class="x" data-close aria-label="Close">${X}</button></div>
      ${list.length ? `<ul class="grid big">${list.map(tile).join("")}</ul>` : `<p class="empty">Tap the heart on any game, in a place on the map or in the List, and it waits for you here in the Town Square.</p>`}${extra}`;
  }
  function editBody(only) {
    const rows = (only ? [only] : swappable()).map((id) => {
      const list = T.BUILDINGS[id], cur = T.version(id, pick[id]).id, four = list.length >= 4;
      return `<section class="row"><h3>${esc(T.PLACES[id].name)}<small>now: ${esc(T.version(id, cur).name)}</small></h3>
        <div class="opts${four ? " c4" : ""}" role="radiogroup" aria-label="${esc(T.PLACES[id].name)}">${list.map((e) => `<button type="button" class="o${e.id === cur ? " on" : ""}" role="radio" aria-checked="${e.id === cur}" data-swap="${id}" data-v="${e.id}">${e.id === cur ? `<span class="ck">${CHECK}</span>` : ""}${T.icon(id, e.id, four ? 64 : 80, four ? 64 : 74)}<b>${esc(e.name)}</b></button>`).join("")}</div></section>`;
    }).join("");
    const title = only ? `Swap the ${T.PLACES[only].name}` : "Edit town";
    return `<div class="sh">${BRUSH(24)}<div><h2 id="sheet-h">${esc(title)}</h2><p>The games inside stay the same.</p></div><button type="button" class="x" data-close aria-label="Close">${X}</button></div>
      ${rows}<p class="saved">Saved on this phone, like your outfits.</p><button type="button" class="chip done" data-close>Done</button>`;
  }

  let sheetKind = null, sheetArg = null, spotPlace = null, lastFocus = null;
  function openSheet(kind, arg) {
    dismissTip();
    sheetKind = kind; sheetArg = arg;
    if (wide() && (kind === "place")) { open = arg; showPanel(); render(); return; }
    lastFocus = document.activeElement;
    const s = $("sheet");
    s.className = "sheet " + kind + (kind === "edit" && arg ? " only" : "");
    s.innerHTML = `<div class="grab" aria-hidden="true"></div><div class="sheet-in">${kind === "place" ? placeBody(arg) : kind === "favs" ? favBody() : editBody(arg)}</div>`;
    s.hidden = false; $("dim").hidden = false;
    document.body.classList.add("sheet-open");
    spotPlace = kind === "edit" && arg ? arg : null;
    render();
    s.tabIndex = -1; s.focus({ preventScroll: true });
  }
  function closeSheet() {
    if ($("sheet").hidden) return;
    $("sheet").hidden = true; $("dim").hidden = true; $("sheet").innerHTML = "";
    document.body.classList.remove("sheet-open");
    sheetKind = null; sheetArg = null;
    if (spotPlace) { spotPlace = null; render(); }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function refreshSheet() {
    if (!$("sheet").hidden && sheetKind) {
      const st = $("sheet").querySelector(".sheet-in").scrollTop;
      $("sheet").querySelector(".sheet-in").innerHTML = sheetKind === "place" ? placeBody(sheetArg) : sheetKind === "favs" ? favBody() : editBody(sheetArg);
      $("sheet").querySelector(".sheet-in").scrollTop = st;
    }
    if (wide()) showPanel();
  }
  // the building being swapped, lit up above the dimmed town
  function drawSpot() {
    const o = $("spot");
    if (!spotPlace || wide()) { o.hidden = true; o.innerHTML = ""; return; }
    o.hidden = false;
    o.innerHTML = `<svg viewBox="0 0 390 652" preserveAspectRatio="xMinYMin meet" font-family='ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif' aria-hidden="true">${T.spotlight(spotPlace, pick[spotPlace])}</svg>`;
  }

  // ---------- desktop side panel ----------
  function showPanel() {
    const el = $("panel");
    if (!wide()) { el.hidden = true; return; }
    el.hidden = false;
    if (open && open !== "clock") { el.innerHTML = placeBody(open); return; }
    const last = lastPlayed(), list = favGames();
    el.innerHTML = `<div class="sh"><div><h2>${open === "clock" ? "Your favourites" : "Welcome to town"}</h2><p>${list.length ? `${list.length} favourite game${list.length === 1 ? "" : "s"}` : "Click a place on the map to see its games"}</p></div>${open ? `<button type="button" class="x" data-close aria-label="Close">${X}</button>` : ""}</div>
      ${last ? `<a class="chip keep" href="${last.url}" data-id="${last.id}"><img src="${last.img}" alt=""><span><small>Keep playing</small><b>${esc(last.name)}</b></span></a>` : ""}
      ${list.length ? `<ul class="grid">${list.map(tile).join("")}</ul>` : `<p class="empty">Tap the heart on a game and it waits for you here.</p>`}
      ${homeless.length ? `<h3 class="sub">New</h3><ul class="grid">${homeless.map(tile).join("")}</ul>` : ""}
      <p class="hint">Click any place on the map to see its games.</p>`;
  }

  // ---------- header, bottom bar, search ----------
  function header() {
    const n = favGames().length;
    $("favn").textContent = n; $("favn").hidden = !n;
  }
  function bar() {
    const last = lastPlayed();
    if (tipShown === "B") {
      $("bar").innerHTML = `<div class="chip keep tipbar" role="note"><span><b>Prefer a simple list?</b><small>You can switch back any time</small></span><a class="go" href="index.html" data-view="list">Show list</a></div>`;
    } else if (last) {
      $("bar").innerHTML = `<a class="chip keep" href="${last.url}" data-id="${last.id}"><img src="${last.img}" alt=""><span><small>Keep playing</small><b>${esc(last.name)}</b></span><svg class="go-ic" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9,5 L16,12 L9,19" fill="none" stroke="#7a4e32" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;
    } else {
      $("bar").innerHTML = `<div class="chip keep hello"><span><b>Tap a place to see its games</b><small>Every game in the arcade lives somewhere in town</small></span></div>`;
    }
  }
  const norm = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['\u2019]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const HAY = new Map(GAMES.map((g) => [g.id, " " + norm([g.name, KIND[g.id] || "", g.blurb, ...(g.tags || []), T.PLACES[PLACE[g.id]] ? T.PLACES[PLACE[g.id]].name : ""].join(" "))]));
  function search() {
    const words = norm($("q").value).split(" ").filter(Boolean), out = $("results");
    $("q-clear").hidden = !$("q").value;
    if (!words.length) { out.hidden = true; out.innerHTML = ""; return; }
    dismissTip();
    const hits = GAMES.filter((g) => words.every((w) => HAY.get(g.id).includes(" " + w) || HAY.get(g.id).includes(w)));
    out.hidden = false;
    out.innerHTML = hits.length ? `<p class="rh">${hits.length} game${hits.length === 1 ? "" : "s"}</p><ul class="grid">${hits.map((g) => tile(g).replace("</a>", `<small class="where">${esc((T.PLACES[PLACE[g.id]] || T.PLACES.clock).name)}</small></a>`)).join("")}</ul>`
      : `<p class="rh">No games match “${esc($("q").value.trim())}”</p>`;
  }

  // ---------- the first-open tip ----------
  let tipShown = null;
  function setupTip() {
    const force = (q.get("tip") || "").toUpperCase();
    if (force === "A" || force === "B") tipShown = force;
    else if (!raw("arcade.towntip") && !lastPlayed()) tipShown = TIP;
    if (tipShown === "A") $("tipA").hidden = false;
    document.body.classList.toggle("tip-a", tipShown === "A");
  }
  function dismissTip() {
    if (!tipShown) return;
    tipShown = null; put("arcade.towntip", String(Date.now()));
    $("tipA").hidden = true; document.body.classList.remove("tip-a");
    bar();
  }

  // ---------- events ----------
  function go(e, a) { const id = a.dataset.id; if (id) { tapped[id] = Date.now(); put("arcade.played", tapped); bar(); } }
  let press = 0, pressed = false;
  document.addEventListener("pointerdown", (e) => {
    const t = e.target.closest && e.target.closest(".tap");
    pressed = false; clearTimeout(press);
    if (!t || !swappable().includes(t.dataset.place)) return;
    press = setTimeout(() => { pressed = true; if (navigator.vibrate) try { navigator.vibrate(10); } catch (x) { /* fine */ } openSheet("edit", t.dataset.place); }, 550);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((n) => document.addEventListener(n, () => clearTimeout(press)));
  document.addEventListener("contextmenu", (e) => { if (e.target.closest && e.target.closest(".tap")) e.preventDefault(); });
  document.addEventListener("click", (e) => {
    const el = e.target.closest ? e.target : e.target.parentElement;
    if (tipShown === "A" && !el.closest("[data-view]")) { dismissTip(); if (el.closest(".tap")) return; }
    const fav = el.closest("[data-fav]");
    if (fav) {
      e.preventDefault();
      const on = toggleFav(fav.dataset.fav);
      fav.setAttribute("aria-pressed", on); fav.innerHTML = on ? IC.heartOn || "" : IC.heartOff || "";
      header(); if (sheetKind === "favs" || (wide() && (!open || open === "clock"))) refreshSheet();
      return;
    }
    const tap = el.closest(".tap, [data-place]");
    if (tap) { e.preventDefault(); if (pressed) { pressed = false; return; } const id = tap.dataset.place; openSheet(id === "clock" ? (wide() ? "place" : "favs") : "place", id); return; }
    const sw = el.closest("[data-swap]");
    if (sw) { savePick(sw.dataset.swap, sw.dataset.v); refreshSheet(); render(); return; }
    if (el.closest("[data-close]")) { if (wide() && $("sheet").hidden) { open = null; showPanel(); render(); } else closeSheet(); return; }
    if (el.closest("#dim")) { closeSheet(); return; }
    const view = el.closest("[data-view]");
    if (view) { put("arcade.view", view.dataset.view); put("arcade.towntip", String(Date.now())); return; }
    const a = el.closest("a[data-id]"); if (a) go(e, a);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeSheet(); if (wide() && open) { open = null; showPanel(); render(); } return; }
    const t = e.target.closest && e.target.closest(".tap");
    if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); t.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  });
  $("fav-btn").addEventListener("click", () => openSheet(wide() ? "place" : "favs", "clock"));
  $("edit-btn").addEventListener("click", () => openSheet("edit", null));
  $("q").addEventListener("input", search);
  $("q-clear").addEventListener("click", () => { $("q").value = ""; search(); $("q").focus(); });
  let wasWide = wide();
  let rT = 0;
  addEventListener("resize", () => {
    const w = wide();
    if (w !== wasWide) { wasWide = w; closeSheet(); open = null; render(); showPanel(); return; }
    if (!w && innerWidth > 500) { clearTimeout(rT); rT = setTimeout(render, 120); }
  });
  // a game opened from here and then Back: the page may come from the back-forward cache
  addEventListener("pageshow", (e) => { if (e.persisted) { Object.assign(tapped, obj("arcade.played")); bar(); } });

  // ---------- start ----------
  put("arcade.townseen", raw("arcade.townseen") || String(Date.now()));
  setupTip(); header(); bar(); render(); showPanel(); dressFavourites();
  if (q.get("open")) { const id = q.get("open"); if (id === "edit") openSheet("edit", null); else if (id === "favs") openSheet(wide() ? "place" : "favs", "clock"); else if (T.PLACES[id]) openSheet("place", id); }
  if (q.get("swap") && T.PLACES[q.get("swap")]) openSheet("edit", q.get("swap"));
})();
