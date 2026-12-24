"use client";

import { useMemo } from "react";

import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "@/components/labo-moivre/lab12/types";
import { PlanSvg, Tex, type PointPlan } from "@/components/labo-moivre/ui";
import { indice } from "@/components/labo-equations/ui";
import { conj, cx, modC, sub, type Cx } from "@/lib/complexes";
import { texComplexe } from "@/lib/complexesTex";
import { texPolynome } from "@/lib/equationsComplexesAffichage";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { verifChoix, verifComplexe, verifEntier } from "@/lib/moivre12/reponses";
import { construireDepuisRacines, multiplicite, pairesConjuguees, estReelC } from "@/lib/resolution16/cubique16";
import { COUL16 } from "@/lib/resolution16/registre";
import { ecrireComplexe, ecrireListe, verifCoefficients } from "@/lib/resolution16/reponses16";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";
import { ChampC, cxDe, coefDe, ecrireFr, texDiviseur, type CoefP } from "./E13";

// --- État ---------------------------------------------------------------------------------------------------------

type Lien = "libre" | "conj" | "opp";
type Motif = "simples" | "double" | "triple";
interface P {
  degre: 2 | 3;
  lien: Lien;
  motif: Motif;
  z: [CoefP, CoefP, CoefP];
  sym: boolean;
}
const B = 5;
const COULS = [COUL16.r1, COUL16.r2, COUL16.r3];
const NOMS = [`z${indice(1)}`, `z${indice(2)}`, `z${indice(3)}`];
const mk = (degre: 2 | 3, lien: Lien, motif: Motif, z: [Cx, Cx, Cx], sym = true): P => normaliser({ degre, lien, motif, z: [coefDe(z[0]), coefDe(z[1]), coefDe(z[2])], sym });

/** Applique les liens imposés (conjuguées, opposées) : le point suiveur n'est jamais déplacé « à la main ». */
function normaliser(p: P): P {
  const { degre } = p;
  let { lien, motif } = p;
  if (degre === 2 && motif === "triple") motif = "double";
  if (motif !== "simples") lien = "libre";
  const z: [CoefP, CoefP, CoefP] = [p.z[0], p.z[1], p.z[2]];
  if (lien === "conj") {
    z[1] = [z[0][0], z[0][1] === 0 ? 0 : -z[0][1]];
    if (degre === 3) z[2] = [z[2][0], 0];
  } else if (lien === "opp") z[1] = [z[0][0] === 0 ? 0 : -z[0][0], z[0][1] === 0 ? 0 : -z[0][1]];
  return { ...p, degre, lien, motif, z };
}

const zs = (p: P): Cx[] => p.z.map(cxDe);
/** Racines comptées avec multiplicité. */
function racinesEff(p: P): Cx[] {
  const [z1, z2, z3] = zs(p);
  if (p.motif === "triple") return [z1, z1, z1];
  if (p.motif === "double") return p.degre === 2 ? [z1, z1] : [z1, z1, z2];
  return p.degre === 2 ? [z1, z2] : [z1, z2, z3];
}
/** Points affichés : numéro d'indice (0, 1, 2), nom, multiplicité nominale. */
function pointsVisibles(p: P): number[] {
  if (p.motif === "triple") return [0];
  if (p.motif === "double") return p.degre === 2 ? [0] : [0, 1];
  return p.degre === 2 ? [0, 1] : [0, 1, 2];
}
const memePosition = (u: Cx, v: Cx) => modC(sub(u, v)) <= 1e-9;
const calculer = (p: P) => {
  const racines = racinesEff(p);
  return { racines, c: construireDepuisRacines(racines) };
};

// --- Vue ------------------------------------------------------------------------------------------------------------

