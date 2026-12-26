"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { egalPt, fois, O, plus, pp, pt, sommeCoeffs, sommesPartielles, vecteurOG, vecteurPondere, vec, type PP, type Pt } from "@/lib/barycentre29/moteur";
import { texPt, texVec } from "@/lib/barycentre29/outils";
import { COUL29 } from "@/lib/barycentre29/registre";
import { add, decQ, estNul, q, texQ, texQp, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : trois points pondérés et l'origine auxiliaire O′ (déplaçable). */
interface P {
  A: Pt;
  B: Pt;
  C: Pt;
  a: Q;
  b: Q;
  c: Q;
  Op: Pt;
}

const DEF: P = { A: pt(-4, -2), B: pt(2, -2), C: pt(2, 4), a: q(1), b: q(2), c: q(3), Op: pt(-4, 3) };

/** Seconde origine, fixe : elle sert à constater que G ne dépend pas de l'origine choisie. */
const O2 = pt(4, -3);

const systeme = (p: P): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];

export interface LigneOrigine {
  origine: Pt;
  /** Σ αᵢ·(origine)Aᵢ */
  w: Pt;
  /** Vecteur (origine)G = (1/S)·w, ou null si S = 0. */
  og: Pt | null;
  /** Point G construit depuis cette origine, ou null si S = 0. */
  G: Pt | null;
}

