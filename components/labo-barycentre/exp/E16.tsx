"use client";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { Bouton } from "@/components/labo-moivre/ui";
import { alignes, barycentre, det, egalPt, fois, pp, pt, sommeCoeffs, triangleNonDegenere, vec, type PP, type Pt } from "@/lib/barycentre29/moteur";
import { texVec } from "@/lib/barycentre29/outils";
import { COUL29 } from "@/lib/barycentre29/registre";
import { add, ascQ, decQ, div, egal, estNul, q, texQ, texQp, type Q } from "@/lib/barycentre29/rationnel";
import { bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Fleche29, Segment29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : trois points pondérés et le regroupement choisi (0 : A et B ; 1 : B et C ; 2 : C et A). */
interface P {
  A: Pt;
  B: Pt;
  C: Pt;
  a: Q;
  b: Q;
  c: Q;
  g: 0 | 1 | 2;
}

const DEF: P = { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(2), b: q(1), c: q(3), g: 1 };

const NOMS = ["A", "B", "C"] as const;
const GREC = ["\\alpha", "\\beta", "\\gamma"] as const;
/** Regroupements possibles : deux points regroupés en un barycentre partiel, le troisième point reste seul. */
const GROUPES = [
  { nom: "I", pair: [0, 1], tiers: 2 },
  { nom: "J", pair: [1, 2], tiers: 0 },
  { nom: "K", pair: [2, 0], tiers: 1 },
] as const;

const systeme = (p: P): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];
const lePoint = (p: P, k: number): Pt => [p.A, p.B, p.C][k];
const leCoeff = (p: P, k: number): Q => [p.a, p.b, p.c][k];

export type StatutE16 = "ok" | "somme-nulle" | "groupe-nul" | "droite-indefinie";

export interface GroupeE16 {
  nom: string;
  /** Somme des coefficients du groupe (coefficient du barycentre partiel). */
  Sp: Q;
  /** Barycentre partiel (null si Sp = 0). */
  H: Pt | null;
  /** Point resté seul. */
  tiers: Pt;
  /** Rapport k tel que tiersG = k·tiersH (null si H ou G n'existe pas). */
  k: Q | null;
  /** La droite (tiers H) est-elle définie (H ≠ tiers) ? */
  droiteDefinie: boolean;
  /** La relation tiersG = k·tiersH est-elle vérifiée par les coordonnées ? */
  relation: boolean | null;
  /** Tiers, H et G sont-ils alignés (déterminant nul) ? */
  alignes: boolean | null;
  statut: StatutE16;
}

export interface ResultatE16 {
  S: Q;
  G: Pt | null;
  groupes: [GroupeE16, GroupeE16, GroupeE16];
  /** Groupe choisi par l'élève. */
  choisi: GroupeE16;
}

/** Barycentre G de trois points, regroupements partiels et justification vectorielle de l'alignement. */
export function calculerE16(p: P): ResultatE16 {
  const ps = systeme(p);
  const S = sommeCoeffs(ps);
  const b = barycentre(ps);
  const G = b.type === "unique" ? b.G : null;
  const groupe = (idx: 0 | 1 | 2): GroupeE16 => {
    const g = GROUPES[idx];
    const [i, j] = g.pair;
    const Sp = add(leCoeff(p, i), leCoeff(p, j));
    const bp = barycentre([ps[i], ps[j]]);
    const H = bp.type === "unique" ? bp.G : null;
    const tiers = lePoint(p, g.tiers);
    const droiteDefinie = H !== null && !egalPt(H, tiers);
    const k = H !== null && G !== null ? div(Sp, S) : null;
    const relation = k !== null && H !== null && G !== null ? egalPt(vec(tiers, G), fois(k, vec(tiers, H))) : null;
    const al = H !== null && G !== null ? alignes(tiers, H, G) : null;
    const statut: StatutE16 = estNul(S) ? "somme-nulle" : H === null ? "groupe-nul" : !droiteDefinie ? "droite-indefinie" : "ok";
    return { nom: g.nom, Sp, H, tiers, k, droiteDefinie, relation, alignes: al, statut };
  };
  const groupes: [GroupeE16, GroupeE16, GroupeE16] = [groupe(0), groupe(1), groupe(2)];
  return { S, G, groupes, choisi: groupes[p.g] };
}

