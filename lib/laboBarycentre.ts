/**
 * Bloc ```labo-barycentre : laboratoire « Barycentre de n points » (leçon 29, Terminale C).
 * Directives facultatives : « experience: <id> » (expérience ouverte au départ), « exemple: <rang> » (exemple prêt à l'emploi).
 * Un SEUL bloc par rubrique : l'élève passe d'une expérience à l'autre dans le laboratoire (une seule est montée à la fois).
 */

import { IDS_B29, estIdB29, type IdB29 } from "@/lib/barycentre29/registre";

export class LaboBarycentreSyntaxeError extends Error {}

export interface LaboBarycentreData {
  experience: IdB29;
  exemple: number;
}

export function parserBlocLaboBarycentre(source: string): LaboBarycentreData {
  let experience: IdB29 = IDS_B29[0];
  let exemple = 0;
  const vues = new Set<string>();
  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboBarycentreSyntaxeError(`Ligne invalide (attendu « clé: valeur ») : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (vues.has(cle)) throw new LaboBarycentreSyntaxeError(`Directive répétée : « ${cle} » ne peut apparaître qu'une fois.`);
    vues.add(cle);
    if (cle === "experience") {
      if (!estIdB29(valeur)) throw new LaboBarycentreSyntaxeError(`Expérience inconnue : « ${valeur} » (attendu : ${IDS_B29.join(", ")}).`);
      experience = valeur;
    } else if (cle === "exemple") {
      if (!/^\d+$/.test(valeur)) throw new LaboBarycentreSyntaxeError("« exemple » attend un entier (0, 1, 2…).");
      exemple = Number(valeur);
    } else throw new LaboBarycentreSyntaxeError(`Directive inconnue : « ${cle} » (attendu : experience, exemple).`);
  }
  return { experience, exemple };
}

/** Gabarit inséré par le bouton de l'éditeur d'administration (rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_BARYCENTRE = "\n\n```labo-barycentre\nexperience: planche\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-barycentre ? (évite l'insertion en double). */
export function contientLaboBarycentre(valeur: string): boolean {
  return /^\s*```labo-barycentre\b/m.test(valeur);
}
