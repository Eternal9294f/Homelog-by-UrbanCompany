import React from 'react';
import {
  ShieldCheck,
  Clock,
  Layers,
  CheckCircle2,
  BadgeCheck,
  ChevronRight,
  Bell,
  CalendarPlus,
} from 'lucide-react';
import { buildReminderIcs } from '../engine/lifecycleEngine.js';

export default function UpkeepRecallLedger({
  result,
  selectedItemId,
  remindersMap,
  onToggleReminder,
  onSelectUpcomingItem,
}) {
  if (!result) return null;

  const { healthyItems, upcomingItems, consolidatedCheck, householdContext } = result;

  const summaryText =
    upcomingItems.length === 0
      ? `Everything logged for your ${householdContext.householdSetup.toLowerCase()} home in ${householdContext.city} is inside its healthy window.`
      : `${healthyItems.length} item${healthyItems.length === 1 ? ' is' : 's are'} healthy and ${upcomingItems.length} upcoming upkeep window${upcomingItems.length === 1 ? ' is' : 's are'} open in the next 30 to 60 days.`;

  function handleDownloadIcs(e, item) {
    e.stopPropagation();
    const icsContent = buildReminderIcs(item);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `homelog-reminder-${item.id}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <section aria-labelledby="step-2-heading" className="w-full space-y-5">
      {/* Unified 90-Day Ledger Card */}
      <div className="uc-card w-full p-6">
        <div className="text-center">
          <h2
            id="step-2-heading"
            className="text-lg font-extrabold tracking-tight text-[#0F0F0F] dark:text-[#FFFFFF]"
          >
            90 Day Upkeep &amp; Warranty Ledger
          </h2>
          <p className="mt-1 text-sm font-medium leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            {summaryText}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full border border-[#E4E4E7] bg-[#F8F8FA] px-3 py-1 text-xs font-semibold text-[#0F0F0F] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-[#FFFFFF]">
              {householdContext.city} · {householdContext.householdSetup}
            </span>
            <span className="rounded-full border border-[#BBF7D0] bg-[#ECFDF5] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[#16A34A] dark:border-[#16A34A] dark:bg-[#052E16] dark:text-[#4ADE80]">
              {healthyItems.length} Healthy
            </span>
            <span className="rounded-full border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[#6E42E5] dark:border-[#27272A] dark:bg-[#16161A]">
              {upcomingItems.length} Upcoming
            </span>
          </div>
        </div>

        {/* Healthy Section */}
        {healthyItems.length > 0 && (
          <div className="mt-6 border-t border-[#E4E4E7] pt-6 dark:border-[#27272A]">
            <div className="flex items-center justify-center gap-2 text-center">
              <ShieldCheck className="h-4 w-4 text-[#16A34A] dark:text-[#4ADE80]" />
              <h3 className="text-sm font-extrabold text-[#0F0F0F] dark:text-[#FFFFFF]">
                Healthy: No Service Needed Right Now
              </h3>
            </div>

            <div className="mt-4 space-y-3">
              {healthyItems.map((item) => (
                <article key={item.id} className="uc-surface w-full p-5">
                  <div className="flex flex-col items-center justify-between gap-1.5 text-center sm:flex-row sm:text-left">
                    <span className="text-base font-bold text-[#0F0F0F] dark:text-[#FFFFFF]">
                      {item.serviceName}
                    </span>
                    <span className="font-mono text-xs font-medium tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                      Serviced {item.loggedAgo} · {item.recommendedIntervalWeeks}w cycle
                    </span>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-[#ECFDF5] px-3.5 py-1.5 text-xs font-bold tabular-nums text-[#16A34A] dark:border-[#16A34A] dark:bg-[#052E16] dark:text-[#4ADE80]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      {item.badge}
                    </span>

                    {item.ucWarrantyActive && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold tabular-nums text-[#0F0F0F] dark:border-[#27272A] dark:bg-[#16161A] dark:text-[#FFFFFF]">
                        <BadgeCheck className="h-4 w-4 shrink-0 text-[#6E42E5]" />
                        {item.ucWarrantyLabel}
                      </span>
                    )}
                  </div>

                  <div className="mt-3.5 space-y-1.5 border-t border-[#E4E4E7] pt-3.5 text-center text-xs leading-relaxed text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]">
                    <p>{item.recalledNote}</p>
                    {item.hasOutOfScopeRequest && (
                      <p className="font-semibold text-[#6E42E5]">
                        Guardrail active: HomeLog skips discount, refund, and auto-booking requests.
                      </p>
                    )}
                    <p className="font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                      No service needed right now. Reminders stay paused until a routine check is due.
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Calm 1-Line All-Clear Bar when 0 upcoming items */}
        {upcomingItems.length === 0 && (
          <div className="mt-5 rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-4 py-3 text-center text-xs font-medium text-[#52525B] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-[#A1A1AA]">
            <span className="font-bold text-[#0F0F0F] dark:text-[#FFFFFF]">
              Next 30 to 60 Days: All Clear.
            </span>{' '}
            No upcoming visits or preparation checklists needed right now.
          </div>
        )}
      </div>

      {/* Upcoming Upkeep Window (Rendered only when items are actually due) */}
      {upcomingItems.length > 0 && (
        <div className="uc-card w-full p-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] text-[#6E42E5] dark:border-[#27272A] dark:bg-[#1F1F24]">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-extrabold text-[#0F0F0F] dark:text-[#FFFFFF]">
              Upcoming Upkeep Window (Next 30 to 60 Days)
            </h3>
            <p className="mt-1 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Routine filter and preventive checks before everyday wear causes a breakdown.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {upcomingItems.map((item) => {
              const isSelected = selectedItemId === item.id;
              const reminderEnabled = Boolean(remindersMap?.[item.id]);
              return (
                <div
                  key={item.id}
                  className={`w-full rounded-xl p-5 transition-colors ${
                    isSelected
                      ? 'border-2 border-[#6E42E5] bg-[#F8F8FA] dark:bg-[#1F1F24]'
                      : 'border border-[#E4E4E7] bg-[#F8F8FA] hover:border-[#6E42E5] dark:border-[#27272A] dark:bg-[#1F1F24]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectUpcomingItem(item)}
                    className="w-full text-left"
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

                      <span className="inline-flex items-center rounded-full border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1 text-xs font-bold tabular-nums text-[#6E42E5] dark:border-[#27272A] dark:bg-[#16161A]">
                        {item.windowLabel}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-[#E4E4E7] pt-4 text-xs leading-relaxed text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]">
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
                        <p className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 font-medium text-[#0F0F0F] dark:border-[#27272A] dark:bg-[#16161A] dark:text-[#FFFFFF]">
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

                  {/* Opt-in 1-Week-Prior Planning Reminder (Zero Promos) */}
                  <div className="mt-4 flex flex-col items-center justify-between gap-2.5 border-t border-[#E4E4E7] pt-3.5 dark:border-[#27272A] sm:flex-row">
                    <button
                      type="button"
                      onClick={() => onToggleReminder(item.id)}
                      aria-pressed={reminderEnabled}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                        reminderEnabled
                          ? 'border-[#BBF7D0] bg-[#ECFDF5] text-[#16A34A] dark:border-[#16A34A] dark:bg-[#052E16] dark:text-[#4ADE80]'
                          : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:border-[#6E42E5] dark:border-[#27272A] dark:bg-[#16161A] dark:text-[#A1A1AA]'
                      }`}
                    >
                      <Bell className="h-3.5 w-3.5" />
                      <span>
                        {reminderEnabled
                          ? '1 week prior reminder saved (no promos)'
                          : 'Remind me 1 week before due (no promos)'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleDownloadIcs(e, item)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1.5 text-[11px] font-semibold text-[#0F0F0F] hover:border-[#6E42E5] dark:border-[#27272A] dark:bg-[#16161A] dark:text-[#FFFFFF]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-[#6E42E5]" />
                      <span>Add Calendar Check (.ics)</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Consolidated Household Check (Rendered only when items are actually due) */}
      {upcomingItems.length > 0 && (
        <div className="uc-card w-full p-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] text-[#6E42E5] dark:border-[#27272A] dark:bg-[#1F1F24]">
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
                    className="flex items-center justify-between rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-4 py-3 text-left transition-colors hover:border-[#6E42E5] dark:border-[#27272A] dark:bg-[#1F1F24]"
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

          <div className="mt-4 rounded-xl border border-[#E4E4E7] bg-[#F8F8FA] px-4 py-3 text-center text-xs font-semibold text-[#52525B] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-[#A1A1AA]">
            {consolidatedCheck.coordinationBenefit}
          </div>

          {consolidatedCheck.adjacentCategories?.length > 0 && (
            <div className="mt-3 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] px-4 py-3 text-center text-xs text-[#52525B] dark:border-[#27272A] dark:bg-[#16161A] dark:text-[#A1A1AA]">
              <span className="font-bold text-[#6E42E5]">While planning this visit: </span>
              UC also handles{' '}
              <span className="font-semibold text-[#0F0F0F] dark:text-[#FFFFFF]">
                {consolidatedCheck.adjacentCategories.join(' & ')}
              </span>{' '}
              if needed. No need to search local listings separately.
            </div>
          )}
        </div>
      )}
    </section>
  );
}
