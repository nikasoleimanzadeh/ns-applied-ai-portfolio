// Public fictional data from github.com/nikasoleimanzadeh/marbet-rag-chatbot/sample.
// Retain passage IDs so the displayed quotes are independently checkable.
export const passages = {
  "1": "Fictional sailing • The Paper Coast\nThe ship, ports, activities, prices and schedule in this teaching example are invented. The route runs from 12 to 18 May 2031.",
  "2": "Excursion departure times\nExact departure times appear on the cabin notice. The sample guide gives no exact times for individual tours.",
  "3": "Saltwick • Monday, 12 May 2031\nSaltwick is the stop on Monday, 12 May 2031. The town offers a guided walk and a free sketching hour. The Saltwick walk goes from the Wind Clock to the mural at Lantern Yard. A printmaker demonstrates woodcuts at the final stop.",
  "4": "Windglass • Tuesday, 13 May 2031\nWindglass is the stop on Tuesday, 13 May 2031. Choose a studio walk, a cliff walk, a kayak outing or a kite workshop. The Windglass studio walk ends at the Copper Kiln, where a potter fires tiny ceramic boats. The Windglass cliff walk follows the Chalk Steps to a bird hide. The guide describes the trail as steep. The Windglass kayak tour starts at Elm Pier and follows the reed beds to Copper Inlet. The kite workshop at Windglass includes building a paper kite and flying it on the east beach.",
  "5": "Reedhaven • Wednesday, 14 May 2031\nReedhaven is the stop on Wednesday, 14 May 2031. There is a ceramics class, a tasting walk, a bicycle ride and a trolley excursion. The Reedhaven ceramics class covers tile painting. Its duration is unspecified. The Reedhaven tasting walk features local chocolate and roasted cocoa beans. The Reedhaven bicycle tour uses conventional bikes on the flat canal path past Indigo Lock and the old salt sheds. The trolley in Reedhaven takes about 80 minutes and stops at the glassworks.",
  "6": "Bellford • Thursday, 15 May 2031\nBellford is the stop on Thursday, 15 May 2031. Choose a minibus, a trolley or the hill tram. You can also explore on your own. The Bellford minibus tour visits the Moon Observatory. The Bellford trolley follows the Beacon Trail past the bell foundry. The guide gives no duration for this trolley. The Bellford hill tram climbs to the meteorite gallery. Organized tours in Bellford leave from the red ticket hall in the afternoon. Exact start times are omitted. The Bellford shuttle for independent exploration runs in the morning only. In the afternoon, visitors arrange their own transport.",
  "7": "Mistral Key • Friday, 16 May 2031\nMistral Key is the stop on Friday, 16 May 2031. Guests can join a dune walk, a cooking class or an electric bike tour. Guides on the Mistral Key dune walk explain how plants stabilize sand beside the tide pools. The Mistral Key class at the Pepper Hall teaches visitors how to fold dumplings. The Mistral Key e-bike tour covers 12 km between the ferry pier and a fig orchard.",
  "8": "Aster Isle • Saturday, 17 May 2031\nAster Isle is the stop on Saturday, 17 May 2031. The island tour visits Kitewatch Mill and Fernquay. A guide talks about the history of the island’s signal towers. The guide mentions signal towers on Aster Isle but names no particular historic building in Fernquay.",
  "9": "Sunspire • Sunday, 18 May 2031\nSunspire is the stop on Sunday, 18 May 2031. Choose the printworks, canal, arcade or sky garden excursion. The Sunspire printworks outing includes a type workshop. The Sunspire canal tour visits Opal Bridge and the floating bookshop. The Ribbon Market is on the Sunspire arcade tour. Opal Bridge is on a separate canal tour. The Sunspire sky garden visit includes the seed library. The evening event at Sunspire is a paper lantern parade.",
  "10": "At sea\nAt sea, passengers can join a drawing class or a poetry workshop. The ship bulletin lists session times.",
  "11": "Ship\nThe ship on this fictional voyage is called Paper Heron.",
  "12": "About this sample\nThese invented facilities illustrate the software. They do not describe an operating ship.",
  "13": "Ship bulletin and reception\nThe ship bulletin is posted near the lifts. It lists dining times and the activity timetable. Use the reception button on the cabin phone to reach Guest Services.",
  "14": "Care and laundry\nThe medical center is on Deck 2 by the forward stairs. The self-service laundry is on Deck 8. It has washing machines and a drying room.",
  "15": "Kestrel Bar and stage\nKestrel Bar and the puppet theater share Deck 4.",
  "16": "Ember Bar and reading room\nEmber Bar and the reading lounge are on Deck 5. The lounge has coffee, playing cards and a map library.",
  "17": "Spa\nThe spa is on Deck 9. The sauna and steam bath are included. Facials and massages cost extra. For a spa appointment, check in at reception 10 minutes early.",
  "18": "Fitness\nThe gym and the yoga studio are on Deck 3 beside the mural.",
  "19": "Pinnacle Bar and hot tubs\nPinnacle Bar stands by the hot tubs on Deck 10.",
  "20": "Cabins\nCabins have reading lamps, a writing desk and a folding luggage bench.",
  "21": "Wi-Fi\nWi-Fi in the library is included. The guide gives no password.",
  "22": "Language and payment\nThe ship bulletin is in English and French. The ship uses paper tokens for workshop supplies."
};

