// House kit: the same small behaviours in every one of Jaime's games (2026-12-20).
// One shared copy: every game loads this file from house/js/ (2026-12-24). A game's own choices are
// attributes on its script tag: data-arcade="corner", data-wake-hint="off", data-banner="under-header",
// data-insets="off".
//  1. Back to the arcade: any <a data-arcade></a> becomes the house arcade button (links to the arcade).
//     <script src="../house/js/house-kit.js" data-arcade="corner"> also pins one to the top-left corner, for
//     games with a big start-screen logo instead of the house title plate.
//  3. Soft tap: HOUSE_KIT.tapSound(fn) plays the game's own soft sound on any button that made none.
//  2. Tap to wake sound: phones pause a page's audio when you leave it. Any tap, swipe or key press
//     (pointerdown, touchstart, touchend, pointerup, click, keydown) wakes every audio context the game
//     made, unless the game itself put it to sleep (sound switched off). If a touch didn't wake it
//     (a swipe can't on some phones), the house reminder "Tap anywhere to bring the sound back" shows.
//     data-wake-hint="off" on the script tag keeps a game's own reminder instead.
//     data-banner="under-header" puts the reminder up under the header instead of at the bottom of the
//     screen, for games whose bottom edge is busy (pinball, bowling, golf). How far down it sits is the
//     game's --house-wake-top (set in its own CSS); without one it is 86px below the safe area.
//  4. Late insets: in the app the notch and home-bar insets arrive a moment after the page loads, with no
//     resize event, so a board sized by code stays the wrong size. The kit watches the insets and, when
//     they change, fires "house:insets" on window (detail: top, right, bottom, left) and then a plain
//     "resize", so a game that already refits on resize needs no edit. data-insets="off" on the script tag
//     keeps the plain resize away from a game that watches the insets itself. HOUSE_KIT.insets() reads them.
//  5. Stuck finger: phones sometimes never report that a finger lifted. A drag game makes one helper,
//       const hold = HOUSE_KIT.hold({ end: (cancelled) => endDrag(cancelled) });
//     calls hold.start(e) in pointerdown (it drops a stale hold first; false means a real second finger),
//     hold.clear() when the game itself ends the drag, and hold.cancel() from pointercancel. The helper
//     then lets go by itself: a lift with no fingers left, a fresh first finger, leaving the page
//     (hidden, pagehide, blur) and touchcancel. end(true) means put the piece back quietly.
// Load it first, before the game's own scripts, so it sees every audio context the game makes.
(function () {
  "use strict";
  const ARCADE = "https://jaimewongly.github.io/arcade/";
  const me = document.currentScript;
  const opt = (k) => (me && me.dataset ? me.dataset[k] : undefined);

  // ---------- 2. tap to wake sound ----------
  const ctxs = [];
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    const House = class extends AC {
      constructor(...a) { super(...a); this.__houseHeld = false; this.__houseStuck = false; this.__houseBorn = performance.now(); ctxs.push(this); }
      suspend() { this.__houseHeld = true; return super.suspend(); }   // the game switched sound off
      resume() { this.__houseHeld = false; return super.resume(); }
    };
    try { if (window.AudioContext) window.AudioContext = House; else window.webkitAudioContext = House; } catch (e) { /* leave it */ }
  }
  const live = () => { for (let i = ctxs.length - 1; i >= 0; i--) if (ctxs[i].state === "closed") ctxs.splice(i, 1); return ctxs; };
  const sleepy = (c) => !c.__houseHeld && c.state !== "running" && c.state !== "closed";
  const asleep = () => { const l = live(); const c = l[l.length - 1]; return !!c && sleepy(c); };
  function wake() { live().forEach((c) => { if (sleepy(c)) { try { AC.prototype.resume.call(c).catch(() => {}); } catch (e) { /* ignore */ } } }); }

  let hint = null, hinted = false, check = 0;
  function showHint() {
    if (hinted || opt("wakeHint") === "off") return;
    if (!window.matchMedia || !matchMedia("(pointer: coarse)").matches) return;
    hinted = true;
    if (!hint) {
      hint = document.createElement("div");
      hint.className = "house-wake" + (opt("banner") === "under-header" ? " house-wake-top" : ""); hint.setAttribute("role", "status");
      document.body.appendChild(hint);
    }
    const ic = window.HOUSE_ICONS ? HOUSE_ICONS.svg("sound") + " " : "";
    hint.innerHTML = ic + "Tap anywhere to bring the sound back";
    requestAnimationFrame(() => hint.classList.add("on"));
    clearTimeout(hint._t); hint._t = setTimeout(hideHint, 3200);
  }
  function hideHint() { if (hint) hint.classList.remove("on"); }
  // A watch on the sound clock (2026-12-27): an iPhone can hand a page back with its audio "running" but its
  // clock stopped (silent), and no hide/show event to tell the game. 400 ms after a real tap, a context more
  // than a second old that is still not running, or whose clock barely moved, is marked c.__houseStuck; the
  // game's own tap-to-wake (stuckAudio in its sound.js) then builds a fresh one on the next tap.
  let watch = 0;
  function watchClock() {
    const now = performance.now();
    const seen = live().filter((c) => !c.__houseHeld).map((c) => [c, c.currentTime, c.state]);
    clearTimeout(watch);
    watch = setTimeout(() => {
      if (document.hidden) return;
      const wall = (performance.now() - now) / 1000;
      seen.forEach(([c, t0, s0]) => {
        if (c.__houseHeld || c.state === "closed" || performance.now() - c.__houseBorn < 1000) return;
        if (c.state !== "running" || (s0 === "running" && c.currentTime - t0 < wall * 0.25)) c.__houseStuck = true;
      });
    }, 400);
  }
  function onGesture(e) {
    wake();
    if (e.type === "touchend" || e.type === "pointerup" || e.type === "click" || e.type === "keydown") watchClock();
    if (e.type === "touchend" || e.type === "pointerup" || e.type === "keydown") {
      clearTimeout(check);
      check = setTimeout(() => { if (asleep()) showHint(); else hideHint(); }, 450);
    }
  }
  ["pointerdown", "touchstart", "touchend", "pointerup", "click", "keydown"].forEach((ev) =>
    document.addEventListener(ev, onGesture, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { hinted = false; wake(); } });
  window.addEventListener("pageshow", () => { hinted = false; wake(); });
  window.addEventListener("focus", () => wake());   // back from the app switcher, which on some phones only gives focus

  // ---------- 3. a soft tap on menu buttons that make no sound of their own ----------
  // The game hands over its own softest UI sound (so it follows the game's sound on/off and volume):
  //   HOUSE_KIT.tapSound(() => SND.tick())
  // Then any button, [role=button] or [data-tap] click that started no sound gets that tap.
  // data-no-tap on a button (or a parent) opts it out.
  // Only sounds started while the press or click is being handled count, so background music
  // (which starts notes on its own timers) never hides a tap.
  let starts = 0, tapFn = null, pdStart = 0, pdSounded = false, clickStart = 0;
  const ASN = window.AudioScheduledSourceNode;
  if (ASN && ASN.prototype.start) {
    const st = ASN.prototype.start;
    ASN.prototype.start = function (...a) { starts++; return st.apply(this, a); };
  }
  ["pointerdown", "keydown"].forEach((ev) => {
    document.addEventListener(ev, () => { pdStart = starts; pdSounded = false; }, true);
    window.addEventListener(ev, () => { queueMicrotask(() => { if (starts !== pdStart) pdSounded = true; }); });   // some games sound on press
  });
  document.addEventListener("click", () => { clickStart = starts; }, true);
  window.addEventListener("click", (e) => {
    if (!tapFn || !e.isTrusted || !e.target || !e.target.closest) return;   // clicks made by code don't count
    const b = e.target.closest('button, [role="button"], [data-tap], a.hf-btn, label.seg, input[type="radio"]');
    if (!b || b.disabled || b.closest("[data-no-tap], [data-arcade]")) return;
    queueMicrotask(() => { if (starts === clickStart && !pdSounded) { try { tapFn(); } catch (err) { /* sound is a nice-to-have */ } } });
  });
  function tapSound(fn) { tapFn = fn; }
  const hasTap = () => !!tapFn;

  // ---------- 1. back to the arcade ----------
  const icon = () => (window.HOUSE_ICONS ? HOUSE_ICONS.svg("arcade") : '<i data-hi="arcade"></i>');
  function arcadeLinks(root) {
    (root || document).querySelectorAll("a[data-arcade]:not([data-arcade-done])").forEach((a) => {
      a.href = ARCADE; a.setAttribute("data-arcade-done", "");
      a.setAttribute("aria-label", "Back to the arcade"); a.title = "Back to the arcade";
      if (!a.innerHTML.trim()) a.innerHTML = icon();
    });
  }
  function corner() {
    if (opt("arcade") !== "corner" || document.querySelector(".house-arcade-corner")) return;
    const a = document.createElement("a"); a.className = "house-arcade-corner"; a.setAttribute("data-arcade", "");
    if (cornerOff) a.hidden = true;
    document.body.appendChild(a);
  }
  const CSS = `
a[data-arcade] { text-decoration: none; display: inline-grid; place-items: center; color: inherit; -webkit-tap-highlight-color: transparent; }
.house-arcade-corner { position: fixed; z-index: 50; top: max(10px, env(safe-area-inset-top)); left: max(10px, env(safe-area-inset-left));
  width: 42px; height: 42px; border-radius: 50%; background: #fffaf3; border: 2.5px solid #7a4e32; box-shadow: 0 3px 0 #7a4e32;
  transition: transform .12s, box-shadow .12s; }
.house-arcade-corner:hover { transform: translateY(-1px); box-shadow: 0 4px 0 #7a4e32; }
.house-arcade-corner:active { transform: translateY(2px); box-shadow: 0 1px 0 #7a4e32; }
.house-arcade-corner svg { width: 24px; height: 24px; }
.house-arcade-corner[hidden] { display: none; }
.house-wake { position: fixed; left: 50%; bottom: max(28px, env(safe-area-inset-bottom)); transform: translate(-50%, 8px); z-index: 9999;
  display: flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: 999px; background: #fff4e3; color: #7a4e32;
  border: 3px solid #7a4e32; box-shadow: 0 4px 0 #7a4e32; font: 600 15px/1.2 Fredoka, Nunito, system-ui, sans-serif; white-space: nowrap;
  pointer-events: none; opacity: 0; transition: opacity .25s, transform .25s; }
.house-wake.on { opacity: 1; transform: translate(-50%, 0); }
.house-wake.house-wake-top { bottom: auto; top: var(--house-wake-top, calc(env(safe-area-inset-top) + 86px)); }
.house-wake svg { width: 20px; height: 20px; }`;
  // ---------- 4. late insets ----------
  let inset = { top: 0, right: 0, bottom: 0, left: 0 };
  function watchInsets() {
    if (document.getElementById("house-insets")) return;
    const p = document.createElement("div"); p.id = "house-insets"; p.setAttribute("aria-hidden", "true");
    p.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;box-sizing:content-box;" +
      "padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
    document.body.appendChild(p);
    const read = () => { const c = getComputedStyle(p), n = (v) => parseFloat(v) || 0;
      return { top: n(c.paddingTop), right: n(c.paddingRight), bottom: n(c.paddingBottom), left: n(c.paddingLeft) }; };
    inset = read();
    if (!window.ResizeObserver) return;
    new ResizeObserver(() => {
      const now = read();
      if (now.top === inset.top && now.right === inset.right && now.bottom === inset.bottom && now.left === inset.left) return;
      inset = now;
      window.dispatchEvent(new CustomEvent("house:insets", { detail: Object.assign({}, now) }));
      if (opt("insets") !== "off") window.dispatchEvent(new Event("resize"));
    }).observe(p, { box: "border-box" });
  }
  const insets = () => Object.assign({}, inset);

  // ---------- 5. stuck finger ----------
  function hold(o) {
    o = o || {};
    let h = null;   // what is held: { id, touch }
    const end = (cancelled) => { if (!h) return; h = null; if (o.end) o.end(!!cancelled); };
    document.addEventListener("touchend", (e) => {   // a lift with no fingers left; the timeout lets the normal pointerup run first
      if (h && h.touch && e.touches.length === 0) { const was = h; setTimeout(() => { if (h === was) end(false); }, 0); }
    }, { passive: true });
    document.addEventListener("touchcancel", (e) => { if (h && h.touch && e.touches.length === 0) end(true); }, { passive: true });
    document.addEventListener("visibilitychange", () => { if (document.hidden) end(true); });
    window.addEventListener("pagehide", () => end(true));
    window.addEventListener("blur", () => end(true));
    return {
      start(e) {
        if (h) {
          if (e && (e.pointerId === h.id || (e.pointerType !== "mouse" && e.isPrimary))) end(true);   // a fresh first finger: the old hold is stale
          else return false;   // a real second finger
        }
        h = { id: e ? e.pointerId : undefined, touch: !e || e.pointerType !== "mouse" };
        return true;
      },
      clear() { h = null; },
      cancel() { end(true); },
      get held() { return !!h; },
    };
  }

  function start() {
    watchInsets();
    if (!document.getElementById("house-kit-css")) {
      const s = document.createElement("style"); s.id = "house-kit-css"; s.textContent = CSS; document.head.appendChild(s);
    }
    corner(); arcadeLinks();
    new MutationObserver(() => arcadeLinks()).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  // canvas games call this as their screens change: the corner button shows on the title screen only
  function showCorner(on) { const a = document.querySelector(".house-arcade-corner"); if (a) a.hidden = !on; else if (!on) cornerOff = true; }
  let cornerOff = false;
  window.HOUSE_KIT = { asleep, wake, showHint, showCorner, tapSound, hasTap, insets, hold, ARCADE };
})();
