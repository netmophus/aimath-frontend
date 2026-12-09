/**
 * Bloc ```labo-pesanteur : Laboratoire de pesanteur (Physique Terminale D, leçon 71 ; Terminale C, leçon 96). Directives
 * facultatives :
 *  - "onglet: gravitation | champ | satellites | chute | vertical | projectile" (expérience affichée à l'ouverture,
 *    « gravitation » par défaut) ;
 *  - "constantes: td | tc" (jeu de constantes, « td » par défaut = comportement historique de la leçon 71 ; « tc » = constantes
 *    du cours de Terminale C, voir MODELE_TC dans lib/pesanteur.ts).
 * Même principe que lib/laboCinematique.ts.
 */

export class LaboPesanteurSyntaxeError extends Error {}

export const ONGLETS_PESANTEUR = ["gravitation", "champ", "satellites", "chute", "vertical", "projectile"] as const;
export type OngletPesanteur = (typeof ONGLETS_PESANTEUR)[number];

export const JEUX_CONSTANTES = ["td", "tc"] as const;
export type JeuConstantes = (typeof JEUX_CONSTANTES)[number];

export interface LaboPesanteurData {
  onglet: OngletPesanteur;
  constantes: JeuConstantes;
}

export function parserBlocLaboPesanteur(source: string): LaboPesanteurData {
  let onglet: OngletPesanteur = "gravitation";
  let constantes: JeuConstantes = "td";
  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboPesanteurSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle === "onglet") {
      if (!(ONGLETS_PESANTEUR as readonly string[]).includes(valeur)) {
        throw new LaboPesanteurSyntaxeError(`Onglet inconnu : « ${valeur} » (attendu : ${ONGLETS_PESANTEUR.join(", ")}).`);
      }
      onglet = valeur as OngletPesanteur;
    } else if (cle === "constantes") {
      if (!(JEUX_CONSTANTES as readonly string[]).includes(valeur)) {
        throw new LaboPesanteurSyntaxeError(`Jeu de constantes inconnu : « ${valeur} » (attendu : ${JEUX_CONSTANTES.join(", ")}).`);
      }
      constantes = valeur as JeuConstantes;
    } else {
      throw new LaboPesanteurSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet, constantes).`);
    }
  }
  return { onglet, constantes };
}

/** Gabarit inséré par « + Insérer le labo Pesanteur » (éditeur d'administration, rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_PESANTEUR = "\n\n```labo-pesanteur\nonglet: gravitation\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-pesanteur ? (évite l'insertion en double). */
export function contientLaboPesanteur(valeur: string): boolean {
  return /^\s*```labo-pesanteur\b/m.test(valeur);
}
