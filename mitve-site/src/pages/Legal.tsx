import { PageHead } from "@/components/PageHead"
import { useEffect } from "react"
import { COMPANY } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"

type Doc = { title: string; body: [string, string][] }

/** True to the demo, and must stay so: no cookies, no analytics, only the
 * language kept in the browser, and the form's fields kept by Made by RAZ. A new
 * field, cookie or tracker changes this text in the same commit. Not vetted by a lawyer. */
const DOCS = (): Record<string, Doc> => ({
  privacy: {
    title: L("מדיניות פרטיות", "Privacy policy"),
    body: [
      [L("מי אנחנו", "Who we are"), L(`האתר של מתווה נבנה ומופעל על ידי Made by RAZ. פניות בנושא פרטיות מגיעות אל ${COMPANY.email}.`, `Mitve's site is built and run by Made by RAZ. Privacy questions go to ${COMPANY.email}.`)],
      [L("מה נשמר", "What we keep"), L("שום דבר. הטופס באתר בודק את מה שהוקלד ולא שולח ולא שומר אותו בשום מקום: אין מסד נתונים, אין מייל ואין צד שלישי שמקבל את הפרטים.", "Nothing. The form checks what was typed and neither sends nor stores it: no database, no email and no third party receives your details.")],
      [L("עוגיות ומעקב", "Cookies and tracking"), L("באתר אין עוגיות, אין כלי ניתוח ואין פיקסלים של פרסום. הדפדפן זוכר רק את השפה שבחרתם, את העדפות הנגישות ואת סגירת הודעת העוגיות. בעמוד צור קשר מוצגת מפה של Google, שנטענת מ-Google ועשויה לשמור עוגיות משלה לפי מדיניות הפרטיות של Google.", "The site sets no cookies and runs no analytics or advertising pixels. Your browser remembers only your language, your accessibility choices and that you closed the cookie notice. The contact page shows a Google map, loaded from Google, which may set its own cookies under the Google privacy policy.")],
    ],
  },
  terms: {
    title: L("תנאי שימוש", "Terms of use"),
    body: [
      [L("על האתר", "About this site"), L("אתר זה הוא אתר תצוגה שנבנה על ידי Made by RAZ (רז אברמוב) כעבודה בתיק העבודות שלו. מתווה, הפרויקטים, הדירות, המחירים, הכתובות, עדכוני הבנייה וכל פרט אחר באתר הם בדיוניים ונועדו להדגמה בלבד. האתר אינו מציע נכס, אינו פרסום של חברה קיימת ואינו הצעה לכל עסקה, ואין להסתמך על דבר מהכתוב בו.", "This is a showcase site built by Made by RAZ (Raz Avramov) as a piece in his portfolio. Mitve, its projects, homes, prices, addresses, site updates and every other detail here are fictional and shown for demonstration only. The site offers no property, is not the advertising of any existing company and is not an offer of any transaction, and nothing in it should be relied on.")],
      [L("דמיון", "Resemblance"), L("כל דמיון לחברה, לפרויקט או לכתובת קיימים מקרי.", "Any resemblance to an existing company, project or address is coincidental.")],
      [L("אחריות", "Liability"), L("האתר מוצג כמות שהוא. Made by RAZ אינו אחראי לכל נזק או הוצאה שנגרמו מהסתמכות על התוכן באתר.", "The site is provided as is. Made by RAZ is not liable for any loss or cost arising from reliance on its content.")],
      [L("הדמיות ומחירים", "Renders and prices"), L("ההדמיות, התוכניות והשטחים באתר להמחשה בלבד. המחירים עשויים להשתנות, והמידע באתר אינו הצעה מחייבת. התנאים המחייבים הם אלה שבחוזה.", "Renders, plans and areas on this site are illustrative. Prices may change, and nothing here is a binding offer. The binding terms are those in the contract.")],
      [L("הדמיות", "Renders"), L("כל התמונות הן הדמיות ממוחשבות להמחשה בלבד.", "Every picture is a computer rendering, for illustration only.")],
      [L("זכויות", "Rights"), L("העיצוב, הטקסטים וההדמיות שייכים ל־Made by RAZ.", "The design, copy and renders belong to Made by RAZ.")],
    ],
  },
  accessibility: {
    title: L("הצהרת נגישות", "Accessibility statement"),
    body: [
      [L("מה עשינו", "What we did"), L("האתר נבנה לפי הנחיות WCAG 2.1 ברמה AA ככל שידענו: תפריט נגישות (הגדלת טקסט, ניגודיות גבוהה, גופן קריא, הדגשת קישורים ועצירת אנימציות), ניווט מלא במקלדת, טקסט חלופי לתמונות, ניגודיות מספקת, כיבוד העדפת הפחתת תנועה ותמיכה בעברית ובאנגלית.", "The site was built to WCAG 2.1 AA as far as we know how: an accessibility menu (larger text, high contrast, a readable font, underlined links, no animation), full keyboard navigation, text alternatives for pictures, enough contrast, respect for reduced motion, and Hebrew and English.")],
      [L("מה עוד לא", "What is not done"), L("האתר לא נבדק על ידי מורשה נגישות. תוכניות הדירות מוצגות כשרטוט, ולצידן רשימת החדרים והשטחים כטקסט.", "No licensed accessibility auditor has checked the site. Floor plans are drawings, with the rooms and areas listed beside them as text.")],
      [L("פנייה", "Contact"), L(`נתקלתם בבעיה? כתבו אל ${COMPANY.email} ונתקן.`, `Found a problem? Write to ${COMPANY.email} and we will fix it.`)],
    ],
  },
})

export function Legal({ doc }: { doc: "privacy" | "terms" | "accessibility" }) {
  const d = DOCS()[doc]
  useEffect(() => setPageTitle(d.title), [d.title])
  return (
    <>
    <PageHead trail={[[d.title]]} title={d.title} img="nof-view-low" />
    <div className="wrap pb-[clamp(80px,11vw,160px)]">
      <div className="mt-14 max-w-[920px] border-t border-line">
        {d.body.map(([k, v]) => (
          <section key={k} className="grid gap-3 border-b border-line py-8 md:grid-cols-[220px_1fr]">
            <h2 className="label !text-ink">{k}</h2>
            <p className="text-ink-2">{v}</p>
          </section>
        ))}
      </div>
    </div>
    </>
  )
}
