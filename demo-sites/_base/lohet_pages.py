"""העמודים הפנימיים של לוהט: סניף, שאלות ותשובות, אלרגנים, מועדון, אירועים ועבודה.

build.py עוטף כל גוף ב-b-page הרגיל, עם ההדר והפוטר של האתר.
אין כאן מספר טלפון: העסק בדיוני, ומספר מומצא עלול להיות של מישהו אמיתי.
הטפסים לא שולחים כלום. הכפתור שלהם הוא type=button, כדי שגם בלי JS שום פרט לא יגיע לכתובת העמוד.
"""

ADDRESS = "רחוב הנפחים 12, תל אביב"
HOURS = [("ראשון עד חמישי", "12:00 עד 02:00"), ("שישי ושבת", "13:00 עד 03:00")]
MORE = [("branch.html", "הסניף"), ("faq.html", "שאלות ותשובות"), ("allergens.html", "אלרגנים"), ("club.html", "המועדון"), ("events.html", "אירועים"), ("careers.html", "עבודה אצלנו")]
NOTE = '<p class="b-fine" data-note>אתר קונספט: הפרטים שהקלדתם לא נשלחו ולא נשמרו.</p>'
FAB = '<a class="lo-fab" href="index.html#menu">להתחיל הזמנה</a>'
WAZE = "https://waze.com/ul?q=%D7%94%D7%A0%D7%A4%D7%97%D7%99%D7%9D%2012%20%D7%AA%D7%9C%20%D7%90%D7%91%D7%99%D7%91&navigate=yes"
GMAPS = "https://www.google.com/maps/search/?api=1&query=%D7%94%D7%A0%D7%A4%D7%97%D7%99%D7%9D%2012%20%D7%AA%D7%9C%20%D7%90%D7%91%D7%99%D7%91"

