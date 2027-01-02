/* TYPHOON, the water dragon (cast id "typhoon"; joined the cast 2027-01-02 as Castles in the Sky's friend).
   Jaime's locked look: aqua, pale-gold horns, the soft whiskers, little wings, house brows, tiny triangle claws,
   two tiny fangs, fan fins at his ears and a fin tail. Drawn on the house mascot body (MASCOTS.build, js/mascots.js),
   so he is house body size with the round belly and the chin line. Registered as MASCOTS.A.typhoon.
   Typhoon.svg(pose "idle" | "tada", { size, happy }) gives his markup. */
(function () {
  "use strict";
  const O = "#7a4e32", CH = "#ffb0c0";
  const mir = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
  const COLOURS = {
    aqua: { name: "Aqua", fur: "#8fd3e6", dark: "#62b4cf", browL: "#d2f0f8", belly: "#eef9fd", fin: "#c9eef8", finD: "#5aa9c6" },
  };
  const HORN = { gold: ["#ffe3a0", "#e9c46f"], cream: ["#fff3dc", "#e8d2ad"] };
  const HEAD = "M100,54 C141,54 163,77 163,112 C163,148 137,167 100,167 C63,167 37,148 37,112 C37,77 59,54 100,54 Z";
  function spec(key, opt = {}) {
    const c = COLOURS[key], hn = HORN[opt.horns || "gold"];
    // taller fan fin on each side of the head (part of the silhouette), four soft lobes
    const finR = "M157,88 C163,66 177,50 191,47 C189,57 191,66 196,73 C189,84 191,95 196,103 C186,115 171,119 160,117 Z";
    const finInR = "M162,90 C167,72 177,59 186,55 C185,63 187,70 190,75 C185,85 186,94 189,101 C181,109 171,112 163,111 Z";
    const ribs = [[163, 96, 184, 60], [163, 104, 188, 82], [163, 110, 186, 104]]
      .map(([a, b, x, y]) => `M${a},${b} L${x},${y} M${200 - a},${b} L${200 - x},${y}`).join(" ");
    const horn = "M73,66 C64,52 60,36 64,23 C71,20 80,29 84,41 C86,49 88,56 89,62 Z";
    const horns = [horn, mir(horn)].map((d) => `<path d="${d}" fill="${hn[0]}" stroke="${O}" stroke-width="4.4" stroke-linejoin="round"/>`).join("") +
      `<path d="M71,52 Q77,49 83,52 M67,40 Q72,37 77,40 M129,52 Q123,49 117,52 M133,40 Q128,37 123,40" stroke="${hn[1]}" stroke-width="2.8" stroke-linecap="round" fill="none"/>`;
    const whR = "M127,142 C137,136 149,136 157,142";
    const whiskers = opt.whiskers === false ? "" : [whR, mir(whR)].map((d) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.fin}" stroke-width="3.2" stroke-linecap="round"/>`).join("");
    const brows = `<ellipse cx="75" cy="90" rx="6.5" ry="3.6" fill="${c.browL}"/><ellipse cx="125" cy="90" rx="6.5" ry="3.6" fill="${c.browL}"/>`;   // house brows: soft, level, a light tint (as Capy and Pip)
    const finWingR = "M128,168 C132,144 150,128 172,126 C170,134 176,140 184,142 C180,150 184,158 190,162 C176,166 166,166 158,172 C150,168 140,168 132,176 Z";
    const batWingR = "M128,168 C136,138 160,122 186,124 C180,134 184,146 192,154 C178,154 170,160 166,170 C156,164 144,164 134,176 Z";
    const wingR = opt.wings === "little" ? batWingR : finWingR;
    const wings = [wingR, mir(wingR)].map((d) => `<path d="${d}" fill="${c.fin}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`).join("") +
      (opt.wings === "little" ? `<path d="M138,168 L176,134 M152,166 L186,150 M62,168 L24,134 M48,166 L14,150" stroke="${c.finD}" stroke-width="3.4" stroke-linecap="round"/>`
        : `<path d="M138,166 L166,132 M146,166 L178,146 M154,168 L184,160 M62,166 L34,132 M54,166 L22,146 M46,168 L16,160" stroke="${c.finD}" stroke-width="3" stroke-linecap="round"/>`);
    const tail = "M132,214 C158,232 186,222 190,198 C190,192 186,190 182,194 C178,206 160,212 138,198 Z";
    const tip = "M182,200 C176,188 184,174 198,170 C196,180 200,190 206,196 C198,202 190,204 182,200 Z";
    const tailSvg = wings + `<path d="${tip}" fill="${c.fin}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M186,194 L198,178 M188,198 L202,194" stroke="${c.finD}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="${tail}" fill="${c.fur}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
    // claws: tiny rounded cream tips on the paws and the front of each foot
    const nub = (x, y) => `<path d="M${x - 3.8},${y - 2.2} L${x + 3.8},${y - 2.2} L${x},${y + 4.4} Z" fill="#fff3dc" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;   // tiny soft-cornered triangle claws
    const handR = nub(151, 212) + nub(159, 216) + nub(167, 213);
    const handL = nub(49, 212) + nub(41, 216) + nub(33, 213);
    const feet = nub(70, 239) + nub(79, 240.5) + nub(88, 239) + nub(112, 239) + nub(121, 240.5) + nub(130, 239);
    const eyes = () => {
      const y = 110, dx = 25;
      if (opt.happy) return `<path d="M${100 - dx - 8},${y + 1} Q${100 - dx},${y - 9} ${100 - dx + 8},${y + 1} M${100 + dx - 8},${y + 1} Q${100 + dx},${y - 9} ${100 + dx + 8},${y + 1}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
      return `<ellipse cx="${100 - dx}" cy="${y}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 - dx}" cy="${y}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 + dx}" cy="${y}" rx="5.33" ry="10.4" fill="${O}"/>` +
        `<circle cx="${100 - dx + 1.82}" cy="${y - 4.7}" r="1.71" fill="#fff"/><circle cx="${100 + dx + 1.82}" cy="${y - 4.7}" r="1.71" fill="#fff"/>`;
    };
    return {
      fur: c.fur, head: HEAD, ears: [mir(finR), finR], belly: c.belly, paws: c.dark, feet: c.dark, brow: [25, 92], ovalBrows: true,
      earIn: `<path d="${finInR}" fill="${c.fin}"/><path d="${mir(finInR)}" fill="${c.fin}"/><path d="${ribs}" stroke="${c.finD}" stroke-width="3" stroke-linecap="round"/>`,
      tail: tailSvg,
      body: `<path d="M84,196 Q100,190 116,196 M82,210 Q100,204 118,210" stroke="${c.dark}" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      headPatch: `<ellipse cx="100" cy="140" rx="27" ry="18.5" fill="${c.belly}"/>`,
      face: (o) => brows + eyes() + `<ellipse cx="57" cy="130" rx="10" ry="6" fill="${CH}"/><ellipse cx="143" cy="130" rx="10" ry="6" fill="${CH}"/>` +
        `<ellipse cx="93" cy="132" rx="2.6" ry="2" fill="${O}"/><ellipse cx="107" cy="132" rx="2.6" ry="2" fill="${O}"/>` +
        (o.open ? `<path d="M91,141 Q100,154 109,141 Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
          : `<path d="M91,142 Q95.5,147 100,142 Q104.5,147 109,142" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`) +
        // two tiny fangs peeking out
        (o.open ? `<path d="M93.5,142.5 L95.5,147.5 L97.5,143 Z M106.5,142.5 L104.5,147.5 L102.5,143 Z" fill="#fff" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`
          : `<path d="M93,144.2 L95.2,149.6 L97.6,145.2 Z M107,144.2 L104.8,149.6 L102.4,145.2 Z" fill="#fff" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`),
      faceExtra: whiskers,
      hat: horns,
      over: (up) => handR + (up ? `<g transform="rotate(80 64 182)">${handL}</g>` : handL) + feet,
    };
  }
  const LOOK = { wings: "little", horns: "gold" };
  MASCOTS.A.typhoon = spec("aqua", LOOK);
  window.Typhoon = {
    spec: (o = {}) => spec("aqua", Object.assign({}, LOOK, o)),
    svg: (pose = "idle", o = {}) => MASCOTS.build(spec("aqua", Object.assign({}, LOOK, o)), pose, { size: o.size, vb: "-14 -40 228 290", attrs: 'aria-hidden="true"' }),
  };
})();
