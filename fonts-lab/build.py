"""Builds the pilot Hebrew fonts from skeletons drawn here.

Every letter is a set of centre lines on a 6-unit-high grid (SKEL). A style
scales the grid, shapes the corners, gives the lines a weight, and may run
effects over the result (slant, block shadow, outline, stripes, pixels).
Nothing is read from any existing font file.

    pip install fonttools shapely brotli
    python3 build.py            # writes dist/*.ttf, dist/*.woff2 and fonts.js
"""
import json, math, os, random
from shapely.geometry import LineString, Point, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely import affinity
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

D = -2.4   # descender depth, in grid units
A = 8.4    # lamed's ascender
H = 700    # height of a Hebrew letter in font units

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

# Heavy beams leave no room for a curl in pe or a long leg in he: these
# replace the letters above once the horizontal weight passes HEAVY.
HEAVY = 170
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
 "?": [[(0.3,4.9),(1.3,6),(2.4,6),(3.4,4.9),(3.4,4.3),(1.85,3.4),(1.85,3.2)], dot(1.85,0.1)],
 "!": [[(0.5,6),(0.5,3.5)], dot(0.5,0.1)],
}
# Tightest distance between two stems of a letter, in grid units. A letter is
# widened until that gap holds a counter worth having at the style's weight.
GAP = {"ש":2.7,"ט":2.05,"₪":1.45,"מ":2.1,"ע":3.4,"א":3.0,"צ":2.9,"ץ":2.1,"ת":3.4,"ג":3.2,"נ":2.7,"?":3.0}
GAP.update({d: 3.0 for d in "023456789"})

def fillet(pts, r, segs=12):
    """Round (segs=12) or chamfer (segs=1) each inner vertex of a line."""
    closed = pts[0] == pts[-1] and len(pts) > 3
    n = len(pts); out = []
    for i in (range(n - 1) if closed else range(n)):
        b = pts[i]
        if r <= 0 or (not closed and i in (0, n - 1)):
            out.append(b); continue
        a = pts[i - 1] if i > 0 else pts[n - 2]
        c = pts[i + 1]
        la = math.dist(a, b); lc = math.dist(b, c)
        if la < 1e-6 or lc < 1e-6: out.append(b); continue
        d = min(r, la / 2, lc / 2)
        p = (b[0] + (a[0]-b[0]) * d / la, b[1] + (a[1]-b[1]) * d / la)
        q = (b[0] + (c[0]-b[0]) * d / lc, b[1] + (c[1]-b[1]) * d / lc)
        for k in range(segs + 1):
            s = k / segs
            out.append(((1-s)**2*p[0] + 2*s*(1-s)*b[0] + s*s*q[0],
                        (1-s)**2*p[1] + 2*s*(1-s)*b[1] + s*s*q[1]))
    if closed: out.append(out[0])
    return out

def strokes(ch, st, heavy):
    sk = SKEL[ch]
    if heavy and ch in FAT_SKEL: sk = FAT_SKEL[ch]
    if st.get("snap"):   # pixel styles: every point on the grid
        sk = [s if s[0] == "dot" else [(round(x), round(y)) for x, y in s] for s in sk]
    w = st.get("wobble")
    if w:                # a hand that does not hit the same spot twice
        rnd = random.Random(st["key"] + ch)
        out = []
        for s in sk:
            if s[0] == "dot": out.append(s); continue
            pts = []
            for i, p in enumerate(s):
                if i: pts.append(((s[i-1][0]+p[0])/2, (s[i-1][1]+p[1])/2))
                pts.append(p)
            out.append([(x + rnd.uniform(-w, w), y + rnd.uniform(-w, w)) for x, y in pts])
        sk = out
    return sk

