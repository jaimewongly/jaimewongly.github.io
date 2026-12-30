// The puzzle picker: a wall of picture cards that stay a mystery until solved.
// Puzzles come in themed sets, each with its own heading.
const SELECT_SETS = [
  { id: 'cozy', title: 'Cozy Friends', color: THEME.mintDark },
  { id: 'circus', title: 'Circus Day', color: THEME.accent },
  { id: 'pocket', title: 'Pocket Pictures', color: THEME.mintDark },
  { id: 'treats', title: 'Garden Picnic', color: THEME.accent },
  { id: 'trail', title: 'Trail Days', color: THEME.cardEdge },
  { id: 'museum', title: 'Museum Wing', color: THEME.mintDark },
  { id: 'teahouse', title: 'Tea House', color: THEME.accent },
  { id: 'seasons', title: 'Town Seasons', color: THEME.cardEdge },
  { id: 'friends', title: 'Arcade Friends', color: THEME.mintDark },
  { id: 'town', title: 'Around Town', color: THEME.accent },
  { id: 'snug', title: 'Snug Corner', color: THEME.cardEdge },
];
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
    this.cards = {};
    this.going = false;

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

    // The "Next puzzle" pill (2026-12-30): the first unfinished picture in wall order, a half-done one first
    // ("Continue"). Gone once every picture is found.
    const nu = this.nextUp(solved);
    if (nu) {
      this.nextBtn = this.makeNextButton(w / 2, y + 18, nu);
      content.add(this.nextBtn);
      y += 52;
    }

    // Card grid.
    const pad = 16, gap = Math.min(16, w * 0.03);
    const cols = w < 520 ? 3 : w < 860 ? 4 : 6;
    const cardW = Math.min(170, (w - pad * 2 - gap * (cols - 1)) / cols);
    const cardH = cardW * 1.22;
    const gridW = cols * cardW + (cols - 1) * gap;
    const x0 = (w - gridW) / 2;

    SELECT_SETS.forEach((set) => {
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
        // an empty frame holder now, its picture drawn a moment later (see fillCards): the wall opens at once
        const card = this.add.container(cx, cy);
        card.slot = { p, i, cw: cardW, ch: cardH, solved: !!solved[p.id] };
        this.cards[i] = card;
        content.add(card);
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
    // back from a puzzle (not the first visit, not a resize): the wall opens at the next unfinished picture
    if (SelectScene.seen && !(data && 'scrollY' in data) && nu) this.bringIntoView(nu.i, false);
    SelectScene.seen = true;
    this.fillCards();
  }

  // Speed (2026-12-30): drawing all the cards at once held the first screen back for a second or more on a phone.
  // The wall, its headings and the Next pill show first; the next frame draws the cards on screen, then the rest
  // follow a few per frame, nearest the view first. The finished wall is the same picture as before.
  fillCards() {
    const left = Object.values(this.cards).filter(c => c.slot);
    this.lazyLeft = left.length;
    const { h } = viewSize(this);
    const near = (c) => Math.abs(c.y + this.content.y - h / 2);
    const onScreen = (c) => { const y = c.y + this.content.y, half = c.slot.ch / 2; return y + half > 0 && y - half < h; };
    let first = true;
    const tick = () => {
      if (first) { first = false; left.filter(c => c.slot && onScreen(c)).forEach(c => this.fillCard(c)); return; }
      const t0 = performance.now();
      do {
        let best = null;
        for (const c of left) if (c.slot && (!best || near(c) < near(best))) best = c;
        if (!best) { this.events.off('update', tick); return; }
        this.fillCard(best);
      } while (performance.now() - t0 < 40);
    };
    if (this.lazyLeft) {
      this.events.on('update', tick);
      this.events.once('shutdown', () => this.events.off('update', tick));
    }
  }

  fillCard(c) {
    const s = c.slot; if (!s) return;
    c.slot = null;
    this.makeCard(s.p, s.i, 0, 0, s.cw, s.ch, s.solved, c);
    this.lazyLeft--;
  }

  // the first unfinished puzzle in wall order (set by set), preferring one with squares already filled in
  nextUp(solved) {
    let fresh = null;
    for (const set of SELECT_SETS) {
      for (let i = 0; i < PUZZLES.length; i++) {
        const p = PUZZLES[i];
        if ((p.set || 'cozy') !== set.id || solved[p.id]) continue;
        const b = Store.loadBoard(p.id);
        if (b && Array.isArray(b.cells) && b.cells.some(row => Array.isArray(row) && row.some(v => v))) return { i, carry: true };
        if (fresh === null) fresh = i;
      }
    }
    return fresh === null ? null : { i: fresh, carry: false };
  }

  // scroll the wall so a card shows (smoothly after a tap, at once on the way back) and give it a little lift
  bringIntoView(i, smooth) {
    const card = this.cards[i]; if (!card) return null;
    this.fillCard(card);
    const { h } = viewSize(this), top = HUD.topBottom();
    const half = card.height / 2, onScreen = card.y + this.content.y;
    if (onScreen - half < top + 8 || onScreen + half > h - 8) {
      const to = Phaser.Math.Clamp(-(card.y - (top + h) / 2), -this.maxScroll, 0);
      if (smooth && !calmMotion()) this.tweens.add({ targets: this.content, y: to, duration: 320, ease: 'Sine.easeInOut' });
      else this.content.y = to;
    }
    if (!calmMotion()) this.tweens.add({ targets: card, scale: 1.08, duration: 160, yoyo: true, delay: smooth ? 200 : 120, ease: 'Sine.easeOut' });
    return card;
  }

  // a house pill: pink, brown outline, a brown press shadow, a cream number badge and the house arrow
  makeNextButton(x, y, nu) {
    const c = this.add.container(x, y);
    const label = addText(this, 0, 0, nu.carry ? 'Continue' : 'Next puzzle', 16, THEME.ink, { fontStyle: '600' }).setOrigin(0, 0.5);
    const num = addText(this, 0, 0, String(nu.i + 1), 13, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
    const bw = Math.max(26, num.width + 12), aw = 20, gap = 8, padL = 18, padR = 12, H = 40;
    const W = padL + label.width + gap + bw + gap + aw + padR;
    const g = this.add.graphics();
    const lx = -W / 2 + padL;
    label.setPosition(lx, 0);
    const bx = lx + label.width + gap + bw / 2;
    num.setPosition(bx, 0);
    const ax = bx + bw / 2 + gap;   // the arrow's left end
    const draw = (dy) => {
      g.clear();
      if (!dy) g.fillStyle(hex(THEME.cardEdge)).fillRoundedRect(-W / 2, -H / 2 + 3, W, H, H / 2);
      g.fillStyle(hex(THEME.accent)).fillRoundedRect(-W / 2, -H / 2 + dy, W, H, H / 2);
      g.lineStyle(2, hex(THEME.cardEdge)).strokeRoundedRect(-W / 2, -H / 2 + dy, W, H, H / 2);
      g.fillStyle(hex(THEME.card)).fillRoundedRect(bx - bw / 2, -13 + dy, bw, 26, 13);
      g.lineStyle(1.5, hex(THEME.cardEdge)).strokeRoundedRect(bx - bw / 2, -13 + dy, bw, 26, 13);
      // the house arrow: a cream tube with a brown outline, then its head
      g.lineStyle(6, hex(THEME.cardEdge)).lineBetween(ax + 1, dy, ax + 12, dy);
      g.lineStyle(3, hex(THEME.card)).lineBetween(ax + 1, dy, ax + 12, dy);
      g.fillStyle(hex(THEME.card)).fillTriangle(ax + 10, dy - 6.5, ax + 19, dy, ax + 10, dy + 6.5);
      g.lineStyle(1.8, hex(THEME.cardEdge)).strokeTriangle(ax + 10, dy - 6.5, ax + 19, dy, ax + 10, dy + 6.5);
      g.fillStyle(hex(THEME.cardEdge)).fillCircle(ax + 1, dy, 3);
      g.fillStyle(hex(THEME.card)).fillCircle(ax + 1, dy, 1.5);
      label.y = dy; num.y = dy;
    };
    draw(0);
    c.add([g, label, num]);
    c.setSize(W, Math.max(44, H + 4));
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', (ptr) => { c.pressed = onCanvas(ptr); if (c.pressed) draw(3); });
    c.on('pointerout', () => { c.pressed = false; draw(0); });
    c.on('pointerup', (ptr) => {
      draw(0);
      if (!c.pressed || !onCanvas(ptr) || this.going) return;
      c.pressed = false;
      if (this.dragged || ptr.y / DPR < HUD.topBottom()) return;   // hidden under the house frame
      this.going = true;
      Sfx.click();
      this.bringIntoView(nu.i, true);
      this.time.delayedCall(calmMotion() ? 0 : 560, () => this.scene.start('Play', { index: nu.i }));
    });
    return c;
  }

  makeCard(p, i, cx, cy, cw, ch, isSolved, into) {
    const c = into || this.add.container(cx, cy);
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
