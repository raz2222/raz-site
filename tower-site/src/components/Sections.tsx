import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { Deck, useDeck } from "@/lib/deck"
import gsap from "gsap"
import { Reveal } from "@/components/Reveal"
import { Count } from "@/components/Count"
import { SplitHeading } from "@/components/SplitHeading"
import { formatPrice, type Tour, type Unit } from "@/lib/units"
import { L } from "@/lib/i18n"
import { Logo } from "@/components/Logo"
import { LegalLinks } from "@/components/Legal"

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
      <SplitHeading key={title} className="headline h2 mt-4">
        <Mixed text={title} />
      </SplitHeading>
      {sub && <p className="mt-5 max-w-[52ch] text-[18px] text-mute">{sub}</p>}
    </Reveal>
  )
}

const facts = () => [
  { n: "7", l: L("קומות מגורים", "Residential floors") },
  { n: "25", l: L("דירות ופנטהאוז", "Apartments and a penthouse") },
  { n: L("3 עד 6", "3 to 6"), l: L("חדרים", "Rooms") },
  { n: "2028", l: L("מסירה מתוכננת", "Planned handover") },
]
const tags = () => [L("בלב גינת דקלים", "In a palm garden"), L("מגדל מגורים", "Residential tower"), L("למשפחות", "For families"), L("בית חכם", "Smart home"), L("בנייה ירוקה", "Green building")]

