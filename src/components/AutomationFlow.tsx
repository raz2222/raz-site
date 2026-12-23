import { cn } from "@/lib/utils"

/**
 * A four-step automation drawn as a chain: the first step is the trigger, the
 * rest happen by themselves. Built from markup rather than an image so it is
 * sharp at any size, reads in either direction, and costs nothing to load.
 * `compact` is the version that sits where a card would have a video.
 */
export function AutomationFlow({
  steps,
  compact,
  autoLabel = "אוטומטי",
  triggerLabel = "טריגר",
  className,
}: {
  steps: string[]
  compact?: boolean
  autoLabel?: string
  triggerLabel?: string
  className?: string
}) {
  return (
    <ol
      className={cn(
        "relative flex flex-col justify-center",
        compact ? "gap-1.5 p-4" : "gap-3 p-5 md:p-8",
        className
      )}
    >
      {steps.map((step, i) => (
        <li key={step} className="relative flex items-center gap-3">
          {i < steps.length - 1 && (
            <span
              aria-hidden="true"
              className={cn(
                "absolute start-[9px] top-1/2 w-px bg-gradient-to-b from-[#D1FE17]/70 to-[#D1FE17]/10",
                compact ? "h-[calc(100%+0.375rem)]" : "h-[calc(100%+0.75rem)]"
              )}
            />
          )}
          <span
            aria-hidden="true"
            className={cn(
              "relative z-10 flex-none w-[19px] h-[19px] rounded-full border flex items-center justify-center",
              i === 0 ? "border-[#D1FE17] bg-[#D1FE17]" : "border-[#D1FE17]/60 bg-neutral-950"
            )}
          >
            <span
              className={cn("w-1.5 h-1.5 rounded-full motion-safe:animate-pulse", i === 0 ? "bg-black" : "bg-[#D1FE17]")}
              style={{ animationDelay: `${i * 350}ms` }}
            />
          </span>
          <span
            className={cn(
              "flex-1 min-w-0 flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.04]",
              compact ? "px-3 py-1.5 text-xs" : "px-4 py-3 text-sm md:text-base"
            )}
          >
            <span className={cn("text-foreground", compact && "truncate")}>{step}</span>
            {!compact && (
              <span className="flex-none font-mono text-[10px] uppercase tracking-wide text-[#D1FE17]/80">
                {i === 0 ? triggerLabel : autoLabel}
              </span>
            )}
          </span>
        </li>
      ))}
    </ol>
  )
}
