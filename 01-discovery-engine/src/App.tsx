import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import initialData from './data/discovery.json';

type DiscoveryData = typeof initialData;

const TOUR_STEPS = [
  { id: 'hero', title: 'In 60 Seconds', caption: 'Core business metric, sample size, Golden Set agreement, and top 3 insights.' },
  { id: 'pipeline', title: 'How the Engine Works', caption: '4-step funnel from 2,500 raw Play Store reviews down to 200 high-signal items.' },
  { id: 'sources', title: 'Sources & Volume', caption: '8 public sources with collection method, date range, and known bias.' },
  { id: 'themes', title: 'Themes Explorer', caption: 'Toggle Raw vs. Bias-adjusted shares and inspect matching customer quotes.' },
  { id: 'opportunities', title: 'Opportunity Areas', caption: 'Adjust Reach, Impact, Confidence, and Effort weights live.' },
  { id: 'evidence', title: 'AI Evidence Log', caption: '20-item Golden Set agreement and 3 real keyword rules we caught and fixed.' },
];

export default function App() {
  const [data, setData] = useState<DiscoveryData>(initialData);
  const [activeNav, setActiveNav] = useState<string>('hero');
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [biasAdjusted, setBiasAdjusted] = useState<boolean>(true);
  const [selectedThemeId, setSelectedThemeId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyDisagreements, setOnlyDisagreements] = useState<boolean>(false);
  const [openQuestionId, setOpenQuestionId] = useState<string | null>('q1');
  const [weights, setWeights] = useState({ reach: 1, impact: 1, confidence: 1, effort: 1 });
  const [uploadError, setUploadError] = useState<string | null>(null);

  const items = data.items || [];
  const themes = data.themes || [];
  const goldenSet = data.golden_set || [];

  const goldenAgreement = useMemo(() => {
    if (goldenSet.length === 0) return 0;
    const matches = goldenSet.filter(
      (g) => g.labels.primary_theme.human === g.labels.primary_theme.ai
    ).length;
    return Math.round((matches / goldenSet.length) * 100);
  }, [goldenSet]);

  const themeStats = useMemo(() => {
    const totalWeight = items.reduce((s, it) => s + (biasAdjusted ? it.weight : 1), 0) || 1;
    return themes.map((t) => {
      const matching = items.filter((it) => it.theme_ids.includes(t.id));
      const wSum = matching.reduce((s, it) => s + (biasAdjusted ? it.weight : 1), 0);
      return {
        ...t,
        count: matching.length,
        share: Math.round((wSum / totalWeight) * 100),
      };
    });
  }, [items, themes, biasAdjusted]);

  const filteredQuotes = useMemo(() => {
    return items.filter((it) => {
      const matchTheme = selectedThemeId === 'all' || it.theme_ids.includes(selectedThemeId);
      const matchQuery = !searchQuery.trim() || it.text.toLowerCase().includes(searchQuery.toLowerCase());
      return matchTheme && matchQuery;
    });
  }, [items, selectedThemeId, searchQuery]);

  const rankedOpportunities = useMemo(() => {
    return [...(data.opportunities || [])]
      .map((opp) => {
        const r = (opp.reach ?? 0.3) * weights.reach;
        const im = opp.impact * weights.impact;
        const c = (opp.confidence ?? 0.7) * weights.confidence;
        const e = Math.max(0.5, opp.effort * weights.effort);
        const score = Number(((r * im * c * 10) / e).toFixed(1));
        return { ...opp, score };
      })
      .sort((a, b) => b.score - a.score);
  }, [data.opportunities, weights]);

  const visibleGoldenSet = useMemo(() => {
    if (!onlyDisagreements) return goldenSet;
    return goldenSet.filter((g) => g.labels.primary_theme.human !== g.labels.primary_theme.ai);
  }, [goldenSet, onlyDisagreements]);

  function handleJsonUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.meta || !Array.isArray(parsed.items) || !Array.isArray(parsed.themes)) {
          setUploadError('Invalid schema: JSON must include meta, items[], and themes[].');
          return;
        }
        setData(parsed);
        setUploadError(null);
      } catch {
        setUploadError('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans">
      {data.meta.is_sample && (
        <div className="fixed bottom-4 left-4 z-30 rounded-full border border-slate-200 bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-slate-600 shadow-sm backdrop-blur">
          Sample data
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <svg
              width="32"
              height="32"
              viewBox="0 0 38 38"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="HomeLog by UC logo"
              className="shrink-0"
            >
              <rect width="38" height="38" rx="10" fill="#0F0F0F" />
              <path d="M9 15.5L19 8L29 15.5" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M11.5 18.5V29M17.5 18.5V29M11.5 23.75H17.5" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M22 18.5V29H27.5" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <div className="text-sm font-extrabold leading-none text-[#0F0F0F]">HomeLog</div>
              <div className="text-[9px] font-bold tracking-[0.14em] text-[#6E42E5] uppercase mt-0.5">
                BY URBAN COMPANY
              </div>
            </div>
          </div>
          <nav className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
            {[
              { id: 'hero', label: 'In 60s' },
              { id: 'pipeline', label: 'Engine' },
              { id: 'sources', label: 'Sources' },
              { id: 'themes', label: 'Themes' },
              { id: 'opportunities', label: 'Opportunities' },
              { id: 'evidence', label: 'Evidence Log' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveNav(item.id)}
                className={`pb-0.5 border-b-2 transition-colors ${
                  activeNav === item.id
                    ? 'text-[#7C5DFA] border-[#7C5DFA]'
                    : 'border-transparent hover:text-[#7C5DFA]'
                }`}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => setTourIndex(0)}
              className="rounded-full bg-indigo-600 px-3 py-1 text-white hover:bg-indigo-700"
            >
              Take the 2-minute tour
            </button>
          </nav>
        </div>
      </header>

      {tourIndex !== null && (
        <div className="fixed bottom-4 right-4 z-40 w-80 rounded-xl border border-indigo-200 bg-white p-4 shadow-lg">
          <div className="text-[11px] font-bold uppercase text-indigo-600">
            Tour {tourIndex + 1} of {TOUR_STEPS.length}: {TOUR_STEPS[tourIndex].title}
          </div>
          <p className="mt-1 text-xs text-slate-600">{TOUR_STEPS[tourIndex].caption}</p>
          <div className="mt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTourIndex(Math.max(0, tourIndex - 1))}
              disabled={tourIndex === 0}
              className="text-xs font-semibold text-slate-500 disabled:opacity-40"
            >
              Back
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTourIndex(null)}
                className="text-xs font-semibold text-slate-500"
              >
                Exit
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tourIndex + 1 < TOUR_STEPS.length) {
                    const next = tourIndex + 1;
                    setTourIndex(next);
                    document.getElementById(TOUR_STEPS[next].id)?.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    setTourIndex(null);
                  }
                }}
                className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
              >
                {tourIndex + 1 < TOUR_STEPS.length ? 'Next' : 'Finish'}
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-[1100px] space-y-12 px-4 py-8">
        {/* 3.1 IN 60 SECONDS */}
        <section id="hero" className="space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              Business Metric: {data.meta.business_metric}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Satisfied Urban Company users lapse within 90 days because they forget what was serviced and when upkeep is due.
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Data window: {data.meta.data_window.from} to {data.meta.data_window.to}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-semibold text-slate-500">Items analysed</div>
              <div className="mt-1 text-2xl font-extrabold">{items.length}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-semibold text-slate-500">Sources</div>
              <div className="mt-1 text-2xl font-extrabold">{data.sources.length}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-semibold text-slate-500">Golden-set agreement</div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-600">{goldenAgreement}%</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-semibold text-slate-500">Opportunity areas</div>
              <div className="mt-1 text-2xl font-extrabold">{rankedOpportunities.length}</div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {data.headlines.map((h, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4">
                <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Strong evidence
                </span>
                <p className="mt-2 text-xs font-medium leading-relaxed text-slate-700">{h.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3.2 HOW THE ENGINE WORKS */}
        <section id="pipeline" className="space-y-4">
          <h2 className="text-lg font-extrabold">
            How the engine works: 2,500 raw reviews filtered down to 200 high-signal items.
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {data.pipeline.map((step, idx) => (
              <button
                key={step.step}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  activeStep === idx
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="text-[11px] font-bold text-indigo-600">Step {step.step}: {step.name}</div>
                <div className="mt-1 text-xs font-bold">{step.items_in} → {step.items_out}</div>
              </button>
            ))}
          </div>
          {data.pipeline[activeStep] && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs space-y-2">
              <div className="font-bold text-sm">{data.pipeline[activeStep].name}</div>
              <p className="text-slate-600">{data.pipeline[activeStep].what_happens}</p>
              <div className="grid gap-2 sm:grid-cols-2 pt-2">
                <div className="rounded-lg bg-slate-50 p-3">
                  <span className="font-bold">AI role:</span> {data.pipeline[activeStep].ai_role}
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <span className="font-bold">Human check:</span> {data.pipeline[activeStep].human_check}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 3.3 SOURCES & VOLUME */}
        <section id="sources" className="space-y-4">
          <h2 className="text-lg font-extrabold">
            Sources & volume: 8 public sources analysed with zero UC account scraping or PII.
          </h2>
          <div className="h-64 rounded-xl border border-slate-200 bg-white p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.sources} layout="vertical" margin={{ left: 100 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="items_kept" fill="#4F46E5" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 3.4 WHAT PEOPLE TOLD US */}
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold">What people told us</h2>
          {data.questions.map((q) => (
            <div key={q.id} className="rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setOpenQuestionId(openQuestionId === q.id ? null : q.id)}
                className="flex w-full items-center justify-between p-4 text-left text-xs font-bold"
              >
                <span>{q.question}</span>
                <span>{openQuestionId === q.id ? '−' : '+'}</span>
              </button>
              {openQuestionId === q.id && (
                <div className="border-t border-slate-100 p-4 text-xs text-slate-600 space-y-2">
                  <p className="font-semibold text-slate-800">{q.short_answer}</p>
                  <p>{q.long_answer}</p>
                  <p className="text-[11px] text-slate-400">What we can&apos;t tell: {q.cant_tell}</p>
                </div>
              )}
            </div>
          ))}
        </section>

        {/* 3.5 THEMES EXPLORER */}
        <section id="themes" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">
              Themes explorer: Preventive upkeep and post-service memory drive 75% of silent churn.
            </h2>
            <button
              type="button"
              onClick={() => setBiasAdjusted((b) => !b)}
              className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold"
            >
              {biasAdjusted ? 'Showing: Bias-adjusted' : 'Showing: Raw counts'}
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
              <button
                type="button"
                onClick={() => setSelectedThemeId('all')}
                className={`w-full rounded-lg border p-2.5 text-left text-xs font-bold ${
                  selectedThemeId === 'all' ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200'
                }`}
              >
                All themes (n = {items.length})
              </button>
              {themeStats.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedThemeId(t.id)}
                  className={`w-full rounded-lg border p-3 text-left text-xs ${
                    selectedThemeId === t.id ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200'
                  }`}
                >
                  <div className="flex justify-between font-bold">
                    <span>{t.name}</span>
                    <span>{t.share}% (n = {t.count})</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${t.share}%` }} />
                  </div>
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search quotes..."
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
              <div className="max-h-72 space-y-2 overflow-y-auto">
                {filteredQuotes.slice(0, 12).map((q) => (
                  <div key={q.id} className="rounded-lg bg-slate-50 p-3 text-xs">
                    <p>{q.text}</p>
                    <div className="mt-1 text-[10px] text-slate-400">
                      {q.service_category} · {q.household_type} · {q.outcome}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3.12 OPPORTUNITY AREAS */}
        <section id="opportunities" className="space-y-4">
          <h2 className="text-lg font-extrabold">
            Opportunity areas: Post-Service Home Diary ranks #1 across weight settings.
          </h2>
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
            {(['reach', 'impact', 'confidence', 'effort'] as const).map((k) => (
              <label key={k} className="text-xs font-semibold capitalize">
                {k}: {weights[k]}x
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.5"
                  value={weights[k]}
                  onChange={(e) => setWeights((w) => ({ ...w, [k]: Number(e.target.value) }))}
                  className="mt-1 w-full accent-indigo-600"
                />
              </label>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {rankedOpportunities.map((opp, idx) => (
              <div key={opp.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-600">#{idx + 1}</span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700">
                    Score: {opp.score}
                  </span>
                </div>
                <div className="text-sm font-extrabold">{opp.name}</div>
                <p className="text-xs text-slate-600">{opp.problem}</p>
                <div className="text-[11px] text-slate-500">First test: {opp.first_test}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 3.14 AI EVIDENCE LOG */}
        <section id="evidence" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">
              AI Evidence Log: {goldenAgreement}% Golden Set agreement and 3 fixed classifier mistakes.
            </h2>
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={onlyDisagreements}
                onChange={(e) => setOnlyDisagreements(e.target.checked)}
              />
              Show only disagreements
            </label>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Review</th>
                  <th className="p-3">Human</th>
                  <th className="p-3">AI</th>
                  <th className="p-3">Note</th>
                </tr>
              </thead>
              <tbody>
                {visibleGoldenSet.slice(0, 10).map((g) => (
                  <tr key={g.item_id} className="border-t border-slate-100">
                    <td className="p-3 font-bold">{g.item_id}</td>
                    <td className="p-3">{g.text}</td>
                    <td className="p-3">{g.labels.primary_theme.human}</td>
                    <td className="p-3">{g.labels.primary_theme.ai}</td>
                    <td className="p-3 text-slate-500">{g.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {data.corrections.map((c) => (
              <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-1">
                <div className="font-bold text-indigo-600">{c.id}: {c.title}</div>
                <p className="text-slate-600">{c.why_wrong}</p>
                <p className="font-semibold text-emerald-700">Fix: {c.fix}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-6">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-4 text-xs">
          <span className="text-slate-500">HomeLog by Urban Company · 90-Day Repeat Discovery Engine</span>
          <div>
            <label className="cursor-pointer rounded-full border border-slate-300 px-3 py-1.5 font-semibold hover:bg-slate-50">
              Load your own data (JSON)
              <input type="file" accept="application/json" onChange={handleJsonUpload} className="hidden" />
            </label>
            {uploadError && <span className="ml-3 text-red-600">{uploadError}</span>}
          </div>
        </div>
      </footer>
    </div>
  );
}
