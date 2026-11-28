"use client";

import { useState } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { IDS_ERREUR, IDS_PROPRIETE, TITRES_PROPRIETE, conditionsPropriete, evaluerErreur, evaluerPropriete, fmtNb, texN, type IdErreur, type IdPropriete } from "@/lib/logarithme";
import { Bouton, Conclusion, Curseur, DefiBloc, Intro, Message, Pastille, QuestionChoix, QuestionTexte, Tex, Zone } from "@/components/labo-complexes/ui";
import { EtapesComprendre } from "@/components/labo-similitudes/commun";
import { Carte, Defile, verifNb } from "./commun";

const EXEMPLES: Record<string, { id: IdPropriete; erreur?: boolean }> = {
  produit: { id: "produit" },
  quotient: { id: "quotient" },
  inverse: { id: "inverse" },
  puissance: { id: "puissance" },
  racine: { id: "racine" },
  "erreur-somme": { id: "produit", erreur: true },
};

const NOMS: Record<IdPropriete, string> = { produit: "Produit", quotient: "Quotient", inverse: "Inverse", puissance: "Puissance", racine: "Racine carrée" };
const NOMS_ERREUR: Record<IdErreur, string> = {
  somme: "ln(a+b)",
  "produit-ln": "ln a × ln b",
  difference: "ln(a−b)",
  "quotient-ln": "ln a / ln b",
  "puissance-ln": "(ln a)ⁿ",
};

const DEFIS: Array<{
  q1: { enonce: string; options: Array<{ id: string; libelle: string; expl: string }>; bonne: string; indice: string; correction: string };
  q2: { enonce: string; placeholder: string; attendu: number; indice: string; correction: string };
}> = [
  {
    q1: {
      enonce: "Pour a > 0 et b > 0, ln 6 − ln 3 est égal à…",
      options: [
        { id: "a", libelle: "ln 2", expl: "Exact : ln 6 − ln 3 = ln(6/3) = ln 2." },
        { id: "b", libelle: "ln 3", expl: "Non : la différence de logarithmes est le logarithme du quotient 6/3 = 2." },
        { id: "c", libelle: "ln 9", expl: "Non : c'est ln 6 + ln 3 = ln 18 qui regroupe un produit, et 9 n'y apparaît pas." },
      ],
      bonne: "a",
      indice: "ln a − ln b = ln(a/b).",
      correction: "ln 6 − ln 3 = ln(6/3) = ln 2.",
    },
    q2: { enonce: "Parmi les trois égalités ln(ab) = ln a + ln b, ln(a+b) = ln a + ln b, ln(1/a) = −ln a, laquelle est fausse ? Écris son numéro (1, 2 ou 3).", placeholder: "ex. 2", attendu: 2, indice: "Teste avec a = 3 et b = 4 : ln 7 ≈ 1,95 mais ln 3 + ln 4 = ln 12 ≈ 2,48.", correction: "L'égalité 2 est fausse : ln(a+b) ≠ ln a + ln b en général. C'est le produit ab qui se transforme en somme." },
  },
  {
    q1: {
      enonce: "ln(√5) est égal à…",
      options: [
        { id: "a", libelle: "½ ln 5", expl: "Exact : ln(√a) = ½ ln a, car √a = a^(1/2)." },
        { id: "b", libelle: "2 ln 5", expl: "Non : c'est ln(5²) = ln 25 = 2 ln 5." },
        { id: "c", libelle: "√(ln 5)", expl: "Non : la racine ne « sort » pas du logarithme sous forme de racine." },
      ],
      bonne: "a",
      indice: "(√5)² = 5, donc 2 ln(√5) = ln 5.",
      correction: "ln 5 = ln((√5)²) = 2 ln(√5), donc ln(√5) = ½ ln 5.",
    },
    q2: { enonce: "Écris ln 8 sous la forme k × ln 2. Quelle est la valeur de k ?", placeholder: "ex. 3", attendu: 3, indice: "8 = 2^?", correction: "8 = 2³ donc ln 8 = 3 ln 2 : k = 3." },
  },
  {
    q1: {
      enonce: "Pour quelles valeurs de x l'expression ln(x − 2) est-elle définie ?",
      options: [
        { id: "a", libelle: "x > 2", expl: "Exact : il faut x − 2 > 0." },
        { id: "b", libelle: "x > 0", expl: "Non : la condition porte sur ce qui est dans le logarithme, x − 2." },
        { id: "c", libelle: "x ≠ 2", expl: "Non : pour x < 2, x − 2 est négatif et ln n'est pas défini." },
      ],
      bonne: "a",
      indice: "L'argument du logarithme doit être strictement positif.",
      correction: "ln(x − 2) existe ⇔ x − 2 > 0 ⇔ x > 2.",
    },
    q2: { enonce: "A = ln 18 − 2 ln 3 + ln 2. Écris A sous la forme k × ln 2 : quelle est la valeur de k ?", placeholder: "ex. 2", attendu: 2, indice: "2 ln 3 = ln 9. Regroupe ensuite.", correction: "A = ln 18 − ln 9 + ln 2 = ln(18/9) + ln 2 = ln 2 + ln 2 = 2 ln 2 : k = 2." },
  },
];

