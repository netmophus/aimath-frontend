"use client";

import { useMemo, type ReactNode } from "react";

import { Alerte } from "@/components/labo-moivre/lab12/commun";
import type { DefiGen, Etape, ExperienceSpec, PropsVue, Verdict } from "@/components/labo-moivre/lab12/types";
import { Bouton, Tex, Zone } from "@/components/labo-moivre/ui";
import { PlanEquations, etiquetteCoord, indice, type RacinePlan } from "@/components/labo-equations/ui";
import { cx, modC, mul, sub, type Cx } from "@/lib/complexes";
import { lireComplexe, texComplexe } from "@/lib/complexesTex";
import { polynomeDepuisRacines } from "@/lib/equationsComplexes";
import { parC, texPolynome, texRacine, texSubstitutionPolynome } from "@/lib/equationsComplexesAffichage";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { verifReel } from "@/lib/moivre12/reponses";
import { LIBELLE_TYPE, parcoursTroisiemeDegre, nettoyerPoly, type ParcoursOk, type Poly } from "@/lib/resolution16/cubique16";
import { COUL16 } from "@/lib/resolution16/registre";
import { bravo, ecrireListe, rate, verifEnsemble } from "@/lib/resolution16/reponses16";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";
import { ChampC, ChampTexte, Retour, coefDe, coefsDePoly, cxDe, ecrireFr, polyDeCoefs, texDiviseur, verifQuotient, type CoefP } from "./E13";

// --- État ---------------------------------------------------------------------------------------------------------

interface P {
  coefs: CoefP[];
  alpha: CoefP;
  /** Temps terminés (0 à 5). */
  fait: number;
  /** Temps 4 : 0 = on cherche Δ, 1 = on cherche les solutions du trinôme. */
  sous: number;
  /** Le parcours s'est arrêté : la racine proposée n'en est pas une. */
  arret: boolean;
  saisie: string[];
  retour: { ok: boolean; texte: string } | null;
}

const mk = (coefs: Cx[], alpha: Cx, extra: Partial<P> = {}): P => ({ coefs: coefsDePoly(coefs), alpha: coefDe(alpha), fait: 0, sous: 0, arret: false, saisie: ["", "", ""], retour: null, ...extra });
const EX_REELLES = mk(polynomeDepuisRacines([cx(-1), cx(2), cx(4)]), cx(2));
const EX_CONJ = mk(polynomeDepuisRacines([cx(3), cx(1, 2), cx(1, -2)]), cx(3));
const EX_NON_REELLES = mk(polynomeDepuisRacines([cx(0, 1), cx(2, -1), cx(1, 1)]), cx(0, 1));
const EX_DOUBLE = mk(polynomeDepuisRacines([cx(1), cx(1), cx(-2)]), cx(1));
const EX_TRIPLE = mk(polynomeDepuisRacines([cx(2), cx(2), cx(2)]), cx(2));
const EX_FAUX = mk(polynomeDepuisRacines([cx(-1), cx(2), cx(4)]), cx(3));

const TITRES = ["Racine connue", "Vérification", "Factorisation", "Second degré", "Solutions complètes"];
const proche = (u: Cx, v: Cx) => modC(sub(u, v)) <= 5e-3 * Math.max(1, modC(v));

/** Niveau de révélation (0 à 7) : Découvrir fournit l'étape ; en manipulation il se déduit de l'avancement de l'élève. */
function niveau(p: P, etape: number | null, ok: boolean): number {
  if (etape !== null) return etape;
  if (!ok) return p.arret ? 5 : Math.min(p.fait, 2);
  if (p.fait >= 5) return 7;
  if (p.fait === 4) return 5;
  if (p.fait === 3) return p.sous >= 1 ? 4 : 3;
  return p.fait;
}

/** Groupes de racines confondues : z₁ = α, z₂ et z₃ racines du trinôme ; les doubles et triples sont regroupés. */
function groupes(r: ParcoursOk, e: number): RacinePlan[] {
  const t = r.deltaNul ? [r.racinesTrinome[0], r.racinesTrinome[0]] : r.racinesTrinome;
  const noms: Array<{ nom: string; z: Cx; visible: boolean }> = [
    { nom: `z${indice(1)}`, z: r.z0, visible: e >= 1 },
    { nom: `z${indice(2)}`, z: t[0], visible: e >= 5 },
    { nom: `z${indice(3)}`, z: t[1], visible: e >= 5 },
  ];
  const couleurs = [COUL16.r1, COUL16.r2, COUL16.r3];
  const res: Array<RacinePlan & { noms: string[] }> = [];
  noms.forEach((n, i) => {
    if (!n.visible) return;
    const g = res.find((x) => modC(sub(x.z, n.z)) <= 1e-8 * Math.max(1, modC(n.z)));
    if (g) {
      g.noms.push(n.nom);
      g.multiplicite = (g.multiplicite ?? 1) + 1;
      g.nom = g.noms.join(" = ");
      g.etiquette = etiquetteCoord(g.nom, g.z);
    } else res.push({ id: `r${i}`, nom: n.nom, noms: [n.nom], z: n.z, couleur: couleurs[i], etiquette: etiquetteCoord(n.nom, n.z), multiplicite: 1 });
  });
  return res.map((g) => ({ id: g.id, nom: g.nom, z: g.z, couleur: g.couleur, etiquette: g.etiquette, multiplicite: g.multiplicite }));
}

// --- Vue : calculs des temps terminés et plan ------------------------------------------------------------------------

