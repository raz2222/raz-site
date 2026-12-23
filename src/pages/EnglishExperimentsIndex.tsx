import { ExperimentTiles } from "@/components/ExperimentTiles"
import { useEffect } from "react"
import { useDocumentMeta } from "@/hooks/useDocumentMeta"
import { useHreflang } from "@/hooks/useHreflang"
import { PageHeader } from "@/components/PageHeader"

const EXPERIMENTS_EN = [
  { title: "Cyberpunk Film", video: "/videos/raz-showreel-4.mp4" },
  { title: "Car Animation", video: "/videos/raz-showreel.mp4" },
  { title: "AI Characters", video: "/videos/raz-showreel-7.mp4" },
  { title: "Interactive Interface", video: "/videos/raz-showreel-5.mp4" },
  { title: "Motion Study", video: "/videos/raz-showreel-2.mp4" },
  { title: "Strange Website", video: "/videos/no-address.mp4" },
]

export function EnglishExperimentsIndex() {
  useDocumentMeta(
    "AI Creative · RAZ",
    "AI creative work by Raz Avramov: films, strange websites, characters, and concept ideas, some of them independent work not commissioned by a client."
  )
  useHreflang("/experiments", "/en/experiments")

  useEffect(() => {
    document.documentElement.lang = "en"
    document.documentElement.dir = "ltr"
    return () => {
      document.documentElement.lang = "he"
      document.documentElement.dir = "rtl"
    }
  }, [])

  return (
    <div dir="ltr" className="text-left">
      <PageHeader
        breadcrumbs={[{ label: "Home", to: "/en" }, { label: "AI Creative" }]}
        eyebrow="( AI Creative )"
        title="Things I make when nobody asks."
        align="left"
      />
      <section className="pb-28 md:pb-40">
        <div className="container">
          <ExperimentTiles items={EXPERIMENTS_EN} />
        </div>
      </section>
    </div>
  )
}
