"""Makes a Hebrew alphabet out of a Latin display font's own shapes.

Each Hebrew letter is a recipe over the source font's Latin glyphs: mirrored,
turned, cut and joined (kaf is a mirrored C, resh an L turned round, tet a G
on its back). The stroke, the texture and the oddities come across because
they are the source's. Sources in sources/ are Apache 2.0 only, which allows
modified versions to be sold under another name with the notice kept.

    python3 hebraize.py        # writes dist/x-*.ttf, dist/x-*.woff2, fonts.js
"""
import json, os
from shapely.geometry import Polygon, LineString, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union, transform
from shapely import affinity
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.basePen import BasePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

class Flat(BasePen):
    """Collects a glyph's contours as point rings, curves cut into lines."""
    def __init__(self, gs): super().__init__(gs); self.rings = []; self.cur = None
    def _moveTo(self, p): self.cur = [p]
    def _lineTo(self, p): self.cur.append(p)
    def _curveToOne(self, a, b, c):
        p = self.cur[-1]
        for i in range(1, 9):
            t = i / 8; u = 1 - t
            self.cur.append((u**3*p[0] + 3*u*u*t*a[0] + 3*u*t*t*b[0] + t**3*c[0],
                             u**3*p[1] + 3*u*u*t*a[1] + 3*u*t*t*b[1] + t**3*c[1]))
    def _qCurveToOne(self, a, c):
        p = self.cur[-1]
        for i in range(1, 7):
            t = i / 6; u = 1 - t
            self.cur.append((u*u*p[0] + 2*u*t*a[0] + t*t*c[0], u*u*p[1] + 2*u*t*a[1] + t*t*c[1]))
    def _closePath(self):
        if self.cur and len(self.cur) > 2: self.rings.append(self.cur)
        self.cur = None
    _endPath = _closePath

def area2(r): return sum(r[i][0]*r[i-1][1] - r[i-1][0]*r[i][1] for i in range(len(r)))

class Source:
    def __init__(self, path):
        self.f = TTFont(path); self.gs = self.f.getGlyphSet(); self.cm = self.f.getBestCmap()
        self.upm = self.f["head"].unitsPerEm
        self.cap = self.raw("H").bounds[3]
        L = self.g("L"); w = L.bounds[2]
        self.th = max(L.intersection(LineString([(w*0.8, -999), (w*0.8, self.cap*0.5)])).length, self.cap*0.06)
        self.tv = max(L.intersection(LineString([(-999, self.cap*0.6), (9999, self.cap*0.6)])).length, self.cap*0.06)
        b = self.raw("H").bounds; self.lsb = max(b[0], self.upm*0.02)
        self.rsb = max(self.gs[self.cm[ord("H")]].width - b[2], self.upm*0.02)
    def raw(self, ch):
        pen = Flat(self.gs); self.gs[self.cm[ord(ch)]].draw(pen)
        polys = [(area2(r), Polygon(r).buffer(0)) for r in pen.rings]
        if not polys: return Polygon()
        sign = max(polys, key=lambda p: abs(p[0]))[0] > 0
        out = unary_union([p for a, p in polys if (a > 0) == sign])
        holes = [p for a, p in polys if (a > 0) != sign]
        return out.difference(unary_union(holes)) if holes else out
    def g(self, ch): return left(self.raw(ch))
    def has(self, ch): return ord(ch) in self.cm
    def adv(self, ch): return self.gs[self.cm[ord(ch)]].width

def left(s): return affinity.translate(s, -s.bounds[0], 0) if not s.is_empty else s
def flipH(s): return left(affinity.scale(s, -1, 1))
def clip(s, x0=-9e4, y0=-9e4, x1=9e4, y1=9e4): return left(s.intersection(box(x0, y0, x1, y1)))
def cut(s, x0, y0, x1, y1): return s.difference(box(x0, y0, x1, y1))

