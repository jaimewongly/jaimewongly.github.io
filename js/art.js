// All the pictures in the game are drawn here with simple shapes.

// A customer: a round animal friend in a t-shirt. (x, y) = centre of the head, R = head radius.
function drawCritter(g, c, mood, x, y, R) {
  const fur = hex(c.fur), inner = hex(c.inner), dark = 0x4a3437;
  // body / shirt
  g.fillStyle(hex(c.shirt)).fillRoundedRect(x - R * 1.05, y + R * 0.7, R * 2.1, R * 1.25, R * 0.6);
  g.fillStyle(0xffffff, 0.35).fillRoundedRect(x - R * 0.25, y + R * 0.78, R * 0.5, R * 0.18, R * 0.09);
  // ears behind the head
  switch (c.kind) {
    case 'bunny':
      g.fillStyle(fur).fillEllipse(x - R * 0.42, y - R * 1.05, R * 0.48, R * 1.3).fillEllipse(x + R * 0.42, y - R * 1.05, R * 0.48, R * 1.3);
      g.fillStyle(inner).fillEllipse(x - R * 0.42, y - R * 1.0, R * 0.24, R * 0.95).fillEllipse(x + R * 0.42, y - R * 1.0, R * 0.24, R * 0.95);
      break;
    case 'bear':
      g.fillStyle(fur).fillCircle(x - R * 0.72, y - R * 0.68, R * 0.36).fillCircle(x + R * 0.72, y - R * 0.68, R * 0.36);
      g.fillStyle(inner).fillCircle(x - R * 0.72, y - R * 0.68, R * 0.2).fillCircle(x + R * 0.72, y - R * 0.68, R * 0.2);
      break;
    case 'mouse':
      g.fillStyle(fur).fillCircle(x - R * 0.82, y - R * 0.62, R * 0.5).fillCircle(x + R * 0.82, y - R * 0.62, R * 0.5);
      g.fillStyle(inner).fillCircle(x - R * 0.82, y - R * 0.62, R * 0.32).fillCircle(x + R * 0.82, y - R * 0.62, R * 0.32);
      break;
    case 'cat':
    case 'fox': {
      const tall = c.kind === 'fox' ? 1.25 : 1.0;
      g.fillStyle(fur)
        .fillTriangle(x - R * 0.95, y - R * 0.2, x - R * 0.2, y - R * 0.8, x - R * 0.78, y - R * 1.15 * tall)
        .fillTriangle(x + R * 0.95, y - R * 0.2, x + R * 0.2, y - R * 0.8, x + R * 0.78, y - R * 1.15 * tall);
      g.fillStyle(inner)
        .fillTriangle(x - R * 0.78, y - R * 0.45, x - R * 0.38, y - R * 0.78, x - R * 0.72, y - R * 0.98 * tall)
        .fillTriangle(x + R * 0.78, y - R * 0.45, x + R * 0.38, y - R * 0.78, x + R * 0.72, y - R * 0.98 * tall);
      break;
    }
    case 'pig':
      g.fillStyle(inner)
        .fillTriangle(x - R * 0.9, y - R * 0.35, x - R * 0.3, y - R * 0.88, x - R * 0.95, y - R * 1.0)
        .fillTriangle(x + R * 0.9, y - R * 0.35, x + R * 0.3, y - R * 0.88, x + R * 0.95, y - R * 1.0);
      break;
    case 'frog':
      g.fillStyle(fur).fillCircle(x - R * 0.48, y - R * 0.75, R * 0.38).fillCircle(x + R * 0.48, y - R * 0.75, R * 0.38);
      break;
    case 'duck':
      g.fillStyle(fur).fillEllipse(x - R * 0.08, y - R * 1.0, R * 0.22, R * 0.5).fillEllipse(x + R * 0.14, y - R * 0.98, R * 0.2, R * 0.4);
      break;
  }
  // head
  g.fillStyle(fur).fillCircle(x, y, R);
  g.fillStyle(0xffffff, 0.22).fillEllipse(x - R * 0.35, y - R * 0.5, R * 0.7, R * 0.35);
  if (c.kind === 'fox') {
    g.fillStyle(inner).fillEllipse(x - R * 0.42, y + R * 0.38, R * 0.8, R * 0.62).fillEllipse(x + R * 0.42, y + R * 0.38, R * 0.8, R * 0.62);
  }
  if (c.kind === 'bear') g.fillStyle(inner).fillEllipse(x, y + R * 0.38, R * 0.78, R * 0.55);

  // eyes
  const ey = c.kind === 'frog' ? y - R * 0.72 : y - R * 0.05;
  const ex = c.kind === 'frog' ? R * 0.48 : R * 0.38;
  if (c.kind === 'frog') g.fillStyle(0xffffff).fillCircle(x - ex, ey, R * 0.22).fillCircle(x + ex, ey, R * 0.22);
  if (mood === 'happy' || mood === 'wow') {
    g.lineStyle(R * 0.09, dark);
    g.beginPath(); g.arc(x - ex, ey + R * 0.06, R * 0.12, Math.PI * 1.1, Math.PI * 1.9); g.strokePath();
    g.beginPath(); g.arc(x + ex, ey + R * 0.06, R * 0.12, Math.PI * 1.1, Math.PI * 1.9); g.strokePath();
  } else {
    g.fillStyle(dark).fillCircle(x - ex, ey, R * 0.11).fillCircle(x + ex, ey, R * 0.11);
    g.fillStyle(0xffffff).fillCircle(x - ex + R * 0.04, ey - R * 0.04, R * 0.04).fillCircle(x + ex + R * 0.04, ey - R * 0.04, R * 0.04);
    if (mood === 'grumpy') {
      g.lineStyle(R * 0.07, dark);
      g.lineBetween(x - ex - R * 0.14, ey - R * 0.24, x - ex + R * 0.12, ey - R * 0.16);
      g.lineBetween(x + ex + R * 0.14, ey - R * 0.24, x + ex - R * 0.12, ey - R * 0.16);
    }
  }
  // cheeks
  g.fillStyle(0xff8fab, mood === 'grumpy' ? 0.25 : 0.5).fillEllipse(x - R * 0.6, y + R * 0.25, R * 0.3, R * 0.18).fillEllipse(x + R * 0.6, y + R * 0.25, R * 0.3, R * 0.18);

  // snout / beak / nose
  const my = y + R * 0.3;
  if (c.kind === 'duck') {
    g.fillStyle(0xff9e3d).fillEllipse(x, my - R * 0.02, R * 0.56, R * 0.28);
    g.fillStyle(0xe07d22).fillEllipse(x, my + R * 0.08, R * 0.46, R * 0.12);
  } else if (c.kind === 'pig') {
    g.fillStyle(inner).fillEllipse(x, my - R * 0.06, R * 0.5, R * 0.34);
    g.fillStyle(0xd96f86).fillEllipse(x - R * 0.1, my - R * 0.06, R * 0.08, R * 0.12).fillEllipse(x + R * 0.1, my - R * 0.06, R * 0.08, R * 0.12);
  } else if (c.kind !== 'frog') {
    g.fillStyle(c.kind === 'bunny' || c.kind === 'mouse' || c.kind === 'cat' ? 0xff8fab : dark).fillEllipse(x, y + R * 0.14, R * 0.18, R * 0.12);
  }

  // mouth
  if (c.kind !== 'duck') {
    const mY = c.kind === 'pig' ? my + R * 0.2 : my;
    g.lineStyle(R * 0.07, dark);
    if (mood === 'wow') {
      g.fillStyle(dark).fillEllipse(x, mY + R * 0.06, R * 0.22, R * 0.24);
      g.fillStyle(0xff8fab).fillEllipse(x, mY + R * 0.12, R * 0.14, R * 0.08);
    } else if (mood === 'happy') {
      g.beginPath(); g.arc(x, mY - R * 0.02, R * 0.16, Math.PI * 0.1, Math.PI * 0.9); g.strokePath();
    } else if (mood === 'meh' || mood === 'grumpy') {
      g.beginPath(); g.arc(x, mY + R * 0.14, R * 0.12, Math.PI * 1.15, Math.PI * 1.85); g.strokePath();
    } else {
      // little "w" mouth
      g.beginPath(); g.arc(x - R * 0.07, mY, R * 0.07, 0, Math.PI); g.strokePath();
      g.beginPath(); g.arc(x + R * 0.07, mY, R * 0.07, 0, Math.PI); g.strokePath();
    }
  }
}

