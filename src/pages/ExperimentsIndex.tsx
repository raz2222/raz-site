import { ExperimentTiles } from "@/components/ExperimentTiles"
import { experiments } from "@/lib/data"
import { useDocumentMeta } from "@/hooks/useDocumentMeta"
import { useHreflang } from "@/hooks/useHreflang"
import { PageHeader } from "@/components/PageHeader"

export function ExperimentsIndex() {
  useDocumentMeta(
    "AI Creative · RAZ",
    "עבודות AI קריאייטיביות של רז אברמוב: סרטים, אתרים מוזרים, דמויות ורעיונות קונספט, חלקן עבודות עצמאיות שלא הוזמנו על ידי לקוח."
  )
  useHreflang("/experiments", "/en/experiments")

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "בית", to: "/" }, { label: "AI Creative" }]}
        eyebrow="( AI Creative )"
        title="דברים שאני עושה כשאף אחד לא מבקש."
      />
      <section className="pb-28 md:pb-40">
        <div className="container">
          <ExperimentTiles items={experiments} />
        </div>
      </section>
    </>
  )
}
