/**
 * Libellés d'affichage uniques (français).
 *
 * Les clés sont les valeurs brutes envoyées/stockées par l'API (statuts, rôles, types).
 * Elles ne changent pas : seule l'étiquette affichée à l'utilisateur est traduite ici.
 */

export type LabelKey = string;

export const LABELS: Record<LabelKey, string> = {
  // Statuts utilisateur
  PENDING: "En attente",
  ACTIVE: "Actif",
  SUSPENDED: "Suspendu",
  CLOSED: "Fermé",

  // Rôles
  FARMER: "Agriculteur",
  OWNER: "Propriétaire",
  ADMIN: "Administrateur",

  // Statuts machine
  DRAFT: "Brouillon",
  PUBLISHED: "Publié",
  UNAVAILABLE: "Indisponible",
  ARCHIVED: "Archivé",

  // Statuts commande
  PENDING_CONFIRMATION: "En attente de confirmation",
  CONFIRMED: "Confirmé",
  IN_PROGRESS: "En cours",
  COMPLETED: "Terminé",
  CANCELLED: "Annulé",
  DISPUTED: "Litige",

  // Statuts paiement
  DECLARED: "Déclaré",
  VERIFIED: "Vérifié",
  CONTESTED: "Contesté",
  REFUNDED: "Remboursé",
  PAID: "Payé",

  // Statuts litige
  OPEN: "Ouvert",
  UNDER_REVIEW: "En cours d'examen",
  WAITING_INFO: "En attente d'informations",
  RESOLVED: "Résolu",

  // Statuts demande / devis
  SUBMITTED: "Soumise",
  SEARCHING: "Recherche en cours",
  OFFERS_RECEIVED: "Offres reçues",
  PARTIALLY_ASSIGNED: "Partiellement assignée",
  SENT: "Envoyé",
  ACCEPTED: "Accepté",
  REJECTED: "Rejeté",
  EXPIRED: "Expiré",
  REPLACED: "Remplacé",
  ADJUSTMENT_REQUESTED: "Ajustement demandé",

  // Types de travaux (demandes)
  LABOUR: "Labour",
  SEMIS: "Semis",
  PREPARATION_SOL: "Préparation du sol",
  RECOLTE: "Récolte",
  AUTRE: "Autre",

  // Types d'incident (litiges)
  NON_PERFORMANCE: "Prestation non réalisée",
  DAMAGE: "Dommage",
  OVERCHARGING: "Facturation excessive",
  BEHAVIOR: "Comportement",

  // Divers
  UNKNOWN: "Inconnu",
} as const;

export function formatLabel(key: LabelKey | string | undefined): string {
  if (!key) return "—";
  const upper = key.toUpperCase();
  return LABELS[upper] ?? key.split("_").join(" ").toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase());
}
