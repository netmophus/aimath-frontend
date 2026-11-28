/**
 * Bloc ```similitudes : Laboratoire des similitudes planes directes (Terminale C et D ; voir docs/syntaxe-similitudes.md).
 * Directives facultatives, même grammaire que le bloc ```complexes :
 *
 *   onglet:  explorer | transformations | determiner | composition   (simulation affichée à l'ouverture)
 *   onglets: liste ordonnée, séparée par des virgules, des simulations proposées
 *   exemple: configuration initiale prédéfinie de la simulation affichée à l'ouverture (liste fermée, EXEMPLES_SIMILITUDES)
 *
 * Périmètre pédagogique : le programme de Terminale D (similitudes planes directes : application affine associée à
 * z ↦ az + b, éléments caractéristiques, forme complexe, images de figures simples) ne cite pas la composition.
 * L'onglet « composition » n'est donc PAS proposé par défaut : il faut le demander (`onglets:` ou `onglet:`).
 *
 * Toute valeur invalide lève une LaboSimilitudesSyntaxeError (message en français) que le pont Markdown affiche dans un
 * encadré : jamais d'exception de rendu. Module isomorphe, même esprit que lib/laboComplexes.ts.
 */

export class LaboSimilitudesSyntaxeError extends Error {}

export const ONGLETS_SIMILITUDES = ["explorer", "transformations", "determiner", "composition"] as const;
export type OngletSimilitudes = (typeof ONGLETS_SIMILITUDES)[number];

/** Onglets proposés quand le bloc ne contient pas de directive `onglets:` (la composition est hors du cœur du programme). */
export const ONGLETS_SIMILITUDES_DEFAUT: readonly OngletSimilitudes[] = ["explorer", "transformations", "determiner"];

/** Exemples prédéfinis par simulation (identifiants uniques sur tout le laboratoire : l'onglet se déduit de l'exemple). */
export const EXEMPLES_SIMILITUDES: Record<OngletSimilitudes, readonly string[]> = {
  explorer: ["rotation", "agrandissement", "reduction", "homothetie-negative", "identite"],
  transformations: ["translation", "quart-de-tour", "homothetie-de-rapport-2", "similitude-quelconque", "symetrie-centrale"],
  determiner: ["determiner-rotation", "determiner-translation", "determiner-homothetie", "determiner-quelconque", "points-confondus"],
  composition: ["deux-rotations", "rotations-opposees", "homothetie-puis-rotation", "reciproque"],
};

export interface LaboSimilitudesData {
  /** Simulation affichée à l'ouverture. */
  onglet: OngletSimilitudes;
  /** Simulations proposées, dans l'ordre d'affichage (toujours renseigné). */
  onglets: OngletSimilitudes[];
  /** Exemple prédéfini de la simulation affichée à l'ouverture. Absent : état initial habituel. */
  exemple?: string;
}

const estOnglet = (v: string): v is OngletSimilitudes => (ONGLETS_SIMILITUDES as readonly string[]).includes(v);

function ongletDeExemple(exemple: string): OngletSimilitudes | null {
  for (const o of ONGLETS_SIMILITUDES) if (EXEMPLES_SIMILITUDES[o].includes(exemple)) return o;
  return null;
}

export function parserBlocLaboSimilitudes(source: string): LaboSimilitudesData {
  let ongletDemande: OngletSimilitudes | null = null;
  let onglets: OngletSimilitudes[] | null = null;
  let exemple: string | null = null;
  const vues = new Set<string>();

  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboSimilitudesSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle !== "onglet" && cle !== "onglets" && cle !== "exemple") {
      throw new LaboSimilitudesSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet, onglets, exemple).`);
    }
    if (vues.has(cle)) throw new LaboSimilitudesSyntaxeError(`Directive répétée : « ${cle} » ne peut apparaître qu'une fois.`);
    vues.add(cle);

    if (cle === "onglet") {
      if (!estOnglet(valeur)) throw new LaboSimilitudesSyntaxeError(`Onglet inconnu : « ${valeur} » (attendu : ${ONGLETS_SIMILITUDES.join(", ")}).`);
      ongletDemande = valeur;
    } else if (cle === "onglets") {
      const noms = valeur.split(",").map((s) => s.trim());
      if (noms.some((n) => n === "")) throw new LaboSimilitudesSyntaxeError("Liste d'onglets invalide : un nom est vide (attendu : onglets: explorer, determiner, …).");
      const liste: OngletSimilitudes[] = [];
      for (const n of noms) {
        if (!estOnglet(n)) throw new LaboSimilitudesSyntaxeError(`Onglet inconnu dans la liste : « ${n} » (attendu : ${ONGLETS_SIMILITUDES.join(", ")}).`);
        if (liste.includes(n)) throw new LaboSimilitudesSyntaxeError(`Onglet répété dans la liste : « ${n} ».`);
        liste.push(n);
      }
      onglets = liste;
    } else {
      if (valeur === "") throw new LaboSimilitudesSyntaxeError("Exemple vide : indique un identifiant (voir docs/syntaxe-similitudes.md).");
      exemple = valeur;
    }
  }

  let ongletExemple: OngletSimilitudes | null = null;
  if (exemple !== null) {
    ongletExemple = ongletDeExemple(exemple);
    if (ongletExemple === null) {
      throw new LaboSimilitudesSyntaxeError(`Exemple inconnu : « ${exemple} » (exemples disponibles : ${ONGLETS_SIMILITUDES.flatMap((o) => EXEMPLES_SIMILITUDES[o]).join(", ")}).`);
    }
  }

  const onglet: OngletSimilitudes = ongletDemande ?? ongletExemple ?? (onglets ? onglets[0] : "explorer");

  // Sans liste explicite : les onglets par défaut, plus la composition si elle est demandée par onglet: ou exemple:.
  const liste: OngletSimilitudes[] = onglets ?? [...ONGLETS_SIMILITUDES_DEFAUT, ...(onglet === "composition" ? (["composition"] as const) : [])];

  if (!liste.includes(onglet)) {
    throw new LaboSimilitudesSyntaxeError(`L'onglet d'ouverture « ${onglet} » ne figure pas dans la liste « onglets » (${liste.join(", ")}).`);
  }
  if (exemple !== null && ongletExemple !== onglet) {
    throw new LaboSimilitudesSyntaxeError(`L'exemple « ${exemple} » appartient à l'onglet « ${ongletExemple} », pas à « ${onglet} ».`);
  }

  const resultat: LaboSimilitudesData = { onglet, onglets: liste };
  if (exemple !== null) resultat.exemple = exemple;
  return resultat;
}

/** Gabarit inséré par « + Insérer le labo Similitudes » (éditeur d'administration, rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_SIMILITUDES = "\n\n```similitudes\nonglet: explorer\nonglets: explorer, transformations, determiner\n```\n\n";

/** Le champ contient-il déjà un bloc ```similitudes ? (évite l'insertion en double). */
export function contientLaboSimilitudes(valeur: string): boolean {
  return /^\s*```similitudes\b/m.test(valeur);
}