function Vue({ p, setP, etape }: PropsVue<P>) {
  const libre = etape === null;
  const e = etape ?? 99;
  const { racines, c } = useMemo(() => calculer(p), [p]);
  const vis = pointsVisibles(p);
  const nbVisibles = libre ? vis.length : e >= 2 ? vis.length : e >= 1 ? 1 : 0;
  const montrerBadges = libre || e >= 3;
  const montrerSym = (libre && p.sym) || (!libre && e >= 4);
  const pts: PointPlan[] = [];
  vis.slice(0, nbVisibles).forEach((i) => {
    const z = cxDe(p.z[i]);
    const mobile = libre && (p.lien === "libre" || i === 0 || (p.lien === "conj" && i === 2 && p.degre === 3) || (p.lien === "opp" && i === 2));
    const prem = pts.find((q) => memePosition(q.z, z));
    const m = multiplicite(racines, z);
    pts.push({ id: `z${i + 1}`, z, couleur: COULS[i], etiquette: prem ? "" : `${NOMS[i]}${m > 1 && montrerBadges ? ` ×${m}` : ""}`, deplacable: mobile });
  });
  // un même point portant plusieurs noms (racine double apparente) : on regroupe les noms
  const noms = (z: Cx) => vis.slice(0, nbVisibles).filter((i) => memePosition(cxDe(p.z[i]), z)).map((i) => NOMS[i]).join(" = ");
  pts.forEach((q) => {
    if (q.etiquette !== "") q.etiquette = `${noms(q.z)}${multiplicite(racines, q.z) > 1 && montrerBadges ? ` ×${multiplicite(racines, q.z)}` : ""}`;
  });
  const connues = racines.filter((r) => pts.some((q) => memePosition(q.z, r)));
  const orph = montrerSym ? pairesConjuguees(connues).orphelines.filter((o, k, t) => t.findIndex((u) => memePosition(u, o)) === k) : [];
  const distincts = connues.filter((r, k, t) => t.findIndex((u) => memePosition(u, r)) === k);

  const deplacer = (id: string, z: Cx) => {
    const i = Number(id.slice(1)) - 1;
    const nz = [...p.z] as [CoefP, CoefP, CoefP];
    nz[i] = coefDe(z);
    setP(normaliser({ ...p, z: nz }));
  };
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanSvg
        bornes={{ xmin: -B, xmax: B, ymin: -B, ymax: B }}
        unite={32}
        pas={1}
        aimant={0.5}
        etiquettesIntelligentes
        etiquette="Plan complexe : les racines du polynôme (points déplaçables)"
        points={pts}
        onDeplacer={libre ? deplacer : undefined}
        dessous={(o) => (
          <g>
            {montrerBadges && distincts.filter((r) => multiplicite(connues, r) > 1).map((r, k) =>
              Array.from({ length: multiplicite(connues, r) - 1 }, (_, i) => (
                <circle key={`${k}-${i}`} cx={o.X(r.re)} cy={o.Y(r.im)} r={11 + 6 * i} fill="none" stroke="#475569" strokeWidth={1.8} strokeOpacity={0.8} />
              )),
            )}
            {montrerSym && distincts.filter((r) => r.im > 1e-9).map((r, k) => {
              const cj = conj(r);
              return distincts.some((u) => memePosition(u, cj)) ? (
                <line key={`s${k}`} x1={o.X(r.re)} y1={o.Y(r.im)} x2={o.X(cj.re)} y2={o.Y(cj.im)} stroke={COUL16.ok} strokeWidth={1.6} strokeDasharray="5 4" />
              ) : null;
            })}
            {montrerSym && distincts.flatMap((r, k) => {
              const op = { re: -r.re, im: -r.im };
              return !estReelC(r) || Math.abs(r.re) > 1e-9 ? (distincts.findIndex((u, j) => j > k && memePosition(u, op)) >= 0 ? [<line key={`o${k}`} x1={o.X(r.re)} y1={o.Y(r.im)} x2={o.X(op.re)} y2={o.Y(op.im)} stroke={COUL16.donnee} strokeWidth={1.6} strokeDasharray="2 4" />] : []) : [];
            })}
          </g>
        )}
        dessus={(o) => (
          <g>
            {orph.map((r, k) => {
              const cj = conj(r);
              return (
                <g key={`g${k}`}>
                  <circle cx={o.X(cj.re)} cy={o.Y(cj.im)} r={7} fill="none" stroke={COUL16.erreur} strokeWidth={2} strokeDasharray="3 3" />
                  <text x={o.X(cj.re) + 10} y={o.Y(cj.im) + 4} fontSize={11} fontWeight={700} fill={COUL16.erreur} stroke="#fff" strokeWidth={3} paintOrder="stroke">✗ conjugué manquant</text>
                </g>
              );
            })}
            {montrerBadges && distincts.filter((r) => multiplicite(connues, r) > 1).map((r, k) => (
              <g key={`b${k}`} pointerEvents="none">
                <rect x={o.X(r.re) + 8} y={o.Y(r.im) + 6} width={28} height={16} rx={8} fill="#334155" />
                <text x={o.X(r.re) + 22} y={o.Y(r.im) + 18} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">×{multiplicite(connues, r)}</text>
              </g>
            ))}
          </g>
        )}
      />
      <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-fh-ardoise">
        {vis.map((i) => (
          <li key={i} className="flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-2.5 w-5 rounded-full" style={{ background: COULS[i] }} />{NOMS[i]}</li>
        ))}
        <li>trait vert pointillé : z et son conjugué (symétrie par rapport à l&apos;axe réel)</li>
        {c.orphelines.length > 0 && <li><span aria-hidden="true">✗ </span>cercle rouge : conjugué manquant</li>}
      </ul>
    </div>
  );
}

