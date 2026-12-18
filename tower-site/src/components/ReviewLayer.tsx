import { useEffect, useState } from "react"
import { getSupabase } from "@/lib/supabase"
import { getLang, L } from "@/lib/i18n"

/** Raz's own marking tool, on only when the address carries `?review` (kept
 * for the tab). He taps "mark", taps the spot that looks wrong and writes a
 * line; the note lands in `tower_notes` with where on the screen and on which
 * screen it was. Nothing of it reaches an ordinary visitor. */
export const reviewOn = (() => {
  if (typeof window === "undefined") return false
  if (new URLSearchParams(location.search).has("review")) sessionStorage.setItem("review", "1")
  return sessionStorage.getItem("review") === "1"
})()

/** What is under the point: the room of an open tour, else the section. */
function placeAt(x: number, y: number): string {
  const tour = document.querySelector<HTMLElement>('[role="region"][aria-hidden="false"][aria-label]')
  if (tour) {
    // in a 360 room the screen point means nothing without where the camera looked
    const v = (window as unknown as { __pano?: { yaw: number; pitch: number } }).__pano
    const at = v ? ` · yaw ${Math.round((((v.yaw * 180) / Math.PI + 540) % 360) - 180)} pitch ${Math.round((v.pitch * 180) / Math.PI)}` : ""
    return ((tour.getAttribute("aria-label") ?? "tour") + at).slice(0, 200)
  }
  for (const el of document.elementsFromPoint(x, y)) {
    if (el.closest("[data-review]")) continue
    const sec = el.closest("section[id], header, footer")
    if (sec) return sec.id || sec.tagName.toLowerCase()
  }
  return "hero"
}

export function ReviewLayer() {
  const [mode, setMode] = useState<"idle" | "aim" | "write" | "saving">("idle")
  const [pt, setPt] = useState({ x: 0, y: 0, place: "" })
  const [note, setNote] = useState("")
  const [count, setCount] = useState(0)
  const [failed, setFailed] = useState(false)


  // While aiming nothing covers the page, so it scrolls and the rooms turn as
  // usual; only a short tap that did not move is taken as the mark.
  useEffect(() => {
    if (mode !== "aim") return
    let down = { x: 0, y: 0 }
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY })
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest?.("[data-review]")) return
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) return
      e.preventDefault()
      e.stopImmediatePropagation()
      setPt({ x: e.clientX, y: e.clientY, place: placeAt(e.clientX, e.clientY) })
      setMode("write")
    }
    window.addEventListener("pointerdown", onDown, true)
    window.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener("pointerdown", onDown, true)
      window.removeEventListener("click", onClick, true)
    }
  }, [mode])

  const save = async () => {
    if (!note.trim()) return
    setMode("saving")
    setFailed(false)
    try {
      const sb = await getSupabase()
      const { error } = await sb.from("tower_notes").insert({
        note: note.trim().slice(0, 1000),
        place: pt.place.slice(0, 200),
        x: +(pt.x / innerWidth).toFixed(4),
        y: +(pt.y / innerHeight).toFixed(4),
        vw: innerWidth,
        vh: innerHeight,
        lang: getLang(),
      })
      if (error) throw error
      setCount((c) => c + 1)
      setNote("")
      setMode("idle")
    } catch {
      setFailed(true)
      setMode("write")
    }
  }

  return (
    <div data-review dir={getLang() === "he" ? "rtl" : "ltr"} className="font-sans text-[15px] text-white">
      {mode === "idle" && (
        <button onClick={() => setMode("aim")} className="fixed bottom-24 left-3 z-[90] min-h-11 rounded-full bg-[#c0392b] px-4 shadow-lg">
          {L("סמן בעיה", "Mark a problem")}
          {count > 0 && <span className="num ms-2 opacity-80">· {count}</span>}
        </button>
      )}
      {mode === "aim" && (
        <>
          <p className="pointer-events-none fixed inset-x-0 top-20 z-[90] mx-auto w-fit rounded-full bg-[#c0392b] px-4 py-2 shadow-lg">{L("גללו או הסתובבו כרגיל · נגיעה קצרה מסמנת", "Scroll or look round as usual · a short tap marks")}</p>
          <button onClick={() => setMode("idle")} className="fixed bottom-24 left-3 z-[90] min-h-11 rounded-full bg-black/70 px-4">
            {L("ביטול", "Cancel")}
          </button>
        </>
      )}
      {(mode === "write" || mode === "saving") && (
        <div className="pointer-events-none fixed inset-0 z-[90]">
          <span className="absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#c0392b]/70" style={{ left: pt.x, top: pt.y }} />
          <div className="pointer-events-auto absolute inset-x-3 bottom-3 mx-auto max-w-md rounded-[6px] bg-[#131a30] p-4 shadow-2xl">
            <label className="block">
              <span className="mb-2 block text-[13px] opacity-70">{L("מה לא נראה טוב כאן?", "What looks wrong here?")}</span>
              <textarea autoFocus value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} rows={3} className="w-full rounded-[4px] border border-white/25 bg-transparent p-3 text-[16px] outline-none focus:border-white/60" />
            </label>
            {failed && <p className="mt-2 text-[13px] text-[#ff9a8a]">{L("השמירה נכשלה, נסו שוב", "Saving failed, try again")}</p>}
            <div className="mt-3 flex gap-2">
              <button onClick={save} disabled={mode === "saving" || !note.trim()} className="min-h-11 flex-1 rounded-[4px] bg-[#c0392b] disabled:opacity-50">
                {mode === "saving" ? L("שומר…", "Saving…") : L("שמור הערה", "Save note")}
              </button>
              <button onClick={() => { setMode("idle"); setFailed(false) }} className="min-h-11 rounded-[4px] border border-white/25 px-4">
                {L("ביטול", "Cancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
