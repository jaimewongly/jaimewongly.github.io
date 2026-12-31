/* Cozy Arcade town: holiday makeovers (Jaime approved the mock-ups 2026-12-30: "go bigger", "more of it").
 * By the device's own date, the town dresses up for a holiday on top of its season:
 *   halloween-light  Oct 1-24: jack-o'-lanterns by the doors, hay bales, orange and purple lights on the buildings
 *   halloween        Oct 25-31: all of that plus a twilight sky by day, a harvest moon, ghosts, bats, strings of lights
 *                    over the roads, a cauldron of sweets and a witch hat on the classic castle
 *   valentine        Feb 8-14: heart garlands, tulips, rose bushes and flower boxes, heart balloons, hearts drifting up
 *   lunar            Lunar New Year, its first day and the 6 after (the LNY table in js/letters-holidays.js): red
 *                    lanterns everywhere (lit at night, flat), tangerines; no snowman, Christmas tree or lights.
 *                    It wins over Valentine's when they overlap (2029): Valentine's just gets the days that are left.
 *   birthday         Dec 26-30, the town's birthday: bunting, a cake in the square, balloon bunches, confetti and
 *                    balloons drifting up through the sky all day; it replaces the Christmas pieces (snow stays)
 *   fools            Apr 1: sunglasses on the sun, a moustache on the blimp, joke glasses on the castle friend,
 *                    a "Snowville" sign with a snowman, a rubber duck in the sea, the windmill turning backwards
 * Each also pins a notice to the town notice board (one scroll down) while it's on.
 *
 * Flat house style: flat shapes, no gradients or blur; at night the lights and lanterns are drawn lit (a lighter fill
 * and a plain halo ring), everything else takes the season's night tint. Every piece on the ground is placed by a
 * free-spot finder (clear of every building version, sign, friend, scenery tree, road and the railway), so swaps never
 * end up under a pumpkin. Drifting hearts and balloons are at most 20 small HTML pieces over the map with CSS transform
 * animations (composited, no script loop), paused while the page is hidden, a sheet is open or the map is scrolled
 * away; reduced motion gets a few still ones instead. Outside a holiday this file does nothing at all.
 *
 * Test (changes nothing saved): ?hol=halloween|halloween-light|valentine|lunar|birthday|fools (?hol=0 off), with the
 * town's season and date moved to that holiday; ?holat=2027-02-08T21:00 runs the town at that local time instead.
 * town-season.js reads TOWN_HOLIDAY.id / .clock and calls TOWN_HOLIDAY.apply(svg, layout) after the season's look. */
