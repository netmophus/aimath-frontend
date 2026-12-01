/**
 * Blocs Markdown du Laboratoire de dynamique : machine-atwood, pendule-conique, monte-charge,
 * vehicule-virage, solide-sphere et labo-dynamique (six onglets). Une directive par ligne « clé: valeur », valeurs
 * numériques en unités SI SANS unité écrite, valeurs par défaut valides, validation stricte avec messages en français.
 */
import {
  ATWOOD_DEFAUT,
  MONTE_DEFAUT,
  PENDULE_DEFAUT,
  SPHERE_DEFAUT,
  VIRAGE_DEFAUT,
  type ParamsAtwood,
  type ParamsMonteCharge,
  type ParamsPendule,
  type ParamsSphere,
  type ParamsVirage,
} from "@/lib/dynamique";
import {
  ALPHA_MAX,
  ALPHA_MIN,
  ASCENSEUR_DEFAUT,
  ATWOOD_APP_DEFAUT,
  CHARIOT_DEFAUT,
  PENDULE_APP_DEFAUT,
  VIRAGE_APP_DEFAUT,
  alphaDepuisOmega,
  kmhVersMs,
  type ParamsAscenseur,
  type ParamsAtwoodApp,
  type ParamsChariot,
  type ParamsPenduleApp,
  type ParamsVirageApp,
} from "@/lib/dynamiqueApplications";
import {
  CHOC_DEFAUT,
  FORCE_MASSE_DEFAUT,
  FORMES,
  PLAN_FROTTEMENT_DEFAUT,
  REGLE_DEFAUT,
  SOLIDE_DEFAUT,
  regleAuSolDepart,
  type FormeSolide,
  type ParamsChoc,
  type ParamsForceMasse,
  type ParamsPlanFrottement,
  type ParamsRegle,
  type ParamsSolide,
} from "@/lib/dynamiqueSolide";
import { SPHERE_SOMMET, THETA0_MAX, V0_MAX, verifierSphere } from "@/lib/dynamiqueSphereApp";
import {
  CIRCULAIRE_DEFAUT,
  HORIZONTAL_DEFAUT,
  INCLINE_ENERGIE_DEFAUT,
  estConfigurationEnergie,
  reactionHorizontale,
  type ConfigurationEnergie,
  type InitialEnergie,
  type ParamsCirculaire,
  type ParamsHorizontal,
  type ParamsInclineE,
} from "@/lib/dynamiqueEnergie";

export class LaboDynamiqueSyntaxeError extends Error {}

export const ONGLETS_DYNAMIQUE = ["plan", "atwood", "pendule", "monte-charge", "virage", "sphere"] as const;
export type OngletDynamique = (typeof ONGLETS_DYNAMIQUE)[number];

/** Langages de blocs gérés (le premier de chaque paire est le nom du bloc Markdown). */
export const BLOCS_DYNAMIQUE = {
  "machine-atwood": "atwood",
  "pendule-conique": "pendule",
  "monte-charge": "monte-charge",
  "vehicule-virage": "virage",
  "solide-sphere": "sphere",
  "labo-dynamique": "labo",
} as const;
export type LangageDynamique = keyof typeof BLOCS_DYNAMIQUE;
export const estLangageDynamique = (l: string | null | undefined): l is LangageDynamique => !!l && Object.prototype.hasOwnProperty.call(BLOCS_DYNAMIQUE, l);

/**
 * Expériences du laboratoire de dynamique de Terminale D (« solide »), accessibles par le bloc `labo-dynamique` avec l'une de ces
 * valeurs d'onglet. Les six onglets ci-dessus (Terminale C) gardent leur comportement d'origine.
 */
export const ONGLETS_SOLIDE = ["force-masse", "plan-frottement", "quantite-mouvement", "solide-rigide", "energie-cinetique"] as const;
export type OngletSolide = (typeof ONGLETS_SOLIDE)[number];
export const estOngletSolide = (o: string): o is OngletSolide => (ONGLETS_SOLIDE as readonly string[]).includes(o);

/** Paramètres initiaux facultatifs des expériences « solide ». */
export interface InitialSolide {
  "force-masse"?: ParamsForceMasse;
  "plan-frottement"?: ParamsPlanFrottement;
  "quantite-mouvement"?: ParamsChoc;
  "solide-rigide"?: ParamsSolide;
  /** mode « Lancer d'une règle » de l'expérience solide-rigide */
  "solide-regle"?: ParamsRegle;
  /** simulateur « Travail et énergie cinétique » (phase 3) */
  "energie-cinetique"?: InitialEnergie;
}

