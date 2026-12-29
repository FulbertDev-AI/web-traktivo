import { formatLabel } from "@/lib/labels";

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-green-50 text-green-800 ring-green-200",
  PUBLISHED: "bg-green-50 text-green-800 ring-green-200",
  PAID: "bg-green-50 text-green-800 ring-green-200",
  VERIFIED: "bg-green-50 text-green-800 ring-green-200",
  RESOLVED: "bg-green-50 text-green-800 ring-green-200",
  ACCEPTED: "bg-green-50 text-green-800 ring-green-200",
  COMPLETED: "bg-green-50 text-green-800 ring-green-200",
  CONFIRMED: "bg-green-50 text-green-800 ring-green-200",
  SUSPENDED: "bg-red-50 text-red-800 ring-red-200",
  REJECTED: "bg-red-50 text-red-800 ring-red-200",
  CANCELLED: "bg-red-50 text-red-800 ring-red-200",
  OPEN: "bg-amber-50 text-amber-800 ring-amber-200",
  DECLARED: "bg-amber-50 text-amber-800 ring-amber-200",
  CONTESTED: "bg-red-50 text-red-800 ring-red-200",
  REFUNDED: "bg-blue-50 text-blue-800 ring-blue-200",
  PENDING: "bg-amber-50 text-amber-800 ring-amber-200",
  PENDING_CONFIRMATION: "bg-amber-50 text-amber-800 ring-amber-200",
  IN_PROGRESS: "bg-blue-50 text-blue-800 ring-blue-200",
  UNDER_REVIEW: "bg-amber-50 text-amber-800 ring-amber-200",
  WAITING_INFO: "bg-amber-50 text-amber-800 ring-amber-200",
  DRAFT: "bg-neutral-100 text-neutral-700 ring-neutral-200",
  SENT: "bg-blue-50 text-blue-800 ring-blue-200",
  SUBMITTED: "bg-blue-50 text-blue-800 ring-blue-200",
  SEARCHING: "bg-blue-50 text-blue-800 ring-blue-200",
  OFFERS_RECEIVED: "bg-blue-50 text-blue-800 ring-blue-200",
  PARTIALLY_ASSIGNED: "bg-blue-50 text-blue-800 ring-blue-200",
  EXPIRED: "bg-neutral-100 text-neutral-700 ring-neutral-200",
  REPLACED: "bg-neutral-100 text-neutral-700 ring-neutral-200",
  ADJUSTMENT_REQUESTED: "bg-amber-50 text-amber-800 ring-amber-200",
  DISPUTED: "bg-red-50 text-red-800 ring-red-200",
};

export default function StatusBadge({ status }: { status: string | undefined }) {
  const normalized = status?.toUpperCase() ?? "UNKNOWN";
  const styles = statusStyles[normalized] ?? "bg-neutral-100 text-neutral-700 ring-neutral-200";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles}`}>
      {formatLabel(normalized)}
    </span>
  );
}
