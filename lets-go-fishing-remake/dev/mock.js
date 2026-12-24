// Builds the style sheet page from the real game art (js/art.js, js/scene.js).
(function () {
  const A = LGF_ART, S = LGF_SCENE, O = A.O;
  const sheet = document.getElementById("sheet");

  // a boat on the lake with a dog holding the rod; returns inline SVG
  function boatScene(dogId, pose, W, H, sy, o = {}) {
    const bx = o.bx ?? 40, bw = o.bw ?? 210, k = bw / 200, rim = sy - 14, by = rim - 22 * k;
    const ds = o.ds ?? 114, dx = bx + bw * 0.26, dy = rim - ds * 0.72;
    const px = dx + ds * 0.66, tipX = o.tipX ?? bx + bw + 40, tipY = o.tipY ?? sy - 120;
    const bobX = o.bobX ?? tipX + 70;
    let s = `<image href="${S.build(W, H, sy)}" width="${W}" height="${H}"/>`;
    s += (o.under || "");
    s += `<image href="${A.dog[dogId](pose)}" x="${dx}" y="${dy}" width="${ds}" height="${ds}"/>`;
    // rod: brown outline line with a tan core, a little reel near the handle
    const rod = `M${px - 6} ${rim + 4} L${tipX} ${tipY}`;
    s += `<path d="${rod}" stroke="${O}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="${rod}" stroke="#d9a36b" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
    // fishing line sags from the tip down to the bobber
    const ly = o.taut ? `Q${(tipX + bobX) / 2} ${tipY + 40} ${bobX} ${sy + (o.bobDip ?? 0)}` : `Q${tipX + 10} ${sy - 10} ${bobX} ${sy}`;
    s += `<path d="M${tipX} ${tipY} ${ly}" stroke="${O}" stroke-opacity=".7" stroke-width="1.3" fill="none"/>`;
    if (o.hookLine) s += `<path d="M${bobX} ${sy + 8} L${bobX} ${o.hookLine}" stroke="${O}" stroke-opacity=".5" stroke-width="1.2" fill="none"/>`;
    s += `<image href="${A.bobber()}" x="${bobX - 9}" y="${sy - 18 + (o.bobDip ?? 0)}" width="18" height="24"/>`;
    s += `<image href="${A.boat()}" x="${bx}" y="${by}" width="${bw}" height="${70 * k}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${s}${o.over || ""}</svg>`;
  }

  let h = `<h1>Let's Go Fishing! &nbsp;style sheet v2</h1>
  <p class="sub">A remake of Jaime's Unity game, in the house style: flat retro chibi, one warm-brown #7a4e32 outline, dot eyes, pink cheeks, flat fills. The fish follow Double Bubble's construction (lens body, fins tucked behind, patterns clipped inside the outline).</p>
  <h2>The boat pets <small>pick one on the dock; each has a small perk and reacts to every catch</small></h2><div class="row">`;
  for (const d of A.DOGS) {
    h += `<div class="card dog"><div class="pair"><figure><img class="ref" src="refs/${d.id}.jpg"><figcaption>the real ${d.name}</figcaption></figure>
      <figure><img class="big" src="${A.dog[d.id]("sit")}"><figcaption>${d.name} in the game</figcaption></figure></div>
      <div class="t"><b>${d.name} <span style="font-size:14px;font-weight:normal">the ${d.breed}</span></b><span class="chip" style="background:#ffe7c4">${d.perk}</span> ${d.perkText}
      <div style="display:flex;gap:4px;align-items:center;margin-top:6px"><img src="${A.dog[d.id]("happy")}" style="width:78px"><img src="${A.dog[d.id]("sad")}" style="width:78px"><span style="font-size:12px">happy (a catch)<br>sad (it got away)</span></div></div></div>`;
  }
  h += `</div><h2>The fish <small>12 to collect, lake and river species, four rarities</small></h2><div class="fishes">`;
  for (const s of A.SPECIES) {
    const r = A.RARITY[s.rarity], wide = ["pike", "sturgeon", "oarfish"].includes(s.id);
    h += `<div class="card fish${wide ? " wide" : ""}"><div class="pic"><img src="${A.fish[s.id]()}" style="width:${s.id === "oarfish" ? 360 : wide ? 300 : 190}px"></div>
      <div class="n">${s.name}</div><span class="chip" style="background:${r.col}">${s.junk ? "Junk!" : r.name}</span> <span style="font-size:12px">${s.cm[0]}-${s.cm[1]} cm</span></div>`;
  }
  h += `</div><h2>On the boat <small>the pet sits in the boat and peeks over the rim, rod propped beside it; the lake is flat bands with no outlines</small></h2><div class="boats">`;
  const poses = [["sheltie", "sit"], ["papillon", "happy"], ["shihpeke", "sit"]];
  for (const [id, p] of poses) h += `<div class="card">${boatScene(id, p, 470, 270, 175, { bx: 50, bw: 220, tipX: 330, tipY: 70, bobX: 410 })}</div>`;
  h += `</div><h2>A fishing moment at real phone size <small>375 × 812: the reel mini-game</small></h2><div class="bottom"><div class="phone" id="phone"></div><div class="notes" id="notes"></div></div>`;
  sheet.innerHTML = h;

  // ---- the phone mock: a Walleye is hooked and you are reeling ----
  const W = 375, H = 812, sy = 300;
  const fishUnder = `<g opacity=".95"><image href="${A.fish.walleye()}" x="220" y="430" width="120" height="120" transform="rotate(-14 280 490)"/></g>` +
    `<path d="M300 300 L282 474" stroke="${O}" stroke-opacity=".55" stroke-width="1.3"/>` +
    // splash marks round the bobber
    `<path d="M282 290 q-6 -10 -2 -18 M300 286 q2 -12 10 -16 M268 300 q-10 -2 -14 -8" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>` +
    `<image href="${A.fish.minnow()}" x="40" y="560" width="70" height="70" opacity=".35"/><image href="${A.fish.bluegill()}" x="300" y="640" width="60" height="60" opacity=".3" transform="scale(-1 1) translate(-660 0)"/>`;
  const sc = boatScene("sheltie", "sit", W, H, sy, { bx: 16, bw: 190, ds: 106, tipX: 238, tipY: 150, bobX: 292, taut: true, bobDip: 6, over: fishUnder });
  const top = `<div style="position:absolute;left:12px;right:12px;top:14px;display:flex;justify-content:space-between;align-items:center;font:bold 15px 'Trebuchet MS',sans-serif;color:${O}">
      <span style="background:#fffaf0;border:3px solid ${O};border-radius:14px;padding:4px 12px">Let's Go Fishing!</span>
      <span style="display:flex;gap:6px">${["7/12", "Tank", "?"].map((t) => `<span style="background:#fffaf0;border:3px solid ${O};border-radius:12px;padding:4px 9px">${t}</span>`).join("")}</span></div>`;
  // reel panel
  const zoneL = 118, zoneW = 92, fishX = 176, pct = 0.62;
  const panel = `<div style="position:absolute;left:12px;right:12px;bottom:16px;background:#fffaf0;border:3px solid ${O};border-radius:22px;padding:12px 14px 14px;font-family:'Trebuchet MS',sans-serif;color:${O};box-shadow:0 4px 0 rgba(122,78,50,.25)">
      <div style="display:flex;justify-content:space-between;align-items:center;font-weight:bold;font-size:16px"><span>Reel it in!</span><span style="font-size:13px;opacity:.85">Hold to pull right</span></div>
      <div style="position:relative;height:46px;margin:10px 0 10px;background:#cfeaf2;border:3px solid ${O};border-radius:14px;overflow:hidden">
        <div style="position:absolute;left:${zoneL}px;width:${zoneW}px;top:0;bottom:0;background:#bfe8a8;border-left:3px solid ${O};border-right:3px solid ${O}"></div>
        <img src="${A.fish.walleye()}" style="position:absolute;left:${fishX - 28}px;top:-5px;width:56px">
      </div>
      <div style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:bold"><span>Catch</span>
        <div style="flex:1;height:16px;border:3px solid ${O};border-radius:99px;background:#fff;overflow:hidden"><div style="width:${pct * 100}%;height:100%;background:#ffb0c0;border-right:3px solid ${O}"></div></div></div>
      <div style="margin-top:12px;height:58px;border:3px solid ${O};border-radius:18px;background:#ffd88a;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:19px;box-shadow:0 4px 0 ${O}">Hold to reel</div></div>`;
  const bang = `<div style="position:absolute;left:66px;top:192px;width:30px;height:30px;border:3px solid ${O};border-radius:50%;background:#fff;font:bold 20px sans-serif;color:${O};display:flex;align-items:center;justify-content:center">!</div>`;
  document.getElementById("phone").innerHTML = sc + top + panel;

  // notes + palette
  const sw = [["outline", O], ["cheeks", "#ffb0c0"], ["sky", "#dff4fb"], ["lake top", "#a9e0ec"], ["lake deep", "#5fa7c4"], ["hills", "#cfe8c6"], ["boat", "#f59f86"], ["rim", "#c98d63"], ["panel", "#fffaf0"], ["reel zone", "#bfe8a8"], ["button", "#ffd88a"], ["catch", "#ffb0c0"]];
  document.getElementById("notes").innerHTML = `<h2 style="margin-top:0">How a cast plays</h2><ol>
    <li><b>Cast:</b> hold and let go. A power meter swings, and the bobber lands near or far. Farther out, deeper water, rarer fish.</li>
    <li><b>Wait:</b> fish shadows swim up to the hook. The bobber twitches (fake nibbles), then dips under with a plop and a "!".</li>
    <li><b>Hook:</b> tap within about a second. Too early or too late and it swims off (the pet droops).</li>
    <li><b>Reel:</b> the fish darts left and right along the bar, with the original game's rhythm of struggle, rest, struggle. Hold to push the green zone right; let go and it drifts back. Keep the fish in the green to fill the pink Catch bar. If it empties, the fish gets away. Rarer fish dart faster.</li>
    <li><b>Caught!</b> A card with its name, size in cm, rarity, and "New!" the first time. It joins your <b>fish tank</b>, where everything you've caught swims around, and the <b>Fishdex</b> (silhouettes for the ones still to find, your biggest of each).</li></ol>
    <p>Desktop: Space or mouse button. Phone: hold the big button or anywhere on the lake. Soft Web Audio sounds (plop, reel clicks, splash, a little jingle, a happy "yip"), with a mute button. Progress saves on the device.</p>
    <h2>Palette</h2><div class="sw">${sw.map(([n, c]) => `<div><i style="background:${c}"></i>${n}<br>${c}</div>`).join("")}</div>
    <h2>New in v2</h2><ul><li><b>Dogs redrawn</b> from Jaime's photos as soft single-silhouette chibis (like the clown bear): rounded fur tufts, no spikes. Names first, breed underneath.</li>
    <li><b>In the boat</b> the dog just sits and peeks over the rim; the paws on the side are gone, and the dogs are a bit bigger.</li>
    <li><b>Walleye</b> has the same dot eye as every fish, a touch bigger. <b>Lake Sturgeon</b>'s diamond plates sit inside his outline. <b>Old Boot</b>'s weed grows out of the opening.</li></ul>`;
})();
