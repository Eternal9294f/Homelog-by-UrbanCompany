import type { InScopeLabel, OpportunityRow } from './types';

export interface ThemeMeta {
  theme_name: string;
  short_label: string;
  external_workaround: string;
  root_cause_hypothesis: string;
  controllability: string;
  recommended_target_segment: string;
}

export const THEME_METADATA: Record<InScopeLabel, ThemeMeta> = {
  POST_SERVICE_MEMORY_GAP: {
    theme_name: 'Post-Service Memory Gap',
    short_label: 'Memory Gap',
    external_workaround:
      'Self-WhatsApp messages, saved UPI payment screenshots, paper warranty slips, Apple/Google Notes',
    root_cause_hypothesis:
      'Order history shows generic SKU titles without appliance specs, parts/chemicals applied, or technician visit notes—breaking repeat context.',
    controllability: 'High — Customer-side HomeLog asset & visit memory card',
    recommended_target_segment:
      'Satisfied 1st-time AC, Appliance & Salon customers (Days 30–90 post-visit)',
  },
  PREVENTIVE_UPKEEP_BLIND_SPOT: {
    theme_name: 'Preventive Upkeep Blind Spot',
    short_label: 'Upkeep Blind Spot',
    external_workaround:
      'Waiting until breakdown (warm AC air, high RO TDS, tripped geyser) or manual calendar guesswork',
    root_cause_hypothesis:
      'No post-service maintenance interval tracking exists; satisfied one-off customers lack visibility into upcoming filter, coil, or descaling cycles.',
    controllability: 'High — Automated asset-level cadence & seasonal upkeep prompts',
    recommended_target_segment:
      'Households with recurring home assets (AC, RO purifier, geyser, kitchen chimney)',
  },
  CATEGORY_AMNESIA: {
    theme_name: 'Cross-Category Amnesia',
    short_label: 'Category Amnesia',
    external_workaround:
      'Google Maps searches, single-vertical local apps, or asking society RWA/apartment groups',
    root_cause_hypothesis:
      'Strong mental anchoring to the entry category (e.g. Salon or Deep Cleaning) prevents UC from entering consideration when a different room need arises.',
    controllability: 'Medium-High — Room-by-room HomeLog checklist linking adjacent verticals',
    recommended_target_segment:
      'Single-category loyalists (Salon-only or Cleaning-only 1st/2nd-time bookers)',
  },
  LOCAL_PROVIDER_LOCK_IN: {
    theme_name: 'Off-Platform Local Provider Lock-In',
    short_label: 'Local Lock-In',
    external_workaround:
      'Saving technician phone numbers in contacts, direct WhatsApp/cash bookings, apartment MyGate lists',
    root_cause_hypothesis:
      'Customers want continuity with a trusted pro who already knows their home setup, so they capture phone numbers offline to avoid re-explaining context.',
    controllability: 'Medium — Persistent home-context log + 1-tap contextual rebook loop',
    recommended_target_segment:
      'Repeat-potential urban households (Plumbing, Carpentry, Salon, Sofa Cleaning)',
  },
};

export function buildOpportunityTable(
  counts: Record<InScopeLabel, number>,
  sourcesByTheme: Record<InScopeLabel, Set<string>>,
  totalInScope: number
): OpportunityRow[] {
  const keys: InScopeLabel[] = [
    'POST_SERVICE_MEMORY_GAP',
    'PREVENTIVE_UPKEEP_BLIND_SPOT',
    'CATEGORY_AMNESIA',
    'LOCAL_PROVIDER_LOCK_IN',
  ];

  const sorted = keys
    .map((key) => ({
      key,
      count: counts[key] ?? 0,
      sources: Array.from(sourcesByTheme[key] ?? []),
    }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count);

  return sorted.map((entry, idx) => {
    const meta = THEME_METADATA[entry.key];
    const sharePct =
      totalInScope > 0 ? Math.round((entry.count / totalInScope) * 1000) / 10 : 0;
    return {
      rank: idx + 1,
      theme_key: entry.key,
      theme_name: meta.theme_name,
      mention_count: entry.count,
      share_pct: sharePct,
      external_workaround: meta.external_workaround,
      root_cause_hypothesis: meta.root_cause_hypothesis,
      controllability: meta.controllability,
      recommended_target_segment: meta.recommended_target_segment,
      sample_sources: entry.sources,
    };
  });
}
