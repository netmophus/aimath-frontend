"use client";

import { useMemo, type ReactNode } from "react";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { Bouton } from "@/components/labo-moivre/ui";
import { analyserRegroupement, egalPt, pointBarycentre, pt, sommeCoeffs, type AnalyseRegroupement, type PP, type Pt } from "@/lib/barycentre29/moteur";
import { etiquetteCoeff, texPt, texSomme } from "@/lib/barycentre29/outils";
import { COUL29, COULEURS_POINTS_B29, FORMES_POINTS_B29, NOMS_POINTS_B29 } from "@/lib/barycentre29/registre";
import { add, estNul, q, texQ, type Q } from "@/lib/barycentre29/rationnel";
import { ascPt, bravo, rate, verifChoix, verifPoint, verifQ } from "@/lib/barycentre29/reponses";
import { entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampPoint, ChampQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import { Segment29 } from "../commun/Fleches29";
import Plan29 from "../commun/Plan29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/**
 * Paramètres : des points pondérés et deux regroupements proposés.
 * `m[r][s][i]` vaut vrai si le point i appartient au groupe s+1 du regroupement r+1 (un point peut être coché dans plusieurs groupes : c'est une erreur à repérer).
 */
interface P {
  pts: Pt[];
  a: Q[];
  m: boolean[][][];
}

const NB_GROUPES = 3;
const NB_REG = 2;
const POS_DEFAUT: Pt[] = [pt(-4, 0), pt(2, -1), pt(3, 5), pt(-2, 4), pt(5, 2)];
const COUL_REG = [COUL29.D, COUL29.E] as const;
const PREFIXE = ["H", "K"] as const;

/** Matrice d'appartenance à partir de listes d'indices : un regroupement = jusqu'à trois groupes. */
const matrice = (n: number, groupes: number[][]): boolean[][] => Array.from({ length: NB_GROUPES }, (_, s) => Array.from({ length: n }, (_, i) => (groupes[s] ?? []).includes(i)));
const config = (a: number[], r1: number[][], r2: number[][], pts: Pt[] = POS_DEFAUT): P => ({ pts: pts.slice(0, a.length), a: a.map((x) => q(x)), m: [matrice(a.length, r1), matrice(a.length, r2)] });

const DEF: P = config([2, 1, 1, 2], [[0, 1], [2, 3]], [[0, 2], [1, 3]]);

const texSys = (ps: readonly PP[]): string => `\\{${ps.map((p) => `(${p.nom},${texQ(p.a)})`).join(",")}\\}`;

export interface RegroupementE12 {
  /** Numéros (1 à 3) des groupes non vides. */
  slots: number[];
  groupes: number[][];
  analyse: AnalyseRegroupement;
  vide: boolean;
  oublies: number[];
  recouverts: Array<{ indice: number; slots: number[] }>;
  /** Numéros des groupes de somme nulle. */
  nulles: number[];
  valide: boolean;
  reduit: Pt | null;
}

export interface ResultatE12 {
  ps: PP[];
  S: Q;
  direct: Pt | null;
  regs: RegroupementE12[];
  /** Vrai si les deux regroupements sont valides et donnent le même point ; null si l'un n'est pas valide ou si G n'existe pas. */
  concordent: boolean | null;
}

function analyserUn(ps: PP[], m: boolean[][], r: number): RegroupementE12 {
  const slots = [0, 1, 2].filter((s) => ps.some((_, i) => m[s]?.[i])).map((s) => s + 1);
  const groupes = slots.map((s) => ps.map((_, i) => i).filter((i) => m[s - 1][i]));
  const analyse = analyserRegroupement(ps, groupes, true, slots.map((s) => `${PREFIXE[r]}${s}`));
  const oublies: number[] = [];
  const recouverts: RegroupementE12["recouverts"] = [];
  const nulles: number[] = [];
  for (const pb of analyse.problemes) {
    if (pb.type === "oublie") oublies.push(pb.indice);
    else if (pb.type === "recouvrement") recouverts.push({ indice: pb.indice, slots: pb.groupes.map((g) => slots[g]) });
    else if (pb.type === "somme-nulle") nulles.push(slots[pb.groupe]);
  }
  const vide = groupes.length === 0;
  const valide = analyse.valide && !vide;
  return { slots, groupes, analyse, vide, oublies, recouverts, nulles, valide, reduit: valide && analyse.systemeReduit ? pointBarycentre(analyse.systemeReduit) : null };
}

/** Diagnostic exact des deux regroupements : points oubliés, points comptés plusieurs fois, groupes de somme nulle ; barycentres obtenus. */
export function calculerE12(p: P): ResultatE12 {
  const ps: PP[] = p.pts.map((c, i) => ({ nom: NOMS_POINTS_B29[i], x: c.x, y: c.y, a: p.a[i] }));
  const regs = [analyserUn(ps, p.m[0], 0), analyserUn(ps, p.m[1], 1)];
  const direct = pointBarycentre(ps);
  const concordent = regs[0].reduit && regs[1].reduit ? egalPt(regs[0].reduit, regs[1].reduit) : null;
  return { ps, S: sommeCoeffs(ps), direct, regs, concordent };
}

/** Messages (français) décrivant ce qui rend un regroupement invalide. */
export function messagesE12(res: ResultatE12, r: number): string[] {
  const g = res.regs[r];
  const nom = (i: number) => res.ps[i].nom;
  const liste = (gi: number) => g.groupes[gi].map(nom).join(", ");
  if (g.vide) return ["Aucun groupe n'est formé."];
  const msgs: string[] = [];
  for (const o of g.recouverts) msgs.push(`Le point ${nom(o.indice)} est dans les groupes ${o.slots.join(" et ")} : il serait compté plusieurs fois.`);
  for (const i of g.oublies) msgs.push(`Le point ${nom(i)} n'est dans aucun groupe : il est oublié.`);
  for (const s of g.nulles) msgs.push(`Le groupe ${s} (${liste(g.slots.indexOf(s))}) a une somme de coefficients nulle : il n'a pas de barycentre partiel.`);
  return msgs;
}

/** Nombre de partitions de l'ensemble des points en deux groupes non vides dont les deux sommes de coefficients sont non nulles. */
export function compterPartitions(ps: readonly PP[]): number {
  const n = ps.length;
  let c = 0;
  for (let mask = 1; mask < (1 << n) - 1; mask++) {
    if ((mask & 1) === 0) continue;
    const g1: PP[] = [];
    const g2: PP[] = [];
    ps.forEach((x, i) => (mask & (1 << i) ? g1 : g2).push(x));
    if (!estNul(sommeCoeffs(g1)) && !estNul(sommeCoeffs(g2))) c++;
  }
  return c;
}

const signature = (groupes: number[][]): string => groupes.map((g) => [...g].sort((x, y) => x - y).join(",")).sort().join("|");

/** Un regroupement valide en deux groupes (à défaut, un seul groupe) qui diffère de `eviter` ; null s'il n'y en a pas. */
export function trouverRegroupement(ps: readonly PP[], eviter: number[][] = []): number[][] | null {
  const n = ps.length;
  const interdit = eviter.length > 0 ? signature(eviter) : null;
  for (let mask = 1; mask < (1 << n) - 1; mask++) {
    if ((mask & 1) === 0) continue;
    const g1: number[] = [];
    const g2: number[] = [];
    for (let i = 0; i < n; i++) (mask & (1 << i) ? g1 : g2).push(i);
    if (estNul(sommeCoeffs(g1.map((i) => ps[i]))) || estNul(sommeCoeffs(g2.map((i) => ps[i])))) continue;
    if (signature([g1, g2]) === interdit) continue;
    return [g1, g2];
  }
  const tous = ps.map((_, i) => i);
  return !estNul(sommeCoeffs(ps)) && signature([tous]) !== interdit ? [tous] : null;
}

const appartenance = (p: P, r: number, i: number): number[] => [0, 1, 2].filter((s) => p.m[r][s][i]).map((s) => s + 1);

function Vue({ p, setP, etape }: PropsVue<P>) {
  const res = useMemo(() => calculerE12(p), [p]);
  const libre = etape === null;
  const e = etape ?? 99;
  const regsVisibles = libre || e >= 6 ? [0, 1] : [0];
  const montrerTags = libre || e >= 2;
  const tag = (i: number) => {
    const t = regsVisibles.map((r) => {
      const s = appartenance(p, r, i);
      return s.length === 0 ? "–" : s.join("+");
    });
    return t.join("|");
  };
  const finals: Array<{ nom: string; p: Pt }> = [];
  if (libre || e >= 5) regsVisibles.forEach((r) => res.regs[r].reduit && finals.push({ nom: `R${r + 1}`, p: res.regs[r].reduit as Pt }));
  if ((libre || e >= 6) && res.direct) finals.push({ nom: "direct", p: res.direct });
  const fusion: Array<{ p: Pt; noms: string[] }> = [];
  for (const f of finals) {
    const x = fusion.find((y) => egalPt(y.p, f.p));
    if (x) x.noms.push(f.nom);
    else fusion.push({ p: f.p, noms: [f.nom] });
  }
  const partielsVisibles = libre || e >= 4 ? regsVisibles : [];
  const points = [
    ...res.ps.map((c, i) => ({
      id: `P${i}`,
      p: pt(c.x, c.y),
      couleur: COULEURS_POINTS_B29[i],
      etiquette: `${etiquetteCoeff(c.nom, c.a)}${montrerTags ? ` · ${tag(i)}` : ""}`,
      forme: FORMES_POINTS_B29[i],
      deplacable: libre,
    })),
    ...partielsVisibles.flatMap((r) =>
      res.regs[r].analyse.partiels.map((x) => ({
        id: `H${r}${x.groupe}`,
        p: pt(x.pointPondere.x, x.pointPondere.y),
        couleur: COUL_REG[r],
        etiquette: etiquetteCoeff(x.pointPondere.nom, x.pointPondere.a),
        forme: "losange" as const,
        gros: true,
      })),
    ),
    ...fusion.map((f, k) => ({
      id: `G${k}`,
      p: f.p,
      couleur: f.noms.length === 1 && f.noms[0] === "direct" ? COUL29.aux : COUL29.G,
      etiquette: `G (${f.noms.join(" = ")})`,
      forme: f.noms.length === 1 && f.noms[0] === "direct" ? ("croix" as const) : ("etoile" as const),
      gros: true,
    })),
  ];
  const suivis = [...res.ps, ...partielsVisibles.flatMap((r) => res.regs[r].analyse.partiels.map((x) => x.pointPondere)), ...finals.map((f) => f.p)];
  return (
    <Plan29
      etiquette="Figure : points pondérés, groupes des deux regroupements et barycentres obtenus"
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
          {partielsVisibles.flatMap((r) =>
            res.regs[r].analyse.partiels.flatMap((x) =>
              res.regs[r].groupes[x.groupe].map((i) => <Segment29 key={`s${r}-${x.groupe}-${i}`} o={o} de={pt(x.pointPondere.x, x.pointPondere.y)} vers={p.pts[i]} couleur={COUL_REG[r]} pointille epaisseur={1.5} />),
            ),
          )}
        </>
      )}
      enfant={
        <Legende
          items={[
            { couleur: COUL29.A, texte: "Après chaque coefficient : groupe dans le regroupement 1, puis dans le regroupement 2 (– : aucun, 1+2 : deux groupes)" },
            { couleur: COUL29.D, texte: "Losanges : barycentres partiels H (regroupement 1) et K (regroupement 2)" },
            { couleur: COUL29.G, texte: "Étoile : G obtenu ; croix grise : G calculé sur tous les points" },
          ]}
        />
      }
    />
  );
}

