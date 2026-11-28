"use client";

import { useState, type ReactNode } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { cx, modC, type Cx } from "@/lib/complexes";
import { texAngle, texComplexe, texNombre, texReel } from "@/lib/complexesTex";
import { analyser, appliquer, centreDe, imageTriangle, pointIntermediaire, translationIntermediaire, type AnalyseSimilitude, type NatureSimilitude, type Similitude, type Triangle } from "@/lib/similitudes";
import { libelleNature, texAngleComplet, texEcritureAffine } from "@/lib/similitudesAffichage";
import { Bouton, Conclusion, Curseur, DefiBloc, Fleche, Intro, Message, Pastille, QuestionChoix, QuestionTexte, Tex, Valeur, Zone, type PointPlan } from "@/components/labo-complexes/ui";
import { Nature, BoutonAnimation, COUL, EtapesComprendre, Etiquette, MarqueCentre, PlanAuto, Segment, TriangleSvg, useAnimation, verifAngle, verifComplexe, verifReel } from "./commun";

interface Config {
  a: Cx;
  b: Cx;
}

const T_DEFAUT: Triangle = [cx(1, 0), cx(3, 0.5), cx(1.5, 2)];
const DEFAUT: Config = { a: cx(1, 1), b: cx(1, 0) };

/** Exemples prédéfinis (identifiants de EXEMPLES_SIMILITUDES.transformations dans lib/laboSimilitudes.ts). */
const CONFIGS: Record<string, Config> = {
  translation: { a: cx(1, 0), b: cx(3, 1) },
  "quart-de-tour": { a: cx(0, 1), b: cx(1, 1) },
  "homothetie-de-rapport-2": { a: cx(2, 0), b: cx(-1, 0) },
  "similitude-quelconque": DEFAUT,
  "symetrie-centrale": { a: cx(-1, 0), b: cx(2, 2) },
};

const PRESETS: Array<{ id: string; libelle: string }> = [
  { id: "translation", libelle: "Translation" },
  { id: "quart-de-tour", libelle: "Rotation d'un quart de tour" },
  { id: "homothetie-de-rapport-2", libelle: "Homothétie de rapport 2" },
  { id: "symetrie-centrale", libelle: "Symétrie centrale" },
  { id: "similitude-quelconque", libelle: "Similitude quelconque" },
];

const par = (z: Cx) => `(${texComplexe(z)})`;
const nulle = (a: Cx) => modC(a) < 1e-9;

const DEFIS: Array<{ s: Similitude; libelle: string }> = [
  { s: { a: cx(1, 0), b: cx(3, -2) }, libelle: "z' = z + 3 - 2i" },
  { s: { a: cx(0, 1), b: cx(1, 1) }, libelle: "z' = iz + 1 + i" },
  { s: { a: cx(2, 0), b: cx(-3, 0) }, libelle: "z' = 2z - 3" },
  { s: { a: cx(1, 1), b: cx(2, 0) }, libelle: "z' = (1 + i)z + 2" },
];

const OPTIONS_NATURE: Array<{ id: NatureSimilitude; libelle: string }> = [
  { id: "translation", libelle: "Translation" },
  { id: "rotation", libelle: "Rotation" },
  { id: "homothetie", libelle: "Homothétie" },
  { id: "similitude", libelle: "Similitude quelconque" },
];

