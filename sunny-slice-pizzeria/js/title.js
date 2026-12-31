// The front door: the pizzeria from the street (an awning, the shop window with the wood-fired oven glowing
// inside), Lion the chef out front on his own with a fresh pizza (a bench and the tomato delivery beside him), the shop sign, and the way in.

function stageOf(scene) {
  const portrait = isPortrait(scene);
  return { portrait, W: portrait ? 720 : 1280, H: portrait ? 1280 : 720 };
}

// A cast friend's picture, added once it has been drawn (they're made on the spot, in their closet outfit).
function addFriend(scene, id, mood, x, y, scale, depth) {
  const B = PIZZA_CAST.BOX, key = 'cast-' + id + '-' + mood;
  const im = scene.add.image(x, y, '__WHITE').setVisible(false).setDepth(depth || 0);
  const res = Math.min(2.5, PIZZA_ART.RES);
  PIZZA_CAST.texture(scene, key, PIZZA_CAST.svg(id, mood), B.w * scale * res, B.h * scale * res, () => {
    if (!im.scene) return;
    im.setTexture(key).setOrigin(0.5, (B.feet - B.top) / B.h).setDisplaySize(B.w * scale, B.h * scale).setVisible(true);
  });
  return im;
}

// Lion the chef, feet at (x, y). mood: 'wait' or 'happy'. hold: a pizza [size, toppings] on a peel in his paws.
function addChef(scene, x, y, scale, mood, hold) {
  const F = PIZZA_CAST.CHEF, c = scene.add.container(x, y);
  c.add(scene.add.image(0, 0, PIZZA_CAST.chefKey(mood)).setOrigin(0.5, (F.feet - F.top) / F.h).setDisplaySize(F.w * scale, F.h * scale));
  if (hold) {
    const hy = -40 * scale, r = 40 * scale;
    c.add(scene.add.image(0, hy, 'plate').setDisplaySize(r * 2.6, r * 2.6));
    c.add(scene.add.image(0, hy, 'pizza-' + hold[0] + '-baked').setDisplaySize(r * 2 * 160 / 144, r * 2 * 160 / 144));
    const spots = [[0, -0.52], [0.5, -0.16], [0.31, 0.43], [-0.31, 0.43], [-0.5, -0.16], [0, 0]];
    spots.forEach(([dx, dy], i) => c.add(scene.add.image(dx * r, hy + dy * r, 'top-' + hold[1][i % hold[1].length]).setDisplaySize(r * 0.58, r * 0.58).setRotation((i % 3 - 1) * 0.3)));
    c.add(scene.add.image(0, hy, 'chef-paws').setDisplaySize(120 * scale * 1.22, 40 * scale * 1.22));
  }
  return c;
}

class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  preload() {
    Object.keys(DECOR_PREVIEW).forEach(k => delete DECOR_PREVIEW[k]); PIZZA_ART.preload(this); PIZZA_CAST.preloadChef(this, 330 * Math.min(2.5, PIZZA_ART.RES));
    const r = Math.min(2, PIZZA_ART.RES);
    [['storefront', PIZZA_ART.storefront(), 700, 560], ['a-board', PIZZA_ART.aBoard(), 110, 150]].forEach(([k, text, w, h]) => {
      if (!this.textures.exists(k)) this.load.svg(k, URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' })), { width: Math.round(w * r), height: Math.round(h * r) });
    });
  }

