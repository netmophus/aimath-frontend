"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { Bouton } from "@/components/labo-moivre/ui";
import {
  barycentre,
  fois,
  membreGauche,
  O,
  plus,
  pp,
  pt,
  vec,
  type PP,
  type Pt,
} from "@/lib/barycentre29/moteur";
import { texPt, texVec, txtPt } from "@/lib/barycentre29/outils";
import { COUL29 } from "@/lib/barycentre29/registre";
import { add, ascQ, decQ, div, estNul, mul, neg, q, texQ, texQp, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : trois points pondérés (A, α), (B, β), (C, γ) et un point M déplaçable. */
interface P {
  A: Pt;
  B: Pt;
  C: Pt;
  a: Q;
  b: Q;
  c: Q;
  M: Pt;
}

const DEF: P = { A: pt(-3, 0), B: pt(3, 0), C: pt(0, 4), a: q(1), b: q(1), c: q(2), M: pt(-2, -2) };

/** Deuxième position de référence de M, utilisée dans la lecture. */
const REF = pt(3, -2);

export type SituationE08 = "unique" | "constant-non-nul" | "constant-nul";

const systeme = (p: P): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];

/** Analyse exacte du système : somme, situation (trois cas), barycentre éventuel, vecteur Σ αᵢ·MAᵢ en M. */
export function calculerE08(p: P): { S: Q; situation: SituationE08; G: Pt | null; v: Pt; vO: Pt; vRef: Pt } {
  const ps = systeme(p);
  const b = barycentre(ps);
  const S = add(add(p.a, p.b), p.c);
  const situation: SituationE08 = b.type === "unique" ? "unique" : b.type === "somme-nulle-constant-non-nul" ? "constant-non-nul" : "constant-nul";
  return { S, situation, G: b.type === "unique" ? b.G : null, v: membreGauche(ps, p.M), vO: membreGauche(ps, O), vRef: membreGauche(ps, REF) };
}

const estNulV = (v: Pt) => estNul(v.x) && estNul(v.y);

