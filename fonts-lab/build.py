"""Builds the pilot Hebrew fonts from skeletons drawn here.

Every letter is a set of centre lines on a 6-unit-high grid (SKEL). A style
scales the grid, rounds the corners and gives the lines a thickness. Nothing is
read from any existing font file.

    pip install fonttools shapely brotli
    python3 build.py
"""
import math, os
from shapely.geometry import LineString, Point, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely import affinity
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

D = -2.4   # descender depth, in grid units
A = 8.4    # lamed's ascender

def dot(x, y): return ("dot", x, y)

SKEL = {
 "א": [[(0,6),(5,0)], [(5,6),(4.6,4.3),(3,2.4)], [(0,0),(0.4,1.7),(2,3.6)]],
 "ב": [[(0.2,6),(4.3,6),(4.3,0)], [(0,0),(5,0)]],
 "ג": [[(0.7,6),(3.2,6),(3.2,0)], [(3.2,2.3),(0,0)]],
 "ד": [[(0,6),(5,6)], [(4.2,6),(4.2,0)]],
 "ה": [[(0,6),(4.6,6),(4.6,0)], [(0.3,0),(0.3,3.5)]],
 "ו": [[(0,6),(1.3,6),(1.3,0)]],
 "ז": [[(0,6),(2.8,6)], [(1.5,6),(1.5,0)]],
 "ח": [[(0.3,0),(0.3,6),(4.7,6),(4.7,0)]],
 "ט": [[(0.3,6),(0.3,0),(4.7,0),(4.7,6),(2.6,6),(2.6,4.3)]],
 "י": [[(0,6),(1.3,6),(1.3,3.3)]],
 "כ": [[(0,6),(4.4,6),(4.4,0),(0,0)]],
 "ך": [[(0,6),(4.4,6),(4.4,D)]],
 "ל": [[(0.2,A),(0.2,6),(4.4,6),(4.4,3.4),(1.7,0)]],
 "מ": [[(0.2,6),(4.9,6),(4.9,0),(2.1,0)], [(1.45,6),(0.3,0)]],
 "ם": [[(0,6),(4.7,6),(4.7,0)], [(4.7,0),(0.3,0)], [(0.3,0),(0.3,6)]],
 "נ": [[(0.6,6),(2.7,6),(2.7,0),(0,0)]],
 "ן": [[(0,6),(1.3,6),(1.3,D)]],
 "ס": [[(0,6),(4.7,6),(4.7,1.4),(3.4,0),(1.6,0),(0.3,1.4),(0.3,6)]],
 "ע": [[(4.6,6),(4.6,1.7),(3,0),(0,0)], [(1.2,6),(1.2,3.3),(2.6,0)]],
 "פ": [[(0,0),(4.7,0),(4.7,6),(0.4,6),(0.4,3.3),(2.4,3.3)]],
 "ף": [[(4.7,D),(4.7,6),(0.4,6),(0.4,3.2),(2.4,3.2)]],
 "צ": [[(0.4,6),(4.7,0),(0,0)], [(4.5,6),(4.3,4.2),(2.9,2.51)]],
 "ץ": [[(0.4,6),(2.3,3.2),(2.3,D)], [(4.4,6),(4.2,4.6),(2.3,3.2)]],
 "ק": [[(0,6),(4.7,6),(4.7,2.4),(2.6,0.2)], [(0.5,3.5),(0.5,D)]],
 "ר": [[(0,6),(4.4,6),(4.4,0)]],
 "ש": [[(0.3,6),(0.3,0),(4.2,0),(5.7,1.6),(5.7,6)], [(3,6),(3,3.5),(1.9,0)]],
 "ת": [[(0.6,6),(4.9,6),(4.9,0)], [(1.5,6),(1.5,0),(0,0)]],
 "0": [[(0.3,1.3),(0.3,4.7),(1.5,6),(2.7,6),(3.9,4.7),(3.9,1.3),(2.7,0),(1.5,0),(0.3,1.3)]],
 "1": [[(0.2,4.5),(1.8,6),(1.8,0)]],
 "2": [[(0.3,4.7),(1.5,6),(2.7,6),(3.9,4.7),(3.9,3.6),(0.3,0),(3.9,0)]],
 "3": [[(0.3,6),(3.9,6),(2.1,3.5),(2.9,3.5),(3.9,2.5),(3.9,1.1),(2.8,0),(1.4,0),(0.3,1.1)]],
 "4": [[(3.1,0),(3.1,6),(0.3,1.8),(3.9,1.8)]],
 "5": [[(3.7,6),(0.6,6),(0.4,3.5),(2.8,3.5),(3.9,2.5),(3.9,1.1),(2.8,0),(1.4,0),(0.3,1.1)]],
 "6": [[(3.5,6),(1.6,6),(0.3,4.6),(0.3,1.1),(1.4,0),(2.8,0),(3.9,1.1),(3.9,2.5),(2.8,3.5),(0.3,3.5)]],
 "7": [[(0.3,6),(3.9,6),(1.6,0)]],
 "8": [[(1.4,3.2),(0.5,4.1),(0.5,5.1),(1.4,6),(2.8,6),(3.7,5.1),(3.7,4.1),(2.8,3.2),(1.4,3.2),
        (0.3,2.2),(0.3,1.1),(1.4,0),(2.8,0),(3.9,1.1),(3.9,2.2),(2.8,3.2)]],
 ".": [dot(0.5,0.1)],
 ",": [[(0.8,0.5),(0.2,-1.2)]],
 ":": [dot(0.5,0.1), dot(0.5,4.3)],
 ";": [[(0.8,0.5),(0.2,-1.2)], dot(0.75,4.3)],
 "!": [[(0.5,6),(0.5,1.9)], dot(0.5,0.1)],
 "?": [[(0.3,4.7),(1.3,6),(2.4,6),(3.4,4.7),(3.4,3.9),(1.85,2.6),(1.85,1.9)], dot(1.85,0.1)],
 "-": [[(0.3,2.8),(2.7,2.8)]],
 "־": [[(0.2,5.7),(3,5.7)]],
 "(": [[(1.6,7),(0.3,5),(0.3,1),(1.6,-1)]],
 ")": [[(0.3,7),(1.6,5),(1.6,1),(0.3,-1)]],
 "/": [[(0.2,-0.6),(2.8,6.6)]],
 "'": [[(0.4,6.4),(0.4,4.6)]],
 '"': [[(0.4,6.4),(0.4,4.6)], [(2.0,6.4),(2.0,4.6)]],
 "׳": [[(0.9,6.4),(0.3,4.6)]],
 "״": [[(0.9,6.4),(0.3,4.6)], [(2.6,6.4),(2.0,4.6)]],
 "₪": [[(0.3,0),(0.3,6),(3.7,6),(3.7,1.9)], [(2.2,4.1),(2.2,0),(5.6,0),(5.6,6)]],
}
SKEL["9"] = [[(4.2-x, 6-y) for x, y in SKEL["6"][0]]]