function CarteTemps({ k, titre, children, propriete, verification }: { k: number; titre: string; children: ReactNode; propriete: string; verification?: { ok: boolean; texte: string } }) {
  return (
    <section aria-label={`Temps ${k} : ${titre}`} className="flex min-w-0 flex-col gap-2 rounded-xl border border-fh-sable bg-white p-3">
      <h4 className="m-0 flex items-center gap-2 text-sm font-bold text-fh-bleu">
        <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fh-bleu-vif text-xs text-white">{k}</span>
        Temps {k} · {titre}
      </h4>
      {children}
      <p className="m-0 text-xs text-fh-ardoise"><span className="font-bold text-violet-800">Propriété utilisée : </span>{propriete}</p>
      {verification && (
        <p className={`m-0 rounded-md px-2 py-1 text-xs font-semibold ${verification.ok ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
          <span aria-hidden="true">{verification.ok ? "✓ " : "✗ "}</span>
          <span className="font-bold">Vérification : </span>{verification.texte}
        </p>
      )}
    </section>
  );
}

const TX = ({ e }: { e: string }) => <Tex expr={e} bloc />;

function Vue({ p, etape }: PropsVue<P>) {
  const poly = useMemo(() => polyDeCoefs(p.coefs), [p.coefs]);
  const a = useMemo(() => cxDe(p.alpha), [p.alpha]);
  const r = useMemo(() => parcoursTroisiemeDegre(poly, a), [poly, a]);
  const e = niveau(p, etape, r.ok);
  if (!r.ok && r.raison !== "pas-racine") return <Alerte>{r.erreur}</Alerte>;
  const al = texComplexe(a);
  const equation = `P(z)=${texPolynome(poly)}=0`;

  if (!r.ok) {
    const t = r.table!;
    return (
      <div className="flex min-w-0 flex-col gap-3">
        {e >= 1 && (
          <CarteTemps k={1} titre="Racine connue" propriete="Si α est racine de P, alors z − α divise P (P(z) = (z − α)Q(z))." >
            <TX e={equation} />
            <TX e={`\\text{Racine proposée : }\\alpha=${al}`} />
          </CarteTemps>
        )}
        {e >= 2 && (
          <CarteTemps k={2} titre="Vérification" propriete="α est une racine de P exactement quand P(α) = 0 (reste de la division par z − α)." verification={e >= 3 ? { ok: false, texte: `P(α) = ${ecrireFr(t.reste)} ≠ 0 : α n'est pas une racine.` } : undefined}>
            <TX e={texSubstitutionPolynome(poly, a)} />
            {e >= 3 && <TX e={`P(${al})=${texComplexe(t.reste)}\\neq0`} />}
            {e >= 4 && <TX e={`P(z)=\\left(${texDiviseur(a)}\\right)\\left(${texPolynome(t.quotient)}\\right)+\\left(${texComplexe(t.reste)}\\right)`} />}
          </CarteTemps>
        )}
        {e >= 5 && (
          <Zone titre="Le parcours s'arrête ici" ton="explication">
            <p className="m-0 text-sm text-fh-ardoise">Le nombre proposé n&apos;annule pas <Tex expr="P" /> : <Tex expr={texDiviseur(a)} /> ne divise pas <Tex expr="P(z)" />, donc la factorisation et les temps suivants n&apos;ont pas de sens. Il faut une autre racine : change <Tex expr="\alpha" /> (essaie des entiers simples dont le module est petit) et recommence au temps 1.</p>
          </Zone>
        )}
        <PlanEquations
          titre="Plan complexe"
          etiquette="Plan complexe : le nombre proposé"
          racines={e >= 1 ? [{ id: "alpha", nom: "α", z: a, couleur: e >= 3 ? COUL16.erreur : COUL16.donnee, etiquette: etiquetteCoord(e >= 3 ? "α ✗" : "α", a) }] : []}
          legende={<p className="m-0 text-xs text-fh-ardoise">Le point α est marqué ✗ (rouge) : il n&apos;annule pas P.</p>}
        />
      </div>
    );
  }

  const t = r.racinesTrinome;
  const plan = groupes(r, e);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {e >= 1 && (
        <CarteTemps k={1} titre="Racine connue" propriete="Si α est racine de P, alors z − α divise P : P(z) = (z − α)Q(z), avec Q du second degré.">
          <TX e={equation} />
          <TX e={`\\text{Racine proposée : }\\alpha=${al}`} />
        </CarteTemps>
      )}
      {e >= 2 && (
        <CarteTemps k={2} titre="Vérification" propriete="α est racine de P exactement quand P(α) = 0." verification={{ ok: true, texte: "P(α) = 0, donc α est bien une racine." }}>
          <TX e={texSubstitutionPolynome(poly, a)} />
          <TX e={`P(${al})=0`} />
        </CarteTemps>
      )}
      {e >= 3 && (
        <CarteTemps k={3} titre="Factorisation" propriete="Deux polynômes égaux ont les mêmes coefficients : on identifie P(z) = (z − α)(Az² + Bz + C), soit A = a, B = b + αA, C = c + αB et −αC = d." verification={{ ok: true, texte: `−αC = ${texComplexe(r.controleIdentification)} est bien égal à d = ${texComplexe(poly[3])}.` }}>
          <TX e={`\\begin{aligned}A&=${texComplexe(poly[0])},\\quad B=${texComplexe(poly[1])}+${parC(a)}\\times${parC(r.quotient[0])}=${texComplexe(r.quotient[1])},\\\\C&=${texComplexe(poly[2])}+${parC(a)}\\times${parC(r.quotient[1])}=${texComplexe(r.quotient[2])}\\end{aligned}`} />
          <TX e={`P(z)=\\left(${texDiviseur(a)}\\right)\\left(${texPolynome(r.quotient)}\\right)`} />
        </CarteTemps>
      )}
      {e >= 4 && (
        <CarteTemps k={4} titre="Second degré" propriete="Pour Az² + Bz + C = 0 : Δ = B² − 4AC, puis δ avec δ² = Δ, et z = (−B ± δ)/(2A) ; si Δ = 0, la racine est double.">
          <TX e={`\\Delta=B^2-4AC=${parC(r.quotient[1])}^2-4\\times${parC(r.quotient[0])}\\times${parC(r.quotient[2])}=${texComplexe(r.delta)}`} />
          {r.deltaNul ? (
            <TX e="\Delta=0\ \Rightarrow\ \text{une racine double : }z=\dfrac{-B}{2A}" />
          ) : (
            <TX e={`\\delta^2=\\Delta\\ \\text{ avec }\\ \\delta=${texRacine(r.racineDelta)}`} />
          )}
          {e >= 5 && <TX e={r.deltaNul ? `z=\\dfrac{-B}{2A}=${texRacine(t[0])}` : `z=\\dfrac{-B\\pm\\delta}{2A}\\ :\\quad ${texRacine(t[0])}\\ \\text{ et }\\ ${texRacine(t[1])}`} />}
        </CarteTemps>
      )}
      {e >= 6 && (
        <CarteTemps
          k={5}
          titre="Solutions complètes"
          propriete="Les solutions de P(z) = 0 sont α et les solutions du trinôme, comptées avec leur multiplicité : trois au total."
          verification={e >= 7 ? { ok: r.developpeOk && r.verifications.every((v) => v.bilan.estRacine), texte: "chaque solution annule P et le produit redéveloppé redonne P." } : undefined}
        >
          <TX e={`S=\\left\\{${r.racines.map((z) => texRacine(z)).join(";\\ ")}\\right\\}`} />
          <p className="m-0 text-sm text-fh-ardoise">
            {r.racines.map((z, i) => `${r.multiplicites[i] === 1 ? "simple" : r.multiplicites[i] === 2 ? "double" : "triple"}`).join(", ")} : {LIBELLE_TYPE[r.classement.type]}.
          </p>
          {e >= 7 && (
            <>
              <TX e={r.verifications.map((v) => `P\\left(${texComplexe(v.z)}\\right)=0`).join(",\\quad ")} />
              <TX e={`a\\prod(z-z_k)=${texPolynome(r.developpe)}=P(z)`} />
            </>
          )}
        </CarteTemps>
      )}
      <PlanEquations
        titre="Les trois racines dans le plan"
        etiquette="Plan complexe : racines z1, z2 et z3 de l'équation"
        racines={plan}
        legende={<p className="m-0 text-xs text-fh-ardoise">Orange : <Tex expr="z_1" /> (racine connue), violet : <Tex expr="z_2" />, turquoise : <Tex expr="z_3" /> ; un anneau et « ×2 » ou « ×3 » signalent une racine multiple.</p>}
      />
    </div>
  );
}

