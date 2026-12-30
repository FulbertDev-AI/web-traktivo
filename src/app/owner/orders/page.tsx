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

export default function OrdersPage() {
  return (
    <OwnerGuard>
      <div className="space-y-6">
        <PageHeader title="Mes commandes" description="Consultez les réservations de vos machines." />
        <OwnerOrdersTable />
      </div>
    </OwnerGuard>
  );
}

function OwnerOrdersTable() {
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<OrderType>("/api/orders/my-orders", ["orders", "data", "results"]);

  const columns: DataTableColumn<OrderType>[] = [
    {
      key: "reference",
      label: "Commande",
      render: (order) => <span className="font-medium text-neutral-950">{order.reference}</span>,
    },
    {
      key: "machine",
      label: "Machine",
      render: (order) => order.machineName || "—",
    },
    {
      key: "parties",
      label: "Parties",
      render: (order) => (
        <div>
          <p className="font-medium text-neutral-950">{order.farmerName || "Agriculteur —"}</p>
          <p className="mt-0.5 text-xs text-neutral-500">{order.ownerName || "Propriétaire —"}</p>
        </div>
      ),
    },
    {
      key: "amount",
      label: "Montant",
      render: (order) => <span className="font-medium">{formatFCFA(order.totalAmount ?? order.amount)}</span>,
    },
    {
      key: "status",
      label: "Statut",
      render: (order) => <StatusBadge status={order.status} />,
    },
    {
      key: "paymentStatus",
      label: "Paiement",
      render: (order) => <StatusBadge status={order.paymentStatus} />,
    },
    {
      key: "date",
      label: "Date",
      render: (order) => formatDate(order.createdAt),
    },
  ];

  return (
    <div className="space-y-4">
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {loading ? (
        <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des commandes…</p>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={items}
            rowKey={(order) => getEntityId(order)}
            emptyMessage="Aucune commande à afficher."
          />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>
      )}
    </div>
  );
}

interface OrderType {
  _id: string;
  id?: string;
  reference: string;
  status: string;
  paymentStatus?: string;
  paymentMode?: string;
  amount?: number;
  totalAmount?: number;
  farmerName?: string;
  ownerName?: string;
  machineName?: string;
  createdAt: string;
}
