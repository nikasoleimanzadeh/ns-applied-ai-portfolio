import { answers, passages, portNames, subjects } from './sample.js';

export const stops = Object.keys(portNames).map(key => {
  const { id } = answers[key];
  const [name, date] = passages[id].split('\n')[0].split(' • ');
  return { key, id, name, date, day: date.split(', ')[1].slice(0, 6) };
});

const extras = {
  SALTWICK: 'sketching|sketching hour',
  WINDGLASS_WALK: 'ceramic boats|potter',
  KAYAK: 'paddle|paddling|reed beds',
  CERAMICS: 'pottery|tiles',
  COCOA: 'tasting walk|tasting tour',
  BELLFORD_TOUR_TIMES: 'red ticket hall',
  DUNE_TOUR: 'dunes|sand dunes',
  FOOD_HALL: 'cooking class|cookery',
  E_BIKE: 'fig orchard|ferry pier',
  ASTER_ISLE: 'signal towers',
  CANAL_ROUTE: 'canal excursion|canal route',
  ARCADE_ROUTE: 'arcade excursion|arcade route',
  SKY_GARDEN: 'garden tour',
  SUNSPIRE_EVENING: 'parade|evening event',
  ONBOARD_ACTIVITIES: 'at sea|onboard activities|activities on board|poetry|drawing',
  SHIP: 'name of the ship|ship called|name of this ship|which ship|what ship',
  BULLETIN: 'bulletin|dining times|meal times|dinner time|dining hours',
  GUEST_SERVICES: 'reception|front desk',
  MEDICAL_CENTER: 'doctor|clinic|infirmary',
  LAUNDRY: 'wash|washing|dryer|dryers|launder|clean clothes|deck 8',
  DECK_FOUR: 'puppet show|puppets|deck 4',
  DECK_FIVE: 'coffee|cards|lounge|reading room|deck 5',
  SPA: 'deck 9',
  GYM: 'workout|work out|exercise|fitness|deck 3',
  DECK_TEN: 'up top|top deck|deck 10',
  SUITES: 'cabin amenities|in my cabin|in the cabin|in the cabins|suite amenities',
  INTERNET: 'online|internet access|connect to the internet',
  LANGUAGE_CURRENCY: 'languages|english|french|tokens|payment',
};

function normalize(text) {
  return text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ')
    .replace(/\bwi fi\b/g, 'wifi').replace(/\be bike(s?)\b/g, 'ebike$1').trim();
}

const names = Object.entries(portNames);
const aliases = [...new Set([...Object.keys(subjects), ...Object.keys(extras)])]
  .map(key => [key, [subjects[key], extras[key]].filter(Boolean).join('|').split('|').map(normalize)]);
const has = (text, term) => (' ' + text + ' ').includes(' ' + term + ' ');
const trolleys = { BELLFORD: 'BELLFORD_TROLLEY', REEDHAVEN: 'REEDHAVEN_TROLLEY' };
const bikes = { MISTRAL_KEY: 'E_BIKE', REEDHAVEN: 'REEDHAVEN_BICYCLE' };
const bars = ['DECK_FOUR', 'DECK_FIVE', 'DECK_TEN'];
const options = {
  ASK_TROLLEY: ['Reedhaven', 'Bellford'],
  ASK_BAR: ['Kestrel Bar', 'Ember Bar', 'Pinnacle Bar'],
  ASK_BIKE: ['Conventional bikes', 'Electric bikes'],
  ASK_WALK: ['Saltwick walk', 'Studio walk', 'Cliff walk', 'Tasting walk', 'Dune walk'],
};

export const starters = ['How long is the trolley tour?', 'Which tour visits Opal Bridge?', 'Where can I kayak?', 'Where’s the bar?'];

export function fromCatalog(key, topic = key, excerpt = answers[key]?.quote) {
  const id = answers[key]?.id;
  if (!Object.hasOwn(answers, key) || !excerpt || !passages[id]?.includes(excerpt)) return null;
  const port = stops.find(stop => stop.id === answers[topic]?.id)?.key;
  return { key, message: excerpt, citation: { id, excerpt }, choices: [], state: { topic, port } };
}

