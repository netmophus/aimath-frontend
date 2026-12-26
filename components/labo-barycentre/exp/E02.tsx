"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import {
  barycentre,
  fois,
  parametreT,
  plus,
  positionT,
  pt,
  vec,
  LIBELLE_POSITION,
  type Pt,
} from "@/lib/barycentre29/moteur";
import { COUL29 } from "@/lib/barycentre29/registre";
import { add, ascQ, decQ, estNul, q, texQ, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29, Segment29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : deux points déplaçables et leurs coefficients (rationnels exacts). */
interface P {
  A: Pt;
  B: Pt;
  alpha: Q;
  beta: Q;
}

const DEF: P = { A: pt(-3, 1), B: pt(3, 3), alpha: q(2), beta: q(1) };

const analyse = (p: P) => {
  const S = add(p.alpha, p.beta);
  const t = parametreT(p.alpha, p.beta);
  const b = barycentre([
    { nom: "A", ...p.A, a: p.alpha },
    { nom: "B", ...p.B, a: p.beta },
  ]);
  return { S, t, G: b.type === "unique" ? b.G : null, pos: positionT(t) };
};

function Vue({ p, setP, etape }: PropsVue<P>) {
  const { G, S } = analyse(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const montrerG = (libre || e >= 4) && G !== null;
  const montrerVecteurs = (libre || e >= 5) && G !== null;
  const montrerAB = libre || e >= 1;
  const suivis = [p.A, p.B, ...(G ? [G] : [])];
  return (
    <Plan29
      etiquette="Figure : les points A et B, leurs coefficients et le barycentre G"
      points={[
        { id: "A", p: p.A, couleur: COUL29.A, etiquette: `A (${decQ(p.alpha, 2)})`, forme: "rond", deplacable: libre },
        { id: "B", p: p.B, couleur: COUL29.B, etiquette: `B (${decQ(p.beta, 2)})`, forme: "carre", deplacable: libre },
        ...(montrerG && G ? [{ id: "G", p: G, couleur: COUL29.G, etiquette: "G", forme: "etoile" as const, gros: true }] : []),
      ]}
      suivis={suivis}
      onDeplacer={(id, np) => setP(id === "A" ? { ...p, A: np } : { ...p, B: np })}
      reinit={`${etape === null}`}
      dessous={(o) => (
        <>
          {montrerAB && <Segment29 o={o} de={p.A} vers={p.B} couleur={COUL29.aux} prolonge pointille epaisseur={1.5} />}
          {montrerVecteurs && G && !estNul(S) && (
            <>
              <Fleche29 o={o} de={G} vers={plus(G, fois(p.alpha, vec(G, p.A)))} couleur={COUL29.A} etiquette="α·GA" />
              <Fleche29 o={o} de={G} vers={plus(G, fois(p.beta, vec(G, p.B)))} couleur={COUL29.B} etiquette="β·GB" />
            </>
          )}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond) et son coefficient α" },
            { couleur: COUL29.B, texte: "B (carré) et son coefficient β" },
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
        <CurseurQ etiquette="Coefficient α (de A)" valeur={p.alpha} min={-8} max={8} pas={q(1, 2)} onChange={(alpha) => setP({ ...p, alpha })} />
        <CurseurQ etiquette="Coefficient β (de B)" valeur={p.beta} min={-8} max={8} pas={q(1, 2)} onChange={(beta) => setP({ ...p, beta })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <ChampPoint nom="A" valeur={p.A} onChange={(A) => setP({ ...p, A })} />
        <ChampPoint nom="B" valeur={p.B} onChange={(B) => setP({ ...p, B })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace A et B à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape leurs coordonnées.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const { S, t, G, pos } = analyse(p);
  if (G === null || t === null) {
    return (
      <Alerte>
        La somme des coefficients vaut <b>0</b> : le système {"{"}(A, α), (B, β){"}"} n&apos;a pas de barycentre. La formule de G demande de diviser par α + β, donc elle n&apos;a pas de sens ici.
      </Alerte>
    );
  }
  const AB = vec(p.A, p.B);
  if (estNul(AB.x) && estNul(AB.y)) {
    return <Alerte>A et B sont confondus : G est confondu avec eux. Écarte B de A pour observer la position de G sur la droite.</Alerte>;
  }
  return (
    <Resultats
      items={[
        { e: "Somme des coefficients", tex: `\\alpha+\\beta=${texQ(S)}` },
        { e: "Paramètre t", tex: `t=\\dfrac{\\beta}{\\alpha+\\beta}=${texQ(t)}` },
        { e: "Position de G", noeud: <span className="text-sm">{LIBELLE_POSITION[pos]}</span> },
        { e: "Coordonnées de G", tex: `G\\left(${texQ(G.x)}\\,;\\,${texQ(G.y)}\\right)` },
        { e: "Relation barycentrique", tex: `\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec{0}` },
        { e: "Vecteur AG", tex: `\\overrightarrow{AG}=${texQ(t)}\\,\\overrightarrow{AB}` },
      ]}
    />
  );
}

function etapes(p: P): Etape[] {
  const { S, t, G } = analyse(p);
  if (G === null || t === null) {
    return [
      { que: "On pose les deux points pondérés $(A,\\alpha)$ et $(B,\\beta)$.", pourquoi: "Un barycentre se définit à partir de points munis de coefficients.", obtient: "Deux points A et B et deux coefficients." },
      { que: "On calcule la somme $\\alpha+\\beta$.", pourquoi: "Il faut $\\alpha+\\beta\\neq 0$ pour que le barycentre existe.", obtient: "La somme vaut $0$ : il n'y a pas de barycentre.", tex: ["\\alpha+\\beta=0"] },
      { que: "On essaie d'écrire $\\overrightarrow{AG}=\\dfrac{\\beta}{\\alpha+\\beta}\\overrightarrow{AB}$.", pourquoi: "Cette formule suppose de diviser par $\\alpha+\\beta$.", obtient: "La division par $0$ est impossible : la formule n'a pas de sens." },
      { que: "On change un coefficient.", pourquoi: "Il suffit que $\\alpha+\\beta$ ne soit plus nul.", obtient: "Le barycentre G réapparaît." },
      { que: "On conclut.", pourquoi: "Avec deux points, la condition d'existence est $\\alpha+\\beta\\neq 0$.", obtient: "Toujours vérifier la somme avant de calculer." },
    ];
  }
  return [
    { que: "On pose les deux points pondérés $(A,\\alpha)$ et $(B,\\beta)$.", pourquoi: "Un barycentre se définit à partir de points munis de coefficients.", obtient: `A, B et les coefficients $\\alpha=${texQ(p.alpha)}$, $\\beta=${texQ(p.beta)}$.` },
    { que: "On calcule la somme des coefficients.", pourquoi: "Le barycentre existe si et seulement si $\\alpha+\\beta\\neq 0$ (définition).", obtient: `$\\alpha+\\beta=${texQ(S)}\\neq 0$ : G existe.`, tex: [`\\alpha+\\beta=${texQ(S)}`] },
    { que: "On calcule le paramètre $t=\\dfrac{\\beta}{\\alpha+\\beta}$.", pourquoi: "Il mesure la position de G sur $(AB)$ à partir de A (démonstration 1).", obtient: `$t=${texQ(t)}$.`, tex: [`t=\\dfrac{\\beta}{\\alpha+\\beta}=${texQ(t)}`] },
    { que: "On place G tel que $\\overrightarrow{AG}=t\\,\\overrightarrow{AB}$.", pourquoi: "Formule du barycentre de deux points (cours, partie 3).", obtient: `G a pour coordonnées $\\left(${texQ(G.x)}\\,;\\,${texQ(G.y)}\\right)$.`, tex: ["\\overrightarrow{AG}=t\\,\\overrightarrow{AB}"] },
    { que: "On trace les vecteurs pondérés $\\alpha\\overrightarrow{GA}$ et $\\beta\\overrightarrow{GB}$.", pourquoi: "Définition : G est le point tel que $\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec{0}$.", obtient: "Les deux vecteurs sont opposés : leur somme est nulle.", tex: ["\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec{0}"] },
    { que: "On conclut.", pourquoi: "G est plus proche du point de plus grand coefficient (en valeur absolue, si les coefficients sont de même signe).", obtient: "Un seul point G convient." },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Coefficients égaux : le milieu",
    situation: "Les points $A(-4\\,;0)$ et $B(4\\,;2)$ ont le même coefficient $\\alpha=\\beta=1$.",
    preset: { A: pt(-4, 0), B: pt(4, 2), alpha: q(1), beta: q(1) },
    manipulation: "Déplace le curseur de $\\alpha$ vers $3$ sans toucher à $\\beta$, puis remets $\\alpha=1$.",
    observation: "Où se trouve G quand les deux coefficients sont égaux ? Que fait G quand $\\alpha$ augmente ?",
    prediction: {
      enonce: "Avec $\\alpha=\\beta=1$, quelles sont les coordonnées de G ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(0, 1), "Avec deux coefficients égaux, G est le milieu de [AB] : fais la moyenne des abscisses, puis des ordonnées."),
      solution: "(0 ; 1)",
      fausse: "(4 ; 2)",
    },
    explication: "Si $\\alpha=\\beta$, alors $t=\\dfrac{\\beta}{\\alpha+\\beta}=\\dfrac12$ : G est le milieu de $[AB]$. Quand $\\alpha$ augmente, $t$ diminue : G se rapproche de A, le point le plus lourd.",
    conclusion: "Deux coefficients égaux donnent le milieu ; le barycentre est attiré par le coefficient le plus grand.",
  },
  {
    titre: "Un barycentre au tiers du segment",
    situation: "Les points $A(-3\\,;-3)$ et $B(3\\,;3)$ portent les coefficients $\\alpha=2$ et $\\beta=1$.",
    preset: { A: pt(-3, -3), B: pt(3, 3), alpha: q(2), beta: q(1) },
    manipulation: "Lis la valeur de $t$, puis modifie $\\beta$ pour obtenir $\\beta=2$ et compare.",
    observation: "Pour $\\alpha=2$ et $\\beta=1$, G est-il plus proche de A ou de B ? Pourquoi ?",
    prediction: {
      enonce: "Quelle est la valeur de $t=\\dfrac{\\beta}{\\alpha+\\beta}$ pour $\\alpha=2$ et $\\beta=1$ ?",
      saisie: { type: "texte", placeholder: "fraction ou décimal" },
      verifier: verifQ(q(1, 3), "Calcule $\\alpha+\\beta$ au dénominateur, puis divise $\\beta$ par ce nombre."),
      solution: "1/3",
      fausse: "1/2",
    },
    explication: "$t=\\dfrac{1}{2+1}=\\dfrac13$ : on part de A et on avance du tiers du vecteur $\\overrightarrow{AB}$. G est plus proche de A, qui porte le plus grand coefficient.",
    conclusion: "$\\overrightarrow{AG}=\\dfrac{\\beta}{\\alpha+\\beta}\\overrightarrow{AB}$ : le coefficient de B donne la fraction du chemin parcouru depuis A.",
  },
  {
    titre: "Quand la somme s'annule",
    situation: "Les points $A(-2\\,;1)$ et $B(4\\,;1)$ portent $\\alpha=1$ et $\\beta=2$.",
    preset: { A: pt(-2, 1), B: pt(4, 1), alpha: q(1), beta: q(2) },
    manipulation: "Règle $\\alpha=-2$ et $\\beta=2$ avec les curseurs.",
    observation: "Que devient la figure quand $\\alpha+\\beta=0$ ? Que dit l'affichage ?",
    prediction: {
      enonce: "Pour $\\alpha=-2$ et $\\beta=2$, le système a-t-il un barycentre ?",
      saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui, un seul point G" }, { id: "non", libelle: "Non, aucun barycentre" }] },
      verifier: verifChoix("non", { non: "La somme vaut $0$ : on ne peut pas diviser par $\\alpha+\\beta$.", oui: "Si G existait, il faudrait diviser par $\\alpha+\\beta=0$." }),
      solution: "non",
      fausse: "oui",
    },
    explication: "Pour $\\alpha+\\beta=0$, la relation $\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec 0$ donne $\\alpha\\,\\overrightarrow{BA}=\\vec 0$ : elle n'a pas de solution G si $\\alpha\\neq 0$ et $A\\neq B$.",
    conclusion: "Le barycentre de deux points existe si et seulement si $\\alpha+\\beta\\neq 0$.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const texteCoord = (A: Pt) => `(${decQ(A.x, 2)}\\,;\\,${decQ(A.y, 2)})`;

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 31 + 1);
  const a = entierEntre(r, 1, 4);
  const b = entierEntre(r, 1, 4);
  const A = pt(entierEntre(r, -5, 0), entierEntre(r, -4, 4));
  const B = pt(entierEntre(r, 1, 6), entierEntre(r, -4, 4));
  const t = q(b, a + b);
  const G = plus(A, fois(t, vec(A, B)));
  return {
    niveau: 1,
    enonce: `Découverte. Soit $A${texteCoord(A)}$ et $B${texteCoord(B)}$ avec les coefficients $\\alpha=${a}$ et $\\beta=${b}$. Calcule le paramètre $t=\\dfrac{\\beta}{\\alpha+\\beta}$.`,
    saisie: { type: "texte", placeholder: "fraction ou décimal" },
    verifier: verifQ(t, "Additionne d'abord les deux coefficients, puis divise $\\beta$ par la somme."),
    indices: ["Le dénominateur est $\\alpha+\\beta$.", `Ici $\\alpha+\\beta=${a + b}$.`],
    correction: `$t=\\dfrac{\\beta}{\\alpha+\\beta}=\\dfrac{${b}}{${a}+${b}}=${texQ(t)}$. G est donc le point tel que $\\overrightarrow{AG}=${texQ(t)}\\,\\overrightarrow{AB}$, soit $G\\left(${texQ(G.x)}\\,;\\,${texQ(G.y)}\\right)$.`,
    solution: ascQ(t),
    fausse: String(a + b + 7),
  };
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 57 + 5);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 2, 5);
  const A = pt(entierEntre(r, -4, 0), entierEntre(r, -3, 3));
  const B = pt(entierEntre(r, 2, 7), entierEntre(r, -3, 3));
  const t = q(b, a + b);
  const G = plus(A, fois(t, vec(A, B)));
  return {
    niveau: 3,
    enonce: `Application. Soit $A${texteCoord(A)}$ et $B${texteCoord(B)}$. Donne les coordonnées du barycentre G de $\\{(A,${a}),(B,${b})\\}$, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(G, "Utilise $x_G=\\dfrac{\\alpha x_A+\\beta x_B}{\\alpha+\\beta}$ et la même formule pour $y_G$."),
    indices: ["La somme des coefficients est au dénominateur.", `Ici le dénominateur vaut ${a + b}.`],
    correction: `$x_G=\\dfrac{${a}\\times ${texQ(A.x)}+${b}\\times ${texQ(B.x)}}{${a + b}}=${texQ(G.x)}$ et $y_G=\\dfrac{${a}\\times ${texQ(A.y)}+${b}\\times ${texQ(B.y)}}{${a + b}}=${texQ(G.y)}$.`,
    solution: ascPt(G),
    fausse: ascPt({ x: add(G.x, q(1)), y: G.y }),
  };
};

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 83 + 9);
  const b = choisir(r, [2, 3, 4, 5]);
  const A = pt(entierEntre(r, -6, -2), entierEntre(r, -2, 2));
  const B = pt(entierEntre(r, 2, 6), entierEntre(r, -2, 2));
  // Raisonnement : G = milieu de [AB] impose α = β ; on demande β pour α donné.
  return {
    niveau: 5,
    enonce: `Raisonnement. Soit $A${texteCoord(A)}$ et $B${texteCoord(B)}$, avec $\\alpha=${b}$. Quel coefficient $\\beta$ faut-il choisir pour que G soit le milieu de $[AB]$ ?`,
    saisie: { type: "texte", placeholder: "valeur de β" },
    verifier: verifQ(q(b), "G est le milieu de $[AB]$ lorsque $t=\\dfrac12$ : résous $\\dfrac{\\beta}{\\alpha+\\beta}=\\dfrac12$."),
    indices: ["Écris $t=\\dfrac12$.", "Multiplie en croix : $2\\beta=\\alpha+\\beta$."],
    correction: `$\\dfrac{\\beta}{${b}+\\beta}=\\dfrac12$ donne $2\\beta=${b}+\\beta$, donc $\\beta=${b}$ : pour obtenir le milieu, les deux coefficients doivent être égaux.`,
    solution: String(b),
    fausse: String(b + 1),
  };
};

const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 29 + 17);
  const A = pt(entierEntre(r, -5, -3), entierEntre(r, -2, 2));
  const B = pt(entierEntre(r, 3, 5), entierEntre(r, -2, 2));
  const cible = choisir(r, [q(3, 2), q(2), q(-1)]);
  // Manipulation : trouver β (α = 1) tel que t = cible, c'est-à-dire β/(1+β) = cible.
  // t = β/(1+β) → β = t/(1−t) (t ≠ 1).
  const beta = cible.n === BigInt(3) ? q(-3) : cible.n === BigInt(2) ? q(-2) : q(-1, 2);
  const preset: P = { A, B, alpha: q(1), beta: q(1) };
  const tVise = cible;
  return {
    niveau: 4,
    enonce: `Application (manipulation). Avec $\\alpha=1$, règle le curseur de $\\beta$ pour que $t=\\dfrac{\\beta}{\\alpha+\\beta}=${texQ(tVise)}$, ce qui place G en dehors du segment $[AB]$.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["Pour $t>1$, G est après B ; pour $t<0$, G est avant A.", "Résous $\\dfrac{\\beta}{1+\\beta}=t$ : $\\beta=\\dfrac{t}{1-t}$."],
    correction: `$\\beta=\\dfrac{t}{1-t}=${texQ(beta)}$.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Règle $\\beta$ avec le curseur ou le champ numérique, puis appuie sur « Vérifier ».",
      verifier: (p) => {
        const t = parametreT(p.alpha, p.beta);
        return t !== null && t.n === tVise.n && t.d === tVise.d ? bravo(`$t=${texQ(tVise)}$.`) : rate("La valeur de $t$ n'est pas celle demandée. Résous $\\dfrac{\\beta}{1+\\beta}=t$ pour trouver $\\beta$.");
      },
      solutionP: { ...preset, beta },
      fausseP: { ...preset, beta: q(1) },
    },
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "deux-points",
  objectif: "Observe comment le barycentre G de deux points pondérés $(A,\\alpha)$ et $(B,\\beta)$ se déplace quand tu changes les points ou les coefficients, et vérifie la relation $\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec 0$.",
  defaut: DEF,
  exemples: [
    { libelle: "Coefficients 2 et 1", p: DEF },
    { libelle: "Coefficients égaux", p: { A: pt(-4, -1), B: pt(4, 3), alpha: q(1), beta: q(1) } },
    { libelle: "Un coefficient négatif", p: { A: pt(-2, 0), B: pt(2, 2), alpha: q(-1), beta: q(3) } },
    { libelle: "Somme nulle", p: { A: pt(-3, 1), B: pt(3, 1), alpha: q(2), beta: q(-2) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi4, defi3],
  decouvrir: {
    notion: "Le barycentre de deux points pondérés $(A,\\alpha)$ et $(B,\\beta)$ avec $\\alpha+\\beta\\neq 0$ est l'unique point G tel que $\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec 0$. Il appartient à la droite $(AB)$ et vérifie $\\overrightarrow{AG}=\\dfrac{\\beta}{\\alpha+\\beta}\\overrightarrow{AB}$.",
    situation: "Deux points A et B, un coefficient pour chacun. Tu peux les déplacer et changer les coefficients : G suit.",
    observer: [
      "G reste toujours sur la droite $(AB)$.",
      "Quand $\\alpha=\\beta$, G est le milieu de $[AB]$.",
      "Quand un coefficient augmente, G se rapproche de son point.",
      "Quand $\\alpha+\\beta=0$, G disparaît : il n'existe pas.",
    ],
    conclusion: "G est la « moyenne pondérée » de A et B : $\\overrightarrow{AG}=\\dfrac{\\beta}{\\alpha+\\beta}\\overrightarrow{AB}$, à condition que $\\alpha+\\beta\\neq 0$.",
  },
};

export default function E02(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}

