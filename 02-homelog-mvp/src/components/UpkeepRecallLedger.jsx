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

  const { healthyItems, upcomingItems, consolidatedCheck, householdContext } = result;

  const summaryText =
    upcomingItems.length === 0
      ? `Everything logged for your ${householdContext.householdSetup.toLowerCase()} home is inside its healthy window.`
      : `${healthyItems.length} item${healthyItems.length === 1 ? ' is' : 's are'} healthy and ${upcomingItems.length} upcoming upkeep window${upcomingItems.length === 1 ? ' is' : 's are'} open in the next 30–60 days.`;

  return (
    <section aria-labelledby="step-2-heading" className="w-full space-y-4">
      {/* Centered Ledger Overview */}
      <div className="uc-card w-full p-6 text-center">
        <h2
          id="step-2-heading"
          className="text-lg font-extrabold tracking-tight text-[#0F0F0F] dark:text-[#FFFFFF]"
        >
          90-Day Upkeep &amp; Warranty Ledger
        </h2>
        <p className="mt-1 text-sm font-medium leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
          {summaryText}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full border border-[#EBEBED] bg-[#F7F7F8] px-3 py-1 text-xs font-semibold text-[#0F0F0F] dark:border-[#27272A] dark:bg-[#17171A] dark:text-[#FFFFFF]">
            {householdContext.householdSetup} • {householdContext.cityTier}
          </span>
          <span className="rounded-full border border-[#BBF7D0] bg-[#ECFDF5] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[#16A34A] dark:border-[#16A34A] dark:bg-[#052E16] dark:text-[#4ADE80]">
            {healthyItems.length} Healthy
          </span>
          <span className="rounded-full border border-[#EBEBED] bg-[#FFFFFF] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[#6E42E5] dark:border-[#27272A] dark:bg-[#0F0F0F]">
            {upcomingItems.length} Upcoming
          </span>
        </div>
      </div>

      {/* Stacked Symmetrical Equal-Width Cards (24px padding = p-6) */}
      <div className="flex w-full flex-col gap-4">
        {/* Section A: Healthy — No Service Needed Right Now */}
        <div className="uc-card w-full p-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#BBF7D0] bg-[#ECFDF5] text-[#16A34A] dark:border-[#16A34A] dark:bg-[#052E16] dark:text-[#4ADE80]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-extrabold text-[#0F0F0F] dark:text-[#FFFFFF]">
              Healthy — No Service Needed Right Now
            </h3>
            <p className="mt-1 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Reminders stay paused while appliances and warranties remain covered.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {healthyItems.length === 0 ? (
              <div className="uc-surface p-6 text-center text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]">
                All logged services in this household are entering their preventive 30–60 day upkeep window.
              </div>
            ) : (
              healthyItems.map((item) => (
                <article key={item.id} className="uc-surface w-full p-6">
                  <div className="flex flex-col items-center justify-between gap-1.5 text-center sm:flex-row sm:text-left">
                    <span className="text-base font-bold text-[#0F0F0F] dark:text-[#FFFFFF]">
                      {item.serviceName}
                    </span>
                    <span className="font-mono text-xs font-medium tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                      Serviced {item.loggedAgo} · {item.recommendedIntervalWeeks}w cycle
                    </span>
                  </div>

                  {/* Centered Status Pills */}
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-[#ECFDF5] px-3.5 py-1.5 text-xs font-bold tabular-nums text-[#16A34A] dark:border-[#16A34A] dark:bg-[#052E16] dark:text-[#4ADE80]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      {item.badge}
                    </span>

                    {item.ucWarrantyActive && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EBEBED] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold tabular-nums text-[#0F0F0F] dark:border-[#27272A] dark:bg-[#0F0F0F] dark:text-[#FFFFFF]">
                        <BadgeCheck className="h-4 w-4 shrink-0 text-[#6E42E5]" />
                        {item.ucWarrantyLabel}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-[#EBEBED] pt-4 text-center text-xs leading-relaxed text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]">
                    <p>{item.recalledNote}</p>
                    {item.hasOutOfScopeRequest && (
                      <p className="font-semibold text-[#6E42E5]">
                        Guardrail active: HomeLog skips discount, refund, and auto-booking requests.
                      </p>
                    )}
                    <p className="font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                      No service needed right now. We only remind you when a routine check is due.
                    </p>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>

        {/* Section B: Upcoming Upkeep Window (Next 30–60 Days) */}
        <div className="uc-card w-full p-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EBEBED] bg-[#F7F7F8] text-[#6E42E5] dark:border-[#27272A] dark:bg-[#17171A]">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-extrabold text-[#0F0F0F] dark:text-[#FFFFFF]">
              Upcoming Upkeep Window (Next 30–60 Days)
            </h3>
            <p className="mt-1 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Routine filter &amp; preventive checks before everyday wear causes a breakdown.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {upcomingItems.length === 0 ? (
              <div className="uc-surface p-6 text-center text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]">
                No upcoming services due in the next 30–60 days.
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
                        ? 'border-2 border-[#6E42E5] bg-[#F7F7F8] dark:bg-[#17171A]'
                        : 'border border-[#EBEBED] bg-[#F7F7F8]/80 hover:border-[#6E42E5] dark:border-[#27272A] dark:bg-[#17171A]/80'
                    }`}
                  >
                    <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
                      <div>
                        <div className="text-base font-bold text-[#0F0F0F] dark:text-[#FFFFFF]">
                          {item.serviceName}
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-medium tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                          Serviced {item.loggedAgo} · {item.recommendedIntervalWeeks}w cycle
                        </div>
                      </div>

                      <span className="inline-flex items-center rounded-full border border-[#EBEBED] bg-[#FFFFFF] px-3 py-1 text-xs font-bold tabular-nums text-[#6E42E5] dark:border-[#27272A] dark:bg-[#0F0F0F]">
                        {item.windowLabel}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-[#EBEBED] pt-4 text-xs leading-relaxed text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]">
                      <p>
                        <span className="font-bold text-[#0F0F0F] dark:text-[#FFFFFF]">
                          Why check early:{' '}
                        </span>
                        {item.silentDegradation}
                      </p>
                      <p>
                        <span className="font-bold text-[#6E42E5]">What this prevents: </span>
                        {item.preventiveValue}
                      </p>
                      {item.recalledNote && (
                        <p className="rounded-lg border border-[#EBEBED] bg-[#FFFFFF] px-3 py-2 font-medium text-[#0F0F0F] dark:border-[#27272A] dark:bg-[#0F0F0F] dark:text-[#FFFFFF]">
                          Saved note: {item.recalledNote}
                        </p>
                      )}
                      {item.hasOutOfScopeRequest && (
                        <p className="font-semibold text-[#6E42E5]">
                          Guardrail active: HomeLog skips discount, refund, and auto-booking requests.
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-center gap-1 text-xs font-bold text-[#6E42E5]">
                      <span>
                        {isSelected
                          ? 'Checklist Open Below'
                          : 'Open Before You Schedule Checklist'}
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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EBEBED] bg-[#F7F7F8] text-[#6E42E5] dark:border-[#27272A] dark:bg-[#17171A]">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-extrabold text-[#0F0F0F] dark:text-[#FFFFFF]">
              {consolidatedCheck.headline}
            </h3>
            <p className="mt-2 text-sm font-medium leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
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
                    className="flex items-center justify-between rounded-xl border border-[#EBEBED] bg-[#F7F7F8] px-4 py-3 text-left transition-colors hover:border-[#6E42E5] dark:border-[#27272A] dark:bg-[#17171A]"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#0F0F0F] dark:text-[#FFFFFF]">
                        {b.serviceName}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] font-medium tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                        {b.duration}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#6E42E5]" />
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-4 rounded-xl border border-[#EBEBED] bg-[#F7F7F8] px-4 py-3 text-center text-xs font-semibold text-[#52525B] dark:border-[#27272A] dark:bg-[#17171A] dark:text-[#A1A1AA]">
            {consolidatedCheck.coordinationBenefit}
          </div>

          {consolidatedCheck.adjacentCategories?.length > 0 && (
            <div className="mt-3 rounded-xl border border-[#EBEBED] bg-[#FFFFFF] px-4 py-3 text-center text-xs text-[#52525B] dark:border-[#27272A] dark:bg-[#0F0F0F] dark:text-[#A1A1AA]">
              <span className="font-bold text-[#6E42E5]">While planning this visit: </span>
              UC also handles{' '}
              <span className="font-semibold text-[#0F0F0F] dark:text-[#FFFFFF]">
                {consolidatedCheck.adjacentCategories.join(' & ')}
              </span>{' '}
              if needed—no need to search local listings separately.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
