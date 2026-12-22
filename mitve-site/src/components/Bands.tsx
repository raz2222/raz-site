import type { ReactNode } from "react"
import { Btn, Pic, Reveal } from "@/components/ui"
import { L } from "@/lib/i18n"

/** A full-width picture between sections, drifting a little as it passes (CSS view timeline, still where unsupported) */
export function PicBand({ img, alt }: { img: string; alt: string }) {
  return (
    <div className="relative h-[clamp(320px,62vw,760px)] overflow-hidden bg-night">
      <div className="drift absolute inset-x-0 -top-[12%] h-[124%]">
        <Pic name={img} alt={alt} />
      </div>
    </div>
  )
}

/** Every inner page closes the same way: a picture, one line, the way to a visit */
export function CtaBand({ img, title, children }: { img: string; title?: ReactNode; children?: ReactNode }) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night text-paper">
      <div className="drift absolute inset-x-0 -top-[12%] -z-20 h-[124%]">
        <Pic name={img} alt="" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(26_26_24/.9),rgb(26_26_24/.55))]" />
      <Reveal className="wrap py-[clamp(96px,13vw,190px)]">
        <h2 className="display h2 max-w-[16ch]">{title ?? L("הדרך הכי טובה להכיר אותנו היא לבקר", "The best way to know us is a visit")}</h2>
        <div className="mt-10 flex flex-wrap gap-4">
          <Btn to="/contact">{L("תיאום פגישה", "Book a visit")}</Btn>
          {children}
        </div>
      </Reveal>
    </section>
  )
}
