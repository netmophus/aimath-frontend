"use client";

import { useState } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { E, fmtNb, penteLn, signeLn, tangente, texN, texTangente } from "@/lib/logarithme";
import { Bouton, Conclusion, Curseur, DefiBloc, Intro, Message, Pastille, QuestionChoix, QuestionTexte, Tex, Zone } from "@/components/labo-complexes/ui";
import { EtapesComprendre } from "@/components/labo-similitudes/commun";
import { COUL, Carte, Courbe, TableauVariations, verifNb } from "./commun";

const X_MIN = 0.05;
const X_MAX = 10;
const EXEMPLES: Record<string, number> = { "x-egal-1": 1, "x-egal-e": E, tangente: 2 };

const DEFIS: Array<{
  q1: { enonce: string; options: Array<{ id: string; libelle: string; expl: string }>; bonne: string; indice: string; correction: string };
  q2: { enonce: string; placeholder: string; attendu: number; indice: string; correction: string };
}> = [
  {
    q1: {
      enonce: "Pour quelles valeurs de x la fonction ln est-elle définie ?",
      options: [
        { id: "a", libelle: "x > 0", expl: "Exact : ln n'est défini que sur ]0 ; +∞[." },
        { id: "b", libelle: "x ≥ 0", expl: "Non : ln 0 n'existe pas, la courbe n'a pas de point d'abscisse 0." },
        { id: "c", libelle: "tout réel", expl: "Non : il n'y a pas de point à gauche de l'axe des ordonnées." },
      ],
      bonne: "a",
      indice: "Regarde où se trouve la courbe par rapport à l'axe des ordonnées.",
      correction: "La courbe n'existe que pour x > 0 : le domaine est ]0 ; +∞[.",
    },
    q2: { enonce: "Quel est le coefficient directeur de la tangente au point d'abscisse 4 ?", placeholder: "ex. 0,25", attendu: 0.25, indice: "(ln x)′ = 1/x.", correction: "(ln)′(4) = 1/4 = 0,25." },
  },
  {
    q1: {
      enonce: "Quel est le signe de ln(0,3) ?",
      options: [
        { id: "neg", libelle: "négatif", expl: "Exact : 0,3 < 1 et ln est croissante avec ln 1 = 0." },
        { id: "pos", libelle: "positif", expl: "Non : ln x > 0 seulement si x > 1." },
        { id: "nul", libelle: "nul", expl: "Non : ln x = 0 seulement pour x = 1." },
      ],
      bonne: "neg",
      indice: "Compare 0,3 à 1 et utilise ln 1 = 0.",
      correction: "ln est strictement croissante et ln 1 = 0 : x < 1 ⇒ ln x < 0.",
    },
    q2: { enonce: "Que vaut ln(e) ?", placeholder: "ex. 1", attendu: 1, indice: "C'est la définition du nombre e.", correction: "e est le réel tel que ln e = 1." },
  },
  {
    q1: {
      enonce: "La fonction ln est…",
      options: [
        { id: "cr", libelle: "strictement croissante sur ]0 ; +∞[", expl: "Exact : sa dérivée 1/x est strictement positive." },
        { id: "dec", libelle: "strictement décroissante", expl: "Non : 1/x > 0 pour x > 0." },
        { id: "min", libelle: "décroissante puis croissante", expl: "Non : sa dérivée ne s'annule jamais." },
      ],
      bonne: "cr",
      indice: "Quel est le signe de (ln x)′ = 1/x ?",
      correction: "1/x > 0 pour tout x > 0 : ln est strictement croissante.",
    },
    q2: { enonce: "En quel point la tangente à la courbe a-t-elle pour coefficient directeur 2 ? Donne son abscisse.", placeholder: "ex. 0,5", attendu: 0.5, indice: "Résous 1/x = 2.", correction: "1/x = 2 ⇔ x = 1/2 = 0,5." },
  },
];

