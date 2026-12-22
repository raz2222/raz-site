import type { Plan } from "@/lib/data"

/** The plan as a small line drawing: walls only, the outdoor part dashed */
export function PlanThumb({ plan, className = "" }: { plan: Plan; className?: string }) {
  const S = 10
  const pad = 6
  return (
    <svg viewBox={`0 0 ${plan.w * S + pad * 2} ${plan.h * S + pad * 2}`} className={className} aria-hidden>
      {plan.rooms.map((r, i) => (
        <rect key={i} x={pad + r.x * S} y={pad + r.y * S} width={r.w * S} height={r.h * S} fill={r.out ? "none" : "#f7f4f1"} stroke="#1e1d1b" strokeWidth={r.out ? 0.6 : 1.1} strokeDasharray={r.out ? "3 3" : undefined} />
      ))}
    </svg>
  )
}
