"use client";

import { useState } from "react";

import { compositionReference, fr, TEMPERATURES, type Temperature } from "@/lib/hclNaoh/moteur";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Avertissement, Btn, ChampNombre, CurseurNombre, ResultatsTable, Riche } from "../../../labo-solutions-chimie/commun";
import { Graphe, graduations, type SerieGraphe } from "../../commun";
import { normaliserPuissance } from "../08/format";
import { DEFAUT11, LOGC_MAX, LOGC_MIN, SEUIL_ECART, TEXTE_T, bornerLogC, calculer11, phCourbe, puissance, temperatureSure, texConc, tn, txt, type E11 } from "./modele";

export { DEFAUT11 };
export type { E11 };

const COULEUR_T: Record<Temperature, string> = { 0: "#7C3AED", 25: "#2563EB", 60: "#B45309" };
const TRAIT_T: Record<Temperature, SerieGraphe["trait"]> = { 0: "pointille", 25: "plein", 60: "tirets" };
const MARQ_T: Record<Temperature, SerieGraphe["marqueur"]> = { 0: "triangle", 25: "carre", 60: "carre" };
const ENTIERS = graduations(LOGC_MIN, LOGC_MAX, 1);

export function Scene({ e, mode }: { e: E11; set: (p: Partial<E11>) => void; mode?: string }) {
  const T = temperatureSure(e.T);
  const c = calculer11(e);
  const series: SerieGraphe[] = [
    { id: "hcl", nom: "HCl : pH ≈ −log C (dans le modèle du programme, sans T)", couleur: "#DC2626", trait: "plein", marqueur: "rond", points: ENTIERS.map((x) => ({ x, y: phCourbe("HCl", T, x) })) },
  ];
  const listeT: Temperature[] = e.toutesT ? [...TEMPERATURES] : [T];
  for (const t of listeT) {
    series.push({ id: `naoh${t}`, nom: `NaOH à ${TEXTE_T[t]} : pH ≈ ${t === 25 ? "14" : t === 0 ? "15" : "13"} + log C`, couleur: COULEUR_T[t], trait: TRAIT_T[t], marqueur: MARQ_T[t], points: ENTIERS.map((x) => ({ x, y: phCourbe("NaOH", t, x) })) });
  }
  series.push({ id: "neutre", nom: `pH de neutralité à ${TEXTE_T[T]} : ${txt(c.neutre, 1)}`, couleur: "#475569", trait: "tirets", marqueur: "aucun", points: [{ x: LOGC_MIN, y: c.neutre }, { x: LOGC_MAX, y: c.neutre }] });
  if (e.reference) {
    const pts = graduations(LOGC_MIN, LOGC_MAX, 0.25).map((x) => ({ x, y: compositionReference(e.s, 10 ** x, T).pH }));
    series.push({ id: "ref", nom: `Modèle de référence (${e.s})`, couleur: "#0F766E", trait: "pointille", marqueur: "aucun", points: pts });
  }
  const desc = `Graphe du pH en fonction de log C. À ${TEXTE_T[T]}, pKe = ${c.pKe}. Solution choisie : ${e.s}, log C = ${fr(c.logC, 2)}, pH du programme ${fr(c.pHProg, 2)}. pH de neutralité ${fr(c.neutre, 1)}.`;
  // En mode défi, le pH visé se calcule : ni le point ni le graphique ne le donnent.
  if (mode === "defis") {
    return (
      <p className="m-0 rounded-xl bg-[#EFF6FF] p-3 text-sm text-fh-ardoise">{`Défi : ${e.s} à ${TEXTE_T[T]}, log C actuel = ${fr(c.logC, 2)}. Le pH et le graphique sont masqués : calcule log C, puis règle-le.`}</p>
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl bg-[#EFF6FF] p-2">
      <Graphe
        titre="pH en fonction de log C pour HCl et NaOH"
        description={desc}
        xMin={LOGC_MIN} xMax={LOGC_MAX} yMin={0} yMax={16}
        xTicks={ENTIERS} yTicks={graduations(0, 16, 2)}
        formatX={(x) => puissance(x)} formatY={(y) => String(y)}
        xEtiquette="Concentration C (mol·L⁻¹), échelle logarithmique" yEtiquette="pH"
        series={series}
        bandes={[{ x1: -6, x2: -1, etiquette: "domaine du programme", couleur: "#E0F2FE" }]}
        marques={[{ x: c.logC, y: c.pHProg, etiquette: `pH ≈ ${txt(c.pHProg, 2)}`, couleur: "#EA580C" }]}
      />
    </div>
  );
}

export function Controles({ e, set, interactif, mode }: { e: E11; set: (p: Partial<E11>) => void; interactif: boolean; mode?: string }) {
  const masque = mode === "defis";
  const [brut, setBrut] = useState<string | null>(null);
  const c = calculer11(e);
  const lecture = brut === null ? null : lireNombre(brut, { min: 10 ** LOGC_MIN, max: 10 ** LOGC_MAX, strictementPositif: true, nom: "La concentration" });
  const valeurC = Number((10 ** c.logC).toPrecision(3));
  const affiche = brut !== null && (!lecture!.ok || Math.abs(Math.log10(lecture!.valeur) - c.logC) < 1e-6) ? brut : String(valeurC).replace(".", ",");
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Nature de la solution" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Solution étudiée :</span>
        <Btn pressed={e.s === "HCl"} plein={e.s === "HCl"} disabled={!interactif || masque} onClick={() => set({ s: "HCl" })}>HCl</Btn>
        <Btn pressed={e.s === "NaOH"} plein={e.s === "NaOH"} disabled={!interactif || masque} onClick={() => set({ s: "NaOH" })}>NaOH</Btn>
      </div>
      <div role="group" aria-label="Température" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Température :</span>
        {TEMPERATURES.map((t) => (
          <Btn key={t} pressed={c.T === t} plein={c.T === t} disabled={!interactif || masque} onClick={() => set({ T: t })}>{TEXTE_T[t]}</Btn>
        ))}
      </div>
      <CurseurNombre etiquette="log C (exposant de la concentration)" valeur={c.logC} min={-7} max={-1} pas={0.1} decimales={1} disabled={!interactif} onChange={(v) => { setBrut(null); set({ logC: bornerLogC(v) }); }} />
      <ChampNombre
        etiquette="Ou saisis la concentration C"
        valeur={affiche}
        unite="mol·L⁻¹"
        invite="Ex. 2,5e-3"
        min={10 ** LOGC_MIN}
        max={10 ** LOGC_MAX}
        strictementPositif
        disabled={!interactif}
        onChange={(saisi) => {
          const n = normaliserPuissance(saisi);
          setBrut(n);
          if (n !== saisi) {
            const l = lireNombre(n, { min: 10 ** LOGC_MIN, max: 10 ** LOGC_MAX, strictementPositif: true, nom: "La concentration" });
            if (l.ok) set({ logC: bornerLogC(Math.log10(l.valeur)) });
          }
        }}
        onLecture={(l) => { if (l.ok) set({ logC: bornerLogC(Math.log10(l.valeur)) }); }}
      />
      {!masque && <div role="group" aria-label="Options d'affichage" className="flex flex-wrap gap-2">
        <Btn pressed={e.toutesT} disabled={!interactif} onClick={() => set({ toutesT: !e.toutesT })}>Comparer NaOH à 0, 25 et 60 °C</Btn>
        <Btn pressed={e.reference} disabled={!interactif} onClick={() => set({ reference: !e.reference })}>Afficher le modèle de référence</Btn>
      </div>}
      {!masque && <ResultatsTable
        titre="Résultats"
        lignes={[
          { grandeur: "Solution", valeur: `$\\mathrm{${e.s}}$ à $${c.T}\\ ^\\circ\\mathrm{C}$` },
          { grandeur: "$C$", valeur: `$${texConc(c.C)}$`, unite: "$\\mathrm{mol\\cdot L^{-1}}$" },
          { grandeur: "$K_e$ ; $\\mathrm{p}K_e$", valeur: `$10^{-${c.pKe}}$ ; $${c.pKe}$` },
          { grandeur: "$\\mathrm{pH}$ du programme", valeur: txt(c.pHProg, 2) },
          { grandeur: "$\\mathrm{pH}$ de référence", valeur: txt(c.pHRef, 2) },
          { grandeur: "Écart", valeur: `${c.ecart >= 0 ? "+" : "−"}${txt(Math.abs(c.ecart), 3)}` },
          { grandeur: "$\\mathrm{pH_{neutre}}=\\mathrm{p}K_e/2$", valeur: txt(c.neutre, 1) },
          { grandeur: "Caractère", valeur: `${c.nature} ($[\\mathrm{H_3O^+}]${c.nature === "acide" ? ">" : "<"}[\\mathrm{OH^-}]$)` },
        ]}
      />}
      {!masque && <p className="m-0 text-sm text-fh-ardoise">
        <Riche texte={`Le pH du programme est ${c.comparaison === "égal" ? "égal au" : `${c.comparaison} au`} pH de neutralité $\\mathrm{p}K_e/2=${tn(c.neutre, 1)}$ : 7 n'est le pH de neutralité qu'à $25\\ ^\\circ\\mathrm{C}$. Électroneutralité et neutralité acido-basique sont deux notions différentes.`} />
      </p>}
      {!masque && c.avertissement && <Avertissement texte={c.avertissement} />}
      {!masque && c.position === "dans" && !c.fiable && (
        <Avertissement texte={`L'écart avec le modèle de référence dépasse ${tn(SEUIL_ECART, 2)} unité de pH : la relation approchée du programme est moins fiable ici ; le modèle de référence (bilan de charge avec l'autoprotolyse, idéal lui aussi) est plus précis.`} />
      )}
      {!masque && c.fiable && <p role="status" className="m-0 text-sm font-semibold text-emerald-800">Relation du programme fiable ici (écart inférieur à 0,05 unité de pH).</p>}
    </div>
  );
}
