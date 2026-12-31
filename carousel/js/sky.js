// The fairground sky behind the game (Jaime's pick, 2026-12-30): a sky-blue wall and a grass-green ground strip
// (css/style.css), with cream clouds, a string of bunting and a crowd of balloons in the open sky. They are placed from the real layout, so they only ever fill the open sky between the board, the buttons and
// the words, never over them; they are placed again whenever the layout changes. Flat colour, house-brown outline.
// Balloons bob a little on their strings (nothing moves with reduced motion: the house rule in style.css).
(() => {
  "use strict";
  const O = "#7a4e32", NS = "http://www.w3.org/2000/svg";
  const app = document.getElementById("app");
  if (!app) return;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "sky");
  svg.setAttribute("aria-hidden", "true");
  app.insertBefore(svg, app.firstChild);

  // balloon colours: the carousel's own, a step bolder, plus pink and lilac (a deeper blue so it shows on the sky)
  const COLS = [["#ff8a72", "#ffc4b6"], ["#ffd04a", "#fff0b0"], ["#6fd486", "#c8f2d0"], ["#5ea8ea", "#c6e2fa"], ["#ff9fc4", "#ffd8e8"], ["#b49cf0", "#e2d8fc"]];
  const FLAGS = ["#ff8a72", "#ffd04a", "#5ea8ea", "#6fd486", "#ff9fc4"];
  const rng = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

  // one balloon, its knot at 0,0 above a wavy string down to 0,len; returns svg text
  function balloon(r, c, sx = 0, len = r * 2.6) {
    const [fill, hi] = COLS[c % COLS.length], ry = r * 1.2, cy = -ry - 1;
    const str = `<path d="M0 1q${-r * .35 + sx * .3} ${len * .3} ${sx * .5} ${len * .55}q${r * .35 + sx * .2} ${len * .25} ${sx} ${len * .45}" fill="none" stroke="${O}" stroke-width="1.2" stroke-opacity=".6"/>`;
    return str + `<ellipse cx="0" cy="${cy.toFixed(1)}" rx="${r}" ry="${ry.toFixed(1)}" fill="${fill}" stroke="${O}" stroke-width="1.6"/>` +
      `<path d="M-2.4 2.2h4.8l-2.4-3.4z" fill="${fill}" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>` +
      `<ellipse cx="${(-r * .38).toFixed(1)}" cy="${(cy - ry * .38).toFixed(1)}" rx="${(r * .22).toFixed(1)}" ry="${(ry * .3).toFixed(1)}" fill="${hi}" transform="rotate(-24 ${(-r * .38).toFixed(1)} ${(cy - ry * .38).toFixed(1)})"/>`;
  }
  // a bunch of three tied together: the strings meet below; returns [svg, width, height above the tie]
  function bunch(r, c) {
    const parts = [[-r * 1.05, -r * 2.2, c, -8], [r * 1.05, -r * 2.0, c + 1, 8], [0, -r * 3.3, c + 2, 0]];
    let s = "";
    for (const [x, y, cc, rot] of parts) s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L0 0" fill="none" stroke="${O}" stroke-width="1.2" stroke-opacity=".6"/>`;
    for (const [x, y, cc, rot] of parts) s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})">${balloon(r, cc, 0, 0)}</g>`;
    s += `<path d="M0 0q${-r * .3} ${r * .9} 0 ${r * 1.6}" fill="none" stroke="${O}" stroke-width="1.2" stroke-opacity=".6"/><circle cx="0" cy="0" r="1.8" fill="${COLS[c % COLS.length][0]}" stroke="${O}" stroke-width="1"/>`;
    return s;
  }

  function rectOf(e, o, pad) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { l: r.left - o.left - pad, t: r.top - o.top - pad, r: r.right - o.left + pad, b: r.bottom - o.top + pad };
  }
  const hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

  function draw() {
    const o = svg.getBoundingClientRect(), W = o.width, H = o.height;
    if (!W || !H) return;
    svg.setAttribute("viewBox", `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`);
    // everything the sky must keep clear of (the board with its curb and lip), and the awning and the ground
    const obs = [];
    const add = (sel, pad) => document.querySelectorAll(sel).forEach((e) => { const r = rectOf(e, o, pad); if (r) obs.push(r); });
    add(".hf-btn, .hf-plate", 8); add(".diffrow > *", 8); add(".hs-strip .hs-chip", 8);
    add("#board", 28); add(".mvpair", 16); add(".controls .btn", 16); add("#hint", 8);
    const safeTop = parseFloat(getComputedStyle(document.querySelector(".bgx-top")).top) || 0;
    obs.push({ l: -1e4, t: -1e4, r: 1e4, b: safeTop + 40 });                         // the scalloped awning
    const grass = document.querySelector(".bgx-ground").getBoundingClientRect().height || 52;
    obs.push({ l: -1e4, t: innerHeight - o.top - grass - 10, r: 1e4, b: 1e5 });     // the grass
    const k = Math.min(1.5, Math.max(1, W / 390)), rand = rng(20261230);
    let out = "";

    // bunting: across the widest open band of sky above the board, if there's room for it and balloons below
    const board = document.getElementById("board").getBoundingClientRect();
    let top = safeTop + 40;
    for (const r of obs) if (r.b < board.top - o.top && r.b > top && r.r > 0 && r.l < W) top = r.b;
    const gap = board.top - o.top - 20 - top;
    if (gap > 110) {
      const y0 = top + 4, sag = 14 * k, spans = Math.max(1, Math.round(W / 300)), sw = W / spans;
      let flags = "", line = `M-4 ${y0}`;
      for (let s = 0; s < spans; s++) {
        const x0 = s * sw, x1 = x0 + sw;
        line += `Q${(x0 + sw / 2).toFixed(1)} ${(y0 + sag * 2).toFixed(1)} ${(x1 + (s === spans - 1 ? 4 : 0)).toFixed(1)} ${y0}`;
        const nf = Math.max(4, Math.round(sw / (30 * k)));
        for (let i = 0; i < nf; i++) {
          const t = (i + .5) / nf, x = x0 + sw * t, y = y0 + sag * 2 * 2 * t * (1 - t) * 1, fw = 8 * k, fh = 17 * k;
          const slope = Math.atan2(sag * 2 * 2 * (1 - 2 * t), sw) * 180 / Math.PI;
          flags += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${slope.toFixed(1)})" d="M${-fw} 0H${fw}L0 ${fh}Z" fill="${FLAGS[(s * nf + i) % FLAGS.length]}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
        }
      }
      out += `<path d="${line}" fill="none" stroke="${O}" stroke-width="1.6" stroke-opacity=".75"/>` + flags;
      obs.push({ l: -1e4, t: y0 - 6, r: 1e4, b: y0 + sag + 17 * k + 8 });
    }

    // clouds first (the balloons may float in front of them), a few sizes, never behind a button or the board
    const clouds = [];
    for (let t = 0, cn = Math.min(9, Math.round(W * H / 45000)); t < 300 && clouds.length < cn; t++) {
      const s = (.6 + rand() * .55) * k, w = 74 * s, h = 26 * s, x = rand() * (W - w * .5), y = 10 + rand() * (H - h - 20);
      const box = { l: x - 40 * s, t: y - 22 * s, r: x + 36 * s, b: y + 8 * s };
      if (obs.some((b) => hit(box, b)) || clouds.some((b) => hit(box, { l: b.l - 30, t: b.t - 30, r: b.r + 30, b: b.b + 30 }))) continue;
      clouds.push(box);
      out += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})" d="M-30 8C-38 8-40-2-32-5-32-14-20-17-15-11-12-20 4-22 8-12 14-18 28-14 26-4 34-4 36 8 28 8Z" fill="#fdf8ee" stroke="${O}" stroke-width="${(1.6 / s).toFixed(2)}" stroke-linejoin="round" stroke-opacity=".45"/>`;
    }

    // balloons: singles at a few sizes and the odd bunch of three, scattered over whatever open sky is left
    const placed = [];
    let tries = 0, n = 0, c = 0;
    const cap = Math.min(20, Math.round(W * H / 20000));
    while (tries++ < 900 && n < cap) {
      const isBunch = rand() < .22, r = (isBunch ? 8 + rand() * 2 : 7.5 + rand() * 7) * k;
      const w = isBunch ? r * 4.4 : r * 2.2, up = isBunch ? r * 5.8 + 2 : r * 2.4 + 2, down = isBunch ? r * 1.6 : r * 2.6;
      const x = 6 + w / 2 + rand() * (W - 12 - w), y = up + 6 + rand() * (H - up - down - 12);
      const box = { l: x - w / 2, t: y - up, r: x + w / 2, b: y + down };
      if (obs.some((b) => hit(box, b)) || placed.some((b) => hit(box, b))) continue;
      placed.push({ l: box.l - 10 * k, t: box.t - 8, r: box.r + 10 * k, b: box.b + 8 });
      const dur = (3.4 + rand() * 2.4).toFixed(2), del = (-rand() * 5).toFixed(2), sx = (rand() - .5) * r;
      out += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="bal" style="animation-duration:${dur}s;animation-delay:${del}s">` +
        (isBunch ? bunch(r, c) : balloon(r, c, sx)) + `</g></g>`;
      c += isBunch ? 3 : 1; n++;
    }
    svg.innerHTML = out;
  }

  let queued = 0;
  const later = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; draw(); }); };
  const ro = new ResizeObserver(later);
  ro.observe(app);
  const watch = () => { const b = document.getElementById("board"); if (b) ro.observe(b); };
  watch();
  addEventListener("resize", later);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  later();
  window.__sky = { draw };
})();