def _map():
    """מפת רחובות בסגנון של אפליקציות המפות: רקע בהיר, רחובות לבנים, ציר צהוב, גינה ירוקה וסיכה אדומה.
    הרחובות בדיוניים כמו הכתובת, ולכן המפה מצוירת ולא מוטמעת: למפה אמיתית אין איפה לשים את הסיכה."""
    import math, random
    rnd = random.Random(12)
    xs = [-150, -20, 110, 240, 400, 530, 660, 790]
    ys = [-90, 20, 125, 235, 345, 455, 560]
    MAIN = 400
    park = (110, 235)
    out = ['<rect x="-300" y="-300" width="1240" height="1020" fill="#F3F1EC"/>']
    for a, b in zip(xs, xs[1:]):
        for c, d in zip(ys, ys[1:]):
            if (a, c) == park:
                out.append(f'<rect x="{a + 9}" y="{c + 9}" width="{b - a - 18}" height="{d - c - 18}" rx="10" fill="#CDE9D2"/>')
                continue
            x = a + 12
            while x < b - 30:
                w = min(rnd.choice([26, 34, 44, 56]), b - 12 - x)
                for row in (0, 1):
                    if rnd.random() < .14 or w < 14:
                        continue
                    h = rnd.randint(26, (d - c) // 2 - 16)
                    y = c + 12 if row == 0 else d - 12 - h
                    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#E7E3DC"/>')
                x += w + 5
    for casing, fill, wide in (("#DADCE0", None, 3), (None, "#FFFFFF", 0)):
        col = casing or fill
        for y in ys:
            out.append(f'<path d="M-300 {y}H940" stroke="{col}" stroke-width="{11 + wide}"/>')
        for x in xs:
            if x != MAIN:
                out.append(f'<path d="M{x} -300V720" stroke="{col}" stroke-width="{11 + wide}"/>')
    out.append(f'<path d="M{MAIN} -300V720" stroke="#F1C56B" stroke-width="22"/><path d="M{MAIN} -300V720" stroke="#FCE8A6" stroke-width="18"/>')
    lab = 'font-family="Rubik,Arial,sans-serif" font-size="11" fill="#6F757B" text-anchor="middle"'
    for x, y, t in ((175, 239, "הנפחים"), (590, 239, "הנפחים"), (175, 129, "המפוח"), (470, 349, "הסדן")):
        out.append(f'<text x="{x}" y="{y}" {lab}>{t}</text>')
    out.append(f'<text transform="translate({MAIN + 4} 70) rotate(90)" {lab} fill="#8A6D1C" font-weight="500">דרך הפלדה</text>')
    out.append(f'<text transform="translate(244 300) rotate(90)" {lab}>האש</text>')
    A = math.radians(-12)
    def rot(x, y):
        dx, dy = x - 320, y - 210
        return round(320 + dx * math.cos(A) - dy * math.sin(A), 1), round(210 + dx * math.sin(A) + dy * math.cos(A), 1)
    halo = 'stroke="#fff" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke"'
    px, py = rot(322, 212)
    gx, gy = rot(175, 290)
    kx, ky = rot(585, 285)
    bx, by = rot(300, 262)
    over = ""
    over += f'<text x="{gx}" y="{gy}" font-family="Rubik,Arial,sans-serif" font-size="11.5" font-weight="500" fill="#3C8046" text-anchor="middle" {halo}>גינת הסדן</text>'
    over += f'<g transform="translate({kx} {ky})"><circle r="9" fill="#4B7BE5"/><text y="4" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">P</text><text y="24" font-family="Rubik,Arial,sans-serif" font-size="11" font-weight="500" fill="#3D63B8" text-anchor="middle" {halo}>חניון הנפחים</text></g>'
    over += f'<g transform="translate({bx} {by})"><circle r="7" fill="#F29D38"/><circle r="2.4" fill="#fff"/><text y="21" font-family="Rubik,Arial,sans-serif" font-size="11" font-weight="500" fill="#B4671A" text-anchor="middle" {halo}>המאפייה ממול</text></g>'
    over += f'<g transform="translate({px} {py})"><ellipse rx="9" ry="3.5" fill="#000" opacity=".22"/><path d="M0 0c-10-14-17-23-17-33a17 17 0 1 1 34 0c0 10-7 19-17 33z" fill="#EA4335" stroke="#B31412" stroke-width="1.2"/><circle cy="-33" r="6" fill="#B31412"/><text x="26" y="-27" font-family="Rubik,Arial,sans-serif" font-size="16" font-weight="700" fill="#C5221F" text-anchor="end" direction="rtl" {halo}>לוהט</text><text x="26" y="-12" font-family="Rubik,Arial,sans-serif" font-size="11" fill="#5F6368" text-anchor="end" direction="rtl" {halo}>סמאש בורגר</text></g>'
    return ('<svg viewBox="0 0 640 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="מפה: לוהט ברחוב הנפחים 12, מול המאפייה וליד חניון הנפחים">'
            '<g transform="rotate(-12 320 210)" fill="none">' + "".join(out) + "</g>" + over + "</svg>")


MAP = _map()


def field(label, name, kind="text", extra=""):
    return f'<label>{label}<input name="{name}" type="{kind}" required {extra}></label>'


def select(label, name, options):
    opts = "".join(f"<option>{o}</option>" for o in options)
    return f'<label>{label}<select name="{name}" required><option value="">בחרו</option>{opts}</select></label>'


def form(fields, button, done_title, done_text):
    return f'''<form class="lo-form" data-demo-form novalidate>
        {"".join(fields)}
        <button class="btn" type="button" data-send>{button}</button>
        <p class="lo-form__fine">אתר קונספט · שום דבר לא נשלח.</p>
      </form>
      <div class="lo-done" data-done hidden tabindex="-1"><h3>{done_title}</h3><p>{done_text}</p>{NOTE}</div>'''


def branch(crumbs):
    hours = "".join(f'<tr><th scope="row">{d}</th><td>{h}</td></tr>' for d, h in HOURS)
    facts = [
        ("חניה", "חניון הנפחים, שתי דקות הליכה. אחרי 19:00 יש חניה ברחוב."),
        ("נגישות", "כניסה בלי מדרגות, שירותים נגישים ותפריט באותיות גדולות בדלפק."),
        ("ישיבה", "30 מקומות בפנים ו-12 על המדרכה. לא מזמינים מקום, פשוט באים."),
        ("משלוחים", "לכל תל אביב, 35 דקות בממוצע. מינימום ₪70 ודמי משלוח ₪12."),
        ("כשרות", "לא כשר. בשר וגבינה נצרבים על אותה פלטה."),
        ("כלבים", "מוזמנים למדרכה. יש קערת מים ליד הדלת."),
    ]
    dl = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in facts)
    return f'''{crumbs("הסניף")}
    <p class="b-lede">{ADDRESS}. פלטה אחת, דלפק שרואים ממנו הכול, ושולחנות שיוצאים למדרכה כשמתחמם.</p>
    <p class="lo-open" data-open>פתוחים כל יום, עד אחרי חצות</p>
    <div class="lo-grid two">
      <div class="lo-map" data-map>
        <div class="lo-map__view">{MAP}</div>
        <div class="lo-map__card"><strong>לוהט</strong><span>{ADDRESS}</span><a href="{GMAPS}" rel="noopener" target="_blank">הצגת מפה גדולה יותר<span class="sr-only"> (נפתח בלשונית חדשה)</span></a></div>
        <div class="lo-map__zoom"><button type="button" data-zoom="1" aria-label="הגדלת המפה">+</button><button type="button" data-zoom="-1" aria-label="הקטנת המפה" disabled>−</button></div>
        <span class="lo-map__att">מפה להמחשה</span>
      </div>
      <div class="lo-card">
        <h2>איך מגיעים</h2>
        <p>{ADDRESS}. הפינה עם השלט הירוק והתור.</p>
        <div class="lo-actions"><a class="btn sm" href="{WAZE}" rel="noopener" target="_blank">ניווט ב-Waze<span class="sr-only"> (נפתח בלשונית חדשה)</span></a><a class="btn sm ghost" href="{GMAPS}" rel="noopener" target="_blank">Google Maps<span class="sr-only"> (נפתח בלשונית חדשה)</span></a></div>
        <table class="lo-hours"><caption>שעות פתיחה</caption><tbody>{hours}</tbody></table>
      </div>
    </div>
    <section class="lo-sec"><h2>טוב לדעת לפני שבאים</h2><dl class="lo-dl">{dl}</dl></section>
    <div class="lo-actions lo-end"><a class="btn" href="index.html#menu">להזמין עכשיו</a><a class="btn ghost" href="faq.html">שאלות ותשובות</a></div>
    {FAB}'''


