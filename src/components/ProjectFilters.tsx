import { useMemo } from "react"
import { ALL, activeProjectCategories, activeProjectIndustries } from "@/lib/projectCategories"
import { translateCategory, translateIndustry } from "@/lib/projectTranslations"
import { cn } from "@/lib/utils"

type Filterable = { categories?: string[] | null; project_type?: string | null; industry?: string | null }

type Props = {
  projects: Filterable[]
  kind: string
  industry: string
  onKind: (v: string) => void
  onIndustry: (v: string) => void
  lang?: "he" | "en"
  className?: string
}

const LABELS = {
  he: { kind: "סוג", industry: "ענף" },
  en: { kind: "Type", industry: "Industry" },
}

/**
 * The two filter rows every project list shares: what was made (site, app,
 * film) and who it was made for (the client's field). There were five copies
 * of the first row, one per list; the second row was added here once so the
 * lists cannot drift apart again.
 */
export function ProjectFilters({ projects, kind, industry, onKind, onIndustry, lang = "he", className }: Props) {
  const kinds = useMemo(() => [ALL, ...activeProjectCategories(projects)], [projects])
  const industries = useMemo(() => [ALL, ...activeProjectIndustries(projects)], [projects])
  const t = LABELS[lang]

  if (kinds.length <= 1 && industries.length <= 1) return null

  return (
    <div className={cn("space-y-3", className)}>
      {kinds.length > 1 && (
        <Row
          label={t.kind}
          items={kinds}
          value={kind}
          onChange={onKind}
          render={(v) => (lang === "en" ? translateCategory(v) : v)}
        />
      )}
      {industries.length > 2 && (
        <Row
          label={t.industry}
          items={industries}
          value={industry}
          onChange={onIndustry}
          render={(v) => (lang === "en" ? translateIndustry(v) : v)}
        />
      )}
    </div>
  )
}

function Row({
  label,
  items,
  value,
  onChange,
  render,
}: {
  label: string
  items: string[]
  value: string
  onChange: (v: string) => void
  render: (v: string) => string
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <span className="flex-none w-10 font-mono text-[10px] uppercase tracking-wide text-dim">{label}</span>
      {/* One scrolling line on a phone, so nine chips do not push the work a screen down. */}
      <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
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
            {render(v)}
          </button>
        ))}
      </div>
    </div>
  )
}
