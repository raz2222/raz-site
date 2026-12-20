import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { getLang, L, setLang } from "@/lib/i18n"

/** The four legal documents of the site: privacy, terms, cookies, accessibility.
 * There is no router here, so they open as one full-screen dialog driven by
 * the address: `#privacy`, `#terms`, `#cookies`, `#accessibility`. A footer link is a plain
 * anchor, the back button closes it, and a link to a document can be shared.
 * Every sentence describes this site as it really is: a sample project with no
 * developer, apartments or prices behind it, whose form writes to a database
 * held by Raz. If the site starts collecting anything else (analytics, a
 * cookie, a new field), the privacy text changes in the same commit. */

const KEYS = ["privacy", "terms", "cookies", "accessibility"] as const
export type LegalKey = (typeof KEYS)[number]

const EMAIL = "hello@madebyraz.co.il"
const OWNER_SITE = "https://madebyraz.co.il"

type Block = { h: string; p?: ReactNode[]; ul?: ReactNode[] }
type Doc = { title: string; updated: string; intro: ReactNode; blocks: Block[] }

const linkCls = "underline decoration-accent underline-offset-4 hover:opacity-70"

const Mail = () => (
  <a href={`mailto:${EMAIL}`} dir="ltr" className={linkCls}>
    {EMAIL}
  </a>
)
const OwnerSite = () => (
  <a href={OWNER_SITE} target="_blank" rel="noopener" dir="ltr" className={linkCls}>
    madebyraz.co.il
  </a>
)
const DocLink = ({ to, children }: { to: LegalKey; children: ReactNode }) => (
  <a href={`#${to}`} className={linkCls}>
    {children}
  </a>
)

/* functions, not constants: module scope runs once and the text follows the language */
const titles = (): Record<LegalKey, string> => ({
  privacy: L("מדיניות פרטיות", "Privacy policy"),
  terms: L("תנאי שימוש", "Terms of use"),
  cookies: L("מדיניות עוגיות", "Cookie policy"),
  accessibility: L("הצהרת נגישות", "Accessibility statement"),
})

const updated = () => L("עדכון אחרון: 18 בדצמבר 2026", "Last updated: 18 December 2026")

