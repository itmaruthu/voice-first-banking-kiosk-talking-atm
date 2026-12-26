import test from 'node:test';
import assert from 'node:assert/strict';
import * as flow from '../server/flow.js';
import { languages, line } from '../server/phrases.js';

const session = (balance = 5000) => flow.newSession('hi', { balance });

test('nothing happens until the shown amount is confirmed', () => {
  const s = session();
  assert.equal(flow.heard(s, 'दो हज़ार रुपये निकालने हैं', { action: 'withdraw', amount: 2000 }), 'confirm_withdraw');
  assert.throws(() => flow.confirm(s, 200));
  assert.equal(flow.confirm(s, 2000), 'done_withdraw');
  assert.throws(() => flow.confirm(s, 2000));
});
test('unclear or unsafe requests are asked again', () => {
  for (const intent of [null, {}, { action: 'unknown', amount: 500 }, { action: 'withdraw', amount: null },
    { action: 'withdraw', amount: -5 }, { action: 'withdraw', amount: 1.5 }, { action: 'withdraw', amount: '500' },
    { action: 'deposit', amount: 9999999 }]) {
    const s = session();
    assert.equal(flow.heard(s, '', intent), 'not_understood');
    assert.equal(s.state, 'ask');
  }
});
test('the AI amount must match a clear figure in the transcript', () => {
  assert.equal(flow.agreesWithTranscript('₹2,000 निकालना है', 2000), true);
  assert.equal(flow.agreesWithTranscript('₹2,000 निकालना है', 20000), false);
  assert.equal(flow.agreesWithTranscript('२००० रुपये', 2000), true);
  assert.equal(flow.agreesWithTranscript('௫௦௦ ரூபாய்', 5000), false);
  assert.equal(flow.agreesWithTranscript('2 हज़ार', 2000), true);
});
test('low balance applies to withdrawals only', () => {
  assert.equal(flow.heard(session(900), '', { action: 'withdraw', amount: 1000 }), 'low_balance');
  assert.equal(flow.heard(session(900), '', { action: 'deposit', amount: 1000 }), 'confirm_deposit');
});
test('staff are called after three failed tries', () => {
  const s = session();
  flow.heard(s, '', null); flow.heard(s, '', null);
  assert.equal(flow.heard(s, '', null), 'call_staff');
  assert.equal(s.state, 'staff');
});
test('every language has every line and label', () => {
  const keys = Object.keys(languages.en), ui = Object.keys(languages.en.ui);
  for (const [id, l] of Object.entries(languages)) {
    assert.deepEqual(Object.keys(l), keys, id);
    assert.deepEqual(Object.keys(l.ui), ui, id);
    assert.match(line(id, 'confirm_withdraw', 150000), /₹1,50,000/);
  }
});
