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
  CITY_TIERS,
  SERVICE_NAMES,
} from '../engine/lifecycleEngine.js';

export default function PresetAndLoggerPanel({
  activePresetId,
  householdSetup,
  cityTier,
  services,
  isRunning,
  onSelectPreset,
  onChangeHouseholdSetup,
  onChangeCityTier,
  onUpdateService,
  onAddService,
  onRemoveService,
  onRunAgent,
  onResetManual,
}) {
  const [isLoggerOpen, setIsLoggerOpen] = useState(false);

  return (
    <section aria-labelledby="step-1-heading" className="uc-card w-full p-6">
      <div className="text-center">
        <h2 id="step-1-heading" className="text-lg font-extrabold tracking-tight text-[#0F0F0F]">
          Your Home Service History
        </h2>
        <p className="mt-1 text-sm font-medium text-[#0F0F0F]/65">
          Pick a household example or log a completed visit below.
        </p>
      </div>

      {/* Balanced 2-Column Equal-Height Preset Grid */}
      <div className="mt-5 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        {DEMO_PRESETS.map((preset, idx) => {
          const isSelected = activePresetId === preset.id;
          const Icon = idx === 0 ? ShieldCheck : Wrench;
          const consumerSummary =
            idx === 0
              ? 'Active 30-day UC warranty coverage and healthy interval check.'
              : 'Preventive AC & RO filter reminders with a single combined visit.';

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              disabled={isRunning}
              className={`flex h-full flex-col items-center justify-between rounded-xl border p-6 text-center transition-colors ${
                isSelected
                  ? 'border-[#6E42E5] bg-[#F7F7F8] ring-2 ring-[#6E42E5]'
                  : 'border-[#EBEBED] bg-[#FFFFFF] hover:border-[#6E42E5]/50 hover:bg-[#F7F7F8]/60'
              }`}
            >
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    isSelected
                      ? 'bg-[#6E42E5] text-[#FFFFFF]'
                      : 'border border-[#EBEBED] bg-[#F7F7F8] text-[#6E42E5]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <span className="mt-3 text-xs font-bold text-[#6E42E5]">
                  {preset.householdSetup} • {preset.cityTier}
                </span>

                <div className="mt-1 text-sm font-bold leading-snug text-[#0F0F0F]">
                  {preset.title}
                </div>

                <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#0F0F0F]/65">
                  {consumerSummary}
                </p>
              </div>

              <div className="mt-4 w-full border-t border-[#EBEBED] pt-3 text-xs font-bold text-[#6E42E5]">
                {isSelected ? 'Selected' : 'View Ledger'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Centered Pill-Shaped Toggle Button */}
      <div className="mt-6 flex w-full justify-center">
        <button
          type="button"
          onClick={() => setIsLoggerOpen((prev) => !prev)}
          aria-expanded={isLoggerOpen}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F0F0F] px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          <span>+ Log a Past Household Service</span>
          {isLoggerOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Collapsible Manual Service Logger */}
      {isLoggerOpen && (
        <div className="uc-surface mt-5 w-full p-6">
          <div className="text-center">
            <h3 className="text-base font-bold text-[#0F0F0F]">
              Add Completed Visits (1–3 Services)
            </h3>
            <p className="mt-0.5 text-xs font-medium text-[#0F0F0F]/60">
              Private to this session — zero UC login, phone numbers, or addresses required.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-center text-xs font-bold text-[#0F0F0F]">
                Household Size
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {HOUSEHOLD_SETUPS.map((setup) => {
                  const active = householdSetup === setup;
                  return (
                    <button
                      key={setup}
                      type="button"
                      onClick={() => onChangeHouseholdSetup(setup)}
                      className={`rounded-lg border px-2 py-2 text-center text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-[#0F0F0F] bg-[#0F0F0F] text-[#FFFFFF]'
                          : 'border-[#EBEBED] bg-[#FFFFFF] text-[#0F0F0F] hover:bg-[#F7F7F8]'
                      }`}
                    >
                      {setup}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-center text-xs font-bold text-[#0F0F0F]">
                City Tier
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {CITY_TIERS.map((tier) => {
                  const active = cityTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => onChangeCityTier(tier)}
                      className={`rounded-lg border px-3 py-2 text-center text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#0F0F0F] bg-[#0F0F0F] text-[#FFFFFF]'
                          : 'border-[#EBEBED] bg-[#FFFFFF] text-[#0F0F0F] hover:bg-[#F7F7F8]'
                      }`}
                    >
                      {tier}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {services.map((entry, idx) => (
              <div
                key={entry.id}
                className="rounded-xl border border-[#EBEBED] bg-[#FFFFFF] p-4"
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
                      className="inline-flex items-center gap-1 rounded-lg border border-[#EBEBED] bg-[#F7F7F8] px-2 py-1 text-[11px] font-semibold text-[#0F0F0F]/75 hover:text-[#0F0F0F]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`service-select-${entry.id}`}
                      className="mb-1 block text-xs font-semibold text-[#0F0F0F]/80"
                    >
                      Service
                    </label>
                    <select
                      id={`service-select-${entry.id}`}
                      value={entry.serviceName}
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
                      className="mb-1 block text-xs font-semibold text-[#0F0F0F]/80"
                    >
                      Completed
                    </label>
                    <div className="flex gap-2">
                      <input
                        id={`elapsed-val-${entry.id}`}
                        type="number"
                        min="0"
                        max="36"
                        value={entry.elapsedValue}
                        onChange={(e) =>
                          onUpdateService(entry.id, {
                            elapsedValue: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="uc-input w-20 px-3 py-2 text-center font-mono text-sm font-semibold tabular-nums"
                      />
                      <select
                        aria-label={`Elapsed unit for service ${idx + 1}`}
                        value={entry.elapsedUnit}
                        onChange={(e) =>
                          onUpdateService(entry.id, { elapsedUnit: e.target.value })
                        }
                        className="uc-input flex-1 px-3 py-2 text-sm font-medium"
                      >
                        <option value="weeks">Weeks ago</option>
                        <option value="months">Months ago</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <label
                    htmlFor={`notes-${entry.id}`}
                    className="mb-1 block text-xs font-semibold text-[#0F0F0F]/80"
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
                    placeholder="e.g. 30-day warranty active, raw TDS ~680 ppm"
                    className="uc-input w-full px-3 py-2 text-sm placeholder:text-[#0F0F0F]/40"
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
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#EBEBED] bg-[#FFFFFF] px-4 py-2 text-xs font-bold text-[#6E42E5] hover:border-[#6E42E5]"
              >
                <Plus className="h-4 w-4" />
                Add Another Service ({services.length}/3)
              </button>
            ) : (
              <span className="text-center text-xs font-medium text-[#0F0F0F]/60">
                Up to 3 services per check
              </span>
            )}

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onResetManual}
                disabled={isRunning}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#EBEBED] bg-[#FFFFFF] px-4 py-2 text-xs font-bold text-[#0F0F0F] hover:bg-[#F7F7F8]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={onRunAgent}
                disabled={isRunning || services.length === 0}
                className="inline-flex items-center justify-center rounded-full bg-[#0F0F0F] px-5 py-2 text-xs font-semibold text-[#FFFFFF] hover:opacity-90 disabled:opacity-60"
              >
                {isRunning ? 'Updating…' : 'Update My Ledger'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
