"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const loadCompanies = useAppStore((s) => s.loadCompanies);
  const initialized = useAppStore((s) => s.initialized);

  useEffect(() => {
    if (!initialized) {
      loadCompanies();
    }
  }, [initialized, loadCompanies]);

  return <>{children}</>;
}
