'use client';

import React from 'react';
import { CheckCircle2, Copy, Share2, X, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate, useLanguage } from '@/lib/i18n';
import { GeoAuditRecord } from '@/types/geo';

interface AuditDetailDrawerProps {
  audit: GeoAuditRecord | null;
  onClose: () => void;
}

export function AuditDetailDrawer({ audit, onClose }: AuditDetailDrawerProps) {
  const { lang, t } = useLanguage();

  if (!audit) return null;

  const copyText = (text: string, message: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => toast.success(message)).catch(() => {});
    }
  };

  const shareSummary = `SignalRank GEO Audit — ${audit.targetDomain}\nScore: ${audit.geoScore}/100\n${
    lang === 'tr' ? audit.aiSummaryTr : audit.aiSummaryEn
  }`;

  const priorityLabel = (p: 'critical' | 'high' | 'medium') => {
    if (p === 'critical') return t.audits.priorityCritical;
    if (p === 'high') return t.audits.priorityHigh;
    return t.audits.priorityMedium;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-zinc-950 border-l border-zinc-800 h-full overflow-y-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-white truncate">{t.audits.drawerTitle}</h2>
            <p className="text-sm text-indigo-400 truncate">{audit.targetUrl}</p>
            <p className="text-xs text-zinc-500 mt-1">{formatDate(audit.createdAt, lang)}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`rounded-full px-3 py-1 text-sm font-bold ${
                audit.geoScore >= 70
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}
            >
              {audit.geoScore}/100
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-800 p-2 text-zinc-400 hover:bg-zinc-900 hover:text-white"
              aria-label={t.audits.closeBtn}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => copyText(audit.generatedLlmsTxt, t.audits.copiedToast)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-xs font-semibold text-white transition-colors"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>{t.audits.copyLlmsBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => copyText(audit.generatedJsonLd, t.audits.copiedToast)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-200 transition-colors"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>{t.audits.copyJsonLdBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => copyText(shareSummary, t.audits.shareCopiedToast)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-200 transition-colors"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{t.audits.copyShareBtn}</span>
          </button>
        </div>

        {/* AI Summary */}
        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/20 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
            {t.audits.aiSummaryTitle}
          </h3>
          <p className="text-sm text-zinc-200 leading-relaxed">
            {lang === 'tr' ? audit.aiSummaryTr : audit.aiSummaryEn}
          </p>
        </div>

        {/* Bot Access */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">{t.audits.botAccessTitle}</h3>
          <div className="grid grid-cols-2 gap-2">
            {audit.targetSignals.botAccess.map((b) => (
              <div
                key={b.bot}
                className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5"
              >
                <span className="text-xs font-medium text-zinc-200">{b.bot}</span>
                {b.allowed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t.audits.allowedLabel}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400">
                    <XCircle className="h-3.5 w-3.5" />
                    {t.audits.blockedLabel}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Competitor Comparison */}
        {audit.competitorSignals.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">{t.audits.competitorCompareTitle}</h3>
            <div className="overflow-x-auto rounded-xl border border-zinc-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-900 text-zinc-400">
                  <tr>
                    <th className="px-3 py-2">{t.dashboard.domainCol}</th>
                    <th className="px-3 py-2">{t.dashboard.scoreCol}</th>
                    <th className="px-3 py-2">llms.txt</th>
                    <th className="px-3 py-2">Schema</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  <tr className="bg-indigo-950/20 font-semibold">
                    <td className="px-3 py-2 text-indigo-300">{audit.targetSignals.domain}</td>
                    <td className="px-3 py-2">{audit.targetSignals.geoScore}/100</td>
                    <td className="px-3 py-2">
                      {audit.targetSignals.hasLlmsTxt ? t.audits.presentLabel : t.audits.missingLabel}
                    </td>
                    <td className="px-3 py-2">{audit.targetSignals.jsonLdTypes.length}</td>
                  </tr>
                  {audit.competitorSignals.map((comp) => (
                    <tr key={comp.domain}>
                      <td className="px-3 py-2 text-zinc-200">{comp.domain}</td>
                      <td className="px-3 py-2">{comp.geoScore}/100</td>
                      <td className="px-3 py-2">
                        {comp.hasLlmsTxt ? t.audits.presentLabel : t.audits.missingLabel}
                      </td>
                      <td className="px-3 py-2">{comp.jsonLdTypes.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recommendations */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">{t.audits.recommendationsTitle}</h3>
          <div className="space-y-2.5">
            {audit.recommendations.map((rec) => (
              <div key={rec.id} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">
                    {lang === 'tr' ? rec.titleTr : rec.titleEn}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${
                      rec.priority === 'critical'
                        ? 'bg-rose-500/20 text-rose-300'
                        : rec.priority === 'high'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-sky-500/20 text-sky-300'
                    }`}
                  >
                    {priorityLabel(rec.priority)}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {lang === 'tr' ? rec.detailTr : rec.detailEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
