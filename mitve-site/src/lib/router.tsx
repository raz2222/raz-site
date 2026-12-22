import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from "react"

/** A router in thirty lines: the site has a handful of routes, and a library
 * would add more weight than the whole of this file. Vercel rewrites every
 * path to index.html (vercel.json), so a deep link loads straight in. */
const subs = new Set<() => void>()
const notify = () => subs.forEach((f) => f())
if (typeof window !== "undefined") addEventListener("popstate", notify)

export function navigate(to: string) {
  if (to === location.pathname + location.hash) return
  history.pushState(null, "", to)
  const hash = to.split("#")[1]
  notify()
  /* after the new page has rendered, and instantly: html has scroll-behavior
     smooth, and a smooth scroll from the old page's foot showed the new page's end first */
  requestAnimationFrame(() => {
    if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: "instant" })
    else scrollTo({ top: 0, behavior: "instant" })
  })
}

const subscribe = (f: () => void) => {
  subs.add(f)
  return () => subs.delete(f)
}
export const usePath = () => useSyncExternalStore(subscribe, () => location.pathname, () => "/")

export function Link({ to, onClick, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(to)
  }
  return <a href={to} onClick={go} {...rest} />
}
