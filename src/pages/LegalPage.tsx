import type { ReactNode } from "react"
import { useDocumentMeta } from "@/hooks/useDocumentMeta"
import { Reveal } from "@/components/Reveal"
import { Breadcrumbs } from "@/components/Breadcrumbs"
import { LegalContactCard } from "@/components/LegalContactCard"

export type LegalSection = { heading: string; body: ReactNode }

/** The shell /privacy already uses, for the legal pages whose text lives in code. */
export function LegalPage({
  title,
  description,
  updated,
  intro,
  sections,
}: {
  title: string
  description: string
  updated: string
  intro: ReactNode
  sections: LegalSection[]
}) {
  useDocumentMeta(`${title} · RAZ`, description)
  return (
    <section className="pt-32 pb-28 md:pt-40 md:pb-40">
      <div className="container max-w-5xl">
        <Breadcrumbs items={[{ label: "בית", to: "/" }, { label: title }]} />
        <Reveal className="font-mono text-xs uppercase tracking-wide text-dim mb-4">( {title} )</Reveal>
        <Reveal>
          <h1 className="font-display font-medium text-[clamp(32px,5.2vw,62px)] leading-[1.15] tracking-tight mb-10">
            {title}
          </h1>
        </Reveal>
        <div className="grid lg:grid-cols-[1fr_280px] gap-10 lg:gap-14 items-start">
          <div className="flex flex-col gap-8 text-base leading-relaxed text-foreground/85 max-w-2xl">
            <p>
              עדכון אחרון: {updated}. {intro}
            </p>
            {sections.map((s) => (
              <div key={s.heading}>
                <h2 className="font-display font-medium text-xl mb-3">{s.heading}</h2>
                {typeof s.body === "string" ? <p>{s.body}</p> : s.body}
              </div>
            ))}
          </div>
          <LegalContactCard />
        </div>
      </div>
    </section>
  )
}
