/* Teeny Golf is an upright game: on a phone held sideways, a friendly card asks to turn it upright.
 * iPads and computers play either way. The size is measured from the page's own box and re-checked
 * after a turn, because an iPhone home-screen app can report a stale size for a moment. */
(function () {
  const card = document.getElementById("upright");
  if (!card) return;
  const coarse = window.matchMedia && matchMedia("(pointer: coarse)").matches;
  function check() {
    const de = document.documentElement;
    const vv = window.visualViewport;
    const W = Math.round((vv && vv.width) || de.clientWidth || innerWidth);
    const H = Math.round((vv && vv.height) || de.clientHeight || innerHeight);
    const ask = coarse && W > H && Math.min(W, H) < 600;
    document.body.classList.toggle("upright-ask", ask);
    card.setAttribute("aria-hidden", ask ? "false" : "true");
  }
  function soon() { check(); setTimeout(check, 400); setTimeout(check, 1200); }
  addEventListener("resize", check);
  addEventListener("orientationchange", soon);
  addEventListener("pageshow", soon);
  if (window.visualViewport) visualViewport.addEventListener("resize", check);
  soon();
})();
