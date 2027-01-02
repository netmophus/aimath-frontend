"use client";

/** Aides des expériences 13 à 18 : tirages, réglages fins, loupe de lecture, construction des tangentes, demi-équivalence. */
import { useMemo } from "react";

import { courbe } from "@/lib/reactionAcideBase/moteur";
import { SYSTEMES, construire, dosage, droite, etat, fr, pH, pente, sciT, volumeEquivalent, type Configuration, type Construction, type Dosage } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, DefiRabGen } from "@/lib/reactionAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, CurseurNombre, Graphe, Grille, ResultatsTable, type GrapheProps } from "../commun";

/** Options mélangées : `bonne` suit la bonne réponse. */
export function melanger(r: () => number, bonne: string, autres: string[]) {
  const options = [bonne, ...autres];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { options, bonne: options.indexOf(bonne) };
}
/** Mémoïsation bornée : les calculs du moteur (résolutions répétées du pH) sont purs. */
export function memo<A extends unknown[], R>(f: (...a: A) => R): (...a: A) => R {
  const cache = new Map<string, R>();
  return (...a: A) => {
    const cle = JSON.stringify(a);
    let r = cache.get(cle);
    if (r === undefined) {
      if (cache.size > 500) cache.clear();
      r = f(...a);
      cache.set(cle, r);
    }
    return r;
  };
}
const construireMemo = memo(construire);
export const arrondi = (x: number, pas: number) => Number((Math.round(x / pas) * pas).toFixed(6));

/** Curseur doublé de deux boutons ± (clavier et tactile). */
export function Reglage({ etiquette, valeur, min, max, pas, unite, decimales = 1, onChange, disabled }: {
  etiquette: string; valeur: number; min: number; max: number; pas: number; unite?: string; decimales?: number; onChange: (v: number) => void; disabled?: boolean;
}) {
  const borne = (v: number) => Math.min(max, Math.max(min, arrondi(v, pas)));
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <CurseurNombre etiquette={etiquette} valeur={valeur} min={min} max={max} pas={pas} unite={unite} decimales={decimales} format={(v) => fr(v, decimales)} onChange={(v) => onChange(borne(v))} disabled={disabled} />
      {!disabled && (
        <div className="flex gap-2">
          <Btn onClick={() => onChange(borne(valeur - pas))} label={`${etiquette} : diminuer`}>− {fr(pas, decimales)}</Btn>
          <Btn onClick={() => onChange(borne(valeur + pas))} label={`${etiquette} : augmenter`}>+ {fr(pas, decimales)}</Btn>
        </div>
      )}
    </div>
  );
}

/** Loupe sur un axe gradué : le repère est au centre, l'élève lit lui-même la graduation. */
export function Regle({ titre, valeur }: { titre: string; valeur: number }) {
  const X = (x: number) => 160 + (x - valeur) * 140;
  const ticks = Array.from({ length: 25 }, (_, k) => (Math.floor(valeur * 10) - 12 + k) / 10).filter((g) => X(g) >= 8 && X(g) <= 312 && g >= 0);
  return (
    <figure className="!m-0 min-w-0">
      <figcaption className="text-sm font-semibold text-[#102A66]">{titre}</figcaption>
      <svg viewBox="0 0 320 60" role="img" aria-label={`${titre} : lis la graduation sous le repère`} className="h-auto w-full max-w-[420px] rounded-lg border border-[#c9d8f5] bg-white" data-regle>
        <line x1="8" x2="312" y1="30" y2="30" stroke="#102A66" />
        {ticks.map((g) => {
          const majeur = Math.round(g * 10) % 5 === 0;
          return (
            <g key={g}>
              <line x1={X(g)} x2={X(g)} y1={majeur ? 18 : 24} y2="30" stroke="#102A66" />
              {majeur && <text x={X(g)} y="46" textAnchor="middle" fontSize="12" fill="#102A66">{fr(g, 1)}</text>}
            </g>
          );
        })}
        <path d="M160 16 l-5 -12 h10 Z" fill="#B45309" />
        <line x1="160" x2="160" y1="14" y2="34" stroke="#B45309" strokeWidth="1.5" />
      </svg>
    </figure>
  );
}

