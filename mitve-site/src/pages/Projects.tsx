import { CtaBand } from "@/components/Bands"
import { PageHead } from "@/components/PageHead"
import { useEffect, useState } from "react"
import { PhoneSlider, slide } from "@/components/PhoneSlider"
import { Pic, Reveal } from "@/components/ui"
import { PROJECTS, STATUS, t, type Project, type Status } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"
import { Link } from "@/lib/router"

export function ProjectCard({ p, big = false }: { p: Project; big?: boolean }) {
  return (
    <Link to={`/projects/${p.slug}`} className="group block">
      <div className={`relative overflow-hidden ${big ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
        <Pic name={p.cover} alt={t(p.images[0].caption)} sizes="(max-width: 768px) 100vw, 50vw" className="transition-transform duration-[1.4s] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]" />
        <span className="pill absolute start-5 top-5">{t(STATUS[p.status])}</span>
      </div>
      <div className="mt-6 flex items-baseline justify-between gap-6">
        <h3 className="display h3">{t(p.name)}</h3>
        <span className="label shrink-0">{t(p.city)}</span>
      </div>
      <p className="mt-3 max-w-md text-ink-2">{t(p.line)}</p>
    </Link>
  )
}

export function Projects() {
  useEffect(() => setPageTitle(L("פרויקטים", "Projects")), [])
  const [f, setF] = useState<Status | "all">("all")
  const list = PROJECTS.filter((p) => f === "all" || p.status === f)
  const tabs: [Status | "all", string][] = [["all", L("הכל", "All")], ...(Object.keys(STATUS) as Status[]).map((s) => [s, t(STATUS[s])] as [Status, string])]
  return (
    <>
    <PageHead trail={[[L("פרויקטים", "Projects")]]} img="nof-ext" title={L("בתים שבנינו ובונים", "Homes built and building")} />
    <div className="wrap pb-[clamp(80px,11vw,160px)]">
      <div className="mt-14 flex flex-wrap gap-2 border-b border-line pb-6 max-md:-mx-5 max-md:flex-nowrap max-md:gap-1.5 max-md:overflow-x-auto max-md:px-5 max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden" role="tablist" aria-label={L("סינון לפי שלב", "Filter by stage")}>
        {tabs.map(([k, v]) => (
          <button key={k} role="tab" aria-selected={f === k} onClick={() => setF(k)} className={`h-10 shrink-0 whitespace-nowrap rounded-full px-5 text-[14px] transition-colors max-md:h-9 max-md:px-3.5 max-md:text-[13px] ${f === k ? "bg-ink text-paper" : "text-ink-2 shadow-[inset_0_0_0_1px_var(--color-line)] hover:text-ink"}`}>
            {v}
            <span className="ms-2 text-[12px] opacity-60">{k === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.status === k).length}</span>
          </button>
        ))}
      </div>
      <PhoneSlider count={list.length} reset={f} className="mt-16 gap-x-12 gap-y-24">
        {list.map((p, i) => (
          <Reveal as="li" key={p.slug} className={`${slide} ${i % 2 ? "md:mt-40" : ""}`}>
            <ProjectCard p={p} />
          </Reveal>
        ))}
      </PhoneSlider>
    </div>
    <CtaBand img="oren-kitchen" />
    </>
  )
}
