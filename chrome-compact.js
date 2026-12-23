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
