import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, ChevronLeft, ChevronRight, Copy, Play, Webhook, XCircle } from 'lucide-react';
import goldenSetData from '../data/golden_set_20.json';
import { runAnalysisRequest } from '../engine/clientApi';
import type { AnalysisResponse, GoldenSetItem, ThemeLabel } from '../engine/types';

type EvaluatorBackend = 'builtin' | 'n8n';
const PAGE_SIZE = 5;

const LABEL_DISPLAY: Record<string, string> = {
  POST_SERVICE_MEMORY_GAP: 'Post-Service Memory Gap',
  PREVENTIVE_UPKEEP_BLIND_SPOT: 'Preventive Upkeep Blind Spot',
  CATEGORY_AMNESIA: 'Category Amnesia',
  LOCAL_PROVIDER_LOCK_IN: 'Local Provider Lock-In',
  OUT_OF_SCOPE_SUPPLY_OR_PRICING: 'Out of Scope',
  OUT_OF_SCOPE: 'Out of Scope',
};

function formatThemeLabel(label: string): string {
  return LABEL_DISPLAY[label] ?? label;
}

interface AuditRow {
  item: GoldenSetItem;
  predictedLabel: ThemeLabel;
  inScopePredicted: boolean;
  confidence: number;
  match: boolean;
  failureReason: string;
}

function buildFailureReason(
  item: GoldenSetItem,
  predictedLabel: ThemeLabel,
  rationale: string
): string {
  if (item.human_label === predictedLabel) {
    return '—';
  }
  if (item.in_scope_human && predictedLabel === 'OUT_OF_SCOPE_SUPPLY_OR_PRICING') {
    return `False negative (over-filtered): Supply/pricing keywords triggered Negativity Bias filter despite customer-side ${item.human_label} intent.`;
  }
  if (!item.in_scope_human && predictedLabel !== 'OUT_OF_SCOPE_SUPPLY_OR_PRICING') {
    return `False positive (missed noise): Out-of-scope ops/pricing review leaked into ${predictedLabel}.`;
  }
  return `Cross-theme confusion: Expected ${item.human_label}, predicted ${predictedLabel} (${rationale}).`;
}