/** Construction de G depuis trois origines (O′, O″, O) : G ne dépend pas de l'origine quand S ≠ 0. */
export function calculerE09(p: P): { S: Q; lignes: [LigneOrigine, LigneOrigine, LigneOrigine]; G: Pt | null; memePoint: boolean | null; partielles: Pt[] } {
  const ps = systeme(p);
  const S = sommeCoeffs(ps);
  const ligne = (origine: Pt): LigneOrigine => {
    const og = vecteurOG(ps, origine);
    return { origine, w: vecteurPondere(ps, origine), og, G: og ? plus(origine, og) : null };
  };
  const lignes: [LigneOrigine, LigneOrigine, LigneOrigine] = [ligne(p.Op), ligne(O2), ligne(O)];
  const G = lignes[0].G;
  const memePoint = G === null ? null : lignes.every((l) => l.G !== null && egalPt(l.G, G));
  return { S, lignes, G, memePoint, partielles: sommesPartielles(ps, p.Op) };
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const { S, lignes, G, partielles } = calculerE09(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const [l1, l2] = lignes;
  const montrerOp = libre || e >= 3;
  const separes = e === 3;
  const chaine = libre || e >= 4;
  const montrerG = (libre || e >= 5) && G !== null;
  const secondeOrigine = libre || e >= 6;
  const sA = partielles[0];
  const sB = partielles[1];
  const sC = partielles[2];
  const deplace = (id: string, np: Pt) => {
    if (id === "A") setP({ ...p, A: np });
    else if (id === "B") setP({ ...p, B: np });
    else if (id === "C") setP({ ...p, C: np });
    else setP({ ...p, Op: np });
  };
  const nomRes = estNul(S) ? "Σ" : "Σ = S·O′G";
  return (
    <Plan29
      etiquette="Figure : trois points pondérés, l'origine auxiliaire O′ et la construction de G par la somme des vecteurs pondérés"
      points={[
        { id: "A", p: p.A, couleur: COUL29.A, etiquette: `A (${decQ(p.a, 2)})`, forme: "rond", deplacable: libre },
        { id: "B", p: p.B, couleur: COUL29.B, etiquette: `B (${decQ(p.b, 2)})`, forme: "carre", deplacable: libre },
        { id: "C", p: p.C, couleur: COUL29.C, etiquette: `C (${decQ(p.c, 2)})`, forme: "triangle", deplacable: libre },
        ...(montrerOp ? [{ id: "Op", p: p.Op, couleur: COUL29.vecteur, etiquette: "O′", forme: "losange" as const, deplacable: libre }] : []),
        ...(secondeOrigine ? [{ id: "O2", p: O2, couleur: COUL29.aux, etiquette: "O″", forme: "croix" as const }] : []),
        ...(montrerG && G ? [{ id: "G", p: G, couleur: COUL29.G, etiquette: "G", forme: "etoile" as const, gros: true }] : []),
      ]}
      suivis={[p.A, p.B, p.C, p.Op, O2, plus(p.Op, l1.w), ...(G ? [G] : [])]}
      onDeplacer={deplace}
      reinit={`${etape === null}`}
      dessous={(o) => (
        <>
          {separes && (
            <>
              <Fleche29 o={o} de={p.Op} vers={plus(p.Op, sA)} couleur={COUL29.A} etiquette="α·O′A" />
              <Fleche29 o={o} de={p.Op} vers={plus(p.Op, fois(p.b, vec(p.Op, p.B)))} couleur={COUL29.B} etiquette="β·O′B" />
              <Fleche29 o={o} de={p.Op} vers={plus(p.Op, fois(p.c, vec(p.Op, p.C)))} couleur={COUL29.C} etiquette="γ·O′C" />
            </>
          )}
          {chaine && (
            <>
              <Fleche29 o={o} de={p.Op} vers={plus(p.Op, sA)} couleur={COUL29.A} epaisseur={2} />
              <Fleche29 o={o} de={plus(p.Op, sA)} vers={plus(p.Op, sB)} couleur={COUL29.B} epaisseur={2} />
              <Fleche29 o={o} de={plus(p.Op, sB)} vers={plus(p.Op, sC)} couleur={COUL29.C} epaisseur={2} />
              <Fleche29 o={o} de={p.Op} vers={plus(p.Op, l1.w)} couleur={COUL29.vecteur} etiquette={nomRes} epaisseur={3.5} />
            </>
          )}
          {montrerG && G && <Fleche29 o={o} de={p.Op} vers={G} couleur={COUL29.G} etiquette="O′G" epaisseur={2.5} pointille />}
          {secondeOrigine && (
            <>
              {l2.og && G ? <Fleche29 o={o} de={O2} vers={G} couleur={COUL29.G} etiquette="O″G" epaisseur={2} pointille /> : <Fleche29 o={o} de={O2} vers={plus(O2, l2.w)} couleur={COUL29.aux} etiquette="même vecteur Σ" epaisseur={2} pointille />}
            </>
          )}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond), B (carré), C (triangle) : points pondérés" },
            { couleur: COUL29.vecteur, texte: "O′ (losange) : origine auxiliaire ; flèche épaisse : la somme Σ" },
            { couleur: COUL29.G, texte: "G (étoile) : le barycentre ; O″ (croix) : seconde origine" },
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
        <ChampPoint nom="O′ (origine auxiliaire)" valeur={p.Op} onChange={(Op) => setP({ ...p, Op })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace O′ (losange) et observe que G ne bouge pas ; la seconde origine O″ est fixe. Tout se règle aussi au clavier (flèches, Maj : pas plus grand) ou avec les champs numériques.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const { S, lignes, G, memePoint } = calculerE09(p);
  const [l1, l2, l3] = lignes;
  if (G === null || l1.og === null) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Alerte>
          La somme des coefficients vaut <b>0</b> : la formule O′G = (1/S) × Σ αᵢ·O′Aᵢ demande de diviser par S, ce qui est impossible. Aucun point G n&apos;est construit.
        </Alerte>
        <Resultats
          items={[
            { e: "Somme des coefficients", tex: `S=${texQ(p.a)}+${texQp(p.b)}+${texQp(p.c)}=${texQ(S)}` },
            { e: "Somme depuis O′", tex: `\\sum\\alpha_i\\overrightarrow{O'A_i}=${texVec(l1.w)}` },
            { e: "Somme depuis O″", tex: `\\sum\\alpha_i\\overrightarrow{O''A_i}=${texVec(l2.w)}` },
            { e: "Somme depuis O", tex: `\\sum\\alpha_i\\overrightarrow{OA_i}=${texVec(l3.w)}` },
          ]}
        />
      </div>
    );
  }
  return (
    <Resultats
      items={[
        { e: "Somme des coefficients", tex: `S=${texQ(p.a)}+${texQp(p.b)}+${texQp(p.c)}=${texQ(S)}` },
        { e: "Somme depuis O′", tex: `\\sum\\alpha_i\\overrightarrow{O'A_i}=${texVec(l1.w)}` },
        { e: "Vecteur O′G", tex: `\\overrightarrow{O'G}=\\dfrac{1}{${texQ(S)}}${texVec(l1.w)}=${texVec(l1.og)}` },
        { e: "G construit depuis O′", tex: `G${texPt(l1.G!)}` },
        { e: "G construit depuis O″", tex: `G${texPt(l2.G!)}` },
        { e: "G construit depuis O (origine du repère)", tex: `G${texPt(l3.G!)}` },
        { e: "Contrôle", noeud: <span className="text-sm">{memePoint ? "Les trois constructions donnent le même point G." : "Les constructions donnent des points différents."}</span> },
      ]}
    />
  );
}

function etapes(p: P): Etape[] {
  const { S, lignes, G } = calculerE09(p);
  const [l1, l2] = lignes;
  const debut: Etape[] = [
    { que: "On pose les trois points pondérés $(A,\\alpha)$, $(B,\\beta)$, $(C,\\gamma)$.", pourquoi: "Un système de points pondérés est la donnée de points et de coefficients (définition).", obtient: `$\\alpha=${texQ(p.a)}$, $\\beta=${texQ(p.b)}$, $\\gamma=${texQ(p.c)}$.` },
    { que: "On calcule la somme des coefficients $S=\\alpha+\\beta+\\gamma$.", pourquoi: "La construction demande de diviser par $S$ : il faut $S\\neq 0$ (existence du barycentre).", obtient: `$S=${texQ(S)}$.`, tex: [`S=\\alpha+\\beta+\\gamma=${texQ(S)}`] },
    { que: "On choisit une origine $O'$ quelconque et on trace les vecteurs pondérés $\\alpha\\overrightarrow{O'A}$, $\\beta\\overrightarrow{O'B}$, $\\gamma\\overrightarrow{O'C}$.", pourquoi: "Ce sont les termes de la somme $\\sum\\alpha_i\\overrightarrow{O'A_i}$ qui sert à définir G.", obtient: "Trois flèches issues de $O'$." },
    { que: "On les additionne bout à bout.", pourquoi: "La somme de vecteurs se lit en mettant les flèches à la suite (relation de Chasles).", obtient: `La somme vaut $${texVec(l1.w)}$.`, tex: [`\\sum\\alpha_i\\overrightarrow{O'A_i}=${texVec(l1.w)}`] },
  ];
  if (G === null || l1.og === null || l2.og === null) {
    return [
      ...debut,
      { que: "On voudrait diviser la somme par $S$ pour obtenir $\\overrightarrow{O'G}$.", pourquoi: "La formule $\\overrightarrow{O'G}=\\dfrac1S\\sum\\alpha_i\\overrightarrow{O'A_i}$ suppose $S\\neq 0$.", obtient: "Ici $S=0$ : la division est impossible, aucun point G n'est défini par cette formule.", tex: ["S=0"] },
      { que: "On change d'origine : on refait la somme depuis $O''$.", pourquoi: "Avec $S=0$, le terme $S\\overrightarrow{O'O''}$ s'annule : la somme est un vecteur constant (partie 9).", obtient: `Depuis $O''$, on trouve encore $${texVec(l2.w)}$.`, tex: ["\\sum\\alpha_i\\overrightarrow{O''A_i}=S\\,\\overrightarrow{O''O'}+\\sum\\alpha_i\\overrightarrow{O'A_i}"] },
      { que: "On conclut sur l'existence.", pourquoi: "L'existence du barycentre repose sur $S\\neq 0$, et l'unicité sur la même condition.", obtient: "Ici il n'y a pas de barycentre : on étudie ce cas dans l'expérience « Que se passe-t-il lorsque la somme est nulle ? »." },
    ];
  }
  return [
    ...debut,
    { que: "On divise la somme par $S$ et on place G tel que $\\overrightarrow{O'G}=\\dfrac1S\\sum\\alpha_i\\overrightarrow{O'A_i}$.", pourquoi: "C'est la définition du point G par une origine $O'$ (démonstration de l'existence).", obtient: `$\\overrightarrow{O'G}=${texVec(l1.og)}$, donc $G${texPt(G)}$.`, tex: [`\\overrightarrow{O'G}=\\dfrac{1}{S}\\sum\\alpha_i\\overrightarrow{O'A_i}=\\dfrac{1}{${texQ(S)}}${texVec(l1.w)}=${texVec(l1.og)}`] },
    { que: "On change d'origine : on construit G de nouveau depuis $O''$.", pourquoi: "Le point obtenu ne dépend pas de l'origine, car $\\sum\\alpha_i\\overrightarrow{O''A_i}=S\\,\\overrightarrow{O''O'}+\\sum\\alpha_i\\overrightarrow{O'A_i}$.", obtient: `Depuis $O''$, on trouve $\\overrightarrow{O''G}=${texVec(l2.og)}$ : c'est le même point $G${texPt(G)}$.`, tex: [`\\overrightarrow{O''G}=${texVec(l2.og)}`] },
    { que: "On suppose que deux points G et $G'$ conviennent : $\\sum\\alpha_i\\overrightarrow{GA_i}=\\vec 0$ et $\\sum\\alpha_i\\overrightarrow{G'A_i}=\\vec 0$.", pourquoi: "On écrit $\\overrightarrow{GA_i}=\\overrightarrow{GG'}+\\overrightarrow{G'A_i}$ (relation de Chasles) et on additionne.", obtient: "On trouve $S\\,\\overrightarrow{GG'}=\\vec 0$.", tex: ["\\sum\\alpha_i\\overrightarrow{GA_i}=S\\,\\overrightarrow{GG'}+\\sum\\alpha_i\\overrightarrow{G'A_i}", "S\\,\\overrightarrow{GG'}=\\vec 0"] },
    { que: "On conclut sur l'unicité.", pourquoi: "Comme $S\\neq 0$, on peut diviser $S\\overrightarrow{GG'}=\\vec 0$ par $S$ : le vecteur $\\overrightarrow{GG'}$ est nul.", obtient: "Donc $G=G'$ : le barycentre est unique.", tex: ["G=G'"] },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Déplacer l'origine : G ne bouge pas",
    situation: "Les points $A(-4\\,;-2)$, $B(2\\,;-2)$ et $C(2\\,;4)$ portent les coefficients $1$, $2$ et $3$. On construit G à partir d'une origine auxiliaire $O'$.",
    preset: { A: pt(-4, -2), B: pt(2, -2), C: pt(2, 4), a: q(1), b: q(2), c: q(3), Op: pt(-4, 3) },
    manipulation: "Déplace $O'$ (le losange) à plusieurs endroits du plan, en regardant la flèche verte $\\overrightarrow{O'G}$ et le point G.",
    observation: "Quand $O'$ se déplace, qu'est-ce qui change dans la figure ? Qu'est-ce qui reste immobile ?",
    prediction: {
      enonce: "Avant de lire les valeurs : si tu déplaces $O'$ ailleurs, le point G se déplace-t-il ?",
      saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui, G suit O′" }, { id: "non", libelle: "Non, G reste au même endroit" }] },
      verifier: verifChoix("non", {
        non: "Le point G est défini par la relation $\\sum\\alpha_i\\overrightarrow{GA_i}=\\vec 0$, qui ne fait pas intervenir $O'$.",
        oui: "L'origine $O'$ n'est qu'un outil de calcul : la relation qui définit G ne la contient pas.",
      }),
      solution: "non",
      fausse: "oui",
    },
    explication: "Pour une autre origine $O''$, on a $\\sum\\alpha_i\\overrightarrow{O''A_i}=S\\,\\overrightarrow{O''O'}+\\sum\\alpha_i\\overrightarrow{O'A_i}$, donc $\\overrightarrow{O''G}=\\overrightarrow{O''O'}+\\overrightarrow{O'G}$ : le point construit est le même.",
    conclusion: "Le point G ne dépend pas de l'origine choisie : seule la flèche $\\overrightarrow{O'G}$ change quand on déplace $O'$.",
  },
  {
    titre: "Choisir l'origine en un des points",
    situation: "Même figure : $A(-4\\,;-2)$, $B(2\\,;-2)$, $C(2\\,;4)$ avec les coefficients $1$, $2$, $3$. On place maintenant l'origine auxiliaire en A.",
    preset: { A: pt(-4, -2), B: pt(2, -2), C: pt(2, 4), a: q(1), b: q(2), c: q(3), Op: pt(-4, -2) },
    manipulation: "Observe la chaîne de flèches issues de A : la première est réduite à un point.",
    observation: "Pourquoi la flèche $\\alpha\\overrightarrow{AA}$ n'apparaît-elle pas ? Que reste-t-il dans la somme ?",
    prediction: {
      enonce: "Avec $O'=A$, quelles sont les coordonnées du vecteur $\\overrightarrow{AG}$ ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(5, 3), "Utilise $\\overrightarrow{AG}=\\dfrac{1}{S}\\left(\\beta\\overrightarrow{AB}+\\gamma\\overrightarrow{AC}\\right)$ avec $S=\\alpha+\\beta+\\gamma$."),
      solution: "(5 ; 3)",
      fausse: "(30 ; 18)",
    },
    explication: "Avec $O'=A$, le terme $\\alpha\\overrightarrow{AA}$ est nul. Il reste $\\beta\\overrightarrow{AB}+\\gamma\\overrightarrow{AC}=2\\times(6\\,;0)+3\\times(6\\,;6)=(30\\,;18)$, puis on divise par $S=6$ : $\\overrightarrow{AG}=(5\\,;3)$, donc $G(1\\,;1)$.",
    conclusion: "Une bonne origine simplifie le calcul : en prenant un des points, un terme disparaît, et G reste le même.",
  },
  {
    titre: "Pourquoi le barycentre est unique",
    situation: "On suppose que deux points G et $G'$ vérifient tous les deux $\\sum\\alpha_i\\overrightarrow{GA_i}=\\vec 0$ et $\\sum\\alpha_i\\overrightarrow{G'A_i}=\\vec 0$, avec $S\\neq 0$.",
    preset: { A: pt(-3, 0), B: pt(3, 0), C: pt(0, 4), a: q(1), b: q(1), c: q(2), Op: pt(-3, -3) },
    manipulation: "Déplace $O'$ et vérifie que la construction donne toujours le même point G : il n'y a pas deux points possibles.",
    observation: "Si deux points G et $G'$ convenaient, que dirait-on de la distance entre eux ?",
    prediction: {
      enonce: "En écrivant $\\overrightarrow{GA_i}=\\overrightarrow{GG'}+\\overrightarrow{G'A_i}$ et en additionnant, on obtient $S\\,\\overrightarrow{GG'}+\\sum\\alpha_i\\overrightarrow{G'A_i}=\\vec 0$. Que vaut alors $S\\,\\overrightarrow{GG'}$ ?",
      saisie: { type: "choix", options: [{ id: "nul", libelle: "Le vecteur nul" }, { id: "gg", libelle: "Le vecteur GG′ lui-même" }, { id: "s", libelle: "Le nombre S" }] },
      verifier: verifChoix("nul", {
        nul: "Comme $\\sum\\alpha_i\\overrightarrow{G'A_i}=\\vec 0$, il reste $S\\,\\overrightarrow{GG'}=\\vec 0$ ; avec $S\\neq 0$, on a $G=G'$.",
        gg: "Revois la relation : le second terme est nul car $G'$ est un barycentre, donc il ne reste que $S\\,\\overrightarrow{GG'}$ égal à $\\vec 0$.",
        s: "Le résultat est un vecteur, pas un nombre : relis la relation qui définit $G'$.",
      }),
      solution: "nul",
      fausse: "s",
    },
    explication: "Le terme $\\sum\\alpha_i\\overrightarrow{G'A_i}$ est nul puisque $G'$ convient. Il reste $S\\,\\overrightarrow{GG'}=\\vec 0$. Comme $S\\neq 0$, le vecteur $\\overrightarrow{GG'}$ est nul : $G=G'$.",
    conclusion: "Si $S\\neq 0$, le point G existe (on le construit) et il est unique (deux solutions seraient confondues).",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const texteCoord = (A: Pt) => `(${decQ(A.x, 2)}\\,;\\,${decQ(A.y, 2)})`;

/** Découverte : vecteur AG avec l'origine placée en A, pour deux points. */
const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 37 + 5);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const A = pt(entierEntre(r, -4, 3), entierEntre(r, -3, 3));
  const B0 = pt(entierEntre(r, -4, 4), entierEntre(r, -3, 3));
  const B = egalPt(A, B0) ? pt(Number(B0.x.n) + 1, B0.y) : B0;
  const ps = [pp("A", A.x, A.y, a), pp("B", B.x, B.y, b)];
  const AG = vecteurOG(ps, A)!;
  const AB = vec(A, B);
  return {
    niveau: 1,
    enonce: `Découverte. Soit $A${texteCoord(A)}$ et $B${texteCoord(B)}$ avec les coefficients $\\alpha=${a}$ et $\\beta=${b}$. On prend $A$ comme origine. Calcule les coordonnées du vecteur $\\overrightarrow{AG}=\\dfrac{1}{\\alpha+\\beta}\\left(\\alpha\\overrightarrow{AA}+\\beta\\overrightarrow{AB}\\right)$, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(AG, "Le terme $\\alpha\\overrightarrow{AA}$ est nul : il reste $\\dfrac{\\beta}{\\alpha+\\beta}\\overrightarrow{AB}$."),
    indices: ["$\\overrightarrow{AA}=\\vec 0$.", `Les coordonnées de $\\overrightarrow{AB}$ sont $(${texQ(AB.x)}\\,;\\,${texQ(AB.y)})$ et $\\alpha+\\beta=${a + b}$.`],
    correction: `Avec $\\overrightarrow{AA}=\\vec 0$ : $\\overrightarrow{AG}=\\dfrac{${b}}{${a + b}}\\overrightarrow{AB}=\\dfrac{${b}}{${a + b}}(${texQ(AB.x)}\\,;\\,${texQ(AB.y)})=(${texQ(AG.x)}\\,;\\,${texQ(AG.y)})$.`,
    solution: ascPt(AG),
    fausse: ascPt(AB),
  };
};

/** Application : coordonnées de G depuis une origine O′ donnée (trois points). */
const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 71 + 13);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const c = entierEntre(r, 1, 3);
  const A = pt(entierEntre(r, -5, -1), entierEntre(r, -4, 4));
  const B = pt(entierEntre(r, 1, 5), entierEntre(r, -4, 4));
  const C = pt(entierEntre(r, -3, 3), entierEntre(r, -5, 5));
  const Op = pt(entierEntre(r, -5, 5), entierEntre(r, -5, 5));
  const ps = [pp("A", A.x, A.y, a), pp("B", B.x, B.y, b), pp("C", C.x, C.y, c)];
  const w = vecteurPondere(ps, Op);
  const og = vecteurOG(ps, Op)!;
  const G = plus(Op, og);
  return {
    niveau: 3,
    enonce: `Application. Soit $A${texteCoord(A)}$, $B${texteCoord(B)}$, $C${texteCoord(C)}$ avec les coefficients $${a}$, $${b}$, $${c}$, et l'origine auxiliaire $O'${texteCoord(Op)}$. Donne les coordonnées du barycentre G, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(G, "Calcule d'abord $\\sum\\alpha_i\\overrightarrow{O'A_i}$, divise par $S$ pour obtenir $\\overrightarrow{O'G}$, puis ajoute aux coordonnées de $O'$ (ou calcule G avec une autre origine : le résultat est le même)."),
    indices: [`La somme des coefficients vaut $S=${a + b + c}$.`, "$G$ ne dépend pas de l'origine : tu peux aussi prendre l'origine du repère $O(0\\,;0)$ et utiliser $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$."],
    correction: `$\\sum\\alpha_i\\overrightarrow{O'A_i}=(${texQ(w.x)}\\,;\\,${texQ(w.y)})$, donc $\\overrightarrow{O'G}=\\dfrac{1}{${a + b + c}}(${texQ(w.x)}\\,;\\,${texQ(w.y)})=(${texQ(og.x)}\\,;\\,${texQ(og.y)})$ et $G(${texQ(G.x)}\\,;\\,${texQ(G.y)})$. Avec une autre origine, on trouve le même point.`,
    solution: ascPt(G),
    fausse: ascPt(plus(G, pt(1, 0))),
  };
};

/** Application (manipulation) : placer l'origine auxiliaire en G. */
const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 23 + 31);
  const G = pt(entierEntre(r, -3, 3), entierEntre(r, -3, 3));
  const C = pt(entierEntre(r, -4, 4), entierEntre(r, -4, 4));
  const A = pt(entierEntre(r, -5, 5), entierEntre(r, -5, 5));
  // α = β = 1, γ = 2, S = 4 : B = 4G − 2C − A.
  const B = pt(4 * Number(G.x.n) - 2 * Number(C.x.n) - Number(A.x.n), 4 * Number(G.y.n) - 2 * Number(C.y.n) - Number(A.y.n));
  const preset: P = { A, B, C, a: q(1), b: q(1), c: q(2), Op: pt(Number(G.x.n) + 2, Number(G.y.n) + 1) };
  return {
    niveau: 4,
    enonce: `Application (manipulation). Les points $A${texteCoord(A)}$, $B${texteCoord(B)}$, $C${texteCoord(C)}$ portent les coefficients $1$, $1$ et $2$. Place l'origine auxiliaire $O'$ de sorte que la somme $\\sum\\alpha_i\\overrightarrow{O'A_i}$ soit le vecteur nul.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["La somme est nulle quand la flèche épaisse disparaît.", "Si $\\sum\\alpha_i\\overrightarrow{O'A_i}=\\vec 0$, alors $\\overrightarrow{O'G}=\\vec 0$ : où est donc $O'$ ?"],
    correction: `Comme $\\overrightarrow{O'G}=\\dfrac{1}{S}\\sum\\alpha_i\\overrightarrow{O'A_i}$, la somme est nulle exactement quand $O'=G$. Ici $S=4$ et $G(${texQ(G.x)}\\,;\\,${texQ(G.y)})$.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Déplace $O'$ (souris, doigt, flèches ou champs numériques), puis appuie sur « Vérifier ».",
      verifier: (p) => {
        const intacts = egalPt(p.A, A) && egalPt(p.B, B) && egalPt(p.C, C) && estNul(add(p.a, q(-1))) && estNul(add(p.b, q(-1))) && estNul(add(p.c, q(-2)));
        if (!intacts) return rate("Garde A, B, C et les coefficients tels qu'ils sont : seule l'origine $O'$ doit bouger.");
        const w = vecteurPondere([pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)], p.Op);
        return estNul(w.x) && estNul(w.y) ? bravo("La somme est nulle : $O'$ est confondue avec G.") : rate("La somme n'est pas nulle. Regarde la flèche épaisse : elle disparaît quand $O'$ est bien placée.");
      },
      solutionP: { ...preset, Op: G },
      fausseP: preset,
    },
  };
};

