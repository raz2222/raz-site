import { CtaBand } from "@/components/Bands"
import { PageHead } from "@/components/PageHead"
import { useEffect, useMemo, useState } from "react"
import { PlanThumb } from "@/components/PlanThumb"
import { Reveal } from "@/components/ui"
import { PLANS, PROJECTS, netArea, outArea, t } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"
import { Link } from "@/lib/router"
import { LeftBadge, price } from "./Project"

type Size = "all" | "3" | "4" | "5" | "ph"
const sizeOf = (plan: string): Size => (plan === "ph" ? "ph" : plan === "garden" ? "5" : (plan as Size))

/** Every home type in every project on one page, each with its plan drawn small:
 * the place to compare plans side by side before choosing a project */
export function Apartments() {
  useEffect(() => setPageTitle(L("דירות ותוכניות", "Homes and plans")), [])
  /* the home page's finder arrives with ?rooms= and ?project= */
  const q = new URLSearchParams(typeof location === "undefined" ? "" : location.search)
  const [size, setSize] = useState<Size>(() => (["3", "4", "5", "ph"].includes(q.get("rooms") ?? "") ? (q.get("rooms") as Size) : "all"))
  const [proj, setProj] = useState(() => PROJECTS.find((p) => p.slug === q.get("project"))?.slug ?? "all")
  const [onlyFree, setOnlyFree] = useState(false)
  const all = useMemo(() => PROJECTS.flatMap((p) => p.types.map((a) => ({ p, a }))), [])
  const list = all.filter(({ p, a }) => (size === "all" || sizeOf(a.plan) === size) && (proj === "all" || p.slug === proj) && (!onlyFree || (a.left ?? 0) > 0))
  const sizes: [Size, string][] = [
    ["all", L("הכל", "All")],
    ["3", L("3 חדרים", "3 rooms")],
    ["4", L("4 חדרים", "4 rooms")],
    ["5", L("5 חדרים", "5 rooms")],
    ["ph", L("פנטהאוז וגג", "Penthouse & roof")],
  ]
  const chip = (on: boolean) => `h-10 shrink-0 whitespace-nowrap rounded-full px-5 text-[14px] max-md:h-9 max-md:px-3.5 max-md:text-[13px] transition-colors ${on ? "bg-ink text-paper" : "text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line)] hover:text-ink"}`
  return (
    <>
    <PageHead trail={[[L("דירות ותוכניות", "Homes and plans")]]} img="oren-living" title={L("כל התוכניות במקום אחד", "Every plan in one place")} lead={L("השוו בין סוגי הדירות בכל הפרויקטים לפי גודל, שטח ומחיר, ופתחו כל אחת לתוכנית המלאה.", "Compare every home type across our projects by size, area and price, and open any of them to the full plan.")} />
    <div className="wrap pb-[clamp(80px,11vw,160px)]">

      <div className="mt-14 flex flex-col gap-4 border-b border-line pb-6">
        <div className="flex flex-wrap gap-2 max-md:-mx-5 max-md:flex-nowrap max-md:gap-1.5 max-md:overflow-x-auto max-md:px-5 max-md:[scrollbar-width:none]" role="group" aria-label={L("גודל", "Size")}>
          {sizes.map(([k, v]) => (
            <button key={k} aria-pressed={size === k} onClick={() => setSize(k)} className={chip(size === k)}>{v}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={L("פרויקט", "Project")}>
          <button aria-pressed={proj === "all"} onClick={() => setProj("all")} className={chip(proj === "all")}>{L("כל הפרויקטים", "All projects")}</button>
          {PROJECTS.map((p) => (
            <button key={p.slug} aria-pressed={proj === p.slug} onClick={() => setProj(p.slug)} className={chip(proj === p.slug)}>{t(p.name)}</button>
          ))}
          <label className="ms-auto flex min-h-10 cursor-pointer items-center gap-3 text-[14px] text-ink-2">
            <input type="checkbox" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} className="h-4 w-4 accent-[var(--color-gold)]" />
            {L("רק מה שפנוי", "Available only")}
          </label>
        </div>
      </div>

      <p className="mt-6 text-[14px] text-ink-3" aria-live="polite">{L(`${list.length} סוגי דירות`, `${list.length} home types`)}</p>
      {list.length === 0 ? (
        <p className="display h3 py-24 text-ink-3">{L("אין דירה שמתאימה לסינון הזה", "No home matches that filter")}</p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {list.map(({ p, a }) => {
            const plan = PLANS[a.plan]
            return (
              <Reveal as="li" key={`${p.slug}/${a.slug}`}>
                <Link to={`/projects/${p.slug}/${a.slug}`} className="group flex h-full flex-col bg-white/45 p-6 transition-colors hover:bg-white/80">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="label">{t(p.name)} · {t(p.city)}</span>
                    <LeftBadge n={a.left} className="shrink-0" />
                  </div>
                  <PlanThumb plan={plan} className="my-8 h-44 w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                  <h2 className="display text-[30px] leading-tight">{t(a.name)}</h2>
                  <p className="mt-1 text-[14px] text-ink-2">{t(a.floors)} · {t(a.aspect)}</p>
                  <div className="mt-auto flex items-end justify-between gap-4 border-t border-line pt-5">
                    <p className="num text-[20px]">
                      {netArea(plan)}
                      <span className="font-sans text-[12px] text-ink-3"> {L("מ״ר", "m²")} + {outArea(plan)} {L("חוץ", "out")}</span>
                    </p>
                    <p className="text-[15px]">{price(a.price)}</p>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </ul>
      )}
    </div>
    <CtaBand img="alon-living" />
    </>
  )
}
