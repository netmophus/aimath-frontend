"use client";

import { useState } from "react";

import { accelerationY, domaineVitesse, energieCinetique, joulesEnEv, pireDomaine, trajetRectiligne, vRect, vitesseFinale, xRect, type ConfigRectiligne } from "@/lib/champElectrique";
import { Bouton, Case, Choix, Commandes, Curseur, FlechePx, Graphique, GraphiqueXY, MiseEnPage, Objectif, Panneau, Repliable, Tex, Valeur, useHorloge } from "../labo-pesanteur/ui";
import { Alerte, AlerteDomaine, Basculeurs, COL, CurseurLog, SelecteurParticule, etatParticuleInitial, fmt, num, prefixe, resoudreParticule, str, useAffichage, useConstantes, type Preset } from "./commun";
import { DUREE_ANIM } from "./Transverse";

type ModeA = "A" | "B" | "C";
const W = 560;
const H = 190;

/** Module 3 — accélération dans un champ longitudinal (modes A : départ du repos, B : vitesse initiale, C : champ retardateur). */
export default function Acceleration({ init }: { init?: Preset }) {
  const { mode, k } = useConstantes();
  const [m, setM] = useState<ModeA>(str(init, "mode", "A"));
  const [part, setPart] = useState(etatParticuleInitial(init));
  const [Eabs, setEabs] = useState(num(init, "E", 10000));
  const [Esigne, setEsigne] = useState(num(init, "Es", 10000));
  const [Lcm, setLcm] = useState(num(init, "L", 10));
  const [entree, setEntree] = useState<"v0" | "ec">(str(init, "entree", "v0"));
  const [v0s, setV0s] = useState(num(init, "v0", 3e4));
  const [ec0, setEc0] = useState(num(init, "ec0", 100));
  const [aff, setAff] = useAffichage();
  const { p, erreur } = resoudreParticule(part, mode);
  const h = useHorloge(DUREE_ANIM);

  const L = Lcm / 100;
  const v0 = m === "A" ? 0 : entree === "v0" ? v0s : p ? Math.sqrt((2 * ec0 * k.e) / p.m) : 0;
  // Champ le long de Ox : A accélère toujours, C retarde toujours, B est libre (signe choisi).
  let E = 0;
  if (p && p.q !== 0) {
    const s = p.q > 0 ? 1 : -1;
    E = m === "A" ? s * Eabs : m === "C" ? -s * Eabs : Esigne;
  }
  const a = p ? accelerationY(p.q, p.m, E) : NaN;
  const cfg: ConfigRectiligne = { a, v0, L };
  const tr = p ? trajetRectiligne(cfg) : null;
  const UAB = E * L; // V_A − V_B = E·L
  const W_el = p ? p.q * UAB : NaN;
  const Tphys = !tr || tr.evenement === "invalide" ? 1e-12 : tr.evenement === "retour" ? tr.tRetour! : tr.evenement === "traverse" ? tr.tFin : 1e-12;
  const tau = Math.min((h.t / DUREE_ANIM) * Tphys, Tphys);
  const arr = <T,>(f: (v: T) => void) => (v: T) => { f(v); h.arreter(); };

  const vit = tr && p ? [Math.abs(v0), Math.abs(vRect(cfg, Tphys)), Math.abs(vRect(cfg, tr.tArret ?? 0))] : [0];
  const domaine = pireDomaine(vit, k.c);
  const vf = p && tr?.evenement === "traverse" ? vRect(cfg, tr.tFin) : NaN;
  const tx = (x: number) => 60 + (x / L) * 440;
  const x = tr && tr.evenement !== "invalide" ? xRect(cfg, tau) : 0;
  const v = tr && tr.evenement !== "invalide" ? vRect(cfg, tau) : 0;
  const trace = tr && tr.evenement !== "invalide" ? Array.from({ length: 81 }, (_, i) => `${tx(Math.min(Math.max(xRect(cfg, (tau * i) / 80), -0.1 * L), 1.1 * L))},95`).join(" ") : "";
  void trace;

  const simulation = (
    <Panneau titre="Zone accélératrice : de la grille A à la grille B">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Particule à x = ${fmt(x * 100)} cm avec v = ${fmt(v)} m/s`} className="mx-auto block h-auto w-full select-none rounded-xl border border-[#dbe7ff] bg-white">
        <line x1={tx(0)} y1={30} x2={tx(0)} y2={160} stroke={COL.gris} strokeWidth={5} />
        <line x1={tx(L)} y1={30} x2={tx(L)} y2={160} stroke={COL.gris} strokeWidth={5} />
        <text x={tx(0)} y={24} textAnchor="middle" fontSize={12} fontWeight={700} fill={COL.gris}>A (x = 0)</text>
        <text x={tx(L)} y={24} textAnchor="middle" fontSize={12} fontWeight={700} fill={COL.gris}>B (x = {fmt(Lcm)} cm)</text>
        <line x1={20} y1={95} x2={W - 14} y2={95} stroke={COL.gris} strokeWidth={1} strokeDasharray="4 3" />
        <text x={W - 16} y={88} textAnchor="end" fontSize={12} fill={COL.gris}>x →</text>
        {aff.champ && E !== 0 && [0.25, 0.5, 0.75].map((f) => <FlechePx key={f} x1={E > 0 ? tx(L * f) - 22 : tx(L * f) + 22} y1={55} x2={E > 0 ? tx(L * f) + 22 : tx(L * f) - 22} y2={55} couleur={COL.champ} epaisseur={2} pointille />)}
        {aff.positions && tr && tr.evenement !== "invalide" && (
          <g>
            <circle cx={tx(Math.min(Math.max(x, -0.12 * L), 1.12 * L))} cy={95} r={8} fill="#fff" stroke={COL.dedans} strokeWidth={3} />
            {aff.vitesse && Math.abs(v) > 0 && <FlechePx x1={tx(x)} y1={125} x2={tx(x) + Math.sign(v) * 44} y2={125} couleur={COL.dehors} epaisseur={2.6} />}
            {aff.force && E !== 0 && p && p.q !== 0 && <FlechePx x1={tx(x)} y1={70} x2={tx(x) + Math.sign(p.q * E) * 40} y2={70} couleur={COL.force} epaisseur={3} />}
            {aff.acceleration && a !== 0 && Number.isFinite(a) && <FlechePx x1={tx(x)} y1={142} x2={tx(x) + Math.sign(a) * 40} y2={142} couleur={COL.force} epaisseur={2} pointille />}
          </g>
        )}
        {aff.coordonnees && tr && tr.evenement !== "invalide" && <text x={20} y={H - 8} fontSize={12} fill={COL.profond}>x = {fmt(x * 100)} cm · v = {fmt(v)} m/s</text>}
      </svg>
      <p className="m-0 text-xs text-fh-ardoise/70">
        <span style={{ color: COL.champ }}>Champ (bleu)</span> · <span style={{ color: COL.force }}>force et accélération (orange)</span> · <span style={{ color: COL.dehors }}>vitesse (vert)</span>. Temps physique {fmt(Tphys)} s, animation sur {DUREE_ANIM} s.
      </p>
    </Panneau>
  );

  const commandes = <Commandes h={h} duree={DUREE_ANIM} pas={DUREE_ANIM / 40} onReinitialiser={() => { h.arreter(); h.setVitesse(1); }} libelleTemps="Temps d'animation" decimales={2} />;

  const parametres = (
    <Repliable titre="Paramètres">
      <div role="group" aria-label="Mode" className="flex flex-wrap gap-2">
        <Choix actif={m === "A"} onClick={() => arr(setM)("A")}>A · départ du repos</Choix>
        <Choix actif={m === "B"} onClick={() => arr(setM)("B")}>B · vitesse initiale</Choix>
        <Choix actif={m === "C"} onClick={() => arr(setM)("C")}>C · champ retardateur</Choix>
      </div>
      <SelecteurParticule etat={part} onChange={arr(setPart)} />
      {m === "B" ? (
        <Curseur etiquette="Champ E_x (signé)" valeur={Esigne} min={-50000} max={50000} pas={100} decimales={0} unite="V/m" onChange={arr(setEsigne)} />
      ) : (
        <Curseur etiquette={m === "A" ? "Norme du champ |E| (sens choisi pour accélérer)" : "Norme du champ |E| (sens retardateur)"} valeur={Eabs} min={0} max={50000} pas={100} decimales={0} unite="V/m" onChange={arr(setEabs)} />
      )}
      <Curseur etiquette="Longueur de la zone L" valeur={Lcm} min={1} max={30} pas={0.5} decimales={1} unite="cm" onChange={arr(setLcm)} />
      {m !== "A" && (
        <>
          <div role="group" aria-label="Donnée initiale" className="flex flex-wrap gap-2">
            <Choix actif={entree === "v0"} onClick={() => arr(setEntree)("v0")}>Entrée : vitesse v₀</Choix>
            <Choix actif={entree === "ec"} onClick={() => arr(setEntree)("ec")}>Entrée : énergie E_c0</Choix>
          </div>
          {entree === "v0" ? (
            <CurseurLog etiquette="Vitesse initiale v₀" valeur={v0s} minExp={3} maxExp={7.5} unite="m/s" onChange={arr(setV0s)} />
          ) : (
            <Curseur etiquette="Énergie cinétique initiale E_c0" valeur={ec0} min={0} max={5000} pas={10} decimales={0} unite="eV" onChange={arr(setEc0)} />
          )}
        </>
      )}
      <Basculeurs a={aff} set={setAff} cles={["champ", "force", "vitesse", "acceleration", "positions", "coordonnees", "graphiques"]} />
      <Bouton onClick={() => { setM("A"); setPart(etatParticuleInitial(undefined)); setEabs(10000); setEsigne(10000); setLcm(10); h.arreter(); }}>Réinitialiser</Bouton>
    </Repliable>
  );

  const resultats = (
    <Panneau titre="Résultats" ton="resultat">
      {erreur && <Alerte ton="erreur">{erreur}</Alerte>}
      {p && p.q === 0 && <Alerte ton="info">particule neutre : aucune force, mouvement rectiligne uniforme.</Alerte>}
      <AlerteDomaine domaine={domaine} />
      {tr && tr.evenement === "invalide" && <Alerte ton="erreur">{tr.message}</Alerte>}
      {tr && tr.evenement === "retour" && <Alerte ton="avert">la particule s&apos;arrête puis repart en arrière : elle ne traverse pas la zone.</Alerte>}
      {p && tr && tr.evenement !== "invalide" && (
        <div className="grid grid-cols-2 gap-2">
          <Valeur etiquette="Accélération a">{fmt(a)} m/s²</Valeur>
          <Valeur etiquette="U_AB = V_A − V_B">{fmt(UAB)} V</Valeur>
          <Valeur etiquette="Travail W = q U_AB">{fmt(W_el)} J ({fmt(joulesEnEv(W_el, k.e))} eV)</Valeur>
          <Valeur etiquette="E_c initiale">{fmt(joulesEnEv(energieCinetique(p.m, v0), k.e))} eV</Valeur>
          {tr.evenement === "traverse" && <Valeur etiquette="Vitesse finale en B">{fmt(vf)} m/s</Valeur>}
          {tr.evenement === "traverse" && <Valeur etiquette="Durée de traversée">{fmt(tr.tFin)} s</Valeur>}
          {tr.evenement === "retour" && <Valeur etiquette="Arrêt à t =">{fmt(tr.tArret!)} s, x = {fmt(tr.xMax! * 100)} cm</Valeur>}
          {tr.evenement === "retour" && <Valeur etiquette="Retour en x = 0">t = {fmt(tr.tRetour!)} s, v = {fmt(tr.vFin)} m/s</Valeur>}
          <Valeur etiquette="Vitesse instantanée v">{fmt(v)} m/s</Valeur>
          <Valeur etiquette="Énergie E_c instantanée">{fmt(joulesEnEv(energieCinetique(p.m, v), k.e))} eV</Valeur>
        </div>
      )}
      <Tex bloc expr={`v_f=\\sqrt{v_i^2+\\dfrac{2q\\,(V_A-V_B)}{m}},\\qquad E_c+qV=\\text{constante}`} />
    </Panneau>
  );

  let graphiques = null;
  if (aff.graphiques && p && tr && tr.evenement !== "invalide") {
    const pt = prefixe(Tphys, "s");
    const tL = Tphys * pt.k;
    const cur = tau * pt.k;
    const onT = (u: number) => { h.pause(); h.setT((u / pt.k / Tphys) * DUREE_ANIM); };
    const xs = Array.from({ length: 101 }, (_, i) => (Tphys * i) / 100);
    const px = prefixe(Math.max(...xs.map((t) => Math.abs(xRect(cfg, t))), 1e-12), "m");
    const pv = prefixe(Math.max(...xs.map((t) => Math.abs(vRect(cfg, t))), 1e-12), "m/s");
    const ptsEcx: Array<[number, number]> = xs.map((t) => [xRect(cfg, t) * 100, joulesEnEv(energieCinetique(p.m, vRect(cfg, t)), k.e)]);
    const Umax = Math.max(Math.abs(UAB) * 2, 10);
    const ptsVf: Array<[number, number]> = Array.from({ length: 81 }, (_, i) => {
      const u = (Umax * i) / 80;
      return [u, vitesseFinale(v0, p.q, p.m, p.q > 0 ? u : -u)] as [number, number];
    }).filter(([, y]) => Number.isFinite(y));
    graphiques = (
      <Panneau titre="Graphiques synchronisés avec l'animation">
        <div className="grid min-w-0 gap-3 md:grid-cols-2">
          <Graphique titre={`Position x(t) en ${px.u}`} unite={`x (${px.u})`} series={[{ f: (u) => xRect(cfg, u / pt.k) * px.k, couleur: COL.dedans, libelle: "x" }]} duree={tL} t={cur} onT={onT} adaptatif />
          <Graphique titre={`Vitesse v(t) en ${pv.u}`} unite={`v (${pv.u})`} series={[{ f: (u) => vRect(cfg, u / pt.k) * pv.k, couleur: COL.dehors, libelle: "v" }]} duree={tL} t={cur} onT={onT} adaptatif />
          <Graphique titre="Accélération a(t) (m/s²)" unite="a (m/s²)" series={[{ f: () => a, couleur: COL.force, libelle: "a" }]} duree={tL} t={cur} onT={onT} adaptatif />
          <Graphique titre="Énergie cinétique E_c(t) (eV)" unite="E_c (eV)" series={[{ f: (u) => joulesEnEv(energieCinetique(p.m, vRect(cfg, u / pt.k)), k.e), couleur: COL.champ, libelle: "E_c" }]} duree={tL} t={cur} onT={onT} adaptatif />
          <GraphiqueXY titre="E_c en fonction de x" xLabel="x (cm)" yLabel="E_c (eV)" series={[{ pts: ptsEcx, couleur: COL.champ, libelle: "E_c(x)" }]} marqueurs={[{ x: x * 100, y: joulesEnEv(energieCinetique(p.m, v), k.e), couleur: COL.force }]} />
          <GraphiqueXY titre="Vitesse finale en fonction de |U_AB|" xLabel="|U_AB| (V)" yLabel="v_f (m/s)" series={[{ pts: ptsVf, couleur: COL.dehors, libelle: "v_f" }]} marqueurs={Number.isFinite(vf) ? [{ x: Math.abs(UAB), y: vf, couleur: COL.force }] : []} />
        </div>
      </Panneau>
    );
  }
  void Case;
  void domaineVitesse;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Voir qu&apos;un champ accélère (ou ralentit) une particule chargée et que la vitesse finale ne dépend que de la tension et de la vitesse initiale : E_c + qV = constante.</Objectif>
      <MiseEnPage simulation={simulation} commandes={commandes} parametres={parametres} resultats={resultats} graphiques={graphiques} />
    </div>
  );
}
