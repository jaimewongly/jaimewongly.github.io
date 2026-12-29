# Teeny Golf: helpers for reusing drawings from the other arcade games (Jaime: the town should feel connected).
# The art is copied as it is, resized, with its outline kept at the golf weight; every id is made unique per copy.
import os, re

CODE = r'C:\Users\justi\code'


def inner(svg):
    """(markup inside the outer <svg>, viewBox as four floats)."""
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', svg).group(1).replace(',', ' ').split()]
    body = svg[svg.index('>', svg.index('<svg')) + 1:svg.rindex('</svg>')]
    return body, vb


def load(*path):
    return inner(open(os.path.join(CODE, *path), encoding='utf-8').read())


def restroke(body, k):
    """Multiply every stroke width by k (so that after scaling by 1/k-ish the outline is back at the house weight)."""
    num = lambda m: m.group(1) + ('%.2f' % (float(m.group(2)) * k)).rstrip('0').rstrip('.')
    body = re.sub(r'(stroke-width=")([0-9.]+)', num, body)
    return re.sub(r'(stroke-width:\s*)([0-9.]+)', num, body)


def unique(body, pid):
    ids = set(re.findall(r'\bid="([^"]+)"', body))
    for i in sorted(ids, key=len, reverse=True):
        body = re.sub(r'(\bid="|url\(#|href="#)' + re.escape(i) + r'(?=["\)])', lambda m: m.group(1) + pid + '-' + i, body)
    return body


def place(body, vb, pid, x, y, w, outline=None, src_outline=None, rot=0):
    """Put a copied drawing with its top-left at (x, y), w units wide. outline/src_outline: wanted and source outline widths."""
    s = w / vb[2]
    if outline and src_outline:
        body = restroke(body, outline / (src_outline * s))
    body = unique(body, pid)
    r = f' rotate({rot} {vb[0] + vb[2] / 2} {vb[1] + vb[3] / 2})' if rot else ''
    return f'<g transform="translate({x} {y}) scale({s:.4f}){r} translate({-vb[0]} {-vb[1]})">{body}</g>'


def crop(body, cvb, pid, x, y, w, outline=None, src_outline=None):
    """A copied drawing cut down to the box cvb (x, y, w, h in its own units), placed w units wide at (x, y)."""
    s = w / cvb[2]
    if outline and src_outline:
        body = restroke(body, outline / (src_outline * s))
    body = unique(body, pid)
    return (f'<svg x="{x}" y="{y}" width="{w}" height="{w * cvb[3] / cvb[2]:.2f}" viewBox="{cvb[0]} {cvb[1]} {cvb[2]} {cvb[3]}">'
            f'<g stroke-linejoin="round" stroke-linecap="round">{body}</g></svg>')
