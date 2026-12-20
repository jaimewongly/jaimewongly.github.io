/* Sound Lab - the soundboard page.
 *
 * Adding a game: make js/games/<game>.js that calls SoundLab.addGame({...}) (copy
 * double-bubble.js for the shape), then add one <script> line for it in index.html.
 */
(function () {
  "use strict";
  const S = window.SL_SYNTH;
  const games = [];
  const HEART_KEY = "sound-lab-hearts-v1";
  const PREF_KEY = "sound-lab-prefs-v1";
  const CLIMB = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // tile 4 -> 16384
  const CLIMB_GAP = 0.24;

  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const hearts = load(HEART_KEY, {});
  const prefs = Object.assign({ volume: 0.8, climb: false }, load(PREF_KEY, {}));
  const saveHearts = () => { try { localStorage.setItem(HEART_KEY, JSON.stringify(hearts)); } catch (e) {} };
  const savePrefs = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} };

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const key = (g, ev) => g.id + "/" + ev.id;
  const isHeart = (g, ev, c) => (hearts[key(g, ev)] || []).includes(c.id);

  function toggleHeart(g, ev, c) {
    const k = key(g, ev), list = hearts[k] || [];
    const i = list.indexOf(c.id);
    if (i >= 0) list.splice(i, 1); else list.push(c.id);
    if (list.length) hearts[k] = list; else delete hearts[k];
    saveHearts();
    return i < 0;
  }

  // ---------- playing ----------
  let playingCard = null, tickers = [];
  function stopTickers() { tickers.forEach(clearTimeout); tickers = []; }
  function play(card, ev, c) {
    stopTickers();
    if (playingCard) { playingCard.classList.remove("playing"); playingCard.querySelector(".lvl").textContent = ""; }
    const climb = prefs.climb && ev.levels;
    const levels = climb ? CLIMB : [2];
    const ms = S.play(c.play, levels, CLIMB_GAP);
    playingCard = card;
    card.classList.remove("playing"); void card.offsetWidth; card.classList.add("playing");
    const lvl = card.querySelector(".lvl");
    if (climb) {
      levels.forEach((lv, i) => tickers.push(setTimeout(() => { lvl.textContent = (2 ** lv).toLocaleString(); }, i * CLIMB_GAP * 1000)));
    }
    tickers.push(setTimeout(() => { card.classList.remove("playing"); lvl.textContent = ""; if (playingCard === card) playingCard = null; }, Math.max(ms, 0) + 450));
  }

  // ---------- building the page ----------
  function render() {
    const nav = $("game-nav"), box = $("games");
    nav.hidden = games.length < 2;
    for (const g of games) {
      const chip = el("a", "chip", g.emoji + " " + g.name);
      chip.href = "#" + g.id;
      nav.appendChild(chip);

      const sec = el("section", "game");
      sec.id = g.id;
      sec.style.setProperty("--acc", g.accent || "#ffb36b");
      sec.style.setProperty("--acc2", g.accent2 || g.accent || "#ffb36b");
      const head = el("header", "game-head");
      head.appendChild(el("h2", null, g.emoji + " " + g.name));
      if (g.blurb) head.appendChild(el("p", "blurb", g.blurb));
      sec.appendChild(head);

      for (const ev of g.events) {
        const evBox = el("div", "event");
        const h = el("div", "event-head");
        h.appendChild(el("h3", null, ev.emoji + " " + ev.name));
        const count = el("span", "count");
        h.appendChild(count);
        evBox.appendChild(h);
        if (ev.note) evBox.appendChild(el("p", "note", ev.note));
        if (ev.levels) evBox.appendChild(el("p", "note climb-note", "🎵 Turn on \"Climb the levels\" to hear this one go from 4 all the way to 16384."));
        const refreshCount = () => { const n = (hearts[key(g, ev)] || []).length; count.textContent = n ? "❤️ " + n : ""; };
        refreshCount();

        const grid = el("div", "grid");
        for (const c of ev.candidates) {
          const card = el("div", "card" + (c.now ? " now" : "") + (c.isNew ? " fresh" : ""));
          const btn = el("button", "play");
          btn.type = "button";
          btn.appendChild(el("span", "name", c.name));
          if (c.now) btn.appendChild(el("span", "badge", "in the game today"));
          if (c.isNew) btn.appendChild(el("span", "badge new", "new ✨"));
          btn.appendChild(el("span", "desc", c.desc));
          btn.appendChild(el("span", "lvl"));
          btn.setAttribute("aria-label", "Play " + c.name + ": " + c.desc);
          btn.addEventListener("click", () => play(card, ev, c));
          const heart = el("button", "heart");
          heart.type = "button";
          const paint = () => {
            const on = isHeart(g, ev, c);
            heart.textContent = on ? "❤️" : "🤍";
            heart.setAttribute("aria-pressed", on);
            heart.setAttribute("aria-label", (on ? "Unfavourite " : "Favourite ") + c.name);
            card.classList.toggle("loved", on);
          };
          heart.addEventListener("click", () => {
            const on = toggleHeart(g, ev, c);
            paint(); refreshCount(); refreshPicks();
            heart.classList.remove("boing"); void heart.offsetWidth; heart.classList.add("boing");
            if (on) S.play((v) => v.bell({ f: S.N.E6, vol: 0.04, parts: S.INST.glock, len: 0.3, wet: 0.3 }), [2]);
          });
          paint();
          card.appendChild(btn);
          card.appendChild(heart);
          grid.appendChild(card);
        }
        evBox.appendChild(grid);
        sec.appendChild(evBox);
      }
      box.appendChild(sec);
    }
    refreshPicks();
  }

  // ---------- picks summary ----------
  function picksText() {
    const lines = ["My Sound Lab picks:"];
    let any = false;
    for (const g of games) {
      const rows = [];
      for (const ev of g.events) {
        const names = ev.candidates.filter((c) => isHeart(g, ev, c)).map((c) => c.name);
        if (names.length) rows.push("- " + ev.name + ": " + names.join(", "));
      }
      if (rows.length) { any = true; lines.push("", g.name, ...rows); }
    }
    if (!any) lines.push("(no hearts yet)");
    return lines.join("\n");
  }
  function refreshPicks() {
    let n = 0;
    for (const k in hearts) n += hearts[k].length;
    $("pick-count").textContent = n ? n + " ❤️" : "";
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
    // only show the switch when some sound actually climbs with the level
    climb.hidden = !games.some((g) => g.events.some((ev) => ev.levels));
    paint();

    $("copy").addEventListener("click", copyPicks);
  }

  window.SoundLab = { addGame: (g) => games.push(g), games };
  window.addEventListener("DOMContentLoaded", () => { setupControls(); render(); });
})();
