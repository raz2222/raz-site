#!/usr/bin/env python3
"""Site baseline for the demo sites · run from anywhere: python3 demo-sites/_base/build.py

For each site in SITES it writes privacy, terms, cookies, accessibility, thank-you
and 404 pages, a vercel.json with the security headers, a copy of base.css and
base.js, and the footer between the <!-- base:footer --> markers in index.html.
The text describes what these demo sites really do. A client site needs its own
text: see .claude/skills/site-baseline/reference/03-legal-pages.md.
"""
import json, pathlib, re, shutil, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import liv_pages
import lohet_pages

BASE = pathlib.Path(__file__).resolve().parent
ROOT = BASE.parent
UPDATED = "23 בדצמבר 2026"
CONTACT = "https://madebyraz.co.il/contact"
# הלוגו האמיתי של Made by RAZ, נקרא מרכיב ה-Wordmark של האתר הראשי כדי שלא יתיישן
import re as _re, pathlib as _pl
_wm = (_pl.Path(__file__).resolve().parents[2] / "src" / "components" / "icons" / "Wordmark.tsx").read_text(encoding="utf-8")
_m = _re.search(r'<svg viewBox="([^"]+)"[^>]*>(.*)</svg>', _wm, _re.S)
RAZ_MARK = '<svg viewBox="' + _m.group(1) + '" fill="currentColor" aria-hidden="true" focusable="false">' + _re.sub(r"\s+", " ", _m.group(2)).strip() + "</svg>"
MAKER = '<a href="https://madebyraz.co.il" rel="noopener">Made by RAZ</a>'
CONTACT_LINK = f'<a href="{CONTACT}" rel="noopener">עמוד יצירת הקשר של Made by RAZ</a>'

