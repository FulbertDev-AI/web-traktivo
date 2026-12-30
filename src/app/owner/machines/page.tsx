"use client";

import { Plus } from "lucide-react";
import AlertBanner from "@/components/AlertBanner";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { formatFCFA, getEntityId } from "@/lib/format";
import useApiList from "@/lib/useApiList";
import Pagination from "@/components/Pagination";
import OwnerGuard from "@/components/OwnerGuard";
import Link from "next/link";

export default function MachinesPage() {
  return (
    <OwnerGuard>
      <div className="space-y-6">
        <PageHeader title="Mes machines" description="Gérez vos équipements et leur disponibilité." />
        <div className="flex justify-between items-end">
          <div />
          <Link
            href="/owner/machines/new"
            className="inline-flex items-center gap-2 rounded-lg bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
          >
            <Plus size={14} /> Ajouter une machine
          </Link>
        </div>
        <MachinesList />
      </div>
    </OwnerGuard>
  );
}

function MachinesList() {
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<MachineType>("/api/machines/my-machines", ["machines", "data", "results"]);

  const columns: DataTableColumn<MachineType>[] = [
    {
      key: "name",
      label: "Machine",
      render: (machine) => (
        <div>
          <p className="font-medium text-neutral-950">{machine.name}</p>
          <p className="mt-0.5 text-xs text-neutral-500">{machine.category}</p>
        </div>
      ),
    },
    {
      key: "category",
      label: "Catégorie",
      render: (machine) => <span className="text-xs capitalize">{machine.category}</span>,
    },
    {
      key: "dailyRate",
      label: "Tarif journalier",
      render: (machine) => <span className="font-medium">{formatFCFA(machine.dailyRate)}</span>,
    },
    {
      key: "location",
      label: "Localisation",
      render: (machine) => `${machine.locality}, ${machine.region}`,
    },
    {
      key: "status",
      label: "Statut",
      render: (machine) => <StatusBadge status={machine.status} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (machine) => (
        <div className="flex items-center gap-2">
          <Link
            href={`/owner/machines/${machine._id}`}
            className="text-sm font-medium text-neutral-950 hover:text-neutral-950/80"
          >
            Détails
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {loading ? (
        <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des machines…</p>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={items}
            rowKey={(machine) => getEntityId(machine)}
            emptyMessage="Aucune machine à afficher."
          />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>
      )}
    </div>
  );
}

interface MachineType {
  _id: string;
  id?: string;
  name: string;
  category: string;
  brand?: string;
  model?: string;
  dailyRate: number;
  currency: string;
  region: string;
  locality: string;
  status: string;
  photos?: string[];
  ownerId?: string;
}
