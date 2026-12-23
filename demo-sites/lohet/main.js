/* לוהט · אתר דוגמה. אין שליחת נתונים: העגלה והכפתורים מדגימים התנהגות בלבד. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* נזילות בין המקטעים: נבנות לפי רוחב המסך כדי שלא יימתחו */
  function rand(i, k) { var x = Math.sin((i + 1) * 12.9898 * (k + 1.7)) * 43758.5453; return x - Math.floor(x); }
  function buildDrips() {
    document.querySelectorAll('svg.drip').forEach(function (svg, k) {
      var w = svg.clientWidth || window.innerWidth, h = svg.clientHeight || 130;
      var n = Math.max(5, Math.round(w / (w < 700 ? 62 : 108))), sw = w / n, b = 16;
      var r = Math.min(sw * 0.24, 24), d = 'M0 0V' + b;
      for (var i = 0; i < n; i++) {
        var cx = i * sw + sw / 2, L = b + 22 + rand(i, k) * (h - b - 30), q = Math.min(12, (sw / 2 - r) * 0.8);
        d += 'L' + (cx - r - q) + ' ' + b + 'Q' + (cx - r) + ' ' + b + ' ' + (cx - r) + ' ' + (b + q) +
          'L' + (cx - r) + ' ' + (L - r) + 'A' + r + ' ' + r + ' 0 0 0 ' + (cx + r) + ' ' + (L - r) +
          'L' + (cx + r) + ' ' + (b + q) + 'Q' + (cx + r) + ' ' + b + ' ' + (cx + r + q) + ' ' + b;
      }
      d += 'L' + w + ' ' + b + 'V0Z';
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.setAttribute('preserveAspectRatio', 'none');
      var p = svg.querySelector('path'); p.setAttribute('d', d); p.setAttribute('fill', svg.dataset.fill);
    });
  }
  buildDrips();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildDrips, 150); });

  /* עגלה להדגמה */
  var cart = document.getElementById('cart'), toast = document.getElementById('toast'), count = 0, total = 0, tt;
  function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 2600); }
  document.querySelectorAll('.add').forEach(function (b) {
    b.addEventListener('click', function () {
      count++; total += Number(b.dataset.price);
      cart.hidden = false;
      cart.textContent = 'ההזמנה שלי · ' + count + ' · ₪' + total;
      say(b.dataset.name + ' בפנים');
      if (window.gsap && !reduce) gsap.fromTo(cart, { scale: 1.25 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.45)' });
    });
  });
  cart.addEventListener('click', function () { document.getElementById('order').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
  document.querySelectorAll('.half').forEach(function (h) { h.addEventListener('click', function () { say(h.dataset.msg); }); });

  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger);

  /* כותרות שעולות מלמטה */
  gsap.from('.hero .ln>span', { yPercent: 115, duration: 1, ease: 'power4.out', stagger: .12, delay: .15 });
  gsap.from('.hero-bg', { scale: 1.18, duration: 1.8, ease: 'power3.out' });
  gsap.from('.spark', { scale: 0, duration: .7, ease: 'back.out(2.2)', stagger: .12, delay: .7 });
  gsap.from('.hero-foot > *', { y: 40, opacity: 0, duration: .7, stagger: .1, delay: .9 });
  gsap.utils.toArray('h2.rise').forEach(function (h) {
    gsap.from(h.querySelectorAll('.ln>span'), { yPercent: 115, duration: .9, ease: 'power4.out', stagger: .1, scrollTrigger: { trigger: h, start: 'top 85%' } });
  });

  /* נזילות שמתארכות בגלילה */
  gsap.utils.toArray('svg.drip').forEach(function (s) {
    gsap.fromTo(s, { scaleY: .3 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: s.parentElement, start: 'top 95%', end: 'top 35%', scrub: .6 } });
  });

  /* פס הצעקה זז עם הגלילה (ב-RTL הכיוון החיובי חושף את ההמשך) */
  gsap.fromTo('.shout-track', { x: -40 }, { x: 420, ease: 'none', scrollTrigger: { trigger: '.shout', start: 'top bottom', end: 'bottom top', scrub: .5 } });

  gsap.from('.item', { y: 90, opacity: 0, rotate: function (i) { return i % 2 ? 6 : -6; }, duration: .8, ease: 'back.out(1.4)', stagger: .1, scrollTrigger: { trigger: '.items', start: 'top 82%' } });
  gsap.from('.steps li', { x: -60, opacity: 0, duration: .7, ease: 'power3.out', stagger: .15, scrollTrigger: { trigger: '.steps', start: 'top 80%' } });
  gsap.from('.side-list li', { y: 60, opacity: 0, duration: .6, ease: 'back.out(1.5)', stagger: .08, scrollTrigger: { trigger: '.side-list', start: 'top 85%' } });

  var mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', function () {
    gsap.to('.hero-bg', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.utils.toArray('.shots figure').forEach(function (f) {
      gsap.fromTo(f, { y: -Number(f.dataset.speed) }, { y: Number(f.dataset.speed), ease: 'none', scrollTrigger: { trigger: '.shots', start: 'top bottom', end: 'bottom top', scrub: .6 } });
    });
  });
  mm.add('(max-width: 760px)', function () {
    gsap.from('.shots figure', { y: 60, opacity: 0, duration: .7, stagger: .12, scrollTrigger: { trigger: '.shots', start: 'top 85%' } });
  });
})();
