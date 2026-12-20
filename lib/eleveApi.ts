import type { EtudeFonction } from "@/lib/etudeFonction";
import type { SimulationExercice } from "@/lib/simulations/types";
/**
 * Fonctions API pour l'espace élève (/api/eleve/...). La classe (niveau +
 * série) de l'élève est déterminée côté backend à partir du JWT — jamais
 * passée en paramètre ici.
 */

import {
  apiRequest,
  apiRequestMultipart,
  type NiveauInfo,
  type Role,
  type SerieInfo,
  type Statut,
} from "./api";
import { suivreSiTache, type TacheAcceptee, type TacheListee } from "./taches";

export interface MatiereInfo {
  id: number;
  nom: string;
}

// --- GET /api/eleve/mon-programme/ ---

export interface ProgrammeEleve {
  id: number;
  matiere: MatiereInfo;
  niveau: NiveauInfo;
  serie: SerieInfo | null;
  libelle: string;
  nb_lecons_publiees: number;
}

export function getMonProgramme(): Promise<ProgrammeEleve[]> {
  return apiRequest<ProgrammeEleve[]>("/api/eleve/mon-programme/");
}

// --- GET /api/eleve/programmes/{id}/ : arbre filtré ---

export interface NotionEleve {
  id: number;
  titre: string;
  ordre: number;
  a_lecon_publiee: boolean;
  lecon_id: number | null;
  /** null si a_lecon_publiee est false (rien à qualifier). */
  lecon_est_gratuite: boolean | null;
  /** « gratuit » (tout), « premium » (le cours l'est) ou « mixte » ; null sans leçon publiée. */
  lecon_acces?: "gratuit" | "premium" | "mixte" | null;
}

export interface ChapitreEleve {
  id: number;
  titre: string;
  ordre: number;
  notions: NotionEleve[];
}

export interface ThemeEleve {
  id: number;
  titre: string;
  volume_horaire: number | null;
  ordre: number;
  chapitres: ChapitreEleve[];
}

export interface ProgrammeDetailEleve {
  id: number;
  matiere: MatiereInfo;
  niveau: NiveauInfo;
  serie: SerieInfo | null;
  libelle: string;
  presentation: string;
  themes: ThemeEleve[];
}

export function getProgrammeEleve(id: number): Promise<ProgrammeDetailEleve> {
  return apiRequest<ProgrammeDetailEleve>(`/api/eleve/programmes/${id}/`);
}

// --- GET /api/eleve/lecons/{id}/ : contenu complet ---
// Préparé ici ; utilisé à partir de l'étape "lecture de leçon" (app/eleve/lecons/[id]/).

export interface NotionContexteEleve {
  id: number;
  titre: string;
  chapitre: { id: number; titre: string };
  theme: { id: number; titre: string };
  programme: { id: number; libelle: string };
}

export interface ExerciceEleve {
  id: number;
  enonce: string;
  corrige: string;
  difficulte: "facile" | "moyen" | "difficile";
  ordre: number;
  /** Énoncé / corrigé verrouillés pour cet élève : le serveur les a VIDÉS (absents des anciennes copies hors-ligne). */
  enonce_verrouille?: boolean;
  corrige_verrouille?: boolean;
}

export interface VideoEleve {
  titre: string;
  url: string;
  description: string;
  ordre: number;
}

export interface RessourceEleve {
  titre: string;
  url: string;
  ordre: number;
}

export interface LeconEleve {
  id: number;
  titre: string;
  notion: NotionContexteEleve;
  histoire: string;
  objectifs_pedagogiques: string;
  prerequis_texte: string;
  /** Tronqué aux ~500 premiers caractères si `verrouille` est true — jamais
   * le cours complet dans ce cas (voir LeconEleveSerializer côté backend). */
  cours_redige: string;
  demonstrations: string;
  a_retenir: string;
  sujet_examen: string;
  /** Sections facultatives, vides si non renseignées ou si `verrouille`. Absentes
   * des copies hors-ligne anciennes : toujours lire avec un repli (`?? ""`). */
  simuler_pour_comprendre?: string;
  pour_aller_plus_loin?: string;
  exercices: ExerciceEleve[];
  videos: VideoEleve[];
  ressources: RessourceEleve[];
  /** true = contenu premium non accessible à cet élève : seuls titre,
   * objectifs, histoire et un aperçu de cours_redige sont renseignés,
   * tout le reste ci-dessus est vide/vidé PAR LE SERVEUR (pas un simple
   * masquage d'affichage). */
  verrouille: boolean;
  /** Droits par rubrique (voir lib/lecon/acces.ts). Absent des anciennes copies hors-ligne. */
  acces?: import("@/lib/lecon/acces").AccesLecon;
  /** La correction du sujet d'examen est verrouillée (le serveur n'a transmis que l'énoncé). */
  sujet_corrige_verrouille?: boolean;
}

