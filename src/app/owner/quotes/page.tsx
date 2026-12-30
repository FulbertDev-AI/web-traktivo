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
import Link from "next/link";

export default function QuotesPage() {
  return (
    <OwnerGuard>
      <div className="space-y-6">
        <PageHeader title="Devis proposés" description="Consultez les devis envoyés aux agriculteurs." />
        <OwnerQuotesTable />
      </div>
    </OwnerGuard>
  );
}

function OwnerQuotesTable() {
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<QuoteType>("/api/quotes", ["quotes", "data", "results"]);

  const columns: DataTableColumn<QuoteType>[] = [
    {
      key: "request",
      label: "Demande",
      render: (quote) => (
        <div>
          <p className="font-medium text-neutral-950">Demande #{getEntityId(quote).slice(-8)}</p>
        </div>
      ),
    },
    {
      key: "amount",
      label: "Montant",
      render: (quote) => <span className="font-medium">{formatFCFA(quote.totalAmount)}</span>,
    },
    {
      key: "status",
      label: "Statut",
      render: (quote) => <StatusBadge status={quote.status} />,
    },
    {
      key: "date",
      label: "Créé le",
      render: (quote) => formatDate(quote.createdAt),
    },
    {
      key: "action",
      label: "Action",
      render: (quote) => (
        <div className="flex items-center gap-2">
          <Link
            href={`/owner/quotes/${getEntityId(quote)}`}
            className="text-sm font-medium text-neutral-950 hover:text-neutral-950/80"
          >
            Voir
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {loading ? (
        <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des devis…</p>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={items}
            rowKey={(quote) => getEntityId(quote)}
            emptyMessage="Aucun devis à afficher."
          />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>
      )}
    </div>
  );
}

interface QuoteType {
  _id: string;
  id?: string;
  requestId: string;
  machineId: string;
  ownerId: string;
  farmerId: string;
  days: number;
  basePricePerDay: number;
  baseTotal: number;
  transportFee: number;
  operatorFee: number;
  fuelFee: number;
  totalAmount: number;
  inclusions: {
    driver: boolean;
    fuel: boolean;
  };
  status: string;
  createdAt: string;
}
