import React from 'react';
import {
  ShieldCheck,
  Clock,
  Layers,
  CheckCircle2,
  BadgeCheck,
  ChevronRight,
} from 'lucide-react';

export default function UpkeepRecallLedger({
  result,
  selectedItemId,
  onSelectUpcomingItem,
}) {
  if (!result) return null;

  const { healthyItems, upcomingItems, consolidatedCheck, agentSummary, householdContext } = result;

  return (
    <section aria-labelledby="step-2-heading" className="w-full space-y-4">
      {/* Centered Step 2 Overview */}
      <div className="uc-card w-full p-6 text-center">
        <span className="inline-block rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#6E42E5]">
          Step 2 • 90-Day Upkeep &amp; Warranty Ledger
        </span>
        <h2 id="step-2-heading" className="mt-2 text-xl font-extrabold tracking-tight text-[#0F0F0F]">
          Your Household Recall Summary
        </h2>
        <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#0F0F0F]/75">
          {agentSummary}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full border border-[#E5E7EB] bg-[#F5F5F7] px-3 py-1 text-xs font-semibold text-[#0F0F0F]">
            {householdContext.householdSetup} • {householdContext.cityTier}
          </span>
          <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#16A34A]">
            {healthyItems.length} Healthy
          </span>
          <span className="rounded-full border border-[#E5E7EB] bg-[#FFFFFF] px-3 py-1 text-xs font-bold text-[#6E42E5]">
            {upcomingItems.length} Upcoming Window
          </span>
        </div>
      </div>

      {/* Stacked Symmetrical Equal-Width Cards (24px padding = p-6) */}
      <div className="flex w-full flex-col gap-4">
        {/* Section A: Healthy — No Service Needed Right Now */}
        <div className="uc-card w-full p-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#16A34A]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-lg font-bold text-[#0F0F0F]">
              Healthy — No Service Needed Right Now
            </h3>
            <p className="mt-1 text-xs font-medium text-[#0F0F0F]/65">
              Anti-Nudge Guarantee: we block reminders while appliances and warranties remain healthy.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {healthyItems.length === 0 ? (
              <div className="uc-surface p-5 text-center text-sm font-medium text-[#0F0F0F]/70">
                All logged services in this scenario are entering their preventive 30–60 day upkeep window.
              </div>
            ) : (
              healthyItems.map((item) => (
                <article
                  key={item.id}
                  className="uc-surface w-full p-6"
                >
                  <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
                    <span className="text-base font-bold text-[#0F0F0F]">
                      {item.serviceName}
                    </span>
                    <span className="text-xs font-semibold text-[#0F0F0F]/65">
                      Serviced {item.loggedAgo} • {item.recommendedIntervalWeeks}-week cycle
                    </span>
                  </div>

                  {/* Centered Status Pills */}
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-1.5 text-xs font-bold text-[#16A34A]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      {item.badge}
                    </span>

                    {item.ucWarrantyActive && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-bold text-[#0F0F0F]">
                        <BadgeCheck className="h-4 w-4 shrink-0 text-[#6E42E5]" />
                        {item.ucWarrantyLabel}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 border-t border-[#E5E7EB] pt-4 text-center text-xs leading-relaxed text-[#0F0F0F]/80">
                    <p>{item.recalledNote}</p>
                    <p className="font-semibold text-[#16A34A]">{item.guardrailNote}</p>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>

        {/* Section B: Upcoming Upkeep Window (Next 30–60 Days) */}
        <div className="uc-card w-full p-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] text-[#6E42E5]">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-lg font-bold text-[#0F0F0F]">
              Upcoming Upkeep Window (Next 30–60 Days)
            </h3>
            <p className="mt-1 text-xs font-medium text-[#0F0F0F]/65">
              Preventive filter &amp; maintenance recall before silent wear triggers an emergency repair.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {upcomingItems.length === 0 ? (
              <div className="uc-surface p-5 text-center text-sm font-medium text-[#0F0F0F]/75">
                Zero upcoming services due in the next 30–60 days. Your active warranty and healthy intervals are protected.
              </div>
            ) : (
              upcomingItems.map((item) => {
                const isSelected = selectedItemId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectUpcomingItem(item)}
                    className={`w-full rounded-xl p-6 text-left transition-colors ${
                      isSelected
                        ? 'border-2 border-[#6E42E5] bg-[#F5F5F7]'
                        : 'border border-[#E5E7EB] bg-[#F5F5F7]/70 hover:border-[#6E42E5]'
                    }`}
                  >
                    <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
                      <div>
                        <div className="text-base font-bold text-[#0F0F0F]">
                          {item.serviceName}
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-[#0F0F0F]/65">
                          Serviced {item.loggedAgo} • {item.recommendedIntervalWeeks}-week cycle
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 rounded-full border border-[#6E42E5]/30 bg-[#FFFFFF] px-3 py-1 text-xs font-bold text-[#6E42E5]">
                        {item.windowLabel}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-[#E5E7EB] pt-4 text-xs leading-relaxed text-[#0F0F0F]/80">
                      <p>
                        <span className="font-bold text-[#0F0F0F]">Silent wear: </span>
                        {item.silentDegradation}
                      </p>
                      <p>
                        <span className="font-bold text-[#6E42E5]">Preventive benefit: </span>
                        {item.preventiveValue}
                      </p>
                      {item.recalledNote && (
                        <p className="rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3 py-2 font-medium text-[#0F0F0F]/85">
                          Your note: {item.recalledNote}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-center gap-1 text-xs font-bold text-[#6E42E5]">
                      <span>
                        {isSelected
                          ? 'Viewing 4-Point Pre-Visit Checklist Below'
                          : 'Tap to Open 4-Point Pre-Visit Checklist'}
                      </span>
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Section C: Consolidated Household Check */}
        <div className="uc-card w-full p-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] text-[#6E42E5]">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-lg font-bold text-[#0F0F0F]">
              {consolidatedCheck.headline}
            </h3>
            <p className="mt-2 max-w-xl text-sm font-medium leading-relaxed text-[#0F0F0F]/75">
              {consolidatedCheck.summary}
            </p>
          </div>

          {consolidatedCheck.bundledServices.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {consolidatedCheck.bundledServices.map((b) => {
                const matched = upcomingItems.find((u) => u.id === b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => matched && onSelectUpcomingItem(matched)}
                    className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] px-4 py-3 text-left transition-colors hover:border-[#6E42E5]"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#0F0F0F]">{b.serviceName}</div>
                      <div className="mt-0.5 text-xs font-medium text-[#0F0F0F]/65">
                        {b.duration}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#6E42E5]" />
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-4 rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] px-4 py-3 text-center text-xs font-semibold text-[#0F0F0F]/80">
            {consolidatedCheck.coordinationBenefit}
          </div>
        </div>
      </div>
    </section>
  );
}
