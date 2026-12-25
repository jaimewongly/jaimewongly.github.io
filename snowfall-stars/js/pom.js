// eye rings: a cream oval behind every open eye, as Tumble has (Jaime, 2026-12-21)
/* Pudding the polar bear (Jaime's pick, 2026-12-21; he was called Snowball until 2026-12-24, and his id is still snowball), who took over from Pom the penguin. Mabel's body from Parcel Post
   (the shared house mascot body), cool cream-white fur, ears placed like the other house bears (big, low and wide),
   tall oval eyes, pink cheeks, and a coral scarf with cream stripes along the wrap and both hanging ends.
   Art.pom('idle' | 'tada') (and Art.snowball) returns a whole <svg>, cropped like Pom was; 'tada' swings one arm up 80°. */
(function () {
  'use strict';
  const O = '#7a4e32', CH = '#ffb0c0', SW = 5;
  const FUR = '#eef3f6', CREAM = '#fdfcf7', PINK = '#ffc2cf', NOSE = '#4a3a44', COR = '#ff7a6b', STRIPE = '#fff4e8';
  let uid = 0;
  const id = (p) => 'sb' + p + (++uid);

  // Mabel's body, arms and head, exactly
  const BODY = 'M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z';
  const ARM_R = 'M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z';
  const ARM_L = 'M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z';
  const HEAD = 'M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z';
  const RAISE = 80, UP = 6, HU = `transform="translate(0,-${UP})"`;
  const joint = (cx) => `M${cx - 11},168 C${cx - 11},162 ${cx - 6},157 ${cx},157 C${cx + 6},157 ${cx + 11},162 ${cx + 11},168 C${cx + 11},174 ${cx + 6},179 ${cx},179 C${cx - 6},179 ${cx - 11},174 ${cx - 11},168 Z`;

  // soft grey brows above the eyes (Jaime, 2026-12-22: white barely showed on his fur), drawn with the face below
  const eyes = (y, dx) =>
    `<ellipse cx="${100 - dx}" cy="${y - 1}" rx="8" ry="13" fill="${CREAM}"/><ellipse cx="${100 - dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="8" ry="13" fill="${CREAM}"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/>` +
    `<circle cx="${100 - dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/><circle cx="${100 + dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/>`;
  const cheeks = (y, dx) => `<ellipse cx="${100 - dx}" cy="${y}" rx="11" ry="6.5" fill="${CH}"/><ellipse cx="${100 + dx}" cy="${y}" rx="11" ry="6.5" fill="${CH}"/>`;

  // viewBox: the hub's box is "0 -40 200 290"; this crop (Pom's) keeps the ears, the raised arm and the feet
  const VB = '10 34 180 216';

  // ears where the other house bears have theirs (the baker bear's): big, low and wide
  const ear = (cx) => `M${cx - 21},76 C${cx - 21},63 ${cx - 12},54 ${cx},54 C${cx + 12},54 ${cx + 21},63 ${cx + 21},76 C${cx + 21},89 ${cx + 12},97 ${cx},97 C${cx - 12},97 ${cx - 21},89 ${cx - 21},76 Z`;
  // the scarf: a wrap round the neck and two ends hanging down the front, coral with cream stripes along all of it, fringed tips
  const WRAP = 'M58,156 Q100,174 142,156 L144,174 Q100,194 56,174 Z';
  const END_L = 'M72,176 L64,214 L80,217 L88,182 Z', END_R = 'M114,182 L122,219 L138,215 L128,176 Z';
  function scarf() {
    const piece = (d, stripes) => { const c = id('sc'); return `<defs><clipPath id="${c}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${COR}"/><g clip-path="url(#${c})" fill="${STRIPE}">${stripes}</g><path d="${d}" fill="none" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>`; };
    let wrapS = ''; for (let x = 66; x < 140; x += 15) wrapS += `<rect x="${x}" y="150" width="5.5" height="50"/>`;
    const endS = (x0) => [188, 200].map((y) => `<rect x="${x0}" y="${y}" width="40" height="5.5"/>`).join('');
    const fringe = `<path d="M67,217 L66,225 M73,218 L73,226 M79,219 L80,226 M121,221 L120,228 M127,220 L127,228 M133,218 L134,226" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`;
    return fringe + piece(END_L, endS(56)) + piece(END_R, endS(110)) + piece(WRAP, wrapS);
  }

  function pom(pose = 'idle') {
    const up = pose === 'tada';
    const tfL = up ? `transform="rotate(${RAISE} 64 182)"` : '';
    const parts = [[ear(42), 1], [ear(158), 1], [BODY], ...(up ? [[joint(76)]] : []), [ARM_L, 0, tfL], [ARM_R], [HEAD, 1]];
    const P = ([d, u, tf]) => `<path d="${d}"${u ? ' ' + HU : ''}${tf ? ' ' + tf : ''}/>`;
    const bc = id('bc'), hc = id('hc');
    let o = `<svg viewBox="${VB}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
    o += `<defs><clipPath id="${bc}"><path d="${BODY}"/><path d="${ARM_L}" ${tfL}/><path d="${ARM_R}"/>${up ? `<path d="${joint(76)}"/>` : ''}</clipPath>` +
      `<clipPath id="${hc}"><path d="${HEAD}" ${HU}/></clipPath></defs>`;
    o += `<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>`;
    // one outline for the whole silhouette: every part fat in brown, then every part in fur
    o += `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">` + parts.map(P).join('') + `</g>`;
    o += `<g fill="${FUR}">` + parts.map(P).join('') + `</g>`;
    o += `<g clip-path="url(#${bc})"><ellipse cx="100" cy="204" rx="24" ry="24" fill="${CREAM}"/></g>`;
    o += scarf();
    // the head again on top, so the scarf tucks under it
    o += `<path d="${HEAD}" fill="${FUR}" ${HU}/>`;
    // NECK RULE (house-style.md): the single chin line is the head's own outline passing over the scarf, at the normal
    // weight (double stroke clipped to outside the head), masked to the scarf's shape so it appears only across it.
    const nm = id('nm'), oc = id('oh');
    const headUp = HEAD.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${x},${+(y - UP).toFixed(1)}`);
    const scarfWhite = [WRAP, END_L, END_R].map((d) => `<path d="${d}" fill="#fff" stroke="#fff" stroke-width="4"/>`).join('');
    o += `<defs><mask id="${nm}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="380">${scarfWhite}</mask>` +
      `<clipPath id="${oc}"><path d="M-60,-60 H260 V320 H-60 Z ${headUp}" clip-rule="evenodd"/></clipPath></defs>` +
      `<g clip-path="url(#${oc})"><path d="${HEAD}" fill="none" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" ${HU} mask="url(#${nm})"/></g>`;
    // inner ears, the cream muzzle, then the face: eyes, cheeks, nose and a little w mouth
    o += `<g ${HU}><circle cx="42" cy="76" r="10" fill="${PINK}"/><circle cx="158" cy="76" r="10" fill="${PINK}"/></g>`;
    o += `<g clip-path="url(#${hc})"><g ${HU}><ellipse cx="100" cy="132" rx="27" ry="19" fill="${CREAM}"/></g></g>`;
    o += `<g ${HU}><ellipse cx="76" cy="86" rx="6.5" ry="3.6" fill="#d6d6dc"/><ellipse cx="124" cy="86" rx="6.5" ry="3.6" fill="#d6d6dc"/>${eyes(113, 24)}${cheeks(132, 44)}` +
      `<path d="M92,124 Q100,120 108,124 Q105,131 100,132 Q95,131 92,124 Z" fill="${NOSE}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M91,139 Q95.5,144 100,139 Q104.5,144 109,139" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    // a white flower by her ear (Jaime, 2026-12-24): the closet's own flower, in this game only
    o += `<g ${HU}><g transform="translate(146 66) rotate(20) scale(1.2)"><g transform="scale(1.35) translate(-122 -59)"><circle cx="128.0" cy="59.0" r="4.2" fill="#fffaf2" stroke="#7a4e32" stroke-width="1.8"/><circle cx="123.9" cy="64.7" r="4.2" fill="#fffaf2" stroke="#7a4e32" stroke-width="1.8"/><circle cx="117.1" cy="62.5" r="4.2" fill="#fffaf2" stroke="#7a4e32" stroke-width="1.8"/><circle cx="117.1" cy="55.5" r="4.2" fill="#fffaf2" stroke="#7a4e32" stroke-width="1.8"/><circle cx="123.9" cy="53.3" r="4.2" fill="#fffaf2" stroke="#7a4e32" stroke-width="1.8"/><circle cx="122" cy="59" r="3" fill="#ffd45a" stroke="#7a4e32" stroke-width="1.6"/></g></g></g>`;
    return o + `</svg>`;
  }

  window.Art.pom = pom;
  window.Art.snowball = pom;
})();
