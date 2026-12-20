
const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ═══════════════════════════════════════════════════════════════════════
   NBE_CONFIG — every numeric target and threshold lives here.
   Each value cites its source. Values the team has not defined yet are
   marked TODO and shown as "provisional" in the About screen.
   Nothing here is presented as a NASA norm unless the comment cites one.
   ═══════════════════════════════════════════════════════════════════════ */
const NBE_CONFIG = {
  energy: {
    defaultKcal: 3035,      // NASA-STD-3001 Vol. 2 Rev. C, req. V2 7003: average of 12,698 kJ (3,035 kcal) per crewmember per day
    evaKcalPerHour: 200,    // NASA-STD-3001 Vol. 2 Rev. C, req. V2 7004: additional 837 kJ (200 kcal) per EVA hour
    // Individual target: Estimated Energy Requirement (EER), adults 19 y and older.
    // NASA JSC-67378 Rev. 1 (2020): EER = c − a × age[y] + PA × (m × mass[kg] + h × height[m]), separate equations by sex.
    // NASA-STD-3001 Vol. 2, V2 7003: use the EER equations (Table 7.1-1) with an activity factor for the mission; 3,035 kcal is the fallback.
    eer: {
      M: { c: 622, age: 9.53, mass: 15.9, height: 539.6 },  // JSC-67378 prints 622. TODO: definir com a nutricionista da equipe — the National Academies (2005) equation uses 662
      F: { c: 354, age: 6.91, mass: 9.36, height: 726 },    // JSC-67378 Rev. 1
    },
    activityFactor: 1.25,   // JSC-67378 Rev. 1: 1.25 with ISS-class exercise equipment (ARED); 1.11 for "low active" missions
    minAge: 19,             // the EER equations apply to adults 19 y and older
    okBand: [0.95, 1.10],   // TODO: definir com a nutricionista da equipe — intake/target ratio scored as 100
    penaltyPerUnit: 250,    // TODO: definir com a nutricionista da equipe — score points lost per 1.0 of ratio outside the band
  },
  fluid: {
    mlPerKg: 32,            // NASA JSC-67378 Rev. 1 (2020): 32 ml/kg body mass per day, from food and beverages
    minMaleMl: 2500,        // NASA JSC-67378 Rev. 1 (2020): no less than 2,500 ml/d for men
    minFemaleMl: 2100,      // NASA JSC-67378 Rev. 1 (2020): no less than 2,100 ml/d for women
  },
  vitaminD: {
    requirementIU: 1000,    // NASA JSC-67378 Rev. 1 (2020): 25 µg/d (1,000 IU/d) for men and women
    supplementIU: 800,      // ISS crews take 800 IU/d of vitamin D3 since 2006 (up from 400 IU): Smith et al., JBMR 2012 (doi:10.1002/jbmr.1647). JSC-67378 Rev. 1 sets 1,000 IU/d total intake
  },
  protein: {
    gPerKg: 1.2,            // TODO: definir com a nutricionista da equipe — JSC-67378 Rev. 1 range is 1.2–1.8 g/kg/d; 1.2 is a provisional floor
  },
  calcium: {
    mgPerDay: 1000,         // TODO: definir com a nutricionista da equipe — JSC-67378 Rev. 1 range is 1,000–1,200 mg/d; 1,000 is a provisional floor
  },
  exercise: {
    // NASA, Loehr et al., "Preflight and in-flight exercise conditioning for astronauts on the ISS" (NTRS 20110016265):
    // "In-flight countermeasure sessions are scheduled in 2.5 h blocks, six days a week", 1.5 h resistive + 1 h aerobic.
    // The check-in caps each stepper at these values: 100 % of the NASA schedule is the top of the scale.
    resistanceMin: 90,      // NASA NTRS 20110016265 — 1.5 h resistive training (ARED) per scheduled day
    aerobicMin: 60,         // NASA NTRS 20110016265 — 1 h aerobic exercise (treadmill or cycle) per scheduled day
    daysPerWeek: 6,         // NASA NTRS 20110016265 — six days a week: one rest day in any 7 is not scored
    resistanceShare: 0.6,   // TODO: definir com a nutricionista da equipe — share of the exercise score given to resistance work (90 of 150 min = 0.6)
  },
  sleep: {
    targetH: 8,             // NASA schedules 8.5 h for sleep on the ISS; crews averaged 6.1 h (Barger et al., Lancet Neurology 2014). 8 h of sleep inside that period
  },
  mind: {
    menuFatiguePenalty: 15, // TODO: definir com a nutricionista da equipe — mood score points removed when menu fatigue is reported
    appetiteNormal: 3,      // middle of the 1–5 appetite scale ("Normal") scores 100 %
    appetitePenaltyPerStep: 50, // TODO: definir com a nutricionista da equipe — linear penalty per step away from Normal, in both directions (2 or 4 → 50 %, 1 or 5 → 0 %)
  },
  fatigue: {
    // Samn-Perelli 7-point fatigue checklist (Samn & Perelli 1982, USAF School of Aerospace Medicine),
    // the self-report fatigue measure used by the NASA Ames Fatigue Countermeasures Laboratory (NTRS 20230009813).
    scaleMax: 7,
    fullScoreAt: 2,         // TODO: definir com a nutricionista da equipe — ratings 1–2 (fully alert, very lively) score 100 %, then linear down to 0 % at 7
  },
  readinessWeights: {       // TODO: definir com a nutricionista da equipe — equal weights by default
    energy: 1, protein: 1, bone: 1, hydration: 1, exercise: 1, sleep: 1, mood: 1, fatigue: 1,
  },
  radar: {
    bone: {
      nutrientLowRatio: 0.8,        // TODO: definir com a nutricionista da equipe — calcium or protein below 80 % of target counts as low
      resistanceMissedRatio: 0.5,   // TODO: definir com a nutricionista da equipe — under 50 % of the resistance target counts as missed
    },
    mass: {
      watchDeficit: 0.10,           // TODO: definir com a nutricionista da equipe — 7-day average energy deficit for Watch
      actDeficit: 0.20,             // TODO: definir com a nutricionista da equipe — 7-day average energy deficit for Act
    },
    hydration: {
      watchRatio: 0.90,             // TODO: definir com a nutricionista da equipe — fluid below 90 % of target for Watch
      actRatio: 0.75,               // TODO: definir com a nutricionista da equipe — fluid below 75 % of target for Act
    },
    mind: {
      lowMood: 2,                   // TODO: definir com a nutricionista da equipe — mood at or below this raises a flag
      appetiteDeviation: 1,         // TODO: definir com a nutricionista da equipe — appetite this many steps from Normal (either way) raises a flag
      highFatigue: 5,               // TODO: definir com a nutricionista da equipe — Samn-Perelli 5 "moderately tired" or worse raises a flag
      lowSleepH: 6,                 // Barger et al., Lancet Neurology 2014: ISS crews averaged 6.1 h, a chronic sleep deficit. Under 6 h raises a flag
      watchFlags: 1, actFlags: 2,   // TODO: definir com a nutricionista da equipe — number of flags for Watch / Act
    },
  },
  stores: {
    // Ship-wide food inventory (Food Stores). Stock = last inventory count + resupplies + audits − portions logged in check-ins.
    packedKgPerCrewDay: 2.36,    // NASA, Lynch & Goodliff 2023, "Logistics Rates and Assumptions for Future Human Spaceflight Missions Beyond LEO" (NTRS 20230013896): total packaged food, non-EVA day
    packedKgPerCrewDayEva: 2.91, // same source: total packaged food on an EVA day
    shelfLifeYearsIss: '1–3',    // NASA HRP, Douglas (NTRS 20170010125): ISS food keeps 1–3 years at room temperature; a Mars mission needs 5
    menuCycleDays: '7–9',        // same source: ISS standard menu cycle of 7–9 days, plus crew preference foods
    marginDays: 14,              // TODO: definir com a nutricionista da equipe — safety margin: an item must last this many days past the end of the mission
    nearExpiryDays: 14,          // TODO: definir com a nutricionista da equipe — "near expiry" warning window
    lowVarietyRatio: 0.6,        // TODO: definir com a nutricionista da equipe — under 60 % of menu items in stock + menu fatigue = combined Mind flag
    sampleMargin: 0.3,           // TODO: definir com a nutricionista da equipe — demo stock only: consumption rate × (days left + safety margin) × (1 + this)
    unusedItemPortions: 30,      // TODO: definir com a nutricionista da equipe — demo stock only: portions on board of items nobody logged yet
    defaultPacked: 10,           // TODO: definir com a nutricionista da equipe — portions in a personal bonus container when not stated
  },
  immune: {
    // Crucian et al. 2016, NASA JSC (Int J Gen Med 9:383): 46 ISS crew, 3.40 clinical events per flight-year;
    // skin rashes 1.12 and upper respiratory symptoms 0.97 per flight-year; 46% had a notable event.
    watchSymptoms: 1,       // TODO: definir com a nutricionista da equipe (e o flight surgeon) — symptoms today for Watch
    actSymptoms: 2,         // TODO: definir com a nutricionista da equipe — symptoms today for Act (fever alone is also Act)
    persistDays: 3,         // TODO: definir com a nutricionista da equipe — days with symptoms in the last 7 for Act
  },
  heart: {
    // Trend against the crew member's own resting heart rate. No universal threshold is implied.
    baselineMin: 3,         // TODO: definir com a nutricionista da equipe (e o flight surgeon) — earlier readings needed for a baseline
    watchDelta: 10,         // TODO: definir com o flight surgeon — bpm above the personal baseline for Watch
    actDelta: 20,           // TODO: definir com o flight surgeon — bpm above the personal baseline for Act
  },
  radiation: {
    issSixMonthMsv: [80, 160],   // NASA Facts FS-2002-10-080-JSC "Understanding Space Radiation": ISS six-month stay, solar max to solar min
    careerLimitMsv: 600,         // NASA-STD-3001 Vol. 1, V1 4030 (OCHMO radiation protection technical brief): career effective dose < 600 mSv
  },
  flightRef: {
    // NASA flight data shown as context next to the crew's own countermeasures (never as a prediction).
    bmdLossPerMonth: [1, 2],     // NASA, Spector et al., JSC-CN-19424 (NTRS 20090041838): BMD losses "~1 to 2 percent per month" at lumbar spine and hip
    hipTrabecularPerMonth: 2.3,  // same source: hip trabecular BMD, QCT study of 16 ISS astronauts
    massLossFirstMonth: [2, 5],  // NASA, Smith, Heer & Zwart, JSC-CN-32182 (NTRS 20140013313): "lose 2-5% of their body mass in the first month of flight"
  },
  readinessBands: { ok: 80, watch: 60 },   // TODO: definir com a nutricionista da equipe — score ≥ 80 OK, 60–79 Watch, < 60 Act (ring colour and chart bands)
  componentBands: { ok: 90, watch: 60 },   // TODO: definir com a nutricionista da equipe — component ≥ 90 % OK, 60–89 % Watch, < 60 % Act
  movingAverageDays: 7,     // Brief: 7-day moving average separates "a bad day" from "a trend"
  donki: {
    apiKey: 'DEMO_KEY',     // Replace DEMO_KEY with the team's own key from https://api.nasa.gov (DEMO_KEY is heavily rate-limited)
    lookbackDays: 14,
  },
};

/* Shown in About & Method. path → label, unit, source, todo */
const CONFIG_META = [
  ['energy.defaultKcal', 'Energy fallback when age, mass or height is missing', 'kcal/day', 'NASA-STD-3001 Vol. 2, V2 7003', false],
  ['energy.evaKcalPerHour', 'Energy added per EVA hour', 'kcal/h', 'NASA-STD-3001 Vol. 2, V2 7004', false],
  ['energy.activityFactor', 'Activity factor in the EER equation', '×', 'NASA JSC-67378 Rev. 1 (ISS-class exercise)', false],
  ['fluid.mlPerKg', 'Fluid', 'ml/kg/day', 'NASA JSC-67378 Rev. 1', false],
  ['fluid.minMaleMl', 'Fluid minimum, men', 'ml/day', 'NASA JSC-67378 Rev. 1', false],
  ['fluid.minFemaleMl', 'Fluid minimum, women', 'ml/day', 'NASA JSC-67378 Rev. 1', false],
  ['vitaminD.requirementIU', 'Vitamin D requirement', 'IU/day', 'NASA JSC-67378 Rev. 1', false],
  ['vitaminD.supplementIU', 'Vitamin D supplement dose logged', 'IU/day', 'ISS crew dose since 2006 (Smith et al., JBMR 2012)', false],
  ['protein.gPerKg', 'Protein', 'g/kg/day', 'Provisional · JSC-67378 range 1.2–1.8', true],
  ['calcium.mgPerDay', 'Calcium', 'mg/day', 'Provisional · JSC-67378 range 1,000–1,200', true],
  ['exercise.resistanceMin', 'Resistance training', 'min/day', 'NASA NTRS 20110016265 (ISS schedule)', false],
  ['exercise.aerobicMin', 'Aerobic training', 'min/day', 'NASA NTRS 20110016265 (ISS schedule)', false],
  ['exercise.daysPerWeek', 'Exercise days', 'days/week', 'NASA NTRS 20110016265 (ISS schedule)', false],
  ['sleep.targetH', 'Sleep', 'h/night', 'Inside NASA\'s 8.5 h ISS sleep period (Barger et al., 2014)', false],
  ['stores.packedKgPerCrewDay', 'Packaged food mass', 'kg/crew-day', 'NASA NTRS 20230013896 (Lynch & Goodliff 2023)', false],
  ['stores.marginDays', 'Food stores safety margin', 'days past mission end', 'Team to define', true],
  ['stores.nearExpiryDays', 'Near-expiry warning', 'days', 'Team to define', true],
];
const NBE_CONFIG_BASE = JSON.parse(JSON.stringify(NBE_CONFIG));
const cfgGet = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);
const cfgSet = (obj, path, v) => { const ks = path.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], obj)[last] = v; };

/* Onboard menu based on the NASA Artemis II crew menu (April 2026): the items NASA lists as most common,
   its desserts and beverages, and the five Canadian crew products flown as bonus food.
   Nutrients per portion come from USDA FoodData Central (SR Legacy and FNDDS) and, for Brazilian items, TACO (table below).
   TODO: definir com a nutricionista da equipe — replace with the Space Food Systems Laboratory nutrient data. */
const MENU = [
  // Breakfast
  { id: 'quiche', name: 'Vegetable quiche', cat: 'breakfast', kcal: 230, protein: 12, ca: 150 },
  { id: 'eggs', name: 'Scrambled eggs', cat: 'breakfast', kcal: 220, protein: 15, ca: 70 },
  { id: 'sausage', name: 'Breakfast sausage', cat: 'breakfast', kcal: 180, protein: 9, ca: 10 },
  { id: 'granola', name: 'Granola with blueberries', cat: 'breakfast', kcal: 240, protein: 6, ca: 30 },
  { id: 'oats', name: 'Oatmeal', cat: 'breakfast', kcal: 200, protein: 7, ca: 40 },
  { id: 'muffin', name: 'Muffin', cat: 'breakfast', kcal: 260, protein: 4, ca: 50 },
  { id: 'peaches', name: 'Peaches', cat: 'breakfast', kcal: 110, protein: 1, ca: 10 },
  // Mains
  { id: 'brisket', name: 'Barbecued beef brisket', cat: 'main', kcal: 270, protein: 26, ca: 15 },
  { id: 'mac', name: 'Macaroni & cheese', cat: 'main', kcal: 330, protein: 13, ca: 230 },
  // Sides and breads
  { id: 'tortilla', name: 'Tortilla', cat: 'side', kcal: 120, protein: 3, ca: 60 },
  { id: 'flatbread', name: 'Wheat flat bread', cat: 'side', kcal: 150, protein: 5, ca: 40 },
  { id: 'couscous', name: 'Couscous with nuts', cat: 'side', kcal: 240, protein: 7, ca: 30 },
  { id: 'beans', name: 'Spicy green beans', cat: 'side', kcal: 70, protein: 2, ca: 40 },
  { id: 'mango', name: 'Mango salad', cat: 'side', kcal: 120, protein: 1, ca: 15 },
  { id: 'squash', name: 'Butternut squash', cat: 'side', kcal: 90, protein: 2, ca: 60 },
  { id: 'cauliflower', name: 'Cauliflower', cat: 'side', kcal: 80, protein: 3, ca: 30 },
  { id: 'tropical', name: 'Tropical fruit salad', cat: 'side', kcal: 110, protein: 1, ca: 15 },
  // Snacks
  { id: 'almonds', name: 'Almonds', cat: 'snack', kcal: 170, protein: 6, ca: 75 },
  { id: 'cashews', name: 'Cashews', cat: 'snack', kcal: 160, protein: 5, ca: 10 },
  { id: 'candyalmonds', name: 'Candy-coated almonds', cat: 'snack', kcal: 190, protein: 4, ca: 50 },
  // Desserts
  { id: 'cookies', name: 'Cookies', cat: 'sweet', kcal: 200, protein: 2, ca: 10 },
  { id: 'chocolate', name: 'Chocolate', cat: 'sweet', kcal: 210, protein: 3, ca: 60 },
  { id: 'pudding', name: 'Pudding', cat: 'sweet', kcal: 200, protein: 3, ca: 100 },
  { id: 'cake', name: 'Cake', cat: 'sweet', kcal: 250, protein: 3, ca: 40 },
  // Beverages (Artemis II: two flavored beverages per astronaut per day, plus coffee)
  { id: 'bdchoc', name: 'Chocolate breakfast drink', cat: 'drink', kcal: 220, protein: 12, ca: 400 },
  { id: 'bdvan', name: 'Vanilla breakfast drink', cat: 'drink', kcal: 220, protein: 12, ca: 400 },
  { id: 'bdstraw', name: 'Strawberry breakfast drink', cat: 'drink', kcal: 220, protein: 12, ca: 400 },
  { id: 'cocoa', name: 'Cocoa', cat: 'drink', kcal: 110, protein: 2, ca: 80 },
  { id: 'smoothie', name: 'Mango-peach smoothie', cat: 'drink', kcal: 140, protein: 1, ca: 20 },
  { id: 'coffee', name: 'Coffee', cat: 'drink', kcal: 5, protein: 0, ca: 5 },
  { id: 'lemonade', name: 'Lemonade', cat: 'drink', kcal: 80, protein: 0, ca: 0 },
  { id: 'cider', name: 'Apple cider', cat: 'drink', kcal: 100, protein: 0, ca: 10 },
  // Bonus containers: crew-specific food. The first four are Canadian products flown on Artemis II.
  { id: 'salmonbites', name: 'Wild keta salmon bites', cat: 'main', kcal: 100, protein: 15, ca: 20, bonus: true, origin: 'Artemis II · Canadian crew product' },
  { id: 'superseed', name: 'Strawberry lavender superseed cereal', cat: 'breakfast', kcal: 220, protein: 7, ca: 60, bonus: true, origin: 'Artemis II · Canadian crew product' },
  { id: 'maplecookies', name: 'Maple cream cookies', cat: 'sweet', kcal: 160, protein: 2, ca: 10, bonus: true, origin: 'Artemis II · Canadian crew product' },
  { id: 'maplesyrup', name: 'Maple syrup', cat: 'snack', kcal: 50, protein: 0, ca: 20, bonus: true, origin: 'Artemis II · Canadian crew product' },
  { id: 'feijoada', name: 'Feijoada', cat: 'main', kcal: 320, protein: 18, ca: 60, bonus: true, origin: 'Example crew preference' },
  { id: 'paoqueijo', name: 'Cheese bread (pão de queijo)', cat: 'snack', kcal: 210, protein: 6, ca: 120, bonus: true, origin: 'Example crew preference' },
];
/* Nutrients per portion from USDA FoodData Central (SR Legacy, April 2026 release): [FDC ID, USDA household portion, grams, kcal/100 g, protein g/100 g, calcium mg/100 g].
   Portion = one USDA household measure (or a stated weight); the crew logs more than one when they eat more. Items a crew member adds keep the values they enter.
   TODO: definir com a nutricionista da equipe — swap in NASA Space Food Systems Laboratory values for the flight items when available. */
const USDA = {
  eggs: [172187, '1 large', 61, 149, 9.99, 66],            // Egg, whole, cooked, scrambled
  sausage: [173876, '2 patties', 74, 392, 13.5, 16],       // Pork sausage, link/patty, fully cooked (1 patty = 37 g)
  granola: [171646, '1 oz', 28.35, 489, 13.7, 76],         // Cereals ready-to-eat, granola, homemade
  oats: [173905, '3/4 cup', 175, 71, 2.54, 9],             // Cereals, oats, regular and quick, cooked with water
  muffin: [172765, '1 small', 66, 375, 4.49, 44],          // Muffins, blueberry, commercially prepared
  peaches: [169111, '1 half with liquid', 98, 54, 0.45, 3],// Peaches, canned, light syrup pack
  brisket: [170611, '3 oz', 85, 291, 26.8, 7],             // Beef, brisket, whole, lean and fat, braised
  mac: [169770, '1 cup', 189, 164, 6.68, 85],              // Macaroni and cheese, box mix with cheese sauce, prepared
  tortilla: [167535, '1 tortilla', 49, 297, 8.01, 163],    // Tortillas, ready-to-bake or -fry, flour, shelf stable
  flatbread: [174916, '1 large pita', 64, 262, 9.8, 15],   // Bread, pita, whole-wheat
  couscous: [169700, '1 cup', 157, 112, 3.79, 8],          // Couscous, cooked
  beans: [169321, '1 cup', 125, 35, 1.89, 44],             // Beans, snap, green, cooked, boiled, drained
  mango: [169910, '1 cup pieces', 165, 60, 0.82, 11],      // Mangos, raw
  squash: [170130, '1 cup cubes', 205, 40, 0.9, 41],       // Squash, winter, butternut, baked
  cauliflower: [170397, '1/2 cup', 62, 23, 1.84, 16],      // Cauliflower, cooked, boiled, drained
  tropical: [167764, '1 cup', 257, 86, 0.41, 13],          // Fruit salad, tropical, canned, heavy syrup
  almonds: [170567, '1 oz', 28.35, 579, 21.1, 269],        // Nuts, almonds
  cashews: [169421, '1 oz', 28.35, 574, 15.3, 45],         // Nuts, cashew nuts, dry roasted
  candyalmonds: [168108, '1/4 cup', 42, 522, 7.53, 155],   // Candies, almond chocolate candies (candy-coated)
  cookies: [174971, '1 cookie', 28.35, 464, 5.35, 35],     // Cookies, sugar, commercially prepared
  chocolate: [167587, '1 bar', 44, 535, 7.65, 189],        // Candies, milk chocolate
  pudding: [169608, '100 g', 100, 130, 1.45, 49],          // Puddings, vanilla, ready-to-eat
  cake: [174945, '1 serving', 67, 391, 2.99, 62],          // Cake, yellow, with vanilla frosting
  bdchoc: [169073, '1 envelope', 37, 353, 19.9, 285],      // Beverage, instant breakfast powder, chocolate
  bdvan: [169073, '1 envelope', 37, 353, 19.9, 285, 'chocolate powder values used for this flavor'],
  bdstraw: [169073, '1 envelope', 37, 353, 19.9, 285, 'chocolate powder values used for this flavor'],
  cocoa: [174123, '6 fl oz', 206, 55, 0.92, 21],           // Beverages, cocoa mix, prepared with water
  coffee: [171890, '1 cup', 237, 1, 0.12, 2],              // Beverages, coffee, brewed
  lemonade: [174859, '1 cup', 264, 14, 0, 4],              // Lemonade, powder, prepared with water
  cider: [167771, '1 cup', 248, 46, 0.1, 8],               // Apple juice, canned or bottled, unsweetened
  salmonbites: [175135, '3 oz', 85, 141, 21.4, 249],       // Fish, salmon, chum (keta), canned, with bone
  maplesyrup: [169661, '1 tbsp', 20, 260, 0.04, 102],      // Syrups, maple
  // Items with no exact SR Legacy match: a USDA FNDDS survey food, the closest SR Legacy food, or TACO for Brazilian items.
  // Items without an exact USDA or TACO record (broccoli au gratin, cobbler, shrimp curry) were taken off the menu.
  quiche: [786034, '1 piece (1/8 of 9" pie)', 143, 295.8, 10.49, 247, 'spinach quiche, meatless (FNDDS)'],
  smoothie: [167795, '8 fl oz', 240, 63, 0.42, 8, 'mango fruit-juice smoothie, closest USDA match'],
  superseed: [171646, '1 oz', 28.35, 489, 13.7, 76, 'granola values, closest USDA match'],
  maplecookies: [172737, '1 oz', 28.35, 483, 4.5, 27, 'vanilla sandwich creme cookie, closest USDA match'],
  feijoada: [2707366, '200 g', 200, 177, 10.6, 24, 'black beans with meat (FNDDS)'],
  paoqueijo: [null, '50 g', 50, 363, 5.1, 102, '', { label: 'TACO (NEPA/UNICAMP) item 124', desc: 'Pão de queijo, assado', url: 'https://www.nescon.medicina.ufmg.br/biblioteca/imagem/1549.pdf' }],
};
MENU.forEach(m => {
  const u = USDA[m.id];
  if (!u) { m.src = null; return; }
  const [fdc, portion, g, kcal, p, ca, note, ref] = u, f = g / 100;
  m.kcal = Math.round(kcal * f); m.protein = Math.round(p * f * 10) / 10; m.ca = Math.round(ca * f);
  m.src = { fdc, portion, g, note: note || '', ref: ref || null };
});
// Label and link for a menu item's nutrient source (USDA FDC record, an FNDDS search, or TACO).
const srcLabel = s => s.ref ? `${s.ref.label}: ${s.ref.desc}` : `USDA FDC ${s.fdc}`;
const srcUrl = s => s.ref ? s.ref.url : `https://fdc.nal.usda.gov/food-details/${s.fdc}/nutrients`;
const MENU_BY_ID = Object.fromEntries(MENU.map(m => [m.id, m]));
/* Items from the earlier sample menu: kept only so check-ins saved before the Artemis II menu still add up. Not shown. */
[
  { id: 'milk', name: 'Instant milk, fortified', kcal: 160, protein: 9, ca: 300 }, { id: 'yogurt', name: 'Freeze-dried yogurt', kcal: 140, protein: 7, ca: 220 },
  { id: 'fajita', name: 'Chicken fajita filling', kcal: 210, protein: 22, ca: 30 }, { id: 'tuna', name: 'Tuna salad spread', kcal: 180, protein: 15, ca: 25 },
  { id: 'shrimp', name: 'Shrimp cocktail', kcal: 120, protein: 14, ca: 50 }, { id: 'salmon', name: 'Salmon fillet', kcal: 240, protein: 23, ca: 20 },
  { id: 'rice', name: 'Rice pilaf', kcal: 210, protein: 4, ca: 20 }, { id: 'cheese', name: 'Cheddar cheese spread', kcal: 100, protein: 5, ca: 170 },
  { id: 'apricots', name: 'Dried apricots', kcal: 110, protein: 1, ca: 20 },
  // Taken off the Artemis II menu in this build: no exact USDA or TACO record.
  { id: 'broccoli', name: 'Broccoli au gratin', kcal: 150, protein: 6, ca: 140 }, { id: 'cobbler', name: 'Cobbler', kcal: 230, protein: 2, ca: 20 },
  { id: 'shrimpcurry', name: 'Shrimp curry', kcal: 250, protein: 15, ca: 80 },
].forEach(m => { if (!MENU_BY_ID[m.id]) MENU_BY_ID[m.id] = { ...m, cat: 'legacy', legacy: true }; });
// Daily body check: symptoms tied to the immune changes NASA sees in flight, and cardiovascular warning signs.
const SYMPTOMS = [['rash', 'Skin rash or itching'], ['resp', 'Runny nose or sore throat'], ['coldsore', 'Cold sore'], ['fever', 'Fever or chills'], ['gi', 'Nausea or upset stomach']];
const CARDIO_FLAGS = [['chest', 'Chest pain or pressure'], ['palp', 'Racing or irregular heartbeat'], ['faint', 'Fainting or near-fainting'], ['breath', 'Short of breath at rest']];
const MENU_CATS = [['all', 'All'], ['fav', 'Favorites'], ['breakfast', 'Breakfast'], ['main', 'Mains'], ['side', 'Sides'], ['snack', 'Snacks'], ['sweet', 'Desserts'], ['drink', 'Drinks']];

/* Cached DONKI sample, used only when the live API is unreachable (same shape as the FLR and SEP endpoints). */
const DONKI_FALLBACK = {
  FLR: [
    { flrID: 'SAMPLE-FLR-001', beginTime: '2026-01-05T09:12Z', peakTime: '2026-01-05T09:31Z', endTime: '2026-01-05T09:48Z', classType: 'M2.1', sourceLocation: 'S14E22' },
    { flrID: 'SAMPLE-FLR-002', beginTime: '2026-01-09T17:40Z', peakTime: '2026-01-09T18:02Z', endTime: '2026-01-09T18:25Z', classType: 'X1.3', sourceLocation: 'N09W10' },
  ],
  SEP: [
    { sepID: 'SAMPLE-SEP-001', eventTime: '2026-01-10T02:15Z', instruments: [{ displayName: 'GOES-P: SEISS >10 MeV' }] },
  ],
};

/* Food icons (point 4): simple line icons per item, ISS FIT lesson that icon-based screens speed up logging. */
const FOOD_ICON = {
  quiche: '<path d="M3 17L19 7l2 3v7z"/><path d="M3 17v2h18v-2"/><path d="M8 15.5h.01M13 13h.01M16.5 14.5h.01" stroke-width="2.6"/>',
  eggs: '<path d="M12 3c-3.5 0-6 5-6 9a6 6 0 0 0 12 0c0-4-2.5-9-6-9z"/><circle cx="12" cy="14" r="2.5"/>',
  sausage: '<path d="M6 17c-2-2-1-5 1-6l7-6c2-1.5 5 1 3.5 3.5L11 16c-1.5 2-3.5 2.5-5 1z"/><path d="M5 18l-2 2M18 5l2-2"/>',
  granola: '<path d="M3 12h18a9 7 0 0 1-18 0z"/><circle cx="8" cy="9" r="1.5"/><circle cx="12" cy="8" r="1.5"/><circle cx="16" cy="9" r="1.5"/>',
  oats: '<path d="M3 11h18a9 7 0 0 1-18 0z"/><path d="M9 7c0-1 1-1.5 1-2.5M14 7c0-1 1-1.5 1-2.5"/>',
  muffin: '<path d="M6 13h12l-1.5 7h-9z"/><path d="M5 13a7 6 0 0 1 14 0z"/><path d="M10 16v3M14 16v3"/>',
  peaches: '<circle cx="12" cy="13" r="7"/><path d="M12 6c-1 3-1 11 0 14"/><path d="M12 6c1-2 3-3 5-3-1 2-3 3-5 3z"/>',
  brisket: '<path d="M5 9c2-4 9-5 13-2 3 2 2 8-2 10-4 2-11 1-12-3-.5-2 .2-3.6 1-5z"/><circle cx="15" cy="11" r="1.8"/>',
  mac: '<path d="M3 11h18a9 7 0 0 1-18 0z"/><path d="M7 9c0-1.5 2-1.5 2 0M11 8c0-1.5 2-1.5 2 0M15 9c0-1.5 2-1.5 2 0"/>',
  tortilla: '<path d="M4 16a8 8 0 0 1 16 0z"/><path d="M8 13h.01M12 11h.01M16 13h.01" stroke-width="2.4"/>',
  flatbread: '<rect x="3" y="7" width="18" height="10" rx="5"/><path d="M7 10l2 2M12 10l2 2M16 11l1 1"/>',
  couscous: '<path d="M3 12h18a9 7 0 0 1-18 0z"/><path d="M7 10h.01M10 9h.01M13 10h.01M16 9h.01M9 11h.01M15 11h.01" stroke-width="2.4"/>',
  broccoli: '<circle cx="9" cy="9" r="3"/><circle cx="15" cy="9" r="3"/><circle cx="12" cy="6" r="3"/><path d="M12 11v9M12 15l-3-2M12 15l3-2"/>',
  beans: '<path d="M5 19C9 15 15 9 19 5"/><path d="M5 19c1-4 4-8 8-10M19 5c-4 1-8 4-10 8"/><path d="M15 6.5l1 1M12 9l1 1M9 12l1 1"/>',
  mango: '<path d="M7 5c5-3 13 2 12 9-1 6-9 8-13 4-3-3-3-10 1-13z"/><path d="M11 4c1-1 3-1 4 0"/>',
  squash: '<path d="M12 3v3"/><path d="M9 6h6v4c3 1 4 4 4 6a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5c0-2 1-5 4-6z"/>',
  cauliflower: '<circle cx="8" cy="10" r="3"/><circle cx="16" cy="10" r="3"/><circle cx="12" cy="8" r="3.5"/><path d="M5 13c2 6 12 6 14 0"/>',
  tropical: '<path d="M12 9c-3 0-5 3-5 6.5S9 21 12 21s5-2 5-5.5S15 9 12 9z"/><path d="M12 9V3M12 6l-3-3M12 6l3-3M9 14l6 4M15 14l-6 4"/>',
  almonds: '<path d="M12 3c4 4 5 9 3 14-1 2-5 2-6 0-2-5-1-10 3-14z"/><path d="M12 7v8"/>',
  cashews: '<path d="M7 6c-3 3-3 9 1 12 3 2 7 1 8-2-2 0-4-1-5-3-1-3 0-6 2-7-2-1-4-1-6 0z"/>',
  candyalmonds: '<path d="M11 4c4 4 5 9 3 14-1 2-5 2-6 0-2-5-1-10 3-14z"/><path d="M18 4v4M16 6h4"/>',
  cookies: '<circle cx="12" cy="12" r="8"/><path d="M9 9h.01M14 8h.01M15 13h.01M10 14h.01M12 11h.01" stroke-width="2.6"/>',
  chocolate: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 9h14M5 15h14M12 3v18"/>',
  cobbler: '<path d="M3 11h18v3a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z"/><path d="M6 11c1-2 3-2 4 0 1-2 3-2 4 0 1-2 3-2 4 0"/>',
  pudding: '<path d="M6 10h12l-1.5 10h-9z"/><path d="M5 10c2-4 12-4 14 0"/><path d="M12 6V4"/>',
  cake: '<path d="M4 20h16v-8H4z"/><path d="M4 15c2 1.5 4 1.5 5 0 1.5 1.5 4.5 1.5 6 0 1 1.5 3 1.5 5 0"/><path d="M12 12V8M12 5.5v.5"/>',
  bdchoc: '<path d="M7 7h10l-1 14H8z"/><path d="M12 7V3h3"/><path d="M7.5 12h9"/>',
  bdvan: '<path d="M7 7h10l-1 14H8z"/><path d="M12 7V3h3"/><path d="M7.5 12h9"/>',
  bdstraw: '<path d="M7 7h10l-1 14H8z"/><path d="M12 7V3h3"/><path d="M7.5 12h9"/>',
  cocoa: '<path d="M5 9h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M9 6c0-1 1-1.5 1-2.5M13 6c0-1 1-1.5 1-2.5"/>',
  smoothie: '<path d="M6 8h12l-1.5 13h-9z"/><path d="M13 8l2-5h3"/><path d="M6.5 12h11"/>',
  coffee: '<path d="M5 8h12v5a6 6 0 0 1-12 0z"/><path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M3 21h16"/>',
  lemonade: '<path d="M6 5h11l-1.5 16h-8z"/><path d="M6.5 10h10"/><circle cx="17.5" cy="5.5" r="2.5"/>',
  cider: '<path d="M12 7c-2-2-7-1.5-7 4 0 5 3 9 5 9 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-4 5-9 0-5.5-5-6-7-4z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
  salmonbites: '<path d="M3 12c3-4 8-5 12-3l4-3v12l-4-3c-4 2-9 1-12-3z"/><path d="M7 11h.01" stroke-width="2.6"/>',
  shrimpcurry: '<path d="M3 12h18a9 7 0 0 1-18 0z"/><path d="M15 10c-1-3-7-3-7 0"/><path d="M15 10l2-2M15 10l2.5.5"/>',
  superseed: '<path d="M3 12h18a9 7 0 0 1-18 0z"/><path d="M12 9V5M10 6.5l2-1.5 2 1.5"/><path d="M7 10h.01M17 10h.01" stroke-width="2.4"/>',
  maplecookies: '<circle cx="12" cy="12" r="8"/><path d="M12 7l1 2.5 2-1-.5 2.5 2 .5-2.5 2 .5 1.5h-5l.5-1.5-2.5-2 2-.5-.5-2.5 2 1z"/>',
  maplesyrup: '<path d="M10 3h4v3l2 3v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3z"/><path d="M12 11.5l.7 1.6 1.3-.6-.4 1.6 1.1.4-1.7 1.3h-2l-1.7-1.3 1.1-.4-.4-1.6 1.3.6z"/>',
  feijoada: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M2 10h20M9 6c0-1 1-1.5 1-2.5M14 6c0-1 1-1.5 1-2.5"/>',
  paoqueijo: '<circle cx="9" cy="13" r="5"/><circle cx="16" cy="12" r="4"/>',
  _bonus: '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M4 11h16M9 4h6v3"/>',
};
const foodIcon = m => `<span class="fi" data-cat="${m.bonus ? 'bonus' : m.cat}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${FOOD_ICON[m.id] || FOOD_ICON._bonus}</svg></span>`;

/* Race and ethnicity (self-identified, optional). Categories follow the U.S. OMB SPD 15 (2024 revision),
   the federal standard for research data. Not used by any target or rule. */
const RACE_OPTIONS = [
  ['aian', 'American Indian or Alaska Native'], ['asian', 'Asian'], ['black', 'Black or African American'],
  ['hispanic', 'Hispanic or Latino'], ['mena', 'Middle Eastern or North African'],
  ['nhpi', 'Native Hawaiian or Pacific Islander'], ['white', 'White'], ['none', 'Prefer not to say'],
];

/* ═══════════ Local store (browser only) with 14-day sample history ═══════════ */
const STORE_KEY = 'nbe.demo.v1';
const SIM_MINUTE_MS = 1000;   // demo clock for Earth↔crew messages: 1 real second = 1 simulated minute
let S = null;

