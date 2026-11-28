'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  FileSearch,
  LayoutDashboard,
  LogOut,
  Menu,
  Radar,
  Settings,
  X,
} from 'lucide-react';
import { LanguageToggle, useLanguage } from '@/lib/i18n';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/dashboard', label: t.nav.overview, icon: LayoutDashboard },
    { href: '/dashboard/simulator', label: t.nav.simulator, icon: Radar },
    { href: '/dashboard/audits', label: t.nav.audits, icon: FileSearch },
    { href: '/dashboard/settings', label: t.nav.settings, icon: Settings },
  ];

  const handleSignOut = () => {
    try {
      localStorage.removeItem('signalrank_demo_user');
    } catch {
      // Ignore
    }
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between border-b border-zinc-800 bg-zinc-900/60 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-white">
          <Activity className="h-5 w-5 text-indigo-400" />
          <span>{t.brandName}</span>
        </Link>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg border border-zinc-800 p-2 text-zinc-300 hover:bg-zinc-800"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } md:flex md:w-64 md:flex-col md:border-r border-zinc-800 bg-zinc-900/40 shrink-0`}
      >
        <div className="hidden md:flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white">
            <Activity className="h-5 w-5 text-indigo-400" />
            <span>{t.brandName}</span>
          </Link>
          <LanguageToggle />
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800 p-4 space-y-3">
          {!isSupabaseConfigured() && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 text-center">
              {t.nav.demoBadge}
            </div>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.nav.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}
