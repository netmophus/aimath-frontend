"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { Bouton } from "@/components/labo-moivre/ui";
import { barycentre, egalPt, fois, plus, pt, relationBarycentrique, vec, type PP, type Pt } from "@/lib/barycentre29/moteur";
import { COUL29, COULEURS_POINTS_B29, FORMES_POINTS_B29, MAX_POINTS_B29, NOMS_POINTS_B29 } from "@/lib/barycentre29/registre";
import { add, ascQ, decQ, div, egal, estNul, mul, q, signe, somme, texQ, texQp, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29, Polygone29, Segment29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Un point pondéré : position et coefficient (le nom se déduit du rang : A, B, C…). */
export interface PointPondere {
  P: Pt;
  a: Q;
}
/** Paramètres : la liste des points pondérés (de 2 à `MAX_POINTS_B29`). */
interface P {
  pts: PointPondere[];
}

const MIN_POINTS = 2;
const POSITIONS_NEUVES: Pt[] = [pt(-4, -2), pt(4, -2), pt(0, 4), pt(-5, 3), pt(5, 3), pt(0, -4)];
const NOM_FORME = { rond: "rond", carre: "carré", triangle: "triangle", losange: "losange", croix: "croix", etoile: "étoile" } as const;

const mk = (liste: Array<[number | Q, number | Q, number | Q]>): P => ({
  pts: liste.map(([x, y, a]) => ({ P: pt(x, y), a: typeof a === "number" ? q(a) : a })),
});

const DEF: P = mk([[-5, -2, 1], [3, -3, 2], [5, 3, 1], [-2, 5, 2]]);

/** Système de points pondérés du moteur. */
export const systeme = (p: P): PP[] => p.pts.map((x, i) => ({ nom: NOMS_POINTS_B29[i] ?? `P${i + 1}`, ...x.P, a: x.a }));

/** Analyse : somme, numérateurs, barycentre et décompte des signes. Aucun barycentre fictif si S = 0. */
export function analyser(p: P) {
  const ps = systeme(p);
  const b = barycentre(ps);
  const S = somme(p.pts.map((x) => x.a));
  const Nx = somme(p.pts.map((x) => mul(x.a, x.P.x)));
  const Ny = somme(p.pts.map((x) => mul(x.a, x.P.y)));
  const G = b.type === "unique" ? b.G : null;
  const nb = (f: (a: Q) => boolean) => p.pts.filter((x) => f(x.a)).length;
  return { S, Nx, Ny, G, type: b.type, positifs: nb((a) => signe(a) > 0), negatifs: nb((a) => signe(a) < 0), nuls: nb((a) => estNul(a)) };
}

const nom = (i: number) => NOMS_POINTS_B29[i] ?? `P${i + 1}`;
const etiq = (i: number, a: Q) => `${nom(i)} (${decQ(a, 2)})`;
const texSommeCoeffs = (p: P) => p.pts.map((x, i) => (i === 0 ? texQ(x.a) : `+${texQp(x.a)}`)).join("");

function Vue({ p, setP, etape }: PropsVue<P>) {
  const { G, S } = analyser(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const montrerG = (libre || e >= 4) && G !== null;
  const montrerVecteurs = e >= 5 && !libre && G !== null && !estNul(S);
  const suivis = [...p.pts.map((x) => x.P), ...(G ? [G] : [])];
  return (
    <Plan29
      etiquette="Figure : les points pondérés et leur barycentre G"
      points={[
        ...p.pts.map((x, i) => ({
          id: `P${i}`,
          p: x.P,
          couleur: COULEURS_POINTS_B29[i % COULEURS_POINTS_B29.length],
          etiquette: etiq(i, x.a),
          forme: FORMES_POINTS_B29[i % FORMES_POINTS_B29.length],
          deplacable: libre,
        })),
        ...(montrerG && G ? [{ id: "G", p: G, couleur: COUL29.G, etiquette: "G", forme: "etoile" as const, gros: true }] : []),
      ]}
      suivis={suivis}
      onDeplacer={(id, np) => setP({ pts: p.pts.map((x, i) => (`P${i}` === id ? { ...x, P: np } : x)) })}
      reinit={`${libre}-${p.pts.length}`}
      dessous={(o) => (
        <>
          {p.pts.length >= 3 && <Polygone29 o={o} sommets={p.pts.map((x) => x.P)} couleur={COUL29.aux} remplissage={0.05} epaisseur={1} />}
          {montrerG && G && p.pts.map((x, i) => <Segment29 key={i} o={o} de={G} vers={x.P} couleur={COUL29.aux} pointille epaisseur={1} />)}
          {montrerVecteurs && G && p.pts.map((x, i) => (
            <Fleche29 key={i} o={o} de={G} vers={plus(G, fois(x.a, vec(G, x.P)))} couleur={COULEURS_POINTS_B29[i % COULEURS_POINTS_B29.length]} epaisseur={2} etiquette={`${decQ(x.a, 2)}·G${nom(i)}`} />
          ))}
        </>
      )}
      enfant={
        <Legende
          items={[
            ...p.pts.map((_, i) => ({ couleur: COULEURS_POINTS_B29[i % COULEURS_POINTS_B29.length], texte: `${nom(i)} (${NOM_FORME[FORMES_POINTS_B29[i % FORMES_POINTS_B29.length]]})` })),
            { couleur: COUL29.G, texte: "G (étoile) : le barycentre" },
          ]}
        />
      }
    />
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const n = p.pts.length;
  const maj = (i: number, f: (x: PointPondere) => PointPondere) => setP({ pts: p.pts.map((x, k) => (k === i ? f(x) : x)) });
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Bouton onClick={() => setP({ pts: [...p.pts, { P: POSITIONS_NEUVES[n % POSITIONS_NEUVES.length], a: q(1) }] })} disabled={n >= MAX_POINTS_B29}>
          Ajouter un point
        </Bouton>
        <span className="text-xs text-fh-ardoise/70">{n} points sur {MAX_POINTS_B29} au plus (minimum {MIN_POINTS}).</span>
      </div>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        {p.pts.map((x, i) => (
          <fieldset key={i} className="m-0 flex min-w-0 flex-col gap-2 rounded-lg border border-fh-sable bg-white p-2">
            <legend className="px-1 text-sm font-bold" style={{ color: COULEURS_POINTS_B29[i % COULEURS_POINTS_B29.length] }}>
              Point {nom(i)} ({NOM_FORME[FORMES_POINTS_B29[i % FORMES_POINTS_B29.length]]})
            </legend>
            <CurseurQ etiquette={`Coefficient de ${nom(i)}`} valeur={x.a} min={-8} max={8} pas={q(1, 2)} onChange={(a) => maj(i, (y) => ({ ...y, a }))} />
            <ChampPoint nom={nom(i)} valeur={x.P} onChange={(P2) => maj(i, (y) => ({ ...y, P: P2 }))} />
            <Bouton onClick={() => setP({ pts: p.pts.filter((_, k) => k !== i) })} disabled={n <= MIN_POINTS}>
              Retirer {nom(i)}
            </Bouton>
          </fieldset>
        ))}
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace les points à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape leurs coordonnées. Les coefficients peuvent être positifs, négatifs, nuls ou fractionnaires.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const a = analyser(p);
  const noms = p.pts.map((_, i) => nom(i)).join(", ");
  if (a.G === null) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Alerte>
          La somme des coefficients vaut <b>0</b> : il n&apos;y a pas de barycentre pour {noms}. On ne peut pas diviser par 0, donc aucun point G n&apos;est défini. Ce cas est étudié dans l&apos;expérience 8 (« Que se passe-t-il lorsque la somme est nulle ? »). Modifie un coefficient pour retrouver G.
        </Alerte>
        <Resultats items={[{ e: "Somme des coefficients", tex: `S=${texSommeCoeffs(p)}=${texQ(a.S)}` }]} />
      </div>
    );
  }
  const rel = relationBarycentrique(systeme(p));
  return (
    <Resultats
      items={[
        { e: "Somme des coefficients", tex: `S=${texSommeCoeffs(p)}=${texQ(a.S)}` },
        { e: "Abscisse de G", tex: `x_G=\\dfrac{\\sum\\alpha_ix_i}{S}=\\dfrac{${texQ(a.Nx)}}{${texQ(a.S)}}=${texQ(a.G.x)}` },
        { e: "Ordonnée de G", tex: `y_G=\\dfrac{\\sum\\alpha_iy_i}{S}=\\dfrac{${texQ(a.Ny)}}{${texQ(a.S)}}=${texQ(a.G.y)}` },
        { e: "Relation barycentrique", tex: `\\sum\\alpha_i\\overrightarrow{GA_i}=\\left(${texQ(rel?.vecteur.x ?? q(0))}\\,;\\,${texQ(rel?.vecteur.y ?? q(0))}\\right)=\\vec{0}` },
        { e: "Nature des coefficients", noeud: <span className="text-sm">{a.positifs} positif(s), {a.negatifs} négatif(s), {a.nuls} nul(s)</span> },
      ]}
    />
  );
}

function etapes(p: P): Etape[] {
  const a = analyser(p);
  const n = p.pts.length;
  const noms = p.pts.map((_, i) => nom(i)).join(", ");
  const depart: Etape = { que: `On pose les ${n} points pondérés ${noms}.`, pourquoi: "Un barycentre se définit à partir de points munis de coefficients.", obtient: `${n} points et leurs coefficients $\\alpha_i$.` };
  if (a.G === null) {
    return [
      depart,
      { que: "On calcule la somme des coefficients.", pourquoi: "Le barycentre existe si et seulement si $S=\\sum\\alpha_i\\neq 0$ (définition).", obtient: "La somme vaut $0$.", tex: [`S=${texSommeCoeffs(p)}=0`] },
      { que: "On essaie d'écrire $\\overrightarrow{OG}=\\dfrac{1}{S}\\sum\\alpha_i\\overrightarrow{OA_i}$.", pourquoi: "La formule suppose de diviser par $S$.", obtient: "La division par $0$ est impossible : il n'y a pas de point G." },
      { que: "On modifie un coefficient.", pourquoi: "Il suffit que la somme ne soit plus nulle.", obtient: "Le barycentre G réapparaît." },
      { que: "On conclut.", pourquoi: "La condition d'existence est $S\\neq 0$.", obtient: "Toujours calculer la somme avant de chercher G (voir l'expérience 8)." },
    ];
  }
  return [
    depart,
    { que: "On calcule la somme des coefficients.", pourquoi: "Le barycentre existe si et seulement si $S\\neq 0$ (définition).", obtient: `$S=${texQ(a.S)}\\neq 0$ : G existe.`, tex: [`S=${texSommeCoeffs(p)}=${texQ(a.S)}`] },
    {
      que: "On calcule $\\sum\\alpha_ix_i$ et $\\sum\\alpha_iy_i$.",
      pourquoi: "Ce sont les coordonnées du vecteur $\\sum\\alpha_i\\overrightarrow{OA_i}$, l'origine O du repère servant de point de départ.",
      obtient: `$\\sum\\alpha_ix_i=${texQ(a.Nx)}$ et $\\sum\\alpha_iy_i=${texQ(a.Ny)}$.`,
      tex: [`\\sum\\alpha_ix_i=${texQ(a.Nx)}`, `\\sum\\alpha_iy_i=${texQ(a.Ny)}`],
    },
    { que: "On divise par $S$.", pourquoi: "Formule $\\overrightarrow{OG}=\\dfrac{1}{S}\\sum\\alpha_i\\overrightarrow{OA_i}$ (cours, partie 7).", obtient: `$G\\left(${texQ(a.G.x)}\\,;\\,${texQ(a.G.y)}\\right)$.`, tex: [`x_G=\\dfrac{${texQ(a.Nx)}}{${texQ(a.S)}}=${texQ(a.G.x)}`, `y_G=\\dfrac{${texQ(a.Ny)}}{${texQ(a.S)}}=${texQ(a.G.y)}`] },
    { que: "On trace les vecteurs pondérés $\\alpha_i\\overrightarrow{GA_i}$ issus de G.", pourquoi: "Définition : G est le point tel que $\\sum\\alpha_i\\overrightarrow{GA_i}=\\vec{0}$.", obtient: "Mis bout à bout, ces vecteurs se referment : leur somme est nulle.", tex: ["\\sum\\alpha_i\\overrightarrow{GA_i}=\\vec{0}"] },
    { que: "On conclut.", pourquoi: "Tant que $S\\neq 0$, un seul point G convient, quels que soient les signes des coefficients.", obtient: "Le barycentre de n points est unique ; les coefficients négatifs, nuls ou fractionnaires sont acceptés." },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Un coefficient nul",
    situation: "Les points $A(-4\\,;-2)$, $B(4\\,;-2)$ et $C(0\\,;4)$ portent le coefficient $1$ ; le point $D(6\\,;6)$ porte le coefficient $0$.",
    preset: mk([[-4, -2, 1], [4, -2, 1], [0, 4, 1], [6, 6, 0]]),
    manipulation: "Déplace D à plusieurs endroits sans toucher à son coefficient, puis donne-lui le coefficient $1$.",
    observation: "Le point D influence-t-il G quand son coefficient est nul ? Et quand il vaut $1$ ?",
    prediction: {
      enonce: "Avec le coefficient $0$ pour D, quelles sont les coordonnées de G ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(0, 0), "Un terme de coefficient nul ne change ni la somme $S$, ni les sommes $\\sum\\alpha_ix_i$ et $\\sum\\alpha_iy_i$."),
      solution: "(0 ; 0)",
      fausse: "(1 ; 2)",
    },
    explication: "$S=1+1+1+0=3$, $\\sum\\alpha_ix_i=-4+4+0+0=0$ et $\\sum\\alpha_iy_i=-2-2+4+0=0$ : G est l'origine. Le point D, de coefficient nul, ne compte pas.",
    conclusion: "Un point de coefficient nul n'a aucune influence sur le barycentre.",
  },
  {
    titre: "Un coefficient qui domine",
    situation: "Les points $A(-3\\,;0)$, $B(3\\,;0)$ et $C(0\\,;6)$ portent d'abord le coefficient $1$ chacun.",
    preset: mk([[-3, 0, 1], [3, 0, 1], [0, 6, 1]]),
    manipulation: "Règle le coefficient de C sur $4$ avec le curseur ou le champ numérique, en laissant les autres à $1$.",
    observation: "Dans quelle direction G se déplace-t-il quand le coefficient de C augmente ?",
    prediction: {
      enonce: "Avec les coefficients $1$, $1$ et $4$, quelles sont les coordonnées de G ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(0, 4), "Calcule d'abord $S=1+1+4$, puis $\\sum\\alpha_iy_i$, et divise."),
      solution: "(0 ; 4)",
      fausse: "(0 ; 2)",
    },
    explication: "$S=6$ ; $\\sum\\alpha_ix_i=-3+3+0=0$ et $\\sum\\alpha_iy_i=0+0+4\\times 6=24$, donc $G\\left(0\\,;\\,\\dfrac{24}{6}\\right)=(0\\,;4)$. G s'est rapproché de C.",
    conclusion: "Plus le coefficient d'un point est grand par rapport aux autres, plus G s'en rapproche.",
  },
  {
    titre: "Un coefficient négatif parmi quatre",
    situation: "Les sommets du carré $A(-4\\,;0)$, $B(4\\,;0)$, $C(4\\,;4)$, $D(-4\\,;4)$ portent les coefficients $1$, $1$, $1$ et $-1$.",
    preset: mk([[-4, 0, 1], [4, 0, 1], [4, 4, 1], [-4, 4, -1]]),
    manipulation: "Change le coefficient de D : mets $-1$, puis $-2$, puis $0$, et regarde ce qui arrive à G.",
    observation: "Que se passe-t-il pour le coefficient $-2$ ? Où est G quand le coefficient de D vaut $-1$ ?",
    prediction: {
      enonce: "Avec les coefficients $1$, $1$, $1$ et $-1$, quelles sont les coordonnées de G ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(4, 0), "Calcule $S=1+1+1-1$, puis $\\sum\\alpha_ix_i$ et $\\sum\\alpha_iy_i$ en gardant les signes."),
      solution: "(4 ; 0)",
      fausse: "(0 ; 2)",
    },
    explication: "$S=2$ ; $\\sum\\alpha_ix_i=-4+4+4-(-4)=8$ et $\\sum\\alpha_iy_i=0+0+4-4=0$, donc $G(4\\,;0)$, qui est le point B. Pour le coefficient $-2$, la somme vaut $1$ : G existe encore ; pour $-3$, elle vaut $0$ et G n'existe plus.",
    conclusion: "Les coefficients négatifs sont acceptés : seule compte la condition $S\\neq 0$.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const tp = (A: Pt) => `(${texQ(A.x)}\\,;\\,${texQ(A.y)})`;
const liste = (ps: PointPondere[]) => `\\{${ps.map((x, i) => `(${nom(i)},${texQ(x.a)})`).join(",")}\\}`;
const lieu = (ps: PointPondere[]) => ps.map((x, i) => `$${nom(i)}${tp(x.P)}$`).join(", ");

const choisirX = (r: () => number): number => [-2, -1, 1, 2][Math.floor(r() * 4)];

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 31 + 1);
  for (;;) {
    const n = entierEntre(r, 3, 4);
    const pts: PointPondere[] = Array.from({ length: n }, () => ({ P: pt(entierEntre(r, -4, 4), entierEntre(r, -4, 4)), a: q(entierEntre(r, -2, 10), 2) }));
    const S = somme(pts.map((x) => x.a));
    if (estNul(S)) continue;
    return {
      niveau: 1,
      enonce: `Découverte. On considère le système $${liste(pts)}$. Calcule la somme $S$ des coefficients.`,
      saisie: { type: "texte", placeholder: "fraction ou décimal" },
      verifier: verifQ(S, "Additionne tous les coefficients, en gardant leur signe."),
      indices: ["La somme $S$ est la somme des coefficients $\\alpha_i$, sans les coordonnées.", "Additionne les coefficients un par un : les fractions demandent un dénominateur commun."],
      correction: `$S=${texSommeCoeffs({ pts })}=${texQ(S)}$. Comme $S\\neq 0$, le barycentre existe.`,
      solution: ascQ(S),
      fausse: ascQ(add(S, q(1))),
    };
  }
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 57 + 5);
  for (;;) {
    const pts: PointPondere[] = Array.from({ length: 3 }, () => ({ P: pt(entierEntre(r, -5, 5), entierEntre(r, -5, 5)), a: q(entierEntre(r, -2, 4)) }));
    const a = analyser({ pts });
    if (a.G === null || pts.some((x) => estNul(x.a))) continue;
    const G = a.G;
    return {
      niveau: 3,
      enonce: `Application. Soit ${lieu(pts)}. Donne les coordonnées du barycentre G du système $${liste(pts)}$, sous la forme $(x\\,;\\,y)$.`,
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(G, "Calcule $S$, puis $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$ et $y_G=\\dfrac{\\sum\\alpha_iy_i}{S}$, en gardant le signe des coefficients."),
      indices: ["Commence par la somme des coefficients : c'est le dénominateur.", `Ici $S=${texQ(a.S)}$ ; calcule $\\sum\\alpha_ix_i$ puis $\\sum\\alpha_iy_i$.`],
      correction: `$S=${texQ(a.S)}$, $\\sum\\alpha_ix_i=${texQ(a.Nx)}$ et $\\sum\\alpha_iy_i=${texQ(a.Ny)}$, donc $G\\left(${texQ(G.x)}\\,;\\,${texQ(G.y)}\\right)$.`,
      solution: ascPt(G),
      fausse: ascPt({ x: add(G.x, q(1)), y: G.y }),
    };
  }
};

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 83 + 9);
  for (;;) {
    const trois: PointPondere[] = Array.from({ length: 3 }, () => ({ P: pt(entierEntre(r, -5, 5), entierEntre(r, -5, 5)), a: q(entierEntre(r, 1, 3)) }));
    const xD = choisirX(r);
    const D = pt(xD, entierEntre(r, -5, 5));
    const N = somme(trois.map((x) => mul(x.a, x.P.x)));
    if (estNul(N)) continue;
    const delta = div(mul(q(-1), N), q(xD));
    if (Math.abs(Number(delta.n) / Number(delta.d)) > 8) continue;
    const bon: P = { pts: [...trois, { P: D, a: delta }] };
    if (analyser(bon).G === null) continue;
    const preset: P = { pts: [...trois, { P: D, a: q(0) }] };
    return {
      niveau: 4,
      enonce: `Application (manipulation). Quatre points sont donnés : ${lieu(preset.pts)}, avec les coefficients $${trois.map((x) => texQ(x.a)).join("$, $")}$ pour A, B, C. Règle le coefficient de D pour que G soit sur l'axe des ordonnées (abscisse nulle).`,
      saisie: { type: "texte" },
      verifier: () => rate("Utilise la figure."),
      indices: ["G est sur l'axe des ordonnées quand $x_G=0$, c'est-à-dire quand $\\sum\\alpha_ix_i=0$.", "Écris $\\sum\\alpha_ix_i=0$ avec le coefficient de D inconnu, puis résous (le coefficient de D n'est pas nul)."],
      correction: `$\\sum\\alpha_ix_i=${texQ(N)}+\\delta\\times ${texQp(q(xD))}=0$ donne $\\delta=${texQ(delta)}$.`,
      solution: "",
      fausse: "",
      manip: {
        preset,
        consigne: "Règle le coefficient de D (curseur ou champ numérique) sans déplacer les points, puis appuie sur « Vérifier ».",
        verifier: (m) => {
          if (m.pts.length !== 4 || m.pts.some((x, i) => !egalPt(x.P, preset.pts[i].P))) return rate("Les points ont bougé ou leur nombre a changé : remets la figure comme au départ et ne modifie que le coefficient de D.");
          if (m.pts.slice(0, 3).some((x, i) => !egal(x.a, preset.pts[i].a))) return rate("Seul le coefficient de D doit changer.");
          const a = analyser(m);
          if (a.G === null) return rate("La somme des coefficients est nulle : G n'existe pas. Choisis une autre valeur.");
          return estNul(a.G.x) ? bravo("G est sur l'axe des ordonnées.") : rate("G n'est pas sur l'axe des ordonnées. Il faut que $\\sum\\alpha_ix_i=0$.");
        },
        solutionP: bon,
        fausseP: preset,
      },
    };
  }
};

