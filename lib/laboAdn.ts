/**
 * Bloc Markdown ```labo-adn : « Explorer et comprendre l'ADN » (Terminale D, SVT, leçon 74).
 * Directive unique, facultative : « activite: accueil | noyau | colorations | experiences | nucleotide | helice | calcul » (défaut : accueil = les six cartes).
 * Toute la logique scientifique est dans lib/adn/ (fonctions pures, testées). Aucune IA, aucun appel réseau.
 */
import type { IdActivite } from "./adn/questions";

export class LaboAdnSyntaxeError extends Error {}

export const LANGAGE_ADN = "labo-adn";
export const estLangageAdn = (l: string | null | undefined): boolean => l === LANGAGE_ADN;

export const ACTIVITES_ADN = ["noyau", "colorations", "experiences", "nucleotide", "helice", "calcul"] as const satisfies readonly IdActivite[];
export type VueAdn = "accueil" | IdActivite;

export interface FicheActivite {
  id: IdActivite;
  ordre: number;
  titre: string;
  titreCourt: string;
  /** Identifiant technique (noms de composants du chapitre). */
  identifiant: string;
  description: string;
  duree: string;
}

export const FICHES_ACTIVITES: readonly FicheActivite[] = [
  {
    id: "noyau",
    ordre: 1,
    titre: "Explorer le noyau",
    titreCourt: "Le noyau",
    identifiant: "dna-nucleus-explorer",
    description: "Explore l'organisation interne d'une cellule humaine et identifie les principales structures du noyau.",
    duree: "5 min",
  },
  {
    id: "colorations",
    ordre: 2,
    titre: "Laboratoire virtuel : Feulgen et Brachet",
    titreCourt: "Les colorations",
    identifiant: "dna-staining-lab",
    description: "Compare virtuellement la réaction de Feulgen et la méthode de Brachet. Observe les résultats attendus des contrôles enzymatiques et déduis la localisation des acides nucléiques.",
    duree: "10 min",
  },
  {
    id: "experiences",
    ordre: 3,
    titre: "Sur les traces de l'ADN",
    titreCourt: "Les expériences",
    identifiant: "dna-historical-evidence",
    description: "Retrouve les conclusions des travaux historiques de Griffith, Avery, MacLeod, McCarty, Hershey et Chase en analysant leurs résultats.",
    duree: "10 min",
  },
  {
    id: "nucleotide",
    ordre: 4,
    titre: "Construire un nucléotide",
    titreCourt: "Le nucléotide",
    identifiant: "dna-nucleotide-builder",
    description: "Assemble les constituants chimiques des nucléotides. Apprends à distinguer une base azotée, un nucléoside et un nucléotide.",
    duree: "5 min",
  },
  {
    id: "helice",
    ordre: 5,
    titre: "Construire et explorer la double hélice",
    titreCourt: "La double hélice",
    identifiant: "dna-double-helix-builder",
    description: "Construis deux brins complémentaires, vérifie leur orientation et explore leur organisation spatiale.",
    duree: "10 min",
  },
  {
    id: "calcul",
    ordre: 6,
    titre: "Calculateur de Chargaff",
    titreCourt: "Calculer l'ADN",
    identifiant: "dna-composition-calculator",
    description: "Utilise les relations de Chargaff pour déterminer les proportions des bases, les nombres de nucléotides, les liaisons hydrogène et les dimensions approximatives de l'ADN.",
    duree: "10 min",
  },
];

export interface DonneesAdn {
  activite: VueAdn;
}

export function parserLaboAdn(source: string): DonneesAdn {
  const res: DonneesAdn = { activite: "accueil" };
  let vue = false;
  for (const brute of source.split("\n")) {
    const ligne = brute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboAdnSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle !== "activite") throw new LaboAdnSyntaxeError(`Directive inconnue : « ${cle} » (attendu : activite).`);
    if (vue) throw new LaboAdnSyntaxeError("Directive répétée : « activite ».");
    vue = true;
    if (valeur !== "accueil" && !(ACTIVITES_ADN as readonly string[]).includes(valeur)) {
      throw new LaboAdnSyntaxeError(`Activité inconnue : « ${valeur} » (attendu : accueil, ${ACTIVITES_ADN.join(", ")}).`);
    }
    res.activite = valeur as VueAdn;
  }
  return res;
}

export const SQUELETTE_LABO_ADN = "\n\n```labo-adn\nactivite: accueil\n```\n\n";

export function contientLaboAdn(valeur: string): boolean {
  return /^\s*```labo-adn\b/m.test(valeur);
}
