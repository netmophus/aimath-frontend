/**
 * Bloc ```complexes : Laboratoire des nombres complexes (voir docs/syntaxe-complexes.md). Directives facultatives :
 *
 *   onglet:  plan | calculs | formes | rotations | racines | geometrie   (simulation affichée à l'ouverture)
 *   onglets: liste ordonnée, séparée par des virgules, des simulations proposées (par défaut : les six)
 *   exemple: configuration initiale prédéfinie de la simulation affichée à l'ouverture (liste fermée, voir EXEMPLES_COMPLEXES)
 *
 * Rétrocompatibilité : un bloc sans `onglets` ni `exemple` donne exactement le même résultat qu'avant ({ onglet }),
 * et les clés `onglets` / `exemple` ne figurent dans le résultat que si elles sont écrites dans le bloc.
 * Toute valeur invalide lève une LaboComplexesSyntaxeError (message en français) que le pont Markdown affiche
 * dans un encadré : jamais d'exception de rendu. Module isomorphe, même esprit que lib/laboPremiers.ts.
 */

export class LaboComplexesSyntaxeError extends Error {}

export const ONGLETS_COMPLEXES = ["plan", "calculs", "formes", "rotations", "racines", "geometrie"] as const;
export type OngletComplexes = (typeof ONGLETS_COMPLEXES)[number];

/**
 * Exemples prédéfinis par simulation (liste fermée, identifiants uniques sur tout le laboratoire : l'onglet se déduit
 * de l'exemple quand `onglet:` est absent). Chaque simulation reçoit son exemple dans la prop `exemple` et l'utilise
 * comme état initial (le bouton « Réinitialiser » y revient).
 */
export const EXEMPLES_COMPLEXES: Record<OngletComplexes, readonly string[]> = {
  plan: ["3+2i", "1+i", "-2+3i", "-3-2i", "4", "3i", "0"],
  calculs: ["addition", "soustraction", "multiplication", "division", "conjugue", "puissances-de-i"],
  formes: ["theta-0", "theta-pi/6", "theta-pi/4", "theta-pi/3", "theta-pi/2", "theta-2pi/3", "theta-pi", "theta-3pi/2", "theta-2pi"],
  rotations: ["produit", "quotient", "moivre-i", "moivre-1+i", "rotation-pi/3", "rotation-pi/4", "spirale-convergente", "spirale-divergente", "rotation-de-centre"],
  racines: ["racines-unite", "racines-w", "second-degre"],
  geometrie: ["distances", "angles", "alignement", "orthogonalite", "triangle-equilateral", "triangle-rectangle-isocele", "cocyclicite"],
};

export interface LaboComplexesData {
  /** Simulation affichée à l'ouverture. */
  onglet: OngletComplexes;
  /** Simulations proposées, dans l'ordre d'affichage. Absent : les six, dans l'ordre par défaut. */
  onglets?: OngletComplexes[];
  /** Exemple prédéfini de la simulation affichée à l'ouverture. Absent : état initial habituel. */
  exemple?: string;
}

const estOnglet = (v: string): v is OngletComplexes => (ONGLETS_COMPLEXES as readonly string[]).includes(v);

function ongletDeExemple(exemple: string): OngletComplexes | null {
  for (const o of ONGLETS_COMPLEXES) if (EXEMPLES_COMPLEXES[o].includes(exemple)) return o;
  return null;
}

export function parserBlocLaboComplexes(source: string): LaboComplexesData {
  let ongletDemande: OngletComplexes | null = null;
  let onglets: OngletComplexes[] | null = null;
  let exemple: string | null = null;
  const vues = new Set<string>();

  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboComplexesSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle !== "onglet" && cle !== "onglets" && cle !== "exemple") {
      throw new LaboComplexesSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet, onglets, exemple).`);
    }
    if (vues.has(cle)) throw new LaboComplexesSyntaxeError(`Directive répétée : « ${cle} » ne peut apparaître qu'une fois.`);
    vues.add(cle);

    if (cle === "onglet") {
      if (!estOnglet(valeur)) throw new LaboComplexesSyntaxeError(`Onglet inconnu : « ${valeur} » (attendu : ${ONGLETS_COMPLEXES.join(", ")}).`);
      ongletDemande = valeur;
    } else if (cle === "onglets") {
      const noms = valeur.split(",").map((s) => s.trim());
      if (noms.some((n) => n === "")) throw new LaboComplexesSyntaxeError("Liste d'onglets invalide : un nom est vide (attendu : onglets: plan, formes, …).");
      const liste: OngletComplexes[] = [];
      for (const n of noms) {
        if (!estOnglet(n)) throw new LaboComplexesSyntaxeError(`Onglet inconnu dans la liste : « ${n} » (attendu : ${ONGLETS_COMPLEXES.join(", ")}).`);
        if (liste.includes(n)) throw new LaboComplexesSyntaxeError(`Onglet répété dans la liste : « ${n} ».`);
        liste.push(n);
      }
      onglets = liste;
    } else {
      if (valeur === "") throw new LaboComplexesSyntaxeError("Exemple vide : indique un identifiant (voir docs/syntaxe-complexes.md).");
      exemple = valeur;
    }
  }

  // Exemple : l'identifiant doit exister ; il fixe l'onglet quand `onglet:` est absent.
  let ongletExemple: OngletComplexes | null = null;
  if (exemple !== null) {
    ongletExemple = ongletDeExemple(exemple);
    if (ongletExemple === null) {
      throw new LaboComplexesSyntaxeError(`Exemple inconnu : « ${exemple} » (exemples disponibles : ${ONGLETS_COMPLEXES.flatMap((o) => EXEMPLES_COMPLEXES[o]).join(", ")}).`);
    }
  }

  const onglet: OngletComplexes = ongletDemande ?? ongletExemple ?? (onglets ? onglets[0] : "plan");

  if (onglets && !onglets.includes(onglet)) {
    throw new LaboComplexesSyntaxeError(`L'onglet d'ouverture « ${onglet} » ne figure pas dans la liste « onglets » (${onglets.join(", ")}).`);
  }
  if (exemple !== null && ongletExemple !== onglet) {
    throw new LaboComplexesSyntaxeError(`L'exemple « ${exemple} » appartient à l'onglet « ${ongletExemple} », pas à « ${onglet} ».`);
  }

  const resultat: LaboComplexesData = { onglet };
  if (onglets) resultat.onglets = onglets;
  if (exemple !== null) resultat.exemple = exemple;
  return resultat;
}

/** Gabarit inséré par « + Insérer le labo Nombres complexes » (éditeur d'administration, rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_COMPLEXES = "\n\n```complexes\nonglet: plan\n```\n\n";

/** Le champ contient-il déjà un bloc ```complexes ? (évite l'insertion en double). */
export function contientLaboComplexes(valeur: string): boolean {
  return /^\s*```complexes\b/m.test(valeur);
}
