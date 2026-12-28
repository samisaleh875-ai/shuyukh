#!/usr/bin/env node
/*
 * مولد الصفحات الثابتة لموقع «موسوعة الشيوخ» (samisaleh875-ai.github.io/shuyukh)
 * ---------------------------------------------------------------
 * يقرأ: sheikhs-data.js + sections.json + MANIFEST من index.html + ملفات e*.json
 * ينتج:
 *   /site.css                        ستايل الموقع نفسه للصفحات الثابتة
 *   /sheikh/ و /sheikh/<id>/          فهرس الشيوخ + صفحة لكل شيخ
 *   /series/<عنوان-عربي>/             صفحة لكل سلسلة بقائمة الحلقات
 *   /sections/ و /section/<id>/       الأقسام العلمية
 *   /latest/                          آخر الإضافات (additions.json)
 *   /suggest/ و /report/              فورمات مقترح شيخ وبلاغ لينك مكسور
 *   /sitemap.xml، /robots.txt، وروابط تحويل HTML ثابتة
 *   /sections-data.js                 خريطة الأقسام لموقع SPA
 *   (اختياري) /inbox-xxxx/            صفحة قراءة الرسايل لو forms.local.json موجود
 *
 * التشغيل:  node build-static.js
 */
'use strict';
const SEC_META = '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: https:; font-src \'self\' data:; connect-src \'self\' https:; media-src \'self\' https:; frame-src \'self\' https://www.youtube.com https://www.youtube-nocookie.com; base-uri \'self\'; form-action \'self\'">\n<meta name="referrer" content="strict-origin-when-cross-origin">\n';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SITE = 'https://samisaleh875-ai.github.io/shuyukh';
const TODAY = new Date().toISOString().slice(0, 10);
let BUILD_HASH = '';

const availability = JSON.parse(fs.readFileSync(path.join(ROOT, 'episode-availability.json'), 'utf8'));
const unavailable = Object.fromEntries(Object.entries(availability.unavailable).filter(([id, reason]) => /^[a-zA-Z0-9_-]{11}$/.test(id) && ['private','removed','recording'].includes(reason)));
const availabilityLabel = reason => reason === 'private' ? 'فيديو خاص على يوتيوب' : (reason === 'removed' ? 'الفيديو مش متاح على يوتيوب' : 'تسجيل البث غير متاح على يوتيوب');
const checkTime = typeof availability.checked === 'string' ? Date.parse(availability.checked + 'T00:00:00Z') : NaN;
const checked = Number.isFinite(checkTime) && new Date(checkTime).toISOString().slice(0, 10) === availability.checked && availability.checked <= TODAY ? availability.checked : '';
const availabilityJs = 'window.__EPISODE_AVAILABILITY__=' + JSON.stringify(unavailable) + ';window.__EPISODE_CHECK_DATE__=' + JSON.stringify(checked) + ';';
fs.writeFileSync(path.join(ROOT, 'episode-availability.js'), availabilityJs);


/* ---------------- البيانات ---------------- */
const rawSheikhs = fs.readFileSync(path.join(ROOT, 'sheikhs-data.js'), 'utf8');
const SHEIKHS = JSON.parse(rawSheikhs.slice(rawSheikhs.indexOf('['), rawSheikhs.lastIndexOf(']') + 1));
const SHEIKH_BY_ID = {};
SHEIKHS.forEach(sh => { SHEIKH_BY_ID[sh.id] = sh; });
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const appJsPath = path.join(ROOT, 'sh-app.js');
const appJs = fs.existsSync(appJsPath) ? fs.readFileSync(appJsPath, 'utf8') : '';
const MANIFEST = JSON.parse((indexHtml.match(/var MANIFEST = (\{.*?\});/s) || appJs.match(/var MANIFEST = (\{.*?\});/s))[1]);

/* ---------------- أدوات نصية ---------------- */
const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const ARD = '٠١٢٣٤٥٦٧٨٩';
/* كل رقم ظاهر للمستخدم عربي-هندي (قاعدة سامي) — والفاصل ٬ */
const ar = s => String(s == null ? '' : s).replace(/[0-9]/g, d => ARD[+d]);
const num = n => ar(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '٬'));
function plural(n, one, two, few, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return num(n) + ' ' + few;
  return num(n) + ' ' + many;
}
const pl = n => plural(n, 'حلقة واحدة', 'حلقتان', 'حلقات', 'حلقة');
const sl = n => plural(n, 'سلسلة واحدة', 'سلسلتان', 'سلاسل', 'سلسلة');
const shl = n => plural(n, 'شيخ واحد', 'شيخان', 'شيوخ', 'شيخًا');
const slWord = n => (n >= 3 && n <= 10) ? 'سلاسل' : 'سلسلة';
const NOTE_SEC = () => 'الأرقام جوه كل قسم خاصة بالقسم لوحده: السلسلة بتتحسب في كل قسم يدخله الشيخ، فمجموع أرقام الأقسام أكبر من عدد سلاسل الموسوعة. الرقم الكلي هو ' + num(SERIES.length) + ' سلسلة عند ' + num(SHEIKHS.length) + ' عالمًا وداعية، زي ما هو مكتوب على الرئيسية.';
const NOTE_ONE = () => 'عدد السلاسل هنا للقسم ده بس؛ السلسلة بتظهر في أكتر من قسم، فمجموع الأقسام أكبر من الرقم الكلي للموسوعة (' + num(SERIES.length) + ' سلسلة).';
const plWord = n => (n >= 3 && n <= 10) ? 'حلقات' : 'حلقة';