// ---------------------------------------------------------------- Méthode des tangentes

export interface EtatTg {
  niveau: "assiste" | "autonome";
  v1: number;
  m1: number;
  v2: number;
  m2: number;
  f: number;
  /** La droite médiane est tracée. */
  mediane: boolean;
  /** Nombre de contrôles dévoilés (0 : aucun). */
  controle: number;
}
export const TG0: EtatTg = { niveau: "assiste", v1: 2, m1: 0, v2: 4, m2: 0, f: 0.2, mediane: false, controle: 0 };

/** Construction réellement tracée : en mode assisté, pentes des tangentes réelles et médiane à mi-distance. */
export const effective = (d: Dosage, e: EtatTg): Construction =>
  e.niveau === "assiste" ? { v1: e.v1, v2: e.v2, m1: pente(d, e.v1), m2: pente(d, e.v2), f: 0.5 } : { v1: e.v1, v2: e.v2, m1: e.m1, m2: e.m2, f: e.f };
export const resultat = (d: Dosage, e: EtatTg) => construireMemo(d, effective(d, e));
export const valideTg = (d: Dosage, e: EtatTg) => e.mediane && resultat(d, e).valide;

/** Construction soignée, calculée : coude avant, puis point de même pente après le saut. */
export const bonneConstruction = (d: Dosage, niveau: EtatTg["niveau"] = "autonome"): EtatTg => ({ ...calculConstruction(d), niveau });
const calculConstruction = memo((d: Dosage): EtatTg => {
  const VE = volumeEquivalent(d);
  const s = d.config === "faible-fort" ? -1 : 1;
  const cible = 14 / VE;
  let v1 = arrondi(VE, 0.1) - 0.1;
  while (s * pente(d, v1) > cible && v1 > 0.1) v1 = arrondi(v1 - 0.1, 0.1);
  const m1 = arrondi(pente(d, v1), 0.05);
  let v2 = arrondi(VE + 0.1, 0.1);
  let ecart = Infinity;
  for (let v = v2; v <= VE * 1.3; v = arrondi(v + 0.1, 0.1)) {
    const x = Math.abs(pente(d, v) - pente(d, v1));
    if (x < ecart) [ecart, v2] = [x, v];
  }
  return { niveau: "autonome", v1, m1, v2, m2: arrondi(pente(d, v2), 0.05), f: 0.5, mediane: true, controle: 0 };
});

