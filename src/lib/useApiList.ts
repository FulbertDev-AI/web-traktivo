"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";
import { extractList, getApiErrorMessage } from "@/lib/api-data";

export default function useApiList<T>(endpoint: string, keys: string[]) {
  const keysKey = keys.join("\u0000");
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const refresh = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setErrorMessage("");

    try {
      const { data } = await api.get<unknown>(endpoint, { signal });
      if (!signal?.aborted) setItems(extractList<T>(data, keysKey.split("\u0000")));
    } catch (error: unknown) {
      if (!signal?.aborted) setErrorMessage(getApiErrorMessage(error));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [endpoint, keysKey]);

  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    return () => controller.abort();
  }, [refresh]);

  return { items, setItems, loading, errorMessage, setErrorMessage, refresh };
}
