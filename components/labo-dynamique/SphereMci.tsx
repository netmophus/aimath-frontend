"use client";

import { useMemo, useState } from "react";
import { IconBallBasketball } from "@tabler/icons-react";

import {
  PERTURBATION_DEFAUT,
  SPHERE_MCI_DEFAUT,
  deg,
  detachementSphere,
  ecartEnergieMci,
  etatSphereMciA,
  rad,
  simulerSphereMci,
  sphereAccNormale,
  sphereAccTangentielle,
  sphereEnergieCinetique,
  sphereEnergiePotentielle,
  sphereHauteurDescendue,
  sphereReaction,
  sphereVitesse2,
  vitesseInitialeMax,
  type ParamsSphereMci,
} from "@/lib/dynamiqueMci";
import { activitesSphereMci } from "@/lib/dynamiqueMciActivites";
import { Curseur, Interrupteur, Legende, Pastille, Tex, Valeur, Vecteur, fmt, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, CourbeParametrique, type ColonneReleve, type LigneReleve } from "./experience";

const SCENARIOS: Array<{ id: string; libelle: string; params: ParamsSphereMci }> = [
  { id: "sujet", libelle: "Sujet d'examen (3 m/s)", params: { m: 0.6, R: 4.5, g: 10, v0: 3 } },
  { id: "classique", libelle: "Cas classique (v₀ ≈ 0)", params: { m: 1, R: 3, g: 10, v0: 0 } },
  { id: "limite", libelle: "Contact limite (v₀ = √gR)", params: { m: 0.6, R: 4.5, g: 10, v0: Math.sqrt(45) } },
];
const COLONNES: ColonneReleve[] = [
  { id: "theta", etiquette: "θ", unite: "°", decimales: 2 },
  { id: "v", etiquette: "v", unite: "m/s", decimales: 3 },
  { id: "N", etiquette: "N", unite: "N", decimales: 3 },
  { id: "h", etiquette: "h", unite: "m", decimales: 3 },
];
const ETIQUETTES: Record<string, string> = { m: "m = {v} kg", R: "R = {v} m", v0: "v₀ = {v} m/s", g: "g = {v} m/s²" };
const H = 380;

interface Opts { construction: boolean; forces: boolean; vitesse: boolean; frenet: boolean; acceleration: boolean; trajectoire: boolean }

