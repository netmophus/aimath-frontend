"use client";

import { useState, type PointerEvent } from "react";

import { MODELE_TD, altitudePourFractionChamp, champGravitation, champSol, rapportChamp, rayonOrbital, texSci, type ModeleTerre } from "@/lib/pesanteur";
import { Activites, Bouton, Choix, Curseur, Etiquette, FlechePx, GraphiqueXY, MiseEnPage, Mesures, Objectif, PZ, Panneau, Repliable, Tex, Valeur, n2, useLargeur } from "./ui";

const H = 300;
const CY = 150;
const H_MAX = 50000; // km
const PRESETS = [0, 400, 800, 3200, 35800];

const nombre = (s: string) => Number(s.replace(",", ".").replace(/\s/g, ""));

/** Expérience 2 : champ de gravitation terrestre en fonction de l'altitude. */
export default function Champ({ modele = MODELE_TD }: { modele?: ModeleTerre }) {
  const R_TERRE = modele.R;
  const [h, setH] = useState(800); // km
  const [glisse, setGlisse] = useState(false);
  const [prediction, setPrediction] = useState("");
  const [solution, setSolution] = useState(false);
  const [refScene, largeur] = useLargeur();
  const W = largeur > 0 ? Math.min(700, Math.max(300, largeur)) : 560;
  const CX = W < 420 ? 50 : 74;
  const PX_KM = (W - CX - 24) / (R_TERRE / 1e3 + H_MAX); // pixels par km : 56 400 km occupent toute la largeur
  const RE = (R_TERRE / 1e3) * PX_KM; // rayon de la Terre dessiné (px)

  const hm = h * 1e3;
  const G = champGravitation(hm, modele);
  const G0 = champSol(modele);
  const rapport = rapportChamp(hm, modele);
  const rKm = rayonOrbital(hm, modele) / 1e3;
  const xp = CX + rKm * PX_KM;
  const hMoitie = altitudePourFractionChamp(0.5, modele) / 1e3;
  const long = Math.max(6, 40 * rapport);

  const depuis = (ev: PointerEvent<SVGSVGElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return;
    const px = ((ev.clientX - rect.left) * W) / rect.width;
    setH(Math.min(H_MAX, Math.max(0, Math.round((px - CX) / PX_KM - R_TERRE / 1e3))));
  };

  const echelle = Array.from({ length: 6 }, (_, i) => i * 10000);
  const courbe: Array<[number, number]> = Array.from({ length: 101 }, (_, i) => {
    const hh = (H_MAX * i) / 100;
    return [hh / 1000, champGravitation(hh * 1e3, modele)];
  });

  const pred = nombre(prediction);
  const predValide = prediction.trim() !== "" && Number.isFinite(pred) && pred >= 0 && pred <= H_MAX;
  const ratioPred = predValide ? rapportChamp(pred * 1e3, modele) : NaN;

  const simulation = (
    <Panneau titre="La Terre et son champ de gravitation">
      <div ref={refScene} className="min-w-0">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Terre de rayon 6 400 km ; point d'observation à l'altitude ${n2(h, 0)} km, distance au centre ${n2(rKm, 0)} km ; norme du champ ${n2(G)} N/kg`}
        className="block h-auto w-full touch-pan-y select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white"
        onPointerMove={(ev) => glisse && depuis(ev)}
        onPointerUp={() => setGlisse(false)}
        onPointerCancel={() => setGlisse(false)}
      >
        {/* échelle d'altitude */}
        <line x1={CX + RE} y1={36} x2={CX + (R_TERRE / 1e3 + H_MAX) * PX_KM} y2={36} stroke={PZ.axe} strokeWidth={1.4} />
        {echelle.map((a) => {
          const x = CX + (R_TERRE / 1e3 + a) * PX_KM;
          return (
            <g key={a}>
              <line x1={x} y1={30} x2={x} y2={42} stroke={PZ.axe} strokeWidth={1.4} />
              <text x={x} y={24} textAnchor="middle" fontSize={13} fill="#64748b">
                {a / 1000}
              </text>
            </g>
          );
        })}
        <text x={W - 8} y={58} textAnchor="end" fontSize={13} fontWeight={700} fill={PZ.axe}>
          altitude h (10³ km)
        </text>
        {/* Terre */}
        <circle cx={CX} cy={CY} r={RE} fill="#bfdbfe" stroke="#60a5fa" strokeWidth={2} />
        <path d={`M ${CX - 30} ${CY - 20} q 18 -12 30 4 q 10 14 -4 24 q -22 6 -26 -28 z`} fill="#86efac" opacity={0.8} />
        <circle cx={CX} cy={CY} r={3.2} fill={PZ.axe} />
        <Etiquette x={CX} y={CY + 18} couleur={PZ.axe} ancre="middle" taille={14}>
          O
        </Etiquette>
        {/* axe centre → point */}
        <line x1={CX} y1={CY} x2={Math.min(W - 10, xp)} y2={CY} stroke={PZ.axe} strokeWidth={1.2} strokeDasharray="4 4" />
        {/* champ de gravitation (orienté vers le centre) */}
        <FlechePx x1={xp} y1={CY - 24} x2={xp - long} y2={CY - 24} couleur={PZ.force} />
        <line x1={xp} y1={CY - 24} x2={xp} y2={CY} stroke={PZ.force} strokeWidth={1} strokeDasharray="3 3" />
        <Etiquette x={Math.min(xp, W - 150)} y={CY - 34} couleur={PZ.force} taille={15}>
          𝒢⃗ : {n2(G)} N/kg
        </Etiquette>
        {/* point d'observation, déplaçable */}
        <g
          style={{ cursor: "ew-resize" }}
          tabIndex={0}
          role="slider"
          aria-label="Altitude du point d'observation"
          aria-valuemin={0}
          aria-valuemax={H_MAX}
          aria-valuenow={h}
          onPointerDown={(ev) => {
            ev.currentTarget.ownerSVGElement?.setPointerCapture(ev.pointerId);
            setGlisse(true);
          }}
          onKeyDown={(ev) => {
            if (ev.key === "ArrowRight") setH((v) => Math.min(H_MAX, v + 100));
            if (ev.key === "ArrowLeft") setH((v) => Math.max(0, v - 100));
          }}
        >
          <circle cx={xp} cy={CY} r={22} fill="transparent" />
          <circle cx={xp} cy={CY} r={8} fill={PZ.trajectoire} stroke="#fff" strokeWidth={2.4} />
        </g>
        <Etiquette x={xp} y={CY + 26} couleur={PZ.trajectoire} ancre="middle" taille={15}>
          P
        </Etiquette>
        {/* cotes : R_T, h, r */}
        <g stroke={PZ.geometrie} strokeWidth={2}>
          <line x1={CX} y1={H - 62} x2={CX + RE} y2={H - 62} />
          <line x1={CX + RE} y1={H - 62} x2={xp} y2={H - 62} strokeDasharray={h === 0 ? "0" : undefined} />
          <line x1={CX} y1={H - 30} x2={xp} y2={H - 30} />
          {[CX, CX + RE, xp].map((x, i) => (
            <line key={i} x1={x} y1={H - 70} x2={x} y2={H - 54} />
          ))}
          <line x1={CX} y1={H - 38} x2={CX} y2={H - 22} />
          <line x1={xp} y1={H - 38} x2={xp} y2={H - 22} />
        </g>
        <Etiquette x={CX + RE / 2} y={H - 70} couleur={PZ.geometrie} ancre="middle" taille={14}>
          R_T
        </Etiquette>
        {xp - (CX + RE) > 70 && (
          <Etiquette x={(CX + RE + xp) / 2} y={H - 70} couleur={PZ.geometrie} ancre="middle" taille={14}>
            h = {n2(h, 0)} km
          </Etiquette>
        )}
        <Etiquette x={Math.min((CX + xp) / 2 + 30, W - 90)} y={H - 38} couleur={PZ.geometrie} ancre="middle" taille={14}>
          r = {n2(rKm, 0)} km
        </Etiquette>
      </svg>
      </div>
      <p className="text-xs text-fh-ardoise/70">
        Fais glisser le point P (ou utilise les flèches du clavier). Terre et altitudes à l&apos;échelle ; la longueur de la flèche est proportionnelle à 𝒢 (longueur minimale conservée pour qu&apos;elle reste visible).
      </p>
    </Panneau>
  );

  const parametres = (
    <Repliable titre="Paramètres">
      <Curseur etiquette="Altitude h" valeur={h} min={0} max={H_MAX} pas={10} decimales={0} unite="km" onChange={(v) => setH(Math.round(v))} />
      <div role="group" aria-label="Altitudes prédéfinies" className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Choix key={p} actif={h === p} onClick={() => setH(p)}>
            {n2(p, 0)} km
          </Choix>
        ))}
      </div>
      <Bouton onClick={() => { setH(800); setPrediction(""); setSolution(false); }}>Réinitialiser</Bouton>
    </Repliable>
  );

  const resultats = (
    <Panneau titre="Indicateurs" ton="resultat">
      <div className="grid grid-cols-2 gap-2">
        <Valeur etiquette="Altitude h">{n2(h, 0)} km</Valeur>
        <Valeur etiquette="Distance au centre r">{n2(rKm, 0)} km</Valeur>
        <Valeur etiquette="Champ 𝒢(h)">{n2(G)} N/kg</Valeur>
        <Valeur etiquette="𝒢(h) / 𝒢₀">{n2(rapport * 100, 2)} %</Valeur>
        <Valeur etiquette="Diminution">{n2((1 - rapport) * 100, 2)} %</Valeur>
        <Valeur etiquette="𝒢₀ au sol">{n2(G0)} N/kg</Valeur>
      </div>
      <Tex bloc expr={`\\mathcal{G}(h) = \\dfrac{G\\,M_T}{(R_T+h)^2} = \\dfrac{6{,}67\\times10^{-11}\\times5{,}98\\times10^{24}}{(${n2(rKm * 1e3 / 1e6, 3)}\\times10^{6})^2} = ${texSci(G, 4)}\\ \\text{N·kg}^{-1}`} />
    </Panneau>
  );

  const graphique = (
    <Panneau titre="Graphique de la norme du champ en fonction de l'altitude">
      <GraphiqueXY
        titre="Champ de gravitation terrestre"
        xLabel="h (10³ km)"
        yLabel="𝒢 (N/kg)"
        series={[
          { pts: courbe, couleur: PZ.force, libelle: "𝒢(h)" },
          { pts: [[0, G0 / 2], [H_MAX / 1000, G0 / 2]], couleur: PZ.axe, libelle: "𝒢₀ / 2", pointille: true },
        ]}
        marqueurs={[
          { x: h / 1000, y: G, couleur: PZ.trajectoire, libelle: `${n2(G)} N/kg` },
          ...(solution ? [{ x: hMoitie / 1000, y: G0 / 2, couleur: PZ.geometrie, libelle: `${n2(hMoitie, 0)} km` }] : []),
        ]}
        xmin={0}
        xmax={H_MAX / 1000}
        ymin={0}
        onX={(x) => setH(Math.round(x * 100) * 10)}
      />
      <p className="text-xs text-fh-ardoise/70">Le point suit l&apos;altitude choisie. Clique sur la courbe pour déplacer P. Le champ diminue avec l&apos;altitude mais ne s&apos;annule jamais.</p>
    </Panneau>
  );

  const activites = (
    <>
      <Panneau titre="Défi : à quelle altitude le champ vaut-il la moitié de sa valeur au sol ?" ton="explication">
        <label className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-fh-ardoise/80">
          Ma prédiction (en km)
          <input
            inputMode="decimal"
            value={prediction}
            onChange={(e) => setPrediction(e.target.value)}
            placeholder="ex. 3000"
            className="min-h-11 w-full max-w-xs rounded-lg border border-[#c9d8f5] bg-white px-3 text-base text-[#102A66]"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <Bouton variante="plein" onClick={() => { if (predValide) setH(Math.round(pred)); setSolution(true); }} disabled={!predValide}>
            Placer P et comparer
          </Bouton>
          <Bouton onClick={() => { setSolution(true); setH(Math.round(hMoitie)); }}>Voir la solution</Bouton>
        </div>
        {predValide && solution && (
          <p className="rounded-lg bg-white px-3 py-2 text-sm text-fh-ardoise">
            À {n2(pred, 0)} km, 𝒢 = {n2(champGravitation(pred * 1e3, modele))} N/kg, soit {n2(ratioPred * 100, 1)} % de 𝒢₀. Valeur exacte du demi-champ : <strong>h ≈ {n2(hMoitie, 0)} km</strong> (écart : {n2(Math.abs(pred - hMoitie), 0)} km).
          </p>
        )}
        {solution && (
          <Tex bloc expr={`\\dfrac{\\mathcal{G}(h)}{\\mathcal{G}_0}=\\left(\\dfrac{R_T}{R_T+h}\\right)^2=\\dfrac12 \\;\\Rightarrow\\; h = R_T\\left(\\sqrt2-1\\right) \\approx ${n2(hMoitie, 0)}\\ \\text{km}`} />
        )}
      </Panneau>
      <Activites
        liste={[
          {
            consigne: <>Compare le champ au sol (h = 0) et à 800 km. De quel pourcentage a-t-il diminué ?</>,
            action: { libelle: "Appliquer : h = 800 km", onClick: () => setH(800) },
            reponse: <>9,74 N/kg → 7,69 N/kg : le champ vaut 79 % de sa valeur au sol (diminution d&apos;environ 21 %).</>,
          },
          {
            consigne: <>Place le satellite à 35 800 km. Le champ est-il nul ? Pourquoi un satellite en orbite n&apos;est-il pas « sans pesanteur » ?</>,
            action: { libelle: "Appliquer : h = 35 800 km", onClick: () => setH(35800) },
            reponse: <>Non : 𝒢 ≈ 0,22 N/kg. Le champ ne s&apos;annule jamais ; c&apos;est lui qui fournit l&apos;accélération centripète du satellite, qui « tombe » en permanence autour de la Terre.</>,
          },
        ]}
      />
    </>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Comprendre pourquoi le champ de gravitation terrestre diminue avec l&apos;altitude : 𝒢(h) = G M_T / (R_T + h)². Prédis d&apos;abord, vérifie ensuite.</Objectif>
      <MiseEnPage
        simulation={simulation}
        parametres={parametres}
        resultats={resultats}
        graphiques={graphique}
        bas={
          <>
            {activites}
            <Mesures colonnes={["h (km)", "r (km)", "𝒢 (N/kg)", "𝒢/𝒢₀ (%)"]} releve={() => [h, rKm, G, rapport * 100]} nomFichier="champ-gravitation.csv" />
          </>
        }
      />
    </div>
  );
}