export default function SimTransformations({ exemple }: { exemple?: string } = {}) {
  const init = (exemple !== undefined ? CONFIGS[exemple] : undefined) ?? DEFAUT;
  const [a, setA] = useState<Cx>(init.a);
  const [b, setB] = useState<Cx>(init.b);
  const [T, setT] = useState<Triangle>(T_DEFAUT);
  const anim = useAnimation();

  const s: Similitude = { a, b };
  const an: AnalyseSimilitude | null = analyser(s);
  const Ti: Triangle = an ? imageTriangle(s, T) : T;
  const centre = an ? centreDe(s) : null;
  const centreProche = centre !== null && Math.max(Math.abs(centre.re), Math.abs(centre.im)) <= 40;
  const [A, B, C] = T;

  function charger(c: Config) {
    anim.arreter();
    setA(c.a);
    setB(c.b);
  }
  function deplacer(id: string, z: Cx) {
    anim.arreter();
    if (id === "A") setT([z, B, C]);
    else if (id === "B") setT([A, z, C]);
    else if (id === "C") setT([A, B, z]);
  }

  const mouvement: Triangle | null = (() => {
    if (!an || !anim.enCours) return null;
    if (an.nature === "translation" && an.vecteur) return [translationIntermediaire(an.vecteur, A, anim.t), translationIntermediaire(an.vecteur, B, anim.t), translationIntermediaire(an.vecteur, C, anim.t)];
    if (centre) {
      const p = { centre, k: an.rapport, theta: an.angle };
      return [pointIntermediaire(p, A, anim.t), pointIntermediaire(p, B, anim.t), pointIntermediaire(p, C, anim.t)];
    }
    return null;
  })();

  const points: PointPlan[] = [
    { id: "A", z: A, couleur: COUL.initial, etiquette: "A", deplacable: true },
    { id: "B", z: B, couleur: COUL.initial, etiquette: "B", deplacable: true },
    { id: "C", z: C, couleur: COUL.initial, etiquette: "C", deplacable: true },
    ...(an ? [{ id: "Ap", z: Ti[0], couleur: COUL.image, etiquette: "A′" }, { id: "Bp", z: Ti[1], couleur: COUL.image, etiquette: "B′" }, { id: "Cp", z: Ti[2], couleur: COUL.image, etiquette: "C′" }] : []),
  ];

  const etapes: ReactNode[] = [
    <div key="1">
      <p>
        <strong>Lire a.</strong> La similitude z′ = az + b a pour rapport k = |a| et pour angle θ = arg a. Il faut a ≠ 0.
      </p>
      {an ? <Tex bloc expr={`a = ${texComplexe(a)}\\ \\Rightarrow\\ k = |a| = ${texReel(an.rapport)},\\quad \\theta = \\arg a = ${texAngleComplet(an.angle)}`} /> : <Message type="erreur">a = 0 : ce n&apos;est pas une similitude.</Message>}
    </div>,
    <p key="2">
      <strong>Si a = 1</strong> : z′ = z + b. Si b = 0 c&apos;est l&apos;identité ; si b ≠ 0 c&apos;est la translation de vecteur d&apos;affixe b, qui n&apos;a aucun point invariant.
    </p>,
    <div key="3">
      <p>
        <strong>Si a ≠ 1</strong>, cherche les points invariants : z = az + b ⇔ z(1 − a) = b. Il y en a un seul, le centre :
      </p>
      <Tex bloc expr="\omega = \dfrac{b}{1-a}" />
      {centre && <Tex bloc expr={`\\omega = \\dfrac{${texComplexe(b)}}{1 - ${par(a)}} = ${texComplexe(centre)}`} />}
    </div>,
    <p key="4">
      <strong>Forme centrée.</strong> Comme ω = aω + b, on soustrait : z′ − ω = a(z − ω). On reconnaît : |a| = 1 (a ≠ 1) rotation ; a réel (a ≠ 1) homothétie de rapport a ; sinon similitude directe de rapport |a| et d&apos;angle arg a.
    </p>,
    <div key="5">
      <p>
        <strong>Conclusion pour cet exemple.</strong>
      </p>
      {an ? <p className="py-1"><Nature an={an} /></p> : <p>Pas de similitude.</p>}
    </div>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-emerald-500 bg-emerald-50">
        Change les coefficients complexes a et b de z′ = az + b : le laboratoire reconnaît la nature de la transformation (identité, translation, rotation, homothétie ou similitude quelconque) et donne son rapport, son angle et son centre.
      </Intro>

      <Zone titre="1 · Découvrir">
        <PlanAuto
          zone={[A, B, C, ...(an ? Ti : []), ...(centreProche && centre ? [centre] : [])]}
          etiquette="Repère orthonormé : triangle ABC, son image par z′ = az + b et le centre éventuel"
          points={points}
          onDeplacer={deplacer}
          dessous={(o) => (
            <g>
              <TriangleSvg o={o} t={T} couleur={COUL.initial} />
              {an && <TriangleSvg o={o} t={Ti} couleur={COUL.image} remplissage={anim.enCours ? 0.04 : 0.14} />}
              {mouvement && <TriangleSvg o={o} t={mouvement} couleur={COUL.mouvement} pointille remplissage={0.1} />}
              {an && centre && centreProche && T.map((z, i) => (
                <g key={i}>
                  <Segment o={o} de={centre} vers={z} couleur={COUL.initial} />
                  <Segment o={o} de={centre} vers={Ti[i]} couleur={COUL.image} />
                </g>
              ))}
              {an?.nature === "translation" && an.vecteur && T.map((z, i) => <Fleche key={i} o={o} de={z} vers={Ti[i]} couleur={COUL.centre} epaisseur={2} pointille />)}
            </g>
          )}
          dessus={(o) =>
            an && centre && centreProche ? (
              <>
                <MarqueCentre o={o} z={centre} />
                <Etiquette o={o} z={centre} dx={10} dy={-10} ancre="start" couleur={COUL.centre}>
                  Ω
                </Etiquette>
              </>
            ) : null
          }
        />

        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <Curseur etiquette={<>Partie réelle de <Tex expr="a" /></>} valeur={a.re} min={-4} max={4} pas={0.1} onChange={(v) => { anim.arreter(); setA(cx(v, a.im)); }} />
          <Curseur etiquette={<>Partie imaginaire de <Tex expr="a" /></>} valeur={a.im} min={-4} max={4} pas={0.1} onChange={(v) => { anim.arreter(); setA(cx(a.re, v)); }} />
          <Curseur etiquette={<>Partie réelle de <Tex expr="b" /></>} valeur={b.re} min={-6} max={6} pas={0.1} onChange={(v) => { anim.arreter(); setB(cx(v, b.im)); }} />
          <Curseur etiquette={<>Partie imaginaire de <Tex expr="b" /></>} valeur={b.im} min={-6} max={6} pas={0.1} onChange={(v) => { anim.arreter(); setB(cx(b.re, v)); }} />
        </div>

        {!an && (
          <Message type="erreur">
            {nulle(a) ? "a = 0 : l'application z ↦ b est constante, ce n'est pas une similitude. Choisis a ≠ 0." : "Les coefficients ne sont pas valides."}
          </Message>
        )}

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

        <div className="flex min-w-0 flex-col gap-2" aria-live="polite">
          <div className="grid gap-2 sm:grid-cols-2">
            <Valeur etiquette="Écriture complexe">
              <Tex expr={an ? texEcritureAffine(s) : "z' = az + b\\ (a = 0 : refusé)"} />
            </Valeur>
            <Valeur etiquette="Nature">{an ? <><strong>{libelleNature(an.nature)}</strong></> : "indéfinie"}</Valeur>
          </div>
          {an && (
            <>
              <Valeur etiquette="Éléments caractéristiques">
                <Nature an={an} />
              </Valeur>
              <div className="grid gap-2 sm:grid-cols-3">
                <Valeur etiquette="Rapport k = |a|">
                  <Tex expr={`k = ${texReel(an.rapport)}`} />
                </Valeur>
                <Valeur etiquette="Angle θ = arg a">
                  <Tex expr={`\\theta = ${texAngleComplet(an.angle)}`} />
                </Valeur>
                <Valeur etiquette={an.nature === "translation" ? "Vecteur de la translation" : "Centre ω = b/(1 − a)"}>
                  {an.nature === "translation" && an.vecteur ? (
                    <Tex expr={`\\vec{u}\\,(${texComplexe(an.vecteur)}),\\ \\|\\vec{u}\\| = ${texReel(modC(an.vecteur))}`} />
                  ) : centre ? (
                    <Tex expr={`\\omega = ${texComplexe(centre)}`} />
                  ) : (
                    <span>aucun centre (tout point est invariant)</span>
                  )}
                </Valeur>
              </div>
              {centre && !centreProche && <Message type="info">Le centre est hors du cadre : a est très proche de 1.</Message>}
            </>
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
            const r = analyser(d.s) as AnalyseSimilitude;
            const om = centreDe(d.s);
            const traduction = r.nature === "translation";
            return (
              <>
                <Message type="info">
                  Transformation : <Tex expr={texEcritureAffine(d.s)} />.
                </Message>
                <QuestionChoix
                  numero={1}
                  enonce={<>Quelle est la nature de cette transformation ?</>}
                  options={OPTIONS_NATURE.map((o) => ({ id: o.id, libelle: o.libelle }))}
                  bonne={r.nature}
                  explications={{
                    translation: <>Translation : a = 1 et b ≠ 0.</>,
                    rotation: <>Rotation : |a| = 1 et a ≠ 1.</>,
                    homothetie: <>Homothétie : a est réel et a ≠ 1.</>,
                    similitude: <>Similitude quelconque : a non réel et |a| ≠ 1.</>,
                    identite: <>Identité.</>,
                  }}
                  indices={[<>Calcule a, puis regarde s&apos;il vaut 1, s&apos;il est réel, et son module.</>]}
                  correction={<p className="py-1"><Nature an={r} /></p>}
                />
                {traduction && r.vecteur ? (
                  <QuestionTexte
                    numero={2}
                    enonce={<>Quelle est l&apos;affixe du vecteur de la translation ?</>}
                    placeholder="ex. 3 - 2i"
                    verifier={verifComplexe(r.vecteur, <>Exact : le vecteur a pour affixe b = <Tex expr={texComplexe(r.vecteur)} />.</>, <>Pour a = 1, le vecteur de la translation a pour affixe b.</>)}
                    indices={[<>Quand a = 1, z′ − z = b.</>]}
                    correction={<Tex bloc expr={`\\vec{u} : b = ${texComplexe(r.vecteur)}`} />}
                  />
                ) : (
                  om && (
                    <QuestionTexte
                      numero={2}
                      enonce={<>Calcule l&apos;affixe du centre ω.</>}
                      placeholder="ex. 1 + i"
                      verifier={verifComplexe(om, <>Exact : <Tex expr={`\\omega = ${texComplexe(om)}`} />.</>, <>ω est l&apos;unique solution de z = az + b, soit ω = b/(1 − a).</>)}
                      indices={[<>Résous z = az + b, c&apos;est-à-dire z(1 − a) = b.</>]}
                      correction={<Tex bloc expr={`\\omega = \\dfrac{${texComplexe(d.s.b)}}{1 - ${par(d.s.a)}} = ${texComplexe(om)}`} />}
                    />
                  )
                )}
                {traduction ? (
                  <QuestionTexte
                    numero={3}
                    enonce={<>Quelle est l&apos;image du point O (affixe 0) ?</>}
                    placeholder="ex. 3 - 2i"
                    verifier={verifComplexe(appliquer(d.s, cx(0)), <>Exact : l&apos;image de O est b.</>, <>Remplace z par 0 dans z′ = z + b.</>)}
                    indices={[<>z′ = 0 + b.</>]}
                    correction={<Tex bloc expr={`z' = ${texComplexe(appliquer(d.s, cx(0)))}`} />}
                  />
                ) : r.nature === "homothetie" || r.nature === "similitude" ? (
                  <QuestionTexte
                    numero={3}
                    enonce={<>Quel est le rapport k de la similitude ?</>}
                    placeholder="ex. 2 ou √2"
                    verifier={verifReel(r.rapport, <>Exact : k = |a| = {texNombre(r.rapport).replace("{,}", ",")}.</>, <>Le rapport est le module de a.</>)}
                    indices={[<>k = |a|.</>]}
                    correction={<Tex bloc expr={`k = |a| = |${texComplexe(d.s.a)}| = ${texReel(r.rapport)}`} />}
                  />
                ) : (
                  <QuestionTexte
                    numero={3}
                    enonce={<>Quel est l&apos;angle θ de la rotation (en radians, par exemple π/3) ?</>}
                    placeholder="ex. π/2"
                    verifier={verifAngle(r.angle, <>Exact : θ = arg a = <Tex expr={texAngle(r.angle)} />.</>, <>L&apos;angle est un argument de a.</>)}
                    indices={[<>θ = arg a, et a = <Tex expr={texComplexe(d.s.a)} />.</>]}
                    correction={<Tex bloc expr={`\\theta = \\arg a = ${texAngle(r.angle)}`} />}
                  />
                )}
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        z′ = az + b avec a ≠ 0. Rapport k = |a|, angle θ = arg a. Si a = 1 : identité (b = 0) ou translation de vecteur d&apos;affixe b. Si a ≠ 1 : un seul point invariant, ω = b/(1 − a), et z′ − ω = a(z − ω) ; c&apos;est une rotation si |a| = 1, une homothétie si a est réel, une similitude directe quelconque sinon.
      </Conclusion>
    </div>
  );
}
