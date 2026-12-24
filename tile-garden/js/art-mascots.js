// Tile Garden mascot options for Jaime (tools/mascot-options.html). All on Mabel's body template
// (viewBox 0 0 200 250, the same head, body and arms), flat house style. The one she picks moves into art.js.
(function () {
  const O = "#7a4e32", SW = 5;
  const HEAD = "M100,56 C146,56 172,78 172,114 C172,150 142,168 100,168 C58,168 28,150 28,114 C28,78 54,56 100,56 Z";
  const body = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z";
  const armR0 = "M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z";
  const armL0 = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z";
  const tileIcon = (name, x, y, sc) => { const k = window.ART.KINDS.garden.find(k => k.name === name); return `<g transform="translate(${x},${y}) scale(${sc}) translate(-20,-20)">${k.draw()}</g>`; };
  const cand = (name, x, y, sc) => { for (const [, list] of window.CANDIDATES || []) for (const [n, d] of list) if (n === name) return `<g transform="translate(${x},${y}) scale(${sc}) translate(-20,-20)">${d()}</g>`; return ""; };

  // spec: { fur, body, belly, head, ears: [paths], inner: svg, behind: svg, top: svg, nose: svg, mouthY, eyeY, eyes: [xL, xR] }
  function buddy(spec, pose = "idle", opt = {}) {
    const RAISE = 80, upR = pose === "cheer", upL = pose === "wave" || pose === "cheer";
    const tfR = upR ? `transform="rotate(-${RAISE} 136 182)"` : "", tfL = upL ? `transform="rotate(${RAISE} 64 182)"` : "";
    const UP = 6, HU = `transform="translate(0,-${UP})"`;
    const joint = cx => `M${cx - 11},168 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0 Z`;
    const P = ([d, up, tf]) => `<path d="${d}"${up ? " " + HU : ""}${tf ? " " + tf : ""}/>`;
    const furParts = [[body], ...(upL ? [[joint(76)]] : []), ...(upR ? [[joint(124)]] : []), [armL0, 0, tfL], [armR0, 0, tfR]];
    const headParts = [...(spec.ears || []).map(e => [e, 1]), [spec.head || HEAD, 1]];
    const ey = spec.eyeY || 115, [ex1, ex2] = spec.eyes || [78, 122], my = spec.mouthY || 137;
    let s = `<svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg">`;
    if (spec.fit) s += `<g transform="${spec.fit}">`;
    s += `<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>`;
    if (spec.behind) s += spec.behind(HU);
    const all = [...furParts, ...headParts];
    s += `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">` + all.map(P).join("") + `</g>`;
    s += `<g fill="${spec.body}">` + furParts.map(P).join("") + `</g>`;
    s += `<g fill="${spec.fur}">` + headParts.map(P).join("") + `</g>`;
    s += `<path d="M82,178 C80,196 84,214 100,216 C116,214 120,196 118,178 C110,172 90,172 82,178 Z" fill="${spec.belly}"/>`;
    if (spec.hold) s += upR ? spec.hold(spec, true) : `<g ${tfR}>${spec.hold(spec)}</g>`; // something held in the right paw (it moves with the arm)
    s += `<g ${HU}>`;
    if (spec.inner) s += spec.inner;
    if (spec.muzzle) s += spec.muzzle;
    const er = spec.eyeR || [5.4, 6.2];
    if (opt.happy) s += `<path d="M${ex1 - 8},${ey + 1} Q${ex1},${ey - 9} ${ex1 + 8},${ey + 1} M${ex2 - 8},${ey + 1} Q${ex2},${ey - 9} ${ex2 + 8},${ey + 1}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
    else { const k = er[1] / 6.2; s += `<ellipse cx="${ex1}" cy="${ey - k}" rx="${5.33 * k}" ry="${10.4 * k}" fill="${O}"/><ellipse cx="${ex2}" cy="${ey - k}" rx="${5.33 * k}" ry="${10.4 * k}" fill="${O}"/><circle cx="${ex1 + 1.82 * k}" cy="${ey - 5.68 * k}" r="${1.71 * k}" fill="#fff"/><circle cx="${ex2 + 1.82 * k}" cy="${ey - 5.68 * k}" r="${1.71 * k}" fill="#fff"/>` +
      (spec.shine2 ? `<circle cx="${ex1 - 2 * k}" cy="${ey + 4 * k}" r="${1 * k}" fill="#fff"/><circle cx="${ex2 - 2 * k}" cy="${ey + 4 * k}" r="${1 * k}" fill="#fff"/>` : ""); }
    s += `<ellipse cx="${ex1 - 18}" cy="${ey + 19}" rx="11" ry="6.5" fill="#ffb0c0"/><ellipse cx="${ex2 + 18}" cy="${ey + 19}" rx="11" ry="6.5" fill="#ffb0c0"/>`;
    s += spec.nose || `<ellipse cx="100" cy="127" rx="8" ry="6" fill="#5a4636" stroke="${O}" stroke-width="2.4"/><circle cx="97.5" cy="125" r="1.8" fill="#fff" opacity=".8"/>`;
    s += pose === "cheer" ? `<path d="M${spec.wide ? 82 : 90},${my + 1} Q100,${my + (spec.wide ? 20 : 14)} ${spec.wide ? 118 : 110},${my + 1} Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
      : spec.wide ? `<path d="M80,${my} Q100,${my + 12} 120,${my}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`
        : `<path d="M91,${my} Q95.5,${my + 5} 100,${my} Q104.5,${my + 5} 109,${my}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (spec.top) s += spec.top;
    s += `</g>`;
    if (pose === "cheer") s += `<path d="M14,108 l8,-3 M18,92 l8,2 M186,108 l-8,-3 M182,92 l-8,2" stroke="#f7cf55" stroke-width="4" stroke-linecap="round"/>`;
    return s + (spec.fit ? `</g>` : "") + `</svg>`;
  }

  const MASCOTS = {
    squirrel: {
      name: "Hazel the squirrel", note: "Keeps the name (hazelnut!). A big fluffy tail, and an acorn held in her paw.",
      fur: "#f2ad6c", body: "#eba062", belly: "#fde6c8",
      fit: "translate(112,242) scale(.88) translate(-100,-242)", // room for the big tail
      ears: ["M42,90 C32,68 34,42 50,32 C60,46 70,60 72,72 Z", "M158,90 C168,68 166,42 150,32 C140,46 130,60 128,72 Z"],
      inner: `<path d="M48,78 C43,64 45,52 51,46 C56,54 61,62 63,70 Z M152,78 C157,64 155,52 149,46 C144,54 139,62 137,70 Z" fill="#ffc9b4"/>`,
      // a big fluffy tail: a chain of puffs curling up behind her, a lighter fluff inside, a few fur flicks
      behind: () => {
        const puffs = [[130, 215, 20], [152, 201, 26], [170, 176, 30], [178, 145, 32], [178, 112, 34], [170, 80, 34], [154, 56, 30], [136, 46, 22], [206, 160, 10], [210, 126, 10], [208, 94, 10], [198, 64, 10], [186, 196, 10], [176, 36, 10]];
        const inner = [[156, 200, 13], [170, 176, 17], [180, 146, 19], [182, 114, 20], [176, 84, 19], [162, 62, 16], [146, 52, 10]];
        const c = ([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
        // on her left (our left), so the paw holding the acorn stays clear of it
        return `<g transform="translate(200,0) scale(-1,1)"><g stroke="${O}" stroke-width="${SW * 2}" fill="${O}">${puffs.map(c).join("")}</g><g fill="#d98c52">${puffs.map(c).join("")}</g>` +
          `<g fill="#f2b47a">${inner.map(c).join("")}</g></g>`;
      },
      muzzle: `<ellipse cx="100" cy="133" rx="27" ry="19" fill="#fde6c8"/>`,
      nose: `<path d="M93,124 Q100,120 107,124 Q104,130 100,131 Q96,130 93,124 Z" fill="#5a4636" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`,
      // an acorn held in her paw (it used to sit by her ear)
      hold: (sp, up) => `<g transform="${up ? "translate(184,138) rotate(-8) scale(1.15)" : "translate(172,186) rotate(14) scale(1.15)"}"><path d="M-11,0 C-11,13 -5,20 0,20 C5,20 11,13 11,0 Z" fill="#f0c88a" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>` +
        `<path d="M-14,1 C-14,-10 14,-10 14,1 C14,4 -14,4 -14,1 Z" fill="#9c6436" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/><path d="M-8,-3 h16 M-6,-7 h12" stroke="#8a5a32" stroke-width="1.8" stroke-linecap="round"/>` +
        `<path d="M0,-7 C0,-12 2,-15 5,-16" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="-5" cy="9" rx="2.4" ry="4" fill="#fff" opacity=".5"/></g>` +
        `<g transform="${up ? "translate(13,-44)" : ""}"><ellipse cx="158" cy="207" rx="10" ry="8.6" fill="${sp.body}" stroke="${O}" stroke-width="4"/><path d="M159,202 q4,1 5,5 M156,205 q4,1 5,5" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round" opacity=".5"/></g>`,
    },
    bunny: {
      name: "Clover the bunny", note: "Soft white bunny with tall ears and a four-leaf clover on one ear.",
      fur: "#fffaf3", body: "#f6ebe0", belly: "#fffaf3",
      ears: ["M60,76 C46,52 44,14 60,10 C76,7 82,46 80,70 Z", "M140,76 C154,52 156,14 140,10 C124,7 118,46 120,70 Z"],
      inner: `<path d="M63,64 C55,46 55,24 62,21 C70,20 72,44 71,62 Z M137,64 C145,46 145,24 138,21 C130,20 128,44 129,62 Z" fill="#ffc4d2"/>`,
      nose: `<path d="M93,124 Q100,120 107,124 Q104,130 100,131 Q96,130 93,124 Z" fill="#ff8fa6" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`,
      mouthY: 136,
      top: `<g transform="translate(150,26) rotate(18) scale(1.15)"></g>`,
    },
    frog: {
      name: "Fern the frog", note: "A cheerful green frog with a wide smile and a lily pad (with a water lily) on her head.",
      fur: "#a3dd86", body: "#93d27a", belly: "#e8f7cf", wide: true,
      head: "M100,64 C152,64 180,86 180,120 C180,154 146,168 100,168 C54,168 20,154 20,120 C20,86 48,64 100,64 Z",
      ears: ["M38,78 a28,28 0 1,0 56,0 a28,28 0 1,0 -56,0 Z", "M106,78 a28,28 0 1,0 56,0 a28,28 0 1,0 -56,0 Z"],
      eyes: [66, 134], eyeY: 80, eyeR: [7, 8], shine2: true, mouthY: 132,
      nose: `<circle cx="93" cy="118" r="2.4" fill="#5a9a48"/><circle cx="107" cy="118" r="2.4" fill="#5a9a48"/>`,
      top: `<g transform="translate(136,46) rotate(12)"><path d="M0,0 L-6,-14 C14,-16 30,-8 30,0 C30,8 14,12 0,12 C-14,12 -30,8 -30,0 C-30,-8 -20,-14 -10,-15 Z" fill="#6fb35a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M-8,-4 C-10,-14 -4,-20 0,-24 C4,-20 10,-14 8,-4 C4,-1 -4,-1 -8,-4 Z" fill="#ff9fb8" stroke="${O}" stroke-width="3.6" stroke-linejoin="round"/><path d="M-12,-3 C-18,-8 -18,-14 -16,-16 C-11,-13 -8,-9 -7,-4 Z M12,-3 C18,-8 18,-14 16,-16 C11,-13 8,-9 7,-4 Z" fill="#ffc4d6" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/></g>`,
    },
    hedgehog: {
      name: "Hazel, softer", note: "The same hedgehog, made softer: rounded spines like a hood, bigger shiny eyes, no dark spine marks.",
      fur: "#fdebd6", body: "#f3d8b8", belly: "#fdebd6", eyeR: [6.4, 7.4], shine2: true,
      ears: ["M44,80 C36,74 36,62 44,58 C52,54 62,60 61,70 Z", "M156,80 C164,74 164,62 156,58 C148,54 138,60 139,70 Z"],
      inner: `<path d="M46,74 C42,70 42,64 46,62 C50,60 55,64 54,68 Z M154,74 C158,70 158,64 154,62 C150,60 145,64 146,68 Z" fill="#ffbccb"/>`,
      behind: HU => {
        let d = "", n = 11;
        for (let i = 0; i <= n; i++) {
          const a0 = (160 + i * 220 / (n + 1)) * Math.PI / 180, a1 = (160 + (i + 1) * 220 / (n + 1)) * Math.PI / 180, am = (a0 + a1) / 2;
          const p = (a, r) => `${(100 + 90 * r * Math.cos(a)).toFixed(1)},${(112 + 84 * r * Math.sin(a)).toFixed(1)}`;
          d += (i ? " " : "M" + p(a0, 0.92)) + ` Q${p(am, 1.16)} ${p(a1, 0.92)}`;
        }
        return `<path d="${d} L172,124 L28,124 Z" ${HU} fill="#c99a6e" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>`;
      },
      top: `<g transform="translate(144,46) scale(1.2) translate(-20,-20)">${(window.ART.KINDS.garden.find(k => k.name === "Daisy") || { draw: () => "" }).draw()}</g>`,
    },
  };
  // the clover on Clover's ear, drawn from the tile candidates once they've loaded
  MASCOTS.bunny.top = `<g transform="translate(148,30) rotate(20) scale(1.2) translate(-20,-20)">${(() => { for (const [, l] of window.CANDIDATES || []) for (const [n, d] of l) if (n === "Four-leaf clover") return d(); return ""; })()}</g>`;

  window.MASCOTS = { list: MASCOTS, draw: (id, pose, opt) => buddy(MASCOTS[id], pose, opt), tileIcon, cand };
})();
