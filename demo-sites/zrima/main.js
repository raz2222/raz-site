/* Zrima · interactions. GSAP + ScrollTrigger, vendored. The patterns (pinned
   accordion with a progress rail, a line that draws on scroll, click tabs,
   floating cards) follow the animation templates from the course, rewritten
   for plain HTML rather than Elementor's class names. */
(function () {
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches

  /* ---- tabs: the automation map ---- */
  const TABS = [
    { t: "לידים ומכירות", p: "כל פנייה מהאתר, מפייסבוק ומוואטסאפ נכנסת לאותו מסך, עם המקור שלה. הלקוח מקבל מענה תוך דקה, ואיש המכירות מקבל משימה עם כל מה שצריך לדעת.", l: ["מענה ראשון אוטומטי בוואטסאפ", "חלוקת לידים בין אנשי המכירות", "תזכורת מעקב אחרי יומיים בלי תשובה"], f: [["טופס באתר", "ליד חדש"], ["זרימה", "רישום ותיוג מקור"], ["וואטסאפ", "מענה תוך דקה"], ["איש מכירות", "משימת מעקב"]] },
    { t: "משימות וצוות", p: "משימה נפתחת לבד כשקורה משהו שדורש מישהו: ליד חדש, הצעה שנחתמה, תשלום שאיחר. כל אחד רואה את היום שלו, והמנהל רואה את כולם.", l: ["משימות שנוצרות מאירועים, לא מזיכרון", "תזכורת בבוקר לכל עובד", "דוח שבועי על מה שנסגר ומה נתקע"], f: [["הצעה נחתמה", "אירוע"], ["זרימה", "פותחת פרויקט"], ["צוות", "3 משימות חולקו"], ["מנהל", "עדכון בנייד"]] },
    { t: "כספים", p: "הצעה שנחתמה הופכת לחשבונית, והחשבונית עוקבת אחרי התשלום. אם הכסף לא הגיע בזמן, הלקוח מקבל תזכורת מנומסת ואתם מקבלים התראה.", l: ["חשבונית שיוצאת לבד אחרי חתימה", "תזכורת תשלום ללקוח", "תמונת מצב של מה שצפוי להיכנס החודש"], f: [["חתימה", "הצעה 2041"], ["זרימה", "מפיקה חשבונית"], ["לקוח", "קישור לתשלום"], ["הנהלת חשבונות", "עודכן"]] },
    { t: "שירות לקוחות", p: "פנייה של לקוח קיים מגיעה עם כל ההיסטוריה שלו: מה הוא קנה, מה הובטח לו ומי דיבר איתו. לא צריך לשאול אותו שוב מההתחלה.", l: ["כרטיס לקוח אחד לכל הערוצים", "מענה אוטומטי לשאלות חוזרות", "העברה לנציג עם סיכום השיחה"], f: [["וואטסאפ", "פנייה נכנסת"], ["זרימה", "מזהה את הלקוח"], ["בוט", "עונה או מעביר"], ["נציג", "מקבל סיכום"]] },
  ]
  const panel = $("#panel")
  function setTab(i) {
    const d = TABS[i]
    $$(".tabs button").forEach((b, n) => b.setAttribute("aria-selected", String(n === i)))
    const fill = () => {
      $("#panel-title").textContent = d.t
      $("#panel-text").textContent = d.p
      $("#panel-list").innerHTML = d.l.map((x) => `<li>${x}</li>`).join("")
      $("#flow").innerHTML = d.f.map(([a, b], n) => `<div class="node${n === 1 ? " hot" : ""}"><b>${a}</b><span>${b}</span></div>`).join('<i class="wire"></i>')
    }
    if (reduce || !window.gsap) return fill()
    gsap.timeline()
      .to(panel.children, { opacity: 0, y: 14, duration: 0.2, stagger: 0.04 })
      .add(fill)
      .to(panel.children, { opacity: 1, y: 0, duration: 0.35, stagger: 0.06 })
      .from("#flow .node", { x: 30, opacity: 0, duration: 0.4, stagger: 0.08 }, "<")
  }
  $$(".tabs button").forEach((b) => b.addEventListener("click", () => setTab(+b.dataset.tab)))

  /* ---- demo form: nothing is sent anywhere ---- */
  $("#form").addEventListener("submit", (e) => {
    e.preventDefault()
    $("#form-note").textContent = "זה אתר דוגמה, הטופס לא נשלח לשום מקום."
  })

  /* ---- how: switch the screen that matches the active line ---- */
  const items = $$(".item"), screens = $$(".screen"), thumb = $("#thumb")
  let active = 0
  function setStep(i, animate = true) {
    if (i === active && animate) return
    active = i
    items.forEach((el, n) => {
      const on = n === i
      el.classList.toggle("active", on)
      const s = el.querySelector("span")
      if (matchMedia("(min-width: 641px)").matches) {
        if (window.gsap && !reduce) gsap.to(s, { height: on ? "auto" : 0, marginTop: on ? 6 : 0, duration: 0.35, ease: "power2.out" })
        else { s.style.height = on ? "auto" : "0"; s.style.marginTop = on ? "6px" : "0" }
      }
    })
    screens.forEach((el, n) => {
      const on = n === i
      if (window.gsap && !reduce) gsap.to(el, { opacity: on ? 1 : 0, y: on ? 0 : 24, scale: on ? 1 : 0.97, duration: 0.45, ease: "power3.out" })
      else el.classList.toggle("show", on)
    })
  }
  items.forEach((el) => el.addEventListener("click", () => {
    const st = window.__howST
    if (st && st.pin) {
      const i = +el.dataset.i
      window.scrollTo({ top: st.start + ((i + 0.5) / items.length) * (st.end - st.start), behavior: "smooth" })
    } else { setStep(+el.dataset.i); thumb.style.height = ((+el.dataset.i + 1) / items.length) * 100 + "%" }
  }))
  setStep(0, false)

  if (!window.gsap || reduce) { thumb.style.height = "25%"; $$(".step").forEach((s) => s.classList.add("on")); return }
  gsap.registerPlugin(ScrollTrigger)

  /* ---- entrance ---- */
  gsap.from(".display .line > *, .display .line.thin", { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.12, delay: 0.1 })
  gsap.from(".hero-ui .card", { y: 60, opacity: 0, scale: 0.9, duration: 0.9, ease: "back.out(1.4)", stagger: 0.12, delay: 0.35 })
  gsap.from(".nav", { yPercent: -120, duration: 0.8, ease: "power3.out" })
  ScrollTrigger.batch(".rv", { start: "top 88%", once: true, onEnter: (els) => gsap.from(els, { y: 34, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.09, clearProps: "transform" }) })

  /* ---- hero cards: idle float + a little depth under the pointer ---- */
  $$(".float").forEach((el, i) => gsap.to(el, { y: "+=" + (10 + i * 3), duration: 2.6 + i * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1 }))
  const ui = $(".hero-ui")
  if (matchMedia("(hover: hover)").matches) {
    $(".hero").addEventListener("pointermove", (e) => {
      const r = ui.getBoundingClientRect()
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height
      $$(".float").forEach((el) => gsap.to(el, { x: -dx * +el.dataset.depth, rotate: dx * 2, duration: 0.8, ease: "power2.out", overwrite: "auto" }))
      gsap.to(".blob-b", { x: dx * 40, y: dy * 30, duration: 1.2 })
    })
  }
  gsap.to(".arc-a", { rotate: 90, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } })
  gsap.to(".arc-b", { rotate: -120, scrollTrigger: { trigger: ".map", start: "top bottom", end: "bottom top", scrub: 1 } })

  /* ---- counters ---- */
  $$("[data-count]").forEach((el) => {
    const end = +el.dataset.count, o = { v: 0 }
    gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%", once: true }, onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString("en-US")) })
  })

  const mm = gsap.matchMedia()

  /* ---- how: pinned on desktop, the scroll walks through the day ---- */
  mm.add("(min-width: 1025px)", () => {
    const st = ScrollTrigger.create({
      trigger: ".how", start: "center center", end: "+=" + items.length * 420, pin: true, scrub: true,
      onUpdate: (self) => {
        thumb.style.height = self.progress * 100 + "%"
        setStep(Math.min(items.length - 1, Math.floor(self.progress * items.length)))
      },
    })
    window.__howST = st
    return () => { window.__howST = null }
  })
  mm.add("(max-width: 1024px)", () => {
    // No pin on touch: the day advances by itself while the block is on screen.
    let t
    const st = ScrollTrigger.create({
      trigger: ".how-stage", start: "top 75%", end: "bottom 25%",
      onToggle: (self) => {
        clearInterval(t)
        if (self.isActive) t = setInterval(() => { const n = (active + 1) % items.length; setStep(n); thumb.style.height = ((n + 1) / items.length) * 100 + "%" }, 3200)
      },
    })
    thumb.style.height = "25%"
    return () => { clearInterval(t); st.kill() }
  })

  /* ---- process: the line draws, and each step lights as the line reaches it ---- */
  const steps = $$(".step"), on = $("#trail-on"), len = on.getTotalLength()
  gsap.set(on, { strokeDasharray: len, strokeDashoffset: len })
  ScrollTrigger.create({
    trigger: "#steps", start: "top 70%", end: "bottom 60%", scrub: 0.6,
    onUpdate: (self) => {
      gsap.set(on, { strokeDashoffset: len * (1 - self.progress) })
      $("#steps").style.setProperty("--p", self.progress)
      steps.forEach((s, i) => s.classList.toggle("on", self.progress >= (i + 0.35) / steps.length || (i === 0 && self.progress > 0.02)))
    },
  })

  /* ---- pricing: the middle plan lifts in last ---- */
  gsap.from(".plan.hot", { y: 60, scrollTrigger: { trigger: ".plans", start: "top 85%", end: "top 40%", scrub: 1 } })
  gsap.from(".cta-box", { scale: 0.92, borderRadius: 80, scrollTrigger: { trigger: ".cta-box", start: "top 95%", end: "top 45%", scrub: 1 } })

  addEventListener("load", () => ScrollTrigger.refresh())
})()
