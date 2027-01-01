/* Cozy Arcade rooms: the Cottage's activity, a visit with your hamster (room.html?b=cottage&act=hamster).
 * Jaime, 2026-12-26: "you click a button and then it takes you to another screen where the hamster's all zoomed up":
 * pet it, give it a snack, put a bow tie on it and pick the colour, give it a bath, and ask it to dance ("complete
 * silliness... maybe even a surprising moment where a disco ball drops down, or some music").
 *
 * The hamster is the one picked in the room's hamster slot, drawn with Hamster Tubes' own art (window.ART, loaded as
 * the room's script). Its bow is saved as two hidden picks (hambow, hambowc) and shows in the room too.
 * Gentle on purpose: no hunger, no needs, no counters, nothing that can go wrong. Any action can be tapped any time
 * (it simply takes over from the one before). No strobe or flashing: the disco lights are flat shapes that drift
 * slowly. Reduced motion: nothing moves, but every action still shows its happy result (a pose, a heart, a note). */
(function () {
  "use strict";
  const NS = "hv";
  const INK = "#7a4e32";
  const SVGNS = "http://www.w3.org/2000/svg";
  const S = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  // ---------- the things you can give ----------
  const SNACKS = [
    { id: "seed", name: "Pumpkin Seed", line: "Crunchy!" }, { id: "sunflower", name: "Sunflower Seed", line: "My favourite!" },
    { id: "strawberry", name: "Strawberry", line: "So juicy!" }, { id: "carrot", name: "Carrot Slice", line: "Crunch crunch!" },
    { id: "cheese", name: "Cheese", line: "Cheesy!" }, { id: "pea", name: "Peas", line: "Pea-fect!" },
  ];
  // a snack, its middle at (0, 0), about 30 across (k scales it)
  function snack(id, k = 1) {
    const g = (s) => `<g transform="scale(${k})">${s}</g>`;
    if (id === "seed") return g(`<path d="M0,-15 C10,-10 10,10 0,15 C-10,10 -10,-10 0,-15Z" fill="#ece4bd" ${S(2.2)}/><path d="M0,-9 V9" stroke="#d6cc9c" stroke-width="2.4" stroke-linecap="round"/>`);
    if (id === "sunflower") return g(`<path d="M0,-16 C9,-8 9,8 0,16 C-9,8 -9,-8 0,-16Z" fill="#6e625c" ${S(2.2)}/><path d="M-3,-9 V10 M3,-9 V10" stroke="#efe5d6" stroke-width="2"/>`);
    if (id === "strawberry") return g(`<path d="M0,15 C-14,6 -14,-8 -6,-10 C-3,-11 3,-11 6,-10 C14,-8 14,6 0,15Z" fill="#ff7f8f" ${S(2.2)}/>` +
      `<path d="M-8,-10 L-3,-14 L0,-10 L3,-14 L8,-10 L3,-8 L0,-11 L-3,-8Z" fill="#8fd27a" ${S(1.8)}/>` +
      [[-5, -2], [4, -3], [0, 4], [-4, 7], [5, 5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="2" fill="#fff1b0"/>`).join(""));
    if (id === "carrot") return g(`<circle r="14" fill="#ff9f4a" ${S(2.2)}/><circle r="8.5" fill="#ffb86e" stroke="#e8832e" stroke-width="2"/><circle r="3" fill="#ffd29a"/>`);
    if (id === "cheese") return g(`<path d="M-15,9 L15,9 L15,-3 L-11,-12 Z" fill="#ffd86a" ${S(2.2)}/><path d="M-15,9 L-11,-12 L15,-3" fill="none" ${S(2.2)}/>` +
      `<circle cx="-3" cy="2" r="3.2" fill="#f2b94a"/><circle cx="8" cy="4" r="2.4" fill="#f2b94a"/><circle cx="5" cy="-3.6" r="1.8" fill="#f2b94a"/>`);
    return g(`<path d="M-16,2 C-12,-9 12,-9 16,2 C12,9 -12,9 -16,2Z" fill="#9bd583" ${S(2.2)}/>` +
      [-8, 0, 8].map((x) => `<circle cx="${x}" cy="0" r="4.6" fill="#c4ec9a" ${S(1.8)}/>`).join("") + `<path d="M16,2 Q20,-2 19,-6" fill="none" ${S(2)}/>`);
  }

  // ---------- the drawn icons on the buttons (24-unit boxes) ----------
  const IC = {
    pet: `<path d="M12,20 C4,14 3,9 6,6.5 C8.5,4.5 11,5.5 12,8 C13,5.5 15.5,4.5 18,6.5 C21,9 20,14 12,20Z" fill="#ff9fb3" ${S(2)}/>`,
    snack: `<g transform="translate(12 12) rotate(30) scale(.62)">${snack("sunflower")}</g>`,
    bow: `<path d="M12,12 C8,6 3,7 3.5,10.5 C4,14 8,15 12,12Z M12,12 C16,6 21,7 20.5,10.5 C20,14 16,15 12,12Z" fill="#ff7f9c" ${S(2)}/><circle cx="12" cy="12" r="2.6" fill="#ffc2cf" ${S(1.8)}/>`,
    bath: `<path d="M4,11 H20 C20,17 17,20 12,20 C7,20 4,17 4,11Z" fill="#cfe3ff" ${S(2)}/><path d="M20,13 C23,13 23,17 19.5,17" fill="none" ${S(2)}/><circle cx="9" cy="7.5" r="2.6" fill="#fffdf8" ${S(1.6)}/><circle cx="14.5" cy="5.5" r="2" fill="#fffdf8" ${S(1.6)}/>`,
    dance: `<path d="M9,18 V6 L19,4 V15" fill="none" ${S(2.2)}/><ellipse cx="7" cy="18" rx="3.2" ry="2.5" fill="#cdb8ef" ${S(2)}/><ellipse cx="17" cy="15.5" rx="3.2" ry="2.5" fill="#cdb8ef" ${S(2)}/>`,
  };
  const COLOURS = [
    { id: "rose", name: "Rosy", c: "#ff7f9c" }, { id: "red", name: "Cherry", c: "#e8545e" }, { id: "sky", name: "Sky", c: "#8cc4f0" },
    { id: "mint", name: "Mint", c: "#7fd4a4" }, { id: "butter", name: "Butter", c: "#f5c84f" }, { id: "lilac", name: "Lilac", c: "#b79be8" },
  ];
  const STYLES = [{ id: "none", name: "None" }, { id: "tie", name: "Bow Tie" }, { id: "bow", name: "Head Bow" }];

  // ---------- the hamster's bow, in Hamster Tubes' art units (viewBox -1 -2 62 46; it faces right) ----------
  // tie: a bow tie on its front, under the chin; bow: a little bow on its head, just before the ears
  const BOWAT = { tie: [46.5, 33, -8], bow: [29.5, 9.2, -6] };
  function bowShape(style, c, sf) {
    const s = `stroke="${INK}" stroke-width="${sf}" stroke-linejoin="round" stroke-linecap="round"`;
    if (style === "tie") return `<path d="M0,0 L-6,-3.6 C-7.4,-1.4 -7.4,1.4 -6,3.6 Z M0,0 L6,-3.6 C7.4,-1.4 7.4,1.4 6,3.6 Z" fill="${c}" ${s}/><rect x="-1.8" y="-2" width="3.6" height="4" rx="1.4" fill="${c}" ${s}/>`;
    if (style === "bow") return `<path d="M0,0 C-3,-4.6 -7,-4 -6.6,-1 C-6.3,1.6 -3,2 0,0 Z M0,0 C3,-4.6 7,-4 6.6,-1 C6.3,1.6 3,2 0,0 Z" fill="${c}" ${s}/><circle r="1.7" fill="${c}" ${s}/>`;
    return "";
  }
  const colourOf = (id) => (COLOURS.find((x) => x.id === id) || COLOURS[0]).c;
  // the head bow sits on the top of the head behind the eye; the hamster who already wears a bow there (Bow, k 3)
  // gets it further forward, by its ear
  function bowArt(style, col, sf = 1.6, k) {
    let at = BOWAT[style]; if (!at) return "";
    if (style === "bow" && k === 3) at = [41.5, 10.4, 14];
    return `<g transform="translate(${at[0]} ${at[1]}) rotate(${at[2]})">${bowShape(style, colourOf(col), sf)}</g>`;
  }
  // the whole hamster as an SVG string, its feet at (x, y), w wide. o: its HAMSTERS option. st: { munch, happy, fluffy, bow, col }
  function hamsterArt(o, x, y, w, st = {}) {
    const A = window.ART && typeof window.ART.hamster === "function" ? window.ART : null;
    if (!A || !o) return "";
    const h = w * 46 / 62, sf = +Math.max(.9, (w >= 60 ? 2.5 : 1.75) * 62 / w).toFixed(2);
    let svg = A.hamster(w, !!st.munch, o.k);
    if (st.happy) svg = svg.replace(/<g class="ey">[\s\S]*?<\/g>/, `<g class="ey"><path d="M43.8,21.4 Q46,18.2 48.2,21.4" fill="none" stroke="${INK}" stroke-width="${sf}" stroke-linecap="round"/></g>`);
    let add = bowArt(st.bow, st.col, sf, o.k);
    // fresh from the bath: soft tufts of fur stand up on its back and head
    if (st.fluffy) add = [[12, 15.5, -48], [19.5, 11.4, -26], [28, 9.6, -4], [36.5, 10.2, 14], [7.6, 22, -70]].map(([tx, ty, r]) =>
      `<path d="M${tx - 2.8},${ty + 1.2} C${tx - 2.6},${ty - 2.8} ${tx - .7},${ty - 3.6} ${tx},${ty - 1.2} C${tx + .7},${ty - 3.6} ${tx + 2.6},${ty - 2.8} ${tx + 2.8},${ty + 1.2}" transform="rotate(${r} ${tx} ${ty})" fill="none" stroke="${INK}" stroke-width="${(sf * .8).toFixed(2)}" stroke-linecap="round" opacity=".6"/>`).join("") + add;
    svg = svg.replace(/<\/svg>$/, add + "</svg>");
    return svg.replace(/<svg class="ham" viewBox="-1 -2 62 46"/, `<svg x="${x - w / 2}" y="${y - h * .9}" width="${w}" height="${h}" viewBox="-1 -2 62 46" overflow="visible"`);
  }

  // ---------- the hamster's corner (viewBox 0 0 390 470) ----------
  function stage() {
    const A = window.ART || {};
    let s = `<rect x="0" y="-260" width="390" height="730" fill="#fff1d6"/>`;
    // the wall: Hamster Tubes' own seed wallpaper, softly
    const wp = typeof A.wallpaper === "function" ? (A.wallpaper().match(/^url\("(.*)"\)$/) || [])[1] : null;
    if (wp) s += `<defs><pattern id="${NS}wp" width="160" height="160" patternUnits="userSpaceOnUse"><image href="${wp}" width="160" height="160" opacity=".5"/></pattern></defs><rect x="0" y="-260" width="390" height="582" fill="url(#${NS}wp)"/>`;
    // the disco lights live on the wall (they only come out for a dance surprise)
    s += `<g id="${NS}lights"></g>`;
    // the play tube from the house up out of sight
    const tube = "M60,282 V250 C60,180 104,160 104,100 V-270";
    s += `<path d="${tube}" fill="none" stroke="${INK}" stroke-width="33" stroke-linecap="round"/><path d="${tube}" fill="none" stroke="#bfe6f5" stroke-width="27" stroke-linecap="round"/>` +
      `<path d="M52,226 C54,186 84,166 92,124" fill="none" stroke="#fffdf8" stroke-width="5" stroke-linecap="round" opacity=".85"/>` +
      [[63, 212], [100, 132], [104, 50]].map(([x, y]) => `<path d="M${x - 15},${y} H${x + 15}" stroke="${INK}" stroke-width="2" opacity=".35"/>`).join("");
    // the wheel on its stand
    s += `<path d="M298,322 L320,248 L342,322" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M298,322 L320,248 L342,322" fill="none" stroke="#ffe08a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<g id="${NS}wheel"><circle cx="320" cy="248" r="58" fill="#fffdf8" ${S(3)}/><circle cx="320" cy="248" r="49" fill="none" stroke="#ffc2cf" stroke-width="7"/><circle cx="320" cy="248" r="49" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".4"/>` +
      [0, 45, 90, 135].map((a) => { const c = Math.cos(a * Math.PI / 180) * 45, n = Math.sin(a * Math.PI / 180) * 45; return `<path d="M${(320 + c).toFixed(1)},${(248 + n).toFixed(1)} L${(320 - c).toFixed(1)},${(248 - n).toFixed(1)}" stroke="#d9c7ae" stroke-width="3.4" stroke-linecap="round"/>`; }).join("") +
      `<circle cx="320" cy="248" r="7" fill="#ffe08a" ${S(2.4)}/></g>`;
    // the water bottle on the bars, top right
    s += `<path d="M350,58 C350,40 368,36 368,26 M376,58 C376,46 384,42 384,34" fill="none" ${S(3)}/><rect x="342" y="50" width="40" height="86" rx="14" fill="#e6f2fd" ${S(2.6)}/><path d="M344,92 H380 V122 C380,130 374,134 362,134 C350,134 344,130 344,122Z" fill="#9fcdf2"/>` +
      `<rect x="342" y="50" width="40" height="86" rx="14" fill="none" ${S(2.6)}/><path d="M353,62 V82" stroke="#fffdf8" stroke-width="4.5" stroke-linecap="round"/><rect x="355" y="134" width="14" height="9" rx="2" fill="#e8dccb" ${S(2)}/>` +
      `<path d="M362,143 L359,174" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M362,143 L359,174" stroke="#e8eef6" stroke-width="2.4" stroke-linecap="round"/>`;
    // the floor: wood shavings (big soft curls, never tiny dots), then the cage's mint tray at the front
    s += `<path d="M0,322 H390 V470 H0Z" fill="#f7deb0"/><path d="M0,322 H390" ${S(3)}/>`;
    const curls = [[24, 340, 0], [66, 354, 40], [140, 336, -20], [176, 398, 70], [228, 334, 10], [262, 352, -40], [312, 340, 30], [356, 352, -10], [34, 386, 60], [96, 392, -30], [288, 392, 20], [346, 390, 80], [130, 404, -50], [236, 404, 10]];
    // each shaving a flat curled chip (a filled crescent), so they read as wood, never as little worms
    s += curls.map(([x, y, r], i) => `<path d="M${x - 13},${y + 3} C${x - 9},${y - 9} ${x + 9},${y - 9} ${x + 13},${y + 1} C${x + 6},${y - 3} ${x - 5},${y - 3} ${x - 13},${y + 3}Z" transform="rotate(${r} ${x} ${y}) translate(${x} ${y}) scale(1.45) translate(${-x} ${-y})" fill="${i % 3 ? "#e3b877" : "#cf9d58"}"/>` +
      `<path d="M${x - 9},${y - 1} C${x - 4},${y - 6} ${x + 4},${y - 6} ${x + 8},${y - 3}" transform="rotate(${r} ${x} ${y}) translate(${x} ${y}) scale(1.45) translate(${-x} ${-y})" fill="none" stroke="#fbe7c2" stroke-width="1.6" stroke-linecap="round"/>`).join("");
    // the cage's tray: its front lip, a rounded mint rim with a soft shadow along the shavings above it
    s += `<path d="M-4,414 H394 V422 H-4Z" fill="#c9a874" opacity=".45"/>` +
      `<rect x="-6" y="420" width="402" height="60" rx="14" fill="#9fdcb4" ${S(3)}/><path d="M8,430 H382" stroke="#d2f1dd" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M-6,452 H396" stroke="#7fc79a" stroke-width="3"/>`;
    // Hamster Tubes' own little house, bottom left (the tube comes out of its roof)
    if (typeof A.house === "function") s += `<g transform="translate(62 334) scale(3) translate(-20 -32.5)">${A.house(A.HOUSES[0], true, 120).replace(/<g class="hm">[\s\S]*?<\/g>/, "")}</g>`;
    // the cushion it sits on, middle
    s += `<ellipse cx="205" cy="366" rx="100" ry="25" fill="#ff9fb3" ${S(3)}/><path d="M120,360 C160,350 250,350 290,360" fill="none" stroke="#ffc2cf" stroke-width="5" stroke-linecap="round"/>` +
      [[107, 366], [303, 366]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#ffe08a" ${S(2.4)}/>`).join("");
    // the disco ball comes down here; then the hamster; then what happens in front of it
    s += `<g id="${NS}disco"></g><g id="${NS}back"></g><g id="${NS}ham"><g id="${NS}pose"></g></g><g id="${NS}front"></g>`;
    // the cage: just a few wire bars at each side, in front (the middle stays open so we can see in), on the tray
    [6, 22, 368, 384].forEach((x) => { s += `<path d="M${x},-270 V424" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/><path d="M${x},-270 V424" stroke="#e6dccf" stroke-width="3" stroke-linecap="round"/>`; });
    s += `<g id="${NS}think"></g>`;
    return s;
  }

  const CSS = `
.${NS}-stage { flex: 1; min-height: 0; overflow: hidden; display: flex; justify-content: center; align-items: center; }
.${NS}-stage svg { display: block; flex: none; border: 3px solid ${INK}; border-radius: 22px; background: #fff1d6; user-select: none; -webkit-user-select: none; touch-action: none; }
.${NS}-side { display: flex; flex-direction: column; gap: 8px; }
.${NS}-tray { display: flex; gap: 8px; overflow-x: auto; padding: 2px 2px 5px; scrollbar-width: none; align-items: center; }
.${NS}-tray::-webkit-scrollbar { display: none; }
.${NS}-tray button { flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; width: 70px; height: 64px; padding: 3px 4px;
  border-radius: 16px; background: var(--cream); border: 2.5px solid ${INK}; box-shadow: 0 3px 0 ${INK}; font-size: 10.5px; font-weight: 900; line-height: 1.05; cursor: pointer; text-align: center; }
.${NS}-tray button.on { background: var(--yel); }
.${NS}-tray button svg { width: 32px; height: 32px; display: block; flex: none; }
.${NS}-tray .${NS}-sw { width: 44px; height: 44px; border-radius: 50%; padding: 0; }
.${NS}-tray .${NS}-sw.on { background: var(--yel); }
.${NS}-tray .${NS}-sw span { display: block; width: 26px; height: 26px; border-radius: 50%; border: 2.5px solid ${INK}; }
.${NS}-tray .${NS}-gap { flex: none; width: 3px; height: 44px; background: #e3cfb0; border-radius: 2px; }
.${NS}-bar { display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px; }
.${NS}-bar button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; height: 62px; border-radius: 18px; background: var(--cream);
  border: 2.5px solid ${INK}; box-shadow: 0 3px 0 ${INK}; font-size: 13px; font-weight: 900; cursor: pointer; padding: 0; }
.${NS}-bar button svg { width: 30px; height: 30px; display: block; }
.${NS}-bar button.on { background: var(--yel); }
.${NS}-bar button:active, .${NS}-tray button:active { transform: translateY(3px); box-shadow: none; }
@media (orientation: landscape) and (max-height: 540px) {
  .rm-act { flex-direction: row; }
  .${NS}-side { width: 320px; flex: none; justify-content: flex-end; }
  .${NS}-tray { flex-wrap: wrap; overflow: visible; }
  .${NS}-tray button { width: 62px; height: 56px; } .${NS}-tray .${NS}-sw { width: 40px; height: 40px; } .${NS}-tray .${NS}-gap { display: none; }
  .${NS}-bar { grid-template-columns: repeat(5, 1fr); } .${NS}-bar button { height: 58px; font-size: 12px; }
}
/* the moves; every one ends where it started, so with less motion each action simply shows its happy result */
.${NS}-m, #${NS}pose, #${NS}ham, #${NS}wheel { transform-box: fill-box; transform-origin: 50% 50%; }
#${NS}pose { transform-origin: 50% 100%; }
.${NS}-lean { animation: ${NS}-lean 1.6s ease-in-out both; }
@keyframes ${NS}-lean { 0% { transform: none; } 25%, 70% { transform: rotate(-5deg) translate(-4px, 2px) scale(1.02, .98); } 100% { transform: none; } }
.${NS}-float { animation: ${NS}-float 1.8s ease-out both; }
@keyframes ${NS}-float { 0% { opacity: 0; transform: translate(0, 10px) scale(.6); } 15% { opacity: 1; transform: none; } 80% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx, 0), -70px); } }
.${NS}-drop { animation: ${NS}-drop .7s cubic-bezier(.3,.1,.5,1.3) both; }
@keyframes ${NS}-drop { from { transform: translate(0, -660px); } to { transform: none; } }
.${NS}-chew .ck { transform-box: fill-box; transform-origin: 50% 50%; animation: ${NS}-chew .26s ease-in-out infinite alternate; }
@keyframes ${NS}-chew { from { transform: none; } to { transform: scale(1.25, 1.12); } }
.${NS}-pop { transform-origin: 0% 100%; animation: ${NS}-pop .35s ease-out both; }
@keyframes ${NS}-pop { from { transform: scale(.4); opacity: 0; } to { transform: none; opacity: 1; } }
.${NS}-cupin { animation: ${NS}-cupin .6s ease-out both; }
@keyframes ${NS}-cupin { from { transform: translate(0, 240px); } to { transform: none; } }
.${NS}-cupout { animation: ${NS}-cupout .6s ease-in both; }
@keyframes ${NS}-cupout { from { transform: none; } to { transform: translate(0, 260px); } }
.${NS}-hopin { animation: ${NS}-hopin .7s ease-in-out both; }
@keyframes ${NS}-hopin { 0% { transform: none; } 45% { transform: translate(0, -60px); } 100% { transform: translate(0, 12px); } }
.${NS}-inbath { transform: translate(0, 12px); }
.${NS}-hopout { animation: ${NS}-hopout .7s ease-in-out both; }
@keyframes ${NS}-hopout { 0% { transform: translate(0, 12px); } 50% { transform: translate(0, -50px); } 100% { transform: none; } }
.${NS}-bob { animation: ${NS}-bob 2.2s ease-in-out infinite alternate; }
@keyframes ${NS}-bob { from { transform: translate(0, 4px); } to { transform: translate(var(--dx, 0), -16px); } }
.${NS}-scrub { animation: ${NS}-scrub .5s ease-in-out infinite alternate; }
@keyframes ${NS}-scrub { from { transform: translate(-24px, 0) rotate(-8deg); } to { transform: translate(24px, -6px) rotate(8deg); } }
.${NS}-shake { animation: ${NS}-shake .9s ease-in-out both; }
@keyframes ${NS}-shake { 0%, 100% { transform: none; } 12%, 37%, 62% { transform: rotate(-7deg); } 25%, 50%, 75% { transform: rotate(7deg); } 87% { transform: rotate(-3deg); } }
.${NS}-fly { animation: ${NS}-fly .8s ease-out both; }
@keyframes ${NS}-fly { 0% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)); } }
.${NS}-towel { animation: ${NS}-towel .5s ease-out both; }
@keyframes ${NS}-towel { from { transform: translate(0, -620px); } to { transform: none; } }
.${NS}-towelrub { animation: ${NS}-towelrub .4s ease-in-out .5s 4 alternate; }
@keyframes ${NS}-towelrub { from { transform: translate(-7px, 0); } to { transform: translate(7px, 0); } }
.${NS}-puff { animation: ${NS}-puff 2.4s ease-in-out both; }
@keyframes ${NS}-puff { 0% { transform: none; } 15%, 75% { transform: scale(1.08, 1.06); } 100% { transform: none; } }
.${NS}-dance { transform-origin: 50% 62% !important; animation: ${NS}-dance 4.2s ease-in-out both; }
@keyframes ${NS}-dance {
  0% { transform: none; } 8% { transform: translate(0, -40px); } 14% { transform: none; } 20% { transform: translate(0, -30px) rotate(-6deg); } 26% { transform: none; }
  32% { transform: rotate(-10deg); } 38% { transform: rotate(10deg); } 44% { transform: rotate(-10deg); } 50% { transform: rotate(10deg); } 54% { transform: none; }
  58% { transform: translate(0, -46px) rotate(0deg); } 72% { transform: translate(0, -46px) rotate(360deg); } 80% { transform: rotate(360deg); }
  86% { transform: translate(0, -24px) rotate(360deg); } 92%, 100% { transform: rotate(360deg); } }
.${NS}-spin { animation: ${NS}-spin 4.2s ease-in-out both; }
@keyframes ${NS}-spin { from { transform: none; } to { transform: rotate(720deg); } }
.${NS}-ballin { animation: ${NS}-ballin 1.1s cubic-bezier(.3,.1,.4,1.2) both; }
@keyframes ${NS}-ballin { from { transform: translate(0, -520px); } to { transform: none; } }
.${NS}-ballout { animation: ${NS}-ballout .9s ease-in both; }
@keyframes ${NS}-ballout { from { transform: none; } to { transform: translate(0, -530px); } }
.${NS}-sway { transform-origin: 50% 0 !important; animation: ${NS}-sway 2.2s ease-in-out infinite alternate; }
@keyframes ${NS}-sway { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
.${NS}-drift { animation: ${NS}-drift var(--t, 6s) ease-in-out infinite alternate; }
@keyframes ${NS}-drift { from { transform: none; } to { transform: translate(var(--dx), var(--dy)); } }
.${NS}-fadein { animation: ${NS}-fadein 1s ease-out both; }
@keyframes ${NS}-fadein { from { opacity: 0; } to { opacity: 1; } }
`;

  // ---------- the visit ----------
  function open(host, o) {
    const el = host.el, reduced = host.reduced, snd = host.sound, name = o.name;
    if (!document.getElementById(`${NS}-css`)) { const st = document.createElement("style"); st.id = `${NS}-css`; st.textContent = CSS; document.head.appendChild(st); }
    el.innerHTML = `<div class="${NS}-stage"><svg viewBox="0 0 390 470" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${name} in the hamster corner">${stage()}</svg></div>` +
      `<div class="${NS}-side"><div class="${NS}-tray" hidden></div><div class="${NS}-bar" role="group" aria-label="Things to do with ${name}">` +
      [["pet", "Pet"], ["snack", "Snack"], ["bow", "Bow"], ["bath", "Bath"], ["dance", "Dance"]].map(([id, t]) => `<button type="button" data-do="${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[id]}</svg>${t}</button>`).join("") + `</div></div>`;
    const $ = (id) => el.querySelector("#" + NS + id), tray = el.querySelector(`.${NS}-tray`);
    const st = { munch: false, happy: false, fluffy: false };
    const bowOf = () => ({ bow: host.pick("hambow").id, col: host.pick("hambowc").id });
    let timers = [], busy = null, dances = 0, discoSeen = false;
    const later = (ms, fn) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
    const setCls = (node, c) => { if (node) node.setAttribute("class", c || ""); };
    const replay = (node, c) => { if (!node || reduced) return; node.setAttribute("class", ""); node.getBoundingClientRect(); node.setAttribute("class", c); };
    const mk = (html) => { const g = document.createElementNS(SVGNS, "g"); g.innerHTML = html; return g; };
    const m = (c) => `${NS}-m${reduced || !c ? "" : ` ${NS}-${c}`}`;
    function drawHam() {
      $("pose").innerHTML = hamsterArt(o, 205, 362, 236, Object.assign({}, st, bowOf()));
      $("ham").classList.toggle(`${NS}-chew`, !!st.munch && !reduced);
    }
    // stop whatever was going on: every layer back to rest
    function settle() {
      timers.forEach(clearTimeout); timers = []; busy = null;
      ["back", "front", "think", "disco", "lights"].forEach((k) => { $(k).innerHTML = ""; });
      setCls($("ham"), ""); setCls($("pose"), ""); setCls($("wheel"), "");
      st.munch = st.happy = st.fluffy = false; drawHam();
    }
    const heart = (x, y, k = 1, c = "#ff7f9c") => `<path d="M${x},${y + 9 * k} C${x - 14 * k},${y - 1 * k} ${x - 9 * k},${y - 14 * k} ${x},${y - 6 * k} C${x + 9 * k},${y - 14 * k} ${x + 14 * k},${y - 1 * k} ${x},${y + 9 * k}Z" fill="${c}" ${S(2.4)}/>`;
    const note = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M5,8 V-14 L15,-17 V4" fill="none" ${S(2.6)}/><ellipse cx="0" cy="8" rx="6" ry="4.6" fill="${c}" ${S(2.4)}/><ellipse cx="10" cy="4" rx="6" ry="4.6" fill="${c}" ${S(2.4)}/></g>`;
    // things that float up and away (with less motion they simply show, then go)
    const floaters = (items, gap = 260, stay = 1900) => items.forEach((svg, i) => later(i * gap, () => {
      const g = mk(svg); g.setAttribute("class", m("float")); g.style.setProperty("--dx", (i % 2 ? 14 : -14) + "px");
      $("front").appendChild(g); later(stay, () => g.remove());
    }));
    // a thought bubble over its head
    function think(inner, ms = 2600) {
      $("think").innerHTML = `<g class="${m("pop")}"><circle cx="262" cy="224" r="6" fill="#fffdf8" ${S(2.4)}/><circle cx="276" cy="206" r="9" fill="#fffdf8" ${S(2.4)}/>` +
        `<path d="M276,178 C258,178 258,154 272,150 C272,130 298,124 308,136 C318,122 344,128 344,146 C362,148 362,174 346,178 C344,192 314,196 306,186 C296,196 276,192 276,178Z" fill="#fffdf8" ${S(2.6)}/>` +
        `<g transform="translate(310 162)">${inner}</g></g>`;
      later(ms, () => { $("think").innerHTML = ""; });
    }
    const talk = (lines, stay = 2200) => host.say($("pose"), lines, { stay });

    // 1. pet: it leans into your hand with happy closed eyes, and hearts float up
    function pet() {
      host.buzz("light"); settle(); busy = "pet"; st.happy = true; drawHam();
      replay($("pose"), `${NS}-lean`);
      floaters([heart(258, 214, 1.4), heart(170, 200, 1.1, "#ff9fb3"), heart(224, 160, 1.25)]);
      if (snd) { snd.tone(1320, 0, .09, { vol: .2 }); snd.tone(1760, .11, .12, { vol: .18 }); snd.tone(990, .5, .3, { type: "sine", vol: .14, slide: 1180 }); }
      later(1800, () => { st.happy = false; drawHam(); think(heart(0, 0, 1.15), 1800); busy = null; });
    }
    // 2. a snack: it drops in front of its nose, it munches with puffed cheeks, then thinks of it happily
    function feed(id) {
      host.buzz("light"); settle(); busy = "snack"; const sn = SNACKS.find((x) => x.id === id) || SNACKS[0];
      const g = mk(`<g transform="translate(316 346)"><g class="${m("drop")}"><g id="${NS}bite">${snack(sn.id, 1.25)}</g></g></g>`);
      $("front").appendChild(g);
      if (snd) snd.tone(880, 0, .1, { vol: .14, slide: 660 });
      later(reduced ? 250 : 750, () => {
        st.munch = true; drawHam();
        [0, 1, 2].forEach((i) => later(i * 520, () => {
          const b = $("bite"); if (b) b.setAttribute("transform", `scale(${(1 - (i + 1) * .3).toFixed(2)})`);
          if (snd) snd.hush(0, .09, { freq: 3200, vol: .16 });
        }));
        later(1650, () => {
          g.remove(); st.munch = false; st.happy = true; drawHam();
          think(`<g transform="translate(-15 0)">${heart(0, 0, .8)}</g><g transform="translate(17 0)">${snack(sn.id, .75)}</g>`, 2600);
          talk([sn.line], 2400);
          host.buzz("medium"); if (snd) { snd.tone(1046, 0, .14, { vol: .16 }); snd.tone(1318, .12, .2, { vol: .14 }); }
          later(2600, () => { st.happy = false; drawHam(); busy = null; });
        });
      });
    }
    // 3. the bow: a style and a colour, saved as the room's hidden picks (it shows in the room too)
    function setBow(style, col) {
      if (style) host.setPick("hambow", style);
      if (col) { host.setPick("hambowc", col); if (bowOf().bow === "none") host.setPick("hambow", "tie"); }
      host.buzz("light"); if (busy) settle();
      st.happy = true; drawHam(); replay($("pose"), `${NS}-puff`);
      later(1200, () => { st.happy = false; drawHam(); });
      if (snd) { snd.tone(1568, 0, .1, { vol: .14 }); snd.tone(2093, .09, .14, { vol: .1 }); }
      showTray("bow");
    }
    // 4. a bath in a big teacup: in it hops, bubbles and a gentle scrub, out again, a shake, a towel, fluffy fur
    function bath() {
      host.buzz("light"); settle(); busy = "bath";
      const cupBack = `<g class="${m("cupin")}"><ellipse cx="205" cy="302" rx="112" ry="20" fill="#9fcdf2" ${S(3)}/><path d="M118,300 C150,292 260,292 292,300" fill="none" stroke="#cfe3ff" stroke-width="5" stroke-linecap="round"/></g>`;
      const bubbles = [[122, 298, 13], [154, 288, 10], [266, 292, 12], [292, 302, 9], [200, 284, 9], [238, 282, 11]].map(([x, y, r], i) =>
        `<g class="${m("bob")}" style="--dx:${i % 2 ? 6 : -6}px;animation-delay:${(i * .25).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="${r}" fill="#fffdf8" ${S(2.2)}/><path d="M${x - r * .5},${y - r * .1} A${r * .5},${r * .5} 0 0 1 ${x - r * .05},${y - r * .5}" fill="none" stroke="#9fcdf2" stroke-width="2" stroke-linecap="round"/></g>`).join("");
      const roses = [134, 205, 276].map((x, i) => { const y = 362 + (i === 1 ? 14 : 0); return `<circle cx="${x}" cy="${y}" r="11" fill="#ff9fb3" ${S(2)}/><path d="M${x - 4},${y - 1} C${x - 2},${y - 6} ${x + 5},${y - 4} ${x + 3},${y + 2}" fill="none" stroke="#ff7f9c" stroke-width="2.2" stroke-linecap="round"/><path d="M${x + 10},${y + 4} C${x + 18},${y + 2} ${x + 20},${y + 8} ${x + 14},${y + 11} C${x + 12},${y + 8} ${x + 11},${y + 6} ${x + 10},${y + 4}Z" fill="#9bd583" ${S(1.6)}/>`; }).join("");
      const cupFront = `<g class="${m("cupin")}"><path d="M306,320 C346,318 348,364 304,366" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M306,320 C346,318 348,364 304,366" fill="none" stroke="#fffdf8" stroke-width="7" stroke-linecap="round"/>` +
        `<ellipse cx="205" cy="424" rx="138" ry="15" fill="#cfe3ff" ${S(3)}/>` +
        `<path d="M93,302 C93,390 145,420 205,420 C265,420 317,390 317,302 C290,316 120,316 93,302Z" fill="#fffdf8" ${S(3)}/>` + roses +
        `<path d="M110,330 C114,370 140,396 170,404" fill="none" stroke="#e6f2fd" stroke-width="6" stroke-linecap="round"/><g>${bubbles}</g></g>`;
      $("back").innerHTML = cupBack; $("front").innerHTML = cupFront;
      if (snd) snd.hush(0, .35, { freq: 900, vol: .2 });
      later(reduced ? 150 : 600, () => {
        if (reduced) setCls($("ham"), `${NS}-inbath`); else replay($("ham"), `${NS}-hopin`);
        later(reduced ? 50 : 700, () => {
          setCls($("ham"), `${NS}-inbath`); st.happy = true; drawHam();
          if (snd) snd.hush(0, .45, { freq: 700, vol: .22 });
          const sp = mk(`<g transform="translate(176 268)"><g class="${m("scrub")}"><rect x="-24" y="-16" width="48" height="32" rx="12" fill="#ffe08a" ${S(2.6)}/><circle cx="-8" cy="-3" r="4" fill="#f5bf4f"/><circle cx="9" cy="4" r="3.2" fill="#f5bf4f"/></g></g>`);
          $("front").appendChild(sp);
          if (!reduced) [0, 1, 2, 3].forEach((i) => later(i * 520, () => { if (snd) { snd.hush(0, .22, { freq: 2400, vol: .12 }); snd.tone(1400 + i * 120, .1, .08, { type: "sine", vol: .08, slide: 1900 }); } }));
          talk(["Bubbles!", "Scrub-a-dub!", "Ooh, warm!"], 1800);
          later(reduced ? 1600 : 2300, () => {
            sp.remove();
            if (!reduced) { replay($("ham"), `${NS}-hopout`); el.querySelectorAll(`.${NS}-cupin`).forEach((n) => n.setAttribute("class", `${NS}-m ${NS}-cupout`)); }
            later(reduced ? 0 : 700, () => {
              $("front").innerHTML = ""; $("back").innerHTML = ""; setCls($("ham"), "");
              // a shake-off, with drops flying
              replay($("pose"), `${NS}-shake`);
              if (snd) snd.hush(0, .7, { freq: 1500, vol: .14, q: 2 });
              $("front").innerHTML = [[-90, -40], [-60, -86], [0, -104], [62, -84], [96, -38], [-110, 6], [112, 10]].map(([dx, dy]) =>
                `<g class="${m("fly")}" style="--dx:${dx}px;--dy:${dy}px"><path d="M${205 + dx * .45},${290 + dy * .35} c-6,9 -6,15 0,15 c6,0 6,-6 0,-15Z" fill="#9fcdf2" ${S(2)}/></g>`).join("");
              later(reduced ? 700 : 950, () => {
                // the towel: it drops on, a little rub, then off again
                $("front").innerHTML = `<g class="${m("towel")}"><g class="${m("towelrub")}">` +
                  `<path d="M104,330 C100,256 146,208 210,208 C270,208 312,250 312,306 C312,322 302,336 290,336 C288,304 262,276 210,276 C160,276 134,304 130,336 C116,336 106,340 104,330Z" fill="#ffc2cf" ${S(3)}/>` +
                  `<path d="M122,306 C134,264 168,240 210,240 C248,240 280,260 294,296" fill="none" stroke="#fffdf8" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 12"/></g></g>`;
                if (snd) snd.hush(0, .5, { freq: 1100, vol: .12 });
                later(reduced ? 1000 : 2000, () => {
                  $("front").innerHTML = ""; st.fluffy = true; st.happy = true; drawHam();
                  replay($("pose"), `${NS}-puff`);
                  host.buzz("success");
                  talk(["So fluffy!", "Squeaky clean!", "Fresh as a daisy!"], 2400);
                  if (snd) snd.notes([[1046, 0, .5], [1318, .5, .5], [1568, 1, 1]], 180, { vol: .14 });
                  later(2800, () => { st.fluffy = false; st.happy = false; drawHam(); busy = null; });
                });
              });
            });
          });
        });
      });
    }
    // 5. dance: hops, a wiggle and a spin to a happy little tune. Sometimes, a surprise: a disco ball lowers on a
    // string and soft flat lights drift slowly over the walls (never flashing), and the tune goes on a little longer
    const TUNE = [[784, 0, 1], [988, 1, 1], [1175, 2, 1], [988, 3, 1], [1046, 4, 1.5], [880, 5.5, .5], [988, 6, 1], [784, 7, 1],
      [784, 8, 1], [988, 9, 1], [1175, 10, 1], [1318, 11, 1], [1175, 12, 1], [1046, 13, 1], [1568, 14, 2]];
    const BASS = [[196, 0, 2], [247, 2, 2], [262, 4, 2], [196, 6, 2], [196, 8, 2], [247, 10, 2], [294, 12, 2], [392, 14, 2]];
    function dance(force) {
      host.buzz("medium"); settle(); busy = "dance"; dances++;
      // the surprise: never the first dance; by the third at the latest; then now and then
      const surprise = force === true || (!discoSeen ? dances >= 3 || (dances === 2 && Math.random() < .5) : Math.random() < .35);
      st.happy = true; drawHam();
      replay($("pose"), `${NS}-dance`); replay($("wheel"), `${NS}-spin`);
      if (snd) { snd.notes(TUNE, 230, { vol: .16 }); snd.notes(BASS, 230, { type: "sine", vol: .2 }); }
      floaters([note(258, 226, "#cdb8ef"), note(150, 210, "#ffc2cf"), note(276, 180, "#9fdcb4"), note(130, 170, "#ffe08a")], 700, reduced ? 3600 : 1900);
      let len = 4300;
      if (surprise) {
        discoSeen = true; len = 7000;
        const facets = [];
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) facets.push(`<rect x="${-26 + c * 10.6}" y="${-26 + r * 10.6}" width="9.4" height="9.4" rx="2" fill="${["#cfe3ff", "#ffc2cf", "#fff1b0", "#c8ecd7", "#ddd0f7"][(r * 2 + c) % 5]}"/>`);
        $("disco").innerHTML = `<defs><clipPath id="${NS}ballc"><circle r="27"/></clipPath></defs><g class="${m("ballin")}"><g class="${m("sway")}"><path d="M205,-270 V56" ${S(2.6)}/>` +
          `<rect x="197" y="52" width="16" height="9" rx="2" fill="#e0b04a" ${S(2.2)}/><g transform="translate(205 90)"><circle r="30" fill="#e8eef6"/><g clip-path="url(#${NS}ballc)">${facets.join("")}</g><circle r="30" fill="none" ${S(3)}/>` +
          `<path d="M-15,-17 A22,22 0 0 1 3,-24" fill="none" stroke="#fffdf8" stroke-width="4.5" stroke-linecap="round"/></g></g></g>`;
        if (snd) { snd.tone(2093, 0, .25, { type: "sine", vol: .12 }); snd.tone(2637, .15, .3, { type: "sine", vol: .1 }); }
        // the lights: big flat soft diamonds on the wall, drifting slowly (left out with less motion)
        if (!reduced) later(900, () => {
          $("lights").innerHTML = `<g class="${NS}-fadein">` + [[40, 60], [118, 150], [176, 36], [262, 140], [300, 40], [52, 232], [156, 272], [244, 226], [196, 196], [36, 150]].map(([x, y], i) =>
            `<g class="${NS}-m ${NS}-drift" style="--dx:${(i % 2 ? 1 : -1) * (30 + (i * 7) % 30)}px;--dy:${(i % 3 - 1) * 22}px;--t:${5 + (i % 4)}s"><path d="M${x},${y - 14} L${x + 12},${y} L${x},${y + 14} L${x - 12},${y}Z" fill="${["#ffc2cf", "#cfe3ff", "#fff1b0", "#c8ecd7", "#ddd0f7"][i % 5]}"/></g>`).join("") + `</g>`;
        });
        later(4300, () => { replay($("pose"), `${NS}-dance`); replay($("wheel"), `${NS}-spin`);
          if (snd) { snd.notes([[1175, 0, 1], [1318, 1, 1], [1568, 2, 1], [1318, 3, 1], [1760, 4, 1], [1568, 5, 1], [2093, 6, 2]], 230, { vol: .14 }); snd.notes([[262, 0, 2], [330, 2, 2], [392, 4, 2], [523, 6, 2]], 230, { type: "sine", vol: .18 }); } });
        later(len - 200, () => { $("lights").innerHTML = ""; const b = $("disco").querySelector(`.${NS}-ballin`); if (b) b.setAttribute("class", `${NS}-m ${NS}-ballout`); });
      }
      later(len + (surprise && !reduced ? 700 : 0), () => {
        $("disco").innerHTML = ""; setCls($("wheel"), "");
        think(note(-8, 0, "#cdb8ef"), 1800);
        talk(surprise ? ["Disco time!", "Did you see that?!", "Groovy!"] : ["Ta-da!", "Wheee!", "One more?", "I've got moves!"]);
        later(1800, () => { st.happy = false; drawHam(); busy = null; });
      });
    }

    // ---------- the buttons, and the tray above them for snacks and the bow ----------
    let trayOf = null;
    function showTray(kind) {
      trayOf = kind; tray.hidden = !kind;
      el.querySelectorAll("[data-do]").forEach((b) => b.classList.toggle("on", b.getAttribute("data-do") === kind));
      if (kind === "snack") tray.innerHTML = SNACKS.map((s) => `<button type="button" data-snack="${s.id}"><svg viewBox="-20 -20 40 40" aria-hidden="true">${snack(s.id)}</svg>${s.name}</button>`).join("");
      else if (kind === "bow") {
        const b = bowOf(), c = colourOf(b.col);
        tray.innerHTML = STYLES.map((s) => `<button type="button" data-style="${s.id}" class="${s.id === b.bow ? "on" : ""}" aria-pressed="${s.id === b.bow}"><svg viewBox="-10 -10 20 20" aria-hidden="true">` +
          (s.id === "none" ? `<path d="M-5,-5 L5,5 M5,-5 L-5,5" fill="none" stroke="#c9b9a6" stroke-width="2.4" stroke-linecap="round"/>` : `<g transform="scale(1.25)">${bowShape(s.id, c, 1.3)}</g>`) + `</svg>${s.name}</button>`).join("") +
          `<span class="${NS}-gap" aria-hidden="true"></span>` +
          COLOURS.map((x) => `<button type="button" class="${NS}-sw${x.id === b.col ? " on" : ""}" data-col="${x.id}" aria-label="${x.name}" aria-pressed="${x.id === b.col}"><span style="background:${x.c}"></span></button>`).join("");
      } else tray.innerHTML = "";
    }
    el.querySelector(`.${NS}-bar`).addEventListener("click", (e) => {
      const b = e.target.closest("[data-do]"); if (!b) return; const d = b.getAttribute("data-do");
      if (d === "snack" || d === "bow") { showTray(trayOf === d ? null : d); return; }
      showTray(null);
      ({ pet, bath, dance })[d]();
    });
    tray.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.snack) feed(b.dataset.snack);
      else if (b.dataset.style) setBow(b.dataset.style, null);
      else if (b.dataset.col) setBow(null, b.dataset.col);
    });
    // stroking or tapping the hamster itself pets it
    let stroke = 0;
    const svg = el.querySelector(`.${NS}-stage svg`);
    svg.addEventListener("click", (e) => { if (e.target.closest(`#${NS}ham`) && !busy) pet(); });
    svg.addEventListener("pointermove", (e) => { if (e.buttons && e.target.closest(`#${NS}ham`) && !busy && (stroke += Math.abs(e.movementX) + Math.abs(e.movementY)) > 60) { stroke = 0; pet(); } });
    $("ham").style.cursor = "pointer";
    // the picture fills the space between the top bar and the buttons (the base's fit: taller on an upright phone)
    host.fit(el.querySelector(`.${NS}-stage`), svg, { w: 390, h: 470, maxH: 720 });
    drawHam();
    later(500, () => talk([`Hi! It's me, ${name}!`, "You came to visit!", "Squeak squeak! Hello!"]));
    // for the test pictures only: window.HAMSTER_VISIT.now.dance(true) shows the surprise
    window.HAMSTER_VISIT.now = { pet, feed, setBow, bath, dance, settle };
    return () => { timers.forEach(clearTimeout); timers = []; };
  }

  window.HAMSTER_VISIT = { open, hamsterArt, bowArt, COLOURS, STYLES, SNACKS };
})();
