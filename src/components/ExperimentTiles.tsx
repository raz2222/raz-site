import { Reveal } from "./Reveal"
import { AutoVideo } from "./AutoVideo"
import { useCarouselProgress, CarouselProgressBar } from "./CarouselProgress"
import { cn } from "@/lib/utils"

/**
 * The AI Creative clips, each in a thin frame with its name under the picture.
 * With `slider` they are swiped sideways on a phone, like the selected work
 * (Raz, 2026-12-23: stacked in pairs they sat too close, with no frame).
 * Without it, on the page that lists them all, they stay a grid.
 */
export function ExperimentTiles({ items, slider = false, className }: { items: { title: string; video: string }[]; slider?: boolean; className?: string }) {
  const { ref, thumb } = useCarouselProgress<HTMLDivElement>()
  return (
    <div className={className}>
      <div
        ref={ref}
        className={cn(
          slider
            ? "flex overflow-x-auto overflow-y-hidden snap-x snap-mandatory gap-4 -mx-6 px-6 scroll-px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0 sm:overflow-visible sm:grid sm:grid-cols-2 md:grid-cols-3 sm:gap-5"
            : "grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-6 md:gap-5"
        )}
      >
        {items.map((e, i) => (
          <Reveal
            key={e.title}
            delay={slider ? 0 : i * 60}
            className={cn(
              "group rounded-2xl border border-white/20 bg-white/[0.04] p-2 md:p-2.5 hover:border-[#D1FE17]",
              slider && "flex-none w-[76vw] max-w-[320px] snap-start sm:w-auto sm:max-w-none"
            )}
          >
            <div className="relative aspect-square overflow-hidden rounded-xl bg-neutral-900">
              <AutoVideo
                src={e.video}
                className="absolute inset-0 w-full h-full object-cover contrast-[1.05] brightness-[0.85] transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="px-1.5 pt-3 pb-1.5 font-mono text-[12px] uppercase tracking-wide text-white/80">{e.title}</div>
          </Reveal>
        ))}
      </div>
      {slider && <CarouselProgressBar thumb={thumb} className="mt-6 sm:hidden" />}
    </div>
  )
}
