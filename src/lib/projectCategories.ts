import { PROJECT_CATEGORIES } from "./supabase"

/**
 * "אתרים" is the parent of every kind of site. Raz, 2026-12-20: whatever
 * appears under אתרי AI (or landing pages, or WordPress) must also appear
 * under אתרים, so the filter derives membership rather than trusting each
 * row to carry both tags. A row with project_type "website" counts too,
 * because that is what draws it with the website case study template.
 */
const SITE_KINDS = ["אתרים", "דפי נחיתה", "אתרי WordPress", "אתרי AI"]

type Filterable = { categories?: string[] | null; project_type?: string | null }

export function projectCategories(p: Filterable): string[] {
  const own = p.categories ?? []
  const isSite = p.project_type === "website" || own.some((c) => SITE_KINDS.includes(c))
  return isSite && !own.includes("אתרים") ? ["אתרים", ...own] : own
}

export function projectMatchesFilter(p: Filterable, filter: string): boolean {
  return filter === "הכל" || projectCategories(p).includes(filter)
}

export function activeProjectCategories(projects: Filterable[]): string[] {
  const used = new Set<string>()
  projects.forEach((p) => projectCategories(p).forEach((c) => used.add(c)))
  return PROJECT_CATEGORIES.filter((c) => used.has(c))
}
