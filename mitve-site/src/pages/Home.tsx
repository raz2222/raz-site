import { Film } from "@/components/Film"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import ScrollReveal from "@/components/bits/ScrollReveal"
import { Deck, useDeck } from "@/lib/deck"
import { Hero } from "@/components/Hero"
import { Btn, Pic, Reveal } from "@/components/ui"
import { PROJECTS, STATUS, t } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"
import { Link } from "@/lib/router"

const STEPS = () => [
  [L("קרקע", "Land"), L("אנחנו בוחרים מגרש רק כשאפשר לבנות עליו בית שנרצה לגור בו: רחוב שקט, עצים ותחבורה ציבורית בהליכה.", "We take on a plot only where we would live ourselves: a quiet street, trees, and transit within a walk.")],
  [L("תכנון", "Design"), L("כל תוכנית נבדקת דירה אחר דירה: אור משני כיוונים, מרפסת שלא מסתכלת אל השכן, ארון במקום שבו צריך ארון.", "Every plan is checked home by home: light from two sides, a balcony that does not face a neighbour, storage where storage belongs.")],
  [L("בנייה", "Build"), L("קבלן אחד, מנהל פרויקט אחד ועדכון חודשי לרוכשים עם תמונות מהאתר.", "One contractor, one project manager, and a monthly update to buyers with photos from the site.")],
  [L("מסירה", "Handover"), L("מסירה עם רשימת בדק מסודרת, ושנה ראשונה שבה צוות האחריות עונה בתוך יומיים.", "Handover with a written snag list, and a first year in which the warranty team answers within two days.")],
]

