"use client";

import { useMemo, useState } from "react";
import { IconWaveSine } from "@tabler/icons-react";

import { AMORTI_DEFAUT } from "@/lib/laboOscillateurs";
import {
  A_MAX_HORIZONTAL,
  accelerationAmortie,
  amortissementCritique,
  bornerAmplitude,
  decrementLogarithmique,
  dureeAmortie,
  elongation,
  elongationAmortie,
  energieAmortie,
  enveloppe,
  lambdaAmortissement,
  omega0,
  periodePropre,
  pseudoPeriode,
  pseudoPulsation,
  regime,
  vitesseAmortie,
  amplitude,
  vitesseMaximale,
  type Amorti,
  type Regime,
} from "@/lib/oscillateurs";
import { questionsAmortissement } from "@/lib/oscillateursQuestions";
import { Curseur, Graphique, Interrupteur, Tex, Valeur, fmt, useHorloge } from "@/components/labo-dynamique/ui";
import { CommandesLecture, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "@/components/labo-dynamique/experience";
import { Alerte, CO, CadreOsc, nb } from "./commun";
import { OPTIONS_BANC, SceneBanc, echellesBanc } from "./BancHorizontal";

const NOM: Record<Regime, string> = { "non-amorti": "Sans amortissement", "pseudo-periodique": "Pseudo-périodique", critique: "Critique", suramorti: "Suramorti (apériodique)" };
const COMMENT: Record<Regime, string> = {
  "non-amorti": "b = 0 : oscillations sinusoïdales d'amplitude constante, de période T₀.",
  "pseudo-periodique": "b < b_c : le solide oscille, avec une amplitude qui décroît exponentiellement ; la pseudo-période est supérieure à T₀.",
  critique: "b = b_c : retour le plus rapide à l'équilibre sans oscillation.",
  suramorti: "b > b_c : retour lent à l'équilibre, sans oscillation.",
};
const SCENARIOS = [
  { id: "non-amorti", libelle: "Sans amortissement" },
  { id: "pseudo-periodique", libelle: "Pseudo-périodique" },
  { id: "critique", libelle: "Critique" },
  { id: "suramorti", libelle: "Suramorti" },
];
const COLONNES: ColonneReleve[] = [
  { id: "t", etiquette: "t", unite: "s", decimales: 3 },
  { id: "x", etiquette: "x", unite: "m", decimales: 4 },
  { id: "v", etiquette: "v", unite: "m/s", decimales: 3 },
  { id: "em", etiquette: "E_m", unite: "J", decimales: 4 },
];

export default function Amortissement({ initial = AMORTI_DEFAUT }: { initial?: Amorti }) {
  const [brut, setBrut] = useState<Amorti>(initial);
  const [scen, setScen] = useState<string | null>(null);
  const [comparer, setComparer] = useState(true);
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const { p: borne0, borne } = useMemo(() => bornerAmplitude({ m: brut.m, k: brut.k, x0: brut.x0, v0: brut.v0 }, A_MAX_HORIZONTAL), [brut]);
  const p: Amorti = { ...brut, x0: borne0.x0, v0: borne0.v0 };
  const libre = { m: p.m, k: p.k, x0: p.x0, v0: p.v0 };
  const w0 = omega0(p.m, p.k);
  const T0 = periodePropre(p.m, p.k);
  const bc = amortissementCritique(p.m, p.k);
  const lam = lambdaAmortissement(p);
  const rg = regime(p);
  const Tp = pseudoPeriode(p);
  const wp = pseudoPulsation(p);
  const duree = dureeAmortie(p);
  const h = useHorloge(duree);
  const t = h.t;
  const x = elongationAmortie(p, t);
  const v = vitesseAmortie(p, t);
  const a = accelerationAmortie(p, t);
  const e = energieAmortie(p, t);
  const E0 = energieAmortie(p, 0).em;
  const A0 = amplitude(libre);
  const ks = useMemo(() => echellesBanc(p.m, p.k, A0, vitesseMaximale(libre), (p.b * vitesseMaximale(libre) + p.k * A0) / p.m), [p.m, p.k, p.b, A0, libre.x0, libre.v0]); // eslint-disable-line react-hooks/exhaustive-deps
  const maj = (m: Partial<Amorti>) => {
    h.arreter();
    setScen(null);
    setBrut((q) => ({ ...q, ...m }));
  };
  const choisir = (id: string) => {
    const f = id === "non-amorti" ? 0 : id === "pseudo-periodique" ? 0.3 : id === "critique" ? 1 : 3;
    h.arreter();
    setScen(id);
    setBrut((q) => ({ ...q, b: f * amortissementCritique(q.m, q.k) }));
  };
  const reprendre = () => {
    h.arreter();
    setScen(null);
    setBrut(initial);
  };
  const aller = (u: number) => {
    h.pause();
    h.setT(u);
  };
  const env = (u: number) => enveloppe(p, u);
  const bMax = Math.min(20, Math.max(5, Math.ceil(4 * bc)));
  const etapes = [
    { titre: "Hypothèses", contenu: <p>Solide de masse m sur un plan horizontal, relié à un ressort de raideur k, soumis à une force de frottement fluide <b>f</b> = −b <b>v</b> (b &gt; 0, en kg/s). On étudie le mouvement le long de l&apos;axe x, avec x = 0 à l&apos;équilibre.</p> },
    { titre: "Équation différentielle", contenu: <><Tex bloc expr={String.raw`-k\,x - b\,x' = m\,x''\;\Rightarrow\; m\,x'' + b\,x' + k\,x = 0`} /><Tex bloc expr={String.raw`x'' + 2\lambda\,x' + \omega_0^2\,x = 0,\qquad \lambda=\dfrac{b}{2m}=${nb(lam, 3)}\ \text{s}^{-1},\quad \omega_0=${nb(w0, 2)}\ \text{rad/s}`} /></> },
    { titre: "Équation caractéristique et régimes", contenu: <><Tex bloc expr={String.raw`r^2+2\lambda r+\omega_0^2=0,\qquad \Delta' = \lambda^2-\omega_0^2`} /><p>Régime pseudo-périodique si λ &lt; ω₀ (b &lt; b_c), critique si λ = ω₀ (b = b_c = 2√(k m) = {fmt(bc, 3)} kg/s), suramorti si λ &gt; ω₀.</p></> },
    {
      titre: `Solution dans le régime actuel : ${NOM[rg].toLowerCase()}`,
      contenu:
        rg === "pseudo-periodique" ? (
          <><Tex bloc expr={String.raw`x(t)=A\,e^{-\lambda t}\cos(\omega t+\varphi),\qquad \omega=\sqrt{\omega_0^2-\lambda^2}=${nb(wp ?? 0, 2)}\ \text{rad/s}`} /><p>La pseudo-période vaut T = 2π/ω = {fmt(Tp ?? 0, 3)} s ; elle est supérieure à la période propre T₀ = {fmt(T0, 3)} s : on ne peut pas confondre les deux. L&apos;enveloppe est ± A e^(−λt).</p></>
        ) : rg === "critique" ? (
          <Tex bloc expr={String.raw`x(t)=\big(x_0+(v_0+\lambda x_0)\,t\big)\,e^{-\lambda t}\quad\text{(sans oscillation)}`} />
        ) : rg === "suramorti" ? (
          <Tex bloc expr={String.raw`x(t)=C_1e^{(-\lambda+\beta)t}+C_2e^{(-\lambda-\beta)t},\qquad \beta=\sqrt{\lambda^2-\omega_0^2}`} />
        ) : (
          <Tex bloc expr={String.raw`x(t)=A\cos(\omega_0 t+\varphi)\quad(b=0)`} />
        ),
    },
    { titre: "Énergie mécanique", contenu: <><Tex bloc expr={String.raw`\dfrac{dE_m}{dt}=x'\,(m x''+k x)=-b\,x'^2\le 0`} /><p>L&apos;énergie mécanique diminue tant que le solide bouge : elle est dissipée par les frottements sous forme de chaleur. À l&apos;instant observé, il reste {fmt(E0 > 0 ? (e.em / E0) * 100 : 0, 1)} % de l&apos;énergie initiale.</p></> },
  ];
  return (
    <CadreOsc
      titre="Oscillations amorties : m x'' + b x' + k x = 0"
      icone={<IconWaveSine size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          Avec un frottement fluide, <b>l&apos;énergie mécanique décroît</b>. Le régime dépend de la comparaison entre b et <b>b_c = 2√(k m)</b>.
        </>
      }
      scene={
        <ZoneScene>
          {(W) => <SceneBanc W={W} x={x} P={p.m * 9.8} F={-p.k * x} v={v} a={a} o={{ ...OPTIONS_BANC, poids: false, reaction: false }} ks={ks} amortisseur titreAria={`Solide amorti : régime ${NOM[rg].toLowerCase()} ; à t = ${fmt(t)} s, x = ${fmt(x, 4)} m, énergie mécanique ${fmt(e.em, 4)} J`} />}
        </ZoneScene>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} pas={duree / 40} />}
      alerte={borne ? <Alerte>Amplitude limitée à {fmt(A_MAX_HORIZONTAL, 2)} m : conditions initiales ajustées.</Alerte> : <Alerte ton="info"><b>Régime : {NOM[rg]}.</b> {COMMENT[rg]}</Alerte>}
      scenarios={SCENARIOS}
      scenarioActif={scen}
      onScenario={choisir}
      onReprendre={reprendre}
      parametres={
        <>
          <Curseur etiquette="Masse m" valeur={brut.m} min={0.05} max={2} pas={0.05} onChange={(v2) => maj({ m: v2 })} unite="kg" decimales={2} />
          <Curseur etiquette="Raideur k" valeur={brut.k} min={5} max={200} pas={1} onChange={(v2) => maj({ k: v2 })} unite="N/m" decimales={0} />
          <Curseur etiquette="Coefficient d'amortissement b" valeur={brut.b} min={0} max={bMax} pas={0.05} onChange={(v2) => maj({ b: v2 })} unite="kg/s" decimales={2} />
          <Curseur etiquette="Position initiale x₀" valeur={p.x0} min={-A_MAX_HORIZONTAL} max={A_MAX_HORIZONTAL} pas={0.005} onChange={(v2) => maj({ x0: v2 })} unite="m" decimales={3} />
          <Curseur etiquette="Vitesse initiale v₀" valeur={p.v0} min={-3} max={3} pas={0.05} onChange={(v2) => maj({ v0: v2 })} unite="m/s" decimales={2} />
        </>
      }
      options={<Interrupteur etiquette="Comparer avec l'oscillateur non amorti" coche={comparer} onChange={setComparer} />}
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Régime">{NOM[rg]}</Valeur>
          <Valeur etiquette="b et b_c = 2√(k m)">
            {fmt(p.b, 2)} kg/s et {fmt(bc, 2)} kg/s
          </Valeur>
          <Valeur etiquette="λ = b / (2m) et ω₀">
            {fmt(lam, 3)} s⁻¹ et {fmt(w0, 2)} rad/s
          </Valeur>
          <Valeur etiquette="Période propre T₀ (non amorti)">{fmt(T0, 3)} s</Valeur>
          <Valeur etiquette="Pseudo-période T">{Tp === null ? "pas de pseudo-période (pas d'oscillations)" : `${fmt(Tp, 3)} s`}</Valeur>
          {Tp !== null && <Valeur etiquette="Décrément logarithmique λ T">{fmt(decrementLogarithmique(p) ?? 0, 3)}</Valeur>}
          <Valeur etiquette="x, v, a à l'instant observé">
            {fmt(x, 4)} m ; {fmt(v, 3)} m/s ; {fmt(a, 2)} m/s²
          </Valeur>
          <Valeur etiquette="Énergie mécanique E_m">
            {fmt(e.em, 4)} J ({fmt(E0 > 0 ? (e.em / E0) * 100 : 0, 1)} % de l&apos;initiale)
          </Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique
            compact
            adaptatif
            titre="Élongation x(t)"
            unite="x (m)"
            series={[
              { f: (u) => elongationAmortie(p, u), couleur: CO.position, libelle: "x(t) amorti" },
              ...(rg === "pseudo-periodique" ? [{ f: (u: number) => env(u) ?? 0, couleur: CO.gris, libelle: "+ enveloppe", pointille: true }, { f: (u: number) => -(env(u) ?? 0), couleur: CO.gris, libelle: "− enveloppe", pointille: true }] : []),
              ...(comparer && rg !== "non-amorti" ? [{ f: (u: number) => elongation(libre, u), couleur: CO.acceleration, libelle: "non amorti", pointille: true }] : []),
            ]}
            duree={duree}
            t={t}
            onT={aller}
            reperes={Tp !== null ? [{ t: Tp, libelle: "T" }] : []}
          />
          <Graphique compact adaptatif titre="Vitesse v(t)" unite="v (m/s)" series={[{ f: (u) => vitesseAmortie(p, u), couleur: CO.vitesse, libelle: "v(t)" }]} duree={duree} t={t} onT={aller} />
          <Graphique
            compact
            adaptatif
            titre="Énergie mécanique décroissante"
            unite="énergie (J)"
            series={[
              { f: (u) => energieAmortie(p, u).ec, couleur: CO.ec, libelle: "E_c" },
              { f: (u) => energieAmortie(p, u).ep, couleur: CO.ep, libelle: "E_p" },
              { f: (u) => energieAmortie(p, u).em, couleur: CO.em, libelle: "E_m" },
            ]}
            duree={duree}
            t={t}
            onT={aller}
          />
        </GrilleGraphiques>
      }
      releve={
        <ReleveMesures
          colonnes={COLONNES}
          lignes={lignes}
          onReleve={() => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { t, x, v, em: e.em }]))}
          onEffacer={() => setLignes([])}
          onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))}
          aide={<>Relève x aux maxima successifs (régime pseudo-périodique) : leur rapport est constant, égal à e^(−λ T).</>}
        />
      }
      etapes={etapes}
      questions={questionsAmortissement(p)}
    />
  );
}