// One topping. s = scale (1 = normal size on a pizza).
function drawTopping(g, id, x, y, s = 1, rot = 0) {
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const P = (dx, dy) => ({ x: x + (dx * cos - dy * sin) * s, y: y + (dx * sin + dy * cos) * s });
  switch (id) {
    case 'pepperoni': {
      g.fillStyle(0xa8322d).fillCircle(x, y + 1.5 * s, 15 * s);
      g.fillStyle(0xd64541).fillCircle(x, y, 15 * s);
      g.fillStyle(0xb5332f);
      [[-6, -5], [5, -3], [-2, 6], [7, 6], [-7, 3]].forEach(([dx, dy]) => { const p = P(dx, dy); g.fillCircle(p.x, p.y, 2.2 * s); });
      g.fillStyle(0xffffff, 0.25).fillEllipse(x - 5 * s, y - 7 * s, 9 * s, 4 * s);
      break;
    }
    case 'mushroom': {
      const pts = [];
      for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; pts.push(P(Math.cos(a) * 15, Math.sin(a) * 12 - 1)); }
      pts.push(P(15, 1), P(-15, 1));
      g.fillStyle(0xc9a27e).fillPoints(pts, true);
      g.fillStyle(0xf3e3cf).fillPoints([P(-6, 0), P(6, 0), P(5, 13), P(-5, 13)], true);
      g.fillStyle(0xe8d3b8).fillPoints([P(-13, -1), P(13, -1), P(13, 2), P(-13, 2)], true);
      break;
    }
    case 'olive': {
      g.fillStyle(0x2f2a33).fillCircle(x, y, 10 * s);
      g.fillStyle(0x5b4f63).fillCircle(x - 2 * s, y - 2 * s, 7 * s);
      g.fillStyle(0x2f2a33).fillCircle(x, y, 4.5 * s);
      g.fillStyle(0xd9c2a0).fillCircle(x, y, 3.6 * s);
      break;
    }
    case 'pepper': {
      g.lineStyle(6 * s, 0x3f9a45);
      g.beginPath(); g.arc(x, y, 12 * s, rot + 0.5, rot + Math.PI * 2 - 0.3); g.strokePath();
      g.lineStyle(2.5 * s, 0x7fd07f);
      g.beginPath(); g.arc(x, y, 12 * s, rot + 0.8, rot + Math.PI * 1.2); g.strokePath();
      break;
    }
    case 'pineapple': {
      g.fillStyle(0xe0a72a).fillPoints([P(-14, 8), P(14, 8), P(0, -14)], true);
      g.fillStyle(0xffd75e).fillPoints([P(-11, 6), P(11, 6), P(0, -10)], true);
      g.fillStyle(0xfff0a8).fillPoints([P(-5, 4), P(5, 4), P(0, -4)], true);
      break;
    }
    case 'basil': {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, a = t * Math.PI * 2;
        pts.push(P(Math.cos(a) * 15, Math.sin(a) * 8 * (1 - 0.4 * Math.cos(a))));
      }
      g.fillStyle(0x2f8f46).fillPoints(pts, true);
      g.lineStyle(1.6 * s, 0x8fdc9a).lineBetween(P(-12, 0).x, P(-12, 0).y, P(12, 0).x, P(12, 0).y);
      break;
    }
  }
}