function privacy(): Doc {
  return {
    title: titles().privacy,
    updated: updated(),
    intro: L(
      "המסמך הזה מסביר בפשטות איזה מידע נאסף באתר מגדל נוף, למה, ומה קורה איתו, בהתאם לחוק הגנת הפרטיות, התשמ״א-1981, ולתיקון מס' 13 לחוק. חשוב לדעת קודם כול: מגדל נוף הוא פרויקט לדוגמה. אין מאחוריו יזם, משרד מכירות או דירות למכירה.",
      "This document explains in plain terms what information is collected on the Nof Tower site, why, and what happens to it, in line with the Israeli Protection of Privacy Law, 5741-1981, and Amendment 13 to it. One thing first: Nof Tower is a sample project. There is no developer, sales office or apartment for sale behind it."
    ),
    blocks: [
      {
        h: L("מי אחראי על המידע", "Who is responsible for the information"),
        p: [
          <>
            {L(
              "האתר נבנה ומופעל על ידי רז אברמוב (Made by RAZ) כעבודה לדוגמה בתיק העבודות שלו, והוא בעל השליטה במידע שנאסף כאן. לכל שאלה או בקשה בנושא פרטיות אפשר לכתוב אל ",
              "The site was built and is run by Raz Avramov (Made by RAZ) as a sample piece in his portfolio, and he is the controller of the information collected here. For any privacy question or request, write to "
            )}
            <Mail />
            {L(". האתר הראשי שלו: ", ". His main site: ")}
            <OwnerSite />.
          </>,
        ],
      },
      {
        h: L("מה נאסף ולמה", "What is collected and why"),
        p: [
          L(
            "המידע היחיד שנאסף עליכם הוא מה שאתם מקלידים בעצמכם בטופס יצירת הקשר: שם, טלפון, כתובת מייל (לא חובה), הדירה שסימנתם שמעניינת אתכם והודעה חופשית (לא חובה).",
            "The only information collected about you is what you type yourself into the contact form: name, phone, email address (optional), the apartment you marked as interesting and a free message (optional)."
          ),
          L(
            "אין חובה חוקית למסור את הפרטים, והמסירה תלויה ברצונכם ובהסכמתכם. מכיוון שהפרויקט בדיוני, אף נציג מכירות לא יתקשר ושום דירה לא תישמר עבורכם. הפרטים מגיעים אל רז בלבד, והוא משתמש בהם רק כדי לקרוא את הפנייה ולחזור אליכם אם ביקשתם. אם אינכם רוצים שהפרטים יישמרו, אל תשלחו את הטופס.",
            "You have no legal duty to provide these details; doing so is your choice and depends on your consent. Because the project is fictional, no sales representative will call and no apartment will be held for you. The details reach Raz only, and he uses them only to read your enquiry and to reply if you asked for a reply. If you do not want the details kept, do not send the form."
          ),
          L(
            "המידע לא משמש לדיוור שיווקי, לא נמכר ולא מועבר לגורם אחר למטרות שיווק.",
            "The information is not used for marketing mail, is not sold and is not passed to anyone else for marketing."
          ),
        ],
      },
      {
        h: L("איפה המידע נשמר ומי רואה אותו", "Where the information is kept and who sees it"),
        p: [
          L(
            "הפרטים נשמרים במסד נתונים אצל Supabase, והאתר עצמו מתארח אצל Vercel. שני אלה ספקי תשתית שמעבדים את המידע עבור בעל האתר בלבד, והשרתים שלהם עשויים להימצא מחוץ לישראל. כמו בכל אתר, השרתים האלה רואים פרטים טכניים של הבקשה, למשל כתובת IP וסוג הדפדפן, לצורך תפעול ואבטחה.",
            "The details are kept in a database at Supabase, and the site itself is hosted by Vercel. Both are infrastructure providers that process the information for the site owner only, and their servers may be located outside Israel. As with any website, these servers see technical details of each request, such as the IP address and browser type, for operation and security."
          ),
          L(
            "הגישה מוגבלת: מהדפדפן אפשר רק להוסיף פנייה חדשה, ואי אפשר לקרוא, לשנות או למחוק פניות. רק בעל האתר, אחרי התחברות, יכול לקרוא אותן. כל התעבורה מוצפנת (HTTPS), ומספר הפניות שאפשר לשלוח מוגבל כדי למנוע הצפה.",
            "Access is limited: from the browser it is only possible to add a new enquiry, never to read, change or delete enquiries. Only the site owner, after signing in, can read them. All traffic is encrypted (HTTPS), and the number of enquiries that can be sent is capped to prevent flooding."
          ),
          L(
            "הפרטים נשמרים עד שתבקשו למחוק אותם, או עד שבעל האתר ינקה את המאגר.",
            "The details are kept until you ask for them to be deleted, or until the site owner clears the database."
          ),
        ],
      },
      {
        h: L("עוגיות, אנליטיקס ואחסון בדפדפן", "Cookies, analytics and browser storage"),
        p: [
          L(
            "האתר לא שומר עוגיות, ואין בו כלי אנליטיקס, פיקסלים של פרסום או מעקב מכל סוג. ההודעה שמופיעה בכניסה הראשונה רק מספרת את זה, ואין בה מה לאשר או לסרב לו.",
            "The site sets no cookies, and it has no analytics tools, advertising pixels or tracking of any kind. The notice shown on a first visit only says so; there is nothing in it to accept or refuse."
          ),
          L(
            "בדפדפן שלכם נשמרים שלושה דברים בלבד, באחסון המקומי: בחירת השפה (עברית או אנגלית), העדפות הנגישות שבחרתם בתפריט הנגישות, והעובדה שסגרתם את ההודעה. המידע הזה לא נשלח לשום מקום, ואפשר למחוק אותו בכל רגע דרך הגדרות הדפדפן.",
            "Your browser keeps three things only, in its local storage: your language choice (Hebrew or English), the accessibility preferences you pick in the accessibility menu, and the fact that you closed the notice. None of it is sent anywhere, and you can delete it at any time in your browser settings."
          ),
          L(
            "הגופנים, התמונות והסרטונים מוגשים מהאתר עצמו. הדפדפן שלכם לא פונה לשירותים חיצוניים, מלבד מסד הנתונים שממנו נטענת רשימת הדירות ואליו נשלח הטופס.",
            "The fonts, images and videos are served from the site itself. Your browser contacts no outside service, apart from the database that the list of apartments is loaded from and the form is sent to."
          ),
        ],
      },
      {
        h: L("כלי הערות פנימי", "Internal notes tool"),
        p: [
          L(
            "באתר יש כלי פנימי שמשמש את בעל האתר לסימון תיקונים, והוא מופעל רק בכתובת מיוחדת. מבקר רגיל לא רואה אותו. מי שמפעיל אותו וכותב הערה שומר את נוסח ההערה, את המקום שסומן על המסך, את גודל החלון ואת שפת האתר, בלי פרטים מזהים.",
            "The site has an internal tool the owner uses to mark corrections, switched on only through a special address. An ordinary visitor never sees it. Anyone who turns it on and writes a note stores the note's text, the spot marked on the screen, the window size and the site language, with no identifying details."
          ),
        ],
      },
      {
        h: L("הזכויות שלכם", "Your rights"),
        p: [
          <>
            {L(
              "לפי חוק הגנת הפרטיות מגיעה לכם הזכות לעיין במידע השמור עליכם, לבקש לתקן אותו אם הוא שגוי ולבקש למחוק אותו. כתבו אל ",
              "Under the Protection of Privacy Law you have the right to see the information kept about you, to ask for it to be corrected if it is wrong, and to ask for it to be deleted. Write to "
            )}
            <Mail />
            {L(
              " והבקשה תטופל בהקדם. אם אתם סבורים שהמידע שלכם לא טופל כראוי, אתם רשאים לפנות גם לרשות להגנת הפרטיות במשרד המשפטים.",
              " and the request will be handled promptly. If you believe your information was not handled properly, you may also contact the Privacy Protection Authority at the Israeli Ministry of Justice."
            )}
          </>,
        ],
      },
      {
        h: L("שינויים במסמך", "Changes to this document"),
        p: [
          L(
            "אם האתר יתחיל לאסוף מידע נוסף או להשתמש בכלי חדש, המסמך הזה יעודכן, ותאריך העדכון שבראשו ישתנה.",
            "If the site starts collecting more information or using a new tool, this document will be updated and the date at its top will change."
          ),
        ],
      },
    ],
  }
}

