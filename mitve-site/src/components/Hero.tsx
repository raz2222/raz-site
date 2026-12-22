import { useEffect, useRef } from "react"
import gsap from "gsap"
import { img } from "@/lib/data"
import { L } from "@/lib/i18n"
import { Link } from "@/lib/router"

/** The opening: the building as a drawing, outlines only, with the headline over
 * it. Scrolling fills the render in from the ground up behind a soft edge, and the
 * headline steps back behind the building. The drawing was made from the render
 * itself and registered to it pixel for pixel, so nothing moves at the change. */
export function Hero() {
  const sec = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = sec.current
    if (!el) return
    /* The scroll gives a target; the drawing follows it every frame with an eased
       step (Raz, 12-22: a wheel moves ~100px a notch, which made the reveal jump
       in steps). Frame-rate independent, and it stops when it has arrived. */
    /* a finger already scrolls smoothly, and easing behind it felt like the page
       sticking (Raz, 12-22): on touch the drawing follows the scroll directly */
    const still = matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches
    let target = 0
    let cur = -1
    let running = false
    /* the stage is 100svh, which does not change when iOS Safari's address bar
       grows or shrinks; innerHeight does, and made the reveal and the building
       jump mid-scroll on an iPhone (Raz, 12-22 recording) */
    const stage = el.firstElementChild as HTMLElement
    const read = () => {
      const r = el.getBoundingClientRect()
      const run = r.height - stage.offsetHeight
      target = Math.min(1, Math.max(0, -r.top / (run || 1)))
    }
    const paint = (p: number) => {
      el.style.setProperty("--p", p.toFixed(4))
      el.toggleAttribute("data-done", p > 0.86)
    }
    const tick = (_t: number, dt: number) => {
      const k = 1 - Math.exp(-dt / 140) // about 90% of the way in 320ms
      cur += (target - cur) * k
      if (Math.abs(target - cur) < 0.0005) {
        cur = target
        gsap.ticker.remove(tick)
        running = false
      }
      paint(cur)
    }
    const on = () => {
      read()
      if (still || cur < 0) return paint((cur = target))
      if (!running) {
        running = true
        gsap.ticker.add(tick)
      }
    }
    on()
    addEventListener("scroll", on, { passive: true })
    addEventListener("resize", on)
    return () => {
      removeEventListener("scroll", on)
      removeEventListener("resize", on)
      gsap.ticker.remove(tick)
    }
  }, [])

  const both = (n: string) => ({ src: img(n, true), srcSet: `${img(n, true)} 800w, ${img(n)} 1360w`, sizes: "(max-width: 700px) 92vw, 62vh" })

  return (
    <section ref={sec} className="group relative h-[260svh] max-md:h-[190svh]" aria-label={L("פתיח", "Opening")}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 top-[76px] flex items-end justify-center">
          <div className="relative aspect-[1360/2048] h-[min(94%,calc(92vw*1.506))]">
            <img {...both("oren-sketch")} alt="" aria-hidden className="absolute inset-0 h-full w-full" fetchPriority="high" />
          </div>
        </div>

        <div className="hero-title pointer-events-none absolute inset-x-0 top-[76px] bottom-0 flex items-center justify-center overflow-hidden">
          <h1 className="display whitespace-nowrap text-center text-[clamp(54px,12.5vw,210px)] leading-[0.95]">
            <span className="block">{L("מהקו הראשון", "From the first line")}</span>
            <span className="block">{L("עד המפתח", "to the key")}</span>
          </h1>
        </div>

        <div className="absolute inset-x-0 bottom-0 top-[76px] flex items-end justify-center">
          <div className="relative aspect-[1360/2048] h-[min(94%,calc(92vw*1.506))]">
            <img {...both("oren-hero")} alt={L("הדמיית מגדל אורן, תל אביב", "Rendering of Oren tower, Tel Aviv")} className="hero-render absolute inset-0 h-full w-full" />
          </div>
        </div>

        <div className="absolute bottom-8 start-[max(20px,5vw)] flex flex-col gap-4 opacity-0 transition-opacity duration-700 group-data-[done]:opacity-100 max-md:bottom-auto max-md:top-[92px] max-md:flex-row max-md:items-center">
          <span className="pill self-start">{L("אורן · תל אביב · בשיווק", "Oren · Tel Aviv · now selling")}</span>
          <Link to="/projects/oren" className="arrow-link self-start">
            {L("לפרויקט", "See the project")}
          </Link>
        </div>
        <div className="label absolute bottom-8 end-[max(20px,5vw)] text-end transition-opacity duration-500 group-data-[done]:opacity-0 max-md:hidden">
          <p>{L("מתווה · ייזום ובנייה", "Mitve · development & construction")}</p>
          <p className="mt-2 text-ink-3">{L("גללו למטה", "Scroll")}</p>
        </div>
      </div>
    </section>
  )
}
