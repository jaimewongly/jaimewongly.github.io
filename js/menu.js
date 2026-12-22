/* The menu page: draws one card per treat into a grid. Reusable across games.
   MENU.render(grid, items), where each item is
     { art: "<svg ...>", name: "Salted caramel", kind: "Milk chocolate", kindBg: "#c08a5a", kindInk: "#fffaf3", desc: "One line." }
   Each treat sits on a little paper doily, like it does in the game's box. */
(function () {
  const O = "#7a4e32";
  function doily() {
    let d = "";
    for (let i = 0; i <= 96; i++) {
      const t = (i / 96) * Math.PI * 2, r = 1 + 0.075 * Math.abs(Math.cos(t * 9));
      d += (i ? "L" : "M") + (23 + Math.cos(t) * 20.5 * r).toFixed(1) + " " + (8.5 + Math.sin(t) * 7.4 * r).toFixed(1);
    }
    return `<svg viewBox="0 0 46 17" preserveAspectRatio="none" aria-hidden="true"><path d="${d}Z" fill="#fffaf3" stroke="${O}" stroke-width="1.6" vector-effect="non-scaling-stroke"/><ellipse cx="23" cy="8.5" rx="13" ry="4.3" fill="none" stroke="#e8d9bd" stroke-width="1.2" stroke-dasharray="2 2.2" vector-effect="non-scaling-stroke"/></svg>`;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function render(grid, items) {
    const plate = doily();
    grid.innerHTML = items.map((it) =>
      `<article class="menu-card">` +
        `<div class="menu-art"><span class="menu-plate">${plate}</span><span class="menu-treat">${it.art}</span></div>` +
        `<h2 class="menu-name">${esc(it.name)}</h2>` +
        (it.kind ? `<span class="menu-kind" style="background:${it.kindBg || "#fffaf3"};color:${it.kindInk || O}">${esc(it.kind)}</span>` : "") +
        `<p class="menu-desc">${esc(it.desc)}</p>` +
      `</article>`).join("");
  }
  window.MENU = { render };
})();
