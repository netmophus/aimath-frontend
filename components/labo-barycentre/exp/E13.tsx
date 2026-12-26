"use client";

import { useMemo } from "react";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { Bouton } from "@/components/labo-moivre/ui";
import { barycentre, egalPt, pt, sommeCoeffs, type PP, type Pt } from "@/lib/barycentre29/moteur";
import { etiquetteCoeff, texPt, texSomme } from "@/lib/barycentre29/outils";
import { COUL29, COULEURS_POINTS_B29, FORMES_POINTS_B29, MAX_POINTS_B29, NOMS_POINTS_B29 } from "@/lib/barycentre29/registre";
import { add, ascQ, decQ, egal, estNul, mul, q, signe, somme, txtQ, texQ, texQp, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, ChampQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Segment29, Texte29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : 2 à 6 points pondérés (coordonnées et coefficients exacts). */
interface P {
  pts: Pt[];
  a: Q[];
}

const MIN_PTS = 2;
const POS_DEFAUT: Pt[] = [pt(-4, 1), pt(3, 4), pt(2, -3), pt(-3, -3), pt(5, 1), pt(0, 5)];
const config = (a: number[], pts: Pt[] = POS_DEFAUT): P => ({ pts: pts.slice(0, a.length), a: a.map((x) => q(x)) });
const DEF: P = config([1, 2, 1], [pt(-4, 1), pt(3, 4), pt(2, -3)]);

export interface LigneE13 {
  nom: string;
  x: Q;
  y: Q;
  a: Q;
  ax: Q;
  ay: Q;
}
export interface ResultatE13 {
  ps: PP[];
  lignes: LigneE13[];
  S: Q;
  sx: Q;
  sy: Q;
  /** Coordonnées de G (null si S = 0). */
  G: Pt | null;
}

/** Tableau de calcul exact : produits αx et αy, sommes, coordonnées de G (formules du cours, partie 14). */
export function calculerE13(p: P): ResultatE13 {
  const ps: PP[] = p.pts.map((c, i) => ({ nom: NOMS_POINTS_B29[i], x: c.x, y: c.y, a: p.a[i] }));
  const lignes = ps.map((c) => ({ nom: c.nom, x: c.x, y: c.y, a: c.a, ax: mul(c.a, c.x), ay: mul(c.a, c.y) }));
  const S = sommeCoeffs(ps);
  const sx = somme(lignes.map((l) => l.ax));
  const sy = somme(lignes.map((l) => l.ay));
  const b = barycentre(ps);
  return { ps, lignes, S, sx, sy, G: b.type === "unique" ? b.G : null };
}

const joindre = (termes: string[]): string => termes.join("+");

function Vue({ p, setP, etape }: PropsVue<P>) {
  const r = useMemo(() => calculerE13(p), [p]);
  const libre = etape === null;
  const e = etape ?? 99;
  const projections = libre || e >= 3;
  const montrerG = (libre || e >= 5) && r.G !== null;
  const points = [
    ...r.ps.map((c, i) => ({ id: `P${i}`, p: pt(c.x, c.y), couleur: COULEURS_POINTS_B29[i], etiquette: etiquetteCoeff(c.nom, c.a), forme: FORMES_POINTS_B29[i], deplacable: libre })),
    ...(montrerG && r.G ? [{ id: "G", p: r.G, couleur: COUL29.G, etiquette: `G (${decQ(r.G.x, 2)} ; ${decQ(r.G.y, 2)})`, forme: "etoile" as const, gros: true }] : []),
  ];
  const suivis = [...r.ps, ...(r.G ? [r.G] : [])];
  return (
    <Plan29
      etiquette="Figure : repère cartésien, points pondérés et barycentre G"
      points={points}
      suivis={suivis}
      onDeplacer={(id, np) => {
        if (!id.startsWith("P")) return;
        const i = Number(id.slice(1));
        setP({ ...p, pts: p.pts.map((c, j) => (j === i ? np : c)) });
      }}
      reinit={`${libre}-${p.pts.length}`}
      dessous={(o) => (
        <>
          {projections &&
            r.ps.map((c, i) => (
              <g key={i}>
                <Segment29 o={o} de={pt(c.x, c.y)} vers={pt(c.x, 0)} couleur={COULEURS_POINTS_B29[i]} pointille epaisseur={1} />
                <Segment29 o={o} de={pt(c.x, c.y)} vers={pt(0, c.y)} couleur={COULEURS_POINTS_B29[i]} pointille epaisseur={1} />
              </g>
            ))}
          {montrerG && r.G && (
            <>
              <Segment29 o={o} de={r.G} vers={pt(r.G.x, 0)} couleur={COUL29.G} pointille epaisseur={2} />
              <Segment29 o={o} de={r.G} vers={pt(0, r.G.y)} couleur={COUL29.G} pointille epaisseur={2} />
              <Texte29 o={o} p={pt(r.G.x, 0)} texte={`xG = ${decQ(r.G.x, 2)}`} couleur={COUL29.G} dx={4} dy={-6} />
              <Texte29 o={o} p={pt(0, r.G.y)} texte={`yG = ${decQ(r.G.y, 2)}`} couleur={COUL29.G} dx={6} dy={-5} />
            </>
          )}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "Points A, B, C… (formes différentes), coefficient entre parenthèses" },
            { couleur: COUL29.G, texte: "G (étoile) : coordonnées lues sur les axes (pointillés verts)" },
          ]}
        />
      }
    />
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const n = p.pts.length;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => setP({ pts: [...p.pts, POS_DEFAUT[n]], a: [...p.a, q(1)] })} disabled={n >= MAX_POINTS_B29}>
          Ajouter un point
        </Bouton>
        <Bouton onClick={() => setP({ pts: p.pts.slice(0, -1), a: p.a.slice(0, -1) })} disabled={n <= MIN_PTS}>
          Retirer le dernier point
        </Bouton>
      </div>
      {p.pts.map((c, i) => (
        <fieldset key={i} className="m-0 flex min-w-0 flex-wrap items-end gap-2 rounded-lg border border-fh-sable bg-white px-2 pb-2 pt-1">
          <legend className="px-1 text-xs font-bold" style={{ color: COULEURS_POINTS_B29[i] }}>
            Point {NOMS_POINTS_B29[i]}
          </legend>
          <ChampQ etiquette={`Coefficient de ${NOMS_POINTS_B29[i]}`} valeur={p.a[i]} min={-50} max={50} largeur="w-20" onChange={(a) => setP({ ...p, a: p.a.map((x, j) => (j === i ? a : x)) })} />
          <ChampPoint nom={`Coordonnées de ${NOMS_POINTS_B29[i]}`} valeur={c} onChange={(np) => setP({ ...p, pts: p.pts.map((x, j) => (j === i ? np : x)) })} />
        </fieldset>
      ))}
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace les points à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape leurs coordonnées et leurs coefficients (fractions acceptées : 1/2).</p>
    </div>
  );
}

