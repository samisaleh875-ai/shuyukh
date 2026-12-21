/* sami-theme-bridge.js — يوصّل اختيار لون الزائر بمتغيرات الموقع نفسها
   (--bg, --bg2, --card, --txt, --mut, --line) عشان اللون يتغيّر فعلًا مهما كانت طبقة الثيم المشتركة.
   يستخدم نفس ألوان الباليت الأصلية: bronze/gold/emerald/sky/sand/olive/rose/amber/turquoise/navy/violet/charcoal/night
   ويحترم الوضع الليلي/النهاري، ويحفظ الاختيار في localStorage. */
(function () {
  var SWATCH = {
    bronze: ['#f6f0e4', '#8a5a30'], gold: ['#f7f2e6', '#C9A227'], emerald: ['#f2f6f2', '#0b5a46'],
    sky: ['#e9f4fb', '#17607e'], sand: ['#f7f0e2', '#886933'], olive: ['#f5f6ec', '#5f6b2a'],
    rose: ['#fdf1f3', '#9d3b52'], amber: ['#fdf6e8', '#9b6018'], turquoise: ['#eefaf8', '#0f6f6a'],
    navy: ['#101a2b', '#3a6ea5'], violet: ['#f4f1fb', '#5b3f9e'], charcoal: ['#1b1d20', '#62707b'],
    night: ['#0f1620', '#D8C39A']
  };
  var DARK_PALETTES = { night: 1, navy: 1, charcoal: 1 };
  var KEY = 'sami.a11y.v2';
  var THEME_KEY = 'sami:theme';

  function hex2rgb(h) {
    h = (h || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }
  function rgb2hex(r) {
    return '#' + r.map(function (v) { var s = Math.max(0, Math.min(255, Math.round(v))).toString(16); return s.length === 1 ? '0' + s : s; }).join('');
  }
  function mix(a, b, t) {
    var A = hex2rgb(a), B = hex2rgb(b);
    return rgb2hex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
  }

  function readState() {
    var st = {};
    try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    var root = document.documentElement;
    var palette = st.palette || root.getAttribute('data-jqt') || 'bronze';
    if (!SWATCH[palette]) palette = 'bronze';
    var dark = false;
    if (st.appearance === 'dark' || st.dark === true) dark = true;
    if (root.getAttribute('data-jqdark') === '1' || root.getAttribute('data-theme') === 'dark') dark = true;
    if (DARK_PALETTES[palette]) dark = true;
    return { palette: palette, dark: dark };
  }

  function apply() {
    var s = readState();
    var sw = SWATCH[s.palette];
    var bg = s.dark ? (DARK_PALETTES[s.palette] ? sw[0] : mix(sw[1], '#0b0f14', 0.72)) : sw[0];
    var bg2 = s.dark ? mix(bg, '#ffffff', 0.06) : mix(sw[0], sw[1], 0.10);
    var card = s.dark ? mix(bg, '#ffffff', 0.09) : '#fffdf8';
    var txt = s.dark ? '#e9eef5' : '#1f2a33';
    var mut = s.dark ? '#a7b3c0' : '#48606f';
    var line = s.dark ? 'rgba(255,255,255,.16)' : mix(sw[1], '#ffffff', 0.78);
    var css = ':root{--bg:' + bg + '!important;--bg2:' + bg2 + '!important;--card:' + card + '!important;'
      + '--card2:' + card + '!important;--txt:' + txt + '!important;--mut:' + mut + '!important;'
      + '--line:' + line + '!important;--accent:' + sw[1] + '!important;--brand:' + sw[1] + '!important}'
      + 'html{background:' + bg + '!important}'
      + 'body{background-color:' + bg + '!important;color:' + txt + '!important}';
    var el = document.getElementById('sami-bridge');
    if (!el) {
      el = document.createElement('style');
      el.id = 'sami-bridge';
      document.head.appendChild(el);
    }
    if (el.textContent !== css) el.textContent = css;
    document.documentElement.setAttribute('data-bridge-palette', s.palette);
    document.documentElement.setAttribute('data-bridge-dark', s.dark ? '1' : '0');
  }

  function boot() {
    apply();
    // أي تغيير في سمات الثيم أو في التخزين يعيد التطبيق
    try {
      new MutationObserver(apply).observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-jqt', 'data-jqdark', 'data-theme', 'data-color']
      });
    } catch (e) {}
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest('.sc-sw,.sc-btn,.sc-dark,.sc-light,[data-palette],[data-jqdark]')) {
        setTimeout(apply, 60); setTimeout(apply, 400);
      }
    }, true);
    window.addEventListener('storage', function (e) { if (!e.key || e.key === KEY || e.key === THEME_KEY) apply(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
