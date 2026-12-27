// Everything that makes the game look and sound "Teatime" lives here, plus the colour variables at the
// top of css/style.css and the <title>/share tags in index.html (link previews read those before any
// script runs). The game can be re-themed by editing these.
//
// The level keys (easy, medium, hard, expert, master) are fixed: saved progress
// and links like #hard-3 use them, so change the names, not the keys.
(function () {
  const O = "#7a4e32";
  const G = `stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const hi = (name, body) => `<svg class="hi hi-${name}" viewBox="0 0 24 24" aria-hidden="true"><g stroke="${O}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  // the five blends' own little icons (drawn like the house icons: flat fills, brown outline)
  const ICONS = {
    mint: hi("mint", `<path d="M12 21 V12" fill="none"/><path d="M12 13 C5 13 3 8 4 4 C9 4 12 7 12 13Z" fill="#8fdc9a"/><path d="M12 15 C19 15 21 10 20 6 C15 6 12 9 12 15Z" fill="#b6e8ae"/>`),
    chamomile: hi("chamomile", `${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="12" cy="5.6" rx="2.9" ry="4.2" fill="#fffaf3" transform="rotate(${a} 12 12)"/>`).join("")}<circle cx="12" cy="12" r="3.6" fill="#ffd45e"/>`),
    lemon: hi("lemon", `<circle cx="12" cy="12" r="9" fill="#ffd45e"/><circle cx="12" cy="12" r="6.2" fill="#fff3b8" stroke-width="1.2"/><path d="M12 6 V18 M6.8 9 L17.2 15 M6.8 15 L17.2 9" fill="none" stroke-width="1.2"/>`),
    cup: hi("cup", `<path d="M17 9 C22 8.5 22 15 16 15.5" fill="none" stroke-width="3.6"/><path d="M17 9 C22 8.5 22 15 16 15.5" fill="none" stroke="#e0b040" stroke-width="1.4"/><path d="M4 7 H18 C18 14 16 18 11 18 C6 18 4 14 4 7Z" fill="#fffdf8"/><path d="M5.6 9.4 H16.4" fill="none" stroke="#e0b040" stroke-width="1.3"/><circle cx="11" cy="13.4" r="1.9" fill="#ae4650" stroke="none"/><path d="M3 20.5 H19" fill="none"/>`),
    whisk: hi("whisk", `<path d="M3.5 13 H20.5 C20.5 18 17 21 12 21 C7 21 3.5 18 3.5 13Z" fill="#fffaf3"/><path d="M5.5 13 C7 10.5 17 10.5 18.5 13Z" fill="#a9dd9a"/><path d="M15 12 L20 3" fill="none" stroke-width="3.4"/><path d="M15 12 L20 3" fill="none" stroke="#e8b77a" stroke-width="1.4"/>`),
  };
  // Jingles the bear in her square glasses: her own cast drawing, as the Dress-Up Closet draws her
  // (dress-up/js/visit.js, drawFriend("jingles") wearing { face: "square" }). k keeps the ids of each copy apart.
  const JINGLES = `<style>.jg@K@nk *{fill:#fff!important;stroke:#fff!important}</style><defs><clipPath id="jg@K@_bc1_d6"><path d="M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z"/><path d="M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z" /><path d="M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z"/></clipPath><clipPath id="jg@K@_hc2_d6"><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" transform="translate(0,-6)"/></clipPath></defs><ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/><g><g stroke="#7a4e32" stroke-width="10" stroke-linejoin="round" fill="#7a4e32"><path d="M22,70 C22,56 32,46 44,46 C56,46 66,56 66,70 C66,84 56,92 44,92 C32,92 22,84 22,70 Z" transform="translate(0,-6)"/><path d="M134,70 C134,56 144,46 156,46 C168,46 178,56 178,70 C178,84 168,92 156,92 C144,92 134,84 134,70 Z" transform="translate(0,-6)"/><path d="M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z"/><path d="M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z"/><path d="M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z"/><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" transform="translate(0,-6)"/></g><g fill="#d9a066"><path d="M22,70 C22,56 32,46 44,46 C56,46 66,56 66,70 C66,84 56,92 44,92 C32,92 22,84 22,70 Z" transform="translate(0,-6)"/><path d="M134,70 C134,56 144,46 156,46 C168,46 178,56 178,70 C178,84 168,92 156,92 C144,92 134,84 134,70 Z" transform="translate(0,-6)"/><path d="M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z"/><path d="M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z"/><path d="M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z"/><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" transform="translate(0,-6)"/></g><g clip-path="url(#jg@K@_bc1_d6)"><ellipse cx="100" cy="204" rx="24" ry="24" fill="#fbe3c4"/></g><defs><mask id="jg@K@_chin" maskUnits="userSpaceOnUse" x="-100" y="-100" width="400" height="450"><rect x="-100" y="-100" width="400" height="450" fill="#fff"/><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" transform="translate(0,-6)" fill="#000" stroke="#000" stroke-width="10"/></mask></defs><g mask="url(#jg@K@_chin)"></g><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" fill="#d9a066" transform="translate(0,-6)"/><defs><mask id="jg@K@_nm4_d6" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="380"><g class="jg@K@nk"><defs><mask id="jg@K@_chin_2" maskUnits="userSpaceOnUse" x="-100" y="-100" width="400" height="450"><rect x="-100" y="-100" width="400" height="450" fill="#fff"/><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" transform="translate(0,-6)" fill="#000" stroke="#000" stroke-width="10"/></mask></defs><g mask="url(#jg@K@_chin_2)"></g></g></mask><clipPath id="jg@K@_oh5_d6"><path d="M-60,-60 H260 V320 H-60 Z M100,46 C146,46 172,68 172,106 C172,144 142,162 100,162 C58,162 28,144 28,106 C28,68 54,46 100,46 Z" clip-rule="evenodd"/></clipPath><clipPath id="jg@K@_oh5l_d6"><rect x="-60" y="120" width="320" height="200"/></clipPath></defs><g clip-path="url(#jg@K@_oh5_d6)"><g clip-path="url(#jg@K@_oh5l_d6)"><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" fill="none" stroke="#7a4e32" stroke-width="10" stroke-linejoin="round" transform="translate(0,-6)"/></g></g><g transform="translate(0,-6)"><circle cx="44" cy="70" r="11" fill="#ffb6c6"/><circle cx="156" cy="70" r="11" fill="#ffb6c6"/></g><g clip-path="url(#jg@K@_hc2_d6)"><g transform="translate(0,-6)"><ellipse cx="100" cy="134" rx="28" ry="21" fill="#fbe3c4"/></g></g><g transform="translate(0,-6)"><ellipse cx="78" cy="86" rx="6.5" ry="3.6" fill="#fbe3c4"/><ellipse cx="122" cy="86" rx="6.5" ry="3.6" fill="#fbe3c4"/><path d="M70,114 Q78,104 86,114 M114,114 Q122,104 130,114" fill="none" stroke="#7a4e32" stroke-width="5" stroke-linecap="round"/><ellipse cx="54" cy="130" rx="11" ry="6.5" fill="#ffb0c0"/><ellipse cx="146" cy="130" rx="11" ry="6.5" fill="#ffb0c0"/><path d="M92,123 Q100,119 108,123 Q105,130 100,131 Q95,130 92,123 Z" fill="#4a3a44" stroke="#7a4e32" stroke-width="2.4" stroke-linejoin="round"/><path d="M91,138 Q95.5,143 100,138 Q104.5,143 109,138" fill="none" stroke="#7a4e32" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><g fill="none" stroke="#7a4e32" stroke-width="4.4"><rect x="54.1" y="88" width="39" height="34" rx="7"/><rect x="106.9" y="88" width="39" height="34" rx="7"/><path d="M93.1 101 H106.9" stroke-linecap="round"/></g></g></g>`;

  // ---------- Rosie's tea shop pieces (the same drawings as Spot of Tea's shop kit: keep the two in step) ----------
  const GOLD = "#e0b040", GOLD2 = "#b98528", CHINA = "#fffdf8", GRN2 = "#5f9a58";
  const S = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const tube = (d, col, core = 2.6, out = 6.5) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${out}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${core}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // the china's little rose print: five petals, a gold heart, two green leaves, no outline
  const rose = (x, y, r, col) => `<ellipse cx="${x - r * 1.25}" cy="${y + r * 0.2}" rx="${r * 0.62}" ry="${r * 0.36}" fill="${GRN2}" transform="rotate(-24 ${x - r * 1.25} ${y + r * 0.2})"/><ellipse cx="${x + r * 1.25}" cy="${y + r * 0.2}" rx="${r * 0.62}" ry="${r * 0.36}" fill="${GRN2}" transform="rotate(24 ${x + r * 1.25} ${y + r * 0.2})"/>` +
    [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${y - r * 0.56}" r="${r * 0.5}" fill="${col}" transform="rotate(${a} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="${GOLD}"/>`;
  // a tea tin, 30 wide, standing on 0,0: cream body, a coloured lid and band, a gold line on the lid, a gold-rimmed label
  // with the blend's own picture
  const tin = (c, em, goldLid) => {
    const body = "M-13,-28 H13 V-5 C13,-2 11,0 8,0 H-8 C-11,0 -13,-2 -13,-5 Z";
    const pic = ICONS[em].replace(/class="[^"]*"/, `x="-5.4" y="-21.6" width="10.8" height="10.8" overflow="visible"`);
    return `<path d="${body}" fill="#f9efd9"/><path d="M-13,-8 H13 V-3.5 H-13 Z" fill="${c}"/><path d="${body}" fill="none" ${S(2)}/>` +
      `<rect x="-15" y="-37" width="30" height="10" rx="4" fill="${c}" ${S(2)}/><path d="M-11,-30.2 H11" stroke="${goldLid ? "#fffaf3" : GOLD}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<circle cx="0" cy="-16.2" r="8" fill="${GOLD}" ${S(1.4)}/><circle cx="0" cy="-16.2" r="6" fill="#fffaf3"/>${pic}`;
  };
  // each blend's tin: the lid and band colour (the shop's burgundy, gold, bottle green, navy and cream lids)
  const TINS = { easy: ["#3f7758"], medium: ["#f7ecd2"], hard: ["#ebc452", true], expert: ["#2f4479"], master: ["#ae4650"] };
  // a china cup on its saucer, standing on 0,0 (the saucer is 68 wide): white, a gold rim line, a gold handle, a rose print,
  // and an antique-gold teaspoon resting on the saucer
  const chinaCup = (roseCol = "#ae4650") => {
    const body = "M-25,-38 H25 C25,-18 18,-4 0,-4 C-18,-4 -25,-18 -25,-38 Z";
    return `<path d="M-35,-4 H35 C35,0 29,0 23,0 H-23 C-29,0 -35,0 -35,-4 Z" fill="${CHINA}" ${S(2)}/>` +
      tube("M-33,-5.6 L-47,-9", GOLD, 2, 5.4) + `<ellipse cx="-49.5" cy="-9.6" rx="5" ry="3" fill="${GOLD}" ${S(1.7)} transform="rotate(14 -49.5 -9.6)"/>` +
      tube("M22,-30 C37,-32 38,-15 18,-13", GOLD, 2.6, 6.6) +
      `<path d="${body}" fill="${CHINA}"/><path d="M-22.6,-33 H22.6" stroke="${GOLD}" stroke-width="2.2" stroke-linecap="round"/>${rose(0, -19, 6.6, roseCol)}<path d="${body}" fill="none" ${S(2)}/>`;
  };
  // Jaime's antique brass dragon kettle (the shop kit's drawing): stands on 0,0, x from -45 to 27, the handle's top at -48
  const dragonPot = (b = GOLD, d = GOLD2) => {
    const st = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const tb = (p, w, c = b, o = 3.6) => `<path d="${p}" fill="none" stroke="${O}" stroke-width="${w + o}" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return tb("M-12.4,-38.6 q-3.4,-.4 -3.8,-3.4 M24.4,-38.6 q3.4,-.4 3.8,-3.4", 1, b, 2.2) +                      // the two little curls on the handle's shoulders
      tb("M-7.5,-25 C-8,-30 -13,-32 -12,-38 C-10.6,-45 -2,-47 6,-47 C14,-47 22.6,-45 24,-38 C25,-32 20,-30 19.5,-25", 1.5, b, 2.7) +   // the slim arched bail handle
      tb("M-8,-7 C-19,-6 -19,-17 -27,-21", 5) +                                                              // the S-curve neck
      `<path d="M-16.5,-12.6 Q-16.7,-9.7 -19.3,-9.8 M-20,-17.4 Q-20.2,-14.4 -22.9,-14.6" fill="none" stroke="${d}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<rect x="-5" y="-3.6" width="22" height="3.6" rx="1.5" fill="${d}" ${st(1.8)}/>` +                     // the ring foot
      `<path d="M-6,-3 C-15,-10 -12,-27 6,-27 C24,-27 27,-10 18,-3 Z" fill="${b}" ${st(2.2)}/>` +             // the squat ball
      `<path d="M-10.8,-10.6 C-1,-7.4 13,-7.4 22.8,-10.6" fill="none" stroke="${d}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M-6.5,-15.6 q2.5,3 5,.6 q2.5,2.6 5,.4 q2.5,2.4 5,0 q2.5,2.2 5,-.4 q2.5,2.4 5,-.6" fill="none" stroke="${d}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="-4.5" y="-29.4" width="21" height="3.8" rx="1.8" fill="${d}" ${st(1.7)}/>` +                  // the flat lid, its acorn knob and the two lugs
      `<path d="M6,-29.8 V-31" ${st(3.4)}/><circle cx="6" cy="-33" r="2.5" fill="${b}" ${st(1.6)}/>` +
      `<circle cx="-7.5" cy="-25" r="2.3" fill="${d}" ${st(1.5)}/><circle cx="19.5" cy="-25" r="2.3" fill="${d}" ${st(1.5)}/>` +
      `<g transform="translate(-1 2.4)">` +
      `<path d="M-25,-27.4 q4,-.6 3.6,2.6 q2.4,1.2 .2,3.4 q-1.2,1.6 -4.2,.4 Z" fill="${d}" ${st(1.3)}/>` +    // the frill behind the head
      `<path d="M-30.6,-18.6 q-.4,3.4 -3.4,3.8 q1.6,-1.4 .8,-3.6 Z" fill="${d}" ${st(1.2)}/>` +               // the beard tuft
      `<path d="M-30.5,-28 C-28.5,-32.6 -23.6,-34.4 -19.6,-32.6 C-22.4,-32 -24.6,-30.4 -25.6,-27.4 Z" fill="${b}" ${st(1.4)}/>` +   // the swept-back horn
      `<path d="M-39.6,-23.6 L-33,-22.6 L-38.2,-20.6 Z" fill="#c9715a"/>` +                                    // inside the open mouth
      `<path d="M-24,-22.4 C-24,-27.4 -27.5,-29.4 -31.5,-28.2 C-34.5,-27.3 -37,-27.6 -41,-27.4 C-42.9,-26.2 -42.1,-24.2 -40.5,-23.8 L-33,-22.8 L-38.4,-20.8 C-39.4,-19.8 -38.4,-18.5 -36.9,-18.7 L-28,-19 C-25.5,-19.1 -24,-20.3 -24,-22.4 Z" fill="${b}" ${st(1.9)}/>` +
      `<ellipse cx="-27.6" cy="-21.8" rx="1.9" ry="1.2" fill="#ffb0c0"/>` +
      `<path d="M-41.4,-25.4 c-2.4,.6 -3.6,-1 -2.6,-2.8 M-40,-27.4 c-1.2,-2 .2,-3.6 2,-3" fill="none" ${st(1.1)}/>` +   // two little curly whiskers
      `<circle cx="-30.6" cy="-24.8" r="1.6" fill="${O}"/><circle cx="-31.1" cy="-25.3" r=".55" fill="#fffaf3"/><circle cx="-39.6" cy="-25.9" r=".6" fill="${O}"/></g>`;
  };
  // the cookie on its plate, whole and after one, two and three bites (game.js shows one of the four)
  const cookie = `<path d="M-28,-4 H28 C28,0 22,0 18,0 H-18 C-22,0 -28,0 -28,-4 Z" fill="${CHINA}" ${S(2)}/>` +
    `<g class="ck ck0"><path d="M-16,-4 C-16,-17 16,-17 16,-4 Z" fill="#e2ad6a" ${S(2)}/><g fill="${O}"><circle cx="-7" cy="-9" r="1.4"/><circle cx="0" cy="-11.4" r="1.4"/><circle cx="6.5" cy="-8.2" r="1.4"/></g></g>` +
    `<g class="ck ck1"><path d="M-16,-4 C-16,-15.4 -1,-17 7,-12.6 A3.6,3.6 0 0 0 11,-8.4 A3.4,3.4 0 0 0 13.6,-4 Z" fill="#e2ad6a" ${S(2)}/><g fill="${O}"><circle cx="-7" cy="-9" r="1.4"/><circle cx="0" cy="-11.4" r="1.4"/><circle cx="20" cy="-5.6" r="1"/></g></g>` +
    `<g class="ck ck2"><path d="M-16,-4 C-16,-12.6 -10,-15.6 -4,-15.2 A3.6,3.6 0 0 0 -1,-10.6 A3.6,3.6 0 0 0 1.6,-6.4 A2.6,2.6 0 0 0 3,-4 Z" fill="#e2ad6a" ${S(2)}/><g fill="${O}"><circle cx="-8" cy="-9" r="1.4"/><circle cx="9" cy="-5.6" r="1"/><circle cx="16" cy="-5.6" r="1"/></g></g>` +
    `<g class="ck ck3" fill="${O}"><circle cx="-9" cy="-5.6" r="1.1"/><circle cx="-1" cy="-5.6" r="1"/><circle cx="6" cy="-5.8" r="1.2"/><circle cx="13" cy="-5.6" r="0.9"/></g>`;
  const plant = `<path d="M37,58 C24,54 20,42 24,34 C34,38 38,48 37,58 Z" fill="#8db47a"/><path d="M37,58 C50,54 54,42 50,34 C40,38 36,48 37,58 Z" fill="#8db47a"/><path d="M37,58 C30,48 31,34 37,26 C43,34 44,48 37,58 Z" fill="#a5c891"/><path d="M23,58 H51 L47,84 H27 Z" fill="#c9764f"/><path d="M21,58 H53 V65 H21 Z" fill="#d98c68"/>`;
  // the puzzle book (navy cover, burgundy ribbon) with the pencil on top; x from 70 to 156, standing on y = 84
  const book = `<path d="M76,62 H150 C154,62 156,64 156,68 V84 H76 C72,84 70,82 70,78 V68 C70,64 72,62 76,62 Z" fill="#2f4479"/><path d="M84,67 H156 V79 H84 C80,79 80,67 84,67 Z" fill="#fffaf3"/><path d="M92,73 H150" stroke="#d9cdb8" stroke-width="1.5"/><path d="M132,79 V100 L137,95 L142,100 V79 Z" fill="#ae4650"/>` +
    `<g transform="translate(84 54) rotate(-4)"><path d="M0,0 H50 V8 H0 Z" fill="#ebc452"/><path d="M50,0 L62,4 L50,8 Z" fill="#f6dfc0"/><path d="M-8,0 H0 V8 H-8 Z" fill="#e59aa3"/></g>`;
  // The shop counter the game sits at, drawn 375 wide (the counter runs on past both edges). On a phone only its two
  // ends show past the buttons, so the blend's tin stands at the left end and the cup at the right. Matcha (the
  // Master blend) brings out the dragon kettle in place of the plant.
  const scene = (key) => {
    const t = TINS[key] || TINS.easy, L = (window.THEME.levels.find((x) => x.key === key) || window.THEME.levels[0]);
    const master = key === "master";
    return `<svg viewBox="0 0 375 150" aria-hidden="true">
  <rect x="-2000" y="100" width="4375" height="50" fill="#b9794a"/>
  <rect x="-2000" y="100" width="4375" height="9" fill="#fbf1dc"/>
  <path d="M-2000,109 H2375" stroke="${O}" stroke-width="2"/>
  <path d="M-2000,100 H2375" stroke="${O}" stroke-width="2"/>
  <g transform="translate(31 100) scale(1.36)">${tin(t[0], L.em, t[1])}</g>
  ${master ? `<g transform="translate(103 100) scale(1.12)">${dragonPot()}</g>` : `<g transform="translate(40 100) scale(1.12) translate(0 -84)" ${G}>${plant}</g>`}
  <g transform="translate(${master ? 78 : 62} 100) scale(${master ? 0.92 : 1}) translate(0 -84)" ${G}>${book}</g>
  <g transform="translate(250 100) scale(1.1)">${cookie}</g>
  <g transform="translate(327 100)">${chinaCup()}</g>
  <path d="M327,50 C319,43 335,37 327,29 C322,24 325,19 328,17" fill="none" stroke="#d9c7a3" stroke-width="2.6" stroke-linecap="round"/>
</svg>`;
  };

  // the helper's copy holds a china cup in her paw; she lifts it for a sip when a cage adds up (css: .buddy.sip)
  const JCUP = `<g class="jcup"><g transform="translate(166 206) scale(2)">${tube("M9.4,-9.6 C15.6,-10 15.6,-3 8.4,-3.4", GOLD, 1.7, 5)}<path d="M-10,-12.4 h20 v5.6 c0,5 -4,6.8 -10,6.8 s-10,-1.8 -10,-6.8 Z" fill="${CHINA}" ${S(2.6)}/><path d="M-8.6,-9.6 h17.2" stroke="${GOLD}" stroke-width="1.7" stroke-linecap="round"/>${rose(0, -4.8, 2.9, "#ae4650")}</g></g>`;
  const jingles = (k, cls) => `<svg class="${cls || "jingles"}" viewBox="-20 -40 240 290" aria-hidden="true">${JINGLES.replace(/@K@/g, k)}${k === "h" ? JCUP : ""}</svg>`;

  window.THEME = {
    title: "Teatime Sums",
    tagline: "A cozy Killer Sudoku at the tea table",
    icon: (name) => ICONS[name] || window.HOUSE_ICONS.svg(name),
    // the tab icon: a little teacup
    favicon: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><g stroke='${O}' stroke-width='2.4' stroke-linejoin='round' stroke-linecap='round'><path d='M23 12 C30 11 30 20 22 21' fill='none' stroke-width='5'/><path d='M23 12 C30 11 30 20 22 21' fill='none' stroke='#e0b040' stroke-width='2'/><path d='M5 9 H24 C24 19 21 25 14.5 25 C8 25 5 19 5 9Z' fill='#fffdf8'/><path d='M7.6 12.6 H21.4' fill='none' stroke='#e0b040' stroke-width='2'/><circle cx='14.5' cy='18.4' r='2.8' fill='#ae4650' stroke='none'/><path d='M4 28.5 H25' fill='none'/></g></svg>`,

    // the helper: Jingles in her square glasses. mascot(k) draws one copy.
    mascot: jingles,
    // the win card: the blend's own tin beside a steaming china cup (friends stay off the win cards: Jaime, 2026-12-27)
    winArt: (key) => {
      const t = TINS[key] || TINS.easy, L = window.THEME.levels.find((x) => x.key === key) || window.THEME.levels[0];
      return `<svg viewBox="-6 -50 148 54" aria-hidden="true"><g transform="translate(22 0) scale(1.3)">${tin(t[0], L.em, t[1])}</g>` +
        `<g transform="translate(96 0)">${chinaCup()}</g>` +
        `<path d="M96,-44 C89,-38 103,-33 96,-26" fill="none" stroke="#d9c7a3" stroke-width="2.6" stroke-linecap="round"/></svg>`;
    },
    // the title plate's corner ornament: a teacup with one curl of steam
    ornament: `<svg viewBox="0 0 44 40"><path d="M21,12 C17,9 25,6 21,2" fill="none" stroke="#d2bf9f" stroke-width="2.6" stroke-linecap="round"/><g ${G}>
      <path d="M33,19 C42,18 42,29 31,30" fill="none" stroke-width="6.5"/><path d="M33,19 C42,18 42,29 31,30" fill="none" stroke="#e0b040" stroke-width="2.6"/>
      <path d="M7,16 H35 C35,27 31,35 21,35 C11,35 7,27 7,16 Z" fill="#fffdf8"/><path d="M9.4,20.4 H32.6" stroke="#e0b040" stroke-width="2.2"/>
      <g stroke="none">${rose(21, 27.4, 3.4, "#ae4650")}</g>
      <path d="M7,16 H35 C35,27 31,35 21,35 C11,35 7,27 7,16 Z" fill="none"/><path d="M5,38 H37" fill="none"/></g></svg>`,

    levels: [
      { key: "easy", name: "Mint", diff: "Easy", em: "mint" },
      { key: "medium", name: "Chamomile", diff: "Medium", em: "chamomile" },
      { key: "hard", name: "Lemon", diff: "Hard", em: "lemon" },
      { key: "expert", name: "Earl Grey", diff: "Expert", em: "cup" },
      { key: "master", name: "Matcha", diff: "Master", em: "whisk" },
    ],

    // shown on a blend whose puzzles never have a one-square cage
    noGivens: "No givens",
    puzzleWord: "puzzle",   // "Play a new Mint puzzle"
    making: "Brewing a new puzzle…",

    winHeading: "Time for tea!",
    winText: (time) => `Every cage adds up. You finished in ${time}.`,
    allDone: "All done!",
    howClose: "Let's play!",
    confetti: ["flower", "heart", "star", "sparkle", "flower", "heart", "sun"],  // house icon names

    // the shop counter behind the game: scene(blend key) draws it with that blend's tin
    scene,
    // The cages are patches: four light tints per blend, so cages that touch never share one. The tints mean nothing
    // in the puzzle. Each stays very light (the pencil notes and the numbers must stay crisp) and the four differ in
    // hue AND a little in lightness, so they also tell apart for colour-blind players. game.js makes the deeper
    // shade of each for the row, column and box highlight.
    patches: {
      easy: ["#d3eccf", "#fdf0b8", "#f9dccb", "#dce8f4"],     // Mint: mint leaf, butter, peach, sky
      medium: ["#fdeaa6", "#fffaf0", "#d9ebcb", "#f8d9c8"],   // Chamomile: its yellow heart, white petals, stem green, peach
      hard: ["#fdee9c", "#deedc0", "#f9d9c4", "#dde9f3"],     // Lemon: lemon, lime, peach, sky
      expert: ["#d9e2f1", "#f8e6c2", "#f3d9d2", "#dcecd6"],   // Earl Grey: grey-blue, milky tea, dusty rose, bergamot green
      master: ["#cfe8bb", "#faedc0", "#f3dccb", "#dbe9e6"],   // Matcha: matcha, cream, tea-bowl clay, pale celadon
    },
  };
})();
