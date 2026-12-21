/**
 * API d'administration pédagogique « à la demande » (voir programme/admin_rubriques_views.py).
 *
 * Contrairement à getLecon() (toute la leçon, plusieurs Mo), ces appels ne transportent que ce qui est affiché :
 * un résumé léger au chargement, puis UNE rubrique ou UN exercice à la fois. Chaque lecture renvoie un `etag`
 * à renvoyer à l'enregistrement : si le contenu a changé ailleurs entre-temps le serveur répond 409 et ne modifie rien.
 */
import { apiRequest } from "@/lib/api";
import type { DroitsRubriques } from "@/lib/accesAdminApi";
import type { Difficulte } from "@/lib/leconApi";

export type ChampRubrique =
  | "histoire"
  | "objectifs_pedagogiques"
  | "prerequis_texte"
  | "cours_redige"
  | "demonstrations"
  | "a_retenir"
  | "sujet_examen"
  | "simuler_pour_comprendre"
  | "pour_aller_plus_loin";

export interface RubriqueResume {
  champ: ChampRubrique;
  libelle: string;
  caracteres: number;
  etag: string;
}

export type AccesExercice = "herite" | "gratuit" | "premium";

export interface ExerciceResume {
  id: number;
  ordre: number;
  difficulte: Difficulte;
  titre: string;
  taille_enonce: number;
  taille_corrige: number;
  acces_enonce: AccesExercice;
  acces_corrige: AccesExercice;
}

export interface VideoMeta {
  id: number;
  titre: string;
  url: string;
  description: string;
  ordre: number;
}

export interface RessourceMeta {
  id: number;
  titre: string;
  url: string;
  ordre: number;
}

export interface MetaLecon {
  titre: string;
  acces_rubriques: DroitsRubriques;
  videos: VideoMeta[];
  ressources: RessourceMeta[];
  etag: string;
}

export interface ResumeLecon {
  id: number;
  titre: string;
  statut: "brouillon" | "a_valider" | "publie";
  est_gratuit: boolean;
  acces_rubriques: DroitsRubriques;
  modifie_le: string;
  notion: {
    id: number;
    titre: string;
    chapitre: { id: number; titre: string };
    theme: { id: number; titre: string };
    programme: { id: number; libelle: string };
  };
  prerequis_lecons: { id: number; titre: string }[];
  rubriques: RubriqueResume[];
  exercices: ExerciceResume[];
  meta: MetaLecon;
}

export interface RubriqueContenu {
  champ: ChampRubrique;
  contenu: string;
  etag: string;
}

export interface ExerciceDetail {
  id: number;
  ordre: number;
  enonce: string;
  corrige: string;
  difficulte: Difficulte;
  acces_enonce: AccesExercice;
  acces_corrige: AccesExercice;
  etag: string;
}

export interface ExerciceEcriture {
  enonce: string;
  corrige: string;
  difficulte: Difficulte;
  acces_enonce: AccesExercice;
  acces_corrige: AccesExercice;
}

const base = (id: number) => `/api/admin/lecons/${id}`;

export const getResume = (id: number) => apiRequest<ResumeLecon>(`${base(id)}/resume/`);

export const getRubrique = (id: number, champ: ChampRubrique) => apiRequest<RubriqueContenu>(`${base(id)}/rubriques/${champ}/`);

export const enregistrerRubrique = (id: number, champ: ChampRubrique, contenu: string, etag: string) =>
  apiRequest<{ champ: ChampRubrique; caracteres: number; etag: string; modifie_le: string }>(`${base(id)}/rubriques/${champ}/`, {
    method: "PUT",
    body: { contenu, etag },
  });

export const getExercice = (id: number, eid: number) => apiRequest<ExerciceDetail>(`${base(id)}/exercices/${eid}/`);

export const enregistrerExercice = (id: number, eid: number, donnees: ExerciceEcriture, etag: string) =>
  apiRequest<ExerciceDetail>(`${base(id)}/exercices/${eid}/`, { method: "PUT", body: { ...donnees, etag } });

export const creerExercice = (id: number, donnees: Partial<ExerciceEcriture> & { enonce: string }) =>
  apiRequest<ExerciceDetail>(`${base(id)}/exercices/`, { method: "POST", body: donnees });

export const supprimerExercice = (id: number, eid: number, etag: string) =>
  apiRequest<void>(`${base(id)}/exercices/${eid}/?etag=${encodeURIComponent(etag)}`, { method: "DELETE" });

export const reordonnerExercices = (id: number, ids: number[]) =>
  apiRequest<ExerciceResume[]>(`${base(id)}/exercices/ordre/`, { method: "POST", body: { ids } });

export const enregistrerMeta = (
  id: number,
  donnees: { titre?: string; acces_rubriques?: DroitsRubriques; videos?: Omit<VideoMeta, "id">[] & { id?: number }[]; ressources?: { id?: number; titre: string; url: string; ordre: number }[] },
  etag: string,
) => apiRequest<ResumeLecon>(`${base(id)}/meta/`, { method: "PUT", body: { ...donnees, etag } });
