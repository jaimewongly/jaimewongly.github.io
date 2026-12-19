// Patchwork Sums: the fabric for each cage, drawn as SVG patterns.
// game.js calls ART.paint() whenever it builds a board. To re-theme, swap the
// fabrics here (the Garden Plots mockup used the same shape: a list of patterns).
window.ART = (function () {
  const gingham = (id, bg, c) => `<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse">
      <rect width="22" height="22" fill="${bg}"/>
      <rect width="11" height="22" fill="${c}" opacity=".32"/><rect width="22" height="11" fill="${c}" opacity=".32"/>
      <path d="M0 5.5 H22 M5.5 0 V22" stroke="#fff" stroke-width=".8" opacity=".35"/>
    </pattern>`;
  const flower = (x, y, s, petal, mid, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <path d="M-2 4 C-10 10 -12 16 -8 18 C-4 16 -2 10 -2 4Z" fill="#9fd4a8"/>
      <path d="M2 4 C10 8 14 14 10 17 C6 16 3 10 2 4Z" fill="#b6e2bd"/>
      ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6" rx="4.2" ry="6.4" fill="${petal}" transform="rotate(${a})"/>`).join("")}
      <circle r="3.4" fill="${mid}"/><circle r="1.2" cx="-1" cy="-1" fill="#fff" opacity=".7"/>
    </g>`;
  const floral = (id, bg, petal, mid) => `<pattern id="${id}" width="56" height="56" patternUnits="userSpaceOnUse">
      <rect width="56" height="56" fill="${bg}"/>
      ${flower(14, 15, 0.9, petal, mid, 10)}${flower(42, 43, 0.75, petal, mid, -25)}
      <circle cx="40" cy="12" r="1.8" fill="${petal}" opacity=".8"/><circle cx="12" cy="44" r="1.6" fill="${mid}" opacity=".8"/>
      <circle cx="30" cy="30" r="1.3" fill="${petal}" opacity=".7"/><circle cx="52" cy="26" r="1.2" fill="#9fd4a8"/>
    </pattern>`;
  const ditsy = (id, bg, c) => `<pattern id="${id}" width="30" height="30" patternUnits="userSpaceOnUse">
      <rect width="30" height="30" fill="${bg}"/>
      <path d="M8 9 c-2-3-6-1-4 2 l4 4 4-4 c2-3-2-5-4-2z" fill="${c}"/>
      <path d="M23 24 c-1.5-2.4-4.6-.8-3 1.6 l3 3 3-3 c1.6-2.4-1.5-4-3-1.6z" fill="${c}" opacity=".75"/>
      <circle cx="24" cy="8" r="1.4" fill="#fff"/><circle cx="7" cy="25" r="1.2" fill="#fff"/>
    </pattern>`;
  const stripe = (id, bg, c) => `<pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <rect width="18" height="18" fill="${bg}"/><rect width="7" height="18" fill="${c}" opacity=".45"/>
      <circle cx="12.5" cy="5" r="1.3" fill="#fff"/><circle cx="12.5" cy="14" r="1.3" fill="#fff"/>
    </pattern>`;
  const plaid = (id, bg, a, b) => `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse">
      <rect width="40" height="40" fill="${bg}"/>
      <rect x="6" width="10" height="40" fill="${a}" opacity=".35"/><rect y="6" width="40" height="10" fill="${a}" opacity=".35"/>
      <rect x="26" width="3" height="40" fill="${b}" opacity=".45"/><rect y="26" width="40" height="3" fill="${b}" opacity=".45"/>
    </pattern>`;

  const SCALE = 1.35; // draw the fabric a little bigger so the prints read
  const FABRICS = [
    gingham("f0", "#fff3f6", "#ff8fab"), floral("f1", "#eaf7ef", "#ffb3c6", "#ffd166"), ditsy("f2", "#efe9ff", "#b9a3f2"),
    gingham("f3", "#fff7dc", "#f5c451"), floral("f4", "#e5f2ff", "#ffffff", "#ff9fb8"), stripe("f5", "#ffeef2", "#ffb3c6"),
    plaid("f6", "#e8f6ee", "#7fd1ae", "#ff9fb8"),
  ].map((pt) => pt.includes("patternTransform=")
    ? pt.replace(/patternTransform="([^"]*)"/, `patternTransform="$1 scale(${SCALE})"`)
    : pt.replace('patternUnits="userSpaceOnUse"', `patternUnits="userSpaceOnUse" patternTransform="scale(${SCALE})"`));

  // pick a fabric for each cage so touching cages differ
  function pickFabrics(cages, cageOf) {
    const N = FABRICS.length;
    const pick = new Array(cages.length).fill(-1);
    cages.forEach((cg, k) => {
      const used = new Set();
      for (const c of cg.cells) {
        const r = Math.floor(c / 9), q = c % 9;
        for (const [dr, dq] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
          const rr = r + dr, qq = q + dq;
          if (rr < 0 || rr > 8 || qq < 0 || qq > 8) continue;
          const o = cageOf[rr * 9 + qq];
          if (o !== k && pick[o] >= 0) used.add(pick[o]);
        }
      }
      let p = (k * 3) % N;
      for (let t = 0; t < N && used.has(p); t++) p = (p + 1) % N;
      pick[k] = p;
    });
    return pick;
  }

  function paint(board, cages, cageOf) {
    const old = board.querySelector(".art");
    if (old) old.remove();
    const pick = pickFabrics(cages, cageOf);
    const patches = cages.map((cg, k) => {
      const d = cg.cells.map((c) => `M${(c % 9) * 100} ${Math.floor(c / 9) * 100}h100v100h-100z`).join("");
      // the delay lets the finish animation sweep across the quilt
      const first = Math.min(...cg.cells);
      const delay = ((first % 9) + Math.floor(first / 9)) * 0.07;
      return `<path class="patch" style="--d:${delay.toFixed(2)}s" d="${d}" fill="url(#f${pick[k]})"/>`;
    }).join("");
    board.insertAdjacentHTML("afterbegin", `<svg class="art" viewBox="0 0 900 900" preserveAspectRatio="none" aria-hidden="true">
      <defs>${FABRICS.join("")}</defs>${patches}<rect class="wash" width="900" height="900"/></svg>`);
    board.classList.add("has-art");
  }

  return { paint };
})();
