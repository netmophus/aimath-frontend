/** Jetons de service « contenus pédagogiques » (administrateur). Le jeton en clair n'est renvoyé qu'à la création. */

import { apiRequest } from "./api";

export interface JetonContenu {
  id: number;
  nom: string;
  niveau: "lecture" | "ecriture";
  prefixe: string;
  cree_le: string;
  dernier_usage: string | null;
  expire_le: string | null;
  revoque_le: string | null;
  actif: boolean;
  nb_operations: number;
}

export interface JetonCree extends JetonContenu {
  jeton: string;
}

export interface LigneJournalContenu {
  id: number;
  date: string;
  jeton: string;
  methode: string;
  chemin: string;
  action: string;
  statut: number;
  ip: string;
}

export function listerJetonsContenu(): Promise<{ jetons: JetonContenu[] }> {
  return apiRequest(`/api/admin/jetons-contenu/`);
}

export function creerJetonContenu(nom: string, niveau: "lecture" | "ecriture", dureeJours?: number): Promise<JetonCree> {
  return apiRequest(`/api/admin/jetons-contenu/`, { method: "POST", body: { nom, niveau, ...(dureeJours ? { duree_jours: dureeJours } : {}) } });
}

export function revoquerJetonContenu(id: number): Promise<JetonContenu> {
  return apiRequest(`/api/admin/jetons-contenu/${id}/revoquer/`, { method: "POST" });
}

export function journalContenu(): Promise<{ journal: LigneJournalContenu[] }> {
  return apiRequest(`/api/admin/jetons-contenu/journal/`);
}

/** Contenu du fichier de configuration à enregistrer dans ~/.fahimta/ (hors dépôt Git). */
export function fichierConfigJeton(jeton: JetonCree, urlApi: string): { nom: string; contenu: string } {
  return {
    nom: `contenu-${jeton.niveau}.env`,
    contenu: `FAHIMTA_API=${urlApi.replace(/\/$/, "")}\nFAHIMTA_TOKEN=${jeton.jeton}\n`,
  };
}
