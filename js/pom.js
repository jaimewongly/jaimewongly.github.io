/* Pom the penguin, from the mascot consistency pass Jaime approved (2026-12-20; round 5 scarf and chin line): Mabel's body from
   Parcel Post with Pom's own head, beak only (no mouth), pink earmuffs, red scarf and a mug of cocoa.
   Ported from the hub's mascot-src/proposed.js (build() + A.pom), trimmed to what Pom uses.
   Art.pom('idle' | 'tada') returns a whole <svg>, cropped to Pom; 'tada' swings one flipper up 80°. */
(function () {
  'use strict';
  const O = '#7a4e32', CH = '#ffb0c0', SW = 5;
  const NAVY = '#4f5b91', BELLY = '#fffaf0', RED = '#e8576a', MUFF = '#ffb3c8', BEAK = '#ffa94d';
  let uid = 0;
  const id = (p) => 'pom' + p + (++uid);

  // Mabel's body, arms and head, exactly
  const BODY = 'M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z';
  const ARM_R = 'M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z';
  const ARM_L = 'M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z';
  const HEAD = 'M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z';
  const RAISE = 80, UP = 6, HU = `transform="translate(0,-${UP})"`;
  const joint = (cx) => `M${cx - 11},168 C${cx - 11},162 ${cx - 6},157 ${cx},157 C${cx + 6},157 ${cx + 11},162 ${cx + 11},168 C${cx + 11},174 ${cx + 6},179 ${cx},179 C${cx - 6},179 ${cx - 11},174 ${cx - 11},168 Z`;

  const eyes = (y, dx) =>
    `<ellipse cx="${100 - dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${100 + dx}" cy="${y - 1}" rx="5.33" ry="10.4" fill="${O}"/>` +
    `<circle cx="${100 - dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/><circle cx="${100 + dx + 1.82}" cy="${y - 5.68}" r="1.71" fill="#fff"/>`;
  const cheeks = (y, dx) => `<ellipse cx="${100 - dx}" cy="${y}" rx="11" ry="6.5" fill="${CH}"/><ellipse cx="${100 + dx}" cy="${y}" rx="11" ry="6.5" fill="${CH}"/>`;

  // viewBox: the hub's box is "0 -40 200 290"; this crop keeps the earmuffs, the raised flipper and the feet
  const VB = '10 34 180 216';

  function pom(pose = 'idle') {
    const up = pose === 'tada';
    const tfL = up ? `transform="rotate(${RAISE} 64 182)"` : '';
    const parts = [[BODY], ...(up ? [[joint(76)]] : []), [ARM_L, 0, tfL], [ARM_R], [HEAD, 1]];
    const P = ([d, u, tf]) => `<path d="${d}"${u ? ' ' + HU : ''}${tf ? ' ' + tf : ''}/>`;
    const bc = id('bc'), hc = id('hc');
    let o = `<svg viewBox="${VB}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
    o += `<defs><clipPath id="${bc}"><path d="${BODY}"/><path d="${ARM_L}" ${tfL}/><path d="${ARM_R}"/>${up ? `<path d="${joint(76)}"/>` : ''}</clipPath>` +
      `<clipPath id="${hc}"><path d="${HEAD}" ${HU}/></clipPath></defs>`;
    o += `<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>`;
    // one outline for the whole silhouette: every part fat in brown, then every part in navy
    o += `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">` + parts.map(P).join('') + `</g>`;
    o += `<g fill="${NAVY}">` + parts.map(P).join('') + `</g>`;
    o += `<g clip-path="url(#${bc})"><ellipse cx="100" cy="204" rx="28" ry="30" fill="${BELLY}"/></g>`;
    // the scarf (round 5): its top edge sits fully under the head, so its own top stroke never shows
    const scarf = `<path d="M56,150 Q100,166 144,150 L140,174 Q100,190 60,174 Z" fill="${RED}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M118,176 L126,206 L112,208 L108,180 Z" fill="${RED}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M84,166 v12 M100,170 v12 M116,166 v12" stroke="#fff" stroke-width="4"/>`;
    o += scarf;
    // the head again on top, so the scarf tucks under it
    o += `<path d="${HEAD}" fill="${NAVY}" ${HU}/>`;
    // NECK RULE (house-style.md, round 5): the single chin line is the head's own outline passing over the scarf.
    // The head path is stroked at double weight, clipped to outside the head (evenodd rect with the head punched out)
    // so only the outer half shows at the normal weight, and masked to the scarf's shape so it appears only across it.
    const nm = id('nm'), oc = id('oh');
    const headUp = HEAD.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${x},${+(y - UP).toFixed(1)}`);
    const scarfWhite = scarf.replace(/(fill|stroke)="[^"]*"/g, '$1="#fff"');
    o += `<defs><mask id="${nm}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="380">${scarfWhite}</mask>` +
      `<clipPath id="${oc}"><path d="M-60,-60 H260 V320 H-60 Z ${headUp}" clip-rule="evenodd"/></clipPath></defs>` +
      `<g clip-path="url(#${oc})"><path d="${HEAD}" fill="none" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" ${HU} mask="url(#${nm})"/></g>`;
    // then the white face
    o += `<g clip-path="url(#${hc})"><g ${HU}><path d="M100,84 C80,64 46,74 46,106 C46,138 70,160 100,160 C130,160 154,138 154,106 C154,74 120,64 100,84 Z" fill="${BELLY}"/></g></g>`;
    // face: eyes, cheeks and the beak (his only mouth); then the earmuffs
    o += `<g ${HU}>${eyes(112, 21)}${cheeks(128, 38)}<path d="M92,118 L108,118 Q104,128 100,129 Q96,128 92,118 Z" fill="${BEAK}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="M34,100 Q100,20 166,100" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M34,100 Q100,20 166,100" fill="none" stroke="${RED}" stroke-width="6" stroke-linecap="round"/>` +
      `<ellipse cx="32" cy="106" rx="16" ry="18" fill="${MUFF}" stroke="${O}" stroke-width="4"/><ellipse cx="168" cy="106" rx="16" ry="18" fill="${MUFF}" stroke="${O}" stroke-width="4"/></g>`;
    // a mug of cocoa in his paw
    o += `<g transform="translate(164,206)"><rect x="-12" y="-12" width="22" height="22" rx="5" fill="#fff4dc" stroke="${O}" stroke-width="3.4"/><path d="M10,-6 q8,0 8,6 q0,6 -8,6" fill="none" stroke="${O}" stroke-width="3"/><rect x="-10" y="-10" width="18" height="5" fill="#9a5a3a"/></g>`;
    // orange feet
    o += `<g fill="${BEAK}" stroke="${O}" stroke-width="4" stroke-linejoin="round"><ellipse cx="80" cy="236" rx="17" ry="8"/><ellipse cx="120" cy="236" rx="17" ry="8"/></g>`;
    return o + `</svg>`;
  }

  window.Art.pom = pom;
})();
