import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { languages, line } from './phrases.js';
import { findCustomer, maskAccount } from './bank.js';
import * as flow from './flow.js';
import * as sarvam from './sarvam.js';

const FILES = {
  '/': ['index.html', 'text/html'], '/app.js': ['app.js', 'text/javascript'], '/style.css': ['style.css', 'text/css'],
};
const SESSION_MS = 5 * 60 * 1000;
const MAX_BODY = 3 * 1024 * 1024;

class HttpError extends Error { constructor(status, code) { super(code); this.status = status; } }

async function readBody(req) {
  const parts = []; let size = 0;
  for await (const p of req) {
    size += p.length;
    if (size > MAX_BODY) throw new HttpError(413, 'too_large');
    parts.push(p);
  }
  return Buffer.concat(parts);
}
async function readJson(req) {
  try { return JSON.parse(await readBody(req)) ?? {}; } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(400, 'bad_json');
  }
}

export function createApp() {
  const sessions = new Map();
  const calls = new Map(); // Limits each address, so a public link cannot use up the Sarvam credits.

  function limit(req) {
    const ip = req.socket.remoteAddress, now = Date.now();
    const recent = (calls.get(ip) ?? []).filter((t) => now - t < 600000);
    if (recent.length >= 60) throw new HttpError(429, 'too_many');
    calls.set(ip, [...recent, now]);
  }
  function getSession(req) {
    const now = Date.now();
    for (const [id, s] of sessions) if (now - s.seen > SESSION_MS) sessions.delete(id);
    const s = sessions.get(req.headers['x-session']);
    if (!s) throw new HttpError(404, 'no_session');
    if (s.busy) throw new HttpError(409, 'busy');
    s.seen = now;
    return s;
  }
  // Builds what the kiosk shows and speaks next.
  async function reply(s, key) {
    const amount = s.request?.amount ?? null;
    let text = line(s.lang, key, amount), audio = null;
    try {
      audio = await sarvam.speak(text, languages[s.lang].code);
    } catch (e) {
      console.error(e.message);
      // The customer must hear the amount before confirming it. Without sound, staff take over.
      if (s.state === 'confirm') { flow.callStaff(s); key = 'error'; text = line(s.lang, key); }
    }
    const out = { state: s.state, phrase: key, text, audio, request: s.request };
    if (s.state === 'done') out.slip = {
      ...s.request, token: s.token ??= String(100 + Math.floor(Math.random() * 900)),
      name: s.customer.name, account: maskAccount(s.customer.account), date: new Date().toISOString(),
    };
    return out;
  }

  const routes = {
    'GET /api/languages': async () =>
      Object.entries(languages).map(([id, l]) => ({ id, code: l.code, name: l.name, ui: l.ui })),
    'POST /api/start': async (req) => {
      limit(req);
      const { lang, customerId } = await readJson(req);
      const customer = findCustomer(customerId);
      if (!Object.hasOwn(languages, lang) || !customer) throw new HttpError(400, 'bad_request');
      const s = flow.newSession(lang, customer), id = randomUUID();
      s.seen = Date.now();
      sessions.set(id, s);
      return { session: id, ...await reply(s, 'greeting') };
    },
    'POST /api/listen': async (req) => {
      limit(req);
      const s = getSession(req);
      if (s.state !== 'ask') throw new HttpError(409, 'wrong_state');
      s.busy = true;
      try {
        const audio = await readBody(req);
        let key;
        try {
          const words = audio.length
            ? await sarvam.transcribe(audio, req.headers['content-type'] ?? 'audio/webm', languages[s.lang].code) : '';
          key = flow.heard(s, words, words ? await sarvam.understand(words) : null);
        } catch (e) {
          if (!(e instanceof sarvam.SarvamError)) throw e;
          console.error(e.message);
          flow.callStaff(s); key = 'error';
        }
        return await reply(s, key);
      } finally { s.busy = false; }
    },
    'POST /api/confirm': async (req) => {
      const s = getSession(req);
      return reply(s, flow.confirm(s, (await readJson(req)).amount));
    },
    'POST /api/cancel': async (req) => { const s = getSession(req); return reply(s, flow.cancel(s)); },
    'POST /api/help': async (req) => { const s = getSession(req); return reply(s, flow.callStaff(s)); },
    'POST /api/end': async (req) => { sessions.delete(req.headers['x-session']); return {}; },
  };

  return http.createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    const send = (status, data) => {
      res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      res.end(JSON.stringify(data));
    };
    try {
      const route = routes[`${req.method} ${path}`];
      if (route) return send(200, await route(req));
      if (req.method === 'GET' && Object.hasOwn(FILES, path)) {
        const [file, type] = FILES[path];
        const data = await readFile(new URL('../public/' + file, import.meta.url));
        res.writeHead(200, { 'content-type': type + '; charset=utf-8' });
        return res.end(data);
      }
      send(404, { error: 'not_found' });
    } catch (e) {
      if (e instanceof HttpError) return send(e.status, { error: e.message });
      if (e.message === 'wrong_state') return send(409, { error: 'wrong_state' });
      console.error(e);
      send(500, { error: 'server_error' });
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (!process.env.SARVAM_API_KEY) {
    console.error('SARVAM_API_KEY is missing. Copy .env.example to .env and add your key.');
    process.exit(1);
  }
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, () => console.log(`Kiosk ready at http://localhost:${port}`));
}
