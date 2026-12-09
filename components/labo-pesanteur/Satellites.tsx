"use client";

import { useState } from "react";

import { MODELE_TD, constanteKepler, orbiteCirculaire, orbiteGeostationnaire, positionOrbitale, sci, type ModeleTerre } from "@/lib/pesanteur";
import { Activites, Bouton, Case, Choix, Commandes, Curseur, Etiquette, FlechePx, GraphiqueXY, MiseEnPage, Mesures, Objectif, PZ, Panneau, Repliable, Tex, Valeur, n2, useHorloge } from "./ui";

const TAILLE = 420;
const C = TAILLE / 2;
const R_MAX_PX = 178;
const DUREE_ANIM = 12; // secondes d'animation pour une révolution du satellite A (vitesse ×1)
const THETA0 = Math.PI / 2;
const COULEUR_B = "#0891B2";
const H_MIN = 200;
const H_MAX = 50000;

const dureeLisible = (s: number) => (s >= 7200 ? `${n2(s / 3600, 2)} h` : `${n2(s / 60, 1)} min`);

/** Expérience 3 : satellites en orbite circulaire, troisième loi de Kepler, orbite géostationnaire. */
export default function Satellites({ modele = MODELE_TD }: { modele?: ModeleTerre }) {
  const { GM: GM_TERRE, G: G_UNIV, M: M_TERRE, R: R_TERRE, Tsid: T_SIDERALE } = modele;
  const [h, setH] = useState(600); // km
  const [hB, setHB] = useState(3200);
  const [m, setM] = useState(1000);
  const [vecteurs, setVecteurs] = useState(true);
  const [geo, setGeo] = useState(false);
  const [comparer, setComparer] = useState(false);

  const geoOrb = orbiteGeostationnaire(modele);
  const A = orbiteCirculaire(geo ? geoOrb.h : h * 1e3, modele);
  const B = orbiteCirculaire(hB * 1e3, modele);
  const hAff = A.h / 1e3;

  const horloge = useHorloge(DUREE_ANIM);
  const t = horloge.t;
  const tPhys = (t / DUREE_ANIM) * A.T; // temps physique écoulé (s)
  const facteur = A.T / DUREE_ANIM; // secondes physiques par seconde d'animation

  const omegaTerre = (2 * Math.PI) / T_SIDERALE;
  const phiTerre = omegaTerre * tPhys + THETA0; // angle du point de référence sur l'équateur
  const pA = positionOrbitale(A, tPhys, THETA0);
  const pB = positionOrbitale(B, tPhys, THETA0);

  const rMax = Math.max(A.r, comparer ? B.r : 0);
  const k = R_MAX_PX / rMax; // px par mètre
  const reTerre = Math.max(9, R_TERRE * k);
  const ecran = (r: number, th: number) => ({ x: C + r * Math.cos(th), y: C - r * Math.sin(th) });
  const sA = ecran(A.r * k, pA.theta);
  const sB = ecran(B.r * k, pB.theta);
  const tour = (th: number, L: number) => ({ dx: -Math.sin(th) * L, dy: -Math.cos(th) * L }); // tangente (sens trigonométrique, écran)
  const tg = tour(pA.theta, 46);
  const ct = { dx: -Math.cos(pA.theta) * 46, dy: Math.sin(pA.theta) * 46 }; // vers le centre
  const ac = { dx: -Math.cos(pA.theta) * 30, dy: Math.sin(pA.theta) * 30 };
  const decal = { dx: tg.dx * 0.2, dy: tg.dy * 0.2 };
  const refT = ecran(R_TERRE * k, phiTerre);

  const FA = (G_UNIV * M_TERRE * m) / (A.r * A.r);
  const reinit = () => {
    setH(600);
    setHB(3200);
    setM(1000);
    setGeo(false);
    setComparer(false);
    setVecteurs(true);
    horloge.arreter();
    horloge.setVitesse(1);
  };

  const rangee: number[] = Array.from({ length: 80 }, (_, i) => 6.6e6 + ((5.64e7 - 6.6e6) * i) / 79);
  const marq = (f: (o: ReturnType<typeof orbiteCirculaire>) => { x: number; y: number }) => [
    { ...f(A), couleur: PZ.trajectoire, libelle: "A" },
    ...(comparer ? [{ ...f(B), couleur: COULEUR_B, libelle: "B" }] : []),
  ];
  const versH = (xKm: number) => Math.min(H_MAX, Math.max(H_MIN, Math.round(xKm * 1000 - R_TERRE / 1e3)));

  const simulation = (
    <Panneau titre="Satellite en orbite circulaire (vue depuis le pôle Nord)">
      <svg
        viewBox={`0 0 ${TAILLE} ${TAILLE}`}
        role="img"
        aria-label={`Satellite à ${n2(hAff, 0)} km d'altitude, rayon orbital ${n2(A.r / 1e3, 0)} km, vitesse ${n2(A.v / 1e3, 2)} km/s, période ${dureeLisible(A.T)}`}
        className="mx-auto block h-auto w-full max-w-[520px] select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#0f1d45] to-[#16286b]"
      >
        {/* trajectoires */}
        <circle cx={C} cy={C} r={A.r * k} fill="none" stroke="#93c5fd" strokeWidth={1.6} strokeDasharray="6 5" />
        {comparer && <circle cx={C} cy={C} r={B.r * k} fill="none" stroke="#67e8f9" strokeWidth={1.4} strokeDasharray="2 5" />}
        {/* Terre */}
        <circle cx={C} cy={C} r={reTerre} fill="#3b82f6" stroke="#bfdbfe" strokeWidth={1.5} />
        <g transform={`rotate(${(-phiTerre * 180) / Math.PI + 90} ${C} ${C})`}>
          <ellipse cx={C - reTerre * 0.3} cy={C - reTerre * 0.45} rx={reTerre * 0.22} ry={reTerre * 0.13} fill="#4ade80" opacity={0.85} />
          <ellipse cx={C + reTerre * 0.35} cy={C - reTerre * 0.2} rx={reTerre * 0.15} ry={reTerre * 0.24} fill="#4ade80" opacity={0.85} />
          <ellipse cx={C - reTerre * 0.1} cy={C + reTerre * 0.35} rx={reTerre * 0.25} ry={reTerre * 0.1} fill="#4ade80" opacity={0.85} />
        </g>
        {reTerre >= 14 && (
          <>
            <circle cx={refT.x} cy={refT.y} r={4.6} fill={PZ.geometrie} stroke="#fff" strokeWidth={1.6} />
            <Etiquette x={C + (refT.x - C) * 0.8} y={C + (refT.y - C) * 0.8 + 4} couleur="#fed7aa" ancre="middle" taille={14}>
              P
            </Etiquette>
          </>
        )}
        {geo && <line x1={refT.x} y1={refT.y} x2={sA.x} y2={sA.y} stroke="#fdba74" strokeWidth={1.4} strokeDasharray="3 4" />}
        <text x={C} y={C + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="#fff">
          Terre
        </text>
        {/* rayon et altitude */}
        <line x1={C} y1={C} x2={sA.x} y2={sA.y} stroke="#fdba74" strokeWidth={1.4} strokeDasharray="2 4" opacity={0.9} />
        {/* satellite B */}
        {comparer && (
          <g>
            <rect x={sB.x - 6} y={sB.y - 6} width={12} height={12} rx={2} fill={COULEUR_B} stroke="#fff" strokeWidth={1.8} transform={`rotate(45 ${sB.x} ${sB.y})`} />
            <Etiquette x={sB.x + 10} y={sB.y - 8} couleur="#67e8f9" taille={14}>
              B
            </Etiquette>
          </g>
        )}
        {/* satellite A et vecteurs */}
        {vecteurs && (
          <g>
            <FlechePx x1={sA.x} y1={sA.y} x2={sA.x + tg.dx} y2={sA.y + tg.dy} couleur="#4ade80" />
            <FlechePx x1={sA.x + decal.dx * 0} y1={sA.y} x2={sA.x + ct.dx} y2={sA.y + ct.dy} couleur="#f87171" />
            <FlechePx x1={sA.x - decal.dy * 0.5} y1={sA.y + decal.dx * 0.5} x2={sA.x - decal.dy * 0.5 + ac.dx} y2={sA.y + decal.dx * 0.5 + ac.dy} couleur="#c4b5fd" epaisseur={2.6} />
            <Etiquette x={sA.x + tg.dx * 1.12} y={sA.y + tg.dy * 1.12} couleur="#86efac" ancre="middle" taille={13}>
              v⃗
            </Etiquette>
            <Etiquette x={sA.x + ct.dx * 1.2} y={sA.y + ct.dy * 1.2} couleur="#fca5a5" ancre="middle" taille={13}>
              F⃗
            </Etiquette>
            <Etiquette x={sA.x - decal.dy * 0.5 + ac.dx * 1.3} y={sA.y + decal.dx * 0.5 + ac.dy * 1.3 + 12} couleur="#ddd6fe" ancre="middle" taille={13}>
              a⃗
            </Etiquette>
          </g>
        )}
        <g>
          <rect x={sA.x - 7} y={sA.y - 7} width={14} height={14} rx={2.5} fill={PZ.trajectoire} stroke="#fff" strokeWidth={2} transform={`rotate(45 ${sA.x} ${sA.y})`} />
          <Etiquette x={sA.x + (sA.x >= C ? 12 : -12)} y={sA.y + (sA.y >= C ? 20 : -12)} couleur="#bfdbfe" ancre={sA.x >= C ? "start" : "end"} taille={14}>
            {comparer ? "A" : "S"}
          </Etiquette>
        </g>
        <text x={10} y={20} fontSize={13} fontWeight={700} fill="#bfdbfe">
          r = {n2(A.r / 1e3, 0)} km
        </text>
        <text x={10} y={38} fontSize={13} fontWeight={700} fill="#fdba74">
          h = {n2(hAff, 0)} km
        </text>
      </svg>
      <p className="text-xs text-fh-ardoise/70">
        Vue dans le plan équatorial, depuis le pôle Nord ; Terre et orbite sont à l&apos;échelle ; P est un point de l&apos;équateur.<span style={{ color: PZ.vitesse }}>v⃗ (vert)</span> tangent à la trajectoire, <span style={{ color: PZ.force }}>F⃗ (rouge)</span> et <span style={{ color: PZ.acceleration }}>a⃗ (violet)</span> dirigés vers le centre ; longueurs des flèches schématiques (valeurs ci-dessous).
        {geo && " Mode géostationnaire : la Terre et le satellite tournent à la même vitesse angulaire et dans le même sens ; le satellite reste à la verticale du point de l'équateur."}
      </p>
      <p className="rounded-lg bg-sky-50 px-3 py-2 text-xs text-fh-ardoise">
        <strong>Deux vitesses à ne pas confondre.</strong> Vitesse physique du satellite : <strong>{n2(A.v / 1e3, 2)} km/s</strong>. Vitesse d&apos;animation : 1 s d&apos;écran = {dureeLisible(facteur)} de temps réel (ajustable avec « Vitesse »). Temps réel écoulé : {dureeLisible(tPhys)}.
      </p>
    </Panneau>
  );

  const commandes = <Commandes h={horloge} duree={DUREE_ANIM} pas={DUREE_ANIM / 60} onReinitialiser={reinit} libelleTemps="Temps d'animation" />;

  const parametres = (
    <Repliable titre="Paramètres">
      {geo ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Mode géostationnaire : l&apos;altitude est imposée par la période sidérale T = {n2(T_SIDERALE, 0)} s ; h ≈ {n2(geoOrb.h / 1e3, 0)} km.
        </p>
      ) : (
        <Curseur etiquette="Altitude orbitale h" valeur={h} min={H_MIN} max={H_MAX} pas={10} decimales={0} unite="km" onChange={(v) => setH(Math.round(v))} />
      )}
      <Curseur etiquette="Masse du satellite" valeur={m} min={100} max={5000} pas={50} decimales={0} unite="kg" onChange={setM} />
      <div className="flex flex-wrap gap-x-4">
        <Case etiquette="Afficher les vecteurs" coche={vecteurs} onChange={setVecteurs} />
        <Case etiquette="Comparer avec un second satellite" coche={comparer} onChange={setComparer} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Choix actif={geo} onClick={() => { setGeo((g) => !g); horloge.arreter(); }}>
          Géostationnaire
        </Choix>
        {[400, 600, 3200, 20200].map((p) => (
          <Choix key={p} actif={!geo && h === p} onClick={() => { setGeo(false); setH(p); }}>
            {n2(p, 0)} km
          </Choix>
        ))}
      </div>
      {comparer && <Curseur etiquette="Altitude du satellite B" valeur={hB} min={H_MIN} max={H_MAX} pas={10} decimales={0} unite="km" onChange={(v) => setHB(Math.round(v))} />}
      <Bouton onClick={reinit}>Réinitialiser les paramètres</Bouton>
    </Repliable>
  );

  const ligne = (etiq: string, a: string, b: string) => (
    <tr className="border-t border-[#e8edf5]">
      <th scope="row" className="px-2 py-1 text-left font-semibold text-[#102A66] !bg-sky-50 !text-[#102A66] !border-[#dbe7ff]">
        {etiq}
      </th>
      <td className="px-2 py-1 !bg-white !border-[#e8edf5]">{a}</td>
      {comparer && <td className="px-2 py-1 !bg-white !border-[#e8edf5]">{b}</td>}
    </tr>
  );

  const resultats = (
    <Panneau titre={comparer ? "Comparaison des deux satellites" : "Indicateurs"} ton="resultat">
      <div className="max-w-full overflow-x-auto">
        <table className="w-full border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="text-left text-[#102A66]">
              <th className="px-2 py-1 !bg-sky-50 !text-[#102A66] !border-[#dbe7ff]"> </th>
              <th className="px-2 py-1 !text-[#2563EB] !bg-sky-50 !text-[#102A66] !border-[#dbe7ff]">{comparer ? "A" : "Satellite"}</th>
              {comparer && <th className="px-2 py-1 !text-[#0891B2] !bg-sky-50 !text-[#102A66] !border-[#dbe7ff]">B</th>}
            </tr>
          </thead>
          <tbody>
            {ligne("Altitude h", `${n2(A.h / 1e3, 0)} km`, `${n2(B.h / 1e3, 0)} km`)}
            {ligne("Rayon r = R_T + h", `${n2(A.r / 1e3, 0)} km`, `${n2(B.r / 1e3, 0)} km`)}
            {ligne("Vitesse v", `${n2(A.v / 1e3, 2)} km/s`, `${n2(B.v / 1e3, 2)} km/s`)}
            {ligne("Période T", `${n2(A.T, 0)} s = ${dureeLisible(A.T)}`, `${n2(B.T, 0)} s = ${dureeLisible(B.T)}`)}
            {ligne("Accélération a", `${n2(A.a, 3)} m/s²`, `${n2(B.a, 3)} m/s²`)}
            {ligne("T² / r³", `${sci(A.kepler, 4)} s²/m³`, `${sci(B.kepler, 4)} s²/m³`)}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Valeur etiquette="Force gravitationnelle F (A)">{n2(FA, 0)} N</Valeur>
        <Valeur etiquette="4π² / (G M_T)">{sci(constanteKepler(modele), 4)} s²/m³</Valeur>
      </div>
      <Tex bloc expr={`v=\\sqrt{\\dfrac{G\\,M_T}{r}}=\\sqrt{\\dfrac{${n2(GM_TERRE / 1e14, 5)}\\times10^{14}}{${n2(A.r / 1e6, 3)}\\times10^{6}}}=${n2(A.v, 0)}\\ \\text{m·s}^{-1}`} />
      <Tex bloc expr={`T=2\\pi\\sqrt{\\dfrac{r^3}{G\\,M_T}}=${n2(A.T, 0)}\\ \\text{s}`} />
      <p className="text-xs text-fh-ardoise/80">La masse du satellite ne modifie ni v, ni T, ni a : elle n&apos;intervient que dans la force F = G M_T m / r².</p>
      {geo && <p className="text-sm text-fh-ardoise">Satellite géostationnaire : r ≈ {n2(geoOrb.r / 1e3, 0)} km, h ≈ {n2(geoOrb.h / 1e3, 0)} km, v ≈ {n2(geoOrb.v / 1e3, 2)} km/s, T = {n2(T_SIDERALE, 0)} s.</p>}
    </Panneau>
  );

  const graphiques = (
    <Panneau titre="Graphiques en fonction du rayon orbital">
      <div className="grid min-w-0 gap-3 md:grid-cols-2">
        <GraphiqueXY
          titre="Vitesse"
          xLabel="r (10³ km)"
          yLabel="v (km/s)"
          series={[{ pts: rangee.map((r): [number, number] => [r / 1e6, orbiteCirculaire(r - R_TERRE, modele).v / 1e3]), couleur: PZ.vitesse, libelle: "v(r)" }]}
          marqueurs={marq((o) => ({ x: o.r / 1e6, y: o.v / 1e3 }))}
          xmin={6}
          xmax={57}
          onX={(x) => !geo && setH(versH(x))}
        />
        <GraphiqueXY
          titre="Période"
          xLabel="r (10³ km)"
          yLabel="T (h)"
          series={[{ pts: rangee.map((r): [number, number] => [r / 1e6, orbiteCirculaire(r - R_TERRE, modele).T / 3600]), couleur: PZ.trajectoire, libelle: "T(r)" }]}
          marqueurs={marq((o) => ({ x: o.r / 1e6, y: o.T / 3600 }))}
          xmin={6}
          xmax={57}
          onX={(x) => !geo && setH(versH(x))}
        />
        <div className="md:col-span-2">
          <GraphiqueXY
            titre="Troisième loi de Kepler : T² en fonction de r³ (droite)"
            xLabel="r³ (10²² m³)"
            yLabel="T² (10⁸ s²)"
            series={[{ pts: rangee.map((r): [number, number] => [r ** 3 / 1e22, orbiteCirculaire(r - R_TERRE, modele).T ** 2 / 1e8]), couleur: PZ.geometrie, libelle: "T² = (4π²/GM) r³" }]}
            marqueurs={marq((o) => ({ x: o.r ** 3 / 1e22, y: o.T ** 2 / 1e8 }))}
            xmin={0}
            xmax={18}
          />
        </div>
      </div>
      <p className="text-xs text-fh-ardoise/70">Tous les points (A, B) sont sur la même droite : T²/r³ est la même constante pour tous les satellites de la Terre.</p>
    </Panneau>
  );

  const activites = (
    <Activites
      liste={[
        {
          consigne: <>Compare un satellite à 600 km (A) et un satellite à 35 800 km (B). Lequel va le plus vite ? Lequel a la plus grande période ?</>,
          action: { libelle: "Appliquer : A = 600 km, B = 35 800 km", onClick: () => { setGeo(false); setH(600); setHB(35800); setComparer(true); horloge.arreter(); } },
          reponse: <>A est le plus rapide (7,55 km/s contre 3,07 km/s) ; B a la plus grande période (≈ 24 h contre 97 min) : plus l&apos;orbite est grande, plus v diminue et plus T augmente.</>,
        },
        {
          consigne: <>Vérifie la troisième loi de Kepler : compare T²/r³ pour A et B dans le tableau.</>,
          reponse: <>Les deux rapports sont égaux à 4π²/(G M_T) ≈ 9,90×10⁻¹⁴ s²/m³ : ils ne dépendent que de la Terre.</>,
        },
        {
          consigne: <>Passe la masse de 100 kg à 5 000 kg. Que deviennent v, T et la force F ?</>,
          action: { libelle: "Appliquer : m = 5 000 kg", onClick: () => setM(5000) },
          reponse: <>v et T ne changent pas ; seule la force F est multipliée par 50 (la masse se simplifie dans F = m v²/r).</>,
        },
        {
          consigne: <>Active le mode géostationnaire et lance l&apos;animation. Pourquoi le satellite apparaît-il immobile au-dessus du point de l&apos;équateur ?</>,
          action: { libelle: "Appliquer : géostationnaire", onClick: () => { setGeo(true); setComparer(false); horloge.arreter(); } },
          reponse: <>Son orbite est dans le plan équatorial, parcourue dans le sens de rotation de la Terre, avec une période égale à la période de rotation sidérale (86 164 s) : même vitesse angulaire que le sol, donc même verticale.</>,
        },
      ]}
    />
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Étudier le mouvement circulaire uniforme d&apos;un satellite, comprendre la troisième loi de Kepler et l&apos;orbite géostationnaire. Formule une hypothèse avant de lancer l&apos;animation.</Objectif>
      <MiseEnPage
        simulation={simulation}
        commandes={commandes}
        parametres={parametres}
        resultats={resultats}
        graphiques={graphiques}
        bas={
          <>
            {activites}
            <Mesures colonnes={["Mode", "h (km)", "r (km)", "v (km/s)", "T (min)", "a (m/s²)", "T²/r³ (s²/m³)"]} releve={() => [geo ? "géostationnaire" : "orbite circulaire", A.h / 1e3, A.r / 1e3, A.v / 1e3, A.T / 60, A.a, sci(A.kepler, 4)]} nomFichier="satellites.csv" />
          </>
        }
      />
    </div>
  );
}
