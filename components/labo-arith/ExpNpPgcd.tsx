"use client";

import { useState, type ReactNode } from "react";

import {
  EXEMPLES_PGCD,
  F_MAX,
  F_MIN,
  analyserN,
  changerExposant,
  contreExemple3,
  etapesN,
  genererDefiPgcd,
  lireEntiersPgcd,
  premiersAffiches,
  presetPgcd,
  verifierDefiPgcd,
} from "@/lib/laboArith/nppgcd";
import { texDecomposition } from "@/lib/laboArith/facteurs";
import {
  BarreOutils,
  Bouton,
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
  lireEntierTolerant,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiPgcd(graine: number): DefiGenere {
  const d = genererDefiPgcd(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiPgcd(d, rep) };
}

/** Une couleur par nombre premier (toujours doublée du nombre premier écrit dans le bloc). */
const COULEURS_PREMIERS = [Palette.bleu, Palette.orange, Palette.vert, Palette.violet, Palette.rose, Palette.cyan, Palette.ambre, Palette.gris];
const couleurDe = (p: number, premiers: readonly number[]) => COULEURS_PREMIERS[Math.max(0, premiers.indexOf(p)) % COULEURS_PREMIERS.length];

function Blocs({ p, e, couleur, nom }: { p: number; e: number; couleur: string; nom: string }) {
  if (e === 0) return <span className="px-1 text-slate-400" aria-label={`${nom} : exposant 0 pour ${p}`}>0</span>;
  const nb = Math.min(e, 8);
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-0.5" aria-label={`${nom} : exposant ${e} pour ${p}`}>
      {Array.from({ length: nb }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="inline-flex h-6 min-w-6 items-center justify-center rounded-[4px] px-0.5 text-[11px] font-extrabold text-white"
          style={{ background: couleur }}
        >
          {p}
        </span>
      ))}
      <span className="ml-0.5 text-xs font-bold" style={{ color: couleur }}>
        {e}
      </span>
    </span>
  );
}

const BTN_EXP =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-white text-lg font-bold text-fh-bleu-vif hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif";

const NOMS = ["a", "b", "c"] as const;
const COUL_NOMBRE = [Palette.bleu, Palette.violet, Palette.orange];

function verifNombre(attendu: number, ok: ReactNode, ko: ReactNode) {
  return (s: string) => {
    const l = lireEntierTolerant(s);
    if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
    return l.valeur === BigInt(attendu) ? { ok: true, message: ok } : { ok: false, message: ko };
  };
}

