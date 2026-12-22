/**
 * Rubrique « Glossaire » d'une leçon : logique pure (recherche, classement alphabétique, familles de notions) et
 * extraction des « notions associées » d'une fiche. Sans React, testée (lib/lecon/__tests__/glossaire.test.ts).
 */

import type { TermeCatalogue } from "@/lib/eleveApi";

/** Familles de notions, par leçon. Le modèle du glossaire n'a pas de champ « famille » : le regroupement est défini ici, pour les leçons qui le prévoient. */
export interface FamilleGlossaire {
  titre: string;
  slugs: readonly string[];
}

export const FAMILLES_PAR_LECON: Record<number, readonly FamilleGlossaire[]> = {
  23: [
    { titre: "A. Nombres complexes et représentations", slugs: ["nombre-complexe", "unite-imaginaire", "forme-algebrique", "forme-trigonometrique", "forme-exponentielle", "module-complexe", "argument-complexe", "argument-principal", "conjugue-complexe", "cercle-unite", "plan-complexe"] },
    { titre: "B. Puissances et formule de Moivre", slugs: ["puissance", "exposant-entier-negatif", "inverse-complexe", "puissances-de-i", "formule-moivre", "module-puissance", "argument-puissance"] },
    { titre: "C. Euler et exponentielles complexes", slugs: ["exponentielle-imaginaire", "relation-euler", "formule-euler", "identite-euler", "periodicite-exponentielle-imaginaire", "exponentielles-arguments-opposes"] },
    { titre: "D. Trigonométrie et linéarisation", slugs: ["radian", "angle-oriente", "periodicite-trigonometrique", "identite-trigonometrique", "angle-multiple", "polynome-trigonometrique", "degre-trigonometrique", "linearisation", "lineariser", "fonction-paire", "fonction-impaire"] },
    { titre: "E. Outils algébriques", slugs: ["binome-newton", "coefficient-binomial", "triangle-pascal", "raisonnement-par-recurrence"] },
    { titre: "F. Racines complexes", slugs: ["racine-n-ieme-reelle-positive", "racine-n-ieme", "racine-carree-complexe", "racine-cubique-complexe", "racine-n-ieme-unite", "ensemble-racines", "racine-primitive-unite", "somme-racines-n-iemes"] },
    { titre: "G. Interprétation géométrique", slugs: ["angle-au-centre", "ecart-angulaire", "polygone-regulier", "cercle-circonscrit", "isobarycentre"] },
    { titre: "Approfondissements facultatifs", slugs: ["polynome-tchebychev", "harmonique", "signal-periodique", "decomposition-harmonique"] },
  ],
  22: [
    { titre: "Ensembles et nombres premiers", slugs: ["entiers-naturels", "entiers-relatifs", "valeur-absolue", "unite-dans-z", "nombre-premier", "element-premier-dans-z", "nombre-compose", "nombre-pair", "nombre-impair", "nombres-premiers-entre-eux"] },
    { titre: "Divisibilité et primalité", slugs: ["divisibilite", "diviseur", "diviseur-premier", "diviseur-non-trivial", "multiple", "critere-de-divisibilite", "test-de-primalite", "critere-racine-carree", "crible-eratosthene", "lemme-euclide", "theoreme-gauss", "theoreme-bezout"] },
    { titre: "Décomposition en facteurs premiers", slugs: ["facteur-premier", "decomposition-facteurs-premiers", "theoreme-fondamental-arithmetique", "existence-decomposition", "unicite-decomposition", "arbre-de-factorisation", "multiplicite", "puissance", "exposant", "produit-vide"] },
    { titre: "Applications de la factorisation", slugs: ["nombre-de-diviseurs", "carre-parfait", "cube-parfait", "puissance-parfaite", "pgcd", "ppcm"] },
    { titre: "Arithmétique modulaire", slugs: ["congruence", "module-congruence", "classe-de-congruence", "znz", "corps", "corps-znp", "element-inversible", "inverse-modulaire", "diviseur-de-zero"] },
    { titre: "Raisonnements et approfondissements", slugs: ["raisonnement-par-recurrence", "recurrence-forte", "infinite-nombres-premiers", "petit-theoreme-fermat", "cryptographie", "rsa", "conjecture-goldbach"] },
  ],
  21: [
    { titre: "Divisibilité et PGCD", slugs: ["divisibilite", "diviseur", "diviseur-commun", "multiple", "multiple-commun", "pgcd", "ppcm", "division-euclidienne", "quotient", "reste", "algorithme-euclide", "algorithme-deuclide", "decomposition-facteurs-premiers", "nombre-premier", "nombres-premiers-entre-eux", "fraction-irreductible"] },
    { titre: "Bézout et Gauss", slugs: ["identite-de-bezout", "theoreme-bezout", "coefficients-de-bezout", "combinaison-lineaire", "algorithme-euclide-etendu", "theoreme-gauss", "lemme-euclide"] },
    { titre: "Équations diophantiennes", slugs: ["equation-diophantienne", "solution-particuliere", "solution-generale", "contrainte-entiere-parametre-k", "solution-entiere-positive"] },
    { titre: "Arithmétique modulaire", slugs: ["congruence", "module-congruence", "classe-de-congruence", "znz", "element-inversible", "inverse-modulaire", "diviseur-de-zero", "corps-znp", "congruence-lineaire", "systeme-equations-modulaires", "determinant-systeme"] },
  ],
};

