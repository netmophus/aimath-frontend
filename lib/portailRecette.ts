/**
 * Portail d'accès à la RECETTE (Softlink) : un mot de passe devant TOUT le site, y compris le relais /api.
 *
 * Pourquoi pas l'authentification HTTP basique de Coolify : le frontend envoie déjà `Authorization: Bearer`,
 * qui écraserait les identifiants basiques sur chaque appel d'API.
 *
 * Inactif sans `RECETTE_MOT_DE_PASSE` (Heroku et développement : aucun changement). Le cookie ne contient
 * jamais le mot de passe, seulement une empreinte HMAC ; il est HttpOnly donc invisible du JavaScript.
 */
export const NOM_COOKIE = "fahimta_recette";
export const CHEMIN_ACCES = "/acces-recette";
export const LONGUEUR_MINIMALE = 16;

const ENC = new TextEncoder();

export async function jetonRecette(motDePasse: string): Promise<string> {
  const cle = await crypto.subtle.importKey("raw", ENC.encode(motDePasse), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", cle, ENC.encode("fahimta-recette-v1"));
  return Array.from(new Uint8Array(signature), (o) => o.toString(16).padStart(2, "0")).join("");
}

/** Comparaison en temps constant de deux chaînes (empreintes de même longueur en pratique). */
export function egalConstant(a: string, b: string): boolean {
  const x = ENC.encode(a);
  const y = ENC.encode(b);
  let ecart = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) ecart |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return ecart === 0;
}

/** Chemins servis sans mot de passe : la page d'accès, les fichiers statiques et le repli des images. */
export function cheminExempte(chemin: string): boolean {
  return (
    chemin === CHEMIN_ACCES ||
    chemin.startsWith("/_next/static/") ||
    chemin.startsWith("/_next/image") ||
    chemin.startsWith("/images/") ||
    chemin === "/favicon.ico"
  );
}

export type Decision = "passer" | "connexion" | "refuser";

/**
 * `passer` : accès libre ; `connexion` : page (GET) → redirection vers le formulaire ;
 * `refuser` : appel d'API ou méthode non-GET → 401 sans détail.
 */
export async function decider(
  chemin: string,
  methode: string,
  cookie: string | undefined,
  motDePasse: string | undefined,
): Promise<Decision> {
  if (!motDePasse) return "passer"; // portail non configuré : aucun effet
  if (cheminExempte(chemin)) return "passer";
  if (cookie && egalConstant(cookie, await jetonRecette(motDePasse))) return "passer";
  const navigation = methode === "GET" && !chemin.startsWith("/api/");
  return navigation ? "connexion" : "refuser";
}
