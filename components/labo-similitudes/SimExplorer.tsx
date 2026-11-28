"use client";

import { useState, type ReactNode } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { argument, cx, depuisPolaire, distance, enRadians, sub, type Cx } from "@/lib/complexes";
import { texAngle, texComplexe, texNombre, texReel } from "@/lib/complexesTex";
import { analyser, appliquer, depuisParametres, imageTriangle, mesuresSommet, pointIntermediaire, type Triangle } from "@/lib/similitudes";
import { libelleNature, texAngleComplet, texDeg, texEcritureAffine } from "@/lib/similitudesAffichage";
import SaisiePoint from "@/components/labo-complexes/SaisiePoint";
import { Arc, Bouton, Conclusion, Curseur, DefiBloc, Intro, Message, Pastille, QuestionChoix, QuestionTexte, Tex, Valeur, Zone, type PointPlan } from "@/components/labo-complexes/ui";
import { Nature, BoutonAnimation, COUL, Etiquette, EtapesComprendre, PlanAuto, Segment, TriangleSvg, useAnimation, verifComplexe, verifReel } from "./commun";

interface Config {
  omega: Cx;
  k: number;
  thetaDeg: number;
  T: Triangle;
}

const T_DEFAUT: Triangle = [cx(1, 0), cx(3, 0.5), cx(1.5, 2)];
const DEFAUT: Config = { omega: cx(-1, -1), k: 1.5, thetaDeg: 45, T: T_DEFAUT };

/** Exemples prédéfinis (identifiants de EXEMPLES_SIMILITUDES.explorer dans lib/laboSimilitudes.ts). */
const CONFIGS: Record<string, Config> = {
  rotation: { omega: cx(0, 0), k: 1, thetaDeg: 90, T: [cx(2, 0.5), cx(4, 0.5), cx(2.5, 2.5)] },
  agrandissement: { omega: cx(-1, -1), k: 2, thetaDeg: 0, T: [cx(0, 0), cx(1.5, 0), cx(0.5, 1.5)] },
  reduction: { omega: cx(0, 0), k: 0.5, thetaDeg: 0, T: [cx(2, 1), cx(6, 1), cx(3, 4)] },
  "homothetie-negative": { omega: cx(0, 0), k: 2, thetaDeg: 180, T: [cx(1, 0.5), cx(2.5, 0.5), cx(1.5, 2)] },
  identite: { omega: cx(0, 0), k: 1, thetaDeg: 0, T: T_DEFAUT },
};

const PRESETS: Array<{ id: string; libelle: string }> = [
  { id: "rotation", libelle: "Rotation" },
  { id: "agrandissement", libelle: "Agrandissement" },
  { id: "reduction", libelle: "Réduction" },
  { id: "homothetie-negative", libelle: "Homothétie négative" },
  { id: "identite", libelle: "Identité" },
];

const LIM_SAISIE = 20;
const sep = (x: number) => texNombre(x);
const par = (z: Cx) => `(${texComplexe(z)})`;

const DEFIS: Array<{ omega: Cx; k: number; thetaDeg: number; M: Cx }> = [
  { omega: cx(0, 0), k: 2, thetaDeg: 90, M: cx(1, 1) },
  { omega: cx(1, 1), k: 1, thetaDeg: 90, M: cx(3, 1) },
  { omega: cx(-1, 0), k: 3, thetaDeg: 0, M: cx(0, 0) },
];

