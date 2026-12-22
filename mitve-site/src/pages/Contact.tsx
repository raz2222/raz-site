import { PageHead } from "@/components/PageHead"
import { useEffect } from "react"
import { LeadForm } from "@/components/LeadForm"
import { Pic, Reveal } from "@/components/ui"
import { COMPANY, t } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"

/** The way to the sales office (Raz, 12-22): the details and the form on one side,
 * a building filling the other half on a desktop, and a map under both. The map is
 * drawn here rather than embedded, so no third party loads and nothing tracks; the
 * two links hand the address to Waze or Google Maps for real directions. */
export function Contact() {
  useEffect(() => setPageTitle(L("צור קשר", "Contact")), [])
  const addr = t(COMPANY.office)
  const q = encodeURIComponent(COMPANY.office[0])
  return (
    <>
      <PageHead trail={[[L("צור קשר", "Contact")]]} title={L("נשמח לשמוע מכם", "We would love to hear from you")} lead={L("שאלה על פרויקט, תיאום ביקור או בדיקה של הבניין שלכם: השאירו פרטים או קפצו למשרד המכירות.", "A question about a project, a visit, or a look at your own building: leave your details or drop by the sales office.")} img="oren-kitchen" />

      <div className="wrap grid gap-16 py-[clamp(64px,9vw,128px)] lg:grid-cols-2 lg:gap-24">
        <div>
          <Reveal>
            <dl className="grid gap-x-10 gap-y-8 border-t border-line pt-10 sm:grid-cols-2">
              <div>
                <dt className="label">{L("משרד המכירות", "Sales office")}</dt>
                <dd className="mt-2 text-[19px]">{addr}</dd>
              </div>
              <div>
                <dt className="label">{L("שעות", "Hours")}</dt>
                <dd className="mt-2 text-[19px]">{t(COMPANY.hours)}</dd>
              </div>
              <div>
                <dt className="label">{L("מייל", "Email")}</dt>
                <dd className="mt-2 text-[19px]">
                  <a href={`mailto:${COMPANY.email}`} className="hover:text-gold">{COMPANY.email}</a>
                </dd>
              </div>
              <div>
                <dt className="label">{L("ניווט", "Directions")}</dt>
                <dd className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-[17px]">
                  <a href={`https://waze.com/ul?q=${q}`} target="_blank" rel="noopener noreferrer" className="arrow-link">Waze</a>
                  <a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer" className="arrow-link">Google Maps</a>
                </dd>
              </div>
            </dl>
          </Reveal>
          <Reveal className="mt-16" delay={100}>
            <h2 className="display h3">{L("השאירו פרטים ונחזור אליכם", "Leave your details and we will call back")}</h2>
            <div className="mt-6">
              <LeadForm />
            </div>
          </Reveal>
        </div>
        <Reveal className="relative overflow-hidden max-lg:hidden" delay={150}>
          <div className="sticky top-[100px] aspect-[4/5]">
            <Pic name="tamar-ext" alt={L("בניין מגורים של מתווה, תמר", "A Mitve residential building, Tamar")} sizes="50vw" zoom />
          </div>
        </Reveal>
      </div>

      <section className="wrap pb-[clamp(80px,11vw,160px)]" aria-label={L("מפה", "Map")}>
        <Reveal>
          <Map label={addr} />
        </Reveal>
      </section>
    </>
  )
}

/** A quiet street map around the office, drawn in the site's own colours */
function Map({ label }: { label: string }) {
  return (
    <figure className="relative overflow-hidden bg-paper-2">
      <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice" className="block h-[380px] w-full md:h-auto" role="img" aria-label={L(`מפה: משרד המכירות, ${label}`, `Map: the sales office, ${label}`)}>
        <rect width="1200" height="460" fill="var(--color-paper-2)" />
        {/* a park and a block of trees */}
        <rect x="760" y="40" width="250" height="150" rx="6" fill="#d9dccd" />
        <rect x="90" y="300" width="170" height="120" rx="6" fill="#d9dccd" />
        {/* building blocks */}
        <g fill="#e1dbd4">
          {[
            [90, 40, 170, 110], [300, 40, 190, 110], [530, 40, 190, 110],
            [90, 190, 170, 70], [300, 190, 190, 70], [530, 190, 190, 70], [760, 230, 250, 70],
            [300, 300, 190, 120], [530, 300, 190, 120], [760, 340, 250, 80], [1050, 40, 110, 380],
          ].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="4" />)}
        </g>
        {/* streets */}
        <g stroke="#fbf9f7" strokeLinecap="round">
          <path d="M0 170H1200M0 280H1200" strokeWidth="18" />
          <path d="M280 0V460M510 0V460M740 0V460M1030 0V460" strokeWidth="14" />
          <path d="M0 20 1200 20M0 440H1200M70 0V460" strokeWidth="8" />
          <path d="M0 400 280 280" strokeWidth="10" />
        </g>
        <text x="600" y="165" fill="var(--color-ink-3)" fontSize="13" textAnchor="middle" letterSpacing="1">{L("רחוב הברזל", "HaBarzel St")}</text>
        <text x="885" y="122" fill="#7d8468" fontSize="13" textAnchor="middle">{L("גינה", "Park")}</text>
        {/* the office */}
        <g transform="translate(625 240)">
          <circle r="34" fill="var(--color-gold)" opacity=".16" />
          <circle r="12" fill="var(--color-gold)" />
          <circle r="4.5" fill="#fff" />
        </g>
      </svg>
      <figcaption className="absolute bottom-5 start-5 max-w-[80%] bg-paper px-5 py-4 shadow-[0_10px_30px_rgb(30_29_27/.08)]">
        <p className="label">{L("משרד המכירות", "Sales office")}</p>
        <p className="mt-1 text-[17px]">{label}</p>
      </figcaption>
    </figure>
  )
}
