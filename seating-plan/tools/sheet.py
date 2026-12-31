import sys
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]
caps = [("A  Sage room, rose rug", "sage panelling, cream porthole door,\nstill life, rose swag curtains"),
        ("B  Butter room, terracotta rug", "teal panelling, glass-pane door, oval\nlandscape, sage drapes, window box"),
        ("C  Blush room, sage rug", "sage panelling, arched door with a wreath,\nrose bouquet, sage swag curtains")]
ims = [Image.open(f"shots/m{k}.png").convert("RGB") for k in "ABC"]
w, h = ims[0].size; pad = 40; top = 170
S = Image.new("RGB", (pad + 3 * (w + pad), top + h + pad), "#efe6d2")
d = ImageDraw.Draw(S)
f1 = ImageFont.truetype("C:/Windows/Fonts/seguisb.ttf", 46); f2 = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 24)
for i, im in enumerate(ims):
    x = pad + i * (w + pad)
    d.text((x, 30), caps[i][0], font=f1, fill="#7a4e32"); d.multiline_text((x, 92), caps[i][1], font=f2, fill="#7a4e32", spacing=4)
    d.rounded_rectangle((x - 4, top - 4, x + w + 4, top + h + 4), 26, outline="#7a4e32", width=4)
    S.paste(im, (x, top))
S.save(out)
