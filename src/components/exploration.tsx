"use client";

import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { STACK_LAYERS } from "@/data/stack-layers";
import { Company, StackLayerId, SubCategoryId } from "@/lib/types";
import { cn, getLayerTextClass, getLayerBgClass, getScoreColor, getOpportunityColor, generateId } from "@/lib/utils";
import {
  createResearchRun,
  updateAgentStep,
  completeResearchRun,
  failResearchRun,
  insertDiscoveredCompanies,
  fetchResearchRuns,
  fetchDiscoveredCompanies,
} from "@/lib/db";
import {
  Send,
  Search,
  Loader2,
  CheckCircle2,
  Circle,
  AlertCircle,
  Sparkles,
  Brain,
  Layers,
  BarChart3,
  Target,
  ChevronDown,
  Plus,
  ExternalLink,
  Flame,
} from "lucide-react";

type AgentStep = "research" | "structure" | "enrich" | "prioritize";

interface AgentStepState {
  id: AgentStep;
  label: string;
  description: string;
  model: string;
  icon: typeof Search;
  status: "pending" | "running" | "completed" | "error";
  result?: unknown;
  error?: string;
  duration?: number;
}

interface PipelineRun {
  id: string;
  query: string;
  timestamp: string;
  steps: AgentStepState[];
  finalCompanies?: ProcessedCompany[];
}

interface ProcessedCompany {
  name: string;
  website?: string;
  description: string;
  layerId: StackLayerId;
  subCategoryId: SubCategoryId;
  vercelProductConnection: string;
  fundingStage: string;
  fundingAmount: string;
  teamSize: string;
  founded?: string;
  headquarters?: string;
  investors: string[];
  aiCloudRelevance: string;
  mnaRationale: string;
  relevanceScore: number;
  priority: "high" | "medium" | "low";
  opportunityType: "acquisition" | "partnership" | "investment" | "monitor";
  actionRecommendation: string;
  timeHorizon: string;
  rank: number;
  tags: string[];
  momentumSignals: Array<{
    type: string;
    title: string;
    date: string;
    summary: string;
  }>;
}

const INITIAL_STEPS: AgentStepState[] = [
  {
    id: "research",
    label: "Research Agent",
    description: "Deep dive into the sector, sourcing 15-25 startups",
    model: "Claude Opus 4.5",
    icon: Search,
    status: "pending",
  },
  {
    id: "structure",
    label: "Structuring Agent",
    description: "Categorize companies into Vercel's stack layers",
    model: "Claude Sonnet 4.6",
    icon: Layers,
    status: "pending",
  },
  {
    id: "enrich",
    label: "Enrichment Agent",
    description: "Deep enrichment with funding, team, M&A rationale",
    model: "Claude Sonnet 4.6",
    icon: BarChart3,
    status: "pending",
  },
  {
    id: "prioritize",
    label: "Prioritization Agent",
    description: "Rank and highlight top M&A candidates",
    model: "Claude Sonnet 4.6",
    icon: Target,
    status: "pending",
  },
];

const EXAMPLE_QUERIES = [
  "AI code generation tools competing with v0 and Cursor",
  "Open-source LLM observability and evaluation platforms",
  "Serverless GPU inference startups for AI workloads",
  "AI agent orchestration frameworks and platforms",
  "Developer-focused AI security and trust/safety startups",
  "AI-powered design-to-code and UI generation tools",
];

