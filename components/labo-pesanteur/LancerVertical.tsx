"use client";

import { useState } from "react";

import { MODELE_TD, type ModeleTerre, etatVertical, lancerVertical } from "@/lib/pesanteur";
import { Activites, Bouton, Case, Choix, Commandes, Curseur, Etiquette, FlechePx, Graphique, MiseEnPage, Mesures, Objectif, PZ, Panneau, Repliable, Tex, Valeur, n2, ticksNets, useHorloge } from "./ui";

const W = 380;
const H = 400;
const Y_SOL = 360;
const Y_TOP = 40;
const X_CORPS = 190;
const COULEUR_DESCENTE = "#0891B2";
const N_POS = 12;

const LIB_PHASE = { montee: "Montée", sommet: "Sommet", descente: "Descente", sol: "Au sol" } as const;

/** Expérience 5 : lancer vertical vers le haut (axe ascendant, sol en y = 0). */
export default function LancerVertical({ modele = MODELE_TD }: { modele?: ModeleTerre }) {
  const [v0, setV0] = useState(20);
  const [g, setG] = useState(10);
  const [h0, setH0] = useState(0);
  const [chrono, setChrono] = useState(true);
  const [vecteurs, setVecteurs] = useState(true);

  const L = lancerVertical(v0, g, h0);
  const horloge = useHorloge(L.tSol);
  const t = horloge.t;
  const e = etatVertical(v0, g, h0, t);
  const yAxe = L.yMax * 1.08;
  const pxM = (Y_SOL - Y_TOP) / yAxe;
  const Y = (y: number) => Y_SOL - y * pxM;
  const graduations = ticksNets(0, yAxe, 6);
  const reinit = () => {
    setV0(20);
    setG(10);
    setH0(0);
    setChrono(true);
    setVecteurs(true);
    horloge.arreter();
    horloge.setVitesse(1);
  };
  const instants = Array.from({ length: N_POS + 1 }, (_, k) => (L.tSol * k) / N_POS);
  const kv = 54 / Math.max(v0, Math.abs(L.vSol), 1e-9);
  const phaseCouleur = e.phase === "montee" ? PZ.trajectoire : e.phase === "descente" ? COULEUR_DESCENTE : e.phase === "sommet" ? PZ.geometrie : PZ.axe;
  const yc = Y(e.y);
  const longA = 8 + (g / 25) * 42;

  const simulation = (
    <Panneau titre="Balle lancée verticalement vers le haut">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Balle à ${n2(e.y)} m au-dessus du sol à t = ${n2(t)} s, vitesse algébrique ${n2(e.v)} m/s, phase : ${LIB_PHASE[e.phase]}`}
        className="mx-auto block h-auto w-full max-w-[520px] select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white"
      >
        <line x1={70} y1={Y_TOP - 10} x2={70} y2={Y_SOL} stroke={PZ.axe} strokeWidth={1.6} />
        {graduations.map((y) => (
          <g key={y}>
            <line x1={64} y1={Y(y)} x2={76} y2={Y(y)} stroke={PZ.axe} strokeWidth={1.4} />
            <text x={58} y={Y(y) + 4} textAnchor="end" fontSize={13} fill="#64748b">
              {n2(y, 0)}
            </text>
          </g>
        ))}
        <text x={74} y={20} fontSize={13} fontWeight={700} fill={PZ.axe}>
          y (m), axe vers le haut
        </text>
        <rect x={20} y={Y_SOL} width={W - 40} height={12} fill="#cbd5e1" />
        <text x={W - 24} y={Y_SOL + 30} textAnchor="end" fontSize={13} fontWeight={700} fill={PZ.axe}>
          sol : y = 0
        </text>
        {h0 > 0 && (
          <g>
            <line x1={70} y1={Y(h0)} x2={W - 24} y2={Y(h0)} stroke={PZ.geometrie} strokeWidth={1} strokeDasharray="3 4" opacity={0.7} />
            <text x={W - 24} y={Y(h0) - 5} textAnchor="end" fontSize={12} fill={PZ.geometrie}>
              départ : y₀ = {n2(h0, 0)} m
            </text>
          </g>
        )}
        {/* hauteur maximale */}
        <line x1={70} y1={Y(L.yMax)} x2={W - 24} y2={Y(L.yMax)} stroke={PZ.geometrie} strokeWidth={1.4} strokeDasharray="6 4" />
        <text x={W - 24} y={Y(L.yMax) - 6} textAnchor="end" fontSize={13} fontWeight={700} fill={PZ.geometrie}>
          sommet : y_max = {n2(L.yMax)} m
        </text>
        {/* positions successives (montée à gauche, descente à droite, à intervalles de temps égaux) */}
        {chrono &&
          instants.filter((tk) => tk <= t + 1e-9).map((tk, k) => {
            const s = etatVertical(v0, g, h0, tk);
            const montee = tk <= L.tSommet;
            return <circle key={k} cx={X_CORPS + (montee ? -30 : 30)} cy={Y(s.y)} r={6} fill={montee ? PZ.trajectoire : COULEUR_DESCENTE} fillOpacity={0.35} stroke={montee ? PZ.trajectoire : COULEUR_DESCENTE} strokeWidth={1.2} />;
          })}
        {/* balle */}
        <circle cx={X_CORPS} cy={yc} r={10} fill={phaseCouleur} stroke="#fff" strokeWidth={2.4} />
        {vecteurs && (
          <g>
            {Math.abs(e.v) * kv > 3 ? <FlechePx x1={X_CORPS + 22} y1={yc} x2={X_CORPS + 22} y2={yc - e.v * kv} couleur={PZ.vitesse} /> : <circle cx={X_CORPS + 22} cy={yc} r={3.5} fill={PZ.vitesse} />}
            <Etiquette x={X_CORPS + 28} y={yc - Math.sign(e.v || 1) * Math.max(16, Math.abs(e.v) * kv * 0.6) + 4} couleur={PZ.vitesse} taille={13}>
              {Math.abs(e.v) * kv > 3 ? "v⃗" : "v⃗ = 0⃗"}
            </Etiquette>
            <FlechePx x1={X_CORPS - 22} y1={yc} x2={X_CORPS - 22} y2={yc + longA} couleur={PZ.force} />
            <Etiquette x={X_CORPS - 28} y={yc + longA / 2 + 5} couleur={PZ.force} ancre="end" taille={13}>
              P⃗
            </Etiquette>
            <FlechePx x1={X_CORPS + 46} y1={yc} x2={X_CORPS + 46} y2={yc + longA} couleur={PZ.acceleration} epaisseur={2.6} />
            <Etiquette x={X_CORPS + 52} y={yc + longA / 2 + 5} couleur={PZ.acceleration} taille={13}>
              a⃗
            </Etiquette>
          </g>
        )}
        <text x={W - 16} y={64} textAnchor="end" fontSize={15} fontWeight={700} fill={PZ.profond}>
          t = {n2(t)} s
        </text>
        <text x={W - 16} y={88} textAnchor="end" fontSize={15} fontWeight={700} fill={phaseCouleur}>
          {LIB_PHASE[e.phase]}
        </text>
      </svg>
      <p className="text-xs text-fh-ardoise/70">
        Positions successives à intervalles de temps égaux ({n2(L.tSol / N_POS, 2)} s) : montée à gauche, descente à droite. Poids <span style={{ color: PZ.force }}>P⃗ (rouge)</span> et accélération <span style={{ color: PZ.acceleration }}>a⃗ (violet)</span> restent dirigés vers le bas ; <span style={{ color: PZ.vitesse }}>v⃗ (vert)</span> change de sens.
      </p>
      <div className="flex h-7 w-full overflow-hidden rounded-lg border border-[#dbe7ff] text-[11px] font-bold text-white" role="img" aria-label={`Phases : montée de 0 à ${n2(L.tSommet, 2)} s, sommet à ${n2(L.tSommet, 2)} s, descente jusqu'à ${n2(L.tSol, 2)} s`}>
        <div className="flex items-center justify-center" style={{ width: `${(L.tSommet / L.tSol) * 100}%`, background: PZ.trajectoire }}>
          montée
        </div>
        <div className="w-1.5 shrink-0" style={{ background: PZ.geometrie }} title="sommet" />
        <div className="flex flex-1 items-center justify-center" style={{ background: COULEUR_DESCENTE }}>
          descente
        </div>
      </div>
    </Panneau>
  );

  const commandes = <Commandes h={horloge} duree={L.tSol} pas={Math.max(L.tSol / 40, 0.01)} onReinitialiser={reinit} />;

  const parametres = (
    <Repliable titre="Paramètres">
      <Curseur etiquette="Vitesse initiale v₀" valeur={v0} min={5} max={40} pas={0.5} decimales={1} unite="m/s" onChange={(v) => { setV0(v); horloge.arreter(); }} />
      <Curseur etiquette="Hauteur initiale y₀" valeur={h0} min={0} max={30} pas={0.5} decimales={1} unite="m" onChange={(v) => { setH0(v); horloge.arreter(); }} />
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
        <Case etiquette="Positions successives" coche={chrono} onChange={setChrono} />
        <Case etiquette="Afficher les vecteurs" coche={vecteurs} onChange={setVecteurs} />
      </div>
      <Bouton onClick={reinit}>Réinitialiser les paramètres</Bouton>
    </Repliable>
  );

  const resultats = (
    <Panneau titre="Indicateurs" ton="resultat">
      <div className="grid grid-cols-2 gap-2">
        <Valeur etiquette="Temps t">{n2(t)} s</Valeur>
        <Valeur etiquette="Phase">{LIB_PHASE[e.phase]}</Valeur>
        <Valeur etiquette="Position y">{n2(e.y)} m</Valeur>
        <Valeur etiquette="Vitesse algébrique vᵧ">{n2(e.v)} m/s</Valeur>
        <Valeur etiquette="Accélération aᵧ">{n2(-g)} m/s²</Valeur>
        <Valeur etiquette="Durée de montée t_S">{n2(L.tSommet, 3)} s</Valeur>
        <Valeur etiquette="Hauteur maximale">{n2(L.yMax)} m</Valeur>
        <Valeur etiquette="Durée totale t_P">{n2(L.tSol, 3)} s</Valeur>
        <Valeur etiquette="Durée de descente">{n2(L.tDescente, 3)} s</Valeur>
        <Valeur etiquette="Vitesse au retour au sol">{n2(L.vSol)} m/s</Valeur>
      </div>
      <Tex bloc expr={`v_y=v_0-gt \\qquad y=y_0+v_0t-\\tfrac12gt^2`} />
      <Tex bloc expr={`t_S=\\dfrac{v_0}{g}=${n2(L.tSommet, 3)}\\ \\text{s}\\qquad H=\\dfrac{v_0^2}{2g}=${n2(L.fleche)}\\ \\text{m}`} />
      <p className="text-xs text-fh-ardoise/80">Au sommet, v est nulle mais l&apos;accélération vaut toujours −g : ce n&apos;est pas un état d&apos;équilibre.</p>
    </Panneau>
  );

  const reperes = [{ t: L.tSommet, libelle: "sommet" }];
  const graphiques = (
    <Panneau titre="Graphiques synchronisés avec l'animation">
      <div className="grid min-w-0 gap-3 md:grid-cols-2 [&>*:last-child:nth-child(odd)]:md:col-span-2">
        <Graphique titre="Position" unite="y (m)" series={[{ f: (s) => etatVertical(v0, g, h0, s).y, couleur: PZ.trajectoire, libelle: "y(t)" }]} duree={L.tSol} t={t} onT={(s) => { horloge.pause(); horloge.setT(s); }} reperes={reperes} adaptatif />
        <Graphique titre="Vitesse algébrique" unite="vᵧ (m/s)" series={[{ f: (s) => etatVertical(v0, g, h0, s).v, couleur: PZ.vitesse, libelle: "vᵧ(t)" }]} duree={L.tSol} t={t} onT={(s) => { horloge.pause(); horloge.setT(s); }} reperes={reperes} adaptatif />
        <Graphique titre="Accélération" unite="aᵧ (m/s²)" series={[{ f: () => -g, couleur: PZ.acceleration, libelle: "aᵧ(t)" }]} duree={L.tSol} t={t} onT={(s) => { horloge.pause(); horloge.setT(s); }} reperes={reperes} adaptatif />
      </div>
    </Panneau>
  );

  const activites = (
    <Activites
      liste={[
        {
          consigne: <>Lance la balle (v₀ = 20 m/s, g = 10 m/s²). Que valent la vitesse et l&apos;accélération au sommet ? Utilise le curseur de temps pour t = t_S.</>,
          action: { libelle: "Appliquer : v₀ = 20 m/s, g = 10, y₀ = 0", onClick: () => { setV0(20); setG(10); setH0(0); horloge.arreter(); } },
          reponse: <>À t = 2 s : vᵧ = 0 mais aᵧ = −10 m/s². La vitesse s&apos;annule un instant, l&apos;accélération reste égale à −g.</>,
        },
        {
          consigne: <>Compare la durée de montée et la durée de descente jusqu&apos;à la hauteur de départ. Que constates-tu ? Et si y₀ = 15 m ?</>,
          action: { libelle: "Appliquer : y₀ = 15 m", onClick: () => { setH0(15); horloge.arreter(); } },
          reponse: <>Avec y₀ = 0, descente = montée (2 s et 2 s) : le mouvement est symétrique. Avec y₀ = 15 m, la balle continue sous le niveau de départ : la descente jusqu&apos;au sol dure plus longtemps que la montée.</>,
        },
        {
          consigne: <>Quelle est la vitesse au retour au niveau du lancer (y₀ = 0) ? Compare-la à v₀.</>,
          reponse: <>vᵧ = −v₀ = −20 m/s : même valeur qu&apos;au départ, sens opposé.</>,
        },
        {
          consigne: <>Double v₀ (de 10 à 20 m/s). Par quel facteur la hauteur maximale est-elle multipliée ?</>,
          action: { libelle: "Appliquer : v₀ = 10 m/s", onClick: () => { setV0(10); setH0(0); setG(10); horloge.arreter(); } },
          reponse: <>H = v₀²/(2g) : 5 m pour 10 m/s, 20 m pour 20 m/s ; H est multipliée par 4.</>,
        },
      ]}
    />
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Comprendre les phases de montée et de descente d&apos;un corps lancé verticalement vers le haut : axe ascendant, sol en y = 0, a = −g.</Objectif>
      <MiseEnPage
        simulation={simulation}
        commandes={commandes}
        parametres={parametres}
        resultats={resultats}
        graphiques={graphiques}
        bas={
          <>
            {activites}
            <Mesures colonnes={["v₀ (m/s)", "g (m/s²)", "y₀ (m)", "t (s)", "y (m)", "vᵧ (m/s)", "y_max (m)", "t_P (s)"]} releve={() => [v0, g, h0, t, e.y, e.v, L.yMax, L.tSol]} nomFichier="lancer-vertical.csv" />
          </>
        }
      />
    </div>
  );
}
