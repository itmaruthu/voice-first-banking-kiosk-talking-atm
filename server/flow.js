// The rules. The AI only suggests an action and an amount. This file decides what happens next.
export const MAX_AMOUNT = 50000;
export const MAX_FAILURES = 3;

export const newSession = (lang, customer) =>
  ({ lang, customer, state: 'ask', failures: 0, request: null });

const NATIVE_DIGITS = [0x966, 0xbe6, 0xc66]; // Devanagari, Tamil, Telugu zero
const toLatinDigits = (s) => s.replace(/[०-९௦-௯౦-౯]/g, (c) => {
  const p = c.codePointAt(0);
  return String(p - NATIVE_DIGITS.find((z) => p >= z && p <= z + 9));
});

// If the customer's words contain one clear figure such as 2,000, the AI's amount must match it.
export function agreesWithTranscript(transcript, amount) {
  const found = toLatinDigits(transcript).replace(/(\d),(?=\d)/g, '$1').match(/\d+(\.\d+)?/g) ?? [];
  if (found.length !== 1 || Number(found[0]) < 100) return true;
  return Number(found[0]) === amount;
}

function retry(s, key) {
  s.request = null;
  s.failures += 1;
  s.state = s.failures >= MAX_FAILURES ? 'staff' : 'ask';
  return s.state === 'staff' ? 'call_staff' : key;
}

// Each function changes the session and returns the key of the phrase to speak.
export function heard(s, transcript, intent) {
  if (s.state !== 'ask') throw new Error('wrong_state');
  const { action, amount } = intent ?? {};
  const valid = ['withdraw', 'deposit'].includes(action)
    && Number.isInteger(amount) && amount > 0 && amount <= MAX_AMOUNT
    && agreesWithTranscript(transcript, amount);
  if (!valid) return retry(s, 'not_understood');
  if (action === 'withdraw' && amount > s.customer.balance) return retry(s, 'low_balance');
  s.request = { action, amount };
  s.state = 'confirm';
  return 'confirm_' + action;
}

// The amount on the customer's screen must be the amount we are about to act on.
export function confirm(s, shownAmount) {
  if (s.state !== 'confirm' || shownAmount !== s.request.amount) throw new Error('wrong_state');
  s.state = 'done';
  return 'done_' + s.request.action;
}

export function cancel(s) {
  if (s.state !== 'confirm') throw new Error('wrong_state');
  return retry(s, 'cancelled');
}

export function callStaff(s) {
  s.state = 'staff';
  s.request = null;
  return 'call_staff';
}
