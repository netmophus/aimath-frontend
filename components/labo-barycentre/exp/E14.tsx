"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { egalPt, fois, O, pp, pt, sommesPartielles, vecteurPondere, vec, barycentre, sommeCoeffs, type PP, type Pt } from "@/lib/barycentre29/moteur";
import { COUL29 } from "@/lib/barycentre29/registre";
import { add, ascQ, decQ, div, egal, estNul, q, signe, texQ, texQp, UN, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampQ, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29, Segment29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : trois points (donnés par leurs affixes x + iy) et leurs coefficients. */
interface P {
  A: Pt;
  B: Pt;
  C: Pt;
  a: Q;
  b: Q;
  c: Q;
}

const DEF: P = { A: pt(0, 0), B: pt(6, 0), C: pt(3, 6), a: q(1), b: q(1), c: q(1) };

const systeme = (p: P): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];

/** Écriture TeX d'un nombre complexe a + bi (sans « +- » ni « -- »). */
export function texC(re: Q, im: Q): string {
  if (estNul(im)) return texQ(re);
  const pim = egal(im, UN) ? "i" : egal(im, q(-1)) ? "-i" : `${texQ(im)}\\,i`;
  if (estNul(re)) return pim;
  return `${texQ(re)}${signe(im) > 0 ? "+" : ""}${pim}`;
}

export interface ResultatE14 {
  S: Q;
  /** Σ αᵢ zᵢ (partie réelle, partie imaginaire). */
  somme: { re: Q; im: Q };
  /** Affixe de G (null si S = 0). */
  zG: { re: Q; im: Q } | null;
  /** Coordonnées cartésiennes de G calculées par le moteur (null si S = 0). */
  G: Pt | null;
  /** Les deux calculs (complexe et cartésien) donnent-ils le même point ? */
  concordent: boolean | null;
  /** Affixes des vecteurs pondérés αᵢ zᵢ (vecteurs αᵢ·OAᵢ). */
  termes: Pt[];
}

