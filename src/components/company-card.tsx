"use client";

import Link from "next/link";
import { Company } from "@/lib/types";
import {
  cn,
  getPriorityColor,
  getOpportunityColor,
  getOpportunityLabel,
  getLayerTextClass,
  getScoreColor,
  getScoreBgColor,
} from "@/lib/utils";
import { STACK_LAYERS } from "@/data/stack-layers";
import {
  ExternalLink,
  TrendingUp,
  Users,
  DollarSign,
  Calendar,
  Flame,
} from "lucide-react";

interface CompanyCardProps {
  company: Company;
  compact?: boolean;
}

export function CompanyCard({ company, compact = false }: CompanyCardProps) {
  const layer = STACK_LAYERS.find((l) => l.id === company.layerId);
  const subCategory = layer?.subCategories.find(
    (sc) => sc.id === company.subCategoryId
  );

  if (compact) {
    return (
      <Link
        href={`/companies/${company.id}`}
        className="block p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:border-[var(--muted-foreground)]/30 transition-all group"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-sm truncate group-hover:text-white transition-colors">
                {company.name}
              </h3>
              <span
                className={cn(
                  "text-[10px] font-medium px-1.5 py-0.5 rounded-full border shrink-0",
                  getOpportunityColor(company.opportunityType)
                )}
              >
                {company.opportunityType}
              </span>
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5 truncate">
              {company.description}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <div
              className={cn(
                "w-8 h-8 rounded-md flex items-center justify-center text-xs font-bold",
                getScoreColor(company.relevanceScore)
              )}
              style={{
                background: `${company.relevanceScore >= 80 ? "rgba(248,113,113,0.1)" : company.relevanceScore >= 60 ? "rgba(250,204,21,0.1)" : "rgba(74,222,128,0.1)"}`,
              }}
            >
              {company.relevanceScore}
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/companies/${company.id}`}
      className="block p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-[var(--muted-foreground)]/30 transition-all group"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-base group-hover:text-white transition-colors">
              {company.name}
            </h3>
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[var(--muted-foreground)] hover:text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {layer && (
              <span
                className={cn(
                  "text-[10px] font-medium px-1.5 py-0.5 rounded",
                  getLayerTextClass(company.layerId),
                  "bg-current/10"
                )}
                style={{ backgroundColor: `${layer.color}15` }}
              >
                {subCategory?.name || layer.name}
              </span>
            )}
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
          </div>
        </div>

        {/* Score */}
        <div className="text-center shrink-0">
          <div
            className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold",
              getScoreColor(company.relevanceScore)
            )}
            style={{
              background: `${company.relevanceScore >= 80 ? "rgba(248,113,113,0.1)" : company.relevanceScore >= 60 ? "rgba(250,204,21,0.1)" : "rgba(74,222,128,0.1)"}`,
            }}
          >
            {company.relevanceScore}
          </div>
          <span className="text-[10px] text-[var(--muted-foreground)] mt-0.5 block">
            relevance
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-[var(--muted-foreground)] mt-3 line-clamp-2">
        {company.description}
      </p>

      {/* Metadata */}
      <div className="flex items-center gap-3 mt-3 text-xs text-[var(--muted-foreground)]">
        {company.fundingStage && (
          <span className="flex items-center gap-1">
            <DollarSign className="w-3 h-3" />
            {company.fundingStage}
            {company.fundingAmount && ` · ${company.fundingAmount}`}
          </span>
        )}
        {company.teamSize && (
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {company.teamSize}
          </span>
        )}
        {company.founded && (
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {company.founded}
          </span>
        )}
      </div>

      {/* Momentum signals */}
      {company.momentumSignals.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[var(--border)]">
          <div className="flex items-center gap-1 text-xs text-[var(--muted-foreground)] mb-1.5">
            <Flame className="w-3 h-3 text-orange-400" />
            <span>Latest Signal</span>
          </div>
          <p className="text-xs text-[var(--muted-foreground)]">
            <span className="text-white/80 font-medium">
              {company.momentumSignals[0].title}
            </span>
            {" — "}
            {company.momentumSignals[0].summary}
          </p>
        </div>
      )}

      {/* AI Cloud Relevance preview */}
      <div className="mt-3 pt-3 border-t border-[var(--border)]">
        <p className="text-xs text-violet-300/70 line-clamp-2">
          <TrendingUp className="w-3 h-3 inline mr-1 text-violet-400" />
          {company.aiCloudRelevance}
        </p>
      </div>
    </Link>
  );
}
