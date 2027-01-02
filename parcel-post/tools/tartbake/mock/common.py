import re, random
O = "#7a4e32"
HOME = "file:///C:/Users/justi/code/cozy-arcade-home"
real = open(__import__("os").path.join(__import__("os").path.dirname(__file__),"realbody.html"), encoding="utf-8").read().replace("\ufffd", "\u00d7")
HEADER = real[real.find("<header"):real.find("</header>") + 9]
SIDE = real[real.find('<div class="side">'):real.find("<main")]
SIDE = SIDE.rsplit("</div>", 1)[0] + "</div>" if False else SIDE
CTRL = real[real.find('<div class="controls"'):real.find('<footer')]
CTRL = CTRL[:CTRL.rfind("</div>") + 6]
# 5x5 mid-puzzle layout (r0,c0,h,w,num,(numr,numc),drawn_in_mid)
RECTS = [
    (0, 0, 1, 2, 2, (0, 1), True),
    (0, 2, 1, 3, 3, (0, 3), False),
    (1, 0, 2, 2, 4, (2, 1), True),
    (1, 2, 3, 2, 6, (2, 2), True),
    (1, 4, 3, 1, 3, (2, 4), True),
    (3, 0, 1, 2, 2, (3, 0), False),
    (4, 0, 1, 5, 5, (4, 2), False),
]
GX, GY, P = 17, 17, 64
def r2(x): return round(x, 2)

def page(title, orn_svg, title_color, scene, board, hint, css, solved=False, sname="Parcel Post"):
    hd = HEADER.replace("Parcel Post", title)
    hd = re.sub(r'<span class="hf-orn".*?</span>', '<span class="hf-orn" aria-hidden="true">' + orn_svg + '</span>', hd, flags=re.S)
    side = SIDE
    if solved:
        side = side.replace('<b class="hs-v">0</b>', '<b class="hs-v">7</b>').replace("0:02", "2:41")
    else:
        side = side.replace('<b class="hs-v">0</b>', '<b class="hs-v">3</b>').replace("0:02", "1:12")
    side = side.replace(' disabled=""', "")
    ctrl = CTRL.replace(' disabled=""', "")
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{HOME}/house/css/house-base.css">
<link rel="stylesheet" href="{HOME}/house/css/house-status.css">
<link rel="stylesheet" href="{HOME}/parcel-post/css/style.css">
<link rel="stylesheet" href="{HOME}/house/css/house-frame.css">
<style>
html,body{{margin:0;height:844px;overflow:hidden}}
body{{background:#999!important;background-image:none!important}}body::after,.counter{{display:none!important}}
.hf{{--hf-title:{title_color};position:relative;z-index:2}}
.hf-orn{{left:-24px!important;right:auto!important;top:-20px!important;width:38px!important;height:38px!important;animation:none!important;transform:rotate(-8deg)}}
#scene{{position:absolute;left:0;top:0;width:390px;height:844px;z-index:0}}
#app{{position:relative;z-index:2}}
#boardhost{{width:352px;height:356px;position:relative;margin-top:2px}}
#boardhost svg{{display:block}}
.hintpill{{background:#fffaf3;border:2.5px solid {O};border-radius:16px;padding:6px 14px;font:500 14px Fredoka,sans-serif;color:#7a4e32;box-shadow:0 3px 0 rgba(122,78,50,.25);text-align:center}}
.hintpill b{{font-weight:600}}
{css}
</style></head><body>
<svg id="scene" viewBox="0 0 390 844" xmlns="http://www.w3.org/2000/svg">{scene}</svg>
{hd}
<div id="app">
{side}
<div id="boardhost">{board}</div>
{ctrl}
<div class="foot"><p class="hintpill">{hint}</p></div>
</div></body></html>'''

def stake_txt(n, size=26, fill="#5a3420"):
    return f'<text x="0" y="{size*0.36:.1f}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="{size}" fill="{fill}">{n}</text>'
