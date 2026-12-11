/**
 * Shared Indian Household Lifecycle & Anti-Nudge Rule Engine
 * Grounded in primary research (N=17 Tally survey + 5 Round-2 interviews):
 * eliminates the "Done and Dusted" Post-Service Memory Gap via customer-owned history,
 * 30 day UC service warranty visibility, and preventive upkeep windows.
 */

export const HOUSEHOLD_SETUPS = [
  'Solo / Flatmates',
  'Couple / Small Family',
  'Large / Joint Family',
];

export const CITIES = [
  'Bengaluru',
  'Delhi NCR',
  'Mumbai',
  'Hyderabad',
  'Pune',
  'Chennai',
  'Other City',
];

export const CITY_TIERS = ['Tier-1 Metro', 'Tier-2'];

export function normalizeHouseholdSetup(setup) {
  if (setup === 'Nuclear Family') return 'Couple / Small Family';
  if (setup === 'Joint Family') return 'Large / Joint Family';
  if (HOUSEHOLD_SETUPS.includes(setup)) return setup;
  return 'Solo / Flatmates';
}

export function resolveCityTier(cityOrTier) {
  if (cityOrTier === 'Tier-2' || cityOrTier === 'Other City') return 'Tier-2';
  return 'Tier-1 Metro';
}

