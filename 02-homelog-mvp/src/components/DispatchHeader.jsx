import React from 'react';
import { Moon, Snowflake, Sun, X } from 'lucide-react';

export default function DispatchHeader({ theme, onChangeTheme, showSnow, onToggleSnow }) {
  const isDark = theme === 'dark';

  return (
    <header className="w-full border-b border-[#EBEBED] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#0F0F0F]">
      <div className="mx-auto flex max-w-[720px] flex-col items-center px-5 pt-6 pb-8 text-center">
        {/* Top-Right Controls: Light/Dark Switcher + Hide/Show Snow Pill */}
        <div className="mb-6 flex w-full flex-wrap items-center justify-center gap-2 sm:justify-end">
          <div
            role="group"
            aria-label="Theme switcher"
            className="inline-flex items-center rounded-full border border-[#EBEBED] bg-[#F7F7F8] p-0.5 dark:border-[#27272A] dark:bg-[#17171A]"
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
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EBEBED] bg-[#F7F7F8]/90 px-3 py-1.5 text-xs font-semibold text-[#0F0F0F] backdrop-blur-sm transition-colors hover:border-[#6E42E5] dark:border-[#27272A] dark:bg-[#17171A]/90 dark:text-[#FFFFFF]"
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

            <div className="flex items-center gap-2">
              <h1 className="text-[24px] font-extrabold leading-none tracking-tight text-[#0F0F0F] dark:text-[#FFFFFF]">
                HomeLog
              </h1>
              <span className="rounded-full border border-[#EBEBED] bg-[#F7F7F8] px-2.5 py-0.5 text-xs font-semibold text-[#52525B] dark:border-[#27272A] dark:bg-[#17171A] dark:text-[#A1A1AA]">
                by UC
              </span>
            </div>
          </div>

          <p className="mt-3 text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]">
            Private home service history, 30-day warranty &amp; upkeep reminders — zero spam.
          </p>
        </div>

        {/* Understated Year-End Holiday & Winter Home-Readiness Pill */}
        <div className="w-full rounded-xl border border-[#EBEBED] bg-[#F7F7F8] px-4 py-3 text-center dark:border-[#27272A] dark:bg-[#17171A]">
          <div className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#EBEBED] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#0F0F0F] dark:border-[#27272A] dark:bg-[#0F0F0F] dark:text-[#FFFFFF]">
            <Snowflake className="h-3.5 w-3.5 text-[#6E42E5]" strokeWidth={1.5} />
            <span>Winter &amp; Holiday Hosting Check</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            Keep year-end hosting effortless: track geyser heating efficiency, RO water quality for
            holiday guests, and pre-guest deep cleaning in one quiet place.
          </p>
        </div>
      </div>
    </header>
  );
}