/* ---------- تنظيف عناوين الحلقات من بقايا يوتيوب ---------- */
const HONORIFIC_WORDS = ['الشيخ', 'الشيخان', 'الدكتور', 'الدكتورة', 'د', 'أ', 'أ.', 'د.', 'أ.د', 'أ.د.', 'فضيلة', 'العلامة', 'الإمام', 'المهندس', 'الحاج', 'الأستاذ', 'استاذ'];
let HONORIFIC = null;
function normWords(s) {
  return String(s || '')
    .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function honorificSet() {
  if (!HONORIFIC) HONORIFIC = new Set(HONORIFIC_WORDS.map(w => normWords(w)).filter(Boolean));
  return HONORIFIC;
}
const isHonorific = w => honorificSet().has(w);
function nameWords(name) {
  return new Set(normWords(name).split(' ').filter(w => w && !isHonorific(w)));
}
function cleanTitle(title, sheikhName) {
  const raw = String(title == null ? '' : title).trim();
  if (!raw) return raw;
  const nset = nameWords(sheikhName);
  const parts = raw.split(/\s*\|+\s*/).map(p => p.trim()).filter(Boolean);
  const kept = [];
  for (const p of parts) {
    const noHash = p.replace(/#[^\s#|]*/g, ' ').replace(/\s+/g, ' ').trim();
    if (!noHash) continue;                                     // مقطع هاشتاجات فقط
    const words = normWords(noHash).split(' ').filter(Boolean).filter(w => !isHonorific(w));
    if (!words.length) continue;                               // ألقاب/علامات فقط
    if (nset.size && words.every(w => nset.has(w))) continue;  // اسم الشيخ فقط
    kept.push(noHash);
  }
  let out = kept.join(' | ').replace(/\s*#+\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
  out = out.replace(/^[\s|]+|[\s|]+$/g, '').trim();
  if (!out) {
    out = parts.map(p => p.replace(/#[^\s#|]*/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ').trim();
  }
  return out || raw;
}

/* ---------- روابط عربية للسلاسل ---------- */
function arabicSlug(title) {
  let s = String(title || '')
    .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  if (s.length > 70) {
    let cut = s.slice(0, 70);
    const d = cut.lastIndexOf('-');
    if (d > 30) cut = cut.slice(0, d);
    s = cut.replace(/-+$/g, '');
  }
  return s;
}
function oldSlugOfPid(pid) {
  let s = String(pid).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return s || 'series';
}

/* ---------------- الحلقات ---------------- */
const EP_CACHE = {};
function episodesFor(sid) {
  if (EP_CACHE[sid]) return EP_CACHE[sid];
  const m = MANIFEST[sid];
  let acc = [];
  if (m && m.f) {
    for (const f of m.f) {
      const p = path.join(ROOT, f);
      if (!fs.existsSync(p)) continue;
      const j = JSON.parse(fs.readFileSync(p, 'utf8'));
      acc = acc.concat((j.d && j.d[sid]) || []);
    }
  }
  const byPid = {}, order = [];
  acc.forEach(s => {
    if (!byPid[s.p]) { byPid[s.p] = { t: s.t, g: s.g, p: s.p, n: 0, e: [] }; order.push(s.p); }
    byPid[s.p].e = byPid[s.p].e.concat(s.e || []);
    byPid[s.p].n += (s.n || (s.e || []).length);
  });
  const out = {};
  order.forEach(p => { out[p] = byPid[p]; });
  EP_CACHE[sid] = out;
  return out;
}

/* ---------- تنظيف ملفات e*.json نفسها ---------- */
function cleanDataFiles() {
  const files = fs.readdirSync(ROOT).filter(f => /^e\d+\.json$/.test(f));
  let changed = 0, total = 0;
  for (const f of files) {
    const p = path.join(ROOT, f);
    const j = JSON.parse(fs.readFileSync(p, 'utf8'));
    let dirty = false;
    for (const sid of Object.keys(j.d || {})) {
      const sh = SHEIKH_BY_ID[sid];
      const name = sh ? sh.name : '';
      for (const s of j.d[sid]) {
        for (const e of (s.e || [])) {
          if (!e || typeof e[1] !== 'string') continue;
          total++;
          const c = cleanTitle(e[1], name);
          if (c !== e[1]) { e[1] = c; dirty = true; changed++; }
        }
      }
    }
    if (dirty) fs.writeFileSync(p, JSON.stringify(j));
  }
  console.log('عناوين اتنضفت: ' + changed + ' من ' + total);
}
cleanDataFiles();

/* ---------- كتب مرجعية ---------- */
const CH_STATUS_PATH = path.join(ROOT, 'data', 'audit', 'channel-status.json');
const CH_STATUS = fs.existsSync(CH_STATUS_PATH) ? JSON.parse(fs.readFileSync(CH_STATUS_PATH, 'utf8')) : { checked: '', channels: {} };
const BOOKS_PATH = path.join(ROOT, 'books.json');
const BOOKS = fs.existsSync(BOOKS_PATH) ? (JSON.parse(fs.readFileSync(BOOKS_PATH, 'utf8')).items || []) : [];
function booksFor(sectionId) { return BOOKS.filter(b => (b.sections || []).indexOf(sectionId) > -1); }

/* ---------- فحص سلامة سكربتات index.html قبل النشر ---------- */
(function checkInlineScripts() {
  const blocks = [...indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  let bad = 0;
  blocks.forEach((code, i) => {
    try { new Function(code); } catch (e) { bad++; console.log('خطأ في سكربت index.html #' + i + ': ' + e.message); }
  });
  if (!bad) console.log('سكربتات index.html سليمة (' + blocks.length + ')');
})();

/* ---------------- الأقسام ---------------- */
const SEC_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'sections.json'), 'utf8'));
const SECS = SEC_DATA.sections;
const SEC_BY_ID = {};
SECS.forEach(s => { SEC_BY_ID[s.id] = s; });
/* ---------- قاموس نوع المادة: من مجموعة القناة نفسها، مش حكم مننا على المحتوى ---------- */
const MATERIAL_TYPES = {
  'سلاسل علمية': 'سلسلة علمية', 'سلاسل': 'سلسلة علمية', 'سلاسل وبرامج': 'سلسلة علمية',
  'دروس ومحاضرات': 'دروس ومحاضرات', 'محاضرات ودروس': 'دروس ومحاضرات', 'محاضرات ولقاءات': 'محاضرات ولقاءات',
  'شروح ودروس': 'شروح ودروس', 'المكتبة الكاملة': 'مكتبة صوتية',
  'خطب الجمعة': 'خطبة', 'خطب ومقالات': 'خطبة',
  'فتاوى': 'فتوى', 'فتاوى وأسئلة': 'فتوى', 'فقه وفتوى': 'فتوى', 'فقه': 'فقه', 'فقه ومعاملات': 'فقه',
  'تلاوات وتسجيلات': 'تلاوة', 'تسجيلات وحفلات': 'تلاوة', 'المصحف المرتل': 'تلاوة', 'المصحف المجود': 'تلاوة',
  'تفسير وقرآن': 'تفسير', 'تفسير وعلوم القرآن': 'تفسير', 'تفسير وتدبر': 'تفسير', 'تفسير السور': 'تفسير',
  'سور مفصلة': 'تفسير', 'تدبر وقرآن': 'تفسير', 'لمسات بيانية': 'تفسير',
  'رقائق وتزكية': 'تزكية', 'مهارات وخواطر': 'تزكية',
  'تربية وأخلاق': 'تربية', 'الأسرة والتربية': 'تربية',
  'سيرة وتاريخ': 'سيرة وتاريخ', 'سيرة': 'سيرة وتاريخ',
  'عقيدة ورد الشبهات': 'عقيدة',
  'برامج إيمانية': 'برنامج', 'برامج ودورات': 'برنامج', 'برامج': 'برنامج'
};
function materialOf(group) { return MATERIAL_TYPES[String(group || '').trim()] || 'غير مصنّف'; }
const SHEIKH_SECS = SEC_DATA.sheikhs;
function secsOf(sid) { return (SHEIKH_SECS[sid] || []).filter(id => SEC_BY_ID[id]); }
function secChipsHtml(sid, plain) {
  const ids = secsOf(sid);
  if (!ids.length) return '';
  return '<div class="secrow">' + ids.map(id => plain
    ? '<span class="secchip">' + esc(SEC_BY_ID[id].name) + '</span>'
    : '<a class="secchip" href="/section/' + id + '/">' + esc(SEC_BY_ID[id].name) + '</a>').join('') + '</div>';
}

/* ---------------- صفحة كتب مرجعية ---------------- */
function booksPage() {
  const url = SITE + '/books/';
  const title = 'موسوعة الشيوخ — كتب مرجعية';
  const desc = 'كتب مرجعية في التفسير والسيرة والفقه وعلوم القرآن، بلينك صفحة الناشر مباشرةً — الموقع مفيش فيه أي ملف مرفوع.';
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/sections/">الأقسام</a></div>\n';
  body += '<h3 class="sec">كتب مرجعية (' + num(BOOKS.length) + ')</h3>\n';
  body += '<p class="secsum">' + esc('الكتب هنا للتعريف فقط، وكل بطاقة بتوصل لصفحة الكتاب عند ناشره — مفيش أي نسخة مرفوعة على الموقع.') + '</p>\n';
  const bookTags = [...new Set(BOOKS.map(b => b.tag).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ar'));
  body += '<div class="book-tools"><label class="book-search-label" for="bookSearch">ابحث في الكتب</label><input id="bookSearch" type="search" class="book-search" placeholder="اكتب اسم الكتاب أو المؤلف أو الناشر…" autocomplete="off"><label class="book-filter-label" for="bookTagFilter">تصفية حسب المجال</label><select id="bookTagFilter" class="book-filter"><option value="">كل المجالات</option>' + bookTags.map(tag => '<option value="' + esc(tag) + '">' + esc(tag) + '</option>').join('') + '</select><p id="bookResults" class="book-results" role="status" aria-live="polite">عرض ' + num(BOOKS.length) + ' كتابًا</p></div>\n';
  body += '<div class="grid" id="bookGrid">\n';
  for (const b of BOOKS) {
    body += '<a class="sheikh book-card" data-search="' + esc([b.title,b.author,b.publisher,b.tag,b.bio].join(' ')) + '" data-tag="' + esc(b.tag || '') + '" href="/books/' + esc(b.id) + '/">'
      + '<div class="avatar" style="background:linear-gradient(135deg,#7c2d12,#3b0a06)">' + esc(b.title.charAt(0)) + '</div>'
      + '<div class="info"><h4>' + esc(b.title) + '</h4>'
      + '<div class="tag">' + esc(b.author) + ' — ' + esc(b.publisher) + '</div>'
      + '<div class="bio">' + esc(b.bio) + '</div>'
      + (b.isbn ? '<div class="tag">ISBN: ' + esc(b.isbn) + (b.parts ? ' • ' + num(b.parts) + ' جزء' : '') + (b.pages ? ' • ' + num(b.pages) + ' صفحة' : '') + '</div>' : '')
      + '</div></a>\n';
  }
  body += '</div>\n';
  body += '<p id="bookEmpty" class="book-empty" hidden>لا توجد كتب تطابق عبارة البحث. جرّب كلمة أخرى.</p>\n';
  body += '<script>(function(){var input=document.getElementById("bookSearch"),select=document.getElementById("bookTagFilter"),cards=[].slice.call(document.querySelectorAll(".book-card")),count=document.getElementById("bookResults"),empty=document.getElementById("bookEmpty");if(!input||!select)return;function filter(){var q=input.value.trim().toLocaleLowerCase(),tag=select.value,shown=0;cards.forEach(function(card){var textHit=!q||card.getAttribute("data-search").toLocaleLowerCase().indexOf(q)>-1,tagHit=!tag||card.getAttribute("data-tag")===tag,hit=textHit&&tagHit;card.hidden=!hit;if(hit)shown++;});count.textContent="عرض "+shown.toLocaleString("ar-EG")+" من "+cards.length.toLocaleString("ar-EG")+" كتابًا";empty.hidden=shown!==0;}input.addEventListener("input",filter);select.addEventListener("change",filter);})();</script>\n';
  body += '<div class="note">' + esc(RIGHTS) + '</div>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, url: url, inLanguage: 'ar' },
    breadcrumbs([['الرئيسية', '/'], ['كتب مرجعية', '/books/']])];
  return shell({ title, desc, canonical: url, body, ld, active: '' });
}

/* ---------------- آخر الإضافات ---------------- */
const ADD_PATH = path.join(ROOT, 'additions.json');
let ADDITIONS = { updated: TODAY, order: 0, series: {} };
if (fs.existsSync(ADD_PATH)) {
  try { ADDITIONS = JSON.parse(fs.readFileSync(ADD_PATH, 'utf8')); } catch (e) { /* ملف جديد */ }
}
if (!ADDITIONS.series) ADDITIONS.series = {};
if (!ADDITIONS.order) ADDITIONS.order = 0;

/* ---------- ترقيم الحلقات الأصلي وترتيبها (من المصدر، بلا تخمين) ---------- */
const AR_DIGIT_STR = '٠١٢٣٤٥٦٧٨٩';
function toEnDigits(s) { return String(s == null ? '' : s).replace(/[٠-٩]/g, d => String(AR_DIGIT_STR.indexOf(d))); }
const EP_NUM_PATTERNS = [
  { re: /الحلقة\s*([0-9]{1,4})/, name: 'الحلقة N' },
  { re: /(?:^|[^\d])([0-9]{1,4})\s*من\s*([0-9]{1,4})/, name: 'N من M' },
  { re: /^\s*([0-9]{1,4})\s*[-–.)]\s*/, name: 'N -' },
  { re: /[-–]\s*([0-9]{1,4})\s*[-–]/, name: '- N -' },
  { re: /\s([0-9]{1,4})\s*$/, name: 'N' }
];
function epNumber(title) {
  const t = toEnDigits(title);
  for (const p of EP_NUM_PATTERNS) {
    const m = t.match(p.re);
    if (m) return { n: +m[1], pattern: p.name };
  }
  return null;
}
/* بيرتب الحلقات بالرقم الأصلي فقط لما الإثبات كامل:
   نفس نمط الترقيم في ٩٠٪+ من الحلقات، أرقام فريدة، ومتسلسلة بلا فجوات. غير كده يسيبه بترتيب القناة. */
function orderEpisodes(episodes) {
  const nums = episodes.map(e => epNumber(e[1]));
  episodes.forEach((e, i) => { e[4] = nums[i] ? nums[i].n : null; });
  const got = nums.filter(Boolean);
  const base = { label: 'channel', numbers: nums.map(x => x ? x.n : null) };
  if (got.length < 5 || got.length < episodes.length * 0.9) return base;
  const counts = {};
  got.forEach(x => { counts[x.pattern] = (counts[x.pattern] || 0) + 1; });
  const pattern = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  if (counts[pattern] < got.length * 0.9) return base;
  const values = got.filter(x => x.pattern === pattern).map(x => x.n);
  if (new Set(values).size !== values.length) return base;
  const min = Math.min.apply(null, values), max = Math.max.apply(null, values);
  if (max - min + 1 !== values.length) return base;
  const idx = episodes.map((e, i) => ({ e: e, n: nums[i] ? nums[i].n : null, i: i }));
  idx.sort((a, b) => (a.n == null ? 1 : 0) - (b.n == null ? 1 : 0) || (a.n - b.n) || (a.i - b.i));
  return { label: 'numbered', pattern: pattern, numbers: nums.map(x => x ? x.n : null), sorted: idx.map(x => x.e) };
}

/* ---------------- فهرسة السلاسل ---------------- */
const SERIES = [];
const EMPTY_SERIES = [];
const IN_SERIES_DUPES = [];
let hiddenTotal = 0;
const UNDECLARED = { playlists: 0, episodes: 0 };
const ORDER_ROWS = [];
const USED_SLUGS = new Set();
for (const sh of SHEIKHS) {
  sh._series = [];
  sh._eps = 0;
  const eps = episodesFor(sh.id);
  {
    const _decl = new Set();
    for (const g0 of Object.keys(sh.groups || {})) for (const it0 of sh.groups[g0]) _decl.add(it0[1]);
    for (const pid0 of Object.keys(eps || {})) {
      if (_decl.has(pid0)) continue;
      const av0 = (eps[pid0].e || []).filter(e => !unavailable[e[0]]);
      if (!av0.length) continue;
      UNDECLARED.playlists++;
      UNDECLARED.episodes += av0.length;
    }
  }
  const _tc = {};
  for (const g0 of Object.keys(sh.groups || {})) for (const it0 of sh.groups[g0]) { const k0 = String(it0[0]).trim(); _tc[k0] = (_tc[k0] || 0) + 1; }
  for (const g of Object.keys(sh.groups || {})) {
    for (const it of sh.groups[g]) {
      const title = it[0], pid = it[1];
      const base = arabicSlug(title) || 'series';
      let slug = base;
      if (USED_SLUGS.has(slug)) slug = base + '-' + sh.id;
      let k = 2;
      while (USED_SLUGS.has(slug)) slug = base + '-' + sh.id + '-' + (k++);
      USED_SLUGS.add(slug);
      const ep = eps[pid] || null;
      const rawEps = ep ? (ep.e || []) : [];
      const hidden = rawEps.filter(e => unavailable[e[0]]).length;
      /* التكرار بيتكشف بمعرّف الفيديو نفسه مش بالعنوان */
      const seenVid = new Set();
      let episodes = [];
      rawEps.forEach(e => {
        if (unavailable[e[0]]) return;
        const vid = String(e[0] || '');
        if (!vid) return;
        if (seenVid.has(vid)) { IN_SERIES_DUPES.push({ sid: sh.id, pid: pid, title: title, videoId: vid, title_ep: String(e[1] || '') }); return; }
        seenVid.add(vid);
        episodes.push([vid, cleanTitle(e[1], sh.name), e[2] || '', e[3] || '']);
      });
      const epOrder = orderEpisodes(episodes);
      const _preSorted = epOrder.sorted ? episodes.slice() : null;
      if (epOrder.sorted) episodes = epOrder.sorted;
      if (episodes.length) ORDER_ROWS.push({
        scholar: sh.name, scholarId: sh.id, series: title, playlist: pid,
        episodes: episodes.length, orderLabel: epOrder.label,
        pattern: epOrder.pattern || '', numbered: (epOrder.numbers || []).filter(x => x !== null).length,
        changed: epOrder.sorted ? epOrder.sorted.some((x, i) => x !== _preSorted[i]) : false
      });
      if (hidden) { sh._hidden = (sh._hidden || 0) + hidden; hiddenTotal += hidden; }
      if (!episodes.length) {
        const emptyEntry = { sid: sh.id, pid, title, slug, slugEnc: encodeURIComponent(slug), oldSlug: oldSlugOfPid(pid), reason: rawEps.length ? 'all-unavailable' : 'no-data' };
        EMPTY_SERIES.push(emptyEntry);
        if (!sh._empty) sh._empty = [];
        sh._empty.push(emptyEntry);
        continue;
      }
      if (!ADDITIONS.series[pid]) {
        ADDITIONS.order++;
        ADDITIONS.series[pid] = { added: TODAY, order: ADDITIONS.order };
      }
      let dispTitle = (_tc[String(title).trim()] > 1) ? (title + ' — ' + pl(episodes.length)) : title;
      if (!sh._disp) sh._disp = {};
      if (sh._disp[dispTitle]) { dispTitle = dispTitle + ' — ' + pid.slice(-4); }
      sh._disp[dispTitle] = 1;
      const item = {
        sid: sh.id, sname: sh.name, g: g, title: dispTitle, pid: pid,
        slug: slug, slugEnc: encodeURIComponent(slug), oldSlug: oldSlugOfPid(pid),
        epCount: episodes.length, episodes: episodes, orderLabel: epOrder.label,
        added: ADDITIONS.series[pid].added, order: ADDITIONS.series[pid].order
      };
      sh._series.push(item);
      sh._eps += item.epCount;
      SERIES.push(item);
    }
  }
}
ADDITIONS.updated = TODAY;
/* ---------- إجماليات فريدة + تقرير التكرار ---------- */
const UNIQUE_EPS = new Set();
const EP_PLACES = new Map();
for (const s of SERIES) {
  for (const e of s.episodes) {
    UNIQUE_EPS.add(e[0]);
    if (!EP_PLACES.has(e[0])) EP_PLACES.set(e[0], []);
    EP_PLACES.get(e[0]).push({ sheikh: s.sname, sheikhId: s.sid, series: s.title, playlist: s.pid });
  }
}
const TOTAL_ROWS = SERIES.reduce((a, s) => a + s.epCount, 0);
const TOTAL_EPS = UNIQUE_EPS.size;
/* ---------- سجل تحديث الأرقام (ظاهر للزائر، من البيانات نفسها) ---------- */
const OLD_COUNTER = 48682; /* الرقم اللي كان معروض على الرئيسية قبل تحديث ٢٨ ديسمبر ٢٠٢٦ (صفوف بعد استبعاد غير المتاح، والتكرار محسوب) */
const NUM_LOG = {
  date: '٢٨ ديسمبر ٢٠٢٦',
  oldCount: OLD_COUNTER,
  now: TOTAL_EPS,
  dupAcross: TOTAL_ROWS - TOTAL_EPS,
  dupInside: IN_SERIES_DUPES.length,
  hidden: hiddenTotal,
  rejected: UNDECLARED.episodes,
  rejectedPlaylists: UNDECLARED.playlists,
  rowsShown: TOTAL_ROWS,
  excludedSeries: EMPTY_SERIES.length,
  allUnavailable: EMPTY_SERIES.filter(x => x.reason === 'all-unavailable').length,
  noData: EMPTY_SERIES.filter(x => x.reason === 'no-data').length
};
NUM_LOG.raw = NUM_LOG.rowsShown + NUM_LOG.dupInside + NUM_LOG.hidden + NUM_LOG.rejected;
NUM_LOG.diff = NUM_LOG.oldCount - NUM_LOG.now;
NUM_LOG.restored = NUM_LOG.dupAcross + NUM_LOG.dupInside - NUM_LOG.diff;
const CROSS_DUPES = [...EP_PLACES.entries()].filter(([, v]) => v.length > 1);
{
  const report = {
    generated: TODAY,
    seriesPublished: SERIES.length,
    seriesExcluded: EMPTY_SERIES.length,
    seriesExcludedDetail: EMPTY_SERIES.map(x => ({ sheikh: x.sid, title: x.title, playlist: x.pid, reason: x.reason })),
    episodeRows: TOTAL_ROWS,
    uniqueEpisodes: TOTAL_EPS,
    duplicateInsertions: TOTAL_ROWS - TOTAL_EPS,
    videosInMoreThanOneSeries: CROSS_DUPES.length,
    duplicatesRemovedInsideSameSeries: IN_SERIES_DUPES.length,
    removedInsideSameSeries: IN_SERIES_DUPES,
    crossSeriesDuplicates: CROSS_DUPES.map(([videoId, places]) => ({ videoId, count: places.length, places }))
  };
  fs.writeFileSync(path.join(ROOT, 'data-duplicates.json'), JSON.stringify(report, null, 1) + '\n');
  const csv = ['video_id,count,sheikh,series,playlist,other_places'];
  for (const [videoId, places] of CROSS_DUPES) {
    places.forEach((p, i) => csv.push([videoId, places.length, p.sheikh, '"' + String(p.series).replace(/"/g, '""') + '"', p.playlist, i === 0 ? places.slice(1).map(x => x.sheikh + ' › ' + x.series).join(' | ') : ''].join(',')));
  }
  fs.writeFileSync(path.join(ROOT, 'data-duplicates.csv'), csv.join('\n') + '\n');
  console.log('تكرار الحلقات: صفوف ' + TOTAL_ROWS + ' — فريدة ' + TOTAL_EPS + ' — إدراجات مكررة ' + (TOTAL_ROWS - TOTAL_EPS) + ' — فيديو في أكتر من سلسلة ' + CROSS_DUPES.length + ' — مكرر جوه نفس السلسلة اتشال ' + IN_SERIES_DUPES.length);
  console.log('سلاسل مستبعدة (بلا حلقات متاحة): ' + EMPTY_SERIES.length + ' — ' + EMPTY_SERIES.map(x => x.sid + '/' + x.title + ' [' + x.reason + ']').slice(0, 20).join(' | '));
}

/* ---------------- فهرس بحث الحلقات: أجزاء صغيرة تُحمَّل عند الحاجة ---------------- */
{
  const NCH = 8;
  const epsOf = new Map();
  for (const sr of SERIES) epsOf.set(sr.sid, (epsOf.get(sr.sid) || 0) + sr.episodes.length);
  const total = SERIES.reduce((a, sr) => a + sr.episodes.length, 0);
  /* تقسيم الفهرس بالسلاسل مش بالشيوخ: جزء واحد كبير كان بيخلي أول سحب ٢ ميجا على نت ضعيف */
  const PER_PART = 1200;
  const chunks = [];
  let cur = { s: [], e: [] }, acc = 0;
  const seenIn = new Set();
  for (const sr of SERIES) {
    const n = sr.episodes.length;
    if (acc > 0 && acc + n > PER_PART) { chunks.push(cur); cur = { s: [], e: [] }; acc = 0; }
    for (const e of sr.episodes) cur.e.push([e[0], sr.sid, sr.pid, e[1], e[2] || '', e[4] || null]);
    if (!seenIn.has(sr.sid)) { seenIn.add(sr.sid); cur.s.push(sr.sid); }
    acc += n;
  }
  if (cur.e.length) chunks.push(cur);
  fs.mkdirSync(path.join(ROOT, 'search', 'v2'), { recursive: true });
  chunks.forEach((c, i) => fs.writeFileSync(path.join(ROOT, 'search', 'v2', 's' + (i + 1) + '.json'), JSON.stringify(c)));
  console.log('فهرس بحث الحلقات: ' + chunks.length + ' أجزاء، ' + chunks.reduce((a, c) => a + c.e.length, 0) + ' حلقة، أكبر جزء ' + Math.max(...chunks.map(c => c.e.length)) + ' حلقة');
  fs.writeFileSync(path.join(ROOT, 'search', 'v2', 'index.json'), JSON.stringify({ parts: chunks.length, total: total }));
}

/* ---------------- ستايل الموقع نفسه ---------------- */
const homeCssPath = path.join(ROOT, 'home.css');
const homeCss = fs.existsSync(homeCssPath) ? fs.readFileSync(homeCssPath, 'utf8') : '';
const styles = homeCss + '\n' + [...indexHtml.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const extraCss = `
/* ---- تباين الهيدر في الوضع الليلي (كان النص أبيض على خلفية بيضاء) ---- */
html[data-theme="dark"] .navrow a,html[data-theme="dark"] .navmore{background:#161c23!important;color:#e9f1f8!important;border-color:#3e4248!important}
html[data-theme="dark"] .navrow a.on,html[data-theme="dark"] .navmore[aria-expanded="true"]{background:#e5c05a!important;color:#12181f!important;border-color:#e5c05a!important}
html[data-theme="dark"] .moremenu{background:#161c23!important;border-color:#3e4248!important}
html[data-theme="dark"] .moremenu a{color:#e9f1f8!important}
/* ---- نصوص أكبر وأوضح (قاعدة سامي: نصوص كبيرة) ---- */
.sheikh .bio,.secsum,.note{font-size:17px;line-height:1.75}
.sheikh .tag{font-size:15.5px}
.ep .ept2{font-size:16.5px}
.navrow a,.navmore{font-size:16px}
/* ---- ترتيب الحلقات ورقمها الأصلي ---- */
.eporder{margin:2px 0 10px;font-size:15px;font-weight:800;color:#5b6b7c}
.epno{display:inline-block;margin-inline-end:6px;padding:1px 8px;border-radius:999px;border:1px solid #e2d3a8;background:#fbf5e4;color:#7a5b12;font-size:13px;font-weight:900}
/* ---- تصفية فهرس الكتب ---- */
.book-filter-label{display:block;margin:12px 0 6px;font-weight:850;color:var(--ink)}
.book-filter{display:block;width:100%;min-height:48px;padding:9px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--card2);color:var(--ink);font:inherit;font-size:1rem}
.book-filter:focus{border-color:var(--teal);outline:2px solid var(--teal);outline:2px solid color-mix(in srgb,var(--teal) 22%,transparent)}
/* ---- أدوات فهرس الكتب ---- */
.book-tools{margin:18px 0 16px;padding:16px;border:1px solid var(--line);border-radius:18px;background:var(--card);box-shadow:var(--shadow)}
.book-search-label{display:block;margin-bottom:7px;font-weight:900;color:var(--ink)}
.book-search{display:block;width:100%;min-height:52px;padding:11px 14px;border:1.5px solid var(--line);border-radius:13px;background:var(--card2);color:var(--ink);font:inherit;font-size:1rem;outline-offset:3px}
.book-search:focus{border-color:var(--teal);outline:2px solid var(--teal);outline:2px solid color-mix(in srgb,var(--teal) 22%,transparent)}
.book-results{margin:7px 2px 0;color:var(--mut);font-size:.88rem;font-weight:800}
.book-card[hidden],.book-empty[hidden]{display:none!important}
.book-empty{padding:20px;text-align:center;border:1px dashed var(--line);border-radius:14px;color:var(--mut);font-weight:800}
@media(max-width:560px){.book-tools{padding:12px}.book-search{min-height:50px}}

/* ---- صفحات ثابتة (مولّدة) ---- */
a.row{text-decoration:none}
.staticwrap{max-width:1000px}
.sheikhhead .lat{font-size:.8rem}
a.ep{text-decoration:none}
a.ep:hover{background:var(--card2)}
.crumbbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:6px}
a.sheikh{text-decoration:none}
.secsum{font-size:.95rem;font-weight:700;color:#2c4655;margin:0 0 6px}
.sharelinks{display:flex;flex-wrap:wrap;gap:9px;justify-content:center;margin:26px 0 4px}
.pickhelp{margin:0 0 16px;padding:14px 16px;border:1.5px solid var(--line);border-radius:16px;background:var(--card2)}
.pickhelp h4{margin:0 0 8px;font-size:1.05rem;color:var(--teal);font-weight:900}
.pickhelp ul{margin:0;padding-inline-start:20px;line-height:1.9;font-size:1rem}
.pickhelp .picknote{margin:10px 0 0;font-size:.9rem;color:var(--mut);font-weight:700}
.sheikh.rcard{display:flex}
.sheikh.rcard .bio{-webkit-line-clamp:4}
.sheikh.rcard .rmeta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px;line-height:1.6}
.sheikh.rcard .rmeta.chips{margin-top:8px}
.sheikh.rcard .chip.small{background:var(--card2);color:#2c4655;font-weight:800}
.sheikh.rcard .rmeta a.bsrc{display:inline-block}
.sheikh.rcard h4 a{color:inherit}

/* ---- صفحات ثابتة: تصميم الموسوعة ---- */
.pagehead{margin:var(--sp5) 0 var(--sp4)}
.pagehead h1{font-size:clamp(1.5rem,4.4vw,2rem);font-weight:900;color:var(--ink);line-height:1.4;margin:12px 0 8px;letter-spacing:-.3px}
.pagehead .pagelead{margin:0;font-size:.95rem;font-weight:600;color:var(--ink-2);line-height:1.9;max-width:64ch}
.legalgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp3);align-items:start}
.legalcard{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:var(--sp4);box-shadow:var(--sh-sm)}
.legalcard.legalpre{grid-column:1/-1;background:var(--card2);box-shadow:none;border-style:dashed}
.legalcard h2{display:flex;align-items:center;gap:9px;font-size:1.02rem;font-weight:900;color:var(--ink);margin:0 0 10px;line-height:1.5}
.legalcard h2::before{content:"";flex:0 0 auto;width:4px;height:17px;border-radius:2px;background:linear-gradient(var(--gold),var(--gold-2))}
.legalcard p{font-size:.93rem;line-height:1.95;color:var(--ink-2);font-weight:600;margin:0 0 9px}
.legalcard p:last-child{margin-bottom:0}
.legalcard b{color:var(--ink);font-weight:900}
.legalcard a{color:var(--brand);font-weight:800;text-decoration:none;border-bottom:1px solid var(--brand);border-bottom:1px solid color-mix(in srgb,var(--brand) 32%,transparent)}
.legalcard ul{margin:8px 0 0;padding-inline-start:18px;font-size:.87rem;line-height:1.95;color:var(--ink-2);font-weight:600}
.legalcard li{margin-bottom:7px}
.legalcard li:last-child{margin-bottom:0}
.legalgrid.single{grid-template-columns:1fr;max-width:860px}
.legalcard .fname{display:inline-block;direction:ltr;unicode-bidi:isolate;font-weight:800;color:var(--ink);letter-spacing:.2px}
.legalnote{margin:var(--sp4) 0 var(--sp3);padding:9px 14px;border-inline-start:3px solid var(--gold);border-inline-start:3px solid color-mix(in srgb,var(--gold) 70%,transparent);font-size:.85rem;font-weight:700;color:var(--ink-3);line-height:1.85}
.pagelinks{display:flex;flex-wrap:wrap;gap:9px;margin:0 0 var(--sp4)}
@media(max-width:760px){.legalgrid{grid-template-columns:1fr}.pagehead{margin-top:var(--sp4)}}

`;
// بصمة إصدار لملفات البيانات عشان المتصفح ما يفضلش على نسخة قديمة
try {
  const dHash = require('crypto').createHash('md5')
    .update(fs.readFileSync(path.join(ROOT, 'sheikhs-data.js')))
    .update(fs.readFileSync(path.join(ROOT, 'sections.json')))
    .digest('hex').slice(0, 8);
  const idxPath = path.join(ROOT, 'index.html');
  let idx = fs.readFileSync(idxPath, 'utf8');
  const before = idx;
  idx = idx.replace(/sheikhs-data\.js\?v=[^"']*/g, 'sheikhs-data.js?v=' + dHash)
           .replace(/sections-data\.js\?v=[^"']*/g, 'sections-data.js?v=' + dHash);
  if (idx !== before) fs.writeFileSync(idxPath, idx);
} catch (e) { console.log('تحذير: تعذر تحديث بصمة البيانات', e.message); }

fs.writeFileSync(path.join(ROOT, 'site.css'),
  styles.replace(/url\("cairo-ar\.woff2"\)/g, 'url("/cairo-ar.woff2")') + extraCss);

/* ---------------- أجزاء الصفحة ---------------- */
const LOGO_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 15.2A9 9 0 1 1 8.8 3.5a7.2 7.2 0 0 0 11.7 11.7z" fill="#fff" stroke="none"/><circle cx="17.6" cy="7.4" r="1.3" fill="#ffd166" stroke="none"/></svg>';
const PLAY_SVG = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
const AUDIO_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const YT_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 12s0-3.9-.5-5.7a3 3 0 0 0-2.1-2.1C18.6 3.7 12 3.7 12 3.7s-6.6 0-8.4.5A3 3 0 0 0 1.5 6.3C1 8.1 1 12 1 12s0 3.9.5 5.7a3 3 0 0 0 2.1 2.1c1.8.5 8.4.5 8.4.5s6.6 0 8.4-.5a3 3 0 0 0 2.1-2.1C23 15.9 23 12 23 12zM9.8 15.6V8.4l6.2 3.6-6.2 3.6z"/></svg>';

const NAV = [['/', 'home', 'الرئيسية'], ['/sections/', 'sections', 'الأقسام'], ['/#/tools', 'tools', 'أدوات']];
const NAV_MORE = [['/#/sheikhs', 'sheikhs', 'الشيوخ'], ['/#/lessons', 'lessons', 'الدروس'], ['/#/texts', 'texts', 'المتون']];
const NAV_CSS = '<style>.navmore{white-space:nowrap;padding:9px 15px;border-radius:999px;border:1.5px solid #dfe9ee;background:#fff;color:#17303a;font-weight:900;font-size:1rem;min-height:42px;display:flex;align-items:center;justify-content:center;line-height:1;cursor:pointer}.navmore[aria-expanded="true"]{background:#0f766e;color:#fff;border-color:#0f766e}.navrow{position:relative}.moremenu{position:absolute;top:calc(100% + 6px);inset-inline-end:0;z-index:60;display:flex;flex-direction:column;gap:6px;min-width:190px;padding:8px;border-radius:16px;border:1px solid #dfe9ee;background:#fff;box-shadow:0 14px 34px rgba(9,17,30,.16)}.moremenu.hide{display:none}.moremenu a{justify-content:flex-start;padding:11px 16px;border-radius:12px}</style>';
const NAV_JS = '<script>(function(){var b=document.getElementById("moreBtn"),m=document.getElementById("moreMenu");if(!b||!m)return;function close(){m.classList.add("hide");b.setAttribute("aria-expanded","false")}b.addEventListener("click",function(e){e.stopPropagation();var open=m.classList.toggle("hide")===false;b.setAttribute("aria-expanded",open?"true":"false")});document.addEventListener("click",function(e){if(m.classList.contains("hide"))return;if(m.contains(e.target)||b.contains(e.target))return;close()});document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});m.querySelectorAll("a").forEach(function(a){a.addEventListener("click",close)});})();</script>';

const PAL_SVG = '<img src="/brand/shuyukh-v1/header.webp" alt="" aria-hidden="true" width="28" height="28" decoding="async" style="display:block;width:28px;height:28px;object-fit:cover;border-radius:9px">';
const SHARE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:24px;height:24px;display:block;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>';
const LANG_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:26px;height:26px;display:block;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="8.9"/><path d="M3.1 12h17.8"/><ellipse cx="12" cy="12" rx="4" ry="8.9"/><path d="M5.3 7.3c1.85 1 4.15 1.5 6.7 1.5s4.85-.5 6.7-1.5"/><path d="M5.3 16.7c1.85-1 4.15-1.5 6.7-1.5s4.85.5 6.7 1.5"/></svg>';
const MOON_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:24px;height:24px;display:block;fill:currentColor"><path d="M20.5 15.2A9 9 0 1 1 8.8 3.5a7.2 7.2 0 0 0 11.7 11.7z"></path></svg>';
const HEADER_JS = '<script>(function(){'
  + 'var T=document.getElementById("themeBtn");'
  + 'function set(th){document.documentElement.setAttribute("data-theme",th);try{localStorage.setItem("sh_theme",th)}catch(e){}}'
  + 'var saved="";try{saved=localStorage.getItem("sh_theme")||""}catch(e){}'
  + 'if(saved)set(saved);'
  + 'if(T)T.addEventListener("click",function(){set(document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark")});'
  + 'var G=document.getElementById("langBtn");'
  + 'if(G)G.addEventListener("click",function(){var p=location.pathname;location.href=(p.indexOf("/en/")===0?p.slice(3)||"/":"/en"+p)+location.hash});'
  + 'var S=document.getElementById("shareBtn");'
  + 'if(S)S.addEventListener("click",function(){var d={title:document.title,url:location.href};'
  + 'if(navigator.share){navigator.share(d).catch(function(){});return;}'
  + 'if(navigator.clipboard){navigator.clipboard.writeText(location.href).then(function(){alert("تم نسخ الرابط")});}});'
  + '})();</script>';

function headerHtml(active) {
  const nav = NAV.map(([href, k, label]) =>
    '<a href="' + href + '"' + (active === k ? ' class="on"' : '') + '>' + label + '</a>').join('');
  const more = NAV_MORE.map(([href, k, label]) => '<a href="' + href + '">' + label + '</a>').join('');
  return NAV_CSS + '<header class="top">\n  <div class="wrap">\n    <div class="top-in">\n'
    + '      <a href="/" class="logo" aria-label="الرئيسية"><img class="shuyukh-brand-mark" src="/brand/shuyukh-v1/header.webp" alt="" width="34" height="34" decoding="async"></a>\n'
    + '      <a class="brand" href="/" aria-label="الرئيسية"><span class="brand-name">موسوعة الشيوخ</span><p>خطب ودروس وسلاسل على يوتيوب</p></a>\n'
    + '      <form class="search" role="search" action="/search/" method="get"><input id="q" name="q" type="search" autocomplete="off" placeholder="ابحث باسم شيخ أو عنوان سلسلة أو موضوع…" aria-label="بحث"></form>\n'
    + '      <div class="tools" id="shTools">\n'
    + '      <button class="iconbtn" id="shareBtn" type="button" aria-label="مشاركة الصفحة" title="مشاركة">' + SHARE_SVG + '</button>\n'
    + '      <a class="iconbtn" id="dlBtn" href="/app/shuyukh.apk" aria-label="تحميل تطبيق أندرويد (APK)" title="تحميل تطبيق أندرويد (APK)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a1.2 1.2 0 0 1 1.2 1.2v8.1l2.6-2.6a1.2 1.2 0 0 1 1.7 1.7l-4.6 4.6a1.2 1.2 0 0 1-1.7 0L6.5 10.9a1.2 1.2 0 0 1 1.7-1.7l2.6 2.6V3.7A1.2 1.2 0 0 1 12 2.5zM4.5 18.2a1.2 1.2 0 0 1 1.2 1.2v.6h12.6v-.6a1.2 1.2 0 0 1 2.4 0v1.2a1.8 1.8 0 0 1-1.8 1.8H5.1a1.8 1.8 0 0 1-1.8-1.8v-1.2a1.2 1.2 0 0 1 1.2-1.2z"/></svg></a>\n'
    + '      <button class="iconbtn" id="langBtn" type="button" aria-label="اللغة">' + LANG_SVG + '</button>\n'
    + '      </div>\n'
    + '    <nav class="navrow" id="navrow">' + nav
    + '<button type="button" class="navmore" id="moreBtn" aria-expanded="false" aria-controls="moreMenu" aria-label="المزيد">☰</button>'
    + '<div class="moremenu hide" id="moreMenu">' + more + '</div></nav>\n    </div>\n  </div>\n</header>\n<sami-net-bar current="shuyukh"></sami-net-bar>\n' + NAV_JS + HEADER_JS;
}

function footerHtml() {
  return '<footer>\n'
    + '  <div class="footlinks"><a href="/sheikh/">فهرس الشيوخ</a><a href="/privacy/">سياسة الخصوصية</a><a href="/terms/">الشروط والأحكام</a><a href="/rights/">حقوق المحتوى والمصادر</a><a href="/methodology/">منهج الموسوعة</a><a href="/manhaj/">منهج الإضافة والرفض</a><a href="/app/contact.html" data-i18n="fl_contact">تواصل معي</a></div>\n'
    + '  <div class="footnote" id="foot-rights">مصدر كل مادة موضح في الموسوعة، وحقوقها لأصحابها. الموقع مجاني وبلا إعلانات.</div>\n'
    + '</footer>\n';
}
function shell(opts) {
  const ld = (opts.ld || []).filter(Boolean)
    .map(o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>').join('\n');
  return '<!DOCTYPE html>\n<html lang="ar" dir="rtl" data-theme="light" data-color="bronze">\n<head>\n' + SEC_META

    + '<meta charset="utf-8">\n'
    + '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
    + '<title>' + esc(opts.title) + '</title>\n'
    + '<meta name="description" content="' + esc(opts.desc) + '">\n'
    + '<link rel="canonical" href="' + esc(opts.canonical) + '">\n'
    + '<meta name="theme-color" content="#0f766e">\n'
    + '<meta name="robots" content="' + (opts.robots || 'index,follow') + '">\n'
    + '<meta property="og:type" content="' + (opts.ogType || 'website') + '">\n'
    + '<meta property="og:site_name" content="موسوعة الشيوخ">\n'
    + '<meta property="og:locale" content="ar_AR">\n'
    + '<meta property="og:title" content="' + esc(opts.title) + '">\n'
    + '<meta property="og:description" content="' + esc(opts.desc) + '">\n'
    + '<meta property="og:url" content="' + esc(opts.canonical) + '">\n'
    + '<meta property="og:image" content="' + SITE + '/brand/shuyukh-v1/og.jpg">\n'
    + '<meta name="twitter:card" content="summary_large_image">\n'
    + '<meta name="twitter:title" content="' + esc(opts.title) + '">\n'
    + '<meta name="twitter:description" content="' + esc(opts.desc) + '">\n'
    + '<meta name="twitter:image" content="' + SITE + '/brand/shuyukh-v1/og.jpg">\n'
    + '<link rel="manifest" href="/manifest.webmanifest">\n'
    + '<link rel="stylesheet" href="/site.css">\n'
    + '<link rel="stylesheet" href="/prototype.css?v=20261228c">\n'
    + '<link rel="stylesheet" href="/header-row.css?v=20261223g">\n'
    + '<script src="/network-bar.js?v=20261222b" defer></script>\n'
    + '<link rel="stylesheet" href="/sami-themes.css?v=20261222b">\n'
    + '<link rel="stylesheet" href="/sami-color-icon.css?v=20261226b">\n'
    + '<link rel="stylesheet" href="/sami-theme-adapter.css?v=20261222f">\n'
    + ld + '\n'
    + '<link rel="icon" type="image/png" sizes="16x16" href="/brand/shuyukh-v1/icon-16.png"><link rel="icon" type="image/png" sizes="32x32" href="/brand/shuyukh-v1/icon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="/brand/shuyukh-v1/icon-192.png"><link rel="icon" type="image/png" sizes="512x512" href="/brand/shuyukh-v1/icon-512.png"><link rel="apple-touch-icon" sizes="180x180" href="/brand/shuyukh-v1/apple-touch-icon.png"><link rel="apple-touch-icon" sizes="152x152" href="/brand/shuyukh-v1/icon-152.png"><link rel="apple-touch-icon" sizes="120x120" href="/brand/shuyukh-v1/icon-120.png"><link rel="stylesheet" href="/brand/shuyukh-v1/header.css"></head>\n<body>\n'
    + headerHtml(opts.active)
    + '<main class="wrap staticwrap">\n' + opts.body + '\n'
    + (opts.noShare ? '' : '<div class="sharelinks"><a class="btn" href="/suggest/">اقترح شيخ</a><a class="btn" href="/report/">بلّغ عن لينك مكسور</a><a class="btn" href="/latest/">آخر الإضافات</a><a class="btn" href="/sections/">الأقسام</a></div>\n')
    + '</main>\n'
    + footerHtml()
    + "<script>/*الوصف في خانة البحث يتقصّر على الشاشات الضيقة بدل ما يتقطع في النص*/(function(){var q=document.getElementById('q');if(!q)return;var L='ابحث باسم شيخ أو عنوان سلسلة أو موضوع…',M='ابحث باسم شيخ أو سلسلة…',S='ابحث باسم شيخ…';\nfunction fit(){var w=(q.clientWidth||0)-30;q.placeholder=(w>=320)?L:((w>=200)?M:S);}fit();window.addEventListener('resize',fit);setTimeout(fit,600);})();</script>" + '\n'
    + "<script>/*اللون الافتراضي قبل ما ودجت الألوان يحمّل اختيار الزائر*/(function(){try{var d=document.documentElement;if(!d.getAttribute('data-jqt'))d.setAttribute('data-jqt','bronze');}catch(e){}})();</script>" + '\n'
    + '<script src="/sami-colors.js?v=20261226b" data-site="shuyukh" data-icon="/brand/shuyukh-v1/header.webp" data-name="موسوعة الشيوخ" defer></script>'
    + '\n'
    + '</body>\n</html>\n';
}

const NO_PHOTO = new Set(['qurtubi','ibnkathir','baghawi','baydawi','ibnjawzi','razi','nasafi','abusuud','tirmidhi','abudawud','darimi','ibnhuban','hakim','bayhaqi','ibnjazari','dani','ibnkathir_makki','warsh','hafs','asim','hamza_zayyat','sibawayh','khalil','ibnjinni','askari','zamakhshari','zarkashi','suyuti','ibnhisham','abuhayyan','ibnmalik','ibnhazm','ghazali','ibnrushd','ibnabdulbarr','qarafi','shatibi_faqih','ibnqayyim','izz','fodio','ahmadbaba','laqani','ibndaqiq','sanusi','ibnata','zarruq','nasiri','khidr','ibnashur','dardir','walyullah','abdulhaq','qari','thanawi','farahi','kashmiri','shafi','hamidullah','nadwi','taqi','mubarakfuri','sirhindi','lakhnawi','ibnatia','ibnarabi_b','ibnsida','ibnabdrabbih','ibnmada','khatib','battuta','thaalibi','yusi','maqqari','ibnashir','aisha','ummsalama','asma','ummdarda','nafisa','karima_marwaziyya','shuhda','zaynab_kamal','bauniyya','hafsa_sirin','amra','ibntaymiyya','ibnarabi_muhyi','abduh','rashid_rida','albani','ibnhajar','abdulbasit','abdulhakim','hamza_yusuf','samir','huwaini','munajjid','khudair','shinqiti','ruhaily','masaed_tayyar','osaimi','mosleh','barrak','ghafis','sadhan','ghunaiman','muqaddam','hotaybah','mashhour','hazmi','muqbil','imam_mohammed','al_saad','al_qusayr','shaal','hawali','abbad']);
const MAIL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" style="vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><rect x="2.6" y="4.8" width="18.8" height="14.4" rx="2.6"/><path d="m3.4 6.4 8.6 6.4 8.6-6.4"/></svg>'
const MEDAL_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">'
  + '<path d="M32 5.5 38.8 17.4 52 14.2 45.4 26 55.6 33.4 43 36.6 44.8 50 33.4 44.2 32 58.5 30.6 44.2 19.2 50 21 36.6 8.4 33.4 18.6 26 12 14.2 25.2 17.4z"/>'
  + '<circle cx="32" cy="31.5" r="8.4"/><circle cx="32" cy="31.5" r="3.4"/></svg>';
function hasPhoto(id) {
  try { return !NO_PHOTO.has(id) && fs.existsSync(path.join(ROOT, 'brand/shuyukh-v1/scholars/' + id + '.jpg')); }
  catch (e) { return false; }
}
function arcBadge(sh) { return (sh && sh.src === 'archive') ? '<div class="arcnote">قناة أرشيفية — لم نتحقق من ارتباطها بجهة رسمية</div>' : ''; }
function initialLetter(name) {
  let t = String(name || '').replace(/^(?:الشيخ|الشيخة|الإمام|الحافظ|الدكتور|الأستاذ|د\.|أ\.د\.)\s*/g, '').trim();
  return t ? t.charAt(0) : '؟';
}
function avatarHtml(sh) {
  if (!hasPhoto(sh.id)) {
    const _g = sh.grad || PALETTE[0];
    return '<div class="ph ini" style="background:' + _g + '" aria-hidden="true"><span>' + esc(initialLetter(sh.name)) + '</span></div>';
  }
  return '<div class="ph"><img src="/brand/shuyukh-v1/scholars/' + esc(sh.id) + '.jpg" alt="" loading="lazy" decoding="async"></div>';
}
function seriesRow(s) {
  return '<a class="row" href="/series/' + s.slugEnc + '/">'
    + '<div class="play">' + PLAY_SVG + '</div>'
    + '<div class="t"><b>' + esc(s.title) + '</b><small>' + (s.epCount ? pl(s.epCount) : 'قائمة التشغيل على القناة') + '</small></div>'
    + '</a>';
}
function countryOf(sh) {
  const f = (sh.facts || []).find(x => x[0] === 'البلد');
  return f ? String(f[1] || '').trim() : '';
}
function deceasedSet() {
  if (!global.__DECEASED__) {
    const m = new Map();
    (typeof RUHALA !== 'undefined' ? RUHALA : []).forEach(r => m.set(r.id, r));
    global.__DECEASED__ = m;
  }
  return global.__DECEASED__;
}
function isDeceased(id) { return deceasedSet().has(id); }
/* عدد الراحلين المصدر الأساسي لترجمتهم مصدر عام (ويكيبيديا) — بيُعرض في المنهجية */
function deceasedWikiCount() {
  let n = 0;
  deceasedSet().forEach(r => { if (r && r.src && /wikipedia\.org/i.test(String(r.src.url || ''))) n++; });
  return n;
}
function deceasedTotal() { return deceasedSet().size; }
function statusChips(sh) {
  const out = [];
  const d = deceasedSet().get(sh.id);
  if (d) out.push('<span class="chip small st-dead">راحل' + (d.h ? ' · ' + esc(d.h) : '') + '</span>');
  const c = countryOf(sh);
  if (c && c !== 'غير موثقة' && c !== 'غير موثق') out.push('<span class="chip small">' + esc(c) + '</span>');
  return out.length ? '<div class="stchips">' + out.join('') + '</div>' : '';
}
function sheikhCard(sh) {
  return '<a class="sheikh" href="/sheikh/' + sh.id + '/" data-sec="' + esc(secsOf(sh.id).join(' '))
    + '" data-country="' + esc(countryOf(sh)) + '" data-kind="' + (sh.kind === 'alim' ? 'alim' : 'dai')
    + '" data-status="' + (isDeceased(sh.id) ? 'dead' : 'alive')
    + '" data-name="' + esc(sh.name + ' ' + (sh.tag || '') + ' ' + countryOf(sh)) + '">' + avatarHtml(sh)
    + '<div class="info"><h4>' + esc(sh.name) + '</h4>'
    + (sh.tag ? '<div class="tag">' + esc(sh.tag) + '</div>' : '') + statusChips(sh) + arcBadge(sh)
    + secChipsHtml(sh.id, true)
    + '<div class="cnt">' + (sh.kind === 'alim'
      ? esc((sh.era ? 'ترجمة — ' + ar(sh.era) + ' · ' : 'ترجمة · ') + 'مفيش سلاسل عندنا')
      : (sh._series.length ? (sl(sh._series.length) + ' • ' + pl(sh._eps)) : 'مفيش سلاسل عندنا')) + '</div>'
    + (sh.bio ? '<div class="bio">' + esc(sh.bio) + '</div>' : '')
    + '</div></a>';
}
function secAvatar(sec) {
  const PALETTE = ['linear-gradient(135deg,#0f766e,#0b1520)', 'linear-gradient(135deg,#1e3a8a,#0f172a)',
    'linear-gradient(135deg,#92400e,#451a03)', 'linear-gradient(135deg,#4c1d95,#1e1b4b)',
    'linear-gradient(135deg,#065f46,#052e26)', 'linear-gradient(135deg,#7c2d12,#3b0a06)',
    'linear-gradient(135deg,#155e75,#082f49)', 'linear-gradient(135deg,#3f6212,#1a2e05)',
    'linear-gradient(135deg,#831843,#3b0716)', 'linear-gradient(135deg,#3730a3,#1e1b4b)',
    'linear-gradient(135deg,#134e4a,#062925)'];
  const idx = Math.max(0, SECS.findIndex(x => x.id === sec.id));
  const letter = sec.name.replace(/^ال/, '').charAt(0);
  return '<div class="avatar" style="background:' + PALETTE[idx % PALETTE.length] + '">' + esc(letter) + '</div>';
}
function breadcrumbs(items) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: SITE + it[1] }))
  };
}
const RIGHTS = 'الموسوعة لا تستضيف التسجيلات ولا تعيد رفعها. تُعرض المواد عبر روابط أو مشغلات من المصدر الخارجي، وتبقى الحقوق لأصحابها. الموسوعة مجانية وبلا إعلانات.';
const EMBED_NOTE = 'الفيديوهات تُشغَّل بالتضمين من قنوات أصحابها على يوتيوب؛ الموسوعة لا تستضيف التسجيلات ولا تعيد رفعها.';
const PICK_HELP = '<div class="pickhelp"><h4>كيف تختار شيخًا؟</h4><ul>'
  + '<li>ابدأ بالباب اللي تريده: تفسير، حديث، فقه، أو تزكية — كل قسم فيه شيوخه.</li>'
  + '<li>اسمع حلقة واحدة قبل ما تبدأ سلسلة كاملة، وشوف الأسلوب يناسبك ولا لأ.</li>'
  + '<li>السلسلة المكتملة أسهل في المتابعة من المتقطعة.</li>'
  + '</ul><p class="picknote">' + EMBED_NOTE + '</p></div>';
const RUHALA = JSON.parse(fs.readFileSync(path.join(ROOT, 'ruhala.json'), 'utf8'));

/* ---------------- شيوخنا الراحلون ---------------- */
function ruhalaPage() {
  const url = SITE + '/ruhala/';
  const rows = RUHALA.map(r => {
    const sh = SHEIKHS.find(x => x.id === r.id);
    if (!sh) throw new Error('ruhala id not in data: ' + r.id);
    return { sh: sh, r: r, note: r.note || (sh.profile && sh.profile.bio) || sh.bio, death: r.h ? ('ت ' + r.h + ' / ' + r.g) : ('ت ' + r.g) };
  }).sort((a, b) => b.r.sort - a.r.sort);
  const title = 'موسوعة الشيوخ — شيوخنا الراحلون';
  const desc = 'شيوخ وقراء رحلوا لهم صفحات وتسجيلات في الموسوعة: سنة الوفاة بمصدرها، ونبذة قصيرة، وعدد السلاسل والحلقات.';
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/sheikh/">→ كل الشيوخ</a></div>\n';
  body += '<h3 class="sec">شيوخنا الراحلون (' + num(rows.length) + ')</h3>\n';
  body += '<p class="secsum">' + esc('شيوخ وقراء رحلوا ولهم صفحات وتسجيلات في الموسوعة. سنة الوفاة مذكورة بمصدرها، وما دخل أحد هنا إلا بوفاة مؤكدة من مصدر مقروء.') + '</p>\n';
  body += '<div class="grid">\n';
  for (const row of rows) {
    const sh = row.sh, r = row.r;
    body += '<div class="sheikh rcard">' + avatarHtml(sh)
      + '<div class="info"><h4><a href="/sheikh/' + sh.id + '/">' + esc(sh.name) + '</a></h4>'
      + '<div class="tag">' + esc(sh.tag || '') + '</div>' + arcBadge(sh)
      + '<div class="rmeta chips">'
      + '<span class="chip small">' + esc(row.death) + '</span>'
      + '<span class="chip small">' + sl(sh._series.length) + '</span>'
      + '<span class="chip small">' + pl(sh._eps) + '</span></div>'
      + '<div class="bio">' + esc(row.note) + '</div>'
      + '<div class="rmeta"><a class="bsrc" href="' + esc(r.src.url) + '" target="_blank" rel="noopener">مصدر الوفاة: ' + esc(r.src.label) + '</a></div>'
      + '</div></div>\n';
  }
  body += '</div>\n';
  body += '<div class="note">' + esc('أعلام القرون السابقة لهم بطاقاتهم داخل أقسام الموسوعة.') + ' ' + esc(EMBED_NOTE) + ' ' + esc(RIGHTS) + '</div>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, url: url, inLanguage: 'ar' },
    breadcrumbs([['الرئيسية', '/'], ['كل الشيوخ', '/sheikh/'], ['شيوخنا الراحلون', '/ruhala/']])];
  return shell({ title: title, desc: desc, canonical: url, body: body, ld: ld, active: 'sheikhs' });
}

/* ---------------- صفحة شيخ ---------------- */
function scholarProfileLinks(profile) {
  function list(entries) {
    return '<ul>' + entries.map(x => '<li><a class="bsrc" href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a></li>').join('') + '</ul>';
  }
  const refs = (profile.references && profile.references.length)
    ? '<div class="facts" id="profile-references"><h4>مصادر السيرة</h4>' + list(profile.references) + '</div>' : '';
  const pubs = (profile.publisherTitles && profile.publisherTitles.length)
    ? '<div class="facts" id="profile-publisher"><h4>من مؤلفاته لدى دار المنارة</h4><p>روابط إلى فهرس الناشر، وليست روابط تنزيل مجاني.</p>' + list(profile.publisherTitles) + '</div>' : '';
  return refs + pubs;
}
function sheikhPage(sh) {
  const url = SITE + '/sheikh/' + sh.id + '/';
  const title = 'موسوعة الشيوخ — ' + sh.name;
  const profile = sh.profile;
  const bio = (profile && profile.bio) || sh.bio;
  const desc = (bio || '').slice(0, 140) + (bio && bio.length > 140 ? '…' : '')
    + (sh.kind === 'alim'
      ? ' — بطاقة عالم موثقة في موسوعة الشيوخ: التخصص والبلد والزمن وأهم الأعمال ومصادرها.'
      : ' سلاسل وخطب ' + sh.name + (sh.src === 'archive' ? ' من الأرشيف على يوتيوب: ' : ' على يوتيوب: ') + sl(sh._series.length) + ' و' + pl(sh._eps) + '.');

  let body = '<div class="crumbbar"><a class="crumb" href="/sheikh/">→ كل الشيوخ</a>'
    + (secsOf(sh.id)[0] ? '<a class="crumb" href="/section/' + secsOf(sh.id)[0] + '/">→ ' + esc(SEC_BY_ID[secsOf(sh.id)[0]].name) + '</a>' : '')
    + '</div>\n';
  body += '<section class="sheikhhead">\n';
  body += '  <div class="top">' + avatarHtml(sh) + '<div><h2>' + esc(sh.name) + '</h2>'
    + (sh.tag ? '<div class="tag">' + esc(sh.tag) + '</div>' : '') + arcBadge(sh) + secChipsHtml(sh.id) + '</div></div>\n';
  if (sh.kind !== 'alim') {
    body += '  <div class="shstats">'
      + '<div class="cs"><b>' + num(sh._series.length) + '</b><span>' + slWord(sh._series.length) + '</span></div>'
      + '<div class="cs"><b>' + num(sh._eps) + '</b><span>' + plWord(sh._eps) + '</span></div>'
      + '<div class="cs"><b>' + num(Object.keys(sh.groups || {}).length) + '</b><span>مجموعة</span></div>'
      + '</div>\n';
  }
  const drec = deceasedSet().get(sh.id);
  if (bio) body += '  <div class="bio">' + esc(bio) + '</div>\n';
  if (bio) {
    const _hasSrc = (Array.isArray(sh.facts) && sh.facts.some(f => f && f[2])) || !!(drec && drec.src && drec.src.u);
    if (!_hasSrc) body += '  <p class="biosrc-none">بلا مصدر مكتوب — قيد المراجعة</p>\n';
  }
  if (profile) body += scholarProfileLinks(profile);
  if (drec || (Array.isArray(sh.facts) && sh.facts.length)) {
    body += '  <div class="facts"><h4>' + (sh.kind === 'alim' ? 'بطاقة العالم' : 'بطاقة الشيخ') + '</h4><ul>';
    if (drec) {
      body += '<li><span>الحالة</span> <b>راحل' + (drec.h ? ' — ت ' + esc(ar(drec.h)) : (drec.g ? ' — ت ' + esc(ar(drec.g)) : '')) + '</b>'
        + (drec.src && drec.src.u ? ' <a class="bsrc" href="' + esc(drec.src.u) + '" target="_blank" rel="noopener">' + esc(drec.src.label || 'المصدر') + '</a>' : '') + '</li>';
    }
    for (const f of (Array.isArray(sh.facts) ? sh.facts : [])) {
      if (f[0] === 'الحالة') continue; /* ملاحظة تدقيق داخلية، مش للزوار */
      body += '<li><span>' + esc(ar(f[0])) + '</span> ' + (f[2]
        ? '<a class="bsrc" href="' + esc(f[2]) + '" target="_blank" rel="noopener">' + esc(/wikipedia\.org/.test(f[2]) ? 'ويكيبيديا — مصدر عام' : ar(f[1])) + '</a>'
          + (/wikipedia\.org/.test(f[2]) ? ' · <a class="bsrc" href="https://creativecommons.org/licenses/by-sa/4.0/deed.ar" target="_blank" rel="noopener license">رخصة CC BY-SA 4.0</a>' : '')
        : '<b>' + esc(ar(f[1])) + '</b>') + '</li>';
    }
    body += '</ul></div>\n';
  }
  body += '  <div class="links">'
    + (sh.ch ? '<a class="btn primary" href="' + esc(sh.ch) + '" target="_blank" rel="noopener">' + YT_SVG + ' ' + esc((profile && profile.channelLabel) || (sh.src === 'archive' ? 'أرشيف المحاضرات على يوتيوب' : 'قناة الشيخ على يوتيوب')) + '</a>' : '')
    + '<a class="btn" href="/#/sheikh/' + encodeURIComponent(sh.id) + '">صفحة الشيخ التفاعلية</a>'
    + '<a class="btn" href="/sheikh/">كل الشيوخ</a>'
    + '</div>\n';
  body += '</section>\n';
  if (sh.src === 'archive') body += '<div class="note">المصدر: ' + esc(sh.srcName || 'أرشيف') + ' — أرشيف محاضراته، مش قناته الرسمية.</div>\n';

  if (sh.kind !== 'alim') body += '<h3 class="sec">السلاسل والدروس (' + num(sh._series.length) + ')</h3>\n';
  for (const g of Object.keys(sh.groups || {})) {
    const list = sh._series.filter(s => s.g === g);
    if (!list.length) continue;
    body += '<div class="group"><h4>' + esc(g) + ' <span class="n">(' + num(list.length) + ')</span></h4>\n<div class="rows">\n';
    for (const s of list) body += seriesRow(s) + '\n';
    body += '</div></div>\n';
  }

  if (sh._empty && sh._empty.length) {
    body += '<h3 class="sec">سلاسل مصدرها مش متاح حاليًا (' + num(sh._empty.length) + ')</h3>\n<div class="rows">\n';
    for (const s of sh._empty) {
      body += '<a class="row" href="/series/' + s.slugEnc + '/"><div class="play">' + PLAY_SVG + '</div>'
        + '<div class="t"><b>' + esc(s.title) + '</b><small>' + (s.reason === 'no-data' ? 'لسه مفيش بيانات حلقات عندنا' : 'كل حلقاتها غير متاحة على يوتيوب حاليًا') + '</small></div></a>\n';
    }
    body += '</div>\n';
  }

  body += '<div class="note">الشيخ: <b>' + esc(sh.name) + '</b>' + (sh.tag ? ' • التخصص: ' + esc(sh.tag) : '')
    + '<br>' + esc(RIGHTS) + '</div>\n';
  body += '<div class="links"><a class="btn" href="/">→ الرئيسية</a><a class="btn" href="/sheikh/">→ كل الشيوخ</a>'
    + '<a class="btn" href="/suggest/">اقترح شيخ</a><a class="btn" href="/report/?url=' + encodeURIComponent(url) + '&about=' + encodeURIComponent(sh.name) + '">بلّغ عن لينك مكسور</a></div>\n';

  const ld = [{
    '@context': 'https://schema.org', '@type': 'Person',
    name: sh.name, alternateName: sh.name.replace(/^(الشيخ|د\.|الدكتور|فضيلة)\s*/, ''),
    description: sh.bio || '', url: url, jobTitle: sh.tag || 'داعية',
    sameAs: sh.ch ? [sh.ch] : undefined, mainEntityOfPage: url
  }, breadcrumbs([['الرئيسية', '/'], ['كل الشيوخ', '/sheikh/'], [sh.name, '/sheikh/' + sh.id + '/']])];

  return shell({ title, desc, canonical: url, body, ld, active: 'sheikhs', ogType: 'profile' });
}

/* ---------------- صفحة سلسلة ---------------- */
/* صفحة سلسلة مصدرها مش متاح حاليًا — بتظهر بسبب واضح بدل ما تختفي */
function unavailableSeriesPage(s, sh) {
  const url = SITE + '/series/' + s.slugEnc + '/';
  const isData = s.reason === 'no-data';
  const title = 'موسوعة الشيوخ — ' + s.title + ' — ' + sh.name;
  const reasonText = isData
    ? 'بيانات حلقات السلسلة دي لسه مش متوفرة عندنا، فمفيش قائمة حلقات نعرضها. مش بنخمّن العناوين ولا بنخترع أرقام.'
    : 'كل حلقات السلسلة دي بقت غير متاحة على يوتيوب (فيديو خاص أو محذوف)، فمفيش حلقات نعرضها. بنعيد الفحص كل أسبوع، ولو رجعت الحلقات هتظهر تلقائيًا.';
  const srcLink = isData
    ? (sh.ch ? '<a class="btn primary" href="' + esc(sh.ch) + '" target="_blank" rel="noopener">' + YT_SVG + ' قناة الشيخ على يوتيوب</a>' : '')
    : '<a class="btn primary" href="https://www.youtube.com/playlist?list=' + encodeURIComponent(s.pid) + '" target="_blank" rel="noopener">' + YT_SVG + ' قائمة التشغيل على يوتيوب</a>';
  let body = '<div class="crumbbar"><a class="crumb" href="/sheikh/' + sh.id + '/">→ ' + esc(sh.name) + '</a><a class="crumb" href="/sheikh/">كل الشيوخ</a></div>\n';
  body += '<h3 class="sec">' + esc(s.title) + '</h3>\n';
  body += '<div class="note" style="font-size:1rem;line-height:2"><b>المصدر مش متاح حاليًا.</b><br>' + esc(reasonText) + '</div>\n';
  body += '<div class="links">' + srcLink
    + '<a class="btn" href="/sheikh/' + sh.id + '/">كل سلاسل ' + esc(sh.name) + '</a>'
    + '<a class="btn" href="/sections/">الأقسام</a></div>\n';
  body += '<div class="note">الشيخ: <b><a href="/sheikh/' + sh.id + '/">' + esc(sh.name) + '</a></b>'
    + (s.reason === 'all-unavailable' ? ' • سبب عدم الإتاحة: حلقات خاصة أو محذوفة على المصدر' : ' • سبب عدم العرض: مفيش بيانات حلقات عندنا') + '<br>' + esc(RIGHTS) + '</div>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, url: url, inLanguage: 'ar' },
    breadcrumbs([['الرئيسية', '/'], ['كل الشيوخ', '/sheikh/'], [sh.name, '/sheikh/' + sh.id + '/'], [s.title, '/series/' + s.slugEnc + '/']])];
  return shell({ title, desc: s.title + ' — ' + sh.name + ': ' + (isData ? 'بيانات الحلقات غير متوفرة عندنا حاليًا.' : 'الحلقات غير متاحة على يوتيوب حاليًا.'), canonical: url, body, ld, active: '', robots: 'noindex,follow' });
}

function seriesPage(s, sh) {
  const url = SITE + '/series/' + s.slugEnc + '/';
  const title = 'موسوعة الشيوخ — ' + s.title + ' — ' + sh.name;
  const isIw = String(s.pid).indexOf('iw:') === 0;
  const desc = s.title + ' — ' + sh.name + (s.g ? ' (' + s.g + ')' : '') + ': ' + pl(s.epCount)
    + (isIw ? ' من تسجيلات إسلام ويب الصوتية، مجانية وبلا إعلانات.'
      : (sh.src === 'archive' ? ' من أرشيف المحاضرات على يوتيوب.' : ' على يوتيوب.'));
  const playlistUrl = isIw ? (sh.ch || SITE + '/sheikh/' + sh.id + '/') : 'https://www.youtube.com/playlist?list=' + s.pid;

  let body = '<div class="crumbbar"><a class="crumb" href="/sheikh/' + sh.id + '/">→ ' + esc(sh.name) + '</a>'
    + '<a class="crumb" href="/sheikh/">كل الشيوخ</a></div>\n';
  body += '<h3 class="sec">' + esc(s.title) + '</h3>\n';
  body += '<p class="eporder">' + esc(s.orderLabel === 'numbered'
    ? 'الترتيب: مرتّب برقم الحلقة الأصلي زي ما المصدر نشره.'
    : 'الترتيب: ترتيب القناة زي ما هو على المصدر، من غير إعادة ترتيب.') + '</p>\n';
  if (sh.src === 'archive') body += '<p class="note">المصدر: ' + esc(sh.srcName || 'أرشيف المحاضرات') + '</p>\n';
  {
    const _secs = secsOf(sh.id).map(id => SEC_BY_ID[id] && SEC_BY_ID[id].name).filter(Boolean);
    body += '<p class="taxtag">نوع المادة: <b>' + esc(materialOf(s.g)) + '</b> <span class="tsrc">— من مجموعة القناة «' + esc(s.g || 'بلا مجموعة') + '»</span>'
      + (_secs.length ? ' · الموضوع: <b>' + esc(_secs.join('، ')) + '</b> <span class="tsrc">— من أقسام الشيخ</span>' : '')
      + '</p>\n';
  }
  body += '<div class="links">'
    + '<a class="btn primary" href="' + esc(playlistUrl) + '" target="_blank" rel="noopener">' + (isIw ? AUDIO_SVG + ' المصدر على إسلام ويب' : YT_SVG + ' شاهد السلسلة على يوتيوب') + '</a>'
    + '<a class="btn" href="/#/series/' + encodeURIComponent(s.sid) + '/' + encodeURIComponent(s.pid) + '">المشغّل على الموقع</a>'
    + '<a class="btn" href="/sheikh/' + sh.id + '/">كل سلاسل ' + esc(sh.name) + '</a>'
    + '</div>\n';
  body += '<div class="note">الشيخ: <b><a href="/sheikh/' + sh.id + '/">' + esc(sh.name) + '</a></b>'
    + (s.g ? ' • المجموعة: ' + esc(s.g) : '') + ' • ' + pl(s.epCount) + '<br>'
    + (isIw ? esc('تسجيلات صوتية منشورة على إسلام ويب، والحقوق لأصحابها. الموسوعة لا تستضيف أي مادة، وهي مجانية وبلا إعلانات.')
      : esc(RIGHTS)) + '</div>\n';
  if (secsOf(sh.id).length) {
    body += '<div class="secsum">أقسام الشيخ: ' + secsOf(sh.id).map(id =>
      '<a class="secchip" href="/section/' + id + '/">' + esc(SEC_BY_ID[id].name) + '</a>').join(' ') + '</div>\n';
  }

  body += '<h4 class="ephead">الحلقات <span>(' + num(s.epCount) + ')</span></h4>\n';
  body += '<div class="eplist">\n';
  s.episodes.forEach((e, i) => {
    const vid = e[0], et = e[1] || '', dur = e[2] || '', aud = e[3] || '';
    const href = aud ? aud : ('https://www.youtube.com/watch?v=' + encodeURIComponent(vid));
    body += '<div class="eprow"><a class="ep" id="ep-' + esc(vid) + '" href="' + esc(href) + '" target="_blank" rel="noopener">'
      + '<span class="epi">' + num(i + 1) + '</span>'
      + '<span class="ept2">' + (e[4] ? '<small class="epno">حلقة ' + num(e[4]) + '</small> ' : '') + esc(et) + (unavailable[vid] ? '<small class="availability-note">' + availabilityLabel(unavailable[vid]) + '</small>' : '') + '</span>'
      + '<span class="epd">' + esc(dur || (aud ? 'صوت' : '')) + '</span></a>'
      + '<a class="epmore" href="/episode/?v=' + encodeURIComponent(vid) + '" title="بطاقة الحلقة">بطاقة</a></div>\n';
  });
  if (!s.episodes.length) body += '<div class="note">يمكن مراجعة الحلقات لدى مصدر السلسلة.</div>\n';
  body += '</div>\n';

  const others = sh._series.filter(x => x.pid !== s.pid).slice(0, 6);
  if (others.length) {
    body += '<h3 class="sec">سلاسل أخرى لنفس الشيخ</h3>\n<div class="rows">\n';
    for (const o of others) body += seriesRow(o) + '\n';
    body += '</div>\n';
  }

  const ld = [{
    '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: s.title, description: desc, url: url, inLanguage: 'ar',
    isPartOf: { '@type': 'WebSite', name: 'موسوعة الشيوخ', url: SITE + '/' },
    about: { '@type': 'Person', name: sh.name, url: SITE + '/sheikh/' + sh.id + '/' },
    mainEntity: {
      '@type': 'ItemList', numberOfItems: s.epCount,
      itemListElement: s.episodes.slice(0, 20).map((e, i) => ({
        '@type': 'ListItem', position: i + 1, name: e[1] || ('الحلقة ' + (i + 1)),
        url: e[3] || ('https://www.youtube.com/watch?v=' + e[0])
      }))
    }
  }, breadcrumbs([['الرئيسية', '/'], ['كل الشيوخ', '/sheikh/'], [sh.name, '/sheikh/' + sh.id + '/'], [s.title, '/series/' + s.slugEnc + '/']])];

  return shell({ title, desc, canonical: url, body, ld, active: '', ogType: 'article' });
}

/* ---------------- فهرس الشيوخ ---------------- */
function countryList() {
  const m = new Map();
  SHEIKHS.forEach(sh => { const c = countryOf(sh); if (c && c !== 'غير موثقة' && c !== 'غير موثق') m.set(c, (m.get(c) || 0) + 1); });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
function filterBar() {
  const countries = countryList();
  let h = '<div class="shfilter" id="shfilter">';
  h += '<input id="shq" type="search" placeholder="ابحث باسم الشيخ أو التخصص أو البلد…" aria-label="بحث في الشيوخ">';
  h += '<select id="shsec" class="mobsel" aria-label="القسم"><option value="">كل الأقسام</option>';
  SECS.forEach(sec => { const n2 = SHEIKHS.filter(sh => secsOf(sh.id).indexOf(sec.id) > -1).length; if (!n2) return;
    h += '<option value="' + sec.id + '">' + esc(sec.name) + ' (' + num(n2) + ')</option>'; });
  h += '</select>';
  h += '<div class="frow secs"><span class="flabel">القسم</span><button class="fbtn on" data-f="sec" data-v="">الكل</button>';
  SECS.forEach(sec => { const n = SHEIKHS.filter(sh => secsOf(sh.id).indexOf(sec.id) > -1).length; if (!n) return;
    h += '<button class="fbtn" data-f="sec" data-v="' + sec.id + '">' + esc(sec.name) + ' <span class="fn">(' + num(n) + ')</span></button>'; });
  h += '</div><div class="frow"><span class="flabel">النوع</span><button class="fbtn on" data-f="kind" data-v="">الكل</button>'
    + '<button class="fbtn" data-f="kind" data-v="dai">داعية بسلاسل</button>'
    + '<button class="fbtn" data-f="kind" data-v="alim">بطاقة عالم</button></div>';
  const nDead = SHEIKHS.filter(sh => isDeceased(sh.id)).length;
  h += '<div class="frow"><span class="flabel">الحالة</span><button class="fbtn on" data-f="status" data-v="">الكل</button>'
    + '<button class="fbtn" data-f="status" data-v="alive">حي <span class="fn">(' + num(SHEIKHS.length - nDead) + ')</span></button>'
    + '<button class="fbtn" data-f="status" data-v="dead">راحل <span class="fn">(' + num(nDead) + ')</span></button></div>';
  if (countries.length) {
    h += '<div class="frow"><span class="flabel">البلد</span><select id="shcountry" aria-label="فلترة بالبلد"><option value="">كل البلدان</option>';
    countries.forEach(c => { h += '<option value="' + esc(c[0]) + '">' + esc(c[0]) + ' (' + num(c[1]) + ')</option>'; });
    h += '</select></div>';
  }
  h += '<div class="fcount" id="shcount"></div>'
    + '<div style="font-size:13px;color:#5b7280;margin-top:6px">شارة «راحل» تُعرض فقط لمن ثبتت وفاته من مصدر. اللي مالوش مصدر بيفضل بدون شارة.</div></div>';
  h += '<style>.shfilter{background:#fff;border:1px solid #d6e6ee;border-radius:14px;padding:12px;margin:0 0 16px}'
    + '.shfilter input{width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #d6e6ee;border-radius:10px;font:inherit;font-size:16px;margin-bottom:10px}'
    + '.frow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px}'
    + '.flabel{font-weight:800;color:#48606f;font-size:14px;margin-inline-end:4px}'
    + '.fbtn{font:inherit;font-size:14px;font-weight:700;padding:6px 12px;border-radius:999px;border:1.5px solid #d6e6ee;background:#fff;color:#0f766e;cursor:pointer}'
    + '.fbtn.on{background:#0f766e;color:#fff;border-color:#0f766e}'
    + '.fbtn .fn{font-weight:600;opacity:.8}'
    + '#shcountry{font:inherit;font-size:15px;padding:8px 10px;border:1.5px solid #d6e6ee;border-radius:10px;background:#fff;color:#17303a;max-width:100%;min-width:0;flex:1 1 160px}'
    + '.fcount{font-size:14px;color:#48606f;font-weight:700}'
    + '.sheikh.hide{display:none}'
    + '.stchips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}.stchips .chip{font-size:12px;padding:3px 9px;border-radius:999px;background:#eef6f9;color:#0f5c63;border:1px solid #d6e6ee;font-weight:700}.stchips .st-dead{background:#fff4e6;color:#8a4b00;border-color:#f0d3a8}'
    + '.mobsel{display:none;width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:12px;border:1.5px solid #d6e6ee;border-radius:12px;background:#fff;color:#17303a;margin-bottom:10px;min-height:48px}'
    + '@media(max-width:560px){.frow.secs{display:none}.mobsel{display:block}.fbtn{font-size:16px;padding:10px 14px;min-height:46px}}'
    + '</style>';
  h += '<script>document.addEventListener("DOMContentLoaded",function(){var bar=document.getElementById("shfilter");if(!bar)return;var grid=document.getElementById("shgrid");if(!grid)return;'
    + 'var cards=[].slice.call(grid.querySelectorAll(".sheikh"));var q=document.getElementById("shq"),sel=document.getElementById("shcountry"),cnt=document.getElementById("shcount");'
    + 'var st={sec:"",kind:"",status:""};function norm(s){return String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/ابن/g,"بن").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[ؤئ]/g,"ء").toLowerCase();}'
    + 'function toks(s){return norm(s).split(/[^0-9a-z\u0600-\u06FF]+/).filter(Boolean).map(function(w){return w.replace(/^ال/,"");});}'
    + 'function rank(hay,q){var t=toks(q);if(!t.length)return 2;var ws=toks(hay);if(t.every(function(x){return ws.indexOf(x)>=0;}))return 2;if(t.every(function(x){return ws.some(function(w){return w.indexOf(x)===0;});}))return 1;return 0;}'
    + 'function apply(){var term=(q&&q.value)?q.value.trim():"",c=sel?norm(sel.value):"";var shown=0;var rows=[];'
    + 'cards.forEach(function(el){var ok=true;'
    + 'if(st.sec&&(" "+el.getAttribute("data-sec")+" ").indexOf(" "+st.sec+" ")<0)ok=false;'
    + 'if(st.kind&&el.getAttribute("data-kind")!==st.kind)ok=false;'
    + 'if(st.status&&el.getAttribute("data-status")!==st.status)ok=false;'
    + 'if(c&&norm(el.getAttribute("data-country"))!==c)ok=false;'
    + 'var r=2;if(term){r=rank(el.getAttribute("data-name"),term);if(!r)ok=false;}rows.push({el:el,ok:ok,r:r});});'
    + 'var best=rows.some(function(x){return x.ok&&x.r===2;})?2:1;'
    + 'rows.forEach(function(x){var show=x.ok&&x.r>=best;x.el.classList.toggle("hide",!show);x.el.style.order=(x.r===2?0:1);if(show)shown++;});'
    + 'function arn(x){return String(x).replace(/[0-9]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".charAt(+d);});}'
    + 'if(cnt)cnt.textContent="ظاهر: "+arn(shown)+" من "+arn(cards.length);}'
    + 'bar.querySelectorAll(".fbtn").forEach(function(b){b.addEventListener("click",function(){var f=b.getAttribute("data-f");'
    + 'st[f]=b.getAttribute("data-v")||"";bar.querySelectorAll(".fbtn[data-f=\'"+f+"\']").forEach(function(x){x.classList.remove("on");});'
    + 'b.classList.add("on");apply();});});'
    + 'var secsel=document.getElementById("shsec");if(secsel)secsel.addEventListener("change",function(){st.sec=secsel.value;'
    + 'bar.querySelectorAll(".fbtn[data-f=\'sec\']").forEach(function(x){x.classList.toggle("on",x.getAttribute("data-v")===st.sec);});apply();});'
    + 'if(q)q.addEventListener("input",apply);if(sel)sel.addEventListener("change",apply);apply();});</script>';
  return h;
}
function sheikhIndexPage() {
  const url = SITE + '/sheikh/';
  const title = 'موسوعة الشيوخ — كل الشيوخ (' + num(SHEIKHS.length) + ')';
  const desc = 'فهرس كل شيوخ ودعاة الموسوعة (' + num(SHEIKHS.length) + ' شيخًا): ' + num(SERIES.length)
    + ' سلسلة و' + num(SHEIKHS.reduce((a, s) => a + s._eps, 0)) + ' حلقة، تُعرض عبر يوتيوب، مجانية وبلا إعلانات.';
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/sections/">→ الأقسام</a><a class="crumb" href="/ruhala/">→ شيوخنا الراحلون</a></div>\n';
  body += '<h3 class="sec">كل الشيوخ (' + num(SHEIKHS.length) + ')</h3>\n';
  body += '<p class="secsum"><a href="/ruhala/" style="color:#0f766e;font-weight:800">شيوخنا الراحلون (' + num(RUHALA.length) + ') ←</a></p>\n';
  body += PICK_HELP;
  body += filterBar();
  body += '<div class="grid" id="shgrid">\n';
  for (const sh of SHEIKHS) body += sheikhCard(sh) + '\n';
  body += '</div>\n';
  body += '<div class="note">' + esc(RIGHTS) + '</div>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, url: url, inLanguage: 'ar' },
    breadcrumbs([['الرئيسية', '/'], ['كل الشيوخ', '/sheikh/']])];
  return shell({ title, desc, canonical: url, body, ld, active: 'sheikhs' });
}

/* ---------------- الأقسام ---------------- */
function sectionStats(id) {
  const list = SHEIKHS.filter(sh => secsOf(sh.id).indexOf(id) > -1);
  const series = list.reduce((a, sh) => a + sh._series.length, 0);
  const eps = list.reduce((a, sh) => a + sh._eps, 0);
  return { sheikhs: list, series: series, eps: eps };
}
function sectionsIndexPage() {
  const url = SITE + '/sections/';
  const title = 'موسوعة الشيوخ — أقسام الموسوعة';
  const desc = 'أقسام موسوعة الشيوخ: ' + SECS.map(s => s.name).join('، ') + '. لكل قسم فهرس بالشيوخ والسلاسل، مجانًا وبلا إعلانات.';
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/sheikh/">كل الشيوخ</a></div>\n';
  body += '<h3 class="sec">أقسام الموسوعة (' + num(SECS.length) + ')</h3>\n';
  body += '<p class="secsum">'+esc(NOTE_SEC())+'</p>\n';
  body += '<div class="grid">\n';
  for (const sec of SECS) {
    const st = sectionStats(sec.id);
    body += '<a class="sheikh" href="/section/' + sec.id + '/">'
      + secAvatar(sec)
      + '<div class="info"><h4>' + esc(sec.name) + '</h4>'
      + '<div class="tag">' + (st.series ? shl(st.sheikhs.length) + ' • ' + sl(st.series) : shl(st.sheikhs.length) + ' • فهرس تراجم (قيد الإثراء)') + '</div>'
      + '<div class="bio">' + esc(sec.desc) + '</div></div></a>\n';
  }
  body += '</div>\n';
  body += '<div class="note">' + esc(RIGHTS) + '</div>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, url: url, inLanguage: 'ar' },
    breadcrumbs([['الرئيسية', '/'], ['الأقسام', '/sections/']])];
  return shell({ title, desc, canonical: url, body, ld, active: 'sections' });
}
function sectionPage(sec) {
  const url = SITE + '/section/' + sec.id + '/';
  const st = sectionStats(sec.id);
  const title = 'موسوعة الشيوخ — قسم ' + sec.name;
  const onlyAlim = st.series === 0;
  const desc = onlyAlim
    ? 'قسم ' + sec.name + ' في موسوعة الشيوخ: ' + sec.desc + '. ' + num(st.sheikhs.length)
      + ' عالمًا موثقًا ببطاقات فيها التخصص والبلد والزمن وأهم الأعمال ومصادرها، مجانًا وبلا إعلانات.'
    : 'قسم ' + sec.name + ' في موسوعة الشيوخ: ' + sec.desc + '. '
      + shl(st.sheikhs.length) + ' و' + sl(st.series) + ' و' + pl(st.eps) + ' على يوتيوب، مجانًا وبلا إعلانات.';
  let body = '<div class="crumbbar"><a class="crumb" href="/sections/">→ كل الأقسام</a><a class="crumb" href="/sheikh/">كل الشيوخ</a></div>\n';
  body += '<h3 class="sec">' + esc(sec.name) + '</h3>\n';
  body += '<p class="secsum">' + esc(sec.desc) + '</p>\n';
  body += '<div class="shstats">'
    + '<div class="cs"><b>' + num(st.sheikhs.length) + '</b><span>' + (onlyAlim ? 'عالم' : 'شيخ') + '</span></div>'
    + (onlyAlim ? '' : '<div class="cs"><b>' + num(st.series) + '</b><span>' + slWord(st.series) + '</span></div>'
      + '<div class="cs"><b>' + num(st.eps) + '</b><span>' + plWord(st.eps) + '</span></div>')
    + '</div>\n';
  body += '<p class="secsum">'+esc(NOTE_ONE())+'</p>\n';
  body += '<p class="secsum">سبب الإدراج: القسم بيجمع الشيوخ المصنّفين فيه في بطاقاتهم، والسلسلة بتظهر تحت شيخها — فالسلسلة الواحدة تقدر تظهر في أكتر من قسم، ومجموع أرقام الأقسام مش لازم يساوي الإجمالي العام.</p>\n';
  if (onlyAlim) body += '<div class="note">' + esc('القسم ده فهرس تراجم لحد دلوقتي: بطاقات موثقة للعلماء، ومفيش سلاسل مسندة له. مش بنحط سلاسل غير لما تبقى من مصدر رسمي متحقق.') + '</div>\n';
body += '<h3 class="sec">' + (onlyAlim ? 'علماء القسم' : 'شيوخ القسم') + '</h3>\n<div class="grid">\n';
  for (const sh of st.sheikhs) body += sheikhCard(sh) + '\n';
  body += '</div>\n';
  if (!onlyAlim) {
    body += '<h3 class="sec">سلاسل القسم (' + num(st.series) + ')</h3>\n';
    for (const sh of st.sheikhs) {
      body += '<div class="group"><h4><a href="/sheikh/' + sh.id + '/">' + esc(sh.name) + '</a> <span class="n">(' + num(sh._series.length) + ')</span></h4>\n<div class="rows">\n';
      for (const s of sh._series) body += seriesRow(s) + '\n';
      body += '</div></div>\n';
    }
  }
  const bks = booksFor(sec.id);
  if (bks.length) {
    body += '<h3 class="sec">كتب مرجعية في القسم</h3>\n<div class="rows">\n';
    for (const b of bks) {
      body += '<a class="row" href="' + esc(b.url) + '" target="_blank" rel="noopener"><div class="play">📖</div>'
        + '<div class="t"><b>' + esc(b.title) + '</b><small>' + esc(b.author) + ' — ' + esc(b.publisher) + '</small></div></a>\n';
    }
    body += '</div>\n';
  }
  body += '<div class="note">' + esc(RIGHTS) + '</div>\n';
  const ld = [{
    '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: sec.name, description: desc, url: url, inLanguage: 'ar',
    mainEntity: {
      '@type': 'ItemList', numberOfItems: st.sheikhs.length,
      itemListElement: st.sheikhs.slice(0, 50).map((sh, i) => ({
        '@type': 'ListItem', position: i + 1, name: sh.name, url: SITE + '/sheikh/' + sh.id + '/'
      }))
    }
  }, breadcrumbs([['الرئيسية', '/'], ['الأقسام', '/sections/'], [sec.name, '/section/' + sec.id + '/']])];
  return shell({ title, desc, canonical: url, body, ld, active: 'sections' });
}

/* ---------------- آخر الإضافات ---------------- */
const LATEST = SERIES.slice().sort((a, b) => (b.added || '').localeCompare(a.added || '') || (b.order - a.order));
/* آخر الإضافات متنوعة: آخر سلسلة لكل شيخ مختلف — عشان الموقع ما يبانش متوقف على شيخ واحد */
function latestDiverse(n) {
  const seen = new Set(), out = [];
  for (const s of LATEST) {
    if (seen.has(s.sid)) continue;
    seen.add(s.sid);
    out.push(s);
    if (out.length >= n) break;
  }
  return out;
}
function latestPage() {
  const url = SITE + '/latest/';
  const _div = latestDiverse(40);
  const _seen = new Set(_div.map(x => x.sid));
  const items = _div.concat(LATEST.filter(x => !_seen.has(x.sid))).slice(0, 100);
  const title = 'موسوعة الشيوخ — آخر الإضافات';
  const desc = 'أحدث السلاسل المضافة لموسوعة الشيوخ (' + sl(SERIES.length) + ' إجمالًا)، مجانًا وبلا إعلانات.';
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/sheikh/">كل الشيوخ</a></div>\n';
  body += '<h3 class="sec">آخر الإضافات</h3>\n';
  body += '<div class="rows">\n';
  for (const s of items) {
    body += '<a class="row" href="/series/' + s.slugEnc + '/">'
      + '<div class="play">' + PLAY_SVG + '</div>'
      + '<div class="t"><b>' + esc(s.title) + '</b><small>' + esc(s.sname) + ' • ' + (s.epCount ? pl(s.epCount) : '') + ' • ' + esc(s.added || '') + '</small></div>'
      + '</a>\n';
  }
  body += '</div>\n';
  body += '<div class="note">' + esc(RIGHTS) + '</div>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, url: url, inLanguage: 'ar',
    mainEntity: { '@type': 'ItemList', numberOfItems: items.length,
      itemListElement: items.slice(0, 30).map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.title, url: SITE + '/series/' + s.slugEnc + '/' })) } },
  breadcrumbs([['الرئيسية', '/'], ['آخر الإضافات', '/latest/']])];
  return shell({ title, desc, canonical: url, body, ld, active: '' });
}

