// Snack Snake: the snacks, drawn in code in the same cute flat style as the snake:
// flat colours, one warm brown outline, and little dot-eye faces.
// Each snack draws itself in a 40 x 40 box; the game scales it to fit a square.
(function () {
  const OUT = "#7a4e32";
  const BLUSH = "#ffb0c0";
  const LW = 2.4; // outline width in box units (about 1.7 px on a desktop square)
  let g; // the canvas being drawn on right now

  // Shapes made of several parts are outlined first, then filled on top, so the joins stay clean.
  function blob(parts, fill, lw = LW) {
    g.lineJoin = "round";
    g.lineCap = "round";
    g.strokeStyle = OUT;
    g.lineWidth = lw * 2;
    for (const p of parts) { g.beginPath(); p(); g.stroke(); }
    g.fillStyle = fill;
    for (const p of parts) { g.beginPath(); p(); g.fill(); }
  }
  const circ = (x, y, r) => () => g.arc(x, y, r, 0, Math.PI * 2);
  const rrect = (x, y, w, h, r) => () => {
    // a rounded rectangle (drawn by hand so it works in every browser)
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };
  const poly = (pts) => () => {
    g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath();
  };
  // A happy little face: dot eyes, pink cheeks and a small smile.
  function face(x, y, s = 1, cheeks = true) {
    if (cheeks) {
      g.fillStyle = BLUSH;
      for (const d of [-1, 1]) {
        g.beginPath();
        g.ellipse(x + d * 6.2 * s, y + 2.2 * s, 2.1 * s, 1.4 * s, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = OUT;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.arc(x + d * 3.6 * s, y, 1.45 * s, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = OUT;
    g.lineWidth = 1.4 * s;
    g.lineCap = "round";
    g.beginPath();
    g.arc(x, y + 1.2 * s, 1.7 * s, Math.PI * 0.15, Math.PI * 0.85);
    g.stroke();
  }
  function dots(list, color, r) {
    g.fillStyle = color;
    for (const [x, y] of list) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  }
  function sprinkles(list) {
    g.lineWidth = 1.5;
    g.lineCap = "round";
    for (const [x, y, a, c] of list) {
      g.strokeStyle = c;
      g.beginPath();
      g.moveTo(x - Math.cos(a) * 1.4, y - Math.sin(a) * 1.4);
      g.lineTo(x + Math.cos(a) * 1.4, y + Math.sin(a) * 1.4);
      g.stroke();
    }
  }
  const LEAF = "#86cc68";
  const SPRINKLE = { yellow: "#ffe36a", blue: "#8fd0ff", purple: "#b89cff", white: "#ffffff" };

  const SNACKS = [
    {
      name: "Burger",
      crumbs: ["#f7b05a", "#ffcf4a", "#8f5a3a"],
      draw() {
        blob([rrect(6, 26, 28, 8, 4)], "#f5a94f");
        blob([rrect(5, 21.5, 30, 6, 3)], "#8f5a3a");
        blob([poly([[5, 21], [35, 21], [33, 24], [29, 22.5], [25, 25], [21, 22.5], [17, 25], [13, 22.5], [9, 24.5]])], "#ffcf4a", 1.8);
        blob([() => { g.moveTo(5, 21); g.bezierCurveTo(5, 5, 35, 5, 35, 21); g.closePath(); }], "#f7b05a");
        dots([[12, 12], [19, 9.5], [27, 11.5], [29, 16]], "#fff6e0", 1);
        face(20, 15.5, 0.95);
      },
    },
    {
      name: "Donut",
      crumbs: ["#ff9ec4", SPRINKLE.yellow, SPRINKLE.blue],
      draw() {
        blob([() => { g.arc(20, 21, 15, 0, Math.PI * 2); g.moveTo(24.6, 21); g.arc(20, 21, 4.6, 0, Math.PI * 2, true); }], "#eeb877");
        blob([() => {
          for (let k = 0; k <= 24; k++) {
            const a = (k / 24) * Math.PI * 2;
            const r = 12 + Math.sin(k * 2.1) * 0.9;
            const x = 20 + Math.cos(a) * r, y = 20 + Math.sin(a) * r;
            if (k) g.lineTo(x, y); else g.moveTo(x, y);
          }
          g.closePath();
          g.moveTo(25, 20.5);
          g.arc(20, 20.5, 5, 0, Math.PI * 2, true);
        }], "#ff9ec4", 1.8);
        sprinkles([[11, 15, 0.6, SPRINKLE.yellow], [29, 14, 2.2, SPRINKLE.blue], [13, 26, 2.5, SPRINKLE.purple],
          [28, 25, 0.9, SPRINKLE.yellow], [20, 10.5, 0.1, SPRINKLE.white], [8.8, 20.5, 1.6, SPRINKLE.blue]]);
        face(20, 28.4, 0.75);
      },
    },
    {
      name: "Fries",
      crumbs: ["#ffd04a", "#ff7f86"],
      draw() {
        for (const [x, top, h] of [[11, 8, 14], [15.5, 4.5, 16], [20, 6.5, 14], [24.5, 3.8, 16], [29, 8.5, 13]])
          blob([rrect(x - 2.2, top, 4.4, h + 4, 1.6)], "#ffd04a", 1.9);
        blob([poly([[8, 18], [32, 18], [29, 36], [11, 36]])], "#ff7f86");
        face(20, 26.5, 0.95);
      },
    },
    {
      name: "Hot dog",
      crumbs: ["#f7bd6c", "#ec7a5c", "#ffd93a"],
      draw() {
        blob([rrect(4, 16, 32, 12, 6)], "#f4b562");
        blob([rrect(1.5, 13.5, 37, 9.5, 4.75)], "#ec7a5c");
        g.strokeStyle = "#ffd93a";
        g.lineWidth = 1.8;
        g.lineCap = "round";
        g.lineJoin = "round";
        g.beginPath();
        g.moveTo(7, 17.5);
        for (let k = 1; k <= 8; k++) g.lineTo(7 + k * 3.25, k % 2 ? 15.8 : 19);
        g.stroke();
        blob([rrect(5, 20.5, 30, 12, 6)], "#f7bd6c");
        face(20, 25.6, 0.9);
      },
    },
    {
      name: "Pizza",
      crumbs: ["#ffd46a", "#e7a052", "#ff7a7a"],
      draw() {
        blob([poly([[4.5, 9], [35.5, 9], [20, 37]])], "#ffd46a");
        blob([rrect(3, 4.5, 34, 7.5, 3.75)], "#e7a052");
        blob([circ(11.5, 15.3, 2.6)], "#ff7a7a", 1.4);
        blob([circ(29, 15, 2.6)], "#ff7a7a", 1.4);
        blob([circ(20.5, 30.5, 2.2)], "#ff7a7a", 1.4);
        face(20, 19.5, 0.85);
      },
    },
    {
      name: "Cherries",
      crumbs: ["#ff6f84", LEAF],
      draw() {
        g.strokeStyle = OUT;
        g.lineWidth = 2.2;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(12, 21);
        g.quadraticCurveTo(15, 10, 23, 6);
        g.moveTo(27.5, 21);
        g.quadraticCurveTo(25, 12, 23, 6);
        g.stroke();
        blob([() => { g.moveTo(23, 6); g.quadraticCurveTo(29, 1.5, 34, 5.5); g.quadraticCurveTo(29, 10, 23, 6); g.closePath(); }], LEAF, 1.6);
        blob([circ(12.5, 27, 7.8)], "#ff6f84");
        blob([circ(28, 27, 7.8)], "#ff6f84");
        face(12.5, 27, 0.6, false);
        face(28, 27, 0.6, false);
      },
    },
    {
      name: "Cupcake",
      crumbs: ["#ffaed0", SPRINKLE.yellow, "#8cc6f2"],
      draw() {
        blob([circ(11.5, 21, 6.2), circ(20, 16.5, 8.4), circ(28.5, 21, 6.2), rrect(6, 19, 28, 6, 3)], "#ffaed0");
        blob([circ(20, 7.6, 3.4)], "#ff6f84", 1.6);
        sprinkles([[13, 18.5, 0.6, SPRINKLE.yellow], [26, 17, 2.2, SPRINKLE.blue], [20, 14, 1.4, SPRINKLE.purple],
          [29, 22, 0.4, SPRINKLE.yellow], [11, 22.5, 2.4, SPRINKLE.blue]]);
        blob([poly([[8.5, 23.5], [31.5, 23.5], [28.5, 36], [11.5, 36]])], "#8cc6f2");
        g.strokeStyle = "#6aa6d8";
        g.lineWidth = 1.3;
        for (const x of [14.5, 20, 25.5]) {
          g.beginPath();
          g.moveTo(x, 25);
          g.lineTo(x + (x - 20) * 0.12, 34.5);
          g.stroke();
        }
        face(20, 29, 0.85);
      },
    },
    {
      name: "Apple",
      crumbs: ["#ff7a7e", LEAF],
      draw() {
        g.strokeStyle = OUT;
        g.lineWidth = 2.4;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(20, 13);
        g.quadraticCurveTo(20, 8, 22.5, 4.5);
        g.stroke();
        blob([() => { g.moveTo(22, 8); g.quadraticCurveTo(28, 3, 32.5, 7); g.quadraticCurveTo(27, 11.5, 22, 8); g.closePath(); }], LEAF, 1.6);
        blob([() => {
          g.moveTo(20, 13.5);
          g.bezierCurveTo(26, 9, 35, 12, 34, 23);
          g.bezierCurveTo(33, 33, 26, 37, 20, 34.5);
          g.bezierCurveTo(14, 37, 7, 33, 6, 23);
          g.bezierCurveTo(5, 12, 14, 9, 20, 13.5);
          g.closePath();
        }], "#ff7a7e");
        face(20, 23.5, 1);
      },
    },
    {
      name: "Strawberry",
      crumbs: ["#ff6f82", "#ffe066", LEAF],
      draw() {
        blob([() => {
          g.moveTo(20, 12);
          g.bezierCurveTo(29, 9, 35, 13, 34, 19);
          g.bezierCurveTo(33, 27, 25, 34, 20, 36.5);
          g.bezierCurveTo(15, 34, 7, 27, 6, 19);
          g.bezierCurveTo(5, 13, 11, 9, 20, 12);
          g.closePath();
        }], "#ff6f82");
        dots([[11.5, 18.5], [28.5, 18.5], [14, 29], [26, 29], [20, 32.5], [9.5, 24], [30.5, 24]], "#ffe066", 0.95);
        blob([poly([[11, 12], [15, 10.5], [16.5, 6.5], [20, 9.5], [23.5, 6.5], [25, 10.5], [29, 12], [24, 14.5], [20, 13], [16, 14.5]])], LEAF, 1.7);
        face(20, 22, 0.95);
      },
    },
  ];

  // paint(ctx, size): draw the snack filling a size x size square whose top-left is (0, 0).
  for (const s of SNACKS) {
    const draw = s.draw;
    s.paint = (ctx, size) => {
      g = ctx;
      ctx.save();
      ctx.scale(size / 40, size / 40);
      draw();
      ctx.restore();
    };
    // A picture for the "you ate" list on the game-over card.
    const big = document.createElement("canvas");
    big.width = big.height = 80;
    s.paint(big.getContext("2d"), 80);
    s.url = big.toDataURL();
  }

  window.SNACKS = SNACKS;
})();
