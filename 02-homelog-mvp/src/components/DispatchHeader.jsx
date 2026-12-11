import React from 'react';
import { Moon, Snowflake, Sun, X } from 'lucide-react';

export default function DispatchHeader({ theme, onChangeTheme, showSnow, onToggleSnow }) {
  const isDark = theme === 'dark';

  return (
    <header className="w-full border-b border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#16161A]">
      <div className="mx-auto flex max-w-[720px] flex-col items-center px-5 pt-5 pb-7 text-center">
        {/* Top-Right Controls: Light/Dark Switcher + Hide/Show Snow Pill */}
        <div className="mb-5 flex w-full flex-wrap items-center justify-center gap-2 sm:justify-end">
          <div
            role="group"
            aria-label="Theme switcher"
            className="inline-flex items-center rounded-full border border-[#E4E4E7] bg-[#F4F4F6] p-0.5 dark:border-[#27272A] dark:bg-[#1F1F24]"
          >
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              aria-pressed={!isDark}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                !isDark
                  ? 'bg-[#0F0F0F] text-[#FFFFFF]'
                  : 'text-[#A1A1AA] hover:text-[#FFFFFF]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              aria-pressed={isDark}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                isDark
                  ? 'bg-[#FFFFFF] text-[#0F0F0F]'
                  : 'text-[#52525B] hover:text-[#0F0F0F]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Dark</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleSnow}
            aria-pressed={showSnow}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#F4F4F6] px-3 py-1.5 text-xs font-semibold text-[#0F0F0F] transition-colors hover:border-[#6E42E5] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-[#FFFFFF]"
          >
            {showSnow ? (
              <>
                <span>hide snow</span>
                <X className="h-3.5 w-3.5 text-[#6E42E5]" strokeWidth={1.75} />
              </>
            ) : (
              <>
                <span>show snow</span>
                <Snowflake className="h-3.5 w-3.5 text-[#6E42E5]" strokeWidth={1.5} />
              </>
            )}
          </button>
        </div>

        {/* Centered Brand Lockup */}
        <div className="mb-4 flex flex-col items-center text-center">
          <div className="flex items-center justify-center gap-2.5">
            <svg
              width="36"
              height="36"
              viewBox="0 0 38 38"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="HomeLog logo"
              className="shrink-0"
            >
              <rect width="38" height="38" rx="10" fill={isDark ? '#FFFFFF' : '#0F0F0F'} />
              <path
                d="M9 15.5L19 8L29 15.5"
                stroke={isDark ? '#0F0F0F' : '#FFFFFF'}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M11.5 18.5V29M17.5 18.5V29M11.5 23.75H17.5"
                stroke={isDark ? '#0F0F0F' : '#FFFFFF'}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M22 18.5V29H27.5"
                stroke={isDark ? '#0F0F0F' : '#FFFFFF'}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <h1 className="text-[28px] font-extrabold leading-none tracking-tight text-[#0F0F0F] dark:text-[#FFFFFF]">
              HomeLog
            </h1>
          </div>

          <div className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#6E42E5]">
            BY URBAN COMPANY
          </div>

          <p className="mt-3 max-w-md text-sm font-medium leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            Your home service diary. See what was fixed, check your 30 day warranty, and know when
            appliances need care.
          </p>
        </div>

        {/* Clear 3-Step Visual Guide */}
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-[#0F0F0F] dark:text-[#FFFFFF]">
          <span className="rounded-full border border-[#E4E4E7] bg-[#F8F8FA] px-3 py-1 dark:border-[#27272A] dark:bg-[#1F1F24]">
            1. Log a past UC visit
          </span>
          <span className="rounded-full border border-[#E4E4E7] bg-[#F8F8FA] px-3 py-1 dark:border-[#27272A] dark:bg-[#1F1F24]">
            2. Check warranty &amp; health
          </span>
          <span className="rounded-full border border-[#E4E4E7] bg-[#F8F8FA] px-3 py-1 dark:border-[#27272A] dark:bg-[#1F1F24]">
            3. Prep before booking
          </span>
        </div>

        {/* Compact Winter Hosting Strip */}
        <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#E4E4E7] bg-[#F8F8FA] px-4 py-1.5 text-xs font-medium text-[#52525B] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-[#A1A1AA]">
          <Snowflake className="h-3.5 w-3.5 shrink-0 text-[#6E42E5]" strokeWidth={1.5} />
          <span className="font-semibold text-[#0F0F0F] dark:text-[#FFFFFF]">
            Winter Hosting Check:
          </span>
          <span>Geyser heating, RO filters &amp; pre-guest deep cleaning.</span>
        </div>
      </div>
    </header>
  );
}
