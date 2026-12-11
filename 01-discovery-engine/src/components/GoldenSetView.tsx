import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, Copy, Play, Webhook, XCircle } from 'lucide-react';
import goldenSetData from '../data/golden_set_20.json';
import { runAnalysisRequest } from '../engine/clientApi';
import type { AnalysisResponse, GoldenSetItem, ThemeLabel } from '../engine/types';

type EvaluatorBackend = 'builtin' | 'n8n';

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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);

  const runGoldenEvaluation = useCallback(
    async (mode: EvaluatorBackend, webhookUrl: string) => {
      setIsRunning(true);
      setErrorMsg(null);
      try {
        if (mode === 'n8n' && !webhookUrl.trim()) {
          setErrorMsg(
            'Enter a live N8N_WEBHOOK_URL below or switch to the Built-in Classifier (/api/analyze).'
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

  const handleCopyMarkdown = async () => {
    if (auditRows.length === 0) return;

    const headerLines = [
      `### UC Repeat Discovery Engine — Golden Set Evaluation (${exactMatches} / ${totalCount} = ${agreementPct}%)`,
      `- **Engine Mode:** ${analysis?.engine_mode ?? 'deterministic-fallback'} (${analysis?.transport ?? 'api'})`,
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
        <div className="rounded border border-hairline bg-ivory p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
            <div>
              <h2 className="font-serif text-2xl font-medium text-slateink">
                Golden Set Audit (20 Ground-Truth Items)
              </h2>
              <p className="mt-0.5 text-xs text-slateink/75">
                Evaluates <code className="font-mono text-[11px]">shared-research/golden_set_20.json</code>{' '}
                across Play Store, App Store, Reddit, YouTube, and Trustpilot through the exact
                same classifier used in <code className="font-mono text-[11px]">POST /api/analyze</code>.
              </p>
            </div>
          </div>

          {/* Target Backend Toggle */}
          <div className="mt-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBackendMode('builtin');
                  void runGoldenEvaluation('builtin', '');
                }}
                className={`rounded border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  backendMode === 'builtin'
                    ? 'border-glacier bg-glacier text-ivory'
                    : 'border-hairline bg-alabaster text-slateink hover:bg-limestone'
                }`}
              >
                Built-in Classifier (/api/analyze)
              </button>

              <button
                type="button"
                onClick={() => setBackendMode('n8n')}
                className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  backendMode === 'n8n'
                    ? 'border-glacier bg-glacier text-ivory'
                    : 'border-hairline bg-alabaster text-slateink hover:bg-limestone'
                }`}
              >
                <Webhook className="h-3.5 w-3.5" />
                Live n8n Webhook (N8N_WEBHOOK_URL)
              </button>
            </div>

            {backendMode === 'n8n' && (
              <div className="flex flex-col gap-2 rounded border border-hairline bg-alabaster p-3 sm:flex-row sm:items-center">
                <input
                  type="url"
                  value={n8nUrl}
                  onChange={(e) => setN8nUrl(e.target.value)}
                  placeholder="https://your-n8n-instance.app.n8n.cloud/webhook/homelog-discovery-analyze"
                  className="flex-1 rounded border border-hairline bg-ivory px-3 py-1.5 font-mono text-xs text-slateink placeholder:text-slateink/40 focus:border-glacier focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => void runGoldenEvaluation('n8n', n8nUrl)}
                  className="inline-flex items-center justify-center gap-1.5 rounded bg-glacier px-3.5 py-1.5 text-xs font-semibold text-ivory hover:opacity-95 disabled:opacity-60"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Evaluate n8n</span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={isRunning}
                onClick={() => void runGoldenEvaluation(backendMode, n8nUrl)}
                className="inline-flex items-center gap-2 rounded bg-glacier px-4 py-2 text-xs font-semibold text-ivory hover:opacity-95 disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{isRunning ? 'Evaluating 20 Items...' : 'Re-run Golden Set Audit'}</span>
              </button>

              <button
                type="button"
                disabled={auditRows.length === 0}
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-2 rounded border border-hairline bg-alabaster px-4 py-2 text-xs font-semibold text-slateink hover:bg-limestone disabled:opacity-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-glacier" />
                    <span className="text-glacier">Copied Markdown Table!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Markdown Table</span>
                  </>
                )}
              </button>

              {analysis && (
                <span className="rounded border border-hairline bg-alabaster px-2.5 py-1 font-mono text-[11px] text-slateink/75">
                  Engine: {analysis.engine_mode}
                </span>
              )}
            </div>

            {errorMsg && (
              <div className="rounded border border-terracotta bg-terracotta/10 px-3 py-2 text-xs text-terracotta">
                {errorMsg}
              </div>
            )}
          </div>
        </div>

        {/* Agreement Score Card */}
        <div className="flex flex-col justify-between rounded border border-glacier bg-glacier p-5 text-ivory lg:col-span-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ivory/75">
              Exact Label Agreement Score
            </div>
            <div className="mt-2 font-mono text-4xl font-semibold tabular-nums">
              {exactMatches} / {totalCount} = {agreementPct}%
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ivory/85">
              Measures exact 5-class agreement between human APM ground-truth labels and the
              engine prediction across all 20 benchmark items.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-ivory/20 pt-3 font-mono text-xs">
            <div>
              <div className="text-[10px] uppercase text-ivory/70">Scope Gate Match</div>
              <div className="mt-0.5 text-base font-semibold tabular-nums">
                {scopeMatches} / {totalCount}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-ivory/70">Mismatches</div>
              <div className="mt-0.5 text-base font-semibold tabular-nums">
                {totalCount - exactMatches}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Side-by-Side Audit Table */}
      <section className="rounded border border-hairline bg-ivory">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-5 py-4">
          <h3 className="font-serif text-xl font-medium text-slateink">
            Side-by-Side AI Evidence Log Audit Table
          </h3>
          <span className="font-mono text-[11px] text-slateink/70">
            Ready to paste into public Google Doc Evidence Log
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-limestone/60 font-mono text-[11px] uppercase tracking-wider text-slateink/75">
                <th className="px-4 py-3">Item # &amp; Snippet</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Human Ground Truth</th>
                <th className="px-4 py-3">Engine Prediction</th>
                <th className="px-4 py-3">Match (Yes/No)</th>
                <th className="px-4 py-3">Failure Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {auditRows.map(({ item, predictedLabel, match, failureReason, confidence }) => (
                <tr key={item.id} className="align-top hover:bg-alabaster/70">
                  <td className="max-w-md px-4 py-3.5">
                    <div className="mb-1 flex items-center gap-2 font-mono text-[11px]">
                      <span className="font-semibold text-slateink">#{item.id}</span>
                      <span className="rounded border border-hairline bg-alabaster px-1.5 py-0.5 text-slateink/70">
                        {item.category}
                      </span>
                      {item.rating !== null && (
                        <span className="text-slateink/60">{item.rating}★</span>
                      )}
                    </div>
                    <p className="leading-relaxed text-slateink/85">{item.text}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px] text-slateink/80">
                    {item.source}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-block rounded border border-hairline bg-alabaster px-2 py-0.5 font-mono text-[11px] font-medium text-slateink">
                      {item.human_label}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${
                        predictedLabel === 'OUT_OF_SCOPE_SUPPLY_OR_PRICING'
                          ? 'border-terracotta/40 bg-terracotta/10 text-terracotta'
                          : 'border-glacier/40 bg-glacier/10 text-glacier'
                      }`}
                    >
                      {predictedLabel}
                    </span>
                    <div className="mt-1 font-mono text-[10px] text-slateink/55">
                      conf: {Math.round(confidence * 100)}%
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold">
                    {match ? (
                      <span className="inline-flex items-center gap-1 text-glacier">
                        <CheckCircle2 className="h-4 w-4" />
                        Yes
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-terracotta">
                        <XCircle className="h-4 w-4" />
                        No
                      </span>
                    )}
                  </td>
                  <td className="max-w-xs px-4 py-3.5 leading-relaxed text-slateink/75">
                    {failureReason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
