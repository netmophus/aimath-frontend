"use client";

import { useState, type ReactNode } from "react";

import {
  EXEMPLES_INFINI,
  NB_MAX_PREMIERS,
  PREMIERS_INFINI,
  construire,
  etapesInfini,
  factoriser,
  genererDefiInfini,
  lireSelection,
  presetInfini,
  verifierDefiInfini,
} from "@/lib/laboArith/npinfini";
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
  lireEntierTolerant,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiInfini(graine: number): DefiGenere {
  const d = genererDefiInfini(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiInfini(d, rep) };
}

function verifNombre(attendu: number, ok: ReactNode, ko: ReactNode) {
  return (s: string) => {
    const l = lireEntierTolerant(s);
    if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
    return l.valeur === BigInt(attendu) ? { ok: true, message: ok } : { ok: false, message: ko };
  };
}

export default function ExpNpInfini({ exemple }: { exemple?: string }) {
  const initial = presetInfini(exemple);
  const [choisis, setChoisis] = useState<number[]>(initial.liste);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_INFINI.some((e) => e.id === exemple) ? exemple : null);

  const sel = lireSelection(choisis);
  const liste = sel.ok ? sel.liste : initial.liste;
  const c = construire(liste);
  const f = factoriser(c.N);
  const etapes = etapesInfini(liste);
  const nbEt = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const niveau = etapes[courante].niveau;
  const lecture = useLecture(nbEt, courante, (n) => setEtape(n), vitesse);

  const appliquer = (l: number[], id: string | null) => {
    lecture.arreter();
    setChoisis(l);
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => appliquer(exempleActif ? presetInfini(exempleActif).liste : initial.liste, exempleActif);
  const aller = (n: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, n)));
  };
  const basculer = (p: number) => {
    lecture.arreter();
    setChoisis((x) => (x.includes(p) ? x.filter((y) => y !== p) : [...x, p].sort((a, b) => a - b)));
    setEtape(null);
    setExempleActif(null);
  };

  const guides: GuideDef[] = [
    {
      id: "g23",
      titre: "Une liste de deux premiers : {2, 3}",
      consigne: <>Sélectionne 2 et 3 seulement et avance jusqu&apos;à N.</>,
      essayer: () => appliquer([2, 3], "i23"),
      question: <>Quelle est la valeur de N = 2 × 3 + 1 ? Ce nombre est-il dans la liste ?</>,
      reponse: <>N = 7. Il est premier et n&apos;est ni 2 ni 3 : le nombre premier 7 manquait à la liste {"{2, 3}"}.</>,
      verifier: verifNombre(7, <>Oui : N = 6 + 1 = 7, premier et absent de la liste.</>, <>Calcule le produit 2 × 3 puis ajoute 1.</>),
    },
    {
      id: "greste",
      titre: "Les restes valent tous 1",
      consigne: <>Sélectionne 2, 3, 5, 7, 11 : N = 2311. Regarde le tableau des restes.</>,
      essayer: () => appliquer([2, 3, 5, 7, 11], "i11"),
      question: <>Quel est le reste de la division de N par 7 ? Et par 11 ?</>,
      reponse: <>1 dans les deux cas : 2310 = 2 × 3 × 5 × 7 × 11 est divisible par chaque nombre de la liste, donc N = 2310 + 1 laisse le reste 1. Aucun nombre de la liste ne divise N, qui est lui-même premier (2311).</>,
      verifier: verifNombre(1, <>Oui : le reste est 1, car 7 divise 2310.</>, <>7 divise 2310 (le produit) : que reste-t-il en ajoutant 1 ?</>),
    },
    {
      id: "gpas-premier",
      titre: "Produit + 1 n'est pas toujours premier",
      consigne: <>Sélectionne 2, 3, 5, 7, 11, 13 : N = 30031.</>,
      essayer: () => appliquer([2, 3, 5, 7, 11, 13], "i13"),
      question: <>Quel est le plus petit diviseur premier de 30031 ? Est-il dans la liste ?</>,
      reponse: <>30031 = 59 × 509 : le plus petit diviseur premier est 59, absent de la liste. N n&apos;est pas premier, mais ses diviseurs premiers (59 et 509) sont tous deux hors de la liste : la preuve fonctionne quand même.</>,
      verifier: verifNombre(59, <>Oui : 30031 = 59 × 509, et 59 n&apos;est pas dans {"{2, 3, 5, 7, 11, 13}"}.</>, <>Divise 30031 par les nombres premiers 17, 19, 23, … jusqu&apos;à trouver un diviseur : aucun de la liste ne convient.</>),
    },
    {
      id: "gtrop",
      titre: "Quand la factorisation est trop longue",
      consigne: <>Charge l&apos;exemple « 8 grands premiers » : N dépasse 10^12.</>,
      essayer: () => appliquer([19, 23, 29, 31, 37, 41, 43, 47], "igrand"),
      question: <>Le laboratoire n&apos;affiche pas de diviseur premier. La preuve d&apos;Euclide reste-t-elle correcte ? Pourquoi ?</>,
      reponse: <>Oui : N ≥ 2 a forcément un diviseur premier q (le plus petit diviseur ≥ 2 de N est premier). Les restes valent tous 1, donc q n&apos;est pas dans la liste. Le calcul de q est seulement trop long ici ; l&apos;existence de q ne dépend pas de ce calcul.</>,
    },
  ];

  const ok = f.statut === "ok" ? f : null;
  return (
    <PanneauExperience
      titre="L'infinité des nombres premiers (approfondissement)"
      observe="Tu choisis une liste finie de nombres premiers, le laboratoire construit N = produit + 1 et montre qu'aucun nombre de la liste ne divise N. Un diviseur premier de N est donc absent de la liste. Cette expérience d'approfondissement suit la démonstration d'Euclide (Dém. 22)."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_INFINI} actif={exempleActif} onChoisir={(id) => appliquer(presetInfini(id).liste, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={sel.ok ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={sel.ok ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        sel.ok ? (
          <>
            <Resultats>
              <p className="m-0 leading-relaxed">
                <strong style={{ color: Palette.bleu }}>Liste :</strong> {"{"}{liste.join(", ")}{"}"} ; <strong style={{ color: Palette.violet }}>P</strong> = {c.produit.toString()} ; <strong style={{ color: Palette.orange }}>N</strong> = {c.N.toString()}.
              </p>
              <p className="m-0 leading-relaxed">
                {ok ? (
                  ok.premier ? (
                    <>N est premier : c&apos;est le nombre premier absent de la liste.</>
                  ) : (
                    <>
                      N = {ok.facteurs.map((x) => (x.e === 1 ? x.p : `${x.p}^${x.e}`)).join(" × ")} n&apos;est pas premier ; son plus petit diviseur premier {ok.plusPetit} n&apos;est pas dans la liste.
                    </>
                  )
                ) : (
                  <>Factorisation trop longue pour ce laboratoire (N dépasse 10^12). Le raisonnement garantit pourtant l&apos;existence d&apos;un diviseur premier hors de la liste.</>
                )}
              </p>
            </Resultats>
            <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={courante} onChoisir={aller} titre="Étapes de la démonstration d'Euclide" />
          </>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiInfini} />}
    >
      <div className="flex min-w-0 flex-col gap-3">
        <fieldset className="m-0 min-w-0 rounded-xl border border-slate-200 p-2">
          <legend className="px-1 text-xs font-bold text-fh-ardoise/80">Choisis de 1 à {NB_MAX_PREMIERS} nombres premiers inférieurs à 50 (produit limité à 10^15)</legend>
          <div className="grid grid-cols-3 gap-1.5 min-[420px]:grid-cols-5">
            {PREMIERS_INFINI.map((p) => {
              const on = choisis.includes(p);
              const bloque = !on && choisis.length >= NB_MAX_PREMIERS;
              return (
                <label
                  key={p}
                  className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 text-sm font-bold ${on ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif"} ${bloque ? "cursor-not-allowed opacity-40" : ""}`}
                >
                  <input type="checkbox" className="h-4 w-4" checked={on} disabled={bloque} onChange={() => basculer(p)} aria-label={`Nombre premier ${p}`} />
                  {p}
                </label>
              );
            })}
          </div>
        </fieldset>
        {!sel.ok && <Message type="erreur">{sel.erreur}</Message>}
        {sel.ok && (
          <>
            <div className="flex min-w-0 flex-col gap-2" aria-live="polite">
              {niveau >= 0 && (
                <div className="min-w-0 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
                  <p className="m-0 text-xs font-bold uppercase text-fh-ardoise/60">Liste initiale</p>
                  <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                    {liste.map((p) => (
                      <li key={p} className="inline-flex h-8 min-w-8 items-center justify-center rounded-full border-2 px-2 text-sm font-extrabold" style={{ borderColor: Palette.bleu, color: Palette.bleu }}>
                        ● {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {niveau >= 1 && (
                <div className="min-w-0 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
                  <p className="m-0 text-xs font-bold uppercase text-fh-ardoise/60">Produit</p>
                  <Tex expr={`P=${liste.join("\\times ")}=${c.produit}`} bloc />
                </div>
              )}
              {niveau >= 2 && (
                <div className="min-w-0 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.orange }}>
                  <p className="m-0 text-xs font-bold uppercase text-fh-ardoise/60">Nombre construit</p>
                  <Tex expr={`N=P+1=${c.N}`} bloc />
                </div>
              )}
              {niveau >= 3 && (
                <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
                  <table className="w-full min-w-[320px] border-collapse text-center text-sm" aria-label="Restes de N dans la division par chaque nombre premier de la liste">
                    <caption className="px-2 py-1 text-left text-xs text-fh-ardoise/70">Chaque nombre de la liste divise P, donc N = P + 1 laisse toujours le reste 1.</caption>
                    <thead>
                      <tr>
                        <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">premier p</th>
                        <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">division de N par p</th>
                        <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">reste</th>
                      </tr>
                    </thead>
                    <tbody>
                      {c.restes.map((r) => (
                        <tr key={r.p} className="border-t border-sky-100">
                          <th scope="row" className="!bg-transparent px-2 py-1.5">{r.p}</th>
                          <td className="px-2 py-1.5">{c.N.toString()} = {r.p} × {((c.N - r.reste) / BigInt(r.p)).toString()} + {r.reste.toString()}</td>
                          <td className="px-2 py-1.5 font-bold" style={{ color: Palette.vert }}>✓ {r.reste.toString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {niveau >= 4 && (
                <div role="group" aria-label="Diviseur premier de N" className={`min-w-0 rounded-xl border-2 px-3 py-2 ${ok ? "border-emerald-400 bg-emerald-50" : "border-amber-300 bg-amber-50"}`}>
                  {ok ? (
                    <>
                      <p className="m-0 text-sm font-bold" style={{ color: Palette.vert }}>
                        ✓ Un diviseur premier de N : {ok.plusPetit}
                      </p>
                      <Tex expr={ok.premier ? `N=${c.N}\\ \\text{est premier}` : `N=${ok.facteurs.map((x) => (x.e === 1 ? `${x.p}` : `${x.p}^{${x.e}}`)).join("\\times ")}`} bloc />
                      {!ok.premier && <p className="m-0 text-sm font-semibold text-fh-ardoise">Produit + 1 n&apos;est pas nécessairement premier : ici N est composé.</p>}
                    </>
                  ) : (
                    <p className="m-0 text-sm font-bold" style={{ color: Palette.ambre }}>
                      ? Factorisation trop longue pour ce laboratoire (N dépasse 10^12 ou trop d&apos;essais).
                    </p>
                  )}
                </div>
              )}
              {niveau >= 5 && (
                <p role="status" className="m-0 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm leading-relaxed text-fh-ardoise">
                  {ok ? (
                    <>
                      <strong>Conclusion : </strong>
                      {ok.plusPetit} divise N mais n&apos;est pas dans la liste {"{"}{liste.join(", ")}{"}"} (les restes valent 1, pas 0). La liste est donc incomplète : une liste finie ne contient jamais tous les nombres premiers.
                    </>
                  ) : (
                    <>
                      <strong>Conclusion : </strong>N a un diviseur premier (non calculé ici) qui n&apos;est pas dans la liste, car tous les restes valent 1.
                    </>
                  )}
                </p>
              )}
            </div>
            <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-sm leading-relaxed text-fh-ardoise">
              Ces exemples illustrent la démonstration d&apos;Euclide (Dém. 22, approfondissement) ; ils ne la remplacent pas : l&apos;argument vaut pour toute liste finie, pas seulement pour celles testées ici. Limites : produit ≤ 10^15, factorisation de N tentée seulement si N ≤ 10^12.
            </p>
            <LegendePalette
              items={[
                { couleur: Palette.bleu, libelle: "liste choisie (rond)", forme: "rond" },
                { couleur: Palette.violet, libelle: "produit P (carré)", forme: "carre" },
                { couleur: Palette.orange, libelle: "N = P + 1 (losange)", forme: "losange" },
                { couleur: Palette.vert, libelle: "✓ reste 1 / diviseur trouvé", forme: "rond" },
              ]}
            />
          </>
        )}
      </div>
    </PanneauExperience>
  );
}
