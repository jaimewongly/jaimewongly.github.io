/* Cozy Arcade town (Jaime approved building it for real, 2026-12-23; spec: the hub notes' arcade-world-build-spec.md).
 * Town is the default view for everyone since 2026-12-23 (index.html TOWN_FOR_ALL sends visitors here unless they
 * chose List); the List stays one tap away on the List/Town toggle.
 *
 * Keys: reads arcade.played / arcade.favs (the List's own, so hearts and New! match), cozy.favourites (the closet's
 * favourite friends) and cozy.town (building versions, shared with the closet). Writes cozy.town, arcade.favs,
 * arcade.played, arcade.view ("town" on opening, "list" from the toggle), arcade.towntip (the tip was dismissed) and
 * arcade.townseen (Town was opened, so the List's future "New!" badge on the toggle can go). */
(function () {
  "use strict";
  // the screen's size from the page's own layout: on an iPhone (the installed app, the App Store app) innerWidth and
  // innerHeight can keep the OLD way round after a turn, even after a refresh: a stale sideways 844 width sent the
  // upright town into the tablet layout, tiny with an empty band below (Jaime's recording, 2026-12-25)
  const VW = () => document.documentElement.clientWidth || window.innerWidth;
  const VH = () => document.documentElement.clientHeight || window.innerHeight;
  // The first-open tip is a bubble under the List button with a ring round it (Jaime picked tip A, 2026-12-23).

  const T = window.TOWN_ART, IC = window.ARCADE_ICON || {};
  const HIDDEN = window.ARCADE_HIDDEN || [], KIND = { ...(window.ARCADE_KIND || {}) }, PLACE = window.ARCADE_PLACE || {};
  // a game can sit in two places, one per theme (games.js ARCADE_TOWN_TWINS): the twin is its own tile here, with its own
  // cover, link, heart and New!, and shares the game's save (read), so playing either theme counts for both
  const TWINS = window.ARCADE_TOWN_TWINS || [], GAMES = [];
  (window.ARCADE_GAMES || []).filter((g) => !HIDDEN.includes(g.id) && !g.soon).forEach((g) => {
    const tw = TWINS.filter((t) => t.of === g.id);
    GAMES.push(tw.length && tw[0].main ? { ...g, ...tw[0].main } : g);
    tw.forEach((t) => { const { main, ...own } = t; GAMES.push({ ...g, ...own }); KIND[t.id] = KIND[t.id] || KIND[g.id]; });
  });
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
  // Toot Toot Rally's home is the Speedway, a building of its own (SPEED below), not one of the places
  const speedHome = (g) => g.id === "racer" && !!(T.speedwayOn && T.speedwayOn());
  GAMES.forEach((g) => { const p = PLACE[g.id]; if (speedHome(g)) return; if (p && places[p] && p !== "clock") places[p].push(g); else homeless.push(g); });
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
  // Toot Toot Rally, at the Speedway (Jaime, 2026-12-25). Since 2026-12-28 it is on the games list too (games.js), so the
  // town takes its entry (save, blurb, cover, heart) and keeps the Speedway as its home: its tile there, its New!, its
  // notice-board paper (games.js ARCADE_ADDED.racer). Before that it was a game of the town's own, as below.
  const SPEED_LISTED = BY.has("racer");
  const SPEED = { id: "racer", name: "Toot Toot Rally", url: "../racer/", speedway: true,
    read: (t) => { t.json("cozy.racer.best"); t.json("cozy.tootle-rally"); } };
  if (SPEED_LISTED) Object.assign(SPEED, BY.get("racer"), { url: SPEED.url, speedway: true });
  const isFav = (g) => !!favs[g.id];
  function toggleFav(id) {
    if (favs[id]) delete favs[id]; else favs[id] = Date.now();
    put("arcade.favs", favs);
    return !!favs[id];
  }
  const favGames = () => GAMES.filter(isFav).sort((a, b) => favs[b.id] - favs[a.id]);
  // the racer counts too, on the website (when it was not on the games list yet: Jaime, 2026-12-25)
  const lastPlayed = () => GAMES.concat(!SPEED_LISTED && T.speedwayOn && T.speedwayOn() ? [SPEED] : []).filter((g) => tapped[g.id]).sort((a, b) => tapped[b.id] - tapped[a.id])[0] || null;

  // ---------- building versions (cozy.town, shared with the closet's Town tab) ----------
  function loadPick() {
    const v = obj("cozy.town"), pick = {};
    T.ORDER.forEach((id) => { if (typeof v[id] === "string") pick[id] = T.version(id, v[id]).id; });
    if (typeof v.museum === "string") pick.museum = T.version("museum", v.museum).id;
    if (typeof v.speedway === "string") pick.speedway = T.version("speedway", v.speedway).id;   // the Speedway's look
    return pick;
  }
  let pick = loadPick();
  function savePick(place, id) {
    const v = obj("cozy.town"); v.v = 1; v[place] = id; put("cozy.town", v);
    pick[place] = id;
  }
  const swappable = () => T.ORDER.filter((id) => (T.BUILDINGS[id] || []).length > 1);

  // ---------- friends: up to 5 favourites from the closet, then today's fill-ins ----------
  // The closet takes up to ten favourites (2026-12-28). The party keeps its five spots: with more than five pinned, a
  // random five come each visit (the same draw as COZY_VISIT.someFavourites: picked once per page load, kept in pinned
  // order). All ten at once was tried on a phone side by side and looked crowded (favourites-10 sheet).
  // Party pictures are 220 tall, all at the same scale, each body centred with any tail off to the side (dress-up
  // aac015b, ec01154); width here.
  // The whole cast can turn up (Jaime, 2026-12-24: everyone is an option to be there; still five at a time). The seven
  // added then are the closet's plain looks at the same scale; Daisy's ears need a taller picture: [width, height].
  const PARTY = { luigi: 168, capy: 132, skunky: 207, baba: 139, jingles: 147, tumble: 165, rosie: 175, lion: 150, cheese: 134, leelee: 144, gator: 167, camel: 123,
    daisy: [134, 233], pepper: 146, pip: 126, mabel: 149, snowball: 138, hazel: 210, lenteja: 165,
    snowpig: 157,   // Snowball, the white pig (2026-12-24); "snowball" is the polar bear, shown as Pudding
    blueberry: [179, 235],
    typhoon: 175 };   // Typhoon, the water dragon (2027-01-02); his fins and tail make his picture a little wider than tall   // Blueberry, the horse (2026-12-27): his ears stand taller, so his picture is taller, as Daisy's is
  const sizeOf = (id) => { const p = PARTY[id]; return Array.isArray(p) ? p : [p, 220]; };
  const partyOf = (id) => { if (!PARTY[id]) return null; const [w, h] = sizeOf(id); return { id, img: `img/friends/party-${id}.png`, ar: w / h, k: h / 220 }; };
  let closetFavs = [];
  try {
    const f = json("cozy.favourites");
    if (Array.isArray(f)) {
      const all = [...new Set(f.filter((x) => typeof x === "string"))].slice(0, 10);
      if (all.length <= 5) closetFavs = all;
      else {
        const o = all.slice();
        for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
        closetFavs = all.filter((id) => o.slice(0, 5).includes(id));
      }
    }
  } catch (e) { /* none */ }
  // (Jaime, 2027-01-02: back from the museum the friends came in big and in their plain looks, then shrank, dressed
  // and set off) the favourites' outfits come from the closet's visit.js, a big file that can take a moment on a
  // phone. Until it has answered (or given up), no friend is shown at all; then they all fade in dressed, at their
  // own size, already walking.
  let dressing = closetFavs.length > 0;
  function rng(seed) {   // a small seeded PRNG: the same fill-ins all day, a new draw tomorrow
    let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
  let dressed = {};   // favourites drawn in their closet outfits, once the closet's module has loaded
  const INK_TEST = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]ink=([\d.]+)/.test(location.search) ? +RegExp.$1 : undefined;   // ?ink=0.. : the outline rim, for checking (local only)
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
    const settle = () => { if (!dressing) return; dressing = false; render(); };   // show the friends now, dressed or not
    const fail = setTimeout(() => { s.onload = null; settle(); }, 10000);
    s.onerror = () => { clearTimeout(fail); settle(); };
    s.onload = () => {
      clearTimeout(fail);
      const V = window.COZY_VISIT;
      if (!V || typeof V.drawFriend !== "function") { settle(); return; }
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
            // crop the same distance either side of x 100, the body line in the closet, so a tail never shifts a body
            const pad = 3, half = Math.max(100 - b.x, b.x + b.width - 100) + pad, w = 2 * half, h = b.height + 2 * pad;
            el.setAttribute("viewBox", `${100 - half} ${b.y - pad} ${w} ${h}`);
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
        settle();
      }).catch(settle);
    };
    document.head.appendChild(s);
  }

  // ---------- the map ----------
  // Every position comes from a layout table in town-art.js (TOWN_ART.LAYOUTS): "wide" (desktop B, round 6) from 900px
  // wide held landscape; else "phone" (tablets, and an iPad held upright, get it centred with scenery either side, so a
  // 1024 x 1366 iPad isn't letterboxed). One draw() serves both. Keep WIDE in step with town.css's media queries.
  const WIDE = "(min-width: 900px) and (orientation: landscape)";
  const wide = () => matchMedia(WIDE).matches;
  // Haptics (the iPhone app only: its app-bridge.js defines window.cozyHaptic; on the website nothing happens):
  // select on tapping a building or a game, light on a heart and on swapping a building (Jaime, 2026-12-23)
  const buzz = (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } };
  // the town's sounds (js/town-sound.js): each place its own, soft UI sounds; it follows the town's sound switch
  const snd = (k) => { try { if (window.TOWN_SOUND) window.TOWN_SOUND.play(k); } catch (x) { /* sound is a nice-to-have */ } };
  let open = null;   // the place picked on desktop: its sign goes pink and it sits lit in a pale spotlight
  let view = null;   // what the map was last drawn with: { layout, viewBox, aspect }
  function counts() { const c = {}; T.ORDER.forEach((id) => { c[id] = places[id].length; }); return c; }
  function tapLayer(layout) {
    const r = T.taps(layout, pick, counts());
    // the museum is not a place with games; its tap opens museum.html
    const m = T.museumTap ? T.museumTap(layout) : null, sp = T.speedwayTap ? T.speedwayTap(layout) : null;
    return `<g class="taps">${T.ORDER.map((id) => {
      const p = T.PLACES[id], [x, y, w, h] = r[id], n = id === "clock" ? "" : `, ${places[id].length} games`;
      return `<rect class="tap" data-place="${id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="16" role="button" tabindex="0" aria-label="${esc(p.name)}: ${esc(p.sub)}${n}"/>`;
    }).join("")}${m ? `<rect class="tap" data-museum x="${m[0]}" y="${m[1]}" width="${m[2]}" height="${m[3]}" rx="16" role="button" tabindex="0" aria-label="${esc(T.MUSEUM.name)}: ${esc(T.MUSEUM.sub)}"/>` : ""}${sp ? `<rect class="tap" data-speedway x="${sp[0]}" y="${sp[1]}" width="${sp[2]}" height="${sp[3]}" rx="16" role="button" tabindex="0" aria-label="${esc(T.SPEEDWAY.name)}: ${esc(T.SPEEDWAY.sub)}, 1 game${played(SPEED) ? "" : ", new"}"/>` : ""}</g>`;
  }
  // the phone town's scale: full width if the Harbour's sign (y 612) fits above the bar, else smaller down to SMIN.
  // Uses the height at load (and at each width change), not every Safari toolbar wobble while scrolling.
  // (the Speedway's band makes the phone town 100 taller on the website: TOWN_ART.LAYOUTS.phone.H and .harbourY)
  const SMIN = 0.66, PH = T.LAYOUTS.phone.H || 652, HARBOUR_Y = T.LAYOUTS.phone.harbourY || 624;   // the Harbour sign plus a small gap
  let phoneH = VH(), phoneW = VW();
  function phoneScale() {
    const hdr = document.querySelector(".hdr"), bar = $("bar");
    // the installed app on iPhone can report its sideways height in innerHeight after a game was played sideways,
    // even after a refresh, while the page itself is laid out upright: so take the page's own height when that is taller
    const H = Math.max(phoneH, document.documentElement.clientHeight || 0);
    const room = H - (hdr ? hdr.offsetHeight : 116) - (bar ? bar.offsetHeight : 62);
    return Math.min(VW() / 390, Math.max(SMIN, room / HARBOUR_Y));
  }
  // ---------- gentle motion (Jaime, 2026-12-23): windmill sails turn, chimney puffs drift up and fade, the toy
  // train drives round, the blimp floats. CSS transforms only (town.css), paused while the tab is hidden, and all
  // still for prefers-reduced-motion. Found in the drawings themselves, so every swap version joins in.
  function motion(svg) {
    if (!svg) return;
    const wrap = (el, cls, delay) => { const w = document.createElementNS("http://www.w3.org/2000/svg", "g"); w.setAttribute("class", cls);
      if (delay) w.style.animationDelay = delay; while (el.firstChild) w.appendChild(el.firstChild); el.appendChild(w); };
    // sails: a group placed at the hub (translate + rotate) holding three or more rotated sails
    svg.querySelectorAll("g[transform]").forEach((el) => {
      if (!/^translate\([^)]*\)\s*rotate\(/.test(el.getAttribute("transform"))) return;
      const sails = [...el.children].filter((c) => c.tagName === "g" && /^rotate\(/.test(c.getAttribute("transform") || ""));
      if (sails.length >= 3 && !el.closest(".mv-spin")) wrap(el, "mv-spin");
    });
    // water wheels (water, stone and timber mills): a dashed rim, rotated spokes and rings, all round one centre
    svg.querySelectorAll('circle[stroke-dasharray][fill="none"]').forEach((rim) => {
      const cx = rim.getAttribute("cx"), cy = rim.getAttribute("cy"), parts = [rim];
      let n = rim.nextElementSibling;
      while (n && ((n.tagName === "g" && new RegExp(`^rotate\\(\\S+ ${cx} ${cy}\\)$`).test(n.getAttribute("transform") || "")) || (n.tagName === "circle" && n.getAttribute("cx") === cx && n.getAttribute("cy") === cy))) { parts.push(n); n = n.nextElementSibling; }
      if (parts.filter((q) => q.tagName === "g").length < 3) return;
      const w = document.createElementNS("http://www.w3.org/2000/svg", "g"); w.setAttribute("class", "mv-wheel"); w.style.transformOrigin = `${cx}px ${cy}px`;
      rim.parentNode.insertBefore(w, rim); parts.forEach((q) => w.appendChild(q));
    });
    // chimney puffs: the house puff shape, drifting one after another
    let n = 0;
    svg.querySelectorAll('path[d^="M0,0 q-5,-4 -1,-8"]').forEach((p) => { const host = p.parentNode; if (host && host.tagName === "g" && !host.closest(".mv-puff,.mv-train")) wrap(host, "mv-puff", `${-(n++ * 1.3) % 6}s`); });
  }
  function render() {
    const isWide = wide(), mid = !isWide && VW() > 500;
    const layout = isWide ? "wide" : "phone", L = T.LAYOUTS[layout];
    const lit = isWide ? open : spotPlace;
    // phones: if the Harbour would sit under the Keep playing bar on first load, draw the town a little smaller (never
    // below SMIN, so the signs stay readable) with scenery either side, so at least part of the Harbour shows
    const phone = !isWide && !mid, s = phone ? phoneScale() : 1, shrink = phone && s < VW() / 390 - 0.005;
    // the train runs from just off the left of what's shown to just off the right
    let trainRange = null;
    if (isWide) { const sx = Math.min(VW() / 1100, ($("map").clientHeight || VH() - 76) / 622), vw = VW() / sx; trainRange = [550 - vw / 2 - 40, 550 + vw / 2 + 110]; }
    else if (mid || shrink) { const m = $("map"), vw = mid ? Math.min(1150, PH * (m.clientWidth || VW()) / (m.clientHeight || PH)) : VW() / s; trainRange = [195 - vw / 2 - 40, 195 + vw / 2 + 110]; }
    else trainRange = [-40, 500];
    // the seasons and the time of day, from this device's own date and clock (js/town-season.js)
    const SEASON = window.TOWN_SEASON || null;
    let svg = T.draw(layout, { pick, counts: counts(), friends: friends(), ink: INK_TEST, on: isWide ? open : null, hide: lit, spread: mid || shrink, trainRange, speedNew: !played(SPEED), season: SEASON ? SEASON.hooks : null });
    let vb = L.viewBox, aspect = L.aspect || "xMinYMin slice";
    if (shrink) {
      const vw = VW() / s;
      vb = `${(195 - vw / 2).toFixed(1)} 0 ${vw.toFixed(1)} ${PH}`; aspect = "xMidYMin meet";
      svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${vb}"`).replace(/preserveAspectRatio="[^"]*"/, `preserveAspectRatio="${aspect}"`);
    }
    if (mid) {   // tablets: the phone town centred, as much scenery either side as the window shows
      const m = $("map"), W = m.clientWidth || VW(), H = m.clientHeight || PH, vw = Math.min(1150, PH * W / H);
      vb = `${(195 - vw / 2).toFixed(1)} 0 ${vw.toFixed(1)} ${PH}`; aspect = "xMidYMid meet";
      svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${vb}"`).replace(/preserveAspectRatio="[^"]*"/, `preserveAspectRatio="${aspect}"`);
    }
    view = { layout, vb, aspect };
    $("map").innerHTML = svg.replace(/<\/svg>\s*$/, tapLayer(layout) + "</svg>");
    motion($("map").querySelector("svg"));
    if (SEASON) try { SEASON.apply($("map").querySelector("svg"), layout); } catch (e) { console.warn("town: the season's look failed", e); }
    try { walkers(L.K || 1); } catch (e) { console.warn("town: the walking friends failed", e); }
    drawSpot();
  }

  // ---------- the walking friends (Jaime, 2026-12-30) ----------
  // Each friend walks a short strip and back on a 16 s loop (eased walk, a pause with a little hop, walk back, a pause),
  // always facing you, with a step-bob and a +-3 degree sway; each starts at a different point of the loop.
  // Kind to the phone: they don't move inside the map. Each is lifted off it once, outlined on a small canvas (the same
  // outline-brown rim and night dim the map's #twInk filter gives them, so that filter never re-runs), and laid in a thin
  // layer over the map (.fw), moved by CSS transforms only. They stand still for reduced motion, and pause while the
  // page is hidden, a sheet is open or the map is scrolled off screen (the map's own moving bits pause then too:
  // body.map-off). They take no taps: the places' tap areas are unchanged. If a canvas can't be made, that friend just
  // stands on the map as before.
  // FW_RIM: the canvas rim's reach, in map units. The map's #twInk (blur .65 then a steep alpha cut) lands about .5 out,
  // so .5 matches a standing friend (.95 came out about twice as heavy on iPhone, 2026-12-30)
  const FW_LOOP = 16, FW_RIM = .5, fwCache = new Map();
  // anything else in the friend's group (the April Fools glasses, js/town-holiday.js): an SVG file of just those, in
  // the friend's own box, drawn over the picture before it is outlined
  function fwExtras(g, W, H) {
    const el = g.firstElementChild, more = [...g.children].slice(1); if (!el || !more.length) return null;
    const v = ["x", "y", "width", "height"].map((a) => +el.getAttribute(a) || 0);
    const txt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.join(" ")}" width="${W}" height="${H}" preserveAspectRatio="none" overflow="visible">${more.map((e) => new XMLSerializer().serializeToString(e)).join("")}</svg>`;
    return txt;
  }
  const fwLoad = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("picture")); i.src = url; });
  function fwPicture(g, W, H) {   // the friend's own picture: its image, or its dressed closet drawing as an SVG file
    const el = g.firstElementChild; if (!el) return null;
    if (el.tagName.toLowerCase() === "image") { const u = el.getAttribute("href"); return u ? { key: u, url: u } : null; }
    const c = el.cloneNode(true);
    ["x", "y"].forEach((a) => c.removeAttribute(a));
    c.setAttribute("width", W); c.setAttribute("height", H); c.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const txt = new XMLSerializer().serializeToString(c);
    return { key: txt, url: URL.createObjectURL(new Blob([txt], { type: "image/svg+xml" })), blob: true };
  }
  function fwOutline(img, W, H, pad, rim, dim) {
    const cv = document.createElement("canvas"); cv.width = W + 2 * pad; cv.height = H + 2 * pad;
    const sil = document.createElement("canvas"); sil.width = cv.width; sil.height = cv.height;
    const s = sil.getContext("2d"); s.drawImage(img, pad, pad, W, H);
    const d = s.getImageData(0, 0, sil.width, sil.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { p[i + 3] = p[i + 3] > 190 ? 255 : 0; p[i] = 122; p[i + 1] = 78; p[i + 2] = 50; }   // its solid part, outline brown
    s.putImageData(d, 0, 0);
    const x = cv.getContext("2d");
    [rim, rim * .55].forEach((r) => { for (let k = 0; k < 16; k++) { const t = k / 8 * Math.PI; x.drawImage(sil, Math.cos(t) * r, Math.sin(t) * r); } });
    x.drawImage(img, pad, pad, W, H);
    if (dim && dim.length >= 20) {   // the night's dim, as the map's feColorMatrix does it
      const o = x.getImageData(0, 0, cv.width, cv.height), q = o.data, m = dim;
      for (let i = 0; i < q.length; i += 4) {
        if (!q[i + 3]) continue;
        const r = q[i], gg = q[i + 1], b = q[i + 2], a = q[i + 3];
        q[i] = m[0] * r + m[1] * gg + m[2] * b + m[3] * a + m[4] * 255; q[i + 1] = m[5] * r + m[6] * gg + m[7] * b + m[8] * a + m[9] * 255;
        q[i + 2] = m[10] * r + m[11] * gg + m[12] * b + m[13] * a + m[14] * 255;
      }
      x.putImageData(o, 0, 0);
    }
    return cv;
  }
  function fwCanvas(g, W, H, pad, rim, dim) {
    const pic = fwPicture(g, W, H); if (!pic) return Promise.reject(new Error("no picture"));
    const extra = fwExtras(g, W, H);
    const key = [pic.key, extra || "", W, H, pad, rim.toFixed(2), dim ? dim.join(" ") : ""].join("|");
    if (fwCache.has(key)) { if (pic.blob) URL.revokeObjectURL(pic.url); return fwCache.get(key); }
    const exUrl = extra ? URL.createObjectURL(new Blob([extra], { type: "image/svg+xml" })) : null;
    const pr = Promise.all([fwLoad(pic.url), exUrl ? fwLoad(exUrl) : null]).then(([img, ex]) => {
      let src = img;
      if (ex) { src = document.createElement("canvas"); src.width = W; src.height = H; const c = src.getContext("2d"); c.drawImage(img, 0, 0, W, H); c.drawImage(ex, 0, 0, W, H); }
      return fwOutline(src, W, H, pad, rim, dim);
    }).finally(() => { if (pic.blob) URL.revokeObjectURL(pic.url); if (exUrl) URL.revokeObjectURL(exUrl); });
    fwCache.set(key, pr); pr.catch(() => fwCache.delete(key));
    return pr;
  }
  // Where they stand and how far they walk are kept in MAP units (the town art's own space), and turned into screen
  // pixels through the map's current transform each time the map changes size (a window resized, made full screen or
  // not, a phone turned): so at any window size they stay on the spot the art puts them, never in the sea or on the
  // Speedway (Jaime, 2026-12-31: in a smaller laptop window they had stayed where the full-screen map had put them).
  // A resize moves them at once without restarting their walk; the outlines are redrawn crisp a moment after it settles.
  let fwShown = false;   // the friends have been shown once on this page (later redraws need no fade)
  let fwNow = null;   // the walking layer on show: { lay, st, list: [{ g, box, bob, rect: [x, y, w, h] in map units, walk }], K, dim }
  function fwKeyframes(sc, K, list) {
    // the step-bob and sway, shared: ten steps each way, a little hop in each pause
    const A = (2.5 * K * sc).toFixed(2), hop = (2.6 * K * sc).toFixed(2), kf = [];
    const at = (p, y, r) => kf.push(`${(p * 100).toFixed(2)}%{transform:translateY(${y}px) rotate(${r}deg);animation-timing-function:ease-in-out}`);
    [[0, .32], [.5, .82]].forEach(([a, b]) => { const n = 10, d = (b - a) / n; for (let i = 0; i < n; i++) { at(a + i * d, 0, 0); at(a + (i + .5) * d, -A, i % 2 ? -3 : 3); } at(b, 0, 0); });
    [.41, .91].forEach((c) => { at(c - .025, 0, 0); at(c, -hop, 0); at(c + .025, 0, 0); });
    at(1, 0, 0);
    let css = `@keyframes fw-b{${kf.join("")}}`;
    list.forEach((f) => {
      const D = (f.walk * sc).toFixed(1);
      css += `@keyframes fw-x${f.n}{0%{transform:translateX(0);animation-timing-function:ease-in-out}32%{transform:translateX(${D}px)}50%{transform:translateX(${D}px);animation-timing-function:ease-in-out}82%{transform:translateX(0)}100%{transform:translateX(0)}}`;
    });
    return css;
  }
  // the map's transform now: map units -> pixels inside the map's wrapper (null while the map has no size)
  function fwView(svg, wrap) {
    const ctm = svg && svg.isConnected ? svg.getScreenCTM() : null, wr = wrap.getBoundingClientRect(), sc = ctm ? Math.hypot(ctm.a, ctm.b) : 0;
    if (!(sc > 0) || !wr.width) return null;
    return { sc, pt: (x, y) => [ctm.a * x + ctm.c * y + ctm.e - wr.left, ctm.b * x + ctm.d * y + ctm.f - wr.top] };
  }
  const fwDpr = () => Math.min(3, Math.max(1, window.devicePixelRatio || 1));
  // lay every walker on its map spot for the map's current size; redraw: their outlines too, at that size
  function fwPlace(redraw) {
    const F = fwNow, drawn = []; if (!F || !F.lay.isConnected) return drawn;
    const v = fwView(F.svg, F.lay.parentNode); if (!v) return drawn;
    const dpr = fwDpr(), rim = FW_RIM * F.K * v.sc * dpr, pad = Math.ceil(rim) + 2, padC = pad / dpr;
    F.list.forEach((f) => {
      const [x, y, w, h] = f.rect, [l, t] = v.pt(x, y), [r, b] = v.pt(x + w, y + h), W = r - l, H = b - t;
      Object.assign(f.box.style, { left: `${(l - padC).toFixed(1)}px`, top: `${(t - padC).toFixed(1)}px`, width: `${(W + 2 * padC).toFixed(1)}px`, height: `${(H + 2 * padC).toFixed(1)}px` });
      if (!redraw) return;
      drawn.push(fwCanvas(f.g, Math.round(W * dpr), Math.round(H * dpr), pad, rim, F.dim).then((cv) => {
        if (fwNow !== F || !F.lay.isConnected) return;
        const old = f.bob.querySelector("canvas"), c = cv.isConnected ? fwCopy(cv) : cv;
        if (old) old.replaceWith(c); else f.bob.appendChild(c);
        f.g.setAttribute("display", "none");
      }).catch(() => { if (!f.bob.querySelector("canvas")) { f.box.remove(); f.g.style.visibility = ""; } }));   // no canvas: it stands on the map as before
    });
    F.st.textContent = fwKeyframes(v.sc, F.K, F.list);   // new walk lengths; the running walks carry on where they are
    F.sc = v.sc;
    return drawn;
  }
  function walkers(K) {
    const map = $("map"), wrap = map.parentNode, svg = map.querySelector("svg.town-map");
    const old = wrap.querySelector(".fw"); if (old) old.remove();
    fwNow = null;
    const gs = svg ? [...svg.querySelectorAll(".friend")] : []; if (!gs.length) return;
    if (dressing) { gs.forEach((g) => { g.style.visibility = "hidden"; }); return; }   // outfits still coming: nobody yet
    const ctm = svg.getScreenCTM(), inv = ctm && ctm.inverse();
    if (!fwView(svg, wrap) || !inv) return;
    const dimEl = svg.querySelector("#twInk .sn-dim"), dim = dimEl ? dimEl.getAttribute("values").trim().split(/[\s,]+/).map(Number) : null;
    const lay = document.createElement("div"); lay.className = "fw"; lay.setAttribute("aria-hidden", "true");
    const toMap = (x, y) => [inv.a * x + inv.c * y + inv.e, inv.b * x + inv.d * y + inv.f], list = [];
    gs.forEach((g, n) => {
      const el = g.firstElementChild, r = el && el.getBoundingClientRect(); if (!r || !r.width) return;
      const [x0, y0] = toMap(r.left, r.top), [x1, y1] = toMap(r.right, r.bottom);   // its box, in map units
      const delay = `${(-(n * 3.7) % FW_LOOP).toFixed(1)}s`;
      const box = document.createElement("div"); box.className = "fw-x";
      box.style.cssText = `animation-name:fw-x${n};animation-delay:${delay}`;
      const bob = document.createElement("div"); bob.className = "fw-b"; bob.style.animationDelay = delay;
      box.appendChild(bob); lay.appendChild(box);
      list.push({ g, n, box, bob, rect: [x0, y0, x1 - x0, y1 - y0], walk: +g.dataset.walk || 0 });
    });
    const st = document.createElement("style"); lay.appendChild(st);
    wrap.appendChild(lay);
    fwNow = { lay, st, svg, list, K, dim, sc: 0 };
    // the friends on the map itself stay out of sight, and the layer shows once every outline is drawn: all at once,
    // final size and outfit from the first frame. Outlines already drawn (a redraw) come back the same moment with no
    // fade; the first showing on this page always fades in gently.
    list.forEach((f) => { f.g.style.visibility = "hidden"; });
    const F = fwNow, t0 = performance.now();
    Promise.allSettled(fwPlace(true)).then(() => {
      if (fwNow !== F || !lay.isConnected) return;
      if (fwShown && performance.now() - t0 < 60) lay.classList.add("now");
      fwShown = true;
      requestAnimationFrame(() => lay.classList.add("on"));   // a frame at opacity 0 first, so the fade runs
    });
    fwWatch(map, wrap);
  }
  // the map changing size: move the walkers at once (each frame), redraw their outlines once it has settled
  let fwRO = null, fwT = 0, fwRaf = 0;
  function fwResized() {
    if (!fwRaf) fwRaf = requestAnimationFrame(() => { fwRaf = 0; fwPlace(false); });
    clearTimeout(fwT); fwT = setTimeout(() => { if (fwNow && fwNow.lay.isConnected) { const v = fwView(fwNow.svg, fwNow.lay.parentNode); if (v && Math.abs(v.sc - fwNow.sc) > 1e-3) fwPlace(true); else fwPlace(false); } }, 220);
  }
  function fwWatch(map, wrap) {
    if (fwRO || !("ResizeObserver" in window)) return;
    try { fwRO = new ResizeObserver(fwResized); fwRO.observe(map); fwRO.observe(wrap); } catch (e) { fwRO = null; }
  }
  addEventListener("resize", fwResized);
  // a canvas already shown elsewhere (the same friend at the same size, drawn again): a copy of it
  function fwCopy(cv) { const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; c.getContext("2d").drawImage(cv, 0, 0); return c; }
  // the map off screen (scrolled down to the notice board): every moving bit on it pauses
  if ("IntersectionObserver" in window) {
    try { new IntersectionObserver((es) => es.forEach((e) => document.body.classList.toggle("map-off", !e.isIntersecting))).observe($("map")); } catch (e) { /* they keep moving */ }
  }

  // ---------- tiles and sheets ----------
  const updOf = (g) => (window.arcadeUpdate ? window.arcadeUpdate(g.id, S) : null);   // a big update's ribbon (games.js ARCADE_UPDATED)
  const freshOf = (g) => !!(window.arcadeFresh && window.arcadeFresh(g, true));   // new levels since it was last opened (games.js FRESH)
  const heart = (g) => `<button type="button" class="h" data-fav="${g.id}" aria-pressed="${isFav(g)}" aria-label="Favourite ${esc(g.name)}">${isFav(g) ? IC.heartOn || "" : IC.heartOff || ""}</button>`;
  const tile = (g) => `<li class="t"><a href="${g.url}${g.q || ""}" data-id="${g.id}" aria-label="Play ${esc(g.name)}${g.theme ? `, ${esc(g.theme)}` : ""}"><img src="${window.arcadeCardImg ? window.arcadeCardImg(g) : g.img}" alt="" loading="lazy" decoding="async" width="480" height="480">
    ${!played(g) ? `<span class="new">New!</span>` : updOf(g) ? `<span class="new upd">${esc(updOf(g).label)}</span>` : freshOf(g) ? window.arcadeFreshSticker(g, window.arcadeFreshPop(g)) : ""}<b>${esc(g.name)}</b><i>${esc(KIND[g.id] || "")}</i></a>${heart(g)}</li>`;
  const X = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6,6 L18,18 M18,6 L6,18" stroke="#7a4e32" stroke-width="3" stroke-linecap="round"/></svg>`;
  const CHECK = `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5,12 L10,17 L19,7" fill="none" stroke="#7a4e32" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const BRUSH = (px) => `<svg viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><path d="M14,4 L20,10 L11,19 L5,13Z" fill="#bfe7e4" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/><path d="M5,13 L3,21 L11,19" fill="#ffe08a" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/></svg>`;

  // the rooms (room.html?b=<place>): a place with a room offers "Go inside" above its games (rooms-all wiring, 2026-12-26)
  const ROOMS = { cottage: "My Room", castle: "Treasure Hall", booknook: "Reading Corner", station: "Waiting Room", bakery: "The Bakery",
    harbour: "The Boathouse", fair: "Carousel Hall", observatory: "The Star Dome", windmill: "Conservatory", speedway: "The Garage" };
  // which room a place opens, when it isn't the place's own id (Jaime 2026-12-26: by the Windmill it's the Conservatory).
  // (rooms launch, Jaime 2026-12-27: "Let's put it all live") every building opens its refined room. The older
  // house-style rooms stay in the repo, unlinked: deleting an entry here points a building back at its old room.
  const ROOM_ID = { cottage: "cottage2", castle: "castle2", booknook: "booknook2", station: "station2", bakery: "bakery2", harbour: "harbour2",
    fair: "fair2", observatory: "observatory2", windmill: "conservatory", speedway: "speedway2" };
  // (Jaime 2026-12-27: most people come to play, so going inside must not get in the way) a place's room is one card
  // at the END of its game grid: a drawn wooden door, with no game-tile frame, over exactly the same text band as a
  // game tile ("Go inside" and the room's name). (Round 3, Jaime picked the simple one: "with the other tiles having so
  // much going on, it's actually nicer for the door to be a bit simpler") A closed arched door with a round glowing
  // window, light under it and a mat, drawn to fill the whole picture area so door + text = a game tile's height.
  const DI = "#7a4e32", WD = "#c48e58", WD2 = "#a8754a", WD3 = "#9a6a44", BR = "#e0b552", GLOW = "#ffe08a";
  // a round-topped arch: straight sides, an elliptical top ry tall (wide doors stay low and friendly)
  const ARCH = (x0, x1, top, bot, ry) => { const r = (x1 - x0) / 2; return `M${x0},${bot} V${top + ry} A${r},${ry} 0 0 1 ${x1},${top + ry} V${bot}Z`; };
  function doorArt(rid) {
    const id = "dc-" + rid, leaf = ARCH(26, 134, 10, 85, 30), pane = (x) => `<rect x="${x}" y="58" width="32" height="20" rx="2.5" fill="none" stroke="${WD3}" stroke-width="1.5"/>`;
    return `<svg viewBox="0 0 160 88" preserveAspectRatio="xMidYMax meet" aria-hidden="true">` +
      `<path d="${ARCH(14, 146, 1.5, 85, 38)}" fill="${WD2}" stroke="${DI}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="${leaf}" fill="${WD}" stroke="${DI}" stroke-width="2"/>` +
      `<clipPath id="${id}"><path d="${leaf}"/></clipPath><g clip-path="url(#${id})"><path d="M44,8 V86 M62,8 V86 M98,8 V86 M116,8 V86" stroke="${WD3}" stroke-width="1.4"/></g>` +
      `<path d="M80,11 V85" stroke="${DI}" stroke-width="1.8"/>` +
      `<circle cx="80" cy="32" r="15" fill="${GLOW}" stroke="${DI}" stroke-width="1.9"/><path d="M80,17 V47 M65,32 H95" stroke="${WD2}" stroke-width="2.2"/>` +
      pane(38) + pane(90) +
      `<circle cx="73" cy="64" r="3.2" fill="${BR}" stroke="${DI}" stroke-width="1.5"/><circle cx="87" cy="64" r="3.2" fill="${BR}" stroke="${DI}" stroke-width="1.5"/>` +
      `<path d="M28,82.6 H132" stroke="${GLOW}" stroke-width="2.6"/><path d="M48,85 H112 L107,87.5 H53Z" fill="#c9a25a" stroke="${DI}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  }
  const roomCard = (id) => { if (!ROOMS[id]) return ""; const rid = ROOM_ID[id] || id;
    return `<li class="t room"><a href="room.html?b=${rid}" data-room="${rid}" aria-label="Go inside: ${esc(ROOMS[id])}"><span class="door">${doorArt(rid)}</span>` +
      `<b>Go inside</b><i>${esc(ROOMS[id])}</i></a></li>`; };
  // the Speedway's racer as a game tile: its drawn grandstand for the picture (as before the racer had a cover), and a
  // heart now that it is on the games list (2026-12-28) and so can be a favourite
  const speedTile = () => `<li class="t"><a href="${SPEED.url}" data-id="${SPEED.id}" aria-label="Play ${esc(SPEED.name)}"><span class="sp-art">${T.icon("speedway", pick.speedway, 150, 84)}</span>
    ${!played(SPEED) ? `<span class="new">New!</span>` : ""}<b>${esc(SPEED.name)}</b><i>kart racing</i></a>${SPEED_LISTED ? heart(SPEED) : ""}</li>`;
  function speedBody() {
    const S = T.SPEEDWAY;
    return `<div class="sh">${T.icon("speedway", pick.speedway, 52, 52)}<div><h2 id="sheet-h">${esc(S.name)}</h2><p>1 game · ${esc(S.sub)}</p></div><button type="button" class="x" data-close aria-label="Close">${X}</button></div>
      <ul class="grid">${speedTile()}${roomCard("speedway")}</ul>`;
  }
  function placeBody(id) {
    if (id === "clock") return favBody();
    if (id === "speedway") return speedBody();
    const p = T.PLACES[id], list = places[id];
    return `<div class="sh">${T.icon(id, pick[id], 52, 52)}<div><h2 id="sheet-h">${esc(p.name)}</h2><p>${list.length} games · ${esc(p.sub)}</p></div><button type="button" class="x" data-close aria-label="Close">${X}</button></div>
      <ul class="grid">${list.map(tile).join("")}${roomCard(id)}</ul>`;
  }
  function favBody() {
    const list = favGames();
    const extra = homeless.length ? `<h3 class="sub">New</h3><ul class="grid">${homeless.map(tile).join("")}</ul>` : "";
    return `<div class="sh"><div><h2 id="sheet-h">Your favourites</h2><p>${list.length ? `${list.length} game${list.length === 1 ? "" : "s"}` : "Heart a game to keep it here"}</p></div><button type="button" class="x" data-close aria-label="Close">${X}</button></div>
      ${list.length ? `<ul class="grid big">${list.map(tile).join("")}</ul>` : `<p class="empty">Tap the heart on any game, in a place on the map or in the List, and it waits for you here in the Town Square.</p>`}${extra}`;
  }
  // Edit town's place tabs, in Jaime's order (2026-12-23), and the short names they show
  const TABS = [["castle", "Castle"], ["observatory", "Observatory"], ["windmill", "Windmill"], ["booknook", "Book Nook"], ["bakery", "Bakery"],
    ["cottage", "Cottage"], ["fair", "Fair"], ["station", "Station"], ["harbour", "Harbour"], ["clock", "Square"], ["speedway", "Speedway"]];
  // the Speedway's looks and the museum's looks are not places with games
  const EXTRA = { museum: () => ({ name: T.MUSEUM.name, list: T.MUSEUM.looks }), speedway: () => ({ name: "Speedway", list: T.SPEEDWAY.looks }) };
  function editBody(only) {
    const can = swappable(), order = TABS.map((t) => t[0]).filter((id) => can.includes(id)).concat(can.filter((id) => !TABS.some((t) => t[0] === id)));
    if (T.speedwayOn && T.speedwayOn() && !only) order.push("speedway");   // the Speedway's looks
    if (T.museumOn() && !only) order.push("museum");   // the museum's looks, last in the list
    const placeName = (id) => (EXTRA[id] ? EXTRA[id]().name : T.PLACES[id].name), listOf = (id) => (EXTRA[id] ? EXTRA[id]().list : T.BUILDINGS[id]);
    const tabs = only ? "" : `<nav class="etabs" aria-label="Jump to a place">${order.map((id, i) => `<button type="button" class="chip et${i ? "" : " on"}" data-jump="${id}">${esc((TABS.find((t) => t[0] === id) || [0, placeName(id)])[1])}</button>`).join("")}</nav>`;
    const rows = (only ? [only] : order).map((id) => {
      const list = listOf(id), cur = T.version(id, pick[id]).id, four = list.length >= 4;
      return `<section class="row" id="er-${id}" data-row="${id}"><h3>${esc(placeName(id))}<small>now: ${esc(T.version(id, cur).name)}</small></h3>
        <div class="opts${four ? " c4" : ""}" role="radiogroup" aria-label="${esc(placeName(id))}">${list.map((e) => `<button type="button" class="o${e.id === cur ? " on" : ""}" role="radio" aria-checked="${e.id === cur}" data-swap="${id}" data-v="${e.id}">${e.id === cur ? `<span class="ck">${CHECK}</span>` : ""}${T.icon(id, e.id, four ? 64 : 80, four ? 64 : 74)}<b>${esc(e.name)}</b></button>`).join("")}</div></section>`;
    }).join("");
    const title = only ? `Swap the ${T.PLACES[only].name}` : "Edit town";
    // the town's name (js/town-name.js; Jaime, 2026-12-30): first in Edit town, saved as you type; empty means Sunville
    const TN = window.COZY_TOWN, nameRow = only || !TN ? "" : `<section class="row tname"><h3><label for="tn-in">Town name</label><small>on the sign by the mailbox</small></h3>
        <div class="tn"><input id="tn-in" type="text" maxlength="${TN.MAX}" value="${esc(TN.get())}" placeholder="${esc(TN.DEFAULT)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></div>
        <p class="tn-hint"><span>Up to ${TN.MAX} letters. Empty goes back to ${esc(TN.DEFAULT)}.</span><b class="tn-ok" aria-live="polite"></b></p></section>`;
    return `<div class="sh">${BRUSH(24)}<div><h2 id="sheet-h">${esc(title)}</h2><p>The games inside stay the same.</p></div><button type="button" class="x" data-close aria-label="Close">${X}</button></div>
      ${nameRow}${tabs}${rows}<p class="saved">Saved on this phone, like your outfits.</p>${only ? "" : `<p class="saved move"><a href="move.html">Move my progress</a> to the app or another device</p>`}${only ? "" : `<button type="button" class="chip reset" data-reset>Back to the first town</button>`}<button type="button" class="chip done" data-close>Done</button>`;
  }

  let sheetKind = null, sheetArg = null, spotPlace = null, lastFocus = null, jumpLock = 0;
  function openSheet(kind, arg) {
    dismissTip();
    sheetKind = kind; sheetArg = arg;
    if (wide() && (kind === "place")) { open = arg; showPanel(); render(); const p = $("panel"); p.tabIndex = -1; p.focus({ preventScroll: true }); return; }
    if (wide() && open) { open = null; showPanel(); }   // the games panel never sits under the Edit sheet
    lastFocus = document.activeElement;
    const s = $("sheet");
    s.className = "sheet " + kind + (kind === "edit" && arg ? " only" : "");
    s.innerHTML = `<div class="grab" aria-hidden="true"></div><div class="sheet-in">${kind === "place" ? placeBody(arg) : kind === "favs" ? favBody() : editBody(arg)}</div>`;
    s.hidden = false; $("dim").hidden = false;
    document.body.classList.add("sheet-open");
    spotPlace = kind === "edit" && arg ? arg : null;
    render();
    s.tabIndex = -1; s.focus({ preventScroll: true });
    const inner = s.querySelector(".sheet-in"); if (inner && kind === "edit" && !arg) inner.addEventListener("scroll", () => { if (!jumpLock) followTabs(); }, { passive: true });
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
      if (sheetKind === "edit" && !sheetArg) followTabs();
    }
    if (wide()) showPanel();
  }
  // Edit town: light the tab of the place being looked at, and keep that tab in view in its sideways row
  function markTab(id) {
    const tabs = $("sheet").querySelector(".etabs"); if (!tabs) return;
    tabs.querySelectorAll(".et").forEach((b) => {
      const on = b.dataset.jump === id; b.classList.toggle("on", on);
      if (on) { const l = b.offsetLeft - 12, r = b.offsetLeft + b.offsetWidth + 12; if (l < tabs.scrollLeft || r > tabs.scrollLeft + tabs.clientWidth) tabs.scrollTo({ left: l, behavior: "smooth" }); }
    });
  }
  function followTabs() {
    const box = $("sheet").querySelector(".sheet-in"), tabs = box && box.querySelector(".etabs"); if (!tabs) return;
    const rows = box.querySelectorAll("[data-row]"); if (!rows.length) return;
    let cur = rows[0].dataset.row; const top = box.scrollTop + tabs.offsetHeight + 24;
    rows.forEach((r) => { if (r.offsetTop <= top) cur = r.dataset.row; });
    if (box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 4) cur = rows[rows.length - 1].dataset.row;
    markTab(cur);
  }
  // the building being swapped, lit up above the dimmed town
  // on desktop, the picked place, lit above a lightly dimmed town
  function drawSpot() {
    const o = $("spot"), isWide = wide(), id = isWide ? open : spotPlace;
    if (!id || !view || !T.PLACES[id]) { o.hidden = true; o.innerHTML = ""; return; }   // (the Speedway has no spotlight)
    o.hidden = false;
    const dim = isWide ? `<rect x="-3000" y="-3000" width="8000" height="8000" fill="${T.INK}" opacity=".2"/>` : "";
    o.innerHTML = `<svg viewBox="${view.vb}" preserveAspectRatio="${view.aspect}" font-family='${T.FONT}' aria-hidden="true">${dim}${T.spotlight(view.layout, id, pick[id], id === "clock" ? null : places[id].length)}</svg>`;
  }

  // ---------- desktop games panel ----------
  // Only while a place is picked; nothing picked shows the whole town. WHERE it opens is still to be decided (Jaime wants
  // somewhere central; three options are being mocked), so for now it is a stub on the right, styled in town.css .panel.
  function showPanel() {
    const el = $("panel");
    if (!wide() || !open) { el.hidden = true; el.innerHTML = ""; return; }
    el.hidden = false;
    el.innerHTML = open === "clock" ? favBody() : placeBody(open);
  }

  // ---------- header, bottom bar, search ----------
  function header() {
    const n = favGames().length;
    $("favn").textContent = n; $("favn").hidden = !n;
  }
  // the Notices button (town.html, top row since 2026-12-30; it was a pill in the bottom bar, 2026-12-25): a tap glides
  // the town down to the town notice board (#square), instantly with reduced motion
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#bar-board")) return;
    const sq = $("square"); if (!sq) return;
    buzz("select"); snd("tick");
    // glide so the board AND the whole mailbox beside or under it (js/letters.js) are in view, down to the post's foot.
    // Board at the top when everything fits; when it doesn't (a phone, the mailbox under the board), go further down
    // until the mailbox sits just above the bottom bar (Jaime, 2026-12-30)
    const how = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    let sc = sq.parentElement; while (sc && sc !== document.body && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
    if (!sc || sc === document.body) sc = document.scrollingElement || document.documentElement;
    const win = sc === document.scrollingElement || sc === document.documentElement;
    const view = win ? { top: 0, bottom: innerHeight } : sc.getBoundingClientRect();
    const barEl = $("bar"), br = barEl ? barEl.getBoundingClientRect() : null;   // (no bar on wide screens: then the window's foot)
    const low = Math.min(view.bottom, br && br.height ? br.top : innerHeight) - 6;
    const sign = sq.querySelector(".sq-sign"), top = (sign || sq).getBoundingClientRect().top - (sign ? 8 : 0);
    const mbs = document.querySelector("#sq-mailbox svg"), bottom = mbs ? mbs.getBoundingClientRect().bottom : sq.getBoundingClientRect().bottom;
    const byTop = top - view.top, byBottom = bottom - low;   // how far to scroll for each
    sc.scrollBy({ top: Math.max(byTop, byBottom), behavior: how });
  });
  addEventListener("cozy:townname", () => bar());   // the hint names the town (js/town-name.js)
  function bar() {
    const last = lastPlayed();
    if (last) {
      $("bar").innerHTML = `<a class="chip keep" href="${last.url}" data-id="${last.id}">${last.speedway ? `<span class="kimg" aria-hidden="true">${T.icon("speedway", pick.speedway, 34, 34)}</span>` : `<img src="${last.img}" alt="">`}<span><small>Keep playing</small><b>${esc(last.name)}</b></span><svg class="go-ic" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9,5 L16,12 L9,19" fill="none" stroke="#7a4e32" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;
    } else {
      $("bar").innerHTML = `<div class="chip keep hello"><span><b>Tap a place to see its games</b><small>Every game lives in ${esc(window.COZY_TOWN ? window.COZY_TOWN.get() : "Sunville")}</small></span></div>`;
    }
  }
  const norm = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['\u2019]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const HAY = new Map(GAMES.map((g) => [g.id, " " + norm([g.name, g.aka || "", KIND[g.id] || "", g.blurb, ...(g.tags || []), T.PLACES[PLACE[g.id]] ? T.PLACES[PLACE[g.id]].name : ""].join(" "))]));
  function search() {
    const words = norm($("q").value).split(" ").filter(Boolean), out = $("results");
    $("q-clear").hidden = !$("q").value;
    if (!words.length) { out.hidden = true; out.innerHTML = ""; return; }
    dismissTip();
    const hits = GAMES.filter((g) => words.every((w) => HAY.get(g.id).includes(" " + w) || HAY.get(g.id).includes(w)));
    out.hidden = false;
    out.innerHTML = hits.length ? `<p class="rh">${hits.length} game${hits.length === 1 ? "" : "s"}</p><ul class="grid">${hits.map((g) => tile(g).replace("</a>", `<small class="where">${esc(speedHome(g) ? T.SPEEDWAY.name : (T.PLACES[PLACE[g.id]] || T.PLACES.clock).name)}</small></a>`)).join("")}</ul>`
      : `<p class="rh">No games match “${esc($("q").value.trim())}”</p>`;
  }

  // ---------- the first-open tip ----------
  let tipShown = null;
  function setupTip() {
    if (q.get("tip") === "a" || (!raw("arcade.towntip") && !lastPlayed())) tipShown = "A";
    if (tipShown === "A") $("tipA").hidden = false;
    document.body.classList.toggle("tip-a", tipShown === "A");
  }
  function dismissTip() {
    if (!tipShown) return;
    tipShown = null; put("arcade.towntip", String(Date.now()));
    $("tipA").hidden = true; document.body.classList.remove("tip-a");
  }

  // ---------- events ----------
  function go(e, a) { const id = a.dataset.id; if (id) { tapped[id] = Date.now(); put("arcade.played", tapped); if (window.arcadeUpdateSeen) window.arcadeUpdateSeen(id); bar(); } }
  // a long-press opens Edit for that place; the click the browser sends when the finger lifts must not then pick
  // whatever the sheet put under it (a version tile, the dim). Swallowed in capture, wherever it lands, but only
  // just after the lift, so a phone that sends no click (iOS may not) can't eat the next deliberate tap.
  let press = 0, pressed = false, swallowUntil = 0;
  document.addEventListener("click", (e) => {
    if (!pressed) return;
    if (Date.now() < swallowUntil) { e.preventDefault(); e.stopPropagation(); }
    pressed = false; swallowUntil = 0;
  }, true);
  document.addEventListener("pointerdown", (e) => {
    const t = e.target.closest && e.target.closest(".tap");
    pressed = false; swallowUntil = 0; clearTimeout(press);
    if (!t || !swappable().includes(t.dataset.place)) return;
    press = setTimeout(() => { pressed = true; buzz("select"); snd("open"); if (navigator.vibrate) try { navigator.vibrate(10); } catch (x) { /* fine */ } openSheet("edit", t.dataset.place); }, 550);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((n) => document.addEventListener(n, () => { clearTimeout(press); if (pressed && n === "pointerup") swallowUntil = Date.now() + 600; }));
  document.addEventListener("contextmenu", (e) => { if (e.target.closest && e.target.closest(".tap")) e.preventDefault(); });
  document.addEventListener("click", (e) => {
    const el = e.target.closest ? e.target : e.target.parentElement;
    if (tipShown === "A" && !el.closest("[data-view]")) { dismissTip(); if (el.closest(".tap")) return; }
    const fav = el.closest("[data-fav]");
    if (fav) {
      e.preventDefault(); buzz("light");
      const on = toggleFav(fav.dataset.fav); snd(on ? "heartOn" : "heartOff");
      fav.setAttribute("aria-pressed", on); fav.innerHTML = on ? IC.heartOn || "" : IC.heartOff || "";
      header(); if (sheetKind === "favs" || (wide() && open === "clock")) refreshSheet();
      return;
    }
    // (Jaime 2026-12-27) the Speedway opens its own sheet like every place: the race, then the Garage's "Go inside" door
    if (el.closest("[data-speedway]")) { e.preventDefault(); buzz("select"); snd("open"); openSheet("place", "speedway"); return; }
    if (el.closest("[data-museum]")) { e.preventDefault(); if (!T.museumOn()) return; buzz("select"); snd("museum"); location.href = "museum.html" + T.museumQ(); return; }
    const tap = el.closest(".tap, [data-place]");
    if (tap) { e.preventDefault(); buzz("select"); const id = tap.dataset.place;
      if (id === "clock" && hasBell()) tapChime(); else snd(T.PLACES[id] ? id : "open"); openSheet(id === "clock" ? (wide() ? "place" : "favs") : "place", id); return; }
    const jump = el.closest("[data-jump]");
    if (jump) { snd("tick"); const box = $("sheet").querySelector(".sheet-in"), row = $("er-" + jump.dataset.jump), tabs = box && box.querySelector(".etabs");
      if (box && row) { clearTimeout(jumpLock); jumpLock = setTimeout(() => { jumpLock = 0; }, 700); box.scrollTo({ top: row.offsetTop - (tabs ? tabs.offsetHeight + 6 : 0), behavior: "smooth" }); } markTab(jump.dataset.jump); return; }
    if (el.closest("[data-reset]")) { snd("reset"); put("cozy.town", { v: 1 }); swappable().forEach((id) => { delete pick[id]; }); delete pick.museum; delete pick.speedway; refreshSheet(); render(); return; }
    const sw = el.closest("[data-swap]");
    if (sw) { buzz("light"); snd("swap"); savePick(sw.dataset.swap, sw.dataset.v); refreshSheet(); render(); return; }
    if (el.closest("[data-close]")) { snd("close"); if (wide() && $("sheet").hidden) { open = null; showPanel(); render(); } else closeSheet(); return; }
    if (el.closest("#dim")) { snd("close"); closeSheet(); return; }
    const view = el.closest("[data-view]");
    if (view) { snd("tick"); put("arcade.view", view.dataset.view); put("arcade.towntip", String(Date.now())); return; }
    const a = el.closest("a[data-id]"); if (a) { buzz("select"); snd("game"); go(e, a); return; }   // the link goes on at once
    if (wide() && open && el.closest("#map") && $("sheet").hidden) { snd("close"); open = null; showPanel(); render(); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (!$("sheet").hidden || (wide() && open)) snd("close"); closeSheet(); if (wide() && open) { open = null; showPanel(); render(); } return; }
    const t = e.target.closest && e.target.closest(".tap");
    if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); t.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  });
  $("fav-btn").addEventListener("click", () => { snd("open"); openSheet(wide() ? "place" : "favs", "clock"); });
  $("edit-btn").addEventListener("click", () => { snd("open"); openSheet("edit", null); });
  // Edit town's name box: save as she types (cleaned: trimmed, no emojis, 16 at most); Done on the keyboard just closes it
  document.addEventListener("input", (e) => { if (e.target.id !== "tn-in" || !window.COZY_TOWN) return;
    const c = window.COZY_TOWN.clean(e.target.value); if (c !== e.target.value.trim()) e.target.value = c; window.COZY_TOWN.set(c);
    const ok = document.querySelector(".tn-ok"); if (ok) { ok.textContent = "Saved"; ok.classList.add("on"); clearTimeout(ok._t); ok._t = setTimeout(() => ok.classList.remove("on"), 1400); } });
  document.addEventListener("keydown", (e) => { if (e.target.id === "tn-in" && e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
  document.addEventListener("focusout", (e) => { if (e.target.id === "tn-in") e.target.value = window.COZY_TOWN.clean(e.target.value) || window.COZY_TOWN.DEFAULT; });
  $("q").addEventListener("input", search);
  $("q-clear").addEventListener("click", () => { snd("close"); $("q").value = ""; search(); $("q").focus(); });
  let wasWide = wide();
  let rT = 0, drawnW = VW();   // the width the map was last laid out for
  // a phone turned sideways (in the racer, say) and back upright: lay the map out again for the width it has now
  const relayout = () => { drawnW = VW(); render(); };
  addEventListener("resize", () => {
    const w = wide();
    if (w !== wasWide) { wasWide = w; drawnW = VW(); closeSheet(); open = null; render(); showPanel(); return; }
    if (!w && VW() > 500) { clearTimeout(rT); rT = setTimeout(relayout, 120); }
    else if (!w && (VW() !== phoneW || VW() !== drawnW)) { phoneW = VW(); phoneH = VH(); clearTimeout(rT); rT = setTimeout(relayout, 120); }
    // the height jumped by far more than a toolbar wobble: the installed app on iPhone can start with its sideways
    // height after a game was played sideways, then put it right a moment later (Jaime, 2026-12-25)
    else if (!w && Math.abs(VH() - phoneH) > 140) { phoneH = VH(); clearTimeout(rT); rT = setTimeout(relayout, 120); }
  });
  // and check again shortly after load, in case that correction came without a resize event
  const recheck = () => { if (!wide() && VW() <= 500 && Math.abs(VH() - phoneH) > 140) { phoneH = VH(); phoneW = VW(); relayout(); } };
  setTimeout(recheck, 400); setTimeout(recheck, 1200);
  document.addEventListener("visibilitychange", () => document.body.classList.toggle("still", document.hidden));
  // a game opened from here and then Back: the page may come from the back-forward cache
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    Object.assign(tapped, obj("arcade.played")); bar();
    // it may have been laid out sideways before the game was opened and come back upright (Jaime, 2026-12-25)
    const w = wide();
    if (w !== wasWide) { wasWide = w; drawnW = VW(); closeSheet(); open = null; render(); showPanel(); }
    else if (!w && VW() !== drawnW) { if (VW() <= 500) { phoneW = VW(); phoneH = VH(); } relayout(); }
    setTimeout(recheck, 400);
  });

  // ---------- the "New games!" notice board (Jaime, 2026-12-24) ----------
  // A town-hall cork board pops up over the town when games were added since this device last saw the board: one pinned
  // paper per new game (cover, name, where it lives). Tap a paper to play; tap the town or the X to close; the cork
  // and frame do nothing, so a near-miss never closes it. Closing counts the whole board as seen (pages not turned
  // too); those games keep "New!" on their tiles. It comes back only when a newer game is added.
  // First visit: nothing (everything is new then, and every tile says New!). A returning visitor from before the
  // board sees the last 3 weeks' games they haven't opened, at most the newest 12, then "and lots more!". Every
  // notice is a small card, four to a page on a phone (see "notices: small cards" below).
  // Keys: arcade.board (the newest added date this device has been shown), arcade.lastVisit (today, every visit).
  const ADDED = window.ARCADE_ADDED || {};
  const BOARD_FROM = "2026-12-21";   // games.js dates every game from before the board to this day
  const dayStr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const BASE = (window.ARCADE_GAMES || []).filter((g) => !HIDDEN.includes(g.id) && !g.soon && ADDED[g.id]).map((g) => (speedHome(g) ? SPEED : BY.get(g.id) || g))
    .concat(!SPEED_LISTED && T.speedwayOn && T.speedwayOn() && ADDED[SPEED.id] ? [SPEED] : []);   // the Speedway's racer (before it was on the games list)
  const newest = BASE.reduce((m, g) => (ADDED[g.id] > m ? ADDED[g.id] : m), "");
  const where = (g) => { if (g.speedway) return "at the Speedway"; const p = T.PLACES[PLACE[g.id]]; return p && PLACE[g.id] !== "clock" ? `at the ${p.name}` : "in the Town Square"; };
  const PAPER = ["#fffaf3", "#fff1c4", "#ffe1e6", "#dff1fb"], PIN = ["#f0745c", "#8fd0f2", "#ffd166", "#9fe0b8", "#f9aebd"], TILT = [-3, 2.5, 2, -2.5, -2, 3];
  let board = null, bPages = [], bAt = 0, bRe = null, bBack = null;   // bRe: the posting dates when re-reading (the town square board)
  // "New friend in town!" (Jaime, 2026-12-24): when a friend moves in, the same board carries one more kind of paper, with
  // their face, a hello and where to find them. It is all in this list; a friend is on the board until their last day,
  // on the board's own rules: never on a first visit, and once it has been closed it is seen (arcade.pals: the ids seen).
  // The friend is a small card (their face, their name) among that day's notices; a tap opens their bigger paper.
  // (Snowball the white pig's id is "snowpig": "snowball" is the polar bear, shown as Pudding.)
  const NEW_PALS = [
    { id: "typhoon", name: "Typhoon", date: "2027-01-02", until: "2027-02-06", img: "img/friends/party-typhoon.png",
      hello: "He is the little water dragon from Castles in the Sky, and now he joins everyone in the closet.",
      links: [["Play Castles in the Sky", "/little-constellations/"], ["Dress him up", "/dress-up/"]] },
    { id: "blueberry", name: "Blueberry", date: "2026-12-27", until: "2027-02-03", img: "img/friends/party-blueberry.png",
      hello: "He is the pony from Trail Ride, and now he stands up tall with everyone.",
      links: [["Play Trail Ride", "/trail-ride/"], ["Dress him up", "/dress-up/"]] },
    { id: "snowpig", name: "Snowball", date: "2026-12-24", until: "2027-01-31", img: "img/friends/party-snowpig.png",
      hello: "He rides the balloon in Lofty, and he loves anything that spins.",
      links: [["Play Lofty", "/balloon-heights/"], ["Dress him up", "/dress-up/"]] },
  ];
  function palList() {
    if (q.get("board") === "demo") return q.get("pal") ? NEW_PALS.slice() : [];
    if (q.get("board") === "show") return NEW_PALS.slice();
    const back = raw("arcade.board") || raw("arcade.lastVisit") || raw("arcade.towntip") || raw("arcade.townseen") || Object.keys(tapped).length;
    if (!back) { palsSeen(); return []; }   // a first visit: nothing
    let seen = []; try { const v = json("arcade.pals"); if (Array.isArray(v)) seen = v; } catch (e) { /* none */ }
    const now = dayStr(new Date());
    return NEW_PALS.filter((p) => !seen.includes(p.id) && now <= p.until);
  }
  function palsSeen() { put("arcade.pals", NEW_PALS.map((p) => p.id)); }
  // ---------- notices: small cards, several to a page (Jaime, 2026-12-29) ----------
  // "When you see a notice board, there's lots of things that fit at once, not gigantic ones that take up the whole
  // board." Every notice is a small pinned card like the first "New games!" papers: a little picture, a short title and
  // one short line. Four to a page on a phone (two by two), six on an iPad. A tap opens it: a game notice goes straight
  // to its game; a notice with more to say (a note) opens its bigger paper on the board, with a way back.
  // News notices run on the friends' rules: never on a first visit, until their last day, seen once the board is closed
  // (arcade.news: the ids seen). A notice with game: is that game's own, so the automatic card for it stays off the
  // board; a player who has already opened that game doesn't get it.
  //
  // ADD A NOTICE: one line at the TOP of this list (newest first). The board packs them itself: the newest day's
  // notices fill a page until it holds 4, then the next page starts. Fields:
  //   game  the game it is about. For a new game that is all it needs: id, picture, title (the game's name) and line
  //         (where it lives in town) all come from games.js.
  //   date  the day it is posted (YYYY-MM-DD). until: its last day (leave it out for about 5 weeks).
  //   id    only when it isn't the game's id (a second notice for one game, or no game).
  //   img, head, line   the picture, the short title (about 3 words) and the one short line (about 4 words).
  //   note  only if there is more to say: then a tap opens a bigger paper with this text and its buttons.
  //   links [["Button words", "/url/", "game-id it opens"]]: the bigger paper's buttons, and where a tap goes when there
  //         is no note (default: Play <game>).
  //   e.g.  { game: "strata", date: "2026-12-30" },
  //         { id: "favs-10", date: "2026-12-28", img: "img/dress-up.jpg", head: "10 favourites", line: "in the Closet", note: "...", links: [["Pick favourites", "/dress-up/"]] },
  // Test: town.html?board=demo&news=1 (these notices), ?board=show (every notice).
  const NEWS_DATA = [
    { id: "flea-market", game: "tile-garden", date: "2027-01-02", img: "img/tile-garden.jpg", head: "Flea Market", line: "Tile Garden, all new", note: "Tile Garden is Flea Market now! The same mahjong solitaire, at an evening flea market: pair up price-tagged boxes of old treasures, from a roller skate to a lava lamp, until the stall is sold out and the whole market lights up, string by string. There are 54 finds to come across, on Easy, Medium or Hard. The boards are new, so best times start fresh, but your count carries on and a game you left half played is still there." },
    { id: "rail-yard-new", game: "shunting-yard", date: "2027-01-02", img: "img/shunting-yard.jpg", head: "Baba's Rail Yard", line: "a whole new yard", note: "Baba's Rail Yard is all new! Big freight cars of presents, fish, cheese, frogs, oranges and jam roll through a green mountain yard with a duck pond, a brick station and a grand turntable. The rules are the same, and your saved games are all still there. Baba has a new warm charcoal coat too, all over town." },
    { id: "tide-peekers", game: "mole-pop", date: "2027-01-02", img: "img/mole-pop.jpg", head: "Tide Peekers", line: "Mole Pop, all new", note: "Mole Pop is Tide Peekers now! The same quick tapping game, down at the tide pools: tap the octopus, the urchin, the sea stars and the rest before they duck. A hermit crab tucks into its shell and takes two taps, a gold garibaldi is worth 50, and the clam is only minding its pearl, so leave it be. Your best score is still there." },
    { game: "clover-journal", date: "2027-01-02", head: "Clover Journal", line: "find the four-leaf clovers", note: "A new game by the windmill: Clover Journal! Swipe to sweep the pink and white clover blossoms aside, find the four-leaf clovers (look closely, some three-leafs try to fool you) and press every one into a botanist's journal. Beetles wander the patch, and Hint sends one to sit on a lucky clover. Very rarely a patch hides one of twenty rare specimens, each with its own plate, and the museum's Conservatory has a new Clover Cabinet to show them.", links: [["Play Clover Journal", "/clover-journal/"]] },
    { id: "castles-sky", game: "little-constellations", date: "2027-01-02", img: "img/little-constellations.jpg", head: "Castles in the Sky", line: "Little Constellations, all new", note: "Little Constellations is Castles in the Sky now! The same bridges puzzle, high above pink sunset mountains: join the floating castles with rope bridges, and each shield says how many bridges that castle needs. A finished castle raises its flag and lights its windows. Join them all into one kingdom and the day ends with lanterns along the bridges, nightfall and the kingdom's own constellation, to new music. And say hello to Typhoon, the little water dragon who lives there.", links: [["Play Castles in the Sky", "/little-constellations/", "little-constellations"]] },
    { game: "pyrotechnics", date: "2027-01-01", head: "Pyrotechnics", line: "a fireworks chain puzzle", note: "A new game at the Fairground: Pyrotechnics! Drop shells (Ring, Cross, Willow and Spinner) into the mortars so that one match sets off the whole sky in a single chain, then watch the fireworks go up. Every puzzle is new, on Easy, Medium or Hard and a small or big sky.", links: [["Play Pyrotechnics", "/pyrotechnics/", "pyrotechnics"]] },
    { game: "juice-junction", date: "2026-12-31", head: "Juice Junction", line: "a new juice-pouring rush", note: "A new game at the Fairground: Juice Junction! Turn the tubes to lead red, yellow and blue juice from the barrels to the thirsty gophers, and mix two juices for orange, green or purple. Mind the sludge, and serve every gopher before they get grumpy. Turn your phone sideways to play.", links: [["Play Juice Junction", "/juice-junction/", "juice-junction"]] },
    { id: "marble-wagon", date: "2026-12-31", img: "img/marble-run.jpg", head: "Marble Machine", line: "a travelling show wagon", note: "Marble Machine has moved into a travelling show wagon: cream and cherry paint, a scalloped awning with warm bulbs, little pennants and big spoked wheels, parked in a meadow at dusk. A brass horn pours the marbles in, the rails are plain brass with ruby clamps, the marbles are a touch smaller, and purple is a brighter violet. Same machines, same turns.", links: [["Play Marble Machine", "/marble-run/", "marble-run"]] },
    { id: "marble-endless", date: "2026-12-31", img: "img/marble-run.jpg", head: "Marble Machine", line: "a new machine every time", note: "Marble Machine never runs out now: every machine is new, on Easy, Medium or Hard. Every part you turn leads somewhere, so trace where each colour goes, and watch out for the parts that carry two colours at once. The turning parts are clearer too: a switch box with an arrow, and gumball machines holding just the colours in play.", links: [["Play Marble Machine", "/marble-run/", "marble-run"]] },
    { id: "strata-endless", date: "2026-12-31", img: "img/strata.jpg", head: "Strata", line: "one endless dig", note: "Strata is one endless dig now. Every few taps a new row of rock rises from below, and the dig goes on until the rock reaches the top. Every 25 m the cliff turns to the next era's rock, right where it is, from the Ice Age down to the Permian. Big groups score much more, and digging down to the bedrock line wins a Clean cliff jackpot. Tap New dig under the cliff to start again at the top, or at any era you have reached. Your fossils are all still in the book.", links: [["Play Strata", "/strata/", "strata"]] },
    { id: "pinball-carousel", date: "2026-12-31", img: "img/little-pinball.jpg", head: "Little Pinball", line: "a carousel table", note: "Little Pinball has a brand new table: cherry and gold, with a big painted carousel in the middle. The bumpers ride round under its striped roof, two carousel horses leap on their gold poles, and an ADMIT ONE ticket booth waits down by the flippers. Same table, same shots, all new paint.", links: [["Play Little Pinball", "/little-pinball/", "little-pinball"]] },
    { id: "marble-machine", date: "2026-12-31", img: "img/marble-run.jpg", head: "Marble Machine", line: "Marble Run, all new", note: "Marble Run is Marble Machine now: a sweet factory at night, in plum and brass. Each machine is almost built and sorts marbles by colour: turn its parts so every colour rolls into the jar with its colour lid, and the rainbow jar catches the rest, your collected marbles too. 24 machines on three floors.", links: [["Play Marble Machine", "/marble-run/", "marble-run"]] },
    { id: "drip-drop", date: "2026-12-31", img: "img/raindrop-run.jpg", head: "Drip Drop", line: "Raindrop Run moved underground", note: "Raindrop Run has a new name and a new home: Drip Drop, in a dripping blue grotto. Drips fall from the stalactites; sandstone ledges, stone pipes and a cut crystal steer them to the cave flowers. Keep the candle lanterns dry. Same puzzles, and your saved games are all still there.", links: [["Play Drip Drop", "/raindrop-run/", "raindrop-run"]] },
    { id: "polish-day", date: "2026-12-31", img: "img/cookie-box.jpg", head: "Polish day", line: "fresh looks all over town", note: "A whole day of glow-ups! Fresh looks for Sock Drawer, Snowfall Stars, Cookie Box, Cake Stacks, Lofty and Hamster Tubes, rock pools in Two by Two and a pale butter wall in Fish Tanks. Every Snug Lunch has its own box and scene, Lantern Manor and Lantern Festival show their scenes on phones, and Carrot Patch's soil looks freshly watered. Games are roomier on an iPad, the shelf has new covers, tips step aside after your first 3 games, and a friend's photo now stands in Hanagrams.", links: [["Play Cookie Box", "/cookie-box/", "cookie-box"], ["Play Snug Lunch", "/snug-lunch/", "snug-lunch"]] },
    { id: "monsters-graveyard", date: "2026-12-31", img: "img/news-lantern-graveyard.jpg", head: "Lantern Graveyard", line: "Many Monsters' new look", note: "Many Monsters has moved to a lantern-lit graveyard by moonlight. Miss the frogs? Tap the little switch at the end of the size row to go back to Firefly Bayou whenever you like.", links: [["Play Many Monsters", "/galaxies/", "galaxies"]] },
    { id: "lantern-manor", date: "2026-12-31", img: "img/news-lantern-manor.jpg", head: "Lantern Manor", line: "a haunted parlour", note: "Lantern Festival has a spooky side: Lantern Manor, a candlelit haunted parlour with a grandfather clock and a crackling fire. Tap the little switch at the end of the button row to light candles instead of paper lanterns.", links: [["Play Lantern Manor", "/lantern-festival/", "lantern-festival"]] },
    { id: "pumpkin-patch", date: "2026-12-31", img: "img/news-pumpkin-patch.jpg", head: "Pumpkin Patch", line: "Carrot Patch by night", note: "Carrot Patch has a night look: pick pumpkins under the moon, past a scarecrow and his crow, jack-o'-lanterns and a ghost or two. Tap the little switch at the end of the size row to go back to the sunny day.", links: [["Play Carrot Patch", "/carrot-patch/", "carrot-patch"]] },
    { id: "slice-trattoria", date: "2026-12-31", img: "img/news-trattoria.jpg", head: "Trattoria makeover", line: "at Sunny Slice", note: "Sunny Slice Pizzeria is a trattoria now: brick dome ovens with real fire, a little brick breadstick oven and glasses of lemonade. Every decor look is restyled, with new floors, walls and rugs, and a new Counter colour to paint the counters walnut, cream marble, terracotta or navy.", links: [["Play Sunny Slice", "/sunny-slice-pizzeria/", "sunny-slice"]] },
    { id: "sleuth-chocolates", date: "2026-12-31", img: "img/news-sweet-sleuth.jpg", head: "New chocolates", line: "at Sweet Sleuth", note: "Every chocolate in Sweet Sleuth is redrawn, in deep fluted paper cups, and the shop has a new cocoa wall with gold fleurs. The Bakery's box of chocolates has the new ones too.", links: [["Play Sweet Sleuth", "/sweet-sleuth/", "sweet-sleuth"]] },
    { id: "cafe-cake-cabinet", date: "2026-12-31", img: "img/news-cake-cabinet.jpg", head: "A cake cabinet", line: "at the museum café", note: "The museum café has a tall Pudding & Co. cake cabinet behind the counter. Every new cake you finish in Pudding & Co. takes its place on the shelves; scroll up to see them all.", links: [["Visit the café", "museum.html#cafe"], ["Play Pudding & Co.", "/icing-on-top/", "icing-on-top"]] },
    { game: "weigh-in", date: "2026-12-31" },
    { game: "icing-on-top", date: "2026-12-31" },
    { id: "blueberry-hair", date: "2026-12-30", img: "img/news-blueberry.jpg", head: "Blueberry", line: "a new hairdo", note: "Blueberry has a sleek ink mohawk and a full mane now. Visit the Closet to see his new look, hats and all." },
    { id: "sunville", date: "2026-12-30", img: "img/news-sunville.jpg", head: "Welcome to Sunville", line: "our town has a name", note: "The town has a name now, on a little sign by the mailbox. Tap the sign if you would like to give your town a name of your own.", links: [] },
    { id: "nye-fireworks", date: "2026-12-30", until: "2027-01-01", img: "img/news-fireworks.jpg", head: "New Year's Eve", line: "fireworks over town", note: "On December 31, right up to 2am, fireworks go off over town. Tap the sky to set off a few more of your own.", links: [] },
    { id: "calmer-finishes", date: "2026-12-30", img: "img/trail-ride.jpg", head: "Calmer finishes", line: "no stars, no par", note: "No more stars or par in Turtle Tilt, Merry Rounds, Pocket Parlour trick shots, Trail Ride, Baba's Rail Yard and Sparkle Swap. Every game with a clock now shows a New best time! ribbon when you beat yours.", links: [["Play Trail Ride", "/trail-ride/", "trail-ride"]] },
    { id: "evenings-town", date: "2026-12-30", img: "img/news-evening.jpg", head: "Evenings in town", line: "friends out for walks", note: "The sky and the sea now follow the time of day, from sunrise to a starry night, and friends go for little walks around town.", links: [] },
    { game: "seating-plan", date: "2026-12-30" },
    { game: "word-square", date: "2026-12-30" },
    { game: "sliding-vines", date: "2026-12-30" },
    { game: "garden-strands", date: "2026-12-30" },
    { game: "vine-weaver", date: "2026-12-30" },
    { game: "hanagrams", date: "2026-12-30" },
    { game: "strata", date: "2026-12-30" },
    { game: "trench-lights", date: "2026-12-29" },
    { game: "just-a-splash", date: "2026-12-29" },
    { game: "shunting-yard", date: "2026-12-29" },
    { game: "rain-garden", date: "2026-12-29" },
    { game: "raindrop-run", date: "2026-12-29" },
    { game: "turtle-tilt", date: "2026-12-29" },
    { game: "orbit-cipher", date: "2026-12-29" },
    { id: "snug-lunch-foods", game: "snug-lunch", date: "2026-12-29", head: "Snug Lunch", line: "three new lunches", note: "Vietnamese, Italian and a Dessert box: 49 new foods to fit in." },
    { game: "jazz-jam", date: "2026-12-29" },
    { game: "stained-glass", date: "2026-12-29" },
    { id: "rally-daydream", date: "2026-12-29", img: "img/news-daydream-cup.jpg", head: "The Daydream Cup", line: "four new races", note: "Pancake Peaks, Tick Tock Speedway, Splash Slide Park and one long climb Up the Beanstalk.", links: [["Play Toot Toot Rally", "/racer/", "racer"]] },
    { game: "marble-run", date: "2026-12-28" },
    { id: "rally-cup", date: "2026-12-28", img: "img/news-hometown-cup.jpg", head: "The Hometown Cup", line: "four new races", note: "Around the Town, Hamster Hideaway, Hoodoo Badlands, and Tiny in My Room through your own bedroom.", links: [["Play Toot Toot Rally", "/racer/", "racer"]] },
    { id: "monsters-glow", date: "2026-12-28", img: "img/galaxies.jpg", head: "Many Monsters", line: "new ember imps", note: "Grinning ember imps, and the monster under the bed finds lost treasures from the other games.", links: [["Play Many Monsters", "/galaxies/", "galaxies"]] },
    { id: "favs-10", date: "2026-12-28", img: "img/dress-up.jpg", head: "10 favourites", line: "in the Closet", note: "Pick up to ten favourite friends in the Closet, and they take turns around town.", links: [["Pick favourites", "/dress-up/"]] },
  ];
  const plusDays = (d, n) => { const t = new Date(d + "T12:00"); t.setDate(t.getDate() + n); return dayStr(t); };
  // notices show a game's square card picture too, like the sheet and the List (Jaime, 2027-01-02); the news-*.jpg pictures
  // were drawn for their notices and stay as they are
  const noticePic = (src) => (window.arcadeCardImg && !/^img\/news-/.test(src) ? window.arcadeCardImg({ img: src }) : src);
  const NEW_NEWS = NEWS_DATA.map((n) => {
    const g = n.game ? BY.get(n.game) : null;
    return Object.assign({}, n, { id: n.id || n.game, until: n.until || plusDays(n.date, 38), img: noticePic(n.img || (g ? g.img : "")), head: n.head || (g ? g.name : ""),
      line: n.line || (g ? where(g) : ""), links: n.links || (g ? [[`Play ${g.name}`, `${g.url}${g.q || ""}`, g.id]] : []),
      fresh: !!(g && ADDED[g.id] === n.date) });   // fresh: the game itself is new that day (a "New games!" card)
  });
  const newsGame = (n) => (n.game ? BY.get(n.game) : null);
  function newsList() {
    if (q.get("board") === "demo") return q.get("news") ? NEW_NEWS.slice() : [];
    if (q.get("board") === "show") return NEW_NEWS.slice();
    const back = raw("arcade.board") || raw("arcade.lastVisit") || raw("arcade.towntip") || raw("arcade.townseen") || Object.keys(tapped).length;
    if (!back) { newsSeen(); return []; }   // a first visit: nothing
    const now = dayStr(new Date()), seen = newsSeenIds();
    return NEW_NEWS.filter((n) => { const g = newsGame(n); return !seen.includes(n.id) && now <= n.until && !(g && played(g)); });
  }
  function newsSeenIds() { let seen = []; try { const v = json("arcade.news"); if (Array.isArray(v)) seen = v; } catch (e) { /* none */ } return seen; }
  function newsSeen() { put("arcade.news", NEW_NEWS.map((n) => n.id)); }
  // the games whose own notice covers them: off the auto cards while that notice is up or has been seen
  function newsCovers(showing) {
    const now = dayStr(new Date()), seen = newsSeenIds();
    return NEW_NEWS.filter((n) => n.game && (showing.includes(n) || seen.includes(n.id) || now <= n.until)).map((n) => n.game);
  }
  // the bigger papers, opened from a card that has more to say
  const newsPaper = (n) => `<div class="bn bn-pal bn-upd bn-news-big" style="--tilt:-1deg;--paper:#fff1c4;--pin:#f0745c"><i class="pin"></i><img src="${n.img}" alt="" width="480" height="480" decoding="async">
      <div><b>${esc(n.head)}</b><small>${esc(n.note)}</small><span class="bn-go">${n.links.map(([t, u, gid]) => `<a href="${u}" data-news="${n.id}"${gid ? ` data-ngame="${gid}"` : ""}>${esc(t)}</a>`).join("")}</span></div></div>`;
  // "New in town: 9 new worlds in Teeny Golf!" (Jaime, 2026-12-25): a big update to a game this player already knows
  // (games.js ARCADE_UPDATED) pins one notice, on the friends' rules: never on a first visit, only to someone whose save
  // shows they haven't tried the new part, until its last day, and once the board is closed it is seen
  // (arcade.updBoard: the "id@date"s seen). Test: ?board=demo&upd=1.
  const UPD = window.ARCADE_UPDATED || {};
  const updKey = (id) => `${id}@${UPD[id].date}`;
  function updList() {
    const all = Object.keys(UPD).map((id) => BY.get(id)).filter((g) => g && !HIDDEN.includes(g.id));
    if (q.get("board") === "demo") return q.get("upd") ? all : [];
    if (q.get("board") === "show") return all;
    const back = raw("arcade.board") || raw("arcade.lastVisit") || raw("arcade.towntip") || raw("arcade.townseen") || Object.keys(tapped).length;
    if (!back) { updsSeen(); return []; }   // a first visit: nothing
    let seen = []; try { const v = json("arcade.updBoard"); if (Array.isArray(v)) seen = v; } catch (e) { /* none */ }
    const now = dayStr(new Date());
    return all.filter((g) => { const u = UPD[g.id]; if (seen.includes(updKey(g.id)) || now > u.until) return false; try { return !!u.fresh(S); } catch (e) { return false; } });
  }
  function updsSeen() { put("arcade.updBoard", Object.keys(UPD).map(updKey)); }
  const updPaper = (g) => { const u = UPD[g.id];
    return `<div class="bn bn-pal bn-upd" style="--tilt:-1deg;--paper:#fff1c4;--pin:#f0745c"><i class="pin"></i><img src="${noticePic(g.img)}" alt="" width="480" height="480" decoding="async">
      <div><b>${esc(u.head)}</b><small>${esc(u.note)}</small><span class="bn-go"><a href="${g.url}${g.q || ""}" data-upd="${g.id}">Play ${esc(g.name)}</a></span></div></div>`; };
  const palPaper = (p) => `<div class="bn bn-pal" style="--tilt:-1deg;--paper:#fffaf3;--pin:#ffd166"><i class="pin"></i><img src="${p.img}" alt="" width="157" height="220" decoding="async">
      <div><b>Say hello to ${esc(p.name)}!</b><small>${esc(p.hello)}</small><span class="bn-go">${p.links.map(([t, u]) => `<a href="${u}" data-pal="${p.id}">${esc(t)}</a>`).join("")}</span></div></div>`;
  function boardList() {
    if (q.get("board") === "demo") return BASE.slice().sort((a, b) => (ADDED[b.id] > ADDED[a.id] ? 1 : ADDED[b.id] < ADDED[a.id] ? -1 : 0)).slice(0, +(q.get("n") || (q.get("upd") || q.get("news") ? 0 : 4)));   // ?board=demo&upd=1: the update's page alone
    const seen = raw("arcade.board"), last = raw("arcade.lastVisit");
    const back = seen || last || raw("arcade.towntip") || raw("arcade.townseen") || Object.keys(tapped).length;
    if (!back || !newest) { if (newest) boardDay(); return []; }   // a first visit: nothing
    let cut = seen || (last && /^\d{4}-\d\d-\d\d$/.test(last) ? last : "");
    if (!cut) { const d = new Date(); d.setDate(d.getDate() - 21); cut = dayStr(d); }   // from before the board: the last 3 weeks
    if (cut < BOARD_FROM) cut = BOARD_FROM;   // the games that were here before the board never go on it
    if (q.get("board") === "show") cut = "";
    // a game added later on the day this device last saw (Mole Pop after Spot of Tea, 2026-12-25) is still new:
    // arcade.boardIds holds the ids that day's board had; without it (seen before this list), that day's unplayed games
    let ids = []; try { const v = json("arcade.boardIds"); if (Array.isArray(v)) ids = v; } catch (e) { /* none */ }
    return BASE.filter((g) => (ADDED[g.id] > cut || (seen && ADDED[g.id] === cut && !ids.includes(g.id))) && !played(g)).sort((a, b) => (ADDED[b.id] > ADDED[a.id] ? 1 : ADDED[b.id] < ADDED[a.id] ? -1 : 0));
  }
  // Every notice is one item: { news }, { pal }, { upd }, { g } (a new game with no notice of its own) or { lots }.
  // On one day: the news first (in list order), then a friend, an update, then that day's other new games.
  const itemDay = (n) => (n.news ? n.news.date : n.pal ? n.pal.date || "" : n.upd ? UPD[n.upd.id].date : n.g ? ADDED[n.g.id] || "" : "");
  const byDay = (items) => items.map((n, i) => [n, i]).sort((a, b) => { const x = itemDay(a[0]), y = itemDay(b[0]); return x < y ? 1 : x > y ? -1 : a[1] - b[1]; }).map((p) => p[0]);
  const perPage = () => (innerWidth >= 700 && innerHeight >= 900 ? 6 : 4);   // two by two on a phone, three by two on an iPad
  function pack(items) { const per = perPage(), pages = []; for (let i = 0; i < items.length; i += per) pages.push(items.slice(i, i + per)); return pages.length ? pages : [[]]; }
  const isGameCard = (n) => !!(n.g || (n.news && n.news.fresh));
  function paper(n, k) {
    const st = `--tilt:${TILT[k % TILT.length]}deg;--paper:${PAPER[k % PAPER.length]};--pin:${PIN[k % PIN.length]};--k:${k}`;
    const card = (pic, head, line, more) => `<i class="pin"></i>${pic}<b>${esc(head)}</b><small>${esc(line)}</small>${more ? `<span class="bn-tag" aria-hidden="true">Read more</span>` : ""}`;
    const img = (src, cls) => `<img${cls ? ` class="${cls}"` : ""} src="${src}" alt="" width="480" height="480" decoding="async">`;
    if (n.lots) return `<div class="bn bn-lots" style="${st}"><i class="pin"></i><b>and lots more!</b><small>Search the town to find them all</small></div>`;
    if (n.news) { const x = n.news;
      if (x.note) return `<button type="button" class="bn bn-news bn-opens" data-more="${k}" data-news="${x.id}" style="${st}" aria-label="${esc(x.head)}, ${esc(x.line)}: read more">${card(img(x.img), x.head, x.line, 1)}</button>`;
      const [, u, gid] = x.links[0] || ["", "#"];
      return `<a class="bn bn-news" href="${u}" data-news="${x.id}"${gid ? ` data-ngame="${gid}"` : ""} style="${st}" aria-label="${esc(x.head)}, ${esc(x.line)}">${card(img(x.img), x.head, x.line)}</a>`; }
    if (n.pal) return `<button type="button" class="bn bn-friend bn-opens" data-more="${k}" style="${st}" aria-label="Say hello to ${esc(n.pal.name)}">${card(img(n.pal.img, "bn-face"), n.pal.name, "a new friend", 1)}</button>`;
    if (n.upd) { const u = UPD[n.upd.id];
      return `<button type="button" class="bn bn-upd-card bn-opens" data-more="${k}" style="${st}" aria-label="${esc(u.head)}: read more">${card(img(noticePic(n.upd.img)), n.upd.name, (u.label || u.head).replace(/!$/, "").toLowerCase(), 1)}</button>`; }
    const g = n.g;
    return `<a class="bn" href="${g.url}${g.q || ""}" data-bid="${g.id}" style="${st}" aria-label="Play ${esc(g.name)}, ${esc(where(g))}">${card(g.speedway ? `<span class="bn-art">${T.icon("speedway", pick.speedway, 150, 116)}</span>` : img(noticePic(g.img)), g.name, where(g))}</a>`;
  }
  let bMore = null, bTall = 0;   // the notice whose bigger paper is open, or null; the board's tallest page so far
  function drawBoard() {
    const pg = bPages[bAt], many = bPages.length > 1;
    // one banner for a whole posting day (re-read) or the whole board (the pop-up), so it doesn't change page to page
    const days = bRe ? bRe[bAt].split(" ") : null, set = [].concat(...bPages.filter((p, i) => !bRe || bRe[i].split(" ").some((d) => days.includes(d))));
    const pals = set.filter((n) => n.pal).length, games = set.filter(isGameCard).length;
    const sign = bMore && bMore.pal ? "New friend in town!" : games === set.length ? "New games!" : pals === set.length ? (pals > 1 ? "New friends in town!" : "New friend in town!") : "New in town!";
    board.querySelector(".nb-sign b").textContent = sign;
    board.querySelector(".nb-sign").classList.toggle("long", sign.length > 12);
    board.querySelector(".nb-sign small").textContent = bRe && bRe[bAt] ? `posted ${dayRange(days)}` : "posted by the Town Hall";
    board.querySelector(".nb").classList.toggle("six", perPage() > 4);
    const cork = board.querySelector(".nb-cork"), foot = board.querySelector(".nb-foot");
    cork.className = `nb-cork ${bMore ? "more" : `n${pg.length}`}`;
    cork.style.minHeight = bTall ? `${bTall}px` : "";   // the board keeps its tallest size: the arrows and the X never jump
    foot.hidden = false;
    if (bMore) {
      board.querySelector(".nb-notes").innerHTML = bMore.news ? newsPaper(bMore.news) : bMore.pal ? palPaper(bMore.pal) : updPaper(bMore.upd);
      foot.innerHTML = `<button type="button" class="nb-back" data-bback><svg viewBox="0 0 30 22" width="26" height="19" aria-hidden="true"><path d="M27 11 H7 M15 3 L5 11 L15 19" fill="none" stroke="#7a4e32" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Back to the board</button>`;
    } else {
      board.querySelector(".nb-notes").innerHTML = pg.map(paper).join("");
      foot.innerHTML = many
        ? `<button type="button" class="nb-arrow" data-bpage="prev" aria-label="Page before"${bAt ? "" : " disabled"}>&#9664;</button><span>Page ${bAt + 1} of ${bPages.length}</span><button type="button" class="nb-arrow" data-bpage="next" aria-label="Next page"${bAt < bPages.length - 1 ? "" : " disabled"}>&#9654;</button>`
        : games === pg.length ? `<div class="nb-letter"><i class="pin"></i><svg viewBox="0 0 30 22" width="30" height="22" aria-hidden="true"><rect x="1.5" y="1.5" width="27" height="19" rx="3" fill="#ffd9a0" stroke="#7a4e32" stroke-width="2.5"/><path d="M2.5 3 L15 12.5 L27.5 3" fill="none" stroke="#7a4e32" stroke-width="2.5" stroke-linejoin="round"/><circle cx="15" cy="12.5" r="3" fill="#f0745c" stroke="#7a4e32" stroke-width="1.8"/></svg><span>Welcome back! Find them in town, or search for them up top.</span></div>` : "";
      foot.hidden = !foot.innerHTML;
    }
    cork.scrollTop = 0;   // a new page starts at its top
    bTall = Math.max(bTall, cork.offsetHeight);
    board.classList.remove("turn"); void board.offsetWidth; board.classList.add("turn");
  }
  function boardDay() { put("arcade.board", newest); put("arcade.boardIds", BASE.filter((g) => ADDED[g.id] === newest).map((g) => g.id)); }
  function boardSeen() { if (newest) boardDay(); palsSeen(); updsSeen(); newsSeen(); }
  function closeBoard() {
    if (!board) return;
    if (!bRe) boardSeen();   // re-reading never counts as seeing: a pop-up still to come still pops up
    const b = board; board = null; bRe = null; bMore = null; document.body.classList.remove("board-open");
    b.classList.add("out"); setTimeout(() => b.remove(), 220);
    if (bBack && document.contains(bBack)) bBack.focus({ preventScroll: true }); bBack = null;
  }
  function turnTo(n) { if (n >= 0 && n < bPages.length) { snd("page"); bAt = n; bMore = null; drawBoard(); } }
  function openBoard(re) {
    if (board) return false;
    bRe = null; bBack = null; bMore = null; bTall = 0;
    if (re) { if (!re.length) return false; bPages = re.map((n) => n.pg); bRe = re.map((n) => n.date); bAt = 0; bBack = document.activeElement; }
    else {
      const news = newsList(), cov = newsCovers(news), all = boardList().filter((g) => !cov.includes(g.id)), list = all.slice(0, 12);
      const items = byDay(news.map((n) => ({ news: n })).concat(palList().map((pal) => ({ pal })), updList().map((upd) => ({ upd })), list.map((g) => ({ g }))));
      if (!items.length) return false;
      if (all.length > 12) items.push({ lots: true });   // at most the newest 12 new games, then "and lots more!"
      bPages = pack(items); bAt = 0;
    }
    board = document.createElement("div");
    // the dialog is the whole dimmed overlay, not the board: the app (cozy-arcade-app's app-bridge.js) pads a dialog
    // clear of the notch and lets it scroll, and a board that scrolled would clip its own sign and X
    board.className = "nb-dim"; board.id = "board";
    board.setAttribute("role", "dialog"); board.setAttribute("aria-modal", "true"); board.setAttribute("aria-labelledby", "nb-h");
    board.innerHTML = `<div class="nb" tabindex="-1">
      <h2 class="nb-sign" id="nb-h"><b>New games!</b><small>posted by the Town Hall</small></h2>
      <button type="button" class="nb-x" data-bclose aria-label="Close the notice board">${X}</button>
      <div class="nb-cork"><div class="nb-notes"></div><div class="nb-foot"></div></div>${bRe ? "" : `<p class="nb-again">You can re-read this any time on the town notice board, at the bottom of town.</p>`}</div>
      <p class="nb-hint">Tap the town or the X to close</p>`;
    document.body.appendChild(board); document.body.classList.add("board-open");
    drawBoard();
    board.addEventListener("click", (e) => {
      e.stopPropagation();
      const t = e.target;
      if (t.closest("[data-bclose]") || !t.closest(".nb")) { e.preventDefault(); buzz("light"); snd("boardClose"); closeBoard(); return; }
      const pgb = t.closest("[data-bpage]");
      if (pgb) { e.preventDefault(); buzz("light"); turnTo(bAt + (pgb.dataset.bpage === "prev" ? -1 : 1)); return; }
      const mb = t.closest("[data-more]");   // a notice with more to say: its bigger paper
      if (mb) { e.preventDefault(); buzz("select"); snd("page"); bMore = bPages[bAt][+mb.dataset.more] || null; if (bMore) drawBoard(); return; }
      if (t.closest("[data-bback]")) { e.preventDefault(); buzz("light"); snd("page"); bMore = null; drawBoard(); return; }
      const na = t.closest("a[data-news]");
      if (na) { buzz("select"); snd("game"); if (na.dataset.ngame) { tapped[na.dataset.ngame] = Date.now(); put("arcade.played", tapped); } if (!bRe) boardSeen(); return; }   // on to the game
      if (t.closest("a[data-pal]")) { buzz("select"); snd("game"); if (!bRe) boardSeen(); return; }   // the link goes on
      const ua = t.closest("a[data-upd]");
      if (ua) { buzz("select"); snd("game"); tapped[ua.dataset.upd] = Date.now(); put("arcade.played", tapped); if (window.arcadeUpdateSeen) window.arcadeUpdateSeen(ua.dataset.upd); if (!bRe) boardSeen(); return; }   // on to the game
      const a = t.closest("a[data-bid]");
      if (a) { buzz("select"); snd("game"); tapped[a.dataset.bid] = Date.now(); put("arcade.played", tapped); if (!bRe) boardSeen(); return; }   // the link goes on to the game
      // the cork, the frame, the sign: nothing
    });
    setTimeout(() => { const nb = board && board.querySelector(".nb"); if (nb) nb.focus({ preventScroll: true }); }, 60);   // the board itself, so no ring shows on a tap
    return true;
  }
  document.addEventListener("keydown", (e) => {
    if (!board) return;
    if (e.key === "Escape") { e.stopImmediatePropagation(); if (bMore) { snd("page"); bMore = null; drawBoard(); return; } snd("boardClose"); closeBoard(); }
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") turnTo(bAt + (e.key === "ArrowLeft" ? -1 : 1));
    else if (e.key === "Tab") {   // keep the keys inside the board while it's up
      const f = [...board.querySelectorAll("a, button:not([disabled])")]; if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }, true);
  addEventListener("pagehide", () => { if (board && !bRe) boardSeen(); });
  // "Re-read the notices" (Jaime, 2026-12-25), from the town square board (town-board.js): the notices again, whether
  // or not they were seen and whatever their last day, newest day first, the latest 6 posting days. Each day gets its
  // own pages (four cards to a phone page) under "posted <day>". It is all from the same lists, so a future notice
  // lands here by itself. Re-reading changes no seen key (arcade.board, arcade.pals, arcade.updBoard, arcade.news).
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function longDay(d) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ""); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]}` : ""; }
  function dayRange(ds) {   // newest first in: "28 December", "27 and 28 December", "24 to 26 December"
    const s = ds.slice().sort(), a = longDay(s[0]), b = longDay(s[s.length - 1]);
    if (s.length === 1) return a;
    const same = s[0].slice(0, 7) === s[s.length - 1].slice(0, 7), a1 = same ? a.split(" ")[0] : a;
    return `${a1} ${s.length === 2 ? "and" : "to"} ${b}`;
  }
  function rereadNotes() {
    const cov = NEW_NEWS.filter((n) => n.game).map((n) => n.game);
    const items = byDay(NEW_NEWS.map((n) => ({ news: n })).concat(
      NEW_PALS.map((pal) => ({ pal })),
      Object.keys(UPD).map((id) => BY.get(id)).filter((g) => g && !HIDDEN.includes(g.id)).map((upd) => ({ upd })),
      BASE.filter((g) => ADDED[g.id] > BOARD_FROM && !cov.includes(g.id)).map((g) => ({ g }))));
    const days = [...new Set(items.map(itemDay))].slice(0, 6);
    // one run, newest first, so no page is left with a lone card: a day's last notices share a page with the next
    // day's, and that page says both days ("posted 27 and 28 December")
    return pack(items.filter((n) => days.includes(itemDay(n)))).map((pg) => ({ date: [...new Set(pg.map(itemDay))].join(" "), pg }));
  }
  window.townRereadNotes = () => rereadNotes().map((n) => ({ date: n.date.split(" ")[0], dates: n.date.split(" "), news: n.pg.filter((x) => x.news).map((x) => x.news.id) }));   // for the smoke robot
  window.TOWN_NEWS = NEW_NEWS.map((n) => ({ id: n.id, date: n.date, game: n.game || "", img: n.img, head: n.head }));
  window.townReread = () => { buzz("select"); snd("board"); return openBoard(rereadNotes()); };

  // ---------- the clock tower's chime (Jaime approved, 2026-12-27) ----------
  // On the hour, by this device's own clock, while the town map is showing (not hidden, no sheet or notice board over
  // it, not scrolled away to the notice board): the four-note chime, then one soft bong per hour on a 12-hour clock.
  // Only right at the turn of the hour (the first few seconds), never late, and once per hour (arcade.chimed holds
  // the day and hour last rung, so a page opened again in that minute stays quiet). A tap on the clock tower plays the
  // four notes alone. The tower's bell (town-art.js .mv-bell) swings while it rings, also with the sound off; the
  // sound follows the town's switch, and buzzes once as it starts and once per bong. If the square shows another
  // look with no bell, the hour still chimes. Test: town.html?chime=3 rings three o'clock (after the first tap, where
  // the browser holds sound until then), or in the console TOWN_CHIME.hour(3) and TOWN_CHIME.tap().
  const hasBell = () => !!document.querySelector("#map .mv-bell, #spot .mv-bell");
  let swingT = 0, swingPlan = null;
  function swing(P) {   // the bell swings out to ring each note and bong, and settles after the last
    swingPlan = { P, t0: performance.now() };
    if (swingT) return;
    const step = () => {
      const S = swingPlan; if (!S) { swingT = 0; return; }
      const t = (performance.now() - S.t0) / 1000, P = S.P, tuneEnd = P.tune[P.tune.length - 1];
      let a = 0;
      if (t < tuneEnd + 0.24) a = 9 * Math.cos(Math.PI * t / 0.48);   // a smaller swing, one side per note
      else if (P.bongs.length && t < P.bongs[0] - 0.33) a = 9 * Math.cos(Math.PI * (tuneEnd + 0.24) / 0.48) * Math.max(0, 1 - (t - tuneEnd - 0.24) / 0.5);
      else if (P.bongs.length) a = 15 * Math.cos(Math.PI * (t - P.bongs[0]) / ((P.bongs[1] - P.bongs[0]) || 1.6));   // a full swing, one side per bong
      const last = P.bongs.length ? P.bongs[P.bongs.length - 1] : tuneEnd;
      if (t > last) a *= Math.exp(-(t - last) / 0.7);
      document.querySelectorAll("#map .mv-bell > g, #spot .mv-bell > g").forEach((g) => {
        const pv = (g.parentNode.getAttribute("data-pivot") || "0 0");
        g.setAttribute("transform", `rotate(${a.toFixed(2)} ${pv})`);
      });
      if (t > last + 2.2) { swingPlan = null; swingT = 0; document.querySelectorAll(".mv-bell > g").forEach((g) => g.removeAttribute("transform")); return; }
      swingT = requestAnimationFrame(step);
    };
    swingT = requestAnimationFrame(step);
  }
  const chimeTimers = [];
  function ring(bongs, tap) {
    const S = window.TOWN_SOUND, ringing = !!(S && S.ringing && S.ringing());
    if (ringing) { if (tap && S) S.chime(0, true); return; }   // already ringing: let it finish (the tap stays quiet)
    const P = (S && S.chime && S.chime(bongs, tap)) || null;
    const plan = P || (S && S.chimePlan ? S.chimePlan(bongs) : { tune: [0, 0.48, 0.96, 1.44], bongs: [], len: 3.8 });
    swing(plan);
    if (!P) return;   // no sound (switched off, or audio not running yet): the bell swings quietly, no buzz
    chimeTimers.splice(0).forEach(clearTimeout);
    if (!tap) buzz("light");   // a tap has had its select buzz already
    plan.bongs.forEach((at) => chimeTimers.push(setTimeout(() => { if (!document.hidden) buzz("light"); }, at * 1000)));
  }
  function tapChime() { ring(0, true); }
  // the town map showing: the page visible, no sheet, board or other dialog over it, and the map on screen
  function townShowing() {
    if (document.hidden) return false;
    if ([...document.querySelectorAll('[aria-modal="true"], .sheet')].some((d) => !d.hidden && d.offsetParent !== null)) return false;
    const r = $("results"); if (r && !r.hidden) return false;
    const m = $("map"); if (!m) return false;
    const b = m.getBoundingClientRect(); return b.bottom > 120 && b.top < VH() - 120;
  }
  const CHIMED = "arcade.chimed";
  function hourTick() {
    const d = new Date();
    if (d.getMinutes() !== 0 || d.getSeconds() > 4) return;   // only at the turn of the hour, never late
    const key = `${dayStr(d)} ${d.getHours()}`;
    if (raw(CHIMED) === key || !townShowing()) return;
    put(CHIMED, key);
    ring(d.getHours() % 12 || 12, false);
  }
  setInterval(hourTick, 1000);
  window.TOWN_CHIME = { hour: (h) => ring(((Math.round(+h) || 12) - 1) % 12 + 1, false), tap: tapChime, showing: townShowing };
  if (q.has("chime")) {   // the test hook: ring this hour once audio runs (the first tap, where sound waits for one)
    const h = ((Math.round(+q.get("chime")) || 12) - 1) % 12 + 1;
    const S = window.TOWN_SOUND, ready = () => !!(S && S.ready && S.ready());
    let tries = 0;
    const go = () => { if (S && S.isOn() && !ready() && tries++ < 12) { setTimeout(go, 200); return; } ring(h, false); };
    const once = () => { document.removeEventListener("click", once, true); setTimeout(go, 150); };
    setTimeout(() => { if (ready() || !(S && S.isOn())) go(); else document.addEventListener("click", once, true); }, 1200);
  }

  // ---------- start ----------
  // being here is choosing Town: every "back to the arcade" link (index.html) now brings this visitor back here
  put("arcade.view", "town");
  const boardUp = !q.get("open") && !q.get("swap") && openBoard();
  put("arcade.lastVisit", dayStr(new Date()));
  if (boardUp) put("arcade.towntip", raw("arcade.towntip") || String(Date.now()));   // the board stands in for the first tip
  put("arcade.townseen", raw("arcade.townseen") || String(Date.now()));
  setupTip(); header(); bar(); render(); showPanel(); dressFavourites();
  if (q.get("open")) { const id = q.get("open"); if (id === "edit") openSheet("edit", null); else if (id === "favs") openSheet(wide() ? "place" : "favs", "clock"); else if (T.PLACES[id]) openSheet("place", id); }
  if (q.get("swap") && T.PLACES[q.get("swap")]) openSheet("edit", q.get("swap"));

  // ---------- the offline copy ----------
  // The town is the front door now, so it switches the arcade's offline helper on itself (it used to be only the List
  // that did, and a visitor who never opened the List had no offline copy of the arcade). Same call as js/arcade.js.
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
        document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
      }).catch(() => {});
    });
  }
})();
