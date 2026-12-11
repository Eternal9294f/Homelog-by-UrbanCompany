import React from 'react';
import { ShieldCheck, Lock, Ban, CalendarOff } from 'lucide-react';

const GUARDRAIL_BADGES = [
  { icon: Lock, label: 'Zero UC Scraping or Logins' },
  { icon: Ban, label: 'Zero Discounts or Promos' },
  { icon: CalendarOff, label: 'Zero Auto-Booking' },
  { icon: ShieldCheck, label: 'Anti-Nudge Guarantee' },
];

export default function DispatchHeader({ isRunning, householdTag }) {
  return (
    <header className="w-full border-b border-[#E5E7EB] bg-[#FFFFFF]">
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-8 text-center sm:px-6">
        {/* UC-Inspired Logo Lockup */}
        <div className="flex items-center justify-center gap-3">
          <svg
            width="40"
            height="40"
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="HomeLog by UC mark"
            className="shrink-0"
          >
            <rect width="40" height="40" rx="10" fill="#0F0F0F" />
            {/* Architectural Roofline */}
            <path
              d="M9.5 16.5L20 8.5L30.5 16.5"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Geometric "H" */}
            <path
              d="M12 19.5V30.5M18.5 19.5V30.5M12 25H18.5"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Geometric "L" ledger stroke */}
            <path
              d="M23 19.5V30.5H29"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="flex items-center gap-2">
            <span className="text-[24px] font-extrabold leading-none tracking-tight text-[#0F0F0F]">
              HomeLog
            </span>
            <span className="rounded-full border border-[#E5E7EB] bg-[#F5F5F7] px-2.5 py-1 text-xs font-bold leading-none text-[#0F0F0F]">
              by UC
            </span>
          </div>
        </div>

        {/* Concise 1-line Subtitle */}
        <p className="mt-3 text-sm font-medium text-[#0F0F0F]/80">
          Your private home service, warranty &amp; upkeep ledger — zero spam, zero discounts.
        </p>

        {/* Primary Research Framing + Status */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F5F5F7] px-3 py-1 text-xs font-semibold text-[#0F0F0F]">
            <span
              className={`h-2 w-2 rounded-full ${
                isRunning ? 'bg-[#6E42E5]' : 'bg-[#16A34A]'
              }`}
            />
            {isRunning
              ? 'Checking your home ledger…'
              : householdTag || 'Eliminating the "Done-and-Dusted" Memory Gap'}
          </span>
          <span className="rounded-full border border-[#E5E7EB] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#0F0F0F]/70">
            30-Day Warranty Visibility • N=17 + 4 Interviews
          </span>
        </div>

        {/* Symmetrical Guardrail Pills */}
        <div className="mt-4 grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
          {GUARDRAIL_BADGES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F5F5F7] px-2.5 py-2 text-center"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-[#6E42E5]" />
                <span className="text-[11px] font-semibold leading-tight text-[#0F0F0F]">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
}