function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* Individual energy target: NASA EER equation by sex (JSC-67378), unless the crew set it manually. */
function eerKcal(p, C = NBE_CONFIG) {
  const E = C.energy, k = E.eer[p.sex === 'F' ? 'F' : 'M'], age = +p.age, kg = +p.weight, m = +p.height / 100;
  if (!(age >= E.minAge && age < 100 && kg > 30 && m > 1.2)) return null;
  return Math.round(k.c - k.age * age + E.activityFactor * (k.mass * kg + k.height * m));
}
function baseEnergy(p, C = NBE_CONFIG) {
  if (p.energyMode === 'manual' && +p.energyKcal > 0) return { kcal: +p.energyKcal, source: 'manual' };
  const eer = eerKcal(p, C);
  return eer ? { kcal: eer, source: 'eer' } : { kcal: C.energy.defaultKcal, source: 'default' };
}
function seedState(o = {}) {
  const rnd = mulberry32(o.seed ?? 42);
  const profile = { crew_id: 'crew-' + Math.floor(rnd() * 0xffff).toString(16).padStart(4, '0'), name: 'Dr. Alex Vance', sex: 'M', race: [], weight: 78, height: 182, age: 38, missionTotal: 180, missionDay: 42, energyMode: 'auto', energyKcal: '', ...(o.profile || {}) };
  const st = { v: 1, profile, logs: {}, cfgOverrides: {}, messages: [], favorites: o.favorites || ['eggs', 'bdchoc', 'brisket', 'tortilla', 'coffee'], bonusItems: [] };
  const energyF = [1.00, .97, .95, 1.02, .93, .96, .99, .94, .92, .95, .97, .93, .94, .96];
  const fluidF  = [1.00, .95, 1.02, .90, .97, .88, .93, 1.00, .92, .96, .86, .94, .92, .95];
  const sleep   = [7.5, 7, 6.5, 7, 8, 6.5, 7, 7.5, 6.5, 7, 6.5, 7, 6.5, 6];
  const mood    = [4, 4, 4, 4, 4, 4, 4, 4, 3, 4, 3, 3, 3, 3];
  const appetite= [3, 3, 3, 4, 3, 3, 3, 3, 3, 3, 2, 3, 3, 2];
  const fatigue = [2, 2, 3, 2, 2, 3, 2, 2, 4, 3, 3, 3, 4, 4];   // Samn-Perelli 1–7
  const rhr0 = o.rhr || 58, rhrD = [0, 1, -1, 0, 2, 1, 0, 3, 2, 1, 3, 2, 4, 5];   // resting heart rate, bpm
  const sympt = o.symptoms || { 38: ['resp'], 39: ['resp'] };
  const fluidTarget = Math.max(NBE_CONFIG_BASE.fluid.mlPerKg * profile.weight, profile.sex === 'F' ? NBE_CONFIG_BASE.fluid.minFemaleMl : NBE_CONFIG_BASE.fluid.minMaleMl);
  for (let i = 0; i < 14; i++) {
    const day = 28 + i, eva = day === 36 ? 6.5 : 0;
    const target = baseEnergy(profile, NBE_CONFIG_BASE).kcal + NBE_CONFIG_BASE.energy.evaKcalPerHour * eva;
    const items = {}, add = id => items[id] = (items[id] || 0) + 1;
    let kcal = 0; const take = id => { add(id); kcal += MENU_BY_ID[id].kcal; };
    take(rnd() < .5 ? 'eggs' : 'quiche'); take(['bdchoc', 'bdvan', 'bdstraw'][Math.floor(rnd() * 3)]); take('coffee'); take(['beans', 'mac', 'brisket'][Math.floor(rnd() * 3)]); take('tortilla');
    const pool = MENU.filter(m => !m.bonus).map(m => m.id);
    let guard = 0;
    while (kcal < target * energyF[i] - 120 && guard++ < 40) take(pool[Math.floor(rnd() * pool.length)]);
    st.logs[day] = {
      mission_day: day, items, fluid_ml: Math.round(fluidTarget * fluidF[i] / 250) * 250, vitd: day !== 35,
      rest_day: day === 30 || day === 37,   // one scheduled rest day a week (NASA: exercise 6 days a week)
      resistance_min: (day === 30 || day === 37 || day === 33) ? 0 : day === 39 ? 45 : 90, aerobic_min: (day === 30 || day === 37 || day === 36) ? 0 : day === 40 ? 45 : 60, eva_h: eva,
      sleep_h: sleep[i], mood: mood[i], appetite: appetite[i], fatigue: fatigue[i], menu_fatigue: day >= 39,
      rhr: rhr0 + rhrD[i], symptoms: sympt[day] || [], cardio: [], done: [],
    };
  }
  return st;
}
/* ── Crew roster: several crew profiles, each with its own logs, favorites, bonus items and messages ── */
const ROSTER_KEY = 'nbe.crew.v2';
let ALL = null;
const SAMPLE_CREW_2 = { seed: 7, rhr: 63, symptoms: { 40: ['rash'], 41: ['rash'] }, profile: { name: 'Cmdr. Maya Reyes', sex: 'F', age: 41, weight: 61, height: 166 }, favorites: ['quiche', 'bdvan', 'mango', 'almonds', 'salmonbites'] };
function seedRoster() {
  const a = seedState({ profile: { slot: 1, pin: '111' } }), b = seedState({ ...SAMPLE_CREW_2, profile: { ...SAMPLE_CREW_2.profile, slot: 2, pin: '222' } });
  return { v: 2, rev: DATA_REV, activeId: a.profile.crew_id, crews: { [a.profile.crew_id]: a, [b.profile.crew_id]: b } };
}
function loadState() {
  try {
    const raw = localStorage.getItem(ROSTER_KEY);
    if (raw) { const r = JSON.parse(raw); if (r && r.v === 2 && r.crews && Object.keys(r.crews).length) { ALL = r; } }
    if (!ALL) {   // migrate a single-profile save from earlier versions and add the second sample crew member
      const old = localStorage.getItem(STORE_KEY), s = old && JSON.parse(old);
      if (s && s.profile && s.logs) { const b = seedState(SAMPLE_CREW_2); ALL = { v: 2, activeId: s.profile.crew_id, crews: { [s.profile.crew_id]: s, [b.profile.crew_id]: b } }; }
    }
  } catch (e) { ALL = null; }
  if (!ALL) ALL = seedRoster();
  ensureSlots();     // rosters saved before PINs get slots 1…n and the matching demo PINs
  migrateRoster();
  ensureStores();    // ship-wide food inventory (seeded from the logged consumption the first time)
  return ALL.crews[ALL.activeId] || crewList()[0];
}
function saveState() {
  if (!ALL) ALL = { v: 2, activeId: S.profile.crew_id, crews: {} };
  ALL.crews[S.profile.crew_id] = S; ALL.activeId = S.profile.crew_id;
  persistRoster();
}
// Data revision 3 (NASA exercise schedule, appetite curve, fatigue rating): the two sample crew members get
// their demo history regenerated so it matches the new targets. Days outside the sample range are kept.
const DATA_REV = 5;   // 4: resting heart rate and body check · 5: menu items without an exact nutrient record removed
function migrateRoster() {
  if ((ALL.rev || 0) >= DATA_REV) return;
  [{}, SAMPLE_CREW_2].forEach(o => {
    const fresh = seedState(o), st = ALL.crews[fresh.profile.crew_id]; if (!st) return;
    const shift = (+st.profile.missionDay || 42) - fresh.profile.missionDay;
    Object.values(fresh.logs).forEach(l => { const d = l.mission_day + shift; if (d >= 1) st.logs[d] = { ...l, mission_day: d }; });
  });
  // Demo stores built for the old menu are rebuilt, unless the crew has logged its own resupply or audit.
  if ((ALL.rev || 0) < 5 && ALL.stores && (ALL.stores.events || []).every(ev => ev.id === 'ev-demo-1')) delete ALL.stores;
  ALL.rev = DATA_REV;
}
function persistRoster() { if (typeof bumpStores === 'function') bumpStores(); try { localStorage.setItem(ROSTER_KEY, JSON.stringify(ALL, (k, v) => k === '_blank' ? undefined : v)); } catch (e) {} }
/* Roster slots and PINs. Six seats, each with a demo PIN that repeats the slot number (slot 1 → 111 … slot 6 → 666).
   Demo lock only: PINs live in this device's localStorage in plain text. It keeps scores private between crew members; it is not security. */
const MAX_CREW = 6;
const defaultPin = slot => String(slot).repeat(3);
const PIN_LEN = 3, PIN_RE = /^\d{3}$/;   // crew PINs are exactly 3 digits
// Seat 7: Ground Control, the master profile. Not a crew member (no check-ins); it sees every crew member's data.
// Prototype: it opens without a PIN.
const GROUND_ID = 'ground', GROUND_SEAT = 7;
function ensureSlots() {
  delete ALL.ground;   // earlier builds kept a Ground PIN here
  const all = Object.values(ALL.crews), used = new Set();
  all.forEach(st => { const s = +st.profile.slot; if (s >= 1 && !used.has(s)) used.add(s); else st.profile.slot = 0; });
  all.forEach(st => { if (!st.profile.slot) { let s = 1; while (used.has(s)) s++; st.profile.slot = s; used.add(s); } });
  all.forEach(st => { if (!PIN_RE.test(String(st.profile.pin || ''))) st.profile.pin = defaultPin(st.profile.slot); });
}
const crewList = () => Object.values(ALL.crews).sort((a, b) => (a.profile.slot || 99) - (b.profile.slot || 99));
const freeSlot = () => { const used = new Set(crewList().map(st => +st.profile.slot)); for (let s = 1; s <= MAX_CREW; s++) if (!used.has(s)) return s; return 0; };
const pinOf = id => ALL.crews[id] && ALL.crews[id].profile.pin;
const checkPin = (id, pin) => { const want = pinOf(id); return !!want && String(want) === String(pin); };
function newCrewId() { let id; do { id = 'crew-' + Math.floor(Math.random() * 0xffff).toString(16).padStart(4, '0'); } while (ALL.crews[id]); return id; }
function createCrew() {
  const slot = freeSlot(); if (!slot) return null;   // roster is full
  const id = newCrewId();
  ALL.crews[id] = { v: 1, profile: { crew_id: id, slot, pin: defaultPin(slot), name: 'New crew member', sex: 'F', race: [], age: '', weight: 70, height: 172, missionTotal: S.profile.missionTotal, missionDay: S.profile.missionDay, energyMode: 'auto', energyKcal: '' },
    logs: {}, cfgOverrides: {}, messages: [], favorites: [], bonusItems: [] };
  return id;
}
// Run fn as if crew st were active (used to compute scores and records for the whole roster).
function withCrew(st, fn) {
  const prev = S; S = st; ensureExtras(); applyConfig();
  try { return fn(); } finally { S = prev; ensureExtras(); applyConfig(); }
}
function resetRoster() { try { localStorage.removeItem(ROSTER_KEY); localStorage.removeItem(STORE_KEY); } catch (e) {} ALL = seedRoster(); ensureStores(); return ALL.crews[ALL.activeId]; }
function applyConfig() {
  const base = JSON.parse(JSON.stringify(NBE_CONFIG_BASE));
  Object.keys(NBE_CONFIG).forEach(k => NBE_CONFIG[k] = base[k]);
  Object.entries(S.cfgOverrides || {}).forEach(([p, v]) => cfgSet(NBE_CONFIG, p, v));
}

/* ═══════════ Dates ═══════════ */
const pad = n => String(n).padStart(2, '0');
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function dateOf(day) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (S.profile.missionDay - day)); return isoDate(d); }
const todayDay = () => S.profile.missionDay;
const loggedDays = () => Object.keys(S.logs).map(Number).filter(d => d >= 1 && d <= todayDay()).sort((a, b) => a - b);
const blankLog = day => ({ mission_day: day, items: {}, fluid_ml: 0, vitd: false, rest_day: false, resistance_min: 0, aerobic_min: 0, eva_h: 0, sleep_h: 7, mood: 3, appetite: 3, fatigue: null, menu_fatigue: false, rhr: null, symptoms: [], cardio: [], done: [] });
// Always returns a log: today's, else the latest one before today, else an empty (unsaved) day.
const currentLog = () => S.logs[todayDay()] || S.logs[loggedDays().pop()] || (S._blank && S._blank.mission_day === todayDay() ? S._blank : (S._blank = blankLog(todayDay())));
// When the crew changes the current mission day, move the history with it so the last 14 days stay "recent".
function shiftHistory(oldDay, newDay) {
  const d = newDay - oldDay; if (!d) return;
  const out = {};
  Object.values(S.logs).forEach(l => { const nd = l.mission_day + d; if (nd >= 1) out[nd] = { ...l, mission_day: nd }; });
  S.logs = out;
}

/* ═══════════ Rule engine (transparent, no AI) ═══════════ */
const clamp01 = x => Math.max(0, Math.min(1, x));
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
function totals(log) {
  let kcal = 0, protein = 0, ca = 0;
  for (const [id, n] of Object.entries(log.items || {})) { const m = MENU_BY_ID[id]; if (m) { kcal += m.kcal * n; protein += m.protein * n; ca += m.ca * n; } }
  return { kcal, protein, ca, fluid: log.fluid_ml || 0 };
}
function targetsFor(log) {
  const p = S.profile, C = NBE_CONFIG, w = +p.weight || 70;
  return {
    energy: baseEnergy(p, C).kcal + C.energy.evaKcalPerHour * (+log?.eva_h || 0),
    protein: C.protein.gPerKg * w,
    calcium: C.calcium.mgPerDay,
    fluid: Math.round(Math.max(C.fluid.mlPerKg * w, p.sex === 'F' ? C.fluid.minFemaleMl : C.fluid.minMaleMl)),
  };
}
const COMP = [
  { k: 'energy', label: 'Energy balance' }, { k: 'protein', label: 'Protein' }, { k: 'bone', label: 'Bone nutrients' },
  { k: 'hydration', label: 'Hydration' }, { k: 'exercise', label: 'Exercise adherence' }, { k: 'sleep', label: 'Sleep' }, { k: 'mood', label: 'Mood & appetite' },
  { k: 'fatigue', label: 'Perceived fatigue' },
];
// Appetite: "Normal" is 100 %; each step away from it, more or less, loses the same number of points (linear).
const appetiteScore = a => Math.max(0, 100 - NBE_CONFIG.mind.appetitePenaltyPerStep * Math.abs((+a || NBE_CONFIG.mind.appetiteNormal) - NBE_CONFIG.mind.appetiteNormal));
// Perceived fatigue (Samn-Perelli 1–7): 100 % up to fullScoreAt, then linear to 0 % at 7. Not rated → left out of the score.
const fatigueScore = f => { const F = NBE_CONFIG.fatigue; if (!(f >= 1)) return null; return f <= F.fullScoreAt ? 100 : Math.max(0, (F.scaleMax - f) / (F.scaleMax - F.fullScoreAt) * 100); };
// One rest day in any 7 (NASA schedules exercise 6 days a week): that day's exercise is left out of the score.
function restAllowed(day, logs = S.logs) {
  const gap = 7 - NBE_CONFIG.exercise.daysPerWeek;
  if (gap < 1) return { ok: false };
  for (let d = day - 1; d > day - 7; d--) if (logs[d] && logs[d].rest_day) return { ok: false, usedOn: d };
  return { ok: true };
}
function componentsFor(log) {
  const C = NBE_CONFIG, t = targetsFor(log), x = totals(log);
  const r = x.kcal / t.energy, [lo, hi] = C.energy.okBand;
  const energy = r < lo ? Math.max(0, 100 - (lo - r) * C.energy.penaltyPerUnit) : r > hi ? Math.max(0, 100 - (r - hi) * C.energy.penaltyPerUnit) : 100;
  const s = C.exercise.resistanceShare;
  return {
    energy,
    protein: clamp01(x.protein / t.protein) * 100,
    bone: (clamp01(x.ca / t.calcium) * .5 + (log.vitd ? .5 : 0)) * 100,
    hydration: clamp01(x.fluid / t.fluid) * 100,
    exercise: log.rest_day ? null : (s * clamp01((log.resistance_min || 0) / C.exercise.resistanceMin) + (1 - s) * clamp01((log.aerobic_min || 0) / C.exercise.aerobicMin)) * 100,
    sleep: clamp01((log.sleep_h || 0) / C.sleep.targetH) * 100,
    mood: Math.max(0, ((log.mood - 1) / 4 * 50) + appetiteScore(log.appetite) / 2 - (log.menu_fatigue ? C.mind.menuFatiguePenalty : 0)),
    fatigue: fatigueScore(log.fatigue),
  };
}
function readiness(log) {
  if (!log) return { score: 0, parts: [] };
  // a component with no value today (rest day, fatigue not rated) is left out and the others are re-weighted
  const c = componentsFor(log), W = NBE_CONFIG.readinessWeights, sw = COMP.reduce((s, { k }) => s + (c[k] == null ? 0 : W[k] || 0), 0) || 1;
  const parts = COMP.map(({ k, label }) => c[k] == null ? { k, label, value: null, pts: 0, max: 0, skipped: true }
    : { k, label, value: c[k], pts: c[k] * (W[k] || 0) / sw, max: 100 * (W[k] || 0) / sw });
  return { score: Math.round(parts.reduce((s, p) => s + p.pts, 0)), parts };
}
function windowLogs(day, n = NBE_CONFIG.movingAverageDays) { const out = []; for (let d = day - n + 1; d <= day; d++) if (S.logs[d]) out.push(S.logs[d]); return out; }
const pct = x => `${x >= 0 ? '+' : '−'}${Math.abs(Math.round(x * 100))}%`;
const fmt = (v, d = 0) => Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

function radarFor(log) {
  const C = NBE_CONFIG.radar, t = targetsFor(log), x = totals(log), day = log.mission_day;
  // Bone: calcium, vitamin D or protein below target + missed resistance training
  const low = [];
  if (x.ca < t.calcium * C.bone.nutrientLowRatio) low.push(`calcium ${fmt(x.ca)} of ${fmt(t.calcium)} mg`);
  if (!log.vitd) low.push('vitamin D not taken');
  if (x.protein < t.protein * C.bone.nutrientLowRatio) low.push(`protein ${fmt(x.protein)} of ${fmt(t.protein)} g`);
  const missed = !log.rest_day && (log.resistance_min || 0) < NBE_CONFIG.exercise.resistanceMin * C.bone.resistanceMissedRatio;
  const bone = { state: missed && low.length ? 'act' : (missed || low.length) ? 'watch' : 'ok',
    why: [...low, ...(missed ? ['resistance session missed'] : [])] };
  if (!bone.why.length) bone.why = ['Calcium, vitamin D, protein and resistance work on track'];
  // Body mass: persistent energy deficit on the 7-day moving average
  const win = windowLogs(day);
  const bal = l => (totals(l).kcal - targetsFor(l).energy) / targetsFor(l).energy;
  const ma = avg(win.map(bal)), deficit = -ma;
  const mass = { state: deficit >= C.mass.actDeficit ? 'act' : deficit >= C.mass.watchDeficit ? 'watch' : 'ok', ma, today: bal(log),
    why: [`7-day energy balance ${pct(ma)}`, `today ${pct(bal(log))}`] };
  // Hydration: fluids below target (kidney stone risk)
  const hr = x.fluid / t.fluid, hma = avg(win.map(l => totals(l).fluid / targetsFor(l).fluid));
  const hydration = { state: hr < C.hydration.actRatio ? 'act' : (hr < C.hydration.watchRatio || hma < C.hydration.watchRatio) ? 'watch' : 'ok',
    why: [`${fmt(x.fluid)} of ${fmt(t.fluid)} ml today`, `7-day ${Math.round(hma * 100)}% of target`] };
  // Mind: low mood, poor sleep, appetite loss or menu fatigue
  const flags = [];
  if (log.mood <= C.mind.lowMood) flags.push('low mood');
  if ((log.sleep_h || 0) < C.mind.lowSleepH) flags.push(`sleep ${log.sleep_h} h`);
  const ad = (+log.appetite || NBE_CONFIG.mind.appetiteNormal) - NBE_CONFIG.mind.appetiteNormal;
  if (Math.abs(ad) >= C.mind.appetiteDeviation) flags.push(ad < 0 ? 'low appetite' : 'appetite above normal');
  if (log.fatigue >= C.mind.highFatigue) flags.push(`fatigue ${log.fatigue}/7`);
  if (log.menu_fatigue) {
    flags.push('menu fatigue');
    const v = ALL && ALL.stores && log.mission_day > ALL.stores.baselineDay ? storesModel(log.mission_day).variety : 1;
    if (v < NBE_CONFIG.stores.lowVarietyRatio) flags.push(`only ${Math.round(v * 100)}% of the menu in stock`);
  }
  const moodMa = avg(win.map(l => l.mood));
  const mind = { state: flags.length >= C.mind.actFlags ? 'act' : flags.length >= C.mind.watchFlags ? 'watch' : 'ok',
    why: flags.length ? flags : [`mood ${log.mood}/5 · 7-day ${moodMa.toFixed(1)}${log.fatigue ? ` · fatigue ${log.fatigue}/7` : ''}`] };
  // Immune: symptoms linked to the immune changes seen on the ISS (rashes, respiratory, reactivated viruses, fever)
  const I_ = NBE_CONFIG.immune, sy = log.symptoms || [], label = id => (SYMPTOMS.find(x => x[0] === id) || [id, id])[1].toLowerCase();
  const symDays = win.filter(l => (l.symptoms || []).length).length;
  const immune = { state: sy.includes('fever') || sy.length >= I_.actSymptoms || symDays >= I_.persistDays ? 'act' : sy.length >= I_.watchSymptoms ? 'watch' : 'ok',
    why: sy.length ? [...sy.map(label), `${symDays} of ${win.length} days with symptoms`] : [symDays ? `no symptoms today · ${symDays} of ${win.length} days with symptoms` : 'No symptoms reported'] };
  // Heart: warning signs go straight to Act; otherwise resting heart rate against the member's own baseline
  const H = NBE_CONFIG.heart, cf = log.cardio || [];
  const prior = Object.values(S.logs).filter(l => l.mission_day < day && l.mission_day >= day - 14 && +l.rhr > 0).map(l => +l.rhr).sort((a, b) => a - b);
  const base = prior.length >= H.baselineMin ? prior[Math.floor(prior.length / 2)] : null, rhr = +log.rhr || 0, dlt = base && rhr ? rhr - base : null;
  const heart = cf.length ? { state: 'act', urgent: true, why: cf.map(id => (CARDIO_FLAGS.find(x => x[0] === id) || [id, id])[1].toLowerCase()) }
    : !rhr ? { state: 'na', why: ['No resting heart rate logged'] }
    : dlt == null ? { state: 'ok', why: [`resting ${rhr} bpm · baseline after ${H.baselineMin} readings`] }
    : { state: dlt >= H.actDelta ? 'act' : dlt >= H.watchDelta ? 'watch' : 'ok', why: [`resting ${rhr} bpm`, `${dlt >= 0 ? '+' : '−'}${Math.abs(dlt)} vs your ${base} bpm baseline`] };
  return { bone, mass, hydration, mind, immune, heart };
}
const SIGNALS = [
  { k: 'bone', label: 'Bone', key: 'bone' }, { k: 'mass', label: 'Body Mass', key: 'mass' },
  { k: 'hydration', label: 'Hydration', key: 'hydration' }, { k: 'mind', label: 'Mind', key: 'mind' },
  { k: 'immune', label: 'Immune', key: 'immune' }, { k: 'heart', label: 'Heart', key: 'heart' },
];
const STATE_WORD = { ok: 'OK', watch: 'Watch', act: 'Act', na: 'No data' };
const needsAction = s => s === 'watch' || s === 'act';

/* ═══════════ Act Now — concrete actions for Watch/Act signals ═══════════ */
function addItem(l, id) { l.items = { ...(l.items || {}) }; l.items[id] = (l.items[id] || 0) + 1; }
function actionsFor(log) {
  const rad = radarFor(log), t = targetsFor(log), x = totals(log), out = [], done = log.done || [];
  const add = (sig, id, title, detail, effect, later = false) => { if (!done.includes(id)) out.push({ sig, id, title, detail, effect, later }); };
  if (rad.bone.state !== 'ok') {
    if (x.ca < t.calcium) {
      const gap = t.calcium - x.ca;
      MENU.filter(m => m.ca >= 140).sort((a, b) => b.ca - a.ca).slice(0, 2).forEach(m =>
        add('bone', 'ca-' + m.id, `Add ${m.name} to today's menu`, `+${m.ca} mg calcium toward today's ${fmt(gap)} mg gap.`, l => addItem(l, m.id)));
    }
    if (!log.vitd) add('bone', 'vitd', `Take your vitamin D supplement (${fmt(NBE_CONFIG.vitaminD.supplementIU)} IU)`, 'Logs the daily supplement as taken.', l => { l.vitd = true; });
    if (!log.rest_day && (log.resistance_min || 0) < NBE_CONFIG.exercise.resistanceMin)
      add('bone', 'ared', `Complete a ${NBE_CONFIG.exercise.resistanceMin}-min resistance session on ARED`, 'Loading the skeleton is the main countermeasure for bone loss in microgravity.', l => { l.resistance_min = Math.max(l.resistance_min || 0, NBE_CONFIG.exercise.resistanceMin); });
    if (x.protein < t.protein * NBE_CONFIG.radar.bone.nutrientLowRatio) {
      const m = MENU.filter(m => !m.bonus).sort((a, b) => b.protein - a.protein)[0];
      add('bone', 'pro-' + m.id, `Add ${m.name}`, `+${m.protein} g protein toward ${fmt(t.protein)} g.`, l => addItem(l, m.id));
    }
  }
  if (rad.mass.state !== 'ok') {
    const snack = MENU.filter(m => m.cat === 'snack').sort((a, b) => b.kcal - a.kcal)[0];
    add('mass', 'eva-snack', "Add a snack before tomorrow's EVA", `${snack.name}: +${snack.kcal} kcal. Each EVA hour adds ${NBE_CONFIG.energy.evaKcalPerHour} kcal to the target.`, l => addItem(l, snack.id));
    const gap = t.energy - x.kcal;
    if (gap > 300) { const m = MENU.filter(m => m.cat === 'main' && !m.bonus).sort((a, b) => b.kcal - a.kcal)[0];
      add('mass', 'gap-' + m.id, `Close today's energy gap with ${m.name}`, `+${m.kcal} kcal toward a ${fmt(gap)} kcal gap.`, l => addItem(l, m.id)); }
  }
  if (rad.hydration.state !== 'ok') {
    add('hydration', 'drink500', 'Drink 500 ml before sleep', `${fmt(x.fluid)} of ${fmt(t.fluid)} ml so far today.`, l => { l.fluid_ml = (l.fluid_ml || 0) + 500; });
    if (done.includes('drink500') && x.fluid < t.fluid) add('hydration', 'drink250-' + Math.floor(x.fluid / 250), 'Drink 250 ml with your next meal', `${fmt(t.fluid - x.fluid)} ml still to go.`, l => { l.fluid_ml = (l.fluid_ml || 0) + 250; });
  }
  if (rad.mind.state !== 'ok') {
    const bonus = MENU.find(m => m.bonus);
    if (log.menu_fatigue) add('mind', 'bonus', 'Open a bonus food container tonight', `${bonus.name}. Variety is the simplest fix for menu fatigue.`, l => { addItem(l, bonus.id); l.menu_fatigue = false; });
    if ((log.sleep_h || 0) < NBE_CONFIG.radar.mind.lowSleepH) add('mind', 'sleep', "Protect tonight's sleep window", 'Dim the crew quarters and stop screens 30 min before sleep.', null, true);
    if (log.fatigue >= NBE_CONFIG.radar.mind.highFatigue) add('mind', 'rest', 'Tell the flight surgeon you feel tired', `Fatigue ${log.fatigue}/7 today. Ask about a lighter task block or a short rest break before the next demanding job.`, null, true);
    if (log.mood <= NBE_CONFIG.radar.mind.lowMood) add('mind', 'talk', 'Book a private call with family or the crew psychologist', 'Talking to someone on the ground helps on long missions.', null, true);
  }
  if (rad.immune.state !== 'ok') {
    if ((log.symptoms || []).includes('fever')) add('immune', 'fever-fluids', 'Drink an extra 500 ml and rest', 'Fever raises fluid needs. Log your temperature for the flight surgeon.', l => { l.fluid_ml = (l.fluid_ml || 0) + 500; });
    add('immune', 'immune-report', 'Report your symptoms at the next private medical conference', 'Rashes and respiratory symptoms are the most common in-flight events on the ISS. The flight surgeon decides on care.', null, true);
  }
  if (rad.heart.urgent) add('heart', 'heart-urgent', 'Contact the flight surgeon now', 'You logged a cardiovascular warning sign. Stop exercise and call the ground.', null, true);
  else if (rad.heart.state === 'watch' || rad.heart.state === 'act') add('heart', 'heart-recheck', 'Re-check your resting heart rate after 5 minutes seated', 'A single high reading can come from activity or caffeine. If it stays high, tell the flight surgeon.', null, true);
  // Food stores: swap a short item in today's log for a same-category item with plenty on board (ship totals only).
  if (ALL && ALL.stores) {
    const M = storesModel();
    Object.keys(log.items || {}).forEach(id => {
      const r = M.rows.find(x => x.id === id); if (!r || r.state === 'ok') return;
      const to = swapFor(id); if (!to) return;
      add('supply', 'swap-' + id, `Swap ${MENU_BY_ID[id].name} for ${to.name}`,
        `${r.stock <= 0 ? 'Out of stock on board' : `Ship stock runs out on Day ${r.outDay} at the crew's current rate`}. ${to.name} has plenty left and is in the same group (${to.kcal} vs ${MENU_BY_ID[id].kcal} kcal).`,
        l => { if (!l.items[id]) return; l.items = { ...l.items }; l.items[id]--; if (!l.items[id]) delete l.items[id]; l.items[to.id] = (l.items[to.id] || 0) + 1; });
    });
  }
  return { rad, actions: out };
}
function gainOf(log, effect) {
  if (!effect) return null;
  const c = JSON.parse(JSON.stringify(log)); effect(c);
  return readiness(c).score - readiness(log).score;
}

/* ═══════════ DONKI space weather (context only, never changes targets) ═══════════ */
const DONKI = { status: 'loading', source: null, events: [] };
function normDonki(list, type) {
  return (list || []).map(e => type === 'FLR'
    ? { type, id: e.flrID, time: e.peakTime || e.beginTime, label: `Solar flare ${e.classType || ''}`.trim() }
    : { type, id: e.sepID, time: e.eventTime, label: 'Solar energetic particles' }).filter(e => e.time);
}
function rebaseSample(events) {
  // Cached sample dates are shifted onto the current mission week so the demo always has context.
  if (!events.length) return events;
  const latest = Math.max(...events.map(e => Date.parse(e.time))), shift = (Date.now() - 2 * 864e5) - latest;
  return events.map(e => ({ ...e, time: new Date(Date.parse(e.time) + shift).toISOString().slice(0, 16) + 'Z' }));
}
async function loadDonki() {
  const end = new Date(), start = new Date(Date.now() - NBE_CONFIG.donki.lookbackDays * 864e5);
  const q = `startDate=${isoDate(start)}&endDate=${isoDate(end)}&api_key=${encodeURIComponent(NBE_CONFIG.donki.apiKey)}`;
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 7000);
    const get = ep => fetch(`https://api.nasa.gov/DONKI/${ep}?${q}`, { signal: ctl.signal }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    const [flr, sep] = await Promise.all([get('FLR'), get('SEP')]);
    clearTimeout(to);
    DONKI.events = [...normDonki(flr, 'FLR'), ...normDonki(sep, 'SEP')]; DONKI.source = 'live';
  } catch (e) {
    let sample = DONKI_FALLBACK;
    try { const r = await fetch('data:application/json;base64,ewogICJfbm90ZSI6ICJTYW1wbGUgTkFTQSBET05LSSByZXNwb25zZXMgKGlsbHVzdHJhdGl2ZSwgbm90IHJlYWwgZXZlbnRzKS4gU2FtZSBzaGFwZSBhcyBodHRwczovL2FwaS5uYXNhLmdvdi9ET05LSS9GTFIgYW5kIC9ET05LSS9TRVAuIE5CRSB1c2VzIHRoaXMgZmlsZSBvbmx5IHdoZW4gdGhlIGxpdmUgQVBJIGlzIHVucmVhY2hhYmxlIGFuZCBsYWJlbHMgdGhlIGRhdGEgJ29mZmxpbmUgXHUwMGI3IGNhY2hlZCBkYXRhJy4gRGF0ZXMgYXJlIHJlLWJhc2VkIG9udG8gdGhlIGN1cnJlbnQgbWlzc2lvbiB3ZWVrIGF0IGxvYWQgdGltZS4iLAogICJGTFIiOiBbCiAgICB7CiAgICAgICJmbHJJRCI6ICJTQU1QTEUtRkxSLTAwMSIsCiAgICAgICJiZWdpblRpbWUiOiAiMjAyNi0wMS0wNVQwOToxMloiLAogICAgICAicGVha1RpbWUiOiAiMjAyNi0wMS0wNVQwOTozMVoiLAogICAgICAiZW5kVGltZSI6ICIyMDI2LTAxLTA1VDA5OjQ4WiIsCiAgICAgICJjbGFzc1R5cGUiOiAiTTIuMSIsCiAgICAgICJzb3VyY2VMb2NhdGlvbiI6ICJTMTRFMjIiCiAgICB9LAogICAgewogICAgICAiZmxySUQiOiAiU0FNUExFLUZMUi0wMDIiLAogICAgICAiYmVnaW5UaW1lIjogIjIwMjYtMDEtMDlUMTc6NDBaIiwKICAgICAgInBlYWtUaW1lIjogIjIwMjYtMDEtMDlUMTg6MDJaIiwKICAgICAgImVuZFRpbWUiOiAiMjAyNi0wMS0wOVQxODoyNVoiLAogICAgICAiY2xhc3NUeXBlIjogIlgxLjMiLAogICAgICAic291cmNlTG9jYXRpb24iOiAiTjA5VzEwIgogICAgfQogIF0sCiAgIlNFUCI6IFsKICAgIHsKICAgICAgInNlcElEIjogIlNBTVBMRS1TRVAtMDAxIiwKICAgICAgImV2ZW50VGltZSI6ICIyMDI2LTAxLTEwVDAyOjE1WiIsCiAgICAgICJpbnN0cnVtZW50cyI6IFsKICAgICAgICB7CiAgICAgICAgICAiZGlzcGxheU5hbWUiOiAiR09FUy1QOiBTRUlTUyA+MTAgTWVWIgogICAgICAgIH0KICAgICAgXQogICAgfQogIF0KfQ=='); if (r.ok) sample = await r.json(); } catch (e2) {}
    DONKI.events = rebaseSample([...normDonki(sample.FLR, 'FLR'), ...normDonki(sample.SEP, 'SEP')]); DONKI.source = 'cached';
  }
  DONKI.status = 'ready';
  onDonki();
}
const eventsOn = date => DONKI.events.filter(e => e.time.slice(0, 10) === date);
const weekEvents = () => DONKI.events.filter(e => Date.now() - Date.parse(e.time) <= 7 * 864e5);

/* ═══════════ Ground Link record (exact schema) ═══════════ */
function recordFor(log) {
  const t = targetsFor(log), x = totals(log), rad = radarFor(log), date = dateOf(log.mission_day);
  return {
    crew_id: S.profile.crew_id,
    mission_day: log.mission_day,
    date,
    energy_kcal: Math.round(x.kcal),
    energy_target_kcal: Math.round(t.energy),
    protein_g: Math.round(x.protein),
    calcium_mg: Math.round(x.ca),
    vitd_supplement: !!log.vitd,
    fluid_ml: Math.round(x.fluid),
    rest_day: !!log.rest_day,
    resistance_min: +log.resistance_min || 0,
    aerobic_min: +log.aerobic_min || 0,
    eva_h: +log.eva_h || 0,
    sleep_h: +log.sleep_h || 0,
    mood_1_5: +log.mood || 0,
    appetite_1_5: +log.appetite || 0,
    fatigue_1_7: log.fatigue >= 1 ? +log.fatigue : null,
    menu_fatigue: !!log.menu_fatigue,
    readiness_score: readiness(log).score,
    resting_hr_bpm: +log.rhr > 0 ? +log.rhr : null,
    symptoms: [...(log.symptoms || []), ...(log.cardio || [])],
    signals: { bone: STATE_WORD[rad.bone.state], mass: STATE_WORD[rad.mass.state], hydration: STATE_WORD[rad.hydration.state], mind: STATE_WORD[rad.mind.state], immune: STATE_WORD[rad.immune.state], heart: STATE_WORD[rad.heart.state] },
    space_weather: { events: eventsOn(date).map(e => ({ type: e.type, id: e.id, time: e.time, label: e.label })), source: DONKI.source === 'live' ? 'NASA DONKI' : 'NASA DONKI (cached sample)' },
    food_stores: storesSnapshot(log.mission_day),   // ship-wide, end of this day
  };
}
const SCHEMA = [
  ['crew_id', 'string', '-', 'Anonymous crew code. No name or identity leaves the spacecraft.'],
  ['mission_day', 'integer', 'day', 'Mission day of the record.'],
  ['date', 'string', 'YYYY-MM-DD', 'Calendar date of the record.'],
  ['energy_kcal', 'integer', 'kcal', 'Energy eaten, from the onboard menu.'],
  ['energy_target_kcal', 'integer', 'kcal', 'Individual target plus 200 kcal per EVA hour.'],
  ['protein_g', 'integer', 'g', 'Protein eaten.'],
  ['calcium_mg', 'integer', 'mg', 'Calcium eaten.'],
  ['vitd_supplement', 'boolean', '-', 'Daily vitamin D supplement taken.'],
  ['fluid_ml', 'integer', 'ml', 'Fluids logged.'],
  ['rest_day', 'boolean', '-', 'Scheduled exercise rest day (NASA schedules exercise 6 days a week). Exercise is not scored that day.'],
  ['resistance_min', 'number', 'min', 'Resistance training (ARED).'],
  ['aerobic_min', 'number', 'min', 'Aerobic training (treadmill, cycle).'],
  ['eva_h', 'number', 'h', 'Extravehicular activity.'],
  ['sleep_h', 'number', 'h', 'Sleep.'],
  ['mood_1_5', 'integer', '1–5', 'Self-rated mood.'],
  ['appetite_1_5', 'integer', '1–5', 'Self-rated appetite. 3 = normal; scored lower the further from 3 in either direction.'],
  ['fatigue_1_7', 'integer or null', '1–7', 'Perceived fatigue, Samn-Perelli scale (1 fully alert … 7 completely exhausted). null if not rated.'],
  ['menu_fatigue', 'boolean', '-', 'Crew reports being tired of the menu.'],
  ['resting_hr_bpm', 'integer or null', 'bpm', 'Morning resting heart rate, if measured.'],
  ['symptoms', 'string[]', '-', 'Body check: rash, resp, coldsore, fever, gi; cardiovascular warning signs chest, palp, faint, breath.'],
  ['readiness_score', 'integer', '0–100', 'NBE Crew Readiness Score.'],
  ['signals', 'object', 'OK | Watch | Act | No data', 'Risk Radar state for bone, mass, hydration, mind, immune and heart.'],
  ['space_weather', 'object', '-', 'NASA DONKI solar events (FLR, SEP) on that date. Context only.'],
  ['food_stores', 'object or null', '-', 'Ship-wide food stores at the end of that day: kcal_days (energy on board ÷ whole-crew daily need), items_in_stock, items_short (run out before mission end + margin) and the Supply signal. Same for every crew member that day.'],
];
function toCSV(rows) {
  const cols = ['crew_id', 'mission_day', 'date', 'energy_kcal', 'energy_target_kcal', 'protein_g', 'calcium_mg', 'vitd_supplement', 'fluid_ml', 'rest_day', 'resistance_min', 'aerobic_min', 'eva_h', 'sleep_h', 'mood_1_5', 'appetite_1_5', 'fatigue_1_7', 'menu_fatigue', 'resting_hr_bpm', 'symptoms', 'readiness_score', 'signal_bone', 'signal_mass', 'signal_hydration', 'signal_mind', 'signal_immune', 'signal_heart', 'space_weather_events', 'space_weather_source', 'stores_kcal_days', 'stores_items_in_stock', 'stores_items_short', 'stores_signal'];
  const q = v => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const lines = rows.map(r => [r.crew_id, r.mission_day, r.date, r.energy_kcal, r.energy_target_kcal, r.protein_g, r.calcium_mg, r.vitd_supplement, r.fluid_ml, r.rest_day, r.resistance_min, r.aerobic_min, r.eva_h, r.sleep_h, r.mood_1_5, r.appetite_1_5, r.fatigue_1_7 ?? '', r.menu_fatigue, r.resting_hr_bpm ?? '', r.symptoms.join(' '), r.readiness_score,
    r.signals.bone, r.signals.mass, r.signals.hydration, r.signals.mind, r.signals.immune, r.signals.heart, r.space_weather.events.map(e => `${e.type}:${e.label}@${e.time}`).join('; '), r.space_weather.source,
    r.food_stores ? r.food_stores.kcal_days : '', r.food_stores ? r.food_stores.items_in_stock : '', r.food_stores ? r.food_stores.items_short : '', r.food_stores ? r.food_stores.signal : ''].map(q).join(','));
  return [cols.join(','), ...lines].join('\n');
}

