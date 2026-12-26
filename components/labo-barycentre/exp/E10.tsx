"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { Bouton } from "@/components/labo-moivre/ui";
import { barycentre, egalPt, fois, multiplier, normaliser, plus, pp, pt, sommeCoeffs, vec, type PP, type Pt } from "@/lib/barycentre29/moteur";
import { texPt } from "@/lib/barycentre29/outils";
import { COUL29 } from "@/lib/barycentre29/registre";
import { add, ascQ, decQ, div, egal, estNul, mul, q, somme, texQ, texQp, type Q } from "@/lib/barycentre29/rationnel";
import { bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, ChampQ, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : trois points pondérés (coefficients de départ α, β, γ) et le facteur k appliqué à tous les coefficients. */
interface P {
  A: Pt;
  B: Pt;
  C: Pt;
  a: Q;
  b: Q;
  c: Q;
  k: Q;
}

const DEF: P = { A: pt(-4, 0), B: pt(2, 0), C: pt(2, 6), a: q(1), b: q(1), c: q(2), k: q(2) };

const systeme = (p: P): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];

/** Analyse exacte : système de départ, système multiplié par k, barycentres, coefficients normalisés. */
export function calculerE10(p: P): {
  S: Q;
  Sk: Q;
  G0: Pt | null;
  Gk: Pt | null;
  meme: boolean | null;
  coefsK: [Q, Q, Q];
  lambdas: [Q, Q, Q] | null;
  lambdasK: [Q, Q, Q] | null;
  sommeLambdas: Q | null;
} {
  const ps0 = systeme(p);
  const psk = multiplier(ps0, p.k);
  const b0 = barycentre(ps0);
  const bk = barycentre(psk);
  const G0 = b0.type === "unique" ? b0.G : null;
  const Gk = bk.type === "unique" ? bk.G : null;
  const n0 = normaliser(ps0);
  const nk = normaliser(psk);
  const triplet = (l: PP[] | null): [Q, Q, Q] | null => (l ? [l[0].a, l[1].a, l[2].a] : null);
  return {
    S: sommeCoeffs(ps0),
    Sk: sommeCoeffs(psk),
    G0,
    Gk,
    meme: G0 && Gk ? egalPt(G0, Gk) : null,
    coefsK: [psk[0].a, psk[1].a, psk[2].a],
    lambdas: triplet(n0),
    lambdasK: triplet(nk),
    sommeLambdas: n0 ? somme(n0.map((x) => x.a)) : null,
  };
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const { G0, Gk, coefsK, lambdas, lambdasK } = calculerE10(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const montrerK = libre || e >= 3;
  const normalise = !libre && e >= 6;
  const coefs: Q[] = normalise && lambdasK ? lambdasK : montrerK ? coefsK : [p.a, p.b, p.c];
  const fmt = (x: Q) => (normalise && lambdasK ? decQ(x, 3) : decQ(x, 2));
  const G = libre ? Gk : e >= 4 ? Gk : e >= 2 ? G0 : null;
  const ghost = G === null && G0 !== null && (libre || e >= 4);
  const montrerVecteurs = (libre || e >= 5) && G !== null;
  const deplace = (id: string, np: Pt) => setP({ ...p, [id]: np });
  const suivis = [p.A, p.B, p.C, ...(G ? [G] : []), ...(G0 ? [G0] : [])];
  return (
    <Plan29
      etiquette="Figure : trois points pondérés dont tous les coefficients sont multipliés par k, et le barycentre G"
      points={[
        { id: "A", p: p.A, couleur: COUL29.A, etiquette: `A (${fmt(coefs[0])})`, forme: "rond", deplacable: libre },
        { id: "B", p: p.B, couleur: COUL29.B, etiquette: `B (${fmt(coefs[1])})`, forme: "carre", deplacable: libre },
        { id: "C", p: p.C, couleur: COUL29.C, etiquette: `C (${fmt(coefs[2])})`, forme: "triangle", deplacable: libre },
        ...(G ? [{ id: "G", p: G, couleur: COUL29.G, etiquette: "G", forme: "etoile" as const, gros: true }] : []),
        ...(ghost && G0 ? [{ id: "G0", p: G0, couleur: COUL29.aux, etiquette: "G pour k = 1 (plus de barycentre pour ce k)", forme: "croix" as const }] : []),
      ]}
      suivis={suivis}
      onDeplacer={deplace}
      reinit={`${etape === null}`}
      dessous={(o) => (
        <>
          {montrerVecteurs && G && (
            <>
              <Fleche29 o={o} de={G} vers={plus(G, fois(coefs[0], vec(G, p.A)))} couleur={COUL29.A} etiquette="α·GA" epaisseur={2} />
              <Fleche29 o={o} de={G} vers={plus(G, fois(coefs[1], vec(G, p.B)))} couleur={COUL29.B} etiquette="β·GB" epaisseur={2} />
              <Fleche29 o={o} de={G} vers={plus(G, fois(coefs[2], vec(G, p.C)))} couleur={COUL29.C} etiquette="γ·GC" epaisseur={2} />
            </>
          )}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond), B (carré), C (triangle) : coefficient entre parenthèses" },
            { couleur: COUL29.G, texte: "G (étoile) : le barycentre, quand il existe" },
            { couleur: COUL29.aux, texte: lambdas ? "Croix grise : position de G avant la multiplication" : "Somme de départ nulle : pas de barycentre" },
          ]}
        />
      }
    />
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const S = add(add(p.a, p.b), p.c);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <CurseurQ etiquette="Facteur k (tous les coefficients sont multipliés par k)" valeur={p.k} min={-5} max={5} pas={q(1, 2)} onChange={(k) => setP({ ...p, k })} />
        <ChampQ etiquette="Valeur exacte de k" valeur={p.k} min={-100} max={100} aide="Fraction acceptée : 1/4" onChange={(k) => setP({ ...p, k })} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => setP({ ...p, k: q(1) })}>k = 1</Bouton>
        <Bouton onClick={() => setP({ ...p, k: q(0) })}>k = 0</Bouton>
        <Bouton onClick={() => setP({ ...p, k: q(-1) })}>k = −1</Bouton>
        <Bouton variante="plein" onClick={() => setP({ ...p, k: div(q(1), S) })} disabled={estNul(S)}>
          Normaliser (k = 1/S)
        </Bouton>
      </div>
      <div className="flex flex-wrap gap-3">
        <CurseurQ etiquette="Coefficient de départ α (de A)" valeur={p.a} min={-6} max={6} pas={q(1)} onChange={(a) => setP({ ...p, a })} />
        <CurseurQ etiquette="Coefficient de départ β (de B)" valeur={p.b} min={-6} max={6} pas={q(1)} onChange={(b) => setP({ ...p, b })} />
        <CurseurQ etiquette="Coefficient de départ γ (de C)" valeur={p.c} min={-6} max={6} pas={q(1)} onChange={(c) => setP({ ...p, c })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <ChampPoint nom="A" valeur={p.A} onChange={(A) => setP({ ...p, A })} />
        <ChampPoint nom="B" valeur={p.B} onChange={(B) => setP({ ...p, B })} />
        <ChampPoint nom="C" valeur={p.C} onChange={(C) => setP({ ...p, C })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Le bouton « Normaliser » choisit k = 1/S : les nouveaux coefficients ont alors pour somme 1. Déplace aussi les points à la souris, au doigt ou avec les flèches du clavier.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const { S, Sk, G0, Gk, meme, coefsK, lambdas, sommeLambdas } = calculerE10(p);
  const items = [
    { e: "Coefficients de départ", tex: `\\alpha=${texQ(p.a)},\\ \\beta=${texQ(p.b)},\\ \\gamma=${texQ(p.c)}\\ \\ (S=${texQ(S)})` },
    { e: "Coefficients multipliés par k", tex: `k\\alpha=${texQ(coefsK[0])},\\ k\\beta=${texQ(coefsK[1])},\\ k\\gamma=${texQ(coefsK[2])}` },
    { e: "Nouvelle somme", tex: `kS=${texQp(p.k)}\\times${texQp(S)}=${texQ(Sk)}` },
  ];
  if (estNul(S)) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Alerte>La somme de départ vaut <b>0</b> : il n&apos;y a pas de barycentre, et multiplier par k ne change rien (la somme reste nulle). La normalisation, qui divise par S, est impossible.</Alerte>
        <Resultats items={items} />
      </div>
    );
  }
  if (estNul(p.k) || Gk === null) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Alerte>Avec k = 0, tous les coefficients sont nuls et leur somme vaut <b>0</b> : il n&apos;y a plus de barycentre. G n&apos;est pas défini, et aucune normalisation n&apos;est possible (division par 0).</Alerte>
        <Resultats items={items} />
      </div>
    );
  }
  return (
    <Resultats
      items={[
        ...items,
        { e: "Coordonnées de G", tex: `G${texPt(Gk)}` },
        { e: "Comparaison avec k = 1", noeud: <span className="text-sm">{meme && G0 ? "G est exactement le même point que pour k = 1." : "G a changé de position."}</span> },
        ...(lambdas
          ? [
              { e: "Coefficients normalisés", tex: `\\lambda_A=\\dfrac{\\alpha}{S}=${texQ(lambdas[0])},\\ \\lambda_B=${texQ(lambdas[1])},\\ \\lambda_C=${texQ(lambdas[2])}` },
              { e: "Somme des coefficients normalisés", tex: `\\lambda_A+\\lambda_B+\\lambda_C=${texQ(sommeLambdas ?? q(0))}` },
            ]
          : []),
      ]}
    />
  );
}

