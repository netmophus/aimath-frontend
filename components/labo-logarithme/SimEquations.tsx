"use client";

import { useState } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { PARAMS_EQUATION, contient, fmtNb, resoudre, texN, verifieNumeriquement, type IdEquation } from "@/lib/logarithme";
import { Bouton, Conclusion, Curseur, DefiBloc, Intro, Message, Pastille, QuestionChoix, QuestionTexte, Tex, Zone } from "@/components/labo-complexes/ui";
import { EtapesComprendre } from "@/components/labo-similitudes/commun";
import { COUL, Carte, Courbe, Defile, verifNb } from "./commun";

const EXEMPLES: Record<string, IdEquation> = {
  "ln-egal-k": "ln-egal-k",
  "ln-superieur-k": "ln-superieur-k",
  "ln-inferieur-k": "ln-inferieur-k",
  "produit-ln": "produit-ln",
  "inegalite-ln": "inegalite-ln",
};

const LIBELLES: Record<IdEquation, string> = {
  "ln-egal-k": "ln x = k",
  "ln-superieur-k": "ln x > k",
  "ln-inferieur-k": "ln x < k",
  "produit-ln": "ln(x−1)+ln(x+1)=ln c",
  "inegalite-ln": "ln(2x−1) ≥ ln(x+m)",
};

const AVEC_E: IdEquation[] = ["ln-egal-k", "ln-superieur-k", "ln-inferieur-k"];
const SANS_E: IdEquation[] = ["produit-ln", "inegalite-ln"];

const DEFIS: Array<{
  q1: { enonce: string; placeholder: string; attendu: number; indice: string; correction: string };
  q2: { enonce: string; options: Array<{ id: string; libelle: string; expl: string }>; bonne: string; indice: string; correction: string };
}> = [
  {
    q1: { enonce: "Résous ln(x − 2) = 0. Quelle est la solution x ?", placeholder: "ex. 3", attendu: 3, indice: "ln 1 = 0 : que doit valoir x − 2 ? Vérifie le domaine x > 2.", correction: "Domaine : x > 2. ln(x−2) = 0 = ln 1 ⇔ x − 2 = 1 ⇔ x = 3, et 3 > 2 convient." },
    q2: {
      enonce: "Quel est le domaine de l'équation ln(x−1) + ln(x+1) = ln 8 ?",
      options: [
        { id: "a", libelle: "x > 1", expl: "Exact : il faut x − 1 > 0 ET x + 1 > 0, donc x > 1." },
        { id: "b", libelle: "x > −1", expl: "Non : x + 1 > 0 ne suffit pas, il faut aussi x − 1 > 0." },
        { id: "c", libelle: "x ≠ 1 et x ≠ −1", expl: "Non : une condition de signe, pas de non-annulation." },
      ],
      bonne: "a",
      indice: "Chaque logarithme impose une condition ; elles doivent être vraies en même temps.",
      correction: "x − 1 > 0 et x + 1 > 0 ⇔ x > 1 et x > −1 ⇔ x > 1.",
    },
  },
  {
    q1: { enonce: "Résous ln(x + 1) = ln 5. Quelle est la solution x ?", placeholder: "ex. 4", attendu: 4, indice: "ln est injective : ln A = ln B ⇔ A = B (avec A, B > 0).", correction: "Domaine x > −1. ln(x+1) = ln 5 ⇔ x + 1 = 5 ⇔ x = 4." },
    q2: {
      enonce: "Pour ln(x−1) + ln(x+1) = ln 8, on trouve x² = 9. La valeur x = −3 est-elle solution ?",
      options: [
        { id: "a", libelle: "Non : elle n'est pas dans le domaine x > 1", expl: "Exact : ln(−3 − 1) n'existe pas. Il faut toujours vérifier dans le domaine." },
        { id: "b", libelle: "Oui, car (−3)² = 9", expl: "Non : x² = 9 est une conséquence, pas une équivalence : −3 est une solution étrangère." },
        { id: "c", libelle: "Oui, car ln est une fonction paire", expl: "Non : ln n'est pas définie pour les réels négatifs." },
      ],
      bonne: "a",
      indice: "Compare −3 au domaine ]1 ; +∞[.",
      correction: "−3 < 1 : hors du domaine, donc rejetée. Seule x = 3 est solution.",
    },
  },
  {
    q1: { enonce: "Résous ln(3x − 2) ≥ ln(x + 4). L'ensemble solution est [b ; +∞[ : quelle est la valeur de b ?", placeholder: "ex. 3", attendu: 3, indice: "ln est croissante : conserve le sens de l'inégalité. Domaine : x > 2/3.", correction: "3x − 2 ≥ x + 4 ⇔ 2x ≥ 6 ⇔ x ≥ 3. Avec x > 2/3 : S = [3 ; +∞[." },
    q2: {
      enonce: "L'inéquation ln x < 0 a pour ensemble solution…",
      options: [
        { id: "a", libelle: "]0 ; 1[", expl: "Exact : ln x < 0 = ln 1 ⇔ x < 1, avec x > 0." },
        { id: "b", libelle: "]−∞ ; 1[", expl: "Non : il faut aussi x > 0 (domaine)." },
        { id: "c", libelle: "]1 ; +∞[", expl: "Non : pour x > 1, ln x est positif." },
      ],
      bonne: "a",
      indice: "ln 1 = 0 et ln est croissante. N'oublie pas le domaine.",
      correction: "ln x < ln 1 ⇔ x < 1 et x > 0 : S = ]0 ; 1[.",
    },
  },
];

