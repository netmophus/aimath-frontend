/**
 * Bloc ```labo-reaction-acide-base : laboratoire « Réaction acide-base » (chimie, leçons 105 et 106, Terminales C et D).
 * Directives facultatives :
 *  - "experience: N" (1 à 18, 1 par défaut) ;
 *  - "mode: explorer | comprendre | guidee | defis" (explorer par défaut).
 * Lignes vides et lignes commençant par # ignorées. Même principe que lib/laboChampElectrique.ts.
 */

export class LaboReactionSyntaxeError extends Error {}

export const MODES_REACTION = ["explorer", "comprendre", "guidee", "defis"] as const;
export type ModeReaction = (typeof MODES_REACTION)[number];
export const NB_EXPERIENCES_REACTION = 18;

export interface LaboReactionData {
  experience: number;
  mode: ModeReaction;
}

export function parserBlocLaboReaction(source: string): LaboReactionData {
  let experience = 1;
  let mode: ModeReaction = "explorer";
  for (const ligneBrute of String(source ?? "").split(/\r?\n/)) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboReactionSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle === "experience" || cle === "expérience") {
      if (!/^\d+$/.test(valeur) || Number(valeur) < 1 || Number(valeur) > NB_EXPERIENCES_REACTION) {
        throw new LaboReactionSyntaxeError(`Numéro d'expérience invalide : « ${valeur} » (attendu : un entier de 1 à ${NB_EXPERIENCES_REACTION}).`);
      }
      experience = Number(valeur);
    } else if (cle === "mode") {
      if (!(MODES_REACTION as readonly string[]).includes(valeur)) {
        throw new LaboReactionSyntaxeError(`Mode inconnu : « ${valeur} » (attendu : ${MODES_REACTION.join(", ")}).`);
      }
      mode = valeur as ModeReaction;
    } else {
      throw new LaboReactionSyntaxeError(`Directive inconnue : « ${cle} » (attendu : experience, mode).`);
    }
  }
  return { experience, mode };
}

/** Gabarit inséré dans l'éditeur d'administration (rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_REACTION = "\n\n```labo-reaction-acide-base\nexperience: 1\nmode: explorer\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-reaction-acide-base ? */
export function contientLaboReaction(valeur: string): boolean {
  return /^\s*```labo-reaction-acide-base\b/m.test(valeur);
}
