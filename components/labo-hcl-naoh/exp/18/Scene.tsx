"use client";

import { Avertissement, Btn, ChampNombre, ResultatsTable, Riche } from "@/components/labo-solutions-chimie/commun";
import { TEMPERATURES, sci, texSci } from "@/lib/hclNaoh/moteur";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import {
  C_AJOUT_MAX, C_AJOUT_MIN, DECADES, DEFAUT18, DPH_CHOIX, ETALONNAGES, GAMME_FINE, GAMME_LARGE, MAX_GAMME,
  analyser18, f2, fs, mesurer18, mesurerSuivante, nettoyer18, pct, reinitialiserMesures, tex2, type E18,
} from "./donnees";
import { Graphique } from "./Graphique";

export { DEFAUT18 };
export type { E18 };

const U = "$\\mathrm{mol\\cdot L^{-1}}$";
const GAMMES: Array<{ nom: string; valeurs: number[] }> = [
  { nom: "5 décades (10⁻⁵ à 10⁻¹)", valeurs: DECADES },
  { nom: "7 solutions (10⁻⁵ à 10⁻¹)", valeurs: GAMME_FINE },
  { nom: "6 solutions (10⁻⁶ à 10⁻¹)", valeurs: GAMME_LARGE },
  { nom: "Très diluées (10⁻⁸ à 10⁻⁴)", valeurs: [1e-8, 1e-7, 1e-6, 1e-5, 1e-4] },
];

/** Graphe de la synthèse (choix de la vue dans les commandes). */
export function Scene18({ e }: { e: E18 }) {
  const a = analyser18(e);
  return <Graphique a={a} vue={a.e.vue} />;
}

