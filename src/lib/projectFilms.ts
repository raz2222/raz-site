import type { ProjectGalleryItem, ProjectRow } from "@/lib/supabase"
import { getProjectTranslation, translateProjectTitle } from "@/lib/projectTranslations"
import { videoObjectJsonLd } from "@/lib/videoSchema"

/** The versions of a film, from the videos in a project's gallery.
 *
 * A project with videos in its gallery shows those as the film, each captioned
 * with its language ("עברית", "English"), and `project.video` is then only the
 * light silent loop for the card and the backdrop. The page's own language
 * comes first. */
export function filmsFor(gallery: ProjectGalleryItem[], lang: "he" | "en"): ProjectGalleryItem[] {
  const films = gallery.filter((g) => g.type === "video" && g.url)
  const isEnglish = (g: ProjectGalleryItem) => /^english/i.test(g.caption)
  const own = (g: ProjectGalleryItem) => isEnglish(g) === (lang === "en")
  return [...films.filter(own), ...films.filter((g) => !own(g))]
}

/** VideoObject for a page whose film has its own player there, in the page's
 * language. Null for every other project: a muted loop is not the page's film. */
export function projectFilmJsonLd(project: ProjectRow, lang: "he" | "en") {
  const film = filmsFor(project.gallery, lang)[0]
  const description = lang === "en" ? getProjectTranslation(project.slug)?.overview : project.overview
  if (!film || !description || !project.created_at) return null
  return videoObjectJsonLd({
    src: film.url,
    name: lang === "en" ? translateProjectTitle(project.slug, project.title) : project.title,
    description,
    uploadDate: project.created_at.slice(0, 10),
    pagePath: `${lang === "en" ? "/en" : ""}/work/${project.slug}`,
  })
}
