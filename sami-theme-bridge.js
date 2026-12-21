/* sami-theme-bridge.js — يوصّل اختيار لون الزائر بمتغيرات الموقع نفسها
   (--bg, --bg2, --card, --txt, --mut, --line, --accent).
   بيستخدم نفس ألوان الباليت اللي في الموقع (data-k) — مفيش ألوان مخترعة.
   بيحفظ الاختيار في localStorage، وبيحترم الوضع الليلي/النهاري. */
(function () {
  var PAL = {
    night:    ['#070d15', '#4ec3ff'],
    graphite: ['#14181c', '#7dc8ff'],
    plum:     ['#120d1f', '#b89cff'],
    forest:   ['#08150f', '#61d6a1'],
    ocean:    ['#0b3a53', '#80e3ff'],
    sky:      ['#eaf4fb', '#0b5d89'],
    cream:    ['#f7f5f0', '#1d5e89'],
    mint:     ['#e9f7f1', '#0e7955'],
    rose:     ['#fdf0f2', '#9a2a4c'],
    sand:     ['#fdf3e0', '#895900'],
    lavender: ['#f3f0ff', '#5a3eb6'],
    peach:    ['#fff1e8', '#a64912'],
    slate:    ['#eef1f4', '#2a5a79'],
    warmgray: ['#f2f0ec', '#395e79'],
    coolgray: ['#eceff2', '#26556e'],
    paper:    ['#fbfaf7', '#2f5e6a'],
    bronze:   ['#f6f0e4', '#8a5a30'],
    gold:     ['#f7f2e6', '#C9A227'],
    emerald:  ['#f2f6f2', '#0b5a46'],
    olive:    ['#f5f6ec', '#5f6b2a'],
    amber:    ['#fdf6e8', '#9b6018'],
    turquoise:['#eefaf8', '#0f6f6a'],
    navy:     ['#101a2b', '#3a6ea5'],
    violet:   ['#f4f1fb', '#5b3f9e'],
    charcoal: ['#1b1d20', '#62707b']
  };
  var KEY = 'sami.theme.bridge.v1';
  var A11Y = 'sami.a11y.v2';

  function hex2rgb(h) {
    h = (h || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }
  function rgb2hex(r) {
    return '#' + r.map(function (v) { var s = Math.max(0, Math.min(255, Math.round(v))).toString(16); return s.length === 1 ? '0' + s : s; }).join('');
  }
  function mix(a, b, t) { var A = hex2rgb(a), B = hex2rgb(b); return rgb2hex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); }
  function lum(hex) { var c = hex2rgb(hex); return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
  function toHex(css) {
    if (!css) return null;
    var m = css.match(/rgba?\(([^)]+)\)/);
    if (!m) return css.charAt(0) === '#' ? css : null;
    var p = m[1].split(',').map(function (x) { return parseFloat(x); });
    return rgb2hex(p);
  }

  function state() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  function apply() {
    var s = state();
    var k = s.k || 'bronze';
    var pair = PAL[k] || PAL.bronze;
    var base = s.bg || pair[0];
    var accent = s.accent || pair[1];
    var dark = (typeof s.dark === 'boolean') ? s.dark : lum(base) < 0.45;
    var bg = base;
    if (!dark && s.forceDark) bg = mix(accent, '#0b0f14', 0.78);
    if (dark && lum(base) > 0.6) bg = mix(accent, '#0b0f14', 0.78);
    var isDark = lum(bg) < 0.45;
    var bg2 = isDark ? mix(bg, '#ffffff', 0.07) : mix(bg, accent, 0.10);
    var card = isDark ? mix(bg, '#ffffff', 0.10) : '#fffdf8';
    var txt = isDark ? '#e9eef5' : '#1f2a33';
    var mut = isDark ? '#a7b3c0' : '#48606f';
    var line = isDark ? 'rgba(255,255,255,.16)' : mix(accent, '#ffffff', 0.78);
    var css = ':root{--bg:' + bg + '!important;--bg2:' + bg2 + '!important;--card:' + card + '!important;'
      + '--card2:' + card + '!important;--txt:' + txt + '!important;--mut:' + mut + '!important;'
      + '--line:' + line + '!important;--accent:' + accent + '!important;--brand:' + accent + '!important}'
      + 'html{background:' + bg + '!important}'
      + 'body{background-color:' + bg + '!important;color:' + txt + '!important}';
    var el = document.getElementById('sami-bridge');
    if (!el) { el = document.createElement('style'); el.id = 'sami-bridge'; document.head.appendChild(el); }
    if (el.textContent !== css) el.textContent = css;
    document.documentElement.setAttribute('data-bridge-palette', k);
    document.documentElement.setAttribute('data-bridge-dark', isDark ? '1' : '0');
  }

  function pick(sw) {
    var k = sw.getAttribute('data-k') || '';
    var bg = toHex(sw.style.background || getComputedStyle(sw).backgroundColor);
    var i = sw.querySelector('i');
    var accent = i ? toHex(i.style.background || getComputedStyle(i).backgroundColor) : null;
    var s = state();
    s.k = k || s.k;
    s.bg = bg || (PAL[s.k] || PAL.bronze)[0];
    s.accent = accent || (PAL[s.k] || PAL.bronze)[1];
    s.dark = lum(s.bg) < 0.45;
    save(s);
    apply();
  }

  function boot() {
    apply();
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var sw = t.closest('.sc-sw');
      if (sw) { pick(sw); setTimeout(apply, 80); setTimeout(apply, 500); return; }
      var btn = t.closest('.sc-btn,.sc-dark,.sc-light,[data-jqdark]');
      if (btn) { setTimeout(apply, 80); setTimeout(apply, 500); }
    }, true);
    try {
      new MutationObserver(function () { setTimeout(apply, 30); }).observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-jqt', 'data-jqdark', 'data-theme', 'data-color']
      });
    } catch (e) {}
    window.addEventListener('storage', function (e) { if (!e.key || e.key === KEY || e.key === A11Y) apply(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