/**
 * Expériences ENRICHIES (phase 2) des quatre applications historiques : monte-charge (ascenseur), atwood (poulies), virage et
 * pendule (pendule conique). Elles s'activent avec la directive explicite `version: enrichie` ; sans elle, les anciennes
 * directives gardent exactement leur comportement d'origine (modèles de `lib/dynamique.ts`).
 */
export const ONGLETS_APPLICATION = ["monte-charge", "atwood", "virage", "pendule", "sphere"] as const;
export type OngletApplication = (typeof ONGLETS_APPLICATION)[number];
export const estOngletApplication = (o: string): o is OngletApplication => (ONGLETS_APPLICATION as readonly string[]).includes(o);
export type ConfigurationPoulies = "atwood" | "chariot";

/** Paramètres initiaux facultatifs des expériences enrichies. */
export interface InitialApplications {
  ascenseur?: ParamsAscenseur;
  "atwood-app"?: ParamsAtwoodApp;
  chariot?: ParamsChariot;
  /** configuration affichée à l'ouverture de la tuile « Poulies » */
  poulies?: ConfigurationPoulies;
  "virage-app"?: ParamsVirageApp;
  "pendule-app"?: ParamsPenduleApp;
  "sphere-app"?: ParamsSphere;
}

export type DonneesDynamique =
  | { kind: "atwood"; params: ParamsAtwood }
  | { kind: "pendule"; params: ParamsPendule }
  | { kind: "monte-charge"; params: ParamsMonteCharge }
  | { kind: "virage"; params: ParamsVirage }
  | { kind: "sphere"; params: ParamsSphere }
  | { kind: "labo"; onglet: OngletDynamique }
  | { kind: "labo"; onglet: OngletSolide; initial?: InitialSolide }
  | { kind: "labo"; onglet: OngletApplication; enrichi: true; initialApp: InitialApplications };

interface Spec {
  champ: string;
  unite: string;
  min: number;
  max: number;
  /** borne basse exclue (valeurs strictement positives) */
  strictMin?: boolean;
}
type Table = Record<string, Spec>;

const NOMBRE = /^[-+]?(\d+([.,]\d+)?|[.,]\d+)(e[-+]?\d+)?$/i;

function lireNombre(cle: string, brut: string, s: Spec): number {
  const texte = brut.trim();
  if (!NOMBRE.test(texte)) {
    throw new LaboDynamiqueSyntaxeError(`"${cle}:" doit être un nombre en ${s.unite}, sans unité écrite (reçu « ${brut} »). Toutes les valeurs sont en unités SI.`);
  }
  const n = Number(texte.replace(",", "."));
  const horsBornes = n < s.min || n > s.max || (s.strictMin && n <= s.min);
  if (!Number.isFinite(n) || horsBornes) {
    throw new LaboDynamiqueSyntaxeError(`"${cle}:" doit être ${s.strictMin ? "strictement supérieur à" : "compris entre"} ${s.min}${s.strictMin ? `` : ` et ${s.max}`} ${s.unite}${s.strictMin ? ` (et au plus ${s.max})` : ""} (reçu ${n}).`);
  }
  return n;
}

function lireDirectives(source: string, table: Table): Record<string, number> {
  const res: Record<string, number> = {};
  const index: Record<string, string> = {};
  for (const cle of Object.keys(table)) index[cle.toLowerCase()] = cle;
  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboDynamiqueSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cleBrute = ligne.slice(0, i).trim();
    const cle = index[cleBrute.toLowerCase()];
    if (!cle) throw new LaboDynamiqueSyntaxeError(`Directive inconnue : « ${cleBrute} » (attendu : ${Object.keys(table).join(", ")}).`);
    if (cle in res) throw new LaboDynamiqueSyntaxeError(`Directive répétée : « ${cle} ».`);
    res[cle] = lireNombre(cle, ligne.slice(i + 1), table[cle]);
  }
  return res;
}

const G: Spec = { champ: "g", unite: "m/s²", min: 1, max: 20 };

