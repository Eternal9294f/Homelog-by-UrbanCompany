/**
 * Shared Indian Household Lifecycle & Anti-Nudge Rule Engine
 * Grounded in primary research (N=17 Tally survey + 4 WhatsApp Round-2 interviews):
 * eliminates the "Done-and-Dusted" Post-Service Memory Gap via customer-owned history,
 * 30-day UC service warranty visibility, and preventive upkeep windows.
 */

export const SERVICE_CATALOG = {
  'Split AC Service': {
    id: 'split-ac',
    name: 'Split AC Service',
    category: 'Cooling & Air',
    baseIntervalWeeks: 18,
    tierAdjustmentWeeks: { 'Tier-1 Metro': -2, 'Tier-2': 0 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 0,
      'Nuclear Family': -1,
      'Joint Family': -2,
    },
    silentDegradation:
      'Fine urban dust and humidity bio-slime coat mesh filters, evaporator fins, and drain trays before monsoon/summer peaks, cutting cooling efficiency by 15–20% before water drips.',
    preventiveValue:
      'A planned pre-summer/monsoon filter & foam-jet coil clean preserves airflow, stops compressor strain, and avoids last-minute calls to random local technicians.',
    bundleGroup: 'Seasonal Home Appliance Care',
    checklist: {
      selfChecks:
        'Slide out and rinse the washable mesh pre-filters under tap water; confirm remote is on Cool mode (not Dry) at 24°C and outdoor fan blades spin unobstructed.',
      realisticDuration: '45–60 minutes per Split AC unit (indoor foam wash + outdoor condenser rinse).',
      partsToVerify:
        'Verify clear condensate drain flow after wash, intact copper-pipe insulation tape, and avoid R32 gas top-up upsells unless sub-cooling pressure is actually below spec.',
      disclaimer: 'Planning aid only — open your preferred service app when you decide to schedule.',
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
      'Nuclear Family': -1,
      'Joint Family': -3,
    },
    silentDegradation:
      'In mixed municipal and borewell TDS water, sediment and pre-carbon cartridges saturate around month 4–5, stressing the booster pump before tap flow visibly drops.',
    preventiveValue:
      'Timely pre-filter replacement protects the primary RO membrane from fouling and keeps households from calling unverified neighborhood repair numbers.',
    bundleGroup: 'Seasonal Home Appliance Care',
    checklist: {
      selfChecks:
        'Taste output water for any flat/metallic shift, inspect the external pre-filter bowl for rust-brown sediment, and check that reject water is not running continuously.',
      realisticDuration: '35–50 minutes (raw vs. output TDS test, pre-filter swap, and storage tank rinse).',
      partsToVerify:
        'Ask to inspect raw vs. purified TDS readings (target 50–120 ppm), sealed sediment/carbon cartridges, and membrane flush valve.',
      disclaimer: 'Planning aid only — open your preferred service app when you decide to schedule.',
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
      'Nuclear Family': -2,
      'Joint Family': -4,
    },
    silentDegradation:
      'Hard-water calcium scale builds up silently on the copper heating coil and magnesium anode rod after 5 months, slowing heat-up and tripping thermal cut-outs.',
    preventiveValue:
      'Descaling the tank and checking the sacrificial anode extends tank life and prevents sudden cold-water mornings.',
    bundleGroup: 'Water & Heating Line',
    checklist: {
      selfChecks:
        'Time whether 15L–25L heating takes noticeably longer than 12 minutes, listen for faint kettle-like crackling inside the drum, and verify the ELCB plug indicator.',
      realisticDuration: '45–65 minutes (tank drain, descaling flush, thermostat & anode inspection).',
      partsToVerify:
        'Check sacrificial magnesium anode rod erosion (replace only if worn >50%), non-return safety valve drips, and thermostat cut-off around 55–65°C.',
      disclaimer: 'Planning aid only — open your preferred service app when you decide to schedule.',
    },
  },
  'Bathroom Deep Clean': {
    id: 'bathroom-clean',
    name: 'Bathroom Deep Clean',
    category: 'Wet Surfaces & Hygiene',
    baseIntervalWeeks: 11,
    tierAdjustmentWeeks: { 'Tier-1 Metro': -1, 'Tier-2': 0 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 1,
      'Nuclear Family': -1,
      'Joint Family': -3,
    },
    silentDegradation:
      'Hard-water mineral haze and soap film bond into tile grout and concealed floor traps over 8–10 weeks, dulling chrome fittings and holding damp odors.',
    preventiveValue:
      'Scheduled descaling prevents permanent glass water-spots and keeps exhaust airflow clear.',
    bundleGroup: 'Wet-Zone & Kitchen Hygiene',
    checklist: {
      selfChecks:
        'Clear toiletries, bath mats, and laundry baskets beforehand, and note any slow-draining floor traps or peeling silicone edges near the basin.',
      realisticDuration: '60–90 minutes per bathroom (rotary scrub, descaling, exhaust & fixture detailing).',
      partsToVerify:
        'Confirm non-acidic cleaner is used on matte-black, brass, or natural stone fittings, and verify floor-trap grill is seated cleanly afterward.',
      disclaimer: 'Planning aid only — open your preferred service app when you decide to schedule.',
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
      'Nuclear Family': -2,
      'Joint Family': -3,
    },
    silentDegradation:
      'Atomized cooking oil polymerizes inside baffle slots and the blower wheel within 3–4 months of daily Indian tadka, reducing suction by ~30% before drips appear.',
    preventiveValue:
      'Periodic degreasing restores smoke capture and keeps motor bearings running quiet.',
    bundleGroup: 'Wet-Zone & Kitchen Hygiene',
    checklist: {
      selfChecks:
        'Empty and wash the detachable oil collector cup, test tissue hold against the baffle at speed 2, and note if auto-clean heating cycle leaves odor.',
      realisticDuration: '45–60 minutes (baffle degreasing soak, blower impeller wipe, duct collar check).',
      partsToVerify:
        'Check stainless baffle latches, non-caustic spray around hood paint, and confirm the exterior exhaust flap opens smoothly.',
      disclaimer: 'Planning aid only — open your preferred service app when you decide to schedule.',
    },
  },
  'Salon/Grooming': {
    id: 'salon-grooming',
    name: 'Salon/Grooming',
    category: 'Personal Routine',
    baseIntervalWeeks: 5,
    tierAdjustmentWeeks: { 'Tier-1 Metro': 0, 'Tier-2': 1 },
    householdAdjustmentWeeks: {
      'Solo / Flatmates': 0,
      'Nuclear Family': 0,
      'Joint Family': 1,
    },
    silentDegradation:
      'Hairline geometry, beard/brow contours, and scalp balance drift past week 5, making daily styling take longer right before busy travel or workweeks.',
    preventiveValue:
      'A calm, planned 5–6 week cadence avoids last-minute weekend rushes or unfamiliar walk-in chairs.',
    bundleGroup: 'Personal Care Cadence',
    checklist: {
      selfChecks:
        'Wash hair cleanly without heavy styling wax beforehand, keep a reference photo of your last preferred length, and clear a well-lit spot near a power socket.',
      realisticDuration: '40–70 minutes depending on haircut, shave/trim, or grooming combo.',
      partsToVerify:
        'Confirm sealed single-use blades, fresh cape/towels, and sanitized clipper guards; log any skin or scalp sensitivity notes.',
      disclaimer: 'Planning aid only — open your preferred service app when you decide to schedule.',
    },
  },
};

