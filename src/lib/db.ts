import { supabase } from "./supabase";
import {
  Company,
  MomentumSignal,
  StackLayerId,
  SubCategoryId,
  Priority,
  OpportunityType,
  NewsletterConfig,
} from "./types";

// ============================================================
// Company CRUD
// ============================================================

function rowToCompany(row: Record<string, unknown>, signals: MomentumSignal[] = []): Company {
  return {
    id: row.id as string,
    name: row.name as string,
    website: row.website as string,
    description: row.description as string,
    layerId: row.layer_id as StackLayerId,
    subCategoryId: row.sub_category_id as SubCategoryId,
    fundingStage: row.funding_stage as Company["fundingStage"],
    fundingAmount: (row.funding_amount as string) || undefined,
    teamSize: (row.team_size as string) || undefined,
    founded: (row.founded as string) || undefined,
    headquarters: (row.headquarters as string) || undefined,
    investors: (row.investors as string[]) || [],
    priority: row.priority as Priority,
    opportunityType: row.opportunity_type as OpportunityType,
    relevanceScore: row.relevance_score as number,
    aiCloudRelevance: row.ai_cloud_relevance as string,
    mnaRationale: (row.mna_rationale as string) || undefined,
    tags: (row.tags as string[]) || [],
    isUserAdded: row.is_user_added as boolean,
    lastUpdated: row.last_updated as string,
    momentumSignals: signals,
  };
}

export async function fetchAllCompanies(): Promise<Company[]> {
  const { data: companies, error } = await supabase
    .from("companies")
    .select("*")
    .order("relevance_score", { ascending: false });

  if (error) {
    console.error("Error fetching companies:", error);
    return [];
  }

  // Fetch all momentum signals
  const { data: signals } = await supabase
    .from("momentum_signals")
    .select("*")
    .order("date", { ascending: false });

  const signalsByCompany = new Map<string, MomentumSignal[]>();
  (signals || []).forEach((s) => {
    const companySignals = signalsByCompany.get(s.company_id) || [];
    companySignals.push({
      type: s.type as MomentumSignal["type"],
      title: s.title,
      url: s.url || undefined,
      date: s.date,
      summary: s.summary,
    });
    signalsByCompany.set(s.company_id, companySignals);
  });

  return (companies || []).map((row) =>
    rowToCompany(row, signalsByCompany.get(row.id) || [])
  );
}

export async function fetchCompanyById(id: string): Promise<Company | null> {
  const { data: company, error } = await supabase
    .from("companies")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !company) return null;

  const { data: signals } = await supabase
    .from("momentum_signals")
    .select("*")
    .eq("company_id", id)
    .order("date", { ascending: false });

  const momentumSignals: MomentumSignal[] = (signals || []).map((s) => ({
    type: s.type as MomentumSignal["type"],
    title: s.title,
    url: s.url || undefined,
    date: s.date,
    summary: s.summary,
  }));

  return rowToCompany(company, momentumSignals);
}

export async function insertCompany(company: Company): Promise<string | null> {
  const { data, error } = await supabase
    .from("companies")
    .insert({
      id: company.id,
      name: company.name,
      website: company.website,
      description: company.description,
      layer_id: company.layerId,
      sub_category_id: company.subCategoryId,
      funding_stage: company.fundingStage,
      funding_amount: company.fundingAmount || null,
      team_size: company.teamSize || null,
      founded: company.founded || null,
      headquarters: company.headquarters || null,
      investors: company.investors || [],
      priority: company.priority,
      opportunity_type: company.opportunityType,
      relevance_score: company.relevanceScore,
      ai_cloud_relevance: company.aiCloudRelevance,
      mna_rationale: company.mnaRationale || null,
      tags: company.tags,
      is_user_added: company.isUserAdded || false,
      last_updated: company.lastUpdated,
    })
    .select("id")
    .single();

  if (error) {
    console.error("Error inserting company:", error);
    return null;
  }

  // Insert momentum signals
  if (company.momentumSignals.length > 0) {
    const { error: sigError } = await supabase.from("momentum_signals").insert(
      company.momentumSignals.map((s) => ({
        company_id: company.id,
        type: s.type,
        title: s.title,
        url: s.url || null,
        date: s.date,
        summary: s.summary,
      }))
    );
    if (sigError) console.error("Error inserting signals:", sigError);
  }

  return data?.id || null;
}

export async function updateCompany(
  id: string,
  updates: Partial<{
    name: string;
    website: string;
    description: string;
    layer_id: string;
    sub_category_id: string;
    funding_stage: string;
    funding_amount: string | null;
    team_size: string | null;
    priority: string;
    opportunity_type: string;
    relevance_score: number;
    ai_cloud_relevance: string;
    mna_rationale: string | null;
    tags: string[];
  }>
): Promise<boolean> {
  const { error } = await supabase
    .from("companies")
    .update(updates)
    .eq("id", id);

  if (error) {
    console.error("Error updating company:", error);
    return false;
  }
  return true;
}

