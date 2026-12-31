/* Letters from friends (Jaime, 2026-12-30; samples round 2 approved). In the town square:
 *  - a mailbox stands beside the notice board. Its little flag is up while a new letter waits, down otherwise.
 *  - a new letter is ONE envelope pinned on the cork, sealed with that friend's wax seal or sticker. Never a pile:
 *    away for weeks, there is still just the one.
 *  - tap it: the envelope opens (a gentle pop, the seal lifts, the letter slides out; no flips) onto the friend's own
 *    stationery (js/letters-art.js). "Put it in the mailbox" files it: the envelope flies into the mailbox, the flag drops.
 *  - tap the mailbox: every letter read so far, newest first, to read again. A row of seals filters to one friend.
 * Timing: the first letter comes on the first visit; after that the next one arrives a random 3 to 5 days after the last
 * was read. No counts, no streaks, no "you've been away". The letters themselves are js/letters-data.js.
 * Presents (Jaime, 2026-12-30): about one letter in five comes with a present from that friend, a closet accessory
 * (dress-up/js/gifts.js; each arrives only once, so a friend with none left just writes). On the board it is an ivory
 * box with a red ribbon tied to the envelope; under the opened letter, "Tap the present": the bow unties, the lid
 * lifts off and the gift itself comes up out of the box, drawn big (js/gift-art.js, the closet's own drawing). It is
 * the friend's for keeps once opened, or once the letter is filed unopened (COZY_GIFTS.give). In the mailbox a letter
 * that came with one wears a little gift tag, and reading it again shows the present already open.
 * Second presents (2026-12-30, js/gifts.js wrap): a friend's next present comes only after their first has arrived, still
 * about one letter in five, in a box wrapped in that friend's own envelope paper with a ribbon to match (A.giftBox(friend)).
 * Saved on this device as localStorage "cozy.letters.v1": { next, wait, read: [...newest last], sent: {id: when} }
 * (wait and read records carry gift: the gift's id, and wait carries op: 1 once the present is opened).
 * Sounds and buzzes go through the town's (js/town-sound.js, the town's sound switch; cozyHaptic).
 * Seasonal cards and postcards (2026-12-30, js/letters-cards.js) share this slot: the first piece of mail due in a new
 * town season is that season's card (S.cardSeason remembers whose turn it was), and about one in six is a postcard from a
 * place she has played. A card comes in the friend's envelope and opens with a lift and a fade; a postcard is pinned
 * picture side up and turns over with a shuffle (no flips). Neither brings a present.
 * Holiday cards (js/letters-holidays.js, the rule is written up there): while a holiday's window is open it has one
 * turn (Halloween: one a week of October); its card goes ahead of all other mail, and may come early, before the 3 to
 * 5 day wait is over, when the board is empty and the last mail was read 20 hours ago or more (S.hol keeps the turns). */
