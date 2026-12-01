"use client";

import { useMemo, useState } from "react";
import { IconTriangle } from "@tabler/icons-react";

import { rad } from "@/lib/dynamique";
import {
  PLAN_COURS,
  PLAN_FROTTEMENT_DEFAUT,
  angleLimiteAdherence,
  dureePlanFrottement,
  reactionTotale,
  resteImmobile,
  trajetPlanFrottement,
  type ParamsPlanFrottement,
} from "@/lib/dynamiqueSolide";
import { activitesPlan } from "@/lib/dynamiqueSolideActivites";
import { Alerte, Curseur, Graphique, Interrupteur, Legende, Tex, Valeur, Vecteur, elargir, fmt, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "./experience";

const SCENARIOS: Array<{ id: string; libelle: string; params: Partial<ParamsPlanFrottement> }> = [
  { id: "cours", libelle: "Cours : 4 kg, 30°", params: PLAN_COURS },
  { id: "sans", libelle: "Sans frottement", params: { m: 2, alpha: 30, g: 10, mus: 0, muk: 0, v0: 0, x0: 0.5, L: 6 } },
  { id: "adherence", libelle: "Il reste immobile", params: { m: 2, g: 10, alpha: 20, mus: 0.6, muk: 0.4, v0: 0, x0: 0.5, L: 6 } },
  { id: "glisse", libelle: "Il glisse", params: { m: 2, g: 10, alpha: 45, mus: 0.6, muk: 0.4, v0: 0, x0: 0.5, L: 6 } },
  { id: "monte", libelle: "Lancé vers le haut", params: { m: 2, g: 10, alpha: 30, mus: 0.4, muk: 0.3, v0: -6, x0: 5.5, L: 8 } },
];

const COLONNES: ColonneReleve[] = [
  { id: "alpha", etiquette: "α", unite: "°", decimales: 1 },
  { id: "tan", etiquette: "tan α", decimales: 3 },
  { id: "mus", etiquette: "μs", decimales: 2 },
  { id: "a", etiquette: "a", unite: "m/s²", decimales: 3 },
  { id: "f", etiquette: "f", unite: "N", decimales: 2 },
];

const HMAX = 330;
const BAS_PX = 78; // place sous le sol pour la flèche du poids

const ETIQUETTES_REGLAGES: Record<string, string> = { m: "m = {v} kg", alpha: "α = {v}°", mus: "μs = {v}", muk: "μc = {v}", v0: "v₀ = {v} m/s", x0: "x₀ = {v} m", L: "L = {v} m", g: "g = {v} m/s²" };

interface Opts {
  forces: boolean;
  composantes: boolean;
  reaction: boolean;
  vitesse: boolean;
  acceleration: boolean;
}

function Scene({ W, p, t, o, tr, k }: { W: number; p: ParamsPlanFrottement; t: number; o: Opts; tr: ReturnType<typeof trajetPlanFrottement>; k: { kF: number; kV: number; kA: number } }) {
  const al = rad(p.alpha);
  const LP = Math.max(150, Math.min(560, (W - 90) / Math.max(Math.cos(al), 0.05), (HMAX - BAS_PX - 44) / Math.max(Math.sin(al), 0.05)));
  // hauteur adaptée au plan : pas de grand vide au-dessus d'un plan peu incliné (smartphone)
  const H = Math.round(Math.min(HMAX, Math.max(210, LP * Math.sin(al) + 44 + BAS_PX)));
  const SOL = H - BAS_PX;
  const BAS = { x: W - 58, y: SOL };
  const u = { x: Math.cos(al), y: Math.sin(al) }; // le long de la pente, vers le bas
  const n = { x: Math.sin(al), y: -Math.cos(al) }; // normale sortante
  const haut = { x: BAS.x - LP * u.x, y: BAS.y - LP * u.y };
  const marge = 26;
  const sPx = (d: number) => marge + (Math.min(Math.max(d, 0), p.L) / p.L) * (LP - 2 * marge);
  const pos = (d: number, hh: number) => ({ x: haut.x + u.x * sPx(d) + n.x * hh, y: haut.y + u.y * sPx(d) + n.y * hh });
  const x = tr.x(t);
  const v = tr.v(t);
  const a = tr.a(t);
  const seg = tr.segmentA(t);
  const G = pos(x, 13);
  const P = p.m * p.g;
  const N = P * Math.cos(al);
  const f = seg.f;
  const { kF, kV, kA } = k;
  const arc = Array.from({ length: 15 }, (_, k) => {
    const ff = Math.PI + (al * k) / 14;
    return `${k === 0 ? "M" : "L"} ${(BAS.x + 46 * Math.cos(ff)).toFixed(1)} ${(BAS.y + 46 * Math.sin(ff)).toFixed(1)}`;
  }).join(" ");
  const fm = Math.PI + al / 2;
  const Px = P * Math.sin(al);
  const Py = N;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Plan incliné de ${fmt(p.alpha, 1)} degrés, solide de ${fmt(p.m, 2)} kg à ${fmt(x)} mètres du sommet à t = ${fmt(t)} s, vitesse ${fmt(v)} m/s`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={12} y={24} fontSize={16} fontWeight={700} fill={CS.profond}>
        t = {fmt(t)} s
      </text>
      <polygon points={`${haut.x},${haut.y} ${BAS.x},${BAS.y} ${haut.x},${SOL}`} fill="#e7eefc" stroke="#334155" strokeWidth={2} strokeLinejoin="round" />
      <line x1={14} y1={SOL} x2={W - 8} y2={SOL} stroke="#334155" strokeWidth={2.5} />
      <path d={arc} fill="none" stroke="#334155" strokeWidth={1.6} />
      <text x={BAS.x + 64 * Math.cos(fm)} y={BAS.y + 64 * Math.sin(fm) + 5} fontSize={16} fontWeight={700} fill="#334155" textAnchor="middle">
        α
      </text>
      <g transform={`rotate(${p.alpha} ${G.x} ${G.y})`}>
        <rect x={G.x - 20} y={G.y - 13} width={40} height={26} rx={4} fill="#3b82f6" stroke="#fff" strokeWidth={2} />
      </g>
      <circle cx={G.x} cy={G.y} r={3} fill="#fff" />
      {o.composantes && o.forces && (
        <g>
          <Vecteur x={G.x} y={G.y} dx={u.x * Px * kF} dy={u.y * Px * kF} couleur={CS.gris} symbole="Pₓ" pointille />
          <Vecteur x={G.x} y={G.y} dx={-n.x * Py * kF} dy={-n.y * Py * kF} couleur={CS.gris} symbole="P_y" pointille />
        </g>
      )}
      {o.forces && (
        <g>
          <Vecteur x={G.x} y={G.y} dx={0} dy={P * kF} couleur={CS.poids} symbole="P" />
          <Vecteur x={G.x} y={G.y} dx={n.x * N * kF} dy={n.y * N * kF} couleur={CS.normale} symbole="N" />
          {Math.abs(f) > 1e-9 && <Vecteur x={G.x} y={G.y} dx={u.x * f * kF} dy={u.y * f * kF} couleur={CS.frottement} symbole="f" />}
        </g>
      )}
      {o.reaction && Math.abs(f) > 1e-9 && <Vecteur x={G.x} y={G.y} dx={(n.x * N + u.x * f) * kF} dy={(n.y * N + u.y * f) * kF} couleur={CS.tension} symbole="R" pointille />}
      {o.acceleration && <Vecteur x={G.x + n.x * 38} y={G.y + n.y * 38} dx={u.x * a * kA} dy={u.y * a * kA} couleur={CS.acceleration} symbole="a" />}
      {o.vitesse && <Vecteur x={G.x + n.x * 62} y={G.y + n.y * 62} dx={u.x * v * kV} dy={u.y * v * kV} couleur={CS.vitesse} symbole="v" />}
    </svg>
  );
}

export default function PlanFrottement({ initial = PLAN_FROTTEMENT_DEFAUT }: { initial?: ParamsPlanFrottement }) {
  const [p, setP] = useState<ParamsPlanFrottement>(initial);
  const [scen, setScen] = useState<string | null>(null);
  const [o, setO] = useState<Opts>({ forces: true, composantes: false, reaction: false, vitesse: true, acceleration: true });
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const tr = useMemo(() => trajetPlanFrottement(p), [p]);
  const duree = useMemo(() => dureePlanFrottement(p), [p]);
  const k = useMemo(() => {
    const P0 = p.m * p.g;
    const vMax = Math.max(Math.abs(p.v0), ...Array.from({ length: 41 }, (_, i) => Math.abs(tr.v((tr.tFin * i) / 40))), 1);
    const aMax = Math.max(...Array.from({ length: 41 }, (_, i) => Math.abs(tr.a((tr.tFin * i) / 40))), 1);
    return { kF: 74 / Math.max(P0, 1), kV: 80 / vMax, kA: 64 / aMax };
  }, [p, tr]);
  const h = useHorloge(duree);
  const t = Math.min(h.t, duree);

  const maj = (m: Partial<ParamsPlanFrottement>) => {
    setP((q) => {
      const r = { ...q, ...m };
      // cohérence : μk ≤ μs
      if (m.mus !== undefined && r.muk > r.mus) r.muk = r.mus;
      if (m.muk !== undefined && r.mus < r.muk) r.mus = r.muk;
      return r;
    });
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

  const al = rad(p.alpha);
  const P = p.m * p.g;
  const N = P * Math.cos(al);
  const Px = P * Math.sin(al);
  const seg = tr.segmentA(t);
  const f = seg.f;
  const v = tr.v(t);
  const x = tr.x(t);
  const a = tr.a(t);
  const { R, phi } = reactionTotale(N, f);
  const tanA = Math.tan(al);
  const lim = angleLimiteAdherence(p.mus);
  const immobile = resteImmobile(p) && p.v0 === 0;
  const frott = p.mus > 0 || p.muk > 0;
  const regimeTexte = seg.regime === "glissement" ? "Glissement : frottement cinétique f = μk N" : seg.regime === "bloque" ? "Équilibre : frottement statique f = mg sin α" : "Au repos, sans force motrice";
  const aInit = tr.a(0.001);

  const releve = () => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { alpha: p.alpha, tan: tanA, mus: p.mus, a: aInit, f: tr.frottement(0.001) }]));
  const bm = elargir(p.m, 0.5, 10);
  const bg = elargir(p.g, 1, 20);

  const etapes = [
    { titre: "Système et référentiel", contenu: <p>Le solide (masse m = {fmt(p.m, 2)} kg) assimilé à G, référentiel terrestre galiléen. Repère (G, x, y) : x le long de la pente vers le bas, y perpendiculaire au plan.</p> },
    { titre: "Bilan des forces extérieures", contenu: <p>Le poids <b style={{ color: CS.poids }}>P</b>, la réaction normale <b style={{ color: CS.normale }}>N</b> et, avec frottement, la force de frottement <b style={{ color: CS.frottement }}>f</b> parallèle au plan, opposée au mouvement (ou à la tendance au mouvement). La réaction totale est R = N + f.</p> },
    { titre: "Théorème du centre d'inertie", contenu: <Tex bloc expr={String.raw`\vec P + \vec N + \vec f = m\,\vec a_G`} /> },
    {
      titre: "Projections",
      contenu: (
        <>
          <Tex bloc expr={String.raw`\text{sur } y : \; N - mg\cos\alpha = 0 \;\Rightarrow\; N = mg\cos\alpha`} />
          <Tex bloc expr={String.raw`\text{sur } x : \; mg\sin\alpha + f_x = m\,a_x`} />
        </>
      ),
    },
    {
      titre: "Frottement statique ou cinétique ?",
      contenu: (
        <>
          <p>Au repos, f s&apos;ajuste mais reste limité : |f| ≤ μs N. Le solide ne démarre que si mg sin α dépasse cette limite, soit <b>tan α &gt; μs</b>. Une fois en mouvement, f = μk N.</p>
          <Tex bloc expr={String.raw`\tan\alpha = ${fmt(tanA, 3)} \;${tanA <= p.mus + 1e-12 ? String.raw`\le` : ">"}\; \mu_s = ${fmt(p.mus, 2)}`} />
        </>
      ),
    },
    {
      titre: "Résultat",
      contenu: (
        <Tex
          bloc
          expr={
            seg.regime === "bloque"
              ? String.raw`a = 0 \quad (f = mg\sin\alpha = ${fmt(Px, 2)}\ \text{N} \le \mu_s N = ${fmt(p.mus * N, 2)}\ \text{N})`
              : String.raw`a = g\,(\sin\alpha - \mu_k\cos\alpha) = ${fmt(p.g * (Math.sin(al) - p.muk * Math.cos(al)), 3)}\ \text{m/s}^2 \ \text{(descente)}`
          }
        />
      ),
    },
  ];

  return (
    <CadreExperience
      titre="Plan incliné avec et sans frottement"
      icone={<IconTriangle size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          Sans frottement : <b>a = g sin α</b>. Avec frottement, le solide ne glisse que si <b>tan α &gt; μs</b> ; il accélère alors avec <b>a = g (sin α − μk cos α)</b>.
        </>
      }
      scene={
        <>
          <ZoneScene>{(W) => <Scene W={W} p={p} t={t} o={o} tr={tr} k={k} />}</ZoneScene>
          <Legende
            elements={[
              { symbole: "P", libelle: "poids", couleur: CS.poids },
              { symbole: "N", libelle: "réaction normale", couleur: CS.normale },
              ...(frott ? [{ symbole: "f", libelle: "frottement", couleur: CS.frottement }] : []),
              { symbole: "a", libelle: "accélération", couleur: CS.acceleration },
              { symbole: "v", libelle: "vitesse", couleur: CS.vitesse },
              ...(o.composantes && o.forces ? [{ symbole: "Pₓ, P_y", libelle: "projections de P (pas des forces en plus)", couleur: CS.gris }] : []),
            ]}
          />
          <Echelles
            items={[
              ...(o.forces ? [{ k: k.kF, unite: "N", couleur: CS.poids, libelle: "Forces" }] : []),
              ...(o.acceleration ? [{ k: k.kA, unite: "m/s²", couleur: CS.acceleration, libelle: "Accélération" }] : []),
              ...(o.vitesse ? [{ k: k.kV, unite: "m/s", couleur: CS.vitesse, libelle: "Vitesse" }] : []),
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
        immobile ? (
          <Alerte ton="info">
            tan α = {fmt(tanA, 3)} ≤ μs = {fmt(p.mus, 2)} : lâché sans vitesse, le solide reste immobile. Il glisserait à partir de {fmt(lim, 1)}°.
          </Alerte>
        ) : tr.fin === "butee-max" ? (
          <Alerte ton="info">Le solide atteint le bas du plan à t = {fmt(tr.tFin, 2)} s : la simulation s&apos;arrête.</Alerte>
        ) : tr.fin === "butee-min" ? (
          <Alerte ton="info">Le solide atteint le sommet du plan à t = {fmt(tr.tFin, 2)} s : la simulation s&apos;arrête (le modèle ne décrit pas la sortie du plan).</Alerte>
        ) : undefined
      }
      parametres={
        <>
          <Curseur etiquette="Angle α" valeur={p.alpha} min={0} max={80} pas={1} onChange={(v_) => maj({ alpha: v_ })} unite="°" decimales={1} />
          <Curseur etiquette="Masse m" valeur={p.m} min={bm.min} max={bm.max} pas={0.5} onChange={(v_) => maj({ m: v_ })} unite="kg" />
          <Curseur etiquette="Frottement statique μs" valeur={p.mus} min={0} max={1.5} pas={0.05} onChange={(v_) => maj({ mus: v_ })} decimales={2} />
          <Curseur etiquette="Frottement cinétique μc (≤ μs)" valeur={p.muk} min={0} max={1.5} pas={0.05} onChange={(v_) => maj({ muk: v_ })} decimales={2} />
          <Curseur etiquette="Vitesse initiale v₀ (algébrique, + vers le bas du plan)" valeur={p.v0} min={-10} max={10} pas={0.5} onChange={(v_) => maj({ v0: v_ })} unite="m/s" decimales={1} />
          <Curseur etiquette="Longueur du plan" valeur={p.L} min={3} max={20} pas={1} onChange={(v_) => maj({ L: v_, x0: Math.min(p.x0, v_) })} unite="m" decimales={0} />
          <Curseur etiquette="Position initiale (depuis le sommet)" valeur={p.x0} min={0} max={p.L} pas={0.5} onChange={(v_) => maj({ x0: v_ })} unite="m" decimales={1} />
          <Curseur etiquette="Pesanteur g" valeur={p.g} min={bg.min} max={bg.max} pas={0.01} onChange={(v_) => maj({ g: v_ })} unite="m/s²" decimales={2} />
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Forces" coche={o.forces} onChange={(c) => setO((q) => ({ ...q, forces: c }))} />
          <Interrupteur etiquette="Composantes du poids" coche={o.composantes} onChange={(c) => setO((q) => ({ ...q, composantes: c }))} />
          <Interrupteur etiquette="Réaction totale R" coche={o.reaction} onChange={(c) => setO((q) => ({ ...q, reaction: c }))} />
          <Interrupteur etiquette="Vitesse" coche={o.vitesse} onChange={(c) => setO((q) => ({ ...q, vitesse: c }))} />
          <Interrupteur etiquette="Accélération" coche={o.acceleration} onChange={(c) => setO((q) => ({ ...q, acceleration: c }))} />
        </>
      }
      resultats={
        <>
          <GrilleResultats>
            <Valeur etiquette="Poids P = mg">{fmt(P, 2)} N</Valeur>
            <Valeur etiquette="Réaction normale N">{fmt(N, 2)} N</Valeur>
            <Valeur etiquette="Frottement f (selon x)">{fmt(f, 2)} N</Valeur>
            <Valeur etiquette="Réaction totale R">{fmt(R, 2)} N</Valeur>
            <Valeur etiquette="Angle de R avec la normale">{fmt(phi, 1)}°</Valeur>
            <Valeur etiquette="tan α / μs">
              {fmt(tanA, 3)} / {fmt(p.mus, 2)}
            </Valeur>
            <Valeur etiquette="Accélération a">{fmt(a, 3)} m/s²</Valeur>
            <Valeur etiquette="Vitesse v (selon x)">{fmt(v, 2)} m/s</Valeur>
            <Valeur etiquette="Position x (depuis le sommet)">{fmt(x, 2)} m</Valeur>
          </GrilleResultats>
          <p className="text-xs text-fh-ardoise">
            {regimeTexte}. {frott ? `Angle limite d'adhérence : ${fmt(lim, 1)}°.` : ""}
          </p>
        </>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Vitesse" unite="m/s" series={[{ f: tr.v, couleur: CS.vitesse, libelle: "v" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Position" unite="m" series={[{ f: tr.x, couleur: CS.profond, libelle: "x" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Frottement" unite="N" series={[{ f: tr.frottement, couleur: CS.frottement, libelle: "f" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Accélération" unite="m/s²" series={[{ f: tr.a, couleur: CS.acceleration, libelle: "a" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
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
              Fixe μs (par exemple 0,6) et augmente α pas à pas : relève α, tan α et l&apos;accélération initiale. À partir de quel angle a ≠ 0 ? Compare tan α à μs.
            </>
          }
        />
      }
      activites={<ActivitesGuidees activites={activitesPlan()} appliquer={(r) => maj(r)} etiquettes={ETIQUETTES_REGLAGES} />}
      etapes={etapes}
    />
  );
}