export async function deleteCompany(id: string): Promise<boolean> {
  const { error } = await supabase.from("companies").delete().eq("id", id);
  if (error) {
    console.error("Error deleting company:", error);
    return false;
  }
  return true;
}

export async function moveCompany(
  id: string,
  layerId: StackLayerId,
  subCategoryId: SubCategoryId
): Promise<boolean> {
  const { error } = await supabase
    .from("companies")
    .update({ layer_id: layerId, sub_category_id: subCategoryId })
    .eq("id", id);

  if (error) {
    console.error("Error moving company:", error);
    return false;
  }
  return true;
}

// ============================================================
// Research Runs
// ============================================================

export async function createResearchRun(query: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("research_runs")
    .insert({ query, status: "running" })
    .select("id")
    .single();

  if (error) {
    console.error("Error creating research run:", error);
    return null;
  }

  // Create the 4 agent step records
  const steps = ["research", "structure", "enrich", "prioritize"];
  const models = [
    "Claude Opus 4.5",
    "Claude Sonnet 4.6",
    "Claude Sonnet 4.6",
    "Claude Sonnet 4.6",
  ];

  await supabase.from("agent_steps").insert(
    steps.map((stepType, i) => ({
      run_id: data.id,
      step_type: stepType,
      status: "pending" as const,
      model: models[i],
    }))
  );

  return data.id;
}

export async function updateAgentStep(
  runId: string,
  stepType: string,
  updates: {
    status: string;
    result?: Record<string, unknown>;
    error?: string;
    duration_ms?: number;
  }
): Promise<boolean> {
  const { error } = await supabase
    .from("agent_steps")
    .update({
      ...updates,
      completed_at: updates.status === "completed" || updates.status === "error" ? new Date().toISOString() : undefined,
    })
    .eq("run_id", runId)
    .eq("step_type", stepType);

  if (error) {
    console.error("Error updating agent step:", error);
    return false;
  }
  return true;
}

export async function completeResearchRun(
  runId: string,
  executiveSummary?: string
): Promise<boolean> {
  const { error } = await supabase
    .from("research_runs")
    .update({
      status: "completed",
      executive_summary: executiveSummary || null,
      completed_at: new Date().toISOString(),
    })
    .eq("id", runId);

  if (error) {
    console.error("Error completing research run:", error);
    return false;
  }
  return true;
}

export async function failResearchRun(runId: string): Promise<boolean> {
  const { error } = await supabase
    .from("research_runs")
    .update({ status: "error" })
    .eq("id", runId);

  return !error;
}

export async function insertDiscoveredCompanies(
  runId: string,
  companies: Array<{
    name: string;
    website?: string;
    description: string;
    layerId?: string;
    subCategoryId?: string;
    vercelProductConnection?: string;
    fundingStage?: string;
    fundingAmount?: string;
    teamSize?: string;
    founded?: string;
    headquarters?: string;
    investors?: string[];
    aiCloudRelevance?: string;
    mnaRationale?: string;
    relevanceScore?: number;
    priority?: string;
    opportunityType?: string;
    actionRecommendation?: string;
    timeHorizon?: string;
    rank?: number;
    tags?: string[];
    momentumSignals?: Array<Record<string, unknown>>;
  }>
): Promise<boolean> {
  const { error } = await supabase.from("discovered_companies").insert(
    companies.map((c) => ({
      run_id: runId,
      name: c.name,
      website: c.website || null,
      description: c.description,
      layer_id: c.layerId || null,
      sub_category_id: c.subCategoryId || null,
      vercel_product_connection: c.vercelProductConnection || null,
      funding_stage: c.fundingStage || null,
      funding_amount: c.fundingAmount || null,
      team_size: c.teamSize || null,
      founded: c.founded || null,
      headquarters: c.headquarters || null,
      investors: c.investors || [],
      ai_cloud_relevance: c.aiCloudRelevance || null,
      mna_rationale: c.mnaRationale || null,
      relevance_score: c.relevanceScore || 50,
      priority: c.priority || "medium",
      opportunity_type: c.opportunityType || "monitor",
      action_recommendation: c.actionRecommendation || null,
      time_horizon: c.timeHorizon || null,
      rank: c.rank || null,
      tags: c.tags || [],
      momentum_signals: c.momentumSignals || [],
    }))
  );

  if (error) {
    console.error("Error inserting discovered companies:", error);
    return false;
  }
  return true;
}

