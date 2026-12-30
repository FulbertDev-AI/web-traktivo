"use client";

import { useState } from "react";
import AlertBanner from "@/components/AlertBanner";
import PageHeader from "@/components/PageHeader";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-data";
import { formatFCFA } from "@/lib/format";
import OwnerGuard from "@/components/OwnerGuard";
import Link from "next/link";

const machineCategories = [
  { value: "LABOUR", label: "Labour" },
  { value: "SEMIS", label: "Semis" },
  { value: "PREPARATION_SOL", label: "Préparation du sol" },
  { value: "RECOLTE", label: "Récolte" },
  { value: "TRANSPORT", label: "Transport" },
  { value: "AUTRE", label: "Autre" },
];

const machineStates = [
  { value: "DRAFT", label: "Brouillon" },
  { value: "PENDING", label: "En attente de publication" },
  { value: "PUBLISHED", label: "Publiée" },
  { value: "UNAVAILABLE", label: "Indisponible" },
  { value: "ARCHIVED", label: "Archivée" },
];

export default function NewMachinePage() {
  return (
    <OwnerGuard>
      <div className="space-y-6">
        <PageHeader title="Ajouter une machine" description="Enregistrez un nouvel équipement à louer." />
        <NewMachineForm />
      </div>
    </OwnerGuard>
  );
}

function NewMachineForm() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [dailyRate, setDailyRate] = useState("");
  const [currency, setCurrency] = useState("XOF");
  const [region, setRegion] = useState("");
  const [locality, setLocality] = useState("");
  const [status, setStatus] = useState("DRAFT");
  const [description, setDescription] = useState("");
  const [conditions, setConditions] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("category", category);
      if (brand) formData.append("brand", brand);
      if (model) formData.append("model", model);
      formData.append("dailyRate", dailyRate);
      formData.append("currency", currency);
      formData.append("region", region);
      formData.append("locality", locality);
      formData.append("status", status);
      if (description) formData.append("description", description);
      if (conditions) formData.append("conditions", conditions);
      photos.forEach((photo) => {
        // Les photos sont déjà uploadées via multer sur le backend
        // Ici on ne gère pas l'upload direct de fichier côté client dans ce MVP simplifié
      });

      const response = await fetch("/api/machines", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        setErrorMessage(errorData.error || "Erreur lors de la création de la machine");
        return;
      }

      const data = await response.json();
      setSuccessMessage("Machine créée avec succès");
      setName("");
      setCategory("");
      setBrand("");
      setModel("");
      setDailyRate("");
      setRegion("");
      setLocality("");
      setStatus("DRAFT");
      setDescription("");
      setConditions("");
      setPhotos([]);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl">
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      {successMessage && <AlertBanner message={successMessage} type="success" />}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm font-medium text-neutral-700">
              Nom de la machine
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="category" className="block text-sm font-medium text-neutral-700">
              Catégorie
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950"
            >
              <option value="">Sélectionnez une catégorie</option>
              {machineCategories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label htmlFor="brand" className="block text-sm font-medium text-neutral-700">
              Marque
            </label>
            <input
              id="brand"
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="model" className="block text-sm font-medium text-neutral-700">
              Modèle
            </label>
            <input
              id="model"
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="dailyRate" className="block text-sm font-medium text-neutral-700">
              Tarif journalier (XOF)
            </label>
            <input
              id="dailyRate"
              type="number"
              min="0"
              value={dailyRate}
              onChange={(e) => setDailyRate(e.target.value)}
              required
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="currency" className="block text-sm font-medium text-neutral-700">
              Devise
            </label>
            <select
              id="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950"
            >
              <option value="XOF">XOF</option>
            </select>
          </div>
          <div className="space-y-2">
            <label htmlFor="region" className="block text-sm font-medium text-neutral-700">
              Région
            </label>
            <input
              id="region"
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              required
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="locality" className="block text-sm font-medium text-neutral-700">
              Localité
            </label>
            <input
              id="locality"
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              required
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="status" className="block text-sm font-medium text-neutral-700">
            Statut initial
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950"
          >
            {machineStates.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="block text-sm font-medium text-neutral-700">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="conditions" className="block text-sm font-medium text-neutral-700">
            Conditions de location
          </label>
          <textarea
            id="conditions"
            value={conditions}
            onChange={(e) => setConditions(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-neutral-950"
          />
        </div>

        <div className="bg-neutral-50 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-neutral-950 mb-3">Photos</h3>
          <p className="text-xs text-neutral-500 mb-3">
            Les photos sont uploadées lors de la création de la machine.
          </p>
          {photos.length > 0 && (
            <div className="flex gap-2">
              {photos.map((photo, index) => (
                <div key={index} className="relative">
                  <img
                    src={photo}
                    alt={`Photo ${index + 1}`}
                    className="w-24 h-24 rounded-lg object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {isSubmitting ? "Enregistrement…" : "Enregistrer la machine"}
          </button>
        </div>
      </form>
    </div>
  );
}
