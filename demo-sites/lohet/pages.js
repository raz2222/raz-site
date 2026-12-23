/* העמודים הפנימיים של לוהט: פתוח עכשיו, טפסים שלא שולחים כלום, כרטיס המועדון ומחשבון האירועים. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---- פתוח עכשיו, לפי שעון ישראל. ראשון עד חמישי 12:00 עד 02:00, שישי ושבת 13:00 עד 03:00 ---- */
  var chip = $('[data-open]');
  if (chip) {
    try {
      var now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jerusalem' }));
      var d = now.getDay(), h = now.getHours() + now.getMinutes() / 60, late = function (x) { return x >= 5; };
      var opens = late(d) ? 13 : 12, closes = late(d) ? '03:00' : '02:00', y = (d + 6) % 7;
      var tail = h < (late(y) ? 3 : 2);
      if (tail) chip.textContent = 'פתוח עכשיו · עד ' + (late(y) ? '03:00' : '02:00');
      else if (h >= opens) chip.textContent = 'פתוח עכשיו · עד ' + closes;
      else { chip.textContent = 'סגור עכשיו · נפתח ב-' + opens + ':00'; chip.classList.add('off'); }
    } catch (e) { /* נשאר הטקסט הקבוע */ }
  }

  /* ---- טפסים: בודקים, מציגים אישור, ולא שולחים שום דבר לשום מקום ---- */
  $$('[data-demo-form]').forEach(function (form, n) {
    var done = form.parentNode.querySelector('[data-done]');
    function check() {
      var bad = null;
      $$('input,select', form).forEach(function (f, i) {
        var id = 'lo-e' + n + '-' + i, old = document.getElementById(id);
        var digits = f.value.replace(/\D/g, '');
        var ok = f.value.trim() !== '' && (f.type !== 'tel' || (digits.length >= 9 && digits.length <= 12));
        if (old) old.remove();
        f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby');
        if (ok) return;
        var m = document.createElement('span'); m.className = 'b-err'; m.id = id;
        m.textContent = f.type === 'tel' && f.value.trim() ? 'מספר הטלפון לא נראה תקין' : 'חסר כאן פרט';
        f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', id);
        f.parentNode.appendChild(m);
        if (!bad) bad = f;
      });
      return bad;
    }
    function send() {
      var bad = check();
      if (bad) { bad.focus(); return; }
      var first = form.elements.first;
      if (first && $('[data-club-name]')) $('[data-club-name]').textContent = first.value.trim();
      form.reset(); form.hidden = true;
      if (done) { done.hidden = false; done.focus(); }
    }
    $('[data-send]', form).addEventListener('click', send);
    form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); send(); } });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
  });

  /* ---- כרטיס המועדון: כל לחיצה היא חותמת, העשירית היא בורגר עלינו ---- */
  var club = $('[data-club]');
  if (club) {
    var dots = $$('.lo-stamp__dots li', club), msg = $('[data-club-msg]', club), btn = $('[data-club-eat]', club), count = 0;
    btn.addEventListener('click', function () {
      if (count >= 10) { count = 0; dots.forEach(function (x) { x.classList.remove('on'); }); btn.textContent = 'אכלתי עוד בורגר'; msg.textContent = 'כרטיס חדש. עוד 9 בורגרים, והעשירי עלינו.'; return; }
      dots[count].classList.add('on'); count++;
      if (count === 10) { msg.textContent = 'זהו. הבורגר הזה עלינו.'; btn.textContent = 'כרטיס חדש'; }
      else msg.textContent = count === 9 ? 'הבורגר הבא עלינו.' : count === 8 ? 'עוד בורגר אחד, והעשירי עלינו.' : 'עוד ' + (9 - count) + ' בורגרים, והעשירי עלינו.';
    });
  }

  /* ---- מחשבון האירועים ---- */
  var calc = $('[data-calc]');
  if (calc) {
    var range = $('input[type=range]', calc);
    var draw = function () {
      var per = Number(($('input[name=pack]:checked', calc) || {}).value || 0), ppl = Number(range.value);
      $('[data-calc-people]', calc).textContent = ppl;
      $('[data-calc-total]', calc).textContent = '₪' + (per * ppl).toLocaleString('en-US');
    };
    calc.addEventListener('input', draw); calc.addEventListener('change', draw); draw();
  }
})();