/* ═══════════ Message from Houston (simulated light-delay inbox) ═══════════ */
/* Houston only writes after it has crew records, and the message always describes the records it has. */
function reviewWindow() {
  const days = loggedDays().slice(-14);
  if (!days.length) return null;
  const bone = days.filter(d => radarFor(S.logs[d]).bone.state !== 'ok').length;
  return { from: days[0], to: days[days.length - 1], n: days.length, bone };
}
function messageBody() {
  const w = reviewWindow();
  if (!w) return 'We have not received any records from you yet.';
  const range = w.from === w.to ? `your Day ${w.from} record` : `your Day ${w.from}–${w.to} records (${w.n} days)`;
  const trend = w.bone ? `The Bone signal was Watch or Act on ${w.bone} of ${w.n} ${w.n === 1 ? 'day' : 'days'}` : 'Bone signals stayed OK';
  return `We reviewed ${range}. ${trend}, and the resistance training block is coming up, so we are moving two provisional targets up inside the JSC-67378 ranges. Accept to apply them on board.`;
}
function ensureMessage() {
  if (!loggedDays().length) {   // nothing to review: drop any pending message so it is re-sent after the first check-in
    const keep = S.messages.filter(m => m.status === 'accepted' || m.status === 'declined');
    if (keep.length !== S.messages.length) { S.messages = keep; saveState(); }
    return;
  }
  if (!S.messages.some(m => (m.kind || 'targets') === 'targets')) {
    S.messages.push({
      id: 'msg-1', sentAt: Date.now(), arriveAt: Date.now() + 12 * SIM_MINUTE_MS, status: 'transit',
      from: 'Houston · Ground nutrition team (demo)',
      subject: 'Target update for the bone-loading block',
      changes: [
        { path: 'calcium.mgPerDay', label: 'Calcium', unit: 'mg/day', to: 1200, note: 'Top of JSC-67378 range (1,000–1,200)' },
        { path: 'protein.gPerKg', label: 'Protein', unit: 'g/kg/day', to: 1.5, note: 'Inside JSC-67378 range (1.2–1.8)' },
      ],
    });
    saveState();
  }
  ensureSupplyMessage();
}
/* When the Supply signal is Watch or Act, Houston proposes swaps for the short items this crew member actually eats.
   The message names only ship totals, never what other crew members ate. */
function ensureSupplyMessage() {
  if (!ALL || !ALL.stores) return;
  const M = storesModel(); if (M.state === 'ok') return;
  if (S.messages.some(m => m.kind === 'supply' && (m.status === 'transit' || m.status === 'arrived'))) return;
  const ate = {};
  loggedDays().slice(-NBE_CONFIG.movingAverageDays).forEach(d => Object.entries(S.logs[d].items || {}).forEach(([id, n]) => ate[id] = (ate[id] || 0) + n));
  const swaps = M.rows.filter(r => r.state !== 'ok' && ate[r.id]).map(r => { const to = swapFor(r.id); return to && { from: r.id, to: to.id,
    note: r.stock <= 0 ? 'Out of stock on board' : `At the crew's current rate it runs out on Day ${r.outDay}` }; }).filter(Boolean).slice(0, 3);
  if (!swaps.length) return;
  const key = swaps.map(x => x.from).sort().join(',');
  if (S.messages.some(m => m.kind === 'supply' && m.key === key)) return;
  const names = swaps.map(x => MENU_BY_ID[x.from].name.toLowerCase());
  S.messages.push({
    id: 'sup-' + Date.now().toString(36), kind: 'supply', key, swaps, sentAt: Date.now(), arriveAt: Date.now() + 8 * SIM_MINUTE_MS, status: 'transit',
    from: 'Houston · Ground Control food stores (demo)', subject: 'Food stores: swap suggestions',
    body: `Our stores forecast shows ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.slice(-1) : names[0]} running short before Day ${M.total} + ${NBE_CONFIG.stores.marginDays} days of margin. Swapping some portions for these alternatives keeps them on board for the whole crew. Accept to put the alternatives in your favorites; the check-in will remind you.`,
  });
  saveState();
}

/* Points 5–6: favorites and personal bonus-container items, kept with the crew's local data. */
function ensureExtras() {
  if (!Array.isArray(S.favorites)) S.favorites = ['eggs', 'bdchoc', 'brisket', 'tortilla', 'coffee'];
  S.favorites = S.favorites.map(id => ({ milk: 'bdvan', yogurt: 'bdstraw', fajita: 'brisket', rice: 'couscous', cheese: 'quiche', salmon: 'salmonbites' })[id] || id).filter((id, i, a) => MENU.some(m => m.id === id) && a.indexOf(id) === i);
  if (!Array.isArray(S.bonusItems)) S.bonusItems = [];
  if (!Array.isArray(S.profile.race)) S.profile.race = [];
  if (!S.profile.energyMode) {   // profiles saved before the EER equation: keep a hand-typed target, otherwise switch to the equation
    const typed = +S.profile.energyKcal, def = NBE_CONFIG_BASE.energy.defaultKcal;
    S.profile.energyMode = typed > 0 && typed !== def ? 'manual' : 'auto';
    if (S.profile.age == null) S.profile.age = { 'Dr. Alex Vance': 38, 'Cmdr. Maya Reyes': 41 }[S.profile.name] ?? '';
  }
  // personal bonus items belong to one crew member: drop the previous crew's before registering these
  for (let i = MENU.length - 1; i >= 0; i--) if (MENU[i].custom) { delete MENU_BY_ID[MENU[i].id]; MENU.splice(i, 1); }
  S.bonusItems.forEach(registerBonus);
}
function registerBonus(b) {
  if (MENU_BY_ID[b.id]) return;
  const m = { id: b.id, name: b.name, cat: 'snack', kcal: +b.kcal || 0, protein: +b.protein || 0, ca: +b.ca || 0, bonus: true, custom: true };
  MENU.push(m); MENU_BY_ID[m.id] = m;
}

/* Test control (demo only): move the shared mission clock forward without touching history. Check-ins stay on
   the days they were logged, the food stores keep counting down from them, and the crew logs the new day as usual. */
function skipDays(n = 1) {
  const day = +S.profile.missionDay, total = +S.profile.missionTotal, to = Math.min(total, day + n);
  if (to <= day) return 0;
  crewList().forEach(st => { st.profile.missionDay = to; });
  S.profile.missionDay = to;
  return to - day;
}
/* Mission clock is shared by the whole crew: one current day and one duration for every profile. */
function syncMission(day, total) {
  crewList().forEach(st => {
    if (st === S) return;
    const from = +st.profile.missionDay;
    if (from !== +day) withCrew(st, () => shiftHistory(from, +day));
    st.profile.missionDay = +day; st.profile.missionTotal = +total;
  });
}

/* ═══════════ Food Stores: one ship-wide inventory shared by the whole crew ═══════════
   Stock of an item = last inventory count (baseline) + resupplies + audit corrections − portions logged in check-ins.
   Nothing is ever subtracted twice: stock is recomputed from the check-ins, so editing a day just changes its total.
   Personal bonus containers (items a crew member adds) have their own stock, kept with that crew member. */
const shipItems = () => MENU.filter(m => !m.custom);
let STORES_STAMP = 0, STORES_MEMO = {};
const bumpStores = () => { STORES_STAMP++; STORES_MEMO = {}; };

function dayConsumption() {   // { missionDay: { itemId: portions } } summed over every crew member
  const out = {};
  Object.values(ALL.crews).forEach(st => Object.values(st.logs || {}).forEach(l => {
    const o = out[l.mission_day] || (out[l.mission_day] = {});
    for (const [id, n] of Object.entries(l.items || {})) o[id] = (o[id] || 0) + n;
  }));
  return out;
}
// What the whole crew needs per day: each member's own targets (EER + 7-day average EVA, protein, calcium).
function crewNeeds() {
  const need = { kcal: 0, protein: 0, calcium: 0, crew: 0 };
  crewList().forEach(st => withCrew(st, () => {
    const days = loggedDays().slice(-7), eva = days.length ? avg(days.map(d => +S.logs[d].eva_h || 0)) : 0;
    const t = targetsFor({ eva_h: eva });
    need.kcal += t.energy; need.protein += t.protein; need.calcium += t.calcium; need.crew++;
  }));
  return need;
}

function ensureStores() {
  if (ALL.stores && ALL.stores.baseline) return;
  const SC = NBE_CONFIG_BASE.stores, cons = dayConsumption(), days = Object.keys(cons).map(Number).sort((a, b) => a - b);
  const any = Object.values(ALL.crews)[0], today = +any.profile.missionDay, total = +any.profile.missionTotal;
  const first = days.length ? days[0] : today, last = days.length ? days[days.length - 1] : today;
  const baselineDay = Math.max(0, first - 1), span = Math.max(1, last - baselineDay), left = Math.max(1, total - baselineDay);
  // Demo stock: enough for the mission at the logged rate plus a margin. Two crew favourites are packed short and
  // one dessert (cake) runs out, so the forecast has something to show. TODO: replace with the real flight manifest.
  const SHORT = { coffee: 0.6, tortilla: 0.75 };
  const baseline = {};
  shipItems().forEach(m => {
    let used = 0; days.forEach(d => used += cons[d][m.id] || 0);
    const rate = used / span;
    baseline[m.id] = m.id === 'cake' ? used : rate > 0 ? Math.max(used, Math.round(rate * (left + SC.marginDays) * (SHORT[m.id] ?? 1 + SC.sampleMargin))) : SC.unusedItemPortions;
  });
  const rd = Math.min(last, baselineDay + 8);
  ALL.stores = {
    baselineDay, baseline,
    events: [{ id: 'ev-demo-1', day: rd, type: 'resupply', items: { brisket: 24, bdvan: 20, oats: 16, peaches: 12 }, note: 'Resupply vehicle · demo manifest' }],
    expiry: { peaches: today + 9, smoothie: today + 12 },   // TODO: demo lots. Shelf-stable items keep 1–3 years (NASA), so most have no date in a 180-day mission
    manifest: {},
  };
}
function shiftStores(delta) {
  const T = ALL.stores; if (!T || !delta) return;
  T.baselineDay = Math.max(0, T.baselineDay + delta);
  T.events.forEach(e => e.day += delta);
  Object.keys(T.expiry).forEach(k => T.expiry[k] += delta);
  bumpStores();
}

// Full forecast for a given mission day (default: today). Cached per render.
function storesModel(atDay) {
  const today = atDay ?? todayDay(), key = 'm' + today;
  if (STORES_MEMO[key]) return STORES_MEMO[key];
  const SC = NBE_CONFIG.stores, T = ALL.stores, total = +S.profile.missionTotal;
  const cons = dayConsumption();
  const logged = Object.keys(cons).map(Number).filter(d => d > T.baselineDay && d <= today);
  const lastLogged = logged.length ? Math.max(...logged) : T.baselineDay;
  const n = Math.max(1, Math.min(NBE_CONFIG.movingAverageDays, lastLogged - T.baselineDay));
  const used = (id, a, b) => { let s = 0; for (let d = a + 1; d <= b; d++) s += (cons[d] && cons[d][id]) || 0; return s; };
  const added = (id, d) => T.events.reduce((s, e) => s + (e.day <= d ? e.items[id] || 0 : 0), 0);
  const needs = STORES_MEMO.needs || (STORES_MEMO.needs = crewNeeds());
  const daysLeft = Math.max(0, total - today);
  const rows = shipItems().map(m => {
    const stock = Math.max(0, (T.baseline[m.id] || 0) + added(m.id, today) - used(m.id, T.baselineDay, today));
    const rate = used(m.id, lastLogged - n, lastLogged) / n;
    const dos = rate > 0 ? stock / rate : Infinity;
    const exp = T.expiry[m.id], expSoon = exp != null && stock > 0 && exp - today <= SC.nearExpiryDays, expired = exp != null && stock > 0 && exp < today;
    const state = stock <= 0 ? 'act' : dos < daysLeft + SC.marginDays ? 'watch' : 'ok';
    const ration = daysLeft > 0 ? stock / (daysLeft + SC.marginDays) : stock;   // portions per day (whole crew) that last to the end + margin
    const shortfall = Math.max(0, Math.ceil(rate * (daysLeft + SC.marginDays) - stock));
    return { m, id: m.id, stock, rate, dos, outDay: isFinite(dos) ? today + Math.floor(dos) : null, exp, expSoon, expired, state, ration, shortfall };
  });
  const sum = k => rows.reduce((s, r) => s + r.stock * (r.m[k] || 0), 0);
  const stockKcal = sum('kcal'), kcalDays = needs.kcal ? stockKcal / needs.kcal : 0;
  const proteinDays = needs.protein ? sum('protein') / needs.protein : 0, caDays = needs.calcium ? sum('ca') / needs.calcium : 0;
  const inStock = rows.filter(r => r.stock > 0).length, variety = rows.length ? inStock / rows.length : 0;
  const short = rows.filter(r => r.state !== 'ok'), out = rows.filter(r => r.stock <= 0);
  const nutShort = [['protein', proteinDays], ['calcium', caDays]].filter(([, d]) => d < daysLeft + SC.marginDays);
  const state = kcalDays < daysLeft ? 'act' : short.length || nutShort.length ? 'watch' : 'ok';
  const why = [];
  if (kcalDays < daysLeft) why.push(`energy on board covers ${fmt(kcalDays)} of ${daysLeft} days left`);
  if (out.length) why.push(`${out.length} ${out.length === 1 ? 'item' : 'items'} out of stock`);
  const runs = short.filter(r => r.stock > 0);
  if (runs.length) why.push(`${runs.length} ${runs.length === 1 ? 'item runs' : 'items run'} out before Day ${total} + ${SC.marginDays}`);
  nutShort.forEach(([k, d]) => why.push(`${k} covers ${fmt(d)} days`));
  if (!why.length) why.push(`energy on board covers ${fmt(kcalDays)} days · ${daysLeft} left`);
  const rateKcal = rows.reduce((s, r) => s + r.rate * r.m.kcal, 0);
  const model = { today, total, daysLeft, rows, needs, stockKcal, kcalDays, proteinDays, caDays, inStock, variety, state, why, rateKcal, lastLogged, windowDays: n };
  STORES_MEMO[key] = model;
  return model;
}
// Ship stock in kcal at the end of each day since the last inventory count (for the chart).
function storesKcalHistory(today) {
  const T = ALL.stores, cons = dayConsumption(), stock = { ...T.baseline }, out = [];
  for (let d = T.baselineDay; d <= today; d++) {
    if (d > T.baselineDay) { T.events.forEach(e => { if (e.day === d) for (const [id, q] of Object.entries(e.items)) stock[id] = (stock[id] || 0) + q; });
      for (const [id, q] of Object.entries(cons[d] || {})) if (id in stock) stock[id] = Math.max(0, stock[id] - q); }
    else T.events.forEach(e => { if (e.day <= d) for (const [id, q] of Object.entries(e.items)) stock[id] = (stock[id] || 0) + q; });
    out.push({ d, kcal: Object.entries(stock).reduce((s, [id, q]) => s + q * ((MENU_BY_ID[id] && MENU_BY_ID[id].kcal) || 0), 0) });
  }
  return out;
}
// Ship-wide state at the end of one day, for Ground Link records.
function storesSnapshot(day) {
  if (!ALL.stores || day <= ALL.stores.baselineDay) return null;
  const m = storesModel(day);
  return { kcal_days: Math.round(m.kcalDays * 10) / 10, items_in_stock: m.inStock, items_short: m.rows.filter(r => r.state !== 'ok').length, signal: STATE_WORD[m.state] };
}
// Portions of an item the signed-in crew member can still take today (ship stock, or their own container).
function personalPacked(id) { const b = (S.bonusItems || []).find(x => x.id === id); return b ? +b.packed || NBE_CONFIG.stores.defaultPacked : null; }
function availableFor(id, day) {
  const saved = (S.logs[day] && S.logs[day].items && S.logs[day].items[id]) || 0;
  const packed = personalPacked(id);
  if (packed != null) { let usedAll = 0; Object.values(S.logs).forEach(l => usedAll += (l.items && l.items[id]) || 0); return Math.max(0, packed - usedAll) + saved; }
  const r = storesModel().rows.find(x => x.id === id);
  return r ? r.stock + saved : Infinity;
}
// Same-category item with the most days of supply and a similar energy value.
function swapFor(id) {
  const m = MENU_BY_ID[id], rows = storesModel().rows; if (!m) return null;
  const cands = rows.filter(r => r.id !== id && r.m.cat === m.cat && !r.m.bonus && r.state === 'ok' && r.stock > 0);
  if (!cands.length) return null;
  // closest nutrient profile: energy, protein and calcium per portion
  const dist = x => Math.abs(x.kcal - m.kcal) / (m.kcal || 1) + Math.abs(x.protein - m.protein) / (m.protein + 5) + Math.abs(x.ca - m.ca) / (m.ca + 50);
  cands.sort((a, b) => dist(a.m) - dist(b.m) || (b.dos - a.dos));
  return cands[0].m;
}

/* ═══════════ Crew hologram (three.js, existing — anatomy upgraded) ═══════════ */
/* Anatomical body as a signed distance field: ~190 smoothly blended ellipsoids and capsules
   (muscle groups, bony landmarks, hands with separate fingers, feet with toes, face features)
   plus smooth subtractions (eye sockets, nostrils, navel, spine groove, mouth line).
   Meshed with surface nets on a 6 mm grid, Taubin-smoothed, with per-vertex ambient occlusion baked
   from the field so folds (armpits, between the legs, under the chin, between fingers) read as depth.
   Self-contained so it can run inside a Web Worker. */
function bodyKernel() {
  // every primitive has the same object shape (fast property access in the hot loop)
  const mk = o => ({ t: 0, sub: false, k: .03, br: 0, c0: 0, c1: 0, c2: 0, i0: 0, i1: 0, i2: 0, j0: 0, j1: 0, j2: 0, rmin: 0,
    a0: 0, a1: 0, a2: 0, b0: 0, b1: 0, b2: 0, il2: 0, r1: 0, r2: 0, ...o });
  const E = (c, r, k = .03) => mk({ t: 0, k, br: Math.max(...r), c0: c[0], c1: c[1], c2: c[2], i0: 1 / r[0], i1: 1 / r[1], i2: 1 / r[2],
    j0: 1 / (r[0] * r[0]), j1: 1 / (r[1] * r[1]), j2: 1 / (r[2] * r[2]), rmin: Math.min(...r) });
  const C = (a, b, r1, r2, k = .03) => {
    const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2;
    return mk({ t: 1, k, a0: a[0], a1: a[1], a2: a[2], b0: ba[0], b1: ba[1], b2: ba[2], il2: 1 / l2, r1, r2,
      c0: (a[0] + b[0]) / 2, c1: (a[1] + b[1]) / 2, c2: (a[2] + b[2]) / 2, br: Math.sqrt(l2) / 2 + Math.max(r1, r2) });
  };
  const SUB = p => (p.sub = true, p);
  const sym = f => [f(-1), f(1)];
  const lerp = (p0, p1, t) => p0.map((v, i) => v + (p1[i] - v) * t);
  const off = (p, d) => p.map((v, i) => v + d[i]);

  function prims(F) {
    // proportions (adult, ~1.8 m reference; height scaling is applied in the viewer)
    const q = F
      ? { sh: .176, chest: .136, waist: .106, hip: .154, arm: .9, hand: .9, leg: 1.03, foot: .9, head: .95, neck: .043, mus: .8 }
      : { sh: .203, chest: .158, waist: .128, hip: .146, arm: 1, hand: 1, leg: 1, foot: 1, head: 1, neck: .052, mus: 1 };
    const P = [], add = (...xs) => xs.flat(Infinity).forEach(x => P.push(x)), m = q.mus;

    /* ── Torso ── */
    add(E([0, 1.28, -.01], [q.chest, .165, .1], .07));                              // rib cage
    add(E([0, 1.355, -.02], [q.chest * .9, .075, .09], .06));                       // upper ribs under the clavicles
    add(E([0, 1.12, .002], [q.waist, .12, .086], .07));                             // abdomen
    add(E([0, .975, -.01], [q.hip, .1, .1], .07));                                  // pelvis
    add(sym(s => E([s * q.sh * .55, 1.22, -.045], [.058 * m, .125, .05], .05)));    // latissimus dorsi
    add(sym(s => E([s * (q.waist - .012), 1.06, .005], [.045, .08, .068], .05)));   // external obliques
    add(sym(s => E([s * .052, 1.32, -.088], [.05, .075, .026], .04)));             // scapulae
    add(sym(s => C([s * .03, 1.36, -.084], [s * .032, .99, -.082], .024 * m, .027, .05))); // erector spinae (forms the spine valley)
    add(SUB(E([0, 1.455, .058], [.013, .01, .012], .016)));                         // jugular notch
    if (!F) {
      add(sym(s => E([s * .074, 1.318, .05], [.082, .054, .036], .045)));           // pectorals (flatter)
      add(SUB(C([0, 1.36, .1], [0, 1.27, .102], .006, .006, .02)));                // sternum groove
      [1.185, 1.125, 1.065].forEach((y, i) => add(sym(s => E([s * .033, y, .079 - i * .002], [.03, .026, .016], .035)))); // rectus abdominis
      add(E([0, 1.005, .07], [.05, .04, .02], .04));                               // lower abdomen
      add(sym(s => C([s * .095, 1.02, .05], [s * .035, .9, .07], .012, .01, .03))); // iliac line (V-line)
      [1.24, 1.2].forEach(y => add(sym(s => E([s * .124, y, .03], [.013, .011, .012], .03))));  // serratus anterior (subtle)
      add(E([0, 1.535, .043], [.012, .014, .012], .015));                          // Adam's apple
    } else {
      add(sym(s => E([s * .066, 1.322, .05], [.07, .046, .036], .035)));          // upper chest
      add(sym(s => E([s * .07, 1.286, .068], [.06, .056, .052], .03)));           // breasts (higher)
      add(sym(s => E([s * .074, 1.268, .096], [.033, .03, .026], .025)));         // breast lower curve
      add(sym(s => E([s * .106, .92, -.012], [.056, .088, .072], .06)));          // hips (narrower)
      add(E([0, 1.0, .066], [.07, .05, .03], .05));                                // soft lower abdomen
    }
    add(sym(s => E([s * .072, .905, -.068], [.078 * (F ? 1.03 : 1), .086, .066], .05))); // glutes
    add(SUB(E([0, 1.02, .086], [.0055, .0075, .006], .01)));                        // navel

    /* ── Neck, shoulders ── */
    add(C([0, 1.43, -.008], [0, 1.6, .006], q.neck, q.neck * .9, .04));
    add(sym(s => C([s * .024, 1.465, .04], [s * .042, 1.585, -.004], .015 * m, .012, .02)));  // sternocleidomastoid
    add(sym(s => C([s * .118, 1.452, -.038], [s * .03, 1.535, -.025], .04 * m, .026, .05)));  // upper trapezius
    add(sym(s => C([s * .022, 1.448, .05], [s * (q.sh - .045), 1.445, .01], .0085, .0075, .03))); // clavicles
    add(sym(s => E([s * q.sh, 1.392, -.006], [.062 * m, .064, .064 * m], .045)));            // deltoids
    add(sym(s => E([s * q.sh * .62, 1.442, -.016], [.072, .032, .058], .06)));               // shoulder line
    add(E([0, 1.415, -.006], [q.chest * .76, .05, .084], .06));                                // base of neck

    /* ── Head: egg-shaped cranium, forehead, cheekbones, jaw, features at classical proportions ── */
    const h = q.head, Y = y => 1.6 + (y - 1.6) * h, Z = z => z * h;
    add(E([0, Y(1.7), Z(-.012)], [.072 * h, .092 * h, .089 * h], .035));         // cranium
    add(E([0, Y(1.726), Z(.038)], [.064 * h, .05 * h, .045 * h], .04));          // forehead
    add(E([0, Y(1.656), Z(.034)], [.059 * h, .06 * h, .065 * h], .035));         // midface
    add(sym(s => E([s * .05 * h, Y(1.668), Z(.06)], [.019, .015, .02], .025)));  // cheekbones
    add(E([0, Y(1.612), Z(.04)], [(F ? .047 : .055) * h, .034, .053 * h], .035)); // lower jaw
    add(sym(s => E([s * (F ? .047 : .053) * h, Y(1.62), Z(-.004)], [.013, .026, .021], .03))); // jaw angles
    add(E([0, Y(1.588), Z(.079)], [(F ? .017 : .021), .017, .018], .02));        // chin
    add(sym(s => SUB(E([s * .031 * h, Y(1.686), Z(.099)], [.015, .0085, .0075], .012)))); // eye sockets (shallow)
    add(sym(s => E([s * .031 * h, Y(1.685), Z(.087)], [.0115, .0105, .0115], .004)));   // eyeballs
    add(sym(s => C([s * .019 * h, Y(1.691), Z(.093)], [s * .043 * h, Y(1.691), Z(.089)], .0035, .003, .005))); // upper eyelids
    add(sym(s => C([s * .013 * h, Y(1.702), Z(.095)], [s * .05 * h, Y(1.704), Z(.08)], .0065, .0045, .014)));  // brows
    add(C([0, Y(1.692), Z(.096)], [0, Y(1.652), Z(.113)], .0062, .0102, .012));   // nose bridge
    add(E([0, Y(1.648), Z(.109)], [.013, .011, .013], .01));                      // nose tip
    add(sym(s => E([s * .012, Y(1.645), Z(.102)], [.0075, .0075, .0085], .007))); // nostril wings
    add(sym(s => SUB(E([s * .0075, Y(1.639), Z(.107)], [.0033, .0028, .004], .004)))); // nostrils
    add(SUB(C([0, Y(1.634), Z(.104)], [0, Y(1.625), Z(.102)], .0024, .0024, .006))); // philtrum
    add(E([0, Y(1.62), Z(.098)], [F ? .023 : .022, F ? .0085 : .0075, .011], .01)); // upper lip
    add(E([0, Y(1.607), Z(.096)], [F ? .021 : .02, F ? .0095 : .0085, .011], .01)); // lower lip
    add(SUB(C([-.021, Y(1.6135), Z(.107)], [.021, Y(1.6135), Z(.107)], .0022, .0022, .005))); // mouth line
    add(sym(s => E([s * .076 * h, Y(1.676), Z(-.012)], [.008, .029, .018], .012)));  // ears (brow to nose base)
    add(sym(s => C([s * .08 * h, Y(1.7), Z(-.012)], [s * .08 * h, Y(1.656), Z(-.02)], .0038, .0038, .006))); // ear helix
    if (!F) {
      add(E([0, Y(1.725), Z(-.014)], [.077 * h, .076 * h, .093 * h], .02));       // short hair: top of the head only
    } else {
      add(E([0, Y(1.716), Z(-.018)], [.078 * h, .086 * h, .094 * h], .02));     // hair volume
      add(E([0, Y(1.668), Z(-.07)], [.058 * h, .045, .04], .03));                // hair drawn back over the nape
      add(E([0, Y(1.664), Z(-.104)], [.029, .03, .024], .02));                   // low bun
    }

    /* ── Arms: relaxed, elbows slightly bent, palms toward the thighs ── */
    add(sym(s => {
      const a = q.arm, S = [s * q.sh, 1.38, -.01];
      const El = [s * (q.sh + .048), 1.38 - .285 * a, -.03], W = [s * (q.sh + .072), 1.38 - .53 * a, .018];
      const mid = t => lerp(S, El, t), fmid = t => lerp(El, W, t), hd = q.hand;
      // right hand (s = 1): palm toward −x, back toward +x, fingers down (−y), thumb toward the front (+z)
      const fingers = [[.03, .075, .0095], [.01, .083, .0098], [-.01, .078, .0092], [-.028, .062, .0081]].map(([z, len, r]) => {
        const kn = [W[0] + s * .002, W[1] - .1 * hd, W[2] + .005 + z * hd], L2 = len * hd, R = r * hd;
        const j1 = [kn[0] - s * .004, kn[1] - L2 * .46, kn[2] + .002], j2 = [kn[0] - s * .016, kn[1] - L2 * .82, kn[2] + .003];
        return [E(kn, [.012 * hd, .009, .0105 * hd], .008), C(kn, j1, R, R * .93, .004), C(j1, j2, R * .9, R * .78, .004)];
      });
      return [
        C(S, El, .047 * a * m, .036 * a, .03),
        E(off(mid(.5), [0, 0, .02]), [.037 * m, .075 * a, .035 * m], .03),   // biceps
        E(off(mid(.42), [0, 0, -.022]), [.037 * m, .085 * a, .034 * m], .03), // triceps
        E(off(mid(.25), [s * .01, 0, 0]), [.03 * m, .04, .03], .03),          // deltoid insertion
        E(El, [.034, .034, .032], .02),                                        // elbow
        E(off(El, [0, -.004, -.03]), [.012, .014, .01], .01),                  // olecranon
        C(El, W, .039 * a * m, .024 * a, .025),
        E(off(fmid(.28), [s * .012, 0, .008]), [.038 * m, .07 * a, .034 * m], .03), // brachioradialis / flexors
        E(off(fmid(.3), [-s * .008, 0, -.008]), [.03 * m, .06 * a, .028 * m], .03), // extensors
        E(W, [.024, .018, .023], .015),                                         // wrist
        E(off(W, [s * .002, -.055 * hd, .005]), [.0155 * hd, .05 * hd, .041 * hd], .016),   // palm
        E(off(W, [s * .008, -.096 * hd, .005]), [.01 * hd, .012, .04 * hd], .012),          // knuckle row (back of the hand)
        fingers,
        E(off(W, [-s * .007, -.04 * hd, .03 * hd]), [.013 * hd, .024 * hd, .015 * hd], .014), // thenar (thumb base)
        C(off(W, [-s * .006, -.03 * hd, .04 * hd]), off(W, [-s * .014, -.066 * hd, .058 * hd]), .0115 * hd, .0095 * hd, .01), // thumb metacarpal
        C(off(W, [-s * .014, -.066 * hd, .058 * hd]), off(W, [-s * .02, -.095 * hd, .06 * hd]), .0092 * hd, .0078 * hd, .006), // thumb
      ];
    }));

    /* ── Legs ── */
    add(sym(s => {
      const l = q.leg, H = [s * .09, .93, 0], K = [s * .094, .93 - .43 * l, .016], A = [s * .1, .085, -.016], fo = q.foot;
      const toeX = s * .11, toes = [[0, .0115, .13], [s * .021, .0085, .124], [s * .036, .0078, .118], [s * .049, .007, .112], [s * .06, .0065, .104]];
      return [
        C(H, K, (F ? .086 : .085) * m ** .5, .053, .04),
        E([s * .099, .93 - .19 * l, .036], [.066 * m, .14 * l, .056 * m], .04),   // rectus femoris / vastus lateralis
        E([s * .074, .93 - .37 * l, .038], [.038 * m, .052, .04], .03),           // vastus medialis (teardrop)
        E([s * .118, .93 - .2 * l, .0], [.03 * m, .12 * l, .045], .04),           // iliotibial band
        E([s * .098, .93 - .2 * l, -.032], [.058 * m, .13 * l, .05 * m], .04),    // hamstrings
        E([s * .05, .84, -.002], [.042, .09, .056], .04),                          // adductors
        E(off(K, [0, 0, .012]), [.045, .046, .042], .025),                         // knee
        E(off(K, [0, .005, .05]), [.022, .027, .011], .015),                       // kneecap
        E(off(K, [0, -.04, .045]), [.014, .02, .01], .012),                        // patellar tendon
        C(K, A, .046, .026, .025),                                                 // lower leg core
        E([s * .104, .405, -.03], [.029 * m, .082, .033 * m], .04),               // lateral gastrocnemius (higher)
        E([s * .085, .39, -.032], [.032 * m, .088, .035 * m], .04),               // medial gastrocnemius
        E([s * .096, .285, -.024], [.036 * m, .075, .028], .045),                 // soleus
        C([s * .097, .22, -.036], [s * .098, .075, -.044], .011, .0095, .035),    // Achilles tendon
        E([s * .098, .33, .026], [.019, .11, .015], .03),                          // shin (tibialis)
        E([s * .12, .086, -.018], [.0085, .012, .0095], .016),                     // outer ankle bone
        E([s * .077, .093, -.014], [.0085, .012, .0095], .016),                    // inner ankle bone
        E(A, [.026, .026, .027], .02),                                             // ankle
        E([s * .098, .036, -.058], [.028 * fo, .033, .03 * fo], .025),             // heel
        E([s * .104, .017, .03 * fo], [.037 * fo, .017, .1 * fo], .03),           // sole (flat on the floor)
        C([s * .098, .06, -.012], [s * .108, .03, .1 * fo], .029 * fo, .019 * fo, .035), // instep
        E([s * .11, .022, .1 * fo], [.041 * fo, .019, .03 * fo], .025),            // ball of the foot
        [[.083, .0115, .148], [.102, .009, .146], [.117, .0085, .14], [.13, .008, .133], [.142, .0072, .124]]
          .map(([x, r, z]) => E([s * x, .016, z * fo], [r * fo, .0105, .016 * fo], .009)), // toes, big toe on the inside
      ];
    }));
    return P;
  }

  function sdf(P, x, y, z) {
    let d = 1e9;
    for (let i = 0, n = P.length; i < n; i++) {
      const p = P[i];
      const cx = x - p.c0, cy = y - p.c1, cz = z - p.c2, cd = Math.sqrt(cx * cx + cy * cy + cz * cz) - p.br;
      if (p.sub ? cd > p.k : cd > d + p.k) continue;
      let di;
      if (p.t === 0) {
        const qx = cx * p.i0, qy = cy * p.i1, qz = cz * p.i2;
        const k0 = Math.sqrt(qx * qx + qy * qy + qz * qz);
        const k1 = Math.sqrt(qx * qx * p.j0 + qy * qy * p.j1 + qz * qz * p.j2);
        di = k1 < 1e-9 ? -p.rmin : k0 * (k0 - 1) / k1;
      } else {
        const ax = x - p.a0, ay = y - p.a1, az = z - p.a2;
        let h = (ax * p.b0 + ay * p.b1 + az * p.b2) * p.il2; h = h < 0 ? 0 : h > 1 ? 1 : h;
        const dx = ax - p.b0 * h, dy = ay - p.b1 * h, dz = az - p.b2 * h;
        di = Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.r1 + (p.r2 - p.r1) * h);
      }
      const k = p.k;
      if (p.sub) { const hh = Math.max(k - Math.abs(-di - d), 0) / k; d = Math.max(d, -di) + hh * hh * k * .25; }
      else { const hh = Math.max(k - Math.abs(d - di), 0) / k; d = Math.min(d, di) - hh * hh * k * .25; }
    }
    return d;
  }

  function build(F, s = .006) {
    const P = prims(F), x0 = -.46, y0 = -.02, z0 = -.2;
    const nx = Math.ceil(.92 / s) + 1, ny = Math.ceil(1.86 / s) + 1, nz = Math.ceil(.42 / s) + 1;
    const G = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
    // Narrow band: evaluate 4×4×4 blocks only near the surface, each with the few primitives that can reach it.
    const B = 4, bs = B * s, bR = bs * Math.sqrt(3) / 2 * 1.5;
    const boundDist = (p, x, y, z) => { const a = x - p.c0, b = y - p.c1, c = z - p.c2; return Math.sqrt(a * a + b * b + c * c) - p.br; };
    for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
      const cxp = x0 + (bi + B / 2) * s, cyp = y0 + (bj + B / 2) * s, czp = z0 + (bk + B / 2) * s;
      const dc = sdf(P, cxp, cyp, czp);
      const ie = Math.min(nx, bi + B + 1), je = Math.min(ny, bj + B + 1), ke = Math.min(nz, bk + B + 1);
      if (Math.abs(dc) > bR + s) { for (let k = bk; k < ke; k++) for (let j = bj; j < je; j++) for (let i = bi; i < ie; i++) G[id(i, j, k)] = dc; continue; }
      const sub = P.filter(p => { const bd = boundDist(p, cxp, cyp, czp) - bR; return p.sub ? bd <= p.k : bd <= dc + bR + p.k; });
      for (let k = bk; k < ke; k++) for (let j = bj; j < je; j++) for (let i = bi; i < ie; i++) G[id(i, j, k)] = sdf(sub, x0 + i * s, y0 + j * s, z0 + k * s);
    }
    // surface nets
    const cx = nx - 1, cy = ny - 1, cz = nz - 1, cid = (i, j, k) => i + cx * (j + cy * k);
    const cellV = new Int32Array(cx * cy * cz).fill(-1);
    const pos = [], CO = [], ED = [];
    for (let n = 0; n < 8; n++) CO.push([n & 1, (n >> 1) & 1, (n >> 2) & 1]);
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) ED.push([a, a | b]);
    const v = new Float32Array(8);
    let count = 0;
    for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
      let mask = 0;
      for (let n = 0; n < 8; n++) { v[n] = G[id(i + CO[n][0], j + CO[n][1], k + CO[n][2])]; if (v[n] < 0) mask |= 1 << n; }
      if (mask === 0 || mask === 255) continue;
      let px = 0, py = 0, pz = 0, mm = 0;
      for (const [a, b] of ED) {
        if ((v[a] < 0) === (v[b] < 0)) continue;
        const t = v[a] / (v[a] - v[b]);
        px += CO[a][0] + t * (CO[b][0] - CO[a][0]); py += CO[a][1] + t * (CO[b][1] - CO[a][1]); pz += CO[a][2] + t * (CO[b][2] - CO[a][2]); mm++;
      }
      pos.push(x0 + (i + px / mm) * s, y0 + (j + py / mm) * s, z0 + (k + pz / mm) * s);
      cellV[cid(i, j, k)] = count++;
    }
    const ix = [], dims = [nx, ny, nz];
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const p = [i, j, k], g0 = G[id(i, j, k)];
      for (let ax = 0; ax < 3; ax++) {
        const qq = p.slice(); qq[ax]++;
        if (qq[ax] >= dims[ax]) continue;
        const g1 = G[id(qq[0], qq[1], qq[2])];
        if ((g0 < 0) === (g1 < 0)) continue;
        const u = (ax + 1) % 3, w = (ax + 2) % 3;
        if (p[u] < 1 || p[w] < 1 || p[u] > dims[u] - 2 || p[w] > dims[w] - 2) continue;
        const cell = (du, dw) => { const c = p.slice(); c[u] -= du; c[w] -= dw; return cellV[cid(c[0], c[1], c[2])]; };
        const a = cell(1, 1), b = cell(0, 1), c = cell(0, 0), d = cell(1, 0);
        if (a < 0 || b < 0 || c < 0 || d < 0) continue;
        if (g0 < 0) ix.push(a, b, c, a, c, d); else ix.push(a, c, b, a, d, c);
      }
    }
    const N = count, P3 = new Float32Array(pos);
    // Taubin smoothing (shrink-free): removes grid stair-steps while keeping muscle volume
    const deg = new Uint16Array(N), nb = [];
    { const seen = new Set();
      for (let t = 0; t < ix.length; t += 3) for (let e = 0; e < 3; e++) {
        const a = ix[t + e], b = ix[t + (e + 1) % 3], key = a < b ? a * N + b : b * N + a;
        if (seen.has(key)) continue; seen.add(key); nb.push(a, b); deg[a]++; deg[b]++;
      } }
    const acc = new Float32Array(N * 3);
    const pass = lam => {
      acc.fill(0);
      for (let e = 0; e < nb.length; e += 2) { const a = nb[e] * 3, b = nb[e + 1] * 3;
        acc[a] += P3[b]; acc[a + 1] += P3[b + 1]; acc[a + 2] += P3[b + 2]; acc[b] += P3[a]; acc[b + 1] += P3[a + 1]; acc[b + 2] += P3[a + 2]; }
      for (let i = 0; i < N; i++) { const dg = deg[i]; if (!dg) continue; const o = i * 3;
        P3[o] += lam * (acc[o] / dg - P3[o]); P3[o + 1] += lam * (acc[o + 1] / dg - P3[o + 1]); P3[o + 2] += lam * (acc[o + 2] / dg - P3[o + 2]); }
    };
    for (let it = 0; it < 3; it++) { pass(.5); pass(-.53); }
    // trilinear field sampling (normals and ambient occlusion come from the field, not the mesh)
    const gi = (i, j, k) => G[(i < 0 ? 0 : i >= nx ? nx - 1 : i) + nx * ((j < 0 ? 0 : j >= ny ? ny - 1 : j) + ny * (k < 0 ? 0 : k >= nz ? nz - 1 : k))];
    const field = (x, y, z) => {
      const fx = (x - x0) / s, fy = (y - y0) / s, fz = (z - z0) / s, i = Math.floor(fx), j = Math.floor(fy), k = Math.floor(fz), u = fx - i, w = fy - j, t = fz - k;
      const c00 = gi(i, j, k) * (1 - u) + gi(i + 1, j, k) * u, c10 = gi(i, j + 1, k) * (1 - u) + gi(i + 1, j + 1, k) * u;
      const c01 = gi(i, j, k + 1) * (1 - u) + gi(i + 1, j, k + 1) * u, c11 = gi(i, j + 1, k + 1) * (1 - u) + gi(i + 1, j + 1, k + 1) * u;
      return (c00 * (1 - w) + c10 * w) * (1 - t) + (c01 * (1 - w) + c11 * w) * t;
    };
    const nor = new Float32Array(N * 3), ao = new Float32Array(N), e = s;
    let maxY = 0;
    for (let n = 0; n < N; n++) {
      const o = n * 3, X = P3[o], Yv = P3[o + 1], Zv = P3[o + 2];
      if (Yv > maxY) maxY = Yv;
      const gx = field(X + e, Yv, Zv) - field(X - e, Yv, Zv), gy = field(X, Yv + e, Zv) - field(X, Yv - e, Zv), gz = field(X, Yv, Zv + e) - field(X, Yv, Zv - e);
      const l = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1, nX = gx / l, nY = gy / l, nZ = gz / l;
      nor[o] = nX; nor[o + 1] = nY; nor[o + 2] = nZ;
      // ambient occlusion: how much the field "closes in" along the normal
      let occ = 0, wsum = 0;
      for (const [dd, wt] of [[.008, 1], [.018, .8], [.032, .6], [.05, .4]]) {
        const f = field(X + nX * dd, Yv + nY * dd, Zv + nZ * dd);
        occ += wt * Math.max(0, (dd - f) / dd); wsum += wt;
      }
      ao[n] = Math.max(.2, 1 - 1.35 * occ / wsum);
    }
    return { pos: P3, nor, ao, ix: new Uint32Array(ix), maxY };
  }
  return { build, prims };
}

