import React, { useEffect, useRef, useState } from 'react';
import DispatchHeader from './components/DispatchHeader.jsx';
import PresetAndLoggerPanel from './components/PresetAndLoggerPanel.jsx';
import UpkeepRecallLedger from './components/UpkeepRecallLedger.jsx';
import PreVisitPreparationCard from './components/PreVisitPreparationCard.jsx';
import AgentToolLogDrawer from './components/AgentToolLogDrawer.jsx';
import { WinterSnowOverlay } from './components/WinterSnowOverlay.jsx';
import {
  DEMO_PRESETS,
  SERVICE_NAMES,
  evaluateHouseholdDeterministic,
  normalizeHouseholdSetup,
  normalizeServiceName,
  resolveCityTier,
} from './engine/lifecycleEngine.js';

function cloneServices(services) {
  return services.map((s) => ({
    ...s,
    serviceName: normalizeServiceName(s.serviceName),
  }));
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function readInitialTheme() {
  try {
    return localStorage.getItem('homelog-theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function readInitialSnow() {
  try {
    const saved = localStorage.getItem('homelog-show-snow');
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

const LEDGER_STORAGE_KEY = 'homelog-ledger-state-v1';
const REMINDERS_STORAGE_KEY = 'homelog-reminders-v1';

function readInitialLedgerState(initialPreset) {
  try {
    const raw = localStorage.getItem(LEDGER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.services) && parsed.services.length > 0) {
        const city = parsed.city || 'Bengaluru';
        return {
          activePresetId: parsed.activePresetId ?? null,
          householdSetup: normalizeHouseholdSetup(parsed.householdSetup),
          city,
          cityTier: resolveCityTier(parsed.cityTier || city),
          householdTag: parsed.householdTag || `${city} (${normalizeHouseholdSetup(parsed.householdSetup)})`,
          services: cloneServices(parsed.services),
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    activePresetId: initialPreset.id,
    householdSetup: initialPreset.householdSetup,
    city: initialPreset.city,
    cityTier: initialPreset.cityTier,
    householdTag: initialPreset.householdTag,
    services: cloneServices(initialPreset.services),
  };
}

function readInitialReminders() {
  try {
    const raw = localStorage.getItem(REMINDERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const initialPreset = DEMO_PRESETS[0];
  const [savedInitial] = useState(() => readInitialLedgerState(initialPreset));

  const [theme, setTheme] = useState(readInitialTheme);
  const [showSnow, setShowSnow] = useState(readInitialSnow);
  const [remindersMap, setRemindersMap] = useState(readInitialReminders);

  const [activePresetId, setActivePresetId] = useState(savedInitial.activePresetId);
  const [householdSetup, setHouseholdSetup] = useState(savedInitial.householdSetup);
  const [city, setCity] = useState(savedInitial.city);
  const [cityTier, setCityTier] = useState(savedInitial.cityTier);
  const [householdTag, setHouseholdTag] = useState(savedInitial.householdTag);
  const [services, setServices] = useState(savedInitial.services);

  const [isRunning, setIsRunning] = useState(false);
  const [latestResult, setLatestResult] = useState(() =>
    evaluateHouseholdDeterministic({
      householdSetup: savedInitial.householdSetup,
      city: savedInitial.city,
      cityTier: savedInitial.cityTier,
      householdTag: savedInitial.householdTag,
      services: savedInitial.services,
    })
  );
  const [sessionRuns, setSessionRuns] = useState([]);
  const [selectedUpcomingItem, setSelectedUpcomingItem] = useState(null);
  const didAutoInit = useRef(false);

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
      localStorage.setItem('homelog-show-snow', String(showSnow));
    } catch {
      // ignore storage errors
    }
  }, [showSnow]);

  useEffect(() => {
    try {
      localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(remindersMap));
    } catch {
      // ignore storage errors
    }
  }, [remindersMap]);

  useEffect(() => {
    try {
      localStorage.setItem(
        LEDGER_STORAGE_KEY,
        JSON.stringify({
          activePresetId,
          householdSetup,
          city,
          cityTier,
          householdTag,
          services,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [activePresetId, householdSetup, city, cityTier, householdTag, services]);

  async function executeAgent(payload) {
    setIsRunning(true);
    let data = null;

    try {
      const response = await fetch('/api/homelog-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        data = await response.json();
      }
    } catch {
      // Seamless local deterministic fallback if deployed strictly as static files
    }

    if (!data) {
      data = {
        ...evaluateHouseholdDeterministic(payload),
        engineMode: 'client-fallback',
      };
    }

    setLatestResult(data);
    setSessionRuns((prev) => [data, ...prev]);
    setSelectedUpcomingItem((prevSelected) => {
      if (!data.upcomingItems || data.upcomingItems.length === 0) return null;
      if (prevSelected) {
        const stillExists = data.upcomingItems.find((i) => i.id === prevSelected.id);
        if (stillExists) return stillExists;
      }
      return null;
    });
    setIsRunning(false);
  }

  useEffect(() => {
    if (didAutoInit.current) return;
    didAutoInit.current = true;
    executeAgent({
      householdSetup: savedInitial.householdSetup,
      city: savedInitial.city,
      cityTier: savedInitial.cityTier,
      householdTag: savedInitial.householdTag,
      services: savedInitial.services,
    });
  }, []);

  function handleSelectPreset(preset) {
    const cloned = cloneServices(preset.services);
    setActivePresetId(preset.id);
    setHouseholdSetup(preset.householdSetup);
    setCity(preset.city);
    setCityTier(preset.cityTier);
    setHouseholdTag(preset.householdTag);
    setServices(cloned);
    setSelectedUpcomingItem(null);

    executeAgent({
      householdSetup: preset.householdSetup,
      city: preset.city,
      cityTier: preset.cityTier,
      householdTag: preset.householdTag,
      services: cloned,
    });
  }

  function handleChangeHouseholdSetup(setup) {
    setActivePresetId(null);
    setHouseholdSetup(setup);
    setHouseholdTag(`${city} (${setup})`);
  }

  function handleChangeCity(nextCity) {
    const nextTier = resolveCityTier(nextCity);
    setActivePresetId(null);
    setCity(nextCity);
    setCityTier(nextTier);
    setHouseholdTag(`${nextCity} (${householdSetup})`);
  }

  function handleUpdateService(id, patch) {
    setActivePresetId(null);
    setHouseholdTag(`${city} (${householdSetup})`);
    setServices((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function handleAddService() {
    if (services.length >= 3) return;
    setActivePresetId(null);
    setHouseholdTag(`${city} (${householdSetup})`);
    const usedNames = new Set(services.map((s) => s.serviceName));
    const nextServiceName =
      SERVICE_NAMES.find((name) => !usedNames.has(name)) || SERVICE_NAMES[0];
    setServices((prev) => [
      ...prev,
      {
        id: `srv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        serviceName: nextServiceName,
        elapsedValue: 3,
        elapsedUnit: 'months',
        notes: '',
      },
    ]);
  }

  function handleRemoveService(id) {
    if (services.length <= 1) return;
    setActivePresetId(null);
    setServices((prev) => prev.filter((item) => item.id !== id));
  }

  function handleResetManual() {
    const blankServices = [
      {
        id: `srv-${Date.now()}`,
        serviceName: 'Split AC Service',
        elapsedValue: 2,
        elapsedUnit: 'weeks',
        notes: '',
      },
    ];
    setActivePresetId(null);
    setHouseholdSetup('Solo / Flatmates');
    setCity('Bengaluru');
    setCityTier('Tier-1 Metro');
    setHouseholdTag('Bengaluru (Solo / Flatmates)');
    setServices(blankServices);
    setSelectedUpcomingItem(null);
    executeAgent({
      householdSetup: 'Solo / Flatmates',
      city: 'Bengaluru',
      cityTier: 'Tier-1 Metro',
      householdTag: 'Bengaluru (Solo / Flatmates)',
      services: blankServices,
    });
  }

  function handleRunManualAgent() {
    executeAgent({
      householdSetup,
      city,
      cityTier,
      householdTag: householdTag || `${city} (${householdSetup})`,
      services,
    });
  }

  function handleSelectUpcomingItem(item) {
    setSelectedUpcomingItem(item);
    setTimeout(() => {
      const el = document.getElementById('pre-visit-preparation-card');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 50);
  }

  function handleToggleReminder(itemId) {
    setRemindersMap((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  }

  function handleExportCsv() {
    const header = [
      'Run_Timestamp',
      'Engine_Mode',
      'Household_Context',
      'Tool_Invoked',
      'Target_Service',
      'Decision_Status',
      'Execution_Detail',
    ];
    const rows = [header.join(',')];

    for (const run of sessionRuns) {
      for (const exec of run.toolExecutions || []) {
        rows.push(
          [
            escapeCsvCell(exec.timestamp || run.generatedAt),
            escapeCsvCell(run.engineMode),
            escapeCsvCell(run.householdContext?.householdTag),
            escapeCsvCell(exec.tool),
            escapeCsvCell(exec.target),
            escapeCsvCell(exec.status),
            escapeCsvCell(exec.detail),
          ].join(',')
        );
      }
    }

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'homelog-agent-tool-log.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[#F4F4F6] text-[#0F0F0F] dark:bg-[#09090B] dark:text-[#FFFFFF]">
      <WinterSnowOverlay showSnow={showSnow} theme={theme} />

      <DispatchHeader
        theme={theme}
        onChangeTheme={setTheme}
        showSnow={showSnow}
        onToggleSnow={() => setShowSnow((prev) => !prev)}
      />

      <main className="mx-auto flex w-full max-w-[720px] flex-col items-center gap-5 px-5 py-8">
        <PresetAndLoggerPanel
          activePresetId={activePresetId}
          householdSetup={householdSetup}
          city={city}
          services={services}
          isRunning={isRunning}
          showSnow={showSnow}
          theme={theme}
          onSelectPreset={handleSelectPreset}
          onChangeHouseholdSetup={handleChangeHouseholdSetup}
          onChangeCity={handleChangeCity}
          onUpdateService={handleUpdateService}
          onAddService={handleAddService}
          onRemoveService={handleRemoveService}
          onRunAgent={handleRunManualAgent}
          onResetManual={handleResetManual}
        />

        <UpkeepRecallLedger
          result={latestResult}
          selectedItemId={selectedUpcomingItem?.id || null}
          remindersMap={remindersMap}
          onToggleReminder={handleToggleReminder}
          onSelectUpcomingItem={handleSelectUpcomingItem}
        />

        <PreVisitPreparationCard
          selectedItem={selectedUpcomingItem}
          hasUpcomingItems={(latestResult?.upcomingItems?.length || 0) > 0}
          onClose={() => setSelectedUpcomingItem(null)}
        />

        <AgentToolLogDrawer
          sessionRuns={sessionRuns}
          latestResult={latestResult}
          onExportCsv={handleExportCsv}
        />
      </main>

      <footer className="border-t border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#16161A]">
        <div className="mx-auto flex max-w-[720px] flex-col items-center gap-1 px-5 py-6 text-center text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
          <span>Built for year-end hosting · No UC login, no promos, no auto-booking</span>
        </div>
      </footer>
    </div>
  );
}
