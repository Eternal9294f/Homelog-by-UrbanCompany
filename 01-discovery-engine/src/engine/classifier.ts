import { buildOpportunityTable, THEME_METADATA } from './opportunities';
import type {
  AnalysisResponse,
  ClassifiedItem,
  FeedbackInput,
  InScopeLabel,
} from './types';

interface SignalRule {
  pattern: RegExp;
  weight: number;
  tag: string;
}

const OUT_OF_SCOPE_RULES: SignalRule[] = [
  { pattern: /\binstahelp\b/i, weight: 4, tag: 'instahelp_vertical' },
  { pattern: /\b(refund|partial refund|money back|refund ticket)\b/i, weight: 4, tag: 'refund_dispute' },
  { pattern: /\b(discount|coupon|promo code|cashback|voucher)\b/i, weight: 3.5, tag: 'discount_demand' },
  {
    pattern: /\b(visiting charge|convenience fee|cancellation penalty|cancellation fee|overcharg|demanded extra|too expensive|pricing transparency|charges are too high|more expensive than local|amount charged)\b/i,
    weight: 4,
    tag: 'pricing_complaint',
  },
  {
    pattern: /\b(arrived \d+ minutes late|late arrival|hours? late|no[- ]show|cancelled \d+ minutes before|didn't show up|no official has visited|not received the services)\b/i,
    weight: 4,
    tag: 'supply_lateness_or_noshow',
  },
  {
    pattern: /\b(free redo|redo|rework|half[- ]used|rushed through|without proper|unreliability|fix supply|could have been a lot better|lower-end service providers|poor quality|service was not good)\b/i,
    weight: 3.5,
    tag: 'supply_quality_redo',
  },
  {
    pattern: /\b(worst experience|total waste of money|scam|cheated|rude|unprofessional|chat bot kept looping|customer support|cannot be reached|app hangs|freezes every time|no gap between)\b/i,
    weight: 3.5,
    tag: 'support_or_ops_complaint',
  },
];

const IN_SCOPE_RULES: Record<InScopeLabel, SignalRule[]> = {
  POST_SERVICE_MEMORY_GAP: [
    {
      pattern: /\b(equipment history|service history|visit notes|past bookings|order screen|app invoice just says|bill summary|spare parts added|what is done and what is not included|clearly mention what is done)\b/i,
      weight: 4,
      tag: 'missing_visit_record',
    },
    {
      pattern: /\b(couldn't recall|couldn't find any|zero record|no record|what exact package|which exact|what chemical|what treatment|what product|what spare)\b/i,
      weight: 3.5,
      tag: 'forgotten_service_specs',
    },
    {
      pattern: /\b(r32 gas|topped up|keratin serum|stylist notes|warranty coverage|warranty servicing|paper slip|threw away|upi screenshots|texting myself on whatsapp|notes app)\b/i,
      weight: 3,
      tag: 'external_memory_workaround',
    },
    {
      pattern: /\b(checklist was used|which rooms got|valve size|brand she recommended|how to use and maintain)\b/i,
      weight: 3,
      tag: 'missing_itemized_detail',
    },
  ],
  CATEGORY_AMNESIA: [
    {
      pattern: /\b(only associate uc with|completely forgot they|didn't even cross my mind|honestly thought urban company was just|only realized .* they also)\b/i,
      weight: 4.5,
      tag: 'single_category_anchoring',
    },
    {
      pattern: /\b(before my friend reminded me|also has home cleaning|also service|do electrical repairs too|for appliance repair|wide range of services)\b/i,
      weight: 3.5,
      tag: 'unaware_adjacent_vertical',
    },
    {
      pattern: /\b(searched google maps|installed another local service app|asked our society rwa group for a local)\b/i,
      weight: 3,
      tag: 'off_platform_category_search',
    },
    {
      pattern: /\b(just for women's salon|only .* deep cleaning and salon)\b/i,
      weight: 3,
      tag: 'narrow_brand_perception',
    },
  ],
  PREVENTIVE_UPKEEP_BLIND_SPOT: [
    {
      pattern: /\b(never know when|nobody tracks when|upkeep schedule|upkeep of usable service|calendar prompt|appliance log|maintenance|plan their schedule)\b/i,
      weight: 4,
      tag: 'missing_upkeep_schedule',
    },
    {
      pattern: /\b(needs changing again|needs a routine clean|pre[- ]season servicing|annual geyser descaling|earthing checks|reminded homeowners|cleaning the filters every|every two weeks|repair and maintenance)\b/i,
      weight: 3.5,
      tag: 'preventive_cadence_gap',
    },
    {
      pattern: /\b(until the tds jumps|until the suction dies|until the heating coil burns out|until the ac starts throwing warm air|scramble for slots|after just one week facing problem)\b/i,
      weight: 3.5,
      tag: 'reactive_breakdown_trigger',
    },
    {
      pattern: /\b(guessing every few months|completely forget until|based on when my last visit)\b/i,
      weight: 3,
      tag: 'cadence_guesswork',
    },
  ],
  LOCAL_PROVIDER_LOCK_IN: [
    {
      pattern: /\b(took his personal number|saved his contact|saved it as|kept her mobile number|personal number)\b/i,
      weight: 4.5,
      tag: 'captured_pro_phone',
    },
    {
      pattern: /\b(ping him directly|call him straight|call him directly|stick to calling him directly|visits privately|on cash|pay directly to the professional)\b/i,
      weight: 4,
      tag: 'direct_off_platform_rebook',
    },
    {
      pattern: /\b(mygate whatsapp group|two go-to numbers|originally came via urban company)\b/i,
      weight: 4,
      tag: 'apartment_whatsapp_lock_in',
    },
    {
      pattern: /\b(didn't want to gamble with a random new person|rather than hunting through the app|instead of opening the app|instead of rebooking on any platform)\b/i,
      weight: 3.5,
      tag: 'continuity_bypass',
    },
  ],
};

function scoreRules(text: string, rules: SignalRule[]): { score: number; tags: string[] } {
  let score = 0;
  const tags: string[] = [];
  for (const rule of rules) {
    if (rule.pattern.test(text)) {
      score += rule.weight;
      tags.push(rule.tag);
    }
  }
  return { score, tags };
}

function classifyOutOfScopeReason(tags: string[], rating: number | null): string {
  if (tags.includes('instahelp_vertical')) return 'InstaHelp / Vertical Exclusion';
  if (tags.includes('refund_dispute')) return 'Refund / Support Dispute';
  if (tags.includes('discount_demand') || tags.includes('pricing_complaint')) {
    return 'Pricing / Discount Complaint';
  }
  if (tags.includes('supply_lateness_or_noshow') || tags.includes('supply_quality_redo')) {
    return 'Pro Supply / Redo Complaint';
  }
  if (tags.includes('support_or_ops_complaint')) return 'Support / App Ops Friction';
  if (rating !== null && rating <= 2) return 'Low-Star Supply/Ops Complaint';
  return 'Supply / Pricing Out-of-Scope';
}

export function classifySingleItemDeterministic(
  item: FeedbackInput,
  index: number
): ClassifiedItem {
  const id = item.id ?? index + 1;
  const source = item.source?.trim() || 'Pasted User Feedback';
  const category = item.category?.trim() || inferCategory(item.text);
  const rating = typeof item.rating === 'number' ? item.rating : null;
  const text = item.text.trim();

  const outMatch = scoreRules(text, OUT_OF_SCOPE_RULES);
  const inScopeScores: Record<InScopeLabel, { score: number; tags: string[] }> = {
    POST_SERVICE_MEMORY_GAP: scoreRules(text, IN_SCOPE_RULES.POST_SERVICE_MEMORY_GAP),
    CATEGORY_AMNESIA: scoreRules(text, IN_SCOPE_RULES.CATEGORY_AMNESIA),
    PREVENTIVE_UPKEEP_BLIND_SPOT: scoreRules(text, IN_SCOPE_RULES.PREVENTIVE_UPKEEP_BLIND_SPOT),
    LOCAL_PROVIDER_LOCK_IN: scoreRules(text, IN_SCOPE_RULES.LOCAL_PROVIDER_LOCK_IN),
  };

  let bestInScope: InScopeLabel = 'POST_SERVICE_MEMORY_GAP';
  let bestInScore = 0;
  for (const label of Object.keys(inScopeScores) as InScopeLabel[]) {
    if (inScopeScores[label].score > bestInScore) {
      bestInScore = inScopeScores[label].score;
      bestInScope = label;
    }
  }

  // Negativity Bias mitigation gate:
  const isLowRatingComplaint = rating !== null && rating <= 2 && (outMatch.score >= 2 || bestInScore < 4);
  const isStrongOutOfScope = outMatch.score >= 3 && outMatch.score >= bestInScore;

  if (isLowRatingComplaint || isStrongOutOfScope) {
    const confidence = Math.min(0.98, 0.72 + outMatch.score * 0.04);
    const reasonTag = classifyOutOfScopeReason(outMatch.tags, rating);
    return {
      id,
      source,
      category,
      rating,
      text,
      predicted_label: 'OUT_OF_SCOPE_SUPPLY_OR_PRICING',
      in_scope_predicted: false,
      has_actionable_churn_signal: false,
      confidence: Number(confidence.toFixed(2)),
      rationale: `Filtered (${reasonTag}) to isolate customer-side retention levers from Negativity Bias.`,
      matched_signals: outMatch.tags.length > 0 ? outMatch.tags : ['low_rating_ops_signal'],
      filter_stage: 'NEGATIVITY_BIAS_FILTERED',
    };
  }

  // Soft fallback check for pasted short lines with subtle churn wording
  if (bestInScore === 0) {
    const lower = text.toLowerCase();
    if (/(saved.*number|whatsapp|call him|call her|ping him|personal contact)/.test(lower)) {
      bestInScope = 'LOCAL_PROVIDER_LOCK_IN';
      bestInScore = 2.5;
    } else if (/(remind|schedule|every \d+ (?:weeks?|months?)|upkeep|maintenance|descal)/.test(lower)) {
      bestInScope = 'PREVENTIVE_UPKEEP_BLIND_SPOT';
      bestInScore = 2.5;
    } else if (/(forgot they|didn't know uc|other services|only for)/.test(lower)) {
      bestInScope = 'CATEGORY_AMNESIA';
      bestInScore = 2.5;
    } else if (/(remember|recall|forgot|history|record|spare part|invoice|warranty|notes)/.test(lower)) {
      bestInScope = 'POST_SERVICE_MEMORY_GAP';
      bestInScore = 2.5;
    }
  }

  // Separate pure generic 5-star praise (no friction/churn cue) from actionable silent-churn signals
  if (bestInScore === 0) {
    return {
      id,
      source,
      category,
      rating,
      text,
      predicted_label: 'POST_SERVICE_MEMORY_GAP',
      in_scope_predicted: true,
      has_actionable_churn_signal: false,
      confidence: 0.62,
      rationale:
        'Satisfied baseline feedback with no explicit memory, upkeep, category, or off-platform friction cue.',
      matched_signals: ['generic_satisfied_baseline'],
      filter_stage: 'GENERIC_PRAISE_BASELINE',
    };
  }

  const matchedTags = inScopeScores[bestInScope].tags;
  const confidence = Math.min(0.97, 0.68 + bestInScore * 0.035);

  return {
    id,
    source,
    category,
    rating,
    text,
    predicted_label: bestInScope,
    in_scope_predicted: true,
    has_actionable_churn_signal: true,
    confidence: Number(confidence.toFixed(2)),
    rationale: `Isolated ${THEME_METADATA[bestInScope].theme_name} among non-supply feedback to capture Silent Churn signal.`,
    matched_signals: matchedTags.length > 0 ? matchedTags : ['contextual_customer_signal'],
    filter_stage: 'SILENT_CHURN_ISOLATED',
  };
}

export function inferCategory(text: string): string {
  const lower = text.toLowerCase();
  if (/(ac|split|fridge|refrigerator|washing machine|ro |purifier|microwave|appliance|pcb|r32|gas stove)/.test(lower)) {
    return 'AC & Appliance Repair';
  }
  if (/(plumb|sink|mixer|valve|cistern|geyser|electrician|mcb|carpenter|hinge|drain|tap|flush)/.test(lower)) {
    return 'Plumbing & Electrical';
  }
  if (/(salon|haircut|beard|keratin|waxing|facial|beautician|massage)/.test(lower)) {
    return 'Salon';
  }
  if (/(clean|bathroom|chimney|sofa|pest|kitchen|maid|instahelp)/.test(lower)) {
    return 'Home Cleaning';
  }
  return 'General Home Service';
}

export function aggregateAnalysis(
  classifications: ClassifiedItem[],
  engineMode: AnalysisResponse['engine_mode'],
  transport: AnalysisResponse['transport'] = 'api'
): AnalysisResponse {
  const totalItems = classifications.length;
  const outOfScopeItems = classifications.filter((c) => !c.in_scope_predicted);
  const genericPraiseItems = classifications.filter(
    (c) => c.in_scope_predicted && !c.has_actionable_churn_signal
  );
  const actionableInScopeItems = classifications.filter(
    (c) => c.in_scope_predicted && c.has_actionable_churn_signal
  );

  const counts: Record<InScopeLabel, number> = {
    POST_SERVICE_MEMORY_GAP: 0,
    CATEGORY_AMNESIA: 0,
    PREVENTIVE_UPKEEP_BLIND_SPOT: 0,
    LOCAL_PROVIDER_LOCK_IN: 0,
  };

  const sourcesByTheme: Record<InScopeLabel, Set<string>> = {
    POST_SERVICE_MEMORY_GAP: new Set<string>(),
    CATEGORY_AMNESIA: new Set<string>(),
    PREVENTIVE_UPKEEP_BLIND_SPOT: new Set<string>(),
    LOCAL_PROVIDER_LOCK_IN: new Set<string>(),
  };

  for (const item of actionableInScopeItems) {
    if (item.predicted_label !== 'OUT_OF_SCOPE_SUPPLY_OR_PRICING') {
      counts[item.predicted_label] += 1;
      sourcesByTheme[item.predicted_label].add(item.source);
    }
  }

  const outBreakdownMap = new Map<string, number>();
  for (const item of outOfScopeItems) {
    const reason = classifyOutOfScopeReason(item.matched_signals, item.rating);
    outBreakdownMap.set(reason, (outBreakdownMap.get(reason) ?? 0) + 1);
  }

  const opportunities = buildOpportunityTable(
    counts,
    sourcesByTheme,
    actionableInScopeItems.length
  );
  const outPct =
    totalItems > 0 ? Math.round((outOfScopeItems.length / totalItems) * 1000) / 10 : 0;
  const genericPct =
    totalItems > 0 ? Math.round((genericPraiseItems.length / totalItems) * 1000) / 10 : 0;
  const inPct =
    totalItems > 0
      ? Math.round((actionableInScopeItems.length / totalItems) * 1000) / 10
      : 0;

  return {
    engine_mode: engineMode,
    transport,
    generated_at: new Date().toISOString(),
    summary: {
      total_items: totalItems,
      out_of_scope_filtered: outOfScopeItems.length,
      out_of_scope_pct: outPct,
      generic_praise_baseline: genericPraiseItems.length,
      generic_praise_pct: genericPct,
      in_scope_signals: actionableInScopeItems.length,
      in_scope_pct: inPct,
      dominant_theme: opportunities[0]?.theme_name ?? null,
    },
    bias_mitigation: {
      negativity_bias_note:
        'Excluded supply, lateness, InstaHelp, refund, app-hang, and pricing complaints so loud operational noise does not mask customer-side retention levers.',
      silent_churn_note:
        'Separated generic 5-star praise from actionable customer-side signals where users lapse within 90 days due to memory, upkeep, category, or off-platform habit gaps.',
      out_of_scope_breakdown: Array.from(outBreakdownMap.entries()).map(([reason, count]) => ({
        reason,
        count,
      })),
    },
    opportunities,
    classifications,
  };
}

export function runDeterministicAnalysis(
  items: FeedbackInput[],
  transport: AnalysisResponse['transport'] = 'api'
): AnalysisResponse {
  const classified = items.map((item, idx) => classifySingleItemDeterministic(item, idx));
  return aggregateAnalysis(classified, 'deterministic-fallback', transport);
}
