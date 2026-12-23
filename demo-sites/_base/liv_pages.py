"""Liv · the inner pages of the clinic demo: treatments, a page per treatment,
the clinic, testimonials, questions, a journal, booking and contact.
build.py imports this and writes the pages on the shared shell.
Everything here is written for a fictional clinic. No licence numbers, no phone
numbers and no claims of results: a made-up number can belong to a real person."""
import json

TREATMENTS = [
    dict(slug="facial", name="טיפולי פנים רפואיים", img="facial.webp", alt="מריחת מסכה במברשת בטיפול פנים", dur=60, price=480, rec="בלי זמן החלמה",
         short="ניקוי עמוק, פילינג והזנה, מותאמים לסוג העור ולעונה.",
         intro="טיפול פנים רפואי הוא לא פינוק. מתחילים בבדיקת עור, בוחרים חומרים פעילים לפי מה שהעור צריך החודש, ומסיימים עם שגרה קצרה לבית.",
         fits=["עור עייף או עמום אחרי תקופה עמוסה", "נקבוביות סתומות ומרקם לא אחיד", "מי שרוצה להתחיל בעדינות לפני טיפולים אחרים"],
         steps=[("בדיקה", "מסתכלות על העור באור טוב ושואלות על השגרה שלך."), ("טיפול", "ניקוי, פילינג בריכוז שמתאים לך, מסכה והזנה."), ("שגרה לבית", "שלושה מוצרים לכל היותר, עם הסבר מתי ואיך.")],
         faqs=[("כל כמה זמן כדאי לחזור?", "לרוב אחת לארבעה עד שישה שבועות. בעור רגיש מרווחים יותר."), ("אפשר להגיע עם איפור?", "כן. מסירות אותו בתחילת הטיפול."), ("מתאים גם לעור רגיש?", "כן. הריכוזים נבחרים בבדיקה, ומתחילים נמוך.")]),
    dict(slug="filler", name="חומצה היאלורונית", img="filler.webp", alt="הערכת פנים עדינה לפני טיפול", dur=30, price=1400, rec="יום עד יומיים של נפיחות קלה",
         short="מילוי עדין של נפח שאבד, בכמויות קטנות ובשלבים.",
         intro="המטרה היא להחזיר את מה שהיה, לא להוסיף מה שלא היה. מזריקות כמות קטנה, מחכות שבועיים, ורק אז מחליטות יחד אם צריך עוד.",
         fits=["אובדן נפח בלחיים או סביב הפה", "שקעים מתחת לעיניים, אחרי בדיקה שזה אכן מתאים", "מי שחוששת מתוצאה מוגזמת ורוצה להתקדם לאט"],
         steps=[("ייעוץ וצילום", "מסמנות יחד מול מראה מה מפריע, ומה עדיף להשאיר."), ("הזרקה", "בידי רופאה בלבד, עם אלחוש מקומי, בכמות הקטנה ביותר."), ("ביקורת", "אחרי שבועיים, עם צילום השוואה. כלולה במחיר.")],
         faqs=[("כמה זמן זה מחזיק?", "בדרך כלל בין חצי שנה לשנה וחצי, לפי האזור והחומר."), ("זה כואב?", "מרגישים דקירה ולחץ. האלחוש המקומי מקל מאוד."), ("אפשר לבטל אם לא אהבתי?", "כן. חומצה היאלורונית ניתנת להמסה באנזים ייעודי.")]),
    dict(slug="laser", name="לייזר לחידוש העור", img="laser.webp", alt="מכשיר לייזר בחדר הטיפולים", dur=45, price=950, rec="שלושה עד חמישה ימים של אדמומיות",
         short="טיפול בכתמים, בצלקות ובמרקם, עם זמן החלמה קצר.",
         intro="לייזר עובד כשמתאימים את העוצמה לעור ולעונה. לכן מתחילים תמיד בנקודת בדיקה קטנה, ורק אחרי שרואים איך העור מגיב קובעים סדרה.",
         fits=["כתמי שמש ופיגמנטציה", "צלקות אקנה שטחיות", "מרקם לא אחיד וקמטוטים עדינים"],
         steps=[("נקודת בדיקה", "אזור קטן, כדי לראות את התגובה לפני טיפול מלא."), ("הטיפול", "כ-45 דקות, עם קירור ומשחת אלחוש."), ("הגנה", "שבועיים של מקדם הגנה גבוה והימנעות משמש ישירה.")],
         faqs=[("אפשר לעשות לייזר בקיץ?", "חלק מהטיפולים כן. את העמוקים עדיף לדחות לסתיו."), ("כמה טיפולים צריך?", "לרוב שלושה עד חמישה, במרווח של חודש."), ("מתאים לעור כהה?", "תלוי בסוג הלייזר. זה נבדק בנקודת הבדיקה.")]),
    dict(slug="firming", name="מיצוק ללא ניתוח", img="firming.webp", alt="אישה נוגעת בקו הלסת", dur=50, price=1800, rec="חוזרים לשגרה באותו יום",
         short="אנרגיה ממוקדת שמעודדת קולגן, לקו לסת וצוואר.",
         intro="אנרגיה ממוקדת מחממת את השכבות העמוקות של העור ומעודדת אותו לייצר קולגן חדש. התוצאה נבנית לאט, במשך שלושה חודשים, ולכן היא גם נראית טבעית.",
         fits=["רפיון קל עד בינוני בקו הלסת", "עור צוואר שאיבד גמישות", "מי שלא רוצה זמן החלמה"],
         steps=[("מיפוי", "מסמנות את האזורים ואת העומק המתאים לכל אחד."), ("הטיפול", "כ-50 דקות. מרגישים חום ועקצוץ, בלי הרדמה."), ("מעקב", "צילום אחרי שלושה חודשים, כשהקולגן החדש כבר נראה.")],
         faqs=[("מתי רואים תוצאה?", "שינוי ראשון אחרי חודש, והתוצאה המלאה אחרי כשלושה חודשים."), ("כמה זמן זה נשאר?", "בדרך כלל שנה עד שנה וחצי."), ("זה מחליף מתיחת פנים?", "לא. ברפיון משמעותי נאמר לך את זה בייעוץ.")]),
    dict(slug="acne", name="טיפול באקנה", img="acne.webp", alt="אישה צעירה מביטה במראה קטנה", dur=40, price=420, rec="בלי זמן החלמה",
         short="תוכנית רפואית שמשלבת טיפול בקליניקה ושגרה ביתית.",
         intro="אקנה לא נעלם מטיפול אחד. בונים תוכנית של כמה חודשים: טיפול בקליניקה, מרשם אם צריך, ושגרה ביתית פשוטה שאפשר להתמיד בה.",
         fits=["אקנה פעיל בגיל ההתבגרות או אחריו", "התפרצויות חוזרות סביב המחזור", "סימנים וכתמים שנשארו אחרי פצעונים"],
         steps=[("אבחון", "רופאת עור בודקת את סוג האקנה ואת מה שכבר ניסית."), ("תוכנית", "טיפולים בקליניקה, ומרשם רפואי כשיש בו צורך."), ("שגרה", "ניקוי, טיפול והגנה. שלושה צעדים, לא עשרה.")],
         faqs=[("תוך כמה זמן רואים שיפור?", "לרוב אחרי שישה עד שמונה שבועות של התמדה."), ("מתאים לנוער?", "כן, מגיל 14 ובליווי הורה בפגישה הראשונה."), ("צריך להפסיק איפור?", "לא. נעבור יחד על מה שמתאים לעור שלך.")]),
]
CONSULT = dict(slug="consult", name="ייעוץ ראשון", img="room.webp", dur=45, price=250, short="שיחה, בדיקת עור וצילום. הסכום מתקזז מהטיפול הראשון.")