export function Controles18({ e, set, interactif }: { e: E18; set: (p: Partial<E18>) => void; interactif: boolean }) {
  const a = analyser18(e);
  const p = a.e;
  const nb = a.lignes.length;
  const nbOk = a.lignes.filter((l) => l.compatible).length;
  const ajouter = () => {
    const l = lireNombre(e.Csaisie, { min: C_AJOUT_MIN, max: C_AJOUT_MAX, strictementPositif: true, nom: "La concentration" });
    if (!l.ok || p.gamme.length >= MAX_GAMME) return;
    set(reinitialiserMesures({ gamme: nettoyer18({ ...p, gamme: [...p.gamme, l.valeur] }).gamme, Csaisie: "" }));
  };
  const b = a.bornes;
  const reg = a.regression;
  const t = (x: number) => `$${texSci(x)}$`;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Solution et température" className="flex flex-wrap items-center gap-2">
        {(["HCl", "NaOH"] as const).map((s) => (
          <Btn key={s} pressed={p.s === s} plein={p.s === s} disabled={!interactif} onClick={() => set(reinitialiserMesures({ s }))}>{s === "HCl" ? "Acide chlorhydrique" : "Soude (NaOH)"}</Btn>
        ))}
        {TEMPERATURES.map((T) => (
          <Btn key={T} pressed={p.T === T} plein={p.T === T} disabled={!interactif} onClick={() => set(reinitialiserMesures({ T }))} label={`Température ${T} °C`}>{T} °C</Btn>
        ))}
      </div>

      <div role="group" aria-label="Gamme de solutions" className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3">
        <span className="text-sm font-bold text-[#102A66]">1. Gamme de solutions ({p.gamme.length})</span>
        <div className="flex flex-wrap gap-2">
          {GAMMES.map((g) => (
            <Btn key={g.nom} pressed={p.gamme.join() === g.valeurs.join()} plein={p.gamme.join() === g.valeurs.join()} disabled={!interactif} onClick={() => set(reinitialiserMesures({ gamme: [...g.valeurs] }))}>{g.nom}</Btn>
          ))}
        </div>
        <p className="m-0 text-sm text-fh-ardoise">Concentrations (mol·L⁻¹) : {p.gamme.map((C) => sci(C)).join(" ; ")}</p>
        <ChampNombre etiquette="Ajouter une solution (concentration)" valeur={e.Csaisie} onChange={(v) => set({ Csaisie: v })} onEntree={ajouter} unite="mol·L⁻¹" invite="Ex. 3,2e-4" min={C_AJOUT_MIN} max={C_AJOUT_MAX} strictementPositif disabled={!interactif} />
        <div className="flex flex-wrap gap-2">
          <Btn disabled={!interactif || p.gamme.length >= MAX_GAMME || !lireNombre(e.Csaisie, { min: C_AJOUT_MIN, max: C_AJOUT_MAX, strictementPositif: true }).ok} onClick={ajouter}>Ajouter à la gamme</Btn>
          <Btn disabled={!interactif || p.gamme.length <= 2} onClick={() => set(reinitialiserMesures({ gamme: p.gamme.slice(0, -1) }))}>Retirer la plus concentrée</Btn>
        </div>
        {p.gamme.length >= MAX_GAMME && <p className="m-0 text-sm text-fh-ardoise">La gamme est limitée à {MAX_GAMME} solutions.</p>}
      </div>

      <div role="group" aria-label="Appareil virtuel" className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3">
        <span className="text-sm font-bold text-[#102A66]">2. Mesures simulées</span>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Scénario d'étalonnage">
          {ETALONNAGES.map((x) => (
            <Btn key={x.id} pressed={p.etal === x.id} plein={p.etal === x.id} disabled={!interactif} onClick={() => set(reinitialiserMesures({ etal: x.id }))}>{x.libelle}</Btn>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn pressed={p.bruit} plein={p.bruit} disabled={!interactif} onClick={() => set(reinitialiserMesures({ bruit: !p.bruit }))}>Mesure imprécise (bruit élevé)</Btn>
          {DPH_CHOIX.map((d) => (
            <Btn key={d} pressed={p.dpH === d} plein={p.dpH === d} disabled={!interactif} onClick={() => set({ dpH: d })} label={`Incertitude ${f2(d)}`}>± {f2(d)}</Btn>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn plein disabled={!interactif || a.nonMesurees === 0} onClick={() => set(mesurerSuivante(p))}>Mesurer la solution suivante</Btn>
          <Btn disabled={!interactif || a.nonMesurees === 0} onClick={() => set(mesurer18(p))}>Mesurer toute la gamme</Btn>
          <Btn disabled={!interactif || nb === 0} onClick={() => set({ mesures: [] })}>Effacer les mesures</Btn>
        </div>
        <p className="m-0 text-sm text-fh-ardoise">Les lectures sont simulées (modèle de référence, étalonnage et bruit tirés de façon reproductible) : ce ne sont pas des données expérimentales réelles.</p>
      </div>

      <div role="group" aria-label="Représentation" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Graphe :</span>
        <Btn pressed={p.vue === "logC"} plein={p.vue === "logC"} disabled={!interactif} onClick={() => set({ vue: "logC" })}>pH en fonction de log C</Btn>
        <Btn pressed={p.vue === "C"} plein={p.vue === "C"} disabled={!interactif} onClick={() => set({ vue: "C" })}>pH en fonction de C</Btn>
      </div>

      <section aria-label="Tableau des mesures" className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-3">
        <h4 className="m-0 mb-1 text-sm font-bold text-[#102A66]">Tableau des mesures simulées</h4>
        {nb === 0 ? (
          <p className="m-0 text-sm text-fh-ardoise/80">Aucune mesure : {a.nonMesurees} solution{a.nonMesurees > 1 ? "s" : ""} à mesurer.</p>
        ) : (
          <ol role="log" aria-live="polite" className="!m-0 flex list-none flex-col gap-2 !p-0">
            {a.lignes.map((l) => (
              <li key={l.rang} className="!mb-0 min-w-0 rounded-lg border border-[#e5edff] p-2 text-sm text-fh-ardoise">
                <p className="m-0 font-bold text-[#102A66]">Solution {l.rang + 1} : C = {sci(l.C)} mol·L⁻¹ (log C = {fs(l.logC, 2).replace("+", "")})</p>
                <p className="m-0">pH théorique {f2(l.theorique)} · pH lu <strong>{f2(l.lu)}</strong> · écart {fs(l.ecart)} · {l.compatible ? "compatible" : "non compatible"} avec ± {f2(p.dpH)}</p>
                <p className="m-0">Concentration retrouvée {sci(l.retrouvee)} mol·L⁻¹ (écart {pct(l.relRetrouvee)}){l.horsDomaine ? " · hors du domaine du programme" : ""}</p>
                <Btn pressed={a.selValide === l.rang} plein={a.selValide === l.rang} disabled={!interactif} onClick={() => set({ sel: l.rang })} label={`Étudier l'incertitude de la solution ${l.rang + 1}`}>Étudier l&apos;incertitude</Btn>
              </li>
            ))}
          </ol>
        )}
      </section>

      {nb > 0 && (
        <ResultatsTable
          titre="Comparaison avec la théorie"
          lignes={[
            { grandeur: "Mesures compatibles avec le modèle", valeur: `${nbOk} sur ${nb}` },
            { grandeur: "Pente de pH = f(log C), mesurée", valeur: reg ? `$${tex2(reg.pente)}$` : "au moins 2 points du domaine" },
            { grandeur: "Pente théorique", valeur: `$${a.penteTheorique > 0 ? "+" : "-"}1$` },
            { grandeur: "Ordonnée à l'origine, mesurée", valeur: reg ? `$${tex2(reg.ordonnee)}$` : "—" },
            { grandeur: "Ordonnée théorique ($\\mathrm{p}K_e$ ou 0)", valeur: `$${tex2(a.ordonneeTheorique)}$` },
            { grandeur: "Coefficient $R^2$", valeur: reg ? `$${reg.r2.toFixed(4).replace(".", "{,}")}$` : "—" },
          ]}
        />
      )}

      {b && (
        <ResultatsTable
          titre={`Incertitude ± ${f2(p.dpH)} sur le pH de la solution ${a.selValide + 1}`}
          lignes={[
            { grandeur: "Concentration retrouvée", valeur: t(b.nominale), unite: U },
            { grandeur: "Borne basse exacte", valeur: `${t(b.min)} (${pct(b.relMin)})`, unite: U },
            { grandeur: "Borne haute exacte", valeur: `${t(b.max)} (${pct(b.relMax)})`, unite: U },
            { grandeur: "Estimation $2{,}3\\,\\Delta\\mathrm{pH}$", valeur: `${pct(b.approx).replace("+", "±")}` },
          ]}
        />
      )}
      {b && <p role="note" className="m-0 text-sm text-fh-ardoise"><Riche texte={"Les bornes exactes sont asymétriques ($10^{-\\Delta\\mathrm{pH}}-1$ et $10^{\\Delta\\mathrm{pH}}-1$) ; $2{,}3\\,\\Delta\\mathrm{pH}$ n'est qu'une estimation symétrique, valable pour un petit $\\Delta\\mathrm{pH}$ (environ 23 % pour 0,1)."} /></p>}
      {a.alertes.map((m, i) => <Avertissement key={i} texte={m} />)}
    </div>
  );
}
