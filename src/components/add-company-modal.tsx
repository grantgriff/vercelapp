"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { StackLayerId, SubCategoryId, Priority, OpportunityType, FundingStage } from "@/lib/types";
import { STACK_LAYERS } from "@/data/stack-layers";
import { generateId } from "@/lib/utils";
import { X, Loader2, Sparkles } from "lucide-react";

interface AddCompanyModalProps {
  layerId: StackLayerId;
  subCategoryId: SubCategoryId;
  onClose: () => void;
}

export function AddCompanyModal({ layerId, subCategoryId, onClose }: AddCompanyModalProps) {
  const addCompany = useAppStore((s) => s.addCompany);
  const layer = STACK_LAYERS.find((l) => l.id === layerId);
  const subCategory = layer?.subCategories.find((sc) => sc.id === subCategoryId);

  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [fundingStage, setFundingStage] = useState<FundingStage>("Seed");
  const [fundingAmount, setFundingAmount] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [opportunityType, setOpportunityType] = useState<OpportunityType>("monitor");
  const [enriching, setEnriching] = useState(false);
  const [enrichError, setEnrichError] = useState<string | null>(null);

  const handleEnrich = async () => {
    if (!name) return;
    setEnriching(true);
    setEnrichError(null);
    try {
      const res = await fetch("/api/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: name,
          companyDescription: description || `A company in the ${subCategory?.name} space`,
        }),
      });
      const data = await res.json();
      if (data.error) {
        setEnrichError(data.error);
      } else if (data.result) {
        if (data.result.updatedDescription) setDescription(data.result.updatedDescription);
      }
    } catch {
      setEnrichError("Failed to enrich. Check API key.");
    } finally {
      setEnriching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addCompany({
      id: generateId(),
      name: name.trim(),
      website: website.trim() || `https://${name.toLowerCase().replace(/\s+/g, "")}.com`,
      description: description.trim() || `${name} - a company in the ${subCategory?.name} space.`,
      layerId,
      subCategoryId,
      fundingStage,
      fundingAmount: fundingAmount || undefined,
      teamSize: teamSize || undefined,
      priority,
      opportunityType,
      relevanceScore: 50,
      momentumSignals: [],
      aiCloudRelevance: `User-added company in the ${subCategory?.name} category. Relevance to Vercel's ${subCategory?.vercelProduct} to be assessed.`,
      tags: ["custom", subCategoryId],
      lastUpdated: new Date().toISOString().split("T")[0],
      isUserAdded: true,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl w-full max-w-lg mx-4 max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <div>
            <h3 className="font-semibold">Add Company</h3>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              {layer?.name} → {subCategory?.name}
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Name */}
          <div>
            <label className="text-xs font-medium block mb-1">Company Name *</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Acme AI"
                className="flex-1 px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
                required
              />
              <button
                type="button"
                onClick={handleEnrich}
                disabled={!name || enriching}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-medium hover:bg-violet-500/20 transition-colors disabled:opacity-50"
              >
                {enriching ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}
                AI Enrich
              </button>
            </div>
          </div>

          {enrichError && (
            <p className="text-xs text-red-400">{enrichError}</p>
          )}

          {/* Website */}
          <div>
            <label className="text-xs font-medium block mb-1">Website</label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium block mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this company do?"
              rows={3}
              className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none"
            />
          </div>

          {/* Row: Funding Stage + Amount */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium block mb-1">Funding Stage</label>
              <select
                value={fundingStage}
                onChange={(e) => setFundingStage(e.target.value as FundingStage)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
              >
                {["Pre-Seed", "Seed", "Series A", "Series B", "Series C", "Series D+", "Public", "Bootstrapped", "Open Source"].map(
                  (s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium block mb-1">Funding Amount</label>
              <input
                type="text"
                value={fundingAmount}
                onChange={(e) => setFundingAmount(e.target.value)}
                placeholder="e.g., $5M"
                className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
            </div>
          </div>

          {/* Row: Team Size + Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium block mb-1">Team Size</label>
              <input
                type="text"
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value)}
                placeholder="e.g., 15+"
                className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          {/* Opportunity Type */}
          <div>
            <label className="text-xs font-medium block mb-1">Opportunity Type</label>
            <div className="flex gap-2">
              {(["acquisition", "partnership", "investment", "monitor"] as OpportunityType[]).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOpportunityType(type)}
                    className={`flex-1 px-3 py-2 rounded-lg border text-xs font-medium capitalize transition-all ${
                      opportunityType === type
                        ? "bg-violet-500/10 border-violet-500/30 text-violet-400"
                        : "border-[var(--border)] text-[var(--muted-foreground)] hover:bg-white/5"
                    }`}
                  >
                    {type}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-[var(--muted-foreground)] hover:text-white hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[var(--primary)] text-white text-sm font-medium hover:bg-[var(--primary)]/90"
            >
              Add Company
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
