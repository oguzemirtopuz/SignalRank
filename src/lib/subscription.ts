export interface PricingTier {
  id: 'free' | 'growth' | 'agency';
  priceMonthlyUsd: number;
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
  limits: {
    auditsPerMonth: number;
    competitorsPerAudit: number;
  };
  featuresTr: string[];
  featuresEn: string[];
  highlighted?: boolean;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'free',
    priceMonthlyUsd: 0,
    nameTr: 'Başlangıç',
    nameEn: 'Starter',
    descTr: 'Bireysel geliştiriciler ve ilk GEO testi için.',
    descEn: 'For solo founders running their first GEO readiness check.',
    limits: {
      auditsPerMonth: 5,
      competitorsPerAudit: 1,
    },
    featuresTr: [
      'Aylık 5 canlı URL GEO taraması',
      'robots.txt & llms.txt teknik kontrolü',
      '1 rakip site karşılaştırması',
      'Hazır llms.txt şablon üretimi',
    ],
    featuresEn: [
      '5 live URL GEO audits per month',
      'robots.txt & llms.txt technical check',
      '1 competitor site comparison',
      'Ready-to-paste llms.txt generation',
    ],
  },
  {
    id: 'growth',
    priceMonthlyUsd: 29,
    nameTr: 'Büyüme (Pro)',
    nameEn: 'Growth (Pro)',
    descTr: 'ChatGPT & Perplexity görünürlüğünü artırmak isteyen SaaS ekipleri.',
    descEn: 'For B2B SaaS teams optimizing ChatGPT & Perplexity visibility.',
    limits: {
      auditsPerMonth: 50,
      competitorsPerAudit: 3,
    },
    featuresTr: [
      'Aylık 50 canlı URL GEO taraması',
      '3 rakip siteyle yan yana atıf (citation) kıyaslaması',
      'Gemini AI destekli eksik sayfa ve içerik teşhisi',
      'Otomatik JSON-LD (SoftwareApplication + FAQPage) üretimi',
      'CSV ve paylaşılabilir rapor linki dışa aktarımı',
    ],
    featuresEn: [
      '50 live URL GEO audits per month',
      'Side-by-side comparison with up to 3 competitors',
      'Gemini AI missing-page & citation gap diagnosis',
      'Automated JSON-LD (SoftwareApplication + FAQPage) generator',
      'CSV export and shareable audit report links',
    ],
    highlighted: true,
  },
  {
    id: 'agency',
    priceMonthlyUsd: 79,
    nameTr: 'Ajans',
    nameEn: 'Agency',
    descTr: 'Birden fazla B2B müşteriyi yöneten SEO ve büyüme ajansları.',
    descEn: 'For SEO & growth agencies auditing multiple B2B client domains.',
    limits: {
      auditsPerMonth: 500,
      competitorsPerAudit: 3,
    },
    featuresTr: [
      'Aylık 500 canlı URL GEO taraması',
      'Çoklu müşteri organizasyonu & RLS izolasyonu',
      'Zamanlanmış haftalık AI görünürlük kontrolü',
      'Öncelikli Gemini API kota yönlendirmesi',
    ],
    featuresEn: [
      '500 live URL GEO audits per month',
      'Multi-client organization & RLS isolation',
      'Scheduled weekly AI visibility monitoring',
      'Priority Gemini API quota routing',
    ],
  },
];