/** Seuils d'apparition des éléments selon l'étape et le statut. */
function seuils(s: StatutE16) {
  if (s === "ok") return { pair: 2, H: 3, G: 4, rel: 5, droite: 6 };
  if (s === "groupe-nul") return { pair: 3, H: 99, G: 5, rel: 99, droite: 99 };
  if (s === "droite-indefinie") return { pair: 2, H: 3, G: 4, rel: 99, droite: 99 };
  return { pair: 3, H: 3, G: 99, rel: 99, droite: 99 };
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const r = calculerE16(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const g = GROUPES[p.g];
  const ch = r.choisi;
  const s = seuils(ch.statut);
  const [i, j] = g.pair;
  const montrerPair = libre || e >= s.pair;
  const montrerH = (libre || e >= s.H) && ch.H !== null;
  const montrerG = (libre || e >= s.G) && r.G !== null;
  const rel = (libre || e >= s.rel) && ch.H !== null && r.G !== null;
  const droite = (libre || e >= s.droite) && ch.droiteDefinie && ch.H !== null;
  const nt = NOMS[g.tiers];
  const coul = [COUL29.A, COUL29.B, COUL29.C];
  const formes = ["rond", "carre", "triangle"] as const;
  const coefs = [p.a, p.b, p.c];
  const suivis = [p.A, p.B, p.C, ...(ch.H ? [ch.H] : []), ...(r.G ? [r.G] : [])];
  return (
    <Plan29
      etiquette={`Figure : le triangle ABC pondéré, le barycentre partiel ${g.nom} de ${NOMS[i]} et ${NOMS[j]}, le barycentre G et la droite (${nt}${g.nom})`}
      points={[
        ...NOMS.map((n, k) => ({ id: n, p: lePoint(p, k), couleur: coul[k], etiquette: `${n} (${decQ(coefs[k], 2)})`, forme: formes[k], deplacable: libre })),
        ...(montrerH && ch.H ? [{ id: "H", p: ch.H, couleur: COUL29.D, etiquette: `${g.nom} (${decQ(ch.Sp, 2)})`, forme: "losange" as const }] : []),
        ...(montrerG && r.G ? [{ id: "G", p: r.G, couleur: COUL29.G, etiquette: "G", forme: "etoile" as const, gros: true }] : []),
      ]}
      suivis={suivis}
      onDeplacer={(id, np) => setP({ ...p, [id]: np })}
      reinit={`${etape === null}`}
      dessous={(o) => (
        <>
          <Segment29 o={o} de={p.A} vers={p.B} couleur={COUL29.aux} epaisseur={1.2} />
          <Segment29 o={o} de={p.B} vers={p.C} couleur={COUL29.aux} epaisseur={1.2} />
          <Segment29 o={o} de={p.C} vers={p.A} couleur={COUL29.aux} epaisseur={1.2} />
          {montrerPair && <Segment29 o={o} de={lePoint(p, i)} vers={lePoint(p, j)} couleur={COUL29.D} epaisseur={3} />}
          {droite && ch.H && <Segment29 o={o} de={ch.tiers} vers={ch.H} couleur={COUL29.G} epaisseur={1.6} pointille prolonge />}
          {rel && ch.H && r.G && (
            <>
              <Fleche29 o={o} de={ch.tiers} vers={ch.H} couleur={COUL29.D} epaisseur={2} etiquette={`${nt}${g.nom}`} />
              <Fleche29 o={o} de={ch.tiers} vers={r.G} couleur={COUL29.G} epaisseur={3} etiquette={`${nt}G`} />
            </>
          )}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "A (rond), B (carré), C (triangle) : points pondérés" },
            { couleur: COUL29.D, texte: `${g.nom} (losange) : barycentre partiel de ${NOMS[i]} et ${NOMS[j]}, trait épais` },
            { couleur: COUL29.G, texte: `G (étoile) ; droite en pointillés : (${nt}${g.nom})` },
          ]}
        />
      }
    />
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Choix du regroupement">
        <span className="text-xs font-semibold text-fh-ardoise/80">Regroupement choisi :</span>
        {GROUPES.map((g, idx) => (
          <Bouton key={g.nom} variante={p.g === idx ? "plein" : undefined} onClick={() => setP({ ...p, g: idx as 0 | 1 | 2 })}>
            {NOMS[g.pair[0]]} et {NOMS[g.pair[1]]} (point {g.nom})
          </Bouton>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <CurseurQ etiquette="Coefficient α (de A)" valeur={p.a} min={-6} max={8} pas={q(1)} onChange={(a) => setP({ ...p, a })} />
        <CurseurQ etiquette="Coefficient β (de B)" valeur={p.b} min={-6} max={8} pas={q(1)} onChange={(b) => setP({ ...p, b })} />
        <CurseurQ etiquette="Coefficient γ (de C)" valeur={p.c} min={-6} max={8} pas={q(1)} onChange={(c) => setP({ ...p, c })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <ChampPoint nom="A" valeur={p.A} onChange={(A) => setP({ ...p, A })} />
        <ChampPoint nom="B" valeur={p.B} onChange={(B) => setP({ ...p, B })} />
        <ChampPoint nom="C" valeur={p.C} onChange={(C) => setP({ ...p, C })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace A, B, C à la souris, au doigt ou avec les flèches du clavier (Maj : pas plus grand), ou tape leurs coordonnées. Change le regroupement pour comparer les trois droites.</p>
    </div>
  );
}

const texGroupe = (p: P, g: (typeof GROUPES)[number]) => `\\mathrm{bar}\\left\\{(${NOMS[g.pair[0]]}\\,;${texQ(leCoeff(p, g.pair[0]))}),(${NOMS[g.pair[1]]}\\,;${texQ(leCoeff(p, g.pair[1]))})\\right\\}`;

function Lecture({ p }: { p: P }) {
  const r = calculerE16(p);
  const g = GROUPES[p.g];
  const ch = r.choisi;
  const nt = NOMS[g.tiers];
  const sTex = `S=${texQ(p.a)}+${texQp(p.b)}+${texQp(p.c)}=${texQ(r.S)}`;
  const base = [
    { e: "Somme des coefficients", tex: sTex },
    { e: `Regroupement (${NOMS[g.pair[0]]}, ${NOMS[g.pair[1]]})`, tex: `${g.nom}=${texGroupe(p, g)}` },
    { e: `Coefficient de ${g.nom}`, tex: `${GREC[g.pair[0]]}+${GREC[g.pair[1]]}=${texQ(ch.Sp)}` },
  ];
  if (ch.statut === "somme-nulle") {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Alerte>
          La somme des trois coefficients vaut <b>0</b> : le barycentre G n&apos;existe pas, donc il n&apos;y a aucun alignement à démontrer. Le regroupement ne permet pas de conclure.
        </Alerte>
        <Resultats items={base} />
      </div>
    );
  }
  if (ch.statut === "groupe-nul" || ch.H === null) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Alerte>
          Les coefficients de {NOMS[g.pair[0]]} et {NOMS[g.pair[1]]} ont une somme <b>nulle</b> : le point {g.nom} n&apos;existe pas, ce regroupement est interdit. Choisis un autre regroupement (le barycentre G, lui, existe).
        </Alerte>
        <Resultats items={[...base, ...(r.G ? [{ e: "Barycentre G", tex: `G\\left(${texQ(r.G.x)}\\,;\\,${texQ(r.G.y)}\\right)` }] : [])]} />
      </div>
    );
  }
  const G = r.G!;
  const autres = r.groupes.map((x, idx) => (idx === p.g ? null : `${x.nom} (${NOMS[GROUPES[idx].pair[0]]}, ${NOMS[GROUPES[idx].pair[1]]}) : ${x.H ? `coefficient ${decQ(x.Sp, 2)}` : "somme nulle, impossible"}`)).filter((x) => x !== null);
  if (!ch.droiteDefinie) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Alerte>
          Le point {g.nom} est confondu avec {nt} : la droite ({nt}{g.nom}) n&apos;est pas définie par deux points distincts. G est alors confondu avec eux ; l&apos;alignement de {nt}, {g.nom} et G n&apos;a pas de sens comme propriété de droite. Déplace un point ou change un coefficient.
        </Alerte>
        <Resultats items={[...base, { e: `Coordonnées de ${g.nom}`, tex: `${g.nom}\\left(${texQ(ch.H.x)}\\,;\\,${texQ(ch.H.y)}\\right)` }, { e: "Barycentre G", tex: `G\\left(${texQ(G.x)}\\,;\\,${texQ(G.y)}\\right)` }]} />
      </div>
    );
  }
  const u = vec(ch.tiers, ch.H);
  const w = vec(ch.tiers, G);
  const k = ch.k!;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {!triangleNonDegenere(p.A, p.B, p.C) && <Alerte>Les points A, B, C sont alignés : le triangle est aplati. La relation vectorielle reste vraie, mais l&apos;alignement n&apos;apporte alors rien de plus.</Alerte>}
      <Resultats
        items={[
          ...base,
          { e: `Coordonnées de ${g.nom}`, tex: `${g.nom}\\left(${texQ(ch.H.x)}\\,;\\,${texQ(ch.H.y)}\\right)` },
          { e: "Associativité", tex: `G=\\mathrm{bar}\\left\\{(${g.nom}\\,;${texQ(ch.Sp)}),(${nt}\\,;${texQ(leCoeff(p, g.tiers))})\\right\\}` },
          { e: "Coordonnées de G", tex: `G\\left(${texQ(G.x)}\\,;\\,${texQ(G.y)}\\right)` },
          { e: "Relation vectorielle", tex: `\\overrightarrow{${nt}G}=\\dfrac{${GREC[g.pair[0]]}+${GREC[g.pair[1]]}}{S}\\,\\overrightarrow{${nt}${g.nom}}=${texQ(k)}\\,\\overrightarrow{${nt}${g.nom}}` },
          { e: `Vecteurs ${nt}${g.nom} et ${nt}G`, tex: `\\overrightarrow{${nt}${g.nom}}=${texVec(u)}\\quad\\overrightarrow{${nt}G}=${texVec(w)}` },
          { e: "Colinéarité (déterminant)", tex: `${texQ(u.x)}\\times${texQp(w.y)}-${texQp(u.y)}\\times${texQp(w.x)}=${texQ(det(u, w))}` },
          { e: "Conclusion", noeud: <span className="text-sm">{ch.alignes && ch.relation ? `${nt}, ${g.nom} et G sont alignés : G est sur la droite (${nt}${g.nom}).` : "Vérification en défaut."}</span> },
          { e: "Autres regroupements", noeud: <span className="text-sm">{autres.join(" ; ")}</span> },
        ]}
      />
    </div>
  );
}

