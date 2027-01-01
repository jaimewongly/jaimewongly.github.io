import re
p='js/art.js'
s=open(p,'rb').read().decode('utf8')
crlf='\r\n' in s
s=s.replace('\r\n','\n')
a=s.index('  // the ledge: a slab of sandstone')
b=s.index('  // the splitter:')
new='''  // the ledge: a right-angle elbow pipe in the same stone as the straight pipe. Its mouth opens UP at the top centre; the
  // water drops in, turns 90 degrees and leaves by the open end on the low side at pipe height (k 1: by the right, -1: by
  // the left). Drawn from mirrored numbers, never with a mirroring transform.
  function leafChute(k, c, wet) {
    const [b, g, l] = c, X = (x) => f1(x * k), y0 = SY - 17, y1 = SY + 15;
    const body = `M${X(-16)} -49H${X(16)}V${y0}H${X(47)}V${y1}H${X(-8)}Q${X(-16)} ${y1} ${X(-16)} ${y1 - 8}Z`;
    let s = `<path d="${body}" fill="${b}" ${ol(2.8)}/>`;
    // a lit top edge along the outer run, a shaded underside
    s += `<path d="M${X(-13)} -46V${y1 - 10}" stroke="${l}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M${X(19)} ${y0 + 3}H${X(44)}" stroke="${l}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<path d="M${X(-4)} ${y1 - 4}H${X(42)}" stroke="${g}" stroke-width="3" stroke-linecap="round"/>`;
    // the hollow channel inside the bend
    const ch = `M0 -44V${SY}H${X(40)}`;
    s += `<path d="${ch}" fill="none" stroke="${O}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/><path d="${ch}" fill="none" stroke="${wet ? WATER : "#1d2b4c"}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>`;
    // the two open ends: the mouth facing up, the outlet at the side
    s += `<ellipse cx="0" cy="-47" rx="16" ry="6.5" fill="${l}" ${ol(2.4)}/><ellipse cx="0" cy="-47" rx="10.5" ry="3.4" fill="${wet ? WATER_D : "#14203a"}"/>`;
    s += `<ellipse cx="${X(44)}" cy="${SY - 1}" rx="6.5" ry="16" fill="${l}" ${ol(2.4)}/><ellipse cx="${X(44)}" cy="${SY - 1}" rx="3.2" ry="10.5" fill="${wet ? WATER_D : "#14203a"}"/>`;
    // iron bands near each end
    s += `<rect x="-19" y="-39" width="38" height="7" rx="2" fill="#8a93a8" ${ol(2)}/><rect x="${X(34) - 3.5}" y="${y0 - 2}" width="7" height="${y1 - y0 + 4}" rx="2" fill="#8a93a8" ${ol(2)}/>`;
    // the sign: the drip comes DOWN, turns sharply and goes out the low side
    s += elbow([[[0, -30], [0, SY], [24 * k, SY]]], 0.8);
    return s;
  }
'''
s=s[:a]+new+s[b:]
old='return from === "N" ? `M0 -50V-28L${bx} ${SY}` : `M${ax} ${SY}H${bx}`;'
assert old in s
s=s.replace(old,'return from === "N" ? `M0 -50V${SY - 10}Q0 ${SY} ${to === "W" ? -10 : 10} ${SY}H${bx}` : `M${ax} ${SY}H${bx}`;')
s=s.replace("On a ledge the drip lands on\n  // its top face and runs straight down the slant;","On a ledge the drip drops into\n  // its mouth, turns the corner and runs out its side;")
if crlf: s=s.replace('\n','\r\n')
open(p,'wb').write(s.encode('utf8'))