function Vue({ p, setP, etape }: PropsVue<P>) {
  const { S, G, v } = calculerE08(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const sA = plus(p.M, fois(p.a, vec(p.M, p.A)));
  const sB = plus(sA, fois(p.b, vec(p.M, p.B)));
  const sC = plus(sB, fois(p.c, vec(p.M, p.C)));
  const separes = e === 3;
  const chaine = libre || e >= 4;
  const depuisO = (libre || e >= 5) && !estNulV(v);
  const montrerG = (libre || e >= 6) && G !== null;
  const nomRes = estNul(S) ? "Σ" : "S·MG";
  const deplace = (id: string, np: Pt) => {
    if (id === "M") setP({ ...p, M: np });
    else if (id === "A") setP({ ...p, A: np });
    else if (id === "B") setP({ ...p, B: np });
    else setP({ ...p, C: np });
  };
  return (
    <Plan29
      etiquette="Figure : trois points pondérés A, B, C, le point M et la somme des vecteurs pondérés issus de M"
      points={[
        { id: "A", p: p.A, couleur: COUL29.A, etiquette: `A (${decQ(p.a, 2)})`, forme: "rond", deplacable: libre },
        { id: "B", p: p.B, couleur: COUL29.B, etiquette: `B (${decQ(p.b, 2)})`, forme: "carre", deplacable: libre },
        { id: "C", p: p.C, couleur: COUL29.C, etiquette: `C (${decQ(p.c, 2)})`, forme: "triangle", deplacable: libre },
        { id: "M", p: p.M, couleur: COUL29.vecteur, etiquette: "M", forme: "losange", deplacable: libre },
        ...(montrerG && G ? [{ id: "G", p: G, couleur: COUL29.G, etiquette: "G", forme: "etoile" as const, gros: true }] : []),
      ]}
      suivis={[p.A, p.B, p.C, p.M, plus(p.M, v), ...(G ? [G] : [])]}
      onDeplacer={deplace}
      reinit={`${etape === null}`}
      dessous={(o) => (
        <>
          {separes && (
            <>
              <Fleche29 o={o} de={p.M} vers={sA} couleur={COUL29.A} etiquette="α·MA" />
              <Fleche29 o={o} de={p.M} vers={plus(p.M, fois(p.b, vec(p.M, p.B)))} couleur={COUL29.B} etiquette="β·MB" />
              <Fleche29 o={o} de={p.M} vers={plus(p.M, fois(p.c, vec(p.M, p.C)))} couleur={COUL29.C} etiquette="γ·MC" />
            </>
          )}
          {chaine && (
            <>
              <Fleche29 o={o} de={p.M} vers={sA} couleur={COUL29.A} etiquette="α·MA" epaisseur={2} />
              <Fleche29 o={o} de={sA} vers={sB} couleur={COUL29.B} etiquette="β·MB" epaisseur={2} />
              <Fleche29 o={o} de={sB} vers={sC} couleur={COUL29.C} etiquette="γ·MC" epaisseur={2} />
              <Fleche29 o={o} de={p.M} vers={sC} couleur={COUL29.vecteur} etiquette={nomRes} epaisseur={3.5} />
            </>
          )}
          {depuisO && <Fleche29 o={o} de={O} vers={plus(O, v)} couleur={COUL29.aux} pointille etiquette="même vecteur depuis O" epaisseur={2} />}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond), B (carré), C (triangle) : points pondérés" },
            { couleur: COUL29.vecteur, texte: "M (losange) : point libre ; flèche épaisse : la somme" },
            { couleur: COUL29.G, texte: "G (étoile) : le barycentre, s'il existe" },
          ]}
        />
      }
    />
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const S = add(add(p.a, p.b), p.c);
  const peutAnnuler = estNul(S) && !estNul(p.c);
  const annuler = () => {
    // C = -(αA + βB)/γ : le vecteur Σ αᵢ·OAᵢ devient nul (S = 0 est conservée).
    const x = div(neg(add(mul(p.a, p.A.x), mul(p.b, p.B.x))), p.c);
    const y = div(neg(add(mul(p.a, p.A.y), mul(p.b, p.B.y))), p.c);
    setP({ ...p, C: { x, y } });
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <CurseurQ etiquette="Coefficient α (de A)" valeur={p.a} min={-6} max={6} pas={q(1)} onChange={(a) => setP({ ...p, a })} />
        <CurseurQ etiquette="Coefficient β (de B)" valeur={p.b} min={-6} max={6} pas={q(1)} onChange={(b) => setP({ ...p, b })} />
        <CurseurQ etiquette="Coefficient γ (de C)" valeur={p.c} min={-6} max={6} pas={q(1)} onChange={(c) => setP({ ...p, c })} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => setP({ ...p, c: neg(add(p.a, p.b)) })}>Rendre la somme nulle (γ = −α − β)</Bouton>
        <Bouton onClick={annuler} disabled={!peutAnnuler}>Annuler le vecteur (déplacer C)</Bouton>
      </div>
      <div className="flex flex-wrap gap-3">
        <ChampPoint nom="A" valeur={p.A} onChange={(A) => setP({ ...p, A })} />
        <ChampPoint nom="B" valeur={p.B} onChange={(B) => setP({ ...p, B })} />
        <ChampPoint nom="C" valeur={p.C} onChange={(C) => setP({ ...p, C })} />
        <ChampPoint nom="M" valeur={p.M} onChange={(M) => setP({ ...p, M })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace les points à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape leurs coordonnées. Le bouton « Annuler le vecteur » demande une somme nulle et γ non nul.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const { S, situation, G, v, vO, vRef } = calculerE08(p);
  const lignes = [
    { e: `En M ${txtPt(p.M)}`, tex: `\\sum\\alpha_i\\overrightarrow{MA_i}=${texVec(v)}` },
    { e: "En O (0 ; 0)", tex: `\\sum\\alpha_i\\overrightarrow{OA_i}=${texVec(vO)}` },
    { e: "En R (3 ; −2)", tex: `\\sum\\alpha_i\\overrightarrow{RA_i}=${texVec(vRef)}` },
  ];
  const somme = { e: "Somme des coefficients", tex: `S=\\alpha+\\beta+\\gamma=${texQ(p.a)}+${texQp(p.b)}+${texQp(p.c)}=${texQ(S)}` };
  if (situation === "unique" && G) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Resultats
          items={[
            somme,
            { e: "Situation", noeud: <span className="text-sm">Somme non nulle : il existe un seul barycentre G.</span> },
            { e: "Coordonnées de G", tex: `G${texPt(G)}` },
            ...lignes,
          ]}
        />
        <p className="m-0 text-xs text-fh-ardoise/70">Ici la somme dépend du point choisi : elle vaut S·MG (S fois le vecteur MG), donc elle change quand M se déplace.</p>
      </div>
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Alerte>
        La somme des coefficients vaut <b>0</b> : il n&apos;y a pas de barycentre unique, et aucun point G n&apos;est affiché.{" "}
        {situation === "constant-non-nul"
          ? "Le vecteur constant n'est pas nul : aucun point M ne rend la somme nulle."
          : "Le vecteur constant est nul : tous les points M rendent la somme nulle."}
      </Alerte>
      <Resultats
        items={[
          somme,
          { e: "Situation", noeud: <span className="text-sm">{situation === "constant-non-nul" ? "Somme nulle, vecteur constant non nul : aucun point ne convient." : "Somme nulle, vecteur constant nul : tous les points conviennent."}</span> },
          ...lignes,
        ]}
      />
    </div>
  );
}

