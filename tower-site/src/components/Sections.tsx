import { Reveal } from "@/components/Reveal"

const FIGURES = [
  { n: "17", l: "קומות מגורים" },
  { n: "62", l: "דירות ופנטהאוזים" },
  { n: "3 עד 6", l: "חדרים" },
  { n: "2028", l: "מסירה מתוכננת" },
]

/** A section headline the Apple way: big, tight, centred, a quiet line under it. */
function Lead({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub?: string }) {
  return (
    <Reveal className="mx-auto max-w-[820px] text-center">
      {eyebrow && <p className="mb-2 text-[clamp(17px,1.6vw,21px)] font-semibold text-gold">{eyebrow}</p>}
      <h2 className="font-display text-[clamp(36px,5.2vw,64px)] leading-[1.06] font-semibold tracking-[-0.03em]">{title}</h2>
      {sub && <p className="mx-auto mt-4 max-w-[46ch] text-[clamp(17px,1.6vw,21px)] leading-[1.4] text-mute">{sub}</p>}
    </Reveal>
  )
}

export function ProjectSection() {
  return (
    <section id="project" className="bg-[#fbfbfd] px-5 py-24 md:py-36">
      <Lead
        eyebrow="הפרויקט"
        title="מגדל אחד. שורה ראשונה לים."
        sub="מגדל נוף עומד על המגרש האחרון שנשאר פנוי בקו הראשון. ארבע דירות בקומה, כך שלכל דירה שני כיווני אוויר, ומעליהן שני פנטהאוזים."
      />
      <dl className="mx-auto mt-16 grid max-w-[1024px] grid-cols-2 gap-3 md:mt-20 md:grid-cols-4 md:gap-5">
        {FIGURES.map((f, i) => (
          <Reveal key={f.l} delay={i * 90} className="flex flex-col-reverse rounded-[28px] bg-night-2 px-6 py-8 text-center md:py-10">
            <dt className="mt-2 text-[15px] text-mute">{f.l}</dt>
            <dd className="num font-display text-[clamp(40px,5vw,60px)] leading-none font-semibold tracking-[-0.03em]">{f.n}</dd>
          </Reveal>
        ))}
      </dl>
      <Reveal className="mx-auto mt-5 grid max-w-[1024px] gap-3 md:grid-cols-2 md:gap-5">
        <div className="rounded-[28px] bg-night-2 p-8 md:p-10">
          <h3 className="text-[24px] leading-tight font-semibold tracking-[-0.02em]">לובי בגובה כפול, בריכה מקורה וגינה שנפתחת לטיילת.</h3>
          <p className="mt-3 text-mute">שטחים משותפים שמרגישים כמו מלון, והם שלכם כל יום.</p>
        </div>
        <div className="rounded-[28px] bg-night-2 p-8 md:p-10">
          <h3 className="text-[24px] leading-tight font-semibold tracking-[-0.02em]">בנייה ירוקה 5 כוכבים ובית חכם כבר מהמסירה.</h3>
          <p className="mt-3 text-mute">חזית זכוכית כפולה, שלד בשיטה רטובה, ותאורה, תריסים ומיזוג מהטלפון.</p>
        </div>
      </Reveal>
    </section>
  )
}

const SPEC = [
  { t: "מבנה וחזית", items: ["שלד בטון בשיטה רטובה", "חזית זכוכית כפולה עם בידוד תרמי", "גובה תקרה 2.85 מ׳ בדירות, 3.20 מ׳ בפנטהאוזים", "ממ״ד בכל דירה"] },
  { t: "מטבח", items: ["ארונות בעיצוב אישי, משטח קוורץ", "כיור אינטגרלי וברז נשלף", "הכנה למדיח, מקרר דו־דלתי ותנור בנוי", "אי מטבח בדירות 5 חדרים ומעלה"] },
  { t: "חדרי רחצה", items: ["ריצוף וחיפוי עד התקרה, 60×120", "אסלות תלויות ומקלחון זכוכית", "ארון אמבטיה מרחף עם מגירות", "חדר רחצה שני בכל דירה מ־4 חדרים"] },
  { t: "ריצוף", items: ["פורצלן 100×100 בכל הדירה", "ריצוף דמוי עץ במרפסות", "שלוש אפשרויות גוון לבחירה ללא תוספת"] },
  { t: "מיזוג וחימום", items: ["מיני מרכזי VRF בכל דירה", "תרמוסטט נפרד לכל חדר", "חימום מים במשאבת חום", "הכנה לחימום תת־רצפתי"] },
  { t: "חשמל ותקשורת", items: ["תשתית סיבים אופטיים לכל חדר", "בית חכם: תאורה, תריסים ומיזוג מהטלפון", "עמדת טעינה לרכב חשמלי בכל חניה", "גיבוי גנרטור לשטחים המשותפים"] },
  { t: "ביטחון", items: ["דלת כניסה רב־בריח עם מנעול חכם", "אינטרקום וידאו ומצלמות בלובי", "תריסים חשמליים בכל החלונות", "בקרת כניסה לחניון בזיהוי לוחית"] },
  { t: "לובי ושטחים משותפים", items: ["לובי בגובה כפול עם עמדת קונסיירז׳", "בריכה מקורה, חדר כושר וחדר דיירים", "שלוש מעליות, אחת מהן מעלית שבת", "שתי חניות לכל דירה ושלוש לפנטהאוז"] },
]