function terms(): Doc {
  return {
    title: titles().terms,
    updated: updated(),
    intro: (
      <>
        {L(
          "המסמך הזה מסביר מה האתר הזה, מה הוא לא, ובאילו תנאים אפשר להשתמש בו. לפרטים על מידע אישי ראו את ",
          "This document explains what this site is, what it is not, and on what terms it may be used. For personal information, see the "
        )}
        <DocLink to="privacy">{L("מדיניות הפרטיות", "privacy policy")}</DocLink>.
      </>
    ),
    blocks: [
      {
        h: L("פרויקט לדוגמה, לא הצעה למכירה", "A sample project, not an offer for sale"),
        p: [
          L(
            "מגדל נוף הוא פרויקט בדיוני שנבנה על ידי רז אברמוב (Made by RAZ) כדי להציג עבודת עיצוב ופיתוח של אתר לפרויקט מגורים. הבניין, הדירות, המחירים, מצב הזמינות, לוח ההתקדמות, המפרט, שם החברה היזמית, הכתובת, מספר הטלפון, כתובת המייל ומשרד המכירות שמופיעים באתר אינם קיימים במציאות.",
            "Nof Tower is a fictional project built by Raz Avramov (Made by RAZ) to present the design and development of a website for a residential project. The building, the apartments, the prices, the availability, the progress timeline, the specification, the developer's company name, the address, the phone number, the email address and the sales office shown on the site do not exist."
          ),
          L(
            "שום דבר באתר אינו הצעה למכירה, פרסום של דירה למכירה, מפרט מחייב, התחייבות או ייעוץ מכל סוג, ואין להסתמך עליו לשום החלטה. כל דמיון לפרויקט, לחברה, לכתובת או למספר טלפון אמיתיים מקרי בלבד.",
            "Nothing on the site is an offer for sale, an advertisement of an apartment for sale, a binding specification, a commitment or advice of any kind, and it must not be relied on for any decision. Any resemblance to a real project, company, address or phone number is coincidental."
          ),
        ],
      },
      {
        h: L("הדמיות ותמונות", "Renderings and images"),
        p: [
          L(
            "כל התמונות, הסרטונים והסיורים בדירות הם הדמיות שנוצרו בכלי בינה מלאכותית. הם אינם מתארים בניין, דירה, נוף או מקום אמיתיים. גם מידות החדרים והשטחים הומצאו לצורך ההדגמה.",
            "All images, videos and apartment tours are renderings generated with AI tools. They do not show a real building, apartment, view or place. The room sizes and areas were also invented for the demonstration."
          ),
        ],
      },
      {
        h: L("טופס יצירת הקשר", "The contact form"),
        p: [
          L(
            "הטופס פועל ושומר את מה ששלחתם אצל בעל האתר, אבל שליחתו אינה יוצרת עסקה, הזמנה, שריון של דירה או התחייבות כלשהי, מצדכם או מצד בעל האתר. הודעת האישור שמופיעה אחרי השליחה היא חלק מההדגמה.",
            "The form works and stores what you sent with the site owner, but sending it creates no transaction, order, apartment reservation or commitment of any kind, on your side or the site owner's. The confirmation shown after sending is part of the demonstration."
          ),
        ],
      },
      {
        h: L("שימוש הוגן באתר", "Fair use of the site"),
        p: [
          L(
            "אפשר לגלוש באתר ולשתף קישורים אליו בחופשיות. אסור לשלוח דרכו מידע כוזב או פוגעני, להציף את הטופס בפניות אוטומטיות, לנסות לגשת למידע שאינו גלוי לציבור או לשבש את פעולת האתר.",
            "You are free to browse the site and share links to it. You may not use it to send false or abusive information, flood the form with automated submissions, try to reach information that is not public, or disrupt the site's operation."
          ),
        ],
      },
      {
        h: L("קניין רוחני", "Intellectual property"),
        p: [
          L(
            "העיצוב, הקוד, הטקסטים וההדמיות באתר שייכים לרז אברמוב ומוגנים בזכויות יוצרים. אסור להעתיק אותם או להשתמש בהם למטרה מסחרית בלי אישור מפורש בכתב. הגופנים שבאתר שייכים ליוצריהם ומשמשים לפי תנאי הרישיון שלהם.",
            "The design, code, texts and renderings on the site belong to Raz Avramov and are protected by copyright. They may not be copied or used commercially without explicit written permission. The fonts on the site belong to their makers and are used under their licence terms."
          ),
        ],
      },
      {
        h: L("הגבלת אחריות", "Limitation of liability"),
        p: [
          L(
            "האתר מוצג כמו שהוא, כהדגמה בלבד. בעל האתר אינו אחראי לנזק שנגרם מהסתמכות על התוכן שבו, ואינו מתחייב שהאתר יהיה זמין תמיד או נקי מתקלות. האתר עשוי להשתנות או לרדת מהאוויר בכל עת.",
            "The site is presented as it is, as a demonstration only. The site owner is not liable for damage caused by relying on its content, and does not promise that the site will always be available or free of faults. The site may change or be taken down at any time."
          ),
        ],
      },
      {
        h: L("דין וסמכות שיפוט", "Governing law and jurisdiction"),
        p: [
          L(
            "התנאים האלה כפופים לדין הישראלי, וכל מחלוקת תידון בבתי המשפט המוסמכים בישראל.",
            "These terms are governed by Israeli law, and any dispute will be heard by the competent courts in Israel."
          ),
        ],
      },
      {
        h: L("יצירת קשר", "Contact"),
        p: [
          <>
            {L("שאלות על התנאים? כתבו אל ", "Questions about these terms? Write to ")}
            <Mail />.
          </>,
        ],
      },
    ],
  }
}