/* ---------------- فورمات ---------------- */
function formPage(cfg) {
  const url = SITE + cfg.path;
  const ADDR = 'samisaleh875@gmail.com';
  const subject = 'موسوعة الشيوخ — ' + cfg.title;
  const mailHref = 'mailto:' + ADDR + '?subject=' + encodeURIComponent(subject);
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a></div>\n';
  body += '<h3 class="sec">' + esc(cfg.title) + '</h3>\n';
  body += '<p class="secsum">' + esc(cfg.intro) + '</p>\n';
  body += '<div class="mailbox">\n'
    + '  <a class="mailbtn" id="mailbtn" href="' + esc(mailHref) + '">' + MAIL_SVG + ' راسلنا على البريد</a>\n'
    + '  <div class="mailaddr"><span>أو انسخ العنوان:</span> <b id="mailaddr" dir="ltr">' + ADDR + '</b>'
    + ' <button type="button" class="btn" id="copyaddr">نسخ العنوان</button></div>\n'
    + '  <p class="hint">' + esc(cfg.hint || '') + '</p>\n'
    + '  <p class="hint2">لما تجهّز الرسالة، افتح الرابط اللي بيظهر وتأكد إن العنوان صح، وبعدها <b>اضغط إرسال داخل تطبيق البريد</b> — الرسالة مبتوصلناش غير لما تبعتها من بريدك.</p>\n'
    + '</div>\n';
  body += '<div class="note">' + esc(RIGHTS) + '</div>\n';
  const js = '(function(){'
    + 'var b=document.getElementById("mailbtn"),c=document.getElementById("copyaddr"),a=document.getElementById("mailaddr");'
    + 'if(b){try{var q=new URLSearchParams(location.search),u=q.get("url"),ab=q.get("about");'
    + 'if(u){var extra="\\n\\nالرابط: "+u;if(ab)extra+="\\nبخصوص: "+ab;'
    + 'b.setAttribute("href",b.getAttribute("href")+"&body="+encodeURIComponent("الرابط: "+u+(ab?"\\nبخصوص: "+ab:"")));}}catch(e){}}'
    + 'if(c&&a){c.addEventListener("click",function(){var t=a.textContent||"";var done=function(){c.textContent="تم نسخ العنوان";};'
    + 'if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done).catch(function(){fb();});}else{fb();}'
    + 'function fb(){var x=document.createElement("textarea");x.value=t;x.setAttribute("readonly","");x.style.position="fixed";x.style.opacity="0";document.body.appendChild(x);x.select();var ok=false;try{ok=document.execCommand("copy");}catch(e){}document.body.removeChild(x);c.textContent=ok?"تم نسخ العنوان":"انسخ العنوان يدويًا";}});}})();';
  body += '<script>' + js + '</script>\n';
  return shell({ title: 'موسوعة الشيوخ — ' + cfg.title, desc: cfg.intro, canonical: url, body, ld: [], active: '', robots: 'index,follow', noShare: true });
}