function etapes(p: P): Etape[] {
  const { S, situation, G, v, vO } = calculerE08(p);
  const debut: Etape[] = [
    { que: "On pose les trois points pondérés $(A,\\alpha)$, $(B,\\beta)$, $(C,\\gamma)$.", pourquoi: "Un système de points pondérés est la donnée de points et de coefficients (définition).", obtient: `$\\alpha=${texQ(p.a)}$, $\\beta=${texQ(p.b)}$, $\\gamma=${texQ(p.c)}$.` },
    { que: "On calcule la somme des coefficients $S=\\alpha+\\beta+\\gamma$.", pourquoi: "Le barycentre existe quand $S\\neq 0$ ; si $S=0$, il faut étudier le vecteur $\\sum\\alpha_i\\overrightarrow{MA_i}$.", obtient: `$S=${texQ(S)}$.`, tex: [`S=\\alpha+\\beta+\\gamma=${texQ(S)}`] },
    { que: "On choisit un point M et on trace les vecteurs pondérés $\\alpha\\overrightarrow{MA}$, $\\beta\\overrightarrow{MB}$, $\\gamma\\overrightarrow{MC}$.", pourquoi: "Ce sont les trois termes de la somme $\\sum\\alpha_i\\overrightarrow{MA_i}$ que l'on étudie.", obtient: "Trois flèches issues de M." },
    { que: "On les additionne bout à bout.", pourquoi: "La somme de vecteurs se lit en mettant les flèches à la suite (relation de Chasles).", obtient: `La somme vaut $\\vec u=${texVec(v)}$ pour ce point M.`, tex: [`\\sum\\alpha_i\\overrightarrow{MA_i}=${texVec(v)}`] },
  ];
  if (situation === "unique" && G) {
    return [
      ...debut,
      { que: "On refait le calcul depuis l'origine O.", pourquoi: "Avec $S\\neq 0$, on a $\\sum\\alpha_i\\overrightarrow{MA_i}=S\\overrightarrow{MG}$ : la somme dépend de M.", obtient: `En O, on obtient ${`$${texVec(vO)}$`} : le vecteur a changé.`, tex: ["\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MG}"] },
      { que: "On cherche le point où la somme s'annule.", pourquoi: "Le vecteur $S\\overrightarrow{MG}$ est nul si et seulement si $M=G$, car $S\\neq 0$ (existence et unicité, partie 8).", obtient: `Un seul point convient : $G${texPt(G)}$.`, tex: [`G${texPt(G)}`] },
    ];
  }
  if (situation === "constant-non-nul") {
    return [
      ...debut,
      { que: "On refait le calcul depuis l'origine O.", pourquoi: "Avec $S=0$, on écrit $\\overrightarrow{MA_i}=\\overrightarrow{MO}+\\overrightarrow{OA_i}$ : le terme $S\\overrightarrow{MO}$ s'annule.", obtient: `En O, on obtient le même vecteur $${texVec(vO)}$.`, tex: ["\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MO}+\\sum\\alpha_i\\overrightarrow{OA_i}=\\sum\\alpha_i\\overrightarrow{OA_i}"] },
      { que: "On cherche un point M pour lequel la somme est nulle.", pourquoi: "La somme vaut toujours le même vecteur $\\vec u$, et ce vecteur n'est pas nul (propriété du vecteur constant, partie 9).", obtient: "Aucun point ne convient : le système n'a pas de barycentre." },
    ];
  }
  return [
    ...debut,
    { que: "On refait le calcul depuis l'origine O.", pourquoi: "Avec $S=0$, on écrit $\\overrightarrow{MA_i}=\\overrightarrow{MO}+\\overrightarrow{OA_i}$ : le terme $S\\overrightarrow{MO}$ s'annule.", obtient: "En O, on obtient encore le vecteur nul.", tex: ["\\sum\\alpha_i\\overrightarrow{MA_i}=S\\,\\overrightarrow{MO}+\\sum\\alpha_i\\overrightarrow{OA_i}=\\vec 0"] },
    { que: "On cherche un point M pour lequel la somme est nulle.", pourquoi: "La somme vaut toujours le même vecteur, et ce vecteur est nul (propriété du vecteur constant, partie 9).", obtient: "Tous les points conviennent : il n'y a pas de barycentre unique." },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Somme non nulle : un seul point",
    situation: "Les points $A(-3\\,;0)$, $B(3\\,;0)$ et $C(0\\,;4)$ portent les coefficients $\\alpha=1$, $\\beta=1$, $\\gamma=2$.",
    preset: { A: pt(-3, 0), B: pt(3, 0), C: pt(0, 4), a: q(1), b: q(1), c: q(2), M: pt(-2, -2) },
    manipulation: "Déplace M à plusieurs endroits et observe la flèche épaisse (la somme des trois vecteurs pondérés). Note l'endroit où elle disparaît.",
    observation: "La flèche épaisse change-t-elle quand M bouge ? Existe-t-il une position de M où elle s'annule ?",
    prediction: {
      enonce: "Avant de lire les valeurs : quelles sont les coordonnées du point G pour lequel la somme s'annule ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(0, 2), "Utilise $x_G=\\dfrac{\\alpha x_A+\\beta x_B+\\gamma x_C}{S}$ avec $S=\\alpha+\\beta+\\gamma$, et la même formule pour $y_G$."),
      solution: "(0 ; 2)",
      fausse: "(0 ; 4)",
    },
    explication: "Comme $S=4\\neq 0$, on a $\\sum\\alpha_i\\overrightarrow{MA_i}=S\\overrightarrow{MG}$ : la somme dépend de M et s'annule seulement en $M=G$. Ici $x_G=\\dfrac{-3+3+0}{4}=0$ et $y_G=\\dfrac{0+0+8}{4}=2$.",
    conclusion: "Si $S\\neq 0$, il existe un unique point G tel que $\\sum\\alpha_i\\overrightarrow{GA_i}=\\vec 0$.",
  },
  {
    titre: "Somme nulle : un vecteur constant non nul",
    situation: "Les points $A(1\\,;3)$ et $B(4\\,;2)$ portent $\\alpha=1$ et $\\beta=-1$ ; le point C a le coefficient $\\gamma=0$.",
    preset: { A: pt(1, 3), B: pt(4, 2), C: pt(-2, -1), a: q(1), b: q(-1), c: q(0), M: pt(-3, 1) },
    manipulation: "Déplace M dans tout le plan et compare la flèche épaisse à chaque position.",
    observation: "Que remarques-tu sur la flèche épaisse quand M se déplace ? Le point G est-il affiché ?",
    prediction: {
      enonce: "Avant de lire les valeurs : quel est le vecteur $\\overrightarrow{MA}-\\overrightarrow{MB}$ pour $M=O$ ? (écris ses coordonnées $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(-3, 1), "Utilise la relation de Chasles : $\\overrightarrow{MA}-\\overrightarrow{MB}=\\overrightarrow{BA}$, puis calcule $x_A-x_B$ et $y_A-y_B$."),
      solution: "(-3 ; 1)",
      fausse: "(3 ; -1)",
    },
    explication: "Avec $\\alpha=1$, $\\beta=-1$, $\\gamma=0$ on a $S=0$ et $\\sum\\alpha_i\\overrightarrow{MA_i}=\\overrightarrow{MA}-\\overrightarrow{MB}=\\overrightarrow{BA}$, qui ne dépend pas de M. Ce vecteur n'est pas nul, donc aucun point M ne le rend nul.",
    conclusion: "Si $S=0$, la somme est un vecteur constant ; s'il est non nul, aucun point ne convient et il n'y a pas de barycentre.",
  },
  {
    titre: "Somme nulle : un vecteur constant nul",
    situation: "Les points $A(-2\\,;1)$, $B(4\\,;3)$ et $C(1\\,;2)$ portent $\\alpha=1$, $\\beta=1$, $\\gamma=-2$. Le point C est le milieu de $[AB]$.",
    preset: { A: pt(-2, 1), B: pt(4, 3), C: pt(1, 2), a: q(1), b: q(1), c: q(-2), M: pt(2, -2) },
    manipulation: "Déplace M à plusieurs endroits et regarde la flèche épaisse.",
    observation: "Que vaut la somme des trois vecteurs pondérés pour chaque position de M ?",
    prediction: {
      enonce: "Avant de lire les valeurs : combien de points M vérifient $\\overrightarrow{MA}+\\overrightarrow{MB}-2\\overrightarrow{MC}=\\vec 0$ ?",
      saisie: { type: "choix", options: [{ id: "aucun", libelle: "Aucun point" }, { id: "un", libelle: "Un seul point" }, { id: "tous", libelle: "Tous les points du plan" }] },
      verifier: verifChoix("tous", {
        tous: "La somme est le vecteur constant $\\overrightarrow{CA}+\\overrightarrow{CB}$, qui est nul car C est le milieu de $[AB]$.",
        aucun: "Calcule le vecteur constant : prends $M=C$ et utilise le fait que C est le milieu de $[AB]$.",
        un: "Avec $S=0$, la somme ne dépend pas de M : elle ne peut pas s'annuler en un seul point.",
      }),
      solution: "tous",
      fausse: "aucun",
    },
    explication: "On a $S=0$. Pour $M=C$, la somme vaut $\\overrightarrow{CA}+\\overrightarrow{CB}-2\\overrightarrow{CC}=\\overrightarrow{CA}+\\overrightarrow{CB}=\\vec 0$ car C est le milieu de $[AB]$. Le vecteur constant est nul : la relation est vraie pour tout M.",
    conclusion: "Si $S=0$ et si le vecteur constant est nul, tous les points conviennent : il n'y a pas de barycentre unique.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const texteCoord = (A: Pt) => `(${decQ(A.x, 2)}\\,;\\,${decQ(A.y, 2)})`;
const entierNonNul = (r: () => number, lo: number, hi: number) => {
  let k = 0;
  while (k === 0) k = entierEntre(r, lo, hi);
  return k;
};

/** Découverte : calculer la somme des coefficients. */
const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 41 + 3);
  const a = entierNonNul(r, -4, 5);
  const b = entierNonNul(r, -4, 5);
  const c = entierNonNul(r, -4, 5);
  const S = q(a + b + c);
  return {
    niveau: 1,
    enonce: `Découverte. Un système de trois points pondérés a pour coefficients $\\alpha=${a}$, $\\beta=${b}$ et $\\gamma=${c}$. Calcule la somme $S=\\alpha+\\beta+\\gamma$.`,
    saisie: { type: "texte", placeholder: "valeur de S" },
    verifier: verifQ(S, "Additionne les trois coefficients en tenant compte de leurs signes."),
    indices: ["Les coefficients négatifs se soustraient.", `Commence par $${a}+(${b})=${a + b}$.`],
    correction: `$S=${a}+(${b})+(${c})=${a + b + c}$. ${a + b + c === 0 ? "La somme est nulle : il n'y a pas de barycentre unique." : "La somme n'est pas nulle : le barycentre existe et il est unique."}`,
    solution: ascQ(S),
    fausse: String(a + b + c + 1),
  };
};

