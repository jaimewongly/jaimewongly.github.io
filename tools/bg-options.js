// Background options for Noon & Moon (mock-ups only; the live game doesn't load this yet).
// BG.css(n) returns CSS that replaces the round-blob clouds with option n (1..4).
window.BG = (() => {
  const svg = (w, h, body) =>
    `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' width='${w}' height='${h}'>${body}</svg>`)}")`;

  // Flat cartoon clouds: a flat bottom and a lumpy top, all one smooth outline.
  const CLOUD_A = "M22 82 C8 82 6 66 21 62 C17 47 36 38 51 45 C57 26 86 19 101 36 C109 23 133 23 141 39 C153 31 175 37 173 53 C190 51 204 65 197 76 C203 80 199 82 192 82 Z";
  const CLOUD_B = "M17 62 C5 62 5 49 17 47 C17 33 34 29 45 36 C53 21 78 21 85 36 C96 31 114 37 112 49 C124 49 131 59 123 62 Z";
  const CLOUD_C = "M14 50 C4 50 5 39 15 38 C17 28 31 26 38 32 C46 20 66 21 70 33 C80 30 92 36 89 44 C97 45 98 50 92 50 Z";
  const cloud = (d, w, h, fill = "#ffffff", op = 0.62) => svg(w, h, `<path d='${d}' fill='${fill}' fill-opacity='${op}'/>`);
  const cA = cloud(CLOUD_A, 210, 88), cB = cloud(CLOUD_B, 136, 66), cC = cloud(CLOUD_C, 102, 54);

  // Faint stars: four-point sparkles and dots on a repeating tile.
  const spark = (x, y, r, op) =>
    `<path transform='translate(${x} ${y}) scale(${r / 6})' d='M0 -6 Q0.9 -0.9 6 0 Q0.9 0.9 0 6 Q-0.9 0.9 -6 0 Q-0.9 -0.9 0 -6Z' fill='#fff' fill-opacity='${op}'/>`;
  const dot = (x, y, r, op) => `<circle cx='${x}' cy='${y}' r='${r}' fill='#fff' fill-opacity='${op}'/>`;
  const starTile = svg(420, 420, [
    spark(48, 60, 8.5, 1), spark(300, 38, 6.5, .95), spark(210, 170, 10, 1), spark(382, 236, 7.5, .95),
    spark(96, 300, 7, .95), spark(270, 352, 8.5, 1),
    dot(150, 34, 2.4, 1), dot(360, 120, 2, .95), dot(30, 180, 2.2, 1), dot(132, 222, 1.8, .95),
    dot(330, 300, 2.4, 1), dot(190, 400, 2, .95), dot(18, 396, 1.8, .9), dot(250, 96, 1.7, .9),
  ].join(""));

  // Option 4: soft flat horizon bands, a sun peeking up and a faint crescent moon.
  const backBand = svg(1600, 220, `<path d='M0 70 C200 30 380 40 560 66 C760 96 960 34 1180 48 C1340 58 1480 86 1600 60 V220 H0 Z' fill='#f6e0ea'/>`);
  const frontBand = svg(1600, 220, `<path d='M0 140 C240 104 460 118 700 140 C920 160 1120 112 1360 122 C1460 126 1540 140 1600 136 V220 H0 Z' fill='#fde6d6'/>`);
  const sunUp = svg(240, 120, `<circle cx='120' cy='120' r='92' fill='#ffe6a3' fill-opacity='.85'/>`);
  const moonFaint = svg(80, 80, `<path d='M52 10 A32 32 0 1 0 70 60 A25 25 0 1 1 52 10 Z' fill='#ffffff' fill-opacity='.7'/>`);

  const SKY = "linear-gradient(180deg, #d9ecff 0%, #ece6ff 48%, #ffeadf 100%)";
  const base = `body { background: ${SKY} !important; }
    body::before { content: ""; position: fixed; inset: 0; pointer-events: none; z-index: 0; }
    #app { position: relative; z-index: 1; }`;

  const opts = {
    1: `body::before {
          background-image: ${cA}, ${cB}, ${cA}, ${cC}, ${cB};
          background-repeat: no-repeat;
          background-size: 230px auto, 150px auto, 260px auto, 110px auto, 140px auto;
          background-position: 4% 9%, 93% 20%, 97% 84%, 10% 62%, 3% 93%; }`,
    2: `body::before {
          background-image: ${starTile};
          background-size: 420px 420px;
          -webkit-mask-image: linear-gradient(180deg, #000 0%, rgba(0,0,0,.7) 55%, transparent 92%);
                  mask-image: linear-gradient(180deg, #000 0%, rgba(0,0,0,.7) 55%, transparent 92%); }`,
    3: `body::before {
          background-image: ${cA}, ${cB}, ${cC};
          background-repeat: no-repeat;
          background-size: 250px auto, 160px auto, 110px auto;
          background-position: 3% 88%, 96% 80%, 92% 96%; }
        body::after { content: ""; position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background-image: ${starTile}; background-size: 420px 420px;
          -webkit-mask-image: linear-gradient(180deg, #000 0%, rgba(0,0,0,.6) 30%, transparent 55%);
                  mask-image: linear-gradient(180deg, #000 0%, rgba(0,0,0,.6) 30%, transparent 55%); }`,
    4: `body::before {
          background-image: ${moonFaint}, ${starTile};
          background-repeat: no-repeat, repeat;
          background-size: 60px 60px, 420px 420px;
          background-position: 7% 8%, 0 0;
          -webkit-mask-image: linear-gradient(180deg, #000 0%, rgba(0,0,0,.5) 28%, transparent 45%);
                  mask-image: linear-gradient(180deg, #000 0%, rgba(0,0,0,.5) 28%, transparent 45%); }
        body::after { content: ""; position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background-image: ${frontBand}, ${sunUp}, ${backBand};
          background-repeat: no-repeat;
          background-size: 100% 170px, 200px 100px, 100% 170px;
          background-position: 0 100%, 86% calc(100% - 70px), 0 100%; }`,
  };
  return { css: n => base + opts[n], cloud: { cA, cB, cC } };
})();
