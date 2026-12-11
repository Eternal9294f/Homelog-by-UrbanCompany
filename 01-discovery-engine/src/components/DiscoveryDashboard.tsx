import { useEffect, useMemo, useState } from 'react';
import {
  ClipboardList,
  Database,
  Download,
  Filter,
  MessageSquareQuote,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import ingestionStats from '../data/ingestion_stats.json';
import primaryResearch from '../data/primary_research_summary.json';
import publicCorpus from '../data/public_feedback_corpus.json';
import { SAMPLE_MULTI_SOURCE_REVIEWS } from '../data/sample_reviews';
import { runAnalysisRequest } from '../engine/clientApi';
import { parseFeedbackInput } from '../engine/inputParser';
import type { AnalysisResponse, FeedbackInput } from '../engine/types';

type DatasetPreset = 'corpus-200' | 'sample-15' | 'custom';
type EvidenceFilter = 'all' | 'SILENT_CHURN_ISOLATED' | 'NEGATIVITY_BIAS_FILTERED' | 'GENERIC_PRAISE_BASELINE';

const DEFAULT_CUSTOM_PLACEHOLDER = `[
  {
    "source": "Reddit r/bangalore",
    "category": "AC & Appliance Repair",
    "rating": null,
    "text": "Got my split AC serviced via UC in March and it was great. In July cooling dipped and I couldn't remember if R32 gas was topped up last time—the app order card only says Split AC Service."
  },
  {
    "source": "Google Play Store",
    "category": "Home Cleaning",
    "rating": 1,
    "text": "Technician arrived 60 minutes late and support refused a refund. Fix your pricing and InstaHelp supply."
  }
]

Or paste plain lines (one review per line, or "Source | Rating | Feedback text"):
Apple App Store | 5 | Loved the RO service, wish the app reminded me when the sediment filter needs changing every 6 months.`;

export function DiscoveryDashboard() {
  const corpusItems = useMemo(() => publicCorpus as FeedbackInput[], []);

  const [preset, setPreset] = useState<DatasetPreset>('corpus-200');
  const [pasteText, setPasteText] = useState<string>('');
  const [showPasteEditor, setShowPasteEditor] = useState<boolean>(false);
  const [evidenceFilter, setEvidenceFilter] = useState<EvidenceFilter>('all');
  const [showRawJson, setShowRawJson] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  const executeAnalysis = async (items: FeedbackInput[]) => {
    if (items.length === 0) {
      setErrorMsg('Please provide at least one review line or valid JSON array to analyze.');
      return;
    }
    setErrorMsg(null);
    setIsRunning(true);
    try {
      const response = await runAnalysisRequest(items);
      setResult(response);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to run discovery analysis.');
    } finally {
      setIsRunning(false);
    }
  };

  useEffect(() => {
    void executeAnalysis(corpusItems);
  }, [corpusItems]);

  const handleLoadCorpus = () => {
    setPreset('corpus-200');
    setShowPasteEditor(false);
    setEvidenceFilter('all');
    void executeAnalysis(corpusItems);
  };

  const handleLoadSample15 = () => {
    setPreset('sample-15');
    setPasteText(JSON.stringify(SAMPLE_MULTI_SOURCE_REVIEWS, null, 2));
    setShowPasteEditor(true);
    setEvidenceFilter('all');
    void executeAnalysis(SAMPLE_MULTI_SOURCE_REVIEWS);
  };

  const handleOpenCustomPaste = () => {
    setPreset('custom');
    setShowPasteEditor(true);
    if (!pasteText.trim()) {
      setPasteText('');
    }
  };

  const handleRunClick = () => {
    if (preset === 'corpus-200' && !showPasteEditor) {
      void executeAnalysis(corpusItems);
      return;
    }
    const parsed = parseFeedbackInput(pasteText);
    void executeAnalysis(parsed);
  };

  const handleDownloadJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `uc-discovery-analysis-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const filteredClassifications = useMemo(() => {
    if (!result) return [];
    const list =
      evidenceFilter === 'all'
        ? result.classifications
        : result.classifications.filter((c) => c.filter_stage === evidenceFilter);
    return list.slice(0, 60);
  }, [result, evidenceFilter]);

  return (
    <div className="space-y-6">
      {/* Row 1: Primary Research Triangulation + Live Ingestion Funnel */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* N=17 Survey + 4 Round-2 Interviews */}
        <div className="rounded border border-hairline bg-ivory p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-glacier" />
              <h2 className="font-serif text-xl font-medium text-slateink">
                Primary Research Validation (N=17 Survey + 4 Interviews)
              </h2>
            </div>
            <span className="rounded border border-glacier/30 bg-glacier/10 px-2 py-0.5 font-mono text-[11px] font-medium text-glacier">
              POST-SERVICE MEMORY &amp; UPKEEP GAP
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded border border-hairline bg-alabaster p-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slateink/60">
                Paid UC Users
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slateink">
                {primaryResearch.survey.paid_uc_users_pct}%
              </div>
              <div className="text-[11px] text-slateink/70">
                {primaryResearch.survey.paid_uc_users_count} of {primaryResearch.survey.sample_size}{' '}
                Tally respondents
              </div>
            </div>

            <div className="rounded border border-hairline bg-alabaster p-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slateink/60">
                Repeated &le;90d
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-glacier">
                {primaryResearch.survey.ninety_day_repeat_breakdown.repeated_within_90_days_pct}%
              </div>
              <div className="text-[11px] text-slateink/70">
                {primaryResearch.survey.ninety_day_repeat_breakdown.repeated_within_90_days_count}{' '}
                retained
              </div>
            </div>

            <div className="rounded border border-hairline bg-alabaster p-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slateink/60">
                Did Not Repeat
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-terracotta">
                {primaryResearch.survey.ninety_day_repeat_breakdown.did_not_repeat_within_90_days_pct}%
              </div>
              <div className="text-[11px] text-slateink/70">
                {primaryResearch.survey.ninety_day_repeat_breakdown.did_not_repeat_within_90_days_count}{' '}
                silent churn
              </div>
            </div>

            <div className="rounded border border-hairline bg-alabaster p-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slateink/60">
                Unsure / No Recall
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-terracotta">
                {primaryResearch.survey.ninety_day_repeat_breakdown.unsure_or_no_recall_pct}%
              </div>
              <div className="text-[11px] text-slateink/70">
                {primaryResearch.survey.ninety_day_repeat_breakdown.unsure_or_no_recall_count}{' '}
                lapsed memory
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slateink/80">
            <span className="font-mono text-[11px] uppercase tracking-wider text-slateink/60">
              Top Surveyed Categories:
            </span>
            {primaryResearch.survey.top_categories.map((cat) => (
              <span
                key={cat.category}
                className="rounded border border-hairline bg-limestone/60 px-2 py-0.5 font-mono text-[11px]"
              >
                {cat.category}: {cat.share_pct}%
              </span>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {primaryResearch.round2_whatsapp_interviews.map((interview) => (
              <div
                key={interview.participant_id}
                className="rounded border border-hairline bg-alabaster p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-glacier">
                    {interview.participant_id} · {interview.entry_category}
                  </span>
                  <span className="font-mono text-[10px] text-slateink/60">
                    WhatsApp R2
                  </span>
                </div>
                <div className="mt-1 text-xs font-semibold text-slateink">
                  {interview.key_theme}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slateink/75">
                  &ldquo;{interview.quote}&rdquo;
                </p>
                <div className="mt-1.5 font-mono text-[10px] text-terracotta">
                  Workaround: {interview.workaround}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-3 rounded border border-glacier/25 bg-glacier/5 px-3 py-2 text-xs leading-relaxed text-slateink/85">
            <MessageSquareQuote className="mr-1.5 inline h-3.5 w-3.5 text-glacier" />
            {primaryResearch.triangulation_conclusion}
          </p>
        </div>

        {/* Public Corpus Ingestion Funnel */}
        <div className="flex flex-col justify-between rounded border border-hairline bg-limestone/65 p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-glacier" />
                <h2 className="font-serif text-xl font-medium text-slateink">
                  Public Review Ingestion Pipeline
                </h2>
              </div>
              <span className="font-mono text-[11px] text-slateink/70">
                com.urbanclap.urbanclap
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slateink/80">
              Pulled via <code className="rounded bg-ivory px-1 py-0.5 font-mono text-[11px]">scripts/pull_playstore_and_reddit.mjs</code>{' '}
              from public Google Play Store reviews (IN/EN) and unauthenticated Reddit search endpoints
              (never scraping logged-in UC pages).
            </p>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between rounded border border-hairline bg-ivory px-3 py-2">
                <span className="text-xs font-medium text-slateink">
                  1. Raw Public Reviews Pulled
                </span>
                <span className="font-mono text-sm font-semibold tabular-nums text-slateink">
                  {ingestionStats.raw_counts.total_raw_ingested.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between rounded border border-hairline bg-ivory px-3 py-2">
                <span className="text-xs text-slateink/80">
                  2. Short Fluff Stripped (1–3 words)
                </span>
                <span className="font-mono text-sm font-medium tabular-nums text-slateink/70">
                  &minus;{ingestionStats.filtering_funnel.short_fluff_1_to_3_words_removed.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between rounded border border-hairline bg-ivory px-3 py-2">
                <span className="text-xs text-terracotta">
                  3. Negativity Bias Removed (1–2★, refund, late, ops)
                </span>
                <span className="font-mono text-sm font-medium tabular-nums text-terracotta">
                  &minus;{ingestionStats.filtering_funnel.negativity_bias_1_2_star_and_ops_removed.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between rounded border border-hairline bg-ivory px-3 py-2">
                <span className="text-xs text-slateink/80">
                  4. Deduplicated Pre-Filtered Pool
                </span>
                <span className="font-mono text-sm font-medium tabular-nums text-slateink">
                  {ingestionStats.filtering_funnel.pre_filtered_candidate_pool.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between rounded border border-glacier bg-glacier px-3 py-2.5 text-ivory">
                <span className="text-xs font-semibold">
                  5. Saved Top Corpus (Pre-Loaded Below)
                </span>
                <span className="font-mono text-base font-semibold tabular-nums">
                  {ingestionStats.filtering_funnel.top_corpus_saved} items
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded border border-hairline bg-ivory px-3 py-2 text-[11px] leading-relaxed text-slateink/70">
            <span className="font-mono font-semibold text-slateink">Source Note:</span>{' '}
            {ingestionStats.reddit_status_note}
          </div>
        </div>
      </section>

      {/* Row 2: Live Runner & Paste Input */}
      <section className="rounded border border-hairline bg-ivory p-5">
        <div className="flex flex-col gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl font-medium text-slateink">
              Discovery Analyzer (POST /api/analyze)
            </h2>
            <p className="mt-0.5 text-xs text-slateink/75">
              Pre-loaded with the {corpusItems.length}-item corpus from{' '}
              <code className="font-mono text-[11px]">public_feedback_corpus.csv</code>. Switch to the
              multi-source sample or paste raw review text / JSON to test live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadCorpus}
              className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                preset === 'corpus-200' && !showPasteEditor
                  ? 'border-glacier bg-glacier/10 text-glacier'
                  : 'border-hairline bg-alabaster text-slateink hover:bg-limestone'
              }`}
            >
              Pre-loaded 200-Item Corpus
            </button>
            <button
              type="button"
              onClick={handleLoadSample15}
              className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                preset === 'sample-15'
                  ? 'border-glacier bg-glacier/10 text-glacier'
                  : 'border-hairline bg-alabaster text-slateink hover:bg-limestone'
              }`}
            >
              15-Item Multi-Source Sample
            </button>
            <button
              type="button"
              onClick={handleOpenCustomPaste}
              className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                preset === 'custom'
                  ? 'border-glacier bg-glacier/10 text-glacier'
                  : 'border-hairline bg-alabaster text-slateink hover:bg-limestone'
              }`}
            >
              Paste Live Review Text / JSON
            </button>
          </div>
        </div>

        {showPasteEditor && (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="live-review-paste"
                className="font-mono text-[11px] uppercase tracking-wider text-slateink/70"
              >
                Live Reviewer Input (JSON array or newline-separated reviews)
              </label>
              <button
                type="button"
                onClick={() => setPasteText('')}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-slateink/60 hover:text-terracotta"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </button>
            </div>
            <textarea
              id="live-review-paste"
              rows={7}
              value={pasteText}
              onChange={(e) => {
                setPreset('custom');
                setPasteText(e.target.value);
              }}
              placeholder={DEFAULT_CUSTOM_PLACEHOLDER}
              className="w-full rounded border border-hairline bg-alabaster p-3 font-mono text-xs leading-relaxed text-slateink placeholder:text-slateink/40 focus:border-glacier focus:outline-none"
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={isRunning}
              onClick={handleRunClick}
              className="inline-flex items-center gap-2 rounded bg-glacier px-4 py-2 text-xs font-semibold text-ivory transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{isRunning ? 'Running Analysis...' : 'Run Discovery Analysis'}</span>
            </button>

            <button
              type="button"
              disabled={!result}
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-2 rounded border border-hairline bg-alabaster px-3.5 py-2 text-xs font-semibold text-slateink hover:bg-limestone disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download JSON</span>
            </button>
          </div>

          {result && (
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slateink/70">
              <span className="rounded border border-hairline bg-alabaster px-2 py-1">
                Engine: {result.engine_mode}
              </span>
              <span className="rounded border border-hairline bg-alabaster px-2 py-1">
                Transport: {result.transport ?? 'api'}
              </span>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="mt-3 rounded border border-terracotta bg-terracotta/10 px-3 py-2 text-xs text-terracotta">
            {errorMsg}
          </div>
        )}
      </section>

      {/* Row 3: Bias-Mitigation Breakdown & Summary Metrics */}
      {result && (
        <>
          <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded border border-hairline bg-ivory p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slateink/60">
                Analyzed Batch
              </div>
              <div className="mt-1 font-mono text-3xl font-semibold tabular-nums text-slateink">
                {result.summary.total_items}
              </div>
              <div className="mt-1 text-xs text-slateink/70">
                Public feedback items processed via /api/analyze
              </div>
            </div>

            <div className="rounded border border-hairline bg-ivory p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-terracotta">
                  Negativity Bias Filtered
                </span>
                <ShieldAlert className="h-4 w-4 text-terracotta" />
              </div>
              <div className="mt-1 font-mono text-3xl font-semibold tabular-nums text-terracotta">
                {result.summary.out_of_scope_filtered}{' '}
                <span className="text-base font-normal">({result.summary.out_of_scope_pct}%)</span>
              </div>
              <div className="mt-1 text-xs text-slateink/70">
                OUT_OF_SCOPE_SUPPLY_OR_PRICING excluded
              </div>
            </div>

            <div className="rounded border border-hairline bg-ivory p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slateink/60">
                Generic Praise Baseline
              </div>
              <div className="mt-1 font-mono text-3xl font-semibold tabular-nums text-slateink">
                {result.summary.generic_praise_baseline}{' '}
                <span className="text-base font-normal">
                  ({result.summary.generic_praise_pct}%)
                </span>
              </div>
              <div className="mt-1 text-xs text-slateink/70">
                Satisfied reviews with zero churn/memory cue
              </div>
            </div>

            <div className="rounded border border-glacier bg-glacier p-4 text-ivory">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-ivory/80">
                  Silent Churn Signals
                </span>
                <Sparkles className="h-4 w-4 text-ivory" />
              </div>
              <div className="mt-1 font-mono text-3xl font-semibold tabular-nums">
                {result.summary.in_scope_signals}{' '}
                <span className="text-base font-normal text-ivory/85">
                  ({result.summary.in_scope_pct}%)
                </span>
              </div>
              <div className="mt-1 text-xs text-ivory/85">
                Top Theme: {result.summary.dominant_theme ?? '—'}
              </div>
            </div>
          </section>

          {/* Bias-Mitigation Detail Strip */}
          <section className="rounded border border-hairline bg-limestone/65 p-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-terracotta">
                  a) Negativity Bias Mitigation
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slateink/80">
                  {result.bias_mitigation.negativity_bias_note}
                </p>
                {result.bias_mitigation.out_of_scope_breakdown.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {result.bias_mitigation.out_of_scope_breakdown.map((b) => (
                      <span
                        key={b.reason}
                        className="rounded border border-terracotta/30 bg-ivory px-2 py-0.5 font-mono text-[11px] text-terracotta"
                      >
                        {b.reason}: {b.count}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-glacier">
                  b) Silent Churn Bias Isolation
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slateink/80">
                  {result.bias_mitigation.silent_churn_note}
                </p>
              </div>
            </div>
          </section>

          {/* Row 4: Ranked Opportunity Table */}
          <section className="rounded border border-hairline bg-ivory">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-5 py-4">
              <div>
                <h2 className="font-serif text-xl font-medium text-slateink">
                  Ranked Customer-Side Opportunity Table
                </h2>
                <p className="mt-0.5 text-xs text-slateink/70">
                  Customer-controllable retention levers ranked by actionable mention volume across
                  the analyzed corpus (zero discount, pricing, or pro-supply levers).
                </p>
              </div>
              <span className="font-mono text-xs text-slateink/70">
                n = {result.summary.in_scope_signals} actionable signals
              </span>
            </div>

            {result.opportunities.length === 0 ? (
              <div className="p-6 text-center text-xs text-slateink/70">
                No actionable customer-side churn signals detected in this batch (all items were
                either filtered as supply/pricing noise or generic baseline praise).
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-hairline bg-limestone/60 font-mono text-[11px] uppercase tracking-wider text-slateink/75">
                      <th className="px-4 py-3">Rank</th>
                      <th className="px-4 py-3">Theme Name</th>
                      <th className="px-4 py-3">Mentions &amp; Share</th>
                      <th className="px-4 py-3">External Workaround</th>
                      <th className="px-4 py-3">Root Cause Hypothesis</th>
                      <th className="px-4 py-3">Controllability</th>
                      <th className="px-4 py-3">Recommended Target Segment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {result.opportunities.map((row) => (
                      <tr key={row.theme_key} className="align-top hover:bg-alabaster/70">
                        <td className="px-4 py-3.5 font-mono font-semibold text-glacier">
                          #{row.rank}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slateink">{row.theme_name}</div>
                          <div className="mt-0.5 font-mono text-[10px] text-slateink/55">
                            {row.theme_key}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono tabular-nums">
                          <div className="font-semibold text-slateink">
                            {row.mention_count}{' '}
                            <span className="text-glacier">({row.share_pct}%)</span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded bg-limestone">
                            <div
                              className="h-full bg-glacier"
                              style={{ width: `${Math.min(100, row.share_pct)}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3.5 leading-relaxed text-slateink/80">
                          {row.external_workaround}
                        </td>
                        <td className="px-4 py-3.5 leading-relaxed text-slateink/80">
                          {row.root_cause_hypothesis}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-glacier">
                          {row.controllability}
                        </td>
                        <td className="px-4 py-3.5 leading-relaxed text-slateink/80">
                          {row.recommended_target_segment}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Row 5: Classified Evidence Feed + Structured JSON Toggle */}
          <section className="rounded border border-hairline bg-ivory">
            <div className="flex flex-col gap-3 border-b border-hairline px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-glacier" />
                <h2 className="font-serif text-lg font-medium text-slateink">
                  Classified Feedback Dispatch Log
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', `All (${result.classifications.length})`],
                    [
                      'SILENT_CHURN_ISOLATED',
                      `Silent Churn (${result.summary.in_scope_signals})`,
                    ],
                    [
                      'NEGATIVITY_BIAS_FILTERED',
                      `Filtered Noise (${result.summary.out_of_scope_filtered})`,
                    ],
                    [
                      'GENERIC_PRAISE_BASELINE',
                      `Baseline Praise (${result.summary.generic_praise_baseline})`,
                    ],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setEvidenceFilter(key)}
                    className={`rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                      evidenceFilter === key
                        ? 'border-glacier bg-glacier text-ivory'
                        : 'border-hairline bg-alabaster text-slateink/75 hover:bg-limestone'
                    }`}
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowRawJson((prev) => !prev)}
                  className="ml-1 rounded border border-hairline bg-limestone/70 px-2.5 py-1 font-mono text-[11px] text-slateink hover:bg-limestone"
                >
                  {showRawJson ? 'Hide JSON' : 'Inspect JSON'}
                </button>
              </div>
            </div>

            {showRawJson && (
              <div className="border-b border-hairline bg-alabaster p-4">
                <pre className="max-h-96 overflow-auto rounded border border-hairline bg-ivory p-3 font-mono text-[11px] leading-relaxed text-slateink">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>
            )}

            <div className="divide-y divide-hairline">
              {filteredClassifications.map((item) => (
                <div key={String(item.id)} className="px-5 py-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                      <span className="font-semibold text-slateink">#{item.id}</span>
                      <span className="rounded border border-hairline bg-alabaster px-1.5 py-0.5 text-slateink/75">
                        {item.source}
                      </span>
                      <span className="rounded border border-hairline bg-alabaster px-1.5 py-0.5 text-slateink/75">
                        {item.category}
                      </span>
                      {item.rating !== null && (
                        <span className="text-slateink/65">{item.rating}★</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span
                        className={`rounded border px-2 py-0.5 font-medium ${
                          item.filter_stage === 'NEGATIVITY_BIAS_FILTERED'
                            ? 'border-terracotta/40 bg-terracotta/10 text-terracotta'
                            : item.filter_stage === 'SILENT_CHURN_ISOLATED'
                              ? 'border-glacier/40 bg-glacier/10 text-glacier'
                              : 'border-hairline bg-limestone text-slateink/75'
                        }`}
                      >
                        {item.filter_stage === 'GENERIC_PRAISE_BASELINE'
                          ? 'GENERIC_PRAISE_BASELINE'
                          : item.predicted_label}
                      </span>
                      <span className="text-slateink/60 tabular-nums">
                        {Math.round(item.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 leading-relaxed text-slateink">{item.text}</p>
                  <p className="mt-1 font-mono text-[11px] text-slateink/65">{item.rationale}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
