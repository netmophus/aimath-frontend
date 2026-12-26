"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { barycentre, egalPt, fois, membreGauche, O, plus, pp, pt, sommeCoeffs, sommesPartielles, vec, vecteurPondere, type PP, type Pt } from "@/lib/barycentre29/moteur";
import { texVec } from "@/lib/barycentre29/outils";
import { COUL29 } from "@/lib/barycentre29/registre";
import { add, decQ, estNul, q, texQ, texQp, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29, Segment29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : trois points pondérés et le point M (déplaçable). */
interface P {
  A: Pt;
  B: Pt;
  C: Pt;
  a: Q;
  b: Q;
  c: Q;
  M: Pt;
}

const DEF: P = { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(2), b: q(1), c: q(1), M: pt(-2, 3) };

const systeme = (p: P): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];

export interface ResultatE15 {
  S: Q;
  /** Barycentre G (null si S = 0). */
  G: Pt | null;
  /** Vecteurs MAᵢ. */
  vecteurs: Pt[];
  /** Vecteurs pondérés αᵢ·MAᵢ. */
  termes: Pt[];
  /** Sommes partielles bout à bout depuis M. */
  partielles: Pt[];
  /** Membre de gauche Σ αᵢ·MAᵢ. */
  gauche: Pt;
  /** Membre de droite S·MG (null si S = 0). */
  droit: Pt | null;
  /** Les deux membres sont-ils égaux ? (null si S = 0) */
  egaux: boolean | null;
  /** Si S = 0 : le vecteur constant Σ αᵢ·OAᵢ, égal au membre de gauche pour tout M. */
  constant: Pt | null;
}

