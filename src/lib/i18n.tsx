'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'tr' | 'en';

export function formatDate(dateInput: string | Date, lang: Language): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return lang === 'tr' ? 'Geçersiz tarih' : 'Invalid date';
  return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatAmount(amountUsd: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'tr' ? 'tr-TR' : 'en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amountUsd);
}

export interface Dictionary {
  brandName: string;
  brandTagline: string;
  nav: {
    features: string;
    howItWorks: string;
    pricing: string;
    dashboard: string;
    login: string;
    overview: string;
    audits: string;
    simulator: string;
    settings: string;
    signOut: string;
    demoBadge: string;
  };
  landing: {
    badge: string;
    heroTitle: string;
    heroHighlight: string;
    heroSubtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    metric1Val: string;
    metric1Label: string;
    metric2Val: string;
    metric2Label: string;
    metric3Val: string;
    metric3Label: string;
    problemTitle: string;
    problemSubtitle: string;
    card1Title: string;
    card1Desc: string;
    card2Title: string;
    card2Desc: string;
    card3Title: string;
    card3Desc: string;
    stepsTitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    pricingTitle: string;
    pricingSubtitle: string;
    perMonth: string;
    getStarted: string;
    popularBadge: string;
    footerText: string;
  };
  login: {
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signInBtn: string;
    signUpBtn: string;
    demoBtn: string;
    demoHint: string;
    switchToSignUp: string;
    switchToSignIn: string;
    successToast: string;
    demoSuccessToast: string;
    errorToast: string;
  };
  dashboard: {
    overviewTitle: string;
    overviewSubtitle: string;
    newAuditBtn: string;
    kpiAvgScore: string;
    kpiTotalAudits: string;
    kpiBlockedBots: string;
    kpiMissingLlms: string;
    recentAuditsTitle: string;
    viewAllBtn: string;
    emptyTitle: string;
    emptyDesc: string;
    runFirstAuditBtn: string;
    domainCol: string;
    scoreCol: string;
    competitorsCol: string;
    statusCol: string;
    dateCol: string;
    actionsCol: string;
    statusCompleted: string;
    statusFailed: string;
    inspectBtn: string;
  };
  audits: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterHigh: string;
    filterRisk: string;
    exportCsvBtn: string;
    csvExportedToast: string;
    drawerTitle: string;
    closeBtn: string;
    copyLlmsBtn: string;
    copyJsonLdBtn: string;
    copiedToast: string;
    copyShareBtn: string;
    shareCopiedToast: string;
    deleteBtn: string;
    deletedToast: string;
    aiSummaryTitle: string;
    recommendationsTitle: string;
    botAccessTitle: string;
    competitorCompareTitle: string;
    allowedLabel: string;
    blockedLabel: string;
    presentLabel: string;
    missingLabel: string;
    priorityCritical: string;
    priorityHigh: string;
    priorityMedium: string;
  };
  simulator: {
    title: string;
    subtitle: string;
    targetUrlLabel: string;
    targetUrlPlaceholder: string;
    competitorsLabel: string;
    competitorPlaceholder: string;
    addCompetitorBtn: string;
    runAuditBtn: string;
    scanningBtn: string;
    latencyLabel: string;
    urlRequiredError: string;
    invalidUrlError: string;
    auditSuccessToast: string;
    auditFailedToast: string;
    tabOverview: string;
    tabBots: string;
    tabLlms: string;
    tabJsonLd: string;
    geoScoreLabel: string;
    responseTimeLabel: string;
    wordCountLabel: string;
    schemasLabel: string;
    noSchemasFound: string;
    llmsPresent: string;
    llmsMissing: string;
    robotsPresent: string;
    robotsMissing: string;
    pricingDetected: string;
    pricingMissing: string;
    samplePresetLabel: string;
    samplePresetBtn: string;
  };
  settings: {
    title: string;
    subtitle: string;
    orgNameLabel: string;
    orgNamePlaceholder: string;
    geminiKeyLabel: string;
    geminiKeyPlaceholder: string;
    geminiKeyHint: string;
    saveBtn: string;
    savedToast: string;
    modeTitle: string;
    modeDemo: string;
    modeLive: string;
    planTitle: string;
    currentPlanLabel: string;
  };
}

