"use client";

import { useState } from "react";

import { deviationYElectron, deviationYFormule, trajetDeviation, vitesseApresAcceleration, type ConfigDeviation } from "@/lib/champElectrique";
import { Bouton, Case, Choix, Commandes, Curseur, GraphiqueXY, MiseEnPage, Objectif, Panneau, Repliable, Tex, Valeur, useHorloge, type SerieXY } from "../labo-pesanteur/ui";
import { Alerte, AlerteDomaine, Basculeurs, COL, SelecteurParticule, etatParticuleInitial, fmt, num, resoudreParticule, useAffichage, useConstantes, type Preset } from "./commun";
import { DUREE_ANIM, GrapheTrajectoire, SceneTransverse, tempsTotal } from "./Transverse";

type Courbe = "Ud" | "Ua" | "v0" | "D";

/** Module 5 — trois régions : accélération (U_a), déviation (plaques), parcours libre jusqu'à l'écran. */
export default function Ecran({ init }: { init?: Preset }) {
  const { mode, k } = useConstantes();
  const [part, setPart] = useState(etatParticuleInitial(init));
  const [Ua, setUa] = useState(num(init, "Ua", 1000));
  const [Ud, setUd] = useState(num(init, "Ud", 20));
  const [lcm, setLcm] = useState(num(init, "l", 4));
  const [dcm, setDcm] = useState(num(init, "d", 2));
  const [Dcm, setDcmD] = useState(num(init, "D", 18));
  const [fini, setFini] = useState(num(init, "hEcran", 0) > 0);
  const [hcm, setHcm] = useState(num(init, "hEcran", 6) || 6);
  const [courbe, setCourbe] = useState<Courbe>("Ud");
  const [aff, setAff] = useAffichage();
  const h = useHorloge(DUREE_ANIM);
  const arr = <T,>(f: (v: T) => void) => (v: T) => { f(v); h.arreter(); };
  const { p, erreur } = resoudreParticule(part, mode);
  const sensible = !!p && p.q !== 0;
  const v0 = p ? vitesseApresAcceleration(p.q, p.m, Ua) : NaN;
  const base = (o: Partial<ConfigDeviation> = {}): ConfigDeviation | null =>
    p ? { q: p.q, m: p.m, v0x: v0, v0y: 0, y0: 0, Ud, d: dcm / 100, l: lcm / 100, D: Dcm / 100, hEcran: fini ? hcm / 100 : Infinity, ...o } : null;
  const cfg = base();
  const tr = cfg ? trajetDeviation(cfg, k.c) : null;
  const T = cfg && tr ? tempsTotal(cfg, tr) : 1e-12;
  const tau = Math.min((h.t / DUREE_ANIM) * T, T);

  const etat = tr?.etat;
  const libEtat = etat === "collision" ? "Collision avec une plaque" : etat === "ecran_manque" ? "Écran manqué" : etat === "ecran_atteint" ? "Écran atteint" : "—";

  // Courbes de balayage : Y en fonction d'un paramètre ; trois domaines (atteint / manqué / collision).
  const balayer = (xs: number[], make: (x: number) => Partial<ConfigDeviation>, ux = 1): { series: SerieXY[]; } => {
    const ok: Array<[number, number]> = [];
    const manque: Array<[number, number]> = [];
    const coll: Array<[number, number]> = [];
    for (const x of xs) {
      const c = base(make(x));
      if (!c) continue;
      const t = trajetDeviation(c, k.c);
      if (t.etat === "ecran_atteint" || t.etat === "sans_ecran") ok.push([x * ux, t.Y * 1000]);
      else if (t.etat === "ecran_manque") manque.push([x * ux, t.Y * 1000]);
      else if (t.etat === "collision") coll.push([x * ux, 0]);
    }
    const series: SerieXY[] = [];
    if (ok.length) series.push({ pts: ok, couleur: COL.dehors, libelle: "écran atteint" });
    if (manque.length) series.push({ pts: manque, couleur: COL.gris, libelle: "écran manqué", pointille: true });
    if (coll.length) series.push({ pts: coll, couleur: COL.rouge, libelle: "collision (pas de Y)", pointille: true });
    return { series };
  };
  const lin = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  let graphe: { titre: string; xl: string; series: SerieXY[]; marque: { x: number; y: number } | null } | null = null;
  if (cfg && tr && sensible && tr.evenement !== "invalide") {
    const mk = Number.isFinite(tr.Y) ? tr.Y * 1000 : NaN;
    if (courbe === "Ud") graphe = { titre: "Y en fonction de U_d (trois domaines)", xl: "U_d (V)", ...balayer(lin(-300, 300, 120), (x) => ({ Ud: x })), marque: { x: Ud, y: mk } };
    else if (courbe === "Ua") graphe = { titre: "Y en fonction de U_a", xl: "U_a (V)", ...balayer(lin(200, 5000, 96), (x) => ({ v0x: vitesseApresAcceleration(p!.q, p!.m, x) })), marque: { x: Ua, y: mk } };
    else if (courbe === "v0") graphe = { titre: "Y en fonction de v₀ (Mm/s)", xl: "v₀ (10⁶ m/s)", ...balayer(lin(5e6, 5e7, 90), (x) => ({ v0x: x }), 1e-6), marque: { x: v0 * 1e-6, y: mk } };
    else graphe = { titre: "Y en fonction de D", xl: "D (cm)", ...balayer(lin(0, 60, 60), (x) => ({ D: x / 100 })), marque: { x: Dcm, y: mk } };
  }

  const simulation = cfg && tr ? <SceneTransverse c={cfg} tr={tr} tau={tau} aff={aff} titre="Région 1 : accélération (U_a) · région 2 : plaques · région 3 : vol libre jusqu'à l'écran" /> : null;
  const commandes = <Commandes h={h} duree={DUREE_ANIM} pas={DUREE_ANIM / 40} onReinitialiser={() => { h.arreter(); h.setVitesse(1); }} libelleTemps="Temps d'animation" />;

  const parametres = (
    <Repliable titre="Paramètres">
      <SelecteurParticule etat={part} onChange={arr(setPart)} />
      <Curseur etiquette="Tension accélératrice U_a (départ du repos)" valeur={Ua} min={100} max={5000} pas={10} decimales={0} unite="V" onChange={arr(setUa)} />
      <Curseur etiquette="Tension de déviation U_d = V_bas − V_haut" valeur={Ud} min={-300} max={300} pas={1} decimales={0} unite="V" onChange={arr(setUd)} />
      <Curseur etiquette="Longueur des plaques l" valeur={lcm} min={1} max={20} pas={0.5} decimales={1} unite="cm" onChange={arr(setLcm)} />
      <Curseur etiquette="Distance entre plaques d" valeur={dcm} min={0.5} max={6} pas={0.1} decimales={1} unite="cm" onChange={arr(setDcm)} />
      <Curseur etiquette="Distance sortie des plaques → écran D" valeur={Dcm} min={1} max={60} pas={0.5} decimales={1} unite="cm" onChange={arr(setDcmD)} />
      <div role="group" aria-label="Type d'écran" className="flex flex-wrap gap-2">
        <Choix actif={!fini} onClick={() => arr(setFini)(false)}>Écran idéal (infini)</Choix>
        <Choix actif={fini} onClick={() => arr(setFini)(true)}>Écran fini</Choix>
      </div>
      {fini && <Curseur etiquette="Hauteur de l'écran" valeur={hcm} min={1} max={20} pas={0.5} decimales={1} unite="cm" onChange={arr(setHcm)} />}
      <Basculeurs a={aff} set={setAff} cles={["champ", "force", "vitesse", "acceleration", "positions", "trajectoire", "coordonnees", "graphiques"]} />
      <Bouton onClick={() => { setPart(etatParticuleInitial(undefined)); setUa(1000); setUd(20); setLcm(4); setDcm(2); setDcmD(18); setFini(false); setHcm(6); h.arreter(); }}>Réinitialiser</Bouton>
    </Repliable>
  );

  const resultats = (
    <Panneau titre="Résultats" ton="resultat">
      {erreur && <Alerte ton="erreur">{erreur}</Alerte>}
      {p && !sensible && <Alerte ton="info">particule neutre : aucune déviation, elle arrive en Y = 0.</Alerte>}
      {tr && <AlerteDomaine domaine={tr.domaine} />}
      {tr && tr.evenement === "invalide" && <Alerte ton="erreur">{tr.message}</Alerte>}
      {tr && tr.etat === "collision" && <Alerte ton="erreur">collision avec une plaque à x ≈ {fmt(tr.xEvt * 100)} cm (y = {fmt(tr.yEvt * 1000)} mm) : pas d&apos;impact sur l&apos;écran.</Alerte>}
      {tr && tr.etat === "ecran_manque" && <Alerte ton="avert">la particule sort des plaques mais manque l&apos;écran : Y = {fmt(tr.Y * 1000)} mm est hors de l&apos;écran.</Alerte>}
      {tr && tr.etat === "ecran_atteint" && <Alerte ton="info">écran atteint (le bord compte comme atteint).</Alerte>}
      {cfg && tr && tr.evenement === "sortie" && (
        <div className="grid grid-cols-2 gap-2">
          <Valeur etiquette="Vitesse v₀ après U_a">{fmt(v0)} m/s</Valeur>
          <Valeur etiquette="Champ E_y">{fmt(tr.Ey)} V/m</Valeur>
          <Valeur etiquette="Ordonnée de sortie y_S">{fmt(tr.yS * 1000)} mm</Valeur>
          <Valeur etiquette="Vitesse v_Sy">{fmt(tr.vSy)} m/s</Valeur>
          <Valeur etiquette="tan β">{fmt(tr.tanBeta)}</Valeur>
          <Valeur etiquette="Ordonnée Y sur l'écran">{fmt(tr.Y * 1000)} mm</Valeur>
          <Valeur etiquette="Formule de cours">{p ? fmt(deviationYFormule(p.q, p.m, Ud, cfg.l, cfg.d, cfg.D ?? 0, v0) * 1000) : "—"} mm</Valeur>
          {p && p.id === "electron" && <Valeur etiquette="Formule −U_d l L / (2 d U_a)">{fmt(deviationYElectron(Ud, cfg.l, cfg.d, (cfg.D ?? 0) + cfg.l / 2, Ua) * 1000)} mm</Valeur>}
          <Valeur etiquette="État">{libEtat}</Valeur>
        </div>
      )}
      <Tex bloc expr={`Y=y_S+D\\tan\\beta=\\dfrac{q\\,U_d\\,l\\,(D+l/2)}{m\\,d\\,v_0^{2}}`} />
      <p className="m-0 text-xs text-fh-ardoise/70">Les trois états sont exclusifs : collision (contact de bord compris), écran manqué, écran atteint (bord compris). L&apos;échelle du dessin ne dépend que de l, d, D et de la hauteur de l&apos;écran : elle ne s&apos;agrandit jamais pour « faire entrer » la particule.</p>
    </Panneau>
  );

  const graphiques = aff.graphiques && cfg && tr ? (
    <Panneau titre="Graphiques">
      <div role="group" aria-label="Courbe affichée" className="flex flex-wrap gap-2">
        {([["Ud", "Y(U_d)"], ["Ua", "Y(U_a)"], ["v0", "Y(v₀)"], ["D", "Y(D)"]] as Array<[Courbe, string]>).map(([c, l]) => (
          <Choix key={c} actif={courbe === c} onClick={() => setCourbe(c)}>{l}</Choix>
        ))}
      </div>
      {graphe && <GraphiqueXY titre={graphe.titre} xLabel={graphe.xl} yLabel="Y (mm)" series={graphe.series} marqueurs={graphe.marque && Number.isFinite(graphe.marque.y) ? [{ ...graphe.marque, couleur: COL.force }] : []} zeroY={false} />}
      <GrapheTrajectoire c={cfg} tr={tr} tau={tau} />
    </Panneau>
  ) : null;
  void Case;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Suivre la particule de l&apos;accélération à l&apos;écran et prévoir le point d&apos;impact Y, ou la collision avec une plaque. Y est proportionnel à U_d tant que la particule passe.</Objectif>
      <MiseEnPage simulation={simulation} commandes={commandes} parametres={parametres} resultats={resultats} graphiques={graphiques} />
    </div>
  );
}
