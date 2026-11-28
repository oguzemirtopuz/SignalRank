'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Plus,
  Radar,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { DashboardShell } from '@/components/DashboardShell';
import { loadWorkspaceSettings, saveAuditRecord } from '@/lib/demo-store';
import { useLanguage } from '@/lib/i18n';
import { GeoAuditRecord } from '@/types/geo';

export default function SimulatorPage() {
  const { lang, t } = useLanguage();
  const [targetUrl, setTargetUrl] = useState('');
  const [competitors, setCompetitors] = useState<string[]>(['']);
  const [loading, setLoading] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [result, setResult] = useState<GeoAuditRecord | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'bots' | 'llms' | 'jsonld'>('overview');

  useEffect(() => {
    if (!loading) return;
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 100);
    return () => clearInterval(timer);
  }, [loading]);

  const loadPreset = () => {
    setTargetUrl('https://vercel.com');
    setCompetitors(['https://netlify.com', 'https://render.com']);
  };

  const addCompetitor = () => {
    if (competitors.length < 3) {
      setCompetitors([...competitors, '']);
    }
  };

  const removeCompetitor = (idx: number) => {
    setCompetitors(competitors.filter((_, i) => i !== idx));
  };

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      toast.error(t.simulator.urlRequiredError);
      return;
    }

    setLoading(true);
    setElapsedMs(0);

    try {
      const settings = loadWorkspaceSettings();
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUrl: trimmed,
          competitorUrls: competitors.map((c) => c.trim()).filter(Boolean),
          customGeminiKey: settings.customGeminiKey || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.audit) {
        throw new Error(data.error || t.simulator.auditFailedToast);
      }

      setResult(data.audit);
      saveAuditRecord(data.audit);
      setActiveTab('overview');
      toast.success(t.simulator.auditSuccessToast);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t.simulator.auditFailedToast;
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const copyCode = (text: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => toast.success(t.audits.copiedToast)).catch(() => {});
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">{t.simulator.title}</h1>
            <p className="mt-1 text-sm text-zinc-400">{t.simulator.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={loadPreset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-3 py-2 text-xs font-semibold text-indigo-300 transition-colors shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.simulator.samplePresetBtn}</span>
          </button>
        </div>

        {/* Scanner Form */}
        <form
          onSubmit={handleRunAudit}
          className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              {t.simulator.targetUrlLabel}
            </label>
            <input
              type="text"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder={t.simulator.targetUrlPlaceholder}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-300">
                {t.simulator.competitorsLabel}
              </label>
              {competitors.length < 3 && (
                <button
                  type="button"
                  onClick={addCompetitor}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.simulator.addCompetitorBtn}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {competitors.map((comp, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={comp}
                    onChange={(e) => {
                      const next = [...competitors];
                      next[idx] = e.target.value;
                      setCompetitors(next);
                    }}
                    placeholder={t.simulator.competitorPlaceholder}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
                  />
                  {competitors.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCompetitor(idx)}
                      className="rounded-lg border border-zinc-800 p-2 text-zinc-400 hover:text-rose-400"
                      aria-label={t.audits.deleteBtn}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Clock className="h-3.5 w-3.5" />
              <span>
                {t.simulator.latencyLabel}: {(elapsedMs / 1000).toFixed(1)}s
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-5 py-2.5 text-xs font-bold text-white transition-colors"
            >
              <Radar className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? t.simulator.scanningBtn : t.simulator.runAuditBtn}</span>
            </button>
          </div>
        </form>

        {/* Results */}
        {result && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 overflow-hidden">
            {/* Tabs */}
            <div className="flex flex-wrap border-b border-zinc-800 bg-zinc-900/80 px-4 pt-3 gap-2">
              {(
                [
                  { id: 'overview', label: t.simulator.tabOverview },
                  { id: 'bots', label: t.simulator.tabBots },
                  { id: 'llms', label: t.simulator.tabLlms },
                  { id: 'jsonld', label: t.simulator.tabJsonLd },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-t-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-zinc-950 text-indigo-300 border-t border-x border-zinc-800'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6 space-y-6">
              {activeTab === 'overview' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                      <div className="text-xs text-zinc-400">{t.simulator.geoScoreLabel}</div>
                      <div className="mt-1 text-2xl font-extrabold text-indigo-400">
                        {result.geoScore}/100
                      </div>
                    </div>
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                      <div className="text-xs text-zinc-400">{t.simulator.responseTimeLabel}</div>
                      <div className="mt-1 text-2xl font-extrabold text-white">
                        {result.targetSignals.responseTimeMs}ms
                      </div>
                    </div>
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                      <div className="text-xs text-zinc-400">{t.simulator.wordCountLabel}</div>
                      <div className="mt-1 text-2xl font-extrabold text-white">
                        {result.targetSignals.wordCount}
                      </div>
                    </div>
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                      <div className="text-xs text-zinc-400">llms.txt</div>
                      <div
                        className={`mt-1 text-sm font-bold ${
                          result.targetSignals.hasLlmsTxt ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {result.targetSignals.hasLlmsTxt
                          ? t.simulator.llmsPresent
                          : t.simulator.llmsMissing}
                      </div>
                    </div>
                  </div>

                  {/* AI Diagnosis */}
                  <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase text-indigo-300">
                      {t.audits.aiSummaryTitle}
                    </h3>
                    <p className="text-sm text-zinc-200 leading-relaxed">
                      {lang === 'tr' ? result.aiSummaryTr : result.aiSummaryEn}
                    </p>
                  </div>

                  {/* Competitor Comparison */}
                  {result.competitorSignals.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-white">
                        {t.audits.competitorCompareTitle}
                      </h3>
                      <div className="overflow-x-auto rounded-xl border border-zinc-800">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-zinc-950 text-zinc-400">
                            <tr>
                              <th className="px-4 py-2.5">{t.dashboard.domainCol}</th>
                              <th className="px-4 py-2.5">{t.dashboard.scoreCol}</th>
                              <th className="px-4 py-2.5">llms.txt</th>
                              <th className="px-4 py-2.5">Schema</th>
                              <th className="px-4 py-2.5">{t.simulator.responseTimeLabel}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-800">
                            <tr className="bg-indigo-950/20 font-semibold">
                              <td className="px-4 py-2.5 text-indigo-300">{result.targetSignals.domain}</td>
                              <td className="px-4 py-2.5">{result.targetSignals.geoScore}/100</td>
                              <td className="px-4 py-2.5">
                                {result.targetSignals.hasLlmsTxt
                                  ? t.audits.presentLabel
                                  : t.audits.missingLabel}
                              </td>
                              <td className="px-4 py-2.5">
                                {result.targetSignals.jsonLdTypes.join(', ') || '-'}
                              </td>
                              <td className="px-4 py-2.5">{result.targetSignals.responseTimeMs}ms</td>
                            </tr>
                            {result.competitorSignals.map((comp) => (
                              <tr key={comp.domain}>
                                <td className="px-4 py-2.5 text-zinc-200">{comp.domain}</td>
                                <td className="px-4 py-2.5">{comp.geoScore}/100</td>
                                <td className="px-4 py-2.5">
                                  {comp.hasLlmsTxt ? t.audits.presentLabel : t.audits.missingLabel}
                                </td>
                                <td className="px-4 py-2.5">
                                  {comp.jsonLdTypes.join(', ') || '-'}
                                </td>
                                <td className="px-4 py-2.5">{comp.responseTimeMs}ms</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              )}

              {activeTab === 'bots' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.targetSignals.botAccess.map((bot) => (
                      <div
                        key={bot.bot}
                        className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                      >
                        <div>
                          <div className="text-sm font-bold text-white">{bot.bot}</div>
                          <div className="text-xs text-zinc-500">{bot.rule}</div>
                        </div>
                        {bot.allowed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" />
                            {t.audits.allowedLabel}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-400">
                            <XCircle className="h-4 w-4" />
                            {t.audits.blockedLabel}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2 text-xs">
                    <div className="font-semibold text-zinc-300">{t.simulator.schemasLabel}:</div>
                    <div className="text-zinc-400">
                      {result.targetSignals.jsonLdTypes.length > 0
                        ? result.targetSignals.jsonLdTypes.join(', ')
                        : t.simulator.noSchemasFound}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'llms' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => copyCode(result.generatedLlmsTxt)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t.audits.copyLlmsBtn}</span>
                    </button>
                  </div>
                  <pre className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-emerald-300 leading-relaxed">
                    {result.generatedLlmsTxt}
                  </pre>
                </div>
              )}

              {activeTab === 'jsonld' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => copyCode(result.generatedJsonLd)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t.audits.copyJsonLdBtn}</span>
                    </button>
                  </div>
                  <pre className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-indigo-300 leading-relaxed">
                    {result.generatedJsonLd}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