/**
 * Leçon COMPLÈTE (toutes les rubriques en une réponse). Réservé au téléchargement volontaire pour la lecture
 * hors-ligne (lib/offlineStore.ts) : la page de lecture, elle, charge progressivement (voir plus bas).
 * Délai large : la réponse peut dépasser 1,5 Mo.
 */
export function getLeconEleve(id: number, options: { signal?: AbortSignal } = {}): Promise<LeconEleve> {
  return apiRequest<LeconEleve>(`/api/eleve/lecons/${id}/`, { signal: options.signal, delaiMaxMs: 90_000 });
}

// --- Chargement progressif de la page de lecture (voir programme/eleve_rubriques.py) ---

/** Délai maximal d'une requête de la page de lecture : au-delà, message d'erreur + « Réessayer », jamais d'attente infinie. */
export const DELAI_LECTURE_MS = 25_000;

export type CleRubrique = "pourquoi" | "prerequis" | "cours" | "a_retenir" | "demonstrations" | "examen" | "simuler" | "plus_loin";

export interface ExerciceCatalogue {
  id: number;
  ordre: number;
  difficulte: "facile" | "moyen" | "difficile";
  /** Lus dans l'énoncé par le serveur ; vides si l'énoncé n'a pas le format riche ou est verrouillé. */
  titre: string;
  duree: string;
  competences: string;
  a_corrige: boolean;
  enonce_verrouille: boolean;
  corrige_verrouille: boolean;
}

/** Ce que la page charge à l'ouverture : aucun texte de rubrique (hors objectifs), seulement de quoi dessiner le menu. */
export interface LeconResume {
  id: number;
  titre: string;
  notion: NotionContexteEleve;
  objectifs_pedagogiques: string;
  /** Pour chaque rubrique : a-t-elle du texte pour CET élève (vidée par le serveur si verrouillée) ? */
  presence: Record<CleRubrique, boolean>;
  verrouille: boolean;
  acces: import("@/lib/lecon/acces").AccesLecon;
  sujet_corrige_verrouille: boolean;
  /** Nombre de termes du glossaire de la leçon (rattachés ou cités) ; 0 = pas de rubrique Glossaire. */
  glossaire_nb?: number;
  exercices: ExerciceCatalogue[];
  videos: VideoEleve[];
  ressources: RessourceEleve[];
}

export interface RubriqueEleve {
  cle: CleRubrique;
  contenu: string;
  verrouille: boolean;
  sujet_corrige_verrouille?: boolean;
}

export interface EnonceExercice {
  id: number;
  enonce: string;
  enonce_verrouille: boolean;
  corrige_verrouille: boolean;
  a_corrige: boolean;
}

export interface CorrigeExercice {
  id: number;
  corrige: string;
}

interface OptionsLecture {
  signal?: AbortSignal;
}

export function getLeconResume(id: number, o: OptionsLecture = {}): Promise<LeconResume> {
  return apiRequest<LeconResume>(`/api/eleve/lecons/${id}/resume/`, { signal: o.signal, delaiMaxMs: DELAI_LECTURE_MS });
}

/** Terme du catalogue compact de la leçon : la définition complète s'ouvre à la demande (getTermeGlossaire). */
export interface TermeCatalogue {
  slug: string;
  terme: string;
  /** Phrase d'accroche (paragraphe « En clair »). */
  court: string;
  /** true : terme rattaché à CETTE leçon ; false : terme partagé, cité dans son texte. */
  propre: boolean;
}

