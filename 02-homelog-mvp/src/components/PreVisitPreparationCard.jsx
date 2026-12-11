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
        <span className="inline-block rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#16A34A]">
          Step 3 • Pre-Visit Preparation
        </span>
        <h2 id="step-3-heading" className="mt-2 text-xl font-extrabold tracking-tight text-[#0F0F0F]">
          Before You Schedule Checklist
        </h2>
        <p className="mt-1.5 text-sm font-medium text-[#0F0F0F]/70">
          No visits are due right now. Try <span className="font-bold text-[#0F0F0F]">Preset B</span> or log an older service to preview the 4-point preparation checklist.
        </p>
      </section>
    );
  }

  if (!selectedItem) {
    return (
      <section aria-labelledby="step-3-heading" className="uc-card w-full p-6 text-center">
        <span className="inline-block rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#6E42E5]">
          Step 3 • Pre-Visit Preparation
        </span>
        <h2 id="step-3-heading" className="mt-2 text-xl font-extrabold tracking-tight text-[#0F0F0F]">
          Before You Schedule Checklist
        </h2>
        <p className="mt-1.5 text-sm font-medium text-[#0F0F0F]/70">
          Tap any upcoming item in Step 2 above to open its 4-point DIY check, duration, and parts verification guide.
        </p>
      </section>
    );
  }

  const { checklist } = selectedItem;

  return (
    <section
      id="pre-visit-preparation-card"
      aria-labelledby="step-3-heading"
      className="uc-card w-full border-2 border-[#6E42E5] p-6"
    >
      <div className="relative text-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checklist"
          className="absolute right-0 top-0 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F5F5F7] text-[#0F0F0F]/75 hover:text-[#0F0F0F]"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="inline-block rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#6E42E5]">
          Step 3 • Pre-Visit Checklist
        </span>
        <h2 id="step-3-heading" className="mt-2 text-xl font-extrabold tracking-tight text-[#0F0F0F]">
          Before You Schedule: {selectedItem.serviceName}
        </h2>
        <p className="mt-1 text-xs font-semibold text-[#0F0F0F]/65">
          {selectedItem.category} • {selectedItem.windowLabel}
        </p>
      </div>

      {/* Symmetrical 2x2 Grid for the 4 Preparation Checks */}
      <div className="mt-5 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="uc-surface flex flex-col p-4 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wide text-[#6E42E5] sm:justify-start">
            <CheckSquare className="h-4 w-4 shrink-0" />
            <span>1. Quick Self-Checks First</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-[#0F0F0F]/85">
            {checklist.selfChecks}
          </p>
        </div>

        <div className="uc-surface flex flex-col p-4 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wide text-[#6E42E5] sm:justify-start">
            <Timer className="h-4 w-4 shrink-0" />
            <span>2. Realistic Duration</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-[#0F0F0F]/85">
            {checklist.realisticDuration}
          </p>
        </div>

        <div className="uc-surface flex flex-col p-4 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wide text-[#6E42E5] sm:justify-start">
            <Wrench className="h-4 w-4 shrink-0" />
            <span>3. Parts &amp; Consumables to Verify</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-[#0F0F0F]/85">
            {checklist.partsToVerify}
          </p>
        </div>

        <div className="uc-surface flex flex-col p-4 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wide text-[#16A34A] sm:justify-start">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>4. Past Visit Context</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-[#0F0F0F]/85">
            {selectedItem.recalledNote ||
              'Keep your prior service details handy; zero auto-booking or surprise add-ons.'}
          </p>
        </div>
      </div>

      {/* Centered Disclaimer Note */}
      <div className="mt-4 rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] px-4 py-3 text-center text-xs font-bold text-[#0F0F0F]">
        {checklist.disclaimer}
      </div>
    </section>
  );
}