function etapes(p: P): Etape[] {
  const { S, Sk, G0, Gk, coefsK, lambdas } = calculerE10(p);
  const debut: Etape[] = [
    { que: "On pose le système de départ $(A,\\alpha)$, $(B,\\beta)$, $(C,\\gamma)$.", pourquoi: "Un système de points pondérés est la donnée de points et de coefficients (définition).", obtient: `$\\alpha=${texQ(p.a)}$, $\\beta=${texQ(p.b)}$, $\\gamma=${texQ(p.c)}$.` },
  ];
  if (G0 === null) {
    return [
      ...debut,
      { que: "On calcule la somme $S=\\alpha+\\beta+\\gamma$.", pourquoi: "Le barycentre existe si et seulement si $S\\neq 0$.", obtient: `$S=${texQ(S)}$ : il n'y a pas de barycentre au départ.`, tex: [`S=\\alpha+\\beta+\\gamma=${texQ(S)}`] },
      { que: "On multiplie tous les coefficients par $k$.", pourquoi: "C'est l'opération étudiée (homogénéité).", obtient: `Les nouveaux coefficients sont $k\\alpha=${texQ(coefsK[0])}$, $k\\beta=${texQ(coefsK[1])}$, $k\\gamma=${texQ(coefsK[2])}$.` },
      { que: "On calcule la nouvelle somme $kS$.", pourquoi: "La somme des coefficients est elle aussi multipliée par $k$.", obtient: `$kS=${texQ(Sk)}$ : elle est encore nulle.`, tex: [`kS=${texQ(Sk)}`] },
      { que: "On cherche un barycentre du nouveau système.", pourquoi: "Un système de somme nulle n'a pas de barycentre unique (partie 9).", obtient: "Aucun point G n'est défini, avant comme après la multiplication." },
      { que: "On essaie de normaliser les coefficients.", pourquoi: "La normalisation divise chaque coefficient par $S$.", obtient: "La division par $S=0$ est impossible : on ne peut pas normaliser." },
      { que: "On conclut.", pourquoi: "Multiplier par $k$ ne peut pas rendre une somme nulle différente de $0$.", obtient: "Vérifier la somme avant tout calcul de barycentre." },
    ];
  }
  const etape2: Etape = { que: "On calcule la somme $S=\\alpha+\\beta+\\gamma$ puis le barycentre G.", pourquoi: "Avec $S\\neq 0$, le barycentre existe et $\\overrightarrow{OG}=\\dfrac1S\\sum\\alpha_i\\overrightarrow{OA_i}$.", obtient: `$S=${texQ(S)}$ et $G${texPt(G0)}$.`, tex: [`S=${texQ(S)}`, `G${texPt(G0)}`] };
  const etape3: Etape = { que: "On multiplie tous les coefficients par $k$.", pourquoi: "C'est l'opération étudiée : on remplace chaque $\\alpha_i$ par $k\\alpha_i$.", obtient: `Les nouveaux coefficients sont $k\\alpha=${texQ(coefsK[0])}$, $k\\beta=${texQ(coefsK[1])}$, $k\\gamma=${texQ(coefsK[2])}$.` };
  if (estNul(p.k) || Gk === null) {
    return [
      ...debut,
      etape2,
      etape3,
      { que: "On calcule la nouvelle somme $kS$.", pourquoi: "La somme des coefficients est elle aussi multipliée par $k$.", obtient: "Avec $k=0$, on trouve $kS=0$ : les trois coefficients sont nuls.", tex: ["kS=0"] },
      { que: "On trace les vecteurs pondérés $k\\alpha_i\\overrightarrow{GA_i}$.", pourquoi: "Tous les coefficients sont nuls : chaque vecteur pondéré est le vecteur nul.", obtient: "La relation est vraie pour n'importe quel point : il n'y a plus de barycentre unique." },
      { que: "On essaie de normaliser les coefficients.", pourquoi: "La normalisation divise par la somme $kS$ des coefficients.", obtient: "La division par $0$ est impossible : on ne peut pas normaliser." },
      { que: "On conclut.", pourquoi: "L'homogénéité demande un facteur $k$ non nul.", obtient: "Pour $k=0$, le système n'a plus de barycentre : le cas $k\\neq 0$ est la seule situation d'homogénéité." },
    ];
  }
  return [
    ...debut,
    etape2,
    etape3,
    { que: "On calcule la nouvelle somme $kS$.", pourquoi: "La somme est multipliée par $k$ ; elle reste non nulle car $k\\neq 0$ et $S\\neq 0$.", obtient: `$kS=${texQ(Sk)}\\neq 0$ : le barycentre existe encore.`, tex: [`kS=${texQ(Sk)}`] },
    { que: "On trace les vecteurs pondérés $k\\alpha_i\\overrightarrow{GA_i}$ depuis le point G de départ.", pourquoi: "On vérifie que $\\sum k\\alpha_i\\overrightarrow{GA_i}=k\\sum\\alpha_i\\overrightarrow{GA_i}=\\vec 0$.", obtient: "Leur somme est encore nulle : le point G de départ est aussi le barycentre du nouveau système.", tex: ["\\sum k\\alpha_i\\overrightarrow{GA_i}=k\\sum\\alpha_i\\overrightarrow{GA_i}=\\vec 0"] },
    { que: "On normalise : on divise chaque coefficient par la somme $kS$.", pourquoi: "On pose $\\lambda_i=\\dfrac{k\\alpha_i}{kS}=\\dfrac{\\alpha_i}{S}$ : le facteur $k$ se simplifie.", obtient: lambdas ? `$\\lambda_A=${texQ(lambdas[0])}$, $\\lambda_B=${texQ(lambdas[1])}$, $\\lambda_C=${texQ(lambdas[2])}$, de somme $1$.` : "Coefficients de somme 1.", tex: ["\\lambda_i=\\dfrac{k\\alpha_i}{kS}=\\dfrac{\\alpha_i}{S}", "\\sum\\lambda_i=1"] },
    { que: "On conclut.", pourquoi: "Pour $k\\neq 0$, les coefficients normalisés ne dépendent pas de $k$, donc G non plus.", obtient: `Le point $G${texPt(Gk)}$ reste le même pour tout $k\\neq 0$.` },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Multiplier tous les coefficients par 3",
    situation: "Les points $A(-4\\,;0)$, $B(2\\,;0)$ et $C(2\\,;6)$ portent les coefficients $1$, $1$ et $2$. Le barycentre G est un point précis du plan.",
    preset: { A: pt(-4, 0), B: pt(2, 0), C: pt(2, 6), a: q(1), b: q(1), c: q(2), k: q(1) },
    manipulation: "Déplace le curseur de $k$ vers $2$, puis vers $3$, et repère la croix grise et l'étoile de G.",
    observation: "Les étiquettes des coefficients changent-elles ? Le point G bouge-t-il ?",
    prediction: {
      enonce: "Avant de lire les valeurs : quelles sont les coordonnées de G quand tous les coefficients sont multipliés par $3$ ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(q(1, 2), 3), "Calcule G pour les coefficients de départ $1$, $1$, $2$ avec $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$ : multiplier tous les coefficients par un réel non nul ne change pas G."),
      solution: "(1/2 ; 3)",
      fausse: "(3/2 ; 9)",
    },
    explication: "Avec les coefficients $1$, $1$, $2$ : $S=4$, $x_G=\\dfrac{-4+2+4}{4}=\\dfrac12$ et $y_G=\\dfrac{0+0+12}{4}=3$. Avec $3$, $3$, $6$ : $S=12$, $x_G=\\dfrac{-12+6+12}{12}=\\dfrac12$ et $y_G=\\dfrac{36}{12}=3$ : le facteur $3$ se simplifie.",
    conclusion: "Si $k\\neq 0$, les systèmes $\\{(A_i,\\alpha_i)\\}$ et $\\{(A_i,k\\alpha_i)\\}$ ont le même barycentre.",
  },
  {
    titre: "Un facteur négatif",
    situation: "Les points $A(-3\\,;1)$, $B(3\\,;1)$ et $C(0\\,;4)$ portent chacun le coefficient $1$ : G est le centre de gravité du triangle.",
    preset: { A: pt(-3, 1), B: pt(3, 1), C: pt(0, 4), a: q(1), b: q(1), c: q(1), k: q(1) },
    manipulation: "Règle $k=-2$ avec le curseur ou le champ numérique, puis compare avec $k=1$.",
    observation: "Les coefficients deviennent négatifs : où se trouve G par rapport à sa position pour $k=1$ ?",
    prediction: {
      enonce: "Avant de lire les valeurs : quand tous les coefficients sont multipliés par $-2$, que devient le point G ?",
      saisie: { type: "choix", options: [{ id: "meme", libelle: "Il ne bouge pas" }, { id: "oppose", libelle: "Il passe de l'autre côté du triangle" }, { id: "plus", libelle: "Il n'existe plus" }] },
      verifier: verifChoix("meme", {
        meme: "La somme vaut $-6$, non nulle, et $\\lambda_i=\\dfrac{-2}{-6}=\\dfrac13$ : les coefficients normalisés sont les mêmes qu'avant.",
        oppose: "Calcule les coefficients normalisés $\\lambda_i=\\dfrac{k\\alpha_i}{kS}$ : le facteur $k$ se simplifie, donc G ne change pas.",
        plus: "La somme des coefficients vaut $-6$, qui n'est pas nulle : le barycentre existe.",
      }),
      solution: "meme",
      fausse: "plus",
    },
    explication: "Pour $k=-2$ : la somme vaut $-6\\neq 0$ et les coefficients normalisés valent $\\dfrac{-2}{-6}=\\dfrac13$. G est donc toujours le centre de gravité $(0\\,;2)$.",
    conclusion: "Un facteur négatif change le signe de tous les coefficients et de leur somme, mais pas le point G.",
  },
  {
    titre: "Normaliser pour que la somme vaille 1",
    situation: "Les points $A(-4\\,;0)$, $B(2\\,;0)$ et $C(2\\,;6)$ portent les coefficients $2$, $3$ et $5$.",
    preset: { A: pt(-4, 0), B: pt(2, 0), C: pt(2, 6), a: q(2), b: q(3), c: q(5), k: q(1) },
    manipulation: "Appuie sur le bouton « Normaliser (k = 1/S) » et lis les nouveaux coefficients.",
    observation: "Que vaut la somme des nouveaux coefficients ? Le point G a-t-il bougé ?",
    prediction: {
      enonce: "Avant d'appuyer sur le bouton : quelle est la valeur du coefficient normalisé $\\lambda_B=\\dfrac{\\beta}{S}$ ?",
      saisie: { type: "texte", placeholder: "fraction ou décimal" },
      verifier: verifQ(q(3, 10), "Calcule d'abord $S=\\alpha+\\beta+\\gamma$, puis divise $\\beta$ par $S$."),
      solution: "3/10",
      fausse: "3",
    },
    explication: "$S=2+3+5=10$, donc $\\lambda_A=\\dfrac{2}{10}=\\dfrac15$, $\\lambda_B=\\dfrac{3}{10}$, $\\lambda_C=\\dfrac{5}{10}=\\dfrac12$. Leur somme vaut $1$, et G n'a pas bougé, car on a multiplié par $k=\\dfrac1{10}$.",
    conclusion: "Normaliser, c'est multiplier tous les coefficients par $\\dfrac1S$ : on obtient des coefficients de somme $1$ sans changer G.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const texteCoord = (A: Pt) => `(${decQ(A.x, 2)}\\,;\\,${decQ(A.y, 2)})`;

/** Découverte : la somme est multipliée par k. */
const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 43 + 7);
  const a = entierEntre(r, 1, 4);
  const b = entierEntre(r, 1, 4);
  const c = entierEntre(r, 1, 4);
  const k = choisir(r, [2, 3, -1, -2, 4]);
  const Sk = q(k * (a + b + c));
  return {
    niveau: 1,
    enonce: `Découverte. Les coefficients $${a}$, $${b}$ et $${c}$ sont tous multipliés par $k=${k}$. Quelle est la somme des nouveaux coefficients ?`,
    saisie: { type: "texte", placeholder: "valeur de la somme" },
    verifier: verifQ(Sk, "Calcule les trois nouveaux coefficients, ou multiplie la somme de départ par $k$."),
    indices: ["La somme des nouveaux coefficients vaut $k\\alpha+k\\beta+k\\gamma=k(\\alpha+\\beta+\\gamma)$.", `La somme de départ vaut $${a + b + c}$.`],
    correction: `$k(\\alpha+\\beta+\\gamma)=${k}\\times${a + b + c}=${k * (a + b + c)}$. Le barycentre ${k === 0 ? "" : "existe encore et "}reste le même point.`,
    solution: ascQ(Sk),
    fausse: String(a + b + c),
  };
};

