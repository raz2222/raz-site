import type { ProjectGalleryItem } from "@/lib/supabase"
import { VideoPlayer } from "@/components/VideoPlayer"
import { posterFor } from "@/lib/videoPosters"
import { filmsFor } from "@/lib/projectFilms"

/** The film itself on a case study, when one film has several versions
 * (a version per language, or a wide cut and a portrait cut).
 *
 * Portrait players side by side with their sound, the page's own language
 * first. The 21/9 frame a single `video` gets would crop a vertical film to a
 * strip and cut its burned-in captions. Playing one pauses the other. */
export function FilmVersions({ gallery, lang = "he" }: { gallery: ProjectGalleryItem[]; lang?: "he" | "en" }) {
  const films = filmsFor(gallery, lang)
  // A version captioned "16:9" is a wide cut of the same film (e.g. the site
  // cut next to the Instagram cut): it gets the full width and its own frame,
  // and the portrait versions sit centred under it.
  const isWide = (caption: string) => /16:9/.test(caption)
  const anyWide = films.some((f) => isWide(f.caption))
  return (
    <div
      className={anyWide ? "container grid grid-cols-1 gap-10 max-w-5xl" : "container grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl"}
      dir={lang === "en" ? "ltr" : "rtl"}
      onPlayCapture={(e) => {
        e.currentTarget.querySelectorAll("video").forEach((v) => v !== e.target && v.pause())
      }}
    >
      {films.map((film) => (
        <figure key={film.url} className={anyWide && !isWide(film.caption) ? "m-0 w-full max-w-sm mx-auto" : "m-0"}>
          <div className={`relative ${isWide(film.caption) ? "aspect-video" : "aspect-[9/16]"} overflow-hidden rounded-xl bg-neutral-900`}>
            <VideoPlayer src={film.url} poster={posterFor(film.url)} lang={lang} className="absolute inset-0 w-full h-full object-contain" />
          </div>
          <figcaption className="mt-3 text-center font-mono text-[11px] uppercase tracking-wide text-dim">{film.caption}</figcaption>
        </figure>
      ))}
    </div>
  )
}
