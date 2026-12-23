/* Liv · interactions. GSAP + ScrollTrigger, vendored. Patterns follow the
   course's animation templates (text reveal on scroll, a pinned sideways
   card track, expanding panels, cards that stack), rewritten for plain HTML. */
(function () {
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches

  /* demo form: nothing is sent anywhere */
  $("#form").addEventListener("submit", (e) => {
    e.preventDefault()
    $("#form-note").textContent = "זה אתר דוגמה, הטופס לא נשלח לשום מקום."
  })

  /* panels: hover opens on desktop, tap everywhere */
  const panels = $$(".panel")
  const open = (p) => panels.forEach((x) => { x.classList.toggle("open", x === p); x.setAttribute("aria-expanded", String(x === p)) })
  panels.forEach((p) => {
    p.addEventListener("click", () => open(p))
    p.addEventListener("focus", () => open(p))
    if (matchMedia("(hover: hover)").matches) p.addEventListener("pointerenter", () => open(p))
  })
  open(panels[0])

  /* the manifest is split into words so each can light up on its own */
  const reveal = $("#reveal")
  reveal.innerHTML = reveal.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ")
  const words = $$(".w", reveal)
  $$(".scard").forEach((c, i) => c.style.setProperty("--i", i))

  if (!window.gsap || reduce) { words.forEach((w) => w.classList.add("on")); return }
  gsap.registerPlugin(ScrollTrigger)

  /* entrance */
  gsap.from(".display .line > span", { yPercent: 115, duration: 1.1, ease: "power4.out", stagger: 0.12, delay: 0.1 })
  gsap.from(".arch", { clipPath: "inset(100% 0 0 0 round 999px 999px 34px 34px)", duration: 1.3, ease: "power3.inOut", stagger: 0.18, delay: 0.2 })
  gsap.from(".chip, .ring-text", { opacity: 0, scale: 0.8, duration: 0.8, ease: "back.out(1.6)", stagger: 0.14, delay: 0.9 })
  gsap.from(".nav", { yPercent: -160, duration: 0.8, ease: "power3.out" })
  ScrollTrigger.batch(".rv", { start: "top 88%", once: true, onEnter: (els) => gsap.from(els, { y: 34, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, clearProps: "transform" }) })

  $$(".float").forEach((el, i) => gsap.to(el, { y: i ? 14 : -12, duration: 3 + i, ease: "sine.inOut", yoyo: true, repeat: -1 }))
  gsap.to(".arch:not(.small)", { backgroundPosition: "50% 30%", yPercent: -6, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } })
  gsap.to(".arch.small", { yPercent: -22, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } })

  /* manifest */
  ScrollTrigger.create({
    trigger: reveal, start: "top 78%", end: "bottom 45%", scrub: true,
    onUpdate: (self) => { const n = Math.round(self.progress * words.length); words.forEach((w, i) => w.classList.toggle("on", i < n)) },
  })

  const mm = gsap.matchMedia()

  /* treatments: pinned, the track slides sideways. In RTL the overflow is on the left, so x goes positive. */
  mm.add("(min-width: 1025px)", () => {
    const track = $("#track")
    const dist = () => Math.max(0, track.scrollWidth - innerWidth)
    const tw = gsap.to(track, {
      x: dist, ease: "none",
      scrollTrigger: { trigger: ".treat", start: "center center", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true },
    })
    $$(".tcard .ph").forEach((ph) => gsap.fromTo(ph, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ph, containerAnimation: tw, start: "left right", end: "right left", scrub: true } }))
  })

  /* journey: each card shrinks and blurs a little as the next one covers it */
  const cards = $$(".scard")
  cards.forEach((c, i) => {
    if (i === cards.length - 1) return
    gsap.to(c, {
      scale: 0.93 - (cards.length - 2 - i) * 0.015, filter: "blur(3px)", ease: "none",
      scrollTrigger: { trigger: cards[i + 1], start: "top 85%", end: "top 25%", scrub: true },
    })
  })

  gsap.from(".book-box", { scale: 0.93, scrollTrigger: { trigger: ".book-box", start: "top 95%", end: "top 45%", scrub: 1 } })
  gsap.from(".book-art", { scale: 1.2, scrollTrigger: { trigger: ".book-box", start: "top bottom", end: "bottom top", scrub: 1 } })

  addEventListener("load", () => ScrollTrigger.refresh())
})()