function accessibility(): Doc {
  return {
    title: titles().accessibility,
    updated: updated(),
    intro: L(
      "אתר מגדל נוף הוא פרויקט לדוגמה של רז אברמוב (Made by RAZ), ונעשה מאמץ שכל אדם יוכל להשתמש בו בנוחות, כולל אנשים עם מוגבלות. ההתאמות נעשו לפי ההנחיות של התקן הישראלי ת״י 5568, המבוסס על הנחיות WCAG 2.0 ברמה AA.",
      "The Nof Tower site is a sample project by Raz Avramov (Made by RAZ), and an effort was made so that everyone can use it comfortably, including people with disabilities. The adjustments follow the guidance of Israeli Standard 5568, which is based on the WCAG 2.0 guidelines at level AA."
    ),
    blocks: [
      {
        h: L("מה נעשה באתר", "What was done on the site"),
        ul: [
          L("מבנה סמנטי עם כותרות ואזורי ניווט, וקישור דילוג לתוכן הראשי בתחילת העמוד.", "Semantic structure with headings and landmarks, and a skip link to the main content at the top of the page."),
          L("ניווט מלא במקלדת בתפריט, בטבלת הדירות, בטופס ובמסמכים האלה, עם סימון ברור של המקום שבו נמצא הפוקוס.", "Full keyboard navigation in the menu, the apartments table, the form and these documents, with a clear indicator of where focus is."),
          L("בחירת הקומה אפשרית גם בסליידר שעובד במקלדת, ולא רק בלחיצה על הבניין. את רשימת הדירות המלאה אפשר לקרוא בטבלה.", "A floor can also be chosen with a slider that works from the keyboard, not only by clicking the building. The full list of apartments can be read in the table."),
          L("בסיור בדירה אפשר לעבור בין חדרים בכפתורים ובמקשי החצים, ולצאת במקש Esc. לכל חדר יש שם ותיאור בטקסט.", "In the apartment tour you can move between rooms with buttons and the arrow keys, and leave with Esc. Every room has a name and a text description."),
          L("תיאור טקסטואלי לתמונות שנושאות מידע, ותוויות לשדות הטופס ולכפתורים. הודעות שגיאה בטופס מוקראות לקורא מסך.", "Text descriptions for images that carry information, and labels for form fields and buttons. Form error messages are announced to screen readers."),
          L("ניגודיות צבעים מספקת בין הטקסט לרקע.", "Sufficient colour contrast between text and background."),
          L("כיבוד ההגדרה ״הפחתת תנועה״ במערכת ההפעלה: האנימציות והמעברים מושבתים או מצומצמים.", "Respect for the operating system's reduced motion setting: animations and transitions are switched off or reduced."),
          L("התאמה למסכים בכל גודל ולהגדלת התצוגה בדפדפן, ושתי שפות, עברית ואנגלית, עם כיוון קריאה מתאים לכל אחת.", "A layout that adapts to any screen size and to browser zoom, and two languages, Hebrew and English, each with its own reading direction."),
          L("הסרטונים באתר שקטים, ללא דיבור וללא פסקול, ולכן אין בהם כתוביות.", "The videos on the site are silent, with no speech and no soundtrack, so they carry no captions."),
        ],
      },
      {
        h: L("מה עדיין לא נגיש במלואו", "What is not yet fully accessible"),
        ul: [
          L("הסתכלות מסביב בתוך חדר בסיור ה-360 וסיבוב הבניין נעשים בגרירה בעכבר או באצבע, ואין להם חלופה במקלדת. המעבר בין החדרים והמידע על כל חדר זמינים גם בלי זה.", "Looking around inside a room in the 360 tour and turning the building are done by dragging with a mouse or a finger, and have no keyboard alternative. Moving between rooms and the information about each room are available without it."),
          L("הסיור בדירה, ההדמיה של הבניין ומפת הסביבה הם תוכן חזותי בעיקרו. קורא מסך יקבל את שם החדר ואת התיאור שלו, לא את מה שנראה בתמונה לפרטיו.", "The apartment tour, the rendering of the building and the area map are mainly visual content. A screen reader gets the room's name and description, not every detail of what the picture shows."),
          L("האתר לא נבדק על ידי מורשה נגישות, וייתכן שיש בו חלקים שעדיין לא עומדים בתקן במלואו.", "The site has not been audited by a licensed accessibility consultant, and parts of it may not yet fully meet the standard."),
        ],
      },
      {
        h: L("נגישות פיזית", "Physical accessibility"),
        p: [
          L(
            "מגדל נוף הוא פרויקט בדיוני. אין משרד מכירות, דירה לדוגמה או מקום פיזי אחר שמקבל קהל, ולכן אין הסדרי נגישות פיזיים לפרט.",
            "Nof Tower is a fictional project. There is no sales office, show apartment or other physical place open to the public, so there are no physical accessibility arrangements to describe."
          ),
        ],
      },
      {
        h: L("נתקלתם בבעיה?", "Found a problem?"),
        p: [
          <>
            {L(
              "אם משהו באתר לא עבד לכם, או שיש לכם הצעה לשיפור, כתבו אל רז אברמוב, שאחראי על האתר ועל הנגישות שלו: ",
              "If something on the site did not work for you, or you have a suggestion, write to Raz Avramov, who is responsible for the site and its accessibility: "
            )}
            <Mail />
            {L(
              ". כדאי לציין באיזה חלק של האתר נתקלתם בבעיה ובאיזה דפדפן או טכנולוגיה מסייעת השתמשתם. הפנייה תיענה בהקדם.",
              ". It helps to say which part of the site the problem was in and which browser or assistive technology you were using. You will get a reply promptly."
            )}
          </>,
        ],
      },
    ],
  }
}

