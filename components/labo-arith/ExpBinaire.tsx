"use client";

import { useState } from "react";
import { IconArrowNarrowUp } from "@tabler/icons-react";
import type { LectureEntier } from "@/lib/arithmetique";

import {
  EXEMPLES_BINAIRE,
  OPTIONS_BITS,
  appliquerOperation,
  bitsDe,
  etapesConversion,
  genererDefiBinaire,
  lireDecimal,
  maxPourBits,
  nbBitsNecessaires,
  presetBinaire,
  sommePuissances,
  verifierDefiBinaire,
  divisionsSuccessives,
  type NbBits,
  type OpBinaire,
  type ResultatOperation,
} from "@/lib/laboArith/binaire";
import { StylesAnimationBinaire, RangeeInterrupteurs } from "./briquesBinaire";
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
  ZoneEtapes,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiBinaire(graine: number): DefiGenere {
  const d = genererDefiBinaire(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiBinaire(d, rep) };
}

const OPERATIONS: ReadonlyArray<{ op: OpBinaire; libelle: string; aria: string }> = [
  { op: "plus1", libelle: "+1", aria: "Ajouter 1" },
  { op: "moins1", libelle: "−1", aria: "Retirer 1" },
  { op: "fois2", libelle: "×2", aria: "Multiplier par 2 (décaler à gauche)" },
  { op: "div2", libelle: "÷2", aria: "Diviser par 2 (décaler à droite)" },
];

