import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Database,
  Download,
  Filter,
  MessageSquareQuote,
  Play,
  RotateCcw,
  ShieldAlert,
  Snowflake,
  Sparkles,
} from 'lucide-react';
import ingestionStats from '../data/ingestion_stats.json';
import primaryResearch from '../data/primary_research_summary.json';
import publicCorpus from '../data/public_feedback_corpus.json';
import { SAMPLE_MULTI_SOURCE_REVIEWS } from '../data/sample_reviews';
import { runAnalysisRequest } from '../engine/clientApi';
import { parseFeedbackInput } from '../engine/inputParser';
import type { AnalysisResponse, FeedbackInput } from '../engine/types';
import { SnowRidgeCap, type ThemeMode } from './WinterSnowOverlay';

interface DiscoveryDashboardProps {
  showSnow: boolean;
  theme: ThemeMode;
}

type DatasetPreset = 'corpus-200' | 'sample-15' | 'custom';
type EvidenceFilter =
  | 'all'
  | 'SILENT_CHURN_ISOLATED'
  | 'NEGATIVITY_BIAS_FILTERED'
  | 'GENERIC_PRAISE_BASELINE';

const PAGE_SIZE = 5;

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

export function DiscoveryDashboard({ showSnow, theme }: DiscoveryDashboardProps) {
  const corpusItems = useMemo(() => publicCorpus as FeedbackInput[], []);

  const [preset, setPreset] = useState<DatasetPreset>('corpus-200');
  const [pasteText, setPasteText] = useState<string>('');
  const [showPasteEditor, setShowPasteEditor] = useState<boolean>(false);
  const [evidenceFilter, setEvidenceFilter] = useState<EvidenceFilter>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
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
    setCurrentPage(1);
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
    setCurrentPage(1);
    void executeAnalysis(corpusItems);
  };

  const handleLoadSample15 = () => {
    setPreset('sample-15');
    setPasteText(JSON.stringify(SAMPLE_MULTI_SOURCE_REVIEWS, null, 2));
    setShowPasteEditor(true);
    setEvidenceFilter('all');
    setCurrentPage(1);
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

  const handleFilterChange = (nextFilter: EvidenceFilter) => {
    setEvidenceFilter(nextFilter);
    setCurrentPage(1);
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

  const filteredAll = useMemo(() => {
    if (!result) return [];
    return evidenceFilter === 'all'
      ? result.classifications
      : result.classifications.filter((c) => c.filter_stage === evidenceFilter);
  }, [result, evidenceFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAll.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAll.slice(start, start + PAGE_SIZE);
  }, [filteredAll, safePage]);

  const rangeStart = filteredAll.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredAll.length);

  return (
    <div className="space-y-6">
      {/* Symmetrical 4-Card KPI Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-uchairline bg-canvas p-6">
          <div className="text-xs font-semibold text-mutedink">Paid UC Users</div>
          <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-jet">
            {primaryResearch.survey.paid_uc_users_pct}%
          </div>
          <div className="mt-1 text-xs text-mutedink tabular-nums">
            {primaryResearch.survey.paid_uc_users_count} of {primaryResearch.survey.sample_size}{' '}
            surveyed
          </div>
        </div>

        <div className="rounded-xl border border-uchairline bg-canvas p-6">
          <div className="text-xs font-semibold text-mutedink">Repeat &le;90D</div>
          <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-emeraldmatch">
            {primaryResearch.survey.ninety_day_repeat_breakdown.repeated_within_90_days_pct}%
          </div>
          <div className="mt-1 text-xs text-mutedink tabular-nums">
            {primaryResearch.survey.ninety_day_repeat_breakdown.repeated_within_90_days_count}{' '}
            retained within 90d
          </div>
        </div>

        <div className="rounded-xl border border-uchairline bg-canvas p-6">
          <div className="text-xs font-semibold text-mutedink">Silent Churn</div>
          <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-alertcoral">
            {primaryResearch.survey.ninety_day_repeat_breakdown.did_not_repeat_within_90_days_pct}%
          </div>
          <div className="mt-1 text-xs text-mutedink tabular-nums">
            {primaryResearch.survey.ninety_day_repeat_breakdown.did_not_repeat_within_90_days_count}{' '}
            satisfied, lapsed
          </div>
        </div>

        <div className="rounded-xl border border-uchairline bg-canvas p-6">
          <div className="text-xs font-semibold text-mutedink">High-Signal Reviews</div>
          <div className="mt-2 font-mono text-3xl font-semibold tabular-nums text-ucindigo">
            {ingestionStats.filtering_funnel.top_corpus_saved}
          </div>
          <div className="mt-1 text-xs text-mutedink tabular-nums">
            From {ingestionStats.raw_counts.total_raw_ingested.toLocaleString()} public reviews
          </div>
        </div>
      </section>

      {/* Subtle Seasonal Context Callout */}
      <section className="flex items-start gap-3 rounded-xl border border-uchairline bg-surface p-6">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-uchairline bg-canvas text-ucindigo">
          <Snowflake className="h-4 w-4" strokeWidth={1.5} />
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-ucindigo">
            Winter &amp; Festive Hosting · Category Blind Spot
          </div>
          <p className="mt-1 text-xs leading-relaxed text-jet/85">
            During Diwali and year-end hosting, households often forget past UC bookings and search
            locally for urgent appliance or home repairs instead.
          </p>
        </div>
      </section>

      {/* Row 1: Customer Research + Ingestion Funnel */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        <div className="rounded-xl border border-uchairline bg-canvas p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-uchairline pb-4">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-ucindigo" />
              <h2 className="text-base font-bold tracking-tight text-jet">
                Customer Research &amp; Follow-Up Interviews
              </h2>
            </div>
            <span className="rounded-full border border-[#BBF7D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-emeraldmatch dark:border-[#16A34A] dark:bg-[#052E16]">
              Post-Service Memory Gap
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-mutedink">
            <span className="font-semibold text-jet">Top Categories:</span>
            {primaryResearch.survey.top_categories.map((cat) => (
              <span
                key={cat.category}
                className="rounded-full border border-uchairline bg-surface px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-jet"
              >
                {cat.category}: {cat.share_pct}%
              </span>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {primaryResearch.round2_whatsapp_interviews.map((interview, idx, arr) => {
              const isOddLast = arr.length % 2 === 1 && idx === arr.length - 1;
              return (
                <div
                  key={interview.participant_id}
                  className={`rounded-xl border border-uchairline bg-surface p-4 ${
                    isOddLast ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold leading-snug text-ucindigo">
                      {interview.participant_id} · {interview.entry_category}
                    </span>
                    <span className="shrink-0 rounded border border-uchairline bg-canvas px-1.5 py-0.5 text-[10px] font-medium text-mutedink">
                      Interview
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-bold text-jet">{interview.key_theme}</div>
                  <p className="mt-1 text-xs leading-relaxed text-mutedink">
                    &ldquo;{interview.quote}&rdquo;
                  </p>
                  <div className="mt-1.5 text-[11px] font-medium text-alertcoral">
                    Workaround: {interview.workaround}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-4 rounded-xl border border-uchairline bg-surface px-4 py-3 text-xs leading-relaxed text-jet/85">
            <MessageSquareQuote className="mr-1.5 inline h-3.5 w-3.5 text-ucindigo" />
            {primaryResearch.triangulation_conclusion}
          </p>

          {/* Defensible Target Segment Card */}
          <div className="mt-3 rounded-xl border border-ucindigo/25 bg-ucindigo/5 px-4 py-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ucindigo">
              Selected Target Segment
            </div>
            <p className="mt-1 text-xs leading-relaxed text-jet/90">
              Satisfied first-time Tier-1 Metro core-service users (AC &amp; Appliance Repair 35%,
              Plumbing &amp; Electrical 18%, Home Cleaning 23%) who rate UC 4–5★ yet lapse
              silently within 90 days due to missing post-visit memory and upkeep cadence.
            </p>
          </div>
        </div>

        {/* Public Corpus Review Filtering Funnel */}
        <div className="flex flex-col rounded-xl border border-uchairline bg-surface p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-uchairline pb-4">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-ucindigo" />
              <h2 className="text-base font-bold tracking-tight text-jet">
                Review Filtering Funnel
              </h2>
            </div>
            <span className="shrink-0 rounded-full border border-uchairline bg-canvas px-2.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-mutedink">
              2,500 &rarr; 200
            </span>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-mutedink">
            Started with 2,500 public Play Store and forum reviews. Removed short one-liners, 1–2★
            complaints, and refund or delay tickets to isolate 200 repeat-booking insights.
          </p>

          <div className="mt-4 space-y-2.5">
            <div className="flex items-center justify-between rounded-lg border border-uchairline bg-canvas px-3.5 py-2.5">
              <span className="text-xs font-medium text-jet">1. Public Reviews Collected</span>
              <span className="font-mono text-sm font-semibold tabular-nums text-jet">
                {ingestionStats.raw_counts.total_raw_ingested.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-uchairline bg-canvas px-3.5 py-2.5">
              <span className="text-xs text-mutedink">2. Short One-Liners Removed</span>
              <span className="font-mono text-sm font-medium tabular-nums text-mutedink">
                &minus;{ingestionStats.filtering_funnel.short_fluff_1_to_3_words_removed.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-uchairline bg-canvas px-3.5 py-2.5">
              <span className="text-xs text-alertcoral">
                3. Ops &amp; Pricing Complaints Excluded
              </span>
              <span className="font-mono text-sm font-medium tabular-nums text-alertcoral">
                &minus;{ingestionStats.filtering_funnel.negativity_bias_1_2_star_and_ops_removed.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-uchairline bg-canvas px-3.5 py-2.5">
              <span className="text-xs text-mutedink">4. Deduplicated Pool</span>
              <span className="font-mono text-sm font-medium tabular-nums text-jet">
                {ingestionStats.filtering_funnel.pre_filtered_candidate_pool.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-jet bg-jet px-3.5 py-3 text-canvas">
              <span className="text-xs font-semibold">5. Active Discovery Corpus</span>
              <span className="font-mono text-sm font-semibold tabular-nums">
                {ingestionStats.filtering_funnel.top_corpus_saved} items
              </span>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-uchairline bg-canvas px-3.5 py-2.5 text-[11px] leading-relaxed text-mutedink">
            {ingestionStats.reddit_status_note}
          </div>

          {/* Corpus Category Breakdown */}
          <div className="mt-4 border-t border-uchairline pt-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-mutedink">
              Saved 200-Item Corpus by Category
            </div>
            <div className="mt-2.5 space-y-2">
              {Object.entries(ingestionStats.saved_corpus_breakdown.by_category).map(
                ([cat, count]) => (
                  <div key={cat} className="flex items-center justify-between text-xs">
                    <span className="text-jet/85">{cat}</span>
                    <span className="font-mono font-semibold tabular-nums text-jet">{count}</span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: Live Runner & Paste Input */}
      <section className="relative rounded-xl border border-uchairline bg-canvas p-6">
        <SnowRidgeCap showSnow={showSnow} theme={theme} />
        <div className="flex flex-col gap-3 border-b border-uchairline pb-4">
          <div>
            <h2 className="text-base font-bold tracking-tight text-jet">Discovery Analyzer</h2>
            <p className="mt-0.5 text-xs text-mutedink">
              Pre-loaded with {corpusItems.length} public reviews. Switch samples or paste text /
              JSON to test live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadCorpus}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                preset === 'corpus-200' && !showPasteEditor
                  ? 'border-ucindigo bg-ucindigo text-[#FFFFFF]'
                  : 'border-uchairline bg-surface text-jet hover:bg-canvas'
              }`}
            >
              200-Item Corpus
            </button>
            <button
              type="button"
              onClick={handleLoadSample15}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                preset === 'sample-15'
                  ? 'border-ucindigo bg-ucindigo text-[#FFFFFF]'
                  : 'border-uchairline bg-surface text-jet hover:bg-canvas'
              }`}
            >
              15-Item Multi-Source
            </button>
            <button
              type="button"
              onClick={handleOpenCustomPaste}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                preset === 'custom'
                  ? 'border-ucindigo bg-ucindigo text-[#FFFFFF]'
                  : 'border-uchairline bg-surface text-jet hover:bg-canvas'
              }`}
            >
              Paste Review Text / JSON
            </button>
          </div>
        </div>

        {showPasteEditor && (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="live-review-paste"
                className="text-xs font-semibold text-mutedink"
              >
                Reviewer Input (JSON array or newline-separated reviews)
              </label>
              <button
                type="button"
                onClick={() => setPasteText('')}
                className="inline-flex items-center gap-1 text-xs font-medium text-mutedink hover:text-alertcoral"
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
              className="w-full rounded-xl border border-uchairline bg-surface p-3.5 font-mono text-xs leading-relaxed text-jet placeholder:text-mutedink/50 focus:border-ucindigo focus:outline-none"
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={isRunning}
              onClick={handleRunClick}
              className="inline-flex items-center gap-2 rounded-full bg-jet px-5 py-2.5 text-xs font-semibold text-canvas transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{isRunning ? 'Running Analysis...' : 'Run Discovery Analysis'}</span>
            </button>

            <button
              type="button"
              disabled={!result}
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-2 rounded-full border border-uchairline bg-surface px-4 py-2.5 text-xs font-semibold text-jet hover:bg-canvas disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-3 rounded-lg border border-alertcoral bg-alertcoral/10 px-3.5 py-2.5 text-xs text-alertcoral">
            {errorMsg}
          </div>
        )}
      </section>

      {/* Row 3: Bias-Mitigation Breakdown & Summary Metrics */}
      {result && (
        <>
          <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-uchairline bg-canvas p-6">
              <div className="text-xs font-semibold text-mutedink">Analyzed Batch</div>
              <div className="mt-1.5 font-mono text-3xl font-semibold tabular-nums text-jet">
                {result.summary.total_items}
              </div>
              <div className="mt-1 text-xs text-mutedink">Public feedback items</div>
            </div>

            <div className="rounded-xl border border-uchairline bg-canvas p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-alertcoral">
                  Negativity Bias Filtered
                </span>
                <ShieldAlert className="h-4 w-4 text-alertcoral" />
              </div>
              <div className="mt-1.5 font-mono text-3xl font-semibold tabular-nums text-alertcoral">
                {result.summary.out_of_scope_filtered}{' '}
                <span className="text-base font-normal">({result.summary.out_of_scope_pct}%)</span>
              </div>
              <div className="mt-1 text-xs text-mutedink">Supply &amp; pricing excluded</div>
            </div>

            <div className="rounded-xl border border-uchairline bg-canvas p-6">
              <div className="text-xs font-semibold text-mutedink">Generic Praise</div>
              <div className="mt-1.5 font-mono text-3xl font-semibold tabular-nums text-jet">
                {result.summary.generic_praise_baseline}{' '}
                <span className="text-base font-normal">
                  ({result.summary.generic_praise_pct}%)
                </span>
              </div>
              <div className="mt-1 text-xs text-mutedink">Satisfied with no friction cue</div>
            </div>

            <div className="rounded-xl border border-uchairline bg-[#0F0F0F] p-6 text-[#FFFFFF] dark:border-ucindigo dark:bg-surface">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#FFFFFF]/80">Silent Churn Signals</span>
                <Sparkles className="h-4 w-4 text-ucindigo" />
              </div>
              <div className="mt-1.5 font-mono text-3xl font-semibold tabular-nums">
                {result.summary.in_scope_signals}{' '}
                <span className="text-base font-normal text-[#FFFFFF]/80">
                  ({result.summary.in_scope_pct}%)
                </span>
              </div>
              <div className="mt-1 text-xs text-[#FFFFFF]/80">
                Top: {result.summary.dominant_theme ?? '—'}
              </div>
            </div>
          </section>

          {/* Filtering Detail Strip */}
          <section className="rounded-xl border border-uchairline bg-surface p-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-alertcoral">
                  Out-of-Scope Noise Removed
                </div>
                <p className="mt-1 text-xs leading-relaxed text-mutedink">
                  {result.bias_mitigation.negativity_bias_note}
                </p>
                {result.bias_mitigation.out_of_scope_breakdown.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {result.bias_mitigation.out_of_scope_breakdown.map((b) => (
                      <span
                        key={b.reason}
                        className="rounded-full border border-alertcoral/30 bg-canvas px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-alertcoral"
                      >
                        {b.reason}: {b.count}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emeraldmatch">
                  Actionable Repeat Gaps
                </div>
                <p className="mt-1 text-xs leading-relaxed text-mutedink">
                  {result.bias_mitigation.silent_churn_note}
                </p>
              </div>
            </div>
          </section>

          {/* Row 4: Ranked Opportunity Table */}
          <section className="rounded-xl border border-uchairline bg-canvas">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-uchairline p-6">
              <div>
                <h2 className="text-base font-bold tracking-tight text-jet">
                  Ranked Customer-Side Opportunity Table
                </h2>
                <p className="mt-0.5 text-xs text-mutedink">
                  Top reasons customers don&apos;t rebook within 90 days (excluding pricing and
                  service supply).
                </p>
              </div>
              <span className="rounded-full border border-[#BBF7D0] bg-[#ECFDF5] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-emeraldmatch dark:border-[#16A34A] dark:bg-[#052E16]">
                n = {result.summary.in_scope_signals} signals
              </span>
            </div>

            {result.opportunities.length === 0 ? (
              <div className="p-6 text-center text-xs text-mutedink">
                No actionable customer-side churn signals detected in this batch.
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-uchairline bg-surface text-[11px] font-semibold uppercase tracking-wider text-mutedink">
                        <th className="w-48 px-4 py-3">Rank &amp; Theme</th>
                        <th className="w-28 px-4 py-3">Share</th>
                        <th className="px-4 py-3">Customer Workaround &amp; Root Cause</th>
                        <th className="w-44 px-4 py-3">Controllability</th>
                        <th className="w-48 px-4 py-3">Target Segment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-uchairline">
                      {result.opportunities.map((row) => (
                        <tr key={row.theme_key} className="align-top hover:bg-surface/60">
                          <td className="px-4 py-4">
                            <span className="font-mono text-xs font-bold tabular-nums text-ucindigo">
                              #{row.rank}
                            </span>
                            <div className="mt-0.5 font-bold text-jet">{row.theme_name}</div>
                            <div className="mt-0.5 font-mono text-[10px] text-mutedink">
                              {row.theme_key}
                            </div>
                          </td>
                          <td className="px-4 py-4 font-mono tabular-nums">
                            <div className="font-semibold text-jet">
                              {row.mention_count}{' '}
                              <span className="text-ucindigo">({row.share_pct}%)</span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-20 overflow-hidden rounded-full bg-surface">
                              <div
                                className="h-full bg-ucindigo"
                                style={{ width: `${Math.min(100, row.share_pct)}%` }}
                              />
                            </div>
                          </td>
                          <td className="space-y-1.5 px-4 py-4 leading-relaxed text-jet/85">
                            <div>
                              <span className="font-semibold text-jet">Workaround: </span>
                              {row.external_workaround}
                            </div>
                            <div>
                              <span className="font-semibold text-jet">Root cause: </span>
                              {row.root_cause_hypothesis}
                            </div>
                          </td>
                          <td className="px-4 py-4 font-semibold leading-relaxed text-emeraldmatch">
                            {row.controllability}
                          </td>
                          <td className="px-4 py-4 leading-relaxed text-jet/80">
                            {row.recommended_target_segment}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              <div className="divide-y divide-uchairline md:hidden">
                {result.opportunities.map((row) => (
                  <div key={row.theme_key} className="space-y-2 p-5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-ucindigo">#{row.rank}</span>
                      <span className="font-mono font-semibold tabular-nums text-jet">
                        {row.mention_count} ({row.share_pct}%)
                      </span>
                    </div>
                    <div className="text-sm font-bold text-jet">{row.theme_name}</div>
                    <p className="text-jet/80">
                      <span className="font-semibold text-jet">Workaround: </span>
                      {row.external_workaround}
                    </p>
                    <p className="text-jet/80">
                      <span className="font-semibold text-jet">Root cause: </span>
                      {row.root_cause_hypothesis}
                    </p>
                    <p className="font-semibold text-emeraldmatch">{row.controllability}</p>
                  </div>
                ))}
              </div>
            </>
            )}
          </section>

          {/* Row 5: Paginated Classified Evidence Log (5 items per page) */}
          <section className="rounded-xl border border-uchairline bg-canvas">
            <div className="flex flex-col gap-3 border-b border-uchairline p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-ucindigo" />
                <h2 className="text-base font-bold tracking-tight text-jet">
                  Classified Review Log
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
                    onClick={() => handleFilterChange(key)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums transition-colors ${
                      evidenceFilter === key
                        ? 'border-ucindigo bg-ucindigo text-[#FFFFFF]'
                        : 'border-uchairline bg-surface text-mutedink hover:bg-canvas hover:text-jet'
                    }`}
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowRawJson((prev) => !prev)}
                  className="ml-1 rounded-lg border border-uchairline bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-jet hover:bg-canvas"
                >
                  {showRawJson ? 'Hide JSON' : 'Inspect JSON'}
                </button>
              </div>
            </div>

            {showRawJson && (
              <div className="border-b border-uchairline bg-surface p-4">
                <pre className="max-h-96 overflow-auto rounded-lg border border-uchairline bg-canvas p-3 font-mono text-[11px] leading-relaxed text-jet">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>
            )}

            <div className="divide-y divide-uchairline">
              {paginatedItems.length === 0 ? (
                <div className="px-6 py-6 text-center text-xs text-mutedink">
                  No reviews match the selected filter.
                </div>
              ) : (
                paginatedItems.map((item) => (
                  <div key={String(item.id)} className="px-6 py-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                        <span className="font-semibold text-jet">#{item.id}</span>
                        <span className="rounded-full border border-uchairline bg-surface px-2 py-0.5 text-mutedink">
                          {item.source}
                        </span>
                        <span className="rounded-full border border-uchairline bg-surface px-2 py-0.5 text-mutedink">
                          {item.category}
                        </span>
                        {item.rating !== null && (
                          <span className="tabular-nums text-mutedink">{item.rating}★</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-medium ${
                            item.filter_stage === 'NEGATIVITY_BIAS_FILTERED'
                              ? 'border-alertcoral/35 bg-alertcoral/10 text-alertcoral'
                              : item.filter_stage === 'SILENT_CHURN_ISOLATED'
                                ? 'border-[#BBF7D0] bg-[#ECFDF5] text-emeraldmatch dark:border-[#16A34A] dark:bg-[#052E16]'
                                : 'border-uchairline bg-surface text-mutedink'
                          }`}
                        >
                          {item.filter_stage === 'GENERIC_PRAISE_BASELINE'
                            ? 'GENERIC_PRAISE_BASELINE'
                            : item.predicted_label}
                        </span>
                        <span className="tabular-nums text-mutedink">
                          {Math.round(item.confidence * 100)}%
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 leading-relaxed text-jet">{item.text}</p>
                    <p className="mt-1 font-mono text-[11px] text-mutedink">{item.rationale}</p>
                  </div>
                ))
              )}
            </div>

            {/* 5-Item Pagination Bar */}
            <div className="flex flex-col gap-3 border-t border-uchairline bg-surface px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="font-mono text-[11px] text-mutedink tabular-nums">
                Showing {rangeStart}–{rangeEnd} of {filteredAll.length} items
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-uchairline bg-canvas px-3 py-1.5 text-xs font-semibold text-jet hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>

                <span className="px-2 font-mono text-xs font-medium text-jet tabular-nums">
                  Page {safePage} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-uchairline bg-canvas px-3 py-1.5 text-xs font-semibold text-jet hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
