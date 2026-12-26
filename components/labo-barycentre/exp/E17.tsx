"use client";

import type { ReactNode } from "react";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import {
  alignes,
  analyserRegroupement,
  concoursTriangle,
  egalPt,
  intersection,
  milieu,
  pointBarycentre,
  pp,
  pt,
  triangleNonDegenere,
  type Pt,
} from "@/lib/barycentre29/moteur";
import { COUL29 } from "@/lib/barycentre29/registre";
import { etiquetteCoeff, texPt } from "@/lib/barycentre29/outils";
import { add, ascQ, div, egal, estNul, q, texQ, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, ChampQ, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29, Polygone29, Segment29 } from "../commun/Fleches29";
import Plan29, { type PointPlan29 } from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : le triangle ABC (sommets déplaçables) et les trois coefficients a, b, c. */
interface P {
  A: Pt;
  B: Pt;
  C: Pt;
  a: Q;
  b: Q;
  c: Q;
}

const DEF: P = { A: pt(-4, -1), B: pt(5, -2), C: pt(1, 6), a: q(1), b: q(2), c: q(1) };

const NOMS_PIEDS = ["D", "E", "F"] as const;
const NOMS_SOMMETS = ["A", "B", "C"] as const;

export interface RegroupementPied {
  /** Pied (barycentre partiel) muni de la somme des deux coefficients du côté. */
  pied: Pt;
  coeffPied: Q;
  /** G obtenu en remplaçant les deux points du côté par leur pied pondéré : bar{(sommet, coeff), (pied, somme)}. */
  G: Pt;
  /** Le barycentre obtenu par regroupement est-il bien le barycentre direct ? */
  memeG: boolean;
}

/**
 * Regroupement associé au sommet k (0 : A, 1 : B, 2 : C) : on remplace les deux autres points pondérés par leur barycentre partiel.
 * Renvoie null si le côté a une somme nulle (le pied n'existe pas) ou si a + b + c = 0 (G n'existe pas).
 */
export function regroupementPied(p: P, k: number): RegroupementPied | null {
  const ps = [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];
  const groupe = [(k + 1) % 3, (k + 2) % 3];
  const an = analyserRegroupement(ps, [groupe], false, [NOMS_PIEDS[k]]);
  if (!an.valide || !an.systemeReduit) return null;
  const direct = pointBarycentre(ps);
  const reduit = pointBarycentre(an.systemeReduit);
  if (direct === null || reduit === null) return null;
  const h = an.partiels[0].pointPondere;
  return { pied: { x: h.x, y: h.y }, coeffPied: h.a, G: reduit, memeG: egalPt(direct, reduit) };
}

