"use client";

import { useRef, type ReactNode } from "react";

import { ETALONNAGES, etalonnage, sci } from "@/lib/hclNaoh/moteur";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Btn, ChampNombre, Riche, ResultatsTable, useAnimation, useReduit } from "@/components/labo-solutions-chimie/commun";
import { MAX_RAPIDES, deduire, mesureRapide, phTheorique, type Rapide } from "./analyse";
import {
  CONSEQUENCES, ECHANTILLONS, ETAPES_TP, FLACONS, FLACONS_IDS, NOMS_CAUSES, T_STABILISATION,
  affichageEcran, appliquer, echantillonDe, etapeSuivante, etapesFaites, type Action, type EtatTP, type RefId, type Severite,
} from "./machine";

export interface E17 {
  tp: EtatTP;
  /** Flacons cochés pour l'étalonnage (deux attendus). */
  refs: RefId[];
  /** Échantillon choisi. */
  ech: string;
  /** Température tapée (texte brut). */
  tempSaisie: string;
  /** Attente automatique en cours. */
  auto: boolean;
  /** Mesures rapides : scénario d'étalonnage, bruit élevé, graine du tirage reproductible, lectures enregistrées. */
  etal: string;
  imprecise: boolean;
  graine: number;
  rapides: Rapide[];
}

const virgule = (x: number, d = 2) => x.toFixed(d).replace(".", ",");
const signe = (x: number) => `${x >= 0 ? "+" : "−"}${virgule(Math.abs(x))}`;
const BADGE: Record<Severite, string> = { info: "Info", ok: "Fait", alerte: "Attention", erreur: "Erreur", refus: "Impossible" };
const COULEUR_BADGE: Record<Severite, string> = {
  info: "bg-slate-100 text-slate-800",
  ok: "bg-emerald-100 text-emerald-900",
  alerte: "bg-amber-100 text-amber-900",
  erreur: "bg-rose-100 text-rose-900",
  refus: "bg-rose-100 text-rose-900",
};

export const statutElectrode = (tp: EtatTP) =>
  tp.film !== null ? "recouverte d'un film de la solution précédente (non rincée)" : tp.eauResiduelle ? "rincée, encore mouillée" : "propre et sèche";

