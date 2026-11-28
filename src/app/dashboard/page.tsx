'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Bot, FileWarning, Gauge, Radar } from 'lucide-react';
import { AuditDetailDrawer } from '@/components/AuditDetailDrawer';
import { DashboardShell } from '@/components/DashboardShell';
import { loadStoredAudits } from '@/lib/demo-store';
import { formatDate, useLanguage } from '@/lib/i18n';
import { GeoAuditRecord } from '@/types/geo';

export default function DashboardOverviewPage() {
  const { lang, t } = useLanguage();
  const [audits, setAudits] = useState<GeoAuditRecord[]>([]);
  const [selectedAudit, setSelectedAudit] = useState<GeoAuditRecord | null>(null);

  useEffect(() => {
    setAudits(loadStoredAudits());
  }, []);

  const totalAudits = audits.length;
  const avgScore =
    totalAudits > 0
      ? Math.round(audits.reduce((sum, a) => sum + a.geoScore, 0) / totalAudits)
      : 0;
  const blockedSites = audits.filter((a) =>
    a.targetSignals.botAccess.some((b) => !b.allowed)
  ).length;
  const missingLlms = audits.filter((a) => !a.targetSignals.hasLlmsTxt).length;

  return (
    <DashboardShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">{t.dashboard.overviewTitle}</h1>
            <p className="mt-1 text-sm text-zinc-400">{t.dashboard.overviewSubtitle}</p>
          </div>
          <Link
            href="/dashboard/simulator"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white transition-colors shrink-0"
          >
            <Radar className="h-4 w-4" />
            <span>{t.dashboard.newAuditBtn}</span>
          </Link>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>{t.dashboard.kpiAvgScore}</span>
              <Gauge className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{avgScore}/100</div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>{t.dashboard.kpiTotalAudits}</span>
              <Radar className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-extrabold text-white">{totalAudits}</div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>{t.dashboard.kpiBlockedBots}</span>
              <Bot className="h-4 w-4 text-rose-400" />
            </div>
            <div className="text-2xl font-extrabold text-rose-400">{blockedSites}</div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>{t.dashboard.kpiMissingLlms}</span>
              <FileWarning className="h-4 w-4 text-amber-400" />
            </div>
            <div className="text-2xl font-extrabold text-amber-400">{missingLlms}</div>
          </div>
        </div>

        {/* Recent Audits */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
            <h2 className="text-sm font-bold text-white">{t.dashboard.recentAuditsTitle}</h2>
            <Link
              href="/dashboard/audits"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
            >
              <span>{t.dashboard.viewAllBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {audits.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-white">{t.dashboard.emptyTitle}</p>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">{t.dashboard.emptyDesc}</p>
              <Link
                href="/dashboard/simulator"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                {t.dashboard.runFirstAuditBtn}
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-900/80 text-zinc-400">
                  <tr>
                    <th className="px-5 py-3">{t.dashboard.domainCol}</th>
                    <th className="px-5 py-3">{t.dashboard.scoreCol}</th>
                    <th className="px-5 py-3">{t.dashboard.competitorsCol}</th>
                    <th className="px-5 py-3">{t.dashboard.statusCol}</th>
                    <th className="px-5 py-3">{t.dashboard.dateCol}</th>
                    <th className="px-5 py-3 text-right">{t.dashboard.actionsCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80">
                  {audits.slice(0, 5).map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-900/40">
                      <td className="px-5 py-3.5 font-semibold text-white">{item.targetDomain}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-bold ${
                            item.geoScore >= 70
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {item.geoScore}/100
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-zinc-400">{item.competitorUrls.length}</td>
                      <td className="px-5 py-3.5">
                        <span className="text-emerald-400 font-medium">
                          {item.status === 'completed' ? t.dashboard.statusCompleted : t.dashboard.statusFailed}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-zinc-400">{formatDate(item.createdAt, lang)}</td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedAudit(item)}
                          className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                        >
                          {t.dashboard.inspectBtn}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <AuditDetailDrawer audit={selectedAudit} onClose={() => setSelectedAudit(null)} />
    </DashboardShell>
  );
}
