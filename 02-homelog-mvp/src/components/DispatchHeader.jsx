import React from 'react';
import { ShieldCheck, Lock, Ban, CalendarOff, Sparkles, BookOpen } from 'lucide-react';

const GUARDRAIL_PILLS = [
  {
    icon: Lock,
    label: 'Zero UC Scraping or Logins',
    detail: 'No phone numbers, addresses, or invoices',
  },
  {
    icon: Ban,
    label: 'Zero Discounts or Pricing',
    detail: 'No coupons, promos, or memberships',
  },
  {
    icon: CalendarOff,
    label: 'Zero Auto-Booking',
    detail: 'Never books or messages pros',
  },
  {
    icon: ShieldCheck,
    label: 'Anti-Nudge Guarantee',
    detail: 'Blocks reminders when healthy',
  },
];

export default function DispatchHeader({ engineMode, isRunning, householdTag }) {
  const modeLabel =
    engineMode === 'gemini-api-with-guardrails'
      ? 'POST /api/homelog-agent • Gemini + Guardrails'
      : engineMode === 'openai-api-with-guardrails'
        ? 'POST /api/homelog-agent • OpenAI + Guardrails'
        : engineMode === 'client-fallback'
          ? 'Deterministic Local Fallback Engine'
          : 'POST /api/homelog-agent • Deterministic Lifecycle Engine';

  return (
    <header className="border-b border-[#D6CFC2] bg-[#FCFBF9]">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D6CFC2] bg-[#EAE5DC] px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#182026]">
                <Sparkles className="h-3 w-3 text-[#1B4D3E]" />
                Field Dispatch • Primary Research N=17 + 4 Interviews
              </span>
              {householdTag && (
                <span className="rounded-[4px] border border-[#D6CFC2] bg-[#F6F4EF] px-2 py-0.5 font-mono text-[11px] text-[#182026]">
                  Active Profile: {householdTag}
                </span>
              )}
            </div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#182026] sm:text-4xl">
              HomeLog by UC
            </h1>
            <p className="mt-1 text-sm text-[#182026]/85">
              Consumer Growth APM Prototype • Post-Service Upkeep &amp; Household Recall Ledger
            </p>
          </div>

          <div className="flex flex-col items-start gap-1.5 md:items-end">
            <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#D6CFC2] bg-[#F6F4EF] px-3 py-1.5 font-mono text-xs text-[#182026]">
              <span
                className={`h-2 w-2 rounded-full ${
                  isRunning ? 'bg-[#C85A32]' : 'bg-[#1B4D3E]'
                }`}
              />
              <span>{isRunning ? 'Agent Evaluating Household…' : modeLabel}</span>
            </div>
            <span className="font-mono text-[11px] text-[#182026]/65">
              Customer-owned memory • Strictly non-promotional
            </span>
          </div>
        </div>

        {/* Core Problem Framing Strip (Primary Research Insight) */}
        <div className="mt-4 flex items-start gap-2.5 rounded-[4px] border border-[#D6CFC2] bg-[#EAE5DC]/70 px-3.5 py-2.5">
          <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4D3E]" />
          <p className="text-xs leading-relaxed text-[#182026]/90">
            <span className="font-semibold text-[#182026]">
              Eliminating the &ldquo;Done-and-Dusted&rdquo; Post-Service Memory Gap:
            </span>{' '}
            Grounded in N=17 Tally survey responses and 4 WhatsApp Round-2 interviews, HomeLog gives households a zero-spam record of past services, <span className="font-semibold">30-day UC service warranty visibility</span>, and preventive upkeep windows (AC filter cleaning, RO purifier maintenance, pre-summer/monsoon checks) without discounts or auto-booking.
          </p>
        </div>

        {/* Enforced Product Guardrails Strip */}
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {GUARDRAIL_PILLS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-start gap-2.5 rounded-[4px] border border-[#D6CFC2] bg-[#F6F4EF] px-3 py-2"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4D3E]" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#182026]">{item.label}</div>
                  <div className="text-[11px] leading-snug text-[#182026]/70">{item.detail}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
}
