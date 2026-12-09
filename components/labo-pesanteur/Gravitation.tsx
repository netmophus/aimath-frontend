"use client";

import { useState, type PointerEvent } from "react";

import { MODELE_TD, forceGravitation, sci, texSci, type ModeleTerre } from "@/lib/pesanteur";
import { Activites, Bouton, Case, Curseur, Etiquette, FlechePx, GraphiqueXY, MiseEnPage, Mesures, Objectif, PZ, Panneau, Repliable, Tex, Valeur, n2, useLargeur, type SerieXY } from "./ui";

interface Etat {
  m1: number;
  m2: number;
  r: number;
}
const DEPART_TD: Etat = { m1: 2, m2: 3, r: 1 };
const DEPART_TC: Etat = { m1: 100, m2: 200, r: 2 };
const H = 270;
const Y0 = 135;
const LONG_FLECHE = 66;

const rayonDisque = (m: number) => 8 + 10 * Math.cbrt(m / 100);
const puissance = (x: number) => (x > 0 ? Math.floor(Math.log10(x)) : 0);
const sup = (n: number) => String(n).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]);

/** Expérience 1 : gravitation universelle (loi de Newton, actions réciproques). */
export default function Gravitation({ modele = MODELE_TD }: { modele?: ModeleTerre }) {
  const tc = modele.id === "tc";
  const DEPART = tc ? DEPART_TC : DEPART_TD;
  const [MMIN, MMAX, PASM] = tc ? [10, 1000, 10] : [1, 100, 1];
  const [RMIN, RMAX] = tc ? [1, 20] : [0.5, 10];
  const [e, setE] = useState<Etat>(DEPART);
  const [ref, setRef] = useState<Etat>(DEPART);
  const [comparer, setComparer] = useState(true);
  const [glisse, setGlisse] = useState(false);
  const [refScene, largeur] = useLargeur();
  const W = largeur > 0 ? Math.min(700, Math.max(300, largeur)) : 560;
  const X1 = W < 420 ? 52 : 90;
  const PX_M = (W - X1 - (W < 420 ? 36 : 60)) / RMAX; // pixels par mètre (RMAX m occupent toute la largeur)

  const F = forceGravitation(e.m1, e.m2, e.r, modele);
  const Fref = forceGravitation(ref.m1, ref.m2, ref.r, modele);
  const a1 = e.m1 > 0 ? F / e.m1 : 0; // accélération du corps 1 due à la force mutuelle
  const a2 = e.m2 > 0 ? F / e.m2 : 0;
  const rapport = Fref > 0 ? F / Fref : NaN;
  const x2 = X1 + e.r * PX_M;
  const maj = (m: Partial<Etat>) => setE((s) => ({ ...s, ...m }));

  const depuis = (ev: PointerEvent<SVGSVGElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return;
    const px = ((ev.clientX - rect.left) * W) / rect.width;
    maj({ r: Math.min(RMAX, Math.max(RMIN, Math.round(((px - X1) / PX_M) * 100) / 100)) });
  };

  const exp = puissance(forceGravitation(Math.max(e.m1, ref.m1), Math.max(e.m2, ref.m2), RMIN, modele));
  const echelle = 10 ** exp;
  const courbe = (m1: number, m2: number): Array<[number, number]> => Array.from({ length: 96 }, (_, i) => {
    const r = RMIN + ((RMAX - RMIN) * i) / 95;
    return [r, forceGravitation(m1, m2, r, modele) / echelle];
  });
  const series: SerieXY[] = [{ pts: courbe(e.m1, e.m2), couleur: PZ.force, libelle: "F(r) actuelle" }];
  if (comparer) series.push({ pts: courbe(ref.m1, ref.m2), couleur: PZ.axe, libelle: "référence", pointille: true });

  const q = (a: number, b: number) => (b > 0 ? a / b : NaN);
  const simulation = (
    <Panneau titre="Deux corps en interaction gravitationnelle">
      <div ref={refScene} className="min-w-0">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Deux corps de masses ${n2(e.m1, 0)} kg et ${n2(e.m2, 0)} kg distants de ${n2(e.r)} m ; chacun exerce sur l'autre une force de ${sci(F)} N`}
        className="block h-auto w-full touch-pan-y select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white"
        onPointerMove={(ev) => glisse && depuis(ev)}
        onPointerUp={() => setGlisse(false)}
        onPointerCancel={() => setGlisse(false)}
      >
        {/* axe horizontal des positions */}
        <line x1={X1} y1={Y0} x2={W - 16} y2={Y0} stroke={PZ.axe} strokeWidth={1.2} strokeDasharray="3 4" />
        {/* forces : mêmes longueurs graphiques, mêmes directions, sens opposés ; deux « couloirs » pour ne pas se chevaucher */}
        <line x1={X1} y1={Y0} x2={X1} y2={Y0 - 52} stroke={PZ.force} strokeWidth={1} strokeDasharray="3 3" />
        <FlechePx x1={X1} y1={Y0 - 52} x2={X1 + LONG_FLECHE} y2={Y0 - 52} couleur={PZ.force} />
        <Etiquette x={X1} y={Y0 - 62} couleur={PZ.force} taille={15}>
          {"F₂→₁ = "}
          {sci(F)} N
        </Etiquette>
        <line x1={x2} y1={Y0} x2={x2} y2={Y0 + 52} stroke={PZ.force} strokeWidth={1} strokeDasharray="3 3" />
        <FlechePx x1={x2} y1={Y0 + 52} x2={x2 - LONG_FLECHE} y2={Y0 + 52} couleur={PZ.force} />
        <Etiquette x={Math.max(10, x2 - LONG_FLECHE)} y={Y0 + 76} couleur={PZ.force} taille={15}>
          {"F₁→₂ = "}
          {sci(F)} N
        </Etiquette>
        {/* distance entre les centres */}
        <g stroke={PZ.geometrie} strokeWidth={2}>
          <line x1={X1} y1={H - 30} x2={x2} y2={H - 30} />
          <line x1={X1} y1={H - 38} x2={X1} y2={H - 22} />
          <line x1={x2} y1={H - 38} x2={x2} y2={H - 22} />
        </g>
        <Etiquette x={(X1 + x2) / 2} y={H - 38} couleur={PZ.geometrie} ancre="middle" taille={15}>
          r = {n2(e.r)} m
        </Etiquette>
        {/* corps */}
        <circle cx={X1} cy={Y0} r={rayonDisque(e.m1)} fill={PZ.trajectoire} fillOpacity={0.85} stroke="#fff" strokeWidth={2.2} />
        <Etiquette x={X1} y={Y0 + rayonDisque(e.m1) + 16} couleur={PZ.profond} ancre="middle" taille={14}>
          m₁ = {n2(e.m1, 0)} kg
        </Etiquette>
        <g style={{ cursor: "ew-resize" }} onPointerDown={(ev) => { ev.currentTarget.ownerSVGElement?.setPointerCapture(ev.pointerId); setGlisse(true); }} tabIndex={0} role="slider" aria-label="Position du corps 2 : distance r" aria-valuemin={0.5} aria-valuemax={10} aria-valuenow={e.r} onKeyDown={(ev) => { if (ev.key === "ArrowRight") maj({ r: Math.min(10, Math.round((e.r + 0.1) * 100) / 100) }); if (ev.key === "ArrowLeft") maj({ r: Math.max(0.5, Math.round((e.r - 0.1) * 100) / 100) }); }}>
          <circle cx={x2} cy={Y0} r={Math.max(24, rayonDisque(e.m2) + 6)} fill="transparent" />
          <circle cx={x2} cy={Y0} r={rayonDisque(e.m2)} fill="#7c3aed" fillOpacity={0.85} stroke="#fff" strokeWidth={2.2} />
        </g>
        <Etiquette x={Math.min(x2, W - 60)} y={Y0 - rayonDisque(e.m2) - 8} couleur={PZ.profond} ancre="middle" taille={14}>
          m₂ = {n2(e.m2, 0)} kg
        </Etiquette>
      </svg>
      </div>
      <p className="text-xs text-fh-ardoise/70">
        Fais glisser le corps 2 (ou utilise les flèches du clavier). Les deux flèches ont toujours la même longueur : leur longueur est adaptée à la visualisation et n&apos;est pas proportionnelle à la valeur de F, lue dans les indicateurs. Les corps sont assimilés à des points matériels (tailles schématiques).
      </p>
    </Panneau>
  );

  const parametres = (
    <Repliable titre="Paramètres">
      <Curseur etiquette="Masse m₁" valeur={e.m1} min={MMIN} max={MMAX} pas={PASM} decimales={0} unite="kg" onChange={(v) => maj({ m1: v })} />
      <Curseur etiquette="Masse m₂" valeur={e.m2} min={MMIN} max={MMAX} pas={PASM} decimales={0} unite="kg" onChange={(v) => maj({ m2: v })} />
      <Curseur etiquette="Distance r entre les centres" valeur={e.r} min={RMIN} max={RMAX} pas={tc ? 0.1 : 0.05} decimales={tc ? 1 : 2} unite="m" onChange={(v) => maj({ r: v })} />
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => setRef(e)}>Fixer comme référence</Bouton>
        <Bouton onClick={() => { setE(DEPART); setRef(DEPART); }}>Réinitialiser</Bouton>
      </div>
      <Case etiquette="Comparer avec la référence sur le graphique" coche={comparer} onChange={setComparer} />
      <p className="text-xs text-fh-ardoise/70">
        Référence : m₁ = {n2(ref.m1, 0)} kg, m₂ = {n2(ref.m2, 0)} kg, r = {n2(ref.r)} m, F = {sci(Fref)} N.
      </p>
    </Repliable>
  );

  const resultats = (
    <Panneau titre="Résultats" ton="resultat">
      <div className="grid grid-cols-2 gap-2">
        <Valeur etiquette="Force F">{sci(F)} N</Valeur>
        <Valeur etiquette="Distance r">{n2(e.r)} m</Valeur>
        <Valeur etiquette="Masses m₁ ; m₂">
          {n2(e.m1, 0)} kg ; {n2(e.m2, 0)} kg
        </Valeur>
        <Valeur etiquette="Rapport F / F de référence">{n2(rapport, 3)}</Valeur>
        {tc && <Valeur etiquette="Accélération du corps 1 : a₁ = F / m₁">{sci(a1)} m/s²</Valeur>}
        {tc && <Valeur etiquette="Accélération du corps 2 : a₂ = F / m₂">{sci(a2)} m/s²</Valeur>}
        {tc && <Valeur etiquette="Rapport a₁ / a₂ (= m₂ / m₁)">{n2(a2 > 0 ? a1 / a2 : NaN, 3)}</Valeur>}
      </div>
      {tc && <p className="text-xs text-fh-ardoise/70">Les deux forces ont la même intensité, mais les accélérations dues à cette force mutuelle diffèrent si les masses diffèrent. Les positions des corps sont imposées pour cette étude paramétrique de l&apos;interaction.</p>}
      <Tex bloc expr={`F = G\\,\\dfrac{m_1\\,m_2}{r^2} = \\dfrac{${texSci(modele.G, 4)}\\times ${n2(e.m1, 0)}\\times ${n2(e.m2, 0)}}{${n2(e.r)}^2} = ${texSci(F)}\\ \\text{N}`} />
      <p className="text-sm text-fh-ardoise">
        Par rapport à la référence : m₁ × {n2(q(e.m1, ref.m1), 2)}, m₂ × {n2(q(e.m2, ref.m2), 2)}, r × {n2(q(e.r, ref.r), 2)} ⇒ F × {n2(q(q(e.m1, ref.m1) * q(e.m2, ref.m2), q(e.r, ref.r) ** 2), 3)}.
      </p>
    </Panneau>
  );

  const graphique = (
    <Panneau titre="Graphique F en fonction de r">
      <GraphiqueXY
        titre="Force gravitationnelle"
        xLabel="r (m)"
        yLabel={`F (×10${sup(exp)} N)`}
        series={series}
        marqueurs={[{ x: e.r, y: F / echelle, couleur: PZ.force, libelle: "" }]}
        xmin={0}
        xmax={RMAX}
        onX={(x) => maj({ r: Math.min(RMAX, Math.max(RMIN, Math.round(x * 20) / 20)) })}
      />
      <p className="text-xs text-fh-ardoise/70">F est proportionnelle à 1/r² : quand r double, F est divisée par 4. Clique sur la courbe pour changer r.</p>
    </Panneau>
  );

  const activitesTC = (
    <Activites
      liste={[
        {
          consigne: <>Prédis la valeur de F si on <strong>double m₁</strong> (m₁ = 100 kg → 200 kg, m₂ = 200 kg, r = 2 m), puis vérifie.</>,
          action: { libelle: "Appliquer : m₁ = 200 kg", onClick: () => setE({ m1: 200, m2: 200, r: 2 }) },
          reponse: <>F est proportionnelle à m₁ : elle est <strong>doublée</strong> (6,674×10⁻⁷ N, contre 3,337×10⁻⁷ N au départ).</>,
        },
        {
          consigne: <>Conserve les masses et fais passer la distance de <strong>2 m à 4 m</strong>. La force est-elle divisée par 2 ou par 4 ?</>,
          action: { libelle: "Appliquer : r = 4 m", onClick: () => setE({ m1: 100, m2: 200, r: 4 }) },
          reponse: <>Elle est divisée par 2² = <strong>4</strong> : 8,3425×10⁻⁸ N (loi en inverse du carré de la distance).</>,
        },
        {
          consigne: <>Choisis des masses très différentes (m₁ = 10 kg, m₂ = 1000 kg, r = 2 m). Le corps le plus massif exerce-t-il une force plus intense ?</>,
          action: { libelle: "Appliquer : m₁ = 10 kg, m₂ = 1000 kg", onClick: () => setE({ m1: 10, m2: 1000, r: 2 }) },
          reponse: <>Non : d&apos;après le principe des interactions, F⃗₁→₂ = −F⃗₂→₁ ; les deux forces ont la même intensité et des sens opposés.</>,
        },
        {
          consigne: <>Avec m₁ = 100 kg et m₂ = 200 kg, compare les accélérations a₁ et a₂ dues à la force mutuelle.</>,
          action: { libelle: "Appliquer : 100 kg, 200 kg, 2 m", onClick: () => setE({ m1: 100, m2: 200, r: 2 }) },
          reponse: <>a₁ = F / m₁ = 3,337×10⁻⁹ m/s² et a₂ = F / m₂ = 1,6685×10⁻⁹ m/s² : <strong>a₁ = 2 a₂</strong>, car m₂ = 2 m₁.</>,
        },
      ]}
    />
  );

  const activites = tc ? activitesTC : (
    <Activites
      liste={[
        {
          consigne: <>Prédis la valeur de F si on <strong>double m₁</strong> (m₁ = 2 kg → 4 kg, m₂ = 3 kg, r = 1 m), puis vérifie.</>,
          action: { libelle: "Appliquer : m₁ = 4 kg", onClick: () => setE({ m1: 4, m2: 3, r: 1 }) },
          reponse: <>F est proportionnelle à m₁ : elle est <strong>doublée</strong> (8,004×10⁻¹⁰ N).</>,
        },
        {
          consigne: <>Double <strong>simultanément</strong> les deux masses (4 kg et 6 kg, r = 1 m). Par quel facteur F est-elle multipliée ?</>,
          action: { libelle: "Appliquer : m₁ = 4 kg, m₂ = 6 kg", onClick: () => setE({ m1: 4, m2: 6, r: 1 }) },
          reponse: <>F est multipliée par 2 × 2 = <strong>4</strong> (1,6008×10⁻⁹ N).</>,
        },
        {
          consigne: <>Double la <strong>distance</strong> (r = 1 m → 2 m, masses de départ). Que devient F ?</>,
          action: { libelle: "Appliquer : r = 2 m", onClick: () => setE({ m1: 2, m2: 3, r: 2 }) },
          reponse: <>F est divisée par 2² = <strong>4</strong> : 1,0005×10⁻¹⁰ N.</>,
        },
        {
          consigne: <>Choisis des masses très différentes (m₁ = 100 kg, m₂ = 1 kg). Les deux forces ont-elles la même intensité ? Compare les deux flèches.</>,
          action: { libelle: "Appliquer : m₁ = 100 kg, m₂ = 1 kg", onClick: () => setE({ m1: 100, m2: 1, r: 1 }) },
          reponse: <>Oui : d&apos;après le principe des actions réciproques, F⃗₁→₂ = −F⃗₂→₁ ; les deux forces ont la même intensité, la même direction et des sens opposés, quelles que soient les masses.</>,
        },
      ]}
    />
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Comprendre l&apos;interaction gravitationnelle entre deux corps et vérifier la loi de Newton F = G m₁ m₂ / r². Avant de manipuler, formule une hypothèse.</Objectif>
      <MiseEnPage
        simulation={simulation}
        parametres={parametres}
        resultats={resultats}
        graphiques={graphique}
        bas={
          <>
            {activites}
            <Mesures colonnes={["m₁ (kg)", "m₂ (kg)", "r (m)", "F (N)", "F / F réf."]} releve={() => [e.m1, e.m2, e.r, sci(F), Number.isFinite(rapport) ? rapport : 0]} nomFichier="gravitation.csv" />
          </>
        }
      />
    </div>
  );
}
