"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { IconEye, IconPlayerPause, IconPlayerPlay, IconPlayerTrackNext, IconPlayerTrackPrev, IconRefresh } from "@tabler/icons-react";

import { Alerte } from "@/components/labo-moivre/lab12/commun";
import type { DefiGen, Etape, ExperienceSpec, PropsVue, Verdict } from "@/components/labo-moivre/lab12/types";
import { Bouton, Tex, Zone } from "@/components/labo-moivre/ui";
import { add, cx, modC, mul, sub, type Cx } from "@/lib/complexes";
import { polynomeDepuisRacines } from "@/lib/equationsComplexes";
import { parC, texPolynome } from "@/lib/equationsComplexesAffichage";
import { lireComplexe, texComplexe, texReel } from "@/lib/complexesTex";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { verifChoix, verifReel } from "@/lib/moivre12/reponses";
import {
  diagnostiquerQuotient,
  divisionPosee,
  erreurDivision,
  nettoyerPoly,
  tableHorner,
  type LigneDivisionPosee,
  type Poly,
} from "@/lib/resolution16/cubique16";
import { bravo, ecrireComplexe, ecrireListe, lireListeComplexes, rate } from "@/lib/resolution16/reponses16";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";

// --- Outils partagés par les expériences 13 à 16 (exportés pour E14 et E16) ----------------------------------------

export type CoefP = [number, number];
export const cxDe = (c: CoefP): Cx => cx(c[0], c[1]);
export const coefDe = (z: Cx): CoefP => [z.re === 0 ? 0 : z.re, z.im === 0 ? 0 : z.im];
const zeros = (k: number): Cx[] => Array.from({ length: k }, () => cx(0));
const egalZ = (u: Cx, v: Cx) => modC(sub(u, v)) <= 1e-12 * Math.max(1, modC(u), modC(v));
/** Écriture saisissable à la française : « 1,5-2i ». */
export const ecrireFr = (z: Cx): string => ecrireComplexe(z).replace(".", ",").replace(/-/g, "−");

/** Champ de saisie d'un nombre complexe : garde le texte en cours de frappe, n'appelle `onChange` que si le texte est lisible. */
export function ChampC({ etiquette, valeur, onChange, placeholder = "ex. 2-3i" }: { etiquette: string; valeur: Cx; onChange: (z: Cx) => void; placeholder?: string }) {
  const id = useId();
  const [texte, setTexte] = useState(ecrireFr(valeur));
  const [prec, setPrec] = useState(valeur);
  if (!egalZ(prec, valeur)) {
    setPrec(valeur);
    const l = lireComplexe(texte);
    if (!(l.ok && egalZ(l.valeur, valeur))) setTexte(ecrireFr(valeur));
  }
  const lu = lireComplexe(texte);
  const invalide = texte.trim() !== "" && !lu.ok;
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold text-fh-ardoise/80">{etiquette}</label>
      <input
        id={id}
        type="text"
        autoComplete="off"
        spellCheck={false}
        value={texte}
        placeholder={placeholder}
        aria-invalid={invalide}
        aria-describedby={invalide ? `${id}-err` : undefined}
        onChange={(e) => {
          const t = e.target.value;
          setTexte(t);
          const l = lireComplexe(t);
          if (l.ok) {
            setPrec(l.valeur);
            onChange(l.valeur);
          }
        }}
        onBlur={() => setTexte(ecrireFr(valeur))}
        className={`min-h-11 w-full min-w-0 rounded-lg border bg-white px-2 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20 ${invalide ? "border-red-400" : "border-fh-sable"}`}
      />
      {invalide && !lu.ok && <span id={`${id}-err`} className="text-xs text-red-700">{lu.erreur}</span>}
    </div>
  );
}

/** Champ de saisie de texte libre (réponse de l'élève) avec étiquette visible. */
export function ChampTexte({ etiquette, valeur, onChange, placeholder, onEntree }: { etiquette: string; valeur: string; onChange: (t: string) => void; placeholder?: string; onEntree?: () => void }) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold text-fh-ardoise/80">{etiquette}</label>
      <input
        id={id}
        type="text"
        autoComplete="off"
        spellCheck={false}
        value={valeur}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") onEntree?.(); }}
        className="min-h-11 w-full min-w-0 rounded-lg border border-fh-sable bg-white px-2 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20"
      />
    </div>
  );
}

/** Bandeau de retour pour la saisie (✓ réussi, ✗ à reprendre) : jamais la couleur seule. */
export function Retour({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <p role="status" aria-live="polite" className={`m-0 rounded-lg border-2 px-3 py-2 text-sm font-semibold ${ok ? "border-emerald-400 bg-emerald-50 text-emerald-900" : "border-rose-300 bg-rose-50 text-rose-900"}`}>
      <span aria-hidden="true">{ok ? "✓ " : "✗ "}</span>
      {children}
    </p>
  );
}

/** « z − α » en TeX : z−2, z+3, z−(2+3i). */
export function texDiviseur(a: Cx): string {
  if (Math.abs(a.im) < 5e-10) {
    if (Math.abs(a.re) < 5e-10) return "z";
    return a.re < 0 ? `z+${texReel(-a.re)}` : `z-${texReel(a.re)}`;
  }
  return `z-${parC(a)}`;
}

/** Terme c·z^d en TeX (c complexe, d entier ≥ 0). */
export const texTermeZ = (c: Cx, d: number): string => texPolynome([c, ...zeros(d)]);

/** Trois formules d'une ligne de division posée : terme du quotient, produit, soustraction. */
export function texLigneDivision(l: LigneDivisionPosee, a: Cx): { terme: string; produit: string; soustraction: string } {
  const d = l.degre;
  const prodPoly = texPolynome([l.produit[0], l.produit[1], ...zeros(d)]);
  return {
    terme: `${texTermeZ(l.avant[0], d + 1)}\\div z=${texTermeZ(l.terme, d)}`,
    produit: `${texTermeZ(l.terme, d)}\\times\\left(${texDiviseur(a)}\\right)=${prodPoly}`,
    soustraction: `\\begin{aligned}&\\left(${texPolynome(l.avant)}\\right)-\\left(${prodPoly}\\right)\\\\&=${texPolynome(l.apres)}\\end{aligned}`,
  };
}

