"""Draws the caddie pictures added on 2026-12-24 (Jaime):
  - Snowball, the white pig, Greenhouse Garden's caddie: img/garden/snowpig-garden-{flag,cheer,roll,face}.svg.
    The closet's Snowball (dress-up/tools/snowpig-spec.js) in his mustard bell ribbon, in the three caddie poses every
    world uses; he cheers with his toy windmill.
  - Luigi, Blimp Skyport's caddie: img/sky/luigi-sky-{flag,cheer,roll,face}.svg. Luigi as the game already drew him
    (his Greenhouse pictures, without the straw hat and apron), in the skyport's flying goggles, with its toy balloon.
    Needs the old pictures, so it reads them from git (commit 1b14523d) now that they are no longer on disk.
Run from anywhere: python tools/caddies_snowpig.py   (then tools/pieces.py)"""
import os, re, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OL, FUR, BELLY, PEACH, CHEEK, BROW, BELL, RIBBON = "#7a4e32", "#fcf5e9", "#fffdf8", "#f5c9b1", "#ffb0c0", "#e9dcc8", "#d99a2e", "#ebb54a"
BODY = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z"
HEAD = "M100,52 C150,52 177,78 177,115 C177,153 147,171 100,171 C53,171 23,153 23,115 C23,78 50,52 100,52 Z"
EAR = "M35,90 C17,76 11,56 22,41 C29,32 42,27 54,30 C51,35 51,40 55,44 C66,51 76,61 78,72 Z"
TAIL = "M136,225 C149,216 172,215 176,226 C179,236 165,240 162,231.5 C160.5,225.5 167,223 170.5,227"
ARMS = {  # each pose's two arms, as every caddie has them
    "flag": ("M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z", "M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z"),
    "cheer": ("M84,160 C64,158 40,160 22,150 C14,146 6,150 6,158 C6,167 16,172 26,172 C40,174 52,178 62,190 Z", "M116,160 C136,158 160,160 178,150 C186,146 194,150 194,158 C194,167 184,172 174,172 C160,174 148,178 138,190 Z"),
    "roll": ("M84,159 C66,157 44,170 28,190 C22,198 10,200 10,209 C10,219 22,222 30,218 C42,212 52,202 62,190 Z", "M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z"),
}
fmt = lambda v: ("%.2f" % v).rstrip("0").rstrip(".")
mirror = lambda d: re.sub(r"(-?[\d.]+),(-?[\d.]+)", lambda m: "%s,%s" % (fmt(200 - float(m.group(1))), m.group(2)), d)

