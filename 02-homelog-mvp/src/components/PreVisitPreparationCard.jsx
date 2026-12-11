import React from 'react';
import { CheckSquare, Timer, Wrench, ShieldCheck, X } from 'lucide-react';

export default function PreVisitPreparationCard({
  selectedItem,
  hasUpcomingItems,
  onClose,
}) {
  if (!hasUpcomingItems && !selectedItem) {
    return (
      <section aria-labelledby="step-3-heading" className="uc-card w-full p-6 text-center">
        <h2
          id="step-3-heading"
          className="text-lg font-extrabold tracking-tight text-[#0F0F0F] dark:text-[#FFFFFF]"
        >
          Before You Schedule Checklist
        </h2>
        <p className="mt-1.5 text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]">
          Nothing is due right now. Choose the second scenario above or log an older visit to see quick self-checks and visit duration.
        </p>
      </section>
    );
  }

  if (!selectedItem) {
    return (
      <section aria-labelledby="step-3-heading" className="uc-card w-full p-6 text-center">
        <h2
          id="step-3-heading"
          className="text-lg font-extrabold tracking-tight text-[#0F0F0F] dark:text-[#FFFFFF]"
        >
          Before You Schedule Checklist
        </h2>
        <p className="mt-1.5 text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]">
          Tap any upcoming item above to view quick self-checks, realistic duration, and parts to verify.
        </p>
      </section>
    );
  }

  const { checklist } = selectedItem;

  return (
    <section
      id="pre-visit-preparation-card"
      aria-labelledby="step-3-heading"
      className="uc-card w-full border-[#6E42E5] p-6 ring-2 ring-[#6E42E5]"
    >
      <div className="relative text-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checklist"
          className="absolute right-0 top-0 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#EBEBED] bg-[#F7F7F8] text-[#52525B] hover:text-[#0F0F0F] dark:border-[#27272A] dark:bg-[#17171A] dark:text-[#A1A1AA] dark:hover:text-[#FFFFFF]"
        >
          <X className="h-4 w-4" />
        </button>

        <h2
          id="step-3-heading"
          className="text-lg font-extrabold tracking-tight text-[#0F0F0F] dark:text-[#FFFFFF]"
        >
          Before You Schedule: {selectedItem.serviceName}
        </h2>
        <p className="mt-1 font-mono text-xs font-semibold tabular-nums text-[#6E42E5]">
          {selectedItem.category} · {selectedItem.windowLabel}
        </p>
      </div>

      {/* Symmetrical 2x2 Grid */}
      <div className="mt-5 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="uc-surface flex flex-col p-4 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#6E42E5] sm:justify-start">
            <CheckSquare className="h-4 w-4 shrink-0" />
            <span>1. Quick Self-Checks First</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            {checklist.selfChecks}
          </p>
        </div>

        <div className="uc-surface flex flex-col p-4 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#6E42E5] sm:justify-start">
            <Timer className="h-4 w-4 shrink-0" />
            <span>2. Realistic Duration</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            {checklist.realisticDuration}
          </p>
        </div>

        <div className="uc-surface flex flex-col p-4 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#6E42E5] sm:justify-start">
            <Wrench className="h-4 w-4 shrink-0" />
            <span>3. Parts &amp; Consumables</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            {checklist.partsToVerify}
          </p>
        </div>

        <div className="uc-surface flex flex-col p-4 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#16A34A] dark:text-[#4ADE80] sm:justify-start">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>4. Past Visit Notes</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            {selectedItem.recalledNote ||
              'Keep your previous visit details handy — zero auto-booking or surprise add-ons.'}
          </p>
        </div>
      </div>

      {/* Centered Disclaimer */}
      <div className="mt-4 rounded-xl border border-[#EBEBED] bg-[#F7F7F8] px-4 py-3 text-center text-xs font-bold text-[#0F0F0F] dark:border-[#27272A] dark:bg-[#17171A] dark:text-[#FFFFFF]">
        {checklist.disclaimer}
      </div>
    </section>
  );
}
