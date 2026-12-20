/**
 * Client HTTP typé pour l'API backend FAHIMTA (Django + JWT).
 *
 * Stockage des jetons : localStorage (clés ci-dessous). C'est le choix le
 * plus simple pour ce socle — des cookies httpOnly seraient plus sûrs
 * (protection XSS) mais demandent de la plomberie côté serveur Next.js/
 * Django (endpoint de set-cookie, CSRF, middleware). On garde localStorage
 * pour l'instant et on durcira plus tard si besoin.
 */

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8001"
).replace(/\/$/, "");

const ACCESS_TOKEN_KEY = "fahimta_access_token";
const REFRESH_TOKEN_KEY = "fahimta_refresh_token";

export const tokenStorage = {
  getAccess(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(ACCESS_TOKEN_KEY);
  },
  getRefresh(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(REFRESH_TOKEN_KEY);
  },
  set(access: string, refresh: string): void {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, access);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  },
  setAccess(access: string): void {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, access);
  },
  clear(): void {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

/** Erreur levée pour toute réponse HTTP non-2xx, avec le statut et le corps bruts. */
export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, message: string, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

/**
 * Cherche récursivement le premier message exploitable dans un corps
 * d'erreur DRF. Nécessaire car la forme varie : simple {"detail": "..."},
 * validation de champ {"champ": ["message"]}, ou une structure imbriquée
 * pour les listes d'items (ex. écriture d'une leçon avec ses exercices :
 * {"videos": {"0": {"url": ["Ce champ ne peut être vide."]}}}).
 */
function extractErrorMessage(data: unknown): string | null {
  if (typeof data === "string") return data;

  if (Array.isArray(data)) {
    for (const item of data) {
      const trouve = extractErrorMessage(item);
      if (trouve) return trouve;
    }
    return null;
  }

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    if (typeof record.detail === "string") return record.detail;
    if (typeof record.message === "string") return record.message;

    for (const value of Object.values(record)) {
      const trouve = extractErrorMessage(value);
      if (trouve) return trouve;
    }
  }

  return null;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** Ajoute le header Authorization: Bearer si un jeton existe. Défaut true. */
  auth?: boolean;
  /** Annulation par l'appelant (changement de rubrique, démontage) : la requête est abandonnée, l'erreur est un AbortError. */
  signal?: AbortSignal;
  /**
   * Délai maximal facultatif (ms). Sans lui, un serveur qui ne répond pas laisse l'appelant en attente indéfiniment.
   * Dépassé : ApiError de statut 0 avec `body = { delai: true }`. Les requêtes longues par nature (IA) n'en posent pas.
   */
  delaiMaxMs?: number;
}

/** Vrai si l'erreur est un délai dépassé ou une coupure réseau (statut 0), pas une réponse du serveur. */
export function estErreurReseau(error: unknown): boolean {
  return error instanceof ApiError && error.status === 0;
}

async function rawRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, signal, delaiMaxMs } = options;
  const headers: Record<string, string> = { "Content-Type": "application/json" };

  if (auth) {
    const access = tokenStorage.getAccess();
    if (access) headers.Authorization = `Bearer ${access}`;
  }

  // Annulation de l'appelant + délai maximal combinés dans un seul AbortController.
  const controleur = new AbortController();
  let delaiDepasse = false;
  const surAnnulationAppelant = () => controleur.abort();
  if (signal?.aborted) controleur.abort();
  else signal?.addEventListener("abort", surAnnulationAppelant, { once: true });
  const minuteur = delaiMaxMs
    ? setTimeout(() => {
        delaiDepasse = true;
        controleur.abort();
      }, delaiMaxMs)
    : null;

  let response: Response;
  let text: string;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controleur.signal,
    });
    text = await response.text();
  } catch (error) {
    if (delaiDepasse) throw new ApiError(0, "Le serveur met trop de temps à répondre.", { delai: true });
    if (signal?.aborted) throw error; // annulation voulue par l'appelant : on la laisse remonter telle quelle
    if (error instanceof TypeError) throw new ApiError(0, "Connexion impossible. Vérifie ton réseau.", { reseau: true });
    throw error;
  } finally {
    if (minuteur) clearTimeout(minuteur);
    signal?.removeEventListener("abort", surAnnulationAppelant);
  }
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // Corps non JSON (page d'erreur d'un relais, par exemple) : on garde le statut HTTP, jamais une exception opaque.
    if (response.ok) throw new ApiError(502, "Réponse invalide du serveur.", { corpsIllisible: true });
  }

  if (!response.ok) {
    const message = extractErrorMessage(data) ?? "Une erreur est survenue.";
    throw new ApiError(response.status, message, data);
  }

  return data as T;
}

