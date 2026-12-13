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