def base_shape(ch, st):
    thin = ch.isdigit() or ch == "?"
    if "nib" in st:
        a, b, deg = st["nib"]
        if thin: a = min(a, 76)
        phi = math.radians(deg)
        th = 2 * math.hypot(a * math.cos(phi), b * math.sin(phi)); t = 2.6 * b
    else:
        t = st["t"]; th = st.get("th", t)
        if thin and th > 150: th = 150; t = min(t, 215)
    heavy = th >= HEAVY
    ux = st["ux"]
    need = (t + max(45, 0.5 * t)) / (GAP.get(ch, 4.4) * ux)
    ux *= min(2.2, max(1, need))
    uy = (H - th) / 6
    sk = strokes(ch, st, heavy)
    parts = []; ys = []
    if "nib" in st:
        def inv(g): return affinity.scale(affinity.rotate(g, -deg, origin=(0, 0)), 1, b/a, origin=(0, 0))
        def fwd(g): return affinity.rotate(affinity.scale(g, 1, a/b, origin=(0, 0)), deg, origin=(0, 0))
        for s in sk:
            if s[0] == "dot":
                parts.append(fwd(inv(Point(s[1]*ux, s[2]*uy)).buffer(b * 1.15, 24)))
            else:
                line = LineString(fillet([(x*ux, y*uy) for x, y in s], st["fillet"]))
                parts.append(fwd(inv(line).buffer(b, 24)))
        return affinity.translate(unary_union(parts), 0, th/2)
    k = t / th               # draw in a squashed space so beams come out thicker than stems
    rc = st.get("cap") == "round"
    for s in sk:
        if s[0] == "dot":
            r = t * (0.62 if th < HEAVY else 0.42)
            c = (s[1]*ux, (s[2]*uy + r - th/2 + 2) * k)
            sq = st.get("dot") != "round" and not rc
            parts.append(box(c[0]-r, c[1]-r*k, c[0]+r, c[1]+r*k) if sq else Point(c).buffer(r, 24))
            ys += [c[1] - r*k + t/2, c[1] + r*k - t/2]
            continue
        pts = [(x*ux, y*uy*k) for x, y in s]
        ys += [p[1] for p in pts]
        closed = pts[0] == pts[-1] and len(pts) > 3
        line = LineString(fillet(pts, st.get("fillet", 0), st.get("segs", 12)))
        sharp = st.get("fillet", 0) == 0 or st.get("segs", 12) == 1
        parts.append(line.buffer(t/2, 16, cap_style=1 if (closed or rc) else 3,
                                 join_style=2 if sharp and not rc else 1, mitre_limit=2.0))
    shape = unary_union(parts)
    if not rc:   # square caps overshoot on slanted strokes: cut flat at the stroke's own limits
        shape = shape.intersection(box(-9999, min(ys) - t/2, 9999, max(ys) + t/2))
    shape = affinity.scale(shape, 1, 1/k, origin=(0, 0))
    return affinity.translate(shape, 0, th/2)

def soften(s, r): return s.buffer(-r, 8).buffer(r, 8).buffer(r, 8).buffer(-r, 8)

def fx(shape, st):
    if shape.is_empty: return shape
    if st.get("soften"): shape = soften(shape, st["soften"])
    if st.get("pixel"):
        cell = st["pixel"]; x0, y0, x1, y1 = shape.bounds; cells = []
        gap = st.get("pixgap", 0)
        for i in range(math.floor(x0 / cell), math.ceil(x1 / cell) + 1):
            for j in range(math.floor(y0 / cell) - 1, math.ceil(y1 / cell) + 1):
                sq = box(i*cell, j*cell, (i+1)*cell, (j+1)*cell)
                if shape.intersection(sq).area >= st.get("cover", 0.5) * cell * cell:
                    c = sq.centroid
                    cells.append(c.buffer(cell * 0.43, 12) if st.get("pixdot")
                                 else box(i*cell + gap, j*cell + gap, (i+1)*cell - gap, (j+1)*cell - gap))
        shape = unary_union(cells)
    if st.get("outline"):
        shape = shape.difference(shape.buffer(-st["outline"], 8))
    if st.get("inline"):
        inset, w = st["inline"]
        shape = shape.difference(shape.buffer(-inset, 8).difference(shape.buffer(-inset - w, 8)))
    if st.get("slice"):       # one clean cut through the middle
        y, w = st["slice"]; shape = shape.difference(box(-9999, y, 9999, y + w))
    if st.get("stripes"):     # lines that thicken toward the foot
        cuts = [box(-9999, y, 9999, y + w) for y, w in st["stripes"]]
        shape = shape.difference(unary_union(cuts))
    if st.get("slant"):
        shape = affinity.affine_transform(shape, [1, st["slant"], 0, 1, 0, 0])
    if st.get("shadow"):
        dx, dy = st["shadow"]; n = 16
        ext = unary_union([affinity.translate(shape, dx*i/n, dy*i/n) for i in range(1, n + 1)])
        shape = unary_union([shape, ext.difference(shape.buffer(st.get("gap", 20), 8))]).buffer(0)
    return shape

