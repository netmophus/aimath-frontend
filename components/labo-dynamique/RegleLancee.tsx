"use client";

import { useMemo, useState } from "react";
import { IconRulerMeasure } from "@tabler/icons-react";

import {
  REGLE_DEFAUT,
  chronophotographieRegle,
  dureeRegle,
  etatRegle,
  instantContactRegle,
  regleAuSolDepart,
  type EtatRegle,
  type ParamsRegle,
} from "@/lib/dynamiqueSolide";
import { activitesRegle } from "@/lib/dynamiqueSolideActivites";
import { Alerte, Curseur, Graphique, Interrupteur, Legende, Tex, Valeur, Vecteur, fmt, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "./experience";

const COULEUR_A = "#D97706";
const COULEUR_B = "#BE185D";
const COULEUR_G = "#2563EB";
const COULEURS_COMPARAISON = ["#64748B", "#D97706", "#BE185D"];
const HMAX = 280;

const SCENARIOS: Array<{ id: string; libelle: string; params: Partial<ParamsRegle> }> = [
  { id: "cours", libelle: "Cours : un tour par seconde", params: REGLE_DEFAUT },
  { id: "translation", libelle: "Translation (ω = 0)", params: { ...REGLE_DEFAUT, omega: 0 } },
  { id: "rapide", libelle: "Rotation rapide", params: { ...REGLE_DEFAUT, omega: 12.56 } },
  { id: "chute", libelle: "Lâchée sans vitesse", params: { ...REGLE_DEFAUT, v0: 0, y0: 1.5, omega: 4 } },
];

const COLONNES: ColonneReleve[] = [
  { id: "omega", etiquette: "ω", unite: "rad/s", decimales: 2 },
  { id: "tc", etiquette: "t contact", unite: "s", decimales: 3 },
  { id: "xG", etiquette: "x_G", unite: "m", decimales: 2 },
  { id: "xA", etiquette: "x_A", unite: "m", decimales: 2 },
  { id: "xB", etiquette: "x_B", unite: "m", decimales: 2 },
];

const ETIQUETTES_REGLAGES: Record<string, string> = { v0: "v₀ = {v} m/s", beta: "β = {v}°", omega: "ω = {v} rad/s", y0: "y₀ = {v} m", theta0: "θ₀ = {v}°", L: "L = {v} m" };

interface Regle {
  p: ParamsRegle;
  tc: number;
  couleur: string;
}
interface Opts {
  vitesses: boolean;
  accelerations: boolean;
  poids: boolean;
  chrono: boolean;
}
interface Etendue {
  xmin: number;
  xmax: number;
  ymax: number;
  kV: number;
  kF: number;
  kA: number;
}

/** ω = 0 ne se compare pas à lui-même : on propose alors 0, 3 et 6 rad/s. */
const omegasComparaison = (omega: number) => (Math.abs(omega) < 1e-9 ? [0, 3, 6] : [0, omega, 2 * omega]);

function Scene({ W, regles, t, o, dtChrono, etendue, comparer }: { W: number; regles: Regle[]; t: number; o: Opts; dtChrono: number; etendue: Etendue; comparer: boolean }) {
  const principal = regles[comparer ? 1 : 0];
  const sx = Math.max(etendue.xmax - etendue.xmin + 1.4, 3);
  const sy = Math.max(etendue.ymax + 0.9, 2);
  const kx = (W - 40) / sx;
  // hauteur adaptée à la largeur : pas de grand vide au-dessus d'une trajectoire plate (smartphone)
  const H = Math.round(Math.min(HMAX, Math.max(176, sy * kx + 84)));
  const k = Math.min(kx, (H - 74) / sy);
  const X = (x: number) => 20 + (x - etendue.xmin + 0.3) * k + Math.max(0, (W - 40 - sx * k) / 2);
  const Y = (y: number) => H - 40 - y * k;
  const chemin = (r: Regle, f: (e: EtatRegle) => { x: number; y: number }, jusqu: number) => {
    const n = 90;
    return Array.from({ length: n + 1 }, (_, i) => {
      const q = f(etatRegle(r.p, (Math.min(jusqu, r.tc) * i) / n));
      return `${i === 0 ? "M" : "L"}${X(q.x).toFixed(1)} ${Y(q.y).toFixed(1)}`;
    }).join("");
  };
  const e = etatRegle(principal.p, Math.min(t, principal.tc));
  const sens = principal.p.omega >= 0 ? 1 : -1;
  // flèche de rotation autour de G
  const rr = 16;
  const arc = Array.from({ length: 22 }, (_, i) => {
    const a = (sens * i * Math.PI * 1.5) / 21;
    return `${i === 0 ? "M" : "L"}${(X(e.G.x) + rr * Math.cos(a)).toFixed(1)} ${(Y(e.G.y) - rr * Math.sin(a)).toFixed(1)}`;
  }).join("");
  const aFin = sens * Math.PI * 1.5;
  const fin = { x: X(e.G.x) + rr * Math.cos(aFin), y: Y(e.G.y) - rr * Math.sin(aFin) };
  const tg = { x: -sens * Math.sin(aFin), y: -sens * Math.cos(aFin) }; // tangente en coordonnées écran
  const nm = { x: -tg.y, y: tg.x };
  const pointe = `${fin.x + tg.x * 8},${fin.y + tg.y * 8} ${fin.x + nm.x * 4.5},${fin.y + nm.y * 4.5} ${fin.x - nm.x * 4.5},${fin.y - nm.y * 4.5}`;
  const ghosts = o.chrono && !comparer ? chronophotographieRegle(principal.p, dtChrono, Math.min(t, principal.tc)) : [];
  const nomPos = (r: EtatRegle, sgn: 1 | -1) => ({ x: X(sgn > 0 ? r.B.x : r.A.x) + sgn * Math.cos(r.theta) * 15, y: Y(sgn > 0 ? r.B.y : r.A.y) - sgn * Math.sin(r.theta) * 15 + 5 });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Règle de ${fmt(principal.p.L, 2)} m lancée avec une vitesse de ${fmt(principal.p.v0, 1)} m/s à ${fmt(principal.p.beta, 1)} degrés et tournant à ${fmt(principal.p.omega, 2)} rad/s ; à t = ${fmt(t)} s, G est à (${fmt(e.G.x)} ; ${fmt(e.G.y)}) m`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={12} y={22} fontSize={16} fontWeight={700} fill={CS.profond}>
        t = {fmt(t)} s
      </text>
      <line x1={8} y1={Y(0)} x2={W - 8} y2={Y(0)} stroke="#64748B" strokeWidth={2.2} />
      <text x={W - 12} y={Y(0) + 18} fontSize={13} fill="#64748B" textAnchor="end">
        sol
      </text>
      {/* trajectoire parabolique de G (entière, en pointillés) */}
      <path d={chemin(principal, (s) => s.G, principal.tc)} fill="none" stroke={COULEUR_G} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="6 5" />
      <path d={chemin(principal, (s) => s.G, t)} fill="none" stroke={COULEUR_G} strokeWidth={2.4} strokeDasharray="6 5" />
      {comparer
        ? regles.map((r) => <path key={r.couleur} d={chemin(r, (s) => s.A, t)} fill="none" stroke={r.couleur} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />)
        : (
          <>
            <path d={chemin(principal, (s) => s.A, t)} fill="none" stroke={COULEUR_A} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
            <path d={chemin(principal, (s) => s.B, t)} fill="none" stroke={COULEUR_B} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      {/* chronophotographie : positions à intervalles de temps égaux */}
      {ghosts.map((g, i) => (
        <g key={i} opacity={0.55}>
          <line x1={X(g.A.x)} y1={Y(g.A.y)} x2={X(g.B.x)} y2={Y(g.B.y)} stroke="#94A3B8" strokeWidth={5} strokeLinecap="round" />
          <circle cx={X(g.A.x)} cy={Y(g.A.y)} r={3.5} fill={COULEUR_A} />
          <circle cx={X(g.B.x)} cy={Y(g.B.y)} r={3.5} fill={COULEUR_B} />
          <circle cx={X(g.G.x)} cy={Y(g.G.y)} r={3.5} fill={COULEUR_G} />
        </g>
      ))}
      {/* règle(s) à l'instant t */}
      {(comparer ? regles : [principal]).map((r, idx) => {
        const s = etatRegle(r.p, Math.min(t, r.tc));
        const col = comparer ? r.couleur : "#64748B";
        return (
          <g key={idx}>
            <line x1={X(s.A.x)} y1={Y(s.A.y)} x2={X(s.B.x)} y2={Y(s.B.y)} stroke={col} strokeOpacity={comparer ? 0.75 : 1} strokeWidth={8} strokeLinecap="round" />
            <circle cx={X(s.A.x)} cy={Y(s.A.y)} r={6} fill={comparer ? col : COULEUR_A} stroke="#fff" strokeWidth={1.6} />
            <circle cx={X(s.B.x)} cy={Y(s.B.y)} r={6} fill={comparer ? col : COULEUR_B} stroke="#fff" strokeWidth={1.6} />
          </g>
        );
      })}
      <circle cx={X(e.G.x)} cy={Y(e.G.y)} r={6} fill={COULEUR_G} stroke="#fff" strokeWidth={2} />
      {!comparer && (
        <g>
          <text {...nomPos(e, -1)} fontSize={15} fontStyle="italic" fontWeight={700} fill={COULEUR_A} textAnchor="middle">
            A
          </text>
          <text {...nomPos(e, 1)} fontSize={15} fontStyle="italic" fontWeight={700} fill={COULEUR_B} textAnchor="middle">
            B
          </text>
        </g>
      )}
      <text x={X(e.G.x) + 9} y={Y(e.G.y) - 22} fontSize={15} fontStyle="italic" fontWeight={700} fill={COULEUR_G}>
        G
      </text>
      {Math.abs(principal.p.omega) > 1e-9 && (
        <g>
          <path d={arc} fill="none" stroke={CS.tension} strokeWidth={2.2} />
          <polygon points={pointe} fill={CS.tension} />
        </g>
      )}
      {o.poids && <Vecteur x={X(e.G.x)} y={Y(e.G.y) + 4} dx={0} dy={e.poids * etendue.kF} couleur={CS.poids} symbole="P" />}
      {o.vitesses && <Vecteur x={X(e.G.x)} y={Y(e.G.y)} dx={e.vG.x * etendue.kV} dy={-e.vG.y * etendue.kV} couleur={CS.vitesse} symbole="v_G" />}
      {o.accelerations && <Vecteur x={X(e.G.x) + 26} y={Y(e.G.y)} dx={0} dy={-e.aG.y * etendue.kA} couleur={CS.acceleration} symbole="a_G" />}
    </svg>
  );
}

export default function RegleLancee({ initial = REGLE_DEFAUT }: { initial?: ParamsRegle }) {
  const [p, setP] = useState<ParamsRegle>(initial);
  const [scen, setScen] = useState<string | null>(initial === REGLE_DEFAUT ? "cours" : null);
  const [comparer, setComparer] = useState(false);
  const [dtChrono, setDtChrono] = useState(0.125);
  const [o, setO] = useState<Opts>({ vitesses: true, accelerations: false, poids: true, chrono: true });
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const [ajuste, setAjuste] = useState(false);

  const regles: Regle[] = useMemo(() => {
    if (!comparer) return [{ p, tc: dureeRegle(p), couleur: COULEUR_A }];
    return omegasComparaison(p.omega).map((w, i) => {
      const q = { ...p, omega: w };
      return { p: q, tc: dureeRegle(q), couleur: COULEURS_COMPARAISON[i] };
    });
  }, [p, comparer]);
  const principal = regles[comparer ? 1 : 0];
  const duree = Math.max(0.1, ...regles.map((r) => r.tc));
  const h = useHorloge(duree);
  const t = h.t;
  const contact = instantContactRegle(principal.p);

  const etendue = useMemo<Etendue>(() => {
    let xmin = Infinity;
    let xmax = -Infinity;
    let ymax = 0;
    let vm = 1;
    for (const r of regles) {
      for (let i = 0; i <= 80; i++) {
        const s = etatRegle(r.p, (r.tc * i) / 80);
        for (const q of [s.A, s.B, s.G]) {
          xmin = Math.min(xmin, q.x);
          xmax = Math.max(xmax, q.x);
          ymax = Math.max(ymax, q.y);
        }
        vm = Math.max(vm, Math.hypot(s.vG.x, s.vG.y));
      }
    }
    return { xmin, xmax, ymax, kV: 52 / vm, kF: 44 / Math.max(p.m * p.g, 1e-9), kA: 40 / Math.max(p.g, 1e-9) };
  }, [regles, p.m, p.g]);

  const maj = (m: Partial<ParamsRegle>) => {
    setP((q) => {
      const n = { ...q, ...m };
      if (regleAuSolDepart(n)) {
        n.y0 = Math.ceil((n.L / 2) * Math.abs(Math.sin((n.theta0 * Math.PI) / 180)) * 100) / 100 + 0.05;
        setAjuste(true);
      } else setAjuste(false);
      return n;
    });
    setScen(null);
    h.arreter();
  };
  const choisir = (id: string) => {
    const s = SCENARIOS.find((x) => x.id === id);
    if (!s) return;
    setP((q) => ({ ...q, ...s.params }));
    setAjuste(false);
    setScen(id);
    h.arreter();
  };
  const reprendre = () => {
    setP(initial);
    setAjuste(false);
    setScen(initial === REGLE_DEFAUT ? "cours" : null);
    h.arreter();
  };

  const te = Math.min(t, principal.tc);
  const e = etatRegle(principal.p, te);
  const fin = etatRegle(principal.p, principal.tc);
  const releve = () => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { omega: principal.p.omega, tc: principal.tc, xG: fin.G.x, xA: fin.A.x, xB: fin.B.x }]));
  const sg = (u: number) => etatRegle(principal.p, Math.min(u, principal.tc));
  const deg = ((((e.theta * 180) / Math.PI) % 360) + 360) % 360;
  const atteint = t >= duree - 1e-9 && contact !== null;

  // comparaison : G identique sur l'intervalle commun, extrémités différentes
  const comp = useMemo(() => {
    if (!comparer) return null;
    const tCommun = Math.min(...regles.map((r) => r.tc));
    let ecartG = 0;
    let ecartA = 0;
    for (let i = 0; i <= 100; i++) {
      const u = (tCommun * i) / 100;
      const s = regles.map((r) => etatRegle(r.p, u));
      for (let j = 1; j < s.length; j++) {
        ecartG = Math.max(ecartG, Math.hypot(s[j].G.x - s[0].G.x, s[j].G.y - s[0].G.y));
        ecartA = Math.max(ecartA, Math.hypot(s[j].A.x - s[0].A.x, s[j].A.y - s[0].A.y));
      }
    }
    return { tCommun, ecartG, ecartA };
  }, [comparer, regles]);

  const etapes = [
    { titre: "Mouvement de G", contenu: <p>Le poids est la seule force (champ uniforme, air négligé) : G a un mouvement de chute libre, quelle que soit la rotation de la règle.</p> },
    {
      titre: "Équations horaires de G",
      contenu: (
        <>
          <Tex bloc expr={String.raw`x_G(t) = v_0\cos\beta\;t \qquad y_G(t) = y_0 + v_0\sin\beta\;t - \tfrac12 g t^2`} />
          <Tex bloc expr={String.raw`x_G(${fmt(te)}) = ${fmt(e.G.x, 2)}\ \text{m} \qquad y_G(${fmt(te)}) = ${fmt(e.G.y, 2)}\ \text{m}`} />
        </>
      ),
    },
    {
      titre: "Rotation autour de G",
      contenu: (
        <>
          <Tex bloc expr={String.raw`\theta(t) = \theta_0 + \omega\,t`} />
          <Tex bloc expr={String.raw`\theta(${fmt(te)}) = ${fmt(principal.p.theta0, 1)}^\circ + ${fmt(principal.p.omega, 2)}\times ${fmt(te)}\ \text{rad} \;\Rightarrow\; ${fmt(deg, 1)}^\circ`} />
        </>
      ),
    },
    {
      titre: "Extrémités",
      contenu: (
        <>
          <Tex bloc expr={String.raw`x_{A,B} = x_G \mp \tfrac L2\cos\theta \qquad y_{A,B} = y_G \mp \tfrac L2\sin\theta`} />
          <Tex bloc expr={String.raw`\vec v_A = \vec v_G + \vec\omega\wedge\overrightarrow{GA}`} />
          <p>AB = {fmt(e.AB, 3)} m reste égale à L : le solide est indéformable.</p>
        </>
      ),
    },
  ];

  return (
    <CadreExperience
      titre="Lancer d'une règle"
      icone={<IconRulerMeasure size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          Le centre d&apos;inertie G de la règle décrit une <b>parabole</b> comme un point matériel soumis au poids ; la règle tourne en plus autour de G : <b>θ = θ₀ + ω t</b>.
        </>
      }
      scene={
        <>
          <ZoneScene>{(W) => <Scene W={W} regles={regles} t={t} o={o} dtChrono={dtChrono} etendue={etendue} comparer={comparer} />}</ZoneScene>
          <Legende
            elements={
              comparer
                ? [
                    { symbole: "G", libelle: "trajectoire commune de G", couleur: COULEUR_G },
                    ...regles.map((r) => ({ symbole: `ω = ${fmt(r.p.omega, 2)}`, libelle: "règle et trajectoire de A", couleur: r.couleur })),
                  ]
                : [
                    { symbole: "G", libelle: "centre d'inertie (parabole)", couleur: COULEUR_G },
                    { symbole: "A", libelle: "extrémité A", couleur: COULEUR_A },
                    { symbole: "B", libelle: "extrémité B", couleur: COULEUR_B },
                    { symbole: "ω", libelle: `rotation ${principal.p.omega >= 0 ? "dans le sens trigonométrique" : "dans le sens horaire"}`, couleur: CS.tension },
                    ...(o.poids ? [{ symbole: "P", libelle: "poids", couleur: CS.poids }] : []),
                    ...(o.vitesses ? [{ symbole: "v_G", libelle: "vitesse de G", couleur: CS.vitesse }] : []),
                    ...(o.accelerations ? [{ symbole: "a_G", libelle: "accélération de G (= g)", couleur: CS.acceleration }] : []),
                  ]
            }
          />
          <Echelles
            items={[
              ...(o.poids && !comparer ? [{ k: etendue.kF, unite: "N", couleur: CS.poids, libelle: "Poids" }] : []),
              ...(o.vitesses && !comparer ? [{ k: etendue.kV, unite: "m/s", couleur: CS.vitesse, libelle: "Vitesse" }] : []),
              ...(o.accelerations && !comparer ? [{ k: etendue.kA, unite: "m/s²", couleur: CS.acceleration, libelle: "Accélération" }] : []),
            ]}
          />
        </>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} pas={0.05} />}
      scenarios={SCENARIOS.map(({ id, libelle }) => ({ id, libelle }))}
      scenarioActif={scen}
      onScenario={choisir}
      onReprendre={reprendre}
      alerte={
        ajuste ? (
          <Alerte ton="info">La hauteur a été relevée à {fmt(p.y0, 2)} m : la règle ne doit pas toucher le sol au départ.</Alerte>
        ) : atteint ? (
          <Alerte ton="info">Une extrémité touche le sol à t = {fmt(principal.tc, 3)} s : l&apos;animation s&apos;arrête (aucun modèle de choc n&apos;est développé).</Alerte>
        ) : undefined
      }
      parametres={
        <>
          <Curseur etiquette="Longueur de la règle L" valeur={p.L} min={0.1} max={1.5} pas={0.05} onChange={(v) => maj({ L: v })} unite="m" decimales={2} />
          <Curseur etiquette="Masse m" valeur={p.m} min={0.05} max={2} pas={0.05} onChange={(v) => maj({ m: v })} unite="kg" decimales={2} />
          <Curseur etiquette="Hauteur initiale de G" valeur={p.y0} min={0} max={5} pas={0.05} onChange={(v) => maj({ y0: v })} unite="m" decimales={2} />
          <Curseur etiquette="Vitesse initiale v₀" valeur={p.v0} min={0} max={15} pas={0.1} onChange={(v) => maj({ v0: v })} unite="m/s" decimales={1} />
          <Curseur etiquette="Angle de lancement β" valeur={p.beta} min={-90} max={90} pas={0.5} onChange={(v) => maj({ beta: v })} unite="°" decimales={1} />
          <Curseur etiquette="Angle initial de la règle θ₀" valeur={p.theta0} min={0} max={360} pas={5} onChange={(v) => maj({ theta0: v })} unite="°" decimales={0} />
          <Curseur etiquette="Vitesse angulaire ω" valeur={p.omega} min={-20} max={20} pas={0.1} onChange={(v) => maj({ omega: v })} unite="rad/s" decimales={2} />
          <Curseur etiquette="Pesanteur g" valeur={p.g} min={1} max={20} pas={0.01} onChange={(v) => maj({ g: v })} unite="m/s²" decimales={2} />
          {o.chrono && !comparer && <Curseur etiquette="Intervalle de la chronophotographie" valeur={dtChrono} min={0.05} max={0.25} pas={0.025} onChange={setDtChrono} unite="s" decimales={3} />}
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Comparer trois vitesses angulaires" coche={comparer} onChange={(c) => { setComparer(c); h.arreter(); }} />
          <Interrupteur etiquette="Chronophotographie" coche={o.chrono} onChange={(c) => setO((q) => ({ ...q, chrono: c }))} />
          <Interrupteur etiquette="Poids" coche={o.poids} onChange={(c) => setO((q) => ({ ...q, poids: c }))} />
          <Interrupteur etiquette="Vitesse de G" coche={o.vitesses} onChange={(c) => setO((q) => ({ ...q, vitesses: c }))} />
          <Interrupteur etiquette="Accélération de G" coche={o.accelerations} onChange={(c) => setO((q) => ({ ...q, accelerations: c }))} />
        </>
      }
      resultats={
        <>
          <GrilleResultats>
            <Valeur etiquette="Centre d'inertie G">
              ({fmt(e.G.x, 2)} ; {fmt(e.G.y, 2)}) m
            </Valeur>
            <Valeur etiquette="Vitesse de G">
              ({fmt(e.vG.x, 2)} ; {fmt(e.vG.y, 2)}) m/s
            </Valeur>
            <Valeur etiquette="Accélération de G">
              (0 ; {fmt(e.aG.y, 2)}) m/s²
            </Valeur>
            <Valeur etiquette="Angle θ de la règle">{fmt(deg, 1)}°</Valeur>
            <Valeur etiquette="Extrémité A">
              ({fmt(e.A.x, 2)} ; {fmt(e.A.y, 2)}) m
            </Valeur>
            <Valeur etiquette="Extrémité B">
              ({fmt(e.B.x, 2)} ; {fmt(e.B.y, 2)}) m
            </Valeur>
            <Valeur etiquette="Longueur AB">{fmt(e.AB, 3)} m</Valeur>
            <Valeur etiquette="Poids P = m g">{fmt(e.poids, 2)} N</Valeur>
            <Valeur etiquette="Vitesses ‖v_A‖ ; ‖v_B‖">
              {fmt(Math.hypot(e.vA.x, e.vA.y), 2)} ; {fmt(Math.hypot(e.vB.x, e.vB.y), 2)} m/s
            </Valeur>
            <Valeur etiquette="Contact avec le sol">{contact === null ? "aucun (limite 10 s)" : `t = ${fmt(contact, 3)} s`}</Valeur>
          </GrilleResultats>
          {comp && (
            <div className="min-w-0 overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white">
              <table className="w-full border-collapse text-sm">
                <caption className="bg-[#eef4ff] px-2.5 py-1.5 text-left text-xs font-bold text-[#102A66]">Comparaison des trois règles</caption>
                <tbody className="tabular-nums text-[#102A66]">
                  {regles.map((r) => (
                    <tr key={r.couleur} className="border-t border-[#e7eefc]">
                      <th scope="row" className="px-2.5 py-1.5 text-left font-semibold" style={{ color: r.couleur }}>
                        ω = {fmt(r.p.omega, 2)} rad/s
                      </th>
                      <td className="px-2.5 py-1.5">contact à {fmt(r.tc, 3)} s</td>
                    </tr>
                  ))}
                  <tr className="border-t border-[#e7eefc]">
                    <th scope="row" className="px-2.5 py-1.5 text-left font-semibold">
                      Écart maximal sur G
                    </th>
                    <td className="px-2.5 py-1.5">{fmt(comp.ecartG, 4)} m (sur [0 ; {fmt(comp.tCommun, 3)} s])</td>
                  </tr>
                  <tr className="border-t border-[#e7eefc]">
                    <th scope="row" className="px-2.5 py-1.5 text-left font-semibold">
                      Écart maximal sur A
                    </th>
                    <td className="px-2.5 py-1.5">{fmt(comp.ecartA, 3)} m</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Altitudes" unite="m" series={[{ f: (u) => sg(u).G.y, couleur: COULEUR_G, libelle: "y_G", pointille: true }, { f: (u) => sg(u).A.y, couleur: COULEUR_A, libelle: "y_A" }, { f: (u) => sg(u).B.y, couleur: COULEUR_B, libelle: "y_B" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={contact !== null ? [{ t: contact, libelle: "sol" }] : []} />
          <Graphique compact adaptatif titre="Normes des vitesses" unite="m/s" series={[{ f: (u) => Math.hypot(sg(u).vG.x, sg(u).vG.y), couleur: COULEUR_G, libelle: "v_G", pointille: true }, { f: (u) => Math.hypot(sg(u).vA.x, sg(u).vA.y), couleur: COULEUR_A, libelle: "v_A" }, { f: (u) => Math.hypot(sg(u).vB.x, sg(u).vB.y), couleur: COULEUR_B, libelle: "v_B" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Longueur AB" unite="m" series={[{ f: (u) => sg(u).AB, couleur: CS.profond, libelle: "AB" }, { f: () => 0, couleur: "#94A3B8", libelle: "0" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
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
              Relève la portée de G (x_G au contact) et la position des extrémités pour plusieurs valeurs de ω : <b>x_G ne dépend de ω que par l&apos;instant du contact</b>, alors que x_A et x_B changent.
            </>
          }
        />
      }
      activites={<ActivitesGuidees activites={activitesRegle()} appliquer={(r) => maj(r)} etiquettes={ETIQUETTES_REGLAGES} />}
      etapes={etapes}
    />
  );
}