/** Application : somme nulle à deux points, calcul du vecteur constant. */
const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 67 + 11);
  const k = entierEntre(r, 1, 4);
  const A = pt(entierEntre(r, -5, 5), entierEntre(r, -4, 4));
  const B = pt(Number(A.x.n) < 0 ? entierEntre(r, 1, 5) : entierEntre(r, -5, -1), entierEntre(r, -4, 4));
  const M = pt(entierEntre(r, -5, 5), entierEntre(r, -4, 4));
  const ps = [pp("A", A.x, A.y, k), pp("B", B.x, B.y, -k)];
  const u = membreGauche(ps, M);
  return {
    niveau: 3,
    enonce: `Application. Soit $A${texteCoord(A)}$, $B${texteCoord(B)}$ et $M${texteCoord(M)}$. Calcule les coordonnées du vecteur $${k}\\overrightarrow{MA}-${k}\\overrightarrow{MB}$, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(u, "Ici $S=0$ : le vecteur ne dépend pas de M. Écris-le comme $k\\,\\overrightarrow{BA}$ puis calcule ses coordonnées."),
    indices: ["Les coefficients $k$ et $-k$ ont une somme nulle : M peut être remplacé par n'importe quel point.", `On a $${k}\\overrightarrow{MA}-${k}\\overrightarrow{MB}=${k}\\overrightarrow{BA}$.`],
    correction: `Comme $S=0$, le vecteur vaut $${k}\\overrightarrow{BA}$, indépendamment de M. Ses coordonnées sont $${k}\\times(${texQ(A.x)}-(${texQ(B.x)}))=${texQ(u.x)}$ et $${k}\\times(${texQ(A.y)}-(${texQ(B.y)}))=${texQ(u.y)}$.`,
    solution: ascPt(u),
    fausse: ascPt({ x: add(u.x, q(1)), y: u.y }),
  };
};

/** Application (manipulation) : placer C pour que le vecteur constant soit nul. */
const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 29 + 7);
  const k = entierEntre(r, 1, 3);
  const dx = entierEntre(r, 1, 3);
  const dy = entierEntre(r, -2, 2);
  const A = pt(entierEntre(r, -5, -1), entierEntre(r, -3, 2));
  const B = pt(Number(A.x.n) + 2 * dx, Number(A.y.n) + 2 * dy);
  const milieuAB = pt(Number(A.x.n) + dx, Number(A.y.n) + dy);
  const preset: P = { A, B, C: pt(Number(milieuAB.x.n) + 1, Number(milieuAB.y.n) + 2), a: q(k), b: q(k), c: q(-2 * k), M: pt(0, -3) };
  return {
    niveau: 4,
    enonce: `Application (manipulation). Les points $A${texteCoord(A)}$ et $B${texteCoord(B)}$ portent le coefficient $${k}$ et le point C porte $${-2 * k}$ : la somme est nulle. Déplace C pour que le vecteur constant soit nul.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["Le vecteur constant est nul quand la flèche épaisse disparaît.", "Calcule $k\\overrightarrow{CA}+k\\overrightarrow{CB}$ : il est nul quand C occupe une position particulière par rapport à A et B."],
    correction: `Avec $S=0$, le vecteur constant vaut $${k}\\overrightarrow{CA}+${k}\\overrightarrow{CB}=${2 * k}\\overrightarrow{CI}$ où I est le milieu de $[AB]$. Il est nul si et seulement si $C=I$, soit $C${texteCoord(milieuAB)}$.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Déplace C (souris, doigt, flèches ou champs numériques) sans toucher aux autres points, puis appuie sur « Vérifier ».",
      verifier: (p) => {
        const inchange = estNul(add(p.a, neg(preset.a))) && estNul(add(p.b, neg(preset.b))) && estNul(add(p.c, neg(preset.c)));
        const fixes = estNul(add(p.A.x, neg(A.x))) && estNul(add(p.A.y, neg(A.y))) && estNul(add(p.B.x, neg(B.x))) && estNul(add(p.B.y, neg(B.y)));
        if (!inchange || !fixes) return rate("Garde les coefficients, A et B tels qu'ils sont : seul C doit bouger.");
        const { situation } = calculerE08(p);
        return situation === "constant-nul" ? bravo("Le vecteur constant est nul : C est le milieu de $[AB]$.") : rate("Le vecteur constant n'est pas encore nul. Regarde si la flèche épaisse change quand tu déplaces C, puis cherche où elle disparaît.");
      },
      solutionP: { ...preset, C: milieuAB },
      fausseP: preset,
    },
  };
};

/** Raisonnement : classer la situation (aucun point / tous les points), sans calculer de barycentre. */
const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 53 + 19);
  const k = entierEntre(r, 1, 3);
  const dx = entierEntre(r, 1, 3);
  const dy = entierEntre(r, -2, 2);
  const A = pt(entierEntre(r, -5, -1), entierEntre(r, -3, 2));
  const B = pt(Number(A.x.n) + 2 * dx, Number(A.y.n) + 2 * dy);
  const nul = graine % 2 === 0;
  const C = pt(Number(A.x.n) + dx + (nul ? 0 : 1), Number(A.y.n) + dy + (nul ? 0 : 1));
  const p: P = { A, B, C, a: q(k), b: q(k), c: q(-2 * k), M: O };
  const { situation } = calculerE08(p);
  const bonne = situation === "constant-nul" ? "tous" : "aucun";
  return {
    niveau: 5,
    enonce: `Raisonnement. Soit $A${texteCoord(A)}$, $B${texteCoord(B)}$ et $C${texteCoord(C)}$ avec les coefficients $${k}$, $${k}$ et $${-2 * k}$. Combien de points M vérifient $${k}\\overrightarrow{MA}+${k}\\overrightarrow{MB}-${2 * k}\\overrightarrow{MC}=\\vec 0$ ?`,
    saisie: {
      type: "choix",
      options: [
        { id: "aucun", libelle: "Aucun point" },
        { id: "un", libelle: "Un seul point" },
        { id: "tous", libelle: "Tous les points du plan" },
      ],
    },
    verifier: verifChoix(bonne, {
      tous: "Le vecteur constant est nul : la relation est vraie pour tout M.",
      aucun: "Le vecteur constant n'est pas nul : la relation n'est vraie pour aucun M.",
      un: "La somme des coefficients est nulle : le résultat ne dépend pas de M, il ne peut pas être nul en un seul point.",
    }),
    indices: ["Calcule d'abord la somme des coefficients.", "Si elle est nulle, le vecteur ne dépend pas de M : calcule-le avec $M=C$, soit $k\\overrightarrow{CA}+k\\overrightarrow{CB}$."],
    correction: `$S=${k}+${k}-${2 * k}=0$ : le vecteur est constant. Pour $M=C$ il vaut $${k}(\\overrightarrow{CA}+\\overrightarrow{CB})=${2 * k}\\overrightarrow{CI}$ avec I le milieu de $[AB]$. ${bonne === "tous" ? "Ici $C=I$ : le vecteur est nul, donc tous les points conviennent." : "Ici $C\\neq I$ : le vecteur n'est pas nul, donc aucun point ne convient."}`,
    solution: bonne,
    fausse: "un",
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "somme-nulle",
  objectif: "Observe ce qui se passe quand la somme des coefficients est nulle : le vecteur $\\sum\\alpha_i\\overrightarrow{MA_i}$ ne dépend plus de M, et il n'y a plus de barycentre unique.",
  defaut: DEF,
  exemples: [
    { libelle: "Somme non nulle", p: DEF },
    { libelle: "Somme nulle, vecteur non nul", p: { A: pt(-2, 0), B: pt(2, 1), C: pt(0, -2), a: q(2), b: q(1), c: q(-3), M: pt(-1, 2) } },
    { libelle: "Somme nulle, vecteur nul", p: { A: pt(-2, 1), B: pt(4, 3), C: pt(1, 2), a: q(1), b: q(1), c: q(-2), M: pt(2, -2) } },
    { libelle: "Cas limite : coefficients tous nuls", p: { A: pt(-3, -1), B: pt(3, -1), C: pt(0, 3), a: q(0), b: q(0), c: q(0), M: pt(1, 1) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi4],
  decouvrir: {
    notion: "Si $S=\\sum\\alpha_i=0$, le vecteur $\\sum\\alpha_i\\overrightarrow{MA_i}$ est constant : il ne dépend pas du point M. S'il n'est pas nul, aucun point ne convient ; s'il est nul, tous les points conviennent. Dans les deux cas, il n'y a pas de barycentre unique.",
    situation: "Trois points pondérés A, B, C et un point M que tu peux déplacer. La flèche épaisse représente la somme des vecteurs pondérés issus de M.",
    observer: [
      "Si $S\\neq 0$, la flèche épaisse change avec M et disparaît en un seul point, le barycentre G.",
      "Si $S=0$, la flèche épaisse reste identique quand M se déplace.",
      "Si $S=0$ et si la flèche est nulle, elle est nulle pour tous les points M.",
      "Si $S=0$, le point G n'est jamais affiché : il n'existe pas.",
    ],
    conclusion: "Trois situations : $S\\neq 0$ donne un barycentre unique ; $S=0$ avec un vecteur constant non nul n'en donne aucun ; $S=0$ avec un vecteur constant nul donne tous les points.",
  },
};

export default function E08(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