const TH = "border-b border-fh-sable px-1.5 py-1 text-right font-bold";
const TD = "px-1.5 py-1 text-right tabular-nums";

function Lecture({ p }: { p: P }) {
  const r = useMemo(() => calculerE13(p), [p]);
  const lisible = (v: Q) => txtQ(v);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="max-w-full overflow-x-auto rounded-lg border border-fh-sable bg-white">
        <table className="w-full min-w-0 border-collapse text-xs text-fh-ardoise">
          <caption className="sr-only">Calcul des produits pondérés et des sommes</caption>
          <thead>
            <tr>
              <th scope="col" className={`${TH} text-left`}>Point</th>
              <th scope="col" className={TH}>x</th>
              <th scope="col" className={TH}>y</th>
              <th scope="col" className={TH}>α</th>
              <th scope="col" className={TH}>αx</th>
              <th scope="col" className={TH}>αy</th>
            </tr>
          </thead>
          <tbody>
            {r.lignes.map((l, i) => (
              <tr key={l.nom} className="border-b border-fh-sable/60">
                <th scope="row" className={`${TD} text-left font-bold`} style={{ color: COULEURS_POINTS_B29[i] }}>{l.nom}</th>
                <td className={TD}>{lisible(l.x)}</td>
                <td className={TD}>{lisible(l.y)}</td>
                <td className={TD}>{lisible(l.a)}</td>
                <td className={TD}>{lisible(l.ax)}</td>
                <td className={TD}>{lisible(l.ay)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-bold">
              <th scope="row" className={`${TD} text-left`}>Somme</th>
              <td className={TD} />
              <td className={TD} />
              <td className={TD}>{lisible(r.S)}</td>
              <td className={TD}>{lisible(r.sx)}</td>
              <td className={TD}>{lisible(r.sy)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      {r.G === null ? (
        <Alerte>La somme des coefficients vaut <b>0</b> : on ne peut pas diviser par S, donc les coordonnées de G n&apos;existent pas. Le système n&apos;a pas de barycentre. Modifie un coefficient pour que la somme ne soit plus nulle.</Alerte>
      ) : (
        <Resultats
          items={[
            { e: "Somme des coefficients", tex: `S=${texSomme(r.ps).tex}` },
            { e: "Abscisse de G", tex: `x_G=\\dfrac{\\sum\\alpha_ix_i}{S}=\\dfrac{${texQ(r.sx)}}{${texQ(r.S)}}=${texQ(r.G.x)}` },
            { e: "Ordonnée de G", tex: `y_G=\\dfrac{\\sum\\alpha_iy_i}{S}=\\dfrac{${texQ(r.sy)}}{${texQ(r.S)}}=${texQ(r.G.y)}` },
            { e: "Coordonnées de G", tex: `G${texPt(r.G)}` },
          ]}
        />
      )}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const r = calculerE13(p);
  const termes = (coord: "x" | "y") => joindre(r.lignes.map((l) => `${texQp(l.a)}\\times ${texQp(coord === "x" ? l.x : l.y)}`));
  const pose: Etape = {
    que: "On lit les coordonnées et le coefficient de chaque point.",
    pourquoi: "Dans un repère, un point pondéré est un triplet $(x_i\\,;\\,y_i\\,;\\,\\alpha_i)$.",
    obtient: `${r.ps.length} points pondérés.`,
    tex: [`G=\\mathrm{bar}\\{${r.ps.map((c) => `(${c.nom},${texQ(c.a)})`).join(",")}\\}`],
  };
  const somS: Etape = {
    que: "On calcule la somme des coefficients $S$.",
    pourquoi: "Le barycentre existe si et seulement si $S\\neq 0$ (définition).",
    obtient: estNul(r.S) ? "$S=0$ : il n'y a pas de barycentre." : `$S=${texQ(r.S)}\\neq 0$ : G existe.`,
    tex: [`S=${texSomme(r.ps).tex}`],
  };
  const produits: Etape = {
    que: "On calcule les produits $\\alpha_ix_i$ et $\\alpha_iy_i$ pour chaque point (colonnes du tableau).",
    pourquoi: "Ce sont les termes des deux sommes qui interviennent dans les formules de $x_G$ et $y_G$.",
    obtient: "Deux colonnes de produits.",
    tex: [`\\sum\\alpha_ix_i=${termes("x")}`, `\\sum\\alpha_iy_i=${termes("y")}`],
  };
  const sommes: Etape = {
    que: "On additionne chaque colonne.",
    pourquoi: "Les formules demandent les sommes $\\sum\\alpha_ix_i$ et $\\sum\\alpha_iy_i$.",
    obtient: `$\\sum\\alpha_ix_i=${texQ(r.sx)}$ et $\\sum\\alpha_iy_i=${texQ(r.sy)}$.`,
    tex: [`\\sum\\alpha_ix_i=${texQ(r.sx)}`, `\\sum\\alpha_iy_i=${texQ(r.sy)}`],
  };
  if (r.G === null) {
    return [
      pose,
      somS,
      produits,
      sommes,
      { que: "On essaie de diviser par $S$.", pourquoi: "$x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$ suppose $S\\neq 0$.", obtient: "La division par $0$ est impossible : G n'existe pas. Le tableau reste valable, pas la conclusion." },
    ];
  }
  return [
    pose,
    somS,
    produits,
    sommes,
    {
      que: "On divise chaque somme par $S$.",
      pourquoi: "Formules de coordonnées du barycentre (cours, partie 14) : $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$ et $y_G=\\dfrac{\\sum\\alpha_iy_i}{S}$.",
      obtient: `$x_G=${texQ(r.G.x)}$ et $y_G=${texQ(r.G.y)}$.`,
      tex: [`x_G=\\dfrac{${texQ(r.sx)}}{${texQ(r.S)}}=${texQ(r.G.x)}`, `y_G=\\dfrac{${texQ(r.sy)}}{${texQ(r.S)}}=${texQ(r.G.y)}`],
    },
    { que: "On place G dans le repère.", pourquoi: "Un point est déterminé par ses coordonnées : on lit $x_G$ sur l'axe des abscisses, $y_G$ sur celui des ordonnées.", obtient: `$G${texPt(r.G)}$.`, tex: [`G${texPt(r.G)}`] },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const PG1 = config([1, 2, 1], [pt(-2, 1), pt(4, 3), pt(1, -3)]);
const PG2 = config([3, -1], [pt(0, 0), pt(4, 2)]);
const PG3 = config([2, 3, 0], [pt(-3, 1), pt(3, 5), pt(6, -4)]);
const G1 = calculerE13(PG1).G as Pt;
const signeXG2 = signe((calculerE13(PG2).G as Pt).x);

const guidees: Guidee29<P>[] = [
  {
    titre: "Moyenne pondérée des coordonnées",
    situation: "Trois points $A(-2\\,;1)$, $B(4\\,;3)$, $C(1\\,;-3)$ ont pour coefficients $1$, $2$, $1$.",
    preset: PG1,
    manipulation: "Lis le tableau : colonne $\\alpha x$, colonne $\\alpha y$, puis les sommes.",
    observation: "Comment l'abscisse de G se déduit-elle des abscisses des trois points et des coefficients ?",
    prediction: {
      enonce: "Quelles sont les coordonnées de G ? (écris $(x\\,;\\,y)$, fractions acceptées)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(G1, "Calcule $S$, puis $\\sum\\alpha_ix_i$ et $\\sum\\alpha_iy_i$, et divise chaque somme par $S$."),
      solution: ascPt(G1),
      fausse: ascPt({ x: add(G1.x, q(1)), y: G1.y }),
    },
    explication: "$S=1+2+1=4$, $\\sum\\alpha_ix_i=-2+8+1=7$ et $\\sum\\alpha_iy_i=1+6-3=4$. Donc $x_G=\\dfrac74$ et $y_G=1$.",
    conclusion: "Chaque coordonnée de G est la moyenne pondérée des coordonnées correspondantes : $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$.",
  },
  {
    titre: "Un coefficient négatif",
    situation: "Deux points $A(0\\,;0)$ et $B(4\\,;2)$ avec les coefficients $3$ et $-1$.",
    preset: PG2,
    manipulation: "Lis $\\sum\\alpha_ix_i$ dans le tableau avant de regarder la position de G.",
    observation: "Le point G est-il entre A et B ? De quel côté de l'axe des ordonnées se trouve-t-il ?",
    prediction: {
      enonce: "Avec ces coefficients, où se trouve G par rapport à l'axe des ordonnées ?",
      saisie: {
        type: "choix",
        options: [
          { id: "gauche", libelle: "À gauche de l'axe des ordonnées (abscisse négative)" },
          { id: "droite", libelle: "À droite de l'axe des ordonnées (abscisse positive)" },
          { id: "axe", libelle: "Sur l'axe des ordonnées (abscisse nulle)" },
        ],
      },
      verifier: verifChoix(signeXG2 < 0 ? "gauche" : signeXG2 > 0 ? "droite" : "axe", {
        gauche: "$x_G=\\dfrac{3\\times 0+(-1)\\times 4}{2}=-2$ est négatif.",
        droite: "Calcule $3\\times 0+(-1)\\times 4=-4$ : la somme est négative.",
        axe: "La somme $\\sum\\alpha_ix_i=-4$ n'est pas nulle.",
      }),
      solution: signeXG2 < 0 ? "gauche" : signeXG2 > 0 ? "droite" : "axe",
      fausse: signeXG2 < 0 ? "droite" : "gauche",
    },
    explication: "$S=3+(-1)=2$ et $\\sum\\alpha_ix_i=3\\times 0+(-1)\\times 4=-4$, donc $x_G=-2$. De même $y_G=-1$ : G est à l'extérieur du segment $[AB]$, du côté de A.",
    conclusion: "Les formules de coordonnées fonctionnent avec des coefficients négatifs, à condition que $S\\neq 0$.",
  },
  {
    titre: "Un coefficient nul",
    situation: "Trois points $A(-3\\,;1)$, $B(3\\,;5)$, $C(6\\,;-4)$ avec les coefficients $2$, $3$, $0$.",
    preset: PG3,
    manipulation: "Déplace $C$ dans le repère et regarde G.",
    observation: "G bouge-t-il quand $C$ se déplace ? Que valent les produits $\\alpha x$ et $\\alpha y$ de la ligne de $C$ ?",
    prediction: {
      enonce: "Quand on déplace $C$ (de coefficient $0$), que fait G ?",
      saisie: { type: "choix", options: [{ id: "fixe", libelle: "G ne bouge pas" }, { id: "bouge", libelle: "G bouge avec C" }] },
      verifier: verifChoix("fixe", { fixe: "La ligne de C contient $\\alpha x=0$ et $\\alpha y=0$ : C n'intervient pas dans les sommes.", bouge: "Les produits $0\\times x_C$ et $0\\times y_C$ valent $0$ quel que soit C." }),
      solution: "fixe",
      fausse: "bouge",
    },
    explication: "Pour $\\alpha_C=0$, les produits $\\alpha_Cx_C$ et $\\alpha_Cy_C$ sont nuls : $x_G=\\dfrac{2x_A+3x_B}{5}$, comme si C n'existait pas.",
    conclusion: "Un point de coefficient nul n'influence pas le barycentre.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const tirerPoints = (r: () => number, n: number): Pt[] => {
  const pts: Pt[] = [];
  while (pts.length < n) {
    const c = pt(entierEntre(r, -6, 6), entierEntre(r, -5, 5));
    if (!pts.some((d) => egalPt(c, d))) pts.push(c);
  }
  return pts;
};
const texteCoord = (c: Pt) => `(${texQ(c.x)}\\,;\\,${texQ(c.y)})`;

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 43 + 1);
  const pts = tirerPoints(r, 2);
  const a = [entierEntre(r, 1, 4), entierEntre(r, 1, 4)];
  const res = calculerE13(config(a, pts));
  const G = res.G as Pt;
  return {
    niveau: 1,
    enonce: `Découverte. Soit $A${texteCoord(pts[0])}$ et $B${texteCoord(pts[1])}$ avec les coefficients $\\alpha=${a[0]}$ et $\\beta=${a[1]}$. Calcule l'abscisse $x_G$ du barycentre G.`,
    saisie: { type: "texte", placeholder: "fraction ou décimal" },
    verifier: verifQ(G.x, "Calcule $\\alpha x_A+\\beta x_B$ puis divise par $\\alpha+\\beta$."),
    indices: ["Utilise $x_G=\\dfrac{\\alpha x_A+\\beta x_B}{\\alpha+\\beta}$.", `Ici $\\alpha+\\beta=${a[0] + a[1]}$.`],
    correction: `$x_G=\\dfrac{${a[0]}\\times ${texQp(pts[0].x)}+${a[1]}\\times ${texQp(pts[1].x)}}{${a[0] + a[1]}}=\\dfrac{${texQ(res.sx)}}{${a[0] + a[1]}}=${texQ(G.x)}$.`,
    solution: ascQ(G.x),
    fausse: ascQ(add(G.x, q(1))),
  };
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 79 + 17);
  const pts = tirerPoints(r, 3);
  const a = [entierEntre(r, 1, 4), entierEntre(r, 1, 4), entierEntre(r, -2, 4)];
  if (a[0] + a[1] + a[2] === 0) a[2] += 1;
  const res = calculerE13(config(a, pts));
  const G = res.G as Pt;
  return {
    niveau: 3,
    enonce: `Application. Soit $A${texteCoord(pts[0])}$, $B${texteCoord(pts[1])}$, $C${texteCoord(pts[2])}$ avec les coefficients $${a.join(",\\ ")}$. Donne les coordonnées de G sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(G, "Calcule $S$, $\\sum\\alpha_ix_i$ et $\\sum\\alpha_iy_i$ : fais attention aux signes."),
    indices: [`La somme des coefficients est $S=${a[0] + a[1] + a[2]}$.`, "Calcule $\\sum\\alpha_ix_i$ puis $\\sum\\alpha_iy_i$, et divise chacune par $S$."],
    correction: `$S=${a[0] + a[1] + a[2]}$, $\\sum\\alpha_ix_i=${texQ(res.sx)}$, $\\sum\\alpha_iy_i=${texQ(res.sy)}$. Donc $G${texPt(G)}$.`,
    solution: ascPt(G),
    fausse: ascPt({ x: G.x, y: add(G.y, q(1)) }),
  };
};

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 61 + 29);
  const A = pt(entierEntre(r, -3, 3), entierEntre(r, -3, 3));
  let dx = 2 * entierEntre(r, -2, 2);
  const dy = 2 * entierEntre(r, -2, 2);
  if (dx === 0 && dy === 0) dx = 2;
  const cible = pt(add(A.x, q(dx)), add(A.y, q(dy)));
  // α = 1, β = 2 : AG = (2/3)·AB, donc B = A + (3/2)·AG.
  const B = pt(add(A.x, q((3 * dx) / 2)), add(A.y, q((3 * dy) / 2)));
  const preset: P = { pts: [A, pt(add(A.x, q(1)), add(A.y, q(1)))], a: [q(1), q(2)] };
  const fixes = (p: P) => p.pts.length === 2 && egalPt(p.pts[0], A) && egal(p.a[0], q(1)) && egal(p.a[1], q(2));
  return {
    niveau: 5,
    enonce: `Raisonnement (manipulation). Les points $A${texteCoord(A)}$ (à ne pas déplacer) et B portent les coefficients $\\alpha=1$ et $\\beta=2$. Place B pour que le barycentre G de $\\{(A,1),(B,2)\\}$ ait pour coordonnées $${texteCoord(cible)}$.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["Utilise $\\overrightarrow{AG}=\\dfrac{\\beta}{\\alpha+\\beta}\\overrightarrow{AB}$ avec $\\dfrac{\\beta}{\\alpha+\\beta}=\\dfrac23$.", "Isole $\\overrightarrow{AB}=\\dfrac32\\overrightarrow{AG}$ et calcule les coordonnées de B."],
    correction: `$\\overrightarrow{AG}=\\dfrac23\\overrightarrow{AB}$ donne $\\overrightarrow{AB}=\\dfrac32\\overrightarrow{AG}$, donc $B${texteCoord(B)}$ : on vérifie $x_G=\\dfrac{1\\times ${texQp(A.x)}+2\\times ${texQp(B.x)}}{3}=${texQ(cible.x)}$.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Déplace B dans le repère, ou tape ses coordonnées, puis appuie sur « Vérifier ». Ne modifie ni A ni les coefficients.",
      verifier: (p) => {
        if (!fixes(p)) return rate("Le point A et les coefficients $\\alpha=1$, $\\beta=2$ doivent rester inchangés : place seulement B.");
        const res = calculerE13(p);
        if (res.G && egalPt(res.G, cible)) return bravo("Le barycentre obtenu a bien les coordonnées demandées.");
        return rate("Le barycentre G n'a pas les coordonnées demandées. Rappelle-toi que $\\overrightarrow{AG}=\\dfrac23\\overrightarrow{AB}$ : G est aux deux tiers du chemin de A vers B.");
      },
      solutionP: { ...preset, pts: [A, B] },
      fausseP: { ...preset, pts: [A, pt(add(B.x, q(1)), B.y)] },
    },
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "coordonnees",
  objectif: "Dans un repère, calcule les coordonnées du barycentre G de plusieurs points pondérés avec les formules $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$ et $y_G=\\dfrac{\\sum\\alpha_iy_i}{S}$, en suivant le tableau de calcul.",
  defaut: DEF,
  exemples: [
    { libelle: "Trois points, coefficients 1, 2, 1", p: DEF },
    { libelle: "Isobarycentre de quatre points", p: config([1, 1, 1, 1], [pt(-4, 1), pt(3, 4), pt(2, -3), pt(-3, -3)]) },
    { libelle: "Un coefficient négatif", p: config([3, -1, 2], [pt(-4, 1), pt(3, 4), pt(2, -3)]) },
    { libelle: "Cas limite : somme nulle", p: config([2, -3, 1], [pt(-4, 1), pt(3, 4), pt(2, -3)]) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3],
  decouvrir: {
    notion: "Dans un repère, si $S=\\sum\\alpha_i\\neq 0$, le barycentre G des points $A_i(x_i\\,;y_i)$ pondérés par $\\alpha_i$ a pour coordonnées $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$ et $y_G=\\dfrac{\\sum\\alpha_iy_i}{S}$.",
    situation: "Un repère, des points pondérés que tu peux déplacer, et un tableau qui détaille les produits $\\alpha_ix_i$, $\\alpha_iy_i$ et leurs sommes.",
    observer: [
      "Chaque coordonnée de G est une moyenne pondérée des coordonnées des points.",
      "Un point de coefficient nul n'a aucune influence sur G.",
      "Si $S=0$, les formules n'ont pas de sens : G n'existe pas.",
    ],
    conclusion: "Les coordonnées de G s'obtiennent avec deux divisions par la même somme $S$ ; il faut donc toujours vérifier $S\\neq 0$ avant de calculer.",
  },
};

export default function E13(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
