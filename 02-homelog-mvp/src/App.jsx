import React, { useEffect, useRef, useState } from 'react';
import DispatchHeader from './components/DispatchHeader.jsx';
import PresetAndLoggerPanel from './components/PresetAndLoggerPanel.jsx';
import UpkeepRecallLedger from './components/UpkeepRecallLedger.jsx';
import PreVisitPreparationCard from './components/PreVisitPreparationCard.jsx';
import AgentToolLogDrawer from './components/AgentToolLogDrawer.jsx';
import {
  DEMO_PRESETS,
  SERVICE_NAMES,
  evaluateHouseholdDeterministic,
} from './engine/lifecycleEngine.js';

function cloneServices(services) {
  return services.map((s) => ({ ...s }));
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function App() {
  const initialPreset = DEMO_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initialPreset.id);
  const [householdSetup, setHouseholdSetup] = useState(initialPreset.householdSetup);
  const [cityTier, setCityTier] = useState(initialPreset.cityTier);
  const [householdTag, setHouseholdTag] = useState(initialPreset.householdTag);
  const [services, setServices] = useState(() => cloneServices(initialPreset.services));

  const [isRunning, setIsRunning] = useState(false);
  const [latestResult, setLatestResult] = useState(() =>
    evaluateHouseholdDeterministic({
      householdSetup: initialPreset.householdSetup,
      cityTier: initialPreset.cityTier,
      householdTag: initialPreset.householdTag,
      services: initialPreset.services,
    })
  );
  const [sessionRuns, setSessionRuns] = useState([]);
  const [selectedUpcomingItem, setSelectedUpcomingItem] = useState(null);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const didAutoInit = useRef(false);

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
      data.agentSummary =
        data.upcomingItems.length === 0
          ? `Evaluated ${data.healthyItems.length} logged service${data.healthyItems.length === 1 ? '' : 's'}. All items remain inside healthy lifecycle windows; ${data.metrics.blockedNudgeCount} premature nudge${data.metrics.blockedNudgeCount === 1 ? ' was' : 's were'} blocked.`
          : `Evaluated ${data.healthyItems.length + data.upcomingItems.length} logged services: ${data.upcomingItems.length} entering preventive 30–60 day recall window and ${data.healthyItems.length} protected by anti-nudge guardrail.`;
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
      householdSetup: initialPreset.householdSetup,
      cityTier: initialPreset.cityTier,
      householdTag: initialPreset.householdTag,
      services: initialPreset.services,
    });
  }, []);

  function handleSelectPreset(preset) {
    const cloned = cloneServices(preset.services);
    setActivePresetId(preset.id);
    setHouseholdSetup(preset.householdSetup);
    setCityTier(preset.cityTier);
    setHouseholdTag(preset.householdTag);
    setServices(cloned);
    setSelectedUpcomingItem(null);

    executeAgent({
      householdSetup: preset.householdSetup,
      cityTier: preset.cityTier,
      householdTag: preset.householdTag,
      services: cloned,
    });
  }

  function handleChangeHouseholdSetup(setup) {
    setActivePresetId(null);
    setHouseholdSetup(setup);
    setHouseholdTag(`${cityTier} • ${setup}`);
  }

  function handleChangeCityTier(tier) {
    setActivePresetId(null);
    setCityTier(tier);
    setHouseholdTag(`${tier} • ${householdSetup}`);
  }

  function handleUpdateService(id, patch) {
    setActivePresetId(null);
    setHouseholdTag(`${cityTier} • ${householdSetup}`);
    setServices((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function handleAddService() {
    if (services.length >= 3) return;
    setActivePresetId(null);
    setHouseholdTag(`${cityTier} • ${householdSetup}`);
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
    setCityTier('Tier-1 Metro');
    setHouseholdTag('Tier-1 Metro • Solo / Flatmates');
    setServices(blankServices);
    setSelectedUpcomingItem(null);
    executeAgent({
      householdSetup: 'Solo / Flatmates',
      cityTier: 'Tier-1 Metro',
      householdTag: 'Tier-1 Metro • Solo / Flatmates',
      services: blankServices,
    });
  }

  function handleRunManualAgent() {
    executeAgent({
      householdSetup,
      cityTier,
      householdTag: householdTag || `${cityTier} • ${householdSetup}`,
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
    <div className="min-h-screen bg-[#F6F4EF] text-[#182026]">
      <DispatchHeader
        engineMode={latestResult?.engineMode}
        isRunning={isRunning}
        householdTag={latestResult?.householdContext?.householdTag}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <PresetAndLoggerPanel
          activePresetId={activePresetId}
          householdSetup={householdSetup}
          cityTier={cityTier}
          services={services}
          isRunning={isRunning}
          onSelectPreset={handleSelectPreset}
          onChangeHouseholdSetup={handleChangeHouseholdSetup}
          onChangeCityTier={handleChangeCityTier}
          onUpdateService={handleUpdateService}
          onAddService={handleAddService}
          onRemoveService={handleRemoveService}
          onRunAgent={handleRunManualAgent}
          onResetManual={handleResetManual}
        />

        <UpkeepRecallLedger
          result={latestResult}
          selectedItemId={selectedUpcomingItem?.id || null}
          onSelectUpcomingItem={handleSelectUpcomingItem}
        />

        <PreVisitPreparationCard
          selectedItem={selectedUpcomingItem}
          hasUpcomingItems={(latestResult?.upcomingItems?.length || 0) > 0}
          onClose={() => setSelectedUpcomingItem(null)}
        />

        <AgentToolLogDrawer
          isOpen={isLogOpen}
          onToggle={() => setIsLogOpen((v) => !v)}
          sessionRuns={sessionRuns}
          latestResult={latestResult}
          onExportCsv={handleExportCsv}
        />
      </main>
    </div>
  );
}
