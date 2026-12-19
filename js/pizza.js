// The pizza being made: dough, sauce, cheese, toppings, how baked it is, and its cuts.
// All positions are local to the pizza's centre.

function lerpColor(a, b, t) {
  t = Phaser.Math.Clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * t) << 16) | (Math.round(ag + (bg - ag) * t) << 8) | Math.round(ab + (bb - ab) * t);
}

const CELL = 10;

class Pizza extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    scene.add.existing(this);
    this.r = 62;
    this.bake = 0;
    this.toppings = [];
    this.cuts = [];
    this.cells = null;
    this.painted = { sauce: new Set(), cheese: new Set() };
    this.doughG = scene.add.graphics();
    this.sauceG = scene.add.graphics();
    this.cheeseG = scene.add.graphics();
    this.bakeG = scene.add.graphics();
    this.toppingG = scene.add.graphics();
    this.cutG = scene.add.graphics();
    this.add([this.doughG, this.sauceG, this.cheeseG, this.bakeG, this.toppingG, this.cutG]);
    this.rnd = new Phaser.Math.RandomDataGenerator([String(Math.random())]);
    this.drawDough();
  }

  get inner() { return this.r * 0.84; }

  crustColor() {
    const v = this.bake;
    if (v < 0.62) return lerpColor(0xf7e2b8, 0xe7a956, v / 0.62);
    return lerpColor(0xe7a956, 0x5e3a22, (v - 0.62) / 0.38);
  }

  drawDough() {
    const g = this.doughG, r = this.r;
    g.clear();
    const crust = this.crustColor();
    g.fillStyle(0x000000, 0.12).fillCircle(0, 6, r);
    g.fillStyle(lerpColor(crust, 0x000000, 0.12)).fillCircle(0, 2, r);
    g.fillStyle(crust).fillCircle(0, 0, r);
    // a soft rim highlight
    g.lineStyle(Math.max(3, r * 0.05), 0xffffff, 0.22);
    g.beginPath(); g.arc(0, 0, r * 0.93, Math.PI * 1.05, Math.PI * 1.65); g.strokePath();
    g.fillStyle(lerpColor(crust, 0xfff6e0, this.bake > 0.3 ? 0.1 : 0.35)).fillCircle(0, 0, this.inner);
    // little flour dots while raw
    if (this.bake < 0.2) {
      const rnd = new Phaser.Math.RandomDataGenerator(['flour']);
      g.fillStyle(0xffffff, 0.5 * (1 - this.bake * 5));
      for (let i = 0; i < 14; i++) {
        const a = rnd.realInRange(0, Math.PI * 2), d = rnd.realInRange(0, this.inner * 0.9);
        g.fillCircle(Math.cos(a) * d, Math.sin(a) * d, rnd.realInRange(1.5, 3));
      }
    }
  }

  setRadius(r) { this.r = r; this.drawDough(); }

  // The grid of little squares used to measure how much sauce/cheese covers the pizza.
  prepareCells() {
    this.cells = [];
    const lim = this.inner * 0.96;
    for (let y = -lim; y <= lim; y += CELL) for (let x = -lim; x <= lim; x += CELL) {
      if (x * x + y * y <= lim * lim) this.cells.push(Math.round(x / CELL) + ',' + Math.round(y / CELL));
    }
  }

  // Paint sauce or cheese at a local point. Returns the new coverage (0..1).
  paint(kind, lx, ly, brush) {
    if (!this.cells) this.prepareCells();
    const lim = this.inner - brush * 0.55;
    const d = Math.hypot(lx, ly);
    if (d > lim) { lx *= lim / d; ly *= lim / d; }
    const rnd = this.rnd;
    if (kind === 'sauce') {
      const g = this.sauceG;
      g.fillStyle(0xd9412f, 1).fillCircle(lx, ly, brush);
      g.fillStyle(0xe85a3c, 1).fillCircle(lx + rnd.realInRange(-4, 4), ly + rnd.realInRange(-4, 4), brush * 0.78);
      for (let i = 0; i < 3; i++) {
        const a = rnd.realInRange(0, Math.PI * 2), dd = rnd.realInRange(0.5, 0.85) * brush;
        g.fillStyle(0xc8352a, 0.7).fillCircle(lx + Math.cos(a) * dd, ly + Math.sin(a) * dd, rnd.realInRange(2, 4.5));
      }
    } else {
      const g = this.cheeseG;
      g.fillStyle(0xffe28c, 0.92).fillCircle(lx, ly, brush * 0.92);
      for (let i = 0; i < 7; i++) {
        const a = rnd.realInRange(0, Math.PI * 2), dd = rnd.realInRange(0, 0.85) * brush;
        const px = lx + Math.cos(a) * dd, py = ly + Math.sin(a) * dd, ang = rnd.realInRange(0, Math.PI);
        const L = rnd.realInRange(7, 13), cx = Math.cos(ang) * L / 2, cy = Math.sin(ang) * L / 2;
        g.lineStyle(4.5, rnd.pick([0xffc93c, 0xffd75e, 0xf5b933]), 1).lineBetween(px - cx, py - cy, px + cx, py + cy);
      }
    }
    const set = this.painted[kind];
    const rr = brush * 0.95;
    for (let y = Math.floor((ly - rr) / CELL); y <= Math.ceil((ly + rr) / CELL); y++) {
      for (let x = Math.floor((lx - rr) / CELL); x <= Math.ceil((lx + rr) / CELL); x++) {
        const cx = x * CELL - lx, cy = y * CELL - ly;
        if (cx * cx + cy * cy <= rr * rr) set.add(x + ',' + y);
      }
    }
    return this.coverage(kind);
  }

  coverage(kind) {
    if (!this.cells) this.prepareCells();
    const set = this.painted[kind];
    let n = 0;
    for (const c of this.cells) if (set.has(c)) n++;
    return n / this.cells.length;
  }

  addTopping(id, lx, ly) {
    const lim = this.inner - 12;
    const d = Math.hypot(lx, ly);
    if (d > lim) { lx *= lim / d; ly *= lim / d; }
    const t = { id, x: lx, y: ly, rot: Math.random() * Math.PI * 2 };
    this.toppings.push(t);
    this.drawToppings();
    return t;
  }

  removeLastTopping() {
    const t = this.toppings.pop();
    this.drawToppings();
    return t;
  }

  toppingAt(lx, ly) {
    for (let i = this.toppings.length - 1; i >= 0; i--) {
      const t = this.toppings[i];
      if (Math.hypot(t.x - lx, t.y - ly) < 16) return i;
    }
    return -1;
  }

  removeTopping(i) { this.toppings.splice(i, 1); this.drawToppings(); }

  drawToppings() {
    const g = this.toppingG;
    g.clear();
    for (const t of this.toppings) {
      drawTopping(g, t.id, t.x, t.y, 1, t.rot);
      if (this.bake > 0.75) {
        g.fillStyle(0x3a2015, Phaser.Math.Clamp((this.bake - 0.75) * 2.4, 0, 0.55)).fillCircle(t.x, t.y, 12);
      }
    }
  }

  setBake(v) {
    this.bake = v;
    this.drawDough();
    const g = this.bakeG;
    g.clear();
    if (!this.spots) {
      this.spots = [];
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * this.inner * 0.9;
        this.spots.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r: 4 + Math.random() * 8 });
      }
    }
    const cheeseCov = this.coverage('cheese');
    // cheese melts: a soft glossy sheen and golden bubbles
    const melt = Phaser.Math.Clamp(v / 0.6, 0, 1);
    if (cheeseCov > 0.05) {
      g.fillStyle(0xffe27a, 0.18 * melt).fillCircle(0, 0, this.inner * 0.96);
      const golden = Phaser.Math.Clamp((v - 0.35) * 2.2, 0, 1);
      for (const s of this.spots) {
        g.fillStyle(0xe39a3c, 0.55 * golden).fillCircle(s.x, s.y, s.r);
      }
    }
    // too long: everything goes dark
    const burnt = Phaser.Math.Clamp((v - 0.78) * 3.5, 0, 1);
    if (burnt > 0) {
      g.fillStyle(0x4a2814, 0.55 * burnt).fillCircle(0, 0, this.inner);
      for (const s of this.spots) g.fillStyle(0x2a160c, 0.7 * burnt).fillCircle(s.x * 0.8, s.y * 0.8, s.r * 0.8);
    }
    this.drawToppings();
  }

  addCut(angle) {
    this.cuts.push(angle);
    this.drawCuts();
  }

  drawCuts() {
    const g = this.cutG, r = this.r + 2;
    g.clear();
    for (const a of this.cuts) {
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      g.lineStyle(5, 0x7a4b2a, 0.35).lineBetween(-dx, -dy + 1.5, dx, dy + 1.5);
      g.lineStyle(3, 0xfff6e8, 0.75).lineBetween(-dx, -dy, dx, dy);
    }
  }
}
