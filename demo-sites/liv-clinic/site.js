/* Liv · מה שרץ בכל העמודים: קביעת תור, חלון הצעה, שאלות ותשובות ותנועה בעמודים הפנימיים.
   קביעת התור היא הדמיה: שום דבר לא נשלח ולא נשמר, וקובץ היומן נוצר במכשיר.
   המפתח היחיד שנכתב כאן הוא liv-popup ב-sessionStorage, והוא רשום במדיניות העוגיות. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');
  var G = window.gsap && !reduce ? window.gsap : null;
  var inner = document.body.classList.contains('lv-inner');
  if (G && window.ScrollTrigger) G.registerPlugin(ScrollTrigger);

  /* ---- הכותרת העליונה נעלמת בגלילה למטה וחוזרת בגלילה למעלה ---- */
  var nav = $('.nav'), lastY = scrollY;
  if (nav) addEventListener('scroll', function () {
    var y = scrollY; nav.classList.toggle('is-away', y > lastY && y > 300 && !$('.b-menu:not([hidden])') && !$('.mega.open')); lastY = y;
  }, { passive: true });

  /* ---- תפריט מגה: עומדים על "טיפולים" במסך רחב, ונפתחת שורה של כל הטיפולים עם תמונה ומחיר.
     נבנה רק בפעם הראשונה שצריך אותו, כדי שהתמונות לא ייטענו בכל כניסה לעמוד.
     הקישור עצמו נשאר קישור לעמוד הטיפולים: מי שלוחץ מגיע לשם, ומי שמנווט במקלדת פותח ב-Tab וסוגר ב-Escape. ---- */
  (function () {
    var link = nav && $('.nav-links a[href="treatments.html"]', nav), data = window.LIV && window.LIV.treatments;
    if (!link || !data || !matchMedia('(min-width: 1025px)').matches) return;
    var box = null, timer = 0;
    link.setAttribute('aria-expanded', 'false'); link.setAttribute('aria-controls', 'mega');
    var build = function () {
      box = document.createElement('div'); box.className = 'mega'; box.id = 'mega';
      box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'כל הטיפולים');
      box.innerHTML = '<ul>' + data.map(function (t) {
        var href = t.slug === 'consult' ? 'book.html?t=consult' : 'treatment-' + t.slug + '.html';
        return '<li><a href="' + href + '"><span class="ph"><img src="img/' + t.img + '" alt="" width="400" height="300" decoding="async"></span>' +
          '<b>' + t.name + '</b><small>' + t.dur + ' דקות · החל מ-₪' + t.price.toLocaleString('he-IL') + '</small></a></li>';
      }).join('') + '</ul><p><a class="link" href="treatments.html">לכל הטיפולים והמחירים</a><a class="btn btn-dark btn-sm" href="book.html">לקביעת תור <span class="arr">←</span></a></p>';
      nav.appendChild(box);
      box.addEventListener('pointerenter', open); box.addEventListener('pointerleave', later);
      box.addEventListener('focusout', function (e) { if (!box.contains(e.relatedTarget) && e.relatedTarget !== link) close(); });
    };
    var open = function () {
      clearTimeout(timer); if (!box) build();
      void box.offsetWidth; /* the first open still animates, and it does not wait on a frame that a background tab never gets */
      box.classList.add('open'); link.setAttribute('aria-expanded', 'true');
    };
    var close = function () { clearTimeout(timer); if (box) box.classList.remove('open'); link.setAttribute('aria-expanded', 'false'); };
    var later = function () { clearTimeout(timer); timer = setTimeout(close, 180); };
    link.addEventListener('pointerenter', open); link.addEventListener('pointerleave', later);
    link.addEventListener('focus', open);
    link.addEventListener('blur', function (e) { if (!box || !box.contains(e.relatedTarget)) later(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box && box.classList.contains('open')) { close(); if (box.contains(document.activeElement)) link.focus(); } });
  })();

  /* ---- רצועת הטיפולים: במסך צר גוררים גם בעכבר, לא רק באצבע ---- */
  $$('.treat-view').forEach(function (v) {
    var down = false, x0 = 0, s0 = 0, moved = false;
    v.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || v.scrollWidth <= v.clientWidth) return; down = true; moved = false; x0 = e.clientX; s0 = v.scrollLeft; });
    addEventListener('pointermove', function (e) { if (!down) return; var d = e.clientX - x0; if (Math.abs(d) > 6) { moved = true; v.style.scrollSnapType = 'none'; } v.scrollLeft = s0 - d; });
    addEventListener('pointerup', function () { if (!down) return; down = false; v.style.scrollSnapType = ''; });
    v.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    v.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  /* ---- חצים לרצועת הטיפולים. בעברית "הבא" הוא שמאלה, ולכן הגלילה שלילית ---- */
  $$('[data-treat-nav]').forEach(function (nav) {
    var v = $('.treat-view', nav.closest('.treat')), btns = $$('.tnav', nav);
    if (!v) return;
    nav.hidden = false;
    var step = function () { var c = $('.tcard', v); return c ? c.getBoundingClientRect().width + 26 : 300; };
    var sync = function () {
      var max = v.scrollWidth - v.clientWidth, at = Math.abs(v.scrollLeft);
      btns.forEach(function (b) { b.disabled = +b.dataset.dir < 0 ? at < 4 : at > max - 4; });
    };
    btns.forEach(function (b) { b.addEventListener('click', function () { v.scrollBy({ left: -step() * +b.dataset.dir, behavior: reduce ? 'auto' : 'smooth' }); }); });
    v.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
  });

  /* ---- התפריט במובייל: תמונה בקשת ליד כל קישור, וכרטיס של הקליניקה בתחתית ---- */
  var menu = $('#b-menu');
  if (menu) {
    var PIC = { 'treatments.html': 'facial', 'about.html': 'room', 'testimonials.html': 'firming', 'faq.html': 'serum', 'blog.html': 'laser' };
    $$('.b-menu__links a', menu).forEach(function (a, i) {
      var k = PIC[a.getAttribute('href')];
      if (k) a.insertAdjacentHTML('afterbegin', '<span class="lv-menu__ph"><img src="img/' + k + '.webp" alt="" width="92" height="112" loading="lazy" decoding="async"></span>');
      a.insertAdjacentHTML('beforeend', '<span class="lv-menu__n" aria-hidden="true">0' + (i + 1) + '</span>');
    });
    var legal = $('.b-menu__legal', menu);
    if (legal) legal.insertAdjacentHTML('beforebegin', '<a class="lv-menu__card" href="about.html"><img src="img/hero.webp" alt="" loading="lazy" decoding="async"><b>שדרות ההשכלה 9, תל אביב</b><span>ראשון עד חמישי · 09:00 עד 19:00</span></a>');
    var mbtn = $('.b-menu-btn');
    if (G && mbtn) mbtn.addEventListener('click', function () {
      G.from($$('.b-menu__links li', menu), { y: 26, opacity: 0, duration: .6, ease: 'power3.out', stagger: .06, clearProps: 'all' });
      G.from($$('.lv-menu__ph', menu), { scale: .6, duration: .7, ease: 'back.out(1.8)', stagger: .06, clearProps: 'all' });
      G.from($$('.b-menu__cta, .lv-menu__card', menu), { y: 30, opacity: 0, duration: .6, ease: 'power3.out', stagger: .08, delay: .3, clearProps: 'all' });
    });
  }

  /* ---- כפתור שנמשך אל הסמן ---- */
  if (G && matchMedia('(hover: hover) and (pointer: fine)').matches) $$('[data-magnet]').forEach(function (b) {
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); G.to(b, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4, ease: 'power3.out' }); });
    b.addEventListener('pointerleave', function () { G.to(b, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }); });
  });

  /* ---- שאלות ותשובות: נפתחות בתנועה, אחת בכל פעם ---- */
  $$('.faq__i').forEach(function (d) {
    var sum = $('summary', d), body = $('.faq__a', d);
    sum.addEventListener('click', function (e) {
      if (!G) return;
      e.preventDefault();
      if (d.open) { G.to(body, { height: 0, duration: .4, ease: 'power3.inOut', onComplete: function () { d.open = false; body.style.height = ''; } }); return; }
      $$('.faq__i[open]', d.parentNode).forEach(function (o) { var b = $('.faq__a', o); G.to(b, { height: 0, duration: .35, ease: 'power3.inOut', onComplete: function () { o.open = false; b.style.height = ''; } }); });
      d.open = true;
      G.fromTo(body, { height: 0 }, { height: 'auto', duration: .55, ease: 'power3.out' });
      G.fromTo($('p', body), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, delay: .1 });
    });
  });

  /* ---- תנועה בעמודים הפנימיים (בעמוד הבית main.js עושה את שלו) ---- */
  if (G) {
    $$('[data-lines]').forEach(function (h) {
      h.innerHTML = '<span class="ln"><span>' + h.innerHTML + '</span></span>';
      G.from($('.ln > span', h), { yPercent: 110, duration: 1.1, ease: 'power4.out', delay: .15 });
    });
    if (inner) G.from('.nav', { yPercent: -160, duration: .8, ease: 'power3.out' });
    if (window.ScrollTrigger) {
      var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
      ScrollTrigger.config({ ignoreMobileResize: true });
      /* מוסתר מהטעינה ולא ברגע הכניסה למסך, אחרת האלמנט מהבהב: נראה, נעלם, חוזר. */
      var rise = $$('[data-rise]');
      G.set(rise, { y: fine ? 36 : 14, opacity: 0 });
      ScrollTrigger.batch(rise, { start: 'top 94%', once: true, onEnter: function (els) { G.to(els, { y: 0, opacity: 1, duration: fine ? .9 : .6, ease: 'power3.out', stagger: fine ? .08 : .04, overwrite: true, clearProps: 'transform,opacity' }); } });
      $$('[data-clip]').forEach(function (el) {
        G.from(el, { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
        /* במסך עם עכבר התמונה מתכווצת לאט עם הגלילה. במגע זה נראה כקפיצות, ולכן שם היא רק מתיישבת פעם אחת. */
        var img = $('img', el); if (!img) return;
        if (fine) G.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: .8 } });
        else G.from(img, { scale: 1.14, duration: 1.6, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
      if (fine) $$('[data-scale]').forEach(function (el) { G.from(el, { scale: .92, borderRadius: 90, scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 50%', scrub: 1 } }); });
      $$('[data-count]').forEach(function (el) {
        var to = +el.dataset.count, o = { v: 0 };
        G.to(o, { v: to, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true }, onUpdate: function () { el.textContent = Math.round(o.v); } });
      });
      /* שלבים. במסך רחב: גלגל שננעל למסך, הטבעת מצטיירת עם הגלילה וכל שלב מחליף את קודמו
         (לפי תבנית "גלגל תהליך" מהקורס, כתוב מחדש בלי DrawSVG). במסך צר: קו שנמתח לאורך השלבים. */
      var mm = G.matchMedia();
      mm.add('(min-width: 1025px)', function () {
        $$('[data-wheel]').forEach(function (w) {
          var sec = w.closest('.lv-sec'), lis = $$('li', w), n = lis.length, ring = $('.lv-wheel__ring', w), prog = $('.prog', w), num = $('.lv-wheel__n', w), cur = -1;
          w.classList.add('is-wheel');
          var dots = lis.map(function (li, i) { var d = document.createElement('i'); d.className = 'lv-wheel__dot'; d.style.setProperty('--a', (i / n * 360) + 'deg'); ring.appendChild(d); return d; });
          function show(i) {
            if (i === cur) return; var dir = i > cur ? 1 : -1; cur = i;
            lis.forEach(function (li, k) { G.to(li, { autoAlpha: k === i ? 1 : 0, y: k === i ? 0 : (k < i ? -40 : 40) * 1, duration: .5, ease: 'power3.out', overwrite: true }); });
            dots.forEach(function (d, k) { d.classList.toggle('on', k <= i); });
            G.fromTo(num, { yPercent: 40 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: 'power3.out', overwrite: true }); num.textContent = '0' + (i + 1);
          }
          G.set(lis, { autoAlpha: 0, y: 40 }); G.set(prog, { strokeDasharray: 1, strokeDashoffset: 1 }); show(0);
          var st = ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=' + n * 520, pin: true, scrub: .5, anticipatePin: 1, onUpdate: function (self) {
            G.set(prog, { strokeDashoffset: 1 - Math.max(1 / n * .5, self.progress) }); show(Math.min(n - 1, Math.floor(self.progress * n * .999)));
          } });
          G.from(ring, { scale: .8, rotate: -30, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 70%', once: true } });
        });
        return function () { $$('[data-wheel]').forEach(function (w) { w.classList.remove('is-wheel'); $$('.lv-wheel__dot', w).forEach(function (d) { d.remove(); }); G.set($$('li', w), { clearProps: 'all' }); }); };
      });
      mm.add('(max-width: 1024px)', function () {
        /* במסך צר השלבים לא תלויים בגלילה של GSAP: כל שלב נדלק כשהוא נכנס למסך, והקו נמתח עד אליו */
        var ios = [];
        $$('.lv-steps').forEach(function (ol) {
          var lis = $$('li', ol), seen = 0;
          if (!('IntersectionObserver' in window)) return;
          ol.classList.add('is-line'); ol.style.setProperty('--p', 0);
          var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
              if (!e.isIntersecting) return;
              var k = lis.indexOf(e.target); seen = Math.max(seen, k + 1);
              lis.forEach(function (li, n) { if (n < seen) li.classList.add('in', 'on'); });
              ol.style.setProperty('--p', (seen / lis.length).toFixed(3));
              io.unobserve(e.target);
            });
          }, { rootMargin: '0px 0px -12% 0px' });
          lis.forEach(function (li) { io.observe(li); });
          ios.push(io);
          /* רשת ביטחון: אם משום מה הצופה לא ירה, גלילה רגילה מגלה את השלבים */
          addEventListener('scroll', function () { if (seen < lis.length && ol.getBoundingClientRect().top < innerHeight * .7) { seen = lis.length; lis.forEach(function (li) { li.classList.add('in', 'on'); }); ol.style.setProperty('--p', 1); } }, { passive: true });
        });
        return function () { ios.forEach(function (io) { io.disconnect(); }); $$('.lv-steps').forEach(function (ol) { ol.classList.remove('is-line'); ol.style.removeProperty('--p'); $$('li', ol).forEach(function (li) { li.classList.remove('in', 'on'); }); }); };
      });
    }
  }

  /* ================= קביעת תור ================= */
  var DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  var MONTHS = ['בינואר', 'בפברואר', 'במרץ', 'באפריל', 'במאי', 'ביוני', 'ביולי', 'באוגוסט', 'בספטמבר', 'באוקטובר', 'בנובמבר', 'בדצמבר'];
  var SLOTS = ['09:00', '09:45', '10:30', '11:15', '12:00', '13:30', '14:15', '15:00', '15:45', '16:30', '17:15', '18:00'];
  var nis = function (n) { return '₪' + n.toLocaleString('en-US'); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  $$('[data-booking]').forEach(function (root) {
    var data = (window.LIV && LIV.treatments) || []; if (!data.length) return;
    var st = { t: null, d: null, time: null, name: '', phone: '' }, step = 0;
    var pre = new URLSearchParams(location.search).get('t');
    if (pre) st.t = data.filter(function (x) { return x.slug === pre; })[0] || null;

    var days = [], d = new Date(); d.setHours(0, 0, 0, 0);
    while (days.length < 12) { d = new Date(d.getTime() + 864e5); if (d.getDay() !== 6) days.push(new Date(d)); }
    function slotsFor(day) {
      var list = day.getDay() === 5 ? SLOTS.slice(0, 5) : SLOTS;
      return list.map(function (s, i) { return { s: s, taken: (day.getDate() * 31 + i * 17 + day.getDay() * 7) % 5 < 2 }; });
    }
    function dayLabel(x) { return 'יום ' + DAYS[x.getDay()] + ', ' + x.getDate() + ' ' + MONTHS[x.getMonth()]; }

    root.innerHTML =
      '<div class="bk-main"><ol class="bk-prog" aria-hidden="true"><li>טיפול</li><li>מועד</li><li>פרטים</li><li>אישור</li></ol><div class="bk-body" id="bk-body"></div></div>' +
      '<aside class="bk-side" aria-label="סיכום התור"><h3>התור שלך</h3><dl><div><dt>טיפול</dt><dd data-k="t">עוד לא נבחר</dd></div><div><dt>מועד</dt><dd data-k="d">עוד לא נבחר</dd></div><div><dt>משך</dt><dd data-k="dur">·</dd></div><div class="tot"><dt>מחיר</dt><dd data-k="p">·</dd></div></dl></aside>';
    var body = $('.bk-body', root);

    function side() {
      var v = { t: st.t ? st.t.name : 'עוד לא נבחר', d: st.d ? dayLabel(st.d) + (st.time ? ' · ' + st.time : '') : 'עוד לא נבחר', dur: st.t ? st.t.dur + ' דקות' : '·', p: st.t ? (st.t.slug === 'consult' ? '' : 'החל מ-') + nis(st.t.price) : '·' };
      Object.keys(v).forEach(function (k) {
        var el = $('[data-k="' + k + '"]', root); if (el.textContent === v[k]) return;
        el.textContent = v[k]; if (G) G.fromTo(el, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .45, ease: 'power3.out' });
      });
    }

    function render(focus) {
      $$('.bk-prog li', root).forEach(function (li, i) { li.classList.toggle('on', i <= step); });
      var h = '';
      if (step === 0) {
        h = '<h2 class="bk-h" tabindex="-1">איזה טיפול?</h2><div class="bk-treats" role="radiogroup" aria-label="בחירת טיפול">' + data.map(function (t) {
          return '<label class="bk-t"><input type="radio" name="bk-t" value="' + t.slug + '"' + (st.t === t ? ' checked' : '') + '><img src="img/' + t.img + '" alt="" width="72" height="72" loading="lazy"><span><b>' + t.name + '</b>' + t.dur + ' דקות · ' + (t.slug === 'consult' ? '' : 'החל מ-') + nis(t.price) + '</span></label>';
        }).join('') + '</div><div class="bk-actions"><button class="btn btn-dark" type="button" data-next' + (st.t ? '' : ' disabled') + '>ממשיכות למועד <span class="arr">←</span></button></div>';
      } else if (step === 1) {
        h = '<h2 class="bk-h" tabindex="-1">מתי נוח לך?</h2><div class="bk-days" role="group" aria-label="בחירת יום">' + days.map(function (x, i) {
          return '<button class="bk-day" type="button" data-day="' + i + '" aria-pressed="' + (st.d && +st.d === +x) + '"><small>' + DAYS[x.getDay()] + '</small><b>' + x.getDate() + '</b><small>' + MONTHS[x.getMonth()].slice(1) + '</small></button>';
        }).join('') + '</div><p class="bk-sub" id="bk-sub">' + (st.d ? 'שעות פנויות ב' + dayLabel(st.d) : 'בחרי יום כדי לראות שעות פנויות') + '</p><div class="bk-times" role="group" aria-labelledby="bk-sub">' + (st.d ? slotsFor(st.d).map(function (o) {
          return '<button class="bk-time" type="button" data-time="' + o.s + '"' + (o.taken ? ' disabled aria-label="' + o.s + ', תפוס"' : '') + ' aria-pressed="' + (st.time === o.s) + '">' + o.s + '</button>';
        }).join('') : '') + '</div><div class="bk-actions"><button class="bk-back" type="button" data-prev>חזרה לטיפול</button><button class="btn btn-dark" type="button" data-next' + (st.d && st.time ? '' : ' disabled') + '>ממשיכות לפרטים <span class="arr">←</span></button></div>';
      } else if (step === 2) {
        h = '<h2 class="bk-h" tabindex="-1">ולמי לקבוע?</h2><form class="bk-form" novalidate><label>שם מלא<input name="name" autocomplete="name" required value="' + esc(st.name) + '"></label><label>טלפון<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required value="' + esc(st.phone) + '"></label>' +
          '<div class="b-hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
          '<label class="b-consent"><input type="checkbox" name="consent" required><span>קראתי ואני מסכים/ה ל<a href="privacy.html">מדיניות הפרטיות</a>, ומאשר/ת שהפרטים שמסרתי ישמשו לתיאום התור בלבד. *</span></label>' +
          '<div class="bk-actions"><button class="bk-back" type="button" data-prev>חזרה למועד</button><button class="btn btn-dark" type="submit">לקבוע את התור <span class="arr">←</span></button></div></form>';
      } else {
        h = '<div class="bk-done"><svg class="bk-check" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="46"/><path d="M29 49l13 13 26-28" pathLength="1"/></svg><h2 class="bk-h" tabindex="-1">נקבע.</h2><p>' + esc(st.name.split(' ')[0]) + ', נתראה ב' + dayLabel(st.d) + ' בשעה ' + st.time + '.</p>' +
          '<div class="bk-ticket"><b>' + st.t.name + '</b><span>' + dayLabel(st.d) + ' · ' + st.time + ' · ' + st.t.dur + ' דקות</span><span>' + (LIV.address || '') + '</span></div>' +
          '<div class="bk-actions"><button class="btn btn-dark" type="button" data-ics>הוספה ליומן <span class="arr">←</span></button><button class="bk-back" type="button" data-again>לקבוע תור נוסף</button></div>' +
          '<p class="bk-fine">אתר קונספט: התור לא נשלח לקליניקה ולא נשמר.</p></div>';
      }
      body.innerHTML = h; side();
      if (G) {
        G.fromTo(body.children.length === 1 ? body.firstElementChild.children : body.children, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .06, ease: 'power3.out', clearProps: 'transform,opacity' });
        if (step === 0) G.from($$('.bk-t', body), { scale: .92, opacity: 0, duration: .5, stagger: .05, ease: 'back.out(1.6)', clearProps: 'all' });
        if (step === 3) { G.fromTo('.bk-check path', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .7, delay: .35, ease: 'power2.out' }); G.from('.bk-check', { scale: 0, rotate: -40, duration: .7, ease: 'back.out(1.8)' }); G.from('.bk-ticket', { y: 40, rotate: -3, opacity: 0, duration: .8, delay: .5, ease: 'back.out(1.5)' }); }
      }
      if (focus) { var hh = $('.bk-h', body); if (hh) hh.focus({ preventScroll: true }); var top = root.getBoundingClientRect().top; if (top < 0 || top > innerHeight * .6) scrollTo({ top: scrollY + top - 110, behavior: reduce ? 'auto' : 'smooth' }); }
    }

    function times() {
      var box = $('.bk-times', body); $('#bk-sub', body).textContent = 'שעות פנויות ב' + dayLabel(st.d);
      box.innerHTML = slotsFor(st.d).map(function (o) { return '<button class="bk-time" type="button" data-time="' + o.s + '"' + (o.taken ? ' disabled aria-label="' + o.s + ', תפוס"' : '') + ' aria-pressed="false">' + o.s + '</button>'; }).join('');
      if (G) G.from(box.children, { y: 16, opacity: 0, scale: .9, duration: .4, stagger: .025, ease: 'back.out(1.7)', clearProps: 'all' });
    }

    root.addEventListener('change', function (e) {
      if (e.target.name !== 'bk-t') return;
      st.t = data.filter(function (x) { return x.slug === e.target.value; })[0]; $('[data-next]', body).disabled = false; side();
    });
    root.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-next')) { step++; render(true); }
      else if (t.hasAttribute('data-prev')) { step--; render(true); }
      else if (t.dataset.day) { st.d = days[+t.dataset.day]; st.time = null; $$('.bk-day', body).forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); }); times(); $('[data-next]', body).disabled = true; side(); }
      else if (t.dataset.time) { st.time = t.dataset.time; $$('.bk-time', body).forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); }); $('[data-next]', body).disabled = false; side(); if (G) G.fromTo(t, { scale: .9 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.4)' }); }
      else if (t.hasAttribute('data-again')) { st = { t: null, d: null, time: null, name: '', phone: '' }; step = 0; render(true); }
      else if (t.hasAttribute('data-ics')) ics();
    });
    root.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, bad = null;
      $$('.b-err', f).forEach(function (x) { x.remove(); });
      [f.name, f.phone, f.consent].forEach(function (input, i) {
        input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby');
        var msg = input.type === 'checkbox' ? (input.checked ? '' : 'צריך לאשר את מדיניות הפרטיות כדי לקבוע תור') : !input.value.trim() ? 'שדה חובה' : input.type === 'tel' && input.value.replace(/\D/g, '').length < 9 ? 'מספר טלפון לא תקין' : '';
        if (!msg) return;
        var s = document.createElement('span'); s.className = 'b-err'; s.id = 'bk-err-' + i; s.setAttribute('role', 'alert'); s.textContent = msg;
        input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', s.id); input.closest('label').appendChild(s); if (!bad) bad = input;
      });
      if (bad) { bad.focus(); return; }
      if (f.website.value) { step = 3; st.name = ' '; render(true); return; }
      st.name = f.name.value.trim(); st.phone = f.phone.value.trim(); step = 3; render(true);
    });

    function ics() {
      var p = st.time.split(':'), a = new Date(st.d); a.setHours(+p[0], +p[1]);
      var b = new Date(a.getTime() + st.t.dur * 6e4), z = function (n) { return (n < 10 ? '0' : '') + n; };
      var f = function (x) { return x.getFullYear() + z(x.getMonth() + 1) + z(x.getDate()) + 'T' + z(x.getHours()) + z(x.getMinutes()) + '00'; };
      var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Liv//Booking//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@liv', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(a), 'DTEND:' + f(b), 'SUMMARY:Liv · ' + st.t.name, 'LOCATION:' + (LIV.address || ''), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var url = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })), l = document.createElement('a');
      l.href = url; l.download = 'liv.ics'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    }

    if (st.t) step = 1;
    render(false);
  });

  /* ================= חלון הצעה: פעם אחת בביקור ================= */
  (function () {
    var seen = false; try { seen = sessionStorage.getItem('liv-popup'); } catch (e) { seen = true; }
    if (seen || /book\.html|thank-you|privacy|terms|cookies|accessibility|404/.test(location.pathname)) return;
    var pop, opener, shown = false, timer = setTimeout(show, 16000);
    function onScroll() { if (scrollY > (document.documentElement.scrollHeight - innerHeight) * .45) show(); }
    addEventListener('scroll', onScroll, { passive: true });
    function show() {
      if (shown) return; shown = true; clearTimeout(timer); removeEventListener('scroll', onScroll);
      var bk = $('[data-booking]'); if (bk) { var r = bk.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) return; }
      if ($('.b-menu:not([hidden])') || $('.b-a11y__panel:not([hidden])')) return;
      try { sessionStorage.setItem('liv-popup', '1'); } catch (e) {}
      pop = document.createElement('div'); pop.className = 'lv-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-labelledby', 'lv-pop-h');
      pop.innerHTML = '<div class="lv-pop__back" data-x></div><div class="lv-pop__box"><button class="lv-pop__x" type="button" data-x aria-label="סגירה">✕</button><div class="lv-pop__art ph"><img src="img/serum.webp" alt="" width="700" height="933"></div><div class="lv-pop__copy"><p class="eyebrow"><i></i>ייעוץ ראשון</p><h2 id="lv-pop-h">45 דקות, <em>רק עלייך</em></h2><p>שיחה, בדיקת עור וצילום, עם רופאת עור. ' + '₪250' + ' שמתקזזים מהטיפול הראשון.</p><div class="lv-pop__row"><a class="btn btn-dark" href="book.html?t=consult">לקביעת ייעוץ <span class="arr">←</span></a><button class="lv-pop__later" type="button" data-x>לא עכשיו</button></div></div></div>';
      document.body.appendChild(pop); opener = document.activeElement;
      var main = $('main'); if (main) main.inert = true; document.body.style.overflow = 'hidden';
      $('.btn', pop).focus();
      if (G) { G.from('.lv-pop__back', { opacity: 0, duration: .4 }); G.from('.lv-pop__box', { y: 80, opacity: 0, scale: .94, duration: .7, ease: 'back.out(1.5)' }); G.from('.lv-pop__art img', { scale: 1.3, duration: 1.4, ease: 'power3.out' }); G.from('.lv-pop__copy > *', { y: 22, opacity: 0, duration: .5, stagger: .07, delay: .25 }); }
      pop.addEventListener('click', function (e) { if (e.target.closest('[data-x]')) close(); });
      pop.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { close(); return; }
        if (e.key !== 'Tab') return;
        var f = $$('a[href], button', pop); if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      });
    }
    function close() {
      var main = $('main'); if (main) main.inert = false; document.body.style.overflow = '';
      var done = function () { pop.remove(); if (opener && opener.focus) opener.focus(); };
      if (G) G.to('.lv-pop__box', { y: 40, opacity: 0, duration: .3, ease: 'power2.in', onComplete: done }), G.to('.lv-pop__back', { opacity: 0, duration: .3 }); else done();
    }
  })();
})();