  // The street at golden hour (2026-12-30 glow-up): a dusk sky over the roofline, the pizzeria's terracotta plaster
  // with bricks showing through, festoon lights, a wall lamp with its warm pool of light, a dark base under the
  // wall, and the pavement the friends stand on. Flat fills only: the glows are rings of plain colour.
  drawStreet(floor) {
    const v = this.view, g = this.add.graphics(), x0 = v.x - 4, x1 = v.x + v.w + 4, bot = v.y + v.h + 4, portrait = isPortrait(this);
    const top = v.y - 4, roof = 66;
    // the evening sky: deep plum, a rosy band where the sun went down, a few stars and a little moon
    g.fillStyle(0x4b3654).fillRect(x0, top, x1 - x0, roof - top);
    g.fillStyle(0x8a4d5e).fillRect(x0, roof - 16, x1 - x0, 16);
    g.fillStyle(0xf3d98e);
    [[300, 18], [470, 40], [640, 14], [760, 34], [1000, 20], [1120, 40], [-60, 26], [1380, 22]].forEach(([x, y]) => g.fillCircle(x, y, 3));
    g.fillStyle(0xf7e7bd).fillCircle(560, 28, 15);
    g.fillStyle(0x4b3654).fillCircle(568, 23, 13);
    // the cornice along the top of the wall, with a row of little blocks under it
    g.fillStyle(0x9a553b).fillRect(x0, roof, x1 - x0, 16);
    g.lineStyle(LINE, OLN).lineBetween(x0, roof, x1, roof).lineBetween(x0, roof + 16, x1, roof + 16);
    // the plaster wall
    g.fillStyle(0xbf6f4c).fillRect(x0, roof + 18, x1 - x0, floor - roof - 18);
    g.fillStyle(0x9a553b);
    for (let x = Math.floor(x0 / 160) * 160 + 40; x < x1; x += 160) {
      g.fillRoundedRect(x - 9, roof + 14, 18, 16, 4);
      g.lineStyle(3, OLN).strokeRoundedRect(x - 9, roof + 14, 18, 16, 4);
    }
    // bricks showing through where the plaster has worn away, in little patches
    const brick = (x, y, w = 46) => {
      g.fillStyle(0xd3875f).fillRoundedRect(x, y, w, 20, 4);
      g.lineStyle(2.5, 0x93502f).strokeRoundedRect(x, y, w, 20, 4);
    };
    const patch = (x, y, rows) => rows.forEach((n, r) => { for (let i = 0; i < n; i++) brick(x + i * 50 + (r % 2) * 25, y + r * 24); });
    if (!portrait) {
      patch(1186, 352, [1, 2, 1]);
      patch(650, 270, [1, 1]);
      patch(1100, 520, [1]);
      patch(-120, 300, [2, 1, 2]);
      patch(1340, 140, [1, 2]);
    } else {
      patch(40, 110, [2, 1]); patch(560, 160, [1, 2]);
    }
    // the dark base along the bottom of the wall, under a wooden rail
    g.fillStyle(0x9a5b3c).fillRect(x0, floor - 72, x1 - x0, 72);
    g.fillStyle(0xb97a4c).fillRect(x0, floor - 80, x1 - x0, 10);
    g.lineStyle(LINE, OLN).lineBetween(x0, floor - 80, x1, floor - 80).lineBetween(x0, floor - 70, x1, floor - 70);
    // the pavement: warm stone slabs, and the kerb
    g.fillStyle(0xdcbb92).fillRect(x0, floor, x1 - x0, bot - floor);
    g.fillStyle(0xc49e74).fillRect(x0, floor, x1 - x0, 10);
    g.lineStyle(2.5, 0xc4a07a);
    for (let x = Math.floor(x0 / 120) * 120; x < x1; x += 120) g.lineBetween(x, floor + 10, x - 20, bot);
    for (let y = floor + 62; y < bot; y += 70) g.lineBetween(x0, y, x1, y);
    g.lineStyle(LINE + 1, OLN).lineBetween(x0, floor, x1, floor);
    if (portrait) return;
    // festoon lights strung along the top of the wall, each bulb with its own small glow
    const lights = this.add.graphics().setDepth(0.4);
    const sag = (xa, xb, dip) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push({ x: xa + (xb - xa) * t, y: 96 + dip * 4 * t * (1 - t) }); }
      lights.lineStyle(3, OLN).strokePoints(pts);
      for (let i = 2; i < 24; i += 4) {
        const p = pts[i];
        lights.fillStyle(0xe3a07a).fillCircle(p.x, p.y + 12, 12);
        lights.fillStyle(0x5a4636).fillRect(p.x - 4, p.y, 8, 6);
        lights.fillStyle(0xf5cd6e).fillCircle(p.x, p.y + 12, 7);
        lights.lineStyle(2.5, OLN).strokeCircle(p.x, p.y + 12, 7);
      }
    };
    sag(x0 - 40, 250, 20); sag(250, 690, 24);
    // the wall lamp by the sign, with its warm pool of light on the plaster
    const lx = 1226, ly = 236;
    g.fillStyle(0xcd805a).fillCircle(lx, ly + 22, 92);
    g.fillStyle(0xd9926a).fillCircle(lx, ly + 22, 64);
    g.fillStyle(0xe6a67c).fillCircle(lx, ly + 22, 40);
    const lamp = this.add.graphics().setDepth(0.4);
    lamp.lineStyle(5, OLN).lineBetween(lx + 34, ly - 40, lx + 34, ly - 8).lineBetween(lx + 34, ly - 40, lx, ly - 40).lineBetween(lx, ly - 40, lx, ly - 18);
    lamp.fillStyle(0x5a4636).fillRoundedRect(lx - 20, ly - 20, 40, 12, 5);
    lamp.lineStyle(3.5, OLN).strokeRoundedRect(lx - 20, ly - 20, 40, 12, 5);
    lamp.fillStyle(0xf5cd6e).fillRoundedRect(lx - 15, ly - 8, 30, 46, 8);
    lamp.lineStyle(3.5, OLN).strokeRoundedRect(lx - 15, ly - 8, 30, 46, 8).lineBetween(lx, ly - 8, lx, ly + 38);
    lamp.fillStyle(0x5a4636).fillRoundedRect(lx - 18, ly + 36, 36, 9, 4);
    lamp.lineStyle(3.5, OLN).strokeRoundedRect(lx - 18, ly + 36, 36, 9, 4);
    // a little lemon tree in a cream pot beside the shop window
    const tx = 678, tr = this.add.graphics().setDepth(0.55);
    tr.fillStyle(0x9c6d45, 0.45).fillEllipse(tx, floor + 4, 84, 18);
    tr.lineStyle(7, OLN).lineBetween(tx, floor - 52, tx, floor - 118);
    tr.lineStyle(3, 0x8f5a35).lineBetween(tx, floor - 52, tx, floor - 118);
    // its leafy top: a few round bunches, outlined together
    const bunches = [[0, -142, 32], [-22, -128, 20], [22, -130, 21], [-14, -164, 19], [15, -164, 19]];
    tr.lineStyle(LINE * 2, OLN);
    bunches.forEach(([dx, dy, r]) => tr.strokeCircle(tx + dx, floor + dy, r));
    tr.fillStyle(0x7fa363);
    bunches.forEach(([dx, dy, r]) => tr.fillCircle(tx + dx, floor + dy, r));
    tr.fillStyle(0x9cbf7c).fillCircle(tx - 14, floor - 166, 10).fillCircle(tx - 24, floor - 132, 8);
    [[-16, -128], [14, -152], [16, -122], [-2, -166]].forEach(([dx, dy]) => {
      tr.fillStyle(0xf4cf52).fillEllipse(tx + dx, floor + dy, 14, 11);
      tr.lineStyle(2.5, OLN).strokeEllipse(tx + dx, floor + dy, 14, 11);
    });
    tr.fillStyle(0xf4e6ca).fillRoundedRect(tx - 30, floor - 56, 60, 56, 8);
    tr.lineStyle(LINE, OLN).strokeRoundedRect(tx - 30, floor - 56, 60, 56, 8);
    tr.fillStyle(0xc2553a).fillRoundedRect(tx - 34, floor - 60, 68, 14, 6);
    tr.lineStyle(LINE, OLN).strokeRoundedRect(tx - 34, floor - 60, 68, 14, 6);
  }

  // A little wooden café bench on the pavement, centred on x, its feet on the floor line.
  drawBench(x, floor) {
    const g = this.add.graphics().setDepth(0.6), w = 150, seat = floor - 46, back = floor - 136;
    g.fillStyle(0x9c6d45, 0.45).fillEllipse(x, floor + 4, w + 20, 18);
    const plank = (px, py, pw, ph, col) => { g.fillStyle(col).fillRoundedRect(px, py, pw, ph, 5); g.lineStyle(LINE, OLN).strokeRoundedRect(px, py, pw, ph, 5); };
    // the back legs and the two back rails
    plank(x - w / 2 + 12, back, 12, floor - back - 2, 0x8f5a35);
    plank(x + w / 2 - 24, back, 12, floor - back - 2, 0x8f5a35);
    plank(x - w / 2 + 2, back + 4, w - 4, 18, 0xc98a52);
    plank(x - w / 2 + 2, back + 38, w - 4, 16, 0xc98a52);
    // the seat and its front legs
    plank(x - w / 2 + 18, seat + 8, 13, floor - seat - 8, 0xa86c40);
    plank(x + w / 2 - 31, seat + 8, 13, floor - seat - 8, 0xa86c40);
    plank(x - w / 2 - 4, seat - 6, w + 8, 18, 0xe6b47c);
    // a folded tea towel left on the seat
    g.fillStyle(0xf4e6ca).fillRoundedRect(x + 14, seat - 16, 40, 12, 4);
    g.lineStyle(3, OLN).strokeRoundedRect(x + 14, seat - 16, 40, 12, 4);
    g.lineStyle(3, 0xc2553a).lineBetween(x + 24, seat - 16, x + 24, seat - 4).lineBetween(x + 44, seat - 16, x + 44, seat - 4);
  }

  create() {
    const { portrait, W, H } = stageOf(this);
    fitCamera(this, W, H);
    fadeIn(this);
    // an iPad held upright: the page's turn-sideways card sits over the front door where the buttons go, so the
    // pizzeria shows through and its own buttons stay out (index.html, body.pad-title; iPad wave 1, 2026-12-31)
    // (phones too, since the phone menus pass: the turn-sideways card shows wherever the page's #rotate does)
    const padUp = portrait && window.matchMedia('(orientation: portrait) and (max-width: 1100px)').matches;
    document.body.classList.toggle('pad-title', padUp);
    this.events.once('shutdown', () => document.body.classList.remove('pad-title'));
    const cx = portrait ? W / 2 : 330, floor = 640;
    this.drawStreet(floor);
    // the shop front behind the friends: the awning, the window and the oven's glow
    this.add.image(cx, floor + 17, 'storefront').setOrigin(0.5, 1).setDisplaySize(610, 488);
    // a chalk A-board out on the pavement, sideways (where there's room beside the buttons)
    if (!portrait) this.add.image(1196, floor + 34, 'a-board').setOrigin(0.5, 1).setDisplaySize(96, 131).setDepth(0.6);
    // Lion alone out front: it's his pizzeria (Jaime, 2026-12-30). A café bench on one side, the morning's
    // delivery (a crate of tomatoes and a sack of flour) on the other.
    const fl = this.add.graphics().setDepth(0.5);
    fl.fillStyle(0x9c6d45, 0.45).fillEllipse(cx, floor + 4, 164, 22);
    this.drawBench(cx - 196, floor);
    fl.fillEllipse(cx + 196, floor + 4, 170, 18);
    this.add.image(cx + 166, floor + 3, 'crate').setOrigin(0.5, 1).setDisplaySize(126, 87).setDepth(0.6);
    this.add.image(cx + 250, floor + 3, 'sack').setOrigin(0.5, 1).setDisplaySize(64, 79).setDepth(0.62);
    const chef = addChef(this, cx, floor - 2, 1.32, 'happy', [4, ['pepperoni', 'basil', 'mushroom']]).setDepth(2);
    if (!CALM) this.tweens.add({ targets: chef, y: chef.y - 6, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    // the shop sign
    const lx = portrait ? W / 2 : 900, ly = portrait ? 800 : 214;
    const sg = this.add.graphics().setDepth(3);
    if (!portrait) {
      // an iron bracket from the wall, and the two chains the sign hangs by
      sg.lineStyle(7, OLN).lineBetween(lx - 190, ly - 136, lx + 190, ly - 136);
      sg.fillStyle(OLN).fillCircle(lx - 190, ly - 136, 8).fillCircle(lx + 190, ly - 136, 8);
      sg.lineStyle(3.5, OLN);
      [lx - 150, lx + 150].forEach(x => { for (let yy = ly - 134; yy < ly - 112; yy += 9) sg.strokeEllipse(x, yy + 4, 7, 10); });
    }
    drawCard(sg, lx - 280, ly - 112, 560, 224, { r: 28 });
    sg.lineStyle(3, 0xe7caa0).strokeRoundedRect(lx - 266, ly - 98, 532, 196, 18);   // a painted line round the sign
    const sunny = this.add.image(lx - 262, ly - 100, 'sunny').setDisplaySize(132, 132).setAngle(-14).setDepth(4);
    if (!CALM) this.tweens.add({ targets: sunny, angle: -8, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    addText(this, lx + 6, ly - 34, 'Sunny Slice', 76, THEME.title, { fontStyle: '600' }).setOrigin(0.5).setDepth(4);
    addText(this, lx + 6, ly + 40, 'P I Z Z E R I A', 34, THEME.ink, { fontStyle: '600' }).setOrigin(0.5).setDepth(4);
    addText(this, lx + 6, ly + 82, 'Run the busiest pizza kitchen in town!', 23, THEME.inkSoft).setOrigin(0.5).setDepth(4);

    if (padUp) return;
    const by = portrait ? 1010 : 430;
    // one pizzeria, one run of days: the big button carries on from the day you're at
    const run = Save.run();
    addButton(this, lx, by, 360, 88, run.day > 1 ? 'Play Day ' + run.day : 'Open the shop!', { size: 36, kind: 'go',
      onClick: () => goTo(this, 'Kitchen', run.day > 1 ? { mode: 'upgrade' } : {}) }).setDepth(4);
    if (run.day > 1 || Save.coins > 0 || Object.keys(Save.data.upgrades).length) {
      const so = addButton(this, lx, by + (portrait ? 196 : 190), 168, 44, 'Start over', { size: 21, onClick: () => this.askStartOver() }).setDepth(4);
      this.startOverBtn = so;
    }
    addButton(this, lx, by + 106, 360, 74, 'Kitchen Shop', { size: 30, kind: 'warm', onClick: () => goTo(this, 'Shop', { back: 'Title' }) }).setDepth(4);

    addCoinPill(this, W - 110, 50).setDepth(5);
    addArcadeButton(this, 50, 50).setDepth(5);
    addHelpButton(this, 120, 50).setDepth(5);
    addMuteButton(this, 190, 50).setDepth(5);
    addMusicButton(this, 260, 50).setDepth(5);
  }

  // "Start over" asks first: it's the one thing here that can't be undone.
  askStartOver() {
    if (this.askO) return;
    const { W, H } = stageOf(this), cx = W / 2, cy = H / 2;
    const o = this.askO = this.add.container(0, 0).setDepth(30);
    const g = this.add.graphics();
    g.fillStyle(0xfffaf3, 0.7).fillRect(-200, -200, W + 400, H + 400);
    drawCard(g, cx - 290, cy - 150, 580, 300, { r: 28 });
    const blocker = this.add.zone(cx, cy, W + 400, H + 400).setInteractive();
    blocker.on('pointerdown', (p, lx, ly, ev) => ev.stopPropagation());
    o.add([g, blocker]);
    const run = Save.run();
    o.add(addText(this, cx, cy - 98, 'Start a new pizzeria?', 38, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addText(this, cx, cy - 26, 'You\'re on Day ' + run.day + '. Starting over goes back to Day 1,\nwith no coins and nothing bought.', 23, THEME.ink, { align: 'center', lineSpacing: 4 }).setOrigin(0.5));
    o.add(addButton(this, cx - 138, cy + 84, 250, 64, 'Keep my pizzeria', { size: 25, kind: 'go', onClick: () => { o.destroy(); this.askO = null; } }));
    o.add(addButton(this, cx + 138, cy + 84, 250, 64, 'Start over', { size: 25, onClick: () => { Save.reset(); this.scene.restart(); } }));
  }
}
