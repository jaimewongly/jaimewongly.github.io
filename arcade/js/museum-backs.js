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
  // Blueberry's mane from behind, "Ink mohawk, full mane" (Jaime, 2026-12-30; it replaces "Shaggy Crown, clean"):
  // the closet's mane (dress-up/tools/blueberry-spec.js, maneBack, printed here), seen from behind: his ink mohawk
  // on a full crest of hair over the back of his crown that flows down his neck into the long mane, one outline.
  // drop: the paths of his front mohawk (the closet's faceExtra; his ears stay) and of the long mane behind his head
  // (the back silhouette takes it in, so it would only add a second outline).
  const BLUEBERRY_BACK = { late: true, m: "",
    drop: ["M88,66 Q", "M100,30 Q101,4", "M134,52 C164", "M156,62 Q176", "M172,124 Q18"],
    top: "<g transform=\"translate(0,-6)\"><g fill=\"#7a4e32\" stroke=\"#7a4e32\" stroke-width=\"9\" stroke-linejoin=\"round\"><path d=\"M88,66 Q84.8,58.3 86,50 Q88.2,46.2 92,44 Q89.3,38.3 90,32 Q93.7,29.9 98,30 Q97.3,23.7 100,18 Q104.4,22.2 106,28 Q109.6,29.2 112,32 Q112.7,38.3 110,44 Q112.8,46.4 114,50 Q115.2,58.3 112,66 Q100.0,69.4 88,66 Z\"/><path d=\"M82,56 C88,38 132,38 142,56 C162,80 172,120 178,186 C160,170 140,152 122,142 C106,122 92,96 82,56 Z\"/><path d=\"M134,52 C164,52 186,74 190,104 C194,132 190,160 178,186 C168,168 162,140 156,112 C152,90 144,72 134,62 Z\"/></g><g fill=\"#2f2b4e\"><path d=\"M88,66 Q84.8,58.3 86,50 Q88.2,46.2 92,44 Q89.3,38.3 90,32 Q93.7,29.9 98,30 Q97.3,23.7 100,18 Q104.4,22.2 106,28 Q109.6,29.2 112,32 Q112.7,38.3 110,44 Q112.8,46.4 114,50 Q115.2,58.3 112,66 Q100.0,69.4 88,66 Z\"/><path d=\"M82,56 C88,38 132,38 142,56 C162,80 172,120 178,186 C160,170 140,152 122,142 C106,122 92,96 82,56 Z\"/><path d=\"M134,52 C164,52 186,74 190,104 C194,132 190,160 178,186 C168,168 162,140 156,112 C152,90 144,72 134,62 Z\"/></g><path d=\"M100,30 Q101,44 100,58\" fill=\"none\" stroke=\"#514c7c\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M96,64 Q112,100 132,130\" fill=\"none\" stroke=\"#514c7c\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M116,58 Q136,90 156,130\" fill=\"none\" stroke=\"#514c7c\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M156,62 Q176,82 180,112\" fill=\"none\" stroke=\"#514c7c\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M172,124 Q180,150 176,172\" fill=\"none\" stroke=\"#514c7c\" stroke-width=\"3\" stroke-linecap=\"round\"/></g>" };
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
      // BACK_STYLE (a mock flag, 2026-12-30): tummy false = the cream tummy patch goes (it is on the front); nape "waves"
      // (the old wavy line), "soft" (one soft curve) or "none"
      const ST = Object.assign({ tummy: true, nape: "waves" }, window.BACK_STYLE || {});
      if (!ST.tummy) for (const e of [...root.getElementsByTagName("ellipse")]) {
        const x = +e.getAttribute("cx"), y = +e.getAttribute("cy"), rx = +e.getAttribute("rx");
        if (!(Math.abs(x - 100) < 4 && y > 170 && y < 216 && rx > 14 && !e.getAttribute("opacity"))) continue;
        // and the lines drawn on it (Gator's belly scales): stroke-only paths right after it
        for (let n = e.nextElementSibling; n && n.nodeName === "path" && !n.getAttribute("fill") && n.getAttribute("stroke"); ) { const k = n.nextElementSibling; n.remove(); n = k; }
        e.remove();
      }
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
          (ST.nape === "waves" ? `<path d="M66,146 q6,8 12,0 q6,8 12,0 q6,8 12,0 q6,8 12,0 q6,8 12,0 q6,8 12,0" fill="none" stroke="${shade(fur, -0.14)}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
            : ST.nape === "soft" ? `<path d="M80,152 Q100,160 120,152" fill="none" stroke="${shade(fur, -0.1)}" stroke-width="3.5" stroke-linecap="round"/>` : "") +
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
