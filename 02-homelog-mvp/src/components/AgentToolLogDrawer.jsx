import React from 'react';
import { Terminal, ChevronDown, ChevronUp, Download, ShieldAlert } from 'lucide-react';

export default function AgentToolLogDrawer({
  isOpen,
  onToggle,
  sessionRuns,
  latestResult,
  onExportCsv,
}) {
  const totalExecutions = sessionRuns.reduce(
    (sum, run) => sum + (run.toolExecutions?.length || 0),
    0
  );
  const totalBlockedNudges = sessionRuns.reduce(
    (sum, run) => sum + (run.metrics?.blockedNudgeCount || 0),
    0
  );
  const latestAccuracy = latestResult?.metrics?.toolSelectionAccuracy ?? 100;

  return (
    <section
      aria-labelledby="tool-log-heading"
      className="dispatch-card overflow-hidden"
    >
      {/* Always-visible drawer header bar */}
      <div className="flex flex-col gap-3 bg-[#EAE5DC] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-2.5 sm:items-center">
          <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4D3E] sm:mt-0" />
          <div>
            <h2 id="tool-log-heading" className="font-serif text-lg font-medium text-[#182026]">
              Agent Tool-Selection &amp; Anti-Nudge Log
            </h2>
            <p className="font-mono text-[11px] text-[#182026]/70">
              Live audit trace for check_lifecycle_interval, read_user_service_log, enforce_anti_nudge_guardrail
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-[4px] border border-[#D6CFC2] bg-[#FCFBF9] px-2.5 py-1 font-mono text-xs font-medium text-[#182026]">
            Tool Accuracy:{' '}
            <strong className="text-[#1B4D3E]">{latestAccuracy}%</strong>
          </span>
          <span className="rounded-[4px] border border-[#D6CFC2] bg-[#FCFBF9] px-2.5 py-1 font-mono text-xs font-medium text-[#182026]">
            Blocked Nudges:{' '}
            <strong className="text-[#1B4D3E]">{totalBlockedNudges}</strong>
          </span>
          <span className="rounded-[4px] border border-[#D6CFC2] bg-[#FCFBF9] px-2.5 py-1 font-mono text-xs font-medium text-[#182026]">
            Tool Calls: <strong>{totalExecutions}</strong>
          </span>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={totalExecutions === 0}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#1B4D3E] bg-[#FCFBF9] px-3 py-1.5 font-mono text-xs font-medium text-[#1B4D3E] hover:bg-[#F6F4EF] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            className="inline-flex items-center gap-1 rounded-[4px] border border-[#D6CFC2] bg-[#FCFBF9] px-3 py-1.5 font-mono text-xs font-medium text-[#182026] hover:bg-[#F6F4EF]"
          >
            {isOpen ? (
              <>
                Collapse <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Inspect Log <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible body */}
      {isOpen && (
        <div className="border-t border-[#D6CFC2] bg-[#FCFBF9] p-4 sm:p-6">
          {sessionRuns.length === 0 ? (
            <p className="font-mono text-xs text-[#182026]/70">
              No agent runs recorded yet. Select a preset or run the upkeep agent above.
            </p>
          ) : (
            <div className="space-y-4">
              {sessionRuns.map((run, runIndex) => (
                <div
                  key={`${run.generatedAt}-${runIndex}`}
                  className="rounded-[4px] border border-[#D6CFC2] bg-[#F6F4EF]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6CFC2] bg-[#EAE5DC]/60 px-3.5 py-2 font-mono text-[11px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#182026]">
                        Run #{sessionRuns.length - runIndex}
                      </span>
                      <span className="text-[#182026]/75">
                        {run.householdContext.householdTag}
                      </span>
                      <span className="rounded-[4px] border border-[#D6CFC2] bg-[#FCFBF9] px-1.5 py-0.5 text-[10px] text-[#182026]">
                        {run.engineMode}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[#182026]/75">
                      <span>Blocked: {run.metrics.blockedNudgeCount}</span>
                      <span>Accuracy: {run.metrics.toolSelectionAccuracy}%</span>
                      <span>{new Date(run.generatedAt).toLocaleTimeString()}</span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left font-mono text-xs">
                      <thead>
                        <tr className="border-b border-[#D6CFC2] text-[10px] uppercase tracking-wider text-[#182026]/65">
                          <th className="px-3.5 py-2">Tool Invoked</th>
                          <th className="px-3.5 py-2">Target</th>
                          <th className="px-3.5 py-2">Decision</th>
                          <th className="px-3.5 py-2">Execution Detail</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#D6CFC2]/70">
                        {run.toolExecutions.map((exec, idx) => (
                          <tr key={`${exec.tool}-${exec.target}-${idx}`} className="bg-[#FCFBF9]">
                            <td className="whitespace-nowrap px-3.5 py-2 font-semibold text-[#182026]">
                              {exec.tool}
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2 text-[#182026]/85">
                              {exec.target}
                            </td>
                            <td className="whitespace-nowrap px-3.5 py-2">
                              {exec.status === 'blocked_nudge' ? (
                                <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#1B4D3E] px-2 py-0.5 text-[10px] font-medium text-[#FCFBF9]">
                                  <ShieldAlert className="h-3 w-3" />
                                  blocked_nudge
                                </span>
                              ) : exec.status === 'approved_recall' ? (
                                <span className="inline-flex items-center rounded-[4px] bg-[#C85A32]/15 px-2 py-0.5 text-[10px] font-semibold text-[#C85A32]">
                                  approved_recall
                                </span>
                              ) : (
                                <span className="inline-flex items-center rounded-[4px] border border-[#D6CFC2] bg-[#F6F4EF] px-2 py-0.5 text-[10px] text-[#182026]">
                                  executed
                                </span>
                              )}
                            </td>
                            <td className="px-3.5 py-2 text-[11px] leading-snug text-[#182026]/80">
                              {exec.detail}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