def pig(pid, pose, happy=False):
    """Snowball on the house body, in the 200-unit cast box; ids start with pid."""
    al, ar = ARMS[pose]; T = ' transform="translate(0,-6)"'
    ears = f'<path d="{EAR}"{T}/><path d="{mirror(EAR)}"{T}/>'
    rest = f'<path d="{BODY}"/><path d="{al}"/><path d="{ar}"/><path d="{HEAD}"{T}/>'
    eye = lambda x: f'<ellipse cx="{x}" cy="107" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="{x}" cy="107" rx="5.33" ry="10.4" fill="{OL}"/><circle cx="{fmt(x + 1.82)}" cy="102.32" r="1.71" fill="#fff"/>'
    eyes = (f'<path d="M67,109 Q75,99 83,109 M117,109 Q125,99 133,109" fill="none" stroke="{OL}" stroke-width="5" stroke-linecap="round"/>' if happy else eye(75) + eye(125))
    mouth = (f'<path d="M92,152 Q100,163 108,152 Z" fill="#e8687f" stroke="{OL}" stroke-width="3" stroke-linejoin="round"/>' if happy else
             f'<path d="M92,153 Q100,159 108,153" fill="none" stroke="{OL}" stroke-width="3.2" stroke-linecap="round"/>')
    return (f'<defs><clipPath id="{pid}_b"><path d="{BODY}"/></clipPath><clipPath id="{pid}_o"><path d="M-60,-60 H260 V320 H-60 Z {HEAD}" clip-rule="evenodd"{T}/></clipPath>'
            f'<clipPath id="{pid}_l"><rect x="-60" y="120" width="320" height="200"/></clipPath></defs>'
            f'<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>'
            f'<path d="{TAIL}" fill="none" stroke="{OL}" stroke-width="10.5" stroke-linecap="round"/><path d="{TAIL}" fill="none" stroke="{PEACH}" stroke-width="4.6" stroke-linecap="round"/>'
            f'<g stroke="{OL}" stroke-width="10" stroke-linejoin="round" fill="{OL}">{ears}{rest}</g><g fill="{FUR}">{ears}</g>'
            f'<g fill="{PEACH}"><path d="{EAR}" transform="translate(0,-6) translate(45 64) scale(.56) translate(-45 -64)"/><path d="{mirror(EAR)}" transform="translate(0,-6) translate(155 64) scale(.56) translate(-155 -64)"/></g>'
            f'<g fill="{FUR}">{rest}</g><g clip-path="url(#{pid}_b)"><circle cx="100" cy="204" r="24" fill="{BELLY}"/></g>'
            f'<path d="M61,159 Q100,183 139,159 L140,167 Q100,193 60,167 Z" fill="{RIBBON}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/>'
            f'<path d="{HEAD}" fill="{FUR}"{T}/>'
            f'<g clip-path="url(#{pid}_o)"><g clip-path="url(#{pid}_l)"><path d="{HEAD}" fill="none" stroke="{OL}" stroke-width="10" stroke-linejoin="round"{T}/></g></g>'
            f'<g{T}><ellipse cx="75" cy="84" rx="6.5" ry="3.6" fill="{BROW}"/><ellipse cx="125" cy="84" rx="6.5" ry="3.6" fill="{BROW}"/>{eyes}'
            f'<ellipse cx="53" cy="135" rx="11" ry="6.5" fill="{CHEEK}"/><ellipse cx="147" cy="135" rx="11" ry="6.5" fill="{CHEEK}"/>'
            f'<path d="M100,119 C113,119 121,125 121,133 C121,142 112,147 100,147 C88,147 79,142 79,133 C79,125 87,119 100,119 Z" fill="{PEACH}" stroke="{OL}" stroke-width="3" stroke-linejoin="round"/>'
            f'<ellipse cx="92.5" cy="132" rx="2.9" ry="4.4" fill="{OL}"/><ellipse cx="107.5" cy="132" rx="2.9" ry="4.4" fill="{OL}"/>{mouth}</g>'
            f'<circle cx="100" cy="184" r="9.5" fill="{BELL}" stroke="{OL}" stroke-width="3.6"/><path d="M91.5,182 H108.5" stroke="{OL}" stroke-width="2.2"/>'
            f'<circle cx="100" cy="186.5" r="1.9" fill="{OL}"/><path d="M100,187 V192.5" stroke="{OL}" stroke-width="2.2" stroke-linecap="round"/>')

def sail(a):
    return (f'<g transform="rotate({a})"><rect x="0.4" y="-20" width="7" height="13.5" rx="1" fill="#fffaf2" stroke="{OL}" stroke-width="1.9" stroke-linejoin="round"/>'
            f'<path d="M3.9,-20 V-6.5 M0.4,-15.5 H7.4 M0.4,-11 H7.4" stroke="{OL}" stroke-width="1.2"/><path d="M0,0 V-20" stroke="{OL}" stroke-width="2.4" stroke-linecap="round"/></g>')
# his toy windmill on a stick, the stick's foot at 0,0 (snowpig-v4-windmill.svg)
WINDMILL = (f'<path d="M0,0 V-30" stroke="{OL}" stroke-width="6" stroke-linecap="round"/><path d="M0,0 V-30" stroke="#c99a66" stroke-width="2.2" stroke-linecap="round"/>'
            f'<path d="M-8.5,-26 L-5.5,-47 H5.5 L8.5,-26 Z" fill="#ebb54a" stroke="{OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-2.6,-26 V-31.5 Q0,-35 2.6,-31.5 V-26 Z" fill="{OL}"/>'
            f'<path d="M-8,-47 Q0,-60 8,-47 Z" fill="#ff7a6b" stroke="{OL}" stroke-width="2.6" stroke-linejoin="round"/>'
            f'<g transform="translate(0 -46) rotate(-12)">' + "".join(sail(a) for a in (0, 90, 180, 270)) + f'<circle r="2.6" fill="#fffaf2" stroke="{OL}" stroke-width="2"/></g>')
CLOTH = "#58b7e8"   # Greenhouse Garden's flag
POLE = lambda d: f'<path d="{d}" fill="none" stroke="{OL}" stroke-width="9.5" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#fff8e8" stroke-width="4.4" stroke-linecap="round"/>'
SPARKS = "".join(f'<path d="{d}" fill="none" stroke="#f5c84c" stroke-width="4.5" stroke-linecap="round"/>' for d in
                 ("M220 150l10 -12", "M234 158l14 -6", "M208 146l2 -15", "M-14 20l-10 -12", "M-28 28l-14 -6", "M-2 16l-2 -15"))
