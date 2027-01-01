/* Cozy Arcade town: New Year's Eve fireworks (Jaime, 2026-12-30).
 * By the device's own clock, from 5pm on Dec 31 (sunset; Jaime 2026-12-31) on until 2am on Jan 1, every year: the town sky turns night
 * (town-season.js S.nye) and gentle flat fireworks burst over the town, one or two at a time every few seconds.
 * A tap on empty sky launches one. Sound (town-sound.js TOWN_SOUND.firework; only while the town's sound is on): a soft
 * whoosh as a rocket climbs and a warm boom with a light crackle as it bursts; the town's own fireworks sound only
 * after a first tap (softer), the finale's big ones boom deeper and roll on. At midnight a bigger finale of about
 * 20 seconds, then back to the gentle pace; from midnight a small "Happy New Year!" banner hangs in the sky.
 *
 * House flat style: flat colour sparks, no gradients, glow or screen flashes (photosensitivity), never pure white.
 * One canvas over the sky only (pointer-events: none, so buildings, signs and buttons keep every tap); its loop runs
 * only while sparks are in the air, and nothing runs at all outside the fireworks window. Paused while the page is
 * hidden or a sheet is open; for reduced motion no fireworks go up on their own (a tap still launches one).
 *
 * Test (changes nothing saved): ?nye=1 forces it on (?nye=0 off); ?nyeat=2026-12-31T23:59:50 runs this clock from
 * that local time (so midnight's finale comes ten seconds in); in the console TOWN_NYE.finale(), TOWN_NYE.launch(). */
