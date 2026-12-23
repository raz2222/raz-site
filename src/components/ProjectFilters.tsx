import { useMemo } from "react"
import { ALL, activeProjectCategories } from "@/lib/projectCategories"
import { translateCategory } from "@/lib/projectTranslations"
import { cn } from "@/lib/utils"

type Filterable = { categories?: string[] | null; project_type?: string | null; industry?: string | null }

type Props = {
  projects: Filterable[]
  value: string
  onChange: (v: string) => void
  lang?: "he" | "en"
  className?: string
}

/**
 * The one filter row every project list shares. It was briefly two rows, kind
 * and industry; Raz, 2026-12-23, asked for the single row back with the fields
 * folded into it as site kinds (אתרי שיווק, אתרי חינוך). Those chips come from
 * `activeProjectCategories`, so nothing here knows about industries.
 */
export function ProjectFilters({ projects, value, onChange, lang = "he", className }: Props) {
  const items = useMemo(() => [ALL, ...activeProjectCategories(projects)], [projects])
  if (items.length <= 1) return null

  return (
    <div
      role="group"
      aria-label={lang === "en" ? "Filter projects" : "סינון פרויקטים"}
      // One scrolling line on a phone, so the chips do not push the work a screen down.
      className={cn("flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible", className)}
    >
      {items.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={cn(
            "flex-none font-mono text-[10px] font-bold uppercase tracking-wide rounded-full px-4 py-2 border transition-colors",
            value === v ? "border-[#D1FE17] bg-[#D1FE17] text-black" : "border-white/15 text-dim hover:border-[#D1FE17]"
          )}
        >
          {lang === "en" ? translateCategory(v) : v}
        </button>
      ))}
    </div>
  )
}
