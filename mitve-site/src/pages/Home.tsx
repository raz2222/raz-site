import { Film } from "@/components/Film"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import ScrollReveal from "@/components/bits/ScrollReveal"
import { Deck, useDeck } from "@/lib/deck"
import { Hero } from "@/components/Hero"
import { Btn, Pic, Reveal } from "@/components/ui"
import { PLANS, PROJECTS, STATUS, netArea, t } from "@/lib/data"
import { LeadForm } from "@/components/LeadForm"
import { POSTS } from "./Updates"
import { navigate } from "@/lib/router"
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
      <Finder />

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

      <Cards />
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

      <Renewal />
      <News />

      <section className="on-dark bg-night text-paper">
        <div className="sec wrap grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24">
          <Reveal>
            <p className="label text-gold">{L("בשיווק עכשיו", "Selling now")}</p>
            <h2 className="display h2 mt-6 max-w-[16ch]">{L(`ארבעה פרויקטים. ${free} בתים פנויים.`, `Four projects. ${free} homes left.`)}</h2>
            <p className="lead mt-8 max-w-[40ch] text-paper/70">{L("השאירו טלפון ונחזור אליכם עם תוכניות, מחירים ומועד לביקור במשרד המכירות.", "Leave a number and we will call back with plans, prices and a time to visit the sales office.")}</p>
            <div className="mt-10">
              <Link to="/projects" className="arrow-link">{L("כל הפרויקטים", "All projects")}</Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <LeadForm dark />
          </Reveal>
        </div>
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

type Rooms = "all" | "3" | "4" | "5" | "ph"
const roomsOf = (plan: string) => (plan === "ph" ? "ph" : plan === "garden" ? "5" : plan)

/** What every Israeli developer's home page opens with under the hero (12-22):
 * find a home by place and size, and see the count before you go */