const T_ATWOOD: Table = {
  masse1: { champ: "m1", unite: "kg", min: 0, max: 1000, strictMin: true },
  masse2: { champ: "m2", unite: "kg", min: 0, max: 1000, strictMin: true },
  gravite: G,
  course: { champ: "course", unite: "m", min: 0.2, max: 5 },
};
const T_PENDULE: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 100, strictMin: true },
  longueur: { champ: "l", unite: "m", min: 0.1, max: 5 },
  angle: { champ: "theta", unite: "degrés", min: 1, max: 85 },
  omega: { champ: "omega", unite: "rad/s", min: 0, max: 50, strictMin: true },
  gravite: G,
};
const T_MONTE: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 100000, strictMin: true },
  gravite: G,
  acceleration: { champ: "a", unite: "m/s²", min: -20, max: 20 },
  vitesse: { champ: "v0", unite: "m/s", min: -20, max: 20 },
  hauteur: { champ: "hauteur", unite: "m", min: 5, max: 200 },
};
const T_VIRAGE: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 100000, strictMin: true },
  vitesse: { champ: "v", unite: "m/s", min: 0, max: 100, strictMin: true },
  rayon: { champ: "R", unite: "m", min: 1, max: 1000 },
  gravite: G,
  mu: { champ: "mu", unite: "(sans unité)", min: 0, max: 2, strictMin: true },
};
const T_SPHERE: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 1000, strictMin: true },
  rayon: { champ: "R", unite: "m", min: 0.2, max: 50 },
  gravite: G,
  angleInitial: { champ: "theta0", unite: "degrés", min: 0.1, max: 60 },
  vitesse: { champ: "v0", unite: "m/s", min: 0, max: 30 },
};

const T_SPHERE_APP: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 1000, strictMin: true },
  rayon: { champ: "R", unite: "m", min: 0.2, max: 50 },
  gravite: G,
  angleInitial: { champ: "theta0", unite: `degrés, entre 0 et ${THETA0_MAX}`, min: 0, max: THETA0_MAX },
  vitesse: { champ: "v0", unite: `m/s, tangentielle, vers le bas de la sphère, entre 0 et ${V0_MAX}`, min: 0, max: V0_MAX },
};
const T_ENERGIE_HORIZONTAL: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 1000, strictMin: true },
  vitesse: { champ: "v0", unite: "m/s, positive vers la droite", min: -20, max: 20 },
  force: { champ: "F", unite: "N, algébrique", min: -1000, max: 1000 },
  angleForce: { champ: "beta", unite: "degrés avec l'horizontale, positif vers le haut, entre -80 et 80", min: -80, max: 80 },
  adherence: { champ: "mus", unite: "(sans unité)", min: 0, max: 1 },
  glissement: { champ: "muk", unite: "(sans unité)", min: 0, max: 1 },
  gravite: G,
  distance: { champ: "d", unite: "m, de part et d'autre de la position initiale", min: 0.5, max: 50 },
};
const T_ENERGIE_INCLINE: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 1000, strictMin: true },
  angle: { champ: "alpha", unite: "degrés", min: 0, max: 80 },
  gravite: G,
  adherence: { champ: "mus", unite: "(sans unité)", min: 0, max: 2 },
  glissement: { champ: "muk", unite: "(sans unité)", min: 0, max: 2 },
  vitesse: { champ: "v0", unite: "m/s, négative vers le haut du plan", min: -20, max: 20 },
  longueur: { champ: "L", unite: "m", min: 0.5, max: 50 },
  position: { champ: "x0", unite: "m depuis le sommet", min: 0, max: 50 },
  forcePlan: { champ: "Fplan", unite: "N, parallèle au plan, positive vers le bas", min: -1000, max: 1000 },
};
const T_ENERGIE_CIRCULAIRE: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 1000, strictMin: true },
  rayon: { champ: "R", unite: "m", min: 0.2, max: 100 },
  vitesse: { champ: "v", unite: "m/s", min: 0, max: 50, strictMin: true },
  gravite: G,
};