function Groupe({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={titre} className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3">
      <span className="text-sm font-bold text-[#102A66]">{titre}</span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

/** Concentration retrouvée à partir du pH lu, comparée à la concentration connue de l'échantillon. */
function Deduction({ id, ph }: { id: string; ph: number }) {
  const d = deduire(id, ph);
  return (
    <p className="m-0">
      Concentration retrouvée : <strong>{sci(d.C)} mol·L⁻¹</strong> (connue : {sci(d.Creelle)}, écart {signe(d.rel * 100)} %) ; pour ±0,1 sur le pH : de {sci(d.min)} à {sci(d.max)} mol·L⁻¹.
    </p>
  );
}

function Atelier({ e, set, interactif }: { e: E17; set: (p: Partial<E17>) => void; interactif: boolean }) {
  const th = phTheorique(e.ech);
  const ajouter = () => {
    if (e.rapides.length >= MAX_RAPIDES) return;
    set({ rapides: [...e.rapides, mesureRapide(e.ech, e.etal, e.imprecise, e.graine, e.rapides.length)] });
  };
  return (
    <section aria-label="Atelier : étalonnage et fidélité" className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3">
      <h4 className="m-0 text-sm font-bold text-[#102A66]">Atelier : effet de l&apos;étalonnage et du bruit (mesures simulées)</h4>
      <p className="m-0 text-sm text-fh-ardoise">Échantillon choisi : {echantillonDe(e.ech)?.nom ?? "—"} ; pH théorique du programme : {virgule(th)}. Les valeurs sont tirées de façon reproductible : ce ne sont pas des données expérimentales réelles.</p>
      <div role="group" aria-label="Scénario d'étalonnage" className="flex flex-wrap gap-2">
        {ETALONNAGES.map((x) => (
          <Btn key={x.id} pressed={e.etal === x.id} plein={e.etal === x.id} disabled={!interactif} onClick={() => set({ etal: x.id })}>{x.libelle}</Btn>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Btn pressed={e.imprecise} plein={e.imprecise} disabled={!interactif} onClick={() => set({ imprecise: !e.imprecise })}>Mesure imprécise (bruit élevé)</Btn>
        <Btn plein disabled={!interactif || e.rapides.length >= MAX_RAPIDES} onClick={ajouter}>Faire une mesure simulée</Btn>
        <Btn disabled={!interactif || e.rapides.length === 0} onClick={() => set({ rapides: [] })}>Effacer les mesures</Btn>
      </div>
      {e.rapides.length >= MAX_RAPIDES && <p className="m-0 text-sm text-fh-ardoise">Tableau plein : efface les mesures pour en refaire.</p>}
      {e.rapides.length === 0 ? (
        <p className="m-0 text-sm text-fh-ardoise/80">Aucune mesure rapide.</p>
      ) : (
        <ol role="log" aria-live="polite" className="!m-0 flex list-none flex-col gap-1 !p-0">
          {e.rapides.map((r: Rapide, i) => {
            const t = phTheorique(r.ech);
            const d = deduire(r.ech, r.lu);
            return (
              <li key={i} className="!mb-0 min-w-0 rounded-lg border border-[#e5edff] p-2 text-sm text-fh-ardoise">
                <strong>Mesure simulée {i + 1}</strong> ({etalonnage(r.etal).libelle}{r.imprecise ? ", bruit élevé" : ""}) : pH lu {virgule(r.lu)}, théorique {virgule(t)}, écart {signe(r.lu - t)} ; concentration retrouvée {sci(d.C)} mol·L⁻¹ (écart {signe(d.rel * 100)} %).
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

export function Controles17({ e, set, interactif }: { e: E17; set: (p: Partial<E17>) => void; interactif: boolean }) {
  const reduit = useReduit();
  const { tp } = e;
  const agir = (a: Action) => set({ tp: appliquer(tp, a) });
  const acc = useRef(0);
  // Attente accélérée : 5 secondes simulées par seconde réelle, jusqu'à la stabilisation.
  useAnimation(interactif && e.auto && !reduit && tp.immersion !== null, (dt) => {
    acc.current += dt;
    if (acc.current < 200) return;
    acc.current = 0;
    const suite = appliquer(tp, { type: "attendre", secondes: 1 });
    set({ tp: suite, auto: !!suite.immersion && suite.immersion.t < T_STABILISATION });
  });

  const suivante = etapeSuivante(tp);
  const faites = etapesFaites(tp);
  const ecran = affichageEcran(tp);
  const bascule = (id: RefId) => {
    const deja = e.refs.includes(id);
    set({ refs: deja ? e.refs.filter((r) => r !== id) : [...e.refs, id].slice(-2) });
  };
  const regler = () => {
    const l = lireNombre(e.tempSaisie, { min: 0, max: 100, nom: "La température" });
    agir({ type: "saisirTemperature", valeur: l.ok ? l.valeur : Number.NaN });
  };
  const attente = tp.immersion ? Math.round(tp.immersion.t) : 0;
  const dernierJournal = tp.journal.slice(-8);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section aria-label="Étapes du TP" className="rounded-xl border border-sky-100 bg-sky-50 p-3">
        <h4 className="m-0 mb-1 text-sm font-bold text-[#102A66]">Les 9 étapes du TP</h4>
        <ol className="!m-0 flex list-none flex-col gap-1 !p-0">
          {ETAPES_TP.map((s, i) => {
            const fait = faites[i];
            const prochaine = suivante === i + 1;
            return (
              <li key={s.titre} aria-current={prochaine ? "step" : undefined} className={`!mb-0 flex items-start gap-2 text-sm ${prochaine ? "font-bold text-[#102A66]" : "text-fh-ardoise"}`}>
                <span aria-hidden="true" className="w-5 shrink-0 text-center">{fait ? "✓" : prochaine ? "→" : "○"}</span>
                <span className="min-w-0">
                  {i + 1}. {s.titre}
                  <span className="sr-only">{fait ? " (fait)" : prochaine ? " (à faire maintenant)" : " (à faire)"}</span>
                </span>
              </li>
            );
          })}
        </ol>
        {suivante === 10 && <p className="m-0 mt-1 text-sm font-semibold text-emerald-800">Cycle terminé : tu peux mesurer un autre échantillon (reprends à l&apos;étape 4).</p>}
      </section>

      {interactif && (
        <>
          <Groupe titre="1. Préparer l'appareil">
            <Btn plein onClick={() => agir({ type: "allumer" })}>Allumer le pH-mètre</Btn>
          </Groupe>
          <Groupe titre="2. Étalonner (deux solutions de référence)">
            <p className="m-0 w-full text-sm text-fh-ardoise">Coche deux flacons, puis lance l&apos;étalonnage.</p>
            {FLACONS_IDS.map((id) => (
              <Btn key={id} pressed={e.refs.includes(id)} plein={e.refs.includes(id)} onClick={() => bascule(id)}>{FLACONS[id].nom}</Btn>
            ))}
            <Btn plein disabled={e.refs.length !== 2} onClick={() => agir({ type: "etalonner", refs: e.refs })}>Étalonner avec la sélection</Btn>
          </Groupe>
          <Groupe titre="3 et 4. Rincer puis éponger l'électrode">
            <Btn onClick={() => agir({ type: "rincer" })}>Rincer à la pissette</Btn>
            <Btn onClick={() => agir({ type: "eponger" })}>Éponger sans frotter</Btn>
          </Groupe>
          <Groupe titre="5 à 7. Mesurer l'échantillon">
            <div className="flex w-full flex-wrap gap-2" role="group" aria-label="Choix de l'échantillon">
              {ECHANTILLONS.map((x) => (
                <Btn key={x.id} pressed={e.ech === x.id} plein={e.ech === x.id} onClick={() => set({ ech: x.id })}>{x.nom}</Btn>
              ))}
            </div>
            <Btn plein onClick={() => agir({ type: "plonger", echantillon: e.ech })}>Plonger l&apos;électrode</Btn>
            <Btn onClick={() => agir({ type: "attendre", secondes: 5 })}>Attendre 5 s</Btn>
            <Btn onClick={() => agir({ type: "attendre", secondes: 10 })}>Attendre 10 s</Btn>
            {!reduit && (
              <Btn pressed={e.auto} onClick={() => set({ auto: !e.auto && tp.immersion !== null })} disabled={tp.immersion === null}>
                {e.auto ? "Arrêter l'attente" : "Laisser passer le temps"}
              </Btn>
            )}
            <div className="w-full">
              <ChampNombre etiquette="Température de l'échantillon, lue sur le thermomètre" valeur={e.tempSaisie} onChange={(b) => set({ tempSaisie: b })} onEntree={regler} unite="°C" invite="Ex. 12,5" min={0} max={100} />
            </div>
            <Btn onClick={regler}>Régler la température sur l&apos;appareil</Btn>
            <Btn plein onClick={() => agir({ type: "lire" })}>Lire pH et température</Btn>
          </Groupe>
          <Groupe titre="8 et 9. Rincer et reporter">
            <Btn onClick={() => agir({ type: "rincer" })}>Rincer entre deux mesures</Btn>
            <Btn plein onClick={() => agir({ type: "reporter" })}>Reporter dans le tableau</Btn>
            <Btn onClick={() => set({ tp: appliquer(tp, { type: "reinitialiser" }), auto: false, refs: [], rapides: [] })}>Recommencer le TP</Btn>
          </Groupe>
        </>
      )}

      <Atelier e={e} set={set} interactif={interactif} />

      <ResultatsTable
        titre="État du poste"
        lignes={[
          { grandeur: "Écran du pH-mètre", valeur: tp.allume ? (tp.immersion ? `${ecran.texte} (${ecran.stable ? "stable" : "instable"})` : "----") : "éteint" },
          { grandeur: "Étalonnage", valeur: tp.etalonnage === "aucun" ? "non fait" : "fait" },
          { grandeur: "Électrode", valeur: statutElectrode(tp) },
          { grandeur: "Temps depuis l'immersion", valeur: tp.immersion ? `${attente} s` : "—" },
          { grandeur: "Mesures reportées", valeur: String(tp.tableau.length) },
        ]}
      />

      <section aria-label="Journal du TP" className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-3">
        <h4 className="m-0 mb-1 text-sm font-bold text-[#102A66]">Journal des gestes (simulé)</h4>
        {dernierJournal.length === 0 ? (
          <p className="m-0 text-sm text-fh-ardoise/80">Aucun geste pour l&apos;instant.</p>
        ) : (
          <ol role="log" aria-live="polite" className="!m-0 flex list-none flex-col gap-1 !p-0">
            {dernierJournal.map((j) => (
              <li key={j.n} className="!mb-0 flex min-w-0 items-start gap-2 text-sm text-fh-ardoise">
                <span className={`shrink-0 rounded px-1.5 py-0.5 text-xs font-bold ${COULEUR_BADGE[j.severite]}`}>{BADGE[j.severite]}</span>
                <span className="min-w-0 break-words">{j.texte}</span>
              </li>
            ))}
          </ol>
        )}
        {tp.journal.length > 8 && <p className="m-0 mt-1 text-xs text-fh-ardoise/70">Les {tp.journal.length - 8} gestes plus anciens ne sont pas affichés.</p>}
      </section>

      <section aria-label="Tableau de résultats" className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-3">
        <h4 className="m-0 mb-1 text-sm font-bold text-[#102A66]">Tableau de résultats (mesures simulées)</h4>
        {tp.tableau.length === 0 ? (
          <p className="m-0 text-sm text-fh-ardoise/80">Aucune mesure reportée.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {tp.tableau.map((l) => (
              <div key={l.n} data-mesure={l.n} className="min-w-0 rounded-lg border border-[#e5edff] p-2 text-sm text-fh-ardoise">
                <p className="m-0 font-bold text-[#102A66]">Mesure {l.n} : {l.nom}</p>
                <p className="m-0">pH lu (simulé) : <strong>{virgule(l.pH)}</strong> à {virgule(l.T, 1)} °C · pH théorique du programme : {virgule(l.reference)} · écart : {signe(l.ecart)} · {l.fiable ? "mesure fiable" : "mesure à revoir"}</p>
                <Deduction id={l.echantillon} ph={l.pH} />
                {l.causes.length > 0 && (
                  <ul className="!m-0 mt-1 flex list-none flex-col gap-1 !p-0">
                    {l.causes.map((c) => (
                      <li key={c} className="!mb-0"><strong>{NOMS_CAUSES[c]}.</strong> <Riche texte={CONSEQUENCES[c]} /></li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
      <p className="m-0 text-xs text-fh-ardoise/70">Température de l&apos;échantillon lue sur le thermomètre : {tp.immersion ? `${virgule(echantillonDe(tp.immersion.id)?.T ?? 0, 1)} °C` : "plonge l'électrode pour la lire"}.</p>
    </div>
  );
}
