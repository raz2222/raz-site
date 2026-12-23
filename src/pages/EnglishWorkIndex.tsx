import { useEffect, useState } from "react"
import { useProjects } from "@/hooks/useProjects"
import { visibleProjects } from "@/lib/projectCategories"
import { useDocumentMeta } from "@/hooks/useDocumentMeta"
import { useHreflang } from "@/hooks/useHreflang"
import { AutoVideo } from "@/components/AutoVideo"
import { Reveal } from "@/components/Reveal"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { ProjectPosterCard } from "@/components/ProjectPosterCard"
import { ProjectFilters } from "@/components/ProjectFilters"

export function EnglishWorkIndex() {
  const { projects, loading } = useProjects()
  const [filter, setFilter] = useState<string>("הכל")
  const [industry, setIndustry] = useState<string>("הכל")
  useDocumentMeta("Selected Work · RAZ", "All of Raz Avramov's projects: websites, AI films and visual campaigns.")
  useHreflang("/work", "/en/work")

  useEffect(() => {
    document.documentElement.lang = "en"
    document.documentElement.dir = "ltr"
    return () => {
      document.documentElement.lang = "he"
      document.documentElement.dir = "rtl"
    }
  }, [])

  const filtered = visibleProjects(projects, filter, industry)

  return (
    <>
      <section dir="ltr" className="relative overflow-hidden pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="absolute inset-0" aria-hidden="true">
          <AutoVideo
            src="/videos/raz-showreel.mp4"
            className="w-full h-full object-cover contrast-[1.05] brightness-[0.45]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/50" />
        </div>

        <div className="relative container text-left">
          <Breadcrumbs items={[{ label: "Home", to: "/en" }, { label: "Selected Work" }]} className="mb-4" />
          <Reveal delay={40} className="font-mono text-xs uppercase tracking-wide text-dim mb-4">
            ( Selected Work )
          </Reveal>
          <Reveal delay={70}>
            <h1 className="font-display font-black text-[clamp(32px,5.2vw,62px)] leading-[1.1] tracking-tight">
              Everything, from anywhere.
            </h1>
          </Reveal>
        </div>
      </section>

      <section dir="ltr" className="pb-28 md:pb-40 text-left">
        <div className="container">
          <Reveal delay={80} className="mt-4">
            <ProjectFilters projects={projects} kind={filter} industry={industry} onKind={setFilter} onIndustry={setIndustry} lang="en" />
          </Reveal>

          {loading && (
            <div className="mt-16 font-mono text-xs text-dim uppercase">Loading…</div>
          )}

          <div key={filter + industry} className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5 animate-[fadeIn_0.3s_ease]">
            {filtered.map((p, i) => (
              <Reveal key={p.slug} delay={Math.min(i, 8) * 50}>
                <ProjectPosterCard project={p} href={`/en/work/${p.slug}`} lang="en" />
              </Reveal>
            ))}
          </div>

          {!loading && filtered.length === 0 && (
            <p className="mt-16 text-dim text-sm">No projects in this category yet.</p>
          )}
        </div>
      </section>
    </>
  )
}