/** Les deux membres de la relation fondamentale Σ αᵢ·MAᵢ = S·MG. */
export function calculerE15(p: P): ResultatE15 {
  const ps = systeme(p);
  const S = sommeCoeffs(ps);
  const b = barycentre(ps);
  const G = b.type === "unique" ? b.G : null;
  const gauche = membreGauche(ps, p.M);
  const droit = G ? fois(S, vec(p.M, G)) : null;
  return {
    S,
    G,
    vecteurs: ps.map((x) => vec(p.M, pt(x.x, x.y))),
    termes: ps.map((x) => fois(x.a, vec(p.M, pt(x.x, x.y)))),
    partielles: sommesPartielles(ps, p.M),
    gauche,
    droit,
    egaux: droit ? egalPt(gauche, droit) : null,
    constant: estNul(S) ? vecteurPondere(ps, O) : null,
  };
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const r = calculerE15(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const G = r.G;
  const sz = G !== null;
  const seuil = sz ? { G: 3, fins: 4, pond: 5, chaine: 6, droit: 7, cst: 99 } : { G: 99, fins: 3, pond: 3, chaine: 4, droit: 99, cst: 5 };
  const montrerM = libre || e >= (sz ? 4 : 3);
  const montrerG = (libre || e >= seuil.G) && G !== null;
  const fins = !libre && e >= seuil.fins && e < seuil.pond;
  const pond = libre || e >= seuil.pond;
  const chaine = libre || e >= seuil.chaine;
  const droit = (libre || e >= seuil.droit) && G !== null && r.droit !== null;
  const cst = !libre && e >= seuil.cst && r.constant !== null;
  const noms = ["A", "B", "C"] as const;
  const coul = [COUL29.A, COUL29.B, COUL29.C];
  const grec = ["α", "β", "γ"];
  const bout = (k: number) => plus(p.M, r.partielles[k]);
  const fin = plus(p.M, r.gauche);
  const suivis = [p.A, p.B, p.C, ...(montrerM ? [p.M] : []), ...(G ? [G] : []), ...(chaine ? [fin] : [])];
  return (
    <Plan29
      etiquette="Figure : trois points pondérés, le point M, le barycentre G et les deux membres de la relation fondamentale"
      points={[
        { id: "A", p: p.A, couleur: COUL29.A, etiquette: `A (${decQ(p.a, 2)})`, forme: "rond", deplacable: libre },
        { id: "B", p: p.B, couleur: COUL29.B, etiquette: `B (${decQ(p.b, 2)})`, forme: "carre", deplacable: libre },
        { id: "C", p: p.C, couleur: COUL29.C, etiquette: `C (${decQ(p.c, 2)})`, forme: "triangle", deplacable: libre },
        ...(montrerM ? [{ id: "M", p: p.M, couleur: COUL29.vecteur, etiquette: "M", forme: "losange" as const, deplacable: libre }] : []),
        ...(montrerG && G ? [{ id: "G", p: G, couleur: COUL29.G, etiquette: "G", forme: "etoile" as const, gros: true }] : []),
      ]}
      suivis={suivis}
      onDeplacer={(id, np) => setP({ ...p, [id]: np })}
      reinit={`${etape === null}`}
      dessous={(o) => (
        <>
          {montrerM && fins && [p.A, p.B, p.C].map((x, i) => <Fleche29 key={`f${noms[i]}`} o={o} de={p.M} vers={x} couleur={COUL29.aux} epaisseur={1.4} pointille etiquette={`M${noms[i]}`} />)}
          {montrerM && pond && !chaine && r.termes.map((t, i) => <Fleche29 key={`p${noms[i]}`} o={o} de={p.M} vers={plus(p.M, t)} couleur={coul[i]} epaisseur={2} etiquette={`${grec[i]}·M${noms[i]}`} />)}
          {montrerM && chaine && (
            <>
              <Fleche29 o={o} de={p.M} vers={bout(0)} couleur={coul[0]} epaisseur={2} etiquette={`${grec[0]}·MA`} />
              <Fleche29 o={o} de={bout(0)} vers={bout(1)} couleur={coul[1]} epaisseur={2} etiquette={`${grec[1]}·MB`} />
              <Fleche29 o={o} de={bout(1)} vers={bout(2)} couleur={coul[2]} epaisseur={2} etiquette={`${grec[2]}·MC`} />
              <Fleche29 o={o} de={p.M} vers={fin} couleur={COUL29.vecteur} epaisseur={3.4} etiquette={sz ? "Σ αᵢ·MAᵢ" : "Σ (constant)"} />
            </>
          )}
          {montrerM && droit && G && r.droit && (
            <>
              <Segment29 o={o} de={p.M} vers={G} couleur={COUL29.G} epaisseur={1.4} pointille />
              <Fleche29 o={o} de={p.M} vers={plus(p.M, r.droit)} couleur={COUL29.G} epaisseur={2.2} pointille etiquette="S·MG" />
            </>
          )}
          {cst && r.constant && <Fleche29 o={o} de={O} vers={r.constant} couleur={COUL29.aux} epaisseur={2} pointille etiquette="même vecteur depuis O" />}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond), B (carré), C (triangle) : points pondérés" },
            { couleur: COUL29.vecteur, texte: "M (losange) ; flèche noire épaisse : membre de gauche Σ αᵢ·MAᵢ" },
            { couleur: COUL29.G, texte: "G (étoile) ; flèche verte en pointillés : membre de droite S·MG" },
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
        <CurseurQ etiquette="Coefficient α (de A)" valeur={p.a} min={-6} max={6} pas={q(1)} onChange={(a) => setP({ ...p, a })} />
        <CurseurQ etiquette="Coefficient β (de B)" valeur={p.b} min={-6} max={6} pas={q(1)} onChange={(b) => setP({ ...p, b })} />
        <CurseurQ etiquette="Coefficient γ (de C)" valeur={p.c} min={-6} max={6} pas={q(1)} onChange={(c) => setP({ ...p, c })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <ChampPoint nom="A" valeur={p.A} onChange={(A) => setP({ ...p, A })} />
        <ChampPoint nom="B" valeur={p.B} onChange={(B) => setP({ ...p, B })} />
        <ChampPoint nom="C" valeur={p.C} onChange={(C) => setP({ ...p, C })} />
        <ChampPoint nom="M (point quelconque)" valeur={p.M} onChange={(M) => setP({ ...p, M })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace M (losange) à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape ses coordonnées : les deux membres restent égaux.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const r = calculerE15(p);
  const sTex = `S=${texQ(p.a)}+${texQp(p.b)}+${texQp(p.c)}=${texQ(r.S)}`;
  if (r.G === null || r.droit === null) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Alerte>
          La somme des coefficients vaut <b>0</b> : il n&apos;y a pas de barycentre G et la relation Σ αᵢ·MAᵢ = S·MG n&apos;a pas de sens. Le vecteur Σ αᵢ·MAᵢ est alors le même pour tous les points M : déplace M pour le constater.
        </Alerte>
        <Resultats
          items={[
            { e: "Somme des coefficients", tex: sTex },
            { e: "Σ αᵢ·MAᵢ pour ce point M", tex: `\\sum\\alpha_i\\overrightarrow{MA_i}=${texVec(r.gauche)}` },
            { e: "Σ αᵢ·OAᵢ (depuis l'origine O)", tex: `\\sum\\alpha_i\\overrightarrow{OA_i}=${texVec(r.constant ?? r.gauche)}` },
          ]}
        />
      </div>
    );
  }
  const memeM = egalPt(p.M, r.G);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {memeM && <p className="m-0 rounded-lg border border-fh-sable bg-white px-3 py-2 text-sm">M est confondu avec G : les deux membres sont le vecteur nul (le point M peut être n&apos;importe où, ici il est en G).</p>}
      <Resultats
        items={[
          { e: "Somme des coefficients", tex: sTex },
          { e: "Barycentre G", tex: `G\\left(${texQ(r.G.x)}\\,;\\,${texQ(r.G.y)}\\right)` },
          { e: "Vecteur pondéré de A", tex: `\\alpha\\overrightarrow{MA}=${texVec(r.termes[0])}` },
          { e: "Vecteur pondéré de B", tex: `\\beta\\overrightarrow{MB}=${texVec(r.termes[1])}` },
          { e: "Vecteur pondéré de C", tex: `\\gamma\\overrightarrow{MC}=${texVec(r.termes[2])}` },
          { e: "Membre de gauche", tex: `\\sum\\alpha_i\\overrightarrow{MA_i}=${texVec(r.gauche)}` },
          { e: "Vecteur MG", tex: `\\overrightarrow{MG}=${texVec(vec(p.M, r.G))}` },
          { e: "Membre de droite", tex: `S\\,\\overrightarrow{MG}=${texQ(r.S)}\\times${texVec(vec(p.M, r.G))}=${texVec(r.droit)}` },
          { e: "Comparaison", noeud: <span className="text-sm">{r.egaux ? "Les deux membres ont les mêmes coordonnées : ils sont égaux." : "Les deux membres diffèrent."}</span> },
        ]}
      />
    </div>
  );
}

function etapes(p: P): Etape[] {
  const r = calculerE15(p);
  const t = r.termes;
  const debut: Etape[] = [
    {
      que: "On pose les trois points pondérés $(A,\\alpha)$, $(B,\\beta)$, $(C,\\gamma)$.",
      pourquoi: "Un système de points pondérés est la donnée de points et de coefficients (définition).",
      obtient: `$\\alpha=${texQ(p.a)}$, $\\beta=${texQ(p.b)}$, $\\gamma=${texQ(p.c)}$.`,
    },
    {
      que: "On calcule la somme des coefficients $S=\\alpha+\\beta+\\gamma$.",
      pourquoi: "La relation fondamentale suppose $S\\neq 0$ : sinon le barycentre G n'existe pas.",
      obtient: estNul(r.S) ? "$S=0$ : il n'y a pas de barycentre." : `$S=${texQ(r.S)}\\neq 0$ : G existe.`,
      tex: [`S=${texQ(p.a)}+${texQp(p.b)}+${texQp(p.c)}=${texQ(r.S)}`],
    },
  ];
  if (r.G === null || r.droit === null) {
    return [
      ...debut,
      {
        que: "On place un point M et on trace les vecteurs pondérés $\\alpha\\overrightarrow{MA}$, $\\beta\\overrightarrow{MB}$, $\\gamma\\overrightarrow{MC}$.",
        pourquoi: "Ce sont les termes de la somme $\\sum\\alpha_i\\overrightarrow{MA_i}$.",
        obtient: `$\\alpha\\overrightarrow{MA}=${texVec(t[0])}$, $\\beta\\overrightarrow{MB}=${texVec(t[1])}$, $\\gamma\\overrightarrow{MC}=${texVec(t[2])}$.`,
      },
      {
        que: "On les additionne bout à bout.",
        pourquoi: "Une somme de vecteurs se lit en mettant les flèches à la suite (relation de Chasles).",
        obtient: `$\\sum\\alpha_i\\overrightarrow{MA_i}=${texVec(r.gauche)}$.`,
        tex: [`\\sum\\alpha_i\\overrightarrow{MA_i}=${texVec(r.gauche)}`],
      },
      {
        que: "On déplace M et on refait la somme.",
        pourquoi: "Avec $S=0$, la relation de Chasles donne $\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MO}+\\sum\\alpha_i\\overrightarrow{OA_i}=\\sum\\alpha_i\\overrightarrow{OA_i}$ : la somme ne dépend pas de M (cours, partie 9).",
        obtient: "On retrouve toujours le même vecteur, qui est aussi la somme calculée depuis l'origine.",
        tex: ["\\sum\\alpha_i\\overrightarrow{MA_i}=\\sum\\alpha_i\\overrightarrow{OA_i}"],
      },
      {
        que: "On conclut.",
        pourquoi: "La relation $\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MG}$ demande un point G, qui n'existe pas quand $S=0$.",
        obtient: "Il n'y a pas de relation fondamentale ici : on obtient seulement un vecteur constant. Change un coefficient pour que $S\\neq 0$.",
      },
    ];
  }
  const v = vec(p.M, r.G);
  return [
    ...debut,
    {
      que: "On construit le barycentre G (position donnée par $\\overrightarrow{OG}=\\dfrac1S\\sum\\alpha_i\\overrightarrow{OA_i}$).",
      pourquoi: "Quand $S\\neq 0$, G existe et il est unique (cours, partie 8).",
      obtient: `$G\\left(${texQ(r.G.x)}\\,;\\,${texQ(r.G.y)}\\right)$.`,
    },
    {
      que: "On choisit un point M quelconque et on trace les vecteurs $\\overrightarrow{MA}$, $\\overrightarrow{MB}$, $\\overrightarrow{MC}$.",
      pourquoi: "La relation doit être vraie pour tout point M : on peut donc le placer où l'on veut.",
      obtient: `$\\overrightarrow{MA}=${texVec(r.vecteurs[0])}$, $\\overrightarrow{MB}=${texVec(r.vecteurs[1])}$, $\\overrightarrow{MC}=${texVec(r.vecteurs[2])}$.`,
    },
    {
      que: "On multiplie chaque vecteur par son coefficient.",
      pourquoi: "Ce sont les termes $\\alpha_i\\overrightarrow{MA_i}$ de la somme du membre de gauche.",
      obtient: `$\\alpha\\overrightarrow{MA}=${texVec(t[0])}$, $\\beta\\overrightarrow{MB}=${texVec(t[1])}$, $\\gamma\\overrightarrow{MC}=${texVec(t[2])}$.`,
      tex: [`\\alpha\\overrightarrow{MA}=${texVec(t[0])}`, `\\beta\\overrightarrow{MB}=${texVec(t[1])}`, `\\gamma\\overrightarrow{MC}=${texVec(t[2])}`],
    },
    {
      que: "On additionne les trois vecteurs pondérés, bout à bout.",
      pourquoi: "La somme de plusieurs vecteurs s'obtient en les mettant à la suite l'un de l'autre.",
      obtient: `Le membre de gauche vaut $${texVec(r.gauche)}$.`,
      tex: [`\\sum\\alpha_i\\overrightarrow{MA_i}=${texVec(r.gauche)}`],
    },
    {
      que: "On calcule le membre de droite $S\\,\\overrightarrow{MG}$.",
      pourquoi: "On multiplie le vecteur $\\overrightarrow{MG}$ par la somme des coefficients $S$.",
      obtient: `$\\overrightarrow{MG}=${texVec(v)}$ donc $S\\,\\overrightarrow{MG}=${texVec(r.droit)}$.`,
      tex: [`S\\,\\overrightarrow{MG}=${texQ(r.S)}\\times${texVec(v)}=${texVec(r.droit)}`],
    },
    {
      que: "On compare les deux membres.",
      pourquoi: "Relation de Chasles : $\\overrightarrow{MA_i}=\\overrightarrow{MG}+\\overrightarrow{GA_i}$, donc $\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MG}+\\sum\\alpha_i\\overrightarrow{GA_i}=S\\,\\overrightarrow{MG}$ car $\\sum\\alpha_i\\overrightarrow{GA_i}=\\vec 0$.",
      obtient: "Les deux vecteurs ont les mêmes coordonnées : la relation est vérifiée, et elle le reste quand on déplace M.",
      tex: ["\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MG}+\\sum\\alpha_i\\overrightarrow{GA_i}=S\\,\\overrightarrow{MG}"],
    },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Que vaut la somme quand M est en G ?",
    situation: "Les points $A(0\\,;0)$, $B(6\\,;0)$ et $C(2\\,;6)$ portent les coefficients $2$, $1$ et $1$. Le barycentre est $G\\left(2\\,;\\dfrac32\\right)$.",
    preset: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(2), b: q(1), c: q(1), M: pt(-2, 3) },
    manipulation: "Déplace M peu à peu vers G (le point étoile) en regardant la flèche noire épaisse.",
    observation: "Que devient la flèche noire quand M se rapproche de G ? Que devient la flèche verte ?",
    prediction: {
      enonce: "Quand M est placé exactement en G, que vaut le membre de gauche $\\sum\\alpha_i\\overrightarrow{MA_i}$ ?",
      saisie: { type: "choix", options: [{ id: "nul", libelle: "Le vecteur nul" }, { id: "s", libelle: "Le nombre S" }, { id: "ga", libelle: "Le vecteur GA seul" }] },
      verifier: verifChoix("nul", {
        nul: "Si $M=G$, le membre de droite est $S\\,\\overrightarrow{GG}=\\vec 0$ : c'est la relation qui définit G.",
        s: "Le résultat est un vecteur, pas un nombre : relis le membre de droite $S\\,\\overrightarrow{MG}$ avec $M=G$.",
        ga: "Le membre de droite vaut $S\\,\\overrightarrow{MG}$ : que devient $\\overrightarrow{MG}$ quand $M=G$ ?",
      }),
      solution: "nul",
      fausse: "s",
    },
    explication: "Pour $M=G$, la relation fondamentale devient $\\sum\\alpha_i\\overrightarrow{GA_i}=S\\,\\overrightarrow{GG}=\\vec 0$ : on retrouve la définition du barycentre.",
    conclusion: "La relation $\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MG}$ contient la définition de G (cas $M=G$) et la généralise à tout point M.",
  },
  {
    titre: "Calculer la somme avec M en A",
    situation: "Mêmes points et mêmes coefficients ($2$, $1$, $1$). On place M en A, à l'origine du repère.",
    preset: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(2), b: q(1), c: q(1), M: pt(0, 0) },
    manipulation: "Observe les trois flèches pondérées issues de M, puis la flèche noire qui est leur somme.",
    observation: "Pourquoi la flèche pondérée de A disparaît-elle ? Quelles flèches restent ?",
    prediction: {
      enonce: "Avec $M=A$, quelles sont les coordonnées de $\\sum\\alpha_i\\overrightarrow{MA_i}$ ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(8, 6), "Avec $M=A$, $\\overrightarrow{MA}=\\vec 0$ : il reste $1\\times\\overrightarrow{AB}+1\\times\\overrightarrow{AC}$."),
      solution: "(8 ; 6)",
      fausse: "(2 ; 3/2)",
    },
    explication: "$2\\overrightarrow{AA}+\\overrightarrow{AB}+\\overrightarrow{AC}=(6\\,;0)+(2\\,;6)=(8\\,;6)$. Le membre de droite donne $4\\,\\overrightarrow{AG}=4\\times\\left(2\\,;\\dfrac32\\right)=(8\\,;6)$ : les deux membres sont égaux.",
    conclusion: "En plaçant M en un des points, un terme disparaît : la relation fournit $\\overrightarrow{AG}=\\dfrac1S\\sum\\alpha_i\\overrightarrow{AA_i}$ et donc la position de G.",
  },
  {
    titre: "Quand la somme des coefficients est nulle",
    situation: "Les points $A(0\\,;0)$, $B(6\\,;0)$ et $C(2\\,;6)$ portent les coefficients $1$, $1$ et $-2$ : la somme est nulle.",
    preset: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(1), b: q(1), c: q(-2), M: pt(-3, 2) },
    manipulation: "Déplace M à plusieurs endroits et compare la flèche noire à chaque position.",
    observation: "La flèche noire change-t-elle quand M bouge ? Existe-t-il un point G ?",
    prediction: {
      enonce: "Quand M se déplace, que devient le vecteur $\\sum\\alpha_i\\overrightarrow{MA_i}$ ?",
      saisie: {
        type: "choix",
        options: [
          { id: "change", libelle: "Il change avec M" },
          { id: "constant", libelle: "Il reste le même vecteur" },
          { id: "nul", libelle: "Il devient le vecteur nul" },
        ],
      },
      verifier: verifChoix("constant", {
        constant: "Avec $S=0$, on a $\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MO}+\\sum\\alpha_i\\overrightarrow{OA_i}$, donc la somme ne dépend pas de M.",
        change: "Regarde l'effet du terme $S\\,\\overrightarrow{MO}$ quand $S=0$ : il disparaît.",
        nul: "Ce vecteur vaut $\\sum\\alpha_i\\overrightarrow{OA_i}$, qui n'est pas nul ici ; il est seulement constant.",
      }),
      solution: "constant",
      fausse: "change",
    },
    explication: "Avec $S=0$, la relation de Chasles donne $\\sum\\alpha_i\\overrightarrow{MA_i}=\\sum\\alpha_i\\overrightarrow{OA_i}$ pour tout M. Il n'y a pas de point G : la relation $S\\,\\overrightarrow{MG}$ n'a pas de sens.",
    conclusion: "La relation fondamentale suppose $S\\neq 0$ ; pour $S=0$, la somme est un vecteur constant.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const texteCoord = (A: Pt) => `(${decQ(A.x, 2)}\\,;\\,${decQ(A.y, 2)})`;

/** Découverte : Σ αᵢ·MAᵢ pour deux points. */
const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 43 + 5);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const A = pt(entierEntre(r, -4, 2), entierEntre(r, -3, 3));
  const B = pt(entierEntre(r, 1, 6), entierEntre(r, -3, 4));
  const M = pt(entierEntre(r, -3, 3), entierEntre(r, -3, 3));
  const w = vecteurPondere([pp("A", A.x, A.y, a), pp("B", B.x, B.y, b)], M);
  const MA = vec(M, A);
  const MB = vec(M, B);
  return {
    niveau: 1,
    enonce: `Découverte. Soit $A${texteCoord(A)}$, $B${texteCoord(B)}$ et $M${texteCoord(M)}$, avec les coefficients $\\alpha=${a}$ et $\\beta=${b}$. Calcule les coordonnées du vecteur $\\alpha\\overrightarrow{MA}+\\beta\\overrightarrow{MB}$, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(w, "Calcule d'abord les coordonnées de $\\overrightarrow{MA}$ et de $\\overrightarrow{MB}$ (arrivée moins départ), multiplie par les coefficients, puis additionne."),
    indices: [`$\\overrightarrow{MA}=(${texQ(MA.x)}\\,;\\,${texQ(MA.y)})$.`, `$\\overrightarrow{MB}=(${texQ(MB.x)}\\,;\\,${texQ(MB.y)})$.`],
    correction: `$${a}\\,\\overrightarrow{MA}+${b}\\,\\overrightarrow{MB}=${a}\\times(${texQ(MA.x)}\\,;\\,${texQ(MA.y)})+${b}\\times(${texQ(MB.x)}\\,;\\,${texQ(MB.y)})=(${texQ(w.x)}\\,;\\,${texQ(w.y)})$.`,
    solution: ascPt(w),
    fausse: ascPt(plus(w, pt(1, 0))),
  };
};

/** Application : MG par la relation fondamentale. */
const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 61 + 9);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const c = entierEntre(r, -1, 3);
  const A = pt(entierEntre(r, -5, 0), entierEntre(r, -4, 4));
  const B = pt(entierEntre(r, 1, 6), entierEntre(r, -4, 4));
  const C = pt(entierEntre(r, -3, 4), entierEntre(r, -5, 5));
  const M = pt(entierEntre(r, -3, 3), entierEntre(r, -3, 3));
  const p: P = { A, B, C, a: q(a), b: q(b), c: q(c), M };
  const R = calculerE15(p);
  const MG = vec(M, R.G!);
  const S = a + b + c;
  return {
    niveau: 3,
    enonce: `Application. Soit $A${texteCoord(A)}$, $B${texteCoord(B)}$, $C${texteCoord(C)}$ avec les coefficients $${a}$, $${b}$, $${c}$, et $M${texteCoord(M)}$. G est le barycentre de ces trois points pondérés. En utilisant la relation $\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MG}$, donne les coordonnées de $\\overrightarrow{MG}$ sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(MG, "Calcule le vecteur $\\sum\\alpha_i\\overrightarrow{MA_i}$, puis divise-le par $S=\\alpha+\\beta+\\gamma$."),
    indices: [`La somme des coefficients vaut $S=${S}$.`, `Le membre de gauche vaut $(${texQ(R.gauche.x)}\\,;\\,${texQ(R.gauche.y)})$.`],
    correction: `$\\sum\\alpha_i\\overrightarrow{MA_i}=(${texQ(R.gauche.x)}\\,;\\,${texQ(R.gauche.y)})$ et $S=${S}$, donc $\\overrightarrow{MG}=\\dfrac{1}{${S}}(${texQ(R.gauche.x)}\\,;\\,${texQ(R.gauche.y)})=(${texQ(MG.x)}\\,;\\,${texQ(MG.y)})$.`,
    solution: ascPt(MG),
    fausse: ascPt(plus(MG, pt(0, 1))),
  };
};

