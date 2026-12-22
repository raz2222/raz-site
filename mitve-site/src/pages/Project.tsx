import { Count } from "@/components/Count"
import { Film } from "@/components/Film"
import { openLightbox } from "@/components/Lightbox"
import { Crumbs } from "@/components/PageHead"
import { useEffect, useRef, useState } from "react"
import { LeadForm } from "@/components/LeadForm"
import { Btn, Pic, Reveal, Spec } from "@/components/ui"
import { PLANS, PROJECTS, STATUS, netArea, t, type Project as P } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"
import { Link } from "@/lib/router"
import { ProjectCard } from "./Projects"

export const price = (v?: string) => (v ? L(`החל מ־${v} ₪`, `From ₪${v}`) : L("אוכלס", "Sold out"))
export const leftOf = (n?: number) => (n === undefined ? "" : n === 0 ? L("נמכרו כולן", "All sold") : n === 1 ? L("נותרה אחת", "One left") : L(`נותרו ${n}`, `${n} left`))

/** How many are left, as a badge: three or fewer are dark with a breathing dot, none is quiet */
export function LeftBadge({ n, className = "" }: { n?: number; className?: string }) {
  if (n === undefined) return null
  return (
    <span className={`left-badge ${n === 0 ? "gone" : n <= 3 ? "few" : ""} ${className}`}>
      <i aria-hidden />
      {leftOf(n)}
    </span>
  )
}

/** Pictures in a row that scrolls sideways, with the reference's dashes for where you are */
function Gallery({ p }: { p: P }) {
  const ref = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const onScroll = () => {
    const el = ref.current
    if (!el) return
    const w = (el.firstElementChild as HTMLElement)?.offsetWidth || 1
    setAt(Math.round(Math.abs(el.scrollLeft) / (w + 24)))
  }
  const go = (i: number) => {
    const el = ref.current
    const c = el?.children[i] as HTMLElement | undefined
    c?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" })
  }
  /* a mouse can drag the row the way a finger swipes it; a click that did not drag opens the picture */
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const shots = p.images.map((m) => ({ name: m.src, alt: t(m.caption) }))
  return (
    <section className="sec" aria-label={L("גלריה", "Gallery")}>
      <div className="wrap flex items-end justify-between gap-6">
        <h2 className="display h2">{L("גלריה", "Gallery")}</h2>
        <div className="flex gap-2 pb-3">
          {p.images.map((_, i) => (
            <button key={i} onClick={() => go(i)} className="py-3" aria-label={L(`תמונה ${i + 1}`, `Image ${i + 1}`)} aria-current={i === at}>
              <span className={`block h-px transition-all duration-500 ${i === at ? "w-12 bg-gold" : "w-6 bg-ink/25"}`} />
            </button>
          ))}
        </div>
      </div>
      <div
        ref={ref}
        onScroll={onScroll}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !ref.current) return
          drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false }
          ref.current.style.scrollSnapType = "none"
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d || !ref.current) return
          if (Math.abs(e.clientX - d.x) > 6) d.moved = true
          ref.current.scrollLeft = d.left - (e.clientX - d.x)
        }}
        onPointerUp={() => {
          const d = drag.current
          if (!d || !ref.current) return
          ref.current.style.scrollSnapType = ""
          if (d.moved) go(at)
          setTimeout(() => (drag.current = null))
        }}
        onPointerLeave={() => drag.current && ref.current && (ref.current.style.scrollSnapType = "", (drag.current = null))}
        className="noscroll mt-12 flex cursor-grab snap-x snap-mandatory gap-6 overflow-x-auto px-[clamp(20px,5vw,72px)] active:cursor-grabbing"
      >
        {p.images.map((m, i) => (
          <figure key={m.src} className="w-[86vw] shrink-0 snap-start md:w-[62vw]">
            <button
              type="button"
              onClick={() => !drag.current?.moved && openLightbox(shots, i)}
              aria-label={L(`הגדלת התמונה: ${t(m.caption)}`, `Enlarge: ${t(m.caption)}`)}
              className="group relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden"
            >
              <Pic name={m.src} alt={t(m.caption)} sizes="(max-width: 768px) 86vw, 62vw" className="pointer-events-none transition-transform duration-[1.2s] ease-[var(--ease-out-soft)] group-hover:scale-[1.03]" />
            </button>
            <figcaption className="mt-4 text-[14px] text-ink-2">{t(m.caption)}</figcaption>
          </figure>
        ))}
        <span className="w-px shrink-0" aria-hidden />
      </div>
    </section>
  )
}