def outline(ch, st):
    shape = fx(base_shape(ch, st), st).simplify(0.6)
    sb = st.get("sb", max(18, round(66 - 0.18 * st.get("t", 80))))
    shape = affinity.translate(shape, sb - shape.bounds[0], 0)
    return shape, round(shape.bounds[2] + sb), sb

def glyph(shape):
    pen = TTGlyphPen(None)
    polys = [shape] if shape.geom_type == "Polygon" else [g for g in shape.geoms if g.geom_type == "Polygon"]
    for poly in polys:
        poly = orient(poly, -1)
        for ring in [poly.exterior, *poly.interiors]:
            pts = [(round(x), round(y)) for x, y in ring.coords[:-1]]
            if len(pts) < 3: continue
            pen.moveTo(pts[0])
            for p in pts[1:]: pen.lineTo(p)
            pen.closePath()
    return pen.glyph()

# ---------------------------------------------------------------- the catalogue
# family, key, Hebrew name, one line, parameters. Names are placeholders.
STRIPES = [(60, 14), (140, 20), (225, 28), (318, 38)]
FATB = dict(ux=95, t=250, th=235, fillet=55, soften=16)
CATALOG = [
 # geometric: one weight of line, round bowls
 ("גאומטרי", "geo-light", "קו דק", "גאומטרי דק ואוורירי", dict(ux=88, t=58, fillet=175)),
 ("גאומטרי", "geo", "קו", "גאומטרי במשקל בינוני", dict(ux=88, t=108, fillet=175)),
 ("גאומטרי", "geo-bold", "קו עבה", "גאומטרי מודגש", dict(ux=92, t=158, fillet=150)),
 ("גאומטרי", "geo-wide", "מרחב", "גאומטרי רחב לכותרות שקטות", dict(ux=124, t=96, fillet=200)),
 ("גאומטרי", "geo-wide-light", "מרחב דק", "רחב ודק, אופנתי", dict(ux=124, t=46, fillet=200)),
 # round: round ends too
 ("עגול", "round-light", "חלוק דק", "קצוות עגולים, דק", dict(ux=88, t=66, fillet=175, cap="round")),
 ("עגול", "round", "חלוק", "קצוות עגולים, ידידותי", dict(ux=90, t=122, fillet=160, cap="round")),
 ("עגול", "round-black", "בועה", "עגול ושמן, לילדים ולאוכל", dict(ux=98, t=215, th=215, fillet=90, cap="round")),
 ("עגול", "round-outline", "בועה חלולה", "בועה בקו מתאר", dict(ux=98, t=215, th=215, fillet=90, cap="round", outline=26)),
 ("עגול", "round-3d", "בועה תלת־ממד", "בועה עם צל בלוק", dict(ux=98, t=200, th=200, fillet=90, cap="round", shadow=(-58, -58), gap=18)),
 # narrow
 ("צר", "narrow-light", "עמוד דק", "צר ודק", dict(ux=56, t=58, fillet=42)),
 ("צר", "narrow", "עמוד", "צר וכבד לכותרות", dict(ux=56, t=110, fillet=42)),
 ("צר", "narrow-black", "עמוד שחור", "צר ושחור, לפוסטרים", dict(ux=60, t=170, th=190, fillet=30, soften=8)),
 ("צר", "narrow-fast", "עמוד מהיר", "צר ונטוי", dict(ux=56, t=110, fillet=42, slant=-0.2)),
 ("צר", "narrow-stripes", "עמוד פסים", "צר עם פסי מהירות", dict(ux=60, t=170, th=190, fillet=30, stripes=STRIPES)),
 # square and techno
 ("טכנו", "square", "זווית", "פינות חדות, משקל אחיד", dict(ux=88, t=104, fillet=0)),
 ("טכנו", "square-bold", "זווית עבה", "פינות חדות, מודגש", dict(ux=92, t=165, fillet=0)),
 ("טכנו", "chamfer", "משושה", "פינות קטומות", dict(ux=88, t=96, fillet=120, segs=1)),
 ("טכנו", "chamfer-bold", "משושה עבה", "פינות קטומות, כבד", dict(ux=94, t=190, th=190, fillet=110, segs=1)),
 ("טכנו", "chamfer-fast", "משושה מהיר", "קטום ונטוי, ספורט", dict(ux=94, t=190, th=190, fillet=110, segs=1, slant=-0.22)),
 ("טכנו", "chamfer-inline", "משושה ניאון", "קטום עם קו פנימי", dict(ux=94, t=190, th=190, fillet=110, segs=1, inline=(68, 26))),
 # fat
 ("שמן", "fat", "גוש", "שחור, רחב, קורות עבות", dict(FATB)),
 ("שמן", "fat-fast", "גוש מהיר", "נטוי לכיוון הקריאה", dict(FATB, slant=-0.2)),
 ("שמן", "fat-3d", "גוש תלת־ממד", "עם צל בלוק", dict(FATB, t=225, th=212, soften=10, shadow=(-64, -64), gap=20)),
 ("שמן", "fat-outline", "גוש חלול", "קו מתאר בלבד", dict(FATB, outline=30)),
 ("שמן", "fat-inline", "גוש ניאון", "קו לבן בפנים", dict(FATB, inline=(84, 24))),
 ("שמן", "fat-slice", "גוש חתוך", "חתך אחד באמצע", dict(FATB, slice=(338, 24))),
 ("שמן", "fat-stripes", "גוש פסים", "פסי מהירות רטרו", dict(FATB, stripes=STRIPES)),
 ("שמן", "fat-fast-stripes", "גוש טורבינה", "נטוי עם פסים", dict(FATB, stripes=STRIPES, slant=-0.2)),
 ("שמן", "fat-square", "בלוק", "בלי שום עיגול", dict(ux=95, t=250, th=235, fillet=0)),
 ("שמן", "fat-wide", "גוש רחב", "רחב במיוחד", dict(FATB, ux=128)),
 ("שמן", "fat-soft", "מרשמלו", "פינות רכות מאוד", dict(ux=98, t=240, th=225, fillet=95, soften=44)),
 # beams: thick horizontals over thin stems, the classic Hebrew poster
 ("קורות", "beam", "קורה", "קורות עבות, רגליים דקות", dict(ux=74, t=84, th=175, fillet=0)),
 ("קורות", "beam-narrow", "קורה צרה", "קורות עבות, צר", dict(ux=54, t=70, th=165, fillet=0)),
 ("קורות", "beam-black", "קורה שחורה", "ניגוד חזק, כבד", dict(ux=84, t=130, th=235, fillet=0)),
 ("קורות", "beam-round", "קורה רכה", "קורות עבות, פינות עגולות", dict(ux=78, t=90, th=180, fillet=70)),
 ("קורות", "beam-3d", "קורה תלת־ממד", "קורות עם צל", dict(ux=84, t=120, th=215, fillet=0, shadow=(-52, -52), gap=16)),
 ("קורות", "stem", "עמודים", "ניגוד הפוך: רגליים עבות, קורות דקות", dict(ux=98, t=215, th=92, fillet=40)),
 ("קורות", "stem-narrow", "עמודים צר", "ניגוד הפוך, צר", dict(ux=62, t=150, th=80, fillet=20)),
 # broad pen
 ("קולמוס", "nib-light", "קולמוס דק", "קולמוס רחב, עדין", dict(ux=84, nib=(78, 22, 14), fillet=120, sb=34)),
 ("קולמוס", "nib", "קולמוס", "קולמוס רחב, קצוות עגולים", dict(ux=84, nib=(108, 36, 14), fillet=120, sb=30)),
 ("קולמוס", "nib-bold", "קולמוס עבה", "קולמוס כבד", dict(ux=92, nib=(128, 54, 14), fillet=110, sb=26)),
 ("קולמוס", "nib-flat", "קולמוס ישר", "ניגוד חד, רשמי", dict(ux=82, nib=(118, 20, 0), fillet=90, sb=34)),
 ("קולמוס", "nib-fast", "קולמוס נטוי", "קולמוס בזווית, נטוי", dict(ux=84, nib=(104, 34, 32), fillet=120, sb=30, slant=-0.16)),
 ("קולמוס", "nib-narrow", "קולמוס צר", "קולמוס צר לכותרות", dict(ux=58, nib=(112, 30, 10), fillet=60, sb=28)),
 # pixel
 ("פיקסל", "pixel", "פיקסל", "שבעה פיקסלים לגובה", dict(ux=100, t=100, fillet=0, snap=True, pixel=100, cover=0.4, sb=50)),
 ("פיקסל", "pixel-led", "נורות", "שלט נורות", dict(ux=100, t=100, fillet=0, snap=True, pixel=100, cover=0.4, pixdot=True, sb=50)),
 ("פיקסל", "pixel-grid", "אריחים", "פיקסלים עם רווח", dict(ux=100, t=100, fillet=0, snap=True, pixel=100, cover=0.4, pixgap=7, sb=50)),
 ("פיקסל", "pixel-fat", "ארקייד", "שמן, שמונה ביט", dict(ux=95, t=250, th=235, fillet=0, pixel=47, cover=0.5)),
 # by hand
 ("יד", "hand", "טוש", "טוש עבה, קצת עקום", dict(ux=90, t=112, fillet=60, cap="round", wobble=0.3)),
 ("יד", "hand-thin", "עיפרון", "קו יד דק", dict(ux=90, t=46, fillet=60, cap="round", wobble=0.3)),
 ("יד", "hand-fat", "מספריים", "גזור מנייר, שמן ועקום", dict(ux=98, t=240, th=225, fillet=0, wobble=0.24)),
]

