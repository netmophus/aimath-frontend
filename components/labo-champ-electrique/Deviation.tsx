"use client";

import { useState } from "react";

import { trajetDeviation, type ConfigDeviation } from "@/lib/champElectrique";
import { Bouton, Choix, Commandes, Curseur, MiseEnPage, Objectif, Panneau, Repliable, Tex, Valeur, useHorloge } from "../labo-pesanteur/ui";
import { Alerte, AlerteDomaine, Basculeurs, COL, CurseurLog, SelecteurParticule, etatParticuleInitial, fmt, num, resoudreParticule, str, useAffichage, useConstantes, type Preset } from "./commun";
import { DUREE_ANIM, GrapheTrajectoire, GraphesTemps, SceneTransverse, tempsTotal } from "./Transverse";

/** Module 4 — déviation entre deux plaques : mode standard (entrée horizontale au milieu) et mode avancé (oblique, décalée). */
export default function Deviation({ init }: { init?: Preset }) {
  const { mode, k } = useConstantes();
  const [avance, setAvance] = useState(str<string>(init, "mode", "standard") === "avance");
  const [part, setPart] = useState(etatParticuleInitial(init));
  const [Ud, setUd] = useState(num(init, "Ud", 10));
  const [dcm, setDcm] = useState(num(init, "d", 2));
  const [lcm, setLcm] = useState(num(init, "l", 10));
  const [v0, setV0] = useState(num(init, "v0", 2e7));
  const [theta, setTheta] = useState(num(init, "theta", 0));
  const [y0mm, setY0mm] = useState(num(init, "y0", 0));
  const [aff, setAff] = useAffichage();
  const h = useHorloge(DUREE_ANIM);
  const arr = <T,>(f: (v: T) => void) => (v: T) => { f(v); h.arreter(); };
  const { p, erreur } = resoudreParticule(part, mode);

  const th = avance ? (theta * Math.PI) / 180 : 0;
  const cfg: ConfigDeviation | null = p
    ? { q: p.q, m: p.m, v0x: v0 * Math.cos(th), v0y: v0 * Math.sin(th), y0: avance ? y0mm / 1000 : 0, Ud, d: dcm / 100, l: lcm / 100, D: null, hEcran: Infinity }
    : null;
  const tr = cfg ? trajetDeviation(cfg, k.c) : null;
  const T = cfg && tr ? tempsTotal(cfg, tr) : 1e-12;
  const tau = Math.min((h.t / DUREE_ANIM) * T, T);
  const ti = tr && Number.isFinite(tr.ay) && tr.ay !== 0 && !avance ? Math.sqrt((cfg!.d) / Math.abs(tr.ay)) : null;

  const simulation = cfg && tr ? <SceneTransverse c={cfg} tr={tr} tau={tau} aff={aff} titre="Entre les plaques, puis dans la zone libre" /> : null;
  const commandes = <Commandes h={h} duree={DUREE_ANIM} pas={DUREE_ANIM / 40} onReinitialiser={() => { h.arreter(); h.setVitesse(1); }} libelleTemps="Temps d'animation" />;

  const parametres = (
    <Repliable titre="Paramètres">
      <div role="group" aria-label="Mode" className="flex flex-wrap gap-2">
        <Choix actif={!avance} onClick={() => arr(setAvance)(false)}>Mode standard</Choix>
        <Choix actif={avance} onClick={() => arr(setAvance)(true)}>Mode avancé (oblique, décalé)</Choix>
      </div>
      <SelecteurParticule etat={part} onChange={arr(setPart)} />
      <Curseur etiquette="Tension U_d = V_bas − V_haut" valeur={Ud} min={-300} max={300} pas={0.1} decimales={1} unite="V" onChange={arr(setUd)} />
      <Curseur etiquette="Distance entre plaques d" valeur={dcm} min={0.5} max={10} pas={0.1} decimales={1} unite="cm" onChange={arr(setDcm)} />
      <Curseur etiquette="Longueur des plaques l" valeur={lcm} min={1} max={40} pas={0.5} decimales={1} unite="cm" onChange={arr(setLcm)} />
      <CurseurLog etiquette="Vitesse initiale v₀" valeur={v0} minExp={3} maxExp={7.5} unite="m/s" onChange={arr(setV0)} />
      {avance && (
        <>
          <Curseur etiquette="Angle d'entrée θ (par rapport à Ox)" valeur={theta} min={-60} max={60} pas={1} decimales={0} unite="°" onChange={arr(setTheta)} />
          <Curseur etiquette="Ordonnée d'entrée y₀" valeur={y0mm} min={-dcm * 5} max={dcm * 5} pas={0.1} decimales={1} unite="mm" onChange={arr(setY0mm)} />
        </>
      )}
      <Basculeurs a={aff} set={setAff} cles={["champ", "force", "vitesse", "acceleration", "positions", "trajectoire", "coordonnees", "graphiques"]} />
      <Bouton onClick={() => { setAvance(false); setPart(etatParticuleInitial(undefined)); setUd(10); setDcm(2); setLcm(10); setV0(2e7); setTheta(0); setY0mm(0); h.arreter(); }}>Réinitialiser</Bouton>
    </Repliable>
  );

  const resultats = (
    <Panneau titre="Résultats" ton="resultat">
      {erreur && <Alerte ton="erreur">{erreur}</Alerte>}
      {tr && <AlerteDomaine domaine={tr.domaine} />}
      {tr && tr.evenement === "invalide" && <Alerte ton="erreur">{tr.message}</Alerte>}
      {tr && tr.evenement === "immobile" && <Alerte ton="erreur">{tr.message}</Alerte>}
      {tr && tr.etat === "collision" && <Alerte ton="erreur">{tr.message} Impact à t = {fmt(tr.tEvt)} s, x = {fmt(tr.xEvt * 100)} cm, y = {fmt(tr.yEvt * 1000)} mm.</Alerte>}
      {tr && tr.evenement === "sortie" && <Alerte ton="info">La particule sort des plaques sans les toucher.</Alerte>}
      {cfg && tr && tr.evenement !== "invalide" && (
        <div className="grid grid-cols-2 gap-2">
          <Valeur etiquette="Champ E_y">{fmt(tr.Ey)} V/m</Valeur>
          <Valeur etiquette="Accélération a_y">{fmt(tr.ay)} m/s²</Valeur>
          <Valeur etiquette="Sortie théorique t_S = l / v₀ₓ">{Number.isFinite(tr.tS) ? `${fmt(tr.tS)} s` : "—"}</Valeur>
          <Valeur etiquette={ti !== null ? "Contact théorique t_i = √(d/|a_y|)" : "Contact avec une plaque"}>{ti !== null ? `${fmt(ti)} s` : Number.isFinite(tr.tImpact) ? `${fmt(tr.tImpact)} s` : "aucun"}</Valeur>
          <Valeur etiquette="Événement">{tr.evenement === "sortie" ? "sortie des plaques" : tr.evenement === "plaque_haute" ? "plaque haute" : tr.evenement === "plaque_basse" ? "plaque basse" : "—"}</Valeur>
          {tr.evenement === "sortie" && <Valeur etiquette="y_S ; v_Sy">{fmt(tr.yS * 1000)} mm ; {fmt(tr.vSy)} m/s</Valeur>}
          {tr.evenement === "sortie" && <Valeur etiquette="tan β = v_Sy / v_Sx">{fmt(tr.tanBeta)}</Valeur>}
          <Valeur etiquette="Temps physique à l'instant affiché">{fmt(tau)} s</Valeur>
        </div>
      )}
      <Tex bloc expr={`x=v_0t,\\quad y=\\tfrac12a_yt^2\\ \\Rightarrow\\ y=\\dfrac{a_y}{2v_0^2}x^2,\\qquad a_y=\\dfrac{qU_d}{md}`} />
      {avance && <p className="m-0 text-xs text-fh-ardoise/70">Mode avancé : y = y₀ + v₀ᵧ t + ½ a_y t², avec v₀ₓ = v₀ cos θ et v₀ᵧ = v₀ sin θ.</p>}
      {cfg && tr && tr.evenement === "sortie" && <p className="m-0 text-xs text-fh-ardoise/70" style={{ color: COL.dehors }}>La particule continue ensuite en ligne droite (vert).</p>}
    </Panneau>
  );

  const graphiques = aff.graphiques && cfg && tr ? (
    <Panneau titre="Graphiques synchronisés avec l'animation">
      <GraphesTemps c={cfg} tr={tr} tau={tau} tauFin={T} onTau={(u) => { h.pause(); h.setT((u / T) * DUREE_ANIM); }} choix={["x", "y", "vx", "vy", "ay"]} />
      <GrapheTrajectoire c={cfg} tr={tr} tau={tau} />
    </Panneau>
  ) : null;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Observer la trajectoire parabolique entre les plaques (y = ½ a_y t², x = v₀ t) et repérer le premier événement : sortie ou collision avec une plaque.</Objectif>
      <MiseEnPage simulation={simulation} commandes={commandes} parametres={parametres} resultats={resultats} graphiques={graphiques} />
    </div>
  );
}