def hebrew(S):
    C, T, V = S.cap, S.th, S.tv
    def flipV(s): return left(affinity.scale(s, 1, -1, origin=(0, C/2)))
    def rot(s): return flipV(flipH(s))
    def leg(s, lo=0.22, hi=0.45, to=-0.3):
        """Drops the foot and draws the stem down past the line: the part
        between lo and hi (a plain stem) is stretched to reach `to`."""
        s = s.intersection(box(-9e4, C*lo, 9e4, 9e4)).segmentize(C*0.03)
        k = (hi - to) / (hi - lo)
        def f(x, y, z=None):
            return (x, y if y >= C*hi else C*hi - (C*hi - y)*k)
        return left(transform(lambda x, y, z=None: f(x, y), s))
    down = lambda s, d=0.3, frm=0.45: leg(s, to=-d, hi=frm)
    g = S.g
    U_ = rot(g("U")); L_ = rot(g("L")); C_ = flipH(g("C")); G_ = rot(g("G"))
    w = lambda s: s.bounds[2]
    H = {}
    H["א"] = g("X")
    base = affinity.translate(C_.intersection(box(w(C_)*0.45, -9e4, 9e4, T*1.15)), w(C_)*0.16, 0)
    H["ב"] = left(unary_union([C_, base]))
    H["ג"] = g("J")
    roof = affinity.translate(L_.intersection(box(w(L_)*0.5, C - T*1.2, 9e4, 9e4)), w(L_)*0.17, 0)
    H["ד"] = left(unary_union([L_, roof]))
    gap0 = max(C*0.42, C - T*1.2 - C*0.2)
    H["ה"] = left(cut(U_, -9e4, gap0, w(U_)*0.5, C - T*1.2))
    H["ו"] = leg(g("I"), to=0)
    t = g("T"); m = w(t)/2
    H["ז"] = leg(clip(t, m - max(w(t)*0.3, V*1.1), -9e4, m + max(w(t)*0.3, V*1.1), 9e4), to=0)
    H["ח"] = U_
    G = g("G"); gr = affinity.rotate(G, 90, origin=(0, 0)); b = gr.bounds
    gr = affinity.translate(gr, -b[0], -b[1])
    H["ט"] = left(affinity.scale(gr, (w(G)*1.08)/(b[2]-b[0]), C/(b[3]-b[1]), origin=(0, 0)))
    H["י"] = clip(g("I"), y0=C*0.5)
    H["כ"] = C_
    H["ך"] = down(cut(C_, -9e4, -9e4, w(C_) - V*1.35, C*0.36))
    seven = g("7"); I = g("I")
    i = left(I.intersection(box(-9e4, C*0.3, 9e4, C*0.7)))
    asc = affinity.translate(i, 0, (C - T*0.9) - i.bounds[1])
    H["ל"] = left(unary_union([seven, asc]))
    D = g("D")
    H["מ"] = left(cut(D, V*1.15, -9e4, V*1.15 + w(D)*0.17, T*1.7))
    H["ם"] = flipH(D)
    H["נ"] = flipH(g("L"))
    H["ן"] = leg(g("I"))
    H["ס"] = g("O")
    y = S.g("y") if S.has("y") else None
    if y is not None and abs(y.bounds[3] - C) > C*0.12:      # a true lowercase y: lift it onto the line
        yb = y.bounds; y = affinity.translate(y, 0, -yb[1])
        H["ע"] = left(affinity.scale(y, 1, C/(yb[3]-yb[1]), origin=(0, 0)))
    else:
        H["ע"] = g("Y")
    H["פ"] = G_
    H["ף"] = down(cut(G_, -9e4, -9e4, w(G_) - V*1.35, C*0.33))
    H["צ"] = flipH(g("Z"))
    H["ץ"] = down(g("Y"))
    H["ק"] = down(g("P"), 0.28)
    H["ר"] = L_
    H["ש"] = g("W")
    foot = flipH(g("L")).intersection(box(-9e4, -9e4, 9e4, T*1.15))
    foot = affinity.translate(left(foot.intersection(box(-9e4, -9e4, V*1.6, 9e4))), 0, 0)
    H["ת"] = left(unary_union([affinity.translate(U_, V*0.75, 0), foot]))
    H["־"] = affinity.translate(g("-"), 0, C*0.36)
    H["׳"] = g("'"); H["״"] = g('"')
    return H

def glyph(shape):
    pen = TTGlyphPen(None)
    shape = shape.buffer(0).simplify(0.4)
    polys = [shape] if shape.geom_type == "Polygon" else [p for p in getattr(shape, "geoms", []) if p.geom_type == "Polygon"]
    for poly in polys:
        poly = orient(poly, -1)
        for ring in [poly.exterior, *poly.interiors]:
            pts = [(round(x), round(y)) for x, y in ring.coords[:-1]]
            if len(pts) < 3: continue
            pen.moveTo(pts[0])
            for p in pts[1:]: pen.lineTo(p)
            pen.closePath()
    return pen.glyph()

