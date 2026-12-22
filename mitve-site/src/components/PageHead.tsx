import type { ReactNode } from "react"
import { L } from "@/lib/i18n"
import { Link } from "@/lib/router"
import { Pic } from "./ui"
import SplitText from "./bits/SplitText"

export type Crumb = [label: string, to?: string]

/** The trail from the home page to here. The last crumb is the page itself and is not a link. */
export function Crumbs({ trail, light = false }: { trail: Crumb[]; light?: boolean }) {
  const all: Crumb[] = [[L("ראשי", "Home"), "/"], ...trail]
  return (
    <nav aria-label={L("פירורי לחם", "Breadcrumb")}>
      <ol className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] ${light ? "text-paper/70" : "text-ink-3"}`}>
        {all.map(([label, to], i) => {
          const last = i === all.length - 1
          return (
            <li key={i} className="flex items-center gap-2.5">
              {last || !to ? (
                <span aria-current={last ? "page" : undefined} className={light ? "text-paper" : "text-ink"}>{label}</span>
              ) : (
                <Link to={to} className="underline-offset-4 transition-colors hover:text-gold hover:underline">{label}</Link>
              )}
              {!last && <span aria-hidden className="text-[10px] opacity-60">{L("‹", "›")}</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** Every inner page opens the same way: the trail, the title, a line under it,
 * and, where the page has one, a wide picture. Everything sits at the start (the right). */
export function PageHead({ trail, title, lead, img, children }: { trail: Crumb[]; title: ReactNode; lead?: ReactNode; img?: string; children?: ReactNode }) {
  return (
    <header className="pt-[clamp(112px,12vw,160px)]">
      <div className="wrap">
        <Crumbs trail={trail} />
        {typeof title === "string" ? (
          /* React Bits SplitText: the title rises word by word out of a mask (Raz, 12-22) */
          <SplitText key={title} text={title} tag="h1" className="display h1 mt-10 max-w-[15ch]" splitType="words" mask textAlign="start" delay={70} duration={1.1} trigger="load" />
        ) : (
          <h1 className="display h1 mt-10 max-w-[15ch]">{title}</h1>
        )}
        {lead && <p className="lead mt-8">{lead}</p>}
        {children}
      </div>
      {img && (
        <div className="wrap mt-[clamp(40px,6vw,72px)]">
          <div className="relative aspect-[21/8] overflow-hidden max-md:aspect-[4/3]">
            <Pic name={img} alt="" eager className="absolute inset-0 animate-[headzoom_1.6s_var(--ease-out-soft)_both]" />
          </div>
        </div>
      )}
    </header>
  )
}