export function Exploration() {
  const addCompany = useAppStore((s) => s.addCompany);
  const [query, setQuery] = useState("");
  const [runs, setRuns] = useState<PipelineRun[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [expandedRun, setExpandedRun] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [loadedHistory, setLoadedHistory] = useState(false);

  // Load previous runs from Supabase on mount
  useEffect(() => {
    if (loadedHistory) return;
    setLoadedHistory(true);
    fetchResearchRuns().then(async (dbRuns) => {
      const loadedRuns: PipelineRun[] = [];
      for (const dbRun of dbRuns) {
        const steps: AgentStepState[] = INITIAL_STEPS.map((s) => {
          const dbStep = (dbRun.agent_steps as Array<Record<string, unknown>>)?.find(
            (ds) => ds.step_type === s.id
          );
          return {
            ...s,
            status: (dbStep?.status as AgentStepState["status"]) || "pending",
            result: dbStep?.result as unknown,
            error: dbStep?.error as string | undefined,
            duration: dbStep?.duration_ms as number | undefined,
          };
        });

        let finalCompanies: ProcessedCompany[] | undefined;
        if (dbRun.status === "completed") {
          const discovered = await fetchDiscoveredCompanies(dbRun.id);
          if (discovered.length > 0) {
            finalCompanies = discovered.map((dc) => ({
              name: dc.name,
              website: dc.website || undefined,
              description: dc.description,
              layerId: (dc.layer_id || "ai-cloud") as StackLayerId,
              subCategoryId: (dc.sub_category_id || "ai-code-generation") as SubCategoryId,
              vercelProductConnection: dc.vercel_product_connection || "",
              fundingStage: dc.funding_stage || "Seed",
              fundingAmount: dc.funding_amount || "",
              teamSize: dc.team_size || "",
              founded: dc.founded || undefined,
              headquarters: dc.headquarters || undefined,
              investors: dc.investors || [],
              aiCloudRelevance: dc.ai_cloud_relevance || "",
              mnaRationale: dc.mna_rationale || "",
              relevanceScore: dc.relevance_score,
              priority: (dc.priority || "medium") as "high" | "medium" | "low",
              opportunityType: (dc.opportunity_type || "monitor") as "acquisition" | "partnership" | "investment" | "monitor",
              actionRecommendation: dc.action_recommendation || "",
              timeHorizon: dc.time_horizon || "long-term",
              rank: dc.rank || 0,
              tags: dc.tags || [],
              momentumSignals: (dc.momentum_signals as Array<{ type: string; title: string; date: string; summary: string }>) || [],
            }));
          }
        }

        loadedRuns.push({
          id: dbRun.id,
          query: dbRun.query,
          timestamp: dbRun.created_at,
          steps,
          finalCompanies,
        });
      }
      if (loadedRuns.length > 0) {
        setRuns(loadedRuns);
      }
    });
  }, [loadedHistory]);

  const runPipeline = async (researchQuery: string) => {
    if (!researchQuery.trim() || isRunning) return;

    setIsRunning(true);

    // Create run in Supabase
    const dbRunId = await createResearchRun(researchQuery.trim());
    const runId = dbRunId || generateId();

    const newRun: PipelineRun = {
      id: runId,
      query: researchQuery.trim(),
      timestamp: new Date().toISOString(),
      steps: INITIAL_STEPS.map((s) => ({ ...s })),
    };

    setRuns((prev) => [newRun, ...prev]);
    setExpandedRun(runId);
    setQuery("");

    let previousData: unknown = null;
    const stepOrder: AgentStep[] = ["research", "structure", "enrich", "prioritize"];

    for (const stepId of stepOrder) {
      // Mark step as running
      setRuns((prev) =>
        prev.map((r) =>
          r.id === runId
            ? {
                ...r,
                steps: r.steps.map((s) =>
                  s.id === stepId ? { ...s, status: "running" as const } : s
                ),
              }
            : r
        )
      );
      // Persist running status to Supabase
      if (dbRunId) updateAgentStep(runId, stepId, { status: "running" });

      const startTime = Date.now();

      try {
        const res = await fetch("/api/research", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: researchQuery,
            step: stepId,
            previousData,
          }),
        });

        const data = await res.json();
        const duration = Date.now() - startTime;

        if (data.error) {
          setRuns((prev) =>
            prev.map((r) =>
              r.id === runId
                ? {
                    ...r,
                    steps: r.steps.map((s) =>
                      s.id === stepId
                        ? { ...s, status: "error" as const, error: data.error, duration }
                        : s
                    ),
                  }
                : r
            )
          );
          if (dbRunId) {
            updateAgentStep(runId, stepId, { status: "error", error: data.error, duration_ms: duration });
            failResearchRun(runId);
          }
          break;
        }

        previousData = data.result;

        setRuns((prev) =>
          prev.map((r) =>
            r.id === runId
              ? {
                  ...r,
                  steps: r.steps.map((s) =>
                    s.id === stepId
                      ? { ...s, status: "completed" as const, result: data.result, duration }
                      : s
                  ),
                }
              : r
          )
        );
        // Persist completed step to Supabase
        if (dbRunId) {
          updateAgentStep(runId, stepId, {
            status: "completed",
            result: data.result as Record<string, unknown>,
            duration_ms: duration,
          });
        }
      } catch (err) {
        const duration = Date.now() - startTime;
        const errorMsg = "Network error. Check your connection and API key.";
        setRuns((prev) =>
          prev.map((r) =>
            r.id === runId
              ? {
                  ...r,
                  steps: r.steps.map((s) =>
                    s.id === stepId
                      ? {
                          ...s,
                          status: "error" as const,
                          error: errorMsg,
                          duration,
                        }
                      : s
                  ),
                }
              : r
          )
        );
        if (dbRunId) {
          updateAgentStep(runId, stepId, { status: "error", error: errorMsg, duration_ms: duration });
          failResearchRun(runId);
        }
        break;
      }
    }

    // After all steps, merge final results
    setRuns((prev) => {
      const run = prev.find((r) => r.id === runId);
      if (!run) return prev;

      const allCompleted = run.steps.every((s) => s.status === "completed");
      if (!allCompleted) return prev;

      // Merge results from all agents
      const researchResult = run.steps[0].result as { companies?: Array<{ name: string; website?: string; description: string; estimatedStage: string; estimatedValuation: string; whyRelevant: string }>; trends?: string[] } | undefined;
      const structureResult = run.steps[1].result as { categorized?: Array<{ name: string; layerId: string; subCategoryId: string; vercelProductConnection: string; competitiveRelationship: string }> } | undefined;
      const enrichResult = run.steps[2].result as { enriched?: Array<{ name: string; description: string; fundingStage: string; fundingAmount: string; teamSize: string; founded?: string; headquarters?: string; investors: string[]; aiCloudRelevance: string; mnaRationale: string; relevanceScore: number; tags: string[]; momentumSignals: Array<{ type: string; title: string; date: string; summary: string }> }> } | undefined;
      const priorityResult = run.steps[3].result as { executiveSummary?: string; prioritized?: Array<{ name: string; priority: string; opportunityType: string; actionRecommendation: string; timeHorizon: string; rank: number }>; topRecommendations?: Array<{ company: string; action: string; rationale: string }> } | undefined;

      if (!researchResult?.companies) return prev;

      const finalCompanies: ProcessedCompany[] = researchResult.companies.map((rc, idx) => {
        const structured = structureResult?.categorized?.find(
          (s) => s.name.toLowerCase() === rc.name.toLowerCase()
        );
        const enriched = enrichResult?.enriched?.find(
          (e) => e.name.toLowerCase() === rc.name.toLowerCase()
        );
        const prioritized = priorityResult?.prioritized?.find(
          (p) => p.name.toLowerCase() === rc.name.toLowerCase()
        );

        return {
          name: rc.name,
          website: rc.website,
          description: enriched?.description || rc.description,
          layerId: (structured?.layerId || "ai-cloud") as StackLayerId,
          subCategoryId: (structured?.subCategoryId || "ai-code-generation") as SubCategoryId,
          vercelProductConnection: structured?.vercelProductConnection || "",
          fundingStage: enriched?.fundingStage || rc.estimatedStage,
          fundingAmount: enriched?.fundingAmount || rc.estimatedValuation || "",
          teamSize: enriched?.teamSize || "",
          founded: enriched?.founded,
          headquarters: enriched?.headquarters,
          investors: enriched?.investors || [],
          aiCloudRelevance: enriched?.aiCloudRelevance || rc.whyRelevant,
          mnaRationale: enriched?.mnaRationale || "",
          relevanceScore: enriched?.relevanceScore || 50,
          priority: (prioritized?.priority || "medium") as "high" | "medium" | "low",
          opportunityType: (prioritized?.opportunityType || "monitor") as "acquisition" | "partnership" | "investment" | "monitor",
          actionRecommendation: prioritized?.actionRecommendation || "",
          timeHorizon: prioritized?.timeHorizon || "long-term",
          rank: prioritized?.rank || idx + 1,
          tags: enriched?.tags || [],
          momentumSignals: enriched?.momentumSignals || [],
        };
      });

      finalCompanies.sort((a, b) => a.rank - b.rank);

      // Persist discovered companies to Supabase
      if (dbRunId && finalCompanies.length > 0) {
        insertDiscoveredCompanies(
          runId,
          finalCompanies.map((fc) => ({
            name: fc.name,
            website: fc.website,
            description: fc.description,
            layerId: fc.layerId,
            subCategoryId: fc.subCategoryId,
            vercelProductConnection: fc.vercelProductConnection,
            fundingStage: fc.fundingStage,
            fundingAmount: fc.fundingAmount,
            teamSize: fc.teamSize,
            founded: fc.founded,
            headquarters: fc.headquarters,
            investors: fc.investors,
            aiCloudRelevance: fc.aiCloudRelevance,
            mnaRationale: fc.mnaRationale,
            relevanceScore: fc.relevanceScore,
            priority: fc.priority,
            opportunityType: fc.opportunityType,
            actionRecommendation: fc.actionRecommendation,
            timeHorizon: fc.timeHorizon,
            rank: fc.rank,
            tags: fc.tags,
            momentumSignals: fc.momentumSignals,
          }))
        );

        // Get executive summary from prioritization result
        const priorityStep = prev.find((r) => r.id === runId)?.steps.find((s) => s.id === "prioritize");
        const summary = (priorityStep?.result as { executiveSummary?: string })?.executiveSummary;
        completeResearchRun(runId, summary);
      }

      return prev.map((r) =>
        r.id === runId ? { ...r, finalCompanies } : r
      );
    });

    setIsRunning(false);
  };

  const addToStack = (pc: ProcessedCompany) => {
    addCompany({
      id: generateId(),
      name: pc.name,
      website: pc.website || `https://${pc.name.toLowerCase().replace(/\s+/g, "")}.com`,
      description: pc.description,
      layerId: pc.layerId,
      subCategoryId: pc.subCategoryId,
      fundingStage: pc.fundingStage as Company["fundingStage"],
      fundingAmount: pc.fundingAmount,
      teamSize: pc.teamSize,
      founded: pc.founded,
      headquarters: pc.headquarters,
      investors: pc.investors,
      priority: pc.priority,
      opportunityType: pc.opportunityType,
      relevanceScore: pc.relevanceScore,
      momentumSignals: pc.momentumSignals.map((s) => ({
        ...s,
        type: s.type as Company["momentumSignals"][0]["type"],
      })),
      aiCloudRelevance: pc.aiCloudRelevance,
      mnaRationale: pc.mnaRationale,
      tags: [...pc.tags, "ai-discovered"],
      lastUpdated: new Date().toISOString().split("T")[0],
      isUserAdded: true,
    });
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-medium mb-3">
            <Sparkles className="w-3 h-3" />
            4-Agent Research Pipeline
          </div>
          <h2 className="text-xl font-bold mb-2">AI-Powered Market Exploration</h2>
          <p className="text-sm text-[var(--muted-foreground)] max-w-xl mx-auto">
            Describe a sector or question to investigate. Our 4-agent pipeline will source, structure,
            enrich, and prioritize companies for Vercel&apos;s Corp Dev team.
          </p>
        </div>

        {/* Input */}
        <div className="relative mb-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runPipeline(query);
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What sector do you want to investigate?"
              disabled={isRunning}
              className="w-full px-5 py-4 pr-14 rounded-xl bg-[var(--card)] border border-[var(--border)] text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 disabled:opacity-50 placeholder:text-[var(--muted-foreground)]"
            />
            <button
              type="submit"
              disabled={!query.trim() || isRunning}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-violet-500 text-white hover:bg-violet-600 disabled:opacity-30 transition-colors"
            >
              {isRunning ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
        </div>

        {/* Example Queries */}
        {runs.length === 0 && (
          <div className="mb-8">
            <p className="text-xs text-[var(--muted-foreground)] mb-2 text-center">
              Try one of these queries:
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {EXAMPLE_QUERIES.map((eq) => (
                <button
                  key={eq}
                  onClick={() => {
                    setQuery(eq);
                    inputRef.current?.focus();
                  }}
                  className="text-xs px-3 py-1.5 rounded-full border border-[var(--border)] text-[var(--muted-foreground)] hover:text-white hover:border-violet-500/30 hover:bg-violet-500/5 transition-all"
                >
                  {eq}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Pipeline Runs */}
        <div className="space-y-4">
          {runs.map((run) => (
            <div
              key={run.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden"
            >
              {/* Run Header */}
              <button
                onClick={() =>
                  setExpandedRun(expandedRun === run.id ? null : run.id)
                }
                className="w-full flex items-center gap-3 px-5 py-4 hover:bg-white/5 transition-colors text-left"
              >
                <Brain className="w-5 h-5 text-violet-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{run.query}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {new Date(run.timestamp).toLocaleString()}
                    {run.finalCompanies && (
                      <span className="text-violet-400 ml-2">
                        · {run.finalCompanies.length} companies found
                      </span>
                    )}
                  </p>
                </div>
                {/* Step indicators */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {run.steps.map((step) => (
                    <div key={step.id} className="relative">
                      {step.status === "pending" && (
                        <Circle className="w-4 h-4 text-[var(--muted-foreground)]" />
                      )}
                      {step.status === "running" && (
                        <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                      )}
                      {step.status === "completed" && (
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                      )}
                      {step.status === "error" && (
                        <AlertCircle className="w-4 h-4 text-red-400" />
                      )}
                    </div>
                  ))}
                </div>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-[var(--muted-foreground)] transition-transform",
                    expandedRun === run.id && "rotate-180"
                  )}
                />
              </button>

              {/* Expanded: Agent Steps */}
              {expandedRun === run.id && (
                <div className="border-t border-[var(--border)]">
                  {/* Agent Progress */}
                  <div className="px-5 py-4 space-y-3">
                    {run.steps.map((step, idx) => (
                      <div
                        key={step.id}
                        className={cn(
                          "flex items-start gap-3 p-3 rounded-lg transition-all",
                          step.status === "running" && "bg-violet-500/5 border border-violet-500/20",
                          step.status === "completed" && "bg-green-500/5",
                          step.status === "error" && "bg-red-500/5"
                        )}
                      >
                        {/* Step number + icon */}
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold text-[var(--muted-foreground)]">
                            {idx + 1}
                          </span>
                          <step.icon
                            className={cn(
                              "w-4 h-4",
                              step.status === "running" && "text-violet-400",
                              step.status === "completed" && "text-green-400",
                              step.status === "error" && "text-red-400",
                              step.status === "pending" && "text-[var(--muted-foreground)]"
                            )}
                          />
                        </div>

                        {/* Step info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{step.label}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-[var(--muted-foreground)]">
                              {step.model}
                            </span>
                            {step.duration && (
                              <span className="text-[10px] text-[var(--muted-foreground)]">
                                {(step.duration / 1000).toFixed(1)}s
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                            {step.status === "running"
                              ? `Running... ${step.description}`
                              : step.description}
                          </p>
                          {step.error && (
                            <p className="text-xs text-red-400 mt-1">{step.error}</p>
                          )}

                          {step.status === "completed" && step.result != null && (
                            <StepResultSummary step={step} />
                          )}
                        </div>

                        {/* Status */}
                        <div className="shrink-0">
                          {step.status === "running" && (
                            <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                          )}
                          {step.status === "completed" && (
                            <CheckCircle2 className="w-4 h-4 text-green-400" />
                          )}
                          {step.status === "error" && (
                            <AlertCircle className="w-4 h-4 text-red-400" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Final Results */}
                  {run.finalCompanies && run.finalCompanies.length > 0 && (
                    <FinalResults companies={run.finalCompanies} onAddToStack={addToStack} />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StepResultSummary({ step }: { step: AgentStepState }) {
  const result = step.result as Record<string, unknown>;
  if (!result) return null;

  if (step.id === "research" && result.companies) {
    const companies = result.companies as Array<{ name: string }>;
    const trends = result.trends as string[] | undefined;
    return (
      <div className="mt-2 text-xs">
        <span className="text-green-400 font-medium">{companies.length} companies sourced</span>
        {trends && trends.length > 0 && (
          <div className="mt-1 space-y-0.5">
            {trends.slice(0, 3).map((t, i) => (
              <p key={i} className="text-[var(--muted-foreground)]">
                • {t}
              </p>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (step.id === "structure" && result.categorized) {
    const categorized = result.categorized as Array<{ layerId: string }>;
    const layerCounts: Record<string, number> = {};
    categorized.forEach((c) => {
      layerCounts[c.layerId] = (layerCounts[c.layerId] || 0) + 1;
    });
    return (
      <div className="mt-2 flex gap-2 flex-wrap">
        {Object.entries(layerCounts).map(([layerId, count]) => (
          <span
            key={layerId}
            className={cn("text-[10px] px-1.5 py-0.5 rounded", getLayerTextClass(layerId as StackLayerId))}
            style={{
              backgroundColor: `${
                layerId === "oss-frameworks" ? "#3b82f6" :
                layerId === "platform-infra" ? "#14b8a6" :
                layerId === "ai-cloud" ? "#8b5cf6" : "#f59e0b"
              }15`,
            }}
          >
            {layerId}: {count}
          </span>
        ))}
      </div>
    );
  }

  if (step.id === "enrich" && result.enriched) {
    const enriched = result.enriched as Array<{ relevanceScore: number }>;
    const avgScore = Math.round(
      enriched.reduce((sum, e) => sum + (e.relevanceScore || 50), 0) / enriched.length
    );
    return (
      <div className="mt-2 text-xs">
        <span className="text-green-400 font-medium">{enriched.length} companies enriched</span>
        <span className="text-[var(--muted-foreground)] ml-2">Avg. relevance: {avgScore}/100</span>
      </div>
    );
  }

  if (step.id === "prioritize" && result.executiveSummary) {
    return (
      <div className="mt-2">
        <p className="text-xs text-violet-300/80 italic leading-relaxed">
          {(result.executiveSummary as string).slice(0, 200)}...
        </p>
      </div>
    );
  }

  return null;
}

function FinalResults({
  companies,
  onAddToStack,
}: {
  companies: ProcessedCompany[];
  onAddToStack: (company: ProcessedCompany) => void;
}) {
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const existingCompanies = useAppStore((s) => s.companies);

  // Group by layer
  const byLayer: Record<string, ProcessedCompany[]> = {};
  companies.forEach((c) => {
    if (!byLayer[c.layerId]) byLayer[c.layerId] = [];
    byLayer[c.layerId].push(c);
  });

  const handleAdd = (company: ProcessedCompany) => {
    onAddToStack(company);
    setAddedIds((prev) => new Set(prev).add(company.name));
  };

  const isAlreadyTracked = (name: string) =>
    existingCompanies.some(
      (c) => c.name.toLowerCase() === name.toLowerCase()
    ) || addedIds.has(name);

  return (
    <div className="border-t border-[var(--border)] px-5 py-4">
      <h4 className="font-semibold text-sm mb-4 flex items-center gap-2">
        <Target className="w-4 h-4 text-violet-400" />
        Research Results — {companies.length} Companies Prioritized
      </h4>

      {/* Top 5 picks */}
      <div className="mb-4 p-3 rounded-lg bg-violet-500/5 border border-violet-500/20">
        <h5 className="text-xs font-semibold text-violet-300 mb-2">Top Recommendations</h5>
        <div className="space-y-2">
          {companies
            .filter((c) => c.priority === "high")
            .slice(0, 5)
            .map((c) => (
              <div
                key={c.name}
                className="flex items-center gap-2 text-xs"
              >
                <span className={cn("font-bold w-6 text-right", getScoreColor(c.relevanceScore))}>
                  {c.relevanceScore}
                </span>
                <span className="font-medium text-white/90 flex-1">{c.name}</span>
                <span
                  className={cn(
                    "text-[10px] px-1.5 py-0.5 rounded-full border",
                    getOpportunityColor(c.opportunityType)
                  )}
                >
                  {c.opportunityType}
                </span>
                <span className="text-[var(--muted-foreground)] max-w-[200px] truncate">
                  {c.actionRecommendation}
                </span>
              </div>
            ))}
        </div>
      </div>

      {/* By layer */}
      <div className="space-y-3">
        {STACK_LAYERS.map((layer) => {
          const layerCompanies = byLayer[layer.id];
          if (!layerCompanies || layerCompanies.length === 0) return null;

          return (
            <div key={layer.id} className={cn("rounded-lg border overflow-hidden", getLayerBgClass(layer.id))}>
              <div className="px-3 py-2 flex items-center gap-2">
                <div className="w-1 h-4 rounded-full" style={{ backgroundColor: layer.color }} />
                <span className="text-xs font-semibold">{layer.name}</span>
                <span className={cn("text-[10px]", getLayerTextClass(layer.id))}>
                  {layerCompanies.length} companies
                </span>
              </div>
              <div className="px-3 pb-3 space-y-1.5">
                {layerCompanies.map((company) => (
                  <div
                    key={company.name}
                    className="flex items-start gap-2 p-2 rounded-lg bg-[var(--background)]/60 hover:bg-[var(--background)]/80 transition-colors"
                  >
                    {/* Score */}
                    <div
                      className={cn(
                        "w-7 h-7 rounded flex items-center justify-center text-[10px] font-bold shrink-0",
                        getScoreColor(company.relevanceScore)
                      )}
                      style={{
                        backgroundColor:
                          company.relevanceScore >= 80
                            ? "rgba(248,113,113,0.15)"
                            : company.relevanceScore >= 60
                            ? "rgba(250,204,21,0.15)"
                            : "rgba(74,222,128,0.15)",
                      }}
                    >
                      {company.relevanceScore}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold">{company.name}</span>
                        {company.priority === "high" && (
                          <Flame className="w-3 h-3 text-red-400" />
                        )}
                        <span
                          className={cn(
                            "text-[9px] px-1 py-0.5 rounded-full border",
                            getOpportunityColor(company.opportunityType)
                          )}
                        >
                          {company.opportunityType}
                        </span>
                        <span className="text-[9px] text-[var(--muted-foreground)]">
                          {company.fundingStage} · {company.fundingAmount}
                        </span>
                      </div>
                      <p className="text-[10px] text-[var(--muted-foreground)] mt-0.5 line-clamp-2">
                        {company.description}
                      </p>
                      {company.actionRecommendation && (
                        <p className="text-[10px] text-violet-300/70 mt-1 italic">
                          {company.actionRecommendation}
                        </p>
                      )}
                    </div>

                    {/* Add to stack button */}
                    <button
                      onClick={() => handleAdd(company)}
                      disabled={isAlreadyTracked(company.name)}
                      className={cn(
                        "flex items-center gap-1 text-[10px] px-2 py-1 rounded font-medium shrink-0 transition-colors",
                        isAlreadyTracked(company.name)
                          ? "text-green-400/50 bg-green-400/5 cursor-default"
                          : "text-violet-400 bg-violet-400/10 hover:bg-violet-400/20"
                      )}
                    >
                      {isAlreadyTracked(company.name) ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Added
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3" /> Add
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