const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 29 + 17);
  for (;;) {
    const trois: PointPondere[] = Array.from({ length: 3 }, () => ({ P: pt(entierEntre(r, -5, 5), entierEntre(r, -5, 5)), a: q(entierEntre(r, 1, 3)) }));
    const D = pt(entierEntre(r, -5, 5), entierEntre(r, -5, 5));
    const d0 = entierEntre(r, 1, 5);
    const pts = [...trois, { P: D, a: q(d0) }];
    const a = analyser({ pts });
    if (a.G === null || egal(a.G.x, D.x)) continue;
    const s0 = somme(trois.map((x) => x.a));
    const N = somme(trois.map((x) => mul(x.a, x.P.x)));
    return {
      niveau: 5,
      enonce: `Raisonnement. Soit ${lieu(pts)}. Le barycentre G du système $\\{(A,${texQ(trois[0].a)}),(B,${texQ(trois[1].a)}),(C,${texQ(trois[2].a)}),(D,\\delta)\\}$ a pour abscisse $x_G=${texQ(a.G.x)}$. Détermine le coefficient $\\delta$.`,
      saisie: { type: "texte", placeholder: "valeur de δ" },
      verifier: verifQ(q(d0), "Écris $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$ avec $\\delta$ dans la somme et dans $S$, multiplie par $S$, puis résous l'équation en $\\delta$."),
      indices: ["Écris $x_G\\times S=\\sum\\alpha_ix_i$, où $S$ et $\\sum\\alpha_ix_i$ contiennent $\\delta$.", "Regroupe les termes en $\\delta$ d'un côté, les autres de l'autre."],
      correction: `Avec $S=${texQ(s0)}+\\delta$, la relation $x_G\\,S=\\sum\\alpha_ix_i$ s'écrit $${texQ(a.G.x)}\\times\\left(${texQ(s0)}+\\delta\\right)=${texQ(N)}+\\delta\\times ${texQp(D.x)}$, donc $\\delta=\\dfrac{${texQ(N)}-${texQp(mul(a.G.x, s0))}}{${texQ(a.G.x)}-${texQp(D.x)}}=${d0}$.`,
      solution: String(d0),
      fausse: String(d0 + 1),
    };
  }
};

