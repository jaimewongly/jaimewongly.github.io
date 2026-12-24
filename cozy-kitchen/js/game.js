// Cozy Kitchen: screens, step runner, input, saving.
(() => {
  const A = ART, $ = (q) => document.querySelector(q);
  const KEY = "cozyKitchen.v1";
  const LEVELS = ["Easy", "Chef", "Master"];
  const GRADES = [[90, "Perfect!", 3, "#ffd45e"], [75, "Great!", 2, "#8fd18a"], [50, "Good", 1, "#9fd3f0"], [0, "Oops!", 0, "#ffb3c8"]];
  const gradeOf = (sc) => GRADES.find(g => sc >= g[0]);
  const starsOf = (sc) => sc >= 85 ? 3 : sc >= 70 ? 2 : sc >= 50 ? 1 : 0;
  const STAR = (on, size = 34) => `<svg viewBox="0 0 40 40" width="${size}" height="${size}" class="star${on ? " on" : ""}"><path d="M20 3 L25 14 L37 15.5 L28 24 L30.5 36 L20 30 L9.5 36 L12 24 L3 15.5 L15 14 Z" fill="${on ? "#ffd45e" : "#f3e6d6"}" stroke="#7a4e32" stroke-width="2.6" stroke-linejoin="round"/></svg>`;

  // ---------- save ----------
  let save = { best: {}, music: true, sfx: true };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  const best = (id, l) => ((save.best[id] || [])[l]) || 0;
  const recipeOpen = (i) => i === 0 || [0, 1, 2].some(l => best(RECIPES[i - 1].id, l) >= 1);
  const levelOpen = (id, l) => l === 0 || best(id, l - 1) >= (l === 1 ? 2 : 3);
  const totalStars = () => RECIPES.reduce((t, r) => t + [0, 1, 2].reduce((u, l) => u + best(r.id, l), 0), 0);
  SND.st.music = save.music; SND.st.sfx = save.sfx;

  // ---------- screens ----------
  const show = (id) => { document.querySelectorAll(".screen").forEach(s => s.classList.toggle("hidden", s.id !== id)); };
  const ov = (id, on) => $("#" + id).classList.toggle("hidden", !on);
  function toggles() {
    document.querySelectorAll(".tgl-music").forEach(b => { b.classList.toggle("off", !save.music); b.setAttribute("aria-pressed", save.music); });
    document.querySelectorAll(".tgl-sfx").forEach(b => { b.classList.toggle("off", !save.sfx); b.setAttribute("aria-pressed", save.sfx); });
  }
  document.addEventListener("click", (e) => {
    const m = e.target.closest(".tgl-music"), f = e.target.closest(".tgl-sfx");
    if (m) { save.music = !save.music; SND.setMusic(save.music); persist(); toggles(); }
    if (f) { save.sfx = !save.sfx; SND.setSfx(save.sfx); persist(); toggles(); }
  });
  document.addEventListener("pointerdown", () => SND.init(), { capture: true });
  document.addEventListener("keydown", () => SND.init(), { capture: true });

  function renderBook() {
    $("#totalStars").innerHTML = `${STAR(true, 22)} ${totalStars()}`;
    $("#recipes").innerHTML = RECIPES.map((r, i) => {
      const open = recipeOpen(i);
      const lv = LEVELS.map((name, l) => {
        const ok = open && levelOpen(r.id, l), b = best(r.id, l);
        return `<button class="lvl${ok ? "" : " locked"}" data-r="${i}" data-l="${l}" ${ok ? "" : "disabled"}>
          <span class="hats">${HAT.repeat(l + 1)}</span><span class="ln">${name}</span>
          <span class="ls">${ok ? [0, 1, 2].map(k => STAR(k < b, 16)).join("") : !open ? "locked" : l === 1 ? `2${STAR(true, 14)}&nbsp;on Easy` : `3${STAR(true, 14)}&nbsp;on Chef`}</span></button>`;
      }).join("");
      return `<div class="rcard${open ? "" : " locked"}"><div class="rart"><svg viewBox="0 30 300 240">${r.preview()}</svg></div>
        <div class="rinfo"><h3>${r.name}</h3><p>${open ? r.blurb : `Unlocks with 1${STAR(true, 14)} on ${RECIPES[i - 1].name}`}</p><div class="lvls">${lv}</div></div></div>`;
    }).join("");
  }
  // a little chef hat for the difficulty buttons: a puffy three-bump top on a band
  const HAT = `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M6.5 13.5 C2.2 13.2 1.4 7.6 5 6.4 C5.2 2.4 10 1.2 12 3.6 C14 1.2 18.8 2.4 19 6.4 C22.6 7.6 21.8 13.2 17.5 13.5 Z" fill="#fffdf8" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/><path d="M6.5 13.5 H17.5 V19.5 C17.5 20.2 17 20.6 16.4 20.6 H7.6 C7 20.6 6.5 20.2 6.5 19.5 Z" fill="#fffdf8" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/><path d="M10 15.6 V18.6 M14 15.6 V18.6" stroke="#d9c4ab" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  $("#recipes").addEventListener("click", (e) => { const b = e.target.closest(".lvl"); if (b && !b.disabled) { SND.play("tap"); startRecipe(+b.dataset.r, +b.dataset.l); } });

  // ---------- step runner ----------
  let run = null, cur = null, paused = false;
  const stage = $("#stage"), zmain = $("#zmain"), zone = $("#zone");
  const layer = (n) => $("#L-" + n);

  function startRecipe(ri, level) {
    const r = RECIPES[ri];
    run = { ri, r, level, idx: 0, scores: [], dish: { scores: {} }, spoon: true };
    if (r.start) r.start(run.dish, level);
    $("#rname").textContent = r.name;
    show("cook"); ov("results", false); intro();
  }
  function pips() {
    $("#pips").innerHTML = run.r.steps.map((_, i) => {
      const sc = run.scores[i];
      return `<i class="${i === run.idx ? "now" : ""}" style="${sc != null ? `background:${gradeOf(sc)[3]}` : ""}"></i>`;
    }).join("");
  }
  function intro() {
    const st = run.r.steps[run.idx];
    clearStage(); pips();
    $("#introStep").textContent = `Step ${run.idx + 1} of ${run.r.steps.length}`;
    $("#introTitle").textContent = st.title;
    $("#introHint").textContent = st.hint;
    $("#introChef").innerHTML = A.pepper("happy");
    ov("intro", true);
  }
  $("#goBtn").addEventListener("click", () => { if ($("#intro").classList.contains("hidden")) return; SND.play("tap"); ov("intro", false); beginStep(); });

  function clearStage() { ["back", "mid", "front"].forEach(n => layer(n).innerHTML = ""); zmain.innerHTML = ""; $("#say").classList.remove("on"); }

  function beginStep() {
    const st = run.r.steps[run.idx];
    clearStage();
    $("#zchef").innerHTML = A.pepper("idle");
    const c = cur = { press: null, drag: null, keys: [], frame: null, clean: [], over: false, zc: [], zh: [] };
    const ctx = {
      d: run.level, p: st.p || {}, dish: run.dish, svg: stage,
      set: (n, svg) => { layer(n).innerHTML = svg; },
      zone: (html) => { zmain.innerHTML = html; },
      $: (q) => zmain.querySelector(q), $$: (q) => [...zmain.querySelectorAll(q)],
      frame: (fn) => { c.frame = fn; },
      press: (h) => { c.press = h; }, drag: (h) => { c.drag = h; }, key: (fn) => { c.keys.push(fn); },
      zoneClick: (sel, fn) => c.zc.push([sel, fn]), zoneHold: (sel, fn) => c.zh.push([sel, fn]),
      toStage, zoneCenter,
      play: (n, ...a) => SND.play(n, ...a), loop: (...a) => SND.loop(...a),
      cleanup: (fn) => c.clean.push(fn),
      say,
      finish: (score) => {
        if (c.over) return; c.over = true;
        score = Math.round(Math.max(0, Math.min(100, score)));
        c.clean.forEach(f => f());
        setTimeout(() => { if (cur === c) grade(score); }, 350);
      }
    };
    STEPS[st.type](ctx);
  }

  let sayT = 0;
  function say(text, mood) {
    const el = $("#say"); el.textContent = text; el.classList.add("on");
    $("#zchef").innerHTML = A.pepper(mood || "idle");
    clearTimeout(sayT); sayT = setTimeout(() => { el.classList.remove("on"); $("#zchef").innerHTML = A.pepper("idle"); }, 1700);
  }

  function grade(score) {
    const g = gradeOf(score), st = run.r.steps[run.idx];
    SND.play("grade", g[2]);
    $("#gradeLabel").textContent = g[1];
    $("#gradeLabel").style.background = g[3];
    $("#gradeChef").innerHTML = A.gordon(g[2] >= 2 ? "happy" : g[2] === 1 ? "idle" : "worried");
    $("#gradeLine").textContent = [
      ["Oh no! That's okay, we'll make it work.", "Whoops! Still smells nice!", "Hmm, a little wonky!"],
      ["Not bad at all!", "Good job!", "Nice work!"],
      ["Great job, chef!", "Ooh, looking good!", "Yummy so far!"],
      ["PERFECT! Wow!", "Chef's kiss!", "That's perfect!"]][g[2]][run.idx % 3];
    run.pending = score;
    const redo = $("#redoBtn");
    redo.classList.toggle("hidden", !(run.spoon && score < 90));
    ov("grade", true);
    run.dish.scores[st.type] = score;
  }
  $("#nextBtn").addEventListener("click", () => {
    if ($("#grade").classList.contains("hidden") || run.pending == null) return;
    SND.play("tap"); ov("grade", false);
    run.scores[run.idx] = run.pending; run.pending = null; run.idx++; cur = null;
    if (run.idx >= run.r.steps.length) results(); else intro();
  });
  $("#redoBtn").addEventListener("click", () => { if ($("#grade").classList.contains("hidden")) return; run.pending = null; SND.play("tap"); run.spoon = false; ov("grade", false); cur = null; intro(); });

  function results() {
    const r = run.r, total = Math.round(run.scores.reduce((a, b) => a + b, 0) / run.scores.length), stars = starsOf(total);
    const spoon = run.scores.every(s => s >= 90);
    const id = r.id, arr = save.best[id] || [0, 0, 0], was = arr.slice(), before = RECIPES.map((_, i) => recipeOpen(i));
    arr[run.level] = Math.max(arr[run.level] || 0, stars); save.best[id] = arr;
    if (spoon) { save.spoons = save.spoons || {}; save.spoons[id + run.level] = true; }
    persist();
    const news = [];
    RECIPES.forEach((rr, i) => { if (!before[i] && recipeOpen(i)) news.push(`New recipe: ${rr.name}!`); });
    if (run.level < 2 && !(was[run.level] >= (run.level === 0 ? 2 : 3)) && levelOpen(id, run.level + 1)) news.push(`${LEVELS[run.level + 1]} level unlocked!`);
    clearStage(); show("cook");
    $("#resTitle").textContent = r.name;
    $("#resDish").innerHTML = `<svg viewBox="0 30 300 240">${r.art(run.dish, total)}</svg>`;
    $("#resStars").innerHTML = [0, 1, 2].map(() => STAR(false, 48)).join("") + `<span class="spoon${spoon ? "" : " hidden"}" title="Gold spoon: every step Perfect"><svg viewBox="0 0 40 60" width="34"><path d="M20 4 C30 4 34 14 32 22 C30 30 24 32 23 34 L24 54 C24 58 16 58 16 54 L17 34 C16 32 10 30 8 22 C6 14 10 4 20 4 Z" fill="#ffd45e" stroke="#7a4e32" stroke-width="2.6" stroke-linejoin="round"/></svg></span>`;
    $("#resSteps").innerHTML = run.scores.map((s, i) => `<span style="background:${gradeOf(s)[3]}">${r.steps[i].title.replace(/!$/, "")}: ${gradeOf(s)[1].replace("!", "")}</span>`).join("");
    $("#resChef").innerHTML = A.gordon(stars >= 2 ? "happy" : stars === 1 ? "idle" : "worried");
    $("#resLine").textContent = ["It's... very unique! I still love it.", "Tasty! A bit wonky, but I love it.", "So yummy! Can I have seconds?", "Mmm! The best one yet!"][stars] + "";
    $("#resNew").innerHTML = news.map(n => `<div>${n}</div>`).join("");
    $("#resLevel").textContent = `${LEVELS[run.level]} · score ${total}`;
    ov("results", true);
    [...document.querySelectorAll("#resStars .star")].forEach((el, i) => {
      if (i < stars) setTimeout(() => { el.outerHTML = STAR(true, 48).replace('class="star on"', 'class="star on pop"'); SND.play("star", i); }, 500 + i * 450);
    });
    if (spoon) setTimeout(() => SND.play("spoon"), 500 + stars * 450);
  }
  $("#againBtn").addEventListener("click", () => { SND.play("tap"); ov("results", false); startRecipe(run.ri, run.level); });
  $("#bookBtn").addEventListener("click", () => { SND.play("tap"); ov("results", false); toBook(); });

  function toBook() { cur = null; run = null; paused = false; ["intro", "grade", "pause", "results"].forEach(o => ov(o, false)); clearStage(); renderBook(); show("book"); }
  $("#homeBtn").addEventListener("click", () => { if (!run) return; paused = true; releaseInput(); ov("pause", true); });
  $("#resumeBtn").addEventListener("click", () => { paused = false; ov("pause", false); });
  $("#quitBtn").addEventListener("click", () => { if (cur) cur.clean.forEach(f => f()); toBook(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && cur && !cur.over && !paused) { paused = true; releaseInput(); ov("pause", true); } });

  // ---------- input ----------
  function toStage(x, y) { const m = stage.getScreenCTM().inverse(); const p = new DOMPoint(x, y).matrixTransform(m); return { x: p.x, y: p.y }; }
  function zoneCenter() { const r = zone.getBoundingClientRect(); return toStage(r.left + r.width / 2, r.top + r.height / 2); }
  const live = () => cur && !cur.over && !paused;
  let ptr = null, held = null, spaceDown = false;
  function releaseInput() {
    if (cur && ptr != null) { if (cur.press && cur.press.up) cur.press.up(); if (cur.drag && cur.drag.up) cur.drag.up(); }
    if (cur && spaceDown && cur.press && cur.press.up) cur.press.up();
    if (held) { held[1](held[0], false); held = null; }
    ptr = null; spaceDown = false;
  }
  const play = $("#play");
  play.addEventListener("pointerdown", (e) => {
    if (!live()) return;
    const btn = e.target.closest("button");
    if (btn) {
      for (const [sel, fn] of cur.zc) if (btn.matches(sel)) { e.preventDefault(); fn(btn); return; }
      for (const [sel, fn] of cur.zh) if (btn.matches(sel)) { e.preventDefault(); held = [btn, fn]; btn.classList.add("on"); fn(btn, true); return; }
      return;
    }
    // a finger we think is still down, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never said the last one lifted (it happens in the app now and then), so let that one go first
    if (ptr != null && (e.pointerId === ptr || (e.isPrimary && e.pointerType !== "mouse"))) releaseInput();
    if (ptr != null) return;
    e.preventDefault(); ptr = e.pointerId;
    try { play.setPointerCapture(e.pointerId); } catch (er) {}
    if (cur.press && cur.press.down) cur.press.down();
    if (cur.drag && cur.drag.down) cur.drag.down(toStage(e.clientX, e.clientY));
    if (cur.drag && cur.drag.move) cur.drag.move(toStage(e.clientX, e.clientY));
  });
  play.addEventListener("pointermove", (e) => { if (live() && e.pointerId === ptr && cur.drag && cur.drag.move) cur.drag.move(toStage(e.clientX, e.clientY)); });
  const up = (e) => {
    if (held) { held[0].classList.remove("on"); held[1](held[0], false); held = null; }
    if (e.pointerId !== ptr) return; ptr = null;
    if (!cur || cur.over) return;
    if (cur.press && cur.press.up) cur.press.up();
    if (cur.drag && cur.drag.up) cur.drag.up();
  };
  window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  window.addEventListener("blur", () => releaseInput());   // nothing stays held while the game is in the background
  play.addEventListener("contextmenu", (e) => e.preventDefault());
  window.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Enter") {
      const o = ["intro", "grade", "results"].find(id => !$("#" + id).classList.contains("hidden"));
      if (o) { if (!e.repeat) ({ intro: $("#goBtn"), grade: $("#nextBtn"), results: $("#againBtn") })[o].click(); e.preventDefault(); return; }
    }
    if (e.key === "Escape" && run && !paused) { $("#homeBtn").click(); return; }
    if (!live()) return;
    if (e.key === " ") { e.preventDefault(); if (!e.repeat && !spaceDown) { spaceDown = true; if (cur.press && cur.press.down) cur.press.down(); } }
    if (!e.repeat) cur.keys.forEach(f => f(e, true));
    if (e.key.startsWith("Arrow")) e.preventDefault();
  });
  window.addEventListener("keyup", (e) => {
    if (!cur || cur.over) return;
    if (e.key === " " && spaceDown) { spaceDown = false; if (cur.press && cur.press.up) cur.press.up(); }
    cur.keys.forEach(f => f(e, false));
  });

  // ---------- frame loop ----------
  let last = performance.now();
  function tick(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    if (cur && cur.frame && !cur.over && !paused && !window.CK_DEBUG.hold) cur.frame(dt);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // ---------- boot ----------
  $("#hero").innerHTML = A.kitchen();
  $("#sideL").innerHTML = A.pepper("happy"); $("#sideR").innerHTML = A.gordon("happy");
  toggles(); renderBook(); show("book");
  window.CK_DEBUG = { start: startRecipe, jump(ri, level, idx) { startRecipe(ri, level); run.idx = idx; ov("intro", false); beginStep(); }, get run() { return run; }, step(dt, n = 1) { for (let i = 0; i < n; i++) if (cur && cur.frame && !cur.over && !paused) cur.frame(dt); }, hold: false };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.play("tap"));
