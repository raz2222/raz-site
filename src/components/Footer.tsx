import { Link, useLocation } from "react-router-dom"
import { useSiteContent } from "@/hooks/useSiteContent"
import { FOOTER_DEFAULT, CONTACT_INFO_DEFAULT } from "@/lib/siteContentDefaults"
import { Wordmark } from "@/components/icons/Wordmark"
import { clearConsent } from "@/lib/consent"
import { useSubServices } from "@/hooks/useContent"
import { useProjects } from "@/hooks/useProjects"
import { FooterContactForm } from "@/components/FooterContactForm"
import { LegalLink } from "@/components/LegalLink"
import { translateProjectTitle, translateSubServiceTitle } from "@/lib/projectTranslations"

const COLUMN_LIMIT = 6

export function Footer({
  hideSitemap = false,
  formVariant = "full",
  formServiceLabel,
  formServiceTypeOptions,
}: {
  hideSitemap?: boolean
  formVariant?: "full" | "simple"
  formServiceLabel?: string
  formServiceTypeOptions?: string[]
} = {}) {
  const { pathname } = useLocation()
  const isEnglish = pathname.startsWith("/en")
  // Someone on the thank-you page has just sent the form. A second one under
  // it reads as "it did not go through".
  const showForm = !pathname.endsWith("/thank-you")
  const { content: footer } = useSiteContent("footer_content", FOOTER_DEFAULT)
  const { content: contact } = useSiteContent("shared_contact", CONTACT_INFO_DEFAULT)
  const { subServices } = useSubServices()
  // The footer used to render `subServices.slice(0, 6)` as one "Services"
  // column. Sub-services are ordered web-design first (sort_order 0-7), so that
  // slice was always the first six web-design pages and not one of the six AI
  // content services ever appeared: the half of the business Raz sells most had
  // no footer link on any page of the site. Split by hub so both halves show in
  // full, and so the links point at the sub-service pages themselves.
  const webServices = subServices.filter((s) => s.hub_slug === "web-design")
  const aiServices = subServices.filter((s) => s.hub_slug === "ai-content")
  const automationServices = subServices.filter((s) => s.hub_slug === "automation")
  const { projects } = useProjects()
  const aiProjects = projects.filter((p) => p.project_type === "ai")
  const websiteProjects = projects.filter((p) => p.project_type === "website")

  if (isEnglish) {
    return (
      <footer dir="ltr" className="bg-[#D1FE17] text-black pt-20 pb-10 text-left">
        <div className="container">
          <div className="font-display font-black text-[clamp(32px,5vw,60px)] leading-[1.1] tracking-[-0.04em] max-w-2xl mb-14">
            {footer.tagline_en}
          </div>

          <div className="flex flex-col md:flex-row gap-x-16 gap-y-12 mb-10">
            {showForm && (
              <div className="md:flex-none md:w-[300px]">
                <FooterContactForm isEnglish variant={formVariant} serviceLabel={formServiceLabel} serviceTypeOptions={formServiceTypeOptions} />
              </div>
            )}
            {!hideSitemap && (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-x-8 gap-y-10 md:flex-1">
                <div className="flex flex-col gap-3">
                  <div className="font-mono text-base font-bold uppercase tracking-wide">Sitemap</div>
                  <div className="flex flex-col gap-2.5 font-mono text-sm font-medium uppercase tracking-wide">
                    <Link to="/en/work" className="hover:opacity-60 transition-opacity">Work</Link>
                    <Link to="/en/services" className="hover:opacity-60 transition-opacity">Services</Link>
                    <Link to="/en/about" className="hover:opacity-60 transition-opacity">About</Link>
                    <Link to="/en/guides" className="hover:opacity-60 transition-opacity">Blog</Link>
                    <Link to="/en/faq" className="hover:opacity-60 transition-opacity">FAQ</Link>
                    <Link to="/en/contact" className="hover:opacity-60 transition-opacity">Contact</Link>
                    <a href={contact.instagram_url} target="_blank" rel="noreferrer" className="hover:opacity-60 transition-opacity">Instagram</a>
                    <a href={contact.linkedin_url} target="_blank" rel="noreferrer" className="hover:opacity-60 transition-opacity">LinkedIn</a>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="font-mono text-base font-bold uppercase tracking-wide">Web Design</div>
                  <div className="flex flex-col gap-2.5 font-mono text-sm font-medium">
                    {webServices.map((s) => (
                      <Link key={s.slug} to={`/en/services/${s.hub_slug}/${s.slug}`} className="hover:opacity-60 transition-opacity">{translateSubServiceTitle(s.slug, s.title)}</Link>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="font-mono text-base font-bold uppercase tracking-wide">AI Content</div>
                  <div className="flex flex-col gap-2.5 font-mono text-sm font-medium">
                    {aiServices.map((s) => (
                      <Link key={s.slug} to={`/en/services/${s.hub_slug}/${s.slug}`} className="hover:opacity-60 transition-opacity">{translateSubServiceTitle(s.slug, s.title)}</Link>
                    ))}
                  </div>
                </div>

                {automationServices.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <div className="font-mono text-base font-bold uppercase tracking-wide">Automation</div>
                    <div className="flex flex-col gap-2.5 font-mono text-sm font-medium">
                      {automationServices.map((s) => (
                        <Link key={s.slug} to={`/en/services/${s.hub_slug}/${s.slug}`} className="hover:opacity-60 transition-opacity">{translateSubServiceTitle(s.slug, s.title)}</Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <div className="font-mono text-base font-bold uppercase tracking-wide">AI Work</div>
                  <div className="flex flex-col gap-2.5 font-mono text-sm font-medium">
                    {aiProjects.slice(0, COLUMN_LIMIT).map((p) => (
                      <Link key={p.slug} to={`/en/work/${p.slug}`} className="hover:opacity-60 transition-opacity">{translateProjectTitle(p.slug, p.title)}</Link>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="font-mono text-base font-bold uppercase tracking-wide">Website Projects</div>
                  <div className="flex flex-col gap-2.5 font-mono text-sm font-medium">
                    {websiteProjects.slice(0, COLUMN_LIMIT).map((p) => (
                      <Link key={p.slug} to={`/en/work/${p.slug}`} className="hover:opacity-60 transition-opacity">{translateProjectTitle(p.slug, p.title)}</Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 font-mono text-[11px] uppercase tracking-wide opacity-70 mb-16">
            <a href={`mailto:${contact.email}`} className="hover:opacity-60 transition-opacity">{contact.email}</a>
            <LegalLink to="/privacy" className="hover:opacity-60 transition-opacity">Privacy Policy</LegalLink>
            <LegalLink to="/terms" className="hover:opacity-60 transition-opacity">Terms of Service</LegalLink>
            <LegalLink to="/cookies" className="hover:opacity-60 transition-opacity">Cookie Policy</LegalLink>
            <LegalLink to="/accessibility" className="hover:opacity-60 transition-opacity">Accessibility</LegalLink>
            <button onClick={clearConsent} className="text-left hover:opacity-60 transition-opacity">Cookie Settings</button>
          </div>

          <div className="w-full flex justify-start select-none text-black/90">
            <Wordmark className="h-[clamp(92px,12vw,176px)] w-auto" />
          </div>

          <div className="mt-6 pt-6 border-t border-black/15 font-mono text-[11px] uppercase tracking-wide opacity-70">
            © RAZ / Raz Avramov
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className="bg-[#D1FE17] text-black pt-20 pb-10">
      <div className="container">
        <div className="font-display font-black text-[clamp(32px,5vw,60px)] leading-[1.1] tracking-[-0.04em] max-w-2xl mb-14">
          {footer.tagline_he}
        </div>

        <div className="flex flex-col md:flex-row gap-x-16 gap-y-12 mb-10">
          {!hideSitemap && (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-x-8 gap-y-10 text-right md:flex-1">
              <div className="flex flex-col items-start gap-3">
                <div className="font-mono text-base font-bold uppercase tracking-wide">מפת אתר</div>
                <div className="flex flex-col items-start gap-2.5 font-mono text-sm font-medium uppercase tracking-wide">
                  <Link to="/work" className="hover:opacity-60 transition-opacity">עבודות</Link>
                  <Link to="/services" className="hover:opacity-60 transition-opacity">שירותים</Link>
                  <Link to="/about" className="hover:opacity-60 transition-opacity">עליי</Link>
                  <Link to="/guides" className="hover:opacity-60 transition-opacity">בלוג</Link>
                  <Link to="/tutorials" className="hover:opacity-60 transition-opacity">מדריכים</Link>
                  <Link to="/faq" className="hover:opacity-60 transition-opacity">שאלות ותשובות</Link>
                  <Link to="/tools" className="hover:opacity-60 transition-opacity">כלים</Link>
                  <Link to="/contact" className="hover:opacity-60 transition-opacity">צור קשר</Link>
                  <a href={contact.instagram_url} target="_blank" rel="noreferrer" className="hover:opacity-60 transition-opacity">אינסטגרם</a>
                  <a href={contact.linkedin_url} target="_blank" rel="noreferrer" className="hover:opacity-60 transition-opacity">לינקדאין</a>
                </div>
              </div>

              <div className="flex flex-col items-start gap-3">
                <div className="font-mono text-base font-bold uppercase tracking-wide">בניית אתרים</div>
                <div className="flex flex-col items-start gap-2.5 font-mono text-sm font-medium">
                  {webServices.map((s) => (
                    <Link key={s.slug} to={`/services/${s.hub_slug}/${s.slug}`} className="hover:opacity-60 transition-opacity">{s.title}</Link>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-start gap-3">
                <div className="font-mono text-base font-bold uppercase tracking-wide">תוכן AI</div>
                <div className="flex flex-col items-start gap-2.5 font-mono text-sm font-medium">
                  {aiServices.map((s) => (
                    <Link key={s.slug} to={`/services/${s.hub_slug}/${s.slug}`} className="hover:opacity-60 transition-opacity">{s.title}</Link>
                  ))}
                </div>
              </div>

              {automationServices.length > 0 && (
                <div className="flex flex-col items-start gap-3">
                  <div className="font-mono text-base font-bold uppercase tracking-wide">אוטומציות</div>
                  <div className="flex flex-col items-start gap-2.5 font-mono text-sm font-medium">
                    {automationServices.map((s) => (
                      <Link key={s.slug} to={`/services/${s.hub_slug}/${s.slug}`} className="hover:opacity-60 transition-opacity">{s.title}</Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col items-start gap-3">
                <div className="font-mono text-base font-bold uppercase tracking-wide">פרויקטי AI</div>
                <div className="flex flex-col items-start gap-2.5 font-mono text-sm font-medium">
                  {aiProjects.slice(0, COLUMN_LIMIT).map((p) => (
                    <Link key={p.slug} to={`/work/${p.slug}`} className="hover:opacity-60 transition-opacity">{p.title}</Link>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-start gap-3">
                <div className="font-mono text-base font-bold uppercase tracking-wide">פרויקטי בניית אתרים</div>
                <div className="flex flex-col items-start gap-2.5 font-mono text-sm font-medium">
                  {websiteProjects.slice(0, COLUMN_LIMIT).map((p) => (
                    <Link key={p.slug} to={`/work/${p.slug}`} className="hover:opacity-60 transition-opacity">{p.title}</Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {showForm && (
            <div className="md:flex-none md:w-[300px]">
              <FooterContactForm isEnglish={false} variant={formVariant} serviceLabel={formServiceLabel} serviceTypeOptions={formServiceTypeOptions} />
            </div>
          )}
        </div>

        <div className="flex flex-col items-start gap-2 font-mono text-[11px] uppercase tracking-wide opacity-70 mb-16">
          <a href={`mailto:${contact.email}`} className="hover:opacity-60 transition-opacity">{contact.email}</a>
          <LegalLink to="/privacy" className="hover:opacity-60 transition-opacity">מדיניות פרטיות</LegalLink>
          <LegalLink to="/terms" className="hover:opacity-60 transition-opacity">תנאי שימוש</LegalLink>
          <LegalLink to="/cookies" className="hover:opacity-60 transition-opacity">מדיניות עוגיות</LegalLink>
          <LegalLink to="/accessibility" className="hover:opacity-60 transition-opacity">הצהרת נגישות</LegalLink>
          <button onClick={clearConsent} className="hover:opacity-60 transition-opacity">הגדרות עוגיות</button>
        </div>

        <div className="w-full flex justify-start select-none text-black/90">
          <Wordmark className="h-[clamp(92px,12vw,176px)] w-auto" />
        </div>

        <div className="mt-6 pt-6 border-t border-black/15 font-mono text-[11px] uppercase tracking-wide opacity-70">
          © RAZ / Raz Avramov
        </div>
      </div>
    </footer>
  )
}