/** Application (manipulation) : placer M pour que la somme soit un vecteur donné. */
const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 29 + 13);
  const G = pt(entierEntre(r, -2, 2), entierEntre(r, -2, 2));
  const C = pt(entierEntre(r, -3, 3), entierEntre(r, -3, 3));
  const A = pt(entierEntre(r, -4, 4), entierEntre(r, -4, 4));
  const B = pt(4 * Number(G.x.n) - 2 * Number(C.x.n) - Number(A.x.n), 4 * Number(G.y.n) - 2 * Number(C.y.n) - Number(A.y.n));
  let i = entierEntre(r, -3, 3);
  const j = entierEntre(r, -3, 3);
  if (i === 0 && j === 0) i = 1;
  const v = pt(2 * i, 2 * j);
  // S = 4 : Σ αᵢ·MAᵢ = 4·MG = v  ⇒  M = G − v/4.
  const Msol = pt(add(G.x, q(-i, 2)), add(G.y, q(-j, 2)));
  const base = { A, B, C, a: q(1), b: q(1), c: q(2) };
  const preset: P = { ...base, M: pt(add(Msol.x, q(3)), add(Msol.y, q(2))) };
  return {
    niveau: 4,
    enonce: `Application (manipulation). Les points $A${texteCoord(A)}$, $B${texteCoord(B)}$, $C${texteCoord(C)}$ portent les coefficients $1$, $1$ et $2$. Place le point M pour que le vecteur $\\sum\\alpha_i\\overrightarrow{MA_i}$ soit égal à $(${texQ(v.x)}\\,;\\,${texQ(v.y)})$.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["Ici $S=4$, et $\\sum\\alpha_i\\overrightarrow{MA_i}=4\\,\\overrightarrow{MG}$.", "Il faut $\\overrightarrow{MG}=\\dfrac14(\\text{vecteur donné})$ : le point M est à cet écart de G, dans le sens opposé."],
    correction: `$\\sum\\alpha_i\\overrightarrow{MA_i}=4\\,\\overrightarrow{MG}$ doit valoir $(${texQ(v.x)}\\,;\\,${texQ(v.y)})$, donc $\\overrightarrow{MG}=\\left(${texQ(q(i, 2))}\\,;\\,${texQ(q(j, 2))}\\right)$. Comme $G(${texQ(G.x)}\\,;\\,${texQ(G.y)})$, on trouve $M(${texQ(Msol.x)}\\,;\\,${texQ(Msol.y)})$.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Déplace M (souris, doigt, flèches ou champs numériques), puis appuie sur « Vérifier ».",
      verifier: (pm) => {
        const intacts = egalPt(pm.A, A) && egalPt(pm.B, B) && egalPt(pm.C, C) && egalPt(pt(pm.a, pm.b), pt(q(1), q(1))) && egalPt(pt(pm.c, pm.c), pt(q(2), q(2)));
        if (!intacts) return rate("Garde A, B, C et les coefficients tels qu'ils sont : seul M doit bouger.");
        const w = membreGauche(systeme(pm), pm.M);
        return egalPt(w, v) ? bravo(`La somme vaut bien $(${texQ(v.x)}\\,;\\,${texQ(v.y)})$.`) : rate("La somme n'est pas le vecteur demandé. Regarde la flèche noire épaisse et compare ses coordonnées (lecture) à celles du vecteur demandé.");
      },
      solutionP: { ...preset, M: Msol },
      fausseP: preset,
    },
  };
};

