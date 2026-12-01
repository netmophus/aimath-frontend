"use client";

import { useMemo, useState } from "react";
import { IconBallBasketball } from "@tabler/icons-react";

import {
  ANGLE_LIMITE_IDEAL,
  SPHERE_SOMMET,
  THETA0_MAX,
  V0_MAX,
  angleSeparation,
  bilanSphere,
  reactionSphere,
  reactionInitialeSphere,
  simulerSphere,
  verifierSphere,
  vitesse2Sphere,
  type ParamsSphere,
} from "@/lib/dynamiqueSphereApp";
import { activitesSphere } from "@/lib/dynamiquePhase3Activites";
import { Curseur, Graphique, Interrupteur, Legende, Tex, Valeur, Vecteur, fmt, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, CourbeParametrique, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "./experience";

const rad = (d: number) => (d * Math.PI) / 180;

const SCENARIOS: Array<{ id: string; libelle: string; params: Partial<ParamsSphere> }> = [
  { id: "sommet", libelle: "Départ du sommet", params: { m: 1, R: 2, g: 10, theta0: SPHERE_SOMMET.theta0, v0: 0 } },
  { id: "lance", libelle: "Lancé à 3 m/s", params: { m: 1, R: 2, g: 10, theta0: 5, v0: 3 } },
  { id: "angle", libelle: "Départ à 30°", params: { m: 1, R: 2, g: 10, theta0: 30, v0: 0 } },
  { id: "impossible", libelle: "Contact impossible", params: { m: 1, R: 2, g: 10, theta0: 10, v0: 8 } },
];

const COLONNES: ColonneReleve[] = [
  { id: "v", etiquette: "v", unite: "m/s", decimales: 3 },
  { id: "N", etiquette: "R_N", unite: "N", decimales: 3 },
  { id: "Ec", etiquette: "E_c", unite: "J", decimales: 3 },
  { id: "Em", etiquette: "E_m", unite: "J", decimales: 3 },
];

const ETIQUETTES_REGLAGES: Record<string, string> = { m: "m = {v} kg", R: "R = {v} m", theta0: "θ₀ = {v}°", v0: "v₀ = {v} m/s", g: "g = {v} m/s²" };

interface Opts {
  construction: boolean;
  forces: boolean;
  vitesse: boolean;
  acceleration: boolean;
  trajectoire: boolean;
}

const H_SCENE = 360;

function Scene({ W, p, tr, t, o, ks }: { W: number; p: ParamsSphere; tr: ReturnType<typeof simulerSphere>; t: number; o: Opts; ks: { kF: number; kV: number; kA: number } }) {
  const e = bilanSphere(p, tr, t);
  const R = p.R;
  const xAt = tr.position.x + tr.vitesse.x * tr.tVol;
  const xMax = Math.max(1.25 * R, xAt + 0.25 * R);
  const xMin = -1.25 * R;
  const yMax = 1.35 * R;
  const yMin = -R - 0.25 * R;
  const k = Math.min((W - 24) / (xMax - xMin), (H_SCENE - 36) / (yMax - yMin));
  const H = H_SCENE;
  const X = (x: number) => 12 + (x - xMin) * k;
  const Y = (y: number) => 30 + (yMax - y) * k;
  const cx = X(0);
  const cy = Y(0);
  const G = { x: X(e.pos.x), y: Y(e.pos.y) };
  const thDeg = e.theta;
  const th = thDeg !== null ? rad(thDeg) : null;
  // chemin déjà parcouru (contact) et vol
  const pathContact = () => {
    const fin = Math.min(t, tr.tD);
    const n = 40;
    const pts: string[] = [];
    for (let i = 0; i <= n; i++) {
      const b = bilanSphere(p, tr, (fin * i) / n);
      pts.push(`${i === 0 ? "M" : "L"}${X(b.pos.x).toFixed(1)} ${Y(b.pos.y).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  const pathVol = (jusqua: number) => {
    const n = 40;
    const pts: string[] = [];
    for (let i = 0; i <= n; i++) {
      const b = bilanSphere(p, tr, tr.tD + ((jusqua - tr.tD) * i) / n);
      pts.push(`${i === 0 ? "M" : "L"}${X(b.pos.x).toFixed(1)} ${Y(b.pos.y).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  const enVol = !e.enContact;
  const nGx = enVol ? 0 : Math.sin(th ?? 0); // normale sortante
  const nGy = enVol ? 0 : Math.cos(th ?? 0);
  const velNorm = Math.hypot(e.vitesse.x, e.vitesse.y);
  const sepX = X(tr.position.x);
  const sepY = Y(tr.position.y);
  const rA = Math.min(34, k * R * 0.35);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Solide de ${fmt(p.m, 2)} kg glissant sur une sphère de rayon ${fmt(R, 2)} m ; à t = ${fmt(t)} s : ${e.enContact ? `en contact à θ = ${fmt(thDeg ?? 0, 1)}°, réaction normale ${fmt(e.N, 2)} N` : "mouvement libre après la séparation (réaction normale nulle)"}, vitesse ${fmt(velNorm, 2)} m/s`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={W - 12} y={20} fontSize={14} fontWeight={700} fill={CS.profond} textAnchor="end">
        t = {fmt(t)} s · {e.au_sol ? "au sol" : e.enContact ? "contact" : "mouvement libre"}
      </text>
      <line x1={8} y1={Y(-R)} x2={W - 8} y2={Y(-R)} stroke="#334155" strokeWidth={2.4} />
      <circle cx={cx} cy={cy} r={R * k} fill="#e7eefc" stroke="#334155" strokeWidth={2.4} />
      {o.construction && (
        <g>
          <line x1={cx} y1={Y(R * 1.25)} x2={cx} y2={cy} stroke={CS.gris} strokeWidth={1.6} strokeDasharray="6 5" />
          <circle cx={cx} cy={cy} r={4} fill="#334155" />
          <text x={cx - 10} y={cy + 17} fontSize={14} fontWeight={700} fill="#334155" textAnchor="end">
            C
          </text>
          {th !== null && (
            <g>
              <line x1={cx} y1={cy} x2={G.x} y2={G.y} stroke={CS.gris} strokeWidth={1.6} />
              <path d={`M${cx} ${cy - rA} A ${rA} ${rA} 0 0 1 ${cx + rA * Math.sin(th)} ${cy - rA * Math.cos(th)}`} fill="none" stroke={CS.angle} strokeWidth={2.2} />
              <text x={cx + rA * Math.sin(th / 2) + 8} y={cy - rA * Math.cos(th / 2) - 4} fontSize={14} fontWeight={700} fill={CS.angle}>
                θ = {fmt(thDeg ?? 0, 1)}°
              </text>
              <text x={cx + (G.x - cx) / 2 - 18} y={cy + (G.y - cy) / 2 + 4} fontSize={13} fill="#475569" textAnchor="middle">
                R
              </text>
            </g>
          )}
        </g>
      )}
      {o.trajectoire && (
        <g>
          <path d={pathContact()} fill="none" stroke={CS.profond} strokeWidth={3} />
          {t > tr.tD && !tr.immediat && <circle cx={sepX} cy={sepY} r={5} fill="#fff" stroke={CS.profond} strokeWidth={2.4} />}
          {t > tr.tD && <path d={pathVol(Math.min(t, tr.tD + tr.tVol))} fill="none" stroke={CS.profond} strokeWidth={2.4} strokeDasharray="7 5" />}
          {t > tr.tD && !tr.immediat && (
            <text x={sepX + 10} y={sepY - 8} fontSize={13} fontWeight={700} fill={CS.profond}>
              séparation θ_d = {fmt(tr.thetaD, 1)}°
            </text>
          )}
        </g>
      )}
      <circle cx={G.x} cy={G.y} r={8} fill="#2563EB" stroke="#fff" strokeWidth={2} />
      {o.forces && (
        <g>
          <Vecteur x={G.x} y={G.y} dx={0} dy={e.P * ks.kF} couleur={CS.poids} symbole="P" />
          {e.enContact && <Vecteur x={G.x} y={G.y} dx={nGx * e.N * ks.kF} dy={-nGy * e.N * ks.kF} couleur={CS.normale} symbole="R_N" />}
        </g>
      )}
      {o.vitesse && velNorm > 1e-6 && <Vecteur x={G.x} y={G.y} dx={e.vitesse.x * ks.kV} dy={-e.vitesse.y * ks.kV} couleur={CS.vitesse} symbole="v" />}
      {o.acceleration && (
        <g>
          <Vecteur x={G.x} y={G.y} dx={e.acc.x * ks.kA} dy={-e.acc.y * ks.kA} couleur={CS.acceleration} symbole="a" />
          {e.enContact && th !== null && e.aN > 1e-6 && <Vecteur x={G.x} y={G.y} dx={-Math.sin(th) * e.aN * ks.kA} dy={Math.cos(th) * e.aN * ks.kA} couleur={CS.acceleration} symbole="a_N" pointille />}
        </g>
      )}
    </svg>
  );
}

export default function SphereExp({ initial = SPHERE_SOMMET }: { initial?: ParamsSphere }) {
  const [p, setP] = useState<ParamsSphere>(initial);
  const [scen, setScen] = useState<string | null>(null);
  const [o, setO] = useState<Opts>({ construction: true, forces: true, vitesse: true, acceleration: true, trajectoire: true });
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const erreur = verifierSphere(p);
  const pe = erreur ? SPHERE_SOMMET : p;
  const tr = useMemo(() => simulerSphere(pe), [pe]);
  const duree = Math.max(tr.duree, 0.1);
  const h = useHorloge(duree);
  const t = h.t;
  const e = bilanSphere(pe, tr, t);
  const thetaD = angleSeparation(pe);
  const ks = useMemo(() => {
    let vm = 1;
    let am = 1;
    for (let i = 0; i <= 60; i++) {
      const b = bilanSphere(pe, tr, (duree * i) / 60);
      vm = Math.max(vm, b.v);
      am = Math.max(am, Math.hypot(b.acc.x, b.acc.y));
    }
    return { kF: 52 / Math.max(pe.m * pe.g, 1e-6), kV: 52 / vm, kA: 52 / am };
  }, [pe, tr, duree]);
  const maj = (m: Partial<ParamsSphere>) => {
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
  const releve = () => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { v: e.v, N: e.N, Ec: e.Ec, Em: e.Em }]));
  const N0 = reactionInitialeSphere(pe);
  const thFin = thetaD ?? pe.theta0 + 1;
  const reperes = tr.immediat ? [] : [{ t: tr.tD, libelle: "séparation" }];
  const etat = e.au_sol ? "Au sol (arrêt de l'expérience)" : e.enContact ? "Contact" : "Mouvement libre (projectile)";
  const etapes = [
    { titre: "Système et hypothèses", contenu: <p>Le solide de masse m = {fmt(pe.m, 2)} kg, assimilé à son centre d&apos;inertie G, glisse sans frottement sur la face extérieure d&apos;une sphère fixe de rayon R = {fmt(pe.R, 2)} m. Résistance de l&apos;air négligée, pesanteur uniforme, référentiel terrestre supposé galiléen. θ est mesuré depuis la verticale ascendante.</p> },
    { titre: "Bilan des forces", contenu: <p>Le poids P = m g (vertical, vers le bas) et la réaction normale R_N de la sphère, dirigée vers l&apos;extérieur (le long de CG). Pas de frottement : pas de composante tangentielle.</p> },
    { titre: "Projection radiale (vers le centre)", contenu: <Tex bloc expr={String.raw`m g\cos\theta - R_N = m\dfrac{v^2}{R}\;\Rightarrow\; R_N = m g\cos\theta - m\dfrac{v^2}{R}`} /> },
    { titre: "Projection tangentielle", contenu: <Tex bloc expr={String.raw`a_T = g\sin\theta`} /> },
    { titre: "Conservation de l'énergie mécanique", contenu: <Tex bloc expr={String.raw`v^2 = v_0^2 + 2 g R\,(\cos\theta_0 - \cos\theta)`} /> },
    { titre: "Condition de séparation R_N = 0", contenu: <><Tex bloc expr={String.raw`\cos\theta_d = \dfrac{2\cos\theta_0}{3} + \dfrac{v_0^2}{3 g R}`} /><p>Cette position n&apos;existe que si le solide part d&apos;un état de contact admissible (R_N ≥ 0 au départ). Pour θ₀ → 0 et v₀ → 0 : cos θ_d = 2/3, θ_d ≈ {fmt(ANGLE_LIMITE_IDEAL, 2)}° (cas limite théorique).</p></> },
    { titre: "Application numérique (vos paramètres)", contenu: <p>{thetaD === null ? "Le solide quitte la sphère dès le départ : la réaction normale initiale serait négative, le contact est impossible." : <>θ_d = <b>{fmt(thetaD, 2)}°</b> ; au départ R_N = {fmt(N0, 2)} N.</>}</p> },
    { titre: "Après la séparation", contenu: <Tex bloc expr={String.raw`x(\tau)=x_d+v_{x,d}\tau \qquad y(\tau)=y_d+v_{y,d}\tau-\tfrac12 g\tau^2 \qquad R_N = 0`} /> },
  ];
  return (
    <CadreExperience
      titre="Solide glissant sur une sphère (approfondissement)"
      icone={<IconBallBasketball size={20} aria-hidden="true" className="text-rose-600" />}
      principe={
        <>
          Approfondissement : sans frottement, <b>R_N = m g cos θ − m v² / R</b> diminue puis s&apos;annule : le solide quitte la sphère à <b>cos θ_d = 2 cos θ₀ / 3 + v₀² / (3 g R)</b> et devient un projectile. Cette expérience est présentée comme approfondissement tant que sa place dans le programme officiel de Terminale D n&apos;est pas confirmée.
        </>
      }
      scene={
        <>
          <ZoneScene>{(W) => <Scene W={W} p={pe} tr={tr} t={t} o={o} ks={ks} />}</ZoneScene>
          <Legende
            elements={[
              ...(o.construction ? [{ symbole: "θ", libelle: "angle avec la verticale ascendante", couleur: CS.angle }] : []),
              ...(o.forces ? [{ symbole: "P", libelle: "poids", couleur: CS.poids }, { symbole: "R_N", libelle: "réaction normale (vers l'extérieur)", couleur: CS.normale }] : []),
              ...(o.vitesse ? [{ symbole: "v", libelle: "vitesse (tangente à la trajectoire)", couleur: CS.vitesse }] : []),
              ...(o.acceleration ? [{ symbole: "a", libelle: "accélération totale (a_N pointillé : composante vers le centre)", couleur: CS.acceleration }] : []),
              ...(o.trajectoire ? [{ symbole: "G", libelle: "trajectoire (trait plein : contact ; pointillé : après séparation)", couleur: CS.profond }] : []),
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
        erreur ? (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">
            {erreur} L&apos;animation affiche en attendant le préréglage « Départ du sommet ».
          </p>
        ) : tr.immediat ? (
          <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Contact impossible dès le départ : R_N(θ₀) = m g cos θ₀ − m v₀²/R = {fmt(reactionSphere(pe, pe.theta0), 2)} N serait négative. Une surface ne peut pas tirer : le solide part immédiatement en mouvement libre (projectile), la réaction normale affichée est nulle.
          </p>
        ) : (
          <p role="note" className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900">
            Domaine pris en charge : solide sur la partie supérieure de la sphère (0° ≤ θ₀ ≤ {THETA0_MAX}°), lancé vers le bas de la sphère (v₀ tangentielle, 0 à {V0_MAX} m/s). Le sol est le plan tangent au bas de la sphère ; aucun rebond n&apos;est modélisé.
          </p>
        )
      }
      parametres={
        <>
          <Curseur etiquette="Masse du solide m" valeur={p.m} min={0.1} max={10} pas={0.1} onChange={(v) => maj({ m: v })} unite="kg" decimales={1} />
          <Curseur etiquette="Rayon de la sphère R" valeur={p.R} min={0.5} max={10} pas={0.1} onChange={(v) => maj({ R: v })} unite="m" decimales={1} />
          <Curseur etiquette="Angle initial θ₀ (depuis la verticale)" valeur={p.theta0} min={0} max={THETA0_MAX} pas={0.5} onChange={(v) => maj({ theta0: v })} unite="°" decimales={1} />
          <Curseur etiquette="Vitesse tangentielle initiale v₀" valeur={p.v0} min={0} max={Math.min(V0_MAX, 12)} pas={0.1} onChange={(v) => maj({ v0: v })} unite="m/s" decimales={1} />
          <Curseur etiquette="Pesanteur g" valeur={p.g} min={1} max={20} pas={0.01} onChange={(v) => maj({ g: v })} unite="m/s²" decimales={2} />
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Constructions (C, R, verticale, θ)" coche={o.construction} onChange={(c) => setO((q) => ({ ...q, construction: c }))} />
          <Interrupteur etiquette="Poids et réaction" coche={o.forces} onChange={(c) => setO((q) => ({ ...q, forces: c }))} />
          <Interrupteur etiquette="Vitesse" coche={o.vitesse} onChange={(c) => setO((q) => ({ ...q, vitesse: c }))} />
          <Interrupteur etiquette="Accélération" coche={o.acceleration} onChange={(c) => setO((q) => ({ ...q, acceleration: c }))} />
          <Interrupteur etiquette="Trajectoire" coche={o.trajectoire} onChange={(c) => setO((q) => ({ ...q, trajectoire: c }))} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="État du mouvement">{etat}</Valeur>
          <Valeur etiquette="Angle instantané θ">{e.theta !== null ? `${fmt(e.theta, 2)}°` : "— (hors contact)"}</Valeur>
          <Valeur etiquette="Vitesse v">{fmt(e.v, 3)} m/s</Valeur>
          <Valeur etiquette="Réaction normale R_N">{fmt(e.N, 3)} N</Valeur>
          <Valeur etiquette="Poids P = m g">{fmt(e.P, 3)} N</Valeur>
          <Valeur etiquette="Accélération tangentielle g sin θ">{e.enContact ? `${fmt(e.aT, 3)} m/s²` : "— (hors contact)"}</Valeur>
          <Valeur etiquette="Accélération normale v² / R">{e.enContact ? `${fmt(e.aN, 3)} m/s²` : "— (hors contact)"}</Valeur>
          <Valeur etiquette="Énergie cinétique E_c">{fmt(e.Ec, 3)} J</Valeur>
          <Valeur etiquette="Énergie potentielle E_p (réf. : sol)">{fmt(e.Ep, 3)} J</Valeur>
          <Valeur etiquette="Énergie mécanique E_m">{fmt(e.Em, 3)} J</Valeur>
          <Valeur etiquette="Angle de séparation θ_d (vos paramètres)">{thetaD !== null ? `${fmt(thetaD, 2)}°` : "aucune (vol libre dès le départ)"}</Valeur>
          <Valeur etiquette="Limite théorique (θ₀ → 0, v₀ = 0)">{fmt(ANGLE_LIMITE_IDEAL, 2)}°</Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <CourbeParametrique
            titre="Vitesse en fonction de l'angle (contact)"
            abscisse="θ (°)"
            unite="m/s"
            min={pe.theta0}
            max={Math.max(thFin, pe.theta0 + 1)}
            series={[{ f: (x) => Math.sqrt(Math.max(0, vitesse2Sphere(pe, x))), couleur: CS.vitesse, libelle: "v(θ)" }]}
            points={e.theta !== null ? [{ x: e.theta }] : []}
            verticales={thetaD !== null ? [{ x: thetaD, libelle: "séparation" }] : []}
            constantes={`m = ${fmt(pe.m, 2)} kg, R = ${fmt(pe.R, 2)} m, θ₀ = ${fmt(pe.theta0, 1)}°, v₀ = ${fmt(pe.v0, 1)} m/s, g = ${fmt(pe.g, 2)} m/s²`}
          />
          <CourbeParametrique
            titre="Réaction normale en fonction de l'angle (contact)"
            abscisse="θ (°)"
            unite="N"
            min={pe.theta0}
            max={Math.max(thFin, pe.theta0 + 1)}
            series={[{ f: (x) => Math.max(0, reactionSphere(pe, x)), couleur: CS.normale, libelle: "R_N(θ)" }, { f: () => pe.m * pe.g, couleur: CS.forceB, libelle: "P = m g", pointille: true }]}
            points={e.theta !== null ? [{ x: e.theta, couleur: CS.normale }] : []}
            verticales={thetaD !== null ? [{ x: thetaD, libelle: "R_N = 0" }] : []}
            constantes={`m = ${fmt(pe.m, 2)} kg, R = ${fmt(pe.R, 2)} m, θ₀ = ${fmt(pe.theta0, 1)}°, v₀ = ${fmt(pe.v0, 1)} m/s`}
          />
          <Graphique
            compact
            adaptatif
            titre="Énergies en fonction du temps"
            unite="J"
            series={[
              { f: (u) => bilanSphere(pe, tr, u).Ec, couleur: CS.vitesse, libelle: "E_c" },
              { f: (u) => bilanSphere(pe, tr, u).Ep, couleur: CS.gris, libelle: "E_p" },
              { f: (u) => bilanSphere(pe, tr, u).Em, couleur: CS.profond, libelle: "E_m", pointille: true },
            ]}
            duree={duree}
            t={t}
            onT={(u) => {
              h.pause();
              h.setT(u);
            }}
            reperes={reperes}
          />
          <CourbeParametrique
            titre="Trajectoire du centre d'inertie y(x)"
            abscisse="x (m)"
            unite="m"
            min={0}
            max={Math.max(tr.position.x + tr.vitesse.x * tr.tVol, 0.5)}
            series={[
              {
                f: (x) => {
                  if (x <= tr.position.x || tr.immediat) {
                    if (tr.immediat) {
                      const s = tr.vitesse.x > 1e-9 ? x / tr.vitesse.x : 0;
                      return tr.position.y + tr.vitesse.y * s - 0.5 * pe.g * s * s;
                    }
                    return Math.sqrt(Math.max(0, pe.R * pe.R - x * x));
                  }
                  const s = (x - tr.position.x) / Math.max(tr.vitesse.x, 1e-9);
                  return tr.position.y + tr.vitesse.y * s - 0.5 * pe.g * s * s;
                },
                couleur: CS.profond,
                libelle: "contact : arc de cercle ; après : parabole",
              },
            ]}
            points={[{ x: Math.max(0, e.pos.x), couleur: CS.profond }]}
            verticales={!tr.immediat ? [{ x: tr.position.x, libelle: "séparation" }] : []}
            constantes={`repère centré sur C ; y = 0 au centre de la sphère, sol en y = −${fmt(pe.R, 2)} m`}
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
              Relève <b>v</b>, <b>R_N</b> et <b>E_m</b> à plusieurs instants (avant et après la séparation) : E_m reste constante, R_N s&apos;annule à θ_d.
            </>
          }
        />
      }
      activites={<ActivitesGuidees activites={activitesSphere()} appliquer={(r) => maj(r)} etiquettes={ETIQUETTES_REGLAGES} />}
      etapes={etapes}
    />
  );
}
