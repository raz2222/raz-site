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

MAP = '''<svg viewBox="0 0 420 320" aria-hidden="true" focusable="false">
  <rect width="420" height="320" fill="#1E3A19"/>
  <g fill="#254A1F"><rect x="20" y="20" width="120" height="84"/><rect x="170" y="20" width="110" height="84"/><rect x="310" y="20" width="90" height="84"/><rect x="20" y="134" width="120" height="70"/><rect x="310" y="134" width="90" height="70"/><rect x="20" y="234" width="120" height="66"/><rect x="170" y="234" width="110" height="66"/><rect x="310" y="234" width="90" height="66"/></g>
  <rect x="170" y="134" width="110" height="70" fill="#D1FE17"/>
  <g stroke="#F8F5EC" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" opacity=".55"><path d="M0 119h420M0 219h420M155 0v320M295 0v320"/></g>
  <g fill="#1E3A19"><rect x="48" y="109" width="64" height="20"/><rect x="326" y="209" width="60" height="20"/></g>
  <g font-family="Rubik,sans-serif" font-weight="700" font-size="13" fill="#F8F5EC" text-anchor="middle"><text x="80" y="124">הנפחים</text><text x="356" y="224">הפלדה</text></g>
  <g transform="translate(225 150)"><path d="M0 34C-18 12-22 2-22-8a22 22 0 0 1 44 0c0 10-4 20-22 42z" fill="#12220F"/><circle cy="-8" r="9" fill="#F2C4E4"/></g>
  <text x="225" y="196" font-family="Rubik,sans-serif" font-weight="900" font-size="15" fill="#12220F" text-anchor="middle">לוהט · 12</text>
</svg>'''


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
      <figure class="lo-map">{MAP}<figcaption>מפה מאוירת, לא בקנה מידה</figcaption></figure>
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
    ("הקלאסי", "110101"), ("המעושן", "110111"), ("החריף", "111100"), ("הפטריות", "111100"),
    ("ארוחת ילדים", "110100"), ("צ'יפס כפול טיגון", "000000"), ("טבעות בצל", "100000"),
    ("מילקשייק וניל", "010000"), ("לימונדה נענע", "000000"),
]


def allergens(crumbs):
    head = "".join(f'<th scope="col">{a}</th>' for a in ALLERGENS)
    rows = "".join(
        f'<tr><th scope="row">{name}</th>' + "".join(f'<td class="{"y" if c == "1" else "n"}"><span class="sr-only">{"מכיל" if c == "1" else "לא מכיל"}</span></td>' for c in bits) + "</tr>"
        for name, bits in DISHES)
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