export default function ExpNpPgcd({ exemple }: { exemple?: string }) {
  const initial = presetPgcd(exemple);
  const [nb, setNb] = useState<2 | 3>(initial.valeurs.length === 3 ? 3 : 2);
  const [textes, setTextes] = useState<string[]>(() => [0, 1, 2].map((i) => String(initial.valeurs[i] ?? 12)));
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_PGCD.some((e) => e.id === exemple) ? exemple : null);

  const lecture = lireEntiersPgcd(textes, nb);
  const valeurs = lecture.ok ? lecture.valeurs : initial.valeurs.slice(0, nb);
  const valide = lecture.ok;
  const an = analyserN(valeurs);
  const etapes = etapesN(valeurs);
  const nbEt = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const st = etapes[courante];
  const play = useLecture(nbEt, courante, (n) => setEtape(n), vitesse);
  const affiches = premiersAffiches(valeurs);
  const ligne = (p: number) => an.lignes.find((l) => l.p === p);
  const indiceLigne = (p: number) => an.lignes.findIndex((l) => l.p === p);

  const appliquer = (vals: number[], id: string | null) => {
    play.arreter();
    setNb(vals.length === 3 ? 3 : 2);
    setTextes([0, 1, 2].map((i) => String(vals[i] ?? 12)));
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => appliquer(exempleActif ? presetPgcd(exempleActif).valeurs : initial.valeurs, exempleActif);
  const aller = (n: number) => {
    play.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, n)));
  };
  const saisir = (i: number) => (v: string) => {
    play.arreter();
    setTextes((t) => t.map((x, k) => (k === i ? v : x)));
    setEtape(null);
    setExempleActif(null);
  };
  const bouger = (i: number, p: number, delta: 1 | -1) => {
    const nv = changerExposant(valeurs[i], p, delta);
    if (nv === null) return;
    play.arreter();
    setTextes((t) => t.map((x, k) => (k === i ? String(nv) : x)));
    setEtape(null);
    setExempleActif(null);
  };
  const choisirNb = (n: 2 | 3) => {
    play.arreter();
    setNb(n);
    setEtape(null);
  };

  const ce = contreExemple3();
  const dec = (i: number) => texDecomposition(an.decomps[i]);

  const guides: GuideDef[] = [
    {
      id: "g360",
      titre: "PGCD de 360 et 84 par les exposants",
      consigne: <>Règle a = 360 et b = 84 : 360 = 2³·3²·5 et 84 = 2²·3·7. Regarde les colonnes « min » et « max ».</>,
      essayer: () => appliquer([360, 84], "p360-84"),
      question: <>Quels sont les facteurs premiers communs, et que vaut le PGCD (produit des p<sup>min</sup>) ?</>,
      reponse: <>Les facteurs communs sont 2 (min 2) et 3 (min 1) ; 5 et 7 manquent dans l&apos;un des deux nombres (min 0). PGCD = 2²·3 = 12.</>,
      verifier: verifNombre(12, <>Oui : PGCD = 2² × 3 = 12.</>, <>Prends le plus petit exposant de chaque nombre premier commun : 2² × 3¹. Calcule ce produit.</>),
    },
    {
      id: "gppcm",
      titre: "PPCM et relation fondamentale",
      consigne: <>Reste sur 360 et 84, avance jusqu&apos;à la dernière étape : la colonne « max » donne le PPCM.</>,
      essayer: () => appliquer([360, 84], "p360-84"),
      question: <>Que vaut le PPCM (produit des p<sup>max</sup>) ? Compare PGCD × PPCM à 360 × 84.</>,
      reponse: <>PPCM = 2³·3²·5·7 = 2520. PGCD × PPCM = 12 × 2520 = 30240 = 360 × 84 : pour chaque premier, min + max = somme des deux exposants.</>,
      verifier: verifNombre(2520, <>Oui : 8 × 9 × 5 × 7 = 2520, et 12 × 2520 = 30240 = 360 × 84.</>, <>Prends le plus grand exposant de chaque nombre premier : 2³ × 3² × 5 × 7.</>),
    },
    {
      id: "g3",
      titre: "Trois entiers : 12, 18 et 30",
      consigne: <>Règle 12, 18 et 30 : 12 = 2²·3, 18 = 2·3², 30 = 2·3·5.</>,
      essayer: () => appliquer([12, 18, 30], "p12-18-30"),
      question: <>Que vaut le PGCD des trois nombres (minimum des trois exposants de chaque premier) ?</>,
      reponse: <>2 : exposants 2, 1, 1 → min 1 ; 3 : exposants 1, 2, 1 → min 1 ; 5 : exposants 0, 0, 1 → min 0. PGCD = 2 × 3 = 6, et PPCM = 2² × 3² × 5 = 180.</>,
      verifier: verifNombre(6, <>Oui : PGCD = 2 × 3 = 6 (et PPCM = 180).</>, <>Pour chaque premier, regarde les trois exposants et garde le plus petit (0 si le premier manque dans un nombre).</>),
    },
    {
      id: "gcontre",
      titre: "Pourquoi pas PGCD × PPCM = abc avec trois entiers ?",
      consigne: <>Règle 2, 2 et 2. Calcule le PGCD, le PPCM, puis le produit PGCD × PPCM.</>,
      essayer: () => appliquer([2, 2, 2], "p2-2-2"),
      question: <>Que vaut PGCD × PPCM ? Est-ce égal à abc = 8 ?</>,
      reponse: <>PGCD = 2 et PPCM = 2, donc PGCD × PPCM = 4, alors que abc = 8 : la relation ne se généralise pas à trois entiers. Pour deux entiers, elle vient de min(x, y) + max(x, y) = x + y ; pour trois, min + max ≠ x + y + z en général.</>,
      verifier: verifNombre(4, <>Oui : 2 × 2 = 4, et 4 ≠ 8 = abc.</>, <>Le PGCD de 2, 2, 2 est 2 et le PPCM est 2 : multiplie-les.</>),
    },
    {
      id: "gpremiers",
      titre: "Deux nombres sans premier commun",
      consigne: <>Règle 17 et 19.</>,
      essayer: () => appliquer([17, 19], "p17-19"),
      question: <>Combien de facteurs communs ? Que valent PGCD et PPCM ?</>,
      reponse: <>Aucun facteur commun : tous les exposants minimaux sont 0, PGCD = 1 et PPCM = 17 × 19 = 323 = ab.</>,
      verifier: verifNombre(1, <>Oui : PGCD = 1, les deux nombres sont premiers entre eux, et PPCM = 323.</>, <>Aucun premier n&apos;est commun : tous les exposants minimaux valent 0.</>),
    },
  ];

  const blocPgcd = an.lignes.filter((l) => l.min > 0);
  const blocPpcm = an.lignes.filter((l) => l.max > 0);
  const rangPremiers = affiches;

  return (
    <PanneauExperience
      titre="PGCD et PPCM par les exposants"
      observe="Chaque nombre est décomposé en blocs colorés, un par nombre premier. Le PGCD garde le plus petit exposant de chaque premier, le PPCM le plus grand. Pour deux entiers, PGCD × PPCM = ab ; pour trois entiers, cette relation n'est plus vraie."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_PGCD} actif={exempleActif} onChoisir={(id) => appliquer(presetPgcd(id).valeurs, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={valide ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={valide ? play : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        valide ? (
          <>
            <Resultats>
              <p className="m-0 leading-relaxed">
                <strong style={{ color: Palette.violet }}>PGCD</strong> ={" "}
                {blocPgcd.length === 0 ? "1" : blocPgcd.map((l) => (l.min === 1 ? `${l.p}` : `${l.p}^${l.min}`)).join(" × ")} = <strong>{an.pgcd}</strong>
                {" ; "}
                <strong style={{ color: Palette.orange }}>PPCM</strong> = {blocPpcm.map((l) => (l.max === 1 ? `${l.p}` : `${l.p}^${l.max}`)).join(" × ")} = <strong>{an.ppcm}</strong>.
              </p>
              {nb === 2 ? (
                <p className="m-0 leading-relaxed">
                  <strong style={{ color: Palette.vert }}>✓ Relation fondamentale : </strong>
                  PGCD × PPCM = {an.pgcd} × {an.ppcm} = {an.produitPgcdPpcm} = {valeurs[0]} × {valeurs[1]} = |ab|.
                </p>
              ) : (
                <p className="m-0 leading-relaxed">
                  <strong style={{ color: Palette.ambre }}>Attention, trois entiers : </strong>
                  PGCD × PPCM = {an.pgcd} × {an.ppcm} = {an.produitPgcdPpcm}, alors que abc = {an.produit}
                  {an.relationVraie ? " (égalité fortuite ici)" : " : les deux sont différents"}. Ce n&apos;est pas une règle.
                </p>
              )}
            </Resultats>
            <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={courante} onChoisir={aller} titre="Étapes du calcul" />
          </>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiPgcd} />}
    >
      <div className="flex min-w-0 flex-col gap-3">
        <div role="group" aria-label="Nombre d'entiers" className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Entiers</span>
          {([2, 3] as const).map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={nb === n}
              onClick={() => choisirNb(n)}
              className={`min-h-11 rounded-xl border px-4 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${nb === n ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
            >
              {n} entiers
            </button>
          ))}
          <span className="text-xs text-fh-ardoise/70">Valeurs de {F_MIN} à {F_MAX.toLocaleString("fr-FR")}</span>
        </div>
        <div className="flex flex-wrap items-start gap-3">
          {Array.from({ length: nb }, (_, i) => (
            <div key={i} className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: COUL_NOMBRE[i] }}>
              <label className="flex flex-col gap-1 text-xs font-semibold text-fh-ardoise/80">
                Entier {NOMS[i]} (de {F_MIN} à {F_MAX})
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  spellCheck={false}
                  value={textes[i]}
                  onChange={(e) => saisir(i)(e.target.value)}
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-fh-bleu focus-visible:outline-3 focus-visible:outline-fh-bleu-vif"
                />
              </label>
            </div>
          ))}
        </div>
        {!lecture.ok && (
          <Message type="erreur">
            {lecture.erreurs.map((e) => (
              <span key={e} className="block">{e}</span>
            ))}
          </Message>
        )}
        {valide && (
          <>
            <div className="flex min-w-0 flex-col gap-1">
              {valeurs.map((v, i) =>
                i < st.decomposes ? (
                  <div key={i} className="min-w-0 rounded-lg border-l-4 pl-2" style={{ borderColor: COUL_NOMBRE[i] }}>
                    <Tex expr={`${NOMS[i]}=${v}=${dec(i)}`} />
                  </div>
                ) : null,
              )}
            </div>
            <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
              <table className="w-full min-w-[520px] border-collapse text-center text-sm" aria-label="Exposants de chaque nombre premier dans chaque entier, minimum et maximum">
                <caption className="px-2 py-1 text-left text-xs text-fh-ardoise/70">
                  Un bloc coloré = une copie du nombre premier. Les boutons − et + changent l&apos;exposant, donc l&apos;entier (entre {F_MIN} et {F_MAX}).
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">premier</th>
                    {valeurs.map((v, i) => (
                      <th key={i} scope="col" className="!bg-sky-100 px-2 py-1.5" style={{ color: COUL_NOMBRE[i] }}>
                        {NOMS[i]} = {v}
                      </th>
                    ))}
                    <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">min → PGCD</th>
                    <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">max → PPCM</th>
                    <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">commun ?</th>
                  </tr>
                </thead>
                <tbody>
                  {affiches.map((p) => {
                    const l = ligne(p);
                    const idx = indiceLigne(p);
                    const revele = l !== undefined && idx < st.compares;
                    const c = couleurDe(p, rangPremiers);
                    return (
                      <tr key={p} className={`border-t border-sky-100 ${l?.commun && revele ? "bg-emerald-50" : ""}`}>
                        <th scope="row" className="!bg-transparent px-2 py-1.5">
                          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-[4px] px-1 text-sm font-extrabold text-white" style={{ background: c }}>
                            {p}
                          </span>
                        </th>
                        {valeurs.map((v, i) => {
                          const e = l ? l.exps[i] : 0;
                          return (
                            <td key={i} className="px-1.5 py-1.5">
                              <div className="flex items-center justify-center gap-1">
                                <button type="button" className={BTN_EXP} aria-label={`Diminuer l'exposant de ${p} dans ${NOMS[i]}`} disabled={changerExposant(v, p, -1) === null} onClick={() => bouger(i, p, -1)}>
                                  −
                                </button>
                                <div className="min-w-[3.5rem]">
                                  <Blocs p={p} e={e} couleur={c} nom={NOMS[i]} />
                                </div>
                                <button type="button" className={BTN_EXP} aria-label={`Augmenter l'exposant de ${p} dans ${NOMS[i]}`} disabled={changerExposant(v, p, 1) === null} onClick={() => bouger(i, p, 1)}>
                                  +
                                </button>
                              </div>
                            </td>
                          );
                        })}
                        <td className="px-2 py-1.5">{revele && l ? <Blocs p={p} e={l.min} couleur={c} nom="minimum" /> : <span className="text-slate-400">·</span>}</td>
                        <td className="px-2 py-1.5">{revele && l ? <Blocs p={p} e={l.max} couleur={c} nom="maximum" /> : <span className="text-slate-400">·</span>}</td>
                        <td className="px-2 py-1.5 font-bold" style={{ color: l?.commun ? Palette.vert : Palette.gris }}>
                          {revele && l ? (l.commun ? "✓ oui" : "✗ non") : "·"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
              <div role="group" aria-label="PGCD" className="min-w-0 rounded-xl border-2 border-violet-300 bg-violet-50 px-3 py-2">
                <p className="m-0 text-xs font-bold uppercase" style={{ color: Palette.violet }}>■ PGCD (exposants minimaux)</p>
                <p className="m-0 text-lg font-extrabold text-fh-ardoise">{st.montrePgcd ? an.pgcd : "?"}</p>
              </div>
              <div role="group" aria-label="PPCM" className="min-w-0 rounded-xl border-2 border-orange-300 bg-orange-50 px-3 py-2">
                <p className="m-0 text-xs font-bold uppercase" style={{ color: Palette.orange }}>◆ PPCM (exposants maximaux)</p>
                <p className="m-0 text-lg font-extrabold text-fh-ardoise">{st.montrePpcm ? an.ppcm : "?"}</p>
              </div>
            </div>
            {st.montreRelation && nb === 2 && (
              <div role="status" className="min-w-0 rounded-xl border-2 border-emerald-400 bg-emerald-50 px-3 py-2 text-sm">
                <p className="m-0 font-bold" style={{ color: Palette.vert }}>✓ Relation fondamentale (deux entiers)</p>
                <Tex expr={`\\mathrm{PGCD}(a,b)\\times\\mathrm{PPCM}(a,b)=${an.pgcd}\\times ${an.ppcm}=${an.produitPgcdPpcm}=${valeurs[0]}\\times ${valeurs[1]}=|ab|`} bloc />
              </div>
            )}
            {nb === 3 && (
              <Zone titre="Attention : trois entiers" ton="explication">
                <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
                  La relation PGCD × PPCM = |ab| vaut pour <strong>deux</strong> entiers. Pour trois entiers, on a toujours PGCD = produit des p<sup>min</sup> et PPCM = produit des p<sup>max</sup>, mais PGCD × PPCM = |abc| est fausse en général.
                </p>
                <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
                  Contre-exemple : 2, 2, 2 donne PGCD = {ce.pgcd}, PPCM = {ce.ppcm}, donc PGCD × PPCM = {ce.produitPgcdPpcm}, alors que abc = {ce.produit}. Avec tes nombres : PGCD × PPCM = {an.produitPgcdPpcm} et abc = {an.produit}.
                </p>
              </Zone>
            )}
            <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-sm leading-relaxed text-fh-ardoise">
              Ces exemples illustrent PGCD = produit des p<sup>min</sup> et PPCM = produit des p<sup>max</sup> ; ils ne remplacent pas la démonstration du cours (calcul par les exposants, puis relation PGCD × PPCM = |ab| pour deux entiers).
            </p>
            <div className="flex flex-wrap gap-2">
              <Bouton onClick={() => aller(0)}>Revoir depuis le début</Bouton>
            </div>
            <LegendePalette
              items={[
                ...rangPremiers.slice(0, 6).map((p) => ({ couleur: couleurDe(p, rangPremiers), libelle: `bloc du nombre premier ${p}`, forme: "carre" as const })),
                { couleur: Palette.violet, libelle: "PGCD : minimum (carré)", forme: "carre" as const },
                { couleur: Palette.orange, libelle: "PPCM : maximum (losange)", forme: "losange" as const },
                { couleur: Palette.vert, libelle: "✓ facteur commun", forme: "rond" as const },
              ]}
            />
          </>
        )}
      </div>
    </PanneauExperience>
  );
}