export const HOUSEHOLD_SETUPS = ['Solo / Flatmates', 'Nuclear Family', 'Joint Family'];
export const CITY_TIERS = ['Tier-1 Metro', 'Tier-2'];
export const SERVICE_NAMES = Object.keys(SERVICE_CATALOG);

export const DEMO_PRESETS = [
  {
    id: 'preset-ncr-blr-ac',
    label: 'Preset A',
    title: 'Delhi NCR / Bengaluru Apartment — Split AC Serviced 2 Weeks Ago',
    subtitle:
      'Shows active 30-day UC service warranty coverage + Glacier Pine anti-nudge badge (~14 weeks remaining).',
    householdSetup: 'Solo / Flatmates',
    cityTier: 'Tier-1 Metro',
    householdTag: 'Delhi NCR / Bengaluru Apartment',
    services: [
      {
        id: 'srv-preset-a-1',
        serviceName: 'Split AC Service',
        elapsedValue: 2,
        elapsedUnit: 'weeks',
        notes:
          'Foam-jet indoor + outdoor wash completed 2 weeks ago; 30-day UC service warranty active, R32 pressure verified normal at 24°C.',
      },
    ],
  },
  {
    id: 'preset-delhi-ac-ro',
    label: 'Preset B',
    title: 'Delhi NCR Family — AC & RO Purifier Serviced 5 Months Ago',
    subtitle:
      'Highlights preventive filter/upkeep reminders and consolidated household checks so users do not default to random local technicians.',
    householdSetup: 'Nuclear Family',
    cityTier: 'Tier-1 Metro',
    householdTag: 'Delhi NCR Family',
    services: [
      {
        id: 'srv-preset-b-1',
        serviceName: 'Split AC Service',
        elapsedValue: 5,
        elapsedUnit: 'months',
        notes:
          'Pre-season coil & filter wash done 5 months ago; outdoor condenser faces dusty road—due for pre-summer/monsoon filter check.',
      },
      {
        id: 'srv-preset-b-2',
        serviceName: 'RO Water Purifier',
        elapsedValue: 5,
        elapsedUnit: 'months',
        notes:
          'Sediment & pre-carbon cartridges replaced 5 months ago; raw borewell/municipal TDS ~680 ppm.',
      },
      {
        id: 'srv-preset-b-3',
        serviceName: 'Bathroom Deep Clean',
        elapsedValue: 3,
        elapsedUnit: 'weeks',
        notes: 'Anti-fungal grout & exhaust clean completed 3 weeks ago; 30-day UC service warranty active.',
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
  const baseMs = serviceDate && !Number.isNaN(Date.parse(serviceDate))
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

/**
 * Tool 1: check_lifecycle_interval
 * Evaluates Indian seasonal & appliance maintenance cycles given household setup and city tier.
 */
export function runCheckLifecycleInterval({ serviceName, elapsedWeeks, householdSetup, cityTier }) {
  const spec = SERVICE_CATALOG[serviceName];
  if (!spec) {
    throw new Error(`Unsupported service: ${serviceName}`);
  }

  const tierAdj = spec.tierAdjustmentWeeks[cityTier] ?? 0;
  const hhAdj = spec.householdAdjustmentWeeks[householdSetup] ?? 0;
  const recommendedIntervalWeeks = Math.max(4, spec.baseIntervalWeeks + tierAdj + hhAdj);
  const remainingWeeks = recommendedIntervalWeeks - elapsedWeeks;
  const upcomingThresholdWeeks = Math.min(6, Math.max(2, Math.round(recommendedIntervalWeeks * 0.25)));

  return {
    tool: 'check_lifecycle_interval',
    serviceName,
    category: spec.category,
    recommendedIntervalWeeks,
    elapsedWeeks,
    remainingWeeks,
    upcomingThresholdWeeks,
    inHealthyWindow: remainingWeeks > upcomingThresholdWeeks,
    rationale: `Cycle ${recommendedIntervalWeeks}w (base ${spec.baseIntervalWeeks}w, ${cityTier} ${tierAdj >= 0 ? `+${tierAdj}` : tierAdj}w, ${householdSetup} ${hhAdj >= 0 ? `+${hhAdj}` : hhAdj}w); ${elapsedWeeks}w elapsed.`,
  };
}

/**
 * Tool 2: read_user_service_log
 * Recalls past service notes & 30-day UC service warranty coverage entered by the user (zero scraping).
 */
export function runReadUserServiceLog({ serviceName, notes, elapsedValue, elapsedUnit, serviceDate }) {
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
    : `${elapsedValue} ${elapsedUnit}`;

  return {
    tool: 'read_user_service_log',
    serviceName,
    loggedAgo: loggedAgoText,
    elapsedDays,
    ucWarrantyActive,
    ucWarrantyDaysRemaining,
    ucWarrantyLabel: ucWarrantyActive
      ? `Active 30-Day UC Warranty · Until ${expiryShort} (${ucWarrantyDaysRemaining}d left)`
      : '30-Day UC Service Warranty Window Elapsed',
    hasUserNotes: cleanNotes.length > 0,
    confidenceLevel,
    hasWarrantyMention,
    hasIssueMention,
    recalledNote: cleanNotes || 'No custom technician notes recorded (using city-tier seasonal baseline).',
    privacyStatus: 'Customer-owned local log only (zero UC account scraping).',
  };
}

/**
 * Tool 3: enforce_anti_nudge_guardrail
 * Blocks unnecessary service recommendations when items are still healthy.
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
    ? `Healthy — No Service Needed Yet (~${safeRemainingWeeks} weeks remaining)`
    : 'Upcoming Preventive Window';
  const nudgeBlocked = isHealthy;

  let guardrailDecision = '';
  if (isHealthy) {
    guardrailDecision = `BLOCKED service nudge for ${serviceName}: ~${safeRemainingWeeks} weeks remain in its healthy lifecycle window${
      ucWarrantyActive ? ` + active 30-day UC service warranty (${ucWarrantyDaysRemaining}d left)` : ''
    }.`;
  } else {
    guardrailDecision = `PASSED guardrail for ${serviceName}: within ${upcomingThresholdWeeks}-week preventive recall threshold (${remainingWeeks <= 0 ? 'window open now' : `${remainingWeeks}w remaining`}).`;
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
 * Produces the 3-section ledger + consolidated bundles + full tool trace.
 */
export function evaluateHouseholdDeterministic(payload) {
  const householdSetup = HOUSEHOLD_SETUPS.includes(payload.householdSetup)
    ? payload.householdSetup
    : 'Solo / Flatmates';
  const cityTier = CITY_TIERS.includes(payload.cityTier) ? payload.cityTier : 'Tier-1 Metro';
  const services = Array.isArray(payload.services) ? payload.services.slice(0, 3) : [];
  const timestamp = new Date().toISOString();

  const healthyItems = [];
  const upcomingItems = [];
  const toolExecutions = [];
  let blockedNudgeCount = 0;

  for (const entry of services) {
    if (!SERVICE_CATALOG[entry.serviceName]) continue;
    const elapsedWeeks = toWeeks(entry.elapsedValue, entry.elapsedUnit, entry.serviceDate);
    const spec = SERVICE_CATALOG[entry.serviceName];
    const hasOutOfScopeRequest = detectOutOfScopeNote(entry.notes);

    if (hasOutOfScopeRequest) {
      blockedNudgeCount += 1;
      toolExecutions.push({
        timestamp,
        tool: 'enforce_anti_nudge_guardrail',
        target: entry.serviceName,
        status: 'skipped_out_of_scope',
        detail:
          'Skipped promo/booking/account action: HomeLog never applies discounts, scrapes UC accounts, or auto-books pros.',
      });
    }

    // Execute Tool 1
    const t1 = runCheckLifecycleInterval({
      serviceName: entry.serviceName,
      elapsedWeeks,
      householdSetup,
      cityTier,
    });
    toolExecutions.push({
      timestamp,
      tool: 'check_lifecycle_interval',
      target: entry.serviceName,
      status: 'executed',
      detail: t1.rationale,
    });

    // Execute Tool 2
    const t2 = runReadUserServiceLog({
      serviceName: entry.serviceName,
      notes: entry.notes,
      elapsedValue: entry.elapsedValue,
      elapsedUnit: entry.elapsedUnit,
      serviceDate: entry.serviceDate,
    });
    toolExecutions.push({
      timestamp,
      tool: 'read_user_service_log',
      target: entry.serviceName,
      status: 'executed',
      detail: `${t2.ucWarrantyLabel}. ${
        t2.hasUserNotes
          ? `Note (${t2.loggedAgo}): "${t2.recalledNote.slice(0, 76)}${t2.recalledNote.length > 76 ? '…' : ''}"`
          : `Verified log entry (${t2.loggedAgo}).`
      }`,
    });

    // Execute Tool 3
    const t3 = runEnforceAntiNudgeGuardrail({
      serviceName: entry.serviceName,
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
      target: entry.serviceName,
      status: t3.nudgeBlocked ? 'blocked_nudge' : 'approved_recall',
      detail: t3.guardrailDecision,
    });

    if (t3.nudgeBlocked) {
      healthyItems.push({
        id: entry.id || `${spec.id}-${elapsedWeeks}`,
        serviceName: entry.serviceName,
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
          ? 'Preventive upkeep due now (Next 30 days)'
          : `Due in ~${Math.max(1, t1.remainingWeeks * 7)} days (Next 30–60 days)`;

      upcomingItems.push({
        id: entry.id || `${spec.id}-${elapsedWeeks}`,
        serviceName: entry.serviceName,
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

  // Build Consolidated Household Check
  const consolidatedCheck = buildConsolidatedCheck(upcomingItems, healthyItems, householdSetup, cityTier);

  // Tool accuracy: every logged item invokes 3 core tools (+1 out-of-scope check when applicable)
  const expectedCalls = services.reduce(
    (sum, s) =>
      SERVICE_CATALOG[s.serviceName]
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
      cityTier,
      householdTag: payload.householdTag || `${cityTier} • ${householdSetup}`,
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

function buildConsolidatedCheck(upcomingItems, healthyItems, householdSetup, cityTier) {
  if (upcomingItems.length === 0) {
    return {
      status: 'all_clear',
      headline: 'Zero Consolidated Visits Needed Right Now',
      summary:
        healthyItems.length > 0
          ? `All ${healthyItems.length} logged household item${healthyItems.length > 1 ? 's remain' : ' remains'} inside healthy lifecycle windows (with 30-day UC service warranty visibility preserved). HomeLog blocks reminders until an item enters its 30–60 day preventive window.`
          : 'Log 1–3 recent services to eliminate the "Done-and-Dusted" memory gap and generate your 90-day upkeep plan.',
      bundledServices: [],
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
      headline: `Consolidated Household Check: ${serviceList.join(' + ')}`,
      summary: `Bundling ${serviceList.length} preventive filter & upkeep checks (${householdSetup}, ${cityTier}) into one planned morning window eliminates fragmented visits and prevents households from defaulting to random local technicians for routine upkeep.`,
      bundledServices: upcomingItems.map((item) => ({
        id: item.id,
        serviceName: item.serviceName,
        windowLabel: item.windowLabel,
        duration: item.checklist.realisticDuration,
      })),
      adjacentCategories,
      adjacentTip:
        'Schedule both preventive checks in one calm weekend morning slot so water/power checks happen together.',
      coordinationBenefit:
        'Closes the post-service memory gap and prevents defaulting to unverified local technicians.',
    };
  }

  const single = upcomingItems[0];
  return {
    status: 'single_window',
    headline: `Focused Preventive Window: ${single.serviceName}`,
    summary: `Only ${single.serviceName} is entering its 30–60 day preventive upkeep window. Plan this single routine check proactively so you do not default to a random local technician during a sudden breakdown.`,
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
