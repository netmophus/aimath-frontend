"use client";

import { useMemo, useState } from "react";
import { IconRotate360 } from "@tabler/icons-react";

import {
  ALPHA_MAX,
  ALPHA_MIN,
  PENDULE_APP_DEFAUT,
  bilanPendule,
  dureePendule,
  periodeSelonLongueur,
  phasePendule,
  tensionSelonAngle,
  vitesseSelonAngle,
  type ParamsPenduleApp,
} from "@/lib/dynamiqueApplications";
import { activitesPendule } from "@/lib/dynamiqueApplicationsActivites";
import { Curseur, Interrupteur, Legende, Tex, Valeur, Vecteur, elargir, fmt, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, CourbeParametrique, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "./experience";

const COULEUR_ANGLE = CS.angle;

const SCENARIOS: Array<{ id: string; libelle: string; params: Partial<ParamsPenduleApp> }> = [
  { id: "ref", libelle: "L = 0,5 m, α = 30°", params: { m: 0.1, L: 0.5, alpha: 30 } },
  { id: "petit", libelle: "Petit angle (10°)", params: { m: 0.1, L: 0.5, alpha: 10 } },
  { id: "grand", libelle: "Grand angle (70°)", params: { m: 0.1, L: 0.5, alpha: 70 } },
  { id: "long", libelle: "Fil long (2 m)", params: { m: 0.1, L: 2, alpha: 30 } },
  { id: "lourd", libelle: "Masse × 4", params: { m: 0.4, L: 0.5, alpha: 30 } },
];

const COLONNES: ColonneReleve[] = [
  { id: "alpha", etiquette: "α", unite: "°", decimales: 0 },
  { id: "L", etiquette: "L", unite: "m", decimales: 2 },
  { id: "T", etiquette: "T", unite: "N", decimales: 3 },
  { id: "v", etiquette: "v", unite: "m/s", decimales: 3 },
  { id: "Tp", etiquette: "T_p", unite: "s", decimales: 3 },
];

const ETIQUETTES_REGLAGES: Record<string, string> = { m: "m = {v} kg", L: "L = {v} m", alpha: "α = {v}°", g: "g = {v} m/s²" };

interface Opts {
  forces: boolean;
  composantes: boolean;
  vitesse: boolean;
  acceleration: boolean;
}

function Scene({ W, p, t, o, ks }: { W: number; p: ParamsPenduleApp; t: number; o: Opts; ks: { kF: number; kV: number; kA: number } }) {
  const b = bilanPendule(p);
  const large = W >= 560;
  const wB = large ? Math.round(W / 2) : W; // vue latérale
  const hB = large ? 300 : 262;
  const wA = large ? W - wB : W; // vue de dessus
  const hA = large ? 300 : W < 420 ? 230 : 270;
  const H = large ? Math.max(hA, hB) : hA + hB;
  const phi = phasePendule(p, t);
  const alpha = (Math.min(Math.max(p.alpha, ALPHA_MIN), ALPHA_MAX) * Math.PI) / 180;
  // --- vue latérale : plan vertical contenant l'axe et le fil (il tourne avec le solide) ---
  const kS = Math.min((wB - 120) / Math.max(b.R, 0.05), (hB - 120) / Math.max(b.h, 0.05));
  const xAxe = 52;
  const yS = 40;
  const bx = xAxe + b.R * kS;
  const by = yS + b.h * kS;
  const arc = 28;
  // --- vue de dessus ---
  const oxA = large ? wB : 0;
  const oyA = large ? 0 : hB;
  const cx = oxA + wA / 2;
  const cy = oyA + hA / 2 + 8;
  const r = Math.min(wA, hA) / 2 - 40;
  const px = cx + r * Math.cos(phi);
  const py = cy - r * Math.sin(phi);
  const ux = -Math.sin(phi);
  const uy = -Math.cos(phi);
  const nx = -Math.cos(phi);
  const ny = Math.sin(phi);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Pendule conique de ${fmt(p.m, 2)} kg, fil de ${fmt(p.L, 2)} m incliné de ${fmt(p.alpha, 0)} degrés ; rayon ${fmt(b.R, 2)} m, tension ${fmt(b.T, 2)} N, vitesse ${fmt(b.v, 2)} m/s, période ${fmt(b.periode, 2)} s ; à t = ${fmt(t)} s`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={12} y={20} fontSize={14} fontWeight={700} fill={CS.profond}>
        Vue latérale · t = {fmt(t)} s
      </text>
      {/* vue latérale */}
      <line x1={xAxe} y1={yS - 14} x2={xAxe} y2={by + 30} stroke="#94a3b8" strokeWidth={1.6} strokeDasharray="6 5" />
      <line x1={xAxe - 22} y1={yS} x2={xAxe + 22} y2={yS} stroke="#334155" strokeWidth={4} strokeLinecap="round" />
      <text x={xAxe + 8} y={yS - 6} fontSize={13} fontWeight={700} fill="#475569">
        S
      </text>
      <line x1={xAxe} y1={by} x2={bx} y2={by} stroke="#64748b" strokeWidth={1.4} strokeDasharray="4 4" />
      <text x={xAxe + (bx - xAxe) / 2} y={by - 6} fontSize={13} fill="#475569" textAnchor="middle">
        R = {fmt(b.R, 2)} m
      </text>
      <line x1={xAxe} y1={yS} x2={bx} y2={by} stroke="#334155" strokeWidth={2.4} />
      <path d={`M${xAxe} ${yS + arc} A ${arc} ${arc} 0 0 0 ${xAxe + arc * Math.sin(alpha)} ${yS + arc * Math.cos(alpha)}`} fill="none" stroke={COULEUR_ANGLE} strokeWidth={2.2} />
      <text x={xAxe + 6} y={yS + arc + 16} fontSize={13} fontWeight={700} fill={COULEUR_ANGLE}>
        α = {fmt(p.alpha, 0)}°
      </text>
      <circle cx={bx} cy={by} r={9} fill="#2563EB" stroke="#fff" strokeWidth={2} />
      {o.forces && (
        <g>
          <Vecteur x={bx} y={by} dx={0} dy={b.P * ks.kF} couleur={CS.poids} symbole="P" />
          <Vecteur x={bx} y={by} dx={(xAxe - bx) * ((b.T * ks.kF) / Math.hypot(bx - xAxe, by - yS))} dy={(yS - by) * ((b.T * ks.kF) / Math.hypot(bx - xAxe, by - yS))} couleur={CS.tension} symbole="T" />
        </g>
      )}
      {o.composantes && (
        <g>
          <Vecteur x={bx} y={by} dx={0} dy={-b.Tz * ks.kF} couleur={CS.tension} symbole="T cos α" pointille />
          <Vecteur x={bx} y={by} dx={-b.Tr * ks.kF} dy={0} couleur={CS.tension} symbole="T sin α" pointille />
        </g>
      )}
      {o.vitesse && (
        <g>
          <circle cx={bx + 30} cy={by - 24} r={9} fill="none" stroke={CS.vitesse} strokeWidth={2.4} />
          <circle cx={bx + 30} cy={by - 24} r={3} fill={CS.vitesse} />
          <text x={bx + 44} y={by - 20} fontSize={14} fontWeight={700} fill={CS.vitesse}>
            v
          </text>
        </g>
      )}
      <text x={12} y={hB - 6} fontSize={13} fill="#475569">
        plan vertical du fil (tourne avec le solide)
      </text>
      {/* vue de dessus */}
      <text x={oxA + 12} y={oyA + 20} fontSize={14} fontWeight={700} fill={CS.profond}>
        Vue de dessus
      </text>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={CS.vitesse} strokeWidth={2} strokeDasharray="7 6" />
      <circle cx={cx} cy={cy} r={4} fill="#334155" />
      <text x={cx + 8} y={cy - 8} fontSize={13} fontWeight={700} fill="#475569">
        O
      </text>
      <line x1={cx} y1={cy} x2={px} y2={py} stroke="#94a3b8" strokeWidth={1.6} />
      <text x={cx + (px - cx) / 2 + 8 * -ny} y={cy + (py - cy) / 2 + 16} fontSize={13} fill="#475569" textAnchor="middle">
        R
      </text>
      <circle cx={px} cy={py} r={9} fill="#2563EB" stroke="#fff" strokeWidth={2} />
      {o.vitesse && <Vecteur x={px} y={py} dx={ux * b.v * ks.kV} dy={uy * b.v * ks.kV} couleur={CS.vitesse} symbole="v" />}
      {o.acceleration && <Vecteur x={px + ux * 16} y={py + uy * 16} dx={nx * b.aN * ks.kA} dy={ny * b.aN * ks.kA} couleur={CS.acceleration} symbole="a_N" />}
      {o.composantes && <Vecteur x={px - ux * 16} y={py - uy * 16} dx={nx * b.Tr * ks.kF} dy={ny * b.Tr * ks.kF} couleur={CS.tension} symbole="T sin α" pointille />}
    </svg>
  );
}

export default function PenduleExp({ initial = PENDULE_APP_DEFAUT }: { initial?: ParamsPenduleApp }) {
  const [p, setP] = useState<ParamsPenduleApp>(initial);
  const [scen, setScen] = useState<string | null>("ref");
  const [o, setO] = useState<Opts>({ forces: true, composantes: true, vitesse: true, acceleration: true });
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const b = bilanPendule(p);
  const duree = dureePendule(p);
  const h = useHorloge(duree);
  const t = h.t;
  const ks = useMemo(() => ({ kF: 58 / Math.max(b.T, b.P, 0.01), kV: 54 / Math.max(b.v, 0.1), kA: 54 / Math.max(b.aN, 0.1) }), [b.T, b.P, b.v, b.aN]);
  const maj = (m: Partial<ParamsPenduleApp>) => {
    setP((q) => ({ ...q, ...m }));
    setScen(null);
    h.arreter();
  };
  const choisir = (id: string) => {
    const s = SCENARIOS.find((x) => x.id === id);
    if (!s) return;
    setP((q) => ({ ...q, ...s.params }));
    setScen(id);
    h.arreter();
  };
  const reprendre = () => {
    setP(initial);
    setScen(null);
    h.arreter();
  };
  const releve = () => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { alpha: p.alpha, L: p.L, T: b.T, v: b.v, Tp: b.periode }]));
  const bm = elargir(p.m, 0.05, 1);
  const bL = elargir(p.L, 0.2, 3);
  const etapes = [
    { titre: "Système et référentiel", contenu: <p>Le solide de masse m = {fmt(p.m, 2)} kg, assimilé à son centre d&apos;inertie G, décrit un cercle horizontal de rayon R = L sin α à vitesse constante en valeur. Référentiel terrestre, supposé galiléen.</p> },
    { titre: "Bilan des forces", contenu: <p>Le poids P = m g (vertical, vers le bas) et la tension T du fil (dirigée de G vers le point de suspension S, inclinée de α sur la verticale). Aucune autre force.</p> },
    { titre: "Théorème du centre d'inertie", contenu: <Tex bloc expr={String.raw`\vec P + \vec T = m\,\vec a_G \qquad \vec a_G = \dfrac{v^2}{R}\,\vec n \;(\text{vers l'axe})`} /> },
    { titre: "Projections", contenu: <Tex bloc expr={String.raw`\text{verticale : } T\cos\alpha = m g \qquad \text{radiale : } T\sin\alpha = m\dfrac{v^2}{R}`} /> },
    { titre: "Résolution littérale", contenu: <Tex bloc expr={String.raw`T = \dfrac{m g}{\cos\alpha}\quad v = \sqrt{g R\tan\alpha}\quad \omega = \sqrt{\dfrac{g}{L\cos\alpha}}\quad T_p = 2\pi\sqrt{\dfrac{L\cos\alpha}{g}}`} /> },
    { titre: "Application numérique", contenu: <Tex bloc expr={String.raw`R = ${fmt(b.R, 3)}\ \text{m},\; T = ${fmt(b.T, 3)}\ \text{N},\; v = ${fmt(b.v, 3)}\ \text{m/s},\; T_p = ${fmt(b.periode, 3)}\ \text{s},\; f = ${fmt(b.frequence, 3)}\ \text{Hz}`} /> },
  ];
  return (
    <CadreExperience
      titre="Pendule conique"
      icone={<IconRotate360 size={20} aria-hidden="true" className="text-cyan-600" />}
      principe={
        <>
          Le poids et la tension du fil produisent un mouvement circulaire uniforme : <b>T cos α = m g</b> et <b>T sin α = m v² / R</b>. L&apos;angle impose la vitesse, la vitesse angulaire et la période.
        </>
      }
      scene={
        <>
          <ZoneScene>{(W) => <Scene W={W} p={p} t={t} o={o} ks={ks} />}</ZoneScene>
          <Legende
            elements={[
              { symbole: "α", libelle: "angle avec la verticale", couleur: COULEUR_ANGLE },
              ...(o.forces ? [{ symbole: "P", libelle: "poids", couleur: CS.poids }, { symbole: "T", libelle: "tension du fil", couleur: CS.tension }] : []),
              ...(o.vitesse ? [{ symbole: "v", libelle: "vitesse (⊙ : perpendiculaire à la vue latérale)", couleur: CS.vitesse }] : []),
              ...(o.acceleration ? [{ symbole: "a_N", libelle: "accélération centripète", couleur: CS.acceleration }] : []),
            ]}
          />
          <Echelles
            items={[
              ...(o.forces || o.composantes ? [{ k: ks.kF, unite: "N", couleur: CS.tension, libelle: "Forces" }] : []),
              ...(o.vitesse ? [{ k: ks.kV, unite: "m/s", couleur: CS.vitesse, libelle: "Vitesse" }] : []),
              ...(o.acceleration ? [{ k: ks.kA, unite: "m/s²", couleur: CS.acceleration, libelle: "Accélération" }] : []),
            ]}
          />
        </>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} />}
      scenarios={SCENARIOS.map(({ id, libelle }) => ({ id, libelle }))}
      scenarioActif={scen}
      onScenario={choisir}
      onReprendre={reprendre}
      alerte={
        <p role="note" className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900">
          Pour un fil de longueur L et un angle α donnés, la vitesse (v = {fmt(b.v, 2)} m/s) et la période ({fmt(b.periode, 2)} s) sont imposées : on ne choisit pas une vitesse indépendamment de l&apos;angle. Les angles 0° et 90° n&apos;existent pas pour un mouvement conique.
        </p>
      }
      parametres={
        <>
          <Curseur etiquette="Masse m" valeur={p.m} min={bm.min} max={bm.max} pas={0.05} onChange={(v) => maj({ m: v })} unite="kg" />
          <Curseur etiquette="Longueur du fil L" valeur={p.L} min={bL.min} max={bL.max} pas={0.05} onChange={(v) => maj({ L: v })} unite="m" />
          <Curseur etiquette="Angle α avec la verticale" valeur={p.alpha} min={ALPHA_MIN} max={ALPHA_MAX} pas={1} onChange={(v) => maj({ alpha: v })} unite="°" decimales={0} />
          <Curseur etiquette="Pesanteur g" valeur={p.g} min={1} max={20} pas={0.01} onChange={(v) => maj({ g: v })} unite="m/s²" />
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Poids et tension" coche={o.forces} onChange={(c) => setO((q) => ({ ...q, forces: c }))} />
          <Interrupteur etiquette="Projections de la tension" coche={o.composantes} onChange={(c) => setO((q) => ({ ...q, composantes: c }))} />
          <Interrupteur etiquette="Vitesse" coche={o.vitesse} onChange={(c) => setO((q) => ({ ...q, vitesse: c }))} />
          <Interrupteur etiquette="Accélération" coche={o.acceleration} onChange={(c) => setO((q) => ({ ...q, acceleration: c }))} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Rayon R = L sin α">{fmt(b.R, 3)} m</Valeur>
          <Valeur etiquette="Tension T = m g / cos α">{fmt(b.T, 3)} N</Valeur>
          <Valeur etiquette="Vitesse v = √(g R tan α)">{fmt(b.v, 3)} m/s</Valeur>
          <Valeur etiquette="Accélération centripète v² / R">{fmt(b.aN, 3)} m/s²</Valeur>
          <Valeur etiquette="Vitesse angulaire ω">{fmt(b.omega, 3)} rad/s</Valeur>
          <Valeur etiquette="Période T_p">{fmt(b.periode, 3)} s</Valeur>
          <Valeur etiquette="Fréquence f = 1 / T_p">{fmt(b.frequence, 3)} Hz</Valeur>
          <Valeur etiquette="T cos α (compense m g = {P})">{fmt(b.Tz, 3)} N</Valeur>
          <Valeur etiquette="T sin α (= m v² / R)">{fmt(b.Tr, 3)} N</Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <CourbeParametrique
            titre="Tension T en fonction de l'angle"
            abscisse="α (°)"
            unite="N"
            min={ALPHA_MIN}
            max={ALPHA_MAX}
            series={[{ f: (x) => tensionSelonAngle(p.m, p.g, x), couleur: CS.tension, libelle: "T = m g / cos α" }]}
            points={[{ x: p.alpha }]}
            constantes={`m = ${fmt(p.m, 2)} kg, g = ${fmt(p.g, 2)} m/s² (L sans effet)`}
          />
          <CourbeParametrique
            titre="Vitesse en fonction de l'angle"
            abscisse="α (°)"
            unite="m/s"
            min={ALPHA_MIN}
            max={ALPHA_MAX}
            series={[{ f: (x) => vitesseSelonAngle(p.L, p.g, x), couleur: CS.vitesse, libelle: "v = √(g L sin α tan α)" }]}
            points={[{ x: p.alpha }]}
            constantes={`L = ${fmt(p.L, 2)} m, g = ${fmt(p.g, 2)} m/s² (m sans effet)`}
          />
          <CourbeParametrique
            titre="Période en fonction de la longueur du fil"
            abscisse="L (m)"
            unite="s"
            min={0.1}
            max={Math.max(3, p.L * 1.2)}
            series={[{ f: (x) => periodeSelonLongueur(x, p.g, p.alpha), couleur: CS.profond, libelle: "T_p = 2π √(L cos α / g)" }]}
            points={[{ x: p.L }]}
            constantes={`α = ${fmt(p.alpha, 0)}°, g = ${fmt(p.g, 2)} m/s² (m sans effet)`}
          />
        </GrilleGraphiques>
      }
      releve={
        <ReleveMesures
          colonnes={COLONNES}
          lignes={lignes}
          onReleve={releve}
          onEffacer={() => setLignes([])}
          onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))}
          aide={
            <>
              Relève <b>T</b>, <b>v</b> et <b>T_p</b> pour plusieurs angles puis plusieurs longueurs : que remarques-tu sur T / m g, et sur T_p quand L est multipliée par 4 ?
            </>
          }
        />
      }
      activites={<ActivitesGuidees activites={activitesPendule()} appliquer={(r) => maj(r)} etiquettes={ETIQUETTES_REGLAGES} />}
      etapes={etapes}
    />
  );
}
