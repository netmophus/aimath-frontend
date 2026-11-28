/**
 * Bloc ```convergence : Laboratoire de convergence des suites numériques (voir docs/syntaxe-convergence.md).
 * Directives facultatives, même grammaire que les blocs ```complexes et ```similitudes :
 *
 *   onglet:  explorer | limite | oscillations | monotone      (simulation affichée à l'ouverture)
 *   onglets: liste ordonnée, séparée par des virgules, des simulations proposées
 *   exemple: configuration initiale prédéfinie de la simulation affichée à l'ouverture (liste fermée, EXEMPLES_CONVERGENCE)
 *
 * Toute valeur invalide lève une LaboConvergenceSyntaxeError (message en français) que le pont Markdown affiche dans un
 * encadré : jamais d'exception de rendu. Module isomorphe.
 */

export class LaboConvergenceSyntaxeError extends Error {}

export const ONGLETS_CONVERGENCE = ["explorer", "limite", "oscillations", "monotone"] as const;
export type OngletConvergence = (typeof ONGLETS_CONVERGENCE)[number];

/** Exemples prédéfinis par simulation (identifiants uniques : l'onglet se déduit de l'exemple). */
export const EXEMPLES_CONVERGENCE: Record<OngletConvergence, readonly string[]> = {
  explorer: ["inverse", "geometrique", "alternee-inverse", "alternee", "identite"],
  limite: ["epsilon-0-5", "epsilon-0-1", "epsilon-0-01", "entree-precoce"],
  oscillations: ["comparaison"],
  monotone: ["convergence-monotone"],
};

export interface LaboConvergenceData {
  /** Simulation affichée à l'ouverture. */
  onglet: OngletConvergence;
  /** Simulations proposées, dans l'ordre d'affichage (toujours renseigné). */
  onglets: OngletConvergence[];
  /** Exemple prédéfini de la simulation affichée à l'ouverture. Absent : état initial habituel. */
  exemple?: string;
}

const estOnglet = (v: string): v is OngletConvergence => (ONGLETS_CONVERGENCE as readonly string[]).includes(v);

function ongletDeExemple(exemple: string): OngletConvergence | null {
  for (const o of ONGLETS_CONVERGENCE) if (EXEMPLES_CONVERGENCE[o].includes(exemple)) return o;
  return null;
}

export function parserBlocLaboConvergence(source: string): LaboConvergenceData {
  let ongletDemande: OngletConvergence | null = null;
  let onglets: OngletConvergence[] | null = null;
  let exemple: string | null = null;
  const vues = new Set<string>();

  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboConvergenceSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle !== "onglet" && cle !== "onglets" && cle !== "exemple") {
      throw new LaboConvergenceSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet, onglets, exemple).`);
    }
    if (vues.has(cle)) throw new LaboConvergenceSyntaxeError(`Directive répétée : « ${cle} » ne peut apparaître qu'une fois.`);
    vues.add(cle);

    if (cle === "onglet") {
      if (!estOnglet(valeur)) throw new LaboConvergenceSyntaxeError(`Onglet inconnu : « ${valeur} » (attendu : ${ONGLETS_CONVERGENCE.join(", ")}).`);
      ongletDemande = valeur;
    } else if (cle === "onglets") {
      const noms = valeur.split(",").map((s) => s.trim());
      if (noms.some((n) => n === "")) throw new LaboConvergenceSyntaxeError("Liste d'onglets invalide : un nom est vide (attendu : onglets: explorer, limite, …).");
      const liste: OngletConvergence[] = [];
      for (const n of noms) {
        if (!estOnglet(n)) throw new LaboConvergenceSyntaxeError(`Onglet inconnu dans la liste : « ${n} » (attendu : ${ONGLETS_CONVERGENCE.join(", ")}).`);
        if (liste.includes(n)) throw new LaboConvergenceSyntaxeError(`Onglet répété dans la liste : « ${n} ».`);
        liste.push(n);
      }
      onglets = liste;
    } else {
      if (valeur === "") throw new LaboConvergenceSyntaxeError("Exemple vide : indique un identifiant (voir docs/syntaxe-convergence.md).");
      exemple = valeur;
    }
  }

  let ongletExemple: OngletConvergence | null = null;
  if (exemple !== null) {
    ongletExemple = ongletDeExemple(exemple);
    if (ongletExemple === null) {
      throw new LaboConvergenceSyntaxeError(`Exemple inconnu : « ${exemple} » (exemples disponibles : ${ONGLETS_CONVERGENCE.flatMap((o) => EXEMPLES_CONVERGENCE[o]).join(", ")}).`);
    }
  }

  const onglet: OngletConvergence = ongletDemande ?? ongletExemple ?? (onglets ? onglets[0] : "explorer");
  const liste: OngletConvergence[] = onglets ?? [...ONGLETS_CONVERGENCE];

  if (!liste.includes(onglet)) {
    throw new LaboConvergenceSyntaxeError(`L'onglet d'ouverture « ${onglet} » ne figure pas dans la liste « onglets » (${liste.join(", ")}).`);
  }
  if (exemple !== null && ongletExemple !== onglet) {
    throw new LaboConvergenceSyntaxeError(`L'exemple « ${exemple} » appartient à l'onglet « ${ongletExemple} », pas à « ${onglet} ».`);
  }

  const resultat: LaboConvergenceData = { onglet, onglets: liste };
  if (exemple !== null) resultat.exemple = exemple;
  return resultat;
}

/** Gabarit inséré par « + Insérer le labo Convergence » (éditeur d'administration, rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_CONVERGENCE = "\n\n```convergence\nonglet: explorer\nonglets: explorer, limite, oscillations, monotone\n```\n\n";

/** Le champ contient-il déjà un bloc ```convergence ? (évite l'insertion en double). */
export function contientLaboConvergence(valeur: string): boolean {
  return /^\s*```convergence\b/m.test(valeur);
}