/* Every entry is a key the code really writes (i18n.ts, Assist.tsx, ReviewLayer.tsx). */
function cookies(): Doc {
  const item = (key: string, text: string) => (
    <>
      <span dir="ltr" className="font-mono text-[15px]">
        {key}
      </span>
      {": "}
      {text}
    </>
  )
  return {
    title: titles().cookies,
    updated: L("עדכון אחרון: 20 בדצמבר 2026", "Last updated: 20 December 2026"),
    intro: L(
      "המסמך מפרט כל מה שהאתר שומר בדפדפן שלכם. הוא משלים את מדיניות הפרטיות ולא נבדק על ידי עורך דין.",
      "This document lists everything the site keeps in your browser. It complements the privacy policy and has not been reviewed by a lawyer."
    ),
    blocks: [
      {
        h: L("עוגיות", "Cookies"),
        p: [
          L(
            "האתר לא שומר עוגיות בכלל: לא עוגיות משלו ולא של צד שלישי. אין בו אנליטיקס, פיקסלים של פרסום, צ׳אט חיצוני או הקלטת מסך, ולכן גם אין מה לאשר.",
            "The site sets no cookies at all, neither its own nor any third party's. It has no analytics, advertising pixels, outside chat or session recording, so there is nothing to consent to."
          ),
        ],
      },
      {
        h: L("מה כן נשמר בדפדפן", "What is kept in your browser"),
        ul: [
          item("tower-lang", L("השפה שבחרתם, עברית או אנגלית. נשאר עד שתמחקו אותו.", "the language you chose, Hebrew or English. Kept until you delete it.")),
          item("nof-a11y", L("העדפות הנגישות שבחרתם בתפריט הנגישות. נמחק כשמבטלים את כולן.", "the accessibility preferences you picked in the accessibility menu. Removed when you turn them all off.")),
          item("nof-notice", L("שסגרתם את ההודעה, כדי לא להציג אותה שוב.", "that you closed the notice, so it is not shown again.")),
          item("review", L("רק בכלי ההערות הפנימי של רז, כשהכתובת כוללת ?review. נמחק כשסוגרים את הטאב.", "only in Raz's internal notes tool, when the address includes ?review. Removed when the tab is closed.")),
        ],
      },
      {
        h: L("איך מוחקים", "How to delete it"),
        p: [
          <>
            {L(
              "אפשר למחוק את כל מה שהאתר שמר דרך הגדרות הדפדפן, בניקוי נתוני האתר. שום דבר מזה לא נשלח לשרת. מה שנשלח כשממלאים את הטופס מתואר ב",
              "You can delete everything the site stored from your browser settings, by clearing this site's data. None of it is sent to a server. What the form sends is described in the "
            )}
            <DocLink to="privacy">{L("מדיניות הפרטיות", "privacy policy")}</DocLink>
            {L(". שאלות: ", ". Questions: ")}
            <Mail />.
          </>,
        ],
      },
    ],
  }
}

