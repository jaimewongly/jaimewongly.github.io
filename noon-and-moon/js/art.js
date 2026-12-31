// All art is drawn in code as small SVGs (original, no outside assets).
// House style: flat retro chibi. Flat fills, one thick warm-brown outline (#7a4e32),
// dot eyes, pink cheeks, no gradients.
window.ART = (() => {
  const O = "#7a4e32";        // the one outline colour
  const BLUSH = "#ffb0c0";
  const SUN = "#ffd45e";      // sun face
  const RAY = "#ffa94d";      // sun rays
  const MOON = "#bdb8f6";     // periwinkle moon (a touch deeper, glow-up 10)
  const STAR = "#fff3a8";
  const SW = 2.2;             // main outline, 40-unit art
  const f = n => n.toFixed(2);

  // House eyes: a tall oval, scaled from the old dot's radius r (house dot ry 6.2 -> s = r / 6.2).
  const eye = (cx, cy, r = 1.6) => {
    const s = r / 6.2;
    return `<ellipse cx="${f(cx)}" cy="${f(cy - s)}" rx="${f(5.33 * s)}" ry="${f(10.4 * s)}" fill="${O}"/>`;
  };

  // 8 chunky rays with rounded tips; their bases hide under the face.
  const rays = (() => {
    let d = "";
    const n = 8, R = 19, cx = 20, cy = 20;
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / n, w = 0.34, t = 0.07;
      const P = (ang, rr) => f(cx + rr * Math.cos(ang)) + " " + f(cy + rr * Math.sin(ang));
      d += `M${P(a - w, 10)} L${P(a - t, R - 1.6)} Q${P(a, R + 0.6)} ${P(a + t, R - 1.6)} L${P(a + w, 10)}Z`;
    }
    return d;
  })();

  // glow-up 10: eight short pale rays between the long ones, so the sun reads as a proper sunburst
  const rays2 = (() => {
    let d = "";
    const n = 8, R = 15.6, cx = 20, cy = 20;
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + Math.PI / n + (k * 2 * Math.PI) / n, w = 0.2;
      const P = (ang, rr) => f(cx + rr * Math.cos(ang)) + " " + f(cy + rr * Math.sin(ang));
      d += `M${P(a - w, 10)} L${P(a, R)} L${P(a + w, 10)}Z`;
    }
    return d;
  })();

  // A crescent: big circle minus a smaller circle offset up-right.
  const crescent = (() => {
    const [x1, y1, r1] = [20, 20, 17], [x2, y2, r2] = [31.6, 16.4, 13];
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(r1 * r1 - a * a);
    const mx = x1 + (a * dx) / d, my = y1 + (a * dy) / d;
    const p = [mx + (h * dy) / d, my - (h * dx) / d], q = [mx - (h * dy) / d, my + (h * dx) / d];
    // outer arc the long way from p to q, then inner arc back
    return `M${f(p[0])} ${f(p[1])} A${r1} ${r1} 0 1 0 ${f(q[0])} ${f(q[1])} A${r2} ${r2} 0 0 1 ${f(p[0])} ${f(p[1])}Z`;
  })();

  const g = (inner, sw = SW) =>
    `<g stroke="${O}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;
  const svg = (body, cls = "") =>
    `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true">${body}</svg>`;

  // mood: "idle" | "worried" | "happy" (+ "sleepy" for the sun during the night sweep)
  const sun = (mood = "idle") => {
    const cheeks = `<ellipse cx="13.4" cy="23" rx="2.3" ry="1.5" fill="${BLUSH}"/><ellipse cx="26.6" cy="23" rx="2.3" ry="1.5" fill="${BLUSH}"/>`;
    let face;
    if (mood === "happy") {
      face = g(`<path d="M14.6 19.8 Q16.3 17.6 18 19.8 M22 19.8 Q23.7 17.6 25.4 19.8" fill="none"/>
        <path d="M17.2 22.6 Q20 26.6 22.8 22.6 Z" fill="${O}"/>`, 1.5);
    } else if (mood === "sleepy") {
      face = g(`<path d="M14.6 19.2 Q16.3 21.2 18 19.2 M22 19.2 Q23.7 21.2 25.4 19.2 M18.6 23.6 Q20 24.8 21.4 23.6" fill="none"/>`, 1.5);
    } else if (mood === "worried") {
      face = eye(16.3, 19.6) + eye(23.7, 19.6) +
        g(`<path d="M14 15.2 L17.6 14.2 M26 15.2 L22.4 14.2 M18.2 24.6 Q20 23.2 21.8 24.6" fill="none"/>`, 1.4);
    } else {
      face = eye(16.3, 19.6) + eye(23.7, 19.6) +
        g(`<path d="M18 22.8 Q20 25 22 22.8" fill="none"/>`, 1.5);
    }
    const shine = `<path d="M12.6 15.6 Q14 12.4 17.4 11.4" fill="none" stroke="#fff0b8" stroke-width="1.6" stroke-linecap="round"/>`;
    return svg(g(`<path d="${rays2}" fill="#ffcf5c"/><path d="${rays}" fill="${RAY}"/><circle cx="20" cy="20" r="12" fill="${SUN}"/>`) + shine + cheeks + face, "pc sun " + mood);
  };

  // The face sits in the middle of the crescent's fat part, eyes level.
  const moon = (mood = "idle") => {
    const cheeks = `<ellipse cx="6.6" cy="24.4" rx="2.1" ry="1.4" fill="${BLUSH}"/><ellipse cx="16.3" cy="24.4" rx="2.1" ry="1.4" fill="${BLUSH}"/>`;
    const eyes = y => eye(8.5, y) + eye(14.4, y);
    let face;
    if (mood === "happy") {
      face = eyes(20.8) + g(`<path d="M10.1 23.8 Q11.45 25.8 12.8 23.8" fill="none"/>`, 1.5);
    } else if (mood === "worried") {
      face = eyes(21.2) + g(`<path d="M6.7 16.7 L9.9 15.9 M16.2 16.7 L13 15.9 M10.3 25.2 Q11.45 24 12.6 25.2" fill="none"/>`, 1.4);
    } else {
      // sleepy: closed-eye smiles
      face = g(`<path d="M6.9 20.6 Q8.5 22.6 10.1 20.6 M12.8 20.6 Q14.4 22.6 16 20.6 M10.6 24.2 Q11.45 25.2 12.3 24.2" fill="none"/>`, 1.5);
    }
    // glow-up 10: two soft craters on the moon's back and a little star tucked in its curve
    const craters = `<circle cx="9.2" cy="30.6" r="1.9" fill="#a39df0"/><circle cx="15.6" cy="33" r="1.2" fill="#a39df0"/><circle cx="7.4" cy="13.6" r="1.3" fill="#a39df0"/>`;
    const tuck = star(30.6, 25.6, 3.6, "#fff3a8").replace('stroke-width="1.4"', 'stroke-width="1.1"');
    return svg(g(`<path d="${crescent}" fill="${MOON}"/>`) + craters + cheeks + face + tuck, "pc moon " + mood);
  };

  function star(cx, cy, R, fill = STAR) {
    let d = "";
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? R * 0.5 : R;
      d += (k ? "L" : "M") + f(cx + rr * Math.cos(a)) + " " + f(cy + rr * Math.sin(a));
    }
    return `<path d="${d}Z" fill="${fill}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
  };

  return { sun, moon, star, O, colors: { SUN, RAY, MOON, BLUSH, STAR } };
})();