QUOTES = [
    ("יצאתי מהייעוץ עם המלצה לא לעשות את מה שבאתי בשבילו. חזרתי אחרי חצי שנה, לטיפול אחר לגמרי.", "נועה, 41", "ייעוץ ראשון"),
    ("אף אחד בעבודה לא שם לב שעשיתי משהו. כולם אמרו שאני נראית רגועה.", "תמר, 52", "חומצה היאלורונית"),
    ("פעם ראשונה שהסבירו לי מה מזריקים, כמה ולמה. הרגשתי שמדברים איתי ולא מוכרים לי.", "שירה, 36", "חומצה היאלורונית"),
    ("אחרי שנים של קרמים שלא עזרו, קיבלתי תוכנית של ארבעה חודשים. בחודש השלישי הפסקתי להסתיר.", "מאיה, 24", "טיפול באקנה"),
    ("הכתמים מההיריון דהו אחרי שלושה טיפולים. לא נעלמו לגמרי, ואמרו לי את זה מראש.", "ליאת, 38", "לייזר לחידוש העור"),
    ("קיבלתי מחיר כתוב לפני שהתחלנו, והוא לא השתנה. זה לא מובן מאליו.", "רונית, 47", "מיצוק ללא ניתוח"),
    ("הבת שלי חזרה מהפגישה עם שלושה מוצרים במקום שנים עשר. העור שלה נרגע.", "אורית, אמא של יעל", "טיפול באקנה"),
    ("שעה של שקט פעם בחודש. העור נראה טוב יותר, אבל בעיקר אני מרגישה טוב יותר.", "דנה, 33", "טיפולי פנים רפואיים"),
]

