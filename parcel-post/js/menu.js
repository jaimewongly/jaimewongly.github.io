/* Tartlet's menu: the seven finale tarts, drawn with the game's own baked art (js/tart-art.js), in the shared menu
   pattern (menu.html + ?from=museum, like Pudding & Co.'s icing-on-top/menu.html). A tart counts as found once a
   puzzle has been won whose finale was that tart. The save is the game's own (parcel-post.v1): tarts = [fruit names]
   (kept by the game from 2027-01-02), plus the first min(wins, 7) fruits of the rotation (the finale fruit goes round
   the seven, tart by tart, so an older save's wins say exactly which tarts it has seen). The arcade museum
   (museum-patisserie.js) reads the same two things. */
(function () {
  const KEY = "parcel-post.v1", TOTAL = 9, OLD = 7;   // nine tarts (lemon and cherry joined 2027-01-02); OLD: the rotation was seven long before the save kept its own list
  const DESC = {
    strawberry: "Strawberries fanned round a tiered rosette crown of cream, with a red garden rose and a leaf of gold.",
    blueberry: "Deep blueberries ringed with cream rosettes, with little blue flowers and a fleck of gold at the heart.",
    raspberry: "Ruby raspberries round a cream pinwheel rosette, with a deep wine rose and a fleck of gold.",
    kiwi: "A big cream rosette over bright green kiwi, a chamomile flower in its middle and gold leaf beside it.",
    blackberry: "Glossy blackberries with cream rosettes, a purple pansy in the middle and a flake of gold leaf.",
    mango: "Golden mango petals wound in a spiral, with a cream blossom, an amber heart and a scrap of gold leaf.",
    peach: "Blushing peach petals under a cream rosette, with two garden roses, one pale and one deep pink.",
    lemon: "Candied lemon slices wound into a sunny rose on lemon curd, ringed with toasted meringue kisses, a golden viola and gold leaf.",
    cherry: "Glossy black cherries, halved and whole, round a crown of cream rosettes, with a crimson dahlia and a leaf of gold.",
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function got() {
    const s = new Set();
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v && Array.isArray(v.tarts)) v.tarts.forEach((k) => { if (TART.FRUITS.includes(k)) s.add(k); });
      if (v && v.wins > 0) TART.FRUITS.slice(0, Math.min(OLD, Math.floor(v.wins))).forEach((k) => s.add(k));
    } catch (e) { /* no save yet: nothing made */ }
    return s;
  }
  // one finished tart on its golden shell, as the win card draws it
  // (a tart not designed yet is just the empty shell)
  const tart = (k) => `<svg viewBox="17 17 320 324" aria-hidden="true"><image href="${TART.shell(5)}" width="352" height="356"/>`
    + (k ? `<image href="${TART.base(k)}" width="352" height="356"/>` + TART.tops(k).map((o) => o.svg).join("") + TART.tartCentre(k) : "") + `</svg>`;
  function render(grid) {
    TART.mountDefs();
    const have = got();
    const slots = TART.FRUITS.concat(Array(Math.max(0, TOTAL - TART.FRUITS.length)).fill(null));
    grid.innerHTML = slots.map((k) => k && have.has(k)
      ? `<article class="menu-card tart-card"><div class="menu-art"><span class="menu-treat">${tart(k)}</span></div><h3 class="menu-name">${esc(TART.NAME[k])} tart</h3><p class="menu-desc">${esc(DESC[k])}</p></article>`
      : `<article class="menu-card tart-card locked"><div class="menu-art"><span class="menu-treat">${k ? tart(k) : tart(null)}</span></div><h3 class="menu-name">Not made yet</h3><p class="menu-desc">${k ? "Finish a puzzle to bake it." : "A new tart is coming soon."}</p></article>`).join("");
    return have.size;
  }
  window.TARTMENU = { got, render, DESC, TOTAL };
})();
