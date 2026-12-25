// Spot of Tea: the win show. About ten seconds, the same length at every size, and a tap skips it after 1.2 s.
//   1 the two pictures merge into one tidy shop        2 a sparkle sweep: every item hops, the hanging cups swing
//   3 Rosie's ta-da with steam hearts                  4 tea for the friend: a long arc from her spout into their cup, and a sip
//   5 a parade of twelve cups, the whole way along the counter (the same at every size)
//   6 the kettle whistles three notes, the cake dome lifts, sugar cubes and tea leaves fall
// Everything the show leaves behind is put in place by final(), so a skip, reduced motion and "Admire it" all end the same.
//   TEA_WIN.play({ pics, wrapA, wrapB, pic, n, side, host, chip, done })   TEA_WIN.reset()   TEA_WIN.skip()
(function () {
  "use strict";
  const T = window.TEA_SCENE, R = window.TEA_ROSIE, { sparkle, cloud, leaf, icon, tube } = T.art;
  const NS = "http://www.w3.org/2000/svg";
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let anims = [], timers = [], temps = [], cur = null, onKey = null;
  const el = (parent, html) => { const g = document.createElementNS(NS, "g"); g.innerHTML = html; parent.appendChild(g); return g; };
  const tmp = (parent, html) => { const g = el(parent, html); temps.push(g); return g; };
  const A = (node, frames, opt) => { if (!node) return null; const a = node.animate(frames, Object.assign({ fill: "both", easing: "ease-in-out" }, opt)); anims.push(a); return a; };
  const at = (ms, fn) => timers.push(setTimeout(() => { try { fn(); } catch (e) { console.warn("win show", e); } }, ms));
  const box = (n) => { n.style.transformBox = "fill-box"; return n; };

  const CUPS = 12, CUPS_Y = 148, cupX = (i) => 16 + (i * 334) / (CUPS - 1);   // from one end of the counter to the other
  // the parade stands on the counter, behind the friend at the table
  const paradeHost = (svg) => { let p = svg.querySelector(".parade"); if (!p) { p = document.createElementNS(NS, "g"); p.setAttribute("class", "parade"); const f = svg.querySelector(".friend"); f.parentNode.insertBefore(p, f); } return p; };
  const paradeCup = (x, full) => `<g transform="translate(${x.toFixed(1)} ${CUPS_Y}) scale(.4)">${R.cupInner({ steam: full, tea: full })}</g>`;
  const rosieSvg = (pose) => R.pot(pose).replace("<svg ", `<svg x="${T.ROSIE.x}" y="${T.ROSIE.y}" width="${T.ROSIE.w}" height="${T.ROSIE.h}" overflow="visible" `);
  const fullCup = () => `<g transform="translate(220 213)"><g transform="scale(.7)">${R.cupInner({ steam: true, tea: true })}</g></g>`;

  // how far the top (or left) picture travels to land on the other one
  function shift(o) {
    const a = o.wrapA.getBoundingClientRect(), b = o.wrapB.getBoundingClientRect();
    return o.side ? { x: b.left - a.left, y: 0 } : { x: 0, y: b.top - a.top };
  }

  // the picture the show leaves behind
  function final() {
    const o = cur; if (!o) return;
    timers.forEach(clearTimeout); timers = [];
    anims.forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } }); anims = [];
    temps.forEach((n) => n.remove()); temps = [];
    o.host.innerHTML = "";
    o.pics.classList.add("merged");   // the first picture steps out of the layout, so the tidy shop sits in the middle
    const svg = o.pic.querySelector("svg.scene"), fx = svg.querySelector(".fx");
    svg.querySelectorAll(".ring").forEach((n) => n.remove());   // the tidy shop is shown clean
    svg.querySelector(".rosie").innerHTML = rosieSvg("tada");
    const cup = svg.querySelector('.it[data-id="teacup"]'); if (cup) cup.innerHTML = fullCup();
    paradeHost(svg).innerHTML = Array.from({ length: CUPS }, (_, i) => paradeCup(cupX(i), true)).join("");
  }
  function finish(skipped) {
    const o = cur; if (!o || o.over) return;
    o.over = true; final();
    o.host.classList.remove("catch"); o.chip.hidden = true;
    if (onKey) { document.removeEventListener("keydown", onKey, true); onKey = null; }
    o.done(!!skipped);
  }
  function reset() {
    timers.forEach(clearTimeout); timers = []; anims.forEach((a) => { try { a.cancel(); } catch (e) { /* gone */ } }); anims = []; temps.forEach((n) => n.remove()); temps = [];
    if (onKey) { document.removeEventListener("keydown", onKey, true); onKey = null; }
    if (cur) { cur.pics.classList.remove("merged"); cur.host.innerHTML = ""; cur.host.hidden = true; cur.host.classList.remove("catch"); cur.chip.hidden = true; }
    cur = null;
  }

  function confetti(host, t0) {
    const w = host.clientWidth || window.innerWidth, h = host.clientHeight || window.innerHeight;
    const cube = `<svg viewBox="-9 -9 18 18"><rect x="-6" y="-6" width="12" height="12" rx="2.4" fill="#fff" stroke="#7a4e32" stroke-width="1.8"/></svg>`;
    const lf = (c) => `<svg viewBox="-9 -9 18 18">${leaf(0, 0, 1.15, 0, c)}</svg>`;
    for (let i = 0; i < 30; i++) {
      const b = document.createElement("div"); b.className = "bit";
      b.innerHTML = i % 3 === 0 ? cube : lf(i % 3 === 1 ? "#a9d18c" : "#7cc46a");
      const x = ((i * 37 + 11) % 100) / 100 * (w - 20) + 2, drift = ((i * 53) % 60) - 30, dur = 1500 + ((i * 71) % 700), delay = t0 + ((i * 97) % 700);
      b.style.left = x + "px"; host.appendChild(b);
      A(b, [{ transform: "translate(0,0) rotate(0deg)" }, { transform: `translate(${drift}px, ${h + 60}px) rotate(${(i % 2 ? 1 : -1) * (200 + (i * 31) % 240)}deg)` }], { duration: dur, delay, easing: "ease-in" });
    }
  }

  function play(o) {
    reset();
    cur = o; o.d = shift(o); o.over = false;
    const S = window.SND, svg = o.pic.querySelector("svg.scene"), fx = svg.querySelector(".fx"), d = o.d;
    o.host.hidden = false; o.host.innerHTML = "";
    if (reduced()) { S.winTune(0); at(500, () => { S.done(0); finish(false); }); return; }

    // tap to skip, after a 1.2 s grace so the last tap of the puzzle can never skip the show
    at(1200, () => {
      o.host.classList.add("catch"); o.chip.hidden = false;
      // on the click, not the press: the card lands under the finger, and the same tap must never press one of its buttons
      o.host.addEventListener("click", (e) => { e.preventDefault(); S.hush(); finish(true); }, { once: true });
      onKey = (e) => { if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); S.hush(); finish(true); } };
      document.addEventListener("keydown", onKey, true);
    });
    S.winTune(0.05);

    // 1. the pictures merge
    A(o.wrapA, [{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${d.x}px, ${d.y}px)`, opacity: 1, offset: 0.75 }, { transform: `translate(${d.x}px, ${d.y}px)`, opacity: 0 }], { duration: 800, delay: 350 });
    A(o.wrapB, [{ transform: "translate(0,0)" }, { transform: `translate(${-d.x / 2}px, ${-d.y / 2}px)` }], { duration: 550, delay: 1150 });

    svg.querySelectorAll(".ring").forEach((n) => A(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 450, delay: 1250 }));

    // 2. the sparkle sweep: every item hops as it passes, the hanging cups swing
    const SW0 = 1750, SWD = 1250;
    at(SW0, () => {
      S.sweep(0, SWD / 1000);
      const sw = tmp(fx, sparkle(0, 44, 9) + sparkle(-10, 110, 7, "#fff0b8") + sparkle(4, 172, 10) + sparkle(-8, 232, 7, "#ffb0c0"));
      A(sw, [{ transform: "translateX(-20px)" }, { transform: `translateX(${T.W + 24}px)` }], { duration: SWD, easing: "linear" });
    });
    svg.querySelectorAll(".it").forEach((g) => {
      let b; try { b = g.getBBox(); } catch (e) { return; }
      if (!b.width) return;
      const t = SW0 + ((b.x + b.width / 2) / T.W) * SWD, id = g.dataset.id || "";
      if (/^rail/.test(id)) { box(g).style.transformOrigin = "50% 0%"; A(g, [{ transform: "rotate(0deg)" }, { transform: "rotate(13deg)" }, { transform: "rotate(-10deg)" }, { transform: "rotate(6deg)" }, { transform: "rotate(0deg)" }], { duration: 1100, delay: t }); }
      else A(g, [{ transform: "translateY(0)" }, { transform: "translateY(-7px)" }, { transform: "translateY(0)" }], { duration: 300, delay: t });
    });

    // 3. Rosie's ta-da, with steam hearts
    const rosie = svg.querySelector(".rosie"), friend = svg.querySelector(".friend");
    box(rosie).style.transformOrigin = "50% 100%"; box(friend).style.transformOrigin = "50% 100%";
    at(3150, () => {
      S.tada(0); rosie.innerHTML = rosieSvg("tada");
      A(rosie, [{ transform: "translateY(0)" }, { transform: "translateY(-9px)" }, { transform: "translateY(0)" }, { transform: "translateY(-5px)" }, { transform: "translateY(0)" }], { duration: 800 });
      [[150, 84, 0], [190, 44, 160], [232, 80, 320]].forEach(([x, y, dl]) => {
        const h = tmp(fx, icon("heart", x, y, 15));
        A(h, [{ transform: "translateY(6px) scale(.5)", opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: "translateY(-28px) scale(1)", opacity: 0 }], { duration: 1000, delay: dl, easing: "ease-out" });
        box(h).style.transformOrigin = "50% 50%";
      });
    });

    // 4. tea for the friend: Rosie tips, a long arc of tea lands in their cup, they wiggle and take a sip
    at(4300, () => {
      rosie.innerHTML = rosieSvg("idle");
      A(rosie, [{ transform: "rotate(0deg)" }, { transform: "rotate(-17deg)", offset: 0.16 }, { transform: "rotate(-17deg)", offset: 0.8 }, { transform: "rotate(0deg)" }], { duration: 1900 });
    });
    at(4600, () => {
      S.pour(0, 1.25);
      const dpath = "M122,104 C96,-20 228,-6 220,202", L = 420;
      const arc = tmp(fx, `<path d="${dpath}" fill="none" stroke="#7a4e32" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="${L} ${L}"/><path d="${dpath}" fill="none" stroke="#c98a4b" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${L} ${L}"/>`);
      arc.querySelectorAll("path").forEach((p) => A(p, [{ strokeDashoffset: L }, { strokeDashoffset: 0, offset: 0.36 }, { strokeDashoffset: 0, offset: 0.68 }, { strokeDashoffset: -L }], { duration: 1500, easing: "linear" }));
    });
    const cup = svg.querySelector('.it[data-id="teacup"]');
    at(5250, () => { if (cup) cup.innerHTML = fullCup(); });
    at(6250, () => {
      S.sip(0.25);
      A(friend, [{ transform: "rotate(0deg)" }, { transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }, { transform: "rotate(-4deg)" }, { transform: "rotate(0deg)" }], { duration: 850 });
      A(cup, [{ transform: "translate(0,0) rotate(0deg)" }, { transform: "translate(52px,-20px) rotate(24deg)", offset: 0.45 }, { transform: "translate(52px,-20px) rotate(24deg)", offset: 0.62 }, { transform: "translate(0,0) rotate(0deg)" }], { duration: 950 });
    });

    // 5. the parade: twelve cups slide in along the whole counter and fill, always in the same 1.7 s
    at(7150, () => {
      const par = paradeHost(svg); par.innerHTML = ""; temps.push(par);
      for (let i = 0; i < CUPS; i++) {
        const x = cupX(i), step = 1100 / CUPS, g = el(par, paradeCup(x, false));
        A(g, [{ transform: `translateX(${-x - 30}px)` }, { transform: "translateX(0)" }], { duration: 520, delay: i * step, easing: "ease-out" });
        at(i * step + 560, () => { g.innerHTML = paradeCup(x, true); A(g, [{ transform: "translateY(0)" }, { transform: "translateY(-4px)" }, { transform: "translateY(0)" }], { duration: 220 }); });
        if (i % 2 === 0) S.cup(i / 2, (i * step + 560) / 1000);
      }
    });

    // 6. the finale: the kettle whistles three notes, the cake dome lifts, sugar cubes and tea leaves fall
    const kettle = svg.querySelector('.it[data-id="kettle"]'), glass = svg.querySelector('.it[data-id="dome"] .glass'), cake = svg.querySelector('.it[data-id="dome"] .cake');
    at(8750, () => {
      S.whistle(0);
      if (kettle) {
        const b = kettle.getBBox(), kx = b.x + b.width / 2;
        A(kettle, [{ transform: "translateY(0)" }, { transform: "translateY(-5px)" }, { transform: "translateY(0)" }, { transform: "translateY(-5px)" }, { transform: "translateY(0)" }, { transform: "translateY(-8px)" }, { transform: "translateY(0)" }], { duration: 1000 });
        [0, 280, 560].forEach((dl, i) => { const p = tmp(fx, cloud(kx, b.y - 4, 0.42 + i * 0.1, 1.5)); box(p).style.transformOrigin = "50% 50%"; A(p, [{ transform: "translateY(4px) scale(.4)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "translateY(-22px) scale(1)", opacity: 0 }], { duration: 620, delay: dl, easing: "ease-out" }); });
      }
      if (glass) A(glass, [{ transform: "translateY(0)" }, { transform: "translateY(-17px)", offset: 0.3 }, { transform: "translateY(-17px)", offset: 0.75 }, { transform: "translateY(0)" }], { duration: 1150 });
      if (cake) A(cake, [{ transform: "translateY(0)" }, { transform: "translateY(-6px)", offset: 0.35 }, { transform: "translateY(0)", offset: 0.5 }, { transform: "translateY(-6px)", offset: 0.65 }, { transform: "translateY(0)", offset: 0.8 }, { transform: "translateY(0)" }], { duration: 1150 });
      svg.querySelectorAll('.it[data-id^="rail"], .it[data-id^="bloom"]').forEach((g, i) => { box(g).style.transformOrigin = "50% 0%"; A(g, [{ transform: "rotate(0deg)" }, { transform: "rotate(-11deg)" }, { transform: "rotate(9deg)" }, { transform: "rotate(0deg)" }], { duration: 900, delay: i * 70 }); });
    });
    confetti(o.host, 8300);
    at(9600, () => { rosie.innerHTML = rosieSvg("tada"); A(rosie, [{ transform: "translateY(0)" }, { transform: "translateY(-8px)" }, { transform: "translateY(0)" }], { duration: 380 }); S.done(0.1); });
    at(10100, () => finish(false));
  }

  window.TEA_WIN = { play, reset, skip: () => finish(true), get playing() { return !!cur && !cur.over; } };
})();
