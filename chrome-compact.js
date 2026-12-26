/* بحث الموبايل: أيقونة ٤٤×٤٤ في الهيدر، والخانة تفتح كبيرة وواضحة */
(function () {
  'use strict';
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var top = document.querySelector('header.top .top-in');
    var search = document.querySelector('header.top .search');
    if (!top || !search) return;
    if (document.querySelector('.q-toggle')) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'q-toggle';
    btn.setAttribute('aria-label', 'بحث');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" width="24" height="24" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round"><circle cx="11" cy="11" r="7"></circle><path d="M16.2 16.2 21 21"></path></svg>';
    var tools = top.querySelector('.tools');
    if (tools) top.insertBefore(btn, tools); else top.appendChild(btn);

    var bd = document.createElement('div');
    bd.className = 'q-backdrop';
    document.body.appendChild(bd);

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'q-close';
    close.setAttribute('aria-label', 'إغلاق البحث');
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round"><path d="M6 6l12 12M18 6 6 18"></path></svg>';
    search.appendChild(close);

    var home = search.parentNode;
    function open() {
      document.body.appendChild(search);
      document.body.classList.add('q-open');
      btn.setAttribute('aria-expanded', 'true');
      var q = document.getElementById('q');
      if (q) setTimeout(function () { try { q.focus(); } catch (e) {} }, 40);
    }
    function shut() {
      document.body.classList.remove('q-open');
      if (home && search.parentNode === document.body) home.insertBefore(search, btn);
      btn.setAttribute('aria-expanded', 'false');
    }
    btn.addEventListener('click', function () {
      if (document.body.classList.contains('q-open')) shut(); else open();
    });
    close.addEventListener('click', shut);
    bd.addEventListener('click', shut);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  });
})();

/* شريط شبكة المعرفة — نفس المكوّن بتاع جَنَّة، بيظهر على الشيوخ بس.
   الملف نفسه /shuyukh/network-bar.js · shadow DOM · مش بيتأثر بأنماط الموقع. */
(function () {
  'use strict';
  if (window.__samiNetBarBoot) return;
  window.__samiNetBarBoot = 1;
  try {
    if (!document.querySelector('script[src*="network-bar.js"]')) {
      var sc = document.createElement('script');
      sc.src = '/shuyukh/network-bar.js?v=20261225a';
      sc.defer = true;
      (document.head || document.documentElement).appendChild(sc);
    }
    function put() {
      if (document.querySelector('sami-net-bar')) return;
      var el = document.createElement('sami-net-bar');
      el.setAttribute('current', 'shuyukh');
      var host = document.querySelector('header.top') || document.querySelector('header') || document.querySelector('.jn-bar');
      if (host && host.parentNode) { host.parentNode.insertBefore(el, host.nextSibling); return; }
      if (document.body) document.body.insertBefore(el, document.body.firstChild);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put); else put();
    setTimeout(put, 400);
    window.addEventListener('load', put);
  } catch (e) {}
})();

/* التحديث يظهر على طول: service worker + فحص نسخة (القيمة في الـHTML احتياطي) */
(function () {
  'use strict';
  /* مفيش service worker — اتشال بقرار ٢٥ ديسمبر: التحديث يظهر على طول */
  fetch('/shuyukh/version.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (v) {
      if (!v || !v.build) return;
      var seen = null;
      try { seen = sessionStorage.getItem('bld:/shuyukh/'); sessionStorage.setItem('bld:/shuyukh/', v.build); } catch (e) { return; }
      if (seen && seen !== v.build) { try { location.reload(); } catch (e) {} }
    })
    .catch(function () {});
})();

/* لوحة الأدوات المشتركة: زرار في صف أدوات الهيدر (جنب الألوان واللغة)، واللوحة بتتركّب
   جوه السلوت ده — مش عايمة ومش جوه أي عنصر فيه backdrop-filter. */
(function () {
  function mountA11y() {
    var tools = document.querySelector('header.top .tools') || document.querySelector('header.top .top-in');
    if (!tools || document.getElementById('accessibility-slot')) return;
    var slot = document.createElement('span');
    slot.id = 'accessibility-slot';
    slot.className = 'a11y-slot';
    tools.appendChild(slot);
    if (document.querySelector('script[data-a11y]')) return;
    var s = document.createElement('script');
    s.src = '/shuyukh/sami-a11y.js?v=20261226a11y';
    s.defer = true;
    s.setAttribute('data-mount', 'accessibility-slot');
    s.setAttribute('data-a11y', '1');
    document.body.appendChild(s);
  }
  if (document.readyState !== 'loading') mountA11y();
  else document.addEventListener('DOMContentLoaded', mountA11y);
})();
