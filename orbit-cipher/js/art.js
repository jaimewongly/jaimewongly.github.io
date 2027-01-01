/* Moon Dials: every drawing, as SVG strings. Flat fills, the one house outline (#7a4e32), no gradients or glows.
 * The board is a painted ceiling seen from below: a royal night-blue dome with gold-leaf stars inside a gilded rim,
 * gold-leaf ring tracks with notches, a painted planet riding each track and a dotted silhouette where it belongs.
 * Under it all is the real night sky, which shows when the dome slides open at the win. */
(function () {
  "use strict";
  const O = "#7a4e32";
  const R2 = (n) => Math.round(n * 100) / 100;
  const ST = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  // the board's world: 400 x 400, the dome's middle at (200, 200)
  const C = 200, DOME = 186, RIM = 199;
  // the night-blue dome (Jaime's pick, 2026-12-29: "the beautiful high contrast between the gold and the sort of
  // almost royal blue"): a deep royal-blue ceiling with gold-leaf ring tracks, a navy border band with gold dots,
  // inside a gilded rim. The real sky behind it is a darker ink blue, so the dome's opening reads at the win.
  const COL = {
    lapis: "#1f2a66", lapisLight: "#24306f", lapisDark: "#1b255d", gore: "#2e3b80", hole: "#131942",
    gold: "#f0c75a", goldDeep: "#e0a83e", track: "#e8b443", trackLine: O, border: "#2a3679", borderDot: "#f0c75a",
    rim: "#e3ab3c", rimLight: "#f8dc8a", rimDeep: "#b98222", cream: "#fff4e0", dash: "#fff1cf",
    night: "#0f1331", nightLight: "#161b40", star: "#fff2cf", farStar: "#8f93c6", wood: "#6b4630", sky: "#0f1331",
  };
  // the planets (twelve since 2026-12-31, Jaime: "only three options"; glow-up the same day: flat shading, more
  // markings, no comet, Pluto in): each has its own shape and markings, so they can be told apart without colour, and
  // its silhouette copies them. The first five ids are the old ones (old saves keep working): ringed is Saturn,
  // striped is Jupiter, crater is Mercury. name reads after "turns" / "Lever I turns". shade: the flat shadow side.
  const PL = {
    ringed: { name: "Saturn", body: "#f2d38c", mark: "#d39a52", band: "#e2b56b", band2: "#cf9f5c", gap: "#a8733c" },
    striped: { name: "Jupiter", body: "#f5dcb4", mark: "#e28a5b", band2: "#c86f45", spot: "#d2523f" },
    moon: { name: "the Moon", body: "#e3e7ee", mark: "#b3bccc" },
    crater: { name: "Mercury", body: "#cfb494", mark: "#a88a6a" },
    sun: { name: "the Sun", body: "#f7c948", mark: "#e8893a" },
    venus: { name: "Venus", body: "#f8da9c", mark: "#e9ab5f", band: "#f2c47e" },
    earth: { name: "Earth", body: "#4aa6e6", mark: "#7fcb68", mark2: "#5fae55", cap: "#fff4e0" },
    mars: { name: "Mars", body: "#e46b40", mark: "#ad462c", cap: "#fff4e0" },
    uranus: { name: "Uranus", body: "#aeeef0", mark: "#e9fbfb", band: "#93dde2" },
    neptune: { name: "Neptune", body: "#5f86f0", mark: "#4a6cd6", spot: "#2f47a8", cloud: "#e3ebff", moon: "#e6dcf2" },
    pluto: { name: "Pluto", body: "#dfbf95", mark: "#a57b58", heart: "#fcf0dc" },
    nebula: { name: "the pink planet", body: "#f59ac8", mark: "#c8579b", spark: "#fff4e0" },
  };

  // ring radii for R rings, outermost first, and the planet size that suits them
  function geometry(R) {
    const rOut = 158, rIn = R === 2 ? 106 : R >= 5 ? 56 : 60;
    const gap = R > 1 ? (rOut - rIn) / (R - 1) : 0;
    const radii = [...Array(R).keys()].map((i) => rOut - i * gap);
    const pr = Math.min(18, gap * 0.43 || 18);
    return { radii, pr, gap, hub: Math.min(46, Math.max(26, rIn - pr - 12)) };
  }
  // the angle of notch k of n: notch 0 at the top, going clockwise
  const angleOf = (k, n) => -90 + (360 * k) / n;
  const at = (rad, deg) => [C + rad * Math.cos((deg * Math.PI) / 180), C + rad * Math.sin((deg * Math.PI) / 180)];

  // ---------- planets ----------
  // crescent: an outer circle with a bite taken out by a second circle (a moon at rest, horns to the right)
  function crescentPath(x, y, r) {
    const a = 0.98 * r, ox = r * 0.5;
    // the two circles meet where they cross: solve for the crossing points
    const d = ox, cx2 = x + d, xr = (r * r - a * a + d * d) / (2 * d), yr = Math.sqrt(Math.max(0, r * r - xr * xr));
    const p1 = [x + xr, y - yr], p2 = [x + xr, y + yr];
    return `M${R2(p1[0])} ${R2(p1[1])}A${R2(r)} ${R2(r)} 0 1 0 ${R2(p2[0])} ${R2(p2[1])}A${R2(a)} ${R2(a)} 0 0 1 ${R2(p1[0])} ${R2(p1[1])}Z` + (cx2 ? "" : "");
  }
  function sunRays(x, y, r, n = 8) {
    let d = "";
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n - Math.PI / 2, b = 0.26;
      const p = (rr, aa) => `${R2(x + rr * Math.cos(aa))} ${R2(y + rr * Math.sin(aa))}`;
      d += `M${p(r * 0.72, a - b)}L${p(r * 1.12, a)}L${p(r * 0.72, a + b)}Z`;
    }
    return d;
  }
  // Neptune's little moon (Triton), up and to the right of the planet
  const triton = (x, y, r) => [x + r * 0.98, y - r * 0.86, r * 0.27];
  // Saturn and Uranus lean the same way, so their rings read alike (Jaime: an upright ring was confusing)
  const TILT = -14;
  const tilt = (x, y, svg) => `<g transform="rotate(${TILT} ${R2(x)} ${R2(y)})">${svg}</g>`;
  const circlePath = (x, y, r) => `M${R2(x - r)} ${R2(y)}A${R2(r)} ${R2(r)} 0 1 0 ${R2(x + r)} ${R2(y)}A${R2(r)} ${R2(r)} 0 1 0 ${R2(x - r)} ${R2(y)}Z`;
  // the outline of a planet, for its dotted silhouette and the lock ring (a slightly larger copy of its shape)
  function outlinePath(kind, x, y, r) {
    if (kind === "neptune") { const [mx, my, mr] = triton(x, y, r); return circlePath(x, y, r) + circlePath(mx, my, mr * 1.1); }
    if (kind === "moon") return crescentPath(x, y, r);
    if (kind === "sun") {
      // the rays' tips and the disc as one star-like outline
      let d = "";
      const n = 8;
      for (let i = 0; i < n * 2; i++) {
        const a = (i * Math.PI) / n - Math.PI / 2, rr = i % 2 ? r * 0.8 : r * 1.12;
        d += (i ? "L" : "M") + `${R2(x + rr * Math.cos(a))} ${R2(y + rr * Math.sin(a))}`;
      }
      return d + "Z";
    }
    return circlePath(x, y, r);
  }
  let uid = 0;
  // a planet's ring seen nearly edge-on: the back half, the body, then the front half over it. thin: Uranus's
  // narrower ring. gap: a dark line along the ring (Saturn's Cassini gap).
  function ringedBody(P, x, y, r, w, thin, body, gap) {
    const rx = r * 1.45, ry = r * 0.42, k = "oc-pc" + ++uid, sw = r * (thin ? 0.2 : 0.36);
    const ring = `<ellipse cx="${R2(x)}" cy="${R2(y)}" rx="${R2(rx)}" ry="${R2(ry)}" fill="none" stroke="${O}" stroke-width="${R2(sw + w)}"/>` +
      `<ellipse cx="${R2(x)}" cy="${R2(y)}" rx="${R2(rx)}" ry="${R2(ry)}" fill="none" stroke="${P.mark}" stroke-width="${R2(sw - w * 0.4)}"/>` +
      (gap ? `<ellipse cx="${R2(x)}" cy="${R2(y)}" rx="${R2(rx + sw * 0.12)}" ry="${R2(ry + sw * 0.12)}" fill="none" stroke="${gap}" stroke-width="${R2(Math.max(0.6, w * 0.45))}"/>` : "");
    const front = `<rect x="${R2(x - rx - 4)}" y="${R2(y)}" width="${R2(rx * 2 + 8)}" height="${R2(ry + 6)}"/>`;
    return tilt(x, y, ring + body + `<clipPath id="${k}">${front}</clipPath><g clip-path="url(#${k})">${ring}</g>`);
  }
  // a body clipped to its disc: flat markings inside, a flat shadow on the lower right (one even tone, no shine),
  // then the outline on top
  function disc(x, y, r, w, fill, inside, shade = true) {
    const k = "oc-pc" + ++uid;
    const sh = shade ? `<path d="${circlePath(x, y, r)}${circlePath(x - r * 0.2, y - r * 0.22, r * 1.02)}" fill="#3a1f4d" fill-rule="evenodd" opacity="0.16"/>` : "";
    return `<clipPath id="${k}"><circle cx="${R2(x)}" cy="${R2(y)}" r="${R2(r)}"/></clipPath>` +
      `<circle cx="${R2(x)}" cy="${R2(y)}" r="${R2(r)}" fill="${fill}"/><g clip-path="url(#${k})">${inside}${sh}</g>` +
      `<circle cx="${R2(x)}" cy="${R2(y)}" r="${R2(r)}" fill="none" ${ST(w)}/>`;
  }
  // a soft blob (land, seas, patches), about rx by ry round (x, y)
  function blob(x, y, rx, ry) {
    return `M${R2(x - rx)} ${R2(y)}C${R2(x - rx)} ${R2(y - ry * 1.1)} ${R2(x + rx * 0.2)} ${R2(y - ry * 1.25)} ${R2(x + rx)} ${R2(y - ry * 0.35)}` +
      `C${R2(x + rx * 1.15)} ${R2(y + ry * 0.5)} ${R2(x + rx * 0.15)} ${R2(y + ry * 1.15)} ${R2(x - rx * 0.3)} ${R2(y + ry * 0.8)}` +
      `C${R2(x - rx * 0.8)} ${R2(y + ry * 0.6)} ${R2(x - rx * 1.05)} ${R2(y + ry * 0.45)} ${R2(x - rx)} ${R2(y)}Z`;
  }
  // Pluto's heart, s across each lobe, its point down
  const heart = (x, y, s) => `M${R2(x)} ${R2(y + s * 0.85)}C${R2(x - s * 1.3)} ${R2(y + s * 0.1)} ${R2(x - s * 0.95)} ${R2(y - s * 0.95)} ${R2(x)} ${R2(y - s * 0.35)}` +
    `C${R2(x + s * 0.95)} ${R2(y - s * 0.95)} ${R2(x + s * 1.3)} ${R2(y + s * 0.1)} ${R2(x)} ${R2(y + s * 0.85)}Z`;
  // the pink planet's swirl: a loose spiral curling in from the left
  const swirl = (x, y, r) => `M${R2(x - r * 0.7)} ${R2(y + r * 0.1)}A${R2(r * 0.62)} ${R2(r * 0.62)} 0 0 1 ${R2(x + r * 0.52)} ${R2(y - r * 0.05)}` +
    `A${R2(r * 0.4)} ${R2(r * 0.4)} 0 0 1 ${R2(x - r * 0.18)} ${R2(y + r * 0.36)}A${R2(r * 0.2)} ${R2(r * 0.2)} 0 0 1 ${R2(x + r * 0.05)} ${R2(y + r * 0.02)}`;
  // Venus's two cloud swirls
  const venusClouds = (x, y, r) => `M${R2(x - r * 1.05)} ${R2(y - r * 0.2)}C${R2(x - r * 0.45)} ${R2(y - r * 0.7)} ${R2(x + r * 0.15)} ${R2(y + r * 0.1)} ${R2(x + r * 1.05)} ${R2(y - r * 0.38)}` +
    `M${R2(x - r * 1.05)} ${R2(y + r * 0.42)}C${R2(x - r * 0.3)} ${R2(y + r * 0.05)} ${R2(x + r * 0.35)} ${R2(y + r * 0.75)} ${R2(x + r * 1.05)} ${R2(y + r * 0.3)}`;
  // Mercury's craters, and the Moon's seas and craters (dx, dy, size, as parts of the radius)
  const MERC = [[-0.36, -0.28, 0.3], [0.4, 0.02, 0.24], [-0.06, 0.48, 0.22], [0.22, -0.6, 0.12], [-0.62, 0.3, 0.1]];
  const band = (x, y, r, y0, h, fill) => `<rect x="${R2(x - r)}" y="${R2(y + r * y0)}" width="${R2(2 * r)}" height="${R2(r * h)}" fill="${fill}"/>`;
  function planet(kind, x, y, r, w = 2) {
    const P = PL[kind] || PL.crater, s = ST(w), lw = R2(w * 0.55);
    if (kind === "ringed") {
      // Saturn: a pale gold body with soft bands, and its wide ring with the dark gap along it
      return ringedBody(P, x, y, r, w, false, disc(x, y, r, w, P.body,
        band(x, y, r, -0.7, 0.18, P.band) + band(x, y, r, -0.42, 0.1, P.band2) + band(x, y, r, 0.3, 0.14, P.band) + band(x, y, r, 0.58, 0.12, P.band2)), P.gap);
    }
    if (kind === "uranus") {
      // Uranus: pale cyan with one faint band, and a thin ring leaning the same way as Saturn's
      return ringedBody(P, x, y, r, w, true, disc(x, y, r, w, P.body, band(x, y, r, -0.5, 0.2, P.band) + band(x, y, r, 0.42, 0.14, P.band)));
    }
    if (kind === "striped") {
      // Jupiter: cream with orange and rust bands (outlined), and the Great Red Spot
      return disc(x, y, r, w, P.body,
        band(x, y, r, -0.62, 0.2, P.mark) + band(x, y, r, -0.24, 0.14, P.band2) + band(x, y, r, 0.1, 0.3, P.mark) + band(x, y, r, 0.6, 0.14, P.band2) +
        `<path d="M${R2(x - r)} ${R2(y - r * 0.62)}h${R2(2 * r)}M${R2(x - r)} ${R2(y - r * 0.42)}h${R2(2 * r)}M${R2(x - r)} ${R2(y + r * 0.1)}h${R2(2 * r)}M${R2(x - r)} ${R2(y + r * 0.4)}h${R2(2 * r)}" stroke="${O}" stroke-width="${R2(w * 0.45)}"/>` +
        `<ellipse cx="${R2(x + r * 0.34)}" cy="${R2(y + r * 0.25)}" rx="${R2(r * 0.26)}" ry="${R2(r * 0.15)}" fill="${P.spot}" stroke="${O}" stroke-width="${lw}"/>`);
    }
    if (kind === "venus") {
      return disc(x, y, r, w, P.body, `<path d="${venusClouds(x, y, r * 1.2)}" fill="none" stroke="${P.band}" stroke-width="${R2(r * 0.34)}" stroke-linecap="round"/>` +
        `<path d="${venusClouds(x, y, r)}" fill="none" stroke="${P.mark}" stroke-width="${R2(r * 0.2)}" stroke-linecap="round"/>`);
    }
    if (kind === "earth") {
      return disc(x, y, r, w, P.body,
        `<path d="${blob(x - r * 0.32, y - r * 0.18, r * 0.46, r * 0.4)}" fill="${P.mark}" stroke="${O}" stroke-width="${lw}"/>` +
        `<path d="${blob(x - r * 0.38, y - r * 0.1, r * 0.2, r * 0.16)}" fill="${P.mark2}"/>` +
        `<path d="${blob(x + r * 0.5, y + r * 0.42, r * 0.32, r * 0.25)}" fill="${P.mark}" stroke="${O}" stroke-width="${lw}"/>` +
        `<path d="${blob(x + r * 0.45, y - r * 0.45, r * 0.26, r * 0.11)}" fill="${P.cap}"/>` +
        `<ellipse cx="${R2(x)}" cy="${R2(y + r * 1.0)}" rx="${R2(r * 0.5)}" ry="${R2(r * 0.24)}" fill="${P.cap}" stroke="${O}" stroke-width="${lw}"/>`);
    }
    if (kind === "mars") {
      return disc(x, y, r, w, P.body,
        `<path d="${blob(x - r * 0.18, y + r * 0.42, r * 0.5, r * 0.2)}" fill="${P.mark}"/>` +
        `<path d="${blob(x + r * 0.5, y - r * 0.12, r * 0.18, r * 0.26)}" fill="${P.mark}"/>` +
        `<path d="${blob(x - r * 0.6, y - r * 0.28, r * 0.12, r * 0.08)}" fill="${P.mark}"/>` +
        `<ellipse cx="${R2(x)}" cy="${R2(y - r * 0.95)}" rx="${R2(r * 0.56)}" ry="${R2(r * 0.32)}" fill="${P.cap}" stroke="${O}" stroke-width="${lw}"/>`);
    }
    if (kind === "neptune") {
      const [mx, my, mr] = triton(x, y, r);
      return disc(x, y, r, w, P.body,
        band(x, y, r, -0.62, 0.14, P.mark) + band(x, y, r, 0.34, 0.2, P.mark) +
        `<ellipse cx="${R2(x - r * 0.25)}" cy="${R2(y - r * 0.08)}" rx="${R2(r * 0.3)}" ry="${R2(r * 0.18)}" fill="${P.spot}" stroke="${O}" stroke-width="${lw}"/>` +
        `<ellipse cx="${R2(x + r * 0.28)}" cy="${R2(y - r * 0.2)}" rx="${R2(r * 0.16)}" ry="${R2(r * 0.08)}" fill="${P.cloud}"/>`) +
        `<circle cx="${R2(mx)}" cy="${R2(my)}" r="${R2(mr)}" fill="${P.moon}" ${ST(w * 0.8)}/>`;
    }
    if (kind === "pluto") {
      // Pluto: warm beige, a dark patch on its left and its pale heart on the right
      return disc(x, y, r, w, P.body,
        `<path d="${blob(x - r * 0.62, y + r * 0.22, r * 0.42, r * 0.32)}" fill="${P.mark}"/>` +
        `<circle cx="${R2(x - r * 0.1)}" cy="${R2(y - r * 0.62)}" r="${R2(r * 0.09)}" fill="${P.mark}"/>` +
        `<path d="${heart(x + r * 0.25, y + r * 0.05, r * 0.42)}" fill="${P.heart}" stroke="${O}" stroke-width="${lw}" stroke-linejoin="round"/>`);
    }
    if (kind === "nebula") {
      return disc(x, y, r, w, P.body, `<path d="${swirl(x, y, r)}" fill="none" stroke="${P.mark}" stroke-width="${R2(r * 0.2)}" stroke-linecap="round"/>`) +
        star4(x + r * 0.5, y - r * 0.52, r * 0.3, P.spark, `stroke="${O}" stroke-width="${R2(w * 0.45)}" stroke-linejoin="round"`) +
        star4(x - r * 0.55, y + r * 0.58, r * 0.2, P.spark, `stroke="${O}" stroke-width="${R2(w * 0.4)}" stroke-linejoin="round"`);
    }
    if (kind === "moon") {
      // the Moon: a cool pale grey crescent with darker grey seas and a crater or two (Mercury is the warm one)
      const k = "oc-pc" + ++uid;
      return `<clipPath id="${k}"><path d="${crescentPath(x, y, r)}"/></clipPath><path d="${crescentPath(x, y, r)}" fill="${P.body}"/>` +
        `<g clip-path="url(#${k})"><path d="${blob(x - r * 0.62, y - r * 0.2, r * 0.26, r * 0.2)}" fill="${P.mark}"/>` +
        `<path d="${blob(x - r * 0.5, y + r * 0.42, r * 0.22, r * 0.15)}" fill="${P.mark}"/>` +
        `<circle cx="${R2(x - r * 0.3)}" cy="${R2(y - r * 0.66)}" r="${R2(r * 0.09)}" fill="none" stroke="${P.mark}" stroke-width="${lw}"/>` +
        `<circle cx="${R2(x - r * 0.78)}" cy="${R2(y + r * 0.12)}" r="${R2(r * 0.07)}" fill="${P.mark}"/></g>` +
        `<path d="${crescentPath(x, y, r)}" fill="none" ${s}/>`;
    }
    if (kind === "crater") {
      // Mercury: warm tan-grey, big darker craters with outlined rims
      return disc(x, y, r, w, P.body, MERC.map(([dx, dy, q]) =>
        `<circle cx="${R2(x + dx * r)}" cy="${R2(y + dy * r)}" r="${R2(q * r)}" fill="${P.mark}" stroke="${O}" stroke-width="${R2(w * 0.5)}"/>` +
        (q > 0.2 ? `<circle cx="${R2(x + (dx + 0.06) * r)}" cy="${R2(y + (dy + 0.06) * r)}" r="${R2(q * r * 0.45)}" fill="#8f7256"/>` : "")).join(""));
    }
    // the little sun: a disc with eight pointed rays
    return `<path d="${sunRays(x, y, r)}" fill="${P.mark}" ${ST(w * 0.8)}/>` +
      `<circle cx="${R2(x)}" cy="${R2(y)}" r="${R2(r * 0.74)}" fill="${P.body}" ${s}/>` +
      `<circle cx="${R2(x)}" cy="${R2(y)}" r="${R2(r * 0.38)}" fill="#fbe08a"/>`;
  }
  // the dotted silhouette on the ceiling: a dark painted hollow with a cream dotted edge and the planet's own markings
  // dotted inside (bands, craters, the ring), so even the outlines tell the planets apart. Home: solid gold edges.
  function silhouette(kind, x, y, r, home) {
    const rr = r * 1.08, col = home ? COL.gold : COL.dash;
    const edge = home ? `stroke="${col}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"` : `stroke="${col}" stroke-width="3" stroke-dasharray="3.8 3" stroke-linecap="round" stroke-linejoin="round"`;
    const inner = home ? `stroke="${col}" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.9"` : `stroke="${col}" stroke-width="2.4" stroke-dasharray="2.6 2.6" stroke-linecap="round" fill="none"`;
    const circ = `<circle cx="${R2(x)}" cy="${R2(y)}" r="${R2(rr)}" fill="${COL.hole}" ${edge}/>`;
    const ringed = (extra) => tilt(x, y, `<ellipse cx="${R2(x)}" cy="${R2(y)}" rx="${R2(rr * 1.55)}" ry="${R2(rr * 0.48)}" fill="none" ${edge}/>` + circ + extra);
    const line = (y0, k = 0.84) => `M${R2(x - rr * k)} ${R2(y + rr * y0)}h${R2(rr * k * 2)}`;
    if (kind === "ringed") return ringed("");
    // Uranus: the same leaning ring, with one dotted band (Saturn has none), so the two hollows differ
    if (kind === "uranus") return ringed(`<path d="${line(-0.45, 0.86)}" ${inner}/>`);
    if (kind === "striped") return circ + `<path d="${line(-0.36)}${line(0.3, 0.88)}" ${inner}/>`;
    if (kind === "venus") return circ + `<path d="${venusClouds(x, y, rr * 0.8)}" ${inner}/>`;
    if (kind === "earth") return circ + `<path d="${blob(x - rr * 0.3, y - rr * 0.16, rr * 0.4, rr * 0.34)}" ${inner}/>`;
    if (kind === "mars") return circ + `<path d="M${R2(x - rr * 0.56)} ${R2(y - rr * 0.82)}Q${R2(x)} ${R2(y - rr * 0.42)} ${R2(x + rr * 0.56)} ${R2(y - rr * 0.82)}" ${inner}/>`;
    if (kind === "nebula") return circ + `<path d="${swirl(x, y, rr * 0.92)}" ${inner}/>`;
    if (kind === "pluto") return circ + `<path d="${heart(x + rr * 0.22, y + rr * 0.04, rr * 0.4)}" ${inner} stroke-linejoin="round"/>`;
    if (kind === "crater") return circ + MERC.slice(0, 3).map(([dx, dy, q]) => `<circle cx="${R2(x + dx * rr)}" cy="${R2(y + dy * rr)}" r="${R2(q * rr * 0.95)}" ${inner}/>`).join("");
    return `<path d="${outlinePath(kind, x, y, rr)}" fill="${COL.hole}" ${edge}/>`;
  }

  // ---------- the fresco ----------
  function star8(x, y, r, fill) {
    let d = "";
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8 - Math.PI / 2, q = i % 2 ? r * 0.42 : r * (i % 4 ? 0.7 : 1); d += (i ? "L" : "M") + `${R2(x + q * Math.cos(a))} ${R2(y + q * Math.sin(a))}`; }
    return `<path d="${d}Z" fill="${fill}"/>`;
  }
  function star4(x, y, r, fill, extra = "") {
    const q = r * 0.3;
    return `<path d="M${R2(x)} ${R2(y - r)}Q${R2(x + q * 0.3)} ${R2(y - q * 0.3)} ${R2(x + r)} ${R2(y)}Q${R2(x + q * 0.3)} ${R2(y + q * 0.3)} ${R2(x)} ${R2(y + r)}Q${R2(x - q * 0.3)} ${R2(y + q * 0.3)} ${R2(x - r)} ${R2(y)}Q${R2(x - q * 0.3)} ${R2(y - q * 0.3)} ${R2(x)} ${R2(y - r)}Z" fill="${fill}" ${extra}/>`;
  }
  // a fixed scatter of points (the same every time, so the ceiling never jumps)
  function scatter(n, seed, rMin, rMax) {
    const r = Orrery.rng(seed), out = [];
    for (let i = 0; i < n; i++) { const a = r() * 360, d = Math.sqrt(rMin * rMin + r() * (rMax * rMax - rMin * rMin)); out.push([at(d, a), r()]); }
    return out;
  }
  // the painted ceiling (everything that stays still): plaster patches, gores, gold stars, the border, the tracks
  function fresco(p, opts = {}) {
    const R = p.n.length, g = geometry(R);
    let s = `<circle cx="${C}" cy="${C}" r="${DOME}" fill="${COL.lapis}"/>`;
    // plaster patches: a few soft-edged flat blobs a shade lighter or darker, so it reads as paint on a ceiling
    scatter(9, 77, 30, 165).forEach(([[x, y], t], i) => {
      const rr = 22 + t * 26, f = i % 2 ? COL.lapisLight : COL.lapisDark;
      s += `<path d="M${R2(x - rr)} ${R2(y)}C${R2(x - rr)} ${R2(y - rr * 0.8)} ${R2(x + rr * 0.6)} ${R2(y - rr)} ${R2(x + rr)} ${R2(y - rr * 0.2)}C${R2(x + rr * 1.2)} ${R2(y + rr * 0.6)} ${R2(x - rr * 0.2)} ${R2(y + rr)} ${R2(x - rr)} ${R2(y)}Z" fill="${f}"/>`;
    });
    // the dome's eight gores (its painted panels)
    for (let i = 0; i < 8; i++) { const a = i * 45 + 22.5, [x1, y1] = at(g.hub + 8, a), [x2, y2] = at(170, a); s += `<path d="M${R2(x1)} ${R2(y1)}L${R2(x2)} ${R2(y2)}" stroke="${COL.gore}" stroke-width="2"/>`; }
    // gold painted stars between the tracks
    // (big stars keep clear of the planets' paths; the tiny gold-leaf dots only keep off the tracks themselves)
    const between = (d, k) => g.radii.every((rr) => Math.abs(d - rr) > k);
    scatter(60, 11, g.hub + 10, 166).forEach(([[x, y], t]) => {
      const d = Math.hypot(x - C, y - C);
      if (!between(d, t < 0.3 ? g.pr + 3 : 6.5)) return;
      s += t < 0.3 ? star8(x, y, 4.5 + t * 6, COL.gold) : `<circle cx="${R2(x)}" cy="${R2(y)}" r="${R2(1.2 + t * 1.2)}" fill="${COL.gold}"/>`;
    });
    // the painted border band just inside the rim: navy with gold-leaf dots
    s += `<circle cx="${C}" cy="${C}" r="${DOME - 7}" fill="none" stroke="${O}" stroke-width="15"/>` +
      `<circle cx="${C}" cy="${C}" r="${DOME - 7}" fill="none" stroke="${COL.border}" stroke-width="11"/>`;
    for (let i = 0; i < 48; i++) { const [x, y] = at(DOME - 7, i * 7.5); s += `<circle cx="${R2(x)}" cy="${R2(y)}" r="${i % 2 ? 1.6 : 2.4}" fill="${COL.borderDot}"/>`; }
    // the ring tracks: a gold-leaf band edged in brown, a fine light sheen line along it, a dot at every notch
    g.radii.forEach((rr, i) => {
      s += `<g class="track" data-r="${i}"><circle cx="${C}" cy="${C}" r="${R2(rr)}" fill="none" stroke="${O}" stroke-width="9"/>` +
        `<circle class="track-band" cx="${C}" cy="${C}" r="${R2(rr)}" fill="none" stroke="${COL.track}" stroke-width="5.6"/>` +
        `<circle cx="${C}" cy="${C}" r="${R2(rr - 1.3)}" fill="none" stroke="${COL.rimLight}" stroke-width="1.3"/>`;   // a fine gold-leaf sheen line
      for (let k = 0; k < p.n[i]; k++) { const [x, y] = at(rr, angleOf(k, p.n[i])); s += `<circle cx="${R2(x)}" cy="${R2(y)}" r="2.7" fill="${O}"/>`; }
      s += `</g>`;
    });
    // the hub: a gold-leaf eight-point star on a navy medallion
    s += `<circle cx="${C}" cy="${C}" r="${R2(g.hub)}" fill="${COL.border}" ${ST(2.4)}/>` +
      `<circle cx="${C}" cy="${C}" r="${R2(g.hub - 5)}" fill="none" stroke="${COL.borderDot}" stroke-width="1.6" stroke-dasharray="2 3.2"/>` +
      star8(C, C, g.hub * 0.78, COL.goldDeep).replace("/>", ` ${ST(1.6)}/>`) + `<circle cx="${C}" cy="${C}" r="${R2(g.hub * 0.16)}" fill="${COL.cream}" ${ST(1.4)}/>`;
    return s;
  }
  // the gilded rim round the dome (stays still while the dome slides open)
  function rim() {
    let s = `<circle cx="${C}" cy="${C}" r="${(DOME + RIM) / 2}" fill="none" stroke="${O}" stroke-width="${RIM - DOME + 3}"/>` +
      `<circle cx="${C}" cy="${C}" r="${(DOME + RIM) / 2}" fill="none" stroke="${COL.rim}" stroke-width="${RIM - DOME - 2}"/>` +
      `<circle cx="${C}" cy="${C}" r="${DOME + 3.5}" fill="none" stroke="${COL.rimLight}" stroke-width="2"/>` +
      `<circle cx="${C}" cy="${C}" r="${RIM - 3}" fill="none" stroke="${COL.rimDeep}" stroke-width="2"/>`;
    for (let i = 0; i < 16; i++) { const [x, y] = at((DOME + RIM) / 2, i * 22.5); s += `<circle cx="${R2(x)}" cy="${R2(y)}" r="2.6" fill="${COL.rimLight}" ${ST(1.2)}/>`; }
    return s;
  }
  // the real night sky above the dome: deep blue, cream stars, a crescent moon (the win's stars are added by app.js)
  function nightSky() {
    let s = `<circle cx="${C}" cy="${C}" r="${DOME}" fill="${COL.night}"/>`;
    scatter(5, 303, 40, 160).forEach(([[x, y], t]) => {
      const rr = 30 + t * 30;
      s += `<path d="M${R2(x - rr)} ${R2(y)}C${R2(x - rr)} ${R2(y - rr * 0.7)} ${R2(x + rr * 0.6)} ${R2(y - rr)} ${R2(x + rr)} ${R2(y - rr * 0.1)}C${R2(x + rr * 1.1)} ${R2(y + rr * 0.6)} ${R2(x - rr * 0.3)} ${R2(y + rr)} ${R2(x - rr)} ${R2(y)}Z" fill="${COL.nightLight}"/>`;
    });
    // faint far-off stars, there from the start, so the dome's opening seam shows a starry sky (the bright ones still
    // come out one by one at the win); a few more down the middle, where the shutters part first
    const r = Orrery.rng(717);
    const far = scatter(34, 515, 8, 182).map(([[x, y], t]) => [x, y, t]);
    for (let i = 0; i < 8; i++) { const y = C - 160 + i * 42 + r() * 18, x = C + (r() - 0.5) * 34; if (Math.hypot(x - C, y - C) < DOME - 8) far.push([x, y, r()]); }
    far.forEach(([x, y, t], i) => {
      if (inPlanetBand(x, y)) return;
      s += i % 5 === 3 ? star4(x, y, 4.4, COL.farStar) : `<circle cx="${R2(x)}" cy="${R2(y)}" r="${R2(1.2 + t * 1.1)}" fill="${COL.farStar}"/>`;
    });
    // and a little bright three-star cluster just off the middle, the first thing the opening seam shows
    [[C - 9, C - 64, 5.5], [C + 8, C - 50, 4], [C - 4, C - 34, 3.4]].forEach(([x, y, k]) => { s += star4(x, y, k, COL.star); });
    return s;
  }
  // the stars that come out one by one in the real sky (each is { x, y, r, big })
  // (none in the band where the real planets line up at the end, so no star sits on a planet)
  function skyStars() { return scatter(44, 909, 10, 178).map(([[x, y], t], i) => ({ x, y, r: t < 0.18 ? 5 + t * 14 : 1.2 + t * 1.6, big: t < 0.18, i })).filter((s) => !inPlanetBand(s.x, s.y)); }
  // the band across the lower sky where the real planets line up at the end of the win: kept free of stars
  function inPlanetBand(x, y) { return Math.abs(y - (C + 28)) < 40 && Math.abs(x - C) < 140; }
  // a constellation for the show (a little ladle, drawn star to star)
  // the star chart: one new constellation is drawn in the open sky after each solve (all in the upper sky, as one line
  // each). The first is the one the game always had.
  const CONSTS = [
    { id: "dipper", name: "The Ladle", pts: [[118, 112], [146, 98], [176, 108], [196, 132], [232, 128], [252, 104], [236, 82]] },
    { id: "boot", name: "The Little Boot", pts: [[170, 70], [176, 104], [178, 130], [206, 140], [240, 142], [242, 124], [214, 116], [204, 72]] },
    { id: "teapot", name: "The Teapot", pts: [[126, 108], [150, 98], [172, 96], [186, 78], [200, 96], [222, 98], [250, 84], [226, 118], [218, 136], [156, 136], [150, 98]] },
    { id: "kite", name: "The Kite", pts: [[200, 62], [234, 98], [200, 140], [166, 98], [200, 62], [200, 140], [214, 160]] },
    { id: "crown", name: "The Crown", pts: [[132, 120], [150, 96], [176, 86], [204, 84], [232, 90], [258, 104], [272, 126]] },
    { id: "lantern", name: "The Lantern", pts: [[200, 66], [200, 84], [176, 96], [184, 136], [216, 136], [224, 96], [200, 84]] },
    { id: "fish", name: "The Fish", pts: [[214, 112], [188, 96], [150, 92], [126, 112], [150, 132], [188, 128], [214, 112], [240, 94], [240, 130], [214, 112]] },
    { id: "lion", name: "The Lion", pts: [[128, 132], [152, 100], [176, 90], [196, 104], [236, 110], [262, 132], [236, 140], [196, 138], [176, 90]] },
    { id: "wagon", name: "The Wagon", pts: [[124, 96], [150, 116], [250, 116], [262, 96], [250, 116], [244, 138], [156, 138], [150, 116]] },
    { id: "bell", name: "The Bell", pts: [[200, 70], [184, 84], [176, 120], [160, 138], [240, 138], [224, 120], [216, 84], [200, 70]] },
    { id: "cup", name: "The Teacup", pts: [[228, 96], [150, 96], [160, 132], [218, 132], [228, 96], [248, 102], [244, 122], [222, 122]] },
    { id: "pinwheel", name: "The Pinwheel", pts: [[200, 104], [200, 72], [226, 86], [200, 104], [232, 116], [216, 142], [200, 104], [168, 120], [170, 88]] },
  ];
  const CONST = CONSTS[0].pts;
  // the crescent moon in the real sky
  function skyMoon(x, y, r) { return `<path d="${crescentPath(x, y, r)}" fill="#f6e7b8" ${ST(2)}/>`; }

  // ---------- the levers ----------
  const ROMAN = ["1", "2", "3", "4", "5"];   // lever numbers (plain digits read better than Roman numerals when small)
  // how a lever turns one ring, as a little pill under the planet: +1 (one notch onwards), +2 (two notches), and a red
  // pill for -1 (one notch backwards). Numbers read faster than arrows when they're small.
  function turnMark(x, y, s, big, room = 32) {
    const back = s < 0, txt = back ? "\u22121" : "+" + s, w = big ? Math.min(26.5, room - 4.5) : 21, h = big ? 16 : 13.2, fs = big ? 14 : 10.5;
    return `<rect x="${R2(x - w / 2)}" y="${R2(y - h / 2)}" width="${w}" height="${h}" rx="${h / 2}" fill="${back ? "#c4473d" : "#fff4e0"}" ${ST(1.5)}/>` +
      `<text x="${R2(x)}" y="${R2(y + fs * 0.35)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${fs}" fill="${back ? "#fff4e0" : "#5a3a22"}">${txt}</text>`;
  }
  // one lever: a brass handle on a pivot in a brass housing (its number on a round tag beside it), over a brass plate that shows
  // the planets it turns, with a +1 / +2 / -1 pill under each. 96 x 92. At rest it leans back; a pull tips it forward.
  function lever(i, L, planets) {
    const W = 96;
    const housing = `<path d="M24 42A24 24 0 0 1 72 42Z" fill="${COL.rim}" ${ST(2.2)}/>` +
      `<path d="M31 42A17 17 0 0 1 65 42" fill="none" stroke="#4a2f1c" stroke-width="5" stroke-linecap="round"/>`;
    const arm = `<g class="lv-arm"><path d="M48 40L48 12" stroke="${O}" stroke-width="7.6" stroke-linecap="round"/>` +
      `<path d="M48 40L48 12" stroke="${COL.goldDeep}" stroke-width="4" stroke-linecap="round"/>` +
      `<rect x="43.5" y="2" width="9" height="15" rx="4.5" fill="#c4473d" ${ST(2)}/><path d="M46 5.5v6" stroke="#e98471" stroke-width="1.8" stroke-linecap="round"/></g>` +
      `<circle cx="48" cy="40" r="4.6" fill="#5a3a22" ${ST(1.8)}/>` +
      `<circle cx="13" cy="25" r="10" fill="#f8dc8a" ${ST(2)}/>` +
      `<text x="13" y="29.6" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="13" fill="#5a3a22">${ROMAN[i]}</text>`;
    const k = L.length, span = W - 10, step = Math.min(32, span / k), x0 = 5 + (span - step * k) / 2 + step / 2;
    let icons = "", marks = "";
    L.forEach((t, j) => {
      const x = x0 + j * step;
      icons += planet(planets[t.r], x, 60.5, 8.6, 1.6);
      // two sizes of pill: the big one shows on narrow phones, where the levers are drawn smallest (style.css)
      marks += `<g class="tm-n">${turnMark(x, 79.5, t.s)}</g><g class="tm-b">${turnMark(x, 79.4, t.s, true, step)}</g>`;
    });
    const plate = `<rect x="2" y="47" width="92" height="44" rx="8" fill="${COL.rim}" ${ST(2.2)}/>` +
      `<rect x="5.5" y="50.5" width="85" height="37" rx="5.5" fill="none" stroke="${COL.rimLight}" stroke-width="1.6"/>`;
    return `<svg viewBox="0 0 ${W} 92" aria-hidden="true">${housing}${arm}${plate}${icons}${marks}</svg>`;
  }
  // the header's little ornament: a ringed planet that bobs gently
  function ornament() { return `<svg viewBox="-20 -20 40 40" aria-hidden="true"><g class="orn-bob">${planet("ringed", 0, 0, 9, 1.8)}</g></svg>`; }
  // a small finished orrery for the win card
  function thumb(p) {
    const g = geometry(p.n.length);
    let s = `<g transform="translate(-200 -200)">${fresco(p)}`;
    p.goal.forEach((k, i) => { const [x, y] = at(g.radii[i], angleOf(k, p.n[i])); s += silhouette(p.planets[i], x, y, g.pr, true) + planet(p.planets[i], x, y, g.pr); });
    s += rim() + `</g>`;
    return `<svg viewBox="-202 -202 404 404" aria-hidden="true">${s}</svg>`;
  }

  window.ART = { O, C, DOME, RIM, COL, PL, ROMAN, geometry, angleOf, at, planet, silhouette, outlinePath, fresco, rim, nightSky, skyStars, skyMoon, CONST, CONSTS, star4, star8, lever, turnMark, ornament, thumb, crescentPath };
})();