export function IntroSection() {
  return (
    <section id="project" className="sec">
      <div className="mx-auto grid max-w-[1260px] gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-24">
        <div>
          <Lead
            eyebrow={L("הפרויקט", "The project")}
            title={L("מגדל אחד.|בלב גינת דקלים.", "One tower.|In a garden of palms.")}
            sub={L(
              "מגדל נוף עומד במרכז גינה של דקלים, עם שביל מואר עד דלת הלובי. ארבע דירות בקומה, כך שלכל דירה שני כיווני אוויר, ומעליהן פנטהאוז אחד.",
              "Nof Tower stands in the middle of a palm garden, with a lit path up to the lobby door. Four apartments per floor, so every apartment has two exposures, with one penthouse above them."
            )}
          />
          <Reveal delay={150} className="mt-10 flex flex-wrap gap-2">
            {tags().map((t) => (
              <span key={t} className="rounded-full border border-line/20 px-3.5 py-1.5 text-[13px] text-ink/80">
                {t}
              </span>
            ))}
          </Reveal>
        </div>
        <dl className="grid grid-cols-2 self-end border-t border-line/15">
          {facts().map((f, i) => (
            <Reveal key={f.l} delay={i * 120} className={`flex flex-col-reverse border-b border-line/15 py-8 ${i % 2 ? "ps-8" : "pe-8 border-e"}`}>
              <dt className="eyebrow mt-3 text-mute">{f.l}</dt>
              <dd className="num big-num text-ink"><Count value={f.n} /></dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}

/** A full-bleed frame between chapters: the tower in its garden, slowly drifting. */
export function ImageBand() {
  return (
    <section aria-label={L("המגדל בגינה", "The tower in its garden")} className="sec-x">
      <div className="on-dark card relative mx-auto h-[72svh] max-h-[760px] min-h-[420px] max-w-[1260px]">
        <Reveal clip className="absolute inset-0">
          <img src="/band-sea.webp" alt="" loading="lazy" className="kenburns absolute inset-0 h-full w-full object-cover object-[30%_50%]" />
        </Reveal>
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(14,13,11,.85),rgba(14,13,11,.1)_60%)]" />
        <Reveal className="absolute inset-x-0 bottom-0 px-6 pb-10 md:px-14 md:pb-14">
          <p className="headline h1 max-w-[18ch]">
            {L("כל ערב נגמר בין הדקלים,", "Every evening ends among the palms,")} <b>{L("מהקומה שבחרתם.", "from the floor you chose.")}</b>
          </p>
        </Reveal>
      </div>
    </section>
  )
}

const places = () => [
  { n: L("הפארק העירוני", "City park"), m: 2, x: 120, y: 170 },
  { n: L("שדרת הדקלים", "Palm avenue"), m: 1, x: 205, y: 245 },
  { n: L("תחנת רכבת קלה", "Light rail station"), m: 6, x: 470, y: 150 },
  { n: L("בית ספר יסודי", "Primary school"), m: 7, x: 520, y: 300 },
  { n: L("מרכז מסחרי", "Shopping center"), m: 9, x: 430, y: 380 },
  { n: L("פארק העיר", "City park"), m: 12, x: 610, y: 95 },
]

function NeighbourhoodMap() {
  const PLACES = places()
  const tx = 300
  const ty = 230
  const label = { paintOrder: "stroke" as const, stroke: "#f7f3ea", strokeWidth: 5 }
  return (
    <svg viewBox="0 0 720 460" className="block h-full w-full" role="img" aria-label={L("מפת הסביבה של מגדל נוף", "Map of the area around Nof Tower")}>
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
        {L("מגדל נוף", "Nof Tower")}
      </text>
    </svg>
  )
}

const life = () => [
  {
    key: "complex",
    label: L("המתחם", "Complex"),
    title: L("לובי אבן עם שלוש מעליות, בריכה מקורה וגינת דקלים סביב הבניין.", "A stone lobby with three elevators, an indoor pool and a palm garden all around."),
    body: L(
      "שטחים משותפים שמרגישים כמו מלון, והם שלכם כל יום: קונסיירז׳ בלובי, חדר כושר וחדר דיירים, ושלוש מעליות.",
      "Shared spaces that feel like a hotel, and they are yours every day: a concierge in the lobby, a gym and a residents' lounge, and three elevators."
    ),
    list: [L("לובי בטרוורטין עם עמדת קונסיירז׳", "Travertine lobby with a concierge desk"), L("בריכה מקורה וחדר כושר", "Indoor pool and gym"), L("חדר דיירים וגינת דקלים פרטית", "Residents' lounge and a private palm garden"), L("שלוש מעליות, אחת מהן מעלית שבת", "Three elevators, one of them a Shabbat elevator")],
    img: "/life-terrace.webp",
  },
  {
    key: "area",
    label: L("השכונה", "Area"),
    title: L("הכול במרחק הליכה.", "Everything within walking distance."),
    body: L(
      "שדרות הדקלים 12, בין הפארק העירוני למרכז העיר. הפארק, בית הספר והמרכז המסחרי בהליכה קצרה.",
      "12 HaDekalim Boulevard, between the city park and the city center. The park, the school and the shopping center are a short walk away."
    ),
    list: places()
      .sort((a, b) => a.m - b.m)
      .map((p) => L(`${p.n} · ${p.m} דק׳ הליכה`, `${p.n} · ${p.m} min walk`)),
    img: null,
  },
  {
    key: "transit",
    label: L("תחבורה", "Transport"),
    title: L("קרוב לכל מקום, בלי לוותר על השקט.", "Close to everything, without giving up the quiet."),
    body: L(
      "הרכבת הקלה במרחק הליכה, ובחניון התת־קרקעי שתי חניות לכל דירה, עם עמדת טעינה לרכב חשמלי בכל חניה.",
      "The light rail is within walking distance, and the underground car park has two parking spaces for every apartment, each with an electric vehicle charging point."
    ),
    list: [L("תחנת רכבת קלה · 6 דק׳ הליכה", "Light rail station · 6 min walk"), L("שתי חניות לדירה, שלוש לפנטהאוז", "Two parking spaces per apartment, three for the penthouse"), L("עמדת טעינה לרכב חשמלי בכל חניה", "Electric vehicle charging point at every parking space"), L("בקרת כניסה לחניון בזיהוי לוחית", "License plate recognition at the car park entrance")],
    img: "/life-view-mid.webp",
  },
]

export function LifestyleSection() {
  const [tab, setTab] = useState(0)
  const LIFE = life()
  const t = LIFE[tab]
  const { track, bind, go } = useDeck(LIFE.length, tab, setTab)
  const text = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!text.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const tw = gsap.fromTo(text.current.querySelectorAll("[data-in]"), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, ease: "power3.out", stagger: 0.06 })
    return () => void tw.kill()
  }, [tab])
  return (
    <section id="lifestyle" className="paper sec">
      <div className="mx-auto max-w-[1260px]">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Lead eyebrow={L("איכות חיים", "Lifestyle")} title={L("החיים|סביב המגדל.", "Life|around the tower.")} />
          <div className="flex gap-1 border-b border-line/15" role="tablist" aria-label={L("איכות חיים", "Lifestyle")}>
            {LIFE.map((l, i) => (
              <button
                key={l.key}
                role="tab"
                aria-selected={i === tab}
                onClick={() => i !== tab && (Math.abs(i - tab) === 1 ? go(i - tab) : setTab(i))}
                className={`-mb-px min-h-12 border-b-2 px-5 text-[15px] transition-colors ${i === tab ? "border-accent text-ink" : "border-transparent text-mute hover:text-ink"}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16" role="tabpanel">
          <Reveal clip className="card relative aspect-[16/10] bg-night-3">
            <div {...bind} className="absolute inset-0 cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing">
              <Deck
                count={LIFE.length}
                index={tab}
                track={track}
                render={(k) => {
                  const it = LIFE[k]
                  return it.img ? (
                    <img src={it.img} alt="" loading="lazy" draggable={false} className="kenburns h-full w-full object-cover" />
                  ) : (
                    <div className="relative h-full w-full bg-night-3">
                      <NeighbourhoodMap />
                      <span className="absolute bottom-3 left-4 text-xs text-mute">{L("מפה להמחשה בלבד", "Map for illustration only")}</span>
                    </div>
                  )
                }}
              />
            </div>
          </Reveal>
          <div ref={text} className="self-center" aria-live="polite">
            <h3 data-in className="h3">{t.title}</h3>
            <p data-in className="mt-5 text-mute">{t.body}</p>
            <ul data-in className="mt-8 border-t border-line/15">
              {t.list.map((x) => (
                <li key={x} className="flex items-center gap-3 border-b border-line/15 py-3.5 text-[15px]">
                  <span className="block h-1 w-1 flex-none rounded-full bg-accent" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- apartments ---------- */

type Kind = Tour["kind"]
const kinds = (): { kind: Kind; label: string }[] => [
  { kind: "3", label: L("3 חדרים", "3 rooms") },
  { kind: "4", label: L("4 חדרים", "4 rooms") },
  { kind: "5", label: L("5 חדרים", "5 rooms") },
  { kind: "ph", label: L("פנטהאוז", "Penthouse") },
]
const kindLabel = (kind: Kind) => kinds().find((k) => k.kind === kind)?.label
const kindOf = (u: Unit): Kind => (u.unit_code === "PH" ? "ph" : (String(Math.round(u.rooms)) as Kind))

/** A plan drawn in lines: walls, doors as gaps, the balcony dashed along the
 * garden side. Schematic, sized by room count, not the architect's drawing. */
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
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full text-ink" role="img" aria-label={`${L("תוכנית סכמטית", "Schematic plan")} · ${kindLabel(kind)}`}>
      <rect x="10" y="10" width="300" height="150" {...wall} />
      {/* living and kitchen on the garden side, bedrooms behind */}
      <path d="M160 10 V160" {...thin} />
      <path d="M160 70 H310" {...thin} />
      <path d="M10 110 H70 M95 110 H160" {...thin} />
      {txt(85, 60, L("סלון ופינת אוכל", "Living and dining"))}
      {txt(85, 140, L("מטבח", "Kitchen"))}
      {Array.from({ length: beds - 1 }, (_, i) => (
        <path key={i} d={`M${160 + bw * (i + 1)} 70 V160`} {...thin} />
      ))}
      {txt(235, 44, L("חדר הורים", "Primary bedroom"))}
      {Array.from({ length: beds - 1 }, (_, i) => txt(160 + bw * i + bw / 2, 120, i === 0 && beds > 2 ? L("ממ״ד", "Safe room") : L("חדר", "Room")))}
      {/* the balcony */}
      <rect x="10" y="168" width="300" height="26" strokeDasharray="5 4" {...thin} />
      {txt(160, 185, L("מרפסת לגינה", "Garden-facing balcony"))}
      {kind === "ph" && (
        <>
          <rect x="10" y="202" width="300" height="40" strokeDasharray="5 4" {...thin} />
          {txt(160, 226, L("מרפסת גג עם בריכה", "Roof terrace with a pool"))}
        </>
      )}
    </svg>
  )
}

/** The flat seen from above, cut open: a rendered still with a point on each
 * room that gives its name, what it is and its size. Only the types that have
 * a still are here; the rest keep the line plan. */
const cuts = (): Partial<Record<Kind, { src: string; rooms: { x: number; y: number; name: string; size: string; note: string }[] }>> => ({
  "3": {
    src: "/cut/3",
    rooms: [
      { x: 36, y: 52, name: L("סלון", "Living room"), size: L("5.2 × 4.6 מ׳", "5.2 × 4.6 m"), note: L("פתוח למטבח ולמרפסת, חלון זכוכית לכל הרוחב", "Open to the kitchen and the balcony, glass across the full width") },
      { x: 39, y: 69, name: L("פינת אוכל", "Dining area"), size: L("3.4 × 2.8 מ׳", "3.4 × 2.8 m"), note: L("שולחן לשישה, צמוד ליציאה למרפסת", "Table for six, next to the balcony door") },
      { x: 40, y: 33, name: L("מטבח", "Kitchen"), size: L("4.6 × 2.4 מ׳", "4.6 × 2.4 m"), note: L("קיר ארונות מלא ואי עבודה עם כיריים", "Full wall of cabinets and a work island with a cooktop") },
      { x: 55.5, y: 26, name: L("חדר", "Room"), size: L("3.0 × 3.2 מ׳", "3.0 × 3.2 m"), note: L("חדר ילדים או חדר עבודה", "Kids' room or study") },
      { x: 61.5, y: 35, name: L("חדר הורים", "Primary bedroom"), size: L("3.8 × 4.2 מ׳", "3.8 × 4.2 m"), note: L("מיטה זוגית וכניסה ישירה לחדר הרחצה", "Double bed and direct access to the bathroom") },
      { x: 74, y: 41, name: L("חדר רחצה", "Bathroom"), size: L("2.2 × 2.6 מ׳", "2.2 × 2.6 m"), note: L("אמבטיה עומדת ומקלחון זכוכית", "Freestanding tub and a glass shower") },
      { x: 61, y: 76, name: L("מרפסת", "Balcony"), size: L("9.5 × 2.2 מ׳", "9.5 × 2.2 m"), note: L("מעקה זכוכית מעוגל, שולחן לשישה", "Curved glass railing, table for six") },
    ],
  },
  "4": {
    src: "/cut/4",
    rooms: [
      { x: 39, y: 47, name: L("סלון", "Living room"), size: L("5.6 × 4.8 מ׳", "5.6 × 4.8 m"), note: L("פתוח למטבח ולמרפסת", "Open to the kitchen and the balcony") },
      { x: 39, y: 69, name: L("פינת אוכל", "Dining area"), size: L("3.6 × 3.0 מ׳", "3.6 × 3.0 m"), note: L("שולחן לשמונה מול חלון הזכוכית", "Table for eight by the glass") },
      { x: 42.5, y: 26, name: L("מטבח", "Kitchen"), size: L("4.8 × 2.4 מ׳", "4.8 × 2.4 m"), note: L("קיר ארונות ואי עם כיריים", "Wall of cabinets and an island with a cooktop") },
      { x: 27.5, y: 47, name: L("חדר הורים", "Primary bedroom"), size: L("4.0 × 4.2 מ׳", "4.0 × 4.2 m"), note: L("קיר עץ מאחורי המיטה ואמבטיה עומדת בחדר", "Timber wall behind the bed and a freestanding tub in the room") },
      { x: 58.5, y: 30, name: L("חדר", "Room"), size: L("3.0 × 3.2 מ׳", "3.0 × 3.2 m"), note: L("מיטה ושולחן עבודה", "Bed and a desk") },
      { x: 65.5, y: 43, name: L("חדר ילדים", "Kids' room"), size: L("3.0 × 3.0 מ׳", "3.0 × 3.0 m"), note: L("ספרייה ופינת עבודה", "Bookcase and a study corner") },
      { x: 73.5, y: 40, name: L("חדר רחצה", "Bathroom"), size: L("2.4 × 2.6 מ׳", "2.4 × 2.6 m"), note: L("אמבטיה עומדת ומקלחון זכוכית", "Freestanding tub and a glass shower") },
      { x: 63, y: 77, name: L("מרפסת", "Balcony"), size: L("9.5 × 2.4 מ׳", "9.5 × 2.4 m"), note: L("מעקה זכוכית מעוגל, שולחן לשישה", "Curved glass railing, table for six") },
    ],
  },
  "5": {
    src: "/cut/5",
    rooms: [
      { x: 36, y: 55, name: L("סלון", "Living room"), size: L("6.0 × 5.0 מ׳", "6.0 × 5.0 m"), note: L("ספה פינתית ושטיח עגול, פתוח למרפסת", "Corner sofa and a round rug, open to the balcony") },
      { x: 39, y: 70, name: L("פינת אוכל", "Dining area"), size: L("3.6 × 3.0 מ׳", "3.6 × 3.0 m"), note: L("שולחן לשמונה", "Table for eight") },
      { x: 48, y: 45, name: L("מטבח", "Kitchen"), size: L("4.2 × 2.6 מ׳", "4.2 × 2.6 m"), note: L("אי שיש עם כיריים ופינת עבודה", "Stone island with a cooktop and a work nook") },
      { x: 34, y: 36, name: L("חדר ילדים", "Kids' room"), size: L("4.2 × 3.4 מ׳", "4.2 × 3.4 m"), note: L("שתי מיטות ושולחן כתיבה", "Two beds and a desk") },
      { x: 24.5, y: 46, name: L("חדר רחצה", "Bathroom"), size: L("2.2 × 2.4 מ׳", "2.2 × 2.4 m"), note: L("אמבטיה, לצד חדרי הילדים", "Tub, next to the children's rooms") },
      { x: 60, y: 33, name: L("חדר הורים", "Primary bedroom"), size: L("4.2 × 4.4 מ׳", "4.2 × 4.4 m"), note: L("חדר ארונות פתוח וקיר עץ", "Open walk-in wardrobe and a timber wall") },
      { x: 66, y: 47, name: L("חדר", "Room"), size: L("3.0 × 3.0 מ׳", "3.0 × 3.0 m"), note: L("חדר אורחים או חדר עבודה", "Guest room or study") },
      { x: 74, y: 42, name: L("חדר רחצה הורים", "Primary bathroom"), size: L("2.4 × 2.8 מ׳", "2.4 × 2.8 m"), note: L("אמבטיה עומדת ומקלחון זכוכית", "Freestanding tub and a glass shower") },
      { x: 62.5, y: 77, name: L("מרפסת", "Balcony"), size: L("9.5 × 2.4 מ׳", "9.5 × 2.4 m"), note: L("מעקה זכוכית מעוגל, שולחן לשישה", "Curved glass railing, table for six") },
    ],
  },
  ph: {
    src: "/cut/ph",
    rooms: [
      { x: 36, y: 56, name: L("סלון", "Living room"), size: L("7.0 × 5.6 מ׳", "7.0 × 5.6 m"), note: L("ספה מעוגלת ופתיחה מלאה לטרסה", "Curved sofa, opening fully onto the terrace") },
      { x: 38, y: 69, name: L("פינת אוכל", "Dining area"), size: L("4.0 × 3.0 מ׳", "4.0 × 3.0 m"), note: L("שולחן לעשרה", "Table for ten") },
      { x: 39, y: 32, name: L("מטבח", "Kitchen"), size: L("5.4 × 2.6 מ׳", "5.4 × 2.6 m"), note: L("קיר ארונות ואי שיש", "Wall of cabinets and a marble island") },
      { x: 26, y: 44, name: L("פינת ישיבה", "Breakfast corner"), size: L("3.0 × 3.0 מ׳", "3.0 × 3.0 m"), note: L("שולחן עגול ליד המטבח", "Round table by the kitchen") },
      { x: 53, y: 24, name: L("חדר עבודה", "Study"), size: L("2.8 × 2.4 מ׳", "2.8 × 2.4 m"), note: L("שולחן וספרייה", "Desk and a bookcase") },
      { x: 62, y: 33, name: L("חדר הורים", "Primary bedroom"), size: L("4.6 × 4.4 מ׳", "4.6 × 4.4 m"), note: L("קיר עץ ומנורות קיר", "Timber wall and wall lights") },
      { x: 68, y: 47, name: L("חדר ילדים", "Kids' room"), size: L("3.2 × 3.0 מ׳", "3.2 × 3.0 m"), note: L("מיטה ושולחן", "Bed and a desk") },
      { x: 73, y: 40, name: L("חדר רחצה", "Bathroom"), size: L("2.6 × 3.0 מ׳", "2.6 × 3.0 m"), note: L("אמבטיה עומדת ומקלחון זכוכית", "Freestanding tub and a glass shower") },
      { x: 59, y: 74, name: L("טרסה ובריכה", "Terrace and pool"), size: L("14 × 4.0 מ׳", "14 × 4.0 m"), note: L("בריכת טבילה מוארת, דק עץ ומיטות שיזוף", "Lit plunge pool, timber deck and loungers") },
    ],
  },
})

/** a sideways drag across the whole width is one full turn of the model */
const TURN_DRAG = 1.1

function Cutaway({ kind }: { kind: Kind }) {
  const cut = cuts()[kind]!
  const [on, setOn] = useState(0)
  const [turning, setTurning] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const room = cut.rooms[on]

  // the turn clip starts and ends on the still, so a drag scrubs it round and a release
  // eases on to whichever end is nearer, where the still and its points take over again
  useEffect(() => {
    const el = box.current
    if (!el) return
    const st = { p: 0 }
    let down: { x: number; y: number; p: number } | null = null
    let live = false
    const seek = () => {
      const v = vid.current
      if (!v || !v.duration) return
      const t = Math.min(v.duration - 0.05, Math.max(0, st.p * (v.duration - 0.05)))
      if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = t
    }
    const start = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button")) return
      down = { x: e.clientX, y: e.clientY, p: st.p }
    }
    const drag = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - down.x
      if (!live) {
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - down.y) * 1.2) return
        live = true
        gsap.killTweensOf(st)
        down.p = st.p
        setTurning(true)
      }
      // dragging right turns the model to the left, as if pushing it round
      const p = down.p - dx / (el.clientWidth * TURN_DRAG)
      st.p = ((p % 1) + 1) % 1
      seek()
    }
    const end = () => {
      down = null
      if (!live) return
      live = false
      const to = st.p < 0.5 ? 0 : 1
      const quick = matchMedia("(prefers-reduced-motion: reduce)").matches
      gsap.to(st, {
        p: to,
        duration: quick ? 0 : 0.5 + Math.min(st.p, 1 - st.p) * 2,
        ease: "power2.inOut",
        onUpdate: seek,
        onComplete: () => {
          st.p = 0
          setTurning(false)
        },
      })
    }
    el.addEventListener("pointerdown", start)
    addEventListener("pointermove", drag)
    addEventListener("pointerup", end)
    addEventListener("pointercancel", end)
    return () => {
      gsap.killTweensOf(st)
      el.removeEventListener("pointerdown", start)
      removeEventListener("pointermove", drag)
      removeEventListener("pointerup", end)
      removeEventListener("pointercancel", end)
    }
  }, [])

  const turnSrc = `/cut/turn${kind}${typeof window !== "undefined" && window.innerWidth < 800 ? "-sm" : ""}.mp4`
  return (
    <div className="w-full">
      <div ref={box} className="cut-grow relative touch-pan-y select-none" style={{ cursor: turning ? "grabbing" : "grab" }}>
        <video
          ref={vid}
          src={turnSrc}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${turning ? "opacity-100" : "opacity-0"}`}
        />
        <picture className={`block transition-opacity duration-200 ${turning ? "opacity-0" : "opacity-100"}`}>
          <source media="(max-width: 640px)" srcSet={`${cut.src}-sm.webp`} />
          <img src={`${cut.src}.webp`} alt={`${L("הדירה במבט מלמעלה", "The apartment from above")} · ${kindLabel(kind)}`} width={2400} height={1355} loading="lazy" draggable={false} className="block h-auto w-full" />
        </picture>
        {!turning && cut.rooms.map((r, i) => (
          <button
            key={r.name}
            onClick={() => setOn(i)}
            aria-label={`${i + 1} · ${r.name} · ${r.size}`}
            aria-pressed={i === on}
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
            className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
          >
            <span className={`num grid place-items-center rounded-full border text-[12px] transition-all duration-300 ${i === on ? "h-8 w-8 border-accent bg-accent text-[#131a30]" : "h-6 w-6 border-white/70 bg-[#131a30]/70 text-white hover:scale-110"}`}>{i + 1}</span>
          </button>
        ))}
        <p className={`pointer-events-none absolute bottom-3 start-4 text-[13px] text-white/70 transition-opacity duration-300 ${turning ? "opacity-0" : "opacity-100"}`}>
          {L("גררו הצידה כדי לסובב", "Drag sideways to turn")}
        </p>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t border-line/15 px-5 py-4" aria-live="polite">
        <p className="font-display text-[20px]">{room.name}</p>
        <p className="num text-accent">{room.size}</p>
        <p className="basis-full text-[15px] text-mute">{room.note}</p>
      </div>
    </div>
  )
}

const range = (a: number, b: number) => (a === b ? `${a}` : L(`${a} עד ${b}`, `${a} to ${b}`))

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
  const KINDS = kinds()
  const hasCut = !!cuts()[kind]

  return (
    <section id="apartments" className="sec">
      <div className="mx-auto max-w-[1260px]">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Lead eyebrow={L("הדירות", "The apartments")} title={L("ארבעה טיפוסים,|כולם אל הגינה.", "Four types,|all facing the garden.")} />
          <div className="flex gap-1 border-b border-line/15" role="tablist" aria-label={L("טיפוסי דירות", "Apartment types")}>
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
          <Reveal className={`grid place-items-center bg-night-2 ${hasCut ? "" : "p-6 sm:p-10"}`}>
            {hasCut ? <Cutaway key={kind} kind={kind} /> : <Plan kind={kind} />}
          </Reveal>
          <Reveal delay={120} className="flex flex-col">
            <h3 className="h3">{kindLabel(kind)}</h3>
            {stats ? (
              <dl className="mt-8 grid grid-cols-2 border-t border-line/15 text-[15px]">
                {[
                  [L("שטח דירה", "Apartment area"), `${stats.area} ${L("מ״ר", "m²")}`],
                  [L("מרפסת", "Balcony"), `${stats.balcony} ${L("מ״ר", "m²")}`],
                  [L("קומות", "Levels"), stats.floors],
                  [L("פנויות", "Available"), L(`${stats.free} מתוך ${stats.total}`, `${stats.free} of ${stats.total}`)],
                ].map(([a, b]) => (
                  <div key={a} className="border-b border-line/15 py-4">
                    <dt className="eyebrow text-mute">{a}</dt>
                    <dd className="num mt-1.5 font-display text-[clamp(17px,4.6vw,24px)]">{b}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-8 text-mute">{L("טוען…", "Loading…")}</p>
            )}
            {stats && stats.from > 0 && (
              <p className="mt-6 text-mute">
                {L("החל מ־", "From ")}<span className="num font-display text-[22px] text-ink">{formatPrice(stats.from)}</span>
              </p>
            )}
            <div className="mt-auto flex flex-wrap gap-3 pt-10">
              <button onClick={() => onTour(kind)} className="btn-brass">
                {L("סיור בדירה", "Tour the apartment")}
              </button>
              <button onClick={() => onFilter(kind)} className="btn-ghost">
                {L("הדירות הפנויות מהסוג", "Available apartments of this type")}
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ---------- spec, progress, footer ---------- */

/* text that follows the language lives in functions: module scope runs once */
const spec = () => [
  {
    t: L("מבנה וחזית", "Structure and facade"),
    items: [L("שלד בטון בשיטה רטובה", "Cast-in-place concrete frame"), L("חזית זכוכית כפולה עם בידוד תרמי", "Double-glazed facade with thermal insulation"), L("גובה תקרה 2.85 מ׳ בדירות, 3.20 מ׳ בפנטהאוז", "Ceiling height 2.85 m in apartments, 3.20 m in the penthouse"), L("ממ״ד בכל דירה", "Safe room (mamad) in every apartment")],
  },
  {
    t: L("מטבח", "Kitchen"),
    items: [L("ארונות בעיצוב אישי, משטח קוורץ", "Custom-designed cabinets, quartz worktop"), L("כיור אינטגרלי וברז נשלף", "Integrated sink and pull-out faucet"), L("הכנה למדיח, מקרר דו־דלתי ותנור בנוי", "Prepared for a dishwasher, a double-door refrigerator and a built-in oven"), L("אי מטבח בדירות 5 חדרים ומעלה", "Kitchen island in apartments with 5 rooms or more")],
  },
  {
    t: L("חדרי רחצה", "Bathrooms"),
    items: [L("ריצוף וחיפוי עד התקרה, 60×120", "Floor and wall tiles up to the ceiling, 60×120"), L("אסלות תלויות ומקלחון זכוכית", "Wall-hung toilets and a glass shower"), L("ארון אמבטיה מרחף עם מגירות", "Floating vanity unit with drawers"), L("חדר רחצה שני בכל דירה מ־4 חדרים", "Second bathroom in every apartment from 4 rooms")],
  },
  {
    t: L("ריצוף", "Flooring"),
    items: [L("פורצלן 100×100 בכל הדירה", "100×100 porcelain throughout the apartment"), L("ריצוף דמוי עץ במרפסות", "Wood-look tiles on the balconies"), L("שלוש אפשרויות גוון לבחירה ללא תוספת", "Three shades to choose from at no extra cost")],
  },
  {
    t: L("מיזוג וחימום", "Air conditioning and heating"),
    items: [L("מיני מרכזי VRF בכל דירה", "VRF mini-central system in every apartment"), L("תרמוסטט נפרד לכל חדר", "Separate thermostat for each room"), L("חימום מים במשאבת חום", "Heat pump water heating"), L("הכנה לחימום תת־רצפתי", "Prepared for underfloor heating")],
  },
  {
    t: L("חשמל ותקשורת", "Electricity and communications"),
    items: [L("תשתית סיבים אופטיים לכל חדר", "Fiber optic infrastructure to every room"), L("בית חכם: תאורה, תריסים ומיזוג מהטלפון", "Smart home: lighting, shutters and air conditioning from your phone"), L("עמדת טעינה לרכב חשמלי בכל חניה", "Electric vehicle charging point at every parking space"), L("גיבוי גנרטור לשטחים המשותפים", "Generator backup for the shared areas")],
  },
  {
    t: L("ביטחון", "Security"),
    items: [L("דלת כניסה רב־בריח עם מנעול חכם", "Multi-lock entrance door with a smart lock"), L("אינטרקום וידאו ומצלמות בלובי", "Video intercom and cameras in the lobby"), L("תריסים חשמליים בכל החלונות", "Electric shutters on all windows"), L("בקרת כניסה לחניון בזיהוי לוחית", "License plate recognition at the car park entrance")],
  },
  {
    t: L("לובי ושטחים משותפים", "Lobby and shared areas"),
    items: [L("לובי בטרוורטין עם עמדת קונסיירז׳", "Travertine lobby with a concierge desk"), L("בריכה מקורה, חדר כושר וחדר דיירים", "Indoor pool, gym and residents' lounge"), L("שלוש מעליות, אחת מהן מעלית שבת", "Three elevators, one of them a Shabbat elevator"), L("שתי חניות לכל דירה ושלוש לפנטהאוז", "Two parking spaces per apartment and three for the penthouse")],
  },
]

export function SpecSection() {
  return (
    <section id="spec" className="paper sec">
      <div className="mx-auto grid max-w-[1260px] gap-14">
        <Lead
          eyebrow={L("מפרט טכני", "Technical specification")}
          title={L("כל פרט|נבחר מראש.", "Every detail|chosen in advance.")}
          sub={L(
            "המפרט המלא, כולל רשימת היצרנים, נמסר בפגישה במשרד המכירות. החברה רשאית להחליף מוצר במוצר שווה ערך.",
            "The full specification, including the list of manufacturers, is handed over at a meeting in the sales office. The company may replace a product with an equivalent one."
          )}
        />
        <Reveal delay={120} className="border-t border-line/20">
          {spec().map((s, i) => (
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
              <ul className="grid gap-2 pb-6 ps-11 text-[15px] text-mute sm:grid-cols-2 lg:grid-cols-3">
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

const stages = () =>
  [
    { t: L("היתר בנייה", "Building permit"), d: L("התקבל", "Received"), state: "done" },
    { t: L("חפירה ודיפון", "Excavation and shoring"), d: L("הושלמו", "Completed"), state: "done" },
    { t: L("שלד", "Structure"), d: L("בביצוע · קומה 5", "In progress · Level 5"), state: "now" },
    { t: L("גמרים ומערכות", "Finishes and systems"), d: "2027", state: "next" },
    { t: L("טופס 4", "Occupancy permit (Form 4)"), d: "2028", state: "next" },
    { t: L("מסירת מפתחות", "Key handover"), d: "2028", state: "next" },
  ] as const

export function ProgressSection() {
  const STAGES = stages()
  const nowAt = STAGES.findIndex((s) => s.state === "now")
  return (
    <section id="progress" className="sec">
      <div className="mx-auto max-w-[1260px]">
        <Lead eyebrow={L("התקדמות הבנייה", "Construction progress")} title={L("איפה המגדל|עומד היום.", "Where the tower|stands today.")} />
        <Reveal delay={120} className="relative mt-16">
          <div className="absolute top-[11px] right-0 left-0 hidden h-px bg-line/15 md:block" />
          <div className="absolute top-[11px] start-0 hidden h-px bg-brass md:block" style={{ width: `${((nowAt + 0.5) / STAGES.length) * 100}%` }} />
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
    <footer className="on-dark dusk sec-x border-t border-line/10 pt-20 pb-[max(96px,calc(var(--notice,0px)+24px))] text-start text-[14px]">
      <div className="mx-auto flex max-w-[1260px] flex-wrap gap-x-24 gap-y-12">
        <div>
          <Logo size={36} />
          <p className="mt-4 text-mute">{L("שדרות הדקלים 12, עיר לדוגמה", "12 HaDekalim Boulevard, Sample City")}</p>
          <p className="text-mute">{L("נוף יזמות ובנייה", "Nof Development and Construction")}</p>
        </div>
        <div>
          <p className="eyebrow text-accent">{L("משרד המכירות", "Sales office")}</p>
          <p className="num mt-4">
            <span dir="ltr">03-555-0142</span>
          </p>
          <p className="mt-1 text-mute">
            {L("א׳ עד ה׳", "Sun to Thu")} <span className="num">{L("10:00 עד 19:00", "10:00 to 19:00")}</span> · {L("ו׳", "Fri")} <span className="num">{L("9:00 עד 13:00", "9:00 to 13:00")}</span>
          </p>
        </div>
        <div>
          <p className="eyebrow text-accent">{L("ניווט", "Navigation")}</p>
          <ul className="mt-4 grid grid-cols-[auto_auto] justify-start gap-x-12 gap-y-2 text-mute">
            {[
              ["#project", L("הפרויקט", "Project")],
              ["#apartments", L("הדירות", "Apartments")],
              ["#units", L("מה פנוי", "Availability")],
              ["#spec", L("מפרט", "Specs")],
              ["#progress", L("התקדמות", "Progress")],
              ["#contact", L("צור קשר", "Contact")],
            ].map(([h, l]) => (
              <li key={h}>
                <a href={h} className="text-ink underline decoration-accent/70 underline-offset-4 hover:text-accent">
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-16 max-w-[1260px] border-t border-line/10 pt-4 text-start text-[13px] text-mute">
        <LegalLinks />
        <p className="mt-3">{L("ההדמיות להמחשה בלבד. תנאי השימוש חלים על כל המידע באתר.", "Renderings are for illustration only. The terms of use apply to everything on this site.")}</p>
        <p className="mt-2">
          {L("עיצוב ופיתוח:", "Design and development:")}{" "}
          <a
            href="https://madebyraz.co.il"
            target="_blank"
            rel="noopener"
            aria-label={L("Made by RAZ, נפתח בטאב חדש", "Made by RAZ, opens in a new tab")}
            className="inline-flex items-center gap-2 align-middle text-ink underline decoration-accent underline-offset-4 hover:text-accent"
          >
            <img src="/madebyraz.svg" alt="" width={18} height={18} className="h-[18px] w-[18px]" />
            Made by RAZ
          </a>
        </p>
        <p className="mt-2 text-[11px]">{L("אתר תצוגה · Made by RAZ", "Showcase site · Made by RAZ")}</p>
      </div>
    </footer>
  )
}