// --- Commandes -------------------------------------------------------------------------------------------------------

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const choix = <T extends string | number>(titre: string, valeur: T, items: Array<[T, string, boolean?]>, f: (v: T) => void) => (
    <div role="group" aria-label={titre} className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-bold text-fh-ardoise/70">{titre} :</span>
      {items.map(([v, l, off]) => (
        <button key={String(v)} type="button" disabled={off} aria-pressed={valeur === v} onClick={() => f(v)} className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif disabled:cursor-not-allowed disabled:opacity-40 ${valeur === v ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"}`}>{l}</button>
      ))}
    </div>
  );
  const maj = (extra: Partial<P>) => setP(normaliser({ ...p, ...extra }));
  const vis = pointsVisibles(p);
  const champ = (i: number) => {
    const suiveur = (p.lien === "conj" && i === 1) || (p.lien === "opp" && i === 1);
    if (suiveur) return null;
    const reelSeulement = p.lien === "conj" && i === 2;
    return (
      <ChampC
        key={i}
        etiquette={`${NOMS[i]}${reelSeulement ? " (réel)" : ""}`}
        valeur={cxDe(p.z[i])}
        onChange={(z) => {
          const nz = [...p.z] as [CoefP, CoefP, CoefP];
          const lim = (v: number) => Math.max(-B, Math.min(B, v));
          nz[i] = coefDe(cx(lim(z.re), reelSeulement ? 0 : lim(z.im)));
          setP(normaliser({ ...p, z: nz }));
        }}
      />
    );
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {choix("Degré", p.degre, [[2, "Second degré"], [3, "Troisième degré"]], (degre) => maj({ degre: degre as 2 | 3 }))}
      {choix("Multiplicités", p.motif, [["simples", "Racines simples"], ["double", "Une racine double"], ["triple", "Une racine triple", p.degre === 2]], (motif) => maj({ motif: motif as Motif }))}
      {choix("Lien entre les racines", p.lien, [["libre", "Libre"], ["conj", "Paires conjuguées", p.motif !== "simples"], ["opp", "Racines opposées", p.motif !== "simples"]], (lien) => maj({ lien: lien as Lien }))}
      {p.motif !== "simples" && <p className="m-0 text-xs text-fh-ardoise/80">Une racine multiple se place sur un seul point : elle est signalée par un anneau et « ×2 » ou « ×3 », sans décaler le point.</p>}
      <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
        <input type="checkbox" checked={p.sym} onChange={(e) => maj({ sym: e.target.checked })} className="h-5 w-5" />
        Montrer les symétries et les conjugués manquants
      </label>
      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3">{vis.map((i) => champ(i))}</div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace les points à la souris, au doigt ou avec les flèches du clavier (pas de 0,5), ou tape leurs valeurs.</p>
    </div>
  );
}

// --- Lecture -------------------------------------------------------------------------------------------------------