/* Mesh is built off the main thread (Web Worker from a blob URL), with a main-thread fallback. */
const Body = (() => {
  const cache = {}, pending = {};
  let worker = null;
  const local = sex => bodyKernel().build(sex === 'F');
  try {
    const src = `const K = (${bodyKernel.toString()})(); onmessage = e => { const m = K.build(e.data === 'F'); postMessage({ sex: e.data, m }, [m.pos.buffer, m.nor.buffer, m.ao.buffer, m.ix.buffer]); };`;
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    worker.onmessage = e => { const p = pending[e.data.sex]; delete pending[e.data.sex]; p && p(e.data.m); };
    worker.onerror = () => { worker = null; Object.keys(pending).forEach(s => { const p = pending[s]; delete pending[s]; p(local(s)); }); };
  } catch (e) { worker = null; }
  function get(sex) {
    if (!cache[sex]) cache[sex] = new Promise(res => {
      if (worker) { pending[sex] = res; worker.postMessage(sex); }
      else setTimeout(() => res(local(sex)), 30);
    });
    return cache[sex];
  }
  return { get, preload() { get('M'); get('F'); } };
})();

const Holo = (() => {
  const T = window.THREE;
  let renderer = null, scene, camera, spin, body, figure, scanDisc, scanEdge, rings = [], particles, marker, ro, raf = 0, failed = !T;
  let curSex = null, baseH = 1.8, last = 0;
  const cur = { wf: 1, h: 1.75 }, tgt = { wf: 1, h: 1.75 };
  let rot = 0.5, rotT = 0.5, drag = null, lastTouch = 0, revealT = 1;
  const U = T ? { uTime: { value: 0 }, uReveal: { value: 9 }, uWf: { value: 1 }, uPR: { value: 1 } } : null;

  const DEFORM = `
    uniform float uWf; uniform float uTime;
    vec3 deform(vec3 p, inout vec3 n){
      float k = mix(0.1, 1.0, smoothstep(1.56, 1.40, p.y)) * mix(0.8, 1.0, smoothstep(0.8, 1.0, p.y));
      float s = 1.0 + (uWf - 1.0) * k;
      float belly = (uWf - 1.0) * 0.06 * exp(-pow((p.y - 1.08) * 6.0, 2.0)) * smoothstep(0.0, 0.08, p.z) * step(abs(p.x), 0.16);
      p.xz *= s; p.z += belly; n.xz /= s;
      float seed = floor(uTime * 7.0);
      float g = step(0.93, fract(sin(seed * 12.9898) * 43758.5453));
      float bandY = fract(sin(seed * 78.233) * 43758.5453) * 1.8;
      p.x += g * 0.018 * step(abs(p.y - bandY), 0.035);
      return p;
    }`;
  const VS = DEFORM + `
    attribute float ao; varying float vAO;
    varying vec3 vN; varying vec3 vV; varying float vY;
    void main(){ vAO = ao; vec3 n = normal; vec3 p = deform(position, n);
      vec4 wp = modelMatrix * vec4(p, 1.0); vY = wp.y; vec4 mv = viewMatrix * wp;
      vV = normalize(-mv.xyz); vN = normalize(normalMatrix * n); gl_Position = projectionMatrix * mv; }`;
  const FS = `
    uniform float uTime; uniform float uReveal; varying vec3 vN; varying vec3 vV; varying float vY; varying float vAO;
    void main(){
      if (vY > uReveal) discard;
      vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
      float ndv = abs(dot(n, normalize(vV)));
      float fr = pow(1.0 - ndv, 2.2);                                   // rim light
      vec3 V = normalize(vV), Lk = normalize(vec3(-0.35, 0.55, 0.75));
      float dif = max(dot(n, Lk), 0.0) * 0.8 + max(dot(n, normalize(vec3(0.6, 0.2, 0.5))), 0.0) * 0.25;   // key + fill: muscle forms read
      float spec = pow(max(dot(n, normalize(Lk + V)), 0.0), 28.0);                                      // soft highlight on curved forms
      float occ = mix(0.3, 1.0, vAO);                                                                   // baked ambient occlusion: folds read as depth
      float f = vY * 90.0; float w = fwidth(f);
      float line = 1.0 - smoothstep(w * 0.5, w * 1.5, min(fract(f), 1.0 - fract(f)));   // scan contours, 11 mm apart
      float sweepY = mod(uTime * 0.5, 2.8) - 0.3;
      float sweep = exp(-pow((vY - sweepY) * 16.0, 2.0));
      float edge = smoothstep(0.05, 0.0, uReveal - vY);
      float flick = 0.95 + 0.05 * sin(uTime * 31.0) * sin(uTime * 7.0);
      float face = gl_FrontFacing ? 1.0 : 0.3;                          // back faces dimmer = readable volume
      vec3 base = vec3(0.894, 0.341, 0.180), rim = vec3(1.0, 0.87, 0.78);
      vec3 col = mix(base, rim, clamp(fr * 0.95 + dif * 0.4 + spec * 0.6 + sweep * 0.8 + edge, 0.0, 1.0));
      float a = (0.03 + fr * 0.7 + dif * 0.22 + spec * 0.25 + line * (0.06 + fr * 0.18) + sweep * 0.45 + edge * 1.5) * face * occ;
      a = clamp(a * flick, 0.0, 1.0);
      gl_FragColor = vec4(col * a, a);
    }`;
  const PVS = DEFORM + `
    uniform float uPR; varying float vY;
    void main(){ vec3 n = normal; vec3 p = deform(position, n); vec4 wp = modelMatrix * vec4(p, 1.0); vY = wp.y;
      gl_Position = projectionMatrix * viewMatrix * wp; gl_PointSize = 1.1 * uPR; }`;
  const PFS = `
    uniform float uTime; uniform float uReveal; varying float vY;
    void main(){ if (vY > uReveal) discard; float sweepY = mod(uTime * 0.5, 2.8) - 0.3; float sweep = exp(-pow((vY - sweepY) * 16.0, 2.0));
      float a = 0.05 + sweep * 0.5; gl_FragColor = vec4(vec3(1.0, 0.7, 0.55) * a, a); }`;

  const add = { transparent: true, depthWrite: false, blending: T && T.AdditiveBlending, premultipliedAlpha: true };
  const glow = (color, opacity) => new T.MeshBasicMaterial({ color, opacity, side: T.DoubleSide, ...add });

  function init() {
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); }
    catch (e) { failed = true; return; }
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr); U.uPR.value = pr; renderer.setClearColor(0x000000, 0);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(30, 1, .1, 50);
    camera.position.set(0, 1.1, 5.2); camera.lookAt(0, .98, 0);
    spin = new T.Group(); scene.add(spin);
    body = new T.Group(); spin.add(body);

    [[.4, .415, .6], [.5, .505, .35], [.6, .602, .2]].forEach(([a, b, o], i) => {
      const r = new T.Mesh(new T.RingGeometry(a, b, 96, 1, 0, i === 1 ? Math.PI * 1.55 : Math.PI * 2), glow(0xE4572E, o));
      r.rotation.x = -Math.PI / 2; r.position.y = .003 + i * .002; scene.add(r); rings.push(r);
    });
    const disc = new T.Mesh(new T.CircleGeometry(.4, 64), new T.ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float a = (1.0 - d) * 0.22 + smoothstep(0.02, 0.0, abs(fract(d * 6.0) - 0.5) - 0.46) * 0.06; gl_FragColor = vec4(vec3(0.894,0.341,0.18) * a, a); }',
      side: T.DoubleSide, ...add }));
    disc.rotation.x = -Math.PI / 2; scene.add(disc);
    const beam = new T.Mesh(new T.CylinderGeometry(.42, .42, 2.5, 64, 1, true), new T.ShaderMaterial({
      uniforms: { uTime: U.uTime },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform float uTime; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 2.6) * 0.09 * (0.7 + 0.3 * sin(vUv.x * 90.0 + uTime * 1.5)); gl_FragColor = vec4(vec3(0.894,0.341,0.18) * a, a); }',
      side: T.DoubleSide, ...add }));
    beam.position.y = 1.25; scene.add(beam);
    scanDisc = new T.Mesh(new T.CircleGeometry(.5, 64), glow(0xE4572E, .04)); scanDisc.rotation.x = -Math.PI / 2; scene.add(scanDisc);
    scanEdge = new T.Mesh(new T.RingGeometry(.495, .505, 96), glow(0xFFB08F, .5)); scanEdge.rotation.x = -Math.PI / 2; scene.add(scanEdge);

    const pts = [new T.Vector3(.75, 0, 0), new T.Vector3(.75, 2.1, 0)];
    for (let i = 0; i <= 21; i++) { const y = i / 10, w = i % 5 === 0 ? .07 : .035; pts.push(new T.Vector3(.75, y, 0), new T.Vector3(.75 + w, y, 0)); }
    scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xA9AEC2, transparent: true, opacity: .3 })));
    marker = new T.Mesh(new T.PlaneGeometry(.55, .005), glow(0xE4572E, .9)); marker.position.x = .5; scene.add(marker);

    const N = 180, pp = new Float32Array(N * 3); particles = { sp: new Float32Array(N) };
    for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * .48; pp[i * 3] = Math.cos(a) * r; pp[i * 3 + 1] = Math.random() * 2.3; pp[i * 3 + 2] = Math.sin(a) * r; particles.sp[i] = .08 + Math.random() * .25; }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3));
    particles.obj = new T.Points(pg, new T.PointsMaterial({ color: 0xFF9B78, size: .014, opacity: .7, ...add }));
    scene.add(particles.obj);

    const c = renderer.domElement;
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Astronaut hologram. Drag to rotate.');
    c.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: rotT }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (drag) { rotT = drag.r + (e.clientX - drag.x) * .012; lastTouch = performance.now(); } });
    const up = () => { drag = null; lastTouch = performance.now(); };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  }

  let want = null, hostEl = null;
  function setScan(on) { const s = hostEl && hostEl.querySelector('.holo-scan'); if (s) s.hidden = !on; }
  function rebuild(sex) {
    want = sex; curSex = sex; setScan(true);
    Body.get(sex).then(m => {
      if (want !== sex) return;
      if (figure) { body.remove(figure); figure.children.forEach(o => o.geometry.dispose()); }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(m.pos, 3));
      g.setAttribute('normal', new T.BufferAttribute(m.nor, 3));
      g.setAttribute('ao', new T.BufferAttribute(m.ao, 1));
      g.setIndex(new T.BufferAttribute(m.ix, 1));
      const pg = new T.BufferGeometry();
      pg.setAttribute('position', new T.BufferAttribute(m.pos, 3));
      pg.setAttribute('normal', new T.BufferAttribute(m.nor, 3));
      figure = new T.Group();
      figure.add(new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, side: T.DoubleSide, extensions: { derivatives: true }, ...add })));
      figure.add(new T.Points(pg, new T.ShaderMaterial({ uniforms: U, vertexShader: PVS, fragmentShader: PFS, ...add })));
      body.add(figure); baseH = m.maxY; setScan(false);
      revealT = RM ? 1 : 0; U.uReveal.value = RM ? 9 : -.1;
    });
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((t - (last || t)) / 1000, .05); last = t;
    U.uTime.value += dt;
    if (revealT < 1) { revealT = Math.min(1, revealT + dt / 1.3); U.uReveal.value = -.1 + (1 - Math.pow(1 - revealT, 2)) * 2.6; } else U.uReveal.value = 9;
    const k = Math.min(1, dt * 4);
    cur.wf += (tgt.wf - cur.wf) * k; cur.h += (tgt.h - cur.h) * k;
    U.uWf.value = cur.wf;
    body.scale.setScalar(cur.h / baseH);
    marker.position.y = cur.h;
    if (!RM && !drag && t - lastTouch > 2500) rotT += dt * .3;
    rot += (rotT - rot) * Math.min(1, dt * 8);
    spin.rotation.y = rot;
    rings[0].rotation.z += dt * .25; rings[1].rotation.z -= dt * .45; rings[2].rotation.z += dt * .12;
    const sy = ((U.uTime.value * .5) % 2.8) - .3, on = sy > 0 && sy < cur.h + .05;
    scanDisc.position.y = scanEdge.position.y = Math.max(.01, sy);
    scanEdge.material.opacity = on ? .4 : 0; scanDisc.material.opacity = on ? .035 : 0;
    const p = particles.obj.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { let y = p.getY(i) + particles.sp[i] * dt; if (y > 2.3) y = 0; p.setY(i, y); }
    p.needsUpdate = true;
    renderer.render(scene, camera);
  }

  function resize(el) {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < .75 ? 35 : 30; camera.updateProjectionMatrix();
  }

  return {
    mount(el) {
      if (!el) return;
      if (!renderer && !failed) init();
      if (failed) { el.insertAdjacentHTML('beforeend', '<div class="holo-fallback">The 3D simulation needs WebGL, which this browser does not provide. Profile data still works normally.</div>'); return; }
      hostEl = el; el.prepend(renderer.domElement);
      if (!el.querySelector('.holo-scan')) el.insertAdjacentHTML('beforeend', '<div class="holo-scan" hidden><i></i>Scanning body…</div>');
      setScan(!figure || want !== curSex);
      ro && ro.disconnect(); ro = new ResizeObserver(() => resize(el)); ro.observe(el); resize(el);
      if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
    },
    unmount() { if (raf) cancelAnimationFrame(raf); raf = 0; ro && ro.disconnect(); },
    replay() { if (U && figure && !RM) { revealT = 0; U.uReveal.value = -.1; } },
    set({ sex, weight, height }) {
      if (failed || !renderer) return;
      const h = height > 0 ? Math.min(Math.max(height, 130), 215) : 175, w = weight > 0 ? weight : 70;
      const bmi = w / Math.pow(h / 100, 2);
      tgt.wf = Math.min(1.75, Math.max(.72, Math.pow(bmi / 22.5, .85)));
      tgt.h = h / 100;
      if (sex !== curSex) { const first = curSex === null; rebuild(sex); Body.preload(); if (first) { cur.wf = tgt.wf; cur.h = tgt.h; } }
    },
  };
})();


/* ═══════════ Splash: logo, one line, one action. Launch = the rocket flies into the menu logo (~1.2 s) ═══════════ */
const Splash = (() => {
  const el = document.getElementById('splash'), bg = document.getElementById('spBg');
  const sc = document.getElementById('stars'), fc = document.getElementById('fx');
  const sx = sc.getContext('2d'), fx = fc.getContext('2d');
  const rk = document.getElementById('rk'), key = document.getElementById('key'), brand = document.getElementById('brand');
  let W = 0, H = 0, stars = [], raf = 0, last = 0, onDone = null;
  let phase = 'idle', t = 0, r0 = null, r1 = null, trail = [], doneCalled = false, bgFaded = false, finished = false;
  const IGNITE = 0.2, FLIGHT = 0.9, FADE_AT = 0.55;

  function size() {
    const r = Math.min(window.devicePixelRatio || 1, 2);
    W = el.clientWidth; H = el.clientHeight;
    for (const [c, x] of [[sc, sx], [fc, fx]]) { c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); }
    // sparse, static-looking field: ~1 star per 14,000 px², no twinkle
    const n = Math.round(Math.min(110, Math.max(40, W * H / 14000)));
    stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() < .85 ? .6 + Math.random() * .5 : 1.2, a: .25 + Math.random() * .45 }));
  }
  function drawStars(dt) {
    sx.clearRect(0, 0, W, H);
    for (const s of stars) {
      if (!RM) { s.y += dt * 4 * s.r; if (s.y > H + 2) { s.y = -2; s.x = Math.random() * W; } }   // very slow drift
      sx.globalAlpha = s.a; sx.fillStyle = '#F4F1E8'; sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 7); sx.fill();
    }
    sx.globalAlpha = 1;
  }
  const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const bez = (p0, p1, p2, p3, u) => { const v = 1 - u; return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3; };

  function placeRocket(p) {
    // cubic path, nose up the whole way: rise first, then drift toward the menu logo and ease in from below
    const tx = r1.left - r0.left, ty = r1.top - r0.top, up = Math.max(Math.abs(ty), H * .2);
    const x = bez(0, 0, tx, tx, p), y = bez(0, Math.min(.55 * ty, -.2 * H), ty + .35 * up, ty, p);
    const s = 1 + (r1.height / r0.height - 1) * smooth(.15, 1, p);
    rk.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  }
  function drawTrail(now) {
    fx.clearRect(0, 0, W, H);
    const LIFE = el.classList.contains('reveal') ? .25 : .35;
    trail = trail.filter(q => now - q.t < LIFE);
    fx.lineCap = 'round';
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i], age = (now - b.t) / LIFE;
      fx.strokeStyle = `rgba(255, ${Math.round(231 - 120 * age)}, ${Math.round(194 - 150 * age)}, ${(1 - age) * .9})`;
      fx.lineWidth = Math.max(.5, b.w * (1 - age));
      fx.beginPath(); fx.moveTo(a.x, a.y); fx.lineTo(b.x, b.y); fx.stroke();
    }
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (el.hidden) return;
    if (!W || !H || W !== el.clientWidth || H !== el.clientHeight) size();
    const dt = Math.min((now - (last || now)) / 1000, .04); last = now;
    drawStars(dt);
    if (phase === 'idle') { fx.clearRect(0, 0, W, H); return; }
    t += dt;
    const sec = now / 1000;
    if (phase === 'ignite') {
      const v = RM ? 0 : 1.2 * Math.min(1, t / IGNITE);            // light vibration while the engine lights
      rk.style.transform = `translate(${(Math.random() - .5) * 2 * v}px, ${(Math.random() - .5) * 2 * v}px)`;
      if (t >= IGNITE) { phase = 'flight'; t = 0; rk.style.transform = ''; }
    } else if (phase === 'flight') {
      const p = ease(Math.min(1, t / FLIGHT));
      placeRocket(p);
      const r = rk.getBoundingClientRect();
      trail.push({ x: r.left + r.width / 2, y: r.bottom - r.height * .06, w: Math.max(1, r.width * .1), t: sec });
      if (!doneCalled && t >= FADE_AT - IGNITE) { doneCalled = true; onDone && onDone(); document.body.classList.add('entering'); }
      if (!bgFaded && t >= FADE_AT - IGNITE + .05) { bgFaded = true; el.classList.add('reveal'); }
      if (t >= FLIGHT) { phase = 'docked'; t = 0; dock(); }
    } else if (phase === 'docked') {
      if (t > .35) finish();
    }
    drawTrail(sec);
  }
  function dock() {
    brand.classList.remove('docking');
    brand.classList.add('docked');
    rk.style.opacity = 0;
    setTimeout(() => brand.classList.remove('docked'), 600);
  }
  function start() {
    if (phase !== 'idle' || el.hidden || finished) return;
    if (!W || !H) size();
    const target = brand.querySelector('.lg-rocket');
    r0 = rk.getBoundingClientRect(); r1 = target ? target.getBoundingClientRect() : { left: 24, top: 24, height: r0.height * .2 };
    rk.style.transformOrigin = '0 0';
    brand.classList.add('docking');
    phase = 'ignite'; t = 0; el.classList.add('running');
  }
  function finish() {
    if (finished) return;
    finished = true;
    if (!doneCalled) { doneCalled = true; onDone && onDone(); }
    brand.classList.remove('docking');
    document.body.classList.remove('locked');
    el.classList.add('reveal');
    setTimeout(() => {
      el.hidden = true; cancelAnimationFrame(raf); raf = 0;
      document.body.classList.remove('entering');
      el.classList.remove('running', 'reveal');
      rk.style.transform = ''; rk.style.opacity = ''; rk.style.transformOrigin = '';
    }, 300);
  }
  function open(cb, telemetry) {
    onDone = cb;
    if (telemetry) document.getElementById('spTel').textContent = telemetry;
    el.hidden = false; el.classList.remove('running', 'reveal');
    document.body.classList.add('locked');
    phase = 'idle'; t = 0; trail = []; doneCalled = bgFaded = finished = false;
    rk.style.transform = ''; rk.style.opacity = ''; rk.style.transformOrigin = '';
    size(); last = 0; if (!raf) raf = requestAnimationFrame(frame);
    el.focus({ preventScroll: true });
  }
  window.addEventListener('keydown', e => {
    if (el.hidden) return;
    if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); key.classList.add('down'); if (!e.repeat) start(); }
    else if (e.key === 'Escape' && phase === 'idle') finish();
  });
  window.addEventListener('keyup', e => { if (e.code === 'Space' || e.key === ' ') key.classList.remove('down'); });
  el.addEventListener('pointerdown', () => start());
  window.addEventListener('resize', () => { if (!el.hidden && phase === 'idle') size(); });
  raf = requestAnimationFrame(frame);
  return { open };
})();

/* ═══════════ 3D header logo: orbiting planet ═══════════ */
(() => {
  const E = { cx: 499.04, cy: 165.83, a: 496.80, b: 124.51, ang: 168.721 * Math.PI / 180, r: 21.35 };   // fitted to the NBE mark (1000 × 334 viewBox)
  const back = document.getElementById('lgBack'), front = document.getElementById('lgFront'), NS = 'http://www.w3.org/2000/svg';
  const N = 1, dots = [];   // one static planet: no looping motion in the header (calmer for crew screens)
  for (let i = 0; i < N; i++) {
    const mk = svg => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'lg-dot' + (i ? ' trail' : '')); svg.appendChild(c); return c; };
    dots.push({ b: mk(back), f: mk(front) });
  }
  const ca = Math.cos(E.ang), sa = Math.sin(E.ang), slope = Math.tan(E.ang);
  const at = th => ({ x: E.cx + E.a * Math.cos(th) * ca - E.b * Math.sin(th) * sa, y: E.cy + E.a * Math.cos(th) * sa + E.b * Math.sin(th) * ca });
  // start where the planet sits in the original logo
  let th0 = 0, best = 1e9;
  for (let t = 0; t < Math.PI * 2; t += .01) { const p = at(t), d = Math.hypot(p.x - 943.9, p.y - 27.8); if (d < best) { best = d; th0 = t; } }
  // static planet where the original logo has it (full size, in front of the ring)
  const p = at(th0), d = dots[0];
  d.f.setAttribute('cx', p.x); d.f.setAttribute('cy', p.y); d.f.setAttribute('r', E.r); d.b.style.opacity = 0;
})();