/** Raisonnement : somme constante quand S = 0. */
const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 79 + 23);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const A = pt(entierEntre(r, -5, 0), entierEntre(r, -4, 4));
  const B = pt(entierEntre(r, 1, 6), entierEntre(r, -4, 4));
  const C = pt(entierEntre(r, -3, 4), entierEntre(r, -5, 5));
  const c = -(a + b);
  const k = vecteurPondere([pp("A", A.x, A.y, a), pp("B", B.x, B.y, b), pp("C", C.x, C.y, c)], C);
  const CA = vec(C, A);
  const CB = vec(C, B);
  return {
    niveau: 5,
    enonce: `Raisonnement. Soit $A${texteCoord(A)}$, $B${texteCoord(B)}$, $C${texteCoord(C)}$ avec les coefficients $${a}$, $${b}$ et $${c}$ (la somme est nulle). Le vecteur $\\sum\\alpha_i\\overrightarrow{MA_i}$ ne dépend pas du point M. Donne ses coordonnées sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(k, "Comme le vecteur ne dépend pas de M, calcule-le en prenant $M=C$ : le terme de C disparaît."),
    indices: ["Choisis le point M le plus pratique : un des trois points.", "Avec $M=C$, $\\overrightarrow{MC}=\\vec 0$ : il reste $\\alpha\\overrightarrow{CA}+\\beta\\overrightarrow{CB}$."],
    correction: `Avec $M=C$ : $${a}\\,\\overrightarrow{CA}+${b}\\,\\overrightarrow{CB}=${a}\\times(${texQ(CA.x)}\\,;\\,${texQ(CA.y)})+${b}\\times(${texQ(CB.x)}\\,;\\,${texQ(CB.y)})=(${texQ(k.x)}\\,;\\,${texQ(k.y)})$. Comme $S=0$, ce vecteur est le même pour tout point M.`,
    solution: ascPt(k),
    fausse: ascPt(plus(k, pt(0, 1))),
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "relation-fondamentale",
  objectif: "Vérifie, pour un point M quelconque, la relation fondamentale $\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MG}$ : trace les vecteurs pondérés, additionne-les bout à bout et compare avec $S\\,\\overrightarrow{MG}$.",
  defaut: DEF,
  exemples: [
    { libelle: "Coefficients 2, 1, 1", p: DEF },
    { libelle: "M confondu avec G", p: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(2), b: q(1), c: q(1), M: pt(2, q(3, 2)) } },
    { libelle: "Un coefficient négatif", p: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(3), b: q(-1), c: q(-1), M: pt(1, 1) } },
    { libelle: "Cas limite : somme nulle", p: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(1), b: q(1), c: q(-2), M: pt(-3, 2) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi4],
  decouvrir: {
    notion: "Si $S=\\sum\\alpha_i\\neq 0$ et si G est le barycentre de $\\{(A_i\\,;\\alpha_i)\\}$, alors pour tout point M : $\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MG}$. Elle vient de la relation de Chasles $\\overrightarrow{MA_i}=\\overrightarrow{MG}+\\overrightarrow{GA_i}$.",
    situation: "Trois points pondérés, leur barycentre G et un point M que tu peux déplacer partout. La flèche noire épaisse est la somme des vecteurs pondérés issus de M, la flèche verte en pointillés est $S\\,\\overrightarrow{MG}$.",
    observer: [
      "Quand M se déplace, les flèches pondérées changent, mais la flèche noire et la flèche verte restent superposées.",
      "Les deux membres ont toujours les mêmes coordonnées (lecture).",
      "Quand M est en G, les deux membres sont nuls : on retrouve la définition de G.",
      "Si $S=0$, il n'y a pas de G : la somme devient un vecteur constant, le même pour tous les points M.",
    ],
    conclusion: "Pour tout point M, $\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MG}$, à condition que $S\\neq 0$ ; le facteur est $S$, et le vecteur est $\\overrightarrow{MG}$ (pas $\\overrightarrow{GM}$).",
  },
};

export default function E15(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
