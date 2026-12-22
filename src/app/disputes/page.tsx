"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import AlertBanner from "@/components/AlertBanner";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-data";
import { formatDate, getEntityId, getReferenceLabel } from "@/lib/format";
import useApiList from "@/lib/useApiList";
import Pagination from "@/components/Pagination";
import type { Dispute } from "@/types";

const listKeys = ["disputes", "data", "results"];

export default function DisputesPage() {
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<Dispute>("/api/admin/disputes", listKeys);
  const [successMessage, setSuccessMessage] = useState("");
  const [actionId, setActionId] = useState("");

  async function resolveDispute(dispute: Dispute) {
    const id = getEntityId(dispute);
    if (!id) {
      setErrorMessage("Identifiant de litige manquant.");
      return;
    }
    if (!window.confirm("Confirmer la clôture de ce litige ?")) return;

    setActionId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await api.patch(`/api/admin/disputes/${encodeURIComponent(id)}/status`, { status: "RESOLVED" });
      setSuccessMessage("Le litige a été mis à jour.");
      await refresh();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setActionId("");
    }
  }

  const columns: DataTableColumn<Dispute>[] = [
    { key: "dispute", label: "Litige", render: (dispute) => (
      <div>
        <p className="font-medium text-neutral-950">{dispute.title || dispute.subject || `Litige ${getEntityId(dispute).slice(-8)}`}</p>
        <p className="mt-0.5 max-w-sm truncate text-xs text-neutral-500">{dispute.description || "—"}</p>
      </div>
    ) },
    { key: "order", label: "Commande", render: (dispute) => (
      dispute.orderReference
      || getReferenceLabel(dispute.orderId)
    ) },
    { key: "parties", label: "Parties", render: (dispute) => (
      <div><p>{dispute.farmerName || "Agriculteur —"}</p><p className="mt-0.5 text-xs text-neutral-500">{dispute.ownerName || "Propriétaire —"}</p></div>
    ) },
    { key: "status", label: "Statut", render: (dispute) => <StatusBadge status={dispute.status} /> },
    { key: "date", label: "Ouvert le", render: (dispute) => formatDate(dispute.createdAt) },
    { key: "action", label: "Action", render: (dispute) => {
      const id = getEntityId(dispute);
      const isClosed = ["RESOLVED", "CLOSED"].includes(dispute.status.toUpperCase());
      return isClosed ? <span className="text-xs text-neutral-400">Clos</span> : (
        <button type="button" disabled={actionId === id} onClick={() => void resolveDispute(dispute)} className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 px-2.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50">
          <Check size={14} /> Clôturer
        </button>
      );
    } },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Litiges" description="Examinez les signalements et suivez leur résolution." />
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {successMessage && <AlertBanner message={successMessage} type="success" onDismiss={() => setSuccessMessage("")} />}
      {loading ? <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des litiges…</p>
        : <>
          <DataTable columns={columns} rows={items} rowKey={(dispute) => getEntityId(dispute)} emptyMessage="Aucun litige à afficher." />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>}
    </div>
  );
}
