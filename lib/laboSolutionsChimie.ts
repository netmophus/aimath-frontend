/**
 * Bloc ```labo-solutions-chimie : laboratoire « Solutions aqueuses » (chimie, leçon 72, Terminales C et D).
 * Directives facultatives :
 *  - "experience: N" (1 à 18, 1 par défaut) ;
 *  - "mode: explorer | comprendre | guidee | defis" (explorer par défaut).
 * Lignes vides et lignes commençant par # ignorées. Même principe que lib/laboChampElectrique.ts.
 */

export class LaboSolutionsChimieSyntaxeError extends Error {}

export const MODES_SOLUTIONS = ["explorer", "comprendre", "guidee", "defis"] as const;
export type ModeSolutions = (typeof MODES_SOLUTIONS)[number];
export const NB_EXPERIENCES_SOLUTIONS = 18;

export interface LaboSolutionsChimieData {
  experience: number;
  mode: ModeSolutions;
}

export function parserBlocLaboSolutionsChimie(source: string): LaboSolutionsChimieData {
  let experience = 1;
  let mode: ModeSolutions = "explorer";
  for (const ligneBrute of String(source ?? "").split(/\r?\n/)) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboSolutionsChimieSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle === "experience" || cle === "expérience") {
      if (!/^\d+$/.test(valeur) || Number(valeur) < 1 || Number(valeur) > NB_EXPERIENCES_SOLUTIONS) {
        throw new LaboSolutionsChimieSyntaxeError(`Numéro d'expérience invalide : « ${valeur} » (attendu : un entier de 1 à ${NB_EXPERIENCES_SOLUTIONS}).`);
      }
      experience = Number(valeur);
    } else if (cle === "mode") {
      if (!(MODES_SOLUTIONS as readonly string[]).includes(valeur)) {
        throw new LaboSolutionsChimieSyntaxeError(`Mode inconnu : « ${valeur} » (attendu : ${MODES_SOLUTIONS.join(", ")}).`);
      }
      mode = valeur as ModeSolutions;
    } else {
      throw new LaboSolutionsChimieSyntaxeError(`Directive inconnue : « ${cle} » (attendu : experience, mode).`);
    }
  }
  return { experience, mode };
}

/** Gabarit inséré dans l'éditeur d'administration (rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_SOLUTIONS_CHIMIE = "\n\n```labo-solutions-chimie\nexperience: 1\nmode: explorer\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-solutions-chimie ? */
export function contientLaboSolutionsChimie(valeur: string): boolean {
  return /^\s*```labo-solutions-chimie\b/m.test(valeur);
}