/** Graphe, réglages et contrôles de la méthode des tangentes. `comparer` : montrer ensuite la valeur théorique. */
export function Tangentes({ d, e, set, interactif, mode, comparer = true, points = [] }: {
  d: Dosage; e: EtatTg; set: (p: Partial<EtatTg>) => void; interactif: boolean; mode: AtelierProps<unknown>["mode"]; comparer?: boolean; points?: { v: number; pH: number }[];
}) {
  const VE = volumeEquivalent(d);
  const vMax = Math.ceil((1.8 * VE) / 5) * 5;
  const pts = useMemo(() => courbe(d, vMax), [d, vMax]);
  const c = effective(d, e);
  const r = construireMemo(d, c);
  const l1 = droite(d, c.v1, c.m1);
  const l2 = droite(d, c.v2, c.m2);
  const lo = Math.max(0, Math.min(c.v1, c.v2) - 0.2 * VE);
  const hi = Math.min(vMax, Math.max(c.v1, c.v2) + 0.2 * VE);
  const seg = (f: (v: number) => number, couleur: string, tirets?: string) => ({ a: { v: lo, pH: f(lo) }, b: { v: hi, pH: f(hi) }, couleur, tirets });
  const droites: NonNullable<GrapheProps["droites"]> = [seg(l1, "#B45309"), seg(l2, "#7C3AED", "7 3")];
  const reperes: NonNullable<GrapheProps["points"]> = [
    { v: c.v1, pH: pH(d, c.v1), couleur: "#B45309", nom: "C1" },
    { v: c.v2, pH: pH(d, c.v2), couleur: "#7C3AED", nom: "C2" },
  ];
  // Segments joignant les deux tangentes, et leurs milieux.
  for (const v of [c.v1, c.v2]) {
    droites.push({ a: { v, pH: l1(v) }, b: { v, pH: l2(v) }, couleur: "#64748B", tirets: "2 2" });
    const milieu = (l1(v) + l2(v)) / 2;
    if (milieu >= 0 && milieu <= 14) reperes.push({ v, pH: milieu, couleur: "#64748B", vide: true });
  }
  const inter = e.mediane ? r.intersection : null;
  if (e.mediane) droites.push(seg((v) => l1(v) + c.f * (l2(v) - l1(v)), "#0F766E", "10 3"));
  if (inter) {
    reperes.push({ v: inter.v, pH: inter.pH, couleur: "#BE123C", nom: "E" });
    droites.push({ a: { v: inter.v, pH: 0 }, b: { v: inter.v, pH: inter.pH }, couleur: "#BE123C", tirets: "3 3" }, { a: { v: 0, pH: inter.pH }, b: { v: inter.v, pH: inter.pH }, couleur: "#BE123C", tirets: "3 3" });
  }
  const auto = e.niveau === "autonome";
  const change = (p: Partial<EtatTg>) => set({ ...p, controle: 0 });
  const signe = d.config === "faible-fort" ? -1 : 1;
  const reglagePente = (nom: string, m: number, cle: "m1" | "m2") => (
    <Reglage etiquette={nom} valeur={m} min={signe > 0 ? 0 : -3} max={signe > 0 ? 3 : 0} pas={0.05} decimales={2} unite="pH/mL" onChange={(x) => change({ [cle]: x })} disabled={!interactif} />
  );
  return (
    <Grille>
      <Carte titre="Ta construction sur la courbe">
        <Graphe vMax={vMax} description="Courbe pH en fonction du volume versé, avec les droites que tu as tracées." courbes={[{ pts }]} droites={droites} points={[...points.map((p) => ({ ...p, couleur: "#102A66" })), ...reperes]} />
        <p className="m-0">Trait plein : tangente 1 (C1). Tirets courts : tangente 2 (C2). Pointillés gris : segments entre les deux tangentes, avec leurs milieux (ronds vides).{e.mediane ? " Longs tirets : droite médiane. E : intersection avec la courbe." : ""}</p>
        {inter && mode !== "comprendre" && (
          <>
            <Regle titre="Loupe sur l'axe des volumes (mL), au pied de la projection de E" valeur={inter.v} />
            <Regle titre="Loupe sur l'axe des pH, au niveau de la projection de E" valeur={inter.pH} />
          </>
        )}
        {e.mediane && !inter && <p className="m-0 font-semibold text-amber-800">La droite médiane ne coupe pas la courbe entre les deux contacts.</p>}
      </Carte>
      <Carte titre="Réglages">
        {mode !== "defis" && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Niveau">
            {(["assiste", "autonome"] as const).map((n) => (
              <Btn key={n} pressed={e.niveau === n} plein={e.niveau === n} disabled={!interactif} onClick={() => change({ niveau: n })}>{n === "assiste" ? "Niveau assisté" : "Niveau autonome"}</Btn>
            ))}
          </div>
        )}
        <Reglage etiquette="1er point de contact v1" valeur={e.v1} min={0} max={vMax} pas={0.1} unite="mL" onChange={(v1) => change({ v1 })} disabled={!interactif} />
        {auto ? reglagePente("Pente de la tangente 1", e.m1, "m1") : <p className="m-0">Pente de la tangente 1 (calculée) : {fr(c.m1)} pH/mL</p>}
        <Reglage etiquette="2e point de contact v2" valeur={e.v2} min={0} max={vMax} pas={0.1} unite="mL" onChange={(v2) => change({ v2 })} disabled={!interactif} />
        {auto ? reglagePente("Pente de la tangente 2", e.m2, "m2") : <p className="m-0">Pente de la tangente 2 (calculée) : {fr(c.m2)} pH/mL</p>}
        <Btn pressed={e.mediane} disabled={!interactif} onClick={() => change({ mediane: !e.mediane })}>{e.mediane ? "Effacer la droite médiane" : "Tracer la droite médiane"}</Btn>
        {auto && e.mediane && <Reglage etiquette="Position de la médiane (0 : sur la tangente 1 ; 1 : sur la tangente 2)" valeur={e.f} min={0} max={1} pas={0.05} decimales={2} onChange={(f) => change({ f })} disabled={!interactif} />}
        {interactif && mode !== "defis" && (
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <Btn plein onClick={() => set({ controle: 1 })} disabled={!e.mediane || e.controle > 0}>Contrôler ma construction</Btn>
              {e.controle > 0 && e.controle < r.controles.length && <Btn onClick={() => set({ controle: e.controle + 1 })}>Contrôle suivant</Btn>}
            </div>
            <ol className="!m-0 flex !list-none flex-col gap-1 !p-0" aria-live="polite">
              {r.controles.slice(0, e.controle).map((x) => (
                <li key={x.id} className={`!mb-0 rounded-lg border px-2 py-1 ${x.ok ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-amber-300 bg-amber-50 text-amber-900"}`}>
                  <strong>{x.ok ? "Réussi : " : "À revoir : "}</strong>{x.message}
                </li>
              ))}
            </ol>
            {comparer && e.controle >= r.controles.length && (
              <p className="m-0 font-semibold text-[#102A66]">
                Comparaison avec la théorie : Ve = C·V / C&apos; = {fr(VE)} mL. {r.intersection ? `Ta droite coupe la courbe à ${fr(r.intersection.v)} mL, soit un écart de ${fr(r.ecartVe ?? 0)} mL.` : "Ta droite ne donne pas d'intersection."} {r.valide ? "Construction validée." : "Corrige les points « À revoir » : ils faussent la lecture."}
              </p>
            )}
          </div>
        )}
      </Carte>
    </Grille>
  );
}

