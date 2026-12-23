import { ExperimentTiles } from "./ExperimentTiles"
import { Link } from "react-router-dom"
import { experiments } from "@/lib/data"
import { Reveal } from "./Reveal"
import { Eyebrow } from "./Eyebrow"

export function Experiments() {
  return (
    <section className="py-28 md:py-40 section-divider">
      <div className="container">
        <Reveal className="mb-4">
          <Eyebrow>AI Creative</Eyebrow>
        </Reveal>
        <Reveal>
          <h2 className="font-display font-bold text-[clamp(30px,4.6vw,54px)] leading-[1.15] tracking-[-0.04em] text-gradient-accent text-shimmer">
            דברים שאני עושה כשאף אחד לא מבקש.
          </h2>
        </Reveal>
        <Reveal delay={40}>
          <p className="mt-4 max-w-xl text-dim text-base md:text-lg leading-relaxed">
            לפעמים זה סרט. לפעמים אתר מוזר. לפעמים דמות, אנימציה או רעיון שאין לי מושג עדיין מה לעשות איתו. זה המקום שבו אני מנסה דברים חדשים לפני שהם הופכים לעבודה אמיתית.
          </p>
        </Reveal>

        <ExperimentTiles items={experiments} slider className="mt-14" />

        <Reveal className="mt-12">
          <Link
            to="/experiments"
            className="inline-flex items-center justify-center w-full sm:w-fit font-mono text-sm font-bold uppercase tracking-wide bg-[#D1FE17] text-black rounded-[8px] px-6 py-3 hover:scale-105 transition-transform"
          >
            כל עבודות ה-AI Creative ←
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
