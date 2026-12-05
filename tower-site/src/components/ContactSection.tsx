import { useState, type FormEvent } from "react"
import { getSupabase } from "@/lib/supabase"
import { Reveal } from "@/components/Reveal"
import { unitName, type Unit } from "@/lib/units"

type Props = { units: Unit[]; interest: string; onInterest: (id: string) => void }
type Status = "idle" | "sending" | "sent" | "error"

const field =
  "w-full min-h-[52px] border-0 border-b border-line/30 bg-transparent px-0 text-[17px] font-normal tracking-normal normal-case text-ink transition focus:border-brass focus:outline-none"

/** Writes straight into tower_leads with the publishable key. What holds is in
 * the database: RLS lets the public insert and nothing else, field checks, and
 * throttle_tower_lead_insert (two a day per phone or email, twenty an hour). */
export function ContactSection({ units, interest, onInterest }: Props) {
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [website, setWebsite] = useState("") // honeypot
  const [status, setStatus] = useState<Status>("idle")
  const [problem, setProblem] = useState("")

  const open = units.filter((u) => u.status !== "sold")

  async function submit(e: FormEvent) {
    e.preventDefault()
    setProblem("")
    const cleanPhone = phone.replace(/[^\d+]/g, "")
    if (name.trim().length < 2) return setProblem("נשמח לדעת איך לפנות אליכם.")
    if (cleanPhone.replace(/\D/g, "").length < 9) return setProblem("נראה שחסרות ספרות במספר הטלפון.")
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setProblem("כתובת המייל לא נראית תקינה.")
    // A caught bot gets the same success a person does: an error is a hint.
    if (website) return setStatus("sent")

    setStatus("sending")
    try {
      const sb = await getSupabase()
      const { error } = await sb.from("tower_leads").insert({
        name: name.trim(),
        phone: cleanPhone,
        email: email.trim() || null,
        unit_id: interest || null,
        message: message.trim() || null,
      })
      if (error && !/lead_rate_limited/.test(error.message)) throw error
      // Over the limit means we already have them: say so as a success.
      setStatus("sent")
    } catch {
      setStatus("error")
    }
  }

  return (
    <section id="contact" className="paper px-5 py-28 sm:px-[5vw] md:py-40">
      <div className="mx-auto grid max-w-[1320px] gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-24">
        <Reveal>
          <p className="eyebrow flex items-center gap-3 text-brass">
            <span className="block h-px w-8 bg-brass" />
            צור קשר
          </p>
          <h2 className="mt-5 font-display text-[clamp(38px,5vw,68px)] leading-[1.04]">בואו לראות את הים מהקומה שלכם.</h2>
          <p className="mt-6 max-w-[44ch] text-mute">
            השאירו פרטים ונחזור אליכם עד סוף יום העסקים הבא, עם תוכניות הדירה, מחיר עדכני ומועד לסיור בדירה לדוגמה.
          </p>
          <dl className="mt-12 grid gap-8 border-t border-line/15 pt-8 sm:grid-cols-2">
            <div>
              <dt className="eyebrow text-mute">משרד המכירות</dt>
              <dd className="mt-1">שדרות הים 12, עיר לדוגמה</dd>
            </div>
            <div>
              <dt className="eyebrow text-mute">שעות פתיחה</dt>
              <dd className="mt-1">
                א׳ עד ה׳ <span className="num">10:00 עד 19:00</span>
                <br />
                ו׳ <span className="num">9:00 עד 13:00</span>
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-mute">טלפון</dt>
              <dd className="num mt-1" dir="ltr">
                03-555-0142
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-mute">מייל</dt>
              <dd className="mt-1 text-[15px] whitespace-nowrap" dir="ltr">
                sales@nof-tower.example
              </dd>
            </div>
          </dl>
        </Reveal>

        {status === "sent" ? (
          <div className="grid content-center border border-line/15 p-8 text-center md:p-12" role="status">
            <h3 className="font-display text-[38px]">קיבלנו, תודה {name.trim().split(" ")[0]}</h3>
            <p className="mx-auto mt-3 max-w-[40ch] text-mute">
              נציג ממשרד המכירות יתקשר עד סוף יום העסקים הבא
              {interest ? ` עם הפרטים על ${unitName(units.find((u) => u.id === interest) ?? ({ id: interest, unit_code: "", floor: 0 } as Unit))}` : ""}.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="grid gap-x-8 gap-y-7 self-start sm:grid-cols-2">
            <label className="eyebrow grid gap-1 text-mute">
              שם מלא
              <input id="lead-name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={80} />
            </label>
            <label className="eyebrow grid gap-1 text-mute">
              טלפון
              <input
                id="lead-phone"
                className={field}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                required
                maxLength={20}
              />
            </label>
            <label className="eyebrow grid gap-1 text-mute sm:col-span-2">
              מייל (לא חובה)
              <input id="lead-email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" dir="ltr" maxLength={120} />
            </label>
            <label className="eyebrow grid gap-1 text-mute sm:col-span-2">
              דירה שמעניינת אתכם
              <select id="lead-unit" className={field} value={interest} onChange={(e) => onInterest(e.target.value)}>
                <option value="">עוד לא החלטנו</option>
                {open.map((u) => (
                  <option key={u.id} value={u.id}>
                    {unitName(u)} · {u.rooms} חדרים · {u.area_sqm} מ״ר
                  </option>
                ))}
              </select>
            </label>
            <label className="eyebrow grid gap-1 text-mute sm:col-span-2">
              משהו שחשוב לנו לדעת (לא חובה)
              <textarea
                id="lead-message"
                className={`${field} min-h-28 py-3`}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={1000}
              />
            </label>
            <div aria-hidden="true" className="sr-only">
              <label htmlFor="lead-website">Website</label>
              <input id="lead-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>

            {(problem || status === "error") && (
              <p className="text-sm text-coral sm:col-span-2" role="alert">
                {problem || "משהו לא עבר. נסו שוב, או התקשרו אלינו ישירות."}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <button type="submit" disabled={status === "sending"} className="btn-brass">
                {status === "sending" ? "שולח…" : "שלחו ונחזור אליכם"}
              </button>
              <span className="text-xs text-mute">הפרטים משמשים רק לחזרה אליכם.</span>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
