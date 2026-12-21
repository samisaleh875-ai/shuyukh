/* يطبّق باليت الزائر على <html data-palette> — ١٦ لون، مع احترام الوضع الليلي/النهاري.
   لو الزائر مااختارش لون، مابنلمسش حاجة: الموقع يفضل بشكله الافتراضي. */
(function () {
  var KEY = 'sami:theme', OLD = 'sami.theme';
  var DARK = { night: 1, graphite: 1, plum: 1, forest: 1, ocean: 1 };
  var KNOWN = { night:1, graphite:1, plum:1, forest:1, sky:1, cream:1, mint:1, rose:1, ocean:1, sand:1, lavender:1, peach:1, slate:1, warmgray:1, coolgray:1, paper:1 };
  var lastLight = 'sky';
  function read() {
    try {
      var t = localStorage.getItem(KEY) || localStorage.getItem(OLD);
      return KNOWN[t] ? t : null;
    } catch (e) { return null; }
  }
  function set(t) { if (t && KNOWN[t]) document.documentElement.setAttribute('data-palette', t); }
  function cur() { return document.documentElement.getAttribute('data-palette'); }
  set(read());
  document.addEventListener('sami:theme', function (e) {
    var t = e && e.detail && e.detail.theme;
    if (!t || !KNOWN[t]) return;
    if (!DARK[t]) lastLight = t;
    set(t);
    try { localStorage.setItem(KEY, t); localStorage.removeItem(OLD); } catch (err) {}
  });
  try {
    new MutationObserver(function () {
      var a = document.documentElement.getAttribute('data-theme');
      var c = cur();
      if (!c) return;
      if (a === 'dark' && !DARK[c]) { lastLight = c; set('night'); }
      else if (a === 'light' && DARK[c]) { set(lastLight || 'sky'); }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  } catch (e) {}
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { set(read()); });
  }
})();