export function getGlossaireLecon(id: number, o: OptionsLecture = {}): Promise<{ termes: TermeCatalogue[] }> {
  return apiRequest<{ termes: TermeCatalogue[] }>(`/api/eleve/lecons/${id}/glossaire/`, { signal: o.signal, delaiMaxMs: DELAI_LECTURE_MS });
}

export function getRubriqueEleve(id: number, cle: CleRubrique, o: OptionsLecture = {}): Promise<RubriqueEleve> {
  return apiRequest<RubriqueEleve>(`/api/eleve/lecons/${id}/rubriques/${cle}/`, { signal: o.signal, delaiMaxMs: DELAI_LECTURE_MS });
}

export function getEnonceExercice(id: number, exercice: number, o: OptionsLecture = {}): Promise<EnonceExercice> {
  return apiRequest<EnonceExercice>(`/api/eleve/lecons/${id}/exercices/${exercice}/`, { signal: o.signal, delaiMaxMs: DELAI_LECTURE_MS });
}

/** Correction : demandée UNIQUEMENT après une action explicite de l'élève ; le serveur répond 403 sans le droit. */
export function getCorrigeExercice(id: number, exercice: number, o: OptionsLecture = {}): Promise<CorrigeExercice> {
  return apiRequest<CorrigeExercice>(`/api/eleve/lecons/${id}/exercices/${exercice}/corrige/`, { signal: o.signal, delaiMaxMs: DELAI_LECTURE_MS });
}

// --- GET /api/eleve/mes-lecons/ : liste plate des leçons publiées de SA classe ---
// Utilisé par le dashboard pour la section "Dernières leçons". Paginé côté
// backend (DEFAULT_PAGINATION_CLASS) — on ne lit que la 1re page, largement
// suffisante pour un aperçu de 2-3 leçons.

interface ReponsePaginee<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface NotionListeEleve {
  id: number;
  titre: string;
}

export interface LeconListeEleve {
  id: number;
  titre: string;
  notion: NotionListeEleve;
  chemin: string;
}

export async function getMesLecons(): Promise<LeconListeEleve[]> {
  const page = await apiRequest<ReponsePaginee<LeconListeEleve>>("/api/eleve/mes-lecons/");
  return page.results;
}

// --- GET /api/eleve/glossaire/{slug}/ : un terme, pour la modale de définition ---
// Chargé à la demande (au clic sur un [[slug]] dans une leçon), pas préchargé
// en lot — voir components/eleve/ModaleTerme.tsx pour le choix et le cache.

export interface LeconLieeGlossaire {
  id: number;
  titre: string;
}

export interface TermeGlossaireEleve {
  terme: string;
  slug: string;
  definition: string;
  exemple: string;
  /** Exposé par le backend seulement si la leçon est publiée ET de la classe
   * de l'élève — null sinon (leçon en brouillon, autre classe, ou pas de lien). */
  lecon_liee: LeconLieeGlossaire | null;
}

export function getTermeGlossaire(slug: string): Promise<TermeGlossaireEleve> {
  return apiRequest<TermeGlossaireEleve>(`/api/eleve/glossaire/${slug}/`);
}

// --- GET/PATCH /api/eleve/profil/ : profil enrichi de l'élève connecté ---

export type GenreEleve = "F" | "M" | "autre";

export interface ProfilEleve {
  id: number;
  telephone: string;
  email: string | null;
  prenom: string;
  nom: string;
  role: Role;
  statut: Statut;
  niveau: string | null;
  serie: string | null;
  date_inscription: string;
  date_naissance: string | null;
  ecole: string | null;
  ville: string | null;
  genre: GenreEleve | null;
  photo_url: string | null;
}

export function getProfilEleve(): Promise<ProfilEleve> {
  return apiRequest<ProfilEleve>("/api/eleve/profil/");
}

export interface MajProfilEleveInput {
  /** Champ absent (undefined) = inchangé : il n'est pas envoyé et le serveur le conserve (voir lib/profil.ts). */
  date_naissance?: string;
  ecole?: string;
  ville?: string;
  genre?: GenreEleve | "";
  /** undefined = photo inchangée ; File = nouvelle photo à envoyer. */
  photo?: File;
}

/** PATCH /api/eleve/profil/ — multipart (voir apiRequestMultipart) : seul
 * moyen d'envoyer à la fois des champs texte et un fichier en un appel. */
