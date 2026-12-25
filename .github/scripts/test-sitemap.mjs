#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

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
    .map(entry => '/' + group + '/' + entry.name + '/');
  for (const route of expected) {
    if (!paths.has(route)) fail('صفحة مولدة غير مدرجة في sitemap: ' + route);
  }
}

if (!paths.has('/sheikh/')) fail('فهرس الشيوخ غير مدرج في sitemap');
if (!paths.has('/series/')) {
  // لا يوجد فهرس عام للسلاسل في الوقت الحالي؛ صفحات السلاسل الفردية كافية.
}

if (process.exitCode) process.exit();
console.log(
  'سلامة sitemap: ' + locs.length + ' رابطًا فريدًا، ' +
  sections.length + ' قسمًا، وكل صفحات الشيوخ والسلاسل لها ملفات فعلية.'
);
