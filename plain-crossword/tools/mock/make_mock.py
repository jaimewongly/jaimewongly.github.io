"""Builds the Phase 2 style mock (three phone screens + name ideas) as one HTML page; render it with a headless browser."""
import base64, json
from pathlib import Path
HERE = Path(__file__).parent
FR = Path(r"C:/Users/justi/code/arcade/img/friends")
img = lambda f: "data:image/png;base64," + base64.b64encode((FR / f).read_bytes()).decode()
G = json.loads((HERE.parent / "grids.json").read_text())["p5"]
O = "#7a4e32"
FILLED = {(0, 0), (0, 1), (0, 2), (0, 3), (0, 4), (1, 0), (2, 0), (0, 6), (0, 7), (0, 8), (2, 4), (2, 5), (2, 6), (2, 7), (2, 8), (1, 2), (2, 2), (3, 2), (4, 0), (4, 1)}
CUR_WORD = [(4, 5), (4, 6), (4, 7), (4, 8)]
TYPED = {(4, 5): "S", (4, 6): "E"}
CUR = (4, 7)

THEMES = [
  dict(key="A", title="Bookshop Nook", host="Luigi, the tuxedo cat", file="yarn-paws.png", name="Word Nook", tag="cosy everyday crosswords",
       blurb="A quiet corner of a little bookshop: shelves of spines, a reading lamp, paper-cream squares.",
       bg="#f6ecda", title_c="#3f7f7b", block="#3f6f6c", word="#f8dd93", cur="#9fd0c8", plate="#fffaf0", shadow="#e2cfae", accent="#f2c66d",
       pattern="books", orn="book"),
  dict(key="B", title="Corner Diner", host="Pepper, the red panda", file="cozy-kitchen.png", name="Comfy Clues", tag="everyday words, no trivia",
       blurb="A sunny little diner: mint walls, a checked floor, the crossword on the menu card. Pepper brings the explanations.",
       bg="#e3f2ea", title_c="#d0644f", block="#d77a64", word="#ffe2a6", cur="#ffc2a8", plate="#fffaf3", shadow="#c8e0d2", accent="#ffd88a",
       pattern="diner", orn="pancakes"),
  dict(key="C", title="Potting Shed", host="Hazel, the squirrel", file="tile-garden.png", name="Snug Squares", tag="a crossword with no trivia",
       blurb="A garden shed on a sunny afternoon: fence planks, seed packets, soil-brown squares between the letters.",
       bg="#eaf4dd", title_c="#5d8f45", block="#8a6a4a", word="#fbe7a1", cur="#bfe3a4", plate="#fffdf5", shadow="#d4e2bf", accent="#f7d36b",
       pattern="shed", orn="sprout"),
]

def ornament(kind):
    if kind == "book":
        return f'<svg viewBox="0 0 40 40"><g transform="rotate(-12 20 20)"><path d="M6 12 Q13 9 20 13 Q27 9 34 12 V30 Q27 27 20 31 Q13 27 6 30 Z" fill="#fffaf0" stroke="{O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 13 V31" stroke="{O}" stroke-width="2.2"/><path d="M9 17 Q13 15.5 17 17 M9 21 Q13 19.5 17 21 M23 17 Q27 15.5 31 17" stroke="#c9a98a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M28 9 V18 L30.5 16 L33 18 V10" fill="#e0715c" stroke="{O}" stroke-width="1.8" stroke-linejoin="round"/></g></svg>'
    if kind == "pancakes":
        return f'<svg viewBox="0 0 40 40"><ellipse cx="20" cy="30" rx="15" ry="4.5" fill="#fffaf3" stroke="{O}" stroke-width="2.2"/><rect x="8" y="22" width="24" height="6" rx="3" fill="#f3c27a" stroke="{O}" stroke-width="2.2"/><rect x="8" y="16" width="24" height="6" rx="3" fill="#f3c27a" stroke="{O}" stroke-width="2.2"/><rect x="9" y="10" width="22" height="6" rx="3" fill="#f3c27a" stroke="{O}" stroke-width="2.2"/><rect x="16" y="6" width="8" height="5" rx="1.5" fill="#fff1a8" stroke="{O}" stroke-width="2"/></svg>'
    return f'<svg viewBox="0 0 40 40"><path d="M11 22 H29 L27 35 H13 Z" fill="#e39a6a" stroke="{O}" stroke-width="2.4" stroke-linejoin="round"/><rect x="9" y="19" width="22" height="5" rx="2" fill="#eeac7c" stroke="{O}" stroke-width="2.2"/><path d="M20 19 V11" stroke="{O}" stroke-width="2.4" stroke-linecap="round"/><path d="M20 13 Q13 12 12 6 Q19 6 20 13 Z M20 12 Q26 9 29 4 Q22 3 20 12 Z" fill="#8fcf6e" stroke="{O}" stroke-width="2" stroke-linejoin="round"/></svg>'

