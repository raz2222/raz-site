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

/** Every inner page opens the same way: a picture across the whole width with the
 * trail, the title and a line over it, light on a dark wash (Raz, 12-22: a picture,
 * not a video, so the page stays light). Everything sits at the start (the right). */
export function PageHead({ trail, title, lead, img, children }: { trail: Crumb[]; title: ReactNode; lead?: ReactNode; img: string; children?: ReactNode }) {
  return (
    <header className="on-dark relative isolate flex min-h-[clamp(460px,66svh,760px)] items-end overflow-hidden bg-night text-paper">
      <Pic name={img} alt="" eager className="absolute inset-0 -z-20 animate-[headzoom_1.6s_var(--ease-out-soft)_both]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(26_26_24/.88),rgb(26_26_24/.42)_55%,rgb(26_26_24/.3))]" />
      <div className="wrap w-full pb-[clamp(44px,6vw,88px)] pt-[140px]">
        <Crumbs trail={trail} light />
        {typeof title === "string" ? (
          /* React Bits SplitText: the title rises word by word out of a mask (Raz, 12-22) */
          <SplitText key={title} text={title} tag="h1" className="display h1 mt-8 max-w-[15ch]" splitType="words" mask textAlign="start" delay={70} duration={1.1} trigger="load" />
        ) : (
          <h1 className="display h1 mt-8 max-w-[15ch]">{title}</h1>
        )}
        {lead && <p className="lead mt-6 max-w-[56ch] !text-paper/85">{lead}</p>}
        {children}
      </div>
    </header>
  )
}
