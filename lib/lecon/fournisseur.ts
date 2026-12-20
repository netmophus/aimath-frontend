/**
 * Fournisseur de contenu de la page de lecture : une seule interface, deux sources.
 *  - réseau : résumé + une requête par rubrique / énoncé / correction, avec cache mémoire (lib/lecon/chargement.ts) ;
 *  - local  : copie hors-ligne complète (IndexedDB), lue sans réseau.
 * La page et ses composants ne savent pas laquelle des deux ils utilisent.
 */

import { ApiError } from "@/lib/api";
import {
  getCorrigeExercice,
  getEnonceExercice,
  getGlossaireLecon,
  getLeconResume,
  getRubriqueEleve,
  type CleRubrique,
  type CorrigeExercice,
  type EnonceExercice,
  type ExerciceCatalogue,
  type LeconEleve,
  type LeconResume,
  type RubriqueEleve,
  type TermeCatalogue,
  type TermeGlossaireEleve,
} from "@/lib/eleveApi";
import { aDuTexte } from "@/lib/lecon/rubriques";
import { charger } from "@/lib/lecon/chargement";
import { estVerrouillee } from "@/lib/lecon/acces";
import { scinderEnonceEtCorrige } from "@/lib/scinderExamen";
import { courtDepuisDefinition, trierAlphabetique } from "@/lib/lecon/glossaire";

export interface FournisseurContenu {
  rubrique(cle: CleRubrique, signal?: AbortSignal): Promise<RubriqueEleve>;
  enonce(exercice: number, signal?: AbortSignal): Promise<EnonceExercice>;
  corrige(exercice: number, signal?: AbortSignal): Promise<CorrigeExercice>;
  /** Catalogue compact des termes de la leçon (les définitions complètes s'ouvrent à la demande). */
  glossaire(signal?: AbortSignal): Promise<TermeCatalogue[]>;
  /** Préfixe de cache : lire un contenu déjà chargé sans attendre (retour rapide vers une rubrique). */
  cle(suffixe: string): string;
}

/** Empreinte opaque (jamais le numéro de téléphone lui-même) : sépare les caches de deux élèves / deux états d'abonnement. */
export function cleSession(identifiant: string, abonne: boolean): string {
  let h = 5381;
  for (let i = 0; i < identifiant.length; i++) h = ((h << 5) + h + identifiant.charCodeAt(i)) | 0;
  return `s${(h >>> 0).toString(36)}${abonne ? "a" : "g"}`;
}

export function fournisseurReseau(leconId: number, session: string): FournisseurContenu {
  const cle = (suffixe: string) => `${session}:${leconId}:${suffixe}`;
  return {
    cle,
    rubrique: (c, signal) => charger(cle(`rub:${c}`), (s) => getRubriqueEleve(leconId, c, { signal: s }), signal),
    enonce: (id, signal) => charger(cle(`enonce:${id}`), (s) => getEnonceExercice(leconId, id, { signal: s }), signal),
    // La correction n'est demandée qu'après une action explicite ; le serveur répond 403 sans le droit.
    corrige: (id, signal) => charger(cle(`corrige:${id}`), (s) => getCorrigeExercice(leconId, id, { signal: s }), signal),
    glossaire: (signal) => charger(cle("glossaire"), (s) => getGlossaireLecon(leconId, { signal: s }).then((r) => r.termes), signal),
  };
}

export function resumeReseau(leconId: number, session: string, signal?: AbortSignal): Promise<LeconResume> {
  return charger(`${session}:${leconId}:resume`, (s) => getLeconResume(leconId, { signal: s }), signal);
}

// ---------------------------------------------------------------------------------------------- source locale

const CHAMPS: Record<CleRubrique, (l: LeconEleve) => string> = {
  pourquoi: (l) => l.histoire ?? "",
  prerequis: (l) => l.prerequis_texte ?? "",
  cours: (l) => l.cours_redige ?? "",
  a_retenir: (l) => l.a_retenir ?? "",
  demonstrations: (l) => l.demonstrations ?? "",
  examen: (l) => l.sujet_examen ?? "",
  simuler: (l) => l.simuler_pour_comprendre ?? "",
  plus_loin: (l) => l.pour_aller_plus_loin ?? "",
};

const CLE_ACCES: Record<CleRubrique, Parameters<typeof estVerrouillee>[1]> = {
  pourquoi: "histoire",
  prerequis: "prerequis",
  cours: "cours",
  a_retenir: "a_retenir",
  demonstrations: "demonstrations",
  examen: "sujet_enonce",
  simuler: "simuler",
  plus_loin: "plus_loin",
};

