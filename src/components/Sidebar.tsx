"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  CreditCard,
  Download,
  LayoutDashboard,
  ShieldAlert,
  ShoppingBag,
  UsersRound,
  Wrench,
} from "lucide-react";

const navigation = [
  { href: "/", label: "Vue d’ensemble", icon: LayoutDashboard },
  { href: "/users", label: "Utilisateurs", icon: UsersRound },
  { href: "/machines", label: "Machines", icon: Wrench },
  { href: "/requests", label: "Demandes et devis", icon: ClipboardList },
  { href: "/orders", label: "Commandes", icon: ShoppingBag },
  { href: "/payments", label: "Paiements", icon: CreditCard },
  { href: "/disputes", label: "Litiges", icon: ShieldAlert },
  { href: "/export", label: "Export", icon: Download },
];

export default function Sidebar({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  if (mobile) {
    return (
      <nav aria-label="Navigation principale" className="flex gap-1 overflow-x-auto px-3 py-2">
        {navigation.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                active ? "bg-neutral-950 text-white" : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              <Icon aria-hidden="true" size={16} />
              {label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-neutral-200 bg-white">
      <div className="flex h-16 items-center gap-3 border-b border-neutral-200 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-950 text-sm font-bold text-white">
          T
        </div>
        <div>
          <p className="text-sm font-semibold tracking-wide text-neutral-950">TRAKTIVO</p>
          <p className="text-xs text-neutral-500">Administration</p>
        </div>
      </div>
      <nav aria-label="Navigation principale" className="flex-1 space-y-1 px-3 py-5">
        {navigation.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-neutral-950 text-white"
                  : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
              }`}
            >
              <Icon aria-hidden="true" size={18} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-neutral-200 p-4">
        <p className="text-xs leading-5 text-neutral-500">Espace sécurisé réservé à l’administration.</p>
      </div>
    </aside>
  );
}
