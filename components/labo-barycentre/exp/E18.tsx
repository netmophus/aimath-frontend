"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { alignes, det, egalPt, milieu, pt, varignon, vec, type Pt } from "@/lib/barycentre29/moteur";
import { COUL29 } from "@/lib/barycentre29/registre";
import { texPt } from "@/lib/barycentre29/outils";
import { add, mul, q, signe, texQ, texQp } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Polygone29, Segment29 } from "../commun/Fleches29";
import Plan29, { type PointPlan29 } from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : les quatre sommets déplaçables du quadrilatère ABCD. */
interface P {
  A: Pt;
  B: Pt;
  C: Pt;
  D: Pt;
}

const DEF: P = { A: pt(-5, -2), B: pt(4, -3), C: pt(5, 4), D: pt(-3, 3) };

/** Les segments [AB] et [CD] (ou [BC] et [DA]) se coupent-ils en un point intérieur aux deux ? Test exact par les déterminants. */
function secoupent(A: Pt, B: Pt, C: Pt, D: Pt): boolean {
  const s1 = signe(det(vec(A, B), vec(A, C))) * signe(det(vec(A, B), vec(A, D)));
  const s2 = signe(det(vec(C, D), vec(C, A))) * signe(det(vec(C, D), vec(C, B)));
  return s1 < 0 && s2 < 0;
}

/** Quadrilatère croisé : deux côtés opposés se coupent en dehors des sommets. */
export const estCroise = (p: P): boolean => secoupent(p.A, p.B, p.C, p.D) || secoupent(p.B, p.C, p.D, p.A);

