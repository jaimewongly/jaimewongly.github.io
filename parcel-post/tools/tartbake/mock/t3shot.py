from shot import *
import sys
B = "file:///C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/mock-parcel/"
what = sys.argv[1:] or ["phones", "sheet", "round", "plates"]
if "phones" in what:
    shoot([(B + f"t3_{n}.html", f"t3_{n}.png", None) for n in ("start", "mid", "solved", "nine")])
if "sheet" in what:
    shoot([(B + "t3_sheet.html", "t3_sheet.png", None)], w=1662, h=1190, dsf=2)
if "round" in what:
    shoot([(B + "t3_round.html", "t3_round.png", None)], w=800, h=800, dsf=2)
if "plates" in what:
    H = int(open("t3_H.txt").read())
    shoot([(B + "t3_plates.html", "t3_plates.png", None)], h=H)
