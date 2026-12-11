import { Compass, FlaskConical, Moon, Snowflake, Sun, X } from 'lucide-react';
import type { ThemeMode } from './WinterSnowOverlay';

export type ActiveTab = 'discovery' | 'golden-set';

interface HeaderProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  showSnow: boolean;
  onToggleSnow: () => void;
}

export function Header({
  activeTab,
  onNavigate,
  theme,
  onChangeTheme,
  showSnow,
  onToggleSnow,
}: HeaderProps) {
  const isDark = theme === 'dark';

  return (
    <header className="border-b border-uchairline bg-canvas">
      <div className="mx-auto max-w-5xl px-6 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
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
                <span className="text-[22px] font-extrabold tracking-tight text-jet">HomeLog</span>
                <span className="rounded-full border border-uchairline bg-surface px-2.5 py-0.5 text-xs font-semibold text-mutedink">
                  by UC
                </span>
              </div>
            </div>

            <h1 className="mt-3 text-xl font-bold tracking-tight text-jet sm:text-2xl">
              90-Day Repeat Discovery &amp; Evaluation Studio
            </h1>
            <p className="mt-1 text-sm text-mutedink">
              Bias-mitigated feedback discovery isolating silent churn levers while excluding
              pricing, promos, and service supply.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Light / Dark Theme Switcher + Hide/Show Snow Pill */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Theme switcher"
                className="inline-flex items-center rounded-full border border-uchairline bg-surface p-0.5"
              >
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  aria-pressed={!isDark}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    !isDark
                      ? 'bg-[#0F0F0F] text-[#FFFFFF]'
                      : 'text-mutedink hover:text-jet'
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
                      : 'text-mutedink hover:text-jet'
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
                className="inline-flex items-center gap-1.5 rounded-full border border-uchairline bg-surface/90 px-3 py-1.5 text-xs font-semibold text-jet backdrop-blur-sm transition-colors hover:border-ucindigo"
              >
                {showSnow ? (
                  <>
                    <span>hide snow</span>
                    <X className="h-3.5 w-3.5 text-ucindigo" strokeWidth={1.75} />
                  </>
                ) : (
                  <>
                    <span>show snow</span>
                    <Snowflake className="h-3.5 w-3.5 text-ucindigo" strokeWidth={1.5} />
                  </>
                )}
              </button>
            </div>

            <nav
              aria-label="Primary sections"
              className="flex items-center gap-1.5 rounded-xl border border-uchairline bg-surface p-1.5"
            >
              <button
                type="button"
                onClick={() => onNavigate('discovery')}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors ${
                  activeTab === 'discovery'
                    ? 'bg-ucindigo text-[#FFFFFF]'
                    : 'text-mutedink hover:bg-canvas hover:text-jet'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Discovery Insights</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('golden-set')}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors ${
                  activeTab === 'golden-set'
                    ? 'bg-ucindigo text-[#FFFFFF]'
                    : 'text-mutedink hover:bg-canvas hover:text-jet'
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5" />
                <span>Golden Set Audit (20)</span>
              </button>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
