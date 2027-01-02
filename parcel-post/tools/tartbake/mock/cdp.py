import websocket, json, subprocess, time, urllib.request, base64, io
from PIL import Image
ch = subprocess.Popen(["C:/Program Files/Google/Chrome/Application/chrome.exe","--headless=new","--disable-gpu","--remote-debugging-port=9333","--remote-allow-origins=*","--user-data-dir=C:/Users/justi/AppData/Local/Temp/claude/s/218106570857/scratchpad/chrc","--window-size=390,844","about:blank"])
time.sleep(3)
tabs = json.load(urllib.request.urlopen("http://localhost:9333/json"))
ws = websocket.create_connection([t for t in tabs if t["type"]=="page"][0]["webSocketDebuggerUrl"])
n=[0]
def call(m,p=None):
    n[0]+=1; ws.send(json.dumps({"id":n[0],"method":m,"params":p or {}}))
    while True:
        r=json.loads(ws.recv())
        if r.get("id")==n[0]: return r
call("Emulation.setDeviceMetricsOverride",{"width":390,"height":844,"deviceScaleFactor":2,"mobile":True})
call("Page.navigate",{"url":"http://localhost:8811/pyrotechnics/index.html"})
time.sleep(3)
call("Runtime.evaluate",{"expression":"[...document.querySelectorAll('button')].filter(b=>/light them/i.test(b.textContent)).forEach(b=>b.click())"})
time.sleep(1.5)
def shot():
    r=call("Page.captureScreenshot",{"format":"png"})
    return Image.open(io.BytesIO(base64.b64decode(r["result"]["data"])))
a=shot(); a.save("full.png"); print(call("Runtime.evaluate",{"expression":"document.body.innerText.slice(0,80)+\"|\"+!!document.getElementById(\"town\")"})["result"])
H=a.height
strip=a.crop((0,H-380,a.width,H-140))
z=a.crop((170,H-225,470,H-125)).resize((900,300))
o=Image.new("RGB",(strip.width+20+z.width,max(strip.height,z.height)),"white");o.paste(strip,(0,0));o.paste(z,(strip.width+20,0))
o.save("C:/Users/justi/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/side-session-notes/local_a9783307-bfba-4d99-bfd4-01ed7acd2702/pyro-townanim.png")
ch.kill()
