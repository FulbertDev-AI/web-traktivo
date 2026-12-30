"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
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

export default function MachineDetailPage() {
  const { id } = useParams();
  const machineId = typeof id === "string" ? id : "";

  return (
    <OwnerGuard>
      <div className="space-y-6">
        <PageHeader title="Détails de la machine" description="Consultez les informations de votre équipement." />
        <MachineDetailCard machineId={machineId} />
      </div>
    </OwnerGuard>
  );
}

function MachineDetailCard({ machineId }: { machineId: string }) {
  const [machine, setMachine] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function fetchMachine() {
      try {
        const { data } = await api.get(`/api/machines/${machineId}`);
        if (active) setMachine(data);
      } catch (error) {
        if (active) setErrorMessage(getApiErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchMachine();
    return () => {
      active = false;
    };
  }, [machineId]);

  if (loading) {
    return <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement…</p>;
  }

  if (errorMessage) {
    return <AlertBanner message={errorMessage} type="error" />;
  }

  if (!machine) {
    return <p className="text-center text-neutral-500">Machine introuvable.</p>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-neutral-950 mb-4">Détails</h2>
        <dl className="divide-y divide-neutral-100">
          <div className="py-3">
            <dt className="text-xs font-medium text-neutral-500">Nom</dt>
            <dd className="text-sm text-neutral-950">{machine.name}</dd>
          </div>
          <div className="py-3">
            <dt className="text-xs font-medium text-neutral-500">Catégorie</dt>
            <dd className="text-sm text-neutral-950 capitalize">{machine.category}</dd>
          </div>
          {machine.brand && (
            <div className="py-3">
              <dt className="text-xs font-medium text-neutral-500">Marque</dt>
              <dd className="text-sm text-neutral-950">{machine.brand}</dd>
            </div>
          )}
          {machine.model && (
            <div className="py-3">
              <dt className="text-xs font-medium text-neutral-500">Modèle</dt>
              <dd className="text-sm text-neutral-950">{machine.model}</dd>
            </div>
          )}
          <div className="py-3">
            <dt className="text-xs font-medium text-neutral-500">Tarif journalier</dt>
            <dd className="text-sm font-medium text-neutral-950">
              {formatFCFA(machine.dailyRate)} {machine.currency}
            </dd>
          </div>
          <div className="py-3">
            <dt className="text-xs font-medium text-neutral-500">Localisation</dt>
            <dd className="text-sm text-neutral-950">
              {machine.locality}, {machine.region}
            </dd>
          </div>
          <div className="py-3">
            <dt className="text-xs font-medium text-neutral-500">Statut</dt>
            <dd className="text-sm">
              <StatusBadge status={machine.status} />
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-neutral-950 mb-4">Actions</h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/owner/machines/${machineId}/edit`}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            Modifier
          </Link>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Supprimer cette machine ?")) {
                // Appel DELETE - à implémenter selon les besoins
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}