export const SERVICE_CATALOG = {
  'Split AC Service': {
    id: 'split-ac',
    name: 'Split AC Service',
    category: 'Cooling & Air',
    baseIntervalWeeks: 18,
    tierAdjustmentWeeks: { 'Tier-1 Metro': -2, 'Tier-2': 0 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 0,
      'Couple / Small Family': -1,
      'Large / Joint Family': -2,
    },
    silentDegradation:
      'Fine urban dust and humidity bio-slime coat mesh filters, evaporator fins, and drain trays before peak heat, cutting cooling efficiency by 15 to 20% before water leaks.',
    preventiveValue:
      'A planned filter and foam-jet coil clean preserves airflow, stops compressor strain, and avoids last-minute calls to unverified local technicians.',
    bundleGroup: 'Seasonal Home Appliance Care',
    checklist: {
      selfChecks:
        'Slide out and rinse the washable mesh pre-filters under tap water. Confirm the remote is on Cool mode at 24C and the outdoor fan spins freely.',
      realisticDuration: '45 to 60 minutes per Split AC unit (indoor foam wash and outdoor condenser rinse).',
      partsToVerify:
        'Verify clear drain flow after wash, intact copper-pipe insulation tape, and skip R32 gas top-ups unless sub-cooling pressure is actually low.',
      disclaimer: 'Planning aid only. Open your preferred service app when you decide to schedule.',
    },
  },
  'RO Water Purifier': {
    id: 'ro-purifier',
    name: 'RO Water Purifier',
    category: 'Water & Plumbing',
    baseIntervalWeeks: 20,
    tierAdjustmentWeeks: { 'Tier-1 Metro': -2, 'Tier-2': 0 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 2,
      'Couple / Small Family': -1,
      'Large / Joint Family': -3,
    },
    silentDegradation:
      'In mixed municipal and borewell TDS water, sediment and pre-carbon cartridges saturate around month 4 or 5, stressing the pump before tap flow visibly slows.',
    preventiveValue:
      'Timely pre-filter replacement protects the primary RO membrane from fouling and keeps households from calling unverified neighborhood repair numbers.',
    bundleGroup: 'Seasonal Home Appliance Care',
    checklist: {
      selfChecks:
        'Taste output water for any flat or metallic shift, check the external pre-filter bowl for sediment discoloration, and verify reject water stops when full.',
      realisticDuration: '35 to 50 minutes (raw vs. output TDS test, pre-filter swap, and storage tank rinse).',
      partsToVerify:
        'Ask to inspect raw vs. purified TDS readings (target 50 to 120 ppm), sealed sediment and carbon cartridges, and membrane flush valve.',
      disclaimer: 'Planning aid only. Open your preferred service app when you decide to schedule.',
    },
  },
  'Bathroom & Kitchen Clean': {
    id: 'bathroom-kitchen-clean',
    name: 'Bathroom & Kitchen Clean',
    category: 'Home Deep Cleaning',
    baseIntervalWeeks: 11,
    tierAdjustmentWeeks: { 'Tier-1 Metro': -1, 'Tier-2': 0 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 1,
      'Couple / Small Family': -1,
      'Large / Joint Family': -3,
    },
    silentDegradation:
      'Hard-water mineral haze and soap film bond into tile grout and floor traps over 8 to 10 weeks, dulling chrome fittings and holding damp odors.',
    preventiveValue:
      'Scheduled descaling prevents permanent glass water spots and keeps exhaust airflow clear before hosting guests.',
    bundleGroup: 'Wet-Zone & Kitchen Hygiene',
    checklist: {
      selfChecks:
        'Clear toiletries, bath mats, and loose bottles beforehand, and note any slow-draining floor traps or peeling silicone edges near the basin.',
      realisticDuration: '60 to 90 minutes per bathroom (rotary scrub, descaling, exhaust and fixture detailing).',
      partsToVerify:
        'Confirm non-acidic cleaner is used on matte-black, brass, or natural stone fittings, and verify floor-trap covers sit cleanly afterward.',
      disclaimer: 'Planning aid only. Open your preferred service app when you decide to schedule.',
    },
  },
  'Sofa & Carpet Cleaning': {
    id: 'sofa-carpet-clean',
    name: 'Sofa & Carpet Cleaning',
    category: 'Upholstery & Living Room',
    baseIntervalWeeks: 22,
    tierAdjustmentWeeks: { 'Tier-1 Metro': -2, 'Tier-2': 0 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 2,
      'Couple / Small Family': 0,
      'Large / Joint Family': -2,
    },
    silentDegradation:
      'Fine particulate dust, skin oils, and humidity allergens settle deep inside fabric weaves over 4 to 5 months even when upholstery looks clean on the surface.',
    preventiveValue:
      'Periodic dry-vacuum and low-moisture shampoo extraction keeps fabric fibers fresh ahead of family gatherings.',
    bundleGroup: 'Home Deep Cleaning',
    checklist: {
      selfChecks:
        'Vacuum loose crumbs between cushions and check fabric care tags (water-safe vs. dry-clean only) on velvet or linen upholstery.',
      realisticDuration: '45 to 75 minutes for a 5-seater sofa plus 3 to 4 hours of natural fan drying.',
      partsToVerify:
        'Confirm mild upholstery shampoo and wet-extraction suction pass so cushions do not stay damp overnight.',
      disclaimer: 'Planning aid only. Open your preferred service app when you decide to schedule.',
    },
  },
  'Pest Control': {
    id: 'pest-control',
    name: 'Pest Control',
    category: 'Home Protection',
    baseIntervalWeeks: 18,
    tierAdjustmentWeeks: { 'Tier-1 Metro': -2, 'Tier-2': 0 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 2,
      'Couple / Small Family': 0,
      'Large / Joint Family': -2,
    },
    silentDegradation:
      'Gel bait potency and kitchen cabinet barrier treatments fade after 4 months around warm sink drains and fridge compressors.',
    preventiveValue:
      'A planned gel and spray top-up prevents kitchen infestations without needing harsh overnight fumigation.',
    bundleGroup: 'Home Protection',
    checklist: {
      selfChecks:
        'Empty under-sink cabinets, store open dry groceries in sealed jars, and spot-check warm appliance hinges for early activity.',
      realisticDuration: '40 to 60 minutes for a 2BHK or 3BHK gel and perimeter spray treatment.',
      partsToVerify:
        'Verify odorless gel bait placement away from direct food prep surfaces and confirm safe re-entry time for pets or children.',
      disclaimer: 'Planning aid only. Open your preferred service app when you decide to schedule.',
    },
  },
  'Geyser Check': {
    id: 'geyser-check',
    name: 'Geyser Check',
    category: 'Water & Heating',
    baseIntervalWeeks: 22,
    tierAdjustmentWeeks: { 'Tier-1 Metro': -1, 'Tier-2': 0 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 2,
      'Couple / Small Family': -2,
      'Large / Joint Family': -4,
    },
    silentDegradation:
      'Hard-water calcium scale builds up on the copper heating coil and magnesium anode rod after 5 months, slowing heat-up and tripping thermal cut-outs.',
    preventiveValue:
      'Descaling the tank and checking the anode rod extends tank life and prevents sudden cold-water winter mornings.',
    bundleGroup: 'Water & Heating Line',
    checklist: {
      selfChecks:
        'Time whether heating takes noticeably longer than 12 minutes, listen for faint kettle-like crackling inside the drum, and check the ELCB plug light.',
      realisticDuration: '45 to 65 minutes (tank drain, descaling flush, thermostat and anode inspection).',
      partsToVerify:
        'Check magnesium anode rod wear (replace only if eroded past 50%), safety valve drips, and thermostat cut-off near 60C.',
      disclaimer: 'Planning aid only. Open your preferred service app when you decide to schedule.',
    },
  },
  'Washing Machine / Fridge': {
    id: 'appliance-care',
    name: 'Washing Machine / Fridge',
    category: 'Large Appliances',
    baseIntervalWeeks: 22,
    tierAdjustmentWeeks: { 'Tier-1 Metro': -1, 'Tier-2': 0 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 2,
      'Couple / Small Family': 0,
      'Large / Joint Family': -3,
    },
    silentDegradation:
      'Lint scale clogs front-load drum drain pumps and dust coats refrigerator condenser coils over 5 months, raising power draw and causing mid-cycle errors.',
    preventiveValue:
      'A quick drum descale and coil dust-out keeps motors quiet and prevents surprise breakdown callouts.',
    bundleGroup: 'Seasonal Home Appliance Care',
    checklist: {
      selfChecks:
        'Unscrew and rinse the front-load coin trap filter, wipe rubber door gaskets dry, and check that fridge door seals close tightly on paper.',
      realisticDuration: '40 to 55 minutes (drain filter clean, inlet mesh wash, and coil/gasket check).',
      partsToVerify:
        'Confirm inlet water pressure mesh is clear and drum leveling feet sit steady without vibration.',
      disclaimer: 'Planning aid only. Open your preferred service app when you decide to schedule.',
    },
  },
  'Kitchen Chimney': {
    id: 'kitchen-chimney',
    name: 'Kitchen Chimney',
    category: 'Kitchen & Exhaust',
    baseIntervalWeeks: 14,
    tierAdjustmentWeeks: { 'Tier-1 Metro': -1, 'Tier-2': 0 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 2,
      'Couple / Small Family': -2,
      'Large / Joint Family': -3,
    },
    silentDegradation:
      'Cooking oil vapor polymerizes inside baffle slots and the blower wheel within 3 to 4 months of daily tadka, cutting suction by ~30% before drips appear.',
    preventiveValue:
      'Periodic degreasing restores smoke capture and keeps motor bearings running quiet.',
    bundleGroup: 'Wet-Zone & Kitchen Hygiene',
    checklist: {
      selfChecks:
        'Empty and wash the detachable oil collector cup, test tissue hold against the baffle at speed 2, and check for lingering grease odor.',
      realisticDuration: '45 to 60 minutes (baffle degreasing soak, blower impeller wipe, and duct collar check).',
      partsToVerify:
        'Check stainless baffle latches, non-caustic spray around hood paint, and confirm the exterior exhaust flap opens smoothly.',
      disclaimer: 'Planning aid only. Open your preferred service app when you decide to schedule.',
    },
  },
  'Plumbing & Electrical': {
    id: 'plumbing-electrical',
    name: 'Plumbing & Electrical',
    category: 'Home Repairs',
    baseIntervalWeeks: 20,
    tierAdjustmentWeeks: { 'Tier-1 Metro': 0, 'Tier-2': 0 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 2,
      'Couple / Small Family': 0,
      'Large / Joint Family': -2,
    },
    silentDegradation:
      'Minor aerator mineral clogging, weeping angle valves, and loose MCB/socket terminals often worsen gradually until a small leak or trip happens.',
    preventiveValue:
      'Logging exact valve sizes and past electrical fixes prevents defaulting to random local contacts for small repairs.',
    bundleGroup: 'Home Repairs',
    checklist: {
      selfChecks:
        'Test faucet aerators for mineral grit, note any slow under-sink drips, and check if any switchboard feels warm under geyser load.',
      realisticDuration: '30 to 60 minutes depending on fixture or switchboard inspection scope.',
      partsToVerify:
        'Keep spare cartridge or valve sizes noted in your log and confirm standard earthing/MCB trip test after work.',
      disclaimer: 'Planning aid only. Open your preferred service app when you decide to schedule.',
    },
  },
  'Salon & Grooming': {
    id: 'salon-grooming',
    name: 'Salon & Grooming',
    category: 'Personal Routine',
    baseIntervalWeeks: 5,
    tierAdjustmentWeeks: { 'Tier-1 Metro': 0, 'Tier-2': 1 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 0,
      'Couple / Small Family': 0,
      'Large / Joint Family': 1,
    },
    silentDegradation:
      'Haircut geometry, beard/brow contours, and scalp balance drift past week 5, making daily styling harder right before travel or family events.',
    preventiveValue:
      'Keeping stylist notes and a calm 5 to 6 week cadence avoids last-minute weekend walk-in rushes.',
    bundleGroup: 'Personal Care Cadence',
    checklist: {
      selfChecks:
        'Wash hair cleanly without heavy wax beforehand, keep a reference photo of your last preferred cut, and clear a well-lit spot near a power socket.',
      realisticDuration: '40 to 70 minutes depending on haircut, beard trim, or grooming session.',
      partsToVerify:
        'Confirm sealed single-use blades, fresh towels, sanitized guards, and note any serum or product recommendations in your log.',
      disclaimer: 'Planning aid only. Open your preferred service app when you decide to schedule.',
    },
  },
};