FAQ = [
    ("לפני הייעוץ", [
        ("מה קורה בייעוץ הראשון?", "45 דקות של שיחה, בדיקת עור וצילום במצלמה ייעודית. יוצאים עם תוכנית כתובה ועם מחיר. באותו יום לא מטפלים."),
        ("הייעוץ עולה כסף?", "כן, 250 שקלים. הסכום מתקזז במלואו מהטיפול הראשון."),
        ("מי מטפלת בי?", "ד״ר מאיה לב, רופאת עור. כל הזרקה וכל טיפול לייזר נעשים בידיה."),
    ]),
    ("הטיפולים", [
        ("איך אדע איזה טיפול מתאים לי?", "לא צריך לדעת מראש. זה בדיוק מה שמחליטים בייעוץ, ולפעמים ההמלצה היא לחכות."),
        ("יש זמן החלמה?", "תלוי בטיפול. בטיפולי פנים ובמיצוק חוזרים לשגרה מיד. אחרי לייזר יש כמה ימים של אדמומיות."),
        ("אפשר לשלב כמה טיפולים?", "כן, אבל לא באותו יום. התוכנית קובעת את הסדר ואת המרווחים."),
        ("מה אם לא אהיה מרוצה?", "פגישת הביקורת אחרי שבועיים כלולה בכל טיפול. שם משווים צילומים ומחליטים יחד מה הלאה."),
    ]),
    ("מחירים ותשלום", [
        ("למה המחירים הם ״החל מ״?", "כי הכמות והעוצמה נקבעות בבדיקה. את המחיר הסופי מקבלים בכתב לפני הטיפול."),
        ("אפשר לשלם בתשלומים?", "כן, עד שלושה תשלומים בלי ריבית."),
        ("מה מדיניות הביטול?", "אפשר לבטל או להזיז תור עד 24 שעות לפני, בלי עלות."),
    ]),
]

