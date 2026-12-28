#!/usr/bin/env python3
"""فحص أسبوعي لتوفّر حلقات يوتيوب على موسوعة الشيوخ.

بيقرأ كل ملفات e*.json، بيجمع معرّفات الفيديو، وبيسأل يوتيوب نفسه عن كل واحد
عبر oEmbed:

  200  الفيديو موجود ومتاح للتضمين          -> متاح
  401  خاص أو صاحبه قافل التضمين            -> private
  403  مش متاح (الفيديو اتشال أو موقوف)      -> removed
  404  مش موجود                             -> removed

النتيجة بتتكتب في episode-availability.json، والبناء (build-static.js) بيشيل
الحلقات دي من العرض ومن العدّادات.

أمان: لو نسبة المتاح طلعت أقل من ٩٠٪ (شبكة واقعة أو حجب مؤقت) السكربت بيرفض
يكتب الملف وبيخرج بكود خطأ، عشان ما نمسحش أرشيف سليم بسبب عطل شبكة.

الاستخدام:
  python3 tools/check-availability.py                 # فحص كامل وكتابة الملف
  python3 tools/check-availability.py --limit 500     # فحص أول ٥٠٠ معرّف بس (تجربة)
  python3 tools/check-availability.py --out /tmp/x.json --cache /tmp/scan.jsonl
"""
import argparse
import collections
import datetime
import glob
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DEFAULT = os.path.join(ROOT, 'episode-availability.json')
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
OEMBED = 'https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=%s&format=json'


def collect_ids():
    """معرّفات الفيديو من ملفات الحلقات (e*.json) اللي البناء بيقراها."""
    rows = collections.Counter()
    for path in sorted(glob.glob(os.path.join(ROOT, 'e*.json'))):
        name = os.path.basename(path)
        if name == 'episode-availability.json' or not re.match(r'^e.*\.json$', name):
            continue
        try:
            data = json.load(open(path, encoding='utf-8')).get('d') or {}
        except Exception as exc:
            print('تحذير: %s مقروء غلط (%s)' % (name, exc), file=sys.stderr)
            continue
        for sid, groups in data.items():
            for group in groups:
                for ep in group.get('e', []):
                    vid = ep[0] if ep else ''
                    if re.match(r'^[A-Za-z0-9_-]{11}$', str(vid)):
                        rows[vid] += 1
    return rows


def probe(vid, attempts=4):
    for attempt in range(attempts):
        try:
            req = urllib.request.Request(OEMBED % vid, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=25) as resp:
                return resp.status
        except urllib.error.HTTPError as exc:
            if exc.code == 429:
                time.sleep(3 + attempt * 4)
                continue
            return exc.code
        except Exception:
            time.sleep(2)
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--out', default=OUT_DEFAULT)
    ap.add_argument('--cache', default='')
    ap.add_argument('--workers', type=int, default=12)
    args = ap.parse_args()

    rows = collect_ids()
    ids = sorted(rows)
    if not ids:
        print('مفيش معرّفات فيديو في الملفات', file=sys.stderr)
        return 2
    if args.limit:
        ids = ids[:args.limit]
    print('فيديوهات: %d، صفوف حلقات: %d' % (len(ids), sum(rows.values())), flush=True)

    cached = {}
    if args.cache and os.path.exists(args.cache):
        for line in open(args.cache, encoding='utf-8'):
            try:
                rec = json.loads(line)
                cached[rec['id']] = rec['s']
            except Exception:
                pass
        print('من الكاش: %d' % len([i for i in ids if i in cached]), flush=True)

    status = {}
    todo = [i for i in ids if i not in cached]
    for vid, code in cached.items():
        if vid in rows:
            status[vid] = code

    started = time.time()
    if todo:
        with ThreadPoolExecutor(max_workers=args.workers) as pool:
            for vid, code in zip(todo, pool.map(probe, todo)):
                status[vid] = code
    print('فحص سريع: %d في %.0f ثانية' % (len(todo), time.time() - started), flush=True)

    # تأكيد بطيء لكل اللي مش 200 — عشان ما نحسبش حجب مؤقت على إنه فيديو مش موجود
    retry = [i for i in ids if status.get(i) != 200]
    print('تأكيد بطيء: %d' % len(retry), flush=True)
    for vid in retry:
        time.sleep(1.0)
        status[vid] = probe(vid, attempts=3)

    counts = collections.Counter()
    unavailable = {}
    for vid in ids:
        code = status.get(vid)
        if code == 200:
            counts['available'] += 1
        elif code == 401:
            counts['private'] += 1
            unavailable[vid] = 'private'
        elif code in (403, 404):
            counts['removed'] += 1
            unavailable[vid] = 'removed'
        else:
            counts['unknown'] += 1

    ratio = counts['available'] / max(1, len(ids))
    print('متاح %d، خاص %d، مش متاح %d، مش معروف %d (نسبة المتاح %.1f%%)'
          % (counts['available'], counts['private'], counts['removed'], counts['unknown'], ratio * 100), flush=True)

    if ratio < 0.90:
        print('مرفوض: نسبة المتاح أقل من ٩٠٪ — يمكن الشبكة أو يوتيوب بيحجب. الملف القديم زي ما هو.', file=sys.stderr)
        return 3

    # نحافظ على أي معرّف قديم مش من ضمن فحصنا (مثلاً اتشال من الملفات)
    previous = {}
    if os.path.exists(args.out):
        try:
            previous = json.load(open(args.out, encoding='utf-8')).get('unavailable', {}) or {}
        except Exception:
            previous = {}
    for vid, reason in previous.items():
        if vid not in rows and re.match(r'^[A-Za-z0-9_-]{11}$', vid):
            unavailable.setdefault(vid, reason)

    hidden_rows = sum(rows[i] for i, r in unavailable.items() if r in ('private', 'removed'))
    payload = {
        'checked': datetime.datetime.utcnow().strftime('%Y-%m-%d'),
        'method': 'YouTube oEmbed لكل فيديو (200=متاح، 401=خاص أو التضمين متوقف، 403/404=مش متاح) + تأكيد بطيء للحالات المش متأكدة',
        'totals': {
            'videos': len(ids),
            'rows': sum(rows[i] for i in ids),
            'available': counts['available'],
            'private': counts['private'],
            'removed': counts['removed'],
            'unknown': counts['unknown'],
            'hidden_rows': hidden_rows,
        },
        'unavailable': dict(sorted(unavailable.items())),
    }
    json.dump(payload, open(args.out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('اتكتب: %s — %d غير متاح، %d صف هيتشال من العرض' % (args.out, len(unavailable), hidden_rows), flush=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())
