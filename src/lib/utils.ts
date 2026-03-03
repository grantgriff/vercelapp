import { Priority, OpportunityType, FundingStage, StackLayerId } from "./types";

export function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(" ");
}

export function getPriorityColor(priority: Priority): string {
  switch (priority) {
    case "high": return "text-red-400 bg-red-400/10 border-red-400/20";
    case "medium": return "text-yellow-400 bg-yellow-400/10 border-yellow-400/20";
    case "low": return "text-green-400 bg-green-400/10 border-green-400/20";
  }
}

export function getOpportunityColor(type: OpportunityType): string {
  switch (type) {
    case "acquisition": return "text-purple-400 bg-purple-400/10 border-purple-400/20";
    case "partnership": return "text-blue-400 bg-blue-400/10 border-blue-400/20";
    case "investment": return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
    case "monitor": return "text-gray-400 bg-gray-400/10 border-gray-400/20";
  }
}

export function getOpportunityLabel(type: OpportunityType): string {
  switch (type) {
    case "acquisition": return "Acquisition Target";
    case "partnership": return "Partnership";
    case "investment": return "Investment";
    case "monitor": return "Monitor";
  }
}

export function getLayerColor(layerId: StackLayerId): string {
  switch (layerId) {
    case "oss-frameworks": return "#3b82f6";
    case "platform-infra": return "#14b8a6";
    case "ai-cloud": return "#8b5cf6";
    case "security-enterprise": return "#f59e0b";
  }
}

export function getLayerBgClass(layerId: StackLayerId): string {
  switch (layerId) {
    case "oss-frameworks": return "bg-blue-500/10 border-blue-500/20";
    case "platform-infra": return "bg-teal-500/10 border-teal-500/20";
    case "ai-cloud": return "bg-violet-500/10 border-violet-500/20";
    case "security-enterprise": return "bg-amber-500/10 border-amber-500/20";
  }
}

export function getLayerTextClass(layerId: StackLayerId): string {
  switch (layerId) {
    case "oss-frameworks": return "text-blue-400";
    case "platform-infra": return "text-teal-400";
    case "ai-cloud": return "text-violet-400";
    case "security-enterprise": return "text-amber-400";
  }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "text-red-400";
  if (score >= 60) return "text-yellow-400";
  return "text-green-400";
}

export function getScoreBgColor(score: number): string {
  if (score >= 80) return "bg-red-400";
  if (score >= 60) return "bg-yellow-400";
  return "bg-green-400";
}

export function getFundingStageOrder(stage: FundingStage): number {
  const order: Record<FundingStage, number> = {
    "Pre-Seed": 0,
    "Seed": 1,
    "Series A": 2,
    "Series B": 3,
    "Series C": 4,
    "Series D+": 5,
    "Public": 6,
    "Acquired": 7,
    "Bootstrapped": -1,
    "Open Source": -2,
  };
  return order[stage] ?? 0;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}
