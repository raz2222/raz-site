import { COMPANY, PROJECTS, t } from "@/lib/data"
import { L } from "@/lib/i18n"
import { Link } from "@/lib/router"
import { Logo } from "./Header"

export function Footer() {
  return (
    <footer className="on-dark bg-night text-paper">
      <div className="wrap pb-[max(96px,calc(var(--notice,0px)+24px))] pt-24">
        <div className="grid gap-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-paper/60">{L("ייזום ובנייה של בתים למגורים, מהקו הראשון על הנייר ועד המפתח.", "Residential development and construction, from the first line on paper to the key.")}</p>
          </div>
          <div>
            <h2 className="label !text-paper/50">{L("פרויקטים", "Projects")}</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {PROJECTS.map((p) => (
                <li key={p.slug}>
                  <Link to={`/projects/${p.slug}`} className="hover:text-gold">
                    {t(p.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="label !text-paper/50">{L("החברה", "Company")}</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              <li><Link to="/apartments" className="hover:text-gold">{L("דירות ותוכניות", "Homes & plans")}</Link></li>
              <li><Link to="/process" className="hover:text-gold">{L("תהליך הרכישה", "Buying a home")}</Link></li>
              <li><Link to="/updates" className="hover:text-gold">{L("עדכוני בנייה", "Site updates")}</Link></li>
              <li><Link to="/faq" className="hover:text-gold">{L("שאלות נפוצות", "Questions")}</Link></li>
              <li><Link to="/about" className="hover:text-gold">{L("אודות", "About")}</Link></li>
              <li><Link to="/contact" className="hover:text-gold">{L("צור קשר", "Contact")}</Link></li>
              <li><Link to="/privacy" className="hover:text-gold">{L("פרטיות", "Privacy")}</Link></li>
              <li><Link to="/terms" className="hover:text-gold">{L("תנאי שימוש", "Terms")}</Link></li>
              <li><Link to="/accessibility" className="hover:text-gold">{L("הצהרת נגישות", "Accessibility")}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="label !text-paper/50">{L("משרד המכירות", "Sales office")}</h2>
            <ul className="mt-5 space-y-3 text-[15px] text-paper/80">
              <li>{t(COMPANY.office)}</li>
              <li>{t(COMPANY.hours)}</li>
              <li><a href={`mailto:${COMPANY.email}`} className="hover:text-gold">{COMPANY.email}</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-20 flex flex-col items-start gap-3 border-t border-paper/15 pt-8 text-[13px] text-paper/50">
          <p>© {new Date().getFullYear()} {L("מתווה ייזום ובנייה · ההדמיות להמחשה בלבד", "Mitve Development · renders are illustrative")}</p>
          <a href="https://madebyraz.co.il" target="_blank" rel="noopener" className="group flex items-center gap-2.5 text-paper/60 transition-colors hover:text-paper">
            {L("עיצוב ופיתוח", "Design & build")}
            <img src="/raz-mark.svg" alt="Made by RAZ" width="22" height="22" className="rounded-[5px] transition-transform duration-500 group-hover:rotate-[-8deg]" />
            <span className="font-medium tracking-[0.06em]">MADE BY RAZ</span>
          </a>
          <p className="text-[11px] text-paper/60">{L("אתר תצוגה · Made by RAZ", "Showcase site · Made by RAZ")}</p>
        </div>
      </div>
    </footer>
  )
}
