/**
 * Bloc ```labo-hcl-naoh : laboratoire « Acide chlorhydrique et hydroxyde de sodium » (chimie, leçon 102, Terminales C et D).
 * Directives facultatives :
 *  - "experience: N" (1 à 18, 1 par défaut) ;
 *  - "mode: explorer | comprendre | guidee | defis" (explorer par défaut).
 * Lignes vides et lignes commençant par # ignorées. Même principe que lib/laboChampElectrique.ts.
 */

export class LaboHclNaohSyntaxeError extends Error {}

export const MODES_HCL_NAOH = ["explorer", "comprendre", "guidee", "defis"] as const;
export type ModeHclNaoh = (typeof MODES_HCL_NAOH)[number];
export const NB_EXPERIENCES_HCL_NAOH = 18;

export interface LaboHclNaohData {
  experience: number;
  mode: ModeHclNaoh;
}

export function parserBlocLaboHclNaoh(source: string): LaboHclNaohData {
  let experience = 1;
  let mode: ModeHclNaoh = "explorer";
  for (const ligneBrute of String(source ?? "").split(/\r?\n/)) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboHclNaohSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle === "experience" || cle === "expérience") {
      if (!/^\d+$/.test(valeur) || Number(valeur) < 1 || Number(valeur) > NB_EXPERIENCES_HCL_NAOH) {
        throw new LaboHclNaohSyntaxeError(`Numéro d'expérience invalide : « ${valeur} » (attendu : un entier de 1 à ${NB_EXPERIENCES_HCL_NAOH}).`);
      }
      experience = Number(valeur);
    } else if (cle === "mode") {
      if (!(MODES_HCL_NAOH as readonly string[]).includes(valeur)) {
        throw new LaboHclNaohSyntaxeError(`Mode inconnu : « ${valeur} » (attendu : ${MODES_HCL_NAOH.join(", ")}).`);
      }
      mode = valeur as ModeHclNaoh;
    } else {
      throw new LaboHclNaohSyntaxeError(`Directive inconnue : « ${cle} » (attendu : experience, mode).`);
    }
  }
  return { experience, mode };
}

/** Gabarit inséré dans l'éditeur d'administration (rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_HCL_NAOH = "\n\n```labo-hcl-naoh\nexperience: 1\nmode: explorer\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-hcl-naoh ? */
export function contientLaboHclNaoh(valeur: string): boolean {
  return /^\s*```labo-hcl-naoh\b/m.test(valeur);
}
