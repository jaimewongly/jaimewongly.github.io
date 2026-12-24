// The scene for the glade and every burrow room: draws the map, reads the
// controls, asks Follow (follower.js) what happens, and animates the answer.

const STEP_MS = 150;     // how long one step takes
const IDLE_MS = 170;     // how often Pip catches up while Moss stands still

class RoomScene extends Phaser.Scene {
  constructor() { super('Room'); }

  init(data) {
    this.roomId = data.room || 0;
    this.fromRoom = data.from || 0;
    this.skipHint = !!data.restart;
    this.keep = data.keep || null;
  }

  // Turning the phone (or resizing the window) redraws the room: carry on from where the two of them stand,
  // not from the room's start. (Mid-dialogue or mid-door it starts the room afresh, as before.)
  restartData() {
    const keep = this.state && !this.busy ? JSON.parse(JSON.stringify(this.state)) : null;
    return { room: this.roomId, from: this.fromRoom, restart: true, keep };
  }

  create() {
    if (window.HOUSE_KIT) HOUSE_KIT.showCorner(false);   // the arcade button shows on the title screen only
    setupCamera(this);
    makeArt(this);
    const def = this.roomId === 0 ? GLADE : ROOMS[this.roomId - 1];
    this.def = def;
    this.room = parseRoom(def);
    this.look = this.roomId === 0 ? 'glade' : 'burrow';
    this.isGlade = this.roomId === 0;
    if (this.isGlade) {
      // Burrow doors open one at a time, in order.
      const done = Save.done;
      this.room.isBlocked = (x, y) => {
        const e = this.room.entrances.find(en => en.x === x && en.y === y);
        return !!e && e.n > done + 1;
      };
      if (this.fromRoom) this.placeAtDoor(this.fromRoom);
    }
    this.state = this.keep || Follow.newState(this.room);
    this.moving = false;
    this.queued = [];        // taps that came in mid-step, played in order as each step ends
    this.busy = false;        // true during dialogue and transitions
    this.held = null;         // direction currently held (keyboard or d-pad)
    this.heldKeys = [];
    this.idleTimer = 0;
    this.saidStuck = false;
    this.exitNagAt = null;

    this.layout();
    this.drawMap();
    this.makeFriends();
    this.makeHud();
    this.makeControls();
    this.setupKeys();
    this.refreshTiles(true);
    if (this.keep) {
      this.face(this.moss, this.state.moss.dir); this.face(this.pip, this.state.pip.dir);
      this.pin.setVisible(!!this.state.staying);
      if (this.room.lantern && this.state.lantern) {   // the lantern was already picked up
        this.tweens.killTweensOf(this.lanternImg); this.tweens.killTweensOf(this.lanternGlow);
        this.lanternImg.setVisible(false); this.lanternGlow.setAlpha(0);
        if (this.hudLantern) this.hudLantern.setTexture('lantern');
      }
      this.keep = null;
    }

    this.cameras.main.fadeIn(250, 243, 234, 216);
    if (this.isGlade && !Save.introSeen) this.time.delayedCall(350, () => this.introDialogue());
    else if (!this.isGlade && !this.skipHint) this.time.delayedCall(300, () => this.showHint());
    else if (this.isGlade && this.fromRoom && Save.done >= 4 && this.fromRoom === 4) {
      this.time.delayedCall(500, () => this.sayMoss('All four lanterns! To the tree!', 2400));
    }
  }

  // When coming back from a burrow, start next to that burrow's door.
  placeAtDoor(n) {
    const e = this.room.entrances.find(en => en.n === n);
    if (!e) return;
    const dx = e.x < this.room.w / 2 ? 1 : -1;
    this.room.start = { x: e.x, y: e.y + 1 };
    this.room.pipStart = { x: e.x + dx, y: e.y + 1 };
  }

  // ---------- Sizes and positions ----------

  layout() {
    const { w, h } = viewSize(this);
    this.vw = w; this.vh = h;
    this.touch = isTouch();
    this.landscape = this.touch && w > h * 1.25;
    // keep clear of the iPhone notch and home bar
    const sa = this.sa = safeArea();
    this.edge = this.landscape ? Math.max(sa.l, sa.r) : 0;   // the same on both sides, so the map stays in the middle
    const top = 54 + sa.t;
    let ctrlH = (this.touch ? (this.landscape ? 0 : Math.min(190, Math.max(150, h * 0.24))) : 70) + sa.b;
    const sideW = this.landscape ? Math.min(180, w * 0.22) : 0;
    const availW = w - 16 - sideW * 2 - this.edge * 2, availH = h - top - ctrlH - 14;
    // The glade's big tree pokes up above the map, so leave room for it.
    const extra = this.isGlade ? 1.4 : 0;
    const maxS = Math.min(availW / this.room.w, availH / (this.room.h + extra), 64);
    // Pick a tile size that is a whole number of screen pixels per art pixel,
    // so the pixel art stays sharp instead of blurry or uneven.
    const k = Math.floor(maxS * DPR / ART);
    const crisp = k * ART / DPR;
    // ...unless that would make the map much smaller (small phones): then fill the space.
    this.S = (k >= 2 && crisp >= maxS * 0.85) ? crisp : Math.max(12, Math.floor(maxS));
    this.mapW = this.S * this.room.w; this.mapH = this.S * this.room.h;
    this.ox = Math.round((w - this.mapW) / 2);
    this.oy = Math.round(top + (availH - this.mapH - extra * this.S) / 2 + extra * this.S + 4);
    this.ctrlTop = h - ctrlH;
    this.sideW = sideW;
  }

