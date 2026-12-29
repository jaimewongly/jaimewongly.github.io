/* Cozy Arcade Museum: the Jazz Lounge's drawing (museum.html#lounge), the museum's fourth room. Jaime's approved
 * "Honey Marble" look (round 8, 2026-12-25): dark wood walls, navy velvet drapes on gold rope tie-backs with tassels,
 * five stage spotlights on a brass rod, two wall lamps, a "Now playing" board, a honey and cream diamond marble floor
 * with brass dots, travertine tables with gold rims on brass bases and two blue velvet chairs each, angled to the stage.
 *
 * The house band, in navy and gold: Lion (double bass), Luigi (saxophone, the bandleader), Snowball the pig (trumpet),
 * Leelee (stage piano) and Pepper (drums). The friends are the Dress-Up Closet's own drawings (window.COZY_VISIT,
 * loaded by museum.js), re-posed and dressed here. All three in the front row stand on the one stage floor line
 * (Jaime's last note: nobody floats). Leelee and Pepper are on the riser behind.
 *
 * MUSEUM_LOUNGE.room(o) draws the whole room (viewBox 0 0 390 630); o.cast: the closet is ready (no band before),
 * o.tune: the tune's name for the board. Each player is a <g class="jz-p" data-who="..."> with its own spotlight cone
 * (.jz-cone), its solo light (.jz-hot), glow, notes and tag (.jz-tag); museum.js lights one up by putting
 * data-solo="<who>" on the scene. Over everything, one see-through tap area per player (.jz-hit). */
