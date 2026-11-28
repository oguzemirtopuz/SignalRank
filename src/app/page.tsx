'use client';

import React from 'react';
import Link from 'next/link';
import { Activity, ArrowRight, Bot, Check, Code2, Radar, Sparkles } from 'lucide-react';
import { formatAmount, LanguageToggle, useLanguage } from '@/lib/i18n';
import { PRICING_TIERS } from '@/lib/subscription';

export default function LandingPage() {
  const { lang, t } = useLanguage();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white">
            <Activity className="h-5 w-5 text-indigo-400" />
            <span>{t.brandName}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">
              {t.nav.features}
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              {t.nav.howItWorks}
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              {t.nav.pricing}
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <LanguageToggle />
            <Link
              href="/login"
              className="hidden sm:inline-flex rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition-colors"
            >
              {t.nav.login}
            </Link>
            <Link
              href="/dashboard/simulator"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors"
            >
              <span>{t.nav.dashboard}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-4 pt-16 pb-14 text-center sm:px-6 lg:pt-24">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300 mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{t.landing.badge}</span>
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl leading-tight">
          {t.landing.heroTitle}{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
            {t.landing.heroHighlight}
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-zinc-400 leading-relaxed">
          {t.landing.heroSubtitle}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard/simulator"
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition-all"
          >
            <Radar className="h-4 w-4" />
            <span>{t.landing.ctaPrimary}</span>
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 px-6 py-3.5 text-sm font-semibold text-zinc-200 transition-colors"
          >
            <span>{t.landing.ctaSecondary}</span>
          </Link>
        </div>

        {/* Metrics */}
        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="text-2xl font-extrabold text-indigo-400">{t.landing.metric1Val}</div>
            <div className="mt-1 text-xs text-zinc-400">{t.landing.metric1Label}</div>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="text-2xl font-extrabold text-emerald-400">{t.landing.metric2Val}</div>
            <div className="mt-1 text-xs text-zinc-400">{t.landing.metric2Label}</div>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="text-2xl font-extrabold text-violet-400">{t.landing.metric3Val}</div>
            <div className="mt-1 text-xs text-zinc-400">{t.landing.metric3Label}</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 border-t border-zinc-900">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">{t.landing.problemTitle}</h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400">{t.landing.problemSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-3">
            <div className="inline-flex rounded-xl bg-indigo-500/15 p-2.5 text-indigo-400">
              <Bot className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">{t.landing.card1Title}</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">{t.landing.card1Desc}</p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-3">
            <div className="inline-flex rounded-xl bg-emerald-500/15 p-2.5 text-emerald-400">
              <Code2 className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">{t.landing.card2Title}</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">{t.landing.card2Desc}</p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-3">
            <div className="inline-flex rounded-xl bg-violet-500/15 p-2.5 text-violet-400">
              <Radar className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-white">{t.landing.card3Title}</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">{t.landing.card3Desc}</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 border-t border-zinc-900">
        <h2 className="text-center text-2xl sm:text-3xl font-bold text-white mb-12">{t.landing.stepsTitle}</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
            <h3 className="font-bold text-indigo-300">{t.landing.step1Title}</h3>
            <p className="mt-2 text-sm text-zinc-400">{t.landing.step1Desc}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
            <h3 className="font-bold text-indigo-300">{t.landing.step2Title}</h3>
            <p className="mt-2 text-sm text-zinc-400">{t.landing.step2Desc}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6">
            <h3 className="font-bold text-indigo-300">{t.landing.step3Title}</h3>
            <p className="mt-2 text-sm text-zinc-400">{t.landing.step3Desc}</p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 border-t border-zinc-900">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">{t.landing.pricingTitle}</h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400">{t.landing.pricingSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-2xl border p-6 flex flex-col justify-between ${
                tier.highlighted
                  ? 'border-indigo-500 bg-indigo-950/20 shadow-lg shadow-indigo-950/40'
                  : 'border-zinc-800 bg-zinc-900/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">
                    {lang === 'tr' ? tier.nameTr : tier.nameEn}
                  </h3>
                  {tier.highlighted && (
                    <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
                      {t.landing.popularBadge}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs text-zinc-400">
                  {lang === 'tr' ? tier.descTr : tier.descEn}
                </p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-white">
                    {formatAmount(tier.priceMonthlyUsd, lang)}
                  </span>
                  <span className="text-xs text-zinc-400">{t.landing.perMonth}</span>
                </div>
                <ul className="mt-6 space-y-2.5 text-xs text-zinc-300">
                  {(lang === 'tr' ? tier.featuresTr : tier.featuresEn).map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/dashboard/simulator"
                className={`mt-8 block w-full rounded-xl py-2.5 text-center text-xs font-bold transition-colors ${
                  tier.highlighted
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    : 'border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200'
                }`}
              >
                {t.landing.getStarted}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-8 text-center text-xs text-zinc-500">
        {t.landing.footerText}
      </footer>
    </div>
  );
}
