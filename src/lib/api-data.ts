import type { ApiErrorResponse } from "@/types";

export function getApiErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = error.response;
    if (typeof response === "object" && response !== null && "data" in response) {
      const data = response.data;
      if (typeof data === "object" && data !== null) {
        const apiError = data as ApiErrorResponse;
        if (apiError.message || apiError.error) return apiError.message || apiError.error || "";
      }
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Une erreur est survenue. Veuillez réessayer.";
}

export function extractList<T>(data: unknown, keys: string[]): T[] {
  if (Array.isArray(data)) {
    return data as T[];
  }

  if (typeof data !== "object" || data === null) return [];

  for (const key of keys) {
    const value = key in data ? data[key as keyof typeof data] : undefined;
    if (Array.isArray(value)) {
      return value as T[];
    }
  }

  return [];
}
