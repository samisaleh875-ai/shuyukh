/* يطبّق السمة على <html data-theme> فورًا (قبل الرسم) */
(function () {
  var KEY = 'sami:theme', OLD = 'sami.theme', DEF = 'sky';
  function read() { try { return localStorage.getItem(KEY) || localStorage.getItem(OLD) || DEF; } catch (e) { return DEF; } }
  function apply(t) { document.documentElement.setAttribute('data-theme', t || DEF); }
  apply(read());
  document.addEventListener('sami:theme', function (e) {
    var t = e && e.detail && e.detail.theme; apply(t);
    try { if (t) { localStorage.setItem(KEY, t); localStorage.removeItem(OLD); } } catch (err) {}
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(read()); });
})();