export default function SimExplorer({ exemple }: { exemple?: string } = {}) {
  const depart = (exemple !== undefined ? EXEMPLES[exemple] : undefined) ?? 2;
  const [x, setX] = useState(depart);
  const [avecTangente, setAvecTangente] = useState(exemple === "tangente" || exemple === undefined);
  const [projections, setProjections] = useState(true);
  const y = Math.log(x);
  const m = penteLn(x);
  const t = tangente(x, y, m);
  const s = signeLn(x);
  const estE = Math.abs(x - E) < 1e-9;
  const estUn = Math.abs(x - 1) < 1e-9;
  const estInvE = Math.abs(x - 1 / E) < 1e-9;
  const nomX = estE ? "e" : estInvE ? "1/e" : fmtNb(Number(x.toFixed(4)));
  const nomY = estE ? "1" : estUn ? "0" : estInvE ? "-1" : fmtNb(Number(y.toFixed(4)));
  const intervalle = x < 1 ? 0 : 1;
  const place = (v: number) => setX(Math.min(X_MAX, Math.max(X_MIN, v)));

  const etapes = [
    <p key="1"><strong>Domaine.</strong> La fonction ln est définie sur <Tex expr="]0\,;+\infty[" /> : il n&apos;existe aucun point de la courbe d&apos;abscisse négative ou nulle. L&apos;axe des ordonnées est une asymptote verticale.</p>,
    <p key="2"><strong>Deux points remarquables.</strong> <Tex expr="\ln 1=0" /> : la courbe passe par <Tex expr="(1\,;0)" />. Le nombre <Tex expr="e\approx2{,}718" /> est le réel tel que <Tex expr="\ln e=1" /> : la courbe passe par <Tex expr="(e\,;1)" />.</p>,
    <p key="3"><strong>Signe.</strong> ln est strictement croissante et <Tex expr="\ln 1=0" /> : si <Tex expr="0<x<1" />, <Tex expr="\ln x<0" /> ; si <Tex expr="x>1" />, <Tex expr="\ln x>0" />.</p>,
    <p key="4"><strong>Tangente.</strong> ln est dérivable sur <Tex expr="]0\,;+\infty[" /> et <Tex expr="(\ln x)'=\dfrac1x" />. La tangente en <Tex expr="x_0" /> a pour coefficient directeur <Tex expr="\dfrac1{x_0}" /> : elle est de plus en plus « plate » quand <Tex expr="x_0" /> grandit.</p>,
    <p key="5"><strong>Variations.</strong> <Tex expr="\dfrac1x>0" /> sur le domaine : ln est strictement croissante, de <Tex expr="-\infty" /> (en <Tex expr="0^{+}" />) à <Tex expr="+\infty" />.</p>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-sky-500 bg-sky-50">
        Déplace le point <strong>M(x ; ln x)</strong> sur la courbe de la fonction logarithme népérien. Observe le domaine, le signe de ln x, la tangente et ses variations.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="flex flex-wrap items-end gap-3">
          <Curseur etiquette={<>Abscisse <Tex expr="x" /> du point M</>} valeur={x} min={X_MIN} max={X_MAX} pas={0.05} onChange={place} decimales={2} />
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Valeurs remarquables">
          <span className="text-sm font-semibold text-fh-bleu">Valeurs remarquables :</span>
          <Pastille actif={estInvE} onClick={() => setX(1 / E)}><Tex expr="x=\dfrac1e" /></Pastille>
          <Pastille actif={estUn} onClick={() => setX(1)}><Tex expr="x=1" /></Pastille>
          <Pastille actif={estE} onClick={() => setX(E)}><Tex expr="x=e" /></Pastille>
          <Pastille actif={x === 2} onClick={() => setX(2)}><Tex expr="x=2" /></Pastille>
          <Pastille actif={x === 0.5} onClick={() => setX(0.5)}><Tex expr="x=0{,}5" /></Pastille>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Affichages">
          <Pastille actif={avecTangente} onClick={() => setAvecTangente((v) => !v)}>Tangente</Pastille>
          <Pastille actif={projections} onClick={() => setProjections((v) => !v)}>Projections sur les axes</Pastille>
          <Bouton onClick={() => { setX(depart); setAvecTangente(exemple === "tangente" || exemple === undefined); setProjections(true); }}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
        </div>

        <Courbe
          xmin={-1}
          xmax={11}
          ymin={-4}
          ymax={3.5}
          courbes={[{ f: Math.log, lo: 0, couleur: COUL.courbe, libelle: "y = ln x" }]}
          droites={[{ type: "v", v: 0, couleur: COUL.asymptote, libelle: "x = 0" }]}
          zones={[
            { a: 0, b: 1, couleur: COUL.negatif },
            { a: 1, b: Infinity, couleur: COUL.positif },
          ]}
          segments={projections ? [
            { x1: x, y1: 0, x2: x, y2: y, couleur: COUL.projection },
            { x1: 0, y1: y, x2: x, y2: y, couleur: COUL.projection },
          ] : []}
          tangente={avecTangente ? { x0: x, y0: y, pente: m, couleur: COUL.tangente } : undefined}
          points={[
            { x: 1, y: 0, couleur: COUL.remarquable, forme: "carre", libelle: "(1 ; 0)", dx: 8, dy: 20, taille: 5 },
            { x: E, y: 1, couleur: COUL.remarquable, forme: "carre", libelle: "(e ; 1)", dx: 8, dy: 20, taille: 5 },
            { x, y, couleur: COUL.point, libelle: `M(${nomX} ; ${nomY})`, dx: 10, dy: -12, taille: 7 },
          ]}
          etiquette={`Courbe de ln x avec le point M d'abscisse ${fmtNb(Number(x.toFixed(4)))} et d'ordonnée ${fmtNb(Number(y.toFixed(4)))}, les points (1 ; 0) et (e ; 1)${avecTangente ? " et la tangente en M" : ""}`}
          hauteur={380}
          onDeplacer={place}
        />
        <p className="text-xs text-fh-ardoise">
          <span className="font-bold text-rose-700">● M</span> mobile (fais-le glisser sur le graphique) · <span className="font-bold text-amber-700">■ points remarquables</span> · bande{" "}
          <span className="font-bold text-rose-700">rouge</span> : ln x &lt; 0, bande <span className="font-bold text-emerald-700">verte</span> : ln x &gt; 0.
        </p>

        <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Carte titre="Domaine">
            <Tex expr="D=]0\,;+\infty[" />
            <p className="mt-1 text-xs">x = {fmtNb(Number(x.toFixed(4)))} est dans D ✓</p>
          </Carte>
          <Carte titre="Coordonnées de M">
            <Tex expr={`M\\left(${estE ? "e" : estInvE ? "\\tfrac1e" : texN(Number(x.toFixed(4)))}\\,;\\,${texN(Number(y.toFixed(4)))}\\right)`} />
          </Carte>
          <Carte titre="Signe de ln x" ton={s === "negatif" ? "border-rose-300 bg-rose-50" : s === "positif" ? "border-emerald-300 bg-emerald-50" : "border-amber-300 bg-amber-50"}>
            {s === "negatif" && <><Tex expr="0<x<1" /> donc <Tex expr="\ln x<0" /></>}
            {s === "nul" && <><Tex expr="x=1" /> donc <Tex expr="\ln x=0" /></>}
            {s === "positif" && <><Tex expr="x>1" /> donc <Tex expr="\ln x>0" /></>}
          </Carte>
          <Carte titre="Tangente en M">
            <Tex expr={`f'(x)=\\dfrac1x=${estE ? "\\dfrac1e" : estInvE ? "e" : texN(Number(m.toFixed(4)))}`} />
            <div className="mt-1"><Tex expr={texTangente(t)} /></div>
          </Carte>
        </div>

        <div className="grid min-w-0 gap-3 md:grid-cols-2">
          <div className="min-w-0">
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-fh-bleu">Signe de ln x</p>
            <TableauVariations points={["0", "1", "+\\infty"]} signes={["-", "+"]} etiquetteSigne="\ln x" legende="Tableau de signes de ln x" actif={intervalle} />
          </div>
          <div className="min-w-0">
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-fh-bleu">Tableau de variations</p>
            <TableauVariations points={["0", "+\\infty"]} signes={["+"]} valeurs={["-\\infty", "+\\infty"]} etiquetteSigne="f'(x)" legende="Tableau de variations de ln" actif={0} />
          </div>
        </div>
        <Message type="info">
          Observation : le point semble monter de plus en plus lentement. Démontré : f′(x) = 1/x &gt; 0, donc ln est strictement croissante, et la pente 1/x tend vers 0 sans jamais s&apos;annuler.
        </Message>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <EtapesComprendre etapes={etapes} />
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={DEFIS.length}
          rendu={(i) => {
            const d = DEFIS[i];
            return (
              <>
                <QuestionChoix
                  numero={1}
                  enonce={d.q1.enonce}
                  options={d.q1.options.map((o) => ({ id: o.id, libelle: o.libelle }))}
                  bonne={d.q1.bonne}
                  explications={Object.fromEntries(d.q1.options.map((o) => [o.id, o.expl]))}
                  indices={[d.q1.indice]}
                  correction={<p>{d.q1.correction}</p>}
                />
                <QuestionTexte
                  numero={2}
                  enonce={d.q2.enonce}
                  placeholder={d.q2.placeholder}
                  verifier={verifNb(d.q2.attendu, <>Exact : {fmtNb(d.q2.attendu)}.</>, "Ce n'est pas la bonne valeur : reprends le calcul avec (ln x)′ = 1/x.")}
                  indices={[d.q2.indice]}
                  correction={<p>{d.q2.correction}</p>}
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        La courbe de <Tex expr="\ln" /> n&apos;existe que pour <Tex expr="x>0" />, passe par <Tex expr="(1\,;0)" /> et <Tex expr="(e\,;1)" />, est strictement croissante car <Tex expr="(\ln x)'=\dfrac1x>0" />, et son signe change en 1.
      </Conclusion>
    </div>
  );
}
