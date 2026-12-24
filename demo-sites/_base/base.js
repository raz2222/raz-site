/* Site baseline · shared behaviour for every demo site. Source: demo-sites/_base/base.js.
   build.py copies it into each site folder; edit it here, never the copy.
   Writes one localStorage key, "<site>-a11y", and only once a visitor changes a setting. */
(function () {
  var root = document.documentElement, site = root.dataset.site || 'site', KEY = site + '-a11y';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, attrs, html) { var n = document.createElement(tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (html) n.innerHTML = html; return n; };

  /* ---------- accessibility menu ---------- */
  var DEF = { size: 0, contrast: false, links: false, motion: false, font: false }, prefs = Object.assign({}, DEF);
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  function apply() {
    ['contrast', 'links', 'motion', 'font'].forEach(function (k) { root.classList.toggle('a11y-' + k, !!prefs[k]); });
    document.body.style.zoom = prefs.size ? String(1 + prefs.size * 0.1) : '';
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  function save() {
    var changed = Object.keys(DEF).some(function (k) { return prefs[k] !== DEF[k]; });
    try { if (changed) localStorage.setItem(KEY, JSON.stringify(prefs)); else localStorage.removeItem(KEY); } catch (e) {}
  }
  apply();

  var wrap = el('div', { 'class': 'b-a11y' });
  var btn = el('button', { type: 'button', 'class': 'b-a11y__btn', 'aria-label': 'תפריט נגישות', 'aria-expanded': 'false', 'aria-controls': 'b-a11y-panel' },
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="4.2" r="2.2"/><path d="M4 8.2c0-.6.5-1 1.1-.9 2.2.5 4.5.8 6.9.8s4.700-.3 6.900-.8c.6-.1 1.100.3 1.100.9 0 .5-.3.9-.8 1-1.500.4-3 .7-4.600.9v3.200l1.900 6.300c.2.6-.2 1.200-.8 1.300-.5.1-1-.2-1.200-.7L12 14.600l-1.500 5.600c-.2.5-.7.8-1.200.7-.6-.1-1-.7-.8-1.300l1.900-6.300v-3.200c-1.600-.2-3.100-.5-4.600-.9-.5-.1-.8-.5-.8-1z"/></svg>');
  var panel = el('div', { id: 'b-a11y-panel', 'class': 'b-a11y__panel', role: 'dialog', 'aria-label': 'תפריט נגישות', hidden: '' },
    '<h2>נגישות</h2>' +
    '<div class="b-a11y__row"><button type="button" data-a="up">הגדלת טקסט</button><button type="button" data-a="down">הקטנת טקסט</button></div>' +
    '<button type="button" data-t="contrast" aria-pressed="false">ניגודיות גבוהה</button>' +
    '<button type="button" data-t="links" aria-pressed="false">הדגשת קישורים</button>' +
    '<button type="button" data-t="motion" aria-pressed="false">עצירת אנימציות</button>' +
    '<button type="button" data-t="font" aria-pressed="false">גופן קריא</button>' +
    '<button type="button" data-a="reset">איפוס</button>' +
    '<a href="accessibility.html">הצהרת נגישות</a>');
  wrap.appendChild(panel); wrap.appendChild(btn); document.body.appendChild(wrap);
  function sync() { panel.querySelectorAll('[data-t]').forEach(function (b) { b.setAttribute('aria-pressed', String(!!prefs[b.dataset.t])); }); }
  function openA(on) { panel.hidden = !on; btn.setAttribute('aria-expanded', String(on)); if (on) panel.querySelector('button').focus(); }
  sync();
  btn.addEventListener('click', function () { openA(panel.hidden); });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var motionBefore = prefs.motion;
    if (b.dataset.t) prefs[b.dataset.t] = !prefs[b.dataset.t];
    else if (b.dataset.a === 'up') prefs.size = Math.min(3, prefs.size + 1);
    else if (b.dataset.a === 'down') prefs.size = Math.max(0, prefs.size - 1);
    else if (b.dataset.a === 'reset') prefs = Object.assign({}, DEF);
    save(); apply(); sync();
    /* scripted motion reads the setting once, at load */
    if (prefs.motion !== motionBefore && window.gsap) location.reload();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { openA(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!panel.hidden && !wrap.contains(e.target)) openA(false); });

  /* ---------- mobile menu ---------- */
  var header = $('header.nav'), nav = header && $('nav', header);
  if (header && nav) {
    var host = $(root.dataset.menuHost || 'header.nav');
    var mb = el('button', { type: 'button', 'class': 'b-menu-btn', 'aria-label': 'פתיחת התפריט', 'aria-expanded': 'false', 'aria-controls': 'b-menu' },
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>');
    host.appendChild(mb);
    var logo = $('.logo', header), cta = $('.btn', header) || $('a.po', header);
    var links = [].slice.call(nav.querySelectorAll('a')).filter(function (a) { return a !== cta; })
      .map(function (a) { return '<li><a href="' + a.getAttribute('href') + '">' + a.textContent + '</a></li>'; }).join('');
    var menu = el('div', { id: 'b-menu', 'class': 'b-menu', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'תפריט', hidden: '' },
      '<div class="b-menu__top"><span>' + (logo ? logo.textContent : '') + '</span><button type="button" class="b-menu__close" aria-label="סגירת התפריט">✕</button></div>' +
      '<ul class="b-menu__links">' + links + '</ul>' +
      (cta ? '<a class="b-menu__cta" href="' + cta.getAttribute('href') + '">' + cta.textContent.replace('←', '').trim() + '</a>' : '') +
      '<ul class="b-menu__legal"><li><a href="privacy.html">מדיניות פרטיות</a></li><li><a href="terms.html">תנאי שימוש</a></li><li><a href="cookies.html">מדיניות עוגיות</a></li><li><a href="accessibility.html">הצהרת נגישות</a></li></ul>');
    document.body.appendChild(menu);
    var main = $('main');
    function openM(on) {
      menu.hidden = !on; mb.setAttribute('aria-expanded', String(on));
      document.body.style.overflow = on ? 'hidden' : '';
      if (main) main.inert = on;
      if (on) $('.b-menu__close', menu).focus(); else mb.focus();
    }
    mb.addEventListener('click', function () { openM(true); });
    menu.addEventListener('click', function (e) { if (e.target.closest('.b-menu__close') || e.target.closest('a')) openM(false); });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') return openM(false);
      if (e.key !== 'Tab') return;
      var f = menu.querySelectorAll('a,button'), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- lead form: validation, consent, honeypot ---------- */
  document.querySelectorAll('form[data-lead]').forEach(function (form, n) {
    function setErr(input, msg, i) {
      var id = 'b-err-' + n + '-' + i, old = document.getElementById(id);
      if (old) old.remove();
      if (!msg) { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); return; }
      var e = el('span', { id: id, 'class': 'b-err', role: 'alert' }); e.textContent = msg;
      input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id);
      (input.closest('label') || input).insertAdjacentElement(input.type === 'checkbox' ? 'afterend' : 'beforeend', e);
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var hp = form.querySelector('[name="website"]'), bad = null;
      /* a filled honeypot is treated as a success: a bot told it failed tries again */
      if (hp && hp.value) { location.href = form.dataset.next; return; }
      [].forEach.call(form.querySelectorAll('[required]'), function (input, i) {
        var msg = '';
        if (input.type === 'checkbox') { if (!input.checked) msg = 'צריך לאשר את מדיניות הפרטיות כדי לשלוח את הטופס'; }
        else if (!input.value.trim()) msg = 'שדה חובה';
        else if (input.type === 'tel' && input.value.replace(/\D/g, '').length < 9) msg = 'מספר טלפון לא תקין';
        setErr(input, msg, i);
        if (msg && !bad) bad = input;
      });
      if (bad) { bad.focus(); return; }
      /* demo: nothing is sent or stored. A real site writes the lead here, then redirects. */
      location.href = form.dataset.next;
    });
  });
})();

/* Review notes: a page opened with #notes (or ?notes) loads notes.js, and keeps loading it on
   the next pages until "יציאה". A normal visit never fetches the file. See notes.js. */
(function () {
  var site = document.documentElement.dataset.site || 'site', K = site + '-notes-on', on = false;
  try {
    if (/(^|[#?&])notes\b/.test(location.hash + location.search)) localStorage.setItem(K, '1');
    on = localStorage.getItem(K) === '1';
  } catch (e) {}
  if (!on) return;
  var s = document.createElement('script'); s.src = 'notes.js'; document.body.appendChild(s);
})();
