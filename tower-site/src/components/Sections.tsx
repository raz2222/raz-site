const FIGURES = [
  { n: "17", l: "קומות מגורים" },
  { n: "62", l: "דירות ופנטהאוזים" },
  { n: "3 עד 6", l: "חדרים" },
  { n: "2028", l: "מסירה מתוכננת" },
]

export function ProjectSection() {
  return (
    <section id="project" className="px-4 py-20 sm:px-[5vw] md:py-28">
      <div className="mx-auto grid max-w-[1240px] gap-12 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:items-center">
        <div>
          <h2 className="font-display text-[clamp(32px,4vw,52px)] leading-[1.05] font-bold">מגדל אחד, שורה ראשונה לים</h2>
          <p className="mt-5 max-w-[56ch] text-[17px] text-mute">
            מגדל נוף עומד על המגרש האחרון שנשאר פנוי בקו הראשון. ארבע דירות בקומה, כך שלכל דירה שני כיווני אוויר, ומעליהן שני
            פנטהאוזים עם מרפסות של 70 ו־96 מ״ר. הלובי בגובה כפול, בריכה מקורה בקומה 2 וגינה ציבורית שנפתחת ישר לטיילת.
          </p>
          <p className="mt-4 max-w-[56ch] text-[17px] text-mute">
            הבנייה בשיטה רטובה עם חזית זכוכית כפולה, תקן בנייה ירוקה 5 כוכבים, ומערכת בית חכם בכל דירה כבר מהמסירה.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10">
          {FIGURES.map((f) => (
            <div key={f.l} className="bg-night p-6 sm:p-8">
              <dt className="order-2 mt-1 text-sm text-mute">{f.l}</dt>
              <dd className="num font-display text-[clamp(34px,4vw,48px)] leading-none font-bold text-sand">{f.n}</dd>
            </div>
          ))}
        </dl>
      </div>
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
    <section id="spec" className="bg-paper px-4 py-20 text-paper-ink sm:px-[5vw] md:py-28">
      <div className="mx-auto max-w-[1240px]">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-end">
          <h2 className="font-display text-[clamp(32px,4vw,52px)] leading-[1.05] font-bold">מפרט טכני</h2>
          <p className="max-w-[52ch] text-[#4b5568]">
            המפרט המלא, כולל רשימת היצרנים, נמסר בפגישה במשרד המכירות. החברה רשאית להחליף מוצר במוצר שווה ערך.
          </p>
        </div>
        <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {SPEC.map((s) => (
            <div key={s.t} className="border-t-2 border-paper-ink pt-4">
              <h3 className="text-[19px] font-bold">{s.t}</h3>
              <ul className="mt-3 grid gap-2 text-[15px] text-[#3a4457]">
                {s.items.map((i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-[9px] h-1 w-1 flex-none rounded-full bg-paper-ink" aria-hidden />
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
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
  return (
    <section id="location" className="px-4 py-20 sm:px-[5vw] md:py-28">
      <div className="mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)] lg:items-center">
        <figure className="relative overflow-hidden rounded-3xl border border-white/10 bg-night-2">
          <svg viewBox="0 0 720 460" className="block h-auto w-full" role="img" aria-label="מפת הסביבה של מגדל נוף">
            <defs>
              <linearGradient id="sea" x1="0" x2="1">
                <stop offset="0" stopColor="#1d3a5c" />
                <stop offset="1" stopColor="#24476e" />
              </linearGradient>
              <pattern id="blocks" width="38" height="38" patternUnits="userSpaceOnUse">
                <rect x="4" y="4" width="30" height="30" rx="3" fill="#18263f" />
              </pattern>
            </defs>
            <rect width="720" height="460" fill="url(#blocks)" />
            <path d="M0 0 H150 C175 120 140 220 190 300 C220 360 200 420 215 460 H0 Z" fill="url(#sea)" />
            <path d="M150 0 C175 120 140 220 190 300 C220 360 200 420 215 460" fill="none" stroke="#e9dcc4" strokeOpacity=".5" strokeWidth="10" />
            <path d="M190 120 H720 M240 300 H720 M400 0 V460 M580 0 V460" stroke="#22355a" strokeWidth="14" />
            <circle cx="610" cy="95" r="46" fill="#2a4a3b" />
            <g stroke="#5fe1d6" strokeOpacity=".35" strokeDasharray="4 6" strokeWidth="1.5">
              {PLACES.map((p) => (
                <line key={p.n} x1={tx} y1={ty} x2={p.x} y2={p.y} />
              ))}
            </g>
            {PLACES.map((p) => (
              <g key={p.n}>
                <circle cx={p.x} cy={p.y} r="7" fill="#e9dcc4" />
                <text x={p.x} y={p.y - 14} textAnchor="middle" fill="#f3efe8" fontSize="15" fontFamily="Heebo" style={{ paintOrder: "stroke", stroke: "#12203a", strokeWidth: 4 }}>
                  {p.n}
                </text>
              </g>
            ))}
            <circle cx={tx} cy={ty} r="26" fill="#5fe1d6" fillOpacity=".18" />
            <rect x={tx - 9} y={ty - 22} width="18" height="40" rx="2" fill="#5fe1d6" />
            <text x={tx} y={ty + 42} textAnchor="middle" fill="#5fe1d6" fontSize="16" fontWeight="700" fontFamily="Heebo" style={{ paintOrder: "stroke", stroke: "#12203a", strokeWidth: 4 }}>
              מגדל נוף
            </text>
          </svg>
          <figcaption className="absolute bottom-3 left-4 text-xs text-mute">מפה להמחשה בלבד</figcaption>
        </figure>
        <div>
          <h2 className="font-display text-[clamp(32px,4vw,52px)] leading-[1.05] font-bold">הכול במרחק הליכה</h2>
          <p className="mt-4 text-mute">שדרות הים 12, בין הטיילת למרכז העיר.</p>
          <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {PLACES.slice()
              .sort((a, b) => a.m - b.m)
              .map((p) => (
                <li key={p.n} className="flex items-baseline justify-between gap-4 py-3">
                  <span>{p.n}</span>
                  <span className="num text-mute">{p.m} דק׳ הליכה</span>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 px-4 py-10 text-sm text-mute sm:px-[5vw]">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4">
        <p>
          <span className="font-display text-lg font-bold text-ink">מגדל נוף</span> · נוף יזמות ובנייה
        </p>
        <p className="max-w-[60ch]">
          פרויקט לדוגמה: המגדל, הדירות, המחירים והפרטים בעמוד הזה בדיוניים. ההדמיות להמחשה בלבד.
        </p>
        <p>
          עיצוב ופיתוח:{" "}
          <a href="https://madebyraz.co.il" className="font-bold text-sand underline-offset-4 hover:underline">
            Made by RAZ
          </a>
        </p>
      </div>
    </footer>
  )
}
