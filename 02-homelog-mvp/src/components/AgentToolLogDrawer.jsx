import React from 'react';
import { ShieldCheck, ChevronDown, ChevronUp, Download } from 'lucide-react';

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
      className="uc-card w-full overflow-hidden"
    >
      {/* Centered Subtle Accordion Header */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full flex-col items-center justify-between gap-3 bg-[#F5F5F7] px-6 py-4 text-center transition-colors hover:bg-[#F5F5F7]/80 sm:flex-row sm:text-left"
      >
        <div className="flex items-center justify-center gap-2.5 sm:justify-start">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#6E42E5]" />
          <h2 id="tool-log-heading" className="text-sm font-bold text-[#0F0F0F]">
            How HomeLog Decided • AI Guardrail Log
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full border border-[#E5E7EB] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-bold text-[#0F0F0F]">
            {latestAccuracy}% Tool Accuracy
          </span>
          <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#16A34A]">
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

      {/* Collapsible Body */}
      {isOpen && (
        <div className="border-t border-[#E5E7EB] bg-[#FFFFFF] p-6">
          <div className="mb-4 flex flex-col items-center justify-between gap-2 sm:flex-row">
            <p className="text-center text-xs font-medium text-[#0F0F0F]/70 sm:text-left">
              Auditable calls to check_lifecycle_interval, read_user_service_log, and enforce_anti_nudge_guardrail ({totalExecutions} calls).
            </p>
            <button
              type="button"
              onClick={onExportCsv}
              disabled={totalExecutions === 0}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0F0F0F] px-3.5 py-2 text-xs font-bold text-[#FFFFFF] hover:opacity-90 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>

          {sessionRuns.length === 0 ? (
            <p className="text-center text-xs font-medium text-[#0F0F0F]/65">
              No runs logged yet.
            </p>
          ) : (
            <div className="space-y-4">
              {sessionRuns.map((run, runIndex) => (
                <div
                  key={`${run.generatedAt}-${runIndex}`}
                  className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F5F5F7]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] px-4 py-2.5 text-xs font-semibold text-[#0F0F0F]">
                    <span>
                      Run #{sessionRuns.length - runIndex} • {run.householdContext.householdTag}
                    </span>
                    <span className="text-[#0F0F0F]/65">
                      {run.engineMode} • {new Date(run.generatedAt).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="divide-y divide-[#E5E7EB] bg-[#FFFFFF]">
                    {run.toolExecutions.map((exec, idx) => (
                      <div
                        key={`${exec.tool}-${exec.target}-${idx}`}
                        className="flex flex-col gap-1.5 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#0F0F0F]">{exec.tool}</span>
                          <span className="text-[#0F0F0F]/65">({exec.target})</span>
                          {exec.status === 'blocked_nudge' ? (
                            <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#16A34A]">
                              blocked_nudge
                            </span>
                          ) : exec.status === 'approved_recall' ? (
                            <span className="rounded-full border border-[#6E42E5]/30 bg-[#F5F5F7] px-2 py-0.5 text-[10px] font-bold text-[#6E42E5]">
                              approved_recall
                            </span>
                          ) : (
                            <span className="rounded-full border border-[#E5E7EB] bg-[#F5F5F7] px-2 py-0.5 text-[10px] font-semibold text-[#0F0F0F]/75">
                              executed
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-medium text-[#0F0F0F]/75 sm:max-w-sm sm:text-right">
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
