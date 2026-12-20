/* Teacup Cryptics: small drawn house icons (flat fills, #7a4e32 outline). No emoji anywhere in the game UI.
   ICON.name returns an inline SVG string; any <span class="ico" data-i="name"></span> in the page is filled in. */
(function () {
  const OL = "#7a4e32";
  const s = (w) => `stroke="${OL}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round"`;
  const svg = (body) => `<svg class="ico-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
  const ICON = {
    // Hint: a light bulb
    bulb: svg(`<path d="M12 3.2c-3.6 0-6.2 2.7-6.2 6 0 2.3 1.2 3.7 2.4 4.9.7.7 1 1.4 1 2.3v.8h5.6v-.8c0-.9.3-1.6 1-2.3 1.2-1.2 2.4-2.6 2.4-4.9 0-3.3-2.6-6-6.2-6z" fill="#ffe08a" ${s()}/>
      <path d="M9.6 19.6h4.8M10.4 21.6h3.2" fill="none" ${s()}/><path d="M10.2 9.2c.4-1.2 1.2-1.9 2.4-2.1" fill="none" stroke="#fff8dc" stroke-width="1.8" stroke-linecap="round"/>`),
    // Explain: Hazel's little face
    owl: svg(`<path d="M5 6.5 L7.6 3.6 L9.4 5.6 C 11 5.1 13 5.1 14.6 5.6 L16.4 3.6 L19 6.5 C 20.6 9 20.8 13.6 19.4 16.6 C 17.9 19.8 15.2 21 12 21 C 8.8 21 6.1 19.8 4.6 16.6 C 3.2 13.6 3.4 9 5 6.5 Z" fill="#f2c28f" ${s()}/>
      <ellipse cx="12" cy="11.4" rx="6.1" ry="3.9" fill="#fff4e3"/><circle cx="9.4" cy="11.2" r="1.25" fill="${OL}"/><circle cx="14.6" cy="11.2" r="1.25" fill="${OL}"/>
      <path d="M11 13.4 L13 13.4 L12 15 Z" fill="#f0a35e" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`),
    // Reveal: an open eye
    eye: svg(`<path d="M2.6 12 C 5.2 7.2 8.4 5.4 12 5.4 C 15.6 5.4 18.8 7.2 21.4 12 C 18.8 16.8 15.6 18.6 12 18.6 C 8.4 18.6 5.2 16.8 2.6 12 Z" fill="#fffaf3" ${s()}/>
      <circle cx="12" cy="12" r="3.6" fill="#8fcf97" ${s(1.8)}/><circle cx="12" cy="12" r="1.5" fill="${OL}"/>`),
    // Check: a tick in a mint circle
    check: svg(`<circle cx="12" cy="12" r="8.6" fill="#c6e8c8" ${s()}/><path d="M8 12.3 L10.9 15 L16.2 9.2" fill="none" ${s(2.4)}/>`),
    // House rules: an open book
    book: svg(`<path d="M12 6.6 C 9.6 5 6.6 4.6 3.4 5.2 V 18.4 C 6.6 17.8 9.6 18.2 12 19.8 C 14.4 18.2 17.4 17.8 20.6 18.4 V 5.2 C 17.4 4.6 14.4 5 12 6.6 Z" fill="#fffaf3" ${s()}/>
      <path d="M12 6.6 V 19.8" fill="none" ${s()}/><path d="M5.8 8.6c1.7-.2 3.2 0 4.2.5M5.8 11.4c1.7-.2 3.2 0 4.2.5M14 9.1c1-.5 2.5-.7 4.2-.5" fill="none" stroke="#c79a7a" stroke-width="1.5" stroke-linecap="round"/>`),
    // Sound on / off
    sound: svg(`<path d="M4 9.2h3.6L12.4 5v14l-4.8-4.2H4z" fill="#fffaf3" ${s()}/><path d="M15.6 9c1.4 1.6 1.4 4.4 0 6M18.2 6.6c2.8 3 2.8 7.8 0 10.8" fill="none" ${s()}/>`),
    mute: svg(`<path d="M4 9.2h3.6L12.4 5v14l-4.8-4.2H4z" fill="#fffaf3" ${s()}/><path d="M16 9.4l5 5.2M21 9.4l-5 5.2" fill="none" ${s()}/>`),
    // Settings: a little gear
    gear: svg(`<path d="M10.3 2.9h3.4l.5 2.4 1.6.7 2-1.4 2.4 2.4-1.4 2 .7 1.6 2.4.5v3.4l-2.4.5-.7 1.6 1.4 2-2.4 2.4-2-1.4-1.6.7-.5 2.4h-3.4l-.5-2.4-1.6-.7-2 1.4-2.4-2.4 1.4-2-.7-1.6-2.4-.5v-3.4l2.4-.5.7-1.6-1.4-2 2.4-2.4 2 1.4 1.6-.7z" fill="#fffaf3" ${s(1.8)}/><circle cx="12" cy="12" r="3.1" fill="#f7b2cc" ${s(1.8)}/>`),
    // keyboard: switch across/down, and delete
    swap: svg(`<path d="M8 4v15M4.6 7.4 8 4l3.4 3.4M16 20V5M12.6 16.6 16 20l3.4-3.4" fill="none" ${s(2.2)}/>`),
    del: svg(`<path d="M8.6 5.6H20a1.4 1.4 0 0 1 1.4 1.4v10a1.4 1.4 0 0 1-1.4 1.4H8.6L2.8 12z" fill="#fffaf3" ${s()}/><path d="M11.4 9.4l5 5.2M16.4 9.4l-5 5.2" fill="none" ${s(2.2)}/>`),
  };
  // one Hint everywhere: the bulb (and the icons the shared house kit also has) come from js/house-icons.js,
  // with its small idle wiggle and tap pop; the rest stay this game's own
  if (window.HOUSE_ICONS) {
    const house = (n) => HOUSE_ICONS.svg(n).replace('class="hi ', 'class="ico-svg ');
    ICON.bulb = house("hint"); ICON.check = house("check"); ICON.sound = house("sound"); ICON.mute = house("sound-off");
  }
  window.ICON = ICON;
  window.fillIcons = (root) => (root || document).querySelectorAll(".ico[data-i]").forEach((el) => {
    if (!el.firstChild && ICON[el.dataset.i]) el.innerHTML = ICON[el.dataset.i];
  });
})();
