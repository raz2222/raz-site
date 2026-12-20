import { LegalPage } from "./LegalPage"
import { clearConsent } from "@/lib/consent"

// Every entry here is something the code actually writes. A new cookie,
// storage key or tracker changes this page in the same commit.
const row = "border-t border-white/10 py-3 first:border-t-0"
const name = "font-mono text-sm text-foreground"

function Item({ k, children }: { k: string; children: string }) {
  return (
    <li className={row}>
      <div className={name} dir="ltr">{k}</div>
      <div className="text-foreground/75 mt-1">{children}</div>
    </li>
  )
}

export function Cookies() {
  return (
    <LegalPage
      title="מדיניות עוגיות"
      description="אילו עוגיות ונתונים נשמרים בדפדפן באתר madebyraz.co.il, למה, ואיך משנים את הבחירה."
      updated="20 בדצמבר 2026"
      intro="המסמך מפרט כל עוגייה וכל פריט שהאתר שומר בדפדפן שלכם. הוא משלים את מדיניות הפרטיות ולא נבדק על ידי עורך דין."
      sections={[
        {
          heading: "לפני שבחרתם: בלי עוגיות מדידה",
          body:
            "כשנכנסים לאתר בפעם הראשונה מופיע חלון עוגיות. עד שתאשרו, Google Analytics פועל במצב הסכמה מוגבל: הוא שולח מדידה בסיסית של ביקור בלי לשמור עוגייה ובלי מזהה בדפדפן, ו-Meta Pixel לא נטען בכלל. אם תדחו, זה המצב שנשאר.",
        },
        {
          heading: "אחרי שאישרתם: עוגיות מדידה ופרסום",
          body: (
            <ul className="flex flex-col">
              <Item k="_ga, _ga_PZSEQGE53P">Google Analytics 4. סופרות ביקורים ומבחינות בין מבקר חוזר לחדש, עם אנונימיזציית IP. נשמרות עד שנתיים.</Item>
              <Item k="_fbp">Meta Pixel. מודדת אם קמפיין פרסומי הביא אנשים לאתר. נשמרת עד שלושה חודשים.</Item>
            </ul>
          ),
        },
        {
          heading: "נתונים שהאתר עצמו שומר בדפדפן",
          body: (
            <ul className="flex flex-col">
              <Item k="raz_cookie_consent">הבחירה שלכם בחלון העוגיות, כדי לא לשאול שוב בכל דף. נשמר עד שתמחקו אותו.</Item>
              <Item k="raz_utm_params">פרטי הקמפיין מהקישור שדרכו הגעתם, כדי לדעת מאיזה ערוץ הגיעה פנייה. נמחק כשסוגרים את הטאב.</Item>
              <Item k="raz_submitted_lead">מזהה הפנייה ששלחתם, כדי שדף התודה יוכל לקבוע איתכם שיחה. נמחק כשסוגרים את הטאב.</Item>
              <Item k="recipe-unlocked:*">מסמן שכבר פתחתם מדריך שביקש מייל, כדי לא לבקש שוב.</Item>
              <Item k="raz-stale-build">טעינה מחדש אחת אם האתר עודכן בזמן שהדף היה פתוח. נמחק כשסוגרים את הטאב.</Item>
              <Item k="sb-…-auth-token">רק למי שמתחבר לאזור הלקוח או לניהול: פרטי ההתחברות. נמחק בהתנתקות.</Item>
            </ul>
          ),
        },
        {
          heading: "צדדים שלישיים",
          body:
            "סרטונים מיוטיוב נטענים מ-youtube-nocookie.com, הגרסה של יוטיוב שמגבילה שמירת מידע, ומה שהנגן שומר באחריות Google. האתר עובר דרך Cloudflare, שעשויה לשמור עוגייה טכנית לזיהוי תעבורה של בוטים. אין באתר עוגיות פרסום נוספות, אין צ׳אט חיצוני ואין כלי הקלטת מסך.",
        },
        {
          heading: "איך משנים את הבחירה",
          body: (
            <p>
              אפשר לשנות את ההסכמה בכל רגע דרך{" "}
              <button onClick={clearConsent} className="underline underline-offset-4 hover:text-[#D1FE17] transition-colors">
                הגדרות עוגיות
              </button>
              , שמופיע גם בתחתית כל דף. אפשר גם למחוק את כל העוגיות והנתונים של האתר מהגדרות הדפדפן. לשאלות: hello@madebyraz.co.il.
            </p>
          ),
        },
      ]}
    />
  )
}
