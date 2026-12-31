/* Carrot Patch win surprise: "two bits!" (Jaime's pick from the win mock-ups, 2026-12-23).
 * It plays along with the harvest (the carrot tops still sprout over the reel). The moles sleep through the
 * hoedown with their noses twitching on the jug's beats; on the tune's last two notes ("two bits!") two of
 * them pop straight up in tiny straw hats, one per note, then drop back asleep at once and the hats flutter
 * down onto their heads. Daisy jigs beside the patch, freezes with a paw to her lips ("shh!"), then relaxes.
 * Everything is timed from the moment the win sound starts, so a tap that brings the card early changes nothing.
 *   TwoBits.start({ cells, mole, cols, board, ribbon, zzz(i, late), snore(), buzz(kind) })   TwoBits.stop()
 * buzz (haptics, iPhone app) is called on the frame the two moles drop back down, and again as the hats land.
 */
(function () {
  "use strict";
  const O = "#7a4e32";
  const A = window.ART, M = window.MASCOTS;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const easeIn = (k) => k * k * k;
  const easeIO = (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const back = (k, s = 1.70158) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
  const ring = (t, t0, freq = 5, damp = 6) => t < t0 ? 0 : Math.exp(-damp * (t - t0)) * Math.cos((t - t0) * freq * 2 * Math.PI);
  const squash = (t, t0, amt = 0.2, freq = 4.5, damp = 7) => { const r = ring(t, t0, freq, damp) * amt; return [1 + r, 1 - r]; };
  const pulse = (t, at, len = 0.16) => { const k = (t - at) / len; return k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0; };

  // Harvest Hoedown (js/winsound.js): one step is 0.11 s. The reel runs steps 0-11, "shave and a haircut" 12-18,
  // "two" is step 22 and "bits" step 24.
  const E = 0.11, st = (p) => p * E;
  const T_TWO = st(22), T_BITS = st(24), T_DROP = T_BITS + 0.95, T_PHEW = T_DROP + 0.75, T_END = T_PHEW + 1.3;
  const JUG = [0, 2, 4, 6, 8, 10, 12, 16];          // the jug's beats: every nose twitches on them
  const SHAVE = [12, 14, 15, 16, 18];
  const RISE = 21;                                   // how far a head comes up, in mole units (a mole is 40 across)
  const C = { mole: "#b6a1b8", muzzle: "#e6dae6", soil: "#d9b48c", pink: "#ffb8c8", blush: "#ffb0c0", nose: "#ff7f9c" };
  const NOSE = (() => { let d = ""; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 2.1 : 3.9; d += (k ? "L" : "M") + (20 + rr * Math.cos(a)).toFixed(2) + " " + (21.4 + rr * Math.sin(a)).toFixed(2); } return d + "Z"; })();

  // a tiny straw hat with Daisy's red band; (x, y) = the middle of the brim, in mole units
  const hat = (x, y, rot = 0) => `<g class="m-hat" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)})" stroke="${O}" stroke-width="1.7" stroke-linejoin="round"><ellipse cx="0" cy="0" rx="12" ry="3.3" fill="#f6d77e"/><path d="M-6.8 -0.6 C-6.8 -9.5 6.8 -9.5 6.8 -0.6 C3 0.9 -3 0.9 -6.8 -0.6Z" fill="#f6d77e"/><path d="M-6.7 -2.6 C-3 -1.2 3 -1.2 6.7 -2.6 L6.8 -0.6 C3 0.9 -3 0.9 -6.8 -0.6Z" fill="#e8504f" stroke-width="1.3"/></g>`;
  // a mole popped straight up out of its hole: the game's own mole, stretched tall, eyes open, singing its note
  function popped(r, sing, lookX) {
    const y = (v) => (v - r).toFixed(2);
    return `<g stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
   <path d="M5.5 34 V${y(34)} C4.5 ${y(20)} 10.5 ${y(8.5)} 20 ${y(8.5)} C29.5 ${y(8.5)} 35.5 ${y(20)} 34.5 ${y(34)} V34 Z" fill="${C.mole}"/>
   <path d="M12 ${y(34)} C11.5 ${y(27)} 15 ${y(23.5)} 20 ${y(23.5)} C25 ${y(23.5)} 28.5 ${y(27)} 28 ${y(34)} Z" fill="${C.muzzle}" stroke="none"/>
   <path d="M2.5 35.5 C6 31.5 34 31.5 37.5 35.5 C37.5 38.2 2.5 38.2 2.5 35.5 Z" fill="${C.soil}"/>
   <path d="M9.5 33.6 C9.5 30.6 15 30.6 15 33.6 C15 35 9.5 35 9.5 33.6 Z M25 33.6 C25 30.6 30.5 30.6 30.5 33.6 C30.5 35 25 35 25 33.6 Z" fill="${C.pink}" stroke-width="1.8"/></g>
   <g transform="translate(0 ${(-r).toFixed(2)})"><ellipse cx="10" cy="23.6" rx="3" ry="2.1" fill="${C.blush}"/><ellipse cx="30" cy="23.6" rx="3" ry="2.1" fill="${C.blush}"/>
   <ellipse cx="${14.6 + lookX}" cy="17.6" rx="1.7" ry="2.5" fill="${O}"/><ellipse cx="${25.4 + lookX}" cy="17.6" rx="1.7" ry="2.5" fill="${O}"/>
   ${sing > 0.15 ? `<ellipse cx="20" cy="29.4" rx="${(1.6 + sing * 1.3).toFixed(2)}" ry="${(1.2 + sing * 2.2).toFixed(2)}" fill="#e8687f" stroke="${O}" stroke-width="1.4"/>` : `<path d="M17.4 28.2 C18.8 30.4 21.2 30.4 22.6 28.2" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>`}
   <path d="${NOSE}" fill="${C.nose}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/></g>`;
  }
  // by night (js/night.js) the two that pop up are little ghosts in witch's hats: the same moves, other art
  const N = () => window.NIGHT && NIGHT.on() ? NIGHT : null;
  const popArt = (r, sing, look) => (N() ? N().popped(r, sing, look) : popped(r, sing, look));
  const hatArt = (x, y, rot) => (N() ? N().hat(x, y, rot) : hat(x, y, rot));
  function riseAt(t, at) {                           // up with a spring on its note; both drop together
    if (t < at) return 0;
    if (t >= T_DROP) return RISE * (1 - easeIn(clamp((t - T_DROP) / 0.13)));
    const u = t - at; return RISE * (1 - Math.exp(-u * 16) * Math.cos(u * 26));
  }

  // ---- Daisy, from the game's mascot sheet: 80 px wide, standing where the card's top edge will be ----
  const DS = 0.4, DW = 200 * DS, DH = 290 * DS, FEET = 236;       // her feet are at y = 236 in mascot units
  let daisyArt = null;
  function daisySvg() {
    if (daisyArt) return daisyArt;
    const strip = (svg) => svg.replace(/^\s*<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace('<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>', "");
    const VB = "0 -40 200 290", bunny = Object.assign({}, M.A.bunny, { over: null });
    const dance = strip(M.build(bunny, "tada", { mood: "happy", vb: VB }));
    // frozen: worried brows, and her left paw up at her lips (the raised arm is swapped for one that reaches her mouth)
    const shh = strip(M.build(bunny, "tada", { mood: "worried", vb: VB, hooks: { arm: "tb-xarm" } })) +
      `<path d="M70,176 C74,156 84,140 97,131" fill="none" stroke="${O}" stroke-width="26" stroke-linecap="round"/><path d="M70,176 C74,156 84,140 97,131" fill="none" stroke="${M.A.bunny.fur}" stroke-width="16" stroke-linecap="round"/><circle cx="97" cy="131" r="6.2" fill="#fffaf3"/>`;
    daisyArt = `<svg viewBox="${VB}" aria-hidden="true"><ellipse cx="100" cy="238" rx="55" ry="10" fill="#5a4636" opacity=".12"/>` +
      `<g class="tb-pose"><g class="tb-dance">${dance}</g><g class="tb-fz" style="display:none">${shh}</g></g>` +
      `<g class="tb-shh" style="display:none"><path d="M-12 12 L-22 22 L-2 14Z" fill="#fffaf3" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><rect x="-18" y="-15" width="56" height="29" rx="13" fill="#fffaf3" stroke="${O}" stroke-width="2.5"/><path d="M-10.5 12.6 L-4 12.8" stroke="#fffaf3" stroke-width="3.4"/>` +
      `<text x="10" y="5.5" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="16" fill="${O}">shh!</text></g></svg>`;
    return daisyArt;
  }

  let run = null;
  function stop() {
    if (!run) return;
    cancelAnimationFrame(run.raf);
    clearTimeout(run.leave);
    window.removeEventListener("resize", run.place);
    run.duo.forEach((d) => d.pop && d.pop.remove());
    if (run.daisy) run.daisy.remove();
    run = null;
  }

  function start(o) {
    stop();
    const moles = [];
    for (let i = 0; i < o.cells.length; i++) if (o.mole[i]) {
      const svg = o.cells[i].querySelector(".t svg"), nose = svg && svg.querySelector(".m-nose");
      if (svg) moles.push({ i, cell: o.cells[i], svg, nose, tw: 0 });
    }
    const r = run = { o, moles, duo: [], t0: performance.now(), raf: 0, picked: false, zzz: [false, false], snored: false, dropped: false, hatted: false, daisy: null, leave: 0 };

    // Daisy stands at the left, her feet where the top edge of the win card will be (not on very short screens)
    if (window.innerHeight >= 500 && M) {
      const d = r.daisy = document.createElement("div");
      d.className = "tb-daisy";
      d.setAttribute("aria-hidden", "true");
      d.innerHTML = daisySvg();
      r.pose = d.querySelector(".tb-pose"); r.dance = d.querySelector(".tb-dance"); r.fz = d.querySelector(".tb-fz"); r.shh = d.querySelector(".tb-shh");
      r.place = () => {
        const rib = o.ribbon, cs = getComputedStyle(rib);
        const left = (window.innerWidth - rib.offsetWidth) / 2;
        d.style.left = Math.round(left + 14) + "px";
        d.style.bottom = Math.round((parseFloat(cs.bottom) || 10) + rib.offsetHeight - 4) + "px";
      };
      r.place();
      window.addEventListener("resize", r.place);
      document.body.appendChild(d);
    } else r.place = () => {};
    r.raf = requestAnimationFrame(frame);
  }

  // the two that pop up: side by side in one row if any are, else the two nearest each other; in plain view
  // (on screen, above the card, clear of Daisy) and with room over their heads
  function pickDuo(r) {
    const o = r.o, cols = o.cols, rib = o.ribbon;
    const ribTop = window.innerHeight - (parseFloat(getComputedStyle(rib).bottom) || 10) - rib.offsetHeight;
    const dz = r.daisy ? r.daisy.getBoundingClientRect() : null;
    const wrap = o.board.parentElement.getBoundingClientRect();
    const cost = r.moles.map((m) => {
      const b = m.cell.getBoundingClientRect(), row = (m.i / cols) | 0;
      let c = 0;
      if (b.bottom > Math.min(ribTop, wrap.bottom) + 2 || b.top - b.height * 0.7 < Math.max(0, wrap.top) || b.left < 0 || b.right > window.innerWidth) c += 1000;
      if (dz && b.left < dz.right - 8 && b.right > dz.left + 8 && b.bottom > dz.top + 8 && b.top < dz.bottom) c += 1000;
      if (row === 0) c += 400;
      return c - row * 0.05;
    });
    let best = null, bestC = Infinity;
    for (let a = 0; a < r.moles.length; a++) for (let b = a + 1; b < r.moles.length; b++) {
      const ia = r.moles[a].i, ib = r.moles[b].i;
      const dr = ((ia / cols) | 0) - ((ib / cols) | 0), dc = (ia % cols) - (ib % cols);
      const c = cost[a] + cost[b] + (dr === 0 && Math.abs(dc) === 1 ? 0 : Math.hypot(dr, dc) * 10 + (dr ? 6 : 0));
      if (c < bestC) { bestC = c; best = [a, b]; }
    }
    if (!best) return;
    const two = best.map((k) => r.moles[k]).sort((p, q) => (p.i % cols) - (q.i % cols) || p.i - q.i);
    two.forEach((m, d) => {
      const cb = m.cell.getBoundingClientRect(), sb = m.svg.getBoundingClientRect();
      const pop = document.createElement("span");
      pop.className = "tb-pop";
      pop.setAttribute("aria-hidden", "true");
      pop.style.cssText = `left:${(sb.left - cb.left).toFixed(1)}px;top:${(sb.top - cb.top).toFixed(1)}px;width:${sb.width.toFixed(1)}px;height:${sb.height.toFixed(1)}px`;
      pop.innerHTML = `<svg viewBox="0 0 40 40"></svg>`;
      m.cell.appendChild(pop);
      r.duo.push({ m, d, pop, g: pop.firstChild, at: d === 0 ? T_TWO : T_BITS, up: false, hatOn: false });
    });
  }

  function frame(now) {
    const r = run;
    if (!r) return;
    const t = (now - r.t0) / 1000;

    // asleep: every nose twitches on the jug's beats
    let tw = 0;
    if (t < T_DROP) for (const p of JUG) tw = Math.max(tw, pulse(t, st(p), 0.15));
    r.moles.forEach((m, k) => {
      if (!m.nose || (tw === 0 && m.tw === 0)) return;
      m.tw = tw;
      if (tw === 0) m.nose.removeAttribute("transform");
      else m.nose.setAttribute("transform", `translate(20 21.4) scale(${(1 + 0.45 * tw).toFixed(3)}) rotate(${(tw * 18 * (k % 2 ? 1 : -1)).toFixed(1)}) translate(-20 -21.4)`);
    });

    if (!r.picked && t >= T_TWO - 0.12) { r.picked = true; pickDuo(r); }
    // both moles drop back down at once: one light tap
    if (!r.dropped && t >= T_DROP && r.duo.length) { r.dropped = true; if (r.o.buzz) r.o.buzz("light"); if (r.o.thud) r.o.thud("drop"); }
    for (const q of r.duo) {
      const rise = riseAt(t, q.at);
      if (rise > 0.3) {
        if (!q.up) { q.up = true; q.m.svg.style.visibility = "hidden"; }
        const sing = q.d === 0 ? pulse(t, T_TWO, 0.22) : pulse(t, T_BITS, 0.6);
        const look = t > T_BITS + 0.25 && t < T_DROP ? (q.d === 0 ? 0.9 : -0.9) : 0;
        q.g.innerHTML = popArt(rise, sing, look) + hatArt(20, 8.6 - rise, q.d === 0 ? -6 : 6);
      } else if (q.up || t >= T_DROP) {
        if (q.up) { q.up = false; q.m.svg.style.visibility = ""; }
        if (q.hatOn) continue;
        // the hat hangs in the air a moment, then flutters down onto the sleeping head, and stays there
        const u = t - T_DROP - 0.13, k = clamp((u - 0.12) / 0.62), sway = Math.sin(k * Math.PI * 2.5) * (1 - k);
        if (k >= 1) {
          q.hatOn = true; q.pop.remove(); q.pop = null;
          if (!r.hatted) { r.hatted = true; if (r.o.buzz) r.o.buzz("light"); if (r.o.thud) r.o.thud("hat"); }   // the hats land on their heads (both on this frame: one tap)
          q.m.svg.insertAdjacentHTML("beforeend", hatArt(20, 9.9, q.d === 0 ? -6 : 6));
        } else q.g.innerHTML = hatArt(20 + sway * 5, lerp(8.6 - RISE, 9.9, easeIO(k)), (q.d === 0 ? -6 : 6) + sway * 22);
      }
      // and they are snoring again
      if (!r.zzz[q.d] && t >= T_DROP + 0.75 + q.d * 0.14) { r.zzz[q.d] = true; r.o.zzz(q.m.i); }
    }
    if (!r.snored && r.duo.length && t >= T_DROP + 0.75) { r.snored = true; r.o.snore(); }

    if (r.daisy) daisy(r, t);
    if (t < T_END) r.raf = requestAnimationFrame(frame);
    else finish(r);
  }

  function daisy(r, t) {
    let hop = 0, rot = 0, sx = 1, sy = 1, frozen = false;
    if (t < st(12)) {                                  // the reel: a jig, a hop on every jug beat
      const k = t / (2 * E);
      hop = Math.abs(Math.sin(k * Math.PI)) * 9; rot = Math.sin(k * Math.PI) * 7;
    } else if (t < T_TWO + 0.07) {                     // "shave and a haircut": five stomps, then she waits for it
      let sq = 0; SHAVE.forEach((p) => { hop = Math.max(hop, pulse(t, st(p), 0.11) * 12); sq += ring(t, st(p) + 0.11, 6, 14) * 0.06; });
      const wait = seg(t, st(19), st(21));
      rot = -4 * wait; sx = 1 + sq; sy = 1 - sq + 0.03 * wait;
    } else if (t < T_PHEW) {                           // frozen stiff, a little startled jump at the first pop
      const q = squash(t, T_TWO + 0.07, 0.1, 7, 12);
      sx = q[1]; sy = q[0]; frozen = true;
    } else { const q = squash(t, T_PHEW, 0.08, 3, 6); sx = q[0]; sy = q[1]; }   // phew
    const inn = back(seg(t, 0, 0.22), 2);              // she hops in as the tune starts
    r.pose.setAttribute("transform", `translate(100 ${(FEET - hop / DS).toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(sx * inn).toFixed(4)} ${(sy * inn).toFixed(4)}) translate(-100 ${-FEET})`);
    if (frozen !== r.frozen) { r.frozen = frozen; r.dance.style.display = frozen ? "none" : ""; r.fz.style.display = frozen ? "" : "none"; }
    const k = seg(t, T_TWO + 0.12, T_TWO + 0.3), out = seg(t, T_PHEW - 0.12, T_PHEW);
    if (k <= 0 || out >= 1) r.shh.style.display = "none";
    else { r.shh.style.display = ""; r.shh.setAttribute("transform", `translate(210 51) scale(${(2.5 * back(k, 2.4) * (1 - out)).toFixed(3)})`); }
  }

  // the show is over: Daisy stays, unless she is standing in front of the patch (small screens, big patches),
  // where she ducks down behind the card so every square can be seen again
  function finish(r) {
    if (!r.daisy) return;
    r.pose.setAttribute("transform", "");
    const d = r.daisy.getBoundingClientRect(), b = r.o.board.getBoundingClientRect();
    if (d.top + 14 < b.bottom && d.right - 10 > b.left) {
      r.daisy.classList.add("tb-duck");
      r.leave = setTimeout(() => { if (run === r && r.daisy) { r.daisy.remove(); r.daisy = null; } }, 520);
    }
  }

  window.TwoBits = { start, stop, T_END, hat: hatArt };
})();