let refreshPromise: Promise<string> | null = null;

/** Rafraîchit le jeton d'accès ; dédoublonne les appels concurrents. */
async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refresh = tokenStorage.getRefresh();
    if (!refresh) {
      throw new ApiError(401, "Session expirée.", null);
    }

    const data = await rawRequest<{ access: string }>("/api/auth/refresh/", {
      method: "POST",
      body: { refresh },
      auth: false,
    });
    tokenStorage.setAccess(data.access);
    return data.access;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

/**
 * Requête authentifiée avec retry automatique : si l'access token est
 * expiré (401), tente un refresh puis rejoue la requête une fois. Si le
 * refresh échoue, efface les jetons et propage l'erreur (à charge de
 * l'appelant, ex. useAuth, de déconnecter l'utilisateur).
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  try {
    return await rawRequest<T>(path, options);
  } catch (error) {
    const shouldRetry = error instanceof ApiError && error.status === 401 && options.auth !== false;
    if (!shouldRetry) throw error;

    try {
      await refreshAccessToken();
    } catch {
      tokenStorage.clear();
      throw error;
    }
    return rawRequest<T>(path, options);
  }
}

/**
 * Variante multipart/form-data de rawRequest (upload de fichier, ex. photo
 * de profil) : pas de Content-Type fixé à la main, le navigateur pose
 * lui-même l'en-tête avec le bon "boundary" — le définir ici l'aurait cassé.
 */
async function rawRequestMultipart<T>(
  path: string,
  formData: FormData,
  method: "POST" | "PATCH" | "PUT" = "PATCH",
  delaiMaxMs?: number
): Promise<T> {
  const headers: Record<string, string> = {};
  const access = tokenStorage.getAccess();
  if (access) headers.Authorization = `Bearer ${access}`;

  // Délai maximal facultatif : sans lui, un serveur qui ne répond jamais laisserait l'écran en attente indéfiniment.
  const controleur = delaiMaxMs ? new AbortController() : null;
  const minuteur = controleur ? setTimeout(() => controleur.abort(), delaiMaxMs) : null;

  let response: Response;
  let text: string;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { method, headers, body: formData, signal: controleur?.signal });
    text = await response.text();
  } finally {
    if (minuteur) clearTimeout(minuteur);
  }
  const data: unknown = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = extractErrorMessage(data) ?? "Une erreur est survenue.";
    throw new ApiError(response.status, message, data);
  }

  return data as T;
}

/** Équivalent multipart de apiRequest : même retry automatique sur un access token expiré. */
export async function apiRequestMultipart<T>(
  path: string,
  formData: FormData,
  method: "POST" | "PATCH" | "PUT" = "PATCH",
  delaiMaxMs?: number
): Promise<T> {
  try {
    return await rawRequestMultipart<T>(path, formData, method, delaiMaxMs);
  } catch (error) {
    const shouldRetry = error instanceof ApiError && error.status === 401;
    if (!shouldRetry) throw error;

    try {
      await refreshAccessToken();
    } catch {
      tokenStorage.clear();
      throw error;
    }
    return rawRequestMultipart<T>(path, formData, method, delaiMaxMs);
  }
}

/**
 * Variante "fichier binaire" de rawRequest (ex. export CSV) : un <a href>
 * classique ne peut pas poser de header Authorization, donc le fichier est
 * récupéré en Blob via fetch authentifié puis déclenché en téléchargement
 * côté appelant (voir lib/carteApi.ts, telechargerExportCsv) plutôt que
 * chargé directement dans le navigateur.
 */
async function rawRequestBlob(path: string): Promise<Blob> {
  const headers: Record<string, string> = {};
  const access = tokenStorage.getAccess();
  if (access) headers.Authorization = `Bearer ${access}`;

  const response = await fetch(`${API_BASE_URL}${path}`, { headers });

  if (!response.ok) {
    // Le corps d'une erreur est du JSON (DRF) même si la réponse de succès
    // est un CSV — on tente de le décoder pour un message utile, sans
    // planter si ce n'est pas du JSON valide (ex. page d'erreur HTML).
    const text = await response.text();
    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      // pas du JSON : on garde data = null, extractErrorMessage renverra
      // null et le message générique de secours sera utilisé.
    }
    const message = extractErrorMessage(data) ?? "Une erreur est survenue.";
    throw new ApiError(response.status, message, data);
  }

  return response.blob();
}

