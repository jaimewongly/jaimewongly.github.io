/* The friends on the hill at the bottom of the page rise as you scroll down the last stretch, one after another,
   and sink again as you scroll back up (Jaime, 2026-12-21). Fully up at the very bottom, on pages too short to
   scroll, and always with reduced motion (CSS alone leaves them up). */
(() => {
  const row = document.querySelector(".friends-bank .fb-row"), imgs = [...document.querySelectorAll(".friends-bank .fb")];
  if (!imgs.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const RANGE = 280, SPAN = 0.5, N = imgs.length;    // each friend rises over half the stretch, starts staggered
  let queued = false;
  function update() {
    queued = false;
    // how far the hill's top edge is above the screen's bottom now, and how far it will be at the very bottom
    const left = Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY - 2);   // 2px slack for phone toolbars
    const now = innerHeight - row.getBoundingClientRect().bottom, end = now + left;
    const from = Math.max(10, end - RANGE);            // they start rising once the hill is just on screen
    const p = left <= 0 || end <= from ? 1 : Math.min(1, Math.max(0, (now - from) / (end - from)));
    imgs.forEach((im, i) => {
      let q = (p - i * (1 - SPAN) / (N - 1)) / SPAN;
      q = Math.min(1, Math.max(0, q));
      q = 1 - (1 - q) * (1 - q);                       // ease out: a quick pop, then settle
      im.style.transform = q >= 1 ? "" : `translateY(${((1 - q) * 105).toFixed(2)}%)`;
    });
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(queue).observe(document.body);   // shelf renders, filters, search
  update();
})();