/** Application : un coefficient normalisé. */
const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 61 + 3);
  const a = entierEntre(r, 1, 5);
  const b = entierEntre(r, 1, 5);
  const c = entierEntre(r, 1, 5);
  const S = a + b + c;
  const cible = entierEntre(r, 0, 2);
  const noms = ["A", "B", "C"];
  const vals = [a, b, c];
  const lambda = q(vals[cible], S);
  return {
    niveau: 3,
    enonce: `Application. Un système de trois points pondérés a pour coefficients $\\alpha=${a}$, $\\beta=${b}$ et $\\gamma=${c}$. Calcule le coefficient normalisé $\\lambda_${noms[cible]}=\\dfrac{\\text{coefficient de }${noms[cible]}}{S}$.`,
    saisie: { type: "texte", placeholder: "fraction ou décimal" },
    verifier: verifQ(lambda, "Calcule la somme $S$ des trois coefficients, puis divise le coefficient demandé par $S$."),
    indices: [`La somme des coefficients vaut $S=${S}$.`, `Le coefficient normalisé est $\\lambda_i=\\dfrac{\\alpha_i}{S}$ : applique cette formule au coefficient demandé.`],
    correction: `$S=${a}+${b}+${c}=${S}$, donc $\\lambda_${noms[cible]}=\\dfrac{${vals[cible]}}{${S}}=${texQ(lambda)}$.`,
    solution: ascQ(lambda),
    fausse: String(vals[cible]),
  };
};

