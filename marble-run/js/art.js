/* Marble Run: the drawings, as SVG strings in board units (the board is 320 x 440). House style: flat fills, the
 * warm-brown outline #7a4e32, round joins, no gradients or glow.
 *
 * Look rule (from the design note): every piece the player places is cream with a blue working edge and two screw
 * dots; every fixed part is plain dark wood. The rooms stay calm and low-contrast so the marbles, bells and pieces
 * carry the colour (Jaime, 2026-12-28).
 */
window.MR_ART = (() => {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3", BLUE = "#4f8fb0", BLUE_L = "#9cc7d9", WOOD = "#b07546", WOOD_L = "#c98e5c", GOLD = "#f0b94a";
  const f1 = (n) => Math.round(n * 10) / 10;
  const screw = (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.5" fill="${CREAM}" stroke="${O}" stroke-width="1.3"/><path d="M${f1(x - 1.3)} ${f1(y - 1.3)}L${f1(x + 1.3)} ${f1(y + 1.3)}" stroke="${O}" stroke-width="1" stroke-linecap="round"/>`;

  // ---------------------------------------------------------------- rooms (one per chapter)
  const ROOMS = {
    workshop: { wall: "#f7ecdb", far: "#efe0c8", bench: "#d9b083", benchFront: "#c69866", frame: "#c98a4e", name: "The Workshop" },
    clock: { wall: "#eeeaf3", far: "#e3dcec", bench: "#d4c9de", benchFront: "#bfb2cc", frame: "#9c8cb4", name: "The Clock Tower" },
    saloon: { wall: "#f8e6d2", far: "#f0d6bb", bench: "#c98f5f", benchFront: "#b07a4c", frame: "#b8743f", name: "The Saloon" },
  };
  function room(id) {
    const R = ROOMS[id] || ROOMS.workshop;
    let s = `<rect x="-20" y="-20" width="360" height="480" fill="${R.wall}"/>`;
    if (id === "workshop") {
      // a window with a calm sky, and a pinned plan of a marble run
      s += `<g opacity=".9"><rect x="206" y="150" width="78" height="66" rx="6" fill="#e6f1f2" stroke="${R.far}" stroke-width="5"/><path d="M245 152V214M208 183H282" stroke="${R.far}" stroke-width="4"/>` +
        `<path d="M216 208q8-10 18-6q6-8 16-4" fill="none" stroke="#f3f8f8" stroke-width="5" stroke-linecap="round"/></g>` +
        `<g opacity=".8"><rect x="36" y="286" width="64" height="48" rx="3" fill="#e9eff3" stroke="${R.far}" stroke-width="3"/><path d="M46 298l20 10l20 -4M50 322q12 -8 26 0" fill="none" stroke="#d3dfe8" stroke-width="2.5" stroke-linecap="round"/><circle cx="68" cy="284" r="3" fill="${R.far}"/></g>`;
    } else if (id === "clock") {
      // a big quiet clock face and two gears, all in the wall's own tones
      const ticks = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, c = Math.cos(a), n = Math.sin(a); return `M${f1(160 + c * 78)} ${f1(210 + n * 78)}L${f1(160 + c * 88)} ${f1(210 + n * 88)}`; }).join("");
      s += `<circle cx="160" cy="210" r="98" fill="#f4f1f7" stroke="${R.far}" stroke-width="6"/><path d="${ticks}" stroke="${R.far}" stroke-width="5" stroke-linecap="round"/>` +
        `<g class="mr-hand-m" style="transform-origin:160px 210px"><path d="M160 210V146" stroke="${R.far}" stroke-width="6" stroke-linecap="round"/></g>` +
        `<g class="mr-hand-h" style="transform-origin:160px 210px"><path d="M160 210L196 228" stroke="${R.far}" stroke-width="7" stroke-linecap="round"/></g><circle cx="160" cy="210" r="7" fill="${R.far}"/>` +
        gear(40, 380, 26, R.far, "#f4f1f7") + gear(286, 96, 20, R.far, "#f4f1f7");
    } else if (id === "saloon") {
      // a lucky horseshoe, a cactus in a pot on the counter and a little poster
      s += `<g opacity=".85"><path d="M240 120a22 22 0 1 1 30 0l-6 -6a14 14 0 1 0 -18 0z" fill="${R.far}"/></g>` +
        `<g opacity=".85"><rect x="40" y="168" width="54" height="66" rx="3" fill="#fbf1e4" stroke="${R.far}" stroke-width="3"/><circle cx="67" cy="198" r="13" fill="none" stroke="${R.far}" stroke-width="3"/><circle cx="62" cy="194" r="3" fill="${R.far}"/><path d="M50 222H84" stroke="${R.far}" stroke-width="3" stroke-linecap="round"/></g>` +
        `<path d="M0 340H320" stroke="${R.far}" stroke-width="3" opacity=".7"/>`;
    }
    // the workbench along the bottom (the run ends here)
    s += `<rect x="-20" y="420" width="360" height="40" fill="${R.benchFront}"/><rect x="-20" y="418" width="360" height="9" fill="${R.bench}" stroke="${O}" stroke-width="2"/>`;
    if (id === "saloon") s += cactus(286, 418);
    return s;
  }
  function gear(cx, cy, r, stroke, fill) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a0 = (i / 10) * Math.PI * 2, a1 = a0 + Math.PI / 10, rr = r + 7;
      const p = (a, q) => `${f1(cx + Math.cos(a) * q)} ${f1(cy + Math.sin(a) * q)}`;
      d += (i ? "L" : "M") + p(a0, r) + "L" + p(a0 + 0.06, rr) + "L" + p(a1 - 0.06, rr) + "L" + p(a1, r);
    }
    return `<g class="mr-gear" style="transform-origin:${cx}px ${cy}px"><path d="${d}Z" fill="${fill}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${f1(r * 0.35)}" fill="none" stroke="${stroke}" stroke-width="4"/></g>`;
  }
  function cactus(x, y) {
    return `<g><path d="M${x - 6} ${y - 4}V${y - 34}a6 6 0 0 1 12 0V${y - 4}Z" fill="#8cc79a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M${x + 6} ${y - 18}h5a3 3 0 0 0 3 -3v-7a3 3 0 0 1 6 0v8a7 7 0 0 1 -7 7h-7" fill="#8cc79a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M${x - 11} ${y - 6}h22l-3 8h-16z" fill="#e7a07a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></g>`;
  }

  // ---------------------------------------------------------------- fixed parts (plain dark wood)
  function plank(x1, y1, x2, y2, w, fill, stroke = O, sw = 2.2) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
    return `<path d="M${f1(x1 + nx)} ${f1(y1 + ny)}L${f1(x2 + nx)} ${f1(y2 + ny)}A${w / 2} ${w / 2} 0 0 0 ${f1(x2 - nx)} ${f1(y2 - ny)}L${f1(x1 - nx)} ${f1(y1 - ny)}A${w / 2} ${w / 2} 0 0 0 ${f1(x1 + nx)} ${f1(y1 + ny)}Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  function fixed(f) {
    if (f.k === "peg") return `<g><circle cx="${f.x}" cy="${f.y}" r="7.5" fill="#e0b450" stroke="${O}" stroke-width="2.2"/><circle cx="${f.x}" cy="${f.y}" r="3.4" fill="${WOOD}" stroke="${O}" stroke-width="1.6"/><circle cx="${f.x - 3}" cy="${f.y - 3.4}" r="1.5" fill="#fff4cf"/></g>`;
    // the wall-side end gets a little bracket when it touches the board's edge
    let s = plank(f.x1, f.y1, f.x2, f.y2, 9, WOOD);
    return `<g>${s}</g>`;
  }

  // ---------------------------------------------------------------- the dispenser
  function dispenser(d) {
    const x = d.x, y = d.y;
    if (d.dir === 0) {
      // a hopper above the drop point, with a little gate
      return `<g><path d="M${x - 24} ${y - 22}H${x + 24}L${x + 10} ${y + 2}H${x - 10}Z" fill="#c9b08a" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<rect x="${x - 26}" y="${y - 28}" width="52" height="9" rx="4" fill="#e0b450" stroke="${O}" stroke-width="2.2"/>` +
        `<circle cx="${x - 8}" cy="${y - 10}" r="5.5" fill="#e0574b" stroke="${O}" stroke-width="1.6"/><circle cx="${x + 6}" cy="${y - 11}" r="5.5" fill="#7cae6e" stroke="${O}" stroke-width="1.6"/>` +
        `<rect x="${x - 10}" y="${y}" width="20" height="8" rx="3" fill="#e0b450" stroke="${O}" stroke-width="2.2"/></g>`;
    }
    const m = d.dir < 0 ? `transform="translate(${2 * x} 0) scale(-1 1)"` : "";
    return `<g ${m}><rect x="${x - 26}" y="${y - 16}" width="46" height="32" rx="7" fill="#c9b08a" stroke="${O}" stroke-width="2.4"/>` +
      `<rect x="${x - 18}" y="${y - 22}" width="30" height="9" rx="4" fill="#e0b450" stroke="${O}" stroke-width="2.2"/>` +
      `<rect x="${x + 12}" y="${y + 2}" width="16" height="13" rx="3" fill="#e0b450" stroke="${O}" stroke-width="2.2"/>` +
      `<circle cx="${x - 13}" cy="${y}" r="5.5" fill="#e0574b" stroke="${O}" stroke-width="1.6"/><circle cx="${x}" cy="${y + 2}" r="5.5" fill="#7cae6e" stroke="${O}" stroke-width="1.6"/></g>`;
  }

  // ---------------------------------------------------------------- bells and lanterns
  // a bell centred on its ring zone (x, y): hangs from a little wooden bracket above
  function bellShape(fill = GOLD) {
    return `<path d="M-13 13Q-13 -2 -8 -7Q-4 -11 0 -11Q4 -11 8 -7Q13 -2 13 13Q16.5 14.5 16.5 17.5L-16.5 17.5Q-16.5 14.5 -13 13Z" fill="${fill}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M-6.5 2Q-6 -4.5 -1.8 -6.5" fill="none" stroke="#fff4d6" stroke-width="2.6" stroke-linecap="round"/>` +
      `<circle cx="0" cy="20.5" r="3.8" fill="#c9864a" stroke="${O}" stroke-width="1.8"/><circle cx="0" cy="-12.6" r="3" fill="${fill}" stroke="${O}" stroke-width="1.8"/>`;
  }
  function bell(b, i, num) {
    const x = b.x, y = b.y;
    // hung from a little brass hook screwed into the wall
    return `<g class="bell" data-i="${i}"><path d="M${x} ${y - 27}V${y - 15}" stroke="${O}" stroke-width="2"/>` +
      `<circle cx="${x}" cy="${y - 31}" r="4.2" fill="${WOOD}" stroke="${O}" stroke-width="1.8"/><path d="M${x} ${y - 31}V${y - 26}q0 3 3 3" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>` +
      `<g class="bell-swing" style="transform-origin:${x}px ${y - 14}px"><g transform="translate(${x} ${y})">${bellShape()}</g></g>` +
      `<g class="bell-tick" transform="translate(${x + 15} ${y + 15})"><circle r="6.5" fill="#8fdc9a" stroke="${O}" stroke-width="1.8"/><path d="M-3 0l2 2.4l4 -4.4" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>` +
      (num ? `<text x="${x}" y="${y + 9}" text-anchor="middle" font-size="10" font-weight="600" fill="${O}">${num}</text>` : "") + `</g>`;
  }
  function lantern(l, i) {
    const x = l.x, y = l.y;
    return `<g class="lantern" data-i="${i}"><path d="M${x} -2V${y - 12}" stroke="${O}" stroke-width="1.6"/>` +
      `<circle class="lantern-halo" cx="${x}" cy="${y}" r="17" fill="#fff1b0"/>` +
      `<rect x="${x - 6}" y="${y - 13}" width="12" height="4" rx="2" fill="${WOOD}" stroke="${O}" stroke-width="1.6"/>` +
      `<path class="lantern-glass" d="M${x - 8} ${y - 9}H${x + 8}Q${x + 11} ${y} ${x + 8} ${y + 9}H${x - 8}Q${x - 11} ${y} ${x - 8} ${y - 9}Z" fill="#f6eedd" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path class="lantern-flame" d="M${x} ${y - 4}q3.5 4 0 7q-3.5 -3 0 -7z" fill="#f2a64a"/>` +
      `<rect x="${x - 6}" y="${y + 9}" width="12" height="4" rx="2" fill="${WOOD}" stroke="${O}" stroke-width="1.6"/></g>`;
  }

  // ---------------------------------------------------------------- the pieces (cream, a blue working edge, two screws)
  // drawn at the cell centre (0, 0) for turn 0; the caller rotates by 45 * turns (seesaw and lift draw their own state)
  const COIL = "M-9 9L9 5L-9 1L9 -3L-9 -7";
  function piece(k, o = {}) {
    const t = o.rot | 0;
    switch (k) {
      case "ramp":
        return `<g transform="rotate(${t * 45})"><rect x="-42" y="-5" width="84" height="10" rx="5" fill="${CREAM}" stroke="${O}" stroke-width="2.2"/>` +
          `<path d="M-38 -4.6H38" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/>${screw(-30, 1.5)}${screw(30, 1.5)}</g>`;
      case "chute": {
        // the quarter-pipe band: inner edge radius 56 around (28,-28), 9 thick outside it
        const inner = "M-28 -28A56 56 0 0 0 28 28", band = "M-28 -28A56 56 0 0 0 28 28L28 37A65 65 0 0 1 -37 -28Z";
        return `<g transform="rotate(${t * 45})"><path d="${band}" fill="${CREAM}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<path d="${inner}" fill="none" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/>${screw(-22, 12)}${screw(14, 28)}</g>`;
      }
      case "spring": {
        const sq = o.squash || 0;   // 0..1: the coil pressed down a moment after a launch
        return `<g transform="rotate(${t * 45})"><rect x="-15" y="8" width="30" height="10" rx="4" fill="${CREAM}" stroke="${O}" stroke-width="2.2"/>${screw(-9, 13)}${screw(9, 13)}` +
          `<g transform="translate(0 ${f1(8)}) scale(1 ${f1(1 - sq * 0.45)}) translate(0 ${f1(-8)})"><path d="${COIL}" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 1)"/>` +
          `<path d="${COIL}" fill="none" stroke="${BLUE_L}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 1)"/></g>` +
          `<rect x="-14" y="${f1(-14 + sq * 6)}" width="28" height="8" rx="3.5" fill="${BLUE}" stroke="${O}" stroke-width="2.2"/></g>`;
      }
      case "funnel":
        return `<g><path d="M-39 -28H39L9 10V25H-9V10Z" fill="${CREAM}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
          `<path d="M-37 -27H37" stroke="${BLUE}" stroke-width="3.2" stroke-linecap="round"/><path d="M-26 -16H26" stroke="#efe4d2" stroke-width="2" stroke-linecap="round"/>${screw(-24, -20)}${screw(24, -20)}</g>`;
      case "fan": {
        // a little desk fan; it blows to the right at turn 0. Faint breeze lines show its reach.
        const spin = o.blowing ? " mr-spin-fast" : "";
        return `<g transform="rotate(${t * 45})"><g class="breeze${o.blowing ? " on" : ""}"><path d="M22 -12q20 -5 40 0q20 5 40 0M22 0q24 -5 48 0q24 5 48 0M22 12q20 -5 40 0q20 5 40 0" fill="none" stroke="${BLUE_L}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="7 9"/></g>` +
          `<rect x="-16" y="-15" width="10" height="30" rx="4" fill="${CREAM}" stroke="${O}" stroke-width="2"/>` +
          `<circle cx="2" cy="0" r="15" fill="${CREAM}" stroke="${O}" stroke-width="2.2"/>` +
          `<g class="mr-blades${spin}" style="transform-origin:2px 0px"><path d="M2 0Q-4 -12 4 -13Q7 -7 2 0ZM2 0Q14 -4 13 4Q7 5 2 0ZM2 0Q-2 12 -8 6Q-5 1 2 0Z" fill="${BLUE}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/></g>` +
          `<circle cx="2" cy="0" r="3" fill="${GOLD}" stroke="${O}" stroke-width="1.5"/><path d="M15 -9V9" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/>${screw(-11, -8)}${screw(-11, 8)}</g>`;
      }
      case "seesaw": {
        // o.tilt: -1 left end low, +1 right end low; o.ang: the drawn angle (animated); o.held: the green marble on
        const ang = o.ang !== undefined ? o.ang : (o.tilt < 0 ? -19 : 19);
        const g = o.held ? `<g transform="translate(${o.tilt < 0 ? -32 : 32} -15)">${marble("green", 0)}</g>` : "";
        return `<g><path d="M0 4L11 22H-11Z" fill="${CREAM}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>${screw(0, 15)}` +
          `<g transform="translate(0 4) rotate(${f1(ang)})"><rect x="-42" y="-5" width="84" height="9" rx="4.5" fill="${CREAM}" stroke="${O}" stroke-width="2.2"/>` +
          `<path d="M-38 -4.6H38" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/><path d="M-41 -5V-12M41 -5V-12" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>${g}</g>` +
          `<circle cx="0" cy="4" r="3" fill="${GOLD}" stroke="${O}" stroke-width="1.5"/></g>`;
      }
      case "lift": {
        // a rope lift: two thin posts up 128, a pulley wheel on top, and a cowboy boot (saloon) or bucket that rides up
        const side = o.side || 1, ride = o.ride || 0, by = f1(-ride * 120), boot = o.boot;
        const tipArrow = `<path d="M${10 * side} -146q${14 * side} -6 ${22 * side} 4" fill="none" stroke="${BLUE}" stroke-width="2.6" stroke-linecap="round"/><path d="M${30 * side} -146l${2 * side} 7l${-7 * side} -1" fill="none" stroke="${BLUE}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
        let cup;
        if (boot) {
          cup = `<g transform="scale(${side} 1)"><path d="M-14 -18H8L9 2Q18 4 22 10Q24 15 19 16H-14Q-16 4 -14 -18Z" fill="${CREAM}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
            `<path d="M-14 -15H8" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/><path d="M-9 -6q4 6 0 12M-3 -6q4 6 0 12" fill="none" stroke="${BLUE_L}" stroke-width="1.8" stroke-linecap="round"/>` +
            `<path d="M-14 16v3h9v-3" fill="${WOOD}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
        } else {
          cup = `<path d="M-18 -14H18L15 16H-15Z" fill="${CREAM}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-17 -13H17" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/>${screw(-9, 6)}${screw(9, 6)}`;
        }
        return `<g><path d="M-23 20V-134M23 20V-134" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M-23 20V-134M23 20V-134" stroke="${CREAM}" stroke-width="2.2" stroke-linecap="round"/>` +
          `<path d="M0 -136V${f1(by - 16)}" stroke="${O}" stroke-width="1.8"/>` +
          `<circle cx="0" cy="-136" r="8" fill="${CREAM}" stroke="${O}" stroke-width="2.2"/><circle cx="0" cy="-136" r="2.4" fill="${BLUE}"/>${tipArrow}` +
          `<rect x="-27" y="18" width="54" height="7" rx="3" fill="${CREAM}" stroke="${O}" stroke-width="2"/>` +
          `<g transform="translate(0 ${by})">${cup}</g></g>`;
      }
    }
    return "";
  }
  // a small picture of a piece for the tray and the cards (fits a 64 x 64 box centred at 0,0)
  function icon(k, boot) {
    switch (k) {
      case "ramp": return `<g transform="scale(.62) rotate(-20)">${piece("ramp")}</g>`;
      case "chute": return `<g transform="translate(-2 -2) scale(.66)">${piece("chute")}</g>`;
      case "spring": return `<g transform="scale(1.15)">${piece("spring")}</g>`;
      case "funnel": return `<g transform="scale(.72)">${piece("funnel")}</g>`;
      case "fan": return `<g transform="translate(-4 0) scale(.95)"><g transform="scale(1)">${piece("fan").replace(/<g class="breeze[^]*?<\/g>/, "")}</g></g>`;
      case "seesaw": return `<g transform="translate(0 -4) scale(.66)">${piece("seesaw", { tilt: -1, held: true })}</g>`;
      case "lift": return `<g transform="translate(0 20) scale(.36)">${piece("lift", { side: 1, boot })}</g>`;
    }
    return "";
  }

  // ---------------------------------------------------------------- marbles (flat shapes, one highlight dot)
  // spin: the pattern's turn in degrees (the marble rolls); the highlight stays put
  const MARBLES = [
    { id: "ruby", name: "Cherry Red", at: 0 },
    { id: "blueeye", name: "Blue Cat's-Eye", at: 3 },
    { id: "jupiter", name: "Little Jupiter", at: 6 },
    { id: "greeneye", name: "Green Cat's-Eye", at: 9 },
    { id: "mint", name: "Peppermint Swirl", at: 12 },
    { id: "earth", name: "Tiny Earth", at: 15 },
    { id: "sunset", name: "Sunset Bands", at: 18 },
    { id: "ringed", name: "Ringed Planet", at: 21 },
    { id: "galaxy", name: "Starry Night", at: 24 },
  ];
  let mid = 0;
  function marble(skin, spin = 0, r = 9) {
    const id = "mc" + (++mid), k = r / 9;
    let fill = "#e0574b", pat = "";
    switch (skin) {
      case "green": fill = "#7cae6e"; break;
      case "blueeye": fill = "#dceff6"; pat = `<path d="M-10 1Q-4 -6 0 0Q4 6 10 -1Q4 4 0 1Q-5 -4 -10 1Z" fill="#3f7fc0"/><path d="M-6 -1Q-2 -3 0 0Q2 3 6 1" fill="none" stroke="#8cc3ec" stroke-width="1.4" stroke-linecap="round"/>`; break;
      case "greeneye": fill = "#e5f4df"; pat = `<path d="M-1 -10Q6 -4 0 0Q-6 4 1 10Q-4 4 -1 0Q4 -5 -1 -10Z" fill="#4f9a5e"/><path d="M-2 -6Q2 -3 0 0Q-2 3 2 6" fill="none" stroke="#f3d56a" stroke-width="1.4" stroke-linecap="round"/>`; break;
      case "jupiter": fill = "#f6d9b0"; pat = `<path d="M-10 -4Q0 -1 10 -5V-1Q0 3 -10 0Z" fill="#d98b5a"/><path d="M-10 3Q0 6 10 2V5Q0 9 -10 6Z" fill="#e8b07c"/><path d="M-10 -8Q0 -6 10 -9V-7Q0 -4 -10 -6Z" fill="#e8b07c"/><ellipse cx="3.5" cy="3.4" rx="2.4" ry="1.4" fill="#c4583f"/>`; break;
      case "mint": fill = "#fffaf6"; pat = [0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M0 0Q6 -2 7 -8Q10 -3 6 2Q3 4 0 0Z" fill="#ef6f86"/>`).join(""); break;
      case "earth": fill = "#6fa8dc"; pat = `<path d="M-6 -7Q-1 -9 1 -5Q-1 -2 -5 -2Q-8 -3 -6 -7Z M2 1Q7 -1 8 4Q5 8 1 6Q0 3 2 1Z M-8 3Q-5 2 -4 5Q-6 7 -8 6Z" fill="#7cc46a"/><path d="M-4 -9Q0 -10 4 -9" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`; break;
      case "sunset": fill = "#ffd46a"; pat = `<path d="M-10 0Q0 -3 10 0V4Q0 1 -10 4Z" fill="#f39a5b"/><path d="M-10 4Q0 1 10 4V10H-10Z" fill="#e9738a"/>`; break;
      case "ringed": fill = "#c9b4ea"; pat = `<path d="M-11 2Q0 -6 11 -3L11 0Q0 -3 -11 5Z" fill="#f3d56a"/><circle cx="-3" cy="-4" r="1.6" fill="#ab92d6"/><circle cx="3" cy="5" r="1.2" fill="#ab92d6"/>`; break;
      case "galaxy": fill = "#3d4a7a"; pat = `<path d="M0 0Q5 -1 6 -5Q8 1 2 3Q-4 4 -6 -1Q-4 3 0 0Z" fill="#8d9ad6"/><circle cx="-5" cy="-5" r="1" fill="#fff"/><circle cx="5" cy="5" r="1.1" fill="#fff6c0"/><circle cx="-2" cy="6" r=".8" fill="#fff"/><circle cx="6" cy="-1" r=".7" fill="#fff"/>`; break;
    }
    const inner = pat ? `<clipPath id="${id}"><circle r="8.6"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(${f1(spin)})">${pat}</g></g>` : "";
    return `<g transform="scale(${f1(k)})"><circle r="9" fill="${fill}"/>${inner}<circle r="9" fill="none" stroke="${O}" stroke-width="1.8"/><circle cx="-3.2" cy="-3.6" r="2.2" fill="#fff" opacity=".9"/></g>`;
  }

  // a small marble jar (the menu button and the jar sheet's header)
  function jar(skins) {
    const pos = [[-9, 12], [3, 13], [14, 10], [-4, 2], [9, 1], [-12, -4], [2, -8]];
    let m = "";
    skins.slice(0, pos.length).forEach((s, i) => { m += `<g transform="translate(${pos[i][0]} ${pos[i][1]})">${marble(s, i * 40, 6)}</g>`; });
    return `<g><path d="M-18 -16H18V16Q18 23 11 23H-11Q-18 23 -18 16Z" fill="#eef6f8" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>${m}` +
      `<path d="M-18 -16H18V16Q18 23 11 23H-11Q-18 23 -18 16Z" fill="none" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<rect x="-20" y="-24" width="40" height="9" rx="3" fill="${WOOD_L}" stroke="${O}" stroke-width="2.2"/><path d="M-13 -6V10" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></g>`;
  }

  // the gold star (bonus) and a sparkle
  function star(r = 10, fill = "#ffd45e") {
    let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; d += (i ? "L" : "M") + f1(q * Math.cos(a)) + " " + f1(q * Math.sin(a)); }
    return `<path d="${d}Z" fill="${fill}" stroke="${O}" stroke-width="${f1(Math.max(1.4, r * 0.16))}" stroke-linejoin="round"/>`;
  }
  const sparkle = (s = 1) => `<path transform="scale(${s})" d="M0 -7L1.8 -1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8 -1.8Z" fill="#fff3b0" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`;
  const note = () => `<path d="M0 0V-12L7 -14V-3" fill="none" stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="-2.6" cy="0.6" rx="3.2" ry="2.5" fill="${O}"/><ellipse cx="4.4" cy="-1.6" rx="3.2" ry="2.5" fill="${O}"/>`;

  return { O, ROOMS, room, fixed, plank, dispenser, bell, bellShape, lantern, piece, icon, marble, MARBLES, jar, star, sparkle, note, screw };
})();
