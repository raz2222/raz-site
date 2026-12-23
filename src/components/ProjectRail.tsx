import type { ProjectRow } from "@/lib/supabase"
import { ProjectPosterCard } from "./ProjectPosterCard"
import { useCarouselProgress, CarouselProgressBar } from "./CarouselProgress"
import { cn } from "@/lib/utils"

/**
 * The projects as one sideways line of posters with a progress bar under it,
 * on a phone and on a desktop alike. The arrows are for a mouse, which cannot
 * swipe; a phone hides them.
 */
export function ProjectRail({
  projects,
  basePath = "/work",
  lang = "he",
  className,
}: {
  projects: ProjectRow[]
  basePath?: string
  lang?: "he" | "en"
  className?: string
}) {
  const { ref, thumb } = useCarouselProgress<HTMLDivElement>()

  function step(forward: boolean) {
    const el = ref.current
    if (!el) return
    const rtl = getComputedStyle(el).direction === "rtl"
    const amount = el.clientWidth * 0.8 * (forward ? 1 : -1) * (rtl ? -1 : 1)
    el.scrollBy({ left: amount, behavior: "smooth" })
  }

  const label = lang === "en" ? { prev: "Previous projects", next: "More projects" } : { prev: "הפרויקטים הקודמים", next: "עוד פרויקטים" }

  return (
    <div className={className}>
      <div
        ref={ref}
        className="flex overflow-x-auto overflow-y-hidden snap-x snap-mandatory gap-3 sm:gap-5 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden animate-[fadeIn_0.3s_ease]"
      >
        {projects.map((p) => (
          <ProjectPosterCard
            key={p.slug}
            project={p}
            href={`${basePath}/${p.slug}`}
            lang={lang}
            className="flex-none w-[70vw] max-w-[290px] sm:w-[270px] lg:w-[292px] snap-center sm:snap-start"
          />
        ))}
      </div>
      <div className="mt-5 flex items-center gap-4">
        <CarouselProgressBar thumb={thumb} className="flex-1" />
        {thumb.visible && (
          <div className="hidden sm:flex gap-2">
            {[false, true].map((forward) => (
              <button
                key={String(forward)}
                type="button"
                aria-label={forward ? label.next : label.prev}
                onClick={() => step(forward)}
                className={cn(
                  "w-10 h-10 rounded-full border border-white/15 text-white/80 hover:border-[#D1FE17] hover:text-[#D1FE17] transition-colors font-mono text-sm"
                )}
              >
                <span aria-hidden="true" className="inline-block rtl:-scale-x-100">{forward ? "→" : "←"}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
