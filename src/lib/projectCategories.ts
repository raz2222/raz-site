export const PROJECT_CATEGORIES = [
  "אתרים",
  "דפי נחיתה",
  "אתרי WordPress",
  "אתרי AI",
  "אתרי נדל״ן",
  "אתרי אינדקס",
  "אפליקציות",
  "פרסומות AI",
  "פרסומות נדל״ן",
  "סרטוני AI",
  "תמונות מוצר",
  "ימי צילום AI",
  "UGC",
] as const


/**
 * "אתרים" is the parent of every kind of site. Raz, 2026-12-20: whatever
 * appears under אתרי AI (or landing pages, or WordPress) must also appear
 * under אתרים, so the filter derives membership rather than trusting each
 * row to carry both tags.
 *
 * Membership comes from the categories only, never from project_type
 * (Raz, 2026-12-20: "under אתרים there are projects that are not sites").
 * project_type "website" only picks the case study template, and the
 * iPhone app and a UGC ad both ride on it. An app is never a site, even
 * when it is tagged with a site kind.
 */
const SITE_KINDS = ["אתרים", "דפי נחיתה", "אתרי WordPress", "אתרי AI", "אתרי נדל״ן", "אתרי אינדקס"]

type Filterable = { categories?: string[] | null; project_type?: string | null; industry?: string | null }

/**
 * A site also belongs to "אתרי <ענף>" for its client's field. Raz, 2026-12-23:
 * he wanted the one filter row back as it was, with the fields added to it as
 * site kinds (אתרי שיווק, אתרי חינוך) because that is what people search for.
 * "אתרי נדל״ן" was already a category typed by hand; the rest are derived from
 * `projects.industry`, so tagging a project's field is all it takes.
 */
export function industrySiteKind(industry: string): string {
  return `אתרי ${industry}`
}

export function projectCategories(p: Filterable): string[] {
  const own = p.categories ?? []
  const isSite = !own.includes("אפליקציות") && own.some((c) => SITE_KINDS.includes(c))
  if (!isSite) return own
  const out = own.includes("אתרים") ? [...own] : ["אתרים", ...own]
  const byField = p.industry ? industrySiteKind(p.industry) : null
  if (byField && !out.includes(byField)) out.push(byField)
  return out
}

export function projectMatchesFilter(p: Filterable, filter: string): boolean {
  return filter === "הכל" || projectCategories(p).includes(filter)
}

export function activeProjectCategories(projects: Filterable[]): string[] {
  const used = new Set<string>()
  projects.forEach((p) => projectCategories(p).forEach((c) => used.add(c)))
  const fixed = PROJECT_CATEGORIES as readonly string[]
  // The field chips sit with the other site kinds, right before the apps.
  const byField = activeProjectIndustries(projects)
    .map(industrySiteKind)
    .filter((c) => used.has(c) && !fixed.includes(c))
  const at = fixed.indexOf("אפליקציות")
  return [...fixed.slice(0, at), ...byField, ...fixed.slice(at)].filter((c) => used.has(c))
}

/**
 * The three kinds of work, in the order a list shows them. Raz, 2026-12-23:
 * under הכל the projects were mixed · a site, then a film, then an app, in
 * whatever order `sort_order` happened to leave them. Grouping here keeps each
 * kind together and leaves `sort_order` to decide only the order inside a kind,
 * so adding a project never needs the others renumbered.
 */
const DOMAIN_ORDER = ["site", "app", "ai"] as const
export type ProjectDomain = (typeof DOMAIN_ORDER)[number]

export function projectDomain(p: Filterable): ProjectDomain {
  const own = p.categories ?? []
  if (own.includes("אפליקציות")) return "app"
  if (own.some((c) => SITE_KINDS.includes(c))) return "site"
  return "ai"
}

/**
 * The client's field, the second way to cut the list. Raz, 2026-12-23: tags by
 * ענף, so a real-estate developer sees the real-estate work in one tap whether
 * it was a site or a film. One value per project, in `projects.industry`; a
 * project with none (the studio's own film) shows only under הכל. The order
 * here is the order of the chips.
 */
export const PROJECT_INDUSTRIES = [
  "נדל״ן",
  "טכנולוגיה",
  "אופנה",
  "תכשיטים",
  "טיפוח ויופי",
  "רכב",
  "אוכל",
  "חינוך",
  "שיווק",
] as const

export const ALL = "הכל"

export function activeProjectIndustries(projects: Filterable[]): string[] {
  const used = new Set(projects.map((p) => p.industry).filter((i): i is string => !!i))
  const known = PROJECT_INDUSTRIES.filter((i) => used.has(i))
  // An industry typed in the admin that this list has not met yet still gets
  // its chip, after the known ones, instead of silently filtering to nothing.
  const extra = [...used].filter((i) => !(PROJECT_INDUSTRIES as readonly string[]).includes(i)).sort()
  return [...known, ...extra]
}

/** What a list shows for the two filters: the matching projects, each kind together. */
export function visibleProjects<T extends Filterable>(projects: T[], filter: string, industry: string = ALL): T[] {
  return projects
    .filter((p) => projectMatchesFilter(p, filter) && (industry === ALL || p.industry === industry))
    .map((p, i) => ({ p, i, rank: DOMAIN_ORDER.indexOf(projectDomain(p)) }))
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
    .map((x) => x.p)
}

/**
 * The one word for what a project is, for the tag on its card: its most
 * specific category. "אתרים" is the parent of every site kind, so it loses to
 * "אתרי נדל״ן" or "דפי נחיתה" when a project carries both.
 */
export function projectKindLabel(p: Filterable): string | null {
  const own = p.categories ?? []
  if (own.includes("אפליקציות")) return "אפליקציות"
  return own.find((c) => c !== "אתרים") ?? own[0] ?? null
}
