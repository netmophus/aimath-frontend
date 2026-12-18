"use client";

import { useMemo, useState } from "react";
import { IconArrowsHorizontal } from "@tabler/icons-react";

import { HORIZONTAL_DEFAUT } from "@/lib/laboOscillateurs";
import { A_MAX_HORIZONTAL, acceleration, accelerationMaximale, amplitude, bornerAmplitude, dureeLibre, elongation, forceRappel, frequencePropre, omega0, periodePropre, phaseInitiale, vitesse, vitesseMaximale, type Libre } from "@/lib/oscillateurs";
import { questionsHorizontal } from "@/lib/oscillateursQuestions";
import { Curseur, Graphique, Interrupteur, Legende, Tex, Valeur, fmt, useHorloge } from "@/components/labo-dynamique/ui";
import { CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "@/components/labo-dynamique/experience";
import { Alerte, CO, CadreOsc, nb, texEquationHoraire } from "./commun";
import { OPTIONS_BANC, SceneBanc, echellesBanc, type OptionsBanc } from "./BancHorizontal";

const COLONNES: ColonneReleve[] = [
  { id: "t", etiquette: "t", unite: "s", decimales: 3 },
  { id: "x", etiquette: "x", unite: "m", decimales: 3 },
  { id: "v", etiquette: "v", unite: "m/s", decimales: 3 },
  { id: "a", etiquette: "a", unite: "m/s²", decimales: 2 },
  { id: "F", etiquette: "F_x", unite: "N", decimales: 2 },
];

export default function Horizontal({ initial = HORIZONTAL_DEFAUT }: { initial?: Libre }) {
  const [brut, setBrut] = useState<Libre>(initial);
  const [o, setO] = useState<OptionsBanc>(OPTIONS_BANC);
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
  const F = forceRappel(p.k, x);
  const ks = useMemo(() => echellesBanc(p.m, p.k, A, vitesseMaximale(p), accelerationMaximale(p)), [p, A]);
  const maj = (m: Partial<Libre>) => {
    h.arreter();
    setBrut((q) => ({ ...q, ...m }));
  };
  const reprendre = () => {
    h.arreter();
    setBrut(initial);
  };
  const reperes = [1, 2].map((n) => ({ t: n * T, libelle: n === 1 ? "T₀" : "2T₀" }));
  const etapes = [
    { titre: "Hypothèses", contenu: <p>Solide de masse m = {fmt(p.m, 2)} kg assimilé à son centre d&apos;inertie G, posé sur un plan horizontal sans frottement ; ressort idéal de raideur k = {fmt(p.k, 1)} N/m. Référentiel terrestre, supposé galiléen ; axe x horizontal, origine O à la position d&apos;équilibre.</p> },
    { titre: "Bilan des forces", contenu: <p>Le poids <b>P</b> (vertical, vers le bas), la réaction normale <b>R</b> du plan (vertical, vers le haut) et la force de rappel <b>F</b> du ressort (horizontale) : F_x = −k x. Comme P + R = 0 sur la verticale, seule F agit selon x.</p> },
    { titre: "Théorème du centre d'inertie", contenu: <Tex bloc expr={String.raw`\vec P + \vec R + \vec F = m\,\vec a`} /> },
    { titre: "Projection sur l'axe x", contenu: <Tex bloc expr={String.raw`-k\,x = m\,x'' \;\Rightarrow\; x'' + \dfrac{k}{m}\,x = 0 \;\Rightarrow\; x'' + \omega_0^2\,x = 0,\qquad \omega_0=\sqrt{\dfrac{k}{m}}`} /> },
    { titre: "Solution de l'équation différentielle", contenu: <><Tex bloc expr={String.raw`x(t) = A\cos(\omega_0 t + \varphi)`} /><p>A et φ sont déterminées par les conditions initiales x(0) = x₀ et v(0) = v₀ :</p><Tex bloc expr={String.raw`A=\sqrt{x_0^2+\dfrac{v_0^2}{\omega_0^2}},\qquad \varphi=\operatorname{atan2}\!\left(-\dfrac{v_0}{\omega_0},\,x_0\right)`} /></> },
    {
      titre: "Application numérique",
      contenu: (
        <>
          <Tex bloc expr={String.raw`\omega_0=\sqrt{\dfrac{${nb(p.k, 1)}}{${nb(p.m, 2)}}}=${nb(w, 2)}\ \text{rad/s},\quad T_0=\dfrac{2\pi}{\omega_0}=${nb(T, 3)}\ \text{s},\quad f_0=${nb(frequencePropre(p.m, p.k), 2)}\ \text{Hz}`} />
          <Tex bloc expr={texEquationHoraire(A, w, phi)} />
          {phi === null && <p>L&apos;amplitude est nulle : le solide reste à l&apos;équilibre, la phase initiale n&apos;est pas définie.</p>}
        </>
      ),
    },
  ];
  return (
    <CadreOsc
      titre="Solide attaché à un ressort horizontal"
      icone={<IconArrowsHorizontal size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          La force de rappel <b>F_x = −k x</b> impose <b>x&apos;&apos; + ω₀² x = 0</b> : le mouvement est sinusoïdal, de période <b>T₀ = 2π√(m/k)</b>.
        </>
      }
      scene={
        <>
          <ZoneScene>
            {(W) => <SceneBanc W={W} x={x} P={p.m * 9.8} F={F} v={v} a={a} o={o} ks={ks} titreAria={`Solide de ${fmt(p.m, 2)} kg attaché à un ressort horizontal de raideur ${fmt(p.k, 0)} N/m ; à t = ${fmt(t)} s, abscisse ${fmt(x, 3)} m, vitesse ${fmt(v, 2)} m/s`} />}
          </ZoneScene>
          <Legende
            elements={[
              ...(o.poids ? [{ symbole: "P", libelle: "poids", couleur: CO.force }] : []),
              ...(o.reaction ? [{ symbole: "R", libelle: "réaction normale", couleur: CO.reaction }] : []),
              ...(o.rappel ? [{ symbole: "F", libelle: "force de rappel", couleur: CO.force }] : []),
              ...(o.vitesse ? [{ symbole: "v", libelle: "vitesse", couleur: CO.vitesse }] : []),
              ...(o.acceleration ? [{ symbole: "a", libelle: "accélération", couleur: CO.acceleration }] : []),
            ]}
          />
          <Echelles
            items={[
              ...(o.poids || o.reaction || o.rappel ? [{ k: ks.kF, unite: "N", couleur: CO.force, libelle: "Forces" }] : []),
              ...(o.vitesse ? [{ k: ks.kV, unite: "m/s", couleur: CO.vitesse, libelle: "Vitesse" }] : []),
              ...(o.acceleration ? [{ k: ks.kA, unite: "m/s²", couleur: CO.acceleration, libelle: "Accélération" }] : []),
            ]}
          />
        </>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} pas={T / 20} />}
      alerte={borne ? <Alerte>Amplitude limitée à {fmt(A_MAX_HORIZONTAL, 2)} m : au-delà, le ressort du banc serait comprimé jusqu&apos;aux spires jointives. Les conditions initiales ont été ajustées proportionnellement.</Alerte> : undefined}
      onReprendre={reprendre}
      parametres={
        <>
          <Curseur etiquette="Masse m" valeur={brut.m} min={0.05} max={2} pas={0.05} onChange={(v2) => maj({ m: v2 })} unite="kg" decimales={2} />
          <Curseur etiquette="Raideur k" valeur={brut.k} min={5} max={200} pas={1} onChange={(v2) => maj({ k: v2 })} unite="N/m" decimales={0} />
          <Curseur etiquette="Amplitude (lâcher sans vitesse)" valeur={Number(A.toFixed(3))} min={0} max={A_MAX_HORIZONTAL} pas={0.005} onChange={(v2) => maj({ x0: v2, v0: 0 })} unite="m" decimales={3} />
          <Curseur etiquette="Position initiale x₀" valeur={p.x0} min={-A_MAX_HORIZONTAL} max={A_MAX_HORIZONTAL} pas={0.005} onChange={(v2) => maj({ x0: v2 })} unite="m" decimales={3} />
          <Curseur etiquette="Vitesse initiale v₀" valeur={p.v0} min={-3} max={3} pas={0.05} onChange={(v2) => maj({ v0: v2 })} unite="m/s" decimales={2} />
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Poids" coche={o.poids} onChange={(c) => setO((q) => ({ ...q, poids: c }))} />
          <Interrupteur etiquette="Réaction" coche={o.reaction} onChange={(c) => setO((q) => ({ ...q, reaction: c }))} />
          <Interrupteur etiquette="Force de rappel" coche={o.rappel} onChange={(c) => setO((q) => ({ ...q, rappel: c }))} />
          <Interrupteur etiquette="Vitesse" coche={o.vitesse} onChange={(c) => setO((q) => ({ ...q, vitesse: c }))} />
          <Interrupteur etiquette="Accélération" coche={o.acceleration} onChange={(c) => setO((q) => ({ ...q, acceleration: c }))} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Abscisse x">{fmt(x, 3)} m</Valeur>
          <Valeur etiquette="Vitesse v = x'(t)">{fmt(v, 3)} m/s</Valeur>
          <Valeur etiquette="Accélération a = x''(t)">{fmt(a, 2)} m/s²</Valeur>
          <Valeur etiquette="Force de rappel F_x = −k x">{fmt(F, 2)} N</Valeur>
          <Valeur etiquette="Pulsation propre ω₀">{fmt(w, 2)} rad/s</Valeur>
          <Valeur etiquette="Période propre T₀">{fmt(T, 3)} s</Valeur>
          <Valeur etiquette="Fréquence propre f₀">{fmt(frequencePropre(p.m, p.k), 2)} Hz</Valeur>
          <Valeur etiquette="Amplitude A">{fmt(A, 3)} m</Valeur>
          <Valeur etiquette="Équation différentielle">
            <Tex expr={String.raw`x''+${nb(w * w, 1)}\,x=0`} />
          </Valeur>
          <Valeur etiquette="Équation horaire">
            <Tex expr={texEquationHoraire(A, w, phi)} />
          </Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Élongation x(t)" unite="x (m)" series={[{ f: (u) => elongation(p, u), couleur: CO.position, libelle: "x(t)" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={reperes} />
          <Graphique compact adaptatif titre="Vitesse v(t)" unite="v (m/s)" series={[{ f: (u) => vitesse(p, u), couleur: CO.vitesse, libelle: "v(t)" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={reperes} />
        </GrilleGraphiques>
      }
      releve={
        <ReleveMesures
          colonnes={COLONNES}
          lignes={lignes}
          onReleve={() => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { t, x, v, a, F }]))}
          onEffacer={() => setLignes([])}
          onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))}
          aide={<>Place l&apos;instant observé à différentes dates et relève x, v, a et F_x : tu vérifies que <b>a = −ω₀² x</b> à chaque ligne.</>}
        />
      }
      etapes={etapes}
      questions={questionsHorizontal(p)}
    />
  );
}
