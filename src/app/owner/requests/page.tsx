"use client";

import Link from "next/link";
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

export default function RequestsPage() {
  return (
    <OwnerGuard>
      <div className="space-y-6">
        <PageHeader title="Demandes reçues" description="Consultez les demandes de location à traiter." />
        <OwnerRequestsTable />
      </div>
    </OwnerGuard>
  );
}

function OwnerRequestsTable() {
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<RequestType>("/api/requests/available-for-owner", ["requests", "data", "results"]);

  const columns: DataTableColumn<RequestType>[] = [
    {
      key: "machineType",
      label: "Type de travaux",
      render: (request) => (
        <div>
          <p className="font-medium text-neutral-950">{request.workType}</p>
          <p className="mt-0.5 text-xs text-neutral-500">{request.fieldLocation?.locality}, {request.fieldLocation?.region}</p>
        </div>
      ),
    },
    {
      key: "farmer",
      label: "Demandeur",
      render: (request) => (
        <div>
          <p className="font-medium text-neutral-950">{request.farmerName || "—"}</p>
          <p className="mt-0.5 text-xs text-neutral-500">{request.fieldLocation?.locality}</p>
        </div>
      ),
    },
    {
      key: "period",
      label: "Période",
      render: (request) => (
        <div>
          <p className="font-medium text-neutral-950">{formatDate(request.startDate)} → {formatDate(request.endDate)}</p>
        </div>
      ),
    },
    {
      key: "status",
      label: "Statut",
      render: (request) => <StatusBadge status={request.status} />,
    },
    {
      key: "action",
      label: "Action",
      render: (request) => (
        <div className="flex items-center gap-2">
          <Link
            href={`/owner/requests/${getEntityId(request)}`}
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
        <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des demandes…</p>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={items}
            rowKey={(request) => getEntityId(request)}
            emptyMessage="Aucune demande disponible."
          />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>
      )}
    </div>
  );
}

interface RequestType {
  _id: string;
  id?: string;
  workType: string;
  fieldLocation: {
    region: string;
    locality: string;
  };
  farmerName?: string;
  startDate: string;
  endDate: string;
  status: string;
}