/** Calcul de z_G = (Σ αᵢ zᵢ) / S, comparé au calcul cartésien du moteur. */
export function calculerE14(p: P): ResultatE14 {
  const ps = systeme(p);
  const S = sommeCoeffs(ps);
  const v = vecteurPondere(ps, O);
  const termes = ps.map((x) => fois(x.a, pt(x.x, x.y)));
  const somme = { re: v.x, im: v.y };
  const b = barycentre(ps);
  if (estNul(S)) return { S, somme, zG: null, G: null, concordent: null, termes };
  const zG = { re: div(somme.re, S), im: div(somme.im, S) };
  const G = b.type === "unique" ? b.G : null;
  return { S, somme, zG, G, concordent: G !== null && egal(G.x, zG.re) && egal(G.y, zG.im), termes };
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const r = calculerE14(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const ps = systeme(p);
  const parts = sommesPartielles(ps, O);
  const G = r.G;
  const projections = libre || e >= 1;
  const fleches = !libre && e >= 3 && e <= 5;
  const chaine = !libre && e >= 4 && e <= 5;
  const montrerG = (libre || e >= 5) && G !== null;
  const projG = (libre || e >= 6) && G !== null;
  const suivis = [p.A, p.B, p.C, ...(G ? [G] : []), ...(!libre && e >= 3 && e <= 5 ? parts : [])];
  const pts: Array<{ id: "A" | "B" | "C"; P: Pt; coul: string; forme: "rond" | "carre" | "triangle"; coef: Q }> = [
    { id: "A", P: p.A, coul: COUL29.A, forme: "rond", coef: p.a },
    { id: "B", P: p.B, coul: COUL29.B, forme: "carre", coef: p.b },
    { id: "C", P: p.C, coul: COUL29.C, forme: "triangle", coef: p.c },
  ];
  return (
    <Plan29
      etiquette="Plan complexe : trois points d'affixes données, leurs coefficients et le barycentre G"
      axes={["Re", "Im"]}
      points={[
        ...pts.map((x) => ({ id: x.id, p: x.P, couleur: x.coul, etiquette: `${x.id} (${decQ(x.coef, 2)})`, forme: x.forme, deplacable: libre })),
        ...(montrerG && G ? [{ id: "G", p: G, couleur: COUL29.G, etiquette: "G", forme: "etoile" as const, gros: true }] : []),
      ]}
      suivis={suivis}
      onDeplacer={(id, np) => setP({ ...p, [id]: np })}
      reinit={`${etape === null}`}
      dessous={(o) => (
        <>
          {projections &&
            pts.map((x) => (
              <g key={`pr${x.id}`}>
                <Segment29 o={o} de={x.P} vers={pt(x.P.x, 0)} couleur={x.coul} pointille epaisseur={1} />
                <Segment29 o={o} de={x.P} vers={pt(0, x.P.y)} couleur={x.coul} pointille epaisseur={1} />
              </g>
            ))}
          {fleches &&
            pts.map((x, i) => <Fleche29 key={`v${x.id}`} o={o} de={O} vers={r.termes[i]} couleur={x.coul} epaisseur={1.8} etiquette={`${decQ(x.coef, 2)}·z${x.id}`} />)}
          {chaine && (
            <>
              <Fleche29 o={o} de={O} vers={pt(parts[0].x, parts[0].y)} couleur={COUL29.A} epaisseur={1.5} pointille />
              <Fleche29 o={o} de={pt(parts[0].x, parts[0].y)} vers={pt(parts[1].x, parts[1].y)} couleur={COUL29.B} epaisseur={1.5} pointille />
              <Fleche29 o={o} de={pt(parts[1].x, parts[1].y)} vers={pt(parts[2].x, parts[2].y)} couleur={COUL29.C} epaisseur={1.5} pointille />
              <Fleche29 o={o} de={O} vers={pt(parts[2].x, parts[2].y)} couleur={COUL29.vecteur} epaisseur={3.2} etiquette="Σ αᵢzᵢ" />
            </>
          )}
          {montrerG && G && <Fleche29 o={o} de={O} vers={G} couleur={COUL29.G} epaisseur={2.8} etiquette="zG" />}
          {projG && G && (
            <>
              <Segment29 o={o} de={G} vers={pt(G.x, 0)} couleur={COUL29.G} pointille epaisseur={1.5} />
              <Segment29 o={o} de={G} vers={pt(0, G.y)} couleur={COUL29.G} pointille epaisseur={1.5} />
            </>
          )}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond), B (carré), C (triangle) : points avec leur coefficient" },
            { couleur: COUL29.G, texte: "G (étoile) et la flèche zG : l'affixe du barycentre" },
            { couleur: COUL29.aux, texte: "Pointillés : parties réelle (Re) et imaginaire (Im)" },
          ]}
        />
      }
    />
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const noms = ["A", "B", "C"] as const;
  const coefs = ["a", "b", "c"] as const;
  const grec = ["α", "β", "γ"];
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        {noms.map((n, i) => (
          <CurseurQ key={n} etiquette={`Coefficient ${grec[i]} (de ${n})`} valeur={p[coefs[i]]} min={-6} max={6} pas={q(1)} onChange={(v) => setP({ ...p, [coefs[i]]: v })} />
        ))}
      </div>
      <div className="grid min-w-0 gap-3 sm:grid-cols-3">
        {noms.map((n) => (
          <fieldset key={n} className="m-0 flex min-w-0 flex-wrap items-end gap-2 rounded-lg border border-fh-sable bg-white px-2 pb-2 pt-1">
            <legend className="px-1 text-xs font-bold text-fh-bleu">Affixe z{n} = x + iy</legend>
            <ChampQ etiquette={`Partie réelle de z${n}`} valeur={p[n].x} min={-20} max={20} largeur="w-20" onChange={(x) => setP({ ...p, [n]: { x, y: p[n].y } })} />
            <ChampQ etiquette={`Partie imaginaire de z${n}`} valeur={p[n].y} min={-20} max={20} largeur="w-20" onChange={(y) => setP({ ...p, [n]: { x: p[n].x, y } })} />
          </fieldset>
        ))}
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace les points à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape les parties réelle et imaginaire de leurs affixes.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const r = calculerE14(p);
  const sTex = `S=${texQ(p.a)}+${texQp(p.b)}+${texQp(p.c)}=${texQ(r.S)}`;
  const aff = [
    { e: "Affixe de A", tex: `z_A=${texC(p.A.x, p.A.y)}` },
    { e: "Affixe de B", tex: `z_B=${texC(p.B.x, p.B.y)}` },
    { e: "Affixe de C", tex: `z_C=${texC(p.C.x, p.C.y)}` },
  ];
  const sigma = { e: "Somme pondérée des affixes", tex: `\\sum\\alpha_iz_i=${texC(r.somme.re, r.somme.im)}` };
  if (r.zG === null || r.G === null) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Alerte>
          La somme des coefficients vaut <b>0</b> : la formule de z_G demande de diviser par S, ce qui est impossible. Il n&apos;y a pas de barycentre, donc pas d&apos;affixe de G.
        </Alerte>
        <Resultats items={[...aff, { e: "Somme des coefficients", tex: sTex }, sigma]} />
      </div>
    );
  }
  const AG = vec(p.A, pt(r.zG.re, r.zG.im));
  return (
    <Resultats
      items={[
        ...aff,
        { e: "Somme des coefficients", tex: sTex },
        sigma,
        { e: "Affixe de G", tex: `z_G=\\dfrac{\\sum\\alpha_iz_i}{S}=${texC(r.zG.re, r.zG.im)}` },
        { e: "Coordonnées cartésiennes de G", tex: `x_G=${texQ(r.G.x)}\\quad y_G=${texQ(r.G.y)}` },
        { e: "Les deux calculs", noeud: <span className="text-sm">{r.concordent ? "Partie réelle de z_G = x_G et partie imaginaire = y_G : même résultat." : "Les deux calculs diffèrent."}</span> },
        { e: "Affixe du vecteur AG", tex: `z_G-z_A=${texC(AG.x, AG.y)}` },
      ]}
    />
  );
}

