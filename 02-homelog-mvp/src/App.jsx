import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Bug,
  CalendarCheck,
  Droplets,
  Flame,
  HelpCircle,
  Home,
  Scissors,
  Sparkles,
  User,
  Utensils,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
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

  const [activeTab, setActiveTab] = useState('home');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [showLogSheet, setShowLogSheet] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [tourStep, setTourStep] = useState(null);
  const [receiptNotes, setReceiptNotes] = useState('Indoor coil cleaned, cooling verified at 24C');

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

  const selectedItem = allItems.find((item) => item.id === selectedItemId) || null;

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
  }, [theme, showSnow, activePresetId, householdSetup, city, cityTier, services, remindersMap, isDark]);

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
    setSelectedItemId(newEntry.id);
    setActiveTab('homelog');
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

  const bandClass = isDark ? 'h-2 bg-[#1F1F24]' : 'h-2 bg-[#F5F5F7]';
  const sectionClass = isDark ? 'bg-[#17171A]' : 'bg-white';
  const borderClass = isDark ? 'border-[#27272A]' : 'border-[#EBEBED]';

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? 'bg-[#09090B] text-white' : 'bg-[#ECEEF2] text-[#0F0F0F]'
      }`}
    >
      <WinterSnowOverlay showSnow={showSnow} theme={theme} />

      <div className="relative z-10 mx-auto max-w-5xl lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center lg:px-6 lg:py-8">
        {/* Left Evaluator Brief (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-5 flex-col items-center text-center space-y-6">
          <div className="flex flex-col items-center gap-2.5">
            <svg
              width="48"
              height="48"
              viewBox="0 0 38 38"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="HomeLog by UC logo"
              className="shrink-0"
            >
              <rect width="38" height="38" rx="10" fill={isDark ? '#FFFFFF' : '#0F0F0F'} />
              <path d="M9 15.5L19 8L29 15.5" stroke={isDark ? '#0F0F0F' : '#FFFFFF'} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M11.5 18.5V29M17.5 18.5V29M11.5 23.75H17.5" stroke={isDark ? '#0F0F0F' : '#FFFFFF'} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M22 18.5V29H27.5" stroke={isDark ? '#0F0F0F' : '#FFFFFF'} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <div className="text-2xl font-extrabold leading-none tracking-tight">HomeLog</div>
              <div className="text-[11px] font-bold tracking-[0.18em] text-[#6E42E5] uppercase mt-1.5">
                BY URBAN COMPANY
              </div>
            </div>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight leading-snug">
            Never forget when your AC, RO, or geyser was last serviced.
          </h1>
          <p className={`text-base leading-relaxed ${isDark ? 'text-zinc-300' : 'text-zinc-600'}`}>
            After a home service finishes, most people forget what was fixed or when routine care is due again. HomeLog keeps a simple private diary inside Urban Company.
          </p>

          <div
            className={`w-full rounded-2xl border p-6 text-left space-y-3 ${
              isDark ? 'bg-[#17171A] border-[#27272A]' : 'bg-white border-[#E4E4E7]'
            }`}
          >
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#6E42E5]">
              How to Test (3 Steps)
            </div>
            <ol className={`space-y-2.5 text-sm leading-relaxed list-decimal list-inside ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
              <li>
                Tap <strong>Open Home Diary</strong> (or <strong>HomeLog</strong> at the bottom) to see your home&apos;s saved services.
              </li>
              <li>
                Switch sample homes or tap <strong>+ Log a Service</strong> to add any of 12 home services.
              </li>
              <li>
                Tap any service to see if it&apos;s still <strong>Healthy</strong> or due soon, set a reminder, or view <strong>Before You Schedule</strong> tips.
              </li>
            </ol>
          </div>

          <div className="inline-flex items-center justify-center rounded-full bg-[#0F0F0F] px-5 py-2.5 text-xs font-bold text-white dark:bg-white dark:text-[#0F0F0F]">
            Zero discounts • Zero spam • Zero auto-booking
          </div>

          {/* Interactive 4-Step Quick Tour */}
          {tourStep === null ? (
            <button
              type="button"
              onClick={() => {
                setTourStep(0);
                setActiveTab('home');
                setSelectedItemId(null);
                setShowLogSheet(false);
              }}
              className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#6E42E5] text-white hover:bg-[#5B21B6] transition-colors"
            >
              Take a Quick Tour (5 Steps)
            </button>
          ) : (
            <div
              className={`w-full rounded-2xl border p-4 text-left space-y-3 ${
                isDark ? 'bg-[#17171A] border-[#6E42E5]' : 'bg-white border-[#6E42E5]'
              }`}
            >
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#6E42E5]">
                Tour Step {tourStep + 1} of 5
              </div>
              <p className="text-xs leading-relaxed">
                {[
                  '1. Urban Company Home: Browse services and see your recent completed booking at the bottom.',
                  '2. Home Diary: View all your saved home services and switch between sample homes.',
                  '3. Log a Service: Pick any of 12 home services, when it was done, and add your own notes.',
                  '4. Healthy Check: When an appliance is still fine, HomeLog tells you honestly with zero spam.',
                  '5. When Care Is Due: Set a reminder, save to your calendar, and see quick self-checks before booking.',
                ][tourStep]}
              </p>
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={tourStep === 0}
                  onClick={() => {
                    const prev = Math.max(0, tourStep - 1);
                    setTourStep(prev);
                    setShowLogSheet(false);
                    if (prev === 0) { setActiveTab('home'); setSelectedItemId(null); }
                    if (prev === 1) { setActiveTab('homelog'); setSelectedItemId(null); }
                    if (prev === 2) { setActiveTab('homelog'); setSelectedItemId(null); setShowLogSheet(true); }
                    if (prev === 3) {
                      handleSelectPreset(DEMO_PRESETS[0]);
                      setActiveTab('homelog');
                      setSelectedItemId(DEMO_PRESETS[0].services[0].id);
                    }
                  }}
                  className="text-xs font-semibold text-zinc-500 disabled:opacity-40"
                >
                  Back
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTourStep(null);
                      setShowLogSheet(false);
                    }}
                    className="text-xs font-semibold text-zinc-500"
                  >
                    Exit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (tourStep + 1 < 5) {
                        const next = tourStep + 1;
                        setTourStep(next);
                        if (next === 1) { setActiveTab('homelog'); setSelectedItemId(null); setShowLogSheet(false); }
                        if (next === 2) { setActiveTab('homelog'); setSelectedItemId(null); setShowLogSheet(true); }
                        if (next === 3) {
                          setShowLogSheet(false);
                          const demoId = 'tour-pest-control';
                          setServices((prev) => [
                            {
                              id: demoId,
                              serviceName: 'Pest Control',
                              elapsedValue: 4,
                              elapsedUnit: 'weeks',
                              notes: 'Kitchen & balcony gel treatment completed',
                            },
                            ...prev.filter((s) => s.id !== demoId),
                          ].slice(0, 3));
                          setActiveTab('homelog');
                          setSelectedItemId(demoId);
                        }
                        if (next === 4) {
                          setShowLogSheet(false);
                          handleSelectPreset(DEMO_PRESETS[1]);
                          setActiveTab('homelog');
                          setSelectedItemId(DEMO_PRESETS[1].services[0].id);
                        }
                      } else {
                        setTourStep(null);
                        setShowLogSheet(false);
                      }
                    }}
                    className="px-3.5 py-1 rounded-full text-xs font-bold bg-[#6E42E5] text-white"
                  >
                    {tourStep + 1 < 5 ? 'Next' : 'Finish'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Right Column: Distinct Mobile Phone Frame */}
        <div className="lg:col-span-7 flex justify-center">
          <div
            className={`relative z-10 flex min-h-screen w-full max-w-[390px] flex-col sm:min-h-[820px] sm:max-h-[844px] sm:rounded-[36px] sm:border-[8px] sm:shadow-2xl overflow-hidden ${
              isDark
                ? 'bg-[#17171A] sm:border-[#27272A]'
                : 'bg-white sm:border-[#0F0F0F]'
            }`}
          >
        {/* Native UC Top Header (Location + Cart) */}
        <header className={`flex items-center justify-between px-4 py-3 border-b ${sectionClass} ${borderClass}`}>
          <div className="flex items-center gap-1.5">
            <span className="text-sm">📍</span>
            <span className="text-sm font-extrabold">{city}</span>
            <span className="text-xs text-zinc-400">▾</span>
          </div>
          <div
            aria-label="Cart"
            className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs ${borderClass}`}
          >
            🛒
          </div>
        </header>

        {/* Main Scrollable Content (clean hidden scrollbar) */}
        <main className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {/* TAB 1: UC HOME */}
          {activeTab === 'home' && (
            <div>
              <div className={`px-4 py-3 ${sectionClass}`}>
                <div
                  className={`px-3.5 py-2.5 rounded-xl border text-xs ${
                    isDark ? 'bg-[#0F0F0F] border-[#27272A] text-zinc-400' : 'bg-[#F5F5F7] border-[#EBEBED] text-zinc-500'
                  }`}
                >
                  Search for AC service, cleaning, salon...
                </div>
              </div>

              <div className={bandClass} />

              <div className={`px-4 py-4 ${sectionClass}`}>
                <div className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 mb-3">
                  Popular in {city}
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[
                    { name: 'Split AC', icon: Wind, color: 'text-sky-600', badge: 'New' },
                    { name: 'RO Purifier', icon: Droplets, color: 'text-blue-600' },
                    { name: 'Deep Clean', icon: Sparkles, color: 'text-emerald-600' },
                    { name: 'Geyser', icon: Flame, color: 'text-orange-500' },
                    { name: 'Chimney', icon: Utensils, color: 'text-amber-600' },
                    { name: 'Salon', icon: Scissors, color: 'text-pink-600', badge: 'New' },
                    { name: 'Plumbing', icon: Wrench, color: 'text-indigo-600' },
                    { name: 'Electrical', icon: Zap, color: 'text-yellow-600' },
                    { name: 'Pest Control', icon: Bug, color: 'text-rose-600' },
                  ].map((svc) => {
                    const Icon = svc.icon;
                    return (
                      <button
                        key={svc.name}
                        type="button"
                        onClick={() => setActiveTab('homelog')}
                        className="flex flex-col items-center group"
                      >
                        <div
                          className={`relative w-full aspect-square rounded-xl flex items-center justify-center border transition-colors ${
                            isDark
                              ? 'bg-[#0F0F0F] border-[#27272A] group-hover:border-zinc-600'
                              : 'bg-[#F5F5F7] border-[#EBEBED] group-hover:border-zinc-300'
                          }`}
                        >
                          <Icon className={`w-6 h-6 ${svc.color}`} strokeWidth={1.75} />
                          {svc.badge && (
                            <span className="absolute -bottom-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#6E42E5] text-white leading-none">
                              {svc.badge}
                            </span>
                          )}
                        </div>
                        <span className="mt-2 text-[11px] font-semibold leading-tight">
                          {svc.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className={bandClass} />

              {/* Native UC Sticky Bottom Booking Bar */}
              <div className={`px-4 py-3 border-t flex items-center justify-between ${sectionClass} ${borderClass}`}>
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#ECFDF5] text-[#15803D] flex items-center justify-center text-xs font-bold">
                    ✓
                  </span>
                  <div>
                    <div className="text-xs font-bold">Split AC Service</div>
                    <div className="text-[11px] text-zinc-500">Completed</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReceiptModal(true)}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-[#6E42E5] text-white"
                >
                  Save to HomeLog
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: UC BOOKINGS */}
          {activeTab === 'bookings' && (
            <div>
              <div className={`px-4 py-3 border-b flex items-center justify-between ${sectionClass} ${borderClass}`}>
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="inline-flex items-center gap-1.5 text-base font-extrabold"
                >
                  ← My bookings
                </button>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F3EFFE] text-[#6E42E5]">
                  Help
                </span>
              </div>
              <div className={`px-4 py-4 ${sectionClass}`}>
                <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
                  Previous bookings
                </div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {['In warranty', 'Cancelled', 'Hide subscription'].map((chip) => (
                    <span
                      key={chip}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${borderClass}`}
                    >
                      {chip}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <div className="text-sm font-bold">Split AC Foam-Jet Service</div>
                    <div className="text-xs text-zinc-500 mt-0.5">Completed • {city}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowReceiptModal(true)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#0F0F0F] text-white dark:bg-white dark:text-[#0F0F0F]"
                  >
                    Save to HomeLog
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: HOMELOG (HOME DIARY + DETAIL VIEW) */}
          {activeTab === 'homelog' && (
            <div>
              {!selectedItem ? (
                <>
                  {/* Screen 2: Compact Centered HomeLog Header */}
                  <div className={`px-4 py-3.5 text-center border-b ${sectionClass} ${borderClass}`}>
                    <div className="mx-auto mb-1.5 w-8 h-8 rounded-xl bg-[#0F0F0F] text-white dark:bg-white dark:text-[#0F0F0F] flex items-center justify-center text-xs font-extrabold">
                      HL
                    </div>
                    <div className="text-base font-extrabold tracking-tight">HomeLog</div>
                    <div className="text-[9px] font-bold tracking-[0.16em] text-[#6E42E5] uppercase">
                      BY URBAN COMPANY
                    </div>
                    <div className="mt-2.5 flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => setShowLogSheet(true)}
                        className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#0F0F0F] text-white dark:bg-white dark:text-[#0F0F0F]"
                      >
                        + Log a Service
                      </button>
                    </div>
                  </div>

                  <div className={bandClass} />

                  {/* Sample Household Switcher */}
                  <div className={`px-4 py-3 ${sectionClass}`}>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-2 truncate">
                      Sample Homes · {city} ({householdSetup})
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {DEMO_PRESETS.map((preset, idx) => {
                        const active = activePresetId === preset.id;
                        const label = idx === 0 ? 'Bengaluru · 2BHK' : 'Delhi NCR · Family';
                        const sub = idx === 0 ? 'Split AC · 2w ago' : 'AC & RO · 5m ago';
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleSelectPreset(preset)}
                            className={`px-3 py-2 rounded-xl text-xs border text-left ${
                              active
                                ? 'border-[#6E42E5] bg-[#F3EFFE] text-[#5B21B6]'
                                : isDark
                                ? 'border-[#27272A] bg-[#0F0F0F] text-zinc-300'
                                : 'border-[#EBEBED] bg-[#F5F5F7] text-zinc-700'
                            }`}
                          >
                            <div className="font-bold">{label}</div>
                            <div className="text-[10px] opacity-75">{sub}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={bandClass} />

                  {/* Flat UC-Style List Rows with Chevrons */}
                  <div className={sectionClass}>
                    <div className="px-4 pt-4 pb-2 text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                      Logged Services ({allItems.length})
                    </div>
                    {allItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedItemId(item.id)}
                        className={`w-full px-4 py-3.5 border-b flex items-center justify-between text-left transition-colors ${borderClass} ${
                          isDark ? 'hover:bg-[#1F1F24]' : 'hover:bg-[#F5F5F7]'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-bold">{item.serviceName}</div>
                          <div className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                            Serviced {item.elapsedWeeks} weeks ago
                          </div>
                          <div className="mt-1.5">
                            {item.statusType === 'healthy' ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#15803D]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                                Healthy (~{item.remainingWeeks}w left)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F3EFFE] text-[#5B21B6]">
                                Follow-Up Open
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-lg text-zinc-400">›</span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                /* Screens 4 & 5: Detail View with UC Back Bar */
                <div data-snow-surface="true">
                  <div className={`px-4 py-3 border-b flex items-center justify-between ${sectionClass} ${borderClass}`}>
                    <button
                      type="button"
                      onClick={() => setSelectedItemId(null)}
                      className="inline-flex items-center gap-1.5 text-sm font-bold"
                    >
                      ← {selectedItem.serviceName}
                    </button>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F3EFFE] text-[#6E42E5]">
                      Help
                    </span>
                  </div>

                  <div className={`px-4 py-4 ${sectionClass}`}>
                    {selectedItem.statusType === 'healthy' ? (
                      <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-[#15803D] text-xs font-medium">
                        Healthy: No Service Needed Yet (~{selectedItem.remainingWeeks} weeks remaining before next routine check).
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-xl bg-[#F3EFFE] border border-[#DDD6FE] text-[#5B21B6] text-xs font-medium">
                        Follow-Up Window Open. {selectedItem.preventiveReason}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3 mt-3">
                      <div className={`p-3 rounded-xl border ${borderClass}`}>
                        <div className="text-[10px] font-semibold uppercase text-zinc-500">Last Serviced</div>
                        <div className="text-xs font-bold mt-0.5 tabular-nums">{selectedItem.elapsedWeeks} weeks ago</div>
                      </div>
                      <div className={`p-3 rounded-xl border ${borderClass}`}>
                        <div className="text-[10px] font-semibold uppercase text-zinc-500">
                          {selectedItem.statusType === 'healthy' ? 'Next Check' : 'Cycle Target'}
                        </div>
                        <div className="text-xs font-bold mt-0.5 tabular-nums">
                          {selectedItem.statusType === 'healthy'
                            ? `In ~${selectedItem.remainingWeeks} weeks`
                            : `Every ${selectedItem.recommendedIntervalWeeks} weeks`}
                        </div>
                      </div>
                    </div>

                    {selectedItem.notes && (
                      <div className={`mt-3 p-3 rounded-xl border ${borderClass}`}>
                        <div className="text-[10px] font-semibold uppercase text-zinc-500 mb-1">Visit Notes</div>
                        <p className="text-xs">{selectedItem.notes}</p>
                      </div>
                    )}
                  </div>

                  <div className={bandClass} />

                  {/* Opt-in Reminder & Calendar Export */}
                  <div className={`px-4 py-4 space-y-3 ${sectionClass}`}>
                    <label className="flex items-center justify-between gap-3 cursor-pointer">
                      <span className="text-xs font-semibold">Remind me 1 week before due (no promos)</span>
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
                      className={`w-full py-2 px-3 rounded-xl text-xs font-semibold border ${borderClass}`}
                    >
                      Add Calendar Check (.ics)
                    </button>
                  </div>

                  {/* Inline Before You Schedule Checklist for Due Items */}
                  {selectedItem.statusType === 'upcoming' && selectedItem.checklist && (
                    <>
                      <div className={bandClass} />
                      <div className={`px-4 py-4 ${sectionClass}`}>
                        <div className="text-sm font-extrabold mb-3">Before You Schedule</div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div className={`p-3 rounded-xl border ${borderClass}`}>
                            <div className="text-[11px] font-bold text-[#6E42E5] mb-1">1. Quick DIY Check</div>
                            <p className="text-xs leading-relaxed">{selectedItem.checklist.selfCheck}</p>
                          </div>
                          <div className={`p-3 rounded-xl border ${borderClass}`}>
                            <div className="text-[11px] font-bold text-[#6E42E5] mb-1">2. Realistic Duration</div>
                            <p className="text-xs leading-relaxed">{selectedItem.checklist.duration}</p>
                          </div>
                          <div className={`p-3 rounded-xl border ${borderClass}`}>
                            <div className="text-[11px] font-bold text-[#6E42E5] mb-1">3. Parts to Verify</div>
                            <p className="text-xs leading-relaxed">{selectedItem.checklist.partsToVerify}</p>
                          </div>
                          <div className={`p-3 rounded-xl border ${borderClass}`}>
                            <div className="text-[11px] font-bold text-[#6E42E5] mb-1">4. Planning Only</div>
                            <p className="text-xs leading-relaxed">Zero auto-booking, zero promos.</p>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className={bandClass} />
              <div className="px-4 py-3">
                <AgentToolLogDrawer
                  sessionRuns={[latestResult]}
                  latestResult={latestResult}
                  onExportCsv={handleExportCsv}
                />
              </div>
            </div>
          )}

          {/* TAB 4: ACCOUNT / SETTINGS */}
          {activeTab === 'profile' && (
            <div>
              <div className={`px-4 py-4 border-b ${sectionClass} ${borderClass}`}>
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="inline-flex items-center gap-1.5 text-base font-extrabold"
                >
                  ← Account
                </button>
                <div className="text-xs text-zinc-500 mt-0.5">{city} • {householdSetup}</div>

                <div className="grid grid-cols-3 gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('bookings')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-[11px] font-semibold ${borderClass}`}
                  >
                    <CalendarCheck className="w-4 h-4" />
                    <span>My bookings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('homelog')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-[11px] font-semibold ${borderClass}`}
                  >
                    <BookOpen className="w-4 h-4 text-[#6E42E5]" />
                    <span>Home Diary</span>
                  </button>
                  <div className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-[11px] font-semibold ${borderClass}`}>
                    <HelpCircle className="w-4 h-4" />
                    <span>Help &amp; support</span>
                  </div>
                </div>
              </div>
              <div className={`px-4 py-4 space-y-3 border-b ${sectionClass} ${borderClass}`}>
                <div className="text-xs font-bold uppercase tracking-wider text-zinc-500">Settings</div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Theme</span>
                  <button
                    type="button"
                    onClick={() => setTheme(isDark ? 'light' : 'dark')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${borderClass}`}
                  >
                    {isDark ? 'Switch to Light' : 'Switch to Dark'}
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Winter Snow</span>
                  <button
                    type="button"
                    onClick={() => setShowSnow((s) => !s)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${borderClass}`}
                  >
                    {showSnow ? 'Hide Snow' : 'Show Snow'}
                  </button>
                </div>
              </div>
              <div className={`px-4 py-4 text-xs text-zinc-500 ${sectionClass}`}>
                Private to your home diary. Zero auto-booking, zero promo spam.
              </div>
            </div>
          )}
        </main>

        {/* Bottom Navigation */}
        <nav
          aria-label="Urban Company navigation"
          className={`grid grid-cols-4 border-t py-2 text-center text-[10px] font-semibold ${sectionClass} ${borderClass}`}
        >
          {[
            { id: 'home', label: 'UC', icon: Home },
            { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
            { id: 'homelog', label: 'HomeLog', icon: BookOpen },
            { id: 'profile', label: 'Account', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-1 flex flex-col items-center gap-0.5 ${
                  activeTab === tab.id ? 'font-bold text-[#6E42E5]' : 'text-zinc-500'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={activeTab === tab.id ? 2.2 : 1.75} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
          </div>
        </div>
      </div>

      {/* Screen 6: Post-Booking Receipt Modal */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className={`w-full max-w-[390px] rounded-t-2xl sm:rounded-2xl border p-5 ${sectionClass} ${borderClass}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#15803D]">
                Job Complete
              </span>
              <button type="button" onClick={() => setShowReceiptModal(false)} className="text-sm font-bold">
                ✕
              </button>
            </div>
            <div className="text-sm font-bold mb-1">Split AC Foam-Jet Service</div>
            <p className="text-xs text-zinc-500 mb-3">UC Booking #UC-84920 • {city}</p>
            <textarea
              rows={2}
              value={receiptNotes}
              onChange={(e) => setReceiptNotes(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl border text-xs mb-3 ${borderClass} ${
                isDark ? 'bg-[#0F0F0F] text-white' : 'bg-[#F5F5F7] text-[#0F0F0F]'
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
                setActiveTab('homelog');
              }}
              className="w-full py-2.5 rounded-full text-xs font-bold bg-[#0F0F0F] text-white dark:bg-white dark:text-[#0F0F0F]"
            >
              Save Visit to HomeLog
            </button>
          </div>
        </div>
      )}

      {/* Screen 3: Log a Service Bottom Sheet */}
      {showLogSheet && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className={`w-full max-w-[390px] rounded-t-2xl sm:rounded-2xl border p-5 ${sectionClass} ${borderClass}`}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-extrabold">Log a Service</h2>
              <button type="button" onClick={() => setShowLogSheet(false)} className="text-sm font-bold">
                ✕
              </button>
            </div>
            <p className="text-xs text-zinc-500 mb-3">
              Private to your home diary. Zero auto-booking, zero promo spam.
            </p>
            <form onSubmit={handleAddService} className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Household Type</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {HOUSEHOLD_SETUPS.map((setup) => (
                    <button
                      key={setup}
                      type="button"
                      onClick={() => setFormSetup(setup)}
                      className={`px-2 py-2 rounded-xl text-[11px] font-semibold border ${
                        formSetup === setup
                          ? 'bg-[#0F0F0F] text-white border-[#0F0F0F] dark:bg-white dark:text-[#0F0F0F]'
                          : borderClass
                      }`}
                    >
                      {setup}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold mb-1">City</label>
                  <select
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs ${borderClass} ${
                      isDark ? 'bg-[#0F0F0F] text-white' : 'bg-[#F5F5F7]'
                    }`}
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Completed</label>
                  <div className="flex gap-1">
                    <input
                      type="number"
                      min="1"
                      max="52"
                      value={formElapsedValue}
                      onChange={(e) => setFormElapsedValue(e.target.value)}
                      className={`w-14 px-2 py-2 rounded-xl border text-xs ${borderClass} ${
                        isDark ? 'bg-[#0F0F0F] text-white' : 'bg-[#F5F5F7]'
                      }`}
                    />
                    <select
                      value={formElapsedUnit}
                      onChange={(e) => setFormElapsedUnit(e.target.value)}
                      className={`flex-1 px-2 py-2 rounded-xl border text-xs ${borderClass} ${
                        isDark ? 'bg-[#0F0F0F] text-white' : 'bg-[#F5F5F7]'
                      }`}
                    >
                      <option value="weeks">weeks</option>
                      <option value="months">months</option>
                    </select>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">UC Service Category</label>
                <select
                  value={formServiceName}
                  onChange={(e) => setFormServiceName(e.target.value)}
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs ${borderClass} ${
                    isDark ? 'bg-[#0F0F0F] text-white' : 'bg-[#F5F5F7]'
                  }`}
                >
                  {SERVICE_NAMES.map((name) => (
                    <option key={name} value={name}>{name}</option>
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
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${borderClass} ${
                    isDark ? 'bg-[#0F0F0F] text-white' : 'bg-[#F5F5F7]'
                  }`}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-full text-xs font-bold bg-[#0F0F0F] text-white dark:bg-white dark:text-[#0F0F0F]"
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