/** Équivalent Blob de apiRequest : même retry automatique sur un access token expiré. */
export async function apiRequestBlob(path: string): Promise<Blob> {
  try {
    return await rawRequestBlob(path);
  } catch (error) {
    const shouldRetry = error instanceof ApiError && error.status === 401;
    if (!shouldRetry) throw error;

    try {
      await refreshAccessToken();
    } catch {
      tokenStorage.clear();
      throw error;
    }
    return rawRequestBlob(path);
  }
}

/**
 * POST JSON dont la réponse est un flux Server-Sent Events (`data: {json}\n\n`).
 * Chaque message JSON décodé est passé à `surEvenement` au fur et à mesure.
 * Sert aux générations IA longues : le serveur envoie des octets en continu,
 * ce qui évite le H12 (30 s sans réponse) du routeur Heroku. Un refus avant
 * le flux (budget, clé...) reste une erreur HTTP JSON classique → ApiError.
 */
async function rawRequestFlux(
  path: string,
  body: unknown,
  surEvenement: (evenement: unknown) => void,
  signal?: AbortSignal
): Promise<void> {
  const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "text/event-stream, application/json;q=0.9" };
  const access = tokenStorage.getAccess();
  if (access) headers.Authorization = `Bearer ${access}`;

  const response = await fetch(`${API_BASE_URL}${path}`, { method: "POST", headers, body: JSON.stringify(body), signal });

  if (!response.ok || !response.body) {
    const text = await response.text();
    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      // pas du JSON (ex. page d'erreur du routeur) : message générique ci-dessous
    }
    throw new ApiError(response.status, extractErrorMessage(data) ?? "Une erreur est survenue.", data);
  }

  const lecteur = response.body.getReader();
  const decodeur = new TextDecoder("utf-8");
  let tampon = "";

  function traiterMessages(final: boolean) {
    const messages = tampon.split("\n\n");
    tampon = final ? "" : (messages.pop() ?? "");
    for (const message of messages) {
      for (const ligne of message.split("\n")) {
        // Les lignes ": ..." sont des commentaires (battements), ignorées.
        if (ligne.startsWith("data: ")) surEvenement(JSON.parse(ligne.slice(6)));
      }
    }
  }

  for (;;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    tampon += decodeur.decode(value, { stream: true });
    traiterMessages(false);
  }
  tampon += decodeur.decode();
  traiterMessages(true);
}

/** Équivalent flux de apiRequest : même retry automatique sur un access token expiré. */
export async function apiRequestFlux(
  path: string,
  body: unknown,
  surEvenement: (evenement: unknown) => void,
  signal?: AbortSignal
): Promise<void> {
  try {
    return await rawRequestFlux(path, body, surEvenement, signal);
  } catch (error) {
    const shouldRetry = error instanceof ApiError && error.status === 401;
    if (!shouldRetry) throw error;

    try {
      await refreshAccessToken();
    } catch {
      tokenStorage.clear();
      throw error;
    }
    return rawRequestFlux(path, body, surEvenement, signal);
  }
}

// --- Types du domaine ---

export type Role = "eleve" | "enseignant" | "admin" | "partenaire" | "vendeur";
export type Statut = "en_attente" | "actif" | "rejete" | "suspendu";

export interface NiveauInfo {
  id: number;
  nom: string;
}

export interface SerieInfo {
  id: number;
  nom: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  role: Role;
  prenom: string;
  nom: string;
  statut: Statut;
  niveau: NiveauInfo | null;
  serie: SerieInfo | null;
  doit_changer_mdp: boolean;
}

export interface MeResponse {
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
  photo_url: string | null;
  a_un_abonnement_actif: boolean;
  /** Date ISO ("2026-10-25") de fin d'abonnement, ou null si jamais abonné. */
  abonnement_actif_jusqu_au: string | null;
  /** true après une réinitialisation par un admin : changement obligatoire. */
  doit_changer_mdp: boolean;
}

// --- Cascade Cycle → Niveau → Série (formulaire d'inscription, public) ---

export interface ClasseNiveau {
  id: number;
  nom: string;
  series: SerieInfo[];
}

export interface ClasseCycle {
  id: number;
  nom: string;
  niveaux: ClasseNiveau[];
}

// --- Inscription élève (formulaire /register, public) ---

