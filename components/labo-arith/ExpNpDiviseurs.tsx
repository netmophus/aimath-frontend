"use client";

import { useState, type ReactNode } from "react";

import {
  EXEMPLES_DIVISEURS_NP,
  N_MAX_NP,
  borner,
  combinaisons,
  diviseurConstruit,
  diviseursZ,
  etapesFormule,
  genererDefiDivNp,
  lireEntree,
  lireNombre,
  nbDiviseursPositifs,
  presetDiviseursNp,
  texDecomp,
  texteDecomp,
  valeurDecomp,
  verifierDefiDivNp,
} from "@/lib/laboArith/npdiviseurs";
import { diviseurDepuisExposants, facteursPremiers } from "@/lib/premiers";
import {
  BarreOutils,
  Bouton,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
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

function defiNp(graine: number): DefiGenere {
  const d = genererDefiDivNp(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiDivNp(d, rep) };
}

const BTN_PM =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sky-200 bg-white text-xl font-bold text-fh-bleu-vif hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif";

/** Pastille d'un diviseur : carré plein/contour pour +d, rond plein/contour pour −d ; plein = déjà dans ma liste. */
function Pastille({ valeur, trouve, courant }: { valeur: number; trouve: boolean; courant: boolean }) {
  const neg = valeur < 0;
  const couleur = neg ? Palette.violet : Palette.bleu;
  return (
    <li
      aria-label={`${valeur > 0 ? "+" : "−"}${Math.abs(valeur)}${trouve ? ", dans ma liste" : ", pas encore dans ma liste"}`}
      className={`inline-flex min-h-8 min-w-10 items-center justify-center border-2 px-1.5 text-sm font-bold ${neg ? "rounded-full" : "rounded-md"} ${courant ? "ring-2 ring-fh-orange ring-offset-1" : ""}`}
      style={{ borderColor: couleur, background: trouve ? couleur : "#fff", color: trouve ? "#fff" : couleur }}
    >
      {neg ? `−${Math.abs(valeur)}` : `+${valeur}`}
    </li>
  );
}

export default function ExpNpDiviseurs({ exemple }: { exemple?: string }) {
  const initial = presetDiviseursNp(exemple);
  const [texte, setTexte] = useState(initial.texte);
  const [choix, setChoix] = useState<number[]>([]);
  const [liste, setListe] = useState<number[]>([]);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_DIVISEURS_NP.some((e) => e.id === exemple) ? exemple : null);

  const lec = lireEntree(texte);
  const repli = lireEntree(initial.texte);
  const f = lec.ok ? lec.f : repli.ok ? repli.f : [];
  const n = valeurDecomp(f);
  const r = f.length;
  const total = nbDiviseursPositifs(f);

  const etapes = etapesFormule(f);
  const nbEt = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const lecture = useLecture(nbEt, courante, (k) => setEtape(k), vitesse);
  const nbVisibles = Math.min(3, etapes[courante].nbPremiers);

  const exps = borner(f, choix);
  const d = diviseurConstruit(f, exps);
  const dansListe = liste.includes(d);
  const z = diviseursZ(f);
  const positifs = z.filter((x) => x > 0);
  const negatifs = z.filter((x) => x < 0);

  const appliquer = (t: string, id: string | null) => {
    lecture.arreter();
    setTexte(t);
    setChoix([]);
    setListe([]);
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    const p = exempleActif ? presetDiviseursNp(exempleActif) : initial;
    appliquer(p.texte, exempleActif);
  };
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, k)));
  };
  const regler = (i: number, e: number) => setChoix(borner(f, exps.map((x, j) => (j === i ? e : x))));
  const ajouter = () => setListe((l) => (l.includes(d) ? l : [...l, d].sort((x, y) => x - y)));
  const toutAjouter = () => setListe(combinaisons(f).map((c) => diviseurDepuisExposants(f, c)).sort((x, y) => x - y));

  // Grille des choix pour les nbVisibles premiers (les autres exposants valent 0 dans le tableau).
  const valeurGrille = (e: number[]) => diviseurDepuisExposants(f, f.map((_, i) => (i < nbVisibles ? (e[i] ?? 0) : 0)));
  const caseChoisie = (e: number[]) => f.every((_, i) => (i < nbVisibles ? (e[i] ?? 0) === exps[i] : exps[i] === 0));
  const cliquerCase = (e: number[]) => setChoix(f.map((_, i) => (i < nbVisibles ? (e[i] ?? 0) : 0)));
  const caseGrille = (e: number[]) => {
    const v = valeurGrille(e);
    const choisie = caseChoisie(e);
    const vu = liste.includes(v);
    return (
      <button
        key={e.join("-")}
        type="button"
        onClick={() => cliquerCase(e)}
        aria-pressed={choisie}
        aria-label={`Exposants ${e.join(", ")} : diviseur ${v}${vu ? ", dans ma liste" : ""}`}
        className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-0.5 rounded-lg border-2 px-1.5 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
          choisie ? "border-fh-orange bg-orange-50 text-fh-orange" : "border-sky-200 bg-white text-fh-bleu"
        }`}
      >
        {v}
        {vu && <span aria-hidden="true" style={{ color: Palette.vert }}>✓</span>}
      </button>
    );
  };

  const verif = (attendu: number, bon: ReactNode): GuideDef["verifier"] => (saisie) => {
    const l = lireNombre(saisie);
    if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
    return l.valeur === attendu ? { ok: true, message: bon } : { ok: false, message: "Ce n'est pas la bonne valeur : regarde le tableau et recompte les choix d'exposants." };
  };

  const f360 = facteursPremiers(360);
  const guides: GuideDef[] = [
    {
      id: "un",
      titre: "Un seul premier : 2³",
      consigne: <>Règle la décomposition 2^3 (c&apos;est 8) et regarde la première étape.</>,
      essayer: () => appliquer("2^3", null),
      question: <>Quels exposants de 2 peut-on choisir ? Combien de diviseurs positifs a 8 ?</>,
      verifier: verif(4, <>Oui : l&apos;exposant vaut 0, 1, 2 ou 3, donc 4 diviseurs.</>),
      reponse: <>L&apos;exposant de 2 va de 0 à 3 : 4 choix, d&apos;où les diviseurs 1, 2, 4, 8. Pour un seul premier p^a, il y a a + 1 diviseurs.</>,
    },
    {
      id: "deux",
      titre: "Deux premiers : 12 = 2²×3",
      consigne: <>Règle 12 et avance jusqu&apos;à l&apos;étape 2 (tableau à deux entrées).</>,
      essayer: () => {
        appliquer("12", null);
        setEtape(1);
      },
      question: <>Combien de cases a le tableau (lignes × colonnes) ? Compare avec le nombre de diviseurs de 12.</>,
      verifier: verif(6, <>Oui : 3 lignes (exposant de 2 : 0, 1, 2) fois 2 colonnes (exposant de 3 : 0, 1) = 6 cases.</>),
      reponse: <>3 × 2 = 6 cases, et 12 a bien 6 diviseurs positifs : 1, 2, 3, 4, 6, 12. Chaque case est un couple d&apos;exposants, donc un diviseur, et deux cases différentes donnent deux diviseurs différents.</>,
    },
    {
      id: "trois",
      titre: "Trois premiers : 360",
      consigne: <>Règle 360 = 2³ × 3² × 5 et avance étape par étape jusqu&apos;à la dernière.</>,
      essayer: () => appliquer("2^3*3^2*5", "d360"),
      question: <>À chaque nouveau premier, par quoi le nombre de combinaisons est-il multiplié ? Combien de diviseurs positifs ?</>,
      verifier: verif(24, <>Oui : 4 × 3 × 2 = 24.</>),
      reponse: <>Les choix d&apos;exposants sont indépendants : 4 choix pour 2, 3 pour 3, 2 pour 5, donc 4 × 3 × 2 = 24 diviseurs positifs. Cette formule (produit des (aᵢ + 1)) est un complément non exigible : retiens surtout la méthode de construction.</>,
    },
    {
      id: "z",
      titre: "Les diviseurs dans ℤ",
      consigne: <>Règle 360 et regarde les deux lignes de pastilles : carrés pour +d, ronds pour −d. Clique sur « Tout ajouter ».</>,
      essayer: () => {
        appliquer("360", "d360");
        setListe(combinaisons(f360).map((c) => diviseurDepuisExposants(f360, c)).sort((x, y) => x - y));
      },
      question: <>Combien de diviseurs 360 a-t-il dans ℤ ?</>,
      verifier: verif(48, <>Oui : 24 positifs et leurs 24 opposés.</>),
      reponse: <>Si d divise 360, alors −d aussi. Dans ℤ on a donc 2 × 24 = 48 diviseurs, de −360 à 360.</>,
    },
    {
      id: "premier",
      titre: "Un nombre premier",
      consigne: <>Règle 97 (premier) puis 100 = 2² × 5².</>,
      essayer: () => appliquer("97", "d97"),
      question: <>Combien de diviseurs positifs 97 a-t-il ? Quelle décomposition donne ce résultat ?</>,
      verifier: verif(2, <>Oui : 97 = 97¹, donc (1 + 1) = 2 diviseurs, 1 et 97.</>),
      reponse: <>97 = 97¹ : un seul premier avec l&apos;exposant 1, donc 1 + 1 = 2 choix : 1 et 97. C&apos;est la définition d&apos;un nombre premier dans ℕ. Pour 100 = 2² × 5², on obtient 3 × 3 = 9 diviseurs.</>,
    },
  ];
  const nbListe = liste.length;

  return (
    <PanneauExperience
      titre="Construire les diviseurs avec les exposants"
      observe="Tu pars de la décomposition en facteurs premiers de n, tu choisis un exposant pour chaque premier (de 0 jusqu'à son exposant dans n) et tu construis un diviseur. Tu découvres combien il y a de combinaisons, puis ce que donne le produit des (exposant + 1)."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_DIVISEURS_NP} actif={exempleActif} onChoisir={(id) => appliquer(presetDiviseursNp(id).texte, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            <p className="m-0 leading-relaxed">
              <Tex expr={`n=${texDecomp(f)}=${n}`} /> a <strong style={{ color: Palette.bleu }}>{total} diviseur{total > 1 ? "s" : ""} positif{total > 1 ? "s" : ""}</strong> et{" "}
              <strong style={{ color: Palette.violet }}>{2 * total} dans ℤ</strong>. Nombre total de combinaisons d&apos;exposants :{" "}
              {r === 0 ? "1 (produit vide)" : f.map(({ e }) => `(${e}+1)`).join(" × ")} = {total}.
            </p>
            <p className="m-0 leading-relaxed">
              Diviseur construit : <Tex expr={`d=${r === 0 ? "1" : f.map(({ p }, i) => `${p}^{${exps[i]}}`).join("\\times ")}=${d}`} />. Ma liste : <strong>{nbListe} diviseur{nbListe > 1 ? "s" : ""} distinct{nbListe > 1 ? "s" : ""}</strong> sur {total}
              {nbListe === total ? " : tous trouvés" : ""}.
            </p>
            <p className="m-0 rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-fh-ardoise">
              <strong>Complément non exigible :</strong> la formule « produit des (aᵢ + 1) » n&apos;est pas au programme ; elle sert ici à compter sans énumérer. Ces exemples illustrent la méthode de construction ; ils ne remplacent pas une démonstration (deux combinaisons différentes donnent deux diviseurs différents grâce à l&apos;unicité de la décomposition).
            </p>
          </Resultats>
          <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.texte }))} courante={courante} onChoisir={aller} titre="Découverte de la formule" />
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiNp} />}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor="np-div-entree" className="text-xs font-semibold text-fh-ardoise/80">
          Entier n (1 à {N_MAX_NP.toLocaleString("fr-FR")}) ou décomposition, par exemple 2^3 × 3^2 × 5
        </label>
        <input
          id="np-div-entree"
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={texte}
          onChange={(e) => {
            lecture.arreter();
            setTexte(e.target.value);
            setChoix([]);
            setListe([]);
            setEtape(null);
            setExempleActif(null);
          }}
          aria-invalid={!lec.ok}
          aria-describedby="np-div-aide"
          className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20 ${lec.ok ? "border-fh-sable" : "border-red-400"}`}
        />
        <span id="np-div-aide" className={`text-xs ${lec.ok ? "text-fh-ardoise/60" : "text-red-700"}`}>
          {lec.ok ? `Lu : n = ${texteDecomp(f)} = ${n}${lec.source === "entier" ? " (décomposition calculée)" : ""}` : lec.erreur}
        </span>
      </div>

      <div role="group" aria-label="Exposants disponibles et choisis" className="flex min-w-0 flex-col gap-2">
        <p className="m-0 text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Exposants disponibles</p>
        {r === 0 && <p className="m-0 text-sm text-fh-ardoise">1 n&apos;a aucun facteur premier : aucun exposant à choisir, le seul diviseur positif est 1.</p>}
        {f.map(({ p, e }, i) => (
          <div key={p} className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg border border-sky-100 bg-sky-50/50 px-2 py-1">
            <span className="w-24 shrink-0 text-sm font-bold text-fh-bleu">
              <Tex expr={`${p}^{${exps[i]}}`} /> <span className="text-xs font-normal text-fh-ardoise/70">(0 à {e})</span>
            </span>
            <button type="button" className={BTN_PM} aria-label={`Diminuer l'exposant de ${p}`} disabled={exps[i] <= 0} onClick={() => regler(i, exps[i] - 1)}>
              −
            </button>
            <input
              type="range"
              min={0}
              max={e}
              step={1}
              value={exps[i]}
              aria-label={`Exposant de ${p}, entre 0 et ${e}`}
              onChange={(ev) => regler(i, Number(ev.target.value))}
              className="h-11 min-w-[5rem] flex-1 accent-[#1f2ca2]"
            />
            <button type="button" className={BTN_PM} aria-label={`Augmenter l'exposant de ${p}`} disabled={exps[i] >= e} onClick={() => regler(i, exps[i] + 1)}>
              +
            </button>
            <span className="w-6 text-center text-base font-extrabold" style={{ color: Palette.orange }} aria-live="polite">
              {exps[i]}
            </span>
          </div>
        ))}
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-3 rounded-xl border-2 border-fh-orange bg-orange-50 px-3 py-2">
        <span className="text-sm font-semibold text-fh-ardoise">Diviseur construit :</span>
        <Tex expr={`d=${r === 0 ? "1" : f.map(({ p }, i) => `${p}^{${exps[i]}}`).join("\\times ")}=${d}`} />
        <Bouton onClick={ajouter} variante="plein" disabled={dansListe}>
          {dansListe ? "Déjà dans ma liste" : "Ajouter à ma liste"}
        </Bouton>
        <Bouton onClick={toutAjouter}>Tout ajouter</Bouton>
        <Bouton onClick={() => setListe([])} disabled={liste.length === 0}>
          Vider ma liste
        </Bouton>
      </div>

      {r > 0 && nbVisibles > 0 && (
        <div className="flex min-w-0 flex-col gap-2" role="group" aria-label="Tableau des choix d'exposants">
          <p className="m-0 text-xs text-fh-ardoise/80">
            Tableau des choix pour {nbVisibles === 1 ? "le premier" : `les ${nbVisibles} premiers`} premier{nbVisibles > 1 ? "s" : ""} ({f.slice(0, nbVisibles).map((x) => x.p).join(", ")}) : une case = une combinaison d&apos;exposants = un diviseur.
            {r > 3 && nbVisibles === 3 ? " Les autres premiers sont fixés à l'exposant 0 dans ce tableau." : ""}
          </p>
          {nbVisibles === 1 && (
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: f[0].e + 1 }, (_, k) => (
                <div key={k} className="flex flex-col items-center gap-0.5">
                  <span className="text-[11px] text-fh-ardoise/70">{f[0].p}^{k}</span>
                  {caseGrille([k])}
                </div>
              ))}
            </div>
          )}
          {nbVisibles >= 2 && (
            <div className="flex min-w-0 flex-wrap gap-3">
              {Array.from({ length: nbVisibles === 3 ? f[2].e + 1 : 1 }, (_, k3) => (
                <div key={k3} className="w-0 min-w-full max-w-full overflow-x-auto sm:w-auto sm:min-w-0">
                  <table className="border-collapse text-center text-sm" aria-label={nbVisibles === 3 ? `Tableau pour l'exposant ${k3} de ${f[2].p}` : "Tableau des exposants de deux premiers"}>
                    {nbVisibles === 3 && (
                      <caption className="px-1 text-left text-xs font-semibold text-fh-ardoise">
                        exposant de {f[2].p} : {k3}
                      </caption>
                    )}
                    <thead>
                      <tr>
                        <th scope="col" className="!bg-transparent px-1 py-1 text-xs text-fh-ardoise/70">
                          {f[0].p}^i \ {f[1].p}^j
                        </th>
                        {Array.from({ length: f[1].e + 1 }, (_, k2) => (
                          <th key={k2} scope="col" className="!bg-transparent px-1 py-1 text-xs text-fh-ardoise/70">
                            j={k2}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: f[0].e + 1 }, (_, k1) => (
                        <tr key={k1}>
                          <th scope="row" className="!bg-transparent px-1 py-1 text-xs text-fh-ardoise/70">
                            i={k1}
                          </th>
                          {Array.from({ length: f[1].e + 1 }, (_, k2) => (
                            <td key={k2} className="p-0.5">
                              {caseGrille(nbVisibles === 3 ? [k1, k2, k3] : [k1, k2])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex min-w-0 flex-col gap-2" role="group" aria-label="Diviseurs positifs et leurs opposés dans Z">
        <p className="m-0 text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">
          Diviseurs dans ℤ : {nbListe} / {total} positifs trouvés
        </p>
        <ul className="m-0 flex max-h-32 list-none flex-wrap gap-1.5 overflow-y-auto p-0" aria-label="Diviseurs négatifs">
          {negatifs.map((x) => (
            <Pastille key={x} valeur={x} trouve={liste.includes(-x)} courant={-x === d} />
          ))}
        </ul>
        <div aria-hidden="true" className="flex items-center gap-2 text-xs text-fh-ardoise/60">
          <span className="h-px flex-1 bg-slate-300" /> 0 <span className="h-px flex-1 bg-slate-300" />
        </div>
        <ul className="m-0 flex max-h-32 list-none flex-wrap gap-1.5 overflow-y-auto p-0" aria-label="Diviseurs positifs">
          {positifs.map((x) => (
            <Pastille key={x} valeur={x} trouve={liste.includes(x)} courant={x === d} />
          ))}
        </ul>
        <p className="m-0 text-xs text-fh-ardoise/70">Les opposés se colorent avec les positifs : trouver d, c&apos;est aussi trouver −d.</p>
      </div>

      <Zone titre="Ma liste de diviseurs" ton="neutre">
        <p className="m-0 text-sm text-fh-ardoise" role="status">
          {liste.length === 0 ? "Ta liste est vide : construis un diviseur puis clique sur « Ajouter à ma liste »." : `${liste.length} diviseur${liste.length > 1 ? "s" : ""} distinct${liste.length > 1 ? "s" : ""} : ${liste.join(", ")}`}
        </p>
      </Zone>

      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: "diviseur positif +d (carré)", forme: "carre" },
          { couleur: Palette.violet, libelle: "diviseur négatif −d (rond)", forme: "rond" },
          { couleur: Palette.orange, libelle: "diviseur construit (contour orange)", forme: "losange" },
          { couleur: Palette.vert, libelle: "✓ déjà dans ma liste", forme: "rond" },
        ]}
      />
    </PanneauExperience>
  );
}
