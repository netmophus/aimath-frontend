"use client";

import { useState, type ReactNode } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { cx, enRadians, type Cx } from "@/lib/complexes";
import { texAngle, texComplexe, texNombre, texReel } from "@/lib/complexesTex";
import { composition, depuisParametres, imageTriangle, pointIntermediaire, type ParamsSimilitude, type Triangle } from "@/lib/similitudes";
import { libelleNature, texDeg, texEcritureAffine } from "@/lib/similitudesAffichage";
import { Bouton, Conclusion, Curseur, DefiBloc, Intro, Message, Pastille, QuestionChoix, QuestionTexte, Tex, Valeur, Zone, type PointPlan } from "@/components/labo-complexes/ui";
import { Nature, BoutonAnimation, COUL, EtapesComprendre, PlanAuto, Segment, TriangleSvg, useAnimation, verifAngle, verifReel } from "./commun";

interface Etage {
  omega: Cx;
  k: number;
  thetaDeg: number;
}
interface Config {
  s1: Etage;
  s2: Etage;
}

const T_DEFAUT: Triangle = [cx(1, 0), cx(3, 0.5), cx(1.5, 2)];
const DEFAUT: Config = { s1: { omega: cx(-1, 0), k: 1.5, thetaDeg: 30 }, s2: { omega: cx(1, 1), k: 0.8, thetaDeg: 50 } };

/** Exemples prédéfinis (identifiants de EXEMPLES_SIMILITUDES.composition dans lib/laboSimilitudes.ts). */
const CONFIGS: Record<string, Config> = {
  "deux-rotations": { s1: { omega: cx(0, 0), k: 1, thetaDeg: 60 }, s2: { omega: cx(2, 0), k: 1, thetaDeg: 60 } },
  "rotations-opposees": { s1: { omega: cx(0, 0), k: 1, thetaDeg: 60 }, s2: { omega: cx(2, 0), k: 1, thetaDeg: -60 } },
  "homothetie-puis-rotation": { s1: { omega: cx(0, 0), k: 2, thetaDeg: 0 }, s2: { omega: cx(1, 1), k: 1.5, thetaDeg: 90 } },
  reciproque: { s1: { omega: cx(1, 1), k: 2, thetaDeg: 40 }, s2: { omega: cx(1, 1), k: 0.5, thetaDeg: -40 } },
};

const PRESETS: Array<{ id: string; libelle: string }> = [
  { id: "deux-rotations", libelle: "Deux rotations" },
  { id: "rotations-opposees", libelle: "Rotations d'angles opposés" },
  { id: "homothetie-puis-rotation", libelle: "Homothétie puis rotation" },
  { id: "reciproque", libelle: "Transformation puis réciproque" },
];

const DEFIS: Config[] = [
  { s1: { omega: cx(0, 0), k: 2, thetaDeg: 60 }, s2: { omega: cx(1, 0), k: 3, thetaDeg: 90 } },
  { s1: { omega: cx(0, 0), k: 1, thetaDeg: 120 }, s2: { omega: cx(2, 1), k: 1, thetaDeg: 150 } },
  { s1: { omega: cx(0, 0), k: 2, thetaDeg: 0 }, s2: { omega: cx(1, 0), k: 0.5, thetaDeg: 0 } },
];

const sep = (x: number) => texNombre(x);
const par = (z: Cx) => `(${texComplexe(z)})`;
const params = (e: Etage): ParamsSimilitude => ({ centre: e.omega, k: e.k, theta: enRadians(e.thetaDeg) });

function BlocEtage({ titre, couleur, e, onChange, id }: { titre: string; couleur: string; e: Etage; onChange: (e: Etage) => void; id: string }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2 rounded-lg border bg-white p-3" style={{ borderColor: couleur }}>
      <legend className="px-1 text-sm font-bold" style={{ color: couleur }}>
        {titre}
      </legend>
      <p className="text-xs text-fh-ardoise/70">
        Centre Ω{id} : déplace-le dans le repère. Ω{id} = <Tex expr={texComplexe(e.omega)} />
      </p>
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <Curseur etiquette={<>Rapport k<sub>{id}</sub></>} valeur={e.k} min={0.2} max={3} pas={0.05} onChange={(k) => onChange({ ...e, k })} />
        <Curseur etiquette={<>Angle θ<sub>{id}</sub></>} valeur={e.thetaDeg} min={-360} max={360} pas={1} decimales={0} unite="degrés" onChange={(thetaDeg) => onChange({ ...e, thetaDeg })} />
      </div>
    </fieldset>
  );
}