/** Raisonnement : changer d'origine, Σ αᵢ·ΩAᵢ = S·ΩO′ + Σ αᵢ·O′Aᵢ. */
const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 59 + 17);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const c = entierEntre(r, 1, 3);
  const A = pt(entierEntre(r, -4, 4), entierEntre(r, -4, 4));
  const B = pt(entierEntre(r, -4, 4), entierEntre(r, -4, 4));
  const C = pt(entierEntre(r, -4, 4), entierEntre(r, -4, 4));
  const Op = pt(entierEntre(r, -4, 4), entierEntre(r, -4, 4));
  const Om = pt(entierEntre(r, -4, 4), entierEntre(r, -4, 4));
  const ps = [pp("A", A.x, A.y, a), pp("B", B.x, B.y, b), pp("C", C.x, C.y, c)];
  const w1 = vecteurPondere(ps, Op);
  const w2 = vecteurPondere(ps, Om);
  const S = a + b + c;
  return {
    niveau: 5,
    enonce: `Raisonnement. Trois points A, B, C portent les coefficients $${a}$, $${b}$, $${c}$ (somme $S=${S}$). On sait que $\\sum\\alpha_i\\overrightarrow{O'A_i}=(${texQ(w1.x)}\\,;\\,${texQ(w1.y)})$ avec $O'${texteCoord(Op)}$. Sans connaître A, B, C, calcule les coordonnées de $\\sum\\alpha_i\\overrightarrow{\\Omega A_i}$ pour le point $\\Omega${texteCoord(Om)}$, sous la forme $(x\\,;\\,y)$.`,
    saisie: { type: "texte", placeholder: "(x ; y)" },
    verifier: verifPoint(w2, "Écris $\\overrightarrow{\\Omega A_i}=\\overrightarrow{\\Omega O'}+\\overrightarrow{O'A_i}$ puis additionne avec les coefficients : le résultat vaut $S\\,\\overrightarrow{\\Omega O'}+\\sum\\alpha_i\\overrightarrow{O'A_i}$."),
    indices: ["Utilise la relation de Chasles avec le point $O'$.", `On obtient $S\\,\\overrightarrow{\\Omega O'}+\\sum\\alpha_i\\overrightarrow{O'A_i}$ avec $S=${S}$.`],
    correction: `$\\sum\\alpha_i\\overrightarrow{\\Omega A_i}=S\\,\\overrightarrow{\\Omega O'}+\\sum\\alpha_i\\overrightarrow{O'A_i}$. Ici $\\overrightarrow{\\Omega O'}=(${texQ(vec(Om, Op).x)}\\,;\\,${texQ(vec(Om, Op).y)})$, donc la somme vaut $${S}\\times(${texQ(vec(Om, Op).x)}\\,;\\,${texQ(vec(Om, Op).y)})+(${texQ(w1.x)}\\,;\\,${texQ(w1.y)})=(${texQ(w2.x)}\\,;\\,${texQ(w2.y)})$.`,
    solution: ascPt(w2),
    fausse: ascPt({ x: add(w2.x, q(1)), y: w2.y }),
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "existence-unicite",
  objectif: "Construis le barycentre G à partir d'une origine auxiliaire $O'$ quelconque avec $\\overrightarrow{O'G}=\\dfrac1S\\sum\\alpha_i\\overrightarrow{O'A_i}$, puis constate que G ne dépend pas de ce choix, ce qui explique son existence et son unicité.",
  defaut: DEF,
  exemples: [
    { libelle: "Trois coefficients positifs", p: DEF },
    { libelle: "Origine en A", p: { A: pt(-3, 1), B: pt(3, 2), C: pt(1, -3), a: q(2), b: q(1), c: q(1), Op: pt(-3, 1) } },
    { libelle: "Un coefficient négatif", p: { A: pt(-3, 0), B: pt(3, 0), C: pt(0, 4), a: q(3), b: q(2), c: q(-1), Op: pt(-4, -3) } },
    { libelle: "Cas limite : somme nulle", p: { A: pt(-3, 1), B: pt(3, 2), C: pt(0, -3), a: q(1), b: q(1), c: q(-2), Op: pt(-2, 3) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi4],
  decouvrir: {
    notion: "Si $S=\\sum\\alpha_i\\neq 0$, le barycentre G existe : pour une origine quelconque $O'$, c'est le point défini par $\\overrightarrow{O'G}=\\dfrac1S\\sum\\alpha_i\\overrightarrow{O'A_i}$. Il est unique : si G et $G'$ conviennent, alors $S\\,\\overrightarrow{GG'}=\\vec 0$, donc $G=G'$.",
    situation: "Trois points pondérés et une origine auxiliaire $O'$ que tu peux déplacer. La flèche épaisse est la somme des vecteurs pondérés issus de $O'$.",
    observer: [
      "Quand tu déplaces $O'$, la flèche épaisse et la flèche $\\overrightarrow{O'G}$ changent.",
      "Le point G, lui, reste immobile.",
      "Les trois constructions affichées (depuis $O'$, $O''$ et $O$) donnent le même point.",
      "Si $S=0$, la formule demande une division par $0$ : aucun point G n'est construit.",
    ],
    conclusion: "Pour $S\\neq 0$, la formule $\\overrightarrow{O'G}=\\dfrac1S\\sum\\alpha_i\\overrightarrow{O'A_i}$ définit un point qui ne dépend pas de $O'$ : le barycentre existe et il est unique.",
  },
};

export default function E09(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
