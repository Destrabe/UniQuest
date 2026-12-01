"use client";

import { createContext, useContext, useEffect, useState } from "react";

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("uniquest_compare_ids");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSelectedIds(parsed.slice(0, 3));
        }
      }
    } catch {
      setSelectedIds([]);
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem("uniquest_compare_ids", JSON.stringify(selectedIds));
    } catch {}
  }, [selectedIds, isHydrated]);

  const toggleCompare = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const clearCompare = () => {
    setSelectedIds([]);
  };

  return (
    <CompareContext.Provider
      value={{ selectedIds, toggleCompare, clearCompare }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare debe usarse dentro de CompareProvider");
  }
  return context;
}