// ---------------------------------------------------------------- Demi-équivalence (expériences 16 et 17)

export interface EtatDemi {
  c: number;
  v0: number;
  ct: number;
  /** Position du point sur la courbe (mL). */
  v: number;
  pKa: number;
  /** Espèce fictive (défis) : pKa non donné. */
  inconnu: boolean;
  compare: boolean;
}
export const dosageDemi = (config: Configuration, e: EtatDemi) => dosage(config, e.c, e.v0, e.ct, e.pKa);

export function AtelierDemi({ config, e, set, interactif, mode }: AtelierProps<EtatDemi> & { config: "faible-forte" | "faible-fort" }) {
  const acide = config === "faible-forte";
  const d = dosageDemi(config, e);
  const VE = volumeEquivalent(d);
  const vMax = Math.ceil((1.8 * VE) / 5) * 5;
  const pts = useMemo(() => courbe(dosage(config, e.c, e.v0, e.ct, e.pKa), vMax), [config, e.c, e.v0, e.ct, e.pKa, vMax]);
  const autre = useMemo(() => (e.compare ? courbe(dosage("faible-forte", e.c, e.v0, e.ct), vMax) : null), [e.compare, e.c, e.v0, e.ct, vMax]);
  const s = etat(d, e.v);
  const libre = mode === "explorer" || mode === "comprendre";
  const AH = e.inconnu ? (acide ? "AH" : "BH⁺") : acide ? "CH₃COOH" : "NH₄⁺";
  const A = e.inconnu ? (acide ? "A⁻" : "B") : acide ? "CH₃COO⁻" : "NH₃";
  const donneur = acide ? s.bilan.resteTitre : s.bilan.produit;
  const accepteur = acide ? s.bilan.produit : s.bilan.resteTitre;
  const choisirC = (x: number) => set({ c: x / 1000, ct: x / 1000 });
  return (
    <Grille>
      <Carte titre={acide ? "Dosage d'un acide faible par la soude" : "Dosage d'une base faible par l'acide chlorhydrique"}>
        <Graphe vMax={vMax} description="Courbe pH en fonction du volume versé, avec le point que tu places."
          courbes={[{ pts }, ...(autre ? [{ pts: autre, tirets: "6 4", couleur: "#64748B", nom: "CH₃COOH" }] : [])]}
          points={[{ v: e.v, pH: s.pH, couleur: "#BE123C", nom: "M" }]}
          verticales={libre ? [{ v: VE / 2, nom: "Ve/2" }, { v: VE, nom: "Ve" }] : [{ v: e.v, couleur: "#BE123C" }]}
          horizontales={libre ? [{ pH: e.pKa, nom: "pKa" }] : []} />
        <p className="m-0 text-center font-bold text-[#102A66]" aria-live="polite">Point M : V = {fr(e.v, 1)} mL ; pH = {fr(s.pH)}</p>
        <Reglage etiquette="Place le point M (volume versé)" valeur={e.v} min={0} max={vMax} pas={0.1} unite="mL" onChange={(v) => set({ v })} disabled={!interactif} />
        {mode === "explorer" && (
          <>
            <CurseurNombre etiquette="Concentration des deux solutions" valeur={arrondi(e.c * 1000, 1)} min={1} max={50} pas={1} unite="mmol/L" onChange={choisirC} />
            <Reglage etiquette="Volume initial de solution titrée" valeur={e.v0} min={5} max={25} pas={1} decimales={0} unite="mL" onChange={(v0) => set({ v0 })} />
            {!acide && <Btn pressed={e.compare} onClick={() => set({ compare: !e.compare })}>{e.compare ? "Masquer la courbe de l'acide éthanoïque" : "Comparer avec l'acide éthanoïque"}</Btn>}
          </>
        )}
      </Carte>
      {mode !== "defis" && (
        <Carte titre="Les deux formes du couple au point M">
          <ResultatsTable titre="Quantités (bilan, réaction totale)" lignes={[
            { grandeur: "espèce dosée au départ", valeur: sciT(s.nTitre), unite: "mol" },
            { grandeur: "titrant apporté", valeur: sciT(s.nTitrant), unite: "mol" },
            { grandeur: AH, valeur: sciT(Math.max(0, donneur)), unite: "mol" },
            { grandeur: A, valeur: sciT(Math.max(0, accepteur)), unite: "mol" },
          ]} />
          <ResultatsTable titre="Concentrations à l'équilibre (volume total)" lignes={[
            { grandeur: `[${AH}]`, valeur: sciT(acide ? s.AH : s.BH), unite: "mol/L" },
            { grandeur: `[${A}]`, valeur: sciT(acide ? s.A : s.B), unite: "mol/L" },
            { grandeur: "volume total", valeur: fr(s.vTotal, 1), unite: "mL" },
          ]} />
          <p className="m-0">Une espèce « consommée » dans le bilan garde une très petite concentration à l&apos;équilibre.</p>
          {libre && (
            <p className="m-0 font-semibold text-[#102A66]">
              pKa({AH}/{A}) = {fr(e.pKa)}. À Ve/2, pH = {fr(pH(d, VE / 2), 3)}, soit pH − pKa = {fr(pH(d, VE / 2) - e.pKa, 3)}. L&apos;égalité pH = pKa est une très bonne approximation, moins bonne si la solution est diluée.
            </p>
          )}
        </Carte>
      )}
    </Grille>
  );
}