/* ---------------- صفحة قراءة الرسايل (اختيارية) ---------------- */
function inboxPage() {
  const url = SITE + '/inbox/';
  const body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a></div>\n'
    + '<h3 class="sec">صندوق الرسائل</h3>\n'
    + '<p class="secsum">مفيش صندوق رسائل آلي على الموقع: الاستضافة ثابتة ومفيش سيرفر بيستقبل رسايل. صفحة التواصل بتفتح تطبيق البريد على جهازك على عنوان الموسوعة مباشرة، والرسالة مبتتسجلش عندنا إلا لما تبعت من بريدك.</p>\n'
    + '<p class="note"><a href="/app/contact.html">صفحة التواصل</a> · <a href="mailto:samisaleh875@gmail.com">فتح البريد الإلكتروني</a></p>\n';
  return shell({ title: 'موسوعة الشيوخ — صندوق الرسائل', desc: 'معلومات عن استقبال رسائل الموسوعة.', canonical: url, body, ld: [], active: '', robots: 'noindex,nofollow', noShare: true });
}


/* ---------------- قاموس التصنيف ---------------- */
function taxonomyPage() {
  const url = SITE + '/taxonomy/';
  const title = 'موسوعة الشيوخ — قاموس التصنيف';
  const desc = 'قاموس التصنيف في موسوعة الشيوخ: نوع المادة (درس، خطبة، تلاوة، فتوى، برنامج) من مجموعة القناة نفسها، والموضوع من أقسام الشيخ — بمصدر كل وسم وعدده.';
  const byGroup = new Map();
  for (const s of SERIES) {
    const k = String(s.g || 'بلا مجموعة');
    if (!byGroup.has(k)) byGroup.set(k, { group: k, type: materialOf(k), scholars: new Set(), series: 0, eps: 0 });
    const r = byGroup.get(k);
    r.scholars.add(s.sid); r.series++; r.eps += s.epCount;
  }
  const byType = new Map();
  for (const r of byGroup.values()) {
    if (!byType.has(r.type)) byType.set(r.type, { type: r.type, series: 0, eps: 0 });
    const t = byType.get(r.type);
    t.series += r.series; t.eps += r.eps;
  }
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/sections/">كل الأقسام</a></div>\n';
  body += '<h3 class="sec">قاموس التصنيف</h3>\n';
  body += '<p class="secsum">كل سلسلة في الموسوعة عليها وسمان، وكل وسم مكتوب جنبه مصدره:</p>\n';
  body += '<div class="note" style="font-size:1rem;line-height:2">'
    + '<p><b>١. نوع المادة</b> — جاي من اسم مجموعة قائمة التشغيل عند القناة نفسها (مثل «خطب الجمعة» أو «فتاوى» أو «المصحف المرتل»). إحنا مش بنحكم على مضمون الحلقة؛ بنعيد عرض تصنيف صاحب القناة ونقول إنه منه.</p>'
    + '<p><b>٢. الموضوع</b> — جاي من أقسام الشيخ في الموسوعة (تفسير، حديث، فقه…). السلسلة الواحدة تقدر تظهر في أكتر من قسم، عشان كده مجموع أرقام الأقسام أكبر من الإجمالي.</p>'
    + '<p>أي سلسلة مجموعتها مش معروفة بتتكتب «غير مصنّف» بدل ما نخترع نوعًا.</p>'
    + '</div>\n';
  body += '<h3 class="sec">أنواع المواد</h3>\n<div class="numtable"><table><tr><td><b>نوع المادة</b></td><td>سلاسل</td><td>حلقات</td></tr>';
  const typeRows = [...byType.values()].sort((a, b) => b.series - a.series);
  for (const t of typeRows) {
    body += '<tr><td>' + esc(t.type) + '</td><td>' + num(t.series) + '</td><td>' + num(t.eps) + '</td></tr>';
  }
  body += '<tr><td><b>الإجمالي</b></td><td><b>' + num(SERIES.length) + '</b></td><td><b>' + num(TOTAL_EPS) + '</b></td></tr></table></div>\n';
  body += '<h3 class="sec">من مجموعة القناة إلى نوع المادة</h3>\n<div class="numtable"><table><tr><td>مجموعة القناة</td><td>نوع المادة</td><td>سلاسل</td><td>شيوخ</td></tr>';
  const groupRows = [...byGroup.values()].sort((a, b) => b.series - a.series);
  for (const r of groupRows) {
    body += '<tr><td>' + esc(r.group) + '</td><td>' + esc(r.type) + '</td><td>' + num(r.series) + '</td><td>' + num(r.scholars.size) + '</td></tr>';
  }
  body += '</table></div>\n';
  body += '<p class="secsum">عدد المجموعات المختلفة: ' + num(byGroup.size) + ' · عدد أنواع المواد: ' + num(byType.size) + '. الجدول بيتولد من بيانات السلاسل نفسها كل بناء.</p>\n';
  body += '<p style="font-size:16px;margin:14px 0 0"><a href="/sections/" style="color:#0f766e;font-weight:800">أقسام الموسوعة</a> · <a href="/audit/" style="color:#0f766e;font-weight:800">جرد البيانات</a> · <a href="/methodology/" style="color:#0f766e;font-weight:800">منهج الموسوعة</a></p>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url: url, inLanguage: 'ar' },
    breadcrumbs([['الرئيسية', '/'], ['قاموس التصنيف', '/taxonomy/']])];
  return shell({ title, desc, canonical: url, body, ld, active: '' });
}

