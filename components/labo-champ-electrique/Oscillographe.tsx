"use client";

import { useState } from "react";

import { balayage, divisionsVerticales, mesuresScope, periode, valeurSignal, type ReglageScope, type Signal, type TypeSignal } from "@/lib/champElectrique";
import { Alerte, COL, CurseurLog, fmt, num, str, type Preset } from "./commun";
import { Bouton, Case, Choix, Commandes, Curseur, FlechePx, MiseEnPage, Objectif, Panneau, Repliable, Tex, Valeur, useHorloge } from "../labo-pesanteur/ui";
import { DUREE_ANIM } from "./Transverse";

type Vue = "tube" | "balayage" | "signal";
type Modele = "calibre" | "physique";
const TYPES: Array<[TypeSignal, string]> = [["constant", "Constant"], ["sinus", "Sinusoïdal"], ["triangle", "Triangulaire"], ["carre", "Carré"], ["dent", "Dents de scie"]];

const SCOPE_W = 520;
const SCOPE_H = 416;
const CX = SCOPE_W / 10;
const CY = SCOPE_H / 8;

/** Module 6 — oscillographe : tube (qualitatif), balayage en dents de scie, signal sur un écran 10 × 8 divisions. */
export default function Oscillographe({ init }: { init?: Preset }) {
  const [vue, setVue] = useState<Vue>(str(init, "vue", "signal"));
  const [modele, setModele] = useState<Modele>(str(init, "modele", "calibre"));
  const [type, setType] = useState<TypeSignal>(str(init, "type", "sinus"));
  const [offset, setOffset] = useState(num(init, "offset", 0));
  const [Um, setUm] = useState(num(init, "Um", 4));
  const [f, setF] = useState(num(init, "f", 200));
  const [phi, setPhi] = useState(num(init, "phi", 0));
  const [SY, setSY] = useState(num(init, "SY", -0.25)); // mm/V
  const [cy, setCy] = useState(num(init, "cy", 2)); // V/div ou mm/div
  const [ct, setCt] = useState(num(init, "ct", 1)); // ms/div
  const [pos, setPos] = useState(num(init, "pos", 0));
  const [inv, setInv] = useState(false);
  const [sync, setSync] = useState(true);
  const [grille, setGrille] = useState(true);
  const [curs, setCurs] = useState(false);
  const [constr, setConstr] = useState(false);
  const [c1, setC1] = useState(-2);
  const [c2, setC2] = useState(2);
  const [v1, setV1] = useState(-1);
  const [v2, setV2] = useState(1);
  const [Tb, setTb] = useState(num(init, "Tb", 4)); // ms
  const [retour, setRetour] = useState(0.1);
  const [UdTube, setUdTube] = useState(num(init, "UdTube", 20));
  const h = useHorloge(DUREE_ANIM);
  const arr = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); h.arreter(); };

  const phys = modele === "physique";
  const signal: Signal = { type, offset, Um, f, phi };
  // Représentation : en modèle physique, le signal est converti en mm par Y = S_Y·U_d ; en modèle calibré, il reste en volts.
  const k = phys ? SY : 1;
  const sig2: Signal = { ...signal, offset: offset * k, Um: Math.abs(Um * k) };
  const reg: ReglageScope = { voltsParDiv: cy, tempsParDiv: ct * 1e-3, position: pos, inverse: inv, nx: 10, ny: 8 };
  const mes = mesuresScope(sig2, reg);
  const T = periode(signal);
  const unY = phys ? "mm" : "V";
  const calibreInvalide = !(cy > 0) || !(ct > 0);

  // Origine du balayage : synchronisé = démarre à la phase 0 ; libre = départ décalé selon l'animation.
  const t0 = sync ? -phi / (2 * Math.PI * Math.max(f, 1e-12)) : h.t * 0.137 * (T ?? 1e-3);
  const tEcran = 10 * ct * 1e-3;
  const fractionTrace = constr ? Math.min(1, Math.max(0, h.t / DUREE_ANIM)) : 1;
  const N = 500;
  const pointsTrace = (): string[] => {
    // Segments continus, coupés quand le spot sort de l'écran (|y| > 4 div).
    const segs: string[][] = [[]];
    for (let i = 0; i <= N * fractionTrace; i++) {
      const tt = (tEcran * i) / N;
      const u = valeurSignal(signal, t0 + tt);
      const dy = divisionsVerticales(k * u, reg);
      if (!Number.isFinite(dy) || Math.abs(dy) > 4) {
        if (segs[segs.length - 1].length) segs.push([]);
        continue;
      }
      segs[segs.length - 1].push(`${(tt / tEcran) * SCOPE_W},${SCOPE_H / 2 - dy * CY}`);
    }
    return segs.filter((s) => s.length > 1).map((s) => s.join(" "));
  };
  const traces = calibreInvalide ? [] : pointsTrace();
  const spotOk = !calibreInvalide;
  const spot = (() => {
    const tt = tEcran * fractionTrace;
    const dy = divisionsVerticales(k * valeurSignal(signal, t0 + tt), reg);
    return { x: (tt / tEcran) * SCOPE_W, y: SCOPE_H / 2 - dy * CY, vis: Number.isFinite(dy) && Math.abs(dy) <= 4 };
  })();

  const grilleSvg = grille && (
    <g stroke="#2f5a43" strokeWidth={1} opacity={0.75}>
      {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={i * CX} y1={0} x2={i * CX} y2={SCOPE_H} />)}
      {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * CY} x2={SCOPE_W} y2={i * CY} />)}
      {Array.from({ length: 50 }, (_, i) => <line key={`tx${i}`} x1={(i + 1) * (CX / 5)} y1={SCOPE_H / 2 - 4} x2={(i + 1) * (CX / 5)} y2={SCOPE_H / 2 + 4} />)}
    </g>
  );

  const ecranScope = (
    <Panneau titre={vue === "signal" ? `Écran virtuel 10 × 8 divisions · ${fmt(cy)} ${unY}/div · ${fmt(ct)} ms/div` : "Écran"}>
      <svg viewBox={`-6 -6 ${SCOPE_W + 12} ${SCOPE_H + 12}`} role="img" aria-label={`Écran d'oscilloscope : ${mes.ny !== null ? `amplitude ${fmt(mes.ny)} divisions` : "signal constant"}`} className="mx-auto block h-auto w-full max-w-[560px] select-none rounded-xl border-4 border-slate-500 bg-[#04120a]">
        <rect x={0} y={0} width={SCOPE_W} height={SCOPE_H} fill="#04120a" />
        {grilleSvg}
        <clipPath id="clip-scope"><rect x={0} y={0} width={SCOPE_W} height={SCOPE_H} /></clipPath>
        <g clipPath="url(#clip-scope)">
          {traces.map((t, i) => <polyline key={i} points={t} fill="none" stroke="#7CFFB2" strokeWidth={2.6} />)}
          {spotOk && spot.vis && constr && h.t > 0 && <circle cx={spot.x} cy={spot.y} r={5} fill="#ffffff" stroke="#7CFFB2" strokeWidth={2} />}
          {curs && (
            <g stroke="#FDE68A" strokeWidth={1.6} strokeDasharray="6 4">
              <line x1={(c1 + 5) * CX} y1={0} x2={(c1 + 5) * CX} y2={SCOPE_H} />
              <line x1={(c2 + 5) * CX} y1={0} x2={(c2 + 5) * CX} y2={SCOPE_H} />
              <line x1={0} y1={SCOPE_H / 2 - v1 * CY} x2={SCOPE_W} y2={SCOPE_H / 2 - v1 * CY} />
              <line x1={0} y1={SCOPE_H / 2 - v2 * CY} x2={SCOPE_W} y2={SCOPE_H / 2 - v2 * CY} />
            </g>
          )}
        </g>
        {calibreInvalide && <text x={SCOPE_W / 2} y={SCOPE_H / 2} textAnchor="middle" fontSize={18} fill="#FCA5A5">Calibres invalides</text>}
      </svg>
      <p className="m-0 text-xs text-fh-ardoise/70">Écran vert sur fond sombre : la trace est tracée avec une teinte claire et un trait épais, indépendamment du thème de la page.</p>
    </Panneau>
  );

  // --- Vue tube (qualitatif) ---------------------------------------------------------------------------------------------
  const yTube = Math.max(-1, Math.min(1, (SY * UdTube) / 20)); // déflexion qualitative normalisée
  const tube = (
    <Panneau titre="Le tube : canon, plaques de déviation, écran (schéma qualitatif)">
      <svg viewBox="0 0 560 240" role="img" aria-label="Tube cathodique : un canon à électrons, deux paires de plaques de déviation et un écran" className="mx-auto block h-auto w-full max-w-[600px] select-none rounded-xl border border-[#dbe7ff] bg-white">
        <rect x={20} y={90} width={60} height={60} rx={6} fill="#E2E8F0" stroke={COL.gris} strokeWidth={2} />
        <text x={50} y={125} textAnchor="middle" fontSize={12} fontWeight={700} fill={COL.profond}>canon</text>
        <line x1={160} y1={82} x2={260} y2={82} stroke={COL.gris} strokeWidth={6} />
        <line x1={160} y1={158} x2={260} y2={158} stroke={COL.gris} strokeWidth={6} />
        <text x={210} y={72} textAnchor="middle" fontSize={12} fontWeight={700} fill={COL.gris}>plaques Y</text>
        <line x1={290} y1={100} x2={290} y2={140} stroke={COL.gris} strokeWidth={6} />
        <text x={290} y={92} textAnchor="middle" fontSize={11} fill={COL.gris}>plaques X</text>
        <line x1={500} y1={20} x2={500} y2={220} stroke={COL.profond} strokeWidth={6} />
        <text x={500} y={14} textAnchor="middle" fontSize={12} fontWeight={700} fill={COL.profond}>écran</text>
        <line x1={80} y1={120} x2={260} y2={120} stroke={COL.dehors} strokeWidth={3} />
        <polyline points={`260,120 ${260 + 30},${120 - yTube * 12} 500,${120 - yTube * 90}`} fill="none" stroke={COL.dehors} strokeWidth={3} />
        <circle cx={500} cy={120 - yTube * 90} r={6} fill={COL.force} stroke="#fff" strokeWidth={2} />
        <text x={490} y={Math.min(215, Math.max(30, 120 - yTube * 90 - 12))} textAnchor="end" fontSize={12} fontWeight={700} fill={COL.force}>spot</text>
        {UdTube !== 0 && SY !== 0 && <FlechePx x1={228} y1={yTube > 0 ? 150 : 90} x2={228} y2={yTube > 0 ? 92 : 148} couleur={COL.champ} epaisseur={2.4} pointille />}
      </svg>
      <p className="m-0 text-xs text-fh-ardoise/70">Les plaques Y dévient le faisceau verticalement, les plaques X horizontalement. Schéma qualitatif : les proportions ne sont pas à l&apos;échelle.</p>
    </Panneau>
  );

  // --- Vue balayage ----------------------------------------------------------------------------------------------------------
  const bal = balayage(h.t / DUREE_ANIM * 3 * 1, 1, retour);
  const nb = 120;
  const balayageVue = (
    <Panneau titre="Balayage : tension en dents de scie sur les plaques X">
      <svg viewBox="0 0 560 220" role="img" aria-label="Tension de balayage en dents de scie avec retour non nul et spot sur l'écran" className="mx-auto block h-auto w-full max-w-[600px] select-none rounded-xl border border-[#dbe7ff] bg-white">
        <line x1={30} y1={170} x2={540} y2={170} stroke={COL.gris} strokeWidth={1.4} />
        <line x1={30} y1={20} x2={30} y2={180} stroke={COL.gris} strokeWidth={1.4} />
        <polyline fill="none" stroke={COL.dedans} strokeWidth={3} points={Array.from({ length: nb + 1 }, (_, i) => {
          const tt = (i / nb) * 3;
          const b = balayage(tt, 1, retour);
          return `${30 + (tt / 3) * 500},${170 - b.pos * 120}`;
        }).join(" ")} />
        <text x={540} y={188} textAnchor="end" fontSize={12} fill={COL.gris}>t (T_b = {fmt(Tb)} ms par balayage)</text>
        <text x={36} y={32} fontSize={12} fill={COL.gris}>U_x</text>
        <rect x={60} y={196} width={440} height={14} fill="#04120a" stroke={COL.gris} />
        <circle cx={60 + bal.pos * 440} cy={203} r={bal.eteint ? 3 : 6} fill={bal.eteint ? "#64748b" : "#7CFFB2"} stroke="#fff" strokeWidth={1} />
        <text x={500} y={216} textAnchor="end" fontSize={11} fill={bal.eteint ? COL.rouge : COL.dehors} fontWeight={700}>{bal.eteint ? "retour : faisceau éteint" : "aller : faisceau visible"}</text>
      </svg>
      <p className="m-0 text-xs text-fh-ardoise/70">Montée linéaire = le spot avance à vitesse constante (le temps devient une longueur). Le retour est rapide mais non nul ; le faisceau est éteint pendant ce retour pour ne pas tracer.</p>
    </Panneau>
  );

  const commandes = <Commandes h={h} duree={DUREE_ANIM} pas={DUREE_ANIM / 40} onReinitialiser={() => { h.arreter(); h.setVitesse(1); }} libelleTemps="Temps d'animation" />;
  const nbrDiv = (v: number, nom: string) => `${nom} = ${fmt(v)} div`;

  const parametres = (
    <Repliable titre="Réglages">
      <div role="group" aria-label="Vue" className="flex flex-wrap gap-2">
        <Choix actif={vue === "tube"} onClick={() => arr(setVue)("tube")}>Tube</Choix>
        <Choix actif={vue === "balayage"} onClick={() => arr(setVue)("balayage")}>Balayage</Choix>
        <Choix actif={vue === "signal"} onClick={() => arr(setVue)("signal")}>Signal</Choix>
      </div>
      {vue === "tube" && (
        <>
          <Curseur etiquette="Tension U_d sur les plaques Y" valeur={UdTube} min={-60} max={60} pas={1} decimales={0} unite="V" onChange={setUdTube} />
          <Curseur etiquette="Sensibilité S_Y (peut être négative)" valeur={SY} min={-1} max={1} pas={0.05} decimales={2} unite="mm/V" onChange={setSY} />
          <p className="m-0 text-xs text-fh-ardoise/70">Déviation du spot Y = S_Y·U_d = {fmt(SY * UdTube)} mm (modèle physique du tube).</p>
        </>
      )}
      {vue === "balayage" && (
        <>
          <Curseur etiquette="Période de balayage T_b" valeur={Tb} min={0.5} max={20} pas={0.5} decimales={1} unite="ms" onChange={setTb} />
          <Curseur etiquette="Fraction de retour" valeur={retour} min={0.02} max={0.4} pas={0.01} decimales={2} onChange={setRetour} />
        </>
      )}
      {vue === "signal" && (
        <>
          <div role="group" aria-label="Modèle de lecture" className="flex flex-wrap gap-2">
            <Choix actif={!phys} onClick={() => arr(setModele)("calibre")}>Oscilloscope calibré (V/div)</Choix>
            <Choix actif={phys} onClick={() => arr(setModele)("physique")}>Déviation physique Y = S_Y·U_d (mm)</Choix>
          </div>
          <p className="m-0 text-xs text-fh-ardoise/70">{phys ? "Modèle physique : le spot est dévié de Y = S_Y·U_d (en mm) ; le réglage vertical est en mm/div." : "Oscilloscope calibré : la lecture se fait directement en volts avec le calibre V/div ; S_Y n'intervient pas."}</p>
          <div role="group" aria-label="Forme du signal" className="flex flex-wrap gap-2">
            {TYPES.map(([t, l]) => <Choix key={t} actif={type === t} onClick={() => arr(setType)(t)}>{l}</Choix>)}
          </div>
          <Curseur etiquette="Composante continue (offset)" valeur={offset} min={-10} max={10} pas={0.5} decimales={1} unite="V" onChange={arr(setOffset)} />
          {type !== "constant" && (
            <>
              <Curseur etiquette="Tension maximale U_m" valeur={Um} min={0} max={30} pas={0.5} decimales={1} unite="V" onChange={arr(setUm)} />
              <CurseurLog etiquette="Fréquence f" valeur={f} minExp={0} maxExp={4} unite="Hz" onChange={arr(setF)} />
              <Curseur etiquette="Phase initiale φ" valeur={phi} min={-Math.PI} max={Math.PI} pas={0.05} decimales={2} unite="rad" onChange={arr(setPhi)} />
            </>
          )}
          {phys && <Curseur etiquette="Sensibilité S_Y (peut être négative)" valeur={SY} min={-1} max={1} pas={0.05} decimales={2} unite="mm/V" onChange={arr(setSY)} />}
          <Curseur etiquette={`Calibre vertical (${unY}/div)`} valeur={cy} min={0.1} max={50} pas={0.1} decimales={1} unite={`${unY}/div`} onChange={arr(setCy)} />
          <Curseur etiquette="Base de temps" valeur={ct} min={0.05} max={50} pas={0.05} decimales={2} unite="ms/div" onChange={arr(setCt)} />
          <Curseur etiquette="Position verticale" valeur={pos} min={-4} max={4} pas={0.1} decimales={1} unite="div" onChange={arr(setPos)} />
          <div className="flex flex-wrap gap-x-4">
            <Case etiquette="Inverser (INV)" coche={inv} onChange={arr(setInv)} />
            <Case etiquette="Synchronisation" coche={sync} onChange={arr(setSync)} />
            <Case etiquette="Grille" coche={grille} onChange={setGrille} />
            <Case etiquette="Curseurs de mesure" coche={curs} onChange={setCurs} />
            <Case etiquette="Construction progressive (utilise Lecture)" coche={constr} onChange={(v) => { setConstr(v); h.arreter(); }} />
          </div>
          {curs && (
            <div className="grid gap-2 sm:grid-cols-2">
              <Curseur etiquette="Curseur t₁" valeur={c1} min={-5} max={5} pas={0.1} decimales={1} unite="div" onChange={setC1} />
              <Curseur etiquette="Curseur t₂" valeur={c2} min={-5} max={5} pas={0.1} decimales={1} unite="div" onChange={setC2} />
              <Curseur etiquette="Curseur V₁" valeur={v1} min={-4} max={4} pas={0.1} decimales={1} unite="div" onChange={setV1} />
              <Curseur etiquette="Curseur V₂" valeur={v2} min={-4} max={4} pas={0.1} decimales={1} unite="div" onChange={setV2} />
            </div>
          )}
        </>
      )}
      <Bouton onClick={() => { setVue("signal"); setModele("calibre"); setType("sinus"); setOffset(0); setUm(4); setF(200); setPhi(0); setCy(2); setCt(1); setPos(0); setInv(false); setSync(true); setCurs(false); h.arreter(); }}>Réinitialiser</Bouton>
    </Repliable>
  );

  const resultats = (
    <Panneau titre="Mesures" ton="resultat">
      {vue !== "signal" && <p className="m-0 text-sm text-fh-ardoise">Passe en vue « Signal » pour lire une tension et une période sur l&apos;écran virtuel.</p>}
      {vue === "signal" && (
        <>
          {calibreInvalide && <Alerte ton="erreur">les calibres doivent être strictement positifs.</Alerte>}
          {mes.messages.map((m) => <Alerte key={m} ton="avert">{m}</Alerte>)}
          {type === "constant" ? (
            <div className="grid grid-cols-2 gap-2">
              <Valeur etiquette="Tension constante">{fmt(offset)} V</Valeur>
              <Valeur etiquette="Décalage vertical">{fmt(divisionsVerticales(k * offset, reg))} div</Valeur>
              <Valeur etiquette="Période, fréquence">aucune (signal constant)</Valeur>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Valeur etiquette={nbrDiv(mes.ny ?? NaN, "n_y")}>{phys ? "Y_m = n_y × C_Y" : "U_m = n_y × C_Y"} = {mes.Um !== null ? `${fmt(mes.Um)} ${unY}` : "hors écran"}</Valeur>
              <Valeur etiquette="Crête à crête">{fmt(mes.Upp ?? NaN)} {unY}</Valeur>
              <Valeur etiquette={nbrDiv(mes.nx ?? NaN, "n_x")}>T = n_x × C_t = {mes.T !== null ? `${fmt(mes.T * 1000)} ms` : "—"}</Valeur>
              <Valeur etiquette="Fréquence f = 1/T">{mes.f !== null ? `${fmt(mes.f)} Hz` : "—"}</Valeur>
              <Valeur etiquette="Périodes visibles">{mes.periodesVisibles !== null ? fmt(mes.periodesVisibles) : "—"}</Valeur>
              {phys && <Valeur etiquette="U_m sur le circuit">{fmt(Um)} V (Y_m = |S_Y|·U_m = {fmt(Math.abs(SY) * Um)} mm)</Valeur>}
            </div>
          )}
          {curs && (
            <div className="grid grid-cols-2 gap-2">
              <Valeur etiquette="Δt entre curseurs">{fmt(Math.abs(c2 - c1) * ct)} ms</Valeur>
              <Valeur etiquette="1 / Δt">{Math.abs(c2 - c1) > 0 ? `${fmt(1000 / (Math.abs(c2 - c1) * ct))} Hz` : "—"}</Valeur>
              <Valeur etiquette={`ΔV entre curseurs`}>{fmt(Math.abs(v2 - v1) * cy)} {unY}</Valeur>
            </div>
          )}
          <Tex bloc expr={phys ? `Y=S_Y\\,U_d,\\qquad Y_m=n_y\\,C_Y,\\qquad T=n_x\\,C_t` : `U_m=n_y\\,C_Y,\\qquad T=n_x\\,C_t,\\qquad f=\\dfrac1T`} />
          <p className="m-0 text-xs text-fh-ardoise/70">Changer les calibres modifie seulement la représentation : la tension, la période et la fréquence du signal restent les mêmes.</p>
        </>
      )}
    </Panneau>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Comprendre comment un tube à déviation électrostatique affiche une tension en fonction du temps, et lire une amplitude et une période sur l&apos;écran.</Objectif>
      <MiseEnPage simulation={vue === "tube" ? tube : vue === "balayage" ? balayageVue : ecranScope} commandes={vue === "tube" ? undefined : commandes} parametres={parametres} resultats={resultats} />
    </div>
  );
}
