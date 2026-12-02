/**
 * Bloc ```labo-pesanteur : Laboratoire de pesanteur (Physique Terminale D, leçon 71). Une seule directive facultative :
 * "onglet: gravitation | champ | satellites | chute | vertical | projectile" (expérience affichée à l'ouverture,
 * « gravitation » par défaut). Même principe que lib/laboCinematique.ts.
 */

export class LaboPesanteurSyntaxeError extends Error {}

export const ONGLETS_PESANTEUR = ["gravitation", "champ", "satellites", "chute", "vertical", "projectile"] as const;
export type OngletPesanteur = (typeof ONGLETS_PESANTEUR)[number];

export interface LaboPesanteurData {
  onglet: OngletPesanteur;
}

export function parserBlocLaboPesanteur(source: string): LaboPesanteurData {
  let onglet: OngletPesanteur = "gravitation";
  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboPesanteurSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle !== "onglet") throw new LaboPesanteurSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet).`);
    if (!(ONGLETS_PESANTEUR as readonly string[]).includes(valeur)) {
      throw new LaboPesanteurSyntaxeError(`Onglet inconnu : « ${valeur} » (attendu : ${ONGLETS_PESANTEUR.join(", ")}).`);
    }
    onglet = valeur as OngletPesanteur;
  }
  return { onglet };
}

/** Gabarit inséré par « + Insérer le labo Pesanteur » (éditeur d'administration, rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_PESANTEUR = "\n\n```labo-pesanteur\nonglet: gravitation\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-pesanteur ? (évite l'insertion en double). */
export function contientLaboPesanteur(valeur: string): boolean {
  return /^\s*```labo-pesanteur\b/m.test(valeur);
}
