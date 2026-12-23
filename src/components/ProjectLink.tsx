import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { trackEvent } from "@/lib/analytics"

/**
 * The way into a project's live site: the full-width button in the details
 * block, and the same button floating at the bottom of the screen for the
 * rest of the page (Raz, 2026-12-23). The floating one steps aside while the
 * first is on screen, so there are never two at once, and on a phone it sits
 * above the contact bar. It goes through a portal because the details block
 * animates with a transform, which would pin a `fixed` child to the block.
 */
export function ProjectLink({ href, english = false }: { href: string; english?: boolean }) {
  const inline = useRef<HTMLAnchorElement>(null)
  const [floating, setFloating] = useState(false)
  const label = english ? "Visit the project →" : "כניסה לפרויקט ←"

  useEffect(() => {
    const el = inline.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setFloating(!e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <>
      <a
        ref={inline}
        href={href}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center w-full mt-10 text-center font-mono text-sm md:text-base font-bold uppercase tracking-wide bg-[#D1FE17] text-black rounded-[8px] px-6 py-4 hover:brightness-110 transition-[filter]"
      >
        {label}
      </a>
      {floating &&
        createPortal(
          <div
            dir={english ? "ltr" : "rtl"}
            className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] md:bottom-6 z-40 flex justify-center px-4 pointer-events-none"
          >
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent("project_visit", { location: "floating_button" })}
              className="pointer-events-auto flex items-center justify-center w-full md:w-auto md:min-w-[300px] font-mono text-sm font-bold uppercase tracking-wide bg-[#D1FE17] text-black rounded-[8px] px-8 py-3.5 shadow-lg shadow-black/50 hover:brightness-110 transition-[filter]"
            >
              {label}
            </a>
          </div>,
          document.body,
        )}
    </>
  )
}
