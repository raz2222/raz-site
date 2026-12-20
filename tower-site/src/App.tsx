import { lazy, Suspense, useCallback, useMemo, useRef, useState } from "react"
import { entrySide, flownInto, LOBBY, TowerVideo, type TowerHandle } from "@/components/TowerVideo"
import { Header } from "@/components/Header"
import { FloorPanel } from "@/components/FloorPanel"
import { UnitsSection, type RoomKey } from "@/components/UnitsSection"
import { ContactSection } from "@/components/ContactSection"
import { ApartmentsSection, Footer, ImageBand, IntroSection, LifestyleSection, ProgressSection, SpecSection } from "@/components/Sections"
import { Legal } from "@/components/Legal"
import { A11yMenu, StorageNotice } from "@/components/Assist"
import { L } from "@/lib/i18n"
import { useReveal } from "@/lib/reveal"
import { floorAvailability, floorForKind, lobbyTour, sideOf, sideUnit, tourFor, useUnits, type Side, type Tour, type Unit } from "@/lib/units"

const ApartmentTour = lazy(() => import("@/components/ApartmentTour").then((m) => ({ default: m.ApartmentTour })))

export function App() {
  const { units, loading, error } = useUnits()
  const availability = useMemo(() => floorAvailability(units), [units])
  const [floor, setFloor] = useState(5)
  const [inside, setInside] = useState(false)
  // the tour is mounted, invisible, when the flight starts, so its first room
  // is loaded by the time the camera reaches the glass; `shown` fades it up
  const [tour, setTour] = useState<{ floor: number; tour: Tour; unit?: Unit; flown: boolean; shown: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const [tip, setTip] = useState<{ floor: number; x: number; y: number; side?: Side } | null>(null)
  const [interest, setInterest] = useState<string>("")
  const [rooms, setRooms] = useState<RoomKey>("all")
  const tower = useRef<TowerHandle>(null)
  const heroRef = useRef<HTMLElement>(null)
  useReveal()

  // a floor is chosen whole; the way in leads to the wing its drone clip enters
  const side = entrySide(floor)

  const enter = useCallback(
    async (f: number, kind?: Tour["kind"]) => {
      if (busy) return
      const side = entrySide(f)
      // "סיור בדירה" under a flat type opens that type. From the building it is the 4-room
      // flat: every drone flight lands on its living room (Raz, 12-20: "it's a different room")
      const want = kind ?? "4"
      const ofKind = want !== "ph" ? units.filter((u) => u.floor === f && Math.round(u.rooms) === Number(want)) : []
      const unit = ofKind.find((u) => sideOf(units, u) === side && u.status === "available") ?? ofKind.find((u) => u.status === "available") ?? ofKind[0] ?? sideUnit(units, f, side)
      setFloor(f)
      setTip(null)
      setBusy(true)
      // the drone clip for this floor must be in hand first, or the way in falls back
      // to a zoom on the still (Raz, 12-20: "every flat zooms instead of the drone")
      await tower.current?.ready(f, side)
      setInside(true)
      setTour({ floor: f, tour: tourFor(units, f, unit), unit, flown: flownInto(f, side), shown: false })
      await tower.current?.enter(f, side)
      setTour((t) => t && { ...t, shown: true })
      setBusy(false)
    },
    [busy, units]
  )
  const enterLobby = useCallback(async () => {
    if (busy) return
    setTip(null)
    setBusy(true)
    setInside(true)
    setTour({ floor: LOBBY, tour: lobbyTour(), flown: flownInto(LOBBY, "r"), shown: false })
    await tower.current?.enter(LOBBY, "r")
    setTour((t) => t && { ...t, shown: true })
    setBusy(false)
  }, [busy])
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
    heroRef.current?.scrollIntoView()
    setTimeout(() => tower.current?.focus(f), 450)
  }, [])

  /** From a plan's "tour": up to the model, then straight into that type. */
  const tourKind = useCallback(
    (kind: Tour["kind"]) => {
      const f = floorForKind(units, kind)
      // choose the floor first, so its drone clip loads; flying in before it has would be the zoom
      setFloor(f)
      heroRef.current?.scrollIntoView()
      void new Promise((r) => setTimeout(r, 650)).then(() => enter(f, kind))
    },
    [units, enter]
  )

  const filterKind = useCallback((kind: Tour["kind"]) => {
    setRooms(kind as RoomKey)
    document.getElementById("units")?.scrollIntoView()
  }, [])

  const ask = useCallback((unitId: string) => {
    setInterest(unitId)
    document.getElementById("contact")?.scrollIntoView()
  }, [])

  const onHover = useCallback((f: number | null, x: number, y: number, s?: Side) => setTip(f ? { floor: f, x, y, side: s } : null), [])

  const tipUnits = tip ? units.filter((u) => u.floor === tip.floor) : []
  const tipFree = tipUnits.filter((u) => u.status === "available").length

  return (
    <div>
      <a href="#main" className="btn-brass fixed start-4 top-4 z-[80] -translate-y-[300%] focus-visible:translate-y-0">
        {L("דילוג לתוכן הראשי", "Skip to main content")}
      </a>
      <Header hidden={inside} />
      <main id="main" tabIndex={-1} className="outline-none">
        <section ref={heroRef} id="top" className="on-dark relative h-[100svh] min-h-[620px] overflow-hidden bg-[#8fb3cf]" aria-label={L("בחירת קומה", "Choose a floor")}>
          <TowerVideo
              ref={tower}
              availability={availability}
              selected={floor}
              side={side}
              onSettled={() => {}}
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

          {/* it fades while the picture grows over it; popping away showed the bare strip under the building on a phone */}
          <div className={`transition-opacity duration-700 ${inside ? "pointer-events-none opacity-0" : ""}`} inert={inside}>
            {/* the line that says what this screen is for, on the side the panel leaves free */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-linear-to-b from-black/50 to-transparent px-5 pt-[92px] pb-14 text-start text-white wide:right-auto wide:text-left wide:w-[560px] wide:bg-radial-[at_0%_38%] wide:from-black/55 wide:to-transparent wide:to-70% wide:pt-[132px] wide:pb-28 wide:pl-[4.5vw]">
              <h1 className="h1 wide:mr-auto wide:max-w-[250px]">{L("בחרו קומה", "Choose your floor")}</h1>
              <p className="mt-2 text-[16px] leading-[1.45] font-normal text-white/90 wide:mr-auto wide:max-w-[250px] wide:text-[17px]">
                {L("בחרו קומה וטוסו אל תוך הדירה.", "Pick a floor and fly inside the apartment.")}
              </p>
            </div>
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
              onLobby={enterLobby}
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
              {L(`קומה ${tip.floor}`, `Level ${tip.floor}`)}
              {tipUnits.length > 0 && ` · ${tipFree ? L(`${tipFree} פנויות`, `${tipFree} available`) : L("אין דירות פנויות", "none available")}`}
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
      <Legal />
      <StorageNotice />
      <A11yMenu />
    </div>
  )
}
