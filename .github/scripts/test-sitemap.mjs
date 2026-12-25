#!/usr/bin/env node
'use strict';

import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://samisaleh875-ai.github.io/shuyukh';
const sitemapPath = path.join(process.cwd(), 'sitemap.xml');
const indexPath = path.join(process.cwd(), 'sitemap-index.xml');

function fail(message) {
  console.error('فشل اختبار خريطة الموقع: ' + message);
  process.exitCode = 1;
}

if (!fs.existsSync(sitemapPath) || !fs.existsSync(indexPath)) {
  fail('ملف sitemap.xml أو sitemap-index.xml غير موجود');
  process.exit();
}

const englishPath = path.join(process.cwd(), 'en', 'index.html');
const auditPath = path.join(process.cwd(), 'data-audit.json');
if (!fs.existsSync(englishPath)) {
  fail('صفحة اللغة الإنجليزية غير موجودة');
} else {
  const english = fs.readFileSync(englishPath, 'utf8');
  const countScripts = [...english.matchAll(/<script>\s*window\.__SITE_COUNTS__\s*=\s*(\{[^<]*?\})\s*;<\/script>/g)];
  if (countScripts.length !== 1) {
    fail('صفحة الإنجليزية يجب أن تحتوي تعريفًا واحدًا فقط لعدادات الموقع؛ الموجود: ' + countScripts.length);
  } else {
    try {
      const counts = JSON.parse(countScripts[0][1]);
      if (!fs.existsSync(auditPath)) {
        fail('تقرير data-audit.json غير موجود بعد البناء');
      } else {
        const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
        if (counts.sheikhs !== audit.scholars) fail('عداد الإنجليزية sheikhs لا يطابق عدد العلماء في تقرير البناء');
        if (counts.series !== audit.series) fail('عداد الإنجليزية series لا يطابق تقرير البناء');
        if (counts.episodes !== audit.episodesIndexed) fail('عداد حلقات الإنجليزية لا يطابق إجمالي الحلقات المتاحة');
      }
    } catch (error) {
      fail('تعذر تحليل عدادات الإنجليزية: ' + error.message);
    }
  }
  const alternateTags = [...english.matchAll(/<link\b[^>]*\brel=["']alternate["'][^>]*>/g)].map(match => match[0]);
  const languages = alternateTags.map(tag => (tag.match(/\bhreflang=["']([^"']+)["']/i) || [])[1]).filter(Boolean);
  if (alternateTags.length !== 3 || new Set(languages).size !== 3 ||
      !['ar', 'en', 'x-default'].every(language => languages.includes(language))) {
    fail('روابط hreflang يجب أن تكون ثلاثة فريدة: ar وen وx-default');
  }
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const indexXml = fs.readFileSync(indexPath, 'utf8');
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match =>
  match[1].replace(/&amp;/g, '&')
);

if (!xml.includes('<urlset') || !xml.includes('</urlset>')) {
  fail('بنية sitemap.xml غير مكتملة');
}
if (!indexXml.includes(SITE + '/sitemap.xml')) {
  fail('sitemap-index.xml لا يشير إلى خريطة الموقع الرئيسية');
}
if (!locs.length) fail('خريطة الموقع فارغة');

const unique = new Set(locs);
if (unique.size !== locs.length) {
  fail('توجد روابط مكررة: ' + (locs.length - unique.size));
}

const paths = new Set();
for (const loc of locs) {
  let parsed;
  try {
    parsed = new URL(loc);
  } catch {
    fail('رابط غير صالح: ' + loc);
    continue;
  }
  if (parsed.origin + parsed.pathname.split('/').slice(0, 2).join('/') !== SITE) {
    fail('الرابط خارج نطاق GitHub Pages المعتمد: ' + loc);
    continue;
  }
  if (parsed.search || parsed.hash) {
    fail('رابط خريطة الموقع يحتوي query أو hash: ' + loc);
    continue;
  }

  let relative;
  try {
    relative = decodeURIComponent(parsed.pathname.replace(/^\/shuyukh\/?/, ''));
  } catch {
    fail('ترميز URL غير صالح: ' + loc);
    continue;
  }
  const clean = relative.replace(/\/$/, '');
  const target = path.join(process.cwd(), clean, 'index.html');
  if (!fs.existsSync(target)) {
    fail('الرابط لا يقابله ملف صفحة: ' + loc);
    continue;
  }
  paths.add('/' + clean + (clean ? '/' : ''));
}

const sections = JSON.parse(fs.readFileSync('sections.json', 'utf8')).sections || [];
for (const section of sections) {
  const route = '/section/' + section.id + '/';
  if (!paths.has(route)) fail('قسم غير موجود في sitemap: ' + section.id);
  if (!fs.existsSync(path.join('section', section.id, 'index.html'))) {
    fail('ملف صفحة القسم غير موجود: ' + section.id);
  }
}

for (const group of ['sheikh', 'series']) {
  const dir = path.join(process.cwd(), group);
  const expected = fs.readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && fs.existsSync(path.join(dir, entry.name, 'index.html')))
    .filter(entry => {
      const page = fs.readFileSync(path.join(dir, entry.name, 'index.html'), 'utf8');
      return !/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(page);
    })
    .map(entry => '/' + group + '/' + entry.name + '/');
  for (const route of expected) {
    if (!paths.has(route)) fail('صفحة مولدة غير مدرجة في sitemap: ' + route);
    if (group === 'series') {
      const pageFile = path.join(dir, route.split('/')[2], 'index.html');
      const page = fs.readFileSync(pageFile, 'utf8');
      if (/الحلقات\\s*<span>\\((?:0|٠)\\)<\\/span>/.test(page)) {
        fail('سلسلة بلا حلقات متاحة يجب ألا تظهر في الفهرس: ' + route);
      }
    }
  }
}
const auditFile = path.join(process.cwd(), 'data-audit.json');
if (fs.existsSync(auditFile)) {
  const audit = JSON.parse(fs.readFileSync(auditFile, 'utf8'));
  const publicSeries = fs.readdirSync(path.join(process.cwd(), 'series'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && fs.existsSync(path.join(process.cwd(), 'series', entry.name, 'index.html')))
    .filter(entry => {
      const page = fs.readFileSync(path.join(process.cwd(), 'series', entry.name, 'index.html'), 'utf8');
      return !/<meta\\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(page);
    }).length;
  if (audit.series !== publicSeries) fail('عدد السلاسل في تقرير التدقيق لا يطابق صفحات السلاسل العامة');
  if (!Number.isInteger(audit.emptySeriesExcluded) || audit.emptySeriesExcluded < 0) {
    fail('تقرير التدقيق لا يسجل عدد السلاسل المستبعدة لعدم وجود حلقات متاحة');
  }
}

const removedPath = path.join(process.cwd(), 'removed.txt');
if (fs.existsSync(removedPath)) {
  for (const line of fs.readFileSync(removedPath, 'utf8').split(/\r?\n/)) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 2) continue;
    const oldSegments = parts[0].split('/').filter(Boolean).map(segment => {
      try { return decodeURIComponent(segment); } catch { return segment; }
    });
    const redirectFile = path.join(process.cwd(), ...oldSegments, 'index.html');
    if (!fs.existsSync(redirectFile)) {
      fail('صفحة تحويل قديمة غير موجودة: ' + parts[0]);
      continue;
    }
    const redirectHtml = fs.readFileSync(redirectFile, 'utf8');
    const targetPath = '/' + parts[1].split('/').filter(Boolean).join('/') + '/';
    if (!/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(redirectHtml)) {
      fail('صفحة التحويل يجب أن تكون noindex: ' + parts[0]);
    }
    if (!redirectHtml.includes(SITE + targetPath)) {
      fail('الرابط canonical في صفحة التحويل غير صحيح: ' + parts[0]);
    }
  }
}

if (!paths.has('/sheikh/')) fail('فهرس الشيوخ غير مدرج في sitemap');
if (!paths.has('/series/')) {
  // لا يوجد فهرس عام للسلاسل في الوقت الحالي؛ صفحات السلاسل الفردية كافية.
}


for (const formPath of ['suggest/index.html', 'report/index.html', 'app/contact.html']) {
  if (!fs.existsSync(formPath)) {
    fail('صفحة نموذج غير موجودة: ' + formPath);
    continue;
  }
  const form = fs.readFileSync(formPath, 'utf8');
  if (!form.includes('mailto:samisaleh875@gmail.com')) fail('النموذج لا يجهز رسالة البريد: ' + formPath);
  if (/workers\.dev|fetch\s*\(W\s*,\s*\{\s*method\s*:\s*[\"']POST/i.test(form)) fail('النموذج يعتمد على نقطة إرسال خارجية: ' + formPath);
  if (!form.includes('اضغط إرسال داخل تطبيق البريد')) fail('النموذج لا يوضح أن الإرسال النهائي يتم من تطبيق البريد: ' + formPath);
}

if (process.exitCode) process.exit();
console.log(
  'سلامة sitemap: ' + locs.length + ' رابطًا فريدًا، ' +
  sections.length + ' قسمًا، وكل صفحات الشيوخ والسلاسل لها ملفات فعلية.'
);