export function majProfilEleve(payload: MajProfilEleveInput): Promise<ProfilEleve> {
  const formData = new FormData();
  if (payload.date_naissance !== undefined) formData.append("date_naissance", payload.date_naissance);
  if (payload.ecole !== undefined) formData.append("ecole", payload.ecole);
  if (payload.ville !== undefined) formData.append("ville", payload.ville);
  if (payload.genre !== undefined) formData.append("genre", payload.genre);
  if (payload.photo) formData.append("photo", payload.photo);

  return apiRequestMultipart<ProfilEleve>("/api/eleve/profil/", formData, "PATCH");
}

// --- POST /api/eleve/activer-carte/ : activation d'une carte Fahimta ---

export interface ActivationCarteReponse {
  message: string;
  /** Date ISO ("2026-10-25") de la nouvelle échéance d'abonnement. */
  abonnement_actif_jusqu_au: string;
}

/** Le backend accepte le code avec ou sans tirets/espaces, casse
 * indifférente — aucune normalisation nécessaire ici, elle est faite
 * côté serveur (voir comptes.cartes.normaliser_code). */
export function activerCarteFahimta(code: string): Promise<ActivationCarteReponse> {
  return apiRequest<ActivationCarteReponse>("/api/eleve/activer-carte/", {
    method: "POST",
    body: { code },
  });
}

// --- GET /api/eleve/mes-cartes/ : cartes reçues d'un vendeur ET/OU activées ---

export type StatutCarteRecue = "active" | "utilisee";

/** `code` EN CLAIR ici (contrairement à tous les endpoints admin/vendeur) :
 * c'est la carte de l'élève connecté, il a le droit de voir son propre code
 * pour l'activer (voir comptes.serializers.CarteRecueEleveSerializer).
 * `date_attribution` peut être null : une carte activée SANS être passée
 * par un vendeur (attribuee_a jamais renseigné) n'a pas de date d'attribution. */
export interface CarteRecueEleve {
  id: number;
  code: string;
  statut: StatutCarteRecue;
  duree_jours: number;
  date_attribution: string | null;
  date_activation: string | null;
}

export async function getMesCartes(): Promise<CarteRecueEleve[]> {
  const page = await apiRequest<ReponsePaginee<CarteRecueEleve>>("/api/eleve/mes-cartes/");
  return page.results;
}

// --- Paiement NITA : second moyen de créditer l'abonnement (avec les
// cartes Fahimta ci-dessus) — voir comptes.nita_views côté backend. ---

export interface PlanNita {
  id: string;
  label: string;
  montant: number;
  duree_jours: number;
}

/** Catalogue affiché côté front — un seul plan pour l'instant, MAIS le
 * backend (comptes.nita.PLANS_NITA) est déjà structuré pour en accueillir
 * d'autres (trimestriel, annuel…) sans changer la logique des endpoints,
 * seulement cette liste le jour venu. */
export const PLANS_NITA: readonly PlanNita[] = [
  { id: "mensuel", label: "Mensuel", montant: 2000, duree_jours: 30 },
];

/** État d'un paiement NITA côté FAHIMTA (voir comptes.models.PaiementNita.Statut). */
export type EtatPaiementNita = "en_attente" | "confirme" | "echoue" | "expire" | "annule" | "bloque" | "invalide";

export interface PaiementNitaApi {
  /** Référence à donner à l'élève — à saisir dans MYNITA. */
  reference: string;
  /** Identifiant de suivi Fahimta — à repasser tel quel à /nita/verifier/. */
  requestId: string;
  montant: number;
  duree_jours: number;
  etat: EtatPaiementNita;
  /** Date ISO au-delà de laquelle la référence n'est plus valable. */
  expire_le: string;
}

export interface InitierNitaReponse extends PaiementNitaApi {
  /** true : la référence en attente existante a été reprise (aucune nouvelle référence créée). */
  repris: boolean;
}

/** 503 si le paiement NITA est désactivé ; 502 si NITA est injoignable ; 409 si une génération est en cours. */
export function initierPaiementNita(plan: string): Promise<InitierNitaReponse> {
  return apiRequest<InitierNitaReponse>("/api/eleve/nita/initier/", {
    method: "POST",
    body: { plan },
  });
}

