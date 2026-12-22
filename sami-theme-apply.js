/* يطبّق باليت الزائر على <html data-palette> — ١٦ لون، مع احترام الوضع الليلي/النهاري.
   لو الزائر مااختارش لون، مابنلمسش حاجة: الموقع يفضل بشكله الافتراضي. */
(function () {
  var KEY = 'sami:theme', OLD = 'sami.theme', MODE = 'sami:mode';
  var DARK = { night: 1, graphite: 1, plum: 1, forest: 1, ocean: 1 };
  var KNOWN = { night:1, graphite:1, plum:1, forest:1, sky:1, cream:1, mint:1, rose:1, ocean:1, sand:1, lavender:1, peach:1, slate:1, warmgray:1, coolgray:1, paper:1 };
  var lastLight = 'sky', lockUntil = 0;
  function read() {
    try {
      var t = localStorage.getItem(KEY) || localStorage.getItem(OLD);
      return KNOWN[t] ? t : null;
    } catch (e) { return null; }
  }
  function set(t) { if (t && KNOWN[t]) document.documentElement.setAttribute('data-palette', t); }
  function cur() { return document.documentElement.getAttribute('data-palette'); }
  set(read());
  function readMode(){ try{ return localStorage.getItem(MODE) || ''; }catch(e){ return ''; } }
  function saveMode(m){ try{ if(m) localStorage.setItem(MODE,m); else localStorage.removeItem(MODE); }catch(e){} }
  function applyMode(){
    var m = readMode();
    if (m === 'dark') {
      var c = cur();
      if (!c || !DARK[c]) set('night');
      document.documentElement.setAttribute('data-theme','dark');
    } else if (m === 'light') {
      var c2 = cur();
      if (c2 && DARK[c2]) set(lastLight || 'sky');
      document.documentElement.setAttribute('data-theme','light');
    }
  }
  applyMode();
  document.addEventListener('sami:theme', function (e) {
    var t = e && e.detail && e.detail.theme;
    if (!t || !KNOWN[t]) return;
    if (Date.now() < lockUntil) { set(cur() || t); return; }
    if (!DARK[t]) lastLight = t;
    set(t);
    try { localStorage.setItem(KEY, t); localStorage.removeItem(OLD); } catch (err) {}
  });
  function save(t) { try { localStorage.setItem(KEY, t); localStorage.removeItem(OLD); } catch (e) {} }
  /* زرار المظهر (القمر/الشمس) في الرأس: يبدّل بين باليت غامق وباليت فاتح */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (!t.closest('#themeBtn')) return;
    var c = cur() || read() || 'sky';
    var target;
    if (DARK[c]) {
      if (lastLight) { target = lastLight; }
      else { document.documentElement.removeAttribute('data-palette'); try { localStorage.removeItem(KEY); } catch (e) {} target = null; }
    }
    else { lastLight = cur() || null; target = 'night'; }
    if (!target) { lockUntil = Date.now() + 900; return; }
    lockUntil = Date.now() + 900;
    set(target); save(target);
    saveMode(DARK[target] ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', DARK[target] ? 'dark' : 'light');
    /* نأكّد الاختيار بعد ما أي سكربت تاني يحاول يرجّعه */
    setTimeout(function () { if (Date.now() < lockUntil) set(target); }, 80);
    setTimeout(function () { if (Date.now() < lockUntil) set(target); }, 450);
  }, true);
  try {
    new MutationObserver(function () {
      var a = document.documentElement.getAttribute('data-theme');
      var c = cur();
      if (!c) return;
      if (a === 'dark') { saveMode('dark'); if (!DARK[c]) { lastLight = c; set('night'); } return; }
      if (a === 'light') {
        if (Date.now() < lockUntil) return;
        saveMode('light');
        if (DARK[c]) set(lastLight || 'sky');
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  } catch (e) {}
  /* حارس الاختيار: لو أي سكربت تاني غيّر الباليت من غير ما الزائر يضغط، نرجّع اختياره */
  try {
    var guard = new MutationObserver(function () {
      if (Date.now() < lockUntil) return;
      var want = read();
      if (!want) return;
      if (document.documentElement.getAttribute('data-palette') !== want) {
        document.documentElement.setAttribute('data-palette', want);
      }
    });
    guard.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette'] });
    setTimeout(function () { set(read()); }, 200);
    setTimeout(function () { set(read()); }, 900);
  } catch (e) {}
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { set(read()); });
  }
})();
