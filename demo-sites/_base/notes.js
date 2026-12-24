/* Review notes · a marking mode for Raz, not for visitors. Source: demo-sites/_base/notes.js.
   base.js loads this file only after a page was opened with #notes (or ?notes), so a normal
   visitor never downloads it. Nothing is sent anywhere: notes live in localStorage under
   "<site>-notes" and leave the device only when "העתקה" copies them as text. */
(function () {
  if (window.__rzNotes) return; window.__rzNotes = true;
  var site = document.documentElement.dataset.site || 'site', KEY = site + '-notes';
  var page = (location.pathname.split('/').pop() || 'index.html');
  var notes = []; try { notes = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) {} };
  var picking = false, pins = [], editing = null;

  var css = '.rzn,.rzn *{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;letter-spacing:0;line-height:1.35}'
    + '.rzn-bar{position:fixed;z-index:2147483000;top:calc(8px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:6px;align-items:center;padding:6px;border-radius:999px;background:#111;color:#fff;box-shadow:0 6px 24px rgba(0,0,0,.35);direction:rtl;max-width:calc(100vw - 16px)}'
    + '.rzn-bar button{all:unset;cursor:pointer;font:600 14px/1 system-ui,-apple-system,Arial,sans-serif;padding:10px 14px;border-radius:999px;color:#fff;white-space:nowrap;min-height:20px}'
    + '.rzn-bar button:focus-visible,.rzn-box button:focus-visible{outline:2px solid #fff;outline-offset:2px}'
    + '.rzn-bar .rzn-mark{background:#FFD400;color:#111}.rzn-bar .rzn-mark[aria-pressed=true]{background:#FF3B30;color:#fff}'
    + '.rzn-bar .rzn-copy{background:#2a2a2a}.rzn-bar .rzn-x{padding:10px 12px;color:#bbb}'
    + '.rzn-pin{position:absolute;z-index:2147482000;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50% 50% 50% 4px;background:#FF3B30;color:#fff;border:2px solid #fff;font:700 13px/26px system-ui,Arial,sans-serif;text-align:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4);padding:0}'
    + '.rzn-pick,.rzn-pick *{cursor:crosshair!important}'
    + '.rzn-pick .rzn-bar{opacity:.45;pointer-events:none}'
    + '.rzn-hl{outline:2px dashed #FF3B30!important;outline-offset:2px!important}'
    + '.rzn-box{position:fixed;z-index:2147483600;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));max-width:460px;margin:0 auto;background:#fff;color:#111;border-radius:16px;padding:14px;box-shadow:0 10px 40px rgba(0,0,0,.45);direction:rtl;text-align:right}'
    + '.rzn-box b{display:block;font-size:13px;color:#666;font-weight:600;margin-bottom:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.rzn-box textarea{display:block;width:100%;min-height:92px;font-size:16px;padding:10px;border:1px solid #bbb;border-radius:10px;color:#111;background:#fff;resize:vertical;direction:rtl}'
    + '.rzn-box .rzn-row{display:flex;gap:8px;margin-top:10px}'
    + '.rzn-box button{all:unset;cursor:pointer;font:600 15px/1 system-ui,Arial,sans-serif;padding:12px 16px;border-radius:10px;background:#eee;color:#111;text-align:center}'
    + '.rzn-box .rzn-ok{background:#111;color:#fff;flex:1}.rzn-box .rzn-del{color:#B00020;margin-inline-start:auto}'
    + '.rzn-toast{position:fixed;z-index:2147483647;top:calc(64px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:999px;font:600 14px/1.2 system-ui,Arial,sans-serif;direction:rtl;white-space:nowrap}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var mk = function (tag, cls, txt) { var n = document.createElement(tag); n.className = cls; if (txt != null) n.textContent = txt; return n; };
  var bar = mk('div', 'rzn rzn-bar'); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'הערות על האתר');
  var bMark = mk('button', 'rzn-mark', 'סימון'); bMark.type = 'button'; bMark.setAttribute('aria-pressed', 'false');
  var bCopy = mk('button', 'rzn-copy'); bCopy.type = 'button';
  var bX = mk('button', 'rzn-x', 'יציאה'); bX.type = 'button';
  bar.appendChild(bMark); bar.appendChild(bCopy); bar.appendChild(bX); document.body.appendChild(bar);
  var count = function () { bCopy.textContent = 'העתקה (' + notes.length + ')'; };

  var toast = function (t) { var n = mk('div', 'rzn rzn-toast', t); document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2200); };

  /* A selector Claude can find again in the source: an id when there is one, else a short path. */
  var selOf = function (el) {
    var parts = [];
    while (el && el.nodeType === 1 && el !== document.body && parts.length < 5) {
      if (el.id) { parts.unshift('#' + el.id); break; }
      var p = el.tagName.toLowerCase(), c = (el.getAttribute('class') || '').split(/\s+/).filter(function (x) { return x && x.indexOf('rzn') !== 0; }).slice(0, 2);
      if (c.length) p += '.' + c.join('.');
      var sib = el.parentNode ? [].filter.call(el.parentNode.children, function (s) { return s.tagName === el.tagName; }) : [];
      if (sib.length > 1) p += ':nth-of-type(' + (sib.indexOf(el) + 1) + ')';
      parts.unshift(p); el = el.parentNode;
    }
    return parts.join(' > ');
  };
  var textOf = function (el) {
    var t = (el.getAttribute('alt') || el.getAttribute('aria-label') || el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t && el.tagName === 'IMG') t = (el.getAttribute('src') || '').split('/').pop();
    return t.slice(0, 60);
  };
  var find = function (n) { try { return document.querySelector(n.sel); } catch (e) { return null; } };

  var place = function () {
    pins.forEach(function (p) {
      var el = find(p.note), x, y;
      if (el && el.getClientRects().length) { var r = el.getBoundingClientRect(); x = r.left + scrollX + r.width * p.note.fx; y = r.top + scrollY + r.height * p.note.fy; }
      else { x = p.note.px; y = p.note.py; }
      p.el.style.left = x + 'px'; p.el.style.top = y + 'px';
    });
  };
  var draw = function () {
    pins.forEach(function (p) { p.el.remove(); }); pins = [];
    notes.forEach(function (n, i) {
      if (n.page !== page) return;
      var b = mk('button', 'rzn rzn-pin', String(i + 1)); b.type = 'button'; b.setAttribute('aria-label', 'הערה ' + (i + 1));
      b.addEventListener('click', function (e) { e.stopPropagation(); open(n); });
      document.body.appendChild(b); pins.push({ el: b, note: n });
    });
    place(); count();
  };

  var box = null;
  var close = function () { if (box) { box.remove(); box = null; } var h = document.querySelector('.rzn-hl'); if (h) h.classList.remove('rzn-hl'); editing = null; };
  var open = function (n, isNew) {
    close(); editing = n;
    var el = find(n); if (el) el.classList.add('rzn-hl');
    box = mk('div', 'rzn rzn-box'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'הערה');
    box.appendChild(mk('b', '', n.text ? '״' + n.text + '״' : n.sel));
    var ta = mk('textarea', ''); ta.value = n.note || ''; ta.placeholder = 'מה לשנות כאן?'; ta.setAttribute('aria-label', 'ההערה');
    var row = mk('div', 'rzn-row'), ok = mk('button', 'rzn-ok', 'שמירה'), no = mk('button', '', 'ביטול'), del = mk('button', 'rzn-del', 'מחיקה');
    ok.type = no.type = del.type = 'button';
    ok.addEventListener('click', function () {
      var v = ta.value.trim(); if (!v) { ta.focus(); return; }
      n.note = v; if (isNew) notes.push(n); save(); close(); draw(); toast('נשמר');
    });
    no.addEventListener('click', close);
    del.addEventListener('click', function () { var i = notes.indexOf(n); if (i > -1) notes.splice(i, 1); save(); close(); draw(); });
    row.appendChild(ok); row.appendChild(no); if (!isNew) row.appendChild(del);
    box.appendChild(ta); box.appendChild(row); document.body.appendChild(box);
    setTimeout(function () { ta.focus(); }, 30);
  };

  var setPick = function (on) {
    picking = on; bMark.setAttribute('aria-pressed', String(on)); bMark.textContent = on ? 'לחץ על המקום' : 'סימון';
    document.documentElement.classList.toggle('rzn-pick', on);
  };
  /* Capture phase, so the tap marks the spot instead of following the link or opening the card. */
  var onPick = function (e) {
    if (!picking) return;
    var t = e.target; if (!t || !t.closest || t.closest('.rzn')) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (e.type !== 'click') return;
    var r = t.getBoundingClientRect();
    setPick(false);
    open({ page: page, sel: selOf(t), text: textOf(t), fx: r.width ? Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) : .5, fy: r.height ? Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) : .5,
      px: Math.round(e.clientX + scrollX), py: Math.round(e.clientY + scrollY), w: innerWidth, note: '' }, true);
  };
  ['click', 'pointerdown', 'mousedown', 'touchend'].forEach(function (ev) {
    document.addEventListener(ev, ev === 'click' ? onPick : function (e) { if (picking && e.target.closest && !e.target.closest('.rzn') && ev !== 'touchend') e.stopPropagation(); }, true);
  });

  bMark.addEventListener('click', function () { close(); setPick(!picking); });
  bX.addEventListener('click', function () {
    try { localStorage.removeItem(site + '-notes-on'); } catch (e) {}
    history.replaceState(null, '', location.pathname); location.reload();
  });
  bCopy.addEventListener('click', function () {
    if (!notes.length) { toast('אין עדיין הערות'); return; }
    var out = 'הערות על ' + location.host + ' (' + site + ')\n' + notes.map(function (n, i) {
      return (i + 1) + '. [' + n.page + '] ' + (n.w < 768 ? 'מובייל' : 'מחשב') + ' ' + n.w + 'px\n   איפה: ' + n.sel + (n.text ? '\n   טקסט: "' + n.text + '"' : '') + '\n   הערה: ' + n.note;
    }).join('\n');
    var done = function () { toast('הועתק · הדבק לי בצ׳אט'); };
    var manual = function () {
      close(); box = mk('div', 'rzn rzn-box'); var ta = mk('textarea', ''); ta.value = out; ta.readOnly = true; ta.style.minHeight = '180px'; ta.style.direction = 'rtl';
      var no = mk('button', '', 'סגירה'); no.type = 'button'; no.addEventListener('click', close);
      box.appendChild(mk('b', '', 'סמן הכול והעתק')); box.appendChild(ta); var row = mk('div', 'rzn-row'); row.appendChild(no); box.appendChild(row);
      document.body.appendChild(box); ta.focus(); ta.select();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(out).then(done, manual); else manual();
  });

  addEventListener('resize', place); addEventListener('load', place);
  setInterval(place, 600);
  draw();
})();
