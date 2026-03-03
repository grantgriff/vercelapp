-- ============================================================
-- AI Stack Intel — Supabase Schema
-- ============================================================

-- Companies table: core entity for all tracked companies
CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  website TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  layer_id TEXT NOT NULL,
  sub_category_id TEXT NOT NULL,
  funding_stage TEXT NOT NULL DEFAULT 'Seed',
  funding_amount TEXT,
  team_size TEXT,
  founded TEXT,
  headquarters TEXT,
  investors TEXT[] DEFAULT '{}',
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  opportunity_type TEXT NOT NULL DEFAULT 'monitor' CHECK (opportunity_type IN ('acquisition', 'partnership', 'investment', 'monitor')),
  relevance_score INTEGER NOT NULL DEFAULT 50 CHECK (relevance_score >= 0 AND relevance_score <= 100),
  ai_cloud_relevance TEXT NOT NULL DEFAULT '',
  mna_rationale TEXT,
  tags TEXT[] DEFAULT '{}',
  is_user_added BOOLEAN DEFAULT false,
  last_updated DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Momentum signals for companies
CREATE TABLE IF NOT EXISTS momentum_signals (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('funding', 'product_launch', 'hiring', 'partnership', 'news', 'blog')),
  title TEXT NOT NULL,
  url TEXT,
  date DATE NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Research runs from the exploration tab
CREATE TABLE IF NOT EXISTS research_runs (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  query TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'error')),
  executive_summary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Agent steps within a research run
CREATE TABLE IF NOT EXISTS agent_steps (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  run_id TEXT NOT NULL REFERENCES research_runs(id) ON DELETE CASCADE,
  step_type TEXT NOT NULL CHECK (step_type IN ('research', 'structure', 'enrich', 'prioritize')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'error')),
  model TEXT NOT NULL DEFAULT '',
  result JSONB,
  error TEXT,
  duration_ms INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Discovered companies from research runs (before being added to main companies table)
CREATE TABLE IF NOT EXISTS discovered_companies (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  run_id TEXT NOT NULL REFERENCES research_runs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  website TEXT,
  description TEXT NOT NULL DEFAULT '',
  layer_id TEXT,
  sub_category_id TEXT,
  vercel_product_connection TEXT,
  funding_stage TEXT,
  funding_amount TEXT,
  team_size TEXT,
  founded TEXT,
  headquarters TEXT,
  investors TEXT[] DEFAULT '{}',
  ai_cloud_relevance TEXT,
  mna_rationale TEXT,
  relevance_score INTEGER DEFAULT 50,
  priority TEXT DEFAULT 'medium',
  opportunity_type TEXT DEFAULT 'monitor',
  action_recommendation TEXT,
  time_horizon TEXT,
  rank INTEGER,
  tags TEXT[] DEFAULT '{}',
  momentum_signals JSONB DEFAULT '[]',
  added_to_stack BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Newsletter configuration
CREATE TABLE IF NOT EXISTS newsletter_config (
  id TEXT PRIMARY KEY DEFAULT 'default',
  email TEXT NOT NULL DEFAULT '',
  frequency TEXT NOT NULL DEFAULT 'weekly' CHECK (frequency IN ('weekly', 'biweekly', 'monthly')),
  layer_filters TEXT[] DEFAULT '{oss-frameworks,platform-infra,ai-cloud,security-enterprise}',
  priority_filter TEXT[] DEFAULT '{high,medium}',
  enabled BOOLEAN DEFAULT false,
  last_sent TIMESTAMPTZ,
  next_send TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Company refresh logs (track AI refresh history)
CREATE TABLE IF NOT EXISTS refresh_logs (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  latest_news JSONB DEFAULT '[]',
  updated_signals JSONB DEFAULT '[]',
  competitive_moves TEXT,
  refreshed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_companies_layer ON companies(layer_id);
CREATE INDEX IF NOT EXISTS idx_companies_sub_category ON companies(sub_category_id);
CREATE INDEX IF NOT EXISTS idx_companies_priority ON companies(priority);
CREATE INDEX IF NOT EXISTS idx_companies_opportunity ON companies(opportunity_type);
CREATE INDEX IF NOT EXISTS idx_momentum_signals_company ON momentum_signals(company_id);
CREATE INDEX IF NOT EXISTS idx_agent_steps_run ON agent_steps(run_id);
CREATE INDEX IF NOT EXISTS idx_discovered_companies_run ON discovered_companies(run_id);
CREATE INDEX IF NOT EXISTS idx_refresh_logs_company ON refresh_logs(company_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE OR REPLACE TRIGGER newsletter_config_updated_at
  BEFORE UPDATE ON newsletter_config
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Insert default newsletter config
INSERT INTO newsletter_config (id) VALUES ('default') ON CONFLICT (id) DO NOTHING;

-- Enable RLS (Row Level Security) - open for now since no auth
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE momentum_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE discovered_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE refresh_logs ENABLE ROW LEVEL SECURITY;

-- Policies: allow all operations (no auth for this prototype)
CREATE POLICY "Allow all on companies" ON companies FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on momentum_signals" ON momentum_signals FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on research_runs" ON research_runs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on agent_steps" ON agent_steps FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on discovered_companies" ON discovered_companies FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on newsletter_config" ON newsletter_config FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on refresh_logs" ON refresh_logs FOR ALL USING (true) WITH CHECK (true);
