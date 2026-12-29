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
import type { Order, PaymentMode } from "@/types";

const listKeys = ["orders", "data", "results"];

export default function OrdersPage() {
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<Order>("/api/admin/orders", listKeys);
  const [successMessage, setSuccessMessage] = useState("");
  const [actionId, setActionId] = useState("");

  async function declarePayment(order: Order, mode: PaymentMode) {
    const id = getEntityId(order);
    if (!id) {
      setErrorMessage("Identifiant de commande manquant.");
      return;
    }
    const modeLabel = mode === "CASH" ? "espèces" : "mobile money";
    const reference = window.prompt(`Référence de transaction / reçu (paiement ${modeLabel}) :`);
    if (!reference) return;
    if (!window.confirm(`Confirmer la déclaration d’un paiement par ${modeLabel} pour cette commande ?`)) return;

    setActionId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await api.post(`/api/orders/${encodeURIComponent(id)}/declare-payment`, { mode, reference });
      setSuccessMessage(`Le paiement a été déclaré (${modeLabel}). Aucun paiement en ligne n’a été effectué.`);
      await refresh();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setActionId("");
    }
  }

  async function completeOrder(order: Order) {
    const id = getEntityId(order);
    if (!id) {
      setErrorMessage("Identifiant de commande manquant.");
      return;
    }
    if (!window.confirm("Confirmer que cette location est terminée ? Les avis seront alors ouverts aux deux parties.")) return;

    setActionId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await api.patch(`/api/orders/${encodeURIComponent(id)}/complete`, {});
      setSuccessMessage("La location a été marquée comme terminée. Les avis sont maintenant ouverts.");
      await refresh();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setActionId("");
    }
  }

  const columns: DataTableColumn<Order>[] = [
    { key: "order", label: "Commande", render: (order) => <span className="font-medium text-neutral-950">{order.reference || `#${getEntityId(order).slice(-8)}` || "—"}</span> },
    { key: "machine", label: "Machine", render: (order) => order.machineName || "—" },
    { key: "parties", label: "Parties", render: (order) => (
      <div><p>{order.farmerName || "Agriculteur —"}</p><p className="mt-0.5 text-xs text-neutral-500">{order.ownerName || "Propriétaire —"}</p></div>
    ) },
    { key: "amount", label: "Montant", render: (order) => formatFCFA(order.totalAmount ?? order.amount) },
    { key: "status", label: "Commande", render: (order) => <StatusBadge status={order.status} /> },
    { key: "payment", label: "Paiement", render: (order) => <StatusBadge status={order.paymentStatus} /> },
    { key: "date", label: "Date", render: (order) => formatDate(order.createdAt) },
    { key: "action", label: "Actions", render: (order) => {
      const id = getEntityId(order);
      const status = order.status?.toUpperCase();
      const paymentStatus = order.paymentStatus?.toUpperCase();
      const hasPayment = Boolean(paymentStatus);
      const canComplete = ["CONFIRMED", "IN_PROGRESS"].includes(status);
      return (
        <div className="flex flex-wrap gap-2">
          {hasPayment ? <StatusBadge status={paymentStatus} /> : (
            <>
              <button type="button" disabled={actionId === id} onClick={() => void declarePayment(order, "CASH")} className="rounded-md border border-neutral-200 px-2.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50">Espèces</button>
              <button type="button" disabled={actionId === id} onClick={() => void declarePayment(order, "MOBILE_MONEY")} className="rounded-md border border-neutral-200 px-2.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50">Mobile money</button>
            </>
          )}
          {canComplete && (
            <button type="button" disabled={actionId === id} onClick={() => void completeOrder(order)} className="rounded-md bg-neutral-950 px-2.5 py-2 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-60">
              Location terminée
            </button>
          )}
        </div>
      );
    } },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Commandes" description="Consultez les réservations et enregistrez les paiements déclaratifs." />
      <p className="rounded-lg border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-600">
        Les boutons enregistrent une déclaration de paiement hors ligne. Aucun paiement en ligne n’est proposé.
      </p>
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {successMessage && <AlertBanner message={successMessage} type="success" onDismiss={() => setSuccessMessage("")} />}
      {loading ? <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des commandes…</p>
        : <>
          <DataTable columns={columns} rows={items} rowKey={(order) => getEntityId(order)} emptyMessage="Aucune commande à afficher." />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>}
    </div>
  );
}
