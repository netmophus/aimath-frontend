/** Modèle pur de l'expérience 1 : transfert d'un proton (définitions de Brønsted), rôles, identification, bilans. */
import type { Composition } from "@/lib/solutionsChimie/donnees";

export interface Espece {
  id: string;
  tex: string;
  texte: string;
  nom: string;
  atomes: Composition;
  charge: number;
}
export const HCL_E: Espece = { id: "HCl", tex: "\\mathrm{HCl}", texte: "HCl", nom: "chlorure d'hydrogène", atomes: { H: 1, Cl: 1 }, charge: 0 };
export const EAU_E: Espece = { id: "H2O", tex: "\\mathrm{H_2O}", texte: "H₂O", nom: "eau", atomes: { H: 2, O: 1 }, charge: 0 };
export const H3O_E: Espece = { id: "H3O", tex: "\\mathrm{H_3O^+}", texte: "H₃O⁺", nom: "ion hydronium", atomes: { H: 3, O: 1 }, charge: 1 };
export const CL_E: Espece = { id: "Cl", tex: "\\mathrm{Cl^-}", texte: "Cl⁻", nom: "ion chlorure", atomes: { Cl: 1 }, charge: -1 };
export const OH_E: Espece = { id: "OH", tex: "\\mathrm{OH^-}", texte: "OH⁻", nom: "ion hydroxyde", atomes: { O: 1, H: 1 }, charge: -1 };

export type Role = "donneur" | "accepteur";
export interface Participant {
  espece: Espece;
  role: Role;
  /** Espèce obtenue après le transfert. */
  devient: Espece;
}
export interface ReactionT {
  id: 0 | 1;
  titre: string;
  /** Réactifs dans l'ordre « canonique » ; l'affichage peut les inverser. */
  reactifs: [Participant, Participant];
  /** Texte KaTeX de l'équation selon l'ordre d'écriture (inverse = vrai : réactifs échangés). */
  equation: (inverse: boolean) => string;
  /** Vrai si les deux réactifs sont identiques (eau pure) : le rôle dépend de la molécule choisie. */
  symetrique: boolean;
  note: string;
}

export const REACTIONS: [ReactionT, ReactionT] = [
  {
    id: 0,
    titre: "HCl et H₂O",
    reactifs: [
      { espece: HCL_E, role: "donneur", devient: CL_E },
      { espece: EAU_E, role: "accepteur", devient: H3O_E },
    ],
    equation: (inv) => (inv ? "\\mathrm{H_2O}_{(\\ell)}+\\mathrm{HCl}_{(\\mathrm{g})}" : "\\mathrm{HCl}_{(\\mathrm{g})}+\\mathrm{H_2O}_{(\\ell)}") + "\\longrightarrow\\mathrm{H_3O^+}_{(\\mathrm{aq})}+\\mathrm{Cl^-}_{(\\mathrm{aq})}",
    symetrique: false,
    note: "Le chlorure d'hydrogène réagit avec l'eau.",
  },
  {
    id: 1,
    titre: "H₂O et H₂O (eau pure)",
    reactifs: [
      { espece: EAU_E, role: "donneur", devient: OH_E },
      { espece: EAU_E, role: "accepteur", devient: H3O_E },
    ],
    equation: () => "2\\,\\mathrm{H_2O}_{(\\ell)}\\rightleftharpoons\\mathrm{H_3O^+}_{(\\mathrm{aq})}+\\mathrm{OH^-}_{(\\mathrm{aq})}",
    symetrique: true,
    note: "Dans l'eau pure, un échange de proton a lieu entre deux molécules d'eau, mais très peu.",
  },
];

export interface E1 {
  reaction: 0 | 1;
  /** Vrai si les réactifs sont écrits dans l'ordre inverse (H₂O + HCl). */
  inverse: boolean;
  /** Phase de l'animation (1 à 5). */
  phase: number;
  /** Emplacement (0 = gauche, 1 = droite) désigné comme donneur par l'élève ; -1 = pas encore choisi. */
  donneur: -1 | 0 | 1;
  accepteur: -1 | 0 | 1;
}
export const DEFAUT_E1: E1 = { reaction: 0, inverse: false, phase: 1, donneur: -1, accepteur: -1 };
export const PHASES_1 = 5;

export const bornerPhase1 = (p: number): number => (Number.isFinite(p) ? Math.min(PHASES_1, Math.max(1, Math.round(p))) : 1);
export const reactionDe = (e: Pick<E1, "reaction">): ReactionT => REACTIONS[e.reaction === 1 ? 1 : 0];
const slotValide = (x: unknown): x is 0 | 1 => x === 0 || x === 1;