// Sunny, the pizza-slice mascot of the shop.
function drawMascot(g, x, y, s) {
  const tri = [new Phaser.Math.Vector2(x - 70 * s, y - 60 * s), new Phaser.Math.Vector2(x + 70 * s, y - 60 * s), new Phaser.Math.Vector2(x, y + 95 * s)];
  g.fillStyle(0xffd46b).fillPoints(tri, true);
  // drips of cheese
  g.fillStyle(0xffe08a).fillCircle(x - 30 * s, y - 10 * s, 12 * s).fillCircle(x + 34 * s, y + 4 * s, 10 * s);
  // crust
  g.fillStyle(0xd9944a).fillRoundedRect(x - 82 * s, y - 84 * s, 164 * s, 34 * s, 17 * s);
  g.fillStyle(0xf0b46a).fillRoundedRect(x - 74 * s, y - 80 * s, 148 * s, 14 * s, 7 * s);
  // pepperoni
  drawTopping(g, 'pepperoni', x - 32 * s, y - 28 * s, 1.0 * s);
  drawTopping(g, 'pepperoni', x + 28 * s, y - 32 * s, 0.9 * s);
  drawTopping(g, 'pepperoni', x + 4 * s, y + 50 * s, 0.7 * s);
  // face
  const dark = 0x5a3d3a;
  g.fillStyle(dark).fillCircle(x - 17 * s, y + 4 * s, 6 * s).fillCircle(x + 17 * s, y + 4 * s, 6 * s);
  g.fillStyle(0xffffff).fillCircle(x - 15 * s, y + 2 * s, 2.2 * s).fillCircle(x + 19 * s, y + 2 * s, 2.2 * s);
  g.fillStyle(0xff8fab, 0.6).fillEllipse(x - 30 * s, y + 16 * s, 14 * s, 8 * s).fillEllipse(x + 30 * s, y + 16 * s, 14 * s, 8 * s);
  g.lineStyle(4 * s, dark);
  g.beginPath(); g.arc(x, y + 14 * s, 9 * s, Math.PI * 0.15, Math.PI * 0.85); g.strokePath();
}

