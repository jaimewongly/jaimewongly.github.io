// Museum (Jazz Lounge): the friends seen from behind, for the audience at the tables.
// A port of Toot Toot Rally's back-of-the-head drawing (racer/js/art.js backView, BACKS), kept as its own small file
// under its own name (window.MUSEUM_BACKS), so the museum never loads the racer's art.js (it sets window.ART, which
// clashes with Cake Stacks' window.ART, used by the museum cafe). The racer's own copy is unchanged.
// The closet drawing is mirrored (left and right swap from behind), the face is painted over with the head's own shape
// in their fur, the ears go solid, and each friend's back-of-head markings go on top. Closet units throughout.
window.MUSEUM_BACKS = (() => {
  "use strict";
  const shade = (hex, k) => {   // k < 0 darker, k > 0 lighter
    if (!/^#[0-9a-f]{6}$/i.test(hex || "")) return hex;
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return "#" + ((1 << 24) | (f(r) << 16) | (f(gg) << 8) | f(b)).toString(16).slice(1);
  };
  // Blueberry's mane from behind, "Shaggy Crown, clean" (Jaime, 2026-12-28; it replaces look A2, swept locks): the same
  // shaggy mane the closet draws over his crown (dress-up/tools/blueberry-spec.js, maneBack, printed here), seen from
  // behind as ONE silhouette with one outline, the side mane joined into it, his ears up through it, and a lock at the
  // nape. drop: every path of his front mane (the closet's faceExtra; his ears stay) and of the side mane behind his
  // head (the back silhouette takes it in, so it would only add a second outline).
  const BLUEBERRY_BACK = { late: true, m: "",
    drop: ["M36,84 Q31.9,7", "M52,58 Q61.0,4", "M88,46 Q91,52 ", "M112,46 Q109,5", "M100,56 Q101,7", "M89,60 Q88,68 ", "M111,60 Q112,6", "M100,26 Q101,3", "M48,50 Q44,58 ", "M152,50 Q156,5", "M68,54 Q62,60 ", "M132,54 Q138,6", "M140,52 C164", "M160,62 Q178", "M178,128 Q18", "M166,152 Q17"],
    top: "<g fill=\"#7a4e32\" stroke=\"#7a4e32\" stroke-width=\"9\" stroke-linejoin=\"round\"><path d=\"M32,76 Q30.9,62.5 36,50 Q42.8,38.8 54,32 Q60.4,36.8 64,44 Q70.0,36.0 76,28 Q86.9,17.6 100,10 Q113.1,17.6 124,28 Q130.0,36.0 136,44 Q139.6,36.8 146,32 Q159.6,40.4 168,54 Q178.6,63.1 184,76 Q194.8,90.3 198,108 Q190.5,111.9 182,112 Q191.1,127.8 192,146 Q181.3,145.4 172,140 Q178.8,155.3 178,172 Q165.1,166.6 156,156 Q146.7,139.2 146,120 Q146.1,133.7 140,146 Q129.0,126.4 128,104 Q124.6,116.4 116,126 Q107.6,113.2 106,98 Q99.7,102.7 92,104 Q85.1,97.2 82,88 Q76.5,91.4 70,92 Q63.1,85.2 60,76 Q56.2,78.0 52,78 Q41.8,79.4 32,76 Z\"/></g><g fill=\"#5b4fa0\"><path d=\"M32,76 Q30.9,62.5 36,50 Q42.8,38.8 54,32 Q60.4,36.8 64,44 Q70.0,36.0 76,28 Q86.9,17.6 100,10 Q113.1,17.6 124,28 Q130.0,36.0 136,44 Q139.6,36.8 146,32 Q159.6,40.4 168,54 Q178.6,63.1 184,76 Q194.8,90.3 198,108 Q190.5,111.9 182,112 Q191.1,127.8 192,146 Q181.3,145.4 172,140 Q178.8,155.3 178,172 Q165.1,166.6 156,156 Q146.7,139.2 146,120 Q146.1,133.7 140,146 Q129.0,126.4 128,104 Q124.6,116.4 116,126 Q107.6,113.2 106,98 Q99.7,102.7 92,104 Q85.1,97.2 82,88 Q76.5,91.4 70,92 Q63.1,85.2 60,76 Q56.2,78.0 52,78 Q41.8,79.4 32,76 Z\"/></g><g transform=\"translate(0,-6)\"><path d=\"M68,62 C60,48 61,30 70,14 C82,24 90,40 90,56 Z\" fill=\"#7a4e32\" stroke=\"#7a4e32\" stroke-width=\"10\" stroke-linejoin=\"round\"/><path d=\"M132,62 C140,48 139,30 130,14 C118,24 110,40 110,56 Z\" fill=\"#7a4e32\" stroke=\"#7a4e32\" stroke-width=\"10\" stroke-linejoin=\"round\"/><path d=\"M68,62 C60,48 61,30 70,14 C82,24 90,40 90,56 Z\" fill=\"#93b6ea\"/><path d=\"M132,62 C140,48 139,30 130,14 C118,24 110,40 110,56 Z\" fill=\"#93b6ea\"/></g><defs><mask id=\"bkblueberrym\" maskUnits=\"userSpaceOnUse\" x=\"-60\" y=\"-60\" width=\"320\" height=\"380\"><g transform=\"translate(0,-6)\"><path d=\"M68,62 C60,48 61,30 70,14 C82,24 90,40 90,56 Z\" fill=\"#fff\"/><path d=\"M132,62 C140,48 139,30 130,14 C118,24 110,40 110,56 Z\" fill=\"#fff\"/></g></mask></defs><path d=\"M52,52 Q61.0,42.8 72,36 Q75.6,39.5 78,44 Q81.6,40.5 86,38 Q92.7,43.3 98,50 Q98.7,56.0 98,62 Q75.0,64.8 52,62 Q51.4,57.0 52,52 Z M148,62 Q125.0,64.8 102,62 Q101.3,56.0 102,50 Q107.3,43.3 114,38 Q118.5,40.4 122,44 Q124.5,39.6 128,36 Q139.0,42.8 148,52 Q148.6,57.0 148,62 Z\" fill=\"#5b4fa0\"/><g mask=\"url(#bkblueberrym)\"><path d=\"M52,52 Q61.0,42.8 72,36 Q75.6,39.5 78,44 Q81.6,40.5 86,38 Q92.7,43.3 98,50 Q98.7,56.0 98,62 Q75.0,64.8 52,62 Q51.4,57.0 52,52 Z M148,62 Q125.0,64.8 102,62 Q101.3,56.0 102,50 Q107.3,43.3 114,38 Q118.5,40.4 122,44 Q124.5,39.6 128,36 Q139.0,42.8 148,52 Q148.6,57.0 148,62 Z\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"5\" stroke-linejoin=\"round\"/></g><path d=\"M86,40 Q89,50 90,58\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M114,40 Q111,50 110,58\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M128,106 Q132,118 135,126\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M100,50 Q104,68 104,90\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M144,64 Q154,100 154,134\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M76,56 Q72,70 72,84\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M100,26 Q101,32 100,38\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M170,68 Q182,86 188,102\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M178,124 Q184,134 186,140\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/><g fill=\"#7a4e32\" stroke=\"#7a4e32\" stroke-width=\"9\" stroke-linejoin=\"round\"><path d=\"M88,160 C100,156 116,160 124,170 C132,180 136,192 134,204 C128,198 122,194 116,192 C118,198 116,204 112,208 C104,194 96,182 86,170 Z\"/></g><g fill=\"#5b4fa0\"><path d=\"M88,160 C100,156 116,160 124,170 C132,180 136,192 134,204 C128,198 122,194 116,192 C118,198 116,204 112,208 C104,194 96,182 86,170 Z\"/></g><path d=\"M100,164 Q116,172 124,190\" fill=\"none\" stroke=\"#7d72c4\" stroke-width=\"3\" stroke-linecap=\"round\"/>" };
  const BACKS = {
    tumble: { m: '<path d="M40,96 Q100,70 160,96 L160,40 L40,40 Z" fill="#a8a0b8"/><path d="M60,150 Q100,166 140,150" fill="none" stroke="#e9e4ef" stroke-width="12" stroke-linecap="round"/>' },
    capy: { m: '' },
    baba: { m: '' },
    skunky: { m: '<path d="M86,30 L114,30 L112,170 Q100,176 88,170 Z" fill="#fffaf2"/>' },
    leelee: { ear: "#5e5359", m: '' },
    jingles: { m: '' },
    daisy: { m: '' },
    mabel: { m: '' },
    snowball: { m: '' },
    hazel: { m: '<path d="M54,150 Q100,170 146,150" fill="none" stroke="#f8cfa0" stroke-width="12" stroke-linecap="round"/>' },
    lion: { line: 30, cover: "#e8945a", m: '<g fill="none" stroke="#c9733e" stroke-width="5" stroke-linecap="round"><path d="M70,70 Q80,92 66,112"/><path d="M100,62 Q112,88 98,110"/><path d="M130,70 Q140,92 126,114"/><path d="M80,118 Q92,138 78,152"/><path d="M118,120 Q130,140 116,154"/></g>' },
    pepper: { m: '' },
    lenteja: { head: "M33.1,85.9", m: '<g fill="none" stroke="#c4c8cf" stroke-width="5" stroke-linecap="round"><path d="M64,92 q10,-10 20,0"/><path d="M104,86 q10,-10 20,0"/><path d="M84,120 q10,-10 20,0"/><path d="M58,134 q8,-8 16,0"/><path d="M122,128 q10,-10 20,0"/></g>' },
    pip: { m: '' },
    luigi: { m: '' },
    cheese: { m: '<ellipse cx="100" cy="162" rx="54" ry="26" fill="#ffe7c2"/>' },
    snowpig: { m: '' },
    blueberry: BLUEBERRY_BACK,   // his mane, from behind (above)
    gator: { m: '<g fill="#5fae6c" stroke="#7a4e32" stroke-width="3"><ellipse cx="100" cy="62" rx="6" ry="8"/><ellipse cx="100" cy="84" rx="7" ry="9"/><ellipse cx="100" cy="108" rx="7.5" ry="10"/><ellipse cx="100" cy="134" rx="8" ry="10.5"/></g>' },
    camel: { m: '' },
  };
  const isOutline = (c) => !c || c === "none" || /^#7a4e32$/i.test(c);
  const fillOf = (el) => el.getAttribute("fill") || (el.parentNode && el.parentNode.getAttribute && el.parentNode.getAttribute("fill")) || "";
  const firstY = (d) => { const m = /^\s*M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(d || ""); return m ? +m[2] : 999; };
  function backView(svg, id, hat) {
    const keepEars = hat;
    let doc;
    try { doc = new DOMParser().parseFromString(svg, "image/svg+xml"); } catch (e) { return svg; }
    const root = doc.documentElement; if (!root || root.nodeName !== "svg") return svg;
    const NS = "http://www.w3.org/2000/svg", B = BACKS[id] || {}, pre = "bk" + id.replace(/\W/g, "");
    let extra = "";
    if (id === "rosie") {
      // the teapot: her face is the last few shapes after the lid; from behind it's just the pot and its pattern
      const kids = [...root.childNodes]; let lastG = -1; kids.forEach((n, i) => { if (n.nodeName === "g") lastG = i; });
      kids.forEach((n, i) => { if (i > lastG && n.nodeName !== "defs" && n.nodeName !== "style") root.removeChild(n); });
    } else {
      if (B.drop) for (const p of [...root.getElementsByTagName("path")]) if (B.drop.some((x) => (p.getAttribute("d") || "").startsWith(x))) p.remove();
      const paths = [...root.getElementsByTagName("path")], hp = B.head || "M100,5";
      const head = paths.find((p) => (p.getAttribute("d") || "").startsWith(hp) && !isOutline(fillOf(p)) && !/url\(/.test(fillOf(p)));
      if (head) {
        const d = head.getAttribute("d"), tf = head.getAttribute("transform") || "", T = tf ? ` transform="${tf}"` : "";
        const fur = B.cover || fillOf(head);
        // the ears: siblings before the head in the outline group, starting high up
        // the ears: shapes in the outline groups (the closet draws the brown outline as a fat stroke under each fill)
        // that start high up, i.e. not the body, arms or feet
        const inOutline = (p) => p.parentNode && p.parentNode.getAttribute && p.parentNode.getAttribute("stroke") === "#7a4e32" && p.parentNode.getAttribute("fill") === "#7a4e32";
        let ears = "";
        if (!keepEars) {
          for (const p of paths) {
            if (!inOutline(p)) continue;
            const pd = p.getAttribute("d"); if (!pd || pd === d || firstY(pd) > 100) continue;
            const twin = paths.find((q) => q !== p && q.getAttribute("d") === pd && !isOutline(fillOf(q)));
            const ef = B.ear || (B.cover ? fur : twin ? fillOf(twin) : fur), pt = p.getAttribute("transform"), PT = pt ? ` transform="${pt}"` : "";
            ears += `<path d="${pd}"${PT} fill="#7a4e32" stroke="#7a4e32" stroke-width="10" stroke-linejoin="round"/><path d="${pd}"${PT} fill="${ef}"/>`;
          }
        }
        const line = hat ? 76 : -300;
        // Capy's fruit always sits on top: lift it out and put it back over the new head
        let fruit = "";
        if (id === "capy") for (const n of [...root.getElementsByTagName("g")]) if (/^translate\(1[01]\d 5\d\)/.test(n.getAttribute("transform") || "")) fruit += new XMLSerializer().serializeToString(n);
        extra = `<defs><clipPath id="${pre}o"><path clip-rule="evenodd" d="M-300,-300H500V500H-300Z ${d}"${T}/></clipPath>` +
          `<clipPath id="${pre}l"><rect x="-300" y="${line}" width="800" height="600"/></clipPath><clipPath id="${pre}h"><path d="${d}"${T}/></clipPath></defs>` +
          (ears ? `<g clip-path="url(#${pre}o)">${ears}</g>` : "") +
          `<g clip-path="url(#${pre}l)"><path d="${d}"${T} fill="none" stroke="#7a4e32" stroke-width="10" stroke-linejoin="round"/><path d="${d}"${T} fill="${fur}"/>` +
          `<g clip-path="url(#${pre}h)">${B.late ? "" : B.m || ""}` +
          // the crown whorl and the nape: what tells you it's the back of a head (B.late: a mane that lies over the nape
          // instead, and hides the whorl; B.top: a piece over the head's edge, e.g. a mane tuft between the ears)
          (B.late ? "" : `<path d="M92,70 q10,4 8,18 M104,68 q9,6 5,19" fill="none" stroke="${shade(fur, -0.1)}" stroke-width="4" stroke-linecap="round"/>`) +
          `<path d="M66,146 q6,8 12,0 q6,8 12,0 q6,8 12,0 q6,8 12,0 q6,8 12,0 q6,8 12,0" fill="none" stroke="${shade(fur, -0.14)}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
          `${B.late ? B.m || "" : ""}</g>${B.top || ""}</g>` + (fruit ? `<g${T}>${fruit}</g>` : "");
      }
    }
    const g = doc.createElementNS(NS, "g"); g.setAttribute("transform", "translate(200 0) scale(-1 1)");
    for (const n of [...root.childNodes]) if (n.nodeName !== "style" && n.nodeName !== "defs") g.appendChild(n);
    root.appendChild(g);
    let out = new XMLSerializer().serializeToString(root);
    if (extra) out = out.replace(/<\/svg>\s*$/, `<g transform="translate(200 0) scale(-1 1)">${extra}</g></svg>`);
    return out;
  }

  // ---- a whole friend from behind, sitting (the Jazz Lounge audience) ----
  // On top of the back of the head: from behind there is no tummy patch and no feet (they point at the stage), no floor
  // shadow (they sit on a chair), and the tail sits over the back instead of peeking out behind it.
  // cheer: Capy's teacup. His own left arm (it is on the right once mirrored) comes off, and a raised one, the same
  // chunky house arm in his fur, holds a little teacup up beside his head.
  const yOf = (el) => {
    const n = el.nodeName, a = (k) => +(el.getAttribute(k) || 0);
    if (n === "ellipse" || n === "circle") return a("cy");
    if (n === "path") { const m = /^\s*M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(el.getAttribute("d") || ""); return m ? +m[2] : 0; }
    return 0;
  };
  const xOf = (el) => (el.nodeName === "ellipse" || el.nodeName === "circle") ? +(el.getAttribute("cx") || 0) : 0;
  const isOutlineGroup = (n) => n.nodeName === "g" && n.getAttribute("stroke") === "#7a4e32" && n.getAttribute("fill") === "#7a4e32";
  const ARM_L = "M84,159";   // the closet's left arm: its outline and fill both start here
  function seated(svg, id, cheer) {
    let doc;
    try { doc = new DOMParser().parseFromString(svg, "image/svg+xml"); } catch (e) { return backView(svg, id, false); }
    const root = doc.documentElement; if (!root || root.nodeName !== "svg") return backView(svg, id, false);
    const all = [...root.getElementsByTagName("*")];
    // the floor shadow
    for (const e of all) if (e.nodeName === "ellipse" && e.getAttribute("cy") === "238" && e.getAttribute("opacity")) e.remove();
    // the body: the closet draws its outline group, then its fill group (both start with the body path), then the tummy,
    // paws and feet (often in a body-detail clip group), then the head. Some friends sit inside a scaling group or two.
    const body = all.find((g) => g.nodeName === "g" && !isOutlineGroup(g) && [...g.children].some((c) => (c.getAttribute("d") || "").startsWith("M70,158")));
    if (body) {
      const parent = body.parentNode, kids = [...parent.children], bi = kids.indexOf(body);
      // the tummy and the feet go; the paws at the ends of the arms stay
      const drop = (e) => { const x = xOf(e), y = yOf(e); return (e.nodeName === "ellipse" && x > 70 && x < 130 && y > 170) || y > 210 || (cheer && e.nodeName === "ellipse" && x < 60 && y > 190); };
      for (let i = bi + 1; i < kids.length; i++) {
        const n = kids[i]; if (n.nodeName === "defs" || n.getAttribute("mask") || n.getAttribute("transform")) break;
        if (n.nodeName === "g") { for (const e of [...n.getElementsByTagName("*")]) if (e.nodeName !== "g" && drop(e)) e.remove(); }
        else if (drop(n)) n.remove();
      }
      // the tail: what is drawn before the body outline (not an ear, the head's own mane, or the shadow) goes over the back
      const oi = kids.findIndex(isOutlineGroup);
      if (oi > 0) {
        const tail = kids.slice(0, oi).filter((n) => n.nodeName !== "defs" && n.nodeName !== "style" && !/ear/.test(n.getAttribute("class") || "") && n.getAttribute("opacity") == null && !/translate\(0,-6\)/.test(n.getAttribute("transform") || ""));
        const at = body.nextSibling; for (const t of tail) parent.insertBefore(t, at);
      }
    }
    if (cheer) for (const e of [...root.getElementsByTagName("path")]) if ((e.getAttribute("d") || "").startsWith(ARM_L)) e.remove();
    let out = backView(new XMLSerializer().serializeToString(root), id, false);
    if (cheer) {
      // closet units, before the mirror: the shoulder (60,168), the paw up at (30,116), the cup on top of it
      const fur = /fill="(#[0-9a-f]{6})"[^>]*transform="translate\(0,-6\)/i.exec(svg), F = fur ? fur[1] : "#d6a06e";
      const arm = "M74,168 C56,172 30,160 12,134 C4,122 -6,106 4,98 C14,92 20,104 26,116 C36,134 58,146 80,150 Z";
      const cup = `<g transform="translate(0 82) rotate(-6)"><path d="M-17,-14 H17 C17,2 10,12 0,12 C-10,12 -17,2 -17,-14 Z" fill="#fffaf3" stroke="#7a4e32" stroke-width="4.5" stroke-linejoin="round"/>` +
        `<path d="M17,-9 C27,-9 27,4 15,4" fill="none" stroke="#7a4e32" stroke-width="4.5" stroke-linecap="round"/><path d="M-12,-3 H12" stroke="#ff8fb0" stroke-width="4" stroke-linecap="round"/></g>`;
      const ins = out.lastIndexOf('<g transform="translate(200 0) scale(-1 1)"><defs>'), raised = `<g class="jz-cup-arm" transform="translate(200 0) scale(-1 1)"><path d="${arm}" fill="#7a4e32" stroke="#7a4e32" stroke-width="10" stroke-linejoin="round"/>` +
        `<path d="${arm}" fill="${F}"/>${cup}<ellipse cx="2" cy="100" rx="12" ry="10" fill="${shade(F, -0.28)}" stroke="#7a4e32" stroke-width="4"/></g>`;
      out = ins > 0 ? out.slice(0, ins) + raised + out.slice(ins) : out.replace(/<\/svg>\s*$/, raised + "</svg>");
    }
    return out;
  }
  return { view: backView, seated, BACKS };
})();