function Lecture({ p }: { p: P }) {
  const { racines, c } = useMemo(() => calculer(p), [p]);
  const distincts = racines.filter((r, k, t) => t.findIndex((u) => memePosition(u, r)) === k);
  const facteurs = distincts.map((r) => {
    const m = multiplicite(racines, r);
    return `\\left(${texDiviseur(r)}\\right)${m > 1 ? `^{${m}}` : ""}`;
  }).join("");
  const lignes = distincts.map((r) => {
    const m = multiplicite(racines, r);
    const nature = estReelC(r) ? "réelle" : multiplicite(racines, conj(r)) === m ? "non réelle, conjuguée présente ✓" : "non réelle, conjuguée absente ✗";
    return { tex: `${texComplexe(r)}\\ (\\times${m})`, nature };
  });
  const orphUniques = c.orphelines.filter((o, k, t) => t.findIndex((u) => memePosition(u, o)) === k);
  const oppose = p.degre === 2 && racines.length === 2 && memePosition(racines[0], { re: -racines[1].re, im: -racines[1].im });
  return (
    <section aria-label="Valeurs lues" className="grid min-w-0 gap-2">
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-fh-sable bg-white px-3 py-2">
        <span className="text-[0.7rem] font-bold text-fh-ardoise/60">Polynôme obtenu (coefficient dominant 1)</span>
        <Tex expr={`P(z)=${facteurs}`} bloc />
        <Tex expr={`P(z)=${texPolynome(c.coefs)}`} bloc />
      </div>
      <div className={`flex min-w-0 flex-col gap-1 rounded-lg border-2 px-3 py-2 ${c.reels ? "border-emerald-400 bg-emerald-50" : "border-amber-400 bg-amber-50"}`}>
        <span className="text-sm font-bold text-fh-bleu">{c.reels ? "✓ Coefficients réels" : "✗ Coefficients non tous réels"}</span>
        <span className="text-sm text-fh-ardoise">
          {c.reels
            ? "Les racines non réelles vont par paires de conjuguées (avec la même multiplicité) : le produit développé n'a que des coefficients réels."
            : `Il manque le conjugué de ${orphUniques.map((z) => ecrireFr(z)).join(" ; ")} (ou sa multiplicité diffère) : la symétrie par rapport à l'axe réel est brisée, donc les coefficients ne sont pas tous réels.`}
        </span>
      </div>
      {oppose && <p className="m-0 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-fh-ardoise">Les racines sont opposées : <Tex expr="z_2=-z_1" /> donc la somme vaut 0 et le coefficient de <Tex expr="z" /> est nul : <Tex expr="P(z)=z^2-z_1^2" />.</p>}
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm text-fh-ardoise">
        {lignes.map((l, i) => <li key={i} className="min-w-0 overflow-x-auto rounded-md border border-fh-sable bg-white px-2 py-1"><Tex expr={l.tex} /> : {l.nature}</li>)}
      </ul>
    </section>
  );
}

// --- Étapes du mode Découvrir ---------------------------------------------------------------------------------------