const T_FORCE_MASSE: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 1000, strictMin: true },
  force: { champ: "F", unite: "N, algébrique", min: -10000, max: 10000 },
  duree: { champ: "tF", unite: "s", min: 0.5, max: 10 },
  adherence: { champ: "mus", unite: "(sans unité)", min: 0, max: 2 },
  glissement: { champ: "muk", unite: "(sans unité)", min: 0, max: 2 },
  /** ancienne directive, conservée : un seul coefficient pour μs et μc */
  frottement: { champ: "mu", unite: "(sans unité)", min: 0, max: 2 },
  gravite: G,
  vitesse: { champ: "v0", unite: "m/s, algébrique", min: -20, max: 20 },
};
const T_REGLE: Table = {
  longueur: { champ: "L", unite: "m", min: 0, max: 3, strictMin: true },
  masse: { champ: "m", unite: "kg", min: 0, max: 10, strictMin: true },
  hauteur: { champ: "y0", unite: "m", min: 0, max: 50 },
  vitesse: { champ: "v0", unite: "m/s", min: 0, max: 30 },
  angleLancement: { champ: "beta", unite: "degrés", min: -90, max: 90 },
  angleRegle: { champ: "theta0", unite: "degrés", min: 0, max: 360 },
  omega: { champ: "omega", unite: "rad/s", min: -30, max: 30 },
  gravite: G,
};
const T_PLAN_FROTTEMENT: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 1000, strictMin: true },
  angle: { champ: "alpha", unite: "degrés", min: 0, max: 80 },
  gravite: G,
  adherence: { champ: "mus", unite: "(sans unité)", min: 0, max: 2 },
  glissement: { champ: "muk", unite: "(sans unité)", min: 0, max: 2 },
  vitesse: { champ: "v0", unite: "m/s, négative vers le haut du plan", min: -20, max: 20 },
  longueur: { champ: "L", unite: "m", min: 2, max: 50 },
  position: { champ: "x0", unite: "m depuis le sommet", min: 0, max: 50 },
};
const T_CHOC: Table = {
  masse1: { champ: "m1", unite: "kg", min: 0, max: 1000, strictMin: true },
  masse2: { champ: "m2", unite: "kg", min: 0, max: 1000, strictMin: true },
  vitesse1: { champ: "v1", unite: "m/s", min: -20, max: 20 },
  vitesse2: { champ: "v2", unite: "m/s", min: -20, max: 20 },
  restitution: { champ: "e", unite: "(sans unité)", min: 0, max: 1 },
  energie: { champ: "E", unite: "J", min: 0, max: 1000, strictMin: true },
  ecart: { champ: "ecart", unite: "m", min: 0.5, max: 10 },
};
const T_SOLIDE: Table = {
  vitesseX: { champ: "vGx", unite: "m/s", min: -20, max: 20 },
  vitesseY: { champ: "vGy", unite: "m/s", min: -20, max: 20 },
  accelerationX: { champ: "aGx", unite: "m/s²", min: -20, max: 20 },
  accelerationY: { champ: "aGy", unite: "m/s²", min: -20, max: 20 },
  omega: { champ: "omega", unite: "rad/s", min: -20, max: 20 },
  angle: { champ: "theta0", unite: "degrés", min: 0, max: 360 },
};

const T_ASCENSEUR: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 1000, strictMin: true },
  acceleration: { champ: "a", unite: "m/s², intensité", min: 0, max: 20 },
  vitesseMax: { champ: "vmax", unite: "m/s", min: 0, max: 30 },
  dureeAcceleration: { champ: "tA", unite: "s", min: 0, max: 60 },
  dureeUniforme: { champ: "tB", unite: "s", min: 0, max: 60 },
  dureeFreinage: { champ: "tC", unite: "s", min: 0, max: 60 },
  gravite: G,
};
const T_ATWOOD_APP: Table = {
  masse1: { champ: "m1", unite: "kg", min: 0, max: 1000, strictMin: true },
  masse2: { champ: "m2", unite: "kg", min: 0, max: 1000, strictMin: true },
  gravite: G,
  course: { champ: "course", unite: "m", min: 0.2, max: 5 },
};
const T_CHARIOT: Table = {
  masse1: { champ: "m1", unite: "kg", min: 0, max: 1000, strictMin: true },
  masse2: { champ: "m2", unite: "kg", min: 0, max: 1000, strictMin: true },
  adherence: { champ: "mus", unite: "(sans unité)", min: 0, max: 1 },
  glissement: { champ: "muk", unite: "(sans unité)", min: 0, max: 1 },
  gravite: G,
  longueur: { champ: "longueur", unite: "m", min: 0.5, max: 10 },
  hauteur: { champ: "hauteur", unite: "m", min: 0.5, max: 5 },
  vitesse: { champ: "v0", unite: "m/s, positive vers la poulie", min: -5, max: 5 },
};
const T_VIRAGE_APP: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 100000, strictMin: true },
  vitesse: { champ: "v", unite: "m/s", min: 0, max: 100, strictMin: true },
  vitesseKmh: { champ: "vKmh", unite: "km/h", min: 0, max: 360, strictMin: true },
  rayon: { champ: "R", unite: "m", min: 1, max: 1000 },
  adherence: { champ: "mu", unite: "(sans unité)", min: 0, max: 2, strictMin: true },
  gravite: G,
};
const T_PENDULE_APP: Table = {
  masse: { champ: "m", unite: "kg", min: 0, max: 100, strictMin: true },
  longueur: { champ: "L", unite: "m", min: 0.1, max: 5 },
  angle: { champ: "alpha", unite: "degrés, entre 1 et 85 (0° et 90° exclus)", min: ALPHA_MIN, max: ALPHA_MAX },
  omega: { champ: "omega", unite: "rad/s", min: 0, max: 50, strictMin: true },
  gravite: G,
};

