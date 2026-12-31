/**
 * Bloc ```labo-couples-acide-base : laboratoire « Couples acide-base » (chimie, leçons 104 et 103, Terminales C et D).
 * Directives facultatives :
 *  - "experience: N" (1 à 18, 1 par défaut) ;
 *  - "mode: explorer | comprendre | guidee | defis" (explorer par défaut).
 * Lignes vides et lignes commençant par # ignorées. Même principe que lib/laboChampElectrique.ts.
 */

export class LaboCouplesSyntaxeError extends Error {}

export const MODES_COUPLES = ["explorer", "comprendre", "guidee", "defis"] as const;
export type ModeCouples = (typeof MODES_COUPLES)[number];
export const NB_EXPERIENCES_COUPLES = 18;

export interface LaboCouplesData {
  experience: number;
  mode: ModeCouples;
}

export function parserBlocLaboCouples(source: string): LaboCouplesData {
  let experience = 1;
  let mode: ModeCouples = "explorer";
  for (const ligneBrute of String(source ?? "").split(/\r?\n/)) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboCouplesSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle === "experience" || cle === "expérience") {
      if (!/^\d+$/.test(valeur) || Number(valeur) < 1 || Number(valeur) > NB_EXPERIENCES_COUPLES) {
        throw new LaboCouplesSyntaxeError(`Numéro d'expérience invalide : « ${valeur} » (attendu : un entier de 1 à ${NB_EXPERIENCES_COUPLES}).`);
      }
      experience = Number(valeur);
    } else if (cle === "mode") {
      if (!(MODES_COUPLES as readonly string[]).includes(valeur)) {
        throw new LaboCouplesSyntaxeError(`Mode inconnu : « ${valeur} » (attendu : ${MODES_COUPLES.join(", ")}).`);
      }
      mode = valeur as ModeCouples;
    } else {
      throw new LaboCouplesSyntaxeError(`Directive inconnue : « ${cle} » (attendu : experience, mode).`);
    }
  }
  return { experience, mode };
}

/** Gabarit inséré dans l'éditeur d'administration (rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_COUPLES = "\n\n```labo-couples-acide-base\nexperience: 1\nmode: explorer\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-couples-acide-base ? */
export function contientLaboCouples(valeur: string): boolean {
  return /^\s*```labo-couples-acide-base\b/m.test(valeur);
}
