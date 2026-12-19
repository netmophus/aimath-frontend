"use client";

import { useId, useState } from "react";

import {
  EXEMPLES_CLASSES,
  MODES_CLASSES,
  N_MAX_CL,
  N_MIN_CL,
  barre,
  classeDe,
  couleurClasse,
  divEucl,
  fenetreClasses,
  genererDefiClasses,
  grouperParClasse,
  lireListe,
  membres,
  par,
  planAddition,
  planMultiplication,
  presetClasses,
  txt,
  verifierDefiClasses,
  type ModeClasses,
  type PresetClasses,
} from "@/lib/laboArith/classes";
import {
  BarreOutils,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  Message,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  ZoneEtapes,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";
import { CercleCouleur, DroiteClasses, ParametreEntier, type ArcCercle, type JetonCercle, type PointDroite } from "./briquesCongruences";

function defiClasses(graine: number): DefiGenere {
  const d = genererDefiClasses(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiClasses(d, rep) };
}

const borne = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export default function ExpClasses({ exemple }: { exemple?: string }) {
  const initial = presetClasses(exemple);
  const [n, setN] = useState(initial.n);
  const [mode, setMode] = useState<ModeClasses>(initial.mode);
  const [sel, setSel] = useState(initial.sel);
  const [x, setX] = useState(initial.x);
  const [y, setY] = useState(initial.y);
  const [u, setU] = useState(initial.r1);
  const [v, setV] = useState(initial.r2);
  const [liste, setListe] = useState(initial.liste);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_CLASSES.some((e) => e.id === exemple) ? exemple : null);
  const idListe = useId();

  // Valeurs ramenées aux bornes courantes quand n change.
  const selC = borne(sel, 0, n - 1);
  const xC = borne(x, 0, n - 1);
  const yC = borne(y, 0, n - 1);
  const uC = borne(u, -3 * n, 3 * n);
  const vC = borne(v, -3 * n, 3 * n);
  const { lo, hi } = fenetreClasses(n);

  const planCercle = mode === "addition" ? planAddition(xC, yC, n) : mode === "multiplication" ? planMultiplication(xC, yC, n) : null;
  const etapes = planCercle?.etapes ?? [];
  const nbEtapes = etapes.length;
  const courante = nbEtapes > 0 ? Math.min(Math.max(etape ?? nbEtapes - 1, 0), nbEtapes - 1) : 0;
  const lecture = useLecture(nbEtapes, courante, (k) => setEtape(k), vitesse);
  const eCourante = planCercle ? etapes[courante] : null;

  const lectureListe = lireListe(liste);
  const groupes = lectureListe.ok ? grouperParClasse(lectureListe.valeurs, n) : null;

  const appliquer = (p: PresetClasses, id: string | null) => {
    lecture.arreter();
    setN(p.n);
    setMode(p.mode);
    setSel(p.sel);
    setX(p.x);
    setY(p.y);
    setU(p.r1);
    setV(p.r2);
    setListe(p.liste);
    setEtape(null);
    setExempleActif(id);
  };
  const changer = (fn: () => void) => {
    lecture.arreter();
    fn();
    setEtape(null);
    setExempleActif(null);
  };
  const reinitialiser = () => appliquer(exempleActif ? presetClasses(exempleActif) : initial, exempleActif);
  const regler = (p: Partial<PresetClasses>) => appliquer({ ...presetClasses("mod5"), ...p }, null);

  // --- Dessin ---
  const couleurs = (r: number) => couleurClasse(r, n);
  const classeCourante = mode === "explorer" ? selC : eCourante ? classeDe(eCourante.pos, n) : null;
  const jetons: JetonCercle[] =
    mode === "explorer"
      ? [
          { id: "u", pos: classeDe(uC, n), couleur: Palette.bleu, forme: "rond", etiquette: "u" },
          { id: "v", pos: classeDe(vC, n), couleur: Palette.violet, forme: "carre", etiquette: "v" },
        ]
      : eCourante
        ? [{ id: "j", pos: eCourante.pos, couleur: Palette.orange, forme: "rond", etiquette: mode === "addition" ? "+" : "×" }]
        : [];
  const arcsCercle: ArcCercle[] = eCourante?.arc ? [{ de: eCourante.arc.de, delta: eCourante.arc.delta, couleur: Palette.orange }] : [];
  const annotations: Record<number, string> = {};
  if (mode === "saisie" && groupes) {
    groupes.forEach((g, r) => {
      if (g.length > 0) annotations[r] = g.length > 3 ? `${g.slice(0, 3).map(txt).join(", ")}…` : g.map(txt).join(", ");
    });
  }

  const pointExplorer = (val: number): PointDroite => {
    const r = classeDe(val, n);
    const c = couleurs(r);
    if (r === selC) return { couleur: c, forme: "rond", etiquette: true, grand: true };
    return { couleur: c, forme: "rond" };
  };

  const membresSel = membres(selC, n, lo, hi);
  const rU = divEucl(uC, n);
  const rV = divEucl(vC, n);
  const memeClasse = rU.r === rV.r;

  const guides: GuideDef[] = [
    {
      id: "classe-infinie",
      titre: "Une classe contient une infinité d'entiers",
      consigne: <>Choisis « Explorer une classe », n = 5, puis clique sur la classe 3 du cercle.</>,
      essayer: () => regler({ n: 5, mode: "explorer", sel: 3, r1: -7, r2: 13 }),
      question: <>Quels entiers de la droite sont colorés ? Quelle est la distance entre deux entiers consécutifs de la classe ?</>,
      reponse: <>Ce sont …, −7, −2, 3, 8, 13, … : on passe de l&apos;un au suivant en ajoutant n = 5. La classe de 3 est 3 + 5ℤ, elle contient une infinité d&apos;entiers, positifs et négatifs.</>,
    },
    {
      id: "representant",
      titre: "La classe ne dépend pas du représentant",
      consigne: <>Règle n = 12 avec les représentants u = 14 et v = −10, puis essaie u = 2.</>,
      essayer: () => regler({ n: 12, mode: "explorer", sel: 2, r1: 14, r2: -10 }),
      question: <>Sur quelle classe tombent u et v ? Change u en 2 : que se passe-t-il ?</>,
      reponse: <>14, −10 et 2 sont tous sur la classe 2 (leurs différences 24, 12, −12 sont multiples de 12). On peut choisir n&apos;importe lequel comme représentant : la classe est la même.</>,
    },
    {
      id: "rotation",
      titre: "Additionner, c'est tourner",
      consigne: <>Choisis « Additionner » avec n = 7, x = 5 et y = 4, puis avance étape par étape.</>,
      essayer: () => regler({ n: 7, mode: "addition", x: 5, y: 4 }),
      question: <>De combien de crans tourne le jeton ? Par où passe-t-il ? Où s&apos;arrête-t-il ?</>,
      reponse: <>Il tourne de 4 crans depuis 5, passe par 0 (il fait le tour du cercle) et s&apos;arrête sur 2 : 5 + 4 = 9 = 7 + 2, donc <Tex expr="\overline{5}+\overline{4}=\overline{2}" />.</>,
    },
    {
      id: "diviseurs-zero",
      titre: "Un produit nul sans facteur nul",
      consigne: <>Choisis « Multiplier » avec n = 6, x = 2 et y = 3.</>,
      essayer: () => regler({ n: 6, mode: "multiplication", x: 2, y: 3 }),
      question: <>Quelle classe obtient-on pour 2 × 3 ? Cela arrive-t-il dans ℤ ?</>,
      reponse: <>2 × 3 = 6 ≡ 0 (mod 6) alors que ni 2 ni 3 n&apos;est nul : dans ℤ/6ℤ, un produit peut être nul sans qu&apos;aucun facteur ne le soit (ce n&apos;est pas possible dans ℤ).</>,
    },
  ];

  const onPas = planCercle
    ? { etape: courante, nbEtapes, onPrecedent: () => { lecture.arreter(); setEtape(courante - 1); }, onSuivant: () => { lecture.arreter(); setEtape(courante + 1); } }
    : undefined;

  return (
    <PanneauExperience
      titre="Classes sur le cercle"
      observe="Modulo n, chaque entier tombe sur l'une des n classes d'un cercle. Clique sur une classe pour voir tous ses entiers sur la droite ; additionne ou multiplie des classes par des rotations du jeton ; place tes propres entiers sur le cercle."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_CLASSES} actif={exempleActif} onChoisir={(id) => appliquer(presetClasses(id), id)} />}
      outils={<BarreOutils onReinitialiser={reinitialiser} pas={onPas} lecture={planCercle ? lecture : undefined} vitesse={vitesse} onVitesse={planCercle ? setVitesse : undefined} />}
      resultats={
        <>
          <Resultats>
            {mode === "explorer" && (
              <>
                <Tex expr={`${barre(selC)}=${n}\\mathbb{Z}+${selC}=\\{\\dots,${membresSel.slice(0, 4).join(",")},\\dots\\}`} bloc />
                <p className="m-0 leading-relaxed">
                  Dans [{txt(lo)}, {hi}], la classe de {selC} contient {membresSel.length} entiers : {membresSel.map(txt).join(", ")}. Deux entiers consécutifs de la classe sont séparés par n = {n}.
                </p>
                <div
                  role="status"
                  className={`min-w-0 rounded-xl border-2 px-3 py-2 ${memeClasse ? "border-emerald-400 bg-emerald-50" : "border-rose-300 bg-rose-50"}`}
                >
                  <p className={`m-0 text-sm font-extrabold ${memeClasse ? "text-emerald-800" : "text-rose-800"}`}>
                    {memeClasse ? "✓ u et v sont deux représentants de la même classe" : "✗ u et v sont dans deux classes différentes"}
                  </p>
                  <Tex expr={`${uC}=${n}\\times ${par(rU.q)}+${rU.r}\\qquad ${vC}=${n}\\times ${par(rV.q)}+${rV.r}`} bloc />
                  <Tex expr={memeClasse ? `${barre(uC)}=${barre(vC)}=${barre(rU.r)}\\quad\\text{donc}\\quad ${uC}\\equiv ${vC}\\pmod{${n}}` : `${barre(uC)}=${barre(rU.r)}\\neq ${barre(rV.r)}=${barre(vC)}`} bloc />
                  <p className="m-0 text-sm text-fh-ardoise">
                    {memeClasse ? "Peu importe le représentant choisi : la classe est la même." : "Les restes sont différents, donc les classes sont différentes."}
                  </p>
                </div>
              </>
            )}
            {planCercle && eCourante && (
              <>
                <Tex expr={etapes[nbEtapes - 1].tex} bloc className="text-lg" />
                <p className="m-0 leading-relaxed">{etapes[nbEtapes - 1].explication}</p>
              </>
            )}
            {mode === "saisie" &&
              (lectureListe.ok && groupes ? (
                <div className="min-w-0 overflow-x-auto">
                  <table className="w-full min-w-[16rem] border-collapse text-sm">
                    <thead>
                      <tr className="text-left text-xs uppercase tracking-wide text-fh-ardoise/70">
                        <th className="py-1 pr-3">Entier</th>
                        <th className="py-1 pr-3">Division par {n}</th>
                        <th className="py-1">Classe</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lectureListe.valeurs.map((val, i) => {
                        const d = divEucl(val, n);
                        return (
                          <tr key={i} className="border-t border-slate-200">
                            <td className="py-1 pr-3 font-bold">{txt(val)}</td>
                            <td className="py-1 pr-3">
                              <Tex expr={`${val}=${n}\\times ${par(d.q)}+${d.r}`} />
                            </td>
                            <td className="py-1 font-bold" style={{ color: couleurs(d.r) }}>
                              classe {d.r}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Message type="erreur">{lectureListe.ok ? "" : lectureListe.erreur}</Message>
              ))}
          </Resultats>
          {planCercle && <ZoneEtapes titre="Étapes de la rotation" etapes={etapes.map((s) => ({ tex: s.tex, texte: s.explication }))} courante={courante} onChoisir={(i) => { lecture.arreter(); setEtape(i); }} />}
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiClasses} />}
    >
      <div role="radiogroup" aria-label="Que veux-tu faire ?" className="flex flex-wrap gap-2">
        {MODES_CLASSES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={mode === m.id}
            onClick={() => changer(() => setMode(m.id))}
            className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${mode === m.id ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
          >
            {m.libelle}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-start gap-3">
        <ParametreEntier etiquette="Module n" valeur={n} min={N_MIN_CL} max={N_MAX_CL} couleur={Palette.cyan} onChange={(val) => changer(() => setN(val))} />
        {mode === "explorer" && (
          <>
            <ParametreEntier etiquette="Classe choisie" valeur={selC} min={0} max={n - 1} couleur={Palette.vert} onChange={(val) => changer(() => setSel(val))} />
            <ParametreEntier etiquette="Représentant u" valeur={uC} min={-3 * n} max={3 * n} couleur={Palette.bleu} onChange={(val) => changer(() => setU(val))} />
            <ParametreEntier etiquette="Représentant v" valeur={vC} min={-3 * n} max={3 * n} couleur={Palette.violet} onChange={(val) => changer(() => setV(val))} />
          </>
        )}
        {(mode === "addition" || mode === "multiplication") && (
          <>
            <ParametreEntier etiquette="Classe x" valeur={xC} min={0} max={n - 1} couleur={Palette.bleu} onChange={(val) => changer(() => setX(val))} />
            <ParametreEntier etiquette="Classe y" valeur={yC} min={0} max={n - 1} couleur={Palette.violet} onChange={(val) => changer(() => setY(val))} />
          </>
        )}
        {mode === "saisie" && (
          <div className="min-w-[14rem] flex-[2] rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.orange }}>
            <label htmlFor={idListe} className="text-xs font-semibold text-fh-ardoise/80">
              Tes entiers (séparés par des espaces ou des virgules, 12 au plus)
            </label>
            <input
              id={idListe}
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={liste}
              onChange={(e) => changer(() => setListe(e.target.value))}
              aria-invalid={!lectureListe.ok}
              className={`mt-1 min-h-11 w-full rounded-lg border bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20 ${lectureListe.ok ? "border-fh-sable" : "border-red-400"}`}
            />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <CercleCouleur
            n={n}
            couleurs={couleurs}
            selection={classeCourante}
            onChoisir={mode === "explorer" ? (r) => changer(() => setSel(r)) : undefined}
            jetons={jetons}
            arcs={arcsCercle}
            annotations={annotations}
            titre={`Cercle des ${n} classes modulo ${n}${mode === "explorer" ? ` ; classe ${selC} sélectionnée` : ""}.`}
          />
          {mode === "explorer" && <p className="m-0 text-center text-xs text-fh-ardoise/70">Clique (ou touche) une classe du cercle pour la sélectionner.</p>}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          {mode === "explorer" ? (
            <>
              <h5 className="m-0 text-sm font-extrabold text-fh-bleu">
                Entiers de la classe {selC} dans [{txt(lo)}, {hi}]
              </h5>
              <DroiteClasses
                lo={lo}
                hi={hi}
                n={n}
                point={pointExplorer}
                bande={false}
                focus={Math.round((uC + vC) / 2)}
                uMin={24}
                titre={`Droite graduée de ${lo} à ${hi}, chaque entier coloré selon sa classe modulo ${n} ; les entiers de la classe ${selC} sont agrandis et numérotés.`}
                onClic={(val) => changer(() => setSel(classeDe(val, n)))}
                marques={[
                  { valeur: uC, couleur: Palette.bleu, forme: "rond", etiquette: `u = ${txt(uC)}`, rang: 0 },
                  { valeur: vC, couleur: Palette.violet, forme: "carre", etiquette: `v = ${txt(vC)}`, rang: uC === vC ? 0 : 1 },
                ]}
              />
              <p className="m-0 text-xs text-fh-ardoise/70">Chaque classe a sa couleur et son numéro. Clique sur la droite pour changer de classe.</p>
            </>
          ) : mode === "saisie" ? (
            <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3 text-sm leading-relaxed text-fh-ardoise">
              Chaque entier que tu tapes est écrit à côté de sa classe sur le cercle. Les entiers placés au même endroit ont le même reste : ils sont congrus modulo {n}.
            </div>
          ) : (
            <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3 text-sm leading-relaxed text-fh-ardoise">
              {mode === "addition"
                ? `Additionner y à x modulo ${n}, c'est faire tourner le jeton de y crans dans le sens des aiguilles d'une montre à partir de la classe x. Chaque passage par 0 est un tour complet.`
                : `Multiplier x par y modulo ${n}, c'est additionner y fois la classe x : le jeton avance de x crans à chaque étape.`}
            </div>
          )}
        </div>
      </div>
      <LegendePalette
        items={
          mode === "explorer"
            ? [
                { couleur: Palette.bleu, libelle: "représentant u (rond)", forme: "rond" },
                { couleur: Palette.violet, libelle: "représentant v (carré)", forme: "carre" },
                { couleur: Palette.vert, libelle: "classe choisie (cerclée)", forme: "rond" },
              ]
            : [
                { couleur: Palette.orange, libelle: "jeton qui tourne (rond)", forme: "rond" },
                { couleur: Palette.cyan, libelle: "une couleur et un numéro par classe", forme: "carre" },
              ]
        }
      />
    </PanneauExperience>
  );
}
