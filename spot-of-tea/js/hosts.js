// Spot of Tea: who looks after each place. The tea shop is Rosie's (rosie.js). Every other place has a cast friend of
// its own, set by the place itself (js/place-*.js) as
//   host: { who, top, hello, lines: { open, back(n), more(n), oops, hint(where), nudge(where), win, tidy } }
//   who    the friend's id in js/friends.js (their plain closet drawing, no costume)
//   top    the top of their head in the closet's drawing space, so the box no change may touch covers their ears too
//   lines  the same set as Rosie's in game.js, each [long, short] (short: "" or left out = the long one). Keep every
//          line no longer than Rosie's own, so the speech row stays the height it was.
// The closet draws the whole cast, Rosie too, in one space ("0 -40 200 290"), so a friend drawn in Rosie's own frame
// stands at the house body size, just as she does.
//   TEA_HOST.of(scene)          the place's host ({ who: "rosie" } for the tea shop)
//   TEA_HOST.pose(scene, pose)  a whole <svg> for the picture, in Rosie's frame; pose "idle" | "tada" (friends have one)
//   TEA_HOST.face(scene)        the little face in the speech bubble
//   TEA_HOST.card(scene)        the win card's round picture (Rosie's ta-da; a friend's head and shoulders)
//   TEA_HOST.name(scene)        the host's name, for the menu picture's words
//   TEA_HOST.boxTop(y, top)     where the no-change box starts for a host whose frame starts at y
//   TEA_HOST.num(n)             "One", "Two" ... for "Two more to tidy."
(function () {
  "use strict";
  const R = window.TEA_ROSIE;
  const VB = "-6 10 212 236", K = 104.4 / 212;   // Rosie's frame, and how big one unit of it is in the picture
  const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
  const ROSIE = { who: "rosie" };
  let uid = 0;
  const sceneOf = (id) => ((window.TEA_SCENE && window.TEA_SCENE.SCENES) || {})[id];
  const of = (id) => { const sc = sceneOf(id), h = sc && sc.host; return h && art(h.who) ? h : ROSIE; };
  const art = (who) => ((window.TEA_FRIENDS || {}).art || {})[who];
  // the baked drawing's insides with every id made new, so two drawings on one page never share a clip
  function fresh(svg) {
    const p = "h" + (++uid) + "-", ids = new Set();
    svg.replace(/\sid="([^"]+)"/g, (m, id) => { ids.add(id); return m; });
    if (!ids.size) return svg;
    return svg.replace(/(\sid="|url\(#|href="#)([^")]+)/g, (m, a, id) => (ids.has(id) ? a + p + id : m));
  }
  const drawing = (who, vb, attrs) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"${attrs ? " " + attrs : ""}>${fresh(art(who).svg)}</svg>`;

  function pose(id, p) {
    const h = of(id);
    return h === ROSIE ? R.pot(p || "idle") : drawing(h.who, VB);
  }
  function face(id) {
    const h = of(id);
    return h === ROSIE ? R.face() : drawing(h.who, art(h.who).vb, 'aria-hidden="true" focusable="false"');
  }
  function card(id) {
    const h = of(id);
    return h === ROSIE ? R.pot("tada", { noSteam: true, noShadow: true, vb: "-14 22 228 228" }) : drawing(h.who, art(h.who).vb);
  }
  const name = (id) => { const h = of(id); return h === ROSIE ? "Rosie" : art(h.who).name; };
  const boxTop = (y, top) => Math.min(y + 14, y + ((top == null ? 48 : top) - 10) * K - 2);
  const num = (n) => WORDS[n] || String(n);

  window.TEA_HOST = { of, pose, face, card, name, boxTop, num };
})();
