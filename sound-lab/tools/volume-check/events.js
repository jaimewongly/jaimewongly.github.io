// What to play for each game. tag: main = the sound you hear most (taps, merges, placing),
// big = win / fanfare, other = everything else, music = background music.
const music = (startFn, secs) => async () => { startFn(); for (let i = 0; i < secs * 1000 / 60; i++) { window.__vt += 0.06; await new Promise(r => setTimeout(r, 60)); } };
window.EVENTS = {
  'double-bubble': { events: [
    ['slide', 'main', () => __api.sound('slide')],
    ['fish merge lv2', 'main', () => __api.sound('merge', 2)],
    ['fish merge lv6', 'main', () => __api.sound('merge', 6)],
    ['cupcake merge lv2', 'main', () => { __api.settings.theme = 'cupcake'; __api.sound('merge', 2); __api.settings.theme = 'fish'; }],
    ['cupcake merge lv6', 'main', () => { __api.settings.theme = 'cupcake'; __api.sound('merge', 6); __api.settings.theme = 'fish'; }],
    ['new friend', 'other', () => __api.sound('friend')],
    ['undo', 'other', () => __api.sound('undo')],
    ['lose', 'other', () => __api.sound('lose')],
    ['win', 'big', () => __api.sound('win')],
  ]},
  'fish-tanks': { setup: () => SND.unlock && SND.unlock(), events: [
    ['fill', 'main', () => SND.fill(3)], ['drain', 'main', () => SND.drain()], ['plip', 'main', () => SND.plip()],
    ['tick', 'other', () => SND.tick()], ['boop', 'other', () => SND.boop()], ['bubbles', 'other', () => SND.bubbles()],
    ['chime', 'big', () => SND.chime()], ['sparkle', 'big', () => SND.sparkle()],
  ]},
  'big-top-meadow': { setup: () => SND.unlock && SND.unlock(), events: [
    ['pop', 'main', () => SND.pop()], ['tick', 'main', () => SND.tick()], ['rustle', 'main', () => SND.rustle()],
    ['boop', 'other', () => SND.boop()], ['pops', 'other', () => SND.pops()],
    ['chime', 'big', () => SND.chime()], ['calliope', 'big', () => SND.calliope()], ['chuff', 'big', () => SND.chuff()], ['toot', 'other', () => SND.toot()], ['whee', 'big', () => SND.whee()],
  ]},
  'lantern-festival': { setup: () => SND.unlock && SND.unlock(), events: [
    ['pomf', 'main', () => SND.pomf()], ['unpomf', 'main', () => SND.unpomf()], ['tick', 'main', () => SND.tick()],
    ['boop', 'other', () => SND.boop()], ['twinkle', 'other', () => SND.twinkle()], ['whoosh', 'other', () => SND.whoosh()],
    ['chime', 'big', () => SND.chime()], ['wave', 'big', () => SND.wave()], ['firework', 'big', () => SND.firework()],
  ]},
  'little-lagoons': { events: [
    ['sea', 'main', () => __api.sound(1)], ['dot', 'main', () => __api.sound(2)], ['empty', 'main', () => __api.sound(0)],
    ['win', 'big', () => __api.sound('win')],
  ]},
  'little-constellations': { setup: () => Sfx.unlock && Sfx.unlock(), events: [
    ['line', 'main', () => Sfx.line()], ['double', 'main', () => Sfx.double()], ['remove', 'main', () => Sfx.remove()],
    ['star done', 'other', () => Sfx.starDone()], ['boop', 'other', () => Sfx.boop()], ['whoosh', 'other', () => Sfx.whoosh()],
    ['chime', 'big', () => Sfx.chime()], ['win twinkle', 'big', () => Sfx.winTwinkle(12, 0.08)],
  ]},
  'noon-and-moon': { setup: () => SND.unlock && SND.unlock(), events: [
    ['sun', 'main', () => SND.sun()], ['moon', 'main', () => SND.moon()], ['tick', 'main', () => SND.tick()],
    ['boop', 'other', () => SND.boop()], ['star', 'other', () => SND.star()], ['dusk', 'other', () => SND.dusk()],
    ['chime', 'big', () => SND.chime()], ['dawn', 'big', () => SND.dawn()],
  ]},
  'carrot-patch': { events: [
    ['dig', 'main', () => __api.sfx.dig(5)], ['sign', 'main', () => __api.sfx.sign()], ['unsign', 'main', () => __api.sfx.unsign()],
    ['lose', 'other', () => __api.sfx.lose()], ['win', 'big', () => __api.sfx.win()],
  ]},
  'patchwork-sums': { events: [
    ['place', 'main', () => Sound.play('place')], ['note', 'main', () => Sound.play('note')], ['erase', 'main', () => Sound.play('erase')],
    ['bad', 'other', () => Sound.play('bad')], ['cage', 'other', () => Sound.play('cage')], ['stitch', 'big', () => Sound.play('stitch')], ['win', 'big', () => Sound.play('win')],
  ]},
  'sunny-stacks': { setup: () => document.dispatchEvent(new Event('pointerdown')), events: [
    ['tok', 'main', () => Sound.tok(3)], ['found 4', 'main', () => Sound.found(4, false)], ['thud', 'main', () => Sound.thud()],
    ['tick', 'other', () => Sound.tick(5)], ['found 7 rare', 'big', () => Sound.found(7, true)], ['stamp', 'big', () => Sound.stamp(0)],
  ]},
  'snack-snake': { setup: () => __api.sfx.unlock(), events: [
    ['munch', 'main', () => __api.sfx.munch()], ['blip', 'main', () => __api.sfx.blip(660)],
    ['start', 'other', () => __api.sfx.start()], ['oof', 'other', () => __api.sfx.oof()], ['hooray', 'big', () => __api.sfx.hooray()],
  ]},
  'cookie-rush': { setup: () => Sfx.wake(), events: [
    ['pick', 'main', () => Sfx.pick()], ['drop', 'main', () => Sfx.drop()], ['nope', 'main', () => Sfx.nope()], ['pack', 'main', () => Sfx.pack(1)],
    ['squish', 'other', () => Sfx.squish()], ['whisk', 'other', () => Sfx.whisk()], ['pour', 'other', () => Sfx.pour()], ['oven in', 'other', () => Sfx.ovenIn()], ['ding', 'other', () => Sfx.ding()],
    ['sizzle', 'other', () => Sfx.sizzle()], ['pipe', 'other', () => Sfx.pipe()], ['sparkle', 'other', () => Sfx.sparkle()], ['trash', 'other', () => Sfx.trash()], ['tick', 'other', () => Sfx.tick()],
    ['box done', 'big', () => Sfx.boxDone()], ['win', 'big', () => Sfx.win()],
    ['music', 'music', music(() => Music.start(), 7), 2],
  ]},
  'pixel-pals-picross': { setup: () => Sfx.wake(), events: [
    ['fill', 'main', () => Sfx.fill(0)], ['mark', 'main', () => Sfx.mark()], ['clear', 'main', () => Sfx.clear()], ['click', 'main', () => Sfx.click()],
    ['oops', 'other', () => Sfx.oops()], ['line', 'other', () => Sfx.line()], ['pop', 'other', () => Sfx.pop(2)], ['win', 'big', () => Sfx.win()],
  ]},
  'fours-company': { events: [
    ['tap', 'main', () => __api.sfx.tap()], ['untap', 'main', () => __api.sfx.untap()], ['shuffle', 'other', () => __api.sfx.shuffle()],
    ['right', 'big', () => __api.sfx.right()], ['wrong', 'other', () => __api.sfx.wrong()], ['win', 'big', () => __api.sfx.win()], ['lose', 'other', () => __api.sfx.lose()],
  ]},
  'moss-and-pip': { setup: () => Sfx.wake(), events: [
    ['step', 'main', () => Sfx.step()], ['click', 'main', () => Sfx.click()], ['bonk', 'main', () => Sfx.bonk()], ['swap', 'main', () => Sfx.swap()],
    ['chirp', 'other', () => Sfx.chirp()], ['stay', 'other', () => Sfx.stay()], ['come', 'other', () => Sfx.come()], ['plate', 'other', () => Sfx.plate()], ['gate', 'other', () => Sfx.gate()], ['lantern', 'other', () => Sfx.lantern()],
    ['win', 'big', () => Sfx.win()],
  ]},
  'sunny-slice': { setup: () => Sfx.wake(), events: [
    ['click', 'main', () => Sfx.click()], ['plop', 'main', () => Sfx.plop(1)], ['squish', 'main', () => Sfx.squish()], ['sprinkle', 'main', () => Sfx.sprinkle()], ['swish', 'main', () => Sfx.swish()],
    ['nope', 'other', () => Sfx.nope()], ['chop', 'other', () => Sfx.chop()], ['ding', 'other', () => Sfx.ding()], ['bell', 'other', () => Sfx.bell()], ['sizzle', 'other', () => Sfx.sizzle()], ['coin', 'other', () => Sfx.coin(0)], ['meh', 'other', () => Sfx.meh()], ['beep', 'other', () => Sfx.beep(true)], ['step', 'other', () => Sfx.step()], ['huff', 'other', () => Sfx.huff()],
    ['yay', 'big', () => Sfx.yay()], ['win', 'big', () => Sfx.win()],
    ['music', 'music', music(() => Music.start(), 7), 2],
  ]},
  'cozy-kitchen': { setup: () => { SND.st.music = false; SND.init(); }, events: [
    ['tap', 'main', () => SND.play('tap')], ['click', 'main', () => SND.play('click')], ['chop', 'main', () => SND.play('chop')], ['plop', 'main', () => SND.play('plop')], ['spoon', 'main', () => SND.play('spoon')],
    ['knock', 'other', () => SND.play('knock')], ['crack', 'other', () => SND.play('crack')], ['plip', 'other', () => SND.play('plip')], ['splat', 'other', () => SND.play('splat')], ['glug', 'other', () => SND.play('glug', 1)], ['swish', 'other', () => SND.play('swish')], ['spill', 'other', () => SND.play('spill')],
    ['ding', 'other', () => SND.play('ding')], ['wrong', 'other', () => SND.play('wrong')], ['rattle', 'other', () => SND.play('rattle')], ['boing', 'other', () => SND.play('boing')], ['paint', 'other', () => SND.play('paint')], ['flip', 'other', () => SND.play('flip')],
    ['star', 'other', () => SND.play('star', 1)], ['grade 3', 'big', () => SND.play('grade', 3)],
    ['music', 'music', music(() => SND.setMusic(true), 7), 2],
  ]},
  // Hoodoo Digs (2026-12-27): the hammer and the pick are the taps you hear most; the dinosaur win tune (the Brachiosaurus
  // show plays it with the chime on its sign) is the big one
  'hoodoo-digs': { setup: () => SND.set(true), events: [
    ['hammer', 'main', () => SND.hammer(true)], ['hammer (no clear)', 'main', () => SND.hammer(false)], ['pick', 'main', () => SND.chip(true)], ['pick (no clear)', 'main', () => SND.chip(false)],
    ['tap', 'other', () => SND.tap()], ['choose', 'other', () => SND.pick()], ['clunk', 'other', () => SND.clunk()], ['clack', 'other', () => SND.clack(true)], ['dud', 'other', () => SND.dud()],
    ['wobble', 'other', () => SND.wobble()], ['brush', 'other', () => SND.brush()], ['already', 'other', () => SND.already()], ['drop', 'other', () => SND.drop()],
    ['found', 'big', () => SND.found()], ['clean', 'big', () => SND.clean()], ['crack', 'big', () => SND.crack()], ['done', 'big', () => SND.done()], ['chime', 'big', () => SND.chime(0)],
    ['tumble', 'big', () => SND.tumble()], ['win tune', 'big', () => SND.tune(0), 3],
  ]},
};
// Hive Five (2026-12-27): the letter key is the sound heard most; the win tune ("Hum and Chime") is the big one
EVENTS['hive-five'] = { setup: () => SND.set(true), events: [
  ['key', 'main', () => SND.key(2)], ['delete', 'main', () => SND.del()],
  ['right spot', 'other', () => SND.reveal('hit', 2)], ['wrong spot', 'other', () => SND.reveal('near', 2)], ['not in it', 'other', () => SND.reveal('miss', 2)],
  ['not a word', 'other', () => SND.bad()], ['tile pop', 'other', () => SND.pop(2, 5)], ['honey cell', 'other', () => SND.honey(3)], ['tap', 'other', () => SND.tap()],
  ['out of tries', 'other', () => SND.lose()], ['win tune', 'big', () => SND.win(), 3],
  ['music', 'music', music(() => HIVE_MUSIC.set(true), 7), 2],
]};
EVENTS['sunny-stacks-before'] = EVENTS['sunny-stacks'];
// Music Box (2026-12-29): a pin going in (its note, plucked) is the sound heard most; Play and the win are the big ones.
// The plans copy app.js (PASS 6 s, GAP 2 empty beats); the tunes are a medium 8-beat tune and a hard 10-beat one
// that reaches the top note (row 6) with two chords.
(function () {
  const PASS = 6, GAP = 2;
  const MED = [[0], [1], [2], [4], [3], [2], [1], [0]], HARD = [[0], [2], [4, 2], [6], [5], [3], [4], [2, 0], [1], [0]];
  const plan = (tune, K) => {
    const beat = PASS / (tune.length + GAP), p = { sweep: 0.1, key: 1.0, pass1: 1.6, beat, tune, K };
    p.pass2 = p.pass1 + PASS; p.gliss = p.pass2 + PASS + 0.05; p.chord = p.gliss + K * 0.07 + 0.3; p.end = p.chord + 2.4;
    return p;
  };
  const play = (tune) => () => Sfx.play(tune.map((rows, c) => ({ at: 0.5 + (c + 0.5) * PASS / (tune.length + GAP), rows })));
  EVENTS['music-box'] = { setup: () => Sfx.setEnabled(true), events: [
    ...[0, 1, 2, 3, 4, 5, 6].map((r) => ['pin in, row ' + r, 'main', () => Sfx.pluck(r)]),
    ['pin out, row 0', 'other', () => Sfx.remove(0)], ['pin out, row 6', 'other', () => Sfx.remove(6)],
    ['stuck pin', 'other', () => Sfx.stuck()], ['tap', 'other', () => Sfx.tap()], ['undo', 'other', () => Sfx.undo()],
    ['hint', 'other', () => Sfx.hint()], ['wind key', 'other', () => Sfx.wind()],
    ['Play, medium tune', 'play', play(MED), 2],
    ['win card chime', 'other', () => Sfx.chime()],
    ['win show, medium', 'big', () => Sfx.win(plan(MED, 6)), 6],
  ]};
  // a new Play or win stops the one before (as in the game), so the hard tune gets its own page: run.html?g=music-box-hard
  EVENTS['music-box-hard'] = { setup: () => Sfx.setEnabled(true), events: [
    ['Play, hard tune', 'play', play(HARD), 2], ['win show, hard', 'big', () => Sfx.win(plan(HARD, 7)), 6],
  ]};
})();
// the two Cottage puzzles Music Box is built on, for comparison
// (the first slot of a page reads about 3 dB low, so each page starts with a throwaway tap)
EVENTS['orbit-cipher'] = { setup: () => Sfx.setEnabled(true), events: [
  ['warm-up (ignore)', 'other', () => Sfx.tap()], ['pull', 'main', () => Sfx.pull()], ['tick', 'main', () => Sfx.tick(1)], ['home', 'main', () => Sfx.home(2)],
  ['tick, inner ring', 'other', () => Sfx.tick(4)], ['home, top note', 'other', () => Sfx.home(4)], ['close', 'other', () => Sfx.close()],
  ['tap', 'other', () => Sfx.tap()], ['undo', 'other', () => Sfx.undo()], ['peek', 'other', () => Sfx.peek()], ['hint', 'other', () => Sfx.hint()],
  ['win card chime', 'other', () => Sfx.chime()],
  ['win show', 'big', () => { const R = 4, ls = Math.min(0.45, 1.5 / R), locks = [...Array(R).keys()].map((i) => 0.25 + i * ls), lockEnd = locks[R - 1] + 0.3, tracks = 2.2, seam = tracks + 0.6, split = seam + 0.5, splitEnd = split + 2.6;
    Sfx.win({ locks, lockEnd, tracks, seam, split, splitEnd, stars: split + 0.7, shoot: splitEnd + 0.5, planets: splitEnd + 1.1, end: splitEnd + 2.9 }); }, 4],
]};
EVENTS['stained-glass'] = { setup: () => Sfx.setEnabled(true), events: [
  ['warm-up (ignore)', 'other', () => Sfx.tap()], ['turn', 'main', () => Sfx.turn(0)], ['lit', 'main', () => Sfx.lit(1)], ['dark', 'other', () => Sfx.dark()],
  ['turn, next notes', 'other', () => Sfx.turn(1)], ['turn, top note', 'other', () => Sfx.turn(2)], ['lit, top note', 'other', () => Sfx.lit(6)], ['lit, low note', 'other', () => Sfx.lit(7)], ['peek', 'other', () => Sfx.peek()],
  ['tap', 'other', () => Sfx.tap()], ['undo', 'other', () => Sfx.undo()], ['hint', 'other', () => Sfx.hint()],
  ['win card chime', 'other', () => Sfx.chime()],
  ['win show', 'big', () => { const n = 10, step = 0.28, light = n * step; Sfx.win({ waves: n, step, light, transom: light + 0.3, shimmer: light + 1.2, end: light + 2.9 }); }, 3],
]};
EVENTS['vine-weaver'] = { setup: () => SND.setOn(true), events: [
  ['warm-up (ignore)', 'other', () => SND.pluck(0)], ['pluck', 'main', () => SND.pluck(2)], ['pluck, low', 'other', () => SND.pluck(0)], ['pluck, top', 'other', () => SND.pluck(8)],
  ['rustle', 'other', () => SND.rustle()], ['hint', 'other', () => SND.hint()],
  ['win show', 'big', () => WinSound.play(SND.ctx(), SND.out(), SND.WIN_GAIN, { flowers: [0.4, 1.1, 1.8, 2.5, 3.0], grow: 3.2, burst: 3.45, fall: 3.9 }), 3],
]};
EVENTS['trench-lights'] = { setup: () => SND.set(true), events: [
  ['warm-up (ignore)', 'other', () => SND.tap()], ['pop x3', 'main', () => { const b = __vt; for (let i = 0; i < 3; i++) { __vt = b + i * 0.045; SND.pop(3, i); } }],
  ['pop x8', 'other', () => { const b = __vt; for (let i = 0; i < 8; i++) { __vt = b + i * 0.045; SND.pop(8, i); } }], ['pop one', 'other', () => SND.pop(1, 0)],
  ['drop 6', 'other', () => SND.drop(6)], ['gulp', 'other', () => SND.gulp(2)], ['shoot', 'other', () => SND.shoot()], ['land', 'other', () => SND.land()], ['tap', 'other', () => SND.tap()],
]};

