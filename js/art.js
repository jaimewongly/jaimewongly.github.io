// All art is drawn in code as small SVGs (original, no outside assets).
// House style: flat retro chibi. Flat fills, one thick warm-brown outline (#7a4e32),
// dot eyes, pink cheeks, no gradients.
window.ART = (() => {
  const O = "#7a4e32";        // the one outline colour
  const BLUSH = "#ffb0c0";
  const SUN = "#ffd45e";      // sun face
  const RAY = "#ffa94d";      // sun rays
  const MOON = "#c9c8f6";     // soft periwinkle moon
  const STAR = "#fff3a8";
  const SW = 2.2;             // main outline, 40-unit art
  const f = n => n.toFixed(2);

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

  // A crescent: big circle minus a smaller circle offset up-right.
  const crescent = (() => {
    const [x1, y1, r1] = [19.6, 20.6, 17.4], [x2, y2, r2] = [31, 13.4, 12.6];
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
      face = `<circle cx="16.3" cy="19.6" r="1.6" fill="${O}"/><circle cx="23.7" cy="19.6" r="1.6" fill="${O}"/>` +
        g(`<path d="M14 16.4 L17.6 15.4 M26 16.4 L22.4 15.4 M18.2 24.6 Q20 23.2 21.8 24.6" fill="none"/>`, 1.4);
    } else {
      face = `<circle cx="16.3" cy="19.6" r="1.6" fill="${O}"/><circle cx="23.7" cy="19.6" r="1.6" fill="${O}"/>` +
        g(`<path d="M18 22.8 Q20 25 22 22.8" fill="none"/>`, 1.5);
    }
    return svg(g(`<path d="${rays}" fill="${RAY}"/><circle cx="20" cy="20" r="12" fill="${SUN}"/>`) + cheeks + face, "pc sun " + mood);
  };

  const moon = (mood = "idle") => {
    const cheeks = `<ellipse cx="7.2" cy="27" rx="2.1" ry="1.4" fill="${BLUSH}"/><ellipse cx="16.4" cy="30" rx="2.1" ry="1.4" fill="${BLUSH}"/>`;
    let face;
    if (mood === "happy") {
      face = `<circle cx="8.6" cy="23.4" r="1.6" fill="${O}"/><circle cx="14.6" cy="25.6" r="1.6" fill="${O}"/>` +
        g(`<path d="M10 28.4 Q11.4 30.6 13.4 29.6" fill="none"/>`, 1.5);
    } else if (mood === "worried") {
      face = `<circle cx="8.6" cy="23.8" r="1.6" fill="${O}"/><circle cx="14.6" cy="26" r="1.6" fill="${O}"/>` +
        g(`<path d="M6.4 20.6 L9.6 20.4 M16.4 22.4 L13.6 21.6 M10.6 29.8 Q11.8 28.8 13 29.8" fill="none"/>`, 1.4);
    } else {
      // sleepy: closed-eye smiles
      face = g(`<path d="M6.8 23.2 Q8.4 25 10 23.6 M12.9 25.6 Q14.4 27.6 16.2 26.4" fill="none"/>
        <path d="M10.4 28.6 Q11.6 30 13 29.4" fill="none"/>`, 1.5);
    }
    return svg(g(`<path d="${crescent}" fill="${MOON}"/>`) + cheeks + face, "pc moon " + mood);
  };

  const star = (cx, cy, R, fill = STAR) => {
    let d = "";
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? R * 0.5 : R;
      d += (k ? "L" : "M") + f(cx + rr * Math.cos(a)) + " " + f(cy + rr * Math.sin(a));
    }
    return `<path d="${d}Z" fill="${fill}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
  };

  return { sun, moon, star, O, colors: { SUN, RAY, MOON, BLUSH, STAR } };
})();
