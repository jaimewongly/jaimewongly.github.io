// Stuffy Sort secret lab: open the game with ?lab to hear every sound, try each win animation on the
// current puzzle, and see every rule chip. Picks are kept on this device, so the game then wins with them.
(function () {
  "use strict";
  const S = window.__STUFFY, SND = window.STUFFY_SOUND;
  if (!S) return;
  const css = document.createElement("style");
  css.textContent = `
#lab { position: fixed; left: 50%; bottom: 0; transform: translateX(-50%); z-index: 70; width: min(560px, 100vw); max-height: 62vh; box-sizing: border-box;
  display: flex; flex-direction: column; background: #fffaf3; color: #7a4e32; border: 3px solid #7a4e32; border-bottom: 0; border-radius: 22px 22px 0 0;
  box-shadow: 0 -4px 0 #dfd2b6; font-family: Fredoka, "Trebuchet MS", sans-serif; }
#lab[hidden] { display: none; }
#lab header { display: flex; align-items: center; gap: 8px; padding: 10px 12px 6px; }
#lab h2 { margin: 0; font-size: 19px; font-weight: 600; color: #c97a3a; flex: 1; }
#lab .ltabs { display: flex; gap: 5px; padding: 0 12px 8px; flex-wrap: wrap; }
#lab .ltabs button, #lab .x, #labOpen { height: 32px; padding: 0 10px; border-radius: 11px; background: #fffaf3; border: 2.5px solid #7a4e32; box-shadow: 0 3px 0 #dfd2b6; font: 600 14px Fredoka, sans-serif; color: #7a4e32; cursor: pointer; }
#lab .ltabs button[aria-pressed="true"] { background: #f9d9a8; box-shadow: 0 3px 0 #d9a066; }
#lab .body { overflow: auto; padding: 2px 12px 16px; }
#lab .item { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; margin: 0 0 8px; padding: 8px 10px; box-sizing: border-box;
  background: #fffaf3; border: 2.5px solid #7a4e32; border-radius: 14px; box-shadow: 0 3px 0 #dfd2b6; font: 500 14px/1.3 Fredoka, sans-serif; color: #7a4e32; cursor: pointer; }
#lab .item b { font-weight: 600; font-size: 15px; display: block; }
#lab .item .k { flex: none; width: 26px; height: 26px; border-radius: 50%; background: #f3e3cf; display: grid; place-items: center; font-weight: 600; }
#lab .item.on { background: #e6f6dc; box-shadow: 0 0 0 3px #bfe6a8; }
#lab .item.on .k { background: #9bd583; color: #3d6b33; }
#lab p.tip { margin: 0 0 10px; font-size: 14px; }
#lab .leg { display: grid; grid-template-columns: auto 1fr; gap: 8px 10px; align-items: center; font-size: 14px; margin-bottom: 12px; }
#lab .leg .chip { cursor: default; justify-self: start; }
#lab h3 { margin: 8px 0 6px; font-size: 15px; font-weight: 600; }
#labOpen { position: fixed; right: 12px; bottom: 74px; z-index: 69; background: #f9d9a8; }
`;
  document.head.appendChild(css);

  const box = document.createElement("div"); box.id = "lab";
  box.innerHTML = `<header><h2>Secret lab</h2><button class="x" id="labWin" style="background:#9bd583;box-shadow:0 3px 0 #7cc46a;color:#3d6b33">Play the win</button><button class="x" id="labHide">Hide</button></header>
    <div class="ltabs" role="group"><button data-t="win" aria-pressed="true">Win sounds</button><button data-t="fx">Win animations</button><button data-t="snd">Other sounds</button><button data-t="chips">Rule chips</button></div>
    <div class="body" id="labBody"></div>`;
  document.body.appendChild(box);
  const open = document.createElement("button"); open.id = "labOpen"; open.textContent = "Lab"; open.hidden = true; document.body.appendChild(open);
  const body = box.querySelector("#labBody");
  const hide = (h) => { box.hidden = h; open.hidden = !h; };
  box.querySelector("#labHide").onclick = () => hide(true);
  box.querySelector("#labWin").onclick = () => { hide(true); const was = SND.on; SND.on = true; S.demoWin(S.save.winFx || "wave"); setTimeout(() => { SND.on = was; }, 6000); };
  open.onclick = () => hide(false);

  const keep = () => S.persist();
  const item = (k, i, name, note, on) => `<button class="item${on ? " on" : ""}" data-k="${k}"><span class="k">${i}</span><span><b>${name}</b>${note}</span></button>`;
  const VIEWS = {
    win() {
      const W = SND.WINS;
      body.innerHTML = `<p class="tip">Tap one to hear it. The one you tapped last (green) is the one the game plays when you win.</p>` +
        Object.keys(W).map((k, i) => item(k, i + 1, W[k].name, W[k].note, SND.win === k)).join("");
      body.querySelectorAll(".item").forEach((b) => b.onclick = () => {
        SND.win = b.dataset.k; S.save.winSound = b.dataset.k; keep();
        const was = SND.on; SND.on = true; SND.play("win"); SND.on = was;
        VIEWS.win();
      });
    },
    fx() {
      const F = S.WIN_FX, cur = S.save.winFx || "wave";
      body.innerHTML = `<p class="tip">Tap one to watch it on this puzzle (it fills in the answer, but doesn't count as solved). Tap <b>Lab</b> to come back.</p>` +
        Object.keys(F).map((k, i) => item(k, String.fromCharCode(65 + i), F[k].name, F[k].note, cur === k)).join("");
      body.querySelectorAll(".item").forEach((b) => b.onclick = () => { hide(true); S.demoWin(b.dataset.k); keep(); setTimeout(VIEWS.fx, 50); });
    },
    snd() {
      const list = [["pick", "Pick up", "a little felt fwip and a soft note"], ["seat", "Sit on a shelf", "a wooden bump; the note climbs with the shelf"], ["bin", "Back to the toy bin", "a low bump"],
        ["oops", "A rule is broken", "two soft notes falling, never a buzz"], ["hint", "Hint", "a small chime"], ["tap", "Any other button", "a muffled wooden knock"]];
      body.innerHTML = `<p class="tip">Tap to hear each everyday sound.</p>` + list.map(([k, n, d], i) => item(k, i + 1, n, d, false)).join("");
      body.querySelectorAll(".item").forEach((b, i) => b.onclick = () => { const was = SND.on; SND.on = true; SND.play(b.dataset.k, i % 4); SND.on = was; });
    },
    chips() {
      const c = (r) => `<span class="chip">${S.chipInner(r)}</span>`;
      const row = (r, w) => `${c(r)}<span>${w}</span>`;
      body.innerHTML = `<p class="tip">Every rule a shelf can have. These are all of them, so there are no other sorts you haven't seen.</p>
        <h3>Kinds of rule</h3><div class="leg">
        ${row({ t: "only", chips: [{ k: "fam", v: "cat" }] }, "<b>Only</b> these may sit here (cats only)")}
        ${row({ t: "only", chips: [{ k: "fam", v: "rodent" }, { k: "fam", v: "cat" }] }, "<b>Only</b> one of these (rodents or cats only)")}
        ${row({ t: "no", chip: { k: "tie", v: "blue" } }, "<b>None</b> of these (no blue bow ties)")}
        ${row({ t: "exactly", n: 2, chip: { k: "fam", v: "bear" } }, "<b>Exactly</b> this many (exactly 2 bears)")}
        ${row({ t: "atleast", n: 3, chip: { k: "whisk" } }, "<b>At least</b> this many (3 or more with whiskers)")}
        </div><h3>What the pictures mean</h3><div class="leg">
        ${["red", "blue", "yellow", "green"].map((v) => row({ t: "only", chips: [{ k: "tie", v }] }, `a <b>${v}</b> bow tie`)).join("")}
        ${row({ t: "only", chips: [{ k: "ears", v: "round" }] }, "<b>round ears</b> (bears, Capy, Mabel, Cheese, Lion)")}
        ${row({ t: "only", chips: [{ k: "ears", v: "pointy" }] }, "<b>pointy ears</b> (Skunky, Hazel, Pepper, Mochi, Luigi)")}
        ${row({ t: "only", chips: [{ k: "whisk" }] }, "<b>whiskers</b> (everyone but the bears and Capy)")}
        ${row({ t: "only", chips: [{ k: "fam", v: "bear" }] }, "a <b>bear</b> (Baba, Jingles, Snowball, Leelee)")}
        ${row({ t: "only", chips: [{ k: "fam", v: "rodent" }] }, "a <b>rodent</b> (Capy, Mabel, Hazel, Cheese)")}
        ${row({ t: "only", chips: [{ k: "fam", v: "cat" }] }, "a <b>cat</b> (Mochi, Luigi, Lion)")}
        </div><p class="tip">Tumble never shows up with an ear rule, and Daisy never shows up with an ear rule or a rodent rule.</p>`;
    },
  };
  box.querySelectorAll(".ltabs button").forEach((b) => b.onclick = () => {
    box.querySelectorAll(".ltabs button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); VIEWS[b.dataset.t]();
  });
  VIEWS.win();
  const how = document.getElementById("how"); if (how && how.open) how.close();
})();