export interface EtatNitaReponse {
  /** false : le paiement NITA est désactivé (interrupteur serveur). */
  actif: boolean;
  /** Dernier paiement non confirmé de l'élève, à reprendre après un rechargement de page. */
  paiement: PaiementNitaApi | null;
}

export function lireEtatNita(): Promise<EtatNitaReponse> {
  return apiRequest<EtatNitaReponse>("/api/eleve/nita/etat/");
}

export interface VerifierNitaReponse {
  confirme: boolean;
  etat: EtatPaiementNita;
  message: string;
  /** Présent seulement si confirme === true. */
  abonnement_actif_jusqu_au?: string | null;
}

/** Ré-interroge activement NITA côté serveur (jamais un simple statut local) et crédite l'abonnement UNIQUEMENT si
 * NITA prouve le paiement — idempotent. Peut échouer (502) si NITA est injoignable, (503) si désactivé. */
export function verifierPaiementNita(requestId: string): Promise<VerifierNitaReponse> {
  return apiRequest<VerifierNitaReponse>("/api/eleve/nita/verifier/", {
    method: "POST",
    body: { requestId },
  });
}

export interface AnnulerNitaReponse {
  annule: boolean;
  etat: EtatPaiementNita;
  message: string;
}

/** Annule la référence non réglée APRÈS confirmation de NITA. 409 : déjà payé / état non reconnu / annulation non
 * confirmée (la réponse porte alors `detail` ou `message`) ; 502 : NITA injoignable ; 503 : désactivé. */
export function annulerPaiementNita(requestId: string): Promise<AnnulerNitaReponse> {
  return apiRequest<AnnulerNitaReponse>("/api/eleve/nita/annuler/", {
    method: "POST",
    body: { requestId },
  });
}

// --- POST /api/eleve/resoudre/ : réception + validation d'un exercice déposé ---

export interface DepotExerciceInput {
  programme: number;
  mode: "correction" | "professeur";
  enonce: string;
  fichiers: File[];
  /** Demande la LECTURE de l'énoncé par l'IA (jamais sa résolution). Ignorée
   * par le serveur tant que la fonction n'y est pas activée. */
  analyser?: boolean;
  /** Remarque de l'élève sur une lecture précédente (« la question 2 parle de x³ »). */
  correction?: string;
}

export type ConfianceLecture = "haute" | "moyenne" | "faible";
export type MatiereLue = "mathematiques" | "physique" | "chimie" | "svt" | "autre" | "indeterminee";

/** Énoncé reconnu par l'IA — une LECTURE, pas une solution. */
export interface AnalyseEnonce {
  lisible: boolean;
  matiere: { valeur: MatiereLue; confiance: ConfianceLecture };
  niveau: { valeur: string | null; confiance: ConfianceLecture };
  enonce: string;
  donnees: { libelle: string; valeur: string }[];
  formules: string[];
  questions: { numero: string; texte: string; incertain: boolean }[];
  figures: { description: string; page: number | null; exploitable: boolean }[];
  tableaux: { description: string; page: number | null; contenu: string | null }[];
  parties_incertaines: { page: number | null; extrait: string | null; probleme: string }[];
  remarques: string[];
  concordance_programme: "concorde" | "differente" | "indeterminee";
}

/** Réponse 200 : l'exercice est VALIDE, mais (voir `enregistre` / `traite`) ni
 * conservé ni résolu — ne jamais l'afficher comme tel. */
export interface DepotExerciceReponse {
  valide: boolean;
  enregistre: boolean;
  traite: boolean;
  analyse_disponible?: boolean;
  correction_disponible?: boolean;
  professeur_disponible?: boolean;
  analysee?: boolean;
  analyse?: AnalyseEnonce | null;
  analyse_depuis_cache?: boolean;
  message: string;
  recapitulatif: {
    programme: { id: number; matiere: string; libelle: string };
    mode: "correction" | "professeur";
    nb_fichiers: number;
    fichiers: { nom: string; type: string; taille: number }[];
    enonce_caracteres: number;
  };
}

/** Au-delà, l'envoi est abandonné avec un message (le serveur a lui-même un délai d'analyse de 120 à 180 s). */
export const DELAI_MAX_DEPOT_MS = 200_000;

