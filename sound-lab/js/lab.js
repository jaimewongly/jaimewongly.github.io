/* Sound Lab - the soundboard page.
 *
 * Adding a game: make js/games/<game>.js that calls SoundLab.addGame({...}) (copy
 * double-bubble.js for the shape), then add one <script> line for it in index.html.
 * A game has a group ("spotlight", "new", "puzzle" or "big") that decides where its chip sits.
 * A game with spotlight: true opens first the first time the page loads after it was added.
 * An event with decided: true shows only its chosen sound, with no hearts.
 * js/levels.js (made by tools/level-match) holds a gain per sound so every
 * choice plays as loud as the sound it would replace.
 */
(function () {
  "use strict";
  const S = window.SL_SYNTH;
  const games = [];
  const HEART_KEY = "sound-lab-hearts-v1";
  const PREF_KEY = "sound-lab-prefs-v1";
  const DONE_KEY = "sound-lab-done-v1";
  const CLIMB = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // tile 4 -> 16384
  const CLIMB_GAP = 0.24;
  const GROUPS = [
    { id: "spotlight", name: "☕ Newest game" },
    { id: "house", name: "⭐ House sounds (all games)" },
    { id: "new", name: "New puzzles" },
    { id: "puzzle", name: "Puzzles" },
    { id: "big", name: "Bigger games" },
  ];

  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const hearts = load(HEART_KEY, {});
  const done = load(DONE_KEY, {});
  const prefs = Object.assign({ volume: 0.8, climb: false, game: null, seen: {} }, load(PREF_KEY, {}));
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const saveHearts = () => save(HEART_KEY, hearts);
  const savePrefs = () => save(PREF_KEY, prefs);
  const saveDone = () => save(DONE_KEY, done);

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const key = (g, ev) => g.id + "/" + ev.id;
  const isHeart = (g, ev, c) => (hearts[key(g, ev)] || []).includes(c.id);
  const LEVELS = window.SL_LEVELS || {};
  const gainOf = (g, ev, c) => { const db = LEVELS[c.levelKey || key(g, ev) + "/" + c.id]; return db == null ? 1 : Math.pow(10, db / 20); };

  // picks that are now in the games (js/decided.js): each such event shows only its chosen sound
  function applyDecided() {
    const D = window.SL_DECIDED || {}, house = games.find((x) => x.id === "house");
    for (const k in D) {
      const [gid, eid] = k.split("/"), pick = D[k];
      const g = games.find((x) => x.id === gid), ev = g && g.events.find((e) => e.id === eid);
      if (!ev) { console.warn("Sound Lab: no event " + k); continue; }
      let c = null;
      if (pick === "none") c = { id: "none", name: "No sound", desc: "Taken out: another sound covers this moment", play: () => {} };
      else if (pick.indexOf("house:") === 0) {
        const id = pick.slice(6), hev = house && house.events.find((e) => e.candidates.some((x) => x.id === id));
        const hc = hev && hev.candidates.find((x) => x.id === id);
        if (hc) c = Object.assign({}, hc, { name: hc.name + " 🏠", desc: "The House sound: " + hc.desc, levelKey: "house/" + hev.id + "/" + id });
      } else c = ev.candidates.find((x) => x.id === pick);
      if (!c) { console.warn("Sound Lab: no sound " + k + " = " + pick); continue; }
      ev.decided = true;
      ev.candidates = [c];
    }
  }

  function toggleHeart(g, ev, c) {
    const k = key(g, ev), list = hearts[k] || [];
    const i = list.indexOf(c.id);
    if (i >= 0) list.splice(i, 1); else list.push(c.id);
    if (list.length) hearts[k] = list; else delete hearts[k];
    saveHearts();
    return i < 0;
  }
  // house sounds: game events that use a shared sound, picked once in the House sounds section
  let HOUSE_OF = {};
  const houseOf = (g, ev) => (g.id === "house" ? null : HOUSE_OF[key(g, ev)]);
  const locked = (g, ev) => ev.decided || !!houseOf(g, ev);
  const heartCount = (g) => g.events.reduce((n, ev) => n + (hearts[key(g, ev)] || []).length, 0);

  // ---------- playing ----------
  let playingCard = null, tickers = [];
  function stopTickers() { tickers.forEach(clearTimeout); tickers = []; }
  function play(card, g, ev, c) {
    stopTickers();
    if (playingCard) { playingCard.classList.remove("playing"); playingCard.querySelector(".lvl").textContent = ""; }
    const climb = prefs.climb && ev.levels;
    const levels = climb ? CLIMB : [2];
    const ms = S.play(c.play, levels, CLIMB_GAP, gainOf(g, ev, c));
    playingCard = card;
    card.classList.remove("playing"); void card.offsetWidth; card.classList.add("playing");
    const lvl = card.querySelector(".lvl");
    if (climb) {
      levels.forEach((lv, i) => tickers.push(setTimeout(() => { lvl.textContent = (2 ** lv).toLocaleString(); }, i * CLIMB_GAP * 1000)));
    }
    tickers.push(setTimeout(() => { card.classList.remove("playing"); lvl.textContent = ""; if (playingCard === card) playingCard = null; }, Math.max(ms, 0) + 450));
  }

  // ---------- building the page ----------
  const chips = {}, sections = {};
  let order = [];

  function card(g, ev, c, refreshCount) {
    const box = el("div", "card" + (c.now ? " now" : "") + (ev.decided ? " decided" : "") + (houseOf(g, ev) ? " housed" : ""));
    const btn = el("button", "play");
    btn.type = "button";
    btn.appendChild(el("span", "name", c.name));
    if (ev.decided) btn.appendChild(el("span", "badge done-badge", "decided ✓"));
    else if (houseOf(g, ev)) btn.appendChild(el("span", "badge house-badge", "today's sound"));
    else if (c.now) btn.appendChild(el("span", "badge", "in the game today"));
    btn.appendChild(el("span", "desc", c.desc));
    btn.appendChild(el("span", "lvl"));
    btn.setAttribute("aria-label", "Play " + c.name + ": " + c.desc);
    btn.addEventListener("click", () => play(box, g, ev, c));
    box.appendChild(btn);
    if (locked(g, ev)) return box;
    const heart = el("button", "heart");
    heart.type = "button";
    const paint = () => {
      const on = isHeart(g, ev, c);
      heart.textContent = on ? "❤️" : "🤍";
      heart.setAttribute("aria-pressed", on);
      heart.setAttribute("aria-label", (on ? "Unfavourite " : "Favourite ") + c.name);
      box.classList.toggle("loved", on);
    };
    heart.addEventListener("click", () => {
      const on = toggleHeart(g, ev, c);
      paint(); refreshCount(); refreshPicks();
      heart.classList.remove("boing"); void heart.offsetWidth; heart.classList.add("boing");
      if (on) S.play((v) => v.bell({ f: S.N.E6, vol: 0.04, parts: S.INST.glock, len: 0.3, wet: 0.3 }), [2]);
    });
    paint();
    box.appendChild(heart);
    return box;
  }

  function eventBox(g, ev) {
    const evBox = el("div", "event" + (ev.decided ? " is-decided" : ""));
    const h = el("div", "event-head");
    h.appendChild(el("h3", null, ev.emoji + " " + ev.name));
    const count = el("span", "count");
    h.appendChild(count);
    evBox.appendChild(h);
    if (ev.note && !locked(g, ev)) evBox.appendChild(el("p", "note", ev.note));
    if (houseOf(g, ev)) {
      const p = el("p", "note house-note");
      const a = el("a", null, "🏠 House sound: pick it in House sounds");
      a.href = "#house";
      p.appendChild(a);
      evBox.appendChild(p);
    }
    if (g.id === "house") {
      const names = (window.SL_HOUSE[ev.id] || []).map((k) => games.find((x) => x.id === k.split("/")[0])).filter(Boolean).map((x) => x.name);
      evBox.appendChild(el("p", "note used-in", names.length ? "Used in: " + names.join(", ") : "Not in any game yet"));
    }
    if (ev.levels) evBox.appendChild(el("p", "note climb-note", "🎵 Turn on \"Climb the levels\" to hear this one go from 4 all the way to 16384."));
    const refreshCount = () => { const n = (hearts[key(g, ev)] || []).length; count.textContent = n ? "❤️ " + n : ""; paintChip(g); };
    refreshCount();
    const grid = el("div", "grid");
    for (const c of ev.candidates) if (!houseOf(g, ev) || c.now) grid.appendChild(card(g, ev, c, refreshCount));
    evBox.appendChild(grid);
    return evBox;
  }

  function paintChip(g) {
    const chip = chips[g.id];
    if (!chip) return;
    const n = heartCount(g);
    chip.querySelector(".chip-mark").textContent = done[g.id] ? "✓" : n ? "❤️" + n : "";
    chip.classList.toggle("is-done", !!done[g.id]);
  }

  function gameSection(g, i) {
    const sec = el("section", "game");
    sec.id = g.id;
    sec.style.setProperty("--acc", g.accent || "#ffb36b");
    sec.style.setProperty("--acc2", g.accent2 || g.accent || "#ffb36b");
    const head = el("header", "game-head");
    head.appendChild(el("h2", null, g.emoji + " " + g.name));
    if (g.blurb) head.appendChild(el("p", "blurb", g.blurb));
    sec.appendChild(head);

    const open = g.events.filter((ev) => !locked(g, ev)), decided = g.events.filter((ev) => ev.decided);
    const housed = g.events.filter((ev) => !ev.decided && houseOf(g, ev));
    for (const ev of open) sec.appendChild(eventBox(g, ev));
    if (housed.length) {
      const d = el("details", "decided-box house-box");
      d.appendChild(el("summary", null, "🏠 House sounds (" + housed.length + "): picked once for every game"));
      for (const ev of housed) d.appendChild(eventBox(g, ev));
      sec.appendChild(d);
    }
    if (decided.length) {
      const d = el("details", "decided-box");
      if (!open.length) d.open = true;
      d.appendChild(el("summary", null, "✓ Already decided (" + decided.length + ")"));
      for (const ev of decided) d.appendChild(eventBox(g, ev));
      sec.appendChild(d);
    }

    const foot = el("div", "game-foot");
    const tick = el("button", "done-btn");
    tick.type = "button";
    const paintTick = () => {
      tick.setAttribute("aria-pressed", !!done[g.id]);
      tick.textContent = done[g.id] ? "✓ Done with " + g.name : "Mark " + g.name + " as done";
      sec.classList.toggle("is-done", !!done[g.id]);
    };
    tick.addEventListener("click", () => {
      if (done[g.id]) delete done[g.id]; else done[g.id] = true;
      saveDone(); paintTick(); paintChip(g); refreshPicks();
      if (done[g.id]) S.play((v) => [S.N.C6, S.N.E6, S.N.G6].forEach((f, k) => v.bell({ at: k * 0.07, f, vol: 0.04, parts: S.INST.glock, len: 0.4, wet: 0.3 })), [2]);
    });
    paintTick();
    foot.appendChild(tick);
    const next = order[i + 1];
    if (next) {
      const a = el("a", "next-btn", "Next: " + next.emoji + " " + next.name + " →");
      a.href = "#" + next.id;
      foot.appendChild(a);
    }
    sec.appendChild(foot);
    return sec;
  }

  function show(id, scroll) {
    const g = games.find((x) => x.id === id) || order[0];
    for (const k in sections) sections[k].hidden = k !== g.id;
    for (const k in chips) chips[k].classList.toggle("on", k === g.id);
    $("climb").hidden = !g.events.some((ev) => ev.levels);
    prefs.game = g.id; savePrefs();
    if (scroll) {
      const top = sections[g.id].getBoundingClientRect().top + window.scrollY - 10;
      window.scrollTo(0, top);
    }
  }

  function render() {
    const nav = $("game-nav"), box = $("games");
    applyDecided();
    HOUSE_OF = {};
    const H = window.SL_HOUSE || {};
    for (const id in H) for (const k of H[id]) HOUSE_OF[k] = id;
    order = [];
    for (const grp of GROUPS) {
      const list = games.filter((g) => (g.group || "puzzle") === grp.id);
      if (!list.length) continue;
      order.push(...list);
      const row = el("div", "chip-group");
      row.appendChild(el("h2", "chip-title", grp.name));
      const wrap = el("div", "chips");
      for (const g of list) {
        const chip = el("a", "chip");
        chip.href = "#" + g.id;
        chip.appendChild(el("span", null, g.emoji + " " + g.name));
        chip.appendChild(el("span", "chip-mark"));
        chips[g.id] = chip;
        wrap.appendChild(chip);
      }
      row.appendChild(wrap);
      nav.appendChild(row);
    }
    order.forEach((g, i) => { sections[g.id] = gameSection(g, i); box.appendChild(sections[g.id]); paintChip(g); });
    const fromHash = location.hash.slice(1);
    // a newly added spotlight game opens first, once; after that the page remembers your last game
    const fresh = order.find((g) => g.spotlight && !prefs.seen[g.id]);
    if (fresh) prefs.seen[fresh.id] = true;
    show(sections[fromHash] ? fromHash : fresh ? fresh.id : prefs.game);
    window.addEventListener("hashchange", () => { const id = location.hash.slice(1); if (sections[id]) show(id, true); });
    refreshPicks();
  }

  // ---------- picks summary ----------
  function picksText() {
    const lines = ["My Sound Lab picks:"];
    let any = false;
    for (const g of order) {
      const rows = [];
      for (const ev of g.events) {
        if (ev.decided) continue;
        const names = ev.candidates.filter((c) => isHeart(g, ev, c)).map((c) => (c.now ? "keep today's" : c.name));
        if (names.length) rows.push("- " + ev.name + ": " + names.join(", ") + (houseOf(g, ev) ? " (hearted before it became a house sound)" : ""));
      }
      if (!rows.length && !done[g.id]) continue;
      any = true;
      lines.push("", g.name + (done[g.id] ? " (done)" : ""));
      if (rows.length) lines.push(...rows);
      else lines.push("- happy with today's sounds");
    }
    if (!any) lines.push("(no hearts yet)");
    return lines.join("\n");
  }
  function refreshPicks() {
    let n = 0;
    for (const k in hearts) n += hearts[k].length;
    const d = order.filter((g) => done[g.id]).length;
    $("pick-count").textContent = n ? n + " ❤️" : "";
    $("done-count").textContent = d + " of " + order.length + " games done";
    $("picks-text").value = picksText();
  }
  function flash(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(flash.timer);
    flash.timer = setTimeout(() => t.classList.remove("show"), 1800);
  }
  async function copyPicks() {
    const text = picksText();
    const area = $("picks-text");
    area.value = text;
    $("picks-box").hidden = false;
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      try { area.focus(); area.select(); ok = document.execCommand("copy"); } catch (e2) { ok = false; }
    }
    flash(ok ? "Copied! Paste it to Claude 💌" : "Select the text below and copy it");
  }

  // ---------- controls ----------
  function setupControls() {
    const vol = $("volume");
    vol.value = Math.round(prefs.volume * 100);
    S.setVolume(prefs.volume);
    vol.addEventListener("input", () => { prefs.volume = vol.value / 100; S.setVolume(prefs.volume); savePrefs(); });

    const climb = $("climb");
    const paint = () => { climb.setAttribute("aria-checked", prefs.climb); document.body.classList.toggle("climbing", prefs.climb); };
    climb.addEventListener("click", () => { prefs.climb = !prefs.climb; paint(); savePrefs(); });
    paint();

    $("copy").addEventListener("click", copyPicks);
  }

  window.SoundLab = { addGame: (g) => games.push(g), games };
  window.addEventListener("DOMContentLoaded", () => { setupControls(); render(); });
})();
