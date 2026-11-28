import { BotAccessResult, PageGeoSignals } from '@/types/geo';

const TARGET_AI_BOTS = ['GPTBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'] as const;

export function normalizeTargetUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('URL cannot be empty');
  }
  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//i.test(trimmed);
  const withProtocol = hasScheme ? trimmed : `https://${trimmed}`;
  const parsed = new URL(withProtocol);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https protocols are supported');
  }
  return parsed.toString();
}

export function parseRobotsTxtForBots(robotsText: string): BotAccessResult[] {
  if (!robotsText || !robotsText.trim()) {
    return TARGET_AI_BOTS.map((bot) => ({
      bot,
      allowed: true,
      rule: 'No robots.txt restrictions',
    }));
  }

  const lines = robotsText
    .split(/\r?\n/)
    .map((l) => l.split('#')[0].trim())
    .filter(Boolean);

  const agentRules: Record<string, { allowRoot: boolean; disallowRoot: boolean; rawRule: string }> = {};
  let currentAgents: string[] = [];

  for (const line of lines) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const directive = line.slice(0, colonIdx).trim().toLowerCase();
    const value = line.slice(colonIdx + 1).trim();

    if (directive === 'user-agent') {
      const agent = value.toLowerCase();
      if (!agentRules[agent]) {
        agentRules[agent] = { allowRoot: false, disallowRoot: false, rawRule: 'Allow: /' };
      }
      currentAgents = [agent];
    } else if (directive === 'disallow' && currentAgents.length > 0) {
      if (value === '/' || value === '/*') {
        for (const a of currentAgents) {
          agentRules[a].disallowRoot = true;
          agentRules[a].rawRule = `Disallow: ${value}`;
        }
      }
    } else if (directive === 'allow' && currentAgents.length > 0) {
      if (value === '/' || value === '/*') {
        for (const a of currentAgents) {
          agentRules[a].allowRoot = true;
          agentRules[a].rawRule = `Allow: ${value}`;
        }
      }
    }
  }

  const wildcard = agentRules['*'];

  return TARGET_AI_BOTS.map((bot) => {
    const specific = agentRules[bot.toLowerCase()];
    if (specific) {
      const allowed = specific.allowRoot || !specific.disallowRoot;
      return { bot, allowed, rule: specific.rawRule };
    }
    if (wildcard) {
      const allowed = wildcard.allowRoot || !wildcard.disallowRoot;
      return { bot, allowed, rule: `* (${wildcard.rawRule})` };
    }
    return { bot, allowed: true, rule: 'Allow: / (default)' };
  });
}

function extractJsonLdTypes(html: string): string[] {
  const types = new Set<string>();
  const scriptRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = scriptRegex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (item && typeof item === 'object') {
          if (typeof item['@type'] === 'string') types.add(item['@type']);
          if (Array.isArray(item['@type'])) {
            for (const t of item['@type']) {
              if (typeof t === 'string') types.add(t);
            }
          }
          if (Array.isArray(item['@graph'])) {
            for (const g of item['@graph']) {
              if (g && typeof g['@type'] === 'string') types.add(g['@type']);
            }
          }
        }
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }
  return Array.from(types);
}

export function computeGeoScore(signals: Omit<PageGeoSignals, 'geoScore'>): number {
  if (!signals.reachable) return 0;
  let score = 15; // Reachable

  const allowedBots = signals.botAccess.filter((b) => b.allowed).length;
  score += Math.round((allowedBots / TARGET_AI_BOTS.length) * 25);

  if (signals.hasLlmsTxt) score += 20;
  if (signals.jsonLdTypes.length > 0) score += 15;
  if (signals.hasPricingSignal) score += 8;
  if (signals.hasComparisonContent) score += 7;
  if (signals.title.length > 5 && signals.description.length > 20) score += 5;
  if (signals.h1Count >= 1 && signals.h2Count >= 2) score += 5;

  return Math.min(100, Math.max(0, score));
}

export async function crawlSiteGeoSignals(rawUrl: string): Promise<PageGeoSignals> {
  const normalizedUrl = normalizeTargetUrl(rawUrl);
  const parsed = new URL(normalizedUrl);
  const origin = parsed.origin;
  const domain = parsed.hostname.replace(/^www\./, '');
  const startedAt = Date.now();

  const headers = {
    'User-Agent': 'SignalRank-GEO-Auditor/1.0 (+https://github.com/oguzemirtopuz/SignalRank)',
    Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8',
  };

  let html = '';
  let httpStatus = 0;
  let reachable = false;
  let errorMessage: string | undefined;

  try {
    const res = await fetch(normalizedUrl, {
      headers,
      signal: AbortSignal.timeout(6500),
      redirect: 'follow',
    });
    httpStatus = res.status;
    reachable = res.ok;
    if (res.ok) {
      html = await res.text();
    } else {
      errorMessage = `HTTP ${res.status}`;
    }
  } catch (err: unknown) {
    errorMessage = err instanceof Error ? err.message : 'Fetch failed';
  }

  const responseTimeMs = Date.now() - startedAt;

  // Fetch robots.txt & llms.txt in parallel
  const [robotsResult, llmsResult] = await Promise.all([
    fetch(`${origin}/robots.txt`, { headers, signal: AbortSignal.timeout(4000) })
      .then(async (r) => (r.ok ? await r.text() : ''))
      .catch(() => ''),
    fetch(`${origin}/llms.txt`, { headers, signal: AbortSignal.timeout(4000) })
      .then(async (r) => (r.ok ? await r.text() : ''))
      .catch(() => ''),
  ]);

  const hasRobotsTxt = robotsResult.trim().length > 0;
  const botAccess = parseRobotsTxtForBots(robotsResult);
  const hasLlmsTxt = llmsResult.trim().length > 20 && !/<html/i.test(llmsResult);

  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : domain;

  const descMatch =
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i.exec(html) ||
    /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i.exec(html);
  const description = descMatch ? descMatch[1].trim() : '';

  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  const h2Count = (html.match(/<h2[\s>]/gi) || []).length;
  const hasOpenGraph = /<meta[^>]+property=["']og:/i.test(html);
  const jsonLdTypes = extractJsonLdTypes(html);

  const plainText = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const wordCount = plainText ? plainText.split(' ').length : 0;
  const lowerText = plainText.toLowerCase();
  const hasPricingSignal = /(\$\d+|\/mo|\/month|pricing|free tier|enterprise plan|fiyatlandırma)/i.test(lowerText);
  const hasComparisonContent = /(vs\.?\s|alternative|compare|comparison|karşılaştırma|neden biz)/i.test(lowerText);

  const baseSignals: Omit<PageGeoSignals, 'geoScore'> = {
    url: normalizedUrl,
    domain,
    reachable,
    httpStatus,
    responseTimeMs,
    title,
    description,
    h1Count,
    h2Count,
    wordCount,
    hasLlmsTxt,
    llmsTxtPreview: hasLlmsTxt ? llmsResult.trim().slice(0, 500) : undefined,
    hasRobotsTxt,
    botAccess,
    jsonLdTypes,
    hasOpenGraph,
    hasPricingSignal,
    hasComparisonContent,
    errorMessage,
  };

  return {
    ...baseSignals,
    geoScore: computeGeoScore(baseSignals),
  };
}
