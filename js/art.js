/* Teacup Cryptics: Hazel the owl, drawn in code in the house style
 * (flat fills, warm-brown #7a4e32 outline, dot eyes, pink cheeks, one beak and no mouth).
 * 250-unit art: main outline 5, small parts 3.5.
 */
(function () {
  "use strict";
  const OL = "#7a4e32";
  const C = {
    fur: "#f0c494", furDark: "#e2ad78", face: "#fff4e6", belly: "#fff0dc", 
    beak: "#ffb067", cheek: "#ffb0c0", cup: "#f7b2cc", cupDark: "#ee95b6", saucer: "#fff8ef",
    steam: "#d9b8a6", tea: "#c98a5e",
  };
  const S = (w) => `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  // one silhouette: ear tufts, head and pear body
  const BODY = "M70 34 C 84 44 96 52 104 58 C 118 53 132 53 146 58 C 154 52 166 44 180 34 C 195 56 203 78 201 104 C 199 132 197 152 193 174 C 186 210 160 230 125 230 C 90 230 64 210 57 174 C 53 152 51 132 49 104 C 47 78 55 56 70 34 Z";
  const FACE = "M125 68 C 150 59 184 66 186 98 C 188 126 160 138 125 131 C 90 138 62 126 64 98 C 66 66 100 59 125 68 Z";
  const BELLY = "M90 152 C 100 140 150 140 160 152 C 171 178 158 214 125 216 C 92 214 79 178 90 152 Z";
  const FEET = `<path d="M100 224 C 100 234 116 234 116 224" fill="${C.beak}" ${S(3.5)}/><path d="M134 224 C 134 234 150 234 150 224" fill="${C.beak}" ${S(3.5)}/>`;
  function face(happy) {
    const eyes = happy
      ? `<path d="M93 99 q8 -9 16 0" fill="none" ${S(4)}/><path d="M141 99 q8 -9 16 0" fill="none" ${S(4)}/>`
      : `<g class="owl-eyes"><circle cx="101" cy="98" r="7.5" fill="${OL}"/><circle cx="149" cy="98" r="7.5" fill="${OL}"/>
         <circle cx="103.5" cy="95" r="2.3" fill="#fff"/><circle cx="151.5" cy="95" r="2.3" fill="#fff"/></g>`;
    return `<path d="${FACE}" fill="${C.face}"/>${eyes}
      <ellipse cx="83" cy="114" rx="9" ry="6" fill="${C.cheek}"/><ellipse cx="167" cy="114" rx="9" ry="6" fill="${C.cheek}"/>
      <path d="M116 106 Q125 101 134 106 Q130 117 125 121 Q120 117 116 106 Z" fill="${C.beak}" ${S(3.5)}/>`;
  }
  // a teacup held in both paws, with steam
  const CUP = `
    <g class="owl-steam" fill="none" stroke="${C.steam}" stroke-width="4" stroke-linecap="round">
      <path class="st1" d="M113 160 c-6 -7 6 -11 0 -19"/><path class="st2" d="M126 157 c-6 -7 6 -11 0 -19"/><path class="st3" d="M139 160 c-6 -7 6 -11 0 -19"/>
    </g>
    <path d="M86 206 C 104 214 146 214 164 206 C 160 200 90 200 86 206 Z" fill="${C.saucer}" ${S(3.5)}/>
    <path d="M160 176 C 176 174 178 196 158 196" fill="none" ${S(4)}/>
    <path d="M98 168 L152 168 C 152 192 142 205 125 205 C 108 205 98 192 98 168 Z" fill="${C.cup}" ${S(4.5)}/>
    <path d="M101 168 L149 168" stroke="${C.tea}" stroke-width="3"/>
    <circle cx="125" cy="188" r="4" fill="${C.cupDark}"/>`;
  // short arms from the shoulders, round paws on the cup
  const ARMS_CUP = `
    <path d="M66 140 C 58 152 62 172 80 180 C 90 184 100 178 98 170 C 90 160 80 150 74 138 Z" fill="${C.furDark}" ${S(4.5)}/>
    <path d="M184 140 C 192 152 188 172 170 180 C 160 184 150 178 152 170 C 160 160 170 150 176 138 Z" fill="${C.furDark}" ${S(4.5)}/>`;
  // ta-da: both arms up and out
  const ARMS_TADA = `
    <path class="arm-l" d="M66 146 C 50 138 34 118 38 104 C 42 94 54 96 58 104 C 62 116 70 128 78 134 Z" fill="${C.furDark}" ${S(4.5)}/>
    <path class="arm-r" d="M184 146 C 200 138 216 118 212 104 C 208 94 196 96 192 104 C 188 116 180 128 172 134 Z" fill="${C.furDark}" ${S(4.5)}/>`;

  function owl(pose) {
    const happy = pose === "tada";
    return `<svg class="owl owl-${pose}" viewBox="0 0 250 250" role="img" aria-label="Hazel the owl">
      <ellipse cx="125" cy="236" rx="62" ry="8" fill="rgba(0,0,0,0.08)"/>
      <g class="owl-body">
        ${FEET}
        <path d="${BODY}" fill="${C.fur}" ${S(5)}/>
        <path d="${BELLY}" fill="${C.belly}"/>
        ${face(happy)}
        ${pose === "cup" ? CUP + ARMS_CUP : ""}
        ${pose === "tada" ? ARMS_TADA : ""}
        ${pose === "think" ? `<path d="M184 140 C 194 132 196 116 184 110 C 174 106 168 114 170 122 C 172 130 176 136 176 140 Z" fill="${C.furDark}" ${S(4.5)}/>
          <path d="M66 146 C 58 158 62 176 76 182 C 84 184 90 178 86 170 C 80 160 76 152 74 142 Z" fill="${C.furDark}" ${S(4.5)}/>` : ""}
      </g>
    </svg>`;
  }

  // a small teacup for the title plate and the win burst
  function cup(size) {
    return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true">
      <path d="M13 9c-2-2 2-3 0-6M20 9c-2-2 2-3 0-6M27 9c-2-2 2-3 0-6" fill="none" stroke="${C.steam}" stroke-width="2" stroke-linecap="round"/>
      <path d="M6 33 C 12 36 28 36 34 33" fill="none" ${S(2)}/>
      <path d="M29 17 C 36 17 36 27 28 27" fill="none" ${S(2.2)}/>
      <path d="M8 13 L30 13 C 30 25 26 31 19 31 C 12 31 8 25 8 13 Z" fill="${C.cup}" ${S(2.2)}/>
    </svg>`;
  }

  window.ART = { owl, cup };
})();