/** Vérificateur d'un quotient saisi (liste de coefficients) avec diagnostic des erreurs classiques. */
export function verifQuotient(p: Poly, z0: Cx, lisible = ""): (s: string) => Verdict {
  return (s) => {
    const l = lireListeComplexes(s);
    if (!l.ok) return rate(l.erreur);
    const n = p.length - 1;
    if (l.valeurs.length !== n) return rate(`Le quotient d'un polynôme de degré ${n} par $z-\\alpha$ est de degré ${n - 1} : il faut ${n} coefficients, du plus haut degré au terme constant, séparés par « ; ».`);
    const d = diagnostiquerQuotient(p, z0, l.valeurs);
    if (d === null) return bravo(lisible);
    if (d === "signe-alpha") return rate("Erreur de signe sur $\\alpha$ : pour diviser par $z-\\alpha$, chaque résultat est le coefficient de $P$ PLUS $\\alpha$ fois le résultat précédent (on ne soustrait pas $\\alpha q$).");
    if (d === "oubli-coefficient") return rate("Tu as oublié d'ajouter le coefficient de $P$ : chaque résultat est ce coefficient plus $\\alpha$ fois le résultat précédent.");
    if (d === "oubli-produit") return rate("Tu as recopié les coefficients de $P$ : il faut leur ajouter $\\alpha$ fois le résultat précédent.");
    return rate("Au moins un coefficient est inexact. Reprends : $q_0=a$, puis $q_1=b+\\alpha q_0$, puis $q_2=c+\\alpha q_1$, etc.");
  };
}

/** Polynôme (coefficients complexes) pour un état. */
export const polyDeCoefs = (c: CoefP[]): Poly => c.map(cxDe);
export const coefsDePoly = (p: Poly): CoefP[] => nettoyerPoly(p).map(coefDe);

// --- État de l'expérience 13 ---------------------------------------------------------------------------------------

type Mode13 = "auto" | "pas" | "saisie";
type Vitesse = "lente" | "normale" | "rapide";
interface P {
  coefs: CoefP[];
  alpha: CoefP;
  mode: Mode13;
  etape: number;
  saisie: string;
  retour: { ok: boolean; texte: string } | null;
  lecture: boolean;
  vitesse: Vitesse;
}
const DELAIS: Record<Vitesse, number> = { lente: 3000, normale: 1800, rapide: 800 };
const degre = (p: P) => p.coefs.length - 1;
const total13 = (p: P) => degre(p) + 3;

const mk = (coefs: Cx[], alpha: Cx, extra: Partial<P> = {}): P => ({ coefs: coefsDePoly(coefs), alpha: coefDe(alpha), mode: "pas", etape: 0, saisie: "", retour: null, lecture: false, vitesse: "normale", ...extra });
const racinesComplexes = polynomeDepuisRacines([cx(0, 1), cx(2), cx(-1, 1)]);
const EX_REEL = mk([cx(1), cx(0), cx(-13), cx(12)], cx(3));
const EX_ALPHA_C = mk([cx(1), cx(-3), cx(9), cx(13)], cx(2, 3));
const EX_COMPLEXE = mk(racinesComplexes, cx(2));
const EX_FAUX = mk([cx(1), cx(2), cx(-5), cx(-6)], cx(1));
const EX_DEG4 = mk([cx(1), cx(0), cx(0), cx(0), cx(-1)], cx(0, 1));
const COMPLET = (p: P): P => ({ ...p, etape: total13(p) });

// --- Vue : tableau de Horner et division posée --------------------------------------------------------------------

function Cellule({ expr, etat }: { expr: string | null; etat?: "normal" | "nouveau" | "attendu" | "ok" | "ko" }) {
  const fond = etat === "nouveau" ? "bg-sky-100" : etat === "attendu" ? "bg-amber-100" : etat === "ok" ? "bg-emerald-100" : etat === "ko" ? "bg-rose-100" : "";
  return (
    <td className={`border border-fh-sable px-1 py-1.5 text-center align-middle ${fond}`}>
      {expr === null ? <span aria-hidden="true" className="text-fh-ardoise/40">·</span> : <Tex expr={expr} />}
    </td>
  );
}