FAQ = [
    ("הזמנות ומשלוחים", [
        ("לאן אתם שולחים, וכמה זמן זה לוקח?", "לכל תל אביב. 35 דקות בממוצע, ובשישי בערב קרוב ל-50. אחרי התשלום נפתח מעקב שמראה איפה ההזמנה בכל רגע."),
        ("יש מינימום הזמנה?", "במשלוח המינימום הוא ₪70, ודמי המשלוח ₪12. באיסוף עצמי אין מינימום ואין דמי משלוח."),
        ("אפשר לשנות מנה?", "כן. בכל בורגר לוחצים על ״מה יש בפנים?״, מוציאים או מוסיפים רכיבים, והמחיר מתעדכן מיד. מה שבניתם הוא מה שמגיע."),
        ("איך משלמים?", "באתר בכרטיס אשראי. בסניף גם במזומן."),
        ("ההזמנה איחרה. מה עכשיו?", "הזמנה שהגיעה אחרי יותר מ-60 דקות, דמי המשלוח חוזרים אליכם לכרטיס. לא צריך לבקש."),
    ]),
    ("האוכל", [
        ("אתם כשרים?", "לא. בשר וגבינה נצרבים על אותה פלטה."),
        ("יש משהו לצמחונים ולטבעונים?", "כל בורגר אפשר לקבל עם קציצת פטריות ועדשים במקום הבשר, באותו מחיר. לגרסה טבעונית מורידים את הגבינה ומחליפים את הרוטב לטחינה חריפה. כותבים את זה בהערה למטבח."),
        ("יש לחמנייה בלי גלוטן?", "יש, בתוספת ₪6. היא נצרבת על אותה פלטה, ולכן לא מתאימה לחולי צליאק."),
        ("ומה לילדים?", "ארוחת ילדים: סמאש יחיד עם צ'דר, צ'יפס קטן ולימונדה, ₪42. בלי חריף ובלי הפתעות."),
        ("יש לי אלרגיה. מה בטוח לי?", 'ב<a href="allergens.html">טבלת האלרגנים</a> מסומן מה יש בכל מנה. המטבח קטן, ולכן באלרגיה קשה מדברים עם הצוות לפני שמזמינים.'),
    ]),
    ("המקום", [
        ("צריך להזמין מקום?", "לא. באים, מזמינים בדלפק ומתיישבים. בשישי בצהריים יש תור של עשר דקות בערך."),
        ("אפשר להזמין אתכם לאירוע?", 'כן, הפלטה נוסעת. כל הפרטים ב<a href="events.html">עמוד האירועים</a>.'),
        ("אתם מחפשים עובדים?", 'כמעט תמיד. התפקידים הפתוחים ב<a href="careers.html">עמוד העבודה אצלנו</a>.'),
    ]),
]


