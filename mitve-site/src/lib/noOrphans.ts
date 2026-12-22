/* No orphans, the second half (Raz, 12-22). index.css asks the browser for
   text-wrap: pretty and balance, which fixes most; a short headline of three
   words still breaks two and one. So the space before the last word of every
   block of text becomes a no-break space, and the last two words always move
   together. Done on the page itself, watched for new text; a word longer than
   14 letters is left free, or it could push its pair off a phone's width. */
const SEL = "h1,h2,h3,h4,p,li,dt,dd,figcaption,blockquote,summary,label,td,a,button"

function glue(el: Element) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  let last: Text | null = null
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if ((n as Text).data.trim()) last = n as Text
  if (!last) return
  const words = (el.textContent || "").trim().split(/\s+/)
  if (words.length < 3) return
  const m = /(\S) (\S{1,14}\s*)$/.exec(last.data)
  if (m) last.data = last.data.slice(0, m.index + 1) + "\u00a0" + m[2]
}

export function noOrphans() {
  let queued = false
  const run = () => {
    queued = false
    document.querySelectorAll(SEL).forEach((el) => {
      if (!el.querySelector(SEL)) glue(el)
    })
  }
  const later = () => {
    if (!queued) {
      queued = true
      requestAnimationFrame(run)
    }
  }
  run()
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true, characterData: true })
}
