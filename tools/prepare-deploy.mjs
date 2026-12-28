#!/usr/bin/env node
/*
 * تجهيز نسخة النشر لموسوعة الشيوخ على GitHub Pages.
 * ---------------------------------------------------
 * المشكلة اللي بيحلها: التحويل القديم كان بيمسك أي «/» بعد علامة تنصيص
 * ويحوّلها لـ «/shuyukh/»، فخرّب:
 *   - مسارات الهاش في app.js ‎'#/series/'+sid+'/'+pid‎ ← بقى فيها /shuyukh/
 *   - صور يوتيوب المصغّرة ‎'/mqdefault.jpg'‎
 *   - بيانات SVG ‎"/></svg>"‎
 * دلوقتي التحويل محدود بمسار معروف بس، والتطبيق نفسه بيحسب مساره الأساسي (BASE).
 *
 * التشغيل: node tools/prepare-deploy.mjs
 * المخرجات: مجلد out/ جاهز للنشر + فحص داخلي بيفشل البناء لو لقى تلف.
 */
'use strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'out');
const BASE = '/shuyukh';
const SKIP_DIRS = new Set(['.git', '.github', 'out', '.deploy', 'node_modules']);
const SKIP_FILE = /(\.md|\.tar\.gz|\.tgz|\.zip|\.patch)$/i;

/* المسارات اللي ليها حق في البادئة. أي حاجة تانية زي ‎"/></svg>"‎ أو ‎"/mqdefault.jpg"‎ بتسيب زي ما هي. */
const ROUTE = /(?<!BASE\+)(['"`])\/((?:section|sections|series|sheikh|sheikhs|books|latest|lessons|ruhala|contact|report|suggest|search|app|en|favs|privacy|rights|terms|methodology|manhaj|texts|tools|brand|data|counts|preview|manifest|episode-availability|network-bar|sami-a11y|version)(?:[/.]))/g;

function copyTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      copyTree(path.join(from, entry.name), path.join(to, entry.name));
    } else if (entry.isFile() && !SKIP_FILE.test(entry.name)) {
      fs.copyFileSync(path.join(from, entry.name), path.join(to, entry.name));
    }
  }
}

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

fs.rmSync(OUT, { recursive: true, force: true });
copyTree(ROOT, OUT);

let htmlCount = 0, dupCanonical = 0, addedCanonical = 0, noindexKept = 0, touched = 0;
for (const file of walk(OUT)) {
  if (!/\.(html|js|css|webmanifest)$/i.test(file)) continue;
  let s = fs.readFileSync(file, 'utf8');
  const before = s;

  if (file.endsWith('.html')) {
    htmlCount++;
    s = s.replace(/<script>\s*\/\* GHMIRROR \*\/[\s\S]*?<\/script>/g, '');
    /* سمات HTML: href/src/action/content/data-* */
    s = s.replace(/(href|src|action|content|data-[a-z-]+)="\/(?!\/|shuyukh\/)/g, '$1="' + BASE + '/');
  }
  /* المسارات المعروفة جوه JS/CSS فقط — مش أي شرطة مائلة */
  s = s.replace(ROUTE, (m, q, rest) => q + BASE + '/' + rest);
  s = s.replace(/url\((['"]?)\/(?!\/|shuyukh\/)/g, (m, q) => 'url(' + q + BASE + '/');

  const tags = s.match(/<link[^>]+rel=["']canonical["'][^>]*>/gi) || [];
  if (tags.length > 1) {
    for (const t of tags.slice(1)) s = s.replace(t, '');
    dupCanonical++;
  }
  const robots = s.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)/i);
  const isNoindex = !!(robots && robots[1].toLowerCase().includes('noindex'));
  if (isNoindex) noindexKept++;
  if (!tags.length && !isNoindex && file.endsWith('.html') && s.includes('</head>')) {
    let rel = path.relative(OUT, file).split(path.sep).join('/');
    if (rel.endsWith('index.html')) rel = rel.slice(0, -'index.html'.length);
    const url = 'https://samisaleh875-ai.github.io/shuyukh/' + rel.split('/').map(encodeURIComponent).join('/');
    s = s.replace('</head>', '<link rel="canonical" href="' + url + '">\n</head>');
    addedCanonical++;
  }
  if (s !== before) { fs.writeFileSync(file, s); touched++; }
}

/* ---------- بوابة: أي تلف = فشل البناء ---------- */
const problems = [];
function scan(file, tests) {
  const s = fs.readFileSync(file, 'utf8');
  for (const [label, re] of tests) {
    const m = s.match(re);
    if (m) problems.push(path.relative(OUT, file) + ': ' + label + ' → ' + String(m[0]).slice(0, 90));
  }
}
const jsTests = [
  ['تلف بيانات SVG', /["'`]\/shuyukh\/><\/svg>/g],
  ['تلف مسار هاش', /["'`]\/shuyukh\/["'`]\+/g],
  ['تلف صورة يوتيوب', /ytimg\.com\/vi\/["'`]?\s*\+\s*[^;]{0,40}\/shuyukh\//g],
  ['بادئة مكررة', /\/shuyukh\/shuyukh\//g]
];
for (const file of walk(OUT)) {
  if (!/\.(js|html|css)$/i.test(file)) continue;
  scan(file, jsTests);
}
/* فحص صياغة JavaScript بعد التحويل */
for (const rel of ['app.js', 'prototype.js', 'chrome-compact.js', 'sami-icons.js']) {
  const f = path.join(OUT, rel);
  if (!fs.existsSync(f)) continue;
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { problems.push(rel + ': خطأ صياغة بعد التحويل — ' + String(e.stderr || e.message).slice(0, 200)); }
}
if (!fs.existsSync(path.join(OUT, 'index.html'))) problems.push('out/index.html مش موجود');

if (problems.length) {
  console.error('❌ بوابة النشر رفضت النسخة:\n - ' + problems.join('\n - '));
  process.exit(1);
}
console.log('✅ تجهيز النشر تمام — صفحات HTML: ' + htmlCount + ' · ملفات اتعدلت: ' + touched
  + ' · canonical مكرر اتشال: ' + dupCanonical + ' · canonical اتضاف: ' + addedCanonical
  + ' · noindex (سيبناه): ' + noindexKept + ' · ملفات out: ' + walk(OUT).length);
