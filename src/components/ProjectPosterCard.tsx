import { Link } from "react-router-dom"
import type { ProjectRow } from "@/lib/supabase"
import { projectKindLabel } from "@/lib/projectCategories"
import { translateCategory, translateIndustry, translateProjectTitle } from "@/lib/projectTranslations"
import { ProjectCover, hasCover } from "./ProjectCover"
import { cn } from "@/lib/utils"

type Lang = "he" | "en"

/**
 * The short name a poster carries. Titles are written for search
 * ("מגדל נוף · אתר לפרויקט נדל״ן עם בחירת קומה וסיור 360"); a card has room for
 * the name before the dot. A title with no dot that runs long falls back to the
 * client, which is what the reader would call the project anyway.
 */
export function projectShortName(p: Pick<ProjectRow, "slug" | "title" | "client_name">, lang: Lang): string {
  const title = lang === "en" ? translateProjectTitle(p.slug, p.title) : p.title
  const head = title.split(" · ")[0].trim()
  if (head !== title) return head
  if (lang === "he" && title.length > 26 && p.client_name && !p.client_name.includes("(")) return p.client_name
  return title
}

/** The screens a site's poster is tiled from: its cover, then its gallery stills. */
function mosaicImages(p: ProjectRow): string[] {
  const stills = (p.gallery ?? []).filter((g) => g.type === "image" && g.url).map((g) => g.url)
  const all = [p.thumb_image, ...stills].filter((u): u is string => !!u)
  return [...new Set(all)].slice(0, 4)
}

/**
 * Which screen sits in which tile, right column and left column in turn. The
 * sheet is slid so the left column fills the card, and the opening screen (0)
 * is in the middle of that column, so it is what a visitor sees first. Still 1 is
 * often that same screen again, so it stays in the right column.
 */
const TILE_ORDER = [1, 2, 3, 0, 1, 3]

/**
 * One project as a tall poster: the picture fills the card, the name and two
 * tags sit on it (the client's industry, then what was made). Raz, 2026-12-23,
 * pointing at shiruziel.com: this replaced the browser-frame card for sites and
 * the landscape tile for films, so every kind of work has one shape.
 *
 * A site's picture is a tilted sheet of its own screens rather than one
 * landscape screenshot, because a 16:10 screenshot cropped to a 3:5 card shows
 * a strip of nothing. A film's picture is its loop, which crops fine.
 */
export function ProjectPosterCard({
  project,
  href,
  lang = "he",
  className,
}: {
  project: ProjectRow
  href: string
  lang?: Lang
  className?: string
}) {
  const images = project.project_type === "website" || !project.video ? mosaicImages(project) : []
  const mosaic = images.length >= 2
  const kind = projectKindLabel(project)
  const tags = [
    project.industry ? (lang === "en" ? translateIndustry(project.industry) : project.industry) : null,
    kind ? (lang === "en" ? translateCategory(kind) : kind) : null,
  ].filter((t): t is string => !!t)

  return (
    <Link
      to={href}
      className={cn(
        "group relative block aspect-[3/5] overflow-hidden rounded-[22px] bg-neutral-950 border border-white/10 hover:border-[#D1FE17] transition-colors duration-200",
        className
      )}
    >
      {mosaic ? (
        <div
          aria-hidden="true"
          dir="rtl"
          className="absolute left-[90%] top-[40%] w-[210%] -translate-x-1/2 -translate-y-1/2 -rotate-[14deg] grid grid-cols-2 gap-2.5 transition-transform duration-700 group-hover:scale-[1.04]"
        >
          {TILE_ORDER.map((screen, i) => (
            <img
              key={i}
              src={images[screen % images.length]}
              alt=""
              loading="lazy"
              decoding="async"
              className={cn(
                "w-full aspect-[16/10] object-cover object-top rounded-lg border border-white/10 bg-neutral-900",
                i % 2 === 1 && "translate-y-[22%]"
              )}
            />
          ))}
        </div>
      ) : hasCover(project) ? (
        <ProjectCover
          project={project}
          className="absolute inset-0 w-full h-full object-cover contrast-[1.05] brightness-[0.9] transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        // No cover and no film yet (two rows on 2026-12-23). A flat grey card
        // read as a broken image, so the card is set in type until it has one.
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-neutral-950">
          <div className="absolute -top-1/4 left-1/2 h-[70%] w-[140%] -translate-x-1/2 rounded-full bg-[#D1FE17]/15 blur-3xl" />
          <div
            dir="ltr"
            className="absolute inset-x-0 top-[10%] text-center font-display font-black uppercase leading-[0.9] text-[2.6rem] sm:text-[3.6rem] text-transparent [-webkit-text-stroke:1px_rgba(209,254,23,0.45)] whitespace-nowrap"
          >
            {[0, 1, 2].map((i) => (
              <div key={i} className={i === 1 ? "[-webkit-text-stroke:1px_rgba(209,254,23,0.9)]" : undefined}>
                {project.slug.split(/[_-]/)[0].slice(0, 8)}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5">
        <div className="font-display font-bold text-white leading-tight text-[15px] sm:text-xl line-clamp-2">
          {projectShortName(project, lang)}
        </div>
        {tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {tags.map((t, i) => (
              <span
                key={t}
                className={cn(
                  "rounded-full px-2.5 py-1 font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-wide backdrop-blur-sm",
                  i === 0 && project.industry ? "bg-[#D1FE17] text-black" : "bg-black/55 text-white/85 border border-white/15"
                )}
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  )
}
