import sheet9 as S9
from sheet7 import shoot
D = S9.D.replace("r9/", "cen/")
FR = S9.FRUITS
s = ""
for i, k in enumerate(FR):
    x, y = 10 + (i % 4) * 360, 10 + (i // 4) * 370
    s += f'<svg x="{x}" y="{y}" width="350" height="354" viewBox="0 0 352 356">{S9.board9(k, S9.finale9(k, False))}</svg>'
W, H = 1450, 750
html = f'<!DOCTYPE html><html><head><meta charset="utf-8">{S9.FONT}</head><body style="margin:0"><svg width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg"><rect width="{W}" height="{H}" fill="#e9dfd0"/>{S9.all_defs()}{s}</svg></body></html>'
open(D + "bare.html", "w", encoding="utf-8").write(html)
shoot([("file:///" + D + "bare.html", D + "bare.png")], W, H, 1)
print("ok")