STYLES = {
 # Geometric, one stroke weight, round bowls: drawn to sit next to a
 # geometric Latin sans of medium weight (stem about 110, x-height 550).
 "geo": dict(name="Pilot Geo", ux=88, uy=85.5, t=108, fillet=175, round_dot=True, sb=62),
 # Narrow, heavy, squared with tight corners: drawn to sit next to a
 # condensed all-caps display face 700 high.
 "narrow": dict(name="Pilot Narrow", ux=56, uy=98.3, t=110, fillet=42, round_dot=False, sb=40,
   # letters with three stems need the room a narrow grid does not give them
   wide={"ש":1.25,"ט":1.35,"₪":2.0,"מ":1.15,"ע":1.15,"א":1.15,"פ":1.1,"צ":1.1,"ץ":1.15,"ת":1.1}),
}

# Heavy-weight skeletons: at this weight a pe cannot curl and a mem needs air.
FAT_SKEL = {
 "פ": [[(0,0),(4.7,0),(4.7,6),(0.4,6),(0.4,4.75)]],
 "ף": [[(4.7,D),(4.7,6),(0.4,6),(0.4,4.75)]],
 "ט": [[(0.3,6),(0.3,0),(4.7,0),(4.7,6),(2.7,6),(2.7,4.75)]],
 "מ": [[(0.2,6),(4.9,6),(4.9,0),(2.7,0)], [(1.5,6),(0.3,0)]],
 "ה": [[(0,6),(4.6,6),(4.6,0)], [(0.3,0),(0.3,1.6)]],
 "ק": [[(0,6),(4.7,6),(4.7,2.6),(3.0,0.6)], [(0.5,1.6),(0.5,-1.9)]],
 "ל": [[(0.2,7.9),(0.2,6),(4.4,6),(4.4,3.6),(2.0,0)]],
 "ך": [[(0,6),(4.4,6),(4.4,-1.9)]], "ן": [[(0,6),(1.3,6),(1.3,-1.9)]],
 "ץ": [[(0.4,6),(2.3,3.2),(2.3,-1.9)], [(4.4,6),(4.2,4.6),(2.3,3.2)]],
}
FAT = dict(ux=95, uy=77.5, t=250, th=235, fillet=55, round_dot=False, sb=22, soften=16, skel=FAT_SKEL,
           digit=dict(t=215, th=150),
           wide={"ש":1.5,"ט":1.45,"₪":2.1,"מ":1.35,"ע":1.25,"א":1.3,"צ":1.25,"ץ":1.25,"ת":1.3,"ג":1.2,"ס":1.05,
                 "נ":1.25,"ו":1.0,"ז":1.25,"2":1.25,"3":1.25,"4":1.3,"5":1.25,"6":1.25,"7":1.2,"8":1.25,"9":1.25,"0":1.25,"?":1.6})
