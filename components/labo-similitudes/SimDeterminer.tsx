"use client";

import { useState, type ReactNode } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { argument, cx, modC, sub, type Cx } from "@/lib/complexes";
import { texAngle, texComplexe, texReel } from "@/lib/complexesTex";
import { appliquer, determiner, type Determination } from "@/lib/similitudes";
import { libelleNature, messageImpossible, texAngleComplet, texEcritureAffine } from "@/lib/similitudesAffichage";
import SaisiePoint from "@/components/labo-complexes/SaisiePoint";
import { Arc, Bouton, Conclusion, DefiBloc, Fleche, Intro, Message, Pastille, QuestionTexte, Tex, Valeur, Zone, type PointPlan } from "@/components/labo-complexes/ui";
import { Nature, COUL, EtapesComprendre, Etiquette, MarqueCentre, PlanAuto, Segment, verifComplexe } from "./commun";

interface Config {
  A: Cx;
  B: Cx;
  Ap: Cx;
  Bp: Cx;
}

const LIM_SAISIE = 20;
const DEFAUT: Config = { A: cx(1, 0), B: cx(2, 1), Ap: cx(0, 1), Bp: cx(-1, 4) };

/** Exemples prédéfinis (identifiants de EXEMPLES_SIMILITUDES.determiner dans lib/laboSimilitudes.ts). */
const CONFIGS: Record<string, Config> = {
  "determiner-rotation": { A: cx(1, 0), B: cx(3, 1), Ap: cx(0, 1), Bp: cx(-1, 3) },
  "determiner-translation": { A: cx(1, 1), B: cx(3, 2), Ap: cx(2, 3), Bp: cx(4, 4) },
  "determiner-homothetie": { A: cx(1, 1), B: cx(2, 1), Ap: cx(2, 2), Bp: cx(4, 2) },
  "determiner-quelconque": DEFAUT,
  "points-confondus": { A: cx(1, 1), B: cx(1, 1), Ap: cx(2, 0), Bp: cx(3, 2) },
};

const PRESETS: Array<{ id: string; libelle: string }> = [
  { id: "determiner-rotation", libelle: "Rotation" },
  { id: "determiner-translation", libelle: "Translation" },
  { id: "determiner-homothetie", libelle: "Homothétie" },
  { id: "determiner-quelconque", libelle: "Similitude quelconque" },
  { id: "points-confondus", libelle: "Points confondus (impossible)" },
];

const DEFIS: Config[] = [
  { A: cx(1, 0), B: cx(3, 1), Ap: cx(0, 1), Bp: cx(-1, 3) },
  { A: cx(0, 0), B: cx(1, 1), Ap: cx(1, 0), Bp: cx(3, 2) },
  { A: cx(1, 1), B: cx(3, 1), Ap: cx(1, 2), Bp: cx(3, 4) },
];

const par = (z: Cx) => `(${texComplexe(z)})`;
const nom = (n: string, z: Cx) => `z_{${n}} = ${texComplexe(z)}`;