POSTS = [
    dict(slug="filler-duration", title="כמה זמן מחזיקה חומצה היאלורונית", img="filler.webp", date="14 בדצמבר 2026", mins=3,
         lede="התשובה הקצרה: בין חצי שנה לשנה וחצי. התשובה הארוכה תלויה בשלושה דברים.",
         secs=[("האזור", "באזורים שזזים הרבה, כמו סביב הפה, החומר מתפרק מהר יותר. בלחיים ובקו הלסת הוא נשאר זמן רב יותר."),
               ("החומר", "יש חומצות רכות למראה עדין, וצפופות יותר לבניית נפח. הצפופות מחזיקות יותר, אבל הן לא מתאימות לכל אזור."),
               ("הגוף שלך", "קצב חילוף החומרים משפיע. מי שמתאמנת הרבה תראה לרוב תוצאה שדועכת מוקדם יותר."),
               ("מה עושים עם זה", "לא ממהרים לחדש. בביקורת משווים צילומים, ומוסיפים רק היכן שבאמת חסר.")]),
    dict(slug="laser-summer", title="לייזר בקיץ: מה מותר ומה עדיף לדחות", img="laser.webp", date="2 בדצמבר 2026", mins=3,
         lede="השמש הישראלית היא השיקול המרכזי. חלק מהטיפולים עוברים את הקיץ בשלום, ואחרים לא.",
         secs=[("מה אפשר", "טיפולים שטחיים ועדינים, עם הקפדה על מקדם הגנה גבוה, מתאימים גם ביולי."),
               ("מה עדיף לדחות", "טיפולים עמוקים לכתמים ולצלקות. עור שזה עתה טופל ונחשף לשמש עלול לפתח כתמים חדשים."),
               ("שיזוף זה עצירה", "לא מטפלים בלייזר בעור שזוף. מחכים שלושה עד ארבעה שבועות מהחשיפה האחרונה."),
               ("אז מתי", "אוקטובר עד מרץ הם החודשים הנוחים. מי שמתכננת סדרה כדאי שתתחיל בסתיו.")]),
    dict(slug="three-step-routine", title="שגרת טיפוח בשלושה צעדים, וזה מספיק", img="serum.webp", date="18 בנובמבר 2026", mins=2,
         lede="רוב המדפים עמוסים מדי. לעור בריא מספיקים שלושה צעדים, אם מתמידים בהם.",
         secs=[("ניקוי", "פעם ביום, בערב, עם תכשיר עדין. בבוקר מספיקים מים פושרים."),
               ("טיפול", "חומר פעיל אחד שמתאים לבעיה שלך. לא ארבעה במקביל."),
               ("הגנה", "מקדם הגנה כל בוקר, גם בחורף וגם במשרד. זה הצעד שעושה את ההבדל הגדול ביותר."),
               ("ומה עם כל השאר", "סרומים ומסכות הם תוספת. הם לא מחליפים שגרה פשוטה שמבצעים כל יום.")]),
]

HOURS = [("ראשון עד חמישי", "09:00 עד 19:00"), ("שישי", "09:00 עד 13:00"), ("שבת", "סגור")]
ADDRESS = "שדרות ההשכלה 9, תל אביב"

NAV = [("treatments.html", "טיפולים"), ("about.html", "הקליניקה"), ("testimonials.html", "המלצות"), ("faq.html", "שאלות ותשובות"), ("blog.html", "בלוג")]
HEADER = '''<header class="nav" id="nav">
  <a class="logo" href="index.html" aria-label="Liv, לעמוד הבית">Liv<i></i></a>
  <nav class="nav-links" aria-label="ניווט ראשי">
    ''' + "\n    ".join(f'<a href="{h}">{t}</a>' for h, t in NAV) + '''
  </nav>
  <a class="btn btn-dark btn-sm" href="book.html">לקביעת תור <span class="arr">←</span></a>
</header>'''


def nis(n):
    return "₪" + format(n, ",")


def crumbs(*trail):
    items = '<li><a href="index.html">בית</a></li>' + "".join(f'<li><a href="{h}">{t}</a></li>' if h else f'<li aria-current="page">{t}</li>' for h, t in trail)
    return f'<nav class="b-crumbs" aria-label="פירורי לחם"><ol>{items}</ol></nav>'


def hero(trail, eyebrow, title, lead, img=None, alt="", extra=""):
    art = f'<div class="lv-hero__art ph" data-clip><img src="img/{img}" alt="{alt}" width="1000" height="750" decoding="async"></div>' if img else ""
    return f'''<section class="lv-hero{" lv-hero--art" if img else ""}">
  <div class="wrap">
    {crumbs(*trail)}
    <div class="lv-hero__grid">
      <div>
        <p class="eyebrow"><i></i>{eyebrow}</p>
        <h1 class="lv-h1" data-lines>{title}</h1>
        <p class="lead" data-rise>{lead}</p>
        {extra}
      </div>
      {art}
    </div>
  </div>
</section>'''


