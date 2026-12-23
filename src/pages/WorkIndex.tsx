import { useState } from "react"
import { useProjects } from "@/hooks/useProjects"
import { visibleProjects } from "@/lib/projectCategories"
import { usePageSeo } from "@/hooks/usePageSeo"
import { useHreflang } from "@/hooks/useHreflang"
import { Reveal } from "@/components/Reveal"
import { PageHeader } from "@/components/PageHeader"
import { ProjectPosterCard } from "@/components/ProjectPosterCard"
import { ProjectFilters } from "@/components/ProjectFilters"

export function WorkIndex() {
  const { projects, loading } = useProjects()
  const [filter, setFilter] = useState<string>("הכל")
  const [industry, setIndustry] = useState<string>("הכל")
  usePageSeo("seo_work")
  useHreflang("/work", "/en/work")

  const filtered = visibleProjects(projects, filter, industry)

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "בית", to: "/" }, { label: "עבודות נבחרות" }]}
        eyebrow="( עבודות נבחרות )"
        title="הכל, מכל מקום."
      />
      <section className="pb-28 md:pb-40">
        <div className="container">
        <Reveal delay={80} className="mt-4">
          <ProjectFilters projects={projects} kind={filter} industry={industry} onKind={setFilter} onIndustry={setIndustry} />
        </Reveal>

        {loading && (
          <div className="mt-16 font-mono text-xs text-dim uppercase">טוען…</div>
        )}

        <div key={filter + industry} className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5 animate-[fadeIn_0.3s_ease]">
          {filtered.map((p, i) => (
            <Reveal key={p.slug} delay={Math.min(i, 8) * 50}>
              <ProjectPosterCard project={p} href={`/work/${p.slug}`} />
            </Reveal>
          ))}
        </div>

        {!loading && filtered.length === 0 && (
          <p className="mt-16 text-dim text-sm">אין עדיין עבודות בקטגוריה הזו.</p>
        )}
        </div>
      </section>
    </>
  )
}
