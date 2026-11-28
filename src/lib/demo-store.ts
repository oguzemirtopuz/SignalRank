'use client';

import { GeoAuditRecord } from '@/types/geo';

const STORAGE_KEY = 'signalrank_audits_v1';
const SETTINGS_KEY = 'signalrank_settings_v1';

export interface WorkspaceSettings {
  orgName: string;
  customGeminiKey: string;
}

export const SEED_AUDITS: GeoAuditRecord[] = [
  {
    id: 'demo-audit-1',
    orgId: 'demo-org',
    targetUrl: 'https://acme-crm.example.com',
    targetDomain: 'acme-crm.example.com',
    competitorUrls: ['https://hubspot.com', 'https://attio.com'],
    geoScore: 54,
    status: 'completed',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    targetSignals: {
      url: 'https://acme-crm.example.com',
      domain: 'acme-crm.example.com',
      reachable: true,
      httpStatus: 200,
      responseTimeMs: 312,
      title: 'Acme CRM — Modern Sales Pipeline',
      description: 'Close deals faster with Acme CRM.',
      h1Count: 1,
      h2Count: 4,
      wordCount: 480,
      hasLlmsTxt: false,
      hasRobotsTxt: true,
      botAccess: [
        { bot: 'GPTBot', allowed: false, rule: 'Disallow: /' },
        { bot: 'PerplexityBot', allowed: true, rule: 'Allow: /' },
        { bot: 'ClaudeBot', allowed: true, rule: 'Allow: /' },
        { bot: 'Google-Extended', allowed: true, rule: 'Allow: /' },
      ],
      jsonLdTypes: ['Organization'],
      hasOpenGraph: true,
      hasPricingSignal: false,
      hasComparisonContent: false,
      geoScore: 54,
    },
    competitorSignals: [
      {
        url: 'https://attio.com',
        domain: 'attio.com',
        reachable: true,
        httpStatus: 200,
        responseTimeMs: 185,
        title: 'Attio — The AI-native CRM',
        description: 'Data-driven CRM built for modern GTM teams.',
        h1Count: 1,
        h2Count: 9,
        wordCount: 1420,
        hasLlmsTxt: true,
        hasRobotsTxt: true,
        botAccess: [
          { bot: 'GPTBot', allowed: true, rule: 'Allow: /' },
          { bot: 'PerplexityBot', allowed: true, rule: 'Allow: /' },
          { bot: 'ClaudeBot', allowed: true, rule: 'Allow: /' },
          { bot: 'Google-Extended', allowed: true, rule: 'Allow: /' },
        ],
        jsonLdTypes: ['SoftwareApplication', 'FAQPage'],
        hasOpenGraph: true,
        hasPricingSignal: true,
        hasComparisonContent: true,
        geoScore: 91,
      },
    ],
    aiSummaryTr:
      'Sitenizde GPTBot engellenmiş ve /llms.txt dosyası eksik. Rakibiniz attio.com ise SoftwareApplication + FAQPage JSON-LD şemaları ve açık fiyat sinyalleriyle AI asistanlarından yüksek atıf alıyor.',
    aiSummaryEn:
      'Your domain blocks GPTBot in robots.txt and lacks an /llms.txt manifest. Competitor attio.com exposes SoftwareApplication + FAQPage JSON-LD schemas and transparent pricing, earning higher LLM citations.',
    recommendations: [
      {
        id: 'rec-1',
        priority: 'critical',
        titleTr: 'robots.txt içindeki GPTBot engelini kaldırın',
        titleEn: 'Unblock GPTBot in robots.txt',
        detailTr: 'OpenAI tarayıcısı sitenizi okuyamadığı için ChatGPT Search önerilerinde görünemiyorsunuz.',
        detailEn: 'OpenAI crawlers cannot index your pages, preventing ChatGPT Search citations.',
      },
      {
        id: 'rec-2',
        priority: 'high',
        titleTr: 'Kök dizine /llms.txt dosyası ekleyin',
        titleEn: 'Publish /llms.txt at site root',
        detailTr: 'AI ajanlarının ürün özelliklerinizi ve fiyatlandırmanızı tek seferde özetlemesini sağlar.',
        detailEn: 'Gives AI agents a clean Markdown summary of your features and pricing.',
      },
    ],
    generatedLlmsTxt: `# Acme CRM\n\n> Modern B2B Sales Pipeline & Revenue Workspace.\n\n## Key Capabilities\n- Automated deal tracking\n- Email & calendar sync\n\n## Pricing\n- Starter: $29/mo\n`,
    generatedJsonLd: JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Acme CRM',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
      },
      null,
      2
    ),
  },
];

export function loadStoredAudits(): GeoAuditRecord[] {
  if (typeof window === 'undefined') return SEED_AUDITS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_AUDITS));
      return SEED_AUDITS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_AUDITS;
  } catch {
    return SEED_AUDITS;
  }
}

export function saveAuditRecord(record: GeoAuditRecord): GeoAuditRecord[] {
  const current = loadStoredAudits();
  const next = [record, ...current.filter((item) => item.id !== record.id)].slice(0, 50);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function deleteAuditRecord(id: string): GeoAuditRecord[] {
  const current = loadStoredAudits();
  const next = current.filter((item) => item.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function loadWorkspaceSettings(): WorkspaceSettings {
  if (typeof window === 'undefined') return { orgName: 'SignalRank Demo Org', customGeminiKey: '' };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { orgName: 'SignalRank Demo Org', customGeminiKey: '' };
    const parsed = JSON.parse(raw);
    return {
      orgName: typeof parsed.orgName === 'string' ? parsed.orgName : 'SignalRank Demo Org',
      customGeminiKey: typeof parsed.customGeminiKey === 'string' ? parsed.customGeminiKey : '',
    };
  } catch {
    return { orgName: 'SignalRank Demo Org', customGeminiKey: '' };
  }
}

export function saveWorkspaceSettings(settings: WorkspaceSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}