/** Minuscules sans accents ni ponctuation : « Élément inversible » et « element inversible » se retrouvent. */
export function normaliser(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\\[a-zA-Z]+/g, "")
    .replace(/[’']/g, " ")
    .replace(/[$\\{}]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const collateur = new Intl.Collator("fr", { sensitivity: "base", numeric: true });

export function trierAlphabetique<T extends { terme: string }>(termes: readonly T[]): T[] {
  return [...termes].sort((a, b) => collateur.compare(a.terme, b.terme));
}

/** Tous les mots de la recherche doivent apparaître dans le terme ou dans son accroche. */
export function rechercher(termes: readonly TermeCatalogue[], requete: string): TermeCatalogue[] {
  const mots = normaliser(requete).split(" ").filter(Boolean);
  if (mots.length === 0) return [...termes];
  return termes.filter((t) => {
    const meule = normaliser(`${t.terme} ${t.court}`);
    return mots.every((m) => meule.includes(m));
  });
}

/** Lettre d'index d'un terme (sans accent, A–Z ; « # » pour tout autre début). */
export function initiale(terme: string): string {
  const l = normaliser(terme).charAt(0).toUpperCase();
  return /[A-Z]/.test(l) ? l : "#";
}

export interface GroupeTermes {
  titre: string;
  termes: TermeCatalogue[];
}

export function grouperParInitiale(termes: readonly TermeCatalogue[]): GroupeTermes[] {
  const m = new Map<string, TermeCatalogue[]>();
  for (const t of trierAlphabetique(termes)) {
    const k = initiale(t.terme);
    m.set(k, [...(m.get(k) ?? []), t]);
  }
  return [...m.entries()].sort(([a], [b]) => collateur.compare(a, b)).map(([titre, ts]) => ({ titre, termes: ts }));
}

/** Familles de la leçon, chacune triée A–Z ; les termes hors famille forment « Autres termes ». null si la leçon n'a pas de familles. */
export function grouperParFamille(leconId: number, termes: readonly TermeCatalogue[]): GroupeTermes[] | null {
  const familles = FAMILLES_PAR_LECON[leconId];
  if (!familles) return null;
  const parSlug = new Map(termes.map((t) => [t.slug, t]));
  const vus = new Set<string>();
  const groupes: GroupeTermes[] = [];
  for (const f of familles) {
    const ts = f.slugs.flatMap((s) => (parSlug.has(s) ? [parSlug.get(s) as TermeCatalogue] : []));
    ts.forEach((t) => vus.add(t.slug));
    if (ts.length) groupes.push({ titre: f.titre, termes: trierAlphabetique(ts) });
  }
  const autres = termes.filter((t) => !vus.has(t.slug));
  if (autres.length) groupes.push({ titre: "Autres termes", termes: trierAlphabetique(autres) });
  return groupes;
}

export interface NotionAssociee {
  slug: string;
  libelle: string;
}

const MOTIF_PARAGRAPHE = /(?:^|\n\n)\*\*Notions associées\.\*\*([^\n]*)/;
const MOTIF_MARQUEUR = /\[\[([a-z0-9][a-z0-9-]*)(?:\|([^\]]+))?\]\]/gi;

/**
 * Sépare la définition de son paragraphe « Notions associées » : le paragraphe devient des boutons (la modale ne rend pas
 * de lien de glossaire imbriqué), le reste de la définition est rendu tel quel.
 */
export function extraireNotionsAssociees(definition: string): { definition: string; notions: NotionAssociee[] } {
  const m = MOTIF_PARAGRAPHE.exec(definition);
  if (!m) return { definition, notions: [] };
  const notions: NotionAssociee[] = [];
  const motif = new RegExp(MOTIF_MARQUEUR.source, MOTIF_MARQUEUR.flags);
  let x: RegExpExecArray | null;
  while ((x = motif.exec(m[1])) !== null) notions.push({ slug: x[1].toLowerCase(), libelle: (x[2] ?? x[1]).trim() });
  const reste = (definition.slice(0, m.index) + definition.slice(m.index + m[0].length)).replace(/\n{3,}/g, "\n\n").trim();
  return { definition: reste, notions };
}

const MOTIF_EN_CLAIR = /\*\*En clair\.\*\*\s*([\s\S]+?)(?:\n\s*\n|$)/;

/** Accroche d'un terme (miroir de programme/eleve_rubriques.py:_court), pour les copies hors-ligne. */
export function courtDepuisDefinition(definition: string, max = 220): string {
  const m = MOTIF_EN_CLAIR.exec(definition ?? "");
  let t = m ? m[1] : (definition ?? "").trim().replace(/^\*\*[^*]+\*\*\s*/, "");
  t = t.replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/gi, "$2").replace(/\[\[([a-z0-9-]+)\]\]/gi, "$1").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  let coupe = t.slice(0, max);
  coupe = coupe.slice(0, Math.max(coupe.lastIndexOf(" "), 40));
  if ((coupe.match(/\$/g) ?? []).length % 2) coupe = coupe.slice(0, coupe.lastIndexOf("$"));
  return `${coupe.trimEnd()} …`;
}
