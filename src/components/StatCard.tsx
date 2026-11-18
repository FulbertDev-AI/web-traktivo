import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  detail?: string;
}

export default function StatCard({ label, value, icon: Icon, detail }: StatCardProps) {
  return (
    <article className="rounded-xl border border-neutral-200 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-neutral-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950">{value}</p>
          {detail && <p className="mt-2 text-sm text-neutral-500">{detail}</p>}
        </div>
        <span className="rounded-lg border border-neutral-200 p-2.5 text-neutral-700">
          <Icon aria-hidden="true" size={20} />
        </span>
      </div>
    </article>
  );
}
