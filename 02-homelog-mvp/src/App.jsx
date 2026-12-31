import React, { useEffect, useState } from 'react';
import DispatchHeader from './components/DispatchHeader.jsx';
import AgentToolLogDrawer from './components/AgentToolLogDrawer.jsx';
import { WinterSnowOverlay } from './components/WinterSnowOverlay.jsx';
import {
  CITIES,
  DEMO_PRESETS,
  HOUSEHOLD_SETUPS,
  SERVICE_NAMES,
  evaluateHouseholdDeterministic,
  normalizeHouseholdSetup,
  normalizeServiceName,
  resolveCityTier,
} from './engine/lifecycleEngine.js';

const LEDGER_STORAGE_KEY = 'homelog-ledger-state-v1';
const REMINDERS_STORAGE_KEY = 'homelog-reminders-v1';

function cloneServices(services) {
  return services.map((s) => ({
    ...s,
    serviceName: normalizeServiceName(s.serviceName),
  }));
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

function downloadIcsFile(item) {
  const daysUntilDue = Math.max(1, (item.remainingWeeks || 1) * 7);
  const dueDate = new Date(Date.now() + daysUntilDue * 86400000);
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = `${dueDate.getUTCFullYear()}${pad(dueDate.getUTCMonth() + 1)}${pad(dueDate.getUTCDate())}`;
  const summary = `HomeLog Check: ${item.serviceName}`;
  const desc = `Routine upkeep check for ${item.serviceName}. Self-check: ${item.checklist?.selfCheck || 'Inspect before scheduling.'} (Planning aid only, no auto-booking.)`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HomeLog by UC//EN',
    'BEGIN:VEVENT',
    `UID:homelog-${item.id || Date.now()}@urbancompany.local`,
    `DTSTAMP:${ymd}T090000Z`,
    `DTSTART;VALUE=DATE:${ymd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${desc.replace(/\n/g, ' ')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `homelog-${item.serviceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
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
  const [services, setServices] = useState(savedInitial.services);

  const [selectedItemId, setSelectedItemId] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [showLogSheet, setShowLogSheet] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptNotes, setReceiptNotes] = useState('Indoor coil cleaned, cooling verified at 24C');

  // Log a Service form state
  const [formSetup, setFormSetup] = useState(savedInitial.householdSetup);
  const [formCity, setFormCity] = useState(savedInitial.city);
  const [formServiceName, setFormServiceName] = useState(SERVICE_NAMES[0]);
  const [formElapsedValue, setFormElapsedValue] = useState(2);
  const [formElapsedUnit, setFormElapsedUnit] = useState('weeks');
  const [formNotes, setFormNotes] = useState('');

  const isDark = theme === 'dark';

  const latestResult = evaluateHouseholdDeterministic({
    householdSetup,
    city,
    cityTier,
    householdTag: `${city} (${householdSetup})`,
    services,
  });

  const allItems = [
    ...(latestResult.healthyItems || []).map((item) => ({ ...item, statusType: 'healthy' })),
    ...(latestResult.upcomingItems || []).map((item) => ({ ...item, statusType: 'upcoming' })),
  ];

  const selectedItem =
    allItems.find((item) => item.id === selectedItemId) || allItems[0] || null;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('homelog-theme', theme);
      localStorage.setItem('homelog-show-snow', String(showSnow));
      localStorage.setItem(
        LEDGER_STORAGE_KEY,
        JSON.stringify({ activePresetId, householdSetup, city, cityTier, services })
      );
      localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(remindersMap));
    } catch {
      // ignore storage errors
    }
  }, [theme, showSnow, activePresetId, householdSetup, city, cityTier, services, remindersMap]);

  function handleSelectPreset(preset) {
    setActivePresetId(preset.id);
    setHouseholdSetup(preset.householdSetup);
    setCity(preset.city);
    setCityTier(preset.cityTier);
    setServices(cloneServices(preset.services));
    setSelectedItemId(null);
  }

  function handleAddService(e) {
    e.preventDefault();
    const newEntry = {
      id: `svc-${Date.now()}`,
      serviceName: formServiceName,
      elapsedValue: Number(formElapsedValue) || 1,
      elapsedUnit: formElapsedUnit,
      notes: formNotes.trim(),
    };
    setActivePresetId(null);
    setHouseholdSetup(formSetup);
    setCity(formCity);
    setCityTier(resolveCityTier(formCity));
    setServices((prev) => [newEntry, ...prev].slice(0, 3));
    setShowLogSheet(false);
    setFormNotes('');
    setSelectedItemId(null);
  }

  function toggleReminder(serviceName) {
    setRemindersMap((prev) => ({
      ...prev,
      [serviceName]: !prev[serviceName],
    }));
  }

  function handleExportCsv() {
    const rows = latestResult.toolExecutions || [];
    const header = ['Tool', 'Service', 'Status', 'Detail'];
    const csvRows = [
      header.join(','),
      ...rows.map((r) =>
        [r.toolName || r.tool || '', r.serviceName || '', r.status || 'ok', r.detail || r.summary || '']
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'homelog-guardrail-log.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? 'bg-[#0F0F0F] text-white' : 'bg-[#F4F4F6] text-[#0F0F0F]'
      }`}
    >
      <WinterSnowOverlay showSnow={showSnow} theme={theme} />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[390px] flex-col sm:my-6 sm:min-h-[844px] sm:rounded-[28px] sm:border sm:border-[#E4E4E7] sm:shadow-sm dark:sm:border-[#27272A] overflow-hidden">
        {/* Compact Host-App Header Chrome */}
        <header
          className={`flex items-center justify-between px-4 py-3 border-b ${
            isDark ? 'bg-[#17171A] border-[#27272A]' : 'bg-white border-[#E4E4E7]'
          }`}
        >
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-extrabold ${
                isDark ? 'bg-white text-[#0F0F0F]' : 'bg-[#0F0F0F] text-white'
              }`}
            >
              HL
            </div>
            <div>
              <div className="text-sm font-extrabold leading-none">HomeLog</div>
              <div className="text-[9px] font-bold tracking-[0.14em] text-[#6E42E5] uppercase mt-0.5">
                BY URBAN COMPANY
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowSnow((s) => !s)}
              className={`px-2 py-1 rounded-full text-[11px] font-semibold border ${
                isDark ? 'border-[#27272A] text-zinc-300' : 'border-[#E4E4E7] text-zinc-600'
              }`}
            >
              {showSnow ? 'hide snow' : 'snow'}
            </button>
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className={`px-2 py-1 rounded-full text-[11px] font-semibold border ${
                isDark ? 'border-[#27272A] text-zinc-300' : 'border-[#E4E4E7] text-zinc-600'
              }`}
            >
              {isDark ? 'Light' : 'Dark'}
            </button>
          </div>
        </header>

        <div className="flex-1 px-4 py-4 space-y-4">

        {activeTab === 'home' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setActiveTab('homelog')}
              className={`w-full text-center rounded-2xl border p-6 transition-colors ${
                isDark
                  ? 'bg-[#17171A] border-[#6E42E5] hover:bg-[#1F1F24]'
                  : 'bg-white border-[#6E42E5] hover:bg-[#F3EFFE]/40'
              }`}
            >
              <div className="mx-auto mb-3 w-10 h-10 rounded-xl bg-[#0F0F0F] text-white flex items-center justify-center text-sm font-extrabold">
                HL
              </div>
              <div className="text-base font-extrabold">HomeLog by Urban Company</div>
              <p className={`text-xs mt-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                Your private post-service home diary, upkeep timing &amp; prep checklists.
              </p>
              <span className="inline-block mt-3 px-4 py-1.5 rounded-full text-xs font-bold bg-[#6E42E5] text-white">
                Open HomeLog
              </span>
            </button>

            <div
              className={`rounded-2xl border p-4 ${
                isDark ? 'bg-[#17171A] border-[#27272A]' : 'bg-white border-[#E4E4E7]'
              }`}
            >
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
                Popular Services in {city}
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
                {['Split AC Service', 'RO Water Purifier', 'Bathroom Deep Clean', 'Salon at Home'].map((svc) => (
                  <button
                    key={svc}
                    type="button"
                    onClick={() => setActiveTab('homelog')}
                    className={`p-3 rounded-xl border text-left ${
                      isDark ? 'bg-[#0F0F0F] border-[#27272A]' : 'bg-[#F4F4F6] border-[#E4E4E7]'
                    }`}
                  >
                    {svc}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="space-y-3">
            <div
              className={`rounded-2xl border p-5 ${
                isDark ? 'bg-[#17171A] border-[#27272A]' : 'bg-white border-[#E4E4E7]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-extrabold">Split AC Foam-Jet Service</span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#15803D]">
                  Completed
                </span>
              </div>
              <p className={`text-xs mb-4 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                UC Booking #UC-84920 • {city}
              </p>
              <button
                type="button"
                onClick={() => setShowReceiptModal(true)}
                className={`w-full py-2.5 rounded-full text-xs font-bold ${
                  isDark ? 'bg-white text-[#0F0F0F]' : 'bg-[#0F0F0F] text-white'
                }`}
              >
                Save Visit to HomeLog
              </button>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div
            className={`rounded-2xl border p-5 space-y-3 ${
              isDark ? 'bg-[#17171A] border-[#27272A]' : 'bg-white border-[#E4E4E7]'
            }`}
          >
            <div className="text-base font-extrabold">Household Profile</div>
            <div className="text-xs">
              <span className="font-semibold">City:</span> {city}
            </div>
            <div className="text-xs">
              <span className="font-semibold">Household Setup:</span> {householdSetup}
            </div>
            <div className="text-xs text-zinc-500">
              Private to your home diary. Zero auto-booking, zero promo spam.
            </div>
          </div>
        )}

        {activeTab === 'homelog' && (
        <>
        {!selectedItemId ? (
          <div className="text-center pb-1">
            <div className="text-base font-extrabold tracking-tight">HomeLog</div>
            <div className="text-[10px] font-bold tracking-[0.16em] text-[#6E42E5] uppercase">
              BY URBAN COMPANY
            </div>
            <p className={`text-[11px] mt-0.5 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Your private home diary
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between pb-1">
            <button
              type="button"
              onClick={() => setSelectedItemId(null)}
              className="inline-flex items-center gap-1 text-xs font-bold"
            >
              ← {selectedItem?.serviceName}
            </button>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F3EFFE] text-[#6E42E5]">
              Help
            </span>
          </div>
        )}
        {/* MASTER (Asset Selector Pills) -> DETAIL (Selected Asset State) */}
        <div className="space-y-4">
          <div
            data-snow-surface="true"
            className={`rounded-2xl border p-5 ${
              isDark ? 'bg-[#17171A] border-[#27272A]' : 'bg-white border-[#E4E4E7]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                  isDark
                    ? 'bg-[#0F0F0F] border-[#27272A] text-zinc-300'
                    : 'bg-[#F4F4F6] border-[#E4E4E7] text-zinc-700'
                }`}
              >
                {city} • {householdSetup}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowReceiptModal(true)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    isDark
                      ? 'bg-[#0F0F0F] border-[#27272A] text-zinc-200 hover:border-zinc-600'
                      : 'bg-[#F4F4F6] border-[#E4E4E7] text-[#0F0F0F] hover:border-zinc-300'
                  }`}
                >
                  Post-Booking
                </button>
                <button
                  type="button"
                  onClick={() => setShowLogSheet(true)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                    isDark
                      ? 'bg-white text-[#0F0F0F] hover:bg-zinc-200'
                      : 'bg-[#0F0F0F] text-white hover:bg-zinc-800'
                  }`}
                >
                  + Log a Service
                </button>
              </div>
            </div>

            {/* 1-Click Sample Household Switcher */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              {DEMO_PRESETS.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-colors ${
                      active
                        ? 'border-[#6E42E5] bg-[#F3EFFE] text-[#5B21B6]'
                        : isDark
                        ? 'border-[#27272A] bg-[#0F0F0F] text-zinc-300 hover:border-zinc-600'
                        : 'border-[#E4E4E7] bg-[#F4F4F6] text-zinc-700 hover:border-zinc-300'
                    }`}
                  >
                    {preset.shortLabel || preset.title}
                  </button>
                );
              })}
            </div>

            {/* Master Asset Selector Pills */}
            <div className="flex flex-wrap gap-2">
              {allItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                const isHealthy = item.statusType === 'healthy';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItemId(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                      isSelected
                        ? isDark
                          ? 'bg-white text-[#0F0F0F] border-white'
                          : 'bg-[#0F0F0F] text-white border-[#0F0F0F]'
                        : isDark
                        ? 'bg-[#0F0F0F] border-[#27272A] text-zinc-300 hover:border-zinc-600'
                        : 'bg-[#F4F4F6] border-[#E4E4E7] text-zinc-700 hover:border-zinc-300'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isHealthy ? 'bg-[#16A34A]' : 'bg-[#6E42E5]'
                      }`}
                    />
                    {item.serviceName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Asset Detail Card */}
          {selectedItem && (
            <div
              className={`rounded-2xl border p-5 ${
                isDark ? 'bg-[#17171A] border-[#27272A]' : 'bg-white border-[#E4E4E7]'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h2 className="text-base font-extrabold tracking-tight">{selectedItem.serviceName}</h2>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    {city} • {householdSetup}
                  </p>
                </div>
                {selectedItem.statusType === 'healthy' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                    Healthy
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F3EFFE] text-[#5B21B6] border border-[#DDD6FE]">
                    Follow-Up Open
                  </span>
                )}
              </div>

              {selectedItem.statusType === 'healthy' ? (
                <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#15803D] text-xs font-medium mb-3">
                  Healthy: No Service Needed Yet (~{selectedItem.remainingWeeks} weeks remaining before next routine check).
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-[#F3EFFE] border border-[#DDD6FE] text-[#5B21B6] text-xs font-medium mb-3">
                  Routine upkeep window is open. {selectedItem.preventiveReason}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <div
                  className={`p-3 rounded-xl border ${
                    isDark ? 'bg-[#0F0F0F] border-[#27272A]' : 'bg-[#F4F4F6] border-[#E4E4E7]'
                  }`}
                >
                  <div className={`text-[10px] font-semibold uppercase ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    Last Serviced
                  </div>
                  <div className="text-xs font-bold mt-0.5 tabular-nums">
                    {selectedItem.elapsedWeeks} weeks ago
                  </div>
                </div>
                <div
                  className={`p-3 rounded-xl border ${
                    isDark ? 'bg-[#0F0F0F] border-[#27272A]' : 'bg-[#F4F4F6] border-[#E4E4E7]'
                  }`}
                >
                  <div className={`text-[10px] font-semibold uppercase ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    {selectedItem.statusType === 'healthy' ? 'Next Routine Check' : 'Cycle Target'}
                  </div>
                  <div className="text-xs font-bold mt-0.5 tabular-nums">
                    {selectedItem.statusType === 'healthy'
                      ? `In ~${selectedItem.remainingWeeks} weeks`
                      : `Every ${selectedItem.recommendedIntervalWeeks} weeks`}
                  </div>
                </div>
              </div>

              {selectedItem.notes && (
                <div
                  className={`p-3 rounded-xl border mb-3 ${
                    isDark ? 'bg-[#0F0F0F] border-[#27272A]' : 'bg-[#F4F4F6] border-[#E4E4E7]'
                  }`}
                >
                  <div className={`text-[10px] font-semibold uppercase mb-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    Your Visit Notes
                  </div>
                  <p className="text-xs">{selectedItem.notes}</p>
                </div>
              )}

              {/* Opt-in Reminder & Calendar Export */}
              <div
                className={`p-3.5 rounded-xl border space-y-2.5 ${
                  isDark ? 'bg-[#0F0F0F] border-[#27272A]' : 'bg-[#F4F4F6] border-[#E4E4E7]'
                }`}
              >
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-xs font-semibold">
                    Remind me 1 week before due (no promos)
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(remindersMap[selectedItem.serviceName])}
                    onChange={() => toggleReminder(selectedItem.serviceName)}
                    className="h-4 w-4 accent-[#6E42E5]"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => downloadIcsFile(selectedItem)}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                    isDark
                      ? 'bg-[#17171A] border-[#27272A] text-white hover:bg-[#27272A]'
                      : 'bg-white border-[#E4E4E7] text-[#0F0F0F] hover:bg-zinc-50'
                  }`}
                >
                  Add Calendar Check (.ics)
                </button>
              </div>

              {/* 4-Point Pre-Visit Checklist attached directly inside the due/upkeep state */}
              {selectedItem.statusType === 'upcoming' && selectedItem.checklist && (
                <div className="mt-4 pt-4 border-t border-[#E4E4E7] dark:border-[#27272A]">
                  <h3 className="text-sm font-extrabold mb-2.5">Before You Schedule</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div
                      className={`p-3 rounded-xl border ${
                        isDark ? 'bg-[#0F0F0F] border-[#27272A]' : 'bg-[#F4F4F6] border-[#E4E4E7]'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-[#6E42E5] mb-1">1. Quick DIY Check</div>
                      <p className="text-xs leading-relaxed">{selectedItem.checklist.selfCheck}</p>
                    </div>
                    <div
                      className={`p-3 rounded-xl border ${
                        isDark ? 'bg-[#0F0F0F] border-[#27272A]' : 'bg-[#F4F4F6] border-[#E4E4E7]'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-[#6E42E5] mb-1">2. Realistic Duration</div>
                      <p className="text-xs leading-relaxed">{selectedItem.checklist.duration}</p>
                    </div>
                    <div
                      className={`p-3 rounded-xl border ${
                        isDark ? 'bg-[#0F0F0F] border-[#27272A]' : 'bg-[#F4F4F6] border-[#E4E4E7]'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-[#6E42E5] mb-1">3. Parts to Verify</div>
                      <p className="text-xs leading-relaxed">{selectedItem.checklist.partsToVerify}</p>
                    </div>
                    <div
                      className={`p-3 rounded-xl border ${
                        isDark ? 'bg-[#0F0F0F] border-[#27272A]' : 'bg-[#F4F4F6] border-[#E4E4E7]'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-[#6E42E5] mb-1">4. Planning Only</div>
                      <p className="text-xs leading-relaxed">
                        Zero auto-booking, zero promos. Open Urban Company only when you decide to book.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Collapsed Guardrail Log */}
        <div className="mt-4">
          <AgentToolLogDrawer
            sessionRuns={[latestResult]}
            latestResult={latestResult}
            onExportCsv={handleExportCsv}
          />
        </div>
        </>
        )}
        </div>

        {/* Interactive Native UC Bottom Navigation */}
        <nav
          aria-label="Urban Company navigation"
          className={`grid grid-cols-4 border-t py-2 text-center text-[10px] font-semibold ${
            isDark ? 'bg-[#17171A] border-[#27272A] text-zinc-400' : 'bg-white border-[#E4E4E7] text-zinc-500'
          }`}
        >
          {[
            { id: 'home', label: 'Home' },
            { id: 'bookings', label: 'Bookings' },
            { id: 'homelog', label: 'HomeLog' },
            { id: 'profile', label: 'Profile' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-1 transition-colors ${
                activeTab === tab.id ? 'font-bold text-[#6E42E5]' : ''
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Screen 1: Post-Booking Receipt Entry Modal */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className={`w-full max-w-[430px] rounded-t-2xl sm:rounded-2xl border p-6 ${
              isDark ? 'bg-[#17171A] border-[#27272A] text-white' : 'bg-white border-[#E4E4E7] text-[#0F0F0F]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0]">
                Service Completed
              </span>
              <button
                type="button"
                onClick={() => setShowReceiptModal(false)}
                className="text-sm font-bold px-2 py-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                ✕
              </button>
            </div>

            <div
              className={`p-4 rounded-xl border mb-4 ${
                isDark ? 'bg-[#0F0F0F] border-[#27272A]' : 'bg-[#F4F4F6] border-[#E4E4E7]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Split AC Foam-Jet Service</span>
                <span className="text-xs font-bold text-[#15803D]">Paid</span>
              </div>
              <p className={`text-xs mt-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                UC Booking #UC-84920 • {city}
              </p>
            </div>

            <label className="block text-xs font-bold mb-1.5">Save to HomeLog (Visit Notes)</label>
            <textarea
              rows={2}
              value={receiptNotes}
              onChange={(e) => setReceiptNotes(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border text-xs mb-4 ${
                isDark ? 'bg-[#0F0F0F] border-[#27272A] text-white' : 'bg-[#F4F4F6] border-[#E4E4E7] text-[#0F0F0F]'
              }`}
            />

            <button
              type="button"
              onClick={() => {
                const newEntry = {
                  id: `svc-${Date.now()}`,
                  serviceName: 'Split AC Service',
                  elapsedValue: 0,
                  elapsedUnit: 'weeks',
                  notes: receiptNotes.trim(),
                };
                setActivePresetId(null);
                setServices((prev) => [newEntry, ...prev].slice(0, 3));
                setSelectedItemId(newEntry.id);
                setShowReceiptModal(false);
              }}
              className={`w-full py-2.5 rounded-full text-xs font-bold transition-colors ${
                isDark ? 'bg-white text-[#0F0F0F] hover:bg-zinc-200' : 'bg-[#0F0F0F] text-white hover:bg-zinc-800'
              }`}
            >
              Save Visit to HomeLog
            </button>
          </div>
        </div>
      )}

      {/* Screen 3: Log a Service Modal Sheet */}
      {showLogSheet && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className={`w-full max-w-[520px] rounded-t-2xl sm:rounded-2xl border p-6 ${
              isDark ? 'bg-[#17171A] border-[#27272A] text-white' : 'bg-white border-[#E4E4E7] text-[#0F0F0F]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-extrabold">Log a Service</h2>
              <button
                type="button"
                onClick={() => setShowLogSheet(false)}
                className="text-sm font-bold px-2 py-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                ✕
              </button>
            </div>

            <div
              className={`p-3 rounded-xl border text-xs mb-4 ${
                isDark ? 'bg-[#0F0F0F] border-[#27272A] text-zinc-300' : 'bg-[#F4F4F6] border-[#E4E4E7] text-zinc-600'
              }`}
            >
              Private to your home diary. Zero auto-booking, zero promo spam.
            </div>

            <form onSubmit={handleAddService} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1.5">Household Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {HOUSEHOLD_SETUPS.map((setup) => {
                    const active = formSetup === setup;
                    return (
                      <button
                        key={setup}
                        type="button"
                        onClick={() => setFormSetup(setup)}
                        className={`px-2 py-2 rounded-xl text-[11px] font-semibold border text-center transition-colors ${
                          active
                            ? isDark
                              ? 'bg-white text-[#0F0F0F] border-white'
                              : 'bg-[#0F0F0F] text-white border-[#0F0F0F]'
                            : isDark
                            ? 'bg-[#0F0F0F] border-[#27272A] text-zinc-300'
                            : 'bg-[#F4F4F6] border-[#E4E4E7] text-zinc-700'
                        }`}
                      >
                        {setup}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">City</label>
                  <select
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-medium ${
                      isDark ? 'bg-[#0F0F0F] border-[#27272A] text-white' : 'bg-[#F4F4F6] border-[#E4E4E7] text-[#0F0F0F]'
                    }`}
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Completed</label>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      min="1"
                      max="52"
                      value={formElapsedValue}
                      onChange={(e) => setFormElapsedValue(e.target.value)}
                      className={`w-16 px-2.5 py-2 rounded-xl border text-xs font-medium ${
                        isDark ? 'bg-[#0F0F0F] border-[#27272A] text-white' : 'bg-[#F4F4F6] border-[#E4E4E7] text-[#0F0F0F]'
                      }`}
                    />
                    <select
                      value={formElapsedUnit}
                      onChange={(e) => setFormElapsedUnit(e.target.value)}
                      className={`flex-1 px-2 py-2 rounded-xl border text-xs font-medium ${
                        isDark ? 'bg-[#0F0F0F] border-[#27272A] text-white' : 'bg-[#F4F4F6] border-[#E4E4E7] text-[#0F0F0F]'
                      }`}
                    >
                      <option value="weeks">weeks ago</option>
                      <option value="months">months ago</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">UC Service Category (12 Core Services)</label>
                <select
                  value={formServiceName}
                  onChange={(e) => setFormServiceName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-medium ${
                    isDark ? 'bg-[#0F0F0F] border-[#27272A] text-white' : 'bg-[#F4F4F6] border-[#E4E4E7] text-[#0F0F0F]'
                  }`}
                >
                  {SERVICE_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Visit Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g., Indoor coil cleaned, cooling verified at 24C"
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${
                    isDark ? 'bg-[#0F0F0F] border-[#27272A] text-white' : 'bg-[#F4F4F6] border-[#E4E4E7] text-[#0F0F0F]'
                  }`}
                />
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 rounded-full text-xs font-bold transition-colors ${
                  isDark ? 'bg-white text-[#0F0F0F] hover:bg-zinc-200' : 'bg-[#0F0F0F] text-white hover:bg-zinc-800'
                }`}
              >
                Save &amp; Check Home
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