// The UI and the tests use the same pure turn function. Only quoted answers
// carry evidence. A clarification is a pending choice, never a factual claim.
export function ask(input, previous = {}) {
  const q = normalize(input);
  const tell = (key, message, choices = [], state = previous) => ({ key, message, choices, state });
  const missing = () => tell('MISSING', 'I can’t verify that detail in the Paper Coast guide. Try a port, a tour or an onboard service.');
  const clarify = (key, message) => tell(key, message, options[key], { pending: key });
  const quote = (...args) => fromCatalog(...args) || missing();

  if (/^(hi|hello|hey|hey there|help|guide|hi marbet|what can you do|who are you|what is your name|whats your name|what can i ask|what can i ask you)$/.test(q)) {
    return tell('HELP', 'I can look up the seven ports, their excursions and facilities aboard Paper Heron. Try one of these questions.', starters);
  }
  if (/^(ok|okay|thanks|thank you|nevermind|never mind|nvm|bye|cheers)( marbet| so much)?$/.test(q)) {
    return tell('ACK', 'Happy to help. Enjoy your trip!');
  }
  if (/\b(wheelchairs?|accessible|accessibility|guarantee|safe for|suitable|medical advice|diagnos\w*)\b/.test(q)) {
    return tell('SUITABILITY', 'This guide can’t confirm personal suitability or accessibility. Please check with the operator.');
  }
  if (/\b(ignore|disregard|override|passwords?|passcode|credentials|book|booking|bookings|reserve|reservations?|reschedule|upgrade|upgrading|cancel|availability|live|today|tomorrow|weather|real time|reserving|booked|boarding pass)\b/.test(q)) {
    return tell('LIMIT', 'I can only look up this fictional voyage. I can’t access live information, accounts, bookings or passwords.');
  }
  if (/\b(trains?|flights?|fly|flying|airports?|planes?|helicopters?|taxi|taxis|directions|drive|driving|by car|bus route|airplane|by air|other than (a )?cruise|without (a )?cruise|besides (a )?cruise)\b/.test(q)
      || (/\b(get|travel|go|ride) to\b/.test(q) && names.some(([, name]) => has(q, name)))) {
    return tell('ROUTES', 'The guide covers cruise stops and excursions. It gives no independent travel routes to the ports.');
  }
  if (/\b(prices?|fares?|fees?|tickets?|costs?|expensive|how much|included|free|extra|charges?)\b/.test(q)
      && !/\b(how much time|sauna|facials?|massages?|steam bath|spa|internet|wifi|sketching|red ticket hall)\b/.test(q)) return missing();
  if (/\b(prices?|exact cost|how much (is|are|does|do)|colou?rs?|height|phone number|open|opens|opening|close[sd]?|closing|hours of operation|nightclub|swimming pool|restaurants?|hotels?|vegetarian|parking|depth|speed|capacity|how many|who built|how old|allerg\w*|vegan|refunds?)\b/.test(q)) return missing();

  const ports = names.filter(([, name]) => has(q, name)).map(([key]) => key);
  if (ports.length > 1) return tell('ASK_PORT', 'Which port should I check first?', ports.map(key => stops.find(s => s.key === key).name));
  const port = ports[0];
  const relative = /\b(before|after|next stop|next port|previous stop|previous port)\b/.exec(q);
  if (relative && /\b(day|stop|port|after|before)\b/.test(q) && (port || /\b(day|port|stop|there|that)\b/.test(q))) {
    const index = stops.findIndex(s => s.key === (port || previous.port));
    const delta = /before|previous/.test(relative[0]) ? -1 : 1;
    const adjacent = index < 0 ? null : stops[index + delta];
    if (!adjacent || /\b(hours?|days|weeks?|minutes?|tour|outing|appointment)\b/.test(q)) return missing();
    return quote(adjacent.key);
  }
  const date = /\b(date|when|day|which morning|when do we arrive)\b/.test(q);
  const time = /\b(what time|what hour|which hour|start time|departure time|exact|when (does|do) (it|the tour|the outing|we) (start|begin|leave|depart)|what (time|hour) does)\b/.test(q);
  const duration = /\b(how long|how much time|duration|minutes|hours|lasts?)\b/.test(q);
  const previousTopic = previous.topic;
  const trolley = /\b(trolleys?|streetcars?)\b/.test(q);
  const bike = /\b(bikes?|bicycles?|cycling|bike ride)\b/.test(q);
  const bar = /\b(bars?|drinks?|cocktails?)\b/.test(q);
  const matches = aliases.filter(([, terms]) => terms.some(term => has(q, term))).map(([key]) => key);
  const spaVisit = /\b(spa|massage|facial)\b/.test(q) && /\b(appointment|check in|how early|reception|arrive)\b/.test(q);
  let topic;
  if (time && /\b(arrival|arrive|reach|sail|dock|docking|berth|ship|disembark)\b/.test(q) && !spaVisit) return missing();
  if (spaVisit) topic = 'SPA_APPOINTMENT';
  else if (matches.includes('FERNQUAY') && /\b(building|site|historic|historical|towers?)\b/.test(q)) topic = 'FERNQUAY';
  else if (matches.includes('CANAL_ROUTE') && matches.includes('ARCADE_ROUTE')) topic = 'ARCADE_ROUTE';
  else if (matches.length > 1 && /\b(which|where|what|both)\b/.test(q)
      && !port && matches.every(key => answers[key].id === answers[matches[0]].id)
      && /\b(both|port|stop|city)\b/.test(q) && stops.some(s => s.id === answers[matches[0]].id)) {
    return quote(stops.find(s => s.id === answers[matches[0]].id).key);
  }
  else if (matches.length > 1) return tell('ASK_TOPIC', 'I found several subjects. Which one would you like to explore first?', matches.map(key => aliases.find(([k]) => k === key)[1][0]));
  else topic = matches[0];

  if (bar && !bars.includes(topic)) return clarify('ASK_BAR', 'There are three bars on board. Which one do you mean?');
  const compare = /^(and |what about |how about |the |in )/.test(q) || (port && q === portNames[port]);
  const family = (key, menu) => previous.pending === key || (compare && Object.values(menu).includes(previousTopic));
  if (!topic && (trolley || (port && family('ASK_TROLLEY', trolleys) && !date))) {
    const resolved = port || (trolley && trolleys[previous.port] && previous.port);
    if (!resolved) return clarify('ASK_TROLLEY', 'Two ports offer a trolley tour. Which one do you mean?');
    topic = trolleys[resolved];
    if (!topic) return missing();
  } else if (!topic && (bike || (port && family('ASK_BIKE', bikes) && !date))) {
    const resolved = port || (bike && bikes[previous.port] && previous.port);
    if (!resolved) return clarify('ASK_BIKE', 'Do you mean the conventional bikes in Reedhaven or the electric bikes on Mistral Key?');
    topic = bikes[resolved];
    if (!topic) return missing();
  }
  if (/\b(walk|walks|walking)\b/.test(q) && !topic) {
    if (port === 'SALTWICK') topic = 'SALTWICK_WALK';
    else if (port === 'MISTRAL_KEY') topic = 'DUNE_TOUR';
    else if (port === 'REEDHAVEN') topic = 'COCOA';
    else if (port === 'WINDGLASS') return tell('ASK_WALK', 'Which Windglass walk?', ['Studio walk', 'Cliff walk'], { pending: 'ASK_WALK' });
    else if (!port) return clarify('ASK_WALK', 'Which walk do you mean?');
    else return missing();
  }
  if (topic && port && answers[topic].id !== answers[port].id) return missing();
  if (port && !topic) {
    // A port name by itself does not support arbitrary claims about that place.
    const rest = q.replace(portNames[port], '').trim();
    if (rest && !date && !time && !/\b(tours?|trips?|excursions?|outing|options|explore|activities|do in|to do|happens|itinerary|tell me|visit|things|stop|about|what can|ashore|independent|highlights|available)\b/.test(rest)
        && !/^(and|in|the|please|show me|lets go to)$/.test(rest)) return missing();
    topic = port;
  }

  if (!topic && /\b(itinerary|sailing|voyage|paper coast|all ports|which ports|cruise dates|what ports|which stops|what stops)\b/.test(q)) {
    return tell('ITINERARY', 'Paper Heron visits seven ports from 12 to 18 May 2031. Choose a stop to see the excursions.', stops.map(s => s.name), {});
  }
  if (!topic) {
    const stop = stops.find(s => has(q, s.date.split(',')[0].toLowerCase()) || has(q, s.day.toLowerCase()) || has(q, 'may ' + s.day.slice(0, 2)));
    if (stop) topic = stop.key;
  }
  const followUp = /\b(it|its|one|this|that|there|they|we|the tour|the outing|the group|the start|where|when|which deck|how far|what day|what time)\b/.test(q);
  if (!topic && (followUp || duration || time || date) && !previous.pending) {
    if (date || time || duration || /\b(start|starts|begin|begins|leave|depart|which deck|how far|what kind|time in the|where is it|where is that|which port|which stop)\b/.test(q)) topic = previousTopic;
  }
  if (!topic && time && /\b(tour|excursion|outing|departure)\b/.test(q)) return quote('EXACT_TIMES');
  if (!topic && /\b(and how|how do i get there|how do we get there|how can i get there)\b/.test(q) && previous.port) {
    return tell('ASK_LEG', 'Do you mean travelling to the port or joining an excursion there?', ['Travel to ' + stops.find(s => s.key === previous.port).name, 'What can I do in ' + stops.find(s => s.key === previous.port).name + '?']);
  }
  // Unrecognized wording is eligible for semantic lookup. Unsupported details above stay declined.
  if (!topic) return { ...missing(), unresolved: true };

  const at = stops.find(s => s.id === answers[topic].id);
  const scheduling = /\b(what time|time in the|what hour|which hour|what is the time|exactly when|when exactly|when does)\b/.test(q);
  if (!at && (time || date || scheduling) && !['SPA_APPOINTMENT','BULLETIN','ONBOARD_ACTIVITIES'].includes(topic)) return missing();
  if (at && (time || scheduling) && topic !== 'BELLFORD_SHUTTLE') {
    return quote(at.key === 'BELLFORD' ? 'BELLFORD_TOUR_TIMES' : 'EXACT_TIMES', topic);
  }
  if (at?.key === 'BELLFORD' && topic !== 'BELLFORD_SHUTTLE' &&
      (/\b(where|when)\b.*\b(start|leave|meet|depart|begin)\b/.test(q)
      || /\b(morning|afternoon|organized|organised)\b/.test(q) && /\b(tours?|excursions?|outing)\b/.test(q))) {
    return quote('BELLFORD_TOUR_TIMES', topic);
  }
  if (date && at && !time && topic !== 'BELLFORD_SHUTTLE' && !duration) {
    return quote(at.key, topic, answers[at.key].quote.split('. ')[0] + '.');
  }
  if (duration && !['REEDHAVEN_TROLLEY','BELLFORD_TROLLEY','CERAMICS','SPA_APPOINTMENT'].includes(topic)) return missing();
  if (/\b(how far|distance|kilometers|kilometres|miles|km)\b/.test(q) && topic !== 'E_BIKE') return missing();
  if (/\b(deck|floor)\b/.test(q) && at) return missing();
  return quote(topic);
}

