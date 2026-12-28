// The puzzle picker: a wall of picture cards that stay a mystery until solved.
class SelectScene extends Phaser.Scene {
  constructor() { super('Select'); }

  restartData() { return { scrollY: this.content ? this.content.y : 0 }; }

  create(data) {
    HUD.showSelect();
    setupCamera(this);
    const { w, h } = viewSize(this);
    drawBackground(this);

    const solved = Store.solved();
    const total = PUZZLES.length;
    const done = PUZZLES.filter(p => solved[p.id]).length;

    // Everything that scrolls lives in this container.
    const content = this.add.container(0, 0);
    this.content = content;

    // The title lives in the house frame above the canvas; the cards start below it.
    const top = HUD.topBottom();
    let y = top + 10;

    // Progress pill.
    const pillText = done === total ? `All ${total} pictures found!` : `${done} of ${total} pictures found`;
    const pill = addText(this, w / 2, y + 14, pillText, 15, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
    const pg = this.add.graphics();
    const pw = pill.width + 64;
    pg.fillStyle(hex(THEME.shadow)).fillRoundedRect(w / 2 - pw / 2, y + 3, pw, 28, 14);
    pg.fillStyle(hex(THEME.card)).fillRoundedRect(w / 2 - pw / 2, y, pw, 28, 14);
    if (done) {
      pg.fillStyle(hex(THEME.mint), 0.45).fillRoundedRect(w / 2 - pw / 2, y, Math.max(28, pw * done / total), 28, 14);
    }
    pg.lineStyle(2, hex(THEME.cardEdge)).strokeRoundedRect(w / 2 - pw / 2, y, pw, 28, 14);
    content.add([pg, pill]);
    y += 48;

    // Card grid.
    const pad = 16, gap = Math.min(16, w * 0.03);
    const cols = w < 520 ? 3 : w < 860 ? 4 : 6;
    const cardW = Math.min(170, (w - pad * 2 - gap * (cols - 1)) / cols);
    const cardH = cardW * 1.22;
    const gridW = cols * cardW + (cols - 1) * gap;
    const x0 = (w - gridW) / 2;

    // Puzzles come in themed sets, each with its own heading.
    const SETS = [
      { id: 'cozy', title: 'Cozy Friends', color: THEME.mintDark },
      { id: 'circus', title: 'Circus Day', color: THEME.accent },
      { id: 'pocket', title: 'Pocket Pictures', color: THEME.mintDark },
      { id: 'treats', title: 'Garden Picnic', color: THEME.accent },
      { id: 'trail', title: 'Trail Days', color: THEME.cardEdge },
    ];
    SETS.forEach((set) => {
      const list = PUZZLES.map((p, i) => ({ p, i })).filter(({ p }) => (p.set || 'cozy') === set.id);
      if (!list.length) return;
      const found = list.filter(({ p }) => solved[p.id]).length;
      y += 6;
      const head = addText(this, x0 + 4, y, set.title, 22, set.color, { knock: true, fontStyle: '600' }).setOrigin(0, 0.5);
      const count = addText(this, head.x + head.width + 12, y + 1, `${found} / ${list.length}`, 14, THEME.inkSoft, { knock: true, fontStyle: '600' })
        .setOrigin(0, 0.5);
      const line = this.add.graphics();
      line.lineStyle(2, hex(THEME.grid5)).lineBetween(count.x + count.width + 12, y, x0 + gridW - 4, y);
      content.add([line, head, count]);
      y += 24;
      list.forEach(({ p, i }, k) => {
        const cx = x0 + (k % cols) * (cardW + gap) + cardW / 2;
        const cy = y + Math.floor(k / cols) * (cardH + gap) + cardH / 2;
        content.add(this.makeCard(p, i, cx, cy, cardW, cardH, !!solved[p.id]));
      });
      y += Math.ceil(list.length / cols) * (cardH + gap) + 8;
    });
    y += 2;

    y += 16;

    // The house frame sits over the top of the canvas: a strip of the same background covers cards scrolling under it.
    const strip = drawBackground(this).setDepth(100);
    if (strip.setCrop) strip.setCrop(0, 0, strip.width, Math.ceil(top * DPR));   // the same picture, cut to the strip
    else {
      const maskShape = this.make.graphics({ add: false });
      maskShape.fillStyle(0xffffff).fillRect(0, 0, w, top);
      strip.setMask(maskShape.createGeometryMask());
    }

    this.setupScroll(y, h);
    if (data && data.scrollY) this.content.y = Phaser.Math.Clamp(data.scrollY, -this.maxScroll, 0);
  }

  makeCard(p, i, cx, cy, cw, ch, isSolved) {
    const c = this.add.container(cx, cy);
    const g = this.add.graphics();
    // the gallery wall (Mr. Picky's glow-up): a solved picture hangs in a gold frame with a brass name plate;
    // one still to find waits in a plain wooden frame (the old faint grid and "?") with a cream size card
    const { cols, rows } = puzzleSize(p);
    const area = cw * 0.7;
    const px = area / Math.max(cols, rows);
    const ax = -cols * px / 2, ay = -ch / 2 + cw * 0.12;
    const fs = Math.max(11, Math.min(15, cw * 0.11));
    const art = this.add.graphics();
    if (isSolved) {
      const t = Math.max(5, cw * 0.065), m = Math.max(3, cw * 0.03);
      drawGoldFrame(g, ax - t - m, ay - t - m, cols * px + 2 * (t + m), rows * px + 2 * (t + m), t);
      drawPixelArt(art, p, ax, ay, px);
    } else {
      const t = Math.max(5, cw * 0.065), m = Math.max(3, cw * 0.03);
      drawWoodFrame(g, ax - t - m, ay - t - m, cols * px + 2 * (t + m), rows * px + 2 * (t + m), t);
      art.lineStyle(1, hex(THEME.grid), 1);
      for (let k = 0; k <= cols; k++) art.lineBetween(ax + k * px, ay, ax + k * px, ay + rows * px);
      for (let k = 0; k <= rows; k++) art.lineBetween(ax, ay + k * px, ax + cols * px, ay + k * px);
    }
    const texts = [];
    if (!isSolved) {
      texts.push(addText(this, 0, ay + rows * px / 2, '?', area * 0.5, THEME.inkSoft, { fontStyle: '600' })
        .setOrigin(0.5).setAlpha(0.55));
    }

    const artBot = ay + rows * px + Math.max(5, cw * 0.065) + 3;
    const labelY = artBot + (ch / 2 - artBot) / 2;
    const label = isSolved ? p.name : `${cols} × ${rows}`;
    const t = addText(this, 0, labelY, label, fs, isSolved ? THEME.ink : THEME.inkSoft, {
      fontStyle: '600', align: 'center', wordWrap: { width: cw - 18 },
    }).setOrigin(0.5);
    const plate = this.add.graphics();
    drawPlate(plate, 0, labelY, Math.min(cw - 6, t.width + 14), t.height + 6, isSolved);   // a brass plate or a cream size card

    // Number badge.
    const badge = this.add.graphics();
    const bx = -cw / 2 + 4, by = -ch / 2 + 4;
    badge.fillStyle(hex(isSolved ? THEME.mint : THEME.sun)).fillCircle(bx + 10, by + 10, 11);
    badge.lineStyle(1.5, hex(THEME.cardEdge)).strokeCircle(bx + 10, by + 10, 11);
    // the frame, picture, plate and badge never change: one kept picture per card (texts stay sharp on top)
    const k = Math.round(cw * 100);
    c.add(bakeGraphics(this, `pp-card-${p.id}-${isSolved ? 1 : 0}-${k}-${Math.round(ch * 100)}`, [g, art, plate, badge], -cw / 2 - 6, -ch / 2 - 6, cw + 12, ch + 12));
    c.add(texts.concat([t, addText(this, bx + 10, by + 10, String(i + 1), 12, THEME.ink, { fontStyle: '600' }).setOrigin(0.5)]));

    c.setSize(cw, ch);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => this.tweens.add({ targets: c, scale: 1.04, angle: (i % 2 ? 1.5 : -1.5), duration: 120 }));
    c.on('pointerout', () => this.tweens.add({ targets: c, scale: 1, angle: 0, duration: 120 }));
    c.on('pointerdown', (ptr) => { c.pressed = onCanvas(ptr); });
    c.on('pointerup', (ptr) => {
      if (!c.pressed || !onCanvas(ptr)) return;
      c.pressed = false;
      if (this.dragged || ptr.y / DPR < HUD.topBottom()) return;   // hidden under the house frame
      Sfx.click();
      this.scene.start('Play', { index: i, showSolved: isSolved });
    });
    return c;
  }

  // Lets the card wall scroll on short screens (drag or mouse wheel).
  setupScroll(contentH, viewH) {
    const maxScroll = Math.max(0, contentH - viewH);
    this.maxScroll = maxScroll;
    this.dragged = false;
    if (!maxScroll) return;
    let startY = 0, startScroll = 0, down = false;
    const setY = (v) => { this.content.y = Phaser.Math.Clamp(v, -maxScroll, 0); };
    this.input.on('pointerdown', (p) => { if (!onCanvas(p)) return; down = true; this.dragged = false; startY = p.y; startScroll = this.content.y; });
    this.input.on('pointermove', (p) => {
      if (!down) return;
      const dy = (p.y - startY) / DPR;
      if (Math.abs(dy) > 8) this.dragged = true;
      if (this.dragged) setY(startScroll + dy);
    });
    this.input.on('pointerup', () => { down = false; this.time.delayedCall(0, () => { this.dragged = false; }); });
    this.input.on('wheel', (p, over, dx, dy) => setY(this.content.y - dy * 0.6));
  }
}
