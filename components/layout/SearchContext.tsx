"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { LocationId } from "@/lib/studios";

export type LocationFilter = "all" | LocationId;

export type Search = {
  location: LocationFilter;
  checkIn: string | null;
  checkOut: string | null;
  guests: number;
};

type Ctx = {
  search: Search;
  setSearch: (patch: Partial<Search>) => void;
  /** true once the guest has run "Check Availability" with dates */
  searched: boolean;
  markSearched: () => void;
};

const KEY = "uns:search";
const DEFAULT: Search = { location: "all", checkIn: null, checkOut: null, guests: 2 };
const SearchContext = createContext<Ctx | null>(null);

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [search, setState] = useState<Search>(DEFAULT);
  const [searched, setSearched] = useState(false);

  // Restore the guest's last search for this tab.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Search & { searched?: boolean };
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrating from browser-only storage
        setState({ ...DEFAULT, ...saved });
        setSearched(Boolean(saved.searched));
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ ...search, searched }));
    } catch {}
  }, [search, searched]);

  const setSearch = useCallback((patch: Partial<Search>) => setState((s) => ({ ...s, ...patch })), []);
  const markSearched = useCallback(() => setSearched(true), []);

  const value = useMemo(() => ({ search, setSearch, searched, markSearched }), [search, setSearch, searched, markSearched]);
  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}

export function useSearch() {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error("useSearch must be used inside SearchProvider");
  return ctx;
}
