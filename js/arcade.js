/* Jaime's Arcade: builds the shelf, the filters and the saved-progress badges.
 * It only READS the other games' localStorage (they all live on jaimewongly.github.io).
 * The only keys it writes are its own: "arcade.filter", "arcade.played" (games opened from a tile) and
 * "arcade.favs" (hearted games). */
(function () {
  "use strict";
  const GAMES = window.ARCADE_GAMES, ART = window.ARCADE_ART, IC = window.ARCADE_ICON, ICSTAT = window.ARCADE_ICON_STAT;
  const $ = (id) => document.getElementById(id);
  const FILTER_KEY = "arcade.filter", PLAYED_KEY = "arcade.played", FAV_KEY = "arcade.favs";
  const FILTERS = [
    { id: "all", label: "All<span class=\"wide\"> games</span>" },
    { id: "puzzle", label: "Puzzles" },
    { id: "action", label: "Action" },
    { id: "cozy", label: "Cozy" },
    { id: "new", label: `${IC.sparkle}Not played<span class="wide"> yet</span>` },
    { id: "favs", label: `${IC.heartOn}Fav<span class="wide">ourite</span>s` },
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
    const pic = g.img
      ? `<img src="${g.img}" alt="" loading="lazy" width="600" height="360">`
      : `<div class="art">${ART[g.art] || ""}</div>`;
    const sticker = g.soon ? `<span class="sticker soon">Coming soon</span>`
      : p.cont ? `<span class="sticker cont">${IC.play}Continue</span>` : isNew ? `<span class="sticker new">${IC.sparkle}New!</span>` : "";
    const stats = p.stats.length
      ? p.stats.map((t) => `<span class="stat">${ICSTAT(esc(t))}</span>`).join("")
      : isNew ? `<span class="stat new">Not played yet</span>` : "";
    const tags = g.tags.map((t) => `<span class="tag ${t}">${TAG_NAME[t]}</span>`).join("");
    const inner = `
      <div class="pic" style="--c:${g.color}">${pic}${sticker}</div>
      <div class="body">
        <h2>${esc(g.name)}</h2>
        <p class="blurb">${esc(g.blurb)}</p>
        <div class="stats">${stats}</div>
        <div class="tags">${tags}</div>
      </div>`;
    const external = /^https?:/.test(g.url) && !g.url.includes("jaimewongly.github.io");
    return g.soon
      ? `<li class="tile is-soon" style="--c:${g.color}"><div class="tile-in" aria-disabled="true">${inner}</div></li>`
      : `<li class="tile${p.cont ? " is-cont" : ""}" style="--c:${g.color}">${heartHTML(g)}<a class="tile-in" data-id="${g.id}" href="${g.url}"${external ? ' rel="noopener"' : ""} aria-label="Play ${esc(g.name)}${p.cont ? " (puzzle in progress)" : ""}">${inner}</a></li>`;
  }

  function renderShelf() {
    const list = GAMES.filter((g) => inFilter(g, filter));
    const empty = filter === "favs"
      ? [`No favourites yet`, `Tap the ${IC.heartOff} on a game to keep it here.`]
      : [`${IC.sparkles}You've tried them all!${IC.sparkles}`, `Every game on the shelf has been played. New ones will show up here.`];
    $("shelf").innerHTML = list.length ? list.map(tileHTML).join("")
      : `<li class="empty"><p class="empty-big">${empty[0]}</p><p>${empty[1]}</p>` +
        `<button type="button" class="chip" id="show-all">Show all games</button></li>`;
    const back = $("show-all");
    if (back) back.onclick = () => setFilter("all");
    renderFavRow();
    const going = GAMES.filter((g) => !g.soon && progressOf(g).cont).map((g) => g.name);
    $("going").textContent = going.length
      ? `In progress: ${going.slice(0, -1).join(", ")}${going.length > 1 ? " and " : ""}${going[going.length - 1]}`
      : "";
  }

  // "Your favourites": a short row of hearted games above the shelf, one tap to play. Hidden with none,
  // and on the Favourites filter (the shelf below is already just them).
  function renderFavRow() {
    const list = GAMES.filter(isFav), box = $("favrow");
    box.hidden = !list.length || filter === "favs";
    if (box.hidden) { box.innerHTML = ""; return; }
    box.innerHTML = `<h2 class="favrow-h">${IC.heartOn}Your favourites</h2><ul class="favrow-list">` + list.map((g) =>
      `<li><a class="fav-mini" data-id="${g.id}" href="${g.url}" style="--c:${g.color}">` +
      (g.img ? `<img src="${g.img}" alt="" width="96" height="58">` : `<span class="mini-art">${ART[g.art] || ""}</span>`) +
      `<span>${esc(g.name)}</span></a></li>`).join("") + `</ul>`;
  }

  renderFilters();
  renderShelf();
  // Opening a game from its tile counts as playing it (covers games with no save to read). Hearts toggle in place.
  const onShelfClick = (e) => {
    const h = e.target.closest("button.fav");
    if (h) {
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
    const a = e.target.closest("a[data-id]"); if (a) markPlayed(a.dataset.id);
  };
  $("shelf").addEventListener("click", onShelfClick);
  $("favrow").addEventListener("click", onShelfClick);
  // Coming back from a game (back button, app switch): refresh the badges and counts.
  const refresh = () => { renderFilters(); renderShelf(); };
  window.addEventListener("pageshow", (e) => { if (e.persisted) refresh(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });

  // ---------- install as an app ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