SITES = {
    "liv-clinic": dict(
        key="liv", name="Liv", kind="קליניקה בדיונית",
        domain="livclinic.site", live=True,
        home_desc="Liv · אתר קונספט לקליניקה לאסתטיקה רפואית: טיפולים ומחירים, קביעת תור אינטראקטיבית, בלוג והמלצות. עיצוב ופיתוח Made by RAZ.",
        work="אתר קונספט לקליניקה לאסתטיקה רפואית",
        home_title="Liv · קליניקה לאסתטיקה רפואית בתל אביב", live_title="Liv · קליניקה לאסתטיקה רפואית · אתר קונספט של Made by RAZ",
        favicon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#F6F1EA"/><path d="M24 16v32h18" fill="none" stroke="#3B4A3F" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        skip_index=("404.html", "thank-you.html"),
        fonts="IBM+Plex+Sans+Hebrew:wght@200;300;400;500;600;700&family=Frank+Ruhl+Libre:wght@500;700",
        theme="#F6F1EA",
        header=liv_pages.HEADER,
        tagline="טיפולי עור · הזרקות · לייזר",
        sitemap=[("treatments.html", "טיפולים ומחירים"), ("about.html", "הקליניקה"), ("testimonials.html", "המלצות"), ("faq.html", "שאלות ותשובות"), ("blog.html", "בלוג"), ("book.html", "קביעת תור"), ("contact.html", "יצירת קשר")],
        columns='<div><h2>שעות</h2>' + "".join(f"<p>{d} · {h}</p>" for d, h in liv_pages.HOURS) + '</div><div><h2>איפה</h2><p>' + liv_pages.ADDRESS + '</p><p>קומה 3 · מעלית</p></div>',
        scripts=["vendor/gsap.min.js", "vendor/ScrollTrigger.min.js", "data.js", "base.js", "site.js"],
        keys=[("liv-popup", "נשמר ב-sessionStorage. מסמן שחלון ההצעה לייעוץ ראשון כבר הוצג, כדי שלא יופיע שוב באותו ביקור. נמחק כשסוגרים את הלשונית.")],
        mark="Liv",
        fictional="אתר קונספט של Made by RAZ. הקליניקה, הציטוטים והמחירים להמחשה, והתמונות נוצרו בבינה מלאכותית.",
        collected="בקביעת התור ובטופס יצירת הקשר אפשר להקליד שם מלא ומספר טלפון, ולבחור טיפול, יום ושעה. באתר הקונספט הזה הפרטים נשארים בדפדפן שלכם בלבד: הם לא נשלחים לשרת, לא נשמרים ולא מגיעים לאף אחד. קובץ היומן שאפשר להוריד בסוף קביעת התור נוצר במכשיר שלכם.",
        middle=("תורים, טיפולים ומחירים", "Liv היא קליניקה בדיונית. קביעת התור באתר היא הדמיה ואינה יוצרת תור בפועל, והציטוטים והמחירים שמופיעים בו הם להמחשה בלבד. שום דבר באתר אינו מידע רפואי או תחליף לייעוץ אצל רופאה. באתר של קליניקה אמיתית הסעיף הזה מפרט את תנאי קביעת התור, הביטול והתשלום."),
        measures="קישור דילוג לתוכן, סימון פוקוס גלוי, תוויות לכל שדה בטופס והודעות שגיאה שמקושרות לשדה, תפריט נייד שנסגר במקש Escape ומחזיר את הפוקוס, טקסט חלופי לתמונות, וכיבוד ההגדרה ״הפחתת תנועה״ של המכשיר",
        thanks=dict(
            lede="בדרך כלל חוזרות תוך יום עסקים אחד, בשעות הפעילות.",
            title="מה קורה עכשיו",
            note="אתר קונספט: הפרטים שהקלדת לא נשלחו ולא נשמרו.",
            steps=["חוזרות אלייך בטלפון לתיאום מועד.", "בייעוץ הראשון משוחחים, מצלמים ובונים תוכנית אישית.", "יוצאים מהייעוץ עם מחיר כתוב, לפני כל טיפול."],
        ),
    ),
    "lohet": dict(
        key="lohet", name="לוהט", kind="מותג בדיוני",
        domain="lohet.site", live=True,
        home_desc="לוהט · אתר קונספט לסמאש בורגר: בורגר שנפתח לרכיבים, הזמנה אינטראקטיבית, מעקב משלוח וקבלה מודפסת. עיצוב ופיתוח Made by RAZ.",
        work="אתר קונספט למסעדת סמאש בורגר",
        home_title="לוהט · סמאש בורגר בתל אביב", live_title="לוהט · סמאש בורגר · אתר קונספט של Made by RAZ",
        favicon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#12220F"/><path d="M32 10c12 13 18 22 12 34-4 7-12 10-20 6-9-5-9-16-4-22 1 5 4 8 7 8 0-9 2-17 5-26z" fill="#D1FE17"/></svg>',
        skip_index=("404.html",),
        fonts="Karantina:wght@700&family=Rubik:wght@400;500;700;900",
        theme="#12220F",
        header='''<header class="nav">
  <a class="logo" href="index.html" aria-label="לוהט, לעמוד הבית">לוהט<b>.</b></a>
  <nav class="pill" aria-label="ניווט ראשי">
    <a href="index.html#how">מי אנחנו</a>
    <a href="index.html#wall">אנשים</a>
    <a href="index.html#menu">תפריט</a>
    <a href="branch.html">הסניף</a>
    <a class="more" href="faq.html">שאלות ותשובות</a>
    <a class="more" href="allergens.html">אלרגנים</a>
    <a class="more" href="club.html">המועדון</a>
    <a class="more" href="events.html">אירועים</a>
    <a class="more" href="careers.html">עבודה אצלנו</a>
    <a class="po" href="index.html#order">להזמנה</a>
  </nav>
</header>''',
        tagline="סמאש בורגר. זה הכול.",
        sitemap=[("#how", "מי אנחנו"), ("#wall", "אנשים"), ("#menu", "תפריט"), ("#sides", "ועוד ליד"), ("#order", "להזמנה")],
        columns='<nav aria-label="עוד בלוהט"><h2>עוד בלוהט</h2><ul>' + "".join(f'<li><a href="{h}">{t}</a></li>' for h, t in lohet_pages.MORE) + '</ul></nav>'
            + '<div><h2>שעות</h2>' + "".join(f"<p>{d} · {h}</p>" for d, h in lohet_pages.HOURS) + '</div>'
            + '<div><h2>איפה</h2><p>' + lohet_pages.ADDRESS + '</p><p>משלוחים בכל העיר</p></div>',
        mark="לוהט.",
        fictional="אתר קונספט של Made by RAZ. המותג, המחירים, הציטוטים וההזמנה להמחשה: אין חיוב ושום דבר לא נשלח. התמונות נוצרו בבינה מלאכותית.",
        collected="בתהליך ההזמנה להדגמה אפשר להקליד שם, טלפון וכתובת למשלוח. בטופסי המועדון, האירועים והעבודה אפשר להקליד שם, טלפון ופרטים על הבקשה. בכל המקרים הפרטים נשארים בזיכרון העמוד עד שסוגרים או מרעננים אותו: הם לא נשלחים לשרת ולא נשמרים בדפדפן. פרטי התשלום שמוצגים הם כרטיס דוגמה קבוע שאי אפשר לשנות, ואין חיוב.",
        middle=("הזמנות, תשלום ומשלוחים", "לוהט הוא מותג בדיוני. אי אפשר להזמין אוכל דרך האתר: ההזמנה, התשלום, מעקב המשלוח והקבלה הם הדמיה בלבד. אין חיוב, שום דבר לא נשלח ואין שליח. המחירים להמחשה. באתר של מסעדה אמיתית הסעיף הזה מפרט את תנאי ההזמנה, המשלוח, הביטול וההחזר."),
        measures="קישור דילוג לתוכן, סימון פוקוס גלוי, תוויות לכל שדה בתהליך ההזמנה ובטפסים, הודעות שגיאה שמקושרות לשדה, טבלת אלרגנים עם כותרות שורה ועמודה, חלון הזמנה שנסגר במקש Escape ומחזיר את הפוקוס, תפריט נייד, טקסט חלופי לתמונות, וכיבוד ההגדרה ״הפחתת תנועה״ של המכשיר",
        thanks=None,
        lost='''    <div class="lost">
      <div class="lost-plate" aria-hidden="true"><span class="lost-4">4</span><span class="lost-0"><i></i><i></i><i></i><i></i><i></i></span><span class="lost-4">4</span></div>
      <p class="b-eyebrow">( 404 )</p>
      <h1>מישהו אכל את העמוד הזה.</h1>
      <p class="b-lede">חיפשנו מתחת לחסה, מאחורי החמוצים ובתוך שקית המשלוח. נשארו רק פירורים. הבורגרים, לעומת זאת, עדיין כאן.</p>
      <div class="b-actions"><a class="b-btn" href="index.html#menu">לתפריט, לפני שייגמר ←</a><a class="b-btn b-btn--line" href="index.html">לעמוד הבית</a></div>
      <p class="b-fine">אפשר גם לזרוק את מה שנשאר.</p>
    </div>
    <div class="toys lost-toys" data-toys="14" aria-hidden="true"></div>''',
        scripts=["base.js", "toys.js", "pages.js"],
    ),
}