function appliquer<T extends object>(defaut: T, table: Table, lues: Record<string, number>): T {
  const r = { ...defaut } as Record<string, unknown>;
  for (const [cle, valeur] of Object.entries(lues)) r[table[cle].champ] = valeur;
  return r as T;
}

export function parserBlocDynamique(langage: LangageDynamique, source: string): DonneesDynamique {
  switch (langage) {
    case "machine-atwood":
      return { kind: "atwood", params: appliquer(ATWOOD_DEFAUT, T_ATWOOD, lireDirectives(source, T_ATWOOD)) };
    case "pendule-conique": {
      const l = lireDirectives(source, T_PENDULE);
      if ("angle" in l && "omega" in l) {
        throw new LaboDynamiqueSyntaxeError('Choisis "angle:" OU "omega:" : un pendule conique ne peut pas fixer indépendamment θ et ω (ils sont liés par cos θ = g / (ℓω²)).');
      }
      const params = appliquer(PENDULE_DEFAUT, T_PENDULE, l);
      params.mode = "omega" in l ? "omega" : "angle";
      return { kind: "pendule", params };
    }
    case "monte-charge": {
      const params = appliquer(MONTE_DEFAUT, T_MONTE, lireDirectives(source, T_MONTE));
      if (params.a <= -params.g) {
        throw new LaboDynamiqueSyntaxeError(`"acceleration:" doit être supérieure à −g = ${-params.g} m/s² : sinon la tension du câble serait nulle ou négative (câble détendu, le modèle du câble tendu ne s'applique plus).`);
      }
      return { kind: "monte-charge", params };
    }
    case "vehicule-virage": {
      const l = lireDirectives(source, T_VIRAGE);
      const params = appliquer(VIRAGE_DEFAUT, T_VIRAGE, l);
      params.adherence = "mu" in l;
      return { kind: "virage", params };
    }
    case "solide-sphere":
      return { kind: "sphere", params: appliquer(SPHERE_DEFAUT, T_SPHERE, lireDirectives(source, T_SPHERE)) };
    case "labo-dynamique":
      return parserLabo(source);
  }
}

const TOUS_ONGLETS: readonly string[] = [...ONGLETS_DYNAMIQUE, ...ONGLETS_SOLIDE];

