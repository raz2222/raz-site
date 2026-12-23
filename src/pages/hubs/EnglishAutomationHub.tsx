import { useEffect } from "react"
import { Link } from "react-router-dom"
import { SUB_SERVICES_EN, findServiceHubEn } from "@/lib/servicesEn"
import { useDocumentMeta } from "@/hooks/useDocumentMeta"
import { useWhatsAppMessage } from "@/hooks/useWhatsAppMessage"
import { Reveal } from "@/components/Reveal"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { AutomationFlow } from "@/components/AutomationFlow"
import { AUTOMATION_FLOWS, HUB_FLOW } from "@/lib/automationFlows"

// The English mirror of /services/automation. Copy comes from servicesEn.ts,
// like the other two English hubs.
export function EnglishAutomationHub() {
  const items = SUB_SERVICES_EN.filter((s) => s.hubSlug === "automation")
  const hub = findServiceHubEn("automation")!

  useDocumentMeta(`${hub.title} · RAZ`, hub.heroDescription)
  useWhatsAppMessage(`Hi, I'm interested in ${hub.title}.`)

  useEffect(() => {
    document.documentElement.lang = "en"
    document.documentElement.dir = "ltr"
    return () => {
      document.documentElement.lang = "he"
      document.documentElement.dir = "rtl"
    }
  }, [])

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: hub.title,
    description: hub.heroDescription,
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
      url: `https://madebyraz.co.il/en/services/${s.hubSlug}/${s.slug}`,
    })),
  }

  return (
    <div dir="ltr" className="text-left">
      <script type="application/ld+json">{JSON.stringify(serviceJsonLd)}</script>
      <script type="application/ld+json">{JSON.stringify(itemListJsonLd)}</script>

      <section className="pt-32 pb-16 md:pt-40">
        <div className="container grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-16 items-center">
          <div>
            <Breadcrumbs items={[{ label: "Home", to: "/en" }, { label: "Services", to: "/en/services" }, { label: hub.title }]} />
            <Reveal>
              <h1 className="font-display font-black text-[clamp(34px,5.6vw,68px)] leading-[1.05] tracking-tight max-w-3xl">
                {hub.tagline}
              </h1>
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-6 text-lg text-dim leading-relaxed max-w-2xl whitespace-pre-line">{hub.heroDescription}</p>
            </Reveal>
            <Reveal delay={160} className="mt-8">
              <Link to="/en/contact" className="inline-block font-mono text-sm font-bold uppercase tracking-wide bg-[#D1FE17] text-black rounded-full px-7 py-3.5 hover:scale-105 transition-transform">
                {hub.ctaLabel} →
              </Link>
            </Reveal>
          </div>
          <Reveal delay={120}>
            <div className="rounded-2xl surface-raised border border-[#D1FE17]/25">
              <AutomationFlow steps={HUB_FLOW.en} autoLabel="Automatic" triggerLabel="Trigger" />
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
                  to={`/en/services/${s.hubSlug}/${s.slug}`}
                  className="group flex flex-col border border-white/15 rounded-lg h-full hover:border-[#D1FE17] transition-colors overflow-hidden"
                >
                  <div className="p-6">
                    <div className="font-mono text-xs text-dim mb-3">{String(i + 1).padStart(2, "0")}</div>
                    <h2 className="font-display font-medium text-xl mb-2 group-hover:text-[#D1FE17] transition-colors">{s.title}</h2>
                    <p className="text-dim text-sm leading-relaxed">{s.tagline}</p>
                  </div>
                  {AUTOMATION_FLOWS[s.slug] && (
                    <AutomationFlow steps={AUTOMATION_FLOWS[s.slug].en} compact className="mt-auto border-t border-white/10 bg-white/[0.02]" />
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
              Doing something by hand every day? Let's see if it can run by itself.
            </h2>
          </Reveal>
          <Reveal delay={80}>
            <Link to="/en/contact" className="inline-block font-mono text-sm font-bold uppercase tracking-wide bg-[#D1FE17] text-black rounded-full px-7 py-3.5 hover:scale-105 transition-transform">
              {hub.ctaLabel} →
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