export const answers = {
  "EXACT_TIMES": {
    "id": 2,
    "quote": "Exact departure times appear on the cabin notice. The sample guide gives no exact times for individual tours."
  },
  "SALTWICK": {
    "id": 3,
    "quote": "Saltwick is the stop on Monday, 12 May 2031. The town offers a guided walk and a free sketching hour."
  },
  "SALTWICK_WALK": {
    "id": 3,
    "quote": "The Saltwick walk goes from the Wind Clock to the mural at Lantern Yard. A printmaker demonstrates woodcuts at the final stop."
  },
  "WINDGLASS": {
    "id": 4,
    "quote": "Windglass is the stop on Tuesday, 13 May 2031. Choose a studio walk, a cliff walk, a kayak outing or a kite workshop."
  },
  "WINDGLASS_WALK": {
    "id": 4,
    "quote": "The Windglass studio walk ends at the Copper Kiln, where a potter fires tiny ceramic boats."
  },
  "CLIFF": {
    "id": 4,
    "quote": "The Windglass cliff walk follows the Chalk Steps to a bird hide. The guide describes the trail as steep."
  },
  "KAYAK": {
    "id": 4,
    "quote": "The Windglass kayak tour starts at Elm Pier and follows the reed beds to Copper Inlet."
  },
  "KITES": {
    "id": 4,
    "quote": "The kite workshop at Windglass includes building a paper kite and flying it on the east beach."
  },
  "REEDHAVEN": {
    "id": 5,
    "quote": "Reedhaven is the stop on Wednesday, 14 May 2031. There is a ceramics class, a tasting walk, a bicycle ride and a trolley excursion."
  },
  "CERAMICS": {
    "id": 5,
    "quote": "The Reedhaven ceramics class covers tile painting. Its duration is unspecified."
  },
  "COCOA": {
    "id": 5,
    "quote": "The Reedhaven tasting walk features local chocolate and roasted cocoa beans."
  },
  "REEDHAVEN_BICYCLE": {
    "id": 5,
    "quote": "The Reedhaven bicycle tour uses conventional bikes on the flat canal path past Indigo Lock and the old salt sheds."
  },
  "REEDHAVEN_TROLLEY": {
    "id": 5,
    "quote": "The trolley in Reedhaven takes about 80 minutes and stops at the glassworks."
  },
  "BELLFORD": {
    "id": 6,
    "quote": "Bellford is the stop on Thursday, 15 May 2031. Choose a minibus, a trolley or the hill tram. You can also explore on your own."
  },
  "OBSERVATORY": {
    "id": 6,
    "quote": "The Bellford minibus tour visits the Moon Observatory."
  },
  "BELLFORD_TROLLEY": {
    "id": 6,
    "quote": "The Bellford trolley follows the Beacon Trail past the bell foundry. The guide gives no duration for this trolley."
  },
  "HILL_TRAM": {
    "id": 6,
    "quote": "The Bellford hill tram climbs to the meteorite gallery."
  },
  "BELLFORD_TOUR_TIMES": {
    "id": 6,
    "quote": "Organized tours in Bellford leave from the red ticket hall in the afternoon. Exact start times are omitted."
  },
  "BELLFORD_SHUTTLE": {
    "id": 6,
    "quote": "The Bellford shuttle for independent exploration runs in the morning only. In the afternoon, visitors arrange their own transport."
  },
  "MISTRAL_KEY": {
    "id": 7,
    "quote": "Mistral Key is the stop on Friday, 16 May 2031. Guests can join a dune walk, a cooking class or an electric bike tour."
  },
  "DUNE_TOUR": {
    "id": 7,
    "quote": "Guides on the Mistral Key dune walk explain how plants stabilize sand beside the tide pools."
  },
  "FOOD_HALL": {
    "id": 7,
    "quote": "The Mistral Key class at the Pepper Hall teaches visitors how to fold dumplings."
  },
  "E_BIKE": {
    "id": 7,
    "quote": "The Mistral Key e-bike tour covers 12 km between the ferry pier and a fig orchard."
  },
  "ASTER_ISLE": {
    "id": 8,
    "quote": "Aster Isle is the stop on Saturday, 17 May 2031. The island tour visits Kitewatch Mill and Fernquay. A guide talks about the history of the island’s signal towers."
  },
  "FERNQUAY": {
    "id": 8,
    "quote": "The guide mentions signal towers on Aster Isle but names no particular historic building in Fernquay."
  },
  "SUNSPIRE": {
    "id": 9,
    "quote": "Sunspire is the stop on Sunday, 18 May 2031. Choose the printworks, canal, arcade or sky garden excursion."
  },
  "PRINTWORKS": {
    "id": 9,
    "quote": "The Sunspire printworks outing includes a type workshop."
  },
  "CANAL_ROUTE": {
    "id": 9,
    "quote": "The Sunspire canal tour visits Opal Bridge and the floating bookshop."
  },
  "ARCADE_ROUTE": {
    "id": 9,
    "quote": "The Ribbon Market is on the Sunspire arcade tour. Opal Bridge is on a separate canal tour."
  },
  "SKY_GARDEN": {
    "id": 9,
    "quote": "The Sunspire sky garden visit includes the seed library."
  },
  "SUNSPIRE_EVENING": {
    "id": 9,
    "quote": "The evening event at Sunspire is a paper lantern parade."
  },
  "ONBOARD_ACTIVITIES": {
    "id": 10,
    "quote": "At sea, passengers can join a drawing class or a poetry workshop. The ship bulletin lists session times."
  },
  "SHIP": {
    "id": 11,
    "quote": "The ship on this fictional voyage is called Paper Heron."
  },
  "BULLETIN": {
    "id": 13,
    "quote": "The ship bulletin is posted near the lifts. It lists dining times and the activity timetable."
  },
  "GUEST_SERVICES": {
    "id": 13,
    "quote": "Use the reception button on the cabin phone to reach Guest Services."
  },
  "MEDICAL_CENTER": {
    "id": 14,
    "quote": "The medical center is on Deck 2 by the forward stairs."
  },
  "LAUNDRY": {
    "id": 14,
    "quote": "The self-service laundry is on Deck 8. It has washing machines and a drying room."
  },
  "DECK_FOUR": {
    "id": 15,
    "quote": "Kestrel Bar and the puppet theater share Deck 4."
  },
  "DECK_FIVE": {
    "id": 16,
    "quote": "Ember Bar and the reading lounge are on Deck 5. The lounge has coffee, playing cards and a map library."
  },
  "SPA": {
    "id": 17,
    "quote": "The spa is on Deck 9. The sauna and steam bath are included. Facials and massages cost extra."
  },
  "SPA_APPOINTMENT": {
    "id": 17,
    "quote": "For a spa appointment, check in at reception 10 minutes early."
  },
  "GYM": {
    "id": 18,
    "quote": "The gym and the yoga studio are on Deck 3 beside the mural."
  },
  "DECK_TEN": {
    "id": 19,
    "quote": "Pinnacle Bar stands by the hot tubs on Deck 10."
  },
  "SUITES": {
    "id": 20,
    "quote": "Cabins have reading lamps, a writing desk and a folding luggage bench."
  },
  "INTERNET": {
    "id": 21,
    "quote": "Wi-Fi in the library is included. The guide gives no password."
  },
  "LANGUAGE_CURRENCY": {
    "id": 22,
    "quote": "The ship bulletin is in English and French. The ship uses paper tokens for workshop supplies."
  }
};

