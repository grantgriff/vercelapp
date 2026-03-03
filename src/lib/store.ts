import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Company, NewsletterConfig, StackLayerId, Priority, OpportunityType, SubCategoryId } from "./types";
import { SEED_COMPANIES } from "@/data/companies";

interface AppStore {
  // Data
  companies: Company[];
  newsletterConfig: NewsletterConfig;

  // Filters
  searchQuery: string;
  selectedLayer: StackLayerId | null;
  selectedPriority: Priority | null;
  selectedOpportunityType: OpportunityType | null;

  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedLayer: (layer: StackLayerId | null) => void;
  setSelectedPriority: (priority: Priority | null) => void;
  setSelectedOpportunityType: (type: OpportunityType | null) => void;

  addCompany: (company: Company) => void;
  updateCompany: (id: string, updates: Partial<Company>) => void;
  removeCompany: (id: string) => void;
  moveCompany: (companyId: string, newLayerId: StackLayerId, newSubCategoryId: SubCategoryId) => void;

  updateNewsletterConfig: (config: Partial<NewsletterConfig>) => void;

  // Computed helpers
  getCompanyById: (id: string) => Company | undefined;
  getCompaniesByLayer: (layerId: StackLayerId) => Company[];
  getCompaniesBySubCategory: (subCategoryId: SubCategoryId) => Company[];
  getFilteredCompanies: () => Company[];
  getTopTargets: () => Company[];
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Initial data
      companies: SEED_COMPANIES,
      newsletterConfig: {
        email: "",
        frequency: "weekly",
        layerFilters: ["oss-frameworks", "platform-infra", "ai-cloud", "security-enterprise"],
        priorityFilter: ["high", "medium"],
        enabled: false,
      },

      // Filters
      searchQuery: "",
      selectedLayer: null,
      selectedPriority: null,
      selectedOpportunityType: null,

      // Filter actions
      setSearchQuery: (query) => set({ searchQuery: query }),
      setSelectedLayer: (layer) => set({ selectedLayer: layer }),
      setSelectedPriority: (priority) => set({ selectedPriority: priority }),
      setSelectedOpportunityType: (type) => set({ selectedOpportunityType: type }),

      // Company actions
      addCompany: (company) =>
        set((state) => ({ companies: [...state.companies, company] })),

      updateCompany: (id, updates) =>
        set((state) => ({
          companies: state.companies.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),

      removeCompany: (id) =>
        set((state) => ({
          companies: state.companies.filter((c) => c.id !== id),
        })),

      moveCompany: (companyId, newLayerId, newSubCategoryId) =>
        set((state) => ({
          companies: state.companies.map((c) =>
            c.id === companyId
              ? { ...c, layerId: newLayerId, subCategoryId: newSubCategoryId }
              : c
          ),
        })),

      // Newsletter
      updateNewsletterConfig: (config) =>
        set((state) => ({
          newsletterConfig: { ...state.newsletterConfig, ...config },
        })),

      // Computed helpers
      getCompanyById: (id) => get().companies.find((c) => c.id === id),

      getCompaniesByLayer: (layerId) =>
        get().companies.filter((c) => c.layerId === layerId),

      getCompaniesBySubCategory: (subCategoryId) =>
        get().companies.filter((c) => c.subCategoryId === subCategoryId),

      getFilteredCompanies: () => {
        const { companies, searchQuery, selectedLayer, selectedPriority, selectedOpportunityType } = get();
        return companies.filter((c) => {
          if (searchQuery) {
            const q = searchQuery.toLowerCase();
            const matchesSearch =
              c.name.toLowerCase().includes(q) ||
              c.description.toLowerCase().includes(q) ||
              c.tags.some((t) => t.toLowerCase().includes(q));
            if (!matchesSearch) return false;
          }
          if (selectedLayer && c.layerId !== selectedLayer) return false;
          if (selectedPriority && c.priority !== selectedPriority) return false;
          if (selectedOpportunityType && c.opportunityType !== selectedOpportunityType) return false;
          return true;
        });
      },

      getTopTargets: () => {
        return get()
          .companies
          .filter((c) => c.opportunityType === "acquisition" && c.priority === "high")
          .sort((a, b) => b.relevanceScore - a.relevanceScore);
      },
    }),
    {
      name: "ai-stack-intel-store",
      partialize: (state) => ({
        companies: state.companies,
        newsletterConfig: state.newsletterConfig,
      }),
    }
  )
);
