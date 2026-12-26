"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import {
  centreGravite,
  distanceApprochee,
  egalPt,
  fois,
  medianes,
  milieu,
  natureTriangle,
  pt,
  triangleNonDegenere,
  vec,
  verifierDeuxTiers,
  type NatureTriangle,
  type Pt,
} from "@/lib/barycentre29/moteur";
import { COUL29 } from "@/lib/barycentre29/registre";
import { texPt } from "@/lib/barycentre29/outils";
import { add, ascQ, q, texQ, texQp } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur, nb } from "@/lib/moivre12/outils";
import { ChampPoint } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29, Polygone29, Segment29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : les trois sommets déplaçables (le centre de gravité s'en déduit). */
interface P {
  A: Pt;
  B: Pt;
  C: Pt;
}

const DEF: P = { A: pt(-4, -1), B: pt(5, -2), C: pt(2, 6) };

/** Tout ce que l'expérience calcule, en rationnels exacts. */
export function analyserTriangle(p: P) {
  const [mA, mB, mC] = medianes(p.A, p.B, p.C);
  const I = mA.milieuOppose;
  const J = mB.milieuOppose;
  const K = mC.milieuOppose;
  const G = centreGravite(p.A, p.B, p.C);
  return { I, J, K, G, nature: natureTriangle(p.A, p.B, p.C), nonDegenere: triangleNonDegenere(p.A, p.B, p.C), deuxTiers: verifierDeuxTiers(p.A, p.B, p.C) };
}

export const LIBELLE_NATURE: Record<NatureTriangle, string> = {
  degenere: "aplati (A, B, C alignés)",
  equilateral: "équilatéral",
  "isocele-rectangle": "rectangle isocèle",
  rectangle: "rectangle",
  isocele: "isocèle (non rectangle)",
  "isocele-obtusangle": "isocèle avec un angle obtus",
  obtusangle: "obtusangle (un angle obtus)",
  acutangle: "quelconque à trois angles aigus",
};

function Vue({ p, setP, etape }: PropsVue<P>) {
  const { I, J, K, G } = analyserTriangle(p);
  const libre = etape === null;
  const e = etape ?? 99;
  return (
    <Plan29
      etiquette="Figure : le triangle ABC, les milieux des côtés, les trois médianes et le centre de gravité G"
      points={[
        { id: "A", p: p.A, couleur: COUL29.A, etiquette: "A", forme: "rond", deplacable: libre },
        { id: "B", p: p.B, couleur: COUL29.B, etiquette: "B", forme: "carre", deplacable: libre },
        { id: "C", p: p.C, couleur: COUL29.C, etiquette: "C", forme: "triangle", deplacable: libre },
        ...(libre || e >= 2
          ? [
              { id: "I", p: I, couleur: COUL29.A, etiquette: "I", forme: "losange" as const },
              { id: "J", p: J, couleur: COUL29.B, etiquette: "J", forme: "losange" as const },
              { id: "K", p: K, couleur: COUL29.C, etiquette: "K", forme: "losange" as const },
            ]
          : []),
        ...(libre || e >= 4 ? [{ id: "G", p: G, couleur: COUL29.G, etiquette: "G", forme: "etoile" as const, gros: true }] : []),
      ]}
      suivis={[p.A, p.B, p.C]}
      onDeplacer={(id, np) => setP(id === "A" ? { ...p, A: np } : id === "B" ? { ...p, B: np } : { ...p, C: np })}
      reinit={`${libre}`}
      dessous={(o) => (
        <>
          <Polygone29 o={o} sommets={[p.A, p.B, p.C]} couleur={COUL29.aux} remplissage={0.07} epaisseur={1.5} />
          {(libre || e >= 3) && (
            <>
              <Segment29 o={o} de={p.A} vers={I} couleur={COUL29.A} epaisseur={2} />
              <Segment29 o={o} de={p.B} vers={J} couleur={COUL29.B} epaisseur={2} pointille />
              <Segment29 o={o} de={p.C} vers={K} couleur={COUL29.C} epaisseur={2} />
            </>
          )}
          {(libre || e >= 5) && (
            <>
              <Fleche29 o={o} de={p.A} vers={I} couleur={COUL29.vecteur} epaisseur={1.5} pointille etiquette="AI" />
              <Fleche29 o={o} de={p.A} vers={G} couleur={COUL29.G} epaisseur={3} etiquette="AG" />
            </>
          )}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond), B (carré), C (triangle) : sommets" },
            { couleur: COUL29.aux, texte: "I, J, K (losanges) : milieux de [BC], [CA], [AB]" },
            { couleur: COUL29.G, texte: "G (étoile) : centre de gravité" },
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
        <ChampPoint nom="A" valeur={p.A} onChange={(A) => setP({ ...p, A })} />
        <ChampPoint nom="B" valeur={p.B} onChange={(B) => setP({ ...p, B })} />
        <ChampPoint nom="C" valeur={p.C} onChange={(C) => setP({ ...p, C })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">
        Déplace A, B et C à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape leurs coordonnées. Les boutons d&apos;exemples ci-dessus donnent un triangle quelconque, rectangle, isocèle, « environ équilatéral » (un triangle équilatéral exact n&apos;a pas toutes ses coordonnées rationnelles : ici C a pour ordonnée 6,9 au lieu de 4√3 ≈ 6,93), obtusangle ou aplati.
      </p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const { I, J, K, G, nature, nonDegenere, deuxTiers } = analyserTriangle(p);
  const AI = vec(p.A, I);
  const AG = vec(p.A, G);
  const dAI = distanceApprochee(p.A, I);
  const dAG = distanceApprochee(p.A, G);
  const nul = dAI === 0;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {!nonDegenere && (
        <Alerte>
          Les sommets sont alignés ou confondus : le triangle est aplati. Les trois médianes sont portées par une même droite (ou réduites à un point) et ne forment plus un vrai triangle ; G existe encore, c&apos;est la moyenne des trois sommets, mais la figure n&apos;est plus un triangle.
        </Alerte>
      )}
      <Resultats
        items={[
          { e: "Nature du triangle", noeud: <span className="text-sm">{LIBELLE_NATURE[nature]}</span> },
          { e: "Milieux des côtés", tex: `I${texPt(I)},\\ J${texPt(J)},\\ K${texPt(K)}` },
          { e: "Centre de gravité", tex: `G${texPt(G)}` },
          { e: "Vecteur AI", tex: `\\overrightarrow{AI}=${texPt(AI)}` },
          { e: "Vecteur AG", tex: `\\overrightarrow{AG}=${texPt(AG)}=\\dfrac23\\overrightarrow{AI}` },
          { e: "Vérification", noeud: <span className="text-sm">{deuxTiers ? "AG = 2/3 AI est vérifié pour les trois médianes." : "Écart détecté."}</span> },
          {
            e: "Rapport de longueurs",
            noeud: (
              <span className="text-sm">
                {nul ? "A est confondu avec I : la longueur AI est nulle, le rapport AG/AI n'est pas défini." : `AG ≈ ${nb(dAG, 2)}, AI ≈ ${nb(dAI, 2)}, donc AG/AI ≈ ${nb(dAG / dAI, 3)} (valeur exacte 2/3).`}
              </span>
            ),
          },
        ]}
      />
    </div>
  );
}

function etapes(p: P): Etape[] {
  const { I, J, K, G, nature, nonDegenere } = analyserTriangle(p);
  const AI = vec(p.A, I);
  const AG = vec(p.A, G);
  return [
    { que: "On part du triangle ABC.", pourquoi: "Les médianes se définissent dans un triangle : chacune joint un sommet au milieu du côté opposé.", obtient: nonDegenere ? `Un triangle ${LIBELLE_NATURE[nature]}.` : "Ici les sommets sont alignés ou confondus : le triangle est aplati, le résultat reste vrai mais la figure est dégénérée." },
    {
      que: "On place les milieux $I$, $J$, $K$ des côtés $[BC]$, $[CA]$, $[AB]$.",
      pourquoi: "Le milieu est le barycentre de deux points de même coefficient : $I=\\mathrm{bar}\\{(B,1),(C,1)\\}$.",
      obtient: `$I${texPt(I)}$, $J${texPt(J)}$, $K${texPt(K)}$.`,
      tex: ["I=\\mathrm{bar}\\{(B,1),(C,1)\\}", `I=${texPt(I)}`],
    },
    { que: "On trace les trois médianes $(AI)$, $(BJ)$, $(CK)$.", pourquoi: "Définition de la médiane : droite qui joint un sommet au milieu du côté opposé.", obtient: nonDegenere ? "Trois droites qui semblent se couper en un même point." : "Les trois médianes sont portées par la même droite (ou un point) : elles ne forment pas un vrai triangle." },
    {
      que: "On place le point G, barycentre de $(A,1)$, $(B,1)$, $(C,1)$.",
      pourquoi: "Par associativité, G est aussi sur chaque médiane : $G=\\mathrm{bar}\\{(A,1),(I,2)\\}$, et de même pour $(BJ)$ et $(CK)$ ; les trois médianes sont donc concourantes en G.",
      obtient: `$G${texPt(G)}$ avec $x_G=\\dfrac{x_A+x_B+x_C}{3}$ et $y_G=\\dfrac{y_A+y_B+y_C}{3}$.`,
      tex: [`G\\left(\\dfrac{x_A+x_B+x_C}{3}\\,;\\,\\dfrac{y_A+y_B+y_C}{3}\\right)=${texPt(G)}`],
    },
    {
      que: "On compare les vecteurs $\\overrightarrow{AG}$ et $\\overrightarrow{AI}$.",
      pourquoi: "Comme $G=\\mathrm{bar}\\{(A,1),(I,2)\\}$, on a $\\overrightarrow{AG}=\\dfrac{2}{1+2}\\overrightarrow{AI}$.",
      obtient: `$\\overrightarrow{AG}=${texPt(AG)}$ et $\\dfrac23\\overrightarrow{AI}=${texPt(fois(q(2, 3), AI))}$ : ils sont égaux.`,
      tex: ["\\overrightarrow{AG}=\\dfrac23\\overrightarrow{AI}", `\\overrightarrow{AG}=${texPt(AG)}`],
    },
    { que: "On conclut.", pourquoi: "Même raisonnement avec les deux autres médianes.", obtient: "G est aux deux tiers de chaque médiane à partir du sommet : $\\overrightarrow{AG}=\\dfrac23\\overrightarrow{AI}$, $\\overrightarrow{BG}=\\dfrac23\\overrightarrow{BJ}$, $\\overrightarrow{CG}=\\dfrac23\\overrightarrow{CK}$.", tex: ["\\overrightarrow{BG}=\\dfrac23\\overrightarrow{BJ}", "\\overrightarrow{CG}=\\dfrac23\\overrightarrow{CK}"] },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Où se coupent les médianes ?",
    situation: "Le triangle isocèle $A(-4\\,;-2)$, $B(4\\,;-2)$, $C(0\\,;7)$ avec ses trois médianes.",
    preset: { A: pt(-4, -2), B: pt(4, -2), C: pt(0, 7) },
    manipulation: "Déplace le sommet C : les trois médianes passent-elles toujours par le même point ?",
    observation: "Combien de points communs ont les trois médianes ? Ce point change-t-il quand tu déplaces C ?",
    prediction: {
      enonce: "Quelles sont les coordonnées du centre de gravité G de ce triangle ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(0, 1), "G est l'isobarycentre : fais la moyenne des trois abscisses, puis des trois ordonnées."),
      solution: "(0 ; 1)",
      fausse: "(0 ; 3)",
    },
    explication: "G est le barycentre de $(A,1)$, $(B,1)$, $(C,1)$ : $x_G=\\dfrac{-4+4+0}{3}=0$ et $y_G=\\dfrac{-2-2+7}{3}=1$. Il appartient aux trois médianes, qui sont concourantes.",
    conclusion: "Les trois médianes d'un triangle sont concourantes en G, isobarycentre de A, B, C.",
  },
  {
    titre: "Aux deux tiers de la médiane",
    situation: "Le triangle $A(-3\\,;-3)$, $B(6\\,;0)$, $C(0\\,;6)$ : I est le milieu de $[BC]$.",
    preset: { A: pt(-3, -3), B: pt(6, 0), C: pt(0, 6) },
    manipulation: "Compare les flèches $\\overrightarrow{AI}$ et $\\overrightarrow{AG}$ (mode Explorer, puis déplace un sommet).",
    observation: "G est-il plus proche de A ou de I ? Combien de fois la flèche AG est-elle contenue dans AI ?",
    prediction: {
      enonce: "Si $\\overrightarrow{AG}=k\\,\\overrightarrow{AI}$, quelle est la valeur de $k$ ?",
      saisie: { type: "texte", placeholder: "fraction ou décimal" },
      verifier: verifQ(q(2, 3), "Écris G comme barycentre de $(A,1)$ et $(I,2)$, puis utilise $\\overrightarrow{AG}=\\dfrac{\\beta}{\\alpha+\\beta}\\overrightarrow{AI}$."),
      solution: "2/3",
      fausse: "1/2",
    },
    explication: "$G=\\mathrm{bar}\\{(A,1),(I,2)\\}$ car $I=\\mathrm{bar}\\{(B,1),(C,1)\\}$ (associativité). Donc $\\overrightarrow{AG}=\\dfrac{2}{1+2}\\overrightarrow{AI}=\\dfrac23\\overrightarrow{AI}$. Ici $\\overrightarrow{AG}=(4\\,;4)$ et $\\overrightarrow{AI}=(6\\,;6)$.",
    conclusion: "Le centre de gravité est aux deux tiers de chaque médiane en partant du sommet : $\\overrightarrow{AG}=\\dfrac23\\overrightarrow{AI}$.",
  },
  {
    titre: "Un triangle aplati",
    situation: "Les points $A(-4\\,;-2)$, $B(0\\,;0)$ et $C(4\\,;2)$ sont alignés.",
    preset: { A: pt(-4, -2), B: pt(0, 0), C: pt(4, 2) },
    manipulation: "Observe les trois médianes, puis écarte B de la droite $(AC)$ avec les flèches du clavier.",
    observation: "Les trois médianes forment-elles encore des droites différentes ? Que devient la figure quand B quitte la droite ?",
    prediction: {
      enonce: "Pour ces trois points alignés, combien de droites distinctes forment les trois médianes ?",
      saisie: {
        type: "choix",
        options: [
          { id: "une", libelle: "Une seule droite" },
          { id: "deux", libelle: "Deux droites" },
          { id: "trois", libelle: "Trois droites concourantes en G" },
        ],
      },
      verifier: verifChoix("une", {
        une: "Les milieux I, J, K sont sur la droite qui porte A, B, C : chaque médiane est cette droite.",
        deux: "Chaque médiane joint un sommet à un point de la droite des sommets : elles sont toutes confondues.",
        trois: "Les trois médianes ne peuvent pas être distinctes : elles sont toutes portées par la droite qui contient A, B, C.",
      }),
      solution: "une",
      fausse: "trois",
    },
    explication: "Quand A, B, C sont alignés, les milieux I, J, K appartiennent à la même droite : les trois médianes sont confondues. G, moyenne des trois points, est toujours sur cette droite et la relation $\\overrightarrow{AG}=\\dfrac23\\overrightarrow{AI}$ reste vraie.",
    conclusion: "Pour un vrai triangle, les trois médianes sont trois droites distinctes concourantes en G ; si les sommets sont alignés, elles se confondent.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const tp = (A: Pt) => `(${texQ(A.x)}\\,;\\,${texQ(A.y)})`;

function triangle(r: () => number): [Pt, Pt, Pt] {
  for (;;) {
    const A = pt(entierEntre(r, -6, -1), entierEntre(r, -5, 2));
    const B = pt(entierEntre(r, 1, 7), entierEntre(r, -5, 2));
    const C = pt(entierEntre(r, -3, 4), entierEntre(r, 3, 8));
    if (triangleNonDegenere(A, B, C)) return [A, B, C];
  }
}

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 31 + 1);
  const [A, B, C] = triangle(r);
  const I = milieu(B, C);
  return {
    niveau: 1,
    enonce: `Découverte. Soit $A${tp(A)}$, $B${tp(B)}$ et $C${tp(C)}$. Donne les coordonnées du milieu I de $[BC]$, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(I, "Le milieu a pour coordonnées la moyenne des coordonnées de B et de C."),
    indices: ["Additionne les abscisses de B et de C, puis divise par $2$.", "Fais de même avec les ordonnées."],
    correction: `$x_I=\\dfrac{${texQ(B.x)}+${texQp(C.x)}}{2}=${texQ(I.x)}$ et $y_I=\\dfrac{${texQ(B.y)}+${texQp(C.y)}}{2}=${texQ(I.y)}$.`,
    solution: ascPt(I),
    fausse: ascPt({ x: add(I.x, q(1)), y: I.y }),
  };
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 57 + 5);
  const [A, B, C] = triangle(r);
  const G = centreGravite(A, B, C);
  return {
    niveau: 3,
    enonce: `Application. Soit $A${tp(A)}$, $B${tp(B)}$ et $C${tp(C)}$. Donne les coordonnées du centre de gravité G du triangle ABC, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(G, "G est l'isobarycentre : $x_G=\\dfrac{x_A+x_B+x_C}{3}$ et $y_G=\\dfrac{y_A+y_B+y_C}{3}$."),
    indices: ["La somme des trois coefficients (tous égaux à $1$) est $3$.", "Additionne les trois abscisses puis divise par $3$ ; même chose pour les ordonnées."],
    correction: `$x_G=\\dfrac{x_A+x_B+x_C}{3}=${texQ(G.x)}$ et $y_G=\\dfrac{y_A+y_B+y_C}{3}=${texQ(G.y)}$.`,
    solution: ascPt(G),
    fausse: ascPt({ x: G.x, y: add(G.y, q(1)) }),
  };
};

/** Tirage commun aux défis « retrouver un sommet » : A, B et un centre de gravité G entiers, C = 3G − A − B non aligné avec A et B. */
function tirageSommet(r: () => number): { A: Pt; B: Pt; C: Pt; G: Pt } {
  for (;;) {
    const A = pt(entierEntre(r, -6, -1), entierEntre(r, -4, 2));
    const B = pt(entierEntre(r, 1, 7), entierEntre(r, -4, 2));
    const G = pt(entierEntre(r, -1, 3), entierEntre(r, 1, 3));
    const C = pt(3 * (Number(G.x.n)) - Number(A.x.n) - Number(B.x.n), 3 * Number(G.y.n) - Number(A.y.n) - Number(B.y.n));
    if (triangleNonDegenere(A, B, C)) return { A, B, C, G };
  }
}

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 83 + 9);
  const { A, B, C, G } = tirageSommet(r);
  const depart: P = { A, B, C: pt(Number(C.x.n) + 2, Number(C.y.n) + 1) };
  return {
    niveau: 4,
    enonce: `Application (manipulation). Place le sommet C pour que le centre de gravité du triangle ABC soit le point $G${tp(G)}$ (A et B ne bougent pas).`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["On a $3\\,x_G=x_A+x_B+x_C$ et $3\\,y_G=y_A+y_B+y_C$.", "Isole les coordonnées de C."],
    correction: `$x_C=3x_G-x_A-x_B=${texQ(C.x)}$ et $y_C=3y_G-y_A-y_B=${texQ(C.y)}$ : C est le point $${tp(C)}$.`,
    solution: "",
    fausse: "",
    manip: {
      preset: depart,
      consigne: "Déplace C (souris, doigt, flèches ou champs numériques), sans bouger A ni B, puis appuie sur « Vérifier ».",
      verifier: (m) => {
        if (!egalPt(m.A, A) || !egalPt(m.B, B)) return rate("A et B ont bougé : remets-les en place et ne déplace que C.");
        const g = centreGravite(m.A, m.B, m.C);
        if (!triangleNonDegenere(m.A, m.B, m.C)) return rate("Les trois sommets sont alignés : ce n'est pas un vrai triangle.");
        return egalPt(g, G) ? bravo("Le centre de gravité est bien au point demandé.") : rate("Le centre de gravité n'est pas encore au bon endroit. Calcule d'abord les coordonnées de C à partir de $3\\,x_G=x_A+x_B+x_C$.");
      },
      solutionP: { A, B, C },
      fausseP: depart,
    },
  };
};

const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 29 + 17);
  const { A, B, C, G } = tirageSommet(r);
  return {
    niveau: 5,
    enonce: `Raisonnement. Le centre de gravité du triangle ABC est $G${tp(G)}$, avec $A${tp(A)}$ et $B${tp(B)}$. Donne les coordonnées du sommet C, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(C, "Écris $x_G=\\dfrac{x_A+x_B+x_C}{3}$ et résous cette équation d'inconnue $x_C$ ; fais de même pour les ordonnées."),
    indices: ["Multiplie la relation $x_G=\\dfrac{x_A+x_B+x_C}{3}$ par $3$.", "Soustrais $x_A$ et $x_B$ ; recommence avec les ordonnées."],
    correction: `$x_C=3x_G-x_A-x_B=${texQ(C.x)}$ et $y_C=3y_G-y_A-y_B=${texQ(C.y)}$, soit $C${tp(C)}$.`,
    solution: ascPt(C),
    fausse: ascPt({ x: add(C.x, q(1)), y: C.y }),
  };
};

/** Défi supplémentaire de niveau 4 : à partir de A et du milieu I, retrouver G (AG = 2/3 AI). */
const defi5: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 41 + 3);
  const [A, B, C] = triangle(r);
  const I = milieu(B, C);
  const G = centreGravite(A, B, C);
  const k = ascQ(q(2, 3));
  return {
    niveau: 4,
    enonce: `Application. Dans un triangle ABC, $A${tp(A)}$ et le milieu de $[BC]$ est $I${tp(I)}$. Donne les coordonnées du centre de gravité G, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(G, "Utilise $\\overrightarrow{AG}=\\dfrac23\\overrightarrow{AI}$ : calcule les coordonnées de $\\overrightarrow{AI}$, multiplie-les par $\\dfrac23$ et ajoute-les à celles de A."),
    indices: ["G est aux deux tiers de la médiane $[AI]$ à partir de A.", `Calcule $\\overrightarrow{AI}$, multiplie par $\\dfrac23$ (soit ${k}), puis ajoute à A.`],
    correction: `$\\overrightarrow{AI}=${texPt(vec(A, I))}$ donc $\\overrightarrow{AG}=\\dfrac23\\overrightarrow{AI}=${texPt(fois(q(2, 3), vec(A, I)))}$ et $G${tp(G)}$.`,
    solution: ascPt(G),
    fausse: ascPt(I),
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "centre-gravite",
  objectif: "Construis pas à pas les milieux des côtés, les trois médianes et leur point de concours G, puis vérifie que $\\overrightarrow{AG}=\\dfrac23\\overrightarrow{AI}$ pour toutes sortes de triangles.",
  defaut: DEF,
  exemples: [
    { libelle: "Triangle quelconque", p: DEF },
    { libelle: "Rectangle", p: { A: pt(-4, -2), B: pt(4, -2), C: pt(-4, 4) } },
    { libelle: "Isocèle", p: { A: pt(-4, -2), B: pt(4, -2), C: pt(0, 5) } },
    { libelle: "Environ équilatéral", p: { A: pt(-4, 0), B: pt(4, 0), C: pt(0, q(69, 10)) } },
    { libelle: "Obtusangle", p: { A: pt(-5, -2), B: pt(5, -2), C: pt(7, 3) } },
    { libelle: "Aplati (cas limite)", p: { A: pt(-4, -2), B: pt(0, 0), C: pt(4, 2) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi5, defi4],
  decouvrir: {
    notion: "Dans un triangle ABC, le centre de gravité G est l'isobarycentre de A, B, C, c'est-à-dire $G=\\mathrm{bar}\\{(A,1),(B,1),(C,1)\\}$. Il est le point de concours des trois médianes et vérifie $\\overrightarrow{AG}=\\dfrac23\\overrightarrow{AI}$, où I est le milieu de $[BC]$ (et de même pour les deux autres médianes).",
    situation: "Un triangle ABC dont tu peux déplacer les sommets. Les milieux, les médianes et G se recalculent à chaque déplacement.",
    observer: [
      "Quel que soit le triangle, les trois médianes passent par un même point G.",
      "G est toujours à l'intérieur du triangle.",
      "Sur chaque médiane, G est aux deux tiers à partir du sommet : $\\overrightarrow{AG}=\\dfrac23\\overrightarrow{AI}$.",
      "Si les trois sommets sont alignés, les médianes se confondent : ce n'est plus un vrai triangle.",
    ],
    conclusion: "Le centre de gravité est le barycentre de $(A,1)$, $(B,1)$, $(C,1)$ ; il est aux deux tiers de chaque médiane en partant du sommet.",
  },
};

export default function E06(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
