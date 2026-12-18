"use client";

import { useMemo, useState } from "react";
import { IconChartHistogram } from "@tabler/icons-react";

import { CINEMATIQUE_DEFAUT } from "@/lib/laboOscillateurs";
import { A_MAX_HORIZONTAL, EPS, acceleration, accelerationMaximale, amplitude, bornerAmplitude, dureeLibre, elongation, forceRappel, instantsExtremes, passagesEquilibre, periodePropre, vitesse, vitesseMaximale, type Libre } from "@/lib/oscillateurs";
import { questionsCinematique } from "@/lib/oscillateursQuestions";
import { Curseur, Graphique, Interrupteur, Tex, Valeur, fmt, useHorloge } from "@/components/labo-dynamique/ui";
import { CommandesLecture, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "@/components/labo-dynamique/experience";
import { Alerte, CO, CadreOsc, nb } from "./commun";
import { OPTIONS_BANC, SceneBanc, echellesBanc } from "./BancHorizontal";

const COLONNES: ColonneReleve[] = [
  { id: "t", etiquette: "t", unite: "s", decimales: 3 },
  { id: "x", etiquette: "x", unite: "m", decimales: 3 },
  { id: "v", etiquette: "v", unite: "m/s", decimales: 3 },
  { id: "a", etiquette: "a", unite: "m/s²", decimales: 2 },
];

const liste = (ts: number[], n = 4) => (ts.length === 0 ? "aucun" : ts.slice(0, n).map((t) => fmt(t, 3)).join(" ; ") + (ts.length > n ? " ; …" : "") + " s");

export default function Cinematique({ initial = CINEMATIQUE_DEFAUT }: { initial?: Libre }) {
  const [brut, setBrut] = useState<Libre>(initial);
  const [normalise, setNormalise] = useState(false);
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const { p, borne } = useMemo(() => bornerAmplitude(brut, A_MAX_HORIZONTAL), [brut]);
  const T = periodePropre(p.m, p.k);
  const A = amplitude(p);
  const vmax = vitesseMaximale(p);
  const amax = accelerationMaximale(p);
  const duree = dureeLibre(p.m, p.k, 3);
  const h = useHorloge(duree);
  const t = h.t;
  const x = elongation(p, t);
  const v = vitesse(p, t);
  const a = acceleration(p, t);
  const eq = useMemo(() => passagesEquilibre(p, duree), [p, duree]);
  const ext = useMemo(() => instantsExtremes(p, duree), [p, duree]);
  const ks = useMemo(() => echellesBanc(p.m, p.k, A, vmax, amax), [p, A, vmax, amax]);
  const norm = (val: number, m: number) => (m < EPS ? 0 : val / m);
  const maj = (m: Partial<Libre>) => {
    h.arreter();
    setBrut((q) => ({ ...q, ...m }));
  };
  const reprendre = () => {
    h.arreter();
    setBrut(initial);
    setNormalise(false);
  };
  const aller = (u: number) => {
    h.pause();
    h.setT(u);
  };
  const reperes = [{ t: T, libelle: "T₀" }];
  const etapes = [
    { titre: "Les trois fonctions du temps", contenu: <Tex bloc expr={String.raw`x(t)=A\cos(\omega_0 t+\varphi),\quad v(t)=x'(t)=-A\omega_0\sin(\omega_0 t+\varphi),\quad a(t)=x''(t)=-A\omega_0^2\cos(\omega_0 t+\varphi)`} /> },
    { titre: "Valeurs maximales", contenu: <Tex bloc expr={String.raw`x_{max}=A=${nb(A, 3)}\ \text{m},\quad v_{max}=A\omega_0=${nb(vmax, 3)}\ \text{m/s},\quad a_{max}=A\omega_0^2=${nb(amax, 2)}\ \text{m/s}^2`} /> },
    { titre: "Déphasages", contenu: <><Tex bloc expr={String.raw`v(t)=A\omega_0\cos\!\left(\omega_0 t+\varphi+\dfrac{\pi}{2}\right)\qquad a(t)=A\omega_0^2\cos\!\left(\omega_0 t+\varphi+\pi\right)`} /><p>La vitesse est en avance de π/2 sur l&apos;élongation ; l&apos;accélération est en opposition de phase (déphasage π) avec l&apos;élongation : a = −ω₀² x.</p></> },
    { titre: "Lecture sur les courbes", contenu: <p>Quand x passe par 0, |v| est maximale et a = 0. Aux extrémités, x = ±A, v = 0 et |a| est maximale. La période T₀ = {fmt(T, 3)} s est l&apos;intervalle entre deux maxima successifs de x(t).</p> },
  ];
  const nx = (u: number) => norm(elongation(p, u), A);
  const nv = (u: number) => norm(vitesse(p, u), vmax);
  const na = (u: number) => norm(acceleration(p, u), amax);
  return (
    <CadreOsc
      titre="Courbes x(t), v(t) et a(t) synchronisées"
      icone={<IconChartHistogram size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          <b>v = x&apos;(t)</b> est en avance de π/2 sur x ; <b>a = x&apos;&apos;(t) = −ω₀² x</b> est en opposition de phase avec x.
        </>
      }
      scene={
        <ZoneScene>
          {(W) => <SceneBanc W={W} x={x} P={p.m * 9.8} F={forceRappel(p.k, x)} v={v} a={a} o={{ ...OPTIONS_BANC, poids: false, reaction: false, rappel: false }} ks={ks} titreAria={`Solide oscillant : à t = ${fmt(t)} s, x = ${fmt(x, 3)} m, v = ${fmt(v, 2)} m/s, a = ${fmt(a, 2)} m/s²`} />}
        </ZoneScene>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} pas={T / 20} />}
      alerte={borne ? <Alerte>Amplitude limitée à {fmt(A_MAX_HORIZONTAL, 2)} m : conditions initiales ajustées.</Alerte> : A < EPS ? <Alerte>Amplitude nulle : le solide reste à l&apos;équilibre, les trois courbes sont nulles.</Alerte> : undefined}
      onReprendre={reprendre}
      parametres={
        <>
          <Curseur etiquette="Masse m" valeur={brut.m} min={0.05} max={2} pas={0.05} onChange={(v2) => maj({ m: v2 })} unite="kg" decimales={2} />
          <Curseur etiquette="Raideur k" valeur={brut.k} min={5} max={200} pas={1} onChange={(v2) => maj({ k: v2 })} unite="N/m" decimales={0} />
          <Curseur etiquette="Position initiale x₀" valeur={p.x0} min={-A_MAX_HORIZONTAL} max={A_MAX_HORIZONTAL} pas={0.005} onChange={(v2) => maj({ x0: v2 })} unite="m" decimales={3} />
          <Curseur etiquette="Vitesse initiale v₀" valeur={p.v0} min={-3} max={3} pas={0.05} onChange={(v2) => maj({ v0: v2 })} unite="m/s" decimales={2} />
        </>
      }
      options={<Interrupteur etiquette="Courbes normalisées (comparer les phases)" coche={normalise} onChange={setNormalise} />}
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Amplitude A">{fmt(A, 3)} m</Valeur>
          <Valeur etiquette="Période T₀">{fmt(T, 3)} s</Valeur>
          <Valeur etiquette="Valeurs maximales">
            |x| = {fmt(A, 3)} m ; |v| = {fmt(vmax, 3)} m/s ; |a| = {fmt(amax, 2)} m/s²
          </Valeur>
          <Valeur etiquette="Passages par l'équilibre (x = 0)">{liste(eq)}</Valeur>
          <Valeur etiquette="Positions extrêmes (v = 0)">{liste(ext)}</Valeur>
          <Valeur etiquette="Déphasage de v par rapport à x">avance de π/2 (T₀/4)</Valeur>
          <Valeur etiquette="Déphasage de a par rapport à x">opposition de phase (π)</Valeur>
          <Valeur etiquette="Instant observé : x, v, a">
            {fmt(x, 3)} m ; {fmt(v, 3)} m/s ; {fmt(a, 2)} m/s²
          </Valeur>
        </GrilleResultats>
      }
      graphiques={
        <div className="flex min-w-0 flex-col gap-3">
          <p className="text-xs text-fh-ardoise/80">{normalise ? "Courbes divisées par leur valeur maximale : même échelle verticale (de −1 à 1), pour comparer seulement les phases." : "Chaque courbe a sa propre unité et sa propre échelle verticale."} Clique ou glisse sur une courbe pour déplacer l&apos;instant observé.</p>
          <GrilleGraphiques>
            <Graphique compact adaptatif titre="Élongation" unite={normalise ? "x / A" : "x (m)"} series={[{ f: normalise ? nx : (u) => elongation(p, u), couleur: CO.position, libelle: normalise ? "x(t) / A" : "x(t)" }]} duree={duree} t={t} onT={aller} reperes={reperes} />
            <Graphique compact adaptatif titre="Vitesse" unite={normalise ? "v / v_max" : "v (m/s)"} series={[{ f: normalise ? nv : (u) => vitesse(p, u), couleur: CO.vitesse, libelle: normalise ? "v(t) / v_max" : "v(t)" }]} duree={duree} t={t} onT={aller} reperes={reperes} />
            <Graphique compact adaptatif titre="Accélération" unite={normalise ? "a / a_max" : "a (m/s²)"} series={[{ f: normalise ? na : (u) => acceleration(p, u), couleur: CO.acceleration, libelle: normalise ? "a(t) / a_max" : "a(t)" }]} duree={duree} t={t} onT={aller} reperes={reperes} />
            {normalise && (
              <Graphique
                compact
                adaptatif
                titre="Superposition (phases)"
                unite="grandeur normalisée"
                series={[
                  { f: nx, couleur: CO.position, libelle: "x/A" },
                  { f: nv, couleur: CO.vitesse, libelle: "v/v_max", pointille: true },
                  { f: na, couleur: CO.acceleration, libelle: "a/a_max" },
                ]}
                duree={duree}
                t={t}
                onT={aller}
                reperes={reperes}
              />
            )}
          </GrilleGraphiques>
        </div>
      }
      releve={
        <ReleveMesures
          colonnes={COLONNES}
          lignes={lignes}
          onReleve={() => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { t, x, v, a }]))}
          onEffacer={() => setLignes([])}
          onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))}
          aide={<>Relève x, v et a à des dates remarquables (passage par x = 0, extrémités) et vérifie que <b>a = −ω₀² x</b> sur chaque ligne.</>}
        />
      }
      etapes={etapes}
      questions={questionsCinematique(p)}
    />
  );
}
