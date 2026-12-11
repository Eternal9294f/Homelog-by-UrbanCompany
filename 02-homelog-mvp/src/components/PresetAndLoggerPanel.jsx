import React from 'react';
import { Play, Plus, Trash2, RotateCcw, Home, MapPin, ClipboardList } from 'lucide-react';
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
  return (
    <section aria-labelledby="step-1-heading" className="dispatch-card p-5 sm:p-6">
      <div className="flex flex-col gap-2 border-b border-[#D6CFC2] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1B4D3E]">
            Step 1 of 3 • Household Input &amp; Recall Setup
          </div>
          <h2 id="step-1-heading" className="mt-0.5 font-serif text-2xl font-medium text-[#182026]">
            Demo Presets &amp; Manual Service Logger
          </h2>
        </div>
        <span className="font-mono text-xs text-[#182026]/70">
          Log 1–3 services • Zero PII required
        </span>
      </div>

      {/* One-Click Demo Presets */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#182026]/75">
            One-Click Demo Presets
          </span>
          <span className="font-mono text-[11px] text-[#182026]/65">
            Click to load &amp; invoke agent
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {DEMO_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                disabled={isRunning}
                className={`group flex flex-col justify-between rounded-[4px] border p-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#1B4D3E] bg-[#EAE5DC]'
                    : 'border-[#D6CFC2] bg-[#F6F4EF] hover:border-[#1B4D3E]/60 hover:bg-[#EAE5DC]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block rounded-[4px] border border-[#D6CFC2] bg-[#FCFBF9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1B4D3E]">
                      {preset.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#182026]/70">
                      {preset.householdSetup} • {preset.cityTier}
                    </span>
                  </div>
                  <div className="mt-2 font-serif text-lg font-medium leading-snug text-[#182026]">
                    {preset.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#182026]/75">
                    {preset.subtitle}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[#D6CFC2] pt-2 font-mono text-[11px]">
                  <span className="text-[#182026]/70">
                    {preset.services.length} logged service{preset.services.length > 1 ? 's' : ''}
                  </span>
                  <span className="font-semibold text-[#1B4D3E] group-hover:underline">
                    {isSelected ? 'Active Preset →' : 'Load & Run →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Manual Household Context */}
      <div className="mt-6 border-t border-[#D6CFC2] pt-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#182026]/80">
              <Home className="h-3.5 w-3.5 text-[#1B4D3E]" />
              Household Setup
            </label>
            <div className="grid grid-cols-3 gap-2">
              {HOUSEHOLD_SETUPS.map((setup) => {
                const active = householdSetup === setup;
                return (
                  <button
                    key={setup}
                    type="button"
                    onClick={() => onChangeHouseholdSetup(setup)}
                    className={`rounded-[4px] border px-2.5 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#1B4D3E] bg-[#1B4D3E] text-[#FCFBF9]'
                        : 'border-[#D6CFC2] bg-[#F6F4EF] text-[#182026] hover:bg-[#EAE5DC]'
                    }`}
                  >
                    {setup}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#182026]/80">
              <MapPin className="h-3.5 w-3.5 text-[#1B4D3E]" />
              City Tier
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CITY_TIERS.map((tier) => {
                const active = cityTier === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => onChangeCityTier(tier)}
                    className={`rounded-[4px] border px-3 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#1B4D3E] bg-[#1B4D3E] text-[#FCFBF9]'
                        : 'border-[#D6CFC2] bg-[#F6F4EF] text-[#182026] hover:bg-[#EAE5DC]'
                    }`}
                  >
                    {tier}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Service Logs (1–3) */}
        <div className="mt-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#182026]/80">
              <ClipboardList className="h-3.5 w-3.5 text-[#1B4D3E]" />
              Recently Completed Services ({services.length}/3)
            </div>
            {services.length < 3 && (
              <button
                type="button"
                onClick={onAddService}
                className="inline-flex items-center gap-1 rounded-[4px] border border-[#1B4D3E] bg-[#FCFBF9] px-2.5 py-1 text-xs font-medium text-[#1B4D3E] hover:bg-[#EAE5DC]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Service Log
              </button>
            )}
          </div>

          <div className="space-y-3">
            {services.map((entry, idx) => (
              <div
                key={entry.id}
                className="dispatch-panel p-3.5"
              >
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <label
                      htmlFor={`service-select-${entry.id}`}
                      className="mb-1 block font-mono text-[11px] font-medium text-[#182026]/75"
                    >
                      Service #{idx + 1}
                    </label>
                    <select
                      id={`service-select-${entry.id}`}
                      value={entry.serviceName}
                      onChange={(e) =>
                        onUpdateService(entry.id, { serviceName: e.target.value })
                      }
                      className="dispatch-input w-full px-2.5 py-2 text-sm font-medium"
                    >
                      {SERVICE_NAMES.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-3">
                    <label
                      htmlFor={`elapsed-val-${entry.id}`}
                      className="mb-1 block font-mono text-[11px] font-medium text-[#182026]/75"
                    >
                      Time Elapsed Since Service
                    </label>
                    <div className="flex gap-1.5">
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
                        className="dispatch-input w-20 px-2.5 py-2 font-mono text-sm"
                      />
                      <select
                        aria-label={`Elapsed unit for service ${idx + 1}`}
                        value={entry.elapsedUnit}
                        onChange={(e) =>
                          onUpdateService(entry.id, { elapsedUnit: e.target.value })
                        }
                        className="dispatch-input flex-1 px-2 py-2 text-sm"
                      >
                        <option value="weeks">Weeks ago</option>
                        <option value="months">Months ago</option>
                      </select>
                    </div>
                  </div>

                  <div className="md:col-span-4">
                    <label
                      htmlFor={`notes-${entry.id}`}
                      className="mb-1 block font-mono text-[11px] font-medium text-[#182026]/75"
                    >
                      Optional User / Warranty Notes
                    </label>
                    <input
                      id={`notes-${entry.id}`}
                      type="text"
                      value={entry.notes}
                      onChange={(e) =>
                        onUpdateService(entry.id, { notes: e.target.value })
                      }
                      placeholder="e.g. 1-yr compressor warranty, raw TDS ~680 ppm"
                      className="dispatch-input w-full px-2.5 py-2 text-sm placeholder:text-[#182026]/40"
                    />
                  </div>

                  <div className="flex items-end justify-end md:col-span-1">
                    {services.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveService(entry.id)}
                        title="Remove service row"
                        aria-label={`Remove service ${idx + 1}`}
                        className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[4px] border border-[#D6CFC2] bg-[#FCFBF9] text-[#182026]/70 hover:border-[#C85A32] hover:text-[#C85A32]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-[#D6CFC2] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[11px] text-[#182026]/70">
              Privacy reminder: never enter UC logins, phone numbers, home addresses, or invoices.
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onResetManual}
                disabled={isRunning}
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D6CFC2] bg-[#F6F4EF] px-3.5 py-2 text-xs font-semibold text-[#182026] hover:bg-[#EAE5DC]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={onRunAgent}
                disabled={isRunning || services.length === 0}
                className="inline-flex items-center gap-2 rounded-[4px] border border-[#1B4D3E] bg-[#1B4D3E] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[#FCFBF9] hover:bg-[#153D31] disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {isRunning ? 'Running Upkeep Agent…' : 'Run Upkeep Agent'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
