"use client";

import { Company } from "@/lib/types";
import { cn, getScoreColor, getPriorityColor, getOpportunityColor } from "@/lib/utils";
import { Flame, Crown } from "lucide-react";

interface CompanyPillProps {
  company: Company;
  isSelected: boolean;
  onClick: () => void;
}

export function CompanyPill({ company, isSelected, onClick }: CompanyPillProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-left transition-all text-xs group",
        isSelected
          ? "bg-white/10 ring-1 ring-violet-400/50"
          : "hover:bg-white/5"
      )}
    >
      {/* Score indicator */}
      <div
        className={cn(
          "w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold shrink-0",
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

      {/* Name */}
      <span className="font-medium truncate flex-1 group-hover:text-white transition-colors">
        {company.name}
      </span>

      {/* Priority indicator */}
      {company.priority === "high" && (
        <Flame className="w-3 h-3 text-red-400 shrink-0" />
      )}

      {/* Funding stage */}
      <span className="text-[9px] text-[var(--muted-foreground)] shrink-0 hidden sm:inline">
        {company.fundingStage}
      </span>
    </button>
  );
}
