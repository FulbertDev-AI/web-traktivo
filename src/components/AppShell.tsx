"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { usePathname, useRouter } from "next/navigation";
import api, { ADMIN_TOKEN_COOKIE } from "@/lib/api";
import type { User } from "@/types";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/login";
  const [authorizedPath, setAuthorizedPath] = useState<string | null>(null);

  useEffect(() => {
    if (isLoginPage) {
      setAuthorizedPath(pathname);
      return;
    }

    const token = Cookies.get(ADMIN_TOKEN_COOKIE);
    if (!token) {
      router.replace("/login");
      return;
    }

    let active = true;
    api.get<Partial<User> & { user?: User; data?: { user?: User } }>("/api/auth/me")
      .then(({ data }) => {
        const user = data.user ?? data.data?.user ?? data;
        if (!active) return;
        const isAdmin = Boolean(user?.roles?.includes("ADMIN")) || user?.role === "ADMIN";
        if (!isAdmin) {
          Cookies.remove(ADMIN_TOKEN_COOKIE, { path: "/" });
          router.replace("/login");
          return;
        }
        setAuthorizedPath(pathname);
      })
      .catch(() => {
        if (active) router.replace("/login");
      });

    return () => {
      active = false;
    };
  }, [isLoginPage, pathname, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (authorizedPath !== pathname) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
        <p role="status" className="text-sm text-neutral-500">Vérification de la session administrateur…</p>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <div className="hidden md:flex">
        <Sidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-neutral-200 bg-white md:hidden">
          <Sidebar mobile />
        </div>
        <TopBar />
        <main className="w-full flex-1 px-5 py-7 sm:px-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
