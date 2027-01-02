from shot import *
from PIL import Image
import sys
B="file:///C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/mock-parcel/"
shoot([(B+f"tart_{n}.html", f"tart_{n}.png", None) for n in ("start","mid","solved")])
shoot([(B+"tart_plates.html","tart_plates.png",None)], h=330)
ims=[Image.open(f"tart_{n}.png") for n in ("start","mid","solved")]
pl=Image.open("tart_plates.png")
W=3*780+2*40+80+780+40+40
bg=Image.new("RGB",(3*780+3*40+780+40+40-0, 1688+80),"#d9d2c7")
x=40
for im in ims: bg.paste(im,(x,40)); x+=820
bg.paste(pl,(x,40))
bg.save("tart_sheet.png")
print(bg.size)