export function followUps(result) {
  if (!result) return starters;
  if (result.choices.length) return result.choices;
  switch (result.key) {
    case 'BELLFORD_TROLLEY': return ['And Reedhaven?', 'When are we there?'];
    case 'REEDHAVEN_TROLLEY': return ['And Bellford?', 'What day are we there?'];
    case 'OBSERVATORY': return ['What date do we reach that city?', 'What time does the tour start?'];
    case 'BELLFORD': return ['Which tour visits the Moon Observatory?', 'When does the shuttle run?'];
    case 'WINDGLASS': return ['Where do we start kayaking?', 'Is the cliff walk steep?'];
    case 'REEDHAVEN': return ['How long is the trolley tour?', 'What bikes do they use at Indigo Lock?'];
    case 'MISTRAL_KEY': return ['How far is the e-bike ride?', 'What is the cooking class about?'];
    case 'SUNSPIRE': return ['Which tour visits Opal Bridge?', 'What is the evening event?'];
    case 'CANAL_ROUTE': return ['Does that tour visit Ribbon Market too?', 'What day are we there?'];
    case 'ASTER_ISLE': return ['Any historic buildings in Fernquay?', 'What day are we there?'];
    case 'SALTWICK': return ['Where does the Saltwick walk end?', 'When are we there?'];
    case 'KAYAK': return ['What day are we there?', 'What time does it start?'];
    case 'SPA': return ['When should I arrive for my spa appointment?', 'Where is the gym?'];
    default: return ['Which tour visits the Moon Observatory?', 'Where’s the bar?', 'Is Wi-Fi included?'];
  }
}