function etapes(p: P): Etape[] {
  const r = calculerE16(p);
  const g = GROUPES[p.g];
  const ch = r.choisi;
  const [i, j] = g.pair;
  const n1 = NOMS[i];
  const n2 = NOMS[j];
  const nt = NOMS[g.tiers];
  const c1 = GREC[i];
  const c2 = GREC[j];
  const ct = GREC[g.tiers];
  const h = g.nom;
  const sTex = `S=${texQ(p.a)}+${texQp(p.b)}+${texQp(p.c)}=${texQ(r.S)}`;
  const poser: Etape = {
    que: "On repère les points pondérés $(A,\\alpha)$, $(B,\\beta)$, $(C,\\gamma)$ et on calcule la somme des coefficients.",
    pourquoi: "Le barycentre G n'existe que si $S=\\alpha+\\beta+\\gamma\\neq 0$ (définition).",
    obtient: `$\\alpha=${texQ(p.a)}$, $\\beta=${texQ(p.b)}$, $\\gamma=${texQ(p.c)}$ et $S=${texQ(r.S)}$.`,
    tex: [sTex],
  };
  if (ch.statut === "somme-nulle") {
    return [
      poser,
      { que: "On regarde si G existe.", pourquoi: "Avec $S=0$, il n'y a pas de barycentre (cours, partie 9).", obtient: "G n'existe pas : il n'y a rien à aligner." },
      { que: `On regroupe $${n1}$ et $${n2}$ en un barycentre partiel $${h}$.`, pourquoi: "Un barycentre partiel existe si la somme de ses deux coefficients est non nulle.", obtient: ch.H ? `$${h}$ existe, de coefficient $${texQ(ch.Sp)}$.` : `La somme $${c1}+${c2}$ est nulle : $${h}$ n'existe pas non plus.` },
      { que: `On voudrait écrire $G=\\mathrm{bar}\\{(${h}\\,;${c1}+${c2}),(${nt}\\,;${ct})\\}$.`, pourquoi: "L'associativité regroupe des points d'un système qui a un barycentre : ici le système n'en a pas.", obtient: "Le regroupement ne conduit à aucun point G." },
      { que: "On conclut.", pourquoi: "L'alignement par barycentre s'appuie sur l'existence de G.", obtient: "Change un coefficient pour que $S\\neq 0$ : G et la droite réapparaissent." },
    ];
  }
  if (ch.statut === "groupe-nul") {
    return [
      poser,
      { que: `On choisit de regrouper $${n1}$ et $${n2}$.`, pourquoi: "Pour utiliser l'associativité, on regroupe des points dont la somme des coefficients n'est pas nulle.", obtient: `On calcule $${c1}+${c2}=${texQ(ch.Sp)}$.`, tex: [`${c1}+${c2}=${texQ(ch.Sp)}`] },
      { que: `On cherche le barycentre partiel $${h}$ de $${n1}$ et $${n2}$.`, pourquoi: "Un groupe de somme nulle n'a pas de barycentre (cours, partie 9).", obtient: `$${h}$ n'existe pas.` },
      { que: "On en déduit que ce regroupement est interdit.", pourquoi: "On ne peut remplacer le groupe par un point pondéré que si la somme de ses coefficients est non nulle (cours, partie 11).", obtient: "Il faut choisir un autre regroupement." },
      { que: "On change de regroupement.", pourquoi: "Le barycentre G existe puisque $S\\neq 0$ : on peut le décrire avec un autre groupe de deux points.", obtient: `G a pour coordonnées $\\left(${texQ(r.G!.x)}\\,;\\,${texQ(r.G!.y)}\\right)$.` },
      { que: "On conclut.", pourquoi: "Un regroupement valide a une somme de coefficients non nulle.", obtient: "Teste les deux autres regroupements pour retrouver un alignement." },
    ];
  }
  const G = r.G!;
  const H = ch.H!;
  const debutGroupe: Etape[] = [
    poser,
    { que: `On choisit de regrouper $${n1}$ et $${n2}$.`, pourquoi: `Leurs coefficients ont une somme non nulle : $${c1}+${c2}=${texQ(ch.Sp)}\\neq 0$, donc le barycentre partiel existe.`, obtient: `Le regroupement $\\{${n1},${n2}\\}$ est valide.`, tex: [`${c1}+${c2}=${texQ(ch.Sp)}`] },
    { que: `On construit $${h}=\\mathrm{bar}\\{(${n1}\\,;${c1}),(${n2}\\,;${c2})\\}$.`, pourquoi: "Formule du barycentre de deux points (cours, partie 3).", obtient: `$${h}\\left(${texQ(H.x)}\\,;\\,${texQ(H.y)}\\right)$ avec le coefficient $${texQ(ch.Sp)}$.` },
    { que: `On remplace le groupe par $(${h}\\,;${texQ(ch.Sp)})$ et on écrit $G=\\mathrm{bar}\\{(${h}\\,;${texQ(ch.Sp)}),(${nt}\\,;${ct})\\}$.`, pourquoi: "Associativité : on peut remplacer un groupe de somme non nulle par son barycentre affecté de la somme des coefficients (cours, partie 11).", obtient: `G est le barycentre de deux points : $${h}$ et $${nt}$. Il a pour coordonnées $\\left(${texQ(G.x)}\\,;\\,${texQ(G.y)}\\right)$.`, tex: [`G=\\mathrm{bar}\\{(${h}\\,;${texQ(ch.Sp)}),(${nt}\\,;${texQ(leCoeff(p, g.tiers))})\\}`] },
  ];
  if (ch.statut === "droite-indefinie") {
    return [
      ...debutGroupe,
      { que: `On compare les points $${h}$ et $${nt}$.`, pourquoi: `Pour parler de la droite $(${nt}${h})$, il faut deux points distincts.`, obtient: `$${h}$ est confondu avec $${nt}$ : la droite n'est pas définie et G est confondu avec eux.` },
      { que: "On conclut.", pourquoi: "Un alignement se démontre avec une droite définie par deux points distincts.", obtient: "Déplace un point ou change un coefficient pour retrouver un vrai alignement." },
    ];
  }
  const k = ch.k!;
  return [
    ...debutGroupe,
    {
      que: `On exprime $\\overrightarrow{${nt}G}$ en fonction de $\\overrightarrow{${nt}${h}}$.`,
      pourquoi: `Relation fondamentale avec $M=${nt}$ : $${texQ(ch.Sp)}\\,\\overrightarrow{${nt}${h}}+${ct}\\,\\overrightarrow{${nt}${nt}}=S\\,\\overrightarrow{${nt}G}$ et $\\overrightarrow{${nt}${nt}}=\\vec 0$.`,
      obtient: `$\\overrightarrow{${nt}G}=${texQ(k)}\\,\\overrightarrow{${nt}${h}}$.`,
      tex: [`\\overrightarrow{${nt}G}=\\dfrac{${c1}+${c2}}{S}\\,\\overrightarrow{${nt}${h}}`, `\\overrightarrow{${nt}G}=${texQ(k)}\\,\\overrightarrow{${nt}${h}}`],
    },
    {
      que: "On conclut à l'alignement.",
      pourquoi: `Deux vecteurs liés par $\\overrightarrow{${nt}G}=k\\,\\overrightarrow{${nt}${h}}$ sont colinéaires et ont le point $${nt}$ en commun ; comme $${nt}\\neq ${h}$, la droite $(${nt}${h})$ est définie.`,
      obtient: `Les points $${nt}$, $${h}$ et $G$ sont alignés : G est sur la droite $(${nt}${h})$.`,
      tex: [`\\overrightarrow{${nt}G}=k\\,\\overrightarrow{${nt}${h}}\\ \\Longrightarrow\\ ${nt},\\,${h},\\,G\\text{ alignés}`],
    },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Démontrer que A, G et J sont alignés",
    situation: "Le triangle $ABC$ a pour sommets $A(0\\,;0)$, $B(6\\,;0)$, $C(2\\,;6)$, avec les coefficients $2$, $1$ et $3$. On regroupe B et C en leur barycentre partiel $J$, et $G=\\mathrm{bar}\\{(A\\,;2),(B\\,;1),(C\\,;3)\\}$.",
    preset: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(2), b: q(1), c: q(3), g: 1 },
    manipulation: "Choisis le regroupement « B et C », puis déplace un des sommets : G reste sur la droite $(AJ)$.",
    observation: "Quels points sont pondérés ? Quel coefficient porte le point J ? Où se trouve G par rapport à A et à J ?",
    prediction: {
      enonce: "On a $\\overrightarrow{AG}=k\\,\\overrightarrow{AJ}$. Quelle est la valeur de $k$ ? (c'est le rapport du coefficient de J à la somme $S$)",
      saisie: { type: "texte", placeholder: "fraction ou décimal" },
      verifier: verifQ(q(2, 3), "Le coefficient de J est $1+3=4$ et la somme totale est $S=2+1+3=6$ : calcule $\\dfrac{4}{6}$."),
      solution: "2/3",
      fausse: "1/2",
    },
    explication: "J a pour coefficient $4$, donc $G=\\mathrm{bar}\\{(A\\,;2),(J\\,;4)\\}$ et $\\overrightarrow{AG}=\\dfrac{4}{6}\\overrightarrow{AJ}=\\dfrac23\\overrightarrow{AJ}$. Avec $J\\left(3\\,;\\dfrac92\\right)$, on trouve $G(2\\,;3)$.",
    conclusion: "Si $\\overrightarrow{AG}=k\\,\\overrightarrow{AJ}$, les points A, G, J sont alignés : G est sur la droite $(AJ)$, et la démonstration est vectorielle, pas visuelle.",
  },
  {
    titre: "Choisir le bon regroupement",
    situation: "Mêmes points et mêmes coefficients $2$, $1$, $3$. On regroupe maintenant A et B en leur barycentre partiel I.",
    preset: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(2), b: q(1), c: q(3), g: 0 },
    manipulation: "Choisis le regroupement « A et B » et lis les coordonnées de I dans la lecture.",
    observation: "Où se place I sur le segment $[AB]$ ? Est-il plus proche de A ou de B ?",
    prediction: {
      enonce: "Quelles sont les coordonnées de $I=\\mathrm{bar}\\{(A\\,;2),(B\\,;1)\\}$ ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(pt(2, 0), "Utilise $\\overrightarrow{AI}=\\dfrac{\\beta}{\\alpha+\\beta}\\overrightarrow{AB}$ avec $\\alpha=2$ et $\\beta=1$."),
      solution: "(2 ; 0)",
      fausse: "(3 ; 0)",
    },
    explication: "$\\overrightarrow{AI}=\\dfrac13\\overrightarrow{AB}=(2\\,;0)$, donc $I(2\\,;0)$, de coefficient $3$. Alors $G=\\mathrm{bar}\\{(I\\,;3),(C\\,;3)\\}$ est le milieu de $[CI]$ : il est sur la droite $(CI)$.",
    conclusion: "Chaque regroupement valide donne une droite passant par G : ici $(CI)$, avant $(AJ)$ pour le regroupement de B et C.",
  },
  {
    titre: "Un regroupement interdit",
    situation: "Les points $A(0\\,;0)$, $B(6\\,;0)$ et $C(2\\,;6)$ portent les coefficients $2$, $-2$ et $1$ ; on essaie de regrouper A et B.",
    preset: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(2), b: q(-2), c: q(1), g: 0 },
    manipulation: "Choisis le regroupement « A et B », puis essaie « B et C ».",
    observation: "Que dit la lecture pour le regroupement de A et B ? Le barycentre G existe-t-il quand même ?",
    prediction: {
      enonce: "Peut-on regrouper A et B pour utiliser l'associativité ?",
      saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui, le barycentre partiel existe" }, { id: "non", libelle: "Non, la somme de leurs coefficients est nulle" }] },
      verifier: verifChoix("non", { non: "$2+(-2)=0$ : le groupe n'a pas de barycentre partiel, le regroupement est interdit.", oui: "Calcule la somme des coefficients de A et B : elle vaut $2+(-2)=0$." }),
      solution: "non",
      fausse: "oui",
    },
    explication: "Le barycentre partiel de A et B demanderait de diviser par $2+(-2)=0$. On regroupe plutôt B et C, de somme $-2+1=-1\\neq 0$ : $G$ existe car $S=1$.",
    conclusion: "On ne regroupe que des points dont la somme des coefficients est non nulle ; sinon on choisit un autre groupe.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const texteCoord = (A: Pt) => `(${decQ(A.x, 2)}\\,;\\,${decQ(A.y, 2)})`;