(function () {
  "use strict";
  const SEASON = window.TOWN_SEASON, S = SEASON && SEASON.state;
  const q = new URLSearchParams(location.search);
  const at = q.get("nyeat"), off = at && !isNaN(new Date(at)) ? new Date(at) - Date.now() : 0;
  const clock = () => new Date(Date.now() + off);
  const inWindow = (d) => S && S.nyeAt ? S.nyeAt(d) : false;
  const forced = q.get("nye") === "1";
  const on = q.get("nye") === "0" ? false : forced || (S && S.nye) || (at ? inWindow(clock()) : false);
  if (!on) { window.TOWN_NYE = { on: false }; return; }

  const NS = "http://www.w3.org/2000/svg", INK = "#7a4e32";
  // the house colours: rose, sunny yellow, sky blue, mint, lilac, orange, cream (no pure white)
  const COLS = [["#ff7f9c", "#ffd166"], ["#8fd0f2", "#fff3c4"], ["#9fe0b8", "#ffd166"], ["#c7a6ef", "#ffb3c6"],
    ["#ffad5c", "#fff3c4"], ["#ffd166", "#ff7f9c"], ["#7cc9c0", "#c7a6ef"], ["#f0745c", "#ffe08a"]];
  const SHAPES = ["peony", "peony", "ring", "willow", "heart", "star"];
  const still = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const paused = () => document.hidden || document.body.classList.contains("sheet-open");
  const R = Math.random, pick = (a) => a[(R() * a.length) | 0];

  // ---------- the canvas over the sky ----------
  let cv = null, cx = null, geo = null, banner = null;
  function wrap() { const m = document.getElementById("map"); return m && m.parentElement; }
  function measure() {
    const w = wrap(), svg = document.querySelector("#map svg");
    if (!w || !svg || !svg.getScreenCTM) return null;
    const m = svg.getScreenCTM(); if (!m) return null;
    const wr = w.getBoundingClientRect(), sr = svg.getBoundingClientRect();
    const vb = (svg.getAttribute("viewBox") || "0 0 390 652").split(/[\s,]+/).map(Number);
    const yTo = (y) => m.d * y + m.f - wr.top;   // viewBox y to px in the wrap
    const k = m.a;                                // px per viewBox unit
    const top = Math.max(0, yTo(vb[1] < 0 ? vb[1] : 0)), bottom = yTo(150);
    const left = Math.max(0, sr.left - wr.left), width = Math.min(wr.width, sr.width);
    if (!(bottom - top > 20 && width > 40)) return null;
    // where bursts go: the open sky between the top and the hills (viewBox y about 18 to 88)
    return { svg, left, top, width, height: bottom - top, k, y0: Math.max(10, yTo(18) - top), y1: yTo(88) - top, hills: yTo(116) - top };
  }
  function setup() {
    const w = wrap(); if (!w) return false;
    if (!cv) {
      cv = document.createElement("canvas");
      cv.className = "nye-sky"; cv.setAttribute("aria-hidden", "true");
      cv.style.cssText = "position:absolute;pointer-events:none;z-index:2;";
    }
    const map = document.getElementById("map");
    if (cv.parentElement !== w) w.insertBefore(cv, map.nextSibling);
    geo = measure(); if (!geo) return false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.style.left = geo.left + "px"; cv.style.top = geo.top + "px";
    cv.style.width = geo.width + "px"; cv.style.height = geo.height + "px";
    const W = Math.round(geo.width * dpr), H = Math.round(geo.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cx = cv.getContext("2d"); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    placeBanner();
    return true;
  }
  let resizeT = 0;
  addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(setup, 200); });
  // the town redraws its map (a resize, an edit): put the canvas back over the new one
  const mapEl = document.getElementById("map");
  if (mapEl && window.MutationObserver) new MutationObserver(() => { clearTimeout(resizeT); resizeT = setTimeout(setup, 60); }).observe(mapEl, { childList: true });

  // ---------- fireworks ----------
  const rockets = [], sparks = [];
  let raf = 0, last = 0;
  function launch(x, y, big, tapped) {
    if (!geo && !setup()) return;
    const k = Math.max(0.6, geo.k);
    const tx = x != null ? x : geo.width * (0.1 + R() * 0.8);
    const ty = y != null ? y : geo.y0 + R() * (geo.y1 - geo.y0);
    const sx = tx + (R() - 0.5) * 30 * k;
    const r = { x: sx, y: geo.hills, tx, ty, t: 0, dur: 0.75 + R() * 0.35, big: !!big, tapped: !!tapped, col: pick(COLS) };
    rockets.push(r);
    // the whoosh: always for a tapped one; the town's own only now and then in the busy finale
    if (tapped || !(performance.now() < finaleUntil) || R() < 0.35) fwSound("up", { dur: r.dur, tap: r.tapped });
    kick();
  }
  function burst(r) {
    const k = Math.max(0.6, geo.k), shape = r.big ? pick(["peony", "ring", "willow", "peony"]) : pick(SHAPES);
    const [c1, c2] = r.col, n = r.big ? 44 : 30, speed = (r.big ? 62 : 46) * k * (0.9 + R() * 0.25);
    const add = (vx, vy, col, life, size) => sparks.push({ x: r.tx, y: r.ty, vx, vy, col, t: 0, life, size, drag: shape === "willow" ? 1.6 : 2.4, g: (shape === "willow" ? 26 : 16) * k });
    const life = shape === "willow" ? 2.3 : 1.6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + R() * 0.08;
      let dx = Math.cos(a), dy = Math.sin(a), m = 1;
      if (shape === "heart") { const t = a; dx = 16 * Math.pow(Math.sin(t), 3) / 16; dy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; m = 1; }
      else if (shape === "star") { const pts = 5, ph = (a * pts / (Math.PI * 2)) % 1; m = 0.55 + 0.45 * Math.abs(1 - 2 * ph); }
      else if (shape === "peony") m = 0.8 + R() * 0.25;
      add(dx * speed * m, dy * speed * m, i % 3 === 2 ? c2 : c1, life * (0.85 + R() * 0.3), (r.big ? 2.3 : 1.9) * Math.min(1.4, k));
    }
    if (shape === "ring" || shape === "peony") for (let i = 0; i < (r.big ? 14 : 9); i++) {   // a small inner bloom in the second colour
      const a = R() * Math.PI * 2, s = speed * (0.25 + R() * 0.25);
      add(Math.cos(a) * s, Math.sin(a) * s, c2, life * 0.7, 1.5 * Math.min(1.4, k));
    }
    fwSound("boom", { big: r.big, tap: r.tapped });
  }
  const fwSound = (part, o) => { const T = window.TOWN_SOUND; if (T && T.firework) try { T.firework(part, o); } catch (e) { /* sound is a nice-to-have */ } };
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!cx) return;
    cx.clearRect(0, 0, geo.width, geo.height);
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]; r.t += dt;
      const p = Math.min(1, r.t / r.dur), e = 1 - Math.pow(1 - p, 2.2);
      const x = r.x + (r.tx - r.x) * e, y = r.y + (r.ty - r.y) * e;
      // the rocket: a little cream head with a short flat tail
      cx.globalAlpha = 0.9; cx.strokeStyle = r.col[0]; cx.lineWidth = 1.6 * Math.min(1.4, geo.k); cx.lineCap = "round";
      cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - (r.tx - r.x) * 0.06, y + 9 * geo.k); cx.stroke();
      cx.fillStyle = "#fff3c4"; cx.beginPath(); cx.arc(x, y, 1.7 * Math.min(1.4, geo.k), 0, 7); cx.fill();
      if (p >= 1) { rockets.splice(i, 1); burst(r); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.t += dt;
      if (s.t >= s.life) { sparks.splice(i, 1); continue; }
      const f = Math.exp(-s.drag * dt);
      s.vx *= f; s.vy = s.vy * f + s.g * dt;
      const px = s.x, py = s.y; s.x += s.vx * dt; s.y += s.vy * dt;
      const u = s.t / s.life, a = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
      cx.globalAlpha = a * 0.95; cx.fillStyle = s.col; cx.strokeStyle = s.col;
      const sp = Math.hypot(s.vx, s.vy);
      if (sp > 18 * geo.k) {   // fast: a short streak; slow: a round spark
        cx.lineWidth = s.size * 1.3; cx.lineCap = "round";
        cx.beginPath(); cx.moveTo(px - s.vx * 0.035, py - s.vy * 0.035); cx.lineTo(s.x, s.y); cx.stroke();
      } else { cx.beginPath(); cx.arc(s.x, s.y, s.size * (1 - u * 0.4), 0, 7); cx.fill(); }
    }
    cx.globalAlpha = 1;
    if (rockets.length || sparks.length) raf = requestAnimationFrame(frame);
    else cx.clearRect(0, 0, geo.width, geo.height);
  }

  // ---------- the pace: gentle, and the midnight finale ----------
  let finaleUntil = 0, autoT = 0, lastDay = clock().getDate();
  function nextAuto() {
    clearTimeout(autoT);
    const fin = performance.now() < finaleUntil;
    autoT = setTimeout(tick, fin ? 380 + R() * 420 : 2600 + R() * 3400);
  }
  function tick() {
    const d = clock();
    if (!forced && !inWindow(d)) { stop(); return; }   // 2am on Jan 1: the night's done
    // midnight: Dec 31 turns to Jan 1 while the town is open (or it opened in the first 20 seconds of the year)
    if (d.getMonth() === 0 && d.getDate() === 1 && d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() < 20 && !finaleUntil) finale(20 - d.getSeconds());
    if (lastDay !== d.getDate()) { lastDay = d.getDate(); placeBanner(); }
    if (!paused() && (!still() || performance.now() < finaleUntil)) {
      const fin = performance.now() < finaleUntil;
      const n = fin ? 1 + (R() < 0.45 ? 1 : 0) : R() < 0.3 ? 2 : 1;
      for (let i = 0; i < n; i++) setTimeout(() => launch(null, null, fin && R() < 0.5), i * (200 + R() * 400));
    }
    nextAuto();
  }
  function finale(secs) {
    if (still()) return;
    finaleUntil = performance.now() + (secs || 20) * 1000;
    placeBanner(true);
    clearTimeout(autoT); tick();
    // and a last bouquet of three big ones as it ends
    setTimeout(() => { if (!paused()) [0, 260, 520].forEach((t, i) => setTimeout(() => launch(geo ? geo.width * (0.25 + i * 0.25) : null, null, true), t)); }, (secs || 20) * 1000 + 300);
  }
  function stop() { clearTimeout(autoT); autoT = 0; rockets.length = 0; sparks.length = 0; if (cx && geo) cx.clearRect(0, 0, geo.width, geo.height); if (banner) banner.remove(); banner = null; }

  // ---------- "Happy New Year!", only from midnight on Jan 1 ----------
  function placeBanner() {
    const d = clock(), w = wrap();
    const show = d.getMonth() === 0 && d.getDate() === 1;
    if (!show || !w || !geo) { if (banner && !show) { banner.remove(); banner = null; } return; }
    if (!banner) {
      banner = document.createElement("div");
      banner.className = "nye-banner"; banner.setAttribute("role", "note");
      const k = 1;
      banner.innerHTML = `<svg viewBox="0 0 220 44" width="${220 * k}" height="${44 * k}" aria-hidden="true"><path d="M14,8 H206 L198,22 L206,36 H14 L22,22Z" fill="#ffd166" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<path d="M24,10 L4,10 L12,22 L4,34 L24,34" fill="#ff7f9c" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M196,10 L216,10 L208,22 L216,34 L196,34" fill="#ff7f9c" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<path d="M14,8 H206 L198,22 L206,36 H14 L22,22Z" fill="#ffd166" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<text x="110" y="28.5" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}" font-family='ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif'>Happy New Year!</text></svg>`;
      banner.setAttribute("aria-label", "Happy New Year!");
      banner.style.cssText = "position:absolute;pointer-events:none;z-index:2;transform:translateX(-50%);";
    }
    if (banner.parentElement !== w) w.insertBefore(banner, cv ? cv.nextSibling : null);
    const bw = Math.min(220, geo.width * 0.52);
    banner.firstChild.setAttribute("width", bw); banner.firstChild.setAttribute("height", bw * 0.2);
    banner.style.left = (geo.left + geo.width * 0.5) + "px";
    banner.style.top = (geo.top + Math.max(6, geo.y0 * 0.5)) + "px";
  }

  // ---------- a tap on empty sky launches one ----------
  const BUSY = ".tap, [data-place], [data-speedway], [data-museum], [data-jump], [data-fav], a, button, input";
  document.addEventListener("click", (e) => {
    const t = e.target && e.target.closest ? e.target : e.target && e.target.parentElement;
    if (!t || !t.closest("#map") || t.closest(BUSY) || paused()) return;
    if (!geo && !setup()) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (x < 0 || x > r.width || y < 0 || y > geo.hills - 6) return;
    if (!forced && !inWindow(clock())) return;
    launch(x, Math.max(geo.y0, Math.min(y, geo.y1 + 10)), false, true);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { rockets.length = 0; sparks.length = 0; } });

  function start() { setup(); placeBanner(); autoT = setTimeout(tick, 900); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(start, 300)); else setTimeout(start, 300);
  window.TOWN_NYE = { on: true, launch: (x, y, big) => launch(x, y, big, false), finale, clock, geo: () => geo, busy: () => rockets.length + sparks.length, finaling: () => performance.now() < finaleUntil };
})();
