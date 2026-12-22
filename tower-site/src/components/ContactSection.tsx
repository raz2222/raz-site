import { useState, type FormEvent } from "react"
import { Reveal } from "@/components/Reveal"
import { unitName, type Unit } from "@/lib/units"
import { L } from "@/lib/i18n"
import { SplitHeading } from "@/components/SplitHeading"

type Props = { units: Unit[]; interest: string; onInterest: (id: string) => void }
type Status = "idle" | "sent"

const field =
  "w-full min-h-[52px] border-0 border-b border-line/30 bg-transparent px-0 text-[17px] font-normal tracking-normal normal-case text-ink transition focus:border-accent focus-visible:outline-offset-4"

/** Checks what was typed and keeps nothing (Raz, 12-22: the showcase forms are
 * off). A valid send says this is a Made by RAZ showcase and links to his site. */
export function ContactSection({ units, interest, onInterest }: Props) {
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [website, setWebsite] = useState("") // honeypot
  const [status, setStatus] = useState<Status>("idle")
  const [problem, setProblem] = useState("")
  const [bad, setBad] = useState<"" | "name" | "phone" | "email">("")

  const open = units.filter((u) => u.status !== "sold")

  async function submit(e: FormEvent) {
    e.preventDefault()
    setProblem("")
    setBad("")
    // the field at fault is marked for assistive technology and takes the focus
    const fail = (which: "name" | "phone" | "email", text: string) => {
      setBad(which)
      setProblem(text)
      document.getElementById(`lead-${which}`)?.focus()
    }
    const cleanPhone = phone.replace(/[^\d+]/g, "")
    if (name.trim().length < 2) return fail("name", L("נשמח לדעת איך לפנות אליכם.", "We would like to know how to address you."))
    if (cleanPhone.replace(/\D/g, "").length < 9) return fail("phone", L("נראה שחסרות ספרות במספר הטלפון.", "The phone number seems to be missing digits."))
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail("email", L("כתובת המייל לא נראית תקינה.", "The email address does not look valid."))
    // A caught bot gets the same success a person does: an error is a hint.
    if (website) return setStatus("sent")

    // Nothing is sent or stored (Raz, 12-22: the showcase forms are off).
    setStatus("sent")
  }

  return (
    <section id="contact" className="on-dark dusk sec">
      <div className="mx-auto grid max-w-[1260px] gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-24">
        <Reveal>
          <p className="kicker">
            {L("צור קשר", "Contact")}
          </p>
          <SplitHeading className="headline h2 mt-4">{L("בואו לראות את הנוף", "Come see the view")} <b>{L("מהקומה שלכם.", "from your floor.")}</b></SplitHeading>
          <p className="mt-6 max-w-[44ch] text-mute">
            {L(
              "השאירו פרטים ונחזור אליכם עד סוף יום העסקים הבא, עם תוכניות הדירה, מחיר עדכני ומועד לסיור בדירה לדוגמה.",
              "Leave your details and we will get back to you by the end of the next business day, with the apartment plans, a current price and a time to visit the show apartment."
            )}
          </p>
          <dl className="mt-12 grid gap-8 border-t border-line/15 pt-8 sm:grid-cols-2">
            <div>
              <dt className="eyebrow text-mute">{L("משרד המכירות", "Sales office")}</dt>
              <dd className="mt-1">{L("שדרות הדקלים 12, עיר לדוגמה", "12 HaDekalim Boulevard, Sample City")}</dd>
            </div>
            <div>
              <dt className="eyebrow text-mute">{L("שעות פתיחה", "Opening hours")}</dt>
              <dd className="mt-1">
                {L("א׳ עד ה׳", "Sun to Thu")} <span className="num">{L("10:00 עד 19:00", "10:00 to 19:00")}</span>
                <br />
                {L("ו׳", "Fri")} <span className="num">{L("9:00 עד 13:00", "9:00 to 13:00")}</span>
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-mute">{L("טלפון", "Phone")}</dt>
              <dd className="num mt-1">
                <span dir="ltr">03-555-0142</span>
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-mute">{L("מייל", "Email")}</dt>
              <dd className="mt-1 text-[15px] whitespace-nowrap">
                <span dir="ltr">sales@nof-tower.example</span>
              </dd>
            </div>
          </dl>
        </Reveal>

        {status === "sent" ? (
          <div className="grid content-center border border-line/15 p-8 md:p-12" role="status">
            <h3 className="h3">{L("תודה", "Thank you")} {name.trim().split(" ")[0]}</h3>
            <p className="mt-3 max-w-[46ch] text-mute">
              {L("האתר הזה הוא אתר תצוגה שבנה Made by RAZ, ולכן הפרטים לא נשמרו ולא נשלחו לאף אחד. רוצים אתר כזה לפרויקט שלכם?", "This is a showcase site built by Made by RAZ, so your details were not stored or sent to anyone. Want a site like this for your own project?")}
            </p>
            <a href="https://madebyraz.co.il/contact" target="_blank" rel="noopener" className="arrow-link mt-6 justify-self-start">{L("לשיחה עם Made by RAZ", "Talk to Made by RAZ")}</a>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="grid gap-x-8 gap-y-7 self-start sm:grid-cols-2">
            <label className="eyebrow grid gap-1 text-mute">
              {L("שם מלא", "Full name")}
              <input id="lead-name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={80} aria-invalid={bad === "name" || undefined} aria-describedby={bad === "name" ? "lead-problem" : undefined} />
            </label>
            <label className="eyebrow grid gap-1 text-mute">
              {L("טלפון", "Phone")}
              <input
                id="lead-phone"
                className={field}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                style={{ textAlign: L("right", "left") as "right" | "left" }}
                required
                maxLength={20}
                aria-invalid={bad === "phone" || undefined}
                aria-describedby={bad === "phone" ? "lead-problem" : undefined}
              />
            </label>
            <label className="eyebrow grid gap-1 text-mute sm:col-span-2">
              {L("מייל (לא חובה)", "Email (optional)")}
              <input id="lead-email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" dir="ltr" style={{ textAlign: L("right", "left") as "right" | "left" }} maxLength={120} aria-invalid={bad === "email" || undefined} aria-describedby={bad === "email" ? "lead-problem" : undefined} />
            </label>
            <label className="eyebrow grid gap-1 text-mute sm:col-span-2">
              {L("דירה שמעניינת אתכם", "Apartment you are interested in")}
              <select id="lead-unit" className={field} value={interest} onChange={(e) => onInterest(e.target.value)}>
                <option value="">{L("עוד לא החלטנו", "Not decided yet")}</option>
                {open.map((u) => (
                  <option key={u.id} value={u.id}>
                    {unitName(u)} · {u.rooms} {L("חדרים", "rooms")} · {u.area_sqm} {L("מ״ר", "m²")}
                  </option>
                ))}
              </select>
            </label>
            <label className="eyebrow grid gap-1 text-mute sm:col-span-2">
              {L("משהו שחשוב לנו לדעת (לא חובה)", "Anything we should know (optional)")}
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

            {problem && (
              <p id="lead-problem" className="text-sm text-coral sm:col-span-2" role="alert">
                {problem}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <button type="submit" className="btn-brass">
                {L("שלחו ונחזור אליכם", "Send and we will get back to you")}
              </button>
              <p className="max-w-[46ch] text-xs text-mute">
                {L("הפרטים לא נשמרים ולא נשלחים לשום מקום. ראו את ", "Your details are not stored or sent anywhere. See the ")}
                <a href="#privacy" className="whitespace-nowrap text-ink underline underline-offset-4 hover:opacity-70">
                  {L("מדיניות הפרטיות", "privacy policy")}
                </a>
                .
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
