import { useEffect, useState } from 'react';
import { DiscoveryDashboard } from './components/DiscoveryDashboard';
import { GoldenSetView } from './components/GoldenSetView';
import { Header, type ActiveTab } from './components/Header';

function resolveTabFromPath(pathname: string): ActiveTab {
  return pathname.startsWith('/golden-set') ? 'golden-set' : 'discovery';
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(() =>
    resolveTabFromPath(window.location.pathname)
  );

  useEffect(() => {
    const onPopState = () => {
      setActiveTab(resolveTabFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = (tab: ActiveTab) => {
    const nextPath = tab === 'golden-set' ? '/golden-set' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-alabaster text-slateink">
      <Header activeTab={activeTab} onNavigate={handleNavigate} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'discovery' ? <DiscoveryDashboard /> : <GoldenSetView />}
      </main>

      <footer className="mt-12 border-t border-hairline bg-ivory">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 font-mono text-[11px] text-slateink/65 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>HomeLog by UC · 01-discovery-engine · Modern Field Dispatch</span>
          <span>Scope: Customer-side 90-day retention levers (no pricing, discounts, or supply changes)</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
