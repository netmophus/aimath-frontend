/**
 * Bloc Markdown ```labo-oscillateurs du laboratoire des oscillateurs mécaniques de translation.
 * Une directive par ligne « clé: valeur » ; valeurs numériques en unités SI SANS unité écrite ; validation stricte, messages en français.
 *
 *     ```labo-oscillateurs
 *     onglet: hooke
 *     ```
 */
import {
  G_TERRE,
  raideurEquivalente,
  validerAmorti,
  validerAssociation,
  validerHooke,
  validerLibre,
  validerVertical,
  type Montage,
  type Amorti,
  type Libre,
  type Vertical,
} from "@/lib/oscillateurs";

export class LaboOscillateursSyntaxeError extends Error {}

export const ONGLETS_OSCILLATEURS = ["hooke", "horizontal", "vertical", "conditions-initiales", "cinematique", "energie", "associations", "amortissement"] as const;
export type OngletOscillateurs = (typeof ONGLETS_OSCILLATEURS)[number];
export const estOngletOscillateurs = (v: string): v is OngletOscillateurs => (ONGLETS_OSCILLATEURS as readonly string[]).includes(v);

export interface ParamsHooke {
  k: number;
  l0: number;
  x: number;
}
export interface ParamsAssociation {
  montage: Montage;
  k1: number;
  k2: number;
  m: number;
  x0: number;
  v0: number;
}

export const HOOKE_DEFAUT: ParamsHooke = { k: 40, l0: 0.3, x: 0.05 };
export const HORIZONTAL_DEFAUT: Libre = { m: 0.5, k: 50, x0: 0.1, v0: 0 };
export const VERTICAL_DEFAUT: Vertical = { m: 0.4, k: 40, l0: 0.25, g: G_TERRE, x0: 0.05, v0: 0 };
export const CONDITIONS_DEFAUT: Libre = { m: 0.5, k: 50, x0: 0.08, v0: 0.3 };
export const CINEMATIQUE_DEFAUT: Libre = { m: 0.5, k: 50, x0: 0.1, v0: 0 };
export const ENERGIE_DEFAUT: Libre = { m: 0.5, k: 50, x0: 0.1, v0: 0 };
export const ASSOCIATION_DEFAUT: ParamsAssociation = { montage: "serie", k1: 30, k2: 60, m: 0.5, x0: 0.08, v0: 0 };
export const AMORTI_DEFAUT: Amorti = { m: 0.5, k: 50, b: 1.5, x0: 0.1, v0: 0 };

export type DonneesOscillateurs =
  | { onglet: "hooke"; params: ParamsHooke }
  | { onglet: "horizontal" | "conditions-initiales" | "cinematique" | "energie"; params: Libre }
  | { onglet: "vertical"; params: Vertical }
  | { onglet: "associations"; params: ParamsAssociation }
  | { onglet: "amortissement"; params: Amorti };

const CLES_NUM = ["m", "k", "l0", "g", "x0", "v0", "b", "k1", "k2", "x"] as const;
type CleNum = (typeof CLES_NUM)[number];
const CLES_PAR_ONGLET: Record<OngletOscillateurs, CleNum[]> = {
  hooke: ["k", "l0", "x"],
  horizontal: ["m", "k", "x0", "v0"],
  vertical: ["m", "k", "l0", "g", "x0", "v0"],
  "conditions-initiales": ["m", "k", "x0", "v0"],
  cinematique: ["m", "k", "x0", "v0"],
  energie: ["m", "k", "x0", "v0"],
  associations: ["k1", "k2", "m", "x0", "v0"],
  amortissement: ["m", "k", "b", "x0", "v0"],
};

function lireNombre(cle: string, brut: string): number {
  const v = Number(brut.trim().replace(",", "."));
  if (brut.trim() === "" || !Number.isFinite(v)) throw new LaboOscillateursSyntaxeError(`Valeur numérique invalide pour « ${cle} » : « ${brut.trim()} » (écris un nombre sans unité, en unités SI).`);
  return v;
}