  tileX(x) { return this.ox + x * this.S + this.S / 2; }
  tileY(y) { return this.oy + y * this.S + this.S / 2; }

  // ---------- Drawing the map ----------

  drawMap() {
    const bg = this.add.graphics().setDepth(-10);
    const back = this.isGlade ? '#cfe8b8' : '#d9c4a0';
    bg.fillStyle(hex(back), 1).fillRect(0, 0, this.vw, this.vh);
    // soft dots behind the map
    bg.fillStyle(hex(this.isGlade ? '#c2e0a8' : '#ceb68f'), 1);
    for (let y = 10; y < this.vh; y += 26) for (let x = ((y / 26) % 2) * 13 + 6; x < this.vw; x += 26) bg.fillCircle(x, y, 3);
    // drop shadow under the map
    bg.fillStyle(0x000000, 0.12).fillRoundedRect(this.ox - 4, this.oy + 2, this.mapW + 8, this.mapH + 8, 10);

    const S = this.S, scale = S / ART;
    this.tileImgs = {};
    this.waterImgs = [];
    const g = this.room.grid;
    for (let y = 0; y < this.room.h; y++) {
      for (let x = 0; x < this.room.w; x++) {
        const t = g[y][x];
        const below = y + 1 < this.room.h ? g[y + 1][x] : '#';
        let key;
        if (t === '#' || t === 'T') key = `${this.look}_wall${'#T'.includes(below) ? '' : '_front'}`;
        else if (t === '~') key = 'water0';
        else if (t === 't') key = `${this.look}_thorns`;
        else if (t === 'o') key = 'bush';
        else if (t === 'f') key = 'flowers';
        else if (t === 'E') key = 'exit';
        else if (t === 'G') key = 'treegate';
        else if (t >= 'a' && t <= 'd') key = `${this.look}_plate_${t.toUpperCase()}`;
        else if (t >= 'A' && t <= 'D') key = `${this.look}_gate_${t}`;
        else if (t >= '1' && t <= '9') key = this.room.isBlocked(x, y) ? 'door_locked' : 'door';
        else key = `${this.look}_floor${(x * 7 + y * 13) % 4}`;
        if (t === 'T') key = `glade_floor${(x + y) % 4}`;
        const img = this.add.image(this.tileX(x), this.tileY(y), key).setScale(scale).setDepth(-5);
        this.tileImgs[y * this.room.w + x] = img;
        if (t === '~') {
          this.waterImgs.push(img);
          if (this.isGlade && (x + y) % 2 === 0) this.add.image(img.x, img.y, 'lily').setScale(scale).setDepth(-4);
        }
        if (t >= '1' && t <= '9') {
          const lbl = addText(this, img.x, img.y - S * 0.62, t, Math.max(11, S * 0.38), '#ffffff', { fontStyle: '600', stroke: '#6b4a35', strokeThickness: 4 })
            .setOrigin(0.5).setDepth(-3);
          if (this.room.isBlocked(x, y)) lbl.setAlpha(0.55);
        }
      }
    }
    // animate the water
    this.waterFrame = 0;
    if (this.waterImgs.length) {
      this.time.addEvent({ delay: 600, loop: true, callback: () => {
        this.waterFrame ^= 1;
        this.waterImgs.forEach(i => i.setTexture('water' + this.waterFrame));
      } });
    }
    if (this.isGlade) this.drawTree();
    if (this.room.lantern) {
      const L = this.room.lantern;
      this.lanternGlow = this.add.image(this.tileX(L.x), this.tileY(L.y), 'glow').setScale(scale * 0.7).setDepth(-2).setAlpha(0.9);
      this.lanternImg = this.add.image(this.tileX(L.x), this.tileY(L.y) - S * 0.1, 'lantern').setScale(scale).setDepth(this.tileY(L.y));
      this.tweens.add({ targets: this.lanternImg, y: this.lanternImg.y - S * 0.12, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: this.lanternGlow, alpha: 0.5, duration: 900, yoyo: true, repeat: -1 });
    }
  }