export default function SimComposition({ exemple }: { exemple?: string } = {}) {
  const init = (exemple !== undefined ? CONFIGS[exemple] : undefined) ?? DEFAUT;
  const [e1, setE1] = useState<Etage>(init.s1);
  const [e2, setE2] = useState<Etage>(init.s2);
  const [T, setT] = useState<Triangle>(T_DEFAUT);
  const anim = useAnimation(3200);

  const p1 = params(e1);
  const p2 = params(e2);
  const s1 = depuisParametres(p1);
  const s2 = depuisParametres(p2);
  const T1 = imageTriangle(s1, T);
  const T2 = imageTriangle(s2, T1);
  const comp = composition(p1, p2);
  const [A, B, C] = T;

  function charger(c: Config) {
    anim.arreter();
    setE1(c.s1);
    setE2(c.s2);
  }
  function deplacer(id: string, z: Cx) {
    anim.arreter();
    if (id === "O1") setE1({ ...e1, omega: z });
    else if (id === "O2") setE2({ ...e2, omega: z });
    else if (id === "A") setT([z, B, C]);
    else if (id === "B") setT([A, z, C]);
    else if (id === "C") setT([A, B, z]);
  }

  const mouvement: Triangle | null = anim.enCours
    ? anim.t <= 0.5
      ? [pointIntermediaire(p1, A, anim.t * 2), pointIntermediaire(p1, B, anim.t * 2), pointIntermediaire(p1, C, anim.t * 2)]
      : [pointIntermediaire(p2, T1[0], anim.t * 2 - 1), pointIntermediaire(p2, T1[1], anim.t * 2 - 1), pointIntermediaire(p2, T1[2], anim.t * 2 - 1)]
    : null;

  const points: PointPlan[] = [
    { id: "A", z: A, couleur: COUL.initial, etiquette: "A", deplacable: true },
    { id: "B", z: B, couleur: COUL.initial, etiquette: "B", deplacable: true },
    { id: "C", z: C, couleur: COUL.initial, etiquette: "C", deplacable: true },
    { id: "A1", z: T1[0], couleur: COUL.image, etiquette: "A′" },
    { id: "B1", z: T1[1], couleur: COUL.image, etiquette: "B′" },
    { id: "C1", z: T1[2], couleur: COUL.image, etiquette: "C′" },
    { id: "A2", z: T2[0], couleur: COUL.second, etiquette: "A″" },
    { id: "B2", z: T2[1], couleur: COUL.second, etiquette: "B″" },
    { id: "C2", z: T2[2], couleur: COUL.second, etiquette: "C″" },
    { id: "O1", z: e1.omega, couleur: COUL.centre, etiquette: "Ω₁", deplacable: true },
    { id: "O2", z: e2.omega, couleur: "#0f766e", etiquette: "Ω₂", deplacable: true },
  ];

  const a1 = s1.a;
  const a2 = s2.a;

  const etapes: ReactNode[] = [
    <div key="1">
      <p>
        <strong>Deux transformations de suite.</strong> S₁ est la similitude de centre Ω₁, de rapport k₁ et d&apos;angle θ₁ ; S₂ celle de centre Ω₂, de rapport k₂ et d&apos;angle θ₂. On applique S₁ puis S₂.
      </p>
      <Tex bloc expr={`S_1 : z_1 = a_1 z + b_1,\\ a_1 = ${texComplexe(a1)};\\qquad S_2 : z_2 = a_2 z_1 + b_2,\\ a_2 = ${texComplexe(a2)}`} />
    </div>,
    <div key="2">
      <p>
        <strong>On remplace.</strong> z₂ = a₂(a₁z + b₁) + b₂ = a₂a₁ z + (a₂b₁ + b₂). C&apos;est encore de la forme az + b avec a = a₂a₁ ≠ 0 : la composée est une similitude directe.
      </p>
      {comp && <Tex bloc expr={`a = a_2 a_1 = ${par(a2)}${par(a1)} = ${texComplexe(comp.similitude.a)},\\qquad b = a_2 b_1 + b_2 = ${texComplexe(comp.similitude.b)}`} />}
    </div>,
    <div key="3">
      <p>
        <strong>Les rapports se multiplient.</strong> |a₂a₁| = |a₂| |a₁|, donc k = k₁ × k₂.
      </p>
      <Tex bloc expr={`k = k_1 k_2 = ${sep(e1.k)} \\times ${sep(e2.k)} = ${sep(e1.k * e2.k)}`} />
    </div>,
    <div key="4">
      <p>
        <strong>Les angles s&apos;additionnent modulo 2π.</strong> arg(a₂a₁) = arg a₂ + arg a₁ [2π], donc θ = θ₁ + θ₂ [2π].
      </p>
      {comp && <Tex bloc expr={`\\theta_1 + \\theta_2 = ${texDeg(p1.theta)} + ${texDeg(p2.theta)} = ${texDeg(comp.sommeAngles)} \\equiv ${texDeg(comp.sommeReduite)}\\ [2\\pi]`} />}
    </div>,
    <div key="5">
      <p>
        <strong>Nature de la composée.</strong> Elle se lit sur a comme pour toute similitude : a = 1 donne une translation (ou l&apos;identité), a ≠ 1 un centre ω = b/(1 − a).
      </p>
      {comp && <p className="py-1"><Nature an={comp.analyse} /></p>}
    </div>,
    <p key="6" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
      Remarque : la composition de deux similitudes n&apos;est pas citée dans le programme de Terminale D ; cette simulation est un prolongement proposé en option.
    </p>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-rose-500 bg-rose-50">
        On applique deux similitudes l&apos;une après l&apos;autre au triangle ABC : S₁ donne A′B′C′ (orange), puis S₂ donne A″B″C″ (vert). Observe ce qui arrive aux rapports et aux angles, et la nature de la transformation composée.
      </Intro>

      <Zone titre="1 · Découvrir">
        <PlanAuto
          zone={[A, B, C, ...T1, ...T2, e1.omega, e2.omega]}
          etiquette="Repère orthonormé : triangle ABC, puis son image par S₁, puis par S₂"
          points={points}
          onDeplacer={deplacer}
          dessous={(o) => (
            <g>
              <TriangleSvg o={o} t={T} couleur={COUL.initial} />
              <TriangleSvg o={o} t={T1} couleur={COUL.image} remplissage={0.1} />
              <TriangleSvg o={o} t={T2} couleur={COUL.second} remplissage={anim.enCours ? 0.04 : 0.14} />
              {mouvement && <TriangleSvg o={o} t={mouvement} couleur={COUL.mouvement} pointille remplissage={0.1} />}
              <Segment o={o} de={e1.omega} vers={A} couleur={COUL.centre} />
              <Segment o={o} de={e1.omega} vers={T1[0]} couleur={COUL.centre} />
              <Segment o={o} de={e2.omega} vers={T1[0]} couleur="#0f766e" />
              <Segment o={o} de={e2.omega} vers={T2[0]} couleur="#0f766e" />
            </g>
          )}
        />

        <div className="grid min-w-0 gap-3 lg:grid-cols-2">
          <BlocEtage titre="Première similitude S₁" couleur={COUL.centre} e={e1} id="1" onChange={(e) => { anim.arreter(); setE1(e); }} />
          <BlocEtage titre="Seconde similitude S₂" couleur="#0f766e" e={e2} id="2" onChange={(e) => { anim.arreter(); setE2(e); }} />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Exemples prédéfinis">
          {PRESETS.map((p) => (
            <Pastille key={p.id} onClick={() => charger(CONFIGS[p.id])}>
              {p.libelle}
            </Pastille>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <BoutonAnimation anim={anim} libelle="Animer S₁ puis S₂" />
          <Bouton onClick={() => charger(init)}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
        </div>

        <div className="flex min-w-0 flex-col gap-2" aria-live="polite">
          <div className="grid gap-2 sm:grid-cols-2">
            <Valeur etiquette="S₁ (A → A′)">
              <Tex expr={texEcritureAffine(s1)} />
            </Valeur>
            <Valeur etiquette="S₂ (A′ → A″)">
              <Tex expr={texEcritureAffine(s2)} />
            </Valeur>
          </div>
          {comp ? (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                <Valeur etiquette="Rapports : ils se multiplient">
                  <Tex expr={`k = k_1 k_2 = ${sep(e1.k)} \\times ${sep(e2.k)} = ${sep(comp.rapport)}`} />
                </Valeur>
                <Valeur etiquette="Angles : ils s'additionnent modulo 2π">
                  <Tex expr={`\\theta_1 + \\theta_2 = ${texDeg(p1.theta)} + ${texDeg(p2.theta)} = ${texDeg(comp.sommeAngles)} \\equiv ${texDeg(comp.sommeReduite)}`} />
                </Valeur>
              </div>
              <Valeur etiquette="Composée S₂ ∘ S₁">
                <Tex expr={texEcritureAffine(comp.similitude)} />
              </Valeur>
              <div className="grid gap-2 sm:grid-cols-2">
                <Valeur etiquette="Nature">
                  <strong>{libelleNature(comp.analyse.nature)}</strong>
                </Valeur>
                <Valeur etiquette="Éléments caractéristiques">
                  <Nature an={comp.analyse} />
                </Valeur>
              </div>
            </>
          ) : (
            <Message type="erreur">Les coefficients ne permettent pas de calculer la composée.</Message>
          )}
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
            const q1 = params(d.s1);
            const q2 = params(d.s2);
            const r = composition(q1, q2);
            if (!r) return null;
            return (
              <>
                <Message type="info">
                  S₁ : centre <Tex expr={`\\Omega_1(${texComplexe(d.s1.omega)})`} />, <Tex expr={`k_1 = ${texReel(d.s1.k)}`} />, <Tex expr={`\\theta_1 = ${texDeg(q1.theta)}`} />. S₂ : centre <Tex expr={`\\Omega_2(${texComplexe(d.s2.omega)})`} />, <Tex expr={`k_2 = ${texReel(d.s2.k)}`} />, <Tex expr={`\\theta_2 = ${texDeg(q2.theta)}`} />. On applique S₁ puis S₂.
                </Message>
                <QuestionTexte
                  numero={1}
                  enonce={<>Quel est le rapport de S₂ ∘ S₁ ?</>}
                  placeholder="ex. 6"
                  verifier={verifReel(r.rapport, <>Exact : k = k₁ × k₂ = {sep(r.rapport).replace("{,}", ",")}.</>, <>Les rapports se multiplient : k = k₁ × k₂.</>)}
                  indices={[<>Multiplie les deux rapports.</>]}
                  correction={<Tex bloc expr={`k = ${texReel(d.s1.k)} \\times ${texReel(d.s2.k)} = ${texReel(r.rapport)}`} />}
                />
                <QuestionTexte
                  numero={2}
                  enonce={<>Quel est l&apos;angle de S₂ ∘ S₁ (en radians, par exemple π/2, à 2π près) ?</>}
                  placeholder="ex. 5π/6"
                  verifier={verifAngle(r.sommeAngles, <>Exact : θ = θ₁ + θ₂ = <Tex expr={texAngle(r.sommeReduite)} /> (modulo 2π).</>, <>Les angles s&apos;additionnent modulo 2π : θ = θ₁ + θ₂.</>)}
                  indices={[<>Additionne les deux angles, puis ramène dans ]−π ; π] si tu veux.</>]}
                  correction={<Tex bloc expr={`\\theta = ${texDeg(q1.theta)} + ${texDeg(q2.theta)} = ${texDeg(r.sommeAngles)} \\equiv ${texAngle(r.sommeReduite)}\\ [2\\pi]`} />}
                />
                <QuestionChoix
                  numero={3}
                  enonce={<>Quelle est la nature de S₂ ∘ S₁ ?</>}
                  options={[
                    { id: "translation", libelle: "Translation" },
                    { id: "rotation", libelle: "Rotation" },
                    { id: "homothetie", libelle: "Homothétie" },
                    { id: "similitude", libelle: "Similitude quelconque" },
                  ]}
                  bonne={r.analyse.nature}
                  explications={{
                    translation: <>Translation : le rapport vaut 1 et l&apos;angle total est nul, donc a = 1.</>,
                    rotation: <>Rotation : le rapport vaut 1 et l&apos;angle total n&apos;est pas nul.</>,
                    homothetie: <>Homothétie : l&apos;angle total vaut 0 ou π et le rapport n&apos;est pas 1.</>,
                    similitude: <>Similitude quelconque : le rapport n&apos;est pas 1 et l&apos;angle total n&apos;est ni 0 ni π.</>,
                    identite: <>Identité.</>,
                  }}
                  indices={[<>Regarde le rapport total, puis l&apos;angle total (0, π ou autre ?).</>]}
                  correction={<p className="py-1"><Nature an={r.analyse} /></p>}
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        La composée de deux similitudes directes est une similitude directe : a = a₂a₁, donc le rapport est k₁k₂ (les rapports se multiplient) et l&apos;angle θ₁ + θ₂ modulo 2π (les angles s&apos;additionnent). Deux rotations de centres différents et d&apos;angles opposés donnent une translation.
      </Conclusion>
    </div>
  );
}
