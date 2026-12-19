/**
 * Droits d'accès par rubrique, côté élève. Le SERVEUR décide et vide les contenus verrouillés (voir
 * programme/eleve_serializers.py) : ce module ne fait que lire ses indicateurs `acces`, et nettoyer une COPIE
 * HORS-LIGNE téléchargée pendant un abonnement quand celui-ci n'est plus actif.
 */
import type { LeconEleve } from "@/lib/eleveApi";

export type CleAcces =
  | "histoire"
  | "objectifs"
  | "prerequis"
  | "cours"
  | "demonstrations"
  | "a_retenir"
  | "exercices_enonces"
  | "exercices_corrections"
  | "glossaire"
  | "sujet_enonce"
  | "sujet_corrige"
  | "simuler"
  | "plus_loin";

export interface AccesRubrique {
  /** Réglé « Premium » dans l'administration. */
  premium: boolean;
  /** Non accessible à CET élève (premium et pas d'abonnement actif). */
  verrouille: boolean;
}

export type AccesLecon = Partial<Record<CleAcces, AccesRubrique>>;

/** Vrai si la rubrique est verrouillée pour l'élève ; faux si inconnue (ancienne copie hors-ligne : repli sur `verrouille`). */
export function estVerrouillee(acces: AccesLecon | undefined, cle: CleAcces): boolean {
  return acces?.[cle]?.verrouille === true;
}

/** Vrai si au moins une rubrique est verrouillée (menu : jamais de badge sur les rubriques accessibles). */
export function aDuPremiumVerrouille(acces: AccesLecon | undefined): boolean {
  return Object.values(acces ?? {}).some((a) => a?.verrouille === true);
}

const APERCU_COURS = 500;

/**
 * Copie hors-ligne lue par un élève SANS abonnement actif : tout ce qui est réglé « Premium » est retiré de la copie
 * (un abonnement échu ne donne plus accès à ce qui avait été téléchargé). Copie qui a déjà été téléchargée sans
 * abonnement : rien à retirer, le serveur n'avait pas transmis le contenu premium. Une très ancienne copie sans
 * indicateurs `acces` est laissée telle quelle (elle ne contient que ce que son propriétaire pouvait lire).
 * Limite assumée : une copie locale reste lisible par un utilisateur qui l'extrairait du navigateur.
 */
export function appliquerDroitsLocaux(lecon: LeconEleve, abonne: boolean): LeconEleve {
  if (abonne || !lecon.acces) return lecon;
  const a = lecon.acces;
  const prem = (c: CleAcces) => a[c]?.premium === true;
  const copie: LeconEleve = {
    ...lecon,
    exercices: lecon.exercices.map((e) => {
      const enonceLock = prem("exercices_enonces");
      const corrigeLock = enonceLock || prem("exercices_corrections");
      return {
        ...e,
        enonce: enonceLock ? "" : e.enonce,
        corrige: corrigeLock ? "" : e.corrige,
        enonce_verrouille: enonceLock || e.enonce_verrouille === true,
        corrige_verrouille: corrigeLock || e.corrige_verrouille === true,
      };
    }),
  };
  const vider = (champ: "histoire" | "objectifs_pedagogiques" | "prerequis_texte" | "demonstrations" | "a_retenir", cle: CleAcces) => {
    if (prem(cle)) copie[champ] = "";
  };
  vider("histoire", "histoire");
  vider("objectifs_pedagogiques", "objectifs");
  vider("prerequis_texte", "prerequis");
  vider("demonstrations", "demonstrations");
  vider("a_retenir", "a_retenir");
  if (prem("simuler")) copie.simuler_pour_comprendre = "";
  if (prem("plus_loin")) copie.pour_aller_plus_loin = "";
  if (prem("cours")) {
    copie.cours_redige = lecon.cours_redige.slice(0, APERCU_COURS);
    copie.videos = [];
    copie.ressources = [];
    copie.verrouille = true;
  }
  if (prem("sujet_enonce")) copie.sujet_examen = "";
  else if (prem("sujet_corrige")) {
    const i = lecon.sujet_examen.search(/^(?:#{1,3}\s*|\*\*\s*)(?:corrig|correction|solution)/im);
    if (i >= 0) copie.sujet_examen = lecon.sujet_examen.slice(0, i);
    copie.sujet_corrige_verrouille = true;
  }
  copie.acces = Object.fromEntries(
    Object.entries(a).map(([k, v]) => [k, { premium: v?.premium === true, verrouille: v?.premium === true }]),
  ) as AccesLecon;
  return copie;
}
