/**
 * Bloc ```labo-champ-electrique : laboratoire commun « Mouvement de particules chargées dans un champ électrique uniforme »
 * (Physique Terminale C leçon 98 et Terminale D leçon 97 : un seul laboratoire, une seule directive). Directives facultatives :
 *  - "onglet: champ | force | acceleration | deviation | ecran | oscillographe" (module affiché à l'ouverture, « champ » par défaut) ;
 *  - "constantes: exactes | ecole" (valeurs exactes par défaut ; « ecole » = valeurs arrondies de cours, jamais mélangées).
 * Même principe que lib/laboPesanteur.ts.
 */

export class LaboChampElectriqueSyntaxeError extends Error {}

export const ONGLETS_CHAMP = ["champ", "force", "acceleration", "deviation", "ecran", "oscillographe"] as const;
export type OngletChamp = (typeof ONGLETS_CHAMP)[number];

export const JEUX_CHAMP = ["exactes", "ecole"] as const;
export type JeuChamp = (typeof JEUX_CHAMP)[number];

export interface LaboChampElectriqueData {
  onglet: OngletChamp;
  constantes: JeuChamp;
}

export function parserBlocLaboChampElectrique(source: string): LaboChampElectriqueData {
  let onglet: OngletChamp = "champ";
  let constantes: JeuChamp = "exactes";
  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboChampElectriqueSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle === "onglet") {
      if (!(ONGLETS_CHAMP as readonly string[]).includes(valeur)) {
        throw new LaboChampElectriqueSyntaxeError(`Onglet inconnu : « ${valeur} » (attendu : ${ONGLETS_CHAMP.join(", ")}).`);
      }
      onglet = valeur as OngletChamp;
    } else if (cle === "constantes") {
      if (!(JEUX_CHAMP as readonly string[]).includes(valeur)) {
        throw new LaboChampElectriqueSyntaxeError(`Jeu de constantes inconnu : « ${valeur} » (attendu : ${JEUX_CHAMP.join(", ")}).`);
      }
      constantes = valeur as JeuChamp;
    } else {
      throw new LaboChampElectriqueSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet, constantes).`);
    }
  }
  return { onglet, constantes };
}

/** Gabarit inséré par « + Insérer le labo Champ électrique » (éditeur d'administration, rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_CHAMP_ELECTRIQUE = "\n\n```labo-champ-electrique\nonglet: champ\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-champ-electrique ? (évite l'insertion en double). */
export function contientLaboChampElectrique(valeur: string): boolean {
  return /^\s*```labo-champ-electrique\b/m.test(valeur);
}
