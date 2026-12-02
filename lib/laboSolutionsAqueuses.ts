/**
 * Bloc Markdown ```labo-solutions-aqueuses : un seul laboratoire de huit expériences (leçon 72). Directive facultative :
 *   experience: dissolution | hydratation | ionisation | neutralite | autoprotolyse | ph | temperature | dilution   (défaut : dissolution)
 */
export class LaboSolutionsAqueusesSyntaxeError extends Error {}

export const EXPERIENCES_SOLUTIONS = ["dissolution", "hydratation", "ionisation", "neutralite", "autoprotolyse", "ph", "temperature", "dilution"] as const;
export type ExperienceSolutions = (typeof EXPERIENCES_SOLUTIONS)[number];

export const LANGAGE_SOLUTIONS_AQUEUSES = "labo-solutions-aqueuses";
export const estLangageSolutionsAqueuses = (l: string | null | undefined): boolean => l === LANGAGE_SOLUTIONS_AQUEUSES;

export interface DonneesSolutionsAqueuses {
  experience: ExperienceSolutions;
}

export function parserLaboSolutionsAqueuses(source: string): DonneesSolutionsAqueuses {
  const res: DonneesSolutionsAqueuses = { experience: "dissolution" };
  let vue = false;
  for (const brute of source.split("\n")) {
    const ligne = brute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboSolutionsAqueusesSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle !== "experience") throw new LaboSolutionsAqueusesSyntaxeError(`Directive inconnue : « ${cle} » (attendu : experience).`);
    if (vue) throw new LaboSolutionsAqueusesSyntaxeError("Directive répétée : « experience ».");
    vue = true;
    if (!(EXPERIENCES_SOLUTIONS as readonly string[]).includes(valeur)) throw new LaboSolutionsAqueusesSyntaxeError(`Expérience inconnue : « ${valeur} » (attendu : ${EXPERIENCES_SOLUTIONS.join(", ")}).`);
    res.experience = valeur as ExperienceSolutions;
  }
  return res;
}

export const SQUELETTE_LABO_SOLUTIONS_AQUEUSES = "\n\n```labo-solutions-aqueuses\nexperience: dissolution\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-solutions-aqueuses ? (évite l'insertion en double). */
export function contientLaboSolutionsAqueuses(valeur: string): boolean {
  return /^\s*```labo-solutions-aqueuses\b/m.test(valeur);
}