function etapes(p: P): Etape[] {
  const r = calculerE14(p);
  const debut: Etape[] = [
    {
      que: "On lit les affixes $z_A$, $z_B$, $z_C$ des trois points et leurs coefficients.",
      pourquoi: "Dans le plan complexe, le point $M(x\\,;y)$ a pour affixe $z_M=x+iy$ (leçon 15) : la partie réelle est l'abscisse, la partie imaginaire est l'ordonnée.",
      obtient: `$z_A=${texC(p.A.x, p.A.y)}$, $z_B=${texC(p.B.x, p.B.y)}$, $z_C=${texC(p.C.x, p.C.y)}$.`,
      tex: [`z_A=${texC(p.A.x, p.A.y)}`, `z_B=${texC(p.B.x, p.B.y)}`, `z_C=${texC(p.C.x, p.C.y)}`],
    },
    {
      que: "On calcule la somme des coefficients $S=\\alpha+\\beta+\\gamma$.",
      pourquoi: "La formule de $z_G$ divise par $S$ : le barycentre n'existe que si $S\\neq 0$.",
      obtient: estNul(r.S) ? "$S=0$ : la formule n'a pas de sens." : `$S=${texQ(r.S)}\\neq 0$ : G existe.`,
      tex: [`S=${texQ(p.a)}+${texQp(p.b)}+${texQp(p.c)}=${texQ(r.S)}`],
    },
    {
      que: "On calcule les produits $\\alpha z_A$, $\\beta z_B$, $\\gamma z_C$ : ce sont les affixes des vecteurs pondérés $\\alpha\\overrightarrow{OA}$, $\\beta\\overrightarrow{OB}$, $\\gamma\\overrightarrow{OC}$.",
      pourquoi: "Un coefficient réel multiplie la partie réelle et la partie imaginaire : $\\alpha(x+iy)=\\alpha x+i\\,\\alpha y$.",
      obtient: `$\\alpha z_A=${texC(r.termes[0].x, r.termes[0].y)}$, $\\beta z_B=${texC(r.termes[1].x, r.termes[1].y)}$, $\\gamma z_C=${texC(r.termes[2].x, r.termes[2].y)}$.`,
      tex: [`\\alpha z_A=${texC(r.termes[0].x, r.termes[0].y)}`, `\\beta z_B=${texC(r.termes[1].x, r.termes[1].y)}`, `\\gamma z_C=${texC(r.termes[2].x, r.termes[2].y)}`],
    },
    {
      que: "On additionne : on met les trois flèches bout à bout, partie réelle avec partie réelle et partie imaginaire avec partie imaginaire.",
      pourquoi: "L'affixe d'une somme de vecteurs est la somme des affixes (leçon 15).",
      obtient: `$\\sum\\alpha_iz_i=${texC(r.somme.re, r.somme.im)}$.`,
      tex: [`\\sum\\alpha_iz_i=${texC(r.somme.re, r.somme.im)}`],
    },
  ];
  if (r.zG === null || r.G === null) {
    return [
      ...debut,
      {
        que: "On voudrait diviser la somme $\\sum\\alpha_iz_i$ par $S$.",
        pourquoi: "La formule $z_G=\\dfrac{\\sum\\alpha_iz_i}{S}$ suppose $S\\neq 0$.",
        obtient: "Ici $S=0$ : la division est impossible, le point G n'est pas défini.",
        tex: ["S=0"],
      },
      {
        que: "On conclut.",
        pourquoi: "L'existence du barycentre repose sur la condition $S\\neq 0$, que l'on soit en coordonnées ou avec des affixes.",
        obtient: "Modifie un coefficient pour que la somme ne soit plus nulle : G réapparaît.",
      },
    ];
  }
  return [
    ...debut,
    {
      que: "On divise par $S$ pour obtenir l'affixe de G.",
      pourquoi: "Propriété : $z_G=\\dfrac{\\sum\\alpha_iz_i}{\\sum\\alpha_i}$ (cours, partie 15), qui traduit $\\overrightarrow{OG}=\\dfrac1S\\sum\\alpha_i\\overrightarrow{OA_i}$.",
      obtient: `$z_G=${texC(r.zG.re, r.zG.im)}$.`,
      tex: [`z_G=\\dfrac{1}{${texQ(r.S)}}\\left(${texC(r.somme.re, r.somme.im)}\\right)=${texC(r.zG.re, r.zG.im)}`],
    },
    {
      que: "On lit la partie réelle et la partie imaginaire de $z_G$.",
      pourquoi: "Si $z_G=x_G+iy_G$, alors $G$ a pour coordonnées $(x_G\\,;y_G)$ : on peut contrôler avec le calcul cartésien.",
      obtient: `$x_G=${texQ(r.zG.re)}$ et $y_G=${texQ(r.zG.im)}$.`,
      tex: [`x_G=\\dfrac{\\sum\\alpha_ix_i}{S}=${texQ(r.G.x)}`, `y_G=\\dfrac{\\sum\\alpha_iy_i}{S}=${texQ(r.G.y)}`],
    },
    {
      que: "On compare avec le calcul en coordonnées cartésiennes.",
      pourquoi: "La division de $\\sum\\alpha_iz_i$ par $S$ se fait séparément sur la partie réelle et sur la partie imaginaire : c'est exactement la formule cartésienne.",
      obtient: "Les deux méthodes donnent le même point G : la formule complexe est la formule cartésienne écrite avec des affixes.",
    },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Isobarycentre de trois points",
    situation: "Les points d'affixes $z_A=0$, $z_B=6$ et $z_C=3+6i$ portent le même coefficient $1$.",
    preset: { A: pt(0, 0), B: pt(6, 0), C: pt(3, 6), a: q(1), b: q(1), c: q(1) },
    manipulation: "Déplace un des points en gardant les trois coefficients égaux, puis reviens à la figure de départ.",
    observation: "Où se trouve G par rapport aux trois points ? Que représente la partie réelle de $z_G$ ?",
    prediction: {
      enonce: "Quelle est l'affixe de G ? (écris $(\\text{partie réelle}\\,;\\,\\text{partie imaginaire})$)",
      saisie: { type: "texte", placeholder: "(Re ; Im)" },
      verifier: verifPoint(pt(3, 2), "Additionne les trois affixes (parties réelles entre elles, parties imaginaires entre elles) et divise par $3$."),
      solution: "(3 ; 2)",
      fausse: "(9 ; 6)",
    },
    explication: "$z_G=\\dfrac{0+6+(3+6i)}{3}=\\dfrac{9+6i}{3}=3+2i$. En coordonnées, on obtient $G(3\\,;2)$ : même calcul, écrit avec des affixes.",
    conclusion: "Avec des coefficients égaux, $z_G$ est la moyenne des affixes ; en général $z_G=\\dfrac{\\sum\\alpha_iz_i}{\\sum\\alpha_i}$.",
  },
  {
    titre: "Deux points, deux coefficients",
    situation: "Les points $A(1\\,;2)$ et $B(4\\,;6)$, d'affixes $z_A=1+2i$ et $z_B=4+6i$, portent les coefficients $1$ et $3$. Le troisième coefficient est nul : C ne compte pas.",
    preset: { A: pt(1, 2), B: pt(4, 6), C: pt(0, 0), a: q(1), b: q(3), c: q(0) },
    manipulation: "Lis la flèche zG, puis augmente le coefficient de B en gardant celui de A égal à $1$.",
    observation: "De quel point G se rapproche-t-il quand le coefficient de B augmente ?",
    prediction: {
      enonce: "Quelle est la partie imaginaire de $z_G$ ?",
      saisie: { type: "texte", placeholder: "fraction ou décimal" },
      verifier: verifQ(q(5), "Calcule $\\dfrac{1\\times 2+3\\times 6}{1+3}$ : les parties imaginaires sont $2$ et $6$."),
      solution: "5",
      fausse: "4",
    },
    explication: "$z_G=\\dfrac{(1+2i)+3(4+6i)}{4}=\\dfrac{13+20i}{4}=\\dfrac{13}{4}+5i$. La partie imaginaire est $\\dfrac{2+18}{4}=5$.",
    conclusion: "On divise par $S$ la partie réelle et la partie imaginaire de $\\sum\\alpha_iz_i$ ; un coefficient plus grand attire G vers son point.",
  },
  {
    titre: "Quand la somme des coefficients est nulle",
    situation: "Les points $A(-3\\,;1)$, $B(3\\,;2)$ et $C(0\\,;-3)$ portent les coefficients $1$, $1$ et $-2$.",
    preset: { A: pt(-3, 1), B: pt(3, 2), C: pt(0, -3), a: q(1), b: q(1), c: q(-2) },
    manipulation: "Regarde l'affichage de la lecture, puis change le coefficient de C pour qu'il vaille $-1$.",
    observation: "Que devient la flèche zG quand la somme des coefficients est nulle ?",
    prediction: {
      enonce: "Avec les coefficients $1$, $1$ et $-2$, peut-on calculer l'affixe $z_G$ par la formule ?",
      saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui, en divisant par la somme" }, { id: "non", libelle: "Non, la somme des coefficients est nulle" }] },
      verifier: verifChoix("non", { non: "La somme des coefficients vaut $1+1-2=0$ : on ne peut pas diviser par $0$.", oui: "Il faudrait diviser par $S=1+1-2=0$ : c'est impossible." }),
      solution: "non",
      fausse: "oui",
    },
    explication: "Ici $S=0$ : la formule $z_G=\\dfrac{\\sum\\alpha_iz_i}{S}$ n'a pas de sens, comme la formule cartésienne. Le point G n'existe pas.",
    conclusion: "Avec les affixes comme avec les coordonnées, le barycentre n'existe que si $S\\neq 0$.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const aff = (A: Pt) => texC(A.x, A.y);

/** Découverte : partie réelle de l'affixe du barycentre de deux points. */
const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 41 + 3);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 4);
  const A = pt(entierEntre(r, -4, 2), entierEntre(r, -3, 3));
  const B = pt(entierEntre(r, 1, 6), entierEntre(r, -3, 4));
  const reG = div(add(q(a * Number(A.x.n)), q(b * Number(B.x.n))), q(a + b));
  return {
    niveau: 1,
    enonce: `Découverte. Dans le plan complexe, $z_A=${aff(A)}$ et $z_B=${aff(B)}$. On affecte à A le coefficient $\\alpha=${a}$ et à B le coefficient $\\beta=${b}$. Calcule la partie réelle de l'affixe $z_G$ de leur barycentre.`,
    saisie: { type: "texte", placeholder: "fraction ou décimal" },
    verifier: verifQ(reG, "La partie réelle de $\\alpha z_A+\\beta z_B$ est $\\alpha x_A+\\beta x_B$ ; divise ensuite par $\\alpha+\\beta$."),
    indices: ["Les parties réelle et imaginaire se calculent séparément.", `Ici $\\alpha+\\beta=${a + b}$ et $x_A=${texQ(A.x)}$, $x_B=${texQ(B.x)}$.`],
    correction: `$\\mathrm{Re}(z_G)=\\dfrac{${a}\\times ${texQp(A.x)}+${b}\\times ${texQp(B.x)}}{${a + b}}=${texQ(reG)}$.`,
    solution: ascQ(reG),
    fausse: ascQ(add(reG, q(1))),
  };
};

