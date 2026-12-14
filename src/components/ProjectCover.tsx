import { AutoVideo } from "@/components/AutoVideo"

/** What a card or a backdrop shows for a project: its designed still when it
 * has one, else its silent loop, else nothing. One decision, so a card and a
 * case study cannot pick differently. */
export function ProjectCover({
  project,
  className,
}: {
  project: { thumb_image?: string | null; video: string | null; title: string }
  className?: string
}) {
  if (project.thumb_image) {
    return <img src={project.thumb_image} alt="" aria-hidden="true" loading="lazy" decoding="async" className={className} />
  }
  if (project.video) return <AutoVideo src={project.video} className={className} />
  return null
}

export function hasCover(project: { thumb_image?: string | null; video: string | null }) {
  return Boolean(project.thumb_image || project.video)
}
