import { L } from "@/lib/i18n"

/* seven floors, each one the curved front of a balcony seen from the street;
   the top two step in, so the stack reads as a tower with a rounded crown */
const FLOORS = [
  [7, 3.5],
  [4.5, 7.4],
  [3, 11.3],
  [3, 15.2],
  [3, 19.1],
  [3, 23],
  [3, 26.9],
]
const MARK = FLOORS.map(([x, y]) => {
  const w = 24 - 2 * x
  return `M${x} ${y}C${x + w * 0.28} ${y + 2.6} ${x + w * 0.72} ${y + 2.6} ${24 - x} ${y}`
}).join("")

/** The mark alone: one colour, taken from the text around it. */
export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 32" width={size * 0.75} height={size} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d={MARK} />
    </svg>
  )
}

/** The mark and the name beside it, in the language of the page. `size` is the
 * mark's height in px; the name is set to match it. */
export function Logo({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap ${className}`} style={{ gap: size * 0.36 }}>
      <LogoMark size={size} className="shrink-0" />
      <span className="logo-word" style={{ fontSize: size * 0.78 }}>
        {L("מגדל נוף", "Nof Tower")}
      </span>
    </span>
  )
}
