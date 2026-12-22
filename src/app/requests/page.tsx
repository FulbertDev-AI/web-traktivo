"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import AlertBanner from "@/components/AlertBanner";
import DataTable, { type DataTableColumn } from "@/components/DataTable";
import Modal from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-data";
import { formatDate, formatFCFA, getEntityId, getEntityName } from "@/lib/format";
import useApiList from "@/lib/useApiList";
import Pagination from "@/components/Pagination";
import type { Machine, Quote, Request } from "@/types";

// Doit rester aligné sur createQuoteSchema côté API.
const quoteSchema = z.object({
  machineId: z.string().min(1, "Sélectionnez une machine."),
  days: z.coerce.number().int("La durée doit être un nombre entier.").min(1, "La durée doit être d'au moins 1 jour."),
  basePricePerDay: z.coerce.number().int("Le prix journalier doit être un entier.").min(0, "Le prix journalier doit être positif."),
  transportFee: z.coerce.number().int("Le frais doit être un entier.").min(0, "Le frais doit être positif."),
  operatorFee: z.coerce.number().int("Le frais doit être un entier.").min(0, "Le frais doit être positif."),
  fuelFee: z.coerce.number().int("Le frais doit être un entier.").min(0, "Le frais doit être positif."),
  inclusions: z.object({
    driver: z.boolean(),
    fuel: z.boolean(),
  }),
  conditions: z.string().max(500, "Les conditions doivent contenir 500 caractères maximum.").optional(),
});

type QuoteFormValues = z.infer<typeof quoteSchema>;

function getRequestDays(request: Request): number {
  if (!request.startDate) return 1;
  const start = new Date(request.startDate);
  const end = request.endDate ? new Date(request.endDate) : start;
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const startDay = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  const endDay = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  return Math.max(1, Math.floor((endDay - startDay) / 86400000) + 1);
}

const listKeys = ["requests", "data", "results"];