def cta(title="נתחיל <em>בשיחה</em>", text="ייעוץ ראשון של 45 דקות, עם רופאת עור. בלי התחייבות להמשך."):
    return f'''<section class="lv-cta">
  <div class="wrap"><div class="lv-cta__box" data-scale>
    <h2 class="h2">{title}</h2>
    <p>{text}</p>
    <div class="lv-cta__row"><a class="btn btn-dark" href="book.html" data-magnet>לקביעת תור <span class="arr">←</span></a><a class="link" href="faq.html">שאלות ותשובות</a></div>
  </div></div>
</section>'''


def faq_list(items):
    return '<div class="faq">' + "".join(f'<details class="faq__i" data-rise><summary>{q}<i aria-hidden="true"></i></summary><div class="faq__a"><p>{a}</p></div></details>' for q, a in items) + "</div>"


def tcard(t):
    return f'''<a class="lv-card" href="treatment-{t["slug"]}.html" data-rise>
  <div class="ph"><img src="img/{t["img"]}" alt="{t["alt"]}" width="1000" height="750" loading="lazy" decoding="async"></div>
  <h3>{t["name"]}</h3><p>{t["short"]}</p>
  <span class="meta">{t["dur"]} דקות · החל מ-{nis(t["price"])}</span>
</a>'''


def quote(q, i=0):
    return f'<figure class="quote{" alt" if i % 3 == 1 else ""}" data-rise><blockquote>{q[0]}</blockquote><figcaption>{q[1]}<span>{q[2]}</span></figcaption></figure>'


def pcard(p):
    return f'''<a class="lv-post" href="blog-{p["slug"]}.html" data-rise>
  <div class="ph"><img src="img/{p["img"]}" alt="" width="1000" height="750" loading="lazy" decoding="async"></div>
  <span class="meta">{p["date"]} · {p["mins"]} דקות קריאה</span>
  <h3>{p["title"]}</h3><p>{p["lede"]}</p>
</a>'''


