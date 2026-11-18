"use client";

import Cookies from "js-cookie";
import { LogOut, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { ADMIN_TOKEN_COOKIE } from "@/lib/api";

export default function TopBar() {
  const router = useRouter();

  function signOut() {
    Cookies.remove(ADMIN_TOKEN_COOKIE, { path: "/" });
    router.replace("/login");
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-5 sm:px-8">
      <div className="flex items-center gap-2 text-sm text-neutral-600">
        <ShieldCheck aria-hidden="true" size={18} />
        <span>Console d’administration</span>
      </div>
      <button
        type="button"
        onClick={signOut}
        className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
      >
        <LogOut aria-hidden="true" size={16} />
        <span>Déconnexion</span>
      </button>
    </header>
  );
}
