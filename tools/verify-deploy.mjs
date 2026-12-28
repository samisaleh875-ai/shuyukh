#!/usr/bin/env node
/*
 * فحص نسخة النشر قبل الرفع: روابط داخلية مكسورة، مسارات هاش، أرقام، وتكرار.
 * التشغيل: node tools/verify-deploy.mjs   (بعد tools/prepare-deploy.mjs)
 */
'use strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'out');
const problems = [];
const stats = { html: 0, links: 0, external: 0, hash: 0 };

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, acc); else acc.push(full);
  }
  return acc;
}
function exists(relPath) {
  let decoded = relPath;
  try { decoded = decodeURIComponent(relPath); } catch (e) { /* مسار غير مشفّر */ }
  const clean = decoded.replace(/^\/shuyukh\//, '').replace(/^\//, '');
  const abs = path.join(OUT, clean);
  if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return true;
  if (fs.existsSync(path.join(abs, 'index.html'))) return true;
  if (fs.existsSync(abs + '.html')) return true;
  return false;
}

/* بيانات مرجعية للتحقق من مسارات الهاش */
const sheikhSrc = fs.readFileSync(path.join(OUT, 'data.js'), 'utf8');
const _sheikhLine = sheikhSrc.split('\n').find(l => l.startsWith('window.__SHEIKHS_DATA__='));
if (!_sheikhLine) throw new Error('data.js: مفيش سطر window.__SHEIKHS_DATA__');
const SHEIKHS = JSON.parse(_sheikhLine.slice('window.__SHEIKHS_DATA__='.length).replace(/;\s*$/, ''));
const ids = new Set(SHEIKHS.map(s => s.id));
const pids = new Set();
for (const f of fs.readdirSync(OUT).filter(f => /^e.*\.json$/.test(f) && f !== 'episode-availability.json')) {
  const d = JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')).d || {};
  for (const sid of Object.keys(d)) for (const s of d[sid]) pids.add(s.p);
}

for (const file of walk(OUT).filter(f => f.endsWith('.html'))) {
  stats.html++;
  const rel = path.relative(OUT, file).split(path.sep).join('/');
  const html = fs.readFileSync(file, 'utf8');
  const attrs = html.match(/(?:href|src|action)="([^"]*)"/g) || [];
  for (const a of attrs) {
    const url = a.slice(a.indexOf('"') + 1, -1);
    if (!url || /^(https?:|mailto:|tel:|javascript:|data:|\/\/)/i.test(url)) { stats.external++; continue; }
    stats.links++;
    if (url.startsWith('#')) {
      stats.hash++;
      const route = url.slice(1);
      if (/shuyukh\//.test(route)) problems.push(rel + ': مسار هاش ملوّث ← ' + url);
      const parts = route.replace(/^\//, '').split('/').filter(Boolean).map(decodeURIComponent);
      if (parts[0] === 'series' && parts[1] && !ids.has(parts[1])) problems.push(rel + ': هاش لشيخ غير معروف ← ' + url);
      if (parts[0] === 'series' && parts[2] && !pids.has(parts[2]) && !parts[2].startsWith('iw:')) problems.push(rel + ': هاش لسلسلة غير معروفة ← ' + url);
      if (parts[0] === 'sheikh' && parts[1] && !ids.has(parts[1])) problems.push(rel + ': هاش لشيخ غير معروف ← ' + url);
      continue;
    }
    const clean = url.split('#')[0].split('?')[0];
    if (!clean) continue;
    let target;
    if (clean.startsWith('/')) target = clean;
    else target = '/' + path.posix.join(path.posix.dirname(rel), clean);
    if (!exists(target)) problems.push(rel + ': رابط مكسور ← ' + url);
  }
}

/* الأرقام على الصفحة الرئيسية لازم تطابق تدقيق البيانات */
const audit = JSON.parse(fs.readFileSync(path.join(OUT, 'data-audit.json'), 'utf8'));
const counts = JSON.parse((fs.readFileSync(path.join(OUT, 'index.html'), 'utf8')
  .match(/__SITE_COUNTS__=(\{.*?\});/) || [, '{}'])[1]);
const want = { sheikhs: audit.scholars, series: audit.series, episodes: audit.episodesIndexed, sections: audit.sections };
for (const k of Object.keys(want)) {
  if (counts[k] !== want[k]) problems.push('عدّاد ' + k + ' على الرئيسية ' + counts[k] + ' بدل ' + want[k]);
}
/* تقرير التكرار لازم يكون موجود ومتسق */
const dupPath = path.join(OUT, 'data-duplicates.json');
if (!fs.existsSync(dupPath)) problems.push('ملف تقرير التكرار data-duplicates.json مش موجود');
else {
  const d = JSON.parse(fs.readFileSync(dupPath, 'utf8'));
  if (d.episodeRows - d.uniqueEpisodes !== d.duplicateInsertions) problems.push('تقرير التكرار: الأرقام مش متسقة');
}

if (problems.length) {
  console.error('❌ فحص النسخة فشل (' + problems.length + ' مشكلة):\n - ' + problems.slice(0, 40).join('\n - '));
  process.exit(1);
}
console.log('✅ فحص النسخة تمام — صفحات: ' + stats.html + ' · روابط داخلية: ' + stats.links
  + ' · مسارات هاش: ' + stats.hash + ' · أرقام: ' + JSON.stringify(counts)
  + ' · تكرار: ' + audit.duplicateInsertions + ' إدراجة مكررة على ' + audit.episodesIndexed + ' حلقة فريدة');