/** Application : affixe de G pour trois points. */
const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 67 + 11);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const c = entierEntre(r, -1, 3);
  const A = pt(entierEntre(r, -5, 0), entierEntre(r, -4, 4));
  const B = pt(entierEntre(r, 1, 6), entierEntre(r, -4, 4));
  const C = pt(entierEntre(r, -3, 4), entierEntre(r, -5, 5));
  const R = calculerE14({ A, B, C, a: q(a), b: q(b), c: q(c) });
  const zG = R.zG!;
  return {
    niveau: 3,
    enonce: `Application. Les points A, B, C ont pour affixes $z_A=${aff(A)}$, $z_B=${aff(B)}$, $z_C=${aff(C)}$ et pour coefficients $${a}$, $${b}$, $${c}$. Donne l'affixe de leur barycentre G sous la forme $(\\text{partie réelle}\\,;\\,\\text{partie imaginaire})$.`,
    saisie: { type: "texte", placeholder: "(Re ; Im)" },
    verifier: verifPoint(pt(zG.re, zG.im), "Calcule $\\sum\\alpha_iz_i$ en séparant partie réelle et partie imaginaire, puis divise chacune par $S=\\alpha+\\beta+\\gamma$."),
    indices: [`La somme des coefficients est $S=${a + b + c}$.`, `La somme pondérée est $\\sum\\alpha_iz_i=${texC(R.somme.re, R.somme.im)}$.`],
    correction: `$S=${a + b + c}$ et $\\sum\\alpha_iz_i=${texC(R.somme.re, R.somme.im)}$, donc $z_G=\\dfrac{1}{${a + b + c}}\\left(${texC(R.somme.re, R.somme.im)}\\right)=${texC(zG.re, zG.im)}$.`,
    solution: ascPt(pt(zG.re, zG.im)),
    fausse: ascPt(pt(add(zG.re, q(1)), zG.im)),
  };
};