function Vue({ p, etape }: PropsVue<P>) {
  const e = etape ?? p.etape;
  const poly = useMemo(() => polyDeCoefs(p.coefs), [p.coefs]);
  const a = useMemo(() => cxDe(p.alpha), [p.alpha]);
  const err = erreurDivision(poly, a);
  const h = useMemo(() => (err ? null : tableHorner(poly, a)), [poly, a, err]);
  const dv = useMemo(() => (err ? null : divisionPosee(poly, a)), [poly, a, err]);
  if (err || !h || !h.ok || !dv || !dv.ok) return <Alerte>{err ?? "Division impossible."}</Alerte>;
  const t = h.table;
  const n = poly.length - 1;
  const saisie = etape === null && p.mode === "saisie";
  const quotientTrouve = Math.min(n, Math.max(0, e - 1));
  const partiel: Poly = [...t.quotient.slice(0, quotientTrouve), ...zeros(n - quotientTrouve)];
  const fini = e >= n + 2;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-fh-sable bg-white p-3">
        <Tex expr={`\\text{Dividende : }P(z)=${texPolynome(poly)}`} bloc />
        <Tex expr={`\\text{Diviseur : }${texDiviseur(a)}\\qquad(\\alpha=${texComplexe(a)})`} bloc />
      </div>
      {e === 0 ? (
        <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">La division n&apos;a pas commencé. Utilise les commandes pour avancer étape par étape.</p>
      ) : (
        <div className="max-w-full overflow-x-auto rounded-xl border border-fh-sable bg-white" tabIndex={0} aria-label="Tableau de Horner (défile horizontalement si besoin)">
          <table className="w-full min-w-[19rem] border-collapse text-sm text-fh-ardoise">
            <caption className="sr-only">Tableau de Horner de la division de P par z moins alpha</caption>
            <thead>
              <tr>
                <th scope="col" className="w-20 border border-fh-sable bg-slate-50 px-1 py-1 text-left text-[0.7rem] font-bold text-fh-ardoise">Degré</th>
                {poly.map((_, i) => (
                  <th key={i} scope="col" className="border border-fh-sable bg-slate-50 px-1 py-1 text-center"><Tex expr={n - i === 0 ? "1" : `z^{${n - i}}`} /></th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="border border-fh-sable bg-slate-50 px-1 py-1 text-left text-[0.7rem] font-bold text-fh-ardoise">Coefficients de <Tex expr="P" /></th>
                {poly.map((c, i) => <Cellule key={i} expr={texComplexe(c)} />)}
              </tr>
              <tr>
                <th scope="row" className="border border-fh-sable bg-slate-50 px-1 py-1 text-left text-[0.7rem] font-bold text-fh-ardoise"><Tex expr="\alpha\times" /> résultat précédent</th>
                {poly.map((_, i) => <Cellule key={i} expr={i === 0 ? null : e >= i + 2 ? texComplexe(t.produits[i]) : null} etat={e === i + 2 ? "nouveau" : "normal"} />)}
              </tr>
              <tr>
                <th scope="row" className="border border-fh-sable bg-slate-50 px-1 py-1 text-left text-[0.7rem] font-bold text-fh-ardoise">Résultats</th>
                {poly.map((_, i) => {
                  const visible = e >= i + 2;
                  const dernier = i === n;
                  const etat = !visible ? (saisie && e === i + 1 ? "attendu" : "normal") : dernier ? (t.divise ? "ok" : "ko") : e === i + 2 ? "nouveau" : "normal";
                  return <Cellule key={i} expr={visible ? `${dernier ? "\\mathbf{" : ""}${texComplexe(t.resultats[i])}${dernier ? "}" : ""}` : etat === "attendu" ? "?" : null} etat={etat} />;
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      {e >= 2 && (
        <p className="m-0 text-xs text-fh-ardoise">
          Les résultats de la dernière ligne : les {n} premiers sont les coefficients du quotient{fini ? ", le dernier est le reste" : ""}. Chaque résultat = coefficient de <Tex expr="P" /> + <Tex expr="\alpha" /> × résultat précédent.
        </p>
      )}
      {e >= 2 && (
        <Zone titre="Division posée, ligne par ligne">
          <ol className="m-0 flex list-none flex-col gap-2 p-0">
            {dv.division.lignes.slice(0, quotientTrouve).map((l) => {
              const f = texLigneDivision(l, a);
              return (
                <li key={l.numero} className="min-w-0 rounded-lg border border-fh-sable bg-white p-2">
                  <p className="m-0 text-xs font-bold text-fh-bleu">Ligne {l.numero}</p>
                  <Tex expr={f.terme} bloc />
                  <Tex expr={f.produit} bloc />
                  <Tex expr={f.soustraction} bloc />
                </li>
              );
            })}
          </ol>
          <Tex expr={`\\text{Quotient trouvé jusqu'ici : }${texPolynome(partiel)}`} bloc />
        </Zone>
      )}
      {fini && (
        t.divise ? (
          <Zone titre="Reste nul : la division tombe juste" ton="resultat">
            <p className="m-0 text-sm font-semibold text-emerald-900"><span aria-hidden="true">✓ </span>Le reste est nul : <Tex expr={texDiviseur(a)} /> divise <Tex expr="P(z)" />, et <Tex expr={`\\alpha=${texComplexe(a)}`} /> est une racine de <Tex expr="P" />.</p>
            <Tex expr={`P(z)=\\left(${texDiviseur(a)}\\right)\\left(${texPolynome(t.quotient)}\\right)`} bloc />
          </Zone>
        ) : (
          <Zone titre="Reste non nul : z − α ne divise pas P">
            <p className="m-0 text-sm font-semibold text-rose-900"><span aria-hidden="true">✗ </span>Le reste est <Tex expr={`R=${texComplexe(t.reste)}`} />, différent de 0 : <Tex expr={texDiviseur(a)} /> ne divise pas <Tex expr="P(z)" />. Comme le reste vaut <Tex expr="P(\alpha)" />, le nombre <Tex expr={`\\alpha=${texComplexe(a)}`} /> n&apos;annule pas <Tex expr="P" /> : on n&apos;a aucune factorisation de <Tex expr="P" /> par <Tex expr={texDiviseur(a)} />, seulement l&apos;égalité ci-dessous.</p>
            <Tex expr={`P(z)=\\left(${texDiviseur(a)}\\right)\\left(${texPolynome(t.quotient)}\\right)+\\left(${texComplexe(t.reste)}\\right)`} bloc />
          </Zone>
        )
      )}
      {e >= n + 3 && (
        <Zone titre="Vérification : on redéveloppe">
          <Tex expr={`\\left(${texDiviseur(a)}\\right)\\left(${texPolynome(t.quotient)}\\right)+\\left(${texComplexe(t.reste)}\\right)=${texPolynome(poly)}`} bloc />
          <p className="m-0 text-xs text-fh-ardoise">Le développement redonne bien <Tex expr="P(z)" /> : le quotient et le reste sont corrects.</p>
        </Zone>
      )}
    </div>
  );
}

// --- Commandes (trois modes de pas) ---------------------------------------------------------------------------------

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const reduit = useMouvementReduit();
  const n = degre(p);
  const total = total13(p);
  const poly = useMemo(() => polyDeCoefs(p.coefs), [p.coefs]);
  const a = cxDe(p.alpha);
  const err = erreurDivision(poly, a);
  const h = useMemo(() => (err ? null : tableHorner(poly, a)), [poly, a, err]);
  const enCours = p.lecture && p.etape < total && !reduit && p.mode === "auto";

  useEffect(() => {
    if (!enCours) return;
    const t = setTimeout(() => setP({ ...p, etape: p.etape + 1 }), DELAIS[p.vitesse]);
    return () => clearTimeout(t);
  }, [enCours, p, setP]);

  const modifier = (extra: Partial<P>) => setP({ ...p, etape: p.mode === "saisie" ? 1 : 0, saisie: "", retour: null, lecture: false, ...extra });
  const choixMode = (mode: Mode13) => setP({ ...p, mode, etape: mode === "saisie" ? 1 : 0, saisie: "", retour: null, lecture: false });
  const aller = (etape: number) => setP({ ...p, etape: Math.max(0, Math.min(total, etape)), lecture: false, retour: null });
  const changerDegre = (nouveau: number) => {
    if (nouveau === n || nouveau < 2 || nouveau > 4) return;
    const coefs = nouveau > n ? [[1, 0] as CoefP, ...p.coefs] : p.coefs.slice(1);
    modifier({ coefs });
  };

  const j = p.etape - 1;
  const attenduSaisie: Cx | null = h && h.ok ? (j >= 0 && j < n ? h.table.quotient[j] : j === n ? h.table.reste : null) : null;
  const verifierSaisie = () => {
    if (!h || !h.ok || attenduSaisie === null) return;
    const l = lireComplexe(p.saisie);
    if (!l.ok) return setP({ ...p, retour: { ok: false, texte: l.erreur } });
    const t = h.table;
    const proche = (u: Cx, v: Cx) => modC(sub(u, v)) <= 5e-3 * Math.max(1, modC(v));
    if (proche(l.valeur, attenduSaisie)) {
      const terminee = j >= n;
      setP({ ...p, etape: terminee ? total : p.etape + 1, saisie: "", retour: { ok: true, texte: j < n ? `Bien : le coefficient ${j + 1} du quotient vaut ${ecrireFr(attenduSaisie)}.` : `Bien : le reste vaut ${ecrireFr(attenduSaisie)}.` } });
      return;
    }
    let texte: string;
    if (j === 0) texte = "Le premier coefficient du quotient est celui de plus haut degré de P : il se recopie tel quel.";
    else if (j < n) {
      const prec = t.quotient[j - 1];
      const coef = poly[j];
      if (proche(l.valeur, sub(coef, mul(a, prec)))) texte = "Erreur de signe : pour diviser par z − α, on ADDITIONNE α fois le résultat précédent au coefficient de P.";
      else if (proche(l.valeur, mul(a, prec))) texte = "Tu as oublié d'ajouter le coefficient de P : résultat = coefficient + α × résultat précédent.";
      else if (proche(l.valeur, coef)) texte = "Tu as recopié le coefficient de P : il faut lui ajouter α × le résultat précédent.";
      else texte = "Ce n'est pas la bonne valeur. Calcule : coefficient de P + α × résultat précédent.";
    } else {
      texte = "Le reste est le dernier résultat : dernier coefficient de P (terme constant) + α × dernier coefficient du quotient. S'il n'est pas nul, z − α ne divise pas P.";
    }
    setP({ ...p, retour: { ok: false, texte } });
  };
  const reveler = () => {
    if (!h || !h.ok || attenduSaisie === null) return;
    const terminee = j >= n;
    setP({ ...p, etape: terminee ? total : p.etape + 1, saisie: "", retour: { ok: true, texte: `Résultat affiché : ${ecrireFr(attenduSaisie)}.` } });
  };

  const choix = (titre: string, valeur: string, items: Array<[string, string]>, f: (v: string) => void) => (
    <div role="group" aria-label={titre} className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-bold text-fh-ardoise/70">{titre} :</span>
      {items.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={valeur === v} onClick={() => f(v)} className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${valeur === v ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"}`}>{l}</button>
      ))}
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-fh-ardoise/70">Degré de <span lang="la">P</span> :</span>
        {[2, 3, 4].map((d) => (
          <button key={d} type="button" aria-pressed={n === d} onClick={() => changerDegre(d)} className={`min-h-11 min-w-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${n === d ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"}`}>{d}</button>
        ))}
        <span className="text-xs text-fh-ardoise/70">(le coefficient nul se saisit : 0)</span>
      </div>
      <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-5">
        {p.coefs.map((c, i) => (
          <ChampC key={`${n}-${i}`} etiquette={`Coefficient de z^${n - i}`} valeur={cxDe(c)} onChange={(z) => modifier({ coefs: p.coefs.map((u, k) => (k === i ? coefDe(z) : u)) })} />
        ))}
      </div>
      <div className="max-w-xs">
        <ChampC etiquette="Nombre α (diviseur z − α)" valeur={a} onChange={(z) => modifier({ alpha: coefDe(z) })} />
      </div>
      {choix("Mode de pas", p.mode, [["auto", "Automatique (lecture)"], ["pas", "Pas à pas"], ["saisie", "Je saisis les coefficients"]], (v) => choixMode(v as Mode13))}
      {p.mode === "auto" && choix("Vitesse", p.vitesse, [["lente", "Lente"], ["normale", "Normale"], ["rapide", "Rapide"]], (v) => setP({ ...p, vitesse: v as Vitesse }))}
      {err && <Alerte>{err}</Alerte>}
      {!err && p.mode !== "saisie" && (
        <div role="group" aria-label="Commandes de la division" className="flex flex-wrap items-center gap-2">
          <Bouton onClick={() => aller(p.etape - 1)} disabled={p.etape <= 0}><IconPlayerTrackPrev size={18} aria-hidden="true" /> Étape précédente</Bouton>
          <Bouton variante="plein" onClick={() => aller(p.etape + 1)} disabled={p.etape >= total}>Étape suivante <IconPlayerTrackNext size={18} aria-hidden="true" /></Bouton>
          {p.mode === "auto" && (enCours ? (
            <Bouton onClick={() => setP({ ...p, lecture: false })}><IconPlayerPause size={18} aria-hidden="true" /> Pause</Bouton>
          ) : (
            <Bouton onClick={() => setP({ ...p, etape: p.etape >= total ? 1 : p.etape, lecture: true })} disabled={reduit}><IconPlayerPlay size={18} aria-hidden="true" /> Lecture</Bouton>
          ))}
          <Bouton onClick={() => aller(0)} disabled={p.etape === 0}><IconRefresh size={18} aria-hidden="true" /> Recommencer</Bouton>
          <Bouton onClick={() => aller(total)} disabled={p.etape >= total}><IconEye size={18} aria-hidden="true" /> Tout afficher</Bouton>
        </div>
      )}
      {!err && p.mode === "saisie" && (
        <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-violet-200 bg-violet-50 p-3">
          {attenduSaisie !== null ? (
            <>
              <p className="m-0 text-sm font-semibold text-fh-bleu">
                {j < n ? `Écris le coefficient n° ${j + 1} du quotient (celui de z^${n - 1 - j}).` : "Écris le reste de la division (dernier résultat)."}
              </p>
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-[10rem] flex-1">
                  <label className="text-xs font-semibold text-fh-ardoise/80" htmlFor="e13-saisie">Ta valeur (ex. -3, 2+i, 1/2)</label>
                  <input
                    id="e13-saisie"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={p.saisie}
                    onChange={(ev) => setP({ ...p, saisie: ev.target.value })}
                    onKeyDown={(ev) => { if (ev.key === "Enter") verifierSaisie(); }}
                    className="min-h-11 w-full rounded-lg border border-fh-sable bg-white px-2 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20"
                  />
                </div>
                <Bouton variante="plein" onClick={verifierSaisie}>Vérifier</Bouton>
                <Bouton onClick={reveler}>Voir ce résultat</Bouton>
                <Bouton onClick={() => aller(1)}>Recommencer</Bouton>
              </div>
            </>
          ) : (
            <p className="m-0 text-sm font-semibold text-emerald-900"><span aria-hidden="true">✓ </span>Division terminée : relis la conclusion sous le tableau.</p>
          )}
          {p.etape >= total && attenduSaisie === null && <Bouton onClick={() => aller(1)}>Recommencer</Bouton>}
        </div>
      )}
      {p.retour && <Retour ok={p.retour.ok}>{p.retour.texte}</Retour>}
      <p className="m-0 text-xs text-fh-ardoise/70" aria-live="polite">
        Étape {p.etape} sur {total}.{reduit && p.mode === "auto" && " Lecture automatique désactivée (préférence « réduire les animations ») : avance avec « Étape suivante »."}
      </p>
    </div>
  );
}

// --- Lecture -------------------------------------------------------------------------------------------------------

function Lecture({ p }: { p: P }) {
  const poly = useMemo(() => polyDeCoefs(p.coefs), [p.coefs]);
  const a = cxDe(p.alpha);
  const err = erreurDivision(poly, a);
  const h = useMemo(() => (err ? null : tableHorner(poly, a)), [poly, a, err]);
  if (err || !h || !h.ok) return null;
  const t = h.table;
  const n = degre(p);
  const e = p.etape;
  const trouves = Math.min(n, Math.max(0, e - 1));
  const lignes: Array<[string, string | null]> = [
    ["Dividende", texPolynome(poly)],
    ["Diviseur", texDiviseur(a)],
    ["Coefficients du quotient trouvés", trouves > 0 ? t.quotient.slice(0, trouves).map((c) => texComplexe(c)).join(";\\ ") : null],
    ["Reste", e >= n + 2 ? texComplexe(t.reste) : null],
    ["Conclusion", e >= n + 2 ? (t.divise ? "R=0\\ \\Rightarrow\\ z-\\alpha\\ \\text{divise}\\ P" : "R\\neq0\\ \\Rightarrow\\ z-\\alpha\\ \\text{ne divise pas}\\ P") : null],
  ];
  return (
    <section aria-label="Valeurs lues" className="grid min-w-0 gap-2 sm:grid-cols-2">
      {lignes.map(([titre, tex]) => (
        <div key={titre} className="flex min-w-0 flex-col gap-0.5 rounded-lg border border-fh-sable bg-white px-3 py-2">
          <span className="text-[0.7rem] font-bold text-fh-ardoise/60">{titre}</span>
          <span className="min-w-0 max-w-full overflow-x-auto text-sm font-semibold text-fh-bleu">{tex === null ? <span className="text-fh-ardoise/50">pas encore calculé</span> : <Tex expr={tex} />}</span>
        </div>
      ))}
    </section>
  );
}

// --- Étapes du mode Découvrir ---------------------------------------------------------------------------------------

function etapes(p: P): Etape[] {
  const poly = polyDeCoefs(p.coefs);
  const a = cxDe(p.alpha);
  const d = divisionPosee(poly, a);
  const h = tableHorner(poly, a);
  if (!d.ok || !h.ok) return [];
  const n = poly.length - 1;
  const t = h.table;
  const al = texComplexe(a);
  const res: Etape[] = [
    {
      que: "On écrit le dividende $P(z)$ avec tous ses coefficients (même les nuls) et le diviseur $z-\\alpha$.",
      pourquoi: "Diviser $P$ par $z-\\alpha$, c'est chercher un quotient $Q$ et un reste $R$ constant tels que $P(z)=(z-\\alpha)Q(z)+R$.",
      obtient: `Dividende de degré $${n}$, diviseur $z-\\alpha$ avec $\\alpha=${al}$.`,
      tex: [`P(z)=${texPolynome(poly)}`, `\\text{diviseur : }${texDiviseur(a)}\\quad(\\alpha=${al})`],
    },
  ];
  d.division.lignes.forEach((l) => {
    const f = texLigneDivision(l, a);
    const dernier = l.numero === n;
    res.push({
      que: `On divise le terme de tête du reste partiel par $z$, puis on retire le produit du terme obtenu par $z-\\alpha$ (ligne ${l.numero}).`,
      pourquoi: "On choisit le terme du quotient qui fait disparaître le terme de plus haut degré. Dans le tableau de Horner, le nouveau résultat est le coefficient de $P$ plus $\\alpha$ fois le résultat précédent.",
      obtient: `Le terme $${texTermeZ(l.terme, l.degre)}$ du quotient${dernier ? " : le quotient est complet" : ""}.`,
      tex: [f.terme, f.produit, f.soustraction],
    });
  });
  res.push({
    que: "On lit le reste : c'est le dernier résultat du tableau (une constante).",
    pourquoi: t.divise ? "Un reste nul signifie que $z-\\alpha$ divise $P$ ; comme le reste vaut $P(\\alpha)$, le nombre $\\alpha$ est alors une racine de $P$." : "Le reste vaut $P(\\alpha)$. Il n'est pas nul : $z-\\alpha$ ne divise pas $P$ et $\\alpha$ n'annule pas $P$.",
    obtient: t.divise ? `Reste $R=0$ : $P(z)=(z-\\alpha)Q(z)$.` : `Reste $R=${texComplexe(t.reste)}\\neq0$ : on a seulement $P(z)=(z-\\alpha)Q(z)+R$.`,
    tex: [t.divise ? `P(z)=\\left(${texDiviseur(a)}\\right)\\left(${texPolynome(t.quotient)}\\right)` : `P(z)=\\left(${texDiviseur(a)}\\right)\\left(${texPolynome(t.quotient)}\\right)+\\left(${texComplexe(t.reste)}\\right)`],
  });
  res.push({
    que: "On vérifie en redéveloppant $(z-\\alpha)Q(z)+R$.",
    pourquoi: "Un contrôle détecte les erreurs de signe ou d'oubli d'un coefficient nul.",
    obtient: "On retrouve exactement le dividende $P(z)$.",
    tex: [`\\left(${texDiviseur(a)}\\right)\\left(${texPolynome(t.quotient)}\\right)+\\left(${texComplexe(t.reste)}\\right)=${texPolynome(poly)}`],
  });
  return res;
}

// --- Spécification ----------------------------------------------------------------------------------------------------

const polyEx = (ex: P): Poly => polyDeCoefs(ex.coefs);

const defis: DefiGen[] = [
  // 1. Trouver un quotient (réel, racine entière)
  (g) => {
    const rng = generateur(g * 41 + 3);
    const r1 = choisir(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
    let r2 = entierEntre(rng, -5, 5);
    let r3 = entierEntre(rng, -5, 5);
    if (r2 === r1) r2 += 6;
    if (r3 === r1 || r3 === r2) r3 += 7;
    const p = polynomeDepuisRacines([cx(r1), cx(r2), cx(r3)]);
    const a = cx(r1);
    const q = polynomeDepuisRacines([cx(r2), cx(r3)]);
    const faux = [cx(1), cx(p[1].re - r1), cx(p[2].re - r1 * (p[1].re - r1))];
    return {
      niveau: 1,
      enonce: `On sait que $${r1}$ est une racine de $P(z)=${texPolynome(p)}$. Divise $P$ par $${texDiviseur(cx(r1))}$ et donne les coefficients du quotient, du plus haut degré au terme constant, séparés par « ; » (par exemple 1 ; -2 ; 5).`,
      saisie: { type: "texte", placeholder: "ex. 1 ; -2 ; 5" },
      verifier: verifQuotient(p, a, "Le reste est nul et le quotient est correct."),
      indices: ["Le premier coefficient du quotient est celui de $z^3$ dans $P$.", "Chaque résultat est le coefficient de $P$ plus $\\alpha$ fois le résultat précédent."],
      correction: `Tableau de Horner avec $\\alpha=${r1}$ : on recopie $1$, puis on additionne à chaque coefficient $\\alpha$ fois le résultat précédent. On obtient $${q.map((c) => texComplexe(c)).join(",\\ ")}$ puis le reste $0$. Donc $P(z)=(z-(${r1}))(${texPolynome(q)})$.`,
      solution: ecrireListe(q),
      fausse: ecrireListe(faux),
    };
  },
  // 2. Reste non nul : le calculer
  (g) => {
    const rng = generateur(g * 43 + 5);
    const r1 = choisir(rng, [-3, -2, -1, 1, 2, 3]);
    const r2 = entierEntre(rng, -4, 4);
    const r3 = entierEntre(rng, -4, 4);
    const k = choisir(rng, [-7, -5, -3, -2, 2, 3, 4, 6, 9]);
    const base = polynomeDepuisRacines([cx(r1), cx(r2), cx(r3)]);
    const p = [base[0], base[1], base[2], cx(base[3].re + k)];
    return {
      niveau: 2,
      enonce: `Effectue la division de $P(z)=${texPolynome(p)}$ par $${texDiviseur(cx(r1))}$. Quel est le reste ?`,
      saisie: { type: "texte", placeholder: "un nombre" },
      verifier: verifReel(k, "Le reste est le dernier résultat du tableau de Horner ; il vaut aussi $P(\\alpha)$."),
      indices: ["Le reste est le dernier résultat du tableau.", `Le reste est aussi égal à $P(${r1})$ : remplace $z$ par $${r1}$.`],
      correction: `En posant la division (ou le tableau de Horner), le dernier résultat vaut $${k}$. On le vérifie : $P(${r1})=${k}$ puisque $(${r1}-${r1 < 0 ? `(${r1})` : r1})(\\dots)=0$ et le terme constant a été augmenté de $${k}$. Le reste n'est pas nul : $z-(${r1})$ ne divise pas $P$.`,
      solution: String(k),
      fausse: "0",
    };
  },
  // 3. Choisir la valeur de α qui donne un reste nul
  (g) => {
    const rng = generateur(g * 47 + 7);
    const racines = [entierEntre(rng, -4, -1), entierEntre(rng, 1, 4), entierEntre(rng, 5, 7)];
    const p = polynomeDepuisRacines(racines.map((r) => cx(r)));
    const bonne = choisir(rng, racines);
    const faux = [bonne + 1, bonne - 1, bonne + 2, bonne - 2].filter((x) => !racines.includes(x));
    const options = [bonne, faux[0], faux[1]];
    const ordre = [0, 1, 2].sort(() => rng() - 0.5);
    const lettres = ["a", "b", "c"];
    const rangee = ordre.map((i, r) => ({ id: lettres[r], valeur: options[i], bonne: options[i] === bonne }));
    const reste = (v: number) => { const hh = tableHorner(p, cx(v)); return hh.ok ? hh.table.reste.re : 0; };
    const explications: Record<string, string> = {};
    for (const o of rangee) explications[o.id] = o.bonne ? `Avec $\\alpha=${o.valeur}$ le reste est nul : $z-(${o.valeur})$ divise $P$.` : `Avec $\\alpha=${o.valeur}$ le reste vaut $${reste(o.valeur)}$, pas $0$.`;
    const juste = rangee.find((o) => o.bonne)!.id;
    const fauxId = rangee.find((o) => !o.bonne)!.id;
    return {
      niveau: 3,
      enonce: `Soit $P(z)=${texPolynome(p)}$. Pour laquelle de ces valeurs de $\\alpha$ la division de $P$ par $z-\\alpha$ a-t-elle un reste nul ?`,
      saisie: { type: "choix", options: rangee.map((o) => ({ id: o.id, libelle: `$\\alpha=${o.valeur}$` })) },
      verifier: verifChoix(juste, explications),
      indices: ["Le reste de la division par $z-\\alpha$ vaut $P(\\alpha)$.", "Calcule $P(\\alpha)$ pour chaque valeur proposée : une seule donne $0$."],
      correction: `Le reste de la division par $z-\\alpha$ est $P(\\alpha)$. ${rangee.map((o) => `Pour $\\alpha=${o.valeur}$ : reste $${o.bonne ? 0 : reste(o.valeur)}$.`).join(" ")} Seule $\\alpha=${bonne}$ convient.`,
      solution: juste,
      fausse: fauxId,
    };
  },
  // 4. Retrouver un coefficient pour que la division tombe juste
  (g) => {
    const rng = generateur(g * 53 + 9);
    const r1 = choisir(rng, [-3, -2, -1, 1, 2, 3]);
    const r2 = entierEntre(rng, -4, 4);
    const r3 = entierEntre(rng, -4, 4);
    const p = polynomeDepuisRacines([cx(r1), cx(r2), cx(r3)]);
    const k = p[1].re;
    const c = p[2].re;
    const dd = p[3].re;
    const tk = `z^3+kz^2${c === 0 ? "" : `${c < 0 ? "-" : "+"}${Math.abs(c) === 1 ? "" : Math.abs(c)}z`}${dd === 0 ? "" : `${dd < 0 ? "-" : "+"}${Math.abs(dd)}`}`;
    return {
      niveau: 4,
      enonce: `Le polynôme $P(z)=${tk}$ ($k$ réel) est divisible par $${texDiviseur(cx(r1))}$. Détermine $k$.`,
      saisie: { type: "texte", placeholder: "un nombre" },
      verifier: verifReel(k, "$z-\\alpha$ divise $P$ quand $P(\\alpha)=0$ : écris cette équation, d'inconnue $k$."),
      indices: ["Dire que $z-\\alpha$ divise $P$, c'est dire que le reste $P(\\alpha)$ est nul.", `Remplace $z$ par $${r1}$ dans $P(z)$ : tu obtiens une équation du premier degré en $k$.`],
      correction: `Le reste est $P(${r1})$, il doit être nul. $P(${r1})=${r1 ** 3}+k\\times${r1 ** 2}${c === 0 ? "" : `+(${c})\\times(${r1})`}${dd === 0 ? "" : `+(${dd})`}$. Comme la somme des termes connus vaut $${r1 ** 3 + c * r1 + dd}$, on obtient $${r1 ** 2}k=${-(r1 ** 3 + c * r1 + dd)}$, donc $k=${k}$. Contrôle : en posant la division on trouve bien un reste nul.`,
      solution: String(k),
      fausse: String(k + 1),
    };
  },
  // 5. Quotient avec α complexe
  (g) => {
    const rng = generateur(g * 59 + 11);
    const a = cx(entierEntre(rng, -2, 2), choisir(rng, [-2, -1, 1, 2]));
    const B = cx(entierEntre(rng, -3, 3), entierEntre(rng, -2, 2));
    const C = cx(entierEntre(rng, -3, 3), entierEntre(rng, -2, 2));
    const q: Poly = [cx(1), B, C];
    const p = nettoyerPoly(mulPoly([cx(1), mul(cx(-1), a)], q));
    const q1 = sub(p[1], a);
    const faux = [cx(1), q1, sub(p[2], mul(a, q1))];
    return {
      niveau: 5,
      enonce: `Le nombre $\\alpha=${texComplexe(a)}$ est une racine de $P(z)=${texPolynome(p)}$. Divise $P$ par $z-\\alpha$ et donne les coefficients du quotient, séparés par « ; » (écris par exemple 1 ; 2-i ; 3i).`,
      saisie: { type: "texte", placeholder: "ex. 1 ; 2-i ; 3i" },
      verifier: verifQuotient(p, a, "Le calcul avec des coefficients complexes est juste."),
      indices: ["La méthode ne change pas : chaque résultat est le coefficient de $P$ plus $\\alpha$ fois le résultat précédent.", "Pour multiplier, utilise $i^2=-1$ : $(a+bi)(c+di)=(ac-bd)+(ad+bc)i$."],
      correction: `On pose $q_0=1$, $q_1=${texComplexe(p[1])}+${parC(a)}\\times1=${texComplexe(B)}$, $q_2=${texComplexe(p[2])}+${parC(a)}\\times${parC(B)}=${texComplexe(C)}$, et le reste $${texComplexe(p[3])}+${parC(a)}\\times${parC(C)}=0$. Le quotient est $${texPolynome(q)}$.`,
      solution: ecrireListe(q),
      fausse: ecrireListe(faux),
    };
  },
];

/** Produit de deux polynômes (coefficients complexes). */
function mulPoly(u: Poly, v: Poly): Poly {
  const r: Poly = Array.from({ length: u.length + v.length - 1 }, () => cx(0));
  u.forEach((x, i) => v.forEach((y, j) => { r[i + j] = add(r[i + j], mul(x, y)); }));
  return r;
}

const SPEC: ExperienceSpec<P> = {
  id: "division-polynomiale",
  objectif: "Divise un polynôme $P(z)$ par $z-\\alpha$ pas à pas : tableau de Horner, division posée, quotient, reste. Un reste nul prouve que $z-\\alpha$ divise $P$ ; un reste non nul prouve que $\\alpha$ n'annule pas $P$.",
  defaut: EX_REEL,
  exemples: [
    { libelle: "Coefficients réels, α = 3", p: EX_REEL },
    { libelle: "Coefficients réels, α complexe", p: EX_ALPHA_C },
    { libelle: "Coefficients complexes, α = 2", p: EX_COMPLEXE },
    { libelle: "α incorrect : reste non nul", p: EX_FAUX },
    { libelle: "Degré 4 : z⁴ − 1, α = i", p: EX_DEG4 },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "Diviser $P(z)$ par $z-\\alpha$ revient à écrire $P(z)=(z-\\alpha)Q(z)+R$ où $R$ est un nombre (le reste). Le reste vaut $P(\\alpha)$ : il est nul exactement quand $\\alpha$ est une racine de $P$. C'est le calcul qui sert, au troisième degré, à factoriser $P$ quand une racine est connue.",
    situation: "Le polynôme $P(z)=z^3-13z+12$ et le nombre $\\alpha=3$. Il manque le terme en $z^2$ : on écrit donc $0z^2$ pour ne pas décaler les colonnes.",
    observer: [
      "Chaque résultat du tableau de Horner est le coefficient de $P$ plus $\\alpha$ fois le résultat précédent.",
      "Les premiers résultats sont les coefficients du quotient, le dernier est le reste.",
      "Quand le reste est nul, $P(z)=(z-\\alpha)Q(z)$ ; sinon il n'y a pas de factorisation par $z-\\alpha$.",
      "La division fonctionne de la même façon avec des coefficients complexes et un $\\alpha$ complexe.",
    ],
    conclusion: "$P(z)=(z-\\alpha)Q(z)+R$ avec $R=P(\\alpha)$. Reste nul : $z-\\alpha$ divise $P$ et $\\alpha$ est une racine. Reste non nul : ni l'un ni l'autre. Le tableau de Horner est une disposition facultative des mêmes calculs que la division posée.",
  },
  guidees: [
    {
      titre: "Une division qui tombe juste",
      objectif: "Obtenir le quotient de $z^3-13z+12$ par $z-3$ et constater que le reste est nul.",
      consigne: "Le tableau est déjà complet pour $\\alpha=3$. Observe la dernière ligne, puis passe en mode « Je saisis les coefficients » et refais le calcul toi-même.",
      preset: COMPLET(EX_REEL),
      manipulation: "Lis le tableau de Horner : les trois premiers résultats forment le quotient, le dernier est le reste. Essaie ensuite de changer $\\alpha$ (par exemple 2) et regarde ce que devient le reste.",
      observation: "Que vaut le reste quand $\\alpha=3$ ? Et quand $\\alpha$ change ?",
      question: { enonce: "Donne les coefficients du quotient de $z^3-13z+12$ par $z-3$ (séparés par « ; »).", saisie: { type: "texte", placeholder: "ex. 1 ; 2 ; 5" }, verifier: verifQuotient(polyEx(EX_REEL), cx(3), "Le quotient est $z^2+3z-4$."), solution: "1 ; 3 ; -4", fausse: "1 ; -3 ; -4" },
      explication: "On recopie $1$, puis $0+3\\times1=3$, puis $-13+3\\times3=-4$, enfin $12+3\\times(-4)=0$. Le reste est nul : $z^3-13z+12=(z-3)(z^2+3z-4)$.",
      propriete: "P(\\alpha)=0\\iff P(z)=(z-\\alpha)Q(z)",
    },
    {
      titre: "Un reste non nul",
      objectif: "Voir ce qui se passe quand $\\alpha$ n'annule pas $P$.",
      consigne: "On divise $z^3+2z^2-5z-6$ par $z-1$. Le tableau est complet.",
      preset: COMPLET(EX_FAUX),
      manipulation: "Regarde le dernier résultat du tableau et le message sous le tableau. Remplace ensuite $\\alpha$ par 2 : le reste change.",
      observation: "Le reste est-il nul ? Que peut-on en conclure sur $z-1$ et sur le nombre 1 ?",
      question: { enonce: "Quel est le reste de la division de $z^3+2z^2-5z-6$ par $z-1$ ?", saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(-8, "Le reste est le dernier résultat du tableau, il vaut aussi $P(1)$."), solution: "-8", fausse: "0" },
      explication: "$P(1)=1+2-5-6=-8$. Le reste n'est pas nul : $z-1$ ne divise pas $P$ et $1$ n'annule pas $P$ (on a seulement $P(z)=(z-1)Q(z)-8$).",
      propriete: "P(z)=(z-\\alpha)Q(z)+P(\\alpha)",
    },
    {
      titre: "Avec un α complexe",
      objectif: "Diviser un polynôme à coefficients réels par $z-\\alpha$ avec $\\alpha$ non réel.",
      consigne: "$P(z)=z^3-3z^2+9z+13$ et $\\alpha=2+3i$. Le tableau est complet.",
      preset: COMPLET(EX_ALPHA_C),
      manipulation: "Suis le tableau : les nombres deviennent complexes dès le premier produit. Compare avec la division posée sous le tableau.",
      observation: "Le reste est-il nul ? Le quotient a-t-il des coefficients réels ?",
      question: { enonce: "Donne les coefficients du quotient de $P$ par $z-(2+3i)$ (séparés par « ; »).", saisie: { type: "texte", placeholder: "ex. 1 ; 2-i ; 3" }, verifier: verifQuotient(polyEx(EX_ALPHA_C), cx(2, 3), "Le quotient est $z^2+(-1+3i)z+(-2+3i)$."), solution: "1 ; -1+3i ; -2+3i", fausse: "1 ; -5-3i ; 0" },
      explication: "$q_1=-3+(2+3i)=-1+3i$, puis $q_2=9+(2+3i)(-1+3i)=9+(-11+3i)=-2+3i$, enfin le reste $13+(2+3i)(-2+3i)=13+(-13)=0$. Le reste est nul : $2+3i$ est bien une racine de $P$.",
      propriete: "P(\\alpha)=0\\iff P(z)=(z-\\alpha)Q(z)",
    },
  ],
  defis,
};

export default function E13(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