/** multipart/form-data : `programme`, `mode`, `enonce`, puis chaque fichier
 * sous la même clé répétée `fichiers`. Aucun Content-Type posé à la main (le
 * navigateur ajoute le boundary — voir apiRequestMultipart). */
export function deposerExercice(payload: DepotExerciceInput): Promise<DepotExerciceReponse> {
  const formData = new FormData();
  formData.append("programme", String(payload.programme));
  formData.append("mode", payload.mode);
  formData.append("enonce", payload.enonce);
  if (payload.analyser) formData.append("analyser", "true");
  if (payload.correction) formData.append("correction", payload.correction);
  for (const fichier of payload.fichiers) formData.append("fichiers", fichier);

  // L'envoi lui-même est court ; si l'analyse est mise en file (202), on attend son résultat (voir lib/taches.ts).
  return apiRequestMultipart<DepotExerciceReponse | TacheAcceptee>("/api/eleve/resoudre/", formData, "POST", DELAI_MAX_DEPOT_MS).then((r) =>
    suivreSiTache<DepotExerciceReponse>(r),
  );
}

// --- POST /api/eleve/correction/ : correction complète (maths, pilote) ---

export type StatutVerification = "contradiction" | "calculs_verifies" | "partiellement_verifiee" | "non_verifiee";
export type StatutControle = "verifie" | "contradiction" | "non_verifie";
export type StatutQuestion = "verifiee" | "partiellement_verifiee" | "non_verifiee" | "contradiction";

export interface ControleCorrection {
  id: string;
  type: string;
  description: string;
  statut: StatutControle;
  /** true : une méthode confirme, l'autre contredit. */
  desaccord_methodes: boolean;
  methodes: { nom: string; statut: "ok" | "contradiction" | "indisponible"; detail: string }[];
}

/** Concordance entre la réponse RÉDIGÉE et le résultat CALCULÉ indépendamment à partir de l'énoncé (étape 9.1.1).
 * Distincte du « calcul vérifié » (contrôles SymPy / Wolfram) et indépendante de toute simulation. */
export type StatutConcordance = "verifiee" | "non_verifiee" | "contradiction";

export interface ConcordanceCorrection {
  statut: StatutConcordance;
  grandeur: string;
  /** Résultat calculé par le moteur (null s'il n'a pas pu être calculé de façon fiable). */
  attendu: string | null;
  /** Réponse rédigée telle qu'elle a été lue (null si elle n'a pas pu être interprétée). */
  annonce: string | null;
  detail: string;
  methodes: string[];
}

export interface QuestionCorrection {
  numero: string;
  enonce: string;
  etapes: { titre: string; explication: string; calcul: string }[];
  resultat: string;
  incertitudes: string[];
  statut: StatutQuestion;
  controles: ControleCorrection[];
  /** Tableau et courbe calculés par le serveur (SymPy) ; absent si la question ne traite ni variations ni extrema. */
  etude_fonction?: EtudeFonction | null;
  /** Concordance réponse rédigée / résultat calculé ; absent si la question n'est pas d'un type pris en charge. */
  concordance?: ConcordanceCorrection | null;
  /** Simulations interactives (développement local uniquement, étape 9.1) ; absent ou vide : correction seule. */
  simulations?: SimulationExercice[];
}

/** Correction structurée. `statut` ne vaut JAMAIS « démonstration vérifiée » : au mieux
 * « calculs_verifies » (seuls les calculs déclarés ont été recalculés). */
export interface CorrectionComplete {
  statut: StatutVerification;
  libelle_statut: string;
  resume_verification: { controles: number; verifies: number; contradictions: number; non_verifies: number; requetes_wolfram: number };
  donnees: { libelle: string; valeur: string }[];
  formules: string[];
  questions: QuestionCorrection[];
  conclusion: string;
  avertissements: string[];
}

export interface CorrectionReponse {
  correction: CorrectionComplete;
  correction_depuis_cache: boolean;
}

/** Envoie l'énoncé CONFIRMÉ (texte) : les documents ne sont pas relus. */
export function demanderCorrection(programme: number, analyse: AnalyseEnonce): Promise<CorrectionReponse> {
  return apiRequest<CorrectionReponse | TacheAcceptee>("/api/eleve/correction/", { method: "POST", body: { programme, analyse } }).then((r) =>
    suivreSiTache<CorrectionReponse>(r),
  );
}

