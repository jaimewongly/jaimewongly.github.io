import sys, time, json
sys.path.insert(0, "C:/Users/justi/code/cozy-arcade-home/tools/smoke")
from cdp import Browser, find_browser
b = Browser(find_browser())
try:
    b.cmd("Emulation.setDeviceMetricsOverride", width=390, height=844, deviceScaleFactor=2, mobile=True)
    url="file:///C:/Users/justi/code/cozy-arcade-home/parcel-post/index.html"
    b.cmd("Page.navigate", url=url); time.sleep(2)
    b.js("localStorage.setItem('parcel-post.v1', JSON.stringify({seenHelp:true}))"); b.cmd("Page.navigate", url=url); time.sleep(3)
    html = b.js("(()=>{const c=document.body.cloneNode(true);c.querySelectorAll('script').forEach(s=>s.remove());return c.innerHTML})()")
    open("realbody.html","w",encoding="utf-8").write(html)
    r = b.js("JSON.stringify(['.hf','#sizes','.diffrow','#strip','#board-wrap','#controls','#foot','#app','.counter','.airmail','.sky'].map(s=>{const e=document.querySelector(s);const r=e.getBoundingClientRect();return [s,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]}))")
    print(r)
finally: b.close()
