/* Castles in the Sky: the page backdrop behind everything.
   A pastel sunset sky (peach, pink, lavender) over layered misty mountains: a far range with snowcaps and a rosy
   rim light on the sun side, mist between the ranges, a few tiny floating castles far away, a nearer range, soft
   rolling foothills and a cloud bank at the bottom. Nothing floats over the board: the clouds stay in the bank.
   The win turns it to deep sunset, dusk and night (body classes cs-deep / cs-dusk / cs-night): the sky layers
   cross-fade, the colours shift (css/glow.css), windows in the far castles light and the stars come out.
   Gentle motion: the cloud bank drifts, the far mist drifts slowly the other way, stars twinkle. Reduced motion: still. */
(function () {
  'use strict';
  const O = '#7a4e32';
  const f = (n) => +n.toFixed(1);
  let seed = 20270102;
  const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  const ridge = (pts, base = 900) => `M0,${base} L` + pts.map(([x, y]) => `${x},${y}`).join(' L') + ` L400,${base} Z`;
  // a snowcap on a peak: a jagged cap hanging down from the tip
  const cap = (x, y, w, h) => `M${x},${y} L${f(x + w * .55)},${f(y + h * .62)} L${f(x + w * .9)},${f(y + h)} L${f(x + w * .5)},${f(y + h * .78)} L${f(x + w * .18)},${f(y + h * 1.12)} L${f(x - w * .2)},${f(y + h * .8)} L${f(x - w * .52)},${f(y + h * 1.02)} L${f(x - w * .78)},${f(y + h * .7)} Z`;

  // each peak gets a lit face (sun side, left) and a shade face (right), made from its two ridge neighbours,
  // so both stay inside the mountain
  const faces = (pts, peaks) => peaks.map(([x, y]) => {
    const i = pts.findIndex((p) => p[0] === x && p[1] === y), L = pts[i - 1], Rr = pts[i + 1];
    const depth = Math.max(L[1], Rr[1]) - y;
    return { lit: `M${x},${y} L${L[0]},${L[1]} L${f(x - 2)},${f(y + depth * 1.5)} Z`, shade: `M${x},${y} L${Rr[0]},${Rr[1]} L${f(x + 2)},${f(y + depth * 1.5)} Z` };
  });
  const FAR = [[0, 618], [22, 600], [40, 610], [62, 586], [84, 560], [100, 580], [116, 574], [134, 592], [160, 540], [184, 568], [200, 560], [222, 584], [246, 596], [268, 572], [288, 552], [306, 574], [322, 566], [344, 590], [366, 576], [384, 592], [400, 582]];
  const MID = [[0, 676], [20, 664], [44, 672], [70, 644], [96, 626], [118, 648], [140, 640], [166, 662], [196, 650], [222, 666], [250, 634], [270, 622], [292, 644], [316, 656], [340, 628], [362, 614], [384, 636], [400, 630]];

  // a tiny distant floating castle (flat, no outline, tinted by the haze; its windows light at dusk)
  const farCastle = (x, y, k) => `<g class="cs-far">` +
    `<path d="M${f(x - k)},${y} L${f(x - .8 * k)},${f(y + .35 * k)} L${f(x - .3 * k)},${f(y + .6 * k)} L${x},${f(y + 1.1 * k)} L${f(x + .35 * k)},${f(y + .55 * k)} L${f(x + .85 * k)},${f(y + .3 * k)} L${f(x + k)},${y} Z" class="rk"/>` +
    `<path d="M${f(x - .95 * k)},${f(y + .02 * k)} Q${x},${f(y - .16 * k)} ${f(x + .95 * k)},${f(y + .02 * k)} Z" class="gr"/>` +
    `<rect x="${f(x - .45 * k)}" y="${f(y - .5 * k)}" width="${f(.9 * k)}" height="${f(.5 * k)}" class="wl"/><rect x="${f(x - .18 * k)}" y="${f(y - .9 * k)}" width="${f(.36 * k)}" height="${f(.9 * k)}" class="wl"/>` +
    `<path d="M${f(x - .26 * k)},${f(y - .9 * k)} L${x},${f(y - 1.45 * k)} L${f(x + .26 * k)},${f(y - .9 * k)} Z M${f(x - .6 * k)},${f(y - .5 * k)} L${f(x - .45 * k)},${f(y - .82 * k)} L${f(x - .3 * k)},${f(y - .5 * k)} Z M${f(x + .3 * k)},${f(y - .5 * k)} L${f(x + .45 * k)},${f(y - .82 * k)} L${f(x + .6 * k)},${f(y - .5 * k)} Z" class="rf"/>` +
    `<g class="lt"><rect x="${f(x - .05 * k)}" y="${f(y - .7 * k)}" width="${f(.1 * k)}" height="${f(.14 * k)}"/><rect x="${f(x - .33 * k)}" y="${f(y - .34 * k)}" width="${f(.08 * k)}" height="${f(.11 * k)}"/><rect x="${f(x + .25 * k)}" y="${f(y - .34 * k)}" width="${f(.08 * k)}" height="${f(.11 * k)}"/></g></g>`;

  function stars() {
    let s = '';
    for (let k = 0; k < 90; k++) {
      const x = r() * 400, y = r() * 560, big = r() < 0.16, d = (r() * 4).toFixed(1);
      s += big ? `<g class="cs-tw" style="animation-delay:-${d}s">${CASTLES.spark(f(x), f(y), f(2.6 + r() * 2.4), '#fff3c4', 0.95)}</g>`
        : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.6 + r() * 1.1)}" fill="#fff6dd" opacity="${(0.45 + r() * 0.5).toFixed(2)}"${r() < 0.3 ? ` class="cs-tw" style="animation-delay:-${d}s"` : ''}/>`;
    }
    return s;
  }

  const FAR_PEAKS = [[84, 560, 14, 16], [160, 540, 17, 20], [288, 552, 15, 18], [62, 586, 8, 9], [322, 566, 8, 9]];
  const MID_PEAKS = [[96, 626, 12, 12], [270, 622, 12, 13], [362, 614, 11, 12]];
  const svg = `<svg class="cs-land" viewBox="0 0 400 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g class="cs-stars">${stars()}</g>
    <g transform="translate(0 56)"><g class="cs-sun"><circle cx="62" cy="604" r="46" class="halo"/><circle cx="62" cy="604" r="30" class="disc"/></g>
    <path class="cs-moon" d="M338,92 a24,24 0 1,0 16,42 a19,19 0 1,1 -16,-42 Z"/>
    <path class="cs-m1" d="${ridge(FAR)}"/>
    <g class="cs-rim">${faces(FAR, FAR_PEAKS).map((q) => `<path d="${q.lit}"/>`).join('')}</g><g class="cs-shade">${faces(FAR, FAR_PEAKS).map((q) => `<path d="${q.shade}"/>`).join('')}</g>
    <g class="cs-snow">${FAR_PEAKS.map(([x, y, w, h]) => `<path d="${cap(x, y, w, h)}"/>`).join('')}</g>
    <path class="cs-mist m1" d="M-60,612 Q20,598 100,610 T260,606 T420,612 T560,608 L560,640 L-60,640 Z"/>
    ${farCastle(210, 606, 9)}${farCastle(44, 622, 6)}${farCastle(352, 602, 7)}
    <path class="cs-m2" d="${ridge(MID)}"/>
    <g class="cs-rim2">${faces(MID, MID_PEAKS).map((q) => `<path d="${q.lit}"/>`).join('')}</g><g class="cs-shade">${faces(MID, MID_PEAKS).map((q) => `<path d="${q.shade}"/>`).join('')}</g>
    <g class="cs-snow2">${MID_PEAKS.map(([x, y, w, h]) => `<path d="${cap(x, y, w, h)}"/>`).join('')}</g>
    <path class="cs-mist m2" d="M-60,664 Q40,652 120,662 T300,660 T460,664 L460,690 L-60,690 Z"/>
    <path class="cs-m3" d="M0,900 L0,716 Q40,698 90,706 Q150,716 200,700 Q260,684 320,702 Q366,714 400,700 L400,900 Z"/>
    <path class="cs-m4" d="M0,900 L0,752 Q60,738 130,748 Q200,758 260,742 Q330,728 400,744 L400,900 Z"/>
    </g>
    <g class="cs-bank">${CASTLES.cloud(30, 800, 150)}${CASTLES.cloud(170, 818, 180)}${CASTLES.cloud(330, 800, 170)}${CASTLES.cloud(240, 776, 110)}${CASTLES.cloud(70, 776, 100)}${CASTLES.cloud(400, 840, 160)}</g>
  </svg>`;

  const layer = document.createElement('div');
  layer.className = 'cs-back';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<div class="cs-sky day"></div><div class="cs-sky deep"></div><div class="cs-sky dusk"></div><div class="cs-sky night"></div>' + svg;
  const sky = document.getElementById('page-sky');
  if (sky) sky.after(layer); else document.body.prepend(layer);
  // the win's phases: '' (day), 'deep', 'dusk', 'night'
  window.CastleScene = {
    phase(p) { document.body.classList.remove('cs-deep', 'cs-dusk', 'cs-night'); if (p) document.body.classList.add('cs-' + p); },
  };
  void O;
})();