// A cute oven. (x, y) = centre of the window. Returns nothing; draws body + window frame.
function drawOven(g, x, y, w, h, level, glow) {
  const bodyColors = [0xf08a6b, 0xc9744f, 0x9aa5b1, 0xf2c14e];
  const body = bodyColors[Math.min(level, 3)];
  g.fillStyle(0x000000, 0.1).fillRoundedRect(x - w / 2, y - h / 2 + 8, w, h, 40);
  g.fillStyle(body).fillRoundedRect(x - w / 2, y - h / 2, w, h, 40);
  if (level === 1) {
    // brick pattern
    g.fillStyle(0xb0613f, 0.6);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) {
      const bx = x - w / 2 + 14 + c * (w - 28) / 9 + (r % 2) * 12, by = y - h / 2 + 14 + r * (h - 28) / 8;
      if (bx < x + w / 2 - 34) g.fillRoundedRect(bx, by, (w - 28) / 9 - 6, (h - 28) / 8 - 6, 3);
    }
  }
  g.fillStyle(0xffffff, 0.2).fillRoundedRect(x - w / 2 + 16, y - h / 2 + 12, w - 32, 22, 11);
  // window
  const ww = w * 0.72, wh = h * 0.58;
  g.fillStyle(0x3a2a2a).fillRoundedRect(x - ww / 2, y - wh / 2 + 18, ww, wh, 26);
  g.fillStyle(0xff8a3d, 0.25 + glow * 0.55).fillRoundedRect(x - ww / 2 + 8, y - wh / 2 + 26, ww - 16, wh - 16, 20);
  // knobs
  g.fillStyle(0xfff3e6).fillCircle(x - w * 0.3, y - h / 2 + 52, 14).fillCircle(x - w * 0.18, y - h / 2 + 52, 14);
  g.fillStyle(0x5a3d3a).fillRect(x - w * 0.3 - 2, y - h / 2 + 40, 4, 12).fillRect(x - w * 0.18 - 2, y - h / 2 + 40, 4, 12);
  // little light
  g.fillStyle(glow > 0.02 ? 0xff5a5a : 0x9b6b6b).fillCircle(x + w * 0.3, y - h / 2 + 52, 9);
  // feet
  g.fillStyle(0x5a3d3a).fillRoundedRect(x - w / 2 + 30, y + h / 2 - 4, 40, 18, 8).fillRoundedRect(x + w / 2 - 70, y + h / 2 - 4, 40, 18, 8);
  if (level >= 3) {
    g.fillStyle(0xffffff, 0.8);
    g.fillPoints(starPoints(x + w / 2 - 34, y - h / 2 + 30, 12, 5), true);
    g.fillPoints(starPoints(x - w / 2 + 30, y + h / 2 - 40, 9, 4), true);
  }
}

