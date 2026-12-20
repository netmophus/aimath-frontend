/**
 * Chargement progressif de la page de lecture : cache mémoire, dédoublonnage des requêtes concurrentes, annulation
 * des requêtes devenues inutiles, et messages d'erreur compréhensibles. Logique pure (sans React), testée.
 *
 * Le cache vit en mémoire de l'onglet (jamais dans localStorage : il peut contenir du contenu soumis aux droits). Sa clé
 * porte l'identifiant de session de l'élève et son état d'abonnement : un changement d'élève ou d'abonnement (paiement,
 * expiration) ne peut donc jamais réutiliser un contenu obtenu avec d'autres droits. Durée de vie limitée : une leçon
 * modifiée par l'équipe pédagogique apparaît au plus tard après DUREE_CACHE_MS.
 */

import { ApiError, estErreurReseau } from "@/lib/api";
import { journaliser } from "@/lib/journalTechnique";

export const DUREE_CACHE_MS = 10 * 60 * 1000;
const MAX_ENTREES = 80;

interface EntreeCache<T> {
  valeur: T;
  expire: number;
}

interface EnVol<T> {
  promesse: Promise<T>;
  controleur: AbortController;
  abonnes: number;
}

const cache = new Map<string, EntreeCache<unknown>>();
const enVol = new Map<string, EnVol<unknown>>();

/** Lecture synchrone : valeur en cache non expirée, sinon undefined. */
export function lireCache<T>(cle: string): T | undefined {
  const e = cache.get(cle);
  if (!e) return undefined;
  if (e.expire < Date.now()) {
    cache.delete(cle);
    return undefined;
  }
  return e.valeur as T;
}

function ecrireCache<T>(cle: string, valeur: T): void {
  if (cache.size >= MAX_ENTREES) {
    const plusAncienne = cache.keys().next().value;
    if (plusAncienne !== undefined) cache.delete(plusAncienne);
  }
  cache.set(cle, { valeur, expire: Date.now() + DUREE_CACHE_MS });
}

/** Vide tout le cache (déconnexion, changement d'abonnement) ou seulement les clés commençant par `prefixe`. */
export function viderCache(prefixe?: string): void {
  if (!prefixe) {
    cache.clear();
    return;
  }
  for (const k of [...cache.keys()]) if (k.startsWith(prefixe)) cache.delete(k);
}

/**
 * Charge `cle` : cache, sinon requête partagée avec les autres demandeurs de la même clé. La requête réseau n'est
 * abandonnée que lorsque TOUS ses demandeurs ont annulé (changement de rubrique, démontage). Les erreurs ne sont
 * jamais mises en cache : « Réessayer » relance réellement la requête.
 */
export function charger<T>(cle: string, requete: (signal: AbortSignal) => Promise<T>, signal?: AbortSignal): Promise<T> {
  const enCache = lireCache<T>(cle);
  if (enCache !== undefined) return Promise.resolve(enCache);

  let vol = enVol.get(cle) as EnVol<T> | undefined;
  if (!vol) {
    const controleur = new AbortController();
    const debut = performance.now();
    const promesse = requete(controleur.signal)
      .then((valeur) => {
        ecrireCache(cle, valeur);
        const ms = Math.round(performance.now() - debut);
        if (ms > 3000) journaliser("lent", { cle, ms });
        return valeur;
      })
      .catch((erreur: unknown) => {
        if (!controleur.signal.aborted) {
          journaliser("erreur-chargement", {
            cle,
            statut: erreur instanceof ApiError ? erreur.status : null,
            delai: erreur instanceof ApiError && typeof erreur.body === "object" && erreur.body !== null && "delai" in erreur.body,
            ms: Math.round(performance.now() - debut),
          });
        }
        throw erreur;
      })
      .finally(() => {
        if (enVol.get(cle) === (vol as EnVol<unknown>)) enVol.delete(cle);
      });
    vol = { promesse, controleur, abonnes: 0 };
    enVol.set(cle, vol as EnVol<unknown>);
  }

  const courant = vol;
  courant.abonnes += 1;
  return new Promise<T>((resolve, reject) => {
    let termine = false;
    const quitter = () => {
      if (termine) return;
      termine = true;
      courant.abonnes -= 1;
      if (courant.abonnes <= 0) {
        courant.controleur.abort();
        if (enVol.get(cle) === (courant as EnVol<unknown>)) enVol.delete(cle);
      }
      reject(new DOMException("Annulé", "AbortError"));
    };
    if (signal?.aborted) return quitter();
    signal?.addEventListener("abort", quitter, { once: true });
    courant.promesse.then(
      (v) => {
        if (termine) return;
        termine = true;
        signal?.removeEventListener("abort", quitter);
        resolve(v);
      },
      (e) => {
        if (termine) return;
        termine = true;
        signal?.removeEventListener("abort", quitter);
        reject(e);
      }
    );
  });
}

export function estAnnulation(erreur: unknown): boolean {
  return erreur instanceof DOMException && erreur.name === "AbortError";
}

export interface ErreurAffichable {
  message: string;
  /** Réessayer a un sens (erreur réseau, délai, serveur) ; faux pour 401/403/404, que relancer ne résout pas. */
  reessayable: boolean;
  statut: number | null;
}

/** Message compréhensible par un élève pour toute erreur de chargement. */
export function erreurAffichable(erreur: unknown): ErreurAffichable {
  if (erreur instanceof ApiError) {
    const s = erreur.status;
    if (s === 0) {
      const delai = typeof erreur.body === "object" && erreur.body !== null && "delai" in erreur.body;
      return {
        message: delai
          ? "Le chargement prend trop de temps. Vérifie ta connexion, puis réessaie."
          : "Connexion impossible. Vérifie ton réseau, puis réessaie.",
        reessayable: true,
        statut: 0,
      };
    }
    if (s === 401) return { message: "Ta session a expiré. Reconnecte-toi pour continuer.", reessayable: false, statut: s };
    if (s === 403) return { message: "Ce contenu est réservé aux abonnés.", reessayable: false, statut: s };
    if (s === 404) return { message: "Ce contenu n'est pas disponible.", reessayable: false, statut: s };
    if (s === 429) return { message: "Trop de demandes. Attends quelques secondes, puis réessaie.", reessayable: true, statut: s };
    if (s >= 500) return { message: "Le serveur rencontre un problème. Réessaie dans un instant.", reessayable: true, statut: s };
    return { message: erreur.message || "Une erreur est survenue.", reessayable: true, statut: s };
  }
  return { message: "Une erreur est survenue pendant le chargement.", reessayable: true, statut: null };
}

export { estErreurReseau };
