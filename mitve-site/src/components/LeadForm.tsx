import { useState, type FormEvent } from "react"
import { PROJECTS, t } from "@/lib/data"
import { L } from "@/lib/i18n"

/** The form checks what was typed and keeps nothing (Raz, 12-22: the forms on
 * the showcase sites are switched off). Nothing is sent or stored anywhere, so
 * there is no public write path; a valid send says plainly that this is a
 * Made by RAZ showcase and points at his site, which is also the one place on
 * the site that says so, as he asked. */
export function LeadForm({ project, dark = false }: { project?: string; type?: string; dark?: boolean }) {
  const [state, setState] = useState<"idle" | "done">("idle")
  const [err, setErr] = useState("")
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = String(f.get("name") ?? "").trim()
    const phone = String(f.get("phone") ?? "").trim()
    const email = String(f.get("email") ?? "").trim()
    if (name.length < 2) return setErr(L("נא למלא שם", "Please add your name"))
    if (!/^[\d+\-\s()]{9,}$/.test(phone)) return setErr(L("נא למלא מספר טלפון תקין", "Please add a valid phone number"))
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr(L("כתובת המייל לא נראית תקינה", "That email address does not look right"))
    setErr("")
    if (f.get("website")) return setState("done")
    setState("done")
  }
  if (state === "done")
    return (
      <div className="py-10" role="status">
        <p className="display h3">{L("תודה שהשארתם פרטים.", "Thank you for leaving your details.")}</p>
        <p className={`mt-4 max-w-[52ch] ${dark ? "text-paper/70" : "text-ink-2"}`}>{L("האתר הזה הוא אתר תצוגה שבנה Made by RAZ, ולכן הפרטים לא נשמרו ולא נשלחו לאף אחד. רוצים אתר כזה לפרויקט שלכם?", "This is a showcase site built by Made by RAZ, so your details were not stored or sent to anyone. Want a site like this for your own project?")}</p>
        <a href="https://madebyraz.co.il/contact" target="_blank" rel="noopener" className="arrow-link mt-6 inline-flex">{L("לשיחה עם Made by RAZ", "Talk to Made by RAZ")}</a>
      </div>
    )
  return (
    <form onSubmit={submit} noValidate className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
      <label className="sr-only" htmlFor="lf-name">{L("שם מלא", "Full name")}</label>
      <input id="lf-name" name="name" className="field" placeholder={L("שם מלא", "Full name")} autoComplete="name" required />
      <label className="sr-only" htmlFor="lf-phone">{L("טלפון", "Phone")}</label>
      <input id="lf-phone" name="phone" className={`field ${L("text-right", "")}`} placeholder={L("טלפון", "Phone")} autoComplete="tel" inputMode="tel" dir="ltr" required />
      <label className="sr-only" htmlFor="lf-email">{L("מייל (לא חובה)", "Email (optional)")}</label>
      <input id="lf-email" name="email" className={`field ${L("text-right", "")}`} placeholder={L("מייל (לא חובה)", "Email (optional)")} autoComplete="email" inputMode="email" dir="ltr" />
      <label className="sr-only" htmlFor="lf-project">{L("פרויקט", "Project")}</label>
      <select id="lf-project" name="project" defaultValue={project ?? ""} className="field appearance-none">
        <option value="">{L("איזה פרויקט מעניין אתכם?", "Which project?")}</option>
        {PROJECTS.map((p) => (
          <option key={p.slug} value={p.slug} className="text-ink">
            {t(p.name)} · {t(p.city)}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor="lf-msg">{L("הודעה", "Message")}</label>
      <textarea id="lf-msg" name="message" rows={2} maxLength={1000} className="field resize-none sm:col-span-2" placeholder={L("משהו שחשוב לנו לדעת? (לא חובה)", "Anything we should know? (optional)")} />
      <div className="absolute -start-[10000px] h-px w-px overflow-hidden" style={{ clipPath: "inset(50%)" }} aria-hidden>
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-6 sm:col-span-2">
        <button type="submit" className="btn btn-gold">
          <span>{L("תיאום פגישה", "Book a visit")}</span>
          <span className="dot">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden className="rtl:-scale-x-100">
              <path d="M4 10h12m-5-5 5 5-5 5" />
            </svg>
          </span>
        </button>
        {err && (
          <p className="text-[15px] text-[#b2513a]" role="alert">
            {err}
          </p>
        )}
      </div>
    </form>
  )
}