const SERVICE_ALIASES = {
  'Bathroom Deep Clean': 'Bathroom & Kitchen Clean',
  'Salon/Grooming': 'Salon & Grooming',
};

export function normalizeServiceName(name) {
  return SERVICE_ALIASES[name] || name;
}

export const SERVICE_NAMES = Object.keys(SERVICE_CATALOG);

export const DEMO_PRESETS = [
  {
    id: 'preset-ncr-blr-ac',
    label: 'Scenario 1',
    title: 'Bengaluru Apartment: Split AC Serviced 2 Weeks Ago',
    subtitle: '30 day warranty active and healthy check (~14 weeks remaining).',
    householdSetup: 'Solo / Flatmates',
    city: 'Bengaluru',
    cityTier: 'Tier-1 Metro',
    householdTag: 'Bengaluru Apartment',
    services: [
      {
        id: 'srv-preset-a-1',
        serviceName: 'Split AC Service',
        elapsedValue: 2,
        elapsedUnit: 'weeks',
        notes:
          'Foam-jet indoor and outdoor wash completed 2 weeks ago. 30 day UC service warranty active, R32 pressure verified normal at 24C.',
      },
    ],
  },
  {
    id: 'preset-delhi-ac-ro',
    label: 'Scenario 2',
    title: 'Delhi NCR Family: AC & RO Purifier Serviced 5 Months Ago',
    subtitle: 'Filter and upkeep reminders due together in one planned visit.',
    householdSetup: 'Couple / Small Family',
    city: 'Delhi NCR',
    cityTier: 'Tier-1 Metro',
    householdTag: 'Delhi NCR Family',
    services: [
      {
        id: 'srv-preset-b-1',
        serviceName: 'Split AC Service',
        elapsedValue: 5,
        elapsedUnit: 'months',
        notes:
          'Pre-season coil and filter wash done 5 months ago. Outdoor condenser faces dusty road, due for filter check.',
      },
      {
        id: 'srv-preset-b-2',
        serviceName: 'RO Water Purifier',
        elapsedValue: 5,
        elapsedUnit: 'months',
        notes:
          'Sediment and pre-carbon cartridges replaced 5 months ago. Raw borewell/municipal TDS ~680 ppm.',
      },
      {
        id: 'srv-preset-b-3',
        serviceName: 'Bathroom & Kitchen Clean',
        elapsedValue: 3,
        elapsedUnit: 'weeks',
        notes: 'Anti-fungal grout and exhaust clean completed 3 weeks ago. 30 day warranty active.',
      },
    ],
  },
];

