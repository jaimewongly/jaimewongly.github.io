// Cake Stacks win show: a big cake springs up from the bottom of the screen with a squash and stretch,
// a candle pops onto its top tier, a gust of wind blows it out, smoke puffs away, then a shower of bright
// outlined sprinkles; the big cake sinks back down as the win card comes.
// The smoke has three looks while Jaime picks one: add ?smoke=a, ?smoke=b or ?smoke=c to the address.
//   a: little round puffs that rise, grow and fade
//   b: three small curls that drift up and apart
//   c: one soft puff that pops over the wick, with a few tiny puffs
window.CAKE_WIN = (() => {
  "use strict";
  const O = "#7a4e32", NS = "http://www.w3.org/2000/svg", SMOKE = "#d6cfe2";
  const SPONGE = "#f9e3c4";
  const pick = (new URLSearchParams(location.search).get("smoke") || "a").toLowerCase();
  const LOOK = "abc".includes(pick) && pick.length === 1 ? pick : "a";
  const CARD_AT = 3500;                       // when the win card may come, in ms after the win
  let live = null;                            // the show on screen, if any

  // The tallest cake, big: like ART.cake(n, n) without its cherry, with the icing running edge to edge
  // inside the outline (the little cakes' icing is inset for their thicker line; at this size that left a gap).
  function bigCake(n, sw) {
    const FROST = window.ART.FROST, plateY = 35, top = 6, th = (plateY - top) / n;
    let s = `<ellipse cx="20" cy="${plateY + 0.6}" rx="16" ry="2.6" fill="#fffaf3" stroke="${O}" stroke-width="${sw}"/>`;
    for (let t = 0; t < n; t++) {
      const w = 28 - t * (16 / Math.max(1, n - 1)) * 0.9, y = plateY - (t + 1) * th, x = 20 - w / 2;
      const r = Math.min(2.4, th / 3), fh = Math.max(1.4, th * 0.38), f = v => v.toFixed(2);
      const box = `x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(th)}" rx="${f(r)}"`;
      s += `<rect ${box} fill="${SPONGE}"/>`;
      // the icing: the tier's own rounded top, cut straight across at the bottom of the band
      s += `<path d="M${f(x)} ${f(y + fh)} V${f(y + r)} a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(-r)} H${f(x + w - r)} a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)} V${f(y + fh)} Z" fill="${FROST[n]}"/>`;
      s += `<rect ${box} fill="none" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    }
    return s;
  }

  function sprinkles() {
    const cols = ["#ff6f91", "#ffc93c", "#4cc27a", "#5b9bf0", "#a47bf0", "#ff9a4d"];
    const box = document.createElement("div"); box.className = "sprinkles big";
    for (let s = 0; s < 110; s++) {
      const i = document.createElement("i");
      i.style.left = (Math.random() * 104 - 2) + "%";
      i.style.background = cols[s % cols.length];
      i.style.animationDuration = 2.2 + Math.random() * 1.6 + "s";
      i.style.animationDelay = Math.random() * 0.9 + "s";
      i.style.setProperty("--spin", (Math.random() * 720 - 360) + "deg");
      box.appendChild(i);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 5200);
    return box;
  }

  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
  const clamp = x => Math.max(0, Math.min(1, x));
  const out = x => 1 - Math.pow(1 - clamp(x), 2);                                   // ease out
  const back = x => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);       // a little overshoot

  // ---- the three smokes. Each takes the layer and the wick's spot, and returns draw(ms since the flame went out) ----
  const SMOKES = {
    // a: round puffs leave the wick one after another, rise with a small sway, grow, and fade
    a(g, wx, wy) {
      const puffs = [0, 1, 2, 3, 4, 5].map(j => ({ c: el("circle", { fill: SMOKE, stroke: O, "stroke-width": 2.4, opacity: 0 }, g),
        at: j * 150, side: j % 2 ? 1 : -1, rise: 215 - j * 22, big: 16 - j * 1.2 }));
      return ms => puffs.forEach(p => {
        const u = (ms - p.at) / 1150;
        if (u <= 0 || u >= 1) { p.c.setAttribute("opacity", 0); return; }
        const e = out(u);
        p.c.setAttribute("cx", (wx + p.side * Math.sin(u * 5) * 12 + 30 * e * e).toFixed(1));   // the gust carries them a little to the right
        p.c.setAttribute("cy", (wy - 6 - p.rise * e).toFixed(1));
        p.c.setAttribute("r", (4 + (p.big - 4) * out(u * 1.6)).toFixed(1));
        p.c.setAttribute("opacity", u > 0.62 ? ((1 - u) / 0.38).toFixed(2) : 1);
      });
    },
    // b: three short curls, drawn on as they leave the wick, drifting up and apart
    b(g, wx, wy) {
      const CURL = "M0 0 C-11 -8 -10 -27 4 -28 C14 -28 17 -16 9 -13";    // a small open hook, like a fern tip
      const curls = [{ dx: -44, at: 0, flip: -1, rise: 150 }, { dx: 6, at: 190, flip: 1, rise: 185 }, { dx: 54, at: 380, flip: 1, rise: 140 }].map(c => {
        c.g = el("g", { opacity: 0 }, g);
        c.o = el("path", { d: CURL, fill: "none", stroke: O, "stroke-width": 8.5, "stroke-linecap": "round", "stroke-linejoin": "round" }, c.g);
        c.i = el("path", { d: CURL, fill: "none", stroke: SMOKE, "stroke-width": 4.6, "stroke-linecap": "round", "stroke-linejoin": "round" }, c.g);
        c.len = c.i.getTotalLength(); return c; });
      return ms => curls.forEach(c => {
        const u = (ms - c.at) / 1300;
        if (u <= 0 || u >= 1) { c.g.setAttribute("opacity", 0); return; }
        const e = out(u), drawn = clamp(u / 0.3) * c.len;
        c.o.style.strokeDasharray = c.i.style.strokeDasharray = `${drawn.toFixed(1)} ${c.len + 20}`;
        c.g.setAttribute("transform", `translate(${(wx + c.dx * e).toFixed(1)} ${(wy - 4 - c.rise * e).toFixed(1)}) rotate(${(c.flip * 22 * e).toFixed(1)}) scale(${(c.flip * (1 + 0.45 * e)).toFixed(3)} ${(1 + 0.45 * e).toFixed(3)})`);
        c.g.setAttribute("opacity", u > 0.65 ? ((1 - u) / 0.35).toFixed(2) : 1);
      });
    },
    // c: one soft puff pops just over the wick (a rounded blob, no cloud bumps), floats up a short way
    //    and shrinks away, while a few tiny puffs scatter upward
    c(g, wx, wy) {
      const tiny = [[-46, -70, 8, 140], [40, -96, 9, 60], [-16, -150, 7, 260], [62, -44, 6.5, 200], [14, -190, 6, 380]].map(([dx, dy, r, at]) =>
        ({ c: el("circle", { fill: SMOKE, stroke: O, "stroke-width": 2.2, opacity: 0 }, g), dx, dy, r, at }));
      const puff = el("path", { d: "M-22 -18 C-22 -30 -10 -34 -2 -31 C6 -38 24 -32 22 -19 C24 -8 10 -4 0 -7 C-10 -3 -22 -7 -22 -18 Z",
        fill: SMOKE, stroke: O, "stroke-width": 2.6, "stroke-linejoin": "round", opacity: 0 }, g);
      return ms => {
        const u = ms / 1500;
        if (u <= 0 || u >= 1) puff.setAttribute("opacity", 0);
        else {
          const grow = u < 0.28 ? back(u / 0.28) : 1 + 0.12 * (u - 0.28), away = clamp((u - 0.6) / 0.4);
          const sc = 1.25 * grow * (1 - 0.35 * away);
          puff.setAttribute("stroke-width", (2.6 / sc).toFixed(2));
          puff.setAttribute("transform", `translate(${(wx + 10 * out(u)).toFixed(1)} ${(wy - 5 - 70 * out(u)).toFixed(1)}) scale(${sc.toFixed(3)})`);
          puff.setAttribute("opacity", (1 - away).toFixed(2));
        }
        tiny.forEach(p => {
          const v = (ms - p.at) / 1100;
          if (v <= 0 || v >= 1) { p.c.setAttribute("opacity", 0); return; }
          const e = out(v);
          p.c.setAttribute("cx", (wx + p.dx * e).toFixed(1)); p.c.setAttribute("cy", (wy - 14 + p.dy * e).toFixed(1));
          p.c.setAttribute("r", (p.r * (0.5 + 0.7 * out(v * 2))).toFixed(1));
          p.c.setAttribute("opacity", v > 0.6 ? ((1 - v) / 0.4).toFixed(2) : 1);
        });
      };
    }
  };

  function stop() {
    if (!live) return;
    cancelAnimationFrame(live.raf); live.fx.remove(); if (live.box) live.box.remove();
    live = null;
  }

  // n: the board's size (the big cake has that many tiers)
  function show(n) {
    stop();
    const W = Math.min(250, innerWidth * 0.66), H = innerHeight, cx = innerWidth / 2, base = H - 24;   // the plate's bottom
    const k = W / 40, topY = 6;                                                                        // one cake unit in px; the top tier's surface
    const fx = document.createElementNS(NS, "svg");
    fx.setAttribute("aria-hidden", "true");
    fx.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;z-index:5;pointer-events:none;overflow:visible";
    fx.innerHTML = `
      <g id="cw-smoke"></g>
      <g id="cw-spring"><g transform="translate(${cx - 20 * k} ${base - 37 * k}) scale(${k})">${bigCake(n, (2.6 / k).toFixed(3))}
        <g id="cw-cd" transform="translate(20 ${topY}) scale(0)">
          <rect x="-1.5" y="-9" width="3" height="9" rx=".8" fill="#ffb0c0"/>
          <path d="M-1.4 -6.6 L1.4 -8.1 M-1.4 -3.6 L1.4 -5.1 M-1.4 -.6 L1.4 -2.1" stroke="#fff" stroke-width=".7"/>
          <rect x="-1.5" y="-9" width="3" height="9" rx=".8" fill="none" stroke="${O}" stroke-width=".55"/>
          <path d="M0 -9 V-10.6" stroke="${O}" stroke-width=".5" stroke-linecap="round"/>
          <g id="cw-fl" transform="translate(0 -10.6)"><path d="M0 0 C-2.1 -1 -1.8 -3.8 0 -5.8 C1.8 -3.8 2.1 -1 0 0 Z" fill="#ffd36b" stroke="${O}" stroke-width=".55"/>
            <path d="M0 -.8 C-.9 -1.3 -.75 -2.5 0 -3.4 C.75 -2.5 .9 -1.3 0 -.8 Z" fill="#ff9f6b"/></g>
        </g></g></g>
      <g id="cw-wind" fill="none" stroke="${O}" stroke-width="2.8" stroke-linecap="round"></g>`;
    document.body.appendChild(fx);
    const q = id => fx.querySelector("#" + id);
    const spring = q("cw-spring"), cd = q("cw-cd"), fl = q("cw-fl"), wind = q("cw-wind");
    const wickX = cx, wickY = base - 37 * k + (topY - 10.6) * k;                    // the wick on screen
    const lines = [0, 1, 2].map(() => { const p = el("path", { d: "M-12 0 q3 -3.4 6 0 t6 0 t6 0 t6 0" }, wind); p.style.opacity = 0; return p; });
    const smoke = SMOKES[LOOK](q("cw-smoke"), wickX, wickY);
    const T = { up: 250, upDur: 700, candle: 1050, blow: 1500, out: 1880, smoke: 1900, sprink: 2350, sink: 3300 };
    const me = live = { fx, box: null, raf: 0 };
    const t0 = performance.now();
    let sprinkled = false;
    const step = now => {
      if (live !== me) return;
      const s = now - t0, drop = 40 * k + 40;
      // the spring up: waiting below the screen, stretched as it shoots up, a squash as it lands, a wobble to settle
      let ty = 0, sx = 1, sy = 1;
      const u = (s - T.up) / T.upDur;
      if (u < 0) ty = drop;
      else if (u < 0.45) { const e = out(u / 0.45); ty = drop * (1 - e) - 18 * e; sx = 0.82; sy = 1.22; }
      else if (u < 0.62) { const e = (u - 0.45) / 0.17; ty = -18 * (1 - e); sx = 0.82 + 0.4 * e; sy = 1.22 - 0.42 * e; }
      else if (u < 1) { const e = (u - 0.62) / 0.38, w = Math.sin(e * Math.PI * 2.2) * (1 - e); sx = 1 + 0.2 * w; sy = 1 - 0.2 * w; }
      const v = (s - T.sink) / 260; if (v > 0) ty = Math.pow(Math.min(1, v), 2) * (drop + 20);       // and sinks back down as the card comes
      spring.setAttribute("transform", `translate(${cx} ${(base + ty).toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-cx} ${-base})`);
      // the candle pops onto the top tier
      const pu = clamp((s - T.candle) / 300);
      cd.setAttribute("transform", `translate(20 ${topY}) scale(${pu > 0 ? back(pu).toFixed(3) : 0})`);
      // the flame flickers, leans hard away from the gust, then goes out
      let fs = 1, lean = Math.sin(s / 90) * 5;
      if (s > T.blow + 260) lean = 30;
      if (s > T.out) fs = Math.max(0, 1 - (s - T.out) / 140);
      fl.setAttribute("transform", `translate(0 -10.6) rotate(${lean.toFixed(1)}) scale(${(fs * (1 + Math.sin(s / 70) * 0.06)).toFixed(3)} ${fs.toFixed(3)})`);
      // the gust: wavy dashes rushing in from the left edge at flame height
      lines.forEach((p, j) => { const w = (s - T.blow - j * 70) / 460;
        if (w <= 0 || w >= 1) { p.style.opacity = 0; return; }
        p.style.opacity = w > 0.75 ? (1 - w) / 0.25 : 1;
        p.setAttribute("transform", `translate(${((wickX - 22) * out(w)).toFixed(1)} ${(wickY - 8 + (j - 1) * 10).toFixed(1)})`); });
      smoke(s - T.smoke);
      if (s >= T.sprink && !sprinkled) { sprinkled = true; me.box = sprinkles(); }
      if (s < 5400) me.raf = requestAnimationFrame(step); else { fx.remove(); if (live === me) live = null; }
    };
    me.raf = requestAnimationFrame(step);
  }

  return { show, stop, CARD_AT, LOOK };
})();
