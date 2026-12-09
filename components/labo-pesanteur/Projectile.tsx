"use client";

import { useState } from "react";

import { MODELE_TD, type ModeleTerre, angleDePorteeMaximale, bilanProjectile, composantesInitiales, etatProjectile, pointsTrajectoire, poids, type ParamsProjectile } from "@/lib/pesanteur";
import { Activites, Bouton, Case, Choix, Commandes, Curseur, Etiquette, FlechePx, Graphique, GraphiqueXY, MiseEnPage, Mesures, Objectif, PZ, Panneau, Repliable, Tex, Valeur, n2, ticksNets, useHorloge, useLargeur } from "./ui";

type Mode = "horizontal" | "oblique" | "comparaison";
type Grandeur = "x" | "y" | "vx" | "vy" | "v" | "traj";

const ANGLES = [15, 30, 45, 60, 75] as const;
const COULEUR_ANGLE: Record<number, string> = { 15: "#0EA5E9", 30: "#2563EB", 45: "#0F766E", 60: "#4338CA", 75: "#0369A1" };
const MG = 50; // marge gauche (axe y)
const MB = 46; // marge basse

interface Etat {
  mode: Mode;
  v0: number;
  alpha: number;
  h0: number;
  g: number;
  m: number;
  m2: number;
  deuxMasses: boolean;
  nbPos: number;
  angles: number[];
}

const DEPART: Etat = { mode: "oblique", v0: 20, alpha: 30, h0: 0, g: 10, m: 1, m2: 5, deuxMasses: false, nbPos: 8, angles: [15, 30, 45, 60] };

const PRESETS = {
  cas1: { mode: "oblique", v0: 20, alpha: 30, h0: 0, g: 10 },
  cas2: { mode: "oblique", v0: 20, alpha: 30, h0: 0, g: 9.8 },
  cas3: { mode: "horizontal", v0: 15, alpha: 0, h0: 20, g: 10 },
} as const;

const LIB_GRANDEUR: Record<Grandeur, string> = { x: "x(t)", y: "y(t)", vx: "vₓ(t)", vy: "vᵧ(t)", v: "v(t)", traj: "y(x)" };

interface Trajet {
  p: ParamsProjectile;
  couleur: string;
  nom: string;
}

