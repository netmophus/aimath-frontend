/**
 * Bloc ```recurrence : Laboratoire du raisonnement par récurrence (voir docs/syntaxe-recurrence.md).
 * Directives facultatives, même grammaire que les blocs ```complexes et ```similitudes :
 *
 *   onglet:  dominos | suites | demontrer      (simulation affichée à l'ouverture)
 *   onglets: liste ordonnée, séparée par des virgules, des simulations proposées
 *   exemple: configuration initiale prédéfinie de la simulation affichée à l'ouverture (liste fermée, EXEMPLES_RECURRENCE)
 *
 * Toute valeur invalide lève une LaboRecurrenceSyntaxeError (message en français) que le pont Markdown affiche dans un
 * encadré : jamais d'exception de rendu. Module isomorphe.
 */

export class LaboRecurrenceSyntaxeError extends Error {}

export const ONGLETS_RECURRENCE = ["dominos", "suites", "demontrer"] as const;
export type OngletRecurrence = (typeof ONGLETS_RECURRENCE)[number];

/** Exemples prédéfinis par simulation (identifiants uniques : l'onglet se déduit de l'exemple). */
export const EXEMPLES_RECURRENCE: Record<OngletRecurrence, readonly string[]> = {
  dominos: ["initialisation-et-heredite", "initialisation-seule", "heredite-seule", "aucune-condition"],
  suites: ["majoration", "croissance"],
  demontrer: ["demonstration-majoration", "demonstration-croissance"],
};

export interface LaboRecurrenceData {
  /** Simulation affichée à l'ouverture. */
  onglet: OngletRecurrence;
  /** Simulations proposées, dans l'ordre d'affichage (toujours renseigné). */
  onglets: OngletRecurrence[];
  /** Exemple prédéfini de la simulation affichée à l'ouverture. Absent : état initial habituel. */
  exemple?: string;
}

const estOnglet = (v: string): v is OngletRecurrence => (ONGLETS_RECURRENCE as readonly string[]).includes(v);

function ongletDeExemple(exemple: string): OngletRecurrence | null {
  for (const o of ONGLETS_RECURRENCE) if (EXEMPLES_RECURRENCE[o].includes(exemple)) return o;
  return null;
}

export function parserBlocLaboRecurrence(source: string): LaboRecurrenceData {
  let ongletDemande: OngletRecurrence | null = null;
  let onglets: OngletRecurrence[] | null = null;
  let exemple: string | null = null;
  const vues = new Set<string>();

  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboRecurrenceSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle !== "onglet" && cle !== "onglets" && cle !== "exemple") {
      throw new LaboRecurrenceSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet, onglets, exemple).`);
    }
    if (vues.has(cle)) throw new LaboRecurrenceSyntaxeError(`Directive répétée : « ${cle} » ne peut apparaître qu'une fois.`);
    vues.add(cle);

    if (cle === "onglet") {
      if (!estOnglet(valeur)) throw new LaboRecurrenceSyntaxeError(`Onglet inconnu : « ${valeur} » (attendu : ${ONGLETS_RECURRENCE.join(", ")}).`);
      ongletDemande = valeur;
    } else if (cle === "onglets") {
      const noms = valeur.split(",").map((s) => s.trim());
      if (noms.some((n) => n === "")) throw new LaboRecurrenceSyntaxeError("Liste d'onglets invalide : un nom est vide (attendu : onglets: dominos, suites, …).");
      const liste: OngletRecurrence[] = [];
      for (const n of noms) {
        if (!estOnglet(n)) throw new LaboRecurrenceSyntaxeError(`Onglet inconnu dans la liste : « ${n} » (attendu : ${ONGLETS_RECURRENCE.join(", ")}).`);
        if (liste.includes(n)) throw new LaboRecurrenceSyntaxeError(`Onglet répété dans la liste : « ${n} ».`);
        liste.push(n);
      }
      onglets = liste;
    } else {
      if (valeur === "") throw new LaboRecurrenceSyntaxeError("Exemple vide : indique un identifiant (voir docs/syntaxe-recurrence.md).");
      exemple = valeur;
    }
  }

  let ongletExemple: OngletRecurrence | null = null;
  if (exemple !== null) {
    ongletExemple = ongletDeExemple(exemple);
    if (ongletExemple === null) {
      throw new LaboRecurrenceSyntaxeError(`Exemple inconnu : « ${exemple} » (exemples disponibles : ${ONGLETS_RECURRENCE.flatMap((o) => EXEMPLES_RECURRENCE[o]).join(", ")}).`);
    }
  }

  const onglet: OngletRecurrence = ongletDemande ?? ongletExemple ?? (onglets ? onglets[0] : "dominos");
  const liste: OngletRecurrence[] = onglets ?? [...ONGLETS_RECURRENCE];

  if (!liste.includes(onglet)) {
    throw new LaboRecurrenceSyntaxeError(`L'onglet d'ouverture « ${onglet} » ne figure pas dans la liste « onglets » (${liste.join(", ")}).`);
  }
  if (exemple !== null && ongletExemple !== onglet) {
    throw new LaboRecurrenceSyntaxeError(`L'exemple « ${exemple} » appartient à l'onglet « ${ongletExemple} », pas à « ${onglet} ».`);
  }

  const resultat: LaboRecurrenceData = { onglet, onglets: liste };
  if (exemple !== null) resultat.exemple = exemple;
  return resultat;
}

/** Gabarit inséré par « + Insérer le labo Récurrence » (éditeur d'administration, rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_RECURRENCE = "\n\n```recurrence\nonglet: dominos\nonglets: dominos, suites, demontrer\n```\n\n";

/** Le champ contient-il déjà un bloc ```recurrence ? (évite l'insertion en double). */
export function contientLaboRecurrence(valeur: string): boolean {
  return /^\s*```recurrence\b/m.test(valeur);
}