// --- Professeur particulier IA (étape 7) : séance gérée côté serveur ---

export type VerificationMessage = "verifiee" | "non_verifiable" | "incertaine" | "illisible";

export interface MessageProfesseur {
  id: number;
  role: "prof" | "eleve";
  texte: string;
  type: string;
  verification: VerificationMessage | null;
  niveau: number | null;
}

/** État PUBLIC d'une séance : jamais le plan ni la réponse attendue. Le client ne
 * renvoie que `version` + son action ; l'historique reste côté serveur. */
export interface SeanceProfesseur {
  seance: string;
  version: number;
  expire_a: number | null;
  termine: boolean;
  etape_terminee: boolean;
  /** Courbe et tableau de la séance : fournis SEULEMENT une fois l'exercice terminé (ils donneraient les réponses). */
  etudes?: { question: string; etude: EtudeFonction }[];
  /** Simulations GeoGebra des questions TERMINÉES seulement, en version réduite (étape 9.2) : jamais la réponse d'une question non dévoilée. */
  simulations?: { question: string; simulation: SimulationExercice }[];
  progression: {
    question: number;
    nb_questions: number;
    etape: number;
    nb_etapes_question: number;
    etapes_terminees: number;
    nb_etapes_total: number;
    pourcentage: number;
  };
  question: { numero: string; enonce: string; objectif: string };
  etape: {
    consigne: string;
    indices_donnes: number;
    indices_max: number;
    tentatives: number;
    solution_disponible: boolean;
    conditions_solution: string;
    verifiable: boolean;
  };
  actions: { repondre: boolean; indice: boolean; explication: boolean; solution: boolean; suivante: boolean };
  messages: MessageProfesseur[];
  echanges_restants: number;
}

export interface SeanceReponse {
  seance: SeanceProfesseur;
  reprise?: boolean;
  meta_dev?: { tokens_entree: number; tokens_sortie: number; appels_ia: number };
}

export type TypeDemandeExplication = "incomprehension" | "autre_explication" | "exemple" | "pourquoi" | "question";

const BASE_PROFESSEUR = "/api/eleve/professeur/seances/";

export function demarrerSeanceProfesseur(programme: number, analyse: AnalyseEnonce): Promise<SeanceReponse> {
  return apiRequest<SeanceReponse | TacheAcceptee>(BASE_PROFESSEUR, { method: "POST", body: { programme, analyse } }).then((r) =>
    suivreSiTache<SeanceReponse>(r),
  );
}

function actionSeance(id: string, action: string, corps: Record<string, unknown>): Promise<SeanceReponse> {
  return apiRequest<SeanceReponse | TacheAcceptee>(`${BASE_PROFESSEUR}${encodeURIComponent(id)}/${action}/`, { method: "POST", body: corps }).then(
    (r) => suivreSiTache<SeanceReponse>(r),
  );
}

export const envoyerReponseProfesseur = (id: string, version: number, texte: string) =>
  actionSeance(id, "reponse", { version, texte });
export const demanderIndiceProfesseur = (id: string, version: number) => actionSeance(id, "indice", { version });
export const demanderExplicationProfesseur = (id: string, version: number, type: TypeDemandeExplication, texte = "") =>
  actionSeance(id, "explication", { version, type, texte });
export const voirSolutionProfesseur = (id: string, version: number) => actionSeance(id, "solution", { version });
export const etapeSuivanteProfesseur = (id: string, version: number) => actionSeance(id, "suivante", { version });


// --- GET /api/eleve/reprise/?programme=<id> : reprise après actualisation (lecture seule, aucun appel IA) ---

export interface RepriseReponse {
  /** Dernier énoncé lu pour ce programme, encore disponible (2 h). */
  analyse: AnalyseEnonce | null;
  lecture: TacheListee | null;
  correction: TacheListee | null;
  /** Séance fahimta ai en cours (historique autorisé, indices, compteur d'échanges). */
  seance: SeanceProfesseur | null;
}

export function getReprise(programme: number): Promise<RepriseReponse> {
  return apiRequest<RepriseReponse>(`/api/eleve/reprise/?programme=${encodeURIComponent(String(programme))}`);
}