export const portNames = {
  "SALTWICK": "saltwick",
  "WINDGLASS": "windglass",
  "REEDHAVEN": "reedhaven",
  "BELLFORD": "bellford",
  "MISTRAL_KEY": "mistral key",
  "ASTER_ISLE": "aster isle",
  "SUNSPIRE": "sunspire"
};

export const subjects = {
  "SALTWICK_WALK": "wind clock|lantern yard|woodcuts|saltwick walk",
  "WINDGLASS_WALK": "copper kiln|studio walk",
  "CLIFF": "cliff walk|chalk steps|bird hide",
  "KAYAK": "kayak|kayaking|kayaks|elm pier|copper inlet",
  "KITES": "kite|kites|kite workshop",
  "CERAMICS": "ceramics|tile painting",
  "COCOA": "chocolate|cocoa",
  "REEDHAVEN_BICYCLE": "indigo lock|old salt sheds|conventional bikes|conventional bicycles",
  "REEDHAVEN_TROLLEY": "glassworks",
  "OBSERVATORY": "moon observatory|observatory|minibus",
  "BELLFORD_TROLLEY": "beacon trail|bell foundry",
  "HILL_TRAM": "hill tram|meteorite gallery",
  "BELLFORD_SHUTTLE": "shuttle|shuttles",
  "DUNE_TOUR": "dune tour|dune walk|tide pools",
  "FOOD_HALL": "pepper hall|dumplings",
  "E_BIKE": "ebike|ebikes|electric bike|electric bikes|electric bicycle|electric bicycles",
  "FERNQUAY": "fernquay",
  "ASTER_ISLE": "kitewatch mill|island tour",
  "PRINTWORKS": "printworks|type workshop",
  "CANAL_ROUTE": "opal bridge|floating bookshop|canal tour",
  "ARCADE_ROUTE": "ribbon market|arcade tour",
  "SKY_GARDEN": "sky garden|seed library",
  "SUNSPIRE_EVENING": "lantern parade",
  "ONBOARD_ACTIVITIES": "drawing class|poetry workshop",
  "SHIP": "ship name|paper heron",
  "BULLETIN": "ship bulletin|timetable",
  "GUEST_SERVICES": "guest services|reception button",
  "MEDICAL_CENTER": "medical center|medical centre",
  "LAUNDRY": "laundry|laundromat|washing machines|drying room",
  "DECK_FOUR": "kestrel|puppet theater|puppet theatre|theater|theatre",
  "DECK_FIVE": "ember|reading lounge|map library",
  "SPA": "spa|facial|facials|sauna|steam bath|massage|massages",
  "GYM": "gym|fitness center|fitness centre|yoga",
  "DECK_TEN": "pinnacle|hot tubs|hot tub",
  "SUITES": "reading lamps|writing desk|luggage bench",
  "INTERNET": "internet|wifi",
  "LANGUAGE_CURRENCY": "currency|language|paper tokens"
};
