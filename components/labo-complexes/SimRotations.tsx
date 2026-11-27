"use client";

import { useEffect, useState, type ReactNode } from "react";
import { IconPlayerPause, IconPlayerPlay, IconRefresh } from "@tabler/icons-react";

import {
  I,
  add,
  angleOriente,
  argument,
  cx,
  depuisPolaire,
  distance,
  div,
  enDegres,
  enRadians,
  expI,
  moivre,
  modC,
  mul,
  presqueEgal,
  puissanceEntiere,
  rotation,
  sub,
  versPolaire,
  type Cx,
} from "@/lib/complexes";
import { lireComplexe, reponseEgale, texAngle, texComplexe, texDegres, texNombre, texReel } from "@/lib/complexesTex";
import { VITESSES, presetPuissances, produitPolaire, quotientPolaire, vecteurAnime, type Vitesse } from "@/lib/rotationsPolaire";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import Moivre from "@/components/labo-moivre/Moivre";
import { Arc, Bouton, COULEURS, Conclusion, Curseur, DefiBloc, Fleche, Intro, Message, Pastille, PlanSvg, QuestionTexte, Tex, Valeur, Zone, type PointPlan } from "./ui";
import { devMul } from "./SimCalculs";

type Mode = "produit" | "quotient" | "puissances" | "centre";

const MODES: Array<{ id: Mode; libelle: string }> = [
  { id: "produit", libelle: "Produit z₁z₂" },
  { id: "quotient", libelle: "Quotient z₁/z₂" },
  { id: "puissances", libelle: "Puissances zⁿ" },
  { id: "centre", libelle: "Rotation de centre A" },
];

const par = (z: Cx) => `(${texComplexe(z)})`;
/** Angle entre parenthèses quand il est négatif (« (−π/4) »), pour une soustraction lisible. */
const par2 = (a: number) => (a < 0 ? `\\left(${texAngle(a)}\\right)` : texAngle(a));

/** Demi-largeur du repère : assez grande pour contenir tous les points, au moins `min`. */
function demiLargeur(points: Cx[], min: number): number {
  const m = Math.max(...points.map((p) => Math.max(Math.abs(p.re), Math.abs(p.im))), 0);
  return Math.max(min, Math.ceil(m + 0.6));
}

function verifier(t: string, attendu: Cx, indice?: ReactNode): { ok: boolean; message: ReactNode } {
  const l = lireComplexe(t);
  if (!l.ok) return { ok: false, message: l.erreur };
  if (reponseEgale(l.valeur.re, attendu.re) && reponseEgale(l.valeur.im, attendu.im)) return { ok: true, message: <>Exact : <Tex expr={texComplexe(attendu)} />.</> };
  return { ok: false, message: indice ?? <>Ce n&apos;est pas le bon point. Compare avec la simulation : quelle rotation, quel module ?</> };
}

const INSTANCES: Array<{ z1: Cx; w: Cx; wTex: string; wNom: string; centre: Cx; m: Cx; theta: number; base: Cx; n: number; q1: Cx; q2: Cx }> = [
  { z1: cx(2, 1), w: I, wTex: "i", wNom: "la multiplication par i (rotation de +90°)", centre: cx(1, 0), m: cx(3, 2), theta: Math.PI / 2, base: cx(1, 1), n: 8, q1: cx(4, 0), q2: cx(1, 1) },
  { z1: cx(-3, 2), w: cx(-1, 0), wTex: "-1", wNom: "la multiplication par −1 (demi-tour)", centre: cx(0, 2), m: cx(3, 2), theta: Math.PI, base: cx(1, -1), n: 4, q1: cx(-4, 4), q2: cx(1, -1) },
  { z1: cx(1, 2), w: cx(0, -1), wTex: "-i", wNom: "la multiplication par −i (rotation de −90°)", centre: cx(1, 1), m: cx(3, 1), theta: -Math.PI / 2, base: cx(Math.sqrt(3), 1), n: 6, q1: cx(0, 3), q2: cx(-3, 0) },
];

/** État de départ (et du bouton « Réinitialiser ») selon l'exemple demandé par la directive « exemple: » du bloc. */
interface Depart {
  mode: Mode;
  r: number;
  alphaDeg: number;
  rho: number;
  betaDeg: number;
  puissances?: { r: number; thetaDeg: number; n: number };
}