const docFor = (k: LegalKey): Doc =>
  k === "privacy" ? privacy() : k === "terms" ? terms() : k === "cookies" ? cookies() : accessibility()

const fromHash = (): LegalKey | null => {
  if (typeof location === "undefined") return null
  const h = location.hash.slice(1)
  return (KEYS as readonly string[]).includes(h) ? (h as LegalKey) : null
}

/** The three links, for the foot of the page. Plain anchors: the dialog below listens to the address. */
export function LegalLinks({ className = "" }: { className?: string }) {
  const t = titles()
  return (
    <nav aria-label={L("מסמכים משפטיים", "Legal documents")} className={className}>
      <ul className="flex flex-wrap items-center justify-start gap-x-6 gap-y-1">
        {KEYS.map((k) => (
          <li key={k}>
            <a href={`#${k}`} className="inline-flex min-h-11 items-center text-ink underline decoration-accent underline-offset-4 hover:text-accent">
              {t[k]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** The dialog. Mounted once in App; shows whichever document the address names. */
export function Legal() {
  const [key, setKey] = useState<LegalKey | null>(fromHash)
  const box = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)
  const open = key !== null

  useEffect(() => {
    const on = () => setKey(fromHash())
    window.addEventListener("hashchange", on)
    return () => window.removeEventListener("hashchange", on)
  }, [])

  const close = useCallback(() => {
    history.replaceState(null, "", location.pathname + location.search)
    setKey(null)
  }, [])

  // modal behaviour: the page behind does not scroll, Tab stays inside, Esc
  // closes, and focus goes back to the link that opened it
  useEffect(() => {
    if (!open) return
    opener.current = document.activeElement
    const before = document.body.style.overflow
    document.body.style.overflow = "hidden"
    box.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation()
        close()
        return
      }
      if (e.key !== "Tab" || !box.current) return
      const items = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const at = document.activeElement
      if (!box.current.contains(at) || at === box.current) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus()
      } else if (e.shiftKey && at === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && at === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", onKey, true)
    return () => {
      document.removeEventListener("keydown", onKey, true)
      document.body.style.overflow = before
      const back = opener.current
      if (back instanceof HTMLElement && back.isConnected) back.focus()
    }
  }, [open, close])

  // a different document starts from its top
  useEffect(() => {
    if (key) box.current?.scrollTo(0, 0)
  }, [key])

  if (!key) return null
  const doc = docFor(key)
  const t = titles()
  const en = getLang() === "en"

  return (
    <div
      ref={box}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-title"
      className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-night text-ink outline-none"
    >
      <div className="sticky top-0 z-10 border-b border-line/15 bg-night">
        <div className="sec-x mx-auto flex max-w-[1260px] items-center justify-between gap-4 py-3">
          <p className="text-[20px] leading-none font-medium whitespace-nowrap">{L("מגדל נוף", "Nof Tower")}</p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setLang(en ? "he" : "en")}
              className="grid min-h-11 min-w-11 place-items-center text-[15px] font-normal text-ink transition-opacity hover:opacity-60"
              aria-label={L("Switch to English", "Switch to Hebrew")}
            >
              {L("EN", "HE")}
            </button>
            <button onClick={close} className="btn-ghost btn-sm">
              {L("סגירה", "Close")}
              <span aria-hidden className="text-[20px] leading-none">
                ×
              </span>
            </button>
          </div>
        </div>
        <nav aria-label={L("מסמכים משפטיים", "Legal documents")} className="sec-x mx-auto flex max-w-[1260px] gap-1 overflow-x-auto">
          {KEYS.map((k) => (
            <a
              key={k}
              href={`#${k}`}
              aria-current={k === key ? "page" : undefined}
              className={`-mb-px inline-flex min-h-12 flex-none items-center border-b-2 px-4 text-[15px] transition-colors ${
                k === key ? "border-accent text-ink" : "border-transparent text-mute hover:text-ink"
              }`}
            >
              {t[k]}
            </a>
          ))}
        </nav>
      </div>

      <article className="sec mx-auto max-w-[1260px]">
        <div className="max-w-[68ch]">
          <p className="kicker">{L("פרויקט לדוגמה", "Sample project")}</p>
          <h2 id="legal-title" className="headline h2 mt-4">
            <b>{doc.title}</b>
          </h2>
          <p className="mt-4 text-[14px] text-mute">{doc.updated}</p>
          <p className="mt-8">{doc.intro}</p>

          {doc.blocks.map((b) => (
            <section key={b.h} className="mt-10 border-t border-line/15 pt-8">
              <h3 className="text-[clamp(22px,2.2vw,28px)] leading-[1.2] font-medium">{b.h}</h3>
              {b.p?.map((x, i) => (
                <p key={i} className="mt-4">
                  {x}
                </p>
              ))}
              {b.ul && (
                <ul className="mt-4 grid list-disc gap-2 ps-5 marker:text-accent">
                  {b.ul.map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <div className="mt-14 flex flex-wrap items-center gap-4 border-t border-line/15 pt-8">
            <button onClick={close} className="btn-brass">
              {L("חזרה לאתר", "Back to the site")}
            </button>
            <a href={`mailto:${EMAIL}`} dir="ltr" className="btn-ghost">
              {EMAIL}
            </a>
          </div>
        </div>
      </article>
    </div>
  )
}
