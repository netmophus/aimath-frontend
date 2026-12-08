"use client";

import { useEffect, useRef, useState } from "react";

import { fr } from "@/lib/cinematique";
import { positionA, positionB, rencontre, type ParamsRencontre } from "@/lib/cinematiqueTc";
import QuizCin from "./QuizCin";
import { BarreLecture, CI, Curseur, DeuxColonnes, FlechePx, Graphique, Interrupteur, Panneau, Pastille, Tex, Valeur, ticksNets, useHorloge } from "./ui";

type Mode = "un" | "deux";

interface Mobile1 {
  x0: number;
  v: number;
  duree: number;
}

const UN: Mobile1 = { x0: -20, v: 5, duree: 10 };
const DEUX: ParamsRencontre & { duree: number } = { xA0: 10, vA: 5, xB0: 70, vB: -3, retard: 0, duree: 12 };

/** Route graduée : plusieurs mobiles (rectangles colorés) et, facultativement, leurs positions successives. */
function Route({ lo, hi, mobiles, traces, aria }: { lo: number; hi: number; mobiles: Array<{ x: number; nom: string; couleur: string; v: number; ligne: number }>; traces: Array<{ x: number; couleur: string; ligne: number }>; aria: string }) {
  const W = 520;
  const H = 230;
  const PAD = 30;
  const span = Math.max(hi - lo, 10);
  const X = (x: number) => PAD + ((x - lo) / span) * (W - 2 * PAD);
  const SOL = 160;
  const ticks = ticksNets(lo, lo + span, 9);
  const vmax = Math.max(1, ...mobiles.map((m) => Math.abs(m.v)));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="mx-auto block h-auto w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <line x1={10} y1={SOL} x2={W - 10} y2={SOL} stroke="#334155" strokeWidth={2} />
      {ticks.map((m) => (
        <g key={m}>
          <line x1={X(m)} y1={SOL - 5} x2={X(m)} y2={SOL + 5} stroke="#334155" strokeWidth={1.4} />
          <text x={X(m)} y={SOL + 20} textAnchor="middle" fontSize={12} fill="#64748b">{fr(m, 0)}</text>
        </g>
      ))}
      <text x={W - 10} y={SOL + 40} textAnchor="end" fontSize={13} fontWeight={700} fill="#334155">x (m)</text>
      {traces.map((q, i) => (
        <circle key={i} cx={X(q.x)} cy={SOL - 10 - q.ligne * 8} r={3.5} fill={q.couleur} fillOpacity={0.7} />
      ))}
      {mobiles.map((m) => {
        const cx = X(m.x);
        const y = SOL - 34 - m.ligne * 4;
        const len = (m.v / vmax) * 70;
        return (
          <g key={m.nom}>
            <rect x={cx - 20} y={y} width={40} height={20} rx={5} fill={m.couleur} stroke="#fff" strokeWidth={2} />
            <circle cx={cx - 11} cy={y + 21} r={5} fill="#1e293b" />
            <circle cx={cx + 11} cy={y + 21} r={5} fill="#1e293b" />
            <text x={cx} y={y + 14} textAnchor="middle" fontSize={12} fontWeight={800} fill="#fff">{m.nom}</text>
            {Math.abs(len) >= 2 ? <FlechePx x1={cx} y1={y - 12 - m.ligne * 22} x2={cx + len} y2={y - 12 - m.ligne * 22} couleur={CI.vitesse} /> : <circle cx={cx} cy={y - 12 - m.ligne * 22} r={3.5} fill={CI.vitesse} />}
            <text x={cx} y={y - 20 - m.ligne * 22} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={CI.vitesse} stroke="#fff" strokeWidth={3} paintOrder="stroke">v = {fr(m.v)} m/s</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Mouvement rectiligne uniforme : un mobile (équations horaires, graphiques, positions successives) et rencontre de deux mobiles. */
export default function Mru() {
  const [mode, setMode] = useState<Mode>("un");
  const [u, setU] = useState<Mobile1>(UN);
  const [d, setD] = useState(DEUX);
  const [positions, setPositions] = useState(true);
  const [tau, setTau] = useState(1);
  const [pauseRencontre, setPauseRencontre] = useState(true);
  const [calculs, setCalculs] = useState(true);
  const duree = mode === "un" ? u.duree : d.duree;
  const h = useHorloge(duree);
  const t = h.t;
  const res = rencontre(d, d.duree);
  const tr = res.type === "rencontre" ? res.t : null;
  const prec = useRef(0);
  useEffect(() => {
    if (mode === "deux" && pauseRencontre && tr !== null && h.enLecture && prec.current < tr - 1e-9 && h.t >= tr - 1e-9) {
      h.pause();
      h.setT(tr);
    }
    prec.current = h.t;
  }, [h, h.t, h.enLecture, mode, pauseRencontre, tr]);
  const reinit = () => {
    setU(UN);
    setD(DEUX);
    setTau(1);
    h.arreter();
  };

  const xs1 = (s: number) => u.x0 + u.v * s;
  const nTraces = Math.floor(t / tau + 1e-9);
  let lo: number;
  let hi: number;
  if (mode === "un") {
    lo = Math.min(u.x0, xs1(u.duree), 0) - 10;
    hi = Math.max(u.x0, xs1(u.duree), 0) + 10;
  } else {
    const vals = [d.xA0, positionA(d, d.duree), d.xB0, positionB(d, d.duree)];
    lo = Math.min(...vals) - 10;
    hi = Math.max(...vals) + 10;
  }
  const tracesUn = positions ? Array.from({ length: nTraces + 1 }, (_, i) => ({ x: xs1(i * tau), couleur: CI.position, ligne: 0 })) : [];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div role="radiogroup" aria-label="Mode" className="flex flex-wrap gap-2">
        <Pastille actif={mode === "un"} onClick={() => { setMode("un"); h.arreter(); }}>Un mobile</Pastille>
        <Pastille actif={mode === "deux"} onClick={() => { setMode("deux"); h.arreter(); }}>Rencontre de deux mobiles</Pastille>
      </div>
      <DeuxColonnes
        gauche={
          <>
            <Panneau titre="Paramètres">
              {mode === "un" ? (
                <div className="flex flex-col gap-3">
                  <Curseur etiquette="Position initiale x₀" valeur={u.x0} min={-100} max={100} pas={1} decimales={0} onChange={(x0) => setU((q) => ({ ...q, x0 }))} unite="m" />
                  <Curseur etiquette="Vitesse algébrique vₓ" valeur={u.v} min={-20} max={20} pas={0.5} onChange={(v) => setU((q) => ({ ...q, v }))} unite="m/s" />
                  <Curseur etiquette="Durée de la simulation" valeur={u.duree} min={2} max={30} pas={1} decimales={0} onChange={(x) => setU((q) => ({ ...q, duree: x }))} unite="s" />
                  <Curseur etiquette="Intervalle entre positions successives τ" valeur={tau} min={0.5} max={3} pas={0.5} onChange={setTau} unite="s" />
                  <Interrupteur etiquette="Afficher les positions successives" coche={positions} onChange={setPositions} />
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <Curseur etiquette="Position initiale de A" valeur={d.xA0} min={-100} max={100} pas={1} decimales={0} onChange={(x) => setD((q) => ({ ...q, xA0: x }))} unite="m" />
                  <Curseur etiquette="Vitesse de A" valeur={d.vA} min={-20} max={20} pas={0.5} onChange={(x) => setD((q) => ({ ...q, vA: x }))} unite="m/s" />
                  <Curseur etiquette="Position initiale de B" valeur={d.xB0} min={-100} max={100} pas={1} decimales={0} onChange={(x) => setD((q) => ({ ...q, xB0: x }))} unite="m" />
                  <Curseur etiquette="Vitesse de B" valeur={d.vB} min={-20} max={20} pas={0.5} onChange={(x) => setD((q) => ({ ...q, vB: x }))} unite="m/s" />
                  <Curseur etiquette="Retard de départ de B" valeur={d.retard} min={0} max={10} pas={0.5} onChange={(x) => setD((q) => ({ ...q, retard: x }))} unite="s" />
                  <Curseur etiquette="Durée étudiée" valeur={d.duree} min={2} max={30} pas={1} decimales={0} onChange={(x) => setD((q) => ({ ...q, duree: x }))} unite="s" />
                  <Interrupteur etiquette="Pause automatique à la rencontre" coche={pauseRencontre} onChange={setPauseRencontre} />
                </div>
              )}
              <Interrupteur etiquette="Afficher les calculs" coche={calculs} onChange={setCalculs} />
            </Panneau>
            <Panneau titre="Commandes">
              <BarreLecture h={h} duree={duree} onReinitialiser={reinit} />
            </Panneau>
          </>
        }
        droite={
          <>
            <Panneau titre="Simulation">
              {mode === "un" ? (
                <Route lo={lo} hi={hi} mobiles={[{ x: xs1(t), nom: "M", couleur: CI.position, v: u.v, ligne: 0 }]} traces={tracesUn} aria={`Mobile en x = ${fr(xs1(t))} m à t = ${fr(t)} s, vitesse ${fr(u.v)} m/s`} />
              ) : (
                <Route lo={lo} hi={hi} mobiles={[{ x: positionA(d, t), nom: "A", couleur: CI.position, v: d.vA, ligne: 0 }, { x: positionB(d, t), nom: "B", couleur: CI.normale, v: t <= d.retard ? 0 : d.vB, ligne: 1 }]} traces={[]} aria={`A en ${fr(positionA(d, t))} m, B en ${fr(positionB(d, t))} m à t = ${fr(t)} s`} />
              )}
              <p className="text-xs text-fh-ardoise/70">Flèche verte : vitesse (longueur proportionnelle à |v|). {mode === "un" && positions ? "Points bleus : positions successives à intervalles de temps égaux ; leur espacement est proportionnel à |v|." : ""}</p>
            </Panneau>
            <Panneau titre="Résultats" ton="resultat">
              {mode === "un" ? (
                <div className="grid grid-cols-2 gap-2">
                  <Valeur etiquette="Position x(t)">{fr(xs1(t))} m</Valeur>
                  <Valeur etiquette="Vitesse vₓ">{fr(u.v)} m/s</Valeur>
                  <Valeur etiquette="Accélération aₓ">0 m/s²</Valeur>
                  <Valeur etiquette="Déplacement depuis x₀">{fr(u.v * t)} m</Valeur>
                  {u.v === 0 && <p className="col-span-2 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-900">vₓ = 0 : le mobile est au repos dans le référentiel étudié.</p>}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Valeur etiquette="x_A(t)">{fr(positionA(d, t))} m</Valeur>
                    <Valeur etiquette="x_B(t)">{fr(positionB(d, t))} m</Valeur>
                    <Valeur etiquette="Écart x_B − x_A">{fr(positionB(d, t) - positionA(d, t))} m</Valeur>
                    <Valeur etiquette="Rencontre">{res.type === "rencontre" ? `t = ${fr(res.t, 3)} s ; x = ${fr(res.x, 3)} m` : res.type === "confondus" ? "mobiles confondus" : "aucune"}</Valeur>
                  </div>
                  {res.type === "aucune" && (
                    <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                      {res.raison === "vitesses-egales" ? "Vitesses égales et positions différentes : les mobiles ne se rencontrent jamais." : res.raison === "passe" ? "La rencontre aurait eu lieu avant l'instant de départ : elle n'existe pas." : "La rencontre a lieu en dehors de l'intervalle étudié (ou pas du tout) : aucune rencontre dans [0 ; durée]."}
                    </p>
                  )}
                  {res.type === "confondus" && <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">Les deux mobiles occupent la même position pendant tout l&apos;intervalle [{fr(res.t0, 2)} ; {fr(res.t1, 2)}] s : ils sont confondus (infinité de rencontres).</p>}
                  {res.type === "rencontre" && res.t === 0 && <p className="rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-900">Les mobiles sont au même endroit à l&apos;instant initial.</p>}
                </div>
              )}
            </Panneau>
          </>
        }
      />
      <Panneau titre="Graphiques synchronisés">
        {mode === "un" ? (
          <div className="grid min-w-0 gap-3 md:grid-cols-2 [&>*:last-child:nth-child(odd)]:md:col-span-2">
            <Graphique titre="Position" unite="x (m)" series={[{ f: xs1, couleur: CI.position, libelle: "x(t)" }]} duree={u.duree} t={t} onT={(s) => { h.pause(); h.setT(s); }} />
            <Graphique titre="Vitesse algébrique" unite="vₓ (m/s)" series={[{ f: () => u.v, couleur: CI.vitesse, libelle: "vₓ(t)" }]} duree={u.duree} t={t} onT={(s) => { h.pause(); h.setT(s); }} />
            <Graphique titre="Accélération" unite="aₓ (m/s²)" series={[{ f: () => 0, couleur: CI.acceleration, libelle: "aₓ(t)" }]} duree={u.duree} t={t} onT={(s) => { h.pause(); h.setT(s); }} />
          </div>
        ) : (
          <Graphique titre="Positions de A et de B (intersection = rencontre)" unite="x (m)" series={[{ f: (s) => positionA(d, s), couleur: CI.position, libelle: "x_A(t)" }, { f: (s) => positionB(d, s), couleur: CI.normale, libelle: "x_B(t)" }]} duree={d.duree} t={t} onT={(s) => { h.pause(); h.setT(s); }} reperes={tr !== null ? [{ t: tr, libelle: "rencontre" }] : []} />
        )}
      </Panneau>
      {calculs && (
        <Panneau titre="Calculs" ton="explication">
          <div className="flex min-w-0 flex-col gap-2">
            {mode === "un" ? (
              <>
                <Tex bloc expr={`x(t) = x_0 + v_x\\,t = ${fr(u.x0, 2)} ${u.v < 0 ? "-" : "+"} ${fr(Math.abs(u.v), 2)}\\times ${fr(t, 2)} = ${fr(xs1(t), 2)}\\ \\text{m}\\qquad a_x = 0`} />
                <p className="text-sm text-fh-ardoise">Distances égales en des durées égales : x(t + τ) − x(t) = vₓ τ = {fr(u.v * tau, 2)} m.</p>
              </>
            ) : (
              <>
                <Tex bloc expr={`x_A = x_{A0} + v_A t \\qquad x_B = x_{B0} + v_B\\,(t-t_{\\text{départ}})\\ \\text{pour } t \\geq t_{\\text{départ}}`} />
                {d.retard === 0 && d.vA !== d.vB ? (
                  <Tex bloc expr={`x_A = x_B \;\\Rightarrow\; t_r = \\dfrac{x_{B0}-x_{A0}}{v_A-v_B} = \\dfrac{${fr(d.xB0, 2)} ${d.xA0 < 0 ? "+" : "-"} ${fr(Math.abs(d.xA0), 2)}}{${fr(d.vA, 2)} ${d.vB < 0 ? "+" : "-"} ${fr(Math.abs(d.vB), 2)}} = ${fr((d.xB0 - d.xA0) / (d.vA - d.vB), 3)}\\ \\text{s}`} />
                ) : (
                  <p className="text-sm text-fh-ardoise">{d.retard > 0 ? "Départ retardé : B reste en x_B0 jusqu'à l'instant de départ, puis x_B = x_B0 + v_B (t − t_départ). On cherche la rencontre phase par phase." : "Vitesses égales : l'équation x_A = x_B n'a pas de solution unique (aucune division par v_A − v_B = 0)."}</p>
                )}
                <p className="text-sm text-fh-ardoise">Condition de rencontre : mêmes positions au même instant, avec t dans l&apos;intervalle étudié.</p>
              </>
            )}
          </div>
        </Panneau>
      )}
      <QuizCin id="mru" />
    </div>
  );
}
