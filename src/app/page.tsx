"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, BarChart3, RefreshCw, ShoppingBag, Tractor, UsersRound } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AlertBanner from "@/components/AlertBanner";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-data";
import type { DashboardStats } from "@/types";

const emptyStats: DashboardStats = {
  totalUsers: 0,
  activeMachines: 0,
  totalOrders: 0,
  openDisputes: 0,
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api.get<DashboardStats>("/api/admin/stats", { signal: controller.signal })
      .then(({ data }) => setStats({ ...emptyStats, ...data }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setErrorMessage(getApiErrorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const cards = [
    { label: "Utilisateurs", value: stats?.totalUsers, icon: UsersRound },
    { label: "Machines actives", value: stats?.activeMachines, icon: Tractor },
    { label: "Commandes", value: stats?.totalOrders, icon: ShoppingBag },
    { label: "Litiges ouverts", value: stats?.openDisputes, icon: AlertTriangle },
  ];
  const chartData = [
    { label: "Utilisateurs", total: stats?.totalUsers ?? 0 },
    { label: "Machines", total: stats?.activeMachines ?? 0 },
    { label: "Commandes", total: stats?.totalOrders ?? 0 },
    { label: "Litiges", total: stats?.openDisputes ?? 0 },
  ];

  return (
    <div className="space-y-7">
      <PageHeader title="Vue d’ensemble" description="Suivez l’activité de la plateforme Traktivo." />
      {errorMessage && <AlertBanner message={errorMessage} type="error" />}
      <section aria-label="Statistiques" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon }) => (
          <StatCard key={label} label={label} value={loading ? "…" : value ?? 0} icon={icon} />
        ))}
      </section>
      <section className="rounded-xl border border-neutral-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <BarChart3 aria-hidden="true" size={18} className="text-neutral-500" />
          <h2 className="font-semibold text-neutral-950">Indicateurs de la plateforme</h2>
        </div>
        {loading ? (
          <p role="status" className="mt-6 text-sm text-neutral-500">Chargement des statistiques…</p>
        ) : stats ? (
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}>
                <CartesianGrid stroke="#e5e5e5" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#737373", fontSize: 12 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#737373", fontSize: 12 }} />
                <Tooltip cursor={{ fill: "#f5f5f5" }} />
                <Bar dataKey="total" name="Total" fill="#171717" radius={[4, 4, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="mt-5 flex items-center gap-2 text-sm text-neutral-500">
            <RefreshCw aria-hidden="true" size={16} />
            Les statistiques seront disponibles dès que l’API sera connectée.
          </div>
        )}
      </section>
      <section className="rounded-xl border border-neutral-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <RefreshCw aria-hidden="true" size={18} className="text-neutral-500" />
          <h2 className="font-semibold text-neutral-950">Activité récente</h2>
        </div>
        <p className="mt-3 text-sm text-neutral-500">
          Aucun flux d’activité récente n’est fourni par l’API pour le moment.
        </p>
      </section>
    </div>
  );
}