// Icons for the shop.
function drawShopIcon(g, icon, x, y, s = 1) {
  switch (icon) {
    case 'oven': drawOven(g, x, y - 4 * s, 90 * s, 74 * s, 1, 0.5); break;
    case 'ladle':
      g.lineStyle(9 * s, 0xa3807a).lineBetween(x + 6 * s, y - 4 * s, x + 32 * s, y - 36 * s);
      g.fillStyle(0xb6bcc6).fillCircle(x - 8 * s, y + 10 * s, 22 * s);
      g.fillStyle(0xef5b5b).fillEllipse(x - 8 * s, y + 4 * s, 34 * s, 14 * s);
      break;
    case 'counter':
      g.fillStyle(0xe3a86b).fillRoundedRect(x - 40 * s, y - 6 * s, 80 * s, 16 * s, 6 * s);
      g.fillStyle(0xc98a4f).fillRect(x - 32 * s, y + 10 * s, 8 * s, 26 * s).fillRect(x + 24 * s, y + 10 * s, 8 * s, 26 * s);
      g.fillStyle(0xff9fb2).fillRoundedRect(x - 30 * s, y - 22 * s, 60 * s, 18 * s, 9 * s);
      g.fillStyle(0xfff3a8).fillRoundedRect(x + 12 * s, y - 46 * s, 18 * s, 26 * s, 4 * s);
      g.fillStyle(0xffd75e).fillRect(x + 12 * s, y - 36 * s, 18 * s, 14 * s);
      break;
    case 'lights': {
      g.lineStyle(3 * s, 0x6b8f5a);
      const pts = [];
      for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push({ x: x - 44 * s + t * 88 * s, y: y - 10 * s + Math.sin(t * Math.PI) * 22 * s }); }
      g.strokePoints(pts);
      [0xffd166, 0xff8fab, 0x8fd3ff, 0xb5e48c, 0xffd166].forEach((c, i) => {
        const p = pts[2 + i * 4];
        g.fillStyle(c, 0.35).fillCircle(p.x, p.y + 8 * s, 11 * s);
        g.fillStyle(c).fillCircle(p.x, p.y + 8 * s, 6 * s);
      });
      break;
    }
    case 'plants':
      g.fillStyle(0x4fb36b).fillEllipse(x - 14 * s, y - 18 * s, 22 * s, 40 * s).fillEllipse(x + 14 * s, y - 18 * s, 22 * s, 40 * s).fillEllipse(x, y - 28 * s, 22 * s, 44 * s);
      g.fillStyle(0xe58f65).fillRoundedRect(x - 26 * s, y, 52 * s, 34 * s, 8 * s);
      g.fillStyle(0xf2a37e).fillRect(x - 30 * s, y - 2 * s, 60 * s, 10 * s);
      break;
    case 'ovenplus':
      drawOven(g, x - 6 * s, y - 4 * s, 80 * s, 66 * s, 0, 0.5);
      drawPlusBadge(g, x + 30 * s, y + 26 * s, s);
      break;
    case 'ovenspeed':
      drawOven(g, x - 6 * s, y - 4 * s, 80 * s, 66 * s, 2, 0.9);
      drawBolt(g, x + 30 * s, y + 24 * s, s);
      break;
    case 'doughplus':
      drawDoughMaker(g, x - 6 * s, y, 70 * s, 70 * s);
      drawPlusBadge(g, x + 30 * s, y + 26 * s, s);
      break;
    case 'doughspeed':
      drawDoughMaker(g, x - 6 * s, y, 70 * s, 70 * s);
      drawBolt(g, x + 30 * s, y + 24 * s, s);
      break;
    case 'topspeed':
      g.fillStyle(hex(THEME.woodDark)).fillRect(x - 32 * s, y + 6 * s, 8 * s, 30 * s).fillRect(x + 24 * s, y + 6 * s, 8 * s, 30 * s);
      g.fillStyle(hex(THEME.wood)).fillRoundedRect(x - 42 * s, y - 8 * s, 84 * s, 18 * s, 6 * s);
      g.fillStyle(0xe7a956).fillEllipse(x - 8 * s, y - 14 * s, 44 * s, 14 * s);
      g.fillStyle(0xd9412f).fillEllipse(x - 8 * s, y - 15 * s, 34 * s, 9 * s);
      drawTopping(g, 'pepperoni', x - 14 * s, y - 34 * s, 0.6 * s);
      drawTopping(g, 'mushroom', x + 6 * s, y - 40 * s, 0.6 * s);
      drawBolt(g, x + 30 * s, y + 24 * s, s);
      break;
    case 'table':
      g.fillStyle(hex(THEME.woodDark)).fillRect(x - 32 * s, y + 6 * s, 8 * s, 30 * s).fillRect(x + 24 * s, y + 6 * s, 8 * s, 30 * s);
      g.fillStyle(hex(THEME.wood)).fillRoundedRect(x - 42 * s, y - 8 * s, 84 * s, 18 * s, 6 * s);
      g.fillStyle(0xe7a956).fillEllipse(x - 8 * s, y - 14 * s, 44 * s, 14 * s);
      g.fillStyle(0xd9412f).fillEllipse(x - 8 * s, y - 15 * s, 34 * s, 9 * s);
      drawPlusBadge(g, x + 30 * s, y + 26 * s, s);
      break;
    case 'shoes':
      [[-16, 0], [16, 8]].forEach(([dx, dy]) => {
        g.fillStyle(0x4aa3df).fillRoundedRect(x + (dx - 18) * s, y + (dy - 12) * s, 34 * s, 22 * s, 10 * s);
        g.fillStyle(0xffffff).fillRoundedRect(x + (dx - 20) * s, y + (dy + 6) * s, 40 * s, 8 * s, 4 * s);
        g.fillStyle(0xffffff).fillRect(x + (dx - 6) * s, y + (dy - 8) * s, 3 * s, 10 * s).fillRect(x + (dx + 1) * s, y + (dy - 8) * s, 3 * s, 10 * s);
      });
      break;
    case 'tray':
      g.fillStyle(0xb6bcc6).fillEllipse(x, y + 10 * s, 92 * s, 26 * s);
      g.fillStyle(0xdfe3ea).fillEllipse(x, y + 6 * s, 84 * s, 20 * s);
      g.fillStyle(0xe7a956).fillEllipse(x - 18 * s, y, 34 * s, 12 * s).fillEllipse(x + 18 * s, y - 2 * s, 34 * s, 12 * s);
      g.fillStyle(0xd9412f).fillEllipse(x - 18 * s, y - 1 * s, 26 * s, 8 * s).fillEllipse(x + 18 * s, y - 3 * s, 26 * s, 8 * s);
      break;
    default:
      drawTopping(g, icon, x, y, 2 * s, 0.3);
  }
}