const RE_TITRE = /^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/m;
const RE_DUREE = /Durée\s+indicative\s*:?\s*\**\s*:?\s*([^—\n*|]+)/i;
const RE_COMPETENCES = /Compétences?\s+évaluées?\s*:?\s*\**\s*:?\s*([^\n]+)/i;

/** Titre, durée et compétences lus dans un énoncé (miroir de programme/eleve_rubriques.py:meta_exercice). */
export function metaExercice(enonce: string): { titre: string; duree: string; competences: string } {
  const m = RE_TITRE.exec(enonce ?? "");
  const titre = (m?.[1] ?? "").replace(/\*\*/g, "").trim().replace(/^(?:Exercice|Corrigé)\s*\d*\s*:\s*/i, "");
  const d = RE_DUREE.exec(enonce ?? "");
  const c = RE_COMPETENCES.exec(enonce ?? "");
  return {
    titre: titre.slice(0, 200),
    duree: (d?.[1] ?? "").trim().replace(/^[ .]+|[ .]+$/g, "").slice(0, 60),
    competences: (c?.[1] ?? "").replace(/\*\*/g, "").trim().slice(0, 300),
  };
}

/** Résumé équivalent à celui du serveur, calculé depuis une copie hors-ligne complète. */
export function resumeDepuisLecon(lecon: LeconEleve, nbTermes = 0): LeconResume {
  const presence = Object.fromEntries(
    (Object.keys(CHAMPS) as CleRubrique[]).map((c) => [c, aDuTexte(CHAMPS[c](lecon))])
  ) as Record<CleRubrique, boolean>;
  const exercices: ExerciceCatalogue[] = lecon.exercices.map((e) => ({
    id: e.id,
    ordre: e.ordre,
    difficulte: e.difficulte,
    ...(e.enonce_verrouille ? { titre: "", duree: "", competences: "" } : metaExercice(e.enonce)),
    a_corrige: aDuTexte(e.corrige) || e.corrige_verrouille === true,
    enonce_verrouille: e.enonce_verrouille === true,
    corrige_verrouille: e.corrige_verrouille === true,
  }));
  return {
    id: lecon.id,
    titre: lecon.titre,
    notion: lecon.notion,
    objectifs_pedagogiques: lecon.objectifs_pedagogiques ?? "",
    presence,
    verrouille: lecon.verrouille,
    acces: lecon.acces ?? {},
    sujet_corrige_verrouille: lecon.sujet_corrige_verrouille === true,
    glossaire_nb: nbTermes,
    exercices,
    videos: lecon.videos ?? [],
    ressources: lecon.ressources ?? [],
  };
}

export function fournisseurLocal(lecon: LeconEleve, termes: Record<string, TermeGlossaireEleve> = {}): FournisseurContenu {
  return {
    cle: (suffixe) => `local:${lecon.id}:${suffixe}`,
    async rubrique(c) {
      const verrouille = lecon.acces ? estVerrouillee(lecon.acces, CLE_ACCES[c]) : c !== "pourquoi" && lecon.verrouille === true;
      const brut = CHAMPS[c](lecon);
      const rep: RubriqueEleve = { cle: c, contenu: brut, verrouille };
      if (c === "examen") {
        rep.sujet_corrige_verrouille = lecon.sujet_corrige_verrouille === true;
        if (lecon.sujet_corrige_verrouille) rep.contenu = scinderEnonceEtCorrige(brut).enonce;
      }
      return rep;
    },
    async enonce(id) {
      const e = lecon.exercices.find((x) => x.id === id);
      if (!e) throw new ApiError(404, "Exercice introuvable.", null);
      return {
        id,
        enonce: e.enonce_verrouille ? "" : e.enonce,
        enonce_verrouille: e.enonce_verrouille === true,
        corrige_verrouille: e.corrige_verrouille === true,
        a_corrige: aDuTexte(e.corrige) || e.corrige_verrouille === true,
      };
    },
    async glossaire() {
      return trierAlphabetique(
        Object.values(termes).map((t) => ({ slug: t.slug, terme: t.terme, court: courtDepuisDefinition(t.definition), propre: t.lecon_liee?.id === lecon.id }))
      );
    },
    async corrige(id) {
      const e = lecon.exercices.find((x) => x.id === id);
      if (!e) throw new ApiError(404, "Exercice introuvable.", null);
      if (e.corrige_verrouille) throw new ApiError(403, "Cette correction est réservée aux abonnés.", null);
      return { id, corrige: e.corrige };
    },
  };
}
