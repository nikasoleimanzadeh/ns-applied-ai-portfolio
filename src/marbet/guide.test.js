import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ask, starters, followUps, stops } from './guide.js';
import { passages, answers } from './sample.js';

const examples = JSON.parse(readFileSync(new URL('./examples.json', import.meta.url), 'utf8'));

test('Every prepared answer is supported verbatim by its passage', () => {
  assert.equal(Object.keys(answers).length, 46);
  for (const [key, {id, quote}] of Object.entries(answers)) assert.ok(passages[id].includes(quote), key);
});

test('Public examples from sample/questions.json and focus_assist.EXTRA', async t => {
  assert.equal(examples.flat().length, 36);
  for (const conversation of examples) await t.test(conversation[0][0], () => {
    let state = {};
    for (const [q, ...expected] of conversation) {
      const result = ask(q, state);
      assert.ok(expected.includes(result.key), q + ' gave ' + result.key + ' instead of ' + expected);
      if (result.citation) assert.ok(passages[result.citation.id].includes(result.message));
      else assert.ok(!answers[result.key]);
      state = result.state;
    }
  });
});

test('Neither a qualification nor unsupported travel invents evidence', () => {
  const followUp = ask('And what about a flight to Bellford?', ask('When is the Bellford trolley?').state);
  assert.equal(followUp.key, 'ROUTES');
  assert.equal(followUp.citation, undefined);
  for (const q of ['Kayaking at Bellford?', 'How long is the kayak tour?', 'Who built the tower?', 'Can you book a spa treatment?', 'How much is a massage?', 'Where is the hotel?', 'Is the flight to Windglass included?']) {
    assert.equal(ask(q).citation, undefined, q);
  }
});

test('Every start, port and suggested follow-up offers a useful next turn', () => {
  const prompts = [...starters, ...stops.map(s => 'What can I do in ' + s.name + '?')];
  let pending = prompts.map(q => [q, {}, 0]);
  while (pending.length) {
    const [q, state, depth] = pending.pop();
    const result = ask(q, state);
    assert.ok(result.citation || result.choices.length, q + ' led to ' + result.key);
    if (depth < 3) for (const next of followUps(result)) pending.push([next, result.state, depth + 1]);
  }
});

test('A date follow-up keeps the excursion and subsequent questions may switch subjects', () => {
  const r = ask('Which shore excursion visits Moon Observatory?');
  const date = ask('What day is that?', r.state);
  assert.equal(date.message, 'Bellford is the stop on Thursday, 15 May 2031.');
  const time = ask('What time do we leave?', date.state);
  assert.match(time.message, /afternoon.*omitted/);
  const next = ask('Forget that, I want to go kayaking', time.state);
  assert.equal(next.key, 'KAYAK');
  assert.equal(ask('Where does it begin?', next.state).key, 'KAYAK');
});

test('A fresh session clears the pending trolley choice', () => {
  const r = ask('How long is the trolley?');
  assert.equal(r.state.pending, 'ASK_TROLLEY');
  assert.equal(ask('Bellford', r.state).key, 'BELLFORD_TROLLEY');
  assert.equal(ask('Bellford').key, 'BELLFORD');
});

test('No location answer for missing hours or unrelated attractions', () => {
  for (const q of ['What time does the gym open?', 'When do I arrive at the gym?', 'What time do we dock in Bellford?', 'Is there a nightclub in Bellford?', 'Can I see flamingos in Windglass?', 'When does the bar close?']) {
    assert.equal(ask(q).key, 'MISSING', q);
  }
});

test('Navigate by day without leaving the bounds of the guide', () => {
  const b = ask('What stop comes after Reedhaven?');
  assert.equal(b.key, 'BELLFORD');
  assert.equal(ask('What is the next port?', b.state).key, 'MISTRAL_KEY');
  assert.equal(ask('Where are we before Saltwick?').key, 'MISSING');
  assert.equal(ask('What is the stop after Sunspire?').key, 'MISSING');
  assert.equal(ask('Which stop offers both a dune walk and electric bikes?').key, 'MISTRAL_KEY');
});
