import { useEffect } from "react"
import { LeadForm } from "@/components/LeadForm"
import { COMPANY, t } from "@/lib/data"
import { L, setPageTitle } from "@/lib/i18n"

export function Contact() {
  useEffect(() => setPageTitle(L("צור קשר", "Contact")), [])
  return (
    <div className="wrap grid gap-16 pb-[clamp(80px,11vw,160px)] pt-[clamp(140px,16vw,220px)] lg:grid-cols-[1fr_1.3fr]">
      <div>
        <p className="label">{L("צור קשר", "Contact")}</p>
        <h1 className="display h1 mt-6">{L("נשמח לפגוש", "Come and see us")}</h1>
        <dl className="mt-14 space-y-8">
          <div>
            <dt className="label">{L("משרד המכירות", "Sales office")}</dt>
            <dd className="mt-2 text-[19px]">{t(COMPANY.office)}</dd>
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
        </dl>
      </div>
      <div className="lg:pt-24">
        <LeadForm />
      </div>
    </div>
  )
}
