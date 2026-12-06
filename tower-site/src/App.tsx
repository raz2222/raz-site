import { lazy, Suspense, useCallback, useMemo, useRef, useState } from "react"
import type { TowerHandle } from "@/components/TowerScene3D"
import { Header } from "@/components/Header"
import { FloorPanel } from "@/components/FloorPanel"
import { UnitsSection, type RoomKey } from "@/components/UnitsSection"
import { ContactSection } from "@/components/ContactSection"
import { ApartmentsSection, Footer, ImageBand, IntroSection, LifestyleSection, ProgressSection, SpecSection } from "@/components/Sections"
import { floorAvailability, floorForKind, tourFor, tourUnit, useUnits, type Tour } from "@/lib/units"

// three.js is most of the weight; the photograph holds the hero until it lands
const TowerScene3D = lazy(() => import("@/components/TowerScene3D").then((m) => ({ default: m.TowerScene3D })))
const ApartmentTour = lazy(() => import("@/components/ApartmentTour").then((m) => ({ default: m.ApartmentTour })))

function Poster() {
  return (
    <img
      src="/tower-dusk.webp"
      srcSet="/tower-dusk-sm.webp 1344w, /tower-dusk.webp 2688w"
      sizes="100vw"
      alt="הדמיית מגדל נוף בשעת דמדומים, מול הים"
      fetchPriority="high"
      className="absolute inset-0 h-full w-full object-cover object-[12%_40%]"
    />
  )
}

export function App() {
  const { units, loading, error } = useUnits()
  const availability = useMemo(() => floorAvailability(units), [units])
  const [floor, setFloor] = useState(12)
  const [inside, setInside] = useState(false)
  // the tour is mounted, invisible, when the flight starts, so its first room
  // is loaded by the time the camera reaches the glass; `shown` fades it up
  const [tour, setTour] = useState<{ floor: number; tour: Tour; shown: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const [tip, setTip] = useState<{ floor: number; x: number; y: number } | null>(null)
  const [interest, setInterest] = useState<string>("")
  const [rooms, setRooms] = useState<RoomKey>("all")
  const tower = useRef<TowerHandle>(null)
  const heroRef = useRef<HTMLElement>(null)

  const enter = useCallback(
    async (f: number) => {
      if (busy) return
      setFloor(f)
      setTip(null)
      setBusy(true)
      setInside(true)
      setTour({ floor: f, tour: tourFor(units, f), shown: false })
      await tower.current?.enter(f)
      setTour((t) => t && { ...t, shown: true })
      setBusy(false)
    },
    [busy, units]
  )
  const exit = useCallback(async () => {
    // the room fades off the tower as the camera pulls back from the glass
    setTour((t) => t && { ...t, shown: false })
    setBusy(true)
    await Promise.all([tower.current?.exit(), new Promise((r) => setTimeout(r, 800))])
    setTour(null)
    setInside(false)
    setBusy(false)
  }, [])

  /** From the units table: take the visitor back up to the model, on that floor. */
  const showFloor = useCallback((f: number) => {
    setFloor(f)
    heroRef.current?.scrollIntoView({ behavior: "smooth" })
    setTimeout(() => tower.current?.focus(f), 450)
  }, [])

  /** From a plan's "360° tour": up to the model, then straight into that type. */
  const tourKind = useCallback(
    (kind: Tour["kind"]) => {
      const f = floorForKind(units, kind)
      heroRef.current?.scrollIntoView({ behavior: "smooth" })
      setTimeout(() => enter(f), 650)
    },
    [units, enter]
  )

  const filterKind = useCallback((kind: Tour["kind"]) => {
    setRooms(kind as RoomKey)
    document.getElementById("units")?.scrollIntoView({ behavior: "smooth" })
  }, [])

  const ask = useCallback((unitId: string) => {
    setInterest(unitId)
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })
  }, [])

  const onHover = useCallback((f: number | null, x: number, y: number) => setTip(f ? { floor: f, x, y } : null), [])

  const tipUnits = tip ? units.filter((u) => u.floor === tip.floor) : []
  const tipFree = tipUnits.filter((u) => u.status === "available").length

  return (
    <div>
      <Header hidden={inside} />
      <main>
        <section ref={heroRef} id="top" className="on-dark relative h-[100svh] min-h-[640px] overflow-hidden bg-night" aria-label="בחירת קומה">
          <Suspense fallback={<Poster />}>
            <TowerScene3D
              ref={tower}
              availability={availability}
              selected={floor}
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
          </Suspense>

          <div
            className={`pointer-events-none absolute inset-x-0 top-0 px-5 pt-24 transition-opacity duration-700 sm:px-[5vw] md:pt-32 ${inside ? "opacity-0" : ""}`}
          >
            <p className="pill">
              <i className="h-2 w-2 rounded-full bg-[#2c7a44]" /> בשיווק · קו ראשון לים
            </p>
            <h1 className="headline mt-5 max-w-[11ch] text-[clamp(40px,4.8vw,72px)] [text-shadow:0_2px_40px_rgba(0,0,0,.45)]">
              הבית שלכם, <b>בקומה שבחרתם.</b>
            </h1>
            <p className="mt-6 hidden max-w-[34ch] text-[clamp(17px,1.4vw,20px)] text-ink/80 [@media(min-height:900px)]:md:block">
              סובבו את המגדל, בחרו קומה, והיכנסו לכל חדר בדירה ב־360°.
            </p>
          </div>

          <div className={inside ? "hidden" : undefined}>
            <FloorPanel
              units={units}
              loading={loading}
              error={error}
              floor={floor}
              inside={false}
              busy={busy}
              onFloor={(f) => {
                setFloor(f)
                tower.current?.focus(f)
              }}
              onEnter={() => enter(floor)}
              onExit={exit}
              onAsk={ask}
            />
          </div>

          {tour && (
            <Suspense fallback={null}>
              <ApartmentTour
                key={tour.floor}
                shown={tour.shown}
                tour={tour.tour}
                floor={tour.floor}
                unit={tourUnit(units, tour.floor)}
                onExit={exit}
                onAsk={ask}
              />
            </Suspense>
          )}

          {tip && !inside && (
            <div
              className="pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-[150%] bg-ink px-3 py-1.5 text-[13px] whitespace-nowrap text-night shadow-lg"
              style={{ left: tip.x, top: tip.y }}
            >
              קומה {tip.floor}
              {tipUnits.length > 0 && ` · ${tipFree ? `${tipFree} פנויות` : "אין דירות פנויות"}`}
            </div>
          )}
        </section>

        <IntroSection />
        <ImageBand />
        <LifestyleSection />
        <ApartmentsSection units={units} onTour={tourKind} onFilter={filterKind} />
        <UnitsSection rooms={rooms} onRooms={setRooms} units={units} loading={loading} error={error} onShowFloor={showFloor} onAsk={ask} />
        <SpecSection />
        <ProgressSection />
        <ContactSection units={units} interest={interest} onInterest={setInterest} />
      </main>
      <Footer />
    </div>
  )
}
