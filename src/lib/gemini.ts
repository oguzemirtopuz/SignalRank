import { GoogleGenerativeAI } from '@google/generative-ai';
import { CitationRecommendation, PageGeoSignals } from '@/types/geo';

export interface GeminiGeoAnalysis {
  aiSummaryTr: string;
  aiSummaryEn: string;
  recommendations: CitationRecommendation[];
  generatedLlmsTxt: string;
  generatedJsonLd: string;
}

function buildDeterministicFallback(
  target: PageGeoSignals,
  competitors: PageGeoSignals[]
): GeminiGeoAnalysis {
  const blockedBots = target.botAccess.filter((b) => !b.allowed).map((b) => b.bot);
  const bestCompetitor = [...competitors].sort((a, b) => b.geoScore - a.geoScore)[0];

  const recommendations: CitationRecommendation[] = [];

  if (blockedBots.length > 0) {
    recommendations.push({
      id: 'rec-bots',
      priority: 'critical',
      titleTr: `Engellenen AI tarayıcılarını açın (${blockedBots.join(', ')})`,
      titleEn: `Unblock AI crawlers in robots.txt (${blockedBots.join(', ')})`,
      detailTr: `${blockedBots.join(', ')} botları robots.txt tarafından engelleniyor. Bu engel kalkmadan ChatGPT veya Perplexity sitenize atıf yapamaz.`,
      detailEn: `${blockedBots.join(', ')} are currently blocked by robots.txt. AI answer engines cannot cite your domain until allowed.`,
      codeSnippet: blockedBots.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n'),
    });
  }

  if (!target.hasLlmsTxt) {
    recommendations.push({
      id: 'rec-llms',
      priority: 'high',
      titleTr: 'Kök dizine /llms.txt dosyası ekleyin',
      titleEn: 'Add /llms.txt manifest at domain root',
      detailTr: 'LLM ajanlarının ürününüzün ne işe yaradığını, fiyatını ve dokümantasyonunu tek dosyada okumasını sağlar.',
      detailEn: 'Provides LLMs with a clean Markdown summary of your product, pricing, and core documentation.',
    });
  }

  if (target.jsonLdTypes.length === 0) {
    recommendations.push({
      id: 'rec-jsonld',
      priority: 'high',
      titleTr: 'SoftwareApplication & FAQPage JSON-LD ekleyin',
      titleEn: 'Embed SoftwareApplication & FAQPage JSON-LD',
      detailTr: 'Sayfanızda hiç yapılandırılmış veri bulunamadı. AI motorları ürün kategorisi ve özellikler için Schema.org verisine güvenir.',
      detailEn: 'No JSON-LD schema detected. AI search relies heavily on Schema.org entities to recommend products.',
    });
  }

  if (!target.hasComparisonContent) {
    recommendations.push({
      id: 'rec-compare',
      priority: 'medium',
      titleTr: 'Karşılaştırma ("X vs Y") ve SSS sayfası oluşturun',
      titleEn: 'Publish Comparison ("X vs Y") & FAQ sections',
      detailTr: 'Kullanıcılar AI asistanlarına genellikle "En iyi alternatif" veya karşılaştırma soruları sorar; sayfanızda net kıyaslama başlıkları olmalı.',
      detailEn: 'Users ask LLMs "Best alternative to X"; adding explicit comparison tables boosts citation probability.',
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      id: 'rec-maintain',
      priority: 'medium',
      titleTr: 'Teknik GEO altyapınız güçlü — içerik derinliğini artırın',
      titleEn: 'Strong technical GEO foundation — expand entity authority',
      detailTr: 'Tüm AI botları açık ve yapılandırılmış veriniz mevcut. Vaka analizleri ve karşılaştırma içerikleriyle otoriteyi pekiştirin.',
      detailEn: 'AI crawlers are allowed and structured data is present. Keep publishing verifiable benchmarks and case studies.',
    });
  }

  const aiSummaryTr = bestCompetitor
    ? `${target.domain} teknik GEO puanı ${target.geoScore}/100. En güçlü rakibiniz ${bestCompetitor.domain} (${bestCompetitor.geoScore}/100) ile kıyaslandığında: ${
        blockedBots.length > 0 ? `${blockedBots.join(', ')} botları engelli, ` : ''
      }${!target.hasLlmsTxt ? 'llms.txt eksik, ' : ''}${
        target.jsonLdTypes.length === 0 ? 'JSON-LD şeması bulunmuyor.' : 'şema ve içerik sinyalleri güçlendirilmeli.'
      }`
    : `${target.domain} için canlı teknik tarama tamamlandı (${target.geoScore}/100). ${
        !target.hasLlmsTxt ? '/llms.txt dosyası eksik. ' : ''
      }${target.jsonLdTypes.length === 0 ? 'JSON-LD Schema.org etiketi tespit edilmedi.' : 'Temel teknik sinyaller aktif.'}`;

  const aiSummaryEn = bestCompetitor
    ? `${target.domain} scored ${target.geoScore}/100 on technical GEO readiness compared to top competitor ${bestCompetitor.domain} (${bestCompetitor.geoScore}/100). ${
        blockedBots.length > 0 ? `Blocked bots: ${blockedBots.join(', ')}. ` : ''
      }${!target.hasLlmsTxt ? 'Missing /llms.txt. ' : ''}${
        target.jsonLdTypes.length === 0 ? 'No JSON-LD structured data detected.' : 'Expand comparison & citation signals.'
      }`
    : `Live technical GEO scan completed for ${target.domain} (${target.geoScore}/100). ${
        !target.hasLlmsTxt ? 'Missing /llms.txt manifest. ' : ''
      }${target.jsonLdTypes.length === 0 ? 'No JSON-LD Schema.org blocks found.' : 'Core technical signals detected.'}`;

  const generatedLlmsTxt = `# ${target.title || target.domain}\n\n> ${
    target.description || `${target.domain} — Official product documentation and capabilities overview for AI assistants.`
  }\n\n## Core Product\n- Domain: ${target.url}\n- Category: B2B SaaS / Web Platform\n\n## Key Pages\n- [Home](${target.url})\n- [Pricing](${new URL('/pricing', target.url).toString()})\n- [Documentation](${new URL('/docs', target.url).toString()})\n`;

  const generatedJsonLd = JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: target.title || target.domain,
      url: target.url,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description: target.description || `${target.domain} SaaS platform`,
    },
    null,
    2
  );

  return {
    aiSummaryTr,
    aiSummaryEn,
    recommendations,
    generatedLlmsTxt,
    generatedJsonLd,
  };
}