/* ---------------- جرد البيانات ---------------- */
function inventoryRows() {
  const rows = [];
  for (const sh of SHEIKHS) {
    const eps = episodesFor(sh.id) || {};
    const declared = new Set();
    for (const g of Object.keys(sh.groups || {})) for (const it of sh.groups[g]) declared.add(it[1]);
    let rawRows = 0, unavail = 0, rejected = 0;
    for (const pid of Object.keys(eps)) {
      const list = (eps[pid] && eps[pid].e) || [];
      rawRows += list.length;
      const isDeclared = declared.has(pid);
      for (const e of list) {
        if (unavailable[e[0]]) { unavail++; continue; }
        if (!isDeclared) rejected++;
      }
    }
    const unique = new Set();
    let rowsShown = 0;
    for (const sr of sh._series) { rowsShown += sr.epCount; for (const e of sr.episodes) unique.add(e[0]); }
    const secs = secsOf(sh.id);
    rows.push({
      id: sh.id, name: sh.name, kind: sh.kind || 'dai',
      channel: sh.ch || '', source: (Array.isArray(sh.facts) && sh.facts.some(f => f && f[2])) ? 'مصدر مكتوب' : 'بلا مصدر مكتوب',
      sections: secs.join('|'), groups: Object.keys(sh.groups || {}).join('|'),
      series: sh._series.length, seriesEmpty: (sh._empty || []).length,
      rows: rowsShown, unique: unique.size,
      inSeriesDupes: IN_SERIES_DUPES.filter(d => d.sid === sh.id).length,
      rejected: rejected, unavailable: unavail, rawRows: rawRows,
      portrait: hasPhoto(sh.id) ? 'نعم' : 'لا'
    });
  }
  return rows;
}

function auditPage() {
  const url = SITE + '/audit/';
  const title = 'موسوعة الشيوخ — جرد البيانات';
  const desc = 'جرد بيانات موسوعة الشيوخ: الأعداد الفريدة والمتداخلة لكل شيخ وقسم، وقواعد العدّ، وتقرير قابل للتنزيل.';
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/methodology/">منهج الموسوعة</a></div>\n';
  body += '<h3 class="sec">جرد البيانات</h3>\n';
  body += '<p class="secsum">كل رقم هنا متحسوب من ملفات البيانات نفسها وقت البناء. الحلقة بتتعدّ مرة واحدة بمعرّف الفيديو، ومرات ظهورها في أكتر من سلسلة بتتعدّ لوحدها.</p>\n';
  body += '<div class="numtable"><table>'
    + '<tr><td>شيوخ وعلماء</td><td>' + num(SHEIKHS.length) + '</td></tr>'
    + '<tr><td>سلاسل منشورة</td><td>' + num(SERIES.length) + '</td></tr>'
    + '<tr><td>سلاسل مستبعدة (مصدرها مش متاح)</td><td>' + num(EMPTY_SERIES.length) + '</td></tr>'
    + '<tr><td>صفوف الحلقات في البيانات الخام</td><td>' + num(NUM_LOG.raw) + '</td></tr>'
    + '<tr><td>حلقات بقت خاصة أو محذوفة على المصدر</td><td>' + num(NUM_LOG.hidden) + '</td></tr>'
    + '<tr><td>حلقات في قوائم مش على القناة الرسمية (مرفوضة)</td><td>' + num(NUM_LOG.rejected) + '</td></tr>'
    + '<tr><td>تكرار حرفي جوه السلسلة (اتشال)</td><td>' + num(NUM_LOG.dupInside) + '</td></tr>'
    + '<tr><td>صفوف الحلقات المعروضة في صفحات السلاسل</td><td>' + num(NUM_LOG.rowsShown) + '</td></tr>'
    + '<tr><td>نفس الفيديو في أكتر من سلسلة (إدراجات إضافية)</td><td>' + num(NUM_LOG.dupAcross) + '</td></tr>'
    + '<tr><td><b>حلقات فريدة بمعرّف الفيديو</b></td><td><b>' + num(TOTAL_EPS) + '</b></td></tr>'
    + '</table></div>\n';
  body += '<h3 class="sec">حسب القسم</h3>\n<div class="numtable"><table><tr><td>القسم</td><td>شيوخ</td><td>سلاسل</td><td>حلقات</td></tr>';
  for (const sec of SECS) {
    const st = sectionStats(sec.id);
    body += '<tr><td><a href="/section/' + sec.id + '/" style="color:#0f766e;font-weight:800">' + esc(sec.name) + '</a></td><td>' + num(st.sheikhs.length) + '</td><td>' + num(st.series) + '</td><td>' + num(st.eps) + '</td></tr>';
  }
  body += '</table></div>\n';
  body += '<p class="secsum">مجموع أرقام الأقسام أكبر من الإجمالي لأن السلسلة الواحدة بتظهر في كل قسم فيه شيخها.</p>\n';
  body += '<h3 class="sec">تنزيل الجرد</h3>\n';
  body += '<p class="secsum">ملف لكل شيخ: التصنيفات، عدد السلاسل، صفوف الحلقات، الحلقات الفريدة، التكرار، غير المتاح، وحالة المصدر والصورة.</p>\n';
  body += '<div class="mailbox"><a class="mailbtn" href="/data/audit/inventory.csv" download>تنزيل CSV</a>'
    + ' <a class="mailbtn" href="/data/audit/inventory.json" download style="background:#1e3a8a">تنزيل JSON</a>'
    + '<p class="hint">الملفان بيتولدا مع كل بناء من نفس البيانات اللي بيتبني منها الموقع.</p></div>\n';
  body += '<p style="font-size:16px;margin:14px 0 0"><a href="/methodology/#numlog" style="color:#0f766e;font-weight:800">سجل تحديث الأرقام</a> · <a href="/taxonomy/" style="color:#0f766e;font-weight:800">قاموس التصنيف</a></p>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url: url, inLanguage: 'ar' },
    breadcrumbs([['الرئيسية', '/'], ['جرد البيانات', '/audit/']])];
  return shell({ title, desc, canonical: url, body, ld, active: '' });
}
function writeInventoryFiles() {
  const rows = inventoryRows();
  const dir = path.join(ROOT, 'data', 'audit');
  fs.mkdirSync(dir, { recursive: true });
  const totals = {
    generated: TODAY, scholars: SHEIKHS.length, series: SERIES.length, seriesExcluded: EMPTY_SERIES.length,
    rawRows: NUM_LOG.raw, hiddenUnavailable: NUM_LOG.hidden, rejectedPlaylists: NUM_LOG.rejectedPlaylists,
    rejectedEpisodes: NUM_LOG.rejected, inSeriesDuplicates: NUM_LOG.dupInside, rowsShown: NUM_LOG.rowsShown,
    crossSeriesDuplicateInsertions: NUM_LOG.dupAcross, uniqueEpisodes: TOTAL_EPS, sections: SECS.length
  };
  const sections = SECS.map(sec => { const st = sectionStats(sec.id); return { id: sec.id, name: sec.name, scholars: st.sheikhs.length, series: st.series, episodes: st.eps }; });
  fs.writeFileSync(path.join(dir, 'inventory.json'), JSON.stringify({ totals, sections, scholars: rows }, null, 1) + '\n');
  const head = ['sheikh_id', 'name', 'kind', 'channel', 'source', 'sections', 'groups', 'series', 'series_excluded', 'episode_rows', 'unique_episodes', 'in_series_duplicates', 'rejected_playlist_rows', 'unavailable', 'raw_rows', 'portrait'];
  const lines = [head.join(',')];
  for (const r of rows) {
    lines.push([r.id, '"' + String(r.name).replace(/"/g, '""') + '"', r.kind, r.channel, r.source,
      '"' + r.sections + '"', '"' + r.groups.replace(/"/g, '""') + '"', r.series, r.seriesEmpty, r.rows, r.unique,
      r.inSeriesDupes, r.rejected, r.unavailable, r.rawRows, r.portrait].join(','));
  }
  fs.writeFileSync(path.join(dir, 'inventory.csv'), '\uFEFF' + lines.join('\n') + '\n');
  const oh = ['scholar_id', 'scholar', 'series', 'playlist', 'episodes', 'order_label', 'number_pattern', 'numbered_episodes', 'reordered'];
  const ol = [oh.join(',')];
  for (const r of ORDER_ROWS) {
    ol.push([r.scholarId, '"' + String(r.scholar).replace(/"/g, '""') + '"', '"' + String(r.series).replace(/"/g, '""') + '"', r.playlist, r.episodes, r.orderLabel, r.pattern, r.numbered, r.changed ? 'نعم' : 'لا'].join(','));
  }
  fs.writeFileSync(path.join(dir, 'ordering.csv'), '\uFEFF' + ol.join('\n') + '\n');
  const numbered = ORDER_ROWS.filter(r => r.orderLabel === 'numbered').length;
  const changed = ORDER_ROWS.filter(r => r.changed).length;
  console.log('ترتيب الحلقات: ' + numbered + ' سلسلة بترقيم قابل للإثبات · ' + changed + ' منهم كانوا مقلوبين واتصلحوا · ' + (ORDER_ROWS.length - numbered) + ' سلسلة بترتيب القناة');
  console.log('جرد البيانات: ' + rows.length + ' شيخ · data/audit/inventory.csv');
}



function fmtDateAr(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(iso || '');
  const M = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const mo = parseInt(m[2], 10);
  return ar(String(parseInt(m[3], 10))) + ' ' + (M[mo - 1] || '') + ' ' + ar(m[1]);
}

/* ---------------- سجل المصادر ---------------- */
function sourceClassOf(sh) {
  if (sh.src === 'archive') return { key: 'archive', label: 'قناة أرشيفية (مش قناة صاحبها)' };
  if (sh.ch) return { key: 'channel', label: 'قناة مرتبطة بالشيخ' };
  if (Array.isArray(sh.facts) && sh.facts.some(f => f && f[2])) return { key: 'general', label: 'مصدر عام (ويكيبيديا)' };
  return { key: 'none', label: 'بلا مصدر' };
}
function sourcesPage() {
  const url = SITE + '/sources/';
  const title = 'موسوعة الشيوخ — سجل المصادر';
  const desc = 'سجل مصادر موسوعة الشيوخ: قناة كل شيخ ورابطها وحالة الرابط وتاريخ الفحص، ومصدر الترجمة، وحدود ما تحققنا منه.';
  const counts = { channel: 0, archive: 0, general: 0, none: 0 };
  const ok = { ok: 0, other: 0, unckecked: 0 };
  const rows = [];
  for (const sh of SHEIKHS) {
    const cls = sourceClassOf(sh);
    counts[cls.key]++;
    const st = CH_STATUS.channels[sh.id];
    if (cls.key === 'channel' || cls.key === 'archive') {
      if (!st) ok.unckecked++; else if (st.status === '200') ok.ok++; else ok.other++;
    }
    rows.push({ sh: sh, cls: cls, st: st });
  }
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/methodology/">منهج الموسوعة</a></div>\n';
  body += '<h3 class="sec">سجل المصادر</h3>\n';
  body += '<p class="secsum">لكل شيخ في الموسوعة سطر: نوع مصدره، ورابطه، وحالة الرابط يوم الفحص. الملف الكامل قابل للتنزيل تحت الجدول.</p>\n';
  body += '<div class="numtable"><table>'
    + '<tr><td>قنوات مرتبطة بالشيخ</td><td>' + num(counts.channel) + '</td></tr>'
    + '<tr><td>قنوات أرشيفية (مش قناة صاحبها)</td><td>' + num(counts.archive) + '</td></tr>'
    + '<tr><td>بمصدر عام بس (ويكيبيديا، بلا قناة)</td><td>' + num(counts.general) + '</td></tr>'
    + '<tr><td>بلا أي مصدر</td><td>' + num(counts.none) + '</td></tr>'
    + '<tr><td>روابط قنوات رجعت ٢٠٠ يوم ' + esc(fmtDateAr(CH_STATUS.checked) || '—') + '</td><td>' + num(ok.ok) + '</td></tr>'
    + '<tr><td>روابط قنوات مش شغالة</td><td>' + num(ok.other) + '</td></tr>'
    + '</table></div>\n';
  body += '<div class="note" style="font-size:1rem;line-height:2">'
    + '<p><b>إيه معنى «قناة مرتبطة»:</b> الرابط اللي في بيانات الموسوعة للشيخ، واتأكد إنه بيفتح. ملكية القناة مش متحققة عندنا لكل قناة، عشان كده مش بنكتب «القناة الرسمية» إلا لو ده مثبت بمصدر تاني.</p>'
    + '<p><b>فحص العينة:</b> أخدنا ' + num((CH_STATUS.sample || {}).size || 0) + ' حلقة عشوائية من قنوات مختلفة وفحصنا مالك كل فيديو بـYouTube oEmbed: '
    + num((CH_STATUS.sample || {}).confirmed || 0) + ' منهم من نفس القناة المرتبطة، '
    + num(((CH_STATUS.sample || {}).different_channel || []).length) + ' من قناة مختلفة، '
    + num(((CH_STATUS.sample || {}).unavailable || []).length) + ' مش متاح.</p>'
    + '<p><b>التراجم:</b> مصدر كل ترجمة مكتوب في بطاقة الشيخ (ويكيبيديا كمصدر عام، أو قناة الشيخ). التراجم اللي بلا مصدر مكتوب عليها «بلا مصدر مكتوب — قيد المراجعة».</p>'
    + '</div>\n';
  body += '<h3 class="sec">سطر لكل شيخ</h3>\n<div class="numtable"><table><tr><td>الشيخ</td><td>نوع المصدر</td><td>الرابط</td><td>حالة الفحص</td></tr>';
  const order = { channel: 0, archive: 1, general: 2, none: 3 };
  rows.sort((a, b) => (order[a.cls.key] - order[b.cls.key]) || String(a.sh.name).localeCompare(String(b.sh.name), 'ar'));
  for (const r of rows) {
    const st = r.st;
    const stTxt = st ? (st.status === '200' ? 'شغّال' : String(st.status)) : '—';
    body += '<tr><td><a href="/sheikh/' + r.sh.id + '/" style="color:#0f766e;font-weight:800">' + esc(r.sh.name) + '</a></td>'
      + '<td>' + esc(r.cls.label) + '</td>'
      + '<td>' + (r.sh.ch ? '<a href="' + esc(r.sh.ch) + '" target="_blank" rel="noopener" style="color:#0f766e">فتح</a>' : '—') + '</td>'
      + '<td>' + esc(stTxt) + '</td></tr>';
  }
  body += '</table></div>\n';
  body += '<h3 class="sec">تنزيل السجل</h3>\n';
  body += '<div class="mailbox"><a class="mailbtn" href="/data/audit/sources.csv" download>تنزيل CSV</a>'
    + ' <a class="mailbtn" href="/data/audit/sources.json" download style="background:#1e3a8a">تنزيل JSON</a>'
    + '<p class="hint">تاريخ آخر فحص للروابط: ' + esc(fmtDateAr(CH_STATUS.checked) || 'لسه') + ' · طريقة الفحص: ' + esc(CH_STATUS.method || '') + '</p></div>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url: url, inLanguage: 'ar' },
    breadcrumbs([['الرئيسية', '/'], ['سجل المصادر', '/sources/']])];
  return shell({ title, desc, canonical: url, body, ld, active: '' });
}
function writeSourcesFiles() {
  const dir = path.join(ROOT, 'data', 'audit');
  fs.mkdirSync(dir, { recursive: true });
  const rows = [];
  for (const sh of SHEIKHS) {
    const cls = sourceClassOf(sh);
    const st = CH_STATUS.channels[sh.id];
    rows.push({
      sheikh_id: sh.id, name: sh.name, source_class: cls.label,
      channel_url: sh.ch || '', channel_status: st ? st.status : '', checked: st ? CH_STATUS.checked : '',
      biography_source: (Array.isArray(sh.facts) && sh.facts.some(f => f && f[2])) ? 'مصدر مكتوب' : 'بلا مصدر مكتوب',
      series: sh._series.length, episodes: sh._eps
    });
  }
  fs.writeFileSync(path.join(dir, 'sources.json'), JSON.stringify({ checked: CH_STATUS.checked, method: CH_STATUS.method, sample: CH_STATUS.sample, scholars: rows }, null, 1) + '\n');
  const head = ['sheikh_id', 'name', 'source_class', 'channel_url', 'channel_status', 'checked', 'biography_source', 'series', 'episodes'];
  const lines = [head.join(',')];
  for (const r of rows) {
    lines.push([r.sheikh_id, '"' + String(r.name).replace(/"/g, '""') + '"', '"' + r.source_class + '"', r.channel_url, r.channel_status, r.checked, '"' + r.biography_source + '"', r.series, r.episodes].join(','));
  }
  fs.writeFileSync(path.join(dir, 'sources.csv'), '\uFEFF' + lines.join('\n') + '\n');
  console.log('سجل المصادر: ' + rows.length + ' شيخ · data/audit/sources.csv');
}


/* ---------------- صفحة الكتاب ---------------- */
function bookPage(b) {
  const url = SITE + '/books/' + b.id + '/';
  const title = 'موسوعة الشيوخ — ' + b.title;
  const desc = (b.title + ' — ' + b.author + '، ' + (b.publisher || '') + '. بطاقة تعريفية بلينك صفحة الناشر، بلا نسخة مرفوعة على الموقع.').slice(0, 300);
  const secNames = (b.sections || []).map(id => SEC_BY_ID[id] && SEC_BY_ID[id].name).filter(Boolean);
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/books/">كتب مرجعية</a></div>\n';
  body += '<h3 class="sec">' + esc(b.title) + '</h3>\n';
  body += '<p class="secsum">' + esc(b.author) + (b.publisher ? ' — ' + esc(b.publisher) : '') + '</p>\n';
  body += '<div class="numtable"><table>'
    + '<tr><td>المؤلف</td><td>' + esc(b.author) + '</td></tr>'
    + (b.publisher ? '<tr><td>الناشر</td><td>' + esc(b.publisher) + '</td></tr>' : '')
    + (b.tag ? '<tr><td>المجال</td><td>' + esc(b.tag) + '</td></tr>' : '')
    + (b.isbn ? '<tr><td>ISBN</td><td dir="ltr">' + esc(b.isbn) + '</td></tr>' : '')
    + (b.parts ? '<tr><td>الأجزاء</td><td>' + num(b.parts) + '</td></tr>' : '')
    + (b.pages ? '<tr><td>الصفحات</td><td>' + num(b.pages) + '</td></tr>' : '')
    + (secNames.length ? '<tr><td>الأقسام</td><td>' + secNames.map(n => esc(n)).join('، ') + '</td></tr>' : '')
    + '</table></div>\n';
  if (b.bio) body += '<p class="secsum">' + esc(b.bio) + '</p>\n';
  body += '<div class="mailbox"><a class="mailbtn" href="' + esc(b.url) + '" target="_blank" rel="noopener noreferrer">صفحة الكتاب عند الناشر</a>'
    + '<p class="hint">الموسوعة بتعرّف بالكتاب وبتوصل لصفحة الناشر بس. مفيش نسخة PDF أو ملف مرفوع على الموقع.</p></div>\n';
  if (secNames.length) {
    body += '<h3 class="sec">أقسام ليها صلة</h3>\n<p class="secsum">' + (b.sections || []).map(id => SEC_BY_ID[id] ? '<a href="/section/' + id + '/" style="color:#0f766e;font-weight:800">' + esc(SEC_BY_ID[id].name) + '</a>' : '').filter(Boolean).join(' · ') + '</p>\n';
  }
  body += '<div class="note">' + esc(RIGHTS) + '</div>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'Book', name: b.title, author: { '@type': 'Person', name: b.author }, publisher: b.publisher || undefined, url: b.url, inLanguage: 'ar' },
    breadcrumbs([['الرئيسية', '/'], ['كتب مرجعية', '/books/'], [b.title, '/books/' + b.id + '/']])];
  return shell({ title, desc, canonical: url, body, ld, active: '' });
}

/* ---------------- بطاقة الحلقة ---------------- */
function episodePage() {
  const url = SITE + '/episode/';
  const title = 'موسوعة الشيوخ — بطاقة الحلقة';
  const desc = 'بطاقة حلقة: العنوان، الشيخ، السلسلة، رقم الحلقة الأصلي، المدة، وحالة المصدر ورابط المشاهدة.';
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/sheikh/">كل الشيوخ</a></div>\n';
  body += '<h3 class="sec">بطاقة الحلقة</h3>\n';
  body += '<div id="epcard" class="note" style="font-size:1rem;line-height:2">جاري تحميل بيانات الحلقة…</div>\n';
  body += '<noscript><p class="hint">الصفحة دي محتاجة JavaScript عشان تجيب بيانات الحلقة.</p></noscript>\n';
  const js = '(function(){'
    + 'var box=document.getElementById("epcard");if(!box)return;'
    + 'var v=new URLSearchParams(location.search).get("v")||"";'
    + 'if(!/^[A-Za-z0-9_-]{6,20}$/.test(v)){box.textContent="مفيش رقم حلقة صالح في الرابط. مثال: /episode/?v=VIDEO_ID";return;}'
    + 'var shard=v.charAt(0).toUpperCase();'
    + 'fetch("/data/episodes/"+encodeURIComponent(shard)+".json",{cache:"force-cache"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json();}).then(function(d){'
    + 'var e=d[v];if(!e){box.textContent="الحلقة دي مش موجودة في الموسوعة.";return;}'
    + 'var sid=e[0],slug=e[5]||"",t=e[2]||"",dur=e[3]||"",num=e[4];'
    + 'fetch("/data/episodes/scholars.json",{cache:"force-cache"}).then(function(r){return r.json();}).catch(function(){return {};}).then(function(S){'
    + 'var name=(S&&S[sid])?S[sid]:sid;'
    + 'var rows=[];rows.push(["العنوان",t||"—"]);rows.push(["الشيخ","<a href=\\"/sheikh/"+sid+"/\\" style=\\"color:#0f766e;font-weight:800\\">"+name+"</a>"]);'
    + 'if(slug)rows.push(["السلسلة","<a href=\\"/series/"+encodeURIComponent(slug)+"/\\" style=\\"color:#0f766e;font-weight:800\\">"+((e[6]||""))+"</a>"]);'
    + 'if(num)rows.push(["رقم الحلقة الأصلي",String(num)]);'
    + 'if(dur)rows.push(["المدة",dur]);'
    + 'rows.push(["المصدر","<a href=\\"https://www.youtube.com/watch?v="+encodeURIComponent(v)+"\\" target=\\"_blank\\" rel=\\"noopener\\" style=\\"color:#0f766e;font-weight:800\\">فتح الحلقة على يوتيوب</a>"]);'
    + 'var h="<table>";rows.forEach(function(r){h+="<tr><td>"+r[0]+"</td><td>"+r[1]+"</td></tr>";});h+="</table>";box.innerHTML=h;'
    + '});});})();';
  body += '<script>' + js + '</script>\n';
  return shell({ title, desc, canonical: url, body, ld: [], active: '', robots: 'noindex,follow', noShare: true });
}

function writeEpisodeShards() {
  const dir = path.join(ROOT, 'data', 'episodes');
  fs.mkdirSync(dir, { recursive: true });
  const shards = {};
  const scholars = {};
  for (const sh of SHEIKHS) scholars[sh.id] = sh.name;
  for (const sr of SERIES) {
    for (const e of sr.episodes) {
      const k = String(e[0].charAt(0)).toUpperCase();
      if (!/^[A-Z0-9_-]$/.test(k)) continue;
      if (!shards[k]) shards[k] = {};
      shards[k][e[0]] = [sr.sid, sr.pid, e[1] || '', e[2] || '', e[4] || null, sr.slug, sr.title];
    }
  }
  let n = 0;
  for (const k of Object.keys(shards)) {
    fs.writeFileSync(path.join(dir, k + '.json'), JSON.stringify(shards[k]));
    n += Object.keys(shards[k]).length;
  }
  fs.writeFileSync(path.join(dir, 'scholars.json'), JSON.stringify(scholars));
  console.log('بطاقات الحلقات: ' + n + ' حلقة في ' + Object.keys(shards).length + ' ملف');
}


/* ---------------- البحث الموحّد ---------------- */
function searchPage() {
  const url = SITE + '/search/';
  const title = 'موسوعة الشيوخ — البحث';
  const desc = 'بحث موحّد في موسوعة الشيوخ: أسماء الشيوخ، عناوين السلاسل، ونصوص عناوين الحلقات — بنتايج مباشرة وروابط.';
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/sheikh/">كل الشيوخ</a></div>\n';
  body += '<h3 class="sec">البحث</h3>\n';
  body += '<p class="secsum">بحث واحد على الشيوخ والسلاسل والحلقات. بيدوّر في الاسم والعنوان، وبيتجاهل التشكيل وصور الهمزة والألف.</p>\n';
  body += '<div class="mailbox" style="padding:14px"><label for="sq" style="font-weight:800;font-size:16px">اكتب كلمة أو اسم</label>'
    + '<input id="sq" type="search" autocomplete="off" placeholder="مثال: الحويني · تفسير · صحيح البخاري" style="width:100%;box-sizing:border-box;margin-top:8px;padding:12px;border-radius:12px;border:1.5px solid #d6e6ee;font:inherit;font-size:17px">'
    + '<p class="hint" id="scount" role="status" aria-live="polite">—</p></div>\n';
  body += '<div id="sres"></div>\n';
  body += '<script src="/search-core.js"></script>\n';
  body += '<script>(function(){'
    + 'var q=document.getElementById("sq"),box=document.getElementById("sres"),cnt=document.getElementById("scount");'
    + 'var IDX=null,eps=[],epsLoaded=0,parts=0,timer=null;'
    + 'function loadIndex(){if(IDX)return Promise.resolve(IDX);return fetch("/search/search-index.json").then(function(r){return r.json();}).then(function(d){IDX=d;parts=d.parts||0;return d;});}'
    + 'function loadEpisodes(n){if(!parts||epsLoaded>=parts)return Promise.resolve();var want=Math.min(parts,epsLoaded+n);var jobs=[];for(var i=epsLoaded+1;i<=want;i++){jobs.push(fetch("/search/v2/s"+i+".json").then(function(r){return r.json();}).then(function(d){(d.e||[]).forEach(function(e){eps.push(e);});}).catch(function(){}));}epsLoaded=want;return Promise.all(jobs);}'
    + 'function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c];});}'
    + 'function render(list,query){if(!list.length){box.innerHTML="<div class=\\"note\\">مفيش نتايج لـ«"+esc(query)+"». جرّب كلمة أقصر أو اسم الشيخ بس.</div>";cnt.textContent="صفر نتيجة";return;}'
    + 'var labels={sheikh:"شيخ",series:"سلسلة",episode:"حلقة"};var h="<div class=\\"numtable\\"><table>";list.forEach(function(r){h+="<tr><td><span style=\\"font-size:12px;color:#5b6b7c\\">"+labels[r.type]+"</span> <a href=\\""+r.url+"\\" style=\\"color:#0f766e;font-weight:800\\">"+esc(r.title)+"</a></td><td>"+esc(r.sub||"")+"</td></tr>";});h+="</table></div>";box.innerHTML=h;cnt.textContent="عدد النتايج: "+list.length.toLocaleString("ar-EG");}'
    + 'function run(){var v=q.value.trim();if(v.length<2){box.innerHTML="";cnt.textContent="—";return;}loadIndex().then(function(){var quick=window.SearchCore.search(IDX,v,{limit:30});render(quick,v);'
    + 'if(v.length>=3){loadEpisodes(6).then(function(){var all=window.SearchCore.search(IDX,v,{limit:30,episodes:eps});render(all,v);});}});}'
    + 'q.addEventListener("input",function(){clearTimeout(timer);timer=setTimeout(run,220);});'
    + 'var pre=new URLSearchParams(location.search).get("q");if(pre){q.value=pre;run();}'
    + '})();</script>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url: url, inLanguage: 'ar',
    potentialAction: { '@type': 'SearchAction', target: SITE + '/search/?q={search_term_string}', 'query-input': 'required name=search_term_string' } },
    breadcrumbs([['الرئيسية', '/'], ['البحث', '/search/']])];
  return shell({ title, desc, canonical: url, body, ld, active: '', robots: 'index,follow' });
}
function writeSearchIndex() {
  const dir = path.join(ROOT, 'search');
  fs.mkdirSync(dir, { recursive: true });
  const scholars = SHEIKHS.map(sh => ({ id: sh.id, name: sh.name, tag: sh.tag || '', url: '/sheikh/' + sh.id + '/' }));
  const series = SERIES.map(s => ({ title: s.title, sname: s.sname, url: '/series/' + s.slugEnc + '/' }));
  let parts = 0;
  try { parts = JSON.parse(fs.readFileSync(path.join(dir, 'v2', 'index.json'), 'utf8')).parts || 0; } catch (e) {}
  fs.writeFileSync(path.join(dir, 'search-index.json'), JSON.stringify({ scholars, series, parts }));
  console.log('فهرس البحث: ' + scholars.length + ' شيخ · ' + series.length + ' سلسلة · ' + parts + ' جزء حلقات');
}

/* ---------------- صفحة 404 ---------------- */
function notFoundPage() {
  const body = '<div class="empty" style="margin-top:28px">'
    + '<b>مفيش صفحة بالعنوان ده</b>'
    + 'يمكن الرابط قديم أو فيه غلطة إملائية. جرّب من هنا:'
    + '<div class="links" style="justify-content:center;margin-top:16px">'
    + '<a class="btn primary" href="/">الرئيسية</a>'
    + '<a class="btn" href="/sections/">الأقسام</a>'
    + '<a class="btn" href="/sheikh/">كل الشيوخ</a>'
    + '</div></div>';
  return shell({
    title: 'موسوعة الشيوخ — الصفحة غير موجودة',
    desc: 'الصفحة المطلوبة غير موجودة. تصفّح الأقسام والشيوخ والسلاسل في موسوعة الشيوخ.',
    canonical: SITE + '/404.html', body, ld: [], active: '', robots: 'noindex,follow'
  });
}

/* ---------------- الكتابة ---------------- */

/* ---------------- منهج الموسوعة ---------------- */
function methodologyPage() {
  const url = SITE + '/methodology/';
  const title = 'منهج موسوعة الشيوخ — من نضمّن ومن لا نضمّن';
  const desc = 'منهج واضح لموسوعة الشيوخ: نضمّن الدعاة والعلماء عبر قنواتهم الرسمية فقط، بتضمين مباشر دون رفع أو إعادة نشر، ونستبعد كل ما ليس له مصدر رسمي.';
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/sheikh/">كل الشيوخ</a></div>\n';
  body += '<h3 class="sec">منهج الموسوعة</h3>\n';
  body += '<div class="note" style="font-size:1rem;line-height:2">'
    + '<p><b>١. المصدر الرسمي فقط.</b> كل سلسلة في الموسوعة تُعرض بالتضمين من القناة الرسمية لصاحبها على يوتيوب أو من موقعه الرسمي. لا نرفع تسجيلًا ولا نعيد نشره ولا نستعمل قنوات معادة الرفع.</p>'
    + '<p><b>٢. الحقوق لأصحابها.</b> الموسوعة لا تستضيف ملفات صوت أو صورة، ولا تفتح باب التحميل. المشاهدة والاستماع يحدثان على المصدر الأصلي، ويبقى الحق كاملًا لصاحبه.</p>'
    + '<p><b>٣. من نضمّن.</b> الدعاة والعلماء الذين لهم مادة صوتية أو مرئية منشورة على قناتهم الرسمية، أو تراث علمي موثّق تُعرّفه كتبه وشروحه.</p>'
    + '<p><b>٤. من لا نضمّن.</b> من لا مصدر رسمي له، أو من مادته محذوفة أو خاصة، أو من يظهر في قنوات غير رسمية أو معادة الرفع. ولا نضمّن محتوى يُنسب لغير صاحبه.</p>'
    + '<p><b>٥. بلا تصنيف مذهبي.</b> الموسوعة تُعرض على المسلمين جميعًا: نذكر التخصص (تفسير، حديث، فقه، تزكية…) ولا نوسم أحدًا بمذهب، ولا نعرض خلافات. الباب هنا للعلم لا للخصومة.</p>'
    + '<p><b>٦. التحقق الدوري.</b> نفحص روابط الحلقات على يوتيوب كل أسبوع، وأي حلقة اتشالت أو بقت خاصة بنشيلها من العرض فورًا — مفيش زرار بيوعد بحلقة مش موجودة. بنستقبل كمان بلاغات الزوار عن أي رابط لا يعمل.</p>'
    + '<p><b>٧. مجاني وبلا إعلانات.</b> الموسوعة صدقة جارية، بلا إعلانات ولا اشتراكات ولا بيع بيانات.</p>'
    + '<p><b>٨. التراجم ومصادرها.</b> بطاقة كل عالم فيها مصدر لكل معلومة. بعض التراجم — منها ' + num(deceasedWikiCount()) + ' من ' + num(deceasedTotal()) + ' في قائمة الراحلين — مصدرها ويكييبيديا كمصدر عام، ومكتوب عليها «مصدر عام» صريح. دي تراجم تحتاج مصدرًا متخصصًا أقوى، وسجلناها هنا بدل ما ندّعي توثيقًا كاملًا.</p>'
    + '<p><b>٩. سلاسل مصدرها مش متاح.</b> لو سلسلة كل حلقاتها بقت خاصة أو محذوفة على يوتيوب، أو مفيش عندنا بيانات حلقاتها، بنعرض صفحة تقول «المصدر مش متاح حاليًا» وسببها. مفيش إخفاء صامت ولا أرقام بتوعد بحلقات مش موجودة.</p>'
    + '<p><b>١٠. التراجم بلا سلاسل.</b> العلماء القدامى اللي مفيش لهم مادة صوتية عندنا معروضين كتراجم، ومكتوب على بطاقاتهم «مفيش سلاسل عندنا» — مش بنقدّمهم كمزوّدي محتوى.</p>'
    + '</div>\n';
  body += '<h3 class="sec" id="numlog">سجل تحديث الأرقام</h3>\n';
  body += '<p class="secsum">العدّاد اللي على الرئيسية بيتحسب من البيانات نفسها. يوم ' + NUM_LOG.date + ' اتغيّر حساب الحلقات: بقى يعدّ الفيديو مرة واحدة بدل ما يعدّه مرة لكل سلسلة، ورجّعنا حلقات كانت ناقصة. الجدول ده بيوضّح كل رقم رايح فين — مفيش فرق من غير تفسير.</p>\n';
  body += '<div class="numtable"><table>'
    + '<tr><td>صفوف الحلقات في البيانات الخام</td><td>' + num(NUM_LOG.raw) + '</td></tr>'
    + '<tr><td>− حلقات بقت خاصة أو محذوفة على يوتيوب (فحص ٢٤ ديسمبر ٢٠٢٦)</td><td>' + num(NUM_LOG.hidden) + '</td></tr>'
    + '<tr><td>− حلقات في ' + num(NUM_LOG.rejectedPlaylists) + ' قائمة تشغيل مش على القناة الرسمية (مرفوضة بالمنهج)</td><td>' + num(NUM_LOG.rejected) + '</td></tr>'
    + '<tr><td>− تكرار حرفي لنفس الفيديو جوه السلسلة نفسها</td><td>' + num(NUM_LOG.dupInside) + '</td></tr>'
    + '<tr><td><b>= صفوف الحلقات المعروضة في صفحات السلاسل</b></td><td><b>' + num(NUM_LOG.rowsShown) + '</b></td></tr>'
    + '<tr><td>− نفس الفيديو موجود في أكتر من سلسلة (بيتعدّ مرة واحدة في العدّاد)</td><td>' + num(NUM_LOG.dupAcross) + '</td></tr>'
    + '<tr><td><b>= حلقات فريدة في العدّاد</b></td><td><b>' + num(NUM_LOG.now) + '</b></td></tr>'
    + '<tr><td>العدّاد القديم اللي كان معروض قبل التحديث</td><td>' + num(NUM_LOG.oldCount) + '</td></tr>'
    + '<tr><td>الفرق (تكرارات اتشالت من العدّاد − حلقات رجعت)</td><td>' + num(NUM_LOG.diff) + '</td></tr>'
    + '</table></div>\n';
  body += '<p class="secsum">اللي رجع: ' + num(NUM_LOG.restored) + ' حلقة كانت في البيانات ومش منشورة. والـ' + num(NUM_LOG.excludedSeries) + ' سلسلة المستبعدة (' + num(NUM_LOG.allUnavailable) + ' كل حلقاتها مش متاحة على المصدر، و' + num(NUM_LOG.noData) + ' مفيش عندنا بيانات حلقاتها) صفحاتهم موجودة وبتقول «المصدر مش متاح حاليًا» — مش محسوبين في العدّاد.</p>\n';
  body += '<p style="font-size:16px;margin:14px 0 0"><a href="/suggest/" style="color:#0f766e;font-weight:800">اقترح شيخًا</a> · <a href="/report/" style="color:#0f766e;font-weight:800">بلّغ عن لينك مكسور</a> · <a href="/rights/" style="color:#0f766e;font-weight:800">حقوق المحتوى</a></p>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url: url, inLanguage: 'ar' },
    breadcrumbs([['الرئيسية', '/'], ['منهج الموسوعة', '/methodology/']])];
  return shell({ title, desc, canonical: url, body, ld, active: '' });
}

