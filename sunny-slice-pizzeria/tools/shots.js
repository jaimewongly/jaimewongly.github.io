// Staging for screenshots only (loaded by index.html when the address has ?shot=...; never in normal play).
//   ?shot=title | days | shop | intro | kitchen | end | upgrade | pause     &zoom=x,y,w,h (stage units) to crop in
(function () {
  const q = new URLSearchParams(location.search), shot = q.get('shot');
  if (!shot) return;
  const lv = { oven: 2, dough: 1, table: 1, ovenSpeed: 0, doughSpeed: 0, topSpeed: 0, tray: 0, chairs: 1, lights: 1, olive: 1, pepper: 1, pineapple: 1, basil: 1 };
  if (q.get('bare')) Object.keys(lv).forEach(k => lv[k] = 0);
  if (q.get('max')) Object.assign(lv, { oven: 2, dough: 2, table: 2, tray: 1, ovenSpeed: 2, cups: 1 });
  Save.data = { coins: 386, upgrades: lv, dayStars: { 1: 3, 2: 3, 3: 2, 4: 3, 5: 1 }, bestCoins: {}, served: 0, radioHello: 1, v: 2, decor: { own: {}, on: {} } };
  // &decor=1: a decorated pizzeria (mint floor, sky walls, heart rug, tomato cloth, the pizza-slice sign, tulips,
  // pastel lights, mint cups, and Lion in his cowboy hat and denim apron)
  if (q.get('decor')) Save.data.decor.on = { floor: 'mint', wall: 'sky', rug: 'hearts', cloth: 'tomato', sign: 'slice', plant: 'tulips', bulbs: 'pastel', cups: 'mint', board: 'rose', hat: 'cowboy', apron: 'denim' };
  if (q.get('on')) q.get('on').split(',').forEach(kv => { const [g, l] = kv.split(':'); Save.data.decor.on[g] = l; });
  // &favs=a,b,c pins favourite friends for this page only (nothing is saved)
  if (q.get('favs')) { const F = JSON.stringify(q.get('favs').split(',')), g0 = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return k === 'cozy.favourites' ? F : g0.call(this, k); }; }
  Save.write = () => {};
  localStorage.setItem = () => {};
  const wait = setInterval(() => {
    const g = window.game;
    if (!g || !g.scene || !g.scene.isActive('Title')) return;
    clearInterval(wait);
    const go = (key, data) => { g.scene.stop('Title'); g.scene.start(key, data); return new Promise(r => setTimeout(() => r(g.scene.getScene(key)), 900)); };
    const zoom = (s) => { const z = q.get('zoom'); if (!z || !s) return; const [x, y, w, h] = z.split(',').map(Number);
      const cam = s.cameras.main, k = Math.min(s.scale.width / w, s.scale.height / h); cam.setZoom(k); cam.setScroll(x, y); };
    if (shot === 'title') return setTimeout(() => zoom(g.scene.getScene('Title')), 600);
    if (shot === 'shop') return go('Shop', { back: 'Title', tab: q.get('tab') || 'kitchen' }).then(zoom);
    if (shot === 'upgrade') return go('Kitchen', { day: 6, mode: 'upgrade' }).then(zoom);
    go('Kitchen', { day: +(q.get('day') || 5) }).then(s => {
      if (shot === 'intro') return zoom(s);
      s.children.list.filter(o => o.depth === 20).forEach(o => o.destroy());   // the day card
      s.paused = false; s.nextSpawn = 1e9; s.clock = 46; s.earned = 78; s.streak = 3; s.served = 6; s.bestStreak = 4;
      const mk = (size, tops, cooked) => ({ id: s.nextId++, size, tops, cooked });
      // [size (0: no pizza), toppings, how long they've waited, drinks, breadsticks]
      const orders = [[2, ['pepperoni', 'mushroom'], 0.1, 1, 1], [4, ['pepperoni', 'olive', 'basil'], 0.5, 0, 0], [0, [], 0.3, 2, 1]];
      if (q.get('four')) orders.push([1, ['pineapple'], 0.85, 1, 0]);
      const names = (q.get('who') || '').split(',').filter(Boolean);
      orders.forEach(([size, tops, k, drinks, sticks], i) => {
        const R = Math.random; if (names[i]) Math.random = () => 0;
        if (names[i] && typeof CUSTOMERS !== 'undefined') { const j = CUSTOMERS.findIndex(c => c.name.toLowerCase() === names[i]); if (j > 0) { const t = CUSTOMERS[0]; CUSTOMERS[0] = CUSTOMERS[j]; CUSTOMERS[j] = t; } }
        s.spawnCustomer(false); Math.random = R;
        const c = s.customers[s.customers.length - 1];
        c.size = size || 1; c.tops = tops; c.pizza = !!size; c.drinks = drinks || 0; c.sticks = s.hasSticks ? sticks || 0 : 0; c.got = { pizza: false, drinks: 0, sticks: 0 }; c.state = 'waiting'; c.waited = c.patience * k; c.x = SPOTS[c.spot].x; s.placeCustomer(c, 1);
        const h = s.hearts(c); s.setMood(c, h >= 3 ? 'wait' : h >= 2 ? 'meh' : 'grumpy');
      });
      const bt = s.bakeTime;
      s.ovens[0].pizzas.push(mk(2, ['pepperoni', 'mushroom'], bt + 1), mk(1, ['pineapple'], bt * 0.5), mk(1, ['olive'], bt * 0.2));
      if (s.ovens[1]) s.ovens[1].pizzas.push(mk(4, ['pepperoni', 'pepper'], bt + SMOKE_AFTER + 2.6));
      if (s.ovens[2]) s.ovens[2].pizzas.push(mk(2, ['mushroom', 'basil'], bt * 0.6));
      if (q.get('burnt') && s.ovens[2]) s.ovens[2].pizzas = [mk(4, ['pepperoni'], bt + BURN_AFTER + 1)];
      s.tables[0].pizza = mk(4, ['pepperoni', 'olive'], 0);
      if (s.tables[1]) s.tables[1].pizza = mk(2, [], 0);
      s.makers[0].cells[0].ready = mk(1, [], 0);
      if (s.makers[1]) s.makers[1].cells[2].making = { size: 4, t: 2.4, total: 4 };
      s.hands.push(mk(1, ['pineapple'], bt + 0.5));
      // the side counter: a full cup, one pouring, and breadsticks in the oven
      if (s.cups[0]) s.cups[0].state = 'ready';
      if (s.cups[1]) { s.cups[1].state = 'pour'; s.cups[1].t = s.pourTime * 0.55; }
      if (s.hasSticks) s.stick.baking = { t: s.stickTime * 0.6, total: s.stickTime };
      setTimeout(() => {
        if (shot === 'end') { Save.data.run = { day: s.dayN, level: s.day.level, best: q.get('record') ? 96 : 9999 }; s.earned = q.get('miss') ? 38 : 131; if (q.get('miss')) { s.served = 3; s.lost = 4; s.bestStreak = 1; } s.endDay(); }
        else if (shot === 'pause') s.showMenu();
        else { s.paused = true; s.drawDynamic(); }
        zoom(s);
      }, 500);
    });
  }, 50);
})();
