  // Snowball, the white pig (Jaime, 2026-12-24; id "snowpig": "snowball" is the polar bear's, shown as Pudding).
  // Look 2 from his style sheets: a round head of his own, ears with the tips tilted forward, no lashes, no trotters,
  // a curly tail, and a brass bell on a mustard ribbon. The body is the house body, untouched. His two props, a paper
  // pinwheel and a toy windmill on a stick, are in props (drawn for the right paw, where the closet holds things).
  A.snowpig = (() => {
    const FUR = "#fcf5e9", PEACH = "#f5c9b1", BROW = "#e9dcc8", BELL = "#d99a2e";
    const HEAD_R = "M100,52 C150,52 177,78 177,115 C177,153 147,171 100,171 C53,171 23,153 23,115 C23,78 50,52 100,52 Z";
    const [eL, eR] = both("M35,90 C17,76 11,56 22,41 C29,32 42,27 54,30 C51,35 51,40 55,44 C66,51 76,61 78,72 Z");
    const TAIL = "M136,225 C149,216 172,215 176,226 C179,236 165,240 162,231.5 C160.5,225.5 167,223 170.5,227";
    const ribbon = (c) => `<path d="M61,159 Q100,183 139,159 L140,167 Q100,193 60,167 Z" fill="${c}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>` +
      `<circle cx="100" cy="184" r="9.5" fill="${BELL}" stroke="${O}" stroke-width="3.6"/><path d="M91.5,182 H108.5" stroke="${O}" stroke-width="2.2"/>` +
      `<circle cx="100" cy="186.5" r="1.9" fill="${O}"/><path d="M100,187 V192.5" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`;
    const SAILS = [["#ebb54a", 0], ["#8fd3bd", 90], ["#7fb6e8", 180], ["#ff7a6b", 270]];
    const pinwheel = `<path d="M183,160 L163,208" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M183,160 L163,208" stroke="#c99a66" stroke-width="2.2" stroke-linecap="round"/>` +
      `<g transform="translate(183 160) rotate(-12)" stroke="${O}" stroke-width="2.6" stroke-linejoin="round">` +
      SAILS.map(([c, a]) => `<path d="M0,0 L0,-19 C9,-19 15,-13 12,-5 Z" fill="${c}" transform="rotate(${a})"/>`).join("") + `<circle r="3" fill="#fffaf2" stroke-width="2.2"/></g>`;
    const sail = (a) => `<g transform="rotate(${a})"><rect x="0.4" y="-20" width="7" height="13.5" rx="1" fill="#fffaf2" stroke="${O}" stroke-width="1.9" stroke-linejoin="round"/>` +
      `<path d="M3.9,-20 V-6.5 M0.4,-15.5 H7.4 M0.4,-11 H7.4" stroke="${O}" stroke-width="1.2"/><path d="M0,0 V-20" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/></g>`;
    const windmill = `<g transform="translate(163 208) rotate(40) scale(1.25)"><path d="M0,0 V-30" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M0,0 V-30" stroke="#c99a66" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M-8.5,-26 L-5.5,-47 H5.5 L8.5,-26 Z" fill="#ebb54a" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-2.6,-26 V-31.5 Q0,-35 2.6,-31.5 V-26 Z" fill="${O}"/>` +
      `<path d="M-8,-47 Q0,-60 8,-47 Z" fill="#ff7a6b" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<g transform="translate(0 -46) rotate(-40)">${[0, 90, 180, 270].map(sail).join("")}<circle r="2.6" fill="#fffaf2" stroke="${O}" stroke-width="2"/></g></g>`;
    const eye = (x) => `<ellipse cx="${x}" cy="107" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${x}" cy="107" rx="5.33" ry="10.4" fill="${O}"/><circle cx="${x + 1.82}" cy="102.32" r="1.71" fill="#fff"/>`;
    return {
      fur: FUR, head: HEAD_R, ears: [eL, eR], belly: "#fffdf8", fullChin: true, brow: [25, 84], ovalBrows: true,
      // the peach inside each ear: the ear's own shape at 56%, tucked behind the head's edge
      earIn: `<defs><clipPath id="spe"><path d="M-60,-60 H260 V320 H-60 Z ${HEAD_R}" clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#spe)" fill="${PEACH}">` +
        `<path d="${eL}" transform="translate(45 64) scale(.56) translate(-45 -64)"/><path d="${eR}" transform="translate(155 64) scale(.56) translate(-155 -64)"/></g>`,
      tail: `<path d="${TAIL}" fill="none" stroke="${O}" stroke-width="10.5" stroke-linecap="round"/><path d="${TAIL}" fill="none" stroke="${PEACH}" stroke-width="4.6" stroke-linecap="round"/>`,
      face: (o) => (o.worried ? eyes({ ...o, ey: 108, edx: 25, brow: BROW }) :
          `<ellipse cx="75" cy="84" rx="6.5" ry="3.6" fill="${BROW}"/><ellipse cx="125" cy="84" rx="6.5" ry="3.6" fill="${BROW}"/>` +
          (o.happy ? `<path d="M67,109 Q75,99 83,109 M117,109 Q125,99 133,109" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>` : eye(75) + eye(125))) +
        `<ellipse cx="53" cy="135" rx="11" ry="6.5" fill="${CH}"/><ellipse cx="147" cy="135" rx="11" ry="6.5" fill="${CH}"/>` +
        `<path d="M100,119 C113,119 121,125 121,133 C121,142 112,147 100,147 C88,147 79,142 79,133 C79,125 87,119 100,119 Z" fill="${PEACH}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
        `<ellipse cx="92.5" cy="132" rx="2.9" ry="4.4" fill="${O}"/><ellipse cx="107.5" cy="132" rx="2.9" ry="4.4" fill="${O}"/>` +
        (o.worried ? `<ellipse cx="100" cy="156" rx="3.4" ry="3.8" fill="${O}"/>` : o.open ? `<path d="M92,152 Q100,163 108,152 Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
          : `<path d="M92,153 Q100,159 108,153" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>`),
      neck: ribbon("#ebb54a"), item: pinwheel, ribbon, props: { pinwheel, windmill },
    };
  })();
