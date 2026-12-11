import React, { useState } from 'react';
import {
  ShieldCheck,
  Wrench,
  Plus,
  Trash2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  DEMO_PRESETS,
  HOUSEHOLD_SETUPS,
  CITIES,
  SERVICE_NAMES,
  normalizeServiceName,
} from '../engine/lifecycleEngine.js';
import { SnowRidgeCap } from './WinterSnowOverlay.jsx';

export default function PresetAndLoggerPanel({
  activePresetId,
  householdSetup,
  city,
  services,
  isRunning,
  showSnow,
  theme,
  onSelectPreset,
  onChangeHouseholdSetup,
  onChangeCity,
  onUpdateService,
  onAddService,
  onRemoveService,
  onRunAgent,
  onResetManual,
}) {
  const [isLoggerOpen, setIsLoggerOpen] = useState(false);

  return (
    <section aria-labelledby="step-1-heading" className="uc-card relative w-full p-6">
      <SnowRidgeCap showSnow={showSnow} theme={theme} />

      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h2
              id="step-1-heading"
              className="text-base font-extrabold tracking-tight text-[#0F0F0F] dark:text-[#FFFFFF]"
            >
              Logged Visits ({services.length})
            </h2>
            <span className="rounded-full border border-[#E4E4E7] bg-[#F8F8FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#6E42E5] dark:border-[#27272A] dark:bg-[#1F1F24]">
              {city} · {householdSetup}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
            Switch a sample home below or click + Log a Service to enter your own visits.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsLoggerOpen((prev) => !prev)}
          aria-expanded={isLoggerOpen}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#0F0F0F] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-opacity hover:opacity-90 dark:bg-[#FFFFFF] dark:text-[#0F0F0F]"
        >
          <span>+ Log a Service</span>
          {isLoggerOpen ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Compact 2-Column Sample Switcher */}
      <div className="mt-4 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {DEMO_PRESETS.map((preset, idx) => {
          const isSelected = activePresetId === preset.id;
          const Icon = idx === 0 ? ShieldCheck : Wrench;
          const shortTitle =
            idx === 0
              ? 'Bengaluru: Split AC (2 Weeks Ago)'
              : 'Delhi NCR: AC & RO (5 Months Ago)';
          const shortSub =
            idx === 0
              ? '30 day warranty active · Healthy'
              : 'Filter & upkeep check due together';

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              disabled={isRunning}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors ${
                isSelected
                  ? 'border-2 border-[#6E42E5] bg-[#F8F8FA] dark:bg-[#1F1F24]'
                  : 'border border-[#E4E4E7] bg-[#FFFFFF] hover:border-[#6E42E5]/50 hover:bg-[#F8F8FA] dark:border-[#27272A] dark:bg-[#16161A] dark:hover:bg-[#1F1F24]'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  isSelected
                    ? 'bg-[#6E42E5] text-[#FFFFFF]'
                    : 'border border-[#E4E4E7] bg-[#F8F8FA] text-[#6E42E5] dark:border-[#27272A] dark:bg-[#1F1F24]'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold text-[#0F0F0F] dark:text-[#FFFFFF]">
                  {shortTitle}
                </div>
                <div className="mt-0.5 truncate text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  {shortSub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Collapsible Manual Service Logger */}
      {isLoggerOpen && (
        <div className="uc-surface mt-4 w-full p-5">
          <div className="text-center">
            <h3 className="text-sm font-bold text-[#0F0F0F] dark:text-[#FFFFFF]">
              Log Completed Home Visits (1 to 3 Services)
            </h3>
            <p className="mt-0.5 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Saved in this browser only. No UC login, phone numbers, or addresses required.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-center text-xs font-bold text-[#0F0F0F] dark:text-[#FFFFFF]">
                Household Type
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {HOUSEHOLD_SETUPS.map((setup) => {
                  const active = householdSetup === setup;
                  return (
                    <button
                      key={setup}
                      type="button"
                      onClick={() => onChangeHouseholdSetup(setup)}
                      className={`rounded-lg border px-2 py-2 text-center text-[11px] font-semibold leading-tight transition-colors ${
                        active
                          ? 'border-[#0F0F0F] bg-[#0F0F0F] text-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#0F0F0F]'
                          : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#0F0F0F] hover:bg-[#F4F4F6] dark:border-[#27272A] dark:bg-[#16161A] dark:text-[#FFFFFF] dark:hover:bg-[#1F1F24]'
                      }`}
                    >
                      {setup}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="city-selector"
                className="mb-1.5 block text-center text-xs font-bold text-[#0F0F0F] dark:text-[#FFFFFF]"
              >
                Your City
              </label>
              <select
                id="city-selector"
                value={city}
                onChange={(e) => onChangeCity(e.target.value)}
                className="uc-input w-full px-3 py-2 text-sm font-semibold"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {services.map((entry, idx) => (
              <div
                key={entry.id}
                className="rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#16161A]"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#6E42E5]">
                    Service #{idx + 1}
                  </span>
                  {services.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveService(entry.id)}
                      aria-label={`Remove service ${idx + 1}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-[#F8F8FA] px-2 py-1 text-[11px] font-semibold text-[#52525B] hover:text-[#0F0F0F] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-[#A1A1AA] dark:hover:text-[#FFFFFF]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor={`service-select-${entry.id}`}
                      className="mb-1 block text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]"
                    >
                      UC Service Category
                    </label>
                    <select
                      id={`service-select-${entry.id}`}
                      value={normalizeServiceName(entry.serviceName)}
                      onChange={(e) =>
                        onUpdateService(entry.id, { serviceName: e.target.value })
                      }
                      className="uc-input w-full px-3 py-2 text-sm font-semibold"
                    >
                      {SERVICE_NAMES.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`elapsed-val-${entry.id}`}
                      className="mb-1 block text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]"
                    >
                      Completed
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        id={`elapsed-val-${entry.id}`}
                        type="number"
                        min="0"
                        max="36"
                        disabled={Boolean(entry.serviceDate)}
                        value={entry.elapsedValue}
                        onChange={(e) =>
                          onUpdateService(entry.id, {
                            elapsedValue: Math.max(0, Number(e.target.value) || 0),
                            serviceDate: '',
                          })
                        }
                        className="uc-input w-16 px-2 py-2 text-center font-mono text-sm font-semibold tabular-nums disabled:opacity-50"
                      />
                      <select
                        aria-label={`Elapsed unit for service ${idx + 1}`}
                        disabled={Boolean(entry.serviceDate)}
                        value={entry.elapsedUnit}
                        onChange={(e) =>
                          onUpdateService(entry.id, {
                            elapsedUnit: e.target.value,
                            serviceDate: '',
                          })
                        }
                        className="uc-input flex-1 px-2 py-2 text-xs font-medium disabled:opacity-50"
                      >
                        <option value="weeks">Weeks ago</option>
                        <option value="months">Months ago</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`service-date-${entry.id}`}
                      className="mb-1 block text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]"
                    >
                      Exact Date (Optional)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        id={`service-date-${entry.id}`}
                        type="date"
                        max={new Date().toISOString().slice(0, 10)}
                        value={entry.serviceDate || ''}
                        onChange={(e) =>
                          onUpdateService(entry.id, { serviceDate: e.target.value })
                        }
                        className="uc-input w-full px-2.5 py-2 font-mono text-xs tabular-nums"
                      />
                      {entry.serviceDate && (
                        <button
                          type="button"
                          onClick={() => onUpdateService(entry.id, { serviceDate: '' })}
                          className="rounded-lg border border-[#E4E4E7] px-2 text-xs font-semibold text-[#52525B] hover:text-[#0F0F0F] dark:border-[#27272A] dark:text-[#A1A1AA]"
                          title="Clear exact date"
                        >
                          &times;
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <label
                    htmlFor={`notes-${entry.id}`}
                    className="mb-1 block text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]"
                  >
                    Visit Notes (Optional)
                  </label>
                  <input
                    id={`notes-${entry.id}`}
                    type="text"
                    value={entry.notes}
                    onChange={(e) =>
                      onUpdateService(entry.id, { notes: e.target.value })
                    }
                    placeholder="e.g. 30 day warranty active, raw TDS ~680 ppm"
                    className="uc-input w-full px-3 py-2 text-sm placeholder:text-[#52525B]/60 dark:placeholder:text-[#A1A1AA]/50"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            {services.length < 3 ? (
              <button
                type="button"
                onClick={onAddService}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#FFFFFF] px-4 py-2 text-xs font-bold text-[#6E42E5] hover:border-[#6E42E5] dark:border-[#27272A] dark:bg-[#16161A]"
              >
                <Plus className="h-4 w-4" />
                Add Another Service ({services.length}/3)
              </button>
            ) : (
              <span className="text-center text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Up to 3 services per check
              </span>
            )}

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onResetManual}
                disabled={isRunning}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#FFFFFF] px-4 py-2 text-xs font-bold text-[#0F0F0F] hover:bg-[#F4F4F6] dark:border-[#27272A] dark:bg-[#16161A] dark:text-[#FFFFFF] dark:hover:bg-[#1F1F24]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  onRunAgent();
                  setIsLoggerOpen(false);
                }}
                disabled={isRunning || services.length === 0}
                className="inline-flex items-center justify-center rounded-full bg-[#0F0F0F] px-5 py-2 text-xs font-semibold text-[#FFFFFF] hover:opacity-90 disabled:opacity-60 dark:bg-[#FFFFFF] dark:text-[#0F0F0F]"
              >
                {isRunning ? 'Updating...' : 'Save & Check Home'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