(function () {
  "use strict";
  const q = new URLSearchParams(location.search);
  const DAY = 864e5, IDS = ["halloween", "halloween-light", "valentine", "lunar", "birthday", "fools"];
  const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  function lny(y) {
    const H = window.LETTERS_HOLIDAYS, e = H && H.LNY && H.LNY[y]; if (!e) return null;
    const [m, dd] = e[0].split("-").map(Number); return { day: new Date(y, m - 1, dd), animal: e[1] };
  }
  function which(d) {
    const l = lny(d.getFullYear());
    if (l) { const a = Math.round((day0(d) - l.day) / DAY); if (a >= 0 && a <= 6) return "lunar"; }
    const md = (d.getMonth() + 1) * 100 + d.getDate();
    if (md >= 208 && md <= 214) return "valentine";
    if (md === 401) return "fools";
    if (md >= 1001 && md <= 1024) return "halloween-light";
    if (md >= 1025 && md <= 1031) return "halloween";
    if (md >= 1226 && md <= 1230) return "birthday";
    return null;
  }
  // the test clock: ?holat=<ISO>, or for ?hol=<id> a day inside that holiday at this hour
  const SAMPLE = { halloween: "2027-10-28", "halloween-light": "2027-10-12", valentine: "2027-02-12", lunar: "2027-02-08", birthday: "2026-12-28", fools: "2027-04-01" };
  const real = new Date();
  let clock = null, id = null;
  const at = q.get("holat"), hq = q.get("hol");
  if (at && !isNaN(new Date(at))) clock = new Date(at);
  else if (IDS.includes(hq)) { const [y, m, dd] = SAMPLE[hq].split("-").map(Number); clock = new Date(y, m - 1, dd, real.getHours(), real.getMinutes()); }
  id = hq === "0" ? null : IDS.includes(hq) ? hq : which(clock || real);
  const town = () => { try { return (window.COZY_TOWN && window.COZY_TOWN.get()) || "Sunville"; } catch (e) { return "Sunville"; } };
  const animal = () => { const d = clock || real, l = lny(d.getFullYear()); return l ? l.animal : ""; };
  window.TOWN_HOLIDAY = { id, clock, which, apply: () => {}, dressesBuildings: !!id && id !== "fools", noChristmas: id === "lunar" || id === "birthday" };
  if (!id) return;

  const NS = "http://www.w3.org/2000/svg", INK = "#7a4e32";
  const f = (n) => (+n).toFixed(1);
  const still = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const S = `stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"`;
  const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  // ---------- the drawings (from the approved mock-ups) ----------
  function swag(x0, y0, x1, y1, n, thing, sag = 7, wire = "#6b5a4a") {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag * 2;
    let o = `<path d="M${f(x0)},${f(y0)} Q${f(cx)},${f(cy)} ${f(x1)},${f(y1)}" fill="none" stroke="${wire}" stroke-width="1.1" stroke-linecap="round"/>`;
    for (let j = 1; j <= n; j++) { const u = j / (n + 1); o += thing((1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1, j); }
    return o;
  }
  const pole = (x, y, h = 22) => `<rect x="${f(x - 1.2)}" y="${f(y - h)}" width="2.4" height="${h}" rx="1" fill="#b98a66" ${S}/><circle cx="${f(x)}" cy="${f(y - h)}" r="1.8" fill="#e8b33a" ${S}/>`;
  const heartD = (x, y, k) => `M${f(x)},${f(y + 3.2 * k)} C${f(x - 4.6 * k)},${f(y)} ${f(x - 4 * k)},${f(y - 3.6 * k)} ${f(x - 1.7 * k)},${f(y - 3.3 * k)} C${f(x - .7 * k)},${f(y - 3.2 * k)} ${f(x)},${f(y - 2.4 * k)} ${f(x)},${f(y - 1.7 * k)} C${f(x)},${f(y - 2.4 * k)} ${f(x + .7 * k)},${f(y - 3.2 * k)} ${f(x + 1.7 * k)},${f(y - 3.3 * k)} C${f(x + 4 * k)},${f(y - 3.6 * k)} ${f(x + 4.6 * k)},${f(y)} ${f(x)},${f(y + 3.2 * k)}Z`;
  const heart = (x, y, k, fill, sw = 1) => `<path d="${heartD(x, y, k)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const flag = (cols) => (x, y, i) => `<path d="M${f(x - 3.4)},${f(y - 1)} L${f(x + 3.4)},${f(y - 1)} L${f(x)},${f(y + 6)}Z" fill="${cols[i % cols.length]}" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>`;
  function balloon(x, y, c, k = 1, string = 16, shape = "round") {
    const body = shape === "heart" ? heart(x, y, k * 2.1, c, 1.2) : `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(5 * k)}" ry="${f(6.2 * k)}" fill="${c}" ${S}/>`;
    const by = shape === "heart" ? y + 6.7 * k : y + 6.2 * k;
    return `<path d="M${f(x)},${f(by)} q2,${f(string * .4)} -1,${f(string)}" fill="none" stroke="${INK}" stroke-width=".8"/>` + body +
      `<path d="M${f(x - 1.3)},${f(by + 1.4)} L${f(x)},${f(by)} L${f(x + 1.3)},${f(by + 1.4)}Z" fill="${c}" stroke="${INK}" stroke-width=".7"/>` +
      (shape === "heart" ? "" : `<ellipse cx="${f(x - 1.8 * k)}" cy="${f(y - 2.4 * k)}" rx="${f(1 * k)}" ry="${f(1.6 * k)}" fill="#fff3e0" opacity=".8"/>`);
  }
  // a bunch of balloons tied to a little weight on the ground (base x, y)
  function bunch(x, y, cols, k = 1, shape) {
    const tops = [[-6, -34], [5, -40], [-1, -46], [8, -30]].slice(0, cols.length);
    let o = "";
    tops.forEach(([dx, dy], i) => { const bx = x + dx * k, byy = y + dy * k, sl = -dy * k - 7 * k; o += `<path d="M${f(bx)},${f(byy + 6.5 * k)} Q${f(bx + (x - bx) * .3)},${f(byy + sl * .6)} ${f(x)},${f(y - 3)}" fill="none" stroke="${INK}" stroke-width=".8"/>`; o += balloon(bx, byy, cols[i], k, 0, shape).replace(/<path d="M[^"]*q2,[^"]*"[^>]*\/>/, ""); });
    return o + `<path d="M${f(x - 3)},${f(y)} L${f(x - 2)},${f(y - 3.4)} H${f(x + 2)} L${f(x + 3)},${f(y)}Z" fill="#e8b33a" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>`;
  }
  const bulb = (cols, lit) => (x, y, i) => { const c = cols[i % cols.length];
    return (lit ? `<circle cx="${f(x)}" cy="${f(y + 2.8)}" r="4.4" fill="none" stroke="${c}" stroke-width="1.2" opacity=".55"/>` : "") +
      `<rect x="${f(x - .9)}" y="${f(y)}" width="1.8" height="1" fill="#4a4a48"/><ellipse cx="${f(x)}" cy="${f(y + 2.8)}" rx="1.7" ry="2.3" fill="${c}" stroke="${INK}" stroke-width=".65"/>`; };
  function jack(x, y, k, lit, halo) {
    const face = lit ? "#ffd86a" : INK;
    return (lit && halo ? `<circle cx="${f(x)}" cy="${f(y - 4 * k)}" r="${f(9.5 * k)}" fill="none" stroke="#ffb347" stroke-width="${f(1.3 * k)}" opacity=".6"/>` : "") +
      `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})"><path d="M0,0 C-4.6,.3 -7.6,-1.4 -7.6,-5 C-7.6,-8.8 -4.6,-10 0,-9.4 C4.6,-10 7.6,-8.8 7.6,-5 C7.6,-1.4 4.6,.3 0,0Z" fill="#f08a3a" ${S}/>` +
      `<path d="M-2.8,-9.2 C-4,-6.5 -4,-3 -2.8,-.3 M2.8,-9.2 C4,-6.5 4,-3 2.8,-.3" fill="none" stroke="#c96a26" stroke-width=".9"/>` +
      `<path d="M0,-9.2 q.2,-2.4 2,-3.2" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M0,-9.2 q.2,-2.4 2,-3.2" fill="none" stroke="#7d9a55" stroke-width="1.2" stroke-linecap="round"/>` +
      `<path d="M-4.6,-5.6 L-2.6,-7.8 L-1.2,-5.4Z M4.6,-5.6 L2.6,-7.8 L1.2,-5.4Z" fill="${face}"/>` +
      `<path d="M-4.4,-3.6 Q0,-.6 4.4,-3.6 Q2.6,-2.6 1.6,-2.8 L.8,-3.6 L0,-2.6 L-.8,-3.6 L-1.6,-2.8 Q-2.6,-2.6 -4.4,-3.6Z" fill="${face}"/></g>`;
  }
  function ghost(x, y, k, look, dark) {
    const fill = dark ? "#eee8f6" : "#fbf5ee";
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">` +
      `<path d="M-7,6 C-7.5,-2 -7,-11 0,-11 C7,-11 7.5,-2 7,6 Q5.5,4 4.2,6.5 Q2.8,4.2 1.4,6.6 Q0,4.2 -1.4,6.6 Q-2.8,4.2 -4.2,6.5 Q-5.5,4 -7,6Z" fill="${fill}" ${S}/>` +
      `<path d="M-6.8,-1 q-3.4,1.6 -3.6,4.6 q2.6,-.4 3.8,-1.6" fill="${fill}" ${S}/>` +
      `<ellipse cx="${f(-2.4 + look)}" cy="-4" rx="1.05" ry="1.4" fill="${INK}"/><ellipse cx="${f(2.4 + look)}" cy="-4" rx="1.05" ry="1.4" fill="${INK}"/>` +
      `<ellipse cx="${f(-4.4 + look)}" cy="-1.4" rx="1.4" ry=".9" fill="#ffa8bd"/><ellipse cx="${f(4.4 + look)}" cy="-1.4" rx="1.4" ry=".9" fill="#ffa8bd"/>` +
      `<path d="M${f(-1 + look)},-2 q1,1 2,0" fill="none" stroke="${INK}" stroke-width=".8" stroke-linecap="round"/></g>`;
  }
  function bat(x, y, k) {
    const c = "#7a62a8";
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${k})"><path d="M0,-2.6 C-2,-3 -3.8,-4 -5,-5.4 C-6,-4 -8,-3.6 -10,-4.4 C-9.2,-2.4 -9.6,-.8 -10.8,.4 C-8.6,0 -7,.6 -5.8,1.8 C-4.8,.6 -3.2,.2 -2.4,.8 Q0,2.8 2.4,.8 C3.2,.2 4.8,.6 5.8,1.8 C7,.6 8.6,0 10.8,.4 C9.6,-.8 9.2,-2.4 10,-4.4 C8,-3.6 6,-4 5,-5.4 C3.8,-4 2,-3 0,-2.6Z" fill="${c}" ${S}/>` +
      `<path d="M-2.2,-2.6 L-1.8,-4.6 L-.8,-2.8 M2.2,-2.6 L1.8,-4.6 L.8,-2.8" fill="${c}" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>` +
      `<circle cx="-1" cy="-1" r=".6" fill="#ffe9a8"/><circle cx="1" cy="-1" r=".6" fill="#ffe9a8"/></g>`;
  }
  const witchHat = (x, y, k) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)}) rotate(-6)"><path d="M-9,0 Q0,-3 9,0 Q0,2.4 -9,0Z" fill="#8a64c0" ${S}/>` +
    `<path d="M-5,-1.2 Q-3,-9 1,-14 Q3.6,-17 6.6,-15.6 Q3.8,-14.8 3.4,-10 L5,-1.2 Q0,-.2 -5,-1.2Z" fill="#8a64c0" ${S}/>` +
    `<path d="M-4.7,-2.6 Q0,-1.6 4.8,-2.6 L4.5,-4.6 Q0,-3.6 -4.3,-4.6Z" fill="#ff9a3c" stroke="${INK}" stroke-width=".9"/><rect x="-1.3" y="-4.4" width="2.6" height="2" fill="#ffd36a" stroke="${INK}" stroke-width=".7"/></g>`;
  const cauldron = (x, y) => `<path d="M${f(x - 8)},${f(y - 8)} Q${f(x - 9)},${f(y)} ${f(x)},${f(y)} Q${f(x + 9)},${f(y)} ${f(x + 8)},${f(y - 8)}Z" fill="#5c4a7a" ${S}/><ellipse cx="${f(x)}" cy="${f(y - 8)}" rx="9" ry="2.4" fill="#5c4a7a" ${S}/>` +
    [[-4, -10, "#ff7f9c"], [0, -11, "#ffd166"], [4, -10, "#9fe0b8"], [-1.6, -9, "#8fd0f2"], [2.4, -9, "#c7a6ef"]].map(([dx, dy, c]) => `<circle cx="${f(x + dx)}" cy="${f(y + dy)}" r="1.8" fill="${c}" stroke="${INK}" stroke-width=".6"/>`).join("");
  const hay = (x, y) => `<rect x="${f(x - 9)}" y="${f(y - 7)}" width="18" height="7" rx="1.5" fill="#e8c46a" ${S}/><path d="M${f(x - 6)},${f(y - 5)} h4 M${f(x + 1)},${f(y - 3)} h5 M${f(x - 4)},${f(y - 2)} h3" stroke="#c9a04a" stroke-width=".8"/>`;
  // a red lantern; lit (at night): a lighter body, a warm middle and a plain halo ring, all flat
  function lantern(x, y, k, lit) {
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">` + (lit ? `<circle cx="0" cy="5.4" r="8.4" fill="none" stroke="#ffcf6a" stroke-width="1.1" opacity=".6"/>` : "") +
      `<path d="M0,-2 V0" stroke="${INK}" stroke-width=".9"/><rect x="-2.4" y="0" width="4.8" height="1.4" fill="#e8b33a" stroke="${INK}" stroke-width=".7"/>` +
      `<ellipse cx="0" cy="5.4" rx="5" ry="4.2" fill="${lit ? "#ff7a5e" : "#e5483a"}" ${S}/>` + (lit ? `<ellipse cx="0" cy="5.4" rx="2.3" ry="3.3" fill="#ffd36a"/>` : "") +
      `<path d="M-2,1.6 Q-3.4,5.4 -2,9.2 M2,1.6 Q3.4,5.4 2,9.2" fill="none" stroke="${lit ? "#d8503e" : "#b8322a"}" stroke-width=".8"/>` +
      `<rect x="-2.4" y="9.2" width="4.8" height="1.4" fill="#e8b33a" stroke="${INK}" stroke-width=".7"/><path d="M0,10.6 V14" stroke="#e8b33a" stroke-width="1.4" stroke-linecap="round"/></g>`;
  }
  // a lantern post: a pole with a crossbar and a lantern at each end (base x, y)
  const lanternPost = (x, y, k, lit) => `<rect x="${f(x - 1.3 * k)}" y="${f(y - 30 * k)}" width="${f(2.6 * k)}" height="${f(30 * k)}" rx="1" fill="#b8322a" ${S}/><rect x="${f(x - 10 * k)}" y="${f(y - 31 * k)}" width="${f(20 * k)}" height="${f(2.6 * k)}" rx="1" fill="#b8322a" ${S}/>` +
    lantern(x - 8 * k, y - 27 * k, k * .9, lit) + lantern(x + 8 * k, y - 27 * k, k * .9, lit);
  const tang = (x, y) => `<path d="M${f(x - 6)},${f(y - 3)} Q${f(x)},${f(y + 3)} ${f(x + 6)},${f(y - 3)}Z" fill="#8fb8d8" ${S}/>` + [[-3, -5], [0, -6.6], [3, -5]].map(([dx, dy]) => `<circle cx="${f(x + dx)}" cy="${f(y + dy)}" r="2.6" fill="#ff9a3c" ${S}/>`).join("") + `<path d="M${f(x)},${f(y - 9)} l1.4,-1.4" stroke="#6e9a52" stroke-width="1.2"/>`;
  function cake(x, y, k) {
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})"><ellipse cx="0" cy="0" rx="13" ry="3" fill="#e9dccb" ${S}/>` +
      `<path d="M-10,-1 V-8 Q0,-10.4 10,-8 V-1 Q0,1.4 -10,-1Z" fill="#ffb3c6" ${S}/>` +
      `<path d="M-10,-7.6 Q-8,-4.6 -6,-7.2 Q-4,-4.4 -2,-7 Q0,-4.2 2,-7 Q4,-4.4 6,-7.2 Q8,-4.6 10,-7.6" fill="#fff3e0" stroke="${INK}" stroke-width=".9"/>` +
      `<path d="M-7,-8.4 V-14 Q0,-15.8 7,-14 V-8.4 Q0,-7 -7,-8.4Z" fill="#ffe08a" ${S}/><ellipse cx="0" cy="-14.2" rx="7" ry="1.6" fill="#fff3e0" stroke="${INK}" stroke-width=".9"/>` +
      [-4, 0, 4].map((cx, i) => `<rect x="${cx - .7}" y="-19.4" width="1.4" height="5" fill="${["#8fd0f2", "#9fe0b8", "#c7a6ef"][i]}" stroke="${INK}" stroke-width=".6"/><path d="M${cx},-21.8 q1.2,1.2 0,2.4 q-1.2,-1.2 0,-2.4Z" fill="#ffb347" stroke="${INK}" stroke-width=".5"/>`).join("") +
      `<circle cx="-5" cy="-11" r=".9" fill="#ff7f9c"/><circle cx="3" cy="-12" r=".9" fill="#8fd0f2"/><circle cx="-1" cy="-10.4" r=".9" fill="#9fe0b8"/><circle cx="5.4" cy="-10.2" r=".9" fill="#c7a6ef"/></g>`;
  }
  const signpost = (x, y, text, k = 1, w = 38) => `<g transform="translate(${f(x)} ${f(y)}) scale(${k})"><rect x="-1.4" y="-14" width="2.8" height="14" fill="#b98a66" ${S}/>` +
    `<rect x="${-w / 2}" y="-24" width="${w}" height="12" rx="2" fill="#f2d7a8" ${S}/><text x="0" y="-15.2" text-anchor="middle" font-size="${Math.min(8.4, (w - 5) / (text.length * 0.62)).toFixed(2)}" font-weight="900" fill="${INK}">${text}</text></g>`;   // shrinks to fit the board
  const prop = (name, x, y, size, v) => (window.HOUSE_PROPS && window.HOUSE_PROPS.info(name) ? window.HOUSE_PROPS.svg(name, { x, y, size, variant: v }) : "");
  // a round rose bush with roses (base x, y)
  function roseBush(x, y, k, r) {
    const R = rng(Math.round(x * 31 + y * 7) || 3);
    let o = `<path d="M${f(x - 10 * k)},${f(y)} C${f(x - 12 * k)},${f(y - 9 * k)} ${f(x - 6 * k)},${f(y - 14 * k)} ${f(x)},${f(y - 13 * k)} C${f(x + 6 * k)},${f(y - 14 * k)} ${f(x + 12 * k)},${f(y - 9 * k)} ${f(x + 10 * k)},${f(y)}Z" fill="#6fae5c" ${S}/>`;
    [[-5, -8], [1, -10.5], [5.5, -6.5], [-1.5, -4], [4, -2.2], [-6.5, -2.6]].forEach(([dx, dy], i) => {
      const c = i % 3 === 1 ? "#ffb3c6" : i % 2 ? "#ff7f9c" : r || "#e5483a", rx = x + dx * k, ry = y + dy * k;
      o += `<circle cx="${f(rx)}" cy="${f(ry)}" r="${f(2.3 * k)}" fill="${c}" stroke="${INK}" stroke-width=".8"/><path d="M${f(rx - .9 * k)},${f(ry)} q${f(.9 * k)},${f(-1.1 * k)} ${f(1.8 * k)},0" fill="none" stroke="${INK}" stroke-width=".55" opacity="${R() > .3 ? .8 : .5}"/>`;
    });
    return o;
  }
  // a wooden flower box of tulips (base x, y)
  function flowerBox(x, y, k) {
    let o = "";
    [-6, -2, 2, 6].forEach((dx, i) => { const c = ["#ff7f9c", "#e5483a", "#ffb3c6", "#e5483a"][i], tx = x + dx * k, ty = y - 9 * k - (i % 2) * 2 * k;
      o += `<path d="M${f(tx)},${f(y - 5 * k)} V${f(ty + 2 * k)}" stroke="#5f9a4e" stroke-width="${f(1.2 * k)}"/><path d="M${f(tx - 2 * k)},${f(ty - 2 * k)} L${f(tx - 2 * k)},${f(ty + 1 * k)} Q${f(tx)},${f(ty + 3 * k)} ${f(tx + 2 * k)},${f(ty + 1 * k)} L${f(tx + 2 * k)},${f(ty - 2 * k)} L${f(tx + 1 * k)},${f(ty - .6 * k)} L${f(tx)},${f(ty - 2.4 * k)} L${f(tx - 1 * k)},${f(ty - .6 * k)}Z" fill="${c}" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>`; });
    return o + `<rect x="${f(x - 9 * k)}" y="${f(y - 6 * k)}" width="${f(18 * k)}" height="${f(6 * k)}" rx="1" fill="#c99560" ${S}/><path d="M${f(x - 9 * k)},${f(y - 3 * k)} h${f(18 * k)}" stroke="#a7754a" stroke-width=".8"/>`;
  }
  const confetti = (x, y, i, cols) => `<rect x="${f(x - 1.2)}" y="${f(y - .7)}" width="2.6" height="1.5" rx=".4" transform="rotate(${(i * 47) % 180} ${f(x)} ${f(y)})" fill="${cols[i % cols.length]}"/>`;

  // ---------- the holiday blimps (no banners: Jaime 2026-12-30), in the blimp's own units (town-art.js blimp()) ----------
  const ropes = `<path d="M-8,13 v4 M8,13 v4" stroke="${INK}" stroke-width="1.5"/>`;
  const gondola = (c, win) => ropes + `<rect x="-11" y="16" width="22" height="8" rx="3" fill="${c}" ${S}/>` + [-5, 0, 5].map((x) => `<circle cx="${x}" cy="20" r="1.6" fill="${win}" stroke="${INK}" stroke-width=".6"/>`).join("");
  const BLIMP = {
    // a flying pumpkin: ribs, a curly stem, a leaf for a tail and a jack-o'-lantern grin (lit after dark)
    pumpkin: (dark) => `<path d="M-29,-1 Q-36,-13 -45,-9 Q-40,-2 -45,6 Q-36,10 -29,3Z" fill="#7d9a55" ${S}/><path d="M-31,1 L-42,-2" stroke="#5f7d40" stroke-width="1"/>` +
      `<path d="M3,-14 q.4,-5 5,-7.4" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M3,-14 q.4,-5 5,-7.4" fill="none" stroke="#7d9a55" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M8,-21.4 q4,-1 5,2.6" fill="none" stroke="#7d9a55" stroke-width="1.1" stroke-linecap="round"/>` +
      `<path d="M0,-15 C-20,-17 -34,-10 -33,0 C-34,10 -20,17 0,15 C20,17 34,10 33,0 C34,-10 20,-17 0,-15Z" fill="#f08a3a" ${S}/>` +
      `<path d="M-20,-14 Q-27,0 -20,14 M20,-14 Q27,0 20,14 M-9,-15 Q-12,0 -9,15 M9,-15 Q12,0 9,15" fill="none" stroke="#c96a26" stroke-width="1.2"/>` +
      `<g${dark ? ' class="hol-lit"' : ""} fill="${dark ? "#ffd86a" : INK}"><path d="M-12,-2 L-8,-9 L-4,-2Z M4,-2 L8,-9 L12,-2Z M-1.4,1.4 L0,-1.6 L1.4,1.4Z"/>` +
      `<path d="M-14,3 L-10,5 L-7.5,3.2 L-4,6 L0,3.6 L4,6 L7.5,3.2 L10,5 L14,3 Q8,13 0,12.4 Q-8,13 -14,3Z"/></g>` + gondola("#8a64c0", dark ? "#ffd86a" : "#ffe9a8"),
    // pink with a red sash, hearts all over and a heart for a tail
    hearts: () => `<path transform="translate(-38 0) rotate(-90)" d="${heartD(0, 0, 3)}" fill="#e5483a" ${S}/>` +
      `<ellipse cx="0" cy="0" rx="32" ry="14" fill="#ffb3c6" ${S}/><path d="M-30,1 Q0,8 30,1" fill="none" stroke="#e5483a" stroke-width="3.4"/>` +
      heart(1, -5, 2.4, "#e5483a", 1) + heart(-15, -3, 1.6, "#ff7f9c", .9) + heart(16, -4, 1.6, "#ff7f9c", .9) + heart(-7, 7, 1.1, "#e5483a", .8) + heart(10, 8, 1.1, "#e5483a", .8) + heart(-24, 3, 1, "#e5483a", .8) + heart(25, 3, 1, "#e5483a", .8) +
      gondola("#e5483a", "#ffe1e6"),
    // red and gold: gold rings and nose, a lucky coin and a gold tassel from the tail
    lunar: () => `<path d="M-30,-2 L-40,-12 V10Z" fill="#e5483a" ${S}/><path d="M-36,-8 V6" stroke="#e8b33a" stroke-width="2"/>` +
      `<path d="M-27,8 V17" stroke="#e8b33a" stroke-width="1.4"/><circle cx="-27" cy="17.6" r="1.8" fill="#e8b33a" stroke="${INK}" stroke-width=".7"/><path d="M-29,19 L-25,19 L-24,28 L-30,28Z" fill="#e8b33a" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/><path d="M-27,20 V27.4 M-28.6,21 V27.4 M-25.4,21 V27.4" stroke="#c9903a" stroke-width=".6"/>` +
      `<ellipse cx="0" cy="0" rx="32" ry="14" fill="#e5483a" ${S}/>` +
      [-20, 20].map((x) => `<path d="M${x},-10.7 Q${x < 0 ? x - 3.4 : x + 3.4},0 ${x},10.7" fill="none" stroke="${INK}" stroke-width="4.4"/><path d="M${x},-10.7 Q${x < 0 ? x - 3.4 : x + 3.4},0 ${x},10.7" fill="none" stroke="#e8b33a" stroke-width="2.4"/>`).join("") +
      `<path d="M27,-7.6 Q31,0 27,7.6 Q32.6,5 32,0 Q32.6,-5 27,-7.6Z" fill="#e8b33a" ${S}/>` +
      `<circle cx="0" cy="-1" r="6" fill="#e8b33a" ${S}/><circle cx="0" cy="-1" r="4.2" fill="none" stroke="#c9903a" stroke-width=".8"/><rect x="-1.6" y="-2.6" width="3.2" height="3.2" fill="#b8322a" stroke="${INK}" stroke-width=".6"/>` +
      [[-10, -8], [10, -8], [-12, 6], [12, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#ffd36a"/>`).join("") + gondola("#e8b33a", "#ffe6d6"),
    // party colours: confetti dots, a party hat and a bunch of balloons tied to the tail
    party: () => {
      const cols = ["#ff7f9c", "#8fd0f2", "#9fe0b8", "#c7a6ef", "#ffad5c"];
      const bl = [[-52, -14, 0], [-45, -21, 1], [-59, -5, 3], [-50, -2, 2]];
      return bl.map(([x, y]) => `<path d="M${x},${y + 6} Q${x + 3},${y + 10} -39,-3" fill="none" stroke="${INK}" stroke-width=".8"/>`).join("") +
        bl.map(([x, y, i]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="6.2" fill="${cols[i]}" ${S}/><path d="M${x - 1.3},${y + 7.6} L${x},${y + 6.2} L${x + 1.3},${y + 7.6}Z" fill="${cols[i]}" stroke="${INK}" stroke-width=".7"/><ellipse cx="${x - 1.8}" cy="${y - 2.4}" rx="1" ry="1.6" fill="#fff3e0" opacity=".8"/>`).join("") +
        `<path d="M-30,-2 L-40,-12 V10Z" fill="#ff7f9c" ${S}/><ellipse cx="0" cy="0" rx="32" ry="14" fill="#ffd166" ${S}/><path d="M-30,1 Q0,8 30,1" fill="none" stroke="#c7a6ef" stroke-width="3.2"/>` +
        [[-22, -4], [-14, -9], [-6, -3], [6, -9], [14, -3], [22, -7], [-18, 6], [-6, 9], [8, 10], [20, 6], [27, -1], [-27, 2]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${cols[i % 5]}" stroke="${INK}" stroke-width=".5"/>`).join("") +
        `<path d="M-6,-13.2 L3,-29 L10,-12.4 Q2,-11 -6,-13.2Z" fill="#8fd0f2" ${S}/>` + [[0, -16.6, "#ff7f9c"], [5, -20.4, "#ffd166"], [2.6, -24.6, "#c7a6ef"], [6, -15.4, "#9fe0b8"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="${c}" stroke="${INK}" stroke-width=".4"/>`).join("") +
        `<circle cx="3" cy="-30" r="2.8" fill="#ff7f9c" ${S}/>` + gondola("#ff7f9c", "#fff1c4");
    },
  };
  const BLIMP_OF = { halloween: "pumpkin", "halloween-light": "pumpkin", valentine: "hearts", lunar: "lunar", birthday: "party" };

  // ---------- where things may go ----------
  // the scenery trees of each layout (town-art.js back()): [x, y, size]
  const TREES = {
    phone: [[14, 196, 1], [376, 200, .95], [134, 236, .9], [256, 240, .85], [124, 362, .9], [268, 372, .9], [386, 374, .8]],
    wide: [[36, 200, 1], [236, 176, .9], [330, 150, .8], [640, 170, .9], [690, 222, .9], [960, 170, .9], [1050, 230, 1], [176, 338, .9], [44, 310, 1], [450, 250, .85],
      [480, 372, .9], [760, 262, .85], [804, 366, .9], [1010, 330, 1], [280, 414, .85], [570, 420, .8], [860, 430, .8]].map(([x, y, s]) => [x, y, s * 1.18]),
  };
  function geometry(svg, layout) {
    const wide = layout === "wide", T = window.TOWN_ART, L = T.LAYOUTS[layout], D = wide ? 0 : (L.H || 652) - 652, K = wide ? 1.18 : 1;
    const ctm = svg.getScreenCTM(), inv = ctm && ctm.a ? ctm.inverse() : null;
    const rectOf = (el) => {
      if (!inv) return null; const r = el.getBoundingClientRect(); if (!r.width) return null;
      const a = new DOMPoint(r.left, r.top).matrixTransform(inv), b = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
      return [a.x, a.y, b.x, b.y];
    };
    const blds = [], hard = [];
    svg.querySelectorAll("[data-b]").forEach((b) => { const r = rectOf(b); if (r) { blds.push({ id: b.getAttribute("data-b"), v: b.getAttribute("data-v") || "", r, el: b }); hard.push(r); } });
    svg.querySelectorAll(".lb, .mv-float").forEach((e) => { const r = rectOf(e); if (r) hard.push(r); });
    // the friends walk (town.js walkers()): each one's box reaches to the far end of its walk (data-walk, map px)
    svg.querySelectorAll(".friend").forEach((e) => { const r = rectOf(e); if (r) { r[2] += +e.getAttribute("data-walk") || 0; hard.push(r); } });
    const SE = window.TOWN_SEASON; (SE && SE.groundSpots ? SE.groundSpots(layout) : []).forEach(([, x, y, size]) => hard.push([x - size * .55, y - size, x + size * .55, y + 2]));
    (TREES[layout] || []).forEach(([x, y, s]) => hard.push([x - 13 * s, y - 50 * s, x + 13 * s, y + 3 * s]));
    // the roads' and the railway's outlines (stroke 15 = a road, 12 = the rails)
    const lines = [...svg.querySelectorAll('path[stroke-width="15"], path[stroke-width="12"]')].filter((p) => p.getAttribute("fill") === "none");
    const onLine = (x, y) => { try { const p = new DOMPoint(x, y); return lines.some((l) => l.isPointInStroke(p)); } catch (e) { return false; } };
    const ground = wide ? (x, y) => x > 12 && x < 1088 && y > 156 && y < 468 && !(x > 950 && y > 380)
      : (x, y) => x > 6 && x < 384 && ((y > 156 && y < 474) || (D > 0 && y > 506 && y < 498 + D));
    const used = [];
    const hit = (a, list, m) => list.some((b) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m);
    // is the box of a piece w wide and h tall standing at (x, y) clear?
    function free(x, y, w, h, o = {}) {
      const a = [x - w / 2, y - h, x + w / 2, y];
      if (!o.sky && (!ground(a[0], y) || !ground(a[2], y))) return false;
      if (hit(a, hard, o.m != null ? o.m : 2) || hit(a, used, 1)) return false;
      if (!o.sky && !o.road && (onLine(x, y - 1) || onLine(a[0], y - 1) || onLine(a[2], y - 1) || onLine(x, y - h * .5) || onLine(x, y - h * .9))) return false;
      return true;
    }
    function take(x, y, w, h) { used.push([x - w / 2, y - h, x + w / 2, y]); }
    // the first n clear spots from a list of candidates
    function pick(cands, n, w, h, o) {
      const out = [];
      for (const c of cands) { if (out.length >= n) break; if (free(c[0], c[1], w, h, o)) { take(c[0], c[1], w, h); out.push(c); } }
      return out;
    }
    // spots by each place's door: either side of its base, a little in front
    function doorsteps(skip = []) {
      const out = [];
      blds.forEach(({ id, r }) => { if (["island", "harbour", ...skip].includes(id)) return;
        out.push([r[0] - 9, r[3] - 1], [r[2] + 9, r[3] - 1], [r[0] - 9, r[3] - 12], [r[2] + 9, r[3] - 12], [r[0] + 8, r[3] + 12], [r[2] - 8, r[3] + 12]); });
      return out;
    }
    // the open lawn, a jittered grid in a fixed shuffled order
    function lawn(seed, step = 22) {
      const R = rng(seed), out = [];
      const [x0, x1, y0, y1] = wide ? [20, 1080, 166, 462] : [10, 380, 166, 470];
      for (let y = y0; y < y1; y += step * .8) for (let x = x0; x < x1; x += step) out.push([x + R() * step * .8, y + R() * step * .5]);
      if (!wide && D > 0) for (let y = 516; y < 494 + D; y += step * .8) for (let x = 10; x < 380; x += step) out.push([x + R() * step * .8, y + R() * step * .5]);
      for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
      return out;
    }
    return { wide, L, D, K, blds, trees: TREES[layout] || [], free, take, pick, doorsteps, lawn, rectOf };
  }
  // the strings over the roads: pole pairs [x0, y0, x1, y1] (pole feet), per layout
  const STRINGS = {
    phone: () => [[108, 226, 176, 232], [214, 232, 286, 226]],
    wide: () => [[372, 292, 530, 294], [670, 294, 838, 292], [470, 452, 556, 456], [644, 456, 700, 446]],
  };

  // ---------- the notice on the town notice board ----------
  const NOTE = {
    "halloween-light": ["Halloween is coming", "pumpkins are out all over town", "#f08a3a", "#ffe8c8"],
    halloween: ["Happy Halloween!", "ghosts, bats and pumpkins until the 31st", "#8a64c0", "#efe4fb"],
    valentine: ["Happy Valentine's week!", "hearts and flowers all over town", "#ff7f9c", "#ffe1e6"],
    lunar: ["Happy Lunar New Year!", "", "#e5483a", "#ffe6d6"],
    birthday: ["", "balloons, bunting and cake all week", "#ffd166", "#fff1c4"],
    fools: ["Happy April Fools' Day!", "something in town looks a little off today", "#9fe0b8", "#e6f6ea"],
  };
  function noteIcon() {
    const v = `<svg viewBox="0 0 40 34" width="40" height="34" aria-hidden="true">`;
    if (/halloween/.test(id)) return v + jack(20, 31, 2.7, true) + `</svg>`;
    if (id === "valentine") return v + heart(20, 17, 4, "#ff7f9c", 2.2) + `</svg>`;
    if (id === "lunar") return v + lantern(20, 3, 2.1, false) + `</svg>`;
    if (id === "birthday") return v + cake(20, 31, 1.35) + `</svg>`;
    return v + `<g transform="translate(20 17) scale(1.25)"><circle r="12" fill="#ffd166" stroke="#c9903a" stroke-width="1.6"/><path d="M-10,-3 H10" stroke="${INK}" stroke-width="1.4"/><path d="M-9.4,-3.4 H-1.6 Q-1.8,2.6 -5.6,2.6 Q-9.2,2.6 -9.4,-3.4Z M1.6,-3.4 H9.4 Q9.2,2.6 5.6,2.6 Q1.8,2.6 1.6,-3.4Z" fill="#3f3a52" stroke="${INK}" stroke-width=".9"/><path d="M-4,6 Q0,9 4,6" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/></g></svg>`;
  }
  function pinNote() {
    const box = document.querySelector("#square .sq-cards"); if (!box) return;
    let el = box.querySelector(".sq-hol");
    const [t, s, pin, paper] = NOTE[id];
    const title = id === "birthday" ? `Happy birthday, ${town()}!` : t;
    const sub = id === "lunar" ? (animal() ? `the Year of the ${animal()}: lanterns light up at night` : "lanterns light up at night") : s;
    if (!el) { el = document.createElement("div"); el.className = "sq-card sq-hol"; el.setAttribute("role", "note"); box.insertBefore(el, box.firstChild); }
    el.style.cssText = `--tilt:-1deg;--pin:${pin};--paper:${paper}`;
    el.innerHTML = `<i class="pin"></i>${noteIcon()}<span><b></b><small></small></span>`;
    el.querySelector("b").textContent = title; el.querySelector("small").textContent = sub;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pinNote); else pinNote();
  addEventListener("cozy:townname", pinNote);

  // ---------- drifting hearts and balloons: a few small HTML pieces over the map, CSS transforms only ----------
  let sky = null, io = null;
  function drifters(svg, kind) {
    if (sky) { sky.remove(); sky = null; }
    if (io) { io.disconnect(); io = null; }
    const map = document.getElementById("map"), wrap = map && map.parentElement; if (!wrap) return;
    const wr = wrap.getBoundingClientRect(), sr = svg.getBoundingClientRect(), ctm = svg.getScreenCTM();
    if (!sr.width || !ctm) return;
    const left = Math.max(0, sr.left - wr.left), top = sr.top - wr.top, W = Math.min(wr.width, sr.width), H = Math.min(sr.height, Math.max(wr.height, 400));
    const u = ctm.a;   // px per town unit
    const n = kind === "hearts" ? (W > 900 ? 16 : 14) : (W > 900 ? 20 : 18), R = rng(kind === "hearts" ? 11 : 23);
    const cols = kind === "hearts" ? ["#ff7f9c", "#e5483a", "#ffb3c6", "#ff7f9c"] : ["#ff7f9c", "#ffd166", "#8fd0f2", "#9fe0b8", "#c7a6ef", "#ffad5c"];
    const rise = Math.round(H + 80);
    let html = `<style>@keyframes hol-rise-${rise}{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,-${rise}px,0)}}@keyframes hol-sway{from{transform:translate3d(-7px,0,0) rotate(-6deg)}to{transform:translate3d(7px,0,0) rotate(6deg)}}` +
      `.hol-sky{position:absolute;pointer-events:none;overflow:hidden;z-index:2}.hol-sky>i{position:absolute;bottom:-60px;display:block;will-change:transform}.hol-sky>i>b{display:block;animation:hol-sway ease-in-out infinite alternate}` +
      `.still .hol-sky *,.sheet-open .hol-sky *,.hol-sky.off *{animation-play-state:paused!important}@media (prefers-reduced-motion:reduce){.hol-sky{display:none}}</style>`;
    for (let i = 0; i < n; i++) {
      const x = ((i + .2 + R() * .6) / n) * W, d = kind === "hearts" ? 15 + R() * 9 : 20 + R() * 10, sz = (kind === "hearts" ? 10 + R() * 5 : 15 + R() * 5) * Math.max(.8, Math.min(1.5, u));
      const c = cols[i % cols.length];
      const art = kind === "hearts" ? `<svg viewBox="-6 -5 12 10" width="${f(sz)}" height="${f(sz * .84)}">${heart(0, 0, 1.3, c, .8)}</svg>`
        : `<svg viewBox="-7 -8 14 30" width="${f(sz)}" height="${f(sz * 2.1)}">${balloon(0, 0, c, 1, 14)}</svg>`;
      html += `<i style="left:${f(x)}px;animation:hol-rise-${rise} ${f(d)}s linear ${f(-R() * d)}s infinite"><b style="animation-duration:${f(2.6 + R() * 1.8)}s">${art}</b></i>`;
    }
    sky = document.createElement("div"); sky.className = "hol-sky"; sky.setAttribute("aria-hidden", "true");
    sky.style.cssText = `left:${f(left)}px;top:${f(top)}px;width:${f(W)}px;height:${f(H)}px`;
    sky.innerHTML = html;
    wrap.insertBefore(sky, map.nextSibling);
    // scrolled away (down at the notice board): pause them
    if (window.IntersectionObserver) { io = new IntersectionObserver((es) => es.forEach((e) => sky && sky.classList.toggle("off", !e.isIntersecting))); io.observe(sky); }
  }

  // ---------- dress the town ----------
  function apply(svg, layout) {
    const T = window.TOWN_ART, SEASON = window.TOWN_SEASON; if (!svg || !T || !T.LAYOUTS[layout]) return;
    const st = (SEASON && SEASON.state) || {}, dark = !!(st.night || st.dusk), night = !!st.night;
    const tint = (SEASON && SEASON.tint) || ((c) => c);
    // the blimp dresses up too, a little bigger so it reads on a phone (before the spot finder measures it)
    const bk = BLIMP_OF[id], bg = bk && svg.querySelector(".mv-float > g[transform]");
    if (bg) {
      bg.innerHTML = bk === "party" ? `<g transform="translate(0 11)">${BLIMP[bk](dark)}</g>` : BLIMP[bk](dark); bg.setAttribute("transform", bg.getAttribute("transform").replace(/scale\([^)]*\)/, "scale(.82)"));
      bg.querySelectorAll("[fill],[stroke]").forEach((el) => { if (el.closest(".hol-lit")) return; ["fill", "stroke"].forEach((a) => { const v = el.getAttribute(a); if (v && v[0] === "#") el.setAttribute(a, tint(v)); }); });
    }
    const G = geometry(svg, layout), { wide, D, K } = G;
    const top = (el) => { while (el && el.parentNode !== svg) el = el.parentNode; return el; };
    const firstSign = top(svg.querySelector(".lb"));
    const firstB = top(svg.querySelector("[data-b]"));
    // pieces drawn in the town's own colours take the season's tint; .hol-lit pieces (lit bulbs, lanterns, ghosts) keep theirs
    const shade = (g) => { g.querySelectorAll("[fill],[stroke]").forEach((el) => { if (el.closest(".hol-lit")) return; ["fill", "stroke"].forEach((a) => { const v = el.getAttribute(a); if (v && v[0] === "#") el.setAttribute(a, tint(v)); }); }); };
    const add = (html, before, lit) => { if (!html) return null; const g = document.createElementNS(NS, "g"); g.setAttribute("class", "hol" + (lit ? " hol-lit" : "")); g.setAttribute("aria-hidden", "true"); g.innerHTML = html; svg.insertBefore(g, before === undefined ? firstSign : before); shade(g); return g; };
    const lit = (html) => `<g class="hol-lit">${html}</g>`;
    // a string over a road on two poles (always tied at both ends)
    const strings = (thing, n, sag = 4) => (STRINGS[layout] || STRINGS.phone)(D).map(([x0, y0, x1, y1]) => {
      const h = 24 * K; return pole(x0, y0, h) + pole(x1, y1, h) + swag(x0, y0 - h + 1.5, x1, y1 - h + 1.5, Math.max(3, Math.round(n * Math.hypot(x1 - x0, y1 - y0) / 70)), thing, sag);
    }).join("");
    // a string along every building's eaves (the Christmas lights' own wall finder, so every version gets one)
    function eavesAll(thing, per, sag, litThing) {
      const eaves = SEASON && SEASON.eaves; if (!eaves) return;
      G.blds.forEach(({ id: bid, el }) => {
        if (bid === "island" || bid === "speedway") return;
        const w = eaves(el); if (!w) return;
        const g = document.createElementNS(NS, "g"); g.setAttribute("class", "hol"); g.setAttribute("aria-hidden", "true");
        const n = Math.max(2, Math.round(w.width / per)), i = Math.min(3, w.width * .08);
        g.innerHTML = litThing ? lit(swag(w.x + i, w.y + 2.4, w.x + w.width - i, w.y + 2.4, n, thing, sag)) : swag(w.x + i, w.y + 2.4, w.x + w.width - i, w.y + 2.4, n, thing, sag);
        shade(g); el.appendChild(g);
      });
    }
    const steps = G.doorsteps(), lawn = (s) => G.lawn(s);
    const P = (cands, n, w, h, o) => G.pick(cands, n, w, h, o);
    const castle = G.L.pos.castle, cK = wide ? K : 1, Z = cK;   // Z: the wide town draws everything 1.18x
    const MOON = wide ? [690, 40] : [268, 30];
    const blimpOff = wide ? [198, 34] : [0, 0];
    let html = "", front = "", fly = "";

    if (id === "halloween" || id === "halloween-light") {
      const full = id === "halloween";
      const HB = bulb(["#ff9a3c", "#a06ee0"], dark);
      if (full && st.time === "day") {   // the twilight sky: lilac over a band of sunset orange, a few early stars
        const sr = svg.querySelector("rect");
        if (sr) {
          sr.setAttribute("fill", "#7c6bb8");
          const x0 = wide ? -700 : -420, x1 = wide ? 1800 : 810; let band = `M${x0},100`; for (let x = x0; x < x1; x += 30) band += ` q15,-4 30,0`;
          add(`<path d="${band} V160 H${x0}Z" fill="#f0a070"/>` + (wide ? [[60, 30], [200, 12], [420, 40], [880, 18], [1000, 60], [760, 70], [-120, 40], [1200, 30]] : [[20, 30], [70, 12], [160, 60], [330, 14], [380, 60], [240, 44]])
            .map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0,-3 Q.5,-.5 3,0 Q.5,.5 0,3 Q-.5,.5 -3,0 Q-.5,-.5 0,-3Z" fill="#ffe9a8"/>`).join(""), sr.nextSibling, true);
        }
      }
      if (full) {   // the harvest moon, in the moon's place (or there by day)
        const mg = svg.querySelector(`g[transform="translate(${MOON[0]} ${MOON[1]})"]`);
        const hm = `<circle r="19" fill="none" stroke="#ffc27a" stroke-width="2" opacity=".5"/><circle r="12.5" fill="#ffb05c" stroke="#c9773a" stroke-width="1.4"/><circle cx="-4" cy="-3" r="2.4" fill="#f59a48"/><circle cx="3.6" cy="3.4" r="1.7" fill="#f59a48"/><circle cx="4" cy="-4.6" r="1.1" fill="#f59a48"/>`;
        if (mg) mg.innerHTML = hm; else add(`<g transform="translate(${MOON[0] + (wide ? 30 : 32)} ${MOON[1] + 4})">${hm}</g>`, firstB, true);
      }
      html += lit(strings(HB, full ? 7 : 6));
      eavesAll(HB, 7, 2.2, true);
      if (night) svg.querySelectorAll(".sn-lit").forEach((e) => { if (e.getAttribute("fill")) e.setAttribute("fill", "#ffad4a"); });
      // jack-o'-lanterns by the doors, more out on the lawn; hay bales with a pumpkin
      P(steps, full ? 20 : 16, 14 * Z, 14 * Z, { m: 1 }).forEach(([x, y]) => { front += lit(jack(x, y, 1.15 * Z, true, dark)); });
      P(lawn(7), full ? 24 : 18, 16 * Z, 14 * Z, { m: 1 }).forEach(([x, y], i) => { front += i % 3 === 0 ? hay(x, y) + lit(jack(x - 3, y - 7, .75, true, dark)) : lit(jack(x, y, (.95 + (i % 2) * .2) * Z, true, dark)); });
      if (full) {
        P(lawn(19), 1, 22, 14, { m: 4 }).forEach(([x, y]) => { front += cauldron(x, y); });
        P(lawn(23), wide ? 7 : 5, 20 * Z, 24 * Z, { m: 3 }).forEach(([x, y], i) => { front += lit(ghost(x, y - 8 * Z, 1.25 * Z, i % 2 ? -.6 : .6, dark)); });
        const skyG = wide ? [[40, 52], [1060, 44], [620, 22], [250, 30]] : [[22, 40], [60, 20], [258, 24], [14, 90]];
        P(skyG.map(([x, y]) => [x, y + 10]), wide ? 4 : 3, 22 * Z, 26 * Z, { sky: true }).forEach(([x, y], i) => { html += lit(ghost(x, y - 10, 1.15 * Z, i % 2 ? -.6 : .6, dark)); });
        const bats = wide ? [[240, 18, 1], [380, 54, .8], [150, 14, .9], [880, 40, .8], [1000, 16, .9], [60, 16, .7], [560, 14, .8], [760, 52, .7], [470, 70, .8], [830, 80, .7], [1080, 70, .8], [20, 80, .7]] : [[240, 14, 1], [302, 50, .8], [148, 12, .9], [90, 46, .8], [372, 20, .9], [60, 14, .7], [200, 52, .8], [340, 64, .7], [120, 70, .7], [380, 96, .8]];
        bats.forEach(([x, y, k]) => { html += lit(bat(x, y, k * (wide ? 1.1 : 1))); });
        // the witch hat only on the classic castle, on its pointy right turret
        const cb = G.blds.find((b) => b.id === "castle");
        if (cb && cb.v === "castle") add(lit(witchHat(castle[0] + 32 * cK, castle[1] - 69 * cK, 1.45 * cK)), firstSign);
      }
    }

    if (id === "valentine") {
      const pinks = ["#ff7f9c", "#e5483a", "#ffb3c6", "#ff7f9c"];
      const HH = (x, y, i) => heart(x, y + 4, 1.5, pinks[i % 4], .9);
      html += strings(HH, 5);
      eavesAll(HH, 9, 2.4);
      // rose bushes and flower boxes by the doors, tulips all over the lawn, heart balloons
      P(steps, 20, 22 * Z, 15 * Z).forEach(([x, y], i) => { front += i % 3 === 2 ? flowerBox(x, y, 1.1 * Z) : roseBush(x, y, 1.05 * Z, i % 2 ? "#ff7f9c" : "#e5483a"); });
      P(lawn(5), wide ? 44 : 32, 16 * Z, 16 * Z, { m: 1 }).forEach(([x, y], i) => { front += prop("tulips", x, y, (17 + (i % 3) * 2) * Z, i % 2); });
      P(lawn(13), wide ? 14 : 10, 20 * Z, 46 * Z, { m: 2 }).forEach(([x, y], i) => { front += bunch(x, y, i % 2 ? ["#ff7f9c", "#e5483a", "#ffb3c6"] : ["#e5483a", "#ffb3c6", "#ff7f9c", "#e5483a"], Z, "heart"); });
      const petal = (x, y, r, c) => `<path transform="translate(${f(x)} ${f(y)}) rotate(${r})" d="M0,-3.6 C3.3,-3 3.6,2.1 0,3.6 C-3.6,2.1 -3.3,-3 0,-3.6Z" fill="${c}" stroke="${INK}" stroke-width=".8"/>`;
      P(lawn(29), wide ? 34 : 22, 8, 8, { m: 0 }).forEach(([x, y], i) => { front += petal(x, y - 3, (i * 53) % 180, i % 2 ? "#e5483a" : "#ff7f9c"); });
      if (still()) (wide ? [[140, 80], [380, 40], [620, 90], [960, 60], [1040, 110]] : [[40, 80], [120, 40], [290, 140], [366, 120]]).forEach(([x, y], i) => { html += heart(x, y, 1.6, pinks[i % 4], .9); });
    }

    if (id === "lunar") {
      const LT = (k) => (x, y) => lantern(x, y, k, dark);
      html += lit(strings(LT(1.3), 4, 5));
      eavesAll(LT(.9), 14, 2, true);
      // lantern posts on the lawn and by the doors, tangerines by the doors
      P(steps, 10, 24 * Z, 34 * Z, { m: 2 }).forEach(([x, y]) => { front += lit(lanternPost(x, y, Z, dark)); });
      P(lawn(3), wide ? 18 : 13, 24 * Z, 34 * Z, { m: 2 }).forEach(([x, y]) => { front += lit(lanternPost(x, y, Z, dark)); });
      P(steps, 16, 14, 12).forEach(([x, y]) => { front += tang(x, y); });
      // sky lanterns floating over the town (flat, still)
      (wide ? [[60, 70, .9], [190, 40, 1.1], [470, 30, .9], [560, 84, 1], [870, 60, 1.1], [1060, 40, .9]] : [[20, 60, .9], [62, 92, 1], [190, 56, 1.1], [330, 70, .9], [372, 30, 1]]).forEach(([x, y, k]) => { html += lit(lantern(x, y, k * 1.45 * Z, dark)); });
      // and one hung from a branch of every scenery tree
      G.trees.forEach(([x, y, k], i) => { const lx = x + (i % 2 ? 7 : -7) * k, ly = y - 27 * k; front += `<path d="M${f(lx)},${f(ly - 5 * k)} V${f(ly)}" stroke="${INK}" stroke-width=".8"/>` + lit(lantern(lx, ly, .8 * k, dark)); });
    }

    if (id === "birthday") {
      const cols = ["#ff7f9c", "#ffd166", "#8fd0f2", "#9fe0b8", "#c7a6ef", "#ffad5c"];
      html += strings(flag(cols), 7);
      eavesAll(flag(cols), 7, 2);
      // the cake in the Town Square, balloon bunches by the doors, confetti all over
      const clock = G.L.pos.clock;
      P([[clock[0] + 39 * cK, clock[1] + 2 * cK], [clock[0] - 39 * cK, clock[1] + 2 * cK], [clock[0] + 44 * cK, clock[1] + 14 * cK], [clock[0], clock[1] + 30 * cK]], 1, 30 * cK, 24 * cK, { m: 0, road: true }).forEach(([x, y]) => { front += cake(x, y, 1.15 * cK); });
      P(steps, 18, 20 * Z, 46 * Z).forEach(([x, y], i) => { front += bunch(x, y, [cols[i % 6], cols[(i + 2) % 6], cols[(i + 4) % 6], cols[(i + 1) % 6]].slice(0, 3 + (i % 2)), Z); });
      P(lawn(17), wide ? 16 : 12, 20 * Z, 46 * Z, { m: 2 }).forEach(([x, y], i) => { front += bunch(x, y, [cols[(i + 3) % 6], cols[(i + 5) % 6], cols[i % 6]], Z); });
      P(lawn(31), wide ? 110 : 70, 4, 4, { m: 0 }).forEach(([x, y], i) => { front += confetti(x, y - 2, i, cols); });
      if (still()) (wide ? [[140, 80], [380, 40], [620, 90], [960, 60], [1040, 110], [480, 100], [820, 30], [40, 120]] : [[40, 80], [120, 40], [290, 140], [366, 120], [200, 90], [330, 60], [16, 140]]).forEach(([x, y], i) => { html += balloon(x, y, cols[i % 6], 1.1, 14); });
    }

    if (id === "fools") {
      const sun = wide ? [690, 40] : [268, 32];
      html += `<g transform="translate(${sun[0]} ${sun[1]})">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0,-15 V-20" stroke="#e8a23a" stroke-width="2.4" stroke-linecap="round" transform="rotate(${a})"/>`).join("")}<circle r="12" fill="#ffd166" stroke="#c9903a" stroke-width="1.4"/>` +
        `<path d="M-10,-3 H10" stroke="${INK}" stroke-width="1.4"/><path d="M-9.4,-3.4 H-1.6 Q-1.8,2.6 -5.6,2.6 Q-9.2,2.6 -9.4,-3.4Z M1.6,-3.4 H9.4 Q9.2,2.6 5.6,2.6 Q1.8,2.6 1.6,-3.4Z" fill="#3f3a52" stroke="${INK}" stroke-width=".9"/>` +
        `<path d="M-7.8,-2 l1.6,0 M3.2,-2 l1.6,0" stroke="#8fd0f2" stroke-width="1" stroke-linecap="round"/><path d="M-4,6 Q0,9 4,6" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/></g>`;
      if (night) html = "";   // the sun's glasses only while the sun is up
      fly += `<path transform="translate(${12 + blimpOff[0]} ${-2 + blimpOff[1]})" d="M118,32.5 q-3.6,-2.8 -7.4,-.6 q-2,1.4 -3.8,-.6 q.6,3.6 4.4,3.4 q4,-.2 6.8,-2.2 q2.8,2 6.8,2.2 q3.8,.2 4.4,-3.4 q-1.8,2 -3.8,.6 q-3.8,-2.2 -7.4,.6Z" fill="${INK}"/>`;
      // (the sign and its snowman together: 74 wide, centred 8 right of the post)
      const sg = wide ? [[920, 382], [938, 358], [734, 346], [146, 286]] : [[320, 352], [326, 340], [300, 357], [254, 310], [248, 280], [248, 520], [300, 560]];
      P(sg, 1, 58, 36, { m: 1 }).forEach(([x, y]) => {
        // the snowman beside it, right if there is room, else left, else none
        const sx = G.free(x + 36, y, 16, 30, { m: 0 }) ? x + 36 : G.free(x - 36, y, 16, 30, { m: 0 }) ? x - 36 : null;
        front += signpost(x, y, "Snowville", 1.45) + (sx == null ? "" : `<g transform="translate(${sx} ${y}) scale(1.6)"><circle cx="0" cy="-4" r="4" fill="#fbf6ee" ${S}/><circle cx="0" cy="-10.4" r="3" fill="#fbf6ee" ${S}/><path d="M0,-10 l2.6,.6 l-2.6,.6Z" fill="#ff9a3c"/><circle cx="-1" cy="-11" r=".5" fill="${INK}"/><circle cx="1" cy="-11" r=".5" fill="${INK}"/><path d="M-2.6,-13 h5.2 v-1 h-5.2Z M-1.8,-14 v-2.6 h3.6 v2.6Z" fill="#3f3a52"/><path d="M-3.4,1 h6.8" stroke="#8fd0f2" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></g>`);
      });
      // googly eyes on every building, looking every which way
      const eaves = window.TOWN_SEASON && window.TOWN_SEASON.eaves;
      if (eaves) G.blds.forEach(({ id: bid, el }, i) => {
        if (bid === "island" || bid === "speedway") return;
        const w = eaves(el); if (!w || w.width < 24) return;
        const r = Math.min(10, Math.max(5.5, w.width * .17), w.height * .4), cx = w.x + w.width / 2, cy = w.y - r * .1, a = i * 1.7;   // peeking over the eaves, clear of the windows and doors
        const eye = (x) => `<circle cx="${f(x)}" cy="${f(cy)}" r="${f(r)}" fill="#fffaf0" stroke="${INK}" stroke-width="1.5"/><circle cx="${f(x + Math.cos(a) * r * .42)}" cy="${f(cy + Math.sin(a) * r * .42)}" r="${f(r * .52)}" fill="#3f3a52"/><circle cx="${f(x + Math.cos(a) * r * .42 - r * .18)}" cy="${f(cy + Math.sin(a) * r * .42 - r * .18)}" r="${f(r * .14)}" fill="#fffaf0"/>`;
        const g = document.createElementNS(NS, "g"); g.setAttribute("class", "hol hol-lit"); g.setAttribute("aria-hidden", "true"); g.innerHTML = eye(cx - r * 1.08) + eye(cx + r * 1.08); el.appendChild(g);
      });
      // a little flock of rubber ducks in the sea
      (wide ? [[700, 598, 1.9], [760, 640, 1.4], [440, 640, 1.5], [120, 650, 1.4]] : [[250, 590 + D, 1.9], [300, 636 + D, 1.4], [150, 646 + D, 1.5]]).forEach(([dx, dy, dk]) => {
      front += `<g transform="translate(${dx} ${dy}) scale(${dk})"><path d="M-9,0 Q-10,-7 -3,-6 Q-4,-13 2,-13 Q7.4,-13 6.4,-7.4 L10,-7.6 Q8.6,-5 6,-5 Q10,-3 9,0 Q0,3 -9,0Z" fill="#ffd166" ${S}/><circle cx="3.4" cy="-10" r=".8" fill="${INK}"/><path d="M-6,-3 q3,-2 6,0" fill="none" stroke="${INK}" stroke-width=".8"/></g>`; });
      svg.querySelectorAll('[data-b="windmill"] .mv-spin').forEach((e) => { e.style.animationDirection = "reverse"; });
      // the castle friend's joke glasses (specs, nose, moustache), inside the friend's own group so they go where it goes
      // (2026-12-30: that friend now walks in the meadow; town.js draws the glasses onto its walking picture)
      const cb = G.blds.find((b) => b.id === "castle"), mf = svg.querySelector('.friend[data-spot="meadow"]');
      const fr = mf ? [mf, G.rectOf(mf)] : cb && [...svg.querySelectorAll(".friend")].map((e) => [e, G.rectOf(e)]).filter(([, r]) => r && r[3] < cb.r[3] && r[0] < cb.r[2] && r[2] > cb.r[0]).sort((a, b) => a[1][1] - b[1][1])[0];
      if (fr) {
        const r = fr[1], cx = (r[0] + r[2]) / 2, cy = r[1] + (r[3] - r[1]) * .42, k = (r[2] - r[0]) / 32;
        const g = document.createElementNS(NS, "g"); g.setAttribute("class", "hol"); g.setAttribute("aria-hidden", "true");
        g.innerHTML = `<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(1.3 * k)})"><circle cx="-4.4" cy="0" r="3.4" fill="#cfe9f6" fill-opacity=".55" stroke="${INK}" stroke-width="1.3"/><circle cx="4.4" cy="0" r="3.4" fill="#cfe9f6" fill-opacity=".55" stroke="${INK}" stroke-width="1.3"/><path d="M-1,0 H1" stroke="${INK}" stroke-width="1.3"/>` +
          `<ellipse cx="0" cy="3.6" rx="2.2" ry="2.6" fill="#ffb3a0" stroke="${INK}" stroke-width="1"/><path d="M-5,6.6 Q-2.6,5 0,6.4 Q2.6,5 5,6.6 Q2.6,8.2 0,7.2 Q-2.6,8.2 -5,6.6Z" fill="#5a3a26"/></g>`;
        fr[0].appendChild(g);
      }
    }

    add(html, firstB);
    add(front);
    if (fly) { const fl = svg.querySelector(".mv-float"); if (fl) { const g = document.createElementNS(NS, "g"); g.setAttribute("class", "hol"); g.innerHTML = fly; fl.appendChild(g); } }
    if (!still() && (id === "valentine" || id === "birthday")) drifters(svg, id === "valentine" ? "hearts" : "balloons");
    else if (sky) { sky.remove(); sky = null; }
    svg.classList.add("hol-" + id);
  }
  window.TOWN_HOLIDAY.geo = geometry;   // test: TOWN_HOLIDAY.geo(svg, layout).free(x, y, w, h)
  window.TOWN_HOLIDAY.apply = (svg, layout) => { try { apply(svg, layout); } catch (e) { console.warn("town: the holiday look failed", e); } };
})();
