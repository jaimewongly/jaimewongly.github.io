/* Trench Lights sea friends, group 6: the last two of the hundred (2026-12-30). With Two by Two's eleven sea friends
 * and groups 0-5's eighty-seven, these two make the aquarium's count exactly 100. Both live on the Sunlit Reef.
 * Like group 5, each friend brings its own data with its drawing (`data`: name, fact, tier, zone, size), so
 * creatures.js's LIST is not edited for them. Read docs/playbooks/sea-creatures.md first. Each drawing is art(K) in the
 * house sea style (Storybook naturalist, house/js/sea-kit.js): its own natural box [w, h], nose to the left, K's helpers
 * only, calm woodblock scales on both (they are fish), smooth fins. */
(function () {
  "use strict";
  const DEEP = window.MUSEUM_DEEP; if (!DEEP) return;
  const r2 = (v) => +(+v).toFixed(2);
  const ell = (x, y, rx, ry) => `M${r2(x - rx)},${r2(y)} A${r2(rx)},${r2(ry)} 0 1 0 ${r2(x + rx)},${r2(y)} A${r2(rx)},${r2(ry)} 0 1 0 ${r2(x - rx)},${r2(y)}Z`;
  // every fin here has perfectly smooth edges
  const S = (K) => Object.assign({}, K, { fin: (b1, b2, c, col, f) => K.fin(b1, b2, c, col, Object.assign({ dip: 0 }, f || {})) });

  // ---- the blue tang: a royal-blue oval reef fish with its black "palette" (a dark sweep from the eye to the tail that
  // loops round a blue window), a sunny yellow tail and yellow-tipped side fins, its dorsal and anal fins edged dark ----
  function bluetang(K) {
    const mini = K.mini, BL = "#4a7ad8", BLL = "#78a0e8", BW = "#5a8de8", BK = "#2c2f5a", YL = "#f4c842", YB = "#f9e08e", YR = "#b98f22", SC = "#3a68c2", HI = "#86aaec", FIN = "#4672ce", RIB = "#26407e";
    const B = K.sm([[3, 46], [8, 39], [18, 26], [34, 15.4], [56, 12.4], [76, 15.6], [92, 24.6], [102, 35], [107, 42.5], [102, 50], [92, 60], [76, 68.6], [56, 72], [34, 69.4], [18, 62], [8, 52.4]]);
    // the long dorsal and anal fins: a dark outer half (the real fish's black edge) over a blue inner band, fine rays
    const db = [[26, 20.6], [42, 15], [58, 13], [74, 15.2], [88, 21.8], [99, 31]], dt = [[28, 14], [42, 6.6], [58, 4], [74, 6.4], [89, 13.2], [103, 25.6]];
    const ab = [[42, 70.6], [58, 72], [74, 69.4], [88, 62.6], [99, 53.4]], at = [[44, 77.4], [58, 80.6], [74, 78.6], [89, 71.4], [103, 59.4]];
    // the palette: a dark sweep from the eye along the upper side to the tail, and a dark arm from the side fin up to
    // meet it, round a big bright window of blue
    const pal = "M17,31 C32,20 62,17 84,25 C95,29 102,35 108,40.5 L108,45 C99,42 91,42 84,44.4 C74,48.6 62,54.6 48,55 C38,55.2 33,52.6 31,48.6 C42,50.6 56,47.6 63,43 C55,41.4 40,40 22,41.6Z";
    const win = ell(64, 32.6, 18, 6.6);
    return `${K.fin([104, 38.4], [104, 47], [[111, 31], [117, 24], [123, 21], [125.4, 24], [122, 34], [120, 42.7], [122, 51.4], [125.4, 61.4], [123, 64.4], [117, 61.4], [111, 54.4]], YL, { band: YB, rib: YR, edge: BK, tail: 1 })}
      ${K.ridge(db, dt, BK, { band: FIN, rib: RIB })}
      ${K.ridge(ab, at, BK, { band: FIN, rib: RIB })}
      ${K.body(B, BL, `${K.F("M0,54 C30,68 70,70 110,49 V90 H0Z", BLL, .55)}${K.clip("M26,0 H112 V90 H26 C32,60 32,30 26,0Z", K.scales(28, 106, 13, 72, 3, SC, HI))}
        ${K.F(pal, BK)}${K.F(win, BW)}${K.clip(win, K.scales(48, 82, 25, 40, 3, SC, HI))}${K.P("M97,41 C100,38.6 105,38.8 107.6,40.8 C105,43 100,43.2 97,41Z", YL, 1.1 * K.m)}`)}
      ${K.fin([38, 51], [38, 56.4], [[46, 49.6], [56, 51.6], [61, 56], [56, 60.2], [45, 60]], FIN, { band: "#6f92e0", edge: YL, rib: RIB, open: 1 })}
      ${K.eye(19, 38, 3.7, "#d8e6f8", { ring: "#f4ead2" })}${K.mouth("M4.6,48.4 Q7.4,50 10.6,49.2")}${K.blush(21, 50.6, 2.8)}`;
  }

  // ---- the yellow boxfish: a little bright-yellow box of a fish (its skin is a shell of bony plates), sprinkled with
  // dark spots, a small pursed mouth, a big eye high on its head, tiny fins set far back by the round tail fan (its little side fins flutter too fast to see, so they are left out) ----
  function boxfish(K) {
    const mini = K.mini, YL = "#f4cc3a", YD = "#e2ae22", YP = "#fae38a", SP = "#3d3a4c", SC = "#d4a226", HI = "#fbe7a0", FIN = "#f6d564", BAND = "#fbe8a8", RIB = "#b8891c", LIP = "#f2a66a";
    const B = K.sm([[11, 40], [12, 27], [19, 17.6], [34, 13.6], [60, 13], [80, 15], [90, 22], [94, 34], [94, 46], [90, 58], [80, 64], [60, 66], [34, 66], [19, 62], [12, 53], [10.6, 50.4], [5.8, 49.8], [3.6, 45.6], [5.8, 41.4]]);
    // bony plates: a calm honeycomb, one step darker, fading in along the gill curve so the face stays clear
    const hr = mini ? 6.4 : 4.6, hw = hr * Math.sqrt(3); let hex = "";
    for (let row = 0, y = 10; y < 72; y += hr * 1.5, row++) for (let x = 22 + (row % 2 ? hw / 2 : 0); x < 100; x += hw) {
      const pts = [0, 1, 2, 3, 4, 5].map((k) => { const a = Math.PI / 3 * k + Math.PI / 6; return [x + hr * Math.cos(a), y + hr * Math.sin(a)]; });
      hex += `M${pts.map(K.pt).join(" L")}Z `; }
    const plates = K.clip("M38,0 C29,20 29,60 38,80 H100 V0Z", K.L(hex, SC, mini ? .9 : 1, mini ? .5 : .8));
    const spots = (mini ? [[44, 25, 1], [64, 23, .9], [82, 32, 1], [52, 42, 1.1], [72, 48, .9], [46, 56, .9], [64, 58, 1]]
      : [[44, 21, 1], [58, 19.6, .8], [72, 21, 1.1], [84, 28, .85], [50, 31, 1.15], [64, 30, .9], [77, 37, 1], [87, 45, .8], [44, 43, .85], [60, 41, 1.1], [74, 49, .9], [84, 56, 1], [48, 57, 1.05], [62, 58, .85], [73, 61, .8]]);
    const sp = spots.map(([x, y, k]) => K.C(x, y, (mini ? 2.8 : 2.3) * k, SP, .9)).join("");
    return `${K.fin([92, 35.4], [92, 44.6], [[98, 31], [104, 25], [109.4, 24.4], [112.6, 29], [114, 40], [112.6, 51], [109.4, 55.6], [104, 55], [98, 49]], FIN, { band: BAND, rib: RIB, tail: 1 })}
      ${K.fin([79, 15.2], [87, 18.4], [[80, 11], [82.4, 8], [86, 7.4], [89, 9.6], [90, 14]], FIN, { band: BAND, rib: RIB })}
      ${K.fin([79, 64.8], [87, 61.6], [[80, 69], [82.4, 72], [86, 72.6], [89, 70.4], [90, 66]], FIN, { band: BAND, rib: RIB })}
      ${K.body(B, YL, `${K.F("M0,0 H100 V24 C70,18 40,18 0,24Z", YD, .45)}${K.F("M0,56 C30,62 70,62 100,54 V80 H0Z", YP, .75)}${plates}${sp}${K.F(ell(6.8, 45.6, 3.8, 3.8), LIP)}`)}
      ${K.L("M3.4,45.6 Q6,46.6 8.6,45.6", "#b9663e", 1.4 * K.m, .95)}
      ${K.L("M36,30 C32.6,38 32.6,46 35,52", "#d4a226", 1.6 * K.m, .9)}
      ${K.eye(22, 30, 4.3, "#e6dca4")}${K.blush(24, 45, 3)}`;
  }

  // ---- data + drawings ----
  const g = 6, D = (zone, tier, size, name, fact, more) => Object.assign({ group: g, zone, tier, size, name, fact }, more || {});
  DEEP.add({
    bluetang: { data: D("reef", "common", "medium", "Blue Tang", "Bright blue with a black pattern shaped like a painter's palette. When it gets a fright it tucks itself tight into a crack in the coral."),
      box: [128, 84], art: (K) => bluetang(S(K)) },
    boxfish: { data: D("reef", "uncommon", "small", "Yellow Boxfish", "Its skin is a hard little box, so it can't bend at all. It gets about by fluttering its tiny fins, a bit like a helicopter."),
      box: [118, 80], art: (K) => boxfish(K) },
  });
})();