function manhajPage() {
  const url = SITE + '/manhaj/';
  const title = 'منهج الإضافة والرفض — موسوعة الشيوخ';
  const desc = 'منهج موسوعة الشيوخ بالتفصيل: معايير إضافة الشيخ والسلسلة، ومعايير الرفض، وليه التضمين الرسمي فقط، وإزاي نتعامل مع حقوق القنوات.';
  const sec = (t, inner) => '<h4 style="margin:18px 0 8px;font-size:1.12rem;color:#0f5c63">' + t + '</h4>' + inner;
  let body = '<div class="crumbbar"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/methodology/">→ منهج الموسوعة</a></div>\n';
  body += '<h3 class="sec">منهج الإضافة والرفض</h3>\n';
  body += '<div class="note" style="font-size:1rem;line-height:2">';
  body += sec('١. معايير إضافة شيخ', '<ul style="margin:0;padding-inline-start:22px">'
    + '<li>له مادة علمية منشورة (دروس أو خطب أو سلاسل) على <b>قناة رسمية</b> يملكها هو أو جهة معتمدة عنه.</li>'
    + '<li>اسمه وتخصصه واضحان من القناة نفسها أو من موقعه الرسمي.</li>'
    + '<li>السلسلة لها عنوان مستقل وقائمة تشغيل معروفة على القناة.</li>'
    + '<li>البيانات (البلد، سنة الوفاة، التخصص) تُذكر فقط إذا ثبتت من مصدر، وإلا تُترك فارغة.</li></ul>');
  body += sec('٢. معايير الرفض', '<ul style="margin:0;padding-inline-start:22px">'
    + '<li>لا قناة رسمية، أو المادة موجودة فقط على قنوات معادة الرفع.</li>'
    + '<li>قناة مجهولة الهوية أو منتحلة لاسم شيخ معروف.</li>'
    + '<li>محتوى منسوب لغير صاحبه، أو مادة محذوفة/خاصة.</li>'
    + '<li>مادة لا تخدم غرض الموسوعة (مقاطع جدل شخصي، أو محتوى لا علاقة له بالعلم الشرعي).</li>'
    + '<li>أي رقم أو معلومة غير قابلة للتحقق: <b>نتركها فارغة ولا نخترعها</b>.</li></ul>');
  body += sec('٣. ليه التضمين الرسمي فقط', '<p style="margin:0">لأن التضمين من القناة الأصلية: '
    + '(أ) يحفظ الحق لصاحبه كاملًا، (ب) يجعل المشاهدة تُحتسب لصاحب القناة، (ج) يضمن أن المادة لم تُحرَّر أو تُقتطع، '
    + '(د) يجعل التحديث تلقائيًا: لو حُذف الفيديو أو تغيّر، يظهر ذلك للمشاهد. الرفع وإعادة النشر يخالف كل ذلك.</p>');
  body += sec('٤. حقوق القنوات', '<ul style="margin:0;padding-inline-start:22px">'
    + '<li>الموسوعة لا تستضيف ملفات صوت أو صورة، ولا تفتح أي تحميل للمواد.</li>'
    + '<li>كل مادة تُعرض بمشغّل يوتيوب الرسمي داخل الصفحة، والمصدر مذكور في كل صفحة سلسلة.</li>'
    + '<li>أي صاحب حق يطلب إزالة مادته: نحذفها فورًا من الفهرس دون جدال، عبر صفحة «تواصل معي».</li>'
    + '<li>حقوق التصميم والنصوص لهذا الموقع محفوظة لصاحبه، وحقوق المواد لأصحاب القنوات.</li></ul>');
  body += '</div>\n';
  body += '<p style="font-size:16px;margin:14px 0 0"><a href="/suggest/" style="color:#0f766e;font-weight:800">اقترح شيخًا</a> · <a href="/report/" style="color:#0f766e;font-weight:800">بلّغ عن لينك مكسور</a> · <a href="/rights/" style="color:#0f766e;font-weight:800">حقوق المحتوى</a></p>\n';
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url: url, inLanguage: 'ar' },
    breadcrumbs([['الرئيسية', '/'], ['منهج الإضافة والرفض', '/manhaj/']])];
  return shell({ title, desc, canonical: url, body, ld, active: '' });
}