/** Application (manipulation) : régler la partie imaginaire de z_C. */
const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 23 + 7);
  const A = pt(entierEntre(r, -4, 0), entierEntre(r, -4, 4));
  const B = pt(entierEntre(r, 1, 5), entierEntre(r, -4, 4));
  const xC = entierEntre(r, -3, 3);
  const yC = entierEntre(r, -4, 4);
  const base = { A, B, a: q(1), b: q(1), c: q(2) };
  const solutionP: P = { ...base, C: pt(xC, yC) };
  const cible = calculerE14(solutionP).zG!.im;
  const preset: P = { ...base, C: pt(xC, yC + 2) };
  return {
    niveau: 4,
    enonce: `Application (manipulation). Les points A et B ont pour affixes $z_A=${aff(A)}$ et $z_B=${aff(B)}$ ; les coefficients sont $1$, $1$ et $2$ ; le point C a pour partie réelle $${xC}$. Règle la partie imaginaire de $z_C$ pour que la partie imaginaire de $z_G$ vaille $${texQ(cible)}$.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["La partie imaginaire de $z_G$ est $\\dfrac{y_A+y_B+2y_C}{4}$.", "Écris l'équation $\\dfrac{y_A+y_B+2y_C}{4}=$ valeur demandée, puis résous-la pour $y_C$."],
    correction: `$\\dfrac{${texQp(A.y)}+${texQp(B.y)}+2y_C}{4}=${texQ(cible)}$ donne $y_C=${yC}$.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Règle la partie imaginaire de $z_C$ (déplacement du point sur la même verticale ou champ numérique), puis appuie sur « Vérifier ».",
      verifier: (pp2) => {
        const intacts = egalPt(pp2.A, A) && egalPt(pp2.B, B) && egal(pp2.C.x, q(xC)) && egal(pp2.a, q(1)) && egal(pp2.b, q(1)) && egal(pp2.c, q(2));
        if (!intacts) return rate("Garde A, B, les coefficients et la partie réelle de $z_C$ : seule la partie imaginaire de $z_C$ doit changer.");
        const R = calculerE14(pp2);
        return R.zG !== null && egal(R.zG.im, cible) ? bravo(`La partie imaginaire de $z_G$ vaut $${texQ(cible)}$.`) : rate("La partie imaginaire de $z_G$ n'est pas celle demandée. Lis-la dans la lecture et ajuste $y_C$ (elle augmente quand $y_C$ augmente).");
      },
      solutionP,
      fausseP: preset,
    },
  };
};

