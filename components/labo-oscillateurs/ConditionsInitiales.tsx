"use client";

import { useMemo, useState } from "react";
import { IconTarget } from "@tabler/icons-react";

import { CONDITIONS_DEFAUT } from "@/lib/laboOscillateurs";
import {
  A_MAX_HORIZONTAL,
  acceleration,
  accelerationMaximale,
  amplitude,
  bornerAmplitude,
  dureeLibre,
  elongation,
  forceRappel,
  omega0,
  periodePropre,
  phaseInitiale,
  scenarioInitial,
  vitesse,
  vitesseMaximale,
  type IdScenarioInitial,
  type Libre,
} from "@/lib/oscillateurs";
import { questionsConditions } from "@/lib/oscillateursQuestions";
import { Curseur, Graphique, Tex, Valeur, fmt, useHorloge } from "@/components/labo-dynamique/ui";
import { CommandesLecture, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "@/components/labo-dynamique/experience";
import { Alerte, CO, CadreOsc, nb, texEquationHoraire } from "./commun";
import { OPTIONS_BANC, SceneBanc, echellesBanc } from "./BancHorizontal";

const SCENARIOS: Array<{ id: IdScenarioInitial; libelle: string }> = [
  { id: "extremite-positive", libelle: "Lâcher en x > 0" },
  { id: "extremite-negative", libelle: "Lâcher en x < 0" },
  { id: "equilibre-vitesse-positive", libelle: "Équilibre, v₀ > 0" },
  { id: "equilibre-vitesse-negative", libelle: "Équilibre, v₀ < 0" },
  { id: "quelconque", libelle: "x₀ et v₀ non nuls" },
  { id: "immobile", libelle: "Équilibre immobile" },
];

const COLONNES: ColonneReleve[] = [
  { id: "x0", etiquette: "x₀", unite: "m", decimales: 3 },
  { id: "v0", etiquette: "v₀", unite: "m/s", decimales: 3 },
  { id: "A", etiquette: "A", unite: "m", decimales: 3 },
  { id: "phi", etiquette: "φ", unite: "rad", decimales: 3 },
  { id: "vmax", etiquette: "v_max", unite: "m/s", decimales: 3 },
];

export default function ConditionsInitiales({ initial = CONDITIONS_DEFAUT }: { initial?: Libre }) {
  const [brut, setBrut] = useState<Libre>(initial);
  const [scen, setScen] = useState<string | null>(null);
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const { p, borne } = useMemo(() => bornerAmplitude(brut, A_MAX_HORIZONTAL), [brut]);
  const w = omega0(p.m, p.k);
  const T = periodePropre(p.m, p.k);
  const A = amplitude(p);
  const phi = phaseInitiale(p);
  const duree = dureeLibre(p.m, p.k, 3);
  const h = useHorloge(duree);
  const t = h.t;
  const x = elongation(p, t);
  const v = vitesse(p, t);
  const a = acceleration(p, t);
  const ks = useMemo(() => echellesBanc(p.m, p.k, A, vitesseMaximale(p), accelerationMaximale(p)), [p, A]);
  const o = { ...OPTIONS_BANC, poids: false, reaction: false };
  const maj = (m: Partial<Libre>) => {
    h.arreter();
    setScen(null);
    setBrut((q) => ({ ...q, ...m }));
  };
  const choisir = (id: string) => {
    const s = scenarioInitial(id as IdScenarioInitial, 0.1, omega0(brut.m, brut.k));
    h.arreter();
    setScen(id);
    setBrut((q) => ({ ...q, ...s }));
  };
  const reprendre = () => {
    h.arreter();
    setScen(null);
    setBrut(initial);
  };
  const etapes = [
    { titre: "Équation horaire générale", contenu: <Tex bloc expr={String.raw`x(t)=A\cos(\omega_0 t+\varphi),\qquad v(t)=x'(t)=-A\,\omega_0\sin(\omega_0 t+\varphi)`} /> },
    { titre: "À la date t = 0", contenu: <Tex bloc expr={String.raw`x_0 = A\cos\varphi,\qquad v_0 = -A\,\omega_0\sin\varphi`} /> },
    { titre: "Amplitude", contenu: <><Tex bloc expr={String.raw`A^2 = x_0^2+\dfrac{v_0^2}{\omega_0^2}\;\Rightarrow\; A=\sqrt{(${nb(p.x0, 3)})^2+\dfrac{(${nb(p.v0, 3)})^2}{(${nb(w, 2)})^2}}=${nb(A, 4)}\ \text{m}`} /></> },
    {
      titre: "Phase initiale",
      contenu:
        phi === null ? (
          <p>A = 0 : le solide est immobile à l&apos;équilibre, il n&apos;oscille pas. La phase initiale n&apos;est pas définie physiquement : on ne lui attribue aucune valeur.</p>
        ) : (
          <>
            <Tex bloc expr={String.raw`\cos\varphi=\dfrac{x_0}{A},\quad \sin\varphi=-\dfrac{v_0}{A\,\omega_0}\;\Rightarrow\;\varphi=\operatorname{atan2}\!\left(-\dfrac{v_0}{\omega_0},\,x_0\right)=${nb(phi, 3)}\ \text{rad}`} />
            <p>La fonction atan2 tient compte du signe de cos φ et de sin φ : elle donne la bonne phase dans les quatre quadrants (arctan seul ne le permet pas).</p>
          </>
        ),
    },
    { titre: "Équation horaire et vitesse maximale", contenu: <><Tex bloc expr={texEquationHoraire(A, w, phi)} /><Tex bloc expr={String.raw`v_{max}=A\,\omega_0=${nb(vitesseMaximale(p), 3)}\ \text{m/s}`} /></> },
  ];
  return (
    <CadreOsc
      titre="Conditions initiales, amplitude et phase"
      icone={<IconTarget size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          La période ne dépend que de m et de k ; <b>l&apos;amplitude et la phase dépendent des conditions initiales</b> x₀ et v₀.
        </>
      }
      scene={
        <ZoneScene>
          {(W) => <SceneBanc W={W} x={x} P={p.m * 9.8} F={forceRappel(p.k, x)} v={v} a={a} o={o} ks={ks} titreAria={`Solide de ${fmt(p.m, 2)} kg sur ressort : x₀ = ${fmt(p.x0, 3)} m, v₀ = ${fmt(p.v0, 2)} m/s ; à t = ${fmt(t)} s, x = ${fmt(x, 3)} m`} />}
        </ZoneScene>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} pas={T / 20} />}
      alerte={borne ? <Alerte>Amplitude limitée à {fmt(A_MAX_HORIZONTAL, 2)} m (spires jointives du ressort du banc) : x₀ et v₀ ont été réduits proportionnellement.</Alerte> : phi === null ? <Alerte ton="info">Amplitude nulle : le solide reste à l&apos;équilibre. La phase initiale n&apos;est pas définie.</Alerte> : undefined}
      scenarios={SCENARIOS}
      scenarioActif={scen}
      onScenario={choisir}
      onReprendre={reprendre}
      parametres={
        <>
          <Curseur etiquette="Position initiale x₀" valeur={p.x0} min={-A_MAX_HORIZONTAL} max={A_MAX_HORIZONTAL} pas={0.005} onChange={(v2) => maj({ x0: v2 })} unite="m" decimales={3} />
          <Curseur etiquette="Vitesse initiale v₀" valeur={p.v0} min={-3} max={3} pas={0.05} onChange={(v2) => maj({ v0: v2 })} unite="m/s" decimales={2} />
          <Curseur etiquette="Masse m" valeur={brut.m} min={0.05} max={2} pas={0.05} onChange={(v2) => maj({ m: v2 })} unite="kg" decimales={2} />
          <Curseur etiquette="Raideur k" valeur={brut.k} min={5} max={200} pas={1} onChange={(v2) => maj({ k: v2 })} unite="N/m" decimales={0} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Pulsation propre ω₀">{fmt(w, 2)} rad/s</Valeur>
          <Valeur etiquette="Amplitude A">{fmt(A, 4)} m</Valeur>
          <Valeur etiquette="Phase initiale φ">{phi === null ? "non définie (A = 0)" : `${fmt(phi, 3)} rad (${fmt((phi * 180) / Math.PI, 1)}°)`}</Valeur>
          <Valeur etiquette="Vitesse maximale A ω₀">{fmt(vitesseMaximale(p), 3)} m/s</Valeur>
          <Valeur etiquette="Équation horaire">
            <Tex expr={texEquationHoraire(A, w, phi)} />
          </Valeur>
          <Valeur etiquette="Abscisse x / vitesse v">
            {fmt(x, 3)} m ; {fmt(v, 3)} m/s
          </Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Élongation x(t)" unite="x (m)" series={[{ f: (u) => elongation(p, u), couleur: CO.position, libelle: "x(t)" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={[{ t: T, libelle: "T₀" }]} />
          <Graphique compact adaptatif titre="Vitesse v(t)" unite="v (m/s)" series={[{ f: (u) => vitesse(p, u), couleur: CO.vitesse, libelle: "v(t)" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={[{ t: T, libelle: "T₀" }]} />
        </GrilleGraphiques>
      }
      releve={
        <ReleveMesures
          colonnes={COLONNES}
          lignes={lignes}
          onReleve={() => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { x0: p.x0, v0: p.v0, A, phi: phi ?? Number.NaN, vmax: vitesseMaximale(p) }]))}
          onEffacer={() => setLignes([])}
          onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))}
          aide={<>Compare plusieurs conditions initiales : A et φ changent, mais ω₀ et T₀ restent les mêmes. Une phase « — » signale une amplitude nulle.</>}
        />
      }
      etapes={etapes}
      questions={questionsConditions(p)}
    />
  );
}
