/* نواة البحث الموحّد — بتستخدمها صفحة /search/ واختبارات الدقة */
(function (root) {
  var AR_MAP = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ة': 'ه', 'ى': 'ي', 'ؤ': 'و', 'ئ': 'ي' };
  function norm(s) {
    s = String(s == null ? '' : s);
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
    s = s.replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
    s = s.replace(/[أإآٱةىؤئ]/g, function (c) { return AR_MAP[c] || c; });
    s = s.replace(/(^|\s)ابن(?=\s|$)/g, '$1بن');
    s = s.replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g, ' ');
    return s.replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function tokens(q) { return norm(q).split(' ').filter(Boolean); }
  function score(text, qTokens) {
    var t = norm(text);
    if (!t || !qTokens.length) return 0;
    var full = qTokens.join(' ');
    var s = 0;
    if (t === full) s += 100;
    if (t.indexOf(full) === 0) s += 60;
    if (t.indexOf(' ' + full) > -1) s += 40;
    if (t.indexOf(full) > -1) s += 25;
    var hits = 0;
    for (var i = 0; i < qTokens.length; i++) {
      var tok = qTokens[i];
      if (t.indexOf(tok) === 0) { s += 14; hits++; }
      else if (t.indexOf(' ' + tok) > -1) { s += 10; hits++; }
      else if (t.indexOf(tok) > -1) { s += 6; hits++; }
    }
    if (hits === qTokens.length) s += 8;
    return s;
  }
  function search(index, query, opts) {
    opts = opts || {};
    var q = tokens(query);
    var out = [];
    if (!q.length) return out;
    var max = opts.limit || 20;
    (index.scholars || []).forEach(function (s) {
      var bare = String(s.name || '').replace(/^(?:الشيخ|الشيخة|الإمام|الحافظ|الدكتور|الأستاذ|د\.|أ\.د\.)\s*/, '');
      var sc = Math.max(score(s.name + ' ' + (s.tag || '') + ' ' + (s.aliases || ''), q), score(bare, q));
      var bareTokens = norm(bare).split(' ');
      if (q.length && bareTokens[bareTokens.length - 1] === q[q.length - 1]) sc += 25;
      if (sc > 0) out.push({ type: 'sheikh', title: s.name, sub: s.tag || '', url: s.url, score: sc + 40 });
    });
    (index.series || []).forEach(function (s) {
      var sc = score(s.title + ' ' + (s.sname || ''), q);
      if (sc > 0) out.push({ type: 'series', title: s.title, sub: s.sname || '', url: s.url, score: sc });
    });
    (opts.episodes || []).forEach(function (e) {
      var sc = score(e[3], q);
      if (sc > 0) out.push({ type: 'episode', title: e[3], sub: e[4] || '', url: '/episode/?v=' + encodeURIComponent(e[0]), score: sc - 6 });
    });
    out.sort(function (a, b) { return b.score - a.score || String(a.title).localeCompare(String(b.title), 'ar'); });
    return out.slice(0, max);
  }
  root.SearchCore = { norm: norm, tokens: tokens, score: score, search: search };
})(typeof window !== 'undefined' ? window : globalThis);
