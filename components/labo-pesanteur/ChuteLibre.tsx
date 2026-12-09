"use client";

import { useState } from "react";

import { MODELE_TD, type ModeleTerre, chuteLibre, etatChute, poids } from "@/lib/pesanteur";
import { Activites, Bouton, Case, Choix, Commandes, Curseur, Etiquette, FlechePx, Graphique, MiseEnPage, Mesures, Objectif, PZ, Panneau, Repliable, Tex, Valeur, n2, ticksNets, useHorloge } from "./ui";

const W = 380;
const H = 360;
const Y_HAUT = 40;
const Y_SOL = 320;
const X1 = 160;
const X2 = 290;
const N_CHRONO = 10;

const rayon = (m: number) => 9 + 9 * Math.cbrt(m / 20);

/** Expérience 4 : chute libre de deux corps de masses différentes. */
export default function ChuteLibre({ modele = MODELE_TD }: { modele?: ModeleTerre }) {
  const [hc, setHc] = useState(80);
  const [m1, setM1] = useState(1);
  const [m2, setM2] = useState(10);
  const [g, setG] = useState(10);
  const [chrono, setChrono] = useState(true);
  const [vecteurs, setVecteurs] = useState(true);

  const { duree, vImpact } = chuteLibre(hc, g);
  const horloge = useHorloge(Math.max(duree, 1e-6));
  const t = horloge.t;
  const e = etatChute(hc, g, t);
  const pxM = (Y_SOL - Y_HAUT) / hc;
  const yEcran = (z: number) => Y_HAUT + z * pxM;
  const P1 = poids(m1, g);
  const P2 = poids(m2, g);
  const Pmax = Math.max(P1, P2, 1e-9);
  const reinit = () => {
    setHc(80);
    setM1(1);
    setM2(10);
    setG(10);
    setChrono(true);
    setVecteurs(true);
    horloge.arreter();
    horloge.setVitesse(1);
  };
  const graduations = ticksNets(0, hc, 6);
  const kv = vImpact > 0 ? 54 / vImpact : 0;
  const instants = Array.from({ length: N_CHRONO + 1 }, (_, k) => (duree * k) / N_CHRONO);

  const corps = (x: number, m: number, P: number, nom: string, couleur: string) => {
    const y = yEcran(e.z);
    const r = rayon(m);
    const lP = Math.max(8, 52 * (P / Pmax));
    return (
      <g>
        {chrono &&
          instants.filter((tk) => tk <= t + 1e-9).map((tk, k) => {
            const z = 0.5 * g * tk * tk;
            return <circle key={k} cx={x} cy={yEcran(z)} r={r} fill={couleur} fillOpacity={0.14} stroke={couleur} strokeOpacity={0.5} strokeWidth={1} />;
          })}
        <circle cx={x} cy={y} r={r} fill={couleur} stroke="#fff" strokeWidth={2.2} />
        <Etiquette x={x} y={y - r - 6} couleur={PZ.profond} ancre="middle" taille={14}>
          {nom} · {n2(m, 1)} kg
        </Etiquette>
        {vecteurs && (
          <g>
            {e.v * kv > 3 && <FlechePx x1={x + r + 8} y1={y} x2={x + r + 8} y2={y + e.v * kv} couleur={PZ.vitesse} />}
            <FlechePx x1={x} y1={y + r} x2={x} y2={y + r + lP} couleur={PZ.force} />
            <FlechePx x1={x - r - 10} y1={y} x2={x - r - 10} y2={y + 6 + (g / 25) * 44} couleur={PZ.acceleration} epaisseur={2.6} />
          </g>
        )}
      </g>
    );
  };

  const simulation = (
    <Panneau titre="Deux corps lâchés ensemble sans vitesse initiale">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Deux corps de ${n2(m1, 1)} kg et ${n2(m2, 1)} kg lâchés de ${n2(hc, 0)} m ; à t = ${n2(t)} s ils ont parcouru ${n2(e.z)} m et leur vitesse est ${n2(e.v)} m/s`}
        className="mx-auto block h-auto w-full max-w-[520px] select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white"
      >
        {/* règle de hauteur, origine au point de lâcher, axe z vers le bas */}
        <line x1={70} y1={Y_HAUT} x2={70} y2={Y_SOL} stroke={PZ.axe} strokeWidth={1.6} />
        {graduations.map((z) => (
          <g key={z}>
            <line x1={64} y1={yEcran(z)} x2={76} y2={yEcran(z)} stroke={PZ.axe} strokeWidth={1.4} />
            <text x={58} y={yEcran(z) + 4} textAnchor="end" fontSize={13} fill="#64748b">
              {n2(z, 0)}
            </text>
          </g>
        ))}
        <text x={74} y={22} fontSize={13} fontWeight={700} fill={PZ.axe}>
          z (m)
        </text>
        <FlechePx x1={96} y1={Y_HAUT + 6} x2={96} y2={Y_HAUT + 56} couleur={PZ.axe} epaisseur={2} />
        <text x={102} y={Y_HAUT + 34} fontSize={12} fill="#64748b">
          axe
        </text>
        <line x1={20} y1={Y_HAUT} x2={W - 20} y2={Y_HAUT} stroke={PZ.geometrie} strokeWidth={1.2} strokeDasharray="5 4" />
        <text x={64} y={Y_HAUT - 8} textAnchor="end" fontSize={12} fill={PZ.geometrie} fontWeight={700}>
          lâcher
        </text>
        {/* sol */}
        <rect x={20} y={Y_SOL} width={W - 40} height={12} fill="#cbd5e1" />
        <text x={W - 24} y={Y_SOL + 28} textAnchor="end" fontSize={13} fontWeight={700} fill={PZ.axe}>
          sol (z = {n2(hc, 0)} m)
        </text>
        {corps(X1, m1, P1, "Corps 1", PZ.trajectoire)}
        {corps(X2, m2, P2, "Corps 2", "#0891B2")}
        <text x={W - 16} y={110} textAnchor="end" fontSize={15} fontWeight={700} fill={PZ.profond}>
          t = {n2(t)} s
        </text>
        {e.auSol && (
          <text x={W - 16} y={134} textAnchor="end" fontSize={14} fontWeight={700} fill={PZ.force}>
            Arrivée au sol
          </text>
        )}
      </svg>
      <p className="text-xs text-fh-ardoise/70">
        Les positions successives (chronophotographie) sont prises à intervalles de temps égaux ({n2(duree / N_CHRONO, 2)} s) : l&apos;écart grandit, le mouvement est accéléré. Vecteurs : <span style={{ color: PZ.force }}>poids (rouge, longueurs relatives)</span>, <span style={{ color: PZ.vitesse }}>vitesse (vert)</span>, <span style={{ color: PZ.acceleration }}>accélération (violet)</span>.
      </p>
    </Panneau>
  );

  const commandes = <Commandes h={horloge} duree={Math.max(duree, 1e-6)} pas={Math.max(duree / 40, 0.01)} onReinitialiser={reinit} />;

  const parametres = (
    <Repliable titre="Paramètres">
      <Curseur etiquette="Hauteur de chute h" valeur={hc} min={5} max={150} pas={1} decimales={0} unite="m" onChange={(v) => { setHc(v); horloge.arreter(); }} />
      <Curseur etiquette="Masse du corps 1" valeur={m1} min={0.1} max={20} pas={0.1} decimales={1} unite="kg" onChange={setM1} />
      <Curseur etiquette="Masse du corps 2" valeur={m2} min={0.1} max={20} pas={0.1} decimales={1} unite="kg" onChange={setM2} />
      <Curseur etiquette="Intensité de la pesanteur g" valeur={g} min={1} max={25} pas={0.01} decimales={2} unite="m/s²" onChange={(v) => { setG(v); horloge.arreter(); }} />
      <div role="group" aria-label="Valeurs de g prédéfinies" className="flex flex-wrap gap-2">
        {modele.pesanteurs.map((p) => (
          <Choix key={p.id} actif={Math.abs(g - p.g) < 1e-9} onClick={() => { setG(p.g); horloge.arreter(); }}>
            {p.libelle} {n2(p.g, 2)}
          </Choix>
        ))}
        <Choix actif={g === 10} onClick={() => { setG(10); horloge.arreter(); }}>
          Cours 10
        </Choix>
      </div>
      <div className="flex flex-wrap gap-x-4">
        <Case etiquette="Chronophotographie" coche={chrono} onChange={setChrono} />
        <Case etiquette="Afficher les vecteurs" coche={vecteurs} onChange={setVecteurs} />
      </div>
      <Bouton onClick={reinit}>Réinitialiser les paramètres</Bouton>
    </Repliable>
  );

  const resultats = (
    <Panneau titre="Indicateurs" ton="resultat">
      <div className="grid grid-cols-2 gap-2">
        <Valeur etiquette="Temps écoulé t">{n2(t)} s</Valeur>
        <Valeur etiquette="Distance parcourue z">{n2(e.z)} m</Valeur>
        <Valeur etiquette="Hauteur restante">{n2(e.restante)} m</Valeur>
        <Valeur etiquette="Vitesse instantanée v">{n2(e.v)} m/s</Valeur>
        <Valeur etiquette="Accélération a">{n2(g)} m/s²</Valeur>
        <Valeur etiquette="Poids P₁ ; P₂">
          {n2(P1, 1)} N ; {n2(P2, 1)} N
        </Valeur>
        <Valeur etiquette="Durée de chute (les deux corps)">{n2(duree, 3)} s</Valeur>
        <Valeur etiquette="Vitesse à l'arrivée">{n2(vImpact)} m/s</Valeur>
      </div>
      <Tex bloc expr={`t_{\\text{chute}}=\\sqrt{\\dfrac{2h}{g}}=\\sqrt{\\dfrac{2\\times${n2(hc, 0)}}{${n2(g)}}}=${n2(duree, 3)}\\ \\text{s}`} />
      <Tex bloc expr={`v_{\\text{impact}}=\\sqrt{2gh}=${n2(vImpact)}\\ \\text{m·s}^{-1}`} />
      <p className="text-xs text-fh-ardoise/80">La masse n&apos;apparaît dans aucune de ces formules : m₁ et m₂ ne modifient que les poids P = m g.</p>
    </Panneau>
  );

  const graphiques = (
    <Panneau titre="Graphiques synchronisés avec l'animation">
      <div className="grid min-w-0 gap-3 md:grid-cols-2 [&>*:last-child:nth-child(odd)]:md:col-span-2">
        <Graphique titre="Position (axe vers le bas)" unite="z (m)" series={[{ f: (s) => etatChute(hc, g, s).z, couleur: PZ.trajectoire, libelle: "corps 1" }, { f: (s) => etatChute(hc, g, s).z, couleur: "#0891B2", libelle: "corps 2 (superposé)", pointille: true }]} duree={Math.max(duree, 1e-6)} t={t} onT={(s) => { horloge.pause(); horloge.setT(s); }} adaptatif />
        <Graphique titre="Vitesse" unite="v (m/s)" series={[{ f: (s) => etatChute(hc, g, s).v, couleur: PZ.vitesse, libelle: "corps 1" }, { f: (s) => etatChute(hc, g, s).v, couleur: "#0d9488", libelle: "corps 2 (superposé)", pointille: true }]} duree={Math.max(duree, 1e-6)} t={t} onT={(s) => { horloge.pause(); horloge.setT(s); }} adaptatif />
        <Graphique titre="Accélération" unite="a (m/s²)" series={[{ f: () => g, couleur: PZ.acceleration, libelle: "corps 1 et corps 2" }]} duree={Math.max(duree, 1e-6)} t={t} onT={(s) => { horloge.pause(); horloge.setT(s); }} adaptatif />
      </div>
    </Panneau>
  );

  const activites = (
    <Activites
      liste={[
        {
          consigne: <>Mets m₁ = 0,1 kg et m₂ = 20 kg, h = 80 m, g = 10 m/s². Lequel arrive le premier ? Lance l&apos;animation.</>,
          action: { libelle: "Appliquer : 0,1 kg et 20 kg", onClick: () => { setM1(0.1); setM2(20); setHc(80); setG(10); horloge.arreter(); } },
          reponse: <>Aucun : les deux touchent le sol en même temps, à t = 4 s, avec v = 40 m/s. Les courbes z(t) et v(t) sont superposées.</>,
        },
        {
          consigne: <>Compare les poids P₁ et P₂ et les accélérations. Pourquoi des poids très différents donnent-ils la même accélération ?</>,
          reponse: <>Le théorème du centre d&apos;inertie donne m g = m a, donc a = g : la masse se simplifie. Un corps plus lourd est plus attiré, mais aussi plus difficile à accélérer, dans la même proportion.</>,
        },
        {
          consigne: <>Fais tomber les corps sur la Lune (g = 1,62 m/s²) depuis 80 m. Que deviennent la durée et la vitesse à l&apos;arrivée ?</>,
          action: { libelle: "Appliquer : Lune", onClick: () => { setG(1.62); setHc(80); horloge.arreter(); } },
          reponse: <>t = √(2×80/1,62) ≈ 9,94 s et v ≈ 16,1 m/s : la chute est plus lente, mais toujours indépendante de la masse.</>,
        },
        {
          consigne: <>Active la chronophotographie : que remarques-tu sur les distances entre positions successives ?</>,
          reponse: <>Elles augmentent régulièrement (rapport 1 : 3 : 5 : 7…) : le mouvement est uniformément accéléré à partir du repos.</>,
        },
      ]}
    />
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Vérifier que la chute libre est indépendante de la masse lorsque l&apos;action de l&apos;air est négligée. Axe vertical orienté vers le bas, origine au point de lâcher.</Objectif>
      <MiseEnPage
        simulation={simulation}
        commandes={commandes}
        parametres={parametres}
        resultats={resultats}
        graphiques={graphiques}
        bas={
          <>
            {activites}
            <Mesures colonnes={["g (m/s²)", "h (m)", "m₁ (kg)", "m₂ (kg)", "t (s)", "z (m)", "v (m/s)"]} releve={() => [g, hc, m1, m2, t, e.z, e.v]} nomFichier="chute-libre.csv" />
          </>
        }
      />
    </div>
  );
}
