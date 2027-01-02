import sys, base64, time
sys.path.insert(0, "C:/Users/justi/code/cozy-arcade-home/tools/smoke")
from cdp import Browser, find_browser
def shoot(jobs, w=390, h=844, dsf=2):
    b = Browser(find_browser())
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=dsf, mobile=True)
        for url, out, pre in jobs:
            b.cmd("Page.navigate", url=url); time.sleep(2.5)
            if pre:
                b.js(pre); b.cmd("Page.navigate", url=url); time.sleep(3)
            r = b.cmd("Page.captureScreenshot", format="png")
            open(out, "wb").write(base64.b64decode(r["data"]))
    finally:
        b.close()
if __name__ == "__main__":
    a = sys.argv[1:]
    jobs = []
    if a[0] == "real":
        jobs = [("file:///C:/Users/justi/code/cozy-arcade-home/parcel-post/index.html", "real.png", "localStorage.setItem('parcel-post.v1', JSON.stringify({seenHelp:true}))")]
    else:
        for n in a: jobs.append(("file:///C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/mock-parcel/%s.html" % n, n + ".png", None))
    shoot(jobs)