/** Expérience 6 : mouvement parabolique d'un projectile (lancer horizontal, oblique, comparaison). */
export default function Projectile({ modele = MODELE_TD }: { modele?: ModeleTerre }) {
  const [s, setS] = useState<Etat>(DEPART);
  const [chrono, setChrono] = useState(true);
  const [vecteurs, setVecteurs] = useState(true);
  const [grandeur, setGrandeur] = useState<Grandeur>("traj");
  const maj = (m: Partial<Etat>) => setS((x) => ({ ...x, ...m }));
  const [refScene, largeur] = useLargeur();
  const W = largeur > 0 ? Math.min(700, Math.max(300, largeur)) : 560;

  const trajets: Trajet[] =
    s.mode === "comparaison"
      ? s.angles.map((a) => ({ p: { v0: s.v0, alpha: a, h0: s.h0, g: s.g }, couleur: COULEUR_ANGLE[a], nom: `${a}°` }))
      : [{ p: { v0: s.v0, alpha: s.mode === "horizontal" ? 0 : s.alpha, h0: s.h0, g: s.g }, couleur: PZ.trajectoire, nom: "" }];
  const bilans = trajets.map((x) => bilanProjectile(x.p));
  const principal = trajets[0];
  const b = bilans[0];
  const duree = Math.max(1e-6, ...bilans.map((x) => x.duree));
  const horloge = useHorloge(duree);
  const t = horloge.t;
  const e = etatProjectile(principal.p, t);
  const reinit = () => {
    setS(DEPART);
    setChrono(true);
    setVecteurs(true);
    setGrandeur("traj");
    horloge.arreter();
    horloge.setVitesse(1);
  };
  const appliquer = (m: Partial<Etat>) => {
    maj(m);
    horloge.arreter();
  };

  // --- Cadre orthonormé commun à toutes les trajectoires affichées ---
  const xExt = Math.max(1, ...bilans.map((x) => x.portee), ...bilans.map((x) => x.xSommet)) * 1.06;
  const yExt = Math.max(1, ...bilans.map((x) => x.yMax)) * 1.18;
  const echelle = Math.min((W - MG - 24) / xExt, 300 / yExt);
  const H = Math.round(Math.max(240, yExt * echelle + MB + 40));
  const X = (x: number) => MG + x * echelle;
  const Y = (y: number) => H - MB - y * echelle;
  const tickX = ticksNets(0, xExt, 7);
  const tickY = ticksNets(0, yExt, 4);
  const impossible = bilans.every((x) => x.duree <= 1e-9);

  const comp = composantesInitiales(principal.p);
  const kv = 62 / Math.max(s.v0, b.vImpact, 1e-9);
  const pos = e;
  const lv0 = 70;
  const a0 = principal.p.alpha;
  const rad = (a0 * Math.PI) / 180;
  const nbPts = Math.max(0, Math.round(s.nbPos));
  const instants = Array.from({ length: nbPts + 1 }, (_, k) => (b.duree * k) / Math.max(1, nbPts));

  const simulation = (
    <Panneau titre={s.mode === "comparaison" ? "Comparaison des trajectoires" : s.mode === "horizontal" ? "Lancer horizontal" : "Lancer oblique"}>
      <div ref={refScene} className="min-w-0">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Trajectoire parabolique : vitesse initiale ${n2(s.v0)} m/s, angle ${n2(principal.p.alpha)} degrés, hauteur initiale ${n2(s.h0)} m ; flèche ${n2(b.fleche)} m, portée ${n2(b.portee)} m`}
        className="mx-auto block h-auto w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white"
      >
        {/* repère orthonormé */}
        {tickX.map((x) => (
          <g key={`x${x}`}>
            <line x1={X(x)} y1={Y(0)} x2={X(x)} y2={Y(0) + 6} stroke={PZ.axe} strokeWidth={1.3} />
            <text x={X(x)} y={Y(0) + 20} textAnchor="middle" fontSize={12} fill="#64748b">
              {n2(x, x % 1 === 0 ? 0 : 1)}
            </text>
          </g>
        ))}
        {tickY.map((y) => (
          <g key={`y${y}`}>
            <line x1={MG - 6} y1={Y(y)} x2={MG} y2={Y(y)} stroke={PZ.axe} strokeWidth={1.3} />
            <line x1={MG} y1={Y(y)} x2={W - 14} y2={Y(y)} stroke="#e8edf5" />
            <text x={MG - 9} y={Y(y) + 4} textAnchor="end" fontSize={12} fill="#64748b">
              {n2(y, y % 1 === 0 ? 0 : 1)}
            </text>
          </g>
        ))}
        <rect x={MG} y={Y(0)} width={W - MG - 14} height={5} fill="#cbd5e1" />
        <line x1={MG} y1={Y(0)} x2={W - 14} y2={Y(0)} stroke="#334155" strokeWidth={1.6} />
        <line x1={MG} y1={Y(0)} x2={MG} y2={14} stroke="#334155" strokeWidth={1.6} />
        <text x={W - 16} y={Y(0) + 36} textAnchor="end" fontSize={13} fontWeight={700} fill="#334155">
          x (m)
        </text>
        <text x={MG + 8} y={20} fontSize={13} fontWeight={700} fill="#334155">
          y (m)
        </text>
        <text x={MG - 8} y={Y(0) + 34} textAnchor="end" fontSize={12} fill="#334155">
          O
        </text>

        {/* trajectoires */}
        {trajets.map((tr, i) => {
          const pts = pointsTrajectoire(tr.p, 90);
          const ba = bilans[i];
          const eT = etatProjectile(tr.p, t);
          const parcours = pts.filter((q) => q.t <= t + 1e-9);
          return (
            <g key={i}>
              <polyline points={pts.map((q) => `${X(q.x).toFixed(1)},${Y(q.y).toFixed(1)}`).join(" ")} fill="none" stroke={tr.couleur} strokeWidth={1.6} strokeDasharray="5 5" opacity={0.55} />
              {parcours.length > 1 && <polyline points={parcours.map((q) => `${X(q.x).toFixed(1)},${Y(q.y).toFixed(1)}`).join(" ")} fill="none" stroke={tr.couleur} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
              {s.mode === "comparaison" && ba.duree > 0 && (
                <Etiquette x={X(ba.xSommet) + 4} y={Y(ba.yMax) - 7} couleur={tr.couleur} ancre="middle" taille={13}>
                  {tr.nom}
                </Etiquette>
              )}
              <circle cx={X(eT.x)} cy={Y(eT.y)} r={s.mode === "comparaison" ? 6 : 8} fill={tr.couleur} stroke="#fff" strokeWidth={2.2} />
            </g>
          );
        })}

        {/* positions à intervalles de temps égaux (un seul projectile) */}
        {chrono && s.mode !== "comparaison" && !impossible &&
          instants.filter((tk) => tk <= t + 1e-9).map((tk, k) => {
            const q = etatProjectile(principal.p, tk);
            return <circle key={k} cx={X(q.x)} cy={Y(q.y)} r={4.2} fill="#fff" stroke={PZ.trajectoire} strokeWidth={1.8} />;
          })}

        {/* deux masses : second disque au même endroit */}
        {s.deuxMasses && s.mode !== "comparaison" && <circle cx={X(pos.x)} cy={Y(pos.y)} r={13} fill="none" stroke="#0891B2" strokeWidth={2.4} strokeDasharray="3 3" />}

        {/* éléments caractéristiques (un seul projectile) */}
        {s.mode !== "comparaison" && !impossible && (
          <g>
            {b.trajectoireDefinie && b.fleche > 1e-6 && (
              <g>
                <line x1={X(b.xSommet)} y1={Y(b.yMax)} x2={X(b.xSommet)} y2={Y(0)} stroke={PZ.geometrie} strokeWidth={1.1} strokeDasharray="3 4" />
                <circle cx={X(b.xSommet)} cy={Y(b.yMax)} r={4.5} fill={PZ.geometrie} stroke="#fff" strokeWidth={1.6} />
                <Etiquette x={X(b.xSommet) + 8} y={Y(b.yMax) - 8} couleur={PZ.geometrie} taille={13}>
                  sommet S
                </Etiquette>
              </g>
            )}
            {b.fleche > 1e-6 && (
              <g stroke={PZ.geometrie} strokeWidth={2}>
                <line x1={X(0) - 22} y1={Y(s.h0)} x2={X(0) - 22} y2={Y(b.yMax)} />
                <line x1={X(0) - 28} y1={Y(s.h0)} x2={X(0) - 16} y2={Y(s.h0)} />
                <line x1={X(0) - 28} y1={Y(b.yMax)} x2={X(0) - 16} y2={Y(b.yMax)} />
              </g>
            )}
            {b.fleche > 1e-6 && (
              <Etiquette x={X(0) - 26} y={(Y(s.h0) + Y(b.yMax)) / 2} couleur={PZ.geometrie} ancre="end" taille={12}>
                H
              </Etiquette>
            )}
            {b.portee > 1e-6 && (
              <g>
                <g stroke={PZ.geometrie} strokeWidth={2}>
                  <line x1={X(0)} y1={Y(0) + 30} x2={X(b.portee)} y2={Y(0) + 30} />
                  <line x1={X(0)} y1={Y(0) + 24} x2={X(0)} y2={Y(0) + 36} />
                  <line x1={X(b.portee)} y1={Y(0) + 24} x2={X(b.portee)} y2={Y(0) + 36} />
                </g>
                <Etiquette x={X(b.portee / 2)} y={Y(0) + 28} couleur={PZ.geometrie} ancre="middle" taille={13}>
                  D = {n2(b.portee)} m
                </Etiquette>
                <circle cx={X(b.portee)} cy={Y(0)} r={5} fill={PZ.force} stroke="#fff" strokeWidth={1.6} />
              </g>
            )}
            {b.fleche > 1e-6 && <Etiquette x={X(Math.min(b.xSommet, xExt * 0.92))} y={Y(b.yMax) + 20} couleur={PZ.geometrie} taille={12}>y_max = {n2(b.yMax)} m</Etiquette>}
            {/* vecteur vitesse initiale, composantes et angle */}
            {vecteurs && (
              <g>
                {comp.vx0 > 1e-9 && comp.vy0 > 1e-9 && (
                  <g>
                    <FlechePx x1={X(0)} y1={Y(s.h0)} x2={X(0) + comp.vx0 * (lv0 / s.v0)} y2={Y(s.h0)} couleur={PZ.vitesse} epaisseur={2} pointille />
                    <FlechePx x1={X(0)} y1={Y(s.h0)} x2={X(0)} y2={Y(s.h0) - comp.vy0 * (lv0 / s.v0)} couleur={PZ.vitesse} epaisseur={2} pointille />
                  </g>
                )}
                <FlechePx x1={X(0)} y1={Y(s.h0)} x2={X(0) + Math.cos(rad) * lv0} y2={Y(s.h0) - Math.sin(rad) * lv0} couleur={PZ.vitesse} />
                <Etiquette x={X(0) + Math.cos(rad) * lv0 + 6} y={Y(s.h0) - Math.sin(rad) * lv0 - 6} couleur={PZ.vitesse} taille={13}>
                  v⃗₀
                </Etiquette>
                {a0 > 1 && a0 < 89.5 && (
                  <g>
                    <path d={`M ${X(0) + 34} ${Y(s.h0)} A 34 34 0 0 0 ${X(0) + 34 * Math.cos(rad)} ${Y(s.h0) - 34 * Math.sin(rad)}`} fill="none" stroke={PZ.geometrie} strokeWidth={2.2} />
                    <Etiquette x={X(0) + 40} y={Y(s.h0) - 6} couleur={PZ.geometrie} taille={12}>
                      α = {n2(a0, 0)}°
                    </Etiquette>
                  </g>
                )}
              </g>
            )}
            {/* vitesse et accélération instantanées */}
            {vecteurs && !e.auSol && (
              <g>
                <FlechePx x1={X(pos.x)} y1={Y(pos.y)} x2={X(pos.x) + pos.vx * kv} y2={Y(pos.y) - pos.vy * kv} couleur={PZ.vitesse} />
                <FlechePx x1={X(pos.x) - 12} y1={Y(pos.y)} x2={X(pos.x) - 12} y2={Y(pos.y) + 8 + (s.g / 25) * 30} couleur={PZ.acceleration} epaisseur={2.6} />
                <Etiquette x={X(pos.x) - 17} y={Y(pos.y) + 18} couleur={PZ.acceleration} ancre="end" taille={12}>
                  a⃗
                </Etiquette>
              </g>
            )}
          </g>
        )}
        <text x={W - 16} y={22} textAnchor="end" fontSize={14} fontWeight={700} fill={PZ.profond}>
          t = {n2(t)} s
        </text>
        {impossible && (
          <text x={W / 2} y={H / 2} textAnchor="middle" fontSize={15} fontWeight={700} fill={PZ.force}>
            Le projectile reste au sol : choisis y₀ &gt; 0 ou un angle &gt; 0°.
          </text>
        )}
      </svg>
      </div>
      <p className="text-xs text-fh-ardoise/70">
        Repère orthonormé : <strong>même échelle sur les deux axes</strong> (1 m = {n2(echelle, 1)} px). Vecteurs : <span style={{ color: PZ.vitesse }}>vitesse (vert, longueur proportionnelle)</span>, <span style={{ color: PZ.acceleration }}>accélération (violet, schématique)</span> ; angle et distances en orange.
      </p>
    </Panneau>
  );

  const commandes = <Commandes h={horloge} duree={duree} pas={Math.max(duree / 40, 0.01)} onReinitialiser={reinit} />;

  const parametres = (
    <Repliable titre="Paramètres">
      <div role="group" aria-label="Mode" className="flex flex-wrap gap-2">
        <Choix actif={s.mode === "horizontal"} onClick={() => appliquer({ mode: "horizontal", alpha: 0, h0: Math.max(s.h0, 20), v0: 15, g: 10 })}>
          Lancer horizontal
        </Choix>
        <Choix actif={s.mode === "oblique"} onClick={() => appliquer({ mode: "oblique", alpha: s.alpha === 0 ? 30 : s.alpha, h0: s.mode === "horizontal" ? 0 : s.h0, v0: s.mode === "horizontal" ? 20 : s.v0 })}>
          Lancer oblique
        </Choix>
        <Choix actif={s.mode === "comparaison"} onClick={() => appliquer({ mode: "comparaison", h0: s.mode === "horizontal" ? 0 : s.h0, v0: s.mode === "horizontal" ? 20 : s.v0 })}>
          Comparaison
        </Choix>
      </div>
      <div role="group" aria-label="Situations prédéfinies" className="flex flex-wrap gap-2">
        <Choix actif={false} onClick={() => appliquer(PRESETS.cas1)}>
          20 m/s, 30°, g = 10
        </Choix>
        <Choix actif={false} onClick={() => appliquer(PRESETS.cas2)}>
          Sujet type (g = 9,8)
        </Choix>
        <Choix actif={false} onClick={() => appliquer(PRESETS.cas3)}>
          Horizontal 15 m/s, 20 m
        </Choix>
      </div>
      <Curseur etiquette="Vitesse initiale v₀" valeur={s.v0} min={5} max={50} pas={0.5} decimales={1} unite="m/s" onChange={(v) => appliquer({ v0: v })} />
      {s.mode === "oblique" && <Curseur etiquette="Angle de lancement α" valeur={s.alpha} min={0} max={90} pas={1} decimales={0} unite="°" onChange={(v) => appliquer({ alpha: v })} />}
      <Curseur etiquette={s.mode === "horizontal" ? "Hauteur de lancement y₀" : "Hauteur initiale y₀"} valeur={s.h0} min={0} max={50} pas={0.5} decimales={1} unite="m" onChange={(v) => appliquer({ h0: v })} />
      <Curseur etiquette="Intensité de la pesanteur g" valeur={s.g} min={1} max={25} pas={0.01} decimales={2} unite="m/s²" onChange={(v) => appliquer({ g: v })} />
      <div role="group" aria-label="Valeurs de g prédéfinies" className="flex flex-wrap gap-2">
        {modele.pesanteurs.map((p) => (
          <Choix key={p.id} actif={Math.abs(s.g - p.g) < 1e-9} onClick={() => appliquer({ g: p.g })}>
            {p.libelle} {n2(p.g, 2)}
          </Choix>
        ))}
        <Choix actif={s.g === 10} onClick={() => appliquer({ g: 10 })}>
          Cours 10
        </Choix>
      </div>
      {s.mode === "comparaison" && (
        <div className="flex flex-col gap-1">
          <p className="m-0 text-xs font-semibold text-fh-ardoise/80">Angles comparés (4 au maximum)</p>
          <div role="group" aria-label="Angles comparés" className="flex flex-wrap gap-2">
            {ANGLES.map((a) => (
              <Choix key={a} actif={s.angles.includes(a)} onClick={() => appliquer({ angles: s.angles.includes(a) ? (s.angles.length > 1 ? s.angles.filter((x) => x !== a) : s.angles) : [...s.angles, a].sort((x, y) => x - y).slice(-4) })}>
                {a}°
              </Choix>
            ))}
          </div>
        </div>
      )}
      <Curseur etiquette="Nombre de positions affichées" valeur={s.nbPos} min={0} max={30} pas={1} decimales={0} onChange={(v) => maj({ nbPos: v })} />
      {s.mode !== "comparaison" && (
        <>
          <Case etiquette="Comparer deux projectiles de masses différentes" coche={s.deuxMasses} onChange={(v) => maj({ deuxMasses: v })} />
          <Curseur etiquette="Masse du projectile 1" valeur={s.m} min={0.1} max={20} pas={0.1} decimales={1} unite="kg" onChange={(v) => maj({ m: v })} />
          {s.deuxMasses && <Curseur etiquette="Masse du projectile 2" valeur={s.m2} min={0.1} max={20} pas={0.1} decimales={1} unite="kg" onChange={(v) => maj({ m2: v })} />}
        </>
      )}
      <div className="flex flex-wrap gap-x-4">
        <Case etiquette="Positions successives" coche={chrono} onChange={setChrono} />
        <Case etiquette="Afficher les vecteurs" coche={vecteurs} onChange={setVecteurs} />
      </div>
      <Bouton onClick={reinit}>Réinitialiser les paramètres</Bouton>
    </Repliable>
  );

  const resultats =
    s.mode === "comparaison" ? (
      <Panneau titre="Tableau de comparaison" ton="resultat">
        <div className="max-w-full overflow-x-auto rounded-lg border border-emerald-100 bg-white">
          <table className="w-full min-w-max border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-emerald-50 text-left text-[#102A66]">
                {["α", "v₀", "Durée", "Flèche H", "y_max", "Portée D", "v impact"].map((c) => (
                  <th key={c} className="px-2 py-1.5 font-semibold !bg-sky-50 !text-[#102A66] !border-[#dbe7ff]">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {trajets.map((tr, i) => (
                <tr key={tr.nom} className="border-t border-[#e8edf5]">
                  <td className="px-2 py-1 font-bold !bg-white !border-[#e8edf5]" style={{ color: tr.couleur }}>
                    {tr.nom}
                  </td>
                  <td className="px-2 py-1 !bg-white !border-[#e8edf5]">{n2(s.v0, 1)} m/s</td>
                  <td className="px-2 py-1 !bg-white !border-[#e8edf5]">{n2(bilans[i].duree, 3)} s</td>
                  <td className="px-2 py-1 !bg-white !border-[#e8edf5]">{n2(bilans[i].fleche, 3)} m</td>
                  <td className="px-2 py-1 !bg-white !border-[#e8edf5]">{n2(bilans[i].yMax, 3)} m</td>
                  <td className="px-2 py-1 !bg-white !border-[#e8edf5]">{n2(bilans[i].portee, 3)} m</td>
                  <td className="px-2 py-1 !bg-white !border-[#e8edf5]">{n2(bilans[i].vImpact, 2)} m/s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-fh-ardoise/80">
          {s.h0 === 0 ? "Niveaux de départ et d'arrivée identiques : la portée est maximale à 45° et deux angles complémentaires (30° et 60°, 15° et 75°) donnent la même portée." : `Hauteur initiale y₀ = ${n2(s.h0, 1)} m : le niveau d'arrivée est plus bas que le niveau de départ, la portée maximale est obtenue pour un angle inférieur à 45° (ici ≈ ${n2(angleDePorteeMaximale(s.v0, s.g, s.h0), 1)}°).`}
        </p>
      </Panneau>
    ) : (
      <Panneau titre="Indicateurs" ton="resultat">
        <div className="grid grid-cols-2 gap-2">
          <Valeur etiquette="Temps t">{n2(t)} s</Valeur>
          <Valeur etiquette="Position (x ; y)">
            ({n2(e.x)} ; {n2(e.y)}) m
          </Valeur>
          <Valeur etiquette="Vitesse (vₓ ; vᵧ)">
            ({n2(e.vx)} ; {n2(e.vy)}) m/s
          </Valeur>
          <Valeur etiquette="Norme v(t)">{n2(e.v)} m/s</Valeur>
          <Valeur etiquette="Instant du sommet t_S">{n2(b.tSommet, 3)} s</Valeur>
          <Valeur etiquette="Flèche H">{n2(b.fleche, 3)} m</Valeur>
          <Valeur etiquette="Hauteur max. y_max">{n2(b.yMax, 3)} m</Valeur>
          <Valeur etiquette="Durée du vol t_P">{n2(b.duree, 3)} s</Valeur>
          <Valeur etiquette="Portée D">{n2(b.portee, 3)} m</Valeur>
          <Valeur etiquette="Vitesse d'impact">
            {n2(b.vImpact, 2)} m/s ({n2(b.betaImpact, 1)}°)
          </Valeur>
          <Valeur etiquette="Vitesse au sommet">{n2(b.vSommet, 3)} m/s</Valeur>
          <Valeur etiquette="Poids">
            {s.deuxMasses ? `${n2(poids(s.m, s.g), 1)} N ; ${n2(poids(s.m2, s.g), 1)} N` : `${n2(poids(s.m, s.g), 1)} N`}
          </Valeur>
        </div>
        {s.deuxMasses && <p className="rounded-lg bg-white px-3 py-2 text-xs text-fh-ardoise">Deux projectiles de masses {n2(s.m, 1)} kg et {n2(s.m2, 1)} kg, mêmes conditions initiales : les trajectoires, les durées, la flèche et la portée sont identiques (disque bleu et cercle en pointillés confondus). Seuls les poids diffèrent.</p>}
        <Tex bloc expr={`t_S=\\dfrac{v_0\\sin\\alpha}{g}\\qquad H=\\dfrac{v_0^2\\sin^2\\alpha}{2g}`} />
        <Tex bloc expr={`t_P=\\dfrac{v_0\\sin\\alpha+\\sqrt{v_0^2\\sin^2\\alpha+2gy_0}}{g}`} />
        <Tex bloc expr={`D=v_0\\cos\\alpha\\,t_P`} />
        {b.trajectoireDefinie ? (
          <Tex bloc expr={`y=y_0+x\\tan\\alpha-\\dfrac{g\\,x^2}{2v_0^2\\cos^2\\alpha}`} />
        ) : (
          <p className="text-sm text-fh-ardoise">À 90°, v₀ cos α = 0 : le mouvement est rectiligne vertical (x = 0), l&apos;équation y(x) n&apos;est pas définie.</p>
        )}
      </Panneau>
    );

  // --- Graphiques ---
  const nomsGraphes = Object.keys(LIB_GRANDEUR) as Grandeur[];
  const valeur = (tr: Trajet, k: Exclude<Grandeur, "traj">, u: number) => {
    const q = etatProjectile(tr.p, u);
    return k === "x" ? q.x : k === "y" ? q.y : k === "vx" ? q.vx : k === "vy" ? q.vy : q.v;
  };
  const couleurGrandeur = (k: Grandeur) => (k === "x" || k === "y" || k === "traj" ? PZ.trajectoire : PZ.vitesse);
  const uniteGrandeur = { x: "x (m)", y: "y (m)", vx: "vₓ (m/s)", vy: "vᵧ (m/s)", v: "v (m/s)", traj: "y (m)" } as const;
  const graphe =
    grandeur === "traj" ? (
      b.trajectoireDefinie || s.mode === "comparaison" ? (
        <GraphiqueXY
          titre="Trajectoire y(x)"
          xLabel="x (m)"
          yLabel="y (m)"
          series={trajets.filter((_, i) => bilans[i].trajectoireDefinie).map((tr) => ({ pts: pointsTrajectoire(tr.p, 80).map((q): [number, number] => [q.x, q.y]), couleur: tr.couleur, libelle: tr.nom || "y(x)" }))}
          marqueurs={trajets.filter((_, i) => bilans[i].trajectoireDefinie).map((tr) => {
            const q = etatProjectile(tr.p, t);
            return { x: q.x, y: q.y, couleur: tr.couleur };
          })}
          xmin={0}
          ymin={0}
        />
      ) : (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">À α = 90° la trajectoire est la droite verticale x = 0 : y(x) n&apos;est pas définie. Choisis y(t) ou vᵧ(t).</p>
      )
    ) : (
      <Graphique
        titre={LIB_GRANDEUR[grandeur]}
        unite={uniteGrandeur[grandeur]}
        series={trajets.map((tr) => ({ f: (u: number) => valeur(tr, grandeur, u), couleur: s.mode === "comparaison" ? tr.couleur : couleurGrandeur(grandeur), libelle: tr.nom || LIB_GRANDEUR[grandeur] }))}
        duree={duree}
        t={t}
        onT={(u) => { horloge.pause(); horloge.setT(u); }}
        reperes={s.mode !== "comparaison" && b.tSommet > 0 && b.tSommet < b.duree ? [{ t: b.tSommet, libelle: "sommet" }] : []}
        adaptatif
      />
    );
  const graphiques = (
    <Panneau titre="Graphique synchronisé avec l'animation">
      <div role="group" aria-label="Grandeur tracée" className="flex flex-wrap gap-2">
        {nomsGraphes.map((k) => (
          <Choix key={k} actif={grandeur === k} onClick={() => setGrandeur(k)}>
            {LIB_GRANDEUR[k]}
          </Choix>
        ))}
      </div>
      {graphe}
    </Panneau>
  );

  const activites = (
    <Activites
      liste={[
        {
          consigne: <>Compare les trajectoires obtenues avec des angles <strong>complémentaires</strong> (30° et 60°, 15° et 75°) pour la même vitesse initiale.</>,
          action: { libelle: "Appliquer : comparaison 15°, 30°, 60°, 75°", onClick: () => appliquer({ mode: "comparaison", angles: [15, 30, 60, 75], v0: 20, h0: 0, g: 10 }) },
          reponse: <>Deux angles complémentaires donnent la <strong>même portée</strong> (≈ 34,64 m pour 30° et 60°), mais pas la même flèche ni la même durée : le tir à 60° monte plus haut et dure plus longtemps.</>,
        },
        {
          consigne: <>Vérifie la portée maximale : compare 15°, 30°, 45° et 60° quand le projectile retombe à sa hauteur de lancement (y₀ = 0).</>,
          action: { libelle: "Appliquer : 15°, 30°, 45°, 60°", onClick: () => appliquer({ mode: "comparaison", angles: [15, 30, 45, 60], v0: 20, h0: 0, g: 10 }) },
          reponse: <>La portée est maximale pour 45° (D = v₀²/g = 40 m). Cette propriété suppose que les niveaux de départ et d&apos;arrivée sont identiques.</>,
        },
        {
          consigne: <>Double la vitesse initiale (10 → 20 m/s) en gardant 30°. Que deviennent la flèche et la portée ?</>,
          action: { libelle: "Appliquer : 10 m/s puis 20 m/s", onClick: () => appliquer({ mode: "oblique", v0: 10, alpha: 30, h0: 0, g: 10 }) },
          reponse: <>H et D sont proportionnelles à v₀² : elles sont multipliées par 4 (H : 1,25 m → 5 m ; D : 8,66 m → 34,64 m).</>,
        },
        {
          consigne: <>Compare le lancer à 30° sur la Terre (g = 9,8) et sur la Lune (g = 1,62). Que deviennent la durée et la portée ?</>,
          action: { libelle: "Appliquer : Lune", onClick: () => appliquer({ mode: "oblique", v0: 20, alpha: 30, h0: 0, g: 1.62 }) },
          reponse: <>H, D et la durée sont proportionnelles à 1/g : sur la Lune ils sont environ 6 fois plus grands.</>,
        },
        {
          consigne: <>Compare une chute verticale et un lancer horizontal depuis la même hauteur (y₀ = 20 m, v₀ = 15 m/s). Lequel touche le sol le premier ?</>,
          action: { libelle: "Appliquer : lancer horizontal depuis 20 m", onClick: () => appliquer(PRESETS.cas3) },
          reponse: <>Aucun : les deux durées valent √(2y₀/g) = 2 s. Le mouvement vertical ne dépend pas de la vitesse horizontale ; le lancer horizontal parcourt en plus D = 30 m, avec une vitesse d&apos;impact de 25 m/s.</>,
        },
        {
          consigne: <>Prends un lancer oblique (45°). Observe la vitesse au sommet : est-elle nulle ? Compare avec un lancer à 90°.</>,
          action: { libelle: "Appliquer : 45°", onClick: () => appliquer({ mode: "oblique", alpha: 45, v0: 20, h0: 0, g: 10 }) },
          reponse: <>Non : au sommet, v⃗ = v₀ cos α i⃗ est horizontale (≈ 14,1 m/s). Elle ne s&apos;annule qu&apos;à 90°, où le mouvement est vertical.</>,
        },
        {
          consigne: <>Lance depuis une hauteur y₀ = 30 m avec 20 m/s : la portée est-elle encore maximale à 45° ?</>,
          action: { libelle: "Appliquer : y₀ = 30 m, comparaison", onClick: () => appliquer({ mode: "comparaison", angles: [15, 30, 45, 60], v0: 20, h0: 30, g: 10 }) },
          reponse: <>Non : quand le niveau d&apos;arrivée est plus bas que le niveau de départ, l&apos;angle de portée maximale est inférieur à 45° (≈ 31° ici). La règle des 45° n&apos;est pas générale.</>,
        },
      ]}
    />
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Comprendre la composition des mouvements horizontal (uniforme) et vertical (uniformément varié), étudier la trajectoire, la flèche et la portée.</Objectif>
      <MiseEnPage
        simulation={simulation}
        commandes={commandes}
        parametres={parametres}
        resultats={resultats}
        graphiques={graphiques}
        bas={
          <>
            {activites}
            <Mesures
              colonnes={["Mode", "v₀ (m/s)", "α (°)", "y₀ (m)", "g (m/s²)", "t_P (s)", "H (m)", "y_max (m)", "D (m)", "v impact (m/s)"]}
              releve={() => trajets.map((tr, i) => [s.mode === "comparaison" ? "comparaison" : s.mode, tr.p.v0, tr.p.alpha, tr.p.h0, tr.p.g, bilans[i].duree, bilans[i].fleche, bilans[i].yMax, bilans[i].portee, bilans[i].vImpact])[0]}
              nomFichier="projectile.csv"
              aide="Mémorise la situation affichée (en mode comparaison : le premier angle sélectionné)."
            />
          </>
        }
      />
    </div>
  );
}