/** Triangle non dégénéré tiré de manière déterministe. */
function triangleAlea(r: () => number): { A: Pt; B: Pt; C: Pt } {
  for (;;) {
    const A = pt(entierEntre(r, -5, 0), entierEntre(r, -4, 4));
    const B = pt(entierEntre(r, 1, 6), entierEntre(r, -4, 4));
    const C = pt(entierEntre(r, -3, 4), entierEntre(r, -5, 5));
    if (triangleNonDegenere(A, B, C)) return { A, B, C };
  }
}

/** Découverte : coefficient du barycentre partiel. */
const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 47 + 3);
  const b = entierEntre(r, 1, 4);
  let a = entierEntre(r, -2, 4);
  if (a + b === 0) a += 1;
  const c = entierEntre(r, 1, 4);
  return {
    niveau: 1,
    enonce: `Découverte. $I=\\mathrm{bar}\\{(A\\,;${a}),(B\\,;${b})\\}$ et G est le barycentre de $(A\\,;${a})$, $(B\\,;${b})$, $(C\\,;${c})$. Par associativité, $G=\\mathrm{bar}\\{(I\\,;m),(C\\,;${c})\\}$. Quelle est la valeur de $m$ ?`,
    saisie: { type: "texte", placeholder: "valeur de m" },
    verifier: verifQ(q(a + b), "Le coefficient du barycentre partiel est la somme des coefficients des points regroupés."),
    indices: ["Le point I remplace les deux points A et B.", "On additionne les coefficients de A et de B."],
    correction: `Le coefficient de I est la somme des coefficients de A et B : $m=${a}+${b < 0 ? `(${b})` : b}=${a + b}$.`,
    solution: String(a + b),
    fausse: String(a + b + 1),
  };
};