def faq(crumbs):
    groups = "".join(
        f'<section class="lo-sec"><h2>{g}</h2>' + "".join(f'<details class="lo-q"><summary>{q}</summary><div><p>{a}</p></div></details>' for q, a in items) + "</section>"
        for g, items in FAQ)
    return f'''{crumbs("שאלות ותשובות")}
    <p class="b-lede">כל מה ששואלים אותנו בדלפק, בסדר שבו שואלים.</p>
    {groups}
    <div class="lo-actions lo-end"><a class="btn" href="index.html#menu">לתפריט</a><a class="btn ghost" href="branch.html">איך מגיעים</a></div>
    {FAB}'''


ALLERGENS = ["גלוטן", "חלב", "ביצים", "שומשום", "סויה", "חרדל"]
DISHES = [
    ("הקלאסי", "110101", "img/classic.webp"), ("המעושן", "110111", "img/bacon.webp"), ("החריף", "111100", "img/spicy.webp"), ("הפטריות", "111100", "img/mushroom.webp"),
    ("ארוחת ילדים", "110100", "img/ico/burger.svg"), ("צ'יפס כפול טיגון", "000000", "img/ico/fries.svg"), ("טבעות בצל", "100000", "img/ico/rings.svg"),
    ("מילקשייק וניל", "010000", "img/ico/shake.svg"), ("לימונדה נענע", "000000", "img/ico/lemonade.svg"),
]


def allergens(crumbs):
    head = "".join(f'<th scope="col">{a}</th>' for a in ALLERGENS)
    rows = "".join(
        f'<tr><th scope="row"><img class="lo-thumb{" art" if pic.endswith(".svg") else ""}" src="{pic}" alt="" width="52" height="52" loading="lazy">{name}</th>' + "".join(f'<td class="{"y" if c == "1" else "n"}"><span class="sr-only">{"מכיל" if c == "1" else "לא מכיל"}</span></td>' for c in bits) + "</tr>"
        for name, bits, pic in DISHES)
    return f'''{crumbs("אלרגנים")}
    <p class="b-lede">מה יש בכל מנה, כמו שהיא מופיעה בתפריט. עיגול מלא אומר שהמנה מכילה את האלרגן.</p>
    <div class="lo-tablewrap" role="region" aria-label="טבלת אלרגנים, אפשר לגלול לצדדים" tabindex="0">
      <table class="lo-table"><thead><tr><th scope="col">מנה</th>{head}</tr></thead><tbody>{rows}</tbody></table>
    </div>
    <div class="lo-grid two lo-sec">
      <div class="lo-card pink"><h2>שיניתם את המנה?</h2><p>הטבלה נכונה למנה כמו שהיא בתפריט. כשמוסיפים או מוציאים רכיב ב״מה יש בפנים?״, גם האלרגנים משתנים. צ'דר, גבינה שוויצרית וגבינה חריפה מכילים חלב. המיונזים מכילים ביצים.</p></div>
      <div class="lo-card"><h2>מטבח אחד, פלטה אחת</h2><p>כל המנות נצרבות על אותה פלטה ומטוגנות באותו שמן, ולכן בכל מנה ייתכנו עקבות של כל האלרגנים שבטבלה. באלרגיה קשה מדברים עם הצוות לפני שמזמינים.</p></div>
    </div>
    <div class="lo-actions lo-end"><a class="btn" href="index.html#menu">לתפריט</a><a class="btn ghost" href="faq.html">שאלות ותשובות</a></div>
    {FAB}'''


