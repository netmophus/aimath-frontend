"use client";

import { useState, type ReactNode } from "react";

import {
  BORNE_AB,
  BORNE_CHASSE_MAX,
  BORNE_P,
  COMPOSES_SUGGERES,
  EXEMPLES_EUCLIDE,
  analyseEuclide,
  chasseContreExemples,
  etapesEuclide,
  explicationPartage,
  genererDefiEuclide,
  lienLemme,
  lireFacteur,
  lireP,
  partageFacteurs,
  presetEuclide,
  texFacteurs,
  tableauDivisibilite,
  verifierDefiEuclide,
  versLectureEntier,
} from "@/lib/laboArith/npeuclide";
import { lireNombre } from "@/lib/laboArith/npdiviseurs";
import {
  BarreOutils,
  Bouton,
  ChampEntier,
  Curseur,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  Message,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  Zone,
  ZoneEtapes,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiEuclide(graine: number): DefiGenere {
  const d = genererDefiEuclide(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiEuclide(d, rep) };
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\s.]/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

function verifMots(acceptes: string[], bon: ReactNode, mauvais: ReactNode): GuideDef["verifier"] {
  return (saisie) => {
    if (saisie.trim() === "") return { ok: false, message: "Écris une réponse avant de vérifier.", saisieInvalide: true };
    return acceptes.includes(norm(saisie)) ? { ok: true, message: bon } : { ok: false, message: mauvais };
  };
}

export default function ExpNpEuclide({ exemple }: { exemple?: string }) {
  const initial = presetEuclide(exemple);
  const [tP, setTP] = useState(String(initial.p));
  const [tA, setTA] = useState(String(initial.a));
  const [tB, setTB] = useState(String(initial.b));
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [chasse, setChasse] = useState(false);
  const [borne, setBorne] = useState(30);
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_EUCLIDE.some((e) => e.id === exemple) ? exemple : null);

  const lp = lireP(tP);
  const la = lireFacteur(tA);
  const lb = lireFacteur(tB);
  const valide = lp.ok && la.ok && lb.ok;
  const p = lp.ok ? lp.valeur : initial.p;
  const a = la.ok ? la.valeur : initial.a;
  const b = lb.ok ? lb.valeur : initial.b;

  const an = analyseEuclide(p, a, b);
  const etapes = etapesEuclide(p, a, b);
  const nbEt = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const lecture = useLecture(nbEt, courante, (k) => setEtape(k), vitesse);
  const tableau = tableauDivisibilite(p, a, b);
  const partage = partageFacteurs(p, a, b);
  const resChasse = chasse ? chasseContreExemples(p, borne) : null;

  const appliquer = (pp: number, aa: number, bb: number, id: string | null, ouvrirChasse = false) => {
    lecture.arreter();
    setTP(String(pp));
    setTA(String(aa));
    setTB(String(bb));
    setEtape(null);
    setChasse(ouvrirChasse);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    const pr = exempleActif ? presetEuclide(exempleActif) : initial;
    appliquer(pr.p, pr.a, pr.b, exempleActif);
    setBorne(30);
  };
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, k)));
  };
  const chargerCouple = (aa: number, bb: number) => {
    lecture.arreter();
    setTA(String(aa));
    setTB(String(bb));
    setEtape(null);
    setExempleActif(null);
  };
  const saisir = (setter: (v: string) => void) => (v: string) => {
    lecture.arreter();
    setter(v);
    setEtape(null);
    setChasse(false);
    setExempleActif(null);
  };

  const guides: GuideDef[] = [
    {
      id: "lemme",
      titre: "Le lemme en action : 7 | 6 × 14",
      consigne: <>Règle p = 7, a = 6, b = 14 et avance jusqu&apos;à la dernière étape.</>,
      essayer: () => appliquer(7, 6, 14, "e7-6-14"),
      question: <>7 est premier et divise 6 × 14 = 84. Lequel des deux facteurs 6 et 14 est un multiple de 7 ?</>,
      verifier: verifMots(["14", "b"], <>Oui : 14 = 7 × 2, alors que 6 n&apos;est pas multiple de 7.</>, "Teste la division de chacun des facteurs par 7."),
      reponse: <>7 divise 84 = 6 × 14. Comme 7 est premier, le lemme d&apos;Euclide dit que 7 divise 6 ou 14 : c&apos;est 14 = 7 × 2. Le facteur 7 ne peut pas se « couper » entre a et b.</>,
    },
    {
      id: "contre",
      titre: "Contre-exemple : 6 | 3 × 4",
      consigne: <>Règle p = 6, a = 3, b = 4 : 6 est composé.</>,
      essayer: () => appliquer(6, 3, 4, "e6-3-4"),
      question: <>6 divise 3 × 4 = 12. 6 divise-t-il 3 ? 6 divise-t-il 4 ? (réponds par « oui » ou « non » pour les deux)</>,
      verifier: verifMots(["non", "aucun", "nonetnon", "non,non", "non;non", "nonnon"], <>Oui, c&apos;est bien un contre-exemple : 6 ne divise ni 3 ni 4.</>, "Divise 3 puis 4 par 6 : y a-t-il un reste ?"),
      reponse: <>6 = 2 × 3. Le facteur 3 de 6 vient de a = 3, le facteur 2 vient de b = 4 = 2². Le produit contient 2 et 3, donc 6 divise 12, mais ni a ni b ne contient les deux : 6 ne divise ni 3 ni 4. Le lemme d&apos;Euclide est faux pour les nombres composés.</>,
    },
    {
      id: "cinq",
      titre: "p = 5 : 5 | 12 × 35",
      consigne: <>Règle p = 5, a = 12, b = 35.</>,
      essayer: () => appliquer(5, 12, 35, "e5-12-35"),
      question: <>Quel facteur est multiple de 5 ? Que dit le tableau pour 12 ?</>,
      verifier: verifMots(["35", "b"], <>Oui : 35 = 5 × 7 ; 12 laisse le reste 2 dans la division par 5.</>, "Regarde les restes dans la division par 5."),
      reponse: <>5 divise 12 × 35 = 420 et 5 est premier, donc 5 divise 12 ou 35. 12 = 2² × 3 ne contient pas le facteur 5, 35 = 5 × 7 le contient.</>,
    },
    {
      id: "chasse",
      titre: "Chasse au contre-exemple avec p = 12",
      consigne: <>Règle p = 12 et lance la chasse jusqu&apos;à N = 30.</>,
      essayer: () => {
        appliquer(12, 4, 9, "e12-4-9", true);
        setBorne(30);
      },
      question: <>Combien de couples (a, b) avec 1 ≤ a ≤ b ≤ 30 trouve-t-on ? (compte-les dans la liste)</>,
      verifier: (saisie) => {
        const l = lireNombre(saisie);
        if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
        const total = chasseContreExemples(12, 30).total;
        return l.valeur === total ? { ok: true, message: <>Oui : {total} couples.</> } : { ok: false, message: "Recompte la liste affichée." };
      },
      reponse: <>La liste contient {chasseContreExemples(12, 30).total} couples. Dans chacun, les facteurs 4 = 2² et 3 de 12 sont répartis entre a et b : par exemple 4 × 9 (le 4 vient de a, le 3 vient de b).</>,
    },
    {
      id: "premier-vide",
      titre: "La chasse échoue pour p premier",
      consigne: <>Règle p = 7 et lance la chasse jusqu&apos;à N = 60.</>,
      essayer: () => {
        appliquer(7, 6, 14, "e7-6-14", true);
        setBorne(60);
      },
      question: <>Combien de contre-exemples trouve-t-on avec p = 7 premier ?</>,
      verifier: (saisie) => {
        const l = lireNombre(saisie);
        if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
        return l.valeur === 0 ? { ok: true, message: <>Oui : aucun.</> } : { ok: false, message: "Regarde le message de la chasse : combien de couples s'affichent ?" };
      },
      reponse: <>Aucun : c&apos;est le lemme d&apos;Euclide. Ces essais jusqu&apos;à 60 l&apos;illustrent ; ils ne remplacent pas la démonstration (Dém. 8), qui vaut pour tous les entiers.</>,
    },
    {
      id: "zero",
      titre: "Un facteur nul",
      consigne: <>Règle p = 7, a = 0, b = 5.</>,
      essayer: () => appliquer(7, 0, 5, "e7-0-5"),
      question: <>7 divise-t-il 0 ? (oui ou non)</>,
      verifier: verifMots(["oui"], <>Oui : 0 = 7 × 0.</>, "0 = 7 × 0 : qu'en conclus-tu ?"),
      reponse: <>Tout entier non nul divise 0 (0 = p × 0). Donc 7 | 0 × 5 et 7 | a : l&apos;implication est vérifiée, mais ce cas n&apos;apprend rien sur les facteurs premiers.</>,
    },
  ];

  const statut = (ok: boolean) => (ok ? { couleur: Palette.vert, symbole: "✓" } : { couleur: Palette.rose, symbole: "✗" });

  return (
    <PanneauExperience
      titre="Lemme d'Euclide : p divise ab"
      observe={`Tu choisis p, a et b. Tu compares « p divise ab » avec « p divise a » et « p divise b ». Pour p premier, p | ab entraîne p | a ou p | b. Pour p composé, tu cherches des contre-exemples comme 6 | 3×4. Valeurs : 2 ≤ p ≤ ${BORNE_P}, |a| et |b| ≤ ${BORNE_AB}.`}
      exemples={<ExemplesPredefinis exemples={EXEMPLES_EUCLIDE} actif={exempleActif} onChoisir={(id) => { const e = presetEuclide(id); appliquer(e.p, e.a, e.b, id); }} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={valide ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={valide ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        valide ? (
          <>
            <Resultats>
              <p className="m-0 leading-relaxed">
                <strong style={{ color: Palette.orange }}>ab = {an.produit.toLocaleString("fr-FR")}</strong>. {p} est {an.pPremier ? "premier" : "composé"}.{" "}
                {an.facteurNul ? "Un facteur est nul : " : ""}
                {lienLemme(p, a, b)}
              </p>
              {!an.pPremier && !an.facteurNul && <p className="m-0 text-sm leading-relaxed">{explicationPartage(p, a, b)}</p>}
              <p className="m-0 rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-fh-ardoise">
                Ces exemples illustrent le lemme d&apos;Euclide ; ils ne remplacent pas sa démonstration (Dém. 8), qui vaut pour tous les entiers et pas seulement pour ceux que tu testes.
              </p>
            </Resultats>
            <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.texte }))} courante={courante} onChoisir={aller} titre="Étapes de l'expérience" />
          </>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiEuclide} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.orange }}>
          <ChampEntier etiquette={`Nombre p (2 à ${BORNE_P}, premier ou non)`} valeur={tP} onChange={saisir(setTP)} lecture={versLectureEntier(lp)} />
        </div>
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette={`Entier a (|a| ≤ ${BORNE_AB})`} valeur={tA} onChange={saisir(setTA)} lecture={versLectureEntier(la)} />
        </div>
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
          <ChampEntier etiquette={`Entier b (|b| ≤ ${BORNE_AB})`} valeur={tB} onChange={saisir(setTB)} lecture={versLectureEntier(lb)} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Remplacer p par un nombre composé">
        <span className="text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Remplacer p par un composé</span>
        {COMPOSES_SUGGERES.map((c) => (
          <Bouton key={c} onClick={() => saisir(setTP)(String(c))} variante={p === c ? "plein" : "contour"}>
            p = {c}
          </Bouton>
        ))}
      </div>
      {!valide && <Message type="erreur">Corrige les champs en rouge : l&apos;affichage garde les dernières valeurs valides.</Message>}

      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3" aria-label="Produit et nature de p">
        <div className="rounded-xl border-2 border-orange-300 bg-orange-50 px-3 py-2">
          <p className="m-0 text-xs font-bold uppercase text-fh-ardoise/70">Produit</p>
          {courante >= 0 && <Tex expr={`${a}\\times ${b < 0 ? `(${b})` : b}=${an.produit}`} />}
        </div>
        <div className="rounded-xl border-2 px-3 py-2" style={{ borderColor: an.pPremier ? Palette.vert : Palette.ambre, background: an.pPremier ? "#ecfdf5" : "#fffbeb" }}>
          <p className="m-0 text-xs font-bold uppercase text-fh-ardoise/70">Nature de p</p>
          <p className="m-0 text-sm font-bold" style={{ color: an.pPremier ? Palette.vert : Palette.ambre }}>
            {an.pPremier ? "✓ p est premier : le lemme s'applique" : "▲ p est composé : le lemme ne s'applique pas"}
          </p>
        </div>
        <div className="rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2">
          <p className="m-0 text-xs font-bold uppercase text-fh-ardoise/70">Facteurs nuls</p>
          <p className="m-0 text-sm text-fh-ardoise">{an.facteurNul ? "a ou b vaut 0 : tout p divise 0, cas à part (voir ci-dessous)." : "Aucun : a et b ont une décomposition en facteurs premiers."}</p>
        </div>
      </div>

      {an.facteurNul && (
        <Message type="info">
          {a === 0 && b === 0 ? "a et b valent 0" : a === 0 ? "a vaut 0" : "b vaut 0"} : ab = 0, et tout entier p divise 0 (0 = p × 0). Donc p | ab, et p divise aussi le facteur nul : l&apos;implication « p | ab ⇒ p | a ou p | b » est vraie, sans rien montrer sur les facteurs premiers. 0 n&apos;a pas de décomposition en facteurs premiers.
        </Message>
      )}

      {courante >= 1 && (
        <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
          <table className="w-full min-w-[420px] border-collapse text-center text-sm" aria-label="Facteurs premiers de p, a et b">
            <caption className="px-2 py-1 text-left text-xs text-fh-ardoise/70">Décompositions en facteurs premiers (p, puis a et b non nuls).</caption>
            <tbody>
              {[
                { nom: "p", n: p, couleur: Palette.orange },
                { nom: "a", n: a, couleur: Palette.bleu },
                { nom: "b", n: b, couleur: Palette.violet },
              ].map((l) => (
                <tr key={l.nom} className="border-t border-sky-100">
                  <th scope="row" className="!bg-transparent px-2 py-1.5" style={{ color: l.couleur }}>
                    {l.nom} = {l.n}
                  </th>
                  <td className="px-2 py-1.5 text-left">{l.n === 0 ? <span className="text-fh-ardoise">pas de décomposition (0)</span> : <Tex expr={texFacteurs(l.n)} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {courante >= 2 && !an.facteurNul && (
        <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
          <table className="w-full min-w-[420px] border-collapse text-center text-sm" aria-label="Présence des facteurs de p dans a et dans b">
            <caption className="px-2 py-1 text-left text-xs text-fh-ardoise/70">Chaque premier q de p : exposant dans p, dans a, dans b, et total. p | ab exige total ≥ exposant dans p.</caption>
            <thead>
              <tr className="text-fh-bleu">
                <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">q</th>
                <th scope="col" className="!bg-sky-100 px-2 py-1.5" style={{ color: Palette.orange }}>dans p</th>
                <th scope="col" className="!bg-sky-100 px-2 py-1.5" style={{ color: Palette.bleu }}>dans a</th>
                <th scope="col" className="!bg-sky-100 px-2 py-1.5" style={{ color: Palette.violet }}>dans b</th>
                <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">dans ab</th>
              </tr>
            </thead>
            <tbody>
              {partage.map((l) => {
                const tot = (l.ea ?? 0) + (l.eb ?? 0);
                const s = statut(l.couvertProduit);
                return (
                  <tr key={l.q} className="border-t border-sky-100">
                    <th scope="row" className="!bg-transparent !text-fh-bleu px-2 py-1.5">{l.q}</th>
                    <td className="px-2 py-1.5 font-bold" style={{ color: Palette.orange }}>■ {l.ep}</td>
                    <td className="px-2 py-1.5 font-bold" style={{ color: Palette.bleu }}>● {l.ea}</td>
                    <td className="px-2 py-1.5 font-bold" style={{ color: Palette.violet }}>◆ {l.eb}</td>
                    <td className="px-2 py-1.5 font-bold" style={{ color: s.couleur }}>
                      {s.symbole} {tot} {l.couvertProduit ? "≥" : "<"} {l.ep}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {courante >= 3 && (
        <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
          <table className="w-full min-w-[420px] border-collapse text-left text-sm" aria-label="Divisibilité de ab, a et b par p">
            <thead>
              <tr>
                <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">Question</th>
                <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">Forme</th>
                <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">Verdict</th>
              </tr>
            </thead>
            <tbody>
              {tableau.map((l) => {
                const s = statut(l.vrai);
                return (
                  <tr key={l.id} className="border-t border-sky-100">
                    <th scope="row" className="!bg-transparent !text-fh-bleu px-2 py-1.5">{l.libelle}</th>
                    <td className="px-2 py-1.5"><Tex expr={l.tex} /></td>
                    <td className="px-2 py-1.5 font-bold" style={{ color: s.couleur }}>
                      <span aria-hidden="true">{s.symbole} </span>
                      {l.vrai ? "oui" : "non"}
                      <span className="block text-xs font-normal text-fh-ardoise">{l.detail}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {courante >= 4 && (
        <p role="status" className={`m-0 rounded-lg border-2 px-3 py-2 text-sm leading-relaxed ${an.contreExemple ? "border-rose-300 bg-rose-50" : an.lemmeApplicable ? "border-emerald-400 bg-emerald-50" : "border-slate-200 bg-slate-50"} text-fh-ardoise`}>
          <strong>{an.contreExemple ? "✗ Contre-exemple. " : an.lemmeApplicable ? "✓ Lemme vérifié. " : "• "}</strong>
          {lienLemme(p, a, b)}
        </p>
      )}

      <Zone titre="Chasse au contre-exemple" ton="neutre">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Bouton onClick={() => setChasse((x) => !x)} variante="plein">
              {chasse ? "Masquer la chasse" : `Chasser les contre-exemples pour p = ${p}`}
            </Bouton>
          </div>
          {resChasse && (
            <>
              <Curseur etiquette={`Couples (a, b) avec 1 ≤ a ≤ b ≤ N (N ≤ ${BORNE_CHASSE_MAX})`} valeur={borne} min={5} max={BORNE_CHASSE_MAX} pas={1} decimales={0} onChange={(v) => setBorne(Math.round(v))} />
              <p className="m-0 text-sm leading-relaxed" role="status">
                {resChasse.total === 0 ? (
                  <strong style={{ color: an.pPremier ? Palette.vert : Palette.ambre }}>
                    Aucun contre-exemple jusqu&apos;à N = {resChasse.borne}
                    {an.pPremier ? ` : ${p} est premier, c'est le lemme d'Euclide qui l'explique.` : ` : essaie N plus grand, ${p} ne se partage pas encore entre a et b.`}
                  </strong>
                ) : (
                  <strong style={{ color: Palette.rose }}>
                    {resChasse.total} contre-exemple{resChasse.total > 1 ? "s" : ""} (p | ab, p ∤ a, p ∤ b){resChasse.tronque ? ` : les ${resChasse.couples.length} premiers sont listés` : ""}
                  </strong>
                )}
              </p>
              {resChasse.couples.length > 0 && (
                <ul className="m-0 flex max-h-44 list-none flex-wrap gap-1.5 overflow-y-auto p-0" aria-label="Liste des contre-exemples">
                  {resChasse.couples.map((c) => (
                    <li key={`${c.a}-${c.b}`}>
                      <button
                        type="button"
                        onClick={() => chargerCouple(c.a, c.b)}
                        aria-label={`Contre-exemple a = ${c.a}, b = ${c.b} : charger`}
                        className="inline-flex min-h-11 items-center rounded-lg border border-rose-300 bg-rose-50 px-2 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif"
                        style={{ color: Palette.rose }}
                      >
                        ✗ ({c.a} ; {c.b}) <span className="ml-1 font-normal text-fh-ardoise">ab = {c.a * c.b}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </Zone>

      <LegendePalette
        items={[
          { couleur: Palette.orange, libelle: "p (carré ■)", forme: "carre" },
          { couleur: Palette.bleu, libelle: "a (rond ●)", forme: "rond" },
          { couleur: Palette.violet, libelle: "b (losange ◆)", forme: "losange" },
          { couleur: Palette.vert, libelle: "✓ vrai", forme: "rond" },
          { couleur: Palette.rose, libelle: "✗ faux / contre-exemple", forme: "rond" },
        ]}
      />
    </PanneauExperience>
  );
}