(function () {
  "use strict";
  const A = window.LETTERS_ART, D = window.LETTERS_DATA;
  const sq = document.getElementById("square"), cork = sq && sq.querySelector(".sq-cork"), nb = sq && sq.querySelector(".sq-nb");
  if (!A || !D || !sq || !cork || !nb) return;
  const KEY = "cozy.letters.v1", DAY = 864e5;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const buzz = (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } };
  const snd = (k) => { try { if (window.TOWN_SOUND) window.TOWN_SOUND.play(k); } catch (x) { /* sound is a nice-to-have */ } };
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const X = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6,6 L18,18 M18,6 L6,18" stroke="#7a4e32" stroke-width="3" stroke-linecap="round"/></svg>`;
  const BY = {}; D.L.forEach((l) => { BY[l.id] = l; });
  const LC = window.LETTERS_CARDS;   // seasonal cards and postcards (js/letters-cards.js); the letters work without it
  if (LC) LC.list.forEach((l) => { BY[l.id] = l; });
  // mail that loops once she has had every piece of its kind (js/letters-loop.js); without it, nothing ever repeats
  const LP = window.LETTERS_LOOP, POOL = D.L.concat(LC ? LC.list : []);
  const unsent = (l) => LP ? LP.fresh(S, l, LP.items(POOL, l)) : !S.sent[l.id];
  const firstOf = (list) => (LP && LP.oldest(S, list)) || null;   // all repeats: from the beginning, oldest first
  // the pieces of list that may come now (ok: it fits); when none is fresh, maybe the next round of a looping kind
  // never-sent pieces always go ahead of repeats
  const isNew = (l) => !S.sent[l.id];
  const canSend = (list, ok) => { const c = list.filter((l) => unsent(l) && ok(l)), nu = c.filter(isNew); return nu.length ? nu : c.length || !LP ? c : LP.renew(S, list.filter(ok), POOL); };
  const kindOf = (rec) => { const l = rec && BY[rec.id]; return l && (l.k === "card" || l.k === "post") ? l.k : null; };
  const NAME = (f) => A.F[f].name;
  const G = window.COZY_GIFTS, GA = window.COZY_GIFT_ART || {};
  const GIFT = {}; ((G && G.list()) || []).forEach((g) => { if (GA[g.id]) GIFT[g.id] = g; });

  // ---------- the save ----------
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object") return s; } catch (e) { /* a fresh start */ } return null; }
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: just for now */ } };
  const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };

  // ---------- what's true right now: the town's season, her recent games, the closet ----------
  function season() {
    try { const s = window.TOWN_SEASON && window.TOWN_SEASON.state && window.TOWN_SEASON.state.season; if (s) return s; } catch (e) { /* below */ }
    const m = new Date().getMonth(); return m < 2 || m === 11 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "autumn";
  }
  const playedAt = (g) => { const p = readJSON("arcade.played") || {}; return +p[g] || 0; };
  function outfitItem(f) {
    const w = D.W[f], wr = readJSON("cozy.wardrobe"); if (!w || !wr || !wr[f]) return null;
    const v = wr[f][w.p]; return v && v !== "none" && w.n[v] ? w.n[v] : null;
  }
  function eligible(l, now) {
    if (l.k === "season") return l.s === season();
    if (l.k === "card" && l.hol) { const k = LC.holTurn(l.s, new Date(now)); return !!k && (S.hol || {})[l.s] !== k; }
    if (l.k === "play") return l.g.some((g) => now - playedAt(g) < 7 * DAY);
    if (l.k === "outfit") return !!outfitItem(l.f);
    if (l.k === "best") return !!bestFor(l, now);
    if (l.k === "card") return LC.eligibleCard(l, new Date(now)) && S.cardSeason !== LC.seasonKey(new Date(now));
    if (l.k === "post") return LC.placeGames(l).some((g) => playedAt(g) > 0);
    return true;
  }
  // ---------- her new bests (Jaime, 2026-12-30): "cozy.bests.v1", written by house/js/house-bests.js and the puzzle clock ----------
  // { "<game>|<what>": { kind: time|lap|strokes|score|event, value, at, label } }. A best letter (k "best") fits when that
  // game has an entry from the last week that's newer than the last best letter about the game (S.bests[game]).
  // Letter fields: g, the game id ("*": any game with a clock); b, the kind; w, which best ("ace"; ending in ":" for a
  // prefix, "race:"). {time} m:ss, {score} the number, {variant} the entry's label, {game} the game's name.
  // No record, no best letters: they simply never come.
  const gameName = (id) => { const g = (window.ARCADE_GAMES || []).find((x) => x.id === id); return g ? g.name : ""; };
  const mss = (s) => { s = Math.max(0, Math.floor(+s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); };
  function freshBests(now) {
    const o = readJSON("cozy.bests.v1"), done = (S && S.bests) || {}, out = [];
    if (!o || typeof o !== "object") return out;
    for (const k of Object.keys(o)) {
      const e = o[k], i = k.indexOf("|"); if (!e || i < 1) continue;
      const game = k.slice(0, i), at = +e.at || 0, value = +e.value;
      if (!(value > 0) || !(at > (done[game] || 0)) || now - at >= 7 * DAY || at > now + DAY) continue;
      out.push({ game, what: k.slice(i + 1), kind: e.kind || "time", value, at, label: typeof e.label === "string" ? e.label : "" });
    }
    return out.sort((a, b) => b.at - a.at);
  }
  const bestFits = (l, e) => (l.g === "*" ? e.kind === "time" && !!gameName(e.game) : l.g === e.game) && (l.b || "time") === e.kind &&
    (!l.w || (l.w.slice(-1) === ":" ? e.what.indexOf(l.w) === 0 : e.what === l.w)) && (l.t.indexOf("{variant}") < 0 || !!e.label);
  function bestFor(l, now) { return freshBests(now).find((e) => bestFits(l, e)) || null; }
  function bestText(t, e) {
    return t.split("{time}").join(mss(e.value)).split("{score}").join(Math.round(e.value).toLocaleString("en-US"))
      .split("{variant}").join(e.label).split("{game}").join(gameName(e.game) || "a puzzle");
  }
  // the holiday card due now (its window open and its turn not yet had), holidays in LC.HOL_ORDER; null if none
  function dueHol(now) {
    if (!LC || !LC.hols || !LC.hols.length) return null;
    for (const h of LC.HOL_ORDER) {
      const c = canSend(LC.hols.filter((l) => l.s === h), (l) => eligible(l, now));
      if (c.length) return firstOf(c) || c[Math.floor(Math.random() * c.length)];
    }
    return null;
  }
  const EARLY = 20 * 36e5;   // a holiday card may skip the wait, but never lands within 20 hours of the last mail read
  function pick(now) {
    const recent = S.read.slice(-2).map((r) => r.f);
    // a letter is never sent twice (Jaime, 2026-12-30: a repeat breaks the spell) until she has had EVERY piece of its
    // kind: then that kind may loop from the beginning (js/letters-loop.js; seasonal cards loop season by season). When
    // nothing that fits now is left, nothing comes: the flag stays down, no message.
    if (LC) {
      // a holiday card goes ahead of everything (the season's card then comes with the next mail)
      const hol = dueHol(now); if (hol) return hol;
      // the season's card is the first mail of a new season (one card a season, when one is left to send)
      const cards = canSend(LC.cards, (l) => eligible(l, now));
      if (cards.length) return firstOf(cards) || cards[Math.floor(Math.random() * cards.length)];
      // a postcard: about one piece of mail in six, from a place she has played, not from the last two writers if it can help it
      const posts = canSend(LC.posts, (l) => eligible(l, now));
      if (posts.length && Math.random() < 1 / 6) {
        const again = firstOf(posts); if (again) return again;
        const fresh = posts.filter((l) => recent.indexOf(l.f) < 0), from = fresh.length ? fresh : posts;
        return from[Math.floor(Math.random() * from.length)];
      }
    }
    const all = canSend(D.L, (l) => eligible(l, now));
    if (!all.length) return null;
    const again = firstOf(all); if (again) return again;
    let pool = all.filter((l) => recent.indexOf(l.f) < 0); if (!pool.length) pool = all;
    const special = pool.filter((l) => l.k === "play" || l.k === "outfit" || l.k === "best");
    if (special.length && Math.random() < 0.5) {   // about half the time, a letter about her play, when there is one
      // newest first; a best letter by the newest best, a game's own letters ahead of the any-game ones, ties shuffled
      const when = (l) => l.k === "best" ? (bestFor(l, now) || { at: 0 }).at + (l.g === "*" ? 0 : 500) + Math.random() * 400
        : l.g ? Math.max(...l.g.map(playedAt)) : 0;
      const at = new Map(special.map((l) => [l, when(l)]));
      special.sort((a, b) => at.get(b) - at.get(a));
      return special[0];
    }
    const plain = pool.filter((l) => l.k === "own" || l.k === "season"), from = plain.length ? plain : pool;
    let sum = 0; const w = from.map((l) => (sum += l.k === "season" ? 2 : 1));
    const r = Math.random() * sum; return from[w.findIndex((x) => x > r)] || from[0];
  }
  // a present from this friend that hasn't come yet (and isn't already on its way in a letter): null if none is left
  // the present's box: ivory with a red ribbon, or for a second present wrapped in the sender's own paper (A.giftBox(friend))
  const boxOf = (rec) => A.giftBox(GIFT[rec.gift] && GIFT[rec.gift].wrap ? rec.f : null);
  const ribOf = (rec) => GIFT[rec.gift] && GIFT[rec.gift].wrap ? ` style="background:${A.giftRibbon(rec.f)}"` : "";
  function giftFor(f) {
    if (!G) return null;
    const coming = (S.read || []).concat(S.wait ? [S.wait] : []).map((r) => r.gift).filter(Boolean);
    // in js/gifts.js order: a friend's second present (the wrapped one) only once the first has arrived
    const g = G.byFriend(f).find((x) => GIFT[x.id] && !G.has(x.id));
    return g && coming.indexOf(g.id) < 0 ? g.id : null;
  }
  function deliver(l, now, gift) {
    let t = l.t.split("{item}").join(l.k === "outfit" ? outfitItem(l.f) || "new" : "");
    const be = l.k === "best" ? bestFor(l, now) : null;
    if (be) { t = bestText(t, be); S.bests = S.bests || {}; S.bests[be.game] = be.at; }   // one best letter per new best
    S.wait = { id: l.id, f: l.f, at: now, t, ps: l.ps || "" };
    if (l.k === "card" && l.hol) { S.hol = S.hol && typeof S.hol === "object" ? S.hol : {}; S.hol[l.s] = LC.holTurn(l.s, new Date(now)); t = LC.fill(t, new Date(now), true); S.wait.t = t; }
    else if (l.k === "card") S.cardSeason = LC.seasonKey(new Date(now));
    if (l.k === "card" || l.k === "post") { gift = null; if (LC) LC.ready(); }   // the friends' drawings, ready for the opening
    const g = gift === undefined ? (Math.random() < 0.2 ? giftFor(l.f) : null) : gift;   // about one letter in five
    if (g) S.wait.gift = g;
    if (LP) LP.mark(S, l, LP.items(POOL, l), now); else S.sent[l.id] = now;
    S.next = 0; save();
  }
  function check(at) {
    const now = +at || Date.now();   // at: the checks' own clock
    if (!S) { S = { v: 1, next: 0, wait: null, read: [], sent: {} }; deliver(BY["baba-rain-book"], now, null); return; }   // the first letter: on the first visit
    S.read = Array.isArray(S.read) ? S.read : []; S.sent = S.sent || {};
    if (S.wait && !BY[S.wait.id]) S.wait = null;
    if (S.wait && S.wait.gift && !GIFT[S.wait.gift]) delete S.wait.gift;
    if (!S.wait && now >= (S.next || 0)) { const l = pick(now); if (l) deliver(l, now); }
    else if (!S.wait && LC) {   // a holiday card may come early (js/letters-holidays.js)
      const last = S.read.length ? +S.read[S.read.length - 1].r || 0 : 0;
      if (now - last >= EARLY) { const h = dueHol(now); if (h) deliver(h, now); }
    }
  }

  // ---------- the mailbox and the pinned envelope ----------
  const mb = document.createElement("button");
  mb.type = "button"; mb.className = "mb"; mb.id = "sq-mailbox";
  mb.innerHTML = A.mailbox();
  sq.classList.add("has-mb");
  nb.insertAdjacentElement("afterend", mb);
  let envBtn = null;
  function drawBoard(anim) {
    const w = S && S.wait;
    const kept = !!(S && S.read && S.read.length);
    mb.classList.toggle("up", !!w);      // the flag: a new letter waits on the board
    mb.classList.toggle("has", kept);    // the letter corner in the door: only when letters are kept inside
    mb.setAttribute("aria-label", (w ? "Mailbox, with its flag up: a new letter is pinned on the notice board. " : "Mailbox. ") +
      (kept ? "Tap to read your letters again." : "It's empty for now: letters you've read are kept here."));
    if (w && !envBtn) {
      envBtn = document.createElement("button");
      envBtn.type = "button"; envBtn.className = "sq-env" + (anim ? " arrive" : ""); envBtn.id = "sq-letter";
      const kw = kindOf(w);
      envBtn.innerHTML = `<i class="pin"></i>${kw === "post" ? LC.pin(w) : A.envelope(w.f, "from " + esc(NAME(w.f)))}` +
        (w.gift ? `<i class="sq-rib" aria-hidden="true"${ribOf(w)}></i><svg class="sq-gift" viewBox="0 8 100 90" aria-hidden="true">${boxOf(w)}</svg>` : "");
      envBtn.classList.toggle("with-gift", !!w.gift); envBtn.classList.toggle("is-post", kw === "post");
      envBtn.setAttribute("aria-label", `${kw === "post" ? "A postcard" : kw === "card" ? "A card" : "A letter"} from ${NAME(w.f)}${w.gift ? ", with a present tied to it" : ""}. Tap to ${kw === "post" ? "read" : "open"} it.`);
      const photos = $(".sq-photos", cork);
      (photos || cork.firstChild).insertAdjacentElement(photos ? "afterend" : "beforebegin", envBtn);
    } else if (!w && envBtn) { envBtn.remove(); envBtn = null; }
    pill();
  }
  // the bottom bar's "Notice board" pill (town.js BOARD_PILL) wears a small drawn envelope while a letter waits; the very
  // first time one ever waits, the pill gives one soft wiggle (once per device, never again). town.js redraws the bar,
  // so the label is put back whenever it does.
  function pill() {
    const w = !!(S && S.wait), b = document.getElementById("bar-board");
    document.body.classList.toggle("lt-wait", w);
    if (!b) return;
    b.setAttribute("aria-label", w ? "Go to the town notice board: a letter from a friend is waiting there" : "Go to the town notice board");
    if (w && !S.hinted && !still()) {
      S.hinted = 1; save();
      setTimeout(() => { const p = document.getElementById("bar-board"); if (p) { p.classList.add("lt-wiggle"); const off = (e) => { if (e.target === p) { p.classList.remove("lt-wiggle"); p.removeEventListener("animationend", off); } }; p.addEventListener("animationend", off); } }, 1400);
    }
  }
  const barEl = document.getElementById("bar");
  if (barEl && window.MutationObserver) new MutationObserver(() => { const b = document.getElementById("bar-board"); if (b && document.body.classList.contains("lt-wait") && !/letter/.test(b.getAttribute("aria-label") || "")) pill(); }).observe(barEl, { childList: true });

  // ---------- one dialog at a time ----------
  let dlg = null, back = null, skip = null, view = null;   // view: { kind: "letter"|"box", rec, from }
  function openDlg(html, label) {
    closeDlg(true);
    back = back || document.activeElement;
    dlg = document.createElement("div");
    dlg.className = "sq-dim lt-dim"; dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-labelledby", label);
    dlg.innerHTML = html;
    document.body.appendChild(dlg); document.body.classList.add("sq-open");
    return dlg;
  }
  function closeDlg(quiet) {
    if (skip) { skip(); skip = null; }
    if (!dlg) return;
    dlg.remove(); dlg = null; view = null; document.body.classList.remove("sq-open");
    if (!quiet) { if (back && back.focus && document.contains(back)) back.focus({ preventScroll: true }); back = null; }
  }
  const focusIn = (el) => { const f = el && el.querySelector("[tabindex='-1']"); if (f) f.focus({ preventScroll: true }); };

  // ---------- a letter on its paper ----------
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayOf = (ms) => { const d = new Date(ms); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
  // "A storybook, from Baba": the gift's name as a caption
  function giftName(id) {
    const l = GIFT[id].label, low = l.charAt(0).toLowerCase() + l.slice(1);
    if (/s$/.test(l.split(",")[0])) return l;   // goggles
    if (/^knitting/i.test(l)) return "Some " + low;
    return (/^[aeiou]/i.test(l) ? "An " : "A ") + low;
  }
  // a square frame round the gift with its foot on the frame's bottom, so every gift tucks into the box mouth alike
  function riseBox(art) {
    if (!art.bb) return art.box;
    const [x, y, w, h] = art.bb, side = (Math.max(w, h) + 10) / (art.k || 1);   // k: a small thing (a bracelet) drawn smaller
    return [x + w / 2 - side / 2, y + h + 4 - side, side, side].map((v) => v.toFixed(1)).join(" ");
  }
  // the soft halo centred on and sized to the gift itself, and three little gold stars just outside it (left, top right, right),
  // all in the rise frame's percent, so they sit right whatever the gift's shape
  function riseGlow(art) {
    if (!art.bb) return { hy: 50, hw: 138, hh: 118, stars: "" };
    const [, , w, h] = art.bb, side = (Math.max(w, h) + 10) / (art.k || 1), pc = (v) => +(v / side * 100).toFixed(1);
    const xl = pc((side - w) / 2), xr = 100 - xl, yt = pc(side - 4 - h), yb = pc(side - 4);
    const star = (x, y, r, d) => `<path class="lt-star" style="animation-delay:${d}s" d="${[...Array(10)].map((_, i) => { const rr = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5;
      return (i ? "L" : "M") + (x + rr * Math.cos(a)).toFixed(1) + " " + (y + rr * Math.sin(a)).toFixed(1); }).join(" ")}Z" fill="#f6d77a" stroke="#7a4e32" stroke-width="1.2" stroke-linejoin="round"/>`;
    const y2 = Math.min(55, yt + 0.6 * (yb - yt));
    return { hy: pc(side - 4 - h / 2), hw: Math.round(Math.min(146, w / side * 150 + 48)), hh: Math.round(Math.min(126, h / side * 150 + 44)), stars: `<svg class="lt-stars" viewBox="0 0 100 100">${star(xr + 13, Math.max(7, yt + 2), 6.4, 0.5)}` +
      `${star(xl - 14, Math.min(50, yt + 0.32 * (yb - yt)), 4.8, 0.68)}${star(xr + 16, Math.max(y2, yt + 20), 3.8, 0.86)}</svg>` };
  }
  function giftHtml(rec) {
    if (!rec.gift || !GIFT[rec.gift]) return "";
    const g = GIFT[rec.gift], art = GA[g.id], open = !!(rec.op || rec.r), glow = riseGlow(art);
    return `<div class="lt-gift${open ? " open" : ""}" data-gift="${g.id}">
      <div class="lt-item" aria-hidden="true" style="--hy:${glow.hy}%;--hw:${glow.hw}px;--hh:${glow.hh}px"><svg viewBox="${riseBox(art)}">${art.svg}</svg>${glow.stars}</div>
      <button type="button" class="lt-pres" data-pres aria-label="${open ? esc(giftName(g.id)) + ", from " + esc(NAME(rec.f)) : "A present from " + esc(NAME(rec.f)) + ". Tap to open it."}"${open ? " disabled" : ""}><svg viewBox="0 0 100 100" aria-hidden="true">${boxOf(rec)}</svg></button>
      <p class="lt-tap"${open ? " hidden" : ""}>Tap the present</p>
      <p class="lt-cap"${open ? "" : " hidden"}>${esc(giftName(g.id))}, from ${esc(NAME(rec.f))}</p></div>`;
  }
  function footHtml(rec, fromList) {
    const tryOn = rec.gift && GIFT[rec.gift] && (rec.op || rec.r) ? `<button type="button" class="lt-btn lt-try" data-try>Try it on</button>` : "";
    return tryOn + (fromList ? `<button type="button" class="lt-btn lt-back" data-back>Back to letters</button>` : `<button type="button" class="lt-btn${tryOn ? " lt-back" : ""}" data-file>Put it in the mailbox</button>`);
  }
  // a card (closed, then open) or a postcard (picture side, then back), with a button to open or turn it
  function cardHtml(rec, fromList, k) {
    const f = rec.f, post = k === "post";
    const faces = post ? `<div class="lc-face lc-pf">${LC.postFront(rec)}</div><div class="lc-face lc-pb">${LC.postBack(rec, LC.ADDRESS[0])}</div>`
      : `<div class="lc-face lc-cf">${LC.cardFront(rec)}</div><div class="lc-face lc-ci" hidden>${LC.cardInside(rec)}</div>`;
    return `<div class="lt-stage lc-stage" tabindex="-1">
      <h2 class="sr-only" id="lt-h">${post ? "A postcard" : "A card"} from ${esc(NAME(f))}</h2>
      <div class="lt-paper lc-${post ? "post" : "card"}" data-k="${k}">${faces}</div>
      <p class="sr-only" aria-live="polite">${esc(rec.t)}</p>
      <div class="lt-foot"><button type="button" class="lt-btn lc-turn" data-turn>${post ? "Turn it over" : "Open the card"}</button>${footHtml(rec, fromList)}</div>
      <button type="button" class="nb-x lt-x" data-x aria-label="Close the ${post ? "postcard" : "card"}">${X}</button></div>`;
  }
  // open the card / turn the postcard: a lift and a fade, or a shuffle (the picture slides out and tucks under). No flips.
  function turnCard() {
    const box = dlg && $(".lc-card, .lc-post", dlg), btn = dlg && $("[data-turn]", dlg);
    if (!box || box.dataset.busy) return;
    const post = box.classList.contains("lc-post"), open = box.dataset.open === "1";
    snd("page"); buzz("light");
    const set = () => { box.dataset.open = open ? "0" : "1"; btn.textContent = post ? "Turn it over" : open ? "Open the card" : "Close the card"; };
    if (post) {
      const top = $(open ? ".lc-pb" : ".lc-pf", box), under = $(open ? ".lc-pf" : ".lc-pb", box);
      if (still()) { set(); return; }
      box.dataset.busy = 1;
      const out = top.animate([{ transform: "none" }, { transform: "translate(-62%, 6px) rotate(-7deg)" }], { duration: 300, easing: "ease-in-out", fill: "forwards" });
      under.animate([{ transform: "translateY(4px) scale(.985)" }, { transform: "none" }], { duration: 300, easing: "ease-out" });
      out.onfinish = () => {
        set();   // the side that was on top is under now (CSS swaps the order), so it slides back in behind
        const back = top.animate([{ transform: "translate(-62%, 6px) rotate(-7deg)" }, { transform: "none" }], { duration: 260, easing: "ease-in-out" });
        back.onfinish = () => { out.cancel(); delete box.dataset.busy; };
      };
      return;
    }
    const cf = $(".lc-cf", box), ci = $(".lc-ci", box);
    if (still()) { set(); cf.hidden = !open; ci.hidden = open; return; }
    box.dataset.busy = 1;
    if (!open) {   // the front lifts up and away, the inside rises into place
      const a = cf.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-46px) scale(.96) rotate(-2deg)" }], { duration: 320, easing: "ease-in", fill: "forwards" });
      a.onfinish = () => { cf.hidden = true; a.cancel(); ci.hidden = false; set();
        ci.animate([{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.3,.8,.3,1)" }).onfinish = () => { delete box.dataset.busy; }; };
    } else {   // and back: the inside settles down and fades, the front comes back down over it
      const a = ci.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(26px)" }], { duration: 260, easing: "ease-in", fill: "forwards" });
      a.onfinish = () => { ci.hidden = true; a.cancel(); cf.hidden = false; set();
        cf.animate([{ opacity: 0, transform: "translateY(-46px) scale(.96) rotate(-2deg)" }, { opacity: 1, transform: "none" }], { duration: 340, easing: "cubic-bezier(.3,.8,.3,1)" }).onfinish = () => { delete box.dataset.busy; }; };
    }
  }
  function letterHtml(rec, fromList) {
    const f = rec.f, k = kindOf(rec);
    if (k && LC) return cardHtml(rec, fromList, k);
    return `<div class="lt-stage" tabindex="-1">
      <h2 class="sr-only" id="lt-h">A letter from ${esc(NAME(f))}</h2>
      <div class="lt-paper" data-f="${f}"><div class="lt-words"><p>${esc(rec.t)}</p><p class="lt-sign">${esc(D.SIGN[f])}</p>${rec.ps ? `<p class="lt-ps">P.S. ${esc(rec.ps.replace(/^P\.S\.\s*/, ""))}</p>` : ""}</div></div>
      ${giftHtml(rec)}<div class="lt-foot">${footHtml(rec, fromList)}</div>
      <button type="button" class="nb-x lt-x" data-x aria-label="Close the letter">${X}</button></div>`;
  }
  // size the words' room, then draw the paper behind them at exactly that size
  function dress(stage) {
    const p = $(".lt-paper", stage), words = $(".lt-words", stage), f = p.dataset.f, def = A.F[f];
    const w = p.clientWidth, ins = A.inset(f), lh = parseFloat(getComputedStyle(words).lineHeight) || 28;
    p.style.padding = ins.map((v) => (v * w).toFixed(1) + "px").join(" ");
    const room = w * def.min - (ins[0] + ins[2]) * w;
    words.style.minHeight = "0px";
    const need = Math.max(room, words.scrollHeight + lh);   // at least one empty dotted line under the words
    words.style.minHeight = Math.ceil(need / lh) * lh + "px";
    const old = $(".lt-svg", p); if (old) old.remove();
    p.insertAdjacentHTML("afterbegin", A.paper(f, w, p.offsetHeight));
  }

  // the envelope opens: pop, seal lifts, flap opens, the letter slides up out of the pocket and comes forward
  function openLetter(rec, o = {}) {
    const kd = kindOf(rec);
    if (kd && !window.COZY_VISIT && LC && !o.waited) { LC.ready().then(() => openLetter(rec, Object.assign({}, o, { waited: true }))); return; }
    view = { kind: "letter", rec, from: o.fromList };
    const el = openDlg(letterHtml(rec, o.fromList), "lt-h");
    const stage = $(".lt-stage", el);
    if (!kd) dress(stage);
    focusIn(el);
    if (!o.envelope || still()) { stage.animate([{ opacity: 0, transform: "translateY(10px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: still() ? 1 : 260, easing: "ease-out" }); return; }
    // the envelope, in two layers around the letter: its back (with the flap that folds open) under it, the pocket,
    // the closed flap and the seal over it. Each layer animates on its own, so the letter can sit between them.
    const P = A.envParts(rec.f), vb = `-4 ${-A.EH * 0.55} ${A.EW + 8} ${A.EH * 1.55 + 4}`;
    el.insertAdjacentHTML("beforeend", `<svg class="lt-e back" viewBox="${vb}" aria-hidden="true">${P.body}<g class="fo" opacity="0">${P.flapOpen}</g></svg><svg class="lt-e front" viewBox="${vb}" aria-hidden="true">${P.pocket}<g class="fc">${P.flap}</g><g class="sl">${P.seal}</g></svg>`);
    const eb = $(".lt-e.back", el), ef = $(".lt-e.front", el), envs = [eb, ef];
    const er = eb.getBoundingClientRect();
    // the envelope's own box (it sits 0.55 EH below the svg's top) and the letter tucked inside it
    const k = er.width / (A.EW + 8), ex = er.left + 4 * k, ey = er.top + A.EH * 0.55 * k, ew = A.EW * k, eh = A.EH * k;
    const sr = stage.getBoundingClientRect(), pr = $(".lt-paper", stage).getBoundingClientRect();
    const s = Math.min(ew * 0.84 / pr.width, eh * 0.86 / pr.height);
    const cx = ex + ew / 2, inY = ey + eh - 6 - pr.height * s / 2, outY = ey - pr.height * s * 0.2;
    const ox = pr.left - sr.left + pr.width / 2, oy = pr.top - sr.top + pr.height / 2;
    stage.style.transformOrigin = `${ox}px ${oy}px`;
    const T = (y) => `translate(${(cx - sr.left - ox).toFixed(1)}px, ${(y - sr.top - oy).toFixed(1)}px) scale(${s.toFixed(3)})`;
    const foot = $(".lt-foot", stage), xb = $(".lt-x", stage), gb = $(".lt-gift", stage), anims = [];
    const go = (node, kf, opt) => { const a = node.animate(kf, Object.assign({ fill: "both", easing: "ease-out" }, opt)); anims.push(a); return a; };
    stage.classList.add("opening");
    envs.forEach((n) => go(n, [{ opacity: 0, transform: "translateY(18px) scale(.92)" }, { opacity: 1, transform: "none" }], { duration: 300 }));
    go(stage, [{ opacity: 0, transform: T(inY) }, { opacity: 0, transform: T(inY), offset: 0.87 }, { opacity: 1, transform: T(inY), offset: 0.88 }, { opacity: 1, transform: T(inY) }], { duration: 640, easing: "linear" });
    go($(".sl", ef), [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-10px) scale(1.25)" }], { delay: 420, duration: 220 });
    go($(".fc", ef), [{ opacity: 1 }, { opacity: 0 }], { delay: 560, duration: 140 });
    go($(".fo", eb), [{ opacity: 0 }, { opacity: 1 }], { delay: 560, duration: 140 });
    go(stage, [{ transform: T(inY) }, { transform: T(outY) }], { delay: 720, duration: 440, easing: "ease-in-out", fill: "forwards" });
    envs.forEach((n) => go(n, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(70px)" }], { delay: 1180, duration: 380, easing: "ease-in", fill: "forwards" }));
    const grow = go(stage, [{ transform: T(outY) }, { transform: "none" }], { delay: 1180, duration: 540, easing: "cubic-bezier(.3,.8,.3,1)", fill: "forwards" });
    [foot, xb, gb].filter(Boolean).forEach((n) => go(n, [{ opacity: 0 }, { opacity: 1 }], { delay: 1620, duration: 220 }));
    const tSeal = setTimeout(() => { snd("letter"); buzz("light"); }, 420), tOut = setTimeout(() => snd("page"), 780);
    const done = () => { clearTimeout(tSeal); clearTimeout(tOut); anims.forEach((a) => { try { a.cancel(); } catch (x) { /* gone */ } }); envs.forEach((n) => n.remove()); stage.classList.remove("opening"); skip = null; };
    skip = () => { anims.forEach((a) => { try { a.finish(); } catch (x) { /* gone */ } }); done(); };
    grow.onfinish = () => { if (skip) done(); };
  }

  // ---------- the present: the bow unties, the lid lifts off, the gift comes up out of the box ----------
  function openPresent() {
    const w = S.wait, el = dlg && $(".lt-gift", dlg);
    if (!w || !w.gift || w.op || !el) return;
    w.op = 1; if (G) G.give(w.gift); save();
    const pres = $(".lt-pres", el), item = $(".lt-item", el), tap = $(".lt-tap", el), cap = $(".lt-cap", el);
    tap.hidden = true; pres.disabled = true; pres.setAttribute("aria-label", `${giftName(w.gift)}, from ${NAME(w.f)}`);
    snd("open"); buzz("success");
    const show = () => {
      el.classList.add("open"); tap.hidden = true; cap.hidden = false;
      $(".lt-foot", dlg).innerHTML = footHtml(w, false);
      const t = $("[data-try]", dlg); if (t) t.focus({ preventScroll: true });
      el.scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" });
      const f = $(".lt-foot", dlg); if (f) setTimeout(() => f.scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" }), still() ? 0 : 420);
    };
    if (still()) { show(); return; }
    const bow = $(".gb-bow", pres), lid = $(".gb-lid", pres), o = { fill: "both", easing: "ease-out" };
    [bow, lid].forEach((n) => { n.style.transformBox = "fill-box"; n.style.transformOrigin = "50% 100%"; });
    // the bow loosens and slips away, then the lid lifts and sets down to the side (no flips)
    bow.animate([{ opacity: 1, transform: "none" }, { opacity: 1, transform: "scale(1.18, .8)", offset: 0.35 }, { opacity: 0, transform: "translate(-6px, -18px) scale(.7) rotate(-24deg)" }], Object.assign({ duration: 420 }, o));
    lid.animate([{ transform: "none" }, { transform: "translate(0, -30px) rotate(-6deg)", offset: 0.55 }, { transform: "translate(-46px, 44px) rotate(-18deg)", opacity: 1, offset: 0.92 }, { transform: "translate(-46px, 44px) rotate(-18deg)", opacity: 0 }], Object.assign({ delay: 360, duration: 760 }, o));
    setTimeout(() => {
      el.classList.add("open", "rising"); tap.hidden = true;
      item.animate([{ opacity: 0, transform: "translateY(46%) scale(.35)" }, { opacity: 1, transform: "translateY(-6%) scale(1.06)", offset: 0.7 }, { opacity: 1, transform: "none" }], { duration: 620, easing: "cubic-bezier(.3,.9,.4,1)", fill: "both" })
        .onfinish = () => { el.classList.remove("rising"); show(); };
      snd("letter");
    }, 820);
  }
  // "Try it on": the closet opens on the friend who sent it (the letter is filed first, so nothing is left on the board)
  function tryOn(rec) {
    try { const k = "dressup.v1", o = readJSON(k) || {}; o.friend = rec.f; localStorage.setItem(k, JSON.stringify(o)); } catch (e) { /* the closet opens on its last friend */ }
    if (S.wait && S.wait === rec) fileNow();
    location.href = "../dress-up/";
  }

  // ---------- filing: the board's envelope flies into the mailbox and the flag drops ----------
  // the save part of filing: the letter moves into the mailbox, and a present it carried is hers now, opened or not
  function fileNow() {
    const w = S.wait; if (!w) return null;
    const now = Date.now();
    if (w.gift && G) G.give(w.gift);
    S.read.push(Object.assign({ id: w.id, f: w.f, at: w.at, r: now, t: w.t, ps: w.ps }, w.gift ? { gift: w.gift } : {}));
    S.wait = null; S.next = now + Math.round((3 + Math.random() * 2) * DAY); save();
    return w;
  }
  function file() {
    if (!fileNow()) return;
    const from = envBtn;
    closeDlg(true); back = null;
    const finish = () => { if (envBtn) { envBtn.remove(); envBtn = null; } drawBoard(); snd("file"); buzz("light"); mb.classList.remove("bump"); void mb.offsetWidth; mb.classList.add("bump"); };
    if (!from || still()) { finish(); return; }
    const fly = () => {
      const a = from.getBoundingClientRect(), m = $(".mb-svg", mb).getBoundingClientRect();
      if (a.bottom < 0 || a.top > innerHeight || m.top > innerHeight || m.bottom < 0) { finish(); return; }
      const c = document.createElement("div"); c.className = "lt-fly"; c.setAttribute("aria-hidden", "true");
      c.innerHTML = from.querySelector(".lt-env").outerHTML + (from.querySelector(".sq-gift") ? from.querySelector(".sq-rib").outerHTML + from.querySelector(".sq-gift").outerHTML : "");
      c.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
      document.body.appendChild(c); from.style.visibility = "hidden";
      const tx = m.left + m.width * (30 / 132) - (a.left + a.width / 2), ty = m.top + m.height * (66 / 176) - (a.top + a.height / 2);
      snd("page");
      const an = c.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${tx * 0.7}px, ${ty * 0.15 - 20}px) scale(.32) rotate(-8deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${tx}px, ${ty}px) scale(.14) rotate(0deg)`, opacity: 0.2 }], { duration: 720, easing: "ease-in-out", fill: "both" });
      an.onfinish = () => { c.remove(); finish(); };
    };
    const m = mb.getBoundingClientRect();
    if (m.bottom > innerHeight - 8) { mb.scrollIntoView({ block: "end", behavior: "smooth" }); setTimeout(fly, 520); } else fly();
  }

  // ---------- the mailbox's letters ----------
  let only = null;
  function boxHtml() {
    const read = S.read.slice().reverse();
    const friends = A.ORDER.filter((f) => read.some((r) => r.f === f));
    const list = read.filter((r) => !only || r.f === only);
    const seals = friends.length > 1 ? `<div class="lb-seals" role="group" aria-label="Show one friend's letters">${friends.map((f) => `<button type="button" class="lb-seal${only === f ? " on" : ""}" data-only="${f}" aria-pressed="${only === f}" aria-label="${esc(NAME(f))}'s letters">${A.seal(f, 38)}<span>${esc(NAME(f))}</span></button>`).join("")}</div>` : "";
    const rows = list.length ? list.map((r) => `<button type="button" class="lb-row" data-read="${r.r}">${A.seal(r.f, 34)}<span class="lb-tx"><b>${esc(NAME(r.f))}${kindOf(r) ? `<i class="lb-kind">${kindOf(r) === "post" ? "postcard" : "card"}</i>` : ""}${r.gift && GIFT[r.gift] ? `<svg class="lb-gift" viewBox="4 14 92 84" width="19" height="17" aria-hidden="true">${boxOf(r)}</svg>` + `<span class="sr-only">, with a present</span>` : ""}<small>${esc(dayOf(r.at))}</small></b><span class="lb-snip">${esc(LC && LC.fill ? LC.fill(r.t, new Date(r.at)) : r.t)}</span></span></button>`).join("")
      : `<p class="lb-empty">When a friend writes, their envelope is pinned on the notice board. Once you've read a letter, it's kept here to read again.</p>`;
    return `<div class="wn lb" tabindex="-1">
      <h2 class="sq-sign wn-sign" id="lb-h"><b>Letters</b><small>from your friends</small></h2>
      <button type="button" class="nb-x" data-x aria-label="Close the mailbox">${X}</button>
      <div class="wn-paper lb-paper"><div class="wn-list lb-list">${seals}<div class="lb-rows">${rows}</div></div></div>
      <button type="button" class="wn-done" data-x>Done</button></div>`;
  }
  function openBox(keepScroll) {
    const top = keepScroll && dlg && $(".lb-list", dlg) ? $(".lb-list", dlg).scrollTop : 0;
    view = null;
    const el = openDlg(boxHtml(), "lb-h"); view = { kind: "box" };
    if (top) $(".lb-list", el).scrollTop = top;
    focusIn(el);
  }

  // ---------- taps and keys ----------
  sq.addEventListener("click", (e) => {
    if (e.target.closest("#sq-letter") && S.wait) { buzz("select"); snd("board"); back = envBtn; openLetter(S.wait, { envelope: kindOf(S.wait) !== "post" }); return; }
    if (e.target.closest("#sq-mailbox")) { buzz("select"); snd("mailbox"); back = mb; only = null; openBox(); }
  });
  document.addEventListener("click", (e) => {
    if (!dlg || !dlg.contains(e.target)) return;
    if (skip) { skip(); skip = null; if (!e.target.closest("button")) return; }   // a tap during the opening shows the letter at once
    const t = e.target;
    if (t.closest("[data-file]")) { file(); return; }
    if (t.closest("[data-pres]")) { openPresent(); return; }
    if (t.closest("[data-turn]")) { turnCard(); return; }
    if (t.closest("[data-try]")) { buzz("select"); if (view && view.rec) tryOn(view.rec); return; }
    if (t.closest("[data-back]")) { buzz("light"); snd("page"); openBox(); return; }
    if (t.closest("[data-x]") || t === dlg) {
      buzz("light"); snd("boardClose");
      if (view && view.kind === "letter" && !view.from) { file(); return; }   // closing a new letter files it too: it never goes back on the board
      closeDlg(); return;
    }
    const o = t.closest("[data-only]");
    if (o) { buzz("select"); snd("page"); only = only === o.dataset.only ? null : o.dataset.only; const f = only; openBox(); const b = f && $(`[data-only="${f}"]`, dlg); if (b) b.focus({ preventScroll: true }); return; }
    const r = t.closest("[data-read]");
    if (r) { const rec = S.read.find((x) => String(x.r) === r.dataset.read); if (rec) { buzz("select"); snd("open"); openLetter(rec, { fromList: true }); } }
  });
  document.addEventListener("keydown", (e) => {
    if (!dlg) return;
    if (e.key === "Escape") { e.stopImmediatePropagation(); snd("boardClose"); if (view && view.kind === "letter" && view.from) { openBox(); return; } if (view && view.kind === "letter") { file(); return; } closeDlg(); return; }
    if (e.key === "Tab") {   // keep the keys inside the open dialog
      const f = [...dlg.querySelectorAll("button")]; if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }, true);
  addEventListener("resize", () => { const st = dlg && $(".lt-stage:not(.lc-stage)", dlg); if (st && !skip) dress(st); });
  addEventListener("pagehide", () => closeDlg(true));
  // a page left open for days: look again when it comes back
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !dlg) { const had = !!(S && S.wait); check(); if (!had && S.wait) drawBoard(true); } });

  check();
  if (LC && S && S.wait && kindOf(S.wait)) LC.ready();
  drawBoard(false);

  // for the checks and the contact sheets (not used by the page itself)
  window.COZY_LETTERS = { KEY, state: () => S, data: D, check, eligible: (id, at) => eligible(BY[id], +at || Date.now()), dueHol: (at) => dueHol(+at || Date.now()),
    deliver: (id, gift) => { S.wait = null; deliver(BY[id], Date.now(), gift === true ? giftFor(BY[id].f) : gift || null); if (envBtn) { envBtn.remove(); envBtn = null; } drawBoard(); },
    open: (id, o) => openLetter(id ? Object.assign({ id, f: BY[id].f, at: Date.now(), t: BY[id].t.split("{item}").join(outfitItem(BY[id].f) || "new"), ps: BY[id].ps || "" }) : S.wait, o || {}),
    box: () => openBox(), close: () => closeDlg(true), file, openPresent, giftFor: (f) => giftFor(f), turn: () => turnCard(), kindOf,
    // a best letter filled from an entry like { game, kind, value, label } (the sample sheets and checks)
    bestText: (id, e) => bestText(BY[id].t, Object.assign({ game: BY[id].g, label: "" }, e)), freshBests: () => freshBests(Date.now()) };
})();