function ColonneDivisions({ valeur, lignes, lecture }: { valeur: number; lignes: number; lecture: boolean }) {
  const divs = divisionsSuccessives(valeur);
  const visibles = divs.slice(0, lignes);
  return (
    <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-stretch">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5" role="list" aria-label="Divisions successives par 2">
        {visibles.map((d, i) => {
          const derniere = i === visibles.length - 1 && !lecture;
          const rang = visibles.length - 1 - i;
          return (
            <div
              key={i}
              role="listitem"
              className={`labo-apparait flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border px-2.5 py-1.5 text-base tabular-nums ${derniere ? "border-fh-orange bg-orange-50" : "border-slate-200 bg-white"}`}
            >
              <span className="font-bold text-fh-bleu">{d.dividende}</span>
              <span>=</span>
              <span>2 × {d.quotient}</span>
              <span>+</span>
              <span
                className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md border-2 px-1 font-extrabold text-white ${lecture ? "labo-lit" : ""}`}
                style={{ background: Palette.orange, borderColor: Palette.orange, animationDelay: lecture ? `${rang * 0.25}s` : undefined }}
                aria-label={`reste ${d.reste}`}
              >
                {d.reste}
              </span>
              <span className="text-xs text-fh-ardoise/70">reste</span>
            </div>
          );
        })}
      </div>
      {lecture && (
        <div className="flex min-w-0 flex-row flex-wrap items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 sm:max-w-[14rem] sm:flex-col sm:justify-center" aria-label="Lecture des restes de bas en haut">
          <IconArrowNarrowUp size={30} aria-hidden="true" className="text-emerald-700" />
          <span className="text-xs font-bold text-emerald-800">on lit de bas en haut</span>
          <span className="flex min-w-0 flex-wrap gap-1" aria-hidden="true">
            {[...divs].reverse().map((d, i) => (
              <span key={i} className="inline-flex h-7 w-7 items-center justify-center rounded-md text-sm font-extrabold text-white" style={{ background: Palette.orange }}>
                {d.reste}
              </span>
            ))}
          </span>
        </div>
      )}
    </div>
  );
}

export default function ExpBinaire({ exemple }: { exemple?: string }) {
  const initial = presetBinaire(exemple);
  const [nbBits, setNbBits] = useState<NbBits>(initial.bits);
  const [valeur, setValeur] = useState(initial.valeur);
  const [decTxt, setDecTxt] = useState<string | null>(null);
  const [etape, setEtape] = useState<number | null>(null);
  const [operation, setOperation] = useState<ResultatOperation | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_BINAIRE.some((e) => e.id === exemple) ? exemple : null);

  const bits = bitsDe(valeur, nbBits);
  const somme = sommePuissances(bits);
  const conv = etapesConversion(valeur);
  const n = conv.length;
  const courante = Math.min(Math.max(etape ?? n - 1, 0), n - 1);
  const e = conv[courante];
  const lecture = useLecture(n, courante, (k) => setEtape(k), vitesse);
  const affichage = decTxt ?? String(valeur);
  const lectureDec = lireDecimal(affichage, nbBits);
  const lecturePourChamp: LectureEntier = lectureDec.ok ? { ok: true, valeur: BigInt(lectureDec.valeur) } : lectureDec;
  const bin = valeur.toString(2);
  const binComplet = bits.join("");

  const poser = (v: number, bitsN: NbBits, id: string | null) => {
    lecture.arreter();
    setNbBits(bitsN);
    setValeur(v);
    setDecTxt(null);
    setEtape(null);
    setOperation(null);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    const p = presetBinaire(exempleActif ?? exemple);
    poser(p.valeur, p.bits, exempleActif);
  };
  const maj = (v: number) => {
    lecture.arreter();
    setValeur(v);
    setDecTxt(null);
    setEtape(null);
    setOperation(null);
    setExempleActif(null);
  };
  const basculer = (i: number) => maj(valeur + (bits[i] === 1 ? -1 : 1) * 2 ** (nbBits - 1 - i));
  const saisir = (t: string) => {
    lecture.arreter();
    setDecTxt(t);
    const l = lireDecimal(t, nbBits);
    if (l.ok) {
      setValeur(l.valeur);
      setEtape(null);
      setOperation(null);
      setExempleActif(null);
    }
  };
  const operer = (op: OpBinaire) => {
    const r = appliquerOperation(valeur, nbBits, op);
    lecture.arreter();
    setValeur(r.valeur);
    setDecTxt(null);
    setEtape(null);
    setOperation(r);
    setExempleActif(null);
  };
  const changerBits = (b: NbBits) => {
    lecture.arreter();
    setNbBits(b);
    setValeur((v) => v % (maxPourBits(b) + 1));
    setDecTxt(null);
    setEtape(null);
    setOperation(null);
  };

  const guides: GuideDef[] = [
    {
      id: "compteur",
      titre: "Compter en binaire, comme un compteur",
      consigne: <>Règle le nombre 7 sur 8 bits, puis appuie sur « +1 » et regarde les interrupteurs.</>,
      essayer: () => poser(7, 8, null),
      question: <>Combien d&apos;interrupteurs changent quand on passe de 7 à 8 ? Et de 8 à 9 ?</>,
      reponse: (
        <>
          De 7 = <Tex expr="111_2" /> à 8 = <Tex expr="1000_2" /> : quatre interrupteurs changent, car la retenue traverse les trois 1. De 8 à 9, un seul change : il suffit d&apos;allumer le bit de droite.
        </>
      ),
    },
    {
      id: "decalage",
      titre: "Multiplier par 2, c'est décaler",
      consigne: <>Règle 5 sur 8 bits (<Tex expr="101_2" />), puis appuie plusieurs fois sur « ×2 ».</>,
      essayer: () => poser(5, 8, null),
      question: <>Que deviennent les chiffres de 101 ? Que se passe-t-il à droite ?</>,
      reponse: (
        <>
          Les chiffres glissent d&apos;un rang vers la gauche et un 0 apparaît à droite : <Tex expr="101_2 \to 1010_2 \to 10100_2" />, soit 5, 10, 20. Chaque bit pèse deux fois plus. Avec « ÷2 » c&apos;est l&apos;inverse, et le bit qui sort à droite est le reste de la division par 2.
        </>
      ),
    },
    {
      id: "capacite",
      titre: "Pourquoi 255 est le maximum sur 8 bits",
      consigne: <>Allume les 8 interrupteurs (ou choisis l&apos;exemple 255), puis appuie sur « +1 ».</>,
      essayer: () => poser(255, 8, "n255"),
      question: <>Quelle somme obtient-on avec tous les poids ? Que devient le compteur après +1 ?</>,
      reponse: (
        <>
          <Tex expr="128+64+32+16+8+4+2+1 = 255 = 2^8 - 1" /> : c&apos;est le plus grand nombre sur 8 bits. Après +1, le compteur repasse à 0 : on calcule modulo <Tex expr="2^8 = 256" />, comme sur une horloge à 256 graduations.
        </>
      ),
    },
    {
      id: "parite",
      titre: "Le bit de droite donne la parité",
      consigne: <>Règle 12, puis 13, et regarde seulement l&apos;interrupteur de droite (poids 1).</>,
      essayer: () => poser(12, 8, null),
      question: <>Que vaut le bit de droite pour un nombre pair ? pour un nombre impair ?</>,
      reponse: <>Il vaut 0 pour un nombre pair et 1 pour un nombre impair : tous les autres poids (2, 4, 8…) sont pairs. C&apos;est le reste de la division par 2.</>,
    },
  ];

  const chipOp = operation && (
    <div role="status" className={`rounded-lg border px-3 py-2 text-sm leading-relaxed ${operation.debordement ? "border-rose-200 bg-rose-50 text-rose-900" : operation.inchange ? "border-amber-200 bg-amber-50 text-amber-900" : "border-sky-200 bg-sky-50 text-fh-ardoise"}`}>
      <Tex expr={operation.tex} bloc className="text-base" />
      <p className="m-0 pt-1">{operation.explication}</p>
    </div>
  );

  return (
    <PanneauExperience
      titre="Interrupteurs binaires"
      observe="Chaque interrupteur allumé ajoute une puissance de 2 : tu vois le nombre décimal se construire, tu le convertis par divisions successives par 2, et tu observes ce que font +1, −1, ×2 et ÷2 sur les bits."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_BINAIRE} actif={exempleActif} onChoisir={(id) => { const p = presetBinaire(id); poser(p.valeur, p.bits, id); }} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={n > 1 ? { etape: courante, nbEtapes: n, onPrecedent: () => { lecture.arreter(); setEtape(courante - 1); }, onSuivant: () => { lecture.arreter(); setEtape(courante + 1); } } : undefined}
          lecture={n > 1 ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex min-h-9 items-center rounded-lg border-2 bg-white px-2.5 py-1" style={{ borderColor: Palette.bleu }}>
                <Tex expr={`${valeur} = ${binComplet}_2`} />
              </span>
              <span className="inline-flex min-h-9 items-center rounded-lg border bg-white px-2.5 py-1" style={{ borderColor: Palette.orange }}>
                <Tex expr={`${valeur} = ${bin}_2`} />
              </span>
            </div>
            <p className="m-0 leading-relaxed">
              Sur {nbBits} bits on écrit de 0 à {maxPourBits(nbBits)}. Le nombre {valeur} demande au minimum <strong>{nbBitsNecessaires(valeur)} bit{nbBitsNecessaires(valeur) > 1 ? "s" : ""}</strong>
              {valeur > 0 ? (
                <>
                  {" "}
                  car <Tex expr={`2^{${nbBitsNecessaires(valeur) - 1}} = ${2 ** (nbBitsNecessaires(valeur) - 1)} \\leqslant ${valeur} < ${2 ** nbBitsNecessaires(valeur)} = 2^{${nbBitsNecessaires(valeur)}}`} />.
                </>
              ) : (
                "."
              )}
            </p>
          </Resultats>
          <ZoneEtapes titre="Conversion décimal → binaire" etapes={conv.map((s) => ({ tex: s.tex, texte: s.texte }))} courante={courante} onChoisir={(i) => { lecture.arreter(); setEtape(i); }} />
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiBinaire} />}
    >
      <StylesAnimationBinaire />
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette={`Nombre décimal (de 0 à ${maxPourBits(nbBits)})`} valeur={affichage} onChange={saisir} lecture={lecturePourChamp} />
        </div>
        <div role="radiogroup" aria-label="Nombre de bits" className="inline-flex overflow-hidden rounded-full border border-sky-200 bg-white">
          {OPTIONS_BITS.map((b) => (
            <button
              key={b}
              type="button"
              role="radio"
              aria-checked={nbBits === b}
              onClick={() => changerBits(b)}
              className={`min-h-11 min-w-11 px-3 text-sm font-bold focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-fh-bleu-vif ${nbBits === b ? "bg-fh-bleu-vif text-white" : "text-fh-bleu-vif hover:bg-sky-50"}`}
            >
              {b} bits
            </button>
          ))}
        </div>
        <div role="group" aria-label="Opérations sur le nombre" className="flex flex-wrap gap-2">
          {OPERATIONS.map((o) => (
            <button
              key={o.op}
              type="button"
              onClick={() => operer(o.op)}
              aria-label={o.aria}
              className="min-h-11 min-w-11 rounded-xl border border-sky-200 bg-white px-3 text-base font-extrabold text-fh-bleu-vif hover:bg-sky-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif"
            >
              {o.libelle}
            </button>
          ))}
        </div>
      </div>
      <RangeeInterrupteurs bits={bits} onBasculer={basculer} nom={`le nombre ${valeur}`} />
      <div className="flex flex-col items-center gap-1 rounded-xl border border-sky-100 bg-[#f8fbff] px-3 py-2" aria-live="polite">
        <span className="text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Somme des puissances de 2 allumées</span>
        <Tex expr={somme.tex} bloc className="text-lg" />
      </div>
      {chipOp}
      <div className="flex flex-col gap-2 rounded-xl border border-sky-100 bg-[#f8fbff] p-2.5">
        <span className="text-sm font-bold text-fh-bleu">
          Conversion de {valeur} par divisions successives par 2 <span className="font-normal text-fh-ardoise/70">(étape {courante + 1} sur {n})</span>
        </span>
        <ColonneDivisions valeur={valeur} lignes={e.lignes} lecture={e.lecture} />
        <p className="m-0 text-sm leading-relaxed text-fh-ardoise">{e.texte}</p>
      </div>
      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: "interrupteur allumé = 1 (lampe avec rayons)", forme: "rond" },
          { couleur: "#94a3b8", libelle: "éteint = 0 (lampe vide)", forme: "rond" },
          { couleur: Palette.orange, libelle: "reste de la division par 2", forme: "carre" },
        ]}
      />
      <p className="m-0 text-xs text-fh-ardoise/70">Astuce : touche un interrupteur (ou sélectionne-le avec Tab puis Espace) pour l&apos;allumer ou l&apos;éteindre. Le champ décimal et les interrupteurs restent synchronisés.</p>
    </PanneauExperience>
  );
}
