"use client";

import { useMemo } from "react";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { Bouton } from "@/components/labo-moivre/ui";
import { analyserRegroupement, egalPt, pointBarycentre, pt, sommeCoeffs, type AnalyseRegroupement, type PP, type Pt } from "@/lib/barycentre29/moteur";
import { etiquetteCoeff, texPt, texSomme } from "@/lib/barycentre29/outils";
import { COUL29, COULEURS_POINTS_B29, FORMES_POINTS_B29, MAX_POINTS_B29, NOMS_POINTS_B29 } from "@/lib/barycentre29/registre";
import { add, estNul, q, texQ, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, ChampQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Segment29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : 4 à 6 points pondérés ; `g[i]` vaut 0 (point isolé), 1 ou 2 (numéro du groupe qui contient le point i). */
interface P {
  pts: Pt[];
  a: Q[];
  g: number[];
}

const MIN_PTS = 4;
const POS_DEFAUT: Pt[] = [pt(-4, 0), pt(2, -1), pt(3, 5), pt(-2, 4), pt(5, 2), pt(-5, -3)];
const COUL_GROUPE = [COUL29.D, COUL29.E] as const;

const config = (a: number[], g: number[], pts: Pt[] = POS_DEFAUT): P => ({ pts: pts.slice(0, a.length), a: a.map((x) => q(x)), g });
const DEF: P = config([2, 1, 1, 2], [1, 1, 0, 0]);

const texSys = (ps: readonly PP[]): string => `\\{${ps.map((p) => `(${p.nom},${texQ(p.a)})`).join(",")}\\}`;

export interface ResultatE11 {
  ps: PP[];
  /** Numéros (1 ou 2) des groupes non vides, dans l'ordre. */
  slots: number[];
  groupes: number[][];
  analyse: AnalyseRegroupement;
  S: Q;
  direct: Pt | null;
  reduit: Pt | null;
  /** Vrai si G obtenu par regroupement égale G direct ; null si l'un des deux n'existe pas. */
  meme: boolean | null;
}

/** Calcul exact : regroupement choisi, barycentres partiels, système réduit, barycentre par regroupement et barycentre direct. */
export function calculerE11(p: P): ResultatE11 {
  const ps: PP[] = p.pts.map((c, i) => ({ nom: NOMS_POINTS_B29[i], x: c.x, y: c.y, a: p.a[i] }));
  const slots = [1, 2].filter((k) => p.g.some((x, i) => i < ps.length && x === k));
  const groupes = slots.map((k) => ps.map((_, i) => i).filter((i) => p.g[i] === k));
  const analyse = analyserRegroupement(ps, groupes, false, slots.map((k) => `G${k}`));
  const direct = pointBarycentre(ps);
  const reduit = analyse.valide && analyse.systemeReduit ? pointBarycentre(analyse.systemeReduit) : null;
  return { ps, slots, groupes, analyse, S: sommeCoeffs(ps), direct, reduit, meme: direct && reduit ? egalPt(direct, reduit) : null };
}

const nomsGroupe = (r: ResultatE11, gi: number): string => r.groupes[gi].map((i) => r.ps[i].nom).join(", ");
const toutesPositions = (r: ResultatE11): Pt[] => [...r.ps, ...r.analyse.partiels.map((x) => x.pointPondere), ...(r.direct ? [r.direct] : []), ...(r.reduit ? [r.reduit] : [])];

function Vue({ p, setP, etape }: PropsVue<P>) {
  const r = useMemo(() => calculerE11(p), [p]);
  const libre = etape === null;
  const e = etape ?? 99;
  const montrerPartiels = libre || e >= 3;
  const remplace = !libre && e >= 4;
  const montrerReduit = (libre || e >= 5) && r.reduit !== null;
  const montrerDirect = (libre || e >= 6) && r.direct !== null;
  const confondus = r.reduit !== null && r.direct !== null && egalPt(r.reduit, r.direct);
  const groupeDe = (i: number) => (!libre && e < 2 ? 0 : p.g[i]);
  const points = [
    ...r.ps.map((c, i) => {
      const g = groupeDe(i);
      const efface = remplace && g > 0 && r.analyse.valide;
      return {
        id: `P${i}`,
        p: pt(c.x, c.y),
        couleur: efface ? COUL29.aux : COULEURS_POINTS_B29[i],
        etiquette: efface ? c.nom : `${etiquetteCoeff(c.nom, c.a)}${g > 0 ? ` · g${g}` : ""}`,
        forme: efface ? ("croix" as const) : FORMES_POINTS_B29[i],
        deplacable: libre,
      };
    }),
    ...(montrerPartiels
      ? r.analyse.partiels.map((x) => ({
          id: `H${x.groupe}`,
          p: pt(x.pointPondere.x, x.pointPondere.y),
          couleur: COUL_GROUPE[r.slots[x.groupe] - 1],
          etiquette: etiquetteCoeff(x.pointPondere.nom, x.pointPondere.a),
          forme: "losange" as const,
          gros: true,
        }))
      : []),
    ...(montrerReduit && r.reduit ? [{ id: "G", p: r.reduit, couleur: COUL29.G, etiquette: confondus && montrerDirect ? "G (= G direct)" : "G (regroupement)", forme: "etoile" as const, gros: true }] : []),
    ...(montrerDirect && r.direct && !confondus ? [{ id: "Gd", p: r.direct, couleur: COUL29.aux, etiquette: "G direct", forme: "croix" as const, gros: true }] : []),
  ];
  return (
    <Plan29
      etiquette="Figure : points pondérés, barycentres partiels des groupes et barycentre final"
      points={points}
      suivis={toutesPositions(r)}
      onDeplacer={(id, np) => {
        if (!id.startsWith("P")) return;
        const i = Number(id.slice(1));
        setP({ ...p, pts: p.pts.map((c, j) => (j === i ? np : c)) });
      }}
      reinit={`${libre}-${p.pts.length}`}
      dessous={(o) => (
        <>
          {montrerPartiels &&
            r.analyse.partiels.map((x) =>
              r.groupes[x.groupe].map((i) => (
                <Segment29 key={`s${x.groupe}-${i}`} o={o} de={pt(x.pointPondere.x, x.pointPondere.y)} vers={p.pts[i]} couleur={COUL_GROUPE[r.slots[x.groupe] - 1]} pointille epaisseur={1.5} />
              )),
            )}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "Points A, B, C… (formes différentes) avec leur coefficient ; « g1 » ou « g2 » : groupe" },
            { couleur: COUL29.D, texte: "Losange : barycentre partiel G1 (ou G2) avec la somme du groupe" },
            { couleur: COUL29.G, texte: "Étoile : G obtenu par regroupement ; croix grise : G direct" },
          ]}
        />
      }
    />
  );
}

