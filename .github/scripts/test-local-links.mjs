#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const HOST = 'https://samisaleh875-ai.github.io';
const BASE = '/shuyukh/';
const ROOT = process.cwd();
const ignored = /^(?:#|javascript:|mailto:|tel:|data:|blob:)/i;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
function fail(message) {
  console.error('فشل فحص الروابط الداخلية: ' + message);
  process.exitCode = 1;
}
function localTarget(url) {
  if (url.origin !== HOST) return null;
  if (url.pathname !== BASE.slice(0, -1) && !url.pathname.startsWith(BASE)) return null;
  let rel;
  try { rel = decodeURIComponent(url.pathname.slice(BASE.length)); }
  catch { return { invalid: true, path: url.pathname }; }
  let target = path.join(ROOT, rel);
  if (url.pathname.endsWith('/') || !path.extname(target)) target = path.join(target, 'index.html');
  return { target, rel };
}

const htmlFiles = walk(ROOT).filter(file => file.endsWith('.html'));
let checked = 0;
const failures = [];
for (const file of htmlFiles) {
  const source = fs.readFileSync(file, 'utf8');
  const relFile = path.relative(ROOT, file).split(path.sep).join('/');
  const pagePath = relFile.replace(/(?:^|\/)index\.html$/, match => match === 'index.html' ? '' : '/');
  const pageUrl = new URL(BASE + pagePath, HOST);
  const baseMatch = source.match(/<base\b[^>]*\bhref\s*=\s*(["'])(.*?)\1/i);
  const baseHref = baseMatch && baseMatch[2];
  const baseUrl = baseHref === '/' ? new URL(BASE, HOST) : (baseHref ? new URL(baseHref, pageUrl) : pageUrl);
  const attrs = /\b(href|src|action|poster)\s*=\s*(["'])(.*?)\2/gis;
  let match;
  while ((match = attrs.exec(source))) {
    const value = match[3].trim();
    if (!value || ignored.test(value) || value.startsWith('//')) continue;
    let resolved;
    try { resolved = value.startsWith('/') && !value.startsWith('//') && !value.startsWith(BASE)
      ? new URL(BASE + value.replace(/^\\/+/, ''), HOST)
      : new URL(value, baseUrl); }
    catch { failures.push(relFile + ': URL غير صالح ' + value); continue; }
    const target = localTarget(resolved);
    if (!target) continue;
    checked++;
    if (target.invalid || !fs.existsSync(target.target)) {
      failures.push(relFile + ': ' + value + ' → ' + (target.invalid ? target.path : path.relative(ROOT, target.target)));
    }
  }
  const srcset = /\bsrcset\s*=\s*(["'])(.*?)\1/gis;
  while ((match = srcset.exec(source))) {
    for (const candidate of match[2].split(',')) {
      const value = candidate.trim().split(/\s+/)[0];
      if (!value || ignored.test(value) || value.startsWith('//')) continue;
      let resolved;
      try { resolved = value.startsWith('/') && !value.startsWith('//') && !value.startsWith(BASE)
        ? new URL(BASE + value.replace(/^\\/+/, ''), HOST)
        : new URL(value, baseUrl); }
      catch { failures.push(relFile + ': srcset غير صالح ' + value); continue; }
      const target = localTarget(resolved);
      if (!target) continue;
      checked++;
      if (target.invalid || !fs.existsSync(target.target)) {
        failures.push(relFile + ': srcset ' + value + ' → ' + (target.invalid ? target.path : path.relative(ROOT, target.target)));
      }
    }
  }
}

for (const preview of ['_la.html', '_lb.html', '_lc.html', '_m1.html', '_m2.html', '_m3.html']) {
  if (!fs.existsSync(preview)) {
    fail('ملف المعاينة غير موجود: ' + preview);
    continue;
  }
  const source = fs.readFileSync(preview, 'utf8');
  if (!/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(source)) {
    fail('صفحة معاينة داخلية قابلة للفهرسة: ' + preview);
  }
}

if (failures.length) {
  failures.slice(0, 80).forEach(fail);
  console.error('إجمالي الروابط الداخلية المكسورة: ' + failures.length);
  process.exit(1);
}
if (process.exitCode) process.exit(1);
console.log('سلامة الروابط: ' + checked + ' مرجعًا محليًا، ' + htmlFiles.length + ' صفحة HTML، دون روابط مكسورة، وصفحات المعاينة مستبعدة من الفهرسة.');