function writePage(rel, html) {
  const dir = path.join(ROOT, rel);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

let nSheikh = 0, nSeries = 0, nUnavailable = 0;
for (const sh of SHEIKHS) {
  writePage('sheikh/' + sh.id, sheikhPage(sh));
  nSheikh++;
  for (const s of sh._series) {
    writePage('series/' + s.slug, seriesPage(s, sh));
    nSeries++;
  }
  for (const s of (sh._empty || [])) {
    writePage('series/' + s.slug, unavailableSeriesPage(s, sh));
    nUnavailable++;
  }
}
writePage('sheikh', sheikhIndexPage());
writePage('ruhala', ruhalaPage());
writePage('sections', sectionsIndexPage());
for (const sec of SECS) writePage('section/' + sec.id, sectionPage(sec));
writePage('books', booksPage());
for (const b of BOOKS) writePage('books/' + b.id, bookPage(b));
writePage('episode', episodePage());
writePage('search', searchPage());
writeSearchIndex();
writeEpisodeShards();
writePage('latest', latestPage());
writePage('methodology', methodologyPage());
writePage('taxonomy', taxonomyPage());
writePage('audit', auditPage());
writePage('sources', sourcesPage());
writeSourcesFiles();
writeInventoryFiles();
writePage('manhaj', manhajPage());
writePage('suggest', formPage({
  type: 'suggest', path: '/suggest/', title: 'اقترح شيخ',
  intro: 'عارف شيخ أو داعية دروسه مفيدة ومحتواه على قناته الرسمية؟ ابعتلنا اسمه ورابط قناته الرسمية على البريد، وهنراجعها ونضيفه لو مناسب.',
  hint: 'اكتب في الرسالة: اسم الشيخ، رابط قناته الرسمية على يوتيوب، وسطرين عن تخصصه وأشهر سلاسله.'
}));
writePage('report', formPage({
  type: 'report', path: '/report/', title: 'بلّغ عن لينك مكسور',
  intro: 'لو لقيت لينك مش شغال أو حلقة مش موجودة، ابعتلنا الرابط والمشكلة على البريد وهنصلّحها.',
  hint: 'اكتب في الرسالة: رابط الصفحة أو الحلقة اللي فيها المشكلة، وإيه اللي بيحصل لما تفتحه.'
}));
/* صفحة تواصل عامة بلا إيميل ظاهر: /app/contact.html */
fs.mkdirSync(path.join(ROOT, 'app'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'app', 'contact.html'), formPage({
  type: 'suggest', path: '/app/contact.html', title: 'تواصل معي',
  intro: 'سؤال، ملاحظة، اقتراح شيخ، أو طلب إزالة مادة — ابعت على البريد وبنراجع الرسايل بانتظام.',
  hint: 'اكتب في الرسالة: اسمك (اختياري)، وسيلة تواصل لو تحب نرد عليك، وتفاصيل رسالتك.'
}));

fs.writeFileSync(path.join(ROOT, '404.html'), notFoundPage());

/* خريطة الأقسام لموقع SPA */
const secNames = {};
SECS.forEach(s => { secNames[s.id] = s.name; });
const photoDir = path.join(ROOT, 'brand', 'shuyukh-v1', 'scholars');
const scholarPhotos = fs.existsSync(photoDir)
  ? fs.readdirSync(photoDir).filter(n => /\.(jpg|jpeg|png|webp)$/i.test(n)).map(n => n.replace(/\.(jpg|jpeg|png|webp)$/i, ''))
  : [];
fs.writeFileSync(path.join(ROOT, 'sections-data.js'),
  'window.__SEC_NAMES__=' + JSON.stringify(secNames) + ';\n'
  + 'window.__SEC_SHEIKH__=' + JSON.stringify(SHEIKH_SECS) + ';\n'
  + 'window.__SCHOLAR_PHOTOS__=' + JSON.stringify(scholarPhotos) + ';\n');

/* ---------- بناء ملفات التطبيق من مصادرها (مصدر واحد، مفيش نسخة قديمة) ---------- */
{
  const crypto = require('crypto');
  const avJs = fs.readFileSync(path.join(ROOT, 'episode-availability.js'), 'utf8');
  const shApp = fs.readFileSync(path.join(ROOT, 'sh-app.js'), 'utf8');
  const appBundle = '/* Service Worker intentionally disabled: static site does not need offline caching. */\n'
    + '/* ==== episode-availability.js ==== */\n' + avJs + '\n/* ==== sh-app.js ==== */\n' + shApp;
  fs.writeFileSync(path.join(ROOT, 'app.js'), appBundle);
  const dataBundle = '/* ==== sheikhs-data.js ==== */\n' + fs.readFileSync(path.join(ROOT, 'sheikhs-data.js'), 'utf8')
    + '\n/* ==== sections-data.js ==== */\n' + fs.readFileSync(path.join(ROOT, 'sections-data.js'), 'utf8')
    + '\n/* ==== SHEIKHS alias ==== */\nvar SHEIKHS = window.__SHEIKHS_DATA__||[];\n';
  fs.writeFileSync(path.join(ROOT, 'data.js'), dataBundle);
  BUILD_HASH = crypto.createHash('sha1').update(appBundle).update(dataBundle)
    .update(fs.readFileSync(path.join(ROOT, 'prototype.js'), 'utf8')).digest('hex').slice(0, 10);
  console.log('app.js وdata.js اتولدوا من المصادر — بصمة ' + BUILD_HASH);
}

/* صفحة صندوق الرسايل — محمية بمفتاح، مش في الريبو */
writePage('inbox', inboxPage());


/* ---------------- حقن قسم الرئيسية (الأقسام + آخر الإضافات) ---------------- */
function homeBlock() {
  const secLinks = SECS.map(sec => {
    const st = sectionStats(sec.id);
    return '<a href="/section/' + sec.id + '/" style="display:inline-block;margin:0 0 8px 8px;padding:8px 14px;border:1.5px solid #d6e6ee;border-radius:999px;background:#fff;color:#0f766e;font-weight:800;font-size:15px;text-decoration:none">'
      + esc(sec.name) + ' <span class="sec-count" style="font-weight:700;font-size:13px">(' + num(st.sheikhs.length) + ')</span></a>';
  }).join('');
  const latest = latestDiverse(8).map(s =>
    '<li style="margin-bottom:6px"><a href="/series/' + s.slugEnc + '/" style="color:#0f766e;font-weight:700">' + esc(s.title) + '</a>'
    + ' <span class="sec-series" style="font-size:14px">— ' + esc(s.sname) + '</span></li>').join('');
  const logLine = '<p class="numlog"><b>سجل تحديث ' + NUM_LOG.date + ':</b> العدّاد كان ' + num(NUM_LOG.oldCount)
    + ' حلقة وبقى ' + num(NUM_LOG.now) + ' — الفرق ' + num(NUM_LOG.diff) + ' كله تكرار بنفس معرّف الفيديو اتشال من العدّاد، '
    + 'ورجّعنا ' + num(NUM_LOG.restored) + ' حلقة كانت ناقصة. <a href="/methodology/#numlog">التفصيل ←</a></p>';
  return logLine
    + '<p><a href="/#/start">ابدأ من هنا: ثلاثة مسارات مقترحة</a></p>'
    + '<h3 style="font-size:19px;margin:18px 0 8px;color:#0f766e">أقسام الموسوعة</h3>'
    + '<div style="margin-bottom:6px">' + secLinks + '</div>'
    + '<h3 style="font-size:19px;margin:18px 0 8px;color:#0f766e">آخر الإضافات</h3>'
    + '<ul style="font-size:16px;margin:0;padding-inline-start:22px">' + latest + '</ul>'
    + '<p style="font-size:16px;margin:10px 0 0"><a href="/latest/" style="color:#0f766e;font-weight:800">كل الإضافات ←</a> · <a href="/books/" style="color:#0f766e;font-weight:800">كتب مرجعية ←</a> · <a href="/ruhala/" style="color:#0f766e;font-weight:800">شيوخنا الراحلون ←</a></p>'
    + '<h3 style="font-size:19px;margin:18px 0 8px;color:#0f766e">شارك معنا</h3>'
    + '<p style="font-size:16px;margin:0"><a href="/suggest/" style="color:#0f766e;font-weight:800">اقترح شيخًا</a> · <a href="/report/" style="color:#0f766e;font-weight:800">بلّغ عن لينك مكسور</a></p>';
}
{
  const re = /<!--AUTO:HOME:START-->[\s\S]*?<!--AUTO:HOME:END-->/;
  /* أرقام الصفحة الرئيسية تتولد من البيانات نفسها (RULES §4: ممنوع رقم مكتوب بإيد) */
  const arNum = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
  const arGroup = n => arNum(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '٬'));
  const totalEps = TOTAL_EPS;
  const nSh = arGroup(SHEIKHS.length), nSe = arGroup(SERIES.length), nEp = arGroup(totalEps);
  const heroStats = '<a class="hstat reveal in" href="#/sheikhs"><b data-count="' + SHEIKHS.length + '">' + nSh + '</b><span>شيخًا</span></a>'
    + '<a class="hstat reveal in" href="#/lessons"><b data-count="' + SERIES.length + '">' + nSe + '</b><span>سلسلة</span></a>'
    + '<a class="hstat reveal in" href="#/latest"><b data-count="' + totalEps + '">' + nEp + '</b><span>حلقة</span></a>'
    + '<a class="hstat reveal in" href="#/texts"><b data-count="4">٤</b><span>متون</span></a>'
    + '<a class="hstat reveal in" href="#/topic/core"><span>موضوعات</span></a>';
  const visibleSections = (() => { try { const sj = JSON.parse(fs.readFileSync(path.join(ROOT, 'sections.json'), 'utf8')); return (sj.sections || []).length; } catch (e) { return 0; } })();
  const siteCounts = '<script>window.__SITE_COUNTS__={"sheikhs":' + SHEIKHS.length + ',"series":' + SERIES.length + ',"episodes":' + totalEps + ',"sections":' + visibleSections
    + ',"log":' + JSON.stringify({ date: NUM_LOG.date, old: NUM_LOG.oldCount, now: NUM_LOG.now, diff: NUM_LOG.diff, restored: NUM_LOG.restored }) + '};</script>';
  let synced = indexHtml
    // امسح كل النسخ القديمة أولًا؛ بعض الصفحات تراكم فيها تعريف العداد مرات كثيرة.
    .replace(/<script>window\.__SITE_COUNTS__=[\s\S]*?<\/script>\s*/g, '')
    .replace('</head>', siteCounts + '\n</head>')
    .replace(/<div class="hstats">[\s\S]*?<\/div>/, '<div class="hstats">' + heroStats + '</div>')
    .replace(/(يوتيوب: )[^<]*?(عالمًا وداعية و)[^<]*?(سلسلة، مجانية)/, '$1' + nSh + ' $2' + nSe + ' $3')
    .replace(/(مكتبة مرتّبة لأبرز الدعاة والعلماء: )[^<]*?(حلقة،)/, '$1' + nSh + ' عالمًا وداعية و' + nSe + ' سلسلة و' + nEp + ' $2')
    .replace(/تصفّح كل الشيوخ \([^)]*\)/, 'تصفّح كل الشيوخ (' + nSh + ')');
  /* كسر الكاش: رقم إصدار جديد مع كل بناء عشان المتصفح ما يفضلش على نسخة قديمة من app.js */
  synced = synced.replace(/(app|data|sections-data|prototype)\.js\?v=[^"'&]*/g, '$1.js?v=' + BUILD_HASH);
  /* وصف الصفحة: من نفس بيانات العدّادات، ومن غير رقم الحلقات لأنه بيتغير مع فحص التوفّر */
  const descText = 'موسوعة الشيوخ: ' + nSh + ' شيخًا و' + nSe + ' سلسلة و' + arGroup(visibleSections) + ' قسمًا علميًا، مجانية وبلا إعلانات.';
  synced = synced
    .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + descText + '">')
    .replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + descText + '">')
    .replace(/<meta name="twitter:description" content="[^"]*">/, '<meta name="twitter:description" content="' + descText + '">')
    /* أرقام البطاقة الساكنة (قبل ما JavaScript يشتغل) من نفس المصدر */
    .replace(/<b data-dx-count="\d+" data-dx-metric="scholars">[^<]*<\/b>/, '<b data-dx-count="' + SHEIKHS.length + '" data-dx-metric="scholars">' + nSh + '</b>')
    .replace(/<b data-dx-count="\d+" data-dx-metric="series">[^<]*<\/b>/, '<b data-dx-count="' + SERIES.length + '" data-dx-metric="series">' + nSe + '</b>')
    .replace(/<b data-dx-count="\d+" data-dx-metric="episodes">[^<]*<\/b>/, '<b data-dx-count="' + totalEps + '" data-dx-metric="episodes">' + nEp + '</b>')
    .replace(/<b data-dx-count="\d+" data-dx-metric="sections">[^<]*<\/b>/, '<b data-dx-count="' + visibleSections + '" data-dx-metric="sections">' + arGroup(visibleSections) + '</b>');
  /* سطر سجل التحديث فوق الطية، جوّه بلوك الأرقام نفسه */
  {
    const mini = '<p class="numlog numlog-mini"><b>سجل تحديث ' + NUM_LOG.date + ':</b> العدّاد كان ' + num(NUM_LOG.oldCount)
      + ' حلقة وبقى ' + num(NUM_LOG.now) + ' — الفرق ' + num(NUM_LOG.diff) + ' كله تكرار بنفس معرّف الفيديو، ورجّعنا '
      + num(NUM_LOG.restored) + ' حلقة كانت ناقصة. <a href="/methodology/#numlog">التفصيل ←</a></p>';
    let s2 = synced.replace(/<p class="numlog numlog-mini">[\s\S]*?<\/p>/g, '');
    s2 = s2.replace(/(<div class="dx-stat"><b data-dx-count="\d+" data-dx-metric="sections">[^<]*<\/b><span>[^<]*<\/span><\/div><\/section>)/, (m) => m + mini);
    synced = s2;
  }
  const countTags = synced.match(/<script>window\.__SITE_COUNTS__=[\s\S]*?<\/script>/g) || [];
  if (countTags.length !== 1) throw new Error('عدادات الموقع: يجب أن يوجد تعريف واحد فقط لـ __SITE_COUNTS__، الموجود: ' + countTags.length);
  const countPayload = JSON.parse(countTags[0].slice('<script>window.__SITE_COUNTS__='.length, -'</script>'.length).replace(/;$/, ''));
  if (countPayload.sheikhs !== SHEIKHS.length || countPayload.series !== SERIES.length || countPayload.episodes !== totalEps || countPayload.sections !== visibleSections) {
    throw new Error('عدادات الموقع لا تطابق البيانات المصدرية: ' + JSON.stringify(countPayload));
  }
  if (re.test(synced)) {
    const updated = synced.replace(re, '<!--AUTO:HOME:START-->' + homeBlock() + '<!--AUTO:HOME:END-->');
    fs.writeFileSync(path.join(ROOT, 'index.html'), updated);
  } else {
    console.log('تحذير: علامات AUTO:HOME مش موجودة في index.html');
  }
  const idxFinal = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (!idxFinal.includes('content="' + descText + '"')) throw new Error('وصف الصفحة مش متولّد من البيانات: ' + descText);
  const staleEp = idxFinal.match(/data-dx-metric="episodes">([^<]*)</);
  if (staleEp && staleEp[1] !== nEp) throw new Error('بطاقة الحلقات الساكنة فيها ' + staleEp[1] + ' بدل ' + nEp);
  console.log('وصف الصفحة: ' + descText);
  console.log('سجل التحديث: قديم ' + NUM_LOG.oldCount + ' · جديد ' + NUM_LOG.now + ' · فرق ' + NUM_LOG.diff + ' · مكرر بين السلاسل ' + NUM_LOG.dupAcross + ' · مكرر جوه السلسلة ' + NUM_LOG.dupInside + ' · رجع ' + NUM_LOG.restored + ' · خام ' + NUM_LOG.raw + ' · غير متاح ' + NUM_LOG.hidden + ' · مرفوض ' + NUM_LOG.rejected);
  console.log('أرقام الرئيسية: ' + nSh + ' شيخ، ' + nSe + ' سلسلة، ' + nEp + ' حلقة');

  /* النسخة الإنجليزية: نفس التطبيق بمسار /en/ ولغة إنجليزية */
  let arHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  // وحّد وسوم اللغة قبل توليد النسخة الإنجليزية: وسم واحد فقط لكل hreflang.
  const seenLanguages = new Map();
  arHtml = arHtml.replace(/<link\b[^>]*\brel=["']alternate["'][^>]*>/gi, tag => {
    const match = tag.match(/\bhreflang=["']([^"']+)["']/i);
    if (!match) return tag;
    const language = match[1].toLowerCase();
    const previous = seenLanguages.get(language);
    if (previous && previous !== tag) {
      throw new Error('وسوم hreflang متعارضة للغة ' + language);
    }
    if (previous) return '';
    seenLanguages.set(language, tag);
    return tag;
  });
  if (!arHtml.includes('hreflang="en"')) {
    arHtml = arHtml.replace('<link rel="canonical" href="https://samisaleh875-ai.github.io/shuyukh/">',
      '<link rel="canonical" href="https://samisaleh875-ai.github.io/shuyukh/"><link rel="alternate" hreflang="ar" href="https://samisaleh875-ai.github.io/shuyukh/"><link rel="alternate" hreflang="en" href="https://samisaleh875-ai.github.io/shuyukh/en/"><link rel="alternate" hreflang="x-default" href="https://samisaleh875-ai.github.io/shuyukh/">');
  }
  const originalArabicHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (arHtml !== originalArabicHtml) fs.writeFileSync(path.join(ROOT, 'index.html'), arHtml);
  const enHtml = arHtml
    .replace('<html lang="ar" dir="rtl"', '<html lang="en" dir="ltr"')
    .replace('<head>', '<head>\n<base href="/">', 1)
    .replace('<link rel="canonical" href="https://samisaleh875-ai.github.io/shuyukh/">',
      '<link rel="canonical" href="https://samisaleh875-ai.github.io/shuyukh/en/">')
    .replace('<title>موسوعة الشيوخ — خطب ودروس وسلاسل على يوتيوب</title>', '<title>Encyclopedia of Scholars — sermons, lessons and series</title>');
  fs.mkdirSync(path.join(ROOT, 'en'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'en', 'index.html'), enHtml);
  /* نسخة من المانيفست جوه /en/ عشان أي متصفح يحل المسار نسبةً لمجلد الصفحة يلاقيه 200 */
  fs.copyFileSync(path.join(ROOT, 'manifest.webmanifest'), path.join(ROOT, 'en', 'manifest.webmanifest'));
  /* مرجع اللغة في النسخة العربية */
  let idxNow = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (!idxNow.includes('hreflang="en"')) {
    idxNow = idxNow.replace('<link rel="canonical" href="https://samisaleh875-ai.github.io/shuyukh/">',
      '<link rel="canonical" href="https://samisaleh875-ai.github.io/shuyukh/"><link rel="alternate" hreflang="ar" href="https://samisaleh875-ai.github.io/shuyukh/"><link rel="alternate" hreflang="en" href="https://samisaleh875-ai.github.io/shuyukh/en/"><link rel="alternate" hreflang="x-default" href="https://samisaleh875-ai.github.io/shuyukh/">');
    fs.writeFileSync(path.join(ROOT, 'index.html'), idxNow);
  }
}

/* ---------------- الصفحات القانونية: خاصة بموسوعة الشيوخ وحدها ---------------- */
function legalCards(body) {
  const i = body.indexOf('<h4>');
  const pre = i > 0 ? body.slice(0, i).trim() : '';
  const rest = i >= 0 ? body.slice(i) : body;
  const cards = [];
  rest.split('<h4>').slice(1).forEach(c => {
    const m = c.match(/^([\s\S]*?)<\/h4>([\s\S]*)$/);
    if (!m) return;
    const inner = m[2].trim().replace(/<span dir="ltr" style="unicode-bidi:isolate">([\s\S]*?)<\/span>/g,
      '<b class="fname" dir="ltr">$1</b><br>');
    cards.push({ h: m[1].trim(), inner: inner });
  });
  const single = cards.some(c => c.inner.length > 780);
  let out = '';
  if (pre) out += '<div class="legalcard legalpre">' + pre + '</div>';
  out += '<div class="legalgrid' + (single ? ' single' : '') + '">';
  cards.forEach(c => { out += '<section class="legalcard"><h2>' + c.h + '</h2>' + c.inner + '</section>'; });
  out += '</div>';
  return out;
}
function legalShell(slug, title, desc, body) {
  const url = SITE + '/' + slug + '/';
  return shell({
    title: title + ' — موسوعة الشيوخ', desc: desc, canonical: url, active: '', noShare: true,
    body: '<div class="pagehead">'
      + '<nav class="crumbbar" aria-label="مسار التنقل"><a class="crumb" href="/">→ الرئيسية</a><a class="crumb" href="/sheikh/">→ كل الشيوخ</a></nav>'
      + '<h1>' + esc(title) + '</h1>'
      + '<p class="pagelead">' + esc(desc) + '</p>'
      + '</div>\n'
      + legalCards(body)
      + '<div class="legalnote">موسوعة الشيوخ موقع مستقل، ومصادر المواد موضّحة في الموسوعة.</div>\n'
      + '<div class="pagelinks"><a class="btn" href="/privacy/">سياسة الخصوصية</a><a class="btn" href="/terms/">الشروط والأحكام</a><a class="btn" href="/rights/">حقوق المحتوى والمصادر</a><a class="btn" href="/contact/">اتصل بنا</a></div>\n',
    ld: [breadcrumbs([['الرئيسية', '/'], [title, '/' + slug + '/']])]
  });
}
function privacyPage() {
  let body = '<p>موسوعة الشيوخ موقع مجاني بلا إعلانات، ومفيش فيه تسجيل حساب ولا شراء ولا اشتراك.</p>\n'
    + '<h4>اللي بنحتفظ بيه على جهازك</h4>\n'
    + '<p>المفضلة، والوضع الليلي، واللغة، وآخر موضع وقفت عنده — كلها بتتخزن في متصفحك (localStorage) ومش بتتبعت لأي سيرفر.</p>\n'
    + '<h4>العدّادات</h4>\n'
    + '<p>لا يستخدم الموقع حاليًا عدّاد زيارات أو تحميلات، ولا يرسل بيانات التصفح إلى خدمة إحصاء خارجية.</p>\n'
    + '<h4>نماذج الاقتراح والبلاغ</h4>\n'
    + '<p>النماذج لا تحفظ البيانات داخل الموقع ولا ترسلها تلقائيًا. عند تجهيز الرسالة يظهر رابط يفتح تطبيق البريد برسالة تحتوي على البيانات التي أدخلتها؛ ولن تصل إلينا إلا إذا فتحت الرابط وضغطت إرسال في تطبيق البريد. تخضع الرسالة بعد ذلك لسياسة مزود البريد الذي تستخدمه.</p>\n'
    + '<h4>يوتيوب</h4>\n'
    + '<p>كل الخطب والدروس والتلاوات بتتعرض من يوتيوب نفسه (تضمين رسمي أو رابط)، ويوتيوب ممكن يحط كوكيز على جهازك حسب سياسة جوجل. إحنا مش بنحط كوكيز تتبّع ولا بنبيع بيانات لأي حد.</p>\n'
    + '<h4>حقوق المحتوى</h4>\n'
    + '<p>الموقع مش بيستضيف ولا بيعيد رفع أي صوت أو فيديو، والحقوق لأصحاب القنوات. لو أنت صاحب محتوى وعايز حاجة تتشال، استخدم <a href="/app/contact.html">صفحة التواصل</a>.</p>\n'
    + '<h4>تغييرات</h4>\n'
    + '<p>لو السياسة اتغيرت، التغيير هيظهر في الصفحة دي.</p>';
  body += '<h4>التواصل</h4>\n<p>لأي استفسار أو طلب إزالة، ابعت على <a href="mailto:samisaleh875@gmail.com">samisaleh875@gmail.com</a> أو من <a href="/app/contact.html">صفحة التواصل</a>.</p>\n';
  return legalShell('privacy', 'سياسة الخصوصية', 'سياسة خصوصية موسوعة الشيوخ: بلا إعلانات ولا تسجيل، والنماذج تجهّز البريد دون تخزين أو إرسال تلقائي.', body);
}
function termsPage() {
  let body = '<p>باستخدامك موسوعة الشيوخ، أنت موافق على الشروط دي.</p>\n'
    + '<h4>المحتوى</h4>\n'
    + '<p>كل الخطب والدروس والتلاوات بتتعرض من القنوات الرسمية لأصحابها على يوتيوب، والموقع مش بيستضيف ولا بيعيد رفع أي مادة.</p>\n'
    + '<p>الحقوق الفكرية لأصحاب القنوات والمؤلفين، وإحنا بنعرض روابط وتضمين رسمي بس.</p>\n'
    + '<p>التراجم والبطاقات مكتوبة للتعريف بالشيخ، ومصدرها مكتوب في البطاقة نفسها.</p>\n'
    + '<h4>الاستخدام</h4>\n'
    + '<p>الموقع مجاني وبلا إعلانات، وممنوع استخدامه في أي غرض مخالف للقانون.</p>\n'
    + '<p>مفيش ضمان إن كل لينك شغال دايمًا؛ القنوات ممكن تحذف فيديو أو تغيّر قائمة تشغيل، وساعتها اللينك بيبوظ من عند صاحبه مش من عندنا.</p>\n'
    + '<p>لو لقيت لينك مكسور، بلّغ عنه من <a href="/report/">صفحة البلاغ</a>.</p>\n'
    + '<h4>طلبات الإزالة</h4>\n'
    + '<p>لو أنت صاحب حق وعايز مادة تتشال، ابعت من <a href="/app/contact.html">صفحة التواصل</a> وهنراجع الطلب ونشيل اللينك لو لازم.</p>\n'
    + '<h4>تغييرات</h4>\n'
    + '<p>ممكن نحدّث الشروط، والنسخة السارية هي اللي في الصفحة دي.</p>';
  body += '<h4>التواصل</h4>\n<p>لأي استفسار أو طلب إزالة، ابعت على <a href="mailto:samisaleh875@gmail.com">samisaleh875@gmail.com</a> أو من <a href="/app/contact.html">صفحة التواصل</a>.</p>\n';
  return legalShell('terms', 'الشروط والأحكام', 'شروط استخدام موسوعة الشيوخ: محتوى من القنوات الرسمية، وعرض بروابط وتضمين رسمي بلا إعادة رفع.', body);
}
function contactPage() {
  const body = '<p>عندك سؤال أو ملاحظة أو طلب إزالة؟ اختار الطريقة الأنسب:</p>\n'
    + '<h4>رسالة مباشرة</h4>\n'
    + '<p>من <a href="/app/contact.html">صفحة التواصل</a> — اكتب رسالتك وهتوصلنا على طول.</p>\n'
    + '<h4>اقتراح شيخ</h4>\n'
    + '<p>من <a href="/suggest/">صفحة «اقترح شيخ»</a> — اكتب الاسم ورابط القناة الرسمية لو تعرفها.</p>\n'
    + '<h4>بلاغ لينك مكسور</h4>\n'
    + '<p>من <a href="/report/">صفحة البلاغ</a> — اكتب لينك الصفحة اللي فيها المشكلة.</p>\n'
    + '<h4>قبل ما تبعت</h4>\n'
    + '<p>لو اقتراح شيخ، الأفضل رابط <b>القناة الرسمية</b> على يوتيوب أو موقعه الرسمي لتسهيل مراجعة المصدر.</p>\n'
    + '<p>ولو بلاغ لينك مكسور، اكتب اسم الشيخ أو السلسلة مع اللينك عشان نلاقيه بسرعة.</p>\n'
    + '<p>بنراجع الرسايل بانتظام، والرد بيرجع على نفس وسيلة التواصل اللي تكتبها لو احتجنا.</p>';
  return legalShell('contact', 'اتصل بنا', 'تواصل مع موسوعة الشيوخ: اقتراح شيخ، بلاغ عن لينك مكسور، أو طلب إزالة مادة.', body);
}
function rightsPage() {
  const body = '<h4>مصادر التسجيلات</h4>\n'
    + '<p>تضم الموسوعة روابط إلى القنوات الرسمية وإلى أرشيفات محددة، مثل «مشروع كبار العلماء» لأرشيف محاضرات الشيخ صالح اللحيدان والشيخ عبد المحسن العباد. يُذكر الأرشيف باسمه، ولا يُنسب إلى الشيخ بوصفه قناته الرسمية.</p>\n'
    + '<h4>كيف نعرض</h4>\n'
    + '<p>تُعرض التسجيلات بالتضمين من يوتيوب أو بروابط إلى المصادر الخارجية. <b>لا تستضيف الموسوعة التسجيلات الصوتية أو المرئية ولا تعيد رفعها</b>، وتبقى الحقوق لأصحابها.</p>\n'
    + '<h4>المصادر</h4>\n'
    + '<p>تُذكر مراجع التراجم في البطاقات، ويشار إلى ويكيبيديا باعتبارها مصدرًا عامًا عند استخدامها.</p>\n'
    + '<p>الكتب المرجعية: روابط لصفحات الناشر أو المكتبة بس، ومفيش أي ملف كتاب مرفوع على الموقع.</p>\n'
    + '<h4>الصور الفوتوغرافية</h4>\n'
    + '<p>صورة واجهة الرئيسية من ويكيميديا كومنز: «Sinan Pasha Mosque, interior» للمصوّر Mustafa-trit20، برخصة المشاع الإبداعي — نسبة المصنف والمشاركة بالمثل 4.0 (CC BY-SA 4.0). الصورة مقصوصة ومضغوطة للعرض. <a href="https://commons.wikimedia.org/wiki/File:Sinan_Pasha_Mosque,_interior.jpg">صفحة الملف ورخصته</a>.</p>\n'
    + '<p>صور الشيوخ الفوتوغرافية تظهر عند توفر ملف موثق. عند عدم توفره تظهر ميدالية SVG محايدة للتعريف البصري فقط، ولا تمثل صورة الشيخ. لا نستخدم صورًا مولّدة على أنها صور أشخاص حقيقيين.</p>\n'
    + "<p>لوحات أسماء الشيوخ القدامى (من ويكيبيديا العربية/كومنز، والرخصة مع كل ملف):</p><ul><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">الطبري.png</span> — السيف ذو الوشاح، CC BY-SA 4.0، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3A%D8%A7%D9%84%D8%B7%D8%A8%D8%B1%D9%8A.png\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">Al_Shawkani.png</span> — ShafiNotes، CC0، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3AAl_Shawkani.png\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">ImamMuslim1.png</span> — Bakkouz، CC BY-SA 4.0، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3AImamMuslim1.png\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">النسائي.png</span> — إسلام، CC BY-SA 4.0، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3A%D8%A7%D9%84%D9%86%D8%B3%D8%A7%D8%A6%D9%8A.png\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">يحيى_بن_شرف_النووي.PNG</span> — السيف ذو الوشاح، CC BY-SA 4.0، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3A%D9%8A%D8%AD%D9%8A%D9%89_%D8%A8%D9%86_%D8%B4%D8%B1%D9%81_%D8%A7%D9%84%D9%86%D9%88%D9%88%D9%8A.PNG\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">نافع_المدني.png</span> — عبد العزيز علي، Public domain، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3A%D9%86%D8%A7%D9%81%D8%B9_%D8%A7%D9%84%D9%85%D8%AF%D9%86%D9%8A.png\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">الليث_بن_سعد.png</span> — إسلام، CC BY-SA 4.0، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3A%D8%A7%D9%84%D9%84%D9%8A%D8%AB_%D8%A8%D9%86_%D8%B3%D8%B9%D8%AF.png\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">عبد_الرحمن_الأوزاعي.png</span> — عبد العزيز علي، Public domain، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3A%D8%B9%D8%A8%D8%AF_%D8%A7%D9%84%D8%B1%D8%AD%D9%85%D9%86_%D8%A7%D9%84%D8%A3%D9%88%D8%B2%D8%A7%D8%B9%D9%8A.png\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">عبد-الحميد-إبن-باديس.jpg</span> — Riad Salih، Public domain، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3A%D8%B9%D8%A8%D8%AF-%D8%A7%D9%84%D8%AD%D9%85%D9%8A%D8%AF-%D8%A5%D8%A8%D9%86-%D8%A8%D8%A7%D8%AF%D9%8A%D8%B3.jpg\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">Kharashy.jpg</span> — الرَّافِع الأصيل للملفِّ هو Wafaashohdy في  ويكيبيديا العربية.، Public domain، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3AKharashy.jpg\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">القاضي_عياض.png</span> — السيف ذو الوشاح، CC BY-SA 4.0، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3A%D8%A7%D9%84%D9%82%D8%A7%D8%B6%D9%8A_%D8%B9%D9%8A%D8%A7%D8%B6.png\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">فاطمة_بنت_محمد_الفهرية.jpg</span> — المصم، CC BY-SA 4.0، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3A%D9%81%D8%A7%D8%B7%D9%85%D8%A9_%D8%A8%D9%86%D8%AA_%D9%85%D8%AD%D9%85%D8%AF_%D8%A7%D9%84%D9%81%D9%87%D8%B1%D9%8A%D8%A9.jpg\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">قالون.png</span> — عبد العزيز علي، Public domain، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3A%D9%82%D8%A7%D9%84%D9%88%D9%86.png\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">Shatebe.png</span> — ناصر خلبان، CC0، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3AShatebe.png\">صفحة الملف</a></li><li><span dir=\"ltr\" style=\"unicode-bidi:isolate\">ابن_ماجة.png</span> — إسلام، CC BY-SA 4.0، <a href=\"https://ar.wikipedia.org/wiki/%D9%85%D9%84%D9%81%3A%D8%A7%D8%A8%D9%86_%D9%85%D8%A7%D8%AC%D8%A9.png\">صفحة الملف</a></li></ul>"+ '\n'
    + '<h4>طلب إزالة</h4>\n'
    + '<p>لو أنت صاحب حق وعايز مادة أو ترجمة تتشال أو تتصحح، ابعت من <a href="/app/contact.html">صفحة التواصل</a> أو من <a href="/report/">صفحة البلاغ</a>، وهنراجع الطلب ونشيل اللينك لو لازم.</p>\n'
    + '<h4>الحقوق</h4>\n'
    + '<p>الموقع مجاني وبلا إعلانات، واتبنى صدقة جارية. حقوق النشر محفوظة: © ٢٠٢٦ سامي صالح.</p>';
  return legalShell('rights', 'حقوق المحتوى والمصادر', 'مصادر التسجيلات والتراجم في موسوعة الشيوخ وكيفية التواصل لطلب التصحيح أو الإزالة.', body);
}
writePage('privacy', privacyPage());
writePage('terms', termsPage());
writePage('contact', contactPage());
writePage('rights', rightsPage());


