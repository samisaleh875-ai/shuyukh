// tools/strip_scholar_record.mjs — يشيل سجل عالم واحد من ملفات البيانات المولّدة والمصادر.
// الاستخدام:
//   node tools/strip_scholar_record.mjs --id <المعرّف> --name <الاسم بالعربي> [--check]
// بيعدّل قيم JSON (مصفوفة __SHEIKHS_DATA__ ومفاتيح الخرائط ومصفوفات الصور)، مش سطور.
import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf(n); return i > -1 ? args[i + 1] : d; };
const ID = arg("--id", "");
const NAME = arg("--name", "");
if (!ID) { console.error("لازم --id"); process.exit(1); }
const CHECK = args.includes("--check");
const PAT = new RegExp(ID.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (NAME ? "|" + NAME : ""), "i");
const FILE = new URL("../bundle.js", import.meta.url);

const strip = (src, id, allowArray = false) => {
  let out = src, n = 0;
  const key = '"' + id + '":';
  for (;;) {
    const i = out.indexOf(key);
    if (i < 0) break;
    let j = i + key.length, depth = 0, inStr = false, esc = false, end = -1;
    for (; j < out.length; j++) {
      const c = out[j];
      if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
      if (c === '"') { inStr = true; continue; }
      if (c === "{" || c === "[") depth++;
      else if (c === "}" || c === "]") { if (depth === 0) break; depth--; if (depth === 0) { end = j + 1; break; } }
      else if (c === "," && depth === 0) { end = j; break; }
    }
    if (end < 0) break;
    let stop = end; if (out[stop] === ",") stop++;
    out = out.slice(0, i) + out.slice(stop); n++;
  }
  // عناصر مصفوفة زي 'id' — للملفات النصية بس (prototype.js)، مش JSON
  for (const q of (allowArray ? ["'"] : [])) {
    const re = new RegExp("(" + q + id + q + "\\s*,\\s*|,\\s*" + q + id + q + ")", "g");
    out = out.replace(re, () => { n++; return ""; });
  }
  return { out, n };
};

let total = 0;
const filterSheikhs = (src, mark) => {
  const at = src.indexOf(mark);
  if (at < 0) return { src, n: 0 };
  const start = at + mark.length;
  if (src[start] !== "[") return { src, n: 0 };
  let depth = 0, inStr = false, esc = false, end = -1;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === "[") depth++;
    else if (c === "]") { depth--; if (depth === 0) { end = i + 1; break; } }
  }
  if (end < 0) return { src, n: 0 };
  const rows = JSON.parse(src.slice(start, end));
  const keep = rows.filter((r) => !PAT.test(JSON.stringify(r)));
  if (keep.length === rows.length) return { src, n: 0 };
  return { src: src.slice(0, start) + JSON.stringify(keep) + src.slice(end), n: rows.length - keep.length };
};

// ١) مصفوفة الشيوخ في الـbundle
let src = readFileSync(FILE, "utf8");
const MARK = "window.__SHEIKHS_DATA__=";
const at = src.indexOf(MARK);
if (at >= 0) {
  const start = at + MARK.length;
  let depth = 0, inStr = false, esc = false, end = -1;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === "[") depth++;
    else if (c === "]") { depth--; if (depth === 0) { end = i + 1; break; } }
  }
  if (end > 0) {
    const rows = JSON.parse(src.slice(start, end));
    const keep = rows.filter((r) => !PAT.test(JSON.stringify(r)));
    if (keep.length !== rows.length) {
      src = src.slice(0, start) + JSON.stringify(keep) + src.slice(end);
      total += rows.length - keep.length;
      console.log(`bundle: ${rows.length} → ${keep.length} سجل`);
    }
  }
}
// ١-ب) نفس المصفوفة في data.js
{
  const p = new URL("../data.js", import.meta.url);
  const r = filterSheikhs(readFileSync(p, "utf8"), "window.__SHEIKHS_DATA__=");
  if (r.n) { writeFileSync(p, r.src); total += r.n; console.log(`data.js: اتشال ${r.n} سجل`); }
}
// ٢) مفاتيح الخرائط في الـbundle
{
  const r = strip(src, ID); src = r.out; total += r.n;
  if (r.n) console.log(`bundle: مفاتيح اتشالت ${r.n}`);
}
if (!CHECK) writeFileSync(FILE, src);

// ٣) ملفات مولّدة بيقراها البناء ويضمّها
const EXTRA = ["app.js", "sh-app.js", "data.js", "sections-data.js", "prototype.js",
               "data-duplicates.json", "data/audit/inventory.json", "data/audit/sources.json",
               "data/audit/channel-status.json"];
let extra = 0;
for (const rel of EXTRA) {
  const p = new URL("../" + rel, import.meta.url);
  let txt;
  try { txt = readFileSync(p, "utf8"); } catch { continue; }
  const r = strip(txt, ID, rel === "prototype.js");
  if (r.n) { extra += r.n; if (!CHECK) writeFileSync(p, r.out); }
}
console.log(`ملفات مولّدة: ${extra} تعديل`);

const left = (readFileSync(FILE, "utf8").match(new RegExp(PAT, "gi")) || []).length;
console.log(`باقي إشارات في bundle.js: ${left}`);
process.exit(CHECK ? (total + extra ? 1 : 0) : 0);