// The shop front: an awning and a window to the street, behind the counter.
function drawCounterScene(g, x, y, w, h, lights, plants) {
  // wall
  g.fillStyle(0xfff3e6).fillRoundedRect(x, y, w, h, 26);
  // window to the sunny street
  const wx = x + w * 0.12, wy = y + 46, ww = w * 0.76, wh = h * 0.52;
  g.fillStyle(hex(THEME.sky)).fillRoundedRect(wx, wy, ww, wh, 18);
  g.fillStyle(0xffffff, 0.9).fillCircle(wx + ww * 0.25, wy + wh * 0.35, 16).fillCircle(wx + ww * 0.25 + 20, wy + wh * 0.35 - 8, 20).fillCircle(wx + ww * 0.25 + 42, wy + wh * 0.35, 16);
  g.fillStyle(0xffd166).fillCircle(wx + ww * 0.82, wy + wh * 0.28, 20);
  g.fillStyle(0x9be3a6).fillRoundedRect(wx, wy + wh * 0.72, ww, wh * 0.28, { tl: 0, tr: 0, bl: 18, br: 18 });
  g.lineStyle(8, 0xffffff).strokeRoundedRect(wx, wy, ww, wh, 18);
  // awning
  const stripes = 8, sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    g.fillStyle(i % 2 ? 0xffffff : hex(THEME.red));
    g.fillRect(x + i * sw, y, sw, 34);
    g.fillCircle(x + i * sw + sw / 2, y + 34, sw / 2);
  }
  if (lights) {
    const pts = [];
    for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push({ x: x + 10 + t * (w - 20), y: y + 64 + Math.sin(t * Math.PI * 3) * 10 }); }
    g.lineStyle(2, 0x6b8f5a).strokePoints(pts);
    const cols = [0xffd166, 0xff8fab, 0x8fd3ff, 0xb5e48c];
    for (let i = 1; i < 30; i += 3) {
      const p = pts[i];
      g.fillStyle(cols[(i / 3 | 0) % 4], 0.35).fillCircle(p.x, p.y + 6, 9);
      g.fillStyle(cols[(i / 3 | 0) % 4]).fillCircle(p.x, p.y + 6, 4.5);
    }
  }
  // counter top (in front of the customer, drawn later by the caller)
  if (plants) {
    drawShopIcon(g, 'plants', x + 40, y + h - 120, 0.9);
    drawShopIcon(g, 'plants', x + w - 40, y + h - 120, 0.9);
  }
}

