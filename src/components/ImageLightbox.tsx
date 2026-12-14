import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"

export type LightboxImage = { url: string; alt: string }

/** A case study's gallery image, full screen.
 *
 * The gallery tiles are 4:3 and cover-cropped, so a tall design shows as a
 * strip; this is where it is seen whole. Esc and the backdrop close it, the
 * arrow keys and a swipe move between images, and the page under it does not
 * scroll. In Hebrew the next image is to the left, as the page reads. */
export function ImageLightbox({
  images,
  index,
  onIndex,
  onClose,
  lang = "he",
}: {
  images: LightboxImage[]
  index: number | null
  onIndex: (i: number) => void
  onClose: () => void
  lang?: "he" | "en"
}) {
  const touchX = useRef<number | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const open = index !== null && images[index] !== undefined
  const count = images.length
  const rtl = lang === "he"

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const before = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prev
      before?.focus?.()
    }
  }, [open])

  useEffect(() => {
    if (!open || index === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowLeft") onIndex((index + (rtl ? 1 : -1) + count) % count)
      else if (e.key === "ArrowRight") onIndex((index + (rtl ? -1 : 1) + count) % count)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, index, count, rtl, onClose, onIndex])

  if (!open || index === null || typeof document === "undefined") return null
  const image = images[index]
  const next = () => onIndex((index + 1) % count)
  const prev = () => onIndex((index - 1 + count) % count)
  const t = rtl
    ? { close: "סגירה", next: "התמונה הבאה", prev: "התמונה הקודמת", label: "תמונה במסך מלא" }
    : { close: "Close", next: "Next image", prev: "Previous image", label: "Full screen image" }

  const button =
    "absolute flex items-center justify-center w-11 h-11 rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20 transition-colors"

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.label}
      className="fixed inset-0 z-[200] flex items-center justify-center backdrop-blur-md"
      style={{ backgroundColor: "rgba(0,0,0,0.94)" }}
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) < 50 || count < 2) return
        // A finger moving left brings in the image on the right.
        if (dx < 0) (rtl ? prev : next)()
        else (rtl ? next : prev)()
      }}
    >
      <img
        src={image.url}
        alt={image.alt}
        className="max-w-[94vw] max-h-[88vh] object-contain rounded-lg select-none"
        onClick={(e) => e.stopPropagation()}
        draggable={false}
      />
      <button
        ref={closeRef}
        type="button"
        aria-label={t.close}
        onClick={onClose}
        className={`${button} top-4 ${rtl ? "left-4" : "right-4"}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label={t.next}
            onClick={(e) => { e.stopPropagation(); next() }}
            className={`${button} top-1/2 -translate-y-1/2 ${rtl ? "left-3 md:left-6" : "right-3 md:right-6"}`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={rtl ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} /></svg>
          </button>
          <button
            type="button"
            aria-label={t.prev}
            onClick={(e) => { e.stopPropagation(); prev() }}
            className={`${button} top-1/2 -translate-y-1/2 ${rtl ? "right-3 md:right-6" : "left-3 md:left-6"}`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={rtl ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} /></svg>
          </button>
          <div className="absolute bottom-5 inset-x-0 text-center font-mono text-xs text-white/60" dir="ltr">
            {index + 1} / {count}
          </div>
        </>
      )}
    </div>,
    document.body,
  )
}