(function () {
  "use strict";
  const A = window.MUSEUM_ART;
  const INK = "#7a4e32", CREAM = "#fffdf8", WOOD = "#8a5c40", WOOD2 = "#a06d4b", BRASS = "#e8c069", BRASS2 = "#cf9f45", GOLD = "#e0b04a", GOLD2 = "#b98a2c";
  const FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif';
  const S = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, fill, w = 2.5) => `<path d="${d}" fill="${fill}" ${S(w)}/>`;
  const Ln = (d, col = INK, w = 1.6) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const txt = (x, y, t, size, o = {}) => `<text x="${x}" y="${y}" font-family='${FONT}' font-size="${size}" font-weight="${o.w || 900}" fill="${o.fill || INK}" text-anchor="${o.a || "middle"}"${o.ls ? ` letter-spacing="${o.ls}"` : ""}${o.id ? ` id="${o.id}"` : ""}>${t}</text>`;
  const G = (tf, s) => `<g transform="${tf}">${s}</g>`;
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const W = 390, HH = 630, STAGE = 380, F = STAGE - 6;   // F: the front row's stage floor line
  const H = 112, K = H / 128, RISE = 78;                    // H: everyone's closet box (house size)

  // ---------- a friend, house body size: feet at x,fy ----------
  // The band always plays in its band clothes, whatever is saved in the Dress-Up Closet: the friend is drawn in their
  // everyday look (the closet re-reads cozy.wardrobe on every drawing, so for this one call it is handed the save
  // without this friend in it; nothing is written), then dressed below.
  function everyday(id, draw) {
    const SP = window.Storage && window.Storage.prototype, real = SP && SP.getItem;
    if (real) SP.getItem = function (k) {
      const v = real.call(this, k); if (k !== "cozy.wardrobe" || !v) return v;
      try { const w = JSON.parse(v); if (w && typeof w === "object" && !Array.isArray(w)) { delete w[id]; return JSON.stringify(w); } } catch (e) { /* as saved */ }
      return v;
    };
    try { return draw(); } finally { if (real) SP.getItem = real; }
  }
  function friend(id, x, fy, h = H, reshape) {
    const V = window.COZY_VISIT; if (!V) return "";
    const b = A.stand(x, fy, h);
    let s = ""; try { s = everyday(id, () => V.drawFriend(id, { viewBox: "-50 -40 300 290" })) || ""; if (reshape && s) s = reshape(s) || ""; } catch (e) { s = ""; }
    if (!/^\s*<svg[\s>]/.test(s)) return "";
    return s.replace(/^\s*<svg/, `<svg x="${b.x.toFixed(1)}" y="${b.y.toFixed(1)}" width="${b.w.toFixed(1)}" height="${b.h.toFixed(1)}"`);
  }

  // ---------- music notes ----------
  const note = (x, y, k = 1, r = 0, c = CREAM) => G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r}) scale(${k.toFixed(3)})`,
    `<path d="M4,0 V-20 C9,-18 13,-15 13,-9" fill="none" ${S(2.6)}/><ellipse cx="0" cy="0" rx="5.6" ry="4.4" transform="rotate(-20)" fill="${c}" ${S(2.4)}/>`);
  const note2 = (x, y, k = 1, r = 0, c = CREAM) => G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r}) scale(${k.toFixed(3)})`,
    `<path d="M4,0 V-20 L20,-24 V-4" fill="none" ${S(2.6)}/><path d="M4,-20 L20,-24 V-19 L4,-15 Z" fill="${INK}"/><ellipse cx="0" cy="0" rx="5.6" ry="4.4" transform="rotate(-20)" fill="${c}" ${S(2.4)}/><ellipse cx="16" cy="-4" rx="5.6" ry="4.4" transform="rotate(-20)" fill="${c}" ${S(2.4)}/>`);

  // ---------- the instruments (in the friend's own scale: k = H / 128; origin at the player's feet) ----------
  // the double bass, standing on its end pin, tipped a little
  function bass(x, fy, k, tilt, wood = "#c98548", purf = "#e8ad74", board = "#5a3a2a") {
    const body = "M0,-8 C20,-8 33,-16 33,-32 C33,-46 22,-52 21,-62 C21,-70 27,-74 27,-84 C27,-96 16,-102 0,-102 C-16,-102 -27,-96 -27,-84 C-27,-74 -21,-70 -21,-62 C-22,-52 -33,-46 -33,-32 C-33,-16 -20,-8 0,-8 Z";
    return G(`translate(${x} ${fy}) scale(${k.toFixed(3)}) rotate(${tilt})`, `
      <path d="M0,0 V-10" ${S(3)}/>${P(body, wood, 2.8)}
      <path d="M-20,-30 C-20,-20 -10,-13 0,-13 C10,-13 20,-20 20,-30" fill="none" stroke="${purf}" stroke-width="3" stroke-linecap="round"/>
      ${Ln("M-13,-58 c-5,4 5,10 0,16 M13,-58 c5,4 -5,10 0,16", INK, 2.2)}${P("M-6,-14 L-4,-30 H4 L6,-14 Z", "#5a3a2a", 2)}${P("M-11,-46 H11 L9,-52 H-9 Z", CREAM, 2)}
      ${P("M-4.5,-50 L-4,-156 H4 L4.5,-50 Z", board, 2.2)}${P("M-3.5,-156 C-9,-160 -9,-172 0,-172 C8,-172 9,-164 3,-160 L3.5,-156 Z", wood, 2.4)}
      <circle cx="0" cy="-166" r="2.4" fill="${INK}"/>${Ln("M-6,-150 h-4 M-6,-142 h-4 M6,-150 h4 M6,-142 h4", INK, 2.6)}
      <g class="jz-strings">${Ln("M-1.6,-30 V-154 M1.6,-30 V-154", "#fff1dc", .9)}</g>`);
  }
  // a compact alto sax held at the chest: the neck up to the mouth, the bell turned up beside it
  const sax = (x, fy, k) => G(`translate(${x} ${fy}) scale(${k.toFixed(3)}) rotate(-8)`, `
    <path d="M1,-47 C-3,-46 -6,-43 -6,-38" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M1,-47 C-3,-46 -6,-43 -6,-38" fill="none" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-6,-38 L-7,-12 C-7,-5 -2,-2 3,-3 C7,-4 8,-8 8,-12 L8,-18" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-6,-38 L-7,-12 C-7,-5 -2,-2 3,-3 C7,-4 8,-8 8,-12 L8,-18" fill="none" stroke="${GOLD}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M3.5,-17 L1.5,-25 H14.5 L12.5,-17 Z" fill="${GOLD}" ${S(2)}/><ellipse cx="8" cy="-25" rx="6.8" ry="2.2" fill="${BRASS2}" ${S(1.8)}/>
    ${[-33, -27, -21, -15].map((y) => `<circle cx="${(-6.6 + (y + 38) * -.03).toFixed(2)}" cy="${y}" r="1.8" fill="${CREAM}" ${S(1.1)}/>`).join("")}
    <rect x="0" y="-49" width="3.4" height="4" rx="1.2" fill="${INK}"/>`);
  // a trumpet held low, bell down and out to the side, below the face
  const trumpet = (x, fy, k, dy) => G(`translate(${x} ${fy}) scale(${k.toFixed(3)}) translate(2 ${-50 + dy}) rotate(46)`, `
    <path d="M2,4 H30 M10,4 C6,4 6,11 10,11 H28" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M2,4 H30 M10,4 C6,4 6,11 10,11 H28" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
    ${[13, 19, 25].map((vx) => `<rect x="${vx - 2.4}" y="-5" width="4.8" height="10" rx="1.6" fill="${BRASS}" ${S(1.5)}/><rect x="${vx - 3.2}" y="-8" width="6.4" height="3.4" rx="1.4" fill="${GOLD}" ${S(1.3)}/>`).join("")}
    <path d="M30,1 L46,-7 V15 L30,7 Z" fill="${GOLD}" ${S(2.2)}/><ellipse cx="46" cy="4" rx="3.4" ry="11" fill="${BRASS}" ${S(2.2)}/>
    <rect x="-3" y="1.6" width="6" height="4.8" rx="1.6" fill="${BRASS}" ${S(1.3)}/>`);
  // a low drum kit: the bass drum, the snare on the left, a ride cymbal off to the right
  const kit = (x, fy, k) => G(`translate(${x} ${fy}) scale(${k.toFixed(3)})`, `
    ${P("M66,-2 L70,-58 M70,-58 L74,-2", "none", 3.2)}
    <g class="jz-ride">${P("M44,-60 C54,-67 86,-67 96,-60 C86,-55 54,-55 44,-60 Z", GOLD, 2.2)}<circle cx="70" cy="-61" r="2.2" fill="${GOLD2}" ${S(1.2)}/></g>
    ${Ln("M-54,-2 L-48,-36 M-42,-2 L-48,-36", INK, 3)}
    <path d="M-68,-40 V-50 H-28 V-40 C-28,-36 -68,-36 -68,-40 Z" fill="${CREAM}" ${S(2.4)}/><path d="M-68,-45 H-28" stroke="#f39a8b" stroke-width="3"/>
    <ellipse cx="-48" cy="-50" rx="20" ry="5" fill="#fff6e4" ${S(2.4)}/>
    <circle cx="0" cy="-28" r="28" fill="#f39a8b" ${S(2.8)}/><circle cx="0" cy="-28" r="22" fill="${CREAM}" ${S(2.2)}/>
    <path transform="translate(0 -28)" d="M0,-9 L2.6,-3 L9,-2.6 L4,1.6 L5.6,8 L0,4.6 L-5.6,8 L-4,1.6 L-9,-2.6 L-2.6,-3 Z" fill="${GOLD}" ${S(1.8)}/>
    ${P("M-18,-4 L-24,2 M18,-4 L24,2", "none", 3)}`);
  const stick = (x, y, r, k) => G(`translate(${x} ${y}) rotate(${r}) scale(${k.toFixed(3)})`, `<path d="M0,0 V-30" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/><path d="M0,0 V-30" stroke="#e8ad74" stroke-width="2" stroke-linecap="round"/><circle cx="0" cy="-31" r="2.6" fill="#fff1dc" ${S(1.4)}/>`);
  // a tidy stage piano on a stand: the keys' top tilted toward Leelee, a dark case in front, brass feet
  const piano = (x, y, cs = "#3a2a26", tr = GOLD) => { let keys = ""; for (let i = 1; i < 14; i++) { const nx = -40 + i * 80 / 14, fx = -35 + i * 70 / 14; keys += `M${nx.toFixed(1)},-28 L${fx.toFixed(1)},-36 `; }
    let blacks = ""; [1, 2, 4, 5, 6, 8, 9, 11, 12].forEach((i) => { const fx = -35 + i * 70 / 14; blacks += `<path d="M${(fx - 1.6).toFixed(1)},-36 h3.2 l-.4,4 h-3.4 Z" fill="${INK}"/>`; });
    return G(`translate(${x} ${y})`, `
      <path d="M-34,0 V-14 M34,0 V-14" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M-34,0 V-14 M34,0 V-14" stroke="#4a3a36" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="-40" y="-2.5" width="12" height="4" rx="2" fill="${BRASS}" ${S(1.4)}/><rect x="28" y="-2.5" width="12" height="4" rx="2" fill="${BRASS}" ${S(1.4)}/>
      <path d="M-34,-6 H34" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M-34,-6 H34" stroke="#4a3a36" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="-44" y="-28" width="88" height="15" rx="2.5" fill="${cs}" ${S(2.4)}/><path d="M-40,-20 H40" stroke="${tr}" stroke-width="1.6"/>
      <path d="M-40,-28 L-35,-36 H35 L40,-28 Z" fill="#fffdf8" ${S(2)}/>${Ln(keys, INK, .9)}${blacks}
      <path d="M-44,-28 L-39,-38 H-33 L-38,-28 Z M44,-28 L39,-38 H33 L38,-28 Z" fill="${cs}" ${S(1.8)}/>`); };
  // a little paw resting on something
  const paw = (x, y, c, rx = 6, ry = 4.6, rot = 0) => `<g transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" fill="${c}" ${S(2)}/><path d="M${(x - 1.8).toFixed(1)},${(y + ry - 3.4).toFixed(1)} v2.8 M${(x + 1.8).toFixed(1)},${(y + ry - 3.4).toFixed(1)} v2.8" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/></g>`;
  const bench = (x, y) => G(`translate(${x} ${y})`, `<path d="M-20,0 V-12 M20,0 V-12" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><rect x="-26" y="-16" width="52" height="7" rx="3" fill="#3a2a26" ${S(2)}/><rect x="-24" y="-20" width="48" height="6" rx="3" fill="#8e2b27" ${S(1.8)}/>`);

  // ---------- re-posed arms, in the closet's own units (feet at 100,238) ----------
  const ARM_L = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z";
  const ARM_R = "M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z";
  // Leelee's two forearms, from her shoulders (the sides of her body) up over the piano case to the keys
  const keyArms = (x, y, fur) => `<g class="jz-keys">${armTo(x, y, "M60,196 C60,188 64,182 72,178", [74, 177], fur, fur)}${armTo(x, y, "M140,196 C140,188 136,182 128,178", [126, 177], fur, fur)}</g>`;
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Lion plays with his own two arms: the left up behind his head to the bass's neck, the right across his belly to pluck
  function lionPlaying(svg) {
    const fur = "#ffcf7a", up = "M70,198 C50,196 28,184 12,168", across = "M134,184 C140,206 94,216 52,198";
    svg = svg.split(`<path d="${ARM_L}"/>`).join("").split(`<path d="${ARM_R}"/>`).join("").split(`<path d="${ARM_L}" />`).join("");
    const raised = `<path d="${up}" fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round"/><path d="${up}" fill="none" stroke="${fur}" stroke-width="24" stroke-linecap="round"/>
      <ellipse cx="10" cy="166" rx="14" ry="13" fill="${fur}" stroke="${INK}" stroke-width="4"/><path d="M16,158 q-6,4 0,9 M18,165 q-6,4 0,9" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    const headG = `<g stroke="#7a4e32" stroke-width="10" stroke-linejoin="round" fill="#7a4e32">`;
    svg = svg.replace(headG, raised + headG);
    const pluck = `<g class="jz-pluck"><path d="${across}" fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round"/><path d="${across}" fill="none" stroke="${fur}" stroke-width="24" stroke-linecap="round"/>
      <ellipse cx="50" cy="198" rx="14" ry="12" fill="${fur}" stroke="${INK}" stroke-width="4"/><path d="M42,194 q-2,5 2,9" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/></g>`;
    return svg.replace(/<\/svg>\s*$/, `${pluck}</svg>`);
  }
  // a friend's own two arms taken out (they get re-posed arms drawn over their instrument instead)
  const noArms = (svg) => svg.replace(new RegExp(`<path d="(${reEsc(ARM_L)}|${reEsc(ARM_R)})"[^>]*/>`, "g"), "");
  // an arm in the friend's own closet units drawn in the scene: a tube and maybe a paw
  const armTo = (fx, ffy, d, pw, fur, pawFill) => { const s = H / 290, tf = `translate(${(fx - 100 * s).toFixed(2)} ${(ffy - 238 * s).toFixed(2)}) scale(${s.toFixed(4)})`;
    return `<g transform="${tf}"><path d="${d}" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fur}" stroke-width="21" stroke-linecap="round"/>
      ${pw ? `<ellipse cx="${pw[0]}" cy="${pw[1]}" rx="13" ry="11.5" fill="${pawFill}" stroke="${INK}" stroke-width="4"/>` : ""}</g>`; };

  // ---------- the band's clothes: midnight navy, gold and cream (closet units; drawn on the body like the closet's own
  // vests, clipped to it, so paws and instruments stay where they are). Sleeves are cut along a curve across the arm.
  const NAVY = "#26305c", NAVY2 = "#3a4680", SHIRT = "#fff4dc";
  const bowtie = (c, dot) => `<path d="M100,171 L85,162 C80,160 78,164 78,171 C78,178 80,182 85,180 Z M100,171 L115,162 C120,160 122,164 122,171 C122,178 120,182 115,180 Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="95" y="165" width="10" height="12" rx="3.4" fill="${c}" stroke="${INK}" stroke-width="2.6"/>${dot ? `<circle cx="86" cy="171" r="1.8" fill="${dot}"/><circle cx="114" cy="171" r="1.8" fill="${dot}"/>` : ""}`;
  const sparkle = (pts, c) => pts.map(([x, y], i) => i % 2 ? `<circle cx="${x}" cy="${y}" r="1.7" fill="${c}"/>` : `<path d="M${x},${y - 3.4} L${x + 1},${y - 1} L${x + 3.4},${y} L${x + 1},${y + 1} L${x},${y + 3.4} L${x - 1},${y + 1} L${x - 3.4},${y} L${x - 1},${y - 1} Z" fill="${c}"/>`).join("");
  const vest = (c, trim, buttons = GOLD) => `<rect x="40" y="150" width="120" height="70" fill="${SHIRT}"/>
    <path d="M40,150 H76 L100,190 L124,150 H160 V214 L132,221 L100,214 L68,221 L40,214 Z" fill="${c}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    ${trim ? `<path d="M76,150 L100,190 L124,150" fill="none" stroke="${trim}" stroke-width="2.6"/>` : ""}
    <circle cx="100" cy="198" r="2.6" fill="${buttons}" stroke="${INK}" stroke-width="1.5"/><circle cx="100" cy="207" r="2.6" fill="${buttons}" stroke="${INK}" stroke-width="1.5"/>
    <path d="M66,200 h12 M122,200 h12" stroke="${trim || GOLD}" stroke-width="2.2" stroke-linecap="round"/>`;
  const cap = (band) => `<path d="M58,54 C52,30 148,24 146,50 C140,58 64,60 58,54 Z" fill="${NAVY2}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M60,54 C80,62 124,62 144,52 C140,64 66,66 60,54 Z" fill="${NAVY}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="102" cy="33" r="4" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>${band}`;
  const FITS = {
    luigi: { body: vest(NAVY, GOLD) + bowtie(GOLD),
      hat: `<path d="M68,46 C68,20 132,20 132,46 V50 H68 Z" fill="${NAVY}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M68,42 H132" stroke="${GOLD}" stroke-width="5"/>
        <path d="M56,52 C56,46 144,46 144,52 C144,58 56,58 56,52 Z" fill="${NAVY2}" stroke="${INK}" stroke-width="3.4"/>`, hatY: -10 },
    lion: { body: vest(NAVY, GOLD) + bowtie(GOLD, NAVY) },
    pepper: { body: vest(GOLD, null, CREAM) + sparkle([[60, 166], [72, 186], [64, 204], [136, 166], [128, 186], [138, 204], [84, 210], [118, 212]], "#fff6d8") + bowtie(NAVY, GOLD), sleeve: GOLD, sleeveDots: (l) => l ? [[62, 170], [52, 176]] : [[138, 170], [148, 176]] },
    snowpig: { body: `<path d="M40,200 H160 V240 H40 Z" fill="${NAVY}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M100,210 V220" stroke="${INK}" stroke-width="2" opacity=".5"/>` + vest(NAVY2, GOLD) + bowtie(NAVY, GOLD) },
    leelee: { body: `<path d="M40,170 C70,160 130,160 160,170 V240 H40 Z" fill="${NAVY}" stroke="${INK}" stroke-width="3.4"/>` + sparkle([[62, 184], [80, 196], [100, 184], [120, 196], [138, 184], [70, 214], [100, 208], [130, 214]], GOLD),
      neck: `<path d="M74,166 C86,178 114,178 126,166" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".4"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const t = i / 8, x = 78 + 44 * t, y = 164 + 9 * Math.sin(Math.PI * t); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="#fffdf8" stroke="${INK}" stroke-width="1.6"/>`; }).join("") },
  };
  // the hem: clothes stop here, so the feet (the two round lobes at the bottom of the body) always show
  const HEM = 220;
  let dressN = 0;
  function dress(id, svg, fitIn) {
    const fit = fitIn || FITS[id]; if (!fit) return svg;
    const cm = /<clipPath id="[^"]*bc[^"]*">\s*<path d="([^"]+)"/.exec(svg), at = svg.search(/id="v[0-9a-z]+_chin"/), ins = at > 0 ? svg.lastIndexOf("<defs>", at) : -1;
    // (each drawing's ids carry a per-call counter in base 36, v6_ or va_ or v1c_: Snowball once lost his clothes to "vc")
    if (!cm || ins < 0) return svg;   // a drawing we do not know: the friend plays in their own clothes
    const hasL = svg.indexOf(`d="${ARM_L}"`) > 0, hasR = svg.indexOf(`d="${ARM_R}"`) > 0, n = ++dressN;
    const CUFF_L = "M32,174 Q48,190 68,200", CUFF_R = "M168,174 Q152,190 132,200", sc = fit.sleeve || GOLD;
    const sleeve = (arm, cuff, region, cid) => `<defs><clipPath id="${cid}"><path d="${arm}"/></clipPath></defs><g clip-path="url(#${cid})"><path d="${cuff} ${region}" fill="${sc}"/><path d="${cuff}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>${fit.sleeveDots ? sparkle(fit.sleeveDots(arm === ARM_L), "#fff6d8") : ""}</g>`;
    const sl = (hasL ? sleeve(ARM_L, CUFF_L, "L130,200 L130,120 L10,120 Z", `jzaL${n}`) : "") + (hasR ? sleeve(ARM_R, CUFF_R, "L70,200 L70,120 L190,120 Z", `jzaR${n}`) : "");
    svg = svg.slice(0, ins) + `<defs><clipPath id="jzb${n}"><path d="${cm[1]}"/></clipPath><clipPath id="jzf${n}"><rect x="-60" y="-60" width="320" height="${HEM + 60}"/></clipPath></defs><g clip-path="url(#jzf${n})"><g clip-path="url(#jzb${n})">${fit.body}<path d="M20,${HEM - 1.4} H180" stroke="${INK}" stroke-width="3"/></g></g>${sl}${fit.neck || ""}` + svg.slice(ins);
    if (fit.paint) svg = svg.replace(/<\/svg>\s*$/, `${fit.paint(n)}</svg>`);
    if (fit.boots) svg = svg.replace(/<\/svg>\s*$/, `${fit.boots}</svg>`);
    if (fit.hat) svg = svg.replace(/<\/svg>\s*$/, `<g transform="translate(0 ${fit.hatY || 0})">${fit.hat}</g></svg>`);
    return svg;
  }

  // ---------- the band ----------
  // Front row (Lion, Luigi, Snowball) all on the stage floor line FRONT; the back row on the riser, RISE higher.
  const FRONT = F + 5, BACK = FRONT - RISE;
  const BAND = [
    { id: "leelee", name: "Leelee", plays: "the piano", x: 140, fy: BACK, lamp: 146, back: (x, y) => bench(x, y), tweak: noArms,
      front: (x, y) => piano(x, y + 9) },   // her arms are hidden under the piano: none drawn
    { id: "pepper", name: "Pepper", plays: "the drums", x: 252, fy: BACK, lamp: 244,
      front: (x, y) => `<g class="jz-sticks">${stick(x - 24, y - 12, -20, K * .8)}${stick(x + 24, y - 12, 42, K * .8)}</g>` + kit(x, y, K * .7) },
    { id: "lion", name: "Lion", plays: "the double bass", x: 112, fy: FRONT, lamp: 92, back: (x, y) => bass(x - 38, y + 2, K * .75, 2), tweak: lionPlaying },
    { id: "luigi", name: "Luigi", plays: "the saxophone", x: 195, fy: FRONT, lamp: 195, tweak: noArms,
      front: (x, y) => sax(x, y, K) + armTo(x, y, "M64,198 C58,194 60,188 68,184", null, "#7d7a8f") + paw(x - 12, y - 21, "#fffaf2", 5.4, 4.6, -90) + armTo(x, y, "M134,184 C144,206 108,214 82,209", [80, 209], "#7d7a8f", "#fffaf2") },
    { id: "snowpig", name: "Snowball", plays: "the trumpet", x: 292, fy: FRONT, lamp: 298, tweak: noArms,
      front: (x, y) => armTo(x, y, "M132,180 C140,188 146,194 152,190", null, "#fcf5e9") + trumpet(x - 2, y, K, 5) + paw(x + 20, y - 18, "#fcf5e9", 5.4, 4.6, 40) + armTo(x, y, "M68,186 C86,202 116,192 132,174", [134, 171], "#fcf5e9", "#fcf5e9") },
  ];
  const LAMP_Y = 67;
  // a player's tap area, in scene units: [x0, y0, x1, y1]
  const HIT = { leelee: [96, 176, 188, 300], pepper: [204, 176, 300, 300], lion: [58, 258, 158, 392], luigi: [158, 266, 240, 392], snowpig: [244, 266, 338, 392] };
  function band(cast, genre) {
    const GV = (window.JJ_GENRE_ART && window.JJ_GENRE_ART[genre]) || {};
    let cones = "", players = "", lamps = "", tags = "", hits = "";
    // the riser behind the front row
    // (a Jazz Jam venue may bring its own riser: GV.venue.riser, with class="jz-riser" on its first shape)
    players += GV.venue && GV.venue.riser ? GV.venue.riser : `<rect class="jz-riser" x="92" y="${BACK}" width="206" height="${FRONT - BACK + 6}" rx="4" fill="${WOOD}" ${S(2.4)}/><path d="M92,${BACK + 8} H298" stroke="${BRASS}" stroke-width="2.4"/>`;
    BAND.forEach((m) => {
      const lx = m.lamp, cone = (w, c, cls) => `<path class="${cls}" data-c="${m.id}" d="M${lx - 9},${LAMP_Y} L${(m.x - w).toFixed(1)},${m.fy + 4} L${(m.x + w).toFixed(1)},${m.fy + 4} L${lx + 9},${LAMP_Y} Z" fill="${c}"/>`;
      cones += cone(40 * K, "#fff1c9", "jz-cone") + cone(54 * K, "#ffe08a", "jz-hot");
      lamps += `<path d="M${lx},38 V50" ${S(2.4)}/><path d="M${lx - 10},54 V50 H${lx + 10} V54" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M${lx - 10},54 V50 H${lx + 10} V54" fill="none" stroke="${BRASS}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M${lx - 7},48 C${lx - 7},44 ${lx + 7},44 ${lx + 7},48 L${lx + 10},64 H${lx - 10} Z" fill="#4e3a32" ${S(2.2)}/>
        <ellipse cx="${lx}" cy="64" rx="10" ry="3.4" fill="#fff1c9" ${S(2)}/><ellipse class="jz-lens" data-c="${m.id}" cx="${lx}" cy="64" rx="10" ry="3.4" fill="#ffe08a" ${S(2)}/><circle cx="${lx - 10}" cy="55" r="2" fill="${BRASS}" ${S(1.2)}/><circle cx="${lx + 10}" cy="55" r="2" fill="${BRASS}" ${S(1.2)}/>`;
    });
    BAND.forEach((m) => { players += `<ellipse class="jz-glow" data-c="${m.id}" cx="${m.x}" cy="${m.fy + 2}" rx="${(52 * K).toFixed(1)}" ry="${(9 * K).toFixed(1)}" fill="#ffe08a"/><ellipse cx="${m.x}" cy="${m.fy + 2}" rx="${(30 * K).toFixed(1)}" ry="${(5 * K).toFixed(1)}" fill="${INK}" opacity=".14"/>`; });
    BAND.forEach((m, i) => {
      const v = GV[m.id] || {}, back = "back" in v ? v.back : m.back, front = "front" in v ? v.front : m.front, tweak = "tweak" in v ? v.tweak : m.tweak;
      let f = cast ? friend(m.id, m.x, m.fy) : "";
      if (f) { if (tweak) f = tweak(f); if (v.fit !== false) f = dress(m.id, f, v.fit); }
      // the player and their instrument sway together about their feet; the soloist bounces
      players += `<g class="jz-p" data-who="${m.id}" style="transform-origin:${m.x}px ${m.fy}px;--i:${i}">${back ? back(m.x, m.fy) : ""}${f}${front ? front(m.x, m.fy) : ""}</g>`;
      // the solo's notes and its tag, over the player
      // (the back row's tag over their heads; the front row's on the stage front below their feet, clear of every face)
      const top = m.fy - H * .86, nm = `${m.name}'s solo!`, w = nm.length * 6.9 + 18, ty = m.fy === BACK ? top - 30 * K : STAGE + 6;
      tags += `<g class="jz-solo" data-c="${m.id}"><g class="jz-notes">${note2(m.x - 58 * K, top + 26 * K, K, -12, "#ffe08a")}${note(m.x + 52 * K, top + 14 * K, K * 1.05, 10, "#ffe08a")}${note(m.x + 62 * K, top + 48 * K, K * .8, 16, CREAM)}</g>
        <g class="jz-tag"><rect x="${(m.x - w / 2).toFixed(1)}" y="${(ty + 2.5).toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="11" fill="${INK}"/><rect x="${(m.x - w / 2).toFixed(1)}" y="${ty.toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="11" fill="#ffe08a" ${S(2.2)}/>${txt(m.x, (ty + 15.5).toFixed(1), esc(nm), 12)}</g></g>`;
    });
    // the bandleader's little note, always drifting up
    const lu = BAND[3]; tags += `<g class="jz-lead">${note(lu.x + 50 * K, lu.fy - 66 * K, K * .75, 12)}</g>`;
    // tap areas: the back row first, so the front row wins where they overlap
    BAND.forEach((m) => { const [x0, y0, x1, y1] = HIT[m.id];
      hits += `<rect class="mu-tap jz-hit" data-who="${m.id}" role="button" tabindex="0" aria-label="${m.name} on ${m.plays}. Tap for a solo." x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="10" fill="transparent"/>`; });
    return { cones, players, lamps, tags, hits };
  }

  // ---------- the tables: travertine tops with a gold rim on brass bases, a little lamp and a drink ----------
  function table(x, y, k, drink) {
    const d = A.DRINKS[drink];
    const lamp = G("translate(-15 -3)", `<path d="M-3,0 V-14 H3 V0 Z" fill="${BRASS}" ${S(1.8)}/><path d="M-11,-12 C-11,-26 11,-26 11,-12 Z" fill="#ffe08a" ${S(2.2)}/><circle cx="0" cy="-24" r="2" fill="${GOLD}" ${S(1.4)}/>`);
    return G(`translate(${x} ${y}) scale(${k})`, `
      <path d="M-4,6 V40 H4 V6Z" fill="${BRASS}" ${S(2.2)}/><path d="M-20,46 C-18,37 18,37 20,46 Z" fill="${BRASS}" ${S(2.2)}/>
      <path d="M-38,0 v5 C-38,18 38,18 38,5 v-5 Z" fill="#b99a6c" ${S(2.3)}/><ellipse cx="0" cy="0" rx="38" ry="10.5" fill="#dcc39a" ${S(2.3)}/>
      <path d="M-30,-2 C-20,-6 -14,2 -4,-3 M8,5 C14,1 22,6 30,1 M-12,6 c4,-2 8,0 12,-2" fill="none" stroke="${GOLD}" stroke-width="1.1" stroke-linecap="round" opacity=".9"/><path d="M-22,4 c6,-3 10,1 16,-1 M14,-5 c5,2 9,-1 14,1" fill="none" stroke="#a89176" stroke-width="1.4" stroke-linecap="round" opacity=".8"/><path d="M-34,3 C-20,9 20,9 34,3" fill="none" stroke="#c9ad80" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="0" cy="-1" rx="31" ry="7.5" fill="none" stroke="${GOLD}" stroke-width="1.6" stroke-dasharray=".1 4.4" stroke-linecap="round"/>
      ${lamp}${d ? G("translate(15 -2) scale(.62)", d.draw()) : ""}`);
  }
  // a velvet chair seen side-on: the backrest on the outer side, the seat facing in toward the table and the stage
  const sideChair = (x, y, k, dir) => G(`translate(${x} ${y}) scale(${k * dir} ${k})`, `
    <path d="M-12,-6 V24 M14,-6 V24" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M-12,-6 V24 M14,-6 V24" stroke="${WOOD2}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M-16,-6 C-18,-26 -18,-42 -14,-52 C-10,-56 -6,-54 -6,-48 C-8,-36 -8,-22 -6,-8 Z" fill="#3a4680" ${S(2.2)}/><path d="M-13,-12 C-14,-24 -14,-38 -11,-47" fill="none" stroke="${GOLD}" stroke-width="1.4" stroke-linecap="round"/>
    <rect x="-16" y="-12" width="34" height="9" rx="4" fill="#2f3a6e" ${S(2.2)}/><path d="M-16,-3 H18" stroke="${WOOD2}" stroke-width="2.4"/>`);

  // ---------- the audience: friends at the tables, seen from behind ----------
  // The real friends in their everyday colours, turned around (js/museum-backs.js: the back of the head, the tail over
  // the back, no tummy or feet), whole, sitting in the velvet chairs with their bottoms on the seat. They are in the
  // house lights, so a touch softer and dimmer than the band (#jzDim), with a warm rim of stage light along their heads
  // and shoulders (a gold copy nudged up behind them, #jzRim). They nod along to the beat; after a solo Capy raises his
  // teacup (a second Capy, arm up, cross-fades in). They take no taps (pointer-events: none) and stay below the stage.
  // [id, chair x, chair y, chair scale, the way the chair faces]
  const FANS = [["capy", 36, 528, .9, 1], ["daisy", 130, 528, .9, -1], ["hazel", 152, 574, .85, 1], ["tumble", 362, 540, .9, -1]];
  let fanN = 0;
  function fan(f, i) {
    const B = window.MUSEUM_BACKS; if (!B) return "";
    const [id, cx, cy, k, dir] = f, h = 92 * k, s = h / 290, x = cx + dir * 1.5 * k, seat = cy - 12 * k;
    // the closet's feet line is y 238; seated, the bottom of the body (y 236) rests on the seat top
    const feet = seat + 2 * s;
    const look = (cheer) => friend(id, x, feet, h, (svg) => { const n = ++fanN; return B.seated(svg, id, cheer).replace(new RegExp(`bk${id}(?=[a-z]?[")])`, "g"), `bk${id}${n}_`); });
    const one = look(false); if (!one) return "";
    // (the back view is already mirrored inside its own box, and the box is centred on x)
    const pose = (cheer, cls) => `<g class="${cls}"><g filter="url(#jzRim)" transform="translate(0 -2.4)">${look(cheer)}</g><g filter="url(#jzDim)">${cheer ? look(true) : one}</g></g>`;
    const body = id === "capy" ? pose(false, "jz-calm") + pose(true, "jz-cup") : pose(false, "jz-sit");
    return `<g class="jz-fan" style="transform-origin:${x.toFixed(1)}px ${seat.toFixed(1)}px;--i:${i}">${body}</g>`;
  }
  const silDefs = `<defs><filter id="jzDim" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.86 0 0 0 0.02  0 0.85 0 0 0.02  0 0 0.85 0 0.03  0 0 0 1 0"/></filter>
    <filter id="jzRim" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.86  0 0 0 0 0.58  0 0 0 .9 0"/></filter></defs>`;

  function room(o = {}) {
    const folds = (x0, x1, y0, y1, n, c) => { let d = ""; for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n; d += `M${x},${y0} C${x - 3},${y0 + (y1 - y0) * .35} ${x + 3},${y0 + (y1 - y0) * .65} ${x},${y1} `; } return Ln(d, c, 2); };
    // the back wall: dark wood with raised panels, a brass dado rail and two wall lamps
    const RC = Object.assign({ wall: "#5b3b30", panel: "#6b4636", drape: "#26305c", fold: "#1c2448" }, ((window.JJ_GENRE_ART || {})[o.genre] || {}).room || {});
    let back = `<rect width="${W}" height="${STAGE}" fill="${RC.wall}"/>`;
    [30, 120, 210, 300].forEach((x) => { back += `<rect x="${x}" y="60" width="62" height="130" rx="6" fill="${RC.panel}" ${S(1.8)}/><rect x="${x}" y="210" width="62" height="150" rx="6" fill="${RC.panel}" ${S(1.8)}/>`; });
    back += `<path d="M0,204 H390" stroke="#4a2f26" stroke-width="6"/><path d="M0,204 H390" stroke="${BRASS}" stroke-width="2"/>`;
    [60, 330].forEach((x) => { back += `<path class="jz-wash" d="M${x - 12},122 L${x + 12},122 L${x + 30},190 H${x - 30} Z" fill="#fff1c9"/>
      <rect x="${x - 7}" y="86" width="14" height="8" rx="3" fill="${BRASS}" ${S(1.8)}/><path d="M${x},94 V104" ${S(2.6)}/><path d="M${x},94 V104" stroke="${BRASS}" stroke-width="1.2"/>
      <path d="M${x - 5},104 C${x - 5},100 ${x + 5},100 ${x + 5},104 L${x + 13},120 H${x - 13} Z" fill="${BRASS}" ${S(2)}/><ellipse cx="${x}" cy="120.5" rx="13" ry="3.6" fill="#ffe08a" ${S(1.8)}/>`; });
    // the drapes at the sides, tied back with gold rope and a tassel
    const drapeL = `<path d="M-6,16 H30 C26,110 12,230 18,${STAGE} H-6 Z" fill="${RC.drape}" ${S(2.6)}/>${folds(-6, 26, 30, STAGE - 6, 3, RC.fold)}
      <path d="M-6,212 C2,222 12,224 18,214" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M-6,212 C2,222 12,224 18,214" fill="none" stroke="${GOLD}" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M-6,212 C2,222 12,224 18,214" fill="none" stroke="${GOLD2}" stroke-width="4.4" stroke-dasharray="1.6 3.2"/>
      <path d="M18,214 C22,208 14,204 12,210" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M18,214 C22,208 14,204 12,210" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
      <g class="jz-tassel" style="transform-origin:3px 220px"><path d="M3,220 V228" ${S(2)}/><circle cx="3" cy="229" r="3.6" fill="${GOLD}" ${S(1.8)}/><path d="M-1,232 h8 l3,16 h-14 Z" fill="${GOLD}" ${S(1.8)}/>
      <path d="M0,236 v10 M3,236 v11 M6,236 v10" stroke="${GOLD2}" stroke-width="1.2" stroke-linecap="round"/><rect x="-2" y="231" width="10" height="3.4" rx="1.6" fill="${BRASS}" ${S(1.2)}/></g>`;
    const drapeR = G("translate(390 0) scale(-1 1)", drapeL);
    let val = "M-6,16 H396 V40"; for (let i = 0; i < 9; i++) val += " q-22.4,15 -44.8,0";
    const valance = `<path d="${val} Z" fill="${RC.drape}" ${S(2.4)}/><path d="M-6,26 H396" stroke="${GOLD}" stroke-width="2.6"/>`;
    // the "Now playing" board on the back wall
    const board = G("translate(195 112)", `<rect x="-74" y="-25" width="148" height="52" rx="8" fill="${INK}"/><rect x="-74" y="-28" width="148" height="52" rx="8" fill="${GOLD}" ${S(2.4)}/>
      <rect x="-66" y="-21" width="132" height="38" rx="5" fill="#26305c" ${S(1.8)}/>${txt(0, -8, "NOW PLAYING", 8.5, { fill: "#f6cf8a", ls: "1.8" })}${txt(0, 9, esc(o.tune || ""), 14, { fill: "#fff1dc", id: "muJzName" })}`);
    // the stage front, and the honey marble floor
    const foot = (x) => `<path d="M${x - 8},${STAGE + 6} C${x - 8},${STAGE - 3} ${x + 8},${STAGE - 3} ${x + 8},${STAGE + 6} Z" fill="#ffe08a" ${S(1.8)}/>`;
    const stageFront = `<rect x="-4" y="${STAGE}" width="398" height="34" fill="${WOOD}" ${S(2.6)}/><path d="M-4,${STAGE + 9} H394" stroke="${GOLD}" stroke-width="2.4"/>
      ${[30, 110, 280, 360].map(foot).join("")}${[22, 122, 222, 322].map((x) => `<rect x="${x}" y="${STAGE + 15}" width="46" height="14" rx="3" fill="${WOOD2}" ${S(1.8)}/>`).join("")}`;
    const FY = STAGE + 34;
    let t = "", dots = ""; for (let x = -19.5; x < 420; x += 39) for (let r = 0; r < 15; r++) { const cx = x + (r % 2 ? 19.5 : 0), cy = FY + 9 + r * 18, c = Math.round(x / 39);
      t += `<path d="M${cx},${cy - 9} l19.5,9 l-19.5,9 l-19.5,-9 Z" fill="${(r + c) % 2 ? "#ecd9b6" : "#f5e8cf"}" stroke="#dcc6a0" stroke-width="1"/>`;
      if ((r + c) % 3 === 0) t += `<path d="M${cx - 10},${cy - 2} q5,3 9,1 t9,3" fill="none" stroke="#e2cda6" stroke-width="1.2" stroke-linecap="round"/>`;
      if (r % 2 === 0) dots += `<circle cx="${cx + 19.5}" cy="${cy}" r="1.8" fill="${BRASS}"/>`; }
    const floor = `<rect x="0" y="${FY}" width="${W}" height="${HH - FY}" fill="#f5e8cf"/>${t}${dots}<path d="M0,${FY} H390" ${S(2.8)}/>`;
    const fans = (n) => o.cast ? `<g class="jz-fans">${FANS.map((f, i) => [f, i]).filter(([f]) => FANS.indexOf(f) >= 0 && n.indexOf(f[0]) >= 0).map(([f, i]) => fan(f, i)).join("")}</g>` : "";
    // the chairs, then the table (it is further from us), then whoever sits in front of it
    const tables = `${sideChair(36, 528, .9, 1)}${sideChair(130, 528, .9, -1)}${table(82, 510, 1, 0)}${fans(["capy", "daisy"])}
      ${sideChair(270, 540, .9, 1)}${sideChair(362, 540, .9, -1)}${table(316, 522, 1, 2)}${fans(["tumble"])}
      ${sideChair(152, 574, .85, 1)}${sideChair(240, 574, .85, -1)}${table(196, 556, .85, 1)}${fans(["hazel"])}`;
    const bd = band(!!o.cast, o.genre);
    // Jazz Jam's venues (jazz-jam/tools/venues.js, used only by its stage bake; the museum has none): each piece given
    // replaces the lounge's own. back: the wall (0 to STAGE); board: the "Now playing" board ("" for none; keep
    // id="muJzName" on the song name); drapes / valance: false for none; top: over the players, under the lamps;
    // front: the stage front (STAGE to STAGE + 34); over: on top of the stage front.
    const VN = ((window.JJ_GENRE_ART || {})[o.genre] || {}).venue || {};
    const has = (k) => typeof VN[k] === "string";
    const topBar = VN.valance === false ? "" : `${valance}`, topWood = VN.valance === false ? "" : `<rect x="0" y="0" width="${W}" height="16" fill="${WOOD}"/><path d="M0,16 H390" ${S(2.5)}/><path d="M0,9 H390" stroke="${BRASS}" stroke-width="2.4"/>`;
    return `<svg class="mu-bg" viewBox="0 0 ${W} ${HH}" font-family='${FONT}'>
      ${silDefs}<g aria-hidden="true">${has("back") ? VN.back : back}<g class="jz-cones">${bd.cones}</g>${has("board") ? VN.board : board}${VN.drapes === false ? "" : drapeL + drapeR}
      ${bd.players}
      ${topBar}${has("top") ? VN.top : ""}${bd.lamps}
      ${topWood}
      ${has("front") ? VN.front : stageFront}${has("over") ? VN.over : ""}${floor}${tables}${bd.tags}</g>
      ${bd.hits}
    </svg>`.replace(/(\d\.\d)00/g, "$1");
  }
  // the little saxophone for the hall's Lounge card (when the big cards are on)
  const thumb = () => `<svg viewBox="-24 -60 48 64" aria-hidden="true">${sax(0, 0, 1)}${note(14, -36, .7, 10)}</svg>`;

  window.MUSEUM_LOUNGE = { room, thumb, BAND, w: W, h: HH, dress, friend, kit: { HEM, keyArms, bass, sax, trumpet, kit, stick, piano, paw, bench, armTo, noArms, lionPlaying, vest, bowtie, sparkle, ARM_L, ARM_R, H, K, INK, GOLD, GOLD2, BRASS, BRASS2, CREAM, FRONT, BACK } };
})();
