import { CircleCheck, CircleX } from "lucide-react";

interface AlertBannerProps {
  message: string;
  type: "error" | "success";
  onDismiss?: () => void;
}

export default function AlertBanner({ message, type, onDismiss }: AlertBannerProps) {
  const isError = type === "error";
  const Icon = isError ? CircleX : CircleCheck;

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${
        isError
          ? "border-red-200 bg-red-50 text-red-800"
          : "border-green-200 bg-green-50 text-green-800"
      }`}
    >
      <Icon aria-hidden="true" className="mt-0.5 shrink-0" size={18} />
      <p className="flex-1">{message}</p>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="font-medium underline underline-offset-2">
          Fermer
        </button>
      )}
    </div>
  );
}
