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
      {/* Centered Section Title */}
      <div className="text-center">
        <span className="inline-block rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#6E42E5]">
          Step 1 • Quick Scenarios
        </span>
        <h2 id="step-1-heading" className="mt-2 text-xl font-extrabold tracking-tight text-[#0F0F0F]">
          Choose a Household Scenario or Log a Past Service
        </h2>
        <p className="mt-1 text-sm font-medium text-[#0F0F0F]/70">
          Tap a preset to run the ledger check instantly, or log your own visits below.
        </p>
      </div>

      {/* Symmetrical 2-Column Equal-Height Preset Grid */}
      <div className="mt-5 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        {DEMO_PRESETS.map((preset, idx) => {
          const isSelected = activePresetId === preset.id;
          const Icon = idx === 0 ? ShieldCheck : Wrench;

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              disabled={isRunning}
              className={`flex h-full flex-col items-center justify-between rounded-xl p-5 text-center transition-colors ${
                isSelected
                  ? 'border-2 border-[#6E42E5] bg-[#F5F5F7]'
                  : 'border border-[#E5E7EB] bg-[#FFFFFF] hover:border-[#6E42E5]/60 hover:bg-[#F5F5F7]/60'
              }`}
            >
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    isSelected
                      ? 'bg-[#6E42E5] text-[#FFFFFF]'
                      : 'border border-[#E5E7EB] bg-[#F5F5F7] text-[#6E42E5]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <span className="mt-3 text-xs font-bold uppercase tracking-wider text-[#6E42E5]">
                  {preset.label} • {preset.householdSetup}
                </span>

                <div className="mt-1.5 text-sm font-bold leading-snug text-[#0F0F0F]">
                  {preset.title}
                </div>

                <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#0F0F0F]/70">
                  {preset.subtitle}
                </p>
              </div>

              <div className="mt-4 w-full border-t border-[#E5E7EB] pt-3 text-xs font-bold text-[#6E42E5]">
                {isSelected ? 'Selected Scenario' : 'Run This Scenario'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Centered Full-Width Toggle Button in #0F0F0F Jet Black */}
      <div className="mt-5 w-full">
        <button
          type="button"
          onClick={() => setIsLoggerOpen((prev) => !prev)}
          aria-expanded={isLoggerOpen}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F0F0F] px-5 py-3.5 text-sm font-bold text-[#FFFFFF] transition-opacity hover:opacity-90"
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
        <div className="uc-surface mt-4 w-full p-5">
          <div className="text-center">
            <h3 className="text-base font-bold text-[#0F0F0F]">
              Manual Service Logger (1–3 Services)
            </h3>
            <p className="mt-0.5 text-xs font-medium text-[#0F0F0F]/65">
              Zero logins or personal details required — never enter phone numbers or addresses.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-center text-xs font-bold text-[#0F0F0F]">
                Household Setup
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
                          : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#0F0F0F] hover:bg-[#F5F5F7]'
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
                          : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#0F0F0F] hover:bg-[#F5F5F7]'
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
                className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6E42E5]">
                    Service #{idx + 1}
                  </span>
                  {services.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveService(entry.id)}
                      aria-label={`Remove service ${idx + 1}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F5F5F7] px-2 py-1 text-[11px] font-semibold text-[#0F0F0F]/75 hover:text-[#0F0F0F]"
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
                      Service Category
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
                      Time Since Last Service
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
                        className="uc-input w-20 px-3 py-2 text-center text-sm font-bold"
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
                    Optional Warranty or Technician Notes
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
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2.5 text-xs font-bold text-[#6E42E5] hover:border-[#6E42E5]"
              >
                <Plus className="h-4 w-4" />
                Add Another Service ({services.length}/3)
              </button>
            ) : (
              <span className="text-center text-xs font-medium text-[#0F0F0F]/65">
                Maximum 3 services logged
              </span>
            )}

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onResetManual}
                disabled={isRunning}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-2.5 text-xs font-bold text-[#0F0F0F] hover:bg-[#F5F5F7]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={onRunAgent}
                disabled={isRunning || services.length === 0}
                className="inline-flex items-center justify-center rounded-xl bg-[#0F0F0F] px-5 py-2.5 text-xs font-bold text-[#FFFFFF] hover:opacity-90 disabled:opacity-60"
              >
                {isRunning ? 'Evaluating…' : 'Update My Ledger'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