/** Tout ce que l'expérience calcule, en rationnels exacts. */
export function analyserQuadrilatere(p: P) {
  const v = varignon(p.A, p.B, p.C, p.D);
  const [P1, Q1, R1, S1] = v.cotes;
  const [U, V] = v.diagonales;
  return {
    v,
    P: P1,
    Q: Q1,
    R: R1,
    S: S1,
    U,
    V,
    G: v.isobarycentre,
    croise: estCroise(p),
    aplati: alignes(p.A, p.B, p.C) && alignes(p.A, p.B, p.D) && alignes(p.A, p.C, p.D),
    /** [UV] est réduit à un point (U = V) : ABCD est un parallélogramme (éventuellement aplati). */
    diagonalesMemeMilieu: egalPt(U, V),
  };
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const { P: Pm, Q: Qm, R, S, U, V, G } = analyserQuadrilatere(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const points: PointPlan29[] = [
    { id: "A", p: p.A, couleur: COUL29.A, etiquette: "A", forme: "rond", deplacable: libre },
    { id: "B", p: p.B, couleur: COUL29.B, etiquette: "B", forme: "carre", deplacable: libre },
    { id: "C", p: p.C, couleur: COUL29.C, etiquette: "C", forme: "triangle", deplacable: libre },
    { id: "D", p: p.D, couleur: COUL29.D, etiquette: "D", forme: "croix", deplacable: libre },
  ];
  if (libre || e >= 2) {
    points.push(
      { id: "P", p: Pm, couleur: COUL29.aux, etiquette: "P", forme: "losange" },
      { id: "Q", p: Qm, couleur: COUL29.aux, etiquette: "Q", forme: "losange" },
      { id: "R", p: R, couleur: COUL29.aux, etiquette: "R", forme: "losange" },
      { id: "S", p: S, couleur: COUL29.aux, etiquette: "S", forme: "losange" },
    );
  }
  if (libre || e >= 3) {
    points.push({ id: "U", p: U, couleur: COUL29.E, etiquette: "U", forme: "triangle" }, { id: "V", p: V, couleur: COUL29.F, etiquette: "V", forme: "carre" });
  }
  if (libre || e >= 5) points.push({ id: "G", p: G, couleur: COUL29.G, etiquette: "G", forme: "etoile", gros: true });
  return (
    <Plan29
      etiquette="Figure : le quadrilatère ABCD, les milieux P, Q, R, S des côtés, les milieux U, V des diagonales et le point G"
      points={points}
      suivis={[p.A, p.B, p.C, p.D]}
      onDeplacer={(id, np) => setP({ ...p, [id]: np } as P)}
      reinit={`${libre}`}
      dessous={(o) => (
        <>
          <Polygone29 o={o} sommets={[p.A, p.B, p.C, p.D]} couleur={COUL29.aux} remplissage={0.07} epaisseur={1.5} />
          {(libre || e >= 3) && (
            <>
              <Segment29 o={o} de={p.A} vers={p.C} couleur={COUL29.E} epaisseur={1.5} pointille />
              <Segment29 o={o} de={p.B} vers={p.D} couleur={COUL29.F} epaisseur={1.5} pointille />
            </>
          )}
          {(libre || e >= 4) && (
            <>
              <Segment29 o={o} de={Pm} vers={R} couleur={COUL29.A} epaisseur={2.5} />
              <Segment29 o={o} de={Qm} vers={S} couleur={COUL29.B} epaisseur={2.5} />
              <Segment29 o={o} de={U} vers={V} couleur={COUL29.G} epaisseur={3} pointille />
            </>
          )}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond), B (carré), C (triangle), D (croix) : sommets" },
            { couleur: COUL29.aux, texte: "P, Q, R, S (losanges) : milieux de [AB], [BC], [CD], [DA]" },
            { couleur: COUL29.E, texte: "U (triangle) et V (carré) : milieux des diagonales [AC] et [BD]" },
            { couleur: COUL29.G, texte: "G (étoile) : milieu commun de [PR], [QS], [UV]" },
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
        <ChampPoint nom="D" valeur={p.D} onChange={(D) => setP({ ...p, D })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace les quatre sommets à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape leurs coordonnées. Essaie un parallélogramme, un quadrilatère croisé, deux sommets confondus : le résultat reste vrai.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const { v, P: Pm, Q: Qm, R, S, U, V, G, croise, aplati, diagonalesMemeMilieu } = analyserQuadrilatere(p);
  const m1 = milieu(Pm, R);
  const m2 = milieu(Qm, S);
  const m3 = milieu(U, V);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {v.sommetsConfondus && <Alerte>Deux sommets (ou plus) sont confondus. La propriété reste vraie : G est toujours l&apos;isobarycentre des quatre sommets comptés avec leur répétition, mais certains segments peuvent se réduire à un point.</Alerte>}
      {croise && <Alerte>Le quadrilatère est croisé : deux côtés opposés se coupent. La propriété reste vraie, car elle ne dépend que des positions des quatre sommets, pas de la forme du contour.</Alerte>}
      {aplati && <Alerte>Les quatre sommets sont alignés : la figure est aplatie, mais le milieu commun existe toujours.</Alerte>}
      <Resultats
        items={[
          { e: "Milieux des côtés", tex: `P${texPt(Pm)},\\ Q${texPt(Qm)}` },
          { e: "Milieux des côtés (suite)", tex: `R${texPt(R)},\\ S${texPt(S)}` },
          { e: "Milieux des diagonales", tex: `U${texPt(U)},\\ V${texPt(V)}` },
          { e: "Milieu de [PR]", tex: `${texPt(m1)}` },
          { e: "Milieu de [QS]", tex: `${texPt(m2)}` },
          { e: "Milieu de [UV]", tex: `${texPt(m3)}` },
          { e: "Isobarycentre des quatre sommets", tex: `G=\\mathrm{bar}\\{(A,1),(B,1),(C,1),(D,1)\\}=${texPt(G)}` },
          {
            e: "Conclusion",
            noeud: <span className="text-sm">{v.milieuxCommuns ? "Les trois segments [PR], [QS], [UV] ont le même milieu, qui est G." : "Écart détecté."}</span>,
          },
          {
            e: "Diagonales",
            noeud: <span className="text-sm">{diagonalesMemeMilieu ? "U et V sont confondus : les diagonales ont le même milieu (parallélogramme, éventuellement aplati)." : "U et V sont distincts : G est le milieu de [UV]."}</span>,
          },
        ]}
      />
    </div>
  );
}

function etapes(p: P): Etape[] {
  const { P: Pm, Q: Qm, R, S, U, V, G, croise, v } = analyserQuadrilatere(p);
  return [
    {
      que: "On part du quadrilatère ABCD.",
      pourquoi: "Les quatre sommets sont les seuls points donnés ; tout le reste se construit à partir d'eux.",
      obtient: croise ? "Un quadrilatère croisé : la propriété reste vraie." : v.sommetsConfondus ? "Deux sommets confondus : la propriété reste vraie." : "Un quadrilatère ABCD.",
    },
    {
      que: "On place les milieux $P$, $Q$, $R$, $S$ des côtés $[AB]$, $[BC]$, $[CD]$, $[DA]$.",
      pourquoi: "Un milieu est le barycentre de deux points de même coefficient : $P=\\mathrm{bar}\\{(A,1),(B,1)\\}$.",
      obtient: `$P${texPt(Pm)}$, $Q${texPt(Qm)}$, $R${texPt(R)}$, $S${texPt(S)}$.`,
      tex: ["P=\\mathrm{bar}\\{(A,1),(B,1)\\}", "R=\\mathrm{bar}\\{(C,1),(D,1)\\}"],
    },
    {
      que: "On place les milieux $U$ de $[AC]$ et $V$ de $[BD]$ (les deux diagonales).",
      pourquoi: "Même définition : $U=\\mathrm{bar}\\{(A,1),(C,1)\\}$ et $V=\\mathrm{bar}\\{(B,1),(D,1)\\}$.",
      obtient: `$U${texPt(U)}$ et $V${texPt(V)}$.`,
      tex: ["U=\\mathrm{bar}\\{(A,1),(C,1)\\}", "V=\\mathrm{bar}\\{(B,1),(D,1)\\}"],
    },
    {
      que: "On trace les segments $[PR]$ et $[QS]$ (milieux des côtés opposés) et le segment $[UV]$ (milieux des diagonales).",
      pourquoi: "On veut savoir où ces trois segments se coupent, et si leurs milieux coïncident.",
      obtient: "Trois segments qui semblent avoir le même milieu.",
    },
    {
      que: "On calcule le milieu de chacun des trois segments.",
      pourquoi: "Milieu de $[PR]$ : $x=\\dfrac{x_P+x_R}{2}$, et de même pour les ordonnées.",
      obtient: `Les trois milieux sont le même point $G${texPt(G)}$.`,
      tex: [`G=${texPt(G)}`],
    },
    {
      que: "On explique ce résultat avec l'isobarycentre $G=\\mathrm{bar}\\{(A,1),(B,1),(C,1),(D,1)\\}$.",
      pourquoi: "Associativité : $P=\\mathrm{bar}\\{(A,1),(B,1)\\}$ et $R=\\mathrm{bar}\\{(C,1),(D,1)\\}$ donnent $G=\\mathrm{bar}\\{(P,2),(R,2)\\}$, donc G est le milieu de $[PR]$.",
      obtient: "Le même raisonnement donne $G=\\mathrm{bar}\\{(Q,2),(S,2)\\}$ et $G=\\mathrm{bar}\\{(U,2),(V,2)\\}$.",
      tex: ["G=\\mathrm{bar}\\{(P,2),(R,2)\\}", "G=\\mathrm{bar}\\{(Q,2),(S,2)\\}", "G=\\mathrm{bar}\\{(U,2),(V,2)\\}"],
    },
    {
      que: "On conclut.",
      pourquoi: "Les trois regroupements d'un même isobarycentre G mènent au même point : on n'a utilisé ni la forme du quadrilatère, ni le fait qu'il soit convexe.",
      obtient: "Les segments $[PR]$, $[QS]$ et $[UV]$ ont le même milieu G, y compris si ABCD est croisé ou a des sommets confondus.",
    },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Un milieu commun",
    situation: "Le quadrilatère $A(-4\\,;-2)$, $B(4\\,;-3)$, $C(5\\,;4)$, $D(-3\\,;3)$.",
    preset: { A: pt(-4, -2), B: pt(4, -3), C: pt(5, 4), D: pt(-3, 3) },
    manipulation: "Observe les trois segments $[PR]$, $[QS]$, $[UV]$, puis déplace un sommet : leur point commun bouge-t-il ?",
    observation: "Les trois segments se coupent-ils en leur milieu ? Que devient leur point commun quand tu déplaces D ?",
    prediction: {
      enonce: "Quelles sont les coordonnées de G, isobarycentre de A, B, C, D ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(q(1, 2), q(1, 2)), "Fais la moyenne des quatre abscisses, puis des quatre ordonnées."),
      solution: "(1/2 ; 1/2)",
      fausse: "(0 ; 0)",
    },
    explication: "$x_G=\\dfrac{-4+4+5-3}{4}=\\dfrac12$ et $y_G=\\dfrac{-2-3+4+3}{4}=\\dfrac12$. En regroupant $A,B$ puis $C,D$, on obtient $G=\\mathrm{bar}\\{(P,2),(R,2)\\}$ : G est le milieu de $[PR]$.",
    conclusion: "Les segments $[PR]$, $[QS]$ et $[UV]$ ont le même milieu, l'isobarycentre des quatre sommets.",
  },
  {
    titre: "Le parallélogramme",
    situation: "Le parallélogramme $A(-4\\,;-2)$, $B(2\\,;-2)$, $C(4\\,;3)$, $D(-2\\,;3)$.",
    preset: { A: pt(-4, -2), B: pt(2, -2), C: pt(4, 3), D: pt(-2, 3) },
    manipulation: "Lis les coordonnées de U et de V, puis déplace D d'une unité vers la droite avec les flèches du clavier.",
    observation: "Que remarque-t-on sur U et V dans le parallélogramme ? Et quand D quitte sa place ?",
    prediction: {
      enonce: "Dans ce parallélogramme, que peut-on dire des points U et V (milieux des diagonales) ?",
      saisie: { type: "choix", options: [{ id: "confondus", libelle: "Ils sont confondus" }, { id: "distincts", libelle: "Ils sont distincts" }] },
      verifier: verifChoix("confondus", { confondus: "Les diagonales d'un parallélogramme ont le même milieu.", distincts: "Dans un parallélogramme, les diagonales se coupent en leur milieu : U et V sont confondus." }),
      solution: "confondus",
      fausse: "distincts",
    },
    explication: "Ici $U=V=(0\\,;\\,\\dfrac12)$, donc le segment $[UV]$ se réduit à un point, qui est G. Quand D bouge, le quadrilatère n'est plus un parallélogramme : U et V se séparent, et G reste le milieu de $[UV]$.",
    conclusion: "G est le milieu de $[UV]$ ; il est confondu avec U et V exactement lorsque les diagonales ont le même milieu.",
  },
  {
    titre: "Un quadrilatère croisé",
    situation: "Les sommets $A(-4\\,;-2)$, $B(4\\,;3)$, $C(5\\,;-3)$, $D(-3\\,;4)$ forment un quadrilatère dont les côtés $[AB]$ et $[CD]$ se croisent.",
    preset: { A: pt(-4, -2), B: pt(4, 3), C: pt(5, -3), D: pt(-3, 4) },
    manipulation: "Vérifie le message sous la figure, puis regarde si $[PR]$, $[QS]$ et $[UV]$ ont encore le même milieu.",
    observation: "Le quadrilatère est croisé : les trois segments ont-ils toujours un milieu commun ?",
    prediction: {
      enonce: "Pour ce quadrilatère croisé, les segments $[PR]$, $[QS]$, $[UV]$ ont-ils encore le même milieu ?",
      saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui, le même milieu" }, { id: "non", libelle: "Non, plus de milieu commun" }] },
      verifier: verifChoix("oui", { oui: "Le calcul avec l'isobarycentre ne dépend pas de la forme du quadrilatère.", non: "L'isobarycentre G existe toujours : il reste le milieu des trois segments." }),
      solution: "oui",
      fausse: "non",
    },
    explication: "La démonstration n'utilise que les regroupements de $(A,1),(B,1),(C,1),(D,1)$ : elle ne suppose ni que le quadrilatère est convexe, ni qu'il n'est pas croisé.",
    conclusion: "La propriété vaut pour quatre points quelconques, même si le contour se croise ou si des sommets sont confondus.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const tp = (A: Pt) => `(${texQ(A.x)}\\,;\\,${texQ(A.y)})`;

function tirage(r: () => number): P {
  return {
    A: pt(entierEntre(r, -6, -1), entierEntre(r, -4, 1)),
    B: pt(entierEntre(r, 1, 6), entierEntre(r, -4, 1)),
    C: pt(entierEntre(r, 1, 6), entierEntre(r, 2, 6)),
    D: pt(entierEntre(r, -6, -1), entierEntre(r, 2, 6)),
  };
}

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 31 + 1);
  const { A, C } = tirage(r);
  const U = milieu(A, C);
  return {
    niveau: 1,
    enonce: `Découverte. Soit $A${tp(A)}$ et $C${tp(C)}$. Donne les coordonnées du milieu U de la diagonale $[AC]$, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(U, "Le milieu a pour coordonnées la moyenne des coordonnées de A et de C."),
    indices: ["Additionne les abscisses de A et de C, puis divise par $2$.", "Fais de même avec les ordonnées."],
    correction: `$x_U=\\dfrac{${texQ(A.x)}+${texQp(C.x)}}{2}=${texQ(U.x)}$ et $y_U=\\dfrac{${texQ(A.y)}+${texQp(C.y)}}{2}=${texQ(U.y)}$.`,
    solution: ascPt(U),
    fausse: ascPt({ x: add(U.x, q(1)), y: U.y }),
  };
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 57 + 5);
  const p = tirage(r);
  const G = varignon(p.A, p.B, p.C, p.D).centre;
  return {
    niveau: 3,
    enonce: `Application. Soit $A${tp(p.A)}$, $B${tp(p.B)}$, $C${tp(p.C)}$, $D${tp(p.D)}$. Donne les coordonnées du milieu commun G des segments joignant les milieux des côtés opposés, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(G, "G est l'isobarycentre des quatre sommets : $x_G=\\dfrac{x_A+x_B+x_C+x_D}{4}$, et de même pour $y_G$."),
    indices: ["Le milieu commun est l'isobarycentre de A, B, C, D : la somme des coefficients vaut $4$.", "Additionne les quatre abscisses puis divise par $4$ ; recommence avec les ordonnées."],
    correction: `$x_G=\\dfrac{x_A+x_B+x_C+x_D}{4}=${texQ(G.x)}$ et $y_G=\\dfrac{y_A+y_B+y_C+y_D}{4}=${texQ(G.y)}$.`,
    solution: ascPt(G),
    fausse: ascPt({ x: G.x, y: add(G.y, q(1)) }),
  };
};

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 83 + 9);
  const { A, B, C } = tirage(r);
  // Parallélogramme ABCD : D = A + C − B (les diagonales ont le même milieu).
  const Dbon = pt(add(A.x, add(C.x, mul(q(-1), B.x))), add(A.y, add(C.y, mul(q(-1), B.y))));
  const depart: P = { A, B, C, D: pt(Dbon.x, add(Dbon.y, q(2))) };
  return {
    niveau: 4,
    enonce: `Application (manipulation). Les points $A${tp(A)}$, $B${tp(B)}$ et $C${tp(C)}$ sont fixés. Place le sommet D pour que les milieux U et V des diagonales soient confondus (ABCD est alors un parallélogramme).`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["U = V signifie que $A+C=B+D$ (coordonnée par coordonnée).", "Isole D : $x_D=x_A+x_C-x_B$ et $y_D=y_A+y_C-y_B$."],
    correction: `$x_D=x_A+x_C-x_B=${texQ(Dbon.x)}$ et $y_D=y_A+y_C-y_B=${texQ(Dbon.y)}$ : D est le point $${tp(Dbon)}$.`,
    solution: "",
    fausse: "",
    manip: {
      preset: depart,
      consigne: "Déplace D (souris, doigt, flèches ou champs numériques), sans bouger A, B ni C, puis appuie sur « Vérifier ».",
      verifier: (m) => {
        if (!egalPt(m.A, A) || !egalPt(m.B, B) || !egalPt(m.C, C)) return rate("Un des points A, B, C a bougé : remets-le en place et ne déplace que D.");
        const v = varignon(m.A, m.B, m.C, m.D);
        return egalPt(v.diagonales[0], v.diagonales[1]) ? bravo("U et V sont confondus : les diagonales ont le même milieu.") : rate("U et V sont encore distincts. Calcule D à partir de $A+C=B+D$.");
      },
      solutionP: { A, B, C, D: Dbon },
      fausseP: depart,
    },
  };
};

const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 29 + 17);
  const { A, B, C, D } = tirage(r);
  const G = varignon(A, B, C, D).isobarycentre;
  return {
    niveau: 5,
    enonce: `Raisonnement. Les segments joignant les milieux des côtés opposés d'un quadrilatère ABCD ont pour milieu commun $G${tp(G)}$. On donne $A${tp(A)}$, $B${tp(B)}$ et $C${tp(C)}$. Donne les coordonnées de D, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(D, "G est l'isobarycentre de A, B, C, D : écris $x_G=\\dfrac{x_A+x_B+x_C+x_D}{4}$ et résous l'équation d'inconnue $x_D$, puis fais de même pour les ordonnées."),
    indices: ["Le milieu commun est l'isobarycentre des quatre sommets.", "Multiplie $x_G=\\dfrac{x_A+x_B+x_C+x_D}{4}$ par $4$, puis isole $x_D$ ; recommence avec les ordonnées."],
    correction: `$x_D=4x_G-x_A-x_B-x_C=${texQ(D.x)}$ et $y_D=4y_G-y_A-y_B-y_C=${texQ(D.y)}$, soit $D${tp(D)}$.`,
    solution: ascPt(D),
    fausse: ascPt({ x: add(D.x, q(1)), y: D.y }),
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "quadrilatere",
  objectif: "Construis les milieux des côtés et des diagonales d'un quadrilatère, puis découvre que $[PR]$, $[QS]$ et $[UV]$ ont le même milieu : l'isobarycentre des quatre sommets.",
  defaut: DEF,
  exemples: [
    { libelle: "Quadrilatère quelconque", p: DEF },
    { libelle: "Parallélogramme", p: { A: pt(-4, -2), B: pt(2, -2), C: pt(4, 3), D: pt(-2, 3) } },
    { libelle: "Quadrilatère croisé", p: { A: pt(-4, -2), B: pt(4, 3), C: pt(5, -3), D: pt(-3, 4) } },
    { libelle: "Deux sommets confondus", p: { A: pt(-4, -2), B: pt(-4, -2), C: pt(4, -1), D: pt(1, 5) } },
    { libelle: "Sommets alignés (cas limite)", p: { A: pt(-4, -2), B: pt(-1, -1), C: pt(2, 0), D: pt(5, 1) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi4],
  decouvrir: {
    notion: "Dans un quadrilatère ABCD, notons P, Q, R, S les milieux de $[AB]$, $[BC]$, $[CD]$, $[DA]$ et U, V les milieux des diagonales $[AC]$ et $[BD]$. Les segments $[PR]$, $[QS]$ et $[UV]$ ont le même milieu : l'isobarycentre $G=\\mathrm{bar}\\{(A,1),(B,1),(C,1),(D,1)\\}$. C'est une application géométrique des regroupements de points pondérés.",
    situation: "Un quadrilatère dont tu déplaces librement les quatre sommets : tous les milieux se recalculent.",
    observer: [
      "Les segments joignant les milieux des côtés opposés se coupent en leur milieu.",
      "Le segment qui joint les milieux des diagonales passe par ce même milieu, et c'est aussi son milieu.",
      "Ce point reste le même quand on déplace les sommets : c'est l'isobarycentre.",
      "Même si le quadrilatère est croisé ou a des sommets confondus, le résultat reste vrai.",
    ],
    conclusion: "$G=\\mathrm{bar}\\{(A,1),(B,1),(C,1),(D,1)\\}$ est le milieu de $[PR]$, de $[QS]$ et de $[UV]$, car $G=\\mathrm{bar}\\{(P,2),(R,2)\\}=\\mathrm{bar}\\{(Q,2),(S,2)\\}=\\mathrm{bar}\\{(U,2),(V,2)\\}$.",
  },
};

export default function E18(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
