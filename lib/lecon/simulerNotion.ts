/**
 * Pont « Simuler cette notion » : un bouton placé dans n'importe quelle rubrique demande l'ouverture d'une expérience du
 * laboratoire d'arithmétique, qui vit uniquement dans la rubrique « Simuler pour comprendre ». La page de la leçon enregistre
 * le gestionnaire qui change de rubrique ; le laboratoire, quand il s'affiche, lit l'expérience demandée. Aucun composant dupliqué.
 */

import { estIdExperience, type IdExperience } from "@/lib/laboArith";

export class SimulerNotionSyntaxeError extends Error {}

/** Lit un bloc « exp: <id> » (une seule directive, id d'une expérience existante). */
export function parserSimulerNotion(source: string): IdExperience {
  let id: string | null = null;
  for (const brute of source.split("\n")) {
    const ligne = brute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new SimulerNotionSyntaxeError(`Ligne invalide (attendu « exp: identifiant ») : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    if (cle !== "exp") throw new SimulerNotionSyntaxeError(`Directive inconnue : « ${cle} » (attendu : exp).`);
    if (id !== null) throw new SimulerNotionSyntaxeError("Directive répétée : « exp » ne peut apparaître qu'une fois.");
    id = ligne.slice(i + 1).trim().toLowerCase();
  }
  if (id === null) throw new SimulerNotionSyntaxeError("Indique l'expérience : « exp: identifiant ».");
  if (!estIdExperience(id)) throw new SimulerNotionSyntaxeError(`Expérience inconnue : « ${id} ».`);
  return id;
}

type Ouvreur = (id: IdExperience) => boolean;

let ouvreur: Ouvreur | null = null;
let demande: IdExperience | null = null;
const ecouteurs = new Set<(id: IdExperience) => void>();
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
export function demanderSimulation(id: IdExperience): boolean {
  if (!ouvreur) return false;
  demande = id;
  const ok = ouvreur(id);
  if (!ok) {
    demande = null;
    return false;
  }
  ecouteurs.forEach((f) => f(id));
  return true;
}

/** Lit (et consomme) l'expérience demandée, ou null. À appeler à l'affichage du laboratoire. */
export function consommerDemandeSimulation(): IdExperience | null {
  const d = demande;
  demande = null;
  return d;
}

export const peutConsommer = (): IdExperience | null => demande;

/** Le laboratoire déjà affiché s'abonne pour changer d'expérience. Retourne la désinscription. */
export function ecouterDemandesSimulation(f: (id: IdExperience) => void): () => void {
  ecouteurs.add(f);
  return () => ecouteurs.delete(f);
}