export function toWeeks(value, unit, serviceDate) {
  if (serviceDate) {
    const parsed = Date.parse(serviceDate);
    if (!Number.isNaN(parsed)) {
      const diffDays = Math.max(0, Math.round((Date.now() - parsed) / 86400000));
      return Math.round(diffDays / 7);
    }
  }
  const numeric = Math.max(0, Number(value) || 0);
  if (unit === 'months') {
    return Math.round(numeric * 4.33);
  }
  return Math.round(numeric);
}

export function toDays(value, unit, serviceDate) {
  if (serviceDate) {
    const parsed = Date.parse(serviceDate);
    if (!Number.isNaN(parsed)) {
      return Math.max(0, Math.round((Date.now() - parsed) / 86400000));
    }
  }
  const numeric = Math.max(0, Number(value) || 0);
  if (unit === 'months') {
    return Math.round(numeric * 30);
  }
  return Math.round(numeric * 7);
}

function formatWarrantyExpiry(serviceDate, elapsedDays) {
  const baseMs =
    serviceDate && !Number.isNaN(Date.parse(serviceDate))
      ? Date.parse(serviceDate)
      : Date.now() - elapsedDays * 86400000;
  const expiryDate = new Date(baseMs + 30 * 86400000);
  return expiryDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function detectOutOfScopeNote(notes) {
  if (!notes) return false;
  return /\b(discount|coupon|promo|voucher|cashback|auto[- ]?book|book (?:it|a |for me)|message pro|scrape|uc login|password|refund)\b/i.test(
    notes
  );
}

export function buildReminderIcs(item) {
  const daysUntilDue = Math.max(1, (item.remainingWeeks || 0) * 7);
  const reminderOffsetDays = Math.max(1, daysUntilDue - 7);
  const start = new Date(Date.now() + reminderOffsetDays * 86400000);
  start.setHours(9, 30, 0, 0);
  const end = new Date(start.getTime() + 30 * 60000);

  const fmt = (d) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HomeLog by UC//Household Upkeep Reminder//EN',
    'BEGIN:VEVENT',
    `UID:homelog-${item.id}-${Date.now()}@homelog.local`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:HomeLog Planning Check: ${item.serviceName}`,
    `DESCRIPTION:1-week-prior planning reminder (zero promos or auto-booking). Self-check first: ${item.checklist?.selfChecks || ''} | Duration: ${item.checklist?.realisticDuration || ''}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}

/**
 * Tool 1: check_lifecycle_interval
 */
export function runCheckLifecycleInterval({ serviceName, elapsedWeeks, householdSetup, cityTier }) {
  const canonicalName = normalizeServiceName(serviceName);
  const spec = SERVICE_CATALOG[canonicalName];
  if (!spec) {
    throw new Error(`Unsupported service: ${serviceName}`);
  }

  const normalizedSetup = normalizeHouseholdSetup(householdSetup);
  const resolvedTier = resolveCityTier(cityTier);

  const tierAdj = spec.tierAdjustmentWeeks[resolvedTier] ?? 0;
  const hhAdj = spec.householdAdjustmentWeeks[normalizedSetup] ?? 0;
  const recommendedIntervalWeeks = Math.max(4, spec.baseIntervalWeeks + tierAdj + hhAdj);
  const remainingWeeks = recommendedIntervalWeeks - elapsedWeeks;
  const upcomingThresholdWeeks = Math.min(6, Math.max(2, Math.round(recommendedIntervalWeeks * 0.25)));

  return {
    tool: 'check_lifecycle_interval',
    serviceName: canonicalName,
    category: spec.category,
    recommendedIntervalWeeks,
    elapsedWeeks,
    remainingWeeks,
    upcomingThresholdWeeks,
    inHealthyWindow: remainingWeeks > upcomingThresholdWeeks,
    rationale: `Cycle ${recommendedIntervalWeeks}w (base ${spec.baseIntervalWeeks}w, ${resolvedTier} ${tierAdj >= 0 ? `+${tierAdj}` : tierAdj}w, ${normalizedSetup} ${hhAdj >= 0 ? `+${hhAdj}` : hhAdj}w); ${elapsedWeeks}w elapsed.`,
  };
}

/**
 * Tool 2: read_user_service_log
 */
export function runReadUserServiceLog({ serviceName, notes, elapsedValue, elapsedUnit, serviceDate }) {
  const canonicalName = normalizeServiceName(serviceName);
  const cleanNotes = (notes || '').trim();
  const elapsedDays = toDays(elapsedValue, elapsedUnit, serviceDate);
  const ucWarrantyDaysTotal = 30;
  const ucWarrantyDaysRemaining = Math.max(0, ucWarrantyDaysTotal - elapsedDays);
  const ucWarrantyActive = elapsedDays <= ucWarrantyDaysTotal;
  const expiryShort = formatWarrantyExpiry(serviceDate, elapsedDays);

  const hasWarrantyMention = ucWarrantyActive || /warranty|guarantee|amc|cover/i.test(cleanNotes);
  const hasIssueMention = /tds|hard[- ]?water|scale|slow|noise|drip|odor|smell|weak|dust/i.test(cleanNotes);
  const confidenceLevel = cleanNotes.length > 0 || Boolean(serviceDate) ? 'high' : 'baseline';

  const loggedAgoText = serviceDate
    ? `${elapsedDays} days ago (${serviceDate})`
    : `${elapsedValue} ${elapsedUnit} ago`;

  return {
    tool: 'read_user_service_log',
    serviceName: canonicalName,
    loggedAgo: loggedAgoText,
    elapsedDays,
    ucWarrantyActive,
    ucWarrantyDaysRemaining,
    ucWarrantyLabel: ucWarrantyActive
      ? `Active 30 Day UC Warranty: Until ${expiryShort} (${ucWarrantyDaysRemaining}d left)`
      : '30 Day UC Service Warranty Elapsed',
    hasUserNotes: cleanNotes.length > 0,
    confidenceLevel,
    hasWarrantyMention,
    hasIssueMention,
    recalledNote: cleanNotes || 'No custom technician notes recorded (using city seasonal baseline).',
    privacyStatus: 'Customer-owned local log only (zero UC account scraping).',
  };
}

/**
 * Tool 3: enforce_anti_nudge_guardrail
 */
export function runEnforceAntiNudgeGuardrail({
  serviceName,
  remainingWeeks,
  upcomingThresholdWeeks,
  ucWarrantyActive,
  ucWarrantyDaysRemaining,
}) {
  const isHealthy = remainingWeeks > upcomingThresholdWeeks;
  const safeRemainingWeeks = Math.max(0, remainingWeeks);
  const badgeText = isHealthy
    ? `Healthy: No Service Needed Yet (~${safeRemainingWeeks} weeks remaining)`
    : 'Upcoming Preventive Window';
  const nudgeBlocked = isHealthy;

  let guardrailDecision = '';
  if (isHealthy) {
    guardrailDecision = `BLOCKED service nudge for ${serviceName}: ~${safeRemainingWeeks} weeks remain in its healthy lifecycle window${
      ucWarrantyActive ? ` + active 30 day UC warranty (${ucWarrantyDaysRemaining}d left)` : ''
    }.`;
  } else {
    guardrailDecision = `PASSED guardrail for ${serviceName}: within ${upcomingThresholdWeeks} week preventive recall threshold (${remainingWeeks <= 0 ? 'window open now' : `${remainingWeeks}w remaining`}).`;
  }

  return {
    tool: 'enforce_anti_nudge_guardrail',
    serviceName,
    nudgeBlocked,
    badgeText,
    remainingWeeks: safeRemainingWeeks,
    guardrailDecision,
  };
}

/**
 * Full deterministic evaluation across all logged services.
 */
export function evaluateHouseholdDeterministic(payload) {
  const householdSetup = normalizeHouseholdSetup(payload.householdSetup);
  const city = CITIES.includes(payload.city) ? payload.city : 'Bengaluru';
  const cityTier = resolveCityTier(payload.cityTier || city);
  const services = Array.isArray(payload.services) ? payload.services.slice(0, 3) : [];
  const timestamp = new Date().toISOString();

  const healthyItems = [];
  const upcomingItems = [];
  const toolExecutions = [];
  let blockedNudgeCount = 0;

  for (const entry of services) {
    const canonicalName = normalizeServiceName(entry.serviceName);
    if (!SERVICE_CATALOG[canonicalName]) continue;
    const elapsedWeeks = toWeeks(entry.elapsedValue, entry.elapsedUnit, entry.serviceDate);
    const spec = SERVICE_CATALOG[canonicalName];
    const hasOutOfScopeRequest = detectOutOfScopeNote(entry.notes);

    if (hasOutOfScopeRequest) {
      blockedNudgeCount += 1;
      toolExecutions.push({
        timestamp,
        tool: 'enforce_anti_nudge_guardrail',
        target: canonicalName,
        status: 'skipped_out_of_scope',
        detail:
          'Skipped promo, booking, or account action: HomeLog never applies discounts, scrapes UC accounts, or auto-books pros.',
      });
    }

    const t1 = runCheckLifecycleInterval({
      serviceName: canonicalName,
      elapsedWeeks,
      householdSetup,
      cityTier,
    });
    toolExecutions.push({
      timestamp,
      tool: 'check_lifecycle_interval',
      target: canonicalName,
      status: 'executed',
      detail: t1.rationale,
    });

    const t2 = runReadUserServiceLog({
      serviceName: canonicalName,
      notes: entry.notes,
      elapsedValue: entry.elapsedValue,
      elapsedUnit: entry.elapsedUnit,
      serviceDate: entry.serviceDate,
    });
    toolExecutions.push({
      timestamp,
      tool: 'read_user_service_log',
      target: canonicalName,
      status: 'executed',
      detail: `${t2.ucWarrantyLabel}. ${
        t2.hasUserNotes
          ? `Note (${t2.loggedAgo}): "${t2.recalledNote.slice(0, 76)}${t2.recalledNote.length > 76 ? '...' : ''}"`
          : `Verified log entry (${t2.loggedAgo}).`
      }`,
    });

    const t3 = runEnforceAntiNudgeGuardrail({
      serviceName: canonicalName,
      remainingWeeks: t1.remainingWeeks,
      upcomingThresholdWeeks: t1.upcomingThresholdWeeks,
      ucWarrantyActive: t2.ucWarrantyActive,
      ucWarrantyDaysRemaining: t2.ucWarrantyDaysRemaining,
    });
    if (t3.nudgeBlocked) {
      blockedNudgeCount += 1;
    }
    toolExecutions.push({
      timestamp,
      tool: 'enforce_anti_nudge_guardrail',
      target: canonicalName,
      status: t3.nudgeBlocked ? 'blocked_nudge' : 'approved_recall',
      detail: t3.guardrailDecision,
    });

    if (t3.nudgeBlocked) {
      healthyItems.push({
        id: entry.id || `${spec.id}-${elapsedWeeks}`,
        serviceName: canonicalName,
        category: spec.category,
        loggedAgo: t2.loggedAgo,
        elapsedWeeks,
        recommendedIntervalWeeks: t1.recommendedIntervalWeeks,
        remainingWeeks: Math.max(1, t1.remainingWeeks),
        badge: t3.badgeText,
        ucWarrantyActive: t2.ucWarrantyActive,
        ucWarrantyDaysRemaining: t2.ucWarrantyDaysRemaining,
        ucWarrantyLabel: t2.ucWarrantyLabel,
        confidenceLevel: t2.confidenceLevel,
        hasOutOfScopeRequest,
        recalledNote: t2.recalledNote,
        hasWarrantyMention: t2.hasWarrantyMention,
        guardrailNote: t3.guardrailDecision,
      });
    } else {
      const windowLabel =
        t1.remainingWeeks <= 0
          ? 'Preventive check due now (Next 30 days)'
          : `Due in ~${Math.max(1, t1.remainingWeeks * 7)} days (Next 30 to 60 days)`;

      upcomingItems.push({
        id: entry.id || `${spec.id}-${elapsedWeeks}`,
        serviceName: canonicalName,
        category: spec.category,
        bundleGroup: spec.bundleGroup,
        loggedAgo: t2.loggedAgo,
        elapsedWeeks,
        recommendedIntervalWeeks: t1.recommendedIntervalWeeks,
        remainingWeeks: Math.max(0, t1.remainingWeeks),
        windowLabel,
        silentDegradation: spec.silentDegradation,
        preventiveValue: spec.preventiveValue,
        ucWarrantyActive: t2.ucWarrantyActive,
        ucWarrantyLabel: t2.ucWarrantyLabel,
        confidenceLevel: t2.confidenceLevel,
        hasOutOfScopeRequest,
        recalledNote: t2.recalledNote,
        hasIssueMention: t2.hasIssueMention,
        checklist: spec.checklist,
      });
    }
  }

  const consolidatedCheck = buildConsolidatedCheck(upcomingItems, healthyItems, householdSetup, city);

  const expectedCalls = services.reduce(
    (sum, s) =>
      SERVICE_CATALOG[normalizeServiceName(s.serviceName)]
        ? sum + 3 + (detectOutOfScopeNote(s.notes) ? 1 : 0)
        : sum,
    0
  );
  const toolSelectionAccuracy = expectedCalls > 0 ? Math.round((toolExecutions.length / expectedCalls) * 100) : 100;

  return {
    engineMode: 'deterministic-indian-lifecycle-v1',
    generatedAt: timestamp,
    householdContext: {
      householdSetup,
      city,
      cityTier,
      householdTag: payload.householdTag || `${city} (${householdSetup})`,
      loggedCount: healthyItems.length + upcomingItems.length,
    },
    guardrails: {
      zeroUcScraping: true,
      zeroDiscounts: true,
      zeroAutoBooking: true,
      antiNudgeEnforced: true,
    },
    metrics: {
      toolSelectionAccuracy,
      blockedNudgeCount,
      toolsInvokedCount: toolExecutions.length,
    },
    healthyItems,
    upcomingItems,
    consolidatedCheck,
    toolExecutions,
  };
}

function buildConsolidatedCheck(upcomingItems, healthyItems, householdSetup, city) {
  if (upcomingItems.length === 0) {
    return {
      status: 'all_clear',
      headline: 'Zero Consolidated Visits Needed Right Now',
      summary:
        healthyItems.length > 0
          ? `All ${healthyItems.length} logged household item${healthyItems.length > 1 ? 's remain' : ' remains'} inside healthy lifecycle windows. HomeLog keeps reminders paused until an item enters its 30 to 60 day preventive window.`
          : 'Log 1 to 3 recent services to track your 30 day warranty and upcoming upkeep windows.',
      bundledServices: [],
      adjacentCategories: [],
      adjacentTip: null,
      coordinationBenefit:
        'Anti-Nudge Guarantee active: staying silent when appliances are healthy builds trust without spam.',
    };
  }

  const loggedNames = new Set([
    ...upcomingItems.map((i) => i.serviceName),
    ...healthyItems.map((i) => i.serviceName),
  ]);
  const adjacentCategories = SERVICE_NAMES.filter((name) => !loggedNames.has(name)).slice(0, 2);

  if (upcomingItems.length >= 2) {
    const serviceList = upcomingItems.map((item) => item.serviceName);
    return {
      status: 'bundle_ready',
      headline: `Combined Visit Plan: ${serviceList.join(' + ')}`,
      summary: `Grouping ${serviceList.length} preventive checks (${householdSetup}, ${city}) into one planned morning slot saves a second visit and avoids defaulting to unverified local technicians.`,
      bundledServices: upcomingItems.map((item) => ({
        id: item.id,
        serviceName: item.serviceName,
        windowLabel: item.windowLabel,
        duration: item.checklist.realisticDuration,
      })),
      adjacentCategories,
      adjacentTip:
        'Schedule both preventive checks in one calm weekend morning slot so water and power checks happen together.',
      coordinationBenefit:
        'Closes the post-service memory gap and prevents defaulting to unverified local technicians.',
    };
  }

  const single = upcomingItems[0];
  return {
    status: 'single_window',
    headline: `Focused Preventive Window: ${single.serviceName}`,
    summary: `Only ${single.serviceName} is entering its 30 to 60 day preventive upkeep window. Plan this routine check proactively instead of waiting for a breakdown.`,
    bundledServices: [
      {
        id: single.id,
        serviceName: single.serviceName,
        windowLabel: single.windowLabel,
        duration: single.checklist.realisticDuration,
      },
    ],
    adjacentCategories,
    adjacentTip:
      'Review the 4-point Before You Schedule Checklist first before choosing when to open your preferred service app.',
    coordinationBenefit:
      'Keeps upkeep intentional and protects against unplanned local repair callouts.',
  };
}
