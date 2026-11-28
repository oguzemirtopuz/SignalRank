-- ==============================================================================
-- SignalRank Multi-Tenant PostgreSQL + RLS Schema (100% Idempotent)
-- Safe to execute repeatedly in Supabase SQL Editor without policy conflicts.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Organizations (Multi-Tenant Root)
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'growth', 'agency')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Tracked Sites (Target & Competitor URLs)
CREATE TABLE IF NOT EXISTS public.sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  domain TEXT NOT NULL,
  competitor_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. GEO Audits (Execution History)
CREATE TABLE IF NOT EXISTS public.analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  site_id UUID REFERENCES public.sites(id) ON DELETE SET NULL,
  target_url TEXT NOT NULL,
  target_domain TEXT NOT NULL,
  competitor_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  geo_score INTEGER NOT NULL DEFAULT 0 CHECK (geo_score >= 0 AND geo_score <= 100),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Detailed Audit Signals & AI Recommendations
CREATE TABLE IF NOT EXISTS public.analysis_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID NOT NULL REFERENCES public.analyses(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  target_signals JSONB NOT NULL DEFAULT '{}'::jsonb,
  competitor_signals JSONB NOT NULL DEFAULT '[]'::jsonb,
  ai_summary_tr TEXT NOT NULL DEFAULT '',
  ai_summary_en TEXT NOT NULL DEFAULT '',
  recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
  generated_llms_txt TEXT NOT NULL DEFAULT '',
  generated_json_ld TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Shareable Reports
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID NOT NULL REFERENCES public.analyses(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  share_token TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sites_org_id ON public.sites(org_id);
CREATE INDEX IF NOT EXISTS idx_analyses_org_id ON public.analyses(org_id);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON public.analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analysis_results_analysis_id ON public.analysis_results(analysis_id);
CREATE INDEX IF NOT EXISTS idx_reports_share_token ON public.reports(share_token);

-- Enable Row Level Security (RLS)
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analysis_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Idempotent RLS Policies (DROP POLICY IF EXISTS before every CREATE POLICY)
DROP POLICY IF EXISTS "organizations_owner_all" ON public.organizations;
CREATE POLICY "organizations_owner_all" ON public.organizations
  FOR ALL
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "sites_org_member_all" ON public.sites;
CREATE POLICY "sites_org_member_all" ON public.sites
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = sites.org_id AND o.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = sites.org_id AND o.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "analyses_org_member_all" ON public.analyses;
CREATE POLICY "analyses_org_member_all" ON public.analyses
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = analyses.org_id AND o.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = analyses.org_id AND o.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "analysis_results_org_member_all" ON public.analysis_results;
CREATE POLICY "analysis_results_org_member_all" ON public.analysis_results
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = analysis_results.org_id AND o.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = analysis_results.org_id AND o.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "reports_org_member_all" ON public.reports;
CREATE POLICY "reports_org_member_all" ON public.reports
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = reports.org_id AND o.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = reports.org_id AND o.owner_id = auth.uid()
    )
  );