BALL = (f'<path d="M-6 218h10M-4 229h9M-8 240h10" fill="none" stroke="#d9ad6e" stroke-width="4" stroke-linecap="round"/><circle cx="-26" cy="228" r="12" fill="#fffaf2" stroke="{OL}" stroke-width="3.6"/>'
        '<circle cx="-29" cy="225" r="1.5" fill="#d9cfc0"/><circle cx="-23" cy="227" r="1.5" fill="#d9cfc0"/><circle cx="-27" cy="231" r="1.5" fill="#d9cfc0"/>')
paw = lambda x, y, rx, ry: f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{FUR}" stroke="{OL}" stroke-width="3.6"/>'
OPEN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 300 300" width="300" height="300"><g stroke-linejoin="round" stroke-linecap="round">'

def snowpig_files():
    P = "snowpig-garden"
    flag = (OPEN + POLE("M34 234V-34") + f'<path class="flag-cloth" d="M31 -32L-18 -16L31 2Z" fill="{CLOTH}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/><circle cx="34" cy="-36" r="5.5" fill="#f5c84c" stroke="{OL}" stroke-width="3"/>'
            + pig(P + "-flag", "flag") + paw(36, 202, 11, 9) + "</g></svg>")
    cheer = (OPEN + '<g transform="translate(14 162) rotate(-6)">' + POLE("M0 6V-98") + f'<path class="flag-cloth" d="M-3 -96L-52 -80L-3 -62Z" fill="{CLOTH}" stroke="{OL}" stroke-width="4" stroke-linejoin="round"/><circle cx="0" cy="-100" r="5.5" fill="#f5c84c" stroke="{OL}" stroke-width="3"/></g>'
             + pig(P + "-cheer", "cheer", happy=True) + f'<g transform="translate(186 162) rotate(8) scale(1.6)">{WINDMILL}</g>' + paw(185, 161, 10, 9) + SPARKS + "</g></svg>")
    roll = OPEN + '<g transform="rotate(-6 100 236)">' + pig(P + "-roll", "roll") + "</g>" + BALL + "</g></svg>"
    face = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 234 234" width="234" height="234"><g stroke-linejoin="round" stroke-linecap="round">'
            f'<clipPath id="{P}-face-clip"><circle cx="117.0" cy="117.0" r="110.6"/></clipPath><circle cx="117.0" cy="117.0" r="110.6" fill="#fff1d6"/>'
            f'<g clip-path="url(#{P}-face-clip)"><g transform="translate(17 44)">' + pig(P + "-face", "flag") + f'</g></g><circle cx="117.0" cy="117.0" r="110.6" fill="none" stroke="{OL}" stroke-width="8"/></g></svg>')
    return {f"garden/{P}-flag.svg": flag, f"garden/{P}-cheer.svg": cheer, f"garden/{P}-roll.svg": roll, f"garden/{P}-face.svg": face}

def old(rel):
    p = os.path.join(ROOT, "img", rel)
    if os.path.exists(p): return open(p, encoding="utf-8").read()
    return subprocess.run(["git", "show", "1b14523d:teeny-golf/img/" + rel], cwd=ROOT, capture_output=True, check=True).stdout.decode("utf-8")

def luigi_files():
    out = {}
    for pose in ("flag", "cheer", "roll", "face"):
        lu, pe = old(f"garden/luigi-garden-{pose}.svg"), old(f"sky/pepper-sky-{pose}.svg")
        cut, gog = lu.index('<path d="M84 172L76 160'), pe.index('<g class="goggles">')   # his apron starts here; her goggles and all after
        s = lu[:cut] + pe[gog:]
        s = s.replace("luigi-garden", "luigi-sky").replace("pepper-sky", "luigi-sky")
        s = s.replace('fill="#a8573a" stroke="#7a4e32" stroke-width="3.6"', 'fill="#fffaf2" stroke="#7a4e32" stroke-width="3.6"')   # the paw over the pole and the prop: his is white
        s = re.sub(r'(class="flag-cloth" d="[^"]*" fill=")#58b7e8"', r'\1#ff9f87"', s)   # the skyport's flag
        out[f"sky/luigi-sky-{pose}.svg"] = s
    return out

if __name__ == "__main__":
    import xml.dom.minidom
    for rel, s in {**snowpig_files(), **luigi_files()}.items():
        xml.dom.minidom.parseString(s)   # must be whole
        ids = re.findall(r' id="([^"]+)"', s); assert len(ids) == len(set(ids)), rel
        open(os.path.join(ROOT, "img", rel), "w", encoding="utf-8", newline="\n").write(s)
        print("wrote", rel, len(s))