function CasesGroupes({ p, setP, r }: { p: P; setP: (p: P) => void; r: number }) {
  const basculer = (s: number, i: number) => setP({ ...p, m: p.m.map((rr, ri) => (ri !== r ? rr : rr.map((g, si) => (si !== s ? g : g.map((v, j) => (j === i ? !v : v)))))) });
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {Array.from({ length: NB_GROUPES }, (_, s) => (
        <fieldset key={s} className="m-0 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0 border-0 p-0">
          <legend className="sr-only">{`Groupe ${s + 1} du regroupement ${r + 1}`}</legend>
          <span className="text-xs font-bold text-fh-ardoise/80">Groupe {s + 1}</span>
          {p.pts.map((_, i) => (
            <label key={i} className="inline-flex min-h-11 items-center gap-1 text-sm text-fh-ardoise">
              <input type="checkbox" className="size-5" checked={p.m[r][s][i]} onChange={() => basculer(s, i)} />
              {NOMS_POINTS_B29[i]}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const res = useMemo(() => calculerE12(p), [p]);
  const proposer = (r: number) => {
    const g = trouverRegroupement(res.ps, res.regs[1 - r].valide ? res.regs[1 - r].groupes : []);
    if (g) setP({ ...p, m: p.m.map((rr, ri) => (ri === r ? matrice(p.pts.length, g) : rr)) });
  };
  const vider = (r: number) => setP({ ...p, m: p.m.map((rr, ri) => (ri === r ? matrice(p.pts.length, []) : rr)) });
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {Array.from({ length: NB_REG }, (_, r) => (
        <fieldset key={r} className="m-0 flex min-w-0 flex-col gap-2 rounded-lg border bg-white px-3 pb-2 pt-1" style={{ borderColor: COUL_REG[r] }}>
          <legend className="px-1 text-sm font-bold" style={{ color: COUL_REG[r] }}>
            Regroupement {r + 1}
          </legend>
          <CasesGroupes p={p} setP={setP} r={r} />
          <div className="flex flex-wrap gap-2">
            <Bouton onClick={() => proposer(r)}>Proposer un regroupement valide</Bouton>
            <Bouton onClick={() => vider(r)}>Vider</Bouton>
          </div>
        </fieldset>
      ))}
      {p.pts.map((c, i) => (
        <fieldset key={i} className="m-0 flex min-w-0 flex-wrap items-end gap-2 rounded-lg border border-fh-sable bg-white px-2 pb-2 pt-1">
          <legend className="px-1 text-xs font-bold" style={{ color: COULEURS_POINTS_B29[i] }}>
            Point {NOMS_POINTS_B29[i]}
          </legend>
          <ChampQ etiquette={`Coefficient de ${NOMS_POINTS_B29[i]}`} valeur={p.a[i]} min={-50} max={50} largeur="w-20" onChange={(a) => setP({ ...p, a: p.a.map((x, j) => (j === i ? a : x)) })} />
          <ChampPoint nom={`Coordonnées de ${NOMS_POINTS_B29[i]}`} valeur={c} onChange={(np) => setP({ ...p, pts: p.pts.map((x, j) => (j === i ? np : x)) })} />
        </fieldset>
      ))}
      <p className="m-0 text-xs text-fh-ardoise/70">Coche, pour chaque groupe, les points qui le composent. Un regroupement est valide si chaque point est dans exactement un groupe et si aucun groupe n&apos;a une somme de coefficients nulle.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const res = useMemo(() => calculerE12(p), [p]);
  const items: Array<{ e: string; tex?: string; noeud?: ReactNode }> = [{ e: "Somme de tous les coefficients", tex: `S=${texSomme(res.ps).tex}` }];
  res.regs.forEach((g, r) => {
    g.analyse.partiels.forEach((x) => {
      const membres = g.groupes[x.groupe].map((i) => res.ps[i]);
      items.push({ e: `Regroupement ${r + 1}, groupe ${g.slots[x.groupe]}`, tex: `S=${texSomme(membres).tex}\\ ;\\ ${x.pointPondere.nom}${texPt(x.pointPondere)}` });
    });
    if (g.valide && g.reduit) items.push({ e: `G par le regroupement ${r + 1}`, tex: `G${texPt(g.reduit)}` });
  });
  if (res.direct) items.push({ e: "G calculé sur tous les points", tex: `G${texPt(res.direct)}` });
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {estNul(res.S) && <Alerte>La somme de tous les coefficients est nulle : le système n&apos;a pas de barycentre, aucun regroupement ne peut en donner un.</Alerte>}
      {res.regs.map((g, r) => {
        const msgs = messagesE12(res, r);
        return g.valide ? (
          <p key={r} className="m-0 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
            Regroupement {r + 1} : valide ({g.slots.length} groupe{g.slots.length > 1 ? "s" : ""}, chaque point est dans exactement un groupe, aucune somme nulle).
          </p>
        ) : (
          <Alerte key={r}>
            Regroupement {r + 1} : non valide. {msgs.join(" ")}
          </Alerte>
        );
      })}
      <Resultats items={items} />
      {res.concordent !== null && (
        <p className="m-0 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          {res.concordent ? "Les deux regroupements valides donnent exactement le même point G." : "Les deux points diffèrent : ce cas ne devrait pas se produire."}
        </p>
      )}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const res = calculerE12(p);
  const g = res.regs[0];
  const pose: Etape = {
    que: "On pose les points pondérés et le regroupement proposé.",
    pourquoi: "Un regroupement choisit des groupes de points, chacun remplacé par un barycentre partiel.",
    obtient: `Somme des coefficients : $S=${texQ(res.S)}$.`,
    tex: [`S=${texSomme(res.ps).tex}`],
  };
  if (g.vide) {
    return [
      pose,
      { que: "On cherche à former des groupes.", pourquoi: "Un regroupement valide doit contenir tous les points, chacun dans exactement un groupe.", obtient: "Aucun groupe n'est encore formé : tous les points sont oubliés." },
      { que: "On regarde les sommes des coefficients des groupes possibles.", pourquoi: "Un groupe n'a un barycentre partiel que si la somme de ses coefficients est non nulle.", obtient: "Il faut éviter de réunir des points dont les coefficients s'annulent." },
      { que: "On forme des groupes avec les cases à cocher.", pourquoi: "Chaque point doit apparaître une seule fois.", obtient: "Un regroupement est prêt à être testé." },
      { que: "On teste ensuite le regroupement.", pourquoi: "Un regroupement valide conduit au barycentre de départ (associativité).", obtient: "Le diagnostic apparaît sous la figure." },
    ];
  }
  const msgs = messagesE12(res, 0);
  const sommes = g.analyse.partiels.map((x) => `S_${g.slots[x.groupe]}=${texSomme(g.groupes[x.groupe].map((i) => res.ps[i])).tex}`);
  if (!g.valide) {
    return [
      pose,
      {
        que: "On vérifie que chaque point est dans exactement un groupe.",
        pourquoi: "Un point dans deux groupes serait compté deux fois ; un point dans aucun groupe serait oublié : le barycentre serait faux.",
        obtient: g.oublies.length + g.recouverts.length === 0 ? "Chaque point est dans exactement un groupe." : msgs.filter((m) => !m.includes("somme")).join(" "),
      },
      {
        que: "On calcule la somme des coefficients de chaque groupe.",
        pourquoi: "Il faut une somme non nulle pour que le barycentre partiel existe.",
        obtient: g.nulles.length === 0 ? "Aucun groupe n'a une somme nulle." : `Le groupe ${g.nulles[0]} a une somme nulle.`,
        tex: sommes,
      },
      { que: "On conclut sur le regroupement proposé.", pourquoi: "Il faut que les deux conditions soient réunies : partition des points et sommes non nulles.", obtient: "Le regroupement n'est pas valide : on ne peut pas l'utiliser." },
      { que: "On corrige le regroupement.", pourquoi: "Un autre choix de groupes peut respecter les deux conditions.", obtient: "Le bouton « Proposer un regroupement valide » en donne un." },
    ];
  }
  const sys = g.analyse.systemeReduit ?? [];
  return [
    pose,
    { que: "On vérifie que chaque point est dans exactement un groupe.", pourquoi: "Sinon un point serait compté plusieurs fois ou oublié, et le barycentre serait faux.", obtient: "Chaque point est dans exactement un groupe." },
    { que: "On calcule la somme des coefficients de chaque groupe.", pourquoi: "Il faut une somme non nulle pour que le barycentre partiel existe.", obtient: "Toutes les sommes sont non nulles.", tex: sommes },
    {
      que: "On calcule le barycentre partiel de chaque groupe.",
      pourquoi: "Définition du barycentre d'un groupe de somme non nulle.",
      obtient: g.analyse.partiels.map((x) => `$${x.pointPondere.nom}${texPt(x.pointPondere)}$`).join(" ; ") + ".",
      tex: g.analyse.partiels.map((x) => `${x.pointPondere.nom}=\\mathrm{bar}${texSys(g.groupes[x.groupe].map((i) => res.ps[i]))}`),
    },
    {
      que: "On remplace chaque groupe par son barycentre partiel, puis on calcule le barycentre du système réduit.",
      pourquoi: "Associativité : le barycentre ne change pas quand on remplace un groupe de somme non nulle par son barycentre partiel pondéré par la somme du groupe.",
      obtient: g.reduit ? `$G${texPt(g.reduit)}$.` : "La somme est nulle : pas de barycentre.",
      tex: [`G=\\mathrm{bar}${texSys(sys)}`],
    },
    {
      que: "On compare avec le calcul sur tous les points et avec l'autre regroupement.",
      pourquoi: "Tout regroupement valide conduit au même barycentre.",
      obtient: res.direct ? `Le point $G${texPt(res.direct)}$ est obtenu${res.concordent ? " par les deux regroupements" : ""}.` : "Il n'y a pas de barycentre.",
      tex: res.direct ? [`G${texPt(res.direct)}`] : undefined,
    },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const PTS4 = [pt(-4, 0), pt(2, 0), pt(2, 6), pt(-2, -4)];
const PG1 = config([1, 2, 3, 1], [], [], PTS4);
const PG2 = config([1, 2, 3, 2], [], [], PTS4);
const PG3 = config([1, -1, 2, 3], [], [], PTS4);
const GDIRECT2 = calculerE12(PG2).direct as Pt;

const guidees: Guidee29<P>[] = [
  {
    titre: "Un point compté deux fois",
    situation: "Quatre points $A$, $B$, $C$, $D$ de coefficients $1$, $2$, $3$, $1$. On propose le regroupement : groupe 1 $=\\{A,B\\}$, groupe 2 $=\\{B,C\\}$, groupe 3 $=\\{D\\}$.",
    preset: PG1,
    manipulation: "Dans le regroupement 1, coche $A$ et $B$ dans le groupe 1, $B$ et $C$ dans le groupe 2, $D$ dans le groupe 3.",
    observation: "Quel message apparaît sous la figure ? Le regroupement est-il utilisable ?",
    prediction: {
      enonce: "Quel point est compté deux fois dans ce regroupement ?",
      saisie: { type: "choix", options: ["A", "B", "C", "D"].map((x) => ({ id: x, libelle: `Le point ${x}` })) },
      verifier: verifChoix("B", { B: "Le point $B$ figure dans le groupe 1 et dans le groupe 2.", A: "$A$ n'est que dans le groupe 1.", C: "$C$ n'est que dans le groupe 2.", D: "$D$ n'est que dans le groupe 3." }),
      solution: "B",
      fausse: "D",
    },
    explication: "Un regroupement doit être une partition : chaque point dans un seul groupe. Si $B$ est dans deux groupes, son coefficient serait compté deux fois dans le calcul du barycentre.",
    conclusion: "Un regroupement valide place chaque point dans exactement un groupe : ni point oublié, ni point compté deux fois.",
  },
  {
    titre: "Deux regroupements valides, le même barycentre",
    situation: "Les points $A(-4\\,;0)$, $B(2\\,;0)$, $C(2\\,;6)$, $D(-2\\,;-4)$ ont les coefficients $1$, $2$, $3$, $2$.",
    preset: PG2,
    manipulation: "Regroupement 1 : groupe 1 $=\\{A,B\\}$, groupe 2 $=\\{C,D\\}$. Regroupement 2 : groupe 1 $=\\{A,C\\}$, groupe 2 $=\\{B,D\\}$.",
    observation: "Les deux regroupements sont-ils valides ? Où se placent les deux étoiles ?",
    prediction: {
      enonce: "Quelles sont les coordonnées de G, barycentre de $\\{(A,1),(B,2),(C,3),(D,2)\\}$ ? (écris $(x\\,;\\,y)$)",
      saisie: { type: "texte", placeholder: "(x ; y)" },
      verifier: verifPoint(GDIRECT2, "Utilise $x_G=\\dfrac{\\sum\\alpha_ix_i}{S}$ avec $S=8$, et la même formule pour $y_G$."),
      solution: ascPt(GDIRECT2),
      fausse: ascPt({ x: add(GDIRECT2.x, q(1)), y: GDIRECT2.y }),
    },
    explication: "Chaque regroupement valide remplace des groupes de somme non nulle par leur barycentre partiel : le barycentre du système réduit est celui du système de départ. Deux regroupements valides donnent donc le même point.",
    conclusion: "Plusieurs regroupements peuvent convenir ; tous donnent le même barycentre.",
  },
  {
    titre: "Un groupe de somme nulle",
    situation: "Quatre points de coefficients $1$, $-1$, $2$, $3$. On propose les groupes $\\{A,B\\}$ et $\\{C,D\\}$.",
    preset: PG3,
    manipulation: "Dans le regroupement 1, coche $A$ et $B$ dans le groupe 1, $C$ et $D$ dans le groupe 2.",
    observation: "Quel groupe pose problème ? Pourquoi ?",
    prediction: {
      enonce: "Quel groupe n'a pas de barycentre partiel ?",
      saisie: { type: "choix", options: [{ id: "AB", libelle: "Le groupe {A, B}" }, { id: "CD", libelle: "Le groupe {C, D}" }] },
      verifier: verifChoix("AB", { AB: "La somme $1+(-1)=0$ interdit le barycentre partiel.", CD: "$2+3=5$ est non nul : ce groupe est valide." }),
      solution: "AB",
      fausse: "CD",
    },
    explication: "Pour $A$ et $B$ la somme des coefficients vaut $1+(-1)=0$ : le barycentre partiel n'existe pas. Le regroupement $\\{A,C\\}$ et $\\{B,D\\}$ est valide : les sommes valent $3$ et $2$.",
    conclusion: "Avant de regrouper, on calcule la somme des coefficients de chaque groupe : elle doit être non nulle.",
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
const NOMS4 = ["A", "B", "C", "D"];

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 41 + 5);
  const k = entierEntre(r, 1, 4);
  const autres = [1, 2, 3, 4, 5].filter((x) => x !== k);
  const i = entierEntre(r, 0, 3);
  let j = entierEntre(r, 0, 3);
  if (j === i) j = (i + 1) % 4;
  const a: number[] = [];
  for (let m = 0; m < 4; m++) a[m] = m === i ? k : m === j ? -k : autres[entierEntre(r, 0, autres.length - 1)];
  const [x, y] = [Math.min(i, j), Math.max(i, j)];
  const options: Array<{ id: string; libelle: string }> = [];
  for (let u = 0; u < 4; u++) for (let v = u + 1; v < 4; v++) options.push({ id: `${NOMS4[u]}${NOMS4[v]}`, libelle: `${NOMS4[u]} et ${NOMS4[v]}` });
  const bonne = `${NOMS4[x]}${NOMS4[y]}`;
  const fausse = options.find((o) => o.id !== bonne)!.id;
  return {
    niveau: 1,
    enonce: `Découverte. Quatre points $A$, $B$, $C$, $D$ ont pour coefficients $${a.join(",\\ ")}$. Quels deux points ne peuvent pas former un groupe, parce que leur barycentre partiel n'existe pas ?`,
    saisie: { type: "choix", options },
    verifier: (s) => (s === bonne ? bravo(`Les coefficients de ${NOMS4[x]} et ${NOMS4[y]} sont opposés : leur somme est nulle.`) : rate("Ce groupe a bien une somme de coefficients non nulle. Cherche deux coefficients opposés.")),
    indices: ["Un groupe n'a pas de barycentre partiel quand la somme de ses coefficients vaut $0$.", "Cherche deux coefficients opposés."],
    correction: `Les points ${NOMS4[x]} et ${NOMS4[y]} ont pour coefficients $${a[x]}$ et $${a[y]}$ : leur somme est nulle, donc ils ne peuvent pas former un groupe. Toutes les autres paires ont une somme non nulle.`,
    solution: bonne,
    fausse,
  };
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 67 + 13);
  const a: number[] = [];
  for (let i = 0; i < 4; i++) {
    let v = 0;
    while (v === 0) v = entierEntre(r, -3, 3);
    a.push(v);
  }
  const ps = calculerE12(config(a, [], [])).ps;
  const n = compterPartitions(ps);
  return {
    niveau: 3,
    enonce: `Application. Quatre points $A$, $B$, $C$, $D$ ont pour coefficients $${a.join(",\\ ")}$. On sépare les quatre points en deux groupes non vides (chaque point dans exactement un groupe, l'ordre des groupes ne compte pas). Combien de ces répartitions ont deux groupes de somme non nulle ?`,
    saisie: { type: "texte", placeholder: "nombre" },
    verifier: verifQ(q(n), "Il y a $7$ répartitions possibles : $4$ groupes d'un seul point et $3$ répartitions en deux paires. Calcule la somme de chaque groupe et élimine celles où une somme est nulle."),
    indices: ["Liste les $7$ répartitions : $\\{A\\}$ et $\\{B,C,D\\}$, $\\{B\\}$ et $\\{A,C,D\\}$, etc.", "Une répartition est écartée dès qu'un de ses deux groupes a une somme nulle."],
    correction: `Sur les $7$ répartitions, $${n}$ ont deux sommes non nulles. Pour chaque répartition on calcule la somme de chaque groupe ; on écarte celles où l'une des sommes vaut $0$.`,
    solution: String(n),
    fausse: String(n + 1),
  };
};

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 59 + 3);
  const k = entierEntre(r, 1, 3);
  let d = entierEntre(r, 1, 4);
  if (d === k) d = k + 1;
  const c = entierEntre(r, 1, 4);
  const pts = tirerPoints(r, 4);
  const preset = config([k, -k, c, d], [], [], pts);
  const verifier = (p: P) => {
    const res = calculerE12(p);
    const g = res.regs[0];
    if (!g.valide) return rate(`Le regroupement 1 n'est pas valide. ${messagesE12(res, 0).join(" ")}`);
    if (g.slots.length !== 2) return rate("Il faut exactement deux groupes dans le regroupement 1.");
    const ga = g.groupes.findIndex((x) => x.includes(0));
    if (g.groupes[ga].includes(1)) return rate("Les points $A$ et $B$ sont dans le même groupe : l'énoncé demande de les séparer.");
    return bravo("Le regroupement 1 est valide et sépare $A$ et $B$.");
  };
  return {
    niveau: 5,
    enonce: `Raisonnement (manipulation). Les coefficients de $A$, $B$, $C$, $D$ sont $${k},\\ ${-k},\\ ${c},\\ ${d}$. Dans le regroupement 1, forme exactement deux groupes qui contiennent chacun au moins un point, de sorte que le regroupement soit valide et que $A$ et $B$ ne soient pas dans le même groupe.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["Chaque point doit être dans exactement un groupe, et aucune somme de groupe ne doit être nulle.", `Calcule les sommes de coefficients : un groupe contenant $C$ et $A$ a pour somme $${k + c}$.`],
    correction: `Avec le groupe $\\{A,C\\}$ (somme $${k + c}$) et le groupe $\\{B,D\\}$ (somme $${d - k}$), chaque point est dans un seul groupe, les deux sommes sont non nulles et $A$, $B$ sont séparés.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Coche les points de chaque groupe du regroupement 1, puis appuie sur « Vérifier ».",
      verifier,
      solutionP: { ...preset, m: [matrice(4, [[0, 2], [1, 3]]), matrice(4, [])] },
      fausseP: { ...preset, m: [matrice(4, [[0, 1], [2, 3]]), matrice(4, [])] },
    },
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "regroupement-valide",
  objectif: "Teste des regroupements de points pondérés : repère les groupes de somme nulle, les points oubliés ou comptés deux fois, et compare plusieurs regroupements valides qui donnent le même barycentre.",
  defaut: DEF,
  exemples: [
    { libelle: "Deux regroupements valides", p: DEF },
    { libelle: "Un point compté deux fois", p: config([1, 2, 3, 1], [[0, 1], [1, 2], [3]], [[0, 1], [2, 3]]) },
    { libelle: "Cas limite : groupe de somme nulle", p: config([2, -2, 1, 3], [[0, 1], [2, 3]], [[0, 2], [1, 3]]) },
    { libelle: "Un point oublié", p: config([1, 2, 1, 3, 2], [[0, 1], [2, 3]], [[0, 1, 2], [3, 4]]) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3],
  decouvrir: {
    notion: "Un regroupement est valide si chaque point est dans exactement un groupe et si la somme des coefficients de chaque groupe est non nulle. Alors chaque groupe est remplacé par son barycentre partiel et le barycentre final ne change pas.",
    situation: "Des points pondérés et deux regroupements à composer avec les cases à cocher. La figure signale ce qui ne va pas et affiche les barycentres des regroupements valides.",
    observer: [
      "Un point coché dans deux groupes est signalé : son coefficient serait compté deux fois.",
      "Un point qui n'est dans aucun groupe est signalé comme oublié.",
      "Un groupe de somme nulle n'a pas de barycentre partiel : le regroupement est refusé.",
      "Deux regroupements valides donnent le même point G.",
    ],
    conclusion: "On choisit les groupes en vérifiant d'abord les sommes de coefficients ; tout regroupement valide conduit au même barycentre.",
  },
};

export default function E12(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
