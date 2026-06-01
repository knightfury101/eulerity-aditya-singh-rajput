import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  createContext,
  useContext,
} from "react";
import type { ReactNode } from "react";
import { createGlobalStyle } from "styled-components";
import type { Pet, SortOption } from "./types";

// --- Theme ---

export const theme = {
  colors: {
    bg: "#0f0e0d",
    surface: "#1a1916",
    border: "#2e2c29",
    borderLight: "#3d3a36",
    accent: "#e8a838",
    accentGlow: "rgba(232,168,56,0.15)",
    text: "#f0ebe3",
    textMuted: "#8a8278",
    textDim: "#5a5650",
    error: "#e85858",
  },
  fonts: {
    display: `'Playfair Display', Georgia, serif`,
    body: `'DM Sans', system-ui, sans-serif`,
    mono: `'DM Mono', monospace`,
  },
  radii: { sm: "6px", md: "12px", lg: "20px", pill: "999px" },
  shadows: {
    cardHover: "0 8px 40px rgba(0,0,0,0.6)",
    glow: "0 0 0 2px rgba(232,168,56,0.5)",
  },
  transitions: { fast: "150ms ease", base: "250ms ease" },
};

export type Theme = typeof theme;

declare module "styled-components" {
  export interface DefaultTheme extends Theme {}
}

export const GlobalStyle = createGlobalStyle`
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@400;500;600&family=DM+Mono&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: ${({ theme }) => theme.colors.bg};
    color: ${({ theme }) => theme.colors.text};
    font-family: ${({ theme }) => theme.fonts.body};
    font-size: 15px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }
  a { color: inherit; text-decoration: none; }
  button { font-family: inherit; cursor: pointer; border: none; background: none; }
  img { display: block; max-width: 100%; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #0f0e0d; }
  ::-webkit-scrollbar-thumb { background: #2e2c29; border-radius: 3px; }
`;

// --- Selection Context ---

interface SelectionCtx {
  selected: Set<string>;
  toggle: (url: string) => void;
  selectAll: (urls: string[]) => void;
  clearAll: () => void;
  isSelected: (url: string) => boolean;
  count: number;
}

const Ctx = createContext<SelectionCtx | null>(null);

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggle = useCallback((url: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(url) ? next.delete(url) : next.add(url);
      return next;
    });
  }, []);

  const selectAll = useCallback(
    (urls: string[]) => setSelected((p) => new Set([...p, ...urls])),
    [],
  );
  const clearAll = useCallback(() => setSelected(new Set()), []);
  const isSelected = useCallback(
    (url: string) => selected.has(url),
    [selected],
  );

  return (
    <Ctx.Provider
      value={{
        selected,
        toggle,
        selectAll,
        clearAll,
        isSelected,
        count: selected.size,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useSelection() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSelection must be inside SelectionProvider");
  return ctx;
}

// --- usePets ---

const API = "https://eulerity-hackathon.appspot.com/pets";
const PAGE_SIZE = 12;

export function usePets() {
  const [raw, setRaw] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearchState] = useState("");
  const [sort, setSortState] = useState<SortOption>("name-asc");
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(API)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: Pet[]) => {
        if (!cancelled) {
          setRaw(data);
          setLoading(false);
        }
      })
      .catch((e: Error) => {
        if (!cancelled) {
          setError(e.message);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [tick]);

  // Reset page whenever filter or sort changes
  const setSearch = useCallback((q: string) => {
    setSearchState(q);
    setPage(1);
  }, []);
  const setSort = useCallback((s: SortOption) => {
    setSortState(s);
    setPage(1);
  }, []);
  const refetch = useCallback(() => setTick((n) => n + 1), []);

  // Filter — short queries (< 3 chars) only match title to avoid
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter((p) => {
      const titleMatch = p.title.toLowerCase().startsWith(q);
      if (q.length < 3) return titleMatch;
      const descWords = p.description.toLowerCase().split(/\s+/);
      return titleMatch || descWords.some((w) => w.startsWith(q));
    });
  }, [raw, search]);

  // Sort
  const sorted = useMemo(() => {
    const c = [...filtered];
    switch (sort) {
      case "name-asc":
        return c.sort((a, b) => a.title.localeCompare(b.title));
      case "name-desc":
        return c.sort((a, b) => b.title.localeCompare(a.title));
      case "date-newest":
        return c.sort((a, b) => +new Date(b.created) - +new Date(a.created));
      case "date-oldest":
        return c.sort((a, b) => +new Date(a.created) - +new Date(b.created));
      default:
        return c;
    }
  }, [filtered, sort]);

  // Paginate
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pets = useMemo(
    () => sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [sorted, page],
  );

  return {
    pets,
    allSorted: sorted,
    loading,
    error,
    isEmpty: !loading && !error && raw.length === 0,
    totalCount: sorted.length,
    page,
    totalPages,
    search,
    sort,
    setSearch,
    setSort,
    goToPage: setPage,
    refetch,
  };
}

// --- useFileSize ---

const FALLBACK = 200 * 1024;
const fmt = (b: number) =>
  b < 1024
    ? `${b} B`
    : b < 1024 ** 2
      ? `${(b / 1024).toFixed(1)} KB`
      : `${(b / 1024 ** 2).toFixed(1)} MB`;

export function useFileSize(urls: string[]) {
  const [bytes, setBytes] = useState(0);
  useEffect(() => {
    if (!urls.length) {
      setBytes(0);
      return;
    }
    let cancelled = false;
    Promise.all(
      urls.map((url) =>
        fetch(url, { method: "HEAD" })
          .then(
            (r) => parseInt(r.headers.get("Content-Length") ?? "0") || FALLBACK,
          )
          .catch(() => FALLBACK),
      ),
    ).then((sizes) => {
      if (!cancelled) setBytes(sizes.reduce((a, b) => a + b, 0));
    });
    return () => {
      cancelled = true;
    };
  }, [urls.join(",")]);
  return fmt(bytes);
}