/** Application : le rapport k tel que CG = k CI. */
const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 71 + 5);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const c = entierEntre(r, -1, 3);
  const { A, B, C } = triangleAlea(r);
  const R = calculerE16({ A, B, C, a: q(a), b: q(b), c: q(c), g: 0 });
  const k = R.groupes[0].k!;
  return {
    niveau: 3,
    enonce: `Application. Soit $A${texteCoord(A)}$, $B${texteCoord(B)}$, $C${texteCoord(C)}$ avec les coefficients $${a}$, $${b}$, $${c}$. $I=\\mathrm{bar}\\{(A\\,;${a}),(B\\,;${b})\\}$ et G est le barycentre des trois points pondérés. On sait que G est sur la droite $(CI)$ : donne le réel $k$ tel que $\\overrightarrow{CG}=k\\,\\overrightarrow{CI}$.`,
    saisie: { type: "texte", placeholder: "fraction ou décimal" },
    verifier: verifQ(k, "Écris $G=\\mathrm{bar}\\{(I\\,;\\alpha+\\beta),(C\\,;\\gamma)\\}$ et utilise $\\overrightarrow{CG}=\\dfrac{\\alpha+\\beta}{\\alpha+\\beta+\\gamma}\\overrightarrow{CI}$."),
    indices: [`Le coefficient de I est $${a}+${b}=${a + b}$.`, `La somme totale est $S=${a + b + c}$.`],
    correction: `$G=\\mathrm{bar}\\{(I\\,;${a + b}),(C\\,;${c})\\}$ donc $\\overrightarrow{CG}=\\dfrac{${a + b}}{${a + b + c}}\\overrightarrow{CI}$, soit $k=${texQ(k)}$.`,
    solution: ascQ(k),
    fausse: ascQ(add(k, q(1, 2))),
  };
};

