import { lazy, Suspense, useCallback, useMemo, useRef, useState } from "react"
import { flownInto, TowerVideo, type TowerHandle } from "@/components/TowerVideo"
import { Header } from "@/components/Header"
import { FloorPanel } from "@/components/FloorPanel"
import { UnitsSection, type RoomKey } from "@/components/UnitsSection"
import { ContactSection } from "@/components/ContactSection"
import { ApartmentsSection, Footer, ImageBand, IntroSection, LifestyleSection, ProgressSection, SpecSection } from "@/components/Sections"
import { floorAvailability, floorForKind, STATUS_LABEL, sideOf, sideUnit, tourFor, unitName, useUnits, type Side, type Tour, type Unit } from "@/lib/units"

const ApartmentTour = lazy(() => import("@/components/ApartmentTour").then((m) => ({ default: m.ApartmentTour })))

export function App() {
  const { units, loading, error } = useUnits()
  const availability = useMemo(() => floorAvailability(units), [units])
  const [floor, setFloor] = useState(5)
  // the flat chosen on the floor: a wing of the building, or one flat by name from the panel
  const [pick, setPick] = useState<{ side: Side; id?: string }>({ side: "r" })
  const [inside, setInside] = useState(false)
  // the tour is mounted, invisible, when the flight starts, so its first room
  // is loaded by the time the camera reaches the glass; `shown` fades it up
  const [tour, setTour] = useState<{ floor: number; tour: Tour; unit?: Unit; flown: boolean; shown: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  // the flats are named only once the opening shot has landed on the still
  const [settled, setSettled] = useState(false)
  const [tip, setTip] = useState<{ floor: number; x: number; y: number; side?: Side } | null>(null)
  const [interest, setInterest] = useState<string>("")
  const [rooms, setRooms] = useState<RoomKey>("all")
  const tower = useRef<TowerHandle>(null)
  const heroRef = useRef<HTMLElement>(null)

  const flatOf = useCallback(
    (f: number, p: { side: Side; id?: string }) => units.find((u) => u.floor === f && u.id === p.id) ?? sideUnit(units, f, p.side),
    [units]
  )
  const flat = flatOf(floor, pick)
  const side = flat ? sideOf(units, flat) : pick.side

  const enter = useCallback(
    async (f: number, p: { side: Side; id?: string } = pick) => {
      if (busy) return
      const unit = flatOf(f, p)
      const side = unit ? sideOf(units, unit) : p.side
      setPick(p)
      setFloor(f)
      setTip(null)
      setBusy(true)
      setInside(true)
      setTour({ floor: f, tour: tourFor(units, f, unit), unit, flown: flownInto(f, side), shown: false })
      await tower.current?.enter(f, side)
      setTour((t) => t && { ...t, shown: true })
      setBusy(false)
    },
    [busy, units, pick, flatOf]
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

  /** From a plan's "tour": up to the model, then straight into that type. */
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

  const onHover = useCallback((f: number | null, x: number, y: number, s?: Side) => setTip(f ? { floor: f, x, y, side: s } : null), [])

  const tipUnits = tip ? units.filter((u) => u.floor === tip.floor) : []
  const tipFree = tipUnits.filter((u) => u.status === "available").length
  const tipFlat = tip?.side && tipUnits.length > 1 ? sideUnit(units, tip.floor, tip.side) : undefined

  return (
    <div>
      <Header hidden={inside} />
      <main>
        <section ref={heroRef} id="top" className="on-dark relative h-[100svh] min-h-[620px] overflow-hidden bg-[#8fb3cf]" aria-label="בחירת קומה">
          <TowerVideo
              ref={tower}
              availability={availability}
              selected={floor}
              side={side}
              onSettled={() => setSettled(true)}
              onHover={onHover}
              onPick={(f, touch, s) => {
                setTip(null)
                // on a phone the first tap chooses the flat and the second goes in
                if (touch && (f !== floor || s !== side)) {
                  setFloor(f)
                  setPick({ side: s })
                  tower.current?.focus(f)
                } else enter(f, { side: s })
              }}
            />

          {/* it fades while the picture grows over it; popping away showed the bare strip under the building on a phone */}
          <div className={`transition-opacity duration-700 ${inside ? "pointer-events-none opacity-0" : ""}`} inert={inside}>
            <FloorPanel
              units={units}
              loading={loading}
              error={error}
              floor={floor}
              flat={flat}
              settled={settled}
              onFlat={(u) => setPick({ side: sideOf(units, u), id: u.id })}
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
                key={`${tour.floor}${tour.unit?.id ?? ""}`}
                shown={tour.shown}
                tour={tour.tour}
                floor={tour.floor}
                unit={tour.unit}
                flown={tour.flown}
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
              {tipFlat ? unitName(tipFlat) : `קומה ${tip.floor}`}
              {tipFlat ? ` · ${STATUS_LABEL[tipFlat.status]}` : tipUnits.length > 0 && ` · ${tipFree ? `${tipFree} פנויות` : "אין דירות פנויות"}`}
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
