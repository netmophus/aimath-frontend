"use client";

import { useEffect, useRef, useState } from "react";
import { IconArrowUp } from "@tabler/icons-react";
import type { LectureEntier } from "@/lib/arithmetique";

import { EXEMPLES_ADDBIN, OPTIONS_BITS_ADD, additionner, etapesAddition, genererDefiAdd, lireBinaire, presetAdd, verifierDefiAdd } from "@/lib/laboArith/addbin";
import { bitsDe } from "@/lib/laboArith/binaire";
import { StylesAnimationBinaire } from "./briquesBinaire";
import {
  BarreOutils,
  ChampEntier,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  TexteMath,
  ZoneEtapes,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiAdd(graine: number): DefiGenere {
  const d = genererDefiAdd(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiAdd(d, rep) };
}

const CELLULE = "flex h-11 min-w-11 items-center justify-center text-xl font-extrabold tabular-nums";

export default function ExpAddBin({ exemple }: { exemple?: string }) {
  const initial = presetAdd(exemple);
  const [n, setN] = useState<number>(initial.bits);
  const [a, setA] = useState(initial.a);
  const [b, setB] = useState(initial.b);
  const [aTxt, setATxt] = useState<string | null>(null);
  const [bTxt, setBTxt] = useState<string | null>(null);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_ADDBIN.some((e) => e.id === exemple) ? exemple : null);
  const conteneur = useRef<HTMLDivElement>(null);

  const res = additionner(a, b, n);
  const etapes = etapesAddition(res);
  const nb = etapes.length;
  const courante = Math.min(Math.max(etape ?? nb - 1, 0), nb - 1);
  const e = etapes[courante];
  const lecture = useLecture(nb, courante, (k) => setEtape(k), vitesse);

  const bitsA = bitsDe(a, n).reverse();
  const bitsB = bitsDe(b, n).reverse();
  const affA = aTxt ?? bitsDe(a, n).join("");
  const affB = bTxt ?? bitsDe(b, n).join("");
  const lA = lireBinaire(affA, n);
  const lB = lireBinaire(affB, n);
  const enChamp = (l: ReturnType<typeof lireBinaire>): LectureEntier => (l.ok ? { ok: true, valeur: BigInt(l.valeur) } : l);

  // Garde la colonne en cours visible quand la grille défile (8 bits sur petit écran).
  useEffect(() => {
    const c = conteneur.current;
    if (!c || e.courante === null) return;
    const cel = c.querySelector<HTMLElement>(`[data-rang="${e.courante}"]`);
    if (cel) c.scrollLeft = cel.offsetLeft - c.clientWidth / 2 + cel.offsetWidth / 2;
  }, [e.courante]);

  const poser = (p: { a: number; b: number; bits: number }, id: string | null) => {
    lecture.arreter();
    setN(p.bits);
    setA(p.a);
    setB(p.b);
    setATxt(null);
    setBTxt(null);
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => poser(presetAdd(exempleActif ?? exemple), exempleActif);
  const modifier = (qui: "a" | "b", v: number) => {
    lecture.arreter();
    if (qui === "a") setA(v);
    else setB(v);
    setATxt(null);
    setBTxt(null);
    setEtape(null);
    setExempleActif(null);
  };
  const basculer = (qui: "a" | "b", rang: number) => {
    const v = qui === "a" ? a : b;
    const bit = qui === "a" ? bitsA[rang] : bitsB[rang];
    modifier(qui, v + (bit === 1 ? -1 : 1) * 2 ** rang);
  };
  const saisir = (qui: "a" | "b", t: string) => {
    lecture.arreter();
    (qui === "a" ? setATxt : setBTxt)(t);
    const l = lireBinaire(t, n);
    if (l.ok) {
      (qui === "a" ? setA : setB)(l.valeur);
      setEtape(null);
      setExempleActif(null);
    }
  };
  const changerN = (m: number) => {
    lecture.arreter();
    setN(m);
    setA((v) => v % 2 ** m);
    setB((v) => v % 2 ** m);
    setATxt(null);
    setBTxt(null);
    setEtape(null);
  };

  const allerA = (i: number) => {
    lecture.arreter();
    setEtape(i);
  };

  const guides: GuideDef[] = [
    {
      id: "chaine",
      titre: "Une retenue qui se propage",
      consigne: <>Choisis l&apos;exemple « Retenues en chaîne 0111 + 0001 », puis avance colonne par colonne.</>,
      essayer: () => { poser(presetAdd("chaine"), "chaine"); setEtape(0); },
      question: <>Dans quelles colonnes y a-t-il une retenue ? Pourquoi le résultat est-il 1000 ?</>,
      reponse: (
        <>
          Les trois colonnes de droite produisent une retenue : <Tex expr="1+1+0 = 10_2" />, puis <Tex expr="1+0+1 = 10_2" /> deux fois. La retenue monte jusqu&apos;à la colonne de gauche, qui écrit 1 : <Tex expr="0111_2 + 1 = 1000_2" />, soit 7 + 1 = 8.
        </>
      ),
    },
    {
      id: "un-un",
      titre: "Pourquoi 1 + 1 = 10 ?",
      consigne: <>Choisis « Sans retenue », puis allume le bit de droite de a et de b : tu additionnes 1 + 1 dans la colonne de droite.</>,
      essayer: () => poser({ a: 1, b: 1, bits: 4 }, null),
      question: <>Que vaut 1 + 1 en binaire ? Que fait-on du chiffre de gauche ?</>,
      reponse: <>En base 2 il n&apos;y a que les chiffres 0 et 1 : 1 + 1 = 2 s&apos;écrit <Tex expr="10_2" />. On écrit le 0 dans la colonne et on retient le 1 pour la colonne suivante, comme 5 + 5 = 10 en base 10.</>,
    },
    {
      id: "depasse",
      titre: "Le dépassement de capacité 255 + 1",
      consigne: <>Choisis l&apos;exemple « 255 + 1 sur 8 bits », puis va jusqu&apos;au bilan.</>,
      essayer: () => { poser(presetAdd("depasse"), "depasse"); },
      question: <>Combien de chiffres a le vrai résultat ? Que reste-t-il dans un registre de 8 bits ?</>,
      reponse: (
        <>
          Le vrai résultat 256 = <Tex expr="100000000_2" /> a 9 chiffres. Dans 8 bits, le chiffre de gauche n&apos;existe pas : il reste 0, c&apos;est le reste de 256 dans la division par 2<sup>8</sup> = 256, soit <Tex expr="256 \equiv 0 \pmod{2^{8}}" />. L&apos;ordinateur calcule modulo 2<sup>n</sup> : c&apos;est l&apos;horloge à 256 graduations.
        </>
      ),
    },
    {
      id: "decimal",
      titre: "Vérifier en décimal",
      consigne: <>Choisis « 1011 + 0110 » et compare le résultat binaire avec le calcul décimal du bilan.</>,
      essayer: () => { poser(presetAdd("mixte"), "mixte"); },
      question: <>Quelle addition décimale correspond à cette addition binaire ?</>,
      reponse: <>1011 vaut 11, 0110 vaut 6, et 11 + 6 = 17 = <Tex expr="10001_2" />. Le binaire et le décimal donnent le même nombre, écrit différemment.</>,
    },
  ];

  // Éléments de la grille : colonne c = 0…n (rang n − c), la colonne c = 0 est la retenue finale.
  const colonnes = Array.from({ length: n + 1 }, (_, c) => n - c);
  const gabarit = { gridTemplateColumns: `3.25rem repeat(${n + 1}, minmax(2.75rem, 1fr))` };

  return (
    <PanneauExperience
      titre="Addition binaire"
      observe="Tu poses l'addition de deux nombres binaires et tu la vois se faire colonne par colonne, de droite à gauche : les retenues montent, le résultat se construit chiffre après chiffre et se vérifie en décimal. Avec 255 + 1 sur 8 bits, tu découvres le calcul modulo 2^8."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_ADDBIN} actif={exempleActif} onChoisir={(id) => poser(presetAdd(id), id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes: nb, onPrecedent: () => allerA(courante - 1), onSuivant: () => allerA(courante + 1) }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex min-h-9 items-center rounded-lg border-2 bg-white px-2.5 py-1" style={{ borderColor: Palette.bleu }}>
                <Tex expr={`${bitsDe(a, n).join("")}_2 = ${a}`} />
              </span>
              <span className="inline-flex min-h-9 items-center rounded-lg border-2 bg-white px-2.5 py-1" style={{ borderColor: Palette.violet }}>
                <Tex expr={`${bitsDe(b, n).join("")}_2 = ${b}`} />
              </span>
              <span className="inline-flex min-h-9 items-center rounded-lg border-2 bg-white px-2.5 py-1" style={{ borderColor: Palette.orange }}>
                <Tex expr={`${a}+${b} = ${res.valeur} = ${res.valeur.toString(2)}_2`} />
              </span>
            </div>
            <p className="m-0 leading-relaxed">
              {res.nbRetenues === 0 ? "Aucune retenue dans cette addition." : `${res.nbRetenues} retenue${res.nbRetenues > 1 ? "s" : ""} dans cette addition.`}{" "}
              {res.depassement ? (
                <>
                  <strong className="text-rose-700">Dépassement de capacité :</strong> le résultat a {n + 1} chiffres, mais un registre de {n} bits garde seulement <strong>{res.valeurSurN}</strong>, car{" "}
                  <Tex expr={`${res.valeur} \\equiv ${res.valeurSurN} \\pmod{2^{${n}}}`} />.
                </>
              ) : (
                <>
                  Le résultat tient sur {n} bits : <Tex expr={`${res.valeur} < 2^{${n}} = ${2 ** n}`} />.
                </>
              )}
            </p>
          </Resultats>
          <ZoneEtapes titre="Étapes de l'addition" etapes={etapes.map((s) => ({ tex: s.tex, texte: s.texte }))} courante={courante} onChoisir={allerA} />
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiAdd} />}
    >
      <StylesAnimationBinaire />
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[9rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette={`Nombre a en binaire (jusqu'à ${n} chiffres)`} valeur={affA} onChange={(t) => saisir("a", t)} lecture={enChamp(lA)} />
        </div>
        <div className="min-w-[9rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
          <ChampEntier etiquette={`Nombre b en binaire (jusqu'à ${n} chiffres)`} valeur={affB} onChange={(t) => saisir("b", t)} lecture={enChamp(lB)} />
        </div>
        <div role="radiogroup" aria-label="Nombre de bits" className="inline-flex overflow-hidden rounded-full border border-sky-200 bg-white">
          {OPTIONS_BITS_ADD.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={n === m}
              onClick={() => changerN(m)}
              className={`min-h-11 min-w-11 px-3 text-sm font-bold focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-fh-bleu-vif ${n === m ? "bg-fh-bleu-vif text-white" : "text-fh-bleu-vif hover:bg-sky-50"}`}
            >
              {m} bits
            </button>
          ))}
        </div>
      </div>

      <div ref={conteneur} className="w-full max-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff] p-2 [contain:inline-size]">
        <div role="group" aria-label={`Addition posée de ${bitsDe(a, n).join("")} et ${bitsDe(b, n).join("")} en binaire`} className="mx-auto grid w-max min-w-full items-center" style={gabarit}>
          {/* poids de chaque colonne */}
          <span role="presentation" />
          {colonnes.map((r) => (
            <span key={`p${r}`} role="presentation" className="text-center text-[11px] font-bold text-slate-400">
              {2 ** r}
            </span>
          ))}
          {/* retenues */}
          <span className="pr-1 text-right text-[11px] font-bold leading-tight" style={{ color: Palette.ambre }}>
            retenues
          </span>
          {colonnes.map((r) => {
            const col = r >= 1 ? res.colonnes[r - 1] : null;
            const visible = col !== null && e.traitees >= r;
            return (
              <span key={`r${r}`} className={`${CELLULE} text-base ${e.courante === r ? "bg-amber-50" : ""}`} aria-label={visible ? `retenue ${col.retenueSortante}` : undefined}>
                {visible && col.retenueSortante === 1 && (
                  <span className="labo-retenue inline-flex items-center gap-0.5 rounded-md border-2 px-1 text-sm" style={{ color: Palette.ambre, borderColor: Palette.ambre, background: "#fffbeb" }}>
                    <IconArrowUp size={14} aria-hidden="true" />1
                  </span>
                )}
                {visible && col.retenueSortante === 0 && <span className="text-sm font-semibold text-slate-300">0</span>}
              </span>
            );
          })}
          {/* a */}
          <span className="pr-1 text-right text-sm font-extrabold" style={{ color: Palette.bleu }}>
            a
          </span>
          {colonnes.map((r) =>
            r === n ? (
              <span key={`a${r}`} className={CELLULE} />
            ) : (
              <button
                key={`a${r}`}
                type="button"
               
                data-rang={r}
                onClick={() => basculer("a", r)}
                aria-label={`Chiffre de a au rang ${r} (poids ${2 ** r}) : ${bitsA[r]}. Cliquer pour changer.`}
                className={`${CELLULE} rounded-md hover:bg-sky-100 focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-fh-bleu-vif ${e.courante === r ? "bg-amber-50" : ""}`}
                style={{ color: Palette.bleu }}
              >
                {bitsA[r]}
              </button>
            ),
          )}
          {/* b */}
          <span className="pr-1 text-right text-sm font-extrabold" style={{ color: Palette.violet }}>
            + b
          </span>
          {colonnes.map((r) =>
            r === n ? (
              <span key={`b${r}`} className={CELLULE} />
            ) : (
              <button
                key={`b${r}`}
                type="button"
               
                onClick={() => basculer("b", r)}
                aria-label={`Chiffre de b au rang ${r} (poids ${2 ** r}) : ${bitsB[r]}. Cliquer pour changer.`}
                className={`${CELLULE} rounded-md underline decoration-2 underline-offset-4 hover:bg-violet-100 focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-fh-bleu-vif ${e.courante === r ? "bg-amber-50" : ""}`}
                style={{ color: Palette.violet }}
              >
                {bitsB[r]}
              </button>
            ),
          )}
          {/* trait de somme et résultat */}
          <span className="col-span-full my-0.5 h-0.5 bg-slate-700" role="presentation" />
          <span className="pr-1 text-right text-sm font-extrabold" style={{ color: Palette.orange }}>
            somme
          </span>
          {colonnes.map((r) => {
            const rempli = r < n ? r < e.traitees : e.bilan;
            const v = r < n ? res.bitsResultat[r] : res.retenueFinale;
            const enCours = e.courante === r;
            return (
              <span key={`s${r}`} className={`${CELLULE} ${enCours ? "bg-amber-50" : ""}`} style={{ color: Palette.orange }}>
                {rempli && (r < n || v === 1 || e.bilan) && (
                  <span key={`${r}-${courante}`} className={`${enCours || (r === n && e.bilan) ? "labo-apparait" : ""} ${r === n && v === 0 ? "text-slate-300" : ""}`}>
                    {r === n && v === 0 ? "" : v}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>
      <p className="m-0 text-sm leading-relaxed text-fh-ardoise" aria-live="polite">
        <strong className="text-fh-orange">Étape {courante + 1} : </strong>
        <TexteMath>{e.texte}</TexteMath>
      </p>
      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: "a (chiffres simples)", forme: "rond" },
          { couleur: Palette.violet, libelle: "b (chiffres soulignés)", forme: "carre" },
          { couleur: Palette.ambre, libelle: "retenue (flèche vers le haut)", forme: "losange" },
          { couleur: Palette.orange, libelle: "somme (ligne du bas)", forme: "rond" },
        ]}
      />
      <p className="m-0 text-xs text-fh-ardoise/70">Astuce : touche un chiffre de a ou de b dans la grille pour le changer (0 ↔ 1), ou écris les nombres dans les champs ci-dessus. Sur petit écran, la grille à 8 bits défile dans son cadre.</p>
    </PanneauExperience>
  );
}