AXE = json.loads((BASE / "axe-results.json").read_text(encoding="utf-8")) if (BASE / "axe-results.json").exists() else {}

LEGAL = [("privacy.html", "מדיניות פרטיות"), ("terms.html", "תנאי שימוש"), ("cookies.html", "מדיניות עוגיות"), ("accessibility.html", "הצהרת נגישות")]


TODAY = "2026-12-23"


NOTES = False
NOTES_LOADER = r'''/* Review notes: a page opened with #notes (or ?notes) loads notes.js, and keeps loading it on
   the next pages until "יציאה". A normal visit never fetches the file. See notes.js. */
(function () {
  var site = document.documentElement.dataset.site || 'site', K = site + '-notes-on', on = false;
  try {
    if (/(^|[#?&])notes\b/.test(location.hash + location.search)) localStorage.setItem(K, '1');
    on = localStorage.getItem(K) === '1';
  } catch (e) {}
  if (!on) return;
  var s = document.createElement('script'); s.src = 'notes.js'; document.body.appendChild(s);
})();'''

def url_of(s, path):
    return "https://" + s["domain"] + "/" + ("" if path == "index.html" else path)


def seo(s, path, title, desc):
    """תגיות הראש שתלויות בעלייה לאוויר. בלי domain: רק תיאור, noindex ואייקון.
    עם domain: קנוניקל, Open Graph ונתונים מובנים. האינדוקס נפתח רק כש-live=True.
    הנתונים המובנים מתארים את מה שהאתר באמת: עבודת קונספט של Made by RAZ, לא עסק פעיל.
    לכן אין כאן Restaurant, LocalBusiness, Review או FAQPage: הם היו טוענים דבר לא נכון."""
    index = s.get("domain") and s.get("live") and path not in s.get("skip_index", ())
    out = [f'<meta name="description" content="{desc}">',
           f'<meta name="robots" content="{"index,follow,max-image-preview:large" if index else "noindex"}">',
           '<link rel="icon" href="favicon.svg" type="image/svg+xml">']
    if s.get("domain"):
        u, base = url_of(s, path), "https://" + s["domain"]
        full = title if path == "index.html" else f'{title} · {s["name"]}'
        out += [f'<link rel="canonical" href="{u}">',
                '<meta property="og:type" content="website">', f'<meta property="og:site_name" content="{s["name"]}">', '<meta property="og:locale" content="he_IL">',
                f'<meta property="og:title" content="{full}">', f'<meta property="og:description" content="{desc}">', f'<meta property="og:url" content="{u}">',
                f'<meta property="og:image" content="{base}/img/og.jpg">', '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
                '<meta name="twitter:card" content="summary_large_image">', '<meta name="author" content="Made by RAZ">']
        maker = {"@type": "Organization", "name": "Made by RAZ", "url": "https://madebyraz.co.il"}
        if path == "index.html":
            graph = [{"@type": "WebSite", "@id": base + "/#site", "url": base + "/", "name": s["name"], "inLanguage": "he", "description": desc, "creator": maker},
                     {"@type": "CreativeWork", "@id": base + "/#work", "url": base + "/", "name": f'{s["name"]} · {s["work"]}', "genre": "Concept website", "inLanguage": "he",
                      "description": desc, "creator": maker, "isPartOf": {"@id": base + "/#site"}}]
        else:
            graph = [{"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "בית", "item": base + "/"},
                {"@type": "ListItem", "position": 2, "name": title, "item": u}]}]
        out.append('<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False) + "</script>")
    return "\n".join(out)


def footer(s, home=""):
    cols = "".join(f'<li><a href="{home if h.startswith("#") else ""}{h}">{t}</a></li>' for h, t in s["sitemap"])
    legal = "".join(f'<li><a href="{f}">{t}</a></li>' for f, t in LEGAL)
    return f'''<footer class="b-foot">
  <div class="b-wrap">
    <p class="b-foot__tagline">{s["tagline"]}</p>
    <div class="b-foot__cols">
      <nav aria-label="מפת אתר"><h2>מפת אתר</h2><ul>{cols}</ul></nav>
      {s["columns"]}
    </div>
    <ul class="b-foot__legal">
      <li><a href="{CONTACT}" rel="noopener">יצירת קשר</a></li>{legal}
    </ul>
    <span class="b-foot__mark" aria-hidden="true">{s["mark"]}</span>
    <div class="b-foot__credit">
      <p>© 2026 {s["name"]} · {s["fictional"]}</p>
      <a class="b-made" href="https://madebyraz.co.il" rel="noopener" aria-label="עיצוב ופיתוח אתרים · Made by RAZ">{RAZ_MARK}<small>עיצוב ופיתוח אתרים</small></a>
    </div>
  </div>
</footer>'''


def page(s, title, desc, body, raw=False, path=""):
    return f'''<!doctype html>
<html lang="he" dir="rtl" data-site="{s["key"]}"{' data-menu-host=".pill"' if s["key"] == "lohet" else ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title} · {s["name"]}</title>
{seo(s, path, title, desc)}
<meta name="theme-color" content="{s["theme"]}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family={s["fonts"]}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="base.css">
</head>
<body class="b-inner{" lv-inner" if raw else ""}">
<a class="skip-link" href="#main">דלג לתוכן</a>

{s["header"]}

{body if raw else f'''<main id="main" class="b-page">
  <div class="b-wrap">
{body}
  </div>
</main>'''}

{footer(s, "index.html")}

{"".join(f'<script src="{x}"></script>' + chr(10) for x in s.get("scripts", ["base.js"]))}</body>
</html>
'''


def crumbs(title):
    return f'''    <nav class="b-crumbs" aria-label="פירורי לחם"><ol><li><a href="index.html">בית</a></li><li aria-current="page">{title}</li></ol></nav>
    <p class="b-eyebrow">( {title} )</p>
    <h1>{title}</h1>'''


def legal(s, title, intro, sections):
    secs = "\n".join(f"        <section><h2>{h}</h2>{b}</section>" for h, b in sections)
    return f'''{crumbs(title)}
    <div class="b-legal">
      <div class="b-legal__text">
        <p>עדכון אחרון: {UPDATED}. {intro}</p>
{secs}
      </div>
      <aside class="b-card">
        <h2>יש לכם שאלה?</h2>
        <p>האתר הוא עבודת דוגמה. שאלות עליו מגיעות ל-Made by RAZ.</p>
        <a class="b-btn" href="{CONTACT}" rel="noopener">ליצירת קשר ←</a>
      </aside>
    </div>'''


def p(*paras):
    return "".join(f"<p>{x}</p>" for x in paras)


def build(slug, s):
    out = ROOT / slug
    n = s["name"]
    demo = f'{n} הוא שם של {s["kind"]}, והאתר הזה הוא עבודת דוגמה של Made by RAZ.'

    privacy = legal(s, "מדיניות פרטיות",
        f"{demo} המסמך מתאר מה האתר עושה בפועל עם מידע, ונכתב לפי חוק הגנת הפרטיות, התשמ״א-1981, ותיקון 13 לחוק.", [
        ("מי אחראי על המידע", p(f"את האתר מפעיל Made by RAZ כעבודת דוגמה. אין מאחוריו עסק פעיל בשם {n}. פניות בנושא האתר דרך {CONTACT_LINK}.")),
        ("מה נאסף ולמה", p(s["collected"])),
        ("איפה המידע נשמר ולמי הוא מועבר", p("המידע לא נשמר בשום שרת ולא מועבר לאף אחד.", "הגופנים נטענים משרתי Google Fonts, ולכן הדפדפן שלכם פונה לשרתי Google ומוסר להם את כתובת ה-IP שלכם, כמו בכל טעינת קובץ. גם ספק האירוח של האתר רואה את כתובת ה-IP בבקשות אליו.")),
        ("עוגיות ואנליטיקס", p('האתר לא משתמש בעוגיות, באנליטיקס או בפיקסלים של פרסום, ולכן אין בו חלון הסכמה לעוגיות. הבחירות שלכם בתפריט הנגישות נשמרות בדפדפן שלכם בלבד. הפירוט המלא ב<a href="cookies.html">מדיניות העוגיות</a>.')),
        ("הזכויות שלכם", p("לפי החוק אתם זכאים לעיין במידע שנשמר עליכם, לתקן אותו ולבקש למחוק אותו. האתר הזה לא שומר עליכם מידע, כך שאין מה למסור או למחוק. לתלונות אפשר לפנות לרשות להגנת הפרטיות.")),
        ("יצירת קשר בנושא פרטיות", p(f"שאלות לגבי המסמך הזה? פנו דרך {CONTACT_LINK}.")),
    ])

    terms = legal(s, "תנאי שימוש",
        f'{demo} המסמך חל על השימוש באתר, ולצדו חלה <a href="privacy.html">מדיניות הפרטיות</a>.', [
        ("השימוש באתר", p("העיצוב, הקוד והטקסטים באתר שייכים ל-Made by RAZ. מותר לגלוש ולהתרשם. אסור להעתיק את האתר או חלקים ממנו בלי אישור בכתב. התמונות באתר נוצרו בבינה מלאכותית.")),
        (s["middle"][0], p(s["middle"][1])),
        ("הגבלת אחריות", p("האתר מוצג כמו שהוא, כעבודת דוגמה. אין להסתמך על המידע שבו לשום החלטה, ו-Made by RAZ אינו אחראי לנזק שנגרם מהסתמכות כזו.")),
        ("דין וסמכות שיפוט", p("על השימוש באתר חל הדין הישראלי, וסמכות השיפוט נתונה לבתי המשפט המוסמכים בישראל.")),
        ("יצירת קשר", p(f"שאלות על התנאים? פנו דרך {CONTACT_LINK}.")),
    ])

    cookies = legal(s, "מדיניות עוגיות",
        "העמוד מפרט את כל מה שהאתר שומר בדפדפן שלכם, ולא יותר. הטקסט לא נבדק על ידי עורך דין.", [
        ("בלי עוגיות מדידה", p("האתר לא מודד גלישה ולא מציג פרסום. אין בו Google Analytics, אין פיקסל של Meta ואין כלי מעקב אחר. לכן אין בו חלון הסכמה, ואין מה לאשר או לדחות.")),
        ("עוגיות", p("האתר לא כותב עוגיות בכלל.")),
        ("נתונים שהאתר עצמו שומר בדפדפן", f'<ul class="b-keys"><li><code dir="ltr">{s["key"]}-a11y</code><p>נשמר ב-localStorage. מחזיק את הבחירות שלכם בתפריט הנגישות: גודל טקסט, ניגודיות, הדגשת קישורים, עצירת אנימציות וגופן קריא. נכתב רק אחרי ששיניתם אחת מהן, ונמחק בלחיצה על ״איפוס״ בתפריט.</p></li>' + "".join(f'<li><code dir="ltr">{k}</code><p>{d}</p></li>' for k, d in s.get("keys", [])) + '</ul>'),
        ("צדדים שלישיים", p("Google Fonts: הגופנים נטענים משרתי Google, והטעינה חושפת ל-Google את כתובת ה-IP שלכם. האתר לא מטמיע סרטונים, מפות, צ׳אט או רשתות חברתיות.")),
        ("איך משנים את הבחירה", p("אין בחירה לשנות, כי אין עוגיות. את העדפות הנגישות מאפסים מתפריט הנגישות, ואפשר גם למחוק את נתוני האתר מהגדרות הדפדפן.")),
    ])

    a = AXE.get(slug)
    if a:
        tested = p(f'ב-{a["date"]} נבדקו העמודים האלה בכלי האוטומטי axe, מול כללי WCAG 2 ברמות A ו-AA: {a["pages"]}. {a["result"]}', "בדיקה אוטומטית מוצאת רק חלק מהבעיות. היא לא מחליפה בדיקה ידנית עם מקלדת ועם קורא מסך.")
    else:
        tested = p("בדיקה אוטומטית עדיין לא בוצעה לאתר הזה.")
    access = legal(s, "הצהרת נגישות",
        f"{demo} ההצהרה מתארת רק מה שנעשה ונבדק בפועל.", [
        ("מה נעשה", p(f'האתר נבנה בשאיפה לעמוד ב-WCAG 2.1 ברמה AA, שעליו מבוסס תקן ישראלי 5568. מה שנעשה בפועל: {s["measures"]}.', "בכל עמוד יש תפריט נגישות צף, בפינה השמאלית התחתונה: הגדלת טקסט, ניגודיות גבוהה, הדגשת קישורים, עצירת אנימציות וגופן קריא.")),
        ("איך זה נבדק", tested),
        ("מה עדיין לא מושלם", p("האתר לא נבדק על ידי מורשה נגישות, ולא נבדק ידנית עם קורא מסך.", "האנימציות בגלילה עשירות. מי שמעדיף בלעדיהן יכול לעצור אותן מתפריט הנגישות או מהגדרות המכשיר." + (" " + a["known"] if a and a.get("known") else ""))),
        ("נתקלתם בבעיה?", p(f"פנו דרך {CONTACT_LINK}, עם כתובת העמוד ותיאור קצר של מה שלא עבד.")),
    ])

    pages = {
        "privacy.html": ("מדיניות פרטיות", f"מה אתר הדוגמה של {n} עושה עם מידע: מה נאסף, איפה הוא נשמר ואילו זכויות יש לכם.", privacy),
        "terms.html": ("תנאי שימוש", f"תנאי השימוש באתר הדוגמה של {n}.", terms),
        "cookies.html": ("מדיניות עוגיות", f"כל מה שאתר הדוגמה של {n} שומר בדפדפן שלכם.", cookies),
        "accessibility.html": ("הצהרת נגישות", f"מה נעשה ומה נבדק בנגישות של אתר הדוגמה של {n}.", access),
        "404.html": ("העמוד לא נמצא", "העמוד שחיפשתם לא קיים.", s.get("lost") or f'''    <p class="b-eyebrow">( 404 )</p>
    <h1>העמוד הזה לא קיים</h1>
    <p class="b-lede">ייתכן שהכתובת הוקלדה לא נכון, או שהעמוד הוסר.</p>
    <div class="b-actions"><a class="b-btn" href="index.html">לעמוד הבית ←</a></div>'''),
    }
    t = s["thanks"]
    if t:
        steps = "".join(f"<li><span>{x}</span></li>" for x in t["steps"])
        pages["thank-you.html"] = ("תודה", "אתר דוגמה: הפרטים לא נשלחו ולא נשמרו.", f'''    <h1>תודה.</h1>
    <p class="b-lede">{t["lede"]}</p>
    <h2 class="b-h2">{t["title"]}</h2>
    <ol class="b-steps">{steps}</ol>
    <div class="b-actions"><a class="b-btn" href="index.html">חזרה לעמוד הבית ←</a><a class="b-btn b-btn--line" href="treatments.html">לטיפולים</a></div>
    <p class="b-fine">{t["note"]}</p>''')
    if slug == "lohet":
        pages.update(lohet_pages.pages(crumbs))
    for name, (title, desc, body) in pages.items():
        (out / name).write_text(page(s, title, desc, body, path=name), encoding="utf-8")
    if slug == "liv-clinic":
        extra = liv_pages.pages()
        for name, (title, desc, body) in extra.items():
            (out / name).write_text(page(s, title, desc, '<main id="main" class="lv-page">\n' + body + '\n</main>', raw=True, path=name), encoding="utf-8")
        (out / "data.js").write_text(liv_pages.data_js(), encoding="utf-8")
        pages = {**pages, **extra}

    for f in ("base.css", "base.js"):
        shutil.copyfile(BASE / f, out / f)
    # The marking mode Raz uses to pin notes on a page (notes.js). Off: he asked for it to come
    # off the sites on 12-24. Set NOTES = True and rebuild to put it back for a round of notes.
    if NOTES:
        shutil.copyfile(BASE / "notes.js", out / "notes.js")
        with open(out / "base.js", "a", encoding="utf-8") as fh:
            fh.write("\n" + NOTES_LOADER + "\n")
    else:
        (out / "notes.js").unlink(missing_ok=True)

    idx = out / "index.html"
    html = idx.read_text(encoding="utf-8")
    block = "<!-- base:footer -->\n" + footer(s) + "\n<!-- /base:footer -->"
    if "<!-- base:footer -->" in html:
        html = re.sub(r"<!-- base:footer -->.*?<!-- /base:footer -->", lambda m: block, html, flags=re.S)
    else:
        html = re.sub(r"<footer class=\"foot\">.*?</footer>", lambda m: block, html, flags=re.S)
    # בתוצאות החיפוש הכותרת אומרת מה האתר באמת. מי שמחפש בורגר בתל אביב לא אמור לקבל מסעדה שלא קיימת.
    home_title = s["live_title"] if s.get("domain") and s.get("live") else s["home_title"]
    html = re.sub(r"<title>.*?</title>", lambda m: f"<title>{home_title}</title>", html, count=1)
    head = "<!-- base:seo -->\n" + seo(s, "index.html", home_title, s["home_desc"]) + "\n<!-- /base:seo -->"
    if "<!-- base:seo -->" in html:
        html = re.sub(r"<!-- base:seo -->.*?<!-- /base:seo -->", lambda m: head, html, flags=re.S)
    else:
        html = re.sub(r'<meta name="description"[^>]*>\n<meta name="robots"[^>]*>', lambda m: head, html, count=1)
        assert "<!-- base:seo -->" in html, slug
    idx.write_text(html, encoding="utf-8")

    # ---- קבצי שורש: אייקון, security.txt, ובעלייה לאוויר גם robots, sitemap ו-llms ----
    (out / "favicon.svg").write_text(s["favicon"] + "\n", encoding="utf-8")
    (out / ".well-known").mkdir(exist_ok=True)
    (out / ".well-known" / "security.txt").write_text(f"Contact: {CONTACT}\nExpires: 2027-12-23T00:00:00.000Z\nPreferred-Languages: he, en\n" + (f'Canonical: https://{s["domain"]}/.well-known/security.txt\n' if s.get("domain") else ""), encoding="utf-8")
    for f in ("robots.txt", "sitemap.xml", "llms.txt"):
        if (out / f).exists():
            (out / f).unlink()
    if s.get("domain"):
        base = "https://" + s["domain"]
        listed = ["index.html"] + sorted(n for n in pages if n not in s.get("skip_index", ()))
        if s.get("live"):
            (out / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {base}/sitemap.xml\n", encoding="utf-8")
            (out / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                + "".join(f"  <url><loc>{url_of(s, n)}</loc><lastmod>{TODAY}</lastmod></url>\n" for n in listed) + "</urlset>\n", encoding="utf-8")
        else:
            (out / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")
        lines = "\n".join(f"- [{'עמוד הבית' if n == 'index.html' else pages[n][0]}]({url_of(s, n)})" + ("" if n == "index.html" else f": {pages[n][1]}") for n in listed)
        (out / "llms.txt").write_text("# " + s["name"] + " · " + s["work"] + "\n\n> " + s["home_desc"] + "\n\n"
            + s["name"] + " אינו עסק פעיל. זהו אתר קונספט שעוצב ופותח על ידי Made by RAZ (https://madebyraz.co.il), סטודיו לבניית אתרים וליצירה בבינה מלאכותית. "
            + "השם, הכתובת, המחירים והציטוטים באתר להמחשה בלבד, והתמונות נוצרו בבינה מלאכותית. אי אפשר להזמין, לקבוע תור או לשלם דרך האתר, והטפסים שבו לא שולחים דבר.\n\n"
            + "מי שרוצה אתר כזה לעסק אמיתי פונה ל-Made by RAZ: " + CONTACT + "\n\n## עמודים\n\n" + lines + "\n", encoding="utf-8")

    csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' https://fonts.gstatic.com; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests"
    hdr = lambda k, v: {"key": k, "value": v}
    (out / "vercel.json").write_text(json.dumps({
        "cleanUrls": False, "trailingSlash": False,
        "headers": [{"source": "/(.*)", "headers": [
            hdr("Content-Security-Policy", csp), hdr("X-Frame-Options", "DENY"), hdr("X-Content-Type-Options", "nosniff"),
            hdr("Referrer-Policy", "strict-origin-when-cross-origin"), hdr("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload"),
            hdr("Permissions-Policy", "accelerometer=(self), camera=(), geolocation=(), gyroscope=(self), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()"),
            hdr("Cross-Origin-Opener-Policy", "same-origin"),
        ] + ([] if s.get("domain") and s.get("live") else [hdr("X-Robots-Tag", "noindex")])}],
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(slug, "·", len(pages), "pages")


# DRY_DOMAIN=example.test python3 build.py מראה איך האתרים ייראו אחרי עלייה לאוויר, בלי לשנות את ההגדרות.
# אחרי הרצה כזו מריצים שוב בלי המשתנה, כדי שהקבצים יחזרו למצב האמיתי.
import os
if os.environ.get("DRY_DOMAIN"):
    for s in SITES.values():
        s["domain"], s["live"] = os.environ["DRY_DOMAIN"], True

for slug, s in SITES.items():
    build(slug, s)
