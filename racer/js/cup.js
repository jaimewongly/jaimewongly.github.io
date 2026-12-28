// Toot Toot Rally: the Grand Prix. Pick a racer, then Grand Prix or Single Race. A cup is its tracks (track.cup) in
// order, raced with the same seven friends; every place earns points, a standings card comes between races, and after
// the last one a long, showy cup podium (tap to skip after a moment, never stuck). Trophies are kept for each racer.
// game.js hands over what it needs through window.__racer.cup (see "Grand Prix hooks" there).
window.CUP = (() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const R = () => window.__racer.cup;
  const POINTS = [15, 12, 10, 8, 6, 4, 2, 1];
  // the cups: a track says which it belongs to (track.cup; none means the Sunny Cup), so a new track joins its cup by itself
  const CUP_SIZE = 4;   // a full cup is 4 races (Jaime); one with fewer can still be raced with the tracks it has
  // the cups themselves (CUPS) are listed under their trophies, below
  const cupTracks = (def) => R().tracks().filter((t) => (t.cup || 1) === def.n);
  const MEDAL = ["gold", "silver", "bronze"];
  const MEDAL_NAME = { gold: "gold", silver: "silver", bronze: "bronze" };
  const KIND = ["Cup champion! Shiny gold.", "Silver, and sparkling!", "Bronze, and a big smile!", "So close to the podium!",
    "Lovely driving all cup long.", "Every race a joy.", "The crowd loved the show.", "Style all the way round!"];
  const ME_LINE = [
    (n, c) => `You won the ${c}! A gold trophy for ${n}.`,
    (n, c) => `Second in the ${c}! A silver trophy for ${n}.`,
    (n, c) => `Third in the ${c}! A bronze trophy for ${n}.`,
    (n) => `Fourth overall, so close! ${n} drove beautifully.`,
    (n) => `Fifth overall. What a lovely cup, ${n}!`,
    (n) => `Sixth overall, and every race a joy, ${n}.`,
    (n) => `Seventh overall. The crowd cheered for ${n}!`,
    (n) => `Eighth overall, with style! Fancy another cup, ${n}?`,
  ];

  // ---------- trophies, kept on this device: { racerId: { cupId: { gold: n, silver: n, bronze: n } } } ----------
  const KEY = "cozy.racer.cups";
  let won = {};
  try { won = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { won = {}; }
  const saveWon = () => { try { localStorage.setItem(KEY, JSON.stringify(won)); } catch (e) { /* private mode */ } };
  // a racer's best trophy: gold, then silver, then bronze, from the earliest cup that gave it ({ m, def } or null)
  const bestMedal = (id) => { const c = won[id]; if (!c) return null; for (const m of MEDAL) for (const d of CUPS) if (c[d.id] && c[d.id][m]) return { m, def: d }; return null; };
  const cupWon = (id, cid) => (won[id] && won[id][cid]) || {};

  // ---------- each cup's own trophy (house brown outlines, bold fills, no emojis) ----------
  // Every cup trophy is one build: a plinth, a stem with a gem knot, a big bowl with a medallion, scroll handles, a rim of
  // gems and a crest on the lid, in gold, silver or bronze. A cup makes it its own with `trophy` in its CUPS entry, where
  // every part is optional (the plain parts below stand in):
  //   gems: [main, a, b]       the knot and medallion gem, then the rim's two gem colours
  //   medal(c, u)              the picture in the round medallion on the bowl (centre 60,60, radius about 13)
  //   band(c, u)               a frieze round the bowl just under the rim (drawn clipped to the bowl)
  //   crest(c, u)              what stands on the lid (the lid top is at about 60,22)
  //   handle(c, u)             a little something hanging on the left handle (mirrored on the right)
  //   plinth(c, u)             the motifs on the plinth's wooden front (x 24 to 96, y 130 to 143)
  //   back(c, u)               the big podium trophy only: what shines behind it (a sunburst, a ring of lights)
  // c is the metal { hi, lt, md, dk }, u a unique id prefix. Animated bits use the classes tb-spin, tb-swing, tb-blink
  // and tb-twinkle (cup.css), which only move on the big trophies (.tbig, .tcard), never on the small badges.
  const O = "#7a4e32";
  const METAL = {
    gold: { hi: "#fff6c4", lt: "#ffd45e", md: "#f6b434", dk: "#d98a17" },
    silver: { hi: "#ffffff", lt: "#eef2f7", md: "#c9d2e0", dk: "#98a5ba" },
    bronze: { hi: "#ffe2c8", lt: "#f6ad73", md: "#e48c4e", dk: "#b8662c" },
  };
  const BOWL = "M24 38C24 70 40 92 60 92S96 70 96 38Z";
  const HANDLE = "M27 45C9 37 1 61 15 70C21 74 27 77 33 81";
  const gemR = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${O}" stroke-width="1.5"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff" opacity=".85"/>`;
  const gemD = (x, y, r, col) => `<path d="M${x} ${y - r}L${x + r * 0.8} ${y}L${x} ${y + r}L${x - r * 0.8} ${y}Z" fill="${col}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x - r * 0.35} ${y - r * 0.2}L${x} ${y - r * 0.62}" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>`;
  const spark = (x, y, r, d) => `<path class="tb-twinkle" style="animation-delay:${d}s" d="M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z" fill="#fffaf3" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`;
  const TROPHY_BASE = {
    gems: ["#ff5f6e", "#2fa8f0", "#45b85a"],
    medal: () => `<path d="M60 49l3.3 6.7 7.4 1.1-5.4 5.2 1.3 7.4L60 65.9l-6.6 3.5 1.3-7.4-5.4-5.2 7.4-1.1Z" fill="#ffd45e" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`,
    band: () => "", handle: () => "", plinth: () => "", back: () => "",
    crest: (c) => `<circle cx="60" cy="16" r="6" fill="${c.lt}" stroke="${O}" stroke-width="2.4"/>`,
  };
  let U = 0;
  // m: gold, silver or bronze; size: "big" (the podium: glowing back, glint, sparkles), "card" (the cup cards: glint)
  // or "" (a small badge, still)
  function trophy(def, m, size, cls) {
    const T = Object.assign({}, TROPHY_BASE, (def && def.trophy) || {}), c = METAL[m] || METAL.gold, u = "tt" + (++U), g = T.gems;
    const big = size === "big", fancy = big || size === "card";
    const hand = (side) => `<g${side ? ' transform="matrix(-1 0 0 1 120 0)"' : ""}><path d="${HANDLE}" fill="none" stroke="${O}" stroke-width="9.5" stroke-linecap="round"/>` +
      `<path d="${HANDLE}" fill="none" stroke="${c.lt}" stroke-width="4.6" stroke-linecap="round"/><path d="M20 44C12 46 9 54 11 60" fill="none" stroke="${c.hi}" stroke-width="1.8" stroke-linecap="round"/>` +
      `<circle cx="27" cy="45" r="4.6" fill="${c.md}" stroke="${O}" stroke-width="2"/>${T.handle(c, u + (side ? "r" : "l"))}</g>`;
    return `<svg class="trophy ${big ? "tbig" : size === "card" ? "tcard" : "tsmall"} ${cls || ""}" viewBox="0 0 120 150" aria-hidden="true"><defs><clipPath id="${u}b"><path d="${BOWL}"/></clipPath><clipPath id="${u}m"><circle cx="60" cy="61" r="12.7"/></clipPath>` +
      `<clipPath id="${u}g"><path d="${BOWL}"/><rect x="19" y="28" width="82" height="12" rx="6"/><path d="M33 30C35 18 85 18 87 30Z"/><path d="M53 92h14l4 24H49Z"/></clipPath></defs>` +
      (big ? `<g class="tb-back">${T.back(c, u)}</g>` : "") +
      hand(0) + hand(1) +
      // the plinth: a wooden base with the cup's motifs, a metal step with gems
      `<rect x="20" y="128" width="80" height="17" rx="4" fill="#c98a52" stroke="${O}" stroke-width="3"/><path d="M24 132h72" stroke="#e0a872" stroke-width="2" stroke-linecap="round"/>${T.plinth(c, u)}` +
      `<rect x="29" y="114" width="62" height="15" rx="4" fill="${c.md}" stroke="${O}" stroke-width="3"/><path d="M33 118h54" stroke="${c.hi}" stroke-width="2" stroke-linecap="round" opacity=".9"/>` +
      gemR(42, 122, 3.2, g[1]) + gemD(60, 121.5, 4.8, g[0]) + gemR(78, 122, 3.2, g[2]) +
      // the stem and its knot
      `<path d="M53 91h14l4 24H49Z" fill="${c.md}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="60" cy="103" rx="11" ry="6.5" fill="${c.lt}" stroke="${O}" stroke-width="3"/>${gemR(60, 103, 3.2, g[0])}` +
      // the bowl: a shade on the right, a shine on the left, the band, the medallion
      `<path d="${BOWL}" fill="${c.lt}"/><g clip-path="url(#${u}b)"><path d="M82 36C84 66 74 86 58 94H100V36Z" fill="${c.md}"/>${T.band(c, u)}</g>` +
      `<path d="M31 45C32 62 38 76 47 84" fill="none" stroke="${c.hi}" stroke-width="4" stroke-linecap="round" opacity=".95"/>` +
      `<path d="${BOWL}" fill="none" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
      `<circle cx="60" cy="61" r="17" fill="${c.dk}" stroke="${O}" stroke-width="2.6"/><circle cx="60" cy="61" r="13.6" fill="#fffaf3" stroke="${O}" stroke-width="1.8"/>` +
      // the medallion's picture stays tucked inside its round frame, which is drawn again on top
      `<g clip-path="url(#${u}m)">${T.medal(c, u)}</g><circle cx="60" cy="61" r="13.6" fill="none" stroke="${O}" stroke-width="1.8"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = k * Math.PI / 4; return `<circle cx="${(60 + Math.cos(a) * 15.3).toFixed(1)}" cy="${(61 + Math.sin(a) * 15.3).toFixed(1)}" r="1.3" fill="${c.hi}"/>`; }).join("") +
      // the rim with its gems, the lid and the crest
      `<rect x="19" y="28" width="82" height="12" rx="6" fill="${c.md}" stroke="${O}" stroke-width="3"/><path d="M25 31.5h70" stroke="${c.hi}" stroke-width="1.8" stroke-linecap="round"/>` +
      [30, 45, 60, 75, 90].map((x, k) => (k === 2 ? gemD(x, 34, 4.6, g[0]) : gemR(x, 34, 2.9, g[1 + (k % 2)]))).join("") +
      `<path d="M33 29C35 17 85 17 87 29Z" fill="${c.lt}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M42 25C46 21 52 20 56 20" stroke="${c.hi}" stroke-width="2" stroke-linecap="round" fill="none"/>` +
      T.crest(c, u) +
      // the glint: a soft shine sweeping across the metal every few seconds
      (fancy ? `<g clip-path="url(#${u}g)"><path class="tb-glint" d="M0 0h12L-8 150h-12Z" fill="#fff" opacity=".75"/></g>` : "") +
      (big ? spark(14, 22, 6, 0) + spark(108, 40, 5, 0.7) + spark(104, 108, 4.5, 1.3) + spark(10, 98, 4, 1.9) : "") + `</svg>`;
  }

  // the Sunny Cup: a golden sunburst on top, the windmill in the medallion, harbour waves round the bowl, Wild West
  // cactus and jungle leaves on the plinth, a leaf on each handle, and a big turning sunburst behind on the podium
  const leaf = (x, y, r, col, rot) => `<path transform="rotate(${rot} ${x} ${y})" d="M${x} ${y}C${x + r * 0.5} ${y - r * 0.9} ${x + r * 1.6} ${y - r * 0.9} ${x + r * 2} ${y}C${x + r * 1.6} ${y + r * 0.9} ${x + r * 0.5} ${y + r * 0.9} ${x} ${y}Z" fill="${col}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const SUNNY = {
    gems: ["#ff5f6e", "#2fa8f0", "#45b85a"],
    back: (c) => `<g class="tb-spin">${Array.from({ length: 16 }, (_, k) => `<path transform="rotate(${k * 22.5} 60 58)" d="M60 58L55 -16H65Z" fill="${k % 2 ? "#ffd45e" : "#ff9f3c"}" opacity="${k % 2 ? 0.55 : 0.4}"/>`).join("")}</g>`,
    crest: (c) => `<g class="tb-spin" style="transform-origin:60px 12px">${Array.from({ length: 10 }, (_, k) => `<path transform="rotate(${k * 36} 60 12)" d="M60 12L56.6 -2H63.4Z" fill="${k % 2 ? c.lt : "#ff9f3c"}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>`).join("")}</g>` +
      `<circle cx="60" cy="12" r="8.4" fill="${c.lt}" stroke="${O}" stroke-width="2.6"/>${gemR(60, 12, 3.6, "#ff8a3c")}`,
    medal: () => `<circle cx="60" cy="61" r="12.6" fill="#bfe8ff"/><path d="M47.6 66C52 63 56 65 60 64S68 62 72.4 66V74H47.6Z" fill="#8fdc6a"/>` +
      `<path d="M56.6 72.5L57.8 59H62.2L63.4 72.5Z" fill="#fffaf3" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><path d="M57.3 59.6L60 55.6L62.7 59.6Z" fill="#ff6b5e" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<g class="tb-spin" style="transform-origin:60px 58px">${[0, 90, 180, 270].map((a) => `<path transform="rotate(${a + 20} 60 58)" d="M60 58L61.4 47.5H58.6Z M58.8 56L57.6 48.6L56.4 49Z" fill="#fff3e0" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`).join("")}</g><circle cx="60" cy="58" r="1.6" fill="${O}"/>`,
    band: () => `<path d="M20 47q3.5-4 7 0t7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0 7 0V52H20Z" fill="#7fd0f5" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`,
    handle: () => leaf(12, 66, 4.6, "#45b85a", 120),
    plinth: () => `<path d="M33 143V135.5c0-2 3.2-2 3.2 0V143Z M31 139.5V137.6c0-1.6 2.2-1.6 2.2 0V140.5H34.4 M38.4 138V136.4c0-1.6 2.2-1.6 2.2 0V138.8C40.6 140.6 39 141 36.6 141" fill="#45b85a" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<rect x="47" y="133.5" width="26" height="8.5" rx="3" fill="#fffaf3" stroke="${O}" stroke-width="1.6"/><circle cx="60" cy="137.7" r="2.6" fill="#ffb21a" stroke="${O}" stroke-width="1.2"/>` +
      [0, 1, 2, 3, 4, 5].map((k) => `<path transform="rotate(${k * 60} 60 137.7)" d="M60 133.6V134.6" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/>`).join("") +
      leaf(80, 140, 4.2, "#2fbf4a", -40) + leaf(85, 140, 3.6, "#7cc61e", -80),
  };
  // the Jolly Cup: a castle turret with a pennant on top, the fairground's big wheel in the medallion, snowy mountains
  // round the bowl, a paper lantern swinging from each handle, fairground lights on the plinth and a ring of twinkling
  // lights behind on the podium
  const LANT = ["#ff5f9e", "#ffb21a", "#a77bf0", "#2fa8f0", "#45b85a", "#ff6b5e"];
  const JOLLY = {
    gems: ["#ff5f9e", "#a77bf0", "#1fc2b0"],
    back: () => `<circle cx="60" cy="60" r="66" fill="#fff0f4" opacity=".45"/>` + Array.from({ length: 20 }, (_, k) => { const a = k * Math.PI / 10; return `<circle class="tb-blink" style="animation-delay:${(k % 2) * 0.45}s" cx="${(60 + Math.cos(a) * 64).toFixed(1)}" cy="${(60 + Math.sin(a) * 64).toFixed(1)}" r="4" fill="${k % 2 ? "#fff3a0" : "#ff9fc4"}" stroke="${O}" stroke-width="1.4"/>`; }).join(""),
    crest: (c) => `<path d="M60 -6V8" stroke="${O}" stroke-width="1.6"/><path class="tb-swing" style="transform-origin:60px -5px" d="M60.8 -6.4L72 -3L60.8 0.4Z" fill="#ff5f9e" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M51 20V9.5H54V12H57.5V9.5H62.5V12H66V9.5H69V20Z" fill="${c.lt}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M50 10L60 0.5L70 10Z" fill="#a77bf0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M57.6 20V15.6C57.6 13 62.4 13 62.4 15.6V20Z" fill="${O}"/>`,
    medal: () => `<circle cx="60" cy="61" r="12.6" fill="#ffe3ec"/><path d="M54 74L60 61L66 74" fill="none" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<g class="tb-spin" style="transform-origin:60px 60px"><circle cx="60" cy="60" r="8.6" fill="none" stroke="${O}" stroke-width="1.6"/>` +
      [0, 1, 2, 3, 4, 5].map((k) => { const a = k * Math.PI / 3, x = (60 + Math.cos(a) * 8.6).toFixed(1), y = (60 + Math.sin(a) * 8.6).toFixed(1); return `<path d="M60 60L${x} ${y}" stroke="${O}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="2.3" fill="${LANT[k]}" stroke="${O}" stroke-width="1.1"/>`; }).join("") + `</g><circle cx="60" cy="60" r="1.8" fill="${O}"/>`,
    band: () => `<path d="M20 53L28 44L33 49L41 41L48 48L55 42L62 49L70 40L77 48L84 43L91 50L100 42V56H20Z" fill="#8fb3dc" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M38.4 43.6L41 41L43.6 43.6Z M67.2 43L70 40L72.8 43Z M52.6 44.2L55 42L57.4 44.2Z" fill="#fffaf3"/>`,
    handle: (c, u) => `<g class="tb-swing" style="transform-origin:15px 70px"><path d="M15 70V75" stroke="${O}" stroke-width="1.4"/><rect x="11" y="75" width="8" height="2.4" rx="1" fill="${c.md}" stroke="${O}" stroke-width="1.2"/>` +
      `<ellipse cx="15" cy="82" rx="6.2" ry="5.6" fill="${u.endsWith("l") ? "#ff6b5e" : "#ffb21a"}" stroke="${O}" stroke-width="1.5"/><path d="M15 76.6V87.4 M11.4 78C10.6 81 10.6 83 11.4 86 M18.6 78C19.4 81 19.4 83 18.6 86" fill="none" stroke="${O}" stroke-width="1" opacity=".7"/>` +
      `<rect x="11" y="86.6" width="8" height="2.4" rx="1" fill="${c.md}" stroke="${O}" stroke-width="1.2"/></g>`,
    plinth: () => [28, 36, 44, 52, 60, 68, 76, 84, 92].map((x, k) => `<circle class="tb-blink" style="animation-delay:${(k % 2) * 0.45}s" cx="${x}" cy="138" r="2.6" fill="${k % 2 ? "#fff3a0" : "#ff9fc4"}" stroke="${O}" stroke-width="1.2"/>`).join(""),
  };

  // the Yummy Cup (Cup 3: Pasta Picnic, Dessert Mountain, Autumn Harvest Farm, Cherry Blossom Valley): a cupcake with a
  // cherry on the lid, a pasta swirl in the medallion, cherry blossoms and maple leaves round the bowl, a blossom hanging
  // from each handle, a cheese wheel and maple leaves on the plinth, and a ring of drifting blossom petals behind
  const maple = (x, y, r, col, rot) => { const p = [[0, -1], [0.22, -0.55], [0.62, -0.72], [0.5, -0.3], [0.95, -0.12], [0.55, 0.12], [0.62, 0.45], [0.12, 0.3], [0.08, 0.85], [-0.08, 0.85], [-0.12, 0.3], [-0.62, 0.45], [-0.55, 0.12], [-0.95, -0.12], [-0.5, -0.3], [-0.62, -0.72], [-0.22, -0.55]];
    return `<path transform="rotate(${rot || 0} ${x} ${y})" d="M${p.map(([a, b]) => `${(x + a * r).toFixed(1)} ${(y + b * r).toFixed(1)}`).join("L")}Z" fill="${col}" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`; };
  const blossom = (x, y, r, col, cls) => `<g${cls ? ` class="${cls}"` : ""}>${[0, 1, 2, 3, 4].map((k) => { const a = -Math.PI / 2 + k * Math.PI * 0.4, cx = (x + Math.cos(a) * r * 0.58).toFixed(1), cy = (y + Math.sin(a) * r * 0.58).toFixed(1); return `<circle cx="${cx}" cy="${cy}" r="${(r * 0.5).toFixed(1)}" fill="${col}" stroke="${O}" stroke-width="1.2"/>`; }).join("")}<circle cx="${x}" cy="${y}" r="${(r * 0.32).toFixed(1)}" fill="#ffd45e" stroke="${O}" stroke-width="1"/></g>`;
  const swirl = (() => { const pts = []; for (let k = 0; k <= 60; k++) { const a = k * 0.42, r = 1.2 + k * 0.17; pts.push(`${(60 + Math.cos(a) * r).toFixed(1)} ${(61 + Math.sin(a) * r).toFixed(1)}`); } return "M" + pts.join("L"); })();
  const YUMMY = {
    gems: ["#ff6f9a", "#ffb21a", "#ff7a3c"],
    back: () => `<circle cx="60" cy="60" r="66" fill="#fff0f4" opacity=".4"/><g class="tb-spin">` + Array.from({ length: 14 }, (_, k) => { const a = k * Math.PI / 7, x = (60 + Math.cos(a) * 62).toFixed(1), y = (60 + Math.sin(a) * 62).toFixed(1); return `<ellipse transform="rotate(${k * 26} ${x} ${y})" cx="${x}" cy="${y}" rx="5.4" ry="3.4" fill="${k % 2 ? "#ffc2d4" : "#ff9fc0"}" stroke="${O}" stroke-width="1.1" opacity=".9"/>`; }).join("") + `</g>`,
    crest: (c) => `<path d="M52.6 21L54.4 12.6H65.6L67.4 21Z" fill="#ff9fc0" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M56.6 13V20.6M60 13V20.6M63.4 13V20.6" stroke="#f07aa0" stroke-width="1.2"/>` +
      `<path d="M52.6 13.4C51 9.6 54.6 8 56.4 8.6C56.6 5.2 60.6 4 62.6 6.4C64.6 5 68.4 6.8 67.4 10C69.4 11 68.6 13.8 67 13.6Z" fill="#fffaf3" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<circle cx="61" cy="3.6" r="3.4" fill="#ff4f5e" stroke="${O}" stroke-width="1.5"/><path d="M61.6 0.6Q63 -3 66 -3.4" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/><circle cx="60" cy="2.6" r="0.9" fill="#fff"/>`,
    medal: () => `<circle cx="60" cy="61" r="12.6" fill="#ffe9c4"/><path d="${swirl}" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${swirl}" fill="none" stroke="#ffd36b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="60" cy="61" r="3" fill="#b5643c" stroke="${O}" stroke-width="1.2"/><circle cx="52.5" cy="54.5" r="1.6" fill="#ff5a48" stroke="${O}" stroke-width="0.8"/>`,
    band: () => `<path d="M20 44q5 4 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0V54H20Z" fill="#ffb3c9" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>` +
      [27, 47, 67, 87].map((x) => blossom(x, 49.4, 3.1, "#fffaf3")).join("") + [37, 57, 77].map((x, k) => maple(x, 49.4, 3.4, k % 2 ? "#ffb21a" : "#ff7a3c", k * 20 - 20)).join(""),
    handle: (c, u) => `<g class="tb-swing" style="transform-origin:15px 70px"><path d="M15 70V76.5" stroke="${O}" stroke-width="1.4"/>${blossom(15, 81, 5.6, u.endsWith("l") ? "#ffc2d4" : "#ff9fc0")}</g>`,
    plinth: () => `<ellipse cx="60" cy="139.6" rx="10.5" ry="3.6" fill="#f2b630" stroke="${O}" stroke-width="1.3"/><path d="M49.5 139.6V136.2A10.5 3.6 0 0 1 70.5 136.2V139.6" fill="#ffd84d" stroke="${O}" stroke-width="1.3"/><ellipse cx="60" cy="136.2" rx="10.5" ry="3.6" fill="#ffe680" stroke="${O}" stroke-width="1.3"/>` +
      `<circle cx="56" cy="136.4" r="1.1" fill="#eaa92a"/><circle cx="63.5" cy="135.6" r="0.9" fill="#eaa92a"/><circle cx="60" cy="140" r="1" fill="#eaa92a"/>` +
      maple(34, 137, 4.6, "#ff7a3c", -15) + maple(43, 138, 3.6, "#ffb21a", 20) + maple(86, 137, 4.6, "#ff7a3c", 15) + maple(77, 138, 3.6, "#ffb21a", -20),
  };

  // Cup 4 ("Treasure and Tides": Under the Sea Tunnel, then Aloha Volcano Island, Pirate Treasure Cove and Crystal Gem Mine):
  // a scallop shell holding a pearl on the lid, a ship's wheel turning in the medallion, rolling waves with pearls round
  // the bowl, a starfish swinging from each handle, a little volcano with gems and shells on the plinth, and a slowly
  // turning ring of sea-glass bubbles behind on the podium
  const scal = (x, y, r, col, rot) => { const n = 7, pts = []; for (let k = 0; k <= n; k++) { const a = Math.PI * (1.08 + 0.84 * k / n); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    let d = `M${x} ${y}L${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`; for (let k = 1; k <= n; k++) { const am = Math.PI * (1.08 + 0.84 * (k - 0.5) / n); d += `Q${(x + Math.cos(am) * r * 1.14).toFixed(1)} ${(y + Math.sin(am) * r * 1.14).toFixed(1)} ${pts[k][0].toFixed(1)} ${pts[k][1].toFixed(1)}`; }
    const ribs = [1, 2, 3, 4, 5, 6].map((k) => { const a = Math.PI * (1.08 + 0.84 * k / n); return `M${(x + Math.cos(a) * r * 0.2).toFixed(1)} ${(y + Math.sin(a) * r * 0.2).toFixed(1)}L${(x + Math.cos(a) * r * 0.92).toFixed(1)} ${(y + Math.sin(a) * r * 0.92).toFixed(1)}`; }).join("");
    return `<g transform="rotate(${rot || 0} ${x} ${y})"><path d="${d}Z" fill="${col}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><path d="${ribs}" stroke="#e8846f" stroke-width="0.9" stroke-linecap="round"/></g>`; };
  const starfish = (x, y, r, col) => { const p = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; p.push(`${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`); }
    return `<path d="M${p.join("L")}Z" fill="${col}" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${(r * 0.16).toFixed(1)}" fill="#fffaf3"/>`; };
  const TIDES = {
    gems: ["#2fc6c0", "#ff8a7a", "#7f9cf5"],
    back: () => `<circle cx="60" cy="60" r="66" fill="#e6fbf8" opacity=".45"/><g class="tb-spin">` + Array.from({ length: 16 }, (_, k) => { const a = k * Math.PI / 8, x = (60 + Math.cos(a) * 63).toFixed(1), y = (60 + Math.sin(a) * 63).toFixed(1), r = k % 2 ? 3.4 : 5.2;
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${k % 2 ? "#bff4ee" : "#8fe3d8"}" stroke="${O}" stroke-width="1.2" opacity=".9"/><circle cx="${(+x - r * 0.35).toFixed(1)}" cy="${(+y - r * 0.35).toFixed(1)}" r="${(r * 0.3).toFixed(1)}" fill="#fff"/>`; }).join("") + `</g>`,
    crest: (c) => scal(60, 21, 13, "#ffc2b5") + `<circle cx="60" cy="13.6" r="4.4" fill="#fff6fa" stroke="${O}" stroke-width="1.6"/><circle cx="58.6" cy="12.2" r="1.3" fill="#fff"/>` +
      `<path class="tb-twinkle" d="M69 2Q69.6 5.4 73 6Q69.6 6.6 69 10Q68.4 6.6 65 6Q68.4 5.4 69 2Z" fill="#fffaf3" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>`,
    medal: () => `<circle cx="60" cy="61" r="12.6" fill="#bfeef0"/><path d="M47.4 67Q51 64.6 54 67T60 67 66 67 72.6 67V75H47.4Z" fill="#5cc4dc"/>` +
      `<g class="tb-spin" style="transform-origin:60px 60px">` + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = k * Math.PI / 4, x1 = (60 + Math.cos(a) * 4).toFixed(1), y1 = (60 + Math.sin(a) * 4).toFixed(1), x2 = (60 + Math.cos(a) * 10.6).toFixed(1), y2 = (60 + Math.sin(a) * 10.6).toFixed(1);
        return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#d9a066" stroke-width="1.2" stroke-linecap="round"/>`; }).join("") +
      `<circle cx="60" cy="60" r="7.2" fill="none" stroke="${O}" stroke-width="3.2"/><circle cx="60" cy="60" r="7.2" fill="none" stroke="#c98a52" stroke-width="1.6"/></g><circle cx="60" cy="60" r="2.6" fill="#ffd45e" stroke="${O}" stroke-width="1.2"/>`,
    band: () => `<path d="M20 49q4-5 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0V56H20Z" fill="#5cc4dc" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M20 44q4-4 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0" fill="none" stroke="#bff4ee" stroke-width="2.2" stroke-linecap="round"/>` +
      [30, 46, 62, 78, 94].map((x) => `<circle cx="${x}" cy="52.6" r="1.9" fill="#fff6fa" stroke="${O}" stroke-width="0.9"/>`).join(""),
    handle: (c, u) => `<g class="tb-swing" style="transform-origin:15px 70px"><path d="M15 70V76" stroke="${O}" stroke-width="1.4"/>${starfish(15, 81.4, 6.4, u.endsWith("l") ? "#ff8a7a" : "#ffb21a")}</g>`,
    plinth: () => `<path d="M50 142.6L56.4 133.6H63.6L70 142.6Z" fill="#a9a2b8" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/><path d="M56.4 133.6Q58 136 60 134.4Q62 136.4 63.6 133.6Z" fill="#ff7a3c" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>` +
      `<circle cx="58" cy="130.4" r="1.6" fill="#fffaf3" stroke="${O}" stroke-width="0.8" opacity=".9"/><circle cx="61.4" cy="128" r="1.2" fill="#fffaf3" stroke="${O}" stroke-width="0.7" opacity=".8"/>` +
      gemD(36, 138, 4, "#7f9cf5") + gemD(84, 138, 4, "#2fc6c0") + scal(44, 141.6, 4.6, "#ffc2b5", 0) + scal(76, 141.6, 4.6, "#ffe0a0", 0) + starfish(28, 138.4, 3.4, "#ff8a7a") + starfish(92, 138.4, 3.4, "#ffb21a"),
  };

  // Cup 5, Magic Nights (Snowy Holiday Village, Giant Library, Twinkle City Rooftops, Starry Moon Run): a night-sky
  // halo with fireworks bursting round it, a crescent moon and its star on top, a snowflake turning in the medal, a band
  // of open book pages, star ornaments swinging from the handles, a little open book on the plinth.
  const snowflake = (x, y, r, col) => `<g stroke-linecap="round">` + [0, 1, 2].map((k) => { const a = k * Math.PI / 3, dx = (Math.cos(a) * r).toFixed(1), dy = (Math.sin(a) * r).toFixed(1);
    return `<path d="M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)}L${(x + +dx).toFixed(1)} ${(y + +dy).toFixed(1)}" stroke="${O}" stroke-width="${(r * 0.42).toFixed(1)}"/><path d="M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)}L${(x + +dx).toFixed(1)} ${(y + +dy).toFixed(1)}" stroke="${col}" stroke-width="${(r * 0.2).toFixed(1)}"/>`; }).join("") +
    [0, 1, 2, 3, 4, 5].map((k) => { const a = k * Math.PI / 3, bx = x + Math.cos(a) * r * 0.62, by = y + Math.sin(a) * r * 0.62, l = r * 0.3;
      return `<path d="M${(bx + Math.cos(a + 2.3) * l).toFixed(1)} ${(by + Math.sin(a + 2.3) * l).toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}L${(bx + Math.cos(a - 2.3) * l).toFixed(1)} ${(by + Math.sin(a - 2.3) * l).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(r * 0.16).toFixed(1)}"/>`; }).join("") +
    `<circle cx="${x}" cy="${y}" r="${(r * 0.2).toFixed(1)}" fill="${col}" stroke="${O}" stroke-width="0.9"/></g>`;
  const star5 = (x, y, r, col, cls) => `<path${cls ? ` class="${cls}"` : ""} d="` + Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; return (k ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(1) + " " + (y + Math.sin(a) * rr).toFixed(1); }).join("") + `Z" fill="${col}" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>`;
  const burst = (x, y, r, col) => `<g class="tb-twinkle">` + Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4, x1 = (x + Math.cos(a) * r * 0.35).toFixed(1), y1 = (y + Math.sin(a) * r * 0.35).toFixed(1), x2 = (x + Math.cos(a) * r).toFixed(1), y2 = (y + Math.sin(a) * r).toFixed(1);
    return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="1.1" fill="#fffaf3"/>`; }).join("") + `</g>`;
  const MAGIC = {
    gems: ["#7f8cf0", "#ffd45e", "#ff9fd0"],
    back: () => `<circle cx="60" cy="60" r="66" fill="#3a3f8a" opacity=".28"/><circle cx="60" cy="60" r="58" fill="#c9c2f0" opacity=".3"/>` +
      burst(14, 22, 9, "#ff9fd0") + burst(106, 26, 8, "#7fe0f0") + burst(10, 98, 7, "#ffd45e") + burst(110, 100, 8, "#b48ae8") +
      `<g class="tb-spin">` + Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6 + 0.26, x = (60 + Math.cos(a) * 63).toFixed(1), y = (60 + Math.sin(a) * 63).toFixed(1);
        return k % 3 === 0 ? snowflake(+x, +y, 4.6, "#eaf8ff") : star5(+x, +y, k % 3 === 1 ? 3.6 : 2.6, "#fff3b0"); }).join("") + `</g>`,
    crest: () => `<path d="M53 22A11.5 11.5 0 1 0 64.6 4.4A9 9 0 1 1 53 22Z" fill="#fff4c4" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<circle cx="55.2" cy="14" r="1.2" fill="#ffe08a"/><circle cx="57.6" cy="19" r="0.9" fill="#ffe08a"/>` + star5(73.4, 9.6, 5.6, "#ffd45e", "tb-twinkle"),
    medal: () => `<circle cx="60" cy="61" r="12.6" fill="#353a82"/><circle cx="54" cy="55" r="0.9" fill="#fffaf3"/><circle cx="67" cy="68" r="0.8" fill="#fffaf3"/><circle cx="66" cy="54" r="0.7" fill="#fffaf3"/>` +
      `<g class="tb-spin" style="transform-origin:60px 61px">${snowflake(60, 61, 9.4, "#eaf8ff")}</g>`,
    band: () => `<path d="M20 47Q40 42 60 48Q80 42 100 47V57Q80 52 60 58Q40 52 20 57Z" fill="#fffaf3" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M60 48V58" stroke="${O}" stroke-width="1.3"/>` + [0, 1, 2].map((k) => `<path d="M${26 + k * 10} ${49.6 + k * 0.4}Q${31 + k * 10} ${48.6 + k * 0.3} ${35 + k * 10} ${49.2 + k * 0.5}M${65 + k * 10} ${49.2 + k * 0.5}Q${69 + k * 10} ${48.6 + k * 0.3} ${74 + k * 10} ${49.6 + k * 0.4}" fill="none" stroke="#a99ad8" stroke-width="1.2" stroke-linecap="round"/>`).join("") +
      [0, 1, 2].map((k) => `<path d="M${26 + k * 10} ${53.4 + k * 0.4}Q${31 + k * 10} ${52.4 + k * 0.3} ${35 + k * 10} ${53 + k * 0.5}M${65 + k * 10} ${53 + k * 0.5}Q${69 + k * 10} ${52.4 + k * 0.3} ${74 + k * 10} ${53.4 + k * 0.4}" fill="none" stroke="#a99ad8" stroke-width="1.2" stroke-linecap="round"/>`).join("") +
      `<path d="M58 57.4V62L60 60.6 62 62V57.4" fill="#e2524a" stroke="${O}" stroke-width="0.9" stroke-linejoin="round"/>`,
    handle: (c, u) => `<g class="tb-swing" style="transform-origin:15px 70px"><path d="M15 70V75.6" stroke="${O}" stroke-width="1.4"/>${u.endsWith("l") ? star5(15, 81, 5.6, "#ffd45e") : snowflake(15, 81, 5.4, "#eaf8ff")}</g>`,
    plinth: () => `<path d="M46 141.6Q53 138.6 60 141.6Q67 138.6 74 141.6V135.6Q67 132.6 60 135.6Q53 132.6 46 135.6Z" fill="#fffaf3" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<path d="M60 135.6V141.6" stroke="${O}" stroke-width="1.1"/><path d="M46 141.6Q53 138.6 60 141.6Q67 138.6 74 141.6" fill="none" stroke="#5a4a9a" stroke-width="1.6"/>` +
      star5(60, 129.6, 3.4, "#ffd45e", "tb-twinkle") + gemD(34, 138, 4, "#7f8cf0") + gemD(86, 138, 4, "#ff9fd0") + snowflake(25, 138.2, 3.4, "#eaf8ff") + snowflake(95, 138.2, 3.4, "#eaf8ff"),
  };

  // the Hometown Cup: a little cottage with a smoking chimney on the lid, a red heart over the green in the medallion,
  // rooftops along the bowl, a golden key on each handle, a seed, an ammonite and a tiny house on the plinth, and the
  // warm glow of lit windows behind on the podium (around the town, the hamster tubes, the badlands and your own room)
  const HOMETOWN = {
    gems: ["#ff6b5e", "#ffb21a", "#45b85a"],
    back: () => `<circle cx="60" cy="60" r="66" fill="#fff0c8" opacity=".5"/>` + Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6 + 0.26, x = (60 + Math.cos(a) * 62).toFixed(1), y = (60 + Math.sin(a) * 62).toFixed(1);
      return `<rect class="tb-blink" style="animation-delay:${(k % 3) * 0.4}s" x="${(+x - 4.5).toFixed(1)}" y="${(+y - 5).toFixed(1)}" width="9" height="10" rx="1.6" fill="${k % 2 ? "#ffe08a" : "#ffc06a"}" stroke="${O}" stroke-width="1.4"/><path d="M${x} ${(+y - 5).toFixed(1)}V${(+y + 5).toFixed(1)}M${(+x - 4.5).toFixed(1)} ${y}H${(+x + 4.5).toFixed(1)}" stroke="${O}" stroke-width="1"/>`; }).join(""),
    crest: (c) => `<path d="M64.5 6V-1H68.5V6Z" fill="#c9675d" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<circle class="tb-twinkle" cx="68" cy="-5" r="2.2" fill="#fffaf3" stroke="${O}" stroke-width="1"/>` +
      `<path d="M51 21V11H69V21Z" fill="${c.lt}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M48 12L60 1.5L72 12Z" fill="#ff6b5e" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M57.6 21V16.2C57.6 14 62.4 14 62.4 16.2V21Z" fill="${O}"/><rect x="63.6" y="13.4" width="3.6" height="3.4" rx="0.6" fill="#ffe08a" stroke="${O}" stroke-width="1"/>`,
    medal: () => `<circle cx="60" cy="61" r="12.6" fill="#cfeaff"/><path d="M47.6 68C52 65 56 66.5 60 66S68 64.5 72.4 68V74H47.6Z" fill="#8fdc6a"/>` +
      `<path d="M60 66.5C54 62.4 52.6 59.2 53.4 56.8C54.4 54 58 54 60 56.8C62 54 65.6 54 66.6 56.8C67.4 59.2 66 62.4 60 66.5Z" fill="#ff6b5e" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<circle cx="56.2" cy="57.6" r="1.1" fill="#fff" opacity=".85"/>`,
    band: () => `<path d="M20 55V47H25L28 43.5L31 47H36V50L40 46L44 50V47H50L53.5 43L57 47H63L66 44L69 47H74V50L78 46L82 50V47H88L91.5 43.5L95 47H100V55Z" fill="#f6c58f" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>` +
      [27, 46, 65, 84].map((x) => `<rect x="${x}" y="49.6" width="3" height="3" rx="0.6" fill="#ffe08a" stroke="${O}" stroke-width="0.9"/>`).join(""),
    handle: (c) => `<g class="tb-swing" style="transform-origin:15px 70px"><path d="M15 70V74.6" stroke="${O}" stroke-width="1.4"/>` +
      `<circle cx="15" cy="78" r="3.2" fill="none" stroke="${O}" stroke-width="3.4"/><circle cx="15" cy="78" r="3.2" fill="none" stroke="#ffd45e" stroke-width="1.6"/>` +
      `<path d="M15 81.2V88.4M15 85.6H17.8M15 88H17.4" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M15 81.2V88.4M15 85.6H17.8M15 88H17.4" stroke="#ffd45e" stroke-width="1.3" stroke-linecap="round"/></g>`,
    plinth: () => `<path d="M33 141.5C30 138.5 31 134.5 34.5 133.5C38 134.5 39 138.5 36 141.5Z" fill="#f6d9a0" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/><path d="M34.5 135.5V139.6" stroke="#b07a4a" stroke-width="1.1" stroke-linecap="round"/>` +
      `<rect x="51" y="136.2" width="18" height="6.4" fill="#fffaf3" stroke="${O}" stroke-width="1.4"/><path d="M49 136.6L60 131.4L71 136.6Z" fill="#ff6b5e" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/><rect x="58.2" y="138.4" width="3.6" height="4.2" fill="${O}"/>` +
      `<circle cx="85.5" cy="137.7" r="4.6" fill="#e9c27a" stroke="${O}" stroke-width="1.4"/><path d="M85.5 137.7m0 -2.6a2.6 2.6 0 1 1 -2.4 1.6a1.4 1.4 0 1 1 1.4 1" fill="none" stroke="${O}" stroke-width="1.1" stroke-linecap="round"/>`,
  };

  // the Daydream Cup: a puffy cloud with a twinkling star on the lid, a bean sprout under a little cloud in the medallion,
  // a band of cream clouds round the bowl, a crescent moon and a star swinging from the handles, a pancake stack, a
  // pocket watch, a water drop and a bean sprout on the plinth, and clouds and stars drifting round the podium behind
  // (Pancake Peaks, Tick Tock Speedway, Splash Slide Park and Up the Beanstalk)
  const cloud = (x, y, r, col, cls) => `<path${cls ? ` class="${cls}"` : ""} d="M${(x - r).toFixed(1)} ${y}C${(x - r * 1.45).toFixed(1)} ${y} ${(x - r * 1.4).toFixed(1)} ${(y - r * 0.75).toFixed(1)} ${(x - r * 0.72).toFixed(1)} ${(y - r * 0.68).toFixed(1)}` +
    `C${(x - r * 0.6).toFixed(1)} ${(y - r * 1.3).toFixed(1)} ${(x + r * 0.15).toFixed(1)} ${(y - r * 1.4).toFixed(1)} ${(x + r * 0.25).toFixed(1)} ${(y - r * 0.82).toFixed(1)}` +
    `C${(x + r * 0.75).toFixed(1)} ${(y - r * 1.1).toFixed(1)} ${(x + r * 1.25).toFixed(1)} ${(y - r * 0.6).toFixed(1)} ${(x + r * 0.95).toFixed(1)} ${(y - r * 0.2).toFixed(1)}` +
    `C${(x + r * 1.4).toFixed(1)} ${(y - r * 0.1).toFixed(1)} ${(x + r * 1.3).toFixed(1)} ${y} ${(x + r * 0.9).toFixed(1)} ${y}Z" fill="${col}" stroke="${O}" stroke-width="${Math.max(1, r * 0.16).toFixed(1)}" stroke-linejoin="round"/>`;
  const moonC = (x, y, r, col) => `<path d="M${(x + r * 0.2).toFixed(1)} ${(y - r).toFixed(1)}A${r} ${r} 0 1 0 ${(x + r * 0.95).toFixed(1)} ${(y + r * 0.45).toFixed(1)}A${(r * 0.78).toFixed(1)} ${(r * 0.78).toFixed(1)} 0 0 1 ${(x + r * 0.2).toFixed(1)} ${(y - r).toFixed(1)}Z" fill="${col}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
  const DAYDREAM = {
    gems: ["#b48ae8", "#8fd0f6", "#ff9fd0"],
    back: () => `<circle cx="60" cy="60" r="66" fill="#d8ecff" opacity=".55"/><circle cx="60" cy="60" r="57" fill="#fff0f6" opacity=".4"/>` +
      `<g class="tb-spin">` + Array.from({ length: 10 }, (_, k) => { const a = k * Math.PI / 5 + 0.3, x = +(60 + Math.cos(a) * 62).toFixed(1), y = +(60 + Math.sin(a) * 62).toFixed(1);
        return k % 2 ? star5(x, y, 3.6, k % 4 === 1 ? "#ffd45e" : "#ffb8dc") : cloud(x, y + 2.4, 5.4, "#fffaf3"); }).join("") + `</g>`,
    crest: () => cloud(60, 22, 11, "#fffaf3") + `<path d="M50.5 19.2C54 20.4 63 20.6 69.5 19.2" fill="none" stroke="#cfe4f6" stroke-width="1.6" stroke-linecap="round"/>` +
      star5(64, 2.4, 5.4, "#ffd45e", "tb-twinkle") + `<circle class="tb-twinkle" cx="51" cy="5.4" r="1.4" fill="#fffaf3" stroke="${O}" stroke-width="0.8"/>`,
    medal: () => `<circle cx="60" cy="61" r="12.6" fill="#cfeaff"/>` + cloud(66.6, 55.4, 3.4, "#fffaf3") +
      `<path d="M47.6 69.4C52 66.6 56 67.4 60 67.2S68 66.4 72.4 69.4V75H47.6Z" fill="#8fdc6a"/>` +
      `<path d="M60 67.6C60 63.4 59 60.6 57.6 58.4" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M60 67.6C60 63.4 59 60.6 57.6 58.4" fill="none" stroke="#6cc35a" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M58.8 62C55.8 63.6 52.2 62.6 51.4 59.4C54.6 58.4 57.8 59.4 58.8 62Z" fill="#8fdc6a" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<path d="M58.2 59.2C59.4 55.8 63 54.4 66 55.8C65 59 61.6 60.4 58.2 59.2Z" fill="#a8e68a" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`,
    band: () => `<path d="M20 43H100V56H20Z" fill="#a9d6f6" stroke="${O}" stroke-width="1.5"/>` +
      `<path d="M20 56V52.4q4-5.4 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0V56Z" fill="#fffaf3" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>` +
      [30, 46, 62, 78, 94].map((x, k) => star5(x, 47.2, 2.2, k % 2 ? "#ffb8dc" : "#ffd45e")).join(""),
    handle: (c, u) => `<g class="tb-swing" style="transform-origin:15px 70px"><path d="M15 70V75.6" stroke="${O}" stroke-width="1.4"/>${u.endsWith("l") ? moonC(14.4, 81, 5, "#fff4c4") : star5(15, 81, 5.6, "#ffd45e")}</g>`,
    plinth: () => [139.4, 136.6, 133.8].map((y) => `<rect x="25.6" y="${y}" width="12.8" height="3.2" rx="1.6" fill="#f2c27a" stroke="${O}" stroke-width="1.2"/>`).join("") +
      `<path d="M27.4 134.2H36.6V135.8C35.6 135.8 35.6 137.6 34.6 137.6C33.6 137.6 33.6 135.8 32.4 135.8H27.4Z" fill="#c9803a"/><rect x="30.2" y="131.6" width="3.6" height="2.4" rx="0.6" fill="#ffe08a" stroke="${O}" stroke-width="1"/>` +
      `<rect x="51" y="130.6" width="2.4" height="2" rx="0.6" fill="#ffd45e" stroke="${O}" stroke-width="0.9"/><circle cx="52.2" cy="137.6" r="4.8" fill="#fffaf3" stroke="${O}" stroke-width="1.4"/><path d="M52.2 137.6V134.6M52.2 137.6H54.6" stroke="${O}" stroke-width="1" stroke-linecap="round"/>` +
      `<path d="M69.6 132C72.6 135.6 73.8 137.6 73.8 139A4.2 4.2 0 0 1 65.4 139C65.4 137.6 66.6 135.6 69.6 132Z" fill="#8fd0f6" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/><path d="M67.6 138.4A2 2 0 0 0 68.6 140.4" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round"/>` +
      `<path d="M88 142.6V136.6" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><path d="M88 142.6V136.6" stroke="#6cc35a" stroke-width="1.1" stroke-linecap="round"/>` +
      `<path d="M88 137.4C85.6 138.4 83 137.6 82.6 135.2C85 134.6 87.4 135.4 88 137.4Z" fill="#8fdc6a" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/><path d="M88 136.4C89 133.8 91.8 133 93.6 134.2C92.8 136.6 90.2 137.4 88 136.4Z" fill="#a8e68a" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>`,
  };

  // Every cup: id (saved trophies use it), name, n (a track joins with track.cup = n), bg (its card colour) and trophy.
  // A new cup: give it its own entry here with
  // a trophy object like SUNNY's (only the parts that differ; see "each cup's own trophy" above) and point its tracks at n.
  const CUPS = [
    { id: "sunny", name: "Sunny Cup", n: 1, trophy: SUNNY },
    { id: "jolly", name: "Jolly Cup", n: 2, bg: "#ffc2cf", trophy: JOLLY },
    // full: its Grand Prix opens once it has all 4 tracks (till then the card says so; Single Race has them already)
    { id: "yummy", name: "Yummy Cup", n: 3, bg: "#ffd9a8", trophy: YUMMY, full: true },
    { id: "tides", name: "Tides Cup", n: 4, bg: "#b4ece6", trophy: TIDES, full: true },
    { id: "magic", name: "Magic Nights", n: 5, bg: "#d4cdf6", trophy: MAGIC, full: true },   // Snowy Holiday Village, Giant Library, Twinkle City Rooftops, Starry Moon Run
    { id: "home", name: "Hometown Cup", n: 6, bg: "#cdeab0", trophy: HOMETOWN, full: true },   // Around the Town, Hamster Hideaway, Hoodoo Badlands, Tiny in My Room (update 2, 2026-12-28)
    { id: "daydream", name: "Daydream Cup", n: 7, bg: "#c4dcff", trophy: DAYDREAM, full: true },   // Pancake Peaks, Tick Tock Speedway, Splash Slide Park, Up the Beanstalk (the journey finale)
  ];

  // ---------- the friends' drawings ----------
  // Each copy of a drawing in the page needs its own ids: the closet art draws its outlines through clip paths, and two
  // copies sharing one id both use whichever copy comes first (a hidden screen's, often), which thickened the head lines
  // and lost Cheese's chin line. So every friend drawing here is drawn fresh (visit.js makes its ids unique per call),
  // and any drawing put in the page by someone else gets its ids renamed as it arrives (the menu tiles, the results).
  const V = () => window.COZY_VISIT;
  const FRAME = {};   // each friend's head-and-shoulders frame (visit.js portrait: ears and hats in, so Daisy keeps her ears)
  function frames() { const v = V(); if (!v || !v.portrait) return; R().friends().forEach((f) => { v.portrait(f.id).then((b) => { if (b) FRAME[f.id] = b; }, () => {}); }); }
  function mini(id) {
    const v = V(), box = FRAME[id] || (v && v.faceBox && v.faceBox(id));
    return (v && box && v.drawFriend(id, { viewBox: box })) || R().face(id);
  }
  // the whole friend, standing: every friend is drawn on the same house body with their feet at y 240, so one frame fits
  // all of them with the feet on the bottom edge (the svg lets ears, hats and tails spill over the frame, never cut)
  const BODY_BOX = "-30 -40 260 281";
  function body(id) { const v = V(); return (v && v.drawFriend(id, { viewBox: BODY_BOX })) || R().face(id); }
  let UID = 0;
  function uniq(svg) {
    if (svg.dataset.uq) return; svg.dataset.uq = "1";
    const els = svg.querySelectorAll("[id]"); if (!els.length) return;
    const map = {}, k = "u" + (++UID) + "_";
    els.forEach((e) => { map[e.id] = k + e.id; e.id = k + e.id; });
    const fix = (v) => v.replace(/url\(#([^)]+)\)/g, (a, x) => (map[x] ? `url(#${map[x]})` : a)).replace(/^#(.+)$/, (a, x) => (map[x] ? "#" + map[x] : a));
    svg.querySelectorAll("*").forEach((e) => { for (const at of e.attributes) if (at.value.includes("#")) { const v = fix(at.value); if (v !== at.value) e.setAttribute(at.name, v); } });
  }
  const uniqIn = (root) => { if (root.nodeType !== 1) return; if (root.tagName === "svg") uniq(root); else root.querySelectorAll("svg").forEach(uniq); };
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) uniqIn(n); }).observe(document.body, { childList: true, subtree: true });
  uniqIn(document.body);

  // ---------- other drawings ----------
  const FLAG = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 8v50" stroke="#7a4e32" stroke-width="5" stroke-linecap="round"/><path d="M16 10c10-5 18 5 30 0v26c-12 5-20-5-30 0Z" fill="#fffaf3" stroke="#7a4e32" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M16 10c3.3-1.7 6.7-1.3 10 0v8.7c-3.3-1.3-6.7-1.7-10 0Z M36 10.7c3.3 1.1 6.7 1 10-.7v8.7c-3.3 1.7-6.7 1.8-10 .7Z M26 18.7c3.3 1.3 6.7 2.7 10 1.3v8.7c-3.3 1.4-6.7 0-10-1.3Z M16 27.3c3.3-1.7 6.7-1.3 10 0V36c-3.3-1.3-6.7-1.7-10 0Z M36 28.7c3.3 1.1 6.7 1 10-.7V36c-3.3 1.7-6.7 1.8-10 .7Z" fill="#3a2f35"/></svg>`;
  const ARROW = { up: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5 14 11H2Z" fill="#45b85a" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    down: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.5 2 5h12Z" fill="#ff8a6b" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    same: `<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="6.5" width="10" height="3.4" rx="1.7" fill="#e4d6c4" stroke="#7a4e32" stroke-width="1.4"/></svg>` };

  // ---------- the cup itself ----------
  let cup = null;   // { def, tracks, race, rivals: [ids], pts: {id: n}, last: {id: place in the last race}, names: {id: name}, me }
  const active = () => !!cup;
  function start(def) {
    if (def.full && cupTracks(def).length < CUP_SIZE) return;   // not open yet (see CUPS)
    const r = R(), me = r.pick(), pool = r.friends().filter((f) => f.id !== me).map((f) => f.id);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const ids = [me].concat(pool.slice(0, 7)), pts = {}, names = {};
    ids.forEach((id) => { pts[id] = 0; names[id] = (r.friends().find((f) => f.id === id) || {}).name || id; });
    cup = { def, tracks: cupTracks(def), race: 0, rivals: pool.slice(0, 7), pts, last: {}, names, me, prev: null };
    r.race(cup.tracks[0].id);
  }
  // the order of the cup table: most points first; a tie goes to whoever did better in the last race
  const table = () => Object.keys(cup.pts).sort((a, b) => (cup.pts[b] - cup.pts[a]) || ((cup.last[a] ?? 9) - (cup.last[b] ?? 9)));
  // game.js asks for the seven rivals each race: the first race in a shuffled grid, then the friends lowest in the table
  // start nearest the front (the quick end of the grid), so the cup stays close and friendly
  function rivals(me, friends) {
    if (!cup || me.id !== cup.me) return null;
    let ids = cup.rivals.slice();
    if (cup.race > 0) { const t = table(); ids.sort((a, b) => t.indexOf(b) - t.indexOf(a)); }
    return ids.map((id) => friends.find((f) => f.id === id)).filter(Boolean);
  }
  function raceDone(order) {
    if (!cup) return;
    cup.prev = table();
    const add = {};
    order.forEach((k, i) => { add[k.id] = POINTS[i] || 0; cup.pts[k.id] = (cup.pts[k.id] || 0) + add[k.id]; cup.last[k.id] = i; });
    cup.add = add; cup.race++;
    if (cup.race >= cup.tracks.length) podium(); else standings();
  }

  // ---------- the standings card between races ----------
  let stTimers = [];
  function standings() {
    const r = R(), t = table(), prev = cup.prev, done = cup.tracks[cup.race - 1], next = cup.tracks[cup.race];
    $("stTitle").textContent = `${cup.def.name} standings`;
    $("stSub").textContent = `After race ${cup.race} of ${cup.tracks.length}, ${done.name}`;
    $("stNext").textContent = `Next: ${next.name}`;
    const list = $("stList");
    list.innerHTML = t.map((id) => `<div class="st-row${id === cup.me ? " me" : ""}" data-id="${id}"><b class="pos"></b><span class="mini">${mini(id)}</span>` +
      `<span class="nm">${cup.names[id]}${id === cup.me ? " (you)" : ""}</span><span class="gain">+${cup.add[id] || 0}</span><span class="pts">0</span><span class="mv"></span></div>`).join("");
    r.show("standings");
    window.MUSIC && MUSIC.menu();
    stTimers.forEach(clearTimeout); stTimers = [];
    const rows = [...list.children], byId = {}; rows.forEach((el) => { byId[el.dataset.id] = el; });
    const before = cup.race === 1 ? cup.prev.slice().sort((a, b) => cup.names[a].localeCompare(cup.names[b])) : prev;   // race 1: nobody had points yet
    const oldPts = (id) => cup.pts[id] - (cup.add[id] || 0);
    // first the table as it was, then everyone slides to their new place while the points count up
    place(rows.map((el) => el.dataset.id), before, byId, true);
    rows.forEach((el) => { el.querySelector(".pts").textContent = oldPts(el.dataset.id); el.querySelector(".pos").textContent = before.indexOf(el.dataset.id) + 1; });
    list.classList.remove("go"); void list.offsetWidth;
    stTimers.push(setTimeout(() => {
      if (!cup) return;
      list.classList.add("go");
      place(rows.map((el) => el.dataset.id), t, byId, false);
      rows.forEach((el) => {
        const id = el.dataset.id, now = t.indexOf(id), was = prev.indexOf(id);
        el.querySelector(".pos").textContent = now + 1;
        countUp(el.querySelector(".pts"), oldPts(id), cup.pts[id]);
        const mv = el.querySelector(".mv");
        if (cup.race > 1) {
          const d = was - now;
          mv.innerHTML = (d > 0 ? ARROW.up : d < 0 ? ARROW.down : ARROW.same) + (d ? `<i>${Math.abs(d)}</i>` : "");
          mv.className = "mv " + (d > 0 ? "up" : d < 0 ? "down" : "same");
        }
      });
      if (window.SND) SND.lap();
    }, 650));
  }
  // where each row sits: two columns of four (one column on a narrow screen), sliding into place
  function place(ids, order, byId, instant) {
    const list = $("stList"), cols = list.clientWidth < 440 ? 1 : 2, per = Math.ceil(order.length / cols);
    const rh = parseFloat(getComputedStyle(list).getPropertyValue("--rh")) || 34;
    list.style.height = per * rh + "px";
    ids.forEach((id) => {
      const i = order.indexOf(id), c = Math.floor(i / per), el = byId[id];
      el.style.transition = instant ? "none" : "";
      el.style.width = `calc(${100 / cols}% - ${cols > 1 ? 6 : 0}px)`;
      el.style.transform = `translate(calc(${c * 100}% + ${c * 12}px), ${(i % per) * rh}px)`;
    });
  }
  function countUp(el, a, b) {
    const t0 = performance.now(), dur = 700;
    const tick = () => { const p = Math.min(1, (performance.now() - t0) / dur); el.textContent = Math.round(a + (b - a) * p); if (p < 1) requestAnimationFrame(tick); };
    if (b > a) requestAnimationFrame(tick); else el.textContent = b;
  }
  $("stNext").addEventListener("click", () => { if (cup) R().race(cup.tracks[cup.race].id); });
  $("stQuit").addEventListener("click", () => askQuit("standings"));

  // ---------- leaving mid-cup (always asks first) ----------
  let quitBack = null;
  function askQuit(back) {
    quitBack = back; $("qtTitle").textContent = `Leave the ${cup ? cup.def.name : "cup"}?`;
    R().show("quitCard"); $("qtStay").focus();
  }
  $("qtStay").addEventListener("click", () => R().show(quitBack || "pauseCard"));
  $("qtLeave").addEventListener("click", () => { cup = null; stTimers.forEach(clearTimeout); R().toMenu(); });

  // ---------- the cup podium: a long, showy finish ----------
  // 0.4 s third rises, 1.4 s second, 2.5 s first, 3.4 s the trophy lands with a burst of confetti, then a kind line for
  // every place from eighth up to first, then your own line and the buttons. A tap after 1.2 s jumps to the end.
  const SKIP_AT = 1.2;
  let show = null;
  const TRO = $("csTrophy");
  function podium() {
    const r = R(), t = table(), meAt = t.indexOf(cup.me), def = cup.def;
    // the trophy for you (top three), kept for this racer
    if (meAt < 3) {
      const m = MEDAL[meAt], c = (won[cup.me] = won[cup.me] || {}), w = (c[def.id] = c[def.id] || {});
      w[m] = (w[m] || 0) + 1; saveWon();
    }
    $("csTitle").textContent = def.name;
    TRO.remove();   // the big trophy is kept aside while the steps are made afresh, then goes back above the winner
    // the podium: each of the top three stands on their block, whole, with their trophy above them (the cup's own
    // trophy, big and gold, lands over the winner)
    $("csPodium").innerHTML = [1, 0, 2].map((i) => { const id = t[i]; return `<div class="cs-step p${i + 1}${id === cup.me ? " me" : ""}">` +
      `<div class="cs-top">${i ? `<div class="cs-medal">${trophy(def, MEDAL[i], "card")}</div>` : ""}</div>` +
      `<div class="cs-fig">${body(id)}</div><div class="cs-blk"><b>${r.ORD[i]}</b><em>${cup.names[id]}</em></div></div>`; }).join("");
    TRO.innerHTML = trophy(def, "gold", "big");
    document.querySelector("#csPodium .p1 .cs-top").appendChild(TRO);
    $("csList").innerHTML = t.map((id, i) => `<li class="${id === cup.me ? "me" : ""}" data-i="${i}"><b>${r.ORD[i]}</b><span class="mini">${mini(id)}</span>` +
      `<span class="nm">${cup.names[id]}</span><span class="pts">${cup.pts[id]}</span><span class="kl">${KIND[i]}</span></li>`).join("");
    $("csMe").textContent = ME_LINE[Math.min(7, meAt)](cup.names[cup.me], def.name);
    const wrap = $("cupShow");
    wrap.className = "screen"; wrap.dataset.me = String(meAt);
    r.show("cupShow"); r.idle();
    if (window.MUSIC) MUSIC.results();   // the podium jingle
    show = { t0: performance.now(), done: false, stage: -1, fx: [], last: performance.now(), skip: false, cupId: def.id };
    cup = null;   // the cup is over: the menu and Race again start fresh
    fit(); aim(); requestAnimationFrame(showFrame);
  }
  const STAGES = [[0.4, "s3"], [1.4, "s2"], [2.5, "s1"], [3.4, "trophy"], [4.1, "list"], [6.9, "me"]];
  function showFrame(now) {
    if (!show || $("cupShow").hidden) { show = null; return; }
    const t = (now - show.t0) / 1000, wrap = $("cupShow");
    while (show.stage + 1 < STAGES.length && t >= STAGES[show.stage + 1][0]) { show.stage++; stageOn(STAGES[show.stage][1]); }
    if (t > SKIP_AT && show.stage < STAGES.length - 1) wrap.classList.add("can-skip"); else wrap.classList.remove("can-skip");
    // the kind lines, eighth up to first
    if (show.stage >= 4) {
      const items = [...$("csList").children], n = items.length, k = Math.floor((t - 4.1) / 0.32);
      items.forEach((li) => { if (n - 1 - +li.dataset.i <= k) li.classList.add("on"); });
    }
    // confetti: a gentle drizzle from the start, a big burst when the trophy lands, and it keeps falling softly
    const dt = Math.min(0.05, (now - show.last) / 1000); show.last = now;
    const rate = t < 3.4 ? 14 : t < 5 ? 60 : 22;
    for (let i = 0; i < rate * dt * 2; i++) if (Math.random() < 0.5) show.fx.push(conf(false));
    drawFx(dt, t);
    requestAnimationFrame(showFrame);
  }
  function stageOn(s) {
    const wrap = $("cupShow");
    wrap.classList.add(s);
    const SND = window.SND;
    if (s === "s3" || s === "s2") SND && SND.lap();
    if (s === "s1") SND && SND.fanfare();
    if (s === "trophy") { for (let i = 0; i < 90; i++) show.fx.push(conf(true)); SND && SND.star && SND.star(3); }
    if (s === "list") SND && SND.tick && SND.tick();
    if (s === "me") { wrap.classList.remove("can-skip"); show.done = true; const b = $("csAgain"); if (b && !matchMedia("(pointer: coarse)").matches) b.focus(); }
  }
  function skipShow() {
    if (!show || show.done) return;
    if ((performance.now() - show.t0) / 1000 < SKIP_AT) return;
    STAGES.forEach(([, s], i) => { if (i > show.stage) $("cupShow").classList.add(s); });
    if (show.stage < 3) for (let i = 0; i < 60; i++) show.fx.push(conf(true));
    show.stage = STAGES.length - 1; show.done = true; show.t0 = performance.now() - 7000;
    [...$("csList").children].forEach((li) => li.classList.add("on"));
    $("cupShow").classList.remove("can-skip");
  }
  $("cupShow").addEventListener("pointerdown", (e) => { if (show && !show.done && !e.target.closest("button")) skipShow(); });
  addEventListener("keydown", (e) => { if (show && !show.done && !$("cupShow").hidden && (e.code === "Space" || e.code === "Enter" || e.code === "Escape")) { e.preventDefault(); skipShow(); } });
  $("csMenu").addEventListener("click", () => { show = null; R().toMenu(); });
  $("csAgain").addEventListener("click", () => { const def = CUPS.find((c) => c.id === (show && show.cupId)) || CUPS[0]; show = null; start(def); });

  // the confetti canvas behind the podium
  const fx = $("cupFx"), fg = fx.getContext("2d");
  let FW = 0, FH = 0, FD = 1;
  // where the winner stands: the sunbeams turn round them and the trophy's confetti bursts from there
  function aim() {
    const b = document.querySelector("#csPodium .p1 .cs-top"), r = b && b.getBoundingClientRect();   // where the trophy lands (its slot does not move)
    if (show) { show.cx = r && r.width ? r.left + r.width / 2 : FW * 0.3; show.cy = r && r.width ? r.top + r.height * 0.42 : FH * 0.4; }
  }
  // sized by the page's own layout, not innerWidth/innerHeight (an iPhone can keep those the old way round after a turn)
  function fit() {
    const r = fx.getBoundingClientRect(), de = document.documentElement;
    FD = Math.min(2, devicePixelRatio || 1); FW = Math.round(r.width || de.clientWidth || innerWidth); FH = Math.round(r.height || de.clientHeight || innerHeight);
    fx.width = Math.round(FW * FD); fx.height = Math.round(FH * FD);
  }
  const refit = () => { if (show) { fit(); aim(); } };
  addEventListener("resize", () => { refit(); setTimeout(refit, 300); setTimeout(refit, 1000); });
  addEventListener("orientationchange", () => { setTimeout(refit, 300); setTimeout(refit, 1000); });
  const CCOL = ["#ff5f9e", "#ffd45e", "#2fa8f0", "#45b85a", "#a77bf0", "#ff8a3c", "#fffaf3"];
  function conf(burst) {
    const c = CCOL[Math.floor(Math.random() * CCOL.length)];
    if (burst) {   // out of the trophy, up and over
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 300 + Math.random() * 420;
      return { c, x: show.cx, y: show.cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, s: 7 + Math.random() * 7, life: 3 + Math.random(), t: 0, round: Math.random() < 0.3 };
    }
    return { c, x: Math.random() * FW, y: -12, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 90, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, s: 6 + Math.random() * 6, life: 6, t: 0, round: Math.random() < 0.25 };
  }
  function drawFx(dt, t) {
    fg.setTransform(FD, 0, 0, FD, 0, 0); fg.clearRect(0, 0, FW, FH);
    // soft turning sunbeams behind the stage
    const cx = show.cx, cy = show.cy;
    fg.save(); fg.translate(cx, cy); fg.rotate(t * 0.15); fg.fillStyle = "rgba(255,250,243,.28)";
    for (let i = 0; i < 12; i++) { fg.rotate(Math.PI / 6); fg.beginPath(); fg.moveTo(0, 0); fg.lineTo(FW, -FW * 0.13); fg.lineTo(FW, FW * 0.13); fg.closePath(); fg.fill(); }
    fg.restore();
    const list = show.fx;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i]; p.t += dt; if (p.t > p.life || p.y > FH + 20) { list.splice(i, 1); continue; }
      p.vy += 380 * dt * (p.vy < 120 ? 1 : 0.15); p.vx *= Math.exp(-dt * 1.2); p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      fg.save(); fg.translate(p.x, p.y); fg.rotate(p.rot); fg.fillStyle = p.c; fg.strokeStyle = "#7a4e32"; fg.lineWidth = 1.2;
      const sq = Math.abs(Math.cos(p.t * 6 + p.rot));   // a flutter: it turns as it falls (a squash, not a flip of the scene)
      if (p.round) { fg.beginPath(); fg.arc(0, 0, p.s * 0.45, 0, Math.PI * 2); fg.fill(); fg.stroke(); }
      else { fg.fillRect(-p.s / 2, -p.s * 0.25 * (0.4 + sq * 0.6), p.s, p.s * 0.5 * (0.4 + sq * 0.6)); fg.strokeRect(-p.s / 2, -p.s * 0.25 * (0.4 + sq * 0.6), p.s, p.s * 0.5 * (0.4 + sq * 0.6)); }
      fg.restore();
    }
    if (list.length > 400) list.splice(0, list.length - 400);
  }

  // ---------- the mode picker: Grand Prix or Single Race ----------
  function modes() {
    frames();   // the friends' picture frames, ready for the standings and the podium
    const r = R(), name = (r.friends().find((f) => f.id === r.pick()) || {}).name || "";
    $("mdOnePic").innerHTML = FLAG;
    // one Grand Prix card for each cup that has a track (the first card is the page's own #mdCup; the others are made here)
    document.querySelectorAll(".mode.gp.extra").forEach((b) => b.remove());
    const live = CUPS.filter((d) => cupTracks(d).length);
    live.forEach((def, k) => {
      let b = $("mdCup");
      if (k) { b = $("mdCup").cloneNode(true); b.id = "mdCup" + (k + 1); b.classList.add("extra"); b.querySelectorAll("[id]").forEach((e) => { e.id = e.id + (k + 1); }); $("mdOne").before(b); b.addEventListener("click", () => { if (window.SND) SND.unlock(); start(def); }); }
      b.dataset.cup = def.id; b.style.background = def.bg || "";
      const tr = cupTracks(def), w = cupWon(r.pick(), def.id), got = MEDAL.filter((m) => w[m]), q = (sel) => b.querySelector(sel);
      const shut = !!def.full && tr.length < CUP_SIZE;   // a cup still being built: its Grand Prix waits for all 4 tracks
      b.disabled = shut; b.style.opacity = shut ? "0.9" : ""; b.style.cursor = shut ? "default" : "";
      q(".mpic").innerHTML = trophy(def, "gold", "card"); q(".mt").textContent = def.name;
      q(".mb").textContent = shut ? `${tr.map((x) => x.name).join(", ")}. More tracks coming! Race ${tr.length === 1 ? "it" : "them"} in Single Race.`
        : `Grand Prix: ${tr.length} race${tr.length === 1 ? "" : "s"}, ${tr.map((x) => x.name).join(", ")}${tr.length < CUP_SIZE ? ". More tracks coming!" : ""}`;
      q(".mw").innerHTML = shut ? "<span>The Grand Prix opens with 4 tracks</span>" : got.length ? `<span class="tw">${got.map((m) => `<span class="tr">${trophy(def, m)}${w[m] > 1 ? `<i>x${w[m]}</i>` : ""}</span>`).join("")}</span><span>${name}'s trophies</span>`
        : `<span>Win a trophy for ${name}</span>`;
    });
    document.querySelector(".mode-list").classList.toggle("cups3", live.length > 1); document.querySelector(".mode-list").classList.toggle("cups4", live.length > 2); document.querySelector(".mode-list").classList.toggle("cups5", live.length > 3); document.querySelector(".mode-list").classList.toggle("cups6", live.length > 4); document.querySelector(".mode-list").classList.toggle("cups7", live.length > 5); document.querySelector(".mode-list").classList.toggle("cups8", live.length > 6);
    r.show("modes");
    if (!matchMedia("(pointer: coarse)").matches) $("mdCup").focus();
  }
  $("mdBack").addEventListener("click", () => R().openMenu());
  $("mdCup").addEventListener("click", () => { if (window.SND) SND.unlock(); start(CUPS.find((c) => c.id === $("mdCup").dataset.cup) || CUPS[0]); });
  $("mdOne").addEventListener("click", () => R().openTracks());

  // the menu: a little trophy on each racer who has won one (their best: gold, then silver, then bronze)
  function menu() {
    document.querySelectorAll("#pick .pal").forEach((b) => {
      const best = bestMedal(b.dataset.id); let t = b.querySelector(".cup-badge");
      if (!best) { if (t) t.remove(); return; }
      if (!t) { t = document.createElement("span"); t.className = "cup-badge"; b.appendChild(t); }
      t.innerHTML = trophy(best.def, best.m); t.title = `Won a ${MEDAL_NAME[best.m]} ${best.def.name} trophy`;
    });
  }

  return { active, rivals, raceDone, askQuit, modes, menu, POINTS, CUPS, cupTracks, start,
    // test hooks
    get state() { return cup ? { race: cup.race, of: cup.tracks.length, pts: Object.assign({}, cup.pts), table: table() } : null; },
    get show() { return show ? { stage: show.stage, done: show.done } : null; },
    won: () => won, skip: skipShow, trophy: (cupId, m, size) => trophy(CUPS.find((c) => c.id === cupId), m, size), body, mini };
})();
