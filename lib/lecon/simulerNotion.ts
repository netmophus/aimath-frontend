/**
 * Pont « Simuler cette notion » : un bouton placé dans n'importe quelle rubrique demande l'ouverture d'une expérience du
 * laboratoire d'arithmétique, qui vit uniquement dans la rubrique « Simuler pour comprendre ». La page de la leçon enregistre
 * le gestionnaire qui change de rubrique ; le laboratoire, quand il s'affiche, lit l'expérience demandée. Aucun composant dupliqué.
 */

import { estIdExperience, type IdExperience } from "@/lib/laboArith";
import { estIdLab, type IdLab } from "@/lib/moivre12/registre";

/** Identifiant d'expérience reconnu par « Simuler cette notion » : laboratoire d'arithmétique ou laboratoire de la leçon 23 (forme trigonométrique). */
export type IdSimulation = IdExperience | IdLab;
const estIdSimulation = (v: string): v is IdSimulation => estIdExperience(v) || estIdLab(v);

export class SimulerNotionSyntaxeError extends Error {}

export interface DemandeDetail {
  id: IdSimulation;
  /** Rang de l'exemple prêt à l'emploi à ouvrir (0 = exemple par défaut). Réservé aux expériences du laboratoire de la leçon 23. */
  exemple: number;
}

/** Lit un bloc « exp: <id> » (une expérience existante), éventuellement suivi de « exemple: <rang> » (laboratoire de la leçon 23). */
export function parserSimulerNotionDetail(source: string): DemandeDetail {
  let id: string | null = null;
  let exemple: number | null = null;
  for (const brute of source.split("\n")) {
    const ligne = brute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new SimulerNotionSyntaxeError(`Ligne invalide (attendu « exp: identifiant ») : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle === "exp") {
      if (id !== null) throw new SimulerNotionSyntaxeError("Directive répétée : « exp » ne peut apparaître qu'une fois.");
      id = valeur;
    } else if (cle === "exemple") {
      if (exemple !== null) throw new SimulerNotionSyntaxeError("Directive répétée : « exemple » ne peut apparaître qu'une fois.");
      if (!/^\d+$/.test(valeur)) throw new SimulerNotionSyntaxeError("« exemple » attend un entier (0, 1, 2…).");
      exemple = Number(valeur);
    } else throw new SimulerNotionSyntaxeError(`Directive inconnue : « ${cle} » (attendu : exp, exemple).`);
  }
  if (id === null) throw new SimulerNotionSyntaxeError("Indique l'expérience : « exp: identifiant ».");
  if (!estIdSimulation(id)) throw new SimulerNotionSyntaxeError(`Expérience inconnue : « ${id} ».`);
  if (exemple !== null && !estIdLab(id)) throw new SimulerNotionSyntaxeError("« exemple » n'existe que pour les expériences de la forme trigonométrique.");
  return { id, exemple: exemple ?? 0 };
}

/** Lit un bloc « exp: <id> » et renvoie l'identifiant. */
export function parserSimulerNotion(source: string): IdSimulation {
  return parserSimulerNotionDetail(source).id;
}

type Ouvreur = (id: IdSimulation) => boolean;

let ouvreur: Ouvreur | null = null;
let demande: IdSimulation | null = null;
let exempleDemande = 0;
const ecouteurs = new Set<(id: IdSimulation) => void>();
const abonnesDisponibilite = new Set<() => void>();

/** Abonnement à l'apparition/disparition du gestionnaire (pour useSyncExternalStore). */
export function abonnerDisponibilite(f: () => void): () => void {
  abonnesDisponibilite.add(f);
  return () => abonnesDisponibilite.delete(f);
}

/** Appelé par la page de la leçon : `ouvrir(id)` change de rubrique ; renvoie false si la rubrique n'existe pas. Retourne la fonction de désinscription. */
export function enregistrerOuvreurSimulation(fn: Ouvreur): () => void {
  ouvreur = fn;
  abonnesDisponibilite.forEach((f) => f());
  return () => {
    if (ouvreur === fn) {
      ouvreur = null;
      abonnesDisponibilite.forEach((f) => f());
    }
  };
}

export const simulationOuvrable = (): boolean => ouvreur !== null;

/** Demande l'ouverture de l'expérience : mémorise le choix puis laisse la page afficher la rubrique « Simuler pour comprendre ». */
export function demanderSimulation(id: IdSimulation, exemple = 0): boolean {
  if (!ouvreur) return false;
  demande = id;
  exempleDemande = exemple;
  const ok = ouvreur(id);
  if (!ok) {
    demande = null;
    return false;
  }
  ecouteurs.forEach((f) => f(id));
  return true;
}

/** Lit (et consomme) l'expérience demandée, ou null. À appeler à l'affichage du laboratoire. */
export function consommerDemandeSimulation(): IdSimulation | null {
  const d = demande;
  demande = null;
  return d;
}

/** Lit (et remet à zéro) le rang de l'exemple demandé avec l'expérience. */
export function consommerExempleSimulation(): number {
  const e = exempleDemande;
  exempleDemande = 0;
  return e;
}

export const peutConsommer = (): IdSimulation | null => demande;

/** Le laboratoire déjà affiché s'abonne pour changer d'expérience. Retourne la désinscription. */
export function ecouterDemandesSimulation(f: (id: IdSimulation) => void): () => void {
  ecouteurs.add(f);
  return () => ecouteurs.delete(f);
}