/** Les six défis communs aux expériences 16 et 17. */
export function defisDemi(num: 16 | 17, config: "faible-forte" | "faible-fort"): DefiRabGen<EtatDemi>[] {
  const acide = config === "faible-forte";
  const espece = acide ? "acide éthanoïque" : "ammoniac";
  const titrant = acide ? "soude" : "acide chlorhydrique";
  const pKa0 = SYSTEMES[config].pKa as number;
  const AH = acide ? "CH_3COOH" : "NH_4^{+}";
  const A = acide ? "CH_3COO^{-}" : "NH_3";
  const tirage = (r: () => number) => {
    const c = surGrille(r, 0.012, 0.03, 0.002);
    const v0 = choisir(r, [10, 15, 25]);
    const ct = choisir(r, [0.015, 0.02, 0.025]);
    const e: Partial<EtatDemi> = { c, v0, ct, v: 0, pKa: pKa0, inconnu: false, compare: false };
    const donnees = [`${espece} : $V = ${v0}$ mL à ${sciT(c)} mol/L`, `${titrant} : ${sciT(ct)} mol/L`];
    return { e, c, v0, ct, VE: (c * v0) / ct, donnees };
  };
  const fictif = (r: () => number) => {
    const pKa = acide ? surGrille(r, 3.5, 5.3, 0.1) : surGrille(r, 8.7, 10.5, 0.1);
    const c = surGrille(r, 0.012, 0.03, 0.002);
    const v0 = choisir(r, [10, 15, 20]);
    const ct = choisir(r, [0.016, 0.02, 0.025]);
    const e: Partial<EtatDemi> = { c, v0, ct, v: 0, pKa, inconnu: true, compare: false };
    return { e, pKa, VE: (c * v0) / ct, essai: 100 + Math.floor(r() * 900) };
  };
  const id = (k: number) => `d${num}-${k}`;
  return [
    { id: id(1), niveau: "decouverte", tirer: (r) => { const t = tirage(r); return { id: id(1), niveau: "decouverte", titre: "Placer la demi-équivalence", consigne: "Place le point M à la demi-équivalence.", donnees: t.donnees, saisie: "etat", etat: { depart: t.e, cible: (e) => Math.abs(e.v - t.VE / 2) <= 0.2 && e.c === t.c && e.v0 === t.v0, solution: { v: arrondi(t.VE / 2, 0.1) } }, indices: ["Commence par le volume équivalent.", "La demi-équivalence correspond à la moitié du titrant nécessaire."], correction: `$V_e=\\dfrac{C V}{C'}=${fr(t.VE)}$ mL, donc $V_e/2=${fr(t.VE / 2)}$ mL.` }; } },
    { id: id(2), niveau: "decouverte", tirer: (r) => {
      const t = tirage(r);
      const forme = choisir(r, [
        { q: "Que dire des deux formes du couple ?", bon: `$[\\mathrm{${AH}}]$ et $[\\mathrm{${A}}]$ sont pratiquement égales`, faux: [`$\\mathrm{${acide ? AH : A}}$ a été entièrement consommé`, `$[\\mathrm{${AH}}]$ est environ le double de $[\\mathrm{${A}}]$`, `$\\mathrm{${acide ? A : AH}}$ n'est pas encore apparu`] },
        { q: "Que dire du pH ?", bon: "il est très proche du pKa du couple", faux: ["il vaut forcément 7", "il est égal au pH à l'équivalence", "il vaut la moitié du pH à l'équivalence"] },
        { q: `Que dire de l'${espece} apporté au départ ?`, bon: "environ la moitié a réagi", faux: ["il a entièrement réagi", "il n'a pas encore réagi", "environ un quart a réagi"] },
      ]);
      return { id: id(2), niveau: "decouverte", titre: "Ce qui se passe à Ve/2", consigne: `On a versé la moitié du volume équivalent de ${titrant}. ${forme.q}`, donnees: t.donnees, saisie: "choix", choix: melanger(r, forme.bon, forme.faux), indices: ["Fais le bilan : quelle part de l'espèce dosée a réagi ?", "Compare ce qui reste et ce qui s'est formé."], correction: "La moitié de l'espèce dosée a réagi : les deux formes du couple sont en quantités pratiquement égales, et le pH est très proche du pKa." };
    } },
    { id: id(3), niveau: "application", tirer: (r) => { const t = tirage(r); return { id: id(3), niveau: "application", titre: "Calculer le volume de demi-équivalence", consigne: "Calcule le volume de titrant à la demi-équivalence, en mL.", donnees: t.donnees, saisie: "nombre", nombre: { attendu: t.VE / 2, tolRel: 0.02, unite: "mL" }, indices: ["À l'équivalence, la quantité de titrant apportée égale la quantité initiale dosée.", "Calcule Ve, puis prends-en la moitié."], correction: `$V_e=\\dfrac{C V}{C'}=${fr(t.VE)}$ mL ; $V_{1/2}=${fr(t.VE / 2)}$ mL.` }; } },
    { id: id(4), niveau: "application", tirer: (r) => { const t = fictif(r); return { id: id(4), niveau: "application", titre: "Lire un pKa sur la courbe", consigne: `Voici le dosage d'${acide ? "un acide faible AH inconnu" : "une base faible B inconnue"}. Détermine le pKa du couple ${acide ? "AH / A⁻" : "BH⁺ / B"} avec la courbe.`, donnees: [`Courbe de l'essai n° ${t.essai}`, "Repère le saut, puis utilise le point M pour lire le pH."], saisie: "nombre", nombre: { attendu: t.pKa, tolAbs: 0.15 }, etat: { depart: t.e, cible: () => false }, indices: ["Repère d'abord le volume équivalent au milieu du saut.", "Place M à la moitié de ce volume et lis le pH."], correction: `$V_e\\approx ${fr(t.VE, 1)}$ mL. À $V_e/2$, le pH lu est très proche du pKa : $\\mathrm{p}K_a\\approx ${fr(t.pKa, 1)}$.` }; } },
    { id: id(5), niveau: "raisonnement", tirer: (r) => { const t = fictif(r); return { id: id(5), niveau: "raisonnement", titre: "Sans aucune concentration", consigne: "Les concentrations ne sont pas données. Place M là où les deux formes du couple sont en quantités égales.", donnees: [`Courbe de l'essai n° ${t.essai}`], saisie: "etat", etat: { depart: t.e, cible: (e) => Math.abs(e.v - t.VE / 2) <= 0.3 && e.pKa === t.pKa, solution: { v: arrondi(t.VE / 2, 0.1) } }, indices: ["La courbe elle-même donne le volume équivalent.", "Cherche le milieu du saut, puis partage ce volume."], correction: `Le saut est centré sur $V_e\\approx ${fr(t.VE, 1)}$ mL : les deux formes sont égales vers $V_e/2\\approx ${fr(t.VE / 2, 1)}$ mL.` }; } },
    { id: id(6), niveau: "raisonnement", tirer: (r) => { const t = tirage(r); const conc = etat(dosageDemi(config, { ...(t.e as EtatDemi) }), t.VE / 2); const x = acide ? conc.A : conc.BH; return { id: id(6), niveau: "raisonnement", titre: "Concentration à la demi-équivalence", consigne: `Calcule $[\\mathrm{${acide ? A : AH}}]$ à la demi-équivalence, en mol/L. N'oublie pas la dilution.`, donnees: t.donnees, saisie: "nombre", nombre: { attendu: x, tolRel: 0.03, unite: "mol/L" }, indices: ["Quelle quantité de cette espèce s'est formée à Ve/2 ?", "Divise par le volume total : solution initiale plus volume versé."], correction: `Quantité formée : $C V/2$. Volume total : $V+V_e/2=${fr(t.v0 + t.VE / 2)}$ mL. La concentration vaut ${sciT(x)} mol/L.` }; } },
  ];
}