/* ═══════════ UI ═══════════ */
const $app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
const I = {
  skip: svg('<path d="M5 5l8 7-8 7z"/><path d="M19 5v14"/>'),
  dashboard: svg('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
  checkin: svg('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>'),
  act: svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  ground: svg('<path d="M4 10a8 8 0 0 0 10 10z"/><path d="M9 15l3-3"/><path d="M14 4a6 6 0 0 1 6 6M14 8a2 2 0 0 1 2 2"/>'),
  about: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
  ok: svg('<path d="M5 12l5 5 9-10"/>', 'stroke-width="2.6"'),
  watch: svg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  act2: svg('<path d="M12 3L2 21h20z"/><path d="M12 10v4M12 17.5v.5"/>', 'stroke-width="2.4"'),
  bone: svg('<path d="M8.5 6.5a2.5 2.5 0 1 0-3 3l9 9a2.5 2.5 0 1 0 3-3"/><path d="M5.5 9.5a2.5 2.5 0 1 1 3-3l9 9a2.5 2.5 0 1 1-3 3"/>'),
  mass: svg('<path d="M6 20h12l-1.5-11h-9z"/><circle cx="12" cy="6" r="2.5"/><path d="M10 14l2-2"/>'),
  hydration: svg('<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>'),
  mind: svg('<path d="M12 3a6 6 0 0 0-6 6c0 2.2 1 3.4 2 4.4V17h8v-3.6c1-1 2-2.2 2-4.4a6 6 0 0 0-6-6z"/><path d="M10 21h4"/>'),
  rocket: svg('<path d="M12 2c3 3 4 6 4 10v5H8v-5c0-4 1-7 4-10z"/><path d="M8 13l-3 4v3l3-3M16 13l3 4v3l-3-3"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  repeat: svg('<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>'),
  star: svg('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
  moon: svg('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  check: svg('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  unlock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>'),
  signout: svg('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>'),
  eye: svg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  back: svg('<path d="M20 6H9l-6 6 6 6h11a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1z"/><path d="M12 10l4 4M16 10l-4 4"/>'),
  immune: svg('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  heart: svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M5 12h3l2-3 3 6 2-3h4"/>'),
  supply: svg('<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'),
  drag: '<svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3L1 7l4 4M21 3l4 4-4 4M1 7h24"/></svg>',
};
const stateIcon = s => s === 'ok' ? I.ok : s === 'watch' ? I.watch : s === 'na' ? I.about : I.act2;
const badge = s => `<span class="st ${s}">${stateIcon(s)}${STATE_WORD[s]}</span>`;
const face = n => { const c = (n - 3) * 2.2; return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="16" cy="16" r="13"/><circle cx="11.5" cy="13" r="1.3" fill="currentColor" stroke="none"/><circle cx="20.5" cy="13" r="1.3" fill="currentColor" stroke="none"/><path d="M10 21 Q16 ${21 + c} 22 21"/></svg>`; };
const bowl = n => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 15h24a12 10 0 0 1-24 0z"/><path d="M9 27h14"/>${Array.from({ length: n }, (_, i) => `<circle cx="${8 + i * 4}" cy="${12 - (i % 2) * 2}" r="1.6" fill="currentColor" stroke="none"/>`).join('')}</svg>`;
const initials = n => (n || 'A').split(/\s+/).filter(w => w && !/^dr\.?$/i.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'A';
// Body mass and height: US customary (lb, ft/in) by default, metric on request. Stored in kg and cm for NASA's equations.
const LB_PER_KG = 2.20462262, CM_PER_IN = 2.54;
const US = () => ((S && S.profile && S.profile.units) || 'us') === 'us';
const ftIn = cm => { const t = Math.round(cm / CM_PER_IN); return [Math.floor(t / 12), t % 12]; };
const fmtMass = (kg, d = 0) => !(+kg) ? '–' : US() ? `${fmt(kg * LB_PER_KG, d)} lb` : `${fmt(kg, d || (kg % 1 ? 1 : 0))} kg`;
const fmtHeight = cm => !(+cm) ? '–' : US() ? (([f, i]) => `${f} ft ${i} in`)(ftIn(+cm)) : `${fmt(cm)} cm`;
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };

const ROUTES = [
  { id: 'dashboard', label: 'Dashboard', icon: I.dashboard },
  { id: 'checkin', label: 'Check-in', icon: I.checkin },
  { id: 'act', label: 'Act Now', icon: I.act },
  { id: 'ground', label: 'Ground Link', icon: I.ground },
  { id: 'about', label: 'About', icon: I.about },
];
const ui = { route: 'dashboard', ck: null, ckStart: 0, ckFilter: 'all', banner: null, scoreFrom: 0, dlStatus: '', houstonNote: '', pinFor: null, newPin: null, loginNote: '', gFilter: 'all', ovSort: 'seat', gNote: '' };

/* ── Crew sign-in: one demo PIN per profile, so each member sees only their own readiness (no crew ranking) ── */
const SESSION_KEY = 'nbe.session';
let SESSION = null;   // crew_id of the signed-in member; per browser tab, gone when the tab closes
function writeSession(id) { SESSION = id || null; try { id ? sessionStorage.setItem(SESSION_KEY, id) : sessionStorage.removeItem(SESSION_KEY); } catch (e) {} }
function readSession() { try { return sessionStorage.getItem(SESSION_KEY); } catch (e) { return null; } }
const signedIn = () => !!SESSION && !!S && SESSION === S.profile.crew_id;   // a crew member
const isGround = () => SESSION === GROUND_ID;                                 // Ground Control, the master profile

/* ── Animation helpers: 150–300 ms, score count 800 ms ── */
function countUp(el, from, to, dur = 800) {
  if (!el) return;
  if (RM || from === to) { el.textContent = to; return; }
  const t0 = performance.now();
  (function step(now) { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); })(t0);
}
function growBars(root = $app) {
  const bars = root.querySelectorAll('.bar > i[data-w]');
  if (RM) { bars.forEach(b => b.style.width = b.dataset.w + '%'); return; }
  bars.forEach(b => { b.style.transition = 'none'; b.style.width = '0%'; });
  root.offsetWidth;
  requestAnimationFrame(() => bars.forEach(b => { b.style.transition = ''; b.style.width = b.dataset.w + '%'; }));
}
function stagger(els) {
  if (RM) return;
  [...els].slice(0, 14).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 250, delay: i * 25, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
const flashEl = el => { if (!el || RM) return; el.classList.remove('flash'); el.offsetWidth; el.classList.add('flash'); };
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn, .qbtn, .nitem, .fchip'); if (!b || RM || b.disabled) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, sp = document.createElement('span');
  sp.className = 'ripple'; sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
  b.style.overflow = 'hidden'; b.appendChild(sp);
  sp.animate([{ transform: 'scale(0)', opacity: .25 }, { transform: 'scale(1)', opacity: 0 }], { duration: 300, easing: 'ease-out' }).onfinish = () => sp.remove();
});
const bar = (v, max, color, tick) => `<div class="bar">${tick != null ? `<span class="tick" style="left:${Math.min(100, tick)}%"></span>` : ''}<i data-w="${Math.min(100, v / (max || 1) * 100)}" style="width:${Math.min(100, v / (max || 1) * 100)}%${color ? `;background:${color}` : ''}"></i></div>`;

/* ── Chrome: rail + bottom nav ── */
function renderChrome() {
  bumpStores();      // stock is recomputed from the latest check-ins
  ensureMessage();   // keeps Houston's message in step with the records (and with mission-day changes)
  const p = S.profile, G = isGround(), on = signedIn() || G, unread = !G && S.messages.some(m => m.status === 'arrived');
  const routes = G ? GROUND_ROUTES : ROUTES;
  const item = r => `<button class="nitem" data-route="${r.id}" ${ui.route === r.id ? 'aria-current="page"' : ''}>${r.icon}<span>${r.label}</span>${r.id === 'ground' && unread ? '<i class="badge-dot" aria-label="New message"></i>' : ''}</button>`;
  document.getElementById('snav').innerHTML = routes.map(item).join('');
  const bn = document.getElementById('bnav'); bn.innerHTML = routes.map(item).join(''); bn.style.gridTemplateColumns = `repeat(${routes.length}, minmax(0, 1fr))`;
  document.body.classList.toggle('no-session', !on);
  document.body.classList.toggle('ground-session', G);
  const av = document.getElementById('crewAv');
  if (G) av.innerHTML = I.ground; else if (on) av.textContent = initials(p.name); else av.innerHTML = I.lock;
  document.getElementById('crewName').textContent = G ? 'Ground Control' : on ? (p.name || 'Crew member') : 'Signed out';
  document.getElementById('crewDay').textContent = G ? `Master · Day ${p.missionDay}/${p.missionTotal}` : on ? `Seat ${p.slot} · Day ${p.missionDay}/${p.missionTotal}` : 'Enter your PIN';
  document.getElementById('telemetryTxt').textContent = `Live telemetry · Day ${p.missionDay}/${p.missionTotal}`;
  const chip = document.getElementById('crewChip');
  chip.setAttribute('aria-label', G ? 'Open Ground Control profile' : on ? `Open crew profile: ${p.name || 'Crew member'}` : 'Sign in');
  on && ui.route === 'profile' ? chip.setAttribute('aria-current', 'page') : chip.removeAttribute('aria-current');
}
// Test controls (demo only): move the shared mission clock forward to try the app over several days.
const testBar = () => { const p = S.profile, end = +p.missionDay >= +p.missionTotal;
  return `<div class="test-bar" role="group" aria-label="Test controls"><span class="tb-tag">Test</span><span class="tb-day">Mission Day <b>${p.missionDay}</b> of ${p.missionTotal}</span>
    <span class="tb-btns"><button type="button" class="btn sm ghost" id="skipDay" ${end ? 'disabled' : ''}>${I.skip}Skip a day</button><button type="button" class="btn sm ghost" id="skipWeek" ${end ? 'disabled' : ''}>Skip 7 days</button></span>
    <span class="tb-note" id="skipNote" role="status">${esc(ui.skipNote || (end ? 'Last day of the mission.' : 'Check-ins stay on the day they were logged.'))}</span></div>`; };
const footNote = () => `<footer class="foot-note"><b>NBE supports, not replaces, the flight surgeon.</b><span>NASA Space Apps Challenge 2026 · Team NBE</span></footer>`;

/* ── Routing (hash) with short transitions ── */
const VIEWS = { dashboard: viewDashboard, checkin: viewCheckin, act: viewAct, ground: viewGround, about: viewAbout, profile: viewProfile };
// Ground Control (master) has its own screens on the same routes: overview instead of the dashboard, the whole crew in Ground Link.
const GROUND_ROUTES = [
  { id: 'dashboard', label: 'Crew overview', icon: I.dashboard },
  { id: 'stores', label: 'Food Stores', icon: I.supply },
  { id: 'ground', label: 'Ground Link', icon: I.ground },
  { id: 'about', label: 'About', icon: I.about },
];
const GVIEWS = { dashboard: viewOverview, stores: viewStores, ground: viewGround, about: viewAbout, profile: viewMaster };
function routeFromHash() { const h = location.hash.replace('#', ''); return VIEWS[h] || GVIEWS[h] ? h : 'dashboard'; }
// Navigation switches the view directly; the hash is only mirrored (some app views never fire hashchange).
function setHash(route) { try { if (location.hash.replace('#', '') !== route) history.replaceState(null, '', '#' + route); } catch (e) {} }
function go(route) { setHash(route); show(route); }
let swapping = false;
function show(route, { instant = false } = {}) {
  const cur = $app.firstElementChild;
  const swap = () => {
    if (ui.route === 'profile' && route !== 'profile') Holo.unmount();
    ui.route = route;
    if (route === 'checkin') startCheckin();
    render(true);
    window.scrollTo({ top: 0 });
    swapping = false;
  };
  if (instant || RM || !cur) return swap();
  if (swapping) return;
  swapping = true;
  let fired = false; const once = () => { if (!fired) { fired = true; swap(); } };
  try { cur.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' }).onfinish = once; } catch (e) { once(); }
  setTimeout(once, 400);   // safety net if the animation is throttled
}
window.addEventListener('hashchange', () => { const r = routeFromHash(); if (r !== ui.route) show(r); });

function render(enter = false) {
  renderChrome();
  // every screen sits behind the sign-in; Ground Control gets its own versions
  const view = isGround() ? 'g-' + (GVIEWS[ui.route] ? ui.route : 'dashboard') : signedIn() ? (VIEWS[ui.route] ? ui.route : 'dashboard') : 'login';
  let html;
  try { html = (view === 'login' ? viewLogin : view.startsWith('g-') ? GVIEWS[view.slice(2)] : VIEWS[view])(); }
  catch (err) {
    console.error('NBE view error', err);
    html = `<div class="screen"><div class="card sec"><h2>This screen could not load</h2><p class="status-line">${esc(err.message || err)}</p><div class="head-actions"><button class="btn" id="resetDemo">Reset demo data</button></div></div></div>`;
  }
  $app.innerHTML = html + footNote();
  after[view] && after[view]();
  if (enter && !RM) {
    $app.firstElementChild.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 250, easing: 'cubic-bezier(.2,.8,.2,1)' });
    stagger($app.querySelectorAll('.page-head, .screen > .card, .screen > .sec, .dash-top > *, .g4 > *, .acts > *, .ov-grid > *'));
  }
  if (enter) growBars();
}
const after = {};

/* ═══════════ 2 · Mission Dashboard ═══════════ */
function spaceChip() {
  if (DONKI.status === 'loading') return `<span class="chip" id="swChip"><i class="dot" style="background:var(--muted)"></i>Space weather: checking…</span>`;
  const ev = weekEvents(), src = DONKI.source === 'live' ? 'live · NASA DONKI' : 'offline · cached data';
  return `<span class="chip ${ev.length ? 'alert' : ''}" id="swChip" title="${esc(ev.map(e => e.label + ' · ' + e.time).join('\n') || 'No solar flare or particle event in the last 7 days')}"><i class="dot"></i>${ev.length ? 'Solar event detected' : 'Space weather: quiet'} <small>${src}</small></span>`;
}
const bandOf = (v, B) => v >= B.ok ? 'ok' : v >= B.watch ? 'watch' : 'act';
const STATE_COLOR = { ok: 'var(--ok)', watch: 'var(--watch)', act: 'var(--act)' };
function lineChart(day) {
  const pts = [];
  for (let d = day - 6; d <= day; d++) if (S.logs[d]) pts.push({ d, s: readiness(S.logs[d]).score });
  if (pts.length < 2) return '<p class="status-line">Not enough days yet.</p>';
  const B = NBE_CONFIG.readinessBands;
  const W = 420, H = 220, L = 32, R = 70, T = 16, Bm = 28, xs = i => L + i * (W - L - R) / (pts.length - 1), ys = v => T + (1 - v / 100) * (H - T - Bm);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${xs(i).toFixed(1)},${ys(p.s).toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  const band = (lo, hi, k, label) => `<rect class="band ${k}" x="${L}" y="${ys(hi)}" width="${W - L - R}" height="${ys(lo) - ys(hi)}"/><text class="band-lbl ${k}" x="${W - R + 10}" y="${(ys(lo) + ys(hi)) / 2 + 4}">${label}</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Readiness score, last ${pts.length} days: ${pts.map(p => `day ${p.d} ${p.s}`).join(', ')}. Bands: OK from ${B.ok}, Watch from ${B.watch}, Act below ${B.watch}.">
    ${band(B.ok, 100, 'ok', 'OK')}${band(B.watch, B.ok, 'watch', 'Watch')}${band(0, B.watch, 'act', 'Act')}
    ${[0, B.watch, B.ok, 100].map(v => `<text x="${L - 8}" y="${ys(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    <path class="line" id="chartLine" d="${path}"/>
    ${pts.map((p, i) => `<circle class="pt ${i === pts.length - 1 ? 'last' : ''}" cx="${xs(i)}" cy="${ys(p.s)}" r="${i === pts.length - 1 ? 5 : 3.5}"/><text x="${xs(i)}" y="${H - 8}" text-anchor="middle">D${p.d}</text>`).join('')}
    <text class="lbl" x="${xs(pts.length - 1) - 8}" y="${ys(last.s) - 10}" text-anchor="end">${last.s}</text>
  </svg>`;
}
// NASA flight data next to the crew member's own countermeasures (context, never a prediction).
function flightRefHTML() {
  const F = NBE_CONFIG.flightRef, day = todayDay(), months = day / 30.44, E = NBE_CONFIG.exercise;
  const logs = loggedDays().slice(-7).map(d => S.logs[d]); if (!logs.length) return '';
  const sched = logs.filter(l => !l.rest_day), res = sched.filter(l => (l.resistance_min || 0) >= E.resistanceMin * NBE_CONFIG.radar.bone.resistanceMissedRatio).length;
  const caPct = Math.round(avg(logs.map(l => Math.min(1.5, totals(l).ca / targetsFor(l).calcium))) * 100), vitd = logs.filter(l => l.vitd).length;
  const bal = Math.round(avg(logs.map(l => (totals(l).kcal - targetsFor(l).energy) / targetsFor(l).energy)) * 100), w = +S.profile.weight || 0;
  const f1 = v => fmt(v, 1);
  return `<section class="card sec flight-ref" aria-labelledby="frTitle">
    <div class="sec-title"><h2 id="frTitle">NASA flight reference</h2><p>What happened to ISS crews, next to your last ${logs.length} days · context, not a prediction</p></div>
    <div class="fr-grid">
      <div class="fr-row"><span class="fr-ic">${I.bone}</span><div><b>Bone</b>
        <p>ISS crews lost about <b>${F.bmdLossPerMonth[0]}–${F.bmdLossPerMonth[1]}% bone density a month</b> at the spine and hip (hip trabecular ${F.hipTrabecularPerMonth}%/month in 16 crew). By Day ${day} that adds up to <b>${f1(F.bmdLossPerMonth[0] * months)}–${f1(F.bmdLossPerMonth[1] * months)}%</b>.</p>
        <p class="fr-you">Your countermeasures: resistance on <b>${res} of ${sched.length}</b> scheduled days · calcium <b>${caPct}%</b> of target · vitamin D <b>${vitd} of ${logs.length}</b> days</p></div></div>
      <div class="fr-row"><span class="fr-ic">${I.mass}</span><div><b>Body mass</b>
        <p>ISS crews lost <b>${F.massLossFirstMonth[0]}–${F.massLossFirstMonth[1]}% of body mass in the first month</b> and kept it off.${w ? ` For ${fmtMass(w)} that is <b>${fmtMass(w * F.massLossFirstMonth[0] / 100, 1).replace(/ (lb|kg)$/, '')}–${fmtMass(w * F.massLossFirstMonth[1] / 100, 1)}</b>.` : ''}</p>
        <p class="fr-you">Your energy balance, last ${logs.length} days: <b>${bal > 0 ? '+' : bal < 0 ? '−' : '±'}${Math.abs(bal)}%</b> of target. Eating to target is the countermeasure.</p></div></div>
      ${(() => { const R = NBE_CONFIG.radiation, lo = R.issSixMonthMsv[0] / 182.5 * day, hi = R.issSixMonthMsv[1] / 182.5 * day, sep = weekEvents().filter(e => e.type === 'SEP');
        return `<div class="fr-row fr-wide"><span class="fr-ic">${I.sun}</span><div><b>Radiation</b>
        <p>ISS crews receive <b>${R.issSixMonthMsv[0]}–${R.issSixMonthMsv[1]} mSv per six-month stay</b>. At that rate Day ${day} adds up to about <b>${fmt(lo)}–${fmt(hi)} mSv</b>, or ${fmt(lo / R.careerLimitMsv * 100)}–${fmt(hi / R.careerLimitMsv * 100)}% of NASA's ${R.careerLimitMsv} mSv career limit. The dosimeter on board gives the real number.</p>
        <p class="fr-you">${sep.length ? `<b>Solar particle event in the last 7 days (NASA DONKI).</b> Follow the flight rule for the shielded area and let Ground Control confirm the dose.` : 'No solar particle event in the last 7 days (NASA DONKI).'}</p></div></div>`; })()}
    </div>
    <p class="status-line">Sources: NASA JSC-CN-19424 (bone), JSC-CN-32182 (body mass), NASA Facts FS-2002-10-080-JSC and NASA-STD-3001 (radiation), see About.</p>
  </section>`;
}
function viewDashboard() {
  if (currentLog() === S._blank) return `<div class="screen">
    <div class="page-head"><div><span class="eyebrow">Mission Dashboard · Day ${todayDay()} of ${S.profile.missionTotal}</span><h1>Is your body keeping up with the mission?</h1></div></div>
    <div class="card empty-state">${I.checkin}<h2>No check-ins yet for this mission</h2><p class="status-line">Log Day ${todayDay()} to get your first Crew Readiness Score and Risk Radar.</p><button class="btn" data-route="checkin">${I.checkin}Start today's check-in</button></div>${testBar()}</div>`;
  const log = currentLog(), day = log.mission_day, r = readiness(log), prev = S.logs[day - 1] ? readiness(S.logs[day - 1]) : null;
  const rad = radarFor(log), t = targetsFor(log), x = totals(log), loggedToday = !!S.logs[todayDay()];
  const d = prev ? r.score - prev.score : 0, dcls = d > 0 ? 'up' : d < 0 ? 'down' : 'flat';
  const RC = 2 * Math.PI * 70, off = RC * (1 - r.score / 100);
  const st = bandOf(r.score, NBE_CONFIG.readinessBands);
  const CB = NBE_CONFIG.componentBands;
  // components: % of each one's own target; the 2 lowest stay visible on phones, the rest fold away
  const lowest = r.parts.filter(p => !p.skipped).sort((p, q) => p.value - q.value).slice(0, 2).map(p => p.k);
  const comps = r.parts.map(p => {
    if (p.skipped) { const why = p.k === 'exercise' ? 'Rest day' : 'Not rated';
      return `<div class="comp skipped extra" title="${p.label}: ${why.toLowerCase()} today, left out of the score"><span class="name">${p.label}</span><span class="pct">${why}</span><span class="delta flat">·</span><div class="bar"><i data-w="0" style="width:0"></i></div></div>`; }
    const pp = prev?.parts.find(q => q.k === p.k && !q.skipped), dd = pp ? p.pts - pp.pts : 0, v = Math.round(p.value), cs = bandOf(v, CB);
    return `<div class="comp ${lowest.includes(p.k) ? '' : 'extra'} ${v >= 100 ? 'at-target' : ''}" title="${p.label}: ${v} % of its target, ${p.pts.toFixed(1)} of ${p.max.toFixed(1)} score points">
      <span class="name">${p.label}</span><span class="pct st-${cs}">${cs === 'ok' ? '' : `<i class="sr">${STATE_WORD[cs]}: </i>`}${v}%</span>
      <span class="delta ${dd > .05 ? 'up' : dd < -.05 ? 'down' : 'flat'}">${Math.abs(dd) < .05 ? '·' : (dd > 0 ? '+' : '−') + Math.abs(dd).toFixed(1) + ' pts'}</span>
      <div class="bar ${v >= 100 ? 'full' : ''}"><i data-w="${Math.min(100, v)}" style="width:${Math.min(100, v)}%;background:${v >= 100 ? 'var(--bar-ok)' : STATE_COLOR[cs]}"></i></div></div>`;
  }).join('');
  const order = { act: 0, watch: 1, ok: 2, na: 3 };
  const sigs = [...SIGNALS].sort((p, q) => order[rad[p.k].state] - order[rad[q.k].state]);
  const row = (l, v, tg, u) => {
    const pc = Math.round(v / (tg || 1) * 100), cs = bandOf(Math.min(pc, 100), { ok: 95, watch: 75 });
    return `<div class="trow"><span class="lab">${l}</span><div class="bar"><i data-w="${Math.min(100, pc)}" style="width:${Math.min(100, pc)}%;background:${STATE_COLOR[cs]}"></i></div>
      <span class="val"><b>${fmt(v)}</b> / ${fmt(tg)} ${u} <span class="pc st-${cs}">${pc}%${pc > 100 ? ` · +${pc - 100}% over` : ''}</span></span></div>`;
  };
  return `<div class="screen">
    ${ui.banner ? `<div class="banner" id="banner" role="status">${I.ok}${esc(ui.banner)}</div>` : ''}
    ${rad.heart.urgent ? `<div class="urgent" role="alert">${I.heart}<div><b>Contact the flight surgeon now.</b> You logged ${esc(rad.heart.why.join(', '))}. NBE flags it; it does not diagnose it.</div></div>` : ''}
    <div class="page-head">
      <div><span class="eyebrow">Mission Dashboard · Day ${todayDay()} of ${S.profile.missionTotal}</span><h1>Is your body keeping up with the mission?</h1></div>
      <div class="head-actions">${spaceChip()}${loggedToday
        ? `<button class="btn ghost" data-route="checkin">${I.checkin}Edit today's check-in</button>`
        : `<button class="btn" data-route="checkin">${I.checkin}Start today's check-in<span class="cta-tag">pending</span></button>`}</div>
    </div>
    ${testBar()}
    ${loggedToday ? '' : `<p class="showing">Showing Day ${day}, the latest check-in.</p>`}
    <div class="dash-top">
      <section class="card score-card" aria-labelledby="scoreTitle">
        <div class="ring st-${st}">
          <svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="70" fill="none" stroke="var(--track)" stroke-width="12"/>
          <circle class="ring-arc" id="ringArc" cx="80" cy="80" r="70" fill="none" stroke="${STATE_COLOR[st]}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${RC}" stroke-dashoffset="${off}" data-off="${off}" data-rc="${RC}"/></svg>
          <div class="c"><b id="scoreNum" aria-hidden="true">${r.score}</b><span id="scoreTitle">Crew Readiness</span>${badge(st)}<span class="sr">Score ${r.score} of 100, ${STATE_WORD[st]}</span></div>
        </div>
        <div class="comps" id="comps">
          <div class="sec-title"><h2>Why this score</h2><span class="delta ${dcls}">${prev ? `${d > 0 ? '+' : d < 0 ? '−' : '±'}${Math.abs(d)} vs Day ${day - 1}` : ''}</span></div>
          ${comps}
          <button type="button" class="comps-more" id="compsMore" aria-expanded="false">Show all ${r.parts.length} components</button>
        </div>
      </section>
      <section class="card sec" aria-labelledby="trendTitle">
        <div class="sec-title"><h2 id="trendTitle">Readiness, last 7 days</h2></div>
        ${lineChart(day)}
        <p class="chart-note">One bad day is not a trend.</p>
      </section>
    </div>
    <section class="sec" aria-labelledby="radarTitle">
      <div class="sec-title"><h2 id="radarTitle">Risk Radar</h2><p>Risk signals, not diagnoses · most urgent first</p></div>
      <div class="g3 radar-grid">
        ${sigs.map(s => { const v = rad[s.k]; return `<button class="radar ${v.state}" data-route="act" aria-label="${s.label}: ${STATE_WORD[v.state]}. ${esc(v.why.join(', '))}">
          <div class="radar-top"><span class="radar-name">${I[s.k]}${s.label}</span>${badge(v.state)}</div><p>${esc(v.why.join(' · '))}</p></button>`; }).join('')}
      </div>
    </section>
    <section class="card sec" aria-labelledby="todayTitle">
      <div class="sec-title"><h2 id="todayTitle">${loggedToday ? 'Today' : `Day ${day}`} against target</h2><p>Bar ends at the target</p></div>
      <div class="today">
        ${row('Energy', x.kcal, t.energy, 'kcal')}${row('Protein', x.protein, t.protein, 'g')}${row('Calcium', x.ca, t.calcium, 'mg')}${row('Fluids', x.fluid, t.fluid, 'ml')}
        <div class="trow"><span class="lab">Vitamin D</span><div class="bar"><i data-w="${log.vitd ? 100 : 0}" style="width:${log.vitd ? 100 : 0}%;background:var(--ok)"></i></div><span class="val">${log.vitd ? `<b>Taken</b> · ${fmt(NBE_CONFIG.vitaminD.supplementIU)} IU <span class="pc st-ok">100%</span>` : '<b>Not taken</b> <span class="pc st-act">0%</span>'}</span></div>
      </div>
    </section>
    ${flightRefHTML()}
  </div>`;
}
after.dashboard = () => {
  if (!document.getElementById('ringArc')) return;
  const arc = document.getElementById('ringArc'), num = document.getElementById('scoreNum');
  const to = +num.textContent, from = ui.scoreFrom ?? 0;
  if (!RM) {
    const rc = +arc.dataset.rc;
    arc.style.transition = 'none'; arc.style.strokeDashoffset = rc * (1 - from / 100);
    arc.getBoundingClientRect();
    requestAnimationFrame(() => { arc.style.transition = ''; arc.style.strokeDashoffset = arc.dataset.off; });
    countUp(num, from, to, 800);
    const line = document.getElementById('chartLine');
    if (line) { const L = line.getTotalLength(); line.animate([{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 300, easing: 'ease-out' }); }
  }
  ui.scoreFrom = 0;
  if (ui.banner) { const b = document.getElementById('banner'); clearTimeout(ui.bannerT); ui.bannerT = setTimeout(() => { ui.banner = null; if (b && !RM) b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 }).onfinish = () => b.remove(); else b && b.remove(); }, 6000); }
};

/* ═══════════ 3 · Daily Check-in ═══════════ */
let ckTimer = 0;
function startCheckin() {
  const today = S.logs[todayDay()], prev = currentLog();
  ui.ck = today ? JSON.parse(JSON.stringify(today)) : {
    mission_day: todayDay(), items: {}, fluid_ml: 0, vitd: false, rest_day: false, resistance_min: 0, aerobic_min: 0, eva_h: 0,
    sleep_h: prev ? prev.sleep_h : 7, mood: 3, appetite: 3, fatigue: null, menu_fatigue: prev ? !!prev.menu_fatigue : false, rhr: null, symptoms: [], cardio: [], done: [],
  };
  ui.ckStart = performance.now(); ui.ckFilter = 'all';
  clearInterval(ckTimer);
  ckTimer = setInterval(() => {
    if (ui.route !== 'checkin') return clearInterval(ckTimer);
    const el = document.getElementById('ckTime'); if (!el) return;
    const ms = performance.now() - ui.ckStart; el.textContent = mmss(ms);
    const box = document.getElementById('ckTimerBox'); box.classList.toggle('over', ms > 120000);
    document.getElementById('ckTimerNote').textContent = ms > 120000 ? 'over the 2:00 target' : 'target under 2:00';
  }, 250);
}
const STEP_MAX = () => ({ resistance_min: NBE_CONFIG.exercise.resistanceMin, aerobic_min: NBE_CONFIG.exercise.aerobicMin, eva_h: 9, sleep_h: 12 });   // exercise stops at 100 % of the NASA schedule
const stepper = (key, val, unit, step) => `<div class="step" data-step="${key}" data-inc="${step}"><button type="button" class="minus" aria-label="Decrease" ${val <= 0 ? 'disabled' : ''}>−</button><span class="v mono" id="v-${key}" aria-live="polite">${val}${unit}</span><button type="button" class="plus" aria-label="Increase" ${val >= STEP_MAX()[key] ? 'disabled' : ''}>+</button></div>`;
// Exercise adherence for the check-in readout: same formula as the readiness component.
function exerciseLine(c) {
  const E = NBE_CONFIG.exercise;
  if (c.rest_day) return `<span class="ex-pct rest">Rest day · exercise not scored today</span>`;
  const pc = Math.round(componentsFor(c).exercise), r = Math.round(Math.min(1, c.resistance_min / E.resistanceMin) * 100), a = Math.round(Math.min(1, c.aerobic_min / E.aerobicMin) * 100);
  return `<span class="ex-pct ${pc >= 100 ? 'full' : ''}"><b>${pc}%</b> of the NASA schedule${pc >= 100 ? ' · target met' : ''}</span><span class="ex-sub">Resistance ${r}% · aerobic ${a}%</span>`;
}
const FATIGUE_LABELS = ['Fully alert', 'Very lively', 'Okay', 'A little tired', 'Moderately tired', 'Extremely tired', 'Exhausted'];
const FATIGUE_FULL = ['Fully alert, wide awake', 'Very lively, responsive, but not at peak', 'Okay, somewhat fresh', 'A little tired, less than fresh', 'Moderately tired, let down', 'Extremely tired, very difficult to concentrate', 'Completely exhausted, unable to function effectively'];
const battery = n => { const lvl = 7 - n; return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="9" width="21" height="14" rx="3"/><path d="M28 14v4"/>${Array.from({ length: Math.ceil(lvl / 2) }, (_, i) => `<rect x="${7 + i * 5}" y="12" width="${i === Math.ceil(lvl / 2) - 1 && lvl % 2 ? 2 : 3.5}" height="8" rx="1" fill="currentColor" stroke="none"/>`).join('')}</svg>`; };
function viewCheckin() {
  const c = ui.ck, x = totals(c), t = targetsFor(c);
  const scale = (name, val, labels, icon, titles) => `<div class="scale${labels.length === 7 ? ' scale-7' : ''}" role="radiogroup" aria-label="${name}">${labels.map((l, i) => `<input type="radio" name="${name}" id="${name}-${i + 1}" value="${i + 1}" ${val === i + 1 ? 'checked' : ''}><label for="${name}-${i + 1}"${titles ? ` title="${i + 1} · ${titles[i]}"` : ''}>${icon(i + 1)}${labels.length === 7 ? `<b class="sc-n">${i + 1}</b>` : ''}${l}</label>`).join('')}</div>`;
  const rest = restAllowed(c.mission_day), E = NBE_CONFIG.exercise;
  return `<div class="screen">
    <div class="page-head"><div><span class="eyebrow">Daily check-in · Day ${c.mission_day}</span><h1>Log today in under two minutes</h1></div></div>
    <div class="ck-bar" role="timer" aria-live="off">
      <div class="ck-timer" id="ckTimerBox"><b id="ckTime">0:00</b><small id="ckTimerNote">target under 2:00</small></div>
      <div class="ck-tot" id="ckTot">${ckTotals(x, t)}</div>
    </div>
    <section class="card sec" aria-labelledby="mealsTitle">
      <div class="sec-title"><h2 id="mealsTitle">Meals</h2><p>Based on the NASA Artemis II crew menu · nutrients per portion from USDA FoodData Central and TACO (${MENU.filter(m => m.src).length} of ${MENU.filter(m => !m.custom).length} items)</p></div>
      <div class="quick">
        <button type="button" class="btn sm ghost" id="sameYesterday" ${prevLog(c) ? '' : 'disabled'}>${I.repeat}Same as yesterday</button>
        <span class="status-line" id="quickNote" role="status">${prevLog(c) ? `Copies the meals logged on Day ${prevLog(c).mission_day}` : 'No earlier day to copy'}</span>
      </div>
      <div class="filters" role="group" aria-label="Filter menu">${MENU_CATS.map(([k, l]) => `<button type="button" class="fchip" data-filter="${k}" aria-pressed="${ui.ckFilter === k}">${k === 'fav' ? I.star : ''}${l}</button>`).join('')}</div>
      <div class="menu" id="menu">${MENU.filter(m => !m.bonus).map(m => menuTile(m, c)).join('')}</div>
      <p class="status-line" id="favEmpty" hidden>No favorites yet. Tap the star on any item to pin it here.</p>
    </section>
    <section class="card sec" aria-labelledby="bonusTitle">
      <div class="sec-title"><h2 id="bonusTitle">Bonus containers</h2><p>Crew-specific food packed before launch, like the Canadian products on Artemis II. No standard barcode, so it gets its own list.</p></div>
      <div class="menu" id="bonusMenu">${MENU.filter(m => m.bonus).map(m => menuTile(m, c)).join('')}</div>
      <details class="bonus-add"${S.bonusItems.length ? '' : ' open'}>
        <summary>Add a bonus item</summary>
        <form id="bonusForm" class="bonus-form" novalidate>
          <div class="field"><label for="b-name">Name</label><input id="b-name" name="name" type="text" placeholder="e.g. Family chocolate cake" maxlength="40"></div>
          <div class="field"><label for="b-kcal">Energy</label><div class="input-wrap"><input id="b-kcal" name="kcal" type="number" class="num" inputmode="decimal" placeholder="250"><span class="unit">kcal</span></div></div>
          <div class="field"><label for="b-protein">Protein</label><div class="input-wrap"><input id="b-protein" name="protein" type="number" class="num" inputmode="decimal" placeholder="5"><span class="unit">g</span></div></div>
          <div class="field"><label for="b-ca">Calcium</label><div class="input-wrap"><input id="b-ca" name="ca" type="number" class="num" inputmode="decimal" placeholder="40"><span class="unit">mg</span></div></div>
          <div class="field"><label for="b-packed">Portions packed</label><div class="input-wrap"><input id="b-packed" name="packed" type="number" class="num" inputmode="numeric" placeholder="${NBE_CONFIG.stores.defaultPacked}"><span class="unit">units</span></div></div>
          <button type="submit" class="btn sm">${I.ok}Add and log 1</button>
          <p class="status-line" id="bonusErr" role="alert"></p>
        </form>
      </details>
    </section>
    <div class="ck-grid">
      <section class="card sec" aria-labelledby="fluidTitle">
        <div class="sec-title"><h2 id="fluidTitle">Fluids</h2><p>Target ${fmt(t.fluid)} ml</p></div>
        <div class="fluid"><span class="big" id="fluidV" aria-live="polite">${fmt(c.fluid_ml)} <small>ml</small></span>
          <div class="qrow"><button type="button" class="qbtn" data-fluid="250">+250 ml</button><button type="button" class="qbtn" data-fluid="500">+500 ml</button><button type="button" class="qbtn minor" data-fluid="-250" aria-label="Remove 250 ml">−250</button></div></div>
        <div class="field-row"><label for="ck-vitd">Vitamin D supplement taken<small>${fmt(NBE_CONFIG.vitaminD.supplementIU)} IU daily dose</small></label><span class="switch"><input type="checkbox" id="ck-vitd" ${c.vitd ? 'checked' : ''}><span></span></span></div>
      </section>
      <section class="card sec" aria-labelledby="exTitle">
        <div class="sec-title"><h2 id="exTitle">Exercise</h2><p>NASA ISS schedule: ${E.resistanceMin} + ${E.aerobicMin} min, ${E.daysPerWeek} days a week</p></div>
        <div class="ex-line" id="exLine" aria-live="polite">${exerciseLine(c)}</div>
        <div class="ex-steps ${c.rest_day ? 'is-rest' : ''}" id="exSteps">
        <div class="field-row"><span class="lab">Resistance training<small>ARED · up to ${E.resistanceMin} min</small></span>${stepper('resistance_min', c.resistance_min, ' min', 15)}</div>
        <div class="field-row"><span class="lab">Aerobic training<small>Treadmill or cycle · up to ${E.aerobicMin} min</small></span>${stepper('aerobic_min', c.aerobic_min, ' min', 15)}</div></div>
        <div class="field-row"><label for="ck-rest">Scheduled rest day<small>${c.rest_day || rest.ok ? `One day in ${7} is a rest day on the ISS. Exercise is not scored.` : `Already used on Day ${rest.usedOn}. Next one from Day ${rest.usedOn + 7}.`}</small></label><span class="switch"><input type="checkbox" id="ck-rest" ${c.rest_day ? 'checked' : ''} ${c.rest_day || rest.ok ? '' : 'disabled'}><span></span></span></div>
        <div class="field-row"><span class="lab">EVA<small>+${NBE_CONFIG.energy.evaKcalPerHour} kcal per hour to the target</small></span>${stepper('eva_h', c.eva_h, ' h', .5)}</div>
      </section>
      <section class="card sec" aria-labelledby="sleepTitle">
        <div class="sec-title"><h2 id="sleepTitle">Sleep and mood</h2></div>
        <div class="field-row"><span class="lab">Sleep last night</span>${stepper('sleep_h', c.sleep_h, ' h', .5)}</div>
        <div class="field"><span class="lab" style="font-weight:600;font-size:14px">Mood</span>${scale('mood', c.mood, ['Very low', 'Low', 'Okay', 'Good', 'Great'], face)}</div>
        <div class="field"><span class="lab" style="font-weight:600;font-size:14px">Perceived fatigue <span class="opt">Samn-Perelli scale · how tired do you feel right now?</span></span>${scale('fatigue', c.fatigue, FATIGUE_LABELS, battery, FATIGUE_FULL)}</div>
      </section>
      <section class="card sec" aria-labelledby="appTitle">
        <div class="sec-title"><h2 id="appTitle">Appetite</h2><p>Normal scores 100 %. More or less than usual loses points.</p></div>
        ${scale('appetite', c.appetite, ['None', 'Low', 'Normal', 'Elevated', 'Strong'], bowl)}
        <div class="field-row"><label for="ck-fatigue">Menu fatigue<small>I'm tired of the food options</small></label><span class="switch"><input type="checkbox" id="ck-fatigue" ${c.menu_fatigue ? 'checked' : ''}><span></span></span></div>
      </section>
      <section class="card sec body-check" aria-labelledby="bodyTitle">
        <div class="sec-title"><h2 id="bodyTitle">Body check</h2><p>Immune and heart signs NASA tracks in flight · 20 seconds</p></div>
        <div class="bc-grid">
          <div class="field"><label for="ck-rhr">Resting heart rate <span class="opt">morning, seated · optional</span></label>
            <div class="input-wrap"><input id="ck-rhr" type="number" class="num" inputmode="numeric" min="30" max="200" placeholder="–" value="${+c.rhr > 0 ? c.rhr : ''}"><span class="unit">bpm</span></div></div>
          <fieldset class="field chips"><legend class="lab">Any of these today?</legend>
            <div class="chip-opts">${SYMPTOMS.map(([v, l]) => `<input type="checkbox" name="sym" id="sym-${v}" value="${v}" ${(c.symptoms || []).includes(v) ? 'checked' : ''}><label for="sym-${v}">${l}</label>`).join('')}</div></fieldset>
          <fieldset class="field chips warn"><legend class="lab">Warning signs <span class="opt">contact the flight surgeon now if any</span></legend>
            <div class="chip-opts">${CARDIO_FLAGS.map(([v, l]) => `<input type="checkbox" name="cardio" id="cf-${v}" value="${v}" ${(c.cardio || []).includes(v) ? 'checked' : ''}><label for="cf-${v}">${l}</label>`).join('')}</div></fieldset>
        </div>
        <div class="urgent" id="ckUrgent" role="alert" ${(c.cardio || []).length ? '' : 'hidden'}>${I.heart}<div><b>Contact the flight surgeon now.</b> Stop exercise. NBE flags warning signs; it does not diagnose them.</div></div>
      </section>
    </div>
    <div class="save-row"><button type="button" class="btn ghost" data-route="dashboard">Cancel</button><button type="button" class="btn" id="ckSave">${I.ok}Log check-in</button></div>
  </div>`;
}
function stockInfo(m, c) {
  const avail = availableFor(m.id, c.mission_day), left = avail - (c.items[m.id] || 0);
  const row = !m.custom && storesModel().rows.find(r => r.id === m.id), low = row && row.state !== 'ok';
  return { avail, left, low, personal: !!m.custom };
}
const stockLabel = (si, m) => !isFinite(si.avail) ? '' : si.left <= 0 && !(ui.ck.items[m.id]) ? 'Out of stock' : `${fmt(Math.max(0, si.left))} left${si.personal ? ' in your container' : ' on board'}`;
function stockLineHTML(m, c, si = stockInfo(m, c)) {
  const n = c.items[m.id] || 0, out = si.left <= 0 && !n, fav = S.favorites.includes(m.id), hint = S.swapHints && S.swapHints[m.id];
  return `${stockLabel(si, m)}${si.low && fav && !out ? ' · <b>Favorite running low</b>' : ''}${hint && MENU_BY_ID[hint] ? ` · Houston: try ${esc(MENU_BY_ID[hint].name)}` : ''}`;
}
function menuTile(m, c) {
  const n = c.items[m.id] || 0, fav = S.favorites.includes(m.id), si = stockInfo(m, c), out = si.left <= 0 && !n;
  const srcTitle = m.src ? `${srcLabel(m.src)}, ${m.src.portion} (${m.src.g} g)${m.src.note ? ', ' + m.src.note : ''}` : 'Values entered by the crew member';
  return `<div class="mi ${n ? 'on' : ''} ${out ? 'out' : ''}" data-item="${m.id}" data-cat="${m.cat}" data-avail="${isFinite(si.avail) ? si.avail : ''}">${foodIcon(m)}<div class="mi-txt"><div class="mi-name">${esc(m.name)}</div>${m.origin ? `<div class="mi-origin">${esc(m.origin)}</div>` : ''}
    <div class="mi-nut" title="${srcTitle}">${m.src ? `<span class="mi-por">${esc(m.src.portion)}</span>` : ''}<span>${m.kcal}&nbsp;kcal · ${m.protein}&nbsp;g&nbsp;P · ${m.ca}&nbsp;mg&nbsp;Ca</span></div></div>
    <div class="mi-act"><button type="button" class="fav" data-fav="${m.id}" aria-pressed="${fav}" aria-label="${fav ? 'Remove from' : 'Add to'} favorites: ${esc(m.name)}">${I.star}</button>
    <div class="mi-stock ${out ? 'out' : si.low ? 'low' : ''}" id="s-${m.id}">${stockLineHTML(m, c, si)}</div>
    <div class="step"><button type="button" class="minus" data-dec="${m.id}" aria-label="Remove one ${esc(m.name)}">−</button><span class="v" id="n-${m.id}">${n}</span><button type="button" class="plus" data-inc-item="${m.id}" aria-label="Add one ${esc(m.name)}" ${si.left <= 0 ? 'disabled' : ''}>+</button></div></div></div>`;
}
// Live update of one tile's stock line and + button while the crew member edits the check-in.
function refreshTileStock(id) {
  const el = document.querySelector(`.mi[data-item="${id}"]`); if (!el || el.dataset.avail === '') return;
  const m = MENU_BY_ID[id], si = stockInfo(m, ui.ck), n = ui.ck.items[id] || 0, out = si.left <= 0 && !n;
  el.classList.toggle('out', out); el.querySelector('.plus').disabled = si.left <= 0;
  const sl = document.getElementById('s-' + id); sl.className = `mi-stock ${out ? 'out' : si.low ? 'low' : ''}`; sl.innerHTML = stockLineHTML(m, ui.ck, si);
}
const prevLog = c => { const d = Object.keys(S.logs).map(Number).filter(x => x < c.mission_day).sort((p, q) => q - p)[0]; return d ? S.logs[d] : null; };
const ckTotals = (x, t) => `<span><b>${fmt(x.kcal)}</b> / ${fmt(t.energy)} kcal</span><span><b>${fmt(x.protein)}</b> / ${fmt(t.protein)} g P</span><span><b>${fmt(x.ca)}</b> / ${fmt(t.calcium)} mg Ca</span>`;
function refreshCk(flash) {
  const c = ui.ck, x = totals(c), t = targetsFor(c);
  document.getElementById('ckTot').innerHTML = ckTotals(x, t);
  document.getElementById('fluidV').innerHTML = `${fmt(c.fluid_ml)} <small>ml</small>`;
  if (flash) flashEl(flash);
}
after.checkin = () => applyFilter();
function applyFilter() {
  const f = ui.ckFilter; let shown = 0;
  document.querySelectorAll('#menu .mi').forEach(el => { el.hidden = f === 'fav' ? !S.favorites.includes(el.dataset.item) : (f !== 'all' && el.dataset.cat !== f); if (!el.hidden) shown++; });
  const fe = document.getElementById('favEmpty'); if (fe) fe.hidden = !(f === 'fav' && !shown);
}
function saveCheckin() {
  const ms = performance.now() - ui.ckStart, before = currentLog() ? readiness(currentLog()).score : 0;
  const c = ui.ck; c.done = []; S.logs[c.mission_day] = c; saveState(); ensureMessage();
  clearInterval(ckTimer);
  ui.banner = `Check-in logged in ${mmss(ms)}`; ui.scoreFrom = before;
  go('dashboard');
}

/* ═══════════ 4 · Act Now ═══════════ */
function viewAct() {
  const log = currentLog(), { rad, actions } = actionsFor(log), sc = readiness(log).score;
  const SM = ALL.stores ? storesModel() : null;
  if (SM) rad.supply = { state: SM.state === 'ok' ? 'watch' : SM.state, why: ['Ship totals only · swaps keep short items for the whole crew'] };
  const groups = [...SIGNALS.filter(s => needsAction(rad[s.k].state)), ...(actions.some(a => a.sig === 'supply') ? [{ k: 'supply', label: 'Food stores' }] : [])];
  return `<div class="screen">
    <div class="page-head"><div><span class="eyebrow">Act Now · Day ${log.mission_day}</span><h1>Close today's gaps</h1><p>Each action comes from a Watch or Act signal. Mark it done and the score updates.</p></div>
      <div class="score-chip" aria-live="polite"><small>Readiness</small><b id="actScore">${sc}</b><small>/ 100</small></div></div>
    ${!groups.length || !actions.length ? `<div class="card empty-state">${I.check}<h2>All systems nominal. Keep it up.</h2><button class="btn ghost" data-route="dashboard">Back to dashboard</button></div>` :
      `<div class="acts">${groups.map(s => { const list = actions.filter(a => a.sig === s.k); if (!list.length) return '';
        return `<section class="act-group" aria-labelledby="ag-${s.k}"><div class="act-head">${I[s.k]}<h2 id="ag-${s.k}">${s.label}</h2>${badge(rad[s.k].state)}<p>${esc(rad[s.k].why.join(' · '))}</p></div>
        ${list.map(a => { const g = gainOf(log, a.effect); return `<div class="action" data-action="${a.id}"><div><h3>${esc(a.title)}</h3><p>${esc(a.detail)}</p>
          <div class="gain ${a.later ? 'later' : ''}">${a.sig === 'supply' ? 'Keeps a short item on board for the crew' : a.later ? 'Shows up in the next check-in' : g > 0 ? `+${g} readiness` : 'Clears the signal input'}</div></div>
          <button class="btn sm" data-done="${a.id}">${I.ok}Done</button></div>`; }).join('')}</section>`; }).join('')}</div>`}
  </div>`;
}
function doneAction(id, btn) {
  const log = currentLog(), { actions } = actionsFor(log), a = actions.find(x => x.id === id); if (!a) return;
  const before = readiness(log).score;
  if (a.effect) a.effect(log);
  log.done = [...(log.done || []), id]; saveState();
  const card = btn.closest('.action');
  const finish = () => { render(false); const el = document.getElementById('actScore'); countUp(el, before, readiness(currentLog()).score, 800); flashEl(el?.parentElement); };
  if (RM || !card) return finish();
  card.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(16px)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).onfinish = finish;
}

/* ═══════════ 5 · Ground Link ═══════════ */
// Crew: own records only, so other members' scores stay private (no ranking on board).
// Ground Control: every crew member, optionally filtered to one.
function allRecords() {
  if (!isGround()) return loggedDays().map(d => recordFor(S.logs[d])).sort((p, q) => p.mission_day - q.mission_day);
  const out = [];
  crewList().filter(st => ui.gFilter === 'all' || st.profile.crew_id === ui.gFilter)
    .forEach(st => withCrew(st, () => loggedDays().forEach(d => out.push(recordFor(S.logs[d])))));
  return out.sort((p, q) => p.mission_day - q.mission_day || p.crew_id.localeCompare(q.crew_id));
}
const seatOf = id => ALL.crews[id] ? ALL.crews[id].profile.slot : '–';
// Houston message status per crew member, for the Ground Control view of Ground Link.
function groundMsgHTML() {
  const W = { transit: 'In transit', arrived: 'Delivered, awaiting reply', accepted: 'Accepted', declined: 'Declined' };
  const rows = crewList().map(st => withCrew(st, () => { ensureMessage(); const m = S.messages[S.messages.length - 1];
    return `<tr><td class="n">${st.profile.slot}</td><td>${esc(st.profile.name || 'Crew member')}</td><td>${m && loggedDays().length ? esc(m.subject) : '<span class="muted">No message yet (no check-ins)</span>'}</td><td>${m && loggedDays().length ? `<span class="msg-st ${m.status}">${W[m.status] || m.status}</span>` : '–'}</td></tr>`; })).join('');
  return `<div class="tbl-wrap"><table><thead><tr><th>Seat</th><th>Crew member</th><th>Latest message</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function viewGround() {
  const G = isGround(), recs = allRecords().reverse(), nCrew = new Set(recs.map(r => r.crew_id)).size;
  const sig = s => { const k = { OK: 'ok', Watch: 'watch', Act: 'act' }[s] || 'na'; return `<span class="st ${k}" title="${s}">${stateIcon(k)}${s}</span>`; };
  const who = !G ? null : ui.gFilter === 'all' ? null : ALL.crews[ui.gFilter];
  const recHead = G
    ? `<div><h2 id="recTitle">${who ? `${esc(who.profile.name || 'Crew member')} · seat ${who.profile.slot}` : 'All crew'} · ${recs.length} daily ${recs.length === 1 ? 'record' : 'records'}</h2><p>Master view: ${who ? 'one crew member' : `${nCrew} of ${crewList().length} crew members with records`}. Exports follow the filter.</p></div>`
    : `<div><h2 id="recTitle">Your records · ${recs.length} daily ${recs.length === 1 ? 'record' : 'records'}</h2><p>Only ${esc(S.profile.name || 'the signed-in member')}'s data is shown and exported. Other crew members' records stay behind their PINs.</p></div>`;
  const filters = G ? `<div class="filters" role="group" aria-label="Show records for">${[['all', 'All crew'], ...crewList().map(st => [st.profile.crew_id, `${st.profile.slot} · ${st.profile.name || 'Crew member'}`])].map(([k, l]) => `<button type="button" class="fchip" data-gfilter="${k}" aria-pressed="${ui.gFilter === k}">${esc(l)}</button>`).join('')}</div>` : '';
  return `<div class="screen">
    <div class="page-head"><div><span class="eyebrow">Ground Link · ${G ? 'Ground Control · master view' : 'Researcher view'}</span><h1>Structured data for researchers on Earth</h1><p>Anonymized daily records, tagged with NASA DONKI space weather for context. The tag never changes targets or diet.</p></div>
      <div class="head-actions">${spaceChip()}</div></div>
    ${G ? `<section class="sec" aria-labelledby="gmsgTitle"><div class="sec-title"><h2 id="gmsgTitle">Messages to the crew</h2><p>Houston's latest message to each member and whether they accepted it</p></div>${groundMsgHTML()}</section>`
        : `<section class="sec" aria-labelledby="inboxTitle"><div class="sec-title"><h2 id="inboxTitle">Messages from Earth</h2><p>Light-delay simulated · demo clock 1 s = 1 min</p></div><div id="inbox">${inboxHTML()}</div></section>`}
    <section class="sec" aria-labelledby="recTitle">
      <div class="sec-title">${recHead}
        <div class="head-actions"><button class="btn sm" data-export="json">Export JSON</button><button class="btn sm" data-export="csv">Export CSV</button><button class="btn sm ghost" data-export="copy">Copy JSON</button></div></div>
      ${filters}
      <div class="status-line" id="dlStatus" role="status">${esc(ui.dlStatus)}</div>
      <div class="tbl-wrap"><table id="recTable"><thead><tr>${G ? '<th>Seat</th>' : ''}<th>Crew</th><th>Day</th><th>Date</th><th>Energy kcal</th><th>Protein g</th><th>Ca mg</th><th>Vit D</th><th>Fluid ml</th><th>Res. min</th><th>Sleep h</th><th>Mood</th><th>Fatigue</th><th>Score</th><th>Bone</th><th>Mass</th><th>Hydration</th><th>Mind</th><th>Immune</th><th>Heart</th><th>Food stores</th><th>Space weather (DONKI)</th></tr></thead>
      <tbody>${recs.map(r => `<tr>${G ? `<td class="n">${seatOf(r.crew_id)}</td>` : ''}<td class="mono">${r.crew_id}</td><td class="n">${r.mission_day}</td><td class="mono">${r.date}</td><td class="n">${fmt(r.energy_kcal)} / ${fmt(r.energy_target_kcal)}</td><td class="n">${r.protein_g}</td><td class="n">${fmt(r.calcium_mg)}</td><td>${r.vitd_supplement ? 'Yes' : 'No'}</td><td class="n">${fmt(r.fluid_ml)}</td><td class="n">${r.rest_day ? '<span class="sw-tag">rest</span>' : r.resistance_min}</td><td class="n">${r.sleep_h}</td><td class="n">${r.mood_1_5}</td><td class="n">${r.fatigue_1_7 ?? '–'}</td><td class="n"><b>${r.readiness_score}</b></td>
        <td>${sig(r.signals.bone)}</td><td>${sig(r.signals.mass)}</td><td>${sig(r.signals.hydration)}</td><td>${sig(r.signals.mind)}</td><td>${sig(r.signals.immune)}</td><td>${sig(r.signals.heart)}</td>
        <td class="n">${r.food_stores ? `${fmt(r.food_stores.kcal_days)} kcal-days` : '–'}</td>
        <td>${DONKI.status !== 'ready' ? '<span class="sw-tag">loading…</span>' : r.space_weather.events.length ? r.space_weather.events.map(e => `<span class="sw-tag event">${I.sun.replace('<svg', '<svg width="12" height="12"')}${esc(e.label)}</span>`).join(' ') : '<span class="sw-tag">quiet</span>'}${DONKI.source === 'cached' ? ' <span class="sw-tag">cached</span>' : ''}</td></tr>`).join('')}</tbody></table></div>
      ${recs.length ? '' : '<p class="status-line">No check-ins recorded for this selection yet.</p>'}
    </section>
    <section class="card sec" aria-labelledby="schemaTitle">
      <div class="sec-title"><h2 id="schemaTitle">Record schema</h2><p>One JSON object per crew member per day · CSV flattens <span class="mono">signals</span> and <span class="mono">space_weather</span></p></div>
      <div class="tbl-wrap"><table class="schema"><thead><tr><th>Field</th><th>Type</th><th>Unit</th><th>Description</th></tr></thead><tbody>${SCHEMA.map(([f, ty, u, dsc]) => `<tr><td>${f}</td><td>${ty}</td><td>${u}</td><td>${dsc}</td></tr>`).join('')}</tbody></table></div>
      <details><summary>Example record (latest day)</summary><pre class="code">${recs[0] ? esc(JSON.stringify(recs[0], null, 2)) : 'No records yet.'}</pre></details>
    </section>
  </div>`;
}
function inboxHTML() {
  ensureMessage();
  if (!S.messages.length || !loggedDays().length) return `<div class="card empty-state">${I.ground}<h2>No messages yet</h2><p class="status-line">Houston reviews ${esc(S.profile.name || 'this crew member')}'s records after the first check-in. Its message arrives with a simulated light delay.</p></div>`;
  return S.messages.map(m => {
    if (m.status === 'transit') {
      const left = Math.max(0, m.arriveAt - Date.now()), mins = Math.ceil(left / SIM_MINUTE_MS), p = 1 - left / (m.arriveAt - m.sentAt);
      return `<div class="msg"><span class="eyebrow">Incoming transmission</span><h3>Message from Houston · arriving in ${mins} min</h3>
        <div class="transit"><div class="bar"><i style="width:${Math.min(100, p * 100)}%"></i></div><span class="eyebrow">Signal in transit · one-way light delay</span></div></div>`;
    }
    if (m.kind === 'supply') {
      const rows = m.swaps.map(x => `<tr><td>${esc(MENU_BY_ID[x.from] ? MENU_BY_ID[x.from].name : x.from)}</td><td><b>${esc(MENU_BY_ID[x.to] ? MENU_BY_ID[x.to].name : x.to)}</b></td><td style="white-space:normal">${esc(x.note)}</td></tr>`).join('');
      return `<div class="msg"><span class="eyebrow">${esc(m.from)} · ${m.status === 'arrived' ? 'new' : m.status}</span><h3>${esc(m.subject)}</h3><p>${esc(m.body)}</p>
        <div class="tbl-wrap" style="background:transparent;border-color:rgba(244,241,232,.12)"><table><thead><tr><th>Running short</th><th>Suggested swap</th><th>Why</th></tr></thead><tbody>${rows}</tbody></table></div>
        ${m.status === 'arrived' ? `<div class="head-actions"><button class="btn" data-msg-accept="${m.id}">${I.ok}Accept swaps</button><button class="btn ghost" data-msg-decline="${m.id}">Decline</button></div>`
          : `<p><b>${m.status === 'accepted' ? 'Accepted. The alternatives are in your favorites and the check-in shows the suggestion.' : 'Declined. Nothing changed.'}</b></p>`}</div>`;
    }
    const rows = m.changes.map(c => `<tr><td>${c.label}</td><td class="n">${fmt(cfgGet(NBE_CONFIG_BASE, c.path), c.to % 1 ? 1 : 0)}</td><td class="n"><b>${fmt(c.to, c.to % 1 ? 1 : 0)}</b></td><td>${c.unit}</td><td style="white-space:normal">${c.note}</td></tr>`).join('');
    return `<div class="msg"><span class="eyebrow">${esc(m.from)} · ${m.status === 'arrived' ? 'new' : m.status}</span><h3>${esc(m.subject)}</h3><p>${esc(messageBody())}</p>
      <div class="tbl-wrap" style="background:transparent;border-color:rgba(244,241,232,.12)"><table><thead><tr><th>Target</th><th>Current</th><th>Proposed</th><th>Unit</th><th>Reference</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${m.status === 'arrived' ? `<div class="head-actions"><button class="btn" data-msg-accept="${m.id}">${I.ok}Accept new targets</button><button class="btn ghost" data-msg-decline="${m.id}">Decline</button></div>`
        : `<p><b>${m.status === 'accepted' ? 'Accepted. NBE_CONFIG updated and every score recalculated.' : 'Declined. Targets unchanged.'}</b></p>`}</div>`;
  }).join('');
}
function tickInbox() {
  let changed = false;
  S.messages.forEach(m => { if (m.status === 'transit' && Date.now() >= m.arriveAt) { m.status = 'arrived'; changed = true; } });
  if (changed) { saveState(); renderChrome(); }
  if (ui.route === 'ground') { const box = document.getElementById('inbox'); if (box && (changed || S.messages.some(m => m.status === 'transit'))) { box.innerHTML = inboxHTML(); if (changed) stagger(box.children); } }
}
setInterval(tickInbox, 1000);

let DL = null;
(async () => { try { if (window.claude && typeof window.claude.use === 'function') DL = await window.claude.use('downloads'); } catch (e) { DL = null; } })();
async function saveFile(filename, text, mime) {
  const st = document.getElementById('dlStatus'), say = s => { ui.dlStatus = s; if (st) st.textContent = s; };
  if (DL) {
    try { await DL.save({ filename, data: text }); say(`${filename} saved.`); }
    catch (e) { say(e && e.code === 'declined' ? 'Save cancelled.' : 'Saving is not available here. Use Copy JSON instead.'); }
    return;
  }
  try {
    const url = URL.createObjectURL(new Blob([text], { type: mime })), a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    say(`${filename} prepared. If nothing downloaded, use Copy JSON.`);
  } catch (e) { say('Download is blocked in this view. Use Copy JSON instead.'); }
}
async function exportData(kind) {
  const recs = allRecords(), stamp = `nbe-${isGround() ? (ui.gFilter === 'all' ? 'all-crew' : ui.gFilter) : S.profile.crew_id}-day${todayDay()}`;
  if (kind === 'json') return saveFile(`${stamp}.json`, JSON.stringify(recs, null, 2), 'application/json');
  if (kind === 'csv') return saveFile(`${stamp}.csv`, toCSV(recs), 'text/csv');
  const text = JSON.stringify(recs, null, 2), st = document.getElementById('dlStatus');
  try { await navigator.clipboard.writeText(text); ui.dlStatus = `Copied ${recs.length} records to the clipboard.`; }
  catch (e) { ui.dlStatus = 'Clipboard blocked here. Open "Example record" below and copy by hand.'; }
  if (st) st.textContent = ui.dlStatus;
}

/* ═══════════ 6 · About & Method ═══════════ */
// Body Mass state NBE's rules give for a steady intake (fraction of the energy target), for the validation table.
const valMass = r => { const d = Math.round((1 - r) * 1000) / 1000, C = NBE_CONFIG.radar.mass; return d >= C.actDeficit ? 'act' : d >= C.watchDeficit ? 'watch' : 'ok'; };
// Reported ISS body-mass loss (Zwart et al., 2014: 2.8–4.4% by device, mostly in the first 30 days) drawn as a band,
// with the day NBE's Body Mass signal would fire at 80% intake. Reconstructed from group means, not individual data.
function validationChart() {
  const W = 640, H = 222, L = 48, R = 16, T = 18, B = 46, D = 180, Y = 5;
  const x = d => L + d / D * (W - L - R), y = p => T + p / Y * (H - T - B);
  const k = d => 1 - Math.exp(-d / 10);   // most of the loss inside 30 days, then flat
  const days = Array.from({ length: 61 }, (_, i) => i * 3);
  const lo = days.map(d => `${x(d).toFixed(1)},${y(2.8 * k(d)).toFixed(1)}`), hi = days.map(d => `${x(d).toFixed(1)},${y(4.4 * k(d)).toFixed(1)}`).reverse();
  const mid = days.map(d => `${x(d).toFixed(1)},${y(3.6 * k(d)).toFixed(1)}`).join(' ');
  const fire = 7, grid = [0, 1, 2, 3, 4, 5].map(p => `<line x1="${L}" x2="${W - R}" y1="${y(p)}" y2="${y(p)}" class="vc-grid"/><text x="${L - 8}" y="${y(p) + 4}" text-anchor="end" class="vc-ax">${p ? '−' + p : 0}%</text>`).join('');
  const xt = [0, 30, 60, 90, 120, 150, 180].map(d => `<text x="${x(d)}" y="${H - B + 20}" text-anchor="middle" class="vc-ax">${d}</text>`).join('');  // y labels at H-B+20
  return `<figure class="vc"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="ISS crews lost 2.8 to 4.4 percent of body mass, mostly in the first 30 days. NBE's Body Mass signal would fire at day ${fire}.">
    ${grid}${xt}<text x="${x(90)}" y="${H - 2}" text-anchor="middle" class="vc-ax">flight day</text>
    <polygon points="${lo.join(' ')} ${hi.join(' ')}" class="vc-band"/><polyline points="${mid}" class="vc-line"/>
    <line x1="${x(fire)}" x2="${x(fire)}" y1="${T - 6}" y2="${H - B}" class="vc-fire"/>
    <text x="${x(fire) + 6}" y="${T + 4}" class="vc-lab vc-lab-act vc-long">NBE: Body Mass ${STATE_WORD[valMass(0.8)]} by day ${fire}</text>
    <text x="${x(fire) + 6}" y="${T + 6}" class="vc-lab vc-lab-act vc-short">NBE ${STATE_WORD[valMass(0.8)]} · day ${fire}</text>
    <text x="${x(60)}" y="${y(4.4) + 18}" class="vc-lab vc-long">NASA observed: −2.8% to −4.4% body mass, 25 ISS crew</text>
    <text x="${x(70)}" y="${y(1.9)}" class="vc-lab vc-short">NASA: −2.8 to −4.4%</text>
  </svg><figcaption>Band drawn from the reported group range (Zwart et al., 2014), not from individual crew data. Day ${fire} is the latest the signal fires: at a steady 80% intake it already shows ${STATE_WORD[valMass(0.8)]} on the first ${NBE_CONFIG.movingAverageDays}-day average.</figcaption></figure>`;
}
function viewAbout() {
  const W = NBE_CONFIG.readinessWeights, sw = Object.values(W).reduce((a, b) => a + b, 0);
  const R = NBE_CONFIG.radar;
  return `<div class="screen">
    <div class="page-head"><div><span class="eyebrow">About & Method</span><h1 class="slogan-big">Fuel for the long way home.</h1>
      <p>NBE is health monitoring for astronauts, built from nutrition outward. One check-in of under two minutes covers food, fluids, exercise, sleep, mood, fatigue and a body check (resting heart rate, symptoms, warning signs). NBE turns it into transparent risk signals the astronaut can act on, and into structured records for researchers on Earth.</p></div></div>
    <div class="notice">NBE supports, not replaces, the flight surgeon. It shows risk signals. It does not diagnose.</div>
    <section class="card sec" aria-labelledby="chTitle"><div class="sec-title"><h2 id="chTitle">How NBE answers the challenge</h2><p>"Build health monitoring software that gathers health indicators and enables astronauts to evaluate and act on the status of their health."</p></div>
      <div class="tbl-wrap"><table class="earth"><thead><tr><th>Hazard named in the challenge</th><th>Indicators NBE gathers</th><th>How the astronaut evaluates and acts</th></tr></thead><tbody>
        <tr><td><b>Bone loss</b> (altered gravity)</td><td>Calcium, vitamin D, protein, resistance minutes against NASA's ISS exercise schedule</td><td>Bone signal, NASA flight reference (1–2% bone density a month), Act Now: ARED session, calcium foods</td></tr>
        <tr><td><b>Immune changes</b></td><td>Daily body check: rash, respiratory symptoms, cold sore, fever, stomach upset</td><td>Immune signal with 7-day persistence, report to the flight surgeon, extra fluids with fever</td></tr>
        <tr><td><b>Cardiovascular events</b></td><td>Morning resting heart rate against the member's own baseline; warning signs (chest pain, palpitations, fainting, breathlessness)</td><td>Heart signal; any warning sign shows "Contact the flight surgeon now" at once</td></tr>
        <tr><td><b>Behavioral health</b> (isolation and confinement)</td><td>Mood, sleep, perceived fatigue (Samn-Perelli), appetite, menu fatigue, menu variety on board</td><td>Mind signal, private call with family or psychologist, bonus food, Houston messages with light delay</td></tr>
        <tr><td><b>Space radiation</b></td><td>NASA DONKI solar flares and particle events; mission-day dose estimate from NASA ISS data</td><td>Radiation context and shielding reminder; the onboard dosimeter stays the source of truth</td></tr>
        <tr><td><b>Hostile closed environment</b> (fixed food stores)</td><td>Every logged portion counts against ship stock</td><td>Food Stores forecast, swaps for short items, resupply manifest for Ground Control</td></tr>
      </tbody></table></div>
      <p class="status-line">The astronaut sees their own data first; Ground Control sees the whole crew; nobody is ranked.</p>
    </section>
    <section class="card sec"><div class="sec-title"><h2>How the Crew Readiness Score works</h2><p>Rules only. No AI.</p></div>
      <div class="prose"><p>Each of seven components gets a 0–100 value for the day. The score is their weighted average. The dashboard shows every component's points, so a change in the score always has a visible cause.</p>
      <ul>
        <li><strong>Energy balance</strong>: intake ÷ target. 100 inside ${NBE_CONFIG.energy.okBand[0] * 100}–${NBE_CONFIG.energy.okBand[1] * 100} % of target, lower outside it. Target = individual energy + ${NBE_CONFIG.energy.evaKcalPerHour} kcal per EVA hour. Individual energy comes from NASA's Estimated Energy Requirement equation, which is different for men and women and uses age, body mass, height and an activity factor of ${NBE_CONFIG.energy.activityFactor} (JSC-67378). Race and ethnicity are not part of the equation. If age, mass or height is missing, NBE falls back to ${fmt(NBE_CONFIG.energy.defaultKcal)} kcal (NASA-STD-3001, V2 7003). The crew can also set the target by hand.</li>
        <li><strong>Protein</strong>: intake ÷ (${NBE_CONFIG.protein.gPerKg} g × body mass), capped at 100.</li>
        <li><strong>Bone nutrients</strong>: half from calcium ÷ ${fmt(NBE_CONFIG.calcium.mgPerDay)} mg, half from the vitamin D supplement.</li>
        <li><strong>Hydration</strong>: fluids ÷ the larger of ${NBE_CONFIG.fluid.mlPerKg} ml/kg and ${fmt(NBE_CONFIG.fluid.minMaleMl)} ml (men) or ${fmt(NBE_CONFIG.fluid.minFemaleMl)} ml (women).</li>
        <li><strong>Exercise adherence</strong>: ${Math.round(NBE_CONFIG.exercise.resistanceShare * 100)} % resistance minutes ÷ ${NBE_CONFIG.exercise.resistanceMin}, ${Math.round((1 - NBE_CONFIG.exercise.resistanceShare) * 100)} % aerobic minutes ÷ ${NBE_CONFIG.exercise.aerobicMin}. These are NASA's ISS schedule: 2.5 h blocks, ${NBE_CONFIG.exercise.daysPerWeek} days a week, 1.5 h resistive and 1 h aerobic (<a href="https://ntrs.nasa.gov/api/citations/20110016265/downloads/20110016265.pdf" target="_blank" rel="noopener">Loehr et al., NASA NTRS 20110016265</a>). The check-in stops at 100 % of the schedule, and one rest day in any 7 is left out of the score.</li>
        <li><strong>Sleep</strong>: hours ÷ ${NBE_CONFIG.sleep.targetH}.</li>
        <li><strong>Mood & appetite</strong>: half from mood (1–5), half from appetite, minus ${NBE_CONFIG.mind.menuFatiguePenalty} points with menu fatigue. Appetite uses a linear penalty curve: Normal = 100 %, and each step away from it, more or less, loses ${NBE_CONFIG.mind.appetitePenaltyPerStep} points.</li>
        <li><strong>Perceived fatigue</strong>: the Samn-Perelli 7-point scale (1 fully alert … 7 completely exhausted), the self-report fatigue measure used by the <a href="https://ntrs.nasa.gov/api/citations/20230009813/downloads/2023-07-18%20Flynn-Evans%20SWS.pdf" target="_blank" rel="noopener">NASA Ames Fatigue Countermeasures Laboratory</a>. 1–${NBE_CONFIG.fatigue.fullScoreAt} = 100 %, then linear down to 0 % at 7. Not rated = left out of the score that day. It feeds the Mind signal together with mood.</li>
      </ul>
      <p>Weights: ${COMP.map(c => `${c.label} ${Math.round(W[c.k] / sw * 100)} %`).join(' · ')} <span class="todo">TODO · team to tune</span></p></div>
    </section>
    <section class="card sec"><div class="sec-title"><h2>Risk Radar rules</h2><p>3 states: OK · Watch · Act</p></div>
      <div class="prose"><ul>
        <li><strong>Bone</strong>: Watch if calcium or protein is under ${R.bone.nutrientLowRatio * 100} % of target, vitamin D is missed, or resistance work is under ${R.bone.resistanceMissedRatio * 100} % of target. Act if a nutrient is low and resistance work was missed on the same day.</li>
        <li><strong>Body Mass</strong>: uses the ${NBE_CONFIG.movingAverageDays}-day moving average of energy balance. Watch at a ${R.mass.watchDeficit * 100} % deficit, Act at ${R.mass.actDeficit * 100} %. One low day does not trigger it.</li>
        <li><strong>Hydration</strong>: Watch under ${R.hydration.watchRatio * 100} % of today's target or of the 7-day average, Act under ${R.hydration.actRatio * 100} % today. Low fluid raises kidney stone risk.</li>
        <li><strong>Immune</strong>: Watch with ${NBE_CONFIG.immune.watchSymptoms} symptom today; Act with fever, ${NBE_CONFIG.immune.actSymptoms} or more symptoms, or symptoms on ${NBE_CONFIG.immune.persistDays} of the last 7 days. On the ISS, 46 crew had 3.40 clinical events per flight-year, mostly skin rashes and respiratory symptoms (<a href="https://doaj.org/article/4a2d9799a1e84b4d8536681e0aa04515" target="_blank" rel="noopener">Crucian et al. 2016, NASA JSC</a>).</li>
        <li><strong>Heart</strong>: any warning sign is Act and shows "Contact the flight surgeon now". Otherwise the morning resting heart rate is compared with the member's own median of the last 14 days (after ${NBE_CONFIG.heart.baselineMin} readings): +${NBE_CONFIG.heart.watchDelta} bpm Watch, +${NBE_CONFIG.heart.actDelta} bpm Act. No reading = No data.</li>
        <li><strong>Radiation (context)</strong>: ${NBE_CONFIG.radiation.issSixMonthMsv[0]}–${NBE_CONFIG.radiation.issSixMonthMsv[1]} mSv per six-month ISS stay (<a href="https://webarchive.library.unt.edu/eot2008/20090112024921/http://spaceflight.nasa.gov/spacenews/factsheets/pdfs/radiation.pdf" target="_blank" rel="noopener">NASA Facts</a>) against the ${NBE_CONFIG.radiation.careerLimitMsv} mSv career limit (<a href="https://www.nasa.gov/wp-content/uploads/2023/03/radiation-protection-technical-brief-ochmo.pdf" target="_blank" rel="noopener">NASA-STD-3001, OCHMO brief</a>). An estimate for context, never a dose reading.</li>
        <li><strong>Mind</strong>: flags for mood ≤ ${R.mind.lowMood}, sleep under ${R.mind.lowSleepH} h, appetite ${R.mind.appetiteDeviation}+ step away from Normal (either way), fatigue ≥ ${R.mind.highFatigue}/7 and menu fatigue. ${R.mind.watchFlags} flag = Watch, ${R.mind.actFlags} or more = Act.</li>
      </ul><p>All thresholds are provisional <span class="todo">TODO · team to define</span></p></div>
    </section>
    <section class="card sec" aria-labelledby="earthTitle"><div class="sec-title"><h2 id="earthTitle">Beyond spaceflight</h2><p>The same engine works wherever a small group eats from fixed stores, far from help</p></div>
      <div class="tbl-wrap"><table class="earth"><thead><tr><th>Setting</th><th>Why it fits</th><th>What NBE brings</th></tr></thead><tbody>
        <tr><td><b>Antarctic research stations</b></td><td>ESA's Concordia crew is cut off for about nine months each winter with "no visitors and no chance for rescue", which is why ESA uses it as a Mars analog (<a href="https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/Research/Mission_to_Mars_via_Antarctica" target="_blank" rel="noopener">ESA</a>).</td><td>Daily check-in, Mind signal for isolation and menu fatigue, Food Stores forecast until the first summer flight.</td></tr>
        <tr><td><b>Submarines</b></td><td>A Royal Navy study of 62 days at sea found diets with 50–100% excess salt, fat, sugar and energy, reconstructed from store-to-galley records (<a href="https://jrnms.bmj.com/content/71/1/19" target="_blank" rel="noopener">Gilbert & Brooks, J R Nav Med Serv</a>).</td><td>Intake against individual targets instead of after-the-fact audits; stock that counts itself from what the crew logs.</td></tr>
        <tr><td><b>Nursing homes</b></td><td>About 27% of long-term care residents with dementia are malnourished and 57% are at risk (pooled, 24 studies) (<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10343750" target="_blank" rel="noopener">systematic review and meta-analysis</a>).</td><td>Icon-based check-in staff can do in two minutes, energy and protein against each resident's own target, appetite scored both ways, Ground Control view for the care team.</td></tr>
        <tr><td><b>Food banks</b></td><td>Food banks set distribution from donations that "cannot completely satisfy the need", so forecasting matters (<a href="https://par.nsf.gov/servlets/purl/10528144" target="_blank" rel="noopener">Odubela et al., 2024</a>).</td><td>Days of supply per item, run-out dates, ration plans and a resupply manifest with estimated mass.</td></tr>
      </tbody></table></div>
    </section>
    <section class="card sec" aria-labelledby="valTitle"><div class="sec-title"><h2 id="valTitle">Checked against NASA flight data</h2><p>What NASA observed on the ISS, and what NBE's current rules would have said</p></div>
      ${validationChart()}
      <div class="tbl-wrap"><table class="earth"><thead><tr><th>What NASA observed</th><th>What NBE would do (current rules)</th></tr></thead><tbody>
        <tr><td><b>Energy and body mass.</b> 25 ISS crew members ate about 80% of their estimated energy requirement and lost 2.8–4.4% of body mass (by device), mostly in the first 30 days. The loss tracked energy intake (<a href="https://pubmed.ncbi.nlm.nih.gov/25197887/" target="_blank" rel="noopener">Zwart et al., 2014</a>).</td><td>Eating 80% of target is a 20% deficit on the ${NBE_CONFIG.movingAverageDays}-day average, right on the Act line, so Body Mass shows <b>${STATE_WORD[valMass(0.8)]}</b> within the first week, while most of the loss is still ahead. At 90% it shows ${STATE_WORD[valMass(0.9)]}.</td></tr>
        <tr><td><b>Bone.</b> In 42 ISS astronauts, crews with the advanced resistive device (ARED), adequate energy intake and vitamin D came home with bone density nearly unchanged; crews with the interim device lost bone (<a href="https://ntrs.nasa.gov/citations/20140013483" target="_blank" rel="noopener">Smith et al., NASA</a>; <a href="https://www.nasa.gov/news-release/nasa-study-provides-new-findings-on-protecting-astronauts-bones-through-diet-and-exercise" target="_blank" rel="noopener">NASA, 2012</a>).</td><td>Bone stays OK only when the resistance session (≥ ${Math.round(NBE_CONFIG.exercise.resistanceMin * NBE_CONFIG.radar.bone.resistanceMissedRatio)} of ${NBE_CONFIG.exercise.resistanceMin} min), calcium, protein and vitamin D are on track: the same factors that separated the two groups. NBE logs minutes, not load, so device load stays with the exercise team.</td></tr>
        <tr><td><b>Bone loss rate.</b> Without full protection, ISS crews lost ${NBE_CONFIG.flightRef.bmdLossPerMonth[0]}–${NBE_CONFIG.flightRef.bmdLossPerMonth[1]}% bone density a month (<a href="https://ntrs.nasa.gov/citations/20090041838" target="_blank" rel="noopener">Spector et al.</a>).</td><td>The dashboard's flight reference turns the mission day into the expected range, so the crew sees why the Bone signal matters.</td></tr>
        <tr><td><b>Immune.</b> 46% of 46 ISS crew members had a notable clinical event; rashes and respiratory symptoms were the most common (<a href="https://doaj.org/article/4a2d9799a1e84b4d8536681e0aa04515" target="_blank" rel="noopener">Crucian et al., 2016</a>).</td><td>The body check logs those same symptoms. Immune shows Watch at ${NBE_CONFIG.immune.watchSymptoms} symptom and Act at ${NBE_CONFIG.immune.actSymptoms}, with fever, or on ${NBE_CONFIG.immune.persistDays} symptom days in a week.</td></tr>
      </tbody></table></div>
      <p class="status-line">Group results from NASA publications, not individual crew records. Open individual ISS nutrition data sit in NASA's Life Sciences Data Archive (access by request); the open human data in OSDR come from the 3-day Inspiration4 flight and cover blood and omics, not diet or bone (<a href="https://www.nature.com/articles/s41526-024-00393-5" target="_blank" rel="noopener">Sanders et al., 2024</a>).</p>
    </section>
    <section class="card sec" aria-labelledby="dataTitle"><div class="sec-title"><h2 id="dataTitle">Data behind the numbers</h2><p>Where each value comes from</p></div>
      <div class="prose"><ul>
        <li><strong>Menu nutrients</strong>: ${MENU.filter(m => m.src).length} of ${MENU.filter(m => !m.custom).length} items have a cited source: <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">USDA FoodData Central</a> (SR Legacy, or the FNDDS survey database for mixed dishes), per USDA household portion, and <a href="https://www.nescon.medicina.ufmg.br/biblioteca/imagem/1549.pdf" target="_blank" rel="noopener">TACO</a> (NEPA/UNICAMP) for pão de queijo. Where USDA has no exact item, the closest food is used and named in the table. <span class="todo">TODO · NASA Space Food Systems Laboratory values for the flight items</span></li>
        <li><strong>Bone</strong>: ISS crews lost ~${NBE_CONFIG.flightRef.bmdLossPerMonth[0]}–${NBE_CONFIG.flightRef.bmdLossPerMonth[1]}% bone density per month at the lumbar spine and hip; hip trabecular ${NBE_CONFIG.flightRef.hipTrabecularPerMonth}%/month in 16 ISS astronauts (<a href="https://ntrs.nasa.gov/citations/20090041838" target="_blank" rel="noopener">Spector et al., NASA JSC-CN-19424</a>).</li>
        <li><strong>Body mass</strong>: crews "lose 2-5% of their body mass in the first month of flight, and maintain the lower body mass during flight" (<a href="https://ntrs.nasa.gov/citations/20140013313" target="_blank" rel="noopener">Smith, Heer & Zwart, NASA JSC-CN-32182</a>).</li>
        <li><strong>NASA Open Science Data Repository</strong>: OSDR holds open human data from the 3-day Inspiration4 flight (OSD-569 to OSD-687: blood panels, omics, microbiome; <a href="https://www.nature.com/articles/s41526-024-00393-5" target="_blank" rel="noopener">Sanders et al., 2024</a>). It has no diet, body mass or bone data, so NBE checks its rules against NASA's published ISS results instead (see "Checked against NASA flight data").</li>
      </ul></div>
      <details class="bonus-add"><summary>Menu nutrient table (${MENU.filter(m => !m.custom).length} items)</summary>
        <div class="tbl-wrap"><table class="schema"><thead><tr><th>Item</th><th>Portion</th><th>kcal</th><th>Protein g</th><th>Ca mg</th><th>Source</th></tr></thead><tbody>
        ${MENU.filter(m => !m.custom).map(m => `<tr><td style="font-family:var(--f-sans)">${esc(m.name)}</td><td>${m.src ? `${esc(m.src.portion)} (${fmt(m.src.g, m.src.g % 1 ? 2 : 0)} g)` : '–'}</td><td>${m.kcal}</td><td>${m.protein}</td><td>${m.ca}</td><td style="font-family:var(--f-sans)">${m.src ? `<a href="${srcUrl(m.src)}" target="_blank" rel="noopener">${esc(srcLabel(m.src))}</a>${m.src.note ? ` · ${esc(m.src.note)}` : ''}` : '<span class="todo">Illustrative</span>'}</td></tr>`).join('')}
        </tbody></table></div></details>
    </section>
    <section class="card sec"><div class="sec-title"><h2>Food Stores</h2><p>One ship-wide inventory, fed by the check-in</p></div>
      <div class="prose"><ul>
        <li><strong>Stock</strong> of an item = last inventory count + resupplies + audit corrections − every portion logged in a check-in. It is recomputed from the check-ins, so editing a day never subtracts twice. Personal bonus containers keep their own count for one crew member.</li>
        <li><strong>Consumption</strong> = whole-crew portions per day over the last ${NBE_CONFIG.movingAverageDays} days. <strong>Days of supply</strong> = stock ÷ consumption; <strong>runs out</strong> = today + days of supply.</li>
        <li><strong>kcal-days</strong> = energy of everything on board ÷ the crew's daily need (each member's NASA EER plus the 7-day EVA average). Protein and calcium are worked out the same way against each member's targets.</li>
        <li><strong>Supply signal</strong> (Ground Control only): Act when energy on board covers fewer days than are left; Watch when an item or a nutrient runs out before the end of the mission + ${NBE_CONFIG.stores.marginDays} days of margin; otherwise OK. Low variety (under ${Math.round(NBE_CONFIG.stores.lowVarietyRatio * 100)} % of the menu in stock) together with menu fatigue raises a Mind flag.</li>
        <li><strong>Crew members</strong> see only ship totals ("X left on board") in the check-in, never who ate what. Items at zero are disabled, short favorites are flagged and Act Now suggests same-group swaps. Houston can send swap suggestions with the usual light delay.</li>
        <li><strong>Resupply mass</strong> is estimated at ${NBE_CONFIG.stores.packedKgPerCrewDay} kg of packaged food per crew-day (${NBE_CONFIG.stores.packedKgPerCrewDayEva} kg on EVA days), from <a href="https://ntrs.nasa.gov/api/citations/20230013896/downloads/Logistics_BeyondLEO-ASCEND2023-Pres.pdf" target="_blank" rel="noopener">Lynch & Goodliff, NASA, 2023</a>. ISS food keeps ${NBE_CONFIG.stores.shelfLifeYearsIss} years at room temperature and the ISS menu repeats every ${NBE_CONFIG.stores.menuCycleDays} days; a Mars mission needs a 5-year shelf life (<a href="https://ntrs.nasa.gov/api/citations/20170010125/downloads/20170010125.pdf" target="_blank" rel="noopener">Douglas, NASA HRP</a>). So most items carry no expiry inside a 180-day mission.</li>
        <li><strong>Input</strong>: the check-in does the counting. Cargo arrivals come from a manifest (typed or imported as CSV/JSON) and Ground Control can correct counts with a reason. Logging by icons follows NASA's <a href="https://www.challenge.gov/toolkit/case-studies/iss-food-intake-tracker" target="_blank" rel="noopener">ISS Food Intake Tracker</a>. No photo recognition: it would need an external AI model and is not reliable enough for nutrition.</li>
      </ul><p>Sample stock, margin and expiry dates are demo values <span class="todo">TODO · team to define with the flight manifest</span></p></div>
    </section>
    <section class="sec"><div class="sec-title"><h2>Targets in NBE_CONFIG</h2><p>Live values, including any update accepted from Houston</p></div>
      <div class="tbl-wrap"><table class="schema"><thead><tr><th>Target</th><th>Value</th><th>Unit</th><th>Source</th></tr></thead><tbody>
      ${CONFIG_META.map(([p, l, u, src, todo]) => { const v = cfgGet(NBE_CONFIG, p), changed = p in (S.cfgOverrides || {});
        return `<tr><td style="font-family:var(--f-sans)">${l}</td><td>${fmt(v, v % 1 ? 1 : 0)}</td><td>${u}</td><td>${src} ${todo ? '<span class="todo">TODO</span>' : '<span class="src-ok">CITED</span>'}${changed ? ' <span class="todo">UPDATED BY HOUSTON</span>' : ''}</td></tr>`; }).join('')}
      </tbody></table></div>
      <p class="status-line">Menu: NASA Artemis II crew menu. Nutrients: USDA FoodData Central and TACO for ${MENU.filter(m => m.src).length} of ${MENU.filter(m => !m.custom).length} items (see "Data behind the numbers").</p>
    </section>
    <section class="card sec refs" aria-labelledby="refTitle"><div class="sec-title"><h2 id="refTitle">References</h2><p>Every number in NBE traces back to one of these</p></div>
      <div class="ref-grid">
        <div><h3>NASA standards</h3><ul>
          <li><a href="https://www.nasa.gov/reference/7-0-habit-ability-functions-vol-2/" target="_blank" rel="noopener">NASA-STD-3001 Vol. 2, 7.0</a>: 3,035 kcal/day fallback (V2 7003), +200 kcal per EVA hour (V2 7004)</li>
          <li><a href="https://ntrs.nasa.gov/api/citations/20205008306/downloads/JSC67378%20Expl%20Nutr%20Reqs%20042020.pdf" target="_blank" rel="noopener">NASA JSC-67378 Rev. 1 (2020)</a>: energy equation, fluid, protein, calcium, vitamin D</li>
          <li><a href="https://www.nasa.gov/wp-content/uploads/2023/03/radiation-protection-technical-brief-ochmo.pdf" target="_blank" rel="noopener">NASA-STD-3001 Vol. 1, OCHMO radiation brief</a>: 600 mSv career limit</li>
          <li><a href="https://www.nasa.gov/wp-content/uploads/2023/12/ochmo-tb-013-food-and-nutrition.pdf" target="_blank" rel="noopener">NASA OCHMO Technical Brief: Food and Nutrition</a></li></ul></div>
        <div><h3>NASA flight data and reports</h3><ul>
          <li><a href="https://ntrs.nasa.gov/api/citations/20110016265/downloads/20110016265.pdf" target="_blank" rel="noopener">Loehr et al., ISS exercise conditioning</a>: 1.5 h resistive + 1 h aerobic, 6 days a week</li>
          <li><a href="https://ntrs.nasa.gov/citations/20090041838" target="_blank" rel="noopener">Spector et al., JSC-CN-19424</a>: bone loss 1–2% a month</li>
          <li><a href="https://ntrs.nasa.gov/citations/20140013313" target="_blank" rel="noopener">Smith, Heer & Zwart, JSC-CN-32182</a>: 2–5% body mass lost in month one</li>
          <li><a href="https://pubmed.ncbi.nlm.nih.gov/25197887/" target="_blank" rel="noopener">Zwart et al. 2014</a>, Aviat Space Environ Med: body mass and energy intake in 25 ISS crew</li>
          <li><a href="https://ntrs.nasa.gov/citations/20140013483" target="_blank" rel="noopener">Smith et al., NASA</a> (JBMR 2012, update 2014): ARED, energy and vitamin D protect bone; 800 IU/d vitamin D on the ISS</li>
          <li><a href="https://doaj.org/article/4a2d9799a1e84b4d8536681e0aa04515" target="_blank" rel="noopener">Crucian et al. 2016</a>: in-flight clinical and immune events</li>
          <li><a href="https://webarchive.library.unt.edu/eot2008/20090112024921/http://spaceflight.nasa.gov/spacenews/factsheets/pdfs/radiation.pdf" target="_blank" rel="noopener">NASA Facts: Understanding Space Radiation</a>: 80–160 mSv per six-month ISS stay</li>
          <li><a href="https://ntrs.nasa.gov/api/citations/20230009813/downloads/2023-07-18%20Flynn-Evans%20SWS.pdf" target="_blank" rel="noopener">NASA Ames Fatigue Countermeasures Lab</a>: Samn-Perelli fatigue scale</li>
          <li><a href="https://www.sciencedaily.com/releases/2014/08/140807215803.htm" target="_blank" rel="noopener">Barger et al., Lancet Neurology 2014</a>: 8.5 h sleep scheduled, 6.1 h slept on the ISS</li>
          <li><a href="https://ntrs.nasa.gov/api/citations/20230013896/downloads/Logistics_BeyondLEO-ASCEND2023-Pres.pdf" target="_blank" rel="noopener">Lynch & Goodliff 2023</a> and <a href="https://ntrs.nasa.gov/api/citations/20170010125/downloads/20170010125.pdf" target="_blank" rel="noopener">Douglas, NASA HRP</a>: food mass, shelf life, menu cycle</li></ul></div>
        <div><h3>Data and menu</h3><ul>
          <li><a href="https://kauai.ccmc.gsfc.nasa.gov/DONKI/" target="_blank" rel="noopener">NASA DONKI</a> via <a href="https://api.nasa.gov/" target="_blank" rel="noopener">NASA Open APIs</a>: solar flares and particle events. Context only; never changes targets. Source now: <strong>${DONKI.status === 'ready' ? (DONKI.source === 'live' ? 'live' : 'offline · cached data') : 'checking…'}</strong></li>
          <li><a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">USDA FoodData Central</a> (SR Legacy and FNDDS) and <a href="https://www.nescon.medicina.ufmg.br/biblioteca/imagem/1549.pdf" target="_blank" rel="noopener">TACO, NEPA/UNICAMP</a>: nutrients per portion</li>
          <li><a href="https://www.nasa.gov/missions/artemis/artemis-ii/artemis-ii-whats-on-the-menu" target="_blank" rel="noopener">Artemis II: What's on the menu</a>, <a href="https://www.nasa.gov/wp-content/uploads/2026/03/np-2026-01-001-jsc-artemis-ii-crew-menu-infographic-3-06-26.pdf" target="_blank" rel="noopener">crew menu infographic</a> and <a href="https://www.scientificamerican.com/article/what-are-nasas-artemis-ii-astronauts-eating-58-tortillas-43-cups-of-coffee/" target="_blank" rel="noopener">Scientific American</a>: onboard menu and bonus containers</li>
          <li><a href="https://www.nasa.gov/osdr-latest-news-soma-publications" target="_blank" rel="noopener">NASA OSDR</a> and <a href="https://www.nature.com/articles/s41526-024-00393-5" target="_blank" rel="noopener">Sanders et al. 2024</a>: open human spaceflight data (Inspiration4)</li></ul></div>
        <div><h3>Design and access</h3><ul>
          <li><a href="https://www.challenge.gov/toolkit/case-studies/iss-food-intake-tracker" target="_blank" rel="noopener">ISS Food Intake Tracker</a> and <a href="https://www.topcoder.com/case-studies/nasa-iss-fit" target="_blank" rel="noopener">NASA ISS FIT</a>: icon-based, low-burden logging</li>
          <li><a href="https://nasa.github.io/nasawds-site/components/typography" target="_blank" rel="noopener">NASA Web Design System</a>: Public Sans and DM Mono; <a href="https://fonts.google.com/specimen/Archivo" target="_blank" rel="noopener">Archivo</a> for display</li>
          <li><a href="https://www.w3.org/WAI/WCAG21/Understanding/target-size.html" target="_blank" rel="noopener">WCAG 2.5.5 Target Size</a>: 44 px touch targets</li>
          <li><a href="https://www.federalregister.gov/documents/2024/03/29/2024-06469/revisions-to-ombs-statistical-policy-directive-no-15-standards-for-maintaining-collecting-and" target="_blank" rel="noopener">OMB SPD 15 (2024)</a>: race and ethnicity options</li></ul></div>
      </div>
    </section>
    <section class="card sec"><div class="sec-title"><h2>Team NBE</h2></div>
      <div class="prose"><p class="team-roster"><b>Gabriel Guimarães · Daniel Marcos · Lucas Pires</b></p>
      <p>Three nutrition undergraduates from Brazil (one also holds a Physical Education degree and studies software development), working on the NASA Space Apps Challenge 2026 challenge “Create Health Monitoring Software for Astronauts on Space Missions”.</p>
      <p>Data stays in this browser. Each of the ${MAX_CREW} crew seats opens with its own PIN, so a member only sees their own readiness and records. Seat 7, Ground Control, is the master profile for the ground team and sees the whole crew. The 3-digit demo PINs (111 to 666) are a privacy screen, not real security; Ground Control opens without a PIN in this prototype. <button class="btn sm ghost" id="resetDemo">Reset demo data</button></p>${testBar()}</div></section>
  </div>`;
}

/* ═══════════ 0 · Crew sign-in ═══════════ */
// One card per seat. Only the signed-in member's card shows a readiness score; everyone else's stays locked.
function crewCard(st) {
  const id = st.profile.crew_id, mine = signedIn() && id === S.profile.crew_id, name = st.profile.name || 'Crew member';
  const meta = `Seat ${st.profile.slot} · ${st.profile.sex === 'F' ? 'F' : 'M'}${st.profile.age ? ' · ' + st.profile.age + ' y' : ''}`;
  let right;
  if (mine) { const sc = withCrew(st, () => { const l = currentLog(); return l === S._blank ? null : readiness(l).score; });
    right = sc == null ? '<small>No check-ins</small>' : `<b>${sc}</b><small>your readiness</small>`; }
  else right = `${I.lock}<small>${signedIn() ? 'Switch' : 'Sign in'}</small>`;
  return `<button type="button" class="rc${mine ? '' : ' locked'}" data-crew="${id}" ${mine ? 'aria-current="true"' : `aria-label="${signedIn() ? 'Switch to' : 'Sign in as'} ${esc(name)}, seat ${st.profile.slot}" aria-expanded="${ui.pinFor === id}" aria-controls="pinBox"`}>
    <span class="avatar">${esc(initials(name))}</span>
    <span class="rc-txt"><b>${esc(name)}</b><span class="eyebrow">${mine ? '<span class="you">You</span>' : ''}${meta}${mine ? ` · ${fmt(baseEnergy(st.profile).kcal)} kcal` : ''}</span></span>
    <span class="rc-score">${right}</span></button>`;
}
function groundCard() {
  return `<button type="button" class="rc rc-ground" id="groundIn" aria-label="Open Ground Control, master profile, seat ${GROUND_SEAT}. No PIN needed.">
    <span class="avatar">${I.ground}</span>
    <span class="rc-txt"><b>Ground Control</b><span class="eyebrow">Seat ${GROUND_SEAT} · Master</span></span>
    <span class="rc-score">${svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}<small>Open</small></span></button>`;
}
function pinFormHTML(id) {
  const st = ALL.crews[id]; if (!st) return '';
  const name = st.profile.name || 'Crew member';
  return `<form class="card pin-card" id="pinForm" data-for="${id}" novalidate>
    <div class="pin-head"><span class="avatar">${esc(initials(name))}</span><div><span class="eyebrow">Seat ${st.profile.slot}</span><h3>Enter ${esc(name)}'s PIN</h3></div>
      <button type="button" class="pin-close" id="pinCancel" aria-label="Close">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>
    <input id="pinIn" name="pin" type="password" class="pin-in" inputmode="numeric" autocomplete="off" maxlength="${PIN_LEN}" placeholder="• • •" aria-label="3-digit PIN for ${esc(name)}. Unlocks as soon as the third digit is entered." aria-describedby="pinErr">
    <div class="keypad" role="group" aria-label="PIN keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-key="${n}">${n}</button>`).join('')}<span aria-hidden="true"></span><button type="button" data-key="0">0</button><button type="button" data-key="back" aria-label="Delete last digit">${I.back}</button></div>
    <div class="status-line" id="pinErr" role="alert"></div>
  </form>`;
}
// The PIN is checked as soon as it has as many digits as the stored one: right → straight in, wrong → shake and clear.
let pinBusy = false;
function tryPin(force = false) {
  const f = document.getElementById('pinForm'), i = document.getElementById('pinIn'); if (!f || !i || pinBusy) return;
  const id = f.dataset.for, want = String(pinOf(id) || ''), v = i.value;
  if (!want || (!force && v.length < want.length)) return;
  if (v === want) {
    pinBusy = true; f.classList.add('ok');
    setTimeout(() => { pinBusy = false; signIn(id); }, RM ? 0 : 220);
    return;
  }
  const err = document.getElementById('pinErr'); err.textContent = v ? 'Wrong PIN. Try again.' : 'Enter the PIN.';
  if (!v) return;
  pinBusy = true; f.classList.add('bad');
  const done = () => { pinBusy = false; f.classList.remove('bad'); i.value = ''; if (!COARSE) i.focus({ preventScroll: true }); };
  if (RM) return done();
  f.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 320 }).onfinish = done;
  setTimeout(() => { if (pinBusy) done(); }, 600);
}
function viewLogin() {
  const crews = crewList(), p = S.profile;
  return `<div class="screen login">
    <div class="page-head"><div><span class="eyebrow">Crew sign-in · Day ${p.missionDay} of ${p.missionTotal}</span><h1>Who's checking in?</h1><p>Pick your profile and type your PIN. Each crew member sees only their own readiness and records, so nobody is ranked against anyone else. Ground Control sees the whole crew.</p></div></div>
    <section class="sec" aria-labelledby="loginTitle">
      <div class="sec-title"><h2 id="loginTitle">Crew roster</h2><p>${crews.length} of ${MAX_CREW} seats</p></div>
      ${ui.loginNote ? `<p class="status-line" role="status">${esc(ui.loginNote)}</p>` : ''}
      <div class="roster">${crews.map(crewCard).join('')}</div>
      <div class="ground-sep"><span class="eyebrow">Ground team</span></div>
      <div class="roster">${groundCard()}</div>
      <div id="pinBox" class="pin-box">${ui.pinFor ? pinFormHTML(ui.pinFor) : ''}</div>
    </section>
    <p class="demo-pins">${I.lock}<span><b>Demo build for the NASA Space Apps Challenge 2026.</b> Sample data only, not a medical device and not an official NASA product. <b>Test PINs follow the seat number:</b> crew seats 1 → 111, 2 → 222, up to 6 → 666. Ground Control (seat 7, master) opens without a PIN in this prototype. Stored on this device only. This is a privacy screen for the demo, not real security.</span></p>
  </div>`;
}
after.login = () => { const i = document.getElementById('pinIn'); if (i && !COARSE) i.focus({ preventScroll: true }); };
const COARSE = window.matchMedia('(pointer: coarse)').matches;   // touch: use the on-screen keypad instead of popping the system keyboard
function openPin(id) {
  ui.pinFor = ui.pinFor === id ? null : id; pinBusy = false;
  const box = document.getElementById('pinBox'); if (!box) return;
  box.innerHTML = ui.pinFor ? pinFormHTML(ui.pinFor) : '';
  document.querySelectorAll('.rc.locked[data-crew]').forEach(b => b.setAttribute('aria-expanded', b.dataset.crew === ui.pinFor));
  const f = box.firstElementChild;
  if (f) { if (!RM) f.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
    const i = document.getElementById('pinIn'); if (!COARSE) i.focus({ preventScroll: true }); f.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); }
}
function signIn(id) {
  const wasIn = signedIn();
  writeSession(id); ui.pinFor = null; ui.newPin = null; ui.loginNote = ''; ui.dlStatus = '';
  if (id === GROUND_ID) { ui.route = 'dashboard'; ui.gFilter = 'all'; setHash('dashboard'); render(true); return; }
  if (!wasIn) { ui.route = 'dashboard'; setHash('dashboard'); }
  switchCrew(id);
}
function signOut() {
  if (!isGround()) saveState();
  writeSession(null);
  ui.pinFor = null; ui.newPin = null; ui.banner = null; ui.dlStatus = ''; ui.gNote = '';
  go('dashboard');
}

/* ═══════════ 7 · Ground Control (master): the whole crew at a glance ═══════════ */
function crewSnapshot(st) {
  return withCrew(st, () => {
    const p = S.profile, base = { st, id: p.crew_id, name: p.name || 'Crew member', slot: p.slot, meta: `${p.sex === 'F' ? 'F' : 'M'}${p.age ? ' · ' + p.age + ' y' : ''}` };
    if (!loggedDays().length) return { ...base, has: false };
    const log = currentLog(), day = log.mission_day, r = readiness(log), rad = radarFor(log), t = targetsFor(log), x = totals(log);
    const spark = []; for (let d = day - 6; d <= day; d++) if (S.logs[d]) spark.push({ d, s: readiness(S.logs[d]).score });
    const band = bandOf(r.score, NBE_CONFIG.readinessBands), states = SIGNALS.map(g => rad[g.k].state);
    const urgency = states.filter(x => x === 'act').length * 10 + states.filter(x => x === 'watch').length * 3 + (100 - r.score) / 100;
    return { ...base, has: true, day, today: !!S.logs[todayDay()], score: r.score, band, rad, t, x, spark, urgency };
  });
}
function sparkSVG(pts, band) {
  if (pts.length < 2) return '<span class="status-line">One day logged</span>';
  const W = 160, H = 40, xs = i => 4 + i * (W - 8) / (pts.length - 1), ys = v => 4 + (1 - v / 100) * (H - 8);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${xs(i).toFixed(1)},${ys(p.s).toFixed(1)}`).join(' '), last = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Readiness, last ${pts.length} days: ${pts.map(p => p.s).join(', ')}"><line x1="4" x2="${W - 4}" y1="${ys(NBE_CONFIG.readinessBands.ok)}" y2="${ys(NBE_CONFIG.readinessBands.ok)}" class="spark-ok"/><path d="${d}" style="stroke:${STATE_COLOR[band]}"/><circle cx="${xs(pts.length - 1)}" cy="${ys(last.s)}" r="3.5" style="fill:${STATE_COLOR[band]}"/></svg>`;
}
function overviewCard(c) {
  const head = `<header class="oc-head"><span class="avatar">${esc(initials(c.name))}</span><div class="oc-id"><b>${esc(c.name)}</b><span class="eyebrow">Seat ${c.slot} · ${c.meta}</span></div>`;
  if (!c.has) return `<article class="card oc" aria-label="${esc(c.name)}, seat ${c.slot}: no check-ins yet">${head}<span class="oc-none">No check-ins</span></header>
    <p class="status-line">No readiness score until ${esc(c.name)} logs a first check-in.</p></article>`;
  const mini = (l, v, tg, u) => { const pc = Math.round(v / (tg || 1) * 100), cs = bandOf(Math.min(pc, 100), { ok: 95, watch: 75 });
    return `<div class="oc-row"><span>${l}</span><div class="bar"><i data-w="${Math.min(100, pc)}" style="width:${Math.min(100, pc)}%;background:${STATE_COLOR[cs]}"></i></div><span class="mono">${pc}%</span></div>`; };
  const acts = SIGNALS.filter(g => needsAction(c.rad[g.k].state)).length;
  return `<article class="card oc ${acts ? 'oc-' + (SIGNALS.some(g => c.rad[g.k].state === 'act') ? 'act' : 'watch') : ''}" aria-label="${esc(c.name)}, seat ${c.slot}: readiness ${c.score}, ${STATE_WORD[c.band]}">
    ${head}<div class="oc-score"><b class="st-${c.band}">${c.score}</b>${badge(c.band)}</div></header>
    <div class="oc-trend">${sparkSVG(c.spark, c.band)}<span class="eyebrow">${c.today ? 'Checked in today' : `Last check-in · Day ${c.day}`}</span></div>
    <div class="oc-sigs">${SIGNALS.map(g => { const v = c.rad[g.k]; return `<span class="oc-sig ${v.state}" title="${esc(g.label + ': ' + v.why.join(' · '))}">${I[g.k]}<span class="oc-sl">${g.label}</span>${badge(v.state)}</span>`; }).join('')}</div>
    <div class="oc-rows">${mini('Energy', c.x.kcal, c.t.energy)}${mini('Protein', c.x.protein, c.t.protein)}${mini('Fluids', c.x.fluid, c.t.fluid)}</div>
    <footer class="oc-foot"><span class="status-line">${acts ? esc(SIGNALS.filter(g => needsAction(c.rad[g.k].state)).map(g => `${g.label}: ${c.rad[g.k].why[0]}`).join(' · ')) : 'All systems nominal.'}</span><button type="button" class="btn sm ghost" data-gview="${c.id}">Records</button></footer>
  </article>`;
}
function viewOverview() {
  const p = S.profile, snaps = crewList().map(crewSnapshot), logged = snaps.filter(c => c.has);
  const nAct = logged.filter(c => SIGNALS.some(g => c.rad[g.k].state === 'act')).length;
  const nWatch = logged.filter(c => !SIGNALS.some(g => c.rad[g.k].state === 'act') && SIGNALS.some(g => c.rad[g.k].state === 'watch')).length;
  const nToday = logged.filter(c => c.today).length;
  const list = ui.ovSort === 'urgent' ? [...snaps].sort((a, b) => (b.has ? b.urgency : -1) - (a.has ? a.urgency : -1)) : snaps;
  const stat = (v, l, cls = '') => `<div class="card ov-stat ${cls}"><b>${v}</b><span>${l}</span></div>`;
  return `<div class="screen">
    <div class="page-head"><div><span class="eyebrow">Ground Control · Master view · Day ${p.missionDay} of ${p.missionTotal}</span><h1>Crew overview</h1><p>Every crew member's readiness, Risk Radar and intake against target, for the flight surgeon and the ground team. On board, each member sees only their own.</p></div>
      <div class="head-actions">${spaceChip()}<button type="button" class="btn sm ghost" id="signOut">${I.signout}Sign out</button></div></div>
    ${testBar()}
    <div class="g4 ov-stats">${stat(`${snaps.length}<small>/${MAX_CREW}</small>`, 'Crew on board')}${stat(`${nToday}<small>/${snaps.length}</small>`, `Checked in on Day ${p.missionDay}`)}${stat(nAct, nAct === 1 ? 'Member with an Act signal' : 'Members with an Act signal', nAct ? 'act' : '')}${stat(nWatch, nWatch === 1 ? 'Member on Watch' : 'Members on Watch', nWatch ? 'watch' : '')}</div>
    ${(() => { const M = storesModel(); return `<section class="card ov-supply ${M.state}" aria-labelledby="ovSupTitle"><span class="ov-sup-ic">${I.supply}</span>
      <div><span class="eyebrow">Food stores · Supply signal</span><h2 id="ovSupTitle">Energy on board covers ${fmt(M.kcalDays)} of ${M.daysLeft} days left</h2><p class="status-line">${esc(M.why.join(' · '))}</p></div>
      <div class="ov-sup-act">${badge(M.state)}<button type="button" class="btn sm ghost" data-route="stores">Open Food Stores</button></div></section>`; })()}
    <section class="sec" aria-labelledby="ovTitle">
      <div class="sec-title"><div><h2 id="ovTitle">Crew</h2><p>Risk signals, not diagnoses. Latest check-in for each member.</p></div>
        <div class="filters" role="group" aria-label="Order">${[['seat', 'Seat order'], ['urgent', 'Most urgent first']].map(([k, l]) => `<button type="button" class="fchip" data-ovsort="${k}" aria-pressed="${ui.ovSort === k}">${l}</button>`).join('')}</div></div>
      <div class="ov-grid">${list.map(overviewCard).join('')}</div>
    </section>
  </div>`;
}
function viewMaster() {
  const crews = crewList();
  return `<div class="screen">
    <div class="page-head"><div><span class="eyebrow">Ground Profile · Seat ${GROUND_SEAT} · Master</span><h1>Ground Control</h1><p>The master profile sees every crew member's readiness, Risk Radar and records. It has no check-ins of its own, cannot edit crew data and, in this prototype, opens without a PIN.</p></div>
      <div class="head-actions"><button type="button" class="btn sm ghost" id="signOut">${I.signout}Sign out</button></div></div>
    ${ui.gNote ? `<p class="new-pin" role="status">${I.ok}<span>${esc(ui.gNote)}</span></p>` : ''}
    <section class="card sec" aria-labelledby="gcrewTitle">
      <div class="sec-title"><h2 id="gcrewTitle">Crew PINs</h2><p>${crews.length} of ${MAX_CREW} seats · PINs stay hidden; a forgotten one can be reset to the seat's test PIN</p></div>
      <div class="tbl-wrap"><table><thead><tr><th>Seat</th><th>Crew member</th><th>PIN</th><th></th></tr></thead><tbody>
        ${crews.map(st => `<tr><td class="n">${st.profile.slot}</td><td>${esc(st.profile.name || 'Crew member')}</td><td class="mono">${String(st.profile.pin) === defaultPin(st.profile.slot) ? 'Test PIN' : 'Custom'}</td><td><button type="button" class="btn sm ghost" data-reset-pin="${st.profile.crew_id}">Reset to ${defaultPin(st.profile.slot)}</button></td></tr>`).join('')}
      </tbody></table></div>
    </section>
  </div>`;
}