/** Application (manipulation) : choisir k pour normaliser. */
const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 19 + 11);
  const S = choisir(r, [2, 4, 5, -2, -4]);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const c = S - a - b;
  const A = pt(entierEntre(r, -5, -1), entierEntre(r, -3, 3));
  const B = pt(entierEntre(r, 1, 5), entierEntre(r, -3, 3));
  const C = pt(entierEntre(r, -3, 3), entierEntre(r, 2, 6));
  const preset: P = { A, B, C, a: q(a), b: q(b), c: q(c), k: q(1) };
  const kSol = q(1, S);
  return {
    niveau: 4,
    enonce: `Application (manipulation). Les coefficients de départ sont $${a}$, $${b}$ et $${c}$ pour $A${texteCoord(A)}$, $B${texteCoord(B)}$ et $C${texteCoord(C)}$. Règle le facteur $k$ pour que la somme des nouveaux coefficients soit égale à $1$.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["La somme des nouveaux coefficients vaut $kS$.", "Calcule d'abord $S$ ; le champ « Valeur exacte de k » accepte les fractions."],
    correction: `$S=${a}+${b}+(${c})=${S}$ et on veut $kS=1$, donc $k=\\dfrac{1}{${S}}$.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Règle $k$ avec le champ « Valeur exacte de k » (les fractions sont acceptées), puis appuie sur « Vérifier ».",
      verifier: (p) => {
        const intacts = egal(p.a, preset.a) && egal(p.b, preset.b) && egal(p.c, preset.c);
        if (!intacts) return rate("Garde les coefficients de départ : seul le facteur $k$ doit changer.");
        const { Sk } = calculerE10(p);
        return egal(Sk, q(1)) ? bravo("La somme des nouveaux coefficients vaut $1$ : tu as normalisé le système.") : rate("La somme des nouveaux coefficients n'est pas égale à $1$. Elle vaut $kS$ : regarde la ligne « Nouvelle somme ».");
      },
      solutionP: { ...preset, k: kSol },
      fausseP: preset,
    },
  };
};

