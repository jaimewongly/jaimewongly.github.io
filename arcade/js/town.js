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
    blueberry: [179, 235] };   // Blueberry, the horse (2026-12-27): his ears stand taller, so his picture is taller, as Daisy's is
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
        if (Object.keys(dressed).length) render();
      }).catch(() => {});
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
    drawSpot();
  }

  // ---------- tiles and sheets ----------
  const updOf = (g) => (window.arcadeUpdate ? window.arcadeUpdate(g.id, S) : null);   // a big update's ribbon (games.js ARCADE_UPDATED)
  const freshOf = (g) => !!(window.arcadeFresh && window.arcadeFresh(g, true));   // new levels since it was last opened (games.js FRESH)
  const heart = (g) => `<button type="button" class="h" data-fav="${g.id}" aria-pressed="${isFav(g)}" aria-label="Favourite ${esc(g.name)}">${isFav(g) ? IC.heartOn || "" : IC.heartOff || ""}</button>`;
  const tile = (g) => `<li class="t"><a href="${g.url}${g.q || ""}" data-id="${g.id}" aria-label="Play ${esc(g.name)}${g.theme ? `, ${esc(g.theme)}` : ""}"><img src="${g.img}" alt="" loading="lazy" decoding="async" width="480" height="480">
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
    return `<div class="sh">${BRUSH(24)}<div><h2 id="sheet-h">${esc(title)}</h2><p>The games inside stay the same.</p></div><button type="button" class="x" data-close aria-label="Close">${X}</button></div>
      ${tabs}${rows}<p class="saved">Saved on this phone, like your outfits.</p>${only ? "" : `<p class="saved move"><a href="move.html">Move my progress</a> to the app or another device</p>`}${only ? "" : `<button type="button" class="chip reset" data-reset>Back to the first town</button>`}<button type="button" class="chip done" data-close>Done</button>`;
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
  // the "Notice board" pill beside the bar's chip (Jaime, 2026-12-25): a drawn pin; a tap glides the town down to the
  // town notice board (#square), instantly with reduced motion
  const BOARD_PILL = `<button type="button" class="chip sqgo" id="bar-board" aria-label="Go to the town notice board"><svg viewBox="0 0 20 24" width="15" height="18" aria-hidden="true"><path d="M10,13 V22" stroke="#7a4e32" stroke-width="2.6" stroke-linecap="round"/><path d="M5,3 H15 L13.5,8 C16.5,9 17,11 17,13 H3 C3,11 3.5,9 6.5,8 Z" fill="#f0745c" stroke="#7a4e32" stroke-width="2.4" stroke-linejoin="round"/><path d="M8,6 L7.4,8.6" stroke="#ffb3a6" stroke-width="1.6" stroke-linecap="round"/></svg><span class="sqgo-l">Notice board</span><span class="sqgo-s">Board</span></button>`;
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#bar-board")) return;
    const sq = $("square"); if (!sq) return;
    buzz("select"); snd("tick");
    sq.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  });
  function bar() {
    const last = lastPlayed();
    if (last) {
      $("bar").innerHTML = `<a class="chip keep" href="${last.url}" data-id="${last.id}">${last.speedway ? `<span class="kimg" aria-hidden="true">${T.icon("speedway", pick.speedway, 34, 34)}</span>` : `<img src="${last.img}" alt="">`}<span><small>Keep playing</small><b>${esc(last.name)}</b></span><svg class="go-ic" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9,5 L16,12 L9,19" fill="none" stroke="#7a4e32" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></a>` + BOARD_PILL;
    } else {
      $("bar").innerHTML = `<div class="chip keep hello"><span><b>Tap a place to see its games</b><small>Every game in the arcade lives somewhere in town</small></span></div>` + BOARD_PILL;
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
  // board sees the last 3 weeks' games they haven't opened. Up to 4 fit as big papers; past that, pages of six: five
  // papers and a "...and N more new games!" paper that turns the page; at most the newest 12, then "and lots more!".
  // Keys: arcade.board (the newest added date this device has been shown), arcade.lastVisit (today, every visit).
  const ADDED = window.ARCADE_ADDED || {};
  const BOARD_FROM = "2026-12-21";   // games.js dates every game from before the board to this day
  const dayStr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const BASE = (window.ARCADE_GAMES || []).filter((g) => !HIDDEN.includes(g.id) && !g.soon && ADDED[g.id]).map((g) => (speedHome(g) ? SPEED : BY.get(g.id) || g))
    .concat(!SPEED_LISTED && T.speedwayOn && T.speedwayOn() && ADDED[SPEED.id] ? [SPEED] : []);   // the Speedway's racer (before it was on the games list)
  const newest = BASE.reduce((m, g) => (ADDED[g.id] > m ? ADDED[g.id] : m), "");
  const where = (g) => { if (g.speedway) return "at the new Speedway"; const p = T.PLACES[PLACE[g.id]]; return p && PLACE[g.id] !== "clock" ? `at the ${p.name}` : "in the Town Square"; };
  const PAPER = ["#fffaf3", "#fff1c4", "#ffe1e6", "#dff1fb"], PIN = ["#f0745c", "#8fd0f2", "#ffd166", "#9fe0b8", "#f9aebd"], TILT = [-3, 2.5, 2, -2.5, -2, 3];
  let board = null, bPages = [], bAt = 0, bRe = null, bBack = null, bWide = false;   // bRe: the posting dates when re-reading (the town square board)
  // "New friend in town!" (Jaime, 2026-12-24): when a friend moves in, the same board carries one more kind of paper, with
  // their face, a hello and where to find them. It is all in this list; a friend is on the board until their last day,
  // on the board's own rules: never on a first visit, and once it has been closed it is seen (arcade.pals: the ids seen).
  // With two new games or fewer the friend shares their page; with more, the friend has the last page.
  // (Snowball the white pig's id is "snowpig": "snowball" is the polar bear, shown as Pudding.)
  const NEW_PALS = [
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
  // News papers (Jaime, 2026-12-28): a proper paper for big news, on the friends' rules (never on a first visit, until
  // its last day, seen once the board is closed; arcade.news: the ids seen). They go first, before friends and updates.
  // A paper with game: is that game's announcement, so the auto "New games!" tile for it stays off the board (and off
  // its re-read page); a player who has already opened that game doesn't get it. small: a short paper with a smaller
  // picture. A link's third item is the game it opens (it then counts as opened). Test: ?board=demo&news=1.
  const NEW_NEWS = [
    { id: "trench-lights", game: "trench-lights", date: "2026-12-29", until: "2027-02-05", img: "img/trench-lights.jpg",
      head: "Trench Lights is here!", note: "Past the Harbour, down in a deep sea trench, glowing lanterns hang from the rock. Aim one, bank it off the walls and match three to pop them. Lanterns left hanging drop into the deep. Clear a layout and a fish of the trench swims in for supper: an anglerfish, a coelacanth or an oarfish.",
      links: [["Play Trench Lights", "/trench-lights/", "trench-lights"]] },
    { id: "just-a-splash", game: "just-a-splash", date: "2026-12-29", until: "2027-02-05", img: "img/just-a-splash.jpg",
      head: "Just a Splash is here!", note: "A new counter at the tea shop! A friend orders an exact number of cups, but the jugs have no marks. Fill them at the tap, pour one into another and tip them out in the sink until one holds just the right amount. Endless orders, every one can be served, and a best to beat.",
      links: [["Play Just a Splash", "/just-a-splash/", "just-a-splash"]] },
    { id: "paper-plane-post", game: "paper-plane-post", date: "2026-12-29", until: "2027-02-05", img: "img/paper-plane-post.jpg",
      head: "Paper Plane Post is here!", note: "The post goes out by paper plane now! Fold a Dart, a Glider or a Looper, pull back and let go, and send each letter through a friend's open window. Ride the wind ribbons, thread the hoops, and loop over the rooftops. Eighteen deliveries over the Rooftops, the Fair and the Harbour.",
      links: [["Play Paper Plane Post", "/paper-plane-post/", "paper-plane-post"]] },
    { id: "tide-pools", game: "tide-pools", date: "2026-12-29", until: "2027-02-05", img: "img/tide-pools.jpg",
      head: "Tide Pools is here!", note: "A little crab is collecting shells in the rock pools by the Harbour. Every step it takes, the tide rises one, and the low rocks go under. Plan a route to every shell and back to its home rock in time. Endless puzzles, every one can be solved, and a par to beat.",
      links: [["Play Tide Pools", "/tide-pools/", "tide-pools"]] },
    { id: "shunting-yard", game: "shunting-yard", date: "2026-12-29", until: "2027-02-05", img: "img/shunting-yard.jpg",
      head: "Baba's Rail Yard is here!", note: "Baba has a yard engine at the Station. Fetch the freight cars from the sidings, leave some behind, and sort the train into the order on the station board, then off it goes to town. Endless puzzles, every one can be solved, and a ticket stamp for each yard you do on par.",
      links: [["Play Baba's Rail Yard", "/shunting-yard/", "shunting-yard"]] },
    { id: "rain-garden", game: "rain-garden", date: "2026-12-29", until: "2027-02-05", img: "img/rain-garden.jpg",
      head: "Rain Garden is here!", note: "A new puzzle in the garden by the Windmill. Set down watering cans and follow the water downhill along the little arrows: every flower bed needs exactly its number of drops. Get them all just right and the rain comes, the whole garden blooms, and a rainbow comes out over the hill.",
      links: [["Play Rain Garden", "/rain-garden/", "rain-garden"]] },
    { id: "raindrop-run", game: "raindrop-run", date: "2026-12-29", until: "2027-02-05", img: "img/raindrop-run.jpg",
      head: "Raindrop Run is here!", note: "Rain clouds over the garden by the Windmill! Set leaves, gutters and clay splitters into the garden, then let it rain and watch the water run. Every flower wants exactly one stream, and the paper lanterns and the sleeping caterpillar must stay dry. Endless puzzles, and every one has just one answer.",
      links: [["Play Raindrop Run", "/raindrop-run/", "raindrop-run"]] },
    { id: "snail-mail", game: "snail-mail", date: "2026-12-29", until: "2027-02-05", img: "img/snail-mail.jpg",
      head: "Snail Mail is here!", note: "It has just rained in the garden by the Windmill, and the snails are out. Tilt the whole garden and every snail slides at once, until it bumps into a stone, a pot or a friend. Get each one home to its own mailbox, and Camel the postman brings the letters. Endless puzzles, and every one can be solved.",
      links: [["Play Snail Mail", "/snail-mail/", "snail-mail"]] },
    { id: "clockwork-workshop", game: "clockwork-workshop", date: "2026-12-29", until: "2027-02-05", img: "img/clockwork-workshop.jpg",
      head: "Clockwork Workshop is here!", note: "A clockmaker's wall in the Castle is half built. Put the gears on the pegs so every clock turns the right way at the right speed, then turn the crank: every clock strikes at once and the cuckoo pops out. Endless walls, and every one has exactly one answer.",
      links: [["Play Clockwork Workshop", "/clockwork-workshop/", "clockwork-workshop"]] },
    { id: "music-box", game: "music-box", date: "2026-12-29", until: "2027-02-05", img: "img/music-box.jpg",
      head: "Music Box is here!", note: "A music box in the Cottage has lost its pins. Read the little arrows and the note counts, pin the tune back onto the drum, then wind the key and hear it play. Every tune you finish goes in your tune book.",
      links: [["Play Music Box", "/music-box/", "music-box"]] },
    { id: "orbit-cipher", game: "orbit-cipher", date: "2026-12-29", until: "2027-02-05", img: "img/orbit-cipher.jpg",
      head: "Orbit Cipher is here!", note: "Look up at the Observatory's painted ceiling. Pull the brass levers to turn its rings until every planet sits in its silhouette, and the dome slides open on the real night sky. Endless puzzles, and every one can be solved.",
      links: [["Play Orbit Cipher", "/orbit-cipher/", "orbit-cipher"]] },
    { id: "snug-lunch-foods", game: "snug-lunch", date: "2026-12-29", until: "2027-02-05", img: "img/snug-lunch.jpg",
      head: "Three new lunches in Snug Lunch!", note: "Pack a Vietnamese lunch with pho, banh mi and salad rolls, an Italian one with spaghetti, ravioli and tiramisu, and a Dessert box full of cake slices. 49 new foods to fit in.",
      links: [["Play Snug Lunch", "/snug-lunch/", "snug-lunch"]] },
    { id: "jazz-jam", game: "jazz-jam", date: "2026-12-29", until: "2027-02-05", img: "img/jazz-jam.jpg",
      head: "Jazz Jam is here!", note: "Lion picks up his double bass at the Fairground. Tap the notes as they slide down the strings, keep the groove going and the whole band joins in. 70 songs in 16 record crates, from jazz club and country to metal, idol pop, funk and disco, lo-fi and chiptune, and the band dresses up for every genre.",
      links: [["Play Jazz Jam", "/jazz-jam/", "jazz-jam"]] },
    { id: "stained-glass", game: "stained-glass", date: "2026-12-29", until: "2027-02-05", img: "img/stained-glass.jpg",
      head: "Stained Glass is here!", note: "Pudding found his glass-maker's spectacles. Turn the mirrors to bounce the sunbeam through jewel-coloured glass, mix the light, and light every lantern. Every window you finish is yours to keep in the gallery.",
      links: [["Play Stained Glass", "/stained-glass/", "stained-glass"]] },
    { id: "marble-run", game: "marble-run", date: "2026-12-28", until: "2027-02-04", img: "img/marble-run.jpg",
      head: "Marble Run is here!", note: "Three rooms to play in: the Workshop, the Clock Tower and the Saloon. Set ramps, springs, fans and seesaws to ring every bell, and fill your marble jar.",
      links: [["Play Marble Run", "/marble-run/", "marble-run"]] },
    // the racer's seventh cup, one big paper (its own id, so players who read the Hometown one still get it)
    { id: "rally-daydream", date: "2026-12-29", until: "2027-02-05", img: "img/news-daydream-cup.jpg",
      head: "The Daydream Cup is here!", note: "Four new races in Toot Toot Rally: climb Pancake Peaks, race seven laps round a giant pocket watch at Tick Tock Speedway, and ride the slides at Splash Slide Park. Then Up the Beanstalk, one long climb from the veggie patch to above the clouds.",
      links: [["Play Toot Toot Rally", "/racer/", "racer"]] },
    // the racer's new cup (update 2), one big paper; it took over the short "on the games list" one (id rally-list)
    { id: "rally-cup", date: "2026-12-28", until: "2027-02-04", img: "img/news-hometown-cup.jpg",
      head: "A new cup at the Speedway!", note: "The Hometown Cup is four new races: Around the Town, Hamster Hideaway, Hoodoo Badlands and Tiny in My Room, which races through your own decorated bedroom. Toot Toot Rally is on the games list now too.",
      links: [["Play Toot Toot Rally", "/racer/", "racer"]] },
    { id: "monsters-glow", date: "2026-12-28", until: "2027-02-04", img: "img/galaxies.jpg",
      head: "The monsters got a glow-up!", note: "Many Monsters has grinning ember imps now, and the monster under the bed finds lost treasures from the other games.",
      links: [["Play Many Monsters", "/galaxies/", "galaxies"]] },
    { id: "favs-10", small: true, date: "2026-12-28", until: "2027-02-04", img: "img/dress-up.jpg",
      head: "Up to 10 favourites", note: "Pick up to ten favourite friends in the Dress-Up Closet, and they take turns around town.",
      links: [["Pick favourites", "/dress-up/"]] },
  ];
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
  // the games whose own paper covers them: off the auto tiles while that paper is up or has been seen
  function newsCovers(showing) {
    const now = dayStr(new Date()), seen = newsSeenIds();
    return NEW_NEWS.filter((n) => n.game && (showing.includes(n) || seen.includes(n.id) || now <= n.until)).map((n) => n.game);
  }
  const newsPaper = (n, k) => `<div class="bn bn-pal bn-upd bn-news${n.small ? " bn-sm" : ""}" style="--tilt:${k % 2 ? 1.5 : -1.5}deg;--paper:${n.small ? "#dff1fb" : "#fff1c4"};--pin:${n.small ? "#8fd0f2" : "#f0745c"};--k:${k}"><i class="pin"></i><img src="${n.img}" alt="" width="480" height="480" decoding="async">
      <div><b>${esc(n.head)}</b><small>${esc(n.note)}</small><span class="bn-go">${n.links.map(([t, u, gid]) => `<a href="${u}" data-news="${n.id}"${gid ? ` data-ngame="${gid}"` : ""}>${esc(t)}</a>`).join("")}</span></div></div>`;
  // "New in town: 9 new worlds in Teeny Golf!" (Jaime, 2026-12-25): a big update to a game this player already knows
  // (games.js ARCADE_UPDATED) pins one paper, on the friends' rules: never on a first visit, only to someone whose save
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
  const updPaper = (g, k) => { const u = UPD[g.id];
    return `<div class="bn bn-pal bn-upd" style="--tilt:${k % 2 ? 1.5 : -1.5}deg;--paper:#fff1c4;--pin:#f0745c;--k:${k}"><i class="pin"></i><img src="${g.img}" alt="" width="480" height="480" decoding="async">
      <div><b>${esc(u.head)}</b><small>${esc(u.note)}</small><span class="bn-go"><a href="${g.url}${g.q || ""}" data-upd="${g.id}">Play ${esc(g.name)}</a></span></div></div>`; };
  const palPaper = (p, k) => `<div class="bn bn-pal" style="--tilt:${k % 2 ? 1.5 : -1.5}deg;--paper:#fffaf3;--pin:#ffd166;--k:${k}"><i class="pin"></i><img src="${p.img}" alt="" width="157" height="220" decoding="async">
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
  function boardPages(list) {
    const shown = list.slice(0, 12), extra = list.length > 12;
    if (shown.length <= 4 && !extra) return [shown.map((g) => ({ g }))];
    const pages = []; let i = 0;
    for (;;) {
      const rem = shown.length - i;
      if (rem + (extra ? 1 : 0) <= 6) { const pg = shown.slice(i).map((g) => ({ g })); if (extra) pg.push({ lots: true }); pages.push(pg); break; }
      const pg = shown.slice(i, i + 5).map((g) => ({ g })); pg.push({ more: list.length - (i + 5) }); pages.push(pg); i += 5;
    }
    return pages;
  }
  // long papers (news, friends, updates) a few to a page (Jaime, 2026-12-29: 13 papers on one day made one tall
  // scroller, and the ones far down, like Clockwork Workshop, were easy to miss): page them, two to a page on a phone
  // (two fit a 390x844 board without scrolling), four on a tall screen like an iPad
  const longPer = () => (innerHeight >= 1000 && innerWidth >= 700 ? 4 : 2);
  function longPages(items) { const per = longPer(), pages = []; for (let i = 0; i < items.length; i += per) pages.push(items.slice(i, i + per)); return pages; }
  function paper(n, k) {
    const st = `--tilt:${TILT[k % TILT.length]}deg;--paper:${PAPER[k % PAPER.length]};--pin:${PIN[k % PIN.length]};--k:${k}`;
    if (n.more != null) return `<button type="button" class="bn bn-more" data-bpage="next" style="${st}"><i class="pin"></i><b>...and ${n.more} more new game${n.more === 1 ? "" : "s"}!</b>
      <svg viewBox="0 0 46 22" width="46" height="22" aria-hidden="true"><path d="M3 11 H35 M27 3 L37 11 L27 19" fill="none" stroke="#7a4e32" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg><small>tap to turn the page</small></button>`;
    if (n.news) return newsPaper(n.news, k);
    if (n.pal) return palPaper(n.pal, k);
    if (n.upd) return updPaper(n.upd, k);
    if (n.lots) return `<div class="bn bn-more bn-lots" style="${st}"><i class="pin"></i><b>and lots more!</b><small>Search the town to find them all</small></div>`;
    const g = n.g;
    // one look for announcements (Jaime, 2026-12-29): on a board that also has big papers, a new game gets a big paper too
    if (bWide && !g.speedway) return newsPaper({ id: `auto-${g.id}`, head: `${g.name} is here!`, note: `${g.blurb || ""} Find it ${where(g)}.`.trim(), img: g.img,
      links: [[`Play ${g.name}`, `${g.url}${g.q || ""}`, g.id]] }, k);
    return `<a class="bn" href="${g.url}${g.q || ""}" data-bid="${g.id}" style="${st}" aria-label="Play ${esc(g.name)}, ${esc(where(g))}"><i class="pin"></i>${g.speedway ? `<span class="bn-art">${T.icon("speedway", pick.speedway, 150, 116)}</span>` : `<img src="${g.img}" alt="" width="480" height="480" decoding="async">`}<b>${esc(g.name)}</b><small>${esc(where(g))}</small></a>`;
  }
  function drawBoard() {
    const pg = bPages[bAt], longs = pg.filter((n) => n.pal || n.upd || n.news).length;   // friends, updates and news: the long papers
    bWide = longs > 0 && pg.every((n) => n.pal || n.upd || n.news || (n.g && !n.g.speedway));   // new games beside them get long papers too
    const big = (bRe ? pg.length <= 4 : bPages.length === 1 && pg.length <= 4) || bWide || pg.every((n) => n.pal || n.upd || n.news), many = bPages.length > 1;
    const pals = pg.filter((n) => n.pal).length, wide = bWide ? pg.length : longs;   // friends, updates and news: the long papers
    board.querySelector(".nb-sign").classList.toggle("long", wide === pg.length);
    board.querySelector(".nb-foot").hidden = !many && wide === pg.length;   // the letter is about the games
    board.querySelector(".nb-sign b").textContent = !wide ? "New games!" : pals === pg.length ? (pals > 1 ? "New friends in town!" : "New friend in town!") : "New in town!";
    board.querySelector(".nb-sign small").textContent = bRe && bRe[bAt] ? `posted ${longDay(bRe[bAt])}` : "posted by the Town Hall";
    const cork = board.querySelector(".nb-cork");
    cork.className = `nb-cork ${big ? "big" : "small"} n${pg.length}`;
    board.querySelector(".nb-notes").innerHTML = pg.map(paper).join("");
    cork.scrollTop = 0;   // a new page starts at its top
    board.querySelector(".nb-foot").innerHTML = many
      ? `<button type="button" class="nb-arrow" data-bpage="prev" aria-label="Page before"${bAt ? "" : " disabled"}>&#9664;</button><span>Page ${bAt + 1} of ${bPages.length}</span><button type="button" class="nb-arrow" data-bpage="next" aria-label="Next page"${bAt < bPages.length - 1 ? "" : " disabled"}>&#9654;</button>`
      : `<div class="nb-letter"><i class="pin"></i><svg viewBox="0 0 30 22" width="30" height="22" aria-hidden="true"><rect x="1.5" y="1.5" width="27" height="19" rx="3" fill="#ffd9a0" stroke="#7a4e32" stroke-width="2.5"/><path d="M2.5 3 L15 12.5 L27.5 3" fill="none" stroke="#7a4e32" stroke-width="2.5" stroke-linejoin="round"/><circle cx="15" cy="12.5" r="3" fill="#f0745c" stroke="#7a4e32" stroke-width="1.8"/></svg><span>Welcome back! Find them in town, or search for them up top.</span></div>`;
    board.classList.remove("turn"); void board.offsetWidth; board.classList.add("turn");
  }
  function boardDay() { put("arcade.board", newest); put("arcade.boardIds", BASE.filter((g) => ADDED[g.id] === newest).map((g) => g.id)); }
  function boardSeen() { if (newest) boardDay(); palsSeen(); updsSeen(); newsSeen(); }
  function closeBoard() {
    if (!board) return;
    if (!bRe) boardSeen();   // re-reading never counts as seeing: a pop-up still to come still pops up
    const b = board; board = null; bRe = null; document.body.classList.remove("board-open");
    b.classList.add("out"); setTimeout(() => b.remove(), 220);
    if (bBack && document.contains(bBack)) bBack.focus({ preventScroll: true }); bBack = null;
  }
  function openBoard(re) {
    if (board) return false;
    bRe = null; bBack = null;
    if (re) { if (!re.length) return false; bPages = re.map((n) => n.pg); bRe = re.map((n) => n.date); bAt = 0; bBack = document.activeElement; }
    else {
    const news = newsList(), cov = newsCovers(news), list = boardList().filter((g) => !cov.includes(g.id));
    const pals = news.map((n) => ({ news: n })).concat(palList().map((pal) => ({ pal })), updList().map((upd) => ({ upd }))); if (!list.length && !pals.length) return false;
    bPages = !list.length ? longPages(pals) : pals.length && list.length <= 2 ? longPages(pals.concat(list.map((g) => ({ g })))) : boardPages(list).concat(longPages(pals)); bAt = 0;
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
      if (pgb) { e.preventDefault(); buzz("light"); snd("page"); const n = bAt + (pgb.dataset.bpage === "prev" ? -1 : 1); if (n >= 0 && n < bPages.length) { bAt = n; drawBoard(); } return; }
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
    if (e.key === "Escape") { e.stopImmediatePropagation(); snd("boardClose"); closeBoard(); }
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const n = bAt + (e.key === "ArrowLeft" ? -1 : 1); if (n >= 0 && n < bPages.length) { snd("page"); bAt = n; drawBoard(); } }
    else if (e.key === "Tab") {   // keep the keys inside the board while it's up
      const f = [...board.querySelectorAll("a, button:not([disabled])")]; if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }, true);
  addEventListener("pagehide", () => { if (board && !bRe) boardSeen(); });
  // "Re-read the notices" (Jaime, 2026-12-25), from the town square board (town-board.js): the board's own pages again,
  // whether or not they were seen and whatever their last day: each day's "New games!", each new friend and each big
  // update, newest first, at most the latest 6. It is all from the same lists, so a future notice lands here by itself.
  // Re-reading changes no seen key (arcade.board, arcade.pals, arcade.updBoard).
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function longDay(d) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ""); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]}` : ""; }
  // A notice is one day's news, one friend, one update or one day's games; the latest 6 notices, each on as many
  // pages as it needs (a day of news is paged like the live board).
  function rereadNotes() {
    const groups = [];   // { date, pages }
    const nDays = {};
    NEW_NEWS.forEach((n) => (nDays[n.date] = nDays[n.date] || []).push({ news: n }));
    Object.keys(nDays).forEach((d) => groups.push({ date: d, pages: longPages(nDays[d]) }));
    const cov = NEW_NEWS.filter((n) => n.game).map((n) => n.game);
    NEW_PALS.forEach((p) => groups.push({ date: p.date || "", pages: [[{ pal: p }]] }));
    Object.keys(UPD).forEach((id) => { const g = BY.get(id); if (g && !HIDDEN.includes(id)) groups.push({ date: UPD[id].date, pages: [[{ upd: g }]] }); });
    const days = {};
    BASE.forEach((g) => { const d = ADDED[g.id]; if (d > BOARD_FROM && !cov.includes(g.id)) (days[d] = days[d] || []).push(g); });
    Object.keys(days).forEach((d) => groups.push({ date: d, pages: boardPages(days[d]) }));
    groups.sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0));   // a stable sort: on one day, the news, the friend, then the update, then the games
    const notes = [];
    groups.slice(0, 6).forEach((gr) => gr.pages.forEach((pg) => notes.push({ date: gr.date, pg })));
    return notes;
  }
  window.townRereadNotes = () => rereadNotes().map((n) => ({ date: n.date, news: n.pg.filter((x) => x.news).map((x) => x.news.id) }));   // for the smoke robot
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