export default function SimEquations({ exemple }: { exemple?: string } = {}) {
  const depart = (exemple !== undefined ? EXEMPLES[exemple] : undefined) ?? "ln-egal-k";
  const [id, setId] = useState<IdEquation>(depart);
  const [param, setParam] = useState(PARAMS_EQUATION[depart].defaut);
  const P = PARAMS_EQUATION[id];
  const r = resoudre(id, param);
  const estEq = r.relation === "=";
  const avecE = AVEC_E.includes(id);

  const choisir = (nid: IdEquation) => {
    setId(nid);
    setParam(PARAMS_EQUATION[nid].defaut);
  };

  const dom = r.domaine;
  const f = r.fenetre;
  const zones = r.solution
    ? [{ a: Math.max(r.solution.lo, f.xmin), b: Math.min(r.solution.hi, f.xmax), couleur: COUL.positif }]
    : [];
  const pts = (estEq ? r.solutions : id === "inegalite-ln" ? [r.solution!.lo] : [r.solution!.lo > 0 ? r.solution!.lo : r.solution!.hi]).map((s) => ({ x: s, y: r.g(s) }));
  const droiteH = id === "produit-ln" || avecE;
  const courbeG = { f: r.g, lo: dom.lo, couleur: COUL.courbe, libelle: `y = ${r.texG.replace(/\\ln/g, "ln")}`.replace(/\\/g, "") };
  const courbeH = droiteH
    ? null
    : { f: r.h, lo: id === "inegalite-ln" ? -param : 0, couleur: COUL.courbe2, libelle: `y = ln(x+${param})` };
  const yH = r.h(1);

  const etapes = r.etapes.map((e, i) => (
    <Defile key={i}>
      <Tex bloc expr={e} />
    </Defile>
  ));

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-indigo-500 bg-indigo-50">
        Résous graphiquement et algébriquement des équations et inéquations logarithmiques. Commence <strong>toujours par le domaine</strong> et termine <strong>toujours par la vérification</strong>.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Problèmes sans exponentielle">
            <span className="text-xs font-bold uppercase tracking-wide text-fh-bleu">Sans exponentielle :</span>
            {SANS_E.map((eid) => (
              <Pastille key={eid} actif={id === eid} onClick={() => choisir(eid)}>{LIBELLES[eid]}</Pastille>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Problèmes avec la notation puissance de e">
            <span className="text-xs font-bold uppercase tracking-wide text-fh-bleu">Avec la notation eᵏ :</span>
            {AVEC_E.map((eid) => (
              <Pastille key={eid} actif={id === eid} onClick={() => choisir(eid)}>{LIBELLES[eid]}</Pastille>
            ))}
          </div>
        </div>
        {avecE && (
          <Message type="info">
            Activité isolée : ici <Tex expr="k" /> est un <strong>entier</strong> et <Tex expr="e^{k}" /> désigne une puissance entière du nombre <Tex expr="e" /> (<Tex expr="\ln e=1" />), avec <Tex expr="\ln(e^{k})=k\ln e=k" /> d&apos;après la propriété de la puissance. Aucune connaissance de la fonction exponentielle n&apos;est nécessaire ; les valeurs non entières de k relèvent du chapitre sur l&apos;exponentielle.
          </Message>
        )}

        <Defile className="rounded-xl border border-indigo-200 bg-white p-3 text-center">
          <Tex bloc expr={r.texEnonce} />
        </Defile>

        {P.valeurs ? (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Valeur du paramètre">
            <span className="text-sm font-semibold text-fh-bleu">{id === "produit-ln" ? <>Valeur de <Tex expr="c" /> :</> : <>Valeur de <Tex expr="m" /> :</>}</span>
            {P.valeurs.map((v) => (
              <Pastille key={v} actif={param === v} onClick={() => setParam(v)}>{v}</Pastille>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-end gap-3">
            <Curseur etiquette={<>Entier <Tex expr="k" /></>} valeur={param} min={P.min} max={P.max} pas={1} onChange={(v) => setParam(Math.round(v))} decimales={0} />
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Bouton onClick={() => { setId(depart); setParam(PARAMS_EQUATION[depart].defaut); }}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
        </div>

        <div className="grid min-w-0 gap-3 md:grid-cols-2">
          <Carte titre="Étape 1 · Domaine de définition" ton="border-sky-300 bg-sky-50">
            <Tex bloc expr={r.texCondition} />
            <Tex expr={`D=${dom.hi === Infinity ? `]${texN(dom.lo)}\\,;+\\infty[` : ""}`} />
          </Carte>
          <Carte titre={estEq ? "Solution(s)" : "Ensemble solution"} ton="border-emerald-300 bg-emerald-50">
            <Tex bloc expr={r.texSolution} />
            {estEq && r.solutions.length > 0 && <p className="text-xs">Valeur approchée : x ≈ {fmtNb(Number(r.solutions[0].toPrecision(5)))}</p>}
          </Carte>
        </div>

        <Courbe
          xmin={f.xmin}
          xmax={f.xmax}
          ymin={f.ymin}
          ymax={f.ymax}
          courbes={[courbeG, ...(courbeH ? [courbeH] : [])]}
          droites={[
            { type: "v", v: dom.lo, couleur: COUL.asymptote, libelle: `x = ${fmtNb(dom.lo)} (borne du domaine)` },
            ...(droiteH ? [{ type: "h" as const, v: yH, couleur: COUL.courbe2, libelle: `y = ${id === "produit-ln" ? `ln ${param}` : param}` }] : []),
          ]}
          zones={zones}
          segments={pts.map((p) => ({ x1: p.x, y1: 0, x2: p.x, y2: p.y, couleur: COUL.projection }))}
          points={pts.map((p) => ({ x: p.x, y: p.y, couleur: COUL.point, libelle: estEq ? `x = ${fmtNb(Number(p.x.toPrecision(4)))}` : `borne ${fmtNb(Number(p.x.toPrecision(4)))}`, dx: 10, dy: -12, taille: 6.5 }))}
          etiquette={`Courbes des deux membres de ${r.texEnonce.replace(/\\[a-z]+/g, "")} ; ${estEq ? "intersection" : "intervalle solution"} marqué`}
          hauteur={360}
        />
        <p className="text-xs text-fh-ardoise">
          <span className="font-bold text-indigo-800">— membre de gauche</span> · <span className="font-bold text-orange-700">— membre de droite</span> · <span className="font-bold text-rose-700">● intersection</span>
          {!estEq && <> · <span className="font-bold text-emerald-700">bande verte : intervalle solution</span></>}
        </p>

        <div className="min-w-0">
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-fh-bleu">Dernière étape · Vérification</p>
          <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-fh-sable bg-white">
            <table className="w-full min-w-[26rem] border-collapse text-center text-sm">
              <caption className="sr-only">Vérification numérique des candidats et points de test</caption>
              <thead className="bg-fh-accent text-xs text-fh-bleu">
                <tr>
                  <th scope="col" className="px-2 py-2"><Tex expr="x" /></th>
                  <th scope="col" className="px-2 py-2">dans le domaine ?</th>
                  <th scope="col" className="px-2 py-2">gauche</th>
                  <th scope="col" className="px-2 py-2">droite</th>
                  <th scope="col" className="px-2 py-2">{estEq ? "égalité ?" : "inégalité vraie ?"}</th>
                </tr>
              </thead>
              <tbody>
                {r.candidats.map((c, i) => {
                  const dedans = contient(dom, c.x);
                  const ok = verifieNumeriquement(r, c.x);
                  return (
                    <tr key={i} className="border-t border-fh-sable/60">
                      <th scope="row" className="px-2 py-1"><Tex expr={c.tex} /> <span className="text-xs font-normal opacity-80">({fmtNb(Number(c.x.toPrecision(4)))})</span></th>
                      <td className={`px-2 py-1 ${dedans ? "text-emerald-700" : "text-rose-700"}`}>{dedans ? "✓ oui" : "✗ non"}</td>
                      <td className="px-2 py-1">{dedans ? fmtNb(Number(r.g(c.x).toPrecision(5))) : "non défini"}</td>
                      <td className="px-2 py-1">{dedans ? fmtNb(Number(r.h(c.x).toPrecision(5))) : "non défini"}</td>
                      <td className={`px-2 py-1 font-semibold ${ok ? "text-emerald-700" : "text-rose-700"}`}>{ok ? "✓ oui" : "✗ non"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-1 text-xs text-fh-ardoise">{c0(r.candidats.map((c) => c.raison))}</p>
        </div>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <EtapesComprendre key={`${id}-${param}`} etapes={etapes} />
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={DEFIS.length}
          rendu={(i) => {
            const d = DEFIS[i];
            return (
              <>
                <QuestionTexte
                  numero={1}
                  enonce={d.q1.enonce}
                  placeholder={d.q1.placeholder}
                  verifier={verifNb(d.q1.attendu, <>Exact : {fmtNb(d.q1.attendu)}.</>, "Pas tout à fait : détermine d'abord le domaine, résous, puis vérifie que la valeur y appartient.")}
                  indices={[d.q1.indice]}
                  correction={<p>{d.q1.correction}</p>}
                />
                <QuestionChoix
                  numero={2}
                  enonce={d.q2.enonce}
                  options={d.q2.options.map((o) => ({ id: o.id, libelle: o.libelle }))}
                  bonne={d.q2.bonne}
                  explications={Object.fromEntries(d.q2.options.map((o) => [o.id, o.expl]))}
                  indices={[d.q2.indice]}
                  correction={<p>{d.q2.correction}</p>}
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        Méthode : <strong>1.</strong> domaine ; <strong>2.</strong> transformer avec les propriétés de ln ; <strong>3.</strong> utiliser que ln est strictement croissante (<Tex expr="\ln A=\ln B\iff A=B" />, <Tex expr="\ln A\geq\ln B\iff A\geq B" />) ; <strong>4.</strong> croiser avec le domaine ; <strong>5.</strong> vérifier.
      </Conclusion>
    </div>
  );
}

const c0 = (raisons: string[]) => `Lecture : ${raisons.join(" · ")}.`;