/** Bloc `labo-dynamique` : `onglet:` choisit l'expérience ; les expériences « solide » acceptent en plus leurs paramètres. */
function parserLabo(source: string): DonneesDynamique {
  let onglet = "plan";
  const autres: string[] = [];
  const textes: Record<string, string> = {};
  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboDynamiqueSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    if (cle === "onglet") {
      const valeur = ligne.slice(i + 1).trim().toLowerCase();
      if (!TOUS_ONGLETS.includes(valeur)) throw new LaboDynamiqueSyntaxeError(`Onglet inconnu : « ${valeur} » (attendu : ${TOUS_ONGLETS.join(", ")}).`);
      onglet = valeur;
    } else if (cle === "version" || cle === "configuration" || cle === "sens") {
      if (cle in textes) throw new LaboDynamiqueSyntaxeError(`Directive répétée : « ${cle} ».`);
      textes[cle] = ligne.slice(i + 1).trim().toLowerCase();
    } else autres.push(ligne);
  }
  if (estOngletApplication(onglet) && textes.version !== undefined) return parserApplicationEnrichie(onglet, textes, autres);
  const [premiere] = Object.keys(textes).filter((c) => !(onglet === "energie-cinetique" && c === "configuration"));
  if (premiere) {
    const raison = premiere === "version" ? `"version:" n'existe que pour les applications monte-charge, atwood, virage et pendule` : `"${premiere}:" n'est accepté qu'avec "version: enrichie"`;
    throw new LaboDynamiqueSyntaxeError(`${raison} (onglet « ${onglet} »).`);
  }
  if (!estOngletSolide(onglet)) {
    // laboratoire de Terminale C : seule la directive « onglet » existe (comportement d'origine)
    if (autres.length) {
      const cle = autres[0].slice(0, autres[0].indexOf(":")).trim().toLowerCase();
      throw new LaboDynamiqueSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet).`);
    }
    return { kind: "labo", onglet: onglet as OngletDynamique };
  }
  if (onglet === "energie-cinetique") return parserEnergie(textes, autres);
  if (autres.length === 0) return { kind: "labo", onglet };
  const texte = autres.join("\n");
  switch (onglet) {
    case "force-masse":
      {
        const l = lireDirectives(texte, T_FORCE_MASSE);
        if ("frottement" in l && ("adherence" in l || "glissement" in l)) {
          throw new LaboDynamiqueSyntaxeError('"frottement:" (un seul coefficient, ancienne écriture) ne se combine pas avec "adherence:" / "glissement:" : choisis l\'une ou l\'autre.');
        }
        const params = appliquer(FORCE_MASSE_DEFAUT, T_FORCE_MASSE, l) as ParamsForceMasse & { mu?: number };
        if ("frottement" in l) {
          params.mus = l.frottement;
          params.muk = l.frottement;
        } else if ("adherence" in l && !("glissement" in l)) params.muk = params.mus;
        else if ("glissement" in l && !("adherence" in l)) params.mus = params.muk;
        delete params.mu;
        if (params.muk > params.mus) {
          throw new LaboDynamiqueSyntaxeError(`"glissement:" (μc = ${params.muk}) ne peut pas dépasser "adherence:" (μs = ${params.mus}) : on a 0 ≤ μc ≤ μs.`);
        }
        return { kind: "labo", onglet, initial: { "force-masse": params } };
      }
    case "plan-frottement": {
      const l = lireDirectives(texte, T_PLAN_FROTTEMENT);
      const params = appliquer(PLAN_FROTTEMENT_DEFAUT, T_PLAN_FROTTEMENT, l);
      if (params.muk > params.mus) {
        throw new LaboDynamiqueSyntaxeError(`"glissement:" (μk = ${params.muk}) ne peut pas dépasser "adherence:" (μs = ${params.mus}) : le coefficient de glissement est inférieur ou égal au coefficient d'adhérence.`);
      }
      if (!("position" in l)) params.x0 = Math.min(params.L, params.v0 < 0 ? params.L - 0.5 : 0.5);
      if (params.x0 > params.L) throw new LaboDynamiqueSyntaxeError(`"position:" (${params.x0} m) doit être inférieure ou égale à "longueur:" (${params.L} m).`);
      return { kind: "labo", onglet, initial: { "plan-frottement": params } };
    }
    case "quantite-mouvement": {
      const l = lireDirectives(texte, T_CHOC);
      const params = appliquer(CHOC_DEFAUT, T_CHOC, l);
      if ("energie" in l) {
        const interdits = ["vitesse2", "restitution", "ecart"].filter((c) => c in l);
        if (interdits.length) throw new LaboDynamiqueSyntaxeError(`"energie:" active la séparation par ressort : "${interdits[0]}:" n'a alors pas de sens (les deux mobiles partent d'une même vitesse "vitesse1:").`);
        params.mode = "separation";
        params.v2 = params.v1;
      } else {
        params.mode = "collision";
      }
      return { kind: "labo", onglet, initial: { "quantite-mouvement": params } };
    }
    default: {
      // « forme: triangle | barre » et « mode: regle » sont les seules directives non numériques
      let forme: FormeSolide = SOLIDE_DEFAUT.forme;
      let regle = false;
      let formeDonnee = false;
      const numeriques: string[] = [];
      for (const ligne of autres) {
        const [cle, ...reste] = ligne.split(":");
        const nom = cle.trim().toLowerCase();
        const v = reste.join(":").trim().toLowerCase();
        if (nom === "forme") {
          if (!(v in FORMES)) throw new LaboDynamiqueSyntaxeError(`"forme:" doit valoir ${Object.keys(FORMES).join(" ou ")} (reçu « ${v} »).`);
          forme = v as FormeSolide;
          formeDonnee = true;
        } else if (nom === "mode") {
          if (v !== "regle" && v !== "points") throw new LaboDynamiqueSyntaxeError(`"mode:" doit valoir points ou regle (reçu « ${v} »).`);
          regle = v === "regle";
        } else numeriques.push(ligne);
      }
      if (regle) {
        if (formeDonnee) throw new LaboDynamiqueSyntaxeError('"forme:" n\'a pas de sens avec "mode: regle" (la règle est une barre homogène de longueur "longueur:").');
        const r = appliquer(REGLE_DEFAUT, T_REGLE, lireDirectives(numeriques.join("\n"), T_REGLE));
        if (regleAuSolDepart(r)) {
          throw new LaboDynamiqueSyntaxeError(`La règle touche le sol dès le départ : "hauteur:" (${r.y0} m) doit dépasser (longueur / 2) × |sin(angleRegle)| = ${((r.L / 2) * Math.abs(Math.sin((r.theta0 * Math.PI) / 180))).toFixed(2)} m.`);
        }
        return { kind: "labo", onglet: "solide-rigide", initial: { "solide-regle": r } };
      }
      const params = appliquer(SOLIDE_DEFAUT, T_SOLIDE, lireDirectives(numeriques.join("\n"), T_SOLIDE));
      params.forme = forme;
      return { kind: "labo", onglet: "solide-rigide", initial: { "solide-rigide": params } };
    }
  }
}