export function Home() {
  useEffect(() => setPageTitle(""), [])
  const homes = PROJECTS.reduce((s, p) => s + p.homes, 0)
  const free = PROJECTS.flatMap((p) => p.types).reduce((s, x) => s + (x.left ?? 0), 0)
  return (
    <>
      <Hero />

      <section className="sec wrap grid items-center gap-14 md:grid-cols-2 md:gap-24">
        <Reveal className="relative aspect-[4/5] overflow-hidden">
          <Pic name="oren-living" alt={L("סלון בדירה בקומה 11, אורן", "A living room on level 11, Oren")} sizes="(max-width: 768px) 100vw, 50vw" zoom />
          <span className="pill absolute bottom-5 start-5">{L("אורן · סלון, קומה 11", "Oren · living room, level 11")}</span>
        </Reveal>
        <Reveal>
          <p className="label">{L("החברה", "The company")}</p>
          <h2 className="display h2 mt-6">{L("בית מתחיל בקו נקי על נייר", "A home starts as a clean line on paper")}</h2>
          {/* React Bits ScrollReveal: the words come up from faint as the paragraph is scrolled through (Raz, 12-22) */}
          <ScrollReveal containerClassName="mt-8" textClassName="lead" baseOpacity={0.15} enableBlur={false} baseRotation={0} wordAnimationEnd="bottom 55%">
            {L(
              "מתווה מתכננת ובונה בתים למגורים בתל אביב ובשרון. אנחנו מחזיקים את כל הדרך בבית: את הקרקע, את התכנון, את הבנייה ואת השנה הראשונה אחרי המסירה.",
              "Mitve designs and builds homes in Tel Aviv and the Sharon. We keep the whole way in house: the land, the design, the build and the first year after handover."
            )}
          </ScrollReveal>
          <div className="mt-10">
            <Link to="/about" className="arrow-link">{L("על החברה", "About us")}</Link>
          </div>
        </Reveal>
      </section>

      <section className="wrap pb-[clamp(80px,11vw,160px)]">
        <dl className="grid grid-cols-2 border-t border-line lg:grid-cols-4">
          {[
            [String(PROJECTS.length), L("פרויקטים", "Projects")],
            [String(homes), L("דירות", "Homes")],
            [String(free), L("דירות פנויות היום", "Homes available now")],
            [String(new Set(PROJECTS.map((p) => p.city[0])).size), L("ערים", "Cities")],
          ].map(([n, k], i) => (
            <Reveal key={k} delay={i * 80} className="border-b border-line py-10 pe-6">
              <dd className="num text-[clamp(56px,7vw,96px)] leading-none">{n}</dd>
              <dt className="label mt-4">{k}</dt>
            </Reveal>
          ))}
        </dl>
      </section>

      <Showcase />
      <Film />

      <section className="sec wrap">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <p className="label">{L("איך אנחנו בונים", "How we build")}</p>
            <h2 className="display h2 mt-6">{L("ארבעה שלבים, צוות אחד", "Four stages, one team")}</h2>
          </Reveal>
          <ol className="border-t border-line">
            {STEPS().map(([k, v], i) => (
              <Reveal as="li" key={k} className="grid grid-cols-[56px_1fr] gap-4 border-b border-line py-8 sm:grid-cols-[80px_160px_1fr]">
                <span className="num text-[15px] text-gold">0{i + 1}</span>
                <span className="display text-[26px] leading-tight">{k}</span>
                <p className="col-start-2 text-ink-2 sm:col-start-3">{v}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec wrap border-t border-line">
        <Reveal>
          <p className="label">{L("בשיווק עכשיו", "Selling now")}</p>
          <h2 className="display h1 mt-6 max-w-[14ch]">{L(`ארבעה פרויקטים. ${free} בתים פנויים.`, `Four projects. ${free} homes left.`)}</h2>
          <div className="mt-12 flex flex-wrap gap-4">
            <Btn to="/contact">{L("תיאום פגישה", "Book a visit")}</Btn>
            <Btn to="/projects" kind="ink">{L("כל הפרויקטים", "All projects")}</Btn>
          </div>
        </Reveal>
      </section>
    </>
  )
}

/** The projects one at a time on the dark page, with the number large and faint
 * behind the name: the reference's amenities slider, used for the buildings */
function Showcase() {
  const [i, setI] = useState(0)
  const p = PROJECTS[i]
  const { track, bind, go } = useDeck(PROJECTS.length, i, setI)
  const text = useRef<HTMLDivElement>(null)
  /* the words arrive after the picture, one line after another */
  useLayoutEffect(() => {
    if (!text.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const t = gsap.fromTo(text.current.querySelectorAll("[data-in]"), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.07 })
    return () => void t.kill()
  }, [i])
  return (
    <section {...bind} className="on-dark relative touch-pan-y select-none overflow-hidden bg-night text-paper" aria-roledescription={L("גלריית פרויקטים", "project carousel")} aria-label={L("הפרויקטים שלנו", "Our projects")}>
      <div className="wrap grid min-h-[100dvh] items-center gap-12 py-24 lg:grid-cols-[1fr_1.15fr]">
        <div ref={text} className="relative" aria-live="polite">
          <span aria-hidden className="num pointer-events-none absolute -top-[0.55em] start-0 select-none text-[clamp(160px,22vw,320px)] leading-none text-paper/[.06]">
            0{i + 1}
          </span>
          <p data-in className="label relative !text-gold">{t(STATUS[p.status])} · {t(p.city)}</p>
          <h2 data-in className="display h1 relative mt-6">{t(p.name)}</h2>
          <p data-in className="relative mt-6 max-w-md text-[18px] leading-relaxed text-paper/70">{t(p.line)}</p>
          <div data-in className="relative mt-10 flex flex-wrap items-center gap-6">
            <Btn to={`/projects/${p.slug}`} kind="ink">{L("לפרויקט", "See the project")}</Btn>
          </div>
          <div className="relative mt-16 flex items-center gap-5">
            <button onClick={() => go(-1)} className="grid h-12 w-12 place-items-center rounded-full border border-paper/30 transition-colors hover:bg-paper hover:text-ink" aria-label={L("הפרויקט הקודם", "Previous project")}>
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" className="rtl:-scale-x-100" aria-hidden><path d="M16 10H4m5-5-5 5 5 5" /></svg>
            </button>
            <button onClick={() => go(1)} className="grid h-12 w-12 place-items-center rounded-full border border-paper/30 transition-colors hover:bg-paper hover:text-ink" aria-label={L("הפרויקט הבא", "Next project")}>
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" className="rtl:-scale-x-100" aria-hidden><path d="M4 10h12m-5-5 5 5-5 5" /></svg>
            </button>
            <div className="flex gap-2" aria-hidden>
              {PROJECTS.map((_, k) => (
                <span key={k} className={`h-px transition-all duration-500 ${k === i ? "w-10 bg-gold" : "w-5 bg-paper/30"}`} />
              ))}
            </div>
          </div>
        </div>
        <div className="relative aspect-[4/5] cursor-grab overflow-hidden active:cursor-grabbing lg:aspect-[5/6]">
          <Deck count={PROJECTS.length} index={i} track={track} render={(k) => <Pic name={PROJECTS[k].cover} alt={t(PROJECTS[k].images[0].caption)} sizes="(max-width: 1024px) 100vw, 55vw" />} />
        </div>
      </div>
    </section>
  )
}
