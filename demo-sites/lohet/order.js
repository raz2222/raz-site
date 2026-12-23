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
  var lines = [], mode = 'delivery', placed = null, timers = [], opener = null, customer = {};

  var od = $('#od'), cart = $('#cart'), toast = $('#toast'), main = $('main'), tt;
  var titles = { cart: 'ההזמנה שלי', details: 'לאן ולמי', pay: 'תשלום', track: 'ההזמנה בדרך' };
  var order = ['cart', 'details', 'pay', 'track'];

  function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 2600); }
  function qty() { return lines.reduce(function (a, l) { return a + l.qty; }, 0); }
  function sub() { return lines.reduce(function (a, l) { return a + l.qty * l.price; }, 0); }
  function fee() { return mode === 'delivery' ? FEE : 0; }
  function total() { return sub() + fee(); }
  function nis(n) { return '₪' + n; }

  function pill() {
    if (placed) { cart.hidden = false; cart.textContent = 'ההזמנה שלי · מעקב'; return; }
    cart.hidden = qty() === 0;
    cart.textContent = 'ההזמנה שלי · ' + qty() + ' · ' + nis(sub());
  }

  function sumHtml() {
    return '<div><dt>סכום ביניים</dt><dd>' + nis(sub()) + '</dd></div>' +
      '<div><dt>' + (mode === 'delivery' ? 'משלוח' : 'איסוף עצמי') + '</dt><dd>' + (fee() ? nis(fee()) : 'חינם') + '</dd></div>' +
      '<div class="t"><dt>סך הכול</dt><dd>' + nis(total()) + '</dd></div>';
  }

  function renderCart() {
    var ul = $('#od-lines'); ul.innerHTML = '';
    lines.forEach(function (l, i) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="n">' + l.name + '</span>' +
        '<span class="q"><button type="button" data-i="' + i + '" data-d="-1" aria-label="פחות ' + l.name + '">−</button><b aria-label="כמות">' + l.qty + '</b><button type="button" data-i="' + i + '" data-d="1" aria-label="עוד ' + l.name + '">+</button></span>' +
        '<span class="p">' + nis(l.qty * l.price) + '</span>';
      ul.appendChild(li);
    });
    $('#od-empty').hidden = lines.length > 0;
    $$('.od-mode button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === mode)); });
    $('#od-sum').innerHTML = sumHtml();
    var short = mode === 'delivery' && sub() < MIN, none = lines.length === 0;
    $('#od-min').textContent = none ? '' : short ? 'מינימום למשלוח ' + nis(MIN) + ' · חסרים ' + nis(MIN - sub()) : '';
    $('#od-to-details').disabled = none || short;
    pill();
  }

  function go(step) {
    $$('.od-step').forEach(function (s) { s.hidden = s.dataset.step !== step; });
    $('#od-title').textContent = step === 'track' && placed && placed.mode === 'pickup' ? 'ההזמנה בהכנה' : titles[step];
    $$('.od-prog li').forEach(function (li, i) { li.classList.toggle('on', i <= order.indexOf(step)); });
    od.classList.toggle('wide', step === 'track');
    if (step === 'cart') renderCart();
    if (step === 'details') { $('#od-addr').hidden = mode !== 'delivery'; $('[name=address]').required = mode === 'delivery'; }
    if (step === 'pay') { $('#od-sum-pay').innerHTML = sumHtml(); var b = $('#od-pay'); b.disabled = false; b.textContent = 'לשלם ' + nis(total()) + ' · הדמיה'; }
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
  $$('.add').forEach(function (b) {
    b.addEventListener('click', function () {
      if (placed) { say('יש הזמנה בדרך. אפשר להתחיל חדשה מהמעקב'); return; }
      var l = lines.filter(function (x) { return x.name === b.dataset.name; })[0];
      if (l) l.qty++; else lines.push({ name: b.dataset.name, price: Number(b.dataset.price), qty: 1 });
      pill(); say(b.dataset.name + ' בפנים');
      if (window.gsap && !reduce) gsap.fromTo(cart, { scale: 1.25 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.45)' });
    });
  });
  cart.addEventListener('click', function () { open('cart'); });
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
    setTimeout(place, reduce ? 300 : 1700);
  });

  /* ---- אחרי התשלום: מעקב וקבלה ---- */
  function place() {
    var now = new Date();
    placed = { num: String(1000 + Math.floor(Math.random() * 9000)), mode: mode, lines: lines.map(function (l) { return { name: l.name, price: l.price, qty: l.qty }; }), sub: sub(), fee: fee(), total: total(), at: now };
    pill(); go('track');
    $('#od-num').textContent = 'הזמנה ' + placed.num + ' · ' + (customer.name || '');
    var st = STAGES[placed.mode], ol = $('#od-stages'); ol.innerHTML = '';
    st.forEach(function (s) { var li = document.createElement('li'); li.innerHTML = '<b>' + s[0] + '</b><span>' + s[1] + '</span>'; ol.appendChild(li); });
    receipt(); track(0);
    [6000, 13000, 22000].forEach(function (ms, i) { timers.push(setTimeout(function () { track(i + 1); }, reduce ? ms / 3 : ms)); });
  }

  function track(i) {
    var st = STAGES[placed.mode], lis = $$('#od-stages li');
    lis.forEach(function (li, n) { li.classList.toggle('done', n < i); li.classList.toggle('now', n === i); if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    $('#od-now').textContent = st[i][0];
    var pct = i / (st.length - 1) * 100;
    $('#od-fill').style.width = pct + '%';
    $('#od-rider').style.insetInlineStart = pct + '%';
    if (window.gsap && !reduce) gsap.fromTo(lis[i], { scale: 1.08 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.5)' });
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
    timers.forEach(clearTimeout); timers = []; placed = null; lines = []; customer = {};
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
