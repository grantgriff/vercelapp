"use client";

import { useState, useEffect } from "react";
import { Company } from "@/lib/types";
import { STACK_LAYERS } from "@/data/stack-layers";
import { insertRefreshLog, fetchLatestRefreshLog } from "@/lib/db";
import {
  cn,
  getPriorityColor,
  getOpportunityColor,
  getOpportunityLabel,
  getLayerTextClass,
  getScoreColor,
  formatDate,
} from "@/lib/utils";
import {
  X,
  ExternalLink,
  Users,
  DollarSign,
  Calendar,
  MapPin,
  TrendingUp,
  Target,
  Flame,
  Lightbulb,
  RefreshCw,
  Loader2,
  Newspaper,
} from "lucide-react";

interface CompanyDeepDiveProps {
  company: Company;
  onClose: () => void;
}

export function CompanyDeepDive({ company, onClose }: CompanyDeepDiveProps) {
  const [refreshing, setRefreshing] = useState(false);
  const [refreshData, setRefreshData] = useState<{
    latestNews?: Array<{ title: string; source: string; date: string; summary: string }>;
    updatedSignals?: Array<{ type: string; title: string; date: string; summary: string }>;
    competitiveMoves?: string;
  } | null>(null);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const layer = STACK_LAYERS.find((l) => l.id === company.layerId);
  const subCategory = layer?.subCategories.find(
    (sc) => sc.id === company.subCategoryId
  );

  // Load cached refresh data from Supabase on mount / company change
  useEffect(() => {
    setRefreshData(null);
    setRefreshError(null);
    fetchLatestRefreshLog(company.id).then((log) => {
      if (log) {
        setRefreshData({
          latestNews: (log.latest_news || []) as Array<{ title: string; source: string; date: string; summary: string }>,
          updatedSignals: (log.updated_signals || []) as Array<{ type: string; title: string; date: string; summary: string }>,
          competitiveMoves: log.competitive_moves ?? undefined,
        });
      }
    });
  }, [company.id]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setRefreshError(null);
    try {
      const res = await fetch("/api/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: company.name,
          companyDescription: company.description,
        }),
      });
      const data = await res.json();
      if (data.error) {
        setRefreshError(data.error);
      } else {
        setRefreshData(data.result);
        // Persist refresh result to Supabase
        insertRefreshLog(company.id, data.result);
      }
    } catch (err) {
      setRefreshError("Failed to refresh. Check your API key.");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="w-[40%] min-w-[380px] sticky top-[3.5rem] h-[calc(100vh-3.5rem)] overflow-y-auto border-l border-[var(--border)] bg-[var(--background)] shrink-0">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[var(--background)] border-b border-[var(--border)] px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">{company.name}</h3>
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--muted-foreground)] hover:text-white"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-1 text-xs text-[var(--muted-foreground)] hover:text-white px-2 py-1 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              {refreshing ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <RefreshCw className="w-3 h-3" />
              )}
              Refresh
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded hover:bg-white/10 text-[var(--muted-foreground)] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <span
            className={cn(
              "text-[10px] font-medium px-1.5 py-0.5 rounded-full border",
              getOpportunityColor(company.opportunityType)
            )}
          >
            {getOpportunityLabel(company.opportunityType)}
          </span>
          <span
            className={cn(
              "text-[10px] font-medium px-1.5 py-0.5 rounded-full border",
              getPriorityColor(company.priority)
            )}
          >
            {company.priority} priority
          </span>
          {subCategory && (
            <span
              className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded", getLayerTextClass(company.layerId))}
              style={{ backgroundColor: `${layer?.color}15` }}
            >
              {subCategory.name}
            </span>
          )}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Score + Quick Stats */}
        <div className="flex gap-3">
          <div
            className={cn(
              "w-16 h-16 rounded-xl flex flex-col items-center justify-center shrink-0",
              getScoreColor(company.relevanceScore)
            )}
            style={{
              background:
                company.relevanceScore >= 80
                  ? "rgba(248,113,113,0.1)"
                  : company.relevanceScore >= 60
                  ? "rgba(250,204,21,0.1)"
                  : "rgba(74,222,128,0.1)",
            }}
          >
            <span className="text-2xl font-bold">{company.relevanceScore}</span>
            <span className="text-[9px] opacity-70">/ 100</span>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-1.5 text-xs">
            {company.fundingStage && (
              <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                <DollarSign className="w-3 h-3" />
                <span>{company.fundingStage}</span>
              </div>
            )}
            {company.fundingAmount && (
              <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                <DollarSign className="w-3 h-3" />
                <span>{company.fundingAmount}</span>
              </div>
            )}
            {company.teamSize && (
              <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                <Users className="w-3 h-3" />
                <span>{company.teamSize}</span>
              </div>
            )}
            {company.founded && (
              <div className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                <Calendar className="w-3 h-3" />
                <span>Founded {company.founded}</span>
              </div>
            )}
            {company.headquarters && (
              <div className="flex items-center gap-1.5 text-[var(--muted-foreground)] col-span-2">
                <MapPin className="w-3 h-3" />
                <span>{company.headquarters}</span>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
          {company.description}
        </p>

        {/* AI Cloud Relevance */}
        <div className="rounded-lg border border-violet-500/20 bg-violet-500/5 p-3">
          <h4 className="text-xs font-semibold text-violet-300 mb-1 flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3" />
            AI Cloud Relevance
          </h4>
          <p className="text-xs text-violet-200/70 leading-relaxed">
            {company.aiCloudRelevance}
          </p>
        </div>

        {/* M&A Rationale */}
        {company.mnaRationale && (
          <div className="rounded-lg border border-purple-500/20 bg-purple-500/5 p-3">
            <h4 className="text-xs font-semibold text-purple-300 mb-1 flex items-center gap-1.5">
              <Target className="w-3 h-3" />
              M&A Rationale
            </h4>
            <p className="text-xs text-purple-200/70 leading-relaxed">
              {company.mnaRationale}
            </p>
          </div>
        )}

        {/* Vercel Product Connection */}
        {subCategory && (
          <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
            <h4 className="text-xs font-semibold mb-1 flex items-center gap-1.5">
              <Lightbulb className="w-3 h-3 text-amber-400" />
              Vercel Product: {subCategory.vercelProduct}
            </h4>
            <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">
              {subCategory.vercelProductDescription}
            </p>
          </div>
        )}

        {/* Investors */}
        {company.investors && company.investors.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold mb-2">Investors</h4>
            <div className="flex flex-wrap gap-1">
              {company.investors.map((inv) => (
                <span
                  key={inv}
                  className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--muted-foreground)]"
                >
                  {inv}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Momentum Signals */}
        <div>
          <h4 className="text-xs font-semibold mb-2 flex items-center gap-1.5">
            <Flame className="w-3 h-3 text-orange-400" />
            Momentum Signals
          </h4>
          {company.momentumSignals.length === 0 ? (
            <p className="text-[11px] text-[var(--muted-foreground)] italic">
              No signals tracked. Click Refresh to fetch latest.
            </p>
          ) : (
            <div className="space-y-2">
              {company.momentumSignals.map((signal, i) => (
                <div
                  key={i}
                  className="flex gap-2 p-2 rounded-lg bg-[var(--card)]"
                >
                  <span
                    className={cn(
                      "text-[9px] font-medium px-1.5 py-0.5 rounded h-fit shrink-0",
                      signal.type === "funding"
                        ? "text-green-400 bg-green-400/10"
                        : signal.type === "product_launch"
                        ? "text-blue-400 bg-blue-400/10"
                        : signal.type === "partnership"
                        ? "text-purple-400 bg-purple-400/10"
                        : signal.type === "hiring"
                        ? "text-yellow-400 bg-yellow-400/10"
                        : "text-gray-400 bg-gray-400/10"
                    )}
                  >
                    {signal.type.replace("_", " ")}
                  </span>
                  <div>
                    <p className="text-[11px] font-medium text-white/80">
                      {signal.title}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {signal.summary}
                    </p>
                    <p className="text-[9px] text-[var(--muted-foreground)] mt-0.5">
                      {formatDate(signal.date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Refresh Error */}
        {refreshError && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
            <p className="text-xs text-red-400">{refreshError}</p>
          </div>
        )}

        {/* AI Refreshed Data */}
        {refreshData && (
          <div className="space-y-3">
            {/* Latest News */}
            {refreshData.latestNews && refreshData.latestNews.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                  <Newspaper className="w-3 h-3 text-blue-400" />
                  Latest News (AI-Refreshed)
                </h4>
                <div className="space-y-2">
                  {refreshData.latestNews.map((news, i) => (
                    <div key={i} className="p-2 rounded-lg bg-blue-500/5 border border-blue-500/10">
                      <p className="text-[11px] font-medium text-white/80">
                        {news.title}
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">
                        {news.summary}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] text-blue-400">{news.source}</span>
                        <span className="text-[9px] text-[var(--muted-foreground)]">
                          {news.date}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Updated Signals */}
            {refreshData.updatedSignals && refreshData.updatedSignals.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold mb-2 flex items-center gap-1.5 text-green-400">
                  <Flame className="w-3 h-3" />
                  New Signals (AI-Discovered)
                </h4>
                <div className="space-y-2">
                  {refreshData.updatedSignals.map((signal, i) => (
                    <div key={i} className="p-2 rounded-lg bg-green-500/5 border border-green-500/10">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[9px] font-medium px-1.5 py-0.5 rounded text-green-400 bg-green-400/10">
                          {signal.type.replace("_", " ")}
                        </span>
                        <span className="text-[9px] text-[var(--muted-foreground)]">{signal.date}</span>
                      </div>
                      <p className="text-[11px] font-medium text-white/80">{signal.title}</p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">{signal.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Competitive Moves */}
            {refreshData.competitiveMoves && (
              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                <h4 className="text-xs font-semibold text-amber-300 mb-1">Competitive Moves</h4>
                <p className="text-[11px] text-amber-200/70">{refreshData.competitiveMoves}</p>
              </div>
            )}
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-1 pt-2 border-t border-[var(--border)]">
          {company.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--muted-foreground)]"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
