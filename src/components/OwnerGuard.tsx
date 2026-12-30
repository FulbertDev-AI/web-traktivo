"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import api, { ADMIN_TOKEN_COOKIE } from "@/lib/api";

export default function OwnerGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const checkAuthorization = async () => {
      try {
        const token = Cookies.get(ADMIN_TOKEN_COOKIE);
        if (!token) {
          router.replace("/login");
          return;
        }

        const { data } = await api.get<{ roles?: string[]; role?: string }>(
          "/api/auth/me"
        );
        const user = data ?? {};
        const roles: string[] = user.roles || (user.role ? [user.role] : []);
        const isOwner = roles.includes("OWNER") || roles.includes("ADMIN");

        if (!active) return;
        if (!isOwner) {
          router.replace("/login");
          return;
        }
        setAuthorized(true);
      } catch {
        if (active) {
          Cookies.remove(ADMIN_TOKEN_COOKIE, { path: "/" });
          router.replace("/login");
        }
      }
    };

    checkAuthorization();

    return () => {
      active = false;
    };
  }, [router]);

  if (authorized === null) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
        <p role="status" className="text-sm text-neutral-500">Vérification de la session propriétaire…</p>
      </main>
    );
  }

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}