/** Raisonnement : retrouver un coefficient à partir de la partie réelle de z_G. */
const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 89 + 19);
  const beta = [2, 3, 4, 5, -2, -3][entierEntre(r, 0, 5)];
  const A = pt(entierEntre(r, -5, -1), entierEntre(r, -3, 3));
  const B = pt(entierEntre(r, 1, 5), entierEntre(r, -3, 3));
  const reG = div(add(A.x, mul2(q(beta), B.x)), q(1 + beta));
  return {
    niveau: 5,
    enonce: `Raisonnement. Les points A et B ont pour affixes $z_A=${aff(A)}$ et $z_B=${aff(B)}$. Le coefficient de A est $1$ ; celui de B est un nombre $\\beta$ inconnu avec $\\beta\\neq -1$. La partie réelle de l'affixe du barycentre G vaut $${texQ(reG)}$. Quelle est la valeur de $\\beta$ ?`,
    saisie: { type: "texte", placeholder: "valeur de β" },
    verifier: verifQ(q(beta), "Écris $\\dfrac{x_A+\\beta x_B}{1+\\beta}=$ valeur donnée, multiplie en croix, puis isole $\\beta$."),
    indices: ["Seule la partie réelle de $z_G$ est utile : $\\mathrm{Re}(z_G)=\\dfrac{x_A+\\beta x_B}{1+\\beta}$.", "Multiplie par $1+\\beta$ et regroupe les termes en $\\beta$."],
    correction: `En multipliant par $1+\\beta$ : $${texQ(A.x)}+${texQp(B.x)}\\beta=${texQp(reG)}\\left(1+\\beta\\right)$, donc $\\beta\\left(${texQ(B.x)}-${texQp(reG)}\\right)=${texQ(reG)}-${texQp(A.x)}$ et $\\beta=${beta}$.`,
    solution: String(beta),
    fausse: String(beta + 1),
  };
};