/** Simulateur « Travail et énergie cinétique » : `configuration: horizontal | incline | circulaire` + paramètres de la configuration. */
function parserEnergie(textes: Record<string, string>, autres: string[]): DonneesDynamique {
  const configuration = lireTexte("configuration", textes.configuration, ["horizontal", "incline", "circulaire"], "horizontal");
  if (!estConfigurationEnergie(configuration)) throw new LaboDynamiqueSyntaxeError("Configuration inconnue.");
  const texte = autres.join("\n");
  const initial: InitialEnergie = { configuration: configuration as ConfigurationEnergie };
  if (configuration === "horizontal") {
    const l = lireDirectives(texte, T_ENERGIE_HORIZONTAL);
    const params = appliquer(HORIZONTAL_DEFAUT, T_ENERGIE_HORIZONTAL, l) as ParamsHorizontal;
    if ("adherence" in l && !("glissement" in l)) params.muk = params.mus;
    else if ("glissement" in l && !("adherence" in l)) params.mus = params.muk;
    if (params.muk > params.mus) throw new LaboDynamiqueSyntaxeError(`"glissement:" (μc = ${params.muk}) ne peut pas dépasser "adherence:" (μs = ${params.mus}) : on a 0 ≤ μc ≤ μs.`);
    if (reactionHorizontale(params) < 0) {
      throw new LaboDynamiqueSyntaxeError(`La force appliquée soulèverait le solide : R_N = m g − F sin β = ${reactionHorizontale(params).toFixed(2)} N est négative. Le modèle de contact exige R_N ≥ 0 : réduis "force:" ou "angleForce:".`);
    }
    initial.horizontal = params;
  } else if (configuration === "incline") {
    const l = lireDirectives(texte, T_ENERGIE_INCLINE);
    const params = appliquer(INCLINE_ENERGIE_DEFAUT, T_ENERGIE_INCLINE, l) as ParamsInclineE;
    if ("adherence" in l && !("glissement" in l)) params.muk = params.mus;
    else if ("glissement" in l && !("adherence" in l)) params.mus = params.muk;
    if (params.muk > params.mus) throw new LaboDynamiqueSyntaxeError(`"glissement:" (μc = ${params.muk}) ne peut pas dépasser "adherence:" (μs = ${params.mus}) : on a 0 ≤ μc ≤ μs.`);
    if (params.x0 > params.L) throw new LaboDynamiqueSyntaxeError(`"position:" (${params.x0} m) ne peut pas dépasser "longueur:" (${params.L} m).`);
    initial.incline = params;
  } else {
    initial.circulaire = appliquer(CIRCULAIRE_DEFAUT, T_ENERGIE_CIRCULAIRE, lireDirectives(texte, T_ENERGIE_CIRCULAIRE)) as ParamsCirculaire;
  }
  return { kind: "labo", onglet: "energie-cinetique", initial: { "energie-cinetique": initial } };
}

function lireTexte(cle: string, valeur: string | undefined, permis: readonly string[], defaut: string): string {
  if (valeur === undefined) return defaut;
  if (!permis.includes(valeur)) throw new LaboDynamiqueSyntaxeError(`"${cle}:" doit valoir ${permis.join(" ou ")} (reçu « ${valeur} »).`);
  return valeur;
}

