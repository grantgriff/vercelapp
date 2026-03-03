"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Layers, Search } from "lucide-react";
import { StackOverview } from "@/components/stack-overview";
import { Exploration } from "@/components/exploration";

const TABS = [
  { id: "stack", label: "Stack Overview", icon: Layers, description: "Market map across Vercel's AI Cloud stack" },
  { id: "explore", label: "Exploration", icon: Search, description: "AI-powered deep research pipeline" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("stack");

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      {/* Tab Navigation */}
      <div className="border-b border-[var(--border)] bg-[var(--background)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-1 pt-4">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg border border-b-0 transition-all",
                  activeTab === tab.id
                    ? "bg-[var(--card)] text-white border-[var(--border)]"
                    : "text-[var(--muted-foreground)] border-transparent hover:text-white hover:bg-white/5"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {tab.id === "explore" && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-400 font-medium">
                    AI
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "stack" && <StackOverview />}
      {activeTab === "explore" && <Exploration />}
    </div>
  );
}