def club(crumbs):
    stamps = "".join(f'<li><span class="sr-only">חותמת {i} מתוך 10</span></li>' for i in range(1, 11))
    months = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"]
    perks = [("הבורגר העשירי עלינו", "כל בורגר הוא חותמת. בעשירית אנחנו משלמים."), ("מילקשייק ביום ההולדת", "כל חודש יום ההולדת שלכם, לא רק ביום עצמו."), ("מנות חדשות לפני כולם", "חברי המועדון טועמים יומיים לפני שהמנה עולה לתפריט.")]
    cards = "".join(f'<div class="lo-card{" pink" if i == 1 else ""}"><span class="lo-num">0{i + 1}</span><h2>{t}</h2><p>{d}</p></div>' for i, (t, d) in enumerate(perks))
    return f'''{crumbs("המועדון")}
    <p class="b-lede">מועדון הלוהטים. בלי אפליקציה ובלי נקודות שצריך מחשבון כדי להבין. אוכלים, מקבלים חותמת.</p>
    <div class="lo-grid three">{cards}</div>
    <section class="lo-sec lo-grid two">
      <div class="lo-stamp" data-club>
        <div class="lo-stamp__top"><span>לוהט<b>.</b></span><span data-club-name>השם שלכם כאן</span></div>
        <ol class="lo-stamp__dots">{stamps}</ol>
        <p class="lo-stamp__msg" data-club-msg aria-live="polite">עוד 9 בורגרים, והעשירי עלינו.</p>
        <button class="btn sm" type="button" data-club-eat>אכלתי עוד בורגר</button>
      </div>
      <div class="lo-card">
        <h2>מצטרפים בחצי דקה</h2>
        {form([field("שם פרטי", "first", "text", 'autocomplete="given-name"'), field("טלפון", "phone", "tel", 'inputmode="tel" autocomplete="tel"'), select("חודש יום ההולדת", "month", months)], "להצטרף למועדון", "אתם בפנים.", "הכרטיס שלכם מחכה כאן לצד. תלחצו עליו כל פעם שאכלתם בורגר.")}
      </div>
    </section>
    {FAB}'''


def events(crumbs):
    packs = [("משרד רעב", "עד 40 אנשים", 65, "סמאש קלאסי, צ'יפס ולימונדה. מגיעים, מקימים פלטה, ותוך שעה כולם אכלו."), ("יום הולדת", "עד 80 אנשים", 78, "שלושה בורגרים לבחירה, טבעות בצל ומילקשייק. הפלטה עובדת שעתיים."), ("חתונה באמצע הלילה", "100 אנשים ומעלה", 92, "כל התפריט, צוות של ארבעה ופלטה כפולה. מגיעים ב-01:00, כשכולם שוב רעבים.")]
    cards = "".join(f'<div class="lo-card{" pink" if i == 1 else ""}"><span class="lo-num">{size}</span><h2>{t}</h2><p>{d}</p><strong class="lo-price">₪{p} לאדם</strong></div>' for i, (t, size, p, d) in enumerate(packs))
    radios = "".join(f'<label class="lo-pick"><input type="radio" name="pack" value="{p}"{" checked" if i == 0 else ""}><span>{t}</span></label>' for i, (t, _, p, _) in enumerate(packs))
    return f'''{crumbs("אירועים")}
    <p class="b-lede">הפלטה נוסעת. אנחנו מגיעים עם הברזל, הבשר והלחמניות, ומועכים אצלכם מול האורחים.</p>
    <div class="lo-grid three">{cards}</div>
    <section class="lo-sec lo-grid two">
      <div class="lo-card lime" data-calc>
        <h2>כמה זה יוצא בערך</h2>
        <fieldset class="lo-picks"><legend>סוג האירוע</legend>{radios}</fieldset>
        <label>כמה אנשים<input type="range" name="people" min="20" max="250" step="5" value="60"></label>
        <p class="lo-calc" aria-live="polite"><span data-calc-people>60</span> אנשים · <strong data-calc-total>₪3,900</strong></p>
        <p class="lo-form__fine">הערכה בלבד. המחירים להמחשה.</p>
      </div>
      <div class="lo-card">
        <h2>ספרו לנו על האירוע</h2>
        {form([field("שם מלא", "name", "text", 'autocomplete="name"'), field("טלפון", "phone", "tel", 'inputmode="tel" autocomplete="tel"'), field("תאריך האירוע", "date", "date"), select("סוג האירוע", "kind", [t for t, _, _, _ in packs] + ["משהו אחר"])], "לקבל הצעת מחיר", "קיבלנו.", "חוזרים אליכם תוך יום עסקים עם הצעה כתובה.")}
      </div>
    </section>
    {FAB}'''