/** Applications enrichies (phase 2) : `version: enrichie` + paramètres propres à chaque expérience. */
function parserApplicationEnrichie(onglet: OngletApplication, textes: Record<string, string>, autres: string[]): DonneesDynamique {
  const version = textes.version;
  if (version !== "enrichie") throw new LaboDynamiqueSyntaxeError(`"version:" doit valoir enrichie (reçu « ${version} »). Sans cette directive, l'expérience garde son comportement d'origine.`);
  const interdit = (cle: string, quand: string) => {
    if (cle in textes) throw new LaboDynamiqueSyntaxeError(`"${cle}:" n'existe pas pour ${quand}.`);
  };
  const texte = autres.join("\n");
  const initialApp: InitialApplications = {};
  switch (onglet) {
    case "monte-charge": {
      interdit("configuration", "l'ascenseur");
      const sens = lireTexte("sens", textes.sens, ["montee", "descente"], "montee");
      const params = appliquer(ASCENSEUR_DEFAUT, T_ASCENSEUR, lireDirectives(texte, T_ASCENSEUR));
      params.sens = sens === "montee" ? 1 : -1;
      if (params.a > params.g) {
        throw new LaboDynamiqueSyntaxeError(`"acceleration:" (${params.a} m/s²) ne peut pas dépasser "gravite:" (${params.g} m/s²) : au-delà, la personne quitterait le plancher pendant une accélération vers le bas et la réaction normale ne pourrait pas rester positive.`);
      }
      initialApp.ascenseur = params;
      break;
    }
    case "atwood": {
      interdit("sens", "les poulies");
      const conf = lireTexte("configuration", textes.configuration, ["atwood", "chariot"], "atwood") as ConfigurationPoulies;
      initialApp.poulies = conf;
      if (conf === "atwood") {
        initialApp["atwood-app"] = appliquer(ATWOOD_APP_DEFAUT, T_ATWOOD_APP, lireDirectives(texte, T_ATWOOD_APP));
        break;
      }
      const l = lireDirectives(texte, T_CHARIOT);
      const params = appliquer(CHARIOT_DEFAUT, T_CHARIOT, l);
      if ("adherence" in l && !("glissement" in l)) params.muk = params.mus;
      else if ("glissement" in l && !("adherence" in l)) params.mus = params.muk;
      if (params.muk > params.mus) {
        throw new LaboDynamiqueSyntaxeError(`"glissement:" (μc = ${params.muk}) ne peut pas dépasser "adherence:" (μs = ${params.mus}) : on a 0 ≤ μc ≤ μs.`);
      }
      initialApp.chariot = params;
      break;
    }
    case "virage": {
      interdit("configuration", "le virage");
      interdit("sens", "le virage");
      const l = lireDirectives(texte, T_VIRAGE_APP);
      if ("vitesse" in l && "vitesseKmh" in l) throw new LaboDynamiqueSyntaxeError('Choisis "vitesse:" (en m/s) OU "vitesseKmh:" (en km/h) : la même grandeur ne peut pas être donnée deux fois.');
      const params = appliquer(VIRAGE_APP_DEFAUT, T_VIRAGE_APP, l) as ParamsVirageApp & { vKmh?: number };
      if ("vitesseKmh" in l) params.v = kmhVersMs(l.vitesseKmh);
      delete params.vKmh;
      initialApp["virage-app"] = params;
      break;
    }
    case "sphere": {
      interdit("configuration", "la sphère");
      interdit("sens", "la sphère");
      const params = appliquer(SPHERE_SOMMET, T_SPHERE_APP, lireDirectives(texte, T_SPHERE_APP));
      const erreur = verifierSphere(params);
      if (erreur) throw new LaboDynamiqueSyntaxeError(erreur);
      initialApp["sphere-app"] = params;
      break;
    }
    case "pendule": {
      interdit("configuration", "le pendule conique");
      interdit("sens", "le pendule conique");
      const l = lireDirectives(texte, T_PENDULE_APP);
      if ("angle" in l && "omega" in l) {
        throw new LaboDynamiqueSyntaxeError('Choisis "angle:" OU "omega:" : un pendule conique ne peut pas fixer indépendamment α et ω (ils sont liés par cos α = g / (L ω²)).');
      }
      const params = appliquer(PENDULE_APP_DEFAUT, T_PENDULE_APP, l) as ParamsPenduleApp & { omega?: number };
      if ("omega" in l) {
        const alpha = alphaDepuisOmega(params.L, params.g, l.omega);
        if (alpha === null) {
          throw new LaboDynamiqueSyntaxeError(`"omega:" (${l.omega} rad/s) ne correspond à aucun angle entre ${ALPHA_MIN}° et ${ALPHA_MAX}° : il faut ω² > g / L = ${(params.g / params.L).toFixed(2)} rad²/s² (cos α = g / (L ω²)).`);
        }
        params.alpha = alpha;
      }
      delete params.omega;
      initialApp["pendule-app"] = params;
      break;
    }
  }
  return { kind: "labo", onglet, enrichi: true, initialApp };
}

/** Gabarit d'un bloc complet (documentation, tests). */
export const SQUELETTE_LABO_DYNAMIQUE = "\n\n```labo-dynamique\nonglet: plan\n```\n\n";
