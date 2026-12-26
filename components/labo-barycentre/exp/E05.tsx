"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import {
  barycentre,
  egalPt,
  fois,
  plus,
  positionTriangle,
  pt,
  triangleNonDegenere,
  vec,
  type PP,
  type PositionTriangle,
  type Pt,
} from "@/lib/barycentre29/moteur";
import { COUL29 } from "@/lib/barycentre29/registre";
import { add, ascQ, decQ, egal, estNul, q, somme, texQ, texQp, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29, Polygone29, Segment29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : trois points déplaçables et leurs coefficients (rationnels exacts). */
interface P {
  A: Pt;
  B: Pt;
  C: Pt;
  a: Q;
  b: Q;
  c: Q;
}

const DEF: P = { A: pt(-4, -2), B: pt(4, -2), C: pt(0, 5), a: q(2), b: q(1), c: q(1) };

const NOMS = ["A", "B", "C"] as const;

/** Les trois points pondérés du paramètre. */
export const systeme = (p: P): PP[] => [
  { nom: "A", ...p.A, a: p.a },
  { nom: "B", ...p.B, a: p.b },
  { nom: "C", ...p.C, a: p.c },
];

/** Analyse complète : somme, barycentre, position par les coefficients normalisés (triangle non dégénéré exigé). */
export function analyser(p: P) {
  const S = somme([p.a, p.b, p.c]);
  const b = barycentre(systeme(p));
  const G = b.type === "unique" ? b.G : null;
  const triangle = triangleNonDegenere(p.A, p.B, p.C);
  const pos = positionTriangle(p.A, p.B, p.C, [p.a, p.b, p.c]);
  return { S, G, triangle, pos, type: b.type };
}

const COTES = ["[BC]", "[CA]", "[AB]"] as const;

/** Phrase décrivant la position de G d'après les coefficients normalisés. */
export function textePosition(pos: PositionTriangle): string {
  switch (pos.type) {
    case "interieur":
      return "G est à l'intérieur du triangle ABC : les trois coefficients normalisés sont strictement positifs.";
    case "sur-un-cote":
      return `G est sur le côté ${COTES[pos.cote]} : le coefficient normalisé de ${NOMS[pos.cote]} est nul, les deux autres sont strictement positifs.`;
    case "sommet":
      return `G est confondu avec le sommet ${NOMS[pos.sommet]} : les deux autres coefficients sont nuls.`;
    case "exterieur":
      return "G est à l'extérieur du triangle ABC : au moins un coefficient normalisé est strictement négatif.";
    case "degenere":
      return "Le triangle est aplati (A, B, C alignés) : la notion d'intérieur n'a plus de sens.";
    default:
      return "La somme des coefficients est nulle : il n'y a pas de barycentre.";
  }
}

const etiq = (nom: string, a: Q) => `${nom} (${decQ(a, 2)})`;

function Vue({ p, setP, etape }: PropsVue<P>) {
  const { G, S } = analyser(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const montrerG = (libre || e >= 3) && G !== null;
  const montrerVecteurs = (libre || e >= 4) && G !== null;
  const suivis = [p.A, p.B, p.C, ...(G ? [G] : [])];
  const coord: Array<[string, Pt, Q, string, "rond" | "carre" | "triangle"]> = [
    ["A", p.A, p.a, COUL29.A, "rond"],
    ["B", p.B, p.b, COUL29.B, "carre"],
    ["C", p.C, p.c, COUL29.C, "triangle"],
  ];
  return (
    <Plan29
      etiquette="Figure : le triangle ABC avec les coefficients de chaque sommet, et le barycentre G"
      points={[
        ...coord.map(([id, point, a, couleur, forme]) => ({ id, p: point, couleur, etiquette: etiq(id, a), forme, deplacable: libre })),
        ...(montrerG && G ? [{ id: "G", p: G, couleur: COUL29.G, etiquette: "G", forme: "etoile" as const, gros: true }] : []),
      ]}
      suivis={suivis}
      onDeplacer={(id, np) => setP(id === "A" ? { ...p, A: np } : id === "B" ? { ...p, B: np } : { ...p, C: np })}
      reinit={`${libre}`}
      dessous={(o) => (
        <>
          <Polygone29 o={o} sommets={[p.A, p.B, p.C]} couleur={COUL29.aux} remplissage={0.07} epaisseur={1.5} />
          {montrerVecteurs && G && !estNul(S) && (
            <>
              <Segment29 o={o} de={p.A} vers={G} couleur={COUL29.aux} pointille epaisseur={1} />
              <Fleche29 o={o} de={G} vers={plus(G, fois(p.a, vec(G, p.A)))} couleur={COUL29.A} etiquette="α·GA" />
              <Fleche29 o={o} de={G} vers={plus(G, fois(p.b, vec(G, p.B)))} couleur={COUL29.B} etiquette="β·GB" />
              <Fleche29 o={o} de={G} vers={plus(G, fois(p.c, vec(G, p.C)))} couleur={COUL29.C} etiquette="γ·GC" />
            </>
          )}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond) : coefficient α" },
            { couleur: COUL29.B, texte: "B (carré) : coefficient β" },
            { couleur: COUL29.C, texte: "C (triangle) : coefficient γ" },
            { couleur: COUL29.G, texte: "G (étoile) : le barycentre" },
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
        <CurseurQ etiquette="Coefficient α (de A)" valeur={p.a} min={-8} max={8} pas={q(1, 2)} onChange={(a) => setP({ ...p, a })} />
        <CurseurQ etiquette="Coefficient β (de B)" valeur={p.b} min={-8} max={8} pas={q(1, 2)} onChange={(b) => setP({ ...p, b })} />
        <CurseurQ etiquette="Coefficient γ (de C)" valeur={p.c} min={-8} max={8} pas={q(1, 2)} onChange={(c) => setP({ ...p, c })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <ChampPoint nom="A" valeur={p.A} onChange={(A) => setP({ ...p, A })} />
        <ChampPoint nom="B" valeur={p.B} onChange={(B) => setP({ ...p, B })} />
        <ChampPoint nom="C" valeur={p.C} onChange={(C) => setP({ ...p, C })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace A, B et C à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape leurs coordonnées. Les trois coefficients sont indépendants.</p>
    </div>
  );
}

/** TeX d'une combinaison pondérée : « α x_A + β x_B + γ x_C » avec valeurs exactes. */
const texComb = (p: P, f: (P: Pt) => Q) => `${texQp(p.a)}\\times ${texQp(f(p.A))}+${texQp(p.b)}\\times ${texQp(f(p.B))}+${texQp(p.c)}\\times ${texQp(f(p.C))}`;

function Lecture({ p }: { p: P }) {
  const { S, G, triangle, pos } = analyser(p);
  if (G === null) {
    return (
      <Alerte>
        La somme des coefficients vaut <b>0</b> : le système n&apos;a pas de barycentre (G n&apos;est pas défini, on ne peut pas diviser par 0). Change un coefficient pour que la somme ne soit plus nulle. Le cas de la somme nulle est étudié dans l&apos;expérience 8.
      </Alerte>
    );
  }
  const l = pos.type === "interieur" || pos.type === "sur-un-cote" || pos.type === "sommet" || pos.type === "exterieur" ? pos.lambdas : null;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {!triangle && (
        <Alerte>Les points A, B et C sont alignés : le triangle est aplati. G existe quand même (la somme n&apos;est pas nulle), mais les critères « intérieur, côté, extérieur » ne s&apos;appliquent pas.</Alerte>
      )}
      <Resultats
        items={[
          { e: "Somme des coefficients", tex: `S=\\alpha+\\beta+\\gamma=${texQ(S)}` },
          { e: "Abscisse de G", tex: `x_G=\\dfrac{${texComb(p, (P) => P.x)}}{${texQ(S)}}=${texQ(G.x)}` },
          { e: "Ordonnée de G", tex: `y_G=\\dfrac{${texComb(p, (P) => P.y)}}{${texQ(S)}}=${texQ(G.y)}` },
          { e: "Relation barycentrique", tex: `\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}+\\gamma\\overrightarrow{GC}=\\vec{0}` },
          ...(l ? [{ e: "Coefficients normalisés", tex: `\\dfrac{\\alpha}{S}=${texQ(l[0])},\\ \\dfrac{\\beta}{S}=${texQ(l[1])},\\ \\dfrac{\\gamma}{S}=${texQ(l[2])}` }] : []),
          { e: "Position de G", noeud: <span className="text-sm">{textePosition(pos)}</span> },
        ]}
      />
    </div>
  );
}

function etapes(p: P): Etape[] {
  const { S, G, triangle, pos } = analyser(p);
  const depart: Etape = { que: "On pose les trois points pondérés $(A,\\alpha)$, $(B,\\beta)$, $(C,\\gamma)$.", pourquoi: "Un barycentre se définit à partir de points munis de coefficients.", obtient: `Le triangle ABC et les coefficients $\\alpha=${texQ(p.a)}$, $\\beta=${texQ(p.b)}$, $\\gamma=${texQ(p.c)}$.` };
  if (G === null) {
    return [
      depart,
      { que: "On calcule la somme des coefficients.", pourquoi: "Le barycentre existe si et seulement si $\\alpha+\\beta+\\gamma\\neq 0$ (définition).", obtient: "La somme vaut $0$.", tex: ["\\alpha+\\beta+\\gamma=0"] },
      { que: "On essaie d'écrire $\\overrightarrow{OG}=\\dfrac{\\alpha\\overrightarrow{OA}+\\beta\\overrightarrow{OB}+\\gamma\\overrightarrow{OC}}{\\alpha+\\beta+\\gamma}$.", pourquoi: "La formule suppose de diviser par la somme des coefficients.", obtient: "La division par $0$ est impossible : il n'y a pas de point G." },
      { que: "On change un coefficient.", pourquoi: "Il suffit que la somme ne soit plus nulle.", obtient: "Le barycentre G réapparaît." },
      { que: "On conclut.", pourquoi: "La condition d'existence est $\\alpha+\\beta+\\gamma\\neq 0$.", obtient: "Toujours vérifier la somme avant de chercher G." },
    ];
  }
  const l = pos.type === "interieur" || pos.type === "sur-un-cote" || pos.type === "sommet" || pos.type === "exterieur" ? pos.lambdas : null;
  return [
    depart,
    { que: "On calcule la somme des coefficients.", pourquoi: "Le barycentre existe si et seulement si $\\alpha+\\beta+\\gamma\\neq 0$ (définition).", obtient: `$S=${texQ(S)}\\neq 0$ : G existe.`, tex: [`S=\\alpha+\\beta+\\gamma=${texQ(S)}`] },
    {
      que: "On calcule les coordonnées de G.",
      pourquoi: "Formule des coordonnées : $x_G=\\dfrac{\\alpha x_A+\\beta x_B+\\gamma x_C}{S}$, et de même pour $y_G$ (cours, partie 6).",
      obtient: `$G\\left(${texQ(G.x)}\\,;\\,${texQ(G.y)}\\right)$.`,
      tex: [`x_G=\\dfrac{${texComb(p, (P) => P.x)}}{${texQ(S)}}=${texQ(G.x)}`, `y_G=\\dfrac{${texComb(p, (P) => P.y)}}{${texQ(S)}}=${texQ(G.y)}`],
    },
    { que: "On trace les vecteurs pondérés $\\alpha\\overrightarrow{GA}$, $\\beta\\overrightarrow{GB}$, $\\gamma\\overrightarrow{GC}$ issus de G.", pourquoi: "Définition : G est le point tel que $\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}+\\gamma\\overrightarrow{GC}=\\vec{0}$.", obtient: "Mis bout à bout, ces trois vecteurs reviennent à leur point de départ : leur somme est nulle.", tex: ["\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}+\\gamma\\overrightarrow{GC}=\\vec{0}"] },
    triangle && l
      ? { que: "On normalise les coefficients : $\\dfrac{\\alpha}{S}$, $\\dfrac{\\beta}{S}$, $\\dfrac{\\gamma}{S}$.", pourquoi: "Avec un triangle non aplati, la position de G se lit sur les signes de ces trois nombres, dont la somme vaut $1$.", obtient: textePosition(pos), tex: [`\\dfrac{\\alpha}{S}=${texQ(l[0])},\\quad \\dfrac{\\beta}{S}=${texQ(l[1])},\\quad \\dfrac{\\gamma}{S}=${texQ(l[2])}`] }
      : { que: "On cherche à situer G par rapport au triangle.", pourquoi: "Le critère par les signes demande un triangle non aplati.", obtient: "Ici A, B, C sont alignés : on ne peut pas parler d'intérieur ni d'extérieur du triangle." },
    { que: "On conclut.", pourquoi: "Tant que $\\alpha+\\beta+\\gamma\\neq 0$, un seul point G convient.", obtient: "G est unique ; sa position dépend du signe des coefficients normalisés." },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Trois coefficients égaux",
    situation: "Les points $A(-3\\,;-1)$, $B(3\\,;-1)$ et $C(0\\,;5)$ portent le même coefficient $1$.",
    preset: { A: pt(-3, -1), B: pt(3, -1), C: pt(0, 5), a: q(1), b: q(1), c: q(1) },
    manipulation: "Augmente $\\gamma$ jusqu'à $3$ sans toucher aux deux autres coefficients, puis remets $\\gamma=1$.",
    observation: "Où se trouve G quand les trois coefficients sont égaux ? Vers quel sommet G se déplace-t-il quand $\\gamma$ augmente ?",
    prediction: {
      enonce: "Avec $\\alpha=\\beta=\\gamma=1$, quelles sont les coordonnées de G ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(0, 1), "Fais la moyenne des trois abscisses, puis des trois ordonnées."),
      solution: "(0 ; 1)",
      fausse: "(0 ; 5)",
    },
    explication: "La somme vaut $3$ : $x_G=\\dfrac{-3+3+0}{3}=0$ et $y_G=\\dfrac{-1-1+5}{3}=1$. Quand $\\gamma$ augmente, G est attiré par C, le sommet de plus grand coefficient.",
    conclusion: "Avec trois coefficients égaux, G est l'isobarycentre : la moyenne des coordonnées. Un coefficient qui grandit attire G vers son sommet.",
  },
  {
    titre: "Un coefficient nul",
    situation: "Les points $A(-4\\,;-2)$, $B(4\\,;-2)$ et $C(0\\,;4)$ portent les coefficients $\\alpha=1$, $\\beta=3$ et $\\gamma=0$.",
    preset: { A: pt(-4, -2), B: pt(4, -2), C: pt(0, 4), a: q(1), b: q(3), c: q(0) },
    manipulation: "Règle $\\gamma$ à $1$, observe G, puis remets $\\gamma=0$.",
    observation: "Quand $\\gamma=0$, le point C participe-t-il encore au calcul ? Que devient G par rapport au triangle ?",
    prediction: {
      enonce: "Avec $\\alpha=1$, $\\beta=3$ et $\\gamma=0$, où se trouve G ?",
      saisie: {
        type: "choix",
        options: [
          { id: "interieur", libelle: "À l'intérieur du triangle, hors des côtés" },
          { id: "cote", libelle: "Sur le côté [AB]" },
          { id: "exterieur", libelle: "À l'extérieur du triangle" },
        ],
      },
      verifier: verifChoix("cote", {
        cote: "Le coefficient de C est nul : G est le barycentre de A et B seulement.",
        interieur: "Pour être strictement à l'intérieur, il faudrait que les trois coefficients normalisés soient strictement positifs.",
        exterieur: "Aucun coefficient normalisé n'est négatif : G ne peut pas être à l'extérieur.",
      }),
      solution: "cote",
      fausse: "interieur",
    },
    explication: "Le terme $0\\times\\overrightarrow{GC}$ est nul : G est le barycentre de $(A,1)$ et $(B,3)$, donc sur $[AB]$. Ici $G(2\\,;-2)$.",
    conclusion: "Un coefficient normalisé nul, les deux autres strictement positifs : G est sur le côté opposé au sommet de coefficient nul.",
  },
  {
    titre: "Un coefficient négatif",
    situation: "Les points $A(-3\\,;0)$, $B(3\\,;0)$ et $C(0\\,;3)$ portent $\\alpha=1$, $\\beta=1$ et $\\gamma=-1$.",
    preset: { A: pt(-3, 0), B: pt(3, 0), C: pt(0, 3), a: q(1), b: q(1), c: q(-1) },
    manipulation: "Fais varier $\\gamma$ de $1$ jusqu'à $-1$ avec le curseur et regarde la trajectoire de G.",
    observation: "Pour quelle valeur de $\\gamma$ G quitte-t-il le triangle ? Que se passe-t-il pour $\\gamma=-2$ ?",
    prediction: {
      enonce: "Avec $\\alpha=1$, $\\beta=1$, $\\gamma=-1$, quelles sont les coordonnées de G ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(0, -3), "La somme des coefficients vaut $1$ ; calcule $\\alpha x_A+\\beta x_B+\\gamma x_C$ puis la même chose avec les ordonnées."),
      solution: "(0 ; -3)",
      fausse: "(0 ; 3)",
    },
    explication: "$S=1+1-1=1$, donc $x_G=-3+3-0=0$ et $y_G=0+0-3=-3$. Le coefficient normalisé de C est $-1<0$ : G est à l'extérieur du triangle. Pour $\\gamma=-2$, la somme est nulle et G n'existe plus.",
    conclusion: "Pour un triangle non aplati, G est à l'extérieur dès qu'un coefficient normalisé $\\dfrac{\\alpha}{S}$, $\\dfrac{\\beta}{S}$ ou $\\dfrac{\\gamma}{S}$ est strictement négatif.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const tp = (A: Pt) => `(${texQ(A.x)}\\,;\\,${texQ(A.y)})`;

function tirerPoints(r: () => number): [Pt, Pt, Pt] {
  for (;;) {
    const A = pt(entierEntre(r, -5, -1), entierEntre(r, -4, 2));
    const B = pt(entierEntre(r, 1, 6), entierEntre(r, -4, 2));
    const C = pt(entierEntre(r, -2, 3), entierEntre(r, 3, 6));
    if (triangleNonDegenere(A, B, C)) return [A, B, C];
  }
}

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 31 + 1);
  const a = entierEntre(r, 1, 4);
  const b = entierEntre(r, 1, 4);
  const c = entierEntre(r, 1, 4);
  const S = a + b + c;
  const l = q(a, S);
  return {
    niveau: 1,
    enonce: `Découverte. Les trois points A, B, C portent les coefficients $\\alpha=${a}$, $\\beta=${b}$ et $\\gamma=${c}$. Calcule le coefficient normalisé $\\dfrac{\\alpha}{S}$, où $S=\\alpha+\\beta+\\gamma$.`,
    saisie: { type: "texte", placeholder: "fraction ou décimal" },
    verifier: verifQ(l, "Calcule d'abord la somme $S$ des trois coefficients, puis divise $\\alpha$ par $S$."),
    indices: ["Le dénominateur est la somme des trois coefficients.", `Ici $S=${S}$.`],
    correction: `$S=${a}+${b}+${c}=${S}$ donc $\\dfrac{\\alpha}{S}=\\dfrac{${a}}{${S}}=${texQ(l)}$. Les trois coefficients normalisés sont strictement positifs : G est à l'intérieur du triangle.`,
    solution: ascQ(l),
    fausse: String(S),
  };
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 57 + 5);
  const [A, B, C] = tirerPoints(r);
  let a = 1;
  let b = 1;
  let c = 1;
  do {
    a = entierEntre(r, 1, 4);
    b = entierEntre(r, 1, 4);
    c = entierEntre(r, -2, 3);
  } while (c === 0 || a + b + c === 0);
  const p: P = { A, B, C, a: q(a), b: q(b), c: q(c) };
  const { S, G } = analyser(p);
  const g = G ?? pt(0, 0);
  return {
    niveau: 3,
    enonce: `Application. Soit $A${tp(A)}$, $B${tp(B)}$ et $C${tp(C)}$. Donne les coordonnées du barycentre G de $\\{(A,${a}),(B,${b}),(C,${c})\\}$, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(g, "Utilise $x_G=\\dfrac{\\alpha x_A+\\beta x_B+\\gamma x_C}{\\alpha+\\beta+\\gamma}$ et la même formule pour $y_G$."),
    indices: ["La somme des trois coefficients est au dénominateur.", `Ici $S=${texQ(S)}$.`],
    correction: `$S=${texQ(S)}$ ; $x_G=\\dfrac{${texComb(p, (P) => P.x)}}{${texQ(S)}}=${texQ(g.x)}$ et $y_G=\\dfrac{${texComb(p, (P) => P.y)}}{${texQ(S)}}=${texQ(g.y)}$.`,
    solution: ascPt(g),
    fausse: ascPt({ x: add(g.x, q(1)), y: g.y }),
  };
};

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 83 + 9);
  const [A, B, C] = tirerPoints(r);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const preset: P = { A, B, C, a: q(a), b: q(b), c: q(1) };
  const cBon = -(a + b) - 1;
  return {
    niveau: 4,
    enonce: `Application (manipulation). Les sommets sont fixés, avec $\\alpha=${a}$ et $\\beta=${b}$. Règle $\\gamma$ pour que le barycentre G soit à l'extérieur du triangle ABC.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["Pour un triangle non aplati, G est à l'extérieur dès qu'un coefficient normalisé est négatif.", "Essaie une valeur négative de $\\gamma$ assez grande en valeur absolue pour que la somme $S$ devienne négative ou petite."],
    correction: `Avec $\\gamma=${cBon}$, la somme vaut $S=${a + b + cBon}=-1$ : les coefficients normalisés valent $${-a}$, $${-b}$ et $${-cBon}$ ; deux sont négatifs donc G est à l'extérieur. D'autres valeurs conviennent aussi.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Règle $\\gamma$ avec le curseur ou le champ numérique sans déplacer les sommets, puis appuie sur « Vérifier ».",
      verifier: (m) => {
        if (!egalPt(m.A, A) || !egalPt(m.B, B) || !egalPt(m.C, C)) return rate("Les sommets ont bougé : remets-les en place et ne modifie que $\\gamma$.");
        if (!egal(m.a, q(a)) || !egal(m.b, q(b))) return rate("Ne modifie que $\\gamma$ : $\\alpha$ et $\\beta$ doivent garder leurs valeurs.");
        const pos = analyser(m);
        if (pos.pos.type === "sans-barycentre") return rate("La somme des coefficients est nulle : G n'existe pas. Choisis une autre valeur de $\\gamma$.");
        return pos.pos.type === "exterieur" ? bravo("G est bien à l'extérieur : au moins un coefficient normalisé est négatif.") : rate("G n'est pas à l'extérieur du triangle. Regarde le signe des coefficients normalisés.");
      },
      solutionP: { ...preset, c: q(cBon) },
      fausseP: { ...preset, c: q(1) },
    },
  };
};

const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 29 + 17);
  const tirage = (): { A: Pt; B: Pt; C: Pt; a: number; b: number; c0: number; G: Pt } => {
    for (;;) {
      const [A, B, C] = tirerPoints(r);
      const a = entierEntre(r, 1, 3);
      const b = entierEntre(r, 1, 3);
      const c0 = choisir(r, [1, 2, 3, 4, 5]);
      const G = analyser({ A, B, C, a: q(a), b: q(b), c: q(c0) }).G;
      // γ n'est déterminé par l'abscisse que si x_G ≠ x_C.
      if (G && !egal(G.x, C.x)) return { A, B, C, a, b, c0, G };
    }
  };
  const { A, B, C, a, b, c0, G } = tirage();
  const S = a + b + c0;
  return {
    niveau: 5,
    enonce: `Raisonnement. Soit $A${tp(A)}$, $B${tp(B)}$ et $C${tp(C)}$. Le barycentre G de $\\{(A,${a}),(B,${b}),(C,\\gamma)\\}$ a pour abscisse $x_G=${texQ(G.x)}$. Détermine le coefficient $\\gamma$.`,
    saisie: { type: "texte", placeholder: "valeur de γ" },
    verifier: verifQ(q(c0), "Écris $x_G=\\dfrac{\\alpha x_A+\\beta x_B+\\gamma x_C}{\\alpha+\\beta+\\gamma}$, multiplie par la somme et résous l'équation en $\\gamma$."),
    indices: ["Écris l'équation $x_G\\times(\\alpha+\\beta+\\gamma)=\\alpha x_A+\\beta x_B+\\gamma x_C$.", "Regroupe les termes en $\\gamma$ d'un côté, les autres de l'autre."],
    correction: `L'équation $${texQ(G.x)}\\times(${a + b}+\\gamma)=${texQp(q(a))}\\times ${texQp(A.x)}+${texQp(q(b))}\\times ${texQp(B.x)}+\\gamma\\times ${texQp(C.x)}$ donne $\\gamma=${c0}$ (la somme vaut alors $${S}$).`,
    solution: String(c0),
    fausse: String(c0 + 1),
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "trois-points",
  objectif: "Déplace les trois points A, B, C et change leurs coefficients : observe où se place le barycentre G, à l'intérieur, sur un côté ou à l'extérieur du triangle, et ce qui se passe quand la somme est nulle.",
  defaut: DEF,
  exemples: [
    { libelle: "Coefficients 2, 1, 1", p: DEF },
    { libelle: "Coefficients égaux", p: { A: pt(-3, -1), B: pt(3, -1), C: pt(0, 5), a: q(1), b: q(1), c: q(1) } },
    { libelle: "G sur un côté (γ = 0)", p: { A: pt(-4, -2), B: pt(4, -2), C: pt(0, 4), a: q(1), b: q(3), c: q(0) } },
    { libelle: "Un coefficient négatif", p: { A: pt(-3, 0), B: pt(3, 0), C: pt(0, 3), a: q(1), b: q(1), c: q(-1) } },
    { libelle: "Somme nulle", p: { A: pt(-3, -1), B: pt(3, -1), C: pt(0, 4), a: q(1), b: q(1), c: q(-2) } },
    { libelle: "Triangle aplati", p: { A: pt(-3, -1), B: pt(0, 0), C: pt(3, 1), a: q(1), b: q(1), c: q(1) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi4],
  decouvrir: {
    notion: "Le barycentre de trois points pondérés $(A,\\alpha)$, $(B,\\beta)$, $(C,\\gamma)$ avec $S=\\alpha+\\beta+\\gamma\\neq 0$ est l'unique point G tel que $\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}+\\gamma\\overrightarrow{GC}=\\vec 0$. Ses coordonnées sont $x_G=\\dfrac{\\alpha x_A+\\beta x_B+\\gamma x_C}{S}$ et $y_G=\\dfrac{\\alpha y_A+\\beta y_B+\\gamma y_C}{S}$.",
    situation: "Un triangle ABC dont chaque sommet porte un coefficient. Tu peux déplacer les sommets et régler les trois coefficients séparément : G suit.",
    observer: [
      "Quand les trois coefficients normalisés $\\dfrac{\\alpha}{S}$, $\\dfrac{\\beta}{S}$, $\\dfrac{\\gamma}{S}$ sont strictement positifs, G est à l'intérieur du triangle.",
      "Quand l'un d'eux est nul et les deux autres strictement positifs, G est sur un côté.",
      "Quand l'un d'eux est strictement négatif, G sort du triangle.",
      "Quand $S=0$, G disparaît : il n'existe pas.",
    ],
    conclusion: "Pour un triangle non aplati, la position de G se lit sur les signes des coefficients normalisés, dont la somme vaut $1$. Si $S=0$, il n'y a pas de barycentre.",
  },
};

export default function E05(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