function Finder() {
  const [where, setWhere] = useState("all")
  const [rooms, setRooms] = useState<Rooms>("all")
  const n = PROJECTS.filter((p) => where === "all" || p.slug === where)
    .flatMap((p) => p.types)
    .filter((a) => (rooms === "all" || roomsOf(a.plan) === rooms) && (a.left ?? 0) > 0).length
  const go = () => {
    const q = new URLSearchParams()
    if (rooms !== "all") q.set("rooms", rooms)
    if (where !== "all") q.set("project", where)
    navigate(`/apartments${q.size ? `?${q}` : ""}`)
  }
  const chip = (on: boolean) => `h-11 rounded-full px-5 text-[14px] transition-colors ${on ? "bg-ink text-paper" : "text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line)] hover:text-ink"}`
  return (
    <section className="wrap relative z-10 -mt-px border-b border-line py-10" aria-label={L("חיפוש דירה", "Find a home")}>
      <div className="grid gap-8 lg:grid-cols-[auto_1fr_1fr_auto] lg:items-end lg:gap-12">
        <h2 className="display text-[clamp(28px,3vw,40px)] leading-none">{L("מצאו דירה", "Find a home")}</h2>
        <div>
          <p className="label mb-3">{L("איפה", "Where")}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={L("איפה", "Where")}>
            <button aria-pressed={where === "all"} onClick={() => setWhere("all")} className={chip(where === "all")}>{L("בכל מקום", "Anywhere")}</button>
            {PROJECTS.filter((p) => p.status !== "delivered").map((p) => (
              <button key={p.slug} aria-pressed={where === p.slug} onClick={() => setWhere(p.slug)} className={chip(where === p.slug)}>{t(p.city)}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="label mb-3">{L("חדרים", "Rooms")}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={L("חדרים", "Rooms")}>
            {([["all", L("הכל", "All")], ["3", "3"], ["4", "4"], ["5", "5"], ["ph", L("פנטהאוז", "Penthouse")]] as [Rooms, string][]).map(([k, v]) => (
              <button key={k} aria-pressed={rooms === k} onClick={() => setRooms(k)} className={`${chip(rooms === k)} min-w-11`}>{v}</button>
            ))}
          </div>
        </div>
        <button onClick={go} className="btn btn-gold whitespace-nowrap pe-[26px]" aria-live="polite">
          {n === 0 ? L("אין כרגע, לכל הדירות", "None now, see all") : L(`${n} סוגי דירות פנויים`, `${n} home types available`)}
        </button>
      </div>
    </section>
  )
}

/** The projects as cards, the way every developer's site lists them: status,
 * place, sizes, the starting price and how many are left (12-22) */
function Cards() {
  return (
    <section className="sec wrap border-t border-line">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label">{L("הפרויקטים", "Projects")}</p>
          <h2 className="display h2 mt-6">{L("איפה אנחנו בונים", "Where we are building")}</h2>
        </div>
        <Link to="/projects" className="arrow-link">{L("כל הפרויקטים", "All projects")}</Link>
      </Reveal>
      <ul className="mt-14 grid gap-x-8 gap-y-16 sm:grid-cols-2">
        {PROJECTS.map((p, i) => {
          const sizes = p.types.map((a) => netArea(PLANS[a.plan]))
          const prices = p.types.map((a) => a.price).filter(Boolean) as string[]
          const left = p.types.reduce((s, a) => s + (a.left ?? 0), 0)
          const nums = p.types.map((a) => +a.plan).filter((n) => n > 0)
          const extra = [...new Set(p.types.filter((a) => !(+a.plan > 0)).map((a) => (a.plan === "ph" ? L("פנטהאוז", "penthouse") : L("גן", "garden"))))]
          const rooms = [nums.length ? (Math.min(...nums) === Math.max(...nums) ? `${nums[0]}` : `${Math.min(...nums)}–${Math.max(...nums)}`) : "", ...extra].filter(Boolean)
          return (
            <Reveal as="li" key={p.slug} delay={(i % 2) * 100}>
              <Link to={`/projects/${p.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Pic name={p.cover} alt={t(p.name)} sizes="(max-width: 640px) 100vw, 50vw" className="transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
                  <span className="pill absolute top-5 start-5">{t(STATUS[p.status])}</span>
                </div>
                <div className="mt-6 flex items-baseline justify-between gap-4">
                  <h3 className="display text-[clamp(28px,2.6vw,38px)] leading-none">{t(p.name)}</h3>
                  <span className="text-[14px] text-ink-3">{t(p.city)}</span>
                </div>
                <p className="mt-3 max-w-[48ch] text-ink-2">{t(p.line)}</p>
                <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5 text-[14px]">
                  <div>
                    <dt className="text-ink-3">{L("דירות", "Homes")}</dt>
                    <dd className="mt-1">{nums.length > 0 && <><span dir="ltr" className="num">{rooms[0]}</span> {L("חדרים", "rooms")}</>}{rooms.length > (nums.length ? 1 : 0) && <span className="block text-ink-2">{(nums.length ? rooms.slice(1) : rooms).join(", ")}</span>}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-3">{L("שטח", "Area")}</dt>
                    <dd className="num mt-1"><span dir="ltr">{Math.min(...sizes)}–{Math.max(...sizes)}</span> {L("מ״ר", "m²")}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-3">{left ? L("החל מ", "From") : L("מצב", "Status")}</dt>
                    <dd className="num mt-1">{left && prices.length ? `₪${prices.sort((a, b) => +a.replace(/,/g, "") - +b.replace(/,/g, ""))[0]}` : L("נמכר במלואו", "Sold out")}</dd>
                  </div>
                </dl>
                {left > 0 && <p className="mt-4 text-[14px] text-gold">{L(`${left} דירות פנויות`, `${left} homes available`)}</p>}
              </Link>
            </Reveal>
          )
        })}
      </ul>
    </section>
  )
}

/** Urban renewal: every Israeli developer's home page has it (12-22).
 * Sample copy, true to a fictional company: no figures, no named sites */
function Renewal() {
  const points = [
    [L("תמ״א 38 ופינוי בינוי", "TAMA 38 and clear and rebuild"), L("בודקים את הבניין והחלקה ואומרים בכנות מה אפשר לבנות שם, לפני שמבקשים חתימה.", "We study the building and the plot and say honestly what can be built there, before anyone is asked to sign.")],
    [L("עורך דין ושמאי לדיירים", "A lawyer and an appraiser for the residents"), L("הדיירים בוחרים עורך דין ושמאי משלהם, ואנחנו משלמים עליהם.", "The residents choose their own lawyer and appraiser, and we pay for them.")],
    [L("דירה חלופית וליווי", "Rent and a contact person"), L("שכר דירה לכל תקופת הבנייה ואיש קשר אחד שעונה לטלפון.", "Rent for the whole build, and one contact person who answers the phone.")],
  ]
  return (
    <section className="sec wrap grid items-center gap-14 border-t border-line md:grid-cols-2 md:gap-24">
      <Reveal>
        <p className="label">{L("התחדשות עירונית", "Urban renewal")}</p>
        <h2 className="display h2 mt-6">{L("הבניין הישן שלכם, בית חדש באותו רחוב", "Your old building, a new home on the same street")}</h2>
        <ol className="mt-10 border-t border-line">
          {points.map(([k, v], i) => (
            <li key={k} className="grid grid-cols-[40px_1fr] gap-x-4 border-b border-line py-6">
              <span className="num text-[15px] text-gold">0{i + 1}</span>
              <div>
                <h3 className="text-[19px] font-medium">{k}</h3>
                <p className="mt-2 text-ink-2">{v}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <Link to="/contact" className="arrow-link">{L("בדיקת בניין ללא עלות", "A free look at your building")}</Link>
        </div>
      </Reveal>
      <Reveal className="relative aspect-[4/5] overflow-hidden" delay={120}>
        <Pic name="tamar-ext" alt={L("בניין מגורים שהושלם, תמר", "A completed building, Tamar")} sizes="(max-width: 768px) 100vw, 50vw" zoom />
      </Reveal>
    </section>
  )
}

/** The latest three posts from the building sites (12-22) */
function News() {
  const fmt = (d: string) => new Date(d).toLocaleDateString(L("he-IL", "en-GB"), { day: "numeric", month: "long", year: "numeric" })
  return (
    <section className="sec wrap border-t border-line">
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label">{L("מהשטח", "From the sites")}</p>
          <h2 className="display h2 mt-6">{L("עדכוני בנייה", "Building updates")}</h2>
        </div>
        <Link to="/updates" className="arrow-link">{L("כל העדכונים", "All updates")}</Link>
      </Reveal>
      <ul className="mt-14 grid gap-10 md:grid-cols-3">
        {POSTS.slice(0, 3).map((u, i) => {
          const p = PROJECTS.find((x) => x.slug === u.slug)!
          return (
            <Reveal as="li" key={u.date} delay={i * 90}>
              <Link to="/updates" className="group block">
                <div className="aspect-[3/2] overflow-hidden">
                  <Pic name={u.img} alt={t(p.name)} sizes="(max-width: 768px) 100vw, 33vw" className="transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
                </div>
                <p className="mt-5 text-[14px] text-ink-3"><time dateTime={u.date}>{fmt(u.date)}</time> · {t(p.name)}</p>
                <p className="mt-2 text-[17px]">{t(u.text)}</p>
              </Link>
            </Reveal>
          )
        })}
      </ul>
    </section>
  )
}
