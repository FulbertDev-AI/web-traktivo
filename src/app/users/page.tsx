"use client";

import { useMemo, useState } from "react";
import { Check, Search, ShieldCheck, UserRoundX } from "lucide-react";
import AlertBanner from "@/components/AlertBanner";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import useApiList from "@/lib/useApiList";
import Pagination from "@/components/Pagination";
import api from "@/lib/api";
import { formatDate, getEntityId, getEntityName } from "@/lib/format";
import { formatLabel } from "@/lib/labels";
import { getApiErrorMessage } from "@/lib/api-data";
import type { User } from "@/types";

export default function UsersPage() {
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<User>("/api/admin/users", ["users", "data", "results"]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [successMessage, setSuccessMessage] = useState("");
  const [actionId, setActionId] = useState("");

  const filteredUsers = useMemo(() => items.filter((user) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query
      || `${getEntityName(user)} ${user.email ?? ""} ${user.phone ?? ""}`.toLowerCase().includes(query);
    const matchesFilter = filter === "ALL"
      || (filter === "UNVERIFIED" ? !user.isVerified : user.status === filter);
    return matchesSearch && matchesFilter;
  }), [filter, items, search]);

  async function updateUser(user: User, action: "verify" | "status") {
    const id = getEntityId(user);
    if (!id) {
      setErrorMessage("Identifiant utilisateur manquant.");
      return;
    }

    const suspended = user.status !== "SUSPENDED";
    const message = action === "verify"
      ? `Vérifier le compte de ${getEntityName(user)} ?`
      : `${suspended ? "Suspendre" : "Réactiver"} le compte de ${getEntityName(user)} ?`;
    if (!window.confirm(message)) return;

    setActionId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      if (action === "verify") {
        await api.patch(`/api/admin/users/${encodeURIComponent(id)}/verify`);
      } else {
        await api.patch(`/api/admin/users/${encodeURIComponent(id)}/status`, {
          status: suspended ? "SUSPENDED" : "ACTIVE",
        });
      }
      setSuccessMessage("Le compte utilisateur a été mis à jour.");
      await refresh();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setActionId("");
    }
  }

  const columns: DataTableColumn<User>[] = [
    { key: "name", label: "Utilisateur", render: (user) => (
      <div>
        <p className="font-medium text-neutral-950">{getEntityName(user)}</p>
        <p className="mt-0.5 text-xs text-neutral-500">{user.email ?? user.phone ?? "—"}</p>
      </div>
    ) },
    { key: "phone", label: "Téléphone", render: (user) => user.phone || "—" },
    { key: "role", label: "Rôle", render: (user) => {
      const roles = user.roles?.length ? user.roles : (user.role ? [user.role] : []);
      return roles.length ? roles.map((role) => formatLabel(role)).join(", ") : "—";
    } },
    { key: "status", label: "Statut", render: (user) => <StatusBadge status={user.status} /> },
    { key: "verified", label: "Vérification", render: (user) => (
      <StatusBadge status={user.isVerified ? "VERIFIED" : "PENDING"} />
    ) },
    { key: "created", label: "Inscription", render: (user) => formatDate(user.createdAt) },
    { key: "actions", label: "Actions", render: (user) => {
      const id = getEntityId(user);
      const suspended = user.status === "SUSPENDED";
      return (
        <div className="flex items-center gap-2">
          {!user.isVerified && (
            <button type="button" disabled={actionId === id} onClick={() => void updateUser(user, "verify")} aria-label="Vérifier" title="Vérifier" className="rounded-md border border-neutral-200 px-2.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50">
              <ShieldCheck size={14} /> Vérifier
            </button>
          )}
          <button type="button" disabled={actionId === id} onClick={() => void updateUser(user, "status")} aria-label={suspended ? "Réactiver" : "Suspendre"} title={suspended ? "Réactiver" : "Suspendre"} className="rounded-md border border-neutral-200 px-2.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50">
            {suspended ? <Check size={14} /> : <UserRoundX size={14} />}{suspended ? " Réactiver" : " Suspendre"}
          </button>
        </div>
      );
    } },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Utilisateurs" description="Consultez et modérez les comptes de la plateforme." />
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {successMessage && <AlertBanner message={successMessage} type="success" onDismiss={() => setSuccessMessage("")} />}
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search aria-hidden="true" size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un utilisateur…" className="w-full rounded-lg border border-neutral-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-neutral-950" />
        </label>
        <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filtrer les utilisateurs" className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-700">
          <option value="ALL">Tous les statuts</option>
          <option value="ACTIVE">Actifs</option>
          <option value="SUSPENDED">Suspendus</option>
          <option value="UNVERIFIED">À vérifier</option>
        </select>
      </div>
      {loading ? <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des utilisateurs…</p>
        : <>
          <DataTable columns={columns} rows={filteredUsers} rowKey={(user) => getEntityId(user)} emptyMessage="Aucun utilisateur ne correspond à ces critères." />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>}
    </div>
  );
}
