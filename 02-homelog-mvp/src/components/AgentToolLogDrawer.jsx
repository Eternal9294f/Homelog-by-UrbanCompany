import React, { useState } from 'react';
import { ShieldCheck, ChevronDown, ChevronUp, Download } from 'lucide-react';

export default function AgentToolLogDrawer({
  sessionRuns,
  latestResult,
  onExportCsv,
}) {
  const [isOpen, setIsOpen] = useState(false);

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
      className="uc-card w-full overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full flex-col items-center justify-between gap-3 bg-[#F7F7F8] px-6 py-4 text-center transition-colors hover:bg-[#F7F7F8]/80 dark:bg-[#17171A] dark:hover:bg-[#17171A]/80 sm:flex-row sm:text-left"
      >
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#6E42E5]" />
          <h2 id="tool-log-heading" className="text-sm font-bold text-[#0F0F0F] dark:text-[#FFFFFF]">
            How Timing &amp; Warranty Checks Work
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full border border-[#EBEBED] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#0F0F0F] dark:border-[#27272A] dark:bg-[#0F0F0F] dark:text-[#FFFFFF]">
            {latestAccuracy}% Accuracy
          </span>
          <span className="rounded-full border border-[#BBF7D0] bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#16A34A] dark:border-[#16A34A] dark:bg-[#052E16] dark:text-[#4ADE80]">
            {totalBlockedNudges} Blocked Nudges
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6E42E5]">
            {isOpen ? (
              <>
                Hide <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                Details <ChevronDown className="h-4 w-4" />
              </>
            )}
          </span>
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-[#EBEBED] bg-[#FFFFFF] p-6 dark:border-[#27272A] dark:bg-[#0F0F0F]">
          <div className="mb-4 flex flex-col items-center justify-between gap-2 sm:flex-row">
            <p className="text-center text-xs font-medium text-[#52525B] dark:text-[#A1A1AA] sm:text-left">
              Tool calls: read_user_service_log, check_lifecycle_interval, enforce_anti_nudge_guardrail ({totalExecutions} total).
            </p>
            <button
              type="button"
              onClick={onExportCsv}
              disabled={totalExecutions === 0}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0F0F0F] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:opacity-90 disabled:opacity-50 dark:bg-[#FFFFFF] dark:text-[#0F0F0F]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>

          {sessionRuns.length === 0 ? (
            <p className="text-center text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              No runs logged yet.
            </p>
          ) : (
            <div className="space-y-3">
              {sessionRuns.map((run, runIndex) => (
                <div
                  key={`${run.generatedAt}-${runIndex}`}
                  className="overflow-hidden rounded-xl border border-[#EBEBED] bg-[#F7F7F8] dark:border-[#27272A] dark:bg-[#17171A]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EBEBED] px-4 py-2.5 text-xs font-semibold text-[#0F0F0F] dark:border-[#27272A] dark:text-[#FFFFFF]">
                    <span>
                      Run #{sessionRuns.length - runIndex} · {run.householdContext.householdTag}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                      {run.engineMode} · {new Date(run.generatedAt).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="divide-y divide-[#EBEBED] bg-[#FFFFFF] dark:divide-[#27272A] dark:bg-[#0F0F0F]">
                    {run.toolExecutions.map((exec, idx) => (
                      <div
                        key={`${exec.tool}-${exec.target}-${idx}`}
                        className="flex flex-col gap-1 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#0F0F0F] dark:text-[#FFFFFF]">
                            {exec.tool}
                          </span>
                          <span className="text-[#52525B] dark:text-[#A1A1AA]">
                            ({exec.target})
                          </span>
                          {exec.status === 'blocked_nudge' ? (
                            <span className="rounded-full border border-[#BBF7D0] bg-[#ECFDF5] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#16A34A] dark:border-[#16A34A] dark:bg-[#052E16] dark:text-[#4ADE80]">
                              blocked_nudge
                            </span>
                          ) : exec.status === 'skipped_out_of_scope' ? (
                            <span className="rounded-full border border-[#6E42E5]/35 bg-[#F7F7F8] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#6E42E5] dark:bg-[#17171A]">
                              skipped_out_of_scope
                            </span>
                          ) : exec.status === 'approved_recall' ? (
                            <span className="rounded-full bg-[#F7F7F8] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#6E42E5] dark:bg-[#17171A]">
                              approved_recall
                            </span>
                          ) : (
                            <span className="rounded-full border border-[#EBEBED] bg-[#F7F7F8] px-2 py-0.5 font-mono text-[10px] font-medium text-[#52525B] dark:border-[#27272A] dark:bg-[#17171A] dark:text-[#A1A1AA]">
                              executed
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA] sm:max-w-xs sm:text-right">
                          {exec.detail}
                        </div>
                      </div>
                    ))}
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
