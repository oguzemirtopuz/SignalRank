'use client';

import React, { useEffect, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AuditDetailDrawer } from '@/components/AuditDetailDrawer';
import { DashboardShell } from '@/components/DashboardShell';
import { deleteAuditRecord, loadStoredAudits } from '@/lib/demo-store';
import { formatDate, useLanguage } from '@/lib/i18n';
import { GeoAuditRecord } from '@/types/geo';

export default function AuditsPage() {
  const { lang, t } = useLanguage();
  const [audits, setAudits] = useState<GeoAuditRecord[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'high' | 'risk'>('all');
  const [selectedAudit, setSelectedAudit] = useState<GeoAuditRecord | null>(null);

  useEffect(() => {
    setAudits(loadStoredAudits());
  }, []);

  const filtered = audits.filter((a) => {
    const matchesQuery =
      !query.trim() ||
      a.targetDomain.toLowerCase().includes(query.toLowerCase()) ||
      a.targetUrl.toLowerCase().includes(query.toLowerCase());
    if (!matchesQuery) return false;
    if (filter === 'high') return a.geoScore >= 70;
    if (filter === 'risk') return a.geoScore < 70;
    return true;
  });

  const handleDelete = (id: string) => {
    const updated = deleteAuditRecord(id);
    setAudits(updated);
    if (selectedAudit?.id === id) setSelectedAudit(null);
    toast.success(t.audits.deletedToast);
  };

  const handleExportCsv = () => {
    const header = ['Domain', 'URL', 'GEO Score', 'Has llms.txt', 'Competitors', 'Date'];
    const rows = filtered.map((a) => [
      a.targetDomain,
      a.targetUrl,
      String(a.geoScore),
      String(a.targetSignals.hasLlmsTxt),
      String(a.competitorUrls.length),
      a.createdAt,
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `signalrank-audits-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(t.audits.csvExportedToast);
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">{t.audits.title}</h1>
            <p className="mt-1 text-sm text-zinc-400">{t.audits.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>{t.audits.exportCsvBtn}</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.audits.searchPlaceholder}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 pl-9 pr-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 p-1">
            {(['all', 'high', 'risk'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === key ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {key === 'all'
                  ? t.audits.filterAll
                  : key === 'high'
                  ? t.audits.filterHigh
                  : t.audits.filterRisk}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-400">{t.dashboard.emptyTitle}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-900/80 text-zinc-400">
                  <tr>
                    <th className="px-5 py-3">{t.dashboard.domainCol}</th>
                    <th className="px-5 py-3">{t.dashboard.scoreCol}</th>
                    <th className="px-5 py-3">llms.txt</th>
                    <th className="px-5 py-3">{t.dashboard.dateCol}</th>
                    <th className="px-5 py-3 text-right">{t.dashboard.actionsCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-900/40">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-white">{item.targetDomain}</div>
                        <div className="text-[11px] text-zinc-500 truncate max-w-xs">{item.targetUrl}</div>
                      </td>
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
                      <td className="px-5 py-3.5">
                        {item.targetSignals.hasLlmsTxt ? (
                          <span className="text-emerald-400 font-medium">{t.audits.presentLabel}</span>
                        ) : (
                          <span className="text-amber-400 font-medium">{t.audits.missingLabel}</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-zinc-400">{formatDate(item.createdAt, lang)}</td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => setSelectedAudit(item)}
                          className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                        >
                          {t.dashboard.inspectBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                          aria-label={t.audits.deleteBtn}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
