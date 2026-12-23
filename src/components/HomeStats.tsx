import { Reveal } from "./Reveal"

/** Three figures under the hero, all Raz's own, given by him on 2026-12-23.
 * He replaced a guide count taken from the data with the client figure.
 * Never add a figure here that he did not supply. */
const STATS = {
  he: [
    { value: "+200", label: "אתרים ודפי נחיתה שבניתי" },
    { value: "7", label: "שנים בבניית אתרים" },
    { value: "30", label: "לקוחות מרוצים" },
  ],
  en: [
    { value: "200+", label: "websites and landing pages built" },
    { value: "7", label: "years building websites" },
    { value: "30", label: "happy clients" },
  ],
}

export function HomeStats({ lang = "he" }: { lang?: "he" | "en" }) {
  return (
    <section aria-label={lang === "he" ? "במספרים" : "In numbers"} className="border-y border-white/10">
      <div className="container">
        <dl className="grid grid-cols-3 divide-x divide-white/10 rtl:divide-x-reverse">
          {STATS[lang].map((s, i) => (
            <Reveal key={s.label} delay={i * 60} className="px-3 py-8 text-center md:px-8 md:py-12">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span dir="ltr" className="block font-display font-black leading-none tracking-[-0.04em] text-[clamp(34px,7vw,84px)] text-[#D1FE17]">
                  {s.value}
                </span>
                <span aria-hidden="true" className="mt-3 block text-dim text-[12px] leading-snug md:text-base">
                  {s.label}
                </span>
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}