/* ═══════════ 8 · Food Stores (Ground Control) ═══════════ */
const CAT_LABEL = Object.fromEntries(MENU_CATS);
const fmtDos = r => !isFinite(r.dos) ? 'Not used' : `${fmt(r.dos)} d`;
function storesChart(M) {
  const T0 = ALL.stores.baselineDay, end = Math.max(M.total, M.today + 1), hist = storesKcalHistory(M.today);
  const proj = [], need = [];
  for (let d = M.today; d <= end; d++) { proj.push({ d, v: Math.max(0, M.stockKcal - M.rateKcal * (d - M.today)) }); need.push({ d, v: M.needs.kcal * (end - d) }); }
  const maxY = Math.max(1, ...hist.map(p => p.kcal), ...need.map(p => p.v)) * 1.08;
  const W = 680, H = 250, L = 52, R = 18, T = 14, B = 30, xs = d => L + (d - T0) / (end - T0 || 1) * (W - L - R), ys = v => T + (1 - v / maxY) * (H - T - B);
  const path = (pts, k) => pts.map((p, i) => `${i ? 'L' : 'M'}${xs(p.d).toFixed(1)},${ys(p[k]).toFixed(1)}`).join(' ');
  const ticks = [0, .25, .5, .75, 1].map(f => f * maxY / 1.08);
  const outDay = M.rateKcal > 0 ? M.today + M.stockKcal / M.rateKcal : null;
  return `<svg class="chart stores-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Energy on board from Day ${T0} to Day ${M.today}, projected to Day ${end} at the current rate. ${outDay && outDay < end ? `At this rate it runs out on Day ${Math.floor(outDay)}.` : 'At this rate it lasts past the end of the mission.'}">
    ${ticks.map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${ys(v)}" y2="${ys(v)}"/><text x="${L - 8}" y="${ys(v) + 4}" text-anchor="end">${fmt(v / 1000)}k</text>`).join('')}
    <line class="today" x1="${xs(M.today)}" x2="${xs(M.today)}" y1="${T}" y2="${H - B}"/><text x="${xs(M.today)}" y="${T + 10}" text-anchor="middle" class="lbl-s">Today</text>
    <path class="need" d="${path(need, 'v')}"/>
    <path class="proj" d="${path(proj, 'v')}"/>
    <path class="line" d="${path(hist, 'kcal')}"/>
    ${[T0, M.today, end].map(d => `<text x="${xs(d)}" y="${H - 8}" text-anchor="middle">D${d}</text>`).join('')}
  </svg>
  <div class="legend"><span><i class="lg-solid"></i>Energy on board</span><span><i class="lg-dash"></i>Projection at the current rate</span><span><i class="lg-dot"></i>Needed to finish the mission</span></div>`;
}
function viewStores() {
  const M = storesModel(), SC = NBE_CONFIG.stores, T = ALL.stores;
  const order = { act: 0, watch: 1, ok: 2 }, sort = ui.stSort || 'out';
  const cmp = { out: (a, b) => order[a.state] - order[b.state] || a.dos - b.dos || a.stock - b.stock, name: (a, b) => a.m.name.localeCompare(b.m.name), cat: (a, b) => a.m.cat.localeCompare(b.m.cat) || a.m.name.localeCompare(b.m.name), stock: (a, b) => a.stock - b.stock, rate: (a, b) => b.rate - a.rate }[sort];
  const rows = [...M.rows].sort(cmp);
  const short = M.rows.filter(r => r.state !== 'ok'), exp = M.rows.filter(r => r.expSoon || r.expired);
  const stat = (v, l, cls = '') => `<div class="card ov-stat ${cls}"><b>${v}</b><span>${l}</span></div>`;
  const th = (k, l) => `<th aria-sort="${sort === k ? (k === 'rate' ? 'descending' : 'ascending') : 'none'}"><button type="button" class="th-sort" data-stsort="${k}">${l}${sort === k ? ' ↓' : ''}</button></th>`;
  const opts = sel => shipItems().map(m => `<option value="${m.id}" ${sel === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('');
  const man = Object.entries(T.manifest || {}).filter(([id, q]) => q > 0 && MENU_BY_ID[id]);
  const manKcal = man.reduce((s, [id, q]) => s + q * MENU_BY_ID[id].kcal, 0), perCrew = M.needs.crew ? M.needs.kcal / M.needs.crew : 0;
  const manCrewDays = perCrew ? manKcal / perCrew : 0;
  const evRows = [...T.events].sort((a, b) => b.day - a.day).map(e => `<tr><td class="n">${e.day}</td><td>${e.type === 'resupply' ? 'Resupply' : 'Audit'}</td><td style="white-space:normal">${Object.entries(e.items).map(([id, q]) => `${esc(MENU_BY_ID[id] ? MENU_BY_ID[id].name : id)} ${q > 0 ? '+' : '−'}${Math.abs(q)}`).join(', ')}</td><td style="white-space:normal">${esc([e.reason, e.note].filter(Boolean).join(' · '))}</td></tr>`).join('');
  return `<div class="screen">
    <div class="page-head"><div><span class="eyebrow">Ground Control · Food Stores · Day ${M.today} of ${M.total}</span><h1>Will the food on board last the mission?</h1><p>Stock is the last inventory count plus resupplies and audits, minus every portion the crew logs in the check-in. The forecast uses the whole crew's ${M.windowDays}-day average consumption.</p></div>
      <div class="head-actions"><span class="supply-sig">${I.supply}<span>Supply signal</span>${badge(M.state)}</span></div></div>
    <p class="status-line supply-why">${esc(M.why.join(' · '))}</p>
    ${ui.stNote ? `<p class="new-pin" role="status">${I.ok}<span>${esc(ui.stNote)}</span></p>` : ''}
    <div class="g4 ov-stats">
      ${stat(`${fmt(M.kcalDays)}<small> / ${M.daysLeft} d</small>`, 'Energy on board vs days left', M.kcalDays < M.daysLeft ? 'act' : M.kcalDays < M.daysLeft + SC.marginDays ? 'watch' : '')}
      ${stat(short.length, `${short.length === 1 ? 'Item runs' : 'Items run'} out before Day ${M.total} + ${SC.marginDays}`, short.some(r => r.state === 'act') ? 'act' : short.length ? 'watch' : '')}
      ${stat(exp.length, exp.length === 1 ? 'Item near expiry' : 'Items near expiry', exp.length ? 'watch' : '')}
      ${stat(`${M.inStock}<small> / ${M.rows.length}</small>`, `Menu items in stock (${Math.round(M.variety * 100)}% variety)`, M.variety < SC.lowVarietyRatio ? 'watch' : '')}
    </div>
    <section class="card sec" aria-labelledby="stChartTitle">
      <div class="sec-title"><div><h2 id="stChartTitle">Energy on board</h2><p>Protein covers ${fmt(M.proteinDays)} days · calcium ${fmt(M.caDays)} days · crew of ${M.needs.crew} needs ${fmt(M.needs.kcal)} kcal a day</p></div></div>
      ${storesChart(M)}
    </section>
    <section class="sec" aria-labelledby="stTblTitle">
      <div class="sec-title"><div><h2 id="stTblTitle">Items on board</h2><p>Ship totals. Ration = portions a day for the whole crew that last to Day ${M.total} + ${SC.marginDays}.</p></div>
        <div class="head-actions"><button class="btn sm ghost" data-stexport="csv">Export CSV</button><button class="btn sm ghost" data-stexport="json">Export JSON</button></div></div>
      <div class="status-line" id="dlStatus" role="status">${esc(ui.dlStatus)}</div>
      <div class="filters st-sort-m" role="group" aria-label="Sort items">${[['out', 'Runs out first'], ['name', 'Name'], ['cat', 'Category'], ['stock', 'On board'], ['rate', 'Most used']].map(([k, l]) => `<button type="button" class="fchip" data-stsort="${k}" aria-pressed="${sort === k}">${l}</button>`).join('')}</div>
      <div class="tbl-wrap"><table class="stores-tbl"><thead><tr>${th('name', 'Item')}${th('cat', 'Category')}${th('stock', 'On board')}${th('rate', 'Use / day')}${th('out', 'Days of supply')}<th>Runs out</th><th>Expiry</th><th>Status</th><th>Manifest</th></tr></thead><tbody>
        ${rows.map(r => `<tr class="${r.state}"><td class="c-name">${esc(r.m.name)}${r.m.bonus ? ' <span class="sw-tag">bonus</span>' : ''}</td><td data-l="Category">${CAT_LABEL[r.m.cat] || r.m.cat}</td><td class="n" data-l="On board"><b>${fmt(r.stock)}</b></td><td class="n" data-l="Use / day">${fmt(r.rate, 1)}</td><td class="n" data-l="Supply">${fmtDos(r)}</td>
          <td class="n" data-l="Runs out">${r.stock <= 0 ? 'Out' : r.outDay ? `Day ${r.outDay}` : '–'}</td><td data-l="Expiry">${r.exp == null ? '<span class="muted">Shelf-stable</span>' : `<span class="${r.expired ? 'st act' : r.expSoon ? 'st watch' : ''}">Day ${r.exp}${r.expired ? ' · expired' : ''}</span>`}</td>
          <td class="c-st">${badge(r.state)}${r.state !== 'ok' && r.stock > 0 ? `<small class="ration">Ration ≤ ${fmt(r.ration, 1)}/day</small>` : ''}</td>
          <td class="c-man">${r.state !== 'ok' ? `<button type="button" class="btn sm ghost" data-manifest-add="${r.id}" data-qty="${Math.max(1, r.shortfall)}" aria-label="Add ${Math.max(1, r.shortfall)} portions of ${esc(r.m.name)} to the next resupply manifest" title="Covers the gap to Day ${M.total} + ${SC.marginDays}">+${Math.max(1, r.shortfall)}</button>` : ''}</td></tr>`).join('')}
      </tbody></table></div>
    </section>
    <div class="st-grid">
      <section class="card sec" aria-labelledby="manTitle">
        <div class="sec-title"><h2 id="manTitle">Next resupply manifest</h2><p>Draft</p></div>
        ${man.length ? `<ul class="man-list">${man.map(([id, q]) => `<li><span>${esc(MENU_BY_ID[id].name)}</span><b class="mono">${q}</b><button type="button" class="pin-close" data-manifest-del="${id}" aria-label="Remove ${esc(MENU_BY_ID[id].name)}">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></li>`).join('')}</ul>
          <p class="status-line">≈ ${fmt(manCrewDays, 1)} crew-days of food · ≈ ${fmt(manCrewDays * SC.packedKgPerCrewDay, 1)} kg packaged at ${SC.packedKgPerCrewDay} kg per crew-day (NASA)</p>
          <div class="head-actions"><button type="button" class="btn sm" id="manArrive">${I.ok}Log as arrived today</button><button type="button" class="btn sm ghost" data-stexport="manifest">Export manifest CSV</button><button type="button" class="btn sm ghost" id="manClear">Clear</button></div>`
        : '<p class="status-line">Empty. Use the “+” button in the Manifest column on an item that runs short; the quantity covers the gap to the end of the mission plus the margin.</p>'}
      </section>
      <form class="card sec st-form" id="resupplyForm" novalidate aria-labelledby="resTitle">
        <div class="sec-title"><h2 id="resTitle">Log resupply</h2><p>A cargo arrival, one item at a time or a whole manifest</p></div>
        <div class="field"><label for="rs-item">Item</label><select id="rs-item" name="sitem">${opts()}</select></div>
        <div class="g2"><div class="field"><label for="rs-qty">Portions</label><input id="rs-qty" name="qty" type="number" class="num" inputmode="numeric" placeholder="20"></div>
          <div class="field"><label for="rs-exp">Expires on day <span class="opt">optional</span></label><input id="rs-exp" name="exp" type="number" class="num" inputmode="numeric" placeholder="–"></div></div>
        <div class="field"><label for="rs-note">Note <span class="opt">optional</span></label><input id="rs-note" name="note" type="text" maxlength="60" placeholder="e.g. Cargo vehicle, fresh produce"></div>
        <button class="btn sm" type="submit">${I.ok}Log resupply</button>
        <details class="bonus-add"><summary>Import a manifest (JSON or CSV)</summary>
          <textarea id="rs-import" rows="4" placeholder="item_id,portions,expires_day&#10;coffee,40,&#10;tortilla,30,"></textarea>
          <button type="button" class="btn sm ghost" id="rsImport">Import manifest</button>
          <small>CSV: one line per item (id or name, portions, optional expiry day). JSON: {"items": {"coffee": 40}}.</small></details>
        <p class="status-line" id="rsErr" role="alert"></p>
      </form>
      <form class="card sec st-form" id="auditForm" novalidate aria-labelledby="audTitle">
        <div class="sec-title"><h2 id="audTitle">Inventory audit</h2><p>Correct the count by hand. Every correction is logged with its reason.</p></div>
        <div class="field"><label for="au-item">Item</label><select id="au-item" name="sitem">${opts(ui.auItem)}</select></div>
        <div class="g2"><div class="field"><label for="au-qty">Counted on board</label><input id="au-qty" name="qty" type="number" class="num" inputmode="numeric" placeholder="${fmt((M.rows.find(r => r.id === (ui.auItem || shipItems()[0].id)) || {}).stock || 0)}"></div>
          <div class="field"><label for="au-reason">Reason</label><select id="au-reason" name="reason">${['Physical count', 'Damaged', 'Lost', 'Expired', 'Other'].map(x => `<option>${x}</option>`).join('')}</select></div></div>
        <div class="field"><label for="au-note">Note <span class="opt">optional</span></label><input id="au-note" name="note" type="text" maxlength="60"></div>
        <button class="btn sm" type="submit">${I.ok}Save correction</button>
        <p class="status-line" id="auErr" role="alert"></p>
      </form>
      <section class="card sec" aria-labelledby="histTitle">
        <div class="sec-title"><h2 id="histTitle">Stores log</h2><p>Last full count on Day ${T.baselineDay}</p></div>
        <div class="tbl-wrap"><table><thead><tr><th>Day</th><th>Type</th><th>Items</th><th>Reason / note</th></tr></thead><tbody>${evRows}<tr><td class="n">${T.baselineDay}</td><td>Inventory count</td><td>${fmt(Object.values(T.baseline).reduce((s, q) => s + q, 0))} portions, ${Object.keys(T.baseline).length} items</td><td>Baseline</td></tr></tbody></table></div>
      </section>
    </div>
  </div>`;
}
function parseManifest(text) {
  const items = {}, exp = {}, bad = [];
  const find = k => { k = String(k || '').trim(); const m = MENU_BY_ID[k] && !MENU_BY_ID[k].legacy && !MENU_BY_ID[k].custom ? MENU_BY_ID[k] : shipItems().find(x => x.name.toLowerCase() === k.toLowerCase()); return m && m.id; };
  const t = text.trim(); if (!t) return { items, exp, bad: ['empty'] };
  if (t[0] === '{' || t[0] === '[') {
    try { const j = JSON.parse(t), list = Array.isArray(j) ? j : j.items && !Array.isArray(j.items) ? Object.entries(j.items).map(([item, qty]) => ({ item, qty })) : j.items || [];
      list.forEach(r => { const id = find(r.item || r.id || r.name), q = Math.round(+(r.qty ?? r.portions)); if (id && q > 0) { items[id] = (items[id] || 0) + q; if (+r.expires_day) exp[id] = +r.expires_day; } else bad.push(String(r.item || r.id || r.name)); }); }
    catch (e) { bad.push('invalid JSON'); }
  } else t.split(/\r?\n/).forEach((line, i) => {
    const [a, b, c] = line.split(/[,;\t]/).map(x => x.trim()); if (!a || (i === 0 && /item/i.test(a) && isNaN(+b))) return;
    const id = find(a), q = Math.round(+b); if (id && q > 0) { items[id] = (items[id] || 0) + q; if (+c) exp[id] = +c; } else bad.push(a);
  });
  return { items, exp, bad };
}
function addStoresEvent(type, items, extra = {}) {
  const T = ALL.stores, day = todayDay();
  T.events.push({ id: 'ev-' + Date.now().toString(36), day, type, items, ...extra });
  if (extra.exp) { Object.entries(extra.exp).forEach(([id, d]) => { if (T.expiry[id] == null || d < T.expiry[id]) T.expiry[id] = d; }); delete T.events[T.events.length - 1].exp; }
  persistRoster();
}
function storesExport(kind) {
  const M = storesModel(), stamp = `nbe-food-stores-day${M.today}`;
  const rows = M.rows.map(r => ({ item_id: r.id, item: r.m.name, category: r.m.cat, portions_on_board: r.stock, use_per_day: Math.round(r.rate * 100) / 100, days_of_supply: isFinite(r.dos) ? Math.round(r.dos * 10) / 10 : null, runs_out_day: r.stock <= 0 ? M.today : r.outDay, expires_day: r.exp ?? null, status: STATE_WORD[r.state] }));
  if (kind === 'manifest') { const man = Object.entries(ALL.stores.manifest || {}).filter(([, q]) => q > 0); return saveFile(`nbe-resupply-manifest-day${M.today}.csv`, ['item_id,item,portions', ...man.map(([id, q]) => `${id},"${MENU_BY_ID[id].name}",${q}`)].join('\n'), 'text/csv'); }
  if (kind === 'json') return saveFile(`${stamp}.json`, JSON.stringify({ mission_day: M.today, mission_total: M.total, supply_signal: STATE_WORD[M.state], kcal_days: Math.round(M.kcalDays * 10) / 10, days_left: M.daysLeft, items: rows, log: ALL.stores.events }, null, 2), 'application/json');
  const cols = Object.keys(rows[0]), q = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return saveFile(`${stamp}.csv`, [cols.join(','), ...rows.map(r => cols.map(c => q(r[c])).join(','))].join('\n'), 'text/csv');
}