// --- Commandes : l'élève fait chaque temps ---------------------------------------------------------------------------

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const poly = useMemo(() => polyDeCoefs(p.coefs), [p.coefs]);
  const a = cxDe(p.alpha);
  const r = useMemo(() => parcoursTroisiemeDegre(poly, a), [poly, a]);
  const k = p.fait + 1;
  const s = (i: number) => p.saisie[i] ?? "";
  const mettre = (i: number, v: string) => setP({ ...p, saisie: [0, 1, 2].map((j) => (j === i ? v : s(j))) });
  const modif = (extra: Partial<P>) => setP({ ...p, fait: 0, sous: 0, arret: false, saisie: ["", "", ""], retour: null, ...extra });
  const dire = (ok: boolean, texte: string, extra: Partial<P> = {}) => setP({ ...p, retour: { ok, texte }, ...extra });
  const suite = (texte: string, extra: Partial<P> = {}) => dire(true, texte, { saisie: ["", "", ""], ...extra });

  const valeurP = r.ok ? r.bilan.valeur : !r.ok && r.table ? r.table.reste : null;
  const lire = (i: number): Cx | null => {
    const l = lireComplexe(s(i));
    return l.ok ? l.valeur : null;
  };

  const valider = () => {
    if (k === 1) return suite("Racine proposée enregistrée. Il faut maintenant la vérifier : on ne factorise jamais avec une racine non contrôlée.", { fait: 1 });
    if (k === 2) {
      const l = lireComplexe(s(0));
      if (!l.ok || valeurP === null) return dire(false, l.ok ? "Calcul impossible." : l.erreur);
      if (!proche(l.valeur, valeurP)) return dire(false, "Ce n'est pas la valeur de P(α). Remplace z par α dans chaque terme (attention aux signes et aux puissances), puis additionne.");
      if (r.ok) return suite("Tu trouves P(α) = 0 : α est bien une racine. On peut factoriser.", { fait: 2 });
      return dire(false, `Tu trouves P(α) = ${ecrireFr(valeurP)}, qui n'est pas nul : α n'est pas une racine de P. Le parcours s'arrête ici : change α (essaie un autre entier simple) puis recommence.`, { arret: true });
    }
    if (!r.ok) return;
    if (k === 3) {
      const A = lire(0);
      const B = lire(1);
      const C = lire(2);
      if (!A || !B || !C) return dire(false, "Écris les trois coefficients A, B et C (par exemple 1, -2, 3+i).");
      const q = r.quotient;
      if (!proche(A, q[0])) return dire(false, "A est le coefficient dominant de P : A = a.");
      if (!proche(B, q[1])) return dire(false, proche(B, sub(poly[1], mul(a, q[0]))) ? "Erreur de signe : B = b + αA (et non b − αA)." : "B = b + αA : ajoute au coefficient de z² de P le produit de α par A.");
      if (!proche(C, q[2])) return dire(false, proche(C, sub(poly[2], mul(a, q[1]))) ? "Erreur de signe : C = c + αB (et non c − αB)." : "C = c + αB : ajoute au coefficient de z de P le produit de α par B.");
      return suite("Factorisation trouvée. Contrôle : −αC doit valoir d, et c'est le cas.", { fait: 3, sous: 0 });
    }
    if (k === 4 && p.sous === 0) {
      const d = lire(0);
      if (!d) return dire(false, "Écris la valeur de Δ (un nombre, éventuellement complexe).");
      if (!proche(d, r.delta)) return dire(false, "Ce n'est pas Δ. Δ = B² − 4AC avec les valeurs de A, B, C trouvées au temps 3.");
      return suite(r.deltaNul ? "Δ = 0 : le trinôme a une racine double." : "Δ est correct. On cherche δ tel que δ² = Δ, puis les solutions.", { sous: 1 });
    }
    if (k === 4) {
      const attendues = r.deltaNul ? [r.racinesTrinome[0]] : r.racinesTrinome;
      const v: Verdict = verifEnsemble(attendues, "Utilise z = (−B ± δ)/(2A) avec δ² = Δ (une seule solution, double, si Δ = 0).", "")(s(0));
      return v.ok ? suite(r.deltaNul ? "La racine double du trinôme est trouvée." : "Les deux solutions du trinôme sont trouvées.", { fait: 4 }) : dire(false, v.message);
    }
    if (k === 5) {
      const v: Verdict = verifEnsemble(r.racines, "Réunis α et les solutions du trinôme (une racine double peut être écrite une seule fois).", "")(s(0));
      return v.ok ? suite("Les trois solutions (avec multiplicité) sont réunies et vérifiées.", { fait: 5 }) : dire(false, v.message);
    }
  };
  const reveler = () => {
    if (k === 2 && !r.ok && valeurP !== null) return dire(false, `Le calcul donne P(α) = ${ecrireFr(valeurP)} ≠ 0 : α n'est pas une racine, le parcours s'arrête.`, { arret: true });
    if (k === 4 && p.sous === 0) return suite("Δ affiché dans le calcul.", { sous: 1 });
    suite("Calcul affiché.", { fait: k });
  };

  const champs = (
    <>
      <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4">
        {p.coefs.map((c, i) => (
          <ChampC key={i} etiquette={`Coefficient de z^${3 - i}`} valeur={cxDe(c)} onChange={(z) => modif({ coefs: p.coefs.map((u, j) => (j === i ? coefDe(z) : u)) })} />
        ))}
      </div>
      <div className="max-w-xs"><ChampC etiquette="Racine proposée α" valeur={a} onChange={(z) => modif({ alpha: coefDe(z) })} /></div>
    </>
  );
  if (!r.ok && r.raison !== "pas-racine") return <div className="flex flex-col gap-3">{champs}<Alerte>{r.erreur}</Alerte></div>;

  let tache: ReactNode;
  if (p.arret) {
    tache = (
      <div className="flex flex-col gap-2">
        <Alerte>Le parcours est arrêté : <span lang="fr">α</span> n&apos;est pas une racine. Modifie α dans le champ ci-dessus.</Alerte>
        <div><Bouton onClick={() => modif({})}>Recommencer au temps 1</Bouton></div>
      </div>
    );
  } else if (p.fait >= 5) {
    tache = <p className="m-0 text-sm font-semibold text-emerald-900"><span aria-hidden="true">✓ </span>Parcours terminé : tu as résolu l&apos;équation en cinq temps. Change les données pour un autre essai.</p>;
  } else {
    const consignes: Record<number, string> = {
      1: "Vérifie que le nombre α (champ ci-dessus) est bien celui qu'on te propose, puis valide-le comme racine candidate.",
      2: "Calcule P(α) en remplaçant z par α, et écris le résultat.",
      3: "Écris le quotient Q(z) = Az² + Bz + C tel que P(z) = (z − α)Q(z) : A = a, B = b + αA, C = c + αB.",
      4: p.sous === 0 ? "Calcule le discriminant Δ = B² − 4AC du quotient." : "Donne les solutions du trinôme Az² + Bz + C = 0, séparées par « ; » (une seule si Δ = 0).",
      5: "Donne toutes les solutions de P(z) = 0, séparées par « ; » (n'oublie pas α).",
    };
    tache = (
      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-violet-200 bg-violet-50 p-3">
        <p className="m-0 text-sm font-bold text-violet-900">Temps {k} · {TITRES[k - 1]}</p>
        <p className="m-0 text-sm text-fh-ardoise">{consignes[k]}</p>
        {k === 2 && <ChampTexte etiquette="Ta valeur de P(α)" valeur={s(0)} onChange={(v) => mettre(0, v)} placeholder="ex. -4" onEntree={valider} />}
        {k === 3 && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {["A", "B", "C"].map((n, i) => <ChampTexte key={n} etiquette={n} valeur={s(i)} onChange={(v) => mettre(i, v)} placeholder="ex. 2-i" onEntree={valider} />)}
          </div>
        )}
        {k === 4 && p.sous === 0 && <ChampTexte etiquette="Ta valeur de Δ" valeur={s(0)} onChange={(v) => mettre(0, v)} placeholder="ex. -16" onEntree={valider} />}
        {(k === 4 && p.sous === 1) || k === 5 ? <ChampTexte etiquette="Tes solutions (sépare par ;)" valeur={s(0)} onChange={(v) => mettre(0, v)} placeholder="ex. 1+i ; 1-i" onEntree={valider} /> : null}
        <div className="flex flex-wrap gap-2">
          <Bouton variante="plein" onClick={valider}>{k === 1 ? "Valider ce temps" : "Vérifier"}</Bouton>
          {k >= 2 && <Bouton onClick={reveler}>Je n&apos;y arrive pas : voir le calcul</Bouton>}
        </div>
      </div>
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {champs}
      <ol aria-label="Les cinq temps" className="m-0 flex list-none flex-wrap gap-1.5 p-0">
        {TITRES.map((t, i) => (
          <li key={t} aria-current={!p.arret && i === p.fait ? "step" : undefined} className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${i < p.fait ? "border-emerald-400 bg-emerald-50 text-emerald-900" : i === p.fait && !p.arret ? "border-fh-bleu-vif bg-sky-100 text-fh-bleu" : "border-fh-sable bg-white text-fh-ardoise/70"}`}>
            {i < p.fait ? "✓ " : ""}{i + 1}. {t}
          </li>
        ))}
      </ol>
      {tache}
      {p.retour && <Retour ok={p.retour.ok}>{p.retour.texte}</Retour>}
    </div>
  );
}

// --- Lecture -------------------------------------------------------------------------------------------------------

function Lecture({ p }: { p: P }) {
  const poly = useMemo(() => polyDeCoefs(p.coefs), [p.coefs]);
  const a = cxDe(p.alpha);
  const r = useMemo(() => parcoursTroisiemeDegre(poly, a), [poly, a]);
  const e = niveau(p, null, r.ok);
  const lignes: Array<[string, string | null]> = [
    ["Équation", `${texPolynome(poly)}=0`],
    ["Racine proposée", `\\alpha=${texComplexe(a)}`],
  ];
  if (r.ok) {
    lignes.push(["P(α)", e >= 2 ? "0" : null], ["Quotient Q", e >= 3 ? texPolynome(r.quotient) : null], ["Discriminant Δ de Q", e >= 4 ? texComplexe(r.delta) : null]);
    lignes.push(["Solutions", p.fait >= 5 ? r.racines.map((z, i) => `${texRacine(z)}${r.multiplicites[i] > 1 ? `\\ (\\times${r.multiplicites[i]})` : ""}`).join(";\\ ") : null]);
  } else if (r.raison === "pas-racine" && r.table) lignes.push(["P(α)", e >= 3 ? texComplexe(r.table.reste) : null]);
  return (
    <section aria-label="Valeurs lues" className="grid min-w-0 gap-2 sm:grid-cols-2">
      {lignes.map(([t, tex]) => (
        <div key={t} className="flex min-w-0 flex-col gap-0.5 rounded-lg border border-fh-sable bg-white px-3 py-2">
          <span className="text-[0.7rem] font-bold text-fh-ardoise/60">{t}</span>
          <span className="min-w-0 max-w-full overflow-x-auto text-sm font-semibold text-fh-bleu">{tex === null ? <span className="text-fh-ardoise/50">pas encore calculé</span> : <Tex expr={tex} />}</span>
        </div>
      ))}
      {r.ok && p.fait >= 5 && (
        <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border border-fh-sable bg-white px-3 py-2 sm:col-span-2">
          <span className="text-[0.7rem] font-bold text-fh-ardoise/60">Nature des solutions</span>
          <span className="text-sm font-semibold text-fh-bleu">{LIBELLE_TYPE[r.classement.type]}</span>
        </div>
      )}
    </section>
  );
}

// --- Étapes du mode Découvrir ---------------------------------------------------------------------------------------

function etapes(p: P): Etape[] {
  const poly = polyDeCoefs(p.coefs);
  const a = cxDe(p.alpha);
  const r = parcoursTroisiemeDegre(poly, a);
  const al = texComplexe(a);
  const eq = `P(z)=${texPolynome(poly)}`;
  if (!r.ok) {
    const t = r.table;
    const reste = t ? texComplexe(t.reste) : "?";
    return [
      { que: "On part de l'équation $P(z)=0$ et d'une racine candidate $\\alpha$.", pourquoi: "Avec une racine, on pourra factoriser $P$ par $z-\\alpha$ et se ramener au second degré. Mais une racine candidate doit toujours être contrôlée.", obtient: `Équation $${eq}=0$ et candidat $\\alpha=${al}$.`, tex: [eq, `\\alpha=${al}`] },
      { que: "On calcule $P(\\alpha)$ en remplaçant $z$ par $\\alpha$.", pourquoi: "$\\alpha$ est racine exactement quand $P(\\alpha)=0$.", obtient: "Le calcul substitué, terme à terme.", tex: [texSubstitutionPolynome(poly, a)] },
      { que: "On compare le résultat à $0$.", pourquoi: "Un seul terme mal calculé suffirait à fausser la conclusion : on s'appuie sur le calcul exact.", obtient: `$P(${al})=${reste}\\neq0$ : ce n'est pas une racine.`, tex: [`P(${al})=${reste}\\neq0`] },
      { que: "On confirme par la division de $P$ par $z-\\alpha$.", pourquoi: "Le reste de la division est $P(\\alpha)$ : un reste non nul signifie que $z-\\alpha$ ne divise pas $P$.", obtient: `$P(z)=(z-\\alpha)Q(z)+\\left(${reste}\\right)$ : aucune factorisation.`, tex: t ? [`P(z)=\\left(${texDiviseur(a)}\\right)\\left(${texPolynome(t.quotient)}\\right)+\\left(${reste}\\right)`] : [] },
      { que: "On arrête le parcours.", pourquoi: "Factoriser avec une fausse racine donnerait un résultat faux : sans racine vérifiée, il n'y a pas de suite.", obtient: "Il faut proposer une autre racine, puis recommencer au temps 1.", tex: [] },
    ];
  }
  const t = r.racinesTrinome;
  return [
    { que: "Temps 1 : on écrit l'équation et la racine connue $\\alpha$.", pourquoi: "Connaître une racine permet de factoriser $P$ : $P(z)=(z-\\alpha)Q(z)$.", obtient: `Équation $${eq}=0$ et racine $\\alpha=${al}$.`, tex: [eq, `\\alpha=${al}`] },
    { que: "Temps 2 : on vérifie que $P(\\alpha)=0$.", pourquoi: "On ne factorise jamais avec une racine non contrôlée.", obtient: `$P(${al})=0$ : $\\alpha$ est bien une racine.`, tex: [texSubstitutionPolynome(poly, a), `P(${al})=0`] },
    { que: "Temps 3 : on factorise par identification $P(z)=(z-\\alpha)(Az^2+Bz+C)$.", pourquoi: "Deux polynômes égaux ont les mêmes coefficients : $A=a$, $B=b+\\alpha A$, $C=c+\\alpha B$, et $-\\alpha C=d$ sert de contrôle.", obtient: `$Q(z)=${texPolynome(r.quotient)}$.`, tex: [`A=${texComplexe(r.quotient[0])},\\ B=${texComplexe(r.quotient[1])},\\ C=${texComplexe(r.quotient[2])}`, `P(z)=\\left(${texDiviseur(a)}\\right)\\left(${texPolynome(r.quotient)}\\right)`] },
    { que: "Temps 4 : on calcule le discriminant du quotient $Q$.", pourquoi: "$Q$ est du second degré : on le résout comme au premier objectif, avec $\\Delta=B^2-4AC$.", obtient: `$\\Delta=${texComplexe(r.delta)}$${r.deltaNul ? " : racine double." : "."}`, tex: [`\\Delta=B^2-4AC=${texComplexe(r.delta)}`] },
    { que: "Temps 4 (suite) : on calcule $\\delta$ avec $\\delta^2=\\Delta$, puis les solutions de $Q(z)=0$.", pourquoi: "Dans $\\mathbb C$, $\\Delta$ a toujours une racine carrée $\\delta$ ; les solutions sont $\\dfrac{-B\\pm\\delta}{2A}$.", obtient: r.deltaNul ? `Une racine double : $${texRacine(t[0])}$.` : `Les solutions $${texRacine(t[0])}$ et $${texRacine(t[1])}$.`, tex: [r.deltaNul ? `z=\\dfrac{-B}{2A}=${texRacine(t[0])}` : `\\delta=${texRacine(r.racineDelta)},\\quad z=\\dfrac{-B\\pm\\delta}{2A}`] },
    { que: "Temps 5 : on réunit $\\alpha$ et les solutions du trinôme, avec leurs multiplicités.", pourquoi: "Il faut trois solutions comptées avec multiplicité : une pour $\\alpha$, deux pour le trinôme. Oublier $\\alpha$ est l'erreur la plus fréquente.", obtient: `${LIBELLE_TYPE[r.classement.type]} : $S=\\{${r.racines.map((z) => texRacine(z)).join(";\\ ")}\\}$.`, tex: [`S=\\left\\{${r.racines.map((z) => texRacine(z)).join(";\\ ")}\\right\\}`] },
    { que: "On vérifie : chaque solution annule $P$ et le produit redéveloppé redonne $P$.", pourquoi: "Le contrôle détecte une faute de calcul ; les trois points $z_1$, $z_2$, $z_3$ sont placés dans le plan.", obtient: `$P(z_k)=0$ pour chaque racine, et $a(z-z_1)(z-z_2)(z-z_3)=P(z)$.`, tex: [`a\\prod(z-z_k)=${texPolynome(r.developpe)}`] },
  ];
}

// --- Défis ---------------------------------------------------------------------------------------------------------------

const defis: DefiGen[] = [
  // 1. Vérifier une racine : calculer P(α)
  (g) => {
    const rng = generateur(g * 61 + 2);
    const rs = [entierEntre(rng, -3, 3), entierEntre(rng, -3, 3), entierEntre(rng, -3, 3)];
    const base = polynomeDepuisRacines(rs.map((x) => cx(x)));
    const k = choisir(rng, [-6, -4, -3, 2, 3, 5, 7]);
    const p = [base[0], base[1], base[2], cx(base[3].re + k)];
    const al = choisir(rng, [rs[0], rs[1], rs[2]]);
    return {
      niveau: 1,
      enonce: `Soit $P(z)=${texPolynome(p)}$. On te propose $\\alpha=${al}$ comme racine. Calcule $P(${al})$ ; ce nombre dit si $\\alpha$ est une racine.`,
      saisie: { type: "texte", placeholder: "un nombre" },
      verifier: verifReel(k, "Remplace $z$ par $\\alpha$ dans chaque terme, avec les bons signes, puis additionne."),
      indices: ["Calcule les puissances de $\\alpha$ une à une.", "$P(\\alpha)=0$ si et seulement si $\\alpha$ est une racine."],
      correction: `Le polynôme $P$ vaut $(z-${al < 0 ? `(${al})` : al})\\times(\\dots)$ augmenté de $${k}$, donc $P(${al})=${k}$. Ce nombre n'est pas nul : $${al}$ n'est pas une racine de $P$.`,
      solution: String(k),
      fausse: String(k + 1),
    };
  },
  // 2. Factorisation : quotient avec a ≠ 1
  (g) => {
    const rng = generateur(g * 67 + 4);
    const al = cx(choisir(rng, [-2, -1, 1, 2, 3]));
    const A = choisir(rng, [2, 3]);
    const q: Poly = [cx(A), cx(entierEntre(rng, -4, 4)), cx(entierEntre(rng, -4, 4) || 1)];
    const p = nettoyerPoly([cx(q[0].re), cx(q[1].re - al.re * q[0].re), cx(q[2].re - al.re * q[1].re), cx(-al.re * q[2].re)]);
    return {
      niveau: 2,
      enonce: `Le nombre $${al.re}$ est une racine de $P(z)=${texPolynome(p)}$. Écris $P(z)=(${texDiviseur(al)})(Az^2+Bz+C)$ et donne $A$, $B$, $C$, séparés par « ; ».`,
      saisie: { type: "texte", placeholder: "ex. 2 ; -1 ; 3" },
      verifier: verifQuotient(p, al, "La factorisation est correcte."),
      indices: ["$A$ est le coefficient dominant de $P$ (ici différent de 1).", "$B=b+\\alpha A$ puis $C=c+\\alpha B$."],
      correction: `$A=${A}$, $B=${p[1].re}+(${al.re})\\times${A}=${q[1].re}$, $C=${p[2].re}+(${al.re})\\times(${q[1].re})=${q[2].re}$. Contrôle : $-\\alpha C=${-al.re * q[2].re}=d$.`,
      solution: ecrireListe(q),
      fausse: ecrireListe([cx(1), q[1], q[2]]),
    };
  },
  // 3. Déterminer le discriminant du quotient
  (g) => {
    const rng = generateur(g * 71 + 6);
    const r1 = choisir(rng, [-3, -2, -1, 1, 2, 3]);
    const B = entierEntre(rng, -4, 4);
    const C = entierEntre(rng, 2, 6);
    const q: Poly = [cx(1), cx(B), cx(C)];
    const p = nettoyerPoly([cx(1), cx(B - r1), cx(C - r1 * B), cx(-r1 * C)]);
    const delta = B * B - 4 * C;
    return {
      niveau: 3,
      enonce: `Le nombre $${r1}$ est une racine de $P(z)=${texPolynome(p)}$. Factorise $P(z)=(${texDiviseur(cx(r1))})(z^2+Bz+C)$, puis calcule le discriminant $\\Delta$ du trinôme $z^2+Bz+C$.`,
      saisie: { type: "texte", placeholder: "un nombre réel" },
      verifier: verifReel(delta, "Trouve d'abord $B$ et $C$ (identification), puis $\\Delta=B^2-4C$."),
      indices: ["Identifie : $B=b+\\alpha$ puis $C=c+\\alpha B$ (le coefficient dominant vaut 1).", "$\\Delta=B^2-4AC$ avec $A=1$."],
      correction: `$Q(z)=${texPolynome(q)}$, donc $\\Delta=${B<0?`(${B})`:B}^2-4\\times${C<0?`(${C})`:C}=${delta}$.`,
      solution: String(delta),
      fausse: String(delta + 4),
    };
  },
  // 4. Résolution complète : une réelle et deux conjuguées
  (g) => {
    const rng = generateur(g * 73 + 8);
    const r = entierEntre(rng, -3, 3);
    const u = entierEntre(rng, -2, 2);
    const v = entierEntre(rng, 1, 3);
    const rs = [cx(r), cx(u, v), cx(u, -v)];
    const p = nettoyerPoly(polynomeDepuisRacines(rs));
    return {
      niveau: 4,
      enonce: `Résous dans $\\mathbb C$ l'équation $${texPolynome(p)}=0$, sachant que $${r}$ est une solution. Donne les trois solutions séparées par « ; » (par exemple 2 ; 1+i ; 1-i).`,
      saisie: { type: "texte", placeholder: "ex. 2 ; 1+i ; 1-i" },
      verifier: verifEnsemble(rs, "Vérifie $\\alpha$, factorise, résous le trinôme avec son discriminant, puis réunis les trois solutions.", "Les trois solutions sont trouvées."),
      indices: ["Factorise par $z-\\alpha$ (identification ou division).", "Le trinôme a un discriminant négatif : $\\delta=i\\sqrt{-\\Delta}$.", "Réunis $\\alpha$ et les deux solutions du trinôme."],
      correction: `$P(z)=(${texDiviseur(cx(r))})(${texPolynome(polynomeDepuisRacines([rs[1], rs[2]]))})$. Le trinôme a pour solutions $${texComplexe(rs[1])}$ et $${texComplexe(rs[2])}$. Donc $S=\\{${r};\\ ${texComplexe(rs[1])};\\ ${texComplexe(rs[2])}\\}$.`,
      solution: ecrireListe(rs),
      fausse: ecrireListe([rs[1], rs[2]]),
    };
  },
  // 5. Résolution complète : racine double, ou coefficients complexes
  (g) => {
    const rng = generateur(g * 79 + 10);
    if (rng() < 0.5) {
      const s = choisir(rng, [-3, -2, -1, 1, 2, 3]);
      const d = choisir(rng, [-3, -2, -1, 1, 2, 3].filter((x) => x !== s));
      const p = nettoyerPoly(polynomeDepuisRacines([cx(d), cx(d), cx(s)]));
      return {
        niveau: 5,
        enonce: `Résous dans $\\mathbb C$ l'équation $${texPolynome(p)}=0$, sachant que $${s}$ est une solution. Sépare les solutions distinctes par « ; » (une racine double s'écrit une fois, ou deux fois).`,
        saisie: { type: "texte", placeholder: "ex. 1 ; -2" },
        verifier: verifEnsemble([cx(d), cx(s)], "Après factorisation, regarde le discriminant du trinôme : s'il est nul, la racine est double.", "Solutions et multiplicité trouvées."),
        indices: ["Factorise par $z-\\alpha$ puis calcule $\\Delta$ pour le trinôme.", "Si $\\Delta=0$, le trinôme a une racine double : c'est une solution de multiplicité 2 de $P$."],
        correction: `$P(z)=(${texDiviseur(cx(s))})(${texPolynome(polynomeDepuisRacines([cx(d), cx(d)]))})$ et le trinôme a $\\Delta=0$ : la racine $${d}$ est double. Donc $S=\\{${s};\\ ${d}\\}$, avec $${d}$ de multiplicité 2.`,
        solution: ecrireListe([cx(d), cx(s)]),
        fausse: String(d),
      };
    }
    const a = cx(entierEntre(rng, -2, 2), choisir(rng, [1, 2]));
    const b = cx(entierEntre(rng, -2, 2), 0);
    let c = cx(entierEntre(rng, -2, 2), choisir(rng, [-1, 1]));
    if (c.re === a.re && c.im === a.im) c = cx(c.re + 1, c.im);
    const rs = [a, b, c];
    const p = nettoyerPoly(polynomeDepuisRacines(rs));
    return {
      niveau: 5,
      enonce: `Les coefficients de $P(z)=${texPolynome(p)}$ sont complexes. Sachant que $${texComplexe(a)}$ est une solution, résous $P(z)=0$ dans $\\mathbb C$ (solutions séparées par « ; »).`,
      saisie: { type: "texte", placeholder: "ex. 1+i ; 2 ; -i" },
      verifier: verifEnsemble(rs, "Factorise avec la racine donnée ; avec des coefficients non réels, les solutions ne sont pas forcément conjuguées.", "Les trois solutions sont trouvées."),
      indices: ["La méthode est la même : identification des coefficients complexes, puis trinôme.", "Le discriminant du trinôme est complexe : cherche $\\delta$ avec $\\delta^2=\\Delta$ (méthode algébrique)."],
      correction: `$P(z)=(${texDiviseur(a)})(${texPolynome(polynomeDepuisRacines([b, c]))})$ ; ce trinôme a pour solutions $${texComplexe(b)}$ et $${texComplexe(c)}$. Donc $S=\\{${rs.map((z) => texComplexe(z)).join(";\\ ")}\\}$.`,
      solution: ecrireListe(rs),
      fausse: ecrireListe([a, b]),
    };
  },
];

// --- Spécification ----------------------------------------------------------------------------------------------------

const SPEC: ExperienceSpec<P> = {
  id: "resolution-troisieme",
  objectif: "Résous une équation du troisième degré dont tu connais une racine, en cinq temps : racine connue, vérification, factorisation, second degré, solutions complètes. Pas de formule magique : une racine vérifiée, puis du second degré.",
  defaut: EX_CONJ,
  exemples: [
    { libelle: "Trois racines réelles", p: EX_REELLES },
    { libelle: "Une réelle + deux conjuguées", p: EX_CONJ },
    { libelle: "Trois non réelles (coef. complexes)", p: EX_NON_REELLES },
    { libelle: "Racine double + simple", p: EX_DOUBLE },
    { libelle: "Racine triple", p: EX_TRIPLE },
    { libelle: "Racine proposée fausse", p: EX_FAUX },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "Une équation du troisième degré $P(z)=0$ se résout dans $\\mathbb C$ quand on connaît une racine $\\alpha$ : on la vérifie, on factorise $P(z)=(z-\\alpha)Q(z)$, on résout le trinôme $Q$, puis on réunit les trois solutions comptées avec leur multiplicité.",
    situation: "On te donne $P(z)=z^3-5z^2+11z-15$ et la racine $\\alpha=3$. Le second degré qui reste a un discriminant négatif.",
    observer: [
      "Les cinq temps s'enchaînent toujours dans le même ordre ; chacun s'appuie sur le précédent.",
      "Si $P(\\alpha)\\neq0$, le parcours s'arrête : une fausse racine ne permet aucune factorisation.",
      "Trois solutions au total, comptées avec multiplicité : une pour $\\alpha$ et deux pour le trinôme.",
      "Avec des coefficients réels, les solutions non réelles vont par paires conjuguées ; avec des coefficients complexes, ce n'est plus vrai.",
    ],
    conclusion: "Racine connue, vérifiée, puis $P(z)=(z-\\alpha)Q(z)$ et résolution de $Q(z)=0$ avec le discriminant. Les solutions sont $\\alpha$ et celles de $Q$ ; une racine peut être double ou triple. Aucune formule générale n'est nécessaire.",
  },
  guidees: [
    {
      titre: "Un parcours complet",
      objectif: "Résoudre $z^3-5z^2+11z-15=0$ sachant que $3$ est solution.",
      consigne: "Les données sont réglées. Parcours les cinq temps en répondant à chaque question ; utilise « voir le calcul » si tu es bloqué.",
      preset: EX_CONJ,
      manipulation: "Au temps 3, écris $A$, $B$, $C$. Au temps 4, calcule $\\Delta$ puis les solutions du trinôme. Au temps 5, réunis tout et observe le plan.",
      observation: "Où se placent les deux solutions non réelles par rapport à l'axe réel ?",
      question: { enonce: "Quelles sont les trois solutions de l'équation (séparées par « ; ») ?", saisie: { type: "texte", placeholder: "ex. 1 ; 2+i ; 2-i" }, verifier: verifEnsemble([cx(3), cx(1, 2), cx(1, -2)], "Réunis $\\alpha=3$ et les solutions de $z^2-2z+5=0$.", "Solutions : $3$, $1+2i$ et $1-2i$."), solution: "3 ; 1+2i ; 1-2i", fausse: "3 ; 1+2i" },
      explication: "$P(z)=(z-3)(z^2-2z+5)$ ; $\\Delta=-16$, $\\delta=4i$, donc $z=\\dfrac{2\\pm4i}{2}=1\\pm2i$. Les solutions non réelles sont symétriques par rapport à l'axe réel.",
      propriete: "P(z)=(z-\\alpha)\\,Q(z)\\ \\Rightarrow\\ S=\\{\\alpha\\}\\cup\\{z\\,;\\,Q(z)=0\\}",
    },
    {
      titre: "Une fausse racine",
      objectif: "Constater que le parcours s'arrête quand la racine proposée n'en est pas une.",
      consigne: "On propose $\\alpha=3$ pour $z^3-5z^2+2z+8=0$. Va jusqu'au temps 2.",
      preset: EX_FAUX,
      manipulation: "Au temps 2, calcule $P(3)$ et écris-le. Regarde ce que fait l'expérience quand le résultat n'est pas nul.",
      observation: "Peut-on continuer vers la factorisation ? Pourquoi ?",
      question: { enonce: "Que vaut $P(3)$ pour $P(z)=z^3-5z^2+2z+8$ ?", saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(-4, "Calcule $27-45+6+8$."), solution: "-4", fausse: "0" },
      explication: "$P(3)=27-45+6+8=-4\\neq0$ : $3$ n'est pas une racine, donc $z-3$ ne divise pas $P$ et le parcours s'arrête. (Les vraies racines sont $-1$, $2$ et $4$.)",
      propriete: "P(\\alpha)\\neq0\\ \\Rightarrow\\ z-\\alpha\\ \\text{ne divise pas}\\ P",
    },
    {
      titre: "Une racine double",
      objectif: "Repérer une multiplicité au moment de réunir les solutions.",
      consigne: "$P(z)=z^3-3z+2$ avec $\\alpha=1$. Va jusqu'au temps 5.",
      preset: EX_DOUBLE,
      manipulation: "Au temps 4, regarde les solutions du trinôme obtenu. L'une d'elles est égale à $\\alpha$ : que cela change-t-il pour le temps 5 ?",
      observation: "Combien de points distincts y a-t-il dans le plan ? Que signale « ×2 » ?",
      question: { enonce: "Combien de fois la solution $1$ est-elle comptée (multiplicité) ?", saisie: { type: "texte", placeholder: "un entier" }, verifier: (s) => (s.trim() === "2" ? bravo("$1$ est solution double.") : rate("Regarde le quotient $z^2+z-2=(z-1)(z+2)$ : $1$ est déjà racine de $P$ et du trinôme.")), solution: "2", fausse: "1" },
      explication: "$P(z)=(z-1)(z^2+z-2)=(z-1)^2(z+2)$ : $1$ compte deux fois, $-2$ une fois, soit trois solutions au total.",
      propriete: "P(z)=(z-1)^2(z+2)",
    },
  ],
  defis,
};

export default function E14(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
