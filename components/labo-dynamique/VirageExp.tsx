"use client";

import { useMemo, useState } from "react";
import { IconCar } from "@tabler/icons-react";

import {
  VIRAGE_APP_DEFAUT,
  accelerationCentripeteApp,
  angleVirage,
  bilanVirage,
  dureeVirage,
  kmhVersMs,
  msVersKmh,
  vitesseLimiteVirage,
  type EtatAdherence,
  type ParamsVirageApp,
} from "@/lib/dynamiqueApplications";
import { activitesVirage } from "@/lib/dynamiqueApplicationsActivites";
import { Curseur, Interrupteur, Legende, Tex, Valeur, Vecteur, elargir, fmt, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, CourbeParametrique, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "./experience";

const COULEUR_F = CS.force;

const SCENARIOS: Array<{ id: string; libelle: string; params: Partial<ParamsVirageApp> }> = [
  { id: "sec", libelle: "Route sèche, 54 km/h", params: { m: 1000, v: kmhVersMs(54), R: 50, mu: 0.7 } },
  { id: "36", libelle: "36 km/h", params: { m: 1000, v: kmhVersMs(36), R: 50, mu: 0.7 } },
  { id: "72", libelle: "72 km/h", params: { m: 1000, v: kmhVersMs(72), R: 50, mu: 0.7 } },
  { id: "mouille", libelle: "Route mouillée", params: { m: 1000, v: kmhVersMs(54), R: 50, mu: 0.3 } },
  { id: "large", libelle: "Virage large", params: { m: 1000, v: kmhVersMs(72), R: 150, mu: 0.7 } },
  { id: "limite", libelle: "À la limite", params: { m: 1000, R: 50, mu: 0.7, v: vitesseLimiteVirage(0.7, 10, 50) } },
];

const COLONNES: ColonneReleve[] = [
  { id: "vkmh", etiquette: "v", unite: "km/h", decimales: 1 },
  { id: "R", etiquette: "R", unite: "m", decimales: 0 },
  { id: "Fnec", etiquette: "F nécessaire", unite: "N", decimales: 0 },
  { id: "Fmax", etiquette: "F max", unite: "N", decimales: 0 },
  { id: "rapport", etiquette: "F nec. / F max", unite: "", decimales: 3 },
];

const ETIQUETTES_REGLAGES: Record<string, string> = { m: "m = {v} kg", v: "v = {v} m/s", R: "R = {v} m", mu: "μs = {v}", g: "g = {v} m/s²" };

const ETAT: Record<EtatAdherence, { libelle: string; classe: string; barre: string }> = {
  suffisante: { libelle: "Adhérence suffisante", classe: "border-emerald-300 bg-emerald-50 text-emerald-900", barre: "#10B981" },
  limite: { libelle: "Limite d'adhérence atteinte", classe: "border-amber-300 bg-amber-50 text-amber-900", barre: "#F59E0B" },
  insuffisante: { libelle: "Adhérence insuffisante", classe: "border-rose-300 bg-rose-50 text-rose-900", barre: "#E11D48" },
};

interface Opts {
  forces: boolean;
  vitesse: boolean;
  acceleration: boolean;
  bilan: boolean;
}

function Scene({ W, p, t, o, ks }: { W: number; p: ParamsVirageApp; t: number; o: Opts; ks: { kV: number; kA: number; kF: number; kP: number } }) {
  const b = bilanVirage(p);
  const large = W >= 560;
  const wA = large ? Math.round(W * 0.58) : W;
  const hA = large ? 300 : Math.min(W, 300);
  const wB = large ? W - wA : W;
  const hB = 170;
  const H = large ? Math.max(hA, hB) : hA + hB;
  const th = angleVirage(p, t);
  const cx = wA / 2;
  const cy = hA / 2 + 6;
  const r = Math.min(wA, hA) / 2 - 48;
  const px = cx + r * Math.cos(th);
  const py = cy - r * Math.sin(th);
  const ux = -Math.sin(th); // tangente (sens trigonométrique)
  const uy = -Math.cos(th);
  const nx = -Math.cos(th); // vers le centre
  const ny = Math.sin(th);
  const angleDeg = (-Math.atan2(uy, ux) * 180) / Math.PI;
  // vue de côté
  const oxB = large ? wA : 0;
  const oyB = large ? 0 : hA;
  const solB = oyB + hB - 34;
  const cxB = oxB + wB / 2;
  const hv = 34;
  const wv = 96;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Véhicule de ${fmt(p.m, 0)} kg dans un virage de ${fmt(p.R, 0)} mètres de rayon à ${fmt(msVersKmh(p.v), 0)} km/h ; force d'adhérence nécessaire ${fmt(b.Fnec, 0)} newtons, maximale ${fmt(b.Fmax, 0)} newtons : ${ETAT[b.etat].libelle.toLowerCase()}`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={12} y={20} fontSize={14} fontWeight={700} fill={CS.profond}>
        Vue de dessus · t = {fmt(t)} s
      </text>
      {/* route et trajectoire */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#cbd5e1" strokeWidth={26} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={CS.vitesse} strokeWidth={2} strokeDasharray="7 6" />
      <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#64748b" strokeWidth={1.8} />
      <circle cx={cx} cy={cy} r={4} fill="#334155" />
      <text x={cx + 8} y={cy - 8} fontSize={13} fill="#475569">
        O
      </text>
      <text x={cx + r / 2} y={cy + 17} fontSize={13} fontWeight={700} fill="#475569" textAnchor="middle">
        R = {fmt(p.R, 0)} m
      </text>
      {/* véhicule */}
      <g transform={`translate(${px} ${py}) rotate(${angleDeg})`}>
        <rect x={-17} y={-9} width={34} height={18} rx={4} fill={b.suit ? "#2563EB" : "#E11D48"} stroke="#fff" strokeWidth={2} />
        <rect x={5} y={-6} width={7} height={12} rx={2} fill="#bfdbfe" />
      </g>
      {o.forces && b.suit && <Vecteur x={px - ux * 12} y={py - uy * 12} dx={nx * b.Fnec * ks.kF} dy={ny * b.Fnec * ks.kF} couleur={COULEUR_F} symbole="f" />}
      {o.forces && !b.suit && (
        <g>
          <Vecteur x={px} y={py} dx={-b.Fmax * ks.kF} dy={0} couleur={COULEUR_F} symbole="f max" />
          <line x1={px} y1={py + 14} x2={px - b.Fnec * ks.kF} y2={py + 14} stroke={COULEUR_F} strokeWidth={2.4} strokeDasharray="6 4" />
          <text x={px - b.Fnec * ks.kF} y={py + 30} fontSize={13} fill={COULEUR_F} textAnchor="end">
            force nécessaire
          </text>
        </g>
      )}
      {o.vitesse && <Vecteur x={px} y={py} dx={ux * p.v * ks.kV} dy={uy * p.v * ks.kV} couleur={CS.vitesse} symbole="v" />}
      {o.acceleration && b.suit && <Vecteur x={px + ux * 12} y={py + uy * 12} dx={nx * b.aN * ks.kA} dy={ny * b.aN * ks.kA} couleur={CS.acceleration} symbole="a_N" />}
      {/* bilan vertical : vue de côté */}
      {o.bilan && (
        <g>
          <line x1={oxB + 10} y1={oyB + 10} x2={oxB + wB - 10} y2={oyB + 10} stroke="#e2e8f0" strokeWidth={0} />
          <text x={oxB + 12} y={oyB + 20} fontSize={14} fontWeight={700} fill={CS.profond}>
            Vue de côté
          </text>
          <line x1={oxB + 10} y1={solB} x2={oxB + wB - 10} y2={solB} stroke="#334155" strokeWidth={2.4} />
          <rect x={cxB - wv / 2} y={solB - hv - 8} width={wv} height={hv} rx={6} fill="#2563EB" stroke="#fff" strokeWidth={2} />
          <circle cx={cxB - wv / 3} cy={solB - 6} r={8} fill="#334155" />
          <circle cx={cxB + wv / 3} cy={solB - 6} r={8} fill="#334155" />
          <circle cx={cxB} cy={solB - hv / 2 - 8} r={3.5} fill="#fff" stroke={CS.profond} strokeWidth={1.2} />
          <Vecteur x={cxB - 10} y={solB - hv / 2 - 8} dx={0} dy={b.P * ks.kP} couleur={CS.poids} symbole="P" />
          <Vecteur x={cxB + 10} y={solB} dx={0} dy={-b.N * ks.kP} couleur={CS.normale} symbole="N" />
          {b.suit && <Vecteur x={cxB} y={solB - 4} dx={-b.Fnec * ks.kF} dy={0} couleur={COULEUR_F} symbole="f" />}
          <text x={oxB + wB - 12} y={solB + 24} fontSize={13} fill="#475569" textAnchor="end">
            centre du virage ←
          </text>
        </g>
      )}
    </svg>
  );
}

export default function VirageExp({ initial = VIRAGE_APP_DEFAUT }: { initial?: ParamsVirageApp }) {
  const [p, setP] = useState<ParamsVirageApp>(initial);
  const [scen, setScen] = useState<string | null>(null);
  const [o, setO] = useState<Opts>({ forces: true, vitesse: true, acceleration: true, bilan: true });
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const b = bilanVirage(p);
  const duree = dureeVirage(p);
  const h = useHorloge(duree);
  const t = h.t;
  const ks = useMemo(() => {
    const fm = Math.max(b.Fnec, b.Fmax, 1);
    return { kV: 54 / Math.max(p.v, 1), kA: 54 / Math.max(b.aN, 0.5), kF: 56 / fm, kP: 46 / Math.max(b.P, 1) };
  }, [p.v, b.aN, b.Fnec, b.Fmax, b.P]);
  const maj = (m: Partial<ParamsVirageApp>) => {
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
  const releve = () => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { vkmh: msVersKmh(p.v), R: p.R, Fnec: b.Fnec, Fmax: b.Fmax, rapport: b.rapport }]));
  const vKmh = msVersKmh(p.v);
  const etat = ETAT[b.etat];
  const bm = elargir(p.m, 500, 2500);
  const bR = elargir(p.R, 10, 200);
  const vMaxSlider = Math.max(150, Math.ceil(vKmh));
  const vmaxCourbe = Math.max(b.vlimKmh * 1.6, vKmh * 1.15, 20);
  const Rmax = Math.max(200, p.R * 1.2);
  const etapes = [
    { titre: "Système et référentiel", contenu: <p>Le véhicule de masse m = {fmt(p.m, 0)} kg, assimilé à son centre d&apos;inertie G, décrit un cercle de rayon R = {fmt(p.R, 0)} m à vitesse constante en valeur, sur une route horizontale. Référentiel terrestre, supposé galiléen.</p> },
    { titre: "Bilan des forces", contenu: <p>Le poids P et la réaction normale N de la route, verticaux, se compensent (G ne se déplace pas verticalement). La seule force horizontale est la force de frottement f exercée par la route, dirigée vers le centre du virage : ce n&apos;est pas une « force centripète » supplémentaire, c&apos;est le frottement qui joue ce rôle.</p> },
    { titre: "Théorème du centre d'inertie", contenu: <Tex bloc expr={String.raw`\vec P + \vec N + \vec f = m\,\vec a_G \qquad a_N = \dfrac{v^2}{R}`} /> },
    { titre: "Projection radiale", contenu: <Tex bloc expr={String.raw`f = m\,\dfrac{v^2}{R} = ${fmt(b.Fnec, 0)}\ \text{N}`} /> },
    { titre: "Condition d'adhérence", contenu: <Tex bloc expr={String.raw`f \le \mu_s m g \iff \dfrac{m v^2}{R} \le \mu_s m g \iff v \le v_{\lim}=\sqrt{\mu_s g R}`} /> },
    { titre: "Application numérique", contenu: <><Tex bloc expr={String.raw`f_{\max} = ${fmt(p.mu, 2)}\times ${fmt(p.m, 0)}\times ${fmt(p.g, 2)} = ${fmt(b.Fmax, 0)}\ \text{N}\qquad v_{\lim} = ${fmt(b.vlim, 2)}\ \text{m/s} = ${fmt(b.vlimKmh, 1)}\ \text{km/h}`} /><p>La vitesse limite est un résultat théorique du modèle (route horizontale, adhérence constante), pas une recommandation de conduite.</p></> },
  ];
  const pctBarre = Math.min(100, Math.max(0, (Number.isFinite(b.rapport) ? b.rapport : 1) * 100));
  return (
    <CadreExperience
      titre="Véhicule dans un virage : adhérence"
      icone={<IconCar size={20} aria-hidden="true" className="text-orange-600" />}
      principe={
        <>
          Le frottement de la route fournit la force horizontale <b>m v² / R</b> dirigée vers le centre. Elle ne peut pas dépasser <b>μs m g</b> : sinon le véhicule ne suit plus le virage.
        </>
      }
      scene={
        <>
          <div role="status" className={`flex min-w-0 flex-col gap-1.5 rounded-lg border px-3 py-2 text-sm ${etat.classe}`}>
            <p className="font-bold">{etat.libelle}</p>
            <div className="h-3 w-full overflow-hidden rounded-full bg-white/80" aria-hidden="true">
              <div className="h-full rounded-full" style={{ width: `${pctBarre}%`, background: etat.barre }} />
            </div>
            <p className="text-xs">
              Force nécessaire <b>{fmt(b.Fnec, 0)} N</b> · force maximale d&apos;adhérence <b>{fmt(b.Fmax, 0)} N</b> · rapport <b>{Number.isFinite(b.rapport) ? fmt(b.rapport * 100, 0) : "—"} %</b>
            </p>
          </div>
          <ZoneScene>{(W) => <Scene W={W} p={p} t={t} o={o} ks={ks} />}</ZoneScene>
          <Legende
            elements={[
              ...(o.forces ? [{ symbole: "f", libelle: "frottement de la route (vers le centre)", couleur: COULEUR_F }] : []),
              ...(o.bilan ? [{ symbole: "P", libelle: "poids", couleur: CS.poids }, { symbole: "N", libelle: "réaction normale", couleur: CS.normale }] : []),
              ...(o.vitesse ? [{ symbole: "v", libelle: "vitesse (tangente)", couleur: CS.vitesse }] : []),
              ...(o.acceleration ? [{ symbole: "a_N", libelle: "accélération centripète", couleur: CS.acceleration }] : []),
            ]}
          />
          <Echelles
            items={[
              ...(o.forces ? [{ k: ks.kF, unite: "N", couleur: COULEUR_F, libelle: "Force horizontale" }] : []),
              ...(o.bilan ? [{ k: ks.kP, unite: "N", couleur: CS.poids, libelle: "Poids, réaction" }] : []),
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
        !b.suit ? (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">
            L&apos;adhérence est insuffisante : la force nécessaire ({fmt(b.Fnec, 0)} N) dépasse la force maximale ({fmt(b.Fmax, 0)} N). Dans ce modèle, le véhicule ne peut pas suivre la trajectoire circulaire : l&apos;expérience est arrêtée (aucune trajectoire de dérapage n&apos;est modélisée). Réduis la vitesse, augmente le rayon ou l&apos;adhérence.
          </p>
        ) : undefined
      }
      parametres={
        <>
          <Curseur etiquette="Masse du véhicule m" valeur={p.m} min={bm.min} max={bm.max} pas={50} onChange={(v) => maj({ m: v })} unite="kg" decimales={0} />
          <Curseur etiquette="Vitesse" valeur={vKmh} min={5} max={vMaxSlider} pas={1} onChange={(v) => maj({ v: kmhVersMs(v) })} unite="km/h" decimales={0} />
          <Curseur etiquette="Rayon du virage R" valeur={p.R} min={bR.min} max={bR.max} pas={1} onChange={(v) => maj({ R: v })} unite="m" decimales={0} />
          <Curseur etiquette="Coefficient d'adhérence maximal μs" valeur={p.mu} min={0.05} max={1.2} pas={0.05} onChange={(v) => maj({ mu: v })} decimales={2} />
          <Curseur etiquette="Pesanteur g" valeur={p.g} min={1} max={20} pas={0.01} onChange={(v) => maj({ g: v })} unite="m/s²" decimales={2} />
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Frottement de la route" coche={o.forces} onChange={(c) => setO((q) => ({ ...q, forces: c }))} />
          <Interrupteur etiquette="Vitesse" coche={o.vitesse} onChange={(c) => setO((q) => ({ ...q, vitesse: c }))} />
          <Interrupteur etiquette="Accélération" coche={o.acceleration} onChange={(c) => setO((q) => ({ ...q, acceleration: c }))} />
          <Interrupteur etiquette="Vue de côté (poids et réaction)" coche={o.bilan} onChange={(c) => setO((q) => ({ ...q, bilan: c }))} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Vitesse v">{fmt(vKmh, 1)} km/h = {fmt(p.v, 2)} m/s</Valeur>
          <Valeur etiquette="Accélération centripète a_N = v² / R">{fmt(b.aN, 2)} m/s²</Valeur>
          <Valeur etiquette="Force nécessaire m v² / R">{fmt(b.Fnec, 0)} N</Valeur>
          <Valeur etiquette="Force maximale μs m g">{fmt(b.Fmax, 0)} N</Valeur>
          <Valeur etiquette="Vitesse limite théorique √(μs g R)">{fmt(b.vlimKmh, 1)} km/h</Valeur>
          <Valeur etiquette="Poids P = réaction N">{fmt(b.P, 0)} N</Valeur>
          <Valeur etiquette="Période d'un tour">{Number.isFinite(b.periode) ? `${fmt(b.periode, 2)} s` : "—"}</Valeur>
          <Valeur etiquette="Adhérence">{etat.libelle}</Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <CourbeParametrique
            titre="Accélération centripète a_N(v)"
            abscisse="v (km/h)"
            unite="m/s²"
            min={0}
            max={vmaxCourbe}
            series={[{ f: (x) => accelerationCentripeteApp(kmhVersMs(x), p.R), couleur: CS.acceleration, libelle: "a_N = v² / R" }]}
            points={[{ x: vKmh }]}
            constantes={`R = ${fmt(p.R, 0)} m`}
          />
          <CourbeParametrique
            titre="Force nécessaire et limite d'adhérence"
            abscisse="v (km/h)"
            unite="N"
            min={0}
            max={vmaxCourbe}
            series={[
              { f: (x) => p.m * accelerationCentripeteApp(kmhVersMs(x), p.R), couleur: COULEUR_F, libelle: "m v² / R" },
              { f: () => b.Fmax, couleur: CS.forceB, libelle: "μs m g (limite)", pointille: true },
            ]}
            points={[{ x: vKmh, couleur: COULEUR_F }]}
            verticales={[{ x: b.vlimKmh, libelle: "v limite" }]}
            constantes={`m = ${fmt(p.m, 0)} kg, R = ${fmt(p.R, 0)} m, μs = ${fmt(p.mu, 2)}, g = ${fmt(p.g, 2)} m/s²`}
          />
          <CourbeParametrique
            titre="Vitesse limite en fonction du rayon"
            abscisse="R (m)"
            unite="km/h"
            min={5}
            max={Rmax}
            series={[
              { f: (x) => msVersKmh(vitesseLimiteVirage(p.mu, p.g, x)), couleur: CS.vitesse, libelle: "v limite = √(μs g R)" },
              { f: () => vKmh, couleur: COULEUR_F, libelle: "vitesse actuelle", pointille: true },
            ]}
            points={[{ x: p.R, couleur: CS.vitesse }]}
            constantes={`μs = ${fmt(p.mu, 2)}, g = ${fmt(p.g, 2)} m/s² (la masse ne joue aucun rôle)`}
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
              Relève la force nécessaire pour plusieurs vitesses : le rapport entre deux relevés vaut le carré du rapport des vitesses. Cherche la vitesse à laquelle le rapport <b>F nec. / F max</b> atteint 1.
            </>
          }
        />
      }
      activites={<ActivitesGuidees activites={activitesVirage()} appliquer={(r) => maj(r)} etiquettes={ETIQUETTES_REGLAGES} />}
      etapes={etapes}
    />
  );
}