function etapes(p: P): Etape[] {
  const { racines, c } = calculer(p);
  const vis = pointsVisibles(p);
  const distincts = racines.filter((r, k, t) => t.findIndex((u) => memePosition(u, r)) === k);
  const facteurs = distincts.map((r) => `\\left(${texDiviseur(r)}\\right)${multiplicite(racines, r) > 1 ? `^{${multiplicite(racines, r)}}` : ""}`).join("");
  const mmax = Math.max(...distincts.map((r) => multiplicite(racines, r)));
  const z1 = cxDe(p.z[0]);
  return [
    { que: `On place la première racine $z_1=${texComplexe(z1)}$ dans le plan.`, pourquoi: "Chaque racine d'un polynôme est un point du plan complexe : son affixe est la racine.", obtient: `Le point orange $z_1$ d'affixe $${texComplexe(z1)}$.`, tex: [`z_1=${texComplexe(z1)}`] },
    { que: vis.length > 1 ? "On place les autres racines." : "Il n'y a pas d'autre point : une seule racine distincte.", pourquoi: vis.length > 1 ? "Chaque point violet ou turquoise est une autre racine, de même nature." : `Un polynôme de degré ${p.degre} a ${p.degre} racines comptées avec multiplicité : ici la même racine est comptée plusieurs fois.`, obtient: `${vis.length} point${vis.length > 1 ? "s" : ""} distinct${vis.length > 1 ? "s" : ""} pour ${racines.length} racines comptées.`, tex: [] },
    { que: mmax > 1 ? "On marque la multiplicité sur le point, sans le déplacer." : "On regarde les multiplicités : toutes les racines sont simples.", pourquoi: mmax > 1 ? "Un anneau et le badge « ×m » indiquent que la racine compte m fois : le facteur $(z-z_0)$ apparaît m fois." : "Racines simples : chacune apparaît une seule fois dans le produit.", obtient: mmax > 1 ? `Multiplicité maximale : ${mmax}.` : "Aucun badge : multiplicité 1 partout.", tex: [`P(z)=${facteurs}`] },
    { que: "On cherche, pour chaque racine non réelle, son conjugué (symétrique par rapport à l'axe réel).", pourquoi: "Si les coefficients de $P$ sont réels, alors $P(\\bar z)=\\overline{P(z)}$ : le conjugué d'une racine est aussi racine, avec la même multiplicité.", obtient: c.pairesConjuguees ? "Toutes les racines non réelles ont leur conjugué (ou sont réelles)." : "Au moins un conjugué manque (cercle rouge pointillé).", tex: [] },
    { que: "On développe le produit $(z-z_1)(z-z_2)\\cdots$.", pourquoi: "Les coefficients de $P$ se calculent à partir des racines.", obtient: `$P(z)=${texPolynome(c.coefs)}$.`, tex: [`P(z)=${texPolynome(c.coefs)}`] },
    { que: "On conclut sur la nature des coefficients.", pourquoi: "Les coefficients sont réels exactement quand les racines non réelles vont par paires de conjuguées de même multiplicité.", obtient: c.reels ? "Coefficients réels." : "Coefficients non tous réels : la symétrie est brisée.", tex: [] },
  ];
}

// --- Défis ---------------------------------------------------------------------------------------------------------------

