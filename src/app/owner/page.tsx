"use client";

import { Tractor, ClipboardList, ShoppingBag } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import OwnerGuard from "@/components/OwnerGuard";

export default function OwnerPage() {
  return (
    <OwnerGuard>
      <div className="space-y-6">
        <PageHeader title="Tableau de bord propriétaire" description="Suivez l’activité de vos machines et demandes de location." />
        <section aria-label="Statistiques" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard key="totalMachines" label="Machines" value={0} icon={Tractor} />
          <StatCard key="machinesPublished" label="Machines publiées" value={0} icon={Tractor} />
          <StatCard key="machinesSuspended" label="Machines suspendues" value={0} icon={Tractor} />
          <StatCard key="pendingRequests" label="Demandes reçues" value={0} icon={ClipboardList} />
          <StatCard key="pendingQuotes" label="Devis en attente" value={0} icon={ShoppingBag} />
          <StatCard key="activeOrders" label="Commandes actives" value={0} icon={ShoppingBag} />
        </section>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-neutral-950 mb-4">Machines</h2>
            <p className="text-xs text-neutral-500">Gérez vos équipements et leur disponibilité.</p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-neutral-950 mb-4">Demandes reçues</h2>
            <p className="text-xs text-neutral-500">Consultez les demandes de location à traiter.</p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-neutral-950 mb-4">Devis proposés</h2>
            <p className="text-xs text-neutral-500">Suivez vos propositions de location.</p>
          </div>
        </div>
      </div>
    </OwnerGuard>
  );
}
