from shot import *
from PIL import Image, ImageDraw, ImageFont
import sys
B = "file:///C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/mock-parcel/"
names = ("start_a", "start_b", "start_c", "mid", "solved")
shoot([(B + f"t2_{n}.html", f"t2_{n}.png", None) for n in names])
H = int(open("t2_H.txt").read())
shoot([(B + "t2_plates.html", "t2_plates.png", None)], h=H)
shoot([(B + "t2_strip.html", "t2_strip.png", None)], w=2100, h=280, dsf=1)
def font(sz):
    for f in ("C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/arial.ttf"):
        try: return ImageFont.truetype(f, sz)
        except Exception: pass
    return ImageFont.load_default()
ims = [Image.open(f"t2_{n}.png") for n in names]
pl = Image.open("t2_plates.png"); st = Image.open("t2_strip.png")
W = 5 * 780 + 6 * 40
sheet = Image.new("RGB", (W, 40 + 70 + 1688 + 40 + st.size[1] + 80), "#d9d2c7")
d = ImageDraw.Draw(sheet)
labels = ["(a) vanilla-speck grid", "(b) raspberry dashed grid", "(c) soft dotted grid", "mid-puzzle", "solved"]
x = 40
for im, lb in zip(ims, labels):
    d.text((x, 40), lb, fill="#5a3420", font=font(40)); sheet.paste(im, (x, 110)); x += 820
y = 110 + 1688 + 30
sheet.paste(st, (40, y))
sheet.save("t2_sheet.png")
# plates separately (own file) then composite in a second sheet area
big = Image.new("RGB", (W, sheet.size[1] + pl.size[1] + 60), "#d9d2c7")
big.paste(sheet, (0, 0)); big.paste(pl, (40, sheet.size[1] + 30))
d2 = ImageDraw.Draw(big); d2.text((860, sheet.size[1] + 30), "plates win frame", fill="#5a3420", font=font(40))
big.save("t2_all.png"); print(big.size, pl.size)
