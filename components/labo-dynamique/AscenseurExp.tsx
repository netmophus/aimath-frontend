"use client";

import { useMemo, useState } from "react";
import { IconElevator } from "@tabler/icons-react";

import {
  ASCENSEUR_DEFAUT,
  accelerationEffective,
  dureeAscenseur,
  etatAscenseur,
  etendueAscenseur,
  phasesAscenseur,
  type IdPhaseAscenseur,
  type ParamsAscenseur,
} from "@/lib/dynamiqueApplications";
import { activitesAscenseur } from "@/lib/dynamiqueApplicationsActivites";
import { Curseur, Graphique, Interrupteur, Legende, Pastille, Tex, Valeur, Vecteur, fmt, ticksNets, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "./experience";

const SCENARIOS: Array<{ id: string; libelle: string; params: Partial<ParamsAscenseur> }> = [
  { id: "repos", libelle: "Immobile", params: { sens: 1, a: 2, vmax: 0, tA: 2, tB: 3, tC: 2 } },
  { id: "montee-acc", libelle: "Montée accélérée", params: { sens: 1, a: 2, vmax: 20, tA: 3, tB: 0, tC: 0 } },
  { id: "montee-unif", libelle: "Montée uniforme", params: { sens: 1, a: 2, vmax: 4, tA: 2, tB: 4, tC: 0 } },
  { id: "montee-frein", libelle: "Freinage en montée", params: { sens: 1, a: 2, vmax: 4, tA: 2, tB: 1, tC: 2 } },
  { id: "desc-acc", libelle: "Descente accélérée", params: { sens: -1, a: 2, vmax: 20, tA: 3, tB: 0, tC: 0 } },
  { id: "desc-unif", libelle: "Descente uniforme", params: { sens: -1, a: 2, vmax: 4, tA: 2, tB: 4, tC: 0 } },
  { id: "desc-frein", libelle: "Freinage en descente", params: { sens: -1, a: 2, vmax: 4, tA: 2, tB: 1, tC: 2 } },
  { id: "chute", libelle: "Chute libre idéale", params: { sens: -1, a: 10, vmax: 30, tA: 3, tB: 0, tC: 0, g: 10 } },
];

const COLONNES: ColonneReleve[] = [
  { id: "ay", etiquette: "a_y", unite: "m/s²", decimales: 2 },
  { id: "R", etiquette: "R_N", unite: "N", decimales: 1 },
  { id: "mapp", etiquette: "Balance", unite: "kg", decimales: 1 },
  { id: "rapport", etiquette: "R_N / P", unite: "", decimales: 3 },
];

const ETIQUETTES_REGLAGES: Record<string, string> = { m: "m = {v} kg", a: "a = {v} m/s²", vmax: "v max = {v} m/s", tA: "accélération ≤ {v} s", tB: "vitesse constante {v} s", tC: "freinage ≤ {v} s", g: "g = {v} m/s²" };

const LIBELLE_PHASE: Record<IdPhaseAscenseur | "repos" | "vitesse-constante", string> = {
  acceleration: "Accélération",
  uniforme: "Vitesse constante",
  freinage: "Freinage",
  repos: "À l'arrêt",
  "vitesse-constante": "Vitesse constante",
};

const H_SCENE = 330;

interface Opts {
  forces: boolean;
  vitesse: boolean;
  acceleration: boolean;
}

function Scene({ W, p, t, o, ymin, ymax, ks }: { W: number; p: ParamsAscenseur; t: number; o: Opts; ymin: number; ymax: number; ks: { kF: number; kV: number; kA: number } }) {
  const H = H_SCENE;
  const e = etatAscenseur(p, t);
  const etroit = W < 420;
  const X0 = 52;
  const gaineL = etroit ? 112 : 168;
  const X1 = X0 + gaineL;
  const HAUT = 18;
  const BAS = H - 30;
  const hCabine = etroit ? 96 : 110;
  const range = Math.max(ymax - ymin, 2);
  const k = (BAS - HAUT - hCabine - 8) / range;
  const yCabBas = BAS - 4 - (e.y - ymin) * k; // bas de la cabine (plancher)
  const yCabHaut = yCabBas - hCabine;
  const cx = (X0 + X1) / 2;
  const sol = yCabBas - 10; // plancher + balance
  const graduations = ticksNets(ymin, ymin + range, 5);
  const Yalt = (alt: number) => BAS - 4 - (alt - ymin) * k;
  const yCorps = sol - 38;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Ascenseur : personne de ${fmt(p.m, 0)} kg sur une balance ; à t = ${fmt(t)} s, vitesse ${fmt(e.v)} m/s, accélération ${fmt(e.ay)} m/s², poids apparent ${fmt(e.R, 0)} N (balance : ${fmt(e.mApparente, 1)} kg)`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={W - 12} y={18} fontSize={14} fontWeight={700} fill={CS.profond} textAnchor="end">
        t = {fmt(t)} s
      </text>
      {/* gaine et graduations d'altitude */}
      <rect x={X0} y={HAUT + 6} width={gaineL} height={BAS - HAUT - 6} fill="#eef2f7" stroke="#94a3b8" strokeWidth={2} rx={3} />
      {graduations.map((g) => (
        <g key={g}>
          <line x1={X0 - 6} y1={Yalt(g)} x2={X0} y2={Yalt(g)} stroke="#475569" strokeWidth={1.4} />
          <text x={X0 - 9} y={Yalt(g) + 4} fontSize={13} fill="#475569" textAnchor="end">
            {fmt(g, 0)}
          </text>
        </g>
      ))}
      <text x={X0 - 9} y={HAUT} fontSize={13} fontWeight={700} fill="#475569" textAnchor="end">
        y (m)
      </text>
      {/* câble */}
      <line x1={cx} y1={HAUT + 6} x2={cx} y2={yCabHaut} stroke="#64748b" strokeWidth={2} strokeDasharray="5 4" />
      {/* cabine */}
      <rect x={X0 + 8} y={yCabHaut} width={gaineL - 16} height={hCabine} rx={5} fill="#ffffff" stroke={CS.profond} strokeWidth={2.4} />
      <line x1={X0 + 8} y1={yCabBas - 4} x2={X1 - 8} y2={yCabBas - 4} stroke={CS.profond} strokeWidth={3} />
      {/* balance */}
      <rect x={cx - 24} y={yCabBas - 12} width={48} height={8} rx={2} fill="#475569" />
      <text x={X1 - 12} y={yCabHaut + 17} fontSize={13} fontWeight={700} fill={CS.profond} textAnchor="end">
        {fmt(e.mApparente, 1)} kg
      </text>
      {/* personne */}
      <circle cx={cx} cy={yCorps - 16} r={8} fill="#fde68a" stroke="#334155" strokeWidth={1.8} />
      <line x1={cx} y1={yCorps - 8} x2={cx} y2={sol - 14} stroke="#334155" strokeWidth={3} strokeLinecap="round" />
      <line x1={cx} y1={yCorps} x2={cx - 11} y2={yCorps + 14} stroke="#334155" strokeWidth={2.6} strokeLinecap="round" />
      <line x1={cx} y1={yCorps} x2={cx + 11} y2={yCorps + 14} stroke="#334155" strokeWidth={2.6} strokeLinecap="round" />
      <line x1={cx} y1={sol - 14} x2={cx - 8} y2={sol - 2} stroke="#334155" strokeWidth={2.6} strokeLinecap="round" />
      <line x1={cx} y1={sol - 14} x2={cx + 8} y2={sol - 2} stroke="#334155" strokeWidth={2.6} strokeLinecap="round" />
      {/* forces : poids (vers le bas, depuis le centre d'inertie) et réaction normale (vers le haut, depuis les pieds) */}
      {o.forces && (
        <g>
          <Vecteur x={cx - 16} y={yCorps} dx={0} dy={e.P * ks.kF} couleur={CS.poids} symbole="P" />
          <Vecteur x={cx + 16} y={sol - 2} dx={0} dy={-e.R * ks.kF} couleur={CS.normale} symbole="R" />
        </g>
      )}
      {/* vitesse et accélération, à droite de la gaine */}
      {o.vitesse && <Vecteur x={X1 + (etroit ? 24 : 40)} y={(yCabHaut + yCabBas) / 2} dx={0} dy={-e.v * ks.kV} couleur={CS.vitesse} symbole="v" />}
      {o.acceleration && <Vecteur x={X1 + (etroit ? 64 : 100)} y={(yCabHaut + yCabBas) / 2} dx={0} dy={-e.ay * ks.kA} couleur={CS.acceleration} symbole="a" />}
    </svg>
  );
}

export default function AscenseurExp({ initial = ASCENSEUR_DEFAUT }: { initial?: ParamsAscenseur }) {
  const [p, setP] = useState<ParamsAscenseur>(initial);
  const [scen, setScen] = useState<string | null>(null);
  const [o, setO] = useState<Opts>({ forces: true, vitesse: true, acceleration: true });
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const phases = useMemo(() => phasesAscenseur(p), [p]);
  const duree = dureeAscenseur(p);
  const h = useHorloge(duree);
  const t = h.t;
  const e = etatAscenseur(p, t, phases);
  const { ymin, ymax } = useMemo(() => etendueAscenseur(p), [p]);
  const ks = useMemo(() => {
    const P = p.m * p.g;
    const Rmax = Math.max(P, ...phases.map((q) => Math.max(0, p.m * (p.g + q.ay))));
    let vm = 1;
    let am = 1;
    for (let i = 0; i <= 40; i++) {
      const s = etatAscenseur(p, (duree * i) / 40, phases);
      vm = Math.max(vm, Math.abs(s.v));
      am = Math.max(am, Math.abs(s.ay));
    }
    return { kF: 64 / Math.max(Rmax, P, 1), kV: 52 / vm, kA: 52 / am };
  }, [p, phases, duree]);

  const maj = (m: Partial<ParamsAscenseur>) => {
    setP((q) => {
      const n = { ...q, ...m };
      n.a = Math.min(n.a, n.g);
      return n;
    });
    setScen(null);
    h.arreter();
  };
  const choisir = (id: string) => {
    const s = SCENARIOS.find((x) => x.id === id);
    if (!s) return;
    setP((q) => {
      const n = { ...q, ...s.params };
      n.a = Math.min(n.a, n.g);
      return n;
    });
    setScen(id);
    h.arreter();
  };
  const reprendre = () => {
    setP(initial);
    setScen(null);
    h.arreter();
  };
  const releve = () => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { ay: e.ay, R: e.R, mapp: e.mApparente, rapport: e.rapport }]));

  const aEff = accelerationEffective(p);
  const phaseActive = e.phase;
  const reperes = phases.slice(1).map((q) => ({ t: q.t0, libelle: LIBELLE_PHASE[q.id] }));
  const etapes = [
    { titre: "Système et référentiel", contenu: <p>La personne de masse m = {fmt(p.m, 0)} kg, assimilée à son centre d&apos;inertie G, est immobile par rapport à la cabine. Référentiel terrestre, supposé galiléen ; axe vertical y orienté vers le haut.</p> },
    { titre: "Bilan des forces extérieures", contenu: <p>Le poids P = m g (vers le bas) et la réaction normale R_N de la balance (vers le haut). R_N est la force que mesure la balance : c&apos;est le poids apparent.</p> },
    { titre: "Théorème du centre d'inertie", contenu: <Tex bloc expr={String.raw`\vec P + \vec R_N = m\,\vec a_G`} /> },
    { titre: "Projection sur l'axe vertical", contenu: <Tex bloc expr={String.raw`R_N - m g = m\,a_y \;\Rightarrow\; R_N = m\,(g + a_y)`} /> },
    {
      titre: "Application numérique (instant observé)",
      contenu: <Tex bloc expr={String.raw`R_N = ${fmt(p.m, 0)}\times(${fmt(p.g, 2)} ${e.ay < 0 ? "-" : "+"} ${fmt(Math.abs(e.ay), 2)}) = ${fmt(e.R, 1)}\ \text{N}`} />,
    },
    {
      titre: "Indication de la balance",
      contenu: (
        <>
          <Tex bloc expr={String.raw`m_{\text{app}} = \dfrac{R_N}{g} = ${fmt(e.mApparente, 1)}\ \text{kg}`} />
          <p>Masse réelle {fmt(p.m, 0)} kg, poids P = {fmt(e.P, 0)} N, poids apparent R_N = {fmt(e.R, 0)} N. En chute libre idéale (a_y = −g), R_N = 0 : impesanteur apparente.</p>
        </>
      ),
    },
  ];

  return (
    <CadreExperience
      titre="Ascenseur : poids réel et poids apparent"
      icone={<IconElevator size={20} aria-hidden="true" className="text-[#059669]" />}
      principe={
        <>
          La balance mesure la réaction normale <b>R_N = m (g + a_y)</b> : le poids apparent dépend de l&apos;accélération verticale, pas de la vitesse. Le poids réel P = m g ne change pas.
        </>
      }
      scene={
        <>
          <ol aria-label="Phases du mouvement" className="m-0 flex list-none flex-wrap gap-1.5 p-0 text-xs font-semibold">
            {(["acceleration", "uniforme", "freinage"] as const).map((id) => {
              const existe = phases.some((q) => q.id === id);
              const actif = phaseActive === id || (id === "uniforme" && phaseActive === "vitesse-constante");
              return (
                <li key={id} aria-current={actif ? "step" : undefined} className={`rounded-full border px-3 py-1 ${actif ? "border-[#2563EB] bg-[#2563EB] text-white" : existe ? "border-[#c9d8f5] bg-white text-[#102A66]" : "border-slate-200 bg-slate-50 text-slate-400"}`}>
                  {LIBELLE_PHASE[id]}
                </li>
              );
            })}
            {phaseActive === "repos" && <li className="rounded-full border border-[#2563EB] bg-[#2563EB] px-3 py-1 text-white">{LIBELLE_PHASE.repos}</li>}
          </ol>
          <ZoneScene>{(W) => <Scene W={W} p={p} t={t} o={o} ymin={ymin} ymax={ymax} ks={ks} />}</ZoneScene>
          <Legende
            elements={[
              ...(o.forces ? [{ symbole: "P", libelle: "poids m g", couleur: CS.poids }, { symbole: "R", libelle: "réaction normale (poids apparent)", couleur: CS.normale }] : []),
              ...(o.vitesse ? [{ symbole: "v", libelle: "vitesse", couleur: CS.vitesse }] : []),
              ...(o.acceleration ? [{ symbole: "a", libelle: "accélération", couleur: CS.acceleration }] : []),
            ]}
          />
          <Echelles
            items={[
              ...(o.forces ? [{ k: ks.kF, unite: "N", couleur: CS.poids, libelle: "Forces" }] : []),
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
        e.impesanteur ? (
          <p role="status" className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900">
            a_y = −g : la réaction normale est nulle, la balance n&apos;indique rien (impesanteur apparente). Le poids m g = {fmt(e.P, 0)} N existe toujours.
          </p>
        ) : p.a > aEff + 1e-9 ? (
          <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            L&apos;accélération est limitée à g = {fmt(p.g, 2)} m/s² : au-delà, la personne quitterait le plancher et la réaction normale ne pourrait pas rester positive.
          </p>
        ) : undefined
      }
      parametres={
        <>
          <div role="group" aria-label="Sens du déplacement" className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-fh-ardoise/80">Sens :</span>
            <Pastille actif={p.sens === 1} onClick={() => maj({ sens: 1 })}>
              Montée
            </Pastille>
            <Pastille actif={p.sens === -1} onClick={() => maj({ sens: -1 })}>
              Descente
            </Pastille>
          </div>
          <Curseur etiquette="Masse de la personne m" valeur={p.m} min={20} max={150} pas={1} onChange={(v) => maj({ m: v })} unite="kg" decimales={0} />
          <Curseur etiquette="Accélération a (intensité, ≤ g)" valeur={p.a} min={0} max={Math.max(p.g, 0.5)} pas={0.1} onChange={(v) => maj({ a: v })} unite="m/s²" decimales={1} />
          <Curseur etiquette="Vitesse maximale" valeur={p.vmax} min={0} max={20} pas={0.5} onChange={(v) => maj({ vmax: v })} unite="m/s" decimales={1} />
          <Curseur etiquette="Durée max. d'accélération" valeur={p.tA} min={0} max={10} pas={0.5} onChange={(v) => maj({ tA: v })} unite="s" decimales={1} />
          <Curseur etiquette="Durée à vitesse constante" valeur={p.tB} min={0} max={10} pas={0.5} onChange={(v) => maj({ tB: v })} unite="s" decimales={1} />
          <Curseur etiquette="Durée max. de freinage" valeur={p.tC} min={0} max={10} pas={0.5} onChange={(v) => maj({ tC: v })} unite="s" decimales={1} />
          <Curseur etiquette="Pesanteur g" valeur={p.g} min={1} max={20} pas={0.01} onChange={(v) => maj({ g: v })} unite="m/s²" decimales={2} />
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Poids et réaction" coche={o.forces} onChange={(c) => setO((q) => ({ ...q, forces: c }))} />
          <Interrupteur etiquette="Vitesse" coche={o.vitesse} onChange={(c) => setO((q) => ({ ...q, vitesse: c }))} />
          <Interrupteur etiquette="Accélération" coche={o.acceleration} onChange={(c) => setO((q) => ({ ...q, acceleration: c }))} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Phase">{LIBELLE_PHASE[e.phase]}{Math.abs(e.v) > 1e-9 ? (e.v > 0 ? " (montée)" : " (descente)") : ""}</Valeur>
          <Valeur etiquette="Accélération verticale a_y">{fmt(e.ay, 2)} m/s²</Valeur>
          <Valeur etiquette="Poids réel P = m g">{fmt(e.P, 1)} N</Valeur>
          <Valeur etiquette="Réaction normale R_N = m (g + a_y)">{fmt(e.R, 1)} N</Valeur>
          <Valeur etiquette="Indication de la balance R_N / g">{fmt(e.mApparente, 1)} kg</Valeur>
          <Valeur etiquette="Rapport R_N / P">{fmt(e.rapport, 3)}</Valeur>
          <Valeur etiquette="Vitesse v">{fmt(e.v, 2)} m/s</Valeur>
          <Valeur etiquette="Altitude y">{fmt(e.y, 2)} m</Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Position verticale y(t)" unite="m" series={[{ f: (u) => etatAscenseur(p, u, phases).y, couleur: CS.profond, libelle: "y" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={reperes} />
          <Graphique compact adaptatif titre="Vitesse verticale v(t)" unite="m/s" series={[{ f: (u) => etatAscenseur(p, u, phases).v, couleur: CS.vitesse, libelle: "v" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={reperes} />
          <Graphique compact adaptatif titre="Accélération a_y(t)" unite="m/s²" series={[{ f: (u) => etatAscenseur(p, u, phases).ay, couleur: CS.acceleration, libelle: "a_y" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={reperes} />
          <Graphique
            compact
            adaptatif
            titre="Poids apparent R_N(t)"
            unite="N"
            series={[
              { f: (u) => etatAscenseur(p, u, phases).R, couleur: CS.normale, libelle: "R_N" },
              { f: () => p.m * p.g, couleur: CS.poids, libelle: "P = m g", pointille: true },
            ]}
            duree={duree}
            t={t}
            onT={(u) => { h.pause(); h.setT(u); }}
            reperes={reperes}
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
              Place l&apos;instant observé dans chaque phase et relève <b>a_y</b>, <b>R_N</b> et la balance : le rapport <b>R_N / P</b> vaut 1 + a_y / g.
            </>
          }
        />
      }
      activites={<ActivitesGuidees activites={activitesAscenseur()} appliquer={(r) => maj(r)} etiquettes={ETIQUETTES_REGLAGES} />}
      etapes={etapes}
    />
  );
}