/** Application (manipulation) : régler γ pour que G soit le milieu de [CI]. */
const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 31 + 17);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const { A, B, C } = triangleAlea(r);
  const base = { A, B, C, a: q(a), b: q(b), g: 0 as const };
  const preset: P = { ...base, c: q(a + b + 2) };
  return {
    niveau: 4,
    enonce: `Application (manipulation). Soit $A${texteCoord(A)}$, $B${texteCoord(B)}$, $C${texteCoord(C)}$ avec $\\alpha=${a}$ et $\\beta=${b}$ ; I est le barycentre partiel de A et B (regroupement « A et B »). Règle le coefficient $\\gamma$ de C pour que G soit le milieu de $[CI]$.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["G est le milieu de $[CI]$ quand $\\overrightarrow{CG}=\\dfrac12\\overrightarrow{CI}$.", "Le rapport vaut $\\dfrac{\\alpha+\\beta}{\\alpha+\\beta+\\gamma}$ : écris qu'il est égal à $\\dfrac12$."],
    correction: `$\\dfrac{${a + b}}{${a + b}+\\gamma}=\\dfrac12$ donne $${a + b}+\\gamma=${2 * (a + b)}$, donc $\\gamma=${a + b}$ : le coefficient de C est égal à celui de I.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Règle $\\gamma$ avec le curseur ou le champ numérique en gardant le regroupement « A et B », puis appuie sur « Vérifier ».",
      verifier: (pm) => {
        const intacts = egalPt(pm.A, A) && egalPt(pm.B, B) && egalPt(pm.C, C) && egal(pm.a, q(a)) && egal(pm.b, q(b));
        if (!intacts) return rate("Garde A, B, C et les coefficients de A et B : seul le coefficient de C doit changer.");
        if (pm.g !== 0) return rate("Garde le regroupement « A et B » : le point I est celui de A et B.");
        const k = calculerE16(pm).groupes[0].k;
        return k !== null && egal(k, q(1, 2)) ? bravo("G est bien le milieu de $[CI]$ : $\\overrightarrow{CG}=\\dfrac12\\overrightarrow{CI}$.") : rate("G n'est pas le milieu de $[CI]$. Compare le rapport $\\dfrac{\\alpha+\\beta}{S}$ de la lecture avec $\\dfrac12$ et ajuste $\\gamma$.");
      },
      solutionP: { ...preset, c: q(a + b) },
      fausseP: preset,
    },
  };
};