export function Project({ p }: { p: P }) {
  useEffect(() => setPageTitle(t(p.name)), [p])
  const others = PROJECTS.filter((x) => x.slug !== p.slug).slice(0, 2)
  return (
    <>
      <section className="on-dark relative h-[100dvh] min-h-[560px] overflow-hidden text-paper">
        <Pic name={p.cover} alt={t(p.images[0].caption)} eager className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/25" />
        <div className="wrap absolute inset-x-0 bottom-0 pb-[clamp(40px,7vw,96px)]">
          <Crumbs light trail={[[L("פרויקטים", "Projects"), "/projects"], [t(p.name)]]} />
          <span className="pill mt-6">{t(STATUS[p.status])}</span>
          <h1 className="display mt-6 text-[clamp(64px,13vw,200px)] leading-[0.9]">{t(p.name)}</h1>
          <p className="mt-5 text-[18px] text-paper/85">{t(p.address)}</p>
        </div>
      </section>

      <section className="sec wrap grid gap-16 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
          <p className="label">{t(p.city)}</p>
          <h2 className="display h2 mt-6">{t(p.line)}</h2>
        </Reveal>
        <Reveal>
          {p.story.map((s, i) => (
            <p key={i} className={`lead ${i ? "mt-6" : ""}`}>{t(s)}</p>
          ))}
          <div className="mt-12">
            <Spec
              cols={2}
              items={[
                [L("קומות", "Floors"), String(p.floors)],
                [L("דירות", "Homes"), String(p.homes)],
                [p.status === "delivered" ? L("אוכלס", "Completed") : L("מסירה צפויה", "Expected handover"), p.year],
                [L("שלב", "Stage"), t(STATUS[p.status])],
              ]}
            />
          </div>
          {p.tour && (
            <div className="mt-12 border border-line p-8">
              <p className="display text-[26px] leading-tight">{L("בחרו קומה וטוסו פנימה", "Pick a floor and fly in")}</p>
              <p className="mt-3 text-ink-2">{L("לפרויקט אתר משלו, עם טיסת רחפן אל כל קומה וסיור 360 בדירות.", "The project has its own site, with a drone flight into every floor and a 360 tour of the homes.")}</p>
              <div className="mt-6">
                <Btn href={p.tour}>{L("לסיור במגדל", "Open the tower tour")}</Btn>
              </div>
            </div>
          )}
        </Reveal>
      </section>

      <Gallery p={p} />

      <section className="sec wrap" aria-labelledby="types">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label">{L("הדירות", "The homes")}</p>
            <h2 id="types" className="display h2 mt-6">{L(`${p.types.length} סוגי דירות`, `${p.types.length} home types`)}</h2>
          </div>
        </Reveal>
        <ul className="mt-14 border-t border-line">
          {p.types.map((x) => (
            <Reveal as="li" key={x.slug} className="border-b border-line">
              <Link to={`/projects/${p.slug}/${x.slug}`} className="group grid items-center gap-6 py-8 sm:grid-cols-[180px_1fr_auto] md:grid-cols-[220px_1.2fr_1fr_1fr_auto]">
                <div className="aspect-[4/3] overflow-hidden max-sm:hidden">
                  <Pic name={x.image ?? p.cover} alt="" sizes="220px" className="transition-transform duration-[1.2s] group-hover:scale-105" />
                </div>
                <div>
                  <h3 className="display text-[32px] leading-tight">{t(x.name)}</h3>
                  <LeftBadge n={x.left} className="mt-3 md:hidden" />
                  <p className="mt-1 text-[15px] text-ink-2">{t(x.floors)} · {t(x.aspect)}</p>
                </div>
                <p className="num text-[22px] max-md:hidden">
                  {netArea(PLANS[x.plan])} <span className="text-[13px] text-ink-3">{L("מ״ר נטו", "m² net")}</span>
                </p>
                <div className="max-md:hidden">
                  <p className="text-[17px]">{price(x.price)}</p>
                  <LeftBadge n={x.left} className="mt-2" />
                </div>
                <span className="arrow-link justify-self-start sm:justify-self-end">{L("תוכנית ומפרט", "Plan and spec")}</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="sec bg-paper-2">
        <div className="wrap grid gap-16 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <p className="label">{L("מפרט", "Specification")}</p>
            <h2 className="display h2 mt-6">{L("מה בתוך הקירות", "What is inside the walls")}</h2>
          </Reveal>
          <Reveal>
            <Spec items={p.spec.map(([k, v]) => [t(k), t(v)])} cols={2} />
          </Reveal>
        </div>
      </section>

      <section className="sec wrap grid gap-16 lg:grid-cols-[1fr_1.4fr]">
        <Reveal>
          <p className="label">{L("השכונה", "The neighbourhood")}</p>
          <h2 className="display h2 mt-6">{L("הכל בהליכה", "All of it on foot")}</h2>
          <p className="lead mt-6">{t(p.address)}</p>
        </Reveal>
        <ul className="border-t border-line">
          {p.near.map(([k, m]) => (
            <Reveal as="li" key={k[0]} className="flex items-baseline justify-between border-b border-line py-6">
              <span className="text-[19px]">{t(k)}</span>
              <span className="num text-[34px] leading-none">
                <Count value={m} duration={1.2} /> <span className="font-sans text-[13px] text-ink-3">{L("דק׳ הליכה", "min walk")}</span>
              </span>
            </Reveal>
          ))}
        </ul>
      </section>

      {p.slug === "nof" && <Film to="" />}

      {p.status !== "delivered" && (
        <section id="visit" className="on-dark bg-night text-paper">
          <div className="sec wrap grid gap-16 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="label !text-gold">{t(p.name)}</p>
              <h2 className="display h2 mt-6">{L("תיאום ביקור במשרד המכירות", "Visit the sales office")}</h2>
            </div>
            <LeadForm project={p.slug} dark />
          </div>
        </section>
      )}

      <section className="sec wrap">
        <h2 className="display h2">{L("עוד פרויקטים", "More projects")}</h2>
        <div className="mt-14 grid gap-12 md:grid-cols-2">
          {others.map((o) => (
            <ProjectCard key={o.slug} p={o} />
          ))}
        </div>
      </section>
    </>
  )
}
