import { Compass, FlaskConical } from 'lucide-react';

export type ActiveTab = 'discovery' | 'golden-set';

interface HeaderProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
}

export function Header({ activeTab, onNavigate }: HeaderProps) {
  return (
    <header className="border-b border-hairline bg-ivory">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-glacier">
              <span className="inline-block border border-glacier/30 bg-glacier/10 px-2 py-0.5 rounded">
                HomeLog by UC
              </span>
              <span className="text-slateink/50">/</span>
              <span className="text-slateink/70">
                Associate PM (Consumer Growth) · Field Dispatch
              </span>
            </div>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-slateink sm:text-4xl">
              UC Repeat Discovery Engine &amp; Golden Set Evaluator
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slateink/75">
              Bias-mitigated discovery pipeline isolating why satisfied first-time core-service
              customers lapse silently within 90 days—strictly filtering out pricing, discounts,
              pro supply, InstaHelp, and refund disputes.
            </p>
          </div>

          <nav
            aria-label="Primary sections"
            className="flex items-center gap-2 self-start rounded border border-hairline bg-alabaster p-1 lg:self-end"
          >
            <button
              type="button"
              onClick={() => onNavigate('discovery')}
              className={`flex items-center gap-2 rounded px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors ${
                activeTab === 'discovery'
                  ? 'bg-glacier text-ivory'
                  : 'text-slateink/75 hover:bg-limestone hover:text-slateink'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Discovery Engine</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('golden-set')}
              className={`flex items-center gap-2 rounded px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors ${
                activeTab === 'golden-set'
                  ? 'bg-glacier text-ivory'
                  : 'text-slateink/75 hover:bg-limestone hover:text-slateink'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Golden Set (/golden-set)</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
