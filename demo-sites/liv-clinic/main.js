/* Liv · interactions. GSAP + ScrollTrigger, vendored. Patterns follow the
   course's animation templates (text reveal on scroll, a pinned sideways
   card track, expanding panels, cards that stack), rewritten for plain HTML. */
(function () {
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-motion")

  /* the demo form is handled by base.js: validation, consent, then thank-you.html */

  /* panels: hover opens on desktop, tap everywhere */
  const panels = $$(".panel")
  const open = (p) => panels.forEach((x) => { x.classList.toggle("open", x === p); x.setAttribute("aria-expanded", String(x === p)) })
  panels.forEach((p) => {
    p.addEventListener("click", () => open(p))
    p.addEventListener("focus", () => open(p))
    if (matchMedia("(hover: hover)").matches) p.addEventListener("pointerenter", () => open(p))
  })
  open(panels[0])

  /* הפס הרץ: משכפלים את הקבוצה עד שהיא ממלאת את המסך פעמיים, ומזיזים בדיוק רוחב של קבוצה אחת.
     כך אין קפיצה בסוף הסיבוב ואין רגע שבו הפס נגמר, בכל רוחב מסך. */
  $$("[data-marquee]").forEach((track) => {
    const first = $(".mq-group", track)
    const fit = () => {
      const w = first.getBoundingClientRect().width
      if (!w) return
      const need = Math.ceil(innerWidth / w) + 1
      while (track.children.length < need) track.appendChild(first.cloneNode(true))
      track.style.setProperty("--mq", w + "px")
      track.style.setProperty("--mq-t", Math.round(w / 38) + "s")
    }
    fit()
    addEventListener("resize", fit)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit)
  })

  /* the manifest is split into words so each can light up on its own */
  const reveal = $("#reveal")
  reveal.innerHTML = reveal.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ")
  const words = $$(".w", reveal)
  $$(".scard").forEach((c, i) => c.style.setProperty("--i", i))

  if (!window.gsap || reduce) { words.forEach((w) => w.classList.add("on")); return }
  gsap.registerPlugin(ScrollTrigger)
  /* בטלפון הגלילה רצה בנפרד מהסקריפט, ולכן כל תמונה שזזה או גדלה לפי מיקום הגלילה נראית קופצת.
     תנועה שצמודה לגלילה נשארת רק למסך עם עכבר. במגע נשארות הכניסות החד-פעמיות. */
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches
  ScrollTrigger.config({ ignoreMobileResize: true })

  /* entrance */
  gsap.from(".display .line > span", { yPercent: 115, duration: 1.1, ease: "power4.out", stagger: 0.12, delay: 0.1 })
  gsap.from(".arch", { clipPath: "inset(100% 0 0 0 round 999px 999px 34px 34px)", duration: 1.3, ease: "power3.inOut", stagger: 0.18, delay: 0.2 })
  gsap.from(".chip, .ring-text", { opacity: 0, scale: 0.8, duration: 0.8, ease: "back.out(1.6)", stagger: 0.14, delay: 0.9 })
  gsap.from(".nav", { yPercent: -160, duration: 0.8, ease: "power3.out", clearProps: "transform" })
  /* מה שנחשף בגלילה מוסתר כבר בטעינה. כשמסתירים רק ברגע הכניסה למסך, האלמנט נראה לרגע, נעלם ואז חוזר,
     וזו הקפיצה שרואים בטלפון. ההמלצות יוצאות מהרשימה: יש להן כניסה משלהן, ושתי כניסות על אותו אלמנט נלחמות. */
  const rv = $$(".rv").filter((el) => !el.classList.contains("quote"))
  gsap.set(rv, { y: fine ? 34 : 14, opacity: 0 })
  ScrollTrigger.batch(rv, { start: "top 94%", once: true, onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: fine ? 0.9 : 0.6, ease: "power3.out", stagger: fine ? 0.1 : 0.05, overwrite: true, clearProps: "transform,opacity" }) })

  $$(".float").forEach((el, i) => gsap.to(el, { y: i ? 14 : -12, duration: 3 + i, ease: "sine.inOut", yoyo: true, repeat: -1 }))
  if (fine) {
    gsap.to(".arch:not(.small)", { yPercent: -6, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } })
    gsap.to(".arch.small", { yPercent: -22, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } })
  }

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
    if (i === cards.length - 1 || !fine) return
    gsap.to(c, {
      scale: 0.93 - (cards.length - 2 - i) * 0.015, filter: "blur(3px)", ease: "none",
      scrollTrigger: { trigger: cards[i + 1], start: "top 85%", end: "top 25%", scrub: true },
    })
  })

  /* האייקונים של המסע מציירים את עצמם כשהכרטיס נכנס, והמספר הגדול שמאחור נע לאט יותר מהכרטיס */
  cards.forEach((c) => {
    gsap.from($$(".ico [pathLength]", c), { strokeDashoffset: 1, duration: 1.1, ease: "power2.inOut", stagger: 0.12, scrollTrigger: { trigger: c, start: "top 78%" } })
    gsap.from($$(".ico .a", c), { scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(2.2)", delay: 0.8, scrollTrigger: { trigger: c, start: "top 78%" } })
    if (fine) gsap.fromTo(c, { "--gy": "18%" }, { "--gy": "-6%", ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "top 20%", scrub: true } })
  })
  gsap.from(".panel", { y: 60, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, clearProps: "transform,opacity", scrollTrigger: { trigger: ".panels", start: "top 82%" } })

  /* המלצות נכנסות מוטות ומתיישרות; קלפי הטיפול מרימים את התמונה בריחוף */
  gsap.from(".quote", { rotate: (i) => (i % 2 ? 4 : -4), y: 70, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.14, scrollTrigger: { trigger: ".quotes", start: "top 82%" } })
  gsap.from(".bk", { y: 80, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".book", start: "top 75%" } })

  addEventListener("load", () => ScrollTrigger.refresh())
})()
