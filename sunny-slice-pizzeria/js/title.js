// The front door: the pizzeria from the street (an awning, the shop window with the wood-fired oven glowing
// inside), Lion the chef with a fresh pizza and two regulars out front, the shop sign, and the way in.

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

  // The street: the pizzeria's plaster wall edge to edge, and the pavement the friends stand on.
  drawStreet(floor) {
    const v = this.view, A = PIZZA_ART.C, g = this.add.graphics(), x0 = v.x - 4, x1 = v.x + v.w + 4, bot = v.y + v.h + 4;
    g.fillStyle(0xa9d0a0).fillRect(x0, v.y - 4, x1 - x0, floor - v.y + 4);
    // the pavement: big slabs, and the kerb
    g.fillStyle(0xd2a676).fillRect(x0, floor, x1 - x0, bot - floor);
    g.fillStyle(0xbf8f62).fillRect(x0, floor, x1 - x0, 10);
    g.lineStyle(2.5, 0xb48357);
    for (let x = Math.floor(x0 / 120) * 120; x < x1; x += 120) g.lineBetween(x, floor + 10, x - 20, bot);
    for (let y = floor + 62; y < bot; y += 70) g.lineBetween(x0, y, x1, y);
    g.lineStyle(LINE, OLN).lineBetween(x0, floor, x1, floor);
  }

  create() {
    const { portrait, W, H } = stageOf(this);
    fitCamera(this, W, H);
    fadeIn(this);
    const cx = portrait ? W / 2 : 330, floor = 640;
    this.drawStreet(floor);
    // the shop front behind the friends: the awning, the window and the oven's glow
    this.add.image(cx, floor + 17, 'storefront').setOrigin(0.5, 1).setDisplaySize(610, 488);
    // a chalk A-board out on the pavement, sideways (where there's room beside the buttons)
    if (!portrait) this.add.image(1196, floor + 34, 'a-board').setOrigin(0.5, 1).setDisplaySize(96, 131).setDepth(0.6);
    // the regulars: the closet's first two favourites, or Daisy and Leelee
    let pals = [];
    try { pals = (window.COZY_VISIT && window.COZY_VISIT.favourites()) || []; } catch (e) { pals = []; }
    const pool = PIZZA_CAST.customers.map(c => c.id);
    pals = pals.filter(id => pool.includes(id)).concat(['daisy', 'leelee', 'luigi'].filter(id => pool.includes(id)), pool).filter((id, i, a) => a.indexOf(id) === i).slice(0, 2);
    const pal = (id, dx, mood) => {
      const f = addFriend(this, id, mood, cx + dx, floor - 6, 1.02, 1);
      if (!CALM) this.tweens.add({ targets: f, y: f.y - 8, duration: 900 + Math.abs(dx), yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    };
    if (pals[0]) pal(pals[0], -196, 'happy');
    if (pals[1]) pal(pals[1], 196, 'wow');
    const chef = addChef(this, cx, floor - 2, 1.22, 'happy', [4, ['pepperoni', 'basil', 'mushroom']]).setDepth(2);
    if (!CALM) this.tweens.add({ targets: chef, y: chef.y - 6, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    // their shadows on the pavement
    const fl = this.add.graphics().setDepth(0.5);
    fl.fillStyle(0x9c6d45, 0.45);
    [[0, 150], [-196, 104], [196, 104]].forEach(([dx, rw]) => fl.fillEllipse(cx + dx, floor + 4, rw, 22));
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
    const sunny = this.add.image(lx - 262, ly - 100, 'sunny').setDisplaySize(132, 132).setAngle(-14).setDepth(4);
    if (!CALM) this.tweens.add({ targets: sunny, angle: -8, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    addText(this, lx + 6, ly - 34, 'Sunny Slice', 88, THEME.red, { fontStyle: '600' }).setOrigin(0.5).setDepth(4);
    addText(this, lx + 6, ly + 40, 'P I Z Z E R I A', 34, THEME.ink, { fontStyle: '600' }).setOrigin(0.5).setDepth(4);
    addText(this, lx + 6, ly + 82, 'Run the busiest pizza kitchen in town!', 23, THEME.inkSoft).setOrigin(0.5).setDepth(4);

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
    addMuteButton(this, 120, 50).setDepth(5);
    addMusicButton(this, 190, 50).setDepth(5);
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