const dictionaries: Record<Language, Dictionary> = {
  tr: {
    brandName: 'SignalRank',
    brandTagline: 'AI Arama Görünürlüğü (GEO) & Rakip Atıf Denetçisi',
    nav: {
      features: 'Özellikler',
      howItWorks: 'Nasıl Çalışır',
      pricing: 'Fiyatlandırma',
      dashboard: 'Panel',
      login: 'Giriş Yap',
      overview: 'Genel Bakış',
      audits: 'Denetimler',
      simulator: 'Canlı Tarayıcı',
      settings: 'Ayarlar',
      signOut: 'Çıkış Yap',
      demoBadge: 'Yerel Demo Modu',
    },
    landing: {
      badge: 'Generative Engine Optimization (GEO)',
      heroTitle: 'ChatGPT & Perplexity Neden',
      heroHighlight: 'Rakiplerinizi Öneriyor?',
      heroSubtitle:
        'Web sitenizi ve en fazla 3 rakibinizi canlı tarayın. robots.txt AI bot engellerini, llms.txt eksiklerini ve JSON-LD şema açıklarını 10 saniyede tespit edip düzeltin.',
      ctaPrimary: 'Canlı GEO Tarayıcıyı Başlat',
      ctaSecondary: 'Demo Panele Git',
      metric1Val: '10 sn',
      metric1Label: 'Gerçek URL Tarama Süresi',
      metric2Val: '4+ Bot',
      metric2Label: 'GPTBot, Claude, Perplexity, Gemini',
      metric3Val: '1-Tık',
      metric3Label: 'Hazır llms.txt & JSON-LD Üretimi',
      problemTitle: 'Geleneksel SEO Artık Yetmiyor',
      problemSubtitle:
        'B2B alıcılar artık Google linklerine tıklamak yerine yapay zeka asistanlarına "En iyi araç hangisi?" diye soruyor.',
      card1Title: 'AI Bot Erişim Kontrolü',
      card1Desc:
        'Sitenizin robots.txt dosyasında GPTBot, ClaudeBot veya PerplexityBot engellenmişse yapay zeka sizi hiç göremez.',
      card2Title: 'llms.txt & Yapılandırılmış Veri',
      card2Desc:
        'AI ajanlarının ürününüzü doğru anlaması için gereken /llms.txt ve SoftwareApplication JSON-LD şemalarını otomatik üretin.',
      card3Title: 'Rakip Atıf (Citation) Kıyaslaması',
      card3Desc:
        'Kendi sitenizi aynı anda 3 rakip URL ile yan yana tarayın ve teknik görünürlük farkını sayısal skorla görün.',
      stepsTitle: '3 Adımda AI Görünürlük Denetimi',
      step1Title: '1. URL ve Rakipleri Gir',
      step1Desc: 'Kendi SaaS adresinizi ve en fazla 3 rakibinizin web adresini ekleyin.',
      step2Title: '2. Canlı Teknik Tarama',
      step2Desc: 'Sunucumuz tüm sitelere bağlanıp robots.txt, llms.txt, başlık ve şema sinyallerini çıkarır.',
      step3Title: '3. Kodu Kopyala & Yayınla',
      step3Desc: 'Gemini AI analiziyle üretilen hazır llms.txt ve JSON-LD kodunu sitenize ekleyip puanınızı yükseltin.',
      pricingTitle: 'Şeffaf B2B Fiyatlandırma',
      pricingSubtitle: 'Ücretsiz başlayın, SaaS ekibiniz veya ajansınız büyüdükçe ölçekleyin.',
      perMonth: '/ay',
      getStarted: 'Hemen Başla',
      popularBadge: 'En Popüler',
      footerText: '© 2026 SignalRank — Oğuz Emir Topuz tarafından geliştirildi. Açık kaynak MIT lisansı.',
    },
    login: {
      title: 'SignalRank Hesabına Giriş Yap',
      subtitle: 'GEO denetim geçmişinizi ve rakip takiplerinizi yönetin.',
      emailLabel: 'E-posta Adresi',
      emailPlaceholder: 'kurucu@sirketiniz.com',
      passwordLabel: 'Şifre',
      passwordPlaceholder: '••••••••',
      signInBtn: 'Giriş Yap',
      signUpBtn: 'Hesap Oluştur',
      demoBtn: 'Tek Tıkla Demo Girişi (Kurulumsuz)',
      demoHint: 'Supabase yapılandırılmasa bile tüm özellikleri anında test edebilirsiniz.',
      switchToSignUp: 'Hesabın yok mu? Kayıt ol',
      switchToSignIn: 'Zaten hesabın var mı? Giriş yap',
      successToast: 'Başarıyla giriş yapıldı.',
      demoSuccessToast: 'Demo oturumu başlatıldı!',
      errorToast: 'Giriş sırasında bir hata oluştu.',
    },
    dashboard: {
      overviewTitle: 'GEO Komuta Merkezi',
      overviewSubtitle: 'Markanızın ve rakiplerinizin yapay zeka arama motorlarındaki teknik hazırbulunuşluk özeti.',
      newAuditBtn: 'Yeni Canlı Tarama',
      kpiAvgScore: 'Ortalama GEO Puanı',
      kpiTotalAudits: 'Toplam Denetim',
      kpiBlockedBots: 'Bot Engeli Tespit Edilen',
      kpiMissingLlms: 'llms.txt Eksik Site',
      recentAuditsTitle: 'Son Yapılan GEO Denetimleri',
      viewAllBtn: 'Tümünü Gör',
      emptyTitle: 'Henüz denetim yapılmadı',
      emptyDesc: 'İlk canlı URL GEO taramanızı başlatarak sitenizin ChatGPT ve Perplexity uyumluluğunu ölçün.',
      runFirstAuditBtn: 'İlk Taramayı Başlat',
      domainCol: 'Hedef Alan Adı',
      scoreCol: 'GEO Skoru',
      competitorsCol: 'Rakipler',
      statusCol: 'Durum',
      dateCol: 'Tarih',
      actionsCol: 'İşlem',
      statusCompleted: 'Tamamlandı',
      statusFailed: 'Hata',
      inspectBtn: 'İncele',
    },
    audits: {
      title: 'Denetim Geçmişi & Raporlar',
      subtitle: 'Tüm geçmiş URL taramalarınızı filtreleyin, inceleyin veya CSV olarak dışa aktarın.',
      searchPlaceholder: 'Domain veya URL ara...',
      filterAll: 'Tümü',
      filterHigh: 'Sağlıklı (70+)',
      filterRisk: 'Riskli (<70)',
      exportCsvBtn: 'CSV İndir',
      csvExportedToast: 'Denetim raporu CSV olarak indirildi.',
      drawerTitle: 'GEO Denetim Raporu Detayı',
      closeBtn: 'Kapat',
      copyLlmsBtn: 'llms.txt Kopyala',
      copyJsonLdBtn: 'JSON-LD Kopyala',
      copiedToast: 'Panoya kopyalandı!',
      copyShareBtn: 'Rapor Özetini Kopyala',
      shareCopiedToast: 'Paylaşılabilir özet raporu panoya kopyalandı!',
      deleteBtn: 'Sil',
      deletedToast: 'Denetim kaydı silindi.',
      aiSummaryTitle: 'Gemini AI Teşhis Özeti',
      recommendationsTitle: 'Öncelikli Aksiyon Önerileri',
      botAccessTitle: 'AI Tarayıcı (Bot) Erişim Durumu',
      competitorCompareTitle: 'Rakip Karşılaştırma Tablosu',
      allowedLabel: 'İzin Veriliyor',
      blockedLabel: 'Engelli',
      presentLabel: 'Mevcut',
      missingLabel: 'Eksik',
      priorityCritical: 'Kritik',
      priorityHigh: 'Yüksek',
      priorityMedium: 'Orta',
    },
    simulator: {
      title: 'Canlı URL GEO Tarayıcı & Simülatör',
      subtitle: 'Gerçek web sitelerine HTTP isteği atarak AI bot erişimi, llms.txt ve JSON-LD sinyallerini canlı ölçün.',
      targetUrlLabel: 'Kendi Web Siteniz (Hedef URL)',
      targetUrlPlaceholder: 'https://ornek-saas.com',
      competitorsLabel: 'Rakip URL Adresleri (En fazla 3 adet)',
      competitorPlaceholder: 'https://rakip-saas.com',
      addCompetitorBtn: '+ Rakip Ekle',
      runAuditBtn: 'Canlı GEO Analizini Başlat',
      scanningBtn: 'Siteler Taranıyor...',
      latencyLabel: 'Tarama Süresi',
      urlRequiredError: 'Lütfen geçerli bir hedef URL girin.',
      invalidUrlError: 'URL http:// veya https:// ile başlamalıdır.',
      auditSuccessToast: 'Canlı GEO denetimi başarıyla tamamlandı!',
      auditFailedToast: 'Tarama sırasında hata oluştu.',
      tabOverview: 'Genel Skor & AI Teşhisi',
      tabBots: 'Bot & Teknik Sinyaller',
      tabLlms: 'Üretilen llms.txt',
      tabJsonLd: 'Üretilen JSON-LD',
      geoScoreLabel: 'GEO Hazırlık Puanı',
      responseTimeLabel: 'Yanıt Hızı',
      wordCountLabel: 'İçerik Kelime Sayısı',
      schemasLabel: 'Tespit Edilen Schema Türleri',
      noSchemasFound: 'JSON-LD şeması bulunamadı',
      llmsPresent: 'llms.txt Mevcut',
      llmsMissing: 'llms.txt Yok',
      robotsPresent: 'robots.txt Mevcut',
      robotsMissing: 'robots.txt Yok',
      pricingDetected: 'Fiyat Sinyali Var',
      pricingMissing: 'Fiyat Sinyali Yok',
      samplePresetLabel: 'Hızlı Test:',
      samplePresetBtn: 'Örnek SaaS & Rakipleri Yükle',
    },
    settings: {
      title: 'Organizasyon & API Ayarları',
      subtitle: 'Çalışma alanı bilgilerinizi ve isteğe bağlı Gemini AI anahtarınızı yönetin.',
      orgNameLabel: 'Organizasyon / Marka Adı',
      orgNamePlaceholder: 'Şirket Adı',
      geminiKeyLabel: 'Özel Google Gemini API Anahtarı (İsteğe Bağlı)',
      geminiKeyPlaceholder: 'AIzaSy...',
      geminiKeyHint: 'Boş bırakılırsa sunucu anahtarı veya akıllı teknik analiz motoru kullanılır. Anahtarınız yalnızca tarayıcınızda saklanır.',
      saveBtn: 'Ayarları Kaydet',
      savedToast: 'Ayarlar başarıyla kaydedildi.',
      modeTitle: 'Çalışma Modu',
      modeDemo: 'Yerel Demo & Fallback Modu (Supabase env eksik — sıfır hata ile aktif)',
      modeLive: 'Supabase Multi-Tenant Üretim Modu Aktif',
      planTitle: 'Aktif Abonelik Planı',
      currentPlanLabel: 'Başlangıç Planı (Ücretsiz)',
    },
  },
  en: {
    brandName: 'SignalRank',
    brandTagline: 'AI Search Visibility (GEO) & Competitor Citation Auditor',
    nav: {
      features: 'Features',
      howItWorks: 'How It Works',
      pricing: 'Pricing',
      dashboard: 'Dashboard',
      login: 'Sign In',
      overview: 'Overview',
      audits: 'Audits',
      simulator: 'Live Scanner',
      settings: 'Settings',
      signOut: 'Sign Out',
      demoBadge: 'Local Demo Mode',
    },
    landing: {
      badge: 'Generative Engine Optimization (GEO)',
      heroTitle: 'Why Do ChatGPT & Perplexity',
      heroHighlight: 'Recommend Your Competitors?',
      heroSubtitle:
        'Crawl your live website alongside up to 3 competitors. Detect robots.txt AI crawler blocks, missing llms.txt files, and JSON-LD schema gaps in 10 seconds.',
      ctaPrimary: 'Launch Live GEO Scanner',
      ctaSecondary: 'Open Demo Dashboard',
      metric1Val: '10s',
      metric1Label: 'Real-Time URL Crawl Speed',
      metric2Val: '4+ Bots',
      metric2Label: 'GPTBot, Claude, Perplexity, Gemini',
      metric3Val: '1-Click',
      metric3Label: 'Ready-to-Use llms.txt & JSON-LD',
      problemTitle: 'Traditional SEO Is No Longer Enough',
      problemSubtitle:
        'B2B buyers now ask AI assistants "What is the best software for X?" instead of scrolling through ten blue links.',
      card1Title: 'AI Crawler Access Audit',
      card1Desc:
        'If your robots.txt blocks GPTBot, ClaudeBot, or PerplexityBot, AI answer engines cannot index or cite your product.',
      card2Title: 'llms.txt & Structured Entities',
      card2Desc:
        'Auto-generate compliant /llms.txt manifests and SoftwareApplication JSON-LD schemas so LLMs understand your offering.',
      card3Title: 'Competitor Citation Benchmarking',
      card3Desc:
        'Scan your domain side-by-side against up to 3 competitor URLs and pinpoint exact technical visibility gaps.',
      stepsTitle: '3-Step AI Visibility Workflow',
      step1Title: '1. Enter Your URL & Competitors',
      step1Desc: 'Provide your SaaS domain and up to 3 direct competitor URLs.',
      step2Title: '2. Live Technical Crawl',
      step2Desc: 'Our server fetches live HTML, robots.txt, llms.txt, headings, and structured data across every site.',
      step3Title: '3. Copy Fixes & Ship',
      step3Desc: 'Review Gemini AI insights and paste the generated llms.txt and JSON-LD directly into your app.',
      pricingTitle: 'Simple B2B Pricing',
      pricingSubtitle: 'Start free, then upgrade as your SaaS marketing team or agency scales.',
      perMonth: '/mo',
      getStarted: 'Get Started',
      popularBadge: 'Most Popular',
      footerText: '© 2026 SignalRank — Built by Oğuz Emir Topuz. Open-source under MIT License.',
    },
    login: {
      title: 'Sign In to SignalRank',
      subtitle: 'Manage your GEO visibility audits and competitor benchmarks.',
      emailLabel: 'Email Address',
      emailPlaceholder: 'founder@company.com',
      passwordLabel: 'Password',
      passwordPlaceholder: '••••••••',
      signInBtn: 'Sign In',
      signUpBtn: 'Create Account',
      demoBtn: '1-Click Demo Login (Zero Setup)',
      demoHint: 'Test every feature immediately even without Supabase credentials.',
      switchToSignUp: "Don't have an account? Sign up",
      switchToSignIn: 'Already have an account? Sign in',
      successToast: 'Signed in successfully.',
      demoSuccessToast: 'Demo session started!',
      errorToast: 'Authentication error occurred.',
    },
    dashboard: {
      overviewTitle: 'GEO Command Center',
      overviewSubtitle: 'Technical AI search readiness summary across your brand and tracked competitors.',
      newAuditBtn: 'New Live Audit',
      kpiAvgScore: 'Average GEO Score',
      kpiTotalAudits: 'Total Audits',
      kpiBlockedBots: 'Sites Blocking AI Bots',
      kpiMissingLlms: 'Missing llms.txt',
      recentAuditsTitle: 'Recent GEO Audits',
      viewAllBtn: 'View All',
      emptyTitle: 'No audits yet',
      emptyDesc: 'Run your first live URL GEO scan to measure how ready your site is for ChatGPT and Perplexity.',
      runFirstAuditBtn: 'Run First Scan',
      domainCol: 'Target Domain',
      scoreCol: 'GEO Score',
      competitorsCol: 'Competitors',
      statusCol: 'Status',
      dateCol: 'Date',
      actionsCol: 'Action',
      statusCompleted: 'Completed',
      statusFailed: 'Failed',
      inspectBtn: 'Inspect',
    },
    audits: {
      title: 'Audit History & Reports',
      subtitle: 'Search, filter, inspect, or export your past URL GEO audits to CSV.',
      searchPlaceholder: 'Search domain or URL...',
      filterAll: 'All',
      filterHigh: 'Healthy (70+)',
      filterRisk: 'At Risk (<70)',
      exportCsvBtn: 'Export CSV',
      csvExportedToast: 'Audit report exported as CSV.',
      drawerTitle: 'GEO Audit Report Details',
      closeBtn: 'Close',
      copyLlmsBtn: 'Copy llms.txt',
      copyJsonLdBtn: 'Copy JSON-LD',
      copiedToast: 'Copied to clipboard!',
      copyShareBtn: 'Copy Share Summary',
      shareCopiedToast: 'Shareable audit summary copied to clipboard!',
      deleteBtn: 'Delete',
      deletedToast: 'Audit record deleted.',
      aiSummaryTitle: 'Gemini AI Diagnosis Summary',
      recommendationsTitle: 'Prioritized Action Plan',
      botAccessTitle: 'AI Crawler Access Status',
      competitorCompareTitle: 'Competitor Comparison',
      allowedLabel: 'Allowed',
      blockedLabel: 'Blocked',
      presentLabel: 'Present',
      missingLabel: 'Missing',
      priorityCritical: 'Critical',
      priorityHigh: 'High',
      priorityMedium: 'Medium',
    },
    simulator: {
      title: 'Live URL GEO Scanner & Simulator',
      subtitle: 'Send real HTTP requests to live websites and audit AI bot access, llms.txt, and JSON-LD schemas.',
      targetUrlLabel: 'Your Website (Target URL)',
      targetUrlPlaceholder: 'https://example-saas.com',
      competitorsLabel: 'Competitor URLs (Up to 3)',
      competitorPlaceholder: 'https://competitor-saas.com',
      addCompetitorBtn: '+ Add Competitor',
      runAuditBtn: 'Run Live GEO Audit',
      scanningBtn: 'Crawling Sites...',
      latencyLabel: 'Crawl Latency',
      urlRequiredError: 'Please enter a valid target URL.',
      invalidUrlError: 'URL must start with http:// or https://.',
      auditSuccessToast: 'Live GEO audit completed!',
      auditFailedToast: 'An error occurred during crawling.',
      tabOverview: 'Score & AI Diagnosis',
      tabBots: 'Bots & Technical Signals',
      tabLlms: 'Generated llms.txt',
      tabJsonLd: 'Generated JSON-LD',
      geoScoreLabel: 'GEO Readiness Score',
      responseTimeLabel: 'Response Time',
      wordCountLabel: 'Extracted Word Count',
      schemasLabel: 'Detected Schema Types',
      noSchemasFound: 'No JSON-LD schema detected',
      llmsPresent: 'llms.txt Found',
      llmsMissing: 'llms.txt Missing',
      robotsPresent: 'robots.txt Found',
      robotsMissing: 'robots.txt Missing',
      pricingDetected: 'Pricing Signal Found',
      pricingMissing: 'No Pricing Signal',
      samplePresetLabel: 'Quick Test:',
      samplePresetBtn: 'Load Sample SaaS & Competitors',
    },
    settings: {
      title: 'Organization & API Settings',
      subtitle: 'Manage your workspace details and optional Gemini AI API key.',
      orgNameLabel: 'Organization / Brand Name',
      orgNamePlaceholder: 'Company Name',
      geminiKeyLabel: 'Custom Google Gemini API Key (Optional)',
      geminiKeyPlaceholder: 'AIzaSy...',
      geminiKeyHint: 'If left blank, the server key or built-in technical analyzer is used. Stored only in your browser.',
      saveBtn: 'Save Settings',
      savedToast: 'Settings saved successfully.',
      modeTitle: 'Runtime Mode',
      modeDemo: 'Local Demo & Fallback Mode (Supabase env not configured — running fail-safe)',
      modeLive: 'Supabase Multi-Tenant Production Mode Active',
      planTitle: 'Active Subscription Plan',
      currentPlanLabel: 'Starter Plan (Free)',
    },
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('tr');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('signalrank_lang');
      if (saved === 'en' || saved === 'tr') {
        setLangState(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem('signalrank_lang', next);
    } catch {
      // Ignore storage access errors
    }
  };

  const toggleLang = () => setLang(lang === 'tr' ? 'en' : 'tr');

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t: dictionaries[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}

export function LanguageToggle() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-900 p-0.5 text-xs font-medium">
      <button
        type="button"
        onClick={() => setLang('tr')}
        className={`rounded-md px-2 py-1 transition-colors ${
          lang === 'tr' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
        }`}
      >
        TR
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`rounded-md px-2 py-1 transition-colors ${
          lang === 'en' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
        }`}
      >
        EN
      </button>
    </div>
  );
}