  drawTree() {
    const S = this.S, scale = S / ART;
    const tx = this.tileX(7), ty = this.oy + 3 * S;      // bottom of the T block
    this.add.image(tx, ty, 'tree').setOrigin(0.5, 1).setScale(scale * 1.15).setDepth(ty - 1);
    const spots = [[-1.05, -2.0], [1.05, -2.1], [-0.45, -2.85], [0.55, -2.65]];
    const done = Save.done;
    spots.forEach(([dx, dy], i) => {
      const lit = i < done;
      const x = tx + dx * S, y = ty + dy * S;
      if (lit) {
        const gl = this.add.image(x, y, 'glow').setScale(scale * 0.55).setDepth(ty);
        this.tweens.add({ targets: gl, alpha: 0.5, duration: 1000 + i * 120, yoyo: true, repeat: -1 });
      }
      const l = this.add.image(x, y, lit ? 'lantern' : 'lantern_off').setScale(scale * 0.8).setDepth(ty);
      this.tweens.add({ targets: l, angle: { from: -5, to: 5 }, duration: 1400 + i * 150, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    if (done >= 4 && this.room.treeGate) {
      const G = this.room.treeGate;
      const img = this.tileImgs[G.y * this.room.w + G.x];
      img.setTexture('treegate_lit');
      this.tweens.add({ targets: img, alpha: 0.75, duration: 700, yoyo: true, repeat: -1 });
    }
  }

  // Updates plates (up/down) and gates (open/shut) to match the state.
  refreshTiles(first) {
    const st = this.state;
    for (const p of this.room.plates) {
      const down = Follow.same(p, st.moss) || Follow.same(p, st.pip);
      const img = this.tileImgs[p.y * this.room.w + p.x];
      const key = `${this.look}_plate_${p.g.toUpperCase()}${down ? '_down' : ''}`;
      if (img.texture.key !== key) { img.setTexture(key); if (!first) Sfx.plate(); }
    }
    for (const d of this.room.gates) {
      const img = this.tileImgs[d.y * this.room.w + d.x];
      const key = `${this.look}_gate_${d.g}${st.open[d.g] ? '_open' : ''}`;
      if (img.texture.key !== key) {
        img.setTexture(key);
        if (!first) {
          this.tweens.add({ targets: img, scaleY: img.scaleY * 0.85, duration: 80, yoyo: true });
        }
      }
    }
  }

  // ---------- Moss and Pip on screen ----------

  makeFriends() {
    const scale = this.S / ART;
    const make = (who, pos) => {
      const shadow = this.add.image(0, this.S * 0.36, 'shadow').setScale(scale * (who === 'pip' ? 0.8 : 1));
      const sprite = this.add.image(0, 0, `${who}_down`).setScale(scale).setOrigin(0.5, 0.55);
      const cont = this.add.container(this.tileX(pos.x), this.tileY(pos.y), [shadow, sprite]);
      // mood: null, 'blink' or 'happy' (Moss only). blinkIn / idleMs time her blinks and idle hops.
      return { who, cont, sprite, shadow, hop: { v: 0 }, squash: { v: 0 }, dir: 'down', mood: null, blinkIn: 1800, idleMs: 0 };
    };
    this.moss = make('moss', this.state.moss);
    this.pip = make('pip', this.state.pip);
    this.pin = this.add.image(0, 0, 'pin').setScale(scale * 0.9).setVisible(false);
    this.pip.cont.add(this.pin);
    this.pin.y = -this.S * 0.78;
    this.face(this.moss, 'down');
    this.face(this.pip, 'down');
  }

  face(ent, dir) {
    ent.dir = dir;
    this.showFace(ent);
  }

  // Picks the texture for a friend's direction, plus Moss's blink or happy face (none from behind).
  showFace(ent) {
    const d = ent.dir === 'left' ? 'right' : ent.dir;
    const key = `${ent.who}_${d}` + (ent.mood && d !== 'up' ? '_' + ent.mood : '');
    if (ent.sprite.texture.key !== key) ent.sprite.setTexture(key);
    ent.sprite.setFlipX(ent.dir === 'left');
  }

  setMood(ent, mood) { ent.mood = mood; this.showFace(ent); }

  // Moss blinks every few seconds, and when she stands still for a while she does a little happy hop.
  mossIdle(ent, delta) {
    ent.blinkIn -= delta;
    if (ent.blinkIn <= 0) {
      ent.blinkIn = 2200 + Math.random() * 2600;
      if (!ent.mood) {
        this.setMood(ent, 'blink');
        this.time.delayedCall(130, () => { if (ent.mood === 'blink') this.setMood(ent, null); });
      }
    }
    if (this.moving || this.busy || ent.hop.v > 0) { ent.idleMs = 0; return; }
    ent.idleMs += delta;
    if (ent.idleMs < 3600) return;
    ent.idleMs = -Math.random() * 1800;            // so the hops don't feel like a metronome
    this.setMood(ent, 'happy');
    // crouch, hop up, land with a squash
    this.tweens.add({ targets: ent.squash, v: 0.7, duration: 90, yoyo: true, ease: 'Quad.easeOut', onComplete: () => {
      this.tweens.add({ targets: ent.hop, v: 0.13, duration: 170, yoyo: true, ease: 'Quad.easeOut', onComplete: () => {
        ent.squash.v = 1;
        this.tweens.add({ targets: ent.squash, v: 0, duration: 140, ease: 'Quad.easeOut' });
        this.time.delayedCall(260, () => { if (ent.mood === 'happy') this.setMood(ent, null); });
      } });
    } });
  }

  // Stops an idle hop at once, so walking or bumping never fights with it.
  calm(ent) {
    this.tweens.killTweensOf(ent.hop); this.tweens.killTweensOf(ent.squash);
    ent.hop.v = 0; ent.squash.v = 0; ent.idleMs = 0;
    if (ent.mood === 'happy') ent.mood = null;
  }

  // Slides a friend to a square with a little hop and squash.
  walk(ent, pos, dir, { hop = 0.16, ms = STEP_MS } = {}) {
    this.calm(ent);
    this.face(ent, dir);
    this.tweens.add({ targets: ent.cont, x: this.tileX(pos.x), y: this.tileY(pos.y), duration: ms, ease: 'Sine.easeInOut' });
    ent.hop.v = 0;
    this.tweens.add({ targets: ent.hop, v: hop, duration: ms / 2, yoyo: true, ease: 'Quad.easeOut' });
    this.time.delayedCall(ms, () => {
      ent.squash.v = 1;
      this.tweens.add({ targets: ent.squash, v: 0, duration: 120, ease: 'Quad.easeOut' });
    });
  }

  nudge(ent, dir) {
    this.calm(ent);
    const d = DIRS[dir];
    const bx = this.tileX(this.state[ent.who].x), by = this.tileY(this.state[ent.who].y);
    this.tweens.add({ targets: ent.cont, x: bx + d.x * this.S * 0.14, y: by + d.y * this.S * 0.14, duration: 60, yoyo: true,
      onComplete: () => { ent.cont.x = bx; ent.cont.y = by; } });
  }

  sayMoss(text, ms) { speech(this, this.moss, this.moss.cont.x, this.moss.cont.y - this.S * 0.62, text, ms); }
  sayPip(text, ms) { Sfx.chirp(); speech(this, this.pip, this.pip.cont.x, this.pip.cont.y - this.S * 0.78, text, ms); }

  // ---------- Turns ----------

  doStep(dir) {
    if (this.busy) return;
    if (this.moving) { if (this.queued.length < 3) this.queued.push(dir); return; }
    Sfx.wake();
    const before = { moss: { ...this.state.moss }, pip: { ...this.state.pip } };
    const r = Follow.step(this.room, this.state, dir);
    this.idleTimer = 0;
    if (r.moved) {
      this.moving = true;
      Sfx.step();
      this.walk(this.moss, this.state.moss, dir);
      this.time.delayedCall(STEP_MS, () => { this.moving = false; this.afterMove(); this.runQueued(); });
    } else {
      this.face(this.moss, dir);
      this.nudge(this.moss, dir);
      this.moving = true;
      this.time.delayedCall(130, () => { this.moving = false; this.runQueued(); });
      if (r.bumped !== 'wall') this.reactToBump(r.bumped);
      else Sfx.bonk();
    }
    if (r.pipMoved) {
      if (r.swapped) { Sfx.swap(); this.walk(this.pip, this.state.pip, this.state.pip.dir, { hop: 0.5 }); this.swapSparkle(before); }
      else this.walk(this.pip, this.state.pip, this.state.pip.dir);
    }
    this.handleReport(r);
  }

  swapSparkle(before) {
    const x = (this.tileX(before.moss.x) + this.tileX(before.pip.x)) / 2;
    const y = (this.tileY(before.moss.y) + this.tileY(before.pip.y)) / 2 - this.S * 0.3;
    sparkleBurst(this, x, y, 8, ['#fff3c2', '#ffd36e', '#8cc56d'], this.S * 0.6, Math.max(2, this.S / 10));
  }

  reactToBump(reason) {
    Sfx.bonk();
    const now = this.time.now;
    if (this.lastBump && this.lastBump.reason === reason && now - this.lastBump.at < 1600) return;
    this.lastBump = { reason, at: now };
    switch (reason) {
      case 'water': this.sayMoss('Too splashy for me!'); break;
      case 'thorns': this.sayMoss('Thorns? I\'m too mossy to feel them!'); break;
      case 'gate': this.sayMoss('It\'s shut tight.'); break;
      case 'locked': this.sayMoss('Locked! Try the other burrows first.', 2200); break;
      case 'staying': this.sayPip('I\'m holding this spot!'); break;
      case 'pip-thorns': this.sayPip('Eek, I can\'t go in the thorns!'); break;
      case 'pip-water': this.sayPip('Hmm, can\'t swap there.'); break;
      default: break;
    }
  }

  // Everything that can happen at the end of a turn (moving or not).
  handleReport(r) {
    this.refreshTiles(false);
    if (r.opened && r.opened.length) Sfx.gate();
    this.pin.setVisible(this.state.staying);
    if (r.pipMoved || Follow.adjacent(this.state.moss, this.state.pip)) this.saidStuck = false;
    if (r.pipStuck && !this.saidStuck && !this.state.staying) {
      this.saidStuck = true;
      this.time.delayedCall(250, () => this.sayPip('I can\'t reach you from here!', 1900));
    }
    if (r.gotLantern) this.collectLantern();
    if (r.exitNeeds) {
      if (this.exitNagAt === null || this.time.now - this.exitNagAt > 2500) {
        this.exitNagAt = this.time.now;
        this.sayMoss(r.exitNeeds === 'lantern' ? 'We still need the lantern!' : 'Wait for Pip!');
      }
    }
    if (r.complete) this.time.delayedCall(STEP_MS + 40, () => this.roomComplete());
  }

  afterMove() {
    if (!this.isGlade) return;
    const m = this.state.moss;
    const e = this.room.entrances.find(en => en.x === m.x && en.y === m.y);
    if (e) { this.enterRoom(e.n); return; }
    const G = this.room.treeGate;
    if (G && Follow.same(G, m)) {
      if (Save.done >= 4) this.goEnding();
      else this.sayMoss(`The lantern tree needs ${4 - Save.done} more lantern${4 - Save.done === 1 ? '' : 's'}.`, 2200);
    }
  }

  // Quick taps on the phone arrows can land while a step is still playing; keep up to three.
  runQueued() {
    if (this.busy) { this.queued = []; return; }
    const q = this.queued.shift();
    if (!q) return;
    if (q === 'stay') { this.toggleStay(); this.runQueued(); } else this.doStep(q);
  }

  toggleStay() {
    if (this.busy) return;
    if (this.moving) { if (this.queued.length < 3) this.queued.push('stay'); return; }
    Sfx.wake();
    const r = Follow.toggleStay(this.room, this.state);
    if (r.staying) { Sfx.stay(); this.sayPip('I\'ll stay here!'); }
    else { Sfx.come(); this.sayPip('Coming!'); }
    this.pin.setVisible(this.state.staying);
    this.pin.setScale(0); this.tweens.add({ targets: this.pin, scale: this.S / ART * 0.9, duration: 180, ease: 'Back.easeOut' });
    if (r.pipMoved) this.walk(this.pip, this.state.pip, this.state.pip.dir);
    this.updateStayButton();
    this.handleReport(r);
  }

  collectLantern() {
    Sfx.lantern();
    const img = this.lanternImg;
    this.tweens.killTweensOf(img);
    this.tweens.killTweensOf(this.lanternGlow);
    this.tweens.add({ targets: this.lanternGlow, alpha: 0, duration: 300 });
    sparkleBurst(this, img.x, img.y, 14, ['#ffd36e', '#ff7a59', '#fff6d0'], this.S * 1.1, Math.max(2, this.S / 9));
    const target = this.hudLantern;
    this.tweens.add({ targets: img, x: target.x, y: target.y, scale: target.scaleX, duration: 650, ease: 'Cubic.easeInOut', onComplete: () => {
      img.setVisible(false);
      target.setTexture('lantern');
      this.tweens.add({ targets: target, scale: target.scaleX * 1.4, duration: 140, yoyo: true });
    } });
    this.time.delayedCall(250, () => this.sayMoss('Got the lantern! Back to the door!', 2000));
  }

  // ---------- Leaving rooms ----------

  enterRoom(n) {
    this.busy = true;
    Sfx.click();
    this.cameras.main.fadeOut(260, 243, 234, 216);
    this.time.delayedCall(280, () => this.scene.restart({ room: n }));
  }

  roomComplete() {
    if (this.busy) return;
    this.busy = true;
    Sfx.win();
    if (Save.done < this.roomId) Save.done = this.roomId;
    sparkleBurst(this, this.moss.cont.x, this.moss.cont.y, 24, ['#ffd36e', '#ff8fab', '#8cc56d', '#6fb4ff'], this.S * 2.4, Math.max(3, this.S / 7));
    this.walk(this.moss, this.state.moss, 'down', { hop: 0.5, ms: 260 });
    this.walk(this.pip, this.state.pip, 'down', { hop: 0.6, ms: 260 });
    this.time.delayedCall(260, () => this.sayPip(this.roomId === 4 ? 'That\'s all four!' : 'We did it!'));
    this.time.delayedCall(1500, () => this.leaveTo(0, this.roomId));
  }

  leaveTo(room, from) {
    this.busy = true;
    this.cameras.main.fadeOut(300, 243, 234, 216);
    this.time.delayedCall(320, () => this.scene.restart({ room, from }));
  }

  goEnding() {
    this.busy = true;
    Sfx.lantern();
    this.cameras.main.fadeOut(900, 43, 42, 76);
    this.time.delayedCall(950, () => this.scene.start('Ending'));
  }

  // ---------- HUD, hint and dialogue ----------

  makeHud() {
    const w = this.vw;
    const bar = this.add.graphics().setDepth(7000);
    const T = this.sa.t, L = Math.max(this.sa.l, this.edge), R = Math.max(this.sa.r, this.edge);
    bar.fillStyle(hex(THEME.card), 0.92).fillRoundedRect(8 + L, 8 + T, w - 16 - L - R, 40, 14);
    this.add.existing(bar);
    const title = this.isGlade || w < 480 ? this.def.name : `${this.roomId}. ${this.def.name}`;
    const titleText = addText(this, 20 + L, 28 + T, title, w < 480 ? 15 : 19, THEME.ink, { fontStyle: '600' }).setOrigin(0, 0.5).setDepth(7001);
    const btns = [];
    btns.push({ label: Sfx.muted ? 'Sound off' : 'Sound on', w: 86, fn: (b) => { Sfx.setMuted(!Sfx.muted); b.label.setText(small ? (Sfx.muted ? '♪ off' : '♪ on') : (Sfx.muted ? 'Sound off' : 'Sound on')); Sfx.click(); } });
    if (!this.isGlade) {
      btns.push({ label: 'Retry', w: 58, fn: () => { Sfx.click(); this.restartRoom(); } });
      btns.push({ label: 'Glade', w: 58, fn: () => { Sfx.click(); this.leaveTo(0, this.roomId); } });
    }
    btns.push({ label: '?', fn: () => { Sfx.click(); this.isGlade ? this.introDialogue(true) : this.showHint(); } });
    const small = w < 480;
    if (small) btns[0].label = Sfx.muted ? '♪ off' : '♪ on', btns[0].w = 52;
    let x = w - 14 - R;
    btns.forEach(b => {
      const bw = b.w ? (small ? Math.min(b.w, 54) : b.w) : 32;
      const btn = addButton(this, x - bw / 2, 27 + T, bw, 30, b.label, { size: small ? 13 : 15, hitPad: { x: Math.max(3, (44 - bw) / 2), y: 7 }, onUp: () => b.fn(btn) }).setDepth(7001);
      x -= bw + 6;
    });
    x -= 18;
    // Lantern counter (rooms) or lanterns found so far (glade).
    const scale = this.S / ART;
    const hudScale = Math.min(1.6, 26 / ART);
    if (!this.isGlade) {
      this.hudLantern = this.add.image(small ? titleText.x + titleText.width + 14 : x - 4, 27 + T, 'lantern_off').setScale(hudScale).setDepth(7001);
    } else {
      addText(this, x + 10, 28 + T, `${Save.done}/4`, 17, THEME.ink, { fontStyle: '600' }).setOrigin(1, 0.5).setDepth(7001);
      this.add.image(x - 30, 27 + T, 'lantern').setScale(hudScale).setDepth(7001);
    }
    void scale;
  }

  restartRoom() {
    if (this.busy) return;
    this.busy = true;
    this.cameras.main.fadeOut(180, 243, 234, 216);
    this.time.delayedCall(190, () => this.scene.restart({ room: this.roomId, from: this.fromRoom, restart: true }));
  }

  showHint() {
    if (!this.def.hint) return;
    if (this.hintBox) this.hintBox.destroy();
    const w = Math.min(this.vw - 24, 520);
    const t = addText(this, 0, 0, this.def.hint, this.vw < 420 ? 15 : 17, THEME.ink, { align: 'center', wordWrap: { width: w - 28 } }).setOrigin(0.5);
    const h = t.height + 22;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.12).fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 14);
    g.fillStyle(hex('#fff7df'), 1).fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    g.lineStyle(2, hex(THEME.sun), 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    const y = Math.max(this.oy + h / 2 + 4, this.oy + this.mapH - h / 2 - 6);
    const c = this.add.container(this.vw / 2, this.oy - h / 2 - 2 > 52 + this.sa.t + h / 2 ? this.oy - h / 2 - 4 : y, [g, t]).setDepth(6500);
    c.setSize(w, h).setInteractive();
    c.on('pointerdown', () => fade());
    c.alpha = 0;
    this.tweens.add({ targets: c, alpha: 1, duration: 200 });
    const fade = () => { if (c.active) this.tweens.add({ targets: c, alpha: 0, duration: 300, onComplete: () => c.destroy() }); };
    this.time.delayedCall(6500, fade);
    this.hintBox = c;
  }

  // A simple dialogue box: tap or press a key to see the next line.
  dialogue(lines, done) {
    this.busy = true;
    this.held = null;
    const w = Math.min(this.vw - 20 - this.sa.l - this.sa.r, 560);
    const box = this.add.container(this.vw / 2, 0).setDepth(8000);
    const g = this.add.graphics();
    const name = addText(this, 0, 0, '', 16, '#ffffff', { fontStyle: '600' });
    const text = addText(this, 0, 0, '', this.vw < 420 ? 16 : 18, THEME.ink, { wordWrap: { width: w - 36 }, lineSpacing: 4 });
    const more = addText(this, 0, 0, '▼', 14, THEME.inkSoft);
    box.add([g, name, text, more]);
    const shade = this.add.rectangle(0, 0, this.vw, this.vh, 0x2b2130, 0.25).setOrigin(0).setDepth(7999).setInteractive();
    let i = 0;
    const show = () => {
      const [who, str] = lines[i];
      text.setText(str);
      const h = Math.max(84, text.height + 46);
      const y = this.vh - h - 12 - (this.touch && !this.landscape ? Math.max(0, this.vh - this.ctrlTop - 40) : this.sa.b);
      box.y = Math.max(60 + this.sa.t, y);
      g.clear();
      g.fillStyle(0x000000, 0.15).fillRoundedRect(-w / 2, 4, w, h, 16);
      g.fillStyle(hex(THEME.card), 1).fillRoundedRect(-w / 2, 0, w, h, 16);
      g.lineStyle(3, hex(THEME.cardEdge), 1).strokeRoundedRect(-w / 2, 0, w, h, 16);
      const tagCol = who === 'Moss' ? '#9a6a45' : who === 'Pip' ? '#d9a93c' : '#8f7d88';
      name.setText(who || '');
      name.setVisible(!!who);
      if (who) {
        g.fillStyle(hex(tagCol), 1).fillRoundedRect(-w / 2 + 14, -14, name.width + 20, 26, 10);
        name.setPosition(-w / 2 + 24, -11);
      }
      text.setPosition(-w / 2 + 18, who ? 20 : 16);
      more.setPosition(w / 2 - 26, h - 24);
      if (who === 'Pip') Sfx.chirp();
    };
    const next = () => {
      Sfx.click();
      i++;
      if (i >= lines.length) {
        box.destroy(); shade.destroy();
        this.input.keyboard.off('keydown', onKey);
        this.busy = false;
        if (done) done();
        return;
      }
      show();
    };
    const onKey = (e) => { if (['Space', 'Enter', 'KeyZ', 'KeyX'].includes(e.code)) next(); };
    shade.on('pointerdown', next);
    this.time.delayedCall(150, () => this.input.keyboard.on('keydown', onKey));
    this.tweens.add({ targets: more, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });
    show();
  }

  introDialogue(again) {
    const lines = [
      [null, 'It\'s the night of the Lantern Festival in Willowby Glade...'],
      [null, '...but a gust of wind blew the four festival lanterns down into the burrows!'],
      ['Moss', 'Don\'t worry, Pip. We\'ll fetch them back. Stick close to me!'],
      ['Pip', 'Right behind you! Always!'],
      [null, this.touch
        ? 'Use the arrows to walk. Pip follows in your footsteps. The Stay button tells Pip to wait or come.'
        : 'Arrow keys or WASD to walk. Pip follows in your footsteps. Space tells Pip to stay or come.'],
      [null, 'Start with burrow 1, top left. Each lantern you bring back lights up the big tree.'],
    ];
    this.dialogue(again ? lines.slice(4) : lines, () => { Save.introSeen = true; });
  }

  // ---------- Controls ----------

  setupKeys() {
    const map = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
    this.input.keyboard.on('keydown', (e) => {
      const d = map[e.code];
      if (d) {
        e.preventDefault && e.preventDefault();
        this.heldKeys = this.heldKeys.filter(k => k !== d);
        this.heldKeys.push(d);
        if (!e.repeat) this.doStep(d);
        return;
      }
      if (this.busy) return;
      if (e.code === 'Space' || e.code === 'KeyZ' || e.code === 'KeyX') this.toggleStay();
      else if (e.code === 'KeyR' && !this.isGlade) this.restartRoom();
      else if (e.code === 'Escape' && !this.isGlade) this.leaveTo(0, this.roomId);
      else if (e.code === 'KeyM') { Sfx.setMuted(!Sfx.muted); }
    });
    this.input.keyboard.on('keyup', (e) => {
      const d = map[e.code];
      if (d) this.heldKeys = this.heldKeys.filter(k => k !== d);
    });
    this.input.keyboard.addCapture('UP,DOWN,LEFT,RIGHT,SPACE');
    if (!this.blurHooked) {
      this.blurHooked = true;
      this.game.events.on('blur', () => { this.heldKeys = []; this.held = null; });
    }
  }

  makeControls() {
    const w = this.vw, h = this.vh;
    const stayW = 112, stayH = 52;
    if (!this.touch) {
      // Desktop: a Stay button and a line of key hints under the map.
      const y = Math.min(h - 36, this.oy + this.mapH + 34);
      this.stayBtn = addButton(this, w / 2 + 150 > w - 70 ? w - 70 : w / 2 + 150, y, stayW, 44, 'Stay', { color: '#ffe3a3', edge: '#e0b85c', size: 18, onUp: () => this.toggleStay() }).setDepth(7001);
      addText(this, this.stayBtn.x - 70, y, 'Arrows / WASD: walk    Space: Stay/Come' + (this.isGlade ? '' : '    R: restart'), 14, THEME.inkSoft)
        .setOrigin(1, 0.5).setDepth(7001);
      this.updateStayButton();
      return;
    }
    // Touch: a d-pad and a big Stay button.
    const pad = this.landscape
      ? { x: this.edge + this.sideW / 2 + 8, y: h - Math.min(110, h * 0.32) - this.sa.b, size: Math.min(54, this.sideW / 3.2) }
      : { x: Math.min(110, w * 0.28), y: this.ctrlTop + (h - this.sa.b - this.ctrlTop) / 2, size: Math.min(56, (h - this.sa.b - this.ctrlTop) / 3.3) };
    const s = pad.size;
    const arrows = { up: [0, -1, '▲'], down: [0, 1, '▼'], left: [-1, 0, '◀'], right: [1, 0, '▶'] };
    for (const [d, [dx, dy, lbl]] of Object.entries(arrows)) {
      addButton(this, pad.x + dx * s * 1.05, pad.y + dy * s * 1.05, s, s, lbl, {
        size: s * 0.36, color: '#fffaf0',
        onDown: () => { this.held = d; this.doStep(d); },
        onRelease: () => { if (this.held === d) this.held = null; },
      }).setDepth(7001);
    }
    const sx = this.landscape ? w - this.edge - this.sideW / 2 - 8 : w - Math.min(100, w * 0.25);
    const sy = this.landscape ? h - Math.min(110, h * 0.32) - this.sa.b : pad.y;
    this.stayBtn = addButton(this, sx, sy, Math.min(stayW + 10, w * 0.3), 64, 'Stay', { color: '#ffe3a3', edge: '#e0b85c', size: 20, onUp: () => this.toggleStay() }).setDepth(7001);
    this.updateStayButton();
  }

  updateStayButton() {
    if (!this.stayBtn) return;
    this.stayBtn.label.setText(this.state.staying ? 'Come!' : 'Stay');
  }

  // ---------- Every frame ----------

  update(time, delta) {
    // Hop, squash and Pip's gentle float.
    for (const ent of [this.moss, this.pip]) {
      if (!ent) continue;
      const float = ent.who === 'pip' ? (Math.sin(time / 260) + 1) * this.S * 0.045 + this.S * 0.06 : 0;
      ent.sprite.y = -ent.hop.v * this.S - float;
      const sq = ent.squash.v * 0.12;
      ent.sprite.scaleY = (this.S / ART) * (1 - sq);
      ent.sprite.scaleX = (this.S / ART) * (1 + sq * 0.6) * (ent.sprite.flipX ? 1 : 1);
      ent.shadow.scaleX = (this.S / ART) * (ent.who === 'pip' ? 0.8 : 1) * (1 - ent.hop.v * 0.8 - float / this.S);
      ent.cont.setDepth(ent.cont.y + (ent.who === 'moss' ? 0.5 : 0));
      if (ent.who === 'moss') this.mossIdle(ent, delta);
    }
    if (this.busy) return;
    // Keep walking while an arrow is held.
    const dir = this.held || this.heldKeys[this.heldKeys.length - 1];
    if (dir && !this.moving) { this.doStep(dir); return; }
    // Let Pip catch up while Moss stands still.
    if (!this.moving && !dir && !this.state.staying && !Follow.adjacent(this.state.moss, this.state.pip)) {
      this.idleTimer += delta;
      if (this.idleTimer >= IDLE_MS) {
        this.idleTimer = 0;
        const r = Follow.idle(this.room, this.state);
        if (r.pipMoved) this.walk(this.pip, this.state.pip, this.state.pip.dir);
        else if (!Follow.adjacent(this.state.moss, this.state.pip)) {
          // Lost Pip turns to look toward Moss.
          this.face(this.pip, Follow.dirBetween(this.state.pip, this.state.moss));
        }
        this.handleReport(r);
      }
    } else if (!this.moving && !dir && Follow.adjacent(this.state.moss, this.state.pip) && !this.state.staying) {
      // Idle friends turn to face each other now and then.
      this.idleTimer += delta;
      if (this.idleTimer > 1400) {
        this.idleTimer = 0;
        this.face(this.pip, Follow.dirBetween(this.state.pip, this.state.moss));
      }
    }
  }
}