/* ---------------- فهرس الشيوخ الثابت (قابل للزحف) — يتولد من البيانات ---------------- */
function sheikhsIndexHtml(){
  const arG = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '٬').replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
  const bio = sh => String(sh.bio || '').replace(/\s+/g, ' ').trim();
  const seriesCount = sh => { let n = 0; const g = sh.groups || {}; for (const k in g) n += (g[k] || []).length; return n; };
  const cards = SHEIKHS.map(sh =>
    '<article class="shx-card"><h2><a href="/sheikh/' + sh.id + '/">' + esc(sh.name) + '</a></h2>'
    + '<p class="shx-tag">' + esc(sh.tag || '') + '</p>'
    + '<p class="shx-bio">' + esc(bio(sh)) + '</p>'
    + '<p class="shx-meta">' + arG(seriesCount(sh)) + ' سلسلة</p>'
    + (sh.ch ? '<a class="shx-ch" href="' + esc(sh.ch) + '" rel="nofollow noopener" target="_blank">القناة أو المصدر الرسمي ↗</a>' : '')
    + '</article>').join('\n');
  const ldList = SHEIKHS.map((sh, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Person', name: sh.name, url: SITE + '/sheikh/' + sh.id + '/' } }));
  const n = SHEIKHS.length;
  const SHX_CSS = '<style>'
    + '.shx-h1{font-size:clamp(1.9rem,5vw,2.6rem);line-height:1.35;margin:.2em 0 .35em;font-weight:900}'
    + '.shx-lead{font-size:1.16rem;line-height:1.95;color:var(--mut);margin:0 0 1.1em;max-width:60ch}'
    + '.shx-search{width:100%;min-height:56px;border:2px solid var(--line);border-radius:16px;padding:12px 16px;font:inherit;font-size:1.1rem;background:var(--card);color:var(--ink);margin:0 0 1.2em}'
    + '.shx-search:focus{outline:3px solid var(--gold-2,#c9975a);outline-offset:2px}'
    + '.shx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px}'
    + '.shx-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px;box-shadow:0 4px 14px rgba(80,60,20,.06)}'
    + '.shx-card h2{font-size:1.32rem;line-height:1.5;margin:0 0 6px;font-weight:900}'
    + '.shx-card h2 a{color:var(--gold-ink,#7a5a12);text-decoration:none}'
    + '.shx-card h2 a:hover{text-decoration:underline}'
    + '.shx-tag{font-weight:900;color:var(--gold-ink,#7a5a12);margin:0 0 6px;font-size:1.05rem}'
    + '.shx-bio{margin:0 0 10px;line-height:1.95;color:var(--ink)}'
    + '.shx-meta{color:var(--mut);font-size:1.04rem;margin:0}'
    + '.shx-ch{display:inline-flex;min-height:44px;align-items:center;margin-top:8px;color:var(--teal);font-weight:900;text-decoration:none}'
    + '.shx-empty{text-align:center;color:var(--mut);padding:22px;font-size:1.1rem}'
    + '</style>';
  const body = SHX_CSS
    + '<h1 class="shx-h1">فهرس الشيوخ والعلماء</h1>'
    + '<p class="shx-lead">دليل ثابت قابل للفهرسة يضم ' + arG(n) + ' شيخًا وعالمًا وداعية، مع نبذة موجزة وروابط الصفحات والقنوات الرسمية.</p>'
    + '<input class="shx-search" id="shxFilter" type="search" placeholder="ابحث باسم الشيخ أو موضوعه…" aria-label="ابحث في فهرس الشيوخ">'
    + '<section class="shx-grid" id="shxList">' + cards + '</section>'
    + '<p class="shx-empty" id="shxEmpty" hidden>لا توجد نتائج مطابقة.</p>'
    + '<script>(function(){var q=document.getElementById("shxFilter"),cards=[].slice.call(document.querySelectorAll(".shx-card")),empty=document.getElementById("shxEmpty");if(!q)return;q.addEventListener("input",function(){var v=q.value.trim().toLowerCase(),k=0;cards.forEach(function(c){var ok=!v||c.textContent.toLowerCase().indexOf(v)>=0;c.hidden=!ok;if(ok)k++;});empty.hidden=!!k;});})();<\/script>';
  return shell({
    title: 'فهرس الشيوخ — ' + arG(n) + ' شيخًا | موسوعة الشيوخ',
    desc: 'فهرس موسوعة الشيوخ: ' + arG(n) + ' شيخًا وعالمًا وداعية، مع نبذة تعريفية وروابط القنوات والمصادر الرسمية والسلاسل العلمية.',
    canonical: SITE + '/sheikhs/',
    active: '',
    noShare: true,
    body: body,
    ld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'فهرس شيوخ موسوعة الشيوخ', numberOfItems: n, itemListElement: ldList }]
  });
}

/* ---------------- sitemap + robots + تحويلات ---------------- */
const urls = [];
urls.push({ loc: SITE + '/', pri: '1.0', cf: 'weekly' });
urls.push({ loc: SITE + '/sections/', pri: '0.9', cf: 'weekly' });
SECS.forEach(sec => urls.push({ loc: SITE + '/section/' + sec.id + '/', pri: '0.8', cf: 'monthly' }));
urls.push({ loc: SITE + '/sheikh/', pri: '0.9', cf: 'weekly' });
urls.push({ loc: SITE + '/ruhala/', pri: '0.7', cf: 'monthly' });
urls.push({ loc: SITE + '/en/', pri: '0.9', cf: 'weekly' });
SHEIKHS.forEach(sh => urls.push({ loc: SITE + '/sheikh/' + sh.id + '/', pri: '0.8', cf: 'monthly' }));
SERIES.forEach(s => urls.push({ loc: SITE + '/series/' + s.slugEnc + '/', pri: '0.6', cf: 'monthly' }));
urls.push({ loc: SITE + '/books/', pri: '0.5', cf: 'monthly' });
urls.push({ loc: SITE + '/latest/', pri: '0.5', cf: 'daily' });
urls.push({ loc: SITE + '/suggest/', pri: '0.3', cf: 'yearly' });
urls.push({ loc: SITE + '/report/', pri: '0.3', cf: 'yearly' });
urls.push({ loc: SITE + '/privacy/', pri: '0.2', cf: 'yearly' });
urls.push({ loc: SITE + '/terms/', pri: '0.2', cf: 'yearly' });
urls.push({ loc: SITE + '/rights/', pri: '0.2', cf: 'yearly' });
urls.push({ loc: SITE + '/contact/', pri: '0.2', cf: 'yearly' });
urls.push({ loc: SITE + '/manhaj/', pri: '0.5', cf: 'monthly' });
urls.push({ loc: SITE + '/taxonomy/', pri: '0.5', cf: 'monthly' });
urls.push({ loc: SITE + '/audit/', pri: '0.6', cf: 'weekly' });
urls.push({ loc: SITE + '/sources/', pri: '0.5', cf: 'monthly' });
urls.push({ loc: SITE + '/search/', pri: '0.5', cf: 'monthly' });
urls.push({ loc: SITE + '/sheikhs/', pri: '0.9', cf: 'weekly' });
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map(u => '  <url><loc>' + u.loc.replace(/&/g, '&amp;') + '</loc><lastmod>' + TODAY + '</lastmod><changefreq>' + u.cf + '</changefreq><priority>' + u.pri + '</priority></url>').join('\n')
  + '\n</urlset>\n';
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap);
fs.mkdirSync(path.join(ROOT, 'sheikhs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'sheikhs/index.html'), sheikhsIndexHtml());
console.log('فهرس الشيوخ الثابت: ' + SHEIKHS.length + ' شيخًا');
/* فهرس سطر واحد يشاور على sitemap.xml بس — مفيش تقسيم ولا أطفال 404 */
const sitemapIndex = '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + '  <sitemap><loc>' + SITE + '/sitemap.xml</loc><lastmod>' + TODAY + '</lastmod></sitemap>\n'
  + '</sitemapindex>\n';
fs.writeFileSync(path.join(ROOT, 'sitemap-index.xml'), sitemapIndex);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + SITE + '/sitemap.xml\n');
/* GitHub Pages لا يقرأ ملفات قواعد التحويل الخاصة بمضيفات أخرى؛ ننشئ صفحات تحويل HTML فعلية. */
function writeStaticRedirect(oldPath, targetPath, force = false) {
  const oldSegments = oldPath.split('/').filter(Boolean).map(x => {
    try { return decodeURIComponent(x); } catch (e) { return x; }
  });
  const target = targetPath.split('/').filter(Boolean).join('/');
  if (!oldSegments.length || !target || oldSegments.some(x => x === '.' || x === '..' || x.includes('/') || x.includes('\\'))) return false;
  const dir = path.join(ROOT, ...oldSegments);
  const out = path.join(dir, 'index.html');
  if (fs.existsSync(out) && !force) return false;
  fs.mkdirSync(dir, { recursive: true });
  const relative = path.posix.relative('/' + oldSegments.join('/'), '/' + target);
  const href = (relative || '.') + (relative && !relative.endsWith('/') ? '/' : '');
  const canonical = SITE + '/' + target.replace(/^\/+|\/+$/g, '') + '/';
  const html = '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n' + SEC_META
    + '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
    + '<meta name="robots" content="noindex,follow"><link rel="canonical" href="' + canonical + '">\n'
    + '<title>تم نقل الصفحة — موسوعة الشيوخ</title><meta http-equiv="refresh" content="0;url=' + href + '">\n'
    + '<script>location.replace(' + JSON.stringify(href) + '+location.search+location.hash);</script>\n'
    + '</head><body><main><h1>تم نقل هذه الصفحة</h1><p>الرابط انتقل إلى عنوان جديد داخل موسوعة الشيوخ.</p>'
    + '<a href="' + href + '">افتح الصفحة الجديدة</a></main></body></html>\n';
  fs.writeFileSync(out, html);
  return true;
}
let redirectPages = 0;
/* التحويلات اليدوية القديمة لها الأولوية على أي اسم سلسلة قديم متشابه. */
try {
  const removed = fs.readFileSync(path.join(ROOT, 'removed.txt'), 'utf8');
  for (const line of removed.split(/\r?\n/)) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 2) continue;
    if (writeStaticRedirect(parts[0], parts[1], true)) redirectPages++;
  }
} catch (e) {}
/* السلاسل اللي مصدرها مش متاح ليها صفحة حقيقية (unavailableSeriesPage) — مفيش تحويل بيغطي عليها */
for (const s of EMPTY_SERIES) {
  const old = String(s.oldSlug || '').trim();
  if (old && old !== s.slug && /^[A-Za-z0-9._-]+$/.test(old) && writeStaticRedirect('/series/' + old + '/', '/series/' + s.slugEnc + '/')) redirectPages++;
}
for (const s of SERIES) {
  const old = String(s.oldSlug || '').trim();
  if (!old || old === s.slugEnc || !/^[A-Za-z0-9._-]+$/.test(old)) continue;
  if (writeStaticRedirect('/series/' + old + '/', '/series/' + s.slugEnc + '/')) redirectPages++;
}
console.log('صفحات التحويل الثابتة المتوافقة مع GitHub Pages: ' + redirectPages);

/* ---------------- صفحات مسارات التطبيق (كانت بترجع 404 لو اتكتبت مباشرة) ---------------- */
{
  const ROUTES = [
    ['texts',   'المتون',        '#/texts'],
    ['tools',   'أدوات',         '#/tools'],
    ['lessons', 'الدروس',        '#/lessons'],
    ['favs',    'المفضلة',       '#/favs'],
    ['start',   'ابدأ من هنا',   '#/start']
  ];
  for (const [dir, title, hash] of ROUTES) {
    const d = path.join(ROOT, dir);
    fs.mkdirSync(d, { recursive: true });
    const html = '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n' + SEC_META + '<meta charset="utf-8">\n'
      + '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
      + '<meta name="robots" content="noindex,follow">\n'
      + '<title>' + title + ' — موسوعة الشيوخ</title>\n'
      + '<link rel="icon" type="image/png" sizes="16x16" href="/brand/shuyukh-v1/icon-16.png"><link rel="icon" type="image/png" sizes="32x32" href="/brand/shuyukh-v1/icon-32.png">\n'
      + '<link rel="stylesheet" href="/brand/shuyukh-v1/header.css">\n'
      + '<style>body{font-family:Cairo,system-ui,sans-serif;background:#eef6f9;color:#17303a;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:24px;text-align:center}a{display:inline-block;margin-top:14px;padding:13px 26px;border-radius:999px;background:#0f766e;color:#fff;text-decoration:none;font-weight:900}</style>\n'
      + '<script>location.replace("/' + hash + '"+location.search);</script>\n'
      + '<noscript><meta http-equiv="refresh" content="0;url=/' + hash + '"></noscript>\n'
      + '</head>\n<body>\n<div><h1 style="font-size:1.2rem;margin:0 0 6px">' + title + '</h1>\n'
      + '<p style="margin:0;opacity:.75">بيتم تحويلك داخل الموسوعة…</p>\n'
      + '<a href="/' + hash + '">افتح ' + title + '</a></div>\n</body>\n</html>\n';
    fs.writeFileSync(path.join(d, 'index.html'), html);
  }
}

/* التحويلات تُنشأ كصفحات HTML أعلاه. */


/* ---------------- تدقيق جودة البيانات وإتاحته كملف إجمالي ---------------- */
{
  const ids = SHEIKHS.map(sh => sh.id);
  const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
  const sectionIds = SECS.map(s => s.id);
  const duplicateSections = sectionIds.filter((id, i) => sectionIds.indexOf(id) !== i);
  const unknownSectionLinks = Object.entries(SHEIKH_SECS).flatMap(([sid, linked]) =>
    (linked || []).filter(id => !SEC_BY_ID[id]).map(id => ({ scholar: sid, section: id })));
  const photoDir = path.join(ROOT, 'brand', 'shuyukh-v1', 'scholars');
  const photoIds = fs.existsSync(photoDir)
    ? fs.readdirSync(photoDir).filter(n => /\.(jpg|jpeg|png|webp)$/i.test(n)).map(n => n.replace(/\.(jpg|jpeg|png|webp)$/i, ''))
    : [];
  const photoSet = new Set(photoIds);
  const photoSourcesPath = path.join(ROOT, 'photo-sources.json');
  const photoSources = fs.existsSync(photoSourcesPath)
    ? JSON.parse(fs.readFileSync(photoSourcesPath, 'utf8'))
    : {};
  const scholarIdSet = new Set(SHEIKHS.map(sh => sh.id));
  const photoMetadataMissing = SHEIKHS.filter(sh => !Object.prototype.hasOwnProperty.call(photoSources, sh.id)).length;
  const photoMetadataOrphans = Object.keys(photoSources).filter(id => !scholarIdSet.has(id)).length;
  const photoSourceFilesMissing = SHEIKHS.filter(sh => {
    const entry = photoSources[sh.id];
    if (!entry || !entry.photo) return false;
    const relative = String(entry.photo).replace(/^\/+/, '');
    if (!/^scholars\/[a-z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(relative)) return true;
    return !fs.existsSync(path.join(ROOT, 'brand', 'shuyukh-v1', relative));
  }).length;
  const photoFilesWithoutSource = photoIds.filter(id => {
    const entry = photoSources[id];
    return !entry || !entry.photo || path.basename(String(entry.photo)).replace(/\.(jpg|jpeg|png|webp)$/i, '') !== id;
  }).length;
  const photoSourceClasses = Object.values(photoSources).reduce((acc, entry) => {
    const key = String(entry && entry.class || 'unclassified');
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const referenceScholars = SHEIKHS.filter(sh => sh.kind === 'alim');
  const contentProviders = SHEIKHS.filter(sh => sh.kind !== 'alim');
  const missingChannels = SHEIKHS.filter(sh => !sh.ch).length;
  const contentProvidersWithChannelLink = contentProviders.filter(sh => !!sh.ch).length;
  const contentProvidersWithoutChannelLink = contentProviders.filter(sh => !sh.ch).length;
  const referenceScholarsWithoutChannelLink = referenceScholars.filter(sh => !sh.ch).length;
  const nonYouTubeSourceLinks = SHEIKHS.filter(sh => sh.ch && !/^https:\/\/(www\.)?youtube\.com\//i.test(sh.ch)).length;
  const missingPhotos = SHEIKHS.filter(sh => !photoSet.has(sh.id)).length;
  const emptyBios = SHEIKHS.filter(sh => !String(sh.bio || '').trim()).length;
  const duplicateBooks = BOOKS.map(b => b.id).filter((id, i, a) => a.indexOf(id) !== i);
  const invalidBooks = BOOKS.filter(b => !/^https:\/\//i.test(b.url || '') || !(b.sections || []).every(id => SEC_BY_ID[id]));
  const report = {
    generated: TODAY, scholars: SHEIKHS.length, series: SERIES.length, emptySeriesExcluded: EMPTY_SERIES.length,
    episodesIndexed: TOTAL_EPS, episodeRows: TOTAL_ROWS, duplicateInsertions: TOTAL_ROWS - TOTAL_EPS, duplicateVideosAcrossSeries: CROSS_DUPES.length, duplicatesRemovedInsideSameSeries: IN_SERIES_DUPES.length,
    sections: SECS.length, sectionsWithScholars: SECS.filter(sec => sectionStats(sec.id).sheikhs.length > 0).length,
    books: BOOKS.length, scholarPortraitFiles: photoIds.length,
    photoSourceRecords: Object.keys(photoSources).length, photoMetadataMissing,
    photoMetadataOrphans, photoSourceFilesMissing, photoFilesWithoutSource, photoSourceClasses,
    scholarsWithChannelLink: SHEIKHS.length - missingChannels, scholarsWithoutChannelLink: missingChannels,
    referenceScholars: referenceScholars.length, contentProviders: contentProviders.length,
    contentProvidersWithChannelLink, contentProvidersWithoutChannelLink,
    referenceScholarsWithoutChannelLink,
    nonYouTubeSourceLinks, scholarsWithoutPortrait: missingPhotos, emptyBiographies: emptyBios,
    duplicateScholarIds: duplicateIds.length, duplicateSectionIds: duplicateSections.length,
    unknownSectionLinks: unknownSectionLinks.length, duplicateBookIds: duplicateBooks.length,
    invalidBookRecords: invalidBooks.length
  };
  fs.writeFileSync(path.join(ROOT, 'data-audit.json'), JSON.stringify(report, null, 2) + '\n');
  const blockers = [
    duplicateIds.length && 'معرّفات علماء مكررة',
    duplicateSections.length && 'معرّفات أقسام مكررة',
    unknownSectionLinks.length && 'روابط لأقسام غير معرفة',
    duplicateBooks.length && 'معرّفات كتب مكررة',
    invalidBooks.length && 'سجلات كتب بروابط أو أقسام غير صالحة',
    photoMetadataMissing && 'سجلات شيوخ بلا بيانات مصدر صورة',
    photoMetadataOrphans && 'بيانات مصادر صور لمعرّفات غير موجودة',
    photoSourceFilesMissing && 'مصادر صور تشير إلى ملفات غير موجودة أو مسارات غير صالحة',
    photoFilesWithoutSource && 'ملفات صور بلا سجل مصدر مطابق'
  ].filter(Boolean);
  if (blockers.length) throw new Error('فشل تدقيق بنية البيانات: ' + blockers.join('، '));
  console.log('تدقيق البيانات: ' + JSON.stringify(report));
}

console.log('صفحات الشيوخ: ' + nSheikh);
console.log('صفحات السلاسل: ' + nSeries + ' — صفحات سلاسل مصدرها مش متاح: ' + nUnavailable);
console.log('أقسام: ' + SECS.length);
console.log('روابط sitemap: ' + urls.length);
console.log('صفحات التحويل الثابتة: ' + redirectPages);
console.log('إجمالي الحلقات الفريدة: ' + TOTAL_EPS + ' (صفوف ' + TOTAL_ROWS + ') — مخفية لعدم التوفر: ' + hiddenTotal + ' (فحص ' + checked + ')');

/* ---------------- حرس الأرقام: أي عدّاد عام لازم يطابق البيانات ---------------- */
{
  const nSh = num(SHEIKHS.length), nSe = num(SERIES.length), nEp = num(TOTAL_EPS);
  const problems = [];
  const checks = [
    { file: 'index.html', re: /([٠-٩٬]+) عالمًا وداعية و([٠-٩٬]+) سلسلة و([٠-٩٬]+) حلقة/g, want: [nSh, nSe, nEp] },
    { file: 'sheikh/index.html', re: /كل الشيوخ \(([٠-٩٬]+)\)/g, want: [nSh] }
  ];
  for (const c of checks) {
    const f = path.join(ROOT, c.file);
    if (!fs.existsSync(f)) continue;
    const html = fs.readFileSync(f, 'utf8');
    let m;
    while ((m = c.re.exec(html))) {
      for (let i = 0; i < c.want.length; i++) {
        const got = m[i + 1];
        if (got && got !== c.want[i]) problems.push(c.file + ': «' + got + '» بدل «' + c.want[i] + '»');
      }
    }
  }
  const seen = new Set();
  const uniq = problems.filter(p2 => !seen.has(p2) && seen.add(p2));
  console.log(uniq.length ? ('⚠️ أرقام مش متسقة: ' + uniq.join(' | ')) : ('حرس الأرقام: كل العدّادات تطابق البيانات (' + nSh + ' شيخ، ' + nSe + ' سلسلة، ' + nEp + ' حلقة)'));
}
