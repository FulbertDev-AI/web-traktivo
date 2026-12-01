"use client";

import { useState } from "react";
import { Check, CircleAlert } from "lucide-react";
import AlertBanner from "@/components/AlertBanner";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-data";
import { formatDate, formatFCFA, getEntityId } from "@/lib/format";
import useApiList from "@/lib/useApiList";
import Pagination from "@/components/Pagination";
import type { Payment, PaymentStatus } from "@/types";

export default function PaymentsPage() {
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<Payment>("/api/admin/payments", ["payments", "data", "results"]);
  const [successMessage, setSuccessMessage] = useState("");
  const [actionId, setActionId] = useState("");

  async function updateStatus(payment: Payment, status: Extract<PaymentStatus, "VERIFIED" | "CONTESTED">) {
    const id = getEntityId(payment);
    if (!id) {
      setErrorMessage("Identifiant de paiement manquant.");
      return;
    }

    const action = status === "VERIFIED" ? "valider" : "contester";
    if (!window.confirm(`Confirmer l’action « ${action} » sur ce paiement ?`)) return;

    setActionId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await api.patch(`/api/admin/payments/${encodeURIComponent(id)}/status`, { status });
      setSuccessMessage("Le statut du paiement a été mis à jour.");
      await refresh();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setActionId("");
    }
  }

  const columns: DataTableColumn<Payment>[] = [
    { key: "order", label: "Commande", render: (payment) => payment.orderReference || "—" },
    { key: "amount", label: "Montant", render: (payment) => formatFCFA(payment.amount) },
    { key: "mode", label: "Mode", render: (payment) => payment.mode === "CASH" ? "Espèces" : "Mobile money" },
    { key: "reference", label: "Référence", render: (payment) => payment.reference || "—" },
    { key: "declaredBy", label: "Déclaré par", render: (payment) => payment.declaredByName || "—" },
    { key: "date", label: "Déclaré le", render: (payment) => formatDate(payment.declaredAt || payment.createdAt) },
    { key: "status", label: "Statut", render: (payment) => <StatusBadge status={payment.status} /> },
    { key: "action", label: "Vérification", render: (payment) => {
      const id = getEntityId(payment);
      if (payment.status !== "DECLARED") return <span className="text-xs text-neutral-400">Traité</span>;
      return (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={actionId === id} onClick={() => void updateStatus(payment, "VERIFIED")} className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50">
            <Check size={14} /> Valider
          </button>
          <button type="button" disabled={actionId === id} onClick={() => void updateStatus(payment, "CONTESTED")} className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50">
            <CircleAlert size={14} /> Contester
          </button>
        </div>
      );
    } },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Paiements déclarés" description="Vérifiez les paiements hors ligne déclarés pour les commandes." />
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {successMessage && <AlertBanner message={successMessage} type="success" onDismiss={() => setSuccessMessage("")} />}
      {loading ? <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des paiements…</p>
        : <>
          <DataTable columns={columns} rows={items} rowKey={(payment) => getEntityId(payment)} emptyMessage="Aucun paiement déclaré." />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>}
    </div>
  );
}
