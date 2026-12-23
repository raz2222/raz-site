import { Link } from "react-router-dom"
import { useSubServices, useServiceHubs } from "@/hooks/useContent"
import { useDocumentMeta } from "@/hooks/useDocumentMeta"
import { useHreflang } from "@/hooks/useHreflang"
import { useWhatsAppMessage } from "@/hooks/useWhatsAppMessage"
import { Reveal } from "@/components/Reveal"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { AutomationFlow } from "@/components/AutomationFlow"
import { AUTOMATION_FLOWS, HUB_FLOW } from "@/lib/automationFlows"

// The third line of business. Same skeleton as the other two hubs so the three
// read as one catalogue, with one difference: there is no film to put behind
// the headline, so the hero shows an automation running instead, and each
// service card carries its own four steps.
export function AutomationHub() {
  const { serviceHubs } = useServiceHubs()
  const { subServices: items } = useSubServices("automation")
  const hub = serviceHubs.find((h) => h.slug === "automation")

  useDocumentMeta(hub ? hub.meta_title || `${hub.title} · RAZ` : "RAZ", hub?.meta_description || hub?.hero_description)
  useHreflang("/services/automation", "/en/services/automation")
  useWhatsAppMessage(hub ? `היי, אני מתעניין בשירותי ${hub.title}.` : undefined)

  if (!hub) return null

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: hub.title,
    description: hub.hero_description,
    provider: { "@type": "Person", name: "Raz Avramov" },
    areaServed: "IL",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: hub.title,
      itemListElement: items.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.tagline },
      })),
    },
  }

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: s.title,
      url: `https://madebyraz.co.il/services/${s.hub_slug}/${s.slug}`,
    })),
  }

  return (
    <>
      <script type="application/ld+json">{JSON.stringify(serviceJsonLd)}</script>
      <script type="application/ld+json">{JSON.stringify(itemListJsonLd)}</script>

      <section className="pt-32 pb-16 md:pt-40">
        <div className="container grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-16 items-center">
          <div>
            <Breadcrumbs items={[{ label: "בית", to: "/" }, { label: "שירותים", to: "/services" }, { label: hub.title }]} />
            <Reveal>
              <h1 className="font-display font-black text-[clamp(34px,5.6vw,68px)] leading-[1.05] tracking-tight max-w-3xl">
                {hub.seo_h1 || hub.tagline}
              </h1>
              {hub.seo_h1 && (
                <p className="mt-5 font-display text-[clamp(20px,2.6vw,32px)] font-light leading-snug text-dim max-w-2xl">
                  {hub.tagline}
                </p>
              )}
            </Reveal>
            <Reveal delay={100}>
              <div className="mt-6 space-y-3 max-w-2xl">
                {hub.hero_description.split("\n\n").map((p) => (
                  <p key={p} className="text-lg text-dim leading-relaxed">{p}</p>
                ))}
              </div>
            </Reveal>
            <Reveal delay={160} className="mt-8">
              <Link to="/contact" className="inline-block font-mono text-sm font-bold uppercase tracking-wide bg-[#D1FE17] text-black rounded-full px-7 py-3.5 hover:scale-105 transition-transform">
                {hub.cta_label} ←
              </Link>
            </Reveal>
          </div>
          <Reveal delay={120}>
            <div className="rounded-2xl surface-raised border border-[#D1FE17]/25">
              <AutomationFlow steps={HUB_FLOW.he} />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-16 border-t border-white/10">
        <div className="container">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((s, i) => (
              <Reveal key={s.slug} delay={Math.min(i * 30, 200)}>
                <Link
                  to={`/services/${s.hub_slug}/${s.slug}`}
                  className="group flex flex-col border border-white/15 rounded-lg h-full hover:border-[#D1FE17] transition-colors overflow-hidden"
                >
                  <div className="p-6">
                    <div className="font-mono text-xs text-dim mb-3">{String(i + 1).padStart(2, "0")}</div>
                    <h2 className="font-display font-medium text-xl mb-2 group-hover:text-[#D1FE17] transition-colors">{s.title}</h2>
                    <p className="text-dim text-sm leading-relaxed">{s.tagline}</p>
                  </div>
                  {AUTOMATION_FLOWS[s.slug] && (
                    <AutomationFlow steps={AUTOMATION_FLOWS[s.slug].he} compact className="mt-auto border-t border-white/10 bg-white/[0.02]" />
                  )}
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 border-t border-white/10 text-center">
        <div className="container">
          <Reveal>
            <h2 className="font-display font-bold text-[clamp(30px,4.6vw,54px)] leading-[1.15] tracking-[-0.04em] text-gradient-accent text-shimmer max-w-2xl mx-auto mb-8">
              יש משהו שאתם עושים ביד כל יום? בואו נבדוק אם הוא יכול לקרות לבד.
            </h2>
          </Reveal>
          <Reveal delay={80}>
            <Link to="/contact" className="inline-block font-mono text-sm font-bold uppercase tracking-wide bg-[#D1FE17] text-black rounded-full px-7 py-3.5 hover:scale-105 transition-transform">
              {hub.cta_label} ←
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}
