import { useCallback, useMemo, useRef, useState } from "react"
import { PhotoTower, type TowerHandle } from "@/components/PhotoTower"
import { Header } from "@/components/Header"
import { FloorPanel } from "@/components/FloorPanel"
import { UnitsSection } from "@/components/UnitsSection"
import { ContactSection } from "@/components/ContactSection"
import { ProjectSection, SpecSection, LocationSection, Footer } from "@/components/Sections"
import { floorAvailability, panoForFloor, useUnits } from "@/lib/units"

export function App() {
  const { units, loading, error } = useUnits()
  const availability = useMemo(() => floorAvailability(units), [units])
  const [floor, setFloor] = useState(12)
  const [inside, setInside] = useState(false)
  const [busy, setBusy] = useState(false)
  const [tip, setTip] = useState<{ floor: number; x: number; y: number } | null>(null)
  const [interest, setInterest] = useState<string>("")
  const tower = useRef<TowerHandle>(null)
  const heroRef = useRef<HTMLElement>(null)

  const enter = useCallback(async (f: number) => {
    setFloor(f)
    setBusy(true)
    setInside(true)
    await tower.current?.enter(f)
    setBusy(false)
  }, [])
  const exit = useCallback(async () => {
    setBusy(true)
    await tower.current?.exit()
    setInside(false)
    setBusy(false)
  }, [])

  /** From the units table: take the visitor back up to the model, on that floor. */
  const showFloor = useCallback((f: number) => {
    setFloor(f)
    heroRef.current?.scrollIntoView({ behavior: "smooth" })
    setTimeout(() => tower.current?.focus(f), 450)
  }, [])

  const ask = useCallback((unitId: string) => {
    setInterest(unitId)
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })
  }, [])

  const panoFor = useCallback((f: number) => panoForFloor(units, f), [units])
  const onHover = useCallback((f: number | null, x: number, y: number) => setTip(f ? { floor: f, x, y } : null), [])

  const tipUnits = tip ? units.filter((u) => u.floor === tip.floor) : []
  const tipFree = tipUnits.filter((u) => u.status === "available").length

  return (
    <>
      <Header hidden={inside} />
      <main>
        <section ref={heroRef} id="top" className="stage-dark sky relative h-[100svh] min-h-[640px] overflow-hidden" aria-label="בחירת קומה">
          <PhotoTower
            ref={tower}
            availability={availability}
            selected={floor}
            panoFor={panoFor}
            onHover={onHover}
            onPick={(f, touch) => {
              setTip(null)
              // on a phone the first tap chooses the floor and the second goes in
              if (touch && f !== floor) {
                setFloor(f)
                tower.current?.focus(f)
              } else enter(f)
            }}
          />

          <div
            className={`pointer-events-none absolute inset-x-0 top-0 px-5 pt-20 transition-opacity duration-500 sm:px-[6vw] md:pt-24 ${inside ? "opacity-0" : ""}`}
          >
            <p className="mb-2 text-[clamp(17px,1.6vw,21px)] font-semibold text-[#ff9f0a]">מגדל נוף</p>
            <h1 className="max-w-[12ch] font-display text-[clamp(40px,6.4vw,80px)] leading-[1.05] font-semibold tracking-[-0.03em] [text-shadow:0_2px_30px_rgba(0,0,0,.45)]">
              הבית שלכם, בקומה שבחרתם.
            </h1>
            <p className="mt-4 hidden max-w-[30ch] text-[clamp(19px,1.7vw,24px)] leading-[1.25] font-medium text-ink/85 md:block">
              17 קומות מול הים. לחצו על קומה ותיכנסו לדירה ב־360°.
            </p>
            <p className="pointer-events-auto mt-5 hidden gap-7 [@media(min-height:900px)]:md:flex text-[clamp(17px,1.4vw,19px)]">
              <a href="#units" className="text-aqua hover:underline">
                כל הדירות ›
              </a>
              <a href="#contact" className="text-aqua hover:underline">
                תיאום פגישה ›
              </a>
            </p>
          </div>

          <FloorPanel
            units={units}
            loading={loading}
            error={error}
            floor={floor}
            inside={inside}
            busy={busy}
            onFloor={(f) => {
              setFloor(f)
              tower.current?.focus(f)
            }}
            onEnter={() => enter(floor)}
            onExit={exit}
            onAsk={ask}
          />

          {tip && (
            <div
              className="pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-[140%] rounded-lg bg-white px-3 py-1.5 text-[13px] font-medium whitespace-nowrap text-night shadow-lg"
              style={{ left: tip.x, top: tip.y }}
            >
              קומה {tip.floor}
              {tipUnits.length > 0 && ` · ${tipFree ? `${tipFree} פנויות` : "אין דירות פנויות"}`}
            </div>
          )}
        </section>

        <ProjectSection />
        <UnitsSection units={units} loading={loading} error={error} onShowFloor={showFloor} onAsk={ask} />
        <SpecSection />
        <LocationSection />
        <ContactSection units={units} interest={interest} onInterest={setInterest} />
      </main>
      <Footer />
    </>
  )
}
