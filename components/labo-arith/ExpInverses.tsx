"use client";

import { useMemo, useState } from "react";

import {
  EXEMPLES_INVERSES,
  N_MAX_INV,
  N_MIN_INV,
  analyseInverse,
  etapesInverse,
  genererDefiInverse,
  kBalaye,
  lireA,
  nbPasBalayage,
  presetInverse,
  structureZn,
  verifierDefiInverse,
} from "@/lib/laboArith/inverses";
import { versLectureEntier } from "@/lib/laboArith/bezout";
import {
  BarreOutils,
  ChampEntier,
  Curseur,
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
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiInverse(graine: number): DefiGenere {
  const d = genererDefiInverse(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiInverse(d, rep) };
}

/** Bande des résidus 0…n−1 : une case par résidu ; les cases atteintes par ra×k (k < kVu) se colorent, 1 est entouré en orange. */
function BandeResidus({ n, ra, kVu }: { n: number; ra: number; kVu: number }) {
  const reduit = useMouvementReduit();
  const compte = new Array<number>(n).fill(0);
  for (let k = 0; k < kVu; k++) compte[(ra * k) % n]++;
  const dernier = kVu > 0 ? (ra * (kVu - 1)) % n : -1;
  const cols = Math.min(n, Math.max(6, Math.ceil(Math.sqrt(n * 2))));
  const lignes = Math.ceil(n / cols);
  const L = 440;
  const u = Math.min(46, L / cols);
  const etiquettes = n <= 60;
  const hauteur = lignes * u + 6;
  return (
    <svg viewBox={`0 0 ${cols * u + 6} ${hauteur}`} className="mx-auto block h-auto w-full max-w-[520px]" role="img" aria-label={`Bande des ${n} résidus modulo ${n} : ${compte.filter((c) => c > 0).length} résidus atteints par les multiples de ${ra}`}>
      {compte.map((c, r) => {
        const x = 3 + (r % cols) * u;
        const y = 3 + Math.floor(r / cols) * u;
        const atteint = c > 0;
        const multiple = c > 1;
        const couleur = multiple ? Palette.ambre : atteint ? Palette.vert : Palette.gris;
        return (
          <g key={r}>
            <rect x={x + 1} y={y + 1} width={u - 2} height={u - 2} rx={multiple ? u / 2 : 3} fill={atteint ? couleur : "#ffffff"} fillOpacity={atteint ? 0.28 : 1} stroke={r === 1 ? Palette.orange : atteint ? couleur : "#cbd5e1"} strokeWidth={r === 1 ? 3 : r === dernier ? 3 : 1.2} style={reduit ? undefined : { transition: "fill-opacity .3s" }} />
            {r === dernier && <rect x={x + 3} y={y + 3} width={u - 6} height={u - 6} rx={2} fill="none" stroke={Palette.bleu} strokeWidth={2} strokeDasharray="3 2" />}
            {etiquettes && (
              <text x={x + u / 2} y={y + u / 2 + (multiple ? 0 : 4)} textAnchor="middle" fontSize={u > 30 ? 13 : 10} fontWeight={r === 1 || atteint ? 800 : 500} fill={r === 1 ? Palette.orange : atteint ? couleur : "#94a3b8"}>
                {r}
              </text>
            )}
            {etiquettes && multiple && u > 26 && (
              <text x={x + u / 2} y={y + u / 2 + 11} textAnchor="middle" fontSize={9} fontWeight={800} fill={Palette.ambre}>
                ×{c}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function ExpInverses({ exemple }: { exemple?: string }) {
  const initial = presetInverse(exemple);
  const [n, setN] = useState(initial.n);
  const [tA, setTA] = useState(String(initial.a));
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_INVERSES.some((e) => e.id === exemple) ? exemple : null);

  const la = lireA(tA);
  const a = la.ok ? la.valeur : initial.a;
  const an = analyseInverse(a, n);
  const textes = etapesInverse(a, n);
  const T = textes.length;
  const S = nbPasBalayage(n);
  const total = T + S;
  const courante = Math.min(Math.max(etape ?? total - 1, 0), total - 1);
  const texteCourant = Math.min(courante, T - 1);
  const jBalayage = Math.max(0, courante - (T - 1));
  const kVu = kBalaye(jBalayage, n);
  const lecture = useLecture(total, courante, (m) => setEtape(m), vitesse);
  const zn = useMemo(() => structureZn(n), [n]);
  const distincts = n / an.d;
  const valeursVues: number[] = [];
  if (n <= 60) for (let k = 0; k < kVu; k++) valeursVues.push((an.ra * k) % n);

  const appliquer = (nn: number, aa: number, id: string | null) => {
    lecture.arreter();
    setN(nn);
    setTA(String(aa));
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    const p = exempleActif ? presetInverse(exempleActif) : initial;
    appliquer(p.n, p.a, exempleActif);
  };
  const aller = (m: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(total - 1, m)));
  };

  const guides: GuideDef[] = [
    {
      id: "permutation",
      titre: "Une permutation des restes",
      consigne: <>Règle 7 modulo 26 et laisse le balayage aller jusqu&apos;au bout.</>,
      essayer: () => appliquer(26, 7, "i7-26"),
      question: <>Combien de cases sont atteintes, et combien de fois chacune ? Où se trouve la case 1 ?</>,
      reponse: <>Les 26 cases sont atteintes, chacune une seule fois : multiplier par 7 permute les restes. La case 1 est atteinte pour k = {analyseInverse(7, 26).inverse}, car 7 × {analyseInverse(7, 26).inverse} ≡ 1 : c&apos;est l&apos;inverse de 7.</>,
    },
    {
      id: "noninv",
      titre: "Un élément non inversible",
      consigne: <>Règle 4 modulo 10 et regarde les cases atteintes.</>,
      essayer: () => appliquer(10, 4, "i4-10"),
      question: <>Quelles cases sont atteintes ? La case 1 l&apos;est-elle ?</>,
      reponse: <>Seuls les multiples de d = PGCD(4 ; 10) = 2 sont atteints : 0, 2, 4, 6, 8, chacun deux fois. La case 1 ne l&apos;est jamais, donc 4 n&apos;a pas d&apos;inverse modulo 10 ; de plus 4 × 5 ≡ 0 : 4 est un diviseur de zéro.</>,
    },
    {
      id: "premier",
      titre: "Le cas où n est premier",
      consigne: <>Règle n = 13 et regarde la liste des éléments.</>,
      essayer: () => appliquer(13, 6, "i6-13"),
      question: <>Combien d&apos;éléments sont inversibles ? Y a-t-il des diviseurs de zéro ?</>,
      reponse: <>Les 12 éléments non nuls sont tous inversibles et il n&apos;y a aucun diviseur de zéro : quand n est premier, ℤ/nℤ est un corps. Aucun entier de 1 à 12 n&apos;a de diviseur commun avec 13.</>,
    },
    {
      id: "negatif",
      titre: "Un entier négatif ou trop grand",
      consigne: <>Règle n = 26 et saisis a = −7.</>,
      essayer: () => appliquer(26, -7, null),
      question: <>Par quel reste est remplacé −7 ? Quel est son inverse ?</>,
      reponse: <>−7 ≡ 19 (mod 26) et l&apos;inverse de 19 est {analyseInverse(19, 26).inverse} : 19 × {analyseInverse(19, 26).inverse} = {19 * (analyseInverse(19, 26).inverse as number)} ≡ 1 (mod 26). Seul le reste de a compte.</>,
    },
    {
      id: "euler",
      titre: "Compter les inversibles",
      consigne: <>Règle n = 12 et compte les éléments inversibles dans la liste.</>,
      essayer: () => appliquer(12, 5, "i5-12"),
      question: <>Quels entiers de 1 à 11 sont inversibles ? Combien ?</>,
      reponse: <>1, 5, 7 et 11, soit 4 éléments : ce sont les entiers premiers avec 12. Chacun d&apos;eux est son propre inverse : 5 × 5 = 25 ≡ 1 et 7 × 7 = 49 ≡ 1 (mod 12).</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Inverses modulo n"
      observe="Un entier a est inversible modulo n exactement quand PGCD(a ; n) = 1. Dans ce cas, multiplier 0, 1, 2… par a donne chaque reste une seule fois, et l'inverse est le k pour lequel on tombe sur 1."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_INVERSES} actif={exempleActif} onChoisir={(id) => appliquer(presetInverse(id).n, presetInverse(id).a, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes: total, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            <p className="m-0 leading-relaxed">
              <strong>a mod n : </strong>
              {a} ≡ {an.ra} (mod {n}) · <strong>PGCD({an.ra} ; {n}) = </strong>
              {an.d}
            </p>
            {an.inversible ? (
              <p className="m-0 flex flex-wrap items-center gap-2 rounded-lg border-2 border-emerald-400 bg-emerald-50 px-3 py-2 font-semibold" style={{ color: Palette.vert }}>
                <span aria-hidden="true">✓</span> {an.ra} est inversible modulo {n} : inverse = {an.inverse}
              </p>
            ) : (
              <p className="m-0 flex flex-wrap items-center gap-2 rounded-lg border-2 border-rose-300 bg-rose-50 px-3 py-2 font-semibold" style={{ color: Palette.rose }}>
                <span aria-hidden="true">✗</span> {an.ra} n&apos;est pas inversible modulo {n} (PGCD = {an.d} ≠ 1)
              </p>
            )}
            <Tex expr={an.inversible ? `${an.ra}\\times ${an.inverse}=${an.ra * (an.inverse as number)}\\equiv 1\\pmod{${n}}` : `\\{${an.ra}k\\bmod ${n}\\}=\\{0,${an.d},${2 * an.d},\\ldots\\}\\not\\ni 1`} bloc />
            <p className="m-0 text-sm leading-relaxed">
              {an.inversible
                ? `Les ${n} produits ${an.ra}×k (k de 0 à ${n - 1}) donnent chacun un reste différent : c'est une permutation de ℤ/${n}ℤ.`
                : `Les ${n} produits ${an.ra}×k ne donnent que ${distincts} restes distincts, les multiples de ${an.d}, chacun ${an.d} fois : le reste 1 n'apparaît jamais.`}
            </p>
          </Resultats>
          <ZoneEtapes etapes={textes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={texteCourant} onChoisir={aller} titre="Étapes du calcul de l'inverse" />
          <Zone titre={`Éléments de ℤ/${n}ℤ`} ton="neutre">
            <div className="flex min-w-0 flex-col gap-2">
              <p className="m-0 text-sm leading-relaxed">
                <strong>{zn.inversibles.length}</strong> éléments inversibles (vert) · <strong>{zn.diviseursZero.length}</strong> diviseurs de zéro (rose) · 0 (gris)
                {zn.premier && (
                  <span className="font-bold" style={{ color: Palette.cyan }}>
                    {" "}
                    · n = {n} est premier : tout élément non nul est inversible.
                  </span>
                )}
              </p>
              <ul className="m-0 flex max-h-52 list-none flex-wrap gap-1.5 overflow-y-auto p-0" aria-label={`Éléments de ℤ/${n}ℤ`}>
                {zn.inversibles.map((e) => (
                  <li key={e.a} className={`rounded-lg border px-2 py-0.5 text-sm font-bold ${e.a === an.ra ? "border-fh-orange bg-orange-50 ring-2 ring-fh-orange" : "border-emerald-300 bg-emerald-50"}`} style={{ color: Palette.vert }}>
                    ✓ {e.a}
                    <span className="font-normal"> ↔ {e.inverse}</span>
                  </li>
                ))}
                {zn.diviseursZero.map((z) => (
                  <li key={z.a} className={`rounded-lg border px-2 py-0.5 text-sm font-bold ${z.a === an.ra ? "border-fh-orange bg-orange-50 ring-2 ring-fh-orange" : "border-rose-300 bg-rose-50"}`} style={{ color: Palette.rose }}>
                    ✗ {z.a}
                    <span className="font-normal"> ×{z.partenaire}≡0</span>
                  </li>
                ))}
              </ul>
            </div>
          </Zone>
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiInverse} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[12rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
          <Curseur
            etiquette={`Module n (de ${N_MIN_INV} à ${N_MAX_INV})`}
            valeur={n}
            min={N_MIN_INV}
            max={N_MAX_INV}
            pas={1}
            decimales={0}
            onChange={(v) => {
              lecture.arreter();
              setN(Math.round(v));
              setEtape(null);
              setExempleActif(null);
            }}
          />
        </div>
        <div className="min-w-[9rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier
            etiquette="Entier a (−9999 à 9999)"
            valeur={tA}
            onChange={(v) => {
              lecture.arreter();
              setTA(v);
              setEtape(null);
              setExempleActif(null);
            }}
            lecture={versLectureEntier(la)}
          />
        </div>
      </div>
      <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
        Balayage des produits <strong>{an.ra} × k mod {n}</strong> : k de 0 à {Math.max(0, kVu - 1)} sur {n - 1}, soit {new Set(Array.from({ length: kVu }, (_, k) => (an.ra * k) % n)).size} reste{kVu > 1 ? "s" : ""} distinct{kVu > 1 ? "s" : ""} atteint{kVu > 1 ? "s" : ""}.
      </p>
      <BandeResidus n={n} ra={an.ra} kVu={kVu} />
      {valeursVues.length > 0 && (
        <div className="w-0 min-w-full overflow-x-auto rounded-lg border border-sky-100 bg-[#f8fbff] px-2 py-1.5 text-sm" aria-label={`Suite des valeurs de ${an.ra} fois k modulo ${n}`}>
          <span className="whitespace-nowrap font-semibold" style={{ color: Palette.bleu }}>
            {valeursVues.map((v, i) => (
              <span key={i} style={v === 1 ? { color: Palette.orange, textDecoration: "underline" } : undefined}>
                {i > 0 ? " ; " : ""}
                {v}
              </span>
            ))}
          </span>
        </div>
      )}
      <LegendePalette
        items={[
          { couleur: Palette.vert, libelle: "reste atteint une fois", forme: "carre" },
          { couleur: Palette.ambre, libelle: "reste atteint plusieurs fois (×2…)", forme: "rond" },
          { couleur: Palette.gris, libelle: "reste jamais atteint", forme: "carre" },
          { couleur: Palette.orange, libelle: "case 1 (contour orange)", forme: "losange" },
          { couleur: Palette.bleu, libelle: "dernier reste calculé (tirets)", forme: "carre" },
        ]}
      />
    </PanneauExperience>
  );
}