export function GoldenSetView() {
  const goldenItems = useMemo(() => goldenSetData as GoldenSetItem[], []);
  const [backendMode, setBackendMode] = useState<EvaluatorBackend>('builtin');
  const [n8nUrl, setN8nUrl] = useState<string>('');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);

  const runGoldenEvaluation = useCallback(
    async (mode: EvaluatorBackend, webhookUrl: string) => {
      setIsRunning(true);
      setErrorMsg(null);
      setCurrentPage(1);
      try {
        if (mode === 'n8n' && !webhookUrl.trim()) {
          setErrorMsg(
            'Enter a live n8n Webhook URL below or switch to the Built-in Classifier.'
          );
          setIsRunning(false);
          return;
        }
        const payload = goldenItems.map((g) => ({
          id: g.id,
          source: g.source,
          category: g.category,
          rating: g.rating,
          text: g.text,
        }));
        const res = await runAnalysisRequest(payload, {
          n8nWebhookUrl: mode === 'n8n' ? webhookUrl.trim() : undefined,
          preferBuiltin: mode === 'builtin',
        });
        setAnalysis(res);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Golden set evaluation failed.');
      } finally {
        setIsRunning(false);
      }
    },
    [goldenItems]
  );

  useEffect(() => {
    void runGoldenEvaluation('builtin', '');
  }, [runGoldenEvaluation]);

  const auditRows: AuditRow[] = useMemo(() => {
    if (!analysis) return [];
    return goldenItems.map((item, idx) => {
      const pred =
        analysis.classifications.find((c) => Number(c.id) === item.id) ??
        analysis.classifications[idx];
      const predictedLabel = pred?.predicted_label ?? 'OUT_OF_SCOPE_SUPPLY_OR_PRICING';
      const inScopePredicted = pred?.in_scope_predicted ?? false;
      const match = predictedLabel === item.human_label;
      return {
        item,
        predictedLabel,
        inScopePredicted,
        confidence: pred?.confidence ?? 0,
        match,
        failureReason: buildFailureReason(item, predictedLabel, pred?.rationale ?? ''),
      };
    });
  }, [analysis, goldenItems]);

  const exactMatches = auditRows.filter((r) => r.match).length;
  const totalCount = goldenItems.length;
  const agreementPct = totalCount > 0 ? Math.round((exactMatches / totalCount) * 1000) / 10 : 0;
  const scopeMatches = auditRows.filter(
    (r) => r.inScopePredicted === r.item.in_scope_human
  ).length;

  const totalPages = Math.max(1, Math.ceil(auditRows.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return auditRows.slice(start, start + PAGE_SIZE);
  }, [auditRows, safePage]);
  const rangeStart = auditRows.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, auditRows.length);

  const handleCopyMarkdown = async () => {
    if (auditRows.length === 0) return;

    const headerLines = [
      `### UC Repeat Discovery Engine — Golden Set Evaluation (${exactMatches} / ${totalCount} = ${agreementPct}%)`,
      `- **Engine Mode:** ${analysis?.engine_mode ?? 'deterministic-fallback'}`,
      `- **Scope Gate Accuracy (In-Scope vs. Out-of-Scope):** ${scopeMatches} / ${totalCount} (${Math.round((scopeMatches / totalCount) * 100)}%)`,
      '',
      '| Item # & Snippet | Source | Human Ground Truth | Engine Prediction | Match (Yes/No) | Failure Reason |',
      '| --- | --- | --- | --- | --- | --- |',
    ];

    const bodyLines = auditRows.map((row) => {
      const snippet =
        row.item.text.length > 90
          ? `${row.item.text.slice(0, 87).replace(/\|/g, '\\|')}...`
          : row.item.text.replace(/\|/g, '\\|');
      const matchText = row.match ? 'Yes' : 'No';
      const reason = row.failureReason.replace(/\|/g, '\\|');
      return `| #${row.item.id}: ${snippet} | ${row.item.source} | \`${row.item.human_label}\` | \`${row.predictedLabel}\` | ${matchText} | ${reason} |`;
    });

    const markdown = [...headerLines, ...bodyLines].join('\n');
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setErrorMsg('Clipboard write failed — please copy from browser permissions.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Evaluator Summary & Controls */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-uchairline bg-canvas p-6 lg:col-span-8">
          <div className="border-b border-uchairline pb-4">
            <h2 className="text-lg font-bold tracking-tight text-jet">
              Golden Set Audit (20 Ground-Truth Items)
            </h2>
            <p className="mt-1 text-xs text-mutedink">
              Benchmarks 20 labeled customer feedback items across Play Store, App Store, Reddit,
              YouTube, and Trustpilot through the discovery classifier.
            </p>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBackendMode('builtin');
                  void runGoldenEvaluation('builtin', '');
                }}
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  backendMode === 'builtin'
                    ? 'border-ucindigo bg-ucindigo text-[#FFFFFF]'
                    : 'border-uchairline bg-surface text-jet hover:bg-canvas'
                }`}
              >
                Built-in Classifier
              </button>

              <button
                type="button"
                onClick={() => setBackendMode('n8n')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  backendMode === 'n8n'
                    ? 'border-ucindigo bg-ucindigo text-[#FFFFFF]'
                    : 'border-uchairline bg-surface text-jet hover:bg-canvas'
                }`}
              >
                <Webhook className="h-3.5 w-3.5" />
                Webhook Mode
              </button>
            </div>

            {backendMode === 'n8n' && (
              <div className="flex flex-col gap-2 rounded-xl border border-uchairline bg-surface p-3 sm:flex-row sm:items-center">
                <input
                  type="url"
                  value={n8nUrl}
                  onChange={(e) => setN8nUrl(e.target.value)}
                  placeholder="https://your-n8n-instance.app.n8n.cloud/webhook/homelog-discovery-analyze"
                  className="flex-1 rounded-lg border border-uchairline bg-canvas px-3 py-2 font-mono text-xs text-jet placeholder:text-mutedink/50 focus:border-ucindigo focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => void runGoldenEvaluation('n8n', n8nUrl)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-jet px-4 py-2 text-xs font-semibold text-canvas hover:opacity-90 disabled:opacity-60"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Evaluate</span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={isRunning}
                onClick={() => void runGoldenEvaluation(backendMode, n8nUrl)}
                className="inline-flex items-center gap-2 rounded-full bg-jet px-5 py-2.5 text-xs font-semibold text-canvas hover:opacity-90 disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{isRunning ? 'Evaluating 20 Items...' : 'Re-run Golden Set Audit'}</span>
              </button>

              <button
                type="button"
                disabled={auditRows.length === 0}
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-2 rounded-full bg-jet px-5 py-2.5 text-xs font-semibold text-canvas hover:opacity-90 disabled:opacity-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emeraldmatch" />
                    <span>Copied Markdown Table</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Markdown Table</span>
                  </>
                )}
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-lg border border-alertcoral bg-alertcoral/10 px-3.5 py-2.5 text-xs text-alertcoral">
                {errorMsg}
              </div>
            )}
          </div>
        </div>

        {/* Agreement Score Card */}
        <div className="flex flex-col justify-between rounded-xl border border-uchairline bg-[#0F0F0F] p-6 text-[#FFFFFF] dark:border-ucindigo dark:bg-surface lg:col-span-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#FFFFFF]/70">
              Exact Label Agreement
            </div>
            <div className="mt-2 font-mono text-3xl font-semibold tabular-nums">
              {exactMatches} / {totalCount} = {agreementPct}%
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#FFFFFF]/80">
              Boundary agreement between human ground truth and deterministic classifier across 20
              hand-labelled reviews.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/15 pt-3 font-mono text-xs tabular-nums">
            <div>
              <div className="text-[10px] uppercase text-[#FFFFFF]/65">Scope Gate</div>
              <div className="mt-0.5 text-base font-semibold text-[#4ADE80]">
                {scopeMatches} / {totalCount}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-[#FFFFFF]/65">Mismatches</div>
              <div className="mt-0.5 text-base font-semibold">
                {totalCount - exactMatches}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Side-by-Side Audit Table */}
      <section className="rounded-xl border border-uchairline bg-canvas">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-uchairline p-6">
          <h3 className="text-base font-bold tracking-tight text-jet">
            Human vs. Engine Benchmark Table
          </h3>
          <span className="font-mono text-[11px] text-mutedink tabular-nums">
            {totalCount} ground-truth items
          </span>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full table-fixed border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-uchairline bg-surface text-[11px] font-semibold uppercase tracking-wider text-mutedink">
                <th className="w-[36%] px-4 py-3">Item # &amp; Snippet</th>
                <th className="w-[13%] whitespace-nowrap px-4 py-3">Source</th>
                <th className="w-[15%] px-4 py-3">Human Ground Truth</th>
                <th className="w-[22%] px-4 py-3">Engine Prediction</th>
                <th className="w-[7%] px-2 py-3 text-center">Match</th>
                <th className="w-[7%] px-2 py-3 text-center">Failure Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-uchairline">
              {paginatedRows.map(({ item, predictedLabel, match, failureReason, confidence }) => (
                <tr key={item.id} className="align-top hover:bg-surface/60">
                  <td className="px-4 py-4">
                    <div className="mb-1 flex items-center gap-2 font-mono text-[11px]">
                      <span className="font-semibold text-jet">#{item.id}</span>
                      <span className="rounded-full border border-uchairline bg-surface px-2 py-0.5 text-mutedink">
                        {item.category}
                      </span>
                      {item.rating !== null && (
                        <span className="tabular-nums text-mutedink">{item.rating}★</span>
                      )}
                    </div>
                    <p className="line-clamp-4 leading-relaxed text-jet/85">{item.text}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-mono text-[11px] text-mutedink">
                    {item.source}
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-block rounded-full border border-uchairline bg-surface px-2.5 py-0.5 text-[11px] font-medium text-jet">
                      {formatThemeLabel(item.human_label)}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        predictedLabel === 'OUT_OF_SCOPE_SUPPLY_OR_PRICING'
                          ? 'border-alertcoral/35 bg-alertcoral/10 text-alertcoral'
                          : 'border-ucindigo/30 bg-ucindigo/10 text-ucindigo'
                      }`}
                    >
                      <span>{formatThemeLabel(predictedLabel)}</span>
                      <span className="font-mono text-[10px] tabular-nums opacity-80">
                        {Math.round(confidence * 100)}%
                      </span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-2 py-4 text-center font-mono text-xs font-semibold">
                    {match ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#ECFDF5] px-2.5 py-0.5 text-emeraldmatch dark:border-[#16A34A] dark:bg-[#052E16]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Yes
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-alertcoral/30 bg-alertcoral/10 px-2.5 py-0.5 text-alertcoral">
                        <XCircle className="h-3.5 w-3.5" />
                        No
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-4 text-center leading-relaxed text-mutedink">
                    {failureReason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="divide-y divide-uchairline md:hidden">
          {paginatedRows.map(({ item, predictedLabel, match, failureReason, confidence }) => (
            <div key={item.id} className="space-y-2.5 p-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-bold text-jet">
                  #{item.id} · {item.source}
                </span>
                {match ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emeraldmatch dark:border-[#16A34A] dark:bg-[#052E16]">
                    <CheckCircle2 className="h-3 w-3" />
                    Match
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-alertcoral/30 bg-alertcoral/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-alertcoral">
                    <XCircle className="h-3 w-3" />
                    Mismatch
                  </span>
                )}
              </div>
              <p className="leading-relaxed text-jet/85">{item.text}</p>
              <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                <span className="rounded-full border border-uchairline bg-surface px-2 py-0.5 text-jet">
                  Human: {item.human_label}
                </span>
                <span className="rounded-full border border-ucindigo/30 bg-ucindigo/10 px-2 py-0.5 text-ucindigo">
                  Engine: {predictedLabel} ({Math.round(confidence * 100)}%)
                </span>
              </div>
              {failureReason !== '—' && (
                <p className="text-[11px] text-alertcoral">{failureReason}</p>
              )}
            </div>
          ))}
        </div>

        {/* 5-Item Pagination Bar */}
        <div className="flex flex-col gap-3 border-t border-uchairline bg-surface px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="font-mono text-[11px] text-mutedink tabular-nums">
            Showing {rangeStart}–{rangeEnd} of {auditRows.length} items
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
    </div>
  );
}