/** Raisonnement : mêmes G avec d'autres coefficients, par proportionnalité. */
const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 47 + 29);
  const a = entierEntre(r, 2, 5);
  let b = entierEntre(r, 2, 5);
  if (b === a) b = a === 5 ? 2 : a + 1;
  const k = choisir(r, [-3, -2, 2, 3, 4]);
  const aNouv = k * a;
  const bNouv = mul(q(k), q(b));
  const A = pt(entierEntre(r, -5, -1), entierEntre(r, -3, 3));
  const B = pt(entierEntre(r, 1, 5), entierEntre(r, -3, 3));
  // Contrôle : les deux systèmes ont le même barycentre.
  const G1 = barycentre([pp("A", A.x, A.y, a), pp("B", B.x, B.y, b)]);
  const G2 = barycentre([pp("A", A.x, A.y, aNouv), pp("B", B.x, B.y, bNouv)]);
  if (G1.type !== "unique" || G2.type !== "unique" || !egalPt(G1.G, G2.G)) throw new Error("E10 : défi 4 incohérent");
  return {
    niveau: 5,
    enonce: `Raisonnement. Soit $G=\\mathrm{bar}\\{(A,${a}),(B,${b})\\}$. On veut écrire aussi $G=\\mathrm{bar}\\{(A,${aNouv}),(B,\\beta')\\}$. Quelle valeur faut-il donner à $\\beta'$ ?`,
    saisie: { type: "texte", placeholder: "valeur de β'" },
    verifier: verifQ(bNouv, "Les deux systèmes ont le même barycentre si leurs coefficients sont proportionnels : cherche le facteur $k$ qui passe du premier coefficient de A au second."),
    indices: [`Trouve le réel $k$ tel que $k\\times ${a}=${aNouv}$.`, "Multiplie ensuite le coefficient de B par le même $k$."],
    correction: `Le facteur est $k=\\dfrac{${aNouv}}{${a}}=${k}$. D'après l'homogénéité, il faut multiplier aussi le coefficient de B : $\\beta'=${k}\\times ${b}=${texQ(bNouv)}$.`,
    solution: ascQ(bNouv),
    fausse: String(b + aNouv - a),
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "homogeneite",
  objectif: "Multiplie tous les coefficients par un même réel $k$ et constate que le barycentre G ne bouge pas tant que $k\\neq 0$ ; découvre ensuite la normalisation $\\lambda_i=\\dfrac{\\alpha_i}{S}$, qui donne des coefficients de somme $1$.",
  defaut: DEF,
  exemples: [
    { libelle: "Facteur 2", p: DEF },
    { libelle: "Facteur négatif", p: { A: pt(-3, 1), B: pt(3, 1), C: pt(0, 4), a: q(1), b: q(2), c: q(1), k: q(-2) } },
    { libelle: "Normalisation (2, 3, 5)", p: { A: pt(-4, 0), B: pt(2, 0), C: pt(2, 6), a: q(2), b: q(3), c: q(5), k: q(1, 10) } },
    { libelle: "Cas limite : k = 0", p: { A: pt(-4, 0), B: pt(2, 0), C: pt(2, 6), a: q(1), b: q(1), c: q(2), k: q(0) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi4],
  decouvrir: {
    notion: "Si $k$ est un réel non nul, les systèmes $\\{(A_i,\\alpha_i)\\}$ et $\\{(A_i,k\\alpha_i)\\}$ ont le même barycentre, lorsque $\\sum\\alpha_i\\neq 0$. Normaliser, c'est choisir $k=\\dfrac1S$ : les coefficients $\\lambda_i=\\dfrac{\\alpha_i}{S}$ ont alors pour somme $1$.",
    situation: "Trois points pondérés et un facteur $k$ que tu règles. Tous les coefficients sont multipliés par $k$ en même temps.",
    observer: [
      "Les coefficients et leur somme changent quand $k$ change.",
      "Le point G reste au même endroit pour tout $k\\neq 0$, même si $k$ est négatif ou fractionnaire.",
      "Pour $k=0$, tous les coefficients sont nuls : la somme vaut $0$ et il n'y a plus de barycentre.",
      "Le bouton « Normaliser » donne des coefficients de somme $1$ sans déplacer G.",
    ],
    conclusion: "L'homogénéité permet de simplifier les coefficients, ou de les ramener à une somme égale à $1$, sans changer le barycentre, à condition que $k\\neq 0$.",
  },
};

export default function E10(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
