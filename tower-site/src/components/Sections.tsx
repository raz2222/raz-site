import { useMemo, useState } from "react"
import { Reveal } from "@/components/Reveal"
import { formatPrice, type Tour, type Unit } from "@/lib/units"

/** Carasso's headline: a light run, then the words that matter in semibold.
 * The title is written "light part|bold part". */
export function Mixed({ text }: { text: string }) {
  const [a, b] = text.split("|")
  return b === undefined ? (
    <b>{a}</b>
  ) : (
    <>
      {a} <b>{b}</b>
    </>
  )
}

/** A section's opening: a small label, the mixed headline, a quiet line. */
export function Lead({ eyebrow, title, sub, center = false }: { eyebrow: string; title: string; sub?: string; center?: boolean }) {
  return (
    <Reveal className={center ? "mx-auto max-w-[760px] text-center" : "max-w-[760px]"}>
      <p className="kicker">{eyebrow}</p>
      <h2 className="headline h2 mt-4">
        <Mixed text={title} />
      </h2>
      {sub && <p className="mt-5 max-w-[52ch] text-[18px] text-mute">{sub}</p>}
    </Reveal>
  )
}

const FACTS = [
  { n: "7", l: "קומות מגורים" },
  { n: "25", l: "דירות ופנטהאוז" },
  { n: "3 עד 6", l: "חדרים" },
  { n: "2028", l: "מסירה מתוכננת" },
]
const TAGS = ["קו ראשון לים", "מגדל מגורים", "למשפחות", "בית חכם", "בנייה ירוקה"]

