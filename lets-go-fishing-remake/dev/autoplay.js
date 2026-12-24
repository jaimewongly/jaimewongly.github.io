// Test helpers, injected from the console: plays casts automatically.
window.__a = document.getElementById("act"); window.__o = { bubbles: true, pointerId: 1, isPrimary: true };
window.sl = (ms) => new Promise((r) => setTimeout(r, ms));
window.dn = () => __a.dispatchEvent(new PointerEvent("pointerdown", __o));
window.up = () => __a.dispatchEvent(new PointerEvent("pointerup", __o));
window.until = async (st, ms = 9000) => { const t = performance.now(); while (LGF.state !== st && performance.now() - t < ms) await sl(20); return LGF.state; };
window.autoReel = (skill = 0.45) => { clearInterval(window.__auto); window.__auto = setInterval(() => {
  if (LGF.state !== "reel") { clearInterval(window.__auto); if (window.__h) { window.__h = 0; up(); } return; }
  const R = LGF.reel, want = R.p > R.z + R.zw * skill;
  if (want && !window.__h) { window.__h = 1; dn(); } else if (!want && window.__h) { window.__h = 0; up(); } }, 30); };
// one full cast; stopAt = "wait" | "bite" | "reel" | "result" freezes the game there for a screenshot
window.playOnce = async (hold = 700, stopAt) => {
  LGF.freeze(false); document.querySelectorAll(".overlay").forEach((o) => (o.hidden = true));
  await until("idle", 5000); dn(); await sl(hold); up();
  await until("wait"); if (stopAt === "wait") { await sl(1500); LGF.freeze(true); return LGF.state; }
  await until("bite"); if (stopAt === "bite") { await sl(60); LGF.freeze(true); return "bite"; }
  await sl(120); dn(); up(); autoReel();
  if (stopAt === "reel") { await sl(1600); LGF.freeze(true); return LGF.state; }
  const t = performance.now(); while (LGF.state === "reel" && performance.now() - t < 20000) await sl(50);
  if (stopAt === "result") await sl(900);
  return [LGF.state, LGF.wait.fish.sp.id];
};
"autoplay ready";
