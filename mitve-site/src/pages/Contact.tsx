import { PageHead } from "@/components/PageHead"
import { useEffect } from "react"
import { LeadForm } from "@/components/LeadForm"
import { Pic, Reveal } from "@/components/ui"
import { COMPANY, t } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"

/** The way to the sales office (Raz, 12-22): the details and the form on one side,
 * a building filling the other half on a desktop, and a map under both. The map is
 * Google's (see Map below); the two links hand the address to Waze or Google Maps for directions. */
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

/** Google's own map of the office (Raz, 12-22), loaded only when it is scrolled near. Google may set its own cookies; the privacy text says so */
function Map({ label }: { label: string }) {
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(COMPANY.office[0])}&hl=${L("iw", "en")}&z=16&output=embed`
  return (
    <figure className="relative overflow-hidden bg-paper-2">
      <iframe src={src} title={L(`מפה: משרד המכירות, ${label}`, `Map: the sales office, ${label}`)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-[380px] w-full border-0 grayscale-[.35] md:h-[460px]" />
      <figcaption className="pointer-events-none absolute bottom-5 start-5 max-w-[80%] bg-paper px-5 py-4 shadow-[0_10px_30px_rgb(30_29_27/.08)]">
        <p className="label">{L("משרד המכירות", "Sales office")}</p>
        <p className="mt-1 text-[17px]">{label}</p>
      </figcaption>
    </figure>
  )
}
