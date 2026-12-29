"use client";

import { useState } from "react";
import AlertBanner from "@/components/AlertBanner";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-data";
import { formatDate, formatFCFA, getEntityId } from "@/lib/format";
import useApiList from "@/lib/useApiList";
import Pagination from "@/components/Pagination";
import type { Request } from "@/types";

const listKeys = ["requests", "data", "results"];

export default function RequestsPage() {
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<Request>("/api/admin/requests", listKeys);
  const [actionId, setActionId] = useState("");

  async function respondToQuote(quote: { _id?: string; id?: string; status: string }, action: "accept" | "reject") {
    const quoteId = getEntityId(quote);
    if (!quoteId) {
      setErrorMessage("Identifiant de devis manquant.");
      return;
    }

    const actionLabel = action === "accept" ? "accepter" : "refuser";
    if (!window.confirm(`Confirmer que vous souhaitez ${actionLabel} ce devis ?`)) return;

    setErrorMessage("");
    try {
      await api.patch(`/api/quotes/${encodeURIComponent(quoteId)}/${action}`);
      await refresh();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  const columns: DataTableColumn<Request>[] = [
    { key: "request", label: "Demande", render: (request) => (
      <div>
        <p className="font-medium text-neutral-950">{request.title || request.machineType || "Demande de machine"}</p>
        <p className="mt-0.5 max-w-sm truncate text-xs text-neutral-500">{request.description || "—"}</p>
      </div>
    ) },
    { key: "requester", label: "Demandeur", render: (request) => request.farmerName || "—" },
    { key: "location", label: "Localisation", render: (request) => request.location || "—" },
    { key: "status", label: "Statut", render: (request) => <StatusBadge status={request.status} /> },
    { key: "quotes", label: "Devis", render: (request) => request.quotes?.length ? (
      <div className="space-y-2">
        {request.quotes.map((quote, index) => {
          const quoteId = getEntityId(quote);
          const isPending = ["PENDING", "SENT"].includes(quote.status.toUpperCase());
          const quoteAmount = quote.totalAmount ?? quote.amount;
          return (
            <div key={quoteId || `${request._id}-quote-${index}`} className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{quoteAmount ? formatFCFA(quoteAmount) : "Montant —"}</span>
              <StatusBadge status={quote.status} />
              {isPending && (
                <>
                  <button type="button" onClick={() => void respondToQuote(quote, "accept")} className="rounded border border-neutral-200 px-2 py-1 text-xs hover:bg-neutral-50">Accepter</button>
                  <button type="button" onClick={() => void respondToQuote(quote, "reject")} className="rounded border border-neutral-200 px-2 py-1 text-xs hover:bg-neutral-50">Refuser</button>
                </>
              )}
            </div>
          );
        })}
      </div>
    ) : <span className="text-xs text-neutral-400">Aucun devis</span> },
    { key: "date", label: "Date", render: (request) => formatDate(request.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Demandes des agriculteurs" description="Consultez les demandes et les devis associés." />
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {loading ? <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des demandes…</p>
        : <>
          <DataTable columns={columns} rows={items} rowKey={(request) => getEntityId(request)} emptyMessage="Aucune demande à afficher." />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>}
    </div>
  );
}
