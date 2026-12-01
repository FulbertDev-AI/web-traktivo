"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import AlertBanner from "@/components/AlertBanner";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-data";
import { formatDate, getEntityId, getEntityName } from "@/lib/format";
import useApiList from "@/lib/useApiList";
import Pagination from "@/components/Pagination";
import type { Quote, Request } from "@/types";

const quoteSchema = z.object({
  amount: z.coerce.number().positive("Le montant doit être supérieur à zéro."),
});

type QuoteFormValues = z.infer<typeof quoteSchema>;

const listKeys = ["requests", "data", "results"];

export default function RequestsPage() {
  const [requestType, setRequestType] = useState<"farmer" | "owner">("farmer");
  const endpoint = "/api/admin/requests";
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<Request>(endpoint, listKeys);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuoteFormValues>({ resolver: zodResolver(quoteSchema) });

  function openQuoteForm(request: Request) {
    setSelectedRequest(request);
    setErrorMessage("");
    reset();
  }

  async function submitQuote(values: QuoteFormValues) {
    if (!selectedRequest) return;
    const requestId = getEntityId(selectedRequest);
    if (!requestId) {
      setErrorMessage("Identifiant de demande manquant.");
      return;
    }

    try {
      await api.post("/api/quotes", { requestId, amount: values.amount });
      setSuccessMessage("Le devis a été envoyé.");
      setSelectedRequest(null);
      await refresh();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  async function respondToQuote(quote: Quote, action: "accept" | "reject") {
    const quoteId = getEntityId(quote);
    if (!quoteId) {
      setErrorMessage("Identifiant de devis manquant.");
      return;
    }

    const actionLabel = action === "accept" ? "accepter" : "refuser";
    if (!window.confirm(`Confirmer que vous souhaitez ${actionLabel} ce devis ?`)) return;

    setErrorMessage("");
    setSuccessMessage("");
    try {
      await api.patch(`/api/quotes/${encodeURIComponent(quoteId)}/${action}`);
      setSuccessMessage(`Le devis a été ${action === "accept" ? "accepté" : "refusé"}.`);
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
    { key: "requester", label: "Demandeur", render: (request) => request.farmer ? getEntityName(request.farmer) : request.farmerName || "—" },
    { key: "location", label: "Localisation", render: (request) => request.location || "—" },
    { key: "status", label: "Statut", render: (request) => <StatusBadge status={request.status} /> },
    { key: "quotes", label: "Devis", render: (request) => request.quotes?.length ? (
      <div className="space-y-2">
        {request.quotes.map((quote, index) => {
          const quoteId = getEntityId(quote);
          const isPending = quote.status.toUpperCase() === "PENDING";
          return (
            <div key={quoteId || `${request._id}-quote-${index}`} className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{quote.amount ? `${new Intl.NumberFormat("fr-FR").format(quote.amount)} FCFA` : "Montant —"}</span>
              <StatusBadge status={quote.status} />
              {requestType === "farmer" && isPending && (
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
    { key: "action", label: "Action", render: (request) => requestType === "owner" ? (
      <button type="button" onClick={() => openQuoteForm(request)} className="rounded-md bg-neutral-950 px-3 py-2 text-xs font-medium text-white hover:bg-neutral-800">
        Proposer un devis
      </button>
    ) : <span className="text-xs text-neutral-400">—</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Demandes et devis" description="Consultez les demandes et préparez les propositions de location." />
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {successMessage && <AlertBanner message={successMessage} type="success" onDismiss={() => setSuccessMessage("")} />}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setRequestType("farmer")} className={`rounded-lg px-4 py-2 text-sm font-medium ${requestType === "farmer" ? "bg-neutral-950 text-white" : "border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50"}`}>
          Demandes des agriculteurs
        </button>
        <button type="button" onClick={() => setRequestType("owner")} className={`rounded-lg px-4 py-2 text-sm font-medium ${requestType === "owner" ? "bg-neutral-950 text-white" : "border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50"}`}>
          Demandes disponibles
        </button>
      </div>
      {loading ? <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des demandes…</p>
        : <>
          <DataTable columns={columns} rows={items} rowKey={(request) => getEntityId(request)} emptyMessage="Aucune demande à afficher." />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>}
      {selectedRequest && (
        <Modal title="Proposer un devis" onClose={() => setSelectedRequest(null)}>
          <p className="mb-5 text-sm text-neutral-600">{selectedRequest.title || selectedRequest.machineType || "Demande de machine"}</p>
          <form onSubmit={handleSubmit(submitQuote)} className="space-y-4">
            <div>
              <label htmlFor="amount" className="mb-1.5 block text-sm font-medium text-neutral-700">Montant proposé (FCFA)</label>
              <input id="amount" type="number" min="1" step="1" {...register("amount")} className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950" aria-invalid={Boolean(errors.amount)} />
              {errors.amount && <p className="mt-1 text-sm text-red-700">{errors.amount.message}</p>}
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setSelectedRequest(null)} className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700">Annuler</button>
              <button type="submit" disabled={isSubmitting} className="rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800">{isSubmitting ? "Envoi…" : "Envoyer le devis"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