function Scene({ W, p, thetaRad, v, N, thetaD, o, kF, kV, kA, aT, aN }: { W: number; p: ParamsSphereMci; thetaRad: number; v: number; N: number; thetaD: number | null; o: Opts; kF: number; kV: number; kA: number; aT: number; aN: number }) {
  const r = Math.min((W - 90) / 2, H - 130);
  const cx = W / 2;
  const cy = H - 28;
  const s = Math.sin(thetaRad);
  const c = Math.cos(thetaRad);
  const M = { x: cx + r * s, y: cy - r * c };
  const A = { x: cx, y: cy - r };
  const P = p.m * p.g;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Solide de ${fmt(p.m, 2)} kg sur une sphère de rayon ${fmt(p.R, 2)} m, angle θ = ${fmt(deg(thetaRad), 1)}°, vitesse ${fmt(v, 2)} m/s, réaction normale ${fmt(N, 2)} N`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <path d={`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} L${cx + r} ${cy + 18} L${cx - r} ${cy + 18}Z`} fill="#e7eefc" stroke="#334155" strokeWidth={2.4} />
      {o.construction && (
        <g>
          <line x1={cx} y1={cy} x2={cx} y2={A.y - 26} stroke={CS.gris} strokeWidth={1.6} strokeDasharray="6 5" />
          <line x1={cx} y1={cy} x2={M.x} y2={M.y} stroke={CS.gris} strokeWidth={1.6} />
          <circle cx={cx} cy={cy} r={4} fill="#334155" />
          <text x={cx - 12} y={cy - 8} fontSize={14} fontWeight={700} fill="#334155" textAnchor="end">O</text>
          <text x={A.x - 14} y={A.y - 10} fontSize={14} fontWeight={700} fill="#334155" textAnchor="end">A</text>
          {thetaRad > 0.02 && (
            <>
              <path d={`M${cx} ${cy - 46} A46 46 0 0 1 ${cx + 46 * s} ${cy - 46 * c}`} fill="none" stroke={CS.angle} strokeWidth={2.2} />
              <text x={cx + 56 * Math.sin(thetaRad / 2)} y={cy - 56 * Math.cos(thetaRad / 2) + 4} fontSize={14} fontWeight={700} fill={CS.angle}>θ = {fmt(deg(thetaRad), 1)}°</text>
              <line x1={A.x} y1={A.y} x2={cx + r + 22} y2={A.y} stroke={CS.gris} strokeWidth={1.2} strokeDasharray="4 4" />
              <line x1={cx + r + 22} y1={A.y} x2={cx + r + 22} y2={M.y} stroke={CS.profond} strokeWidth={2.2} />
              <text x={cx + r + 28} y={(A.y + M.y) / 2 + 4} fontSize={14} fontWeight={700} fill={CS.profond}>h</text>
            </>
          )}
        </g>
      )}
      {thetaD !== null && thetaD > 0 && (
        <g>
          <circle cx={cx + r * Math.sin(thetaD)} cy={cy - r * Math.cos(thetaD)} r={7} fill="none" stroke={CS.alerte} strokeWidth={2.4} />
          <text x={cx + r * Math.sin(thetaD) + 12} y={cy - r * Math.cos(thetaD) - 10} fontSize={13} fontWeight={700} fill={CS.alerte}>N = 0 (θd = {fmt(deg(thetaD), 2)}°)</text>
        </g>
      )}
      <circle cx={M.x} cy={M.y} r={9} fill="#3b82f6" stroke="#fff" strokeWidth={2} />
      {o.forces && (
        <g>
          <Vecteur x={M.x} y={M.y} dx={0} dy={P * kF} couleur={CS.poids} symbole="P" />
          {N > 1e-9 && <Vecteur x={M.x} y={M.y} dx={s * N * kF} dy={-c * N * kF} couleur={CS.normale} symbole="N" />}
        </g>
      )}
      {o.vitesse && <Vecteur x={M.x} y={M.y} dx={c * v * kV} dy={s * v * kV} couleur={CS.vitesse} symbole="v" />}
      {o.acceleration && (
        <g>
          <Vecteur x={M.x} y={M.y} dx={c * aT * kA} dy={s * aT * kA} couleur={CS.acceleration} symbole="aT" pointille />
          <Vecteur x={M.x} y={M.y} dx={-s * aN * kA} dy={c * aN * kA} couleur={CS.acceleration} symbole="aN" pointille />
        </g>
      )}
      {o.frenet && (
        <g>
          <Vecteur x={M.x} y={M.y} dx={c * 38} dy={s * 38} couleur={CS.angle} symbole="τ" taille={13} />
          <Vecteur x={M.x} y={M.y} dx={-s * 38} dy={c * 38} couleur={CS.angle} symbole="n" taille={13} />
        </g>
      )}
    </svg>
  );
}

export default function SphereMci({ initial = SPHERE_MCI_DEFAUT }: { initial?: ParamsSphereMci }) {
  const [p, setP] = useState<ParamsSphereMci>(initial);
  const [scen, setScen] = useState<string | null>("sujet");
  const [mode, setMode] = useState<"angle" | "temps">("temps");
  const [thetaCur, setThetaCur] = useState(0);
  const [compare, setCompare] = useState(false);
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const [o, setO] = useState<Opts>({ construction: true, forces: true, vitesse: true, frenet: false, acceleration: false, trajectoire: false });
  const vmax = vitesseInitialeMax(p);
  const pe: ParamsSphereMci = { ...p, v0: Math.min(Math.max(p.v0, 0), vmax) };
  const det = useMemo(() => detachementSphere(pe), [pe.m, pe.R, pe.g, pe.v0]); // eslint-disable-line react-hooks/exhaustive-deps
  const tr = useMemo(() => simulerSphereMci(pe), [pe.m, pe.R, pe.g, pe.v0]); // eslint-disable-line react-hooks/exhaustive-deps
  const duree = tr.echantillons.length > 1 ? Math.max(0.5, tr.tD) : 1;
  const h = useHorloge(duree);
  const thetaMax = det.etat === "detache" ? det.thetaD : 0;

  const maj = (m: Partial<ParamsSphereMci>) => {
    setP((q) => ({ ...q, ...m }));
    setScen(null);
    h.arreter();
    setThetaCur(0);
  };
  const choisir = (id: string) => {
    const s = SCENARIOS.find((x) => x.id === id);
    if (!s) return;
    setP(s.params);
    setScen(id);
    h.arreter();
    setThetaCur(0);
  };
  const reprendre = () => choisir("sujet");

  // état affiché
  let theta = 0;
  let v = pe.v0;
  if (mode === "angle") {
    theta = Math.min(thetaCur, thetaMax);
    v = Math.sqrt(sphereVitesse2(pe, theta));
  } else if (tr.echantillons.length > 0) {
    const e = etatSphereMciA(tr, h.t);
    theta = e.theta;
    v = e.v;
  }
  const impossible = det.etat === "impossible";
  const N = impossible ? 0 : Math.max(0, sphereReaction(pe, theta));
  const hh = sphereHauteurDescendue(pe.R, theta);
  const aT = sphereAccTangentielle(pe, theta);
  const aN = sphereAccNormale(pe, theta);
  const Ec = sphereEnergieCinetique(pe, theta);
  const Ep = sphereEnergiePotentielle(pe, theta);
  const fin = !impossible && (det.etat === "immediat" || (mode === "temps" ? h.t >= tr.tD - 1e-9 && tr.tD > 0 : theta >= thetaMax - 1e-9));
  const kF = 80 / (pe.m * pe.g);
  const vTop = Math.sqrt(sphereVitesse2(pe, thetaMax || Math.PI / 4));
  const kV = 70 / Math.max(vTop, 1);
  const aMax = Math.max(pe.g, 1);
  const kA = 70 / aMax;
  const classique = { ...pe, v0: 0 };
  const detCl = detachementSphere(classique);
  const maxDeg = Math.max(deg(det.thetaD), compare ? deg(detCl.thetaD) : 0, 5);

  const releve = () => {
    if (lignes.length >= MAX_RELEVES) return;
    setLignes((l) => [...l, { theta: deg(theta), v, N, h: hh }]);
  };

  const etapes = [
    { titre: "Système et référentiel", contenu: <p>Le solide de masse m = {fmt(pe.m, 2)} kg, assimilé à un point matériel, glisse sans frottement sur la face extérieure d&apos;une sphère fixe de rayon R = {fmt(pe.R, 2)} m, dans le référentiel terrestre supposé galiléen. Il part du sommet A avec la vitesse horizontale v₀ = {fmt(pe.v0, 2)} m/s.</p> },
    { titre: "Altitude et énergie cinétique", contenu: <><Tex bloc expr={String.raw`h = R(1-\cos\theta)\qquad v^2 = v_0^2 + 2gR(1-\cos\theta)`} /><Tex bloc expr={String.raw`v^2 = ${fmt(pe.v0 * pe.v0, 3)} + ${fmt(2 * pe.g * pe.R, 3)}\,(1-\cos ${fmt(deg(theta), 2)}^\circ) = ${fmt(v * v, 3)}\ \text{m}^2/\text{s}^2`} /></> },
    { titre: "Théorème du centre d'inertie dans le repère de Frenet", contenu: <><Tex bloc expr={String.raw`a_T = g\sin\theta\qquad mg\cos\theta - N = m\dfrac{v^2}{R}`} /><p>Le vecteur tangent τ est dans le sens du mouvement ; le vecteur normal n est dirigé vers le centre O. La réaction N est dirigée vers l&apos;extérieur.</p></> },
    { titre: "Réaction normale", contenu: <><Tex bloc expr={String.raw`N(\theta) = mg(3\cos\theta - 2) - \dfrac{m v_0^2}{R}`} /><Tex bloc expr={String.raw`N = ${fmt(pe.m * pe.g, 3)}\,(3\cos ${fmt(deg(theta), 2)}^\circ - 2) - ${fmt((pe.m * pe.v0 * pe.v0) / pe.R, 3)} = ${fmt(sphereReaction(pe, theta), 3)}\ \text{N}`} /></> },
    {
      titre: "Perte de contact",
      contenu: impossible ? <p>v₀ dépasse √(gR) = {fmt(vmax, 3)} m/s : N₀ = mg − mv₀²/R serait négative, le contact initial est impossible.</p> : (
        <>
          <Tex bloc expr={String.raw`N=0 \Rightarrow \cos\theta_d = \dfrac13\left(2+\dfrac{v_0^2}{gR}\right) = ${fmt(det.cosD, 5)}`} />
          <p>θd = <b>{fmt(deg(det.thetaD), 2)}°</b>, vd = √(gR cos θd) = <b>{fmt(det.vD, 3)} m/s</b>, hd = <b>{fmt(det.hD, 3)} m</b>. Au-delà de θd, la réaction négative n&apos;a pas de sens physique : les équations du mouvement circulaire en contact ne sont plus applicables.</p>
        </>
      ),
    },
  ];

  return (
    <CadreExperience
      titre="Glissement sur une sphère"
      icone={<IconBallBasketball size={20} aria-hidden="true" className="text-rose-600" />}
      principe={<>La réaction normale <b>N = mg(3 cos θ − 2) − mv₀²/R</b> diminue pendant la descente. Le solide quitte la sphère lorsque N = 0, à cos θd = (2 + v₀²/(gR))/3.</>}
      scene={
        <>
          <div role="group" aria-label="Mode d'étude" className="flex flex-wrap gap-2">
            <Pastille actif={mode === "angle"} onClick={() => { setMode("angle"); h.pause(); setThetaCur(Math.min(theta, thetaMax)); }}>Étude angulaire</Pastille>
            <Pastille actif={mode === "temps"} onClick={() => setMode("temps")}>Animation temporelle</Pastille>
          </div>
          <ZoneScene>{(W) => <Scene W={W} p={pe} thetaRad={theta} v={v} N={N} thetaD={det.etat === "detache" ? det.thetaD : null} o={o} kF={kF} kV={kV} kA={kA} aT={aT} aN={aN} />}</ZoneScene>
          <Legende elements={[
            ...(o.forces ? [{ symbole: "P", libelle: "poids", couleur: CS.poids }, { symbole: "N", libelle: "réaction normale (vers l'extérieur)", couleur: CS.normale }] : []),
            ...(o.vitesse ? [{ symbole: "v", libelle: "vitesse (tangente)", couleur: CS.vitesse }] : []),
            ...(o.frenet ? [{ symbole: "τ", libelle: "vecteur tangent de Frenet", couleur: CS.angle }, { symbole: "n", libelle: "vecteur normal de Frenet (vers O)", couleur: CS.angle }] : []),
            ...(o.acceleration ? [{ symbole: "aT, aN", libelle: "accélérations tangentielle et normale", couleur: CS.acceleration }] : []),
          ]} />
          <Echelles items={[
            ...(o.forces ? [{ k: kF, unite: "N", couleur: CS.poids, libelle: "Forces" }] : []),
            ...(o.vitesse ? [{ k: kV, unite: "m/s", couleur: CS.vitesse, libelle: "Vitesse" }] : []),
            ...(o.acceleration ? [{ k: kA, unite: "m/s²", couleur: CS.acceleration, libelle: "Accélération" }] : []),
          ]} />
          {mode === "angle" && !impossible && (
            <Curseur etiquette="Angle θ (limité au domaine de contact)" valeur={Math.min(deg(thetaCur), deg(thetaMax))} min={0} max={Math.max(deg(thetaMax), 0.01)} pas={0.1} decimales={2} unite="°" onChange={(d) => setThetaCur(Math.min(rad(d), thetaMax))} />
          )}
        </>
      }
      commandes={mode === "temps" ? <CommandesLecture h={h} duree={duree} onReinitialiser={() => { h.arreter(); }} /> : <p className="text-sm text-fh-ardoise">Déplace le curseur de l&apos;angle pour lire v, N et les accélérations à chaque position.</p>}
      scenarios={SCENARIOS.map(({ id, libelle }) => ({ id, libelle }))}
      scenarioActif={scen}
      onScenario={choisir}
      onReprendre={reprendre}
      alerte={
        impossible ? (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">Contact initial impossible : v₀ = {fmt(pe.v0, 2)} m/s dépasse √(gR) = {fmt(vmax, 2)} m/s (N₀ serait négative). Aucun mouvement en contact n&apos;est simulé ; diminue v₀.</p>
        ) : fin ? (
          <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">Le solide perd le contact avec la sphère. Les équations du mouvement circulaire sur le support ne sont plus applicables.</p>
        ) : pe.v0 === 0 && mode === "temps" ? (
          <p role="note" className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900">Au sommet exact, un solide au repos est en équilibre instable : pour l&apos;animer, on suppose une très petite perturbation initiale (θ₀ = {fmt(deg(PERTURBATION_DEFAUT), 1)}°). Les valeurs exactes du modèle limite se lisent en étude angulaire.</p>
        ) : undefined
      }
      parametres={
        <>
          <Curseur etiquette="Masse m" valeur={p.m} min={0.1} max={5} pas={0.1} decimales={1} unite="kg" onChange={(x) => maj({ m: x })} />
          <Curseur etiquette="Rayon R" valeur={p.R} min={0.5} max={10} pas={0.1} decimales={1} unite="m" onChange={(x) => maj({ R: x, v0: Math.min(p.v0, Math.sqrt(p.g * x)) })} />
          <Curseur etiquette="Pesanteur g" valeur={p.g} min={9} max={11} pas={0.05} decimales={2} unite="m/s²" onChange={(x) => maj({ g: x, v0: Math.min(p.v0, Math.sqrt(x * p.R)) })} />
          <Curseur etiquette={`Vitesse initiale v₀ (0 à ${fmt(vmax, 2)} m/s)`} valeur={Math.min(p.v0, vmax)} min={0} max={vmax} pas={0.05} decimales={2} unite="m/s" onChange={(x) => maj({ v0: x })} />
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Constructions (O, A, θ, h)" coche={o.construction} onChange={(c) => setO((q) => ({ ...q, construction: c }))} />
          <Interrupteur etiquette="Poids et réaction" coche={o.forces} onChange={(c) => setO((q) => ({ ...q, forces: c }))} />
          <Interrupteur etiquette="Vitesse" coche={o.vitesse} onChange={(c) => setO((q) => ({ ...q, vitesse: c }))} />
          <Interrupteur etiquette="Repère de Frenet" coche={o.frenet} onChange={(c) => setO((q) => ({ ...q, frenet: c }))} />
          <Interrupteur etiquette="Accélérations" coche={o.acceleration} onChange={(c) => setO((q) => ({ ...q, acceleration: c }))} />
          <Interrupteur etiquette="Comparer avec v₀ ≈ 0" coche={compare} onChange={setCompare} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Angle θ">{fmt(deg(theta), 2)}°</Valeur>
          <Valeur etiquette="Diminution d'altitude h">{fmt(hh, 3)} m</Valeur>
          <Valeur etiquette="Vitesse v">{fmt(v, 3)} m/s</Valeur>
          <Valeur etiquette="Réaction normale N">{impossible ? "— (contact impossible)" : `${fmt(N, 3)} N`}</Valeur>
          <Valeur etiquette="Accélération tangentielle g sin θ">{fmt(aT, 3)} m/s²</Valeur>
          <Valeur etiquette="Accélération normale v²/R">{fmt(aN, 3)} m/s²</Valeur>
          <Valeur etiquette="Énergie cinétique Ec">{fmt(Ec, 3)} J</Valeur>
          <Valeur etiquette="Énergie potentielle Ep (origine en A)">{fmt(Ep, 3)} J</Valeur>
          <Valeur etiquette="Réaction initiale N₀">{fmt(det.N0, 3)} N</Valeur>
          <Valeur etiquette="Angle de perte de contact θd">{impossible ? "—" : det.etat === "immediat" ? "0° (immédiat)" : `${fmt(deg(det.thetaD), 2)}°`}</Valeur>
          <Valeur etiquette="Vitesse en θd">{impossible ? "—" : `${fmt(det.vD, 3)} m/s`}</Valeur>
          <Valeur etiquette="Altitude descendue en θd">{impossible ? "—" : `${fmt(det.hD, 3)} m`}</Valeur>
          {compare && <Valeur etiquette="θd du cas classique (v₀ ≈ 0)">{fmt(deg(detCl.thetaD), 2)}°</Valeur>}
          <Valeur etiquette="Contrôle énergie (intégration)">{tr.echantillons.length > 0 ? `${(ecartEnergieMci(pe, tr)).toExponential(1)} (écart relatif)` : "—"}</Valeur>
        </GrilleResultats>
      }
      graphiques={
        impossible ? <p className="text-sm text-fh-ardoise">Aucun graphique : contact initial impossible.</p> : (
          <GrilleGraphiques>
            <CourbeParametrique titre="Vitesse en fonction de l'angle" abscisse="θ (°)" unite="m/s" min={0} max={maxDeg}
              series={[
                { f: (x) => Math.sqrt(sphereVitesse2(pe, rad(x))), couleur: CS.vitesse, libelle: `v(θ), v₀ = ${fmt(pe.v0, 2)} m/s` },
                ...(compare ? [{ f: (x: number) => Math.sqrt(sphereVitesse2(classique, rad(x))), couleur: CS.gris, libelle: "v(θ), v₀ ≈ 0", pointille: true }] : []),
              ]}
              points={[{ x: deg(theta) }]} verticales={det.etat === "detache" ? [{ x: deg(det.thetaD), libelle: "θd" }] : []}
              constantes={`m = ${fmt(pe.m, 2)} kg, R = ${fmt(pe.R, 2)} m, g = ${fmt(pe.g, 2)} m/s²`} />
            <CourbeParametrique titre="Réaction normale en fonction de l'angle" abscisse="θ (°)" unite="N" min={0} max={maxDeg}
              series={[
                { f: (x) => Math.max(0, sphereReaction(pe, rad(x))), couleur: CS.normale, libelle: `N(θ), v₀ = ${fmt(pe.v0, 2)} m/s` },
                ...(compare ? [{ f: (x: number) => Math.max(0, sphereReaction(classique, rad(x))), couleur: CS.forceB, libelle: "N(θ), v₀ ≈ 0", pointille: true }] : []),
              ]}
              points={[{ x: deg(theta), couleur: CS.normale }]} verticales={[...(det.etat === "detache" ? [{ x: deg(det.thetaD), libelle: "N = 0" }] : []), ...(compare && detCl.etat === "detache" ? [{ x: deg(detCl.thetaD), libelle: "N = 0 (v₀ ≈ 0)" }] : [])]}
              constantes="les courbes s'arrêtent à la perte de contact : une réaction négative n'existe pas" />
            <CourbeParametrique titre="Accélérations tangentielle et normale" abscisse="θ (°)" unite="m/s²" min={0} max={maxDeg}
              series={[
                { f: (x) => sphereAccTangentielle(pe, rad(x)), couleur: CS.acceleration, libelle: "aT = g sin θ" },
                { f: (x) => sphereAccNormale(pe, rad(x)), couleur: CS.profond, libelle: "aN = v²/R", pointille: true },
              ]}
              points={[{ x: deg(theta), couleur: CS.acceleration }]} verticales={det.etat === "detache" ? [{ x: deg(det.thetaD), libelle: "θd" }] : []}
              constantes={`m = ${fmt(pe.m, 2)} kg, R = ${fmt(pe.R, 2)} m, v₀ = ${fmt(pe.v0, 2)} m/s`} />
            <CourbeParametrique titre="Énergies (origine de Ep : sommet A)" abscisse="θ (°)" unite="J" min={0} max={maxDeg}
              series={[
                { f: (x) => sphereEnergieCinetique(pe, rad(x)), couleur: CS.vitesse, libelle: "Ec" },
                { f: (x) => sphereEnergiePotentielle(pe, rad(x)), couleur: CS.gris, libelle: "Ep = −mgh" },
                { f: (x) => sphereEnergieCinetique(pe, rad(x)) + sphereEnergiePotentielle(pe, rad(x)), couleur: CS.profond, libelle: "Em = ½mv₀²", pointille: true },
              ]}
              points={[{ x: deg(theta) }]} verticales={det.etat === "detache" ? [{ x: deg(det.thetaD), libelle: "θd" }] : []}
              constantes="Ep = 0 au sommet A, négative en dessous" />
          </GrilleGraphiques>
        )
      }
      releve={<ReleveMesures colonnes={COLONNES} lignes={lignes} onReleve={releve} onEffacer={() => setLignes([])} onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))} aide={<>Relève θ, v et N à plusieurs positions : N diminue et s&apos;annule en θd.</>} />}
      activites={<ActivitesGuidees activites={activitesSphereMci()} appliquer={(r) => { maj(r); setMode("angle"); }} etiquettes={ETIQUETTES} />}
      etapes={etapes}
    />
  );
}
