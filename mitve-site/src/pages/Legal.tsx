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
      [L("מה נשמר", "What we keep"), L("כשממלאים את טופס תיאום הפגישה נשמרים השם, הטלפון, המייל אם נמסר, הפרויקט וההודעה. הם נשמרים במסד נתונים של Supabase ומשמשים רק כדי לחזור אליכם.", "When you fill in the visit form we keep your name, phone, email if given, the project and your message. They are kept in a Supabase database and used only to get back to you.")],
      [L("עוגיות ומעקב", "Cookies and tracking"), L("באתר אין עוגיות, אין כלי ניתוח ואין פיקסלים של פרסום. הדפדפן זוכר רק את השפה שבחרתם, את העדפות הנגישות ואת סגירת הודעת העוגיות.", "The site sets no cookies and runs no analytics or advertising pixels. Your browser remembers only your language, your accessibility choices and that you closed the cookie notice.")],
      [L("מחיקה", "Deletion"), L(`אפשר לבקש לראות או למחוק את הפרטים שמסרתם בכתיבה אל ${COMPANY.email}.`, `You can ask to see or delete what you sent by writing to ${COMPANY.email}.`)],
    ],
  },
  terms: {
    title: L("תנאי שימוש", "Terms of use"),
    body: [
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
    <PageHead trail={[[d.title]]} title={d.title} />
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