export function IntroSection() {
  return (
    <section id="project" className="sec">
      <div className="mx-auto grid max-w-[1260px] gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-24">
        <div>
          <Lead
            eyebrow="הפרויקט"
            title="מגדל אחד.|שורה ראשונה לים."
            sub="מגדל נוף עומד על המגרש האחרון שנשאר פנוי בקו הראשון. ארבע דירות בקומה, כך שלכל דירה שני כיווני אוויר, ומעליהן שני פנטהאוזים."
          />
          <Reveal delay={150} className="mt-10 flex flex-wrap gap-2">
            {TAGS.map((t) => (
              <span key={t} className="rounded-[4px] border border-line/20 px-3.5 py-1.5 text-[13px] text-ink/80">
                {t}
              </span>
            ))}
          </Reveal>
        </div>
        <dl className="grid grid-cols-2 self-end border-t border-line/15">
          {FACTS.map((f, i) => (
            <Reveal key={f.l} delay={i * 120} className={`flex flex-col-reverse border-b border-line/15 py-8 ${i % 2 ? "pr-8" : "pl-8 border-l"}`}>
              <dt className="eyebrow mt-3 text-mute">{f.l}</dt>
              <dd className="num big-num text-ink">{f.n}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}

/** A full-bleed frame between chapters: the sea side of the render, slowly drifting. */
export function ImageBand() {
  return (
    <section aria-label="המגדל מול הים" className="sec-x">
      <div className="on-dark card relative mx-auto h-[72svh] max-h-[760px] min-h-[420px] max-w-[1260px]">
        <Reveal clip className="absolute inset-0">
          <img src="/band-sea.webp" alt="" loading="lazy" className="kenburns absolute inset-0 h-full w-full object-cover object-[30%_50%]" />
        </Reveal>
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(14,13,11,.85),rgba(14,13,11,.1)_60%)]" />
        <Reveal className="absolute inset-x-0 bottom-0 px-6 pb-10 md:px-14 md:pb-14">
          <p className="headline max-w-[18ch] text-[clamp(34px,5vw,64px)]">
            כל בוקר מתחיל בים, <b>מהקומה שבחרתם.</b>
          </p>
        </Reveal>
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

function NeighbourhoodMap() {
  const tx = 300
  const ty = 230
  const label = { paintOrder: "stroke" as const, stroke: "#f7f3ea", strokeWidth: 5 }
  return (
    <svg viewBox="0 0 720 460" className="block h-full w-full" role="img" aria-label="מפת הסביבה של מגדל נוף">
      <defs>
        <pattern id="blocks" width="38" height="38" patternUnits="userSpaceOnUse">
          <rect x="4" y="4" width="30" height="30" fill="#e4dcca" />
        </pattern>
      </defs>
      <rect width="720" height="460" fill="#efe9db" />
      <rect width="720" height="460" fill="url(#blocks)" />
      <path d="M0 0 H150 C175 120 140 220 190 300 C220 360 200 420 215 460 H0 Z" fill="#cfe0ec" />
      <path d="M150 0 C175 120 140 220 190 300 C220 360 200 420 215 460" fill="none" stroke="#eadcc6" strokeWidth="10" />
      <path d="M190 120 H720 M240 300 H720 M400 0 V460 M580 0 V460" stroke="#faf7f0" strokeWidth="14" />
      <circle cx="610" cy="95" r="46" fill="#d6e5cf" />
      <g stroke="#18203a" strokeOpacity=".35" strokeDasharray="3 6" strokeWidth="1.2">
        {PLACES.map((p) => (
          <line key={p.n} x1={tx} y1={ty} x2={p.x} y2={p.y} />
        ))}
      </g>
      {PLACES.map((p) => (
        <g key={p.n}>
          <circle cx={p.x} cy={p.y} r="5" fill="#18203a" />
          <text x={p.x} y={p.y - 13} textAnchor="middle" fill="#18203a" fontSize="15" fontFamily="Noto Sans Hebrew Variable, sans-serif" style={label}>
            {p.n}
          </text>
        </g>
      ))}
      <circle cx={tx} cy={ty} r="26" fill="#18203a" fillOpacity=".12" />
      <circle cx={tx} cy={ty} r="9" fill="#18203a" />
      <text x={tx} y={ty + 38} textAnchor="middle" fill="#18203a" fontSize="17" fontWeight="500" fontFamily="Noto Sans Hebrew Variable, sans-serif" style={label}>
        מגדל נוף
      </text>
    </svg>
  )
}

const LIFE = [
  {
    key: "complex",
    label: "המתחם",
    title: "לובי בגובה כפול, בריכה מקורה וגינה שנפתחת לטיילת.",
    body: "שטחים משותפים שמרגישים כמו מלון, והם שלכם כל יום: קונסיירז׳ בלובי, חדר כושר וחדר דיירים, ושלוש מעליות.",
    list: ["לובי בגובה כפול עם עמדת קונסיירז׳", "בריכה מקורה וחדר כושר", "חדר דיירים וגינה פרטית לטיילת", "שלוש מעליות, אחת מהן מעלית שבת"],
    img: "/life-terrace.webp",
  },
  {
    key: "area",
    label: "השכונה",
    title: "הכול במרחק הליכה.",
    body: "שדרות הים 12, בין הטיילת למרכז העיר. החוף, בית הספר והמרכז המסחרי בהליכה קצרה.",
    list: PLACES.slice()
      .sort((a, b) => a.m - b.m)
      .map((p) => `${p.n} · ${p.m} דק׳ הליכה`),
    img: null,
  },
  {
    key: "transit",
    label: "תחבורה",
    title: "קרוב לכל מקום, בלי לוותר על השקט.",
    body: "הרכבת הקלה במרחק הליכה, ובחניון התת־קרקעי שתי חניות לכל דירה, עם עמדת טעינה לרכב חשמלי בכל חניה.",
    list: ["תחנת רכבת קלה · 6 דק׳ הליכה", "שתי חניות לדירה, שלוש לפנטהאוז", "עמדת טעינה לרכב חשמלי בכל חניה", "בקרת כניסה לחניון בזיהוי לוחית"],
    img: "/life-view-mid.webp",
  },
]

export function LifestyleSection() {
  const [tab, setTab] = useState(0)
  const t = LIFE[tab]
  return (
    <section id="lifestyle" className="paper sec">
      <div className="mx-auto max-w-[1260px]">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Lead eyebrow="איכות חיים" title="החיים|סביב המגדל." />
          <div className="flex gap-1 border-b border-line/15" role="tablist" aria-label="איכות חיים">
            {LIFE.map((l, i) => (
              <button
                key={l.key}
                role="tab"
                aria-selected={i === tab}
                onClick={() => setTab(i)}
                className={`-mb-px min-h-12 border-b-2 px-5 text-[15px] transition-colors ${i === tab ? "border-accent text-ink" : "border-transparent text-mute hover:text-ink"}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div key={t.key} className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16" role="tabpanel">
          <Reveal clip className="card relative aspect-[16/10] bg-night-3">
            {t.img ? <img src={t.img} alt="" loading="lazy" className="kenburns h-full w-full object-cover" /> : <NeighbourhoodMap />}
            {!t.img && <span className="absolute bottom-3 left-4 text-xs text-mute">מפה להמחשה בלבד</span>}
          </Reveal>
          <Reveal delay={150} className="self-center">
            <h3 className="text-[clamp(24px,2.4vw,32px)] leading-[1.15] font-medium">{t.title}</h3>
            <p className="mt-5 text-mute">{t.body}</p>
            <ul className="mt-8 border-t border-line/15">
              {t.list.map((x) => (
                <li key={x} className="flex items-center gap-3 border-b border-line/15 py-3.5 text-[15px]">
                  <span className="block h-1 w-1 flex-none rounded-full bg-accent" />
                  {x}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ---------- apartments ---------- */

type Kind = Tour["kind"]
const KINDS: { kind: Kind; label: string }[] = [
  { kind: "3", label: "3 חדרים" },
  { kind: "4", label: "4 חדרים" },
  { kind: "5", label: "5 חדרים" },
  { kind: "ph", label: "פנטהאוז" },
]
const kindOf = (u: Unit): Kind => (u.unit_code === "PH" ? "ph" : (String(Math.round(u.rooms)) as Kind))

/** A plan drawn in lines: walls, doors as gaps, the balcony dashed along the
 * sea side. Schematic, sized by room count, not the architect's drawing. */
function Plan({ kind }: { kind: Kind }) {
  const W = 320
  const H = kind === "ph" ? 250 : 210
  const wall = { stroke: "currentColor", strokeWidth: 3, fill: "none" }
  const thin = { stroke: "currentColor", strokeWidth: 1.5, fill: "none" }
  const txt = (x: number, y: number, s: string) => (
    <text x={x} y={y} textAnchor="middle" fontSize="11" fill="currentColor" opacity=".7" fontFamily="Noto Sans Hebrew Variable, sans-serif">
      {s}
    </text>
  )
  const beds = kind === "3" ? 2 : kind === "4" ? 3 : 4
  const bw = 150 / (beds - 1 || 1)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full text-ink" role="img" aria-label={`תוכנית סכמטית · ${KINDS.find((k) => k.kind === kind)?.label}`}>
      <rect x="10" y="10" width="300" height="150" {...wall} />
      {/* living and kitchen on the sea side, bedrooms behind */}
      <path d="M160 10 V160" {...thin} />
      <path d="M160 70 H310" {...thin} />
      <path d="M10 110 H70 M95 110 H160" {...thin} />
      {txt(85, 60, "סלון ופינת אוכל")}
      {txt(85, 140, "מטבח")}
      {Array.from({ length: beds - 1 }, (_, i) => (
        <path key={i} d={`M${160 + bw * (i + 1)} 70 V160`} {...thin} />
      ))}
      {txt(235, 44, "חדר הורים")}
      {Array.from({ length: beds - 1 }, (_, i) => txt(160 + bw * i + bw / 2, 120, i === 0 && beds > 2 ? "ממ״ד" : "חדר"))}
      {/* the balcony */}
      <rect x="10" y="168" width="300" height="26" strokeDasharray="5 4" {...thin} />
      {txt(160, 185, "מרפסת לים")}
      {kind === "ph" && (
        <>
          <rect x="10" y="202" width="300" height="40" strokeDasharray="5 4" {...thin} />
          {txt(160, 226, "מרפסת גג עם בריכה")}
        </>
      )}
    </svg>
  )
}

/** The flat seen from above, cut open: a rendered still with a point on each
 * room that gives its name, what it is and its size. Only the types that have
 * a still are here; the rest keep the line plan. */
const CUTS: Partial<Record<Kind, { src: string; rooms: { x: number; y: number; name: string; size: string; note: string }[] }>> = {
  "3": {
    src: "/cut/3",
    rooms: [
      { x: 36, y: 52, name: "סלון", size: "5.2 × 4.6 מ׳", note: "פתוח למטבח ולמרפסת, חלון זכוכית לכל הרוחב" },
      { x: 39, y: 69, name: "פינת אוכל", size: "3.4 × 2.8 מ׳", note: "שולחן לשישה, צמוד ליציאה למרפסת" },
      { x: 40, y: 33, name: "מטבח", size: "4.6 × 2.4 מ׳", note: "קיר ארונות מלא ואי עבודה עם כיריים" },
      { x: 55.5, y: 26, name: "חדר", size: "3.0 × 3.2 מ׳", note: "חדר ילדים או חדר עבודה" },
      { x: 61.5, y: 35, name: "חדר הורים", size: "3.8 × 4.2 מ׳", note: "מיטה זוגית וכניסה ישירה לחדר הרחצה" },
      { x: 74, y: 41, name: "חדר רחצה", size: "2.2 × 2.6 מ׳", note: "אמבטיה עומדת ומקלחון זכוכית" },
      { x: 61, y: 76, name: "מרפסת", size: "9.5 × 2.2 מ׳", note: "מעקה זכוכית מעוגל, שולחן לשישה" },
    ],
  },
}

function Cutaway({ kind }: { kind: Kind }) {
  const cut = CUTS[kind]!
  const [on, setOn] = useState(0)
  const room = cut.rooms[on]
  return (
    <div className="w-full">
      <div className="relative">
        <picture>
          <source media="(max-width: 640px)" srcSet={`${cut.src}-sm.webp`} />
          <img src={`${cut.src}.webp`} alt={`הדירה במבט מלמעלה · ${KINDS.find((k) => k.kind === kind)?.label}`} width={2400} height={1355} loading="lazy" className="block h-auto w-full" />
        </picture>
        {cut.rooms.map((r, i) => (
          <button
            key={r.name}
            onClick={() => setOn(i)}
            aria-label={`${r.name} · ${r.size}`}
            aria-pressed={i === on}
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
            className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
          >
            <span className={`num grid place-items-center rounded-full border text-[12px] transition-all duration-300 ${i === on ? "h-8 w-8 border-accent bg-accent text-[#131a30]" : "h-6 w-6 border-white/70 bg-[#131a30]/70 text-white hover:scale-110"}`}>{i + 1}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t border-line/15 px-5 py-4" aria-live="polite">
        <p className="font-display text-[20px]">{room.name}</p>
        <p className="num text-accent">{room.size}</p>
        <p className="basis-full text-[15px] text-mute">{room.note}</p>
      </div>
    </div>
  )
}

const range = (a: number, b: number) => (a === b ? `${a}` : `${a} עד ${b}`)

export function ApartmentsSection({ units, onTour, onFilter }: { units: Unit[]; onTour: (kind: Kind) => void; onFilter: (kind: Kind) => void }) {
  const [kind, setKind] = useState<Kind>("3")
  const stats = useMemo(() => {
    const on = units.filter((u) => kindOf(u) === kind)
    if (!on.length) return null
    const free = on.filter((u) => u.status === "available")
    const n = (k: "area_sqm" | "balcony_sqm") => on.map((u) => u[k])
    return {
      area: range(Math.min(...n("area_sqm")), Math.max(...n("area_sqm"))),
      balcony: range(Math.min(...n("balcony_sqm")), Math.max(...n("balcony_sqm"))),
      free: free.length,
      total: on.length,
      from: free.length ? Math.min(...free.map((u) => u.price)) : 0,
      floors: range(Math.min(...on.map((u) => u.floor)), Math.max(...on.map((u) => u.floor))),
    }
  }, [units, kind])

  return (
    <section id="apartments" className="sec">
      <div className="mx-auto max-w-[1260px]">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Lead eyebrow="הדירות" title="ארבעה טיפוסים,|כולם מול הים." />
          <div className="flex gap-1 border-b border-line/15" role="tablist" aria-label="טיפוסי דירות">
            {KINDS.map((k) => (
              <button
                key={k.kind}
                role="tab"
                aria-selected={k.kind === kind}
                onClick={() => setKind(k.kind)}
                className={`-mb-px min-h-12 border-b-2 px-4 text-[15px] transition-colors sm:px-5 ${k.kind === kind ? "border-accent text-ink" : "border-transparent text-mute hover:text-ink"}`}
              >
                {k.label}
              </button>
            ))}
          </div>
        </div>

        <div key={kind} className="mt-14 grid gap-10 rounded-[6px] border border-line/12 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16" role="tabpanel">
          <Reveal className={`grid place-items-center bg-night-2 ${CUTS[kind] ? "" : "p-6 sm:p-10"}`}>
            {CUTS[kind] ? <Cutaway kind={kind} /> : <Plan kind={kind} />}
          </Reveal>
          <Reveal delay={120} className="flex flex-col">
            <h3 className="text-[clamp(30px,3.2vw,44px)] leading-none font-medium">{KINDS.find((k) => k.kind === kind)?.label}</h3>
            {stats ? (
              <dl className="mt-8 grid grid-cols-2 border-t border-line/15 text-[15px]">
                {[
                  ["שטח דירה", `${stats.area} מ״ר`],
                  ["מרפסת", `${stats.balcony} מ״ר`],
                  ["קומות", stats.floors],
                  ["פנויות", `${stats.free} מתוך ${stats.total}`],
                ].map(([a, b]) => (
                  <div key={a} className="border-b border-line/15 py-4">
                    <dt className="eyebrow text-mute">{a}</dt>
                    <dd className="num mt-1.5 font-display text-[clamp(17px,4.6vw,24px)]">{b}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-8 text-mute">טוען…</p>
            )}
            {stats && stats.from > 0 && (
              <p className="mt-6 text-mute">
                החל מ־<span className="num font-display text-[22px] text-ink">{formatPrice(stats.from)}</span>
              </p>
            )}
            <div className="mt-auto flex flex-wrap gap-3 pt-10">
              <button onClick={() => onTour(kind)} className="btn-brass">
                סיור בדירה
              </button>
              <button onClick={() => onFilter(kind)} className="btn-ghost">
                הדירות הפנויות מהסוג
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ---------- spec, progress, footer ---------- */

const SPEC = [
  { t: "מבנה וחזית", items: ["שלד בטון בשיטה רטובה", "חזית זכוכית כפולה עם בידוד תרמי", "גובה תקרה 2.85 מ׳ בדירות, 3.20 מ׳ בפנטהאוזים", "ממ״ד בכל דירה"] },
  { t: "מטבח", items: ["ארונות בעיצוב אישי, משטח קוורץ", "כיור אינטגרלי וברז נשלף", "הכנה למדיח, מקרר דו־דלתי ותנור בנוי", "אי מטבח בדירות 5 חדרים ומעלה"] },
  { t: "חדרי רחצה", items: ["ריצוף וחיפוי עד התקרה, 60×120", "אסלות תלויות ומקלחון זכוכית", "ארון אמבטיה מרחף עם מגירות", "חדר רחצה שני בכל דירה מ־4 חדרים"] },
  { t: "ריצוף", items: ["פורצלן 100×100 בכל הדירה", "ריצוף דמוי עץ במרפסות", "שלוש אפשרויות גוון לבחירה ללא תוספת"] },
  { t: "מיזוג וחימום", items: ["מיני מרכזי VRF בכל דירה", "תרמוסטט נפרד לכל חדר", "חימום מים במשאבת חום", "הכנה לחימום תת־רצפתי"] },
  {
    t: "חשמל ותקשורת",
    items: ["תשתית סיבים אופטיים לכל חדר", "בית חכם: תאורה, תריסים ומיזוג מהטלפון", "עמדת טעינה לרכב חשמלי בכל חניה", "גיבוי גנרטור לשטחים המשותפים"],
  },
  { t: "ביטחון", items: ["דלת כניסה רב־בריח עם מנעול חכם", "אינטרקום וידאו ומצלמות בלובי", "תריסים חשמליים בכל החלונות", "בקרת כניסה לחניון בזיהוי לוחית"] },
  {
    t: "לובי ושטחים משותפים",
    items: ["לובי בגובה כפול עם עמדת קונסיירז׳", "בריכה מקורה, חדר כושר וחדר דיירים", "שלוש מעליות, אחת מהן מעלית שבת", "שתי חניות לכל דירה ושלוש לפנטהאוז"],
  },
]

export function SpecSection() {
  return (
    <section id="spec" className="paper sec">
      <div className="mx-auto grid max-w-[1260px] gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-24">
        <Lead
          eyebrow="מפרט טכני"
          title="כל פרט|נבחר מראש."
          sub="המפרט המלא, כולל רשימת היצרנים, נמסר בפגישה במשרד המכירות. החברה רשאית להחליף מוצר במוצר שווה ערך."
        />
        <Reveal delay={120} className="border-t border-line/20">
          {SPEC.map((s, i) => (
            <details key={s.t} className="group border-b border-line/20" open={i === 0}>
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
                <span className="flex items-baseline gap-5">
                  <span className="num eyebrow text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[22px] font-medium">{s.t}</span>
                </span>
                <span className="text-[24px] leading-none text-brass transition-transform duration-300 group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <ul className="grid gap-2 pb-6 ps-11 text-[15px] text-mute sm:grid-cols-2">
                {s.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

const STAGES = [
  { t: "היתר בנייה", d: "התקבל", state: "done" },
  { t: "חפירה ודיפון", d: "הושלמו", state: "done" },
  { t: "שלד", d: "בביצוע · קומה 11", state: "now" },
  { t: "גמרים ומערכות", d: "2027", state: "next" },
  { t: "טופס 4", d: "2028", state: "next" },
  { t: "מסירת מפתחות", d: "2028", state: "next" },
] as const

export function ProgressSection() {
  const nowAt = STAGES.findIndex((s) => s.state === "now")
  return (
    <section id="progress" className="sec">
      <div className="mx-auto max-w-[1260px]">
        <Lead eyebrow="התקדמות הבנייה" title="איפה המגדל|עומד היום." />
        <Reveal delay={120} className="relative mt-16">
          <div className="absolute top-[11px] right-0 left-0 hidden h-px bg-line/15 md:block" />
          <div className="absolute top-[11px] right-0 hidden h-px bg-brass md:block" style={{ width: `${((nowAt + 0.5) / STAGES.length) * 100}%` }} />
          <ol className="grid gap-8 md:grid-cols-6 md:gap-4">
            {STAGES.map((s) => (
              <li key={s.t} className="relative flex gap-4 md:block">
                <span
                  className={`relative z-10 grid h-6 w-6 flex-none place-items-center rounded-full border text-[12px] ${
                    s.state === "done"
                      ? "border-brass bg-brass text-on-brass"
                      : s.state === "now"
                        ? "border-brass bg-night text-brass"
                        : "border-line/25 bg-night text-mute"
                  }`}
                  aria-hidden
                >
                  {s.state === "done" ? "✓" : s.state === "now" ? <i className="h-2 w-2 animate-pulse rounded-full bg-accent" /> : ""}
                </span>
                <div className="md:mt-6">
                  <p className={`text-[22px] leading-tight font-medium ${s.state === "next" ? "text-mute" : ""}`}>{s.t}</p>
                  <p className={`mt-1 text-[14px] ${s.state === "now" ? "text-brass" : "text-mute"}`}>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="on-dark dusk sec-x border-t border-line/10 pt-20 pb-10 text-[14px]">
      <div className="mx-auto grid max-w-[1260px] gap-12 md:grid-cols-3">
        <div>
          <p className="text-[32px] leading-none font-medium">מגדל נוף</p>
          <p className="mt-4 text-mute">שדרות הים 12, עיר לדוגמה</p>
          <p className="text-mute">נוף יזמות ובנייה</p>
        </div>
        <div>
          <p className="eyebrow text-accent">משרד המכירות</p>
          <p className="num mt-4" dir="ltr">
            03-555-0142
          </p>
          <p className="mt-1 text-mute">
            א׳ עד ה׳ <span className="num">10:00 עד 19:00</span> · ו׳ <span className="num">9:00 עד 13:00</span>
          </p>
        </div>
        <div>
          <p className="eyebrow text-accent">ניווט</p>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-mute">
            {[
              ["#project", "הפרויקט"],
              ["#apartments", "הדירות"],
              ["#units", "מה פנוי"],
              ["#spec", "מפרט"],
              ["#progress", "התקדמות"],
              ["#contact", "צור קשר"],
            ].map(([h, l]) => (
              <li key={h}>
                <a href={h} className="hover:text-ink">
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-16 flex max-w-[1260px] flex-wrap items-center justify-between gap-3 border-t border-line/10 pt-6 text-[12px] text-mute">
        <p>פרויקט לדוגמה: המגדל, הדירות, המחירים והפרטים בעמוד הזה בדיוניים. ההדמיות להמחשה בלבד.</p>
        <p>
          עיצוב ופיתוח:{" "}
          <a href="https://madebyraz.co.il" className="text-ink hover:text-brass">
            Made by RAZ
          </a>
        </p>
      </div>
    </footer>
  )
}
