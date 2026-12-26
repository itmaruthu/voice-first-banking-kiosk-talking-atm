// Runs the real server against a stand-in for Sarvam, so no key or credits are needed.
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../server/index.js';

let fake, app, url, seen, behave;
const listen = (s) => new Promise((r) => s.listen(0, '127.0.0.1', () => r('http://127.0.0.1:' + s.address().port)));

before(async () => {
  fake = http.createServer(async (req, res) => {
    const parts = []; for await (const p of req) parts.push(p);
    const body = Buffer.concat(parts).toString('latin1');
    seen.push({ path: req.url, key: req.headers['api-subscription-key'], body });
    const [status, data] = behave(req.url, body);
    res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data));
  });
  process.env.SARVAM_BASE_URL = await listen(fake);
  process.env.SARVAM_API_KEY = 'test-only';
  app = createApp();
  url = await listen(app);
});
after(() => { fake.close(); app.close(); });

const normal = (path) => path === '/speech-to-text' ? [200, { transcript: '₹2,000 निकालने हैं' }]
  : path === '/text-to-speech' ? [200, { audios: ['QUJD'] }]
  : [200, { choices: [{ message: { content: '{"action":"withdraw","amount":2000}' } }] }];
beforeEach(() => { seen = []; behave = normal; });

async function post(path, session, body, type = 'application/json') {
  const res = await fetch(url + '/api/' + path, { method: 'POST', headers: { 'content-type': type, 'x-session': session ?? '' }, body });
  return { status: res.status, ...await res.json() };
}
const start = (customerId = 'DEMO-1001') => post('start', null, JSON.stringify({ lang: 'hi', customerId }));
const speak = (id) => post('listen', id, Buffer.from('sound'), 'audio/webm;codecs=opus');

test('a Hindi withdrawal goes from voice to slip', async () => {
  const s = await start();
  assert.equal(s.state, 'ask');
  const c = await speak(s.session);
  assert.equal(c.state, 'confirm');
  assert.match(c.text, /₹2,000/);
  assert.equal(c.audio, 'QUJD');
  const stt = seen.find((x) => x.path === '/speech-to-text');
  assert.match(stt.body, /saaras:v4/); assert.match(stt.body, /hi-IN/);
  assert.ok(seen.every((x) => x.key === 'test-only'));
  const d = await post('confirm', s.session, '{"amount":2000}');
  assert.equal(d.slip.amount, 2000);
  assert.equal(d.slip.account, 'XXXXXXXX1001');
});
test('no slip without confirming, or for a different amount', async () => {
  const { session } = await start();
  assert.equal((await post('confirm', session, '{"amount":2000}')).status, 409);
  await speak(session);
  assert.equal((await post('confirm', session, '{"amount":20000}')).status, 409);
  assert.equal((await post('cancel', session, '{}')).phrase, 'cancelled');
  assert.equal((await post('confirm', session, '{"amount":2000}')).status, 409);
});
test('falls back to Sarvam 105B if Conversations rejects the format', async () => {
  behave = (p, b) => (b.includes('"sarvam-105b-conversations"') ? [400, {}] : normal(p));
  const { session } = await start();
  assert.equal((await speak(session)).state, 'confirm');
});
test('a Sarvam failure hands over to staff', async () => {
  behave = (p) => (p === '/speech-to-text' ? [503, {}] : normal(p));
  const { session } = await start();
  const r = await speak(session);
  assert.equal(r.state, 'staff'); assert.equal(r.phrase, 'error');
});
test('the amount cannot be confirmed if it was not spoken aloud', async () => {
  const { session } = await start();
  behave = (p) => (p === '/text-to-speech' ? [500, {}] : p === '/speech-to-text' ? [200, { transcript: 'सात सौ' }]
    : [200, { choices: [{ message: { content: '{"action":"withdraw","amount":700}' } }] }]);
  const r = await speak(session);
  assert.equal(r.state, 'staff'); assert.equal(r.request, null);
});
test('unknown sessions, customers and files are refused', async () => {
  assert.equal((await speak('nope')).status, 404);
  assert.equal((await start('constructor')).status, 400);
  assert.equal((await fetch(url + '/../.env')).status, 404);
});
