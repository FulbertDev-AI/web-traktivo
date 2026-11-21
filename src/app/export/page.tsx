"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import AlertBanner from "@/components/AlertBanner";
import PageHeader from "@/components/PageHeader";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-data";
import type { ExportType } from "@/types";

const exportOptions: { value: ExportType; label: string }[] = [
  { value: "stats", label: "Statistiques" },
  { value: "users", label: "Utilisateurs" },
  { value: "machines", label: "Machines" },
  { value: "requests", label: "Demandes" },
  { value: "orders", label: "Commandes" },
  { value: "payments", label: "Paiements" },
  { value: "disputes", label: "Litiges" },
];

export default function ExportPage() {
  const [type, setType] = useState<ExportType>("orders");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function downloadExport() {
    setLoading(true);
    setErrorMessage("");
    try {
      const { data, headers } = await api.get<Blob>("/api/admin/export", {
        params: { type },
        responseType: "blob",
      });
      const disposition = headers["content-disposition"] as string | undefined;
      const filename = disposition?.match(/filename="?([^";]+)"?/i)?.[1] || `traktivo-${type}.csv`;
      const url = window.URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Export des données" description="Téléchargez les données administratives au format CSV." />
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      <section className="max-w-xl space-y-4 rounded-xl border border-neutral-200 bg-white p-6">
        <label htmlFor="export-type" className="block text-sm font-medium text-neutral-700">Données à exporter</label>
        <select id="export-type" value={type} onChange={(event) => setType(event.target.value as ExportType)} className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-700">
          {exportOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <button type="button" disabled={loading} onClick={() => void downloadExport()} className="inline-flex items-center gap-2 rounded-lg bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60">
          <Download size={16} /> {loading ? "Préparation…" : "Télécharger le CSV"}
        </button>
      </section>
    </div>
  );
}
