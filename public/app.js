const $ = (id) => document.getElementById(id);
const main = $('main'), help = $('help');
const CUSTOMER = 'DEMO-1001'; // The passbook QR scan will replace this.
const MIC = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4zm7-4a1 1 0 0 0-2 0 5 5 0 0 1-10 0 1 1 0 0 0-2 0 7 7 0 0 0 6 6.9V21H8v2h8v-2h-3v-3.1A7 7 0 0 0 19 11z"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
// Colours close to real notes, so the amount can be recognised without reading.
const NOTES = [[500, '#b9bdb4'], [200, '#f6b73c'], [100, '#b9a7d6'], [50, '#6fc7d9'], [20, '#cfd95b'], [10, '#c79a6b']];

let langs = [], lang, session, last, busy = false, run = 0;
const player = new Audio();
const rupees = (n) => '₹' + n.toLocaleString('en-IN');

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}
function button(className, label, icon, onclick) {
  const b = el('button', { type: 'button', className, onclick });
  b.innerHTML = icon; // Only the fixed icons above.
  b.append(label);
  return b;
}
async function api(path, body, type = 'application/json') {
  const res = await fetch('/api/' + path, {
    method: 'POST', body: type === 'application/json' ? JSON.stringify(body ?? {}) : body,
    headers: { 'content-type': type, 'x-session': session ?? '' },
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? 'failed');
  return res.json();
}
function play(audio) {
  player.pause();
  if (audio) { player.src = 'data:audio/mpeg;base64,' + audio; player.play().catch(() => {}); }
}
function say(text) { $('live').textContent = text; return el('p', { className: 'say' }, text); }

function noteRow(amount) {
  const list = el('ul', { className: 'notes' });
  list.setAttribute('aria-hidden', 'true');
  for (const [value, colour] of NOTES) {
    const count = Math.floor(amount / value);
    amount %= value;
    for (let i = 0; i < (count > 4 ? 1 : count); i++) {
      const note = el('li', {}, String(value));
      note.style.background = colour;
      list.append(note);
    }
    if (count > 4) list.append(el('li', { className: 'times' }, '× ' + count));
  }
  return list;
}
function slipView(s) {
  const en = langs.find((l) => l.id === 'en').ui, ui = lang.ui;
  const both = (k) => (lang.id === 'en' ? en[k] : `${ui[k]} / ${en[k]}`);
  const list = el('dl');
  for (const [k, v] of [['Token', s.token], ['Name', s.name], ['Account', s.account], ['Date', new Date(s.date).toLocaleDateString('en-IN')]])
    list.append(el('dt', {}, k), el('dd', {}, v));
  return el('div', { className: 'slip' },
    el('h2', {}, ui[s.action], ...(lang.id === 'en' ? [] : [el('small', {}, en[s.action])])),
    list, el('p', { className: 'big' }, rupees(s.amount)),
    el('p', { className: 'sign' }, both('sign')), el('small', {}, 'Demo slip. Not valid at any bank.'));
}

function chooseLanguage() {
  if (session) api('end').catch(() => {});
  stopListening?.(true);
  run++; session = null; busy = false; help.hidden = true; player.pause();
  $('slip').replaceChildren();
  const grid = el('div', { className: 'langs' });
  for (const l of langs) grid.append(el('button', { type: 'button', lang: l.code, onclick: () => start(l) }, l.name));
  main.replaceChildren(grid);
}

// Runs one request, and ignores the answer if the customer has since gone back to the start.
async function step(request) {
  if (busy) return;
  busy = true;
  const mine = run;
  main.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  try {
    const next = await request();
    if (mine !== run) return;
    session = next.session ?? session;
    busy = false;
    show(next);
  } catch (e) {
    if (mine !== run) return;
    busy = false;
    if (e.message === 'no_session' || !last) return chooseLanguage();
    show({ ...last, audio: null });
  }
}
function start(l) {
  lang = l; last = null;
  document.documentElement.lang = l.code;
  step(() => api('start', { lang: l.id, customerId: CUSTOMER }));
}

function show(v) {
  last = v;
  const ui = lang.ui;
  help.hidden = v.state === 'staff' || v.state === 'done';
  help.textContent = ui.help;
  const again = button('plain', ui.again, '', () => play(v.audio));
  const parts = [];
  if (v.state === 'ask') {
    const mic = button('mic', '', MIC, () => (stopListening ? stopListening() : listen(mic, word)));
    mic.setAttribute('aria-label', ui.speak);
    const word = el('p', { className: 'word' }, ui.speak);
    parts.push(say(v.text), mic, word, again);
  } else if (v.state === 'confirm') {
    const { amount } = v.request;
    parts.push(el('p', { className: 'amount' }, rupees(amount)), noteRow(amount), say(v.text),
      el('div', { className: 'choice' },
        button('no', ui.no, CROSS, () => { play(); step(() => api('cancel')); }),
        button('yes', ui.yes, TICK, () => { play(); step(() => api('confirm', { amount })); })), again);
  } else if (v.state === 'done') {
    $('slip').replaceChildren(slipView(v.slip));
    parts.push(say(v.text), slipView(v.slip), el('div', { className: 'row' },
      button('plain', ui.print, '', () => window.print()), button('plain', ui.finish, '', chooseLanguage), again));
  } else {
    parts.push(say(v.text), el('div', { className: 'row' }, button('plain', ui.finish, '', chooseLanguage), again));
  }
  main.replaceChildren(...parts);
  play(v.audio);
}

// Records until the customer stops talking, presses the button again, or 12 seconds pass.
let stopListening = null;
async function listen(mic, word) {
  if (busy) return;
  busy = true;
  player.pause();
  const mine = run;
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch { busy = false; $('live').textContent = word.textContent = 'Allow the microphone in the browser'; return; }
  busy = false;
  if (mine !== run || !mic.isConnected) return stream.getTracks().forEach((t) => t.stop());

  const recorder = new MediaRecorder(stream), chunks = [];
  const ctx = new AudioContext(), meter = ctx.createAnalyser(), data = new Uint8Array(meter.fftSize);
  ctx.createMediaStreamSource(stream).connect(meter);
  let spoke = false, dropped = false, quietSince = performance.now();
  const began = quietSince;
  const timer = setInterval(() => {
    meter.getByteTimeDomainData(data);
    const level = Math.sqrt(data.reduce((t, x) => t + (x - 128) ** 2, 0) / data.length) / 128;
    mic.style.setProperty('--level', Math.min(1, level * 6).toFixed(2));
    const now = performance.now();
    if (level > 0.04) { spoke = true; quietSince = now; }
    if ((spoke && now - quietSince > 1600) || now - began > 12000) stopListening?.();
  }, 80);
  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.onstop = () => {
    clearInterval(timer);
    stream.getTracks().forEach((t) => t.stop());
    ctx.close();
    if (dropped || mine !== run) return;
    mic.classList.remove('on');
    word.textContent = lang.ui.thinking;
    step(() => api('listen', new Blob(chunks), recorder.mimeType || 'audio/webm'));
  };
  stopListening = (drop = false) => { dropped = drop; stopListening = null; recorder.stop(); };
  recorder.start();
  mic.classList.add('on');
  word.textContent = lang.ui.listening;
}

$('home').onclick = chooseLanguage;
help.onclick = () => { stopListening?.(true); play(); step(() => api('help')); };
langs = await (await fetch('/api/languages')).json();
chooseLanguage();
