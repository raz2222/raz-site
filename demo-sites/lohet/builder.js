/* לוהט · "מה יש בפנים": הבורגר נפתח לשכבות, ואפשר להוציא ולהוסיף רכיבים.
   שתי תצוגות לאותו מצב:
   1. שכבות צילום: בורגר שלכל רכיביו יש תמונה ב-img/parts נבנה מצילומים אמיתיים של כל רכיב,
      זה מעל זה. לוחצים על רכיב בבורגר עצמו והוא יוצא.
   2. דיסקיות מצוירות ב-CSS, שמסתובבות בתלת ממד, לבורגרים שעוד אין להם צילומים.
   בשתיהן GSAP מזיז את אלמנט השכבה: x, rotation, opacity, scale, והגובה ב-y (צילום) או ב-z (דיסקיות).
   ההוספה לסל עוברת דרך window.lohetAdd של order.js. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');
  var G = window.gsap;

  /* סוגי שכבות: h גובה בפיקסלים, t מספר פרוסות שנותנות עובי (לתצוגת ה-CSS) */
  var KIND = {
    bottom: { label: 'לחמנייה תחתונה', h: 26, t: 7, lock: true },
    top: { label: 'לחמנייה עליונה', h: 46, t: 12, lock: true },
    patty: { label: 'קציצת סמאש', h: 18, t: 5 },
    cheddar: { label: "צ'דר", h: 6, t: 2 },
    swiss: { label: 'גבינה שוויצרית', h: 6, t: 2 },
    hot: { label: 'גבינה חריפה', h: 6, t: 2 },
    pickles: { label: 'חמוצים', h: 7, t: 2 },
    onion: { label: 'בצל קצוץ', h: 6, t: 2 },
    caramel: { label: 'בצל מקורמל', h: 8, t: 2 },
    crispy: { label: 'בצל מטוגן פריך', h: 10, t: 3 },
    bacon: { label: 'רצועות בקר מעושנות', h: 8, t: 2 },
    jalapeno: { label: 'חלפיניו', h: 7, t: 2 },
    mushroom: { label: 'פטריות מוקפצות', h: 12, t: 3 },
    rocket: { label: 'עלי רוקט', h: 9, t: 2 },
    sauce: { label: 'רוטב הבית', h: 4, t: 1 },
    bbq: { label: 'רוטב ברביקיו', h: 4, t: 1 },
    chili: { label: "מיונז צ'ילי", h: 4, t: 1 },
    truffle: { label: 'מיונז כמהין', h: 4, t: 1 }
  };
  var EXTRAS = [{ kind: 'patty', price: 16 }, { kind: 'cheddar', price: 6 }, { kind: 'bacon', price: 9 }, { kind: 'jalapeno', price: 4 }, { kind: 'pickles', price: 3 }];
  var BURGERS = {
    'הקלאסי': ['bottom', 'sauce', 'patty', 'cheddar', 'patty', 'cheddar', 'pickles', 'onion', 'top'],
    'המעושן': ['bottom', 'bbq', 'patty', 'cheddar', 'bacon', 'caramel', 'top'],
    'החריף': ['bottom', 'chili', 'patty', 'hot', 'jalapeno', 'crispy', 'top'],
    'הפטריות': ['bottom', 'truffle', 'patty', 'swiss', 'mushroom', 'rocket', 'top']
  };
  var PIECES = { pickles: 5, jalapeno: 6, mushroom: 6, bacon: 3, crispy: 9, onion: 10, rocket: 7 };
  /* צילומי הרכיבים. הכול ביחס לרוחב הלחמנייה:
     w רוחב, ar גובה/רוחב של התמונה, s מעיכה אנכית שמיישרת את כל הצילומים לאותה זווית מצלמה,
     t כמה השכבה מגביהה את הערימה, dy תיקון ישיבה, n כמה פרוסות (חמוצים) */
  var PHOTO = {
    bottom: { src: 'bottom', w: 1, ar: .713, s: .84, t: .15 },
    sauce: { src: 'sauce', w: .8, ar: .756, s: .62, t: .012 },
    patty: { src: 'patty', w: 1.08, ar: .631, s: .8, t: .062 },
    cheddar: { src: 'cheddar', w: 1.1, ar: .54, s: .95, t: .018, dy: .1 },
    pickles: { src: 'pickle', w: .74, ar: .4, s: .62, t: .016, n: 3 },
    onion: { src: 'onion', w: .7, ar: .738, s: .66, t: .04 },
    top: { src: 'top', w: 1, ar: .801, s: .84, t: 0 },
    bbq: { src: 'bbq', w: .8, ar: .631, s: .74, t: .012 },
    chili: { src: 'chili', w: .8, ar: .717, s: .65, t: .012 },
    truffle: { src: 'truffle', w: .8, ar: .689, s: .67, t: .012 },
    swiss: { src: 'swiss', w: 1.1, ar: .6, s: .9, t: .018, dy: .1 },
    hot: { src: 'hot', w: 1.1, ar: .599, s: .9, t: .018, dy: .1 },
    bacon: { src: 'bacon', w: 1, ar: .632, s: .76, t: .022, dy: .03 },
    caramel: { src: 'caramel', w: .78, ar: .692, s: .68, t: .042 },
    jalapeno: { src: 'jalapeno', w: .74, ar: .4, s: .62, t: .016, n: 3 },
    crispy: { src: 'crispy', w: .8, ar: .733, s: .64, t: .05 },
    mushroom: { src: 'mushroom', w: .82, ar: .761, s: .62, t: .05 },
    rocket: { src: 'rocket', w: .9, ar: .696, s: .66, t: .03 }
  };
  var TILT = .46; /* עומק האליפסה של רכיב ביחס לרוחבו, אחרי המעיכה */
  var isReal = function (k) { return !!PHOTO[k]; };

  var box, stage, stack, priceEl, addBtn, openBtn, title, desc, opener, cur, layers = [], exploded, spin, rot = { x: 62, z: -28 }, uid = 0;
  var photo = false, pstack, token = 0;

  function build() {
    box = document.createElement('div');
    box.className = 'bx'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'bx-title');
    box.innerHTML = '<div class="bx-in"><button class="bx-x" type="button" aria-label="סגירה">✕</button>' +
      '<div class="bx-stage" aria-hidden="true"><div class="bx-floor"></div><div class="bx-stack"></div><div class="bx-photo"></div><p class="bx-hint"></p></div>' +
      '<div class="bx-side"><p class="bx-k">מה יש בפנים</p><h2 id="bx-title"></h2><p class="bx-desc"></p>' +
      '<button class="bx-open" type="button" aria-pressed="true"></button>' +
      '<h3>מה בפנים</h3><ul class="bx-list" id="bx-in"></ul><h3>להוסיף</h3><ul class="bx-list" id="bx-ex"></ul>' +
      '<div class="bx-foot"><strong class="bx-price" aria-live="polite"></strong><button class="btn bx-add" type="button">הוסיפו להזמנה</button></div></div></div>';
    document.body.appendChild(box);
    stage = $('.bx-stage', box); stack = $('.bx-stack', box); pstack = $('.bx-photo', box); title = $('#bx-title', box); desc = $('.bx-desc', box);
    priceEl = $('.bx-price', box); addBtn = $('.bx-add', box); openBtn = $('.bx-open', box);

    $('.bx-x', box).addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var f = $$('button:not([disabled])', box);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    openBtn.addEventListener('click', function () { exploded = !exploded; layout(1.3); label(); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-layer],[data-extra]'); if (!b) return;
      if (b.dataset.layer) toggle(+b.dataset.layer); else extra(b.dataset.extra);
    });
    box.addEventListener('pointerover', function (e) { var b = e.target.closest('[data-layer]'); if (b) glow(+b.dataset.layer); });
    box.addEventListener('focusin', function (e) { var b = e.target.closest('[data-layer]'); if (b) glow(+b.dataset.layer); });
    addBtn.addEventListener('click', function () {
      if (!window.lohetAdd || !layers.length) return;
      window.lohetAdd({ name: name(), price: price(), icon: 'burger', img: cur.img }, photo ? stage : stack);
      close();
    });

    /* סיבוב בגרירה */
    var down = false, px = 0, py = 0;
    stage.addEventListener('click', function (e) {
      var el = photo && e.target.closest('.ph'); if (!el) return;
      var l = byId(+el.dataset.id); if (!l) return;
      if (KIND[l.kind].lock) { if (G && !reduce) G.fromTo(el, { rotation: -5 }, { rotation: 0, duration: .6, ease: 'elastic.out(1,.3)' }); return; }
      toggle(l.id, true);
    });
    addEventListener('resize', function () { if (box && !box.hidden && photo) layout(0); });
    stage.addEventListener('pointerdown', function (e) { if (photo) return; down = true; px = e.clientX; py = e.clientY; stage.setPointerCapture(e.pointerId); if (spin) spin.pause(); });
    stage.addEventListener('pointermove', function (e) {
      if (!down) return;
      rot.z += (e.clientX - px) * .5; rot.x = Math.max(38, Math.min(84, rot.x - (e.clientY - py) * .3)); px = e.clientX; py = e.clientY; turn();
    });
    var up = function () { if (!down) return; down = false; if (spin && !reduce) spin.play(); };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  }

  function turn() { if (!photo) stack.style.transform = 'rotateX(' + rot.x + 'deg) rotateZ(' + rot.z + 'deg)'; }
  function label() { openBtn.textContent = exploded ? 'לסגור את הבורגר' : 'לפתוח את הבורגר'; openBtn.setAttribute('aria-pressed', String(exploded)); }

  /* שכבה מצוירת: כמה פרוסות זו מעל זו, ובשכבות מפוזרות כמה חתיכות קטנות */
  function drawn(kind) {
    var k = KIND[kind], el = document.createElement('div'), n = PIECES[kind] || 1, html = '';
    el.className = 'bx-layer k-' + kind;
    for (var p = 0; p < n; p++) {
      var a = p / n * Math.PI * 2 + (kind.length % 3), r = n > 1 ? (kind === 'bacon' ? 0 : 26 + (p % 3) * 7) : 0;
      var st = n > 1 ? 'left:' + (50 + Math.cos(a) * r).toFixed(1) + '%;top:' + (50 + Math.sin(a) * r * (kind === 'bacon' ? 0 : 1) + (kind === 'bacon' ? (p - 1) * 26 : 0)).toFixed(1) + '%;--r:' + Math.round(a * 57 + p * 40) + 'deg' : '';
      html += '<i class="pc" style="' + st + '">';
      for (var s = 0; s < k.t; s++) html += '<b style="--s:' + s + ';--n:' + k.t + ';transform:translateZ(' + (s * k.h / k.t).toFixed(1) + 'px) scale(' + (kind === 'top' ? (1 - Math.pow(s / k.t, 2.4) * .62).toFixed(3) : kind === 'bottom' ? (.93 + s / k.t * .07).toFixed(3) : 1) + ')"></b>';
      html += '</i>';
    }
    el.innerHTML = html;
    return el;
  }
  /* שכבת צילום: התמונה עצמה, ולחמוצים שלוש פרוסות */
  function shot(kind, id) {
    var p = PHOTO[kind], el = document.createElement('div'), html = '';
    el.className = 'ph k-' + kind + (KIND[kind].lock ? ' is-lock' : '') + (p.n ? ' is-multi' : ''); el.dataset.id = id;
    for (var i = 0; i < (p.n || 1); i++) html += '<img src="img/parts/' + p.src + '.webp" alt="" draggable="false">';
    el.innerHTML = '<div class="ph-in">' + html + '</div>';
    return el;
  }
  /* שכבה אחת, בתצוגה שפעילה עכשיו. t הוא האלמנט ש-GSAP מזיז */
  function make(kind) {
    var l = { id: ++uid, kind: kind, on: true, extra: false };
    if (photo) { l.el = shot(kind, l.id); l.in = l.el.firstChild; if (G) { G.set(l.el, { xPercent: -50, yPercent: -100 }); G.set(l.in, { scaleY: PHOTO[kind].s, transformOrigin: '50% 100%' }); } }
    else { l.el = drawn(kind); l.h = KIND[kind].h; }
    l.t = l.el;
    return l;
  }
  function put(l, props) {
    if (G) G.set(l.t, props);
    else if (props.z != null) l.el.style.transform = 'translateZ(' + props.z + 'px)';
  }
  function seen(l, yes) { l.el.style.visibility = yes ? '' : 'hidden'; }

  function active() { return layers.filter(function (l) { return l.on; }); }

  /* שכבות צילום: כל תמונה יושבת כך שמרכז הבסיס שלה נוגע במרכז הפנים העליונות של מה שמתחתיה */
  function layoutPhoto(dur) {
    var r = stage.getBoundingClientRect(), act = active(), n = act.length; if (!n || !r.height) return;
    var W = Math.min(r.width * .56, r.height * .4, 300), room = r.height - 50;
    function pass(gap) {
      var P = 0, lo = -1e9, hi = 1e9, out = [];
      act.forEach(function (l) {
        var p = PHOTO[l.kind], bottom = P + (TILT * p.w / 2 + (p.dy || 0)) * W, top = bottom - p.w * W * p.ar * p.s;
        out.push(bottom); lo = Math.max(lo, bottom); hi = Math.min(hi, top); P -= p.t * W + gap;
      });
      return { ys: out, lo: lo, hi: hi };
    }
    var shut = pass(0), gap = exploded && n > 1 ? Math.max(4, Math.min(W * .24, (room - (shut.lo - shut.hi)) / (n - 1))) : 0, res = pass(gap), mid = (res.lo + res.hi) / 2 - 10;
    layers.forEach(function (l) { l.el.style.width = Math.round(PHOTO[l.kind].w * W) + 'px'; });
    act.forEach(function (l, i) {
      var to = res.ys[i] - mid; l.y = to;
      if (G && !reduce && dur) G.to(l.t, { y: to, duration: dur, ease: exploded ? 'back.out(1.4)' : 'power3.inOut', delay: exploded ? i * .045 : (n - i) * .03, overwrite: 'auto' });
      else put(l, { y: to });
    });
    pstack.classList.toggle('is-open', exploded);
    bob();
  }
  /* כשהבורגר פתוח כל שכבה מרחפת קצת, כל אחת בקצב שלה */
  function bob() {
    if (!G || reduce) return;
    layers.forEach(function (l, i) {
      if (!l.in) return;
      G.killTweensOf(l.in, 'y');
      if (exploded && l.on) G.to(l.in, { y: -5, duration: 1.5 + (i % 4) * .22, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * .12 });
      else G.to(l.in, { y: 0, duration: .3 });
    });
  }
  /* מחשב גובה לכל שכבה: סגור צמוד, פתוח עם רווח */
  function layout(dur) {
    if (photo) return layoutPhoto(dur);
    var small = innerWidth < 861, gap = exploded ? (small ? 13 : 34) : 0, z = 0, act = active();
    var total = act.reduce(function (a, l) { return a + l.h + gap; }, -gap);
    act.forEach(function (l, i) {
      var to = z - total / 2; z += l.h + gap;
      if (G && !reduce && dur) G.to(l.t, { z: to, duration: dur, ease: exploded ? 'back.out(1.5)' : 'power3.inOut', delay: exploded ? i * .04 : (act.length - i) * .025, overwrite: 'auto' });
      else put(l, { z: to });
    });
  }

  function extras() { return photo ? EXTRAS.filter(function (e) { return isReal(e.kind); }) : EXTRAS; }
  function render() {
    var ins = layers.filter(function (l) { return !KIND[l.kind].lock; });
    $('#bx-in', box).innerHTML = ins.map(function (l) {
      return '<li><button type="button" class="bx-chip" data-layer="' + l.id + '" aria-pressed="' + l.on + '"><i class="dot k-' + l.kind + '"></i><span>' + KIND[l.kind].label + (l.extra ? ' · נוסף' : '') + '</span><em>' + (l.on ? 'להוציא' : 'להחזיר') + '</em></button></li>';
    }).join('');
    $('#bx-ex', box).innerHTML = extras().map(function (e) {
      return '<li><button type="button" class="bx-chip plus" data-extra="' + e.kind + '"><i class="dot k-' + e.kind + '"></i><span>' + KIND[e.kind].label + '</span><em>+ ₪' + e.price + '</em></button></li>';
    }).join('');
    var p = price(); if (priceEl.dataset.v !== String(p)) {
      var from = +priceEl.dataset.v || p, o = { v: from }; priceEl.dataset.v = p;
      if (G && !reduce) G.to(o, { v: p, duration: .5, ease: 'power2.out', onUpdate: function () { priceEl.textContent = '₪' + Math.round(o.v); } }), G.fromTo(priceEl, { scale: 1.25 }, { scale: 1, duration: .5, ease: 'back.out(2)' });
      else priceEl.textContent = '₪' + p;
    }
  }

  function price() {
    return cur.price + layers.reduce(function (a, l) { if (!l.extra || !l.on) return a; return a + EXTRAS.filter(function (e) { return e.kind === l.kind; })[0].price; }, 0);
  }
  function name() {
    var out = layers.filter(function (l) { return !l.on && !l.extra; }).map(function (l) { return 'בלי ' + KIND[l.kind].label; });
    var plus = layers.filter(function (l) { return l.on && l.extra; }).map(function (l) { return 'עם תוספת ' + KIND[l.kind].label; });
    var m = out.concat(plus); return cur.name + (m.length ? ' (' + m.join(', ') + ')' : '');
  }
  function byId(id) { return layers.filter(function (l) { return l.id === id; })[0]; }
  function glow(id) { var l = byId(id); if (!l || !l.on || !G || reduce) return; G.fromTo(l.t, { scale: 1.12 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.5)', overwrite: 'auto' }); }

  /* רכיב יוצא: עף הצידה ונעלם. רכיב חוזר: נופל מלמעלה ונוחת */
  function toggle(id, quiet) {
    var l = byId(id); if (!l) return; l.on = !l.on;
    if (!l.on) {
      var side = l.id % 2 ? 1 : -1;
      if (G && !reduce) G.to(l.t, photo ? { x: side * 300, y: '-=70', rotation: side * 50, opacity: 0, duration: .7, ease: 'power2.in', overwrite: true, onComplete: function () { if (!l.on) seen(l, false); } }
        : { x: side * 320, y: -80, rotationZ: side * 120, opacity: 0, duration: .8, ease: 'power2.in', overwrite: true, onComplete: function () { if (!l.on) seen(l, false); } });
      else seen(l, false);
    } else drop(l);
    layout(.9); render();
    var b = $('[data-layer="' + id + '"]', box); if (b && !quiet) b.focus();
  }
  function drop(l) {
    seen(l, true);
    layout(0);
    if (!G || reduce) { put(l, photo ? { x: 0, rotation: 0, opacity: 1 } : { x: 0, y: 0, rotationZ: 0, opacity: 1 }); return; }
    if (photo) G.fromTo(l.t, { x: 0, rotation: (l.id % 2 ? 1 : -1) * 8, opacity: 0, y: l.y - 240 }, { rotation: 0, opacity: 1, y: l.y, duration: .95, ease: 'bounce.out', overwrite: true });
    else { var z = +G.getProperty(l.t, 'z'); G.fromTo(l.t, { x: 0, y: 0, rotationZ: 0, opacity: 0, z: z + 260 }, { opacity: 1, z: z, duration: 1.05, ease: 'bounce.out', overwrite: true }); }
  }
  function extra(kind) {
    var l = make(kind); l.extra = true;
    var at = layers.length - 1; layers.splice(at, 0, l);
    (photo ? pstack : stack).insertBefore(l.el, layers[at + 1].el);
    drop(l); layout(.9); render();
    var b = $('[data-layer="' + l.id + '"]', box); if (b) b.focus();
  }

  function open(item, from) {
    if (!box) build();
    cur = item; opener = from; rot = { x: 62, z: -28 }; layers = []; var mine = ++token;
    title.textContent = item.name; desc.textContent = item.desc; priceEl.dataset.v = ''; priceEl.textContent = '₪' + item.price;
    stack.innerHTML = ''; pstack.innerHTML = ''; $('#bx-in', box).innerHTML = ''; $('#bx-ex', box).innerHTML = ''; exploded = false; label();
    photo = BURGERS[item.name].every(isReal); box.classList.toggle('is-photo', photo);
    $('.bx-hint', box).textContent = photo ? 'לחצו על רכיב כדי להוציא אותו' : 'גררו כדי לסובב';
    box.hidden = false; document.body.style.overflow = 'hidden';
    var main = $('main'); if (main) main.inert = true;
    $('.bx-x', box).focus();
    if (G && !reduce) {
      G.fromTo(box, { opacity: 0 }, { opacity: 1, duration: .3 });
      G.fromTo('.bx-side > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .05, delay: .15, ease: 'power3.out' });
    }
    start();
  }
  function start() {
    layers = BURGERS[cur.name].map(make);
    layers.forEach(function (l) { (photo ? pstack : stack).appendChild(l.el); });
    exploded = false; turn(); layout(0); render(); label();
    if (G && !reduce) {
      G.fromTo(photo ? pstack : stack, { scale: .3, opacity: 0 }, { scale: 1, opacity: 1, duration: .8, ease: 'back.out(1.6)' });
      if (spin) spin.kill();
      spin = photo ? null : G.to(rot, { z: '+=360', duration: 48, ease: 'none', repeat: -1, onUpdate: turn });
      var mine = token;
      G.delayedCall(.8, function () { if (box.hidden || mine !== token) return; exploded = true; layout(1.6); label(); });
    } else { exploded = true; layout(0); label(); }
  }
  function close() {
    token++;
    if (spin) { spin.kill(); spin = null; }
    if (G) layers.forEach(function (l) { G.killTweensOf(l.el); if (l.in) G.killTweensOf(l.in); });
    layers = [];
    box.hidden = true; document.body.style.overflow = '';
    var main = $('main'); if (main) main.inert = false;
    if (opener && opener.focus) opener.focus();
  }

  /* כפתור "מה יש בפנים?" בכל כרטיס בורגר */
  $$('.item').forEach(function (card) {
    var add = $('.add', card); if (!add || !BURGERS[add.dataset.name]) return;
    var item = { name: add.dataset.name, price: Number(add.dataset.price), desc: $('p', card).textContent, img: $('.pic img', card).getAttribute('src') };
    var b = document.createElement('button'); b.type = 'button'; b.className = 'peek'; b.innerHTML = 'מה יש בפנים? <span aria-hidden="true">↗</span>';
    b.setAttribute('aria-label', 'מה יש בפנים: ' + item.name); b.setAttribute('aria-haspopup', 'dialog');
    $('.row', card).before(b);
    b.addEventListener('click', function () { open(item, b); });
    $('.pic', card).addEventListener('click', function () { open(item, b); });
  });
})();
