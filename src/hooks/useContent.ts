import { useEffect, useState } from "react"
import type { SubServiceRow, GuideRow, GuideKind, FaqGroupRow, ServiceHubRow } from "@/lib/supabase"
import { getSupabase } from "@/lib/supabaseLazy"
import { useSsrData } from "@/lib/ssrData"

export function useSubServices(hubSlug?: string) {
  const ssr = useSsrData()
  const preloaded = ssr?.subServices
    ? hubSlug
      ? ssr.subServices.filter((s) => s.hub_slug === hubSlug)
      : ssr.subServices
    : undefined
  const [subServices, setSubServices] = useState<SubServiceRow[]>(preloaded ?? [])
  const [loading, setLoading] = useState(!preloaded)

  useEffect(() => {
    getSupabase()
      .then((sb) => {
        const query = sb.from("sub_services").select("*").order("sort_order", { ascending: true })
        return hubSlug ? query.eq("hub_slug", hubSlug) : query
      })
      .then(({ data }) => {
        setSubServices(data ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [hubSlug])

  return { subServices, loading }
}

export function useSubService(hubSlug: string | undefined, slug: string | undefined) {
  const ssr = useSsrData()
  const preloaded = ssr?.subServices?.find((s) => s.slug === slug)
  const [subService, setSubService] = useState<SubServiceRow | null>(preloaded ?? null)
  const [loading, setLoading] = useState(!preloaded)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    getSupabase()
      .then((sb) => sb.from("sub_services").select("*").eq("slug", slug).maybeSingle())
      .then(({ data }) => {
        setSubService(data ?? null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [hubSlug, slug])

  return { subService, loading }
}

// Guides publish on a schedule, one a day, so the table always holds rows dated
// in the future. Hiding them was left entirely to the `public_read_guides` RLS
// policy, which is a security boundary and not a publishing schedule: the
// `owner_write_guides` policy grants Raz's own account SELECT on every row, and
// policies are OR'd, so signed in as himself he saw next week's articles sitting
// live in the guides list. The public site enforces the schedule itself now, for
// everyone; the admin panel queries the table directly and still sees drafts.
export function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

// `kind` was added after the fact, so rows written before the split have it
// defaulted to "article" in the database. Treating a missing value as "article"
// here too keeps a stale SSR payload from briefly emptying the blog index.
function published(rows: GuideRow[] | undefined, today: string, kind: GuideKind) {
  return (rows ?? []).filter((g) => g.date_published <= today && (g.kind ?? "article") === kind)
}

export function useGuides(kind: GuideKind = "article") {
  const today = todayIso()
  const preloaded = useSsrData()?.guides
  const [guides, setGuides] = useState<GuideRow[]>(published(preloaded, today, kind))
  const [loading, setLoading] = useState(!preloaded)

  useEffect(() => {
    getSupabase()
      .then((sb) =>
        sb
          .from("guides")
          .select("*")
          .eq("kind", kind)
          .lte("date_published", today)
          .order("date_published", { ascending: false })
          .order("sort_order", { ascending: true })
      )
      .then(({ data }) => {
        setGuides(data ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [today, kind])

  return { guides, loading }
}

export function useGuide(slug: string | undefined, kind: GuideKind = "article") {
  const today = todayIso()
  const preloaded = published(useSsrData()?.guides, today, kind).find((g) => g.slug === slug)
  const [guide, setGuide] = useState<GuideRow | null>(preloaded ?? null)
  const [loading, setLoading] = useState(!preloaded)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    getSupabase()
      .then((sb) =>
        sb
          .from("guides")
          .select("*")
          .eq("slug", slug)
          .eq("kind", kind)
          .lte("date_published", today)
          .maybeSingle()
      )
      .then(({ data }) => {
        setGuide(data ?? null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [slug, today, kind])

  return { guide, loading }
}

export function useFaqGroups() {
  const preloaded = useSsrData()?.faqGroups
  const [faqGroups, setFaqGroups] = useState<FaqGroupRow[]>(preloaded ?? [])
  const [loading, setLoading] = useState(!preloaded)

  useEffect(() => {
    getSupabase()
      .then((sb) => sb.from("faq_groups").select("*").order("sort_order", { ascending: true }))
      .then(({ data }) => {
        setFaqGroups(data ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return { faqGroups, loading }
}

export type FaqTopic =
  | "בניית אתרים"
  | "עיצוב"
  | "WordPress"
  | "איקומרס"
  | "AI"
  | "סרטוני AI"
  | "צילום AI"
  | "אוטומציות"
  | "תהליך עבודה"
  | "מחירים"

export const FAQ_TOPICS: FaqTopic[] = [
  "בניית אתרים",
  "עיצוב",
  "WordPress",
  "איקומרס",
  "AI",
  "סרטוני AI",
  "צילום AI",
  "אוטומציות",
  "תהליך עבודה",
  "מחירים",
]

const SUBSERVICE_TOPIC: Record<string, FaqTopic> = {
  "site-design": "עיצוב",
  "creative-development": "עיצוב",
  "interactive-websites": "בניית אתרים",
  "ecommerce": "איקומרס",
  "landing-pages": "בניית אתרים",
  "wordpress-development": "WordPress",
  "custom-development": "בניית אתרים",
  "ai-functionality": "AI",
  "product-videos": "סרטוני AI",
  "campaign-visuals": "סרטוני AI",
  "social-content": "AI",
  "ai-photography": "צילום AI",
  "creative-direction": "AI",
  "concept-development": "AI",
  "website-chatbot": "אוטומציות",
  "whatsapp-bot": "אוטומציות",
  "business-process-automation": "אוטומציות",
  "lead-automation": "אוטומציות",
  "ai-agents": "אוטומציות",
  integrations: "אוטומציות",
}

export type FaqHubItem = { q: string; a: string; topic: FaqTopic; source?: string; sourceHref?: string; serviceSlug?: string }

const PRICE_KEYWORDS = ["עולה", "מחיר", "תקציב", "כלול במחיר"]

function inferTopic(q: string, fallback: FaqTopic): FaqTopic {
  if (PRICE_KEYWORDS.some((k) => q.includes(k))) return "מחירים"
  if (q.includes("זמן") || q.includes("תהליך") || q.includes("שלב")) return "תהליך עבודה"
  return fallback
}

export function useFaqHub() {
  const { faqGroups, loading: loadingGroups } = useFaqGroups()
  const { subServices, loading: loadingSubs } = useSubServices()

  const faqHub: FaqHubItem[] = [
    ...faqGroups.flatMap((g) =>
      g.items.map((item) => ({
        q: item.q,
        a: item.a,
        topic: inferTopic(item.q, g.title === "אתרים ופיתוח" ? ("בניית אתרים" as FaqTopic) : ("AI" as FaqTopic)),
      }))
    ),
    ...subServices.flatMap((s) =>
      s.faq.map((f) => ({
        q: f.q,
        a: f.a,
        topic: inferTopic(f.q, SUBSERVICE_TOPIC[s.slug] ?? "בניית אתרים"),
        source: s.title,
        sourceHref: `/services/${s.hub_slug}/${s.slug}`,
        serviceSlug: s.slug,
      }))
    ),
  ]

  return { faqHub, subServices, loading: loadingGroups || loadingSubs }
}

export function useServiceHubs() {
  const preloaded = useSsrData()?.serviceHubs
  const [serviceHubs, setServiceHubs] = useState<ServiceHubRow[]>(preloaded ?? [])
  const [loading, setLoading] = useState(!preloaded)

  useEffect(() => {
    getSupabase()
      .then((sb) => sb.from("service_hubs").select("*").order("sort_order", { ascending: true }))
      .then(({ data }) => {
        setServiceHubs(data ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return { serviceHubs, loading }
}
