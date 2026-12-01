"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
  page: number;
  pages: number;
  total: number;
  onPageChange: (page: number) => void;
};

export default function Pagination({ page, pages, total, onPageChange }: PaginationProps) {
  if (pages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between pt-2">
      <p className="text-xs text-neutral-500">
        {total} {total > 1 ? "résultats" : "résultat"} · page {page} / {pages}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Page précédente"
          className="rounded-md border border-neutral-200 p-2 text-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 hover:bg-neutral-50"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Page suivante"
          className="rounded-md border border-neutral-200 p-2 text-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 hover:bg-neutral-50"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