def careers(crumbs):
    roles = [("צוות פלטה", "משמרות ערב ולילה", "מועכים, צורבים, מרכיבים. מלמדים הכול בשבוע הראשון."), ("שליחים ושליחות", "קטנוע משלכם או שלנו", "תל אביב בלבד, מסלולים קצרים, והטיפים כולם שלכם."), ("צוות דלפק", "משמרות צהריים וערב", "הפנים של המקום. לוקחים הזמנות וזוכרים שמות."), ("ניהול משמרת", "משרה מלאה", "אחריות על הפלטה, הצוות והקופה. דורש שנה של ניסיון במטבח.")]
    cards = "".join(f'<li class="lo-role"><div><h3>{t}</h3><p>{d}</p></div><span>{h}</span></li>' for t, h, d in roles)
    perks = [("ארוחה בכל משמרת", "כל התפריט, כולל המילקשייק."), ("טיפים מלאים", "מתחלקים שווה בין כל מי שעבד במשמרת."), ("סידור שנקבע שבועיים מראש", "כדי שאפשר יהיה גם לחיות.")]
    plist = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in perks)
    return f'''{crumbs("עבודה אצלנו")}
    <p class="b-lede">המטבח קטן, חם ורועש, והצוות נשאר שנים. אם זה נשמע לכם טוב, יש מקום.</p>
    <section><h2 class="b-h2">תפקידים פתוחים</h2><ul class="lo-roles">{cards}</ul></section>
    <section class="lo-sec lo-grid two">
      <div><h2>מה מקבלים</h2><dl class="lo-dl">{plist}</dl></div>
      <div class="lo-card">
        <h2>שולחים פרטים</h2>
        {form([field("שם מלא", "name", "text", 'autocomplete="name"'), field("טלפון", "phone", "tel", 'inputmode="tel" autocomplete="tel"'), select("התפקיד", "role", [t for t, _, _ in roles]), select("מתי אפשר להתחיל", "start", ["מיד", "תוך שבועיים", "תוך חודש"])], "לשלוח", "תודה.", "מנהל המשמרת מתקשר השבוע, בדרך כלל אחרי הצהריים.")}
      </div>
    </section>
    {FAB}'''


def pages(crumbs):
    return {
        "branch.html": ("הסניף", "לוהט ברחוב הנפחים 12 בתל אביב: שעות פתיחה, חניה, נגישות ואיך מגיעים.", branch(crumbs)),
        "faq.html": ("שאלות ותשובות", "משלוחים, מינימום הזמנה, כשרות, צמחוני וטבעוני, ילדים ואלרגיות בלוהט.", faq(crumbs)),
        "allergens.html": ("אלרגנים", "טבלת האלרגנים של כל המנות בתפריט של לוהט.", allergens(crumbs)),
        "club.html": ("המועדון", "מועדון הלוהטים: הבורגר העשירי עלינו, מילקשייק ביום ההולדת ומנות חדשות לפני כולם.", club(crumbs)),
        "events.html": ("אירועים", "הפלטה של לוהט מגיעה למשרד, ליום ההולדת ולחתונה. חבילות ומחיר משוער.", events(crumbs)),
        "careers.html": ("עבודה אצלנו", "התפקידים הפתוחים בלוהט ומה מקבלים מי שעובד אצלנו.", careers(crumbs)),
    }
