/* House-style UI icons for the arcade (replaces emoji): flat pastel fills, brown #7a4e32 outline. */
(function () {
  const O = "#7a4e32", L = `stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = (body) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
  const HEART = "M12 20.2 C 6.2 16.4 3 13.1 3 9.3 C 3 6.6 5.1 4.6 7.6 4.6 C 9.5 4.6 11 5.7 12 7.3 C 13 5.7 14.5 4.6 16.4 4.6 C 18.9 4.6 21 6.6 21 9.3 C 21 13.1 17.8 16.4 12 20.2 Z";
  const SPARK = "M12 2.8 C 12.9 8.4 15.6 11.1 21.2 12 C 15.6 12.9 12.9 15.6 12 21.2 C 11.1 15.6 8.4 12.9 2.8 12 C 8.4 11.1 11.1 8.4 12 2.8 Z";
  const STAR = "M12 3.2 L14.6 8.6 L20.4 9.3 L16.1 13.3 L17.3 19.1 L12 16.2 L6.7 19.1 L7.9 13.3 L3.6 9.3 L9.4 8.6 Z";
  const I = {
    heartOff: svg(`<path d="${HEART}" fill="#fffaf2" ${L}/>`),
    heartOn: svg(`<path d="${HEART}" fill="#ff8fab" ${L}/><path d="M6.6 8.6 C 6.9 7.5 7.8 6.9 8.8 7" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`),
    sparkle: svg(`<path d="${SPARK}" fill="#ffe08a" ${L}/>`),
    sparkles: svg(`<path d="M10 3.5 C 10.7 8.3 12.4 10 17.2 10.7 C 12.4 11.4 10.7 13.1 10 17.9 C 9.3 13.1 7.6 11.4 2.8 10.7 C 7.6 10 9.3 8.3 10 3.5 Z" fill="#ffe08a" ${L}/><path d="M18 14 C 18.3 16.3 19 17 21.3 17.3 C 19 17.6 18.3 18.3 18 20.6 C 17.7 18.3 17 17.6 14.7 17.3 C 17 17 17.7 16.3 18 14 Z" fill="#ffb7c5" ${L} stroke-width="1.6"/>`),
    star: svg(`<path d="${STAR}" fill="#ffd66b" ${L}/>`),
    check: svg(`<circle cx="12" cy="12" r="8.6" fill="#c8eec0" ${L}/><path d="M8 12.3 L11 15.2 L16.2 9.2" fill="none" ${L} stroke-width="2.3"/>`),
    search: svg(`<circle cx="10.4" cy="10.4" r="6.4" fill="#e2f2fb" ${L} stroke-width="2.3"/><path d="M7.6 8.6 C 8.1 7.6 9 7.1 10 7" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M15.2 15.2 L20 20" fill="none" ${L} stroke-width="3.2"/>`),
    clear: svg(`<path d="M7.5 7.5 L16.5 16.5 M16.5 7.5 L7.5 16.5" fill="none" ${L} stroke-width="2.6"/>`),
    play: svg(`<path d="M8 5.5 L18.5 12 L8 18.5 Z" fill="#fffaf2" ${L}/>`),
    lantern: svg(`<path d="M12 2 V4.2 M12 19.6 V22.4" fill="none" ${L}/><ellipse cx="12" cy="11.9" rx="7.4" ry="6.2" fill="#ff9c8a" ${L}/><path d="M12 5.8 V18 M8.4 6.8 C 6.9 9.7 6.9 14.1 8.4 17 M15.6 6.8 C 17.1 9.7 17.1 14.1 15.6 17" fill="none" stroke="${O}" stroke-width="1.3"/><rect x="8.4" y="3.8" width="7.2" height="2.6" rx="1" fill="#ffd66b" ${L}/><rect x="8.4" y="17.4" width="7.2" height="2.6" rx="1" fill="#ffd66b" ${L}/>`),
    parcel: svg(`<rect x="3.5" y="7.5" width="17" height="12.5" rx="2" fill="#f3c98b"/><path d="M3.5 12 H20.5 M12 7.5 V20" stroke="#ff8fab" stroke-width="2.4"/><rect x="3.5" y="7.5" width="17" height="12.5" rx="2" fill="none" ${L}/><path d="M12 7.5 C 9.6 3.8 6.6 4.4 7.6 6.5 C 8.2 7.4 10.4 7.5 12 7.5 C 14.4 3.8 17.4 4.4 16.4 6.5 C 15.8 7.4 13.6 7.5 12 7.5 Z" fill="#ff8fab" ${L} stroke-width="1.6"/>`),
    tent: svg(`<path d="M12 2.4 V5.2" ${L}/><path d="M12.4 2.4 L16 3.6 L12.4 4.8 Z" fill="#ff8fab" ${L} stroke-width="1.4"/><path d="M12 5.2 L3.2 13 H20.8 Z" fill="#ff9c8a"/><path d="M12 5.2 L9.2 13 M12 5.2 L14.8 13" stroke="#fffaf2" stroke-width="2.2"/><path d="M12 5.2 L3.2 13 H20.8 Z" fill="none" ${L}/><rect x="4.6" y="13" width="14.8" height="7.6" fill="#fffaf2" ${L}/><path d="M9.6 20.6 L12 15.2 L14.4 20.6 Z" fill="#ffd66b" ${L} stroke-width="1.6"/>`),
    yarn: svg(`<path d="M17.8 17.2 C 20.2 18.4 21.4 20.4 20.4 22" fill="none" ${L}/><circle cx="11.6" cy="11.6" r="8.2" fill="#f6a8c8" ${L}/><path d="M5.6 8 C 9 9.6 11.6 14 12.2 19.6 M8.8 4.2 C 12.2 7 15.6 11.2 16.4 18 M15.6 4.2 C 12.6 7.6 9.6 9.6 3.8 11.2" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>`),
    fish: svg(`<path d="M17 12 L21.6 7.4 V16.6 Z" fill="#ffb36b" ${L}/><ellipse cx="10.8" cy="12" rx="8" ry="5.8" fill="#ffb36b" ${L}/><circle cx="7" cy="11" r="1.2" fill="${O}"/><path d="M11.4 9.2 C 12.6 10.8 12.6 13.2 11.4 14.8" fill="none" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>`),
    snowflake: svg(`<circle cx="12" cy="12" r="9.6" fill="#dcecf9"/><path d="M12 12 L12.00 3.40 M12.00 7.00 L10.19 4.99 M12.00 7.00 L13.81 4.99 M12 12 L19.45 7.70 M16.33 9.50 L17.16 6.93 M16.33 9.50 L18.97 10.06 M12 12 L19.45 16.30 M16.33 14.50 L18.97 13.94 M16.33 14.50 L17.16 17.07 M12 12 L12.00 20.60 M12.00 17.00 L13.81 19.01 M12.00 17.00 L10.19 19.01 M12 12 L4.55 16.30 M7.67 14.50 L6.84 17.07 M7.67 14.50 L5.03 13.94 M12 12 L4.55 7.70 M7.67 9.50 L5.03 10.06 M7.67 9.50 L6.84 6.93" fill="none" ${L} stroke-width="1.9"/>`),
    sock: svg(`<path d="M8.6 4 H15.4 V13.2 L18.6 15.4 C 20.8 16.9 19.9 20.9 16.8 20.9 C 15.8 20.9 14.9 20.5 13.9 19.8 L9.6 16.8 C 8.9 16.3 8.6 15.5 8.6 14.7 Z" fill="#b8a6ec" ${L}/><path d="M8.6 10.4 H15.4" stroke="#fffaf2" stroke-width="2.2"/><rect x="8" y="2.6" width="8" height="3.6" rx="1.2" fill="#fffaf2" ${L}/>`),
  };
  // A stat line in games.js may use one of these emoji/symbols: each is drawn as its house icon.
  // Any other emoji is dropped, so the arcade never shows one (draw a new icon here instead).
  const MAP = [["⭐", "star"], ["★", "star"], ["✨", "sparkle"], ["🏮", "lantern"], ["📦", "parcel"], ["🎪", "tent"],
    ["🧶", "yarn"], ["🐟", "fish"], ["❄️", "snowflake"], ["🧦", "sock"], ["✓", "check"]];
  const EMOJI = /(?:[\u2190-\u21ff\u2300-\u27bf\u2b00-\u2bff]|[\ud83c-\ud83e][\udc00-\udfff])\ufe0f?\s?/g;
  const stat = (html) => MAP.reduce((out, [e, n]) => out.split(e).join(`\u0000${n}\u0000`), html)
    .replace(EMOJI, "").replace(/\u0000(\w+)\u0000/g, (m, n) => I[n]);
  window.ARCADE_ICON = I; window.ARCADE_ICON_STAT = stat;
})();
