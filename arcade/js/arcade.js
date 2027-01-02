/* Jaime's Arcade: builds the shelf, the filters and the saved-progress badges.
 * It only READS the other games' localStorage (they all live on jaimewongly.github.io).
 * The only keys it writes are its own: "arcade.filter", "arcade.played" (games opened from a tile) and
 * "arcade.favs" (hearted games). */
(function () {
  "use strict";
  const HIDDEN = window.ARCADE_HIDDEN || [];
  const KIND = window.ARCADE_KIND || {};
  const GAMES = window.ARCADE_GAMES.filter((g) => !HIDDEN.includes(g.id)), ART = window.ARCADE_ART, IC = window.ARCADE_ICON, ICSTAT = window.ARCADE_ICON_STAT;
  const $ = (id) => document.getElementById(id);
  const FILTER_KEY = "arcade.filter", PLAYED_KEY = "arcade.played", FAV_KEY = "arcade.favs";
  const FILTERS = [
    { id: "all", label: "All<span class=\"wide\"> games</span>" },
    { id: "puzzle", label: "Puzzles" },
    { id: "action", label: "Action" },
    { id: "cozy", label: "Cozy" },
    { id: "new", label: `${IC.sparkle}Not played<span class="wide"> yet</span>` },
    { id: "favs", label: `${IC.heartOn}Favourites` },
  ];

  // ---------- safe, read-only storage helpers handed to each game's read() ----------
  const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const raw = (k) => { try { return ls ? ls.getItem(k) : null; } catch (e) { return null; } };
  const s = {
    json(k) { try { const v = raw(k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } },
    num(k) { const n = parseFloat(raw(k)); return isFinite(n) ? n : 0; },
    keys(prefix) { try { return ls ? Object.keys(ls).filter((k) => k.startsWith(prefix)) : []; } catch (e) { return []; } },
    vals(o) { return o && typeof o === "object" ? Object.values(o).filter((v) => v != null && v !== false) : []; },
    size(o) { return o && typeof o === "object" ? Object.keys(o).length : 0; },
    time(sec) {
      sec = Math.max(0, Math.round(+sec || 0));
      const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), ss = String(sec % 60).padStart(2, "0");
      return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
    },
  };
  function progressOf(g) {
    if (!g.read) return { stats: [], cont: false };
    try {
      const r = g.read(s) || {};
      return { stats: (r.stats || []).filter((x) => x && !/NaN|Infinity/.test(x)), cont: !!r.cont };
    } catch (e) {
      return { stats: [], cont: false }; // a game changed its save format: just show the tile plainly
    }
  }

  // ---------- played or not ----------
  // A game counts as played if any save key its read() looks at exists (the helper below notes the keys it
  // asks for, so no second list of keys to keep in step), or if it was opened from its tile here.
  const tapped = (() => { const v = s.json(PLAYED_KEY); return v && typeof v === "object" ? v : {}; })();
  function hasSave(g) {
    if (!g.read) return false;
    let found = false;
    const t = { ...s,
      json(k) { if (raw(k) != null) found = true; return s.json(k); },
      num(k) { if (raw(k) != null) found = true; return s.num(k); },
      keys(p) { const r = s.keys(p); if (r.length) found = true; return r; },
    };
    try { g.read(t); } catch (e) { /* a changed save format still means it was played */ }
    return found;
  }
  const played = (g) => !g.soon && (!!tapped[g.id] || hasSave(g));
  function markPlayed(id) {
    tapped[id] = Date.now();
    try { ls && ls.setItem(PLAYED_KEY, JSON.stringify(tapped)); } catch (e) { /* private mode */ }
  }
  // ---------- favourites (hearts) ----------
  const favs = (() => { const v = s.json(FAV_KEY); return v && typeof v === "object" ? v : {}; })();
  const isFav = (g) => !g.soon && !!favs[g.id];
  function toggleFav(id) {
    if (favs[id]) delete favs[id]; else favs[id] = Date.now();
    try { ls && ls.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) { /* private mode */ }
    return !!favs[id];
  }
  const heartHTML = (g) => `<button type="button" class="fav" data-fav="${g.id}" aria-pressed="${isFav(g)}" aria-label="Favourite ${esc(g.name)}">${isFav(g) ? IC.heartOn : IC.heartOff}</button>`;

  // ---------- search (as you type; not saved, so every visit starts with the whole shelf) ----------
  // Matches the name, the blurb and the tag words; every word typed must match somewhere. Accents and
  // punctuation are ignored, so "lets go" finds "Let's Go Fishing!". A renamed game keeps its old name in aka, so
  // searching the old name still finds it (e.g. Sliding Vines -> Hedge Slide, Orbit Cipher -> Moon Dials).
  const norm = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['\u2019]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const HAY = new Map(GAMES.map((g) => [g.id, " " + norm([g.name, g.aka || "", KIND[g.id] || "", g.blurb, ...(g.tags || []), g.soon ? "coming soon" : ""].join(" "))]));
  let query = "";
  const words = () => norm(query).split(" ").filter(Boolean);
  const matches = (g) => { const h = HAY.get(g.id); return words().every((w) => h.includes(" " + w) || (w.length > 2 && h.includes(w))); };

  const inFilter = (g, f) => f === "all" || (f === "new" ? !g.soon && !played(g) : f === "favs" ? isFav(g) : g.tags.includes(f));

  // ---------- header ----------
  $("mascot").innerHTML = ART.cabinet;
  const hr = new Date().getHours();
  $("hello").textContent = hr < 5 ? "Up late? One more puzzle…" : hr < 12 ? "Good morning! What are we playing?"
    : hr < 17 ? "Good afternoon! Puzzle break?" : "Good evening! Time to unwind.";

  // ---------- filters ----------
  let filter = raw(FILTER_KEY);
  if (!FILTERS.some((f) => f.id === filter)) filter = "all";
  const filterBar = $("filters");
  function renderFilters() {
    filterBar.innerHTML = "";
    for (const f of FILTERS) {
      const n = GAMES.filter((g) => !g.soon && inFilter(g, f.id)).length;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (f.id === filter ? " on" : "") + (f.id === "new" ? " chip-new" : "");
      b.setAttribute("aria-pressed", f.id === filter);
      b.innerHTML = `${f.label} <span class="count">${n}</span>`;
      b.onclick = () => setFilter(f.id);
      filterBar.appendChild(b);
    }
  }

  function setFilter(id) {
    filter = id;
    try { ls && ls.setItem(FILTER_KEY, filter); } catch (e) { /* private mode */ }
    renderFilters(); renderShelf();
  }

  // ---------- the shelf ----------
  const TAG_NAME = { puzzle: "Puzzle", action: "Action", cozy: "Cozy" };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function tileHTML(g) {
    const p = g.soon ? { stats: [], cont: false } : progressOf(g), isNew = !g.soon && !played(g);
    let upd = null;
    const pic = g.img
      ? `<img src="${window.arcadeCardImg ? window.arcadeCardImg(g) : g.img}" alt="" loading="lazy" width="480" height="480">`
      : `<div class="art">${ART[g.art] || ""}</div>`;
    const sticker = g.soon ? `<span class="sticker soon">Coming soon</span>`
      : isNew ? `<span class="sticker new">${IC.sparkle}New!</span>`
      : (upd = window.arcadeUpdate && window.arcadeUpdate(g.id, s)) ? `<span class="sticker new upd">${IC.sparkle}${esc(upd.label)}</span>`   // a big update (games.js ARCADE_UPDATED)
      : window.arcadeFresh && window.arcadeFresh(g, true) ? window.arcadeFreshSticker(g, window.arcadeFreshPop(g)) : "";   // new levels since they last opened it (games.js FRESH)
    const stats = p.stats.length
      ? p.stats.map((t) => `<span class="stat">${ICSTAT(esc(t))}</span>`).join("")
      : isNew ? `<span class="stat new">Not played yet</span>` : "";
    const tags = g.tags.map((t) => `<span class="tag ${t}">${TAG_NAME[t]}</span>`).join("");
    const inner = `
      <div class="pic" style="--c:${g.color}">${pic}${sticker}</div>
      <div class="body">
        <h2>${esc(g.name)}</h2>
        ${KIND[g.id] ? `<p class="kind">${esc(KIND[g.id])}</p>` : ""}
        <p class="blurb">${esc(g.blurb)}</p>
        <div class="stats">${stats}</div>
        <div class="tags">${tags}</div>
      </div>`;
    const external = /^https?:/.test(g.url) && !g.url.includes("jaimewongly.github.io");
    if (g.soon === "open") // live but unfinished: opens the game; no data-id, so it isn't marked played or "New" later
      return `<li class="tile is-soon open" style="--c:${g.color}"><a class="tile-in" data-peek="${g.id}" href="${g.url}" aria-label="${esc(g.name)}, coming soon: have a look">${inner}</a></li>`;
    return g.soon
      ? `<li class="tile is-soon" style="--c:${g.color}"><div class="tile-in" aria-disabled="true">${inner}</div></li>`
      : `<li class="tile" style="--c:${g.color}">${heartHTML(g)}<a class="tile-in" data-id="${g.id}" href="${g.url}"${external ? ' rel="noopener"' : ""} aria-label="Play ${esc(g.name)}">${inner}</a></li>`;
  }

  function renderShelf() {
    const searching = words().length > 0;
    const all = GAMES.filter((g) => (g.soon ? filter === "all" || g.tags.includes(filter) : inFilter(g, filter)) && (!searching || matches(g)));
    const list = all.filter((g) => !g.soon), soon = all.filter((g) => g.soon);
    $("soonrow").hidden = !soon.length;
    $("soon-shelf").innerHTML = soon.map(tileHTML).join("");
    if (searching) {
      const n = all.length;
      $("q-count").textContent = n ? `${n} game${n === 1 ? "" : "s"} found` : "No games found";
      if (!all.length) return emptySearch();
    } else $("q-count").textContent = "";
    const empty = filter === "favs"
      ? [`No favourites yet`, `Tap the ${IC.heartOff} on a game to keep it here.`]
      : [`${IC.sparkles}You've tried them all!${IC.sparkles}`, `Every game on the shelf has been played. New ones will show up here.`];
    $("shelf").innerHTML = list.length || (searching && soon.length) ? list.map(tileHTML).join("")
      : `<li class="empty"><p class="empty-big">${empty[0]}</p><p>${empty[1]}</p>` +
        `<button type="button" class="chip" id="show-all">Show all games</button></li>`;
    const back = $("show-all");
    if (back) back.onclick = () => setFilter("all");
    renderFavRow();
  }

  // Nothing matches the search: say so kindly, offer to clear it, and point to matches under "All games".
  function emptySearch() {
    const elsewhere = filter === "all" ? 0 : GAMES.filter((g) => !g.soon && matches(g)).length;
    const label = (FILTERS.find((f) => f.id === filter) || FILTERS[0]).label.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "");
    $("shelf").innerHTML = `<li class="empty"><p class="empty-big">${IC.search}No games match “${esc(query.trim())}”</p>` +
      (elsewhere
        ? `<p>Nothing in ${esc(label)}, but ${elsewhere} game${elsewhere === 1 ? "" : "s"} in all games ${elsewhere === 1 ? "matches" : "match"}.</p>` +
          `<button type="button" class="chip" id="search-all">Search all games</button> `
        : `<p>Try another word, like a game’s name or “puzzle”.</p>`) +
      `<button type="button" class="chip" id="search-clear2">Clear search</button></li>`;
    const all = $("search-all"); if (all) all.onclick = () => setFilter("all");
    $("search-clear2").onclick = () => { setQuery(""); $("q").focus(); };
    $("favrow").hidden = true; $("favrow").innerHTML = "";
  }

  // "Your favourites": a short row of hearted games above the shelf, one tap to play. Hidden with none,
  // and on the Favourites filter (the shelf below is already just them).
  function renderFavRow() {
    const list = GAMES.filter(isFav), box = $("favrow");
    box.hidden = !list.length || filter === "favs" || words().length > 0; // searching: just the results
    if (box.hidden) { box.innerHTML = ""; return; }
    box.innerHTML = `<h2 class="favrow-h">${IC.heartOn}Your favourites</h2><ul class="favrow-list">` + list.map((g) =>
      `<li><a class="fav-mini" data-id="${g.id}" href="${g.url}" style="--c:${g.color}">` +
      (g.img ? `<img src="${g.img}" alt="" width="96" height="58">` : `<span class="mini-art">${ART[g.art] || ""}</span>`) +
      `<span>${esc(g.name)}</span></a></li>`).join("") + `</ul>`;
  }

  // ---------- search field ----------
  const q = $("q"), qClear = $("q-clear");
  $("search-ic").innerHTML = IC.search; qClear.innerHTML = IC.clear;
  function setQuery(v) {
    query = v; if (q.value !== v) q.value = v;
    qClear.hidden = !v; document.body.classList.toggle("searching", !!v.trim());
    renderShelf();
  }
  q.addEventListener("input", () => setQuery(q.value));
  q.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && q.value) { e.preventDefault(); setQuery(""); }
    if (e.key === "Enter") { e.preventDefault(); q.blur(); } // phones: hide the keyboard to see the results
  });
  qClear.addEventListener("click", () => { setQuery(""); q.focus(); });
  if (q.value) query = q.value; // a browser that restored the field on Back

  renderFilters();
  renderShelf();
  if (query) setQuery(query);
  // Opening a game from its tile counts as playing it (covers games with no save to read). Hearts toggle in place.
  // Haptics (the iPhone app only: its app-bridge.js defines window.cozyHaptic; on the website nothing happens):
  // a select tick on opening a game, a light tap on a heart (Jaime, 2026-12-23)
  const buzz = (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } };
  const onShelfClick = (e) => {
    const h = e.target.closest("button.fav");
    if (h) {
      buzz("light");
      const on = toggleFav(h.dataset.fav);
      renderFilters();
      if (filter === "favs") { // its tile leaves: keep keyboard focus on the next heart (or "Show all games")
        const i = [...$("shelf").querySelectorAll("button.fav")].indexOf(h);
        renderShelf();
        const left = $("shelf").querySelectorAll("button.fav"), next = left[Math.min(i, left.length - 1)] || $("show-all");
        if (next && e.detail === 0) next.focus();
        return;
      }
      h.setAttribute("aria-pressed", on); h.innerHTML = on ? IC.heartOn : IC.heartOff;
      h.classList.remove("boing"); void h.offsetWidth; h.classList.add("boing");
      renderFavRow();
      return;
    }
    const a = e.target.closest("a[data-id]"); if (a) { buzz("select"); markPlayed(a.dataset.id); if (window.arcadeUpdateSeen) window.arcadeUpdateSeen(a.dataset.id); }
  };
  $("shelf").addEventListener("click", onShelfClick);
  $("favrow").addEventListener("click", onShelfClick);
  // Coming back from a game (back button, app switch): refresh the badges and counts.
  const refresh = () => { renderFilters(); renderShelf(); };
  window.addEventListener("pageshow", (e) => { if (e.persisted) refresh(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });

  // ---------- install as an app ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      // updateViaCache "none" + a check each time the app comes back: the home-screen app picks up worker fixes promptly
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
        document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
      }).catch(() => {});
      setTimeout(() => preloadGames().catch(() => {}), 2500); // after the shelf has settled
    });
  }

  // ---------- installed app: every game ready offline ----------
  // Only when the arcade runs as the installed app (home screen), never on the normal web page: there it
  // would download every game for a visitor who came to look at one. Each game has its own service worker
  // (/<game>/sw.js, scoped to its folder) that keeps a lean copy in its own "<game>-vN" cache. Registering
  // it from here installs that copy without opening the game. One game at a time, when the device is idle,
  // and only again when the game list changes or a week has passed (register/update re-checks each game's
  // worker, which only downloads anything if the game changed). No prompts; a small note in the footer.
  // (?preload on the web page forces a run, for testing.)
  const OFF_KEY = "arcade.offline", DAY = 864e5, WEEK = 7 * DAY;
  const installed = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  function offlineNote(t) { const n = $("offline"); if (n) n.textContent = t || ""; }
  const idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 4000 }) : setTimeout(r, 400)));
  // resolves true once the game's worker has its copy (installed or active), false if it has no worker yet
  async function readyOffline(g, recheck) {
    const scope = new URL(g.url, location.href).pathname;
    let reg;
    try { reg = await navigator.serviceWorker.register(scope + "sw.js", { scope }); } catch (e) { return false; }
    if (recheck && reg.active) { try { await reg.update(); } catch (e) { /* offline: keep what it has */ } }
    const w = reg.installing || reg.waiting;
    if (!w) return !!reg.active;
    await new Promise((done) => {
      const t = setTimeout(finish, 90000);
      function finish() { clearTimeout(t); w.removeEventListener("statechange", check); done(); }
      function check() { if (w.state !== "installing") finish(); }
      w.addEventListener("statechange", check); check();
    });
    return w.state !== "redundant" || !!reg.active;
  }
  async function preloadGames() {
    const forced = /[?&]preload\b/.test(location.search);
    if (!(installed() || forced) || !("serviceWorker" in navigator) || location.protocol === "file:") return;
    if (navigator.connection && navigator.connection.saveData) return;
    const list = GAMES.filter((g) => !g.soon && typeof g.url === "string" && g.url.startsWith("/"));
    const sig = list.map((g) => g.id).join(",");
    const st = s.json(OFF_KEY) || {};
    // all ready: re-check weekly; some missing (a game without its worker yet): daily
    if (!forced && st.sig === sig && Date.now() - (st.at || 0) < (st.ready === list.length ? WEEK : DAY)) {
      if (st.ready) offlineNote(st.ready === list.length ? "All games ready offline" : `${st.ready} games ready offline`);
      return;
    }
    let ready = 0;
    for (const g of list) {
      if (!navigator.onLine) return; // try again next time
      await idle();
      if (await readyOffline(g, st.sig === sig || forced)) ready++;
    }
    if (!ready) return; // nothing worked (offline, blocked): try again next launch
    try { ls && ls.setItem(OFF_KEY, JSON.stringify({ sig, at: Date.now(), ready })); } catch (e) { /* private mode */ }
    offlineNote(ready === list.length ? "All games ready offline" : ready ? `${ready} games ready offline` : "");
  }
})();