export interface InscriptionInput {
  prenom: string;
  nom: string;
  telephone: string;
  email?: string;
  password: string;
  password2: string;
  /** ID de Niveau (PK entière — voir getClasses()). */
  niveau: number;
  /** ID de Serie — omis si le niveau choisi n'a pas de série. */
  serie?: number;
}

export interface InscriptionUtilisateur {
  prenom: string;
  nom: string;
  telephone: string;
  classe: string | null;
  statut: Statut;
}

export interface InscriptionResponse {
  message: string;
  utilisateur: InscriptionUtilisateur;
}

// --- Endpoints ---

export function login(telephone: string, password: string): Promise<LoginResponse> {
  return rawRequest<LoginResponse>("/api/auth/login/", {
    method: "POST",
    body: { telephone, password },
    auth: false,
  });
}

interface MotDePasseModifieResponse {
  message: string;
  access: string;
  refresh: string;
}

/**
 * Changement FORCÉ (après réinitialisation par un admin). Le backend invalide les anciens jetons et en renvoie de
 * nouveaux : on les enregistre pour que l'appareil courant reste connecté.
 */
export async function changerMotDePasse(nouveauMotDePasse: string): Promise<{ message: string }> {
  const data = await apiRequest<MotDePasseModifieResponse>("/api/auth/changer-mot-de-passe/", {
    method: "POST",
    body: { nouveau_mot_de_passe: nouveauMotDePasse },
  });
  if (data.access && data.refresh) tokenStorage.set(data.access, data.refresh);
  return { message: data.message };
}

/**
 * Changement VOLONTAIRE depuis « Mon profil » : mot de passe actuel obligatoire. Aucun champ « doit changer » n'est
 * envoyé. Les autres appareils sont déconnectés ; les nouveaux jetons gardent celui-ci connecté.
 */
export async function modifierMotDePasse(entree: {
  motDePasseActuel: string;
  nouveauMotDePasse: string;
  confirmation: string;
}): Promise<{ message: string }> {
  const data = await apiRequest<MotDePasseModifieResponse>("/api/auth/modifier-mot-de-passe/", {
    method: "POST",
    body: {
      mot_de_passe_actuel: entree.motDePasseActuel,
      nouveau_mot_de_passe: entree.nouveauMotDePasse,
      confirmation: entree.confirmation,
    },
  });
  if (data.access && data.refresh) tokenStorage.set(data.access, data.refresh);
  return { message: data.message };
}

/** Mot de passe oublié, étape 1 : demande du code SMS. Réponse neutre, quel que soit le numéro. */
export function demanderCodeMotDePasse(telephone: string): Promise<{ message: string; delai_renvoi_secondes: number }> {
  return rawRequest("/api/auth/mot-de-passe-oublie/demander/", { method: "POST", body: { telephone }, auth: false });
}

/** Étape 2 : vérification du code ; renvoie une autorisation temporaire à usage unique (gardée en mémoire seulement). */
export function verifierCodeMotDePasse(telephone: string, code: string): Promise<{ autorisation: string; expire_dans_secondes: number }> {
  return rawRequest("/api/auth/mot-de-passe-oublie/verifier/", { method: "POST", body: { telephone, code }, auth: false });
}

/** Étape 3 : nouveau mot de passe. Aucune connexion automatique. */
export function reinitialiserMotDePasse(entree: {
  telephone: string;
  autorisation: string;
  nouveauMotDePasse: string;
  confirmation: string;
}): Promise<{ message: string }> {
  return rawRequest("/api/auth/mot-de-passe-oublie/reinitialiser/", {
    method: "POST",
    auth: false,
    body: {
      telephone: entree.telephone,
      autorisation: entree.autorisation,
      nouveau_mot_de_passe: entree.nouveauMotDePasse,
      confirmation: entree.confirmation,
    },
  });
}

export function fetchMe(): Promise<MeResponse> {
  return apiRequest<MeResponse>("/api/auth/me/");
}

/** GET /api/auth/classes/ — hiérarchie Cycle→Niveau→Série, publique (aucune
 * authentification requise : sert le formulaire d'inscription lui-même). */
export function getClasses(): Promise<ClasseCycle[]> {
  return rawRequest<ClasseCycle[]>("/api/auth/classes/", { auth: false });
}

/** POST /api/auth/register/ — inscription élève, compte en_attente. Public. */
export function inscrireEleve(payload: InscriptionInput): Promise<InscriptionResponse> {
  return rawRequest<InscriptionResponse>("/api/auth/register/", {
    method: "POST",
    body: payload,
    auth: false,
  });
}