STYLES["fat"] = dict(FAT, name="Pilot Fat")
# leans the way Hebrew is read, to the left
STYLES["fat-fast"] = dict(FAT, name="Pilot Fat Fast", slant=-0.2)
# a solid block shadow down and to the left, a hairline of air between it and the face
STYLES["fat-3d"] = dict(FAT, name="Pilot Fat 3D", shadow=(-64, -64), gap=20, t=225, th=212, soften=10)

def fillet(pts, r):
    """Round each inner vertex of a line with a quadratic arc."""
    closed = pts[0] == pts[-1] and len(pts) > 3
    n = len(pts); out = []
    idx = range(n - 1) if closed else range(n)
    for i in idx:
        b = pts[i]
        if not closed and i in (0, n - 1):
            out.append(b); continue
        a = pts[i - 1] if i > 0 else pts[n - 2]
        c = pts[i + 1]
        la = math.dist(a, b); lc = math.dist(b, c)
        d = min(r, la / 2, lc / 2)
        p = (b[0] + (a[0]-b[0]) * d / la, b[1] + (a[1]-b[1]) * d / la)
        q = (b[0] + (c[0]-b[0]) * d / lc, b[1] + (c[1]-b[1]) * d / lc)
        for k in range(13):
            s = k / 12
            out.append(((1-s)**2*p[0] + 2*s*(1-s)*b[0] + s*s*q[0],
                        (1-s)**2*p[1] + 2*s*(1-s)*b[1] + s*s*q[1]))
    if closed: out.append(out[0])
    return out

