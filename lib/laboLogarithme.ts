/**
 * Bloc ```logarithme : Laboratoire du logarithme népérien (voir docs/syntaxe-logarithme.md).
 * Directives facultatives, même grammaire que les blocs ```complexes et ```similitudes :
 *
 *   onglet:  explorer | proprietes | limites | derivation | equations      (simulation affichée à l'ouverture)
 *   onglets: liste ordonnée, séparée par des virgules, des simulations proposées
 *   exemple: configuration initiale prédéfinie de la simulation affichée à l'ouverture (liste fermée, EXEMPLES_LOGARITHME)
 *
 * Toute valeur invalide lève une LaboLogarithmeSyntaxeError (message en français) que le pont Markdown affiche dans un
 * encadré : jamais d'exception de rendu. Module isomorphe.
 */

export class LaboLogarithmeSyntaxeError extends Error {}

export const ONGLETS_LOGARITHME = ["explorer", "proprietes", "limites", "derivation", "equations"] as const;
export type OngletLogarithme = (typeof ONGLETS_LOGARITHME)[number];

/** Exemples prédéfinis par simulation (identifiants uniques : l'onglet se déduit de l'exemple). */
export const EXEMPLES_LOGARITHME: Record<OngletLogarithme, readonly string[]> = {
  explorer: ["x-egal-1", "x-egal-e", "tangente"],
  proprietes: ["produit", "quotient", "inverse", "puissance", "racine", "erreur-somme"],
  limites: ["ln-zero", "ln-infini", "asymptote", "ln-sur-x", "x-ln-x", "croissances-comparees"],
  derivation: ["deriv-ln", "deriv-ln-2x-plus-1", "deriv-ln-x2-plus-1", "deriv-x-ln-x", "deriv-ln-sur-x"],
  equations: ["ln-egal-k", "ln-superieur-k", "ln-inferieur-k", "produit-ln", "inegalite-ln"],
};

export interface LaboLogarithmeData {
  /** Simulation affichée à l'ouverture. */
  onglet: OngletLogarithme;
  /** Simulations proposées, dans l'ordre d'affichage (toujours renseigné). */
  onglets: OngletLogarithme[];
  /** Exemple prédéfini de la simulation affichée à l'ouverture. Absent : état initial habituel. */
  exemple?: string;
}

const estOnglet = (v: string): v is OngletLogarithme => (ONGLETS_LOGARITHME as readonly string[]).includes(v);

function ongletDeExemple(exemple: string): OngletLogarithme | null {
  for (const o of ONGLETS_LOGARITHME) if (EXEMPLES_LOGARITHME[o].includes(exemple)) return o;
  return null;
}

export function parserBlocLaboLogarithme(source: string): LaboLogarithmeData {
  let ongletDemande: OngletLogarithme | null = null;
  let onglets: OngletLogarithme[] | null = null;
  let exemple: string | null = null;
  const vues = new Set<string>();

  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboLogarithmeSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle !== "onglet" && cle !== "onglets" && cle !== "exemple") {
      throw new LaboLogarithmeSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet, onglets, exemple).`);
    }
    if (vues.has(cle)) throw new LaboLogarithmeSyntaxeError(`Directive répétée : « ${cle} » ne peut apparaître qu'une fois.`);
    vues.add(cle);

    if (cle === "onglet") {
      if (!estOnglet(valeur)) throw new LaboLogarithmeSyntaxeError(`Onglet inconnu : « ${valeur} » (attendu : ${ONGLETS_LOGARITHME.join(", ")}).`);
      ongletDemande = valeur;
    } else if (cle === "onglets") {
      const noms = valeur.split(",").map((s) => s.trim());
      if (noms.some((n) => n === "")) throw new LaboLogarithmeSyntaxeError("Liste d'onglets invalide : un nom est vide (attendu : onglets: explorer, proprietes, …).");
      const liste: OngletLogarithme[] = [];
      for (const n of noms) {
        if (!estOnglet(n)) throw new LaboLogarithmeSyntaxeError(`Onglet inconnu dans la liste : « ${n} » (attendu : ${ONGLETS_LOGARITHME.join(", ")}).`);
        if (liste.includes(n)) throw new LaboLogarithmeSyntaxeError(`Onglet répété dans la liste : « ${n} ».`);
        liste.push(n);
      }
      onglets = liste;
    } else {
      if (valeur === "") throw new LaboLogarithmeSyntaxeError("Exemple vide : indique un identifiant (voir docs/syntaxe-logarithme.md).");
      exemple = valeur;
    }
  }

  let ongletExemple: OngletLogarithme | null = null;
  if (exemple !== null) {
    ongletExemple = ongletDeExemple(exemple);
    if (ongletExemple === null) {
      throw new LaboLogarithmeSyntaxeError(`Exemple inconnu : « ${exemple} » (exemples disponibles : ${ONGLETS_LOGARITHME.flatMap((o) => EXEMPLES_LOGARITHME[o]).join(", ")}).`);
    }
  }

  const onglet: OngletLogarithme = ongletDemande ?? ongletExemple ?? (onglets ? onglets[0] : "explorer");
  const liste: OngletLogarithme[] = onglets ?? [...ONGLETS_LOGARITHME];

  if (!liste.includes(onglet)) {
    throw new LaboLogarithmeSyntaxeError(`L'onglet d'ouverture « ${onglet} » ne figure pas dans la liste « onglets » (${liste.join(", ")}).`);
  }
  if (exemple !== null && ongletExemple !== onglet) {
    throw new LaboLogarithmeSyntaxeError(`L'exemple « ${exemple} » appartient à l'onglet « ${ongletExemple} », pas à « ${onglet} ».`);
  }

  const resultat: LaboLogarithmeData = { onglet, onglets: liste };
  if (exemple !== null) resultat.exemple = exemple;
  return resultat;
}

/** Gabarit inséré par « + Insérer le labo Logarithme » (éditeur d'administration, rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_LOGARITHME = "\n\n```logarithme\nonglet: explorer\nonglets: explorer, proprietes, limites, derivation, equations\n```\n\n";

/** Le champ contient-il déjà un bloc ```logarithme ? (évite l'insertion en double). */
export function contientLaboLogarithme(valeur: string): boolean {
  return /^\s*```logarithme\b/m.test(valeur);
}
