/**
 * Bloc Markdown ```labo-reproduction-conforme : « Laboratoire interactif de la reproduction conforme » (Terminale D, SVT, leçon 95).
 * Directive unique, facultative : « activite: accueil | microscope | mitose | adn | compteur | caryotype | reproduction » (défaut : accueil).
 * Toute la logique scientifique est dans lib/rcc/ (fonctions pures, testées). Aucune IA, aucun appel réseau.
 */
export class LaboReproConformeSyntaxeError extends Error {}

export const LANGAGE_REPRO_CONFORME = "labo-reproduction-conforme";
export const estLangageReproConforme = (l: string | null | undefined): boolean => l === LANGAGE_REPRO_CONFORME;

export const ACTIVITES_RC = ["microscope", "mitose", "adn", "compteur", "caryotype", "reproduction"] as const;
export type IdActiviteRc = (typeof ACTIVITES_RC)[number];
export type VueRc = "accueil" | IdActiviteRc;

export interface FicheActiviteRc {
  id: IdActiviteRc;
  ordre: number;
  titre: string;
  titreCourt: string;
  /** Identifiant technique du composant. */
  identifiant: string;
  description: string;
  duree: string;
}

export const FICHES_RC: readonly FicheActiviteRc[] = [
  { id: "microscope", ordre: 1, titre: "Microscope virtuel", titreCourt: "Microscope", identifiant: "mitose-microscope-explorer", description: "Observe un méristème racinaire réel, puis classe 30 cellules d'un modèle fictif et calcule un indice mitotique.", duree: "10 min" },
  { id: "mitose", ordre: 2, titre: "Animation de la mitose", titreCourt: "Mitose", identifiant: "mitose-animation", description: "Suis les phases d'une cellule 2n = 4 et compte chromosomes, chromatides et ADN à chaque étape.", duree: "8 min" },
  { id: "adn", ordre: 3, titre: "ADN et chromosomes", titreCourt: "ADN et chromosomes", identifiant: "chromosome-structure-explorer", description: "Passe de la cellule à la molécule d'ADN, fais varier la condensation et explore la structure d'un chromosome.", duree: "10 min" },
  { id: "compteur", ordre: 4, titre: "Compteur chromosomique", titreCourt: "Compteur", identifiant: "chromosome-counter", description: "Dénombre chromosomes, chromatides et molécules d'ADN pour plusieurs espèces et à chaque étape.", duree: "8 min" },
  { id: "caryotype", ordre: 5, titre: "Atelier de caryotype", titreCourt: "Caryotype", identifiant: "caryotype-builder", description: "Forme des paires, classe des chromosomes humains et repère une éventuelle trisomie 21 libre.", duree: "12 min" },
  { id: "reproduction", ordre: 6, titre: "Reproduction conforme", titreCourt: "Reproduction conforme", identifiant: "genetic-continuity-lab", description: "Répartis huit chromosomes fils entre deux noyaux, puis calcule les effectifs après des divisions successives.", duree: "10 min" },
];

export interface DonneesReproConforme {
  activite: VueRc;
}

export function parserLaboReproConforme(source: string): DonneesReproConforme {
  const res: DonneesReproConforme = { activite: "accueil" };
  let vue = false;
  for (const brute of source.split("\n")) {
    const ligne = brute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboReproConformeSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle !== "activite") throw new LaboReproConformeSyntaxeError(`Directive inconnue : « ${cle} » (attendu : activite).`);
    if (vue) throw new LaboReproConformeSyntaxeError("Directive répétée : « activite ».");
    vue = true;
    if (valeur !== "accueil" && !(ACTIVITES_RC as readonly string[]).includes(valeur)) {
      throw new LaboReproConformeSyntaxeError(`Activité inconnue : « ${valeur} » (attendu : accueil, ${ACTIVITES_RC.join(", ")}).`);
    }
    res.activite = valeur as VueRc;
  }
  return res;
}

export const SQUELETTE_LABO_REPRO_CONFORME = "\n\n```labo-reproduction-conforme\nactivite: accueil\n```\n\n";

export function contientLaboReproConforme(valeur: string): boolean {
  return /^\s*```labo-reproduction-conforme\b/m.test(valeur);
}
