'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { LanguageToggle, useLanguage } from '@/lib/i18n';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        localStorage.setItem('signalrank_demo_user', email || 'demo@signalrank.dev');
        toast.success(t.login.demoSuccessToast);
        router.push('/dashboard');
        return;
      }

      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      toast.success(t.login.successToast);
      router.push('/dashboard');
    } catch {
      toast.error(t.login.errorToast);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    try {
      localStorage.setItem('signalrank_demo_user', 'founder@signalrank.demo');
    } catch {
      // Ignore
    }
    toast.success(t.login.demoSuccessToast);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white">
            <Activity className="h-5 w-5 text-indigo-400" />
            <span>{t.brandName}</span>
          </Link>
          <LanguageToggle />
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-xl font-bold text-white">{t.login.title}</h1>
            <p className="mt-1 text-xs text-zinc-400">{t.login.subtitle}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                {t.login.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.login.emailPlaceholder}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                {t.login.passwordLabel}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.login.passwordPlaceholder}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 py-2.5 text-sm font-bold text-white transition-colors"
            >
              {isSignUp ? t.login.signUpBtn : t.login.signInBtn}
            </button>
          </form>

          <div className="border-t border-zinc-800 pt-4 space-y-2.5">
            <button
              type="button"
              onClick={handleDemoLogin}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 py-2.5 text-xs font-bold text-emerald-300 transition-colors"
            >
              <Sparkles className="h-4 w-4" />
              <span>{t.login.demoBtn}</span>
            </button>
            <p className="text-[11px] text-center text-zinc-500">{t.login.demoHint}</p>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-xs text-indigo-400 hover:text-indigo-300"
            >
              {isSignUp ? t.login.switchToSignIn : t.login.switchToSignUp}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
