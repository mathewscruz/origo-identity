import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

export type FilterDefaults = Record<string, string>;

/** Mantém filtros na URL sem apagar seleção, aba ou outros parâmetros da tela. */
export default function useFilterParams<T extends FilterDefaults>(defaults: T) {
  const [searchParams, setSearchParams] = useSearchParams();
  const values = Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => [key, searchParams.get(key) ?? fallback])) as T;

  const setFilter = useCallback((key: keyof T & string, value: string) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (!value || value === defaults[key]) next.delete(key); else next.set(key, value);
      if (key !== "page") next.delete("page");
      return next;
    }, { replace: true });
  }, [defaults, setSearchParams]);

  const setFilters = useCallback((updates: Partial<T>) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      Object.entries(updates).forEach(([key, raw]) => {
        const value = String(raw ?? "");
        if (!value || value === defaults[key]) next.delete(key); else next.set(key, value);
      });
      if (!("page" in updates)) next.delete("page");
      return next;
    }, { replace: true });
  }, [defaults, setSearchParams]);

  const clearFilters = useCallback(() => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      Object.keys(defaults).forEach((key) => next.delete(key));
      next.delete("page");
      return next;
    }, { replace: true });
  }, [defaults, setSearchParams]);

  return { values, setFilter, setFilters, clearFilters };
}