def outline(ch, st):
    t = st["t"]; th = st.get("th", t)
    if ch.isdigit() and "digit" in st:
        t = st["digit"]["t"]; th = st["digit"]["th"]
    k = t / th            # draw in a squashed space so horizontals come out thicker
    parts = []; ys = []
    ux = st["ux"] * st.get("wide", {}).get(ch, 1)
    uy = (700 - th) / 6 if "th" in st else st["uy"]
    for s in st.get("skel", {}).get(ch, SKEL[ch]):
        if s[0] == "dot":
            r = t * 0.62 if "th" not in st else t * 0.42
            c = (s[1]*ux, (s[2]*uy + r - th/2 + 2) * k)
            parts.append(Point(c).buffer(r, 24) if st["round_dot"] else box(c[0]-r, c[1]-r*k, c[0]+r, c[1]+r*k))
            ys += [c[1] - r*k + t/2, c[1] + r*k - t/2]
            continue
        pts = [(x*ux, y*uy*k) for x, y in s]
        ys += [p[1] for p in pts]
        closed = pts[0] == pts[-1] and len(pts) > 3
        line = LineString(fillet(pts, st["fillet"]))
        parts.append(line.buffer(t/2, 16, cap_style=1 if closed else 3, join_style=1))
    shape = unary_union(parts)
    # square caps overshoot on slanted strokes: cut flat at the stroke's own limits
    shape = shape.intersection(box(-9999, min(ys) - t/2, 9999, max(ys) + t/2))
    shape = affinity.scale(shape, 1, 1/k, origin=(0, 0))
    shape = affinity.translate(shape, 0, th/2)
    if st.get("soften"):
        r = st["soften"]
        shape = shape.buffer(-r, 8).buffer(r, 8).buffer(r, 8).buffer(-r, 8)
    if st.get("slant"):
        shape = affinity.affine_transform(shape, [1, st["slant"], 0, 1, 0, 0])
    if st.get("shadow"):
        dx, dy = st["shadow"]; n = 16
        ext = unary_union([affinity.translate(shape, dx*i/n, dy*i/n) for i in range(1, n + 1)])
        shape = unary_union([shape, ext.difference(shape.buffer(st["gap"], 8))])
        shape = shape.buffer(0)
    shape = shape.simplify(0.6)
    shape = affinity.translate(shape, st["sb"] - shape.bounds[0], 0)
    return shape, round(shape.bounds[2] + st["sb"])

def glyph(shape):
    pen = TTGlyphPen(None)
    polys = [shape] if shape.geom_type == "Polygon" else list(shape.geoms)
    for poly in polys:
        poly = orient(poly, -1)
        for ring in [poly.exterior, *poly.interiors]:
            pts = [(round(x), round(y)) for x, y in ring.coords[:-1]]
            pen.moveTo(pts[0])
            for p in pts[1:]: pen.lineTo(p)
            pen.closePath()
    return pen.glyph()

def build(key):
    st = STYLES[key]
    order = [".notdef", "space"]; cmap = {32: "space"}; glyphs = {}; adv = {}
    e = TTGlyphPen(None); glyphs[".notdef"] = e.glyph(); adv[".notdef"] = 500
    e = TTGlyphPen(None); glyphs["space"] = e.glyph(); adv["space"] = round(st["ux"] * 2.6)
    for ch in SKEL:
        gn = "uni%04X" % ord(ch)
        shape, w = outline(ch, st)
        order.append(gn); cmap[ord(ch)] = gn; glyphs[gn] = glyph(shape); adv[gn] = w
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({g: (adv[g], st["sb"] if g.startswith("uni") else 0) for g in order})
    fb.setupHorizontalHeader(ascent=1000, descent=-320)
    fb.setupNameTable({"familyName": st["name"], "styleName": "Regular"})
    fb.setupOS2(sTypoAscender=1000, sTypoDescender=-320, usWinAscent=1000, usWinDescent=320)
    fb.setupPost()
    os.makedirs("dist", exist_ok=True)
    ttf = f"dist/{key}.ttf"; fb.save(ttf)
    f = TTFont(ttf, recalcBBoxes=True); f.save(ttf)   # real side bearings
    f = TTFont(ttf); f.flavor = "woff2"; f.save(f"dist/{key}.woff2")
    print(key, len(order), "glyphs", os.path.getsize(f"dist/{key}.woff2"), "bytes woff2")

if __name__ == "__main__":
    for k in STYLES: build(k)
