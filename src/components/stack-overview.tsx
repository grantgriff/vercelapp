"use client";

import { useState, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { STACK_LAYERS } from "@/data/stack-layers";
import { Company, StackLayerId, SubCategoryId } from "@/lib/types";
import { CompanyPill } from "@/components/company-pill";
import { CompanyDeepDive } from "@/components/company-deep-dive";
import { AddCompanyModal } from "@/components/add-company-modal";
import { cn, getLayerBgClass, getLayerTextClass } from "@/lib/utils";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Target,
  Eye,
  Handshake,
  Users,
  Sparkles,
  RefreshCw,
  Building2,
  Flame,
  TrendingUp,
} from "lucide-react";

export function StackOverview() {
  const companies = useAppStore((s) => s.companies);
  const [expandedLayers, setExpandedLayers] = useState<Set<StackLayerId>>(
    new Set(STACK_LAYERS.map((l) => l.id))
  );
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [addModalState, setAddModalState] = useState<{
    layerId: StackLayerId;
    subCategoryId: SubCategoryId;
  } | null>(null);

  const selectedCompany = selectedCompanyId
    ? companies.find((c) => c.id === selectedCompanyId) || null
    : null;

  const toggleLayer = (id: StackLayerId) => {
    const next = new Set(expandedLayers);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedLayers(next);
  };

  // Summary stats
  const totalCompanies = companies.length;
  const acquisitionTargets = companies.filter((c) => c.opportunityType === "acquisition").length;
  const highPriority = companies.filter((c) => c.priority === "high").length;

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
      {/* Summary Bar */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold mb-1">Vercel AI Cloud Competitive Landscape</h2>
          <p className="text-xs text-[var(--muted-foreground)]">
            Tracking {totalCompanies} companies · {acquisitionTargets} acquisition targets · {highPriority} high priority
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-4 px-3 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)]">
            <span className="flex items-center gap-1.5 text-purple-400">
              <Target className="w-3 h-3" /> Acquisition
            </span>
            <span className="flex items-center gap-1.5 text-blue-400">
              <Handshake className="w-3 h-3" /> Partnership
            </span>
            <span className="flex items-center gap-1.5 text-gray-400">
              <Eye className="w-3 h-3" /> Monitor
            </span>
            <span className="flex items-center gap-1.5 text-green-400">
              <Users className="w-3 h-3" /> Custom
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Main Stack View */}
        <div className={cn("flex-1 space-y-3 transition-all", selectedCompany ? "max-w-[60%]" : "")}>
          {STACK_LAYERS.map((layer) => {
            const layerCompanies = companies.filter((c) => c.layerId === layer.id);
            const isExpanded = expandedLayers.has(layer.id);

            return (
              <div
                key={layer.id}
                className={cn(
                  "rounded-xl border overflow-hidden transition-all",
                  getLayerBgClass(layer.id)
                )}
              >
                {/* Layer Header */}
                <button
                  onClick={() => toggleLayer(layer.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
                >
                  <div
                    className="w-1 h-8 rounded-full shrink-0"
                    style={{ backgroundColor: layer.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                      )}
                      <h3 className="font-semibold text-sm">{layer.name}</h3>
                      <span className={cn("text-[10px] font-medium", getLayerTextClass(layer.id))}>
                        {layerCompanies.length} companies
                      </span>
                    </div>
                    <p className="text-[10px] text-[var(--muted-foreground)] ml-5.5">
                      {layer.tagline}
                    </p>
                  </div>
                </button>

                {/* Sub-categories with columns */}
                {isExpanded && (
                  <div className="px-4 pb-4 space-y-2">
                    {layer.subCategories.map((subCat) => {
                      const catCompanies = companies.filter(
                        (c) => c.layerId === layer.id && c.subCategoryId === subCat.id
                      );

                      // Split into columns
                      const competitors = catCompanies.filter(
                        (c) => c.opportunityType === "monitor" || c.opportunityType === "partnership"
                      );
                      const acquisitions = catCompanies.filter(
                        (c) => c.opportunityType === "acquisition" || c.opportunityType === "investment"
                      );
                      const custom = catCompanies.filter((c) => c.isUserAdded);

                      return (
                        <div
                          key={subCat.id}
                          className="rounded-lg border border-[var(--border)] bg-[var(--background)]/60 overflow-hidden"
                        >
                          {/* Sub-category header */}
                          <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)]/50">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold">{subCat.name}</span>
                              <span
                                className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                                style={{ color: layer.color, backgroundColor: `${layer.color}15` }}
                              >
                                {subCat.vercelProduct}
                              </span>
                            </div>
                            <button
                              onClick={() =>
                                setAddModalState({
                                  layerId: layer.id,
                                  subCategoryId: subCat.id,
                                })
                              }
                              className="flex items-center gap-1 text-[10px] text-[var(--muted-foreground)] hover:text-white px-2 py-1 rounded hover:bg-white/10 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                              Add
                            </button>
                          </div>

                          {/* 3-column grid */}
                          <div className="grid grid-cols-3 divide-x divide-[var(--border)]/30 min-h-[48px]">
                            {/* Column 1: Key Competitors & Partners */}
                            <div className="p-2">
                              <div className="text-[9px] font-medium text-[var(--muted-foreground)] uppercase tracking-wider mb-1.5 px-1">
                                Competitors & Partners
                              </div>
                              <div className="space-y-1">
                                {competitors.length === 0 ? (
                                  <p className="text-[10px] text-[var(--muted-foreground)]/50 italic px-1">
                                    None tracked
                                  </p>
                                ) : (
                                  competitors
                                    .sort((a, b) => b.relevanceScore - a.relevanceScore)
                                    .map((c) => (
                                      <CompanyPill
                                        key={c.id}
                                        company={c}
                                        isSelected={c.id === selectedCompanyId}
                                        onClick={() =>
                                          setSelectedCompanyId(
                                            c.id === selectedCompanyId ? null : c.id
                                          )
                                        }
                                      />
                                    ))
                                )}
                              </div>
                            </div>

                            {/* Column 2: Acquisition Targets */}
                            <div className="p-2">
                              <div className="text-[9px] font-medium text-purple-400 uppercase tracking-wider mb-1.5 px-1">
                                Acquisition Targets
                              </div>
                              <div className="space-y-1">
                                {acquisitions.length === 0 ? (
                                  <p className="text-[10px] text-[var(--muted-foreground)]/50 italic px-1">
                                    None identified
                                  </p>
                                ) : (
                                  acquisitions
                                    .sort((a, b) => b.relevanceScore - a.relevanceScore)
                                    .map((c) => (
                                      <CompanyPill
                                        key={c.id}
                                        company={c}
                                        isSelected={c.id === selectedCompanyId}
                                        onClick={() =>
                                          setSelectedCompanyId(
                                            c.id === selectedCompanyId ? null : c.id
                                          )
                                        }
                                      />
                                    ))
                                )}
                              </div>
                            </div>

                            {/* Column 3: Custom Added */}
                            <div className="p-2">
                              <div className="text-[9px] font-medium text-green-400 uppercase tracking-wider mb-1.5 px-1">
                                Custom Added
                              </div>
                              <div className="space-y-1">
                                {custom.length === 0 ? (
                                  <button
                                    onClick={() =>
                                      setAddModalState({
                                        layerId: layer.id,
                                        subCategoryId: subCat.id,
                                      })
                                    }
                                    className="flex items-center gap-1 text-[10px] text-[var(--muted-foreground)]/50 hover:text-white/70 px-1 py-0.5 transition-colors"
                                  >
                                    <Plus className="w-3 h-3" /> Add company
                                  </button>
                                ) : (
                                  custom
                                    .sort((a, b) => b.relevanceScore - a.relevanceScore)
                                    .map((c) => (
                                      <CompanyPill
                                        key={c.id}
                                        company={c}
                                        isSelected={c.id === selectedCompanyId}
                                        onClick={() =>
                                          setSelectedCompanyId(
                                            c.id === selectedCompanyId ? null : c.id
                                          )
                                        }
                                      />
                                    ))
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Deep Dive Panel */}
        {selectedCompany && (
          <CompanyDeepDive
            company={selectedCompany}
            onClose={() => setSelectedCompanyId(null)}
          />
        )}
      </div>

      {/* Add Company Modal */}
      {addModalState && (
        <AddCompanyModal
          layerId={addModalState.layerId}
          subCategoryId={addModalState.subCategoryId}
          onClose={() => setAddModalState(null)}
        />
      )}
    </div>
  );
}