/** Tout ce que l'expérience calcule, en rationnels exacts. */
export function analyserConcours(p: P) {
  const conf = concoursTriangle(p.A, p.B, p.C, p.a, p.b, p.c);
  const S = add(add(p.a, p.b), p.c);
  const reg = [0, 1, 2].map((k) => regroupementPied(p, k));
  const pieds = [conf.pieds.D, conf.pieds.E, conf.pieds.F];
  const sommets = [p.A, p.B, p.C];
  // G appartient à la droite (sommet-pied) : vérifié par l'alignement exact (seulement si la droite est définie).
  const surDroite = conf.droites.map((d) => (d && conf.G ? alignes(d.P, d.Q, conf.G) : null));
  return { conf, S, reg, pieds, sommets, surDroite, nonDegenere: triangleNonDegenere(p.A, p.B, p.C) };
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const { conf, pieds, S } = analyserConcours(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const G = conf.G;
  const coul = [COUL29.A, COUL29.B, COUL29.C];
  const couls = [COUL29.D, COUL29.E, COUL29.F];
  const points: PointPlan29[] = [
    { id: "A", p: p.A, couleur: COUL29.A, etiquette: etiquetteCoeff("A", p.a), forme: "rond", deplacable: libre },
    { id: "B", p: p.B, couleur: COUL29.B, etiquette: etiquetteCoeff("B", p.b), forme: "carre", deplacable: libre },
    { id: "C", p: p.C, couleur: COUL29.C, etiquette: etiquetteCoeff("C", p.c), forme: "triangle", deplacable: libre },
  ];
  if (libre || e >= 2) {
    pieds.forEach((d, i) => {
      if (d) points.push({ id: NOMS_PIEDS[i], p: d, couleur: couls[i], etiquette: NOMS_PIEDS[i], forme: "losange" });
    });
  }
  if ((libre || e >= 4) && G) points.push({ id: "G", p: G, couleur: COUL29.G, etiquette: "G", forme: "etoile", gros: true });
  return (
    <Plan29
      etiquette="Figure : le triangle ABC, les pieds D, E, F, les droites (AD), (BE), (CF) et le barycentre G"
      points={points}
      suivis={[p.A, p.B, p.C, ...(G ? [G] : [])]}
      onDeplacer={(id, np) => setP(id === "A" ? { ...p, A: np } : id === "B" ? { ...p, B: np } : { ...p, C: np })}
      reinit={`${libre}`}
      dessous={(o) => (
        <>
          <Polygone29 o={o} sommets={[p.A, p.B, p.C]} couleur={COUL29.aux} remplissage={0.07} epaisseur={1.5} />
          {(libre || e >= 3) &&
            conf.droites.map((d, i) => (d ? <Segment29 key={i} o={o} de={d.P} vers={d.Q} couleur={coul[i]} epaisseur={2} pointille={i === 1} prolonge /> : null))}
          {(libre || e >= 5) && G && !estNul(S) &&
            [p.A, p.B, p.C].map((s, i) => (pieds[i] ? <Fleche29 key={i} o={o} de={s} vers={G} couleur={coul[i]} epaisseur={1.5} pointille etiquette={`${NOMS_SOMMETS[i]}G`} /> : null))}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond), B (carré), C (triangle) avec leur coefficient" },
            { couleur: COUL29.D, texte: "D, E, F (losanges) : pieds sur [BC], [CA], [AB]" },
            { couleur: COUL29.G, texte: "G (étoile) : barycentre de (A, a), (B, b), (C, c)" },
          ]}
        />
      }
    />
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <CurseurQ etiquette="Coefficient a (de A)" valeur={p.a} min={-6} max={6} pas={q(1, 2)} onChange={(a) => setP({ ...p, a })} />
        <CurseurQ etiquette="Coefficient b (de B)" valeur={p.b} min={-6} max={6} pas={q(1, 2)} onChange={(b) => setP({ ...p, b })} />
        <CurseurQ etiquette="Coefficient c (de C)" valeur={p.c} min={-6} max={6} pas={q(1, 2)} onChange={(c) => setP({ ...p, c })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <ChampQ etiquette="a (valeur exacte)" valeur={p.a} min={-50} max={50} onChange={(a) => setP({ ...p, a })} />
        <ChampQ etiquette="b (valeur exacte)" valeur={p.b} min={-50} max={50} onChange={(b) => setP({ ...p, b })} />
        <ChampQ etiquette="c (valeur exacte)" valeur={p.c} min={-50} max={50} onChange={(c) => setP({ ...p, c })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <ChampPoint nom="A" valeur={p.A} onChange={(A) => setP({ ...p, A })} />
        <ChampPoint nom="B" valeur={p.B} onChange={(B) => setP({ ...p, B })} />
        <ChampPoint nom="C" valeur={p.C} onChange={(C) => setP({ ...p, C })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace A, B et C à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape leurs coordonnées. Les coefficients se règlent au curseur ou se tapent (fractions acceptées).</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const { conf, S, reg, nonDegenere } = analyserConcours(p);
  const { D, E, F } = conf.pieds;
  const inter = intersection(conf.droites[0], conf.droites[1]);
  const lignes: Array<{ e: string; tex?: string; noeud?: ReactNode }> = [{ e: "Somme des coefficients", tex: `a+b+c=${texQ(S)}` }];
  lignes.push({ e: "Pied D (sur [BC])", ...(D ? { tex: `D${texPt(D)}` } : { noeud: <span className="text-sm">n&apos;existe pas (b + c = 0)</span> }) });
  lignes.push({ e: "Pied E (sur [CA])", ...(E ? { tex: `E${texPt(E)}` } : { noeud: <span className="text-sm">n&apos;existe pas (c + a = 0)</span> }) });
  lignes.push({ e: "Pied F (sur [AB])", ...(F ? { tex: `F${texPt(F)}` } : { noeud: <span className="text-sm">n&apos;existe pas (a + b = 0)</span> }) });
  if (conf.G) lignes.push({ e: "Barycentre G", tex: `G${texPt(conf.G)}` });
  else lignes.push({ e: "Barycentre G", noeud: <span className="text-sm">n&apos;existe pas (a + b + c = 0)</span> });
  const r0 = reg[0];
  if (r0) {
    const t = div(r0.coeffPied, S);
    lignes.push({ e: "Regroupement avec A", tex: `G=\\mathrm{bar}\\{(A,${texQ(p.a)}),(D,${texQ(r0.coeffPied)})\\},\\ \\overrightarrow{AG}=${texQ(t)}\\,\\overrightarrow{AD}` });
  }
  lignes.push({
    e: "Les trois droites",
    noeud: (
      <span className="text-sm">
        {conf.concourantes === true
          ? "(AD), (BE) et (CF) passent toutes par G : elles sont concourantes en G."
          : conf.concourantes === false
            ? "Écart détecté."
            : "Pas de conclusion : il manque G ou une droite n'est pas définie."}
      </span>
    ),
  });
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {conf.problemes.map((m) => (
        <Alerte key={m}>{m}</Alerte>
      ))}
      {conf.G === null && D && E && F && (
        <Alerte>
          Comme a + b + c = 0, G n&apos;existe pas : il n&apos;y a plus de point de concours en G.{" "}
          {inter.type === "paralleles" ? "Les droites (AD) et (BE) sont parallèles." : inter.type === "confondues" ? "Les droites (AD) et (BE) sont confondues." : inter.type === "point" ? "Les droites (AD) et (BE) se coupent en un point, mais ce n'est pas un barycentre du système." : ""}
        </Alerte>
      )}
      {!nonDegenere && (
        <Alerte>Les sommets sont alignés ou confondus : le triangle est aplati. Les droites sont alors toutes portées par la même droite (ou réduites à un point) : le concours est encore vrai, mais la figure n&apos;a plus rien d&apos;un vrai triangle.</Alerte>
      )}
      <Resultats items={lignes} />
      {reg.some((r) => r && !r.memeG) && <Alerte>Écart détecté entre le regroupement et le barycentre direct.</Alerte>}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const { conf, S, reg } = analyserConcours(p);
  const { D, E, F } = conf.pieds;
  const manquants = NOMS_PIEDS.filter((_, i) => [D, E, F][i] === null);
  const nbDroites = conf.droites.filter((d) => d !== null).length;
  const r0 = reg[0];
  const G = conf.G;
  return [
    {
      que: "On part du triangle ABC et des coefficients $a$, $b$, $c$.",
      pourquoi: "On cherche à comprendre pourquoi trois droites issues des sommets passent par un même point.",
      obtient: `$a=${texQ(p.a)}$, $b=${texQ(p.b)}$, $c=${texQ(p.c)}$.`,
    },
    {
      que: "On place les pieds $D$, $E$, $F$.",
      pourquoi: "Chaque pied est un barycentre de deux sommets : $D=\\mathrm{bar}\\{(B,b),(C,c)\\}$ existe si $b+c\\neq 0$, et de même pour $E$ et $F$.",
      obtient: manquants.length === 0 && D && E && F ? `$D${texPt(D)}$, $E${texPt(E)}$, $F${texPt(F)}$.` : `Le pied ${manquants.join(", ")} n'existe pas : la somme des deux coefficients du côté est nulle. Les autres pieds se placent normalement.`,
      tex: ["D=\\mathrm{bar}\\{(B,b),(C,c)\\}", "E=\\mathrm{bar}\\{(C,c),(A,a)\\}", "F=\\mathrm{bar}\\{(A,a),(B,b)\\}"],
    },
    {
      que: "On trace les droites $(AD)$, $(BE)$, $(CF)$.",
      pourquoi: "Une droite se trace avec deux points distincts : le sommet et son pied.",
      obtient: nbDroites === 3 ? "Trois droites, une par sommet." : `Seulement ${nbDroites} droite${nbDroites > 1 ? "s sont définies" : " est définie"} : un pied manque ou coïncide avec son sommet.`,
    },
    {
      que: "On place le barycentre $G=\\mathrm{bar}\\{(A,a),(B,b),(C,c)\\}$.",
      pourquoi: "Il existe si et seulement si $a+b+c\\neq 0$ (définition du barycentre de trois points).",
      obtient: G ? `$a+b+c=${texQ(S)}$ et $G${texPt(G)}$.` : "La somme $a+b+c$ est nulle : G n'existe pas, et le raisonnement qui suit ne s'applique pas.",
      tex: G ? ["G=\\mathrm{bar}\\{(A,a),(B,b),(C,c)\\}", `a+b+c=${texQ(S)}`] : ["a+b+c=0"],
    },
    {
      que: "On regroupe $B$ et $C$ : on remplace $(B,b)$ et $(C,c)$ par $(D,b+c)$.",
      pourquoi: "Associativité : on peut remplacer des points pondérés de somme non nulle par leur barycentre partiel muni de la somme de leurs coefficients. Donc $G=\\mathrm{bar}\\{(A,a),(D,b+c)\\}$, et G est sur $(AD)$.",
      obtient: r0 ? `$G=\\mathrm{bar}\\{(A,${texQ(p.a)}),(D,${texQ(r0.coeffPied)})\\}$, donc $\\overrightarrow{AG}=${texQ(div(r0.coeffPied, S))}\\,\\overrightarrow{AD}$ : G est bien sur $(AD)$.` : "Ce regroupement n'est pas possible ici (D n'existe pas ou G n'existe pas) : on ne peut pas conclure sur $(AD)$.",
      tex: r0 ? ["G=\\mathrm{bar}\\{(A,a),(D,b+c)\\}", "\\overrightarrow{AG}=\\dfrac{b+c}{a+b+c}\\overrightarrow{AD}"] : undefined,
    },
    {
      que: "On refait le même regroupement avec $(C,c),(A,a)$ puis avec $(A,a),(B,b)$.",
      pourquoi: "Les trois regroupements possibles donnent $G=\\mathrm{bar}\\{(B,b),(E,c+a)\\}$ et $G=\\mathrm{bar}\\{(C,c),(F,a+b)\\}$ : G est aussi sur $(BE)$ et sur $(CF)$.",
      obtient: reg[1] && reg[2] ? "G appartient aux trois droites : elles sont concourantes en G." : "Au moins un regroupement est impossible : on ne peut pas affirmer le concours par cette méthode.",
      tex: reg[1] && reg[2] ? ["G=\\mathrm{bar}\\{(B,b),(E,c+a)\\}", "G=\\mathrm{bar}\\{(C,c),(F,a+b)\\}"] : undefined,
    },
    {
      que: "On conclut.",
      pourquoi: "Un seul point G est sur les trois droites, grâce à l'unicité du barycentre : c'est le point de concours. On n'a besoin d'aucun théorème supplémentaire.",
      obtient: reg.every((r) => r !== null) ? "(AD), (BE), (CF) sont concourantes en G." : "Dans ce cas particulier, le concours en G n'est pas établi par cette méthode.",
    },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Les médianes : coefficients égaux",
    situation: "Le triangle $A(-4\\,;-2)$, $B(4\\,;-2)$, $C(0\\,;4)$ avec $a=b=c=1$ : D, E, F sont les milieux des côtés.",
    preset: { A: pt(-4, -2), B: pt(4, -2), C: pt(0, 4), a: q(1), b: q(1), c: q(1) },
    manipulation: "Déplace le sommet C : les trois droites passent-elles toujours par le même point ?",
    observation: "Les droites (AD), (BE), (CF) se coupent-elles en un seul point ? Ce point bouge-t-il avec C ?",
    prediction: {
      enonce: "Quelles sont les coordonnées de G = bar{(A,1),(B,1),(C,1)} ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(0, 0), "G est l'isobarycentre : moyenne des trois abscisses, puis des trois ordonnées."),
      solution: "(0 ; 0)",
      fausse: "(0 ; 4)",
    },
    explication: "Ici $x_G=\\dfrac{-4+4+0}{3}=0$ et $y_G=\\dfrac{-2-2+4}{3}=0$. Comme $D=\\mathrm{bar}\\{(B,1),(C,1)\\}$, on a $G=\\mathrm{bar}\\{(A,1),(D,2)\\}$ : G est sur $(AD)$. Le même raisonnement vaut pour $(BE)$ et $(CF)$.",
    conclusion: "Quand les coefficients sont égaux, les droites sont les médianes et elles se coupent en G, isobarycentre de A, B, C.",
  },
  {
    titre: "Un coefficient plus grand attire G",
    situation: "Le triangle $A(-3\\,;-2)$, $B(6\\,;-2)$, $C(0\\,;4)$ avec $a=1$, $b=1$, $c=2$.",
    preset: { A: pt(-3, -2), B: pt(6, -2), C: pt(0, 4), a: q(1), b: q(1), c: q(2) },
    manipulation: "Passe le coefficient $c$ de $1$ à $2$, puis à $3$, et regarde où se déplacent D, E, F et G.",
    observation: "Les trois droites se coupent-elles encore en un seul point ? Dans quelle direction G se déplace-t-il quand $c$ augmente ?",
    prediction: {
      enonce: "Avec $a=1$, $b=1$, $c=2$, on a $G=\\mathrm{bar}\\{(A,1),(D,3)\\}$. Quelle est la valeur de $k$ dans $\\overrightarrow{AG}=k\\,\\overrightarrow{AD}$ ?",
      saisie: { type: "texte", placeholder: "fraction ou décimal" },
      verifier: verifQ(q(3, 4), "Pour deux points pondérés, $\\overrightarrow{AG}=\\dfrac{\\beta}{\\alpha+\\beta}\\overrightarrow{AD}$ avec $\\alpha=a$ et $\\beta=b+c$."),
      solution: "3/4",
      fausse: "1/2",
    },
    explication: "$D=\\mathrm{bar}\\{(B,1),(C,2)\\}$ porte le coefficient $b+c=3$. Donc $G=\\mathrm{bar}\\{(A,1),(D,3)\\}$ et $\\overrightarrow{AG}=\\dfrac{3}{1+3}\\overrightarrow{AD}=\\dfrac34\\overrightarrow{AD}$. Les droites se coupent toujours en G, qui se rapproche de C quand $c$ augmente.",
    conclusion: "Le point de concours est le barycentre G des trois points pondérés ; chaque droite passe par G parce que G est un barycentre d'un sommet et du pied opposé.",
  },
  {
    titre: "Un pied qui n'existe pas",
    situation: "Le triangle $A(-4\\,;0)$, $B(4\\,;0)$, $C(0\\,;3)$ avec $a=1$, $b=2$, $c=-2$.",
    preset: { A: pt(-4, 0), B: pt(4, 0), C: pt(0, 3), a: q(1), b: q(2), c: q(-2) },
    manipulation: "Lis le message sous la figure, puis règle $c=1$ avec le curseur et observe ce qui change.",
    observation: "Que se passe-t-il pour le pied D quand $b+c=0$ ? Les deux autres droites passent-elles encore par G ?",
    prediction: {
      enonce: "Avec $b=2$ et $c=-2$, le pied $D=\\mathrm{bar}\\{(B,b),(C,c)\\}$ existe-t-il ?",
      saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui, D existe" }, { id: "non", libelle: "Non, D n'existe pas" }] },
      verifier: verifChoix("non", { non: "La somme $b+c=0$ : le barycentre de $(B,b)$ et $(C,c)$ n'existe pas.", oui: "Il faudrait diviser par $b+c=0$ : D n'existe pas." }),
      solution: "non",
      fausse: "oui",
    },
    explication: "La droite $(AD)$ ne peut pas être tracée. En revanche $a+b+c=1\\neq 0$ : G existe, $E=\\mathrm{bar}\\{(C,-2),(A,1)\\}$ et $F=\\mathrm{bar}\\{(A,1),(B,2)\\}$ existent, et G est sur $(BE)$ et sur $(CF)$.",
    conclusion: "Pour utiliser un regroupement, la somme des coefficients regroupés doit être non nulle ; sinon le pied correspondant n'existe pas.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const tp = (A: Pt) => `(${texQ(A.x)}\\,;\\,${texQ(A.y)})`;

function tirage(r: () => number): { A: Pt; B: Pt; C: Pt } {
  for (;;) {
    const A = pt(entierEntre(r, -6, -2), entierEntre(r, -4, 0));
    const B = pt(entierEntre(r, 2, 7), entierEntre(r, -4, 1));
    const C = pt(entierEntre(r, -3, 3), entierEntre(r, 3, 8));
    if (triangleNonDegenere(A, B, C)) return { A, B, C };
  }
}

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 31 + 1);
  const { A, B, C } = tirage(r);
  const a = entierEntre(r, 1, 4);
  const b = entierEntre(r, 1, 4);
  const c = entierEntre(r, 1, 4);
  const regr = regroupementPied({ A, B, C, a: q(a), b: q(b), c: q(c) }, 0);
  const k = regr ? regr.coeffPied : q(b + c);
  return {
    niveau: 1,
    enonce: `Découverte. Dans le triangle ABC, $D=\\mathrm{bar}\\{(B,${b}),(C,${c})\\}$ et $G=\\mathrm{bar}\\{(A,${a}),(B,${b}),(C,${c})\\}$. On écrit $G=\\mathrm{bar}\\{(A,${a}),(D,k)\\}$. Quelle est la valeur de $k$ ?`,
    saisie: { type: "texte", placeholder: "nombre" },
    verifier: verifQ(k, "Le barycentre partiel D porte la somme des coefficients des deux points qu'il remplace."),
    indices: ["Le point D remplace B et C.", "Son coefficient est la somme des coefficients de B et de C."],
    correction: `$k=b+c=${b}+${c}=${texQ(k)}$ : on remplace $(B,${b})$ et $(C,${c})$ par $(D,${texQ(k)})$ (associativité).`,
    solution: ascQ(k),
    fausse: ascQ(add(k, q(3))),
  };
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 57 + 5);
  const { A, B, C } = tirage(r);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 4);
  const c = entierEntre(r, 1, 4);
  const conf = concoursTriangle(A, B, C, q(a), q(b), q(c));
  const G = conf.G as Pt;
  return {
    niveau: 3,
    enonce: `Application. Dans le triangle ABC, D, E et F sont les barycentres partiels de $(B,b),(C,c)$, de $(C,c),(A,a)$ et de $(A,a),(B,b)$. Soit $A${tp(A)}$, $B${tp(B)}$, $C${tp(C)}$ avec $a=${a}$, $b=${b}$, $c=${c}$. Donne les coordonnées du point G par lequel passent les droites (AD), (BE) et (CF), sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(G, "G est le barycentre de $(A,a),(B,b),(C,c)$ : $x_G=\\dfrac{ax_A+bx_B+cx_C}{a+b+c}$, et de même pour $y_G$."),
    indices: [`La somme des coefficients vaut ${a + b + c}.`, "Calcule $ax_A+bx_B+cx_C$ puis divise par la somme ; recommence avec les ordonnées."],
    correction: `$x_G=\\dfrac{${a}\\times ${texQ(A.x)}+${b}\\times ${texQ(B.x)}+${c}\\times ${texQ(C.x)}}{${a + b + c}}=${texQ(G.x)}$ et $y_G=${texQ(G.y)}$.`,
    solution: ascPt(G),
    fausse: ascPt({ x: add(G.x, q(1)), y: G.y }),
  };
};

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 83 + 9);
  const { A, B, C } = tirage(r);
  const c0 = choisir(r, [q(2), q(3), q(4), q(1, 2)]);
  const preset: P = { A, B, C, a: q(1), b: q(1), c: q(1) };
  const cible = concoursTriangle(A, B, C, q(1), q(1), c0).G as Pt;
  return {
    niveau: 4,
    enonce: `Application (manipulation). Dans le triangle ABC, D, E et F sont les barycentres partiels de $(B,b),(C,c)$, de $(C,c),(A,a)$ et de $(A,a),(B,b)$. Les coefficients $a=b=1$ sont fixés. Règle le coefficient $c$ pour que le point de concours de (AD), (BE), (CF) soit le point $G${tp(cible)}$.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["Plus $c$ est grand, plus G se rapproche de C.", "Essaie $c=1$, puis $c=2$ : compare la position de G avec la cible."],
    correction: `Avec $c=${texQ(c0)}$, on obtient $G=\\dfrac{A+B+${texQ(c0)}\\,C}{2+${texQ(c0)}}$, soit $G${tp(cible)}$.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Règle $c$ avec le curseur ou le champ numérique, sans déplacer les sommets, puis appuie sur « Vérifier ».",
      verifier: (m) => {
        if (!egalPt(m.A, A) || !egalPt(m.B, B) || !egalPt(m.C, C)) return rate("Un sommet a bougé : remets-le en place et ne règle que le coefficient $c$.");
        if (!egal(m.a, q(1)) || !egal(m.b, q(1))) return rate("Les coefficients $a$ et $b$ doivent rester égaux à $1$.");
        const conf = concoursTriangle(m.A, m.B, m.C, m.a, m.b, m.c);
        if (conf.G === null) return rate("Avec ce coefficient, $a+b+c=0$ : G n'existe pas.");
        return egalPt(conf.G, cible) ? bravo("Le point de concours est bien au point demandé.") : rate("G n'est pas encore au bon endroit. Déplace-le en changeant $c$ : quand $c$ augmente, G se rapproche de C.");
      },
      solutionP: { ...preset, c: c0 },
      fausseP: preset,
    },
  };
};

const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 29 + 17);
  const { A, B, C } = tirage(r);
  const b = entierEntre(r, 1, 4);
  const c = entierEntre(r, 1, 4);
  // Le coefficient a est trouvé par le moteur : G doit être le milieu de [AD].
  let bonA: Q = q(b + c);
  for (let a = 1; a <= 12; a++) {
    const conf = concoursTriangle(A, B, C, q(a), q(b), q(c));
    if (conf.G && conf.pieds.D && egalPt(conf.G, milieu(A, conf.pieds.D))) {
      bonA = q(a);
      break;
    }
  }
  return {
    niveau: 5,
    enonce: `Raisonnement. Dans le triangle ABC, $b=${b}$ et $c=${c}$ sont fixés ; D est le barycentre de $(B,${b})$ et $(C,${c})$. Quelle valeur faut-il donner à $a$ pour que G soit le milieu du segment $[AD]$ ?`,
    saisie: { type: "texte", placeholder: "valeur de a" },
    verifier: verifQ(bonA, "Écris $G=\\mathrm{bar}\\{(A,a),(D,b+c)\\}$ : G est le milieu de $[AD]$ quand les deux coefficients sont égaux."),
    indices: ["Regroupe B et C : $G=\\mathrm{bar}\\{(A,a),(D,b+c)\\}$.", "Le milieu de $[AD]$ est le barycentre de $(A,1)$ et $(D,1)$ : les deux coefficients doivent être égaux."],
    correction: `$G=\\mathrm{bar}\\{(A,a),(D,${b + c})\\}$ est le milieu de $[AD]$ si et seulement si $a=${b + c}$.`,
    solution: ascQ(bonA),
    fausse: ascQ(add(bonA, q(1))),
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "concours",
  objectif: "Construis les pieds D, E, F, trace les droites (AD), (BE), (CF) et comprends, grâce aux regroupements de points pondérés, pourquoi elles passent toutes par le barycentre G de $(A,a)$, $(B,b)$, $(C,c)$.",
  defaut: DEF,
  exemples: [
    { libelle: "Coefficients 1, 2, 1", p: DEF },
    { libelle: "Médianes (1, 1, 1)", p: { A: pt(-4, -2), B: pt(5, -2), C: pt(1, 5), a: q(1), b: q(1), c: q(1) } },
    { libelle: "Un coefficient négatif", p: { A: pt(-4, -1), B: pt(5, -2), C: pt(1, 6), a: q(2), b: q(-1), c: q(2) } },
    { libelle: "Pied inexistant (b + c = 0)", p: { A: pt(-4, 0), B: pt(4, 0), C: pt(0, 3), a: q(1), b: q(2), c: q(-2) } },
    { libelle: "Somme nulle (a + b + c = 0)", p: { A: pt(-4, -1), B: pt(5, -2), C: pt(1, 6), a: q(1), b: q(1), c: q(-2) } },
    { libelle: "Triangle aplati", p: { A: pt(-4, -2), B: pt(0, 0), C: pt(4, 2), a: q(1), b: q(1), c: q(1) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi4],
  decouvrir: {
    notion: "Dans un triangle ABC, avec $D=\\mathrm{bar}\\{(B,b),(C,c)\\}$, $E=\\mathrm{bar}\\{(C,c),(A,a)\\}$ et $F=\\mathrm{bar}\\{(A,a),(B,b)\\}$, les droites $(AD)$, $(BE)$, $(CF)$ passent par le barycentre $G=\\mathrm{bar}\\{(A,a),(B,b),(C,c)\\}$ quand les sommes concernées sont non nulles.",
    situation: "Un triangle ABC, trois coefficients que tu règles, et les trois droites qui joignent chaque sommet au pied du côté opposé.",
    observer: [
      "Quels que soient les sommets et les coefficients (de somme non nulle), les trois droites passent par un même point G.",
      "Le point G se rapproche du sommet qui a le plus grand coefficient.",
      "Si $b+c=0$, le pied D n'existe pas : la droite $(AD)$ ne peut pas être tracée.",
      "Si $a+b+c=0$, G n'existe pas : plus de point de concours à expliquer.",
    ],
    conclusion: "Par associativité, $G=\\mathrm{bar}\\{(A,a),(D,b+c)\\}$ : G est sur $(AD)$. De même pour $(BE)$ et $(CF)$, donc les trois droites sont concourantes en G.",
  },
};

export default function E17(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