def pages():
    out = {}
    T = TREATMENTS

    rows = "".join(f'<tr><th scope="row"><a href="treatment-{t["slug"]}.html">{t["name"]}</a></th><td>{t["dur"]} דקות</td><td>{t["rec"]}</td><td>החל מ-{nis(t["price"])}</td></tr>' for t in T)
    out["treatments.html"] = ("טיפולים ומחירים", "כל הטיפולים בקליניקת Liv: טיפולי פנים, חומצה היאלורונית, לייזר, מיצוק וטיפול באקנה, עם משך ומחיר.",
        hero([(None, "טיפולים")], "טיפולים ומחירים", "חמישה טיפולים, <em>רופאה אחת</em>", "לא מציעות הכול. מציעות את מה שאנחנו עושות היטב, ואומרות בכנות מתי טיפול לא יעזור.") +
        f'''<section class="lv-sec"><div class="wrap"><div class="lv-cards">{"".join(tcard(t) for t in T)}</div></div></section>
<section class="lv-sec lv-sec--sand"><div class="wrap">
  <h2 class="h2" data-rise><span class="thin">מחירון</span> <em>בלי הפתעות</em></h2>
  <div class="lv-table" data-rise tabindex="0" role="group" aria-label="מחירון הטיפולים"><table>
    <thead><tr><th scope="col">טיפול</th><th scope="col">משך</th><th scope="col">החלמה</th><th scope="col">מחיר</th></tr></thead>
    <tbody><tr><th scope="row">ייעוץ ראשון</th><td>45 דקות</td><td>אין טיפול באותו יום</td><td>{nis(CONSULT["price"])}, מתקזז</td></tr>{rows}</tbody>
  </table></div>
  <p class="lv-note" data-rise>המחיר הסופי נקבע בייעוץ ונמסר בכתב לפני הטיפול. פגישת ביקורת אחרי שבועיים כלולה.</p>
</div></section>''' + cta())

    for i, t in enumerate(T):
        others = [x for x in T if x is not t][:3]
        facts = f'<dl class="lv-facts" data-rise><div><dt>משך</dt><dd>{t["dur"]} דקות</dd></div><div><dt>מחיר</dt><dd>החל מ-{nis(t["price"])}</dd></div><div><dt>החלמה</dt><dd>{t["rec"]}</dd></div></dl>'
        out[f'treatment-{t["slug"]}.html'] = (t["name"], f'{t["name"]} בקליניקת Liv: {t["short"]} משך הטיפול {t["dur"]} דקות.',
            hero([("treatments.html", "טיפולים"), (None, t["name"])], f"טיפול {i + 1:02d}", t["name"], t["short"], t["img"], t["alt"],
                 f'<div class="lv-hero__cta" data-rise><a class="btn btn-dark" href="book.html?t={t["slug"]}" data-magnet>לקביעת תור <span class="arr">←</span></a></div>') +
            f'''<section class="lv-sec"><div class="wrap lv-split">
  <div><h2 class="h2" data-rise><span class="thin">איך זה</span> <em>עובד</em></h2><p class="lv-big" data-rise>{t["intro"]}</p>{facts}</div>
  <div class="lv-fit" data-rise><h3>למי זה מתאים</h3><ul>{"".join(f"<li>{x}</li>" for x in t["fits"])}</ul></div>
</div></section>
<section class="lv-sec lv-sec--ink"><div class="wrap">
  <h2 class="h2" data-rise><span class="thin">שלושה</span> <em>שלבים</em></h2>
  <div class="lv-wheel" data-wheel><div class="lv-wheel__ring" aria-hidden="true"><svg viewBox="0 0 200 200"><circle class="base" cx="100" cy="100" r="94"/><circle class="prog" cx="100" cy="100" r="94" pathLength="1"/></svg><span class="lv-wheel__n">01</span></div>
  <ol class="lv-steps">{"".join(f'<li><b>{n + 1:02d}</b><h3>{a}</h3><p>{b}</p></li>' for n, (a, b) in enumerate(t["steps"]))}</ol></div>
</div></section>
<section class="lv-sec"><div class="wrap lv-narrow">
  <h2 class="h2" data-rise><span class="thin">שאלות</span> <em>נפוצות</em></h2>
  {faq_list(t["faqs"])}
</div></section>
<section class="lv-sec lv-sec--sand"><div class="wrap">
  <h2 class="h2" data-rise><span class="thin">טיפולים</span> <em>נוספים</em></h2>
  <div class="lv-cards">{"".join(tcard(x) for x in others)}</div>
</div></section>''' + cta())

    out["about.html"] = ("הקליניקה", "Liv היא קליניקה פרטית לאסתטיקה רפואית בתל אביב, בניהול ד״ר מאיה לב, רופאת עור.",
        hero([(None, "הקליניקה")], "הקליניקה", "קליניקה קטנה, <em>בכוונה</em>", "חדר טיפולים אחד, רופאה אחת, ולא יותר משמונה מטופלות ביום. ככה יש זמן להקשיב.", "room.webp", "פינת המתנה בקליניקה") +
        '''<section class="lv-sec"><div class="wrap lv-split">
  <div class="lv-portrait ph" data-clip><img src="img/hero.webp" alt="אור חלון רך בחדר הטיפולים" width="1100" height="1467" loading="lazy" decoding="async"></div>
  <div>
    <h2 class="h2" data-rise><span class="thin">ד״ר</span> <em>מאיה לב</em></h2>
    <p class="lv-big" data-rise>רופאת עור עם 14 שנות ניסיון. פתחה את Liv אחרי עשור במחלקת עור, כדי לעבוד לאט יותר ועם פחות מטופלות.</p>
    <p data-rise>״רוב מי שמגיעה אליי לא צריכה את מה שהיא חושבת שהיא צריכה. התפקיד שלי הוא להגיד את זה, גם כשזה אומר שהיא תצא בלי טיפול.״</p>
    <dl class="lv-nums"><div data-rise><dt data-count="14">14</dt><dd>שנות ניסיון</dd></div><div data-rise><dt data-count="45">45</dt><dd>דקות לייעוץ ראשון</dd></div><div data-rise><dt data-count="8">8</dt><dd>מטופלות ביום, לכל היותר</dd></div></dl>
  </div>
</div></section>
<section class="lv-sec lv-sec--ink"><div class="wrap">
  <h2 class="h2" data-rise><span class="thin">ארבעה דברים</span> <em>שלא נתפשר עליהם</em></h2>
  <div class="lv-wheel" data-wheel><div class="lv-wheel__ring" aria-hidden="true"><svg viewBox="0 0 200 200"><circle class="base" cx="100" cy="100" r="94"/><circle class="prog" cx="100" cy="100" r="94" pathLength="1"/></svg><span class="lv-wheel__n">01</span></div><ol class="lv-steps lv-steps--4"><li><b>01</b><h3>רופאה, לא מכשיר</h3><p>כל הזרקה וכל לייזר נעשים בידי רופאת עור.</p></li><li><b>02</b><h3>פחות זה יותר</h3><p>מתחילים בכמות הקטנה ביותר, ומוסיפים רק אם צריך.</p></li><li><b>03</b><h3>מחיר לפני טיפול</h3><p>יוצאים מהייעוץ עם תוכנית כתובה ועם מחיר סופי.</p></li><li><b>04</b><h3>ביקורת כלולה</h3><p>פגישת מעקב אחרי שבועיים היא חלק מהטיפול.</p></li></ol></div>
</div></section>''' + cta())

    out["testimonials.html"] = ("המלצות", "מטופלות של קליניקת Liv מספרות על הייעוץ, על הטיפול ועל התוצאה.",
        hero([(None, "המלצות")], "המלצות", "מטופלות <em>מספרות</em>", "לא ביקשנו מאף אחת לכתוב. אלה דברים שנאמרו בפגישות הביקורת, ופורסמו באישור.") +
        f'<section class="lv-sec"><div class="wrap"><div class="quotes quotes--wall">{"".join(quote(q, i) for i, q in enumerate(QUOTES))}</div></div></section>' + cta("הסיפור הבא <em>שלך</em>"))

    groups = "".join(f'<div class="faq-group"><h2 class="lv-h3" data-rise>{g}</h2>{faq_list(items)}</div>' for g, items in FAQ)
    out["faq.html"] = ("שאלות ותשובות", "תשובות לשאלות נפוצות על הייעוץ הראשון, על הטיפולים, על המחירים ועל ביטול תור בקליניקת Liv.",
        hero([(None, "שאלות ותשובות")], "שאלות ותשובות", "כל מה ששואלות <em>לפני</em>", "לא מצאת תשובה? בייעוץ הראשון יש 45 דקות בדיוק בשביל זה.") +
        f'<section class="lv-sec"><div class="wrap lv-narrow">{groups}</div></section>' + cta())

    out["blog.html"] = ("בלוג", "מאמרים קצרים של קליניקת Liv על טיפוח, על הזרקות ועל לייזר, בלי הבטחות ובלי מילים גדולות.",
        hero([(None, "בלוג")], "בלוג", "דברים שכדאי <em>לדעת</em>", "מאמרים קצרים, בגובה העיניים. בלי הבטחות ובלי מילים גדולות.") +
        f'<section class="lv-sec"><div class="wrap"><div class="lv-posts">{"".join(pcard(p) for p in POSTS)}</div></div></section>' + cta())

    for p in POSTS:
        rest = [x for x in POSTS if x is not p]
        body = "".join(f'<h2 data-rise>{h}</h2><p data-rise>{b}</p>' for h, b in p["secs"])
        out[f'blog-{p["slug"]}.html'] = (p["title"], p["lede"],
            f'''<article class="lv-article">
  <div class="wrap lv-narrow">
    {crumbs(("blog.html", "בלוג"), (None, p["title"]))}
    <p class="meta">{p["date"]} · {p["mins"]} דקות קריאה · ד״ר מאיה לב</p>
    <h1 class="lv-h1 lv-h1--post" data-lines>{p["title"]}</h1>
    <p class="lv-big" data-rise>{p["lede"]}</p>
  </div>
  <div class="wrap"><div class="lv-article__art ph" data-clip><img src="img/{p["img"]}" alt="" width="1000" height="750" decoding="async"></div></div>
  <div class="wrap lv-narrow lv-prose">{body}
    <p class="lv-note" data-rise>המאמר הוא מידע כללי ואינו תחליף לייעוץ אישי אצל רופאה.</p>
  </div>
</article>
<section class="lv-sec lv-sec--sand"><div class="wrap">
  <h2 class="h2" data-rise><span class="thin">עוד</span> <em>לקרוא</em></h2>
  <div class="lv-posts lv-posts--2">{"".join(pcard(x) for x in rest)}</div>
</div></section>''' + cta())

    out["book.html"] = ("קביעת תור", "קביעת תור לייעוץ או לטיפול בקליניקת Liv: בוחרים טיפול, יום ושעה.",
        f'''<section class="lv-hero lv-hero--book"><div class="wrap">
  {crumbs((None, "קביעת תור"))}
  <p class="eyebrow"><i></i>קביעת תור</p>
  <h1 class="lv-h1" data-lines>שלושה צעדים, <em>ונפגשות</em></h1>
  <div class="bk" data-booking><noscript><p>קביעת התור דורשת JavaScript. אפשר להשאיר פרטים ב<a href="contact.html">עמוד יצירת הקשר</a>.</p></noscript></div>
</div></section>''')

    hours = "".join(f"<div><dt>{d}</dt><dd>{h}</dd></div>" for d, h in HOURS)
    out["contact.html"] = ("יצירת קשר", "שעות הפעילות, הכתובת ודרכי ההגעה לקליניקת Liv בתל אביב, וטופס לחזרה טלפונית.",
        hero([(None, "יצירת קשר")], "יצירת קשר", "נשמח <em>לדבר</em>", "השאירי פרטים ונחזור אלייך, או קבעי תור ישירות ביומן.") +
        f'''<section class="lv-sec"><div class="wrap lv-split">
  <div>
    <h2 class="lv-h3" data-rise>שעות פעילות</h2>
    <dl class="lv-hours" data-rise>{hours}</dl>
    <h2 class="lv-h3" data-rise>איפה אנחנו</h2>
    <p data-rise>{ADDRESS}. קומה 3, עם מעלית. חניון ציבורי במרחק שתי דקות הליכה.</p>
    <p data-rise><a class="btn btn-line" href="book.html" data-magnet>לקביעת תור ביומן <span class="arr">←</span></a></p>
  </div>
  <div class="lv-formbox" data-rise>
    <h2 class="lv-h3">שנחזור אלייך?</h2>
    <form class="form" id="form" novalidate data-lead data-next="thank-you.html">
      <label>שם מלא<input name="name" autocomplete="name" required></label>
      <label>טלפון<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required></label>
      <div class="b-hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <label class="b-consent"><input type="checkbox" name="consent" required><span>קראתי ואני מסכים/ה ל<a href="privacy.html">מדיניות הפרטיות</a>, ומאשר/ת שהפרטים שמסרתי ישמשו ליצירת קשר בלבד. *</span></label>
      <button class="btn btn-dark" type="submit">שלחי ונחזור אלייך <span class="arr">←</span></button>
    </form>
  </div>
</div></section>''')
    return out


def data_js():
    items = [dict(slug=CONSULT["slug"], name=CONSULT["name"], img=CONSULT["img"], dur=CONSULT["dur"], price=CONSULT["price"], short=CONSULT["short"])]
    items += [dict(slug=t["slug"], name=t["name"], img=t["img"], dur=t["dur"], price=t["price"], short=t["short"]) for t in TREATMENTS]
    return "/* נוצר על ידי _base/build.py מתוך liv_pages.py. לא לערוך כאן. */\nwindow.LIV = " + json.dumps(dict(treatments=items, address=ADDRESS), ensure_ascii=False) + ";\n"
