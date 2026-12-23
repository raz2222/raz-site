import { Reveal } from "./Reveal"

/** Three figures under the hero. The first two are Raz's own, given by him on
 * 2026-12-23. The third is counted from the `guides` table (100 published that
 * day, one more each day), so "100+" stays true. Never add a figure here that
 * neither he nor the data supplied. */
const STATS = {
  he: [
    { value: "+200", label: "אתרים ודפי נחיתה שבניתי" },
    { value: "7", label: "שנים בבניית אתרים" },
    { value: "+100", label: "מדריכים באתר על אתרים ו-AI" },
  ],
  en: [
    { value: "200+", label: "websites and landing pages built" },
    { value: "7", label: "years building websites" },
    { value: "100+", label: "guides on websites and AI, in Hebrew" },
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
