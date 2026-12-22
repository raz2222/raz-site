import { useState, type FormEvent } from "react"
import { PROJECTS, t } from "@/lib/data"
import { L } from "@/lib/i18n"
import { getSupabase } from "@/lib/supabase"

/** The one public write. It goes straight into `mitve_leads` with the publishable
 * key: insert only, a trigger caps it per address and in total, and a refused
 * row is answered with the same thank-you, as is a filled honeypot. */
export function LeadForm({ project, type, dark = false }: { project?: string; type?: string; dark?: boolean }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle")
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
    setState("sending")
    try {
      const sb = await getSupabase()
      const { error } = await sb.from("mitve_leads").insert({
        name: name.slice(0, 120),
        phone: phone.slice(0, 40),
        email: email.slice(0, 200) || null,
        project: String(f.get("project") ?? "") || null,
        apt_type: type ?? null,
        message: String(f.get("message") ?? "").slice(0, 1000) || null,
      })
      if (error && !/lead_rate_limited/.test(error.message)) throw error
      setState("done")
    } catch {
      setState("error")
    }
  }
  if (state === "done")
    return (
      <div className="py-10" role="status">
        <p className="display h3">{L("תודה, קיבלנו.", "Thank you, it is with us.")}</p>
        <p className={`mt-4 ${dark ? "text-paper/70" : "text-ink-2"}`}>{L("נציג המכירות יחזור אליכם עד סוף יום העסקים הבא.", "Someone from the sales office will call you by the end of the next working day.")}</p>
      </div>
    )
  return (
    <form onSubmit={submit} noValidate className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
      <label className="sr-only" htmlFor="lf-name">{L("שם מלא", "Full name")}</label>
      <input id="lf-name" name="name" className="field" placeholder={L("שם מלא", "Full name")} autoComplete="name" required />
      <label className="sr-only" htmlFor="lf-phone">{L("טלפון", "Phone")}</label>
      <input id="lf-phone" name="phone" className="field" placeholder={L("טלפון", "Phone")} autoComplete="tel" inputMode="tel" dir="ltr" required />
      <label className="sr-only" htmlFor="lf-email">{L("מייל (לא חובה)", "Email (optional)")}</label>
      <input id="lf-email" name="email" className="field" placeholder={L("מייל (לא חובה)", "Email (optional)")} autoComplete="email" inputMode="email" dir="ltr" />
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
        <button type="submit" disabled={state === "sending"} className="btn btn-gold disabled:opacity-60">
          <span>{state === "sending" ? L("שולחים…", "Sending…") : L("תיאום פגישה", "Book a visit")}</span>
          <span className="dot">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden className="rtl:-scale-x-100">
              <path d="M4 10h12m-5-5 5 5-5 5" />
            </svg>
          </span>
        </button>
        {(err || state === "error") && (
          <p className="text-[15px] text-[#b2513a]" role="alert">
            {err || L("השליחה לא הצליחה. נסו שוב, או כתבו לנו במייל.", "That did not send. Try again, or email us.")}
          </p>
        )}
        <p className={`text-[13px] ${dark ? "text-paper/50" : "text-ink-3"}`}>{L("הפרטים משמשים רק לחזרה אליכם.", "Your details are used only to get back to you.")}</p>
      </div>
    </form>
  )
}
