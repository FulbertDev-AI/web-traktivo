import { format, isValid, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

export function formatFCFA(amount: number | undefined): string {
  if (amount === undefined || !Number.isFinite(amount)) {
    return "—";
  }

  return `${new Intl.NumberFormat("fr-FR").format(amount)} FCFA`;
}

export function formatDate(date: string | undefined): string {
  if (!date) {
    return "—";
  }

  const parsedDate = parseISO(date);
  return isValid(parsedDate) ? format(parsedDate, "d MMM yyyy, HH:mm", { locale: fr }) : "—";
}

export function getEntityId(entity: { _id: string; id?: string }): string {
  return entity._id || entity.id || "";
}

export interface EntityReference {
  _id?: string;
  id?: string;
  reference?: string;
}

export function getReferenceLabel(
  value: string | EntityReference | null | undefined,
): string {
  if (!value) return "—";
  if (typeof value === "string") {
    return value ? `#${value.slice(-8)}` : "—";
  }
  if (value.reference) return value.reference;
  const id = value._id || value.id;
  return id ? `#${id.slice(-8)}` : "—";
}

export function getEntityName(person: {
  fullName?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
}): string {
  if (person.fullName) return person.fullName;
  const fullName = [person.firstName, person.lastName].filter(Boolean).join(" ");
  return fullName || person.name || "—";
}

export function getImageUrl(path: string | undefined): string | undefined {
  if (!path) {
    return undefined;
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  return apiUrl ? `${apiUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}` : undefined;
}
