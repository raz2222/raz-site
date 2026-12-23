import { useState } from "react"
import { Link } from "react-router-dom"
import { useProjects } from "@/hooks/useProjects"
import { Reveal } from "./Reveal"
import { Eyebrow } from "./Eyebrow"
import { ProjectRail } from "./ProjectRail"
import { ProjectFilters } from "@/components/ProjectFilters"
import { visibleProjects } from "@/lib/projectCategories"

export function SelectedWork() {
  const { projects, loading } = useProjects()
  const [filter, setFilter] = useState<string>("הכל")
  const [industry, setIndustry] = useState<string>("הכל")

  const filtered = visibleProjects(projects, filter, industry)

  return (
    <section id="work" className="py-28 md:py-40 section-divider">
      <div className="container">
        <Reveal className="mb-4">
          <Eyebrow>עבודות נבחרות</Eyebrow>
        </Reveal>
        <Reveal>
          <h2 className="font-display font-bold text-[clamp(30px,4.6vw,54px)] leading-[1.15] tracking-[-0.04em] text-gradient-accent text-shimmer">
            קודם תראו מה אני יודע לעשות.
          </h2>
        </Reveal>
        <Reveal delay={40}>
          <p className="mt-4 max-w-xl text-dim text-base md:text-lg leading-relaxed">
            אתרים, סרטים, קמפיינים וכמה רעיונות שהלכו קצת רחוק מדי.
          </p>
        </Reveal>

        <Reveal delay={80} className="mt-8">
          <ProjectFilters projects={projects} kind={filter} industry={industry} onKind={setFilter} onIndustry={setIndustry} />
        </Reveal>

        {loading && (
          <div className="mt-16 font-mono text-xs text-dim uppercase">טוען…</div>
        )}

        <ProjectRail key={filter + industry} projects={filtered} className="mt-12" />

        {!loading && filtered.length === 0 && (
          <p className="mt-16 text-dim text-sm">אין עדיין עבודות מהסוג הזה.</p>
        )}

        <Reveal className="mt-12">
          <Link
            to="/work"
            className="inline-flex items-center justify-center w-full sm:w-fit font-mono text-sm font-bold uppercase tracking-wide bg-[#D1FE17] text-black rounded-[8px] px-6 py-3 hover:scale-105 transition-transform"
          >
            כל העבודות ←
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
