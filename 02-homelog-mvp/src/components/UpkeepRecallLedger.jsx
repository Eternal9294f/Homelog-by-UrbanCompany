import React from 'react';
import {
  ShieldCheck,
  Clock,
  Layers,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  FileText,
  BadgeCheck,
} from 'lucide-react';

export default function UpkeepRecallLedger({
  result,
  selectedItemId,
  onSelectUpcomingItem,
}) {
  if (!result) return null;

  const { healthyItems, upcomingItems, consolidatedCheck, agentSummary, householdContext } = result;

  return (
    <section aria-labelledby="step-2-heading" className="space-y-4">
      {/* Ledger Summary Banner */}
      <div className="dispatch-card p-5 sm:p-6">
        <div className="flex flex-col gap-2 border-b border-[#D6CFC2] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1B4D3E]">
              Step 2 of 3 • Agent Assessment
            </div>
            <h2 id="step-2-heading" className="mt-0.5 font-serif text-2xl font-medium text-[#182026]">
              90-Day Home Upkeep &amp; Recall Ledger
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="rounded-[4px] border border-[#D6CFC2] bg-[#EAE5DC] px-2.5 py-1 text-[#182026]">
              {householdContext.householdSetup} • {householdContext.cityTier}
            </span>
            <span className="rounded-[4px] border border-[#1B4D3E]/30 bg-[#1B4D3E]/10 px-2.5 py-1 font-semibold text-[#1B4D3E]">
              {healthyItems.length} Healthy / {upcomingItems.length} Upcoming
            </span>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#182026]/85">{agentSummary}</p>

        {/* 3 Clean Ledger Sections */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Section A: Healthy — No Service Needed Right Now */}
          <div className="dispatch-panel flex flex-col p-4">
            <div className="flex items-start justify-between gap-2 border-b border-[#D6CFC2] pb-3">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1B4D3E]">
                  Section A • Anti-Nudge Shield
                </div>
                <h3 className="mt-0.5 font-serif text-lg font-medium text-[#182026]">
                  Healthy — No Service Needed Right Now
                </h3>
              </div>
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#1B4D3E]" />
            </div>

            <div className="mt-3 flex-1 space-y-3">
              {healthyItems.length === 0 ? (
                <div className="rounded-[4px] border border-[#D6CFC2] bg-[#FCFBF9] p-3.5 text-xs leading-relaxed text-[#182026]/75">
                  All logged items in this profile are inside the 30–60 day preventive window. Any newly serviced item with remaining weeks will appear here under the Anti-Nudge Guarantee.
                </div>
              ) : (
                healthyItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-[4px] border border-[#D6CFC2] bg-[#FCFBF9] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-semibold text-sm text-[#182026]">
                        {item.serviceName}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#1B4D3E]">
                        ~{item.remainingWeeks} weeks remaining
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#1B4D3E] px-2.5 py-1 font-mono text-[11px] font-medium text-[#FCFBF9]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        {item.badge}
                      </span>
                    </div>

                    {item.ucWarrantyActive && (
                      <div className="mt-2 flex items-center gap-1.5 rounded-[4px] border border-[#1B4D3E]/35 bg-[#1B4D3E]/10 px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#1B4D3E]">
                        <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.ucWarrantyLabel}</span>
                      </div>
                    )}

                    <div className="mt-2.5 space-y-1.5 text-xs text-[#182026]/80">
                      <div className="font-mono text-[11px] text-[#182026]/65">
                        Logged: {item.loggedAgo} • Cycle: {item.recommendedIntervalWeeks}w
                      </div>
                      <p className="flex items-start gap-1.5 leading-snug">
                        <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#182026]/55" />
                        <span>{item.recalledNote}</span>
                      </p>
                      <p className="rounded-[4px] border border-[#1B4D3E]/25 bg-[#1B4D3E]/5 px-2.5 py-1.5 font-mono text-[11px] leading-snug text-[#1B4D3E]">
                        {item.guardrailNote}
                      </p>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>

          {/* Section B: Upcoming Upkeep Window (Next 30–60 Days) */}
          <div className="dispatch-panel flex flex-col p-4">
            <div className="flex items-start justify-between gap-2 border-b border-[#D6CFC2] pb-3">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C85A32]">
                  Section B • Preventive Recall
                </div>
                <h3 className="mt-0.5 font-serif text-lg font-medium text-[#182026]">
                  Upcoming Upkeep Window (Next 30–60 Days)
                </h3>
              </div>
              <Clock className="h-5 w-5 shrink-0 text-[#C85A32]" />
            </div>

            <div className="mt-3 flex-1 space-y-3">
              {upcomingItems.length === 0 ? (
                <div className="rounded-[4px] border border-[#D6CFC2] bg-[#FCFBF9] p-3.5 text-xs leading-relaxed text-[#182026]/75">
                  <p className="font-semibold text-[#1B4D3E]">
                    Zero upcoming services due in the next 30–60 days.
                  </p>
                  <p className="mt-1">
                    Because <code className="font-mono text-[11px]">enforce_anti_nudge_guardrail</code> verified healthy intervals and active 30-day warranty coverage, HomeLog suppresses unnecessary service reminders.
                  </p>
                </div>
              ) : (
                upcomingItems.map((item) => {
                  const isSelected = selectedItemId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectUpcomingItem(item)}
                      className={`w-full rounded-[4px] border p-3.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#C85A32] bg-[#FCFBF9] ring-1 ring-[#C85A32]'
                          : 'border-[#D6CFC2] bg-[#FCFBF9] hover:border-[#C85A32]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-[#182026]">
                            {item.serviceName}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] font-medium text-[#C85A32]">
                            {item.windowLabel}
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#D6CFC2] bg-[#F6F4EF] px-2 py-0.5 font-mono text-[11px] text-[#182026]">
                          Checklist
                          <ChevronRight className="h-3 w-3" />
                        </span>
                      </div>

                      <div className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#182026]/80">
                        <p>
                          <span className="font-semibold text-[#182026]">Silent degradation: </span>
                          {item.silentDegradation}
                        </p>
                        <p>
                          <span className="font-semibold text-[#1B4D3E]">Preventive value: </span>
                          {item.preventiveValue}
                        </p>
                        {item.recalledNote && (
                          <p className="rounded-[4px] border border-[#D6CFC2] bg-[#F6F4EF] px-2.5 py-1.5 font-mono text-[11px] text-[#182026]/80">
                            Note recalled: {item.recalledNote}
                          </p>
                        )}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between border-t border-[#D6CFC2] pt-2 font-mono text-[11px] text-[#C85A32]">
                        <span>Logged {item.loggedAgo} (cycle {item.recommendedIntervalWeeks}w)</span>
                        <span className="font-semibold">
                          {isSelected ? 'Viewing Checklist ↓' : 'Click for 4-Point Prep →'}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Section C: Consolidated Household Check */}
          <div className="dispatch-panel flex flex-col p-4">
            <div className="flex items-start justify-between gap-2 border-b border-[#D6CFC2] pb-3">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#182026]/75">
                  Section C • Smart Bundling
                </div>
                <h3 className="mt-0.5 font-serif text-lg font-medium text-[#182026]">
                  Consolidated Household Check
                </h3>
              </div>
              <Layers className="h-5 w-5 shrink-0 text-[#182026]" />
            </div>

            <div className="mt-3 flex flex-1 flex-col justify-between rounded-[4px] border border-[#D6CFC2] bg-[#FCFBF9] p-3.5">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#1B4D3E]">
                  {consolidatedCheck.status === 'all_clear' ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#1B4D3E]" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5 text-[#C85A32]" />
                  )}
                  <span>
                    {consolidatedCheck.status === 'bundle_ready'
                      ? 'Multi-Task Window Ready'
                      : consolidatedCheck.status === 'single_window'
                        ? 'Single Focused Check'
                        : 'No Visit Required'}
                  </span>
                </div>

                <h4 className="mt-1.5 font-serif text-lg font-medium leading-snug text-[#182026]">
                  {consolidatedCheck.headline}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#182026]/80">
                  {consolidatedCheck.summary}
                </p>

                {consolidatedCheck.bundledServices.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#182026]/65">
                      Included in Consolidated Window
                    </div>
                    {consolidatedCheck.bundledServices.map((b) => {
                      const matched = upcomingItems.find((u) => u.id === b.id);
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => matched && onSelectUpcomingItem(matched)}
                          className="flex w-full items-center justify-between rounded-[4px] border border-[#D6CFC2] bg-[#F6F4EF] px-2.5 py-2 text-left text-xs hover:border-[#C85A32]"
                        >
                          <div>
                            <div className="font-semibold text-[#182026]">{b.serviceName}</div>
                            <div className="font-mono text-[10px] text-[#182026]/70">
                              {b.duration}
                            </div>
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 text-[#C85A32]" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {consolidatedCheck.adjacentTip && (
                  <div className="mt-3 rounded-[4px] border border-[#D6CFC2] bg-[#F6F4EF] p-2.5 text-xs text-[#182026]/80">
                    <span className="font-semibold text-[#182026]">Coordination tip: </span>
                    {consolidatedCheck.adjacentTip}
                  </div>
                )}
              </div>

              <div className="mt-4 border-t border-[#D6CFC2] pt-2.5 font-mono text-[11px] leading-snug text-[#182026]/70">
                {consolidatedCheck.coordinationBenefit}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