const defis: DefiGen[] = [
  // 1. Placer la racine conjuguée
  (g) => {
    const rng = generateur(g * 31 + 5);
    const u = entierEntre(rng, -4, 4);
    const v = choisir(rng, [1, 2, 3, 4]);
    const r = entierEntre(rng, -4, 4);
    const w = cx(u, -v);
    return {
      niveau: 1,
      enonce: `Un polynôme du troisième degré à coefficients réels a pour racines $${texComplexe(cx(u, v))}$ et $${r}$. Quelle est sa troisième racine (écris-la sous la forme $a+bi$) ? Place-la dans le plan : elle est symétrique de $${texComplexe(cx(u, v))}$ par rapport à l'axe réel.`,
      saisie: { type: "texte", placeholder: "ex. 2-3i" },
      verifier: verifComplexe(w, "Les coefficients sont réels : la racine non réelle $z$ a son conjugué $\\bar z$ comme racine.", `La troisième racine est $${texComplexe(w)}$.`),
      indices: ["Le conjugué de $a+bi$ est $a-bi$.", "Une racine non réelle d'un polynôme à coefficients réels vient toujours avec son conjugué."],
      correction: `Les coefficients sont réels, donc le conjugué de $${texComplexe(cx(u, v))}$ est aussi racine : la troisième racine est $${texComplexe(w)}$ (symétrique par rapport à l'axe réel).`,
      solution: ecrireComplexe(w),
      fausse: ecrireComplexe(cx(u, v)),
    };
  },
  // 2. Multiplicité d'une racine
  (g) => {
    const rng = generateur(g * 37 + 7);
    const a = choisir(rng, [-2, -1, 1, 2, 3]);
    let b = choisir(rng, [-3, -2, -1, 1, 2, 3]);
    if (b === a) b += 4;
    const forme = entierEntre(rng, 0, 2);
    const c3 = b + 5 === a ? b + 6 : b + 5;
    const rs = forme === 0 ? [a, a, a] : forme === 1 ? [a, a, b] : [a, b, c3];
    const m = forme === 0 ? 3 : forme === 1 ? 2 : 1;
    const p = construireDepuisRacines(rs.map((x) => cx(x))).coefs;
    return {
      niveau: 2,
      enonce: `Soit $P(z)=${texPolynome(p)}$. Le nombre $${a}$ est une racine de $P$. Quelle est sa multiplicité (1, 2 ou 3) ?`,
      saisie: { type: "texte", placeholder: "1, 2 ou 3" },
      verifier: verifEntier(m, `Divise $P$ par $z-(${a})$, puis regarde si $${a}$ est encore racine du quotient, et ainsi de suite.`, `La racine $${a}$ est de multiplicité $${m}$.`),
      indices: [`Une racine de multiplicité $m$ fait apparaître le facteur $(z-${a < 0 ? `(${a})` : a})^m$.`, "Divise par le facteur, puis recommence avec le quotient."],
      correction: `$P(z)=${rs.map((x) => `\\left(${texDiviseur(cx(x))}\\right)`).join("")}$ : le facteur $\\left(${texDiviseur(cx(a))}\\right)$ apparaît $${m}$ fois, donc $${a}$ est de multiplicité $${m}$.`,
      solution: String(m),
      fausse: String(m === 1 ? 2 : m - 1),
    };
  },
  // 3. Retrouver un coefficient
  (g) => {
    const rng = generateur(g * 41 + 9);
    const u = entierEntre(rng, -3, 3);
    const v = choisir(rng, [1, 2, 3]);
    const r = entierEntre(rng, -4, 4);
    const rs = [cx(u, v), cx(u, -v), cx(r)];
    const p = construireDepuisRacines(rs).coefs;
    const b = p[1].re;
    return {
      niveau: 3,
      enonce: `Un polynôme $P(z)=z^3+bz^2+cz+d$ à coefficients réels a pour racines $${texComplexe(cx(u, v))}$ et $${r}$. Détermine $b$.`,
      saisie: { type: "texte", placeholder: "un nombre réel" },
      verifier: verifEntier(b, "Le polynôme est à coefficients réels : le conjugué de la racine non réelle est aussi racine. Puis développe $(z-z_1)(z-z_2)(z-z_3)$ : $b=-(z_1+z_2+z_3)$."),
      indices: ["Cherche la troisième racine : c'est le conjugué.", "Dans $(z-z_1)(z-z_2)(z-z_3)$, le coefficient de $z^2$ est $-(z_1+z_2+z_3)$."],
      correction: `Les racines sont $${texComplexe(cx(u, v))}$, $${texComplexe(cx(u, -v))}$ et $${r}$. Leur somme vaut $${2 * u + r}$, donc $b=-(${2 * u + r})=${b}$ et $P(z)=${texPolynome(p)}$.`,
      solution: String(b),
      fausse: String(-b + (b === 0 ? 1 : 0)),
    };
  },
  // 4. Construire un polynôme du second degré à coefficients complexes
  (g) => {
    const rng = generateur(g * 43 + 11);
    const z1 = cx(entierEntre(rng, -2, 2), choisir(rng, [1, 2]));
    const z2 = cx(entierEntre(rng, -2, 2), choisir(rng, [-1, 0, 1]));
    const ident = Math.abs(z1.re - z2.re) < 1e-9 && Math.abs(z1.im - z2.im) < 1e-9;
    const zb = ident ? cx(z2.re + 1, z2.im) : z2;
    const c2 = construireDepuisRacines([z1, zb]).coefs;
    return {
      niveau: 4,
      enonce: `Les racines d'un polynôme unitaire $z^2+bz+c$ sont $${texComplexe(z1)}$ et $${texComplexe(zb)}$. Donne $b$ et $c$ (séparés par « ; », par exemple 1 ; 2-i).`,
      saisie: { type: "texte", placeholder: "ex. 1 ; 2-i" },
      verifier: verifCoefficients([c2[1], c2[2]], "$b=-(z_1+z_2)$ et $c=z_1z_2$ : développe $(z-z_1)(z-z_2)$.", "Le polynôme est construit."),
      indices: ["Développe $(z-z_1)(z-z_2)=z^2-(z_1+z_2)z+z_1z_2$.", "Pour $z_1z_2$, utilise $i^2=-1$."],
      correction: `$(z-z_1)(z-z_2)=z^2-(z_1+z_2)z+z_1z_2$ avec $z_1+z_2=${texComplexe(cx(z1.re + zb.re, z1.im + zb.im))}$. On obtient $P(z)=${texPolynome(c2)}$, donc $b=${texComplexe(c2[1])}$ et $c=${texComplexe(c2[2])}$. ${Math.abs(z1.re - zb.re) < 1e-9 && Math.abs(z1.im + zb.im) < 1e-9 ? "Ici $z_2=\\overline{z_1}$ : les racines sont conjuguées et les coefficients sont réels." : "Les racines ne sont pas conjuguées : les coefficients ne sont pas réels."}`,
      solution: ecrireListe([c2[1], c2[2]]),
      fausse: ecrireListe([c2[1], cx(c2[2].re + 1, c2[2].im)]),
    };
  },
  // 5. Une racine double non réelle est-elle possible ?
  (g) => {
    const rng = generateur(g * 47 + 13);
    const u = entierEntre(rng, -3, 3);
    const v = choisir(rng, [1, 2, 3]);
    const w = cx(u, v);
    return {
      niveau: 5,
      enonce: `Un polynôme du troisième degré à coefficients réels peut-il avoir $${texComplexe(w)}$ comme racine double ?`,
      saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui, c'est possible" }, { id: "non", libelle: "Non, c'est impossible" }] },
      verifier: verifChoix("non", {
        oui: `Avec des coefficients réels, $${texComplexe(cx(u, -v))}$ serait aussi racine double : cela fait 4 racines comptées, trop pour un polynôme de degré 3.`,
        non: `Le conjugué $${texComplexe(cx(u, -v))}$ serait aussi racine, avec la même multiplicité 2 : cela ferait 4 racines au total, alors que le degré est 3.`,
      }),
      indices: ["Avec des coefficients réels, quel autre nombre serait racine ?", "Compte les racines avec leur multiplicité : un polynôme de degré 3 en a exactement 3."],
      correction: `Si $${texComplexe(w)}$ était racine double, son conjugué $${texComplexe(cx(u, -v))}$ le serait aussi (même multiplicité). Cela ferait $2+2=4$ racines comptées, alors que le degré est 3 : c'est impossible. Une racine multiple d'un polynôme réel de degré 3 est nécessairement réelle.`,
      solution: "non",
      fausse: "oui",
    };
  },
];