function departDepuis(exemple?: string): Depart {
  const base: Depart = { mode: "produit", r: 2, alphaDeg: 30, rho: 2, betaDeg: 45 }; // 2∠30° × 2∠45° = 4∠75°
  if (exemple === "quotient") return { ...base, mode: "quotient", r: 4, alphaDeg: 75 }; // 4∠75° ÷ 2∠45° = 2∠30°
  if (exemple === "rotation-de-centre") return { ...base, mode: "centre" };
  const p = presetPuissances(exemple);
  if (p) return { ...base, mode: "puissances", puissances: { r: p.r, thetaDeg: p.thetaDeg, n: p.n } };
  return base;
}

/** Forme polaire en TeX : « z_1 = 2\,e^{i\,\frac{\pi}{6}} ». */
const polTex = (nom: string, module: number, angle: number) => `${nom} = ${texNombre(module)}\\,e^{i\\,${texAngle(angle)}}`;

export default function SimRotations({ exemple }: { exemple?: string } = {}) {
  const dep = departDepuis(exemple);
  const [mode, setMode] = useState<Mode>(dep.mode);

  // Produit et quotient : z₁ = r e^{iα}, z₂ = ρ e^{iβ}
  const [r, setR] = useState(dep.r);
  const [alphaDeg, setAlphaDeg] = useState(dep.alphaDeg);
  const [rho, setRho] = useState(dep.rho);
  const [betaDeg, setBetaDeg] = useState(dep.betaDeg);
  // Rotation de centre A
  const [A, setA] = useState<Cx>(cx(1, 1));
  const [M, setM] = useState<Cx>(cx(3, 1));
  const [thetaDeg, setThetaDeg] = useState(90);

  // Animation : t ∈ [0, 1] (0 = z₁, 1 = résultat), liée aux valeurs courantes : dès qu'une valeur change, on revient au résultat.
  const [anim, setAnim] = useState<{ cle: string; t: number; lecture: boolean }>({ cle: "", t: 1, lecture: false });
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const reduit = useMouvementReduit();
  const cle = `${mode}|${r}|${alphaDeg}|${rho}|${betaDeg}`;
  const tEff = anim.cle === cle ? anim.t : 1;
  const lecture = anim.cle === cle && anim.lecture;
  const dureeMs = VITESSES.find((v) => v.id === vitesse)?.dureeMs ?? 2500;

  useEffect(() => {
    if (!lecture) return;
    let id = 0;
    let dernier: number | null = null;
    const pas = (maintenant: number) => {
      if (dernier === null) dernier = maintenant;
      const dt = maintenant - dernier;
      dernier = maintenant;
      setAnim((prev) => {
        if (prev.cle !== cle || !prev.lecture) return prev;
        const t = Math.min(1, prev.t + dt / dureeMs);
        return { cle, t, lecture: t < 1 };
      });
      id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id); // démontage, pause ou changement de valeur : plus aucune mise à jour
  }, [lecture, cle, dureeMs]);

  const alpha = enRadians(alphaDeg);
  const beta = enRadians(betaDeg);
  const z1 = r === 0 ? cx(0, 0) : depuisPolaire(r, alpha);
  const z2 = rho === 0 ? cx(0, 0) : depuisPolaire(rho, beta);
  const prod = produitPolaire(r, alpha, rho, beta);
  const quo = quotientPolaire(r, alpha, rho, beta);
  const divisionImpossible = mode === "quotient" && !quo.ok;
  const res = mode === "quotient" ? (quo.ok ? quo : null) : prod;
  const anime = res ? vecteurAnime(tEff, r, alpha, res.module, res.argBrut) : null;

  const theta = enRadians(thetaDeg);
  const Mi = rotation(A, theta, M);

  function reinit() {
    setR(dep.r);
    setAlphaDeg(dep.alphaDeg);
    setRho(dep.rho);
    setBetaDeg(dep.betaDeg);
    setA(cx(1, 1));
    setM(cx(3, 1));
    setThetaDeg(90);
    setAnim({ cle: "", t: 1, lecture: false });
  }
  function lire() {
    if (!res) return;
    if (reduit) {
      setAnim({ cle, t: 1, lecture: false }); // mouvement réduit demandé : on montre directement le résultat
      return;
    }
    setAnim({ cle, t: tEff >= 1 ? 0 : tEff, lecture: true });
  }
  function pauser() {
    setAnim({ cle, t: tEff, lecture: false });
  }

  // Cas particuliers du multiplicateur
  const estI = presqueEgal(rho, 1) && presqueEgal(betaDeg, 90);
  const estMoinsUn = presqueEgal(rho, 1) && presqueEgal(Math.abs(betaDeg), 180);
  const estHomothetie = presqueEgal(betaDeg, 0) && rho > 0;

  let points: PointPlan[] = [];
  let B = 6;
  if (mode === "produit" || mode === "quotient") {
    B = demiLargeur([z1, z2, res ? res.z : cx(0, 0)], 4);
    points = [
      { id: "z", z: z1, couleur: COULEURS.z, etiquette: "z₁", deplacable: true },
      { id: "w", z: z2, couleur: COULEURS.w, etiquette: "z₂", deplacable: true },
    ];
    if (res) points.push({ id: "zw", z: res.z, couleur: COULEURS.resultat, etiquette: mode === "produit" ? "z₁z₂" : "z₁/z₂" });
  } else if (mode === "centre") {
    B = demiLargeur([A, M, Mi], 5);
    points = [
      { id: "A", z: A, couleur: COULEURS.gris, etiquette: "A", deplacable: true },
      { id: "M", z: M, couleur: COULEURS.z, etiquette: "M", deplacable: true },
      { id: "Mi", z: Mi, couleur: COULEURS.resultat, etiquette: "M′" },
    ];
  }
  const bornes = { xmin: -B, xmax: B, ymin: -B, ymax: B };
  const bornePoint = (p: Cx, lim: number) => cx(Math.max(-lim, Math.min(lim, p.re)), Math.max(-lim, Math.min(lim, p.im)));
  const bornerModule = (v: number) => Math.max(0, Math.min(4, Number(v.toFixed(2))));

  function deplacer(id: string, p: Cx) {
    if (id === "z") {
      const pl = versPolaire(p);
      setR(bornerModule(pl.r));
      if (pl.theta !== null) setAlphaDeg(Math.round(enDegres(pl.theta)));
    } else if (id === "w") {
      const pl = versPolaire(p);
      setRho(bornerModule(pl.r));
      if (pl.theta !== null) setBetaDeg(Math.round(enDegres(pl.theta)));
    } else if (id === "A") setA(bornePoint(p, 5));
    else if (id === "M") setM(bornePoint(p, 5));
  }

  const rayonAM = distance(A, M);
  const thetaAM = angleOriente(cx(1, 0), sub(M, A));

  const selecteur = (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Mode">
      {MODES.map((m) => (
        <Pastille key={m.id} actif={mode === m.id} onClick={() => setMode(m.id)}>
          {m.libelle}
        </Pastille>
      ))}
    </div>
  );

  // Les puissances réutilisent le laboratoire Moivre (même moteur, mêmes explications et défis) : il fournit ses propres zones.
  if (mode === "puissances") {
    return (
      <div className="flex flex-col gap-4">
        {selecteur}
        <Moivre complet initial={dep.puissances} />
      </div>
    );
  }

  // --- Explications (zone « Comprendre ») ---
  const explication: ReactNode =
    mode === "produit" ? (
      <>
        <p>
          En forme exponentielle <Tex expr="z_1 = r\,e^{i\alpha}" /> et <Tex expr="z_2 = \rho\,e^{i\beta}" />, le produit se calcule en <strong>multipliant les modules</strong> et en <strong>additionnant les arguments</strong> :
        </p>
        <Tex bloc expr={`z_1z_2 = r\\rho\\, e^{i(\\alpha+\\beta)} = ${texNombre(r)}\\times ${texNombre(rho)}\\,e^{i(${texDegres(alpha)} + ${texDegres(beta)})} = ${texNombre(prod.module)}\\,e^{i\\,${texDegres(prod.argBrut)}}`} />
        <Tex bloc expr={`\\alpha+\\beta = ${texAngle(alpha)} + ${texAngle(beta)} = ${texAngle(prod.argBrut)}\\ \\text{(radians)}`} />
        {prod.module === 0 ? (
          <Message type="info">Un des deux nombres est nul : le produit est nul. Son module est 0 et il n&apos;a <strong>aucun argument</strong>.</Message>
        ) : (
          <p>
            Multiplier <Tex expr="z_1" /> par <Tex expr="z_2" />, c&apos;est donc tourner OM₁ d&apos;un angle <Tex expr={`\\beta = ${texDegres(beta)}`} /> et multiplier sa longueur par <Tex expr={`\\rho = ${texNombre(rho)}`} /> (rapport des longueurs <Tex expr={`|z_1z_2|/|z_1| = ${texNombre(rho)}`} />). L&apos;argument de <Tex expr="z_1z_2" /> est défini modulo 2π.
          </p>
        )}
        {estI && <Message type="ok">Multiplication par i : rotation de +90° autour de l&apos;origine, les longueurs sont conservées (z′ = iz).</Message>}
        {estMoinsUn && <Message type="ok">Multiplication par −1 : demi-tour (rotation de 180°) autour de l&apos;origine (z′ = −z).</Message>}
        {estHomothetie && !presqueEgal(rho, 1) && <Message type="ok">Multiplication par le réel positif {texNombre(rho).replace("{,}", ",")} : même direction, distances à l&apos;origine multipliées par {texNombre(rho).replace("{,}", ",")}.</Message>}
      </>
    ) : mode === "quotient" ? (
      <>
        <p>
          Avec <Tex expr="z_1 = r\,e^{i\alpha}" /> et <Tex expr="z_2 = \rho\,e^{i\beta}" /> (<Tex expr="z_2 \neq 0" />), le quotient se calcule en <strong>divisant les modules</strong> et en <strong>soustrayant les arguments</strong> :
        </p>
        <Tex bloc expr={"\\left|\\dfrac{z_1}{z_2}\\right| = \\dfrac{|z_1|}{|z_2|} \\qquad \\arg\\dfrac{z_1}{z_2} \\equiv \\arg z_1 - \\arg z_2 \\pmod{2\\pi}"} />
        {quo.ok ? (
          <>
            <Tex bloc expr={`\\dfrac{z_1}{z_2} = \\dfrac{r}{\\rho}\\, e^{i(\\alpha-\\beta)} = \\dfrac{${texNombre(r)}}{${texNombre(rho)}}\\,e^{i(${texDegres(alpha)} - ${texDegres(beta)})} = ${texNombre(quo.module)}\\,e^{i\\,${texDegres(quo.argBrut)}}`} />
            <Tex bloc expr={`\\alpha-\\beta = ${texAngle(alpha)} - ${par2(beta)} = ${texAngle(quo.argBrut)}\\ \\text{(radians)}`} />
            {quo.module === 0 ? (
              <Message type="info">Le numérateur est nul : <Tex expr="0 / z_2 = 0" />. Le module est 0 et il n&apos;y a <strong>aucun argument</strong>.</Message>
            ) : (
              <p>
                Diviser <Tex expr="z_1" /> par <Tex expr="z_2" />, c&apos;est tourner OM₁ d&apos;un angle <Tex expr={`-\\beta = ${texDegres(-beta)}`} /> et multiplier sa longueur par <Tex expr={`1/\\rho = ${texNombre(1 / rho)}`} /> : c&apos;est l&apos;opération inverse de la multiplication par <Tex expr="z_2" />.
              </p>
            )}
          </>
        ) : (
          <Message type="erreur">
            <strong>Division impossible : le module de z₂ est nul, donc z₂ = 0.</strong> Diviser par z₂ revient à chercher un nombre q tel que q × z₂ = z₁ ; or q × 0 = 0 pour tout q. De plus |z₁|/|z₂| s&apos;écrirait avec 0 au dénominateur. Choisis un module non nul pour z₂.
          </Message>
        )}
      </>
    ) : (
      <>
        <p>
          La rotation de centre A (affixe a) et d&apos;angle θ s&apos;écrit <Tex expr="z' = a + e^{i\theta}(z - a)" /> : on tourne le vecteur AM de θ, puis on repart de A.
        </p>
        <Tex bloc expr={`z' = ${par(A)} + e^{i\\,${texDegres(theta)}}\\left(${par(M)} - ${par(A)}\\right) = ${texComplexe(Mi)}`} />
        {rayonAM === 0 ? (
          <Message type="info">M est confondu avec le centre A : M′ = M, le centre d&apos;une rotation est invariant.</Message>
        ) : (
          <p>
            La rotation conserve les distances au centre : <Tex expr={`AM = ${texNombre(rayonAM)} = AM' = ${texNombre(distance(A, Mi))}`} />. Le sens est {thetaDeg > 0 ? "direct (anti-horaire)" : thetaDeg < 0 ? "indirect (horaire)" : "nul (aucune rotation)"} et l&apos;amplitude vaut {Math.abs(thetaDeg)}°.
          </p>
        )}
      </>
    );

  // Le repère garde une largeur d'environ 456 unités d'écran quel que soit son cadre : textes lisibles même quand il s'étend.
  const unite = Math.min(38, 456 / (2 * B));
  const nomOperation = mode === "quotient" ? "quotient" : "produit";

  return (
    <div className="flex flex-col gap-4">
      <Intro couleur="border-orange-500 bg-orange-50">
        Multiplier par un nombre complexe, c&apos;est <strong>tourner et agrandir</strong> : les modules se multiplient, les arguments s&apos;additionnent ; pour un quotient, les modules se divisent et les arguments se soustraient. Observe les produits, les quotients, les puissances (formule de Moivre) et les rotations de centre quelconque.
      </Intro>

      <Zone titre="1 · Découvrir">
        {selecteur}
        <div className="grid min-w-0 gap-4">
          <PlanSvg
            bornes={bornes}
            points={points}
            unite={mode === "centre" ? undefined : unite}
            aimant={mode === "centre" ? 0.5 : 0.1}
            etiquette="Plan des produits, quotients et rotations"
            onDeplacer={deplacer}
            dessous={(o) => (
              <g>
                {(mode === "produit" || mode === "quotient") && (
                  <>
                    {r > 0 && <circle cx={o.X(0)} cy={o.Y(0)} r={r * o.u} fill="none" stroke={COULEURS.z} strokeOpacity={0.3} strokeDasharray="3 4" />}
                    {anime && anime.module > 0 && <circle cx={o.X(0)} cy={o.Y(0)} r={anime.module * o.u} fill="none" stroke={COULEURS.resultat} strokeOpacity={0.3} strokeDasharray="3 4" />}
                    {r > 0 && <Fleche o={o} de={cx(0, 0)} vers={z1} couleur={COULEURS.z} epaisseur={2.5} />}
                    {rho > 0 && <Fleche o={o} de={cx(0, 0)} vers={z2} couleur={COULEURS.w} epaisseur={2} />}
                    {anime && anime.module > 0 && <Fleche o={o} de={cx(0, 0)} vers={anime.z} couleur={COULEURS.resultat} epaisseur={3} />}
                    {r > 0 && alphaDeg !== 0 && <Arc o={o} centre={cx(0, 0)} rayon={0.45} a1={0} a2={alpha} couleur={COULEURS.z} />}
                    {mode === "quotient" && rho > 0 && betaDeg !== 0 && <Arc o={o} centre={cx(0, 0)} rayon={0.8} a1={0} a2={beta} couleur={COULEURS.w} />}
                    {anime && anime.module > 0 && r > 0 && Math.abs(anime.angle - alpha) > 1e-6 && (
                      <Arc o={o} centre={cx(0, 0)} rayon={Math.max(0.5, Math.min(r, anime.module) * 0.55)} a1={alpha} a2={anime.angle} couleur={COULEURS.resultat} epaisseur={2.5} />
                    )}
                  </>
                )}
                {mode === "centre" && (
                  <>
                    {rayonAM > 0 && <circle cx={o.X(A.re)} cy={o.Y(A.im)} r={rayonAM * o.u} fill="none" stroke={COULEURS.gris} strokeOpacity={0.4} strokeDasharray="4 4" />}
                    <line x1={o.X(A.re)} y1={o.Y(A.im)} x2={o.X(M.re)} y2={o.Y(M.im)} stroke={COULEURS.z} strokeWidth={2} />
                    <line x1={o.X(A.re)} y1={o.Y(A.im)} x2={o.X(Mi.re)} y2={o.Y(Mi.im)} stroke={COULEURS.resultat} strokeWidth={2} />
                    {rayonAM > 0 && thetaAM !== null && <Arc o={o} centre={A} rayon={Math.min(rayonAM * 0.5, 1.2)} a1={thetaAM} a2={thetaAM + theta} couleur={COULEURS.resultat} epaisseur={2.5} />}
                  </>
                )}
              </g>
            )}
          />
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 sm:items-start sm:[&>p]:col-span-2">
            {(mode === "produit" || mode === "quotient") && (
              <>
                <Curseur etiquette={<>Module de <Tex expr="z_1" /> : <Tex expr="r" /></>} valeur={r} min={0} max={4} pas={0.1} decimales={2} onChange={setR} />
                <Curseur etiquette={<>Argument de <Tex expr="z_1" /> : <Tex expr="\alpha" /></>} unite="degrés" valeur={alphaDeg} min={-180} max={180} pas={5} decimales={0} onChange={setAlphaDeg} />
                <Curseur etiquette={<>Module de <Tex expr="z_2" /> : <Tex expr="\rho" /></>} valeur={rho} min={0} max={4} pas={0.1} decimales={2} onChange={setRho} />
                <Curseur etiquette={<>Argument de <Tex expr="z_2" /> : <Tex expr="\beta" /></>} unite="degrés" valeur={betaDeg} min={-180} max={180} pas={5} decimales={0} onChange={setBetaDeg} />
                {mode === "produit" && (
                  <div className="flex flex-wrap gap-2 sm:col-span-2" role="group" aria-label="Exemples et multiplicateurs classiques">
                    <Pastille actif={r === 2 && alphaDeg === 30 && rho === 2 && betaDeg === 45} onClick={() => { setR(2); setAlphaDeg(30); setRho(2); setBetaDeg(45); }}>2∠30° × 2∠45°</Pastille>
                    <Pastille actif={estI} onClick={() => { setRho(1); setBetaDeg(90); }}>× i</Pastille>
                    <Pastille actif={estMoinsUn} onClick={() => { setRho(1); setBetaDeg(180); }}>× (−1)</Pastille>
                    <Pastille actif={estHomothetie && presqueEgal(rho, 2)} onClick={() => { setRho(2); setBetaDeg(0); }}>× 2</Pastille>
                    <Pastille actif={presqueEgal(rho, 1) && presqueEgal(betaDeg, 60)} onClick={() => { setRho(1); setBetaDeg(60); }}>× e^(iπ/3)</Pastille>
                  </div>
                )}
                {mode === "quotient" && (
                  <div className="flex flex-wrap gap-2 sm:col-span-2" role="group" aria-label="Exemples de quotients">
                    <Pastille actif={r === 4 && alphaDeg === 75 && rho === 2 && betaDeg === 45} onClick={() => { setR(4); setAlphaDeg(75); setRho(2); setBetaDeg(45); }}>4∠75° ÷ 2∠45°</Pastille>
                    <Pastille actif={rho === 0} onClick={() => setRho(0)}>Essayer ÷ 0</Pastille>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 sm:col-span-2" role="group" aria-label="Animation">
                  <Bouton variante="plein" onClick={lecture ? pauser : lire} disabled={!res || res.module === 0 || r === 0}>
                    {lecture ? <IconPlayerPause size={18} aria-hidden="true" /> : <IconPlayerPlay size={18} aria-hidden="true" />}
                    {lecture ? "Pause" : reduit ? "Voir le résultat" : tEff > 0 && tEff < 1 ? "Reprendre" : `Animer le ${nomOperation}`}
                  </Bouton>
                  <span className="text-xs font-semibold text-fh-ardoise/80">Vitesse</span>
                  {VITESSES.map((v) => (
                    <Pastille key={v.id} actif={vitesse === v.id} onClick={() => setVitesse(v.id)}>
                      {v.libelle}
                    </Pastille>
                  ))}
                </div>
              </>
            )}
            {mode === "centre" && (
              <>
                <Curseur etiquette={<>Angle <Tex expr="\theta" /></>} unite="degrés" valeur={thetaDeg} min={-180} max={180} pas={15} decimales={0} onChange={setThetaDeg} />
                <div className="flex flex-wrap gap-2" role="group" aria-label="Angles classiques">
                  {[90, 180, -90, 60].map((d) => (
                    <Pastille key={d} actif={thetaDeg === d} onClick={() => setThetaDeg(d)}>
                      {d}°
                    </Pastille>
                  ))}
                </div>
                <p className="text-xs text-fh-ardoise/70">Déplace A (le centre) et M, ou règle θ.</p>
              </>
            )}
            <div className="sm:col-span-2">
              <Bouton onClick={reinit}>
                <IconRefresh size={18} aria-hidden="true" />
                Réinitialiser
              </Bouton>
            </div>
          </div>
        </div>

        {divisionImpossible && <Message type="erreur">Division impossible : le module de z₂ est nul (z₂ = 0). On ne peut pas diviser par zéro.</Message>}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-live="polite">
          {(mode === "produit" || mode === "quotient") && (
            <>
              <Valeur etiquette="z₁">
                <Tex expr={r === 0 ? "z_1 = 0" : `${polTex("z_1", r, alpha)} = ${texComplexe(z1)}`} />
              </Valeur>
              <Valeur etiquette="z₂">
                <Tex expr={rho === 0 ? "z_2 = 0" : `${polTex("z_2", rho, beta)} = ${texComplexe(z2)}`} />
              </Valeur>
              {res ? (
                <>
                  <Valeur etiquette={mode === "produit" ? "z₁z₂" : "z₁/z₂"}>
                    <Tex expr={`${mode === "produit" ? "z_1z_2" : "\\dfrac{z_1}{z_2}"} = ${texComplexe(res.z)}`} />
                  </Valeur>
                  <Valeur etiquette="Module du résultat">
                    <Tex expr={mode === "produit" ? `|z_1z_2| = r\\rho = ${texNombre(res.module)}` : `\\left|\\dfrac{z_1}{z_2}\\right| = \\dfrac{r}{\\rho} = ${texNombre(res.module)}`} />
                  </Valeur>
                  <Valeur etiquette="Argument du résultat (degrés · radians)">
                    {res.argPrincipal === null ? (
                      <span className="text-orange-700">indéfini (résultat nul)</span>
                    ) : (
                      <Tex expr={`${mode === "produit" ? "\\alpha+\\beta" : "\\alpha-\\beta"} = ${texDegres(res.argBrut)} = ${texAngle(res.argBrut)}`} />
                    )}
                  </Valeur>
                  <Valeur etiquette="Argument principal (modulo 2π)">
                    {res.argPrincipal === null ? "indéfini" : <Tex expr={`${texDegres(res.argPrincipal)} = ${texAngle(res.argPrincipal)}`} />}
                  </Valeur>
                </>
              ) : (
                <Valeur etiquette="Résultat">
                  <span className="text-red-700">Division impossible (z₂ = 0)</span>
                </Valeur>
              )}
            </>
          )}
          {mode === "centre" && (
            <>
              <Valeur etiquette="Centre A"><Tex expr={`a = ${texComplexe(A)}`} /></Valeur>
              <Valeur etiquette="M → M′"><Tex expr={`${texComplexe(M)} \\to ${texComplexe(Mi)}`} /></Valeur>
              <Valeur etiquette="Conservation de la distance"><Tex expr={`AM = ${texNombre(rayonAM)}\\ ;\\ AM' = ${texNombre(distance(A, Mi))}`} /></Valeur>
              <Valeur etiquette="Sens et amplitude">{thetaDeg === 0 ? "aucune rotation" : `${thetaDeg > 0 ? "direct" : "indirect"}, ${Math.abs(thetaDeg)}°`}</Valeur>
            </>
          )}
        </div>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <div className="flex flex-col gap-2 text-sm leading-relaxed text-fh-ardoise">{explication}</div>
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={INSTANCES.length}
          rendu={(i) => {
            const it = INSTANCES[i];
            const r1 = mul(it.w, it.z1);
            const r2 = rotation(it.centre, it.theta, it.m);
            const m3 = moivre(it.base, it.n);
            const r3 = puissanceEntiere(it.base, it.n) as Cx;
            const rq = div(it.q1, it.q2) as Cx;
            const a1 = argument(it.q1) as number;
            const a2 = argument(it.q2) as number;
            return (
              <>
                <QuestionTexte
                  numero={1}
                  enonce={
                    <>
                      Prévois l&apos;image de <Tex expr={`z = ${texComplexe(it.z1)}`} /> par {it.wNom} : <Tex expr={`z' = ${it.wTex}\\,z`} />. Essaie d&apos;abord de la placer mentalement, puis compare avec le mode « Produit ».
                    </>
                  }
                  placeholder="ex. -1 + 2i"
                  verifier={(t) => verifier(t, r1)}
                  indices={[<>Une rotation de ±90° échange les rôles de la partie réelle et de la partie imaginaire ; un demi-tour change les deux signes.</>, <>Calcule <Tex expr={`${it.wTex}\\times ${par(it.z1)}`} /> en développant.</>]}
                  correction={<Tex bloc expr={devMul(it.w, it.z1)} />}
                />
                <QuestionTexte
                  numero={2}
                  enonce={
                    <>
                      Quelle est l&apos;image de <Tex expr={`M\\,(${texComplexe(it.m)})`} /> par la rotation de centre <Tex expr={`A\\,(${texComplexe(it.centre)})`} /> et d&apos;angle <Tex expr={`${texAngle(it.theta)}`} /> ({texDegres(it.theta).replace("^\\circ", "°")}) ?
                    </>
                  }
                  placeholder="ex. 1 + 2i"
                  verifier={(t) => verifier(t, r2)}
                  indices={[<>Utilise <Tex expr="z' = a + e^{i\theta}(z - a)" />.</>, <>Calcule d&apos;abord <Tex expr={`z - a = ${texComplexe(sub(it.m, it.centre))}`} />, puis multiplie par <Tex expr={`e^{i\\theta} = ${texComplexe(expI(it.theta))}`} />.</>]}
                  correction={
                    <>
                      <Tex bloc expr={`z' = ${par(it.centre)} + ${par(expI(it.theta))}${par(sub(it.m, it.centre))} = ${par(it.centre)} + ${par(mul(expI(it.theta), sub(it.m, it.centre)))} = ${texComplexe(add(it.centre, mul(expI(it.theta), sub(it.m, it.centre))))}`} />
                    </>
                  }
                />
                <QuestionTexte
                  numero={3}
                  enonce={
                    <>
                      Calcule <Tex expr={`\\left(${texComplexe(it.base)}\\right)^{${it.n}}`} /> avec la formule de Moivre.
                    </>
                  }
                  placeholder="ex. 16 ou -64"
                  verifier={(t) => verifier(t, r3)}
                  indices={[<>Écris d&apos;abord z sous forme exponentielle : cherche son module et son argument.</>, <>Élève le module à la puissance {it.n} et multiplie l&apos;argument par {it.n}.</>]}
                  correction={
                    m3 ? (
                      <>
                        <Tex bloc expr={`|z| = ${texReel(modC(it.base))},\\ \\arg z = ${texAngle(argument(it.base) as number)} \\Rightarrow |z|^{${it.n}} = ${texReel(m3.module)},\\ ${it.n}\\arg z = ${texAngle(m3.argumentBrut)}`} />
                        <Tex bloc expr={`z^{${it.n}} = ${texReel(m3.module)}\\,e^{i${texAngle(m3.argumentBrut)}} = ${texComplexe(r3)}`} />
                      </>
                    ) : null
                  }
                />
                <QuestionTexte
                  numero={4}
                  enonce={
                    <>
                      Soit <Tex expr={`z_1 = ${texComplexe(it.q1)}`} /> et <Tex expr={`z_2 = ${texComplexe(it.q2)}`} />. Calcule <Tex expr="\dfrac{z_1}{z_2}" /> en divisant les modules et en soustrayant les arguments.
                    </>
                  }
                  placeholder="ex. 2 - 2i"
                  verifier={(t) => verifier(t, rq, <>Ce n&apos;est pas le bon résultat. Divise les modules, puis soustrais l&apos;argument de <Tex expr="z_2" /> à celui de <Tex expr="z_1" />.</>)}
                  indices={[
                    <>
                      <Tex expr={"\\left|\\dfrac{z_1}{z_2}\\right| = \\dfrac{|z_1|}{|z_2|}"} /> et <Tex expr={"\\arg\\dfrac{z_1}{z_2} \\equiv \\arg z_1 - \\arg z_2"} />.
                    </>,
                    <>
                      Ici <Tex expr={`|z_1| = ${texReel(modC(it.q1))}`} />, <Tex expr={`|z_2| = ${texReel(modC(it.q2))}`} />, <Tex expr={`\\arg z_1 = ${texAngle(a1)}`} /> et <Tex expr={`\\arg z_2 = ${texAngle(a2)}`} />.
                    </>,
                  ]}
                  correction={
                    <Tex
                      bloc
                      expr={`\\left|\\dfrac{z_1}{z_2}\\right| = \\dfrac{${texReel(modC(it.q1))}}{${texReel(modC(it.q2))}} = ${texReel(modC(rq))},\\ \\arg\\dfrac{z_1}{z_2} \\equiv ${texAngle(a1)} - ${par2(a2)} = ${texAngle(a1 - a2)} \\Rightarrow \\dfrac{z_1}{z_2} = ${texComplexe(rq)}`}
                    />
                  }
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        z₁z₂ = rρ e<sup>i(α+β)</sup> : on multiplie les modules et on additionne les arguments. z₁/z₂ = (r/ρ) e<sup>i(α−β)</sup> : on divise les modules et on soustrait les arguments ; la division par 0 est impossible. Multiplier par i tourne de +90°, par −1 d&apos;un demi-tour, par un réel positif k agrandit de k. zⁿ = rⁿ e<sup>inα</sup> (Moivre). La rotation de centre A et d&apos;angle θ est z′ = a + e<sup>iθ</sup>(z − a) et conserve AM.
      </Conclusion>
    </div>
  );
}
