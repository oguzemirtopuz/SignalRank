'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardShell } from '@/components/DashboardShell';
import { loadWorkspaceSettings, saveWorkspaceSettings } from '@/lib/demo-store';
import { useLanguage } from '@/lib/i18n';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export default function SettingsPage() {
  const { t } = useLanguage();
  const [orgName, setOrgName] = useState('SignalRank Demo Org');
  const [customGeminiKey, setCustomGeminiKey] = useState('');

  useEffect(() => {
    const loaded = loadWorkspaceSettings();
    setOrgName(loaded.orgName);
    setCustomGeminiKey(loaded.customGeminiKey);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveWorkspaceSettings({ orgName: orgName.trim() || 'SignalRank Demo Org', customGeminiKey: customGeminiKey.trim() });
    toast.success(t.settings.savedToast);
  };

  return (
    <DashboardShell>
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">{t.settings.title}</h1>
          <p className="mt-1 text-sm text-zinc-400">{t.settings.subtitle}</p>
        </div>

        <form onSubmit={handleSave} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              {t.settings.orgNameLabel}
            </label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder={t.settings.orgNamePlaceholder}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              {t.settings.geminiKeyLabel}
            </label>
            <input
              type="password"
              value={customGeminiKey}
              onChange={(e) => setCustomGeminiKey(e.target.value)}
              placeholder={t.settings.geminiKeyPlaceholder}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
            <p className="mt-1.5 text-xs text-zinc-500">{t.settings.geminiKeyHint}</p>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-bold text-white transition-colors"
          >
            <Save className="h-4 w-4" />
            <span>{t.settings.saveBtn}</span>
          </button>
        </form>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 space-y-3">
          <div>
            <div className="text-xs font-semibold text-zinc-400">{t.settings.modeTitle}</div>
            <div className="mt-1 text-sm font-medium text-amber-300">
              {isSupabaseConfigured() ? t.settings.modeLive : t.settings.modeDemo}
            </div>
          </div>
          <div className="border-t border-zinc-800 pt-3">
            <div className="text-xs font-semibold text-zinc-400">{t.settings.planTitle}</div>
            <div className="mt-1 text-sm font-medium text-indigo-300">{t.settings.currentPlanLabel}</div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