export async function fetchResearchRuns(): Promise<Array<{
  id: string;
  query: string;
  status: string;
  executive_summary: string | null;
  created_at: string;
  completed_at: string | null;
  agent_steps: Array<{
    id: string;
    run_id: string;
    step_type: string;
    status: string;
    model: string;
    result: Record<string, unknown> | null;
    error: string | null;
    duration_ms: number | null;
    created_at: string;
    completed_at: string | null;
  }>;
}>> {
  const { data: runs, error } = await supabase
    .from("research_runs")
    .select("*, agent_steps(*)")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    console.error("Error fetching research runs:", error);
    return [];
  }
  return (runs || []) as Array<{
    id: string;
    query: string;
    status: string;
    executive_summary: string | null;
    created_at: string;
    completed_at: string | null;
    agent_steps: Array<{
      id: string;
      run_id: string;
      step_type: string;
      status: string;
      model: string;
      result: Record<string, unknown> | null;
      error: string | null;
      duration_ms: number | null;
      created_at: string;
      completed_at: string | null;
    }>;
  }>;
}

export async function fetchDiscoveredCompanies(runId: string): Promise<Array<{
  id: string;
  run_id: string;
  name: string;
  website: string | null;
  description: string;
  layer_id: string | null;
  sub_category_id: string | null;
  vercel_product_connection: string | null;
  funding_stage: string | null;
  funding_amount: string | null;
  team_size: string | null;
  founded: string | null;
  headquarters: string | null;
  investors: string[];
  ai_cloud_relevance: string | null;
  mna_rationale: string | null;
  relevance_score: number;
  priority: string;
  opportunity_type: string;
  action_recommendation: string | null;
  time_horizon: string | null;
  rank: number | null;
  tags: string[];
  momentum_signals: Record<string, unknown>[];
  added_to_stack: boolean;
}>> {
  const { data, error } = await supabase
    .from("discovered_companies")
    .select("*")
    .eq("run_id", runId)
    .order("rank", { ascending: true });

  if (error) {
    console.error("Error fetching discovered companies:", error);
    return [];
  }
  return (data || []) as Array<{
    id: string;
    run_id: string;
    name: string;
    website: string | null;
    description: string;
    layer_id: string | null;
    sub_category_id: string | null;
    vercel_product_connection: string | null;
    funding_stage: string | null;
    funding_amount: string | null;
    team_size: string | null;
    founded: string | null;
    headquarters: string | null;
    investors: string[];
    ai_cloud_relevance: string | null;
    mna_rationale: string | null;
    relevance_score: number;
    priority: string;
    opportunity_type: string;
    action_recommendation: string | null;
    time_horizon: string | null;
    rank: number | null;
    tags: string[];
    momentum_signals: Record<string, unknown>[];
    added_to_stack: boolean;
  }>;
}

export async function markDiscoveredCompanyAdded(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("discovered_companies")
    .update({ added_to_stack: true })
    .eq("id", id);

  return !error;
}

// ============================================================
// Refresh Logs
// ============================================================

export async function insertRefreshLog(
  companyId: string,
  data: {
    latestNews?: Array<Record<string, unknown>>;
    updatedSignals?: Array<Record<string, unknown>>;
    competitiveMoves?: string;
  }
): Promise<boolean> {
  const { error } = await supabase.from("refresh_logs").insert({
    company_id: companyId,
    latest_news: data.latestNews || [],
    updated_signals: data.updatedSignals || [],
    competitive_moves: data.competitiveMoves || null,
  });

  return !error;
}

export async function fetchLatestRefreshLog(companyId: string): Promise<{
  latest_news: Record<string, unknown>[];
  updated_signals: Record<string, unknown>[];
  competitive_moves: string | null;
  refreshed_at: string;
} | null> {
  const { data, error } = await supabase
    .from("refresh_logs")
    .select("*")
    .eq("company_id", companyId)
    .order("refreshed_at", { ascending: false })
    .limit(1)
    .single();

  if (error || !data) return null;
  return data as {
    latest_news: Record<string, unknown>[];
    updated_signals: Record<string, unknown>[];
    competitive_moves: string | null;
    refreshed_at: string;
  };
}

// ============================================================
// Newsletter Config
// ============================================================

export async function fetchNewsletterConfig(): Promise<NewsletterConfig | null> {
  const { data, error } = await supabase
    .from("newsletter_config")
    .select("*")
    .eq("id", "default")
    .single();

  if (error || !data) return null;

  return {
    email: data.email,
    frequency: data.frequency as NewsletterConfig["frequency"],
    layerFilters: data.layer_filters as StackLayerId[],
    priorityFilter: data.priority_filter as Priority[],
    enabled: data.enabled,
    lastSent: data.last_sent || undefined,
    nextSend: data.next_send || undefined,
  };
}

export async function updateNewsletterConfig(
  updates: Partial<{
    email: string;
    frequency: string;
    layer_filters: string[];
    priority_filter: string[];
    enabled: boolean;
  }>
): Promise<boolean> {
  const { error } = await supabase
    .from("newsletter_config")
    .update(updates)
    .eq("id", "default");

  return !error;
}