/** Participant affiché à l'emplacement 0 (gauche) ou 1 (droite). */
export function participantAu(e: Pick<E1, "reaction" | "inverse">, slot: 0 | 1): Participant {
  const r = reactionDe(e);
  const i = e.inverse ? 1 - slot : slot;
  return r.reactifs[i];
}
/** Emplacements du donneur et de l'accepteur utilisés par l'animation (pour l'eau pure, le choix de l'élève décide du rôle). */
export function roles(e: E1): { donneur: 0 | 1; accepteur: 0 | 1 } {
  const r = reactionDe(e);
  if (r.symetrique && slotValide(e.donneur)) return { donneur: e.donneur, accepteur: e.donneur === 0 ? 1 : 0 };
  const d: 0 | 1 = participantAu(e, 0).role === "donneur" ? 0 : 1;
  return { donneur: d, accepteur: d === 0 ? 1 : 0 };
}

export type EtatIdentification = "vide" | "conflit" | "partiel" | "juste" | "faux";
export interface Diagnostic {
  etat: EtatIdentification;
  donneurOk: boolean | null;
  accepteurOk: boolean | null;
  message: string;
}
const nom = (e: E1, slot: 0 | 1): string => (reactionDe(e).symetrique ? `la molécule d'eau n°${slot + 1}` : participantAu(e, slot).espece.texte);

/** Vérifie les choix de l'élève (donneur, accepteur). Ne dépend pas de la phase de l'animation. */
export function diagnostic(e: E1): Diagnostic {
  const r = reactionDe(e);
  const d = slotValide(e.donneur) ? e.donneur : null;
  const a = slotValide(e.accepteur) ? e.accepteur : null;
  if (d === null && a === null) return { etat: "vide", donneurOk: null, accepteurOk: null, message: "Désigne le donneur et l'accepteur de proton." };
  if (d !== null && a !== null && d === a) return { etat: "conflit", donneurOk: null, accepteurOk: null, message: "Une même espèce ne peut pas être à la fois donneur et accepteur dans cet échange." };
  const ref = roles({ ...e, donneur: r.symetrique ? (d ?? -1) : e.donneur });
  const donneurOk = d === null ? null : r.symetrique ? true : d === ref.donneur;
  const accepteurOk = a === null ? null : r.symetrique ? (d === null ? null : a !== d) : a === ref.accepteur;
  if (donneurOk === null || accepteurOk === null) {
    const bon = donneurOk ?? accepteurOk;
    return { etat: "partiel", donneurOk, accepteurOk, message: bon === false ? "Ce choix n'est pas le bon : cherche l'espèce qui perd un proton et celle qui en reçoit un." : "Il reste à désigner l'autre espèce." };
  }
  if (donneurOk && accepteurOk) {
    const dd = (d as 0 | 1);
    const aa = (a as 0 | 1);
    return { etat: "juste", donneurOk, accepteurOk, message: `Correct : ${nom(e, dd)} donne un proton, ${nom(e, aa)} reçoit ce proton.` };
  }
  return { etat: "faux", donneurOk, accepteurOk, message: "Pas encore : le donneur est l'espèce qui perd un proton (sa charge diminue d'une unité), l'accepteur celle qui en reçoit un (sa charge augmente d'une unité)." };
}
/** Vrai si les deux rôles sont correctement désignés. */
export const identificationJuste = (e: E1): boolean => diagnostic(e).etat === "juste";

export interface BilanT {
  atomesGauche: Record<string, number>;
  atomesDroite: Record<string, number>;
  chargeGauche: number;
  chargeDroite: number;
  ok: boolean;
}
const somme = (liste: Espece[]): Record<string, number> => {
  const s: Record<string, number> = {};
  for (const x of liste) for (const [a, n] of Object.entries(x.atomes)) s[a] = (s[a] ?? 0) + (n as number);
  return s;
};
/** Bilan d'atomes et de charges de l'échange de proton (un donneur, un accepteur). */
export function bilanReaction(e: Pick<E1, "reaction">): BilanT {
  const r = reactionDe(e);
  const g = r.reactifs.map((p) => p.espece);
  const d = r.reactifs.map((p) => p.devient);
  const ag = somme(g);
  const ad = somme(d);
  const cg = g.reduce((s, x) => s + x.charge, 0);
  const cd = d.reduce((s, x) => s + x.charge, 0);
  const cles = new Set([...Object.keys(ag), ...Object.keys(ad)]);
  return { atomesGauche: ag, atomesDroite: ad, chargeGauche: cg, chargeDroite: cd, ok: cg === cd && [...cles].every((k) => (ag[k] ?? 0) === (ad[k] ?? 0)) };
}
/** Variation de charge d'un participant lors du transfert : -1 pour le donneur, +1 pour l'accepteur. */
export const variationCharge = (p: Participant): number => p.devient.charge - p.espece.charge;
