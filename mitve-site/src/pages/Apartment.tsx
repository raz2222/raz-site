import { Turn3D } from "@/components/Turn3D"
import { Crumbs } from "@/components/PageHead"
import { useEffect } from "react"
import { LeadForm } from "@/components/LeadForm"
import { Plan } from "@/components/Plan"
import { Pic, Reveal, Spec } from "@/components/ui"
import { PLANS, netArea, outArea, t, type AptType, type Project } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"
import { Link } from "@/lib/router"
import { leftOf, price } from "./Project"

export function Apartment({ p, a }: { p: Project; a: AptType }) {
  useEffect(() => setPageTitle(`${t(a.name)} · ${t(p.name)}`), [p, a])
  const plan = PLANS[a.plan]
  const out = outArea(plan)
  return (
    <>
      <div className="wrap pt-[clamp(120px,14vw,180px)]">
        <Crumbs trail={[[L("פרויקטים", "Projects"), "/projects"], [t(p.name), `/projects/${p.slug}`], [t(a.name)]]} />
        <div className="mt-10 grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
          <h1 className="display h1">{t(a.name)}</h1>
          <div className="lg:pb-4">
            <p className="text-[22px]">{price(a.price)}</p>
            <p className="mt-1 text-gold">{leftOf(a.left)}</p>
          </div>
        </div>
        <div className="mt-14">
          <Spec
            cols={4}
            items={[
              [L("שטח נטו", "Net area"), L(`${netArea(plan)} מ״ר`, `${netArea(plan)} m²`)],
              [L("שטח חוץ", "Outdoor area"), L(`${out} מ״ר`, `${out} m²`)],
              [L("קומות", "Levels"), t(a.floors)],
              [L("כיווני אוויר", "Aspect"), t(a.aspect)],
            ]}
          />
        </div>
      </div>

      <section className="sec wrap" aria-labelledby="plan">
        <Reveal className="mb-12 flex items-end justify-between gap-6">
          <h2 id="plan" className="display h2">{L("תוכנית הדירה", "The plan")}</h2>
          <p className="label max-sm:hidden">{L("מידות בס״מ · להמחשה בלבד", "Dimensions in cm · illustrative")}</p>
        </Reveal>
        <Reveal>
          <Plan plan={plan} />
        </Reveal>
      </section>

      <section className="sec bg-paper-2" aria-labelledby="turn">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_2fr]">
          <Reveal>
            <h2 id="turn" className="display h2">{L("הדירה בתלת מימד", "The home in 3D")}</h2>
            <p className="lead mt-6">{L("גררו את ההדמיה הצידה כדי לסובב את הדירה ולראות אותה מכל כיוון, בלי התקרה.", "Drag the render sideways to turn the home and see it from every side, with the ceiling off.")}</p>
          </Reveal>
          <Reveal>
            <Turn3D kind={a.plan === "garden" ? "5" : (a.plan as "3" | "4" | "5" | "ph")} />
          </Reveal>
        </div>
      </section>

      <section className="wrap">
        <Reveal className="relative aspect-[16/9] overflow-hidden max-md:aspect-[4/3]">
          <Pic name={a.image ?? p.cover} alt={t(a.name)} zoom={p.images.map((m) => ({ name: m.src, alt: t(m.caption) })).concat(p.images.some((m) => m.src === (a.image ?? p.cover)) ? [] : [{ name: a.image ?? p.cover, alt: t(a.name) }])} />
          <span className="pill absolute bottom-5 start-5">{t(p.name)} · {t(a.name)}</span>
        </Reveal>
      </section>

      <section className="sec wrap">
        <h2 className="label">{L(`עוד דירות ב${t(p.name)}`, `More homes in ${t(p.name)}`)}</h2>
        <div className="mt-6 flex flex-wrap gap-2">
          {p.types.map((x) => (
            <Link key={x.slug} to={`/projects/${p.slug}/${x.slug}`} aria-current={x.slug === a.slug ? "page" : undefined} className={`h-11 rounded-full px-5 leading-[44px] text-[15px] transition-colors ${x.slug === a.slug ? "bg-ink text-paper" : "shadow-[inset_0_0_0_1px_var(--color-line)] hover:text-gold"}`}>
              {t(x.name)}
            </Link>
          ))}
        </div>
      </section>

      {p.status !== "delivered" && (
        <section className="on-dark bg-night text-paper">
          <div className="sec wrap grid gap-16 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="label !text-gold">{t(p.name)} · {t(a.name)}</p>
              <h2 className="display h2 mt-6">{L("רוצים לראות אותה?", "Want to see it?")}</h2>
            </div>
            <LeadForm project={p.slug} type={a.slug} dark />
          </div>
        </section>
      )}
    </>
  )
}
