/**
 * Verrou d'accès de la recette : le backend de recette n'accepte que les requêtes portant cet en-tête
 * (voir config/acces_recette.py côté Django). La clé vient de BACKEND_ACCESS_KEY (variable d'exécution,
 * jamais NEXT_PUBLIC_*, donc jamais envoyée au navigateur). Absente = aucun en-tête (production Heroku).
 */
export const ENTETE_ACCES_RECETTE = "x-fahimta-acces";

export function appliquerAccesRecette(entetes: Headers, cle: string | undefined): void {
  entetes.delete(ENTETE_ACCES_RECETTE); // jamais une valeur fournie par le navigateur
  const valeur = (cle ?? "").trim();
  if (valeur) entetes.set(ENTETE_ACCES_RECETTE, valeur);
}

/**
 * Appel du backend par le réseau Docker interne (ex. http://<alias>:8000) : Django attend pourtant son nom public
 * dans `Host` (ALLOWED_HOSTS) et une requête déjà en HTTPS (SECURE_SSL_REDIRECT, via X-Forwarded-Proto). Ces valeurs
 * viennent de BACKEND_HOST_HEADER (variable serveur, jamais fournie par le navigateur). Un nom d'hôte seul est exigé.
 * Absente = aucun changement (Heroku, développement).
 */
export function appliquerHoteBackend(entetes: Headers, hote: string | undefined): void {
  const valeur = (hote ?? "").trim();
  if (!/^[A-Za-z0-9.-]+(:\d{1,5})?$/.test(valeur)) return;
  entetes.set("host", valeur);
  entetes.set("x-forwarded-host", valeur);
  entetes.set("x-forwarded-proto", "https");
}
