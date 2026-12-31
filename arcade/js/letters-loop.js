/* Mail that loops (Jaime, 2026-12-30): "if you happen to see every single one, then they can start to loop from the
 * beginning". Every piece of mail belongs to one GROUP:
 *   "letter"         every letter in js/letters-data.js
 *   "card:<season>"  the seasonal cards of one season (spring, summer, autumn, winter, christmas): each season loops alone
 *   "post"           every postcard
 * Before she has had EVERY piece of a group at least once (S.sent, ever), nothing of that group repeats. Once she has,
 * the group starts a new round: each piece may come once more, oldest first, until the round is through (every piece,
 * or every piece that fits right now: a postcard from a place she hasn't played can't hold the others back); then another.
 * LETTERS are looser (hub, 2026-12-30): they start looping once every letter she could get RIGHT NOW has come, so best
 * and play letters for games she has never bested or played don't hold the loop back for ever. (A best letter still
 * only comes for a new best: js/letters.js keeps that, S.bests.)
 * A piece added in a later update, or a letter that newly fits, is new again: it comes before any repeat, and then the
 * round goes on.
 * The rounds live in the letters save (cozy.letters.v1) as S.loop = { "<group>": { n: round number, sent: { id: at } } };
 * a save from before the loop has no S.loop and simply starts without one. Pure logic: no page, no storage of its own.
 *
 * window.LETTERS_LOOP = { group(l), items(pool, l), seenAll(S, items), fresh(S, l, items), mark(S, l, items, now),
 *   renew(S, fitting, pool), oldest(S, list) }  (l: a letter, card or postcard entry with its k; pool: every entry there is) */
(function () {
  "use strict";
  const group = (l) => l.k === "card" ? "card:" + l.s : l.k === "post" ? "post" : "letter";
  const cache = new WeakMap();
  // every entry of l's group (cached per pool)
  function items(pool, l) {
    let by = cache.get(pool);
    if (!by) { by = {}; pool.forEach((x) => { (by[group(x)] = by[group(x)] || []).push(x); }); cache.set(pool, by); }
    return by[group(l)] || [];
  }
  const sentMap = (S) => (S.sent && typeof S.sent === "object" ? S.sent : (S.sent = {}));
  function rounds(S) {
    if (!S.loop || typeof S.loop !== "object" || Array.isArray(S.loop)) S.loop = {};
    return S.loop;
  }
  // has she had every piece of this group at least once?
  const seenAll = (S, list) => list.length > 0 && list.every((x) => !!sentMap(S)[x.id]);
  // letters may start looping on what fits now; cards and postcards only once every piece has come
  const loose = (g) => g === "letter";
  // the group's current round (started when first needed; a finished round makes way for the next)
  function round(S, g, list) {
    const L = rounds(S); let r = L[g];
    if (!r || typeof r !== "object" || !r.sent || typeof r.sent !== "object") r = L[g] = { n: 1, sent: {} };
    if (list.every((x) => !!r.sent[x.id])) { r.n = (+r.n || 1) + 1; r.sent = {}; }
    return r;
  }
  // may this piece come now? A never-sent piece always may; a sent one only once its whole group has been seen, and not
  // twice in one round
  function fresh(S, l, list) {
    if (!sentMap(S)[l.id]) return true;
    const g = group(l), started = loose(g) && rounds(S)[g];
    if (!started && !seenAll(S, list)) return false;
    return !round(S, g, list).sent[l.id];
  }
  // it has been sent: the first time into S.sent (for ever), a repeat into the round
  function mark(S, l, list, now) {
    const sent = sentMap(S), L = rounds(S), g = group(l);
    if (!sent[l.id]) { sent[l.id] = now; if (L[g] && L[g].sent) L[g].sent[l.id] = now; return; }   // new in a looping group: counts for this round too
    round(S, g, list).sent[l.id] = now;
  }
  // nothing fresh fits now: when every piece that fits (fitting, all of one group) has already had its turn this round
  // and the whole group has been seen, start the next round and offer them again. [] otherwise.
  function renew(S, fitting, pool) {
    if (!fitting.length) return [];
    const g = group(fitting[0]), list = items(pool, fitting[0]);
    if (fitting.some((x) => group(x) !== g) || (!loose(g) && !seenAll(S, list))) return [];
    if (fitting.some((x) => !sentMap(S)[x.id])) return [];   // something that fits has never come: no loop yet
    const fresh = !rounds(S)[g], r = round(S, g, list);
    if (fresh) return fitting.slice();   // the first round begins (a loose group, on what fits now)
    if (fitting.some((x) => !r.sent[x.id])) return [];
    r.n = (+r.n || 1) + 1; r.sent = {};
    return fitting.slice();
  }
  // when every candidate is a repeat, the loop goes from the beginning: the one she first had longest ago. null when any
  // candidate is new (then the usual choosing applies)
  function oldest(S, list) {
    const sent = sentMap(S);
    if (!list.length || list.some((x) => !sent[x.id])) return null;
    return list.slice().sort((a, b) => sent[a.id] - sent[b.id])[0];
  }
  window.LETTERS_LOOP = { group, items, seenAll, loose, fresh, mark, renew, oldest };
})();