export default function SimProprietes({ exemple }: { exemple?: string } = {}) {
  const ex = (exemple !== undefined ? EXEMPLES[exemple] : undefined) ?? EXEMPLES.produit;
  const [id, setId] = useState<IdPropriete>(ex.id);
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [n, setN] = useState(3);
  const [erreur, setErreur] = useState<IdErreur>("somme");
  const [voirErreurs, setVoirErreurs] = useState(ex.erreur === true);

  const probleme = conditionsPropriete(id, a, b, n);
  const r = evaluerPropriete(id, a, b, n);
  const aUtilise = id === "produit" || id === "quotient";
  const err = evaluerErreur(erreur, a, b, n);

  const etapes = [
    <p key="1"><strong>Conditions.</strong> <Tex expr="\ln x" /> n&apos;existe que si <Tex expr="x>0" /> : on impose <Tex expr="a>0" /> (et <Tex expr="b>0" /> quand b intervient).</p>,
    <p key="2"><strong>Produit.</strong> <Tex expr="\ln(ab)=\ln a+\ln b" /> : le logarithme transforme un <em>produit</em> en <em>somme</em>. C&apos;est la propriété de base.</p>,
    <p key="3"><strong>Quotient et inverse.</strong> Comme <Tex expr="a=\dfrac ab\times b" />, on a <Tex expr="\ln a=\ln\dfrac ab+\ln b" /> d&apos;où <Tex expr="\ln\dfrac ab=\ln a-\ln b" />. Avec <Tex expr="a=1" /> et <Tex expr="\ln1=0" /> : <Tex expr="\ln\dfrac1b=-\ln b" />.</p>,
    <p key="4"><strong>Puissance.</strong> <Tex expr="\ln(a^{n})=n\ln a" /> : par récurrence, <Tex expr="\ln(a^{n+1})=\ln(a^{n}\times a)=\ln(a^{n})+\ln a" />.</p>,
    <p key="5"><strong>Racine.</strong> <Tex expr="\ln a=\ln\big((\sqrt a)^{2}\big)=2\ln\sqrt a" /> donc <Tex expr="\ln\sqrt a=\dfrac12\ln a" />.</p>,
    <p key="6"><strong>Attention aux fausses règles.</strong> Il n&apos;existe <em>aucune</em> formule simple pour <Tex expr="\ln(a+b)" /> ni pour <Tex expr="\ln(a-b)" />. Une égalité qui marche sur un exemple ne prouve rien (voir la zone « erreurs classiques »).</p>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-fuchsia-500 bg-fuchsia-50">
        Choisis une propriété, modifie <strong>a</strong>, <strong>b</strong> et <strong>n</strong> (dans le respect des conditions de définition) et compare les deux membres de l&apos;égalité.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choix de la propriété">
          {IDS_PROPRIETE.map((pid) => (
            <Pastille key={pid} actif={id === pid} onClick={() => setId(pid)}>
              {NOMS[pid]}
            </Pastille>
          ))}
        </div>
        <Defile className="rounded-xl border border-fuchsia-200 bg-white p-3 text-center">
          <Tex bloc expr={TITRES_PROPRIETE[id]} />
        </Defile>
        <div className="flex flex-wrap items-end gap-3">
          <Curseur etiquette={<>Valeur de <Tex expr="a" /> (a &gt; 0)</>} valeur={a} min={0.1} max={20} pas={0.1} onChange={(v) => setA(Math.max(0.1, v))} decimales={1} />
          {aUtilise && <Curseur etiquette={<>Valeur de <Tex expr="b" /> (b &gt; 0)</>} valeur={b} min={0.1} max={20} pas={0.1} onChange={(v) => setB(Math.max(0.1, v))} decimales={1} />}
          {id === "puissance" && <Curseur etiquette={<>Exposant <Tex expr="n" /> (entier)</>} valeur={n} min={-5} max={8} pas={1} onChange={(v) => setN(Math.round(v))} decimales={0} />}
          <Bouton onClick={() => { setA(2); setB(3); setN(3); setId(ex.id); }}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
        </div>

        <Message type={probleme ? "erreur" : "ok"}>
          {probleme ? <>Hors domaine : {probleme}</> : <>Conditions de définition respectées : <Tex expr={aUtilise ? "a>0\\text{ et }b>0" : id === "puissance" ? "a>0,\\ n\\in\\mathbb Z" : "a>0"} />.</>}
        </Message>

        {r.valide && (
          <div className="grid min-w-0 gap-3 md:grid-cols-2" aria-live="polite">
            <Carte titre="Membre de gauche" ton="border-sky-300 bg-sky-50">
              <Tex bloc expr={`${r.texGauche}\\approx${texN(Number(r.gauche.toFixed(4)))}`} />
            </Carte>
            <Carte titre="Membre de droite" ton="border-orange-300 bg-orange-50">
              <Tex bloc expr={`${r.texDroite}\\approx${texN(Number(r.droite.toFixed(4)))}`} />
            </Carte>
            <div className="min-w-0 rounded-xl border border-fh-sable bg-white p-3 md:col-span-2">
              <p className="text-xs font-bold uppercase tracking-wide text-fh-bleu">Calculs détaillés</p>
              {r.etapes.map((e, i) => (
                <Defile key={i}>
                  <Tex bloc expr={e} />
                </Defile>
              ))}
              <p className={`text-sm font-semibold ${r.egal ? "text-emerald-700" : "text-rose-700"}`}>
                {r.egal ? "✓ Les deux membres sont égaux (aux arrondis près), pour toutes les valeurs permises : c'est une propriété démontrée du cours." : "Les deux membres diffèrent."}
              </p>
            </div>
          </div>
        )}

        <div className="min-w-0 rounded-xl border border-rose-300 bg-rose-50 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wide text-rose-900">Erreurs classiques</p>
            <Pastille actif={voirErreurs} onClick={() => setVoirErreurs((v) => !v)}>{voirErreurs ? "Masquer" : "Afficher"}</Pastille>
          </div>
          {voirErreurs && (
            <div className="mt-2 flex flex-col gap-2">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Choix de l'erreur classique">
                {IDS_ERREUR.map((eid) => (
                  <Pastille key={eid} actif={erreur === eid} onClick={() => setErreur(eid)}>{NOMS_ERREUR[eid]}</Pastille>
                ))}
              </div>
              <p className="text-sm text-fh-ardoise">Égalité <strong>fausse</strong> en général : <Tex expr={err.texFausse} /></p>
              {err.defini ? (
                <>
                  <Tex bloc expr={`${err.texGauche}\\approx${texN(Number(err.gauche.toFixed(4)))}\\qquad\\text{et}\\qquad ${err.texDroite}\\approx${texN(Number(err.droite.toFixed(4)))}`} />
                  {err.coincide ? (
                    <Message type="info">Ici les deux nombres coïncident par hasard. Une égalité vérifiée sur un exemple ne prouve pas une formule : change a et b pour voir qu&apos;elle est fausse en général.</Message>
                  ) : (
                    <Message type="erreur">Les deux nombres sont différents : l&apos;« égalité » est fausse. La règle correcte est <Tex expr={err.texVraie} />.</Message>
                  )}
                </>
              ) : (
                <Message type="info">Avec ces valeurs, l&apos;une des expressions n&apos;est pas définie ({fmtNb(err.gauche)} ; {fmtNb(err.droite)}). Change a, b ou n. La règle correcte est <Tex expr={err.texVraie} />.</Message>
              )}
            </div>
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
                  verifier={verifNb(d.q2.attendu, <>Exact : {fmtNb(d.q2.attendu)}.</>, "Pas tout à fait : revois les propriétés du logarithme d'un produit, d'un quotient et d'une puissance.")}
                  indices={[d.q2.indice]}
                  correction={<p>{d.q2.correction}</p>}
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        Le logarithme transforme les <strong>produits en sommes</strong> : <Tex expr="\ln(ab)=\ln a+\ln b" />, et en découlent le quotient, l&apos;inverse, la puissance et la racine. En revanche <Tex expr="\ln(a+b)\neq\ln a+\ln b" /> en général.
      </Conclusion>
    </div>
  );
}
