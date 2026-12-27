// Hoodoo Digs: tuning the crack meter. node tools/sim.js
// A fair-minded bot digs many walls: it hammers a loose grid to look around, and once it sees a bit of a find it
// works on that find (hammer while lots is covered, the pick for the last few squares). It reports how many finds
// it gets and how often the wall settles first. A careful player does better than this bot; a hasty one worse.
if (typeof window === "undefined") global.window = global;
if (typeof require === "function") { require("../js/finds.js"); require("../js/dig.js"); }
const log = (...a) => (typeof document !== "undefined" ? document.body.insertAdjacentText("beforeend", a.join(" ") + "\n") : console.log(...a));
const D = window.FOSSIL_DIG;
function play(site, size, rand, style) {
  const w = D.make(site, size, {}, rand);
  const seen = (i) => { const f = w.finds[i]; for (let j = 0; j < f.h; j++) for (let k = 0; k < f.w; k++) if (w.hp[(f.y + j) * w.cols + f.x + k] === 0) return true; return false; };
  const scan = []; for (let y = 1; y < w.rows; y += 3) for (let x = 1; x < w.cols; x += 3) scan.push([x, y]);
  scan.sort(() => rand() - 0.5);
  let si = 0, guard = 0;
  while (w.crack < D.maxOf(w) && guard++ < 400) {
    const open = w.finds.map((_, i) => D.isOpen(w, i));
    if (open.every(Boolean)) break;
    const tgt = w.finds.findIndex((_, i) => !open[i] && seen(i));
    if (tgt >= 0) {
      const f = w.finds[tgt], cov = [];
      for (let j = 0; j < f.h; j++) for (let k = 0; k < f.w; k++) { const c = (f.y + j) * w.cols + f.x + k; if (w.hp[c] > 0) cov.push([f.x + k, f.y + j, w.hp[c]]); }
      const layers = cov.reduce((a, c) => a + c[2], 0);
      if (style !== "pick" && layers > 4 && cov.length > 2) { // hammer the middle of what's left
        const mx = Math.round(cov.reduce((a, c) => a + c[0], 0) / cov.length), my = Math.round(cov.reduce((a, c) => a + c[1], 0) / cov.length);
        D.hit(w, "hammer", mx, my);
      } else { const c = cov[0]; D.hit(w, "pick", c[0], c[1]); }
    } else if (si < scan.length * 3) { const [x, y] = scan[si % scan.length]; si++; D.hit(w, "hammer", x, y); }
    else break;
  }
  return { got: w.finds.filter((_, i) => D.isOpen(w, i)).length, n: w.finds.length, fell: w.crack >= D.maxOf(w) };
}
for (const [size, pb] of [["little", 11], ["little", 12], ["little", 13], ["little", 14], ["big", 15], ["big", 16], ["big", 17], ["big", 18]]) {
  D.CRACK.pebbles[size] = pb;
  const rand = D.rngFrom(7); let got = 0, n = 0, fell = 0, all = 0; const T = 3000;
  for (let t = 0; t < T; t++) { const r = play(["hoodoo", "river", "canyon"][t % 3], size, rand); got += r.got; n += r.n; fell += r.fell; all += r.got === r.n; }
  log(size, pb, "pebbles (x" + D.CRACK.grain + " steps): finds kept", (100 * got / n).toFixed(0) + "%", "whole wall", (100 * all / T).toFixed(0) + "%", "settled", (100 * fell / T).toFixed(0) + "%");
}
