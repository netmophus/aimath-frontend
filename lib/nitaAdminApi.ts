/** API réservée aux administrateurs : suivi financier NITA (lecture seule). */

import { apiRequest, apiRequestBlob } from "./api";

export interface ResumeNita {
  source: string;
  total_confirme: number;
  nombre_confirme: number;
  aujourdhui: number;
  ce_mois: number;
  cette_annee: number;
  beneficiaire: string;
  beneficiaire_note: string;
  par_statut: Record<string, { nombre: number; montant: number }>;
  commissions: number | null;
  commissions_note: string;
}

export interface SoldeNita {
  disponible: boolean;
  solde: number | null;
  devise: string;
  releve_le: string;
  source: string;
  brut: string;
}

export interface TransactionNita {
  id: number;
  date: string;
  date_confirmation: string | null;
  eleve: string;
  telephone: string;
  montant: number;
  duree_jours: number;
  statut: string;
  statut_label: string;
  reference: string;
  request_id: string;
  payeur: string;
  beneficiaire: string;
}

export interface TransactionsNita {
  total: number;
  page: number;
  taille: number;
  resultats: TransactionNita[];
}

export const lireResumeNita = () => apiRequest<ResumeNita>("/api/admin/nita/resume/");
export const lireSoldeNita = () => apiRequest<SoldeNita>("/api/admin/nita/solde/");

export function listerTransactionsNita(p: { statut?: string; q?: string; page?: number }) {
  const qs = new URLSearchParams();
  if (p.statut) qs.set("statut", p.statut);
  if (p.q) qs.set("q", p.q);
  if (p.page && p.page > 1) qs.set("page", String(p.page));
  const suffixe = qs.toString() ? `?${qs}` : "";
  return apiRequest<TransactionsNita>(`/api/admin/nita/transactions/${suffixe}`);
}

/** Export CSV (UTF-8, séparateur « ; ») qui s'ouvre directement dans Excel. */
export async function exporterTransactionsNita(statut?: string): Promise<void> {
  const blob = await apiRequestBlob(`/api/admin/nita/export/${statut ? `?statut=${encodeURIComponent(statut)}` : ""}`);
  const url = URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = "paiements_nita.csv";
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  URL.revokeObjectURL(url);
}