# file in sources/, key, placeholder Hebrew name, one line
FONTS = [
 ("LuckiestGuy-Regular", "x-luckiest", "מזל", "קומיקס שמן ועליז"),
 ("PermanentMarker-Regular", "x-marker", "מרקר", "טוש עבה ביד חופשית"),
 ("Slackey-Regular", "x-slackey", "ג׳לי", "שמן, רך וקופצני"),
 ("FontdinerSwanky-Regular", "x-swanky", "דיינר", "רטרו אמריקאי של שנות החמישים"),
 ("IrishGrover-Regular", "x-grover", "שובב", "עבה ומשוחק, לילדים"),
 ("SpecialElite-Regular", "x-elite", "מכונת כתיבה", "מכונת כתיבה שחוקה"),
 ("Ultra-Regular", "x-ultra", "מערבון", "סלאב שחור, כרזות ישנות"),
 ("Chewy-Regular", "x-chewy", "מסטיק", "עגול ולעיס"),
 ("Kranky-Regular", "x-kranky", "קשקוש", "קווי מתאר משורבטים"),
 ("Smokum-Regular", "x-smokum", "סלון", "מערב פרוע, סריפים מפוצלים"),
 ("Syncopate-Bold", "x-syncopate", "סינקופה", "רחב, נקי ועתידני"),
 ("MaidenOrange-Regular", "x-maiden", "תפוז", "צר, רטרו של כרזות"),
 ("CherryCreamSoda-Regular", "x-cherry", "סודה", "מילקשייק, עגול ונוטף"),

 ("CreepsterCaps-Regular", "x-creepster", "אימה", "נוטף, סרטי אימה"),
 ("Crushed-Regular", "x-crushed", "מעוך", "צר ודחוס, כותרות"),
 ("Aclonica-Regular", "x-aclonica", "גל", "רך, עם תנועה של מכחול"),
]
ASCII = "0123456789.,:;!?-()/'\"%&+*=ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"

def build(src, key):
    S = Source(f"sources/{src}.ttf")
    shapes = hebrew(S)
    order = [".notdef", "space"]; cmap = {32: "space"}; glyphs = {}; met = {}
    glyphs[".notdef"] = TTGlyphPen(None).glyph(); met[".notdef"] = (S.upm // 2, 0)
    glyphs["space"] = TTGlyphPen(None).glyph(); met["space"] = (S.adv(" ") if S.has(" ") else S.upm // 4, 0)
    def add(ch, shape, adv):
        gn = "uni%04X" % ord(ch); order.append(gn); cmap[ord(ch)] = gn
        glyphs[gn] = glyph(shape); met[gn] = (round(adv), round(shape.bounds[0]) if not shape.is_empty else 0)
    for ch, s in shapes.items():
        if s.is_empty: continue
        s = affinity.translate(left(s), S.lsb, 0)
        add(ch, s, s.bounds[2] + S.rsb)
    for ch in ASCII:
        if S.has(ch): add(ch, S.raw(ch), S.adv(ch))
    if S.has("N") and S.has("W"):          # the shekel sign, from the same hands
        pass
    hh = S.f["hhea"]; n = S.f["name"]
    fb = FontBuilder(S.upm, isTTF=True)
    fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(met)
    fb.setupHorizontalHeader(ascent=hh.ascent, descent=min(hh.descent, -round(S.cap*0.36)))
    fb.setupNameTable({"familyName": "Pilot " + key, "styleName": "Regular",
        "copyright": (n.getDebugName(0) or "") + " Hebrew glyphs derived from the Latin glyphs and added; renamed.",
        "licenseDescription": "Licensed under the Apache License, Version 2.0",
        "licenseInfoURL": "http://www.apache.org/licenses/LICENSE-2.0"})
    fb.setupOS2(sTypoAscender=hh.ascent, sTypoDescender=min(hh.descent, -round(S.cap*0.36)),
                usWinAscent=hh.ascent, usWinDescent=max(-hh.descent, round(S.cap*0.36)))
    fb.setupPost()
    ttf = f"dist/{key}.ttf"; fb.save(ttf)
    f = TTFont(ttf); f.flavor = "woff2"; f.save(f"dist/{key}.woff2")

if __name__ == "__main__":
    os.makedirs("dist", exist_ok=True)
    ok = []
    for src, key, name, line in FONTS:
        try: build(src, key); ok.append(dict(f="מאנגלית", k=key, n=name, d=line, s=src.split("-")[0]))
        except Exception as e: print("FAILED", src, repr(e))
    with open("fonts-x.js", "w", encoding="utf-8") as f:
        f.write("window.XFONTS=" + json.dumps(ok, ensure_ascii=False) + ";\n")
    print(len(ok), "fonts hebraized")