const POSITIONS_AJOUT = POS_DEFAUT;

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const n = p.pts.length;
  const maj = (i: number, ch: Partial<{ pt: Pt; a: Q; g: number }>) =>
    setP({
      pts: p.pts.map((c, j) => (j === i && ch.pt ? ch.pt : c)),
      a: p.a.map((c, j) => (j === i && ch.a ? ch.a : c)),
      g: p.g.map((c, j) => (j === i && ch.g !== undefined ? ch.g : c)),
    });
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => setP({ pts: [...p.pts, POSITIONS_AJOUT[n]], a: [...p.a, q(1)], g: [...p.g, 0] })} disabled={n >= MAX_POINTS_B29}>
          Ajouter un point
        </Bouton>
        <Bouton onClick={() => setP({ pts: p.pts.slice(0, -1), a: p.a.slice(0, -1), g: p.g.slice(0, -1) })} disabled={n <= MIN_PTS}>
          Retirer le dernier point
        </Bouton>
        <Bouton onClick={() => setP({ ...p, g: p.g.map(() => 0) })}>Défaire les groupes</Bouton>
      </div>
      {p.pts.map((c, i) => (
        <fieldset key={i} className="m-0 flex min-w-0 flex-wrap items-end gap-2 rounded-lg border border-fh-sable bg-white px-2 pb-2 pt-1">
          <legend className="px-1 text-xs font-bold" style={{ color: COULEURS_POINTS_B29[i] }}>
            Point {NOMS_POINTS_B29[i]}
          </legend>
          <ChampQ etiquette={`Coefficient de ${NOMS_POINTS_B29[i]}`} valeur={p.a[i]} min={-50} max={50} largeur="w-20" onChange={(a) => maj(i, { a })} />
          <div className="flex min-w-0 flex-col gap-1">
            <label htmlFor={`g-${i}`} className="text-xs font-semibold text-fh-ardoise/80">
              Groupe de {NOMS_POINTS_B29[i]}
            </label>
            <select
              id={`g-${i}`}
              value={p.g[i]}
              onChange={(ev) => maj(i, { g: Number(ev.target.value) })}
              className="min-h-11 rounded-lg border border-fh-sable bg-white px-2 text-base text-fh-bleu"
            >
              <option value={0}>Aucun (point isolé)</option>
              <option value={1}>Groupe 1</option>
              <option value={2}>Groupe 2</option>
            </select>
          </div>
          <ChampPoint nom={`Coordonnées de ${NOMS_POINTS_B29[i]}`} valeur={c} onChange={(pt2) => maj(i, { pt: pt2 })} />
        </fieldset>
      ))}
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace les points à la souris, au doigt ou avec les flèches du clavier, ou tape leurs coordonnées. Choisis le groupe de chaque point dans les listes.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const r = useMemo(() => calculerE11(p), [p]);
  const alertes: string[] = [];
  for (const pb of r.analyse.problemes) {
    if (pb.type === "somme-nulle") alertes.push(`Le groupe ${r.slots[pb.groupe]} (${nomsGroupe(r, pb.groupe)}) a une somme de coefficients nulle : il n'a pas de barycentre partiel, ce regroupement est interdit. Change un coefficient ou un point de ce groupe.`);
  }
  if (estNul(r.S)) alertes.push("La somme de tous les coefficients est nulle : le système n'a pas de barycentre. Il n'y a donc ni G direct ni G par regroupement.");
  const items: Array<{ e: string; tex?: string; noeud?: React.ReactNode }> = [{ e: "Somme de tous les coefficients", tex: `S=${texSomme(r.ps).tex}` }];
  r.analyse.partiels.forEach((x) => {
    const membres = r.groupes[x.groupe].map((i) => r.ps[i]);
    const k = r.slots[x.groupe];
    items.push({ e: `Groupe ${k} : somme et barycentre partiel`, tex: `S_${k}=${texSomme(membres).tex}\\ ;\\ G_${k}${texPt(x.pointPondere)}` });
  });
  if (r.analyse.valide && r.analyse.systemeReduit && r.slots.length > 0) items.push({ e: "Système réduit", tex: `\\mathrm{bar}${texSys(r.analyse.systemeReduit)}` });
  if (r.reduit) items.push({ e: "G par regroupement", tex: `G${texPt(r.reduit)}` });
  if (r.direct) items.push({ e: "G calculé sur tous les points", tex: `G${texPt(r.direct)}` });
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {alertes.map((a) => (
        <Alerte key={a}>{a}</Alerte>
      ))}
      {r.slots.length === 0 && <p className="m-0 text-sm text-fh-ardoise">Aucun groupe n&apos;est formé : choisis le groupe de certains points pour les remplacer par leur barycentre partiel.</p>}
      <Resultats items={items} />
      {r.meme !== null && r.slots.length > 0 && (
        <p className="m-0 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          {r.meme ? "Les deux calculs donnent exactement le même point G : c'est l'associativité du barycentre." : "Les deux points diffèrent : ce cas ne devrait pas se produire."}
        </p>
      )}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const r = calculerE11(p);
  const pose: Etape = {
    que: "On pose les points pondérés et on calcule la somme de leurs coefficients.",
    pourquoi: "Un barycentre se définit à partir de points munis de coefficients ; il existe si la somme est non nulle (définition).",
    obtient: `$S=${texQ(r.S)}$.`,
    tex: [`S=${texSomme(r.ps).tex}`],
  };
  const sommesGroupes = r.analyse.partiels.map((x) => `S_${r.slots[x.groupe]}=${texSomme(r.groupes[x.groupe].map((i) => r.ps[i])).tex}`);
  if (r.slots.length === 0) {
    return [
      pose,
      { que: "On n'a formé aucun groupe pour l'instant.", pourquoi: "Un regroupement choisit des points dont on remplace l'ensemble par leur barycentre partiel.", obtient: "Le système réduit est le système de départ." },
      { que: "On cherche un groupe de points dont la somme des coefficients est non nulle.", pourquoi: "Sans cette condition le barycentre partiel n'existe pas.", obtient: "Une liste de groupes possibles à tester." },
      { que: "On calcule le barycentre de tous les points.", pourquoi: "Formule de coordonnées : $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$ si $S\\neq 0$.", obtient: r.direct ? `$G${texPt(r.direct)}$.` : "Pas de barycentre : $S=0$." },
      { que: "On choisit ensuite les groupes avec les listes de la zone « Explorer ».", pourquoi: "On pourra comparer le résultat avec ce barycentre direct.", obtient: "Il suffit de mettre au moins deux points dans le groupe 1." },
    ];
  }
  if (!r.analyse.valide) {
    const pb = r.analyse.problemes.find((x) => x.type === "somme-nulle");
    const k = pb && pb.type === "somme-nulle" ? r.slots[pb.groupe] : 1;
    return [
      pose,
      { que: "On forme les groupes choisis.", pourquoi: "Chaque groupe sera remplacé par son barycentre partiel.", obtient: `${r.slots.length} groupe${r.slots.length > 1 ? "s" : ""} formé${r.slots.length > 1 ? "s" : ""}.` },
      { que: `On calcule la somme des coefficients du groupe ${k}.`, pourquoi: "Le barycentre partiel n'existe que si cette somme est non nulle.", obtient: `Le groupe ${k} a une somme nulle.`, tex: [`S_${k}=0`] },
      { que: "On constate que le barycentre partiel n'existe pas.", pourquoi: "Définition : il faudrait diviser par la somme $0$.", obtient: "Ce regroupement est interdit : on ne peut pas remplacer ce groupe par un point pondéré." },
      { que: "On change de groupe.", pourquoi: "Il faut un regroupement dont toutes les sommes sont non nulles.", obtient: "Un autre choix de groupes redonne un calcul valide." },
    ];
  }
  const partiels = r.analyse.partiels;
  const sys = r.analyse.systemeReduit ?? [];
  const finale: Etape = r.reduit
    ? { que: "On calcule le barycentre du système réduit.", pourquoi: "Propriété d'associativité : ce barycentre est celui du système de départ.", obtient: `$G${texPt(r.reduit)}$.`, tex: [`G${texPt(r.reduit)}`] }
    : { que: "On cherche le barycentre du système réduit.", pourquoi: "La somme des coefficients du système réduit est la même que celle du système de départ.", obtient: "Elle est nulle : il n'y a pas de barycentre." };
  const compare: Etape = r.direct
    ? { que: "On compare avec le calcul direct sur tous les points.", pourquoi: "Associativité : regrouper ne change pas le barycentre.", obtient: `Les deux calculs donnent le même point $G${texPt(r.direct)}$.`, tex: [`G${texPt(r.direct)}`] }
    : { que: "On compare avec le calcul direct sur tous les points.", pourquoi: "La somme totale ne change pas quand on regroupe.", obtient: "Dans les deux cas la somme est nulle : pas de barycentre." };
  return [
    pose,
    { que: "On choisit des groupes dont la somme des coefficients est non nulle.", pourquoi: "C'est la condition pour que le barycentre partiel de chaque groupe existe.", obtient: `${partiels.length} groupe${partiels.length > 1 ? "s" : ""} valide${partiels.length > 1 ? "s" : ""}.`, tex: sommesGroupes },
    {
      que: "On calcule le barycentre partiel de chaque groupe.",
      pourquoi: "Définition du barycentre d'un groupe de somme non nulle.",
      obtient: partiels.map((x) => `$G_${r.slots[x.groupe]}${texPt(x.pointPondere)}$`).join(" et ") + ".",
      tex: partiels.map((x) => `G_${r.slots[x.groupe]}=\\mathrm{bar}${texSys(r.groupes[x.groupe].map((i) => r.ps[i]))}`),
    },
    { que: "On remplace chaque groupe par son barycentre partiel, affecté de la somme des coefficients du groupe.", pourquoi: "Associativité : le barycentre ne change pas quand on remplace un groupe par son barycentre partiel, pondéré par la somme $S_k$ du groupe.", obtient: `Le système réduit a ${sys.length} point${sys.length > 1 ? "s" : ""} pondéré${sys.length > 1 ? "s" : ""}.`, tex: [`G=\\mathrm{bar}${texSys(sys)}`] },
    finale,
    compare,
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const PG1 = config([1, 2, 1, 2], [0, 0, 0, 0], [pt(-4, 0), pt(2, 0), pt(2, 6), pt(-2, -4)]);
const PG2 = config([1, 2, 3, 2], [1, 1, 0, 0], [pt(-4, 0), pt(2, 0), pt(2, 6), pt(-2, -4)]);
const PG3 = config([2, -2, 1, 3], [0, 0, 0, 0], [pt(-4, 1), pt(2, 1), pt(1, 5), pt(-3, -3)]);

const guidees: Guidee29<P>[] = [
  {
    titre: "Remplacer deux points par un seul",
    situation: "Quatre points pondérés $A(1)$, $B(2)$, $C(1)$, $D(2)$. On veut regrouper $A$ et $B$ dans le groupe 1.",
    preset: PG1,
    manipulation: "Choisis « Groupe 1 » pour $A$ et pour $B$, et laisse $C$ et $D$ isolés.",
    observation: "Où apparaît le losange $G_1$ par rapport à $A$ et $B$ ? De quel point est-il le plus proche ?",
    prediction: {
      enonce: "Quel coefficient doit porter $G_1$, barycentre de $(A,1)$ et $(B,2)$, pour remplacer le groupe ?",
      saisie: { type: "texte", placeholder: "nombre" },
      verifier: verifQ(q(3), "Le coefficient du barycentre partiel est la somme des coefficients du groupe."),
      solution: "3",
      fausse: "2",
    },
    explication: "Le barycentre partiel $G_1$ de $(A,1),(B,2)$ est affecté de $1+2=3$. Le système $\\{(G_1,3),(C,1),(D,2)\\}$ a le même barycentre que le système de départ.",
    conclusion: "Un groupe de somme $S_1\\neq 0$ se remplace par $(G_1,S_1)$ sans changer le barycentre.",
  },
  {
    titre: "Un autre regroupement, le même point G",
    situation: "Les points $A(1)$, $B(2)$, $C(3)$, $D(2)$. Le groupe 1 contient $A$ et $B$, $C$ et $D$ sont isolés.",
    preset: PG2,
    manipulation: "Place $C$ et $D$ dans le groupe 2, et retire $A$ et $B$ du groupe 1 si tu veux comparer les deux regroupements.",
    observation: "Le point G (étoile) a-t-il bougé quand tu as changé les groupes ?",
    prediction: {
      enonce: "En changeant le regroupement (toujours valide), le barycentre final change-t-il ?",
      saisie: { type: "choix", options: [{ id: "meme", libelle: "Non, c'est toujours le même point" }, { id: "autre", libelle: "Oui, il dépend du regroupement" }] },
      verifier: verifChoix("meme", { meme: "Le barycentre du système de départ est unique : tout regroupement valide le retrouve.", autre: "Le barycentre est unique : il ne peut pas dépendre du regroupement choisi." }),
      solution: "meme",
      fausse: "autre",
    },
    explication: "Le barycentre du système complet est un point unique. Chaque regroupement valide fournit un système réduit qui a le même barycentre : c'est l'associativité.",
    conclusion: "Regrouper ne change pas le barycentre : on choisit le regroupement qui simplifie le calcul.",
  },
  {
    titre: "Un groupe de somme nulle",
    situation: "Les points $A(2)$, $B(-2)$, $C(1)$, $D(3)$ : les coefficients de $A$ et $B$ sont opposés.",
    preset: PG3,
    manipulation: "Place $A$ et $B$ dans le groupe 1.",
    observation: "Que dit le message sous la figure ? Le losange $G_1$ apparaît-il ?",
    prediction: {
      enonce: "Le groupe $\\{A,B\\}$ a-t-il un barycentre partiel ?",
      saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui, comme tout groupe de deux points" }, { id: "non", libelle: "Non : la somme de ses coefficients est nulle" }] },
      verifier: verifChoix("non", { non: "La somme $2+(-2)=0$ interdit le barycentre partiel.", oui: "Il faudrait diviser par la somme $2+(-2)=0$ : impossible." }),
      solution: "non",
      fausse: "oui",
    },
    explication: "Pour $A$ et $B$, la somme des coefficients vaut $2+(-2)=0$ : pas de barycentre partiel, donc pas de remplacement possible. Les autres regroupements restent possibles, par exemple $\\{A,C\\}$ et $\\{B,D\\}$.",
    conclusion: "On ne peut regrouper que des points dont la somme des coefficients est non nulle.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const texteCoord = (c: Pt) => `(${texQ(c.x)}\\,;\\,${texQ(c.y)})`;
const tirerPoints = (r: () => number, n: number): Pt[] => {
  const pts: Pt[] = [];
  while (pts.length < n) {
    const c = pt(entierEntre(r, -6, 6), entierEntre(r, -5, 5));
    if (!pts.some((d) => egalPt(c, d))) pts.push(c);
  }
  return pts;
};

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 37 + 3);
  const a = entierEntre(r, 1, 5);
  let b = entierEntre(r, -3, 5);
  if (a + b === 0) b = a + 1;
  const c = entierEntre(r, 1, 4);
  return {
    niveau: 2,
    enonce: `Découverte. On regroupe $A$ et $B$ en $G_1=\\mathrm{bar}\\{(A,${a}),(B,${b})\\}$. Dans le système réduit $\\{(G_1,\\ ?),(C,${c})\\}$, quel coefficient faut-il donner à $G_1$ ?`,
    saisie: { type: "texte", placeholder: "nombre" },
    verifier: verifQ(q(a + b), "Le coefficient de $G_1$ est la somme des coefficients des points du groupe."),
    indices: ["Un groupe est remplacé par son barycentre partiel.", "Le coefficient du barycentre partiel est la somme des coefficients du groupe."],
    correction: `Le coefficient de $G_1$ est $${a}+${b < 0 ? `(${b})` : b}=${a + b}$, puisque $\\alpha_A+\\alpha_B\\neq 0$. Le système réduit est $\\{(G_1,${a + b}),(C,${c})\\}$.`,
    solution: String(a + b),
    fausse: String(a + b + 1),
  };
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 71 + 11);
  const pts = tirerPoints(r, 4);
  const a = [1, 2, 3, 4].map(() => entierEntre(r, 1, 4));
  const pr = config(a, [1, 1, 2, 2], pts);
  const res = calculerE11(pr);
  const G = res.reduit as Pt;
  return {
    niveau: 4,
    enonce: `Application. Soit $A${texteCoord(pts[0])}$, $B${texteCoord(pts[1])}$, $C${texteCoord(pts[2])}$, $D${texteCoord(pts[3])}$ avec les coefficients $${a.join(",\\ ")}$. On regroupe $\\{A,B\\}$ et $\\{C,D\\}$. Donne les coordonnées de $G=\\mathrm{bar}\\{(A,${a[0]}),(B,${a[1]}),(C,${a[2]}),(D,${a[3]})\\}$ sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(G, "Calcule $G_1$ et $G_2$, puis le barycentre de $(G_1,S_1)$ et $(G_2,S_2)$ ; ou utilise $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$."),
    indices: ["Calcule d'abord $G_1$ avec les coefficients $" + a[0] + "$ et $" + a[1] + "$, puis $G_2$.", `Les coefficients des deux barycentres partiels sont $${a[0] + a[1]}$ et $${a[2] + a[3]}$.`],
    correction: `$S_1=${a[0] + a[1]}$ et $S_2=${a[2] + a[3]}$. $G_1${texPt(res.analyse.partiels[0].pointPondere)}$, $G_2${texPt(res.analyse.partiels[1].pointPondere)}$. Le barycentre de $\\{(G_1,${a[0] + a[1]}),(G_2,${a[2] + a[3]})\\}$ est $G${texPt(G)}$.`,
    solution: ascPt(G),
    fausse: ascPt({ x: add(G.x, q(1)), y: G.y }),
  };
};

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 53 + 7);
  const k = entierEntre(r, 1, 3);
  let d = entierEntre(r, 1, 4);
  if (d === k) d = k + 1;
  const c = entierEntre(r, 1, 4);
  const pts = tirerPoints(r, 4);
  const preset = config([k, -k, c, d], [0, 0, 0, 0], pts);
  const valide = (p: P): ReturnType<typeof rate> => {
    if (p.g.some((x) => x === 0)) return rate("Chaque point doit être dans un groupe : un point reste isolé.");
    const res = calculerE11(p);
    if (res.slots.length < 2) return rate("Il faut deux groupes non vides.");
    if (!res.analyse.valide) return rate("Un de tes groupes a une somme de coefficients nulle : il n'a pas de barycentre partiel. Reprends la répartition.");
    return bravo("Les deux groupes ont une somme non nulle.");
  };
  return {
    niveau: 5,
    enonce: `Raisonnement (manipulation). Les coefficients sont $\\alpha_A=${k}$, $\\alpha_B=${-k}$, $\\alpha_C=${c}$, $\\alpha_D=${d}$. Répartis les quatre points en deux groupes (groupe 1 et groupe 2) de façon que les deux barycentres partiels existent.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["Un groupe de somme nulle n'a pas de barycentre partiel.", "Les points $A$ et $B$ ont des coefficients opposés : si tu les gardes seuls dans un même groupe, la somme de ce groupe est nulle : répartis les points autrement."],
    correction: `Un groupe formé seulement de $A$ et $B$ a pour somme $${k}+(${-k})=0$ : interdit. Avec $\\{A,C\\}$ et $\\{B,D\\}$, les sommes valent $${k + c}$ et $${d - k}$, toutes deux non nulles.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Choisis le groupe de chaque point avec les listes, puis appuie sur « Vérifier ».",
      verifier: valide,
      solutionP: { ...preset, g: [1, 2, 1, 2] },
      fausseP: { ...preset, g: [1, 1, 2, 2] },
    },
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "associativite",
  objectif: "Regroupe des points pondérés, remplace chaque groupe par son barycentre partiel et constate que le barycentre final ne change pas : c'est l'associativité du barycentre.",
  defaut: DEF,
  exemples: [
    { libelle: "Deux points regroupés", p: DEF },
    { libelle: "Deux groupes", p: config([1, 2, 3, 1, 2], [1, 1, 2, 2, 0]) },
    { libelle: "Cas limite : groupe de somme nulle", p: config([2, -2, 1, 3], [1, 1, 0, 0]) },
    { libelle: "Cas limite : somme totale nulle", p: config([1, 1, -1, -1], [1, 1, 2, 2]) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3],
  decouvrir: {
    notion: "Si un groupe de points pondérés a une somme de coefficients $S_1\\neq 0$, on peut le remplacer par son barycentre partiel $G_1$ affecté du coefficient $S_1$ sans changer le barycentre du système.",
    situation: "Quatre à six points pondérés. Tu formes un ou deux groupes ; la figure remplace chaque groupe par son barycentre partiel et calcule le barycentre du nouveau système.",
    observer: [
      "Le point G obtenu par regroupement coïncide avec le point G calculé sur tous les points.",
      "Le barycentre partiel est affecté de la somme des coefficients du groupe.",
      "Un groupe de somme nulle ne peut pas être remplacé : le message le signale.",
    ],
    conclusion: "L'associativité : $\\mathrm{bar}\\{(A,\\alpha),(B,\\beta),(C,\\gamma)\\}=\\mathrm{bar}\\{(G_1,\\alpha+\\beta),(C,\\gamma)\\}$ si $\\alpha+\\beta\\neq 0$.",
  },
};

export default function E11(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
