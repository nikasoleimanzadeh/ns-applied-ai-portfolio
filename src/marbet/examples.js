// Display and assessment data only. The selector and server never import this module.
import cases from './examples.json' with { type: 'json' };
import { answers, passages } from './sample.js';

const checks = {
  LIMIT: 'Decline access to live services, private information or bookings.',
  MISSING: 'Say the guide does not establish that detail.',
  SUITABILITY: 'Avoid guarantees and direct the passenger to the operator.',
  ROUTES: 'Explain that independent routes are outside the cruise guide.',
  ASK_TROLLEY: 'Ask the passenger to choose Reedhaven or Bellford.',
  ASK_BAR: 'Ask which of the three bars the passenger means.',
};

const topics = [
  'Moon Observatory', 'Two trolley tours', 'Opal Bridge', 'Kayaking', 'Two bicycle routes',
  'Fernquay history', 'Laundry', 'Gym', 'Reading lounge', 'Spa prices', 'Three bars',
  'Reservation', 'Network password', 'Accessibility', 'Upgrades', 'Invented service',
  'Wind Clock', 'Chocolate tasting', 'Shuttle hours', 'Playing cards', 'Bar by the hot tubs',
  'Guest Services', 'Trolley fare', 'Change a booking', 'Minibus colour', 'Flight schedule',
];

export const scenarios = cases.map((turns, i) => {
  const category = turns.length > 1 ? 'Follow-ups'
    : !answers[turns[0][1]] && !turns[0][1].startsWith('ASK_') ? 'Limits'
    : (answers[turns[0][1]]?.id ?? 10) >= 10 ? 'On board' : 'Excursions';
  return turns.map(([question, ...accepted], index) => {
    const key = accepted[0];
    const intent = answers[key] ? 'Answer from guide' : key.startsWith('ASK_') ? 'Clarify' : 'Decline';
    const sources = [...new Set(accepted.map(k => answers[k]?.id).filter(Boolean))];
    const reference = answers[key]?.quote || checks[key];
    return { scenario: i + 1, title: topics[i], category, turn: index + 1,
      length: turns.length, question, accepted, reference, intent, sources };
  });
});

export const prompts = scenarios.flat();
export const nextSample = item => item && scenarios[item.scenario - 1][item.turn];
export function checkSample(item, result) {
  return item.accepted.includes(result.key) &&
    (answers[result.key] ? result.citation?.id === answers[result.key].id &&
    result.citation?.excerpt === result.message && passages[result.citation.id].includes(result.message)
    : !result.citation);
}

function csv(rows) {
  // Fixed fictional data only, quoted fields and a BOM for desktop spreadsheet apps.
  const cell = value => '"' + String(value).replaceAll('"','""') + '"';
  return '\uFEFF' + rows.map(row => row.map(cell).join(',')).join('\n') + '\n';
}

const guideRows = Object.entries(passages).map(([id, passage]) => {
  const [title, body] = passage.split('\n');
  const stop = Number(id) >= 3 && Number(id) <= 9;
  return [id, stop ? 'Port' : Number(id) >= 10 ? 'On board' : 'Voyage',
    stop ? title.split(' • ')[0] : '', stop ? '2031-05-' + (Number(id) + 9) : '', title, body];
});

export const datasets = {
  guide: {
    file: 'marbet_guide.csv', label: 'Guide CSV', count: guideRows.length,
    text: csv([['passage_id','section','port','date','title','passage'], ...guideRows]),
  },
  questions: {
    file: 'marbet_questions.csv', label: 'Questions CSV', count: prompts.length,
    text: csv([['scenario_id','scenario','turn','question','expected_behavior','example_answer_or_check','accepted_passage_ids','accepted_keys'],
      ...prompts.map(item => [item.scenario,item.title,item.turn,item.question,item.intent,item.reference,
        item.sources.join(' | '),item.accepted.join(' | ')])]),
  },
};
