import { Count } from "@/components/Count"
import { PageHead } from "@/components/PageHead"
import { useEffect } from "react"
import { Btn, Pic, Reveal } from "@/components/ui"
import { CtaBand } from "@/components/Bands"
import { L, setPageTitle } from "@/lib/i18n"

export function Process() {
  useEffect(() => setPageTitle(L("תהליך הרכישה", "Buying a home")), [])
  const steps = [
    [L("פגישת היכרות", "A first meeting"), L("במשרד המכירות או באתר. עוברים על התוכניות, על הקומות ועל מה שחשוב לכם, בלי התחייבות.", "At the sales office or on site. We go through the plans, the floors and what matters to you, with no commitment.")],
    [L("בחירת דירה ושריון", "Choosing and holding a home"), L("בחרתם דירה? נשריין אותה עבורכם לשבוע, כדי שתוכלו לבדוק משכנתא ולהתייעץ עם עורך דין.", "Found the one? We hold it for a week, so you can check a mortgage and talk to a lawyer.")],
    [L("חוזה", "The contract"), L("החוזה נשלח מראש לעורך הדין שלכם. המחיר בחוזה הוא המחיר במחירון.", "The contract goes to your lawyer in advance. The contract price is the list price.")],
    [L("התאמות אישיות", "Changes to the plan"), L("עד שלב הטיח אפשר להזיז קירות פנים, לבחור ריצוף, חיפוי ומטבח, עם אדריכלית מטעמנו.", "Up to plastering you can move inner walls and choose floors, tiles and kitchen, with our own architect.")],
    [L("ליווי הבנייה", "Following the build"), L("עדכון חודשי עם תמונות מהאתר, ושני סיורי רוכשים בשלבי שלד וגמר.", "A monthly update with photos from site, and two buyers' visits at frame and finishing.")],
    [L("מסירה ושנה ראשונה", "Handover and the first year"), L("מסירה עם רשימת בדק כתובה. בשנה הראשונה צוות האחריות עונה בתוך יומיים.", "Handover with a written snag list. In the first year the warranty team answers within two days.")],
  ]
  const pay = [
    ["10%", L("בחתימה על החוזה", "On signing")],
    ["15%", L("בתוך 60 יום", "Within 60 days")],
    ["40%", L("לפי התקדמות הבנייה", "With the build's progress")],
    ["35%", L("במסירת המפתח", "At handover")],
  ]
  return (
    <>
      <PageHead trail={[[L("תהליך הרכישה", "Buying a home")]]} title={L("שישה שלבים מהתוכנית עד המפתח", "Six steps from the plan to the key")} img="alon-living" />
      <section className="sec wrap grid gap-16 lg:grid-cols-[1.1fr_1fr] lg:gap-24">
        <ol className="relative border-s border-line ps-8 md:ps-14">
          {steps.map(([k, v], i) => (
            <Reveal as="li" key={k} className="relative pb-14 last:pb-0">
              <span className="absolute -start-[calc(2rem+5px)] top-2 h-[9px] w-[9px] rounded-full bg-gold md:-start-[calc(3.5rem+5px)]" aria-hidden />
              <span className="num text-[15px] text-gold">0{i + 1}</span>
              <h2 className="display mt-2 text-[clamp(28px,3vw,40px)] leading-tight">{k}</h2>
              <p className="lead mt-3">{v}</p>
            </Reveal>
          ))}
        </ol>
        <div className="max-lg:hidden">
          <Reveal className="sticky top-[110px] aspect-[4/5] overflow-hidden">
            <Pic name="alon-kitchen" alt={L("מטבח בפרויקט אלון", "A kitchen at Alon")} sizes="45vw" zoom />
          </Reveal>
        </div>
      </section>
      <section className="sec bg-paper-2">
        <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <p className="label">{L("לוח תשלומים", "Payment schedule")}</p>
            <h2 className="display h2 mt-6">{L("משלמים לפי ההתקדמות", "You pay as it rises")}</h2>
            <p className="lead mt-6">{L("כל תשלום מלווה בערבות חוק מכר מהבנק המלווה.", "Every payment is covered by a sale law guarantee from the project's bank.")}</p>
          </Reveal>
          <dl className="grid grid-cols-2 border-t border-line">
            {pay.map(([n, k]) => (
              <Reveal key={k} className="border-b border-line py-8 pe-6">
                <dd className="num text-[clamp(48px,6vw,80px)] leading-none"><Count value={n} /></dd>
                <dt className="label mt-4">{k}</dt>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>
      <CtaBand img="oren-ext" title={L("הצעד הראשון הוא פגישה", "The first step is a meeting")}>
        <Btn to="/faq" kind="ink">{L("שאלות נפוצות", "Questions")}</Btn>
      </CtaBand>
    </>
  )
}
