export type GeoCheckStatus = 'pass' | 'warn' | 'fail';

export interface BotAccessResult {
  bot: string;
  allowed: boolean;
  rule: string;
}

export interface PageGeoSignals {
  url: string;
  domain: string;
  reachable: boolean;
  httpStatus: number;
  responseTimeMs: number;
  title: string;
  description: string;
  h1Count: number;
  h2Count: number;
  wordCount: number;
  hasLlmsTxt: boolean;
  llmsTxtPreview?: string;
  hasRobotsTxt: boolean;
  botAccess: BotAccessResult[];
  jsonLdTypes: string[];
  hasOpenGraph: boolean;
  hasPricingSignal: boolean;
  hasComparisonContent: boolean;
  geoScore: number;
  errorMessage?: string;
}

export interface CitationRecommendation {
  id: string;
  priority: 'critical' | 'high' | 'medium';
  titleTr: string;
  titleEn: string;
  detailTr: string;
  detailEn: string;
  codeSnippet?: string;
}

export interface GeoAuditRecord {
  id: string;
  orgId: string;
  targetUrl: string;
  targetDomain: string;
  competitorUrls: string[];
  geoScore: number;
  status: 'completed' | 'failed';
  targetSignals: PageGeoSignals;
  competitorSignals: PageGeoSignals[];
  aiSummaryTr: string;
  aiSummaryEn: string;
  recommendations: CitationRecommendation[];
  generatedLlmsTxt: string;
  generatedJsonLd: string;
  createdAt: string;
}

export interface MonitoredSite {
  id: string;
  url: string;
  domain: string;
  latestScore: number;
  competitorCount: number;
  lastCheckedAt: string;
  status: 'healthy' | 'at_risk' | 'critical';
}