function drawCounterTop(g, x, y, w) {
  g.fillStyle(0x000000, 0.08).fillRoundedRect(x - 6, y + 8, w + 12, 40, 12);
  g.fillStyle(hex(THEME.wood)).fillRoundedRect(x - 6, y, w + 12, 40, 12);
  g.fillStyle(0xffffff, 0.25).fillRoundedRect(x, y + 5, w, 9, 4);
  g.fillStyle(hex(THEME.woodDark)).fillRect(x + 4, y + 40, w - 8, 22);
}

function drawPlusBadge(g, x, y, s = 1) {
  g.fillStyle(hex(THEME.mintDark)).fillCircle(x, y, 13 * s);
  g.fillStyle(0xffffff).fillRect(x - 7 * s, y - 2 * s, 14 * s, 4 * s).fillRect(x - 2 * s, y - 7 * s, 4 * s, 14 * s);
}

function drawBolt(g, x, y, s = 1) {
  g.fillStyle(hex(THEME.sunDark)).fillCircle(x, y, 13 * s);
  g.fillStyle(0xffffff).fillPoints([
    { x: x + 2 * s, y: y - 9 * s }, { x: x - 6 * s, y: y + 2 * s }, { x: x - 0.5 * s, y: y + 2 * s },
    { x: x - 2 * s, y: y + 9 * s }, { x: x + 6 * s, y: y - 2 * s }, { x: x + 0.5 * s, y: y - 2 * s },
  ], true);
}

// The dough maker: a friendly machine that makes sauced-and-cheesed bases. (x, y) = centre.
function drawDoughMaker(g, x, y, w, h) {
  g.fillStyle(0x000000, 0.1).fillRoundedRect(x - w / 2, y - h / 2 + 6, w, h, 14);
  g.fillStyle(0x9fd8c4).fillRoundedRect(x - w / 2, y - h / 2, w, h, 14);
  g.fillStyle(0xffffff, 0.3).fillRoundedRect(x - w / 2 + 6, y - h / 2 + 5, w - 12, h * 0.18, 8);
  g.fillStyle(0x5c9e88).fillRoundedRect(x - w * 0.32, y - h * 0.12, w * 0.64, h * 0.34, 8);
  g.fillStyle(0xfff3e0).fillEllipse(x, y + h * 0.05, w * 0.48, h * 0.18);
  g.fillStyle(0xffffff).fillCircle(x - w * 0.12, y - h * 0.62, w * 0.14).fillCircle(x + w * 0.04, y - h * 0.68, w * 0.17).fillCircle(x + w * 0.18, y - h * 0.6, w * 0.12);
}
