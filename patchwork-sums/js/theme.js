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
    // the endless mark beside the puzzle's name: the house infinity tube in the shop's antique gold (not the house lilac)
    endless: `<svg class="hi hi-endless" viewBox="0 0 24 24" aria-hidden="true">${["#7a4e32|5.8", "#e0b040|2.6"].map((c) => `<path d="M12 12c-2.2-3-6.6-3.6-6.6 0s4.4 3 6.6 0 6.6-3.6 6.6 0-4.4 3-6.6 0Z" fill="none" stroke="${c.split("|")[0]}" stroke-width="${c.split("|")[1]}" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</svg>`,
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
  // ---------- the tea shop around the board (glow-up 2, 2026-12-29) ----------
  // The board stays plain and calm (the old quilt board was too busy to read); the patchwork lives in the room:
  // the patchwork tea cosy on the counter's teapot. Teapots from the house prop collection (house/js/props.js).
  const LINEN = "#fbf4e4";
  const PR = (name, o) => (window.HOUSE_PROPS ? window.HOUSE_PROPS.svg(name, o) : "");
  const OAK = "#c48e58", OAK2 = "#a8743f", OAK3 = "#d8a874";
  // a wall shelf from x0 to x1, its top at y, on two little brackets
  const shelf = (x0, x1, y, brackets) => brackets.map((bx) => `<path d="M${bx - 4},${y + 6} H${bx + 4} V${y + 10} C${bx + 4},${y + 15} ${bx - 1},${y + 19} ${bx - 4},${y + 19} Z" fill="${OAK2}" ${S(1.8)}/>`).join("") +
    `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="7" rx="1.5" fill="${OAK}" ${S(2)}/><path d="M${x0 + 2},${y + 2.2} H${x1 - 2}" stroke="${OAK3}" stroke-width="1.4" stroke-linecap="round"/>`;
  // the shop window: an arched sash with a view of the hills, tied-back curtains and a sill. cx = middle, top = the arch's top, y1 = the sill
  const shopWindow = (cx, top, y1, w) => {
    const x0 = cx - w / 2, x1 = cx + w / 2, r = w / 2, spring = top + r;
    const arch = `M${x0},${y1} V${spring} A${r},${r} 0 0 1 ${x1},${spring} V${y1} Z`;
    const glass = `M${x0 + 6},${y1 - 4} V${spring} A${r - 6},${r - 6} 0 0 1 ${x1 - 6},${spring} V${y1 - 4} Z`;
    const curtain = (side) => {
      const ox = side < 0 ? x0 - 7 : x1 + 7, ix = side < 0 ? x0 + 15 : x1 - 15, tie = y1 - 30;
      return `<path d="M${ox},${spring - 14} H${ix} C${ix},${tie - 22} ${ox + side * -4},${tie - 6} ${ox + side * -3},${tie} C${ox + side * -8},${tie + 12} ${ox + side * -2},${y1 - 6} ${ox},${y1 + 2} Z" fill="#ae4650" ${S(2)}/>` +
        `<path d="M${ox + side * -6},${spring - 6} C${ox + side * -9},${tie - 20} ${ox + side * -6},${tie - 8} ${ox + side * -5},${tie - 3}" fill="none" stroke="#c76470" stroke-width="2" stroke-linecap="round"/>` +
        `<rect x="${ox + side * -3 - 5}" y="${tie - 3}" width="10" height="6" rx="3" fill="${GOLD}" ${S(1.6)}/>`;
    };
    return `<path d="${arch}" fill="#f7ecd2" ${S(2.2)}/>` +
      `<clipPath id="${uid}glass"><path d="${glass}"/></clipPath><g clip-path="url(#${uid}glass)">` +
      `<rect x="${x0}" y="${top}" width="${w}" height="${y1 - top}" fill="#bfe0e2"/>` +
      `<path d="M${x0 + 14},${top + 26} h18 a5,5 0 0 0 -9,-5 a6,6 0 0 0 -9,5 Z" fill="#eef6f2"/>` +
      `<path d="M${x0},${y1 - 30} C${cx - 28},${y1 - 46} ${cx + 4},${y1 - 44} ${x1},${y1 - 28} V${y1} H${x0} Z" fill="#a5c891"/>` +
      `<path d="M${x0},${y1 - 16} C${cx - 12},${y1 - 34} ${cx + 22},${y1 - 26} ${x1},${y1 - 20} V${y1} H${x0} Z" fill="#7fae6e"/>` +
      `</g><path d="${glass}" fill="none" ${S(2)}/>` +
      `<path d="M${cx},${top + 6} V${y1 - 4} M${x0 + 6},${spring + 8} H${x1 - 6}" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/>` +
      `<path d="M${cx},${top + 6} V${y1 - 4} M${x0 + 6},${spring + 8} H${x1 - 6}" fill="none" stroke="#f7ecd2" stroke-width="2.6" stroke-linecap="round"/>` +
      curtain(-1) + curtain(1) +
      `<path d="M${x0 - 10},${spring - 18} H${x1 + 10}" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M${x0 - 10},${spring - 18} H${x1 + 10}" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="${x0 - 12}" cy="${spring - 18}" r="3.4" fill="${GOLD}" ${S(1.6)}/><circle cx="${x1 + 12}" cy="${spring - 18}" r="3.4" fill="${GOLD}" ${S(1.6)}/>` +
      `<rect x="${x0 - 9}" y="${y1}" width="${w + 18}" height="7" rx="2" fill="#f7ecd2" ${S(2)}/>`;
  };
  // a patch of fabric with a small print (little dots, florets or sprigs; never stripes, checks or gingham), clipped to d
  let cosyN = 0, uid = "ts_";   // uid keeps the ids of each drawn copy apart (the menu and the game both draw the shop)
  const patch = (d, base, print, kind) => {
    const id = uid + "p" + (cosyN++);
    let dots = "";
    for (let y = -46; y < 4; y += 7) for (let x = -34; x < 34; x += 8) {
      const px = x + ((y / 7) & 1 ? 4 : 0), py = y;
      dots += kind === 0 ? `<circle cx="${px}" cy="${py}" r="1.15" fill="${print}"/>`
        : kind === 1 ? [0, 72, 144, 216, 288].map((a) => `<circle cx="${px}" cy="${py - 1.1}" r=".9" fill="${print}" transform="rotate(${a} ${px} ${py})"/>`).join("")
        : `<path d="M${px - 1.8},${py + .8} C${px - 1},${py - 1.4} ${px + 1},${py - 1.4} ${px + 1.8},${py - .8}" fill="none" stroke="${print}" stroke-width="1.1" stroke-linecap="round"/>`;
    }
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${base}"/><g clip-path="url(#${id})">${dots}</g>`;
  };
  // a stack of folded patchwork quilts (the menu's high shelf): each fold is four printed patches with stitched seams
  const quilts = () => {
    const cols = [["#e59aa3", "#fff1ea", 1], ["#a9cbe0", "#fffaf0", 0], ["#f6d77a", "#fffaf0", 1], ["#a9cfa0", "#5f9a58", 2]];
    let out = "";
    [0, 1, 2].forEach((k) => {
      const y = -11 * (k + 1), x0 = -24 + k * 1.5, w = 48 - k * 3, pw = w / 4;
      for (let j = 0; j < 4; j++) {
        const c = cols[(j + k) % 4];
        out += patch(`M${x0 + j * pw},${y} h${pw} v11 h${-pw} Z`, c[0], c[1], c[2]);
      }
      out += `<path d="${[1, 2, 3].map((j) => `M${x0 + j * pw},${y + 2} v7`).join(" ")}" stroke="${O}" stroke-width="1.2" stroke-dasharray="2 1.8" stroke-linecap="round"/>` +
        `<rect x="${x0}" y="${y}" width="${w}" height="11" rx="4.5" fill="none" ${S(2)}/>`;
    });
    return out;
  };
  // the teapot in its patchwork tea cosy: a quilted dome of four printed patches with stitched seams and a gold pompom,
  // the spout and handle poking out. Stands on 0,0, x from -36 to 34.
  const cosyPot = () => {
    return `<path d="M-22,-10 C-30,-12 -32,-20 -36,-26" fill="none" stroke="${O}" stroke-width="7.4" stroke-linecap="round"/><path d="M-22,-10 C-30,-12 -32,-20 -36,-26" fill="none" stroke="${CHINA}" stroke-width="3.6" stroke-linecap="round"/>` +
      tube("M23,-24 C35,-24 36,-8 23,-8", CHINA, 3, 7.2) +
      `<path d="M-18,-2 H18 L16,1 H-16 Z" fill="${CHINA}" ${S(1.8)}/>` +
      patch("M-30,-50 H0 C-2,-36 -2,-28 -1,-19 C-10,-19.6 -20,-18.4 -30,-16 Z", "#e59aa3", "#fff1ea", 1) +
      patch("M0,-50 H30 V-16 C20,-18.4 10,-19.6 1,-19 C2,-28 2,-36 0,-50 Z", "#f6d77a", "#fffaf0", 0) +
      patch("M-30,-16 C-20,-18.4 -10,-19.6 -1,-19 C-1.4,-12 -1,-6 0,4 H-30 Z", "#a9cfa0", "#5f9a58", 2) +
      patch("M30,-16 C20,-18.4 10,-19.6 1,-19 C1.4,-12 1,-6 0,4 H30 Z", "#a9cbe0", "#fffaf0", 1);
  };
  const cosy = () => {
    const dome = "M-25,-2 C-27,-24 -16,-40 0,-40 C16,-40 27,-24 25,-2 Z";
    const id = uid + "dome";
    const inner = cosyPot();
    // the spout, handle and foot first, then the four patches clipped to the dome
    const cut = inner.indexOf("<clipPath");
    return inner.slice(0, cut) + `<clipPath id="${id}"><path d="${dome}"/></clipPath><g clip-path="url(#${id})">${inner.slice(cut)}</g>` +
      `<path d="M0,-40 C-2,-28 -2,-14 0,-2 M-26,-17 C-12,-21 12,-21 26,-17" fill="none" stroke="${O}" stroke-width="1.5" stroke-dasharray="3 2.6" stroke-linecap="round"/>` +
      `<path d="${dome}" fill="none" ${S(2.2)}/><path d="M-25,-2 H25" ${S(2.2)}/>` +
      `<circle cx="0" cy="-42.5" r="5" fill="${GOLD}" ${S(2)}/><path d="M-2,-44 l1.5,1.5 M1.6,-43.4 l.6,2" stroke="${GOLD2}" stroke-width="1.1" stroke-linecap="round"/>`;
  };
  // The tea shop behind the game, drawn 375 wide with the counter top at y = 100 (the counter, shelves and wallpaper run on
  // past both edges, so a wider screen shows more shop). On a phone only the strip round Start over shows: the window at
  // the left (its top behind the buttons), the shelf with the blend's tin and a teapot at the right, and on the counter the
  // patchwork-cosy teapot, the cookie and the cup. The window and shelves are the "wall" group: game.js lowers the strip, or
  // leaves the wall out, when a long helper bubble pushes Start over down onto them; the "mid" group (the cosy teapot and
  // the cup, right under the button) goes too when even that is not enough. Matcha (the Master blend) puts the dragon kettle on the shelf.
  let sceneN = 0;
  const scene = (key, tall) => {
    const t = TINS[key] || TINS.easy, L = (window.THEME.levels.find((x) => x.key === key) || window.THEME.levels[0]);
    const master = key === "master";
    uid = "ts" + (sceneN++) + "_";
    // the menu has room for more wall: a high shelf with the folded quilts and more teapots
    const high = tall ? `${shelf(-420, 795, -66, [-300, -120, 30, 345, 500, 680])}
  ${PR("teapot", { x: -20, y: -66, size: 36, variant: 2 })}
  <g transform="translate(46 -66) scale(1.35)">${quilts()}</g>
  ${PR("teapot", { x: 116, y: -66, size: 42, variant: 0 })}
  ${PR("posy", { x: 160, y: -66, size: 36, variant: 2 })}
  ${PR("teapot", { x: 204, y: -66, size: 42, variant: 1 })}
  ${PR("teacup", { x: 246, y: -66, size: 32, variant: 2 })}
  <g transform="translate(310 -66) scale(1.35)">${quilts()}</g>
  ${PR("teapot", { x: 364, y: -66, size: 34, variant: 0 })}` : "";
    return `<svg viewBox="0 ${tall ? -116 : -60} 375 ${tall ? 266 : 210}" aria-hidden="true">${high}
  <g class="wall">${shelf(-420, -8, 36, [-330, -170, -30])}
  ${PR("teapot", { x: -36, y: 36, size: 38, variant: 1 })}
  ${PR("posy", { x: -80, y: 36, size: 34, variant: 1 })}
  ${PR("teapot", { x: -126, y: 36, size: 40, variant: 0 })}
  ${PR("mug", { x: -172, y: 36, size: 30, variant: 1 })}
  ${shopWindow(58, 16, 94, 84)}
  ${shelf(262, 800, 52, [284, 362, 560, 700])}
  <g transform="translate(290 52)">${tin(t[0], L.em, t[1])}</g>
  ${master ? `<g transform="translate(352 52) scale(.78)">${dragonPot()}</g>` : PR("teapot", { x: 332, y: 52, size: 36, variant: 2 })}
  ${master ? "" : PR("teapot", { x: 368, y: 52, size: 30, variant: 1 })}
  ${PR("teacup", { x: 404, y: 52, size: 28, variant: 1 })}
  ${PR("teapot", { x: 420, y: 52, size: 38, variant: 0 })}
  ${PR("posy", { x: 466, y: 52, size: 34, variant: 0 })}
  ${PR("teapot", { x: 512, y: 52, size: 40, variant: 1 })}</g>
  <rect x="-2000" y="100" width="4375" height="50" fill="#b9794a"/>
  <rect x="-2000" y="100" width="4375" height="9" fill="#fbf1dc"/>
  <path d="M-2000,109 H2375" stroke="${O}" stroke-width="2"/>
  <path d="M-2000,100 H2375" stroke="${O}" stroke-width="2"/>
  ${PR("posy", { x: 26, y: 100, size: 30, variant: 2 })}
  <g class="mid"><g transform="translate(146 100)">${cosy()}</g>
  <g transform="translate(234 100)">${chinaCup()}</g></g>
  <g transform="translate(330 100) scale(1.05)">${cookie}</g>
  ${PR("cake-stand", { x: -70, y: 100, size: 44, variant: 0 })}
  ${PR("tea-bowl", { x: -140, y: 100, size: 30, variant: 0 })}
  ${PR("cookie", { x: 410, y: 100, size: 30, variant: 0 })}
  ${PR("teacup", { x: 470, y: 100, size: 34, variant: 0 })}
</svg>`;
  };

  // the helper's copy holds a china cup in her paw; she lifts it for a sip when a cage adds up (css: .buddy.sip)
  const JCUP = `<g class="jcup"><g transform="translate(166 206) scale(2)">${tube("M9.4,-9.6 C15.6,-10 15.6,-3 8.4,-3.4", GOLD, 1.7, 5)}<path d="M-10,-12.4 h20 v5.6 c0,5 -4,6.8 -10,6.8 s-10,-1.8 -10,-6.8 Z" fill="${CHINA}" ${S(2.6)}/><path d="M-8.6,-9.6 h17.2" stroke="${GOLD}" stroke-width="1.7" stroke-linecap="round"/>${rose(0, -4.8, 2.9, "#ae4650")}</g></g>`;
  const jingles = (k, cls) => `<svg class="${cls || "jingles"}" viewBox="-20 -40 240 290" aria-hidden="true">${JINGLES.replace(/@K@/g, k)}${k === "h" ? JCUP : ""}</svg>`;

  window.THEME = {
    title: "Teatime Sums",
    tagline: "Killer Sudoku at the tea shop counter",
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
    // The board's squares (game.js still takes four per blend, one per cage colour). Since glow-up 2 (2026-12-29) every
    // cage is the same plain linen: the old quilt board's tints and prints made it hard to read, so the patchwork lives
    // in the room instead. game.js makes the deeper shade for the row, column and box highlight.
    patches: Object.fromEntries(["easy", "medium", "hard", "expert", "master"].map((k) => [k, Array(4).fill(LINEN)])),
  };
})();
