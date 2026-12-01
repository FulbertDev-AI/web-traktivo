"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";
import { extractList, getApiErrorMessage } from "@/lib/api-data";

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
};

const DEFAULT_LIMIT = 20;

export default function useApiList<T>(endpoint: string, keys: string[], limit = DEFAULT_LIMIT) {
  const keysKey = keys.join("\u0000");
  const [items, setItems] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const refresh = useCallback(async (signal?: AbortSignal, targetPage = 1) => {
    setLoading(true);
    setErrorMessage("");

    try {
      const { data } = await api.get<unknown>(endpoint, {
        signal,
        params: { page: targetPage, limit },
      });
      if (signal?.aborted) return;

      // Réponse paginée { items, total, page, pages } ou tableau brut (rétrocompatibilité).
      if (typeof data === "object" && data !== null && "items" in data && Array.isArray((data as Paginated<T>).items)) {
        const payload = data as Paginated<T>;
        setItems(payload.items);
        setTotal(payload.total);
        setPage(payload.page);
        setPages(payload.pages);
      } else {
        setItems(extractList<T>(data, keysKey.split("\u0000")));
        setTotal(0);
        setPages(1);
        setPage(1);
      }
    } catch (error: unknown) {
      if (!signal?.aborted) setErrorMessage(getApiErrorMessage(error));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [endpoint, keysKey, limit]);

  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal, 1);
    return () => controller.abort();
  }, [refresh]);

  const goToPage = useCallback((targetPage: number) => {
    const controller = new AbortController();
    void refresh(controller.signal, targetPage);
  }, [refresh]);

  return { items, setItems, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh };
}
