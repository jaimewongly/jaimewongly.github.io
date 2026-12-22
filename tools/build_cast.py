# Turns the generator's output into js/cast.js.
# 1. Open tools/gen.html in headless Chrome:  chrome --headless=new --allow-file-access-from-files
#    --virtual-time-budget=20000 --dump-dom file:///.../dress-up/tools/gen.html > gen.dom
# 2. python tools/build_cast.py gen.dom
import sys, re, json, html
d = open(sys.argv[1], encoding='utf-8').read()
t = html.unescape(re.search(r'<pre id="out">(.*?)</pre>', d, re.S).group(1))
if t.startswith(('ERROR', 'working')): sys.exit(t[:800])
O = json.loads(t)
j = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
head = ("// Generated from each friend's own game code by tools/gen.html (do not edit by hand).\n"
        "// Swappable colours are tokens (@name@); swappable parts are markers (@HAT@, @ITEM@) with their options in frags.\n"
        "// CROWNS: Spider Solitaire's King's crown, Queen's tiara and Jack's circlet. HEADS and NECKS: the shared head and neck pieces, in house-kit coordinates.\n")
open('js/cast.js', 'w', encoding='utf-8').write(head + 'window.CAST = ' + j(O['friends']) + ';\nwindow.CROWNS = ' + j(O['crowns']) + ';\nwindow.HEADS = ' + j(O['heads']) + ';\nwindow.NECKS = ' + j(O['necks']) + ';\nwindow.OUTFITS = ' + j(O['outfits']) + ';\n')
print('friends:', ', '.join(O['friends']))
