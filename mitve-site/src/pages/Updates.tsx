import { useEffect } from "react"
import { Pic, Reveal } from "@/components/ui"
import { PROJECTS, STATUS, t, type T } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"
import { Link } from "@/lib/router"

const STAGES: T[] = [["היתר", "Permit"], ["חפירה ויסודות", "Foundations"], ["שלד", "Frame"], ["מעטפת", "Envelope"], ["גמר", "Finishing"], ["מסירה", "Handover"]]
/** how far along each project is, by stage index (sample data) */
const AT: Record<string, number> = { oren: 1, nof: 2, alon: 3, tamar: 5 }
const POSTS: { slug: string; date: string; img: string; text: T }[] = [
  { slug: "alon", date: "2026-12-10", img: "alon-ext", text: ["השלד הושלם, ועבודות המעטפת והחלונות התחילו בקומות 1 עד 3.", "The frame is complete; the envelope and windows have started on levels 1 to 3."] },
  { slug: "nof", date: "2026-11-28", img: "nof-ext", text: ["יציקת תקרת קומה 4. הדקלים בגינה נשתלו ומשקים אותם פעמיים בשבוע.", "The level 4 slab is poured. The garden's palms are planted and watered twice a week."] },
  { slug: "oren", date: "2026-11-15", img: "oren-ext", text: ["התחילה חפירת המרתפים. היתר הבנייה המלא התקבל באוקטובר.", "Basement excavation has begun. The full building permit came through in October."] },
  { slug: "tamar", date: "2026-09-02", img: "tamar-ext", text: ["שנה למסירה: נשתלו עוד עשרים עצי זית, והבריכה עברה שיפוץ ראשון.", "A year since handover: twenty more olive trees are in, and the pool had its first refit."] },
]

export function Updates() {
  useEffect(() => setPageTitle(L("עדכוני בנייה", "Site updates")), [])
  const date = (d: string) => new Date(d).toLocaleDateString(L("he-IL", "en-GB"), { day: "numeric", month: "long", year: "numeric" })
  return (
    <>
      <div className="wrap pt-[clamp(140px,16vw,220px)]">
        <p className="label">{L("עדכוני בנייה", "Site updates")}</p>
        <h1 className="display h1 mt-6 max-w-[13ch]">{L("איפה כל פרויקט עומד", "Where every project stands")}</h1>
      </div>
      <section className="sec wrap">
        <ul className="border-t border-line">
          {PROJECTS.map((p) => {
            const at = AT[p.slug] ?? 0
            return (
              <Reveal as="li" key={p.slug} className="grid items-center gap-6 border-b border-line py-8 md:grid-cols-[200px_1fr]">
                <div>
                  <Link to={`/projects/${p.slug}`} className="display text-[30px] leading-tight hover:text-gold">{t(p.name)}</Link>
                  <p className="text-[14px] text-ink-2">{t(STATUS[p.status])}</p>
                </div>
                <ol className="grid grid-cols-6 gap-1.5" aria-label={L(`שלב נוכחי: ${t(STAGES[at])}`, `Current stage: ${t(STAGES[at])}`)}>
                  {STAGES.map((s, i) => (
                    <li key={s[0]}>
                      <span className={`block h-[3px] ${i <= at ? "bg-gold" : "bg-line"}`} />
                      <span className={`mt-3 block text-[12px] leading-tight ${i === at ? "font-medium text-ink" : "text-ink-3"} max-sm:hidden`}>{t(s)}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            )
          })}
        </ul>
      </section>
      <section className="wrap pb-[clamp(80px,11vw,160px)]">
        <h2 className="display h2">{L("מהאתר", "From site")}</h2>
        <div className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-2">
          {POSTS.map((u) => {
            const p = PROJECTS.find((x) => x.slug === u.slug)!
            return (
              <Reveal as="article" key={u.slug + u.date}>
                <div className="aspect-[16/10] overflow-hidden">
                  <Pic name={u.img} alt={t(p.name)} sizes="(max-width: 768px) 100vw, 50vw" />
                </div>
                <p className="label mt-6">
                  <time dateTime={u.date}>{date(u.date)}</time> · {t(p.name)}
                </p>
                <p className="mt-3 text-[19px] leading-relaxed">{t(u.text)}</p>
              </Reveal>
            )
          })}
        </div>
        <p className="mt-16 text-[13px] text-ink-3">{L("העדכונים בעמוד זה הם דוגמה.", "The updates on this page are a sample.")}</p>
      </section>
    </>
  )
}
