export type ThemeLabel =
  | 'POST_SERVICE_MEMORY_GAP'
  | 'CATEGORY_AMNESIA'
  | 'PREVENTIVE_UPKEEP_BLIND_SPOT'
  | 'LOCAL_PROVIDER_LOCK_IN'
  | 'OUT_OF_SCOPE_SUPPLY_OR_PRICING';

export type InScopeLabel = Exclude<ThemeLabel, 'OUT_OF_SCOPE_SUPPLY_OR_PRICING'>;

export interface FeedbackInput {
  id?: number | string;
  source?: string;
  category?: string;
  rating?: number | null;
  text: string;
}

export interface GoldenSetItem {
  id: number;
  source: string;
  category: string;
  rating: number | null;
  text: string;
  human_label: ThemeLabel;
  in_scope_human: boolean;
}

export interface ClassifiedItem {
  id: number | string;
  source: string;
  category: string;
  rating: number | null;
  text: string;
  predicted_label: ThemeLabel;
  in_scope_predicted: boolean;
  has_actionable_churn_signal: boolean;
  confidence: number;
  rationale: string;
  matched_signals: string[];
  filter_stage:
    | 'NEGATIVITY_BIAS_FILTERED'
    | 'GENERIC_PRAISE_BASELINE'
    | 'SILENT_CHURN_ISOLATED';
}

export interface OpportunityRow {
  rank: number;
  theme_key: InScopeLabel;
  theme_name: string;
  mention_count: number;
  share_pct: number;
  external_workaround: string;
  root_cause_hypothesis: string;
  controllability: string;
  recommended_target_segment: string;
  sample_sources: string[];
}

export interface AnalysisSummary {
  total_items: number;
  out_of_scope_filtered: number;
  out_of_scope_pct: number;
  generic_praise_baseline: number;
  generic_praise_pct: number;
  in_scope_signals: number;
  in_scope_pct: number;
  dominant_theme: string | null;
}

export interface AnalysisResponse {
  engine_mode: 'n8n-webhook' | 'gemini' | 'openai' | 'deterministic-fallback';
  transport?: 'api' | 'n8n-webhook' | 'local-engine';
  generated_at: string;
  summary: AnalysisSummary;
  bias_mitigation: {
    negativity_bias_note: string;
    silent_churn_note: string;
    out_of_scope_breakdown: Array<{ reason: string; count: number }>;
  };
  opportunities: OpportunityRow[];
  classifications: ClassifiedItem[];
}