// Clockwork Workshop: the place clunk (heard most) and the win show (the bell, 2026-12-29)
EVENTS['clockwork-workshop'] = { setup: () => Sfx.setEnabled(true), events: [
  ['warm-up (ignore)', 'other', () => Sfx.tap()], ['place', 'main', () => Sfx.place()], ['win card chime', 'other', () => Sfx.chime()],
  ['win show', 'big', () => Sfx.win({ turn: 3.0, chime: 3.05, drop: 3.5, doors: 4.4, strikes: [4.6, 5.25, 5.9], cuckoos: [4.6, 5.25, 5.9], glints: 4.0, end: 8.0, clocks: 3 }), 3],
]};
// Strata (2026-12-30): the crumble is the sound heard most; the marimba win tune is the big one
EVENTS['strata'] = { setup: () => SND.set(true), events: [
  ['warm-up (ignore)', 'other', () => SND.tap()], ['crumble (2)', 'main', () => SND.crumble(2)], ['crumble (8)', 'main', () => SND.crumble(8)],
  ['tap', 'other', () => SND.tap()], ['choose', 'other', () => SND.pick()], ['nope', 'other', () => SND.nope()], ['piece pop', 'other', () => SND.pop()],
  ['gold', 'other', () => SND.gold()], ['fault', 'other', () => SND.fault()], ['rockfall', 'other', () => SND.fall()], ['thunder', 'other', () => SND.thunder()],
  ['crystal', 'other', () => SND.crystal()], ['set stone', 'other', () => SND.setStone()], ['bone drop', 'other', () => SND.drop()], ['clack', 'other', () => SND.clack(true)],
  ['layer', 'big', () => SND.layer()], ['chime', 'big', () => SND.chime()], ['win tune', 'big', () => SND.tune(), 3],
]};