/** Analyse le contenu du bloc ; lève LaboOscillateursSyntaxeError avec un message lisible si une directive est inconnue ou invalide. */
export function parserBlocOscillateurs(source: string): DonneesOscillateurs {
  const lignes = source.split(/\r?\n/).map((l) => l.trim()).filter((l) => l !== "" && !l.startsWith("#"));
  let onglet: OngletOscillateurs = "hooke";
  let montage: Montage | undefined;
  const num: Partial<Record<CleNum, number>> = {};
  let vu = false;
  for (const l of lignes) {
    const m = /^([a-z0-9-]+)\s*:\s*(.*)$/i.exec(l);
    if (!m) throw new LaboOscillateursSyntaxeError(`Ligne non reconnue : « ${l} » (format attendu : clé: valeur).`);
    const cle = m[1].toLowerCase();
    const val = m[2].trim();
    if (cle === "onglet") {
      if (!estOngletOscillateurs(val)) throw new LaboOscillateursSyntaxeError(`Expérience inconnue : « ${val} » (attendu : ${ONGLETS_OSCILLATEURS.join(", ")}).`);
      onglet = val;
      vu = true;
    } else if (cle === "montage") {
      if (val !== "serie" && val !== "parallele" && val !== "opposes") throw new LaboOscillateursSyntaxeError(`Montage inconnu : « ${val} » (attendu : serie, parallele, opposes).`);
      montage = val;
    } else if ((CLES_NUM as readonly string[]).includes(cle)) {
      num[cle as CleNum] = lireNombre(cle, val);
    } else {
      throw new LaboOscillateursSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet, montage, ${CLES_NUM.join(", ")}).`);
    }
  }
  if (!vu) throw new LaboOscillateursSyntaxeError("Directive « onglet » manquante (ex. onglet: hooke).");
  for (const cle of Object.keys(num) as CleNum[]) {
    if (!CLES_PAR_ONGLET[onglet].includes(cle)) throw new LaboOscillateursSyntaxeError(`La directive « ${cle} » ne s'applique pas à l'expérience « ${onglet} » (attendu : ${CLES_PAR_ONGLET[onglet].join(", ")}).`);
  }
  if (montage && onglet !== "associations") throw new LaboOscillateursSyntaxeError("La directive « montage » ne s'applique qu'à l'expérience « associations ».");
  const erreur = (e: string | null) => {
    if (e) throw new LaboOscillateursSyntaxeError(e);
  };
  switch (onglet) {
    case "hooke": {
      const params = { ...HOOKE_DEFAUT, ...num } as ParamsHooke;
      erreur(validerHooke(params.k, params.l0, params.x));
      return { onglet, params };
    }
    case "vertical": {
      const params = { ...VERTICAL_DEFAUT, ...num } as Vertical;
      erreur(validerVertical(params, false));
      return { onglet, params };
    }
    case "associations": {
      const params = { ...ASSOCIATION_DEFAUT, ...num, ...(montage ? { montage } : {}) } as ParamsAssociation;
      erreur(validerAssociation(params.k1, params.k2, params.m));
      erreur(validerLibre({ m: params.m, k: raideurEquivalente(params.montage, params.k1, params.k2), x0: params.x0, v0: params.v0 }));
      return { onglet, params };
    }
    case "amortissement": {
      const params = { ...AMORTI_DEFAUT, ...num } as Amorti;
      erreur(validerAmorti(params));
      return { onglet, params };
    }
    default: {
      const defaut = onglet === "horizontal" ? HORIZONTAL_DEFAUT : onglet === "conditions-initiales" ? CONDITIONS_DEFAUT : onglet === "cinematique" ? CINEMATIQUE_DEFAUT : ENERGIE_DEFAUT;
      const params = { ...defaut, ...num } as Libre;
      erreur(validerLibre(params));
      return { onglet, params } as DonneesOscillateurs;
    }
  }
}

