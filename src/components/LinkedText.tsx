import { Fragment } from "react"
import { Link } from "react-router-dom"

/** A case study's text with its internal links.
 *
 * Challenges, solutions and results are plain strings in `projects`, edited in
 * the admin, so a link inside one is written the way anyone would type it:
 * `[the words](/services/web-design)`. Only a path on this site becomes a link
 * (it must start with a single `/`); anything else is printed exactly as it was
 * written, so a stray bracket in older copy changes nothing and the field can
 * never be used to send a visitor off the site.
 */
const LINK = /\[([^\]\n]+)\]\((\/(?!\/)[^)\s]*)\)/g

export function LinkedText({ text }: { text: string }) {
  const parts: React.ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(LINK)) {
    const at = m.index ?? 0
    if (at > last) parts.push(text.slice(last, at))
    parts.push(
      <Link key={at} to={m[2]} className="underline underline-offset-4 decoration-white/30 hover:text-[#D1FE17] hover:decoration-[#D1FE17] transition-colors">
        {m[1]}
      </Link>
    )
    last = at + m[0].length
  }
  if (last === 0) return <>{text}</>
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>
}
