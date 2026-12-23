/* לוהט · מגרש משחקים: מנות נופלות מלמעלה, אפשר לתפוס ולזרוק אותן,
   ובטלפון הן מחליקות לכיוון שאליו מטים את המכשיר. פיזיקה קטנה משלנו, בלי ספרייה:
   עיגולים, כוח משיכה, קירות והתנגשויות. שום דבר לא נשמר ולא נשלח. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');
  var S = function (body) { return '<svg viewBox="-4 -4 112 112" aria-hidden="true" focusable="false" shape-rendering="geometricPrecision">' + body + '</svg>'; };
  var K = 'stroke="#12220F" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  var ART = [
    S('<path d="M12 46a38 30 0 0 1 76 0z" fill="#E0A04A" ' + K + '/><path d="M8 52h84l-6 9H14z" fill="#4C9A34" ' + K + '/><rect x="10" y="60" width="80" height="14" rx="7" fill="#4A2A17" ' + K + '/><path d="M14 58h72l-10 8-8-6-10 7-9-7-10 6z" fill="#FFC23D" ' + K + '/><path d="M12 76h76a0 0 0 0 1 0 0c0 9-7 14-14 14H26c-7 0-14-5-14-14z" fill="#D9A455" ' + K + '/><g fill="#FFF3D0"><ellipse cx="36" cy="30" rx="3" ry="2"/><ellipse cx="52" cy="24" rx="3" ry="2"/><ellipse cx="66" cy="33" rx="3" ry="2"/></g>'),
    S('<g fill="#FFC23D" ' + K + '><rect x="26" y="10" width="10" height="50" rx="3" transform="rotate(-8 31 35)"/><rect x="40" y="6" width="10" height="54" rx="3"/><rect x="53" y="9" width="10" height="52" rx="3" transform="rotate(7 58 35)"/><rect x="65" y="16" width="10" height="46" rx="3" transform="rotate(14 70 39)"/></g><path d="M20 46h60l-8 46H28z" fill="#D1FE17" ' + K + '/><path d="M38 60h24" ' + K + ' fill="none"/>'),
    S('<path d="M30 30h40l-6 60H36z" fill="#F2C4E4" ' + K + '/><path d="M26 30a24 16 0 0 1 48 0z" fill="#FFF8EE" ' + K + '/><circle cx="50" cy="12" r="6" fill="#C0281C" ' + K + '/><path d="M58 30l10-24" ' + K + ' fill="none"/>'),
    S('<circle cx="50" cy="50" r="38" fill="#E3A548" ' + K + '/><circle cx="50" cy="50" r="17" fill="#12220F" ' + K + '/><g fill="#F6D08A"><circle cx="30" cy="30" r="3"/><circle cx="72" cy="40" r="3"/><circle cx="62" cy="76" r="3"/><circle cx="28" cy="64" r="3"/></g>'),
    S('<path d="M28 22h44l-6 70H34z" fill="#E9F7A6" ' + K + '/><path d="M31 48h38l-4 42H35z" fill="#D1FE17"/><path d="M28 22h44l-6 70H34z" fill="none" ' + K + '/><path d="M56 22l12-16" ' + K + ' fill="none"/><circle cx="44" cy="62" r="6" fill="#4C9A34" ' + K + '/>'),
    S('<ellipse cx="50" cy="50" rx="40" ry="22" fill="#7FA033" ' + K + '/><ellipse cx="50" cy="50" rx="27" ry="12" fill="#B9CF6A"/><g fill="#7FA033"><circle cx="38" cy="50" r="3"/><circle cx="50" cy="46" r="3"/><circle cx="62" cy="52" r="3"/></g>')
  ];

  [].forEach.call(document.querySelectorAll('[data-toys]'), function (box) {
    var n0 = +box.dataset.toys || 16, items = [], W = 0, H = 0, g = { x: 0, y: 950 }, held = null, raf = 0, last = 0, seen = false, asked = false;
    var size = function () { W = box.clientWidth; H = box.clientHeight; };
    size(); addEventListener('resize', size);

    function spawn(i, x, y) {
      var el = document.createElement('span'), r = (innerWidth < 700 ? 30 : 44) + (i % 3) * 7;
      el.className = 'toy'; el.innerHTML = ART[i % ART.length]; el.style.width = el.style.height = r * 2 + 'px';
      box.appendChild(el);
      var o = { el: el, r: r, x: x, y: y, vx: (Math.random() - .5) * 120, vy: 0, a: Math.random() * 40 - 20, va: (Math.random() - .5) * 60 };
      items.push(o); return o;
    }
    function rain(n) {
      for (var i = 0; i < n && items.length < 34; i++) spawn(items.length, 60 + Math.random() * Math.max(10, W - 120), -80 - i * 150);
      wake();
    }
    function draw(o) { o.el.style.transform = 'translate3d(' + Math.round(o.x - o.r) + 'px,' + Math.round(o.y - o.r) + 'px,0) rotate(' + o.a.toFixed(1) + 'deg)'; }

    function step(t) {
      raf = requestAnimationFrame(step);
      var dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
      for (var s = 0; s < 2; s++) {
        var h = dt / 2;
        items.forEach(function (o) {
          if (o === held) return;
          o.vx += g.x * h; o.vy += g.y * h; o.vx *= .997; o.vy *= .999; o.va *= .985; o.x += o.vx * h; o.y += o.vy * h; o.a += o.va * h;
          if (o.x < o.r) { o.x = o.r; o.vx = -o.vx * .35; }
          if (o.x > W - o.r) { o.x = W - o.r; o.vx = -o.vx * .35; }
          if (o.y > H - o.r) { o.y = H - o.r; o.vy = -o.vy * .28; o.vx *= .96; o.va += (o.vx / o.r * 57 - o.va) * .15; if (Math.abs(o.vy) < 60) o.vy = 0; }
          if (o.y < o.r && o.vy < 0 && o.y > -40) { o.y = o.r; o.vy = -o.vy * .5; }
        });
        for (var i = 0; i < items.length; i++) for (var j = i + 1; j < items.length; j++) {
          var a = items[i], b = items[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, m = a.r + b.r;
          if (d2 >= m * m || d2 === 0) continue;
          var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = (m - d) / 2, ha = a === held, hb = b === held;
          if (!ha) { a.x -= nx * ov * (hb ? 2 : 1); a.y -= ny * ov * (hb ? 2 : 1); }
          if (!hb) { b.x += nx * ov * (ha ? 2 : 1); b.y += ny * ov * (ha ? 2 : 1); }
          var rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv > 0) continue;
          var imp = -rv * .6;
          if (!ha) { a.vx -= nx * imp; a.vy -= ny * imp; }
          if (!hb) { b.vx += nx * imp; b.vy += ny * imp; }
        }
      }
      items.forEach(draw);
    }
    function wake() { if (!raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(step); } }
    function sleep() { cancelAnimationFrame(raf); raf = 0; }

    /* תופסים וזורקים */
    var trail = [];
    box.addEventListener('pointerdown', function (e) {
      tilt();
      var el = e.target.closest('.toy'); if (!el) return;
      held = items.filter(function (o) { return o.el === el; })[0]; if (!held) return;
      el.setPointerCapture(e.pointerId); el.classList.add('held'); held.vx = held.vy = held.va = 0; trail = []; e.preventDefault();
    });
    box.addEventListener('pointermove', function (e) {
      if (!held) return;
      var b = box.getBoundingClientRect(); held.x = e.clientX - b.left; held.y = e.clientY - b.top;
      trail.push({ x: held.x, y: held.y, t: performance.now() }); if (trail.length > 5) trail.shift();
      if (reduce) draw(held);
    });
    var drop = function () {
      if (!held) return;
      var a = trail[0], z = trail[trail.length - 1];
      if (a && z && z.t > a.t) { var dt = (z.t - a.t) / 1000; var cap = function (v) { return Math.max(-1400, Math.min(1400, v)); }; held.vx = cap((z.x - a.x) / dt * .7); held.vy = cap((z.y - a.y) / dt * .7); held.va = held.vx * .12; }
      held.el.classList.remove('held'); held = null;
    };
    box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop);

    /* הטיית המכשיר. באייפון צריך אישור, והוא מתבקש בנגיעה הראשונה במגרש */
    function listen() {
      var ios = typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function', sign = ios ? 1 : -1;
      addEventListener('devicemotion', function (e) {
        var a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
        var o = (screen.orientation && screen.orientation.angle) || 0, x = a.x, y = a.y;
        if (o === 90) { var t = x; x = -y; y = t; } else if (o === 270 || o === -90) { var u = x; x = y; y = -u; }
        g.x = sign * x * 100; g.y = -sign * y * 100;
      });
    }
    function tilt() {
      if (asked || reduce || typeof DeviceMotionEvent === 'undefined') return; asked = true;
      if (typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().then(function (s) { if (s === 'granted') listen(); }).catch(function () {});
      else listen();
    }
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission !== 'function' && !reduce) { asked = true; listen(); }

    var more = document.querySelector(box.dataset.more || '#toys-more');
    if (more) more.addEventListener('click', function () { if (reduce) return; if (items.length >= 34) { items.splice(0, 8).forEach(function (o) { o.el.remove(); }); } rain(6); });

    if (reduce) {
      size(); for (var i = 0; i < Math.min(n0, 8); i++) { var o = spawn(i, 0, 0); o.x = o.r + 10 + i * ((W - 40) / 8); o.y = H - o.r; o.a = 0; draw(o); }
      return;
    }
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { size(); if (!seen) { seen = true; rain(n0); } else wake(); } else sleep();
    }, { threshold: .15 }).observe(box);
  });
})();