/** Raisonnement : retrouver γ à partir du rapport k. */
const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 97 + 29);
  const a = entierEntre(r, 1, 3);
  const b = entierEntre(r, 1, 3);
  const m = a + b;
  let c = [1, 2, 3, 4, 5, -1, -2][entierEntre(r, 0, 6)];
  if (m + c === 0) c = 6;
  const k = div(q(m), q(m + c));
  return {
    niveau: 5,
    enonce: `Raisonnement. $A$, $B$, $C$ portent les coefficients $${a}$, $${b}$ et $\\gamma$ (inconnu, avec $${m}+\\gamma\\neq 0$). Le point I est le barycentre de $(A\\,;${a})$ et $(B\\,;${b})$. On sait que le barycentre G des trois points vérifie $\\overrightarrow{CG}=${texQ(k)}\\,\\overrightarrow{CI}$. Quelle est la valeur de $\\gamma$ ?`,
    saisie: { type: "texte", placeholder: "valeur de γ" },
    verifier: verifQ(q(c), "Utilise $\\overrightarrow{CG}=\\dfrac{\\alpha+\\beta}{\\alpha+\\beta+\\gamma}\\overrightarrow{CI}$ et résous l'équation d'inconnue $\\gamma$."),
    indices: [`$G=\\mathrm{bar}\\{(I\\,;${m}),(C\\,;\\gamma)\\}$ donc $k=\\dfrac{${m}}{${m}+\\gamma}$.`, "Multiplie en croix, puis isole $\\gamma$."],
    correction: `$\\dfrac{${m}}{${m}+\\gamma}=${texQ(k)}$ donne $${m}+\\gamma=${texQ(div(q(m), k))}$, donc $\\gamma=${c}$.`,
    solution: String(c),
    fausse: String(c + 1),
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "alignement",
  objectif: "Démontre un alignement avec les barycentres : regroupe deux points pondérés en un barycentre partiel, écris G comme barycentre de deux points et lis la relation vectorielle $\\overrightarrow{CG}=k\\,\\overrightarrow{CI}$ qui prouve que $C$, $I$ et $G$ sont alignés.",
  defaut: DEF,
  exemples: [
    { libelle: "B et C regroupés (cours)", p: DEF },
    { libelle: "A et B regroupés", p: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(2), b: q(1), c: q(3), g: 0 } },
    { libelle: "Un coefficient négatif", p: { A: pt(-3, -1), B: pt(3, -1), C: pt(0, 4), a: q(3), b: q(-1), c: q(2), g: 0 } },
    { libelle: "Cas limite : groupe de somme nulle", p: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(2), b: q(-2), c: q(1), g: 0 } },
    { libelle: "Cas limite : I confondu avec C", p: { A: pt(-2, 0), B: pt(4, 0), C: pt(1, 0), a: q(1), b: q(1), c: q(1), g: 0 } },
    { libelle: "Cas limite : somme nulle", p: { A: pt(0, 0), B: pt(6, 0), C: pt(2, 6), a: q(1), b: q(1), c: q(-2), g: 0 } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi4],
  decouvrir: {
    notion: "Si $P\\neq Q$ et $G=\\mathrm{bar}\\{(P\\,;p),(Q\\,;q)\\}$, alors G est sur la droite $(PQ)$. Pour trois points, on regroupe deux d'entre eux en un barycentre partiel I (somme des coefficients non nulle) : par associativité, $G=\\mathrm{bar}\\{(I\\,;\\alpha+\\beta),(C\\,;\\gamma)\\}$ est sur la droite $(CI)$.",
    situation: "Un triangle $ABC$ pondéré. Tu choisis les deux points à regrouper ; la figure montre leur barycentre partiel, le point G et la droite qui les contient.",
    observer: [
      "Quel que soit le regroupement valide, G est sur la droite joignant le point resté seul au barycentre partiel.",
      "La relation $\\overrightarrow{CG}=\\dfrac{\\alpha+\\beta}{S}\\overrightarrow{CI}$ démontre l'alignement : elle ne dépend pas de la figure.",
      "Trois regroupements possibles donnent trois droites qui passent toutes par G.",
      "Si les deux coefficients regroupés ont une somme nulle, le barycentre partiel n'existe pas : le regroupement est interdit.",
    ],
    conclusion: "Un alignement se démontre par une relation vectorielle : $\\overrightarrow{CG}=k\\,\\overrightarrow{CI}$. Il faut un regroupement de somme non nulle et deux points distincts pour que la droite soit définie.",
  },
};

export default function E16(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