export default function SimDeterminer({ exemple }: { exemple?: string } = {}) {
  const init = (exemple !== undefined ? CONFIGS[exemple] : undefined) ?? DEFAUT;
  const [A, setA] = useState<Cx>(init.A);
  const [B, setB] = useState<Cx>(init.B);
  const [Ap, setAp] = useState<Cx>(init.Ap);
  const [Bp, setBp] = useState<Cx>(init.Bp);

  const det: Determination = determiner(A, B, Ap, Bp);
  const centre = det.ok ? det.analyse.centre : null;
  const centreProche = centre !== null && Math.max(Math.abs(centre.re), Math.abs(centre.im)) <= 40;

  function charger(c: Config) {
    setA(c.A);
    setB(c.B);
    setAp(c.Ap);
    setBp(c.Bp);
  }
  function deplacer(id: string, z: Cx) {
    if (id === "A") setA(z);
    else if (id === "B") setB(z);
    else if (id === "Ap") setAp(z);
    else if (id === "Bp") setBp(z);
  }

  const points: PointPlan[] = [
    { id: "A", z: A, couleur: COUL.initial, etiquette: "A", deplacable: true },
    { id: "B", z: B, couleur: COUL.initial, etiquette: "B", deplacable: true },
    { id: "Ap", z: Ap, couleur: COUL.image, etiquette: "A′", deplacable: true },
    { id: "Bp", z: Bp, couleur: COUL.image, etiquette: "B′", deplacable: true },
  ];

  const etapes: ReactNode[] = det.ok
    ? [
        <div key="1">
          <p>
            <strong>Les deux vecteurs.</strong> On compare le vecteur AB et son image A′B′.
          </p>
          <Tex bloc expr={`z_B - z_A = ${par(B)} - ${par(A)} = ${texComplexe(det.zBmA)},\\qquad z_{B'} - z_{A'} = ${par(Bp)} - ${par(Ap)} = ${texComplexe(det.zBpmApp)}`} />
        </div>,
        <div key="2">
          <p>
            <strong>Le coefficient a.</strong> La similitude multiplie les vecteurs par a, donc z<sub>B′</sub> − z<sub>A′</sub> = a(z<sub>B</sub> − z<sub>A</sub>).
          </p>
          <Tex bloc expr={`a = \\dfrac{z_{B'} - z_{A'}}{z_B - z_A} = \\dfrac{${texComplexe(det.zBpmApp)}}{${texComplexe(det.zBmA)}} = ${texComplexe(det.a)}`} />
        </div>,
        <div key="3">
          <p>
            <strong>Le coefficient b.</strong> A′ est l&apos;image de A : z<sub>A′</sub> = a z<sub>A</sub> + b.
          </p>
          <Tex bloc expr={`b = z_{A'} - a\\,z_A = ${texComplexe(Ap)} - ${par(det.a)}${par(A)} = ${texComplexe(det.b)}`} />
          <Tex bloc expr={texEcritureAffine(det.similitude)} />
        </div>,
        <div key="4">
          <p>
            <strong>Rapport et angle.</strong> k = |a| et θ = arg a.
          </p>
          <Tex bloc expr={`k = |a| = ${texReel(det.analyse.rapport)},\\qquad \\theta = \\arg a = ${texAngleComplet(det.analyse.angle)}`} />
        </div>,
        det.analyse.centre ? (
          <div key="5">
            <p>
              <strong>Le centre</strong> (a ≠ 1) : le seul point invariant.
            </p>
            <Tex bloc expr={`\\omega = \\dfrac{b}{1-a} = \\dfrac{${texComplexe(det.b)}}{1 - ${par(det.a)}} = ${texComplexe(det.analyse.centre)}`} />
          </div>
        ) : (
          <div key="5">
            <p>
              <strong>Pas de centre</strong> : a = 1, donc z′ = z + b n&apos;a pas de point invariant (ou, si b = 0, tous les points sont invariants).
            </p>
            <p className="py-1"><Nature an={det.analyse} /></p>
          </div>
        ),
        <div key="6">
          <p>
            <strong>Vérification.</strong> On contrôle que la similitude envoie bien A sur A′ et B sur B′.
          </p>
          <Tex bloc expr={`a\\,z_A + b = ${texComplexe(appliquer(det.similitude, A))} = z_{A'},\\qquad a\\,z_B + b = ${texComplexe(appliquer(det.similitude, B))} = z_{B'}`} />
        </div>,
      ]
    : [
        <div key="x">
          <p>
            <strong>Pourquoi ça ne marche pas ?</strong>
          </p>
          <Message type="erreur">{messageImpossible(det.motif)}</Message>
        </div>,
      ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-violet-500 bg-violet-50">
        Place A, B (bleu) et leurs images A′, B′ (orange), ou tape leurs affixes. Le laboratoire retrouve la similitude directe z′ = az + b qui envoie A sur A′ et B sur B′, puis son rapport, son angle et son centre.
      </Intro>

      <Zone titre="1 · Découvrir">
        <PlanAuto
          zone={[A, B, Ap, Bp, ...(centreProche && centre ? [centre] : [])]}
          etiquette="Repère orthonormé : points A, B et leurs images A′, B′, avec le centre de la similitude"
          points={points}
          onDeplacer={deplacer}
          dessous={(o) => (
            <g>
              <Fleche o={o} de={A} vers={B} couleur={COUL.initial} />
              <Fleche o={o} de={Ap} vers={Bp} couleur={COUL.image} />
              {det.ok && centre && centreProche && (
                <>
                  <Segment o={o} de={centre} vers={A} couleur={COUL.initial} />
                  <Segment o={o} de={centre} vers={Ap} couleur={COUL.image} />
                  <Segment o={o} de={centre} vers={B} couleur={COUL.initial} pointille />
                  <Segment o={o} de={centre} vers={Bp} couleur={COUL.image} pointille />
                  {modC(sub(A, centre)) > 1e-9 && (() => {
                    const a1 = argument(sub(A, centre)) as number;
                    const r = Math.min(1.6, Math.max(0.5, 0.4 * Math.min(modC(sub(A, centre)), modC(sub(Ap, centre)))));
                    return Math.abs(det.analyse.angle) > 1e-9 ? <Arc o={o} centre={centre} rayon={r} a1={a1} a2={a1 + det.analyse.angle} couleur={COUL.centre} epaisseur={2.6} /> : null;
                  })()}
                </>
              )}
            </g>
          )}
          dessus={(o) =>
            det.ok && centre && centreProche ? (
              <>
                <MarqueCentre o={o} z={centre} />
                <Etiquette o={o} z={centre} dx={10} dy={-10} ancre="start" couleur={COUL.centre}>
                  Ω
                </Etiquette>
              </>
            ) : null
          }
        />

        <p className="text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Affixes (tape une valeur précise, de −{LIM_SAISIE} à {LIM_SAISIE})</p>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <SaisiePoint nom="A" z={A} couleur={COUL.initial} lim={LIM_SAISIE} onChange={setA} />
          <SaisiePoint nom="B" z={B} couleur={COUL.initial} lim={LIM_SAISIE} onChange={setB} />
          <SaisiePoint nom="A′" z={Ap} couleur={COUL.image} lim={LIM_SAISIE} onChange={setAp} />
          <SaisiePoint nom="B′" z={Bp} couleur={COUL.image} lim={LIM_SAISIE} onChange={setBp} />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Exemples prédéfinis">
          {PRESETS.map((p) => (
            <Pastille key={p.id} onClick={() => charger(CONFIGS[p.id])}>
              {p.libelle}
            </Pastille>
          ))}
        </div>
        <Bouton onClick={() => charger(init)}>
          <IconRefresh size={18} aria-hidden="true" />
          Réinitialiser
        </Bouton>

        <div className="flex min-w-0 flex-col gap-2" aria-live="polite">
          <Valeur etiquette="Affixes">
            <Tex expr={`${nom("A", A)};\\ ${nom("B", B)};\\ ${nom("A'", Ap)};\\ ${nom("B'", Bp)}`} />
          </Valeur>
          {det.ok ? (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                <Valeur etiquette="a = (z_B′ − z_A′)/(z_B − z_A)">
                  <Tex expr={`a = ${texComplexe(det.a)}`} />
                </Valeur>
                <Valeur etiquette="b = z_A′ − a z_A">
                  <Tex expr={`b = ${texComplexe(det.b)}`} />
                </Valeur>
              </div>
              <Valeur etiquette="Écriture complexe">
                <Tex expr={texEcritureAffine(det.similitude)} />
              </Valeur>
              <div className="grid gap-2 sm:grid-cols-3">
                <Valeur etiquette="Nature">{libelleNature(det.analyse.nature)}</Valeur>
                <Valeur etiquette="Rapport k = |a|">
                  <Tex expr={`k = ${texReel(det.analyse.rapport)}`} />
                </Valeur>
                <Valeur etiquette="Angle θ = arg a">
                  <Tex expr={`\\theta = ${texAngleComplet(det.analyse.angle)}`} />
                </Valeur>
              </div>
              <Valeur etiquette={centre ? "Centre ω = b/(1 − a)" : det.analyse.nature === "translation" ? "Vecteur de la translation" : "Centre"}>
                {centre ? <Tex expr={`\\omega = ${texComplexe(centre)}`} /> : det.analyse.vecteur ? <Tex expr={`\\vec{u}\\,(${texComplexe(det.analyse.vecteur)})`} /> : <span>aucun centre : tout point est invariant (identité)</span>}
              </Valeur>
              {centre && !centreProche && <Message type="info">Le centre est hors du cadre : a est très proche de 1.</Message>}
            </>
          ) : (
            <Message type="erreur">{messageImpossible(det.motif)}</Message>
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
            const c = DEFIS[i];
            const d = determiner(c.A, c.B, c.Ap, c.Bp);
            if (!d.ok) return null;
            const om = d.analyse.centre as Cx;
            return (
              <>
                <Message type="info">
                  <Tex expr={`${nom("A", c.A)};\\ ${nom("B", c.B)};\\ ${nom("A'", c.Ap)};\\ ${nom("B'", c.Bp)}`} />. La similitude directe s envoie A sur A′ et B sur B′.
                </Message>
                <QuestionTexte
                  numero={1}
                  enonce={<>Calcule le coefficient a de s : z′ = az + b.</>}
                  placeholder="ex. 1 + 2i"
                  verifier={verifComplexe(d.a, <>Exact : <Tex expr={`a = ${texComplexe(d.a)}`} />.</>, <>a = (z<sub>B′</sub> − z<sub>A′</sub>)/(z<sub>B</sub> − z<sub>A</sub>) : calcule les deux différences puis divise.</>)}
                  indices={[<>z<sub>B′</sub> − z<sub>A′</sub> = <Tex expr={texComplexe(d.zBpmApp)} /> et z<sub>B</sub> − z<sub>A</sub> = <Tex expr={texComplexe(d.zBmA)} />.</>]}
                  correction={<Tex bloc expr={`a = \\dfrac{${texComplexe(d.zBpmApp)}}{${texComplexe(d.zBmA)}} = ${texComplexe(d.a)}`} />}
                />
                <QuestionTexte
                  numero={2}
                  enonce={<>Calcule le coefficient b.</>}
                  placeholder="ex. 1 - i"
                  verifier={verifComplexe(d.b, <>Exact : <Tex expr={`b = ${texComplexe(d.b)}`} />.</>, <>b = z<sub>A′</sub> − a z<sub>A</sub>, avec la valeur de a trouvée à la question 1.</>)}
                  indices={[<>Utilise A et A′ : z<sub>A′</sub> = a z<sub>A</sub> + b.</>]}
                  correction={<Tex bloc expr={`b = ${texComplexe(c.Ap)} - ${par(d.a)}${par(c.A)} = ${texComplexe(d.b)}`} />}
                />
                <QuestionTexte
                  numero={3}
                  enonce={<>Calcule l&apos;affixe du centre ω de s.</>}
                  placeholder="ex. i"
                  verifier={verifComplexe(om, <>Exact : <Tex expr={`\\omega = ${texComplexe(om)}`} />.</>, <>ω = b/(1 − a).</>)}
                  indices={[<>Le centre est le point invariant : ω = aω + b, donc ω = b/(1 − a).</>]}
                  correction={<Tex bloc expr={`\\omega = \\dfrac{${texComplexe(d.b)}}{1 - ${par(d.a)}} = ${texComplexe(om)}`} />}
                />
                <Message type="info">
                  Nature : <Nature an={d.analyse} />. Angle : <Tex expr={texAngle(d.analyse.angle)} />. Ces éléments s&apos;affichent aussi dans « Découvrir » si tu entres ces points.
                </Message>
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        Deux points distincts A, B et leurs images A′, B′ (distinctes) déterminent une seule similitude directe : a = (z<sub>B′</sub> − z<sub>A′</sub>)/(z<sub>B</sub> − z<sub>A</sub>), b = z<sub>A′</sub> − a z<sub>A</sub>, et si a ≠ 1 le centre est ω = b/(1 − a). Si A = B ou A′ = B′, la formule ne s&apos;applique pas : on le détecte avant de diviser.
      </Conclusion>
    </div>
  );
}