export default function SimExplorer({ exemple }: { exemple?: string } = {}) {
  const init = (exemple !== undefined ? CONFIGS[exemple] : undefined) ?? DEFAUT;
  const [omega, setOmega] = useState<Cx>(init.omega);
  const [k, setK] = useState(init.k);
  const [thetaDeg, setThetaDeg] = useState(init.thetaDeg);
  const [T, setT] = useState<Triangle>(init.T);
  const anim = useAnimation();

  const theta = enRadians(thetaDeg);
  const params = { centre: omega, k, theta };
  const s = depuisParametres(params);
  const an = analyser(s);
  const Ti = imageTriangle(s, T);
  const [A, B, C] = T;
  const [Ap, Bp, Cp] = Ti;
  const mouvement: Triangle = [pointIntermediaire(params, A, anim.t), pointIntermediaire(params, B, anim.t), pointIntermediaire(params, C, anim.t)];

  function charger(c: Config) {
    anim.arreter();
    setOmega(c.omega);
    setK(c.k);
    setThetaDeg(c.thetaDeg);
    setT(c.T);
  }
  function deplacer(id: string, z: Cx) {
    anim.arreter();
    if (id === "O") setOmega(z);
    else if (id === "A") setT([z, B, C]);
    else if (id === "B") setT([A, z, C]);
    else if (id === "C") setT([A, B, z]);
  }

  const points: PointPlan[] = [
    { id: "A", z: A, couleur: COUL.initial, etiquette: "A", deplacable: true },
    { id: "B", z: B, couleur: COUL.initial, etiquette: "B", deplacable: true },
    { id: "C", z: C, couleur: COUL.initial, etiquette: "C", deplacable: true },
    { id: "Ap", z: Ap, couleur: COUL.image, etiquette: "A′" },
    { id: "Bp", z: Bp, couleur: COUL.image, etiquette: "B′" },
    { id: "Cp", z: Cp, couleur: COUL.image, etiquette: "C′" },
    { id: "O", z: omega, couleur: COUL.centre, etiquette: "Ω", deplacable: true },
  ];

  const mA = mesuresSommet(omega, A, Ap);
  const mB = mesuresSommet(omega, B, Bp);
  const mC = mesuresSommet(omega, C, Cp);
  const AB = distance(A, B);
  const ApBp = distance(Ap, Bp);
  const a = s.a;
  const thetaPrincipal = argument(a) ?? 0;

  const ligneSommet = (nom: string, m: ReturnType<typeof mesuresSommet>) =>
    m.longueur === 0 ? (
      <Valeur key={nom} etiquette={`Sommet ${nom}`}>
        <span>
          {nom} est confondu avec Ω : {nom}′ = Ω aussi, et l&apos;angle (Ω{nom} ; Ω{nom}′) n&apos;existe pas.
        </span>
      </Valeur>
    ) : (
      <Valeur key={nom} etiquette={`Sommet ${nom}`}>
        <Tex expr={`\\Omega ${nom} = ${sep(m.longueur ?? 0)},\\ \\Omega ${nom}' = ${sep(m.longueurImage ?? 0)},\\ \\dfrac{\\Omega ${nom}'}{\\Omega ${nom}} = ${sep(m.rapport ?? 0)},\\ (\\overrightarrow{\\Omega ${nom}} ; \\overrightarrow{\\Omega ${nom}'}) = ${texDeg(m.angle ?? 0)}`} />
      </Valeur>
    );

  const rayonArc = Math.min(1.6, Math.max(0.5, 0.4 * Math.min(mA.longueur ?? 1, mA.longueurImage ?? 1)));
  const aMesure = mA.longueur !== null && mA.longueur > 0 ? argument(sub(A, omega)) : null;

  const etapes: ReactNode[] = [
    <p key="1">
      <strong>Le centre Ω ne bouge pas.</strong> Pour z = ω on trouve z′ = ω : Ω est son propre point image. C&apos;est le seul point invariant dès que ke<sup>iθ</sup> ≠ 1.
    </p>,
    <div key="2">
      <p>
        <strong>Le rapport k multiplie les longueurs.</strong> Pour tout sommet M : ΩM′ = k × ΩM, et pour tout côté : A′B′ = k × AB.
      </p>
      <Tex bloc expr={`A'B' = k \\times AB = ${sep(k)} \\times ${sep(AB)} = ${sep(ApBp)}`} />
    </div>,
    <div key="3">
      <p>
        <strong>L&apos;angle θ fait tourner.</strong> L&apos;angle orienté (ΩM ; ΩM′) vaut θ pour tout point M différent de Ω.
      </p>
      <Tex bloc expr={`\\theta = ${texAngleComplet(theta)}`} />
    </div>,
    <div key="4">
      <p>
        <strong>Écriture complexe.</strong> Le vecteur ΩM′ se déduit de ΩM en multipliant par ke<sup>iθ</sup> : module k, argument θ. Donc z′ − ω = ke<sup>iθ</sup>(z − ω), soit z′ = az + b avec a = ke<sup>iθ</sup> et b = (1 − a)ω.
      </p>
      <Tex bloc expr={`a = ${sep(k)}\\,e^{i\\,${texAngle(theta)}} = ${texComplexe(a)},\\qquad b = (1-a)\\,\\omega = ${texComplexe(s.b)}`} />
      <Tex bloc expr={`z_{A'} = a\\,z_A + b = ${par(a)}${par(A)} + ${par(s.b)} = ${texComplexe(Ap)}`} />
    </div>,
    <p key="5">
      <strong>Cas particuliers.</strong> k = 1 et θ = 0 : identité. k = 1 et θ ≠ 0 : rotation. θ = 0 ou θ = π et k ≠ 1 : homothétie de rapport k ou −k. Sinon : similitude directe quelconque.{" "}
      {an && (
        <>
          Ici : <strong>{libelleNature(an.nature).toLowerCase()}</strong>.
        </>
      )}
    </p>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-sky-500 bg-sky-50">
        Une similitude directe de centre Ω, de rapport k et d&apos;angle θ agrandit ou réduit (rapport k) et fait tourner (angle θ) autour de Ω. Déplace les points A, B, C et Ω, change k et θ : le triangle orange A′B′C′ est l&apos;image du triangle bleu ABC.
      </Intro>

      <Zone titre="1 · Découvrir">
        <PlanAuto
          zone={[omega, A, B, C, Ap, Bp, Cp]}
          etiquette="Repère orthonormé : triangle ABC, son image A′B′C′ et le centre Ω"
          points={points}
          onDeplacer={deplacer}
          dessous={(o) => (
            <g>
              <TriangleSvg o={o} t={T} couleur={COUL.initial} />
              <TriangleSvg o={o} t={Ti} couleur={COUL.image} remplissage={anim.enCours ? 0.04 : 0.14} />
              {anim.enCours && <TriangleSvg o={o} t={mouvement} couleur={COUL.mouvement} pointille remplissage={0.1} />}
              {T.map((z, i) => (
                <g key={i}>
                  <Segment o={o} de={omega} vers={z} couleur={COUL.initial} />
                  <Segment o={o} de={omega} vers={Ti[i]} couleur={COUL.image} />
                </g>
              ))}
              {aMesure !== null && Math.abs(thetaPrincipal) > 1e-9 && (
                <>
                  <Arc o={o} centre={omega} rayon={rayonArc} a1={aMesure} a2={aMesure + thetaPrincipal} couleur={COUL.centre} epaisseur={2.6} />
                  <Etiquette
                    o={o}
                    z={cx(omega.re + (rayonArc + 0.45) * Math.cos(aMesure + thetaPrincipal / 2), omega.im + (rayonArc + 0.45) * Math.sin(aMesure + thetaPrincipal / 2))}
                    couleur={COUL.centre}
                  >
                    θ
                  </Etiquette>
                </>
              )}
            </g>
          )}
        />

        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <Curseur etiquette="Rapport k (k > 0)" valeur={k} min={0.2} max={4} pas={0.05} onChange={(v) => { anim.arreter(); setK(v); }} />
          <Curseur etiquette="Angle θ" valeur={thetaDeg} min={-360} max={360} pas={1} decimales={0} unite="degrés" onChange={(v) => { anim.arreter(); setThetaDeg(v); }} />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Exemples prédéfinis">
          {PRESETS.map((p) => (
            <Pastille key={p.id} onClick={() => charger(CONFIGS[p.id])}>
              {p.libelle}
            </Pastille>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <BoutonAnimation anim={anim} libelle="Animer la transformation" />
          <Bouton onClick={() => charger(init)}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
        </div>
        {anim.reduit && <Message type="info">Les animations sont réduites sur ton appareil : l&apos;image apparaît directement.</Message>}

        <details className="rounded-lg border border-fh-sable bg-white px-3 py-2">
          <summary className="cursor-pointer text-sm font-semibold text-fh-bleu">Saisir les affixes avec précision</summary>
          <div className="mt-2 grid min-w-0 gap-3 sm:grid-cols-2">
            <SaisiePoint nom="Ω" z={omega} couleur={COUL.centre} lim={LIM_SAISIE} onChange={(z) => { anim.arreter(); setOmega(z); }} />
            <SaisiePoint nom="A" z={A} couleur={COUL.initial} lim={LIM_SAISIE} onChange={(z) => deplacer("A", z)} />
            <SaisiePoint nom="B" z={B} couleur={COUL.initial} lim={LIM_SAISIE} onChange={(z) => deplacer("B", z)} />
            <SaisiePoint nom="C" z={C} couleur={COUL.initial} lim={LIM_SAISIE} onChange={(z) => deplacer("C", z)} />
          </div>
        </details>

        <div className="flex min-w-0 flex-col gap-2" aria-live="polite">
          <Valeur etiquette="Écriture complexe de la similitude">
            <Tex bloc expr="z' = \omega + k\,e^{i\theta}\,(z - \omega)" />
            <Tex
              bloc
              expr={
                omega.re === 0 && omega.im === 0
                  ? `z' = ${sep(k)}\\,e^{i\\,${texAngle(theta)}}\\,z`
                  : `z' - ${par(omega)} = ${sep(k)}\\,e^{i\\,${texAngle(theta)}}\\,\\bigl(z - ${par(omega)}\\bigr)`
              }
            />
          </Valeur>
          <div className="grid gap-2 sm:grid-cols-2">
            <Valeur etiquette="Forme z′ = az + b">
              <Tex expr={texEcritureAffine(s)} />
            </Valeur>
            <Valeur etiquette="Nature">{an ? <Nature an={an} /> : "indéfinie"}</Valeur>
          </div>
          <div className="grid gap-2">
            {ligneSommet("A", mA)}
            {ligneSommet("B", mB)}
            {ligneSommet("C", mC)}
          </div>
          <Valeur etiquette="Côtés et rapport">
            <Tex expr={`AB = ${sep(AB)},\\ A'B' = ${sep(ApBp)}${AB > 0 ? `,\\ \\dfrac{A'B'}{AB} = ${sep(ApBp / AB)}` : ""}`} />
          </Valeur>
        </div>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <EtapesComprendre etapes={etapes} />
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={DEFIS.length}
          rendu={(i) => {
            const d = DEFIS[i];
            const p = { centre: d.omega, k: d.k, theta: enRadians(d.thetaDeg) };
            const sim = depuisParametres(p);
            const Mp = appliquer(sim, d.M);
            const nat = analyser(sim);
            const e = depuisPolaire(1, p.theta);
            const bonne = nat?.nature === "rotation" ? "rotation" : nat?.nature === "homothetie" ? "homothetie" : "quelconque";
            return (
              <>
                <Message type="info">
                  Similitude de centre <Tex expr={`\\Omega(${texComplexe(d.omega)})`} />, de rapport <Tex expr={`k = ${texReel(d.k)}`} /> et d&apos;angle <Tex expr={`\\theta = ${texDeg(p.theta)}`} />. Point{" "}
                  <Tex expr={`M(${texComplexe(d.M)})`} />.
                </Message>
                <QuestionTexte
                  numero={1}
                  enonce={
                    <>
                      Calcule l&apos;affixe <Tex expr="z'" /> de l&apos;image M′ de M.
                    </>
                  }
                  placeholder="ex. 2 + 3i"
                  verifier={verifComplexe(Mp, <>Exact : <Tex expr={`z' = ${texComplexe(Mp)}`} />.</>, <>Utilise z′ = ω + ke<sup>iθ</sup>(z − ω) : calcule d&apos;abord z − ω, puis multiplie par ke<sup>iθ</sup>.</>)}
                  indices={[
                    <>
                      z − ω = <Tex expr={texComplexe(sub(d.M, d.omega))} /> et ke<sup>iθ</sup> = <Tex expr={texComplexe(depuisPolaire(d.k, p.theta))} />.
                    </>,
                  ]}
                  correction={<Tex bloc expr={`z' = ${par(d.omega)} + ${par(depuisPolaire(d.k, p.theta))}\\times${par(sub(d.M, d.omega))} = ${texComplexe(Mp)}`} />}
                />
                <QuestionTexte
                  numero={2}
                  enonce={
                    <>
                      Quel est le rapport <Tex expr="\dfrac{\Omega M'}{\Omega M}" /> ?
                    </>
                  }
                  placeholder="ex. 2"
                  verifier={verifReel(d.k, <>Exact : ΩM′ = k × ΩM, donc le rapport est k = {texNombre(d.k).replace("{,}", ",")}.</>, <>Dans une similitude directe, toutes les longueurs mesurées depuis Ω sont multipliées par k.</>)}
                  indices={[<>Le rapport de la similitude est le module de ke<sup>iθ</sup>.</>]}
                  correction={<>Le rapport vaut k = {texNombre(d.k).replace("{,}", ",")} (module de <Tex expr={`ke^{i\\theta} = ${texComplexe(depuisPolaire(d.k, p.theta))}`} />).</>}
                />
                <QuestionChoix
                  numero={3}
                  enonce={<>Quelle est la nature de cette transformation ?</>}
                  options={[
                    { id: "rotation", libelle: "Rotation" },
                    { id: "homothetie", libelle: "Homothétie" },
                    { id: "quelconque", libelle: "Similitude quelconque" },
                  ]}
                  bonne={bonne}
                  explications={{
                    rotation: <>Rotation : k = 1 et θ ≠ 0, donc a = e<sup>iθ</sup> = <Tex expr={texComplexe(e)} /> est de module 1 et non réel.</>,
                    homothetie: <>Homothétie : θ = 0 ou π (a est réel) et k ≠ 1.</>,
                    quelconque: <>Similitude quelconque : k ≠ 1 et θ n&apos;est ni 0 ni π.</>,
                  }}
                  indices={[<>Regarde k (est-il égal à 1 ?) et θ (est-il 0 ou π ?).</>]}
                  correction={nat ? <p className="py-1"><Nature an={nat} /></p> : <>Indéfinie.</>}
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        z′ = ω + ke<sup>iθ</sup>(z − ω) : Ω est invariant, les longueurs sont multipliées par k, les angles orientés de vecteurs sont conservés, et (ΩM ; ΩM′) = θ. En écriture réduite : z′ = az + b avec a = ke<sup>iθ</sup> et b = (1 − a)ω.
      </Conclusion>
    </div>
  );
}
