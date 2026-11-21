const statusStyles: Record<string, string> = {
  ACTIVE: "bg-green-50 text-green-800 ring-green-200",
  PUBLISHED: "bg-green-50 text-green-800 ring-green-200",
  PAID: "bg-green-50 text-green-800 ring-green-200",
  VERIFIED: "bg-green-50 text-green-800 ring-green-200",
  RESOLVED: "bg-green-50 text-green-800 ring-green-200",
  SUSPENDED: "bg-red-50 text-red-800 ring-red-200",
  REJECTED: "bg-red-50 text-red-800 ring-red-200",
  OPEN: "bg-amber-50 text-amber-800 ring-amber-200",
  DECLARED: "bg-amber-50 text-amber-800 ring-amber-200",
  CONTESTED: "bg-red-50 text-red-800 ring-red-200",
  REFUNDED: "bg-blue-50 text-blue-800 ring-blue-200",
  PENDING: "bg-amber-50 text-amber-800 ring-amber-200",
  IN_PROGRESS: "bg-blue-50 text-blue-800 ring-blue-200",
};

function formatStatus(status: string): string {
  return status.split("_").join(" ").toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase());
}

export default function StatusBadge({ status }: { status: string | undefined }) {
  const normalized = status?.toUpperCase() ?? "UNKNOWN";
  const styles = statusStyles[normalized] ?? "bg-neutral-100 text-neutral-700 ring-neutral-200";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles}`}>
      {formatStatus(normalized)}
    </span>
  );
}