/** Produit de deux rationnels (local, pour la lisibilité). */
function mul2(a: Q, b: Q): Q {
  return q(a.n * b.n, a.d * b.d);
}

export const SPEC: ExperienceSpec29<P> = {
  id: "plan-complexe",
  objectif: "Place trois points pondérés dans le plan complexe, lis leurs affixes et calcule l'affixe de leur barycentre $z_G=\\dfrac{\\sum\\alpha_iz_i}{S}$ ; compare avec le calcul en coordonnées cartésiennes.",
  defaut: DEF,
  exemples: [
    { libelle: "Isobarycentre", p: DEF },
    { libelle: "Deux points (1 et 3)", p: { A: pt(1, 2), B: pt(4, 6), C: pt(0, 0), a: q(1), b: q(3), c: q(0) } },
    { libelle: "Un coefficient négatif", p: { A: pt(-3, 0), B: pt(3, 0), C: pt(0, 4), a: q(3), b: q(2), c: q(-1) } },
    { libelle: "Cas limite : somme nulle", p: { A: pt(-3, 1), B: pt(3, 2), C: pt(0, -3), a: q(1), b: q(1), c: q(-2) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi4],
  decouvrir: {
    notion: "Dans le plan complexe, un point $M(x\\,;y)$ a pour affixe $z_M=x+iy$. Si $S=\\sum\\alpha_i\\neq 0$, le barycentre G a pour affixe $z_G=\\dfrac{\\sum\\alpha_iz_i}{S}$ : c'est la formule cartésienne écrite avec des affixes.",
    situation: "Trois points d'affixes modifiables, avec des coefficients réels. L'axe horizontal est l'axe des parties réelles (Re), l'axe vertical celui des parties imaginaires (Im).",
    observer: [
      "La partie réelle de $z_G$ est l'abscisse de G, la partie imaginaire est son ordonnée.",
      "Multiplier une affixe par un coefficient réel multiplie ses deux parties : le vecteur $\\alpha\\overrightarrow{OA}$ a pour affixe $\\alpha z_A$.",
      "Si $S=0$, la formule demande de diviser par $0$ : il n'y a pas d'affixe de G.",
    ],
    conclusion: "$z_G=\\dfrac{\\sum\\alpha_iz_i}{\\sum\\alpha_i}$ : on calcule la moyenne pondérée des affixes, partie réelle et partie imaginaire séparément, comme avec les coordonnées.",
  },
};

export default function E14(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
