/**
 * Bloc ```labo-resolution-complexes : laboratoire « Résoudre des équations dans ℂ » (leçon 25, Terminales C et D).
 * Directives facultatives : « experience: <id> » (expérience ouverte au départ), « exemple: <rang> » (exemple prêt à l'emploi).
 * Le bloc ```labo-equations-complexes (cinq onglets, lib/laboEquations.ts) reste inchangé et disponible.
 */

import { IDS_R16, estIdR16, type IdR16 } from "@/lib/resolution16/registre";

export class LaboResolutionSyntaxeError extends Error {}

export interface LaboResolutionData {
  experience: IdR16;
  exemple: number;
}

export function parserBlocLaboResolution(source: string): LaboResolutionData {
  let experience: IdR16 = IDS_R16[0];
  let exemple = 0;
  const vues = new Set<string>();
  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboResolutionSyntaxeError(`Ligne invalide (attendu « clé: valeur ») : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (vues.has(cle)) throw new LaboResolutionSyntaxeError(`Directive répétée : « ${cle} » ne peut apparaître qu'une fois.`);
    vues.add(cle);
    if (cle === "experience") {
      if (!estIdR16(valeur)) throw new LaboResolutionSyntaxeError(`Expérience inconnue : « ${valeur} » (attendu : ${IDS_R16.join(", ")}).`);
      experience = valeur;
    } else if (cle === "exemple") {
      if (!/^\d+$/.test(valeur)) throw new LaboResolutionSyntaxeError("« exemple » attend un entier (0, 1, 2…).");
      exemple = Number(valeur);
    } else throw new LaboResolutionSyntaxeError(`Directive inconnue : « ${cle} » (attendu : experience, exemple).`);
  }
  return { experience, exemple };
}

/** Gabarit inséré par le bouton de l'éditeur d'administration (rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_RESOLUTION = "\n\n```labo-resolution-complexes\nexperience: carre-complexe\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-resolution-complexes ? (évite l'insertion en double). */
export function contientLaboResolution(valeur: string): boolean {
  return /^\s*```labo-resolution-complexes\b/m.test(valeur);
}
