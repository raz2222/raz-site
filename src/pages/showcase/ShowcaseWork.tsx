import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useProjects } from "@/hooks/useProjects"
import { visibleProjects } from "@/lib/projectCategories"
import { useDocumentMeta } from "@/hooks/useDocumentMeta"
import { useReducedMotion } from "@/hooks/useReducedMotion"
import { AutoVideo } from "@/components/AutoVideo"
import { Reveal } from "@/components/Reveal"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { ProjectPosterCard } from "@/components/ProjectPosterCard"
import { ShowcaseRevealText } from "@/components/showcase/ShowcaseRevealText"
import { SHOWCASE_EASE } from "@/lib/showcaseMotion"
import { ProjectFilters } from "@/components/ProjectFilters"

gsap.registerPlugin(ScrollTrigger)

// Same grid as EnglishWorkIndex.tsx, reused rather than imported directly
// because that page's links are hardcoded to /en/work/... — wrong for this
// subdomain's root-level /work routes.
export function ShowcaseWork() {
  const { projects, loading } = useProjects()
  const [filter, setFilter] = useState<string>("הכל")
  const [industry, setIndustry] = useState<string>("הכל")
  const gridRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  useDocumentMeta(
    "Selected Work · RAZ",
    "All of Raz Avramov's projects: websites, AI films and visual campaigns.",
    "/images/og-image.png"
  )

  const filtered = visibleProjects(projects, filter, industry)

  // Cards fade + rise in as the grid scrolls into view, staggered per
  // batch, instead of each card owning its own IntersectionObserver.
  useEffect(() => {
    if (reducedMotion || loading) return
    const grid = gridRef.current
    if (!grid) return
    const cards = grid.querySelectorAll<HTMLElement>("[data-work-card]")
    if (cards.length === 0) return

    const triggers = ScrollTrigger.batch(cards, {
      start: "top 88%",
      onEnter: (batch) =>
        gsap.fromTo(batch, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.7, ease: SHOWCASE_EASE, stagger: 0.08 }),
    })
    return () => triggers.forEach((t) => t.kill())
  }, [filter, loading, reducedMotion, filtered.length])

  return (
    <>
      <section dir="ltr" className="relative overflow-hidden pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="absolute inset-0" aria-hidden="true">
          <AutoVideo src="/videos/raz-showreel.mp4" className="w-full h-full object-cover contrast-[1.05] brightness-[0.45]" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/50" />
        </div>

        <div className="relative container text-left">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Selected Work" }]} className="mb-4" />
          <Reveal delay={40} className="font-mono text-xs uppercase tracking-wide text-dim mb-4">
            ( Selected Work )
          </Reveal>
          <ShowcaseRevealText as="h1" className="font-display font-black text-[clamp(32px,5.2vw,62px)] leading-[1.1] tracking-tight" delay={70}>
            Everything, from anywhere.
          </ShowcaseRevealText>
        </div>
      </section>

      <section dir="ltr" className="pb-28 md:pb-40 text-left">
        <div className="container">
          <Reveal delay={80} className="mt-4">
            <ProjectFilters projects={projects} kind={filter} industry={industry} onKind={setFilter} onIndustry={setIndustry} lang="en" />
          </Reveal>

          {loading && <div className="mt-16 font-mono text-xs text-dim uppercase">Loading…</div>}

          <div key={filter + industry} ref={gridRef} className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5 animate-[fadeIn_0.3s_ease]">
            {filtered.map((p) => (
              <div key={p.slug} data-work-card style={reducedMotion ? undefined : { opacity: 0 }}>
                <ProjectPosterCard project={p} href={`/work/${p.slug}`} lang="en" />
              </div>
            ))}
          </div>

          {!loading && filtered.length === 0 && <p className="mt-16 text-dim text-sm">No projects in this category yet.</p>}
        </div>
      </section>
    </>
  )
}
