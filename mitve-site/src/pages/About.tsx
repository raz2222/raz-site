import { useEffect } from "react"
import { Btn, Pic, Reveal } from "@/components/ui"
import { PROJECTS } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"

export function About() {
  useEffect(() => setPageTitle(L("החברה", "Company")), [])
  const rules = [
    [L("אור משני כיוונים", "Light from two sides"), L("אף סלון שלנו לא פונה לכיוון אחד בלבד. אם התוכנית לא מאפשרת את זה, משנים את התוכנית.", "None of our living rooms faces one way only. If the plan will not allow it, the plan changes.")],
    [L("חומר אמיתי", "Real materials"), L("אבן, עץ ופליז במקומות שנוגעים בהם. חיפוי שנראה כמו אבן אינו אבן.", "Stone, timber and bronze where hands touch. Cladding that looks like stone is not stone.")],
    [L("מחיר אחד", "One price"), L("המחיר במחירון הוא המחיר בחוזה. ההבדל בין הדירות הוא הקומה והכיוון, לא מי שאל.", "The list price is the contract price. Homes differ by floor and aspect, not by who asked.")],
    [L("שנה אחרי", "A year after"), L("צוות האחריות שלנו עונה בתוך יומיים בשנה הראשונה, ובא לבדוק בעצמו.", "In the first year our warranty team answers within two days and comes to look in person.")],
  ]
  return (
    <>
      <div className="wrap pt-[clamp(140px,16vw,220px)]">
        <p className="label">{L("החברה", "The company")}</p>
        <h1 className="display h1 mt-6 max-w-[14ch]">{L("קודם קו, אחר כך קיר", "First a line, then a wall")}</h1>
      </div>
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
          <Pic name="alon-ext" alt={L("בניין אלון, רמת השרון", "Alon, Ramat HaSharon")} sizes="(max-width: 768px) 100vw, 50vw" />
          <span className="pill absolute bottom-5 start-5">{L("אלון · רמת השרון", "Alon · Ramat HaSharon")}</span>
        </Reveal>
      </section>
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
      <section className="sec wrap text-center">
        <h2 className="display h2 mx-auto max-w-[16ch]">{L("הדרך הכי טובה להכיר אותנו היא לבקר", "The best way to know us is a visit")}</h2>
        <div className="mt-10 flex justify-center">
          <Btn to="/contact">{L("תיאום פגישה", "Book a visit")}</Btn>
        </div>
      </section>
    </>
  )
}
