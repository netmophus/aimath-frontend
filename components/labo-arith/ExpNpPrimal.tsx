"use client";

import { useState } from "react";

import {
  BORNE_PRIMAL,
  EXEMPLES_PRIMAL,
  analysePrimal,
  conclusionPrimal,
  couplesFigure,
  divisionTex,
  encadrementTex,
  explicationRacine,
  genererDefiPrimal,
  lireNpprimal,
  lireOuiNon,
  piegeRacine,
  presetPrimal,
  scorePredictions,
  verifierDefiPrimal,
  verifierNombrePrimal,
} from "@/lib/laboArith/npprimal";
import { versLectureEntier } from "@/lib/laboArith/bezout";
import {
  BarreOutils,
  Bouton,
  ChampEntier,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  Zone,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiPrimal(graine: number): DefiGenere {
  const d = genererDefiPrimal(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiPrimal(d, rep) };
}

const MAX_LIGNES = 24;

/** Couples (d, |n|/d) placés sur un axe logarithmique : la symétrie autour de √|n| (trait pointillé) est exacte. */
function FigureCouples({ m }: { m: number }) {
  const tous = couplesFigure(m);
  const couples = tous.slice(0, MAX_LIGNES);
  const W = 400;
  const x0 = 48;
  const x1 = 352;
  const haut = 34;
  const pas = 24;
  const H = haut + couples.length * pas + 26;
  const pos = (v: number) => x0 + (Math.log(v) / Math.log(m)) * (x1 - x0);
  const xc = (x0 + x1) / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Couples de diviseurs de ${m} placés symétriquement autour de la racine carrée : ${tous.map(([d, q]) => `${d} et ${q}`).join(" ; ")}`} className="mx-auto block h-auto w-full max-w-full">
      <rect x={0} y={0} width={W} height={H} rx={8} fill={Palette.fond} />
      <line x1={xc} y1={14} x2={xc} y2={H - 22} stroke={Palette.vert} strokeWidth={2} strokeDasharray="4 3" />
      <text x={xc} y={12} textAnchor="middle" fontSize={11} fontWeight={700} fill={Palette.vert}>
        √n ≈ {Math.sqrt(m).toFixed(2).replace(".", ",")}
      </text>
      <text x={x0} y={H - 6} textAnchor="start" fontSize={10} fill={Palette.gris}>
        petit diviseur d
      </text>
      <text x={x1} y={H - 6} textAnchor="end" fontSize={10} fill={Palette.gris}>
        grand diviseur n/d
      </text>
      {couples.map(([d, q], i) => {
        const y = haut + i * pas;
        const carre = d === q;
        return (
          <g key={d}>
            <line x1={pos(d)} y1={y} x2={pos(q)} y2={y} stroke="#94a3b8" strokeWidth={2} />
            {carre ? (
              <>
                <rect x={xc - 7} y={y - 7} width={14} height={14} fill={Palette.vert} transform={`rotate(45 ${xc} ${y})`} />
                <text x={xc + 12} y={y + 4} fontSize={11} fontWeight={700} fill={Palette.vert}>
                  {d} × {d}
                </text>
              </>
            ) : (
              <>
                <circle cx={pos(d)} cy={y} r={6} fill={Palette.bleu} />
                <rect x={pos(q) - 6} y={y - 6} width={12} height={12} fill={Palette.orange} />
                <text x={pos(d) - 9} y={y + 4} textAnchor="end" fontSize={11} fontWeight={700} fill={Palette.bleu}>
                  {d}
                </text>
                <text x={pos(q) + 9} y={y + 4} textAnchor="start" fontSize={11} fontWeight={700} fill={Palette.orange}>
                  {q}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function ExpNpPrimal({ exemple }: { exemple?: string }) {
  const initial = presetPrimal(exemple);
  const [texte, setTexte] = useState(String(initial.n));
  const [fait, setFait] = useState(0);
  const [preds, setPreds] = useState<Record<number, boolean>>({});
  const [choix, setChoix] = useState<boolean | null>(null);
  const [dernier, setDernier] = useState<string | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_PRIMAL.some((e) => e.id === exemple) ? exemple : null);

  const lecture0 = lireNpprimal(texte);
  const valide = lecture0.ok;
  const n = lecture0.ok ? lecture0.valeur : initial.n;
  const a = analysePrimal(n);
  const D = a.divisions.length;
  const nbEt = D + 1;
  const courant = Math.min(fait, D);
  const lecture = useLecture(nbEt, courant, (k) => {
    setChoix(null);
    setDernier(null);
    setFait(k);
  }, vitesse);
  const termine = courant >= D;
  const score = scorePredictions(a.divisions, preds, courant);

  const appliquer = (val: number, id: string | null, f = 0) => {
    lecture.arreter();
    setTexte(String(val));
    setFait(f);
    setPreds({});
    setChoix(null);
    setDernier(null);
    setExempleActif(id);
  };
  const saisir = (t: string) => {
    lecture.arreter();
    setTexte(t);
    setFait(0);
    setPreds({});
    setChoix(null);
    setDernier(null);
    setExempleActif(null);
  };
  const verifier = () => {
    if (termine) return;
    lecture.arreter();
    const t = a.divisions[courant];
    if (choix !== null) {
      setPreds((p) => ({ ...p, [courant]: choix }));
      setDernier(
        choix === t.divise
          ? `Prédiction juste : ${a.m} ${t.divise ? "est" : "n'est pas"} divisible par ${t.p} (${a.m} = ${t.p} × ${t.quotient} + ${t.reste}).`
          : `Prédiction fausse : ${a.m} ${t.divise ? "est" : "n'est pas"} divisible par ${t.p} (${a.m} = ${t.p} × ${t.quotient} + ${t.reste}).`,
      );
    } else setDernier(null);
    setChoix(null);
    setFait(courant + 1);
  };
  const reculer = () => {
    lecture.arreter();
    setChoix(null);
    setDernier(null);
    setFait(Math.max(0, courant - 1));
  };

  const piege = piegeRacine(a.m);
  const suivant = a.divisions[courant];
  const reussir = (n2: number) => analysePrimal(n2);

  const guides: GuideDef[] = [
    {
      id: "p97",
      titre: "97 est premier : qui tester ?",
      consigne: <>Règle n = 97 et déroule toutes les divisions.</>,
      essayer: () => appliquer(97, "p97", analysePrimal(97).divisions.length),
      question: <>Quelle est la partie entière de √97, et combien de nombres premiers faut-il tester ?</>,
      reponse: <>9² = 81 ⩽ 97 &lt; 100 = 10², donc r = 9. Les premiers ⩽ 9 sont {reussir(97).candidats.join(", ")} : {reussir(97).candidats.length} divisions, toutes avec un reste non nul, donc 97 est premier.</>,
      verifier: (s) => verifierNombrePrimal(s, reussir(97).candidats.length, "Oui : 2, 3, 5 et 7.", "Calcule r = ⌊√97⌋ puis liste les premiers ⩽ r."),
    },
    {
      id: "p143",
      titre: "143 n'est pas premier",
      consigne: <>Règle n = 143 et déroule les divisions jusqu&apos;à l&apos;arrêt.</>,
      essayer: () => appliquer(143, "p143", analysePrimal(143).divisions.length),
      question: <>Quel est le premier nombre premier qui divise 143 ?</>,
      reponse: <>11 : 143 = 11 × 13. On avait r = 11 (11² = 121 ⩽ 143 &lt; 144 = 12²) : le diviseur 11 est atteint dans les tests.</>,
      verifier: (s) => verifierNombrePrimal(s, 11, "Oui : 143 = 11 × 13.", "Regarde la division dont le reste est nul."),
    },
    {
      id: "p169",
      titre: "Pourquoi tester √n : 169 = 13²",
      consigne: <>Règle n = 169 et déroule toutes les divisions. Regarde le dernier test.</>,
      essayer: () => appliquer(169, "p169", analysePrimal(169).divisions.length),
      question: <>Quel est le seul premier qui divise 169 ? Que se passerait-il si on s&apos;arrêtait avant lui ?</>,
      reponse: <>C&apos;est 13 = √169. {explicationRacine(169)}</>,
      verifier: (s) => verifierNombrePrimal(s, 13, "Oui : 13 × 13 = 169, et 13 = √169.", "Cherche le premier test dont le reste vaut 0."),
    },
    {
      id: "pred",
      titre: "Prédire avant de vérifier (221)",
      consigne: <>Règle n = 221. Avant chaque test, clique sur « Je prédis : divisible » ou « non divisible », puis sur « Vérifier ». Va jusqu&apos;à 13.</>,
      essayer: () => appliquer(221, "p221", 0),
      question: <>221 est-il divisible par 13 ? (Réponds oui ou non, puis vérifie avec le bouton.)</>,
      reponse: <>Oui : 221 = 13 × 17. Les tests précédents (2, 3, 5, 7, 11) laissent un reste non nul ; le test de 13 s&apos;arrête avec un reste de 0.</>,
      verifier: (s) => {
        const r = lireOuiNon(s);
        if (r === null) return { ok: false, message: "Réponds par « oui » ou « non ».", saisieInvalide: true };
        return r === (221 % 13 === 0) ? { ok: true, message: "Oui : 13 × 17 = 221." } : { ok: false, message: "Calcule 221 − 13 × 17." };
      },
    },
    {
      id: "neg",
      titre: "Un entier négatif : −97",
      consigne: <>Règle n = −97 : le test porte sur la valeur absolue 97.</>,
      essayer: () => appliquer(-97, "pm97", analysePrimal(-97).divisions.length),
      question: <>Combien de diviseurs entiers (positifs et négatifs) −97 possède-t-il ?</>,
      reponse: <>Quatre : 1, −1, 97 et −97. Dans ℤ, −97 est un élément premier car |−97| = 97 est premier.</>,
      verifier: (s) => verifierNombrePrimal(s, 4, "Oui : ±1 et ±97.", "Les diviseurs positifs de 97 sont 1 et 97 ; ajoute les opposés."),
    },
  ];

  return (
    <PanneauExperience
      titre="Test de primalité par divisions successives"
      observe="Tu testes si un entier est premier en le divisant par les nombres premiers jusqu'à sa racine carrée. Tu peux prédire chaque division avant de la vérifier, et voir que les diviseurs vont par couples symétriques autour de √n."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_PRIMAL} actif={exempleActif} onChoisir={(id) => appliquer(presetPrimal(id).n, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={() => appliquer(exempleActif ? presetPrimal(exempleActif).n : initial.n, exempleActif)}
          pas={valide && D > 0 ? { etape: courant, nbEtapes: nbEt, onPrecedent: reculer, onSuivant: verifier } : undefined}
          lecture={valide && D > 0 ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        valide ? (
          <Resultats>
            <p className="m-0 font-semibold" style={{ color: a.categorie === "premier" ? Palette.vert : a.categorie === "compose" ? Palette.bleu : Palette.ambre }}>
              {termine ? conclusionPrimal(a) : "Conclusion : termine les divisions pour la lire."}
            </p>
            {D > 0 && (
              <p className="m-0">
                Prédictions justes : <strong>{score.bonnes}</strong> sur <strong>{score.total}</strong>.
              </p>
            )}
            <p className="m-0 text-xs leading-relaxed text-fh-ardoise/80">
              Ces exemples illustrent le test de primalité par divisions jusqu&apos;à √n ; ils ne remplacent pas la démonstration du cours (si n est composé, il a un diviseur premier p avec p² ⩽ n).
            </p>
          </Resultats>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiPrimal} />}
    >
      <div className="min-w-[10rem] rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
        <ChampEntier etiquette={`Entier n (|n| ⩽ ${BORNE_PRIMAL.toLocaleString("fr-FR")})`} valeur={texte} onChange={saisir} lecture={versLectureEntier(lecture0)} />
      </div>
      {valide && (
        <>
          {a.m >= 2 ? (
            <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-sky-100 bg-sky-50 px-3 py-2 text-sm leading-relaxed text-fh-ardoise">
              <p className="m-0">
                Valeur absolue : <strong>|n| = {a.m}</strong>
                {n < 0 ? ` (n = ${n} est négatif : on teste |n|)` : ""}.
              </p>
              <Tex expr={encadrementTex(a.m)} bloc />
              <p className="m-0">
                Entier r = <strong>{a.r}</strong>. Premiers à tester (⩽ {a.r}) : <strong>{a.candidats.length > 0 ? a.candidats.join(", ") : "aucun (2 et 3 sont premiers : il n'y a rien à tester)"}</strong>.
              </p>
            </div>
          ) : (
            <p role="status" className="m-0 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
              {conclusionPrimal(a)}
            </p>
          )}
          {a.m >= 2 && (
            <Zone titre="Divisions successives" ton="neutre">
              <div className="flex min-w-0 flex-col gap-3">
                {a.divisions.length > 0 && (
                  <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-white">
                    <table className="w-full min-w-[320px] border-collapse text-center text-sm" aria-label="Divisions successives de |n| par les premiers">
                      <thead>
                        <tr className="bg-sky-100 text-fh-bleu">
                          <th scope="col" className="px-2 py-1.5">Premier p</th>
                          <th scope="col" className="px-2 py-1.5">Quotient</th>
                          <th scope="col" className="px-2 py-1.5">Reste</th>
                          <th scope="col" className="px-2 py-1.5">Divisible ?</th>
                          <th scope="col" className="px-2 py-1.5">Ta prédiction</th>
                        </tr>
                      </thead>
                      <tbody>
                        {a.divisions.slice(0, courant).map((t, i) => (
                          <tr key={t.p} className="border-t border-sky-100">
                            <th scope="row" className="px-2 py-1.5 text-fh-bleu">{t.p}</th>
                            <td className="px-2 py-1.5">{t.quotient}</td>
                            <td className="px-2 py-1.5">{t.reste}</td>
                            <td className="px-2 py-1.5 font-bold" style={{ color: t.divise ? Palette.vert : Palette.rose }}>
                              {t.divise ? "✓ oui" : "✗ non"}
                            </td>
                            <td className="px-2 py-1.5 text-xs">
                              {preds[i] === undefined ? "—" : preds[i] === t.divise ? <span style={{ color: Palette.vert }}>✓ juste</span> : <span style={{ color: Palette.rose }}>✗ fausse</span>}
                            </td>
                          </tr>
                        ))}
                        {courant === 0 && (
                          <tr>
                            <td colSpan={5} className="px-2 py-2 text-fh-ardoise/70">Aucune division effectuée pour l&apos;instant.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
                {courant > 0 && <Tex expr={divisionTex(a.m, a.divisions[courant - 1])} bloc />}
                {dernier && (
                  <p role="status" className="m-0 rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm font-semibold text-fh-ardoise">
                    {dernier}
                  </p>
                )}
                {!termine && suivant && (
                  <div className="flex min-w-0 flex-col gap-2 rounded-lg border-2 border-fh-orange bg-white px-3 py-2">
                    <p className="m-0 text-sm font-bold text-fh-ardoise">
                      Prochain test : {a.m} est-il divisible par {suivant.p} ?
                    </p>
                    <div className="flex min-w-0 flex-wrap items-center gap-2" role="group" aria-label="Ta prédiction">
                      {[
                        [true, "Je prédis : divisible"],
                        [false, "Je prédis : non divisible"],
                      ].map(([v, t]) => (
                        <button
                          key={String(v)}
                          type="button"
                          aria-pressed={choix === v}
                          onClick={() => setChoix(v as boolean)}
                          className={`min-h-11 rounded-xl border px-3 text-sm font-semibold ${choix === v ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
                        >
                          {choix === v ? "● " : "○ "}
                          {t as string}
                        </button>
                      ))}
                      <Bouton onClick={verifier} variante="plein">
                        Vérifier
                      </Bouton>
                    </div>
                  </div>
                )}
              </div>
            </Zone>
          )}
          {a.m >= 2 && (
            <Zone titre="Couples de diviseurs autour de √|n|" ton="neutre">
              <div className="flex min-w-0 flex-col gap-2">
                <FigureCouples m={a.m} />
                {couplesFigure(a.m).length > MAX_LIGNES && <p className="m-0 text-xs text-fh-ardoise/80">Seuls les {MAX_LIGNES} premiers couples sont dessinés.</p>}
                <LegendePalette
                  items={[
                    { couleur: Palette.bleu, libelle: "● petit diviseur d", forme: "rond" },
                    { couleur: Palette.orange, libelle: "■ grand diviseur |n|/d", forme: "carre" },
                    { couleur: Palette.vert, libelle: "◆ d = √|n| (couple d × d)", forme: "losange" },
                  ]}
                />
                <p className="m-0 text-xs leading-relaxed text-fh-ardoise/80">
                  Échelle logarithmique : chaque couple (d ; |n|/d) est symétrique par rapport à √|n|. Un premier n&apos;a que le couple (1 ; |n|) : aucun diviseur entre 1 et √|n|.
                </p>
              </div>
            </Zone>
          )}
          <Zone titre="Pourquoi tester jusqu'à √n inclus ?" ton="explication">
            <div className="flex min-w-0 flex-col gap-2">
              <p className="m-0 text-sm leading-relaxed text-fh-ardoise">{explicationRacine(a.m >= 2 ? a.m : 169)}</p>
              {piege === null && <p className="m-0 text-xs text-fh-ardoise/80">Exemples où la racine est le diviseur à tester :</p>}
              <div className="flex flex-wrap gap-2">
                {[169, 49, 25].map((v) => (
                  <Bouton key={v} onClick={() => appliquer(v, `p${v}`, analysePrimal(v).divisions.length)}>
                    {v} = {Math.round(Math.sqrt(v))}²
                  </Bouton>
                ))}
              </div>
            </div>
          </Zone>
        </>
      )}
    </PanneauExperience>
  );
}
