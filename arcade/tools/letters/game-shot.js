// Postcard capture helpers, run inside a game page (headless, fresh profile).
//  __PC_DISMISS()      press through any "How to play" box
//  __PC_GO(steps)      press through a game's menus: a CSS selector, "t:<regex>" (a visible button by its words),
//                      "js:<code>", or "wait:<ms>" per step
//  __PC_SCENE(opt)     keep only the scene: page backdrops, big svg/canvas/img, and opt.keep (the board); hide the rest
//                      (opt.drop: hide these too; opt.page: hide only the chrome, keep the whole page)
(function () {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
  const GO = /^(let'?s|play|start|got it|ok|okay|close|done|begin|go|dig|grow|fly|cook|bake|open|ride|ready)/i;
  window.__PC_DISMISS = async function () {
    for (let n = 0; n < 10; n++) {
      const heads = [...document.querySelectorAll("h1,h2,h3,h4,p,div,strong,b,span")].filter((e) => vis(e) && e.children.length < 3 && /^\s*(How to play|How cryptic clues work)/i.test(e.textContent) && e.textContent.length < 40);
      if (!heads.length) break;
      let box = heads[0]; for (let i = 0; i < 6 && box.parentElement; i++) { box = box.parentElement; if (box.querySelectorAll("button").length) break; }
      const bs = [...box.querySelectorAll("button, [role=button], a")].filter(vis);
      const b = bs.find((x) => GO.test(x.textContent.trim())) || bs.find((x) => /^next/i.test(x.textContent.trim())) || bs.filter((x) => x.textContent.trim().length > 1).pop() || bs.pop();
      if (!b) { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await sleep(300); break; }
      b.click(); await sleep(450);
    }
    document.querySelectorAll("dialog[open]").forEach((d) => { if (/How to play/i.test(d.textContent)) d.close(); });
    await sleep(300); return 1;
  };
  window.__PC_GO = async function (steps) {
    const log = [];
    for (const st of steps || []) {
      if (st.startsWith("js:")) { try { await (0, eval)(st.slice(3)); log.push("js ok"); } catch (e) { log.push("js err " + e.message); } await sleep(900); await window.__PC_DISMISS(); continue; }
      if (st.startsWith("wait:")) { await sleep(+st.slice(5)); continue; }
      let el = null;
      if (st.startsWith("t:")) { const re = new RegExp(st.slice(2), "i"); el = [...document.querySelectorAll("button, [role=button], a, .btn, label")].filter(vis).find((b) => re.test(b.textContent.trim())); }
      else el = [...document.querySelectorAll(st)].find(vis) || document.querySelector(st);
      log.push(st + (el ? " ok" : " MISSING"));
      if (el) { el.click(); await sleep(1000); await window.__PC_DISMISS(); }
    }
    return log.join(" | ");
  };
  const hide = (e) => e.style.setProperty("visibility", "hidden", "important"), show = (e) => e.style.setProperty("visibility", "visible", "important");
  const CHROME = /^(undo|hint|restart|reset|new|new puzzle|easy|medium|hard|tricky|expert|menu|back|help|settings|sound|music|share|skip|next|pause|clear|check|give up|show the clock|show clock|list|levels?)\b/i;
  function chrome() {
    const H = innerHeight;
    document.querySelectorAll("header, .hf, .hf-plate, nav, .pickers, .controls, .toolbar, .tools, footer.controls, .toast, .msg, [class*='toast'], .tip, #tip, .chips, .chip, .bubble, .say, .hint, #hint, .status, .stats, .hud").forEach(hide);
    document.querySelectorAll("button, [role=button], .pill, select, input, label").forEach((e) => {
      if (!vis(e)) return; const r = e.getBoundingClientRect(), t = e.textContent.trim();
      if (((r.top < 90 || r.bottom > H - 80) && r.width < 200 && r.height < 70) || CHROME.test(t)) hide(e);
    });
  }
  window.__PC_SCENE = function (opt) {
    opt = opt || {};
    if (opt.drop) document.querySelectorAll(opt.drop).forEach(hide);
    if (opt.page) { chrome(); if (opt.drop) document.querySelectorAll(opt.drop).forEach(hide); return 1; }
    const VW = innerWidth, VH = innerHeight, minA = opt.minA || 0.02, keep = opt.keep ? [...document.querySelectorAll(opt.keep)] : [];
    let kept = 0;
    const walk = (e) => {
      for (const c of e.children) {
        if (c.namespaceURI === "http://www.w3.org/2000/svg" && c.tagName.toLowerCase() !== "svg") continue;
        const t = c.tagName.toLowerCase();
        if (t === "script" || t === "style") continue;
        if (opt.drop && c.matches(opt.drop)) { hide(c); continue; }
        if (keep.indexOf(c) >= 0) { show(c); kept++; continue; }
        const r = c.getBoundingClientRect(), a = Math.max(0, Math.min(r.right, VW) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, VH) - Math.max(r.top, 0)) / (VW * VH);
        const s = getComputedStyle(c);
        if ((t === "svg" || t === "canvas" || t === "img") && a > minA && !keep.some((k) => k.contains(c) || c.contains(k))) { show(c); kept++; continue; }
        if (keep.some((k) => c.contains(k))) { (s.backgroundImage !== "none" && a > 0.25) ? show(c) : hide(c); walk(c); continue; }
        if (s.backgroundImage !== "none" && a > 0.25) show(c); else hide(c);
        if (t !== "svg") walk(c);
      }
    };
    show(document.body); walk(document.body);
    if (opt.keep) { /* the board keeps its own buttons, but not the chrome words inside it */
      keep.forEach((k) => k.querySelectorAll("button, [role=button]").forEach((e) => { if (CHROME.test(e.textContent.trim())) hide(e); }));
    }
    return kept;
  };
})();