// --- Spécification ----------------------------------------------------------------------------------------------------

const SPEC: ExperienceSpec<P> = {
  id: "conjuguees-multiplicites",
  objectif: "Déplace les racines d'un polynôme dans le plan et observe ses coefficients : les coefficients sont réels exactement quand les racines non réelles vont par paires de conjuguées. Les racines multiples sont signalées par ×2 ou ×3.",
  defaut: mk(3, "conj", "simples", [cx(1, 2), cx(1, -2), cx(-2)]),
  exemples: [
    { libelle: "Paire conjuguée + une réelle", p: mk(3, "conj", "simples", [cx(1, 2), cx(1, -2), cx(-2)]) },
    { libelle: "Racines non conjuguées", p: mk(3, "libre", "simples", [cx(1, 2), cx(2, -1), cx(-2)]) },
    { libelle: "Racine double (×2)", p: mk(3, "libre", "double", [cx(2), cx(-1), cx(0)]) },
    { libelle: "Racine triple (×3)", p: mk(3, "libre", "triple", [cx(1), cx(0), cx(0)]) },
    { libelle: "Racines opposées (degré 2)", p: mk(2, "opp", "simples", [cx(1, 2), cx(-1, -2), cx(0)]) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "Les racines d'un polynôme sont des points du plan complexe. Quand les coefficients sont réels, les racines non réelles vont par paires de conjuguées, symétriques par rapport à l'axe réel. Quand les coefficients sont complexes, cette symétrie n'est plus garantie. Une racine peut aussi être double ou triple : on la compte plusieurs fois.",
    situation: "Le polynôme de racines $1+2i$, $1-2i$ et $-2$ : les deux racines non réelles sont conjuguées. On déplace ensuite les racines pour voir quand les coefficients cessent d'être réels.",
    observer: [
      "Les deux racines conjuguées sont symétriques par rapport à l'axe réel (axe horizontal).",
      "Tant que les racines non réelles vont par paires conjuguées, tous les coefficients sont réels.",
      "Si tu déplaces une racine non réelle seule, un cercle rouge indique le conjugué qui manque et les coefficients deviennent complexes.",
      "Une racine multiple est un seul point, marqué ×2 ou ×3 : elle compte plusieurs fois dans le produit.",
    ],
    conclusion: "Coefficients réels $\\iff$ les racines non réelles vont par paires de conjuguées de même multiplicité. Avec des coefficients complexes, les solutions ne sont pas forcément conjuguées. Les racines opposées $z$ et $-z$ annulent le terme en $z$ au second degré.",
  },
  guidees: [
    {
      titre: "Le conjugué est racine",
      objectif: "Voir que, pour un polynôme à coefficients réels, le conjugué d'une racine non réelle est racine.",
      consigne: "Le mode « paires conjuguées » est actif : déplace $z_1$ et observe $z_2$.",
      preset: mk(3, "conj", "simples", [cx(2, 3), cx(2, -3), cx(-1)]),
      manipulation: "Déplace le point orange $z_1$ avec la souris, le doigt ou les flèches. Le point violet reste son symétrique par rapport à l'axe réel, et les coefficients restent réels.",
      observation: "Que fait le point violet quand tu déplaces le point orange ? Les coefficients sont-ils toujours réels ?",
      question: { enonce: "Un polynôme à coefficients réels a pour racines $2+3i$ et $-1$ (et une troisième). Quelle est la troisième racine ?", saisie: { type: "texte", placeholder: "ex. 2-3i" }, verifier: verifComplexe(cx(2, -3), "Pense au conjugué de $2+3i$."), solution: "2-3i", fausse: "-2+3i" },
      explication: "Les coefficients sont réels : $P(\\bar z)=\\overline{P(z)}=0$, donc $2-3i$ est aussi racine. C'est le symétrique de $2+3i$ par rapport à l'axe réel.",
      propriete: "P\\ \\text{à coefficients réels}\\ \\Rightarrow\\ \\left(P(z)=0\\Rightarrow P(\\bar z)=0\\right)",
    },
    {
      titre: "Briser la symétrie",
      objectif: "Voir que des racines non conjuguées donnent des coefficients non réels.",
      consigne: "Les racines sont $1+2i$, $2-i$ et $-2$ : ce ne sont pas des conjuguées.",
      preset: mk(3, "libre", "simples", [cx(1, 2), cx(2, -1), cx(-2)]),
      manipulation: "Observe le message « Coefficients non tous réels » et le cercle rouge. Puis déplace $z_2$ sur le symétrique de $z_1$ ($1-2i$) : le message change.",
      observation: "Quand les coefficients redeviennent-ils réels ?",
      question: { enonce: "Les coefficients de ce polynôme (racines $1+2i$, $2-i$, $-2$) sont-ils tous réels ?", saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui" }, { id: "non", libelle: "Non" }] }, verifier: verifChoix("non", { oui: "Le conjugué de $1+2i$ est $1-2i$ ; il n'est pas racine ici.", non: "$1-2i$ n'est pas racine : la symétrie est brisée, donc les coefficients ne sont pas tous réels." }), solution: "non", fausse: "oui" },
      explication: "Pour des coefficients réels, il faudrait aussi $1-2i$ comme racine (et $2+i$). Ici ni l'une ni l'autre : le produit développé a des coefficients non réels.",
      propriete: "\\text{coefficients réels}\\iff\\text{racines non réelles par paires conjuguées}",
    },
    {
      titre: "Une racine double",
      objectif: "Lire une multiplicité sur le plan.",
      consigne: "Le polynôme $(z-2)^2(z+1)$ est réglé : la racine $2$ est un seul point marqué ×2.",
      preset: mk(3, "libre", "double", [cx(2), cx(-1), cx(0)]),
      manipulation: "Lis la factorisation dans « Valeurs lues », puis passe à « Racines simples » : les trois points se séparent.",
      observation: "Combien de points distincts voit-on, et combien de racines compte-t-on ?",
      question: { enonce: "Quelle est la multiplicité de la racine $2$ dans $(z-2)^2(z+1)$ ?", saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(2, "Compte combien de fois le facteur $z-2$ apparaît."), solution: "2", fausse: "1" },
      explication: "Le facteur $z-2$ apparaît deux fois : $2$ est racine double. Le plan montre un seul point, marqué ×2 ; au total, trois racines comptées avec multiplicité.",
      propriete: "P(z)=(z-2)^2(z+1)",
    },
  ],
  defis,
};

export default function E15(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
