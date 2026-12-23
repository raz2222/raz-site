import { useState } from "react"
import { area, t, type Plan as P } from "@/lib/data"
import { L } from "@/lib/i18n"

const S = 46 // pixels per metre in the drawing
const M = 56 // margin for the dimension lines
const cm = (m: number) => String(Math.round(m * 100))
const dim = (w: number, h: number) => `${w.toFixed(2)} × ${h.toFixed(2)}`

/** A floor plan drawn from its rooms: walls, doors with their swing, the outdoor
 * part dashed and hatched, each room named with its area and size, and the
 * overall dimensions in centimetres the way an architect writes them. Hover or
 * tap a room, here or in the list beside it, and both light together. */
export function Plan({ plan }: { plan: P }) {
  const [on, setOn] = useState<number | null>(null)
  const W = plan.w * S + M * 2
  const H = plan.h * S + M * 2
  const X = (m: number) => M + m * S
  const Y = (m: number) => M + m * S
  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_300px]">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={L("תוכנית הדירה", "Apartment plan")}  style={{ direction: "ltr" }}>
        <defs>
          <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#a98653" strokeOpacity=".28" strokeWidth="1" />
          </pattern>
        </defs>
        {/* overall dimensions */}
        <g stroke="#8f8a83" strokeWidth="0.8" fill="none">
          <line x1={X(0)} y1={M - 26} x2={X(plan.w)} y2={M - 26} />
          <line x1={X(0)} y1={M - 32} x2={X(0)} y2={M - 20} />
          <line x1={X(plan.w)} y1={M - 32} x2={X(plan.w)} y2={M - 20} />
          <line x1={X(plan.w) + 26} y1={Y(0)} x2={X(plan.w) + 26} y2={Y(plan.h)} />
          <line x1={X(plan.w) + 20} y1={Y(0)} x2={X(plan.w) + 32} y2={Y(0)} />
          <line x1={X(plan.w) + 20} y1={Y(plan.h)} x2={X(plan.w) + 32} y2={Y(plan.h)} />
        </g>
        <text x={X(plan.w / 2)} y={M - 32} textAnchor="middle" fontSize="12" fill="#5d5a55" fontFamily="var(--font-sans)">{cm(plan.w)}</text>
        <text x={X(plan.w) + 40} y={Y(plan.h / 2)} textAnchor="middle" fontSize="12" fill="#5d5a55" fontFamily="var(--font-sans)" transform={`rotate(90 ${X(plan.w) + 40} ${Y(plan.h / 2)})`}>{cm(plan.h)}</text>

        {plan.rooms.map((r, i) => (
          <rect
            key={`f${i}`}
            x={X(r.x)}
            y={Y(r.y)}
            width={r.w * S}
            height={r.h * S}
            fill={r.out ? "url(#hatch)" : on === i ? "#e9e1d4" : "#f7f4f1"}
            className="transition-[fill] duration-300"
            onPointerEnter={() => setOn(i)}
            onPointerLeave={() => setOn(null)}
            onClick={() => setOn(i)}
          />
        ))}
        {plan.rooms.map((r, i) => (
          <rect key={`w${i}`} x={X(r.x)} y={Y(r.y)} width={r.w * S} height={r.h * S} fill="none" stroke="#1e1d1b" strokeWidth={r.out ? 1 : 3} strokeDasharray={r.out ? "5 5" : undefined} pointerEvents="none" />
        ))}
        {/* the outside walls, heavier */}
        {(() => {
          const ins = plan.rooms.filter((r) => !r.out)
          const top = Math.min(...ins.map((r) => r.y))
          return <rect x={X(0)} y={Y(top)} width={plan.w * S} height={(plan.h - top) * S} fill="none" stroke="#1e1d1b" strokeWidth="7" pointerEvents="none" />
        })()}
        {/* glazing onto the outdoor space */}
        {plan.rooms
          .filter((r) => !r.out && plan.rooms.some((o) => o.out && Math.abs(o.y + o.h - r.y) < 0.01))
          .map((r, i) => (
            <g key={`g${i}`} pointerEvents="none">
              <line x1={X(r.x) + 12} y1={Y(r.y)} x2={X(r.x + r.w) - 12} y2={Y(r.y)} stroke="#f7f4f1" strokeWidth="5" />
              <line x1={X(r.x) + 12} y1={Y(r.y) - 2} x2={X(r.x + r.w) - 12} y2={Y(r.y) - 2} stroke="#1e1d1b" strokeWidth="0.8" />
              <line x1={X(r.x) + 12} y1={Y(r.y) + 2} x2={X(r.x + r.w) - 12} y2={Y(r.y) + 2} stroke="#1e1d1b" strokeWidth="0.8" />
            </g>
          ))}
        {/* doors: a gap in the wall and the leaf's swing */}
        {plan.rooms.map((r, i) => {
          if (!r.door) return null
          const d = 0.85 * S
          const { wall, at } = r.door
          const horiz = wall === "t" || wall === "b"
          const len = horiz ? r.w * S : r.h * S
          const o = Math.min(Math.max(at * len - d / 2, 6), len - d - 6)
          const x0 = horiz ? X(r.x) + o : wall === "s" ? X(r.x) : X(r.x + r.w)
          const y0 = horiz ? (wall === "t" ? Y(r.y) : Y(r.y + r.h)) : Y(r.y) + o
          const into = wall === "t" || wall === "s" ? 1 : -1
          const gap = horiz ? <line x1={x0} y1={y0} x2={x0 + d} y2={y0} stroke="#f7f4f1" strokeWidth="5" /> : <line x1={x0} y1={y0} x2={x0} y2={y0 + d} stroke="#f7f4f1" strokeWidth="5" />
          const leaf = horiz ? `M${x0} ${y0} L${x0} ${y0 + into * d} A${d} ${d} 0 0 ${into > 0 ? 0 : 1} ${x0 + d} ${y0}` : `M${x0} ${y0} L${x0 + into * d} ${y0} A${d} ${d} 0 0 ${into > 0 ? 1 : 0} ${x0} ${y0 + d}`
          return (
            <g key={`d${i}`} pointerEvents="none">
              {gap}
              <path d={leaf} fill="none" stroke="#1e1d1b" strokeWidth="0.9" />
            </g>
          )
        })}
        {plan.rooms.map((r, i) => {
          const cx = X(r.x + r.w / 2)
          const cy = Y(r.y + r.h / 2)
          const small = r.w * r.h < 7
          return (
            <g key={`t${i}`} pointerEvents="none" fontFamily="var(--font-sans)" textAnchor="middle">
              <text x={cx} y={cy - (small ? 2 : 8)} fontSize={small ? 11 : 14} fontWeight="500" fill="#1e1d1b">{t(r.name)}</text>
              {!small && <text x={cx} y={cy + 12} fontSize="12" fill="#7f6031">{area(r)} {L("מ״ר", "m²")}</text>}
              {!small && <text x={cx} y={cy + 28} fontSize="10.5" fill="#69655f">{dim(r.w, r.h)}</text>}
            </g>
          )
        })}
      </svg>
      <ul className="self-start border-t border-line text-[15px]">
        {plan.rooms.map((r, i) => (
          <li key={i}>
            <button
              className={`flex w-full items-baseline justify-between border-b border-line py-3 text-start transition-colors ${on === i ? "text-gold" : ""}`}
              onPointerEnter={() => setOn(i)}
              onPointerLeave={() => setOn(null)}
              onFocus={() => setOn(i)}
              onBlur={() => setOn(null)}
            >
              <span>{t(r.name)}</span>
              <span className="num text-[17px]">
                {area(r)} <span className="text-[12px] text-ink-3">{L("מ״ר", "m²")}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
