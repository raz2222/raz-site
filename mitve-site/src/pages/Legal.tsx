import { PageHead } from "@/components/PageHead"
import { useEffect } from "react"
import { COMPANY } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"

type Doc = { title: string; body: [string, string][] }

/** True to the demo, and must stay so: no cookies, no analytics, only the
 * language kept in the browser, and a form that sends nothing. A new
 * field, cookie or tracker changes this text in the same commit. Not vetted by a lawyer. */
const DOCS = (): Record<string, Doc> => ({
  privacy: {
    title: L("מדיניות פרטיות", "Privacy policy"),
    body: [
      [L("מי אנחנו", "Who we are"), L(`האתר של מתווה נבנה ומופעל על ידי Made by RAZ. פניות בנושא פרטיות מגיעות אל ${COMPANY.email}.`, `Mitve's site is built and run by Made by RAZ. Privacy questions go to ${COMPANY.email}.`)],
      [L("מה נשמר", "What we keep"), L("שום דבר. הטופס באתר בודק את מה שהוקלד ולא שולח ולא שומר אותו בשום מקום: אין מסד נתונים, אין מייל ואין צד שלישי שמקבל את הפרטים.", "Nothing. The form checks what was typed and neither sends nor stores it: no database, no email and no third party receives your details.")],
      [L("אירוח", "Hosting"), L("האתר מתארח אצל Vercel, ששרתיו עשויים להימצא מחוץ לישראל. כמו בכל אתר, השרתים רואים פרטים טכניים של כל בקשה, למשל כתובת IP וסוג הדפדפן, לצורך תפעול ואבטחה.", "The site is hosted by Vercel, whose servers may be located outside Israel. As with any website, the servers see technical details of each request, such as the IP address and browser type, for operation and security.")],
      [L("עוגיות ומעקב", "Cookies and tracking"), L("באתר אין עוגיות, אין כלי ניתוח ואין פיקסלים של פרסום. הדפדפן זוכר רק את השפה שבחרתם, את העדפות הנגישות ואת סגירת הודעת העוגיות. בעמוד צור קשר מוצגת מפה של Google, שנטענת מ-Google ועשויה לשמור עוגיות משלה לפי מדיניות הפרטיות של Google.", "The site sets no cookies and runs no analytics or advertising pixels. Your browser remembers only your language, your accessibility choices and that you closed the cookie notice. The contact page shows a Google map, loaded from Google, which may set its own cookies under the Google privacy policy.")],
      [L("הזכויות שלכם", "Your rights"), L(`לפי חוק הגנת הפרטיות מגיעה לכם הזכות לעיין במידע השמור עליכם, לבקש לתקן אותו ולבקש למחוק אותו. האתר עצמו לא שומר מידע אישי, אבל אם כתבתם לנו במייל אפשר לבקש זאת בכתובת ${COMPANY.email}. אפשר לפנות גם לרשות להגנת הפרטיות.`, `Under the Israeli Privacy Protection Law you may see the information held about you and ask to correct or delete it. The site itself keeps no personal information, but if you wrote to us by email you can ask at ${COMPANY.email}. You may also contact the Israeli Privacy Protection Authority.`)],
      [L("עדכון אחרון", "Last updated"), L("23 בדצמבר 2026", "23 December 2026")],
    ],
  },
  terms: {
    title: L("תנאי שימוש", "Terms of use"),
    body: [
      [L("על האתר", "About this site"), L("אתר זה הוא אתר תצוגה שנבנה על ידי Made by RAZ (רז אברמוב) כעבודה בתיק העבודות שלו. מתווה, הפרויקטים, הדירות, המחירים, הכתובות, עדכוני הבנייה וכל פרט אחר באתר הם בדיוניים ונועדו להדגמה בלבד. האתר אינו מציע נכס, אינו פרסום של חברה קיימת ואינו הצעה לכל עסקה, ואין להסתמך על דבר מהכתוב בו.", "This is a showcase site built by Made by RAZ (Raz Avramov) as a piece in his portfolio. Mitve, its projects, homes, prices, addresses, site updates and every other detail here are fictional and shown for demonstration only. The site offers no property, is not the advertising of any existing company and is not an offer of any transaction, and nothing in it should be relied on.")],
      [L("דמיון", "Resemblance"), L("כל דמיון לחברה, לפרויקט או לכתובת קיימים מקרי.", "Any resemblance to an existing company, project or address is coincidental.")],
      [L("אחריות", "Liability"), L("האתר מוצג כמות שהוא. Made by RAZ אינו אחראי לכל נזק או הוצאה שנגרמו מהסתמכות על התוכן באתר.", "The site is provided as is. Made by RAZ is not liable for any loss or cost arising from reliance on its content.")],
      [L("הדמיות", "Renders"), L("כל התמונות והסרטונים הם הדמיות שנוצרו בכלי בינה מלאכותית, להמחשה בלבד. הם אינם מתארים בניין, דירה או מקום אמיתיים. גם התוכניות, השטחים והמידות הומצאו לצורך ההדגמה.", "Every picture and film is a rendering made with AI tools, for illustration only, and shows no real building, home or place. The plans, areas and sizes were also invented for the demonstration.")],
      [L("זכויות", "Rights"), L("העיצוב, הטקסטים וההדמיות שייכים ל־Made by RAZ.", "The design, copy and renders belong to Made by RAZ.")],
      [L("דין וסמכות שיפוט", "Law and jurisdiction"), L("התנאים כפופים לדין הישראלי, וכל מחלוקת תידון בבתי המשפט המוסמכים בישראל.", "These terms are governed by Israeli law, and any dispute will be heard by the competent courts in Israel.")],
      [L("עדכון אחרון", "Last updated"), L("23 בדצמבר 2026", "23 December 2026")],
    ],
  },
  accessibility: {
    title: L("הצהרת נגישות", "Accessibility statement"),
    body: [
      [L("מה עשינו", "What we did"), L("האתר נבנה לפי התקן הישראלי ת״י 5568 והנחיות WCAG 2.1 ברמה AA ככל שידענו: תפריט נגישות (הגדלת טקסט, ניגודיות גבוהה, גופן קריא, הדגשת קישורים ועצירת אנימציות), ניווט מלא במקלדת, טקסט חלופי לתמונות, ניגודיות מספקת, כיבוד העדפת הפחתת תנועה ותמיכה בעברית ובאנגלית.", "The site was built to Israeli Standard 5568 and WCAG 2.1 AA as far as we know how: an accessibility menu (larger text, high contrast, a readable font, underlined links, no animation), full keyboard navigation, text alternatives for pictures, enough contrast, respect for reduced motion, and Hebrew and English.")],
      [L("מה עוד לא", "What is not done"), L("האתר לא נבדק על ידי מורשה נגישות. תוכניות הדירות מוצגות כשרטוט, ולצידן רשימת החדרים והשטחים כטקסט. המפה בעמוד צור קשר היא של Google, והכתובת מופיעה לצידה כטקסט.", "No licensed accessibility auditor has checked the site. Floor plans are drawings, with the rooms and areas listed beside them as text. The map on the contact page is Google's, and the address is written beside it.")],
      [L("פנייה", "Contact"), L(`נתקלתם בבעיה? כתבו אל רז אברמוב, שאחראי על האתר ועל הנגישות שלו: ${COMPANY.email}. כדאי לציין באיזה עמוד ובאיזה דפדפן.`, `Found a problem? Write to Raz Avramov, who is responsible for the site and its accessibility: ${COMPANY.email}. Please mention the page and your browser.`)],
      [L("עדכון אחרון", "Last updated"), L("23 בדצמבר 2026", "23 December 2026")],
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
