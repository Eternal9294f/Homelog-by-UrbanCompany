import { useEffect, useState } from 'react';
import { DiscoveryDashboard } from './components/DiscoveryDashboard';
import { GoldenSetView } from './components/GoldenSetView';
import { Header, type ActiveTab } from './components/Header';
import { WinterSnowOverlay, type ThemeMode } from './components/WinterSnowOverlay';

function resolveTabFromPath(pathname: string): ActiveTab {
  return pathname.startsWith('/golden-set') ? 'golden-set' : 'discovery';
}

function readInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem('homelog-theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function readInitialSnow(): boolean {
  try {
    const saved = localStorage.getItem('uc-discovery-show-snow');
    return saved === null ? false : saved === 'true';
  } catch {
    return false;
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(() =>
    resolveTabFromPath(window.location.pathname)
  );
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [showSnow, setShowSnow] = useState<boolean>(readInitialSnow);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('homelog-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('uc-discovery-show-snow', String(showSnow));
    } catch {
      // ignore storage errors
    }
  }, [showSnow]);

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
    <div className="min-h-screen bg-canvas text-jet">
      <WinterSnowOverlay showSnow={showSnow} theme={theme} />

      <Header
        activeTab={activeTab}
        onNavigate={handleNavigate}
        theme={theme}
        onChangeTheme={setTheme}
        showSnow={showSnow}
        onToggleSnow={() => setShowSnow((prev) => !prev)}
      />

      <main className="mx-auto max-w-5xl px-6 py-8">
        {activeTab === 'discovery' ? (
          <DiscoveryDashboard showSnow={showSnow} theme={theme} />
        ) : (
          <GoldenSetView />
        )}
      </main>

      <footer className="mt-12 border-t border-uchairline bg-surface">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-6 py-5 text-xs font-medium text-mutedink sm:flex-row sm:items-center sm:justify-between">
          <span>HomeLog by UC · Repeat Discovery &amp; Evaluation Studio</span>
          <span>Customer-side retention levers only · Zero discounts, zero supply changes</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
