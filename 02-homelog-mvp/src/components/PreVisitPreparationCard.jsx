import React from 'react';
import {
  CheckSquare,
  Timer,
  Wrench,
  Info,
  X,
  ArrowUpRight,
} from 'lucide-react';

export default function PreVisitPreparationCard({
  selectedItem,
  hasUpcomingItems,
  onClose,
}) {
  if (!hasUpcomingItems && !selectedItem) {
    return (
      <section aria-labelledby="step-3-heading" className="dispatch-card p-5 sm:p-6">
        <div className="flex flex-col gap-1 border-b border-[#D6CFC2] pb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1B4D3E]">
              Step 3 of 3 • Pre-Visit Preparation Card
            </div>
            <h2 id="step-3-heading" className="mt-0.5 font-serif text-2xl font-medium text-[#182026]">
              Before You Schedule Checklist
            </h2>
          </div>
          <span className="rounded-[4px] border border-[#1B4D3E]/30 bg-[#1B4D3E]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1B4D3E]">
            Standby — No Action Needed
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#182026]/80">
          No services are currently due in your 30–60 day window. Switch to{' '}
          <span className="font-semibold text-[#182026]">Preset B</span> or log a service older than 4–5 months to inspect a live 4-point{' '}
          <span className="font-semibold text-[#182026]">Before You Schedule Checklist</span>.
        </p>
      </section>
    );
  }

  if (!selectedItem) {
    return (
      <section aria-labelledby="step-3-heading" className="dispatch-card p-5 sm:p-6">
        <div className="flex flex-col gap-1 border-b border-[#D6CFC2] pb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C85A32]">
              Step 3 of 3 • Pre-Visit Preparation Card
            </div>
            <h2 id="step-3-heading" className="mt-0.5 font-serif text-2xl font-medium text-[#182026]">
              Before You Schedule Checklist
            </h2>
          </div>
          <span className="font-mono text-xs text-[#182026]/70">
            Click an upcoming item above
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#182026]/80">
          Click any card in{' '}
          <span className="font-semibold text-[#182026]">
            Upcoming Upkeep Window (Next 30–60 Days)
          </span>{' '}
          or{' '}
          <span className="font-semibold text-[#182026]">
            Consolidated Household Check
          </span>{' '}
          to open its 4-point pre-visit preparation checklist.
        </p>
      </section>
    );
  }

  const { checklist } = selectedItem;

  return (
    <section
      id="pre-visit-preparation-card"
      aria-labelledby="step-3-heading"
      className="dispatch-card border-[#C85A32] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-[#D6CFC2] pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C85A32]">
              Step 3 of 3 • Pre-Visit Preparation Card
            </span>
            <span className="rounded-[4px] border border-[#D6CFC2] bg-[#EAE5DC] px-2 py-0.5 font-mono text-[11px] text-[#182026]">
              {selectedItem.category}
            </span>
          </div>
          <h2 id="step-3-heading" className="mt-1 font-serif text-2xl font-medium text-[#182026]">
            Before You Schedule Checklist: {selectedItem.serviceName}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 self-start rounded-[4px] border border-[#D6CFC2] bg-[#F6F4EF] px-2.5 py-1.5 font-mono text-xs text-[#182026] hover:bg-[#EAE5DC]"
        >
          <X className="h-3.5 w-3.5" />
          Close Card
        </button>
      </div>

      {/* 4-Point Checklist Grid */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
        <div className="dispatch-panel p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#1B4D3E]">
            <CheckSquare className="h-4 w-4" />
            <span>1. Quick Self-Checks First</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#182026]/85">
            {checklist.selfChecks}
          </p>
        </div>

        <div className="dispatch-panel p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#182026]">
            <Timer className="h-4 w-4 text-[#C85A32]" />
            <span>2. Realistic Duration</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#182026]/85">
            {checklist.realisticDuration}
          </p>
        </div>

        <div className="dispatch-panel p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#182026]">
            <Wrench className="h-4 w-4 text-[#1B4D3E]" />
            <span>3. Parts &amp; Consumables to Verify</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#182026]/85">
            {checklist.partsToVerify}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-[4px] border border-[#1B4D3E]/40 bg-[#F6F4EF] p-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#1B4D3E]">
              <Info className="h-4 w-4" />
              <span>4. Customer Sovereignty Disclaimer</span>
            </div>
            <p className="mt-2 text-sm font-medium leading-relaxed text-[#182026]">
              {checklist.disclaimer}
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-[#D6CFC2] pt-2.5 font-mono text-[11px] text-[#182026]/70">
            <span>Zero auto-booking • Zero promo upsells</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#1B4D3E]">
              Self-paced <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
