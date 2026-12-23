/* לוהט · הזמנה להדגמה. סל, פרטים, תשלום, מעקב משלוח וקבלה מודפסת.
   שום דבר לא נשלח ולא נשמר: המצב חי בזיכרון העמוד בלבד, בלי localStorage ובלי בקשות רשת.
   אין שדות לכרטיס אשראי: התשלום מוצג על כרטיס דוגמה קבוע. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var FEE = 12, MIN = 70;
  var STAGES = {
    delivery: [['ההזמנה התקבלה', 'המטבח ראה אותה'], ['על הפלנצ׳ה', 'מועכים וצורבים'], ['יצאה לדרך', 'השליח אצלכם עוד מעט'], ['הגיעה', 'בתיאבון']],
    pickup: [['ההזמנה התקבלה', 'המטבח ראה אותה'], ['על הפלנצ׳ה', 'מועכים וצורבים'], ['נארזת', 'עוד רגע מוכנה'], ['מחכה בדלפק', 'בואו לקחת']]
  };

  /* ---- איורים: מצוירים כאן, לא תמונות ולא ספרייה ---- */
  var G = '<g stroke="#12220F" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">';
  var IC = {
    burger: '<svg viewBox="0 0 64 64">' + G + '<path d="M9 28c0-11 10-18 23-18s23 7 23 18z" fill="#E9A54B"/><path d="M7 29h50l-5 7-6-3-7 5-7-5-7 5-7-5-6 3z" fill="#FFC93C"/><rect x="8" y="37" width="48" height="8" rx="4" fill="#5B3320"/><path d="M8 47c4 3 6-2 10 0s6 3 10 0 6-2 10 0 6 3 10 0 5-1 8 0" fill="none" stroke="#3F9B3A" stroke-width="4"/><path d="M10 50h44v1a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7z" fill="#E9A54B"/></g></svg>',
    fries: '<svg viewBox="0 0 64 64">' + G + '<rect x="16" y="12" width="7" height="26" rx="2" fill="#FFCB45" transform="rotate(-8 19 25)"/><rect x="24" y="6" width="7" height="30" rx="2" fill="#FFCB45"/><rect x="33" y="9" width="7" height="28" rx="2" fill="#FFCB45" transform="rotate(5 36 23)"/><rect x="41" y="14" width="7" height="24" rx="2" fill="#FFCB45" transform="rotate(12 44 26)"/><path d="M12 28c7 5 33 5 40 0l-5 30H17z" fill="#F0503C"/><path d="M26 42h12" stroke="#F8F5EC"/></g></svg>',
    rings: '<svg viewBox="0 0 64 64"><g fill="none"><circle cx="24" cy="24" r="11" stroke="#12220F" stroke-width="13"/><circle cx="24" cy="24" r="11" stroke="#E9A54B" stroke-width="7"/><circle cx="42" cy="34" r="11" stroke="#12220F" stroke-width="13"/><circle cx="42" cy="34" r="11" stroke="#F1B863" stroke-width="7"/><circle cx="25" cy="45" r="9" stroke="#12220F" stroke-width="12"/><circle cx="25" cy="45" r="9" stroke="#E9A54B" stroke-width="6"/></g></svg>',
    shake: '<svg viewBox="0 0 64 64">' + G + '<path d="M40 4l-6 16" stroke="#F0503C" stroke-width="4"/><path d="M18 24c-3-8 5-13 14-13s17 5 14 13z" fill="#fff"/><circle cx="24" cy="12" r="4" fill="#F0503C"/><path d="M17 24h30l-4 32a4 4 0 0 1-4 3H25a4 4 0 0 1-4-3z" fill="#FBE9C6"/><path d="M19 36h26" stroke="#F2B8E6" stroke-width="5"/></g></svg>',
    lemonade: '<svg viewBox="0 0 64 64">' + G + '<path d="M38 4l-5 20" stroke="#3F9B3A" stroke-width="4"/><path d="M16 16h32l-4 40a4 4 0 0 1-4 3H24a4 4 0 0 1-4-3z" fill="#FFF3A6"/><path d="M18 28h28" /><circle cx="48" cy="17" r="9" fill="#FFE14D"/><path d="M48 9v16M40 17h16" stroke-width="2"/><rect x="24" y="34" width="7" height="7" rx="1.5" fill="#fff"/><rect x="33" y="43" width="7" height="7" rx="1.5" fill="#fff"/></g></svg>',
    bag: '<svg viewBox="0 0 64 64">' + G + '<path d="M14 20h36l4 38H10z" fill="#E7C08A"/><path d="M14 20l6-10h24l6 10" fill="#D2A66C"/><path d="M25 20v-4a7 7 0 0 1 14 0v4" fill="none"/><path d="M32 33c4 5 5 9 2 12-3 2-7 1-8-3-1-3 1-5 2-6 0 2 1 3 2 3 1-2 1-4 2-6z" fill="#F0503C" stroke-width="2.5"/></g></svg>',
    bell: '<svg viewBox="0 0 64 64">' + G + '<rect x="16" y="10" width="32" height="44" rx="4" fill="#fff"/><path d="M23 22h18M23 31h18M23 40h10"/><circle cx="46" cy="46" r="11" fill="#D1FE17"/><path d="M41 46l4 4 7-8"/></g></svg>',
    grill: '<svg viewBox="0 0 64 64">' + G + '<path d="M32 6c9 10 14 17 9 27-3 5-9 7-15 4-7-4-7-12-3-17 1 4 3 6 6 6 2-6 1-12 3-20z" fill="#F0503C"/><path d="M32 22c3 4 5 7 3 11-2 3-6 3-8 0-1-3 0-5 2-6 0 1 1 2 2 2z" fill="#FFCB45" stroke-width="2"/><rect x="8" y="44" width="48" height="8" rx="4" fill="#5B3320"/><path d="M14 52v6M50 52v6"/></g></svg>',
    house: '<svg viewBox="0 0 64 64">' + G + '<path d="M12 30v26h40V30" fill="#fff"/><path d="M6 32L32 8l26 24" fill="#F2B8E6"/><rect x="27" y="38" width="10" height="18" fill="#D1FE17"/><path d="M44 14v-6h6v12"/></g></svg>',
    shop: '<svg viewBox="0 0 64 64">' + G + '<rect x="10" y="26" width="44" height="30" fill="#fff"/><path d="M6 26l6-16h40l6 16c0 4-3 6-6.5 6s-6.500-2-6.500-6c0 4-3 6-6.500 6S32 30 32 26c0 4-3 6-6.500 6S19 30 19 26c0 4-3 6-6.500 6S6 30 6 26z" fill="#D1FE17"/><rect x="18" y="40" width="28" height="10" fill="#F2B8E6"/></g></svg>',
    scooter: '<svg viewBox="0 -16 132 98">' + G +
      '<g class="puff" stroke-width="2.5" fill="#fff"><circle cx="118" cy="58" r="4"/><circle cx="124" cy="50" r="3"/></g>' +
      '<path d="M98 30v12" />' +
      '<rect x="70" y="-12" width="56" height="44" rx="7" fill="#D1FE17"/>' +
      '<rect x="75" y="-3" width="46" height="26" rx="13" fill="#F8F5EC" stroke-width="2.5"/>' +
      '<text x="98" y="18" text-anchor="middle" direction="rtl" stroke="none" fill="#12220F" font-family="Karantina, sans-serif" font-weight="700" font-size="25">לוהט.</text>' +
      '<path d="M60 58c0-10 6-16 16-16h30c5 0 8 4 8 10v6z" fill="#F2B8E6"/>' +
      '<rect x="58" y="35" width="34" height="8" rx="4" fill="#12220F"/>' +
      '<path d="M36 22l-8 38h34" fill="none" stroke-width="6" stroke="#12220F"/><path d="M36 22l-8 38h34" fill="none" stroke-width="2" stroke="#F2B8E6"/>' +
      '<path d="M28 20l14 3" stroke-width="5"/>' +
      '<path d="M72 36l-18 8-3 14" fill="none" stroke-width="8" stroke="#12220F"/>' +
      '<path d="M62 36l-6-20c-1-5 2-8 6-8h2c4 0 6 3 7 8l3 20z" fill="#F8F5EC"/>' +
      '<path d="M60 16l-18 8" stroke-width="7" stroke="#12220F"/><path d="M60 16l-18 8" stroke-width="2.500" stroke="#F8F5EC"/>' +
      '<circle cx="60" cy="-2" r="10" fill="#F2B8E6"/><path d="M50 -1h9v5h-8z" fill="#12220F"/>' +
      '<g class="wh"><circle cx="26" cy="64" r="12" fill="#F8F5EC"/><path d="M26 54v20M16 64h20" stroke-width="2.5"/></g>' +
      '<g class="wh"><circle cx="94" cy="64" r="12" fill="#F8F5EC"/><path d="M94 54v20M84 64h20" stroke-width="2.5"/></g>' +
      '</g></svg>'
  };
  var STOPS = { delivery: ['bell', 'grill', 'scooter', 'house'], pickup: ['bell', 'grill', 'bag', 'shop'] };
  function thumb(l) { return l.img ? '<img src="' + l.img + '" alt="">' : (IC[l.icon] || IC.burger); }
  var pos = 12.5, lines = [], mode = 'delivery', placed = null, timers = [], opener = null, customer = {};

  var od = $('#od'), cart = $('#cart'), tray = $('#tray'), trayItems = $('#tray-items'), toast = $('#toast'), main = $('main'), tt;
  var titles = { cart: 'ההזמנה שלי', details: 'לאן ולמי', pay: 'תשלום', track: 'ההזמנה בדרך' };
  var order = ['cart', 'details', 'pay', 'track'];

  function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 2600); }
  function qty() { return lines.reduce(function (a, l) { return a + l.qty; }, 0); }
  function sub() { return lines.reduce(function (a, l) { return a + l.qty * l.price; }, 0); }
  function fee() { return mode === 'delivery' ? FEE : 0; }
  function total() { return sub() + fee(); }
  function nis(n) { return '₪' + n; }

  /* המגש הצף: כל מה שנוסף מופיע בו כאיור, ולידו הכפתור שפותח את ההזמנה */
  function pill() {
    /* הכפתור תמיד שם: סל ריק מוביל לתפריט, סל מלא לתשלום. במחשב הוא מוסתר כל עוד הסל ריק (CSS) */
    tray.hidden = cart.hidden = false;
    tray.classList.toggle('is-empty', !placed && qty() === 0);
    if (placed) { trayItems.innerHTML = ''; cart.textContent = 'ההזמנה שלי · מעקב'; return; }
    cart.textContent = qty() ? 'לתשלום · ' + qty() + ' · ' + nis(sub()) : 'להתחיל הזמנה';
    trayItems.innerHTML = lines.map(function (l) { return '<span class="ti">' + thumb(l) + (l.qty > 1 ? '<b>' + l.qty + '</b>' : '') + '</span>'; }).join('');
  }

  function add(item, from) {
    if (placed) { say('יש הזמנה בדרך. אפשר להתחיל חדשה מהמעקב'); return null; }
    var l = lines.filter(function (x) { return x.name === item.name; })[0];
    if (l) l.qty++; else { l = { name: item.name, price: item.price, icon: item.icon, img: item.img, qty: 1 }; lines.push(l); }
    pill(); say(item.name + ' בפנים');
    if (from) fly(l, from);
    return l;
  }

  window.lohetAdd = add; /* builder.js מוסיף דרכו בורגר שהורכב */

  /* הפריט קופץ למרכז המסך ואז עף למקום שלו במגש */
  function fly(l, from) {
    var slot = trayItems.children[lines.indexOf(l)];
    if (!window.gsap || reduce || !slot) return;
    var r = from.getBoundingClientRect(), el = document.createElement('div');
    el.className = 'pop'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = thumb(l) + '<b>' + l.name + '</b>';
    document.body.appendChild(el);
    var fresh = l.qty === 1; if (fresh) gsap.set(slot, { scale: 0 });
    gsap.timeline({ onComplete: function () { el.remove(); } })
      .fromTo(el, { x: r.left + r.width / 2, y: r.top, xPercent: -50, yPercent: -50, scale: .1, rotate: -30 },
        { x: innerWidth / 2, y: innerHeight * .42, scale: 1, rotate: 6, duration: .5, ease: 'back.out(2)' })
      .to(el, { rotate: -4, duration: .3, ease: 'sine.inOut' })
      .to(el, { x: function () { var t = slot.getBoundingClientRect(); return t.left + t.width / 2; }, y: function () { var t = slot.getBoundingClientRect(); return t.top + t.height / 2; }, scale: .22, rotate: 0, duration: .45, ease: 'power2.in' })
      .add(function () { if (slot.isConnected) gsap.fromTo(slot, { scale: fresh ? 0 : 1.5 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.45)' }); });
  }

  function sumHtml() {
    return '<div><dt>סכום ביניים</dt><dd>' + nis(sub()) + '</dd></div>' +
      '<div><dt>' + (mode === 'delivery' ? 'משלוח' : 'איסוף עצמי') + '</dt><dd>' + (fee() ? nis(fee()) : 'חינם') + '</dd></div>' +
      '<div class="t"><dt>סך הכול</dt><dd>' + nis(total()) + '</dd></div>';
  }

  var shown = 0;
  function count(sel) {
    var el = $(sel + ' .t dd'), to = total(); if (!el) return;
    if (!window.gsap || reduce || shown === to) { shown = to; return; }
    var o = { v: shown }; shown = to;
    gsap.to(o, { v: to, duration: .5, ease: 'power2.out', onUpdate: function () { el.textContent = nis(Math.round(o.v)); } });
    gsap.fromTo(el, { scale: 1.25 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.5)' });
  }

  function renderCart() {
    var ul = $('#od-lines'); ul.innerHTML = '';
    lines.forEach(function (l, i) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="th" aria-hidden="true">' + thumb(l) + '</span><span class="n">' + l.name + '</span>' +
        '<span class="q"><button type="button" data-i="' + i + '" data-d="-1" aria-label="פחות ' + l.name + '">−</button><b aria-label="כמות">' + l.qty + '</b><button type="button" data-i="' + i + '" data-d="1" aria-label="עוד ' + l.name + '">+</button></span>' +
        '<span class="p">' + nis(l.qty * l.price) + '</span>';
      ul.appendChild(li);
    });
    $('#od-empty').hidden = lines.length > 0;
    var more = SIDES.filter(function (s) { return !lines.some(function (l) { return l.name === s.name; }); });
    $('#od-more').hidden = !more.length || !lines.length;
    $('#od-more-list').innerHTML = more.map(function (s) { return '<button type="button" data-side="' + SIDES.indexOf(s) + '"><span aria-hidden="true">' + IC[s.icon] + '</span>' + s.name + ' · ' + nis(s.price) + '</button>'; }).join('');
    $$('.od-mode button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === mode)); });
    $('#od-sum').innerHTML = sumHtml();
    var short = mode === 'delivery' && sub() < MIN, none = lines.length === 0;
    $('#od-min').textContent = none ? '' : short ? 'מינימום למשלוח ' + nis(MIN) + ' · חסרים ' + nis(MIN - sub()) : '';
    $('#od-to-details').disabled = none || short;
    pill(); count('#od-sum');
  }

  function go(step) {
    $$('.od-step').forEach(function (s) { s.hidden = s.dataset.step !== step; });
    $('#od-title').textContent = step === 'track' && placed && placed.mode === 'pickup' ? 'ההזמנה בהכנה' : titles[step];
    $$('.od-prog li').forEach(function (li, i) { li.classList.toggle('on', i <= order.indexOf(step)); });
    od.classList.toggle('wide', step === 'track');
    if (step === 'cart') renderCart();
    if (step === 'details') { $('#od-addr').hidden = mode !== 'delivery'; $('[name=address]').required = mode === 'delivery'; }
    if (step === 'pay') { $('#od-sum-pay').innerHTML = sumHtml(); var b = $('#od-pay'); b.disabled = false; b.textContent = 'לשלם ' + nis(total()) + ' · הדמיה'; }
    if (window.gsap && !reduce) {
      var kids = $$('.od-step[data-step="' + step + '"] > *, #od-form > *, #od-lines > li').filter(function (n) { return n.offsetParent !== null && n.id !== 'od-form' && n.id !== 'od-lines' && !n.classList.contains('rc'); });
      gsap.fromTo(kids, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .05, ease: 'back.out(1.7)', clearProps: 'transform,opacity', overwrite: true });
      if (step === 'pay') gsap.fromTo('.od-card', { rotateX: -80, y: -50, opacity: 0, transformPerspective: 700 }, { rotateX: 0, y: 0, opacity: 1, duration: .8, ease: 'back.out(1.5)', overwrite: true });
    }
    var f = $('.od-step:not([hidden]) input, .od-step:not([hidden]) .btn:not([disabled]), .od-x');
    if (f && !od.hidden) f.focus();
    $('.od-box').scrollTop = 0;
  }

  function open(step) {
    opener = document.activeElement;
    od.hidden = false; document.body.style.overflow = 'hidden'; if (main) main.inert = true;
    go(placed ? 'track' : step || 'cart');
    if (window.gsap && !reduce) gsap.fromTo('.od-box', { y: 60, opacity: 0, rotate: -1.5 }, { y: 0, opacity: 1, rotate: 0, duration: .5, ease: 'back.out(1.6)' });
  }
  function close() {
    od.hidden = true; document.body.style.overflow = ''; if (main) main.inert = false;
    if (opener && opener.focus) opener.focus();
  }

  /* ---- הוספה לסל ---- */
  var SIDES = [];
  $$('.add').forEach(function (b) {
    var card = b.closest('.item, li'), pic = card && $('.pic img', card), ico = card && $('.sico', card);
    var item = { name: b.dataset.name, price: Number(b.dataset.price), icon: b.dataset.icon || 'burger', img: pic ? pic.getAttribute('src') : '' };
    if (ico) { ico.innerHTML = IC[item.icon]; SIDES.push(item); }
    b.setAttribute('aria-label', 'הוסיפו ' + item.name);
    b.addEventListener('click', function () { add(item, ico || pic || b); });
  });
  cart.addEventListener('click', function () {
    if (placed || qty()) { open('cart'); return; }
    var m = document.getElementById('menu');
    if (m) m.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
  pill();
  $$('.half').forEach(function (h) { h.addEventListener('click', function () { if (!placed) mode = h.dataset.mode; open('cart'); }); });

  /* ---- בתוך החלון ---- */
  od.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('[data-close]')) { close(); return; }
    var q = t.closest('.q button');
    if (q) {
      var l = lines[+q.dataset.i]; l.qty += +q.dataset.d;
      if (l.qty <= 0) lines.splice(+q.dataset.i, 1);
      renderCart();
      var again = $('.q button[data-i="' + q.dataset.i + '"][data-d="' + q.dataset.d + '"]');
      (again || $('.od-x')).focus();
      return;
    }
    var sd = t.closest('[data-side]');
    if (sd) {
      var nl = add(SIDES[+sd.dataset.side]); renderCart();
      var row = $('#od-lines').children[lines.indexOf(nl)];
      if (row) { if (window.gsap && !reduce) gsap.from(row, { scale: .6, opacity: 0, rotate: -3, duration: .55, ease: 'back.out(2.2)' }); $('button', row).focus(); }
      return;
    }
    var m = t.closest('.od-mode button'); if (m) { mode = m.dataset.mode; renderCart(); return; }
    var g = t.closest('[data-go]'); if (g) go(g.dataset.go);
  });
  $('#od-to-details').addEventListener('click', function () { go('details'); });

  $('#od-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    $$('input', e.target).forEach(function (input, i) {
      var id = 'od-err-' + i, old = document.getElementById(id); if (old) old.remove();
      input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby');
      if (!input.required || input.closest('[hidden]')) return;
      var msg = !input.value.trim() ? 'שדה חובה' : input.type === 'tel' && input.value.replace(/\D/g, '').length < 9 ? 'מספר טלפון לא תקין' : '';
      if (!msg) return;
      var s = document.createElement('span'); s.id = id; s.className = 'b-err'; s.setAttribute('role', 'alert'); s.textContent = msg;
      input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id); input.closest('label').appendChild(s);
      if (!bad) bad = input;
    });
    if (bad) { bad.focus(); return; }
    $$('input', e.target).forEach(function (i) { customer[i.name] = i.value.trim(); });
    go('pay');
  });

  $('#od-pay').addEventListener('click', function () {
    var b = this; b.disabled = true; b.innerHTML = '<span class="od-spin" aria-hidden="true"></span> מעבד תשלום';
    var stamp = $('#od-stamp'); stamp.hidden = true;
    if (!window.gsap || reduce) { setTimeout(place, 300); return; }
    gsap.timeline({ onComplete: place })
      .to('.od-card', { rotateY: 360, duration: 1.1, ease: 'power2.inOut', transformPerspective: 700 })
      .set('.od-card', { rotateY: 0 })
      .add(function () { stamp.hidden = false; })
      .fromTo(stamp, { scale: 4, opacity: 0, rotate: -40 }, { scale: 1, opacity: 1, rotate: -14, duration: .35, ease: 'power4.in' })
      .to('.od-card', { x: 6, duration: .05, repeat: 5, yoyo: true })
      .to({}, { duration: .55 });
  });

  /* ---- אחרי התשלום: מעקב וקבלה ---- */
  function place() {
    var now = new Date();
    placed = { num: String(1000 + Math.floor(Math.random() * 9000)), mode: mode, lines: lines.map(function (l) { return { name: l.name, price: l.price, qty: l.qty }; }), sub: sub(), fee: fee(), total: total(), at: now };
    pill(); go('track');
    $('#od-num').textContent = 'הזמנה ' + placed.num + ' · ' + (customer.name || '');
    var st = STAGES[placed.mode], ol = $('#od-stops'); ol.innerHTML = '';
    st.forEach(function (s, n) { var li = document.createElement('li'); li.innerHTML = '<span class="ic" aria-hidden="true">' + IC[STOPS[placed.mode][n]] + '</span><b>' + s[0] + '</b>'; ol.appendChild(li); });
    var ride = $('#od-ride'); ride.innerHTML = IC[placed.mode === 'delivery' ? 'scooter' : 'bag']; ride.className = 'od-ride ' + placed.mode; ride.style.transition = 'none'; ride.style.insetInlineStart = '12.5%';
    $('#od-stamp').hidden = true; pos = 12.5;
    if (window.gsap && !reduce) {
      gsap.from('#od-stops li', { y: 30, opacity: 0, scale: .6, duration: .55, stagger: .09, ease: 'back.out(2)' });
      gsap.from('#od-ride svg', { x: 160, opacity: 0, duration: .8, ease: 'power3.out', delay: .3 });
    }
    receipt(); track(0);
    [6000, 13000, 22000].forEach(function (ms, i) { timers.push(setTimeout(function () { track(i + 1); }, reduce ? ms / 3 : ms)); });
  }

  function track(i) {
    var st = STAGES[placed.mode], lis = $$('#od-stops li'), ride = $('#od-ride');
    lis.forEach(function (li, n) { li.classList.toggle('done', n < i); li.classList.toggle('now', n === i); if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    $('#od-now').textContent = st[i][0]; $('#od-sub').textContent = st[i][1];
    var to = 12.5 + 25 * i, last = i === st.length - 1;
    if (i && window.gsap && !reduce) {
      var svg = $('svg', ride), o = { v: pos };
      ride.classList.add('go'); ride.classList.remove('there');
      gsap.timeline({ onComplete: function () { ride.classList.remove('go'); ride.classList.toggle('there', last); if (last) party(lis[i]); } })
        .to(svg, { rotate: 9, duration: .25, ease: 'power2.out', transformOrigin: '78% 100%' })
        .to(o, { v: to, duration: 2.1, ease: 'power2.inOut', onUpdate: function () { ride.style.insetInlineStart = o.v + '%'; } }, '<.1')
        .to(svg, { rotate: 0, duration: .5, ease: 'bounce.out' }, '<.35')
        .to(svg, { rotate: -6, duration: .18, ease: 'power2.out', transformOrigin: '20% 100%' }, '-=.3')
        .to(svg, { rotate: 0, duration: .5, ease: 'elastic.out(1,.35)' });
    } else { ride.style.insetInlineStart = to + '%'; ride.classList.toggle('there', last); }
    pos = to;
    if (window.gsap && !reduce) gsap.fromTo($('.ic', lis[i]), { scale: 1.5, rotate: -12 }, { scale: 1, rotate: 0, duration: .7, ease: 'elastic.out(1,.45)' });
  }

  /* כשההזמנה מגיעה: פרץ קטן של צורות מעל התחנה האחרונה */
  function party(li) {
    var map = $('.od-map'), a = li.getBoundingClientRect(), m = map.getBoundingClientRect(), cols = ['#D1FE17', '#F2B8E6', '#F0503C', '#12220F'];
    for (var n = 0; n < 18; n++) {
      var c = document.createElement('i'); c.className = 'od-bit'; c.style.background = cols[n % 4]; if (n % 3 === 0) c.style.borderRadius = '50%';
      map.appendChild(c);
      gsap.fromTo(c, { x: a.left - m.left + a.width / 2, y: a.top - m.top + 30, scale: 0 },
        { x: '+=' + gsap.utils.random(-90, 90), y: '+=' + gsap.utils.random(-60, 70), rotate: gsap.utils.random(-360, 360), scale: gsap.utils.random(.6, 1.3), duration: gsap.utils.random(.7, 1.2), ease: 'power3.out',
          onComplete: function () { gsap.to(this.targets()[0], { opacity: 0, y: '+=20', duration: .4, onComplete: function () { this.targets()[0].remove(); } }); } });
    }
    gsap.fromTo($('.ic', li), { y: 0 }, { y: -14, duration: .25, repeat: 3, yoyo: true, ease: 'power2.out' });
  }

  function receipt() {
    var p = placed, d = p.at, pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var when = pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' · ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    var rows = p.lines.map(function (l) { return '<div class="rc-row"><span>' + l.qty + ' × ' + l.name + '</span><i></i><span>' + nis(l.qty * l.price) + '</span></div>'; }).join('');
    var paper = $('#rc-paper');
    paper.innerHTML =
      '<p class="rc-logo">לוהט<b>.</b></p>' +
      '<p class="rc-c">סמאש בורגר · רחוב הנפחים 12</p>' +
      '<p class="rc-c rc-demo">קבלה להמחשה · לא מסמך חשבונאי</p>' +
      '<hr><div class="rc-row"><span>הזמנה</span><i></i><span>' + p.num + '</span></div>' +
      '<div class="rc-row"><span>' + when.split(' · ')[0] + '</span><i></i><span>' + when.split(' · ')[1] + '</span></div>' +
      '<div class="rc-row"><span>אופן קבלה</span><i></i><span>' + (p.mode === 'delivery' ? 'משלוח' : 'איסוף עצמי') + '</span></div>' +
      '<hr>' + rows + '<hr>' +
      '<div class="rc-row"><span>סכום ביניים</span><i></i><span>' + nis(p.sub) + '</span></div>' +
      '<div class="rc-row"><span>משלוח</span><i></i><span>' + (p.fee ? nis(p.fee) : 'חינם') + '</span></div>' +
      '<div class="rc-row rc-total"><span>סך הכול</span><i></i><span>' + nis(p.total) + '</span></div>' +
      '<hr><p class="rc-c">כרטיס דוגמה 4242 · לא בוצע חיוב</p>' +
      '<div class="rc-bar" aria-hidden="true"></div>' +
      '<p class="rc-c rc-thanks">תודה ובתיאבון</p>';
    if (window.gsap && !reduce) {
      gsap.fromTo(paper, { yPercent: -100 }, { yPercent: 0, duration: 3.2, ease: 'steps(26)', delay: .35 });
      gsap.fromTo('.rc-printer i', { opacity: .3 }, { opacity: 1, duration: .16, repeat: 20, yoyo: true });
    }
  }

  $('#od-new').addEventListener('click', function () {
    timers.forEach(clearTimeout); timers = []; if (window.gsap) gsap.killTweensOf('#od-ride svg'); placed = null; shown = 0; lines = []; customer = {};
    $('#od-form').reset(); pill(); close(); say('אפשר להתחיל הזמנה חדשה');
  });

  /* ---- מקלדת: Escape ולכידת פוקוס ---- */
  od.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    var f = $$('button, a[href], input', od).filter(function (n) { return !n.disabled && n.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
})();
