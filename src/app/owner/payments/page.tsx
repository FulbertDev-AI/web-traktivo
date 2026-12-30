"use client";

import AlertBanner from "@/components/AlertBanner";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-data";
import { formatDate, formatFCFA, getEntityId } from "@/lib/format";
import useApiList from "@/lib/useApiList";
import Pagination from "@/components/Pagination";
import OwnerGuard from "@/components/OwnerGuard";

export default function PaymentsPage() {
  return (
    <OwnerGuard>
      <div className="space-y-6">
        <PageHeader title="Paiements" description="Consultez les paiements déclarés pour vos commandes." />
        <OwnerPaymentsTable />
      </div>
    </OwnerGuard>
  );
}

function OwnerPaymentsTable() {
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<PaymentType>("/api/admin/payments", ["payments", "data", "results"]);

  const columns: DataTableColumn<PaymentType>[] = [
    {
      key: "order",
      label: "Commande",
      render: (payment) => <span className="font-medium text-neutral-950">{payment.orderReference}</span>,
    },
    {
      key: "amount",
      label: "Montant",
      render: (payment) => <span className="font-medium">{formatFCFA(payment.amount)}</span>,
    },
    {
      key: "mode",
      label: "Mode",
      render: (payment) => <span className="text-sm capitalize">{payment.mode === "CASH" ? "Espèces" : "Mobile money"}</span>,
    },
    {
      key: "status",
      label: "Statut",
      render: (payment) => <StatusBadge status={payment.status} />,
    },
    {
      key: "date",
      label: "Déclaré le",
      render: (payment) => formatDate(payment.declaredAt || payment.createdAt),
    },
  ];

  return (
    <div className="space-y-4">
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {loading ? (
        <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des paiements…</p>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={items}
            rowKey={(payment) => getEntityId(payment)}
            emptyMessage="Aucun paiement déclaré."
          />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>
      )}
    </div>
  );
}

interface PaymentType {
  _id: string;
  id?: string;
  orderReference: string;
  amount: number;
  currency: string;
  mode: string;
  status: string;
  declaredAt?: string;
  createdAt?: string;
}
