import { create } from "zustand";
import { Company, StackLayerId, Priority, OpportunityType, SubCategoryId } from "./types";
import {
  fetchAllCompanies,
  insertCompany as dbInsertCompany,
  deleteCompany as dbDeleteCompany,
  moveCompany as dbMoveCompany,
} from "./db";

interface AppStore {
  // Data
  companies: Company[];
  loading: boolean;
  initialized: boolean;

  // Actions
  loadCompanies: () => Promise<void>;
  addCompany: (company: Company) => Promise<void>;
  removeCompany: (id: string) => Promise<void>;
  moveCompany: (companyId: string, newLayerId: StackLayerId, newSubCategoryId: SubCategoryId) => Promise<void>;
  setCompanies: (companies: Company[]) => void;

  // Computed helpers (sync, from in-memory cache)
  getCompanyById: (id: string) => Company | undefined;
  getCompaniesByLayer: (layerId: StackLayerId) => Company[];
  getCompaniesBySubCategory: (subCategoryId: SubCategoryId) => Company[];
}

export const useAppStore = create<AppStore>()((set, get) => ({
  companies: [],
  loading: false,
  initialized: false,

  loadCompanies: async () => {
    if (get().loading) return;
    set({ loading: true });
    try {
      const companies = await fetchAllCompanies();
      set({ companies, loading: false, initialized: true });
    } catch (error) {
      console.error("Failed to load companies:", error);
      set({ loading: false, initialized: true });
    }
  },

  addCompany: async (company) => {
    // Optimistic update
    set((state) => ({ companies: [...state.companies, company] }));
    const id = await dbInsertCompany(company);
    if (!id) {
      // Rollback on failure
      set((state) => ({
        companies: state.companies.filter((c) => c.id !== company.id),
      }));
    }
  },

  removeCompany: async (id) => {
    const prev = get().companies;
    // Optimistic update
    set((state) => ({
      companies: state.companies.filter((c) => c.id !== id),
    }));
    const success = await dbDeleteCompany(id);
    if (!success) {
      set({ companies: prev });
    }
  },

  moveCompany: async (companyId, newLayerId, newSubCategoryId) => {
    const prev = get().companies;
    // Optimistic update
    set((state) => ({
      companies: state.companies.map((c) =>
        c.id === companyId
          ? { ...c, layerId: newLayerId, subCategoryId: newSubCategoryId }
          : c
      ),
    }));
    const success = await dbMoveCompany(companyId, newLayerId, newSubCategoryId);
    if (!success) {
      set({ companies: prev });
    }
  },

  setCompanies: (companies) => set({ companies }),

  // Computed helpers
  getCompanyById: (id) => get().companies.find((c) => c.id === id),

  getCompaniesByLayer: (layerId) =>
    get().companies.filter((c) => c.layerId === layerId),

  getCompaniesBySubCategory: (subCategoryId) =>
    get().companies.filter((c) => c.subCategoryId === subCategoryId),
}));
