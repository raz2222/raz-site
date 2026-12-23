import { Hero } from "@/components/Hero"
import { HomeStats } from "@/components/HomeStats"
import { Positioning } from "@/components/Positioning"
import { SelectedWork } from "@/components/SelectedWork"
import { WhatIDo } from "@/components/WhatIDo"
import { AIExperienceTeaser } from "@/components/AIExperienceTeaser"
import { AIVideoOffer } from "@/components/AIVideoOffer"
import { TrustProof } from "@/components/TrustProof"
import { FeaturedCaseStudy } from "@/components/FeaturedCaseStudy"
import { Process } from "@/components/Process"
import { Experiments } from "@/components/Experiments"
import { About } from "@/components/About"
import { Modernization } from "@/components/Modernization"
import { Testimonials } from "@/components/Testimonials"
import { HomeFaq } from "@/components/HomeFaq"
import { FinalCTA } from "@/components/FinalCTA"
import { useHreflang } from "@/hooks/useHreflang"
import { usePageSeo } from "@/hooks/usePageSeo"

// The order follows what a visitor has to believe, in turn: the figures, the
// work, the person behind it, then the AI showreel and the offer. Raz approved
// this on 2026-12-23; before it the work sat fourth and "אני רז" eleventh.
export function Home() {
  // The homepage is the one page whose <head> ships in index.html, so this
  // starts out setting the title it already has. It is here so an edit in
  // /admin/pages moves the tab as well as the prerendered head.
  usePageSeo("seo_home")
  useHreflang("/", "/en")

  return (
    <>
      <Hero />
      <HomeStats />
      <SelectedWork />
      <About />
      <Experiments />
      <AIVideoOffer />
      <WhatIDo />
      <AIExperienceTeaser />
      <Positioning />
      <TrustProof />
      <FeaturedCaseStudy />
      <Process />
      <Modernization />
      <Testimonials />
      <HomeFaq />
      <FinalCTA />
    </>
  )
}
