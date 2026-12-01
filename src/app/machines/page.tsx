"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Check, Search, X } from "lucide-react";
import AlertBanner from "@/components/AlertBanner";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-data";
import { formatDate, formatFCFA, getEntityId, getEntityName, getImageUrl } from "@/lib/format";
import useApiList from "@/lib/useApiList";
import Pagination from "@/components/Pagination";
import type { Machine } from "@/types";

export default function MachinesPage() {
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<Machine>("/api/admin/machines", ["machines", "data", "results"]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [successMessage, setSuccessMessage] = useState("");
  const [actionId, setActionId] = useState("");

  const filteredMachines = useMemo(() => items.filter((machine) => {
    const query = search.trim().toLowerCase();
    const ownerName = machine.owner ? getEntityName(machine.owner) : machine.ownerName ?? "";
    return (!query || `${machine.name} ${machine.type ?? ""} ${ownerName} ${machine.location ?? ""}`.toLowerCase().includes(query))
      && (statusFilter === "ALL" || machine.status === statusFilter);
  }), [items, search, statusFilter]);

  async function changeStatus(machine: Machine) {
    const id = getEntityId(machine);
    const nextStatus = machine.status === "PUBLISHED" ? "SUSPENDED" : "PUBLISHED";
    if (!id) {
      setErrorMessage("Identifiant machine manquant.");
      return;
    }
    if (!window.confirm(`${nextStatus === "SUSPENDED" ? "Suspendre" : "Publier"} la machine « ${machine.name} » ?`)) return;

    setActionId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await api.patch(`/api/admin/machines/${encodeURIComponent(id)}/status`, { status: nextStatus });
      setSuccessMessage("Le statut de la machine a été mis à jour.");
      await refresh();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setActionId("");
    }
  }

  const columns: DataTableColumn<Machine>[] = [
    { key: "machine", label: "Machine", render: (machine) => {
      const photo = getImageUrl(machine.photos?.[0]);
      return (
        <div className="flex items-center gap-3">
          {photo ? <Image src={photo} alt="" width={48} height={48} unoptimized className="h-12 w-12 rounded-lg border border-neutral-200 object-cover" /> : <div aria-hidden="true" className="h-12 w-12 rounded-lg border border-neutral-200 bg-neutral-50" />}
          <div><p className="font-medium text-neutral-950">{machine.name}</p><p className="mt-0.5 text-xs text-neutral-500">{machine.type || "Type non précisé"}</p></div>
        </div>
      );
    } },
    { key: "owner", label: "Propriétaire", render: (machine) => machine.owner ? getEntityName(machine.owner) : machine.ownerName || "—" },
    { key: "location", label: "Localisation", render: (machine) => machine.location || "—" },
    { key: "rate", label: "Tarif journalier", render: (machine) => formatFCFA(machine.dailyRate) },
    { key: "status", label: "Statut", render: (machine) => <StatusBadge status={machine.status} /> },
    { key: "created", label: "Ajoutée le", render: (machine) => formatDate(machine.createdAt) },
    { key: "actions", label: "Modération", render: (machine) => {
      const id = getEntityId(machine);
      const isPublished = machine.status === "PUBLISHED";
      return (
        <button type="button" disabled={actionId === id} onClick={() => void changeStatus(machine)} className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 px-2.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50">
          {isPublished ? <X size={14} /> : <Check size={14} />}
          {isPublished ? "Suspendre" : "Publier"}
        </button>
      );
    } },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Machines" description="Vérifiez les annonces et modérez leur visibilité." />
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {successMessage && <AlertBanner message={successMessage} type="success" onDismiss={() => setSuccessMessage("")} />}
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search aria-hidden="true" size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher une machine…" className="w-full rounded-lg border border-neutral-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-neutral-950" />
        </label>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filtrer les machines" className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-700">
          <option value="ALL">Tous les statuts</option><option value="PUBLISHED">Publiées</option><option value="SUSPENDED">Suspendues</option><option value="PENDING">En attente</option>
        </select>
      </div>
      {loading ? <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des machines…</p>
        : <>
          <DataTable columns={columns} rows={filteredMachines} rowKey={(machine) => getEntityId(machine)} emptyMessage="Aucune machine ne correspond à ces critères." />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>}
    </div>
  );
}
