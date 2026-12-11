import React from 'react';
import { Snowflake } from 'lucide-react';

export default function DispatchHeader() {
  return (
    <header className="w-full border-b border-[#EBEBED] bg-[#FFFFFF]">
      <div className="mx-auto flex max-w-[720px] flex-col items-center px-5 pt-10 pb-8 text-center">
        {/* Centered Urban Company Consumer Lockup */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex items-center justify-center gap-3">
            <svg
              width="38"
              height="38"
              viewBox="0 0 38 38"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="HomeLog by UC logo"
              className="shrink-0"
            >
              <rect width="38" height="38" rx="10" fill="#0F0F0F" />
              <path
                d="M9 15.5L19 8L29 15.5"
                stroke="#FFFFFF"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M11.5 18.5V29M17.5 18.5V29M11.5 23.75H17.5"
                stroke="#FFFFFF"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M22 18.5V29H27.5"
                stroke="#FFFFFF"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <div className="flex items-center gap-2">
              <h1 className="text-[24px] font-extrabold leading-none tracking-tight text-[#0F0F0F]">
                HomeLog
              </h1>
              <span className="rounded-full border border-[#EBEBED] bg-[#F7F7F8] px-2.5 py-0.5 text-xs font-semibold text-[#52525B]">
                by UC
              </span>
            </div>
          </div>

          <p className="mt-3 text-sm font-medium text-[#0F0F0F]/80">
            Private home service history, 30-day warranty &amp; upkeep reminders — zero spam.
          </p>
        </div>

        {/* Understated Year-End Holiday & Winter Home-Readiness Pill */}
        <div className="w-full rounded-xl border border-[#EBEBED] bg-[#F7F7F8] px-4 py-3 text-center">
          <div className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#EBEBED] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#0F0F0F]">
            <Snowflake className="h-3.5 w-3.5 text-[#6E42E5]" strokeWidth={1.5} />
            <span>Winter &amp; Holiday Hosting Check</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-[#0F0F0F]/70">
            Keep year-end hosting effortless: track geyser heating efficiency, RO water quality for
            holiday guests, and pre-guest deep cleaning in one quiet place.
          </p>
        </div>
      </div>
    </header>
  );
}