export async function analyzeGeoWithGemini(
  target: PageGeoSignals,
  competitors: PageGeoSignals[],
  customApiKey?: string
): Promise<GeminiGeoAnalysis> {
  const apiKey = customApiKey?.trim() || process.env.GEMINI_API_KEY?.trim();
  const fallback = buildDeterministicFallback(target, competitors);

  if (!apiKey) {
    return fallback;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are a Generative Engine Optimization (GEO) & AI Search Architect.
Analyze the live technical crawl telemetry below for the target website and its competitors.
Return ONLY valid JSON matching this exact schema (no markdown code fences):
{
  "aiSummaryTr": "2-3 sentence candid Turkish diagnosis comparing target vs competitors",
  "aiSummaryEn": "2-3 sentence candid English diagnosis comparing target vs competitors",
  "recommendations": [
    {
      "id": "rec-1",
      "priority": "critical" | "high" | "medium",
      "titleTr": "Short Turkish action title",
      "titleEn": "Short English action title",
      "detailTr": "Actionable Turkish explanation",
      "detailEn": "Actionable English explanation"
    }
  ],
  "generatedLlmsTxt": "Complete, valid /llms.txt markdown tailored to the target site",
  "generatedJsonLd": "Valid JSON-LD string for SoftwareApplication tailored to the target site"
}

TARGET TELEMETRY:
${JSON.stringify({
  domain: target.domain,
  url: target.url,
  title: target.title,
  description: target.description,
  geoScore: target.geoScore,
  hasLlmsTxt: target.hasLlmsTxt,
  botAccess: target.botAccess,
  jsonLdTypes: target.jsonLdTypes,
  hasPricingSignal: target.hasPricingSignal,
  hasComparisonContent: target.hasComparisonContent,
  wordCount: target.wordCount,
})}

COMPETITORS TELEMETRY:
${JSON.stringify(
  competitors.map((c) => ({
    domain: c.domain,
    geoScore: c.geoScore,
    hasLlmsTxt: c.hasLlmsTxt,
    jsonLdTypes: c.jsonLdTypes,
    hasPricingSignal: c.hasPricingSignal,
    hasComparisonContent: c.hasComparisonContent,
  }))
)}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace === -1 || lastBrace === -1) return fallback;

    const parsed = JSON.parse(text.slice(firstBrace, lastBrace + 1));

    return {
      aiSummaryTr: typeof parsed.aiSummaryTr === 'string' && parsed.aiSummaryTr ? parsed.aiSummaryTr : fallback.aiSummaryTr,
      aiSummaryEn: typeof parsed.aiSummaryEn === 'string' && parsed.aiSummaryEn ? parsed.aiSummaryEn : fallback.aiSummaryEn,
      recommendations: Array.isArray(parsed.recommendations) && parsed.recommendations.length > 0
        ? parsed.recommendations.slice(0, 5)
        : fallback.recommendations,
      generatedLlmsTxt: typeof parsed.generatedLlmsTxt === 'string' && parsed.generatedLlmsTxt
        ? parsed.generatedLlmsTxt
        : fallback.generatedLlmsTxt,
      generatedJsonLd: typeof parsed.generatedJsonLd === 'string' && parsed.generatedJsonLd
        ? parsed.generatedJsonLd
        : fallback.generatedJsonLd,
    };
  } catch {
    return fallback;
  }
}