/* ═══════════ 1 · Crew Profile (hologram kept) ═══════════ */
function viewProfile() {
  const p = S.profile;
  const f = (k, l, u, type = 'number', hint = '') => `<div class="field"><label for="p-${k}">${l}</label><div class="input-wrap"><input id="p-${k}" name="${k}" type="${type}" value="${esc(p[k])}" ${type === 'number' ? 'class="num" inputmode="decimal"' : ''}>${u ? `<span class="unit">${u}</span>` : ''}</div>${hint ? `<small>${hint}</small>` : ''}</div>`;
  const crews = crewList(), full = crews.length >= MAX_CREW;
  const raceSel = Array.isArray(p.race) ? p.race : [];
  return `<div class="screen">
    <div class="page-head"><div><span class="eyebrow">Crew Profile · Seat ${p.slot}</span><h1>${esc(p.name || 'Crew member')}</h1><p>Sex, age, body mass and height set the energy and fluid targets used everywhere in NBE.</p></div>
      <div class="head-actions"><button type="button" class="btn sm ghost" id="signOut">${I.signout}Sign out</button></div></div>
    <section class="sec" aria-labelledby="rosterTitle">
      <div class="sec-title"><h2 id="rosterTitle">Crew roster</h2><p>${crews.length} of ${MAX_CREW} seats · whole crew on Day ${p.missionDay} of ${p.missionTotal} · readiness stays private to each member; Ground Control (seat 7) sees all</p></div>
      <div class="roster">${crews.map(crewCard).join('')}${full
        ? `<button type="button" class="rc rc-add" id="addCrew" disabled aria-disabled="true"><span class="avatar">${I.lock}</span><span class="rc-txt"><b>Roster full</b><span class="eyebrow">${MAX_CREW} of ${MAX_CREW} seats taken</span></span></button>`
        : `<button type="button" class="rc rc-add" id="addCrew"><span class="avatar">+</span><span class="rc-txt"><b>Add crew member</b><span class="eyebrow">Seat ${freeSlot()} · test PIN ${defaultPin(freeSlot())}</span></span></button>`}</div>
      <div id="pinBox" class="pin-box">${ui.pinFor && ui.pinFor !== p.crew_id ? pinFormHTML(ui.pinFor) : ''}</div>
      ${ui.newPin === p.crew_id ? `<p class="new-pin" role="status">${I.unlock}<span>New profile in <b>seat ${p.slot}</b> · test PIN <b class="mono">${esc(p.pin)}</b>. Fill in the details and change the PIN below.</span></p>` : ''}
    </section>
    <div class="profile-grid">
      <div class="holo" id="holo"><div class="hud">
        <div class="hud-top"><div><span class="eyebrow">Biometric simulation</span><div class="hud-name" id="hName">${esc(p.name)}</div><span class="eyebrow" id="hDay">Day ${p.missionDay} of ${p.missionTotal}</span></div><span class="hud-chip" id="hSex">${p.sex === 'F' ? 'FEMALE' : 'MALE'}</span></div>
        <div class="readouts">
          <div class="ro"><small>Height</small><b id="ro-h"></b></div><div class="ro"><small>Body mass</small><b id="ro-w"></b></div>
          <div class="ro"><small>Energy target</small><b id="ro-e"></b></div><div class="ro"><small>Fluid target</small><b id="ro-f"></b></div>
        </div>
        <div class="hud-bot"><div class="goalbox"><span class="eyebrow">Protein target</span><b id="ro-p"></b></div><span class="hint">${I.drag}Drag to rotate</span></div>
      </div></div>
      <form class="card fields" id="pform" novalidate>
        ${f('name', 'Name', '', 'text')}
        <div class="field"><span class="lab">Sex</span><div class="seg" role="radiogroup" aria-label="Sex"><span class="seg-ind" aria-hidden="true"></span>
          <input type="radio" name="sex" id="sex-M" value="M" ${p.sex === 'M' ? 'checked' : ''}><label for="sex-M">Male</label>
          <input type="radio" name="sex" id="sex-F" value="F" ${p.sex === 'F' ? 'checked' : ''}><label for="sex-F">Female</label></div></div>
        <fieldset class="field race"><legend class="lab">Race and ethnicity <span class="opt">optional</span></legend>
          <div class="race-opts">${RACE_OPTIONS.map(([v, l]) => `<input type="checkbox" name="race" id="race-${v}" value="${v}" ${raceSel.includes(v) ? 'checked' : ''}><label for="race-${v}">${l}</label>`).join('')}</div>
          <small>Self-identified, select all that apply. Not used to set any target and not included in Ground Link exports.</small></fieldset>
        <div class="field"><span class="lab">Units <span class="opt">US customary by default</span></span><div class="seg units" role="radiogroup" aria-label="Units"><span class="seg-ind" aria-hidden="true"></span>
          <input type="radio" name="units" id="u-us" value="us" ${US() ? 'checked' : ''}><label for="u-us">lb · ft/in</label>
          <input type="radio" name="units" id="u-metric" value="metric" ${US() ? '' : 'checked'}><label for="u-metric">kg · cm</label></div></div>
        <div class="g2" id="bodyUnits">${bodyFieldsHTML()}</div>
        ${f('age', 'Age', 'years', 'number', `Used by NASA's energy equation (adults ${NBE_CONFIG.energy.minAge}+)`)}
        <div class="field"><span class="lab">Mission clock <span class="opt">shared by the whole crew</span></span>
          <div class="g2">${f('missionTotal', 'Mission duration', 'days')}${f('missionDay', 'Current mission day', 'day')}</div>
          <small>Changing these updates every crew member in the roster.</small></div>
        <div class="energy-box" id="energyBox">${energyBoxHTML()}</div>
        <div class="field"><label for="p-pin">Crew PIN <span class="opt">3 digits</span></label>
          <div class="input-wrap pin-wrap"><input id="p-pin" name="pin" type="password" class="num" inputmode="numeric" autocomplete="new-password" maxlength="${PIN_LEN}" pattern="[0-9]{3}" value="${esc(p.pin)}" aria-describedby="pinHint"><button type="button" class="pin-eye" id="pinShow" aria-pressed="false" aria-label="Show PIN">${I.eye}</button></div>
          <small id="pinHint">Asked whenever someone opens this profile. Demo lock: stored on this device only, not real security.</small></div>
        <div class="status-line" id="pErr" role="alert"></div>
        <button class="btn block" type="submit">${I.ok}Save profile</button>
        ${crews.length > 1 ? `<div class="remove-row" id="removeRow"><button type="button" class="btn sm ghost" id="removeCrew">Remove this crew member</button></div>` : ''}
      </form>
    </div>
  </div>`;
}
function bodyFieldsHTML() {
  const p = S.profile, num = (id, name, v, unit, label, extra = '') => `<div class="field"><label for="${id}">${label}</label><div class="input-wrap"><input id="${id}" name="${name}" type="number" class="num" inputmode="decimal" value="${v}" ${extra}><span class="unit">${unit}</span></div></div>`;
  if (!US()) return num('p-weight', 'weight', p.weight, 'kg', 'Body mass on Earth') + num('p-height', 'height', p.height, 'cm', 'Height');
  const [ft, inch] = p.height ? ftIn(+p.height) : ['', ''];
  return num('p-weight', 'w_lb', p.weight ? Math.round(p.weight * LB_PER_KG) : '', 'lb', 'Body mass on Earth')
    + `<div class="field"><span class="lab">Height</span><div class="g2 ftin">${num('p-hft', 'h_ft', ft, 'ft', '<span class="sr">Feet</span>').replace('<div class="field">', '<div class="field sub">')}${num('p-hin', 'h_in', inch, 'in', '<span class="sr">Inches</span>').replace('<div class="field">', '<div class="field sub">')}</div></div>`;
}
function energyBoxHTML() {
  const p = S.profile, b = baseEnergy(p), eer = eerKcal(p), manual = p.energyMode === 'manual';
  const why = eer ? `${p.sex === 'F' ? 'Female' : 'Male'} equation · ${p.age} y · ${fmtMass(p.weight)} · ${fmtHeight(p.height)} · activity factor ${NBE_CONFIG.energy.activityFactor}`
    : `Add age, body mass and height to use the equation. Using the ${fmt(NBE_CONFIG.energy.defaultKcal)} kcal fallback (NASA-STD-3001, V2 7003).`;
  return `<div class="eb-top"><span class="lab">Energy target</span><span class="eb-src">${manual ? 'Set by hand' : eer ? 'NASA EER · JSC-67378' : 'Fallback'}</span></div>
    <div class="eb-val"><b>${fmt(b.kcal)}</b> kcal/day <small>+${NBE_CONFIG.energy.evaKcalPerHour} per EVA hour</small></div>
    <small>${manual ? `Equation result would be ${eer ? fmt(eer) + ' kcal' : 'unavailable (missing data)'}.` : why}</small>
    <div class="field-row"><label for="p-manual">Set the target by hand<small>For a flight surgeon or nutritionist prescription</small></label><span class="switch"><input type="checkbox" id="p-manual" name="energyManual" ${manual ? 'checked' : ''}><span></span></span></div>
    ${manual ? `<div class="input-wrap"><input id="p-energyKcal" name="energyKcal" type="number" class="num" inputmode="decimal" value="${esc(p.energyKcal || eer || NBE_CONFIG.energy.defaultKcal)}" aria-label="Manual energy target"><span class="unit">kcal</span></div>` : ''}`;
}
function updateHud() {
  const p = S.profile, t = targetsFor(currentLog() || {}), $ = id => document.getElementById(id);
  const set = (id, v) => { const el = $(id); if (el && el.textContent !== v) { el.textContent = v; el.classList.remove('pop'); el.offsetWidth; if (!RM) el.classList.add('pop'); } };
  set('hName', p.name || 'Crew member'); set('hDay', `Day ${p.missionDay} of ${p.missionTotal}`); set('hSex', p.sex === 'F' ? 'FEMALE' : 'MALE');
  set('ro-h', fmtHeight(p.height)); set('ro-w', fmtMass(p.weight));
  set('ro-e', `${fmt(baseEnergy(p).kcal)} kcal`); const eb = document.getElementById('energyBox'); if (eb && !eb.contains(document.activeElement)) eb.innerHTML = energyBoxHTML(); set('ro-f', `${fmt(t.fluid)} ml`); set('ro-p', `${fmt(t.protein)} g/day`);
  Holo.set({ sex: p.sex, weight: +p.weight, height: +p.height });
}
after.profile = () => { Holo.mount(document.getElementById('holo')); updateHud(); };

function switchCrew(id) {
  if (ALL.crews[S.profile.crew_id]) saveState();
  S = ALL.crews[id]; ensureExtras(); applyConfig(); ensureMessage(); saveState();
  ui.banner = null; ui.skipNote = ''; ui.dayAtEdit = null; ui.scoreFrom = 0; ui.pinFor = null; ui.dlStatus = '';
  render(true);
  const card = document.querySelector(`[data-crew="${id}"]`); if (card) flashEl(card);
}

/* ═══════════ Events ═══════════ */
document.addEventListener('click', e => {
  const r = e.target.closest('[data-route]'); if (r) { e.preventDefault(); go(r.dataset.route); return; }
  const d = e.target.closest('[data-done]'); if (d) return doneAction(d.dataset.done, d);
  const cm = e.target.closest('#compsMore');
  if (cm) { const box = document.getElementById('comps'), open = box.classList.toggle('open'); cm.setAttribute('aria-expanded', open); cm.textContent = open ? 'Show fewer' : `Show all ${box.querySelectorAll('.comp').length} components`; if (open) stagger(box.querySelectorAll('.comp.extra')); return; }
  const ex = e.target.closest('[data-export]'); if (ex) return exportData(ex.dataset.export);
  const acc = e.target.closest('[data-msg-accept]');
  if (acc) { const m = S.messages.find(x => x.id === acc.dataset.msgAccept);
    if (m.kind === 'supply') { S.swapHints = { ...(S.swapHints || {}) };
      m.swaps.forEach(x => { S.swapHints[x.from] = x.to; if (!S.favorites.includes(x.to)) S.favorites = [...S.favorites, x.to]; }); }
    else m.changes.forEach(c => S.cfgOverrides[c.path] = c.to);
    m.status = 'accepted'; applyConfig(); saveState(); render(false); return; }
  const dec = e.target.closest('[data-msg-decline]');
  if (dec) { S.messages.find(x => x.id === dec.dataset.msgDecline).status = 'declined'; saveState(); render(false); return; }
  if (e.target.closest('#groundIn')) { signIn(GROUND_ID); return; }
  const rcb = e.target.closest('[data-crew]');
  if (rcb) { if (!(signedIn() && rcb.dataset.crew === S.profile.crew_id)) openPin(rcb.dataset.crew); return; }
  const kp = e.target.closest('[data-key]');
  if (kp) { const i = document.getElementById('pinIn'); if (!i || pinBusy) return;
    i.value = kp.dataset.key === 'back' ? i.value.slice(0, -1) : (i.value + kp.dataset.key).slice(0, PIN_LEN);
    document.getElementById('pinErr').textContent = ''; flashEl(kp); tryPin(); return; }
  if (e.target.closest('#pinCancel')) { openPin(ui.pinFor); return; }
  if (e.target.closest('#signOut')) { signOut(); return; }
  const sk = e.target.closest('#skipDay, #skipWeek');
  if (sk && !sk.disabled) {
    const from = +S.profile.missionDay, n = skipDays(sk.id === 'skipWeek' ? 7 : 1);
    ui.skipNote = n ? `Moved from Day ${from} to Day ${S.profile.missionDay}. Earlier check-ins stay on their days; log Day ${S.profile.missionDay} to update the score.` : 'Last day of the mission.';
    ui.ck = null; ui.banner = null; saveState(); render(false);
    const nb = document.getElementById('skipNote'); if (nb) nb.focus?.();
    return;
  }
  if (e.target.closest('#resetDemo')) { S = resetRoster(); ensureExtras(); applyConfig(); ensureMessage(); saveState(); writeSession(null); ui.banner = null; ui.pinFor = null; go('dashboard'); render(true); return; }
  if (isGround()) {   // Ground Control (master) controls
    const gv = e.target.closest('[data-gview]'); if (gv) { ui.gFilter = gv.dataset.gview; ui.dlStatus = ''; go('ground'); return; }
    const gf = e.target.closest('[data-gfilter]'); if (gf) { ui.gFilter = gf.dataset.gfilter; ui.dlStatus = ''; render(false); stagger(document.querySelectorAll('#recTable tbody tr')); return; }
    const os = e.target.closest('[data-ovsort]'); if (os) { ui.ovSort = os.dataset.ovsort; render(false); stagger(document.querySelectorAll('.ov-grid > *')); return; }
    const ss = e.target.closest('[data-stsort]'); if (ss) { ui.stSort = ss.dataset.stsort; render(false); return; }
    const ma = e.target.closest('[data-manifest-add]');
    if (ma) { const T = ALL.stores; T.manifest = { ...(T.manifest || {}) }; T.manifest[ma.dataset.manifestAdd] = (T.manifest[ma.dataset.manifestAdd] || 0) + +ma.dataset.qty; persistRoster();
      ui.stNote = `Added ${ma.dataset.qty} × ${MENU_BY_ID[ma.dataset.manifestAdd].name} to the next resupply manifest.`; render(false); return; }
    const md = e.target.closest('[data-manifest-del]'); if (md) { delete ALL.stores.manifest[md.dataset.manifestDel]; persistRoster(); ui.stNote = ''; render(false); return; }
    if (e.target.closest('#manClear')) { ALL.stores.manifest = {}; persistRoster(); ui.stNote = 'Manifest cleared.'; render(false); return; }
    if (e.target.closest('#manArrive')) { const items = { ...ALL.stores.manifest }; addStoresEvent('resupply', items, { note: 'Resupply manifest arrived' }); ALL.stores.manifest = {}; persistRoster();
      ui.stNote = `Resupply logged: ${Object.keys(items).length} items added to the stores.`; render(false); return; }
    const sx = e.target.closest('[data-stexport]'); if (sx) return storesExport(sx.dataset.stexport);
    if (e.target.closest('#rsImport')) { const r = parseManifest(document.getElementById('rs-import').value), err = document.getElementById('rsErr');
      if (!Object.keys(r.items).length) { err.textContent = `Nothing to import${r.bad.length ? ` (not recognised: ${r.bad.slice(0, 4).join(', ')})` : ''}.`; return; }
      addStoresEvent('resupply', r.items, { note: 'Imported manifest', exp: r.exp });
      ui.stNote = `Imported ${Object.keys(r.items).length} items${r.bad.length ? `; skipped ${r.bad.length} not recognised (${r.bad.slice(0, 3).join(', ')})` : ''}.`; render(false); return; }
    const rp = e.target.closest('[data-reset-pin]');
    if (rp) { const st = ALL.crews[rp.dataset.resetPin]; if (!st) return; st.profile.pin = defaultPin(st.profile.slot); persistRoster();
      ui.gNote = `${st.profile.name || 'Crew member'}'s PIN is back to the test PIN ${st.profile.pin}.`; render(false); return; }
    return;
  }
  if (!signedIn()) return;   // nothing below runs behind the sign-in screen
  if (e.target.closest('#addCrew')) {
    if (crewList().length >= MAX_CREW) return;
    saveState(); const id = createCrew(); if (!id) return;
    writeSession(id); ui.newPin = id; switchCrew(id);
    const n = document.getElementById('p-name'); if (n) { n.focus(); n.select(); } return; }
  if (e.target.closest('#removeCrew')) {
    document.getElementById('removeRow').innerHTML = `<span class="status-line">Remove ${esc(S.profile.name)} and all of their records from this device?</span><button type="button" class="btn sm" id="removeYes">Remove</button><button type="button" class="btn sm ghost" id="removeNo">Cancel</button>`; return; }
  if (e.target.closest('#removeNo')) { render(false); return; }
  if (e.target.closest('#removeYes')) {
    const id = S.profile.crew_id, name = S.profile.name || 'Crew member';
    delete ALL.crews[id]; S = crewList()[0]; ensureExtras(); applyConfig(); saveState();
    writeSession(null); ui.pinFor = null; ui.newPin = null; ui.loginNote = `${name} was removed from the roster. Seat freed.`;
    go('dashboard'); return; }
  if (ui.route === 'checkin') {
    const c = ui.ck, fch = e.target.closest('[data-filter]');
    if (fch) { ui.ckFilter = fch.dataset.filter; document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === fch)); applyFilter(); stagger([...document.querySelectorAll('#menu .mi:not([hidden])')]); return; }
    const inc = e.target.closest('[data-inc-item]'), dc = e.target.closest('[data-dec]');
    if (inc || dc) { const id = (inc || dc).dataset.incItem || (inc || dc).dataset.dec;
      if (inc && stockInfo(MENU_BY_ID[id], c).left <= 0) { flashEl(document.getElementById('s-' + id)); return; }   // nothing left on board
      c.items[id] = Math.max(0, (c.items[id] || 0) + (inc ? 1 : -1)); if (!c.items[id]) delete c.items[id]; refreshTileStock(id);
      const card = document.querySelector(`.mi[data-item="${id}"]`); card.classList.toggle('on', !!c.items[id]); document.getElementById('n-' + id).textContent = c.items[id] || 0; refreshCk(document.getElementById('ckTot')); return; }
    const fl = e.target.closest('[data-fluid]'); if (fl) { c.fluid_ml = Math.max(0, c.fluid_ml + +fl.dataset.fluid); refreshCk(document.getElementById('fluidV')); return; }
    const st = e.target.closest('[data-step] button');
    if (st) { const box = st.closest('[data-step]'), k = box.dataset.step, inc2 = +box.dataset.inc * (st.classList.contains('plus') ? 1 : -1);
      const max = STEP_MAX()[k];
      c[k] = Math.min(max, Math.max(0, Math.round((+c[k] + inc2) * 10) / 10)); const v = document.getElementById('v-' + k); v.textContent = c[k] + (k.endsWith('_h') ? ' h' : ' min'); flashEl(v);
      box.querySelector('.plus').disabled = c[k] >= max; box.querySelector('.minus').disabled = c[k] <= 0;
      if (k === 'resistance_min' || k === 'aerobic_min') { const ex = document.getElementById('exLine'); ex.innerHTML = exerciseLine(c); if (c[k] >= max) flashEl(ex); }
      refreshCk(); return; }
    const fv = e.target.closest('[data-fav]');
    if (fv) { const id = fv.dataset.fav, on = !S.favorites.includes(id);
      S.favorites = on ? [...S.favorites, id] : S.favorites.filter(x => x !== id); saveState();
      document.querySelectorAll(`[data-fav="${id}"]`).forEach(b => { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', `${on ? 'Remove from' : 'Add to'} favorites: ${MENU_BY_ID[id].name}`); });
      flashEl(fv); if (ui.ckFilter === 'fav') applyFilter(); return; }
    if (e.target.closest('#sameYesterday')) {
      const p = prevLog(c); if (!p) return;
      c.items = {}; let clipped = 0;
      Object.entries(p.items || {}).forEach(([id, n]) => { if (!MENU_BY_ID[id]) return; const a = availableFor(id, c.mission_day), k = Math.min(n, isFinite(a) ? a : n); if (k > 0) c.items[id] = k; clipped += n - Math.max(0, k); });
      document.querySelectorAll('.mi[data-item]').forEach(el => { const id = el.dataset.item, n = c.items[id] || 0; el.classList.toggle('on', !!n); document.getElementById('n-' + id).textContent = n; refreshTileStock(id); if (n) flashEl(el); });
      const cnt = Object.values(c.items).reduce((s, n) => s + n, 0);
      document.getElementById('quickNote').textContent = `Copied ${cnt} servings from Day ${p.mission_day}.${clipped ? ` ${clipped} not copied: not enough left on board.` : ''} Adjust anything that changed.`;
      refreshCk(document.getElementById('ckTot')); return; }
    if (e.target.closest('#ckSave')) return saveCheckin();
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'au-item') { ui.auItem = e.target.value; const r = storesModel().rows.find(x => x.id === ui.auItem); document.getElementById('au-qty').placeholder = r ? r.stock : ''; return; }
  if (ui.route === 'checkin') {
    const c = ui.ck;
    if (e.target.name === 'mood' || e.target.name === 'appetite' || e.target.name === 'fatigue') { c[e.target.name] = +e.target.value; flashEl(e.target.nextElementSibling); }
    if (e.target.name === 'sym' || e.target.name === 'cardio') {
      const k = e.target.name === 'sym' ? 'symptoms' : 'cardio';
      c[k] = [...document.querySelectorAll(`input[name="${e.target.name}"]:checked`)].map(x => x.value); flashEl(e.target.nextElementSibling);
      if (k === 'cardio') document.getElementById('ckUrgent').hidden = !c.cardio.length;
    }
    if (e.target.id === 'ck-rhr') { const v = Math.round(+e.target.value); c.rhr = v >= 30 && v <= 200 ? v : null; if (e.target.value && !c.rhr) e.target.value = ''; }
    if (e.target.id === 'ck-rest') { c.rest_day = e.target.checked; document.getElementById('exLine').innerHTML = exerciseLine(c); document.getElementById('exSteps').classList.toggle('is-rest', c.rest_day); }
    if (e.target.id === 'ck-vitd') c.vitd = e.target.checked;
    if (e.target.id === 'ck-fatigue') c.menu_fatigue = e.target.checked;
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'pinIn') { e.target.value = e.target.value.replace(/\D/g, '').slice(0, PIN_LEN); const er = document.getElementById('pinErr'); if (er) er.textContent = ''; tryPin(); return; }
  if (e.target.id === 'p-pin') { e.target.value = e.target.value.replace(/\D/g, '').slice(0, PIN_LEN); return; }   // applied on Save only
  if (ui.route === 'profile' && e.target.closest('#pform') && e.target.name) {
    if (e.target.name === 'race') {
      const boxes = [...document.querySelectorAll('input[name="race"]')];
      if (e.target.value === 'none' && e.target.checked) boxes.forEach(b => { if (b.value !== 'none') b.checked = false; });
      else if (e.target.checked) boxes.find(b => b.value === 'none').checked = false;
      S.profile.race = boxes.filter(b => b.checked).map(b => b.value); flashEl(e.target.nextElementSibling); return;
    }
    const k = e.target.name, v = e.target.type === 'number' ? (e.target.value === '' ? '' : +e.target.value) : e.target.value;
    if (k === 'units') { S.profile.units = v; saveState(); document.getElementById('bodyUnits').innerHTML = bodyFieldsHTML(); updateHud(); return; }
    if (k === 'w_lb') { S.profile.weight = v === '' ? '' : Math.round(v / LB_PER_KG * 100) / 100; renderChrome(); updateHud(); return; }
    if (k === 'h_ft' || k === 'h_in') {
      const ft = +document.getElementById('p-hft').value || 0, inch = +document.getElementById('p-hin').value || 0;
      S.profile.height = ft || inch ? Math.round((ft * 12 + inch) * CM_PER_IN) : ''; renderChrome(); updateHud(); return; }
    if (e.target.id === 'p-manual') {
      S.profile.energyMode = e.target.checked ? 'manual' : 'auto';
      if (e.target.checked && !(+S.profile.energyKcal > 0)) S.profile.energyKcal = eerKcal(S.profile) || NBE_CONFIG.energy.defaultKcal;
      document.getElementById('energyBox').innerHTML = energyBoxHTML(); updateHud(); renderChrome(); return;
    }
    if (k === 'missionDay' && ui.dayAtEdit == null) ui.dayAtEdit = +S.profile.missionDay;
    S.profile[k] = v; renderChrome(); updateHud();
  }
});
document.addEventListener('submit', e => {
  if (e.target.id === 'bonusForm') {
    e.preventDefault();
    const f = new FormData(e.target), name = String(f.get('name') || '').trim(), kcal = +f.get('kcal'), protein = +f.get('protein') || 0, ca = +f.get('ca') || 0;
    const err = document.getElementById('bonusErr');
    if (!name) { err.textContent = 'Enter the item name.'; return; }
    if (!(kcal > 0 && kcal < 3000)) { err.textContent = 'Enter the energy per serving in kcal (1–3,000).'; return; }
    const packed = Math.round(+f.get('packed')) || NBE_CONFIG.stores.defaultPacked;
    if (!(packed >= 1 && packed <= 500)) { err.textContent = 'Portions packed must be between 1 and 500.'; return; }
    const b = { id: 'bonus-' + Date.now().toString(36), name, kcal, protein, ca, packed };
    S.bonusItems.push(b); registerBonus(b); saveState();
    ui.ck.items[b.id] = 1;
    const box = document.getElementById('bonusMenu'); box.insertAdjacentHTML('beforeend', menuTile(MENU_BY_ID[b.id], ui.ck));
    flashEl(box.lastElementChild); e.target.reset(); err.textContent = ''; refreshCk(document.getElementById('ckTot'));
    return;
  }
  if (e.target.id === 'pinForm') { e.preventDefault(); tryPin(true); return; }
  if ((e.target.id === 'resupplyForm' || e.target.id === 'auditForm') && isGround()) {
    e.preventDefault();
    const f = e.target.elements, id = f.namedItem('sitem').value, q = Math.round(+f.qty.value), m = MENU_BY_ID[id], note = f.note.value.trim();
    if (e.target.id === 'resupplyForm') {
      const err = document.getElementById('rsErr'), ex = f.exp.value === '' ? null : Math.round(+f.exp.value);
      if (!(q >= 1 && q <= 5000)) { err.textContent = 'Enter the portions that arrived (1–5,000).'; return; }
      if (ex != null && !(ex > todayDay())) { err.textContent = `Expiry day must be after today (Day ${todayDay()}).`; return; }
      addStoresEvent('resupply', { [id]: q }, { note, ...(ex ? { exp: { [id]: ex } } : {}) });
      ui.stNote = `Resupply logged: +${q} × ${m.name}.`;
    } else {
      const err = document.getElementById('auErr'), cur = storesModel().rows.find(r => r.id === id).stock;
      if (!(f.qty.value !== '' && q >= 0 && q <= 5000)) { err.textContent = 'Enter the portions counted on board (0–5,000).'; return; }
      if (q === cur) { err.textContent = `The count matches the stores (${cur}). Nothing to correct.`; return; }
      addStoresEvent('audit', { [id]: q - cur }, { reason: f.reason.value, note });
      ui.stNote = `Audit saved: ${m.name} ${cur} → ${q} (${f.reason.value}).`; ui.auItem = id;
    }
    render(false); return;
  }   // Enter: check whatever was typed
  if (e.target.id !== 'pform') return;
  e.preventDefault();
  const p = S.profile, err = document.getElementById('pErr');
  const bad = !p.name ? 'Enter a name.' : !(p.weight > 30 && p.weight < 200) ? (US() ? 'Body mass must be between 66 and 440 lb.' : 'Body mass must be between 30 and 200 kg.') : !(p.missionTotal > 0) ? 'Mission duration must be at least 1 day.'
    : !(p.missionDay >= 1 && p.missionDay <= p.missionTotal) ? 'Current day must be between 1 and the mission duration.' : '';
  if (bad) { err.textContent = bad; if (!RM) e.target.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 250 }); return; }
  if (p.age !== '' && !(p.age >= NBE_CONFIG.energy.minAge && p.age < 100)) { err.textContent = `Age must be between ${NBE_CONFIG.energy.minAge} and 99 years for NASA's energy equation.`; return; }
  if (p.energyMode === 'manual' && !(p.energyKcal >= 1200 && p.energyKcal <= 6000)) { err.textContent = 'Manual energy target must be between 1,200 and 6,000 kcal.'; return; }
  const pin = String(e.target.elements.pin.value || '').trim();
  if (!PIN_RE.test(pin)) { err.textContent = 'Crew PIN must be exactly 3 digits.'; if (!RM) e.target.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 250 }); return; }
  p.pin = pin; if (ui.newPin === p.crew_id) ui.newPin = null;
  if (ui.dayAtEdit != null) { shiftHistory(ui.dayAtEdit, +p.missionDay); shiftStores(+p.missionDay - ui.dayAtEdit); ui.dayAtEdit = null; }
  syncMission(p.missionDay, p.missionTotal);
  saveState(); go('dashboard');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.pinFor && document.getElementById('splash').hidden) openPin(ui.pinFor); });
