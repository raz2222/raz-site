import { Count } from "@/components/Count"
import { PageHead } from "@/components/PageHead"
import { useEffect } from "react"
import { Pic, Reveal } from "@/components/ui"
import { CtaBand, PicBand } from "@/components/Bands"
import { PROJECTS, t } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"

export function About() {
  useEffect(() => setPageTitle(L("החברה", "Company")), [])
  const rules = [
    [L("אור משני כיוונים", "Light from two sides"), L("אף סלון שלנו לא פונה לכיוון אחד בלבד. אם התוכנית לא מאפשרת את זה, משנים את התוכנית.", "None of our living rooms faces one way only. If the plan will not allow it, the plan changes.")],
    [L("חומר אמיתי", "Real materials"), L("אבן, עץ ופליז במקומות שנוגעים בהם. חיפוי שנראה כמו אבן אינו אבן.", "Stone, timber and bronze where hands touch. Cladding that looks like stone is not stone.")],
    [L("מחיר אחד", "One price"), L("המחיר במחירון הוא המחיר בחוזה. ההבדל בין הדירות הוא הקומה והכיוון, לא מי שאל.", "The list price is the contract price. Homes differ by floor and aspect, not by who asked.")],
    [L("שנה אחרי", "A year after"), L("צוות האחריות שלנו עונה בתוך יומיים בשנה הראשונה, ובא לבדוק בעצמו.", "In the first year our warranty team answers within two days and comes to look in person.")],
  ]
  const nums: [number, string][] = [
    [PROJECTS.length, L("פרויקטים", "Projects")],
    [PROJECTS.reduce((n, p) => n + p.homes, 0), L("דירות", "Homes")],
    [new Set(PROJECTS.map((p) => t(p.city))).size, L("ערים", "Cities")],
    [Math.max(...PROJECTS.map((p) => p.floors)), L("קומות בגבוה שבהם", "Floors in the tallest")],
  ]
  return (
    <>
      <PageHead trail={[[L("החברה", "The company")]]} title={L("קודם קו, אחר כך קיר", "First a line, then a wall")} img="oren-ext" />
      <section className="sec wrap grid items-center gap-14 md:grid-cols-2 md:gap-24">
        <Reveal>
          <p className="lead">
            {L(
              "מתווה פירושו קו ראשון: הסקיצה שממנה הכל מתחיל. אנחנו חברת ייזום ובנייה קטנה בכוונה, שבונה מעט פרויקטים בכל פעם ומחזיקה כל אחד מהם מהמגרש ועד שנה אחרי המסירה.",
              "Mitve means an outline: the first sketch everything grows from. We are a development company that stays small on purpose, building a few projects at a time and keeping each one from the plot to a year after handover."
            )}
          </p>
          <p className="lead mt-6">
            {L(
              `עד היום: ${PROJECTS.length} פרויקטים בתל אביב ובשרון, מבניין בוטיק של ארבע־עשרה דירות ועד מגדל של ארבע־עשרה קומות.`,
              `So far: ${PROJECTS.length} projects in Tel Aviv and the Sharon, from a fourteen home boutique building to a fourteen storey tower.`
            )}
          </p>
        </Reveal>
        <Reveal className="relative aspect-[4/5] overflow-hidden">
          <Pic name="alon-ext" alt={L("בניין אלון, רמת השרון", "Alon, Ramat HaSharon")} sizes="(max-width: 768px) 100vw, 50vw" zoom />
          <span className="pill absolute bottom-5 start-5">{L("אלון · רמת השרון", "Alon · Ramat HaSharon")}</span>
        </Reveal>
      </section>
      <section className="wrap pb-[clamp(72px,9vw,128px)]">
        <dl className="grid grid-cols-2 border-t border-line md:grid-cols-4">
          {nums.map(([n, k], i) => (
            <Reveal key={k} delay={i * 80} className="border-b border-line py-8 pe-6 md:border-b-0">
              <dd className="num text-[clamp(52px,6vw,88px)] leading-none"><Count value={n} /></dd>
              <dt className="label mt-4">{k}</dt>
            </Reveal>
          ))}
        </dl>
      </section>
      <PicBand img="oren-living" alt={L("סלון בפרויקט אורן", "A living room at Oren")} />
      <section className="sec bg-paper-2">
        <div className="wrap">
          <h2 className="display h2">{L("מה אנחנו לא מתפשרים עליו", "What we do not trade away")}</h2>
          <ol className="mt-14 border-t border-line">
            {rules.map(([k, v], i) => (
              <Reveal as="li" key={k} className="grid gap-3 border-b border-line py-8 md:grid-cols-[80px_1fr_1.4fr] md:gap-8">
                <span className="num text-gold">0{i + 1}</span>
                <span className="display text-[28px] leading-tight">{k}</span>
                <p className="text-ink-2">{v}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
      <CtaBand img="tamar-ext" />
    </>
  )
}