def build(key, name, st):
    st = dict(st, key=key)
    order = [".notdef", "space"]; cmap = {32: "space"}; glyphs = {}; met = {}
    for g, w in ((".notdef", 500), ("space", round(st["ux"] * 2.6))):
        glyphs[g] = TTGlyphPen(None).glyph(); met[g] = (w, 0)
    for ch in SKEL:
        gn = "uni%04X" % ord(ch)
        shape, w, sb = outline(ch, st)
        order.append(gn); cmap[ord(ch)] = gn; glyphs[gn] = glyph(shape); met[gn] = (w, sb)
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(met)
    fb.setupHorizontalHeader(ascent=1000, descent=-320)
    fb.setupNameTable({"familyName": "Pilot " + key, "styleName": "Regular"})
    fb.setupOS2(sTypoAscender=1000, sTypoDescender=-320, usWinAscent=1000, usWinDescent=320)
    fb.setupPost()
    ttf = f"dist/{key}.ttf"; fb.save(ttf)
    f = TTFont(ttf); f.flavor = "woff2"; f.save(f"dist/{key}.woff2")
    return os.path.getsize(f"dist/{key}.woff2")

if __name__ == "__main__":
    os.makedirs("dist", exist_ok=True)
    keep = {k + e for _, k, *_ in CATALOG for e in (".ttf", ".woff2")}
    for f in os.listdir("dist"):
        if f not in keep: os.remove(os.path.join("dist", f))
    total = 0
    for fam, key, name, line, st in CATALOG:
        total += build(key, name, st)
    with open("fonts.js", "w", encoding="utf-8") as f:
        f.write("window.FONTS=" + json.dumps(
            [dict(f=fam, k=key, n=name, d=line) for fam, key, name, line, _ in CATALOG],
            ensure_ascii=False) + ";\nwindow.GLYPHS=" + json.dumps("".join(SKEL), ensure_ascii=False) + ";\n")
    print(len(CATALOG), "fonts,", len(SKEL) + 2, "glyphs each,", total // 1024, "KB of woff2")
