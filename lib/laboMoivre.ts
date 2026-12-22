/**
 * Bloc ```labo-moivre : Laboratoire « Formule de Moivre, formules d'Euler et racines n-ièmes » (Terminale C).
 * Une seule directive facultative : "onglet: moivre | euler | linearisation | angles | racines | geometrie"
 * (simulation affichée à l'ouverture, « moivre » par défaut). Même principe que lib/laboComplexes.ts.
 */

import { IDS_LAB, estIdLab, type IdLab } from "@/lib/moivre12/registre";

export class LaboMoivreSyntaxeError extends Error {}

export const ONGLETS_MOIVRE = ["moivre", "euler", "linearisation", "angles", "racines", "geometrie"] as const;
export type OngletMoivre = (typeof ONGLETS_MOIVRE)[number];

export interface LaboMoivreData {
  onglet: OngletMoivre;
  /** Présent seulement pour le laboratoire de la leçon 23 (« labo: formetrigo ») : expérience d'ouverture et exemple. */
  lab12?: { experience: IdLab; exemple: number };
}

/**
 * Directives : « onglet: … » (laboratoire à six onglets, inchangé) ; « labo: formetrigo », « experience: <id> » et
 * « exemple: <rang> » (laboratoire à douze expériences de la leçon 23).
 */
export function parserBlocLaboMoivre(source: string): LaboMoivreData {
  let onglet: OngletMoivre = "moivre";
  let labo = false;
  let experience: IdLab | null = null;
  let exemple = 0;
  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboMoivreSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle === "labo") {
      if (valeur !== "formetrigo") throw new LaboMoivreSyntaxeError(`Laboratoire inconnu : « ${valeur} » (attendu : formetrigo).`);
      labo = true;
    } else if (cle === "experience") {
      if (!estIdLab(valeur)) throw new LaboMoivreSyntaxeError(`Expérience inconnue : « ${valeur} » (attendu : ${IDS_LAB.join(", ")}).`);
      experience = valeur;
    } else if (cle === "exemple") {
      if (!/^\d+$/.test(valeur)) throw new LaboMoivreSyntaxeError("« exemple » attend un entier (0, 1, 2…).");
      exemple = Number(valeur);
    } else if (cle === "onglet") {
      if (!(ONGLETS_MOIVRE as readonly string[]).includes(valeur)) {
        throw new LaboMoivreSyntaxeError(`Onglet inconnu : « ${valeur} » (attendu : ${ONGLETS_MOIVRE.join(", ")}).`);
      }
      onglet = valeur as OngletMoivre;
    } else throw new LaboMoivreSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet, labo, experience, exemple).`);
  }
  if (labo || experience !== null) return { onglet, lab12: { experience: experience ?? IDS_LAB[0], exemple } };
  return { onglet };
}

/** Gabarit inséré par « + Insérer le labo Moivre » (éditeur d'administration, rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_MOIVRE = "\n\n```labo-moivre\nonglet: moivre\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-moivre ? (évite l'insertion en double). */
export function contientLaboMoivre(valeur: string): boolean {
  return /^\s*```labo-moivre\b/m.test(valeur);
}

/** Gabarit du laboratoire à douze expériences (leçon 23). */
export const SQUELETTE_LABO_FORMETRIGO = "\n\n```labo-moivre\nlabo: formetrigo\n```\n\n";
