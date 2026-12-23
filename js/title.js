// The front door: the shop sign, Lion the chef with a fresh pizza, and the way in.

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

  preload() { PIZZA_ART.preload(this); PIZZA_CAST.preloadChef(this, 330 * Math.min(2.5, PIZZA_ART.RES)); }

  create() {
    const { portrait, W, H } = stageOf(this);
    fitCamera(this, W, H);
    fadeIn(this);
    drawWallpaper(this);

    // the chef with a fresh pizza, in front of a flat sun, and two regulars dropping by
    const cx = portrait ? W / 2 : 330, floor = 640;
    const g = this.add.graphics();
    g.fillStyle(0xffe19a).fillCircle(cx, floor - 250, 236);
    g.lineStyle(LINE, OLN).strokeCircle(cx, floor - 250, 236);
    g.fillStyle(0xfff0c4).fillCircle(cx, floor - 250, 196);
    // the regulars: the closet's first two favourites, or Daisy and Leelee
    let pals = [];
    try { pals = (window.COZY_VISIT && window.COZY_VISIT.favourites()) || []; } catch (e) { pals = []; }
    const pool = PIZZA_CAST.customers.map(c => c.id);
    pals = pals.filter(id => pool.includes(id)).concat(['daisy', 'leelee', 'mochi'].filter(id => pool.includes(id)), pool).filter((id, i, a) => a.indexOf(id) === i).slice(0, 2);
    const pal = (id, dx, mood) => {
      const f = addFriend(this, id, mood, cx + dx, floor - 6, 1.02, 1);
      if (!CALM) this.tweens.add({ targets: f, y: f.y - 8, duration: 900 + Math.abs(dx), yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    };
    if (pals[0]) pal(pals[0], -196, 'happy');
    if (pals[1]) pal(pals[1], 196, 'wow');
    const chef = addChef(this, cx, floor - 2, 1.22, 'happy', [4, ['pepperoni', 'basil', 'mushroom']]).setDepth(2);
    if (!CALM) this.tweens.add({ targets: chef, y: chef.y - 6, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    // the floorboard they stand on
    const fl = this.add.graphics().setDepth(0.5);
    fl.fillStyle(hex(THEME.wood)).fillRoundedRect(cx - 330, floor - 26, 660, 40, 16);
    fl.lineStyle(LINE, OLN).strokeRoundedRect(cx - 330, floor - 26, 660, 40, 16);

    // the shop sign
    const lx = portrait ? W / 2 : 900, ly = portrait ? 800 : 214;
    const sg = this.add.graphics().setDepth(3);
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
      const so = addButton(this, portrait ? lx : lx + 232, portrait ? by + 196 : H - 38, 168, 44, 'Start over', { size: 21, onClick: () => this.askStartOver() }).setDepth(4);
      this.startOverBtn = so;
    }
    addButton(this, lx, by + 106, 360, 74, 'Kitchen Shop', { size: 30, kind: 'warm', onClick: () => goTo(this, 'Shop', { back: 'Title' }) }).setDepth(4);

    addCoinPill(this, W - 110, 50).setDepth(5);
    addArcadeButton(this, 50, 50).setDepth(5);
    addMuteButton(this, 120, 50).setDepth(5);
    addMusicButton(this, 190, 50).setDepth(5);
    const mbx = this.startOverBtn && !portrait ? lx - 104 : lx;
    const mb = addText(this, mbx, H - 38, 'Made by Jaime', 20, THEME.ink, { fontStyle: '600' }).setOrigin(0.5).setDepth(4);
    const mg = this.add.graphics().setDepth(3);
    mg.fillStyle(hex(THEME.card)).fillRoundedRect(mbx - mb.width / 2 - 18, H - 56, mb.width + 36, 36, 18);
    mg.lineStyle(3.5, OLN).strokeRoundedRect(mbx - mb.width / 2 - 18, H - 56, mb.width + 36, 36, 18);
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
