import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';

const source = await readFile(new URL('../../worker/index.js', import.meta.url), 'utf8');
const worker = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const env = {
  INBOX: {
    idFromName: () => 'main',
    get: () => ({ fetch: async () => Response.json({ ok: true }) })
  }
};
const payload = JSON.stringify({ type: 'suggest', name: 'اختبار', message: 'اختبار إرسال من GitHub Pages' });
const allowed = await worker.default.fetch(new Request('https://worker.invalid/api/submit', {
  method: 'POST',
  headers: { Origin: 'https://samisaleh875-ai.github.io', 'Content-Type': 'application/json' },
  body: payload
}), env);
assert.equal(allowed.status, 200, 'GitHub Pages origin must be allowed');
assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), 'https://samisaleh875-ai.github.io');

const preflight = await worker.default.fetch(new Request('https://worker.invalid/api/submit', {
  method: 'OPTIONS',
  headers: { Origin: 'https://samisaleh875-ai.github.io' }
}), env);
assert.equal(preflight.status, 204, 'GitHub Pages preflight must succeed');
assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), 'https://samisaleh875-ai.github.io');

const blocked = await worker.default.fetch(new Request('https://worker.invalid/api/submit', {
  method: 'POST',
  headers: { Origin: 'https://untrusted.example', 'Content-Type': 'application/json' },
  body: payload
}), env);
assert.equal(blocked.status, 403, 'untrusted origins must remain blocked');
console.log('Worker origin tests passed: GitHub Pages allowed; unrelated origins blocked.');
