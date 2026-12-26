"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { colineaires, egalPt, fois, plus, pt, thales, vec, type ConstructionThales, type Pt } from "@/lib/barycentre29/moteur";
import { texPt } from "@/lib/barycentre29/outils";
import { COUL29 } from "@/lib/barycentre29/registre";
import { abs, add, cmp, decQ, div, estNul, mul, num, q, signe, texQ, UN, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29, Segment29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : deux points déplaçables et leurs coefficients (rationnels exacts, de signes quelconques). */
interface P {
  A: Pt;
  B: Pt;
  alpha: Q;
  beta: Q;
}

const DEF: P = { A: pt(-3, -1), B: pt(3, 2), alpha: q(2), beta: q(1) };

export interface Construction {
  S: Q;
  t: Q;
  /** Direction de la demi-droite auxiliaire (non colinéaire à AB) et longueur d'une unité. */
  u0: Pt;
  k: Q;
  /** Vecteur d'une unité signée : P = A + (α+β)·u, Q = A + β·u (u = ± k·u0 pour que P soit sur la demi-droite). */
  u: Pt;
  th: ConstructionThales;
}

/** Construction de G par Thalès (null si α+β = 0, si A = B : le moteur `thales` gère les signes). */
export function construire(p: P): Construction | null {
  const S = add(p.alpha, p.beta);
  if (estNul(S) || egalPt(p.A, p.B)) return null;
  const u0 = colineaires(vec(p.A, p.B), pt(0, 1)) ? pt(1, 0) : pt(0, 1);
  let m = abs(S);
  if (cmp(abs(p.beta), m) > 0) m = abs(p.beta);
  if (cmp(UN, m) > 0) m = UN;
  const k = div(q(4), m);
  const u = fois(mul(q(signe(S)), k), u0);
  const th = thales(p.A, p.B, p.alpha, p.beta, u);
  if (th === null) return null;
  return { S, t: div(p.beta, S), u0, k, u, th };
}

// ─── Figure ─────────────────────────────────────────────────────────────────────────────────────────────────────────

function Vue({ p, setP, etape }: PropsVue<P>) {
  const c = construire(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const suivis = c ? [p.A, p.B, c.th.P, c.th.Q, c.th.G] : [p.A, p.B];
  const montrerAB = libre || e >= 1;
  const montrerRayon = c !== null && (libre || e >= 2);
  const montrerPQ = c !== null && (libre || e >= 3);
  const montrerParalleles = c !== null && (libre || e >= 4);
  const montrerG = c !== null && (libre || e >= 5);
  const montrerVecteurs = c !== null && (libre || e >= 6);
  return (
    <Plan29
      etiquette="Figure : construction du barycentre G de A et B par le théorème de Thalès"
      points={[
        { id: "A", p: p.A, couleur: COUL29.A, etiquette: `A (${decQ(p.alpha, 2)})`, forme: "rond", deplacable: libre },
        { id: "B", p: p.B, couleur: COUL29.B, etiquette: `B (${decQ(p.beta, 2)})`, forme: "carre", deplacable: libre },
        ...(montrerPQ && c
          ? [
              { id: "P", p: c.th.P, couleur: COUL29.D, etiquette: `P (${decQ(c.S, 2)} u)`, forme: "losange" as const },
              ...(egalPt(c.th.P, c.th.Q) ? [] : [{ id: "Q", p: c.th.Q, couleur: COUL29.F, etiquette: `Q (${decQ(p.beta, 2)} u)`, forme: "triangle" as const }]),
            ]
          : []),
        ...(montrerG && c ? [{ id: "G", p: c.th.G, couleur: COUL29.G, etiquette: "G", forme: "etoile" as const, gros: true }] : []),
      ]}
      suivis={suivis}
      onDeplacer={(id, np) => setP(id === "A" ? { ...p, A: np } : { ...p, B: np })}
      reinit={`${etape === null}`}
      dessous={(o) => {
        const pointAuxiliaire = (j: number) => plus(p.A, fois(q(j), fois(c?.k ?? UN, c?.u0 ?? pt(0, 1))));
        const nbU = c ? Math.floor(Math.max(num(abs(c.S)), num(abs(p.beta)))) : 0;
        const nbArriere = c ? Math.floor(Math.abs(Math.min(0, num(mul(p.beta, q(signe(c.S))))))) : 0;
        const a0 = o.px(p.A);
        const a1 = o.px(plus(p.A, c?.u0 ?? pt(0, 1)));
        const dl = Math.hypot(a1.x - a0.x, a1.y - a0.y) || 1;
        const nx = -(a1.y - a0.y) / dl;
        const ny = (a1.x - a0.x) / dl;
        return (
          <>
            {montrerAB && <Segment29 o={o} de={p.A} vers={p.B} couleur="#334155" epaisseur={2.5} prolonge pointille />}
            {montrerRayon && c && (
              <>
                <Segment29 o={o} de={p.A} vers={plus(p.A, fois(mul(c.k, add(abs(c.S), UN)), c.u0))} couleur={COUL29.aux} epaisseur={2.5} />
                {montrerPQ && nbU <= 12 &&
                  Array.from({ length: nbU + nbArriere }, (_, i) => (i < nbU ? i + 1 : -(i - nbU + 1))).map((j) => {
                    const m = o.px(pointAuxiliaire(j));
                    return <line key={`g${j}`} x1={m.x - 4 * nx} y1={m.y - 4 * ny} x2={m.x + 4 * nx} y2={m.y + 4 * ny} stroke={COUL29.aux} strokeWidth={2} />;
                  })}
                {montrerPQ && nbArriere > 0 && <Segment29 o={o} de={p.A} vers={c.th.Q} couleur={COUL29.aux} epaisseur={2.5} pointille />}
              </>
            )}
            {montrerParalleles && c && (
              <>
                <Segment29 o={o} de={c.th.P} vers={p.B} couleur={COUL29.D} epaisseur={2.5} prolonge />
                <Segment29 o={o} de={c.th.Q} vers={plus(c.th.Q, vec(c.th.P, p.B))} couleur={COUL29.F} epaisseur={2.5} prolonge pointille />
              </>
            )}
            {montrerVecteurs && c && (
              <>
                <Fleche29 o={o} de={c.th.G} vers={plus(c.th.G, fois(p.alpha, vec(c.th.G, p.A)))} couleur={COUL29.A} etiquette="α·GA" />
                <Fleche29 o={o} de={c.th.G} vers={plus(c.th.G, fois(p.beta, vec(c.th.G, p.B)))} couleur={COUL29.B} etiquette="β·GB" />
              </>
            )}
          </>
        );
      }}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond), coefficient α" },
            { couleur: COUL29.B, texte: "B (carré), coefficient β" },
            { couleur: COUL29.aux, texte: "demi-droite auxiliaire graduée (une unité u par graduation)" },
            { couleur: COUL29.D, texte: "P (losange) : à α+β unités de A ; droite (PB)" },
            { couleur: COUL29.F, texte: "Q (triangle) : à β unités de A ; parallèle à (PB)" },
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
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace A et B à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape leurs coordonnées. Les coefficients peuvent être négatifs.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const S = add(p.alpha, p.beta);
  if (estNul(S)) {
    return (
      <Alerte>
        La somme des coefficients vaut <b>0</b> : le système {"{"}(A, α), (B, β){"}"} n&apos;a pas de barycentre. La construction demande un point P à α + β = 0 unité de A : il serait confondu avec A, et la parallèle à (PB) ne coupe pas (AB) en un point G.
      </Alerte>
    );
  }
  const c = construire(p);
  if (c === null) return <Alerte>A et B sont confondus : la droite (AB) n&apos;est pas définie et la construction n&apos;a pas de sens. Écarte B de A.</Alerte>;
  const { th, t } = c;
  const notes: string[] = [];
  if (egalPt(th.P, th.Q)) notes.push("P et Q sont confondus (α = 0) : la parallèle à (PB) passant par Q est la droite (PB) elle-même, et G est en B.");
  if (egalPt(th.Q, p.A)) notes.push("Q est confondu avec A (β = 0) : la parallèle à (PB) passant par A coupe (AB) en A, donc G est en A.");
  if (signe(p.beta) * signe(S) < 0) notes.push("β et α + β sont de signes contraires : Q est de l'autre côté de A que P, sur le prolongement de la demi-droite auxiliaire.");
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats
        items={[
          { e: "Somme des coefficients", tex: `\\alpha+\\beta=${texQ(S)}` },
          { e: "Point P (à α+β unités de A)", tex: `\\overrightarrow{AP}=(\\alpha+\\beta)\\,\\vec{u},\\quad P${texPt(th.P)}` },
          { e: "Point Q (à β unités de A)", tex: `\\overrightarrow{AQ}=\\beta\\,\\vec{u},\\quad Q${texPt(th.Q)}` },
          { e: "Rapport de Thalès", tex: `\\overrightarrow{AQ}=\\dfrac{\\beta}{\\alpha+\\beta}\\,\\overrightarrow{AP}=${texQ(t)}\\,\\overrightarrow{AP}` },
          { e: "Barycentre G", tex: `\\overrightarrow{AG}=${texQ(t)}\\,\\overrightarrow{AB},\\quad G${texPt(th.G)}` },
          { e: "Relation vectorielle", tex: `\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec{0}` },
        ]}
      />
      {notes.map((n) => <p key={n} className="m-0 text-xs text-fh-ardoise/80">{n}</p>)}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const c = construire(p);
  if (c === null) {
    return [
      { que: "On trace le segment $[AB]$ et on note les coefficients $\\alpha$ et $\\beta$.", pourquoi: "G se construit sur la droite $(AB)$.", obtient: "Le segment $[AB]$, avec ses deux coefficients." },
      { que: "On veut tracer une demi-droite auxiliaire issue de A.", pourquoi: "Elle sert à reporter des longueurs proportionnelles aux coefficients.", obtient: "Il faut A et B distincts, et $\\alpha+\\beta\\neq 0$." },
      { que: "On veut placer P à $\\alpha+\\beta$ unités de A.", pourquoi: "Pour que P soit différent de A, il faut $\\alpha+\\beta\\neq 0$.", obtient: "Avec $\\alpha+\\beta=0$, P serait confondu avec A : la construction est impossible." },
      { que: "On cherche la parallèle à $(PB)$ passant par Q.", pourquoi: "Elle donne G, mais seulement si P et A sont distincts.", obtient: "Pas de point G : le système n'a pas de barycentre." },
      { que: "On change un coefficient (ou on écarte B de A).", pourquoi: "La construction redevient possible dès que $\\alpha+\\beta\\neq 0$ et $A\\neq B$.", obtient: "La construction de G réapparaît." },
    ];
  }
  const { S, t, th } = c;
  const cote = signe(p.beta) * signe(S) < 0 ? " Comme $\\beta$ et $\\alpha+\\beta$ sont de signes contraires, Q est placé de l'autre côté de A." : "";
  return [
    { que: "On trace le segment $[AB]$ (et la droite $(AB)$).", pourquoi: "Le barycentre de deux points est sur la droite $(AB)$.", obtient: `Les points $A${texPt(p.A)}$ et $B${texPt(p.B)}$ avec $\\alpha=${texQ(p.alpha)}$ et $\\beta=${texQ(p.beta)}$.`, tex: ["(A,\\alpha),\\ (B,\\beta)"] },
    { que: "On trace une demi-droite auxiliaire issue de A, non portée par $(AB)$, graduée avec une unité $u$.", pourquoi: "Il faut une seconde droite issue de A pour appliquer le théorème de Thalès.", obtient: "Une demi-droite graduée, point de départ A." },
    { que: "On place P à $\\alpha+\\beta$ unités de A et Q à $\\beta$ unités de A sur cette droite.", pourquoi: "Les longueurs reportées sont proportionnelles aux coefficients : $\\overrightarrow{AQ}=\\dfrac{\\beta}{\\alpha+\\beta}\\overrightarrow{AP}$ (mesures algébriques)." + cote, obtient: `P est à $${texQ(S)}$ unités de A et Q à $${texQ(p.beta)}$ unités.`, tex: ["\\overrightarrow{AP}=(\\alpha+\\beta)\\,\\vec{u},\\quad \\overrightarrow{AQ}=\\beta\\,\\vec{u}"] },
    { que: "On trace la droite $(PB)$, puis la parallèle à $(PB)$ passant par Q.", pourquoi: "C'est la droite qui, d'après le théorème de Thalès, reporte le rapport $\\dfrac{\\beta}{\\alpha+\\beta}$ sur $(AB)$.", obtient: "Deux droites parallèles : $(QG)\\parallel(PB)$.", tex: ["(QG)\\parallel(PB)"] },
    { que: "On marque G, point où la parallèle coupe $(AB)$.", pourquoi: "Thalès dans le triangle APB : $\\overrightarrow{AQ}=t\\,\\overrightarrow{AP}$ entraîne $\\overrightarrow{AG}=t\\,\\overrightarrow{AB}$, avec $t=\\dfrac{\\beta}{\\alpha+\\beta}$.", obtient: `$t=${texQ(t)}$ et $G${texPt(th.G)}$.`, tex: [`\\overrightarrow{AG}=t\\,\\overrightarrow{AB}=${texQ(t)}\\,\\overrightarrow{AB}`] },
    { que: "On vérifie avec les vecteurs : on trace $\\alpha\\overrightarrow{GA}$ et $\\beta\\overrightarrow{GB}$.", pourquoi: "Définition du barycentre : G est le point tel que $\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec{0}$.", obtient: "Les deux vecteurs sont opposés : leur somme est nulle, G est bien le barycentre.", tex: ["\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec{0}"] },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Reporter les coefficients",
    situation: "Les points $A(-3\\,;-1)$ et $B(3\\,;2)$ portent les coefficients $\\alpha=2$ et $\\beta=1$.",
    preset: { A: pt(-3, -1), B: pt(3, 2), alpha: q(2), beta: q(1) },
    manipulation: "Passe les étapes de « Comprendre » ou lis les graduations de la demi-droite auxiliaire : repère où se trouvent P et Q.",
    observation: "À combien d'unités de A se trouve P ? Et Q ? Quelle relation vois-tu avec les coefficients ?",
    prediction: {
      enonce: "À combien d'unités de A faut-il placer le point P, avec $\\alpha=2$ et $\\beta=1$ ?",
      saisie: { type: "texte", placeholder: "nombre d'unités" },
      verifier: verifQ(q(3), "Le point P est à la distance $\\alpha+\\beta$ de A, c'est-à-dire la somme des deux coefficients."),
      solution: "3",
      fausse: "2",
    },
    explication: "P est placé à $\\alpha+\\beta=3$ unités de A et Q à $\\beta=1$ unité. Le rapport $\\dfrac{AQ}{AP}=\\dfrac13$ est reporté par Thalès sur $[AB]$ : $\\overrightarrow{AG}=\\dfrac13\\overrightarrow{AB}$.",
    conclusion: "P à $\\alpha+\\beta$ unités, Q à $\\beta$ unités : le rapport $\\dfrac{\\beta}{\\alpha+\\beta}$ se lit sur la demi-droite auxiliaire.",
  },
  {
    titre: "Lire la fraction de AB",
    situation: "Les points $A(-4\\,;0)$ et $B(4\\,;2)$ portent les coefficients $\\alpha=1$ et $\\beta=3$.",
    preset: { A: pt(-4, 0), B: pt(4, 2), alpha: q(1), beta: q(3) },
    manipulation: "Observe la droite parallèle à $(PB)$ passant par Q, puis déplace B sans changer les coefficients.",
    observation: "Quand tu déplaces B, la fraction $\\dfrac{AG}{AB}$ change-t-elle ? Que dit le théorème de Thalès ?",
    prediction: {
      enonce: "Quelle fraction de $\\overrightarrow{AB}$ est le vecteur $\\overrightarrow{AG}$ ? (écris par exemple 2/5)",
      saisie: { type: "texte", placeholder: "fraction" },
      verifier: verifQ(q(3, 4), "Le rapport est $\\dfrac{AQ}{AP}=\\dfrac{\\beta}{\\alpha+\\beta}$ : compte les unités de Q et de P."),
      solution: "3/4",
      fausse: "1/4",
    },
    explication: "Q est à $3$ unités et P à $1+3=4$ unités de A : $\\overrightarrow{AQ}=\\dfrac34\\overrightarrow{AP}$. Comme $(QG)\\parallel(PB)$, Thalès donne $\\overrightarrow{AG}=\\dfrac34\\overrightarrow{AB}$, quelle que soit la position de B.",
    conclusion: "La fraction $\\dfrac{AG}{AB}$ ne dépend que des coefficients, jamais de la position de A et de B.",
  },
  {
    titre: "Un coefficient négatif",
    situation: "Les points $A(-3\\,;0)$ et $B(3\\,;2)$ portent les coefficients $\\alpha=3$ et $\\beta=-1$.",
    preset: { A: pt(-3, 0), B: pt(3, 2), alpha: q(3), beta: q(-1) },
    manipulation: "Passe de $\\beta=1$ à $\\beta=-1$ avec le curseur et regarde où va le point Q.",
    observation: "De quel côté de A se place Q quand $\\beta$ est négatif ? Où se retrouve G ?",
    prediction: {
      enonce: "Avec $\\beta=-1$ et $\\alpha+\\beta=2$, où se place Q par rapport à A, sur la droite auxiliaire ?",
      saisie: { type: "choix", options: [{ id: "avec", libelle: "Du même côté que P (entre A et P)" }, { id: "contre", libelle: "De l'autre côté de A que P" }] },
      verifier: verifChoix("contre", {
        contre: "$\\overrightarrow{AQ}=\\beta\\vec u$ avec $\\beta<0$ : Q est de l'autre côté de A que P.",
        avec: "Q est à $\\beta=-1$ unité de A : une longueur négative se reporte dans le sens contraire.",
      }),
      solution: "contre",
      fausse: "avec",
    },
    explication: "Q est à $\\beta=-1$ unité de A, donc du côté opposé à P. Alors $t=\\dfrac{-1}{2}$ et G est à l'extérieur de $[AB]$, du côté de A.",
    conclusion: "La même construction fonctionne avec des coefficients négatifs : les longueurs se reportent en mesures algébriques.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 31 + 7);
  const a = entierEntre(r, 1, 5);
  const b = entierEntre(r, 1, 5);
  const t = q(b, a + b);
  return {
    niveau: 1,
    enonce: `Découverte. Pour construire le barycentre de $(A,${a})$ et $(B,${b})$, on place P sur la demi-droite auxiliaire à $\\alpha+\\beta$ unités de A. À combien d'unités de A est le point P ?`,
    saisie: { type: "texte", placeholder: "nombre d'unités" },
    verifier: verifQ(q(a + b), "P est à la distance $\\alpha+\\beta$ de A : additionne les deux coefficients."),
    indices: ["La distance est la somme des deux coefficients.", `Ici les coefficients sont ${a} et ${b}.`],
    correction: `$\\alpha+\\beta=${a}+${b}=${a + b}$ : P est à $${a + b}$ unités de A, Q à $${b}$ unités. Le rapport est $\\dfrac{AQ}{AP}=${texQ(t)}$.`,
    solution: String(a + b),
    fausse: String(a),
  };
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 57 + 3);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 2, 4);
  const A = pt(entierEntre(r, -4, 0), entierEntre(r, -3, 3));
  const B = pt(entierEntre(r, 2, 7), entierEntre(r, -3, 3));
  const t = q(b, a + b);
  const G = plus(A, fois(t, vec(A, B)));
  const txt = (X: Pt) => `(${texQ(X.x)}\\,;\\,${texQ(X.y)})`;
  return {
    niveau: 3,
    enonce: `Application. Soit $A${txt(A)}$ et $B${txt(B)}$. On construit G avec $\\alpha=${a}$ et $\\beta=${b}$ : Q à $${b}$ unités de A et P à $${a + b}$ unités, puis la parallèle à $(PB)$ passant par Q. Donne les coordonnées de G, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(G, "Thalès donne $\\overrightarrow{AG}=\\dfrac{AQ}{AP}\\overrightarrow{AB}$ : calcule d'abord ce rapport, puis le vecteur $\\overrightarrow{AG}$."),
    indices: ["Le rapport de Thalès est $\\dfrac{AQ}{AP}=\\dfrac{\\beta}{\\alpha+\\beta}$.", `Ici il vaut $\\dfrac{${b}}{${a + b}}$.`],
    correction: `$t=\\dfrac{${b}}{${a + b}}$, donc $\\overrightarrow{AG}=${texQ(t)}\\,\\overrightarrow{AB}$ et $G\\left(${texQ(G.x)}\\,;\\,${texQ(G.y)}\\right)$.`,
    solution: ascPt(G),
    fausse: ascPt(plus(G, pt(1, 0))),
  };
};

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 83 + 29);
  const S = entierEntre(r, 2, 6);
  let beta = entierEntre(r, -3, 5);
  if (beta === 0 || beta === S) beta = 1;
  const alpha = S - beta;
  const cote = beta < 0 ? `Q est à $${-beta}$ unité${-beta > 1 ? "s" : ""} de A, de l'autre côté que P` : `Q est à $${beta}$ unité${beta > 1 ? "s" : ""} de A, du même côté que P`;
  return {
    niveau: 5,
    enonce: `Raisonnement. Dans une construction de G par Thalès, P est à $${S}$ unités de A sur la demi-droite auxiliaire, et ${cote}. Quelle est la valeur de $\\alpha$ ?`,
    saisie: { type: "texte", placeholder: "valeur de α" },
    verifier: verifQ(q(alpha), "P est à $\\alpha+\\beta$ unités de A et Q est à $\\beta$ unités (négatives si Q est de l'autre côté). Déduis d'abord $\\beta$, puis $\\alpha$."),
    indices: ["La position de Q donne $\\beta$ (avec son signe), celle de P donne $\\alpha+\\beta$.", `Ici $\\beta=${beta}$ et $\\alpha+\\beta=${S}$.`],
    correction: `$\\beta=${beta}$ et $\\alpha+\\beta=${S}$, donc $\\alpha=${S}-(${beta})=${alpha}$.`,
    solution: String(alpha),
    fausse: String(alpha + 1),
  };
};

const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 29 + 41);
  const A = pt(entierEntre(r, -1, 1), entierEntre(r, -1, 1));
  const alpha = entierEntre(r, 1, 3);
  const beta = entierEntre(r, 1, 2);
  const S = alpha + beta;
  let wx = entierEntre(r, -1, 1);
  const wy = entierEntre(r, -1, 1);
  if (wx === 0 && wy === 0) wx = 1;
  const w = pt(wx, wy);
  const G = plus(A, fois(q(beta), w));
  const Bsol = plus(A, fois(q(S), w));
  const Bdep = plus(A, fois(q(S), pt(-wy, wx)));
  const preset: P = { A, B: Bdep, alpha: q(alpha), beta: q(beta) };
  const txt = (X: Pt) => `(${texQ(X.x)}\\,;\\,${texQ(X.y)})`;
  return {
    niveau: 4,
    enonce: `Application (manipulation). Le point $A${txt(A)}$ et les coefficients $\\alpha=${alpha}$, $\\beta=${beta}$ sont fixés. Déplace B pour que le barycentre G soit au point $${txt(G)}$.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["On a $\\overrightarrow{AG}=t\\,\\overrightarrow{AB}$ avec $t=\\dfrac{\\beta}{\\alpha+\\beta}$ : calcule $t$.", "Exprime $\\overrightarrow{AB}$ en fonction de $\\overrightarrow{AG}$ : $\\overrightarrow{AB}=\\dfrac{1}{t}\\overrightarrow{AG}$."],
    correction: `$t=\\dfrac{${beta}}{${S}}$, donc $\\overrightarrow{AB}=\\dfrac{${S}}{${beta}}\\overrightarrow{AG}$ et $B${txt(Bsol)}$.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Déplace B (souris, doigt, flèches) ou tape ses coordonnées, puis appuie sur « Vérifier ».",
      verifier: (p) => {
        const c = construire(p);
        return c !== null && egalPt(c.th.G, G) ? bravo(`G est en $${txt(G)}$.`) : rate("G n'est pas au point demandé. Rappelle-toi que $\\overrightarrow{AG}=t\\,\\overrightarrow{AB}$ : le vecteur $\\overrightarrow{AB}$ doit être $\\dfrac{1}{t}$ fois le vecteur $\\overrightarrow{AG}$.");
      },
      solutionP: { ...preset, B: Bsol },
      fausseP: preset,
    },
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "construction-thales",
  objectif: "Construis pas à pas le barycentre G de $(A,\\alpha)$ et $(B,\\beta)$ avec une demi-droite auxiliaire et une parallèle, grâce au théorème de Thalès, puis vérifie la relation $\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec 0$.",
  defaut: DEF,
  exemples: [
    { libelle: "Coefficients 2 et 1", p: DEF },
    { libelle: "Coefficient de B plus grand", p: { A: pt(-4, 0), B: pt(4, 2), alpha: q(1), beta: q(3) } },
    { libelle: "Un coefficient négatif (G avant A)", p: { A: pt(-3, 0), B: pt(3, 2), alpha: q(3), beta: q(-1) } },
    { libelle: "Un coefficient négatif (G après B)", p: { A: pt(-3, 0), B: pt(3, 2), alpha: q(-1), beta: q(3) } },
    { libelle: "Cas limite : β = 0 (G = A)", p: { A: pt(-3, 0), B: pt(3, 2), alpha: q(2), beta: q(0) } },
    { libelle: "Somme nulle : pas de barycentre", p: { A: pt(-3, 0), B: pt(3, 2), alpha: q(2), beta: q(-2) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi4, defi3],
  decouvrir: {
    notion: "Pour construire G, on trace une demi-droite auxiliaire issue de A, on place P à $\\alpha+\\beta$ unités de A et Q à $\\beta$ unités de A, puis on trace la parallèle à $(PB)$ passant par Q : elle coupe $(AB)$ en G. Le théorème de Thalès donne $\\overrightarrow{AG}=\\dfrac{\\beta}{\\alpha+\\beta}\\overrightarrow{AB}$.",
    situation: "Deux points A et B, deux coefficients : la construction se déroule en six étapes, et reste valable avec un coefficient négatif.",
    observer: [
      "La parallèle à $(PB)$ passant par Q coupe toujours $(AB)$ au point G.",
      "Si tu déplaces B, les points P et Q ne bougent pas sur la demi-droite, mais G reste à la fraction $\\dfrac{\\beta}{\\alpha+\\beta}$ de $\\overrightarrow{AB}$.",
      "Avec $\\beta<0$ (et $\\alpha+\\beta>0$), Q passe de l'autre côté de A et G sort du segment.",
    ],
    conclusion: "Thalès transforme le rapport des coefficients en une construction à la règle : $\\overrightarrow{AQ}=t\\,\\overrightarrow{AP}$ entraîne $\\overrightarrow{AG}=t\\,\\overrightarrow{AB}$, avec $t=\\dfrac{\\beta}{\\alpha+\\beta}$.",
  },
};

export default function E04(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
