"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import Cookies from "js-cookie";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import AlertBanner from "@/components/AlertBanner";
import api, { ADMIN_TOKEN_COOKIE } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-data";
import type { AuthResponse, User } from "@/types";

const loginSchema = z.object({
  phone: z
    .string()
    .regex(/^\+228[0-9]{8}$/, "Format téléphone requis : +228XXXXXXXX"),
  password: z.string().min(1, "Le mot de passe est obligatoire."),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  useEffect(() => {
    if (Cookies.get(ADMIN_TOKEN_COOKIE)) {
      api.get<Partial<User> & { user?: User }>("/api/auth/me")
        .then(({ data }) => {
          const user = data.user ?? data;
          if (user?.roles?.includes("ADMIN")) router.replace("/");
        })
        .catch(() => Cookies.remove(ADMIN_TOKEN_COOKIE, { path: "/" }));
    }
  }, [router]);

  async function onSubmit(values: LoginValues) {
    setErrorMessage("");

    try {
      const { data } = await api.post<AuthResponse>("/api/auth/login", values);
      if (!data.token || !data.user?.roles?.includes("ADMIN")) {
        Cookies.remove(ADMIN_TOKEN_COOKIE, { path: "/" });
        setErrorMessage("Ce compte ne dispose pas des droits administrateur.");
        return;
      }

      Cookies.set(ADMIN_TOKEN_COOKIE, data.token, {
        expires: 1,
        path: "/",
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
      router.replace("/");
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error));
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-950 text-white">
            <ShieldCheck aria-hidden="true" size={23} />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-neutral-950">TRAKTIVO</p>
            <p className="text-sm text-neutral-500">Administration</p>
          </div>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">Connexion</h1>
        <p className="mt-2 text-sm text-neutral-500">Connectez-vous avec votre compte administrateur.</p>

        {errorMessage && (
          <div className="mt-6">
            <AlertBanner message={errorMessage} type="error" onDismiss={() => setErrorMessage("")} />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5">
          <div>
            <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-neutral-700">Téléphone</label>
            <input
              id="phone"
              type="tel"
              placeholder="+228XXXXXXXX"
              autoComplete="username"
              {...register("phone")}
              className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <p className="mt-1 text-sm text-red-700">{errors.phone.message}</p>}
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-neutral-700">Mot de passe</label>
            <div className="relative">
              <LockKeyhole aria-hidden="true" size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register("password")}
                className="w-full rounded-lg border border-neutral-300 py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                aria-invalid={Boolean(errors.password)}
              />
            </div>
            {errors.password && <p className="mt-1 text-sm text-red-700">{errors.password.message}</p>}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-neutral-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
          >
            {isSubmitting ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </section>
    </main>
  );
}