export const SPEC: ExperienceSpec29<P> = {
  id: "n-points",
  objectif: "Ajoute, retire et déplace des points pondérés (de 2 à 6) : observe la somme $S$ des coefficients, la position de G et la relation $\\sum\\alpha_i\\overrightarrow{GA_i}=\\vec 0$, puis vois ce qui se passe quand $S=0$.",
  defaut: DEF,
  exemples: [
    { libelle: "Quatre points", p: DEF },
    { libelle: "Cinq points, coefficients égaux", p: mk([[-5, -1, 1], [-2, 4, 1], [3, 5, 1], [5, 0, 1], [0, -4, 1]]) },
    { libelle: "Coefficients fractionnaires et négatif", p: mk([[-4, -2, q(1, 2)], [4, -2, q(3, 2)], [0, 4, q(-1, 2)], [-2, 3, q(1, 4)]]) },
    { libelle: "Un coefficient nul", p: mk([[-4, -2, 1], [4, -2, 1], [0, 4, 1], [6, 6, 0]]) },
    { libelle: "Deux points seulement", p: mk([[-4, 1, 3], [4, 3, 1]]) },
    { libelle: "Somme nulle (pas de G)", p: mk([[-4, -2, 2], [4, -2, 1], [0, 4, -3]]) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi4],
  decouvrir: {
    notion: "Le barycentre de n points pondérés $(A_i,\\alpha_i)$ avec $S=\\sum\\alpha_i\\neq 0$ est l'unique point G tel que $\\sum\\alpha_i\\overrightarrow{GA_i}=\\vec 0$. Ses coordonnées sont $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$ et $y_G=\\dfrac{\\sum\\alpha_iy_i}{S}$.",
    situation: "Une liste de points pondérés que tu peux allonger jusqu'à six points : chaque point a un nom, une forme, une couleur, des coordonnées et un coefficient.",
    observer: [
      "G se déplace à chaque changement de position ou de coefficient.",
      "Un point de coefficient nul n'a aucune influence sur G.",
      "Doubler tous les coefficients ne change pas G (le dénominateur $S$ double aussi).",
      "Quand $S=0$, G disparaît : le barycentre n'existe pas.",
    ],
    conclusion: "Pour n points, G existe si et seulement si $S\\neq 0$ ; il est alors unique. Les coefficients positifs, négatifs, nuls ou fractionnaires sont admis.",
  },
};

export default function E07(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
