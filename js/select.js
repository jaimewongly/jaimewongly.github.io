// The puzzle picker: a wall of picture cards that stay a mystery until solved.
class SelectScene extends Phaser.Scene {
  constructor() { super('Select'); }

  restartData() { return { scrollY: this.content ? this.content.y : 0 }; }

  create(data) {
    if (window.HOUSE_KIT) HOUSE_KIT.showCorner(true);   // the arcade button shows on the title screen only
    setupCamera(this);
    const { w, h } = viewSize(this);
    drawBackground(this);

    const solved = Store.solved();
    const total = PUZZLES.length;
    const done = PUZZLES.filter(p => solved[p.id]).length;

    // Everything that scrolls lives in this container.
    const content = this.add.container(0, 0);
    this.content = content;

    const titleSize = Math.min(w * 0.12, 58);
    let y = Math.max(28, h * 0.05);
    const title = addText(this, w / 2, y, 'Pixel Pals', titleSize, THEME.accent, {
      fontStyle: '600', stroke: '#ffffff', strokeThickness: Math.round(titleSize * 0.14),
      shadow: { offsetX: 0, offsetY: 4, color: '#f3c9b5', blur: 0, fill: true, stroke: true },
    }).setOrigin(0.5, 0);
    content.add(title);
    this.tweens.add({ targets: title, angle: { from: -1.5, to: 1.5 }, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    y += titleSize * 1.12;
    content.add(addText(this, w / 2, y, 'a cozy picross collection', Math.min(w * 0.045, 20), THEME.inkSoft, { knock: true })
      .setOrigin(0.5, 0));
    y += Math.min(w * 0.045, 20) * 1.6;

    // Progress pill.
    const pillText = done === total ? `All ${total} pictures found!` : `${done} of ${total} pictures found`;
    const pill = addText(this, w / 2, y + 14, pillText, 15, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
    const pg = this.add.graphics();
    const pw = pill.width + 64;
    pg.fillStyle(hex(THEME.card)).fillRoundedRect(w / 2 - pw / 2, y, pw, 28, 14);
    if (done) {
      pg.fillStyle(hex(THEME.mint), 0.4).fillRoundedRect(w / 2 - pw / 2, y, Math.max(28, pw * done / total), 28, 14);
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
      line.lineStyle(2, hex(THEME.cardEdge)).lineBetween(count.x + count.width + 12, y, x0 + gridW - 4, y);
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

    // Small footer links.
    const bgLink = addText(this, w / 2, y + 10, `Background: ${currentBackground().name}  ›`, 14, THEME.ink, { knock: true, fontStyle: '600' })
      .setOrigin(0.5);
    tapArea(bgLink);
    bgLink.on('pointerup', () => {
      if (this.dragged) return;
      const i = BACKGROUNDS.indexOf(currentBackground());
      localStorage.setItem('pixelpals.bg', BACKGROUNDS[(i + 1) % BACKGROUNDS.length].id);
      Sfx.click();
      this.scene.restart({ scrollY: this.content.y });
    });
    content.add(bgLink);
    y += 44;
    const sound = addText(this, w / 2 - 70, y + 10, '', 14, THEME.inkSoft, { knock: true, fontStyle: '600' })
      .setOrigin(0.5);
    const setSoundLabel = () => sound.setText(Sfx.muted ? 'Sound: off' : 'Sound: on');
    setSoundLabel();
    tapArea(sound);
    sound.on('pointerup', () => { Sfx.setMuted(!Sfx.muted); setSoundLabel(); Sfx.click(); });
    const reset = addText(this, w / 2 + 70, y + 10, 'Reset progress', 14, THEME.inkSoft, { knock: true, fontStyle: '600' })
      .setOrigin(0.5);
    tapArea(reset);
    let armed = false;
    reset.on('pointerup', () => {
      if (this.dragged) return;
      if (!armed) {
        armed = true;
        reset.setText('Tap again to reset').setColor(THEME.wrong);
        this.time.delayedCall(2500, () => { armed = false; if (reset.active) reset.setText('Reset progress').setColor(THEME.inkSoft); });
      } else {
        Store.resetAll();
        this.scene.restart();
      }
    });
    content.add([sound, reset]);
    y += 48;

    this.setupScroll(y, h);
    if (data && data.scrollY) this.content.y = Phaser.Math.Clamp(data.scrollY, -this.maxScroll, 0);
  }

  makeCard(p, i, cx, cy, cw, ch, isSolved) {
    const c = this.add.container(cx, cy);
    const g = this.add.graphics();
    const r = 16;
    g.fillStyle(0x000000, 0.07).fillRoundedRect(-cw / 2, -ch / 2 + 5, cw, ch, r);
    g.fillStyle(hex(THEME.card)).fillRoundedRect(-cw / 2, -ch / 2, cw, ch, r);
    g.lineStyle(2, hex(isSolved ? THEME.mint : THEME.cardEdge)).strokeRoundedRect(-cw / 2, -ch / 2, cw, ch, r);
    c.add(g);

    const { cols, rows } = puzzleSize(p);
    const area = cw * 0.7;
    const px = area / Math.max(cols, rows);
    const ax = -cols * px / 2, ay = -ch / 2 + cw * 0.12;
    const art = this.add.graphics();
    if (isSolved) {
      drawPixelArt(art, p, ax, ay, px);
    } else {
      // A faint empty grid with a question mark.
      art.fillStyle(hex(THEME.band)).fillRoundedRect(ax - 3, ay - 3, cols * px + 6, rows * px + 6, 6);
      art.lineStyle(1, hex(THEME.grid), 1);
      for (let k = 0; k <= cols; k++) art.lineBetween(ax + k * px, ay, ax + k * px, ay + rows * px);
      for (let k = 0; k <= rows; k++) art.lineBetween(ax, ay + k * px, ax + cols * px, ay + k * px);
    }
    c.add(art);
    if (!isSolved) {
      c.add(addText(this, 0, ay + rows * px / 2, '?', area * 0.5, THEME.inkSoft, { fontStyle: '600' })
        .setOrigin(0.5).setAlpha(0.55));
    }

    const labelY = ay + rows * px + (ch / 2 - (ay + rows * px)) / 2;
    const fs = Math.max(11, Math.min(15, cw * 0.11));
    const label = isSolved ? p.name : `${cols} × ${rows}`;
    const t = addText(this, 0, labelY, label, fs, isSolved ? THEME.ink : THEME.inkSoft, {
      fontStyle: '600', align: 'center', wordWrap: { width: cw - 12 },
    }).setOrigin(0.5);
    c.add(t);

    // Number badge.
    const badge = this.add.graphics();
    const bx = -cw / 2 + 4, by = -ch / 2 + 4;
    badge.fillStyle(hex(isSolved ? THEME.mint : THEME.sun)).fillCircle(bx + 10, by + 10, 11);
    c.add(badge);
    c.add(addText(this, bx + 10, by + 10, String(i + 1), 12, isSolved ? '#ffffff' : THEME.ink, { fontStyle: '600' })
      .setOrigin(0.5));

    c.setSize(cw, ch);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => this.tweens.add({ targets: c, scale: 1.04, angle: (i % 2 ? 1.5 : -1.5), duration: 120 }));
    c.on('pointerout', () => this.tweens.add({ targets: c, scale: 1, angle: 0, duration: 120 }));
    c.on('pointerup', () => {
      if (this.dragged) return;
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
    this.input.on('pointerdown', (p) => { down = true; this.dragged = false; startY = p.y; startScroll = this.content.y; });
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
