import { NextRequest, NextResponse } from 'next/server';
import { crawlSiteGeoSignals, normalizeTargetUrl } from '@/lib/geo-crawler';
import { analyzeGeoWithGemini } from '@/lib/gemini';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { GeoAuditRecord } from '@/types/geo';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawTarget = typeof body?.targetUrl === 'string' ? body.targetUrl : '';
    const rawCompetitors = Array.isArray(body?.competitorUrls) ? body.competitorUrls : [];
    const customGeminiKey = typeof body?.customGeminiKey === 'string' ? body.customGeminiKey : undefined;

    if (!rawTarget.trim()) {
      return NextResponse.json({ error: 'targetUrl is required' }, { status: 400 });
    }

    let normalizedTarget: string;
    try {
      normalizedTarget = normalizeTargetUrl(rawTarget);
    } catch {
      return NextResponse.json({ error: 'Invalid targetUrl format' }, { status: 400 });
    }

    const validCompetitors: string[] = [];
    for (const item of rawCompetitors.slice(0, 3)) {
      if (typeof item === 'string' && item.trim()) {
        try {
          validCompetitors.push(normalizeTargetUrl(item));
        } catch {
          // Skip malformed competitor URLs safely
        }
      }
    }

    const [targetSignals, ...competitorSignals] = await Promise.all([
      crawlSiteGeoSignals(normalizedTarget),
      ...validCompetitors.map((url) => crawlSiteGeoSignals(url)),
    ]);

    const aiAnalysis = await analyzeGeoWithGemini(targetSignals, competitorSignals, customGeminiKey);

    const record: GeoAuditRecord = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      orgId: 'demo-org',
      targetUrl: targetSignals.url,
      targetDomain: targetSignals.domain,
      competitorUrls: competitorSignals.map((c) => c.url),
      geoScore: targetSignals.geoScore,
      status: targetSignals.reachable ? 'completed' : 'failed',
      targetSignals,
      competitorSignals,
      aiSummaryTr: aiAnalysis.aiSummaryTr,
      aiSummaryEn: aiAnalysis.aiSummaryEn,
      recommendations: aiAnalysis.recommendations,
      generatedLlmsTxt: aiAnalysis.generatedLlmsTxt,
      generatedJsonLd: aiAnalysis.generatedJsonLd,
      createdAt: new Date().toISOString(),
    };

    // Best-effort Supabase persistence when configured
    const supabase = getSupabaseServerClient();
    if (supabase && typeof body?.orgId === 'string' && body.orgId !== 'demo-org') {
      try {
        const { data: inserted } = await supabase
          .from('analyses')
          .insert({
            org_id: body.orgId,
            target_url: record.targetUrl,
            target_domain: record.targetDomain,
            competitor_urls: record.competitorUrls,
            geo_score: record.geoScore,
            status: record.status,
          })
          .select('id')
          .single();

        if (inserted?.id) {
          await supabase.from('analysis_results').insert({
            analysis_id: inserted.id,
            org_id: body.orgId,
            target_signals: record.targetSignals,
            competitor_signals: record.competitorSignals,
            ai_summary_tr: record.aiSummaryTr,
            ai_summary_en: record.aiSummaryEn,
            recommendations: record.recommendations,
            generated_llms_txt: record.generatedLlmsTxt,
            generated_json_ld: record.generatedJsonLd,
          });
        }
      } catch {
        // Fail-safe: return live scan result even if optional DB write fails
      }
    }

    return NextResponse.json({ audit: record }, { status: 200 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
