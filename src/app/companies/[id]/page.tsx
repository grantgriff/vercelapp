"use client";

import { useParams, useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { STACK_LAYERS } from "@/data/stack-layers";
import {
  cn,
  getPriorityColor,
  getOpportunityColor,
  getOpportunityLabel,
  getLayerTextClass,
  getLayerBgClass,
  getScoreColor,
  formatDate,
} from "@/lib/utils";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Users,
  DollarSign,
  Calendar,
  MapPin,
  TrendingUp,
  Target,
  Flame,
  Bookmark,
  Building2,
  Lightbulb,
  Trash2,
} from "lucide-react";

export default function CompanyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const company = useAppStore((s) => s.getCompanyById(params.id as string));
  const removeCompany = useAppStore((s) => s.removeCompany);

  if (!company) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <Building2 className="w-12 h-12 text-[var(--muted-foreground)] mx-auto mb-4" />
        <h1 className="text-xl font-semibold mb-2">Company Not Found</h1>
        <p className="text-[var(--muted-foreground)] text-sm mb-4">
          This company doesn&apos;t exist or has been removed.
        </p>
        <Link href="/companies" className="text-[var(--primary)] hover:underline text-sm">
          Back to companies
        </Link>
      </div>
    );
  }

  const layer = STACK_LAYERS.find((l) => l.id === company.layerId);
  const subCategory = layer?.subCategories.find(
    (sc) => sc.id === company.subCategoryId
  );

  const handleDelete = () => {
    if (window.confirm(`Remove ${company.name} from tracking?`)) {
      removeCompany(company.id);
      router.push("/companies");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Back */}
      <Link
        href="/companies"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-white transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        All Companies
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start gap-4 mb-8">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold">{company.name}</h1>
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--muted-foreground)] hover:text-white transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {layer && (
              <Link
                href={`/stack#${layer.id}`}
                className={cn(
                  "text-xs font-medium px-2 py-1 rounded border",
                  getLayerBgClass(company.layerId),
                  getLayerTextClass(company.layerId)
                )}
              >
                {layer.name} → {subCategory?.name}
              </Link>
            )}
            <span
              className={cn(
                "text-xs font-medium px-2 py-1 rounded-full border",
                getOpportunityColor(company.opportunityType)
              )}
            >
              {getOpportunityLabel(company.opportunityType)}
            </span>
            <span
              className={cn(
                "text-xs font-medium px-2 py-1 rounded-full border",
                getPriorityColor(company.priority)
              )}
            >
              {company.priority} priority
            </span>
          </div>
        </div>

        {/* Relevance Score */}
        <div className="text-center">
          <div
            className={cn(
              "w-20 h-20 rounded-2xl flex flex-col items-center justify-center",
              getScoreColor(company.relevanceScore)
            )}
            style={{
              background: `${company.relevanceScore >= 80 ? "rgba(248,113,113,0.1)" : company.relevanceScore >= 60 ? "rgba(250,204,21,0.1)" : "rgba(74,222,128,0.1)"}`,
            }}
          >
            <span className="text-3xl font-bold">{company.relevanceScore}</span>
            <span className="text-[10px] opacity-70">/ 100</span>
          </div>
          <span className="text-xs text-[var(--muted-foreground)] mt-1 block">
            Relevance Score
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-[var(--muted-foreground)] leading-relaxed mb-8">
        {company.description}
      </p>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {/* Company Details */}
        <div className="md:col-span-1 space-y-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
            <h3 className="font-semibold text-sm mb-3">Company Details</h3>
            <div className="space-y-3">
              {company.fundingStage && (
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                  <span className="text-[var(--muted-foreground)]">Stage:</span>
                  <span className="font-medium">{company.fundingStage}</span>
                </div>
              )}
              {company.fundingAmount && (
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                  <span className="text-[var(--muted-foreground)]">Funding:</span>
                  <span className="font-medium">{company.fundingAmount}</span>
                </div>
              )}
              {company.teamSize && (
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                  <span className="text-[var(--muted-foreground)]">Team:</span>
                  <span className="font-medium">{company.teamSize}</span>
                </div>
              )}
              {company.founded && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                  <span className="text-[var(--muted-foreground)]">Founded:</span>
                  <span className="font-medium">{company.founded}</span>
                </div>
              )}
              {company.headquarters && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                  <span className="text-[var(--muted-foreground)]">HQ:</span>
                  <span className="font-medium">{company.headquarters}</span>
                </div>
              )}
            </div>
          </div>

          {/* Investors */}
          {company.investors && company.investors.length > 0 && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
              <h3 className="font-semibold text-sm mb-3">Investors</h3>
              <div className="flex flex-wrap gap-1.5">
                {company.investors.map((inv) => (
                  <span
                    key={inv}
                    className="text-xs px-2 py-1 rounded-full bg-[var(--secondary)] text-[var(--muted-foreground)]"
                  >
                    {inv}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
            <h3 className="font-semibold text-sm mb-3">Tags</h3>
            <div className="flex flex-wrap gap-1.5">
              {company.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-1 rounded-full bg-[var(--secondary)] text-[var(--muted-foreground)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          {company.isUserAdded && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 text-xs text-red-400 hover:text-red-300 transition-colors p-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove from tracking
            </button>
          )}
        </div>

        {/* Middle + Right: Analysis */}
        <div className="md:col-span-2 space-y-4">
          {/* AI Cloud Relevance */}
          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-5">
            <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-violet-400" />
              AI Cloud Relevance
            </h3>
            <p className="text-sm text-violet-200/80 leading-relaxed">
              {company.aiCloudRelevance}
            </p>
          </div>

          {/* M&A Rationale */}
          {company.mnaRationale && (
            <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-5">
              <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Target className="w-4 h-4 text-purple-400" />
                M&A / Corp Dev Rationale
              </h3>
              <p className="text-sm text-purple-200/80 leading-relaxed">
                {company.mnaRationale}
              </p>
            </div>
          )}

          {/* Vercel Product Context */}
          {subCategory && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
              <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                Vercel Product: {subCategory.vercelProduct}
              </h3>
              <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                {subCategory.vercelProductDescription}
              </p>
            </div>
          )}

          {/* Momentum Signals */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" />
              Momentum Signals ({company.momentumSignals.length})
            </h3>
            {company.momentumSignals.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)] italic">
                No momentum signals tracked yet.
              </p>
            ) : (
              <div className="space-y-3">
                {company.momentumSignals.map((signal, i) => (
                  <div
                    key={i}
                    className="flex gap-3 p-3 rounded-lg bg-[var(--background)]/50"
                  >
                    <div
                      className={cn(
                        "text-[10px] font-medium px-2 py-0.5 rounded h-fit shrink-0",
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
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white/90">
                        {signal.title}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                        {signal.summary}
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)] mt-1">
                        {formatDate(signal.date)}
                      </p>
                    </div>
                    {signal.url && (
                      <a
                        href={signal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--muted-foreground)] hover:text-white transition-colors shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