export function SpecSection() {
  return (
    <section id="spec" className="bg-night-2 px-5 py-24 md:py-36">
      <Lead
        eyebrow="מפרט טכני"
        title="כל פרט נבחר מראש."
        sub="המפרט המלא, כולל רשימת היצרנים, נמסר בפגישה במשרד המכירות. החברה רשאית להחליף מוצר במוצר שווה ערך."
      />
      <div className="mx-auto mt-16 grid max-w-[1024px] gap-3 sm:grid-cols-2 md:mt-20 md:gap-5 lg:grid-cols-4">
        {SPEC.map((s, i) => (
          <Reveal key={s.t} delay={(i % 4) * 80} className="rounded-[28px] bg-white p-7 shadow-[0_2px_12px_rgba(0,0,0,.04)]">
            <h3 className="text-[19px] font-semibold tracking-[-0.02em]">{s.t}</h3>
            <ul className="mt-4 grid gap-2.5 text-[15px] leading-[1.4] text-mute">
              {s.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

const PLACES = [
  { n: "חוף הים", m: 2, x: 120, y: 170 },
  { n: "הטיילת", m: 1, x: 205, y: 245 },
  { n: "תחנת רכבת קלה", m: 6, x: 470, y: 150 },
  { n: "בית ספר יסודי", m: 7, x: 520, y: 300 },
  { n: "מרכז מסחרי", m: 9, x: 430, y: 380 },
  { n: "פארק העיר", m: 12, x: 610, y: 95 },
]

export function LocationSection() {
  const tx = 300
  const ty = 230
  const label = { paintOrder: "stroke" as const, stroke: "#ffffff", strokeWidth: 5 }
  return (
    <section id="location" className="bg-[#fbfbfd] px-5 py-24 md:py-36">
      <Lead eyebrow="מיקום" title="הכול במרחק הליכה." sub="שדרות הים 12, בין הטיילת למרכז העיר." />
      <div className="mx-auto mt-16 grid max-w-[1024px] gap-3 md:mt-20 md:gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Reveal as="figure" className="relative overflow-hidden rounded-[28px] bg-[#f2f1ec]">
          <svg viewBox="0 0 720 460" className="block h-auto w-full" role="img" aria-label="מפת הסביבה של מגדל נוף">
            <defs>
              <pattern id="blocks" width="38" height="38" patternUnits="userSpaceOnUse">
                <rect x="4" y="4" width="30" height="30" rx="4" fill="#e6e4dd" />
              </pattern>
            </defs>
            <rect width="720" height="460" fill="url(#blocks)" />
            <path d="M0 0 H150 C175 120 140 220 190 300 C220 360 200 420 215 460 H0 Z" fill="#a8d4f2" />
            <path d="M150 0 C175 120 140 220 190 300 C220 360 200 420 215 460" fill="none" stroke="#f4e7c8" strokeWidth="12" />
            <path d="M190 120 H720 M240 300 H720 M400 0 V460 M580 0 V460" stroke="#ffffff" strokeWidth="14" />
            <circle cx="610" cy="95" r="46" fill="#c6e5bf" />
            <g stroke="#0071e3" strokeOpacity=".35" strokeDasharray="4 6" strokeWidth="1.5">
              {PLACES.map((p) => (
                <line key={p.n} x1={tx} y1={ty} x2={p.x} y2={p.y} />
              ))}
            </g>
            {PLACES.map((p) => (
              <g key={p.n}>
                <circle cx={p.x} cy={p.y} r="7" fill="#1d1d1f" />
                <text x={p.x} y={p.y - 14} textAnchor="middle" fill="#1d1d1f" fontSize="15" fontFamily="-apple-system, Heebo, sans-serif" style={label}>
                  {p.n}
                </text>
              </g>
            ))}
            <circle cx={tx} cy={ty} r="28" fill="#0071e3" fillOpacity=".15" />
            <circle cx={tx} cy={ty} r="12" fill="#0071e3" stroke="#ffffff" strokeWidth="4" />
            <text x={tx} y={ty + 40} textAnchor="middle" fill="#0071e3" fontSize="16" fontWeight="600" fontFamily="-apple-system, Heebo, sans-serif" style={label}>
              מגדל נוף
            </text>
          </svg>
          <figcaption className="absolute bottom-3 left-4 text-xs text-mute">מפה להמחשה בלבד</figcaption>
        </Reveal>
        <Reveal delay={100} className="rounded-[28px] bg-night-2 p-7 md:p-8">
          <h3 className="text-[19px] font-semibold tracking-[-0.02em]">דקות הליכה</h3>
          <ul className="mt-3 divide-y divide-line/10">
            {PLACES.slice()
              .sort((a, b) => a.m - b.m)
              .map((p) => (
                <li key={p.n} className="flex items-baseline justify-between gap-4 py-3.5">
                  <span>{p.n}</span>
                  <span className="num text-mute">{p.m} דק׳</span>
                </li>
              ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="bg-night-2 px-5 py-8 text-[12px] leading-[1.6] text-mute">
      <div className="mx-auto max-w-[1024px]">
        <p className="border-b border-line/15 pb-4">
          פרויקט לדוגמה: המגדל, הדירות, המחירים והפרטים בעמוד הזה בדיוניים. ההדמיות להמחשה בלבד.
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
          <p>
            <span className="font-semibold text-ink">מגדל נוף</span> · נוף יזמות ובנייה
          </p>
          <p>
            עיצוב ופיתוח:{" "}
            <a href="https://madebyraz.co.il" className="text-ink hover:underline">
              Made by RAZ
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