def pattern(t):
    if t["pattern"] == "books":
        cols = ["#3f7f7b", "#f2c66d", "#e0715c", "#8fb9a8", "#c9a98a", "#f6ecda"]
        spines = "".join(f'<rect x="{x}" y="{8 + (x * 7) % 14}" width="{12 + (x * 3) % 9}" height="{56 - (x * 7) % 14}" rx="2" fill="{cols[i % len(cols)]}" stroke="{O}" stroke-width="2"/>' for i, x in enumerate(range(4, 392, 24)))
        shelf = f'<svg class="pat" viewBox="0 0 390 72" style="bottom:0"><rect x="0" y="62" width="390" height="10" fill="#c99560" stroke="{O}" stroke-width="2"/>{spines}</svg>'
        return shelf
    if t["pattern"] == "diner":
        sq = "".join(f'<rect x="{c * 26}" y="{r * 26}" width="26" height="26" fill="{"#fffaf3" if (r + c) % 2 else "#cde7da"}"/>' for r in range(3) for c in range(16))
        return f'<svg class="pat" viewBox="0 0 390 78" style="bottom:0">{sq}<path d="M0 0 H390" stroke="{O}" stroke-width="3"/></svg><div class="stripe"></div>'
    planks = "".join(f'<rect x="{x}" y="{10 if i % 2 else 4}" width="34" height="80" rx="3" fill="#e8c99a" stroke="{O}" stroke-width="2"/>' for i, x in enumerate(range(-6, 400, 38)))
    leaves = "".join(f'<path d="M{x} 30 q8 -14 18 -6 q-6 12 -18 6 Z" fill="#9bd583" stroke="{O}" stroke-width="1.8"/>' for x in (30, 150, 290))
    return f'<svg class="pat" viewBox="0 0 390 90" style="bottom:0"><rect x="0" y="46" width="390" height="8" fill="#d9b48c" stroke="{O}" stroke-width="2"/>{planks}{leaves}</svg>'

def board(t):
    cells = []
    for r, row in enumerate(G):
        for c, ch in enumerate(row):
            if ch == "#": cells.append(f'<i style="background:{t["block"]}"></i>'); continue
            bg = "#fffdf8"
            if (r, c) in CUR_WORD: bg = t["word"]
            if (r, c) == CUR: bg = t["cur"]
            letter = ch if (r, c) in FILLED else TYPED.get((r, c), "")
            cells.append(f'<i style="background:{bg}" class="{"cur" if (r, c) == CUR else ""}">{letter}</i>')
    return f'<div class="board">{"".join(cells)}</div>'

def phone(t):
    return f'''<div class="col"><div class="label"><b>{t["key"]} · {t["title"]}</b><span>host: {t["host"]}</span><p>{t["blurb"]}</p>
      <div class="sw">{"".join(f'<i style="background:{c}"></i>' for c in (t["title_c"], t["block"], t["word"], t["cur"], t["accent"], t["bg"]))}</div></div>
    <div class="phone" style="background:{t["bg"]}">{pattern(t)}
      <div class="hf"><span class="hb">&#8249;</span><div class="plate" style="background:{t["plate"]};box-shadow:0 4px 0 {t["shadow"]}"><span class="orn">{ornament(t["orn"])}</span><b style="color:{t["title_c"]}">{t["name"]}</b><small>{t["tag"]}</small></div><span class="hb">&#9881;</span></div>
      <div class="clue"><span class="nav">&#8249;</span><div style="background:{t["plate"]}"><b>9 Across</b> Whiskery swimmer that sunbathes on the rocks (4)</div><span class="nav">&#8250;</span></div>
      {board(t)}
      <div class="tools"><span>Check</span><span>Reveal</span><span>Hint</span><span style="background:{t["accent"]}">Explain</span></div>
      <div class="host"><img src="{img(t["file"])}"><div class="bubble" style="background:{t["plate"]}"><small>Explain · 7 Across</small><b>ROCKS</b> A boat rocks gently on the waves, and sailors steer clear of rocks under the water. One word, two meanings!</div></div>
    </div></div>'''

NAMES = [("Word Nook", "a snug corner for words; pairs with the bookshop"),
         ("Comfy Clues", "says exactly what it is: easy-going clues"),
         ("Snug Squares", "the grid as a cosy little place"),
         ("Plain Sailing", "an old phrase for 'easy going', and a nod to 'plain' words")]
html = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@600;700;800&display=swap" rel="stylesheet"><style>
body{{margin:0;background:#fffaf2;font-family:Nunito,sans-serif;color:{O};width:1340px;padding:22px 26px 26px;box-sizing:border-box}}
h1{{font-family:Fredoka;font-weight:600;margin:0 0 2px;font-size:28px}} .sub{{margin:0 0 16px;font-size:15px}}
.row{{display:flex;gap:28px;align-items:flex-start}} .col{{width:410px}}
.label b{{font-family:Fredoka;font-size:21px;display:block}} .label span{{font-weight:800;font-size:14px}} .label p{{margin:4px 0 6px;font-size:13.5px;line-height:1.35;min-height:38px}}
.sw{{display:flex;gap:5px;margin-bottom:10px}} .sw i{{width:26px;height:16px;border:2px solid {O};border-radius:5px}}
.phone{{position:relative;width:390px;height:790px;border:4px solid {O};border-radius:34px;overflow:hidden;padding:14px 12px 0;box-sizing:border-box}}
.pat{{position:absolute;left:0;width:100%;height:auto;z-index:0}} .stripe{{position:absolute;left:0;right:0;top:118px;height:10px;background:#f6b7a3;opacity:.0}}
.phone>*:not(.pat){{position:relative;z-index:1}}
.hf{{display:flex;align-items:center;justify-content:space-between;margin-top:8px}}
.hb{{width:40px;height:40px;border:3px solid {O};border-radius:13px;background:#fffaf3;display:grid;place-items:center;font-size:24px;font-weight:800;box-shadow:0 3px 0 rgba(0,0,0,.08)}}
.plate{{position:relative;border:3px solid {O};border-radius:16px;padding:4px 16px 6px;text-align:center;min-width:190px}}
.plate b{{font-family:Fredoka;font-weight:600;font-size:25px;display:block;line-height:1.1}} .plate small{{font-size:12px;font-weight:700}}
.orn{{position:absolute;left:-18px;top:-18px;width:36px;height:36px}} .orn svg{{width:100%;height:100%}}
.clue{{display:grid;grid-template-columns:34px 1fr 34px;gap:5px;margin:14px 0 8px}} .clue>div{{border:2.5px solid {O};border-radius:13px;padding:7px 10px;font-weight:700;font-size:14.5px;line-height:1.3}}
.nav{{border:2.5px solid {O};border-radius:12px;background:#fffaf3;display:grid;place-items:center;font-size:22px;font-weight:800}}
.board{{display:grid;grid-template-columns:repeat(9,38px);width:max-content;margin:0 auto;border:3px solid {O};border-radius:9px;overflow:hidden;background:{O}}}
.board i{{width:38px;height:38px;box-shadow:inset 0 0 0 .75px rgba(122,78,50,.55);font-style:normal;display:grid;place-items:center;font-family:Fredoka;font-weight:600;font-size:21px}}
.board i.cur{{box-shadow:inset 0 0 0 3px {O},inset 0 0 0 5px #fffdf8}}
.tools{{display:flex;gap:6px;justify-content:center;margin:10px 0}} .tools span{{border:2.5px solid {O};border-radius:13px;background:#fffaf3;padding:7px 12px;font-weight:800;font-size:14px}}
.host{{display:flex;align-items:flex-end;gap:8px;margin-top:2px}} .host img{{width:100px;flex:none}}
.bubble{{border:2.5px solid {O};border-radius:16px 16px 16px 4px;padding:8px 10px;font-size:13px;line-height:1.35;font-weight:700;margin-bottom:24px}} .bubble b{{display:block;font-family:Fredoka;font-size:16px}} .bubble small{{display:block;font-size:11px;font-weight:800;opacity:.7}}
.names{{margin-top:20px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px}} .names div{{border:2.5px solid {O};border-radius:14px;padding:8px 12px;background:#fff}}
.names b{{font-family:Fredoka;font-weight:600;font-size:20px;display:block}} .names span{{font-size:13.5px}}
</style></head><body><h1>The no-trivia crossword: three looks to choose from</h1>
<p class="sub">Phone view. Same layout as Teacup Cryptics. Each look has its own cosy setting and a cast friend who explains the answers. The placeholder build is playable now; nothing here is built yet.</p>
<div class="row">{"".join(phone(t) for t in THEMES)}</div>
<div class="names">{"".join(f'<div><b>{n}</b><span>{d}</span></div>' for n, d in NAMES)}</div>
</body></html>'''
(HERE / "crossword-mock.html").write_text(html, encoding="utf-8")
print("ok")