export default function RequestsPage() {
  const [requestType, setRequestType] = useState<"farmer" | "owner">("farmer");
  const endpoint = "/api/admin/requests";
  const { items, total, page, pages, goToPage, loading, errorMessage, setErrorMessage, refresh } =
    useApiList<Request>(endpoint, listKeys);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loadingMachines, setLoadingMachines] = useState(false);
  const [quoteError, setQuoteError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<QuoteFormValues>({ resolver: zodResolver(quoteSchema) });

  const selectedMachineId = watch("machineId");
  const selectedMachine = machines.find((machine) => getEntityId(machine) === selectedMachineId) ?? null;
  const watchedDays = Number(watch("days") || 0);
  const watchedBasePrice = Number(watch("basePricePerDay") || 0);
  const watchedTransportFee = Number(watch("transportFee") || 0);
  const watchedOperatorFee = Number(watch("operatorFee") || 0);
  const watchedFuelFee = Number(watch("fuelFee") || 0);
  const estimatedTotal = Math.max(0, watchedDays) * Math.max(0, watchedBasePrice)
    + Math.max(0, watchedTransportFee)
    + Math.max(0, watchedOperatorFee)
    + Math.max(0, watchedFuelFee);

  useEffect(() => {
    const machine = machines.find((item) => getEntityId(item) === selectedMachineId);
    if (!machine) return;
    setValue("basePricePerDay", machine.dailyRate ?? 0);
    setValue("transportFee", machine.additionalFees?.transport ?? 0);
    setValue("operatorFee", machine.additionalFees?.operator ?? 0);
    setValue("inclusions", {
      driver: Boolean(machine.inclusions?.driver),
      fuel: Boolean(machine.inclusions?.fuel),
    });
  }, [selectedMachineId, machines, setValue]);

  async function openQuoteForm(request: Request) {
    setSelectedRequest(request);
    setErrorMessage("");
    setQuoteError("");
    setMachines([]);
    reset({
      machineId: "",
      days: getRequestDays(request),
      basePricePerDay: 0,
      transportFee: 0,
      operatorFee: 0,
      fuelFee: 0,
      inclusions: { driver: false, fuel: false },
      conditions: "",
    });

    setLoadingMachines(true);
    try {
      // Seules les machines du propriétaire connecté peuvent recevoir un devis.
      const { data } = await api.get<Machine[] | { machines?: Machine[] }>("/api/machines/my-machines");
      const list = Array.isArray(data) ? data : data.machines ?? [];
      setMachines(list);
      if (list.length === 1) {
        setValue("machineId", getEntityId(list[0]));
      }
    } catch (error: unknown) {
      setQuoteError(getApiErrorMessage(error));
    } finally {
      setLoadingMachines(false);
    }
  }

  async function submitQuote(values: QuoteFormValues) {
    if (!selectedRequest) return;
    const requestId = getEntityId(selectedRequest);
    if (!requestId) {
      setQuoteError("Identifiant de demande manquant.");
      return;
    }

    setQuoteError("");
    try {
      const payload = {
        requestId,
        machineId: values.machineId,
        days: values.days,
        basePricePerDay: values.basePricePerDay,
        transportFee: values.transportFee,
        operatorFee: values.operatorFee,
        fuelFee: values.fuelFee,
        inclusions: values.inclusions,
        ...(values.conditions?.trim() ? { conditions: values.conditions.trim() } : {}),
      };
      await api.post("/api/quotes", payload);
      setSuccessMessage("Le devis a été envoyé.");
      setSelectedRequest(null);
      await refresh();
    } catch (error: unknown) {
      setQuoteError(getApiErrorMessage(error));
    }
  }

  async function respondToQuote(quote: Quote, action: "accept" | "reject") {
    const quoteId = getEntityId(quote);
    if (!quoteId) {
      setErrorMessage("Identifiant de devis manquant.");
      return;
    }

    const actionLabel = action === "accept" ? "accepter" : "refuser";
    if (!window.confirm(`Confirmer que vous souhaitez ${actionLabel} ce devis ?`)) return;

    setErrorMessage("");
    setSuccessMessage("");
    try {
      await api.patch(`/api/quotes/${encodeURIComponent(quoteId)}/${action}`);
      setSuccessMessage(`Le devis a été ${action === "accept" ? "accepté" : "refusé"}.`);
      await refresh();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  const columns: DataTableColumn<Request>[] = [
    { key: "request", label: "Demande", render: (request) => (
      <div>
        <p className="font-medium text-neutral-950">{request.title || request.machineType || "Demande de machine"}</p>
        <p className="mt-0.5 max-w-sm truncate text-xs text-neutral-500">{request.description || "—"}</p>
      </div>
    ) },
    { key: "requester", label: "Demandeur", render: (request) => request.farmer ? getEntityName(request.farmer) : request.farmerName || "—" },
    { key: "location", label: "Localisation", render: (request) => request.location || "—" },
    { key: "status", label: "Statut", render: (request) => <StatusBadge status={request.status} /> },
    { key: "quotes", label: "Devis", render: (request) => request.quotes?.length ? (
      <div className="space-y-2">
        {request.quotes.map((quote, index) => {
          const quoteId = getEntityId(quote);
          const isPending = ["PENDING", "SENT"].includes(quote.status.toUpperCase());
          const quoteAmount = quote.totalAmount ?? quote.amount;
          return (
            <div key={quoteId || `${request._id}-quote-${index}`} className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{quoteAmount ? formatFCFA(quoteAmount) : "Montant —"}</span>
              <StatusBadge status={quote.status} />
              {requestType === "farmer" && isPending && (
                <>
                  <button type="button" onClick={() => void respondToQuote(quote, "accept")} className="rounded border border-neutral-200 px-2 py-1 text-xs hover:bg-neutral-50">Accepter</button>
                  <button type="button" onClick={() => void respondToQuote(quote, "reject")} className="rounded border border-neutral-200 px-2 py-1 text-xs hover:bg-neutral-50">Refuser</button>
                </>
              )}
            </div>
          );
        })}
      </div>
    ) : <span className="text-xs text-neutral-400">Aucun devis</span> },
    { key: "date", label: "Date", render: (request) => formatDate(request.createdAt) },
    { key: "action", label: "Action", render: (request) => requestType === "owner" ? (
      <button type="button" onClick={() => openQuoteForm(request)} className="rounded-md bg-neutral-950 px-3 py-2 text-xs font-medium text-white hover:bg-neutral-800">
        Proposer un devis
      </button>
    ) : <span className="text-xs text-neutral-400">—</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Demandes et devis" description="Consultez les demandes et préparez les propositions de location." />
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {successMessage && <AlertBanner message={successMessage} type="success" onDismiss={() => setSuccessMessage("")} />}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setRequestType("farmer")} className={`rounded-lg px-4 py-2 text-sm font-medium ${requestType === "farmer" ? "bg-neutral-950 text-white" : "border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50"}`}>
          Demandes des agriculteurs
        </button>
        <button type="button" onClick={() => setRequestType("owner")} className={`rounded-lg px-4 py-2 text-sm font-medium ${requestType === "owner" ? "bg-neutral-950 text-white" : "border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50"}`}>
          Demandes disponibles
        </button>
      </div>
      {loading ? <p role="status" className="py-8 text-center text-sm text-neutral-500">Chargement des demandes…</p>
        : <>
          <DataTable columns={columns} rows={items} rowKey={(request) => getEntityId(request)} emptyMessage="Aucune demande à afficher." />
          <Pagination page={page} pages={pages} total={total} onPageChange={goToPage} />
        </>}
      {selectedRequest && (
        <Modal title="Proposer un devis" onClose={() => setSelectedRequest(null)}>
          <p className="mb-4 text-sm text-neutral-600">
            {selectedRequest.title || selectedRequest.machineType || "Demande de machine"}
            {selectedRequest.startDate ? ` — ${formatDate(selectedRequest.startDate)}${selectedRequest.endDate ? ` au ${formatDate(selectedRequest.endDate)}` : ""}` : ""}
          </p>
          {quoteError && <div className="mb-4"><AlertBanner message={quoteError} type="error" onDismiss={() => setQuoteError("")} /></div>}
          <form onSubmit={handleSubmit(submitQuote)} className="space-y-4">
            <div>
              <label htmlFor="machineId" className="mb-1.5 block text-sm font-medium text-neutral-700">Machine</label>
              <select
                id="machineId"
                {...register("machineId")}
                disabled={loadingMachines}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950 disabled:bg-neutral-100"
                aria-invalid={Boolean(errors.machineId)}
              >
                <option value="">{loadingMachines ? "Chargement des machines…" : "Sélectionnez une machine"}</option>
                {machines.map((machine) => {
                  const machineId = getEntityId(machine);
                  return (
                    <option key={machineId} value={machineId}>
                      {machine.name}{machine.dailyRate !== undefined ? ` — ${formatFCFA(machine.dailyRate)} / jour` : ""}
                    </option>
                  );
                })}
              </select>
              {!loadingMachines && !quoteError && machines.length === 0 && (
                <p className="mt-1 text-sm text-neutral-500">Aucune machine ne vous appartient. Un compte prestataire (rôle OWNER) est requis pour émettre un devis.</p>
              )}
              {errors.machineId && <p className="mt-1 text-sm text-red-700">{errors.machineId.message}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="days" className="mb-1.5 block text-sm font-medium text-neutral-700">Nombre de jours</label>
                <input id="days" type="number" min="1" step="1" {...register("days")} className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950" aria-invalid={Boolean(errors.days)} />
                {errors.days && <p className="mt-1 text-sm text-red-700">{errors.days.message}</p>}
              </div>
              <div>
                <label htmlFor="basePricePerDay" className="mb-1.5 block text-sm font-medium text-neutral-700">Prix journalier (FCFA)</label>
                <input id="basePricePerDay" type="number" min="0" step="1" {...register("basePricePerDay")} className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950" aria-invalid={Boolean(errors.basePricePerDay)} />
                {errors.basePricePerDay && <p className="mt-1 text-sm text-red-700">{errors.basePricePerDay.message}</p>}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="transportFee" className="mb-1.5 block text-sm font-medium text-neutral-700">Transport (FCFA)</label>
                <input id="transportFee" type="number" min="0" step="1" {...register("transportFee")} className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-950" aria-invalid={Boolean(errors.transportFee)} />
                {errors.transportFee && <p className="mt-1 text-sm text-red-700">{errors.transportFee.message}</p>}
              </div>
              <div>
                <label htmlFor="operatorFee" className="mb-1.5 block text-sm font-medium text-neutral-700">Opérateur (FCFA)</label>
                <input id="operatorFee" type="number" min="0" step="1" {...register("operatorFee")} className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-950" aria-invalid={Boolean(errors.operatorFee)} />
                {errors.operatorFee && <p className="mt-1 text-sm text-red-700">{errors.operatorFee.message}</p>}
              </div>
              <div>
                <label htmlFor="fuelFee" className="mb-1.5 block text-sm font-medium text-neutral-700">Carburant (FCFA)</label>
                <input id="fuelFee" type="number" min="0" step="1" {...register("fuelFee")} className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-950" aria-invalid={Boolean(errors.fuelFee)} />
                {errors.fuelFee && <p className="mt-1 text-sm text-red-700">{errors.fuelFee.message}</p>}
              </div>
            </div>
            <fieldset className="flex flex-wrap gap-4">
              <legend className="mb-1.5 block w-full text-sm font-medium text-neutral-700">Inclusions</legend>
              <label className="inline-flex items-center gap-2 text-sm text-neutral-700">
                <input type="checkbox" {...register("inclusions.driver")} /> Conducteur inclus
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-neutral-700">
                <input type="checkbox" {...register("inclusions.fuel")} /> Carburant inclus
              </label>
            </fieldset>
            <div>
              <label htmlFor="conditions" className="mb-1.5 block text-sm font-medium text-neutral-700">Conditions et précisions (facultatif)</label>
              <textarea id="conditions" rows={3} maxLength={500} {...register("conditions")} className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950" aria-invalid={Boolean(errors.conditions)} />
              {errors.conditions && <p className="mt-1 text-sm text-red-700">{errors.conditions.message}</p>}
            </div>
            {selectedMachine && (
              <p className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-700">
                Total estimé : <span className="font-semibold text-neutral-950">{formatFCFA(estimatedTotal)}</span>
              </p>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setSelectedRequest(null)} className="rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700">Annuler</button>
              <button type="submit" disabled={isSubmitting || loadingMachines || machines.length === 0} className="rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60">{isSubmitting ? "Envoi…" : "Envoyer le devis"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
