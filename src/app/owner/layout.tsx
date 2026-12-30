import type { Metadata } from "next";
import OwnerSidebar from "@/components/OwnerSidebar";
import OwnerTopBar from "@/components/OwnerTopBar";

export const metadata: Metadata = {
  title: "Propriétaire - Traktivo",
  description: "Espace propriétaire Traktivo - gestion de machines, demandes et devis",
};

export default function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="bg-neutral-50">
        <div className="flex min-h-screen bg-neutral-50">
          <div className="hidden md:flex">
            <OwnerSidebar />
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="border-b border-neutral-200 bg-white md:hidden">
              <OwnerSidebar mobile />
            </div>
            <OwnerTopBar />
            <main className="w-full flex-1 px-5 py-7 sm:px-8">
              <div className="mx-auto w-full max-w-7xl">{children}</div>
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
