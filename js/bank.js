/* The friends on the hill at the bottom of the page follow your scroll exactly over the last stretch (Jaime,
   2026-12-21: "fully responsive to scrolling"): scroll a little and they rise a little, stop and they stop mid-peek,
   scroll up and they sink in step. No timed animation or easing; each friend's range starts a little later, left
   to right. Fully up at the very bottom, on pages too short to
   scroll, and always with reduced motion (CSS alone leaves them up). */
(() => {
  const row = document.querySelector(".friends-bank .fb-row"), imgs = [...document.querySelectorAll(".friends-bank .fb")];
  if (!imgs.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const RANGE = 300, SPAN = 0.7, N = imgs.length;    // each friend rises over 70% of the stretch, starts staggered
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
      q = Math.min(1, Math.max(0, q));                 // straight line: height follows scroll one to one
      im.style.transform = q >= 1 ? "" : `translateY(${((1 - q) * 105).toFixed(3)}%)`;
    });
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(queue).observe(document.body);   // shelf renders, filters, search
  update();
})();