document.getElementById('brand').addEventListener('click', () => Splash.open(null, `Live telemetry · Day ${S.profile.missionDay}/${S.profile.missionTotal}`));

function onDonki() {
  const chip = document.getElementById('swChip'); if (chip) chip.outerHTML = spaceChip();
  if (ui.route === 'ground' || ui.route === 'about') render(false);
}

/* ═══════════ Flight mode (point 8): dark theme by default ═══════════ */
const Flight = (() => {
  const root = document.documentElement, hostTheme = root.getAttribute('data-theme'), KEY = 'nbe.flightMode';
  let on = true;
  try { const v = localStorage.getItem(KEY); if (v === '0') on = false; } catch (e) {}
  function apply() {
    if (on) root.setAttribute('data-theme', 'dark');
    else root.setAttribute('data-theme', 'light');   // Flight mode off = light theme, black logo
    const b = document.getElementById('flightBtn');
    if (b) { b.setAttribute('aria-pressed', on); b.querySelector('.fl-state').textContent = on ? 'On' : 'Off'; }
  }
  document.getElementById('flightBtn').addEventListener('click', () => { on = !on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {} apply(); });
  apply();
  return { get on() { return on; } };
})();

/* ═══════════ Boot ═══════════ */
try { S = loadState(); ensureExtras(); applyConfig(); ensureMessage();
  const days = Object.keys(S.logs).map(Number); if (days.length && Math.min(...days) > S.profile.missionDay) { shiftHistory(Math.max(...days) + 1, +S.profile.missionDay); shiftStores(+S.profile.missionDay - Math.max(...days) - 1); }
  syncMission(S.profile.missionDay, S.profile.missionTotal);   // align every profile to one mission clock
  saveState(); }
catch (e) { console.error('NBE: stored data could not be read, starting from the sample mission', e); ALL = seedRoster(); ensureStores(); S = crewList()[0]; ensureExtras(); applyConfig(); ensureMessage(); }
{ const sid = readSession();   // same tab, same member: stay signed in across reloads
  if (sid === GROUND_ID) SESSION = GROUND_ID;
  else if (sid && ALL && ALL.crews[sid]) { if (sid !== S.profile.crew_id) { S = ALL.crews[sid]; ensureExtras(); applyConfig(); ensureMessage(); } SESSION = sid; } }
ui.route = 'dashboard';
try { render(false); } catch (e) { console.error('NBE: first render failed', e); }
try { loadDonki(); } catch (e) { console.error('NBE: DONKI', e); }
Splash.open(() => { ui.scoreFrom = 0; setHash('dashboard'); show('dashboard', { instant: true }); },
  `Live telemetry · Day ${S.profile.missionDay}/${S.profile.missionTotal}`);
